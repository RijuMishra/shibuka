import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";

/* ── Particle canvas ────────────────────────────────── */
function ParticleCanvas() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let animId;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    const particles = Array.from({ length: 70 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.4 + 0.3,
      dx: (Math.random() - 0.5) * 0.32,
      dy: (Math.random() - 0.5) * 0.32,
      opacity: Math.random() * 0.45 + 0.12,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 125) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(99,179,237,${0.07 * (1 - dist / 125)})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
      particles.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(147,197,253,${p.opacity})`;
        ctx.fill();
        p.x += p.dx; p.y += p.dy;
        if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
      });
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, []);
  return (
    <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }} />
  );
}

/* ── Feature cards ──────────────────────────────────── */
const features = [
  {
    icon: "🤖",
    title: "AI Detection",
    desc: "Real-time emergency classification using Gemini AI — medical, fire, security, and service incidents triaged in under 2 seconds.",
    accent: "#63b3ed",
  },
  {
    icon: "🎯",
    title: "Priority Engine",
    desc: "Dynamic severity scoring routes each incident to the right responders — zero human delay, maximum precision.",
    accent: "#a78bfa",
  },
  {
    icon: "🛡️",
    title: "Response Coordination",
    desc: "Pre-trained hospitality protocols from guest de-escalation to full property evacuation, executed with one click.",
    accent: "#34d399",
  },
];

function FeatureCard({ icon, title, desc, accent, delay }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        animation: `fadeUp 0.6s ease ${delay} both`,
        background: hovered ? "rgba(15,30,60,0.88)" : "rgba(10,20,45,0.62)",
        border: `1px solid ${hovered ? accent + "70" : "rgba(99,179,237,0.16)"}`,
        borderRadius: 18,
        padding: "30px 26px",
        backdropFilter: "blur(22px)",
        transition: "all 0.3s ease",
        transform: hovered ? "translateY(-6px)" : "translateY(0)",
        boxShadow: hovered
          ? `0 12px 48px rgba(0,0,0,0.45), 0 0 28px ${accent}28`
          : "0 4px 24px rgba(0,0,0,0.22)",
        cursor: "default",
        flex: "1 1 240px",
        minWidth: 210,
        maxWidth: 310,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Top accent line */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 2,
        background: `linear-gradient(90deg, transparent, ${accent}60, transparent)`,
        opacity: hovered ? 1 : 0,
        transition: "opacity 0.3s ease",
      }} />
      <div style={{ fontSize: 30, marginBottom: 14 }}>{icon}</div>
      <div style={{
        fontSize: "0.92rem", fontWeight: 700, letterSpacing: "0.04em",
        color: accent, marginBottom: 10,
        fontFamily: "'DM Mono', monospace",
      }}>{title}</div>
      <div style={{
        fontSize: "0.82rem", color: "rgba(200,220,255,0.6)",
        lineHeight: 1.7, fontFamily: "'DM Sans', sans-serif",
      }}>{desc}</div>
    </div>
  );
}

/* ── Main Landing ───────────────────────────────────── */
export default function Landing() {
  const navigate = useNavigate();
  const [btnHover, setBtnHover] = useState(false);
  const parallaxRef = useRef(null);
  const blob1Ref = useRef(null);
  const blob2Ref = useRef(null);

  // Subtle parallax on scroll
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      if (blob1Ref.current) blob1Ref.current.style.transform = `translateY(${y * 0.28}px)`;
      if (blob2Ref.current) blob2Ref.current.style.transform = `translateY(${y * -0.2}px)`;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;700&family=Space+Grotesk:wght@700;800&display=swap"
        rel="stylesheet"
      />
      <style>{`
        @keyframes borderGlow {
          0%,100% { border-color: rgba(99,179,237,0.25); }
          50%     { border-color: rgba(99,179,237,0.6); }
        }
      `}</style>

      <div style={{
        minHeight: "100vh",
        background: "radial-gradient(ellipse at 20% 30%, #0a1628 0%, #050d1a 50%, #020912 100%)",
        backgroundColor: "#020912",
        color: "white",
        position: "relative",
        overflow: "hidden",
      }}>
        <ParticleCanvas />

        {/* Parallax blobs */}
        <div ref={blob1Ref} style={{
          position: "fixed", top: "8%", left: "4%",
          width: 560, height: 560, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(63,94,251,0.08) 0%, transparent 68%)",
          pointerEvents: "none", zIndex: 0, willChange: "transform",
          transition: "transform 0.1s linear",
        }} />
        <div ref={blob2Ref} style={{
          position: "fixed", bottom: "8%", right: "4%",
          width: 440, height: 440, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(147,51,234,0.08) 0%, transparent 68%)",
          pointerEvents: "none", zIndex: 0, willChange: "transform",
          transition: "transform 0.1s linear",
        }} />

        {/* Hero */}
        <main style={{
          position: "relative", zIndex: 5,
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
          minHeight: "calc(100vh - 60px)",
          padding: "60px 24px 80px",
          textAlign: "center",
        }}>
          {/* Badge */}
          <div style={{
            animation: "fadeUp 0.5s ease both",
            display: "inline-flex", alignItems: "center", gap: 8,
            background: "rgba(99,179,237,0.07)",
            border: "1px solid rgba(99,179,237,0.22)",
            borderRadius: 100, padding: "6px 18px",
            marginBottom: 34,
            fontFamily: "'DM Mono', monospace",
            fontSize: "0.68rem", letterSpacing: "0.12em",
            color: "rgba(147,197,253,0.85)",
            animation: "fadeUp 0.5s ease both, borderGlow 3.5s ease-in-out infinite",
          }}>
            <span style={{
              width: 6, height: 6, borderRadius: "50%",
              background: "#63b3ed", boxShadow: "0 0 6px #63b3ed",
              display: "inline-block",
            }} />
            POWERED BY GEMINI AI · HOSPITALITY EDITION
          </div>

          {/* Headline */}
          <h1 style={{
            animation: "fadeUp 0.6s ease 0.1s both",
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: "clamp(2.6rem, 7vw, 5rem)",
            fontWeight: 800,
            lineHeight: 1.08,
            marginBottom: 26,
            maxWidth: 800,
            background: "linear-gradient(135deg, #fff 20%, #93c5fd 52%, #c4b5fd 85%)",
            backgroundSize: "200% auto",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            animation: "fadeUp 0.6s ease 0.1s both, shimmer 4s linear infinite",
          }}>
            Crisis Response,<br />Engineered for Speed.
          </h1>

          {/* Subtext */}
          <p style={{
            animation: "fadeUp 0.6s ease 0.2s both",
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "clamp(0.92rem, 2vw, 1.12rem)",
            color: "rgba(180,210,255,0.58)",
            maxWidth: 520,
            lineHeight: 1.78,
            marginBottom: 46,
          }}>
            An AI-powered command system that detects, classifies, and routes
            emergencies across your property — before situations escalate.
          </p>

          {/* CTA */}
          <button
            onClick={() => navigate("/emergency")}
            onMouseEnter={() => setBtnHover(true)}
            onMouseLeave={() => setBtnHover(false)}
            style={{
              animation: "fadeUp 0.6s ease 0.3s both",
              fontFamily: "'DM Mono', monospace",
              fontSize: "0.84rem", letterSpacing: "0.1em", fontWeight: 500,
              padding: "15px 40px",
              border: `1px solid ${btnHover ? "rgba(99,179,237,0.65)" : "rgba(99,179,237,0.38)"}`,
              borderRadius: 11,
              background: btnHover
                ? "linear-gradient(135deg, rgba(99,179,237,0.26), rgba(147,51,234,0.2))"
                : "linear-gradient(135deg, rgba(99,179,237,0.14), rgba(147,51,234,0.1))",
              color: "#e0f0ff",
              cursor: "pointer",
              transition: "all 0.25s ease",
              transform: btnHover ? "scale(1.04)" : "scale(1)",
              boxShadow: btnHover ? "0 0 32px rgba(99,179,237,0.25), 0 8px 32px rgba(0,0,0,0.3)" : "0 4px 20px rgba(0,0,0,0.2)",
              display: "flex", alignItems: "center", gap: 12,
            }}
          >
            <span>🚨</span>
            <span>SIMULATE EMERGENCY</span>
            <span style={{
              transition: "transform 0.25s ease",
              transform: btnHover ? "translateX(5px)" : "translateX(0)",
              display: "inline-block",
            }}>→</span>
          </button>

          {/* Stats */}
          <div style={{
            animation: "fadeUp 0.6s ease 0.45s both",
            display: "flex", gap: 48, marginTop: 58,
            flexWrap: "wrap", justifyContent: "center",
          }}>
            {[
              { val: "<2s", label: "Response Time" },
              { val: "99.7%", label: "Detection Accuracy" },
              { val: "24/7", label: "System Uptime" },
            ].map(({ val, label }) => (
              <div key={label} style={{ textAlign: "center" }}>
                <div style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: "1.65rem", fontWeight: 800,
                  background: "linear-gradient(135deg, #93c5fd, #c4b5fd)",
                  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                }}>{val}</div>
                <div style={{
                  fontFamily: "'DM Mono', monospace",
                  fontSize: "0.62rem", letterSpacing: "0.1em",
                  color: "rgba(180,210,255,0.32)", marginTop: 5,
                }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Feature cards */}
          <div style={{
            display: "flex", gap: 22, marginTop: 84,
            flexWrap: "wrap", justifyContent: "center",
            maxWidth: 1020,
          }}>
            {features.map((f, i) => (
              <FeatureCard key={f.title} {...f} delay={`${0.5 + i * 0.12}s`} />
            ))}
          </div>

          {/* Bottom label */}
          <div style={{
            marginTop: 64,
            fontFamily: "'DM Mono', monospace",
            fontSize: "0.62rem", letterSpacing: "0.1em",
            color: "rgba(180,210,255,0.18)",
          }}>
            CRISIS AI · HOTEL-AI v2.4 · AI-POWERED EMERGENCY CONTROL
          </div>
        </main>
      </div>
    </>
  );
}
