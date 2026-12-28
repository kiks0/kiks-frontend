import { motion } from 'framer-motion';
import { RefreshCcw, ShieldCheck, Clock, CheckCircle, Package, CreditCard } from 'lucide-react';
import SEO from '../components/SEO';

const RefundPolicy = () => {
    const sections = [
        {
            title: "1. Final Sale & Hygiene Policy",
            icon: <ShieldCheck size={18} />,
            content: "To maintain our rigorous hygiene and quality standards, opened, unsealed, or used fragrance purchases made at KIKS Ultra Luxury are final. We do not offer refunds for change of mind or scent preference."
        },
        {
            title: "2. Eligible Refund Cases",
            icon: <CreditCard size={18} />,
            content: "A full refund to your original payment method is initiated within 5-7 business days only if: (a) an order is cancelled within our eligible pre-dispatch window, (b) KIKS cancels an order due to stock or pricing errors, (c) a prepaid order is confirmed lost in transit, or (d) an approved damaged, defective, or wrong item is out of stock for replacement."
        },
        {
            title: "3. Replacements & Claims Window",
            icon: <Clock size={18} />,
            content: "If your order arrives damaged, leaking, factory defective, or with a wrong or missing item, email kiksultraluxury@gmail.com within 24 hours of delivery with your Order ID, an unedited continuous unboxing video, and clear photos."
        },
        {
            title: "4. Replacement Resolution",
            icon: <RefreshCcw size={18} />,
            content: "Upon verification, KIKS Ultra Luxury will dispatch a complimentary replacement at no extra charge. If the exact fragrance is unavailable, you may opt for a full refund to your original payment method."
        },
        {
            title: "5. Delivery & Refund Timeline",
            icon: <Package size={18} />,
            content: "Approved replacement orders are typically delivered within 4-7 business days. Approved refunds are processed back to your original payment method within 5-7 business days, subject to bank timelines."
        },
        {
            title: "6. Shipping & Partial COD Terms",
            icon: <CheckCircle size={18} />,
            content: "For approved damaged, defective, or wrong-item replacements, KIKS Ultra Luxury covers all shipping costs. If a Partial COD parcel is refused at doorstep or undelivered due to incorrect customer details, the advance deposit is non-refundable to cover two-way logistics."
        }
    ];

    return (
        <div className="bg-white min-h-screen text-black pt-28 md:pt-48 pb-20 md:pb-32 px-5 md:px-12 font-sans selection:bg-black/10">
            <SEO
                title="Refund Policy"
                description="KIKS Ultra Luxury refund and exchange policy. Clarifications on hygiene standards and defection replacement protocol."
                keywords="Refund Policy, KIKS Fragrance Refunds, Perfume Store Policy"
            />
            <div className="container mx-auto max-w-5xl">
                <header className="text-center mb-16 md:mb-24 px-4">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1 }}
                    >
                        <p className="text-[9px] md:text-[10px] tracking-[0.4em] md:tracking-[0.6em] text-gold-500 uppercase font-black mb-6 not-italic">Fairness & Integrity</p>
                        <h1 className="text-2xl sm:text-5xl md:text-7xl font-serif tracking-normal md:tracking-[0.1em] text-black uppercase mb-8 leading-tight break-words not-italic font-normal">
                            Refund Policy
                        </h1>
                        <div className="w-16 md:w-20 h-px bg-black/10 mx-auto mb-8"></div>
                        <p className="text-black/40 text-[10px] md:text-[11px] font-normal tracking-[0.2em] md:tracking-[0.4em] uppercase max-w-2xl mx-auto leading-loose break-words not-italic">
                            Your satisfaction is our priority. Please review our refund guidelines to ensure a smooth experience at <span className="text-black font-bold">kiksultraluxury.com</span>.
                        </p>
                        <p className="mt-4 text-[9px] tracking-[0.3em] uppercase text-black/35 font-semibold">Last Updated: December 2026</p>
                    </motion.div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-12 md:gap-y-24">
                    {sections.map((section, idx) => (
                        <motion.div 
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.1, duration: 0.8 }}
                            className="relative group p-6 md:p-8 bg-black/[0.01] border border-black/5"
                        >
                            <div className="flex items-center gap-4 md:gap-6 mb-6 md:mb-8 border-b border-black/5 pb-4 md:pb-6">
                                <div className="p-2.5 md:p-3 bg-black/[0.03] border border-black/10 text-gold-500 group-hover:bg-gold-500 group-hover:text-white transition-all duration-500 flex-shrink-0">
                                    {section.icon}
                                </div>
                                <h2 className="text-lg md:text-xl font-serif tracking-widest uppercase text-black group-hover:text-gold-600 transition-colors leading-snug break-words not-italic font-normal">
                                    {section.title}
                                </h2>
                            </div>
                            <p className="text-black/60 text-[11px] md:text-[12px] uppercase tracking-[0.1em] font-medium leading-loose not-italic break-words">
                                {section.content}
                            </p>
                        </motion.div>
                    ))}
                </div>


            </div>
        </div>
    );
};

export default RefundPolicy;
