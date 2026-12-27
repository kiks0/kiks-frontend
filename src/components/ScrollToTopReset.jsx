import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { logClientActivity } from '../utils/clientLogger';

const ROUTE_LOG_LABELS = {
  '/fragrance': 'Opened fragrances page',
  '/login': 'Opened login page',
  '/register': 'Opened register page',
  '/orders': 'Opened orders page',
  '/addresses': 'Opened addresses page',
  '/account/personal-details': 'Opened personal details page',
  '/account/security': 'Opened security settings page',
  '/payment-cancelled': 'Opened payment cancelled page',
  '/privacy-policy': 'Opened privacy policy page',
  '/terms-conditions': 'Opened terms & conditions page',
  '/return-policy': 'Opened return policy page',
  '/refund-policy': 'Opened refund policy page',
  '/cancellation-policy': 'Opened cancellation policy page',
  '/disclaimer': 'Opened disclaimer page',
};

const ScrollToTopReset = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    // 1. Immediately reset default browser scroll without smooth animation
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

    // 2. Force Lenis smooth scroll engine to reset its internal virtual coordinates instantly
    if (window.lenis) {
      window.lenis.scrollTo(0, { immediate: true, force: true });
    }

    // 3. Log only real KIKS pages with clear human-readable names (ignore bot/404 WordPress URLs)
    const lower = pathname.replace(/\/+$/, '').toLowerCase() || '/';
    if (ROUTE_LOG_LABELS[lower]) {
      logClientActivity(ROUTE_LOG_LABELS[lower]);
    } else if (lower.startsWith('/order-success/')) {
      const orderId = pathname.split('/')[2] || '';
      logClientActivity('Opened order confirmation page', orderId ? `#${orderId}` : '');
    }
  }, [pathname]);

  return null;
};

export default ScrollToTopReset;
