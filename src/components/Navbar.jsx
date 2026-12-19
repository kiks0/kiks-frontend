import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Menu, X, ShoppingBag, Heart, User, UserPlus, ChevronDown, Shield, ChevronLeft, ArrowRight, LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toggleWishlistAndSync, clearWishlist } from '../store/wishlistSlice';
import { openAuthModal, openWishlistAuthPopup, openCart, closeCart } from '../store/uiSlice';
import { logout } from '../store/authSlice';
import { clearCart } from '../store/cartSlice';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import SearchOverlay from './SearchOverlay';
import CartDrawer from './CartDrawer';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Navbar = () => {
  const location = useLocation();
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const wishlistCount = wishlistItems.length;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { t, i18n } = useTranslation();

  const currentPath = location.pathname.toLowerCase();
  const isWhiteThemePage = 
    currentPath.includes('/account') || 
    currentPath.includes('/admin') || 
    currentPath.includes('/blog') || 
    currentPath.includes('/addresses') || 
    currentPath.includes('/orders') || 
    currentPath.includes('/wishlist') ||
    currentPath.includes('/checkout') ||
    currentPath.includes('/order-success') ||
    currentPath.includes('/payment-cancelled') ||
    currentPath.includes('/login') ||
    currentPath.includes('/register') ||
    currentPath.includes('/privacy-policy') ||
    currentPath.includes('/terms-conditions') ||
    currentPath.includes('/return-policy') ||
    currentPath.includes('/refund-policy') ||
    currentPath.includes('/cancellation-policy') ||
    currentPath.includes('/disclaimer') ||
    currentPath.includes('/about') ||
    (currentPath.includes('/collection') && (location.pathname.split('/').length > 3 || location.search.includes('view=products'))) ||
    currentPath.includes('/product') ||
    currentPath.includes('/fragrance') ||
    currentPath.includes('/contact');
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showMenu, setShowMenu] = useState(true);
  const [isCollectionsHovered, setIsCollectionsHovered] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const isCartOpen = useSelector((state) => state.ui.isCartOpen);
  const setIsCartOpen = (isOpen) => isOpen ? dispatch(openCart()) : dispatch(closeCart());
  const [navCollections, setNavCollections] = useState([]);
  const [mobileMenuLevel, setMobileMenuLevel] = useState('main'); // 'main' or 'collections'
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const { items: cartItems, total: cartTotal } = useSelector((state) => state.cart);
  const { isAuthenticated, user, token } = useSelector((state) => state.auth);
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const isAdmin = user && (
    user.email === 'kiksultraluxury@gmail.com' ||
    user.email === 'hit.goyani1010@gmail.com'
  );

  const handleLogout = async () => {
    setShowLogoutConfirm(false);

    if (user && token) {
      fetch(`${API_URL}/api/carts/sync`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          user_id: user.id,
          email: user.email,
          items: cartItems.map(i => ({
            product_id: i.id,
            product_name: i.name,
            quantity: i.quantity,
            price: i.price,
            sale_price: i.sale_price,
            image_url: i.image_url,
            size: i.size
          }))
        })
      }).catch(err => console.error("Final logout sync failed:", err));
    }

    try {
      await fetch(`${API_URL}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include'
      });
    } catch (err) {
      console.error("Backend logout failed:", err);
    }

    dispatch(logout());
    dispatch(clearWishlist());
    dispatch(clearCart());
    window.location.href = '/';
  };

  const lastScrollY = useRef(0);

  useEffect(() => {
    // Fetch collections for navigation
    fetch(`${API_URL}/api/collections`)
      .then(res => res.json())
      .then(data => setNavCollections(data))
      .catch(() => { });

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }

      if (isMobileMenuOpen) return; // Don't hide navbar if menu is open

      if (currentScrollY < 50) {
        // At the top
        setShowMenu(true);
      } else if (currentScrollY > lastScrollY.current) {
        // Scrolling down
        setShowMenu(false);
      } else {
        // Scrolling up
        setShowMenu(true);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isMobileMenuOpen]);

  // Handle Route Changes (Close menu and reset scroll lock)
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setMobileMenuLevel('main');
    // Ensure scroll is restored on route change as a fail-safe
    document.body.style.overflow = 'unset';
  }, [location.pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  return (
    <>
      <motion.nav 
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: {
              staggerChildren: 0.2,
              delayChildren: 1.5,
              duration: 0.8
            }
          }
        }}
        className={`fixed w-full z-[99999] transition-colors duration-300 ${isScrolled || isWhiteThemePage || isMobileMenuOpen ? 'bg-white py-0 shadow-sm text-black' : 'bg-transparent py-0.5 text-white'}`}
      >
        <div className="container mx-auto px-5 lg:px-12 flex flex-col items-center">

          {/* ======================================= */}
          {/* MOBILE NAVBAR (Visisble only on Mobile) */}
          {/* ======================================= */}
          <div className={`flex md:hidden flex-row items-center justify-between w-full relative z-50 h-[56px] ${isScrolled || isWhiteThemePage || isMobileMenuOpen ? 'text-black' : 'text-white'}`}>

            {/* Left: Mobile Menu & Search */}
            <motion.div 
              variants={{ hidden: { opacity: 0, y: -20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } } }}
              className="flex items-center space-x-1.5 px-1"
            >
              <button
                type="button"
                aria-label="Toggle menu"
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 active:scale-95 cursor-pointer ${isScrolled || isWhiteThemePage || isMobileMenuOpen ? 'text-black/80 hover:text-black hover:bg-black/[0.06]' : 'text-white/85 hover:text-white hover:bg-white/15'}`}
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
              </button>
              <button
                type="button"
                aria-label="Search fragrances"
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 active:scale-95 cursor-pointer ${isScrolled || isWhiteThemePage || isMobileMenuOpen ? 'text-black/80 hover:text-black hover:bg-black/[0.06]' : 'text-white/85 hover:text-white hover:bg-white/15'}`}
                onClick={() => { setIsSearchOpen(true); setIsMobileMenuOpen(false); }}
              >
                <Search size={18} strokeWidth={1.5} />
              </button>
            </motion.div>

            {/* Center: Brand Logo */}
            <motion.div 
              variants={{ hidden: { opacity: 0, y: -20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } } }}
              className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 flex justify-center pointer-events-none"
            >
              <Link
                to="/"
                onClick={(e) => {
                  e.preventDefault();
                  setIsMobileMenuOpen(false);
                  window.location.href = '/';
                }}
                className="flex items-center justify-center transform transition hover:opacity-70 pointer-events-auto"
              >
                <img
                  src="/logo-kiks.png"
                  alt="Kiks Logo"
                  width="120"
                  height="40"
                  className="h-10 w-auto object-contain transition-all"
                />
              </Link>
            </motion.div>

            {/* Right: Mobile Icons */}
            <motion.div 
              variants={{ hidden: { opacity: 0, y: -20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } } }}
              className="flex items-center space-x-1.5 px-1"
            >
              <Link
                to="/account"
                aria-label="Account"
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 active:scale-95 ${isScrolled || isWhiteThemePage || isMobileMenuOpen ? 'text-black/80 hover:text-black hover:bg-black/[0.06]' : 'text-white/85 hover:text-white hover:bg-white/15'}`}
              >
                <User size={18} strokeWidth={1.5} />
              </Link>
              <button
                type="button"
                aria-label="Shopping bag"
                onClick={(e) => {
                  e.preventDefault();
                  setIsCartOpen(true);
                }}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 active:scale-95 relative cursor-pointer ${isScrolled || isWhiteThemePage || isMobileMenuOpen ? 'text-black/80 hover:text-black hover:bg-black/[0.06]' : 'text-white/85 hover:text-white hover:bg-white/15'}`}
              >
                <ShoppingBag size={18} strokeWidth={1.5} />
                {cartCount > 0 && (
                  <span className="absolute top-1 right-1 bg-black text-white ring-1 ring-white/40 text-[7px] font-bold w-3.5 h-3.5 rounded-full grid place-items-center pt-[0.5px] pl-[0.5px] leading-none">
                    {cartCount}
                  </span>
                )}
              </button>
            </motion.div>
          </div>

          {/* ========================================= */}
          {/* DESKTOP NAVBAR (Visible only on Desktop)  */}
          {/* ========================================= */}
          <div className="hidden md:flex flex-col items-center w-full relative z-50">

            {/* Top Row: Brand Logo (Center) & Action Icons (Right) */}
            <div className={`w-full flex items-center justify-center relative transition-all duration-500 ${showMenu ? 'pt-3 pb-1' : 'py-2'} px-12`}>
              <motion.div variants={{ hidden: { opacity: 0, y: -20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } } }}>
                <Link
                  to="/"
                  onClick={(e) => {
                    e.preventDefault();
                    window.location.href = '/';
                  }}
                  className="flex items-center justify-center transform transition z-50"
                >
                  <img
                    src="/logo-kiks.png"
                    alt="KIKS Logo"
                    width="180"
                    height="72"
                    className={`w-auto object-contain transition-all duration-500 ${showMenu ? 'h-14 md:h-18' : 'h-9 md:h-11'}`}
                  />
                </Link>
              </motion.div>

              {/* Right Side Icons - Moved to top row */}
              {(() => {
                const isLightNav = isScrolled || isWhiteThemePage;
                const iconBtnClass = `group relative w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer ${
                  isLightNav
                    ? 'text-black/65 hover:text-black hover:bg-black/[0.06] hover:ring-1 hover:ring-black/15'
                    : 'text-white/75 hover:text-white hover:bg-white/15 hover:backdrop-blur-sm hover:ring-1 hover:ring-white/35'
                }`;
                const underlineClass = `pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 h-[1px] w-0 group-hover:w-3.5 transition-all duration-300 ${
                  isLightNav ? 'bg-black' : 'bg-white'
                }`;
                const tooltipClass = `pointer-events-none absolute top-full mt-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 text-[8px] tracking-[0.22em] font-sans uppercase whitespace-nowrap opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 z-50 ${
                  isLightNav
                    ? 'bg-black text-white shadow-md'
                    : 'bg-white/95 text-black backdrop-blur-md shadow-md'
                }`;

                return (
                  <motion.div
                    variants={{ hidden: { opacity: 0, y: -20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } } }}
                    className="flex space-x-1.5 items-center absolute right-12"
                  >
                    <button
                      type="button"
                      aria-label="Search"
                      className={iconBtnClass}
                      onClick={() => { setIsSearchOpen(true); setIsMobileMenuOpen(false); }}
                    >
                      <Search size={18} strokeWidth={1.5} className="transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-[0.5px]" />
                      <span className={underlineClass} />
                      <span className={tooltipClass}>Search</span>
                    </button>

                    <Link
                      to="/account"
                      aria-label="Account"
                      className={iconBtnClass}
                    >
                      <User size={18} strokeWidth={1.5} className="transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-[0.5px]" />
                      <span className={underlineClass} />
                      <span className={tooltipClass}>Account</span>
                    </Link>

                    <button
                      type="button"
                      aria-label="Wishlist"
                      onClick={() => {
                        if (!isAuthenticated) {
                          navigate('/login');
                        } else {
                          navigate('/wishlist');
                        }
                      }}
                      className={iconBtnClass}
                    >
                      <Heart size={18} strokeWidth={1.5} className="transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-[0.5px]" />
                      <span className={underlineClass} />
                      <span className={tooltipClass}>Wishlist</span>
                      {wishlistCount > 0 && (
                        <span className="absolute top-1 right-1 bg-black text-white ring-1 ring-white/40 text-[7px] font-bold w-3.5 h-3.5 rounded-full grid place-items-center pt-[0.5px] pl-[0.5px] leading-none transition-transform duration-300 group-hover:scale-105">
                          {wishlistCount}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      aria-label="Cart"
                      onClick={() => setIsCartOpen(true)}
                      className={iconBtnClass}
                    >
                      <ShoppingBag size={18} strokeWidth={1.5} className="transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-[0.5px]" />
                      <span className={underlineClass} />
                      <span className={tooltipClass}>Cart</span>
                      {cartCount > 0 && (
                        <span className="absolute top-1 right-1 bg-black text-white ring-1 ring-white/40 text-[7px] font-bold w-3.5 h-3.5 rounded-full grid place-items-center pt-[0.5px] pl-[0.5px] leading-none transition-transform duration-300 group-hover:scale-105">
                          {cartCount}
                        </span>
                      )}
                    </button>
                  </motion.div>
                );
              })()}
            </div>

              <div
                className={`w-full flex items-center justify-center relative transition-all duration-500 ease-in-out px-10 ${showMenu ? 'max-h-24 opacity-100 mb-2' : 'max-h-0 opacity-0 mb-0 pointer-events-none'
                  }`}
              >
                <motion.div 
                  className={`flex space-x-16 text-[10px] tracking-[0.3em] font-light items-center mx-auto font-sans ${isScrolled || isWhiteThemePage ? 'text-black' : 'text-white'}`}
                  variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.15 } } }}
                >
                  <motion.div
                    variants={{ hidden: { opacity: 0, y: -10 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } } }}
                    className="relative group h-full flex items-center py-1 cursor-pointer"
                    onMouseEnter={() => setIsCollectionsHovered(true)}
                    onMouseLeave={() => setIsCollectionsHovered(false)}
                  >
                    <div className="opacity-60 hover:opacity-100 transition-all flex items-center">
                      {t('nav.collections')} <ChevronDown size={12} className="ml-1 opacity-60" strokeWidth={1.5} />
                    </div>

                  {/* Minimal Dropdown */}
                  <div className={`absolute top-full left-1/2 -translate-x-1/2 pt-2 transition-all duration-300 ${isCollectionsHovered ? 'opacity-100 translate-y-0 visible' : 'opacity-0 translate-y-2 invisible'}`}>
                    <div className="bg-white border border-black/10 shadow-xl w-64 flex flex-col py-2">
                      {navCollections.length > 0 ? navCollections.map(col => (
                        <Link 
                          key={col.id} 
                          to={`/collection/${col.slug}`} 
                          className="block px-6 py-3 text-[10px] tracking-[0.1em] text-black/70 hover:text-black hover:bg-neutral-50 transition-colors uppercase font-bold"
                          onClick={() => setIsCollectionsHovered(false)}
                        >
                          {col.name}
                        </Link>
                      )) : (
                        <span className="px-6 py-4 text-[10px] tracking-[0.1em] text-black/40">{t('nav.vault_empty')}</span>
                      )}
                    </div>
                  </div>
                  </motion.div>
                  <motion.div variants={{ hidden: { opacity: 0, y: -10 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } } }}>
                    <Link to="/fragrance" className="opacity-60 hover:opacity-100 transition-all block font-sans uppercase">Fragrance</Link>
                  </motion.div>
                  <motion.div variants={{ hidden: { opacity: 0, y: -10 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } } }}>
                    <Link to="/blog" className="opacity-60 hover:opacity-100 transition-all block">{t('nav.blog')}</Link>
                  </motion.div>
                  <motion.div variants={{ hidden: { opacity: 0, y: -10 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } } }}>
                    <Link to="/contact" className="opacity-60 hover:opacity-100 transition-all block">{t('nav.contact')}</Link>
                  </motion.div>
                {!isAuthenticated && (
                  <>
                    <motion.div variants={{ hidden: { opacity: 0, y: -10 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } } }}>
                      <Link to="/login" className="opacity-60 hover:opacity-100 transition-all block">{t('nav.login')}</Link>
                    </motion.div>
                    <motion.div variants={{ hidden: { opacity: 0, y: -10 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } } }}>
                      <Link to="/register" className="opacity-60 hover:opacity-100 transition-all block">{t('nav.register')}</Link>
                    </motion.div>
                  </>
                )}
                {isAuthenticated && isAdmin && (
                  <motion.div variants={{ hidden: { opacity: 0, y: -10 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } } }}>
                    <Link to="/admin" className="opacity-60 hover:opacity-100 transition-all uppercase block">{t('nav.admin')}</Link>
                  </motion.div>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Sidebar (Chanel Style) */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setIsMobileMenuOpen(false); setMobileMenuLevel('main'); }}
              className="fixed inset-0 bg-white/95 backdrop-blur-md z-[100000] md:hidden"
            />

            {/* Sidebar */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 w-[85%] max-w-[400px] bg-white z-[100001] md:hidden flex flex-col shadow-[20px_0_50px_rgba(0,0,0,0.1)] border-r border-black/5"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-black/10">
                <div className="flex items-center space-x-4">
                  {mobileMenuLevel !== 'main' && (
                    <button onClick={() => setMobileMenuLevel('main')} className="text-black/60 hover:text-gold-500 transition-colors">
                      <ChevronLeft size={24} strokeWidth={1} />
                    </button>
                  )}
                  <span className="text-[11px] tracking-[0.4em] uppercase font-medium text-black font-serif italic">
                  </span>
                </div>
                <button onClick={() => { setIsMobileMenuOpen(false); setMobileMenuLevel('main'); }} className="text-black/60 hover:text-black transition-colors">
                  <X size={24} strokeWidth={1} />
                </button>
              </div>

              {/* Content Area */}
              <div className="flex-grow overflow-y-auto relative">
                <AnimatePresence mode="wait">
                  {mobileMenuLevel === 'main' ? (
                    <motion.div
                      key="main-level"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="p-8 space-y-8 flex flex-col"
                    >
                      {/* Prominent Register CTA for Guests - At Top */}

                      {/* Main Links */}
                      <div className="space-y-6">
                        <button
                          onClick={() => setMobileMenuLevel('collections')}
                          className="w-full flex items-center justify-between group text-black hover:text-gold-500 transition-colors py-1"
                        >
                          <span className="text-[11px] tracking-[0.25em] uppercase font-medium font-sans">{t('nav.collections')}</span>
                          <ArrowRight size={14} className="text-black/20 group-hover:text-gold-500 transition-all transform group-hover:translate-x-1" />
                        </button>
                      </div>

                      <div className="space-y-8">
                        <Link
                          to="/fragrance"
                          onClick={() => { setIsMobileMenuOpen(false); setMobileMenuLevel('main'); }}
                          className="block text-[11px] tracking-[0.25em] uppercase font-medium font-sans text-black hover:text-gold-500"
                        >
                          Fragrance
                        </Link>

                        <Link
                          to="/blog"
                          onClick={() => { setIsMobileMenuOpen(false); setMobileMenuLevel('main'); }}
                          className="block text-[11px] tracking-[0.25em] uppercase font-medium font-sans text-black hover:text-gold-500"
                        >
                          {t('nav.blog')}
                        </Link>

                        <Link
                          to="/contact"
                          onClick={() => { setIsMobileMenuOpen(false); setMobileMenuLevel('main'); }}
                          className="block text-[11px] tracking-[0.25em] uppercase font-medium font-sans text-black hover:text-gold-500"
                        >
                          {t('nav.contact')}
                        </Link>
                      </div>

                      {/* Account Section */}
                      <div className="pt-10 mt-4 border-t border-black/5 space-y-6">
                        {!isAuthenticated ? (
                          <div className="space-y-6">
                            <Link
                              to="/login"
                              onClick={() => { setIsMobileMenuOpen(false); setMobileMenuLevel('main'); }}
                              className="flex items-center text-[10px] tracking-[0.3em] text-black/80 uppercase hover:text-black font-sans"
                            >
                              <User size={16} className="mr-4" strokeWidth={1} /> {t('nav.login')}
                            </Link>
                            <Link
                              to="/register"
                              onClick={() => { setIsMobileMenuOpen(false); setMobileMenuLevel('main'); }}
                              className="flex items-center text-[10px] tracking-[0.3em] text-black/80 uppercase hover:text-black font-sans mt-6"
                            >
                              <UserPlus size={16} className="mr-4" strokeWidth={1} /> {t('nav.register')}
                            </Link>
                          </div>
                        ) : (

                          <Link
                            to="/account"
                            onClick={() => { setIsMobileMenuOpen(false); setMobileMenuLevel('main'); }}
                            className="flex items-center text-[10px] tracking-[0.3em] text-black/80 uppercase hover:text-black font-sans"
                          >
                            <User size={16} className="mr-4" strokeWidth={1} /> {t('nav.profile')}
                          </Link>
                        )}

                        <button
                          onClick={() => {
                            setIsMobileMenuOpen(false);
                            if (!isAuthenticated) {
                              navigate('/login');
                            } else {
                              navigate('/wishlist');
                            }
                          }}
                          className="flex items-center w-full text-[10px] tracking-[0.3em] text-black/80 uppercase hover:text-black font-sans relative text-left"
                        >
                          <Heart size={16} className="mr-4" strokeWidth={1} /> {t('nav.wishlist')}
                          {wishlistCount > 0 && (
                            <span className="absolute left-4 top-[-6px] bg-black text-white text-[8px] font-bold w-4.5 h-4.5 rounded-full grid place-items-center pt-[0.5px] pl-[1px] shadow-lg leading-none">
                              {wishlistCount}
                            </span>
                          )}
                        </button>

                        {isAuthenticated && isAdmin && (
                          <Link
                            to="/admin"
                            onClick={() => { setIsMobileMenuOpen(false); setMobileMenuLevel('main'); }}
                            className="flex items-center text-[10px] tracking-[0.3em] text-black font-bold uppercase font-sans"
                          >
                            <Shield size={16} className="mr-4" strokeWidth={1} /> {t('nav.admin')}
                          </Link>
                        )}

                        {isAuthenticated && (
                          <button
                            onClick={() => {
                              setIsMobileMenuOpen(false);
                              setShowLogoutConfirm(true);
                            }}
                            className="flex items-center w-full text-[10px] tracking-[0.3em] text-black/80 uppercase hover:text-red-600 font-sans relative text-left transition-colors"
                          >
                            <LogOut size={16} className="mr-4" strokeWidth={1} /> LOGOUT
                          </button>
                        )}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="collections-level"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="p-8 space-y-6"
                    >
                      {/* Nested Collection Links */}
                      {navCollections.map(col => (
                        <Link
                          key={col.id}
                          to={`/collection/${col.slug}`}
                          onClick={() => { setIsMobileMenuOpen(false); setMobileMenuLevel('main'); }}
                          className="block text-[11px] tracking-[0.2em] text-black/60 hover:text-gold-500 uppercase transition-colors py-4 border-b border-black/5 font-sans"
                        >
                          {col.name}
                        </Link>
                      ))}
                      {navCollections.length === 0 && (
                        <p className="text-[10px] text-black/20 uppercase tracking-widest text-center py-20 italic">Collection closed</p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Footer Info */}
              <div className="p-8 border-t border-black/5 bg-zinc-100/30">
                <p className="text-[8px] tracking-[0.4em] uppercase text-black/60 text-center">© {new Date().getFullYear()} KIKSULTRALUXURY</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* LOGOUT CONFIRMATION MODAL */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <div className="fixed inset-0 z-[200003] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLogoutConfirm(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-sm bg-white border border-black/10 p-10 md:p-12 text-center shadow-2xl"
            >
              <div className="mb-8">
                <div className="w-12 h-12 border border-gold-500/30 rounded-full flex items-center justify-center mx-auto mb-6">
                  <X size={20} className="text-gold-500 font-light" />
                </div>
                <h3 className="text-sm font-serif tracking-[0.3em] uppercase text-black mb-4">End Session</h3>
                <p className="text-[10px] tracking-[0.15em] text-black/40 uppercase leading-relaxed">
                  Are you certain you wish to depart from the boutique? Your selections will be synchronized.
                </p>
              </div>

              <div className="flex flex-col space-y-4">
                <button
                  onClick={handleLogout}
                  className="w-full bg-black text-white py-4 text-[10px] font-black tracking-[0.3em] uppercase border border-black hover:bg-white hover:text-black transition-all duration-500"
                >
                  Confirm Logout
                </button>
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="w-full border border-black/10 py-4 text-[10px] font-bold tracking-[0.3em] uppercase text-black/40 hover:text-black transition-all"
                >
                  Remain in the site
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Full Screen Search Overlay */}
      <SearchOverlay isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      {/* Side Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      {/* Back to Top Button */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className={`fixed bottom-6 right-6 md:bottom-8 md:right-8 z-[200000] w-12 h-12 md:w-14 md:h-14 bg-white border border-black/10 rounded-full flex items-center justify-center shadow-xl transition-all duration-500 group ${isScrolled ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0 pointer-events-none'}`}
      >
        <div className="absolute inset-0 rounded-full bg-black/5 group-hover:bg-black/10 transition-colors" />
        <ChevronDown size={20} className="text-black rotate-180 group-hover:-translate-y-1 transition-transform" strokeWidth={1.5} />
      </button>
    </>
  );
};

export default Navbar;
