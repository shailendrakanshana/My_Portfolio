// PRO 2D · character rig. Real cartoon people: shaded bodies, clothes, hands, hair (with sway), expressive eyes + brows,
// auto-blink and idle breathing. Light comes from the TOP-LEFT in every scene (keep it consistent).
// human({ x, y (feet), h, age: 'kid'|'teen'|'adult'|'old', dir: 1|-1 (3/4 facing), t (film time, drives idle),
//   skin, hair: { style: 'short'|'messy'|'ponytail'|'bob'|'curly'|'old'|'bald', color },
//   top: { kind: 'tee'|'hoodie'|'shirt'|'sweater'|'stripe', color, color2 }, pants, shoes,
//   mood: 'calm'|'happy'|'joy'|'sad'|'worried'|'surprised'|'tired'|'smug'|'wonder', mouth (override), look: [x, y],
//   hands: { L: [x, y], R: [x, y] } absolute targets, legs: 'stand'|'walk'|'sit', phase, lean (deg), tilt (head rad),
//   glasses, seed (idle offset), blink (force) })  → returns anchors { head:[x,y], R, hands, shoulders }
import { ctx, TAU, lerp, clamp } from './lib.js';

export function shade(col, amt) { // amt -1..1 (negative darkens); accepts #hex or rgb(); returns #hex so it can be re-shaded
  let r, g, b; const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(col);
  if (m) { r = +m[1]; g = +m[2]; b = +m[3]; } else { let h = col.slice(1); if (h.length === 3) h = h.replace(/./g, '$&$&'); const n = parseInt(h, 16); r = n >> 16; g = (n >> 8) & 255; b = n & 255; }
  const f = (c) => Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)));
  return '#' + [f(r), f(g), f(b)].map((v) => v.toString(16).padStart(2, '0')).join('');
}
export const SKIN = { light: '#F6D2B8', tan: '#E0A982', brown: '#B97A57', deep: '#7E4E35' };
const AGE = {
  kid:   { R: 0.165, sh: 0.585, hip: 0.355, sw: 0.20, hw: 0.17, w: 0.072, arm: 0.30, leg: 0.355 },
  teen:  { R: 0.13, sh: 0.68, hip: 0.43, sw: 0.23, hw: 0.19, w: 0.062, arm: 0.37, leg: 0.43 },
  adult: { R: 0.118, sh: 0.715, hip: 0.45, sw: 0.25, hw: 0.21, w: 0.06, arm: 0.40, leg: 0.45 },
  old:   { R: 0.118, sh: 0.70, hip: 0.44, sw: 0.25, hw: 0.22, w: 0.058, arm: 0.39, leg: 0.44 },
};
function ik(ax, ay, bx, by, len, bend) { const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1, l = len / 2; if (d >= len) return [ax + dx / 2, ay + dy / 2]; const a = d / 2, hh = Math.sqrt(Math.max(0, l * l - a * a)), mx = ax + dx / 2, my = ay + dy / 2; return [mx - (dy / d) * hh * bend, my + (dx / d) * hh * bend]; }
function stroke2(pts, w, fill, edge, ew) { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.strokeStyle = edge; ctx.lineWidth = w + ew * 2; ctx.stroke(); ctx.strokeStyle = fill; ctx.lineWidth = w; ctx.stroke(); }
function rim(pts, w, col) { ctx.save(); ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(pts[0][0] - w * 0.18, pts[0][1] - w * 0.1); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0] - w * 0.18, pts[i][1] - w * 0.1); ctx.strokeStyle = col; ctx.lineWidth = w * 0.22; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore(); }

export function human(o) {
  const P = AGE[o.age || 'adult'], h = o.h || 700, x = o.x, d = o.dir || 1, t = o.t || 0, seed = o.seed || 0;
  const breath = Math.sin(t * 2.1 + seed) * h * 0.004;
  const y = o.y, R = P.R * h, ew = Math.max(2, h * 0.0045), lw = P.w * h;
  const skin = o.skin || SKIN.light, skinD = shade(skin, -0.22), top = o.top || { kind: 'tee', color: '#4F8EDB' }, tc = top.color, tcD = shade(tc, -0.3);
  const pants = o.pants || '#3B4A6B', shoes = o.shoes || '#2B2F3A', hair = o.hair || { style: 'short', color: '#4A3326' };
  const shY = y - P.sh * h + breath, hipY = y - P.hip * h, sw = P.sw * h, hw = P.hw * h;
  ctx.save();
  if (o.lean) { ctx.translate(x, y); ctx.rotate((o.lean * Math.PI / 180) * d); ctx.translate(-x, -y); }
  // contact shadow
  ctx.save(); ctx.filter = `blur(${Math.round(h * 0.012)}px)`; ctx.fillStyle = 'rgba(20,20,40,0.22)'; ctx.beginPath(); ctx.ellipse(x + h * 0.03, y + h * 0.005, h * 0.17, h * 0.022, 0, 0, TAU); ctx.fill(); ctx.restore();
  // ── legs ──
  const legLen = P.leg * h * 1.02, hipL = [x - hw * 0.28, hipY], hipR = [x + hw * 0.28, hipY];
  let fL, fR;
  if (o.legs === 'sit') { fL = [x + d * h * 0.16 - h * 0.05, y]; fR = [x + d * h * 0.16 + h * 0.05, y]; }
  else if (o.legs === 'walk') { const s = Math.sin(o.phase || 0); fL = [x - hw * 0.25 + s * h * 0.09 * d, y - Math.max(0, -Math.cos(o.phase || 0)) * h * 0.02]; fR = [x + hw * 0.25 - s * h * 0.09 * d, y - Math.max(0, Math.cos(o.phase || 0)) * h * 0.02]; }
  else { fL = [x - hw * 0.3, y]; fR = [x + hw * 0.3, y]; }
  for (const [hp, f, k] of [[hipL, fL, 0], [hipR, fR, 1]]) {
    const knee = o.legs === 'sit' ? [f[0], hipY + h * 0.005] : ik(hp[0], hp[1], f[0], f[1], legLen, -d * 0.6);
    stroke2([hp, knee, [f[0], f[1] - h * 0.03]], lw * 1.12, k ? pants : shade(pants, -0.12), shade(pants, -0.45), ew);
    ctx.fillStyle = shade(shoes, -0.4); ctx.beginPath(); ctx.ellipse(f[0] + d * h * 0.025, f[1] - h * 0.018, h * 0.058 + ew, h * 0.03 + ew, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = shoes; ctx.beginPath(); ctx.ellipse(f[0] + d * h * 0.025, f[1] - h * 0.018, h * 0.058, h * 0.03, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.ellipse(f[0] + d * h * 0.01, f[1] - h * 0.032, h * 0.025, h * 0.008, -0.2, 0, TAU); ctx.fill();
  }
  // ── arms (targets) ──
  const shL = [x - sw * 0.45, shY + h * 0.03], shR = [x + sw * 0.45, shY + h * 0.03], armLen = P.arm * h;
  const hands = o.hands || {}, HL = hands.L || [x - sw * 0.6, shY + armLen * 0.93 + breath], HR = hands.R || [x + sw * 0.6, shY + armLen * 0.93 + breath];
  const arm = (sh, hd, bend, front) => {
    const el = ik(sh[0], sh[1], hd[0], hd[1], armLen, bend);
    const sleeveEnd = [lerp(sh[0], el[0], 0.95), lerp(sh[1], el[1], 0.95)];
    stroke2([el, hd], lw * 0.82, front ? skin : shade(skin, -0.08), skinD, ew);
    stroke2([sh, sleeveEnd], lw * 1.05, front ? tc : shade(tc, -0.1), tcD, ew); if (front) rim([sh, sleeveEnd], lw, '#FFFFFF');
    ctx.fillStyle = skinD; ctx.beginPath(); ctx.arc(hd[0], hd[1], lw * 0.58 + ew, 0, TAU); ctx.fill(); ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(hd[0], hd[1], lw * 0.58, 0, TAU); ctx.fill();
    ctx.fillStyle = skin; ctx.strokeStyle = skinD; ctx.lineWidth = ew * 0.8; ctx.beginPath(); ctx.ellipse(hd[0] + lw * 0.42 * (hd[0] > x ? 1 : -1), hd[1] - lw * 0.25, lw * 0.22, lw * 0.32, 0.4, 0, TAU); ctx.fill(); ctx.stroke();
  };
  arm(d > 0 ? shL : shR, d > 0 ? HL : HR, d > 0 ? 1 : -1, false);
  // ── torso ──
  const tg = ctx.createLinearGradient(x - sw * 0.5, shY, x + sw * 0.5, hipY); tg.addColorStop(0, shade(tc, 0.18)); tg.addColorStop(1, shade(tc, -0.15));
  ctx.beginPath(); ctx.moveTo(x - sw * 0.5, shY + h * 0.05); ctx.quadraticCurveTo(x - sw * 0.52, shY - h * 0.005, x - sw * 0.25, shY - h * 0.005); ctx.lineTo(x + sw * 0.25, shY - h * 0.005); ctx.quadraticCurveTo(x + sw * 0.52, shY - h * 0.005, x + sw * 0.5, shY + h * 0.05);
  ctx.lineTo(x + hw * 0.52, hipY + h * 0.03); ctx.quadraticCurveTo(x, hipY + h * 0.06, x - hw * 0.52, hipY + h * 0.03); ctx.closePath();
  ctx.fillStyle = tg; ctx.fill(); ctx.strokeStyle = tcD; ctx.lineWidth = ew; ctx.stroke();
  // clothing details
  if (top.kind === 'stripe') { ctx.save(); ctx.clip(); ctx.fillStyle = top.color2 || '#FFFFFF'; for (let k = 0; k < 4; k++) ctx.fillRect(x - sw, shY + h * 0.07 + k * h * 0.06, sw * 2, h * 0.022); ctx.restore(); ctx.stroke(); }
  if (top.kind === 'hoodie') { ctx.fillStyle = tcD; ctx.beginPath(); ctx.ellipse(x, shY + h * 0.005, sw * 0.32, h * 0.03, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = top.color2 || '#FFFFFF'; ctx.lineWidth = ew; const sws = Math.sin(t * 2.4 + seed) * h * 0.006; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * sw * 0.1, shY + h * 0.02); ctx.lineTo(x + s * sw * 0.12 + sws, shY + h * 0.1); ctx.stroke(); } ctx.fillStyle = shade(tc, -0.12); ctx.beginPath(); ctx.roundRect(x - hw * 0.35, hipY - h * 0.08, hw * 0.7, h * 0.07, h * 0.02); ctx.fill(); }
  if (top.kind === 'shirt') { ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(x - sw * 0.16, shY); ctx.lineTo(x, shY + h * 0.06); ctx.lineTo(x + sw * 0.16, shY); ctx.closePath(); ctx.fill(); ctx.fillStyle = top.color2 || '#C0392B'; ctx.beginPath(); ctx.moveTo(x - h * 0.012, shY + h * 0.02); ctx.lineTo(x + h * 0.012, shY + h * 0.02); ctx.lineTo(x + h * 0.02, shY + h * 0.17); ctx.lineTo(x, shY + h * 0.2); ctx.lineTo(x - h * 0.02, shY + h * 0.17); ctx.closePath(); ctx.fill(); }
  if (top.kind === 'sweater') { ctx.strokeStyle = tcD; ctx.lineWidth = ew; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(x - hw * 0.45 + k * hw * 0.18, hipY - h * 0.01); ctx.lineTo(x - hw * 0.45 + k * hw * 0.18, hipY + h * 0.035); ctx.stroke(); } }
  if (top.kind !== 'shirt') { ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(x, shY, sw * 0.14, h * 0.02, 0, 0, Math.PI); ctx.fill(); }
  // neck
  ctx.fillStyle = skinD; ctx.fillRect(x - R * 0.24, shY - R * 0.55, R * 0.48, R * 0.58);
  // ── front arm ──
  arm(d > 0 ? shR : shL, d > 0 ? HR : HL, d > 0 ? -1 : 1, true);
  // ── head ──
  const hx = x + d * R * 0.03, hy = shY - R * 1.08 + breath * 0.5;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(o.tilt || 0);
  hairBack(hair, R, t, seed);
  for (const s of [-1, 1]) { ctx.fillStyle = skinD; ctx.beginPath(); ctx.ellipse(s * R * 0.95, R * 0.08, R * 0.17, R * 0.22, 0, 0, TAU); ctx.fill(); ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(s * R * 0.95, R * 0.08, R * 0.13, R * 0.18, 0, 0, TAU); ctx.fill(); }
  const hg = ctx.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R * 1.15); hg.addColorStop(0, shade(skin, 0.12)); hg.addColorStop(1, shade(skin, -0.1));
  ctx.beginPath(); ctx.ellipse(0, 0, R, R * 1.06, 0, 0, TAU); ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = skinD; ctx.lineWidth = ew; ctx.stroke();
  face(o, R, d, skin, skinD, hair.color, t, seed);
  hairFront(hair, R, t, seed);
  if (o.glasses) { ctx.strokeStyle = '#2B2F3A'; ctx.lineWidth = R * 0.05; for (const s of [-1, 1]) { ctx.beginPath(); ctx.roundRect(d * R * 0.08 + s * R * 0.37 - R * 0.21, R * 0.02 - R * 0.16, R * 0.42, R * 0.32, R * 0.1); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(d * R * 0.08 - R * 0.16, R * 0.0); ctx.lineTo(d * R * 0.08 + R * 0.16, R * 0.0); ctx.stroke(); }
  ctx.restore();
  ctx.restore();
  return { head: [hx, hy], R, hands: { L: HL, R: HR }, shoulders: { L: shL, R: shR }, shY, hipY };
}

function face(o, R, d, skin, skinD, hairC, t, seed) {
  const m = o.mood || 'calm', fx = d * R * 0.08, ey = R * 0.02, ex = R * 0.36, lk = o.look || [d * 0.2, 0];
  const autoBlink = ((t + seed * 1.7) % 3.4) < 0.11 ? 1 : 0, blink = o.blink ?? autoBlink;
  // blush
  ctx.fillStyle = 'rgba(255,110,110,0.22)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(fx + s * R * 0.55, R * 0.35, R * 0.17, R * 0.1, 0, 0, TAU); ctx.fill(); }
  // eyes
  const wide = m === 'surprised' || m === 'wonder' ? 1.18 : 1, lid = Math.max(blink, m === 'tired' ? 0.5 : m === 'smug' ? 0.35 : 0);
  for (const s of [-1, 1]) {
    const cx = fx + s * ex, cy = ey;
    if (m === 'joy') { ctx.beginPath(); ctx.arc(cx, cy + R * 0.05, R * 0.14, Math.PI * 1.15, Math.PI * 1.85); ctx.strokeStyle = '#2B1E1A'; ctx.lineWidth = R * 0.06; ctx.lineCap = 'round'; ctx.stroke(); continue; }
    ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.15 * wide, R * 0.19 * wide, 0, 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.clip();
    const ix = cx + lk[0] * R * 0.06, iy = cy + lk[1] * R * 0.07;
    ctx.fillStyle = o.eyeColor || '#5B3A29'; ctx.beginPath(); ctx.arc(ix, iy, R * 0.115, 0, TAU); ctx.fill(); ctx.fillStyle = '#1A1210'; ctx.beginPath(); ctx.arc(ix, iy, R * (m === 'surprised' ? 0.045 : 0.062), 0, TAU); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ix - R * 0.04, iy - R * 0.05, R * 0.035, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(ix + R * 0.035, iy + R * 0.035, R * 0.016, 0, TAU); ctx.fill();
    if (lid > 0) { ctx.fillStyle = skin; ctx.fillRect(cx - R * 0.3, cy - R * 0.3, R * 0.6, R * 0.38 * lid * 1.4); }
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.15 * wide, R * 0.19 * wide, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.strokeStyle = '#2B1E1A'; ctx.lineWidth = R * 0.045; ctx.lineCap = 'round'; ctx.stroke();
    if (lid > 0.05) { const ly = cy - R * 0.19 + R * 0.38 * lid * 1.0; ctx.beginPath(); ctx.moveTo(cx - R * 0.15, ly); ctx.quadraticCurveTo(cx, ly + R * 0.03, cx + R * 0.15, ly); ctx.stroke(); }
  }
  // brows
  const B = { calm: [0, 0], happy: [-0.04, 0.1], joy: [-0.08, 0.12], sad: [0.08, -0.35], worried: [0.06, -0.4], surprised: [-0.16, 0], tired: [0.04, 0.1], smug: [0.02, 0.25], wonder: [-0.12, -0.15] }[m] || [0, 0];
  ctx.strokeStyle = shade(hairC, -0.25); ctx.lineWidth = R * 0.075; ctx.lineCap = 'round';
  for (const s of [-1, 1]) { const by = ey - R * 0.33 + B[0] * R, inner = fx + s * R * 0.16, outer = fx + s * R * 0.52; ctx.beginPath(); ctx.moveTo(inner, by + B[1] * R * -0.3 * (m === 'smug' && s > 0 ? -1 : 1)); ctx.quadraticCurveTo((inner + outer) / 2, by - R * 0.05, outer, by + B[1] * R * 0.12); ctx.stroke(); }
  // nose
  ctx.strokeStyle = skinD; ctx.lineWidth = R * 0.045; ctx.beginPath(); ctx.arc(fx + d * R * 0.02, R * 0.3, R * 0.07, -0.2 * Math.PI, 0.6 * Math.PI); ctx.stroke();
  // mouth
  const mo = o.mouth || { happy: 'smile', joy: 'grin', sad: 'frown', worried: 'wobble', surprised: 'o', wonder: 'open', tired: 'flat', smug: 'smirk', calm: 'soft' }[m] || 'soft';
  const mx = fx + d * R * 0.02, my = R * 0.56, dark = '#5A1F24';
  ctx.lineCap = 'round'; ctx.strokeStyle = '#6B2A2A'; ctx.lineWidth = R * 0.05;
  if (mo === 'smile') { ctx.beginPath(); ctx.arc(mx, my - R * 0.1, R * 0.2, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); }
  else if (mo === 'soft') { ctx.beginPath(); ctx.arc(mx, my - R * 0.18, R * 0.2, 0.32 * Math.PI, 0.68 * Math.PI); ctx.stroke(); }
  else if (mo === 'grin' || mo === 'open') { ctx.beginPath(); if (mo === 'grin') { ctx.moveTo(mx - R * 0.24, my - R * 0.06); ctx.quadraticCurveTo(mx, my + R * 0.32, mx + R * 0.24, my - R * 0.06); ctx.closePath(); } else ctx.ellipse(mx, my, R * 0.13, R * 0.15, 0, 0, TAU); ctx.fillStyle = dark; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(mx - R * 0.3, my - R * 0.12, R * 0.6, R * 0.08); ctx.fillStyle = '#E86A7A'; ctx.beginPath(); ctx.ellipse(mx, my + R * 0.16, R * 0.14, R * 0.08, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  else if (mo === 'o') { ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(mx, my, R * 0.08, R * 0.1, 0, 0, TAU); ctx.fill(); }
  else if (mo === 'frown') { ctx.beginPath(); ctx.arc(mx, my + R * 0.12, R * 0.16, 1.2 * Math.PI, 1.8 * Math.PI); ctx.stroke(); }
  else if (mo === 'flat') { ctx.beginPath(); ctx.moveTo(mx - R * 0.12, my); ctx.lineTo(mx + R * 0.12, my); ctx.stroke(); }
  else if (mo === 'smirk') { ctx.beginPath(); ctx.moveTo(mx - R * 0.12, my); ctx.quadraticCurveTo(mx + R * 0.05, my + R * 0.04, mx + R * 0.16, my - R * 0.08); ctx.stroke(); }
  else if (mo === 'wobble') { ctx.beginPath(); for (let k = 0; k <= 8; k++) ctx.lineTo(mx - R * 0.15 + k * R * 0.0375, my + Math.sin(k * 1.7) * R * 0.025); ctx.stroke(); }
}

function hairFill(R, color) { const g = ctx.createLinearGradient(-R, -R * 1.2, R * 0.6, R * 0.2); g.addColorStop(0, shade(color, 0.22)); g.addColorStop(1, shade(color, -0.2)); return g; }
function hairShine(R) { ctx.save(); ctx.globalAlpha = 0.28; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = R * 0.07; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(-R * 0.05, -R * 0.15, R * 0.78, Math.PI * 1.2, Math.PI * 1.45); ctx.stroke(); ctx.restore(); }
function hairBack(hair, R, t, seed) {
  const c = hair.color, st = hair.style;
  if (st === 'ponytail') { const a = 0.35 + Math.sin(t * 3 + seed) * 0.12; ctx.save(); ctx.translate(R * 0.75, -R * 0.55); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(R * 0.35, R * 0.55, R * 0.32, R * 0.7, -0.2, 0, TAU); ctx.fillStyle = hairFill(R, c); ctx.fill(); ctx.strokeStyle = shade(c, -0.35); ctx.lineWidth = R * 0.03; ctx.stroke(); ctx.restore(); }
  if (st === 'bob') { const sw = Math.sin(t * 2 + seed) * R * 0.02; ctx.beginPath(); ctx.moveTo(-R * 1.15, R * 0.55); ctx.quadraticCurveTo(-R * 1.35, -R * 1.45, 0, -R * 1.3); ctx.quadraticCurveTo(R * 1.35, -R * 1.45, R * 1.15 + sw, R * 0.55); ctx.quadraticCurveTo(0, R * 0.75, -R * 1.15 + sw, R * 0.55); ctx.closePath(); ctx.fillStyle = hairFill(R, c); ctx.fill(); ctx.strokeStyle = shade(c, -0.35); ctx.lineWidth = R * 0.03; ctx.stroke(); }
}
function hairFront(hair, R, t, seed) {
  const c = hair.color, st = hair.style, edge = shade(c, -0.35);
  ctx.fillStyle = hairFill(R, c); ctx.strokeStyle = edge; ctx.lineWidth = R * 0.03;
  if (st === 'bald') return;
  if (st === 'old') { for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * R * 0.9, -R * 0.02, R * 0.14, R * 0.3, s * 0.25, 0, TAU); ctx.fill(); ctx.stroke(); } ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(-R * 0.3, -R * 0.75, R * 0.25, R * 0.1, -0.4, 0, TAU); ctx.fill(); ctx.restore(); return; }
  if (st === 'curly') { for (let i = 0; i < 11; i++) { const a = Math.PI * (1.0 + i / 10), r = R * (0.98 + (i % 2) * 0.06); ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r * 1.02 - R * 0.05, R * 0.27, 0, TAU); ctx.fill(); ctx.stroke(); } hairShine(R); return; }
  ctx.beginPath(); ctx.moveTo(-R * 1.02, R * 0.05);
  ctx.bezierCurveTo(-R * 1.18, -R * 1.52, R * 1.18, -R * 1.52, R * 1.02, R * 0.05);
  if (st === 'messy') { ctx.lineTo(R * 0.85, -R * 0.35); ctx.lineTo(R * 0.55, -R * 0.42); ctx.lineTo(R * 0.4, -R * 0.3); ctx.lineTo(R * 0.15, -R * 0.48); ctx.lineTo(-R * 0.1, -R * 0.33); ctx.lineTo(-R * 0.35, -R * 0.5); ctx.lineTo(-R * 0.6, -R * 0.32); ctx.lineTo(-R * 0.85, -R * 0.4); }
  else if (st === 'bob' || st === 'ponytail') { ctx.quadraticCurveTo(R * 0.6, -R * 0.62, R * 0.1, -R * 0.42); ctx.quadraticCurveTo(-R * 0.55, -R * 0.75, -R * 0.95, -R * 0.1); }
  else { ctx.quadraticCurveTo(R * 0.55, -R * 0.68, R * 0.05, -R * 0.5); ctx.quadraticCurveTo(-R * 0.5, -R * 0.62, -R * 1.02, R * 0.05); }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  if (st === 'messy') { for (const [a, l] of [[-0.6, 0.35], [0.1, 0.42], [0.7, 0.3]]) { ctx.beginPath(); ctx.moveTo(Math.sin(a) * R * 0.9 - R * 0.08, -Math.cos(a) * R * 0.9); ctx.lineTo(Math.sin(a) * R * (0.9 + l), -Math.cos(a) * R * (0.9 + l) + Math.sin(t * 3 + a) * R * 0.03); ctx.lineTo(Math.sin(a) * R * 0.9 + R * 0.08, -Math.cos(a) * R * 0.9); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
  hairShine(R);
}
