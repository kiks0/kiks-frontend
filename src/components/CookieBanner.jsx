import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { X, ChevronRight, ChevronLeft, ShieldCheck, Check } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import {
  COOKIE_CATEGORIES,
  DEFAULT_CONSENT,
  OPEN_COOKIE_PREFS_EVENT,
  applyGoogleConsent,
  getSavedConsent,
  saveCookieConsent,
} from '../utils/cookieConsent';
import { logClientActivity } from '../utils/clientLogger';

const ToggleSwitch = ({ checked, disabled, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={(e) => {
      e.stopPropagation();
      if (!disabled) onChange(!checked);
    }}
    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200 ${
      disabled
        ? 'bg-neutral-200 border-neutral-300 cursor-not-allowed opacity-75'
        : checked
        ? 'bg-black border-black cursor-pointer'
        : 'bg-neutral-200 border-neutral-300 hover:border-black/40 cursor-pointer'
    }`}
  >
    <span
      className={`inline-flex h-4 w-4 items-center justify-center rounded-full bg-white shadow-xs transition-transform duration-200 ${
        checked ? 'translate-x-5.5' : 'translate-x-1'
      }`}
    >
      {checked ? (
        <Check size={10} strokeWidth={3} className="text-black" />
      ) : (
        <X size={10} strokeWidth={2.5} className="text-neutral-500" />
      )}
    </span>
  </button>
);

const CookieBanner = () => {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  const [isBannerVisible, setIsBannerVisible] = useState(false);
  const [isPrefsOpen, setIsPrefsOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [prefs, setPrefs] = useState(DEFAULT_CONSENT);

  useEffect(() => {
    const saved = getSavedConsent();
    if (saved) {
      setPrefs(saved);
      applyGoogleConsent(saved);
    } else if (!isAdmin) {
      const timer = setTimeout(() => setIsBannerVisible(true), 1200);
      return () => clearTimeout(timer);
    }
  }, [isAdmin]);

  useEffect(() => {
    const handleOpenPrefs = () => {
      const saved = getSavedConsent();
      if (saved) setPrefs(saved);
      setSelectedCategory(null);
      setIsPrefsOpen(true);
    };
    window.addEventListener(OPEN_COOKIE_PREFS_EVENT, handleOpenPrefs);
    return () => window.removeEventListener(OPEN_COOKIE_PREFS_EVENT, handleOpenPrefs);
  }, []);

  useEffect(() => {
    if (isPrefsOpen) {
      document.body.style.overflow = 'hidden';
      if (window.lenis) window.lenis.stop();
    } else {
      document.body.style.overflow = 'unset';
      if (window.lenis) window.lenis.start();
    }
    return () => {
      document.body.style.overflow = 'unset';
      if (window.lenis) window.lenis.start();
    };
  }, [isPrefsOpen]);

  const handleAcceptAll = () => {
    const next = saveCookieConsent({
      necessary: true,
      functional: true,
      analytics: true,
      advertising: true,
    });
    logClientActivity('Cookie Consent', 'Accept All (Functional: ON, Analytics: ON, Advertising: ON)');
    setPrefs(next);
    setIsBannerVisible(false);
    setIsPrefsOpen(false);
    setSelectedCategory(null);
  };

  const handleAcceptNecessary = () => {
    const next = saveCookieConsent({
      necessary: true,
      functional: false,
      analytics: false,
      advertising: false,
    });
    logClientActivity('Cookie Consent', 'Only Necessary (Functional: OFF, Analytics: OFF, Advertising: OFF)');
    setPrefs(next);
    setIsBannerVisible(false);
    setIsPrefsOpen(false);
    setSelectedCategory(null);
  };

  const handleAcceptSelected = () => {
    const next = saveCookieConsent(prefs);
    logClientActivity(
      'Cookie Consent',
      `Custom (Functional: ${next.functional ? 'ON' : 'OFF'}, Analytics: ${next.analytics ? 'ON' : 'OFF'}, Advertising: ${next.advertising ? 'ON' : 'OFF'})`
    );
    setPrefs(next);
    setIsBannerVisible(false);
    setIsPrefsOpen(false);
    setSelectedCategory(null);
  };

  const openPreferencesModal = () => {
    const saved = getSavedConsent();
    if (saved) setPrefs(saved);
    setSelectedCategory(null);
    setIsPrefsOpen(true);
  };

  if (isAdmin) return null;

  const activeCategoryObj = COOKIE_CATEGORIES.find((c) => c.id === selectedCategory);

  return (
    <>
      {/* Bottom Cookie Consent Banner */}
      <AnimatePresence>
        {isBannerVisible && !isPrefsOpen && (
          <motion.div
            data-kiks-cookie-banner="true"
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.19, 1, 0.22, 1] }}
            className="fixed bottom-0 left-0 right-0 z-[1000] bg-white border-t border-black/15 shadow-[0_-12px_40px_rgba(0,0,0,0.08)] font-sans"
          >
            <div className="max-w-7xl mx-auto px-5 py-5 sm:px-8 sm:py-6">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 lg:gap-8">
                {/* Left Copy */}
                <div className="space-y-2 max-w-3xl pr-6 lg:pr-0 relative">
                  <button
                    type="button"
                    aria-label="Close cookie banner"
                    onClick={() => setIsBannerVisible(false)}
                    className="lg:hidden absolute -top-1 right-0 p-1.5 text-black/50 hover:text-black transition-colors cursor-pointer"
                  >
                    <X size={18} strokeWidth={1.6} />
                  </button>
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={16} strokeWidth={1.6} className="text-black shrink-0" />
                    <h4 className="text-[12px] sm:text-[13px] tracking-[0.22em] uppercase font-bold text-black">
                      Cookie Consent
                    </h4>
                  </div>
                  <p className="text-[12px] sm:text-[13px] text-black/75 leading-relaxed normal-case font-normal">
                    We use cookies to enhance your browsing experience, remember your preferences, and analyze our traffic. By clicking &ldquo;Accept All&rdquo;, you consent to our use of cookies.
                  </p>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-1">
                    <Link
                      to="/privacy-policy"
                      onClick={() => setIsBannerVisible(false)}
                      className="text-[11px] text-black/65 hover:text-black underline underline-offset-4 transition-colors normal-case"
                    >
                      Privacy Policy
                    </Link>
                    <Link
                      to="/terms-conditions"
                      onClick={() => setIsBannerVisible(false)}
                      className="text-[11px] text-black/65 hover:text-black underline underline-offset-4 transition-colors normal-case"
                    >
                      Terms &amp; Conditions
                    </Link>
                  </div>
                </div>

                {/* Right Stacked Action Buttons (Lenskart / Luxury Style) */}
                <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 w-full lg:w-[235px] shrink-0">
                  <button
                    type="button"
                    onClick={handleAcceptAll}
                    className="w-full py-2.5 px-5 bg-black text-white border border-black text-[11px] tracking-[0.18em] uppercase font-bold hover:bg-neutral-800 transition-colors cursor-pointer"
                  >
                    Accept All
                  </button>
                  <button
                    type="button"
                    onClick={handleAcceptNecessary}
                    className="w-full py-2.5 px-5 bg-white text-black border border-black/25 text-[11px] tracking-[0.16em] uppercase font-bold hover:border-black transition-colors cursor-pointer"
                  >
                    Accept Only Necessary
                  </button>
                  <button
                    type="button"
                    onClick={openPreferencesModal}
                    className="w-full py-2.5 px-5 bg-white text-black border border-black/25 text-[11px] tracking-[0.16em] uppercase font-bold hover:border-black transition-colors cursor-pointer"
                  >
                    Personalize Cookies
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Consent Preferences Center Drawer/Modal */}
      <AnimatePresence>
        {isPrefsOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[250000] flex items-center justify-center p-0 sm:p-4 md:p-6 font-sans"
          >
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black/45 backdrop-blur-xs"
              onClick={() => setIsPrefsOpen(false)}
            />

            {/* Modal Container */}
            <motion.div
              data-lenis-prevent="true"
              data-lenis-prevent-wheel="true"
              data-lenis-prevent-touch="true"
              initial={{ y: 24, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 24, opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="relative z-10 w-full h-[100dvh] sm:h-auto sm:max-h-[88vh] sm:max-w-[540px] bg-white border border-black/15 shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Modal Header */}
              <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-black/10 flex items-center justify-between bg-white shrink-0">
                <h3 className="text-[14px] sm:text-[15px] font-bold tracking-[0.16em] uppercase text-black">
                  Consent Preferences Center
                </h3>
                <button
                  type="button"
                  aria-label="Close preferences center"
                  onClick={() => setIsPrefsOpen(false)}
                  className="p-1.5 text-black/50 hover:text-black transition-colors rounded-full hover:bg-black/5 cursor-pointer"
                >
                  <X size={18} strokeWidth={1.6} />
                </button>
              </div>

              {/* Scrollable Body */}
              <div
                data-lenis-prevent="true"
                data-lenis-prevent-wheel="true"
                data-lenis-prevent-touch="true"
                className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6 space-y-5 custom-scrollbar"
              >
                {!activeCategoryObj ? (
                  <>
                    {/* Intro */}
                    <div>
                      <p className="text-[10px] tracking-[0.22em] uppercase font-bold text-black/45 mb-2">
                        Cookie Usage
                      </p>
                      <p className="text-[12px] sm:text-[13px] text-black/75 leading-relaxed normal-case font-normal">
                        We use cookies and local storage to enhance your luxury shopping experience, maintain secure login sessions, and analyze storefront performance. By clicking &ldquo;Accept All&rdquo;, you consent to optional cookies.
                      </p>
                    </div>

                    {/* Category List */}
                    <div className="divide-y divide-black/10 border-y border-black/10">
                      {COOKIE_CATEGORIES.map((cat) => {
                        const isChecked = cat.locked ? true : Boolean(prefs[cat.id]);
                        const itemCount = cat.services.reduce((sum, s) => sum + s.items.length, 0);
                        return (
                          <div
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.id)}
                            className="py-4 flex items-center justify-between gap-4 cursor-pointer group hover:bg-neutral-50/70 -mx-2 px-2 rounded-xs transition-colors"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[13px] font-bold text-black tracking-wide">
                                  {cat.title}
                                </span>
                                {cat.locked && (
                                  <span className="text-[9px] tracking-[0.14em] uppercase font-bold text-black/60 bg-neutral-100 border border-black/10 px-2 py-0.5 rounded-full">
                                    Always Enabled
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-black/65 mt-0.5 normal-case leading-snug">
                                {cat.subtitle}
                              </p>
                              <p className="text-[10px] text-black/45 mt-1 font-medium">
                                {cat.services.length} {cat.services.length === 1 ? 'service' : 'services'} • {itemCount} {itemCount === 1 ? 'item' : 'items'}
                              </p>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              <ChevronRight
                                size={16}
                                className="text-black/40 group-hover:text-black group-hover:translate-x-0.5 transition-all"
                              />
                              <ToggleSwitch
                                checked={isChecked}
                                disabled={cat.locked}
                                label={`Toggle ${cat.title} cookies`}
                                onChange={(val) =>
                                  setPrefs((prev) => ({ ...prev, [cat.id]: val }))
                                }
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* More Information */}
                    <div className="space-y-2.5 pt-1">
                      <p className="text-[10px] tracking-[0.22em] uppercase font-bold text-black/45">
                        More Information
                      </p>
                      <p className="text-[12px] text-black/70 leading-relaxed normal-case font-normal">
                        For any questions regarding our cookie policy and your privacy choices, please{' '}
                        <Link
                          to="/contact"
                          onClick={() => setIsPrefsOpen(false)}
                          className="font-bold text-black underline underline-offset-4 hover:text-black/70"
                        >
                          contact us
                        </Link>
                        .
                      </p>
                      <div className="flex flex-wrap gap-2.5 pt-1">
                        <Link
                          to="/privacy-policy"
                          onClick={() => setIsPrefsOpen(false)}
                          className="px-3.5 py-2 border border-black/15 text-[11px] font-medium text-black hover:border-black transition-colors normal-case"
                        >
                          Privacy Policy
                        </Link>
                        <Link
                          to="/terms-conditions"
                          onClick={() => setIsPrefsOpen(false)}
                          className="px-3.5 py-2 border border-black/15 text-[11px] font-medium text-black hover:border-black transition-colors normal-case"
                        >
                          Terms &amp; Conditions
                        </Link>
                      </div>
                    </div>
                  </>
                ) : (
                  /* Drill-down Category Detail View */
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3 pb-3 border-b border-black/10">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <button
                          type="button"
                          aria-label="Back to categories"
                          onClick={() => setSelectedCategory(null)}
                          className="w-8 h-8 rounded-full border border-black/20 flex items-center justify-center text-black hover:bg-black hover:text-white transition-colors shrink-0 cursor-pointer"
                        >
                          <ChevronLeft size={16} />
                        </button>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-[14px] font-bold text-black tracking-wide truncate">
                              {activeCategoryObj.title}
                            </h4>
                            {activeCategoryObj.locked && (
                              <span className="text-[9px] tracking-[0.12em] uppercase font-bold text-black/60 bg-neutral-100 border border-black/10 px-2 py-0.5 rounded-full">
                                Always Enabled
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={activeCategoryObj.locked ? true : Boolean(prefs[activeCategoryObj.id])}
                        disabled={activeCategoryObj.locked}
                        label={`Toggle ${activeCategoryObj.title} cookies`}
                        onChange={(val) =>
                          setPrefs((prev) => ({ ...prev, [activeCategoryObj.id]: val }))
                        }
                      />
                    </div>

                    <p className="text-[12px] text-black/75 normal-case leading-relaxed">
                      {activeCategoryObj.subtitle}
                    </p>

                    <div className="space-y-3">
                      <p className="text-[10px] tracking-[0.2em] uppercase font-bold text-black/45">
                        Services &amp; Cookies Used
                      </p>
                      {activeCategoryObj.services.map((svc) => (
                        <div
                          key={svc.name}
                          className="border border-black/10 bg-neutral-50/70 p-3.5 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[12px] font-bold text-black">
                              {svc.name}
                            </span>
                            <span className="text-[9px] tracking-wider uppercase font-bold text-black/60 bg-white border border-black/10 px-2 py-0.5 shrink-0">
                              {svc.type}
                            </span>
                          </div>
                          <p className="text-[11px] text-black/70 leading-relaxed normal-case">
                            {svc.description}
                          </p>
                          <div className="space-y-1 pt-1">
                            {svc.items.map((item) => (
                              <div
                                key={item.key}
                                className="flex items-center justify-between gap-2 bg-white border border-black/5 px-2.5 py-1.5 text-[10px]"
                              >
                                <span className="font-mono text-black/80 truncate">{item.key}</span>
                                <span className="text-black/50 shrink-0">{item.duration}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sticky Modal Footer Actions */}
              <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-t border-black/10 bg-white shrink-0 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  className="py-2.5 px-3 bg-black text-white border border-black text-[10px] tracking-[0.14em] uppercase font-bold hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  Accept All
                </button>
                <button
                  type="button"
                  onClick={handleAcceptNecessary}
                  className="py-2.5 px-3 bg-white text-black border border-black/25 text-[10px] tracking-[0.12em] uppercase font-bold hover:border-black transition-colors cursor-pointer"
                >
                  Only Necessary
                </button>
                <button
                  type="button"
                  onClick={handleAcceptSelected}
                  className="py-2.5 px-3 bg-neutral-900 text-white border border-black text-[10px] tracking-[0.14em] uppercase font-bold hover:bg-black transition-colors cursor-pointer"
                >
                  Accept Selected
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default CookieBanner;
