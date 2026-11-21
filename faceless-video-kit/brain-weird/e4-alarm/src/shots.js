// EP4 · WHY YOU WAKE UP RIGHT BEFORE YOUR ALARM · Your Brain Is Weird
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import * as P from './core/pro.js';
import * as B from './core/brainy.js';
import { episode } from './core/ep.js';
const { pop, tag, txt, PAL } = P;
const { YOU, YOU_CU, brainy, comic, stamp, burst, quake, speedLines, qmarks, sweat, shockLines, freeze, zzz } = B;

const bedroom = (t, dawn = 0) => { P.furnish('bedroom', t, { wall: dawn ? '#4A4F7A' : '#2E3550' }); if (dawn) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,170,110,${0.18 * dawn})`; ctx.fillRect(0, 0, W, H); ctx.restore(); } };
/** close-up: you lying on the pillow, head at (cx, cy) */
function lying(t, o = {}) { const cx = o.cx ?? 560, cy = o.cy ?? 860, s = o.s ?? 2.3;
  ctx.fillStyle = '#5B7DB1'; ctx.fillRect(-100, cy + 120, W + 200, H); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.roundRect(cx - 330, cy - 80, 760, 300, 120); ctx.fill(); ctx.fillStyle = 'rgba(30,40,80,0.12)'; ctx.beginPath(); ctx.ellipse(cx + 20, cy + 120, 300, 60, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.rotate(Math.PI / 2 - 0.06); B.human({ ...B.YOU_BASE, x: 0, y: 650, h: 760, t, top: { kind: 'tee', color: '#9AA6C4' }, ...o.you }); ctx.restore();
  ctx.fillStyle = P.vgrad(cy, cy + 400, [[0, '#8FB0E0'], [1, '#6A8CC4']]); ctx.beginPath(); ctx.moveTo(-100, cy - 60); ctx.quadraticCurveTo(cx - 280, cy - 120, cx - 230, cy + 60); ctx.quadraticCurveTo(cx - 100, cy + 260, W + 100, cy + 300); ctx.lineTo(W + 100, H + 100); ctx.lineTo(-100, H + 100); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, cy + 40); ctx.quadraticCurveTo(cx - 300, cy - 40, cx - 240, cy + 140); ctx.stroke(); }
/** sitting up in bed: medium shot with the blanket over the legs */
function inBed(t, o = {}) { bedroom(t, o.dawn ?? 1); ctx.fillStyle = '#3A2E4A'; ctx.fillRect(140, 820, 800, 500); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.roundRect(300, 760, 480, 200, 80); ctx.fill();
  YOU({ x: 540, t, top: { kind: 'tee', color: '#9AA6C4' }, feet: 1960, ...o.you }); ctx.fillStyle = P.vgrad(1300, H, [[0, '#8FB0E0'], [1, '#5A7CB4']]); ctx.beginPath(); ctx.moveTo(-50, 1330); ctx.quadraticCurveTo(540, 1250, W + 50, 1330); ctx.lineTo(W + 50, H + 50); ctx.lineTo(-50, H + 50); ctx.fill(); }
function clock(x, y, s, text, t, ring = 0) { ctx.save(); ctx.translate(x + (ring ? Math.sin(t * 60) * 12 : 0), y); ctx.rotate(ring ? Math.sin(t * 50) * 0.06 : 0); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(255,60,60,0.7)'; ctx.shadowBlur = 50; ctx.fillStyle = '#14161F'; ctx.beginPath(); ctx.roundRect(-300, -140, 600, 280, 50); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#23262F'; ctx.beginPath(); ctx.roundRect(-270, -110, 540, 220, 30); ctx.fill();
  ctx.font = '900 190px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(255,60,60,0.12)'; ctx.fillText('88:88', 0, 8); ctx.fillStyle = '#FF4A4A'; ctx.shadowColor = '#FF4A4A'; ctx.shadowBlur = 30; ctx.fillText(text, 0, 8); ctx.restore();
  if (ring) { ctx.save(); ctx.strokeStyle = '#FFC94A'; ctx.lineWidth = 12; ctx.lineCap = 'round'; for (const k of [-1, 1]) for (let j = 0; j < 3; j++) { const a = -0.5 + j * 0.5; ctx.beginPath(); ctx.moveTo(x + k * (330 * s + 20), y + Math.sin(a) * 120 * s); ctx.lineTo(x + k * (330 * s + 90), y + Math.sin(a) * 170 * s); ctx.stroke(); } ctx.restore(); } }
function gearClock(x, y, r, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.5); ctx.fillStyle = PAL.gold; ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, rr = i % 2 ? r : r * 1.18; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#FFF8EE'; ctx.beginPath(); ctx.arc(x, y, r * 0.78, 0, TAU); ctx.fill(); ctx.strokeStyle = '#1E2233'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(t * 2 - 1.5) * r * 0.6, y + Math.sin(t * 2 - 1.5) * r * 0.6); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(t * 0.3) * r * 0.4, y + Math.sin(t * 0.3) * r * 0.4); ctx.stroke(); }
function cup(x, y, s, label, pour = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(-pour * 1.6); ctx.scale(s, s); const c = new Path2D(); c.moveTo(-120, -110); c.lineTo(120, -110); c.lineTo(95, 110); c.quadraticCurveTo(0, 140, -95, 110); c.closePath(); B.part ? 0 : 0; ctx.fillStyle = '#FFFFFF'; ctx.fill(c); ctx.strokeStyle = '#4A4E5A'; ctx.lineWidth = 8; ctx.stroke(c);
  ctx.beginPath(); ctx.arc(135, 0, 45, -1.3, 1.3); ctx.stroke(); ctx.fillStyle = '#6B3E26'; ctx.beginPath(); ctx.ellipse(0, -108, 116, 22, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#E2574C'; ctx.fillRect(-105, -20, 210, 56); txt(label, 0, 9, 36, '#FFFFFF'); ctx.restore(); }
const mini = (t) => { inBed(t, { you: { mood: 'tired' } }); };

export function buildShots() {
  const E = episode(), { shot, cue, cut, w } = E;

  // 1 · HOOK: eyes SNAP open
  { const op = w('open', 0); shot(0, 'S01', (lt, d, t) => { const o = lt > op; quake(lt, op, 26, 0.35); bedroom(t); lying(t, { you: { mood: o ? 'surprised' : 'calm', blink: o ? 0 : 1, look: [0.6, -0.4] } });
      if (o) shockLines(560, 700, 230, pop(lt, op), '#FFC94A'); else zzz(760, 560, t, 1.3);
      P.topScrim(0.5, 560); comic('AWAKE BEFORE', 540, 200, 112, clamp(lt / 0.25 + 0.5), '#FFFFFF', -0.03); comic('THE ALARM?!', 540, 330, 124, clamp((lt - 0.1) / 0.3 + 0.4), PAL.gold, 0.03);
    }, { tr: 'cut', zoom: 0.05 }); cue(op - 0.05, 'mute', { dur: 0.8 }); cue(op, 'boing'); }

  // 2 · 6:59
  shot(cut(1), 'S02', (lt, d, t) => { P.fillAll('#0E1018'); const g = ctx.createRadialGradient(540, 900, 50, 540, 900, 700); g.addColorStop(0, 'rgba(255,60,60,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    clock(540, 900, 1.45, Math.sin(t * 6) > -0.6 ? '6:59' : '6 59', t); }, { tr: 'cut', punch: 0.25, zoom: 0.12 });
  cue(cut(1) + 0.1, 'tick', { gain: 1 }); cue(cut(1) + 0.6, 'tick', { gain: 1 });

  // 3 · one minute early: staring at the ceiling, countdown
  { shot(cut(2), 'S03', (lt, d, t) => { bedroom(t, 0.4); lying(t, { cy: 1000, you: { mood: 'tired', look: [0, -1] } });
      if (P.card(240, 200, 600, 260, pop(lt, 0.05), 40, 'rgba(14,16,24,0.92)')) { txt('ALARM IN', 540, 270, 44, '#FFFFFF'); txt(`00:${String(Math.max(0, 59 - Math.floor(lt * 4))).padStart(2, '0')}`, 540, 380, 110, '#FF4A4A'); } }, { tr: 'whip', zoom: 0.05 });
    cue(w('alarm', 2), 'tick'); }

  // 4 · "How?" sitting bolt upright
  shot(cut(3), 'S04', (lt, d, t) => { inBed(t, { you: { mood: 'surprised', look: [0, -0.3], hands: { L: [300, 800], R: [780, 800] } } }); qmarks(540, 420, t, 3, pop(lt, 0.02)); }, { tr: 'cut', punch: 0.25 });
  cue(cut(3) + 0.02, 'boing', { gain: 0.7 });

  // 5 · body clock → Brainy secretly watching it
  { const bz = w('Brainy', 4); shot(cut(4), 'S05', (lt, d, t) => { P.fillAll(P.vgrad(0, H, [[0, '#2E3B63'], [1, '#1E2A44']])); ctx.save(); ctx.globalAlpha = 0.25; YOU({ x: 540, t, mood: 'calm', s: 1.6 }); ctx.restore(); gearClock(540, 980, 170, t);
      tag('YOUR BODY CLOCK', 540, 300, pop(lt, w('clock', 4) - cut(4) - 0.1), PAL.gold, PAL.navy, 52); }, { tr: 'whip', zoom: 0.08 });
    shot(bz - 0.06, 'S05b', (lt, d, t) => { B.controlRoom(t, { screen: (tt) => { P.fillAll('#1E2A44'); gearClock(540, 800, 220, t); }, region: [140, 520, 800, 500], label: 'BODY CLOCK · LIVE' });
      const peek = lerp(1500, 1080, eob(clamp(lt / 0.4))); brainy({ x: 540, y: peek, s: 1.35, t, mood: 'smug', look: [0, -1], hands: { L: [380, peek - 20], R: [700, peek - 20] } });
      ctx.fillStyle = '#1E2233'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.roundRect(540 + k * 70 - 52, peek + 10, 104, 50, 14); ctx.fill(); } ctx.fillRect(500, peek + 25, 80, 10); B.desk(t);
      tag('🕵️ SECRETLY', 540, 1500, pop(lt, w('secretly', 4) - bz), '#FFFFFF', PAL.navy, 46); }, { tr: 'cut' }); cue(bz, 'squeak'); }

  // 6 · the 1999 study: told they'd be woken at six
  { const sx = w('six', 5); shot(cut(5), 'S06', (lt, d, t) => { P.fillAll(P.vgrad(0, H, [[0, '#EAF2F7'], [1, '#C9D9E6']])); tag('REAL STUDY · 1999 · NATURE', 540, 220, pop(lt, 0.05), PAL.navy, PAL.gold, 44);
      for (let k = 0; k < 3; k++) { const bx = 200 + k * 340, by = 900; ctx.fillStyle = '#5B6B8C'; ctx.beginPath(); ctx.roundRect(bx - 150, by, 300, 200, 20); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.roundRect(bx - 130, by - 40, 120, 70, 30); ctx.fill();
        ctx.fillStyle = ['#E2B48A', '#C68B62', '#F6D2B8'][k]; ctx.beginPath(); ctx.arc(bx - 70, by - 20, 44, 0, TAU); ctx.fill(); ctx.fillStyle = ['#2E1F1A', '#8A4B2A', '#D9B26A'][k]; ctx.beginPath(); ctx.arc(bx - 70, by - 38, 44, Math.PI, TAU); ctx.fill(); ctx.fillStyle = '#8FB0E0'; ctx.beginPath(); ctx.roundRect(bx - 150, by + 10, 300, 150, 24); ctx.fill(); zzz(bx, by - 100, t + k, 0.8); }
      const p = pop(lt, w('people', 5) - cut(5)); brainy({ x: 540, y: 1360, s: 0.9, t, mood: 'calm', noShadow: true, hands: { L: [380, 1360], R: [700, 1280] } });
      if (P.card(270, 380, 540, 300, pop(lt, sx - cut(5) - 0.6), 36)) { txt('WAKE-UP TIME', 540, 450, 40, '#6B7280'); txt('6:00 AM', 540, 570, 110, '#E2574C'); }
    }, { tr: 'whip' }); cue(w('people', 5), 'pop'); cue(sx - 0.6, 'ding'); }

  // 7 · stress hormone spike starting at 5
  { const fv = w('five', 6); shot(cut(6), 'S07', (lt, d, t) => { P.fillAll(P.vgrad(0, H, [[0, '#2E3B63'], [1, '#1E2A44']])); const x0 = 110, x1 = 970, y0 = 1150, y1 = 450;
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x0, y0); ctx.lineTo(x1, y0); ctx.stroke(); ['3 AM', '4 AM', '5 AM', '6 AM'].forEach((s, k) => txt(s, lerp(x0 + 60, x1 - 40, k / 3), y0 + 50, 36, k === 2 ? PAL.gold : '#FFFFFF'));
      txt('STRESS HORMONE', 300, y1 - 40, 34, '#FFFFFF', 900);
      const pr = clamp(lt / 1.6); ctx.strokeStyle = '#FF6B6B'; ctx.lineWidth = 14; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath();
      for (let i = 0; i <= 100 * pr; i++) { const u = i / 100, xx = lerp(x0 + 20, x1 - 20, u), v = 0.12 + 0.03 * Math.sin(u * 30) + (u > 0.62 ? Math.pow((u - 0.62) / 0.38, 1.6) * 0.78 : 0); ctx.lineTo(xx, lerp(y0 - 20, y1, v)); } ctx.stroke();
      const fp = pop(lt, fv - cut(6)); if (fp > 0) { const xx = lerp(x0 + 60, x1 - 40, 2 / 3); ctx.setLineDash([16, 12]); ctx.strokeStyle = PAL.gold; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(xx, y0); ctx.lineTo(xx, y1); ctx.stroke(); ctx.setLineDash([]); burst(xx, y1 - 120, 120 * fp, 1, PAL.gold); txt('5 AM!', xx, y1 - 116, 52 * fp, PAL.navy); }
      tag('SPIKE', 540, 1340, pop(lt, w('spike', 6) - cut(6)), '#FF6B6B', '#FFFFFF', 56); }, { tr: 'whip', zoom: 0.05 });
    cue(w('spike', 6), 'riser', { dur: 0.9 }); cue(fv, 'ding'); }

  // 8 · Brainy warming up at 5 AM (jumping jacks)
  shot(cut(7), 'S08', (lt, d, t) => { B.controlRoom(t, { screen: (tt) => { P.fillAll('#0E1018'); clock(540, 800, 1.3, '5:00', t); }, region: [140, 520, 800, 500], label: 'LIVE · 5:00 AM' });
    const j = (Math.sin(t * 12) + 1) / 2; brainy({ x: 540, y: 1120 - j * 60, s: 1.4, t, mood: 'proud', squash: (1 - j) * 0.25, hands: { L: [lerp(330, 360, j), lerp(1250, 780, j)], R: [lerp(750, 720, j), lerp(1250, 780, j)] } });
    ctx.fillStyle = '#E2574C'; ctx.fillRect(400, 1120 - j * 60 - 175, 280, 22); tag('WARMING UP · 1 HOUR EARLY', 540, 110, pop(lt, 0.1), PAL.gold, PAL.navy, 44); }, { tr: 'whip' });
  cue(cut(7) + 0.1, 'boing', { gain: 0.5 }); cue(cut(7) + 0.5, 'boing', { gain: 0.5 });

  // 9 · cortisol espresso → wired eyes
  { const yb = w('your', 8); shot(cut(8), 'S09', (lt, d, t) => { B.controlRoom(t, {}); const pr = eio(clamp(lt / 0.6));
      cup(640, 760, 1.3, 'CORTISOL', pr * 0.6); if (pr > 0.5) { ctx.strokeStyle = '#6B3E26'; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(470, 690); ctx.quadraticCurveTo(420, 900, 430, 1250); ctx.stroke(); }
      brainy({ x: 780, y: 1150, s: 1.1, t, mood: 'happy', hands: { L: [560, 800], R: [800, 700] } }); ctx.fillStyle = '#56627F'; ctx.beginPath(); ctx.moveTo(330, 1230); ctx.lineTo(530, 1230); ctx.lineTo(460, 1330); ctx.lineTo(400, 1330); ctx.fill(); txt('YOU', 430, 1280, 30, '#FFFFFF'); }, { tr: 'whip' });
    shot(yb - 0.06, 'S09b', (lt, d, t) => { const j = Math.sin(t * 70) * 8; ctx.save(); ctx.translate(j, -j * 0.5); bedroom(t, 1); speedLines(540, 700, 0.8, t, '255,220,140'); YOU_CU({ x: 540, t, mood: 'surprised', look: [0, -0.2], top: { kind: 'tee', color: '#9AA6C4' } }); ctx.restore();
      for (let k = 0; k < 3; k++) { const ph = (t * 0.8 + k / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - ph) * 0.6; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(400 + k * 140, 300 - ph * 120); ctx.bezierCurveTo(430 + k * 140, 250 - ph * 120, 370 + k * 140, 200 - ph * 120, 400 + k * 140, 150 - ph * 120); ctx.stroke(); ctx.restore(); }
      comic('ESPRESSO!', 540, 360, 130, clamp((lt - (w('espresso', 8) - yb)) / 0.3), PAL.gold, -0.05); }, { tr: 'cut', punch: 0.2 });
    cue(cut(8) + 0.3, 'gulp'); cue(w('espresso', 8), 'zip'); cue(w('espresso', 8) + 0.05, 'sparkle'); }

  // 10 · awake right before the alarm (smug) → 7:00 ring
  { const al = w('alarm', 9); shot(cut(9), 'S10', (lt, d, t) => { const ring = lt > al - cut(9); quake(lt, al - cut(9), 18, d); inBed(t, { you: { mood: 'smug', look: [1, 0], hands: { L: [380, 1000], R: [700, 1000] } } });
      clock(860, 1100, 0.55, ring ? '7:00' : '6:59', t, ring ? 1 : 0); if (!ring) tag('NAILED IT 😎', 540, 300, pop(lt, 0.1), PAL.gold, PAL.navy, 50); }, { tr: 'whip' });
    cue(al, 'alarm', { dur: 0.6 }); }

  // 11 · Brainy smashes SNOOZE anyway
  { const sz = w('snooze', 10); shot(cut(10), 'S11', (lt, d, t) => { const hit = lt > sz - cut(10); quake(lt, sz - cut(10), 26, 0.3);
      B.controlRoom(t, { screen: (tt) => { inBed(t, { you: { mood: hit ? 'tired' : 'smug', blink: hit ? 1 : undefined } }); }, region: [140, 520, 800, 500] });
      const sl = hit ? 0 : Math.sin(clamp((lt) / (sz - cut(10))) * Math.PI) * 120; brainy({ x: 540, y: 1000, s: 1.35, t, mood: hit ? 'sleepy' : 'smug', squash: hit ? 0.25 * (1 - clamp((lt - (sz - cut(10))) / 0.3)) : 0, hands: { L: [380, hit ? 1330 : 900 - sl], R: [700, hit ? 1330 : 900 - sl] } });
      B.desk(t, { bigButton: [540, 1380, 'SNOOZE'] }); if (hit) { stamp('SNOOZED', 540, 1180, seg(lt, sz - cut(10) + 0.1, sz - cut(10) + 0.3), -0.1, '#FF4A4A', 92); zzz(700, 840, t, 1.2); } }, { tr: 'whip', zoom: 0.05 });
    cue(sz, 'bonk'); cue(sz + 0.1, 'slam'); cue(sz + 0.35, 'snore', { dur: 1.0 }); }

  // 12 · comment question → loop to the hook
  shot(cut(11), 'S12', (lt, d, t) => { const loop = lt > d - 0.45;
    if (!loop) { inBed(t, { you: { mood: 'happy', look: [0, 0] } }); brainy({ x: 880, y: 1150, s: 0.6, t, mood: 'sleepy', noShadow: true });
      if (P.card(90, 180, 900, 380, pop(lt, 0.05))) { txt('DOES THIS HAPPEN TO YOU?', 540, 280, 52, PAL.navy); txt('OR DO YOU SLEEP THROUGH', 540, 360, 48, PAL.navy); txt('5 ALARMS? 👇', 540, 460, 66, PAL.coral); } }
    else { bedroom(t); lying(t, { you: { mood: 'calm', blink: 1 } }); zzz(760, 560, t, 1.3); P.topScrim(0.5, 560); comic('AWAKE BEFORE', 540, 200, 112, 1, '#FFFFFF', -0.03); comic('THE ALARM?!', 540, 330, 124, 1, PAL.gold, 0.03); }
  }, { tr: 'whip', zoom: 0.03 });
  cue(cut(11) + 0.1, 'pop');
  return E.done();
}
