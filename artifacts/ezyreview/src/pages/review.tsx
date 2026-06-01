import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useGetReviewPage, useGenerateReview, getGetReviewPageQueryKey } from "@workspace/api-client-react";
import { Loader2, Copy, Check, RefreshCw, MessageCircle, Star, Sparkles, MapPin } from "lucide-react";
import { toast } from "sonner";

/* ─── Google G SVG ─── */
const GoogleG = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

/* ─── Segmented pill control ─── */
function SegmentedControl<T extends string>({
  options, value, onChange, labelMap,
  layoutId, disabled,
}: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  labelMap?: Record<T, string>;
  layoutId: string;
  disabled?: (v: T) => boolean;
}) {
  return (
    <div className="relative flex p-1 rounded-xl gap-0" style={{ background: "rgba(0,0,0,0.06)" }}>
      {options.map(opt => {
        const isActive = value === opt;
        const isDisabled = disabled?.(opt) ?? false;
        return (
          <button
            key={opt}
            onClick={() => !isDisabled && onChange(opt)}
            disabled={isDisabled}
            className="relative flex-1 py-[9px] z-10 text-xs font-bold capitalize transition-colors duration-150 disabled:opacity-30 disabled:cursor-not-allowed"
            style={{ color: isActive ? "#ffffff" : "rgba(0,0,0,0.45)" }}
          >
            {isActive && (
              <motion.div
                layoutId={layoutId}
                className="absolute inset-0 rounded-[10px]"
                style={{ background: "#18181b", boxShadow: "0 2px 8px rgba(0,0,0,0.22)" }}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
              />
            )}
            <span className="relative z-10">{labelMap ? labelMap[opt] : opt}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ─── stagger container ─── */
const cardVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } },
};
const rowVariants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 28 } },
};

export default function ReviewPage() {
  const { slug } = useParams<{ slug: string }>();
  const [tone, setTone] = useState<"short" | "friendly" | "detailed">("friendly");
  const [language, setLanguage] = useState<"en" | "hi" | "gu">("en");
  const [reviewText, setReviewText] = useState("");
  const [isCopied, setIsCopied] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);

  const { data: business, isLoading, error } = useGetReviewPage(slug || "", {
    query: { enabled: !!slug, queryKey: getGetReviewPageQueryKey(slug || "") },
  });

  const generateMutation = useGenerateReview();

  useEffect(() => {
    if (!business) return;
    document.title = `${business.name} — Leave a Review`;
    const existing = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
    if (business.logoUrl) {
      if (existing) { existing.href = business.logoUrl; }
      else {
        const link = document.createElement("link");
        link.rel = "icon"; link.href = business.logoUrl;
        document.head.appendChild(link);
      }
    }
    return () => { document.title = "EzyReview"; };
  }, [business]);

  const handleGenerate = (t = tone, l = language) => {
    if (!business || !slug) return;
    if (business.status === "expired" || business.status === "disabled") return;
    generateMutation.mutate(
      { slug, data: { tone: t, language: l } },
      {
        onSuccess: (result) => { setReviewText(result.review); setHasGenerated(true); },
        onError: () => toast.error("Failed to generate review. Please try again."),
      }
    );
  };

  useEffect(() => {
    if (business && !hasGenerated && business.status !== "expired" && business.status !== "disabled") {
      handleGenerate("friendly", "en");
    }
  }, [business]);

  const handleCopyAndPost = async () => {
    if (!reviewText) return;
    try {
      await navigator.clipboard.writeText(reviewText);
      setIsCopied(true);
      toast.success("Review copied! Opening Google Reviews...");
      setTimeout(() => setIsCopied(false), 2500);
      if (business?.googleReviewUrl) {
        setTimeout(() => window.open(business.googleReviewUrl!, "_blank"), 400);
      }
    } catch {
      toast.error("Failed to copy. Please copy manually.");
    }
  };

  /* ─── Background (Holi blobs — unchanged) ─── */
  const Bg = () => (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      <div className="review-blob review-blob-1" />
      <div className="review-blob review-blob-2" />
      <div className="review-blob review-blob-3" />
      <div className="review-blob review-blob-4" />
      <div className="review-blob review-blob-5" />
      <div className="review-blob review-blob-6" />
      <div className="review-blob review-blob-7" />
      <div className="absolute inset-0" style={{ background: "rgba(255,255,255,0.48)" }} />
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] relative flex items-center justify-center" style={{ background: "#ffffff" }}>
        <Bg />
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 flex flex-col items-center gap-3">
          <Loader2 className="w-9 h-9 text-indigo-500 animate-spin" />
          <p className="text-xs font-semibold tracking-widest uppercase text-zinc-400">Loading</p>
        </motion.div>
      </div>
    );
  }

  if (error || !business) {
    return (
      <div className="min-h-[100dvh] relative flex flex-col items-center justify-center p-6 text-center" style={{ background: "#ffffff" }}>
        <Bg />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="relative z-10 bg-white/80 backdrop-blur-xl rounded-3xl p-10 shadow-xl border border-white"
          style={{ maxWidth: 340 }}>
          <div className="text-5xl font-black mb-3 text-indigo-400/60">404</div>
          <h1 className="text-xl font-bold text-zinc-800 mb-2">Page Not Found</h1>
          <p className="text-zinc-400 text-sm">This review page does not exist or has been removed.</p>
        </motion.div>
      </div>
    );
  }

  const isUnavailable = business.status === "expired" || business.status === "disabled";
  const languageMap = { en: "EN", hi: "हिं", gu: "ગુ" } as const;

  return (
    <div className="min-h-[100dvh] relative flex flex-col items-center justify-center py-8 px-4"
      style={{ background: "#ffffff" }}>
      <Bg />

      {/* Top wordmark */}
      <motion.div
        initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05, duration: 0.4 }}
        className="relative z-10 mb-5 flex items-center gap-2"
      >
        <span className="text-[10px] font-black tracking-[0.32em] uppercase" style={{ color: "rgba(99,102,241,0.40)" }}>
          EzyReview
        </span>
        <span style={{ color: "rgba(0,0,0,0.12)", fontSize: 10 }}>·</span>
        <span className="text-[10px] font-semibold tracking-wider" style={{ color: "rgba(0,0,0,0.28)" }}>
          AI Review Generator
        </span>
      </motion.div>

      {/* CARD */}
      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 240, damping: 26, delay: 0.08 }}
        className="relative z-10 w-full"
        style={{ maxWidth: 368 }}
      >
        <div className="rounded-3xl overflow-hidden"
          style={{
            background: "rgba(255,255,255,0.88)",
            backdropFilter: "blur(40px)",
            WebkitBackdropFilter: "blur(40px)",
            boxShadow: "0 24px 60px rgba(99,102,241,0.14), 0 8px 24px rgba(0,0,0,0.08), 0 0 0 1px rgba(255,255,255,0.9)",
          }}>

          {/* ── Rainbow strip ── */}
          <div style={{ height: 4, background: "linear-gradient(90deg,#ff69b4,#ffa500,#ffd700,#32cd32,#00bcd4,#6366f1,#9333ea,#ff69b4)" }} />

          {/* ── Business header ── */}
          <div className="px-6 pt-6 pb-5 text-center relative overflow-hidden"
            style={{ borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
            {/* Subtle header tint */}
            <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(99,102,241,0.04) 0%, transparent 100%)" }} />

            {/* AI Powered badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4, type: "spring", stiffness: 400 }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full mb-4 relative"
              style={{
                background: "linear-gradient(135deg, rgba(99,102,241,0.10), rgba(147,51,234,0.10))",
                border: "1px solid rgba(99,102,241,0.20)",
              }}>
              <Sparkles className="w-3 h-3 text-indigo-500" />
              <span className="text-[10px] font-bold tracking-wider text-indigo-600 uppercase">AI Powered</span>
            </motion.div>

            {/* Logo */}
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.18, type: "spring", stiffness: 360, damping: 22 }}
              className="w-[72px] h-[72px] rounded-2xl mx-auto mb-3 overflow-hidden relative"
              style={{ boxShadow: "0 8px 28px rgba(99,102,241,0.22), 0 2px 8px rgba(0,0,0,0.10)" }}>
              {business.logoUrl ? (
                <img src={business.logoUrl} alt={business.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white text-2xl font-black"
                  style={{ background: "linear-gradient(135deg, #4f46e5, #9333ea)" }}>
                  {business.name.substring(0, 2).toUpperCase()}
                </div>
              )}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="text-[22px] font-black text-zinc-900 mb-1 leading-tight">
              {business.name}
            </motion.h1>

            {business.location && (
              <motion.p
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
                className="text-xs text-zinc-400 mb-3 flex items-center justify-center gap-1">
                <MapPin className="w-3 h-3" />{business.location}
              </motion.p>
            )}

            {/* Stars */}
            <div className="flex items-center justify-center gap-1 mb-0.5">
              {[1,2,3,4,5].map(s => (
                <motion.div key={s}
                  initial={{ opacity: 0, scale: 0, rotate: -20 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ delay: 0.32 + s * 0.055, type: "spring", stiffness: 500, damping: 18 }}>
                  <Star className="w-5 h-5 fill-amber-400 stroke-amber-300" />
                </motion.div>
              ))}
            </div>
            <p className="text-[10px] font-semibold text-zinc-400 tracking-wide mt-1 flex items-center justify-center gap-1.5">
              <GoogleG /> Google Reviews
            </p>
          </div>

          {/* ── Body ── */}
          {isUnavailable ? (
            <div className="px-6 py-8 text-center">
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4 border border-red-100">
                <MessageCircle className="w-5 h-5 text-red-400" />
              </div>
              <h3 className="font-bold text-zinc-800 mb-2">This page has expired</h3>
              <p className="text-zinc-400 text-sm mb-5">Contact the business owner to renew.</p>
              <a href="https://wa.me/" target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-400 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-colors">
                <MessageCircle className="w-4 h-4" /> Contact on WhatsApp
              </a>
            </div>
          ) : (
            <motion.div
              variants={cardVariants} initial="hidden" animate="show"
              className="px-5 pt-5 pb-6 flex flex-col gap-5">

              {/* Step 1 — Tone */}
              <motion.div variants={rowVariants}>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[10px] font-black uppercase tracking-[0.18em] text-zinc-400">Tone</span>
                  <span className="text-[9px] font-bold text-zinc-300 tracking-widest uppercase">Step 01</span>
                </div>
                <SegmentedControl
                  options={["short", "friendly", "detailed"] as const}
                  value={tone}
                  onChange={(t) => { setTone(t); handleGenerate(t, language); }}
                  layoutId="tone-indicator"
                />
              </motion.div>

              {/* Step 2 — Language */}
              <motion.div variants={rowVariants}>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[10px] font-black uppercase tracking-[0.18em] text-zinc-400">Language</span>
                  <span className="text-[9px] font-bold text-zinc-300 tracking-widest uppercase">Step 02</span>
                </div>
                <SegmentedControl
                  options={["en", "hi", "gu"] as const}
                  value={language}
                  onChange={(l) => { setLanguage(l); handleGenerate(tone, l); }}
                  labelMap={{ en: "EN", hi: "HI", gu: "GU" } as Record<"en"|"hi"|"gu", string>}
                  layoutId="lang-indicator"
                  disabled={(l) => {
                    if (!business) return false;
                    const key = `language${l.charAt(0).toUpperCase() + l.slice(1)}` as "languageEn" | "languageHi" | "languageGu";
                    return !business[key];
                  }}
                />
              </motion.div>

              {/* Step 3 — Review text */}
              <motion.div variants={rowVariants}>
                <div className="flex items-center justify-between mb-2.5">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="text-[10px] font-black uppercase tracking-[0.18em] text-zinc-400">Your Review</span>
                  </div>
                  <span className="text-[9px] font-bold text-zinc-300 tracking-widest uppercase">Step 03</span>
                </div>

                <div className="relative rounded-xl overflow-hidden"
                  style={{
                    background: "rgba(248,248,252,0.9)",
                    border: "1.5px solid rgba(99,102,241,0.12)",
                    boxShadow: "inset 0 2px 8px rgba(0,0,0,0.03)",
                  }}>
                  {/* Subtle corner accent */}
                  <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none"
                    style={{ background: "radial-gradient(circle at 100% 0%, rgba(99,102,241,0.08) 0%, transparent 70%)" }} />

                  <AnimatePresence mode="wait">
                    {generateMutation.isPending ? (
                      <motion.div key="loading"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="flex flex-col items-center justify-center gap-3 py-10 px-4">
                        {/* Animated dots */}
                        <div className="flex gap-1.5">
                          {[0,1,2].map(i => (
                            <motion.div key={i}
                              className="w-2 h-2 rounded-full bg-indigo-400"
                              animate={{ scale: [1, 1.5, 1], opacity: [0.4, 1, 0.4] }}
                              transition={{ duration: 1, delay: i * 0.2, repeat: Infinity }} />
                          ))}
                        </div>
                        <span className="text-xs font-medium text-zinc-400">Writing your review with AI…</span>
                      </motion.div>
                    ) : (
                      <motion.textarea key="text"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}
                        data-testid="review-textarea"
                        className="w-full min-h-[110px] bg-transparent resize-none focus:outline-none text-sm leading-relaxed text-zinc-700 placeholder:text-zinc-300 px-4 py-3.5"
                        value={reviewText}
                        onChange={e => setReviewText(e.target.value)}
                        placeholder="Your AI-generated review will appear here…"
                      />
                    )}
                  </AnimatePresence>

                  {/* Character count */}
                  {reviewText && !generateMutation.isPending && (
                    <div className="px-4 pb-2.5 flex justify-end">
                      <span className="text-[10px] text-zinc-300 font-medium">{reviewText.length} chars</span>
                    </div>
                  )}
                </div>
              </motion.div>

              {/* CTA Buttons */}
              <motion.div variants={rowVariants} className="flex flex-col gap-2.5">
                {/* Shimmer CTA */}
                <motion.div
                  whileTap={{ scale: 0.97 }}
                  data-testid="button-copy-post"
                  onClick={!reviewText || generateMutation.isPending ? undefined : handleCopyAndPost}
                  className="shimmer-border-wrap"
                  style={{ opacity: !reviewText || generateMutation.isPending ? 0.45 : 1 }}
                >
                  <button className="shimmer-border-inner" disabled={!reviewText || generateMutation.isPending}>
                    {isCopied
                      ? <><Check className="w-4 h-4" /> Copied! Opening Google…</>
                      : <><Copy className="w-4 h-4" /> Copy &amp; Post to Google</>}
                  </button>
                </motion.div>

                {/* Google hint */}
                <p className="text-center text-[10px] text-zinc-350 font-medium" style={{ color: "rgba(0,0,0,0.28)" }}>
                  <span className="inline-flex items-center gap-1 justify-center">
                    <GoogleG /> Copies review &amp; opens Google Maps
                  </span>
                </p>

                <button data-testid="button-regenerate" onClick={() => handleGenerate()}
                  disabled={generateMutation.isPending}
                  className="w-full py-2.5 rounded-xl font-semibold text-xs transition-all flex items-center justify-center gap-2 disabled:opacity-40"
                  style={{ border: "1.5px solid rgba(0,0,0,0.09)", background: "rgba(255,255,255,0.60)", color: "rgba(0,0,0,0.40)" }}>
                  <RefreshCw className={`w-3.5 h-3.5 ${generateMutation.isPending ? "animate-spin" : ""}`} />
                  Regenerate
                </button>
              </motion.div>

            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
        className="relative z-10 mt-5 flex items-center gap-1.5 text-[10px] font-semibold tracking-widest uppercase"
        style={{ color: "rgba(0,0,0,0.22)" }}>
        Powered by
        <span style={{ color: "rgba(99,102,241,0.55)", fontWeight: 900 }}>EzyReview</span>
      </motion.div>
    </div>
  );
}
