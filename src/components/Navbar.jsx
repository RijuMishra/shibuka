import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [logoutHover, setLogoutHover] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("crisisAuth");
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  const navLink = (path, label, icon) => (
    <button
      onClick={() => navigate(path)}
      style={{
        background: "none",
        border: isActive(path) ? "1px solid rgba(99,179,237,0.35)" : "1px solid transparent",
        borderRadius: 8,
        padding: "7px 14px",
        color: isActive(path) ? "rgba(147,197,253,0.95)" : "rgba(180,210,255,0.45)",
        fontFamily: "'DM Mono', monospace",
        fontSize: "0.68rem",
        letterSpacing: "0.08em",
        cursor: "pointer",
        transition: "all 0.2s ease",
        display: "flex", alignItems: "center", gap: 6,
        background: isActive(path) ? "rgba(99,179,237,0.08)" : "transparent",
        boxShadow: isActive(path) ? "0 0 12px rgba(99,179,237,0.12)" : "none",
      }}
      onMouseEnter={(e) => {
        if (!isActive(path)) {
          e.currentTarget.style.color = "rgba(147,197,253,0.75)";
          e.currentTarget.style.borderColor = "rgba(99,179,237,0.2)";
        }
      }}
      onMouseLeave={(e) => {
        if (!isActive(path)) {
          e.currentTarget.style.color = "rgba(180,210,255,0.45)";
          e.currentTarget.style.borderColor = "transparent";
        }
      }}
    >
      <span>{icon}</span>
      {label}
    </button>
  );

  return (
    <>
      <style>{`
        @keyframes navBlip {
          0%,100% { opacity:1; transform:scale(1); }
          50%     { opacity:0.35; transform:scale(0.65); }
        }
      `}</style>
      <nav style={{
        position: "fixed",
        top: 0, left: 0, right: 0,
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 32px",
        height: 60,
        background: "rgba(5,13,28,0.7)",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        borderBottom: "1px solid rgba(99,179,237,0.1)",
        boxShadow: "0 1px 40px rgba(0,0,0,0.3)",
      }}>
        {/* Logo */}
        <div
          onClick={() => navigate("/")}
          style={{
            display: "flex", alignItems: "center", gap: 10,
            cursor: "pointer",
          }}
        >
          <div style={{
            width: 30, height: 30,
            borderRadius: 8,
            background: "linear-gradient(135deg, rgba(99,179,237,0.25), rgba(147,51,234,0.18))",
            border: "1px solid rgba(99,179,237,0.35)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "0.9rem",
            boxShadow: "0 0 12px rgba(99,179,237,0.2)",
          }}>🛡️</div>
          <div>
            <span style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: "1rem", fontWeight: 800,
              background: "linear-gradient(135deg, #fff 20%, #93c5fd 60%, #c4b5fd 90%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              letterSpacing: "0.02em",
            }}>Crisis AI</span>
          </div>
          {/* Live indicator */}
          <div style={{
            display: "flex", alignItems: "center", gap: 5,
            marginLeft: 4,
            fontFamily: "'DM Mono', monospace",
            fontSize: "0.58rem", letterSpacing: "0.1em",
            color: "rgba(52,211,153,0.7)",
          }}>
            <span style={{
              width: 6, height: 6, borderRadius: "50%",
              background: "#34d399", boxShadow: "0 0 6px #34d399",
              display: "inline-block",
              animation: "navBlip 1.8s ease-in-out infinite",
            }} />
            LIVE
          </div>
        </div>

        {/* Nav Links */}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {navLink("/", "HOME", "⬡")}
          {navLink("/emergency", "EMERGENCY", "🚨")}
          {navLink("/dashboard", "DASHBOARD", "📡")}

          {/* Divider */}
          <div style={{ width: 1, height: 20, background: "rgba(99,179,237,0.15)", margin: "0 6px" }} />

          {/* Logout */}
          <button
            onClick={handleLogout}
            onMouseEnter={() => setLogoutHover(true)}
            onMouseLeave={() => setLogoutHover(false)}
            style={{
              background: logoutHover ? "rgba(248,113,113,0.12)" : "transparent",
              border: `1px solid ${logoutHover ? "rgba(248,113,113,0.4)" : "rgba(248,113,113,0.18)"}`,
              borderRadius: 8,
              padding: "7px 14px",
              color: logoutHover ? "rgba(252,165,165,0.9)" : "rgba(248,113,113,0.55)",
              fontFamily: "'DM Mono', monospace",
              fontSize: "0.68rem",
              letterSpacing: "0.08em",
              cursor: "pointer",
              transition: "all 0.2s ease",
              display: "flex", alignItems: "center", gap: 6,
            }}
          >
            <span>⏻</span> LOGOUT
          </button>
        </div>
      </nav>
    </>
  );
}
