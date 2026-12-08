const METRO_CITIES = new Set([
    'mumbai', 'mumbai suburban', 'thane', 'navi mumbai',
    'delhi', 'new delhi', 'central delhi', 'east delhi', 'north delhi', 'south delhi', 'west delhi',
    'north east delhi', 'north west delhi', 'south east delhi', 'south west delhi', 'shahdara',
    'gurugram', 'gurgaon', 'noida', 'gautam buddha nagar', 'ghaziabad', 'faridabad',
    'bengaluru', 'bangalore', 'bengaluru urban', 'bengaluru rural',
    'hyderabad', 'rangareddy', 'medchal malkajgiri',
    'chennai', 'kolkata', 'pune', 'ahmedabad'
]);

const REMOTE_STATES = new Set([
    'jammu and kashmir', 'jammu & kashmir', 'ladakh',
    'himachal pradesh', 'uttarakhand',
    'arunachal pradesh', 'assam', 'manipur', 'meghalaya',
    'mizoram', 'nagaland', 'sikkim', 'tripura',
    'andaman and nicobar islands', 'lakshadweep'
]);

const parseDayRange = (value, fallbackMin, fallbackMax) => {
    const parts = String(value || '')
        .split('-')
        .map(p => parseInt(p.trim(), 10))
        .filter(n => !isNaN(n) && n >= 0);
    if (parts.length === 1) {
        const d = Math.min(Math.max(parts[0], 0), 30);
        return { minDays: d, maxDays: d };
    }
    if (parts.length >= 2) {
        const minD = Math.min(Math.max(parts[0], 0), 30);
        const maxD = Math.min(Math.max(parts[1], minD), 30);
        return { minDays: minD, maxDays: maxD };
    }
    return { minDays: fallbackMin, maxDays: fallbackMax };
};

const formatDateLabel = (utcNoon) =>
    utcNoon.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC'
    });

const shiftSunday = (d) => {
    const copy = new Date(d.getTime());
    if (copy.getUTCDay() === 0) copy.setUTCDate(copy.getUTCDate() + 1);
    return copy;
};

/**
 * Client-side fallback delivery estimator using India Post + site settings.
 * Ensures customers never see raw server/route errors if backend hasn't reloaded yet.
 */
export async function estimateDeliveryFallback(pincode, siteSettings = {}) {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
    const payload = await res.json();
    if (!Array.isArray(payload) || payload[0]?.Status !== 'Success' || !payload[0].PostOffice?.length) {
        return { valid: false, message: 'No delivery service found for this pincode.' };
    }

    const po = payload[0].PostOffice[0];
    const city = (po.District || po.Name || '').trim();
    const state = (po.State || '').trim();

    const normCity = city.toLowerCase();
    const normState = state.toLowerCase();
    const whCity = (siteSettings.warehouse_city || 'Bhavnagar').toLowerCase().trim();
    const whState = (siteSettings.warehouse_state || 'Gujarat').toLowerCase().trim();

    let range = parseDayRange(siteSettings.delivery_days_roi, 4, 6);
    if (normCity && whCity && (normCity === whCity || normCity.includes(whCity))) {
        range = parseDayRange(siteSettings.delivery_days_local, 1, 2);
    } else if (normState && whState && normState === whState) {
        range = parseDayRange(siteSettings.delivery_days_state, 2, 3);
    } else if (METRO_CITIES.has(normCity)) {
        range = parseDayRange(siteSettings.delivery_days_metro, 3, 4);
    } else if (REMOTE_STATES.has(normState)) {
        range = parseDayRange(siteSettings.delivery_days_remote, 6, 8);
    }

    const cutoffHour = siteSettings.dispatch_cutoff_hour !== undefined ? Number(siteSettings.dispatch_cutoff_hour) : 14;
    const dispatchOnSunday = Boolean(siteSettings.dispatch_on_sunday);

    const ist = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
    const dispatchDate = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate(), 12, 0, 0));
    let sameDay = ist.getUTCHours() < cutoffHour;
    if (!sameDay) dispatchDate.setUTCDate(dispatchDate.getUTCDate() + 1);
    if (!dispatchOnSunday && dispatchDate.getUTCDay() === 0) {
        dispatchDate.setUTCDate(dispatchDate.getUTCDate() + 1);
        sameDay = false;
    }

    let minDate = shiftSunday(new Date(dispatchDate.getTime() + range.minDays * 86400000));
    let maxDate = shiftSunday(new Date(dispatchDate.getTime() + range.maxDays * 86400000));
    if (maxDate < minDate) maxDate = new Date(minDate.getTime());

    const minText = formatDateLabel(minDate);
    const maxText = formatDateLabel(maxDate);
    const h12 = cutoffHour % 12 === 0 ? 12 : cutoffHour % 12;
    const ampm = cutoffHour >= 12 ? 'PM' : 'AM';

    return {
        valid: true,
        enabled: true,
        pincode,
        city,
        state,
        delivery_by_text: maxText,
        estimated_date_text: minText === maxText ? minText : `${minText} – ${maxText}`,
        dispatch_note: sameDay ? `Same-day dispatch before ${h12}:00 ${ampm}` : `Dispatches on ${formatDateLabel(dispatchDate)}`,
        cod_available: siteSettings.partial_cod_enabled !== undefined ? Boolean(siteSettings.partial_cod_enabled) : true
    };
}
