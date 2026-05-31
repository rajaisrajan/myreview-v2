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
      style={{ background: "#ffffff" }}>

      {/* Rainbow aurora blobs */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
        {/* Pink top-left */}
        <div style={{
          position: "absolute", top: "-10%", left: "-10%",
          width: "55%", height: "55%", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(236,72,153,0.30) 0%, transparent 70%)",
          filter: "blur(55px)",
        }} />
        {/* Purple top-right */}
        <div style={{
          position: "absolute", top: "-5%", right: "-15%",
          width: "60%", height: "60%", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(168,85,247,0.28) 0%, transparent 70%)",
          filter: "blur(60px)",
        }} />
        {/* Blue mid-left */}
        <div style={{
          position: "absolute", top: "30%", left: "-5%",
          width: "45%", height: "45%", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(99,102,241,0.22) 0%, transparent 70%)",
          filter: "blur(50px)",
        }} />
        {/* Cyan mid */}
        <div style={{
          position: "absolute", top: "40%", left: "35%",
          width: "40%", height: "40%", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(6,182,212,0.20) 0%, transparent 70%)",
          filter: "blur(55px)",
        }} />
        {/* Orange bottom-left */}
        <div style={{
          position: "absolute", bottom: "-10%", left: "5%",
          width: "50%", height: "50%", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(251,146,60,0.22) 0%, transparent 70%)",
          filter: "blur(55px)",
        }} />
        {/* Yellow-green bottom-right */}
        <div style={{
          position: "absolute", bottom: "-15%", right: "-5%",
          width: "55%", height: "55%", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(52,211,153,0.22) 0%, transparent 70%)",
          filter: "blur(60px)",
        }} />
        {/* Warm yellow center-right */}
        <div style={{
          position: "absolute", top: "20%", right: "5%",
          width: "35%", height: "35%", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(250,204,21,0.18) 0%, transparent 70%)",
          filter: "blur(45px)",
        }} />
        {/* White overlay to keep it airy/light */}
        <div style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,0.45)" }} />
      </div>

      {/* Watermark */}
      <div style={{
        position: "relative", zIndex: 10, marginBottom: 20,
        fontSize: 11, fontWeight: 900, letterSpacing: "0.3em",
        textTransform: "uppercase", color: "rgba(99,102,241,0.45)",
      }}>
        EzyReview
      </div>

      {/* Card — frosted white glass */}
      <div style={{
        position: "relative", zIndex: 10,
        width: "100%", maxWidth: 360,
        borderRadius: 28,
        background: "rgba(255,255,255,0.78)",
        backdropFilter: "blur(28px)",
        WebkitBackdropFilter: "blur(28px)",
        border: "1px solid rgba(255,255,255,0.90)",
        boxShadow: "0 8px 40px rgba(139,92,246,0.14), 0 2px 12px rgba(236,72,153,0.10), 0 0 0 1px rgba(255,255,255,0.6)",
        overflow: "hidden",
      }}>

        {/* Thin rainbow top bar */}
        <div style={{
          height: 4,
          background: "linear-gradient(90deg, #ec4899, #8b5cf6, #6366f1, #06b6d4, #34d399, #fbbf24, #fb923c, #ec4899)",
        }} />

        {/* Business header */}
        <div style={{ padding: "24px 24px 20px", textAlign: "center", borderBottom: "1px solid rgba(0,0,0,0.07)" }}>
          <div style={{
            width: 80, height: 80, borderRadius: 20,
            background: "linear-gradient(135deg, #8b5cf6, #ec4899)",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 16px",
            boxShadow: "0 8px 24px rgba(139,92,246,0.30)",
          }}>
            <span style={{ fontSize: 26, fontWeight: 900, color: "white" }}>SG</span>
          </div>
          <h1 style={{ fontSize: 20, fontWeight: 900, color: "#18181b", marginBottom: 4 }}>Spice Garden</h1>
          <p style={{ fontSize: 12, color: "rgba(0,0,0,0.40)", marginBottom: 14 }}>Mumbai, Maharashtra</p>
          <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
            {[1,2,3,4,5].map(s => (
              <Star key={s} style={{ width: 20, height: 20, fill: "#fbbf24", stroke: "#f59e0b" }} />
            ))}
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: "20px 20px 24px", display: "flex", flexDirection: "column", gap: 18 }}>

          {/* Tone */}
          <div>
            <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(0,0,0,0.38)", marginBottom: 8 }}>Tone</p>
            <div style={{ display: "flex", gap: 8 }}>
              {(["short", "friendly", "detailed"] as const).map((t, i) => {
                const colors = ["#ec4899", "#8b5cf6", "#6366f1"];
                const active = tone === t;
                return (
                  <button key={t} onClick={() => setTone(t)}
                    style={{
                      flex: 1, padding: "8px 0", borderRadius: 12,
                      fontSize: 11, fontWeight: 700, textTransform: "capitalize", cursor: "pointer",
                      border: active ? `1.5px solid ${colors[i]}` : "1.5px solid rgba(0,0,0,0.10)",
                      background: active ? `${colors[i]}18` : "rgba(255,255,255,0.6)",
                      color: active ? colors[i] : "rgba(0,0,0,0.45)",
                      transition: "all 0.15s",
                    }}>
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Language */}
          <div>
            <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(0,0,0,0.38)", marginBottom: 8 }}>Language</p>
            <div style={{ display: "flex", gap: 8 }}>
              {(["EN", "HI", "GU"] as const).map((l, i) => {
                const colors = ["#06b6d4", "#34d399", "#fb923c"];
                const active = language === l.toLowerCase();
                return (
                  <button key={l} onClick={() => setLanguage(l.toLowerCase() as any)}
                    style={{
                      flex: 1, padding: "8px 0", borderRadius: 12,
                      fontSize: 11, fontWeight: 700, cursor: "pointer",
                      border: active ? `1.5px solid ${colors[i]}` : "1.5px solid rgba(0,0,0,0.10)",
                      background: active ? `${colors[i]}18` : "rgba(255,255,255,0.6)",
                      color: active ? colors[i] : "rgba(0,0,0,0.45)",
                      transition: "all 0.15s",
                    }}>
                    {l}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Review text */}
          <div>
            <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(0,0,0,0.38)", marginBottom: 8 }}>Your review</p>
            <div style={{
              borderRadius: 14, padding: "12px 14px",
              background: "rgba(255,255,255,0.70)",
              border: "1.5px solid rgba(0,0,0,0.08)",
            }}>
              <textarea
                style={{
                  width: "100%", minHeight: 95, background: "transparent",
                  resize: "none", outline: "none", fontSize: 13,
                  lineHeight: 1.6, color: "#27272a", fontFamily: "inherit",
                }}
                value={reviewText} onChange={e => setReviewText(e.target.value)} />
            </div>
          </div>

          {/* Buttons */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button onClick={handleCopy}
              style={{
                width: "100%", padding: "14px 0", borderRadius: 14,
                fontWeight: 700, fontSize: 14, cursor: "pointer", border: "none",
                background: "linear-gradient(135deg, #ec4899, #8b5cf6, #6366f1)",
                color: "white",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                boxShadow: "0 6px 24px rgba(139,92,246,0.32)",
                transition: "all 0.15s",
              }}>
              {copied
                ? <><Check style={{ width: 16, height: 16 }} /> Copied! Opening Google...</>
                : <><Copy style={{ width: 16, height: 16 }} /> Copy &amp; Post to Google</>}
            </button>
            <button onClick={() => {}}
              style={{
                width: "100%", padding: "10px 0", borderRadius: 14,
                fontWeight: 600, fontSize: 13, cursor: "pointer",
                border: "1.5px solid rgba(0,0,0,0.10)",
                background: "rgba(255,255,255,0.60)",
                color: "rgba(0,0,0,0.45)",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                transition: "all 0.15s",
              }}>
              <RefreshCw style={{ width: 14, height: 14 }} /> Regenerate
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{
        position: "relative", zIndex: 10, marginTop: 20,
        fontSize: 10, fontWeight: 700, letterSpacing: "0.2em",
        textTransform: "uppercase", color: "rgba(139,92,246,0.35)",
      }}>
        Powered by <span style={{ color: "rgba(139,92,246,0.55)", fontWeight: 900 }}>EzyReview</span>
      </div>
    </div>
  );
}
