// EP2 · WHY YOU CAN'T TICKLE YOURSELF · Your Brain Is Weird
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import * as P from './core/pro.js';
import * as B from './core/brainy.js';
import { episode } from './core/ep.js';
const { pop, tag, txt, PAL } = P;
const { YOU, YOU_CU, brainy, comic, stamp, burst, quake, speedLines, qmarks, sweat, shockLines, freeze } = B;

const living = (t, o = {}) => P.furnish('living', t, { side: 1, ...o });
const wig = (t, a = 12) => [Math.sin(t * 38) * a, Math.cos(t * 31) * a];
/** YOU tickling own ribs */
const selfTickle = (x, t, mood = 'smug', o = {}) => { const [a, b] = wig(t); YOU({ x, t, mood, look: [0, 0.5], hands: { L: [x - 95 + a, 880 + b], R: [x + 95 - b, 880 + a] }, ...o }); };
const FRIEND = (o) => B.M(o.x, o.s ?? 1.5, () => B.human({ age: 'adult', h: 800, y: B.GY, hair: { style: 'ponytail', color: '#C8643B' }, top: { kind: 'stripe', color: '#8E6BB3', color2: '#F3E9FF' }, pants: '#2E3550', shoes: '#3FB8AF', skin: B.SKIN.light, ...o }));
const knob = (x, y, r, v, label) => { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 30; ctx.fillStyle = '#2B2F3A'; ctx.beginPath(); ctx.arc(x, y, r * 1.25, 0, TAU); ctx.fill(); ctx.restore();
  for (let k = 0; k <= 10; k++) { const a = Math.PI * 0.75 + k / 10 * Math.PI * 1.5; ctx.strokeStyle = k / 10 <= v ? '#FFC94A' : 'rgba(255,255,255,0.25)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 1.05); ctx.lineTo(x + Math.cos(a) * r * 1.18, y + Math.sin(a) * r * 1.18); ctx.stroke(); }
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, '#9AA3B5'); g.addColorStop(1, '#4A5266'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  const a = Math.PI * 0.75 + v * Math.PI * 1.5; ctx.strokeStyle = '#FF5A5A'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); ctx.stroke();
  txt(label, x, y + r * 1.55, 52, '#FFFFFF'); txt(String(Math.round(v * 10)), x, y - r * 1.5, 64, PAL.gold); };
const tube = (x, y, t) => { ctx.fillStyle = '#7A87A6'; ctx.fillRect(x - 46, -40, 92, y + 40); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x - 30, -40, 14, y + 40); ctx.fillStyle = '#56627F'; ctx.fillRect(x - 60, y - 10, 120, 40); txt('MEMOS', x, y + 70, 30, PAL.gold); };
const robot = (x, y, t, s = 1) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P.box(-120, -40, 240, 160, '#9AA3B5', 20); ctx.fillStyle = '#5A6274'; const a = Math.sin(t * 2) * 0.15; ctx.save(); ctx.translate(0, -40); ctx.rotate(-0.5 + a); ctx.fillRect(-18, -260, 36, 260); ctx.translate(0, -260); ctx.rotate(1.1); ctx.fillRect(-14, -200, 28, 200); ctx.translate(0, -200);
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(60, -80, 20, -190); ctx.quadraticCurveTo(-30, -90, 0, 0); ctx.fill(); ctx.strokeStyle = '#C9D2E3'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(18, -180); ctx.stroke(); ctx.restore();
  ctx.fillStyle = '#FF5A5A'; ctx.beginPath(); ctx.arc(-70, 30, 12, 0, TAU); ctx.fill(); ctx.fillStyle = '#4CFF7A'; ctx.beginPath(); ctx.arc(-35, 30, 12, 0, TAU); ctx.fill(); txt('TICKLE-BOT', 20, 90, 30, '#1E2233'); ctx.restore(); };
const joystick = (x, y) => { ctx.fillStyle = '#2B2F3A'; ctx.beginPath(); ctx.roundRect(x - 60, y, 120, 50, 14); ctx.fill(); ctx.fillStyle = '#56627F'; ctx.fillRect(x - 8, y - 90, 16, 90); ctx.fillStyle = '#FF5A5A'; ctx.beginPath(); ctx.arc(x, y - 95, 26, 0, TAU); ctx.fill(); };
const mini = (t) => { living(t); selfTickle(540, t, 'calm'); };

export function buildShots() {
  const E = episode(), { shot, cue, cut, w } = E;

  // 1 · HOOK: confident self-tickle
  shot(0, 'S01', (lt, d, t) => { living(t); selfTickle(560, t, 'smug'); P.topScrim(0.4, 560); comic('TRY TICKLING', 540, 200, 110, clamp(lt / 0.25 + 0.5), '#FFFFFF', -0.03); comic('YOURSELF', 540, 330, 130, clamp((lt - 0.1) / 0.3 + 0.4), PAL.gold, 0.03); }, { tr: 'cut' });
  cue(0.05, 'pop');
  // 2 · "Go on." determined close-up
  shot(cut(1), 'S02', (lt, d, t) => { living(t); speedLines(540, 700, 0.5, t, '255,220,140'); const [a, b] = wig(t, 18); YOU_CU({ x: 540, t, mood: 'worried', mouth: 'flat', look: [0, 0.6], hands: { L: [445 + a, 880 + b], R: [635 - b, 880 + a] } }); tag('GO ON.', 540, 240, pop(lt, 0.05), PAL.navy, '#FFFFFF', 64); }, { tr: 'cut', punch: 0.18 });
  // 3 · "Nothing." freeze frame
  { const n = w('Nothing', 2); shot(cut(2), 'S03', (lt, d, t) => { living(t); YOU({ x: 560, t, mood: 'tired', mouth: 'flat', look: [0, 0], hands: { L: [465, 880], R: [655, 880] } }); freeze(lt, 0.05, 'NOTHING.'); }, { tr: 'cut' });
    cue(n - 0.05, 'scratch'); cue(n - 0.1, 'mute', { dur: 0.9 }); }
  // 4 · "Why?" giant shrug
  shot(cut(3), 'S04', (lt, d, t) => { living(t); YOU({ x: 540, t, mood: 'worried', look: [0, -0.3], hands: { L: [300, 760], R: [780, 760] } }); qmarks(540, 400, t, 3, pop(lt, 0.02)); }, { tr: 'cut', punch: 0.2 });
  cue(cut(3) + 0.05, 'boing', { gain: 0.6 });
  // 5 · slow-mo hand approaching… memo arrives in Brainy's tube
  { const bz = w('Brainy', 4); shot(cut(4), 'S05', (lt, d, t) => { living(t); const p = clamp(lt / (bz - cut(4))); YOU({ x: 540, t, s: 1.75, feet: 2050, mood: 'calm', look: [0, 0.8], hands: { L: [lerp(250, 445, p), lerp(1080, 880, p)], R: [lerp(830, 635, p), lerp(1080, 880, p)] } }); for (const k of [-1, 1]) { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 8; ctx.setLineDash([20, 16]); ctx.beginPath(); ctx.moveTo(540 + k * 430, 1350); ctx.quadraticCurveTo(540 + k * 330, 1150, 540 + k * 200, 1180); ctx.stroke(); ctx.setLineDash([]); }
      ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#7EC8F2'; ctx.fillRect(0, 0, W, H); ctx.restore(); tag('SLOW-MO ×0.1', 540, 220, 1, 'rgba(0,0,0,0.6)', '#FFFFFF', 46); }, { tr: 'whip', zoom: 0.1 });
    shot(bz - 0.06, 'S05b', (lt, d, t) => { B.controlRoom(t, { screen: mini, region: [140, 520, 800, 500] }); tube(900, 840, t); const p = clamp(lt / 0.35);
      brainy({ x: 520, y: 1080, s: 1.25, t, mood: 'happy', chair: true, hands: { L: [330, 1180], R: [800, 860] }, hold: { R: (x, y) => B.paper(x + lerp(100, 0, p), y - 60 + lerp(-300, 0, eob(p)), 0.6, 0.2, [], 'MEMO') } }); B.desk(t);
    }, { tr: 'cut' }); cue(bz, 'plop'); cue(bz + 0.25, 'sparkle', { gain: 0.5 }); }
  // 6 · reading the memo: HAND. RIBS. GENTLE. BORING.
  { const ws = ['Hand', 'Ribs', 'Gentle', 'Boring'].map((x) => w(x, 5)); shot(cut(5), 'S06', (lt, d, t) => { B.controlRoom(t, {}); const bored = lt > ws[3] - cut(5);
      brainy({ x: 380, y: 1180, s: 1.75, t, mood: bored ? 'sleepy' : 'calm', look: [1, 0], hands: { L: [200, 1250], R: [620, 980] } });
      ctx.save(); ctx.translate(760, 820); ctx.rotate(0.06); P.card(-230, -330, 460, 660, 1, 20, '#FFFDF6'); ctx.fillStyle = '#E2574C'; ctx.fillRect(-230, -330, 460, 90); txt('TOUCH MEMO', 0, -285, 44, '#FFFFFF');
      ['HAND ✓', 'RIBS ✓', 'GENTLE ✓', 'BORING ✓'].forEach((s, i) => { const q = pop(lt, ws[i] - cut(5) - 0.02); if (q > 0) { ctx.save(); ctx.translate(0, -170 + i * 120); ctx.scale(q, q); txt(s, 0, 0, 62, i === 3 ? '#E2574C' : '#1E2233'); ctx.restore(); } }); ctx.restore();
      if (bored) B.zzz(380, 760, t, 1.4);
    }, { tr: 'whip', zoom: 0.04 }); ws.forEach((x, i) => cue(x, i === 3 ? 'snore' : 'pop', i === 3 ? { dur: 0.8 } : { gain: 0.5 })); }
  // 7 · cerebellum = prediction machine (crystal ball)
  shot(cut(6), 'S07', (lt, d, t) => { P.fillAll(P.vgrad(0, H, [[0, '#2A1E4A'], [1, '#4A2E6E']])); for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,255,255,${0.2 + rnd(i) * 0.5})`; ctx.beginPath(); ctx.arc(rnd(i) * W, rnd(i + 40) * H, 2 + rnd(i + 80) * 3, 0, TAU); ctx.fill(); }
    const g = ctx.createRadialGradient(540, 1180, 20, 540, 1180, 250); g.addColorStop(0, 'rgba(200,170,255,0.95)'); g.addColorStop(0.7, 'rgba(120,80,220,0.8)'); g.addColorStop(1, 'rgba(90,50,180,0.2)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(540, 1180, 230, 0, TAU); ctx.fill();
    ctx.save(); ctx.globalAlpha = 0.9; txt('✋→ RIBS', 540, 1190, 56, '#FFFFFF'); ctx.restore(); ctx.fillStyle = '#8A5A3C'; ctx.beginPath(); ctx.moveTo(380, 1430); ctx.lineTo(700, 1430); ctx.lineTo(650, 1380); ctx.lineTo(430, 1380); ctx.fill();
    brainy({ x: 540, y: 640, s: 1.3, t, mood: 'smug', noShadow: true, hands: { L: [330, 980], R: [750, 980] }, tieColor: '#B58CFF' });
    ctx.fillStyle = '#B58CFF'; ctx.beginPath(); ctx.ellipse(540, 470, 200, 70, 0, Math.PI, TAU); ctx.fill(); ctx.fillStyle = PAL.gold; ctx.beginPath(); ctx.arc(540, 420, 24, 0, TAU); ctx.fill();
    tag('CEREBELLUM = PREDICTION MACHINE', 540, 220, pop(lt, 0.1), PAL.gold, PAL.navy, 40); }, { tr: 'whip', zoom: 0.07 });
  cue(cut(6) + 0.1, 'chime', { gain: 0.6 });
  // 8 · turns the feeling DOWN (giant knob)
  { const dn = w('down', 7); shot(cut(7), 'S08', (lt, d, t) => { B.controlRoom(t, {}); const v = lerp(1, 0.1, eio(seg(lt, 0.15, dn - cut(7) + 0.2))); knob(600, 700, 210, v, 'FEELING');
      brainy({ x: 190, y: 1300, s: 0.95, t, mood: 'smug', hands: { L: [60, 1380], R: [330, 1050] } }); B.desk(t, { y: 1480 }); }, { tr: 'cut', zoom: 0.05 });
    cue(cut(7) + 0.15, 'slide', { dur: 0.8 }); cue(dn, 'tock'); }
  // 9 · someone else sneaks up
  shot(cut(8), 'S09', (lt, d, t) => { living(t, { night: true }); const fx = lerp(1000, 760, eo(clamp(lt / 1.0)));
    YOU({ x: 380, t, mood: 'calm', look: [-0.5, 0], blink: 0 }); FRIEND({ x: fx, t, mood: 'smug', look: [-1, 0.2], hands: { L: [fx - 230 + Math.sin(t * 30) * 12, 800], R: [fx - 120, 760 + Math.cos(t * 30) * 12] } });
    ctx.save(); ctx.fillStyle = 'rgba(10,10,30,0.35)'; ctx.fillRect(0, 0, W, H); ctx.restore(); tag('👀', fx - 60, 380, pop(lt, 0.3), 'rgba(0,0,0,0)', '#FFFFFF', 90); }, { tr: 'whip', zoom: 0.08 });
  cue(cut(8), 'riser', { dur: 1.2, gain: 0.6 });
  // 10 · no memo?!
  { const nm = w("there's", 8); shot(nm - 0.08, 'S10', (lt, d, t) => { B.controlRoom(t, { screen: (t2) => { living(t); FRIEND({ x: 700, t, mood: 'smug' }); }, region: [140, 520, 800, 500] }); tube(900, 840, t);
      brainy({ x: 560, y: 1120, s: 1.45, t, mood: 'worried', look: [1, -0.6], hands: { L: [380, 1180], R: [830, 860] } }); burst(540, 330, 220, pop(lt, 0.02), PAL.gold, -0.1); comic('NO MEMO?!', 540, 330, 96, clamp(lt / 0.3), '#FFFFFF'); }, { tr: 'cut' }); cue(nm, 'squeak'); }
  // 11 · TOTAL CHAOS: Brainy panics, then you crack up
  { const c = cut(9); shot(c, 'S11', (lt, d, t) => { quake(lt, 0, 34, d); B.controlRoom(t, { alarm: 1 }); speedLines(540, 900, 0.7, t, '255,120,120');
      for (let i = 0; i < 10; i++) { const ph = (lt * 1.5 + rnd(i)) % 1; B.paper(rnd(i + 2) * W, 300 + ph * 1100, 0.4, ph * 9 + i); }
      brainy({ x: 540, y: 1000, s: 1.5, t, mood: 'panic', squash: Math.sin(t * 30) * 0.3, hands: { L: [260, 700 + Math.sin(t * 25) * 60], R: [820, 700 - Math.sin(t * 25) * 60] }, hold: { R: (x, y) => B.mug(x, y - 30, 1.3, Math.sin(t * 20)) } });
      burst(540, 300, 250, pop(lt, 0.02), '#FF4A4A', 0.1); comic('TOTAL CHAOS!', 540, 300, 100, clamp(lt / 0.3), '#FFFFFF'); }, { tr: 'cut', punch: 0.25 });
    cue(c, 'alarm', { dur: 1.1, gain: 0.8 }); cue(c + 0.1, 'honk'); cue(c + 0.4, 'honk'); }
  // 12 · tickle robot study
  shot(cut(10), 'S12', (lt, d, t) => { P.fillAll(P.vgrad(0, H, [[0, '#EAF2F7'], [1, '#C9D9E6']])); ctx.fillStyle = 'rgba(30,42,68,0.06)'; for (let i = 0; i < 12; i++) ctx.fillRect(i * 100, 0, 4, H);
    robot(760, 1260, t, 1.15); YOU({ x: 340, t, mood: 'tired', look: [1, 0.3], hands: { L: [250, 1060], R: [470, 1030] } }); B.M(340, 1.5, () => joystick(470, 1080));
    tag('REAL STUDY · 1999', 540, 220, pop(lt, 0.05), PAL.navy, PAL.gold, 46); tag('YOU CONTROL IT', 540, 320, pop(lt, w('control', 10) - cut(10)), '#FFFFFF', PAL.navy, 40); }, { tr: 'whip', zoom: 0.05 });
  cue(cut(10) + 0.05, 'zip', { gain: 0.6 });
  // 13 · + tiny delay → suddenly it tickles
  { const sd = w('suddenly', 11); shot(cut(11), 'S13', (lt, d, t) => { const hit = lt > sd - cut(11); quake(lt, sd - cut(11), 28, 0.6); P.fillAll(P.vgrad(0, H, [[0, '#EAF2F7'], [1, '#C9D9E6']]));
      robot(760, 1260, t * (hit ? 4 : 1), 1.15); YOU({ x: 340, t, mood: hit ? 'joy' : 'calm', mouth: hit ? 'grin' : undefined, look: [1, 0.3], lean: hit ? Math.sin(t * 20) * 6 : 0, hands: { L: [250, 1060], R: [470, 1030] } }); B.M(340, 1.5, () => joystick(470, 1080));
      if (P.card(290, 160, 500, 170, pop(lt, 0.05))) { txt('+0.2 s DELAY', 540, 250, 64, '#E2574C'); }
      if (hit) { comic('HAHAHA!', 330, 470, 110, clamp((lt - (sd - cut(11))) / 0.3), PAL.gold, -0.1); shockLines(340, 650, 200, 1, '#E2574C'); } }, { tr: 'cut' });
    cue(w('delay', 11), 'tick'); cue(sd, 'boing'); cue(sd + 0.1, 'ohh', { gain: 0.9 }); }
  // 14 · Brainy hates surprises
  { const hs = w('hates', 12); shot(cut(12), 'S14', (lt, d, t) => { B.controlRoom(t, {}); brainy({ x: 540, y: 1100, s: 1.75, t, mood: 'angry', look: [0, 0], hands: { L: [640, 1180], R: [440, 1180] } });
      stamp('NO SURPRISES', 540, 560, seg(lt, hs - cut(12), hs - cut(12) + 0.2), 0.1, '#FF4A4A', 92); }, { tr: 'whip', punch: 0.2 }); cue(hs + 0.05, 'bonk'); }
  // 15 · comment question → loop to the hook
  shot(cut(13), 'S15', (lt, d, t) => { const loop = lt > d - 0.45; living(t);
    if (!loop) { FRIEND({ x: 800, t, s: 1.35, mood: 'happy', look: [-1, 0], hands: { L: [620, 880 + Math.sin(t * 30) * 10], R: [700, 820] } }); YOU({ x: 330, t, s: 1.35, mood: 'joy', mouth: 'grin' });
      if (P.card(90, 180, 900, 380, pop(lt, 0.05))) { txt("WHO'S THE MOST", 540, 280, 60, PAL.navy); txt('TICKLISH PERSON', 540, 360, 60, PAL.navy); txt('YOU KNOW? TAG THEM 👇', 540, 460, 54, PAL.coral); } }
    else { selfTickle(560, t, 'smug'); P.topScrim(0.4, 560); comic('TRY TICKLING', 540, 200, 110, 1, '#FFFFFF', -0.03); comic('YOURSELF', 540, 330, 130, 1, PAL.gold, 0.03); }
  }, { tr: 'whip', zoom: 0.03 });
  cue(cut(13) + 0.1, 'pop');
  return E.done();
}
