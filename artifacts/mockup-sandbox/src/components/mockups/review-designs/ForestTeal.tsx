import { useState } from "react";
import { Copy, Check, RefreshCw, Star } from "lucide-react";

const mockReview = "The food at Spice Garden is absolutely incredible! Every dish bursts with authentic flavours and the service is warm and attentive. Highly recommend the butter chicken — it's the best I've had outside of India!";

const keyframes = `
@keyframes blob1 {
  0%   { transform: translate(0px, 0px)   scale(1);    }
  25%  { transform: translate(80px, -60px) scale(1.15); }
  50%  { transform: translate(-40px, 80px) scale(0.9);  }
  75%  { transform: translate(60px, 40px)  scale(1.1);  }
  100% { transform: translate(0px, 0px)   scale(1);    }
}
@keyframes blob2 {
  0%   { transform: translate(0px, 0px)    scale(1);   }
  30%  { transform: translate(-70px, 50px) scale(1.2); }
  60%  { transform: translate(50px, -80px) scale(0.85);}
  100% { transform: translate(0px, 0px)    scale(1);   }
}
@keyframes blob3 {
  0%   { transform: translate(0px, 0px)    scale(1);   }
  20%  { transform: translate(60px, 70px)  scale(1.1); }
  55%  { transform: translate(-60px, -30px)scale(0.9); }
  80%  { transform: translate(20px, -60px) scale(1.15);}
  100% { transform: translate(0px, 0px)    scale(1);   }
}
@keyframes blob4 {
  0%   { transform: translate(0px, 0px)    scale(1);   }
  35%  { transform: translate(-50px, -70px)scale(1.2); }
  70%  { transform: translate(70px, 30px)  scale(0.88);}
  100% { transform: translate(0px, 0px)    scale(1);   }
}
@keyframes blob5 {
  0%   { transform: translate(0px, 0px)   scale(1);    }
  40%  { transform: translate(90px, -40px)scale(1.1);  }
  75%  { transform: translate(-30px, 70px)scale(0.92); }
  100% { transform: translate(0px, 0px)   scale(1);    }
}
@keyframes blob6 {
  0%   { transform: translate(0px, 0px)    scale(1);   }
  30%  { transform: translate(-80px, 60px) scale(1.18);}
  65%  { transform: translate(40px, -50px) scale(0.85);}
  100% { transform: translate(0px, 0px)    scale(1);   }
}
@keyframes blob7 {
  0%   { transform: translate(0px, 0px)    scale(1);   }
  45%  { transform: translate(50px, 80px)  scale(1.12);}
  80%  { transform: translate(-70px, -20px)scale(0.9); }
  100% { transform: translate(0px, 0px)    scale(1);   }
}
@keyframes blob8 {
  0%   { transform: translate(0px, 0px)    scale(1);   }
  25%  { transform: translate(-60px, -80px)scale(1.15);}
  60%  { transform: translate(80px, 50px)  scale(0.88);}
  100% { transform: translate(0px, 0px)    scale(1);   }
}
@keyframes shimmer-site {
  0%   { background-position: 0%   50%; }
  50%  { background-position: 100% 50%; }
  100% { background-position: 0%   50%; }
}
`;

const blobs = [
  { color: "rgba(255,105,180,0.55)", size: "50%",  top: "-10%", left: "-5%",  anim: "blob1", dur: "10s" },
  { color: "rgba(255,165,0,0.50)",   size: "45%",  top: "5%",   right: "-10%", anim: "blob2", dur: "13s" },
  { color: "rgba(147,51,234,0.45)", size: "45%",  top: "30%",  left: "-15%", anim: "blob3", dur: "11s" },
  { color: "rgba(6,182,212,0.45)",  size: "40%",  top: "15%",  left: "30%",  anim: "blob4", dur: "14s" },
  { color: "rgba(250,204,21,0.50)", size: "42%",  top: "50%",  right: "-5%", anim: "blob5", dur: "12s" },
  { color: "rgba(34,197,94,0.42)",  size: "45%",  bottom: "-10%", left: "10%", anim: "blob6", dur: "15s" },
  { color: "rgba(239,68,68,0.40)",  size: "38%",  bottom: "0%", right: "0%",  anim: "blob7", dur: "11s" },
  { color: "rgba(99,102,241,0.40)", size: "42%",  top: "60%",  left: "35%",  anim: "blob8", dur: "13s" },
];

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
    <div style={{ minHeight: "100vh", position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "32px 16px", overflow: "hidden", background: "#ffffff" }}>

      {/* Inject keyframes */}
      <style>{keyframes}</style>

      {/* Animated Holi blobs */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
        {blobs.map((b, i) => (
          <div key={i} style={{
            position: "absolute",
            width: b.size, height: b.size,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${b.color} 0%, transparent 70%)`,
            filter: "blur(48px)",
            animation: `${b.anim} ${b.dur} ease-in-out infinite`,
            ...(b.top !== undefined    ? { top: b.top }       : {}),
            ...(b.bottom !== undefined ? { bottom: b.bottom } : {}),
            ...(b.left !== undefined   ? { left: b.left }     : {}),
            ...(b.right !== undefined  ? { right: b.right }   : {}),
          }} />
        ))}
        {/* white frosted layer — keeps background bright/airy */}
        <div style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,0.52)" }} />
      </div>

      {/* Watermark */}
      <div style={{ position: "relative", zIndex: 10, marginBottom: 18, fontSize: 10, fontWeight: 900, letterSpacing: "0.3em", textTransform: "uppercase", color: "rgba(100,100,120,0.40)" }}>
        EzyReview
      </div>

      {/* Card */}
      <div style={{
        position: "relative", zIndex: 10,
        width: "100%", maxWidth: 360,
        borderRadius: 28,
        background: "rgba(255,255,255,0.82)",
        backdropFilter: "blur(32px)",
        WebkitBackdropFilter: "blur(32px)",
        border: "1px solid rgba(255,255,255,0.95)",
        boxShadow: "0 8px 48px rgba(0,0,0,0.10), 0 2px 8px rgba(0,0,0,0.06)",
        overflow: "hidden",
      }}>

        {/* Rainbow top strip */}
        <div style={{ height: 5, background: "linear-gradient(90deg,#ff69b4,#ff4500,#ffa500,#ffd700,#32cd32,#00bcd4,#6366f1,#9333ea,#ff69b4)" }} />

        {/* Header */}
        <div style={{ padding: "22px 22px 18px", textAlign: "center", borderBottom: "1px solid rgba(0,0,0,0.07)" }}>
          <div style={{
            width: 78, height: 78, borderRadius: 20, margin: "0 auto 14px",
            background: "linear-gradient(135deg, #ff69b4, #9333ea)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 6px 20px rgba(147,51,234,0.28)",
          }}>
            <span style={{ fontSize: 24, fontWeight: 900, color: "white" }}>SG</span>
          </div>
          <h1 style={{ fontSize: 19, fontWeight: 900, color: "#18181b", margin: "0 0 3px" }}>Spice Garden</h1>
          <p style={{ fontSize: 12, color: "rgba(0,0,0,0.38)", margin: "0 0 12px" }}>Mumbai, Maharashtra</p>
          <div style={{ display: "flex", gap: 5, justifyContent: "center" }}>
            {[1,2,3,4,5].map(s => <Star key={s} style={{ width: 19, height: 19, fill: "#fbbf24", stroke: "#f59e0b" }} />)}
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: "18px 18px 22px", display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Tone */}
          <div>
            <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(0,0,0,0.35)", marginBottom: 7 }}>Tone</p>
            <div style={{ display: "flex", gap: 7 }}>
              {(["short","friendly","detailed"] as const).map((t) => {
                const on = tone === t;
                return (
                  <button key={t} onClick={() => setTone(t)} style={{
                    flex: 1, padding: "8px 0", borderRadius: 12, fontSize: 11, fontWeight: 700,
                    textTransform: "capitalize", cursor: "pointer",
                    border: "none",
                    background: on ? "#18181b" : "rgba(0,0,0,0.06)",
                    color: on ? "#ffffff" : "rgba(0,0,0,0.45)",
                    transition: "all 0.15s",
                    boxShadow: on ? "0 2px 8px rgba(0,0,0,0.18)" : "none",
                  }}>{t}</button>
                );
              })}
            </div>
          </div>

          {/* Language */}
          <div>
            <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(0,0,0,0.35)", marginBottom: 7 }}>Language</p>
            <div style={{ display: "flex", gap: 7 }}>
              {(["EN","HI","GU"] as const).map((l) => {
                const on = language === l.toLowerCase();
                return (
                  <button key={l} onClick={() => setLanguage(l.toLowerCase() as any)} style={{
                    flex: 1, padding: "8px 0", borderRadius: 12, fontSize: 11, fontWeight: 700,
                    cursor: "pointer",
                    border: "none",
                    background: on ? "#18181b" : "rgba(0,0,0,0.06)",
                    color: on ? "#ffffff" : "rgba(0,0,0,0.45)",
                    transition: "all 0.15s",
                    boxShadow: on ? "0 2px 8px rgba(0,0,0,0.18)" : "none",
                  }}>{l}</button>
                );
              })}
            </div>
          </div>

          {/* Textarea */}
          <div>
            <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(0,0,0,0.35)", marginBottom: 7 }}>Your review</p>
            <div style={{ borderRadius: 14, padding: "12px 14px", background: "rgba(255,255,255,0.72)", border: "1.5px solid rgba(0,0,0,0.08)" }}>
              <textarea
                style={{ width: "100%", minHeight: 90, background: "transparent", resize: "none", outline: "none", fontSize: 13, lineHeight: 1.6, color: "#27272a", fontFamily: "inherit" }}
                value={reviewText} onChange={e => setReviewText(e.target.value)} />
            </div>
          </div>

          {/* Buttons */}
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            {/* Shimmer outline CTA — site palette */}
            <div onClick={handleCopy} style={{ position: "relative", borderRadius: 14, padding: 2, cursor: "pointer",
              background: "linear-gradient(90deg,#4f46e5,#7c3aed,#9333ea,#8b5cf6,#6366f1,#4f46e5)",
              backgroundSize: "300% 300%",
              animation: "shimmer-site 3s linear infinite",
              boxShadow: "0 4px 20px rgba(99,102,241,0.25)",
            }}>
              <div style={{
                borderRadius: 12, padding: "12px 0",
                background: "rgba(255,255,255,0.18)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                fontWeight: 700, fontSize: 14, color: "#18181b",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                letterSpacing: "0.01em",
              }}>
                {copied
                  ? <><Check style={{ width: 16, height: 16 }} /> Copied! Opening Google...</>
                  : <><Copy style={{ width: 16, height: 16 }} /> Copy &amp; Post to Google</>}
              </div>
            </div>
            <button onClick={() => {}} style={{
              width: "100%", padding: "10px 0", borderRadius: 14, fontWeight: 600, fontSize: 13,
              cursor: "pointer", border: "1.5px solid rgba(0,0,0,0.10)",
              background: "rgba(255,255,255,0.55)", color: "rgba(0,0,0,0.40)",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              transition: "all 0.15s",
            }}>
              <RefreshCw style={{ width: 14, height: 14 }} /> Regenerate
            </button>
          </div>
        </div>
      </div>

      <div style={{ position: "relative", zIndex: 10, marginTop: 18, fontSize: 10, fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(100,100,130,0.32)" }}>
        Powered by <span style={{ color: "rgba(147,51,234,0.50)", fontWeight: 900 }}>EzyReview</span>
      </div>
    </div>
  );
}
