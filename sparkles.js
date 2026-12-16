// Pink sparkle cursor trail.
(function () {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const COLORS = ["#ff69b4", "#ff8fcf", "#ffb6e1", "#ff4fa3", "#ffd1ec"];
  const MAX_PARTICLES = 120;

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "2147483646",
  });
  const ctx = canvas.getContext("2d");
  let dpr = 1;

  function resize() {
    dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const particles = [];
  let running = false;
  let lastX = null, lastY = null;

  function spawn(x, y) {
    if (particles.length >= MAX_PARTICLES) particles.shift();
    particles.push({
      x: x + (Math.random() - 0.5) * 8,
      y: y + (Math.random() - 0.5) * 8,
      vx: (Math.random() - 0.5) * 1.2,
      vy: Math.random() * 0.8 + 0.3, // drift downward
      size: Math.random() * 5 + 4,
      life: 0,
      maxLife: 45 + Math.random() * 35,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      rot: Math.random() * Math.PI,
      twinkle: Math.random() * Math.PI * 2,
    });
    if (!running) {
      running = true;
      requestAnimationFrame(tick);
    }
  }

  // Four-pointed star
  function drawStar(p, scale) {
    const r = p.size * scale;
    const inner = r * 0.28;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 === 0 ? r : inner;
      const a = (i * Math.PI) / 4;
      ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 6;
    ctx.fill();
    ctx.restore();
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life++;
      if (p.life >= p.maxLife) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.98;
      p.rot += 0.03;
      const t = p.life / p.maxLife;
      const twinkle = 0.75 + 0.25 * Math.sin(p.twinkle + p.life * 0.4);
      ctx.globalAlpha = (1 - t) * twinkle;
      drawStar(p, (1 - t * 0.7) * twinkle);
    }
    ctx.globalAlpha = 1;
    if (particles.length) {
      requestAnimationFrame(tick);
    } else {
      running = false;
    }
  }

  function onMove(x, y) {
    if (lastX === null) { lastX = x; lastY = y; }
    const dist = Math.hypot(x - lastX, y - lastY);
    // Emit roughly one sparkle per 10px travelled, at least occasionally when still moving
    const count = Math.min(4, Math.floor(dist / 10));
    for (let i = 0; i < count; i++) {
      const f = (i + 1) / count;
      spawn(lastX + (x - lastX) * f, lastY + (y - lastY) * f);
    }
    if (count > 0 || Math.random() < 0.3) {
      if (count === 0) spawn(x, y);
      lastX = x; lastY = y;
    }
  }

  function init() {
    resize();
    document.body.appendChild(canvas);
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", (e) => onMove(e.clientX, e.clientY), { passive: true });
    window.addEventListener("touchmove", (e) => {
      const t = e.touches[0];
      if (t) onMove(t.clientX, t.clientY);
    }, { passive: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
