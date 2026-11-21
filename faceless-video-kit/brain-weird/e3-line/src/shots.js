// EP3 · WHY THE OTHER LINE ALWAYS MOVES FASTER · Your Brain Is Weird
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import * as P from './core/pro.js';
import * as B from './core/brainy.js';
import { episode } from './core/ep.js';
const { pop, tag, txt, PAL } = P;
const { YOU, YOU_CU, brainy, comic, stamp, burst, quake, speedLines, qmarks, sweat, shockLines, freeze } = B;

// ── supermarket set ──
function store(t, o = {}) {
  P.fillAll(P.vgrad(0, H, [[0, '#F4F1EA'], [1, '#E3DCCD']]));
  ctx.fillStyle = '#FFFFFF'; for (let i = 0; i < 4; i++) { ctx.fillRect(60 + i * 270, 60, 200, 26); ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#FFF6D0'; ctx.beginPath(); ctx.moveTo(60 + i * 270, 86); ctx.lineTo(260 + i * 270, 86); ctx.lineTo(320 + i * 270, 700); ctx.lineTo(0 + i * 270, 700); ctx.fill(); ctx.restore(); ctx.fillStyle = '#FFFFFF'; }
  P.layer(0.2, () => { const cols = ['#E2574C', '#FFC94A', '#3FB8AF', '#5B7DB1', '#8E6BB3', '#F29A75', '#4FA36B', '#FFFFFF'];
    for (let r = 0; r < 4; r++) { const y = 300 + r * 190; ctx.fillStyle = '#C9CED8'; ctx.fillRect(-100, y + 120, W + 200, 18); for (let i = 0; i < 26; i++) { const bx = -80 + i * 50, bh = 80 + rnd(i * 3 + r) * 40; ctx.fillStyle = cols[(i * 7 + r * 3) % cols.length]; ctx.fillRect(bx, y + 120 - bh, 42, bh); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(bx + 6, y + 120 - bh + 14, 30, 10); } } });
  P.layer(0.4, () => { for (let k = 0; k < 3; k++) { const sx = 180 + k * 360; ctx.fillStyle = '#2E3550'; ctx.fillRect(sx - 3, 0, 6, 150); ctx.fillStyle = k === (o.lit ?? -1) ? '#4CFF7A' : '#E2574C'; ctx.beginPath(); ctx.roundRect(sx - 70, 140, 140, 90, 18); ctx.fill(); txt(String(k + 1), sx, 187, 60, '#FFFFFF'); } });
  ctx.fillStyle = P.vgrad(1250, H, [[0, '#CFC6B5'], [1, '#B3A894']]); ctx.fillRect(-200, 1250, W + 400, H);
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 4; for (let i = -6; i < 12; i++) { ctx.beginPath(); ctx.moveTo(i * 160, 1250); ctx.lineTo(i * 160 - 300, H); ctx.stroke(); }
}
function counter(x, y, t, belt = 0) { P.box(x - 220, y - 230, 440, 230, '#5B6B8C', 24); ctx.fillStyle = '#2B2F3A'; ctx.fillRect(x - 220, y - 250, 440, 26); ctx.fillStyle = '#56627F'; for (let i = 0; i < 12; i++) ctx.fillRect(x - 220 + ((i * 40 + belt) % 440), y - 248, 4, 22); }
function cart(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = '#9AA3B5'; ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-200, -260); ctx.lineTo(-160, -60); ctx.lineTo(160, -60); ctx.lineTo(200, -260); ctx.closePath(); ctx.stroke();
  ctx.lineWidth = 4; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 50, -255); ctx.lineTo(i * 42, -62); ctx.stroke(); } for (let j = 1; j < 4; j++) { ctx.beginPath(); ctx.moveTo(-200 + j * 10, -260 + j * 50); ctx.lineTo(200 - j * 10, -260 + j * 50); ctx.stroke(); }
  const goods = [['#E2574C', -120, -300, 70, 90], ['#FFC94A', -30, -320, 60, 110], ['#3FB8AF', 60, -290, 80, 80], ['#4FA36B', 140, -300, 50, 90]]; for (const [c, gx, gy, gw, gh] of goods) { ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(gx - gw / 2, gy, gw, gh, 10); ctx.fill(); }
  ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-200, -260); ctx.lineTo(-250, -300); ctx.stroke(); ctx.fillStyle = '#2B2F3A'; for (const k of [-130, 130]) { ctx.beginPath(); ctx.arc(k, 0, 26, 0, TAU); ctx.fill(); } ctx.restore(); }
const GRANNY = (o) => B.M(o.x, o.s ?? 1.5, () => B.human({ age: 'old', h: 760, y: B.GY, hair: { style: 'bob', color: '#D9D9DE' }, top: { kind: 'sweater', color: '#E86A7A' }, pants: '#5A5F6E', glasses: true, skin: B.SKIN.light, seed: 4, ...o }));
const GUY = (o) => B.M(o.x, o.s ?? 1.5, () => B.human({ age: 'adult', h: 840, y: B.GY, hair: { style: 'short', color: '#1E1A18' }, top: { kind: 'shirt', color: '#4FA36B', color2: '#FFC94A' }, pants: '#2E3550', skin: B.SKIN.brown, seed: 7, ...o }));
const blockerSign = (lt, s, col = '#E2574C') => { const p = pop(lt, 0.05); if (p > 0) { ctx.save(); ctx.translate(540, 300); ctx.scale(p, p); ctx.rotate(-0.04); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-340, -70, 680, 140, 26); ctx.fill(); ctx.strokeStyle = '#1E2233'; ctx.lineWidth = 8; ctx.stroke(); txt(s, 0, 0, 56, '#FFFFFF'); ctx.restore(); } };
const mini = (t) => { store(t); YOU({ x: 540, t, mood: 'tired' }); };

export function buildShots() {
  const E = episode(), { shot, cue, cut, w } = E;

  // 1 · HOOK: roll into line → it stops
  { const sp = w('stops', 0); shot(0, 'S01', (lt, d, t) => { const st = lt > sp; quake(lt, sp, 26, 0.35); store(t, { lit: st ? 0 : -1 });
      GRANNY({ x: 860, t, mood: 'calm', look: [-0.6, 0.6], hands: { L: [770, 1000], R: [960, 1000] } }); if (st) B.M(860, 1.5, () => B.paper(860, 950, 0.7, 0.1, ['COUPON', 'COUPON', 'COUPON'], 'COUPONS'));
      const yx = st ? 330 : lerp(80, 330, eo(clamp(lt / sp))); YOU({ x: yx, t, legs: st ? 'stand' : 'walk', phase: lt * 9, mood: st ? 'surprised' : 'happy', look: [1, 0], hands: { L: [yx + 160, 1080], R: [yx + 230, 1080] } }); B.M(yx, 1.5, () => cart(yx + 330, B.GY - 10, 0.75));
      P.topScrim(0.45, 560); comic('THE OTHER LINE', 540, 200, 96, clamp(lt / 0.25 + 0.5), '#FFFFFF', -0.03); comic('IS ALWAYS FASTER?!', 540, 320, 84, clamp((lt - 0.1) / 0.3 + 0.4), PAL.gold, 0.02);
      if (st) stamp('STOPPED', 540, 1120, seg(lt, sp, sp + 0.2), -0.15, '#FF4A4A', 110);
    }, { tr: 'cut', zoom: 0.05 }); cue(sp, 'scratch'); cue(sp + 0.05, 'slam'); cue(sp - 0.05, 'mute', { dur: 0.9 }); }

  // 2 · EVERY. SINGLE. TIME. — three blockers, three angrier faces
  [['Every', 1, 'PRICE CHECK... AISLE 5', 'tired', '#E2574C'], ['Single', 2, 'COUPON  1 OF 47', 'worried', '#8E6BB3'], ['Time', 3, 'OUT OF RECEIPT PAPER', 'sad', '#5B7DB1']].forEach(([wd, li, sign, mood, col], k) => {
    const a = k === 0 ? cut(li) : w(wd, li, -0.06); shot(a, `S02${'abc'[k]}`, (lt, d, t) => { store(t); YOU_CU({ x: 540, t, mood, mouth: 'flat', look: [0.4 * (k - 1), 0] }); if (k === 2) { ctx.fillStyle = 'rgba(70,40,40,0.3)'; ctx.fillRect(0, 0, W, H); }
      blockerSign(lt, sign, col); comic(wd.toUpperCase() + '.', 540, 1180, 170, clamp(lt / 0.2), k === 2 ? '#FF6B6B' : '#FFFFFF', (k - 1) * 0.06); }, { tr: 'cut', punch: 0.22 + k * 0.05 }); cue(a + 0.02, 'bonk', { gain: 0.6 + k * 0.2 }); });

  // 3 · not a curse — it's MATH (Brainy at the chalkboard)
  { const m = w('math', 4); shot(cut(4), 'S03', (lt, d, t) => { const isM = lt > m - cut(4); P.fillAll('#22303E'); ctx.fillStyle = '#2F4A3E'; ctx.fillRect(80, 160, 920, 720); ctx.strokeStyle = '#8A5A3C'; ctx.lineWidth = 24; ctx.strokeRect(80, 160, 920, 720);
      if (!isM) { ctx.save(); ctx.globalAlpha = 0.9; txt('👻 CURSE', 540, 520, 120, '#E8E3D5'); ctx.restore(); const xp = seg(lt, 0.45, 0.7); if (xp > 0) { ctx.strokeStyle = '#FF5A5A'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(220, 380); ctx.lineTo(lerp(220, 860, xp), lerp(380, 660, xp)); ctx.stroke(); } }
      else { ctx.save(); ctx.font = '700 120px Inter'; ctx.fillStyle = '#F4F1EA'; ctx.textAlign = 'center'; ctx.fillText('P(fastest) =', 540, 420, 820); ctx.fillStyle = PAL.gold; ctx.font = '900 220px Inter'; ctx.fillText('1/3', 540, 720); ctx.restore(); }
      brainy({ x: 560, y: 1220, s: 1.35, t, mood: isM ? 'proud' : 'smug', hands: { L: [340, 1300], R: [850, 900] }, hold: { R: (x, y) => { ctx.strokeStyle = '#C98B5A'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 140, y - 240); ctx.stroke(); } } });
      ctx.strokeStyle = '#1E2233'; ctx.lineWidth = 6; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(560 + k * 62, 1220 + 22, 40, 0, TAU); ctx.stroke(); }
    }, { tr: 'whip', zoom: 0.05 }); cue(w('curse', 4) + 0.2, 'zip'); cue(m, 'ding'); }

  // 4 · three lanes race; only one wins
  { const f = w('fastest', 5); shot(cut(5), 'S04', (lt, d, t) => { P.fillAll(P.vgrad(0, H, [[0, '#2E3B63'], [1, '#1E2A44']])); tag('3 LINES · 1 WINNER', 540, 200, pop(lt, 0.05), PAL.gold, PAL.navy, 50);
      const sp = [0.9, 0.55, 0.7], labels = ['LINE 1', 'YOU', 'LINE 3'];
      sp.forEach((v, k) => { const y = 520 + k * 300, p = clamp(lt / 1.6) * v; ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.beginPath(); ctx.roundRect(100, y - 60, 880, 120, 60); ctx.fill(); ctx.fillStyle = k === 1 ? PAL.gold : ['#3FB8AF', '', '#7EC8F2'][k]; ctx.beginPath(); ctx.roundRect(100, y - 60, Math.max(120, 880 * p), 120, 60); ctx.fill(); txt(labels[k], 100 + Math.max(120, 880 * p) - 110, y, 40, PAL.navy);
        cart(100 + Math.max(120, 880 * p) + 20, y + 30, 0.3); });
      if (lt > f - cut(5)) { ctx.save(); const cy = 520 - 140; ctx.translate(100 + 880 * 0.9 * clamp(lt / 1.6) - 60, cy); ctx.scale(pop(lt, f - cut(5)), pop(lt, f - cut(5))); txt('👑', 0, 0, 120, '#FFFFFF'); ctx.restore(); }
    }, { tr: 'whip' }); cue(f, 'chime', { gain: 0.6 }); }

  // 5 · two out of three: card flips THEM / THEM / YOU
  { const ks = [w('two', 6), w('three', 6), w('another', 6)]; shot(cut(6), 'S05', (lt, d, t) => { P.fillAll(P.vgrad(0, H, [[0, '#FFF4E3'], [1, '#F6E0C4']])); tag('WHO WINS?', 540, 400, pop(lt, 0.02), PAL.gold, PAL.navy, 50);
      ['THEM', 'THEM', 'YOU'].forEach((s, k) => { const p = pop(lt, ks[k] - cut(6) - 0.05); const x = 200 + k * 340; ctx.save(); ctx.translate(x, 700); ctx.scale(Math.max(0.02, p), 1); P.card(-140, -200, 280, 400, 1, 30, k < 2 ? '#E2574C' : '#9AA3B5'); txt(k < 2 ? '🏆' : '😐', 0, -60, 100, '#FFF'); txt(s, 0, 100, 60, '#FFFFFF'); ctx.restore(); });
      comic('2 OUT OF 3', 540, 1140, 140, clamp((lt - (w('beats', 6) - cut(6))) / 0.3), '#E2574C', -0.03); tag('ANOTHER LINE BEATS YOURS', 540, 280, pop(lt, w('beats', 6) - cut(6)), PAL.navy, '#FFFFFF', 42);
    }, { tr: 'whip', zoom: 0.04 }); ks.forEach((x) => cue(x, 'pop')); cue(w('beats', 6), 'slam'); }

  // 6 · and then Brainy makes it worse (evil hand-rub)
  shot(cut(7), 'S06', (lt, d, t) => { B.controlRoom(t, { screen: mini, region: [140, 520, 800, 500] }); ctx.fillStyle = 'rgba(60,0,30,0.35)'; ctx.fillRect(0, 0, W, H);
    const r = Math.sin(t * 18) * 30; brainy({ x: 540, y: 1100, s: 1.7, t, mood: 'smug', look: [0, 0.3], hands: { L: [490 + r, 1200], R: [590 - r, 1200] } });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(540, 1500, 50, 540, 1500, 700); g.addColorStop(0, 'rgba(255,90,90,0.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }, { tr: 'whip', punch: 0.2 });
  cue(cut(7), 'riser', { dur: 1.2, gain: 0.7 });

  // 7 · saves every loss in GIANT letters
  shot(cut(8), 'S07', (lt, d, t) => { quake(lt, w('giant', 8) - cut(8), 20, 0.4); B.controlRoom(t, {}); const p = clamp((lt - 0.1) / 1.2);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 60 + 1000 * p, H); ctx.clip(); comic('LOST AGAIN!!!', 540, 520, 150, 1, '#FF4A4A', -0.06); comic('LINE LOSS #4,812', 540, 720, 80, 1, '#FFFFFF', 0.03); ctx.restore();
    brainy({ x: 160 + 820 * p, y: 1180, s: 1.0, t, mood: 'angry', look: [1, -0.5], hands: { L: [80 + 820 * p, 1250], R: [260 + 820 * p, 720] }, hold: { R: (x, y) => { ctx.fillStyle = '#E2574C'; ctx.beginPath(); ctx.roundRect(x - 25, y - 30, 50, 110, 12); ctx.fill(); ctx.fillStyle = '#1E2233'; ctx.fillRect(x - 12, y - 52, 24, 26); } } });
  }, { tr: 'cut', zoom: 0.04 }); cue(cut(8) + 0.1, 'sizzle', { dur: 1.3, gain: 0.7 });

  // 8 · …and forgets every win (tiny note → trash)
  { const wn = w('win', 9); shot(cut(9), 'S08', (lt, d, t) => { B.controlRoom(t, {}); comic('LOST AGAIN!!!', 540, 520, 150, 1, '#FF4A4A', -0.06);
      const toss = seg(lt, wn - cut(9) - 0.2, wn - cut(9) + 0.4); brainy({ x: 420, y: 1150, s: 1.5, t, mood: 'calm', look: [toss > 0 ? 1 : -0.3, 0.3], hands: { L: [240, 1230], R: [toss > 0 ? 700 : 620, toss > 0 ? 820 : 1000] } });
      const nx = lerp(640, 900, eo(toss)), ny = lerp(980, 1250, toss) - Math.sin(toss * Math.PI) * 300; ctx.save(); ctx.translate(nx, ny); ctx.rotate(toss * 7); ctx.fillStyle = '#9FE3D9'; ctx.fillRect(-36, -36, 72, 72); P.txt('won', 0, -6, 20, '#1E2233'); P.txt('once', 0, 16, 16, '#1E2233'); ctx.restore();
      ctx.fillStyle = '#56627F'; ctx.beginPath(); ctx.moveTo(830, 1280); ctx.lineTo(970, 1280); ctx.lineTo(950, 1480); ctx.lineTo(850, 1480); ctx.fill(); txt('TRASH', 900, 1380, 30, '#FFFFFF');
      if (toss > 0) tag('tiny win · deleted', 540, 320, pop(lt, wn - cut(9) + 0.3), '#FFFFFF', PAL.navy, 40);
    }, { tr: 'cut' }); cue(wn, 'plop'); }

  // 9 · scoreboard + rain cloud
  { shot(cut(10), 'S09', (lt, d, t) => { store(t); YOU_CU({ x: 540, t, mood: 'sad', look: [0, 0.4] });
      ctx.fillStyle = 'rgba(60,70,100,0.3)'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 30; i++) { const ph = (t * 1.8 + rnd(i)) % 1; ctx.strokeStyle = 'rgba(160,200,255,0.8)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(320 + rnd(i + 3) * 440, 620 + ph * 900); ctx.lineTo(310 + rnd(i + 3) * 440, 660 + ph * 900); ctx.stroke(); }
      P.cloud(540, 560, 1.1, 1); ctx.fillStyle = 'rgba(90,100,130,0.5)'; ctx.beginPath(); ctx.ellipse(540, 600, 280, 80, 0, 0, TAU); ctx.fill();
      if (P.card(170, 130, 740, 260, pop(lt, 0.05), 30, 'rgba(20,26,50,0.92)')) { txt('LOSSES', 340, 210, 40, '#FF6B6B'); txt('WINS', 740, 210, 40, '#4CFF7A'); txt(P.counter(0, 4812, clamp(lt / 1)), 340, 310, 80, '#FFFFFF'); txt('1', 740, 310, 80, '#FFFFFF'); }
    }, { tr: 'whip' }); cue(w('lose', 10), 'wahwah'); }

  // 10 · switch lines (dramatic)
  { const y2 = cut(12); shot(cut(11), 'S10', (lt, d, t) => { store(t); speedLines(540, 900, 0.5, t); const p = eo(clamp(lt / 0.6)); const yx = lerp(250, 760, p);
      GUY({ x: 230, t, mood: 'calm', look: [1, 0] }); YOU({ x: yx, t, legs: 'walk', phase: lt * 12, mood: 'smug', look: [1, 0], lean: 8, hands: { L: [yx + 160, 1080], R: [yx + 230, 1080] } }); B.M(yx, 1.5, () => cart(yx + 330, B.GY - 10, 0.75));
      tag('SWITCHING LINES...', 540, 220, pop(lt, 0.05), PAL.gold, PAL.navy, 50); }, { tr: 'whip', zoom: 0.06 }); cue(cut(11) + 0.1, 'whoosh'); cue(y2 - 0.15, 'mute', { dur: 0.5 }); }

  // 11 · "yep." old line zooms off; you deadpan
  { shot(cut(12), 'S11', (lt, d, t) => { store(t); B.M(300, 1, () => { speedLines(300, 900, 0.8, t); }); GUY({ x: lerp(230, -500, eo(clamp(lt / 0.5))), t, legs: 'walk', phase: lt * 20, mood: 'joy', look: [-1, 0] });
      YOU_CU({ x: 700, t, mood: 'tired', mouth: 'flat', look: [-1, 0] }); stamp('CLASSIC.', 540, 300, seg(lt, 0.1, 0.3), -0.12, '#FF4A4A', 110); }, { tr: 'cut', punch: 0.2 });
    cue(cut(12), 'scratch'); cue(cut(12) + 0.1, 'zip'); cue(cut(12) + 0.25, 'slam', { gain: 0.7 }); }

  // 12 · comment question → loop
  shot(cut(13), 'S12', (lt, d, t) => { const loop = lt > d - 0.4; store(t);
    if (!loop) { YOU({ x: 330, t, s: 1.35, mood: 'happy', look: [0.5, 0], hands: { L: [460, 1080], R: [520, 1080] } }); B.M(330, 1.35, () => cart(660, B.GY - 10, 0.75)); brainy({ x: 880, y: 1150, s: 0.6, t, mood: 'smug', look: [-1, 0] });
      if (P.card(90, 180, 900, 360, pop(lt, 0.05))) { txt('DO YOU SWITCH LINES', 540, 290, 58, PAL.navy); txt('OR STAY LOYAL?', 540, 370, 64, PAL.coral); txt('👇 comment', 540, 460, 44, '#6B7280', 800); } }
    else { GRANNY({ x: 860, t, mood: 'calm', look: [-0.6, 0.6] }); YOU({ x: 120, t, legs: 'walk', phase: lt * 9, mood: 'happy', look: [1, 0] }); B.M(120, 1.5, () => cart(450, B.GY - 10, 0.75)); P.topScrim(0.45, 560); comic('THE OTHER LINE', 540, 200, 96, 1, '#FFFFFF', -0.03); comic('IS ALWAYS FASTER?!', 540, 320, 84, 1, PAL.gold, 0.02); }
  }, { tr: 'whip', zoom: 0.03 });
  cue(cut(13) + 0.1, 'pop');
  return E.done();
}
