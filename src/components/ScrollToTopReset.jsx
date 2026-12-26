import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { logClientActivity } from '../utils/clientLogger';

const SELF_LOGGED_PREFIXES = ['/about', '/blog', '/checkout', '/collection/', '/contact', '/product/', '/wishlist'];

const ScrollToTopReset = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    // 1. Immediately reset default browser scroll without smooth animation
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

    // 2. Force Lenis smooth scroll engine to reset its internal virtual coordinates instantly
    if (window.lenis) {
      window.lenis.scrollTo(0, { immediate: true, force: true });
    }

    // 3. Log routes not already self-logged by individual pages so Admin sees every page visit
    const lower = pathname.toLowerCase();
    const isSelfLogged =
      lower === '/' ||
      lower === '/account' ||
      lower.startsWith('/admin') ||
      SELF_LOGGED_PREFIXES.some((prefix) => lower.startsWith(prefix));

    if (!isSelfLogged) {
      logClientActivity('Opened page', pathname);
    }
  }, [pathname]);

  return null;
};

export default ScrollToTopReset;
