// PRO 2D · character rig v2. Continuous cel-shaded silhouettes (two-tone shading + rim light, light from TOP-LEFT),
// tapered limbs with real shoulders / elbows / knees, mitten hands with thumbs, shaped shoes, egg-shaped heads with jaw,
// big expressive eyes, asymmetric relaxed poses. Same call shape as rig v1:
// human({ x, y, h, age, dir, t, seed, skin, hair:{style,color}, top:{kind,color,color2}, pants, shoes, mood, mouth, look,
//         hands:{L,R}, legs:'stand'|'walk'|'sit', phase, lean, tilt, glasses, blink, eyeColor })
import { ctx, TAU, lerp, clamp } from './lib.js';
import { shade, SKIN } from './rig.js';
export { SKIN, shade };

const AGE = {
  kid:   { head: 0.30, sh: 0.60, waist: 0.46, hip: 0.385, knee: 0.20, shW: 0.115, waistW: 0.095, hipW: 0.10, arm: 0.27, wid: 1.25, round: 0.48 },
  teen:  { head: 0.235, sh: 0.70, waist: 0.535, hip: 0.455, knee: 0.24, shW: 0.12, waistW: 0.085, hipW: 0.093, arm: 0.32, wid: 1.05, round: 0.43 },
  adult: { head: 0.215, sh: 0.735, waist: 0.56, hip: 0.47, knee: 0.25, shW: 0.128, waistW: 0.088, hipW: 0.097, arm: 0.335, wid: 1.0, round: 0.42 },
  old:   { head: 0.215, sh: 0.72, waist: 0.55, hip: 0.465, knee: 0.245, shW: 0.128, waistW: 0.095, hipW: 0.1, arm: 0.33, wid: 1.0, round: 0.43 },
};

// ── cel-shaded part: outline → shadow tone → base tone (shifted toward the light) → rim light crescent ──
export let EW = 3; export const setEW = (v) => { EW = v; };
export function part(path, base, o = {}) {
  const s = o.s ?? EW * 3.2, r = o.r ?? EW * 1.3;
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = EW * 2; ctx.strokeStyle = o.edge ?? shade(base, -0.55); ctx.stroke(path); ctx.restore();
  ctx.save(); ctx.clip(path);
  ctx.fillStyle = r > 0 ? (o.light ?? shade(base, 0.28)) : base; ctx.fill(path);
  ctx.save(); if (r > 0) { ctx.translate(r, r * 0.8); ctx.clip(path); ctx.translate(-r, -r * 0.8); }
  ctx.fillStyle = o.shadow ?? shade(base, -0.2); ctx.fill(path);
  ctx.translate(-s, -s * 0.75); ctx.fillStyle = base; ctx.fill(path); ctx.restore();
  if (o.after) o.after();
  ctx.restore();
}
// tapered limb as ONE smooth closed outline (no overlapping sub-paths, so shading + rim light stay clean)
export function chain(pts, ws) {
  const [a, j, c] = pts.length === 3 ? pts : [pts[0], [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2], pts[1]];
  const w = pts.length === 3 ? ws : [ws[0], (ws[0] + ws[1]) / 2, ws[1]];
  const P = [2 * j[0] - (a[0] + c[0]) / 2, 2 * j[1] - (a[1] + c[1]) / 2], N = 24, L = [], R = [];
  const at = (u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * P[0] + u * u * c[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * P[1] + u * u * c[1]];
  const wd = (u) => (u < 0.5 ? lerp(w[0], w[1], u * 2) : lerp(w[1], w[2], (u - 0.5) * 2)) / 2;
  for (let k = 0; k <= N; k++) { const u = k / N, q = at(u), q2 = at(Math.min(1, u + 0.01)), q1 = at(Math.max(0, u - 0.01)); let tx = q2[0] - q1[0], ty = q2[1] - q1[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl; const r = wd(u); L.push([q[0] - ty * r, q[1] + tx * r]); R.push([q[0] + ty * r, q[1] - tx * r]); }
  const p = new Path2D(), e0 = at(0), e1 = at(1), t0 = Math.atan2(L[0][1] - e0[1], L[0][0] - e0[0]), t1 = Math.atan2(R[N][1] - e1[1], R[N][0] - e1[0]);
  p.moveTo(L[0][0], L[0][1]); for (let k = 1; k <= N; k++) p.lineTo(L[k][0], L[k][1]);
  p.arc(e1[0], e1[1], wd(1), t1 + Math.PI, t1, true); p.lineTo(R[N][0], R[N][1]);
  for (let k = N; k >= 0; k--) p.lineTo(R[k][0], R[k][1]);
  p.arc(e0[0], e0[1], wd(0), t0 + Math.PI, t0, true); p.closePath();
  return p;
}
function ik(ax, ay, bx, by, l1, l2, bend) { const dx = bx - ax, dy = by - ay, d = Math.max(1, Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01)); const a = Math.atan2(dy, dx), c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), ang = a - Math.sign(bend || 1) * Math.acos(c); return [ax + Math.cos(ang) * l1, ay + Math.sin(ang) * l1]; }
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

export function human(o) {
  const A = AGE[o.age || 'adult'], h = o.h || 700, d = o.dir || 1, t = o.t || 0, seed = o.seed || 0, x = o.x, y = o.y;
  EW = Math.max(1.6, h * 0.0036);
  const breath = Math.sin(t * 2.1 + seed) * h * 0.0035, sway = Math.sin(t * 0.9 + seed) * h * 0.004;
  const skin = o.skin || SKIN.light, top = o.top || { kind: 'tee', color: '#4F8EDB' }, tc = top.color;
  const pants = o.pants || '#3B4A6B', shoes = o.shoes || '#2B2F3A', hair = o.hair || { style: 'short', color: '#4A3326' };
  const hipShift = (o.legs === 'stand' || !o.legs ? 1 : 0) * h * 0.012 * d;
  const shY = y - A.sh * h + breath, waistY = y - A.waist * h + breath * 0.5, hipY = y - A.hip * h, kneeY = y - A.knee * h;
  const sw = A.shW * h, ww = A.waistW * h, hw = A.hipW * h, hx0 = x + hipShift;
  const longSleeve = top.kind !== 'tee' && top.kind !== 'stripe';
  ctx.save();
  if (o.lean) { ctx.translate(x, y); ctx.rotate((o.lean * Math.PI / 180) * d); ctx.translate(-x, -y); }
  // ground contact shadow
  ctx.save(); ctx.filter = `blur(${Math.round(h * 0.012)}px)`; ctx.fillStyle = 'rgba(25,20,45,0.25)'; ctx.beginPath(); ctx.ellipse(x + h * 0.03, y + h * 0.006, h * 0.16, h * 0.02, 0, 0, TAU); ctx.fill(); ctx.restore();

  // ── legs ──
  const hipL = [hx0 - hw * 0.5, hipY], hipR = [hx0 + hw * 0.5, hipY], legLen = A.hip * h, l1 = legLen * 0.52, l2 = legLen * 0.5;
  let fL, fR;
  if (o.legs === 'sit') { fL = [x + d * h * 0.17 - h * 0.045, y]; fR = [x + d * h * 0.17 + h * 0.045, y]; }
  else if (o.legs === 'walk') { const s = Math.sin(o.phase || 0); fL = [x - hw * 0.45 + s * h * 0.09 * d, y - Math.max(0, -Math.cos(o.phase || 0)) * h * 0.025]; fR = [x + hw * 0.45 - s * h * 0.09 * d, y - Math.max(0, Math.cos(o.phase || 0)) * h * 0.025]; }
  else { fL = [x - hw * 0.62, y]; fR = [x + hw * 0.5, y]; }
  const legW = [h * 0.085 * A.wid, h * 0.06 * A.wid, h * 0.047 * A.wid];
  for (const [hp, f, back] of [[hipL, fL, true], [hipR, fR, false]]) {
    const ank = [f[0], f[1] - h * 0.035], dd = Math.hypot(ank[0] - hp[0], ank[1] - hp[1]), k1 = o.legs === 'walk' ? Math.max(dd * 0.51, l1) : dd * 0.508, k2 = o.legs === 'walk' ? Math.max(dd * 0.51, l2) : dd * 0.508;
    const knee = o.legs === 'sit' ? [f[0] - d * h * 0.01, hipY] : ik(hp[0], hp[1], ank[0], ank[1], k1, k2, d);
    const shoeP = new Path2D(); const tx = d * h * 0.06; shoeP.moveTo(ank[0] - h * 0.035, ank[1] - h * 0.005); shoeP.bezierCurveTo(ank[0] - h * 0.04, f[1] + h * 0.005, ank[0] + tx + d * h * 0.04, f[1] + h * 0.006, ank[0] + tx + d * h * 0.035, f[1] - h * 0.022); shoeP.bezierCurveTo(ank[0] + tx + d * h * 0.02, ank[1] - h * 0.02, ank[0] + h * 0.02, ank[1] - h * 0.03, ank[0] - h * 0.035, ank[1] - h * 0.005); shoeP.closePath();
    part(chain([hp, knee, ank], legW), back ? shade(pants, -0.08) : pants);
    part(shoeP, shoes, { after: () => { ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(ank[0] - h * 0.06, f[1] - h * 0.008, h * 0.17, h * 0.008); } });
  }

  // ── arms setup ──
  const shL = [x - sw * 0.82, shY + h * 0.03], shR = [x + sw * 0.82, shY + h * 0.03], aL1 = A.arm * h * 0.52, aL2 = A.arm * h * 0.5;
  const hands = o.hands || {}, relaxed = (s) => [x + s * sw * 1.04, shY + h * 0.03 + A.arm * h * 0.93 + breath];
  const HL = hands.L || relaxed(-1), HR = hands.R || relaxed(1);
  const armW = [h * 0.056 * A.wid, h * 0.044 * A.wid, h * 0.036 * A.wid];
  const drawArm = (sh, hd, bendSign, back) => {
    const ad = Math.hypot(hd[0] - sh[0], hd[1] - sh[1]), el = ik(sh[0], sh[1], hd[0], hd[1], Math.max(aL1 * 0.97, ad * 0.506), Math.max(aL2 * 0.97, ad * 0.506), bendSign), dir = [hd[0] - el[0], hd[1] - el[1]], dl = Math.hypot(...dir) || 1, ux = dir[0] / dl, uy = dir[1] / dl;
    const wrist = [hd[0] - ux * h * 0.012, hd[1] - uy * h * 0.012];
    part(chain([sh, el, wrist], armW), back ? shade(skin, -0.06) : skin, { edge: shade(skin, -0.5) });
    // sleeve
    const sc = back ? shade(tc, -0.08) : tc;
    if (longSleeve) { const cuff = lerp2(el, wrist, 0.82); part(chain([sh, el, cuff], [armW[0] * 1.12, armW[1] * 1.12, armW[2] * 1.18]), sc); part(chain([lerp2(el, wrist, 0.78), cuff], [armW[2] * 1.2, armW[2] * 1.2]), shade(sc, top.kind === 'shirt' ? 0.3 : -0.12), { r: 0, s: EW }); }
    else { const end = lerp2(sh, el, 0.55); part(chain([sh, end], [armW[0] * 1.18, armW[0] * 1.08]), sc); }
    // mitten hand with thumb
    const hp = new Path2D(), cx = hd[0] + ux * h * 0.012, cy = hd[1] + uy * h * 0.012, ang = Math.atan2(uy, ux), side = (hd[0] > x ? 1 : -1);
    const thx = cx + Math.sin(ang) * h * 0.022 * side, thy = cy - Math.cos(ang) * h * 0.022 * side, tp2 = new Path2D(); tp2.ellipse(thx, thy, h * 0.012 * A.wid, h * 0.019 * A.wid, ang + 0.6 * side, 0, TAU);
    part(tp2, skin, { edge: shade(skin, -0.5), s: EW * 1.5, r: 0 });
    hp.ellipse(cx, cy, h * 0.033 * A.wid, h * 0.027 * A.wid, ang, 0, TAU);
    part(hp, skin, { edge: shade(skin, -0.5), s: EW * 2 });
  };
  // back arm (behind torso)
  drawArm(d > 0 ? shL : shR, d > 0 ? HL : HR, d > 0 ? -1 : 1, true);

  // ── torso ──
  if (top.kind === 'hoodie') { const hood = new Path2D(); hood.ellipse(x, shY - h * 0.005, sw * 0.55, h * 0.04, 0, 0, TAU); part(hood, shade(tc, -0.12)); }
  const tp = new Path2D();
  tp.moveTo(x - h * 0.035, shY - h * 0.012); tp.quadraticCurveTo(x - sw * 0.85, shY - h * 0.012, x - sw, shY + h * 0.045);
  tp.bezierCurveTo(x - sw * 1.02, shY + h * 0.1, x - ww * 1.08, waistY - h * 0.05, x - ww, waistY);
  tp.quadraticCurveTo(hx0 - hw * 1.08, hipY - h * 0.02, hx0 - hw * 1.0, hipY + h * 0.035);
  tp.quadraticCurveTo(hx0, hipY + h * 0.055, hx0 + hw * 1.0, hipY + h * 0.035);
  tp.quadraticCurveTo(hx0 + hw * 1.08, hipY - h * 0.02, x + ww, waistY);
  tp.bezierCurveTo(x + ww * 1.08, waistY - h * 0.05, x + sw * 1.02, shY + h * 0.1, x + sw, shY + h * 0.045);
  tp.quadraticCurveTo(x + sw * 0.85, shY - h * 0.012, x + h * 0.035, shY - h * 0.012); tp.closePath();
  const deco = () => {
    if (top.kind === 'stripe') { ctx.fillStyle = top.color2 || '#FFFFFF'; for (let k = 0; k < 5; k++) ctx.fillRect(x - sw * 1.2, shY + h * (0.055 + k * 0.055), sw * 2.4, h * 0.018); }
    if (top.kind === 'shirt') { ctx.fillStyle = shade(tc, -0.25); for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(x + h * 0.003, shY + h * (0.09 + k * 0.05), h * 0.0045, 0, TAU); ctx.fill(); } ctx.fillStyle = shade(pants, -0.3); ctx.fillRect(hx0 - hw * 1.1, hipY - h * 0.008, hw * 2.2, h * 0.022); ctx.fillStyle = '#C9A24A'; ctx.fillRect(hx0 - h * 0.012, hipY - h * 0.008, h * 0.024, h * 0.022); }
    if (top.kind === 'hoodie') { const pk = new Path2D(); pk.roundRect(x - ww * 0.75, waistY - h * 0.005, ww * 1.5, h * 0.075, h * 0.02); ctx.fillStyle = shade(tc, -0.14); ctx.fill(pk); ctx.strokeStyle = shade(tc, -0.4); ctx.lineWidth = EW * 0.8; ctx.stroke(pk); }
    if (top.kind === 'sweater') { ctx.strokeStyle = shade(tc, -0.3); ctx.lineWidth = EW; for (let k = -6; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(hx0 + k * hw * 0.16, hipY - h * 0.005); ctx.lineTo(hx0 + k * hw * 0.16, hipY + h * 0.04); ctx.stroke(); } }
  };
  part(tp, tc, { after: deco });
  // neckline / collar
  if (top.kind === 'shirt') { for (const s of [-1, 1]) { const cp = new Path2D(); cp.moveTo(x, shY + h * 0.05); cp.lineTo(x + s * h * 0.048, shY - h * 0.016); cp.lineTo(x + s * h * 0.06, shY + h * 0.025); cp.closePath(); part(cp, shade(tc, 0.45), { r: 0, s: EW }); } const tie = new Path2D(); tie.moveTo(x - h * 0.012, shY + h * 0.035); tie.lineTo(x + h * 0.012, shY + h * 0.035); tie.lineTo(x + h * 0.02, shY + h * 0.17); tie.lineTo(x, shY + h * 0.195); tie.lineTo(x - h * 0.02, shY + h * 0.17); tie.closePath(); part(tie, top.color2 || '#D9534F', { s: EW * 1.5, r: EW }); }

  // ── neck + head ──
  const headH = A.head * h * 1.12, Hh = headH * 0.5, Wd = headH * A.round, hxC = x + d * Wd * 0.04 + sway * 0.4, hyC = shY - h * 0.028 - Hh * 0.88 + breath * 0.3 + (o.age === 'old' ? h * 0.012 : 0);
  const chinY = hyC + Hh * 0.88;
  part(chain([[x, shY + h * 0.01], [hxC, chinY - Hh * 0.2]], [h * 0.044 * A.wid, h * 0.04 * A.wid]), shade(skin, -0.12), { edge: shade(skin, -0.5), r: 0 });
  if (top.kind !== 'shirt') { const nl = new Path2D(); nl.ellipse(x, shY - h * 0.004, h * 0.04 * A.wid, h * 0.014, 0, 0, Math.PI); ctx.fillStyle = shade(tc, -0.35); ctx.fill(nl); }
  // front arm (over torso)
  drawArm(d > 0 ? shR : shL, d > 0 ? HR : HL, d > 0 ? 1 : -1, false);

  ctx.save(); ctx.translate(hxC, hyC); ctx.rotate(o.tilt || 0);
  hairBack(hair, Wd, Hh, t, seed);
  for (const s of [-1, 1]) { const ep = new Path2D(); ep.ellipse(s * Wd * 0.98, Hh * 0.08, Wd * 0.17, Wd * 0.24, s * 0.15, 0, TAU); part(ep, skin, { edge: shade(skin, -0.5), r: 0, s: EW * 1.5 }); }
  const hp = new Path2D(); hp.moveTo(0, -Hh); hp.bezierCurveTo(Wd * 1.12, -Hh, Wd * 1.08, Hh * 0.3, Wd * 0.6, Hh * 0.78); hp.quadraticCurveTo(0, Hh * 1.08, -Wd * 0.6, Hh * 0.78); hp.bezierCurveTo(-Wd * 1.08, Hh * 0.3, -Wd * 1.12, -Hh, 0, -Hh); hp.closePath();
  part(hp, skin, { edge: shade(skin, -0.5), s: EW * 3.5, r: EW * 1.5, after: () => face(o, Wd, Hh, d, skin, hair.color, t, seed) });
  hairFront(hair, Wd, Hh, t, seed);
  if (o.glasses) { ctx.strokeStyle = '#2B2F3A'; ctx.lineWidth = Wd * 0.055; for (const s of [-1, 1]) { ctx.beginPath(); ctx.roundRect(d * Wd * 0.08 + s * Wd * 0.42 - Wd * 0.26, Hh * 0.08 - Wd * 0.2, Wd * 0.52, Wd * 0.4, Wd * 0.13); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(d * Wd * 0.08 - Wd * 0.16, Hh * 0.06); ctx.lineTo(d * Wd * 0.08 + Wd * 0.16, Hh * 0.06); ctx.stroke(); }
  ctx.restore();
  ctx.restore();
  return { head: [hxC, hyC], R: Wd, hands: { L: HL, R: HR }, shoulders: { L: shL, R: shR }, shY, hipY };
}

function face(o, W, Hh, d, skin, hairC, t, seed) {
  const m = o.mood || 'calm', fx = d * W * 0.08, ey = Hh * 0.1, ex = W * 0.42, lk = o.look || [d * 0.2, 0];
  const autoBlink = ((t + seed * 1.7) % 3.4) < 0.11 ? 1 : 0, blink = o.blink ?? autoBlink;
  // blush + jaw shadow
  for (const s of [-1, 1]) { const g = ctx.createRadialGradient(fx + s * W * 0.62, Hh * 0.42, 1, fx + s * W * 0.62, Hh * 0.42, W * 0.26); g.addColorStop(0, 'rgba(255,105,105,0.35)'); g.addColorStop(1, 'rgba(255,105,105,0)'); ctx.fillStyle = g; ctx.fillRect(fx + s * W * 0.62 - W * 0.3, Hh * 0.12, W * 0.6, W * 0.6); }
  const wide = m === 'surprised' || m === 'wonder' ? 1.15 : 1, lid = Math.max(blink, m === 'tired' ? 0.45 : m === 'smug' ? 0.32 : 0);
  for (const s of [-1, 1]) {
    const cx = fx + s * ex, cy = ey, rx = W * 0.2 * wide, ry = W * 0.25 * wide;
    if (m === 'joy') { ctx.beginPath(); ctx.arc(cx, cy + W * 0.06, W * 0.17, Math.PI * 1.12, Math.PI * 1.88); ctx.strokeStyle = '#2A1B17'; ctx.lineWidth = W * 0.075; ctx.lineCap = 'round'; ctx.stroke(); continue; }
    ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.clip();
    ctx.fillStyle = 'rgba(120,110,140,0.25)'; ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 0.45);
    const ix = cx + lk[0] * W * 0.07, iy = cy + lk[1] * W * 0.08 + W * 0.02, ir = W * 0.145;
    const ig = ctx.createRadialGradient(ix, iy + ir * 0.4, ir * 0.2, ix, iy, ir); ig.addColorStop(0, shade(o.eyeColor || '#6B4430', 0.35)); ig.addColorStop(1, o.eyeColor || '#6B4430'); ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, TAU); ctx.fill();
    ctx.fillStyle = '#16100E'; ctx.beginPath(); ctx.arc(ix, iy, ir * (m === 'surprised' ? 0.38 : 0.52), 0, TAU); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ix - ir * 0.38, iy - ir * 0.42, ir * 0.3, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(ix + ir * 0.35, iy + ir * 0.35, ir * 0.13, 0, TAU); ctx.fill();
    if (lid > 0) { ctx.fillStyle = shade(skin, -0.05); ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2 * lid); }
    ctx.restore();
    // upper lash line with outer flick
    const ly = lid > 0.05 ? cy - ry + ry * 2 * lid : null;
    ctx.strokeStyle = '#2A1B17'; ctx.lineCap = 'round'; ctx.lineWidth = W * 0.06;
    ctx.beginPath(); if (ly == null) ctx.ellipse(cx, cy, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.95); else { ctx.moveTo(cx - rx, ly); ctx.quadraticCurveTo(cx, ly + W * 0.03, cx + rx, ly); } ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + s * rx * 0.95, (ly ?? cy - ry * 0.35)); ctx.lineTo(cx + s * rx * 1.22, (ly ?? cy - ry * 0.35) - W * 0.06); ctx.lineWidth = W * 0.045; ctx.stroke();
    ctx.strokeStyle = 'rgba(42,27,23,0.35)'; ctx.lineWidth = W * 0.025; ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.95, ry * 0.95, 0, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
  }
  // brows (tapered)
  const B = { calm: [0, 0], happy: [-0.04, 0.1], joy: [-0.08, 0.12], sad: [0.06, -0.4], worried: [0.05, -0.45], surprised: [-0.18, 0], tired: [0.05, 0.1], smug: [0.02, 0.3], wonder: [-0.12, -0.2] }[m] || [0, 0];
  ctx.fillStyle = shade(hairC, -0.3);
  for (const s of [-1, 1]) { const by = ey - W * 0.46 + B[0] * W, inner = fx + s * W * 0.2, outer = fx + s * W * 0.68, iy = by - B[1] * W * 0.28 * (m === 'smug' && s > 0 ? -1 : 1), oy = by + B[1] * W * 0.1;
    ctx.beginPath(); ctx.moveTo(inner, iy - W * 0.045); ctx.quadraticCurveTo((inner + outer) / 2, by - W * 0.12, outer, oy - W * 0.01); ctx.quadraticCurveTo((inner + outer) / 2, by - W * 0.03, inner, iy + W * 0.045); ctx.closePath(); ctx.fill(); }
  // nose
  ctx.strokeStyle = shade(skin, -0.35); ctx.lineWidth = W * 0.05; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(fx + d * W * 0.06, Hh * 0.32); ctx.quadraticCurveTo(fx + d * W * 0.12, Hh * 0.46, fx - d * W * 0.02, Hh * 0.47); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(fx + d * W * 0.0, Hh * 0.36, W * 0.035, 0, TAU); ctx.fill();
  // mouth
  const mo = o.mouth || { happy: 'smile', joy: 'grin', sad: 'frown', worried: 'wobble', surprised: 'o', wonder: 'open', tired: 'flat', smug: 'smirk', calm: 'soft' }[m] || 'soft';
  const mx = fx, my = Hh * 0.66, dark = '#5A1F24', line = '#7A2E2E';
  ctx.lineCap = 'round'; ctx.strokeStyle = line; ctx.lineWidth = W * 0.055;
  if (mo === 'smile' || mo === 'soft') { const r = mo === 'smile' ? W * 0.26 : W * 0.2, a0 = mo === 'smile' ? 0.18 : 0.3; ctx.beginPath(); ctx.arc(mx, my - r * 0.75, r, a0 * Math.PI, (1 - a0) * Math.PI); ctx.stroke(); if (mo === 'smile') for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(mx + s * r * 0.95, my - r * 0.45, W * 0.04, 0, TAU); ctx.fillStyle = 'rgba(122,46,46,0.25)'; ctx.fill(); } }
  else if (mo === 'grin' || mo === 'open') { const p = new Path2D(); if (mo === 'grin') { p.moveTo(mx - W * 0.3, my - W * 0.06); p.quadraticCurveTo(mx, my + W * 0.42, mx + W * 0.3, my - W * 0.06); p.quadraticCurveTo(mx, my + W * 0.02, mx - W * 0.3, my - W * 0.06); } else p.ellipse(mx, my, W * 0.15, W * 0.18, 0, 0, TAU); ctx.fillStyle = dark; ctx.fill(p); ctx.save(); ctx.clip(p); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(mx - W * 0.35, my - W * 0.15, W * 0.7, W * 0.12); ctx.fillStyle = '#E86A7A'; ctx.beginPath(); ctx.ellipse(mx, my + W * 0.22, W * 0.17, W * 0.1, 0, 0, TAU); ctx.fill(); ctx.restore(); ctx.lineWidth = W * 0.035; ctx.stroke(p); }
  else if (mo === 'o') { ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(mx, my, W * 0.09, W * 0.12, 0, 0, TAU); ctx.fill(); }
  else if (mo === 'frown') { ctx.beginPath(); ctx.arc(mx, my + W * 0.14, W * 0.18, 1.2 * Math.PI, 1.8 * Math.PI); ctx.stroke(); }
  else if (mo === 'flat') { ctx.beginPath(); ctx.moveTo(mx - W * 0.14, my); ctx.quadraticCurveTo(mx, my + W * 0.02, mx + W * 0.14, my); ctx.stroke(); }
  else if (mo === 'smirk') { ctx.beginPath(); ctx.moveTo(mx - W * 0.14, my + W * 0.02); ctx.quadraticCurveTo(mx + W * 0.06, my + W * 0.06, mx + W * 0.2, my - W * 0.08); ctx.stroke(); }
  else if (mo === 'wobble') { ctx.beginPath(); for (let k = 0; k <= 8; k++) ctx.lineTo(mx - W * 0.17 + k * W * 0.0425, my + Math.sin(k * 1.7) * W * 0.028); ctx.stroke(); }
  // age lines for old
  if (o.age === 'old') { ctx.strokeStyle = 'rgba(122,70,50,0.35)'; ctx.lineWidth = W * 0.025; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(fx + s * W * 0.68, ey + W * 0.05, W * 0.1, s > 0 ? -0.6 : Math.PI - 0.6, s > 0 ? 0.6 : Math.PI + 0.6); ctx.stroke(); ctx.beginPath(); ctx.arc(mx + s * W * 0.32, my - W * 0.12, W * 0.16, s > 0 ? -0.3 : Math.PI - 0.6, s > 0 ? 0.6 : Math.PI + 0.3); ctx.stroke(); } }
}

function hairBack(hair, W, Hh, t, seed) {
  const c = hair.color, st = hair.style;
  if (st === 'ponytail') { const a = 0.3 + Math.sin(t * 3 + seed) * 0.12, p = new Path2D(); p.ellipse(0, 0, W * 0.34, W * 0.8, 0, 0, TAU); ctx.save(); ctx.translate(W * 0.75, -Hh * 0.55); ctx.rotate(a); ctx.translate(W * 0.3, W * 0.7); part(p, c); ctx.restore(); }
  if (st === 'bob') { const sw = Math.sin(t * 2 + seed) * W * 0.02, p = new Path2D(); p.moveTo(-W * 1.18, Hh * 0.6); p.bezierCurveTo(-W * 1.4, -Hh * 1.5, W * 1.4, -Hh * 1.5, W * 1.18 + sw, Hh * 0.6); p.quadraticCurveTo(0, Hh * 0.85, -W * 1.18 + sw, Hh * 0.6); p.closePath(); part(p, shade(c, -0.08)); }
}
function hairFront(hair, W, Hh, t, seed) {
  const c = hair.color, st = hair.style;
  if (st === 'bald') return;
  if (st === 'old') { for (const s of [-1, 1]) { const p = new Path2D(); p.ellipse(s * W * 0.93, -Hh * 0.08, W * 0.17, Hh * 0.32, s * 0.25, 0, TAU); part(p, c, { r: EW }); } ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(-W * 0.35, -Hh * 0.72, W * 0.28, W * 0.1, -0.4, 0, TAU); ctx.fill(); ctx.restore(); return; }
  const p = new Path2D();
  if (st === 'curly') { for (let i = 0; i < 13; i++) { const a = Math.PI * (0.95 + i / 12 * 1.1), rr = 1.0 + (i % 2) * 0.06; p.moveTo(Math.cos(a) * W * rr + W * 0.3, Math.sin(a) * Hh * rr * 1.02 - Hh * 0.05); p.arc(Math.cos(a) * W * rr, Math.sin(a) * Hh * rr * 1.02 - Hh * 0.05, W * 0.3, 0, TAU); } part(p, c); return; }
  // volume cap from temple to temple, then a swept fringe
  p.moveTo(-W * 1.04, Hh * 0.12);
  p.bezierCurveTo(-W * 1.25, -Hh * 1.45, W * 1.25, -Hh * 1.45, W * 1.04, Hh * 0.12);
  if (st === 'messy') { const pts = [[0.92, -0.25], [0.7, -0.5], [0.55, -0.32], [0.3, -0.58], [0.1, -0.36], [-0.15, -0.6], [-0.35, -0.38], [-0.6, -0.55], [-0.75, -0.3], [-0.98, -0.2]]; for (const [px, py] of pts) p.lineTo(px * W, py * Hh); }
  else if (st === 'bob' || st === 'ponytail') { p.quadraticCurveTo(W * 0.85, -Hh * 0.45, W * 0.2, -Hh * 0.5); p.quadraticCurveTo(-W * 0.4, -Hh * 0.62, -W * 1.0, -Hh * 0.1); }
  else { p.quadraticCurveTo(W * 0.95, -Hh * 0.35, W * 0.55, -Hh * 0.5); p.quadraticCurveTo(W * 0.15, -Hh * 0.72, -W * 0.25, -Hh * 0.55); p.quadraticCurveTo(-W * 0.75, -Hh * 0.62, -W * 1.04, Hh * 0.12); }
  p.closePath();
  part(p, c, { s: EW * 4, r: EW * 1.6, after: () => { ctx.globalAlpha = 0.35; ctx.strokeStyle = shade(c, 0.45); ctx.lineWidth = W * 0.06; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(-W * 0.1, -Hh * 0.1, W * 0.82, Math.PI * 1.18, Math.PI * 1.42); ctx.stroke(); ctx.globalAlpha = 1; } });
}
