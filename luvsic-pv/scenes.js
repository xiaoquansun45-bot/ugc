'use strict';
/* ============================================================
   Scene functions + master timeline
   Designed section timing lives in PV_MARKS (bottom); the whole cut can be
   re-timed to the actual record with ?marks=… (see README).
   ============================================================ */
const DUR = 273; // designed length (≈ 4:33, the released length of Luv(sic) Part 2)

const lw29 = (() => { let c = null; return i => { if (!c) { ctx.font = font(29, F.serif); c = LINES.map(L => ctx.measureText(L.text).width); } return c[i]; }; })();
function camKeys(k, t) { const [cx, cy, lz, r] = keys(k, t); cam(cx, cy, Math.exp(lz), r); }
const LZ = Math.log;

/* ---------------- S1 : verse I — the letter ---------------- */
function lampOn(t) { return t < 10.6 ? 0 : t < 10.72 ? 0.9 : t < 10.86 ? 0.15 : t < 10.95 ? 0.8 : t < 11.05 ? 0.3 : 1; }
function calAt(t, t0, step = 1.2, dur = 0.45) {
  const u = (t - t0) / step; if (u < 0) return 0;
  const k = Math.floor(u); if (k >= 12) return 12;
  const p = clamp((u - k) * step / dur);
  return p >= 1 ? k + 1 : k + p;
}
function S1(t) {
  let d, sun = null, moon = null, season = null;
  if (t < 19) {
    d = t < 4 ? 0.55 : lerp(0.55, 0, E.inOut(prog(t, 4, 13)));
    const sp = E.inOut(prog(t, 4, 13.5)); sun = { x: lerp(1340, 1390, sp), y: lerp(380, 690, sp), r: 62 };
    const mp = E.inOut(prog(t, 12, 19)); moon = { x: lerp(1560, 1340, mp), y: lerp(640, 230, mp), a: clamp(mp * 3) };
  } else if (t < 34) {
    const u = (t - 19) / 5, ph = u % 1, k = Math.floor(u);
    d = 0.5 - 0.5 * Math.cos(TAU * ph);
    sun = { x: lerp(1000, 1680, ph), y: 640 - Math.sin(Math.PI * ph) * 420, r: 62 };
    const mph = (ph + 0.5) % 1; moon = { x: lerp(1000, 1680, mph), y: 640 - Math.sin(Math.PI * mph) * 410, a: 1 - d };
    const a = Math.min(1, ph * 5, (1 - ph) * 5);
    season = [k === 0 ? a : 0, k === 1 ? a : 0, k === 2 ? a : 0];
  } else { d = 0; moon = { x: 1340 + (t - 34) * 3, y: 230, a: 1 }; }

  const segs = [{ t0: 15.9, t1: 18.4, i: 0 }, { t0: 36.4, t1: 39.6, i: 1 }, { t0: 39.9, t1: 42.6, i: 2 }];
  segs.forEach(s => (s.w = lw29(s.i)));
  const pp = penPos(t, segs);
  const penTip = t > 42.6 ? [lerp(pp.tip[0], 420, E.inOut(prog(t, 42.7, 43.6))), lerp(pp.tip[1], 260, E.inOut(prog(t, 42.7, 43.6)))] : pp.tip;
  const st = {
    d, sun, moon, season, build: t, lamp: lampOn(t), growth: prog(t, 19.5, 33.5), cal: calAt(t, 19.3),
    lines: [prog(t, 15.9, 18.4), prog(t, 36.4, 39.6), prog(t, 39.9, 42.6), 0], pen: penTip,
  };
  ctx.save();
  camKeys([
    [0, 960, 540, 0, 0], [4, 960, 540, 0, 0], [12, 1120, 450, LZ(1.12), 0],
    [15.4, 880, 895, LZ(2.4), 0.03], [19.6, 880, 895, LZ(2.4), 0.03],
    [23.5, 990, 470, LZ(1.05), 0], [33.5, 990, 470, LZ(1.07), 0],
    [36.2, 880, 895, LZ(2.4), 0.03], [41.0, 880, 897, LZ(2.48), 0.035], [44.2, 880, 905, LZ(3.45), 0.05],
  ], t);
  drawRoom(t, st);
  if (t < 3.7) { // the record label becomes the setting sun
    const p = E.outQ(prog(t, 0, 3.6));
    ctx.fillStyle = PAL.sun; circle(1340, 380, Math.exp(lerp(LZ(2300), LZ(62), p))); ctx.fill();
  }
  ctx.restore();
  chapter('I', 'THE LETTER', t - 4.6, t - 13.2, false);
  subtitle('亲爱的你——', t - 15.9, t - 20.8, false);
  subtitle('四季流转，城市也换了模样', t - 23.5, t - 33.6, false);
  subtitle('于是我写，用我唯一会的方式', t - 36.4, t - 42.9, false);
  // ink line -> horizon of the hook
  const cover = E.inOut(prog(t, 42.9, 44.1));
  if (cover > 0) { ctx.fillStyle = rgba(PAL.paper, cover); ctx.fillRect(0, 0, W, H); }
  const lp = E.inOut(prog(t, 43.4, 44.9));
  if (lp > 0) {
    ctx.strokeStyle = rgba(PAL.ink); ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 540); ctx.lineTo(W * lp, 540); ctx.stroke();
  }
}

/* ---------------- Hooks (three variations of one typographic motif) ---------------- */
const HOOK = {
  1: { bg: [PAL.paper, PAL.paper], ink: PAL.ink, acc: PAL.sun, def: 'love, spelled the way it was felt.', zh: 'luv（原文如此）：照着心里的感觉去拼写的“爱”', tag: 'NOUN', word: 'luv (sic)', dark: true },
  2: { bg: ['#0f1627', '#1c2745'], ink: PAL.cream, acc: '#f3ead8', def: 'thus, exactly as written — mistakes and all.', zh: 'sic：原文如此——连同错误，一字不改', tag: 'ADVERB', word: 'sic', dark: false },
  3: { bg: ['#f8dcc2', '#f0a184'], ink: PAL.plum, acc: PAL.gold, def: 'what remains when the words run out.', zh: 'luv：当言语用尽，仍然留下的东西', tag: 'NOUN', word: 'luv (sic)', dark: true },
};
const RAIN = (() => { const r = rng(9); return Array.from({ length: 520 }, () => [r(), r(), r(), r()]); })();
function rain(t, k, col = '#c9d6f2', ang = 0.2) {
  const n = Math.round(RAIN.length * k);
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = RAIN[i];
    const sp = 1300 + c * 700, len = 16 + c * 34;
    const y = ((b * (H + 200) + t * sp) % (H + 200)) - 100;
    const x = a * (W + 400) - 200 - y * ang;
    ctx.strokeStyle = rgba(col, 0.12 + e * 0.22); ctx.lineWidth = 0.8 + c * 1.4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - len * ang, y + len); ctx.stroke();
  }
}
const PETALS = (() => { const r = rng(33); return Array.from({ length: 46 }, () => ({ x: r(), y: r(), v: 0.5 + r(), p: r() * TAU, s: 0.8 + r() * 0.9 })); })();
function petals(t, a, dir = -1) {
  if (a <= 0) return;
  for (const f of PETALS) {
    const x = ((f.x * (W + 200) + dir * t * 90 * f.v) % (W + 200) + W + 200) % (W + 200) - 100;
    const y = ((f.y * (H + 100) + t * 40 * f.v + Math.sin(t + f.p) * 30) % (H + 100)) - 50;
    drawPetal(x, y, f.s * 1.3, t * 1.5 + f.p, Math.sin(t * 2.2 + f.p), a * 0.9);
  }
}

function Hook(v, t) {
  const h = HOOK[v], C0 = { x: 1300, y: 520 }, R0 = 210;
  // background
  if (h.bg[0] === h.bg[1]) { ctx.fillStyle = h.bg[0]; ctx.fillRect(0, 0, W, H); }
  else { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, h.bg[0]); g.addColorStop(1, h.bg[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  const exit = t - 15.6;
  if (v === 3) { // slow god-rays
    ctx.save(); ctx.translate(C0.x, C0.y); ctx.rotate(t * 0.03);
    for (let i = 0; i < 14; i++) {
      ctx.rotate(TAU / 14); ctx.fillStyle = 'rgba(255,240,200,0.10)';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-60, -1600); ctx.lineTo(60, -1600); ctx.fill();
    }
    ctx.restore();
  }
  // emitted rings (sound / grooves / ripples)
  const cs = v === 1 ? E.outBack(prog(t, 1.0, 2.0)) : E.outBack(prog(t, 0.4, 1.5));
  for (let k = 0; k < 8; k++) {
    const age = ((t - 1.6 - k * 1.2) % 9.6 + 9.6) % 9.6;
    if (t - 1.6 - k * 1.2 < 0) continue;
    const p = age / 4.8; if (p > 1) continue;
    const r = R0 + E.out(p) * 760;
    ctx.strokeStyle = rgba(h.ink, 0.32 * (1 - p) * (1 - prog(exit, 0, 1.6))); ctx.lineWidth = 1.4;
    circle(C0.x, C0.y, r); ctx.stroke();
  }
  // orbit
  const oa = E.out(prog(t, 2.0, 3.4)) * (1 - prog(exit, 0.4, 1.6));
  if (oa > 0) {
    ctx.save(); ctx.translate(C0.x, C0.y); ctx.rotate(t * 0.12);
    ctx.setLineDash([3, 10]); ctx.strokeStyle = rgba(h.ink, 0.45 * oa); ctx.lineWidth = 1.5;
    circle(0, 0, 300); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = rgba(h.ink, oa); circle(300, 0, 6); ctx.fill();
    ctx.rotate(-t * 0.31 + 2); ctx.fillStyle = rgba(v === 2 ? PAL.sun : h.ink, oa * 0.8); circle(0, -360, 4); ctx.fill();
    ctx.restore();
  }
  // the circle (record label / moon / sun)
  if (cs > 0) {
    if (v !== 1) glow(C0.x, C0.y, R0 * 2.6, h.acc, 0.35);
    ctx.fillStyle = h.acc; circle(C0.x, C0.y, R0 * cs); ctx.fill();
    ctx.save(); ctx.translate(C0.x, C0.y); ctx.rotate(t * 0.25);
    const ia = clamp(cs) * (v === 2 ? 0.25 : 0.45);
    ctx.strokeStyle = rgba(v === 2 ? '#8c8aa6' : PAL.ink, ia * 0.6); ctx.lineWidth = 1.2;
    [0.86, 0.58].forEach(f => { circle(0, 0, R0 * f * cs); ctx.stroke(); });
    if (cs > 0.9) arcText('THUS · WAS · IT · WRITTEN · SIC · ERAT · SCRIPTUM · ', R0 * 0.72, 13, F.sans, '600', v === 2 ? '#6b6985' : PAL.ink, ia * 1.6);
    ctx.restore();
    ctx.fillStyle = rgba(v === 2 ? '#bdb6a6' : PAL.ink, 0.8 * clamp(cs)); circle(C0.x, C0.y, 6); ctx.fill();
  }
  if (v === 3) petals(t, E.out(prog(t, 0, 2)) * (1 - prog(exit, 2, 4)));
  // typography
  const bx = 250, by = 610;
  ctx.font = font(300, F.serif); const wl = ctx.measureText('luv').width;
  staggerText('luv', bx, by, t - 1.6, { size: 300, fam: F.serif, color: h.ink, stagger: 0.12, dur: 1.1, rise: 60, out: exit });
  const sx = bx + wl + 34; ctx.font = font(150, F.disp, '200');
  const wp = ctx.measureText('(').width, ws = ctx.measureText('sic').width;
  const pp = E.outQ(prog(t, 2.4, 3.5)), pa = pp * (1 - E.inQ(prog(exit, 0.2, 0.9)));
  plainText('(', sx + (1 - pp) * 90, by, { size: 150, fam: F.disp, weight: '200', color: h.acc === PAL.cream ? PAL.cream : (v === 2 ? PAL.cream : PAL.sun), alpha: pa });
  staggerText('sic', sx + wp + 6, by, t - 2.9, { size: 150, fam: F.disp, weight: '200', color: h.ink, spacing: lerp(30, 4, E.out(prog(t, 2.9, 4.2))), stagger: 0.09, out: exit - 0.1 });
  plainText(')', sx + wp + ws + 18 - (1 - pp) * 90, by, { size: 150, fam: F.disp, weight: '200', color: v === 2 ? PAL.cream : PAL.sun, alpha: pa });
  // rule (in hook 1 it is the ink line coming from the letter)
  let x0 = 255, x1 = 1020, y = 680;
  if (v === 1) {
    const q = E.inOut(prog(t, 0.0, 1.5));
    x0 = lerp(0, 255, q); x1 = lerp(W, 1020, q); y = lerp(540, 680, q);
  } else { const q = E.inOut(prog(t, 1.0, 2.2)); x1 = lerp(255, 1020, q); }
  const ra = 1 - E.inOut(prog(exit, 0.6, 1.6));
  if (ra > 0) {
    ctx.strokeStyle = rgba(h.ink, ra); ctx.lineWidth = v === 1 ? lerp(2.2, 1.4, prog(t, 0, 1.5)) : 1.4;
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(lerp(x0, x1, 1 - E.inOut(prog(exit, 0.6, 1.6)) * 0), y); ctx.stroke();
  }
  staggerText(`${h.word}  ·  /lʌv/  ·  ${h.tag}`, 258, 728, t - 4.6, { size: 17, fam: F.sans, weight: '500', color: h.ink, spacing: 5, stagger: 0.02, alpha: 0.65, out: exit - 0.2 });
  staggerText(h.def, 256, 790, t - 5.4, { size: 44, fam: F.serif, color: h.ink, stagger: 0.025, dur: 0.9, out: exit - 0.3 });
  subtitle(h.zh, t - 6.2, t - 15.4, h.dark);
  if (v === 2) rain(t, 0.6);
  }

/* ---------------- S3 : verse II — distance (the city) ---------------- */
const CITY = (() => {
  const r = rng(77), gen = (x0, x1, base, hmin, hmax, wmin, wmax, gap) => {
    const a = []; for (let x = x0; x < x1;) { const w = wmin + r() * (wmax - wmin); a.push({ x, w, h: hmin + r() * (hmax - hmin), base, s: r(), tank: r() < 0.35, ant: r() < 0.4 }); x += w + r() * gap; } return a;
  };
  return {
    far: gen(-300, 2700, 800, 160, 430, 60, 150, 12),
    mid: gen(-300, 2700, 885, 150, 360, 100, 180, 18),
    near: gen(-400, 2900, 1095, 110, 300, 150, 290, 30),
  };
})();
let BEAM = null;
const STARS = (() => { const r = rng(3); return Array.from({ length: 140 }, () => ({ x: r() * W, y: r() * 700 - 900, s: 0.5 + r() * 1.5, p: r() * TAU })); })();
function cityWindows(b, x, y, lvl, cw, ch, gx, gy, warm) {
  for (let yy = y + gy; yy < b.base - gy; yy += ch) {
    for (let xx = x + gx; xx < x + b.w - gx - 6; xx += cw) {
      const th = (Math.sin((xx - x) * 12.9898 + yy * 78.233 + b.s * 437.5) * 43758.5453) % 1;
      const thr = Math.abs(th);
      if (thr < lvl) { ctx.fillStyle = thr * 7 % 1 < 0.2 ? 'rgba(190,220,255,0.75)' : `rgba(255,${200 + (thr * 400 % 40) | 0},130,${warm})`; ctx.fillRect(xx, yy, cw * 0.38, ch * 0.42); }
    }
  }
}
function S3(t) {
  const n = E.inOut(prog(t, 1, 20));
  const sil = E.inOut(prog(t, 28, 32)) * (1 - E.inOut(prog(t, 37.5, 41.5)));
  const camX = lerp(0, 260, E.sine(prog(t, 0, 47)));
  const tilt = 820 * E.inOut(prog(t, 37.5, 47));
  const lvl = clamp(prog(t, 3, 18) * 0.36 * (1 - 0.8 * sil) + 0.24 * E.out(prog(t, 38.5, 43)));
  // sky
  const top = mix(mix('#2e3160', '#0b1022', n), '#05070f', prog(tilt, 0, 820) * 0.6);
  const midc = mix(mix('#a55d78', '#18213f', n), '#0f1426', sil * 0.6);
  const bot = mix(mix('#f2a06b', '#2c3358', n), '#1c2240', sil * 0.6);
  const g = ctx.createLinearGradient(0, -200 + tilt * 0.3, 0, 900 + tilt * 0.4);
  g.addColorStop(0, rgba(top)); g.addColorStop(0.6, rgba(midc)); g.addColorStop(1, rgba(bot));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // stars
  const sa = n * (1 - 0.6 * prog(t, 33, 38));
  for (const s of STARS) {
    const y = s.y + 1000 + tilt * 0.15;
    if (y < -5 || y > 760) continue;
    ctx.fillStyle = `rgba(255,248,230,${sa * (0.3 + 0.4 * Math.sin(t * 1.7 + s.p))})`; circle(s.x, y, s.s); ctx.fill();
  }
  // dusk stratus
  const sa2 = (1 - n) * 0.55;
  if (sa2 > 0.01) [[300, 260, 380], [900, 210, 300], [1500, 300, 420], [2100, 240, 300]].forEach(([x, y, w], i) => {
    const xx = x - camX * 0.1 - t * (4 + i);
    ctx.fillStyle = rgba('#f7b89a', sa2); ctx.beginPath(); ctx.ellipse(xx, y + tilt * 0.2, w, 7, 0, 0, TAU); ctx.fill();
  });
  // beams of light (rise behind the far skyline)
  const bp = E.out(prog(t, 31, 36));
  if (bp > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (!BEAM) {
      BEAM = document.createElement('canvas'); BEAM.width = 128; BEAM.height = 512;
      const bg = BEAM.getContext('2d'), id = bg.createImageData(128, 512);
      for (let y = 0; y < 512; y++) for (let x = 0; x < 128; x++) {
        const u = (x - 63.5) / 64, v = y / 511, core = Math.exp(-u * u * 40), halo = Math.exp(-u * u * 4) * 0.35;
        const a = (core + halo) * Math.pow(v, 0.8), k = (y * 128 + x) * 4;
        id.data[k] = 170; id.data[k + 1] = 200; id.data[k + 2] = 255; id.data[k + 3] = Math.min(255, a * 255);
      }
      bg.putImageData(id, 0, 0);
    }
    [1000, 1075].forEach((wx, i) => {
      const x = wx - camX * 0.25, base = 800 + tilt * 0.25, topY = lerp(base, -1700, bp);
      ctx.globalAlpha = (0.85 + 0.1 * Math.sin(t * 3 + i)) * 0.9;
      ctx.drawImage(BEAM, x - 90, topY, 180, base - topY);
      ctx.globalAlpha = 1;
    });
    ctx.restore();
  }
  // far layer
  const fcol = mix(mix('#c97a7e', '#2a3054', n), '#1c2140', sil * 0.5);
  for (const b of CITY.far) {
    const x = b.x - camX * 0.25; if (x > W || x + b.w < 0) continue;
    const y = b.base - b.h + tilt * 0.25;
    ctx.fillStyle = rgba(fcol); ctx.fillRect(x, y, b.w, b.h + 400);
    if (b.ant) { ctx.strokeStyle = rgba(fcol); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + b.w / 2, y); ctx.lineTo(x + b.w / 2, y - 50); ctx.stroke(); if (Math.sin(t * 4 + b.s * 10) > 0.2) { ctx.fillStyle = 'rgba(255,90,80,0.9)'; circle(x + b.w / 2, y - 50, 3); ctx.fill(); } }
  }
  // haze
  const hz = ctx.createLinearGradient(0, 640 + tilt * 0.3, 0, 900 + tilt * 0.3);
  hz.addColorStop(0, rgba(bot, 0)); hz.addColorStop(1, rgba(bot, 0.5));
  ctx.fillStyle = hz; ctx.fillRect(0, 600 + tilt * 0.3, W, 420);
  // mid layer
  const mcol = mix(mix('#5c3e5c', '#1b2140', n), '#121629', sil * 0.5);
  let yours = null;
  for (const b of CITY.mid) {
    const x = b.x - camX * 0.55; if (x > W + 100 || x + b.w < -100) continue;
    const y = b.base - b.h + tilt * 0.55;
    ctx.fillStyle = rgba(mcol); ctx.fillRect(x, y, b.w, b.h + 600);
    ctx.fillStyle = rgba(mix(mcol, '#ffffff', 0.06)); ctx.fillRect(x, y, 4, b.h);
    ctx.save(); ctx.translate(0, tilt * 0.55); cityWindows({ ...b, base: b.base }, b.x - camX * 0.55, b.base - b.h, lvl, 20, 26, 12, 16, 0.85); ctx.restore();
    if (!yours && b.x > 520) yours = { x: x + 30, y: y + 44, w: 16, h: 14 };
  }
  // elevated train
  const ty = 930 + tilt * 0.75;
  ctx.fillStyle = rgba(mix('#2a2238', '#0e1122', n)); ctx.fillRect(0, ty, W, 16);
  for (let px = (-camX * 0.75) % 170; px < W; px += 170) ctx.fillRect(px, ty, 14, 200);
  const tp = prog(t, 6, 17);
  if (tp > 0 && tp < 1) {
    const tx0 = lerp(2500, -1500, tp) - camX * 0.75;
    for (let c = 0; c < 6; c++) {
      const x = tx0 + c * 168;
      ctx.fillStyle = rgba(mix('#3c3452', '#161a2e', n)); rrect(x, ty - 40, 162, 38, 8); ctx.fill();
      ctx.fillStyle = `rgba(255,220,160,${0.4 + 0.5 * n})`; ctx.fillRect(x + 10, ty - 32, 142, 12);
      ctx.fillStyle = rgba(mix('#3c3452', '#161a2e', n));
      for (let k = 1; k < 6; k++) ctx.fillRect(x + 10 + k * 24, ty - 32, 3, 12);
    }
    glow(tx0 - 10, ty - 22, 60, '#fff2c8', 0.5 * n);
  }
  // near layer
  const ncol = mix(mix('#2d1f33', '#0b0e1c', n), '#080a14', sil * 0.4);
  let mine = null;
  for (const b of CITY.near) {
    const x = b.x - camX; if (x > W + 100 || x + b.w < -100) continue;
    const y = b.base - b.h + tilt;
    ctx.fillStyle = rgba(ncol); ctx.fillRect(x, y, b.w, b.h + 900);
    if (b.tank) {
      const tx = x + b.w * 0.25;
      ctx.fillRect(tx, y - 52, 46, 40);
      ctx.beginPath(); ctx.moveTo(tx - 4, y - 52); ctx.lineTo(tx + 23, y - 72); ctx.lineTo(tx + 50, y - 52); ctx.fill();
      ctx.strokeStyle = rgba(ncol); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx + 6, y - 12); ctx.lineTo(tx + 6, y); ctx.moveTo(tx + 40, y - 12); ctx.lineTo(tx + 40, y); ctx.stroke();
    }
    if (b.ant) { ctx.strokeStyle = rgba(ncol); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + b.w - 30, y); ctx.lineTo(x + b.w - 30, y - 70); ctx.moveTo(x + b.w - 44, y - 50); ctx.lineTo(x + b.w - 16, y - 50); ctx.stroke(); }
    ctx.save(); ctx.translate(0, tilt); cityWindows(b, b.x - camX, b.base - b.h, lvl * 0.7, 34, 40, 20, 24, 0.9); ctx.restore();
    if (!mine && b.x > 1350) mine = { x: x + 40, y: y + 52, w: 30, h: 24 };
  }
  // the two windows
  const hw = E.out(prog(t, 9, 12));
  const pulse = 1 + 0.6 * Math.exp(-Math.pow((t - 27.4) * 2.2, 2));
  [[yours, 0.9], [mine, 1.0]].forEach(([wnd, k]) => {
    if (!wnd || hw <= 0) return;
    const P = wnd === yours ? pulse : 1;
    glow(wnd.x + wnd.w / 2, wnd.y + wnd.h / 2, 120 * P, '#ffc070', 0.8 * hw * k * (1 - sil * 0.4));
    ctx.fillStyle = rgba('#ffd590', hw); ctx.fillRect(wnd.x, wnd.y, wnd.w, wnd.h);
  });
  // dashed arc + paper plane (the letter crossing the city)
  if (yours && mine) {
    const A = [mine.x + mine.w / 2, mine.y], B = [yours.x + yours.w / 2, yours.y], Cc = [(A[0] + B[0]) / 2, Math.min(A[1], B[1]) - 330];
    const bez = u => [(1 - u) * (1 - u) * A[0] + 2 * (1 - u) * u * Cc[0] + u * u * B[0], (1 - u) * (1 - u) * A[1] + 2 * (1 - u) * u * Cc[1] + u * u * B[1]];
    const dp = E.inOut(prog(t, 13, 18.5)), fa = 1 - prog(t, 27.5, 30);
    if (dp > 0 && fa > 0) {
      ctx.strokeStyle = rgba('#ffd9a0', 0.95 * fa); ctx.lineWidth = 3; ctx.setLineDash([2, 11]); ctx.lineCap = 'round';
      ctx.beginPath(); for (let i = 0; i <= 80 * dp; i++) { const q = bez(i / 80); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); ctx.setLineDash([]);
    }
    const fp = E.inOut(prog(t, 18.5, 27.2));
    if (fp > 0 && fp < 1) {
      const q = bez(fp), q2 = bez(Math.min(1, fp + 0.01));
      drawPlane(q[0], q[1], lerp(0.9, 0.3, fp), Math.atan2(q2[1] - q[1], q2[0] - q[0]));
    }
  }
  // clouds overhead (seen on tilt)
  if (tilt > 10) {
    const cy0 = -380 + tilt * 0.95;
    for (let i = 0; i < 16; i++) {
      const x = ((i * 173 + 40 - camX * 0.9 - t * 8) % 2400 + 2400) % 2400 - 240, r = 160 + (i * 53 % 90);
      const lit2 = Math.exp(-Math.pow((x - (1040 - camX * 0.25)) / 300, 2)) * bp;
      ctx.fillStyle = rgba(mix('#141b33', '#5a6a99', lit2 * 0.7)); ctx.beginPath(); ctx.ellipse(x, cy0 + (i % 3) * 30, r, r * 0.42, 0, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = '#141b33'; ctx.fillRect(0, cy0 - 1200, W, 1200);
    glow(1040 - camX * 0.25, cy0 + 20, 380, '#a9c3ff', 0.4 * bp);
  }
  // rain
  rain(t, E.inOut(prog(t, 33, 40)) * 0.9);
  // overlays
  chapter('II', 'DISTANCE', t - 3.0, t - 11.5, false);
  const cap = (en, t0, t1, y) => { staggerText(en, 140, y, t - t0, { size: 58, fam: F.serif, color: PAL.cream, stagger: 0.03, dur: 1.0, out: t - t1 }); };
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 18;
  cap('between your window and mine', 12.4, 21, 230);
  cap('the night the sky fell silent', 28.6, 35.5, 230);
  cap('and still, we kept the lights on', 38.4, 44.4, 230);
  ctx.restore();
  subtitle('在你的窗与我的窗之间', t - 12.6, t - 21, false);
  subtitle('那一夜，天空沉默不语', t - 28.8, t - 35.5, false);
  subtitle('可我们，仍让灯火亮着', t - 38.6, t - 44.4, false);
}

/* ---------------- S5 : verse III — the melody (flight to dawn) ---------------- */
function cloudBand(t, baseY, speed, col, rim, scale, seed) {
  const period = 2400, off = ((t * speed) % period + period) % period;
  const r = rng(seed), bumps = [];
  for (let x = 0; x < period;) { const rad = (60 + r() * 90) * scale; bumps.push([x, rad, r()]); x += rad * (0.9 + r() * 0.6); }
  ctx.fillStyle = rgba(rim);
  for (const pass of [0, 1]) {
    if (pass === 1) ctx.fillStyle = rgba(col);
    for (let rep = -1; rep <= 1; rep++) for (const [bx, rad, k] of bumps) {
      const x = bx - off + rep * period; if (x < -300 || x > W + 300) continue;
      circle(x, baseY - rad * 0.35 + k * 20 * scale + pass * 4, rad); ctx.fill();
    }
  }
  ctx.fillRect(0, baseY, W, H - baseY + 10);
}
function S5(t) {
  const dawn = E.inOut(prog(t, 12, 40));
  const top = mix3('#0c1124', '#1c2350', '#5776a8', dawn), midc = mix3('#1a2242', '#5a4c7e', '#e7a38f', dawn), hor = mix3('#2b3157', '#e08b86', '#f9d48e', dawn);
  const push = 1 + 0.4 * E.inQ(prog(t, 40.5, 47));
  const SUN = { x: 1300, y: lerp(990, 610, E.out(prog(t, 27, 40))), r: 112 };
  ctx.save(); ctx.translate(SUN.x, SUN.y); ctx.scale(push, push); ctx.translate(-SUN.x, -SUN.y);
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, rgba(top)); g.addColorStop(0.6, rgba(midc)); g.addColorStop(1, rgba(hor));
  ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
  const sa = clamp(1 - dawn * 1.4);
  for (const s of STARS) { ctx.fillStyle = `rgba(255,248,230,${sa * (0.3 + 0.5 * Math.sin(t * 1.9 + s.p))})`; circle(s.x, s.y + 920, s.s); ctx.fill(); }
  // moon
  const ma = 1 - E.inOut(prog(t, 18, 32));
  if (ma > 0) { glow(1500, 230 - t * 2, 170, '#f3ead8', 0.3 * ma); ctx.fillStyle = rgba('#f3ead8', ma); circle(1500, 230 - t * 2, 56); ctx.fill(); }
  // sun
  if (t > 26) {
    glow(SUN.x, SUN.y, 640, '#ffd48a', 0.55 * prog(t, 26, 34));
    ctx.save(); ctx.translate(SUN.x, SUN.y); ctx.rotate(t * 0.04);
    for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); ctx.fillStyle = `rgba(255,236,190,${0.08 * prog(t, 30, 38)})`; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-40, -1400); ctx.lineTo(40, -1400); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = mix('#f6b54a', '#f7c55e', dawn) && rgba(mix('#f09a52', '#f6c35a', dawn)); circle(SUN.x, SUN.y, SUN.r); ctx.fill();
  }
  // cloud sea (4 parallax bands)
  cloudBand(t, 790, 30, mix3('#232a4c', '#6b5a86', '#f0b9a2', dawn), mix3('#323a66', '#c08a9e', '#ffe3c0', dawn), 1.0, 1);
  cloudBand(t, 860, 70, mix3('#1d2342', '#574a74', '#e4a08f', dawn), mix3('#2c335c', '#a77a95', '#ffd6b8', dawn), 1.2, 2);
  // the plane + its trail
  const px = 760 + Math.sin(t * 0.5) * 50, py = 440 + Math.sin(t * 0.8) * 24;
  const m = E.inOut(prog(t, 15, 18.5)) * (1 - E.inOut(prog(t, 30, 33)));
  const A = 26 + 10 * Math.sin(t * 0.7);
  const waveY = x => { const env = clamp((px - 40 - x) / 260); return py + 8 + env * A * (1 - 0.75 * m) * (Math.sin(x * 0.018 + t * 3.1) * 0.6 + Math.sin(x * 0.041 - t * 2.3) * 0.3 + Math.sin(x * 0.007 + t * 0.9) * 0.35); };
  const trailA = E.out(prog(t, 0.5, 3));
  const lineCol = mix(PAL.cream, '#fff7ea', dawn);
  for (let li = -2; li <= 2; li++) {
    const off = li * 14 * m, a = li === 0 ? 0.85 : 0.55 * m;
    if (a <= 0.01) continue;
    ctx.strokeStyle = rgba(lineCol, a * trailA); ctx.lineWidth = li === 0 ? 2.4 : 1.4;
    ctx.beginPath();
    for (let x = px - 40; x > -40; x -= 6) { const y = waveY(x) + off * clamp((px - 40 - x) / 160); x === px - 40 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.stroke();
  }
  // notes ride the staff, then take off as birds
  for (let j = 0; j < 30; j++) {
    const s0 = 16.2 + j * 0.42; if (s0 > 29) break;
    const age = t - s0; if (age < 0) continue;
    const nx0 = px - 70 - age * 180;
    const idx = (j * 3) % 5 - 2;
    const ny0 = waveY(nx0) + idx * 14 * m - 6;
    if (age < 1.7) {
      drawNote(nx0, ny0, 1.0, lineCol, E.out(clamp(age * 3)) * (1 - clamp((age - 1.4) / 0.3)), j % 3 === 0 ? 1 : 0);
    }
    if (age > 1.4) {
      const ba = age - 1.4, lx = px - 70 - 1.4 * 180, ly = waveY(lx) + idx * 14 * m - 6;
      const bx = lx + ba * (150 + (j % 4) * 55) + ba * ba * 18, by = ly - ba * (55 + (j % 5) * 22) - ba * ba * 6;
      if (by > -60) drawBird(bx, by, 0.7 + Math.min(ba, 3) * 0.12, t * 10 + j, mix(lineCol, '#3a2c48', dawn * 0.85), clamp((ba) * 3));
    }
  }
  drawPlane(px, py, 1.15, Math.cos(t * 0.8) * 0.08 - 0.05, '#fbf7ef', mix('#9a98b8', '#e0b7a6', dawn));
  // front cloud bands
  cloudBand(t, 960, 140, mix3('#171c36', '#463c62', '#d88f84', dawn), mix3('#262c52', '#8c6886', '#ffcfae', dawn), 1.4, 3);
  cloudBand(t, 1060, 260, mix3('#11152a', '#3a3254', '#c97c77', dawn), mix3('#1f2444', '#76577a', '#f8bc9c', dawn), 1.7, 4);
  petals(t, E.out(prog(t, 21, 25)) * (1 - prog(t, 44, 47)), -1);
  ctx.restore();
  chapter('III', 'THE MELODY', t - 2.4, t - 11, false);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 18;
  const cap = (en, t0, t1) => staggerText(en, 140, 230, t - t0, { size: 58, fam: F.serif, color: PAL.cream, stagger: 0.03, dur: 1.0, out: t - t1 });
  cap('a beat to carry what words can’t', 4.2, 12.2);
  cap('every record, a letter back to you', 17.4, 25.4);
  cap('and out of the silence — a melody', 31.0, 39.2);
  ctx.restore();
  subtitle('让节拍，承载言语承载不了的', t - 4.4, t - 12.2, false);
  subtitle('每一张唱片，都是寄回给你的信', t - 17.6, t - 25.4, false);
  subtitle('而从沉默里，长出了旋律', t - 31.2, t - 39.2, false);
}

/* ---------------- S7 : outro — sealed, sent, the record ends ---------------- */
function S7(t, gT) {
  if (t >= 26) return recordOutro(t - 26, gT);
  const segs = [{ t0: 2.4, t1: 5.2, i: 3 }]; segs.forEach(s => (s.w = lw29(s.i)));
  const pp = penPos(t, segs);
  const fly = E.inOut(prog(t, 14.4, 20.4));
  const env = t < 7.0 ? null : {
    y: lerp(720, 0, E.out(prog(t, 7.0, 8.2))), paperDrop: lerp(0, 26, E.inOut(prog(t, 8.2, 9.1))), paperVisible: true,
    flap: lerp(-1, 1, E.inOut(prog(t, 9.2, 10.2))), seal: prog(t, 10.35, 11.05), addr: prog(t, 11.1, 12.2),
  };
  const st = {
    d: 1, sun: { x: 1560, y: 204, r: 46 }, birds: true, growth: 1, cal: 12, lamp: 0,
    lines: [1, 1, 1, prog(t, 2.4, 5.2)], pen: t < 6.2 ? pp.tip : [lerp(pp.tip[0], 330, E.inOut(prog(t, 6.2, 7))), pp.tip[1]],
    fold: prog(t, 6.0, 7.2), env, noPaper: t >= 14.4,
  };
  const envAt = () => {
    const u = fly, A = [PAPER.x, PAPER.y], Cc = [1020, 520], B = [1560, 208];
    const x = (1 - u) * (1 - u) * A[0] + 2 * (1 - u) * u * Cc[0] + u * u * B[0], y = (1 - u) * (1 - u) * A[1] + 2 * (1 - u) * u * Cc[1] + u * u * B[1];
    ctx.save(); ctx.translate(x, y); ctx.rotate(PAPER.rot + Math.sin(u * 7) * 0.12 + u * 0.3); ctx.scale(lerp(1, 0.08, E.inQ(u)), lerp(1, 0.08, E.inQ(u)));
    const e = { y: 0, paperDrop: 0, paperVisible: false, flap: 1, seal: 1, addr: 1 };
    envelopeBack(e); envelopeFront(e); ctx.restore();
  };
  if (t >= 14.4) { if (fly < 0.62) st.envOut = envAt; else if (fly < 0.995) st.envIn = envAt; }
  ctx.save();
  if (t < 20) camKeys([[0, 880, 895, LZ(2.4), 0.03], [11.8, 880, 895, LZ(2.4), 0.03], [15.6, 990, 470, LZ(1.05), 0], [20, 1180, 420, LZ(1.3), 0]], t);
  else { const q = prog(t, 20, 26); cam(lerp(1180, 1560, E.out(q)), lerp(420, 204, E.out(q)), Math.exp(lerp(LZ(1.3), LZ(34), E.inQ(q))), 0); }
  drawRoom(t, st);
  ctx.restore();
  if (t > 25.3) { ctx.fillStyle = rgba(PAL.sun, E.inOut(prog(t, 25.3, 26))); ctx.fillRect(0, 0, W, H); }
  chapter('IV', 'SIGNED, WITH LUV', t - 2.0, t - 12.5, false);
  subtitle('—— 带着爱，（原文如此）', t - 2.6, t - 6.6, false);
  subtitle('寄往你所在的任何地方', t - 11.2, t - 17, false);
}

/* ---------------- master ---------------- */
const SCENES = [
  { a: 0, b: 22, fn: t => S0(t) },
  { a: 22, b: 67, fn: t => S1(t) },
  { a: 67, b: 87, fn: t => Hook(1, t) },
  { a: 85, b: 132, fn: t => S3(t) },
  { a: 130, b: 152, fn: t => Hook(2, t) },
  { a: 150, b: 197, fn: t => S5(t) },
  { a: 195, b: 217, fn: t => Hook(3, t) },
  { a: 215, b: 273, fn: (t, g) => S7(t, g) },
];
const IRIS = { 85: [1300, 520], 130: [960, 300], 150: [1300, 520], 195: [1300, 610], 215: [1300, 520] };
let VIG = null;
function buildVignette() {
  VIG = document.createElement('canvas'); VIG.width = W; VIG.height = H;
  const g = VIG.getContext('2d'), gr = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(10,6,12,0.28)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
function render(T) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const act = SCENES.filter(s => T >= s.a && T < s.b);
  if (!act.length) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); return; }
  const A = act[0];
  ctx.save(); A.fn(T - A.a, T); ctx.restore();
  if (act.length > 1) {
    const B = act[1], c = IRIS[B.a] || [W / 2, H / 2];
    const p = E.inOut(prog(T, B.a, A.b));
    const maxR = Math.hypot(Math.max(c[0], W - c[0]), Math.max(c[1], H - c[1]));
    const r = maxR * p;
    ctx.save(); circle(c[0], c[1], r); ctx.clip(); B.fn(T - B.a, T); ctx.restore();
    ctx.strokeStyle = rgba(PAL.cream, 0.8 * (1 - p)); ctx.lineWidth = 3; circle(c[0], c[1], r); ctx.stroke();
  }
  ctx.drawImage(VIG, 0, 0);
}
/* time-warp: re-time the cut to the real record without touching any scene.
   PV_MARKS are the designed section boundaries; pass the record's real boundaries as
   index.html?marks=0,22,67,... (same 9 numbers: intro, verse1, hook1, verse2, hook2, verse3, hook3, outro, end). */
const PV_MARKS = [0, 22, 67, 87, 132, 152, 197, 217, 273];
const SONG_MARKS = (() => {
  const q = new URLSearchParams(location.search).get('marks');
  const m = q ? q.split(',').map(Number) : null;
  return m && m.length === PV_MARKS.length && m.every((v, i) => i === 0 || v > m[i - 1]) ? m : PV_MARKS;
})();
function warp(T) {
  for (let i = 0; i < SONG_MARKS.length - 1; i++)
    if (T < SONG_MARKS[i + 1] || i === SONG_MARKS.length - 2)
      return lerp(PV_MARKS[i], PV_MARKS[i + 1], (T - SONG_MARKS[i]) / (SONG_MARKS[i + 1] - SONG_MARKS[i]));
}
window.renderFrame = f => render(warp(f / FPS));
window.renderTime = t => render(t);
window.TOTAL_FRAMES = Math.round(SONG_MARKS[SONG_MARKS.length - 1] * FPS);
window.ready = (async () => {
  await Promise.all([
    document.fonts.load(font(30, F.serif)), document.fonts.load(font(30, F.serifR)),
    document.fonts.load(font(30, F.disp, '200')), document.fonts.load(font(30, F.sans, '300')), document.fonts.load(font(30, F.sans, '500')),
    document.fonts.load(font(30, F.sans, '600')), document.fonts.load(font(30, F.zh)),
  ]);
  buildDisc(); buildVignette();
  return true;
})();
