import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import {
  getIncidents,
  subscribeToIncidents,
  updateIncidentStatus,
} from "../incidentStore";

/* ── Config ─────────────────────────────────────────── */
const PRIORITY_CONFIG = {
  high:   { color: "#f87171", glow: "rgba(248,113,113,0.42)", bg: "rgba(248,113,113,0.1)",  label: "HIGH" },
  medium: { color: "#fbbf24", glow: "rgba(251,191,36,0.42)",  bg: "rgba(251,191,36,0.1)",   label: "MED"  },
  low:    { color: "#34d399", glow: "rgba(52,211,153,0.42)",  bg: "rgba(52,211,153,0.1)",   label: "LOW"  },
};
const STATUS_CONFIG = {
  Pending:         { color: "#fbbf24", bg: "rgba(251,191,36,0.1)",   border: "rgba(251,191,36,0.35)",  dot: "#fbbf24" },
  Responding:      { color: "#63b3ed", bg: "rgba(99,179,237,0.1)",   border: "rgba(99,179,237,0.38)",  dot: "#63b3ed" },
  "Team Dispatched": { color: "#a78bfa", bg: "rgba(167,139,250,0.1)", border: "rgba(167,139,250,0.35)", dot: "#a78bfa" },
  Resolved:        { color: "#34d399", bg: "rgba(52,211,153,0.1)",   border: "rgba(52,211,153,0.38)",  dot: "#34d399" },
};
const TIMELINE_STEPS = ["Reported", "Classified", "Responding", "Resolved"];
const RESPONSE_TEAMS = ["Security Team", "Medical Team", "Fire & Safety Team", "Maintenance Team", "Executive Team"];

function actionIcon(action = "") {
  const a = action.toLowerCase();
  if (a.includes("call") || a.includes("contact")) return "📞";
  if (a.includes("evacuate"))                       return "🚪";
  if (a.includes("medical") || a.includes("cpr"))   return "🏥";
  if (a.includes("security") || a.includes("guard")) return "🛡️";
  if (a.includes("fire"))                           return "🔥";
  if (a.includes("notify") || a.includes("alert"))  return "📢";
  if (a.includes("document") || a.includes("log"))  return "📋";
  return "▸";
}

function formatTime(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function secondsAgo(iso) {
  if (!iso) return "—";
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 5)  return "just now";
  if (diff < 60) return `${diff}s ago`;
  const m = Math.floor(diff / 60);
  return m === 1 ? "1 min ago" : `${m} mins ago`;
}

function getTimelineStep(status) {
  if (status === "Resolved" || status === "Team Dispatched") return 3;
  if (status === "Responding") return 2;
  return 1;
}

function useNow() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

/* ── Network background canvas ───────────────────────── */
function NetworkBg() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const DOTS = Array.from({ length: 28 }, () => ({
      x: Math.random(), y: Math.random(),
      dx: (Math.random() - 0.5) * 0.00012,
      dy: (Math.random() - 0.5) * 0.00012,
      r: Math.random() * 1.8 + 0.5,
      o: Math.random() * 0.3 + 0.1,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const W = canvas.width, H = canvas.height;
      // Move & bounce
      DOTS.forEach(d => {
        d.x += d.dx; d.y += d.dy;
        if (d.x < 0 || d.x > 1) d.dx *= -1;
        if (d.y < 0 || d.y > 1) d.dy *= -1;
      });
      // Lines
      for (let i = 0; i < DOTS.length; i++) {
        for (let j = i + 1; j < DOTS.length; j++) {
          const dx = (DOTS[i].x - DOTS[j].x) * W;
          const dy = (DOTS[i].y - DOTS[j].y) * H;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 220) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(99,179,237,${0.1 * (1 - dist / 220)})`;
            ctx.lineWidth = 0.6;
            ctx.moveTo(DOTS[i].x * W, DOTS[i].y * H);
            ctx.lineTo(DOTS[j].x * W, DOTS[j].y * H);
            ctx.stroke();
          }
        }
      }
      // Dots
      DOTS.forEach(d => {
        ctx.beginPath();
        ctx.arc(d.x * W, d.y * H, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(99,179,237,${d.o})`;
        ctx.fill();
      });
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); ro.disconnect(); };
  }, []);
  return (
    <canvas ref={ref} style={{
      position: "fixed", inset: 0, width: "100%", height: "100%",
      zIndex: 0, pointerEvents: "none", opacity: 0.6,
    }} />
  );
}

/* ── Incident card (left panel) ─────────────────────── */
function IncidentCard({ incident, selected, onClick }) {
  const priority = (incident.priority || "medium").toLowerCase();
  const pc = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.medium;
  const sc = STATUS_CONFIG[incident.status] || STATUS_CONFIG.Pending;
  return (
    <div
      onClick={onClick}
      style={{
        animation: "incidentSlide 0.3s ease both",
        padding: "12px 14px",
        borderRadius: 12,
        background: selected ? "rgba(99,179,237,0.1)" : "rgba(8,18,42,0.65)",
        border: `1px solid ${selected ? "rgba(99,179,237,0.44)" : "rgba(99,179,237,0.1)"}`,
        cursor: "pointer", transition: "all 0.2s ease",
        boxShadow: selected ? "0 0 16px rgba(99,179,237,0.1), inset 0 0 0 1px rgba(99,179,237,0.08)" : "none",
        position: "relative", overflow: "hidden",
      }}
      onMouseEnter={e => { if (!selected) { e.currentTarget.style.background = "rgba(99,179,237,0.05)"; e.currentTarget.style.borderColor = "rgba(99,179,237,0.22)"; } }}
      onMouseLeave={e => { if (!selected) { e.currentTarget.style.background = "rgba(8,18,42,0.65)"; e.currentTarget.style.borderColor = "rgba(99,179,237,0.1)"; } }}
    >
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: `linear-gradient(to bottom,${pc.color},${pc.color}44)`, boxShadow: `0 0 8px ${pc.color}88`, borderRadius: "12px 0 0 12px" }} />
      <div style={{ paddingLeft: 10 }}>
        <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: "0.88rem", fontWeight: 700, color: "rgba(220,235,255,0.88)", marginBottom: 5 }}>
          {incident.type || "Unknown Incident"}
        </div>
        <div style={{ display: "flex", gap: 5, flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontFamily: "'DM Mono',monospace", fontSize: "0.55rem", letterSpacing: "0.07em", color: pc.color, background: pc.bg, border: `1px solid ${pc.color}44`, borderRadius: 5, padding: "2px 7px" }}>{pc.label}</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 3, fontFamily: "'DM Mono',monospace", fontSize: "0.55rem", letterSpacing: "0.06em", color: sc.color, background: sc.bg, border: `1px solid ${sc.border}`, borderRadius: 5, padding: "2px 7px" }}>
            <span style={{ width: 4, height: 4, borderRadius: "50%", background: sc.dot, display: "inline-block", animation: "blip 1.6s ease-in-out infinite" }} />
            {incident.status.toUpperCase()}
          </span>
          <span style={{ fontFamily: "'DM Mono',monospace", fontSize: "0.5rem", color: "rgba(180,210,255,0.26)", marginLeft: "auto" }}>{formatTime(incident.timestamp)}</span>
        </div>
      </div>
    </div>
  );
}

/* ── Timeline ────────────────────────────────────────── */
function IncidentTimeline({ status }) {
  const step = getTimelineStep(status);
  return (
    <div style={{
      display: "flex", alignItems: "center",
      padding: "16px 20px",
      background: "rgba(8,18,42,0.65)",
      border: "1px solid rgba(99,179,237,0.11)",
      borderRadius: 14, backdropFilter: "blur(16px)",
    }}>
      {TIMELINE_STEPS.map((label, i) => {
        const done   = i < step;
        const active = i === step;
        const color  = i === TIMELINE_STEPS.length - 1
          ? (done || active ? "#34d399" : "rgba(180,210,255,0.16)")
          : (done || active ? "#63b3ed" : "rgba(180,210,255,0.16)");
        return (
          <div key={label} style={{ display: "flex", alignItems: "center", flex: i < TIMELINE_STEPS.length - 1 ? 1 : "none" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5, flexShrink: 0 }}>
              <div style={{
                width: active ? 14 : 10, height: active ? 14 : 10,
                borderRadius: "50%",
                background: done || active ? color : "transparent",
                border: `2px solid ${color}`,
                boxShadow: active ? `0 0 14px ${color}, 0 0 28px ${color}44` : done ? `0 0 6px ${color}66` : "none",
                transition: "all 0.4s ease",
                animation: active ? "blip 1.8s ease-in-out infinite" : "none",
              }} />
              <span style={{
                fontFamily: "'DM Mono',monospace", fontSize: "0.52rem", letterSpacing: "0.07em",
                color: active ? color : done ? `${color}88` : "rgba(180,210,255,0.2)",
                whiteSpace: "nowrap", fontWeight: active ? 600 : 400,
              }}>{label.toUpperCase()}</span>
            </div>
            {i < TIMELINE_STEPS.length - 1 && (
              <div style={{
                flex: 1, height: 2, marginBottom: 18,
                background: done ? `linear-gradient(90deg,#63b3ed,#63b3ed66)` : "rgba(180,210,255,0.08)",
                transition: "background 0.4s ease",
                margin: "0 6px 18px",
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ── Assign Team Panel ───────────────────────────────── */
function AssignTeamPanel({ incident, onAssign }) {
  const [selected, setSelected]   = useState("");
  const [assigned, setAssigned]   = useState(incident.assignedTeam || null);
  const [hover,    setHover]      = useState(false);

  const handleAssign = () => {
    if (!selected) return;
    setAssigned(selected);
    onAssign(incident.id, selected);
  };

  return (
    <div style={{
      animation: "fadeUp 0.48s ease 0.18s both",
      background: "rgba(8,18,42,0.72)",
      border: "1px solid rgba(167,139,250,0.18)",
      borderRadius: 14, backdropFilter: "blur(22px)",
      padding: "20px 24px",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
        <div style={{ width: 3, height: 16, borderRadius: 2, background: "linear-gradient(to bottom,#a78bfa,#63b3ed)", boxShadow: "0 0 8px rgba(167,139,250,0.5)" }} />
        <span style={{ fontFamily: "'DM Mono',monospace", fontSize: "0.66rem", letterSpacing: "0.12em", color: "rgba(196,181,253,0.78)" }}>ASSIGN RESPONSE TEAM</span>
        {assigned && (
          <span style={{
            marginLeft: "auto",
            display: "inline-flex", alignItems: "center", gap: 5,
            fontFamily: "'DM Mono',monospace", fontSize: "0.58rem", letterSpacing: "0.07em",
            color: "#a78bfa",
            background: "rgba(167,139,250,0.1)",
            border: "1px solid rgba(167,139,250,0.28)",
            borderRadius: 6, padding: "2px 9px",
          }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#a78bfa", display: "inline-block", animation: "blip 1.6s ease-in-out infinite" }} />
            {assigned}
          </span>
        )}
      </div>

      {assigned ? (
        <div style={{
          padding: "14px 18px",
          background: "rgba(167,139,250,0.07)",
          border: "1px solid rgba(167,139,250,0.22)",
          borderRadius: 10,
          display: "flex", alignItems: "center", gap: 12,
        }}>
          <span style={{ fontSize: "1.2rem" }}>📡</span>
          <div>
            <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: "0.9rem", fontWeight: 700, color: "rgba(220,235,255,0.88)", marginBottom: 3 }}>
              {assigned}
            </div>
            <div style={{ fontFamily: "'DM Mono',monospace", fontSize: "0.6rem", letterSpacing: "0.08em", color: "rgba(167,139,250,0.65)" }}>DISPATCHED · EN ROUTE</div>
          </div>
          <button
            onClick={() => { setAssigned(null); setSelected(""); onAssign(incident.id, null); }}
            style={{
              marginLeft: "auto", padding: "5px 11px",
              background: "transparent", border: "1px solid rgba(248,113,113,0.25)",
              borderRadius: 6, color: "rgba(248,113,113,0.6)",
              fontFamily: "'DM Mono',monospace", fontSize: "0.58rem", letterSpacing: "0.07em",
              cursor: "pointer", transition: "all 0.2s ease",
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(248,113,113,0.5)"; e.currentTarget.style.color = "rgba(248,113,113,0.9)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(248,113,113,0.25)"; e.currentTarget.style.color = "rgba(248,113,113,0.6)"; }}
          >RECALL</button>
        </div>
      ) : (
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <select
            value={selected}
            onChange={e => setSelected(e.target.value)}
            style={{
              flex: 1, minWidth: 180, padding: "10px 14px",
              background: "rgba(4,12,28,0.85)",
              border: "1px solid rgba(99,179,237,0.2)",
              borderRadius: 10,
              color: selected ? "rgba(220,235,255,0.88)" : "rgba(180,210,255,0.35)",
              fontFamily: "'DM Mono',monospace", fontSize: "0.72rem", letterSpacing: "0.04em",
              outline: "none", cursor: "pointer",
            }}
          >
            <option value="" disabled>Select response team…</option>
            {RESPONSE_TEAMS.map(t => <option key={t} value={t} style={{ background: "#050d1a" }}>{t}</option>)}
          </select>
          <button
            onClick={handleAssign}
            disabled={!selected}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            style={{
              padding: "10px 20px",
              background: selected && hover
                ? "linear-gradient(135deg,rgba(167,139,250,0.28),rgba(99,179,237,0.18))"
                : selected
                  ? "linear-gradient(135deg,rgba(167,139,250,0.16),rgba(99,179,237,0.1))"
                  : "rgba(99,179,237,0.05)",
              border: `1px solid ${selected ? (hover ? "rgba(167,139,250,0.65)" : "rgba(167,139,250,0.35)") : "rgba(99,179,237,0.14)"}`,
              borderRadius: 10, cursor: selected ? "pointer" : "not-allowed",
              color: selected ? (hover ? "#e0d7ff" : "rgba(196,181,253,0.88)") : "rgba(180,210,255,0.25)",
              fontFamily: "'DM Mono',monospace", fontSize: "0.72rem", letterSpacing: "0.09em",
              transition: "all 0.22s ease",
              transform: hover && selected ? "scale(1.02)" : "scale(1)",
              boxShadow: hover && selected ? "0 0 18px rgba(167,139,250,0.22)" : "none",
              display: "flex", alignItems: "center", gap: 7,
              opacity: selected ? 1 : 0.5,
            }}
          ><span>📡</span> ASSIGN TEAM</button>
        </div>
      )}
    </div>
  );
}

/* ── Right panel detail ──────────────────────────────── */
function IncidentDetail({ incident, onStatusChange, onAssignTeam, now }) {
  const [acceptHover,  setAcceptHover]  = useState(false);
  const [resolveHover, setResolveHover] = useState(false);

  if (!incident) {
    return (
      <div style={{
        flex: 1, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        background: "rgba(8,18,42,0.5)",
        border: "1px solid rgba(99,179,237,0.09)",
        borderRadius: 18, textAlign: "center", padding: "56px 32px",
        backdropFilter: "blur(20px)",
      }}>
        <div style={{ fontSize: "2.6rem", marginBottom: 16 }}>📡</div>
        <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: "1rem", fontWeight: 700, color: "rgba(180,210,255,0.45)", marginBottom: 8 }}>No Active Emergencies</div>
        <div style={{ fontFamily: "'DM Mono',monospace", fontSize: "0.62rem", letterSpacing: "0.1em", color: "rgba(180,210,255,0.2)" }}>SYSTEM MONITORING · ALL CLEAR</div>
      </div>
    );
  }

  const priority = (incident.priority || "medium").toLowerCase();
  const pc = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.medium;
  const sc = STATUS_CONFIG[incident.status] || STATUS_CONFIG.Pending;
  const activeCount = getIncidents().filter(i => i.status !== "Resolved").length;

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
      {/* System panel */}
      <div style={{
        animation: "fadeUp 0.36s ease both",
        background: "rgba(8,18,42,0.68)", border: "1px solid rgba(99,179,237,0.12)",
        borderRadius: 14, backdropFilter: "blur(20px)",
        padding: "13px 20px",
        display: "flex", flexWrap: "wrap", gap: 18, alignItems: "center",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#34d399", boxShadow: "0 0 8px #34d399", display: "inline-block", animation: "blip 1.8s ease-in-out infinite" }} />
          <span style={{ fontFamily: "'DM Mono',monospace", fontSize: "0.63rem", letterSpacing: "0.09em", color: "#34d399" }}>OPERATIONAL</span>
        </div>
        <div style={{ width: 1, height: 16, background: "rgba(99,179,237,0.12)" }} />
        <StatCell label="ACTIVE" value={activeCount} highlight={activeCount > 0} />
        <StatCell label="AI CONFIDENCE" value="92%" />
        <div style={{ marginLeft: "auto", display: "flex", gap: 14 }}>
          <StatCell label="LAST UPDATED" value={secondsAgo(incident.timestamp)} right />
          <StatCell label="TIME" value={new Date(now).toLocaleTimeString()} right />
          <StatCell label="OPERATOR" value="Manager" right />
        </div>
      </div>

      {/* Timeline */}
      <IncidentTimeline status={incident.status} />

      {/* Incident type card */}
      <div style={{
        animation: "fadeUp 0.45s ease 0.05s both",
        background: "rgba(8,18,42,0.8)",
        border: `1px solid ${pc.color}2a`,
        borderRadius: 18, backdropFilter: "blur(26px)",
        padding: "26px 28px 22px",
        boxShadow: `0 0 0 1px ${pc.color}10, 0 18px 52px rgba(0,0,0,0.45), 0 0 40px ${pc.glow}18`,
        position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: `linear-gradient(to bottom,${pc.color},${pc.color}44)`, boxShadow: `0 0 14px ${pc.color}88`, borderRadius: "18px 0 0 18px" }} />

        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
          <div>
            <div style={{ fontFamily: "'DM Mono',monospace", fontSize: "0.54rem", letterSpacing: "0.12em", color: "rgba(180,210,255,0.26)", marginBottom: 5 }}>INCIDENT TYPE</div>
            <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: "clamp(1.2rem,2.5vw,1.7rem)", fontWeight: 800, color: "#e8f4ff", lineHeight: 1.1 }}>
              {incident.type || "Unknown"}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <PriorityBadge pc={pc} />
            <StatusBadge sc={sc} status={incident.status} />
          </div>
        </div>

        <div style={{ height: 1, background: "linear-gradient(90deg,transparent,rgba(99,179,237,0.13),transparent)", marginBottom: 14 }} />

        <div style={{ display: "flex", gap: 22, flexWrap: "wrap" }}>
          {[
            { label: "SEVERITY",       value: (incident.priority || "—").toUpperCase() },
            { label: "STATUS",         value: incident.status.toUpperCase() },
            { label: "ACTIONS QUEUED", value: Array.isArray(incident.actions) ? incident.actions.length : 0 },
            { label: "INCIDENT ID",    value: `#${String(incident.id).padStart(3, "0")}` },
          ].map(({ label, value }) => (
            <div key={label}>
              <div style={{ fontFamily: "'DM Mono',monospace", fontSize: "0.5rem", letterSpacing: "0.1em", color: "rgba(180,210,255,0.24)", marginBottom: 3 }}>{label}</div>
              <div style={{ fontFamily: "'DM Mono',monospace", fontSize: "0.76rem", color: "rgba(220,235,255,0.76)", fontWeight: 500 }}>{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Assign team */}
      <AssignTeamPanel incident={incident} onAssign={onAssignTeam} />

      {/* AI Actions */}
      <div style={{
        animation: "fadeUp 0.45s ease 0.12s both",
        background: "rgba(8,18,42,0.72)", border: "1px solid rgba(99,179,237,0.11)",
        borderRadius: 18, backdropFilter: "blur(26px)", padding: "22px 24px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <div style={{ width: 3, height: 15, borderRadius: 2, background: "linear-gradient(to bottom,#63b3ed,#c4b5fd)", boxShadow: "0 0 8px rgba(99,179,237,0.4)" }} />
          <span style={{ fontFamily: "'DM Mono',monospace", fontSize: "0.64rem", letterSpacing: "0.12em", color: "rgba(147,197,253,0.75)" }}>AI SUGGESTED ACTIONS</span>
          <span style={{ marginLeft: "auto", fontFamily: "'DM Mono',monospace", fontSize: "0.56rem", color: "rgba(180,210,255,0.22)" }}>
            {Array.isArray(incident.actions) ? incident.actions.length : 0} STEPS
          </span>
        </div>
        {Array.isArray(incident.actions) && incident.actions.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {incident.actions.map((action, i) => (
              <div
                key={i}
                style={{
                  animation: `actionIn 0.35s ease ${0.05 + i * 0.05}s both`,
                  display: "flex", alignItems: "flex-start", gap: 11,
                  background: "rgba(99,179,237,0.04)", border: "1px solid rgba(99,179,237,0.08)",
                  borderRadius: 10, padding: "10px 13px",
                  transition: "background 0.18s ease, border-color 0.18s ease",
                }}
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(99,179,237,0.08)"; e.currentTarget.style.borderColor = "rgba(99,179,237,0.2)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "rgba(99,179,237,0.04)"; e.currentTarget.style.borderColor = "rgba(99,179,237,0.08)"; }}
              >
                <span style={{ fontFamily: "'DM Mono',monospace", fontSize: "0.56rem", color: "rgba(99,179,237,0.36)", minWidth: 20, paddingTop: 3 }}>{String(i + 1).padStart(2, "0")}</span>
                <span style={{ fontSize: "0.88rem", flexShrink: 0, paddingTop: 2 }}>{actionIcon(action)}</span>
                <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "0.83rem", color: "rgba(210,230,255,0.78)", lineHeight: 1.6 }}>{action}</span>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ fontFamily: "'DM Mono',monospace", fontSize: "0.68rem", color: "rgba(180,210,255,0.24)", padding: "8px 0" }}>NO ACTIONS AVAILABLE</div>
        )}
      </div>

      {/* CTA buttons */}
      <div style={{ animation: "fadeUp 0.45s ease 0.2s both", display: "flex", gap: 11, flexWrap: "wrap" }}>
        <ActionBtn
          label="⚡ ACCEPT EMERGENCY"
          disabled={incident.status === "Responding" || incident.status === "Resolved" || incident.status === "Team Dispatched"}
          color="blue"
          hover={acceptHover}
          onHover={setAcceptHover}
          onClick={() => onStatusChange(incident.id, "Responding")}
        />
        <ActionBtn
          label="✓ MARK RESOLVED"
          disabled={incident.status === "Resolved"}
          color="green"
          hover={resolveHover}
          onHover={setResolveHover}
          onClick={() => onStatusChange(incident.id, "Resolved")}
        />
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 7, paddingTop: 2 }}>
        <span style={{ width: 5, height: 5, borderRadius: "50%", background: incident.status === "Resolved" ? "#34d399" : "#63b3ed", boxShadow: `0 0 6px ${incident.status === "Resolved" ? "#34d399" : "#63b3ed"}`, display: "inline-block", animation: "blip 1.6s ease-in-out infinite" }} />
        <span style={{ fontFamily: "'DM Mono',monospace", fontSize: "0.57rem", letterSpacing: "0.1em", color: "rgba(180,210,255,0.18)" }}>
          {incident.status === "Resolved" ? "INCIDENT CLOSED · SYSTEM STANDING BY" : "INCIDENT ACTIVE · AWAITING OPERATOR RESPONSE"}
        </span>
      </div>
    </div>
  );
}

/* ── Tiny helpers ────────────────────────────────────── */
function StatCell({ label, value, highlight, right }) {
  return (
    <div style={{ textAlign: right ? "right" : "left" }}>
      <div style={{ fontFamily: "'DM Mono',monospace", fontSize: "0.5rem", letterSpacing: "0.1em", color: "rgba(180,210,255,0.26)", marginBottom: 2 }}>{label}</div>
      <div style={{ fontFamily: right ? "'DM Mono',monospace" : "'Space Grotesk',sans-serif", fontSize: right ? "0.7rem" : "0.94rem", fontWeight: right ? 400 : 700, color: highlight ? "#fbbf24" : "rgba(220,235,255,0.82)" }}>{value}</div>
    </div>
  );
}
function PriorityBadge({ pc }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: pc.bg, border: `1px solid ${pc.color}55`, borderRadius: 8, padding: "6px 13px", boxShadow: `0 0 16px ${pc.glow}` }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: pc.color, boxShadow: `0 0 6px ${pc.color}`, display: "inline-block" }} />
      <span style={{ fontFamily: "'DM Mono',monospace", fontSize: "0.63rem", letterSpacing: "0.09em", color: pc.color, fontWeight: 500 }}>{pc.label} PRIORITY</span>
    </div>
  );
}
function StatusBadge({ sc, status }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: sc.bg, border: `1px solid ${sc.border}`, borderRadius: 8, padding: "6px 13px", transition: "all 0.3s ease" }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: sc.dot, boxShadow: `0 0 6px ${sc.dot}`, display: "inline-block", animation: "blip 1.6s ease-in-out infinite" }} />
      <span style={{ fontFamily: "'DM Mono',monospace", fontSize: "0.63rem", letterSpacing: "0.09em", color: sc.color, fontWeight: 500, transition: "color 0.3s ease" }}>{status.toUpperCase()}</span>
    </div>
  );
}
function ActionBtn({ label, disabled, color, hover, onHover, onClick }) {
  const c = color === "green" ? { base: "52,211,153", mild: "16,185,129" } : { base: "99,179,237", mild: "147,51,234" };
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      disabled={disabled}
      style={{
        flex: "1 1 160px", padding: "12px 18px",
        border: `1px solid ${hover && !disabled ? `rgba(${c.base},0.65)` : `rgba(${c.base},0.24)`}`,
        borderRadius: 12,
        background: hover && !disabled
          ? `linear-gradient(135deg,rgba(${c.base},0.24),rgba(${c.mild},0.14))`
          : `linear-gradient(135deg,rgba(${c.base},0.09),rgba(${c.mild},0.06))`,
        color: disabled ? `rgba(${c.base},0.28)` : `rgba(${color === "green" ? "167,243,208" : "224,240,255"},0.9)`,
        fontFamily: "'DM Mono',monospace", fontSize: "0.72rem", letterSpacing: "0.1em",
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "all 0.22s ease",
        transform: hover && !disabled ? "scale(1.02)" : "scale(1)",
        boxShadow: hover && !disabled ? `0 0 20px rgba(${c.base},0.18)` : "none",
        display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
      }}
    >{label}</button>
  );
}

/* ── Main Dashboard ──────────────────────────────────── */
export default function Dashboard() {
  const navigate   = useNavigate();
  const [incidents,  setIncidents]  = useState(getIncidents());
  const [selectedId, setSelectedId] = useState(null);
  const [toast,      setToast]      = useState(null);
  const prevCountRef = useRef(incidents.length);
  const now = useNow();

  useEffect(() => {
    const unsub = subscribeToIncidents((updated) => {
      setIncidents([...updated]);
      if (updated.length > prevCountRef.current) {
        const newest = updated[0];
        setToast(`🚨 New incident: ${newest?.type || "Unknown"}`);
        setTimeout(() => setToast(null), 3500);
        setSelectedId(newest?.id ?? null);
      }
      prevCountRef.current = updated.length;
    });
    return unsub;
  }, []);

  useEffect(() => {
    const items = getIncidents();
    if (items.length > 0) setSelectedId(items[0].id);
  }, []);

  const selectedIncident = incidents.find(i => i.id === selectedId) ?? null;
  const activeCount   = incidents.filter(i => i.status !== "Resolved").length;
  const resolvedCount = incidents.filter(i => i.status === "Resolved").length;

  const handleStatusChange = (id, newStatus) => updateIncidentStatus(id, newStatus);

  const handleAssignTeam = (id, team) => {
    updateIncidentStatus(id, team ? "Team Dispatched" : "Responding");
    // Store team name on the incident object
    setIncidents(prev => prev.map(inc =>
      inc.id === id ? { ...inc, assignedTeam: team, status: team ? "Team Dispatched" : "Responding" } : inc
    ));
  };

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;700&family=Space+Grotesk:wght@700;800&display=swap" rel="stylesheet" />

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: 18, right: 22, zIndex: 999,
          background: "rgba(5,13,28,0.96)", border: "1px solid rgba(248,113,113,0.4)",
          borderRadius: 10, padding: "11px 18px",
          fontFamily: "'DM Mono',monospace", fontSize: "0.68rem",
          color: "#f87171", letterSpacing: "0.07em",
          boxShadow: "0 0 24px rgba(248,113,113,0.14)",
          animation: "fadeUp 0.3s ease both",
        }}>{toast}</div>
      )}

      <div style={{ minHeight: "100vh", background: "#020912", color: "white", fontFamily: "'DM Sans',sans-serif", position: "relative", overflow: "hidden" }}>
        <NetworkBg />

        {/* Ambient blobs */}
        <div style={{ position: "fixed", top: "4%", left: "2%", width: 460, height: 460, borderRadius: "50%", background: "radial-gradient(circle,rgba(63,94,251,0.06) 0%,transparent 70%)", pointerEvents: "none", zIndex: 0, animation: "blobFloat1 16s ease-in-out infinite" }} />
        <div style={{ position: "fixed", bottom: "4%", right: "2%", width: 380, height: 380, borderRadius: "50%", background: "radial-gradient(circle,rgba(147,51,234,0.06) 0%,transparent 70%)", pointerEvents: "none", zIndex: 0, animation: "blobFloat2 18s ease-in-out infinite" }} />

        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "24px 26px 40px", position: "relative", zIndex: 5 }}>
          {/* Page heading */}
          <div style={{ animation: "fadeUp 0.4s ease both", marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 7, background: "rgba(248,113,113,0.07)", border: "1px solid rgba(248,113,113,0.2)", borderRadius: 100, padding: "4px 14px", marginBottom: 9, fontFamily: "'DM Mono',monospace", fontSize: "0.6rem", letterSpacing: "0.12em", color: "rgba(252,165,165,0.75)" }}>
                <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#f87171", boxShadow: "0 0 5px #f87171", display: "inline-block", animation: "blip 1.2s ease-in-out infinite" }} />
                COMMAND CENTER
              </div>
              <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: "clamp(1.4rem,3vw,1.85rem)", fontWeight: 800, margin: 0, background: "linear-gradient(135deg,#fff 20%,#93c5fd 55%,#c4b5fd 88%)", backgroundSize: "200% auto", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", animation: "shimmer 4s linear infinite" }}>
                Crisis Dashboard
              </h1>
            </div>
            <button
              onClick={() => navigate("/emergency")}
              style={{ padding: "9px 17px", background: "rgba(248,113,113,0.09)", border: "1px solid rgba(248,113,113,0.26)", borderRadius: 10, cursor: "pointer", fontFamily: "'DM Mono',monospace", fontSize: "0.66rem", letterSpacing: "0.09em", color: "rgba(252,165,165,0.8)", transition: "all 0.2s ease", display: "flex", alignItems: "center", gap: 7 }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(248,113,113,0.16)"; e.currentTarget.style.borderColor = "rgba(248,113,113,0.46)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "rgba(248,113,113,0.09)"; e.currentTarget.style.borderColor = "rgba(248,113,113,0.26)"; }}
            >🚨 NEW INCIDENT</button>
          </div>

          {/* Split layout */}
          <div style={{ display: "flex", gap: 18, alignItems: "flex-start" }}>
            {/* LEFT PANEL */}
            <div style={{
              width: 268, flexShrink: 0,
              background: "rgba(8,18,42,0.68)", border: "1px solid rgba(99,179,237,0.11)",
              borderRadius: 18, backdropFilter: "blur(22px)",
              padding: "16px 13px",
              boxShadow: "0 14px 44px rgba(0,0,0,0.35)",
              maxHeight: "calc(100vh - 110px)", overflowY: "auto",
              animation: "fadeUp 0.44s ease both",
            }}>
              {/* Header badges */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 13, padding: "0 2px" }}>
                <span style={{ fontFamily: "'DM Mono',monospace", fontSize: "0.61rem", letterSpacing: "0.12em", color: "rgba(147,197,253,0.62)" }}>INCIDENTS</span>
                <div style={{ display: "flex", gap: 5 }}>
                  {activeCount > 0 && <span style={{ fontFamily: "'DM Mono',monospace", fontSize: "0.5rem", background: "rgba(248,113,113,0.12)", color: "#f87171", border: "1px solid rgba(248,113,113,0.26)", borderRadius: 20, padding: "1px 7px" }}>{activeCount} ACTIVE</span>}
                  {resolvedCount > 0 && <span style={{ fontFamily: "'DM Mono',monospace", fontSize: "0.5rem", background: "rgba(52,211,153,0.09)", color: "#34d399", border: "1px solid rgba(52,211,153,0.22)", borderRadius: 20, padding: "1px 7px" }}>{resolvedCount} DONE</span>}
                </div>
              </div>

              {incidents.length === 0 ? (
                <div style={{ textAlign: "center", padding: "36px 12px" }}>
                  <div style={{ fontSize: "1.8rem", marginBottom: 10, opacity: 0.5 }}>📭</div>
                  <div style={{ fontFamily: "'DM Mono',monospace", fontSize: "0.58rem", letterSpacing: "0.09em", color: "rgba(180,210,255,0.2)", lineHeight: 1.7 }}>
                    NO ACTIVE EMERGENCIES<br />SYSTEM MONITORING…
                  </div>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {incidents.map(inc => (
                    <IncidentCard key={inc.id} incident={inc} selected={selectedId === inc.id} onClick={() => setSelectedId(inc.id)} />
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT PANEL */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14, minWidth: 0 }}>
              <IncidentDetail
                incident={selectedIncident}
                onStatusChange={handleStatusChange}
                onAssignTeam={handleAssignTeam}
                now={now}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
