import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useGetReviewPage, useGenerateReview, getGetReviewPageQueryKey } from "@workspace/api-client-react";
import { Loader2, Copy, Check, RefreshCw, MessageCircle, Star } from "lucide-react";
import { toast } from "sonner";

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

  // Dynamic favicon + tab title
  useEffect(() => {
    if (!business) return;
    document.title = `${business.name} — Leave a Review`;
    const existing = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
    if (business.logoUrl) {
      if (existing) {
        existing.href = business.logoUrl;
      } else {
        const link = document.createElement("link");
        link.rel = "icon";
        link.href = business.logoUrl;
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

  const Bg = () => (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      <div className="review-blob review-blob-1" />
      <div className="review-blob review-blob-2" />
      <div className="review-blob review-blob-3" />
      <div className="review-blob review-blob-4" />
      <div className="review-blob review-blob-5" />
      <div className="review-blob review-blob-6" />
      <div className="review-blob review-blob-7" />
      {/* White frosted overlay — keeps background bright and airy */}
      <div className="absolute inset-0" style={{ background: "rgba(255,255,255,0.48)" }} />
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] relative flex items-center justify-center" style={{ background: "#ffffff" }}>
        <Bg />
        <div className="relative z-10">
          <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
        </div>
      </div>
    );
  }

  if (error || !business) {
    return (
      <div className="min-h-[100dvh] relative flex flex-col items-center justify-center p-6 text-center" style={{ background: "#ffffff" }}>
        <Bg />
        <div className="relative z-10">
          <div className="text-5xl font-black mb-3 text-indigo-400/60">404</div>
          <h1 className="text-xl font-bold text-zinc-800 mb-2">Page Not Found</h1>
          <p className="text-zinc-400 text-sm">This review page does not exist or has been removed.</p>
        </div>
      </div>
    );
  }

  const isUnavailable = business.status === "expired" || business.status === "disabled";

  return (
    <div className="min-h-[100dvh] relative flex flex-col items-center justify-center py-8 px-4"
      style={{ background: "#ffffff" }}>
      <Bg />

      {/* Watermark */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
        className="relative z-10 mb-5 text-xs font-black tracking-[0.3em] uppercase"
        style={{ color: "rgba(99,102,241,0.35)" }}>
        EzyReview
      </motion.div>

      {/* SINGLE CARD */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 24, delay: 0.1 }}
        className="relative z-10 w-full max-w-sm"
      >
        {/* Rainbow top strip */}
        <div className="rounded-t-3xl overflow-hidden" style={{ height: 5, background: "linear-gradient(90deg,#ff69b4,#ffa500,#ffd700,#32cd32,#00bcd4,#6366f1,#9333ea,#ff69b4)" }} />

        <div className="rounded-b-3xl overflow-hidden shadow-2xl"
          style={{
            background: "rgba(255,255,255,0.82)",
            backdropFilter: "blur(32px)",
            WebkitBackdropFilter: "blur(32px)",
            border: "1px solid rgba(255,255,255,0.95)",
            borderTop: "none",
            boxShadow: "0 8px 48px rgba(0,0,0,0.10), 0 2px 8px rgba(0,0,0,0.06)",
          }}>

          {/* Business header */}
          <div className="px-6 pt-7 pb-5 text-center" style={{ borderBottom: "1px solid rgba(0,0,0,0.07)" }}>
            {/* Logo */}
            <div className="w-20 h-20 rounded-2xl mx-auto mb-4 overflow-hidden shadow-xl"
              style={{ boxShadow: "0 6px 20px rgba(139,92,246,0.25)" }}>
              {business.logoUrl ? (
                <img src={business.logoUrl} alt={business.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-pink-500 to-purple-700 text-white text-2xl font-black">
                  {business.name.substring(0, 2).toUpperCase()}
                </div>
              )}
            </div>
            <h1 className="text-xl font-black text-zinc-900 mb-1">{business.name}</h1>
            {business.location && <p className="text-zinc-400 text-xs mb-3">{business.location}</p>}
            <div className="flex gap-1.5 justify-center">
              {[1,2,3,4,5].map(s => (
                <motion.div key={s} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 + s * 0.06, type: "spring", stiffness: 400 }}>
                  <Star className="w-5 h-5 fill-yellow-400 stroke-yellow-300 drop-shadow" />
                </motion.div>
              ))}
            </div>
          </div>

          {/* Content */}
          {isUnavailable ? (
            <div className="px-6 py-8 text-center">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="font-bold text-zinc-800 mb-2">This page has expired</h3>
              <p className="text-zinc-400 text-sm mb-5">Contact the business owner to renew.</p>
              <a href="https://wa.me/" target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-400 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-colors">
                <MessageCircle className="w-4 h-4" /> Contact on WhatsApp
              </a>
            </div>
          ) : (
            <div className="px-5 pt-5 pb-6 space-y-5">
              {/* Tone */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: "rgba(0,0,0,0.38)" }}>Tone</p>
                <div className="flex gap-2">
                  {(["short", "friendly", "detailed"] as const).map(t => (
                    <button key={t} data-testid={`tone-${t}`}
                      onClick={() => { setTone(t); handleGenerate(t, language); }}
                      className="flex-1 py-2 rounded-xl text-xs font-bold capitalize transition-all"
                      style={{
                        border: "none",
                        background: tone === t ? "#18181b" : "rgba(0,0,0,0.06)",
                        color: tone === t ? "#ffffff" : "rgba(0,0,0,0.45)",
                        boxShadow: tone === t ? "0 2px 8px rgba(0,0,0,0.18)" : "none",
                      }}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Language */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: "rgba(0,0,0,0.38)" }}>Language</p>
                <div className="flex gap-2">
                  {(["en", "hi", "gu"] as const).map(l => {
                    const key = `language${l.charAt(0).toUpperCase() + l.slice(1)}` as "languageEn" | "languageHi" | "languageGu";
                    return (
                      <button key={l} data-testid={`lang-${l}`} disabled={!business[key]}
                        onClick={() => { setLanguage(l); handleGenerate(tone, l); }}
                        className="flex-1 py-2 rounded-xl text-xs font-bold uppercase transition-all disabled:opacity-25 disabled:cursor-not-allowed"
                        style={{
                          border: "none",
                          background: language === l ? "#18181b" : "rgba(0,0,0,0.06)",
                          color: language === l ? "#ffffff" : "rgba(0,0,0,0.45)",
                          boxShadow: language === l ? "0 2px 8px rgba(0,0,0,0.18)" : "none",
                        }}>
                        {l === "en" ? "EN" : l === "hi" ? "HI" : "GU"}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Review text */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: "rgba(0,0,0,0.38)" }}>Your review</p>
                <div className="relative min-h-[110px] rounded-xl p-3.5"
                  style={{ background: "rgba(255,255,255,0.70)", border: "1.5px solid rgba(0,0,0,0.08)" }}>
                  <AnimatePresence mode="wait">
                    {generateMutation.isPending ? (
                      <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
                        <span className="text-xs text-zinc-400">Writing your review...</span>
                      </motion.div>
                    ) : (
                      <motion.textarea key="text" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        data-testid="review-textarea"
                        className="w-full h-full min-h-[95px] bg-transparent resize-none focus:outline-none text-sm leading-relaxed text-zinc-800 placeholder:text-zinc-300"
                        value={reviewText} onChange={e => setReviewText(e.target.value)}
                        placeholder="Your AI review will appear here..." />
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex flex-col gap-2.5">
                {/* Shimmer outline CTA */}
                <motion.div whileTap={{ scale: 0.97 }} data-testid="button-copy-post"
                  onClick={!reviewText || generateMutation.isPending ? undefined : handleCopyAndPost}
                  className="shimmer-border-wrap"
                  style={{ opacity: !reviewText || generateMutation.isPending ? 0.5 : 1 }}>
                  <button className="shimmer-border-inner" disabled={!reviewText || generateMutation.isPending}>
                    {isCopied
                      ? <><Check className="w-4 h-4" /> Copied! Opening Google...</>
                      : <><Copy className="w-4 h-4" /> Copy &amp; Post to Google</>}
                  </button>
                </motion.div>
                <button data-testid="button-regenerate" onClick={() => handleGenerate()}
                  disabled={generateMutation.isPending}
                  className="w-full py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-40"
                  style={{ border: "1.5px solid rgba(0,0,0,0.10)", background: "rgba(255,255,255,0.55)", color: "rgba(0,0,0,0.40)" }}>
                  <RefreshCw className={`w-3.5 h-3.5 ${generateMutation.isPending ? "animate-spin" : ""}`} />
                  Regenerate
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      <div className="relative z-10 mt-6 text-[10px] font-medium tracking-widest uppercase"
        style={{ color: "rgba(139,92,246,0.32)" }}>
        Powered by <span style={{ color: "rgba(139,92,246,0.50)", fontWeight: 700 }}>EzyReview</span>
      </div>
    </div>
  );
}
