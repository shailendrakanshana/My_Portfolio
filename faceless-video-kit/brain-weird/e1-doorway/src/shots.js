// EP1 · WHY YOU FORGET WHY YOU WALKED INTO A ROOM (doorway effect) · Your Brain Is Weird
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import * as P from './core/pro.js';
import * as B from './core/brainy.js';
import { episode } from './core/ep.js';
const { pop, tag, txt, PAL } = P;
const { YOU, YOU_CU, brainy, comic, stamp, burst, quake, speedLines, qmarks, sweat, shockLines } = B;

// ── sets ──
function kitchen(t) {
  P.room({ wall: '#CFE7E0', floor: '#D9B48A', win: [600, 230, 340, 360], t });
  P.layer(0.25, () => { // upper cabinets + fridge + counter
    for (let i = 0; i < 3; i++) { const cx = 60 + i * 170; ctx.fillStyle = '#F7F3EA'; ctx.fillRect(cx, 230, 150, 300); ctx.fillStyle = '#E3DCCD'; ctx.fillRect(cx + 10, 240, 130, 280); ctx.fillStyle = '#B9A98E'; ctx.fillRect(cx + 110, 450, 12, 40); }
    ctx.fillStyle = '#E6EEF2'; ctx.fillRect(880, 520, 230, 760); ctx.fillStyle = '#CBD7DE'; ctx.fillRect(880, 860, 230, 8); ctx.fillStyle = '#9AA8B2'; ctx.fillRect(900, 700, 14, 120); ctx.fillRect(900, 900, 14, 160);
    P.box(-20, 1000, 760, 260, '#3FB8AF', 26); ctx.fillStyle = '#F2EDE2'; ctx.fillRect(-20, 985, 760, 22);
    ctx.fillStyle = '#E2574C'; ctx.beginPath(); ctx.roundRect(120, 900, 120, 90, 20); ctx.fill(); ctx.fillStyle = '#2B2F3A'; ctx.fillRect(160, 880, 40, 24);
    ctx.fillStyle = '#FFC94A'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(420 + k * 46, 960, 24, 0, TAU); ctx.fill(); } });
}
function doorway(x, y, h = 760, open = 1) { const w = h * 0.45; ctx.fillStyle = '#3A2E2A'; ctx.fillRect(x - w / 2 - 26, y - h - 26, w + 52, h + 26); ctx.fillStyle = '#26324F'; ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.fillStyle = P.vgrad(y - h, y, [[0, '#FFE9C9'], [1, '#F2C27A']]); ctx.globalAlpha = 0.25; ctx.fillRect(x - w / 2, y - h, w, h); ctx.globalAlpha = 1;
  ctx.save(); ctx.translate(x - w / 2, y - h); ctx.scale(lerp(1, 0.25, open), 1); ctx.fillStyle = P.vgrad(0, h, [[0, '#C98B5A'], [1, '#A8693C']]); ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(w * 0.12, h * 0.08, w * 0.76, h * 0.38); ctx.fillRect(w * 0.12, h * 0.54, w * 0.76, h * 0.38); ctx.fillStyle = '#FFC94A'; ctx.beginPath(); ctx.arc(w * 0.85, h * 0.52, 14, 0, TAU); ctx.fill(); ctx.restore(); }
function hall(t) { P.furnish('living', t, { side: -1, win: null, wall: '#E8DCEF' }); }
function shredder(x, y, s, t, on = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const b = new Path2D(); b.roundRect(-150, -40, 300, 240, 26); ctx.fillStyle = '#3A3F4D'; ctx.fill(b); ctx.fillStyle = '#2B2F3A'; ctx.fillRect(-130, -60, 260, 34); ctx.fillStyle = '#111'; ctx.fillRect(-110, -50, 220, 10);
  ctx.fillStyle = on ? (Math.sin(t * 30) > 0 ? '#4CFF7A' : '#1E8A3C') : '#1E8A3C'; ctx.beginPath(); ctx.arc(110, 20, 12, 0, TAU); ctx.fill(); P.txt('SHRED-O-MATIC', 0, 120, 26, '#FFC94A');
  if (on) for (let i = 0; i < 9; i++) { ctx.fillStyle = '#FFFDF6'; const ph = (t * 3 + i * 0.13) % 1; ctx.fillRect(-100 + i * 24, 200 + ph * 120, 12, 60); } ctx.restore(); }
function scissors(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = '#DDE3EE'; ctx.strokeStyle = '#1E2233'; ctx.lineWidth = 6; for (const k of [-1, 1]) { ctx.save(); ctx.rotate(k * 0.22); ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(0, -220); ctx.lineTo(16, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.lineWidth = 18; ctx.strokeStyle = '#E2574C'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k * 40, 60, 34, 48, k * 0.3, 0, TAU); ctx.stroke(); } ctx.fillStyle = '#2B2F3A'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.fill(); ctx.restore(); }
function bulb(x, y, s, p) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * p, s * p); const g = ctx.createRadialGradient(0, -20, 10, 0, -20, 200); g.addColorStop(0, 'rgba(255,230,120,0.8)'); g.addColorStop(1, 'rgba(255,230,120,0)'); ctx.fillStyle = g; ctx.fillRect(-200, -220, 400, 400); ctx.fillStyle = '#FFE27A'; ctx.strokeStyle = '#1E2233'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, -30, 70, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#9AA3B5'; ctx.fillRect(-36, 34, 72, 50); ctx.strokeRect(-36, 34, 72, 50); ctx.restore(); }
const mini = (t) => { kitchen(t); YOU({ x: 540, t, mood: 'surprised', look: [0, -0.2] }); };
// tiny walking YOU for split-screen
function M2(x, t, lt) { B.M(x, 0.8, () => B.human({ ...B.YOU_BASE, x, y: B.GY, t, legs: 'walk', phase: lt * 9, mood: 'calm' }), 1200); }

export function buildShots() {
  const E = episode(), { shot, cue, cut, w } = E;

  // 1 · HOOK: you stride into the kitchen… then freeze
  { const st = w('wait', 0); shot(0, 'S01', (lt, d, t) => { quake(lt, st, 26, 0.3); kitchen(t); const stop = lt > st, wx = stop ? 480 : lerp(200, 480, eo(clamp(lt / st)));
      YOU({ x: wx, t, legs: stop ? 'stand' : 'walk', phase: lt * 9, mood: stop ? 'surprised' : 'happy', look: stop ? [0, -0.3] : [1, 0], hands: stop ? { L: [wx - 120, 1080], R: [wx + 150, 1080] } : undefined });
      if (stop) { shockLines(wx + 20, 600, 190, pop(lt, st)); }
      P.topScrim(0.4, 560); comic('WAIT...', 540, 210, 150, clamp(lt / 0.25 + 0.5), PAL.gold, -0.04); comic('WHY AM I HERE?!', 540, 370, 92, clamp((lt - 0.15) / 0.35 + 0.3), '#FFFFFF', 0.02);
    }, { tr: 'cut', zoom: 0.05 }); cue(st, 'scratch'); cue(st - 0.1, 'mute', { dur: 1.4 }); }

  // 2 · extreme close-up, eyes darting, question marks
  shot(cut(1), 'S02', (lt, d, t) => { kitchen(t); YOU_CU({ x: 540, t, mood: 'worried', look: [Math.sin(lt * 7) > 0 ? 0.9 : -0.9, -0.2] }); qmarks(540, 330, t, 3, pop(lt, 0.05)); sweat(780, 560, 2, t); }, { tr: 'cut', punch: 0.18 });
  cue(cut(1) + 0.3, 'squeak'); cue(cut(1) + 0.6, 'squeak', { gain: 0.8 });

  // 3 · "Blame the door." police line-up, GUILTY stamp
  shot(cut(2), 'S03', (lt, d, t) => { P.fillAll(P.vgrad(0, H, [[0, '#5B6B8C'], [1, '#3A4562']])); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 4; for (let k = 0; k < 9; k++) { const yy = 260 + k * 120; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke(); txt(`${8 - k}'`, 60, yy - 30, 36, 'rgba(255,255,255,0.7)'); }
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 1300, W, H); doorway(540, 1300, 900, 0); ctx.fillStyle = '#1E2233'; ctx.fillRect(390, 1000, 300, 110); txt('SUSPECT #1', 540, 1055, 44, '#FFFFFF');
      stamp('GUILTY', 540, 640, seg(lt, w('door', 2) - cut(2), w('door', 2) - cut(2) + 0.2), -0.2, '#FF4A4A', 130); }, { tr: 'whip', zoom: 0.08 });
  cue(w('door', 2) + 0.05, 'slam');

  // 4 · zoom INTO your head → meet Brainy at his desk
  { const bz = w('Brainy', 3); shot(cut(3), 'S04', (lt, d, t) => {
      if (lt < bz - cut(3)) { kitchen(t); const z = 1 + eio(clamp(lt / (bz - cut(3)))) * 2.2; ctx.save(); ctx.translate(540, 520); ctx.scale(z, z); ctx.translate(-540, -520); YOU_CU({ x: 540, t, mood: 'calm' }); ctx.restore(); ctx.fillStyle = `rgba(255,255,255,${clamp((lt - (bz - cut(3)) + 0.15) / 0.15)})`; ctx.fillRect(0, 0, W, H); return; }
      const l2 = lt - (bz - cut(3));
      B.controlRoom(t, { screen: mini, region: [140, 520, 800, 500] });
      brainy({ x: 540, y: 1080, s: 1.25, t, mood: 'proud', chair: true, hands: { L: [330, 900], R: [700, 1180] }, hold: { L: (x, y) => B.paper(x, y - 120, 0.75, -0.1, ['GET', 'SCISSORS'], 'MISSION') } });
      B.desk(t); tag('BRAINY · HEAD OF YOU', 540, 1500, pop(l2, 0.1), PAL.gold, PAL.navy, 46);
    }, { tr: 'cut', zoom: 0.04 }); cue(bz - 0.15, 'zip'); cue(bz, 'sparkle', { gain: 0.6 }); }

  // 5 · doorway = NEW SCENE alarm
  { shot(cut(4), 'S05', (lt, d, t) => { const a = w('new', 4) - cut(4); quake(lt, a, 18, 0.4);
      const scr = () => { hall(t); doorway(540, 1300, 900, 1); YOU({ x: lerp(300, 560, clamp(lt / 1.2)), t, legs: 'walk', phase: lt * 9, mood: 'calm' }); };
      B.controlRoom(t, { screen: scr, region: [140, 520, 800, 500], alarm: lt > a ? 1 : 0, label: 'LIVE · DOORWAY DETECTED' });
      brainy({ x: 540, y: 1080, s: 1.25, t, mood: lt > a ? 'shock' : 'calm', chair: true, hands: lt > a ? { L: [330, 820], R: [750, 820] } : undefined });
      B.desk(t, { bigButton: [800, 1390, 'NEW SCENE'] }); if (lt > a) { burst(540, 300, 230, pop(lt, a), '#FF4A4A', 0.1); comic('NEW SCENE!', 540, 300, 96, clamp((lt - a) / 0.3), '#FFFFFF'); }
    }, { tr: 'whip' }); cue(w('new', 4), 'beepbeep', { dur: 1.2 }); }

  // 6 · he files the old one away… calmly
  shot(cut(5), 'S06', (lt, d, t) => { B.controlRoom(t, { screen: mini, region: [140, 520, 800, 500] }); const bx = lerp(620, 420, eio(clamp(lt / d)));
    brainy({ x: bx, y: 1140, s: 1.7, t, mood: 'smug', look: [-1, 0], hands: { L: [bx - 260, 1000], R: [bx + 230, 1180] }, hold: { L: (x, y) => B.paper(x, y - 60, 0.95, -0.15, ['KITCHEN', 'MISSION'], 'FILE') } }); }, { tr: 'whip', zoom: 0.05 });

  // 7 · "Aggressively." shredder
  { const a = w('Aggressively', 6); shot(cut(6), 'S07', (lt, d, t) => { quake(lt, 0.1, 30, 0.9); B.controlRoom(t, {}); speedLines(540, 800, 0.8, t);
      shredder(540, 1180, 1.6, t, 1); const p = clamp(lt / 0.4); B.paper(540, lerp(820, 1080, p), 1.1, Math.sin(t * 40) * 0.08, ['KITCHEN', 'MISSION'], 'FILE');
      for (let i = 0; i < 14; i++) { const ph = (lt * 1.3 + rnd(i)) % 1; ctx.save(); ctx.translate(540 + (rnd(i + 4) - 0.5) * 900 * ph, 1080 - ph * 700 + ph * ph * 900); ctx.rotate(ph * 8 + i); ctx.fillStyle = '#FFFDF6'; ctx.fillRect(-8, -40, 16, 80); ctx.restore(); }
      brainy({ x: 200, y: 640, s: 0.9, t, mood: 'angry', noShadow: true, hands: { L: [60, 520], R: [330, 560] } }); comic('AGGRESSIVELY.', 540, 300, 104, clamp(lt / 0.35), '#FF6B6B', -0.05);
    }, { tr: 'cut', punch: 0.2 }); cue(cut(6) - 0.25, 'mute', { dur: 0.3 }); cue(a, 'slam'); cue(a + 0.05, 'sizzle', { dur: 0.8, gain: 0.9 }); }

  // 8 · "Your mission? Gone." blank face, 404
  { const g = w('Gone', 7); shot(cut(7), 'S08', (lt, d, t) => { kitchen(t); YOU_CU({ x: 540, t, mood: 'calm', mouth: 'flat', look: [0, 0] });
      const p = pop(lt, 0.05); if (P.card(170, 140, 740, 300, p)) { txt('404', 540, 250, 120, '#E2574C'); txt('MISSION NOT FOUND', 540, 360, 48, PAL.navy); }
      if (lt > g - cut(7)) { ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#9FB8D8'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    }, { tr: 'cut' }); cue(g, 'wahwah'); }

  // 9 · Notre Dame study: Brainy in a lab coat with goggles
  { shot(cut(8), 'S09', (lt, d, t) => { P.fillAll(P.vgrad(0, H, [[0, '#FFF4E3'], [1, '#F6E0C4']])); for (let i = 0; i < 8; i++) { ctx.fillStyle = 'rgba(30,42,68,0.05)'; ctx.fillRect(0, i * 260, W, 130); }
      tag('REAL STUDY · NOTRE DAME', 540, 240, pop(lt, 0.05), PAL.navy, PAL.gold, 46);
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#9AA3B5'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(400, 1120, 280, 260, 40); ctx.fill(); ctx.stroke();
      brainy({ x: 540, y: 980, s: 1.45, t, mood: 'smug', hands: { L: [300, 1100], R: [800, 900] }, hold: { R: (x, y) => B.paper(x + 30, y - 40, 0.8, 0.15, ['DOORS', '= BAD'], 'DATA') } });
    }, { tr: 'whip' }); cue(cut(8) + 0.1, 'pop'); }
  { const f = w('forgot', 8); shot(f - 0.04, 'S09b', (lt, d, t) => {
      const half = (x0, label, door, col) => { ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, W / 2, H); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(x0, 0, W / 2, H); ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(x0, 1200, W / 2, H);
        if (door) doorway(x0 + 270, 1200, 620, 1); const u = (lt * 0.45) % 1, wx = x0 + lerp(60, 470, u); M2(wx, t, lt); if (door && u > 0.55) qmarks(wx, 560, t, 2, 1); ctx.restore(); tag(label, x0 + 270, 300, pop(lt, 0.05), door ? '#E2574C' : PAL.teal, '#FFFFFF', 42); };
      half(0, 'THROUGH A DOOR', true, '#E8DCEF'); half(540, 'SAME ROOM', false, '#DDEFE8'); ctx.fillStyle = '#1E2233'; ctx.fillRect(536, 0, 8, H);
      const p2 = clamp((lt - (w('than', 9) - f)) / 0.5); if (p2 > 0) { for (const [x0, v, c] of [[270, 0.85, '#E2574C'], [810, 0.4, PAL.teal]]) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.roundRect(x0 - 70, 420, 140, 520, 30); ctx.fill(); ctx.fillStyle = c; const hh = 500 * v * eo(p2); ctx.beginPath(); ctx.roundRect(x0 - 60, 930 - hh, 120, hh, 24); ctx.fill(); } txt('FORGOT', 270, 980, 34, PAL.navy); txt('FORGOT', 810, 980, 34, PAL.navy); }
    }, { tr: 'cut', zoom: 0.12 }); cue(w('door', 8), 'boing', { gain: 0.6 }); cue(w('than', 9), 'ding'); }

  // 10 · walk back (rewind) → BOOM light bulb
  { const bm = w('boom', 10); shot(cut(10), 'S10', (lt, d, t) => { const b = bm - cut(10); quake(lt, b, 22, 0.3); kitchen(t);
      const back = lt < b; YOU({ x: back ? lerp(780, 520, clamp(lt / b)) : 520, t, legs: back ? 'walk' : 'stand', phase: -lt * 9, mood: back ? 'calm' : 'surprised', hands: back ? undefined : { L: [400, 1050], R: [700, 760] } });
      if (back) { ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#FFF'; for (let i = 0; i < 6; i++) ctx.fillRect(0, (i * 330 + lt * 900) % H, W, 6); ctx.restore(); tag('◀◀ REWIND', 220, 200, 1, 'rgba(0,0,0,0.6)', '#FFFFFF', 46); }
      else { burst(540, 300, 200, pop(lt, b), PAL.gold); bulb(540, 330, 1, pop(lt, b)); }
    }, { tr: 'cut' }); cue(cut(10), 'zip'); cue(bm, 'ding'); cue(bm, 'bonk', { gain: 0.6 }); }

  // 11 · SCISSORS! → deadpan
  { const dp = w('You', 11); shot(cut(11), 'S11', (lt, d, t) => { kitchen(t); const dead = lt > dp - cut(11); if (!dead) speedLines(540, 700, 0.6, t, '255,220,120');
      YOU_CU({ x: 540, t, mood: dead ? 'tired' : 'joy', look: [0, 0] }); scissors(830 + (dead ? 0 : Math.sin(t * 20) * 10), 880, dead ? 1.4 : 1.8, dead ? 0.5 : 0.15);
      if (!dead) comic('SCISSORS!', 540, 260, 130, clamp(lt / 0.3), PAL.gold, -0.05); else tag('...you wanted scissors.', 540, 260, pop(lt, dp - cut(11)), 'rgba(30,42,68,0.9)', '#FFFFFF', 44);
    }, { tr: 'cut', punch: 0.2 }); cue(cut(11) + 0.05, 'sparkle'); cue(dp - 0.1, 'mute', { dur: 1.0 }); }

  // 12 · Brainy, coffee: WORKING AS INTENDED
  { const wk = w('working', 12); shot(cut(12), 'S12', (lt, d, t) => { B.controlRoom(t, { screen: mini, region: [140, 520, 800, 500] });
      brainy({ x: 540, y: 1080, s: 1.4, t, mood: 'smug', chair: true, look: [0.6, 0], hands: { L: [330, 1180], R: [760, 1000] }, hold: { R: (x, y) => B.mug(x, y - 40, 1.4) } }); B.desk(t);
      stamp('WORKING AS INTENDED', 540, 470, seg(lt, wk - cut(12), wk - cut(12) + 0.2), -0.12, '#2FA35A', 68);
    }, { tr: 'whip' }); cue(wk + 0.05, 'slam'); }

  // 13 · comment question + loop into the opening walk
  shot(cut(13), 'S13', (lt, d, t) => { const loop = lt > d - 0.45; kitchen(t);
    if (!loop) { YOU({ x: 420, t, mood: 'happy', look: [0.5, 0] }); brainy({ x: 860, y: 1180, s: 0.62, t, mood: 'smug', look: [-1, 0] });
      if (P.card(90, 200, 900, 360, pop(lt, 0.05))) { txt("WHAT'S THE DUMBEST", 540, 300, 58, PAL.navy); txt('THING YOU FORGOT', 540, 380, 58, PAL.navy); txt('MID-WALK? 👇', 540, 470, 64, PAL.coral); } }
    else { YOU({ x: 200, t, legs: 'walk', phase: lt * 9, mood: 'happy', look: [1, 0] }); P.topScrim(0.4, 560); comic('WAIT...', 540, 210, 150, 1, PAL.gold, -0.04); comic('WHY AM I HERE?!', 540, 370, 92, 1, '#FFFFFF', 0.02); }
  }, { tr: 'whip', zoom: 0.03 });
  cue(cut(13) + 0.1, 'pop');
  return E.done();
}
