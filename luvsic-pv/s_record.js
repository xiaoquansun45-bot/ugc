'use strict';
/* ============================================================
   Vinyl record: intro (S0) and the record half of the outro
   ============================================================ */
let DISC = null;
const DISC_S = 1400, DISC_R = 680;
function buildDisc() {
  const c = document.createElement('canvas'); c.width = c.height = DISC_S;
  const g = c.getContext('2d'); g.translate(DISC_S / 2, DISC_S / 2);
  g.fillStyle = '#111114'; g.beginPath(); g.arc(0, 0, DISC_R, 0, TAU); g.fill();
  const r = rng(7);
  for (let rr = DISC_R * 0.35; rr < DISC_R * 0.985; rr += 2.1) {
    g.strokeStyle = `rgba(255,255,255,${0.02 + r() * 0.045})`; g.lineWidth = 0.8;
    g.beginPath(); g.arc(0, 0, rr, 0, TAU); g.stroke();
  }
  [0.47, 0.58, 0.69, 0.8, 0.9].forEach(f => {
    g.strokeStyle = 'rgba(0,0,0,0.8)'; g.lineWidth = 4;
    g.beginPath(); g.arc(0, 0, DISC_R * f, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.07)'; g.lineWidth = 1;
    g.beginPath(); g.arc(0, 0, DISC_R * f + 3, 0, TAU); g.stroke();
  });
  g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 3;
  g.beginPath(); g.arc(0, 0, DISC_R - 2, 0, TAU); g.stroke();
  DISC = c;
}

function drawRecord(cx, cy, R, ang, o = {}) {
  const { textAlpha = 1, shadow = 1 } = o;
  if (shadow) {
    const g = ctx.createRadialGradient(cx + R * 0.05, cy + R * 0.09, R * 0.85, cx + R * 0.05, cy + R * 0.09, R * 1.22);
    g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; circle(cx + R * 0.05, cy + R * 0.09, R * 1.22); ctx.fill();
  }
  const s = R / DISC_R;
  ctx.drawImage(DISC, cx - DISC_S / 2 * s, cy - DISC_S / 2 * s, DISC_S * s, DISC_S * s);
  // static sheen (light doesn't rotate with the record)
  const cg = ctx.createConicGradient(-0.75, cx, cy);
  const st = [[0, 0], [0.07, 0.13], [0.15, 0], [0.5, 0], [0.57, 0.09], [0.65, 0], [1, 0]];
  st.forEach(([p, a]) => cg.addColorStop(p, `rgba(255,240,225,${a})`));
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.arc(cx, cy, R * 0.975, 0, TAU); ctx.arc(cx, cy, R * 0.345, 0, TAU, true); ctx.fill('evenodd');
  drawLabel(cx, cy, R * 0.33, ang, textAlpha);
}

function drawLabel(cx, cy, lr, ang, textAlpha) {
  ctx.fillStyle = PAL.sun; circle(cx, cy, lr); ctx.fill();
  if (textAlpha <= 0.01) return;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
  // subtle inner shading
  const g = ctx.createRadialGradient(-lr * 0.3, -lr * 0.3, 0, 0, 0, lr);
  g.addColorStop(0, `rgba(255,220,190,${0.18 * textAlpha})`); g.addColorStop(1, `rgba(120,40,20,${0.12 * textAlpha})`);
  ctx.fillStyle = g; circle(0, 0, lr); ctx.fill();
  ctx.strokeStyle = rgba(PAL.ink, 0.35 * textAlpha); ctx.lineWidth = Math.max(1, lr * 0.008);
  circle(0, 0, lr * 0.93); ctx.stroke(); circle(0, 0, lr * 0.6); ctx.stroke();
  arcText('LUV(SIC) PT.2 · NUJABES FEAT. SHING02 · HYDEOUT PRODUCTIONS · SIDE A · ', lr * 0.8, lr * 0.072, F.sans, '600', PAL.ink, 0.75 * textAlpha);
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.font = font(lr * 0.3, F.serif); ctx.fillStyle = rgba(PAL.ink, 0.92 * textAlpha);
  ctx.fillText('Luv(sic)', 0, -lr * 0.12);
  ctx.font = font(lr * 0.085, F.sans, '500'); ctx.fillStyle = rgba(PAL.ink, 0.7 * textAlpha);
  ctx.fillText('PART  2', 0, lr * 0.08);
  ctx.font = font(lr * 0.07, F.sans, '400');
  ctx.fillText('33⅓ RPM', 0, lr * 0.4);
  ctx.restore();
  ctx.fillStyle = rgba('#0d0d10', textAlpha); circle(cx, cy, lr * 0.055); ctx.fill();
  ctx.fillStyle = rgba('#b9b0a2', textAlpha * 0.6); circle(cx, cy, lr * 0.03); ctx.fill();
}

function drawTonearm(cx, cy, R, a) {
  const px = cx + R * 1.12, py = cy - R * 0.78, L = R * 1.534;
  for (let pass = 0; pass < 2; pass++) {
    ctx.save();
    if (pass === 0) { ctx.translate(R * 0.035, R * 0.06); ctx.globalAlpha *= 0.4; }
    const shadow = pass === 0;
    // base
    ctx.fillStyle = shadow ? '#000' : '#2b2a30'; circle(px, py, R * 0.15); ctx.fill();
    if (!shadow) {
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2; circle(px, py, R * 0.15); ctx.stroke();
      ctx.fillStyle = '#d8d0c3'; circle(px, py, R * 0.075); ctx.fill();
      ctx.fillStyle = '#8f877c'; circle(px, py, R * 0.03); ctx.fill();
    }
    ctx.translate(px, py); ctx.rotate(a);
    // counterweight
    ctx.fillStyle = shadow ? '#000' : '#3a3940';
    rrect(-R * 0.055, -R * 0.3, R * 0.11, R * 0.16, R * 0.02); ctx.fill();
    // tube
    const lg = ctx.createLinearGradient(-R * 0.02, 0, R * 0.02, 0);
    lg.addColorStop(0, '#9c968e'); lg.addColorStop(0.5, '#f2ece2'); lg.addColorStop(1, '#8a847c');
    ctx.strokeStyle = shadow ? '#000' : lg; ctx.lineWidth = R * 0.03; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -R * 0.15); ctx.lineTo(0, L * 0.86); ctx.lineTo(-R * 0.06, L * 0.96); ctx.stroke();
    // headshell
    ctx.save(); ctx.translate(-R * 0.06, L * 0.97); ctx.rotate(0.5);
    ctx.fillStyle = shadow ? '#000' : '#26252b'; rrect(-R * 0.045, -R * 0.03, R * 0.09, R * 0.13, R * 0.015); ctx.fill();
    if (!shadow) { ctx.fillStyle = PAL.sun; ctx.fillRect(-R * 0.045, R * 0.07, R * 0.09, R * 0.012); }
    ctx.restore();
    ctx.restore();
  }
}

/* record spin angle with spin-up / spin-down, integrated numerically */
function spinAngle(t, up0, up1, down0 = 1e9, down1 = 1e9) {
  const w = 0.555 * TAU;
  let a = 0; const dt = 1 / 60;
  for (let s = 0; s < t; s += dt) {
    const k = E.inOut(prog(s, up0, up1)) * (1 - E.inOut(prog(s, down0, down1)));
    a += w * k * Math.min(dt, t - s);
  }
  return a;
}

const DUST = (() => { const r = rng(42); return Array.from({ length: 70 }, () => ({ x: r() * W, y: r() * H, s: 0.6 + r() * 2.2, v: 4 + r() * 14, p: r() * TAU })); })();
function dust(t, alpha = 1) {
  for (const d of DUST) {
    const x = (d.x + Math.sin(t * 0.3 + d.p) * 30 + t * d.v * 0.5) % W;
    const y = (d.y - t * d.v + H * 10) % H;
    const a = (0.25 + 0.25 * Math.sin(t * 1.3 + d.p)) * alpha;
    ctx.fillStyle = `rgba(255,226,190,${a})`; circle(x, y, d.s); ctx.fill();
  }
}
function recordBg() {
  const g = ctx.createRadialGradient(620, 260, 0, 760, 420, 1500);
  g.addColorStop(0, '#2c2532'); g.addColorStop(0.55, '#17141c'); g.addColorStop(1, '#0b0a0e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function cornerHud(t, alpha) {
  if (alpha <= 0) return;
  const c = PAL.cream;
  plainText('SIDE A', 120, 90, { size: 14, weight: '500', color: c, alpha: 0.55 * alpha, spacing: 6 });
  plainText('33⅓ RPM', W - 120, 90, { size: 14, weight: '500', color: c, alpha: 0.55 * alpha, spacing: 6, align: 'right' });
  const sec = Math.max(0, t), mm = String(Math.floor(sec / 60)).padStart(2, '0'), ss = String(Math.floor(sec % 60)).padStart(2, '0');
  plainText(`${mm}:${ss}`, W - 120, H - 80, { size: 14, weight: '400', color: c, alpha: 0.45 * alpha, spacing: 4, align: 'right' });
  plainText('HYDEOUT PRODUCTIONS', 120, H - 80, { size: 14, weight: '400', color: c, alpha: 0.45 * alpha, spacing: 6 });
}

/* ---------------- S0 : intro ---------------- */
function S0(t) {
  recordBg();
  const R = 400;
  const [rx] = keys([[0, 960], [7.2, 960], [9.6, 1250], [14.8, 1250], [17.2, 960]], t);
  const ang = spinAngle(t, 1.2, 5.5);
  const zp = prog(t, 17.0, 22);
  const z = Math.exp(Math.log(13) * E.inQ(zp) * (0.6 + 0.4 * zp));
  ctx.save();
  ctx.translate(rx, 540); ctx.scale(z, z); ctx.translate(-rx, -540);
  dust(t, (1 - zp) * E.out(prog(t, 0, 3)));
  // drawing-on circle guide
  const dr = E.inOut(prog(t, 0.2, 2.4));
  if (t < 3.2) {
    ctx.strokeStyle = rgba(PAL.cream, 0.6 * (1 - prog(t, 2.2, 3.2))); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(rx, 540, R, -Math.PI / 2, -Math.PI / 2 + TAU * dr); ctx.stroke();
    ctx.fillStyle = rgba(PAL.sun, 0.9 * (1 - prog(t, 2.2, 3.2)));
    const ea = -Math.PI / 2 + TAU * dr; circle(rx + Math.cos(ea) * R, 540 + Math.sin(ea) * R, 5); ctx.fill();
  }
  const ap = E.outQ(prog(t, 1.4, 3.6));
  if (ap > 0) {
    ctx.save(); ctx.globalAlpha = ap;
    withScale(rx, 540, 0.92 + 0.08 * ap, () => drawRecord(rx, 540, R, ang, { textAlpha: 1 - prog(t, 18.6, 20.6) }));
    ctx.restore();
  }
  // tonearm: swings in, lands with a little settle
  const ta = lerp(-0.42, 0.452, E.outBack(prog(t, 4.0, 6.4)));
  const armIn = E.out(prog(t, 2.6, 4.2));
  if (armIn > 0) {
    ctx.save(); ctx.globalAlpha = armIn * (1 - prog(t, 18, 19.5));
    ctx.translate((1 - armIn) * 260, -(1 - armIn) * 120);
    drawTonearm(rx, 540, R, ta);
    ctx.restore();
  }
  ctx.restore();

  cornerHud(t, E.out(prog(t, 3, 5)) * (1 - prog(t, 16, 17.5)));
  // title block
  const tx = 150, out = t - 14.6;
  staggerText('LUV(SIC)', tx, 470, t - 7.6, { size: 138, fam: F.disp, weight: '200', color: PAL.cream, spacing: 20, stagger: 0.07, dur: 1.1, rise: 40, out });
  staggerText('part 2', tx + 6, 560, t - 8.6, { size: 70, fam: F.serif, color: PAL.sun, stagger: 0.06, dur: 1.0, rise: 24, out: out - 0.15 });
  const lw = 540 * E.inOut(prog(t, 9.0, 10.4)) * (1 - E.inOut(prog(t, 14.8, 15.8)));
  ctx.strokeStyle = rgba(PAL.cream, 0.5); ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(tx + 4, 610); ctx.lineTo(tx + 4 + lw, 610); ctx.stroke();
  staggerText('NUJABES  feat.  SHING02', tx + 4, 660, t - 9.8, { size: 25, fam: F.sans, weight: '300', color: PAL.cream, spacing: 7, stagger: 0.025, alpha: 0.85, out: out - 0.3 });
  staggerText('HYDEOUT PRODUCTIONS  —  2002', tx + 4, 700, t - 10.6, { size: 16, fam: F.sans, weight: '400', color: PAL.cream, spacing: 6, stagger: 0.02, alpha: 0.45, out: out - 0.4 });
  staggerText('an unofficial motion graphics PV', tx + 4, 760, t - 11.4, { size: 24, fam: F.serif, color: PAL.cream, stagger: 0.02, alpha: 0.6, out: out - 0.5 });
  // final: pure label orange
  if (zp > 0.94) { ctx.fillStyle = rgba(PAL.sun, E.inOut(prog(zp, 0.94, 1))); ctx.fillRect(0, 0, W, H); }
}

/* ---------------- outro record (S7 second half), local t from 0 ---------------- */
function recordOutro(t, gT) {
  recordBg();
  const R = 400;
  const [rx] = keys([[0, 960], [4.6, 960], [7.2, 1250]], t);
  const ang = spinAngle(t, 0, 0.001, 10.5, 18);
  const zp = prog(t, 0, 5.2);
  const z = Math.exp(Math.log(13) * (1 - E.outQ(zp)));
  ctx.save();
  ctx.translate(rx, 540); ctx.scale(z, z); ctx.translate(-rx, -540);
  dust(gT, zp);
  drawRecord(rx, 540, R, ang, { textAlpha: prog(t, 1.2, 3.4) });
  const ta = lerp(0.452, -0.42, E.inOut(prog(t, 10, 12.5)));
  ctx.save(); ctx.globalAlpha = prog(t, 2.5, 4.5);
  drawTonearm(rx, 540, R, ta);
  ctx.restore();
  ctx.restore();
  if (t < 0.6) { ctx.fillStyle = rgba(PAL.sun, 1 - E.inOut(prog(t, 0, 0.6))); ctx.fillRect(0, 0, W, H); }

  cornerHud(gT, E.out(prog(t, 4, 6)) * (1 - prog(t, 18, 19.5)));
  const tx = 150, out = t - 17.6;
  staggerText('LUV(SIC)', tx, 430, t - 6.0, { size: 120, fam: F.disp, weight: '200', color: PAL.cream, spacing: 18, stagger: 0.06, dur: 1.1, rise: 36, out });
  staggerText('part 2', tx + 6, 510, t - 6.8, { size: 60, fam: F.serif, color: PAL.sun, stagger: 0.06, rise: 22, out: out - 0.1 });
  const lw = 540 * E.inOut(prog(t, 7.2, 8.6)) * (1 - E.inOut(prog(t, 17.8, 18.8)));
  ctx.strokeStyle = rgba(PAL.cream, 0.5); ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(tx + 4, 556); ctx.lineTo(tx + 4 + lw, 556); ctx.stroke();
  const rows = [
    ['MUSIC', 'Nujabes feat. Shing02'],
    ['RELEASE', 'Hydeout Productions, 2002'],
    ['FILM', 'unofficial fan-made motion graphics'],
    ['', '非官方同人 MG 动画 · 仅供欣赏交流'],
  ];
  rows.forEach(([k, v], i) => {
    const tt = t - 8.2 - i * 0.6, o2 = out - 0.2 - i * 0.12, y = 610 + i * 50;
    staggerText(k, tx + 4, y, tt, { size: 14, fam: F.sans, weight: '600', color: PAL.cream, spacing: 5, alpha: 0.5, stagger: 0.02, out: o2 });
    staggerText(v, tx + 150, y, tt - 0.1, { size: i === 3 ? 20 : 25, fam: i === 3 ? F.zh : F.serif, color: PAL.cream, alpha: 0.88, stagger: 0.018, out: o2, spacing: i === 3 ? 2 : 0 });
  });
  // dedication
  const dimA = E.inOut(prog(t, 18.5, 20.5));
  if (dimA > 0) { ctx.fillStyle = `rgba(8,7,10,${0.82 * dimA})`; ctx.fillRect(0, 0, W, H); }
  const dt = t - 20.2, dout = t - 27.4;
  staggerText('In memory of Nujabes', W / 2, 520, dt, { size: 60, fam: F.serif, color: PAL.cream, align: 'center', stagger: 0.045, dur: 1.2, out: dout });
  staggerText('1974 — 2010', W / 2, 590, dt - 1.0, { size: 22, fam: F.sans, weight: '300', color: PAL.sun, align: 'center', spacing: 10, stagger: 0.05, out: dout - 0.2 });
  staggerText('致 濑叶淳，与那些写给音乐的情书', W / 2, 650, dt - 1.6, { size: 22, fam: F.zh, color: PAL.cream, alpha: 0.6, align: 'center', spacing: 6, stagger: 0.04, out: dout - 0.3 });
  const end = E.inOut(prog(t, 28.2, 31.4));
  if (end > 0) { ctx.fillStyle = `rgba(0,0,0,${end})`; ctx.fillRect(0, 0, W, H); }
}
