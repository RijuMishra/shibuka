import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { analyzeEmergency } from "../services/gemini";
import { addIncident } from "../incidentStore";

const QUICK_TYPES = [
  { label: "🔥 Fire",     value: "Fire emergency in the building. Smoke detected near lobby area." },
  { label: "🏥 Medical",  value: "Guest requires urgent medical attention. Possible cardiac event, unresponsive." },
  { label: "🛡️ Security", value: "Security threat reported. Unauthorized individual on premises, causing disturbance." },
];

function getHint(text) {
  const t = text.toLowerCase();
  if (t.includes("fire") || t.includes("smoke") || t.includes("flame")) return "🔥 Possible FIRE emergency detected";
  if (t.includes("medical") || t.includes("cardiac") || t.includes("unresponsi") || t.includes("collapse")) return "🏥 Possible MEDICAL emergency detected";
  if (t.includes("security") || t.includes("threat") || t.includes("intruder") || t.includes("theft")) return "🛡️ Possible SECURITY incident detected";
  if (t.includes("flood") || t.includes("water") || t.includes("leak")) return "💧 Possible MAINTENANCE emergency detected";
  if (text.length > 15) return "🤖 AI detecting emergency type…";
  return null;
}

export default function Emergency() {
  const [text,      setText]      = useState("");
  const [loading,   setLoading]   = useState(false);
  const [focused,   setFocused]   = useState(false);
  const [btnHover,  setBtnHover]  = useState(false);
  const [notif,     setNotif]     = useState(null);
  const navigate = useNavigate();

  const hint = getHint(text);

  const handleSubmit = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const result = await analyzeEmergency(text);
      console.log("AI RESULT:", result);
      addIncident(result);
      // Flash notification
      setNotif(`✅ Incident classified as ${result.type || "Unknown"}`);
      setTimeout(() => setNotif(null), 3500);
      navigate("/dashboard", { state: { result } });
    } catch (error) {
      console.error(error);
      alert("Error analyzing emergency");
    } finally {
      setLoading(false);
    }
  };

  const charCount = text.length;

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;700&family=Space+Grotesk:wght@700;800&display=swap"
        rel="stylesheet"
      />
      <style>{`
        @keyframes glowPulse {
          0%,100% { box-shadow: 0 0 18px rgba(99,179,237,0.28), 0 0 40px rgba(99,179,237,0.09); }
          50%     { box-shadow: 0 0 32px rgba(99,179,237,0.55), 0 0 70px rgba(147,51,234,0.2); }
        }
        @keyframes scanline {
          0%   { transform: translateY(-100%); }
          100% { transform: translateY(400%); }
        }
        @keyframes progressBar {
          0%   { width: 0%; }
          60%  { width: 78%; }
          100% { width: 93%; }
        }
        @keyframes dotBounce {
          0%,80%,100% { transform: translateY(0); opacity: 0.4; }
          40%         { transform: translateY(-5px); opacity: 1; }
        }
        @keyframes notifSlide {
          from { opacity:0; transform:translateY(-14px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes hintFade {
          from { opacity:0; transform:translateY(4px); }
          to   { opacity:1; transform:translateY(0); }
        }
        textarea::placeholder { color: rgba(147,197,253,0.2); }
        textarea::-webkit-scrollbar { width: 4px; }
        textarea::-webkit-scrollbar-track { background: transparent; }
        textarea::-webkit-scrollbar-thumb { background: rgba(99,179,237,0.2); border-radius: 4px; }
      `}</style>

      {/* Toast notification */}
      {notif && (
        <div style={{
          position: "fixed", top: 20, right: 24, zIndex: 999,
          background: "rgba(8,24,48,0.95)",
          border: "1px solid rgba(52,211,153,0.4)",
          borderRadius: 10, padding: "12px 20px",
          fontFamily: "'DM Mono', monospace", fontSize: "0.72rem",
          color: "#34d399", letterSpacing: "0.07em",
          boxShadow: "0 0 24px rgba(52,211,153,0.15)",
          animation: "notifSlide 0.3s ease both",
        }}>{notif}</div>
      )}

      <div style={{
        minHeight: "100vh",
        background: "radial-gradient(ellipse at 25% 35%, #0a1628 0%, #050d1a 55%, #020912 100%)",
        backgroundColor: "#020912",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: "32px 24px",
        position: "relative", overflow: "hidden",
      }}>
        {/* Blobs */}
        <div style={{ position: "fixed", top: "15%", left: "8%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(63,94,251,0.07) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "fixed", bottom: "10%", right: "6%", width: 360, height: 360, borderRadius: "50%", background: "radial-gradient(circle, rgba(147,51,234,0.07) 0%, transparent 70%)", pointerEvents: "none" }} />

        {/* Main card */}
        <div style={{
          animation: "fadeUp 0.5s ease both",
          width: "100%", maxWidth: 600,
          background: "rgba(8,18,40,0.8)",
          border: `1px solid ${focused ? "rgba(99,179,237,0.48)" : "rgba(99,179,237,0.15)"}`,
          borderRadius: 22,
          backdropFilter: "blur(30px)",
          WebkitBackdropFilter: "blur(30px)",
          padding: "38px 36px 34px",
          boxShadow: focused
            ? "0 0 0 1px rgba(99,179,237,0.1), 0 28px 70px rgba(0,0,0,0.55), 0 0 44px rgba(99,179,237,0.07)"
            : "0 28px 70px rgba(0,0,0,0.5)",
          transition: "border-color 0.3s ease, box-shadow 0.3s ease",
          position: "relative", overflow: "hidden",
        }}>

          {/* Scanline during load */}
          {loading && (
            <div style={{ position: "absolute", inset: 0, zIndex: 1, pointerEvents: "none", overflow: "hidden", borderRadius: 22 }}>
              <div style={{ position: "absolute", left: 0, right: 0, height: "30%", background: "linear-gradient(to bottom, transparent, rgba(99,179,237,0.04), transparent)", animation: "scanline 2s linear infinite" }} />
            </div>
          )}

          {/* Header */}
          <div style={{ marginBottom: 24, position: "relative", zIndex: 2 }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.22)",
              borderRadius: 100, padding: "4px 14px", marginBottom: 16,
              fontFamily: "'DM Mono', monospace", fontSize: "0.62rem", letterSpacing: "0.12em",
              color: "rgba(252,165,165,0.82)",
            }}>
              <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#f87171", boxShadow: "0 0 6px #f87171", display: "inline-block", animation: "blip 1.4s ease-in-out infinite" }} />
              EMERGENCY REPORT
            </div>
            <h1 style={{
              fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(1.4rem,4vw,2rem)",
              fontWeight: 800, margin: 0, lineHeight: 1.12,
              background: "linear-gradient(135deg, #fff 20%, #93c5fd 60%, #c4b5fd 90%)",
              backgroundSize: "200% auto", WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent", animation: "shimmer 4s linear infinite",
            }}>Describe the Incident</h1>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.8rem", color: "rgba(180,210,255,0.4)", margin: "8px 0 0", lineHeight: 1.6 }}>
              Provide details. AI will classify, prioritize, and generate response actions instantly.
            </p>
          </div>

          {/* Quick-select buttons */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18, position: "relative", zIndex: 2 }}>
            {QUICK_TYPES.map(({ label, value }) => (
              <button
                key={label}
                onClick={() => setText(value)}
                disabled={loading}
                style={{
                  padding: "7px 14px",
                  borderRadius: 8,
                  border: text === value ? "1px solid rgba(99,179,237,0.55)" : "1px solid rgba(99,179,237,0.18)",
                  background: text === value ? "rgba(99,179,237,0.14)" : "rgba(99,179,237,0.05)",
                  color: text === value ? "rgba(147,197,253,0.95)" : "rgba(180,210,255,0.48)",
                  fontFamily: "'DM Mono', monospace", fontSize: "0.63rem", letterSpacing: "0.06em",
                  cursor: "pointer", transition: "all 0.2s ease",
                }}
                onMouseEnter={e => { if (text !== value) { e.currentTarget.style.borderColor = "rgba(99,179,237,0.38)"; e.currentTarget.style.color = "rgba(180,210,255,0.72)"; } }}
                onMouseLeave={e => { if (text !== value) { e.currentTarget.style.borderColor = "rgba(99,179,237,0.18)"; e.currentTarget.style.color = "rgba(180,210,255,0.48)"; } }}
              >{label}</button>
            ))}
          </div>

          {/* Hint text */}
          <div style={{ minHeight: 24, marginBottom: 6, position: "relative", zIndex: 2 }}>
            {hint && (
              <div style={{
                animation: "hintFade 0.25s ease both",
                fontFamily: "'DM Mono', monospace", fontSize: "0.63rem",
                letterSpacing: "0.08em", color: "rgba(147,197,253,0.55)",
                display: "flex", alignItems: "center", gap: 6,
              }}>
                <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#63b3ed", display: "inline-block", animation: "blip 1s ease-in-out infinite" }} />
                {hint}
              </div>
            )}
          </div>

          {/* Textarea */}
          <div style={{ position: "relative", zIndex: 2, marginBottom: 8 }}>
            {focused && (
              <div style={{
                position: "absolute", inset: -2, borderRadius: 14,
                boxShadow: "0 0 0 1.5px rgba(99,179,237,0.4), 0 0 26px rgba(99,179,237,0.09)",
                pointerEvents: "none", zIndex: 1,
              }} />
            )}
            <textarea
              placeholder="e.g. Guest in Room 412 is unresponsive. Housekeeper found them on the floor. Possible cardiac event."
              value={text}
              onChange={e => setText(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              rows={6}
              disabled={loading}
              style={{
                width: "100%", boxSizing: "border-box",
                background: "rgba(4,12,28,0.75)",
                border: `1px solid ${focused ? "rgba(99,179,237,0.4)" : "rgba(99,179,237,0.14)"}`,
                borderRadius: 13, padding: "16px 18px",
                color: "rgba(220,235,255,0.9)",
                fontFamily: "'DM Sans', sans-serif", fontSize: "0.9rem", lineHeight: 1.7,
                resize: "vertical", outline: "none",
                transition: "border-color 0.25s ease",
                caretColor: "#63b3ed",
                position: "relative", zIndex: 2,
                opacity: loading ? 0.5 : 1,
              }}
            />
          </div>

          {/* Char count */}
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 20, zIndex: 2, position: "relative" }}>
            <span style={{
              fontFamily: "'DM Mono', monospace", fontSize: "0.61rem",
              color: charCount > 0 ? "rgba(99,179,237,0.45)" : "rgba(180,210,255,0.18)",
              letterSpacing: "0.05em", transition: "color 0.2s ease",
            }}>{charCount} chars</span>
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={loading || !text.trim()}
            onMouseEnter={() => setBtnHover(true)}
            onMouseLeave={() => setBtnHover(false)}
            style={{
              width: "100%", padding: "14px 24px",
              border: `1px solid ${loading ? "rgba(147,51,234,0.55)" : btnHover ? "rgba(99,179,237,0.65)" : "rgba(99,179,237,0.3)"}`,
              borderRadius: 12,
              background: loading
                ? "linear-gradient(135deg, rgba(147,51,234,0.22), rgba(99,179,237,0.14))"
                : btnHover
                  ? "linear-gradient(135deg, rgba(99,179,237,0.24), rgba(147,51,234,0.18))"
                  : "linear-gradient(135deg, rgba(99,179,237,0.12), rgba(147,51,234,0.08))",
              color: loading ? "rgba(196,181,253,0.95)" : "#e0f0ff",
              fontFamily: "'DM Mono', monospace", fontSize: "0.82rem", letterSpacing: "0.1em",
              cursor: loading || !text.trim() ? "not-allowed" : "pointer",
              transition: "all 0.25s ease",
              animation: loading ? "glowPulse 1.8s ease-in-out infinite" : "none",
              transform: !loading && btnHover && text.trim() ? "scale(1.016)" : "scale(1)",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
              position: "relative", zIndex: 2, overflow: "hidden",
              opacity: !text.trim() && !loading ? 0.5 : 1,
            }}
          >
            {loading && (
              <span style={{
                position: "absolute", bottom: 0, left: 0, height: 2,
                background: "linear-gradient(90deg, #63b3ed, #c4b5fd)",
                borderRadius: "0 0 12px 12px",
                animation: "progressBar 3.5s ease-out forwards",
                pointerEvents: "none",
              }} />
            )}

            {loading ? (
              <>
                <span style={{
                  width: 14, height: 14,
                  border: "2px solid rgba(196,181,253,0.2)", borderTopColor: "#c4b5fd",
                  borderRightColor: "rgba(99,179,237,0.6)",
                  borderRadius: "50%", display: "inline-block",
                  animation: "spin 0.7s linear infinite", flexShrink: 0,
                }} />
                ANALYZING…
                <span style={{ display: "inline-flex", gap: 3 }}>
                  {[0, 1, 2].map(i => (
                    <span key={i} style={{
                      width: 4, height: 4, borderRadius: "50%",
                      background: "rgba(196,181,253,0.8)", display: "inline-block",
                      animation: `dotBounce 1.1s ease-in-out ${i * 0.18}s infinite`,
                    }} />
                  ))}
                </span>
              </>
            ) : (
              <>
                <span>SUBMIT TO AI SYSTEM</span>
                <span style={{
                  transition: "transform 0.25s ease",
                  transform: btnHover ? "translateX(5px)" : "translateX(0)",
                  display: "inline-block",
                }}>→</span>
              </>
            )}
          </button>

          {/* Status line */}
          <div style={{ marginTop: 14, minHeight: 26, position: "relative", zIndex: 2, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {loading ? (
              <p style={{
                margin: 0, animation: "fadeIn 0.35s ease both",
                fontFamily: "'DM Mono', monospace", fontSize: "0.65rem",
                letterSpacing: "0.08em", color: "rgba(147,197,253,0.58)",
                display: "flex", alignItems: "center", gap: 7,
              }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#a78bfa", boxShadow: "0 0 6px #a78bfa", display: "inline-block", animation: "blip 1s ease-in-out infinite" }} />
                AI is classifying the emergency in real-time…
              </p>
            ) : (
              <p style={{ margin: 0, fontFamily: "'DM Mono', monospace", fontSize: "0.6rem", letterSpacing: "0.08em", color: "rgba(180,210,255,0.18)" }}>
                DATA PROCESSED IN REAL-TIME · END-TO-END ENCRYPTED
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
