// PRO 2D · scenes, lighting, depth, camera, finish and graphics. 1080x1920 (works at any W/H).
// Rules: light from TOP-LEFT; every scene = sky/wall gradient + 2-4 depth layers (far layers hazier + blurred);
// soft contact shadows; one colour grade per video (GRADE); film grain + vignette on every frame.
import { ctx, W, H, TAU, lerp, clamp, rnd, seg, eob, eo, eio } from './lib.js';
import { shade } from './rig.js';
export { shade };
export const CAM = { x: 0, y: 0 };                       // parallax camera (set per frame by main.js from shot.pan)
/** draw fn() on a depth layer: depth 0 = fixed sky, 1 = main plane, >1 = foreground (moves faster) */
export function layer(depth, fn) { ctx.save(); ctx.translate(-CAM.x * depth, -CAM.y * depth); fn(); ctx.restore(); }
export const pop = (lt, a, d = 0.28) => (lt < a ? 0 : eob(seg(lt, a, a + d)));
export const ease = { eo, eio, eob };

// ── colour ──
export const PAL = { cream: '#FFF4E3', ink: '#1F2233', navy: '#1E2A44', gold: '#FFC94A', coral: '#FF7A6B', teal: '#3FB8AF', sky1: '#7EC8F2', sky2: '#FFE3B8', grass: '#7BC67E', white: '#FFFFFF' };
export function vgrad(y0, y1, stops) { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
export function fillAll(style) { ctx.fillStyle = style; ctx.fillRect(-600, -600, W + 1200, H + 1200); }

// ── sky & nature ──
export function sky(top = '#4FA3E8', bottom = '#FFE9C9', mid = '#A8DAF6') { fillAll(vgrad(-300, H * 0.72, [[0, top], [0.6, mid], [1, bottom]])); }
export function sun(x, y, r, t = 0, col = '#FFE08A') {
  const g = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 4); g.addColorStop(0, 'rgba(255,236,170,0.75)'); g.addColorStop(1, 'rgba(255,236,170,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
  const g2 = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g2.addColorStop(0, '#FFF8DA'); g2.addColorStop(1, col); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
export function cloud(x, y, s = 1, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  const blobs = [[-90, 10, 60], [-30, -25, 78], [45, -15, 70], [100, 15, 52], [0, 25, 70]];
  ctx.fillStyle = 'rgba(160,180,210,0.35)'; for (const [dx, dy, r] of blobs) { ctx.beginPath(); ctx.arc(dx + 8, dy + 14, r, 0, TAU); ctx.fill(); }
  for (const [dx, dy, r] of blobs) { const g = ctx.createRadialGradient(dx - r * 0.4, dy - r * 0.5, r * 0.1, dx, dy, r); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#E8EEF8'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(dx, dy, r, 0, TAU); ctx.fill(); }
  ctx.restore();
}
/** rolling hill silhouette across the frame; haze 0..1 mixes toward the sky colour (atmospheric depth) */
export function hills(yBase, amp, col, seed = 1, blur = 0, wav = 1) {
  ctx.save(); if (blur) ctx.filter = `blur(${blur}px)`;
  ctx.beginPath(); ctx.moveTo(-600, H + 600); for (let x = -600; x <= W + 600; x += 30) ctx.lineTo(x, yBase - Math.sin(x * 0.004 * wav + seed) * amp - Math.sin(x * 0.011 * wav + seed * 2) * amp * 0.35);
  ctx.lineTo(W + 600, H + 600); ctx.closePath();
  const g = ctx.createLinearGradient(0, yBase - amp, 0, yBase + 500); g.addColorStop(0, shade(col, 0.12)); g.addColorStop(1, shade(col, -0.18)); ctx.fillStyle = g; ctx.fill(); ctx.restore();
}
export function tree(x, y, s = 1, col = '#5DAA5F', blur = 0) {
  ctx.save(); if (blur) ctx.filter = `blur(${blur}px)`; ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,30,40,0.18)'; ctx.beginPath(); ctx.ellipse(10, 4, 90, 14, 0, 0, TAU); ctx.fill();
  const tg = ctx.createLinearGradient(-20, 0, 20, 0); tg.addColorStop(0, '#9A6A47'); tg.addColorStop(1, '#6E4A31'); ctx.fillStyle = tg; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-12, -170); ctx.lineTo(12, -170); ctx.lineTo(18, 0); ctx.fill();
  for (const [dx, dy, r] of [[0, -260, 110], [-75, -200, 80], [75, -205, 85], [0, -170, 90]]) { const g = ctx.createRadialGradient(dx - r * 0.4, dy - r * 0.45, r * 0.1, dx, dy, r * 1.05); g.addColorStop(0, shade(col, 0.25)); g.addColorStop(1, shade(col, -0.22)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(dx, dy, r, 0, TAU); ctx.fill(); }
  ctx.restore();
}
export function house(x, y, s, wall = '#F2C6A0', roof = '#C8574D', blur = 0) {
  ctx.save(); if (blur) ctx.filter = `blur(${blur}px)`; ctx.translate(x, y); ctx.scale(s, s);
  const g = ctx.createLinearGradient(-160, -260, 160, 0); g.addColorStop(0, shade(wall, 0.12)); g.addColorStop(1, shade(wall, -0.12)); ctx.fillStyle = g; ctx.fillRect(-160, -260, 320, 260);
  ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(-195, -250); ctx.lineTo(0, -400); ctx.lineTo(195, -250); ctx.closePath(); ctx.fill(); ctx.fillStyle = shade(roof, -0.25); ctx.beginPath(); ctx.moveTo(0, -400); ctx.lineTo(195, -250); ctx.lineTo(150, -250); ctx.closePath(); ctx.fill();
  for (const wx of [-100, 60]) { ctx.fillStyle = '#FFF2C9'; ctx.fillRect(wx, -200, 60, 60); ctx.strokeStyle = shade(wall, -0.35); ctx.lineWidth = 6; ctx.strokeRect(wx, -200, 60, 60); }
  ctx.fillStyle = shade(roof, -0.1); ctx.beginPath(); ctx.roundRect(-30, -110, 60, 110, [20, 20, 0, 0]); ctx.fill();
  ctx.restore();
}
export function snow(t, n = 80, a = 0.9) { ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < n; i++) { const x = (rnd(i) * (W + 200) + Math.sin(t + i) * 30) % (W + 200) - 100, y = (rnd(i + 99) * H + t * (60 + rnd(i + 3) * 80)) % (H + 100) - 50, r = 3 + rnd(i + 5) * 7; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); } ctx.restore(); }

// ── interiors ──
/** wall + floor with a window light shaft from the top-left */
export function room({ wall = '#F3E3CF', floor = '#C99A6E', floorY = 1250, win = [120, 300, 380, 440], night = false, t = 0 } = {}) {
  fillAll(vgrad(0, floorY, [[0, shade(wall, night ? -0.55 : 0.06)], [1, shade(wall, night ? -0.65 : -0.08)]]));
  ctx.fillStyle = vgrad(floorY, H, [[0, shade(floor, night ? -0.5 : 0)], [1, shade(floor, night ? -0.65 : -0.25)]]); ctx.fillRect(-600, floorY, W + 1200, H);
  ctx.fillStyle = shade(wall, night ? -0.7 : -0.25); ctx.fillRect(-600, floorY - 18, W + 1200, 22);
  if (win) { const [wx, wy, ww, wh] = win;
    ctx.fillStyle = night ? '#24304F' : vgrad(wy, wy + wh, [[0, '#9ED6F5'], [1, '#E8F6FF']]); ctx.fillRect(wx, wy, ww, wh);
    if (!night) { cloudMini(wx + ww * 0.35, wy + wh * 0.3); } else { ctx.fillStyle = '#FFF4C8'; ctx.beginPath(); ctx.arc(wx + ww * 0.7, wy + wh * 0.3, 30, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 16; ctx.strokeRect(wx, wy, ww, wh); ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
    if (!night) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.22 + Math.sin(t * 0.8) * 0.03; ctx.fillStyle = '#FFE9B8'; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + ww, wy); ctx.lineTo(wx + ww + 520, floorY + 300); ctx.lineTo(wx + 340, floorY + 300); ctx.closePath(); ctx.fill(); ctx.restore(); dust(wx + ww / 2 + 200, wy + wh, t); }
  }
}
function cloudMini(x, y) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (const [dx, dy, r] of [[-30, 0, 26], [0, -12, 32], [32, 0, 24]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, TAU); ctx.fill(); } }
export function dust(cx, cy, t) { ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 18; i++) { const x = cx + Math.sin(t * 0.3 + i * 2.1) * 220 + rnd(i) * 160 - 80, y = cy + ((rnd(i + 9) * 600 + t * 15) % 600), a = 0.25 + 0.25 * Math.sin(t * 2 + i); ctx.fillStyle = `rgba(255,240,200,${a})`; ctx.beginPath(); ctx.arc(x, y, 2 + rnd(i + 4) * 3, 0, TAU); ctx.fill(); } ctx.restore(); }
export function softShadow(x, y, rx, ry = rx * 0.15, a = 0.22) { ctx.save(); ctx.filter = `blur(${Math.round(ry)}px)`; ctx.fillStyle = `rgba(20,20,40,${a})`; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); ctx.restore(); }
/** a shaded box (furniture, desks, cabinets): front face gradient + top face lighter */
export function box(x, y, w, h, col, depth = 30) { softShadow(x + w / 2 + 20, y + h, w * 0.55, 18); ctx.fillStyle = shade(col, 0.2); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + depth, y - depth * 0.6); ctx.lineTo(x + w + depth, y - depth * 0.6); ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill(); ctx.fillStyle = shade(col, -0.3); ctx.beginPath(); ctx.moveTo(x + w, y); ctx.lineTo(x + w + depth, y - depth * 0.6); ctx.lineTo(x + w + depth, y + h - depth * 0.6); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill(); ctx.fillStyle = vgrad(y, y + h, [[0, shade(col, 0.05)], [1, shade(col, -0.15)]]); ctx.fillRect(x, y, w, h); }

// ── finish (call once per frame, after everything) ──
let grainC = null;
function grainCanvas() { if (grainC) return grainC; grainC = document.createElement('canvas'); grainC.width = grainC.height = 256; const g = grainC.getContext('2d'), im = g.createImageData(256, 256); for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (Math.random() - 0.5) * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); return grainC; }
export const GRADE = { tint: 'rgba(255,200,140,0.06)', vignette: 0.32, grain: 0.035, leaks: true };
export function finish(t, frame) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (GRADE.tint) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = GRADE.tint; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (GRADE.leaks) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const lx = W * (0.15 + 0.1 * Math.sin(t * 0.35)), g = ctx.createRadialGradient(lx, H * 0.08, 10, lx, H * 0.08, W * 0.8); g.addColorStop(0, 'rgba(255,180,100,0.14)'); g.addColorStop(1, 'rgba(255,170,90,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  const v = ctx.createRadialGradient(W / 2, H * 0.45, W * 0.35, W / 2, H * 0.5, H * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(10,8,20,${GRADE.vignette})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  if (GRADE.grain) { const gc = grainCanvas(), ox = (frame * 73) % 256, oy = (frame * 151) % 256; ctx.save(); ctx.globalAlpha = GRADE.grain; ctx.globalCompositeOperation = 'overlay'; for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) ctx.drawImage(gc, x, y); ctx.restore(); }
}

// ── typography & graphics ──
export function txt(s, x, y, size, col = PAL.ink, w = 900, al = 'center') { ctx.font = `${w} ${size}px Inter`; ctx.fillStyle = col; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); }
/** glass card with soft drop shadow */
export function card(x, y, w, h, sc = 1, r = 36, fill = 'rgba(255,255,255,0.92)') { if (sc <= 0) return false; ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(sc, sc); ctx.translate(-w / 2, -h / 2); ctx.shadowColor = 'rgba(20,20,50,0.25)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.beginPath(); ctx.roundRect(0, 0, w, h, r); ctx.fillStyle = fill; ctx.fill(); ctx.restore(); return true; }
/** pill tag with an optional dot */
export function tag(s, x, y, sc = 1, bg = PAL.navy, fg = '#FFFFFF', size = 46) { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(s).width + size * 1.3; ctx.shadowColor = 'rgba(20,20,50,0.3)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.85, w, size * 1.7, size * 0.85); ctx.fillStyle = bg; ctx.fill(); ctx.restore(); ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); txt(s, 0, size * 0.06, size, fg); ctx.restore(); }
/** headline that pops in letter by letter (p 0..1) */
export function headline(s, x, y, size, p, col = '#FFFFFF', shadow = true) { ctx.save(); ctx.font = `900 ${size}px Inter`; const tw = ctx.measureText(s).width; let cx = x - tw / 2; for (let i = 0; i < s.length; i++) { const ch = s[i], cw = ctx.measureText(ch).width, q = clamp(p * s.length * 1.4 - i * 1.0, 0, 1), sc = q > 0 ? eob(q) : 0; if (sc > 0) { ctx.save(); ctx.translate(cx + cw / 2, y); ctx.scale(sc, sc); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (shadow) { ctx.shadowColor = 'rgba(10,10,30,0.5)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.14; ctx.strokeStyle = 'rgba(22,26,52,0.92)'; ctx.strokeText(ch, 0, 0); ctx.shadowColor = 'transparent'; } ctx.fillStyle = col; ctx.fillText(ch, 0, 0); ctx.restore(); } cx += cw; } ctx.restore(); }
export function counter(from, to, p, fmt = (v) => String(Math.round(v))) { return fmt(lerp(from, to, eo(clamp(p)))); }
/** animated pie (fraction f of the circle, drawn in to p) */
export function pie(x, y, r, f, p, col, rest = 'rgba(255,255,255,0.25)') { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = rest; ctx.fill(); ctx.restore(); const a0 = -Math.PI / 2, a1 = a0 + TAU * f * eo(clamp(p)); ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r * 1.02, a0, a1); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 6; ctx.stroke(); }
export function sparkle(x, y, r, a = 0, col = '#FFF6D0') { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = col; ctx.beginPath(); for (let j = 0; j < 8; j++) { const aa = j / 8 * TAU, rr = j % 2 ? r * 0.3 : r; ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } ctx.fill(); ctx.restore(); }
/** a glowing memory orb (polaroid-like thumbnail inside), used for "memories" */
export function memoryOrb(x, y, r, inner, glow = 1, t = 0) { ctx.save(); const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 1.8); g.addColorStop(0, `rgba(255,230,160,${0.55 * glow})`); g.addColorStop(1, 'rgba(255,230,160,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); ctx.fillStyle = '#FFF4DE'; ctx.fillRect(x - r, y - r, r * 2, r * 2); if (inner) inner(x, y, r); ctx.restore(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = r * 0.08; ctx.stroke(); ctx.save(); ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(x - r * 0.1, y - r * 0.1, r * 0.75, Math.PI * 1.1, Math.PI * 1.45); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = r * 0.1; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore(); }

/** dark gradient scrim behind top headlines (keeps hook text readable on bright skies) */
export function topScrim(a = 0.45, h = 640) { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(18,24,52,${a})`); g.addColorStop(1, 'rgba(18,24,52,0)'); ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, h + 600); }

// ── set dressing (rig-v2 era): fill the frame so rooms never look empty ──
export function wallFrame(x, y, w, h, inner = '#7EC8F2', frame = '#6B4A35') {
  ctx.save(); ctx.shadowColor = 'rgba(30,20,20,0.28)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10; ctx.fillStyle = frame; ctx.fillRect(x, y, w, h); ctx.restore();
  ctx.fillStyle = '#FFF8EE'; ctx.fillRect(x + 12, y + 12, w - 24, h - 24);
  ctx.fillStyle = vgrad(y, y + h, [[0, inner], [1, shade(inner, -0.25)]]); ctx.fillRect(x + 28, y + 28, w - 56, h - 56);
  ctx.fillStyle = shade(inner, -0.4); ctx.beginPath(); ctx.moveTo(x + 28, y + h - 28); ctx.lineTo(x + w * 0.4, y + h * 0.5); ctx.lineTo(x + w * 0.6, y + h * 0.68); ctx.lineTo(x + w * 0.75, y + h * 0.45); ctx.lineTo(x + w - 28, y + h - 28); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(x + 28, y + 28); ctx.lineTo(x + w * 0.5, y + 28); ctx.lineTo(x + 28, y + h * 0.6); ctx.fill();
}
export function plant(x, y, s = 1, t = 0, blur = 0) {
  ctx.save(); if (blur) ctx.filter = `blur(${blur}px)`; ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.32 + Math.sin(t * 1.3 + i) * 0.03, L = 190 + (i % 3) * 50; ctx.save(); ctx.rotate(a + Math.PI / 2); const g = ctx.createLinearGradient(0, 0, 0, -L); g.addColorStop(0, '#3E8E57'); g.addColorStop(1, i % 2 ? '#7BC67E' : '#5DAA5F'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -60); ctx.quadraticCurveTo(46, -L * 0.6, 0, -L); ctx.quadraticCurveTo(-46, -L * 0.6, 0, -60); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -70); ctx.lineTo(0, -L * 0.9); ctx.stroke(); ctx.restore(); }
  ctx.fillStyle = vgrad(-80, 60, [[0, '#E9835F'], [1, '#B95A3E']]); ctx.beginPath(); ctx.moveTo(-80, -80); ctx.lineTo(80, -80); ctx.lineTo(62, 60); ctx.lineTo(-62, 60); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#F29A75'; ctx.fillRect(-88, -96, 176, 26); ctx.restore();
}
export function floorLamp(x, y, s = 1, on = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (on) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(0, -560, 20, 0, -560, 420); g.addColorStop(0, 'rgba(255,214,140,0.55)'); g.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = g; ctx.fillRect(-420, -980, 840, 840); ctx.restore(); }
  ctx.fillStyle = '#3A3340'; ctx.fillRect(-7, -560, 14, 560); ctx.beginPath(); ctx.ellipse(0, 0, 70, 16, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = vgrad(-700, -540, [[0, '#FFE7B5'], [1, '#F2C27A']]); ctx.beginPath(); ctx.moveTo(-70, -700); ctx.lineTo(70, -700); ctx.lineTo(115, -540); ctx.lineTo(-115, -540); ctx.closePath(); ctx.fill();
  ctx.restore();
}
export function bookshelf(x, y, w, rows = 2, seed = 1) {
  const cols = ['#E2574C', '#3FB8AF', '#FFC94A', '#5B7DB1', '#8E6BB3', '#F29A75', '#4FA36B'];
  for (let r = 0; r < rows; r++) { const by = y + r * 150; let bx = x + 14; let i = 0;
    while (bx < x + w - 40) { const bw = 26 + rnd(seed * 31 + r * 7 + i) * 22, bh = 90 + rnd(seed * 17 + i + r) * 40, lean = rnd(i + seed) > 0.88; ctx.save(); ctx.translate(bx, by); if (lean) ctx.rotate(0.18); ctx.fillStyle = cols[(i + r * 3 + seed) % cols.length]; ctx.fillRect(0, -bh, bw, bh); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(4, -bh + 14, bw - 8, 6); ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(bw - 6, -bh, 6, bh); ctx.restore(); bx += bw + 4 + (lean ? 18 : 0); i++; }
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 8; ctx.fillStyle = '#8A5A3C'; ctx.fillRect(x, by, w, 20); ctx.restore(); }
}
export function rug(cx, y, w, col = '#D97B66') { ctx.save(); ctx.fillStyle = shade(col, -0.15); ctx.beginPath(); ctx.ellipse(cx, y, w / 2, w * 0.11, 0, 0, TAU); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(cx, y - 6, w / 2 - 14, w * 0.11 - 10, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,240,220,0.6)'; ctx.lineWidth = 6; ctx.setLineDash([18, 14]); ctx.beginPath(); ctx.ellipse(cx, y - 6, w / 2 - 50, w * 0.11 - 26, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
export function couch(x, y, w, col = '#5B7DB1') {
  softShadow(x + w / 2, y + 6, w * 0.55, 22, 0.3);
  const c = (px, py, pw, ph, r, cc) => { ctx.fillStyle = vgrad(py, py + ph, [[0, shade(cc, 0.12)], [1, shade(cc, -0.15)]]); ctx.beginPath(); ctx.roundRect(px, py, pw, ph, r); ctx.fill(); };
  c(x + 40, y - 330, w - 80, 220, 40, shade(col, -0.08)); c(x + 40, y - 150, w - 80, 110, 30, col); c(x, y - 250, 90, 230, 40, shade(col, 0.05)); c(x + w - 90, y - 250, 90, 230, 40, shade(col, 0.05));
  ctx.fillStyle = '#3A2E2A'; ctx.fillRect(x + 30, y - 24, 22, 24); ctx.fillRect(x + w - 52, y - 24, 22, 24);
  ctx.fillStyle = '#FFC94A'; ctx.beginPath(); ctx.roundRect(x + 110, y - 260, 120, 110, 26); ctx.fill();
}
/** big out-of-focus foreground element at a frame edge (adds depth); side -1 left, 1 right */
export function fgLeaves(side = 1, y = 1500, t = 0, col = '#2F6B45') {
  layer(1.35, () => { ctx.save(); ctx.filter = 'blur(14px)'; const x = side > 0 ? W + 40 : -40;
    for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(x, y + i * 70); ctx.rotate((side > 0 ? Math.PI : 0) + (i - 2.5) * 0.28 + Math.sin(t + i) * 0.03); ctx.fillStyle = i % 2 ? col : shade(col, 0.15); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(150, -70, 320, 0); ctx.quadraticCurveTo(150, 70, 0, 0); ctx.fill(); ctx.restore(); }
    ctx.restore(); });
}
/** furnished room presets: room() + wall art + shelf + plant + lamp; keeps the centre free for the character */
export function furnish(kind, t = 0, o = {}) {
  const side = o.side ?? 1, night = !!o.night;   // side: which side the props go (character stands opposite)
  const L = side > 0 ? 600 : 80;
  if (kind === 'living') { room({ wall: o.wall || '#F3E3CF', floor: o.floor || '#C99A6E', win: o.win === undefined ? [side > 0 ? 120 : 640, 260, 320, 380] : o.win, night, t });
    layer(0.2, () => { wallFrame(L + 60, 220, 220, 260, '#F2B86B'); wallFrame(L + 300, 330, 150, 180, '#7EC8F2'); bookshelf(L + 20, 820, 420, 2, 3); });
    layer(0.35, () => { couch(L - 40, 1260, 520, o.couch || '#3FB8AF'); });
    layer(0.5, () => { floorLamp(side > 0 ? 1000 : 70, 1290, 1, true); plant(side > 0 ? 60 : 1010, 1330, 0.8, t); });
  } else if (kind === 'office') { room({ wall: o.wall || '#E3E8F2', floor: o.floor || '#9AA3B5', win: o.win === undefined ? [L + 40, 240, 360, 400] : o.win, night, t });
    layer(0.2, () => { bookshelf(side > 0 ? 80 : 640, 520, 360, 2, 5); wallFrame(side > 0 ? 160 : 720, 760, 200, 140, '#3FB8AF'); });
    layer(0.5, () => plant(side > 0 ? 990 : 80, 1330, 0.75, t));
  } else if (kind === 'bedroom') { room({ wall: o.wall || '#2E3550', floor: o.floor || '#1E2A44', win: o.win === undefined ? [620, 260, 320, 360] : o.win, night: true, t });
    layer(0.2, () => { wallFrame(140, 300, 200, 240, '#8E6BB3', '#3A2E4A'); bookshelf(120, 760, 300, 1, 7); });
    layer(0.5, () => floorLamp(80, 1290, 0.9, true));
  } else if (kind === 'party') { room({ wall: o.wall || '#F6D9C8', floor: o.floor || '#B98C66', win: o.win === undefined ? [700, 240, 300, 380] : o.win, night, t });
    layer(0.15, () => { ctx.lineWidth = 4; ctx.strokeStyle = '#9C6B48'; ctx.beginPath(); ctx.moveTo(-40, 160); ctx.quadraticCurveTo(540, 300, W + 40, 160); ctx.stroke(); const cols = ['#FF7A6B', '#FFC94A', '#3FB8AF', '#8E6BB3']; for (let i = 0; i < 12; i++) { const u = i / 11, px = -40 + u * (W + 80), py = 160 + Math.sin(u * Math.PI) * 70 * 2 * 0.98 * 0.5 * 2 * 0.5; ctx.fillStyle = cols[i % 4]; ctx.beginPath(); ctx.moveTo(px - 30, py); ctx.lineTo(px + 30, py); ctx.lineTo(px, py + 70); ctx.closePath(); ctx.fill(); }
      for (const [bx, by, c] of [[120, 520, '#FF7A6B'], [200, 470, '#FFC94A'], [950, 560, '#3FB8AF']]) { ctx.strokeStyle = 'rgba(80,60,60,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx, by + 70); ctx.quadraticCurveTo(bx + 20, by + 200, bx - 10, by + 330); ctx.stroke(); const g = ctx.createRadialGradient(bx - 20, by - 25, 6, bx, by, 75); g.addColorStop(0, shade(c, 0.45)); g.addColorStop(1, c); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(bx, by, 62, 74, 0, 0, TAU); ctx.fill(); } });
  }
}
