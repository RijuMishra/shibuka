import { useState, useEffect } from "react";
import { getIncidents, subscribeToIncidents } from "../incidentStore";

const UPTIME_START = Date.now();

function useNow() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

function formatUptime(ms) {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  if (h > 0) return `${h}h ${m % 60}m`;
  if (m > 0) return `${m}m ${s % 60}s`;
  return `${s}s`;
}

const MODULES = [
  { name: "AI Classification Engine",  status: "online", latency: "38ms"  },
  { name: "Incident Router",           status: "online", latency: "12ms"  },
  { name: "Gemini API Gateway",        status: "online", latency: "420ms" },
  { name: "Notification Dispatcher",   status: "online", latency: "9ms"   },
  { name: "Incident Store",            status: "online", latency: "2ms"   },
  { name: "Auth Service",              status: "online", latency: "5ms"   },
];

export default function SystemStatus() {
  const now = useNow();
  const [incidents, setIncidents] = useState(getIncidents());

  useEffect(() => {
    const { subscribeToIncidents } = require("../incidentStore");
    const unsub = subscribeToIncidents(setIncidents);
    return unsub;
  }, []);

  const activeCount   = incidents.filter(i => i.status !== "Resolved").length;
  const resolvedCount = incidents.filter(i => i.status === "Resolved").length;
  const uptime        = formatUptime(now - UPTIME_START);
  const timeStr       = new Date(now).toLocaleTimeString();

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;700&family=Space+Grotesk:wght@700;800&display=swap"
        rel="stylesheet"
      />
      <style>{`
        @keyframes statusBlip {
          0%,100% { opacity:1; transform:scale(1); }
          50%     { opacity:0.3; transform:scale(0.6); }
        }
      `}</style>

      <div style={{ padding: "28px 32px 48px", minHeight: "100vh", background: "#020912" }}>
        {/* Header */}
        <div style={{ animation: "fadeUp 0.42s ease both", marginBottom: 28 }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: "rgba(99,179,237,0.07)", border: "1px solid rgba(99,179,237,0.2)",
            borderRadius: 100, padding: "4px 14px", marginBottom: 12,
            fontFamily: "'DM Mono', monospace", fontSize: "0.62rem",
            letterSpacing: "0.12em", color: "rgba(147,197,253,0.8)",
          }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#34d399", boxShadow: "0 0 5px #34d399", display: "inline-block", animation: "statusBlip 1.8s ease-in-out infinite" }} />
            ALL SYSTEMS NOMINAL
          </div>
          <h1 style={{
            fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(1.5rem,3.5vw,2rem)",
            fontWeight: 800, margin: 0,
            background: "linear-gradient(135deg, #fff 20%, #93c5fd 55%, #c4b5fd 88%)",
            backgroundSize: "200% auto", WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent", animation: "shimmer 4s linear infinite",
          }}>System Status</h1>
        </div>

        {/* KPI row */}
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 28 }}>
          {[
            { label: "System Status",     value: "🟢 Operational",  sub: `Uptime: ${uptime}` },
            { label: "Active Incidents",  value: activeCount,       sub: "Pending or Responding", highlight: activeCount > 0 },
            { label: "Resolved Today",    value: resolvedCount,     sub: "Closed incidents" },
            { label: "AI Confidence",     value: "92%",             sub: "Classification model" },
            { label: "Current Time",      value: timeStr,           sub: "Local system time" },
          ].map(({ label, value, sub, highlight }) => (
            <div key={label} style={{
              flex: "1 1 160px",
              background: "rgba(8,18,42,0.72)",
              border: `1px solid ${highlight ? "rgba(251,191,36,0.25)" : "rgba(99,179,237,0.13)"}`,
              borderRadius: 14,
              backdropFilter: "blur(20px)",
              padding: "18px 20px",
              animation: "fadeUp 0.45s ease both",
            }}>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.58rem", letterSpacing: "0.1em", color: "rgba(180,210,255,0.3)", marginBottom: 8 }}>{label}</div>
              <div style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: typeof value === "number" ? "2rem" : "1.1rem",
                fontWeight: 800,
                color: highlight ? "#fbbf24" : "rgba(220,235,255,0.88)",
                marginBottom: 4,
              }}>{value}</div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.58rem", color: "rgba(180,210,255,0.28)", letterSpacing: "0.06em" }}>{sub}</div>
            </div>
          ))}
        </div>

        {/* Module health table */}
        <div style={{
          background: "rgba(8,18,42,0.72)",
          border: "1px solid rgba(99,179,237,0.13)",
          borderRadius: 18,
          backdropFilter: "blur(20px)",
          overflow: "hidden",
          animation: "fadeUp 0.5s ease 0.1s both",
        }}>
          <div style={{ padding: "18px 24px", borderBottom: "1px solid rgba(99,179,237,0.08)", display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 3, height: 16, borderRadius: 2, background: "linear-gradient(to bottom, #63b3ed, #a78bfa)", boxShadow: "0 0 8px rgba(99,179,237,0.5)" }} />
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.68rem", letterSpacing: "0.12em", color: "rgba(147,197,253,0.8)" }}>MODULE HEALTH</span>
          </div>
          {MODULES.map((mod, i) => (
            <div key={mod.name} style={{
              display: "flex", alignItems: "center",
              padding: "14px 24px",
              borderBottom: i < MODULES.length - 1 ? "1px solid rgba(99,179,237,0.06)" : "none",
              transition: "background 0.2s ease",
            }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(99,179,237,0.04)"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              <span style={{
                width: 7, height: 7, borderRadius: "50%",
                background: "#34d399", boxShadow: "0 0 6px #34d399",
                display: "inline-block", marginRight: 14,
                animation: "statusBlip 2s ease-in-out infinite",
                animationDelay: `${i * 0.3}s`,
              }} />
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.85rem", color: "rgba(210,230,255,0.78)", flex: 1 }}>{mod.name}</span>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.65rem", color: "#34d399", marginRight: 24, letterSpacing: "0.06em" }}>ONLINE</span>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.62rem", color: "rgba(180,210,255,0.3)", letterSpacing: "0.06em" }}>{mod.latency}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
