import { Copy } from "lucide-react";

const keyframes = `
@keyframes blob1 { 0%{transform:translate(0,0) scale(1)} 25%{transform:translate(80px,-60px) scale(1.15)} 50%{transform:translate(-40px,80px) scale(0.9)} 75%{transform:translate(60px,40px) scale(1.1)} 100%{transform:translate(0,0) scale(1)} }
@keyframes blob2 { 0%{transform:translate(0,0) scale(1)} 30%{transform:translate(-70px,50px) scale(1.2)} 60%{transform:translate(50px,-80px) scale(0.85)} 100%{transform:translate(0,0) scale(1)} }
@keyframes blob3 { 0%{transform:translate(0,0) scale(1)} 20%{transform:translate(60px,70px) scale(1.1)} 55%{transform:translate(-60px,-30px) scale(0.9)} 80%{transform:translate(20px,-60px) scale(1.15)} 100%{transform:translate(0,0) scale(1)} }
@keyframes blob4 { 0%{transform:translate(0,0) scale(1)} 35%{transform:translate(-50px,-70px) scale(1.2)} 70%{transform:translate(70px,30px) scale(0.88)} 100%{transform:translate(0,0) scale(1)} }
@keyframes blob5 { 0%{transform:translate(0,0) scale(1)} 40%{transform:translate(90px,-40px) scale(1.1)} 75%{transform:translate(-30px,70px) scale(0.92)} 100%{transform:translate(0,0) scale(1)} }
@keyframes blob6 { 0%{transform:translate(0,0) scale(1)} 30%{transform:translate(-80px,60px) scale(1.18)} 65%{transform:translate(40px,-50px) scale(0.85)} 100%{transform:translate(0,0) scale(1)} }
@keyframes blob7 { 0%{transform:translate(0,0) scale(1)} 45%{transform:translate(50px,80px) scale(1.12)} 80%{transform:translate(-70px,-20px) scale(0.9)} 100%{transform:translate(0,0) scale(1)} }
@keyframes blob8 { 0%{transform:translate(0,0) scale(1)} 25%{transform:translate(-60px,-80px) scale(1.15)} 60%{transform:translate(80px,50px) scale(0.88)} 100%{transform:translate(0,0) scale(1)} }
@keyframes shimmer { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
`;

const blobs = [
  { color: "rgba(255,105,180,0.55)", size: "50%", top: "-10%",  left: "-5%",   anim: "blob1", dur: "10s" },
  { color: "rgba(255,165,0,0.50)",   size: "45%", top: "5%",    right: "-10%", anim: "blob2", dur: "13s" },
  { color: "rgba(147,51,234,0.45)",  size: "45%", top: "30%",   left: "-15%",  anim: "blob3", dur: "11s" },
  { color: "rgba(6,182,212,0.45)",   size: "40%", top: "15%",   left: "30%",   anim: "blob4", dur: "14s" },
  { color: "rgba(250,204,21,0.50)",  size: "42%", top: "50%",   right: "-5%",  anim: "blob5", dur: "12s" },
  { color: "rgba(34,197,94,0.42)",   size: "45%", bottom: "-10%", left: "10%", anim: "blob6", dur: "15s" },
  { color: "rgba(239,68,68,0.40)",   size: "38%", bottom: "0%", right: "0%",   anim: "blob7", dur: "11s" },
  { color: "rgba(99,102,241,0.40)",  size: "42%", top: "60%",   left: "35%",   anim: "blob8", dur: "13s" },
];

const variants = [
  {
    label: "① Frosted Glass — White",
    sublabel: "Glassmorphism, light",
    style: {
      background: "rgba(255,255,255,0.38)",
      backdropFilter: "blur(18px)",
      WebkitBackdropFilter: "blur(18px)",
      border: "1.5px solid rgba(255,255,255,0.75)",
      color: "#18181b",
      boxShadow: "0 4px 24px rgba(255,255,255,0.30), inset 0 1px 0 rgba(255,255,255,0.6)",
    },
  },
  {
    label: "② Frosted Glass — Dark",
    sublabel: "Glassmorphism, dark tint",
    style: {
      background: "rgba(0,0,0,0.22)",
      backdropFilter: "blur(18px)",
      WebkitBackdropFilter: "blur(18px)",
      border: "1.5px solid rgba(255,255,255,0.25)",
      color: "#ffffff",
      boxShadow: "0 4px 20px rgba(0,0,0,0.18)",
    },
  },
  {
    label: "③ Transparent Outline",
    sublabel: "Clean, invisible fill",
    style: {
      background: "transparent",
      border: "2px solid rgba(0,0,0,0.30)",
      color: "#18181b",
      boxShadow: "none",
      fontWeight: 700,
    },
  },
  {
    label: "④ Soft White Pill",
    sublabel: "Solid white, clean shadow",
    style: {
      background: "#ffffff",
      border: "none",
      color: "#18181b",
      boxShadow: "0 6px 28px rgba(0,0,0,0.14), 0 1px 4px rgba(0,0,0,0.08)",
    },
  },
  {
    label: "⑤ Shimmer Outline",
    sublabel: "Animated gradient border, transparent fill",
    isShimmer: true,
  },
];

export function ButtonVariants() {
  return (
    <div style={{ minHeight: "100vh", position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "32px 20px", overflow: "hidden", background: "#ffffff" }}>
      <style>{keyframes}</style>
      <style>{`
        .shimmer-btn {
          position: relative;
          background: transparent;
          border: none;
          padding: 0;
          border-radius: 14px;
          cursor: pointer;
          width: 100%;
        }
        .shimmer-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 14px;
          padding: 2px;
          background: linear-gradient(90deg, #ff69b4, #ffa500, #ffd700, #32cd32, #00bcd4, #6366f1, #ff69b4);
          background-size: 300% 300%;
          animation: shimmer 3s linear infinite;
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          pointer-events: none;
        }
        .shimmer-inner {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 14px 0;
          border-radius: 13px;
          background: rgba(255,255,255,0.20);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          font-size: 14px;
          font-weight: 700;
          color: #18181b;
          letter-spacing: 0.01em;
        }
      `}</style>

      {/* Animated blobs */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
        {blobs.map((b, i) => (
          <div key={i} style={{
            position: "absolute", width: b.size, height: b.size, borderRadius: "50%",
            background: `radial-gradient(circle, ${b.color} 0%, transparent 70%)`,
            filter: "blur(48px)",
            animation: `${b.anim} ${b.dur} ease-in-out infinite`,
            ...(b.top    !== undefined ? { top:    b.top    } : {}),
            ...(b.bottom !== undefined ? { bottom: b.bottom } : {}),
            ...(b.left   !== undefined ? { left:   b.left   } : {}),
            ...(b.right  !== undefined ? { right:  b.right  } : {}),
          }} />
        ))}
        <div style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,0.50)" }} />
      </div>

      {/* Header */}
      <div style={{ position: "relative", zIndex: 10, textAlign: "center", marginBottom: 28 }}>
        <h2 style={{ fontSize: 18, fontWeight: 900, color: "#18181b", margin: "0 0 4px" }}>Button Style Options</h2>
        <p style={{ fontSize: 12, color: "rgba(0,0,0,0.40)", margin: 0 }}>Pick your favourite for the "Copy &amp; Post to Google" button</p>
      </div>

      {/* Variants */}
      <div style={{ position: "relative", zIndex: 10, width: "100%", maxWidth: 360, display: "flex", flexDirection: "column", gap: 16 }}>
        {variants.map((v) => (
          <div key={v.label} style={{
            borderRadius: 18,
            background: "rgba(255,255,255,0.70)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.85)",
            boxShadow: "0 2px 16px rgba(0,0,0,0.07)",
            padding: "16px 16px 14px",
          }}>
            <p style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(0,0,0,0.38)", margin: "0 0 3px" }}>{v.label}</p>
            <p style={{ fontSize: 11, color: "rgba(0,0,0,0.32)", margin: "0 0 12px" }}>{v.sublabel}</p>

            {v.isShimmer ? (
              <button className="shimmer-btn">
                <div className="shimmer-inner">
                  <Copy style={{ width: 16, height: 16 }} />
                  Copy &amp; Post to Google
                </div>
              </button>
            ) : (
              <button style={{
                width: "100%", padding: "14px 0", borderRadius: 14,
                fontWeight: 700, fontSize: 14, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                transition: "all 0.15s", letterSpacing: "0.01em",
                ...v.style,
              }}>
                <Copy style={{ width: 16, height: 16 }} />
                Copy &amp; Post to Google
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
