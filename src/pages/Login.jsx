import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailFocused, setEmailFocused] = useState(false);
  const [passFocused, setPassFocused] = useState(false);
  const [btnHover, setBtnHover] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    setTimeout(() => {
      localStorage.setItem("crisisAuth", "1");
      navigate("/");
    }, 900);
  };

  const inputBase = (focused) => ({
    width: "100%",
    boxSizing: "border-box",
    background: "rgba(4, 12, 28, 0.8)",
    border: `1px solid ${focused ? "rgba(99,179,237,0.55)" : "rgba(99,179,237,0.18)"}`,
    borderRadius: 10,
    padding: "13px 16px",
    color: "rgba(220,235,255,0.92)",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "0.9rem",
    outline: "none",
    transition: "border-color 0.25s ease, box-shadow 0.25s ease",
    boxShadow: focused
      ? "0 0 0 3px rgba(99,179,237,0.1), 0 0 18px rgba(99,179,237,0.08)"
      : "none",
    caretColor: "#63b3ed",
  });

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;700&family=Space+Grotesk:wght@700;800&display=swap"
        rel="stylesheet"
      />
      <style>{`
        @keyframes loginFadeUp {
          from { opacity: 0; transform: translateY(28px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes loginBlob1 {
          0%,100% { transform: translate(0,0) scale(1); }
          50%     { transform: translate(30px, -20px) scale(1.08); }
        }
        @keyframes loginBlob2 {
          0%,100% { transform: translate(0,0) scale(1); }
          50%     { transform: translate(-25px, 25px) scale(1.05); }
        }
        @keyframes loginSpin {
          to { transform: rotate(360deg); }
        }
        @keyframes loginBorderGlow {
          0%,100% { border-color: rgba(99,179,237,0.25); }
          50%     { border-color: rgba(99,179,237,0.55); }
        }
        input:-webkit-autofill,
        input:-webkit-autofill:focus {
          -webkit-box-shadow: 0 0 0 1000px rgba(4,12,28,0.98) inset !important;
          -webkit-text-fill-color: rgba(220,235,255,0.92) !important;
          transition: background-color 5000s ease-in-out 0s;
        }
        ::placeholder { color: rgba(147,197,253,0.22); }
      `}</style>

      <div
        style={{
          minHeight: "100vh",
          background: "radial-gradient(ellipse at 30% 40%, #0a1628 0%, #050d1a 50%, #020912 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
          padding: "24px",
        }}
      >
        {/* Animated ambient blobs */}
        <div style={{
          position: "fixed", top: "5%", left: "10%",
          width: 560, height: 560, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(63,94,251,0.09) 0%, transparent 68%)",
          pointerEvents: "none", animation: "loginBlob1 12s ease-in-out infinite",
        }} />
        <div style={{
          position: "fixed", bottom: "5%", right: "8%",
          width: 440, height: 440, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(147,51,234,0.09) 0%, transparent 68%)",
          pointerEvents: "none", animation: "loginBlob2 14s ease-in-out infinite",
        }} />

        {/* Glass card */}
        <div style={{
          animation: "loginFadeUp 0.6s ease both",
          width: "100%",
          maxWidth: 420,
          background: "rgba(8,18,42,0.78)",
          border: "1px solid rgba(99,179,237,0.18)",
          borderRadius: 24,
          backdropFilter: "blur(32px)",
          WebkitBackdropFilter: "blur(32px)",
          padding: "44px 40px 40px",
          boxShadow: "0 0 0 1px rgba(99,179,237,0.07), 0 32px 80px rgba(0,0,0,0.55), 0 0 60px rgba(63,94,251,0.07)",
          animation: "loginFadeUp 0.6s ease both, loginBorderGlow 4s ease-in-out infinite",
        }}>
          {/* Logo mark */}
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{
              display: "inline-flex", alignItems: "center", justifyContent: "center",
              width: 52, height: 52, borderRadius: 14,
              background: "linear-gradient(135deg, rgba(99,179,237,0.2), rgba(147,51,234,0.15))",
              border: "1px solid rgba(99,179,237,0.3)",
              boxShadow: "0 0 24px rgba(99,179,237,0.15)",
              marginBottom: 16,
            }}>
              <span style={{ fontSize: "1.6rem" }}>🛡️</span>
            </div>
            <div style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: "1.5rem", fontWeight: 800,
              background: "linear-gradient(135deg, #fff 20%, #93c5fd 55%, #c4b5fd 88%)",
              backgroundSize: "200% auto",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              animation: "shimmer 4s linear infinite",
              marginBottom: 6,
            }}>Crisis AI</div>
            <div style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: "0.65rem", letterSpacing: "0.12em",
              color: "rgba(147,197,253,0.45)",
            }}>EMERGENCY CONTROL PLATFORM</div>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Email */}
            <div>
              <label style={{
                display: "block", marginBottom: 6,
                fontFamily: "'DM Mono', monospace", fontSize: "0.63rem",
                letterSpacing: "0.1em", color: "rgba(147,197,253,0.5)",
              }}>OPERATOR ID</label>
              <input
                type="email"
                placeholder="operator@crisis.ai"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
                required
                style={inputBase(emailFocused)}
              />
            </div>

            {/* Password */}
            <div>
              <label style={{
                display: "block", marginBottom: 6,
                fontFamily: "'DM Mono', monospace", fontSize: "0.63rem",
                letterSpacing: "0.1em", color: "rgba(147,197,253,0.5)",
              }}>ACCESS CODE</label>
              <input
                type="password"
                placeholder="••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setPassFocused(true)}
                onBlur={() => setPassFocused(false)}
                required
                style={inputBase(passFocused)}
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              onMouseEnter={() => setBtnHover(true)}
              onMouseLeave={() => setBtnHover(false)}
              style={{
                marginTop: 8,
                width: "100%",
                padding: "14px",
                border: `1px solid ${loading ? "rgba(147,51,234,0.45)" : btnHover ? "rgba(99,179,237,0.65)" : "rgba(99,179,237,0.32)"}`,
                borderRadius: 11,
                background: loading
                  ? "linear-gradient(135deg, rgba(147,51,234,0.2), rgba(99,179,237,0.12))"
                  : btnHover
                    ? "linear-gradient(135deg, rgba(99,179,237,0.25), rgba(147,51,234,0.18))"
                    : "linear-gradient(135deg, rgba(99,179,237,0.14), rgba(147,51,234,0.1))",
                color: "#e0f0ff",
                fontFamily: "'DM Mono', monospace",
                fontSize: "0.82rem",
                letterSpacing: "0.12em",
                cursor: loading ? "not-allowed" : "pointer",
                transition: "all 0.25s ease",
                transform: !loading && btnHover ? "scale(1.02)" : "scale(1)",
                boxShadow: btnHover && !loading ? "0 0 24px rgba(99,179,237,0.25)" : "none",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
              }}
            >
              {loading ? (
                <>
                  <span style={{
                    width: 14, height: 14,
                    border: "2px solid rgba(196,181,253,0.2)",
                    borderTopColor: "#c4b5fd",
                    borderRadius: "50%",
                    animation: "loginSpin 0.7s linear infinite",
                    display: "inline-block",
                  }} />
                  AUTHENTICATING…
                </>
              ) : (
                <>ENTER SYSTEM →</>
              )}
            </button>
          </form>

          {/* Footer note */}
          <div style={{
            marginTop: 24, textAlign: "center",
            fontFamily: "'DM Mono', monospace",
            fontSize: "0.6rem", letterSpacing: "0.08em",
            color: "rgba(180,210,255,0.18)",
          }}>
            ENCRYPTED · HOTEL-AI v2.4 · CRISIS RESPONSE SYSTEM
          </div>
        </div>
      </div>
    </>
  );
}
