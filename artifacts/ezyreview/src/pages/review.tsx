import { useState, useEffect, useRef } from "react";
import { useParams } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useGetReviewPage, useGenerateReview, getGetReviewPageQueryKey } from "@workspace/api-client-react";
import { Loader2, Copy, Check, RefreshCw, Sparkles, MapPin, Star, MessageCircle, Pencil, ExternalLink } from "lucide-react";
import { toast } from "sonner";

/**
 * DEBUG / TESTING FLAG
 * ─────────────────────────────────────────────────────────────────
 * Set to `true` to show a small panel with the AI generation context
 * (business category + selected review angle) on the review page.
 * Set to `false` to hide it completely in production.
 * ─────────────────────────────────────────────────────────────────
 */
const SHOW_GENERATION_DEBUG = true;

/* ─── stagger variants ─── */
const cardVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.12 } },
};
const rowIn = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 26 } },
};

export default function ReviewPage() {
  const { slug } = useParams<{ slug: string }>();
  const [language, setLanguage] = useState<"en" | "hi" | "gu">("en");
  const [reviewText, setReviewText] = useState("");
  const [isCopied, setIsCopied] = useState(false);
  const [copiedInline, setCopiedInline] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [selectedHighlights, setSelectedHighlights] = useState<string[]>([]);
  const [lastAngle, setLastAngle] = useState<string>("");
  const [debugInfo, setDebugInfo] = useState<{ category: string; angle: string } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { data: business, isLoading, error } = useGetReviewPage(slug || "", {
    query: { enabled: !!slug, queryKey: getGetReviewPageQueryKey(slug || "") },
  });

  const generateMutation = useGenerateReview();

  /* Auto-expand textarea */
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

  const handleGenerate = (l = language, hl = selectedHighlights, prevAngle = lastAngle) => {
    if (!business || !slug) return;
    if (business.status === "expired" || business.status === "disabled") return;
    generateMutation.mutate(
      {
        slug,
        data: {
          tone: "friendly",
          language: l,
          highlights: hl.length > 0 ? hl.join(", ") : null,
          excludeAngle: prevAngle || null,
        },
      },
      {
        onSuccess: (result) => {
          setReviewText(result.review);
          setHasGenerated(true);
          setLastAngle(result.reviewAngle);
          if (SHOW_GENERATION_DEBUG) {
            setDebugInfo({ category: result.category, angle: result.reviewAngle });
          }
        },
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

  const handleCopyInline = async () => {
    if (!reviewText) return;
    try {
      await navigator.clipboard.writeText(reviewText);
      setCopiedInline(true);
      toast.success("Review copied!");
      setTimeout(() => setCopiedInline(false), 2000);
    } catch {
      toast.error("Failed to copy.");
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

  /* Parse keywords */
  const keywords = (business.services || "")
    .split(",").map(s => s.trim()).filter(Boolean);

  /* All enabled languages — always show at least English */
  const enabledLangs = [
    { code: "en" as const, label: "English" },
    { code: "hi" as const, label: "Hindi" },
    { code: "gu" as const, label: "Gujarati" },
  ].filter(l => {
    if (l.code === "en") return true;
    const key = `language${l.code.charAt(0).toUpperCase() + l.code.slice(1)}` as "languageEn" | "languageHi" | "languageGu";
    return business[key];
  });

  const langLabel = enabledLangs.find(l => l.code === language)?.label ?? "English";

  return (
    <div
      className="min-h-[100dvh] relative flex flex-col items-center justify-center py-10 px-4"
      style={{ background: "#ffffff" }}
    >
      <Bg />

      {/* CARD */}
      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 230, damping: 26, delay: 0.06 }}
        className="relative z-10 w-full"
        style={{ maxWidth: 390 }}
      >
        <div
          className="rounded-[28px] overflow-hidden"
          style={{
            background: "rgba(255,255,255,0.92)",
            backdropFilter: "blur(40px)",
            WebkitBackdropFilter: "blur(40px)",
            boxShadow: "0 28px 70px rgba(99,102,241,0.13), 0 8px 24px rgba(0,0,0,0.07), 0 0 0 1px rgba(255,255,255,0.90)",
          }}
        >
          {/* ── Header ── */}
          <div
            className="px-7 pt-7 pb-6 text-center relative overflow-hidden"
            style={{ borderBottom: "1px solid rgba(0,0,0,0.06)" }}
          >
            <div
              className="absolute inset-0"
              style={{ background: "linear-gradient(180deg, rgba(99,102,241,0.05) 0%, transparent 100%)" }}
            />

            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.32, type: "spring", stiffness: 400 }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full mb-5 relative"
              style={{
                background: "linear-gradient(135deg, rgba(99,102,241,0.10), rgba(147,51,234,0.10))",
                border: "1px solid rgba(99,102,241,0.22)",
              }}
            >
              <Sparkles className="w-3 h-3 text-indigo-500" />
              <span className="text-[10px] font-bold tracking-[0.14em] text-indigo-600 uppercase">AI Review Generator</span>
            </motion.div>

            {/* Logo */}
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.14, type: "spring", stiffness: 350, damping: 22 }}
              className="w-[80px] h-[80px] rounded-2xl mx-auto mb-4 overflow-hidden"
              style={{ boxShadow: "0 10px 28px rgba(99,102,241,0.20), 0 2px 8px rgba(0,0,0,0.09)" }}
            >
              {business.logoUrl ? (
                <img src={business.logoUrl} alt={business.name} className="w-full h-full object-cover" />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center text-white text-2xl font-black"
                  style={{ background: "linear-gradient(135deg, #4f46e5, #9333ea)" }}
                >
                  {business.name.substring(0, 2).toUpperCase()}
                </div>
              )}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.20 }}
              className="text-[22px] font-black text-zinc-900 mb-1.5 leading-tight"
            >
              {business.name}
            </motion.h1>

            {business.location && (
              <motion.p
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.26 }}
                className="text-xs text-zinc-400 mb-4 flex items-center justify-center gap-1"
              >
                <MapPin className="w-3 h-3" />{business.location}
              </motion.p>
            )}

            {/* Stars */}
            <div className="flex items-center justify-center gap-1">
              {[1,2,3,4,5].map(s => (
                <motion.div key={s}
                  initial={{ opacity: 0, scale: 0, rotate: -20 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ delay: 0.28 + s * 0.05, type: "spring", stiffness: 500, damping: 18 }}
                >
                  <Star className="w-[22px] h-[22px] fill-amber-400 stroke-amber-300" />
                </motion.div>
              ))}
            </div>
          </div>

          {/* ── Body ── */}
          {isUnavailable ? (
            <div className="px-7 py-10 text-center">
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4 border border-red-100">
                <MessageCircle className="w-5 h-5 text-red-400" />
              </div>
              <h3 className="font-bold text-zinc-800 mb-2">This page has expired</h3>
              <p className="text-zinc-400 text-sm">Contact the business owner to renew.</p>
            </div>
          ) : (
            <motion.div
              variants={cardVariants} initial="hidden" animate="show"
              className="px-5 pt-5 pb-6 flex flex-col gap-5"
            >

              {/* ── Language ── */}
              <motion.div variants={rowIn}>
                <div className="flex items-center gap-1.5 mb-3">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-500">Language</span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {enabledLangs.map(l => (
                    <motion.button
                      key={l.code}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => { setLanguage(l.code); handleGenerate(l.code, selectedHighlights); }}
                      className="px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-200"
                      style={language === l.code
                        ? {
                            background: "linear-gradient(135deg, #4f46e5, #7c3aed)",
                            color: "#fff",
                            boxShadow: "0 4px 14px rgba(99,102,241,0.38)",
                          }
                        : {
                            background: "transparent",
                            color: "rgba(0,0,0,0.44)",
                            border: "1.5px solid rgba(0,0,0,0.12)",
                          }
                      }
                    >
                      {l.label}
                    </motion.button>
                  ))}
                </div>
              </motion.div>

              {/* ── Highlights ── */}
              {keywords.length > 0 && (
                <motion.div variants={rowIn}>
                  <div className="flex items-center gap-1.5 mb-3">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-500">Select Services to Highlight</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {keywords.map(kw => {
                      const isSelected = selectedHighlights.includes(kw);
                      return (
                        <motion.button
                          key={kw}
                          whileTap={{ scale: 0.93 }}
                          onClick={() => toggleHighlight(kw)}
                          className="px-4 py-2 rounded-full text-sm font-medium transition-all duration-200"
                          style={isSelected
                            ? {
                                background: "linear-gradient(135deg, rgba(99,102,241,0.12), rgba(147,51,234,0.09))",
                                color: "#4f46e5",
                                border: "1.5px solid rgba(99,102,241,0.38)",
                              }
                            : {
                                background: "transparent",
                                color: "rgba(0,0,0,0.50)",
                                border: "1.5px solid rgba(0,0,0,0.12)",
                              }
                          }
                        >
                          {kw}
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* ── Review text box ── */}
              <motion.div variants={rowIn} className="flex flex-col gap-2">
                {/* The text area */}
                <div
                  className="rounded-2xl overflow-hidden"
                  style={{
                    background: "rgba(246,246,250,0.95)",
                    border: "1.5px solid rgba(0,0,0,0.08)",
                  }}
                >
                  <AnimatePresence mode="wait">
                    {generateMutation.isPending ? (
                      <motion.div
                        key="loading"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="flex flex-col items-center justify-center gap-3 py-10 px-5"
                      >
                        <div className="flex gap-1.5">
                          {[0,1,2].map(i => (
                            <motion.div key={i}
                              className="w-2 h-2 rounded-full bg-indigo-400"
                              animate={{ scale: [1, 1.5, 1], opacity: [0.4, 1, 0.4] }}
                              transition={{ duration: 1, delay: i * 0.2, repeat: Infinity }}
                            />
                          ))}
                        </div>
                        <span className="text-xs font-medium text-zinc-400">Writing your review with AI…</span>
                      </motion.div>
                    ) : (
                      <motion.textarea
                        key="text"
                        ref={textareaRef}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.25 }}
                        data-testid="review-textarea"
                        className="w-full bg-transparent resize-none focus:outline-none text-[15px] leading-[1.65] text-zinc-700 placeholder:text-zinc-300 px-5 py-4"
                        style={{ overflow: "hidden", minHeight: 90 }}
                        value={reviewText}
                        onChange={e => setReviewText(e.target.value)}
                        placeholder="Your AI-generated review will appear here…"
                      />
                    )}
                  </AnimatePresence>
                </div>

                {/* ── Copy & Edit meta bar (below the box) ── */}
                {reviewText && !generateMutation.isPending && (
                  <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
                    className="flex items-center justify-between px-1"
                  >
                    <span className="text-[12px] font-medium text-zinc-400">
                      {langLabel} &nbsp;•&nbsp; 5★
                    </span>
                    <div className="flex items-center gap-4">
                      <motion.button
                        whileHover={{ color: "#4f46e5" }}
                        whileTap={{ scale: 0.9 }}
                        onClick={handleCopyInline}
                        className="flex items-center gap-1.5 text-[12px] font-semibold text-zinc-400 transition-colors"
                      >
                        {copiedInline
                          ? <><Check className="w-3.5 h-3.5 text-green-500" /><span className="text-green-500">Copied</span></>
                          : <><Copy className="w-3.5 h-3.5" />Copy</>}
                      </motion.button>
                      <motion.button
                        whileHover={{ color: "#4f46e5" }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => textareaRef.current?.focus()}
                        className="flex items-center gap-1.5 text-[12px] font-semibold text-zinc-400 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />Edit
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </motion.div>

              {/* ── CTA Buttons ── */}
              <motion.div variants={rowIn} className="flex flex-col gap-3">
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  data-testid="button-copy-post"
                  onClick={handleCopyAndPost}
                  disabled={!reviewText || generateMutation.isPending}
                  className="w-full py-4 rounded-2xl font-bold text-[15px] text-white flex items-center justify-center gap-2.5 transition-all disabled:opacity-40"
                  style={{
                    background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
                    boxShadow: "0 8px 24px rgba(99,102,241,0.40)",
                  }}
                >
                  {isCopied
                    ? <><Check className="w-4.5 h-4.5" /> Copied! Opening Google…</>
                    : <><ExternalLink className="w-[18px] h-[18px]" /> Copy &amp; Post to Google</>}
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02, backgroundColor: "rgba(99,102,241,0.06)" }}
                  whileTap={{ scale: 0.96 }}
                  data-testid="button-regenerate"
                  onClick={() => handleGenerate()}
                  disabled={generateMutation.isPending}
                  className="w-full py-3.5 rounded-2xl font-semibold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-40"
                  style={{
                    border: "1.5px solid rgba(0,0,0,0.12)",
                    color: "rgba(0,0,0,0.48)",
                    background: "transparent",
                  }}
                >
                  <RefreshCw className={`w-4 h-4 ${generateMutation.isPending ? "animate-spin" : ""}`} />
                  Regenerate
                </motion.button>
              </motion.div>

            </motion.div>
          )}
        </div>
      </motion.div>

      {/* ── Debug / Testing panel ── */}
      {SHOW_GENERATION_DEBUG && debugInfo && (
        <motion.div
          initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
          className="relative z-10 mt-4 flex items-center gap-2 px-3 py-2 rounded-xl"
          style={{
            background: "rgba(99,102,241,0.07)",
            border: "1px dashed rgba(99,102,241,0.25)",
            maxWidth: 390,
            width: "100%",
          }}
        >
          <span className="text-[9px] font-black uppercase tracking-widest text-indigo-400 shrink-0">Debug</span>
          <span className="text-[9px] text-zinc-400 leading-none">
            Category: <strong className="text-zinc-600">{debugInfo.category}</strong>
            &nbsp;&nbsp;·&nbsp;&nbsp;
            Angle: <strong className="text-zinc-600">{debugInfo.angle}</strong>
          </span>
        </motion.div>
      )}

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
        className="relative z-10 mt-6 flex items-center gap-2"
      >
        <span className="text-[11px] font-medium" style={{ color: "rgba(0,0,0,0.24)" }}>Powered by</span>
        <span
          className="text-[13px] font-black"
          style={{
            background: "linear-gradient(90deg, #6366f1, #8b5cf6, #a855f7)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          EzyReview
        </span>
        <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
      </motion.div>
    </div>
  );
}
