// CAST TEST · Your Brain Is Weird
import { ctx, W, H, TAU, clamp, lerp } from './core/lib.js';
import * as P from './core/pro.js';
import * as B from './core/brainy.js';
const { tag, txt, PAL } = P;
const RO = (o) => B.human({ ...B.YOU_BASE, ...o });
const ZARA = (o) => B.human({ age: 'adult', h: 780, hair: { style: 'ponytail', color: '#C8643B' }, top: { kind: 'stripe', color: '#8E6BB3', color2: '#F3E9FF' }, pants: '#2E3550', shoes: '#3FB8AF', skin: B.SKIN.light, eyeColor: '#3E7A5A', seed: 2, ...o });
const MOM = (o) => { const r = B.human({ age: 'adult', h: 800, hair: { style: 'bob', color: '#2E1F1A' }, top: { kind: 'sweater', color: '#3FB8AF' }, pants: '#5A3A5E', shoes: '#8A4B2A', skin: B.SKIN.tan, seed: 5, ...o }); B.earrings(r); return r; };
const NANI = (o) => B.human({ age: 'old', h: 720, hair: { style: 'bob', color: '#DCDCE2' }, top: { kind: 'sweater', color: '#E86A7A' }, pants: '#5A5F6E', shoes: '#6B4A35', glasses: true, skin: B.SKIN.tan, seed: 4, ...o });
const PINKY = (o) => { const r = B.human({ age: 'kid', h: 500, hair: { style: 'bob', color: '#2E1F1A' }, top: { kind: 'tee', color: '#FF7A9A' }, pants: '#5B7DB1', shoes: '#FFC94A', skin: B.SKIN.tan, seed: 9, ...o }); B.bow(r); return r; };
function nameCard(x, y, name, line, col, w = 300) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; ctx.beginPath(); ctx.roundRect(-w / 2, -46, w, line ? 110 : 76, 22); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-w / 2, -46, w, 12, [22, 22, 0, 0]); ctx.fill(); txt(name, 0, -4, 44, PAL.navy); if (line) txt(line, 0, 42, 24, '#6B7280', 800); ctx.restore(); }

export function buildShots() {
  return { cues: [], shots: [
    // A · group poster
    { id: 'POSTER', at: 0, zoom: 0, punch: 0, tr: 'cut', draw(lt, d, t) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 930); ctx.clip(); B.controlRoom(t, { screen: () => { P.furnish('living', t); }, region: [0, 300, 1080, 1100], monitor: [140, 250, 800, 300] }); ctx.restore();
      B.gutsy({ x: 220, y: 650, s: 0.62, t, mood: 'hungry', look: [0.6, 0] }); B.brainy({ x: 540, y: 640, s: 0.78, t, mood: 'proud', hands: { L: [400, 700], R: [700, 560] }, hold: { R: (x, y) => B.mug(x, y - 26, 0.9) } }); B.ticker({ x: 870, y: 650, s: 0.62, t, mood: 'panic', hands: { L: [730, 560], R: [1010, 560] } });
      ctx.save(); ctx.beginPath(); ctx.rect(0, 930, W, H); ctx.clip(); P.room({ wall: '#F3E3CF', floor: '#C99A6E', floorY: 1500, win: [700, 980, 260, 260], t }); P.layer(0.2, () => { P.wallFrame(110, 1000, 180, 210, '#F2B86B'); P.plant(990, 1560, 0.6, t); }); ctx.restore();
      ctx.fillStyle = '#1E2233'; ctx.fillRect(0, 924, W, 12);
      MOM({ x: 300, y: 1800, h: 720, t, mood: 'smug', look: [0.3, 0] }); NANI({ x: 870, y: 1800, h: 640, t, mood: 'smug', look: [-0.3, 0] });
      ZARA({ x: 700, y: 1895, h: 700, t, mood: 'happy', look: [-0.4, 0] }); RO({ x: 470, y: 1900, h: 740, t, mood: 'happy', look: [0.2, 0], blink: 0 }); PINKY({ x: 150, y: 1905, h: 430, t, mood: 'joy' });
      P.topScrim(0.55, 260); B.comic('MEET THE CAST', 540, 80, 84, 1, PAL.gold); txt('YOUR BRAIN IS WEIRD', 540, 165, 40, '#FFFFFF');
    } },
    // B · the inside team
    { id: 'INSIDE', at: 1.5, zoom: 0, punch: 0, tr: 'cut', draw(lt, d, t) {
      B.controlRoom(t, {}); tag('THE INSIDE TEAM', 540, 120, 1, PAL.gold, PAL.navy, 54);
      B.brainy({ x: 540, y: 520, s: 1.05, t, mood: 'smug', hands: { L: [340, 640], R: [760, 480] }, hold: { R: (x, y) => B.mug(x, y - 30, 1.1) } }); nameCard(540, 830, 'BRAINY', '"Working as intended."', '#F49AB4', 520);
      B.gutsy({ x: 270, y: 1200, s: 0.85, t, mood: 'hungry', look: [0.4, -0.2] }); nameCard(270, 1530, 'GUTSY', '"FEED ME."', '#F49A55', 420);
      B.ticker({ x: 810, y: 1210, s: 0.85, t, mood: 'panic', hands: { L: [640, 1080], R: [990, 1080] } }); nameCard(810, 1530, 'TICKER', '"WE\'RE GONNA DIE!"', '#E8475A', 420);
    } },
    // C · Ro's world
    { id: 'HUMANS', at: 3, zoom: 0, punch: 0, tr: 'cut', draw(lt, d, t) {
      P.furnish('living', t, { side: 1, win: null }); tag("RO'S WORLD", 540, 120, 1, PAL.gold, PAL.navy, 54);
      // top row: Ro (big, centre) — the star
      RO({ x: 540, y: 1000, h: 760, t, mood: 'smug', look: [0, 0], blink: 0 });
      nameCard(540, 1030, 'RO', '"Easy. I got this."', '#F2B134', 460);
      // bottom row: Pinky, Zara, Mom, Nani (bust shots)
      const row = [[140, PINKY, 'PINKY', '"But WHY?"', '#FF7A9A', 470, 'joy'], [410, ZARA, 'ZARA', 'knows the fact', '#8E6BB3', 620, 'happy'], [680, MOM, 'MOM', '"Drink water!"', '#3FB8AF', 640, 'smug'], [945, NANI, 'NANI', 'always wins', '#E86A7A', 580, 'smug']];
      for (const [x, fn, name, line, col, h, mood] of row) { ctx.save(); ctx.beginPath(); ctx.rect(x - 135, 1150, 270, 600); ctx.clip(); fn({ x, y: 1150 + h * 0.98 + 40, h, t, mood }); ctx.restore(); nameCard(x, 1790, name, line, col, 250); }
    } },
  ] };
}
