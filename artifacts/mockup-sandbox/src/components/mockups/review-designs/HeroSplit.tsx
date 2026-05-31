import { useState } from "react";
import { Copy, Check, RefreshCw, Star, MapPin } from "lucide-react";

const mockReview = "The food at Spice Garden is absolutely incredible! Every dish bursts with authentic flavours and the service is warm and attentive. Highly recommend the butter chicken — it's the best I've had outside of India!";

export function HeroSplit() {
  const [tone, setTone] = useState<"short" | "friendly" | "detailed">("friendly");
  const [language, setLanguage] = useState<"en" | "hi" | "gu">("en");
  const [copied, setCopied] = useState(false);
  const [reviewText, setReviewText] = useState(mockReview);

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col overflow-hidden" style={{ background: "#0a0a0f" }}>

      {/* ── TOP HERO — full-bleed brand panel ── */}
      <div className="relative flex flex-col items-center justify-center overflow-hidden flex-shrink-0"
        style={{ minHeight: "42vh" }}>

        {/* Hero gradient bg */}
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(160deg, #312e81 0%, #4c1d95 35%, #1e1b4b 70%, #0a0a0f 100%)",
        }} />

        {/* Radial glow behind logo */}
        <div style={{
          position: "absolute", top: "20%", left: "50%", transform: "translateX(-50%)",
          width: "200px", height: "200px", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(139,92,246,0.5) 0%, transparent 70%)",
          filter: "blur(40px)",
        }} />

        {/* Noise texture overlay */}
        <div style={{
          position: "absolute", inset: 0, opacity: 0.06,
          backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          backgroundSize: "200px 200px",
        }} />

        {/* EzyReview watermark top */}
        <div style={{
          position: "absolute", top: 16, width: "100%", textAlign: "center",
          fontSize: "9px", fontWeight: 900, letterSpacing: "0.3em",
          color: "rgba(255,255,255,0.2)", textTransform: "uppercase",
        }}>
          EzyReview
        </div>

        {/* Logo + name */}
        <div className="relative z-10 flex flex-col items-center pt-8 pb-6">
          {/* Large logo */}
          <div style={{
            width: 88, height: 88, borderRadius: 24,
            background: "linear-gradient(135deg, #6d28d9, #7c3aed)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 0 0 3px rgba(139,92,246,0.3), 0 20px 40px rgba(109,40,217,0.5)",
            marginBottom: 16,
          }}>
            <span style={{ fontSize: 28, fontWeight: 900, color: "white" }}>SG</span>
          </div>

          <h1 style={{ fontSize: 24, fontWeight: 900, color: "white", marginBottom: 4, textAlign: "center" }}>
            Spice Garden
          </h1>
          <div style={{ display: "flex", alignItems: "center", gap: 4, color: "rgba(255,255,255,0.5)", fontSize: 12, marginBottom: 14 }}>
            <MapPin style={{ width: 12, height: 12 }} />
            Mumbai, Maharashtra
          </div>

          {/* Stars row */}
          <div style={{ display: "flex", gap: 6, marginBottom: 4 }}>
            {[1,2,3,4,5].map(s => (
              <Star key={s} style={{ width: 20, height: 20, fill: "#fbbf24", stroke: "#f59e0b" }} />
            ))}
          </div>

          {/* Review count badge */}
          <div style={{
            marginTop: 8,
            background: "rgba(255,255,255,0.10)",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 999,
            padding: "4px 14px",
            fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.65)",
          }}>
            Share your experience
          </div>
        </div>

        {/* Torn edge / overlap connector */}
        <div style={{
          position: "absolute", bottom: -1, left: 0, right: 0, height: 32,
          background: "#0f0f18",
          borderRadius: "50% 50% 0 0 / 32px 32px 0 0",
        }} />
      </div>

      {/* ── BOTTOM PANEL — action area ── */}
      <div className="flex-1 relative z-10 flex flex-col px-5 pt-1 pb-8"
        style={{ background: "#0f0f18" }}>

        {/* Tone pills */}
        <div style={{ marginBottom: 16 }}>
          <p style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)", marginBottom: 8 }}>Tone</p>
          <div style={{ display: "flex", gap: 8 }}>
            {(["short", "friendly", "detailed"] as const).map(t => (
              <button key={t} onClick={() => setTone(t)}
                style={{
                  flex: 1, padding: "8px 0", borderRadius: 12, fontSize: 11, fontWeight: 700,
                  textTransform: "capitalize", cursor: "pointer", transition: "all 0.15s",
                  border: tone === t ? "1px solid rgba(139,92,246,0.7)" : "1px solid rgba(255,255,255,0.10)",
                  background: tone === t ? "rgba(109,40,217,0.22)" : "rgba(255,255,255,0.04)",
                  color: tone === t ? "#c4b5fd" : "rgba(255,255,255,0.4)",
                  boxShadow: tone === t ? "inset 0 0 12px rgba(139,92,246,0.15)" : "none",
                }}>
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Language pills */}
        <div style={{ marginBottom: 16 }}>
          <p style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)", marginBottom: 8 }}>Language</p>
          <div style={{ display: "flex", gap: 8 }}>
            {(["EN", "HI", "GU"] as const).map(l => (
              <button key={l} onClick={() => setLanguage(l.toLowerCase() as any)}
                style={{
                  flex: 1, padding: "8px 0", borderRadius: 12, fontSize: 11, fontWeight: 700,
                  cursor: "pointer", transition: "all 0.15s",
                  border: language === l.toLowerCase() ? "1px solid rgba(167,139,250,0.6)" : "1px solid rgba(255,255,255,0.10)",
                  background: language === l.toLowerCase() ? "rgba(139,92,246,0.18)" : "rgba(255,255,255,0.04)",
                  color: language === l.toLowerCase() ? "#a78bfa" : "rgba(255,255,255,0.4)",
                }}>
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Review text */}
        <div style={{ marginBottom: 16 }}>
          <p style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)", marginBottom: 8 }}>Your AI review</p>
          <div style={{
            borderRadius: 16, padding: "14px",
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(139,92,246,0.12)",
          }}>
            <textarea
              style={{
                width: "100%", minHeight: 100, background: "transparent",
                resize: "none", outline: "none", fontSize: 13,
                lineHeight: 1.6, color: "rgba(255,255,255,0.82)",
                fontFamily: "inherit",
              }}
              value={reviewText} onChange={e => setReviewText(e.target.value)} />
          </div>
        </div>

        {/* Action buttons */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: "auto" }}>
          <button onClick={handleCopy}
            style={{
              width: "100%", padding: "14px 0", borderRadius: 16, fontWeight: 700,
              fontSize: 14, cursor: "pointer", transition: "all 0.15s", border: "none",
              background: "linear-gradient(135deg, #6d28d9, #7c3aed, #4f46e5)",
              color: "white", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              boxShadow: "0 8px 28px rgba(109,40,217,0.45)",
            }}>
            {copied ? <><Check style={{ width: 16, height: 16 }} /> Copied! Opening Google...</> : <><Copy style={{ width: 16, height: 16 }} /> Copy &amp; Post to Google</>}
          </button>
          <button onClick={() => {}}
            style={{
              width: "100%", padding: "10px 0", borderRadius: 16, fontWeight: 600,
              fontSize: 13, cursor: "pointer", transition: "all 0.15s",
              border: "1px solid rgba(255,255,255,0.10)",
              background: "transparent", color: "rgba(255,255,255,0.4)",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            }}>
            <RefreshCw style={{ width: 14, height: 14 }} /> Regenerate
          </button>
        </div>

        {/* Footer */}
        <div style={{ textAlign: "center", marginTop: 20, fontSize: 9, fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(255,255,255,0.15)" }}>
          Powered by <span style={{ color: "rgba(255,255,255,0.25)" }}>EzyReview</span>
        </div>
      </div>
    </div>
  );
}
