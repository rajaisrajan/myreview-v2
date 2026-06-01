import { useState, useEffect, useRef } from "react";
import { useParams } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useGetReviewPage, useGenerateReview, getGetReviewPageQueryKey } from "@workspace/api-client-react";
import { Loader2, Copy, Check, RefreshCw, Sparkles, MapPin, Star, MessageCircle } from "lucide-react";
import { toast } from "sonner";

/* ─── Google G SVG ─── */
const GoogleG = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

/* ─── stagger variants ─── */
const cardVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};
const rowIn = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 320, damping: 28 } },
};

export default function ReviewPage() {
  const { slug } = useParams<{ slug: string }>();
  const [language, setLanguage] = useState<"en" | "hi" | "gu">("en");
  const [reviewText, setReviewText] = useState("");
  const [isCopied, setIsCopied] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [selectedHighlights, setSelectedHighlights] = useState<string[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { data: business, isLoading, error } = useGetReviewPage(slug || "", {
    query: { enabled: !!slug, queryKey: getGetReviewPageQueryKey(slug || "") },
  });

  const generateMutation = useGenerateReview();

  /* Auto-expand textarea height */
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [reviewText]);

  /* Page title & favicon */
  useEffect(() => {
    if (!business) return;
    document.title = `${business.name} — Leave a Review`;
    if (business.logoUrl) {
      const existing = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
      if (existing) { existing.href = business.logoUrl; }
      else {
        const link = document.createElement("link");
        link.rel = "icon"; link.href = business.logoUrl;
        document.head.appendChild(link);
      }
    }
    return () => { document.title = "EzyReview"; };
  }, [business]);

  const handleGenerate = (l = language, hl = selectedHighlights) => {
    if (!business || !slug) return;
    if (business.status === "expired" || business.status === "disabled") return;
    generateMutation.mutate(
      {
        slug,
        data: {
          tone: "friendly",
          language: l,
          highlights: hl.length > 0 ? hl.join(", ") : null,
        },
      },
      {
        onSuccess: (result) => { setReviewText(result.review); setHasGenerated(true); },
        onError: () => toast.error("Failed to generate review. Please try again."),
      }
    );
  };

  useEffect(() => {
    if (business && !hasGenerated && business.status !== "expired" && business.status !== "disabled") {
      handleGenerate("en", []);
    }
  }, [business]);

  const toggleHighlight = (h: string) => {
    const next = selectedHighlights.includes(h)
      ? selectedHighlights.filter(x => x !== h)
      : [...selectedHighlights, h];
    setSelectedHighlights(next);
    handleGenerate(language, next);
  };

  const handleCopyAndPost = async () => {
    if (!reviewText) return;
    try {
      await navigator.clipboard.writeText(reviewText);
      setIsCopied(true);
      toast.success("Review copied! Opening Google Reviews…");
      setTimeout(() => setIsCopied(false), 2500);
      if (business?.googleReviewUrl) {
        setTimeout(() => window.open(business.googleReviewUrl!, "_blank"), 400);
      }
    } catch {
      toast.error("Failed to copy. Please copy manually.");
    }
  };

  /* ─── Background blobs (unchanged) ─── */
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

  /* ─── Loading ─── */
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

  /* ─── Not found ─── */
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

  /* Parse keywords from services field */
  const keywords = (business.services || "")
    .split(",")
    .map(s => s.trim())
    .filter(Boolean);

  /* Which languages are enabled */
  const enabledLangs = [
    { code: "en" as const, label: "English" },
    { code: "hi" as const, label: "Hindi" },
    { code: "gu" as const, label: "Gujarati" },
  ].filter(l => {
    if (l.code === "en") return true;
    const key = `language${l.code.charAt(0).toUpperCase() + l.code.slice(1)}` as "languageEn" | "languageHi" | "languageGu";
    return business[key];
  });

  return (
    <div className="min-h-[100dvh] relative flex flex-col items-center justify-center py-8 px-4"
      style={{ background: "#ffffff" }}>
      <Bg />

      {/* CARD */}
      <motion.div
        initial={{ opacity: 0, y: 32, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 240, damping: 26, delay: 0.06 }}
        className="relative z-10 w-full"
        style={{ maxWidth: 368 }}
      >
        <div className="rounded-3xl overflow-hidden"
          style={{
            background: "rgba(255,255,255,0.90)",
            backdropFilter: "blur(40px)",
            WebkitBackdropFilter: "blur(40px)",
            boxShadow: "0 24px 64px rgba(99,102,241,0.13), 0 8px 24px rgba(0,0,0,0.07), 0 0 0 1px rgba(255,255,255,0.85)",
          }}>

          {/* ── Business header ── */}
          <div className="px-6 pt-6 pb-4 text-center relative overflow-hidden"
            style={{ borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
            <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(99,102,241,0.05) 0%, transparent 100%)" }} />

            {/* AI Review Generator badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.35, type: "spring", stiffness: 400 }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full mb-4 relative"
              style={{
                background: "linear-gradient(135deg, rgba(99,102,241,0.10), rgba(147,51,234,0.10))",
                border: "1px solid rgba(99,102,241,0.20)",
              }}>
              <Sparkles className="w-3 h-3 text-indigo-500" />
              <span className="text-[10px] font-bold tracking-wider text-indigo-600 uppercase">AI Review Generator</span>
            </motion.div>

            {/* Logo */}
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, type: "spring", stiffness: 360, damping: 22 }}
              className="w-[70px] h-[70px] rounded-2xl mx-auto mb-3 overflow-hidden relative"
              style={{ boxShadow: "0 8px 24px rgba(99,102,241,0.20), 0 2px 6px rgba(0,0,0,0.08)" }}>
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
              transition={{ delay: 0.22 }}
              className="text-xl font-black text-zinc-900 mb-1 leading-tight">
              {business.name}
            </motion.h1>

            {business.location && (
              <motion.p
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.28 }}
                className="text-xs text-zinc-400 mb-3 flex items-center justify-center gap-1">
                <MapPin className="w-3 h-3" />{business.location}
              </motion.p>
            )}

            {/* Stars only */}
            <div className="flex items-center justify-center gap-0.5">
              {[1,2,3,4,5].map(s => (
                <motion.div key={s}
                  initial={{ opacity: 0, scale: 0, rotate: -20 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ delay: 0.3 + s * 0.05, type: "spring", stiffness: 500, damping: 18 }}>
                  <Star className="w-5 h-5 fill-amber-400 stroke-amber-300" />
                </motion.div>
              ))}
            </div>
          </div>

          {/* ── Body ── */}
          {isUnavailable ? (
            <div className="px-6 py-8 text-center">
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4 border border-red-100">
                <MessageCircle className="w-5 h-5 text-red-400" />
              </div>
              <h3 className="font-bold text-zinc-800 mb-2">This page has expired</h3>
              <p className="text-zinc-400 text-sm">Contact the business owner to renew.</p>
            </div>
          ) : (
            <motion.div
              variants={cardVariants} initial="hidden" animate="show"
              className="px-4 pt-4 pb-5 flex flex-col gap-4">

              {/* Language selector */}
              {enabledLangs.length > 1 && (
                <motion.div variants={rowIn}>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-2">Language</p>
                  <div className="flex flex-wrap gap-2">
                    {enabledLangs.map(l => (
                      <button key={l.code}
                        onClick={() => { setLanguage(l.code); handleGenerate(l.code, selectedHighlights); }}
                        className="px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200"
                        style={language === l.code
                          ? { background: "linear-gradient(135deg, #4f46e5, #7c3aed)", color: "#fff", boxShadow: "0 4px 14px rgba(99,102,241,0.35)" }
                          : { background: "rgba(0,0,0,0.04)", color: "rgba(0,0,0,0.45)", border: "1.5px solid rgba(0,0,0,0.08)" }
                        }>
                        {l.label}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Highlights selector */}
              {keywords.length > 0 && (
                <motion.div variants={rowIn}>
                  <div className="flex items-center gap-1.5 mb-2">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Select Services to Highlight</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {keywords.map(kw => {
                      const isSelected = selectedHighlights.includes(kw);
                      return (
                        <motion.button key={kw}
                          whileTap={{ scale: 0.93 }}
                          onClick={() => toggleHighlight(kw)}
                          className="px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200"
                          style={isSelected
                            ? {
                                background: "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(147,51,234,0.12))",
                                color: "#4f46e5",
                                border: "1.5px solid rgba(99,102,241,0.35)",
                              }
                            : {
                                background: "rgba(0,0,0,0.03)",
                                color: "rgba(0,0,0,0.45)",
                                border: "1.5px solid rgba(0,0,0,0.10)",
                              }
                          }>
                          {kw}
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* Review text box */}
              <motion.div variants={rowIn}>
                <div className="relative rounded-xl overflow-hidden"
                  style={{
                    background: "rgba(248,248,252,0.90)",
                    border: "1.5px solid rgba(99,102,241,0.11)",
                    boxShadow: "inset 0 2px 6px rgba(0,0,0,0.025)",
                  }}>

                  <AnimatePresence mode="wait">
                    {generateMutation.isPending ? (
                      <motion.div key="loading"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="flex flex-col items-center justify-center gap-3 py-9 px-4">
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
                      <motion.div key="text" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <textarea
                          ref={textareaRef}
                          data-testid="review-textarea"
                          className="w-full bg-transparent resize-none focus:outline-none text-sm leading-relaxed text-zinc-700 placeholder:text-zinc-300 px-4 py-3.5"
                          style={{ overflow: "hidden", minHeight: 80 }}
                          value={reviewText}
                          onChange={e => setReviewText(e.target.value)}
                          placeholder="Your AI-generated review will appear here…"
                        />
                        {reviewText && (
                          <div className="px-4 pb-2.5 flex items-center justify-between">
                            <span className="text-[10px] font-medium text-zinc-300">
                              {enabledLangs.find(l => l.code === language)?.label ?? "English"} • 5★
                            </span>
                            <span className="text-[10px] text-zinc-300">{reviewText.length} chars</span>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>

              {/* CTA Buttons */}
              <motion.div variants={rowIn} className="flex flex-col gap-2.5">
                {/* Copy & Post — solid fill, clearly visible */}
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  data-testid="button-copy-post"
                  onClick={handleCopyAndPost}
                  disabled={!reviewText || generateMutation.isPending}
                  className="w-full py-3.5 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 transition-all disabled:opacity-40"
                  style={{
                    background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
                    boxShadow: "0 6px 20px rgba(99,102,241,0.40)",
                  }}>
                  {isCopied
                    ? <><Check className="w-4 h-4" /> Copied! Opening Google…</>
                    : <><Copy className="w-4 h-4" /> Copy &amp; Post to Google</>}
                </motion.button>

                {/* Regenerate — with hover/click effects */}
                <motion.button
                  whileHover={{ scale: 1.02, backgroundColor: "rgba(99,102,241,0.07)" }}
                  whileTap={{ scale: 0.96 }}
                  data-testid="button-regenerate"
                  onClick={() => handleGenerate()}
                  disabled={generateMutation.isPending}
                  className="w-full py-2.5 rounded-xl font-semibold text-xs transition-all flex items-center justify-center gap-2 disabled:opacity-40"
                  style={{ border: "1.5px solid rgba(99,102,241,0.18)", color: "rgba(0,0,0,0.42)", background: "transparent" }}>
                  <RefreshCw className={`w-3.5 h-3.5 ${generateMutation.isPending ? "animate-spin" : ""}`} />
                  Regenerate
                </motion.button>
              </motion.div>

            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Footer — more prominent */}
      <motion.div
        initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }}
        className="relative z-10 mt-5 flex items-center gap-2">
        <span className="text-[11px] font-medium" style={{ color: "rgba(0,0,0,0.24)" }}>Powered by</span>
        <span className="text-[12px] font-black"
          style={{
            background: "linear-gradient(90deg, #6366f1, #8b5cf6, #a855f7)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}>
          EzyReview
        </span>
        <Sparkles className="w-3 h-3 text-indigo-400" />
      </motion.div>
    </div>
  );
}
