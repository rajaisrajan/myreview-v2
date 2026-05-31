import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Star, Zap, Globe, QrCode, MessageSquare, BarChart3, Smartphone, RefreshCw, ArrowRight, X, ChevronDown } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.08 } }),
};

const FEATURES = [
  { icon: Zap, title: "Instant AI Reviews", desc: "LLaMA 3.1 generates authentic 5-star reviews in under 3 seconds." },
  { icon: Globe, title: "3 Languages", desc: "English, Hindi, and Gujarati built-in — customers write in their tongue." },
  { icon: Smartphone, title: "No App Needed", desc: "Works in any mobile browser. Scan and go — zero friction." },
  { icon: QrCode, title: "Custom QR Code", desc: "Each business gets a branded QR that links to their review page." },
  { icon: MessageSquare, title: "3 Tone Styles", desc: "Short, Friendly, or Detailed — the customer picks, AI adapts." },
  { icon: RefreshCw, title: "One-Tap to Google", desc: "Copies review and opens Google Maps in one tap." },
  { icon: BarChart3, title: "Admin Dashboard", desc: "Manage all clients, track expiry dates, create pages from one place." },
  { icon: Star, title: "100% Authentic", desc: "Every review is unique, natural — never sounds bot-generated." },
];

const PLANS = [
  { name: "Demo", price: "Free", period: "14 days", desc: "Try with one client, risk-free",
    features: ["1 business page", "AI review generation", "QR code included", "English only", "Basic support"],
    cta: "Start Free", highlighted: false },
  { name: "Quarterly", price: "₹999", period: "per 3 months", desc: "Best for growing businesses",
    features: ["1 business page", "All 3 languages", "Tone selection", "QR code + link", "WhatsApp support", "Custom expiry"],
    cta: "Get Started", highlighted: true },
  { name: "Annual", price: "₹2,499", period: "per year", desc: "Maximum value, save 38%",
    features: ["Unlimited pages", "All 3 languages", "All tone styles", "QR code + link", "Priority support", "Custom branding"],
    cta: "Best Value", highlighted: false },
];

const FAQS = [
  { q: "Is this compliant with Google's policies?", a: "Yes. We don't gatekeep based on sentiment or incentivize reviews. We simply help customers write what they genuinely feel — faster. The customer always edits and posts themselves." },
  { q: "Do customers need to download anything?", a: "No app, no sign-up, no friction. The QR code opens a lightweight webpage in their phone's browser. It takes under 30 seconds." },
  { q: "Can they edit the review before posting?", a: "Absolutely. The text is fully editable. They can regenerate as many times as they want or type their own review entirely." },
  { q: "How do I set up a business page?", a: "Log into the admin panel, fill out the business details, and you'll get a QR code instantly. Print it, put it on the table or counter, and you're live." },
  { q: "What happens when the plan expires?", a: "The review page shows an expired message. You can extend or renew from the admin panel in seconds." },
];

const FOOTER_CONTENT: Record<string, string> = {
  Terms: `By using EzyReview, you agree to use the platform solely for legitimate business purposes. You are responsible for the accuracy of information you provide. EzyReview is a tool to assist customers in writing their own reviews — we do not post reviews on anyone's behalf. You must not use EzyReview to create fake or incentivized reviews. We reserve the right to suspend access for misuse.`,
  Privacy: `EzyReview collects only the information necessary to provide the service: business details you enter, and basic usage analytics. We do not sell your data to third parties. Business pages are publicly accessible by design. Admin credentials are stored in your browser session. We use industry-standard security practices to protect stored data. Contact: pythonrajan404@gmail.com`,
  "Refund Policy": `Demo plans are free and non-refundable (nothing to refund). For paid plans, refunds are available within 7 days of purchase if the service has not been actively used (no review page created). After 7 days or active use, no refunds are issued. To request a refund, contact us via WhatsApp or email. Refunds are processed within 5–7 business days.`,
  Contact: `We'd love to hear from you!\n\nEmail: pythonrajan404@gmail.com\nWhatsApp: Available on request\n\nFor demo bookings, support, billing queries, or feature requests — reach out and we'll get back to you within 24 hours.\n\nEzyReview is built and maintained by an indie developer in India. We value every customer and respond personally.`,
};

function FooterModal({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <motion.div initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}
        transition={{ type: "spring", damping: 28, stiffness: 300 }}
        onClick={e => e.stopPropagation()}
        className="relative w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl border border-white/10 shadow-2xl overflow-hidden"
        style={{ background: "rgba(15,10,35,0.97)", backdropFilter: "blur(24px)", maxHeight: "80vh" }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h3 className="text-base font-bold text-white">{title}</h3>
          <button onClick={onClose} className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center">
            <X className="w-3.5 h-3.5 text-white/70" />
          </button>
        </div>
        <div className="px-6 py-5 overflow-y-auto text-white/60 text-sm leading-relaxed whitespace-pre-line"
          style={{ maxHeight: "calc(80vh - 64px)" }}>
          {FOOTER_CONTENT[title]}
        </div>
      </motion.div>
    </motion.div>
  );
}

function FAQItem({ q, a, i, isOpen, onToggle }: { q: string; a: string; i: number; isOpen: boolean; onToggle: () => void }) {
  return (
    <motion.div custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
      className="border border-white/10 rounded-xl overflow-hidden bg-white/[0.03]">
      <button onClick={onToggle} className="w-full flex items-center justify-between px-5 py-4 text-left gap-4">
        <span className="font-semibold text-white/90 text-sm">{q}</span>
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.25, ease: "easeInOut" }}>
          <ChevronDown className="w-4 h-4 text-purple-400 shrink-0" />
        </motion.div>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div key="body" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: "easeInOut" }}
            className="overflow-hidden">
            <div className="px-5 pb-4 text-white/55 text-sm leading-relaxed border-t border-white/10 pt-3">{a}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

const DEMO_SLUG = "blue-table";

export default function LandingPage() {
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (i: number) => setOpenFaq(prev => prev === i ? null : i);

  return (
    <div className="min-h-screen text-white overflow-x-hidden"
      style={{ background: "linear-gradient(135deg, #05020f 0%, #0d0520 40%, #0a0118 100%)" }}>

      {/* Background blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-15%] right-[-5%] w-[600px] h-[600px] rounded-full opacity-25"
          style={{ background: "radial-gradient(circle, #4f46e5 0%, transparent 70%)", filter: "blur(80px)" }} />
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full opacity-20"
          style={{ background: "radial-gradient(circle, #7c3aed 0%, transparent 70%)", filter: "blur(80px)" }} />
        <div className="absolute top-[55%] left-[40%] w-[350px] h-[350px] rounded-full opacity-12"
          style={{ background: "radial-gradient(circle, #6d28d9 0%, transparent 70%)", filter: "blur(80px)" }} />
      </div>

      {/* NAV */}
      <nav className="sticky top-0 z-50 border-b border-white/[0.08]"
        style={{ background: "rgba(5,2,15,0.75)", backdropFilter: "blur(20px)" }}>
        <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between">
          <span className="font-black text-xl tracking-tight bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            EzyReview
          </span>
          <div className="hidden md:flex items-center gap-6">
            {[
              { label: "How It Works", href: "#how-it-works" },
              { label: "Features", href: "#features" },
              { label: "Pricing", href: "#pricing" },
              { label: "Demo", href: `/r/${DEMO_SLUG}`, external: true },
            ].map(item => (
              <a key={item.label} href={item.href} target={item.external ? "_blank" : undefined} rel={item.external ? "noopener noreferrer" : undefined}
                className={`text-sm font-medium transition-colors ${item.external ? "text-indigo-300 hover:text-indigo-200" : "text-white/55 hover:text-white"}`}>
                {item.label}
              </a>
            ))}
          </div>
          <a href="https://wa.me/" target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-full text-sm font-bold transition-all shadow-lg shadow-indigo-600/30">
            Book Free Demo
          </a>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative max-w-5xl mx-auto px-5 pt-16 pb-14 text-center">
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-xs font-semibold mb-6">
            <Star className="w-3 h-3 fill-current" /> The #1 AI Review Tool for Local Businesses
          </div>
        </motion.div>

        <motion.h1 initial="hidden" animate="visible" variants={fadeUp} custom={1}
          className="text-5xl md:text-6xl font-black leading-[1.08] tracking-tight mb-5">
          Get 5-Star Google Reviews{" "}
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">in Seconds.</span>
        </motion.h1>

        <motion.p initial="hidden" animate="visible" variants={fadeUp} custom={2}
          className="text-base md:text-lg text-white/55 max-w-2xl mx-auto leading-relaxed mb-8">
          Your customer scans a QR code. AI writes the perfect review. They copy and post it in one tap.
          Zero friction. 100% authentic. Works in 3 languages.
        </motion.p>

        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={3}
          className="flex flex-col sm:flex-row gap-3 justify-center mb-10">
          <a href="https://wa.me/" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-7 py-3.5 rounded-full font-bold shadow-xl shadow-indigo-600/35 transition-all hover:scale-105 text-sm">
            <ArrowRight className="w-4 h-4" /> Get Started Free
          </a>
          <a href={`/r/${DEMO_SLUG}`} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 border border-indigo-500/40 hover:border-indigo-400/70 text-indigo-300 hover:text-indigo-200 px-7 py-3.5 rounded-full font-bold transition-all hover:bg-indigo-500/10 text-sm">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" /> Demo
          </a>
        </motion.div>

        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={4}
          className="flex flex-wrap items-center justify-center gap-6 text-white/40 text-xs font-medium">
          {["No app download needed", "Works in 3 languages", "Live in under 5 minutes"].map(t => (
            <span key={t} className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-green-400" />{t}</span>
          ))}
        </motion.div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-14 relative">
        <div className="max-w-5xl mx-auto px-5">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-10">
            <p className="text-indigo-400 font-semibold text-xs uppercase tracking-widest mb-2">Simple Process</p>
            <h2 className="text-3xl md:text-4xl font-black">How It Works</h2>
            <p className="text-white/45 mt-2 text-sm">Three steps. Thirty seconds. One glowing review.</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              { n: "01", icon: QrCode, title: "Share Your QR Code", desc: "Display the printed QR code on your counter, table, or receipt. One scan is all it takes." },
              { n: "02", icon: Zap, title: "AI Writes the Review", desc: "Our AI instantly crafts an authentic, personalized 5-star review in the customer's language." },
              { n: "03", icon: Star, title: "One Tap to Google", desc: "Customer copies the review and your Google page opens. Posted in under 10 seconds." },
            ].map((step, i) => (
              <motion.div key={i} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
                <div className="relative group h-full rounded-2xl p-6 border border-white/10 hover:border-indigo-500/40 transition-all duration-300 overflow-hidden"
                  style={{ background: "rgba(255,255,255,0.04)", backdropFilter: "blur(16px)" }}>
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-[1]"
                    style={{ background: "radial-gradient(circle at center, rgba(99,102,241,0.10) 0%, transparent 70%)" }} />
                  <span className="text-4xl font-black text-white/10 mb-3 block">{step.n}</span>
                  <div className="w-10 h-10 rounded-xl bg-indigo-600/20 flex items-center justify-center mb-3 border border-indigo-500/20">
                    <step.icon className="w-5 h-5 text-indigo-400" />
                  </div>
                  <h3 className="text-base font-bold mb-2">{step.title}</h3>
                  <p className="text-white/50 leading-relaxed text-sm">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-14 relative">
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: "linear-gradient(180deg, transparent 0%, rgba(79,70,229,0.04) 50%, transparent 100%)" }} />
        <div className="max-w-5xl mx-auto px-5">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-10">
            <p className="text-purple-400 font-semibold text-xs uppercase tracking-widest mb-2">Everything You Need</p>
            <h2 className="text-3xl md:text-4xl font-black">Packed with features</h2>
            <p className="text-white/45 mt-2 text-sm max-w-xl mx-auto">Built for local business owners who want real results without the tech headache.</p>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map((f, i) => (
              <motion.div key={i} custom={i % 4} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
                <div className="group h-full rounded-xl p-5 border border-white/[0.07] hover:border-purple-500/35 transition-all duration-300"
                  style={{ background: "rgba(255,255,255,0.03)", backdropFilter: "blur(12px)" }}>
                  <div className="w-9 h-9 rounded-xl bg-purple-600/20 flex items-center justify-center mb-3 border border-purple-500/20 group-hover:bg-purple-600/30 transition-colors">
                    <f.icon className="w-4 h-4 text-purple-400" />
                  </div>
                  <h3 className="font-bold mb-1.5 text-sm">{f.title}</h3>
                  <p className="text-white/45 text-xs leading-relaxed">{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="py-14 relative">
        <div className="max-w-5xl mx-auto px-5">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-10">
            <p className="text-pink-400 font-semibold text-xs uppercase tracking-widest mb-2">Transparent Pricing</p>
            <h2 className="text-3xl md:text-4xl font-black">Simple, affordable plans</h2>
            <p className="text-white/45 mt-2 text-sm">No hidden charges. No monthly lock-in for your customers.</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-5">
            {PLANS.map((plan, i) => (
              <motion.div key={i} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
                <div className={`relative h-full rounded-2xl p-6 border flex flex-col transition-all duration-300 ${plan.highlighted ? "border-indigo-500/60 shadow-2xl shadow-indigo-900/40" : "border-white/10 hover:border-white/20"}`}
                  style={{ background: plan.highlighted ? "linear-gradient(145deg, rgba(99,102,241,0.15) 0%, rgba(124,58,237,0.10) 100%)" : "rgba(255,255,255,0.04)", backdropFilter: "blur(16px)" }}>
                  {plan.highlighted && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-xs font-bold whitespace-nowrap shadow-lg">
                      Most Popular
                    </div>
                  )}
                  <div className="mb-5">
                    <p className="text-white/45 text-xs font-semibold mb-1">{plan.name}</p>
                    <div className="flex items-end gap-1 mb-1">
                      <span className="text-3xl font-black">{plan.price}</span>
                      <span className="text-white/35 text-xs mb-1">/ {plan.period}</span>
                    </div>
                    <p className="text-white/35 text-xs">{plan.desc}</p>
                  </div>
                  <ul className="space-y-2.5 flex-1 mb-6">
                    {plan.features.map((feat, j) => (
                      <li key={j} className="flex items-center gap-2 text-xs text-white/65">
                        <Check className={`w-3.5 h-3.5 shrink-0 ${plan.highlighted ? "text-indigo-400" : "text-green-400"}`} /> {feat}
                      </li>
                    ))}
                  </ul>
                  <a href="https://wa.me/" target="_blank" rel="noopener noreferrer"
                    className={`block text-center py-2.5 rounded-xl font-bold text-sm transition-all ${plan.highlighted ? "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-600/25" : "border border-white/20 hover:border-white/40 text-white hover:bg-white/5"}`}>
                    {plan.cta}
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-14">
        <div className="max-w-2xl mx-auto px-5">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-10">
            <p className="text-indigo-400 font-semibold text-xs uppercase tracking-widest mb-2">Got Questions?</p>
            <h2 className="text-3xl md:text-4xl font-black">Frequently Asked</h2>
          </motion.div>
          <div className="space-y-2.5">
            {FAQS.map((faq, i) => (
              <FAQItem key={i} q={faq.q} a={faq.a} i={i} isOpen={openFaq === i} onToggle={() => toggleFaq(i)} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="py-14 px-5">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
          className="max-w-3xl mx-auto rounded-2xl p-10 text-center border border-indigo-500/25 relative overflow-hidden"
          style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.12) 0%, rgba(124,58,237,0.12) 100%)", backdropFilter: "blur(24px)" }}>
          <div className="absolute inset-0 -z-[1]"
            style={{ background: "radial-gradient(circle at center, rgba(99,102,241,0.20) 0%, transparent 70%)" }} />
          <h2 className="text-2xl md:text-4xl font-black mb-3">Ready to grow your reviews?</h2>
          <p className="text-white/55 text-sm mb-6 max-w-lg mx-auto">Join local businesses already using EzyReview to collect 5-star Google reviews effortlessly.</p>
          <a href="https://wa.me/" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-8 py-3.5 rounded-full font-bold shadow-xl shadow-indigo-600/35 transition-all hover:scale-105 text-sm">
            <ArrowRight className="w-4 h-4" /> Book Your Free Demo
          </a>
        </motion.div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/[0.08] py-8 px-5">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-5">
          <span className="font-black text-lg bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">EzyReview</span>
          <div className="flex flex-wrap justify-center gap-5 text-xs text-white/40">
            {Object.keys(FOOTER_CONTENT).map(link => (
              <button key={link} onClick={() => setActiveModal(link)}
                className="hover:text-white/75 transition-colors hover:underline underline-offset-2">
                {link}
              </button>
            ))}
          </div>
          <p className="text-white/25 text-xs">© {new Date().getFullYear()} EzyReview</p>
        </div>
      </footer>

      <AnimatePresence>
        {activeModal && <FooterModal title={activeModal} onClose={() => setActiveModal(null)} />}
      </AnimatePresence>
    </div>
  );
}
