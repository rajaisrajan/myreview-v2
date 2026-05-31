import { useState } from "react";
import { Copy, Check, RefreshCw, Star } from "lucide-react";

const mockReview = "The food at Spice Garden is absolutely incredible! Every dish bursts with authentic flavours and the service is warm and attentive. Highly recommend the butter chicken — it's the best I've had outside of India!";

export function ForestTeal() {
  const [tone, setTone] = useState<"short" | "friendly" | "detailed">("friendly");
  const [language, setLanguage] = useState<"en" | "hi" | "gu">("en");
  const [copied, setCopied] = useState(false);
  const [reviewText, setReviewText] = useState(mockReview);

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center py-8 px-4 overflow-hidden"
      style={{ background: "#12103a" }}>

      {/* Background blobs — site palette (indigo / purple) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div style={{
          position: "absolute", top: "-20%", right: "-15%",
          width: "70%", height: "70%", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(99,102,241,0.28) 0%, transparent 70%)",
          filter: "blur(60px)",
        }} />
        <div style={{
          position: "absolute", bottom: "-25%", left: "-10%",
          width: "60%", height: "60%", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(147,51,234,0.22) 0%, transparent 70%)",
          filter: "blur(70px)",
        }} />
        <div style={{
          position: "absolute", top: "45%", left: "25%",
          width: "45%", height: "45%", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(79,70,229,0.14) 0%, transparent 70%)",
          filter: "blur(55px)",
        }} />
        {/* Subtle base gradient — lighter than the current site */}
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(160deg, #1a1660 0%, #160f4a 45%, #12103a 100%)",
          opacity: 0.85,
        }} />
        {/* Hexagonal pattern — site accent colour */}
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.055 }}
          xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="hex" x="0" y="0" width="56" height="48" patternUnits="userSpaceOnUse">
              <polygon points="28,2 52,14 52,34 28,46 4,34 4,14"
                fill="none" stroke="rgba(129,140,248,1)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hex)" />
        </svg>
      </div>

      {/* Watermark */}
      <div className="relative z-10 mb-5 text-xs font-black tracking-[0.3em] uppercase"
        style={{ color: "rgba(129,140,248,0.30)" }}>
        EzyReview
      </div>

      {/* Card */}
      <div className="relative z-10 w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl"
        style={{
          border: "1px solid rgba(129,140,248,0.20)",
          background: "rgba(255,255,255,0.07)",
          backdropFilter: "blur(32px)",
          WebkitBackdropFilter: "blur(32px)",
          boxShadow: "0 25px 60px rgba(99,102,241,0.18), 0 0 0 1px rgba(129,140,248,0.10)",
        }}>

        {/* Business header */}
        <div className="px-6 pt-7 pb-5 text-center"
          style={{ borderBottom: "1px solid rgba(129,140,248,0.15)" }}>
          <div className="w-20 h-20 rounded-2xl mx-auto mb-4 overflow-hidden flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, #4f46e5, #7c3aed)",
              boxShadow: "0 8px 24px rgba(99,102,241,0.40)",
            }}>
            <span className="text-2xl font-black text-white">SG</span>
          </div>
          <h1 className="text-xl font-black text-white mb-1">Spice Garden</h1>
          <p className="text-xs mb-3" style={{ color: "rgba(255,255,255,0.45)" }}>Mumbai, Maharashtra</p>
          <div className="flex gap-1.5 justify-center">
            {[1,2,3,4,5].map(s => (
              <Star key={s} className="w-5 h-5" style={{ fill: "#fbbf24", stroke: "#f59e0b" }} />
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="px-5 pt-5 pb-6 space-y-5">

          {/* Tone */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest mb-2"
              style={{ color: "rgba(255,255,255,0.35)" }}>Tone</p>
            <div className="flex gap-2">
              {(["short", "friendly", "detailed"] as const).map(t => (
                <button key={t} onClick={() => setTone(t)}
                  className="flex-1 py-2 rounded-xl text-xs font-bold capitalize transition-all"
                  style={{
                    border: tone === t ? "1px solid #4f46e5" : "1px solid rgba(255,255,255,0.13)",
                    background: tone === t ? "rgba(79,70,229,0.28)" : "transparent",
                    color: tone === t ? "#a5b4fc" : "rgba(255,255,255,0.48)",
                    boxShadow: tone === t ? "0 0 18px rgba(99,102,241,0.22)" : "none",
                  }}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Language */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest mb-2"
              style={{ color: "rgba(255,255,255,0.35)" }}>Language</p>
            <div className="flex gap-2">
              {(["EN", "HI", "GU"] as const).map(l => (
                <button key={l} onClick={() => setLanguage(l.toLowerCase() as any)}
                  className="flex-1 py-2 rounded-xl text-xs font-bold uppercase transition-all"
                  style={{
                    border: language === l.toLowerCase() ? "1px solid #7c3aed" : "1px solid rgba(255,255,255,0.13)",
                    background: language === l.toLowerCase() ? "rgba(124,58,237,0.25)" : "transparent",
                    color: language === l.toLowerCase() ? "#c4b5fd" : "rgba(255,255,255,0.48)",
                    boxShadow: language === l.toLowerCase() ? "0 0 16px rgba(147,51,234,0.20)" : "none",
                  }}>
                  {l}
                </button>
              ))}
            </div>
          </div>

          {/* Review text */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest mb-2"
              style={{ color: "rgba(255,255,255,0.35)" }}>Your review</p>
            <div className="rounded-xl p-3.5"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(129,140,248,0.14)",
              }}>
              <textarea
                className="w-full min-h-[95px] bg-transparent resize-none focus:outline-none text-sm leading-relaxed"
                style={{ color: "rgba(255,255,255,0.85)", fontFamily: "inherit" }}
                value={reviewText} onChange={e => setReviewText(e.target.value)} />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-col gap-2.5">
            <button onClick={handleCopy}
              className="w-full py-3.5 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 transition-all"
              style={{
                background: "linear-gradient(135deg, #4f46e5, #7c3aed)",
                boxShadow: "0 8px 28px rgba(99,102,241,0.38)",
              }}>
              {copied
                ? <><Check className="w-4 h-4" /> Copied! Opening Google...</>
                : <><Copy className="w-4 h-4" /> Copy &amp; Post to Google</>}
            </button>
            <button onClick={() => {}}
              className="w-full py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all"
              style={{
                border: "1px solid rgba(255,255,255,0.13)",
                color: "rgba(255,255,255,0.48)",
              }}>
              <RefreshCw className="w-3.5 h-3.5" /> Regenerate
            </button>
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-6 text-[10px] font-medium tracking-widest uppercase"
        style={{ color: "rgba(129,140,248,0.22)" }}>
        Powered by <span style={{ color: "rgba(129,140,248,0.38)", fontWeight: 700 }}>EzyReview</span>
      </div>
    </div>
  );
}
