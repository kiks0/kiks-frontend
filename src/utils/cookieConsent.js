export const CONSENT_STORAGE_KEY = 'cookie_consent_prefs';
export const LEGACY_COOKIE_KEY = 'cookies_accepted';
export const OPEN_COOKIE_PREFS_EVENT = 'open_cookie_preferences';

export const DEFAULT_CONSENT = {
  necessary: true,
  functional: false,
  analytics: false,
  advertising: false,
};

export const COOKIE_CATEGORIES = [
  {
    id: 'necessary',
    title: 'Strictly Necessary',
    subtitle: 'Essential cookies & storage for core store functionality',
    locked: true,
    services: [
      {
        name: 'Account & Security Session',
        type: 'Essential',
        description:
          'Maintains secure authentication sessions and protects your account and orders from unauthorized access.',
        items: [
          { key: 'Session & Authentication', duration: '24 Hours' },
          { key: 'Security Verification', duration: 'Active Session' },
        ],
      },
      {
        name: 'Shopping Bag & Checkout',
        type: 'Essential',
        description:
          'Preserves your curated fragrance bag, complimentary gift threshold, currency, and saved privacy choices.',
        items: [
          { key: 'Bag & Currency State', duration: 'Persistent' },
          { key: 'Privacy Preferences', duration: '12 Months' },
        ],
      },
      {
        name: 'Payment Processing',
        type: 'Essential',
        description:
          'Enables encrypted fraud prevention and payment verification safely during checkout.',
        items: [{ key: 'Payment Gateway Session', duration: 'Checkout Session' }],
      },
      {
        name: 'Storefront Delivery & Media',
        type: 'Essential',
        description:
          'Ensures fast, reliable loading of boutique pages, photography, and storefront resources.',
        items: [{ key: 'Content Delivery Routing', duration: 'Session' }],
      },
    ],
  },
  {
    id: 'functional',
    title: 'Functional',
    subtitle: 'Cookies & storage for enhanced personal convenience',
    locked: false,
    services: [
      {
        name: 'Experience & Audio Preferences',
        type: 'Preference',
        description:
          'Remembers whether you muted background boutique audio and preserves your display choices.',
        items: [{ key: 'Audio & Display Settings', duration: 'Persistent' }],
      },
      {
        name: 'Delivery & Region Formatting',
        type: 'Preference',
        description:
          'Remembers your last checked delivery pincode preview and region/language formatting.',
        items: [{ key: 'Delivery & Region Cache', duration: 'Session' }],
      },
    ],
  },
  {
    id: 'analytics',
    title: 'Analytics',
    subtitle: 'Analytics cookies for understanding site performance & traffic',
    locked: false,
    services: [
      {
        name: 'Storefront Performance Analytics',
        type: 'Analytics',
        description:
          'Measures page visits, fragrance discovery, and checkout funnel performance in aggregated form.',
        items: [
          { key: 'Traffic & Usage Insights', duration: 'Up to 2 Years' },
          { key: 'Analytics Storage Signal', duration: 'Consent-based' },
        ],
      },
    ],
  },
  {
    id: 'advertising',
    title: 'Advertising',
    subtitle: 'Advertising signals for relevant offers & campaign attribution',
    locked: false,
    services: [
      {
        name: 'Campaign & Offer Relevance',
        type: 'Marketing',
        description:
          'Helps measure fragrance campaign effectiveness and avoids showing irrelevant promotions.',
        items: [
          { key: 'Campaign Attribution', duration: 'Consent-based' },
          { key: 'Offer Personalization', duration: 'Consent-based' },
        ],
      },
    ],
  },
];

export const getSavedConsent = () => {
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        necessary: true,
        functional: Boolean(parsed.functional),
        analytics: Boolean(parsed.analytics),
        advertising: Boolean(parsed.advertising),
        updatedAt: parsed.updatedAt || null,
      };
    }
    if (localStorage.getItem(LEGACY_COOKIE_KEY) === 'true') {
      return {
        necessary: true,
        functional: true,
        analytics: true,
        advertising: true,
        updatedAt: null,
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
};

export const applyGoogleConsent = (prefs) => {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  const consentPayload = {
    security_storage: 'granted',
    functionality_storage: prefs.functional ? 'granted' : 'denied',
    personalization_storage: prefs.functional ? 'granted' : 'denied',
    analytics_storage: prefs.analytics ? 'granted' : 'denied',
    ad_storage: prefs.advertising ? 'granted' : 'denied',
    ad_user_data: prefs.advertising ? 'granted' : 'denied',
    ad_personalization: prefs.advertising ? 'granted' : 'denied',
  };
  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', consentPayload);
  } else {
    gtag('consent', 'update', consentPayload);
  }
  window.dataLayer.push({
    event: 'consent_preferences_updated',
    cookie_consent: {
      necessary: true,
      functional: Boolean(prefs.functional),
      analytics: Boolean(prefs.analytics),
      advertising: Boolean(prefs.advertising),
    },
  });
};

export const saveCookieConsent = (prefs) => {
  const normalized = {
    necessary: true,
    functional: Boolean(prefs.functional),
    analytics: Boolean(prefs.analytics),
    advertising: Boolean(prefs.advertising),
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(normalized));
    localStorage.setItem(LEGACY_COOKIE_KEY, 'true');
  } catch {
    // Ignore storage write errors in private mode
  }
  applyGoogleConsent(normalized);
  return normalized;
};

export const openCookiePreferences = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_COOKIE_PREFS_EVENT));
  }
};
