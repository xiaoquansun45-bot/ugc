'use strict';
/* ============================================================
   Luv(sic) pt.2 — unofficial motion-graphics PV
   core: canvas, math, easing, colour, text, shared props
   ============================================================ */
const W = 1920, H = 1080, FPS = 30;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');

/* ---------- math ---------- */
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const E = {
  lin: t => t,
  inOut: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: t => 1 - Math.pow(1 - t, 3),
  outQ: t => 1 - Math.pow(1 - t, 4),
  in: t => t * t * t,
  inQ: t => t * t,
  sine: t => -(Math.cos(Math.PI * t) - 1) / 2,
  outExpo: t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  inExpo: t => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10)),
  inOutExpo: t => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2),
  outBack: t => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
};
function rng(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/* keyframes: [[t, v0, v1, ...], ...] eased in/out between keys */
function keys(arr, t, ease = E.inOut) {
  if (t <= arr[0][0]) return arr[0].slice(1);
  for (let i = 0; i < arr.length - 1; i++) {
    const a = arr[i], b = arr[i + 1];
    if (t <= b[0]) {
      const p = ease((t - a[0]) / (b[0] - a[0]));
      return a.slice(1).map((v, j) => lerp(v, b[j + 1], p));
    }
  }
  return arr[arr.length - 1].slice(1);
}

/* ---------- colour ---------- */
const _hc = {};
const hex = h => {
  if (_hc[h]) return _hc[h];
  const s = h.replace('#', '');
  return (_hc[h] = [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)]);
};
const C = c => (typeof c === 'string' ? hex(c) : c);
const mix = (a, b, t) => { const A = C(a), B = C(b); return [lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)]; };
const rgba = (c, a = 1) => { const A = C(c); return `rgba(${A[0] | 0},${A[1] | 0},${A[2] | 0},${a})`; };
const mix3 = (c0, c1, c2, t) => (t < 0.5 ? mix(c0, c1, t * 2) : mix(c1, c2, (t - 0.5) * 2));

const PAL = {
  ink: '#22263a', navy: '#121a2e', navy2: '#1b2742', cream: '#efe5d3', paper: '#f1e8d8',
  sun: '#e9835a', rose: '#d9867e', gold: '#f2b84b', teal: '#4f8a8b', plum: '#3a2440',
  wood: '#8a5e45', night: '#27315a',
};

/* ---------- fonts ---------- */
const F = {
  serif: '"PVSerif", "Liberation Serif", serif',
  serifR: '"PVSerifR", "Liberation Serif", serif',
  sans: '"Inter", sans-serif',
  disp: '"Inter Display", "Inter", sans-serif',
  zh: '"WenQuanYi Zen Hei", sans-serif',
};
const font = (px, fam, weight = '') => `${weight} ${px}px ${fam}`.trim();

/* ---------- drawing helpers ---------- */
function circle(x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); }
function rrect(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function glow(x, y, r, col, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, a)); g.addColorStop(0.4, rgba(col, a * 0.35)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function cam(cx, cy, z, rot = 0) {
  ctx.translate(W / 2, H / 2); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-cx, -cy);
}
/* scale-pop around anchor (MG build-in) */
function pop(t, t0, d = 0.7) { return E.outBack(prog(t, t0, t0 + d)); }
function withScale(x, y, s, fn) {
  if (s <= 0.001) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y); fn(); ctx.restore();
}

/* ---------- text ---------- */
function measureChars(str, spacing) {
  const chars = [...str];
  const ws = chars.map(c => ctx.measureText(c).width + spacing);
  return { chars, ws, total: ws.reduce((a, b) => a + b, 0) - spacing };
}
/* per-character staggered reveal; t = time since reveal start; out = time since exit start (or null) */
function staggerText(str, x, y, t, o = {}) {
  const { size = 40, fam = F.serif, weight = '', color = '#fff', align = 'left', spacing = 0,
    stagger = 0.035, dur = 0.8, rise = 22, alpha = 1, out = null, outStagger = null } = o;
  if (t < 0) return 0;
  ctx.font = font(size, fam, weight);
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  const { chars, ws, total } = measureChars(str, spacing);
  let sx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  const os = outStagger == null ? stagger * 0.6 : outStagger;
  for (let i = 0; i < chars.length; i++) {
    const p = E.outQ(clamp((t - i * stagger) / dur));
    let a = p * alpha, dy = (1 - p) * rise;
    if (out != null && out > 0) {
      const q = E.inQ(clamp((out - i * os) / (dur * 0.75)));
      a *= 1 - q; dy -= q * rise * 0.8;
    }
    if (a > 0.004 && chars[i] !== ' ') { ctx.fillStyle = rgba(color, a); ctx.fillText(chars[i], sx, y + dy); }
    sx += ws[i];
  }
  return total;
}
function plainText(str, x, y, o = {}) {
  const { size = 30, fam = F.sans, weight = '', color = '#fff', alpha = 1, align = 'left', spacing = 0 } = o;
  ctx.font = font(size, fam, weight);
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  const { chars, ws, total } = measureChars(str, spacing);
  let sx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  ctx.fillStyle = rgba(color, alpha);
  for (let i = 0; i < chars.length; i++) { ctx.fillText(chars[i], sx, y); sx += ws[i]; }
  return total;
}
/* text along a circle (centred on angle 0 = top) */
function arcText(str, r, size, fam, weight, color, alpha) {
  ctx.font = font(size, fam, weight);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = rgba(color, alpha);
  let a = 0;
  for (const ch of str) {
    const w = ctx.measureText(ch).width + size * 0.12;
    const da = w / r;
    ctx.save(); ctx.rotate(a + da / 2); ctx.translate(0, -r); ctx.fillText(ch, 0, 0); ctx.restore();
    a += da;
  }
}

/* ---------- section chapter label (top-left) ---------- */
function chapter(num, title, t, tOut, dark) {
  if (t < 0) return;
  const col = dark ? PAL.ink : PAL.cream;
  const a = E.out(prog(t, 0, 0.8)) * (1 - E.in(prog(tOut, 0, 0.8)));
  if (a <= 0) return;
  const lw = 60 * E.inOut(prog(t, 0.1, 1.0));
  ctx.strokeStyle = rgba(col, 0.75 * a); ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(120, 102); ctx.lineTo(120 + lw, 102); ctx.stroke();
  plainText(num, 196, 108, { size: 15, fam: F.sans, weight: '500', color: col, alpha: 0.85 * a, spacing: 5 });
  plainText(title, 250, 108, { size: 15, fam: F.sans, weight: '300', color: col, alpha: 0.7 * a, spacing: 6 });
}

/* ---------- Chinese subtitle (bottom) ---------- */
function subtitle(str, t, tOut, dark) {
  if (t < 0 || !str) return;
  const a = E.out(prog(t, 0, 0.6)) * (1 - prog(tOut, 0, 0.5));
  if (a <= 0) return;
  ctx.save();
  if (!dark) {
    const g = ctx.createRadialGradient(W / 2, 998, 0, W / 2, 998, 420);
    g.addColorStop(0, `rgba(10,8,16,${0.42 * a})`); g.addColorStop(1, 'rgba(10,8,16,0)');
    ctx.save(); ctx.translate(W / 2, 998); ctx.scale(1, 0.16); ctx.translate(-W / 2, -998); ctx.fillStyle = g; ctx.fillRect(W / 2 - 440, 998 - 440, 880, 880); ctx.restore();
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10;
  }
  plainText(str, W / 2, 1008, { size: 27, fam: F.zh, color: dark ? PAL.ink : '#f6efe3', alpha: 0.9 * a, align: 'center', spacing: 5 });
  ctx.restore();
}

/* ---------- shared props ---------- */
function drawPlane(x, y, s, rot, col = '#f7f1e6', shade = '#b9b3c9', alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  // body: pointing +x
  ctx.fillStyle = rgba(shade);
  ctx.beginPath(); ctx.moveTo(60, 0); ctx.lineTo(-40, 26); ctx.lineTo(-22, 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = rgba(col);
  ctx.beginPath(); ctx.moveTo(60, 0); ctx.lineTo(-44, -30); ctx.lineTo(-22, 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = rgba(mix(col, shade, 0.35));
  ctx.beginPath(); ctx.moveTo(60, 0); ctx.lineTo(-22, 4); ctx.lineTo(-30, 12); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function drawBird(x, y, s, flap, col, alpha = 1) {
  const f = Math.sin(flap);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = rgba(col, alpha); ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, -6 - f * 12); ctx.quadraticCurveTo(-10, -4 - f * 6, 0, 2);
  ctx.quadraticCurveTo(10, -4 - f * 6, 22, -6 - f * 12);
  ctx.stroke(); ctx.restore();
}
function drawPetal(x, y, s, rot, flip, alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * Math.max(0.15, Math.abs(flip)), s);
  ctx.fillStyle = rgba(flip > 0 ? '#f4c3cb' : '#e9a7b4', alpha);
  ctx.beginPath(); ctx.moveTo(0, -10);
  ctx.bezierCurveTo(9, -8, 10, 6, 0, 11); ctx.bezierCurveTo(-10, 6, -9, -8, 0, -10); ctx.fill();
  ctx.restore();
}
function drawNote(x, y, s, col, alpha, kind = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = rgba(col, alpha); ctx.strokeStyle = rgba(col, alpha); ctx.lineWidth = 2.4;
  ctx.save(); ctx.rotate(-0.35); ctx.beginPath(); ctx.ellipse(0, 0, 8.5, 6, 0, 0, TAU); ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.moveTo(7.5, -2); ctx.lineTo(7.5, -38); ctx.stroke();
  if (kind === 1) { ctx.beginPath(); ctx.moveTo(7.5, -38); ctx.quadraticCurveTo(20, -28, 16, -14); ctx.stroke(); }
  ctx.restore();
}
