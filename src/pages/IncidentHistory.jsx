import { useState, useEffect } from "react";
import { getIncidents, subscribeToIncidents } from "../incidentStore";

const PRIORITY_CONFIG = {
  high:   { color: "#f87171", bg: "rgba(248,113,113,0.1)",  label: "HIGH" },
  medium: { color: "#fbbf24", bg: "rgba(251,191,36,0.1)",   label: "MED"  },
  low:    { color: "#34d399", bg: "rgba(52,211,153,0.1)",   label: "LOW"  },
};

function formatDateTime(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function IncidentHistory() {
  const [incidents, setIncidents] = useState(getIncidents());
  const [filter, setFilter] = useState("all"); // all | fire | medical | security

  useEffect(() => {
    const unsub = subscribeToIncidents(setIncidents);
    return unsub;
  }, []);

  const resolved = incidents.filter(i => i.status === "Resolved");

  const filtered = filter === "all"
    ? resolved
    : resolved.filter(i => (i.type || "").toLowerCase().includes(filter));

  const types = [...new Set(resolved.map(i => (i.type || "Unknown").split(" ")[0].toLowerCase()))].slice(0, 5);

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;700&family=Space+Grotesk:wght@700;800&display=swap"
        rel="stylesheet"
      />
      <div style={{
        minHeight: "100vh",
        padding: "28px 32px 48px",
        background: "#020912",
        position: "relative",
      }}>
        {/* Header */}
        <div style={{ animation: "fadeUp 0.42s ease both", marginBottom: 28 }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: "rgba(52,211,153,0.07)", border: "1px solid rgba(52,211,153,0.2)",
            borderRadius: 100, padding: "4px 14px", marginBottom: 12,
            fontFamily: "'DM Mono', monospace", fontSize: "0.62rem",
            letterSpacing: "0.12em", color: "rgba(110,231,183,0.8)",
          }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#34d399", boxShadow: "0 0 5px #34d399", display: "inline-block" }} />
            INCIDENT ARCHIVE
          </div>
          <h1 style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: "clamp(1.5rem,3.5vw,2rem)", fontWeight: 800, margin: 0,
            background: "linear-gradient(135deg, #fff 20%, #93c5fd 55%, #c4b5fd 88%)",
            backgroundSize: "200% auto", WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent", animation: "shimmer 4s linear infinite",
          }}>Incident History</h1>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.82rem", color: "rgba(180,210,255,0.4)", marginTop: 6 }}>
            {resolved.length} resolved incident{resolved.length !== 1 ? "s" : ""} on record
          </p>
        </div>

        {/* Filter chips */}
        {resolved.length > 0 && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 22 }}>
            {["all", ...types].map((t) => {
              const active = filter === t;
              return (
                <button
                  key={t}
                  onClick={() => setFilter(t)}
                  style={{
                    padding: "5px 14px",
                    borderRadius: 20,
                    border: `1px solid ${active ? "rgba(99,179,237,0.5)" : "rgba(99,179,237,0.15)"}`,
                    background: active ? "rgba(99,179,237,0.12)" : "transparent",
                    color: active ? "rgba(147,197,253,0.9)" : "rgba(180,210,255,0.38)",
                    fontFamily: "'DM Mono', monospace",
                    fontSize: "0.63rem", letterSpacing: "0.08em",
                    cursor: "pointer", transition: "all 0.2s ease",
                    textTransform: "uppercase",
                  }}
                >{t === "all" ? "All" : t}</button>
              );
            })}
          </div>
        )}

        {/* Incident list */}
        {filtered.length === 0 ? (
          <div style={{
            textAlign: "center", padding: "64px 32px",
            background: "rgba(8,18,42,0.6)",
            border: "1px solid rgba(99,179,237,0.1)",
            borderRadius: 18, backdropFilter: "blur(20px)",
          }}>
            <div style={{ fontSize: "2.5rem", marginBottom: 16 }}>📭</div>
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "1rem", fontWeight: 700, color: "rgba(180,210,255,0.5)", marginBottom: 8 }}>
              No resolved incidents yet
            </div>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.64rem", letterSpacing: "0.1em", color: "rgba(180,210,255,0.25)" }}>
              SYSTEM MONITORING · ALL CLEAR
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {filtered.map((incident, idx) => {
              const priority = (incident.priority || "medium").toLowerCase();
              const pc = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.medium;
              return (
                <div
                  key={incident.id}
                  style={{
                    animation: `fadeUp 0.4s ease ${idx * 0.05}s both`,
                    background: "rgba(8,18,42,0.7)",
                    border: "1px solid rgba(52,211,153,0.14)",
                    borderRadius: 14,
                    backdropFilter: "blur(20px)",
                    padding: "18px 22px",
                    display: "flex", alignItems: "center", gap: 20,
                    boxShadow: "0 4px 24px rgba(0,0,0,0.25)",
                    position: "relative", overflow: "hidden",
                  }}
                >
                  {/* Left resolved strip */}
                  <div style={{
                    position: "absolute", left: 0, top: 0, bottom: 0, width: 3,
                    background: "linear-gradient(to bottom, #34d399, transparent)",
                    borderRadius: "14px 0 0 14px",
                  }} />

                  {/* Index */}
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.65rem", color: "rgba(180,210,255,0.25)", minWidth: 28, paddingLeft: 6 }}>
                    #{String(incident.id).padStart(3, "0")}
                  </div>

                  {/* Type */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "0.95rem", fontWeight: 700, color: "rgba(220,235,255,0.88)", marginBottom: 4 }}>
                      {incident.type || "Unknown Incident"}
                    </div>
                    <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.62rem", color: "rgba(180,210,255,0.35)", letterSpacing: "0.06em" }}>
                      {formatDateTime(incident.timestamp)}
                    </div>
                  </div>

                  {/* Priority badge */}
                  <span style={{
                    fontFamily: "'DM Mono', monospace", fontSize: "0.6rem", letterSpacing: "0.08em",
                    color: pc.color, background: pc.bg,
                    border: `1px solid ${pc.color}44`,
                    borderRadius: 6, padding: "3px 10px",
                  }}>{pc.label}</span>

                  {/* Resolved badge */}
                  <span style={{
                    display: "inline-flex", alignItems: "center", gap: 5,
                    fontFamily: "'DM Mono', monospace", fontSize: "0.6rem", letterSpacing: "0.08em",
                    color: "#34d399",
                    background: "rgba(52,211,153,0.1)",
                    border: "1px solid rgba(52,211,153,0.3)",
                    borderRadius: 6, padding: "3px 10px",
                  }}>
                    <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#34d399", display: "inline-block" }} />
                    RESOLVED
                  </span>

                  {/* Actions count */}
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.58rem", color: "rgba(180,210,255,0.28)", textAlign: "right", flexShrink: 0 }}>
                    {Array.isArray(incident.actions) ? incident.actions.length : 0} STEPS
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
