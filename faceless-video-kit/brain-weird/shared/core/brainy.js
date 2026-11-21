// "YOUR BRAIN IS WEIRD" series kit: Brainy (the panicky little brain who runs your head), his control room,
// the recurring protagonist YOU, and a comedy FX toolbox (shake, speed lines, sweat, stamps, impact bursts).
import { ctx, W, H, TAU, lerp, clamp, seg, eob, eo, rnd } from './lib.js';
import { part, chain, setEW, human, SKIN, shade } from './rig2.js';
import * as P from './pro.js';
export { human, SKIN, shade };

const PINK = '#F49AB4';
// ─────────────────────────── BRAINY ───────────────────────────
// x,y = centre of the brain body; s = scale (body ≈ 340*s wide). mood: calm smug happy panic shock angry sleepy worried proud
// hands: {L:[x,y], R:[x,y]} absolute targets; hold: {L:fn(x,y), R:fn(x,y)} draws a prop in that hand (after the hand)
export function brainy(o) {
  const s = o.s || 1, t = o.t || 0, x = o.x, mood = o.mood || 'calm';
  const bob = Math.sin(t * 3.2) * 4 * s + (mood === 'panic' ? Math.sin(t * 40) * 5 * s : 0);
  const sq = o.squash || 0, y = o.y + bob, sx = (1 + sq * 0.25), sy = (1 - sq * 0.22);
  setEW(Math.max(2, 3.4 * s));
  const BW = 170 * s, BH = 135 * s;
  ctx.save();
  // contact shadow
  if (!o.noShadow) { ctx.save(); ctx.filter = `blur(${Math.round(10 * s)}px)`; ctx.fillStyle = 'rgba(20,15,40,0.28)'; ctx.beginPath(); ctx.ellipse(x, o.y + BH * 1.85, BW * 0.9, 16 * s, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  // chair
  if (o.chair) { const cy = o.y + BH * 0.95; ctx.fillStyle = '#2B2F3A'; ctx.fillRect(x - 6 * s, cy + 40 * s, 12 * s, 70 * s); ctx.fillRect(x - 70 * s, cy + 106 * s, 140 * s, 10 * s);
    for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.arc(x + k * 65 * s, cy + 122 * s, 9 * s, 0, TAU); ctx.fill(); }
    const seat = new Path2D(); seat.roundRect(x - 120 * s, cy + 10 * s, 240 * s, 40 * s, 18 * s); part(seat, '#E2574C');
    const back = new Path2D(); back.roundRect(x - 135 * s, o.y - BH * 1.15, 270 * s, BH * 2.05, 50 * s); part(back, '#D14B42'); }
  // legs + sneakers (short, dangling)
  const legY = y + BH * 0.8, kick = o.chair ? Math.sin(t * 5) * 10 * s : 0;
  for (const k of [-1, 1]) { const hip = [x + k * 50 * s, legY], ft = [x + k * 62 * s + (k > 0 ? kick : -kick) * 0.5, o.chair ? legY + 95 * s : o.y + BH * 1.75];
    part(chain([hip, ft], [30 * s, 26 * s]), shade(PINK, -0.08), { r: 0 });
    const sh = new Path2D(); sh.ellipse(ft[0] + k * 12 * s, ft[1] + 8 * s, 36 * s, 20 * s, 0, 0, TAU); part(sh, '#FFFFFF', { edge: '#4A4E5A' });
    ctx.fillStyle = '#3FB8AF'; ctx.fillRect(ft[0] + k * 12 * s - 34 * s, ft[1] + 14 * s, 68 * s, 7 * s); }
  // arms (noodle) + white cartoon gloves
  const sh = { L: [x - BW * 0.88, y + BH * 0.25], R: [x + BW * 0.88, y + BH * 0.25] };
  const rest = { L: [x - BW * 1.25, y + BH * 0.85], R: [x + BW * 1.25, y + BH * 0.85] };
  const hand = { L: (o.hands && o.hands.L) || rest.L, R: (o.hands && o.hands.R) || rest.R };
  const arm = (k) => { const a = sh[k], b = hand[k], mid = [(a[0] + b[0]) / 2 + (k === 'L' ? -1 : 1) * 25 * s, (a[1] + b[1]) / 2 + 20 * s];
    part(chain([a, mid, b], [24 * s, 20 * s, 18 * s]), shade(PINK, -0.05), { r: 0 }); };
  const glove = (k) => { const b = hand[k], g = new Path2D(); g.arc(b[0], b[1], 25 * s, 0, TAU); part(g, '#FFFFFF', { edge: '#4A4E5A' });
    ctx.strokeStyle = '#B9BDC8'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(b[0] - 9 * s, b[1] - 6 * s); ctx.lineTo(b[0] - 9 * s, b[1] + 10 * s); ctx.moveTo(b[0], b[1] - 9 * s); ctx.lineTo(b[0], b[1] + 10 * s); ctx.stroke();
    if (o.hold && o.hold[k]) o.hold[k](b[0], b[1]); };
  // body (squash & stretch around the bottom)
  ctx.save(); ctx.translate(x, y + BH); ctx.scale(sx, sy); ctx.rotate((o.tilt || 0)); ctx.translate(-x, -(y + BH));
  const body = new Path2D(), lobes = 9;
  for (let i = 0; i <= lobes; i++) { const a = Math.PI + (i / lobes) * Math.PI, wob = 1 + (i % 2 ? 0.05 : -0.02); const px = x + Math.cos(a) * BW * wob, py = y + Math.sin(a) * BH * 1.05 * wob;
    if (i === 0) body.moveTo(px, py); else { const am = Math.PI + ((i - 0.5) / lobes) * Math.PI; body.quadraticCurveTo(x + Math.cos(am) * BW * 1.12, y + Math.sin(am) * BH * 1.17, px, py); } }
  body.bezierCurveTo(x + BW * 1.06, y + BH * 0.75, x + BW * 0.6, y + BH * 1.02, x, y + BH * 1.0);
  body.bezierCurveTo(x - BW * 0.6, y + BH * 1.02, x - BW * 1.06, y + BH * 0.75, x - BW, y); body.closePath();
  part(body, PINK, { s: 9 * s, r: 4 * s, after: () => {
    // gyri: soft folds + central fissure
    ctx.strokeStyle = shade(PINK, -0.28); ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y - BH * 1.02); ctx.quadraticCurveTo(x + 12 * s, y - BH * 0.6, x - 4 * s, y - BH * 0.25); ctx.stroke();
    for (const [a, b, c, d] of [[-0.75, -0.75, -0.35, -0.55], [-0.85, -0.25, -0.5, -0.1], [0.35, -0.8, 0.7, -0.55], [0.55, -0.3, 0.88, -0.15], [-0.3, -0.95, -0.15, -0.75], [0.2, -0.45, 0.4, -0.2]]) {
      ctx.beginPath(); ctx.moveTo(x + a * BW, y + b * BH); ctx.bezierCurveTo(x + (a + 0.1) * BW, y + (b - 0.2) * BH, x + (c - 0.05) * BW, y + (d + 0.25) * BH, x + c * BW, y + d * BH); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 7 * s; ctx.beginPath(); ctx.arc(x - BW * 0.35, y - BH * 0.45, BW * 0.38, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
    brainFace(o, x, y + BH * 0.3, s, t, mood);
  } });
  // headset + tie (his "office worker" look)
  if (o.headset !== false) { ctx.strokeStyle = '#2B2F3A'; ctx.lineWidth = 10 * s; ctx.beginPath(); ctx.arc(x, y - 10 * s, BW * 1.04, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke();
    for (const k of [-1, 1]) { const cup = new Path2D(); cup.roundRect(x + k * BW * 1.02 - 20 * s, y - 25 * s, 40 * s, 60 * s, 14 * s); part(cup, '#3A3F4D', { r: 0 }); }
    ctx.strokeStyle = '#2B2F3A'; ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(x - BW * 1.02, y + 25 * s); ctx.quadraticCurveTo(x - BW * 0.9, y + BH * 0.85, x - BW * 0.45, y + BH * 0.72); ctx.stroke();
    ctx.fillStyle = '#2B2F3A'; ctx.beginPath(); ctx.arc(x - BW * 0.45, y + BH * 0.72, 9 * s, 0, TAU); ctx.fill(); }
  if (o.tie !== false) { const tie = new Path2D(); const ty = y + BH * 0.98; tie.moveTo(x - 14 * s, ty); tie.lineTo(x + 14 * s, ty); tie.lineTo(x + 20 * s, ty + 58 * s); tie.lineTo(x, ty + 74 * s); tie.lineTo(x - 20 * s, ty + 58 * s); tie.closePath(); part(tie, o.tieColor || '#3FB8AF', { r: 0 }); }
  ctx.restore();
  arm('L'); arm('R'); glove('L'); glove('R');
  if (mood === 'panic' || mood === 'shock' || o.sweat) sweat(x + BW * 0.95, y - BH * 0.6, s, t);
  ctx.restore();
  return { hands: hand, top: [x, y - BH * 1.1], s };
}
export function brainFace(o, x, y, s, t, mood) {
  const SKINC = o.base || PINK, BROW = o.brow || '#7A2E42';
  const look = o.look || [0, 0], blink = ((t + 0.7) % 3.1) < 0.1 && mood !== 'shock' && mood !== 'panic';
  const big = mood === 'shock' || mood === 'panic' ? 1.25 : 1, er = 30 * s * big, ex = 52 * s;
  for (const k of [-1, 1]) { const cx = x + k * ex, cy = y - 18 * s;
    if (mood === 'happy' || mood === 'proud') { ctx.strokeStyle = '#2A1B17'; ctx.lineWidth = 7 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy + 8 * s, er * 0.7, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); continue; }
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#4A2A30'; ctx.lineWidth = 3.5 * s; ctx.beginPath(); ctx.ellipse(cx, cy, er * 0.85, er, 0, 0, TAU); ctx.fill(); ctx.stroke();
    if (blink || mood === 'sleepy') { ctx.fillStyle = shade(SKINC, -0.05); ctx.beginPath(); ctx.ellipse(cx, cy, er * 0.88, er * 1.03, 0, Math.PI, mood === 'sleepy' ? Math.PI * 2.05 : Math.PI * 3); ctx.fill(); ctx.stroke(); if (blink) continue; }
    const ir = er * (mood === 'shock' ? 0.32 : 0.5), ix = cx + look[0] * er * 0.35, iy = cy + look[1] * er * 0.4 + (mood === 'sleepy' ? er * 0.35 : 0);
    ctx.fillStyle = '#1E1418'; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, TAU); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ix - ir * 0.35, iy - ir * 0.4, ir * 0.38, 0, TAU); ctx.fill();
    if (mood === 'smug' || mood === 'angry') { ctx.fillStyle = SKINC; ctx.beginPath(); ctx.ellipse(cx, cy - er * (mood === 'smug' ? 0.45 : 0.6), er * 0.95, er * 0.62, k * (mood === 'angry' ? 0.35 : -0.1), 0, TAU); ctx.fill(); }
  }
  // brows
  const B = { calm: [0, 0], smug: [0.1, -0.2], happy: [-0.15, 0], proud: [-0.15, 0], panic: [-0.35, 0.5], shock: [-0.45, 0], angry: [0.1, -0.6], sleepy: [0.1, 0], worried: [-0.1, 0.55] }[mood] || [0, 0];
  ctx.strokeStyle = BROW; ctx.lineWidth = 8 * s; ctx.lineCap = 'round';
  for (const k of [-1, 1]) { const by = y - 18 * s - er * 1.3 + B[0] * 30 * s; ctx.beginPath(); ctx.moveTo(x + k * (ex - 24 * s), by - B[1] * 14 * s); ctx.lineTo(x + k * (ex + 24 * s), by + B[1] * 14 * s); ctx.stroke(); }
  // mouth
  if (o.noMouth) return;
  const my = y + 40 * s; ctx.lineWidth = 6 * s; ctx.strokeStyle = '#6B1F33';
  if (mood === 'panic' || mood === 'shock') { ctx.fillStyle = '#5A1424'; ctx.beginPath(); ctx.ellipse(x, my + 6 * s, (mood === 'panic' ? 34 : 18) * s, (mood === 'panic' ? 26 : 24) * s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#FF8FA3'; ctx.beginPath(); ctx.ellipse(x, my + 20 * s, 14 * s, 7 * s, 0, 0, TAU); ctx.fill(); if (mood === 'panic') { ctx.fillStyle = '#FFF'; ctx.fillRect(x - 26 * s, my - 14 * s, 52 * s, 9 * s); } }
  else if (mood === 'happy' || mood === 'proud') { ctx.fillStyle = '#5A1424'; ctx.beginPath(); ctx.moveTo(x - 36 * s, my - 6 * s); ctx.quadraticCurveTo(x, my + 44 * s, x + 36 * s, my - 6 * s); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#FFF'; ctx.fillRect(x - 28 * s, my - 6 * s, 56 * s, 9 * s); }
  else if (mood === 'smug') { ctx.beginPath(); ctx.moveTo(x - 24 * s, my + 4 * s); ctx.quadraticCurveTo(x + 10 * s, my + 12 * s, x + 30 * s, my - 10 * s); ctx.stroke(); }
  else if (mood === 'angry' || mood === 'worried') { ctx.beginPath(); ctx.arc(x, my + 24 * s, 20 * s, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); }
  else if (mood === 'sleepy') { ctx.beginPath(); ctx.ellipse(x, my, 10 * s, 8 * s, 0, 0, TAU); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(x, my - 14 * s, 22 * s, Math.PI * 0.25, Math.PI * 0.75); ctx.stroke(); }
  // cheeks
  for (const k of [-1, 1]) { const g = ctx.createRadialGradient(x + k * 88 * s, y + 18 * s, 1, x + k * 88 * s, y + 18 * s, 26 * s); g.addColorStop(0, 'rgba(255,80,110,0.45)'); g.addColorStop(1, 'rgba(255,80,110,0)'); ctx.fillStyle = g; ctx.fillRect(x + k * 88 * s - 30 * s, y - 12 * s, 60 * s, 60 * s); }
}

// ─────────────────────────── CONTROL ROOM ───────────────────────────
// screen: fn() drawing a normal 1080×1920 scene; region [x,y,w,h] of that scene shown on the big monitor
export function controlRoom(t, o = {}) {
  const alarm = o.alarm || 0;
  P.fillAll(P.vgrad(0, H, [[0, '#1B2240'], [0.6, '#252E55'], [1, '#141A33']]));
  // back wall panels
  ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 3; for (let i = 0; i < 7; i++) { ctx.strokeRect(-20 + i * 180, 120, 170, 1200); }
  // filing cabinets "MEMORIES" (left) + sticky-note board (right)
  P.layer(0.3, () => { for (let k = 0; k < 2; k++) { const fx = 30 + k * 150; ctx.fillStyle = '#5B6B8C'; ctx.fillRect(fx, 760, 130, 420); for (let d = 0; d < 3; d++) { ctx.fillStyle = '#6E80A3'; ctx.fillRect(fx + 8, 772 + d * 136, 114, 124); ctx.fillStyle = '#FFF4E3'; ctx.fillRect(fx + 35, 790 + d * 136, 60, 26); ctx.fillStyle = '#C9D2E3'; ctx.fillRect(fx + 45, 840 + d * 136, 40, 10); } }
    ctx.save(); ctx.font = '900 26px Inter'; ctx.fillStyle = '#FFC94A'; ctx.textAlign = 'center'; ctx.fillText('MEMORIES', 170, 745); ctx.restore();
    for (let i = 0; i < 6; i++) { const nx = 820 + (i % 2) * 120, ny = 790 + Math.floor(i / 2) * 120; ctx.save(); ctx.translate(nx, ny); ctx.rotate((rnd(i) - 0.5) * 0.3); ctx.fillStyle = ['#FFE27A', '#FF9AA8', '#9FE3D9'][i % 3]; ctx.fillRect(-48, -48, 96, 96); ctx.fillStyle = 'rgba(40,40,60,0.55)'; for (let l = 0; l < 3; l++) ctx.fillRect(-34, -26 + l * 22, 50 + rnd(i + l) * 18, 7); ctx.restore(); } });
  // big monitor
  const [mx, my, mw, mh] = o.monitor || [110, 180, 860, 540];
  ctx.save(); ctx.shadowColor = alarm ? 'rgba(255,80,80,0.7)' : 'rgba(120,200,255,0.45)'; ctx.shadowBlur = 60; ctx.fillStyle = '#0E1224'; ctx.beginPath(); ctx.roundRect(mx - 22, my - 22, mw + 44, mh + 44, 26); ctx.fill(); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(mx, my, mw, mh); ctx.clip();
  if (o.screen) { const [rx, ry, rw, rh] = o.region || [0, 560, 1080, 675]; const sc = Math.max(mw / rw, mh / rh); ctx.translate(mx, my); ctx.scale(sc, sc); ctx.translate(-rx, -ry); o.screen(); }
  else { ctx.fillStyle = '#2E4A7A'; ctx.fillRect(mx, my, mw, mh); }
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(mx, my, mw, mh); ctx.clip(); ctx.globalAlpha = 0.08; ctx.fillStyle = '#000'; for (let yy = my; yy < my + mh; yy += 6) ctx.fillRect(mx, yy, mw, 2); ctx.globalAlpha = 1;
  const g = ctx.createLinearGradient(mx, my, mx + mw, my + mh); g.addColorStop(0, 'rgba(255,255,255,0.12)'); g.addColorStop(0.4, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(mx, my, mw, mh); ctx.restore();
  // REC / label
  ctx.fillStyle = Math.sin(t * 6) > 0 ? '#FF5A5A' : 'rgba(255,90,90,0.3)'; ctx.beginPath(); ctx.arc(mx + 30, my + 30, 11, 0, TAU); ctx.fill();
  ctx.save(); ctx.fillStyle = 'rgba(14,18,36,0.75)'; ctx.beginPath(); ctx.roundRect(mx + 12, my + 12, 300, 38, 19); ctx.fill(); ctx.font = '900 24px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'left'; ctx.fillText(o.label || 'LIVE · YOU-CAM', mx + 50, my + 39); ctx.restore(); ctx.fillStyle = Math.sin(t * 6) > 0 ? '#FF5A5A' : 'rgba(255,90,90,0.3)'; ctx.beginPath(); ctx.arc(mx + 31, my + 31, 9, 0, TAU); ctx.fill();
  // alarm light
  if (alarm) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,40,40,${0.18 + 0.18 * Math.sin(t * 14)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
// desk with buttons, drawn IN FRONT of Brainy
export function desk(t, o = {}) {
  const y = o.y || 1330;
  ctx.fillStyle = P.vgrad(y, y + 200, [[0, '#56627F'], [1, '#2E3550']]); ctx.beginPath(); ctx.moveTo(-40, y); ctx.lineTo(W + 40, y); ctx.lineTo(W + 40, H + 40); ctx.lineTo(-40, H + 40); ctx.fill();
  ctx.fillStyle = '#7A87A6'; ctx.fillRect(-40, y - 26, W + 80, 30);
  const cols = ['#FF5A5A', '#FFC94A', '#3FB8AF', '#7EC8F2', '#B58CFF'];
  for (let i = 0; i < 14; i++) { const bx = 70 + i * 68, on = Math.sin(t * 3 + i * 1.7) > 0.2; ctx.fillStyle = on ? cols[i % 5] : shade(cols[i % 5], -0.55); ctx.beginPath(); ctx.arc(bx, y + 40, 16, 0, TAU); ctx.fill(); if (on) { ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = cols[i % 5]; ctx.beginPath(); ctx.arc(bx, y + 40, 28, 0, TAU); ctx.fill(); ctx.restore(); } }
  if (o.bigButton) { const [bx, by, lab] = o.bigButton; ctx.fillStyle = '#B02A2A'; ctx.beginPath(); ctx.ellipse(bx, by + 10, 70, 26, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#FF4A4A'; ctx.beginPath(); ctx.ellipse(bx, by, 62, 22, 0, 0, TAU); ctx.fill(); P.tag(lab, bx, by + 70, 1, '#1E2233', '#FFFFFF', 28); }
}
// coffee mug prop
export function mug(x, y, s = 1, spill = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(spill); const m = new Path2D(); m.roundRect(-26, -34, 52, 62, 10); part(m, '#FFFFFF', { edge: '#4A4E5A' }); ctx.fillStyle = '#3FB8AF'; ctx.fillRect(-26, -10, 52, 12); ctx.strokeStyle = '#4A4E5A'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(30, -4, 14, -1.2, 1.2); ctx.stroke(); ctx.fillStyle = '#6B3E26'; ctx.beginPath(); ctx.ellipse(0, -32, 22, 6, 0, 0, TAU); ctx.fill(); ctx.restore(); }
export function paper(x, y, s = 1, rot = 0, lines = [], title = '') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; ctx.fillStyle = '#FFFDF6'; ctx.fillRect(-110, -140, 220, 280); ctx.shadowColor = 'transparent';
  if (title) { ctx.fillStyle = '#E2574C'; ctx.fillRect(-110, -140, 220, 50); P.txt(title, 0, -114, 28, '#FFFFFF'); }
  lines.forEach((l, i) => P.txt(l, 0, -50 + i * 50, 30, '#1E2233', 900)); if (!lines.length) { ctx.fillStyle = 'rgba(40,40,60,0.35)'; for (let i = 0; i < 6; i++) ctx.fillRect(-80, -60 + i * 32, 130 + rnd(i) * 30, 9); } ctx.restore(); }

// ─────────────────────────── YOU (recurring protagonist) ───────────────────────────
export const YOU_BASE = { age: 'adult', h: 820, skin: SKIN.tan, hair: { style: 'messy', color: '#2E1F1A' }, top: { kind: 'hoodie', color: '#F2B134' }, pants: '#3B4A6B', shoes: '#E2574C', eyeColor: '#4A2E20' };
export const GY = 1380, FEET = 1900;
export const M = (ax, s, fn, feet = FEET) => { ctx.save(); ctx.translate(ax, feet); ctx.scale(s, s); ctx.translate(-ax, -GY); fn(); ctx.restore(); };
/** YOU at medium-shot scale by default (s 1.5). o.raw draws unscaled (inside your own M()). */
export const YOU = (o) => (o.raw ? human({ ...YOU_BASE, y: GY, ...o }) : M(o.x, o.s ?? 1.5, () => human({ ...YOU_BASE, y: GY, ...o }), o.feet ?? FEET));
/** extreme close-up of a face: s 3.2, head lands near y≈700 */
export const YOU_CU = (o) => M(o.x ?? 540, o.s ?? 3.1, () => human({ ...YOU_BASE, y: GY, ...o }), o.feet ?? 3150);

// ─────────────────────────── COMEDY FX ───────────────────────────
/** screen shake for [at, at+dur]: call at the very start of a shot's draw() */
export function quake(lt, at, amp = 22, dur = 0.35) { const u = (lt - at) / dur; if (u < 0 || u > 1) return; const a = amp * (1 - u); ctx.translate(Math.sin(lt * 93) * a, Math.cos(lt * 71) * a); }
export function speedLines(cx, cy, a = 1, t = 0, col = '255,255,255') { ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 46; i++) { const ang = i / 46 * TAU + rnd(i) * 0.1, r0 = 330 + rnd(i + 3) * 160 + Math.sin(t * 30 + i) * 30, r1 = 1500; ctx.fillStyle = `rgba(${col},${0.25 + rnd(i + 7) * 0.4})`; const w = 0.012 + rnd(i + 9) * 0.014; ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang - w) * r1, cy + Math.sin(ang - w) * r1); ctx.lineTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0); ctx.lineTo(cx + Math.cos(ang + w) * r1, cy + Math.sin(ang + w) * r1); ctx.fill(); } ctx.restore(); }
export function sweat(x, y, s = 1, t = 0) { for (let k = 0; k < 2; k++) { const ph = ((t * 1.6 + k * 0.5) % 1), dy = ph * 60 * s; ctx.save(); ctx.globalAlpha = 1 - ph * 0.7; ctx.translate(x + k * 26 * s, y + dy + k * 20 * s); ctx.scale(s, s); ctx.fillStyle = '#9FE0FF'; ctx.strokeStyle = '#2E6A99'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -22); ctx.quadraticCurveTo(16, 4, 0, 12); ctx.quadraticCurveTo(-16, 4, 0, -22); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(-4, 2, 3, 0, TAU); ctx.fill(); ctx.restore(); } }
export function shockLines(x, y, r, p = 1, col = '#1E2233') { if (p <= 0) return; ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 10; for (const a of [-2.4, -1.9, -1.25, -0.7]) { ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.lineTo(x + Math.cos(a) * (r + 60 * p), y + Math.sin(a) * (r + 60 * p)); ctx.stroke(); } ctx.restore(); }
export function qmarks(x, y, t, n = 3, p = 1) { if (p <= 0) return; for (let k = 0; k < n; k++) { const ph = (t * 0.8 + k / n) % 1; ctx.save(); ctx.globalAlpha = Math.min(1, (1 - ph) * 2) * p; ctx.translate(x + (k - (n - 1) / 2) * 90 + Math.sin(t * 3 + k) * 10, y - ph * 120); ctx.rotate((k - 1) * 0.25); ctx.font = '900 110px Inter'; ctx.textAlign = 'center'; ctx.lineWidth = 12; ctx.strokeStyle = '#1E2233'; ctx.strokeText('?', 0, 0); ctx.fillStyle = '#FFC94A'; ctx.fillText('?', 0, 0); ctx.restore(); } }
/** comic burst (star explosion) behind text */
export function burst(x, y, r, p = 1, col = '#FFC94A', rot = 0) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(p, p); const n = 14; ctx.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * TAU, rr = i % 2 ? r * 0.72 : r * (1 + (rnd(i) - 0.5) * 0.15); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#1E2233'; ctx.stroke(); ctx.restore(); }
/** big outlined comic word, letters bounce in one by one */
export function comic(s, x, y, size, p, col = '#FFFFFF', rot = 0, stroke = '#1E2233') { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; const tw = ctx.measureText(s).width; let cx = -tw / 2;
  [...s].forEach((ch, i) => { const w = ctx.measureText(ch).width, q = eob(clamp(p * (s.length * 0.35 + 1) - i * 0.35)); if (q > 0) { ctx.save(); ctx.translate(cx + w / 2, 0); ctx.scale(q, q); ctx.rotate((i % 2 ? 1 : -1) * 0.05); ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.16; ctx.strokeStyle = stroke; ctx.strokeText(ch, -w / 2, 0); ctx.fillStyle = col; ctx.fillText(ch, -w / 2, 0); ctx.restore(); } cx += w; }); ctx.restore(); }
/** rubber stamp slam */
export function stamp(s, x, y, p, rot = -0.18, col = '#E2574C', size = 96) { if (p <= 0) return; const sc = lerp(2.2, 1, eo(clamp(p))); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = clamp(p * 3); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const tw = ctx.measureText(s).width; ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.strokeRect(-tw / 2 - 30, -size * 0.75, tw + 60, size * 1.5); ctx.fillStyle = col; ctx.fillText(s, 0, 4); ctx.restore(); }
/** freeze-frame overlay: desaturating tint + caption tag (pair with a 'scratch' cue) */
export function freeze(lt, at, label) { if (lt < at) return; ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgba(128,128,128,0.75)'; ctx.fillRect(0, 0, W, H); ctx.restore(); ctx.fillStyle = 'rgba(255,240,200,0.08)'; ctx.fillRect(0, 0, W, H); if (label) P.tag(label, 540, 300, P.pop(lt, at), '#FFFFFF', '#1E2233', 56); }
export function zzz(x, y, t, s = 1) { for (let k = 0; k < 3; k++) { const ph = (t * 0.6 + k / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - ph; P.txt('z', x + ph * 80 * s, y - ph * 220 * s, (50 + ph * 40) * s, '#FFFFFF'); ctx.restore(); } }
export function stars(x, y, t, r = 80) { for (let k = 0; k < 4; k++) { const a = t * 4 + k / 4 * TAU; P.sparkle(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.35, 22, a, '#FFC94A'); } }

// ─────────────────────────── GUTSY (the stomach) & TICKER (the heart) ───────────────────────────
function limbs(x, y, s, t, col, o, BW, BH, footY) {
  for (const k of [-1, 1]) { const hip = [x + k * BW * 0.35, y + BH * 0.7], ft = [x + k * BW * 0.42, footY];
    part(chain([hip, ft], [26 * s, 22 * s]), shade(col, -0.1), { r: 0 });
    const sh = new Path2D(); sh.ellipse(ft[0] + k * 10 * s, ft[1] + 6 * s, 32 * s, 18 * s, 0, 0, TAU); part(sh, o.shoe || '#FFFFFF', { edge: '#4A4E5A' }); }
  const sh = { L: [x - BW * 0.9, y + BH * 0.1], R: [x + BW * 0.9, y + BH * 0.1] };
  const hand = { L: (o.hands && o.hands.L) || [x - BW * 1.3, y + BH * 0.7], R: (o.hands && o.hands.R) || [x + BW * 1.3, y + BH * 0.7] };
  return () => { for (const k of ['L', 'R']) { const a = sh[k], b = hand[k], mid = [(a[0] + b[0]) / 2 + (k === 'L' ? -1 : 1) * 20 * s, (a[1] + b[1]) / 2 + 18 * s];
    part(chain([a, mid, b], [22 * s, 19 * s, 17 * s]), shade(col, -0.06), { r: 0 }); const g = new Path2D(); g.arc(b[0], b[1], 23 * s, 0, TAU); part(g, '#FFFFFF', { edge: '#4A4E5A' });
    if (o.hold && o.hold[k]) o.hold[k](b[0], b[1]); } };
}
const ORANGE = '#F49A55';
export function gutsy(o) {
  const s = o.s || 1, t = o.t || 0, x = o.x, mood = o.mood || 'angry', y = o.y + Math.sin(t * 2.4) * 3 * s; setEW(Math.max(2, 3.4 * s));
  const BW = 175 * s, BH = 150 * s;
  if (!o.noShadow) { ctx.save(); ctx.filter = `blur(${Math.round(10 * s)}px)`; ctx.fillStyle = 'rgba(20,15,40,0.28)'; ctx.beginPath(); ctx.ellipse(x, o.y + BH * 1.75, BW * 0.9, 16 * s, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  const arms = limbs(x, y, s, t, ORANGE, o, BW, BH, o.y + BH * 1.65);
  // food-pipe stub + J-shaped stomach body
  part(chain([[x - BW * 0.05, y - BH * 1.7], [x - BW * 0.55, y - BH * 1.35], [x - BW * 0.45, y - BH * 0.8]], [40 * s, 44 * s, 52 * s]), '#F2A38A', { r: 0 });
  const b = new Path2D(); b.moveTo(x - BW * 0.75, y - BH * 0.95); b.bezierCurveTo(x - BW * 0.1, y - BH * 1.15, x + BW * 1.15, y - BH * 0.85, x + BW * 1.05, y + BH * 0.2);
  b.bezierCurveTo(x + BW * 0.95, y + BH * 1.05, x - BW * 0.2, y + BH * 1.05, x - BW * 0.85, y + BH * 0.75); b.bezierCurveTo(x - BW * 1.2, y + BH * 0.5, x - BW * 1.15, y - BH * 0.6, x - BW * 0.75, y - BH * 0.95); b.closePath();
  part(b, ORANGE, { s: 9 * s, r: 4 * s, after: () => {
    ctx.strokeStyle = shade(ORANGE, -0.25); ctx.lineWidth = 5 * s; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + BW * 0.55, y + BH * (0.1 + i * 0.22), BW * 0.25, Math.PI * 0.6, Math.PI * 1.1); ctx.stroke(); }
    // face: tiny grumpy eyes, HUGE mouth
    brainFace({ ...o, base: ORANGE, brow: '#7A3A1E', look: o.look, noMouth: mood === 'hungry' || o.shout }, x - BW * 0.1, y - BH * 0.35, s * 0.9, t, mood === 'hungry' ? 'angry' : mood);
    if (mood === 'hungry' || o.shout) { const mo = new Path2D(); mo.moveTo(x - BW * 0.55, y + BH * 0.25); mo.quadraticCurveTo(x - BW * 0.1, y + BH * 0.95, x + BW * 0.4, y + BH * 0.25); mo.quadraticCurveTo(x - BW * 0.1, y + BH * 0.42, x - BW * 0.55, y + BH * 0.25); ctx.fillStyle = '#5A1E14'; ctx.fill(mo);
      ctx.save(); ctx.clip(mo); ctx.fillStyle = '#FFFFFF'; for (let i = 0; i < 6; i++) ctx.fillRect(x - BW * 0.5 + i * BW * 0.16, y + BH * 0.25, BW * 0.12, BH * 0.14); ctx.fillStyle = '#FF7A8A'; ctx.beginPath(); ctx.ellipse(x - BW * 0.1, y + BH * 0.75, BW * 0.28, BH * 0.14, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  } });
  // bib
  if (o.bib !== false) { const bb = new Path2D(); bb.moveTo(x - BW * 0.45, y + BH * 0.55); bb.lineTo(x + BW * 0.35, y + BH * 0.55); bb.quadraticCurveTo(x + BW * 0.3, y + BH * 1.05, x - BW * 0.05, y + BH * 1.08); bb.quadraticCurveTo(x - BW * 0.4, y + BH * 1.05, x - BW * 0.45, y + BH * 0.55); part(bb, '#FFFFFF', { r: 0, edge: '#9AA3B5' }); ctx.save(); ctx.font = `900 ${Math.round(26 * s)}px Inter`; ctx.fillStyle = '#E2574C'; ctx.textAlign = 'center'; ctx.fillText('FEED ME', x - BW * 0.05, y + BH * 0.82); ctx.restore(); }
  arms();
  return { top: [x, y - BH * 1.4] };
}
const RED = '#E8475A';
export function ticker(o) {
  const s = o.s || 1, t = o.t || 0, x = o.x, mood = o.mood || 'panic', beat = 1 + Math.max(0, Math.sin(t * 8)) ** 8 * 0.08, y = o.y; setEW(Math.max(2, 3.4 * s));
  const BW = 150 * s, BH = 140 * s;
  if (!o.noShadow) { ctx.save(); ctx.filter = `blur(${Math.round(10 * s)}px)`; ctx.fillStyle = 'rgba(20,15,40,0.28)'; ctx.beginPath(); ctx.ellipse(x, y + BH * 1.75, BW * 0.8, 15 * s, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  // cape behind
  const wave = Math.sin(t * 5) * 20 * s, cp = new Path2D(); cp.moveTo(x - BW * 0.7, y - BH * 0.3); cp.quadraticCurveTo(x - BW * 1.4 - wave, y + BH * 0.9, x - BW * 1.05 - wave, y + BH * 1.5); cp.lineTo(x + BW * 1.05 + wave, y + BH * 1.5); cp.quadraticCurveTo(x + BW * 1.4 + wave, y + BH * 0.9, x + BW * 0.7, y - BH * 0.3); cp.closePath(); part(cp, '#7A2E8E', { r: 0 });
  const arms = limbs(x, y, s, t, RED, o, BW * 0.9, BH, y + BH * 1.6);
  ctx.save(); ctx.translate(x, y + BH * 0.3); ctx.scale(beat, beat); ctx.translate(-x, -(y + BH * 0.3));
  const h = new Path2D(); h.moveTo(x, y + BH * 1.15); h.bezierCurveTo(x - BW * 0.4, y + BH * 0.8, x - BW * 1.15, y + BH * 0.2, x - BW * 1.05, y - BH * 0.45); h.bezierCurveTo(x - BW * 0.95, y - BH * 1.1, x - BW * 0.1, y - BH * 1.1, x, y - BH * 0.55);
  h.bezierCurveTo(x + BW * 0.1, y - BH * 1.1, x + BW * 0.95, y - BH * 1.1, x + BW * 1.05, y - BH * 0.45); h.bezierCurveTo(x + BW * 1.15, y + BH * 0.2, x + BW * 0.4, y + BH * 0.8, x, y + BH * 1.15); h.closePath();
  part(h, RED, { s: 9 * s, r: 4 * s, after: () => { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(x - BW * 0.55, y - BH * 0.6, BW * 0.18, BH * 0.1, -0.6, 0, TAU); ctx.fill(); brainFace({ ...o, base: RED, brow: '#6E1424' }, x, y - BH * 0.05, s * 0.85, t, mood); } });
  // cape clasp
  ctx.fillStyle = '#FFC94A'; ctx.beginPath(); ctx.arc(x, y - BH * 0.38, 0, 0, TAU); ctx.fill();
  ctx.restore(); arms();
  if (mood === 'panic' || mood === 'shock') sweat(x + BW * 0.9, y - BH * 0.7, s, t);
  return { top: [x, y - BH * 1.1] };
}
/** a tiny bow on a human head: call right after human() with its return value */
export function bow(hd, col = '#FF7A9A') { const [hx, hy] = hd.head, R = hd.R; ctx.save(); ctx.translate(hx + R * 0.55, hy - R * 1.05); ctx.rotate(0.3); ctx.fillStyle = col; ctx.strokeStyle = shade(col, -0.45); ctx.lineWidth = R * 0.05;
  for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(k * R * 0.5, -R * 0.4, k * R * 0.55, 0); ctx.quadraticCurveTo(k * R * 0.5, R * 0.4, 0, 0); ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.arc(0, 0, R * 0.12, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
export function earrings(hd, col = '#FFC94A') { const [hx, hy] = hd.head, R = hd.R; ctx.fillStyle = col; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + k * R * 1.0, hy + R * 0.55, R * 0.09, 0, TAU); ctx.fill(); } }
