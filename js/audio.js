/* =========================================================================
   LexiQuest — Synthesized Web Audio SFX & Confetti Burst Engine
   Zero external audio files needed.
   ========================================================================= */

window.SFX = (() => {
  let ctx = null;
  let enabled = true;

  try {
    const saved = localStorage.getItem('lexiquest_sound');
    if (saved === 'off') enabled = false;
  } catch (_) {}

  function ensureCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, duration = 0.12, type = 'triangle', gainPeak = 0.12, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gainPeak, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  return {
    isEnabled: () => enabled,
    toggle() {
      enabled = !enabled;
      try { localStorage.setItem('lexiquest_sound', enabled ? 'on' : 'off'); } catch (_) {}
      if (enabled) tone(660, 0.09, 'triangle', 0.1);
      return enabled;
    },
    click() { tone(480, 0.045, 'sine', 0.05); },
    correct() {
      tone(523.25, 0.1, 'triangle', 0.11, 0);
      tone(659.25, 0.1, 'triangle', 0.11, 0.07);
      tone(783.99, 0.16, 'triangle', 0.13, 0.14);
    },
    wrong() {
      tone(230, 0.14, 'sawtooth', 0.07, 0);
      tone(190, 0.2, 'sawtooth', 0.07, 0.09);
    },
    fanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.12, i * 0.09));
    }
  };
})();

window.launchConfetti = function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const colors = ['#2563eb', '#059669', '#facc15', '#e11d48', '#7c3aed', '#0891b2', '#fb923c'];
  const pieces = Array.from({ length: 90 }, () => ({
    x: window.innerWidth * (0.2 + Math.random() * 0.6),
    y: window.innerHeight * 0.35,
    vx: (Math.random() - 0.5) * 14,
    vy: -(Math.random() * 11 + 6),
    size: 6 + Math.random() * 6,
    color: colors[Math.floor(Math.random() * colors.length)],
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.35,
    shape: Math.random() > 0.4 ? 'rect' : 'circle'
  }));

  let frame = 0;
  function tick() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    pieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.34;
      p.vx *= 0.99;
      p.rot += p.vrot;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#17171c';
      ctx.lineWidth = 1;
      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
    frame++;
    if (frame < 120) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
  requestAnimationFrame(tick);
};
