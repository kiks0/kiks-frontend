import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import SEO from '../components/SEO';

const NotFound = () => {
  return (
    <div className="bg-white min-h-[82vh] text-black pt-36 md:pt-48 pb-24 px-6 flex items-center justify-center">
      <SEO
        title="Page Not Found"
        description="The requested page could not be found at KIKS Ultra Luxury."
        noindex={true}
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="max-w-xl w-full text-center space-y-8 border border-black/10 p-10 md:p-16 bg-black/[0.01]"
      >
        <div className="flex items-center justify-center gap-2 text-[10px] tracking-[0.45em] uppercase font-bold text-black/50">
          <Sparkles size={13} />
          <span>404 — Not Found</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-serif tracking-[0.14em] uppercase text-black leading-tight">
          Lost In The Mist
        </h1>

        <div className="w-16 h-px bg-black/15 mx-auto" />

        <p className="text-black/60 text-xs md:text-sm tracking-wide leading-relaxed max-w-md mx-auto">
          The page you are looking for may have moved or no longer exists. Explore our signature Extraits de Parfum or return to the boutique.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <Link
            to="/fragrance"
            className="w-full sm:w-auto px-8 py-4 bg-black text-white text-[10px] font-bold tracking-[0.25em] uppercase hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2"
          >
            <span>Explore Fragrances</span>
            <ArrowRight size={14} />
          </Link>
          <Link
            to="/"
            className="w-full sm:w-auto px-8 py-4 border border-black/20 text-black text-[10px] font-bold tracking-[0.25em] uppercase hover:border-black transition-colors"
          >
            Return Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default NotFound;
