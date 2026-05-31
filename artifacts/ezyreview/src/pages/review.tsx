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
      <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, #05020f 0%, #0d0520 45%, #080115 100%)" }} />
      {/* Grid overlay for depth */}
      <div className="absolute inset-0 opacity-[0.04]"
        style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] relative flex items-center justify-center" style={{ background: "#05020f" }}>
        <Bg />
        <div className="relative z-10">
          <Loader2 className="w-10 h-10 text-indigo-400 animate-spin" />
        </div>
      </div>
    );
  }

  if (error || !business) {
    return (
      <div className="min-h-[100dvh] relative flex flex-col items-center justify-center p-6 text-center" style={{ background: "#05020f" }}>
        <Bg />
        <div className="relative z-10">
          <div className="text-5xl font-black mb-3 text-indigo-400/40">404</div>
          <h1 className="text-xl font-bold text-white mb-2">Page Not Found</h1>
          <p className="text-white/40 text-sm">This review page does not exist or has been removed.</p>
        </div>
      </div>
    );
  }

  const isUnavailable = business.status === "expired" || business.status === "disabled";

  return (
    <div className="min-h-[100dvh] relative flex flex-col items-center justify-center py-8 px-4"
      style={{ background: "#05020f" }}>
      <Bg />

      {/* Watermark */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
        className="relative z-10 mb-5 text-xs font-black tracking-[0.3em] text-white/20 uppercase">
        EzyReview
      </motion.div>

      {/* SINGLE CARD */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 24, delay: 0.1 }}
        className="relative z-10 w-full max-w-sm"
      >
        <div className="rounded-3xl border border-white/10 shadow-2xl shadow-indigo-900/50 overflow-hidden"
          style={{ background: "rgba(255,255,255,0.07)", backdropFilter: "blur(32px)", WebkitBackdropFilter: "blur(32px)" }}>

          {/* Business header */}
          <div className="px-6 pt-7 pb-5 text-center border-b border-white/10">
            {/* Logo */}
            <div className="w-20 h-20 rounded-2xl mx-auto mb-4 overflow-hidden ring-2 ring-white/10 shadow-xl">
              {business.logoUrl ? (
                <img src={business.logoUrl} alt={business.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-600 to-purple-700 text-white text-2xl font-black">
                  {business.name.substring(0, 2).toUpperCase()}
                </div>
              )}
            </div>
            <h1 className="text-xl font-black text-white mb-1">{business.name}</h1>
            {business.location && <p className="text-white/45 text-xs mb-3">{business.location}</p>}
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
              <div className="w-12 h-12 rounded-full bg-red-500/15 flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="w-6 h-6 text-red-400" />
              </div>
              <h3 className="font-bold text-white mb-2">This page has expired</h3>
              <p className="text-white/45 text-sm mb-5">Contact the business owner to renew.</p>
              <a href="https://wa.me/" target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-400 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-colors">
                <MessageCircle className="w-4 h-4" /> Contact on WhatsApp
              </a>
            </div>
          ) : (
            <div className="px-5 pt-5 pb-6 space-y-5">
              {/* Tone */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-2">Tone</p>
                <div className="flex gap-2">
                  {(["short", "friendly", "detailed"] as const).map(t => (
                    <button key={t} data-testid={`tone-${t}`}
                      onClick={() => { setTone(t); handleGenerate(t, language); }}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold capitalize transition-all border ${
                        tone === t
                          ? "bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/30"
                          : "border-white/15 text-white/50 hover:border-white/30 hover:text-white/80"
                      }`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Language */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-2">Language</p>
                <div className="flex gap-2">
                  {(["en", "hi", "gu"] as const).map(l => {
                    const key = `language${l.charAt(0).toUpperCase() + l.slice(1)}` as "languageEn" | "languageHi" | "languageGu";
                    return (
                      <button key={l} data-testid={`lang-${l}`} disabled={!business[key]}
                        onClick={() => { setLanguage(l); handleGenerate(tone, l); }}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold uppercase transition-all border ${
                          language === l
                            ? "bg-purple-600 text-white border-purple-500 shadow-lg shadow-purple-600/30"
                            : "border-white/15 text-white/50 hover:border-white/30 hover:text-white/80"
                        } disabled:opacity-25 disabled:cursor-not-allowed`}>
                        {l === "en" ? "EN" : l === "hi" ? "HI" : "GU"}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Review text */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-2">Your review</p>
                <div className="relative min-h-[110px] rounded-xl border border-white/10 p-3.5"
                  style={{ background: "rgba(255,255,255,0.05)" }}>
                  <AnimatePresence mode="wait">
                    {generateMutation.isPending ? (
                      <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />
                        <span className="text-xs text-white/40">Writing your review...</span>
                      </motion.div>
                    ) : (
                      <motion.textarea key="text" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        data-testid="review-textarea"
                        className="w-full h-full min-h-[95px] bg-transparent resize-none focus:outline-none text-sm leading-relaxed text-white/85 placeholder:text-white/25"
                        value={reviewText} onChange={e => setReviewText(e.target.value)}
                        placeholder="Your AI review will appear here..." />
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex flex-col gap-2.5">
                <motion.button whileTap={{ scale: 0.97 }} data-testid="button-copy-post"
                  onClick={handleCopyAndPost} disabled={!reviewText || generateMutation.isPending}
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white py-3.5 rounded-xl font-bold text-sm shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                  {isCopied ? <><Check className="w-4 h-4" /> Copied! Opening Google...</> : <><Copy className="w-4 h-4" /> Copy &amp; Post to Google</>}
                </motion.button>
                <button data-testid="button-regenerate" onClick={() => handleGenerate()}
                  disabled={generateMutation.isPending}
                  className="w-full border border-white/15 hover:border-white/30 text-white/50 hover:text-white/80 py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-40">
                  <RefreshCw className={`w-3.5 h-3.5 ${generateMutation.isPending ? "animate-spin" : ""}`} />
                  Regenerate
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      <div className="relative z-10 mt-6 text-[10px] text-white/20 font-medium tracking-widest uppercase">
        Powered by <span className="text-white/30 font-bold">EzyReview</span>
      </div>
    </div>
  );
}
