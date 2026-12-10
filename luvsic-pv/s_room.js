'use strict';
/* ============================================================
   The room: verse I (S1) and the first half of the outro (S7)
   world coordinates == screen coordinates at camera z=1
   ============================================================ */
const WIN = { x0: 1020, y0: 110, x1: 1660, y1: 600 };
const PAPER = { x: 880, y: 905, w: 560, h: 330, rot: -0.05 };
const LINES = [
  { text: 'Dear you —', x: -235, y: -95 },
  { text: 'seasons turned, and the city changed;', x: -235, y: -35 },
  { text: 'so I write, the only way I know.', x: -235, y: 25 },
  { text: '— with luv (sic)', x: 20, y: 92 },
];
const MONTHS = [['SEP', 2001], ['OCT', 2001], ['NOV', 2001], ['DEC', 2001], ['JAN', 2002], ['FEB', 2002], ['MAR', 2002],
  ['APR', 2002], ['MAY', 2002], ['JUN', 2002], ['JUL', 2002], ['AUG', 2002], ['SEP', 2002]];

const CITY_IN = (() => {
  const r = rng(11), far = [], near = [];
  for (let x = WIN.x0 - 20; x < WIN.x1 + 20;) { const w = 40 + r() * 55; far.push({ x, w, h: 70 + r() * 120, seed: r() }); x += w + 2 + r() * 8; }
  for (let x = WIN.x0 - 30; x < WIN.x1 + 20;) { const w = 50 + r() * 70; near.push({ x, w, h: 34 + r() * 70, seed: r() }); x += w - 4 + r() * 10; }
  return { far, near, towers: [{ x: 1110, w: 48, h: 300 }, { x: 1420, w: 62, h: 345 }, { x: 1575, w: 40, h: 250 }] };
})();
const STARS_IN = (() => { const r = rng(5); return Array.from({ length: 60 }, () => ({ x: lerp(WIN.x0, WIN.x1, r()), y: lerp(WIN.y0, 470, r()), s: 0.6 + r() * 1.6, p: r() * TAU })); })();
const FALL = (() => { const r = rng(21); return Array.from({ length: 46 }, () => ({ x: r(), y: r(), v: 0.6 + r() * 0.8, p: r() * TAU, s: 0.7 + r() * 0.7 })); })();

function skyCols(d) {
  return [
    mix3('#10162c', '#6e5a8c', '#7fb0d0', d),
    mix3('#1c2444', '#e3896d', '#b7d2dc', d),
    mix3('#343a62', '#f6c58c', '#ece2cb', d),
  ];
}
function nightTint(c, d, k = 0.7) { return mix(c, mix(c, '#1a2140', 0.85), (1 - d) * k); }
const lit = (seed, lvl) => ((seed * 9301 + 49297) % 233280) / 233280 < lvl;

/* ---------- window view ---------- */
function windowView(t, st) {
  const { d } = st;
  ctx.save();
  ctx.beginPath(); ctx.rect(WIN.x0, WIN.y0, WIN.x1 - WIN.x0, WIN.y1 - WIN.y0); ctx.clip();
  const [c0, c1, c2] = skyCols(d);
  const g = ctx.createLinearGradient(0, WIN.y0, 0, WIN.y1);
  g.addColorStop(0, rgba(c0)); g.addColorStop(0.55, rgba(c1)); g.addColorStop(1, rgba(c2));
  ctx.fillStyle = g; ctx.fillRect(WIN.x0, WIN.y0, WIN.x1 - WIN.x0, WIN.y1 - WIN.y0);
  // stars
  const sa = clamp(1 - d * 2.4);
  if (sa > 0) for (const s of STARS_IN) { ctx.fillStyle = `rgba(255,248,230,${sa * (0.35 + 0.45 * Math.sin(t * 2 + s.p))})`; circle(s.x, s.y, s.s); ctx.fill(); }
  // moon
  if (st.moon && st.moon.a > 0) {
    const m = st.moon;
    glow(m.x, m.y, 120, '#f3ead8', 0.22 * m.a);
    ctx.fillStyle = rgba('#f3ead8', m.a); circle(m.x, m.y, 30); ctx.fill();
    ctx.fillStyle = rgba('#d9cdb6', 0.6 * m.a); circle(m.x - 8, m.y - 6, 6); ctx.fill(); circle(m.x + 9, m.y + 8, 4); ctx.fill();
  }
  // a few soft clouds by day
  if (d > 0.4) {
    const ca = (d - 0.4) / 0.6 * 0.7;
    [[1120, 190, 1.0], [1470, 150, 0.8], [1300, 260, 0.6]].forEach(([x, y, s], i) => {
      const xx = x + ((t * (6 + i * 3)) % 300) - 150;
      ctx.fillStyle = `rgba(255,252,245,${ca})`;
      ctx.beginPath(); ctx.ellipse(xx, y, 70 * s, 14 * s, 0, 0, TAU); ctx.ellipse(xx + 30 * s, y - 10 * s, 40 * s, 16 * s, 0, 0, TAU); ctx.fill();
    });
  }
  // sun
  if (st.sun) {
    const s = st.sun;
    glow(s.x, s.y, s.r * 5, '#ffc58a', 0.35 + 0.25 * (1 - Math.abs(d - 0.5) * 2));
    ctx.fillStyle = PAL.sun; circle(s.x, s.y, s.r); ctx.fill();
  }
  // birds (outro)
  if (st.birds) {
    for (let i = 0; i < 4; i++) {
      const bx = WIN.x0 + ((t * (28 + i * 6) + i * 170) % 760) - 60, by = 210 + i * 34 + Math.sin(t + i) * 10;
      drawBird(bx, by, 0.55 - i * 0.06, t * 9 + i, '#3a3550', 0.75);
    }
  }
  // skyline
  const fc = mix(c2, '#2b3150', 0.55), nc = mix(c2, '#1b1f33', 0.8);
  const lvl = clamp(0.75 - d * 1.2);
  for (const b of CITY_IN.far) {
    ctx.fillStyle = rgba(fc); ctx.fillRect(b.x, WIN.y1 - b.h, b.w, b.h);
  }
  CITY_IN.towers.forEach((tw, i) => {
    const gp = st.growth != null ? clamp((st.growth - i * 0.22) / 0.56) : 0;
    const h = tw.h * E.inOut(gp);
    if (h > 1) {
      ctx.fillStyle = rgba(mix(fc, '#20253f', 0.35)); ctx.fillRect(tw.x, WIN.y1 - h, tw.w, h);
      ctx.fillStyle = rgba(mix(c2, '#ffffff', 0.2), 0.25); ctx.fillRect(tw.x, WIN.y1 - h, 3, h);
      for (let yy = WIN.y1 - h + 14; yy < WIN.y1 - 6; yy += 16)
        for (let xx = tw.x + 8; xx < tw.x + tw.w - 6; xx += 12)
          if (lit((xx * 7 + yy * 13) | 0, lvl)) { ctx.fillStyle = 'rgba(255,214,150,0.85)'; ctx.fillRect(xx, yy, 5, 7); }
    }
    if (gp > 0.02 && gp < 0.98) { // crane
      const ca = Math.min(1, gp * 8, (1 - gp) * 8);
      const top = WIN.y1 - h - 40;
      ctx.strokeStyle = rgba('#f1b14a', 0.9 * ca); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(tw.x + tw.w / 2, WIN.y1); ctx.lineTo(tw.x + tw.w / 2, top);
      ctx.moveTo(tw.x + tw.w / 2 - 30, top + 4); ctx.lineTo(tw.x + tw.w / 2 + 70, top + 4);
      ctx.moveTo(tw.x + tw.w / 2 + 52, top + 4); ctx.lineTo(tw.x + tw.w / 2 + 52, top + 30 + Math.sin(t * 2) * 6); ctx.stroke();
    }
  });
  for (const b of CITY_IN.near) {
    const y = WIN.y1 - b.h;
    ctx.fillStyle = rgba(nc); ctx.fillRect(b.x, y, b.w, b.h);
    for (let yy = y + 10; yy < WIN.y1 - 6; yy += 15)
      for (let xx = b.x + 7; xx < b.x + b.w - 6; xx += 12)
        if (lit((xx * 3 + yy * 17 + b.seed * 1000) | 0, lvl)) { ctx.fillStyle = 'rgba(255,205,135,0.9)'; ctx.fillRect(xx, yy, 5, 6); }
  }
  // seasons through the window
  if (st.season) {
    const [la, sa2, pa] = st.season, Wd = WIN.x1 - WIN.x0, Hd = WIN.y1 - WIN.y0;
    for (const f of FALL) {
      const yy = WIN.y0 + ((f.y * Hd + t * 70 * f.v) % (Hd + 40)) - 20;
      const xx = WIN.x0 + ((f.x * Wd + Math.sin(t * 1.2 + f.p) * 30 + t * 18) % Wd);
      if (la > 0) { ctx.save(); ctx.translate(xx, yy); ctx.rotate(t * 2 + f.p); ctx.fillStyle = rgba(f.p > 3 ? '#d9773f' : '#c9a23d', la); ctx.beginPath(); ctx.ellipse(0, 0, 7 * f.s, 3.5 * f.s, 0, 0, TAU); ctx.fill(); ctx.restore(); }
      if (sa2 > 0) { ctx.fillStyle = rgba('#ffffff', 0.85 * sa2); circle(xx, yy, 2.5 * f.s); ctx.fill(); }
      if (pa > 0) drawPetal(xx, yy, 0.7 * f.s, t + f.p, Math.sin(t * 3 + f.p), pa);
    }
  }
  if (st.envIn) st.envIn();
  ctx.restore();
}

function windowFrame(st) {
  const d = st.d, fr = rgba(nightTint('#efe7da', d, 0.75)), sh = rgba(nightTint('#c9bca8', d, 0.75));
  const { x0, y0, x1, y1 } = WIN, th = 24;
  ctx.fillStyle = fr;
  ctx.fillRect(x0 - th, y0 - th, x1 - x0 + th * 2, th); ctx.fillRect(x0 - th, y0, th, y1 - y0);
  ctx.fillRect(x1, y0, th, y1 - y0);
  ctx.fillRect(1334, y0, 12, y1 - y0); ctx.fillRect(x0, 324, x1 - x0, 12);
  ctx.fillStyle = sh; ctx.fillRect(x0, y0, x1 - x0, 5); ctx.fillRect(x0, y0, 5, y1 - y0); ctx.fillRect(1346, y0, 4, y1 - y0); ctx.fillRect(x0, 336, x1 - x0, 4);
  // sill
  ctx.fillStyle = fr; ctx.fillRect(x0 - 44, y1, x1 - x0 + 88, 26);
  ctx.fillStyle = sh; ctx.fillRect(x0 - 44, y1 + 22, x1 - x0 + 88, 6);
  // glass sheen
  ctx.fillStyle = `rgba(255,255,255,${0.05 + 0.05 * st.d})`;
  ctx.beginPath(); ctx.moveTo(1060, 600); ctx.lineTo(1160, 110); ctx.lineTo(1210, 110); ctx.lineTo(1110, 600); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1400, 600); ctx.lineTo(1500, 110); ctx.lineTo(1520, 110); ctx.lineTo(1420, 600); ctx.fill();
}

function curtains(t, st) {
  const d = st.d;
  ctx.strokeStyle = rgba(nightTint('#3b3030', d)); ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(900, 84); ctx.lineTo(1780, 84); ctx.stroke();
  ctx.fillStyle = rgba(nightTint('#3b3030', d)); circle(896, 84, 9); ctx.fill(); circle(1784, 84, 9); ctx.fill();
  const drawC = (xL, xR, dir) => {
    const sway = Math.sin(t * 0.7) * 6;
    const base = nightTint('#c9785c', d), dark = nightTint('#9c543f', d);
    ctx.fillStyle = rgba(base);
    ctx.beginPath(); ctx.moveTo(xL, 84); ctx.lineTo(xR, 84);
    ctx.bezierCurveTo(xR + dir * 6, 300, xR + sway + dir * 12, 500, xR + sway, 650);
    ctx.lineTo(xL + sway * 0.5, 650); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = rgba(dark, 0.55); ctx.lineWidth = 3;
    for (let i = 1; i < 4; i++) {
      const x = lerp(xL, xR, i / 4);
      ctx.beginPath(); ctx.moveTo(x, 92); ctx.bezierCurveTo(x + 4, 300, x + sway * 0.6 + dir * 6, 480, x + sway * 0.8, 646); ctx.stroke();
    }
    ctx.fillStyle = rgba(dark, 0.6); ctx.fillRect(Math.min(xL, xR), 640, Math.abs(xR - xL) + 10, 10);
  };
  drawC(936, 1046, 1); drawC(1744, 1634, -1);
}

function plant(t, d, s) {
  withScale(1580, 600, s, () => {
    ctx.fillStyle = rgba(nightTint('#3f6b56', d)); ctx.strokeStyle = rgba(nightTint('#2f5444', d)); ctx.lineWidth = 2;
    [[-0.9, 42], [-0.45, 56], [0, 62], [0.5, 52], [0.95, 40]].forEach(([a, L], i) => {
      ctx.save(); ctx.translate(1580, 560); ctx.rotate(a + Math.sin(t * 0.9 + i) * 0.04);
      ctx.beginPath(); ctx.ellipse(0, -L / 2, 11, L / 2, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -L + 6); ctx.stroke(); ctx.restore();
    });
    ctx.fillStyle = rgba(nightTint('#c66d4a', d));
    ctx.beginPath(); ctx.moveTo(1552, 556); ctx.lineTo(1608, 556); ctx.lineTo(1600, 600); ctx.lineTo(1560, 600); ctx.fill();
    ctx.fillStyle = rgba(nightTint('#a95a3b', d)); ctx.fillRect(1548, 552, 64, 10);
  });
}

/* ---------- inside props (drawn in day colours, then lit) ---------- */
function calendar(t, st, s) {
  withScale(240, 138, s, () => {
    ctx.strokeStyle = '#7a6a5a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(240, 140); ctx.lineTo(170, 168); ctx.moveTo(240, 140); ctx.lineTo(310, 168); ctx.stroke();
    ctx.fillStyle = '#5c4a3c'; circle(240, 138, 4); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(156, 172, 186, 232);
    const page = (i, x, y) => {
      const [m, yr] = MONTHS[Math.min(i, MONTHS.length - 1)];
      ctx.fillStyle = '#fbf6ec'; ctx.fillRect(150, 165, 180, 232);
      ctx.fillStyle = rgba(PAL.ink); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.font = font(46, F.disp, '300'); ctx.fillText(m, 240, 250);
      ctx.font = font(15, F.sans, '500'); ctx.fillStyle = rgba(PAL.sun); ctx.fillText(String(yr), 240, 276);
      for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) {
        ctx.fillStyle = (r * 7 + c + i) % 11 === 0 ? rgba(PAL.sun, 0.9) : 'rgba(34,38,58,0.28)';
        circle(176 + c * 21.5, 304 + r * 19, 3.2); ctx.fill();
      }
    };
    const f = st.cal || 0, k = Math.floor(f), p = f - k;
    if (p > 0 && k < MONTHS.length - 1) {
      page(k + 1);
      ctx.save(); ctx.translate(240, 165); ctx.scale(1, Math.max(0.001, 1 - E.inQ(p))); ctx.translate(-240, -165);
      page(k); ctx.fillStyle = `rgba(0,0,0,${0.25 * p})`; ctx.fillRect(150, 165, 180, 232); ctx.restore();
    } else page(k);
    ctx.fillStyle = PAL.sun; ctx.fillRect(150, 160, 180, 14);
    ctx.fillStyle = '#3a3030'; circle(205, 164, 4); ctx.fill(); circle(275, 164, 4); ctx.fill();
  });
}
function photo(s) {
  withScale(660, 275, s, () => {
    ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(566, 208, 204, 154);
    ctx.fillStyle = '#4a3a33'; ctx.fillRect(560, 200, 200, 150);
    ctx.fillStyle = '#f3ecdf'; ctx.fillRect(572, 212, 176, 126);
    ctx.save(); ctx.beginPath(); ctx.rect(586, 224, 148, 102); ctx.clip();
    const g = ctx.createLinearGradient(0, 224, 0, 326); g.addColorStop(0, '#f2c7a0'); g.addColorStop(1, '#e8a07e');
    ctx.fillStyle = g; ctx.fillRect(586, 224, 148, 102);
    ctx.fillStyle = '#f6e1b9'; circle(690, 272, 16); ctx.fill();
    ctx.fillStyle = '#5f6b8a'; ctx.beginPath(); ctx.ellipse(660, 340, 110, 40, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2c2f45';
    [[640, 292], [664, 290]].forEach(([x, y]) => { circle(x, y, 6); ctx.fill(); rrect(x - 7, y + 6, 14, 24, 6); ctx.fill(); });
    ctx.restore();
  });
}
function desk() {
  const g = ctx.createLinearGradient(0, 730, 0, 1400);
  g.addColorStop(0, '#9a6a4e'); g.addColorStop(1, '#7a5240');
  ctx.fillStyle = g; ctx.fillRect(-600, 730, W + 1200, 900);
  ctx.strokeStyle = 'rgba(60,30,20,0.09)'; ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const y = 760 + i * 42;
    ctx.beginPath(); ctx.moveTo(-600, y);
    for (let x = -600; x <= W + 600; x += 80) ctx.lineTo(x, y + Math.sin(x * 0.006 + i * 1.7) * 6);
    ctx.stroke();
  }
  ctx.fillStyle = '#6c4636'; ctx.fillRect(-600, 726, W + 1200, 8);
  const sg = ctx.createLinearGradient(0, 734, 0, 780); sg.addColorStop(0, 'rgba(40,20,10,0.35)'); sg.addColorStop(1, 'rgba(40,20,10,0)');
  ctx.fillStyle = sg; ctx.fillRect(-600, 734, W + 1200, 46);
}
const SHADE = { x: 455, y: 528, rot: -0.62 };
function lamp(s, on) {
  withScale(250, 830, s, () => {
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(262, 842, 96, 22, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2f4d4b'; ctx.beginPath(); ctx.ellipse(250, 830, 82, 20, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3b605d'; ctx.beginPath(); ctx.ellipse(250, 824, 82, 18, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = on > 0.5 ? PAL.gold : '#8a7a5a'; circle(300, 826, 6); ctx.fill();
    ctx.strokeStyle = '#2f4d4b'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(250, 820); ctx.lineTo(292, 610); ctx.lineTo(SHADE.x - 24, SHADE.y - 22); ctx.stroke();
    ctx.fillStyle = '#c99a4b'; circle(292, 610, 11); ctx.fill();
    ctx.save(); ctx.translate(SHADE.x, SHADE.y); ctx.rotate(SHADE.rot);
    ctx.fillStyle = '#2f4d4b';
    ctx.beginPath(); ctx.moveTo(-24, -48); ctx.lineTo(24, -48); ctx.lineTo(74, 42); ctx.lineTo(-74, 42); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3b605d'; ctx.beginPath(); ctx.moveTo(-24, -48); ctx.lineTo(0, -48); ctx.lineTo(-10, 42); ctx.lineTo(-74, 42); ctx.fill();
    ctx.fillStyle = on > 0.05 ? rgba(mix('#6b5a3a', '#fff1c9', on)) : '#3a3a2e';
    ctx.beginPath(); ctx.ellipse(0, 42, 74, 12, 0, 0, TAU); ctx.fill();
    ctx.restore();
  });
}
function lampLight(on, d) {
  const I = on * (1 - 0.75 * d);
  if (I <= 0.01) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const ca = Math.cos(SHADE.rot), sa = Math.sin(SHADE.rot);
  const P = (x, y) => [SHADE.x + x * ca - y * sa, SHADE.y + x * sa + y * ca];
  const a = P(-70, 44), b = P(70, 44);
  const g = ctx.createLinearGradient(SHADE.x, SHADE.y, 900, 960);
  g.addColorStop(0, `rgba(255,196,120,${0.16 * I})`); g.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(1260, 1040); ctx.lineTo(560, 1180); ctx.closePath(); ctx.fill();
  const pg = ctx.createRadialGradient(840, 930, 20, 840, 930, 560);
  pg.addColorStop(0, `rgba(255,190,110,${0.14 * I})`); pg.addColorStop(0.5, `rgba(255,160,80,${0.06 * I})`); pg.addColorStop(1, 'rgba(255,150,70,0)');
  ctx.fillStyle = pg; ctx.fillRect(200, 400, 1300, 900);
  glow((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 170, '#ffd9a0', 0.55 * I);
  const wg = ctx.createRadialGradient(420, 520, 10, 420, 520, 700);
  wg.addColorStop(0, `rgba(255,170,100,${0.16 * I})`); wg.addColorStop(1, 'rgba(255,150,80,0)');
  ctx.fillStyle = wg; ctx.fillRect(-300, -200, 1500, 1200);
  ctx.restore();
}
function mug(t, s) {
  withScale(1290, 930, s, () => {
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(1298, 934, 70, 14, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#d9cbb5'; ctx.lineWidth = 12; circle(1350, 875, 24); ctx.stroke();
    ctx.fillStyle = '#e6dac6'; rrect(1238, 826, 104, 106, 16); ctx.fill();
    ctx.fillStyle = '#d3c4ac'; ctx.fillRect(1238, 900, 104, 10);
    ctx.fillStyle = '#e6dac6'; ctx.beginPath(); ctx.ellipse(1290, 828, 52, 12, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#4a2c20'; ctx.beginPath(); ctx.ellipse(1290, 830, 44, 8, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = rgba(PAL.sun); ctx.fillRect(1270, 860, 40, 4);
    ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const x0 = 1270 + i * 20, ph = t * 1.3 + i * 2.1;
      ctx.strokeStyle = `rgba(255,255,255,${0.28})`;
      ctx.beginPath();
      for (let k = 0; k <= 20; k++) {
        const yy = 815 - k * 6, xx = x0 + Math.sin(ph + k * 0.35) * (4 + k * 0.6);
        k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
      }
      ctx.stroke();
    }
  });
}
function turntable(t, s) {
  withScale(1630, 950, s, () => {
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(1640, 955, 170, 18, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3a2f2b'; rrect(1480, 880, 300, 72, 8); ctx.fill();
    ctx.fillStyle = '#4a3c36'; ctx.fillRect(1480, 880, 300, 10);
    ctx.fillStyle = '#d8cbb6'; circle(1740, 918, 8); ctx.fill(); circle(1712, 918, 5); ctx.fill();
    ctx.fillStyle = '#151518'; ctx.beginPath(); ctx.ellipse(1608, 874, 118, 24, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1;
    for (let r = 0.45; r < 1; r += 0.12) { ctx.beginPath(); ctx.ellipse(1608, 874, 118 * r, 24 * r, 0, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = PAL.sun; ctx.beginPath(); ctx.ellipse(1608, 874, 36, 8, 0, 0, TAU); ctx.fill();
    const a = t * 0.555 * TAU;
    ctx.fillStyle = PAL.ink; circle(1608 + Math.cos(a) * 24, 874 + Math.sin(a) * 5, 3); ctx.fill();
    ctx.strokeStyle = '#cfc6b8'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(1752, 862); ctx.lineTo(1700, 870); ctx.lineTo(1664, 884); ctx.stroke();
    ctx.fillStyle = '#2a2a2e'; circle(1752, 862, 9); ctx.fill();
  });
}

/* ---------- paper + pen ---------- */
function penPos(t, segs) {
  const rest = [300, 70];
  const lineStart = i => [LINES[i].x - 2, LINES[i].y - 8];
  let best = null;
  for (let s = 0; s < segs.length; s++) {
    const g = segs[s];
    if (t >= g.t0 && t <= g.t1) {
      const p = (t - g.t0) / (g.t1 - g.t0);
      return { tip: [LINES[g.i].x + g.w * p, LINES[g.i].y - 8 + Math.sin(t * 34) * 4.5 - Math.abs(Math.sin(t * 9)) * 3], writing: true };
    }
  }
  for (let s = 0; s < segs.length; s++) {
    const g = segs[s];
    if (t < g.t0 && t > g.t0 - 0.8) { const prev = s > 0 && segs[s - 1].t1 > g.t0 - 1.2 ? [LINES[segs[s - 1].i].x + segs[s - 1].w, LINES[segs[s - 1].i].y - 8] : rest; best = { from: prev, to: lineStart(g.i), p: E.inOut((t - (g.t0 - 0.8)) / 0.8) }; break; }
    if (t > g.t1 && t < g.t1 + 0.8) { const nxt = segs[s + 1]; if (nxt && nxt.t0 < g.t1 + 1.2) continue; best = { from: [LINES[g.i].x + g.w, LINES[g.i].y - 8], to: rest, p: E.inOut((t - g.t1) / 0.8) }; break; }
  }
  if (best) return { tip: [lerp(best.from[0], best.to[0], best.p), lerp(best.from[1], best.to[1], best.p) - Math.sin(best.p * Math.PI) * 30], writing: false };
  return { tip: rest, writing: false };
}
function drawPen(x, y) {
  for (let pass = 0; pass < 2; pass++) {
    ctx.save(); ctx.translate(x, y);
    if (pass === 0) { ctx.translate(6, 9); ctx.globalAlpha *= 0.16; }
    ctx.rotate(-0.95);
    const k = pass === 0;
    ctx.fillStyle = k ? '#000' : '#d8b25a';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(26, -8); ctx.lineTo(26, 8); ctx.closePath(); ctx.fill();
    if (!k) { ctx.strokeStyle = '#7a5a20'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(22, 0); ctx.stroke(); }
    ctx.fillStyle = k ? '#000' : '#1b1e2c'; rrect(24, -10, 40, 20, 5); ctx.fill();
    ctx.fillStyle = k ? '#000' : '#273352'; rrect(62, -13, 170, 26, 12); ctx.fill();
    if (!k) {
      ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(70, -9, 150, 4);
      ctx.fillStyle = '#d8b25a'; ctx.fillRect(62, -13, 6, 26); ctx.fillRect(196, -13, 4, 26);
    }
    ctx.restore();
  }
}
function paper(t, st) {
  const P = PAPER;
  ctx.save(); ctx.translate(P.x, P.y); ctx.rotate(P.rot);
  const fold = st.fold || 0, sy = lerp(1, 0.34, E.inOut(fold));
  const env = st.env;
  if (env && !st.noPaper) envelopeBack(env);
  const py = env ? env.paperDrop : 0;
  if (!st.noPaper && (!env || env.paperVisible)) {
    ctx.save(); ctx.translate(0, py); ctx.scale(1, sy);
    ctx.fillStyle = 'rgba(30,15,10,0.22)'; ctx.fillRect(-P.w / 2 + 8, -P.h / 2 + 12, P.w, P.h);
    ctx.fillStyle = PAL.paper; ctx.fillRect(-P.w / 2, -P.h / 2, P.w, P.h);
    const ra = 0.32 * (1 - fold);
    ctx.strokeStyle = `rgba(110,140,175,${ra})`; ctx.lineWidth = 1;
    for (let y = -95; y <= 100; y += 60) { ctx.beginPath(); ctx.moveTo(-250, y + 6); ctx.lineTo(260, y + 6); ctx.stroke(); }
    ctx.strokeStyle = `rgba(210,110,100,${ra})`; ctx.beginPath(); ctx.moveTo(-246, -150); ctx.lineTo(-246, 150); ctx.stroke();
    ctx.font = font(15, F.serif); ctx.fillStyle = rgba(PAL.ink, 0.5 * (1 - fold)); ctx.textAlign = 'right';
    ctx.fillText('Sept. 2002', 255, -132); ctx.textAlign = 'left';
    ctx.font = font(29, F.serif);
    st.lines.forEach((p, i) => {
      if (p <= 0) return;
      const L = LINES[i], w = ctx.measureText(L.text).width;
      ctx.save(); ctx.beginPath(); ctx.rect(L.x - 10, L.y - 40, (w + 12) * p + 4, 60); ctx.clip();
      ctx.fillStyle = rgba(i === 3 ? '#8a3b2a' : PAL.ink, 0.92 * (1 - fold * 0.6)); ctx.fillText(L.text, L.x, L.y);
      ctx.restore();
    });
    if (fold > 0.02) {
      ctx.strokeStyle = `rgba(0,0,0,${0.12 * fold})`; ctx.lineWidth = 2;
      [-P.h / 6, P.h / 6].forEach(y => { ctx.beginPath(); ctx.moveTo(-P.w / 2, y); ctx.lineTo(P.w / 2, y); ctx.stroke(); });
      ctx.fillStyle = `rgba(0,0,0,${0.06 * fold})`; ctx.fillRect(-P.w / 2, -P.h / 6, P.w, P.h / 3);
    }
    ctx.restore();
  }
  if (env && !st.noPaper) envelopeFront(env);
  if (st.pen) drawPen(st.pen[0], st.pen[1]);
  ctx.restore();
}
/* envelope, in paper-local coordinates */
const ENV = { w: 600, h: 300 };
function envelopeBack(e) {
  ctx.save(); ctx.translate(0, e.y);
  ctx.fillStyle = 'rgba(30,15,10,0.22)'; ctx.fillRect(-ENV.w / 2 + 8, -ENV.h / 2 + 12, ENV.w, ENV.h);
  ctx.fillStyle = '#e2d2b6'; ctx.fillRect(-ENV.w / 2, -ENV.h / 2, ENV.w, ENV.h);
  if (e.flap < 0) flap(e.flap);
  ctx.restore();
}
function envelopeFront(e) {
  ctx.save(); ctx.translate(0, e.y);
  const hw = ENV.w / 2, hh = ENV.h / 2;
  ctx.fillStyle = '#ecdfc6';
  ctx.beginPath(); ctx.moveTo(-hw, -hh + 40); ctx.lineTo(0, 30); ctx.lineTo(hw, -hh + 40); ctx.lineTo(hw, hh); ctx.lineTo(-hw, hh); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,90,60,0.25)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-hw, hh); ctx.lineTo(-40, 10); ctx.moveTo(hw, hh); ctx.lineTo(40, 10); ctx.stroke();
  ctx.fillStyle = '#e6d8bd';
  ctx.beginPath(); ctx.moveTo(-hw, hh); ctx.lineTo(0, 40); ctx.lineTo(hw, hh); ctx.closePath(); ctx.fill();
  // address hint
  ctx.font = font(22, F.serif); ctx.fillStyle = rgba(PAL.ink, 0.55 * e.addr); ctx.textAlign = 'center';
  ctx.fillText('to: you, wherever you are', 0, hh - 36);
  if (e.flap >= 0) flap(e.flap);
  if (e.seal > 0) {
    const s = lerp(1.9, 1, E.outBack(e.seal));
    ctx.save(); ctx.translate(0, 12 * Math.max(0, e.flap)); ctx.scale(s, s); ctx.globalAlpha *= clamp(e.seal * 3);
    ctx.fillStyle = '#a8432f';
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, r = 36 + Math.sin(i * 2.7) * 3; i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.fill();
    ctx.fillStyle = PAL.sun; circle(0, 0, 26); ctx.fill();
    ctx.strokeStyle = 'rgba(90,25,15,0.45)'; ctx.lineWidth = 1.2;
    [22, 17, 12].forEach(r => { circle(0, 0, r); ctx.stroke(); });
    ctx.fillStyle = 'rgba(90,25,15,0.6)'; circle(0, 0, 4); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
function flap(f) {
  const hw = ENV.w / 2, hh = ENV.h / 2;
  ctx.save(); ctx.translate(0, -hh); ctx.scale(1, f === 0 ? 0.001 : f);
  ctx.fillStyle = f < 0 ? '#d4c1a0' : '#efe3cb';
  ctx.beginPath(); ctx.moveTo(-hw, 0); ctx.lineTo(hw, 0); ctx.lineTo(0, 178); ctx.closePath(); ctx.fill();
  if (f > 0) { ctx.strokeStyle = 'rgba(120,90,60,0.25)'; ctx.lineWidth = 1.5; ctx.stroke(); }
  ctx.restore();
}

/* ---------- full room ---------- */
function drawRoom(t, st) {
  const b = st.build == null ? 99 : st.build;
  // wall
  ctx.fillStyle = '#e3d3bd'; ctx.fillRect(-600, -600, W + 1200, 1340);
  ctx.fillStyle = 'rgba(120,90,60,0.05)';
  for (let x = -600; x < W + 600; x += 56) ctx.fillRect(x, -600, 22, 1330);
  ctx.fillStyle = '#cdb99d'; ctx.fillRect(-600, 60, W + 1200, 6);
  calendar(t, st, pop(b, 0.9));
  photo(pop(b, 1.15));
  desk();
  paper(t, st);
  lamp(pop(b, 1.4), st.lamp);
  mug(t, pop(b, 1.7));
  turntable(t, pop(b, 2.0));
  // global time-of-day light (multiply)
  ctx.save(); ctx.globalCompositeOperation = 'multiply';
  const base = mix3('#3b4676', '#f0c8aa', '#ffffff', st.d), LI = st.lamp * (1 - 0.75 * st.d);
  const mg = ctx.createRadialGradient(830, 890, 30, 760, 820, 980);
  mg.addColorStop(0, rgba(mix(base, '#fff0d8', LI * 0.95))); mg.addColorStop(0.32, rgba(mix(base, '#f6cf9f', LI * 0.75)));
  mg.addColorStop(0.7, rgba(mix(base, '#c99c86', LI * 0.35))); mg.addColorStop(1, rgba(base));
  ctx.fillStyle = mg; ctx.fillRect(-600, -600, W + 1200, 2200);
  ctx.restore();
  lampLight(st.lamp, st.d);
  // daylight spill
  if (st.d > 0.3) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const a = (st.d - 0.3) / 0.7 * 0.12;
    const g = ctx.createLinearGradient(0, 600, 0, 1100); g.addColorStop(0, `rgba(255,236,200,${a})`); g.addColorStop(1, 'rgba(255,236,200,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(WIN.x0, 626); ctx.lineTo(WIN.x1, 626); ctx.lineTo(1480, 1200); ctx.lineTo(640, 1200); ctx.fill();
    ctx.restore();
  }
  windowView(t, st);
  windowFrame(st);
  curtains(t, st);
  plant(t, st.d, pop(b, 2.3));
  if (st.envOut) st.envOut();
}
