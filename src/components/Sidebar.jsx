import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { getIncidents, subscribeToIncidents } from "../incidentStore";

const NAV_ITEMS = [
  { path: "/",              icon: "⬡",  label: "Home"            },
  { path: "/dashboard",     icon: "📡", label: "Dashboard"       },
  { path: "/emergency",     icon: "🚨", label: "Report Emergency" },
  { path: "/history",       icon: "📁", label: "Incident History" },
  { path: "/system-status", icon: "⚙️", label: "System Status"  },
];

export default function Sidebar() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [incidents, setIncidents] = useState(getIncidents());

  useEffect(() => {
    const unsub = subscribeToIncidents(setIncidents);
    return unsub;
  }, []);

  const activeCount   = incidents.filter(i => i.status !== "Resolved").length;
  const resolvedCount = incidents.filter(i => i.status === "Resolved").length;

  const handleLogout = () => {
    localStorage.removeItem("crisisAuth");
    navigate("/login");
  };

  const isActive = (path) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  const W = collapsed ? 64 : 220;

  return (
    <>
      <style>{`
        @keyframes sideBlip {
          0%,100% { opacity:1; transform:scale(1); }
          50%     { opacity:0.3; transform:scale(0.6); }
        }
        @keyframes sideFadeIn {
          from { opacity:0; transform:translateX(-6px); }
          to   { opacity:1; transform:translateX(0); }
        }
      `}</style>

      {/* Spacer so content doesn't hide under fixed sidebar */}
      <div style={{ width: W, flexShrink: 0, transition: "width 0.3s cubic-bezier(0.4,0,0.2,1)" }} />

      <aside style={{
        position: "fixed",
        top: 0, left: 0, bottom: 0,
        width: W,
        background: "rgba(4,11,24,0.92)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        borderRight: "1px solid rgba(99,179,237,0.1)",
        display: "flex",
        flexDirection: "column",
        zIndex: 200,
        transition: "width 0.3s cubic-bezier(0.4,0,0.2,1)",
        overflow: "hidden",
        boxShadow: "4px 0 40px rgba(0,0,0,0.45)",
      }}>

        {/* ── Logo ── */}
        <div style={{
          padding: collapsed ? "18px 0" : "18px 16px",
          borderBottom: "1px solid rgba(99,179,237,0.08)",
          display: "flex", alignItems: "center",
          justifyContent: collapsed ? "center" : "space-between",
          minHeight: 62,
        }}>
          <div
            style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}
            onClick={() => navigate("/")}
          >
            <div style={{
              width: 32, height: 32, borderRadius: 9, flexShrink: 0,
              background: "linear-gradient(135deg, rgba(99,179,237,0.3), rgba(147,51,234,0.22))",
              border: "1px solid rgba(99,179,237,0.4)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "0.95rem",
              boxShadow: "0 0 16px rgba(99,179,237,0.2)",
            }}>🛡️</div>
            {!collapsed && (
              <div style={{ animation: "sideFadeIn 0.22s ease both" }}>
                <div style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: "0.98rem", fontWeight: 800,
                  background: "linear-gradient(135deg, #fff 20%, #93c5fd 60%, #c4b5fd 90%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  whiteSpace: "nowrap",
                }}>Crisis AI</div>
                <div style={{
                  fontFamily: "'DM Mono', monospace", fontSize: "0.48rem",
                  letterSpacing: "0.09em", color: "rgba(147,197,253,0.35)",
                  whiteSpace: "nowrap",
                }}>CONTROL PLATFORM</div>
              </div>
            )}
          </div>
          {!collapsed && (
            <button
              onClick={() => setCollapsed(true)}
              title="Collapse"
              style={{
                background: "none", border: "none", cursor: "pointer",
                color: "rgba(180,210,255,0.25)", fontSize: "1rem", padding: "2px 4px",
                transition: "color 0.2s", flexShrink: 0, lineHeight: 1,
              }}
              onMouseEnter={e => e.currentTarget.style.color = "rgba(180,210,255,0.65)"}
              onMouseLeave={e => e.currentTarget.style.color = "rgba(180,210,255,0.25)"}
            >‹</button>
          )}
        </div>

        {collapsed && (
          <button
            onClick={() => setCollapsed(false)}
            title="Expand"
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: "rgba(180,210,255,0.3)", padding: "8px 0",
              fontSize: "1rem", lineHeight: 1,
              borderBottom: "1px solid rgba(99,179,237,0.06)",
            }}
          >›</button>
        )}

        {/* ── Nav ── */}
        <nav style={{
          flex: 1, padding: "10px 8px",
          display: "flex", flexDirection: "column", gap: 3,
          overflowY: "auto",
        }}>
          {NAV_ITEMS.map(({ path, icon, label }) => {
            const active = isActive(path);
            return (
              <button
                key={path}
                onClick={() => navigate(path)}
                title={collapsed ? label : undefined}
                style={{
                  display: "flex", alignItems: "center",
                  gap: 11,
                  padding: collapsed ? "11px 0" : "11px 13px",
                  justifyContent: collapsed ? "center" : "flex-start",
                  borderRadius: 10,
                  border: `1px solid ${active ? "rgba(99,179,237,0.35)" : "transparent"}`,
                  background: active
                    ? "linear-gradient(135deg, rgba(99,179,237,0.12), rgba(147,51,234,0.07))"
                    : "transparent",
                  color: active ? "rgba(147,197,253,0.95)" : "rgba(180,210,255,0.4)",
                  cursor: "pointer",
                  transition: "all 0.18s ease",
                  width: "100%",
                  boxShadow: active ? "0 0 14px rgba(99,179,237,0.09)" : "none",
                  position: "relative",
                  fontSize: "0.9rem",
                }}
                onMouseEnter={e => { if (!active) { e.currentTarget.style.background = "rgba(99,179,237,0.05)"; e.currentTarget.style.color = "rgba(180,210,255,0.65)"; } }}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(180,210,255,0.4)"; } }}
              >
                {active && (
                  <div style={{
                    position: "absolute", left: 0, top: "18%", bottom: "18%",
                    width: 3, borderRadius: "0 3px 3px 0",
                    background: "linear-gradient(to bottom, #63b3ed, #a78bfa)",
                    boxShadow: "0 0 10px rgba(99,179,237,0.55)",
                  }} />
                )}
                <span style={{ flexShrink: 0 }}>{icon}</span>
                {!collapsed && (
                  <span style={{
                    fontFamily: "'DM Mono', monospace",
                    fontSize: "0.7rem", letterSpacing: "0.05em",
                    whiteSpace: "nowrap",
                    animation: "sideFadeIn 0.2s ease both",
                  }}>{label}</span>
                )}

                {/* Badges */}
                {path === "/dashboard" && activeCount > 0 && !collapsed && (
                  <span style={{
                    marginLeft: "auto",
                    background: "rgba(248,113,113,0.18)", border: "1px solid rgba(248,113,113,0.32)",
                    color: "#f87171",
                    fontFamily: "'DM Mono', monospace", fontSize: "0.52rem", letterSpacing: "0.07em",
                    borderRadius: 20, padding: "1px 7px",
                  }}>{activeCount}</span>
                )}
                {path === "/history" && resolvedCount > 0 && !collapsed && (
                  <span style={{
                    marginLeft: "auto",
                    background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.25)",
                    color: "#34d399",
                    fontFamily: "'DM Mono', monospace", fontSize: "0.52rem", letterSpacing: "0.07em",
                    borderRadius: 20, padding: "1px 7px",
                  }}>{resolvedCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* ── User + Logout ── */}
        <div style={{
          padding: collapsed ? "12px 8px" : "12px 12px",
          borderTop: "1px solid rgba(99,179,237,0.08)",
          display: "flex", flexDirection: "column", gap: 8,
        }}>
          {!collapsed && (
            <div style={{
              display: "flex", alignItems: "center", gap: 9,
              padding: "8px 10px",
              background: "rgba(99,179,237,0.05)",
              border: "1px solid rgba(99,179,237,0.1)",
              borderRadius: 9,
              animation: "sideFadeIn 0.2s ease both",
            }}>
              <div style={{
                width: 26, height: 26, borderRadius: "50%",
                background: "linear-gradient(135deg, rgba(99,179,237,0.3), rgba(147,51,234,0.2))",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "0.78rem", flexShrink: 0,
              }}>👤</div>
              <div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.72rem", color: "rgba(220,235,255,0.72)", fontWeight: 600 }}>Manager</div>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.52rem", color: "rgba(180,210,255,0.28)", letterSpacing: "0.07em" }}>OPERATOR · LVL 3</div>
              </div>
              <span style={{
                marginLeft: "auto",
                width: 7, height: 7, borderRadius: "50%",
                background: "#34d399", boxShadow: "0 0 6px #34d399",
                display: "inline-block",
                animation: "sideBlip 2s ease-in-out infinite",
              }} />
            </div>
          )}

          <button
            onClick={handleLogout}
            title={collapsed ? "Logout" : undefined}
            style={{
              display: "flex", alignItems: "center",
              justifyContent: collapsed ? "center" : "flex-start",
              gap: 9,
              padding: collapsed ? "10px 0" : "9px 12px",
              width: "100%",
              background: "transparent",
              border: "1px solid rgba(248,113,113,0.15)",
              borderRadius: 9,
              color: "rgba(248,113,113,0.48)",
              cursor: "pointer",
              fontFamily: "'DM Mono', monospace",
              fontSize: "0.67rem", letterSpacing: "0.08em",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(248,113,113,0.09)"; e.currentTarget.style.borderColor = "rgba(248,113,113,0.38)"; e.currentTarget.style.color = "rgba(252,165,165,0.82)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "rgba(248,113,113,0.15)"; e.currentTarget.style.color = "rgba(248,113,113,0.48)"; }}
          >
            <span>⏻</span>
            {!collapsed && <span style={{ animation: "sideFadeIn 0.2s ease both" }}>LOGOUT</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
