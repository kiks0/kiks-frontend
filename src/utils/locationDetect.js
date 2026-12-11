const extractIndianPincode = (raw) => {
    if (!raw) return '';
    const digits = String(raw).replace(/\D/g, '');
    const match = digits.match(/[1-9]\d{5}/);
    return match ? match[0] : '';
};

const fetchWithTimeout = async (url, timeoutMs = 8000) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
    } finally {
        clearTimeout(timer);
    }
};

const buildAreaString = (parts, excludeTerms = []) => {
    const excluded = excludeTerms
        .map((t) => (typeof t === 'string' ? t.trim().toLowerCase() : ''))
        .filter(Boolean);

    const unique = [];
    for (const part of parts) {
        const clean = typeof part === 'string' ? part.trim() : '';
        if (!clean) continue;
        const lower = clean.toLowerCase();
        if (excluded.includes(lower)) continue;
        if (/^\d{6}$/.test(clean)) continue;
        if (unique.some((p) => p.toLowerCase() === lower)) continue;
        unique.push(clean);
        if (unique.length >= 2) break;
    }
    return unique.join(', ').slice(0, 120);
};

const parseNominatimAddress = (data) => {
    const addr = data?.address || {};
    const pincode = extractIndianPincode(addr.postcode);
    const city = (addr.city || addr.town || addr.state_district || addr.county || '').trim();
    const state = (addr.state || '').trim();

    const streetLine = [addr.house_number, addr.road || addr.pedestrian || addr.footway || addr.path]
        .filter(Boolean)
        .join(' ')
        .trim();

    let area = buildAreaString(
        [
            streetLine,
            addr.neighbourhood || addr.residential || addr.quarter || addr.allotments,
            addr.suburb || addr.locality || addr.city_district || addr.village || addr.hamlet,
            data?.name
        ],
        [city, state, addr.state_district, addr.country, 'india']
    );

    if (!area && typeof data?.display_name === 'string') {
        const displayParts = data.display_name.split(',').map((s) => s.trim());
        area = buildAreaString(displayParts, [city, state, addr.state_district, addr.county, addr.country, 'india', pincode]);
    }

    const landmark = (
        addr.amenity ||
        addr.building ||
        addr.shop ||
        addr.historic ||
        addr.tourism ||
        ''
    ).trim();

    return {
        pincode,
        area,
        landmark: landmark.slice(0, 100),
        city,
        state,
        countryCode: (addr.country_code || '').toLowerCase()
    };
};

const parsePhotonAddress = (data) => {
    const props = data?.features?.[0]?.properties || {};
    const pincode = extractIndianPincode(props.postcode);
    const city = (props.city || props.county || props.district || '').trim();
    const state = (props.state || '').trim();
    const streetLine = [props.housenumber, props.street].filter(Boolean).join(' ').trim();

    const area = buildAreaString(
        [streetLine, props.district, props.locality, props.name],
        [city, state, props.country, 'india']
    );

    const landmark = (props.osm_key === 'amenity' || props.osm_key === 'building' || props.osm_key === 'shop')
        ? (props.name || '').trim()
        : '';

    return {
        pincode,
        area,
        landmark: landmark.slice(0, 100),
        city,
        state,
        countryCode: (props.countrycode || '').toLowerCase()
    };
};

const parseBigDataCloudAddress = (data) => {
    const pincode = extractIndianPincode(data?.postcode);
    const city = (data?.city || '').trim();
    const state = (data?.principalSubdivision || '').trim();

    const adminLevels = Array.isArray(data?.localityInfo?.administrative)
        ? [...data.localityInfo.administrative]
            .sort((a, b) => (b.adminLevel || 0) - (a.adminLevel || 0))
            .map((item) => item?.name)
        : [];

    const informativeLevels = Array.isArray(data?.localityInfo?.informative)
        ? data.localityInfo.informative.map((item) => item?.name)
        : [];

    const area = buildAreaString(
        [data?.locality, ...adminLevels, ...informativeLevels],
        [city, state, data?.countryName, 'india']
    );

    return {
        pincode,
        area,
        landmark: '',
        city: (city || data?.locality || '').trim(),
        state,
        countryCode: (data?.countryCode || '').toLowerCase()
    };
};

const mergeLocations = (primary, secondary) => {
    if (!primary) return secondary;
    if (!secondary) return primary;
    return {
        pincode: primary.pincode || secondary.pincode,
        area: primary.area || secondary.area,
        landmark: primary.landmark || secondary.landmark,
        city: primary.city || secondary.city,
        state: primary.state || secondary.state,
        countryCode: primary.countryCode || secondary.countryCode
    };
};

/**
 * Prompts the browser for GPS coordinates (only when user clicks) and
 * reverse-geocodes them using free, keyless public services (OpenStreetMap Nominatim,
 * Photon, and BigDataCloud fallbacks). Coordinates are never persisted or logged.
 */
export const detectCurrentLocationAddress = async () => {
    if (typeof window === 'undefined' || !navigator?.geolocation) {
        throw new Error('Location detection is not supported on this browser. Please enter your pincode manually.');
    }

    if (!window.isSecureContext) {
        throw new Error('Location detection requires a secure HTTPS connection. Please enter your pincode manually.');
    }

    const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
            resolve,
            (err) => {
                if (err.code === 1) {
                    reject(new Error('Location permission denied. Please allow location access in your browser or enter your address manually.'));
                } else if (err.code === 3) {
                    reject(new Error('Location request timed out. Please try again or enter your pincode manually.'));
                } else {
                    reject(new Error('Unable to detect your location right now. Please enter your pincode manually.'));
                }
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 60000
            }
        );
    });

    const lat = Number(position.coords.latitude).toFixed(6);
    const lon = Number(position.coords.longitude).toFixed(6);

    let result = null;

    try {
        const nomData = await fetchWithTimeout(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&addressdetails=1&accept-language=en`,
            7000
        );
        result = parseNominatimAddress(nomData);
    } catch {
        result = null;
    }

    if (!result?.pincode || !result?.area) {
        try {
            const photonData = await fetchWithTimeout(
                `https://photon.komoot.io/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&lang=en`,
                7000
            );
            result = mergeLocations(result, parsePhotonAddress(photonData));
        } catch {
            // Continue to BigDataCloud fallback
        }
    }

    if (!result?.pincode || !result?.area) {
        try {
            const bdcData = await fetchWithTimeout(
                `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&localityLanguage=en`,
                7000
            );
            result = mergeLocations(result, parseBigDataCloudAddress(bdcData));
        } catch {
            // Keep existing merged result
        }
    }

    if (!result || (!result.pincode && !result.area && !result.city)) {
        throw new Error('Could not match your location to an address. Please enter your pincode manually.');
    }

    if (result.countryCode && result.countryCode !== 'in') {
        throw new Error('Detected location appears outside India. Please enter your Indian delivery pincode manually.');
    }

    return result;
};
