// PRO 2D boot + frame. Shot = { id, at, draw(lt, d, t), pan: [x0, x1] (parallax camera), panY, zoom (slow push), punch,
// tr: 'whip' | 'cut' | 'flash' (transition INTO this shot) }. Every frame ends with finish() (grade, leaks, vignette, grain).
import { W, H, setCtx, ctx, clamp, lerp, eo, eio } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/captions.js';
import { CAM, finish } from './core/pro.js';
import { buildShots } from './shots.js';

const cv = document.getElementById('cv');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });
const FPS = 30, WHIP = 0.16;

function drawShot(i, t, dx = 0, blur = 0) {
  const S = OP._shots, sh = S[i], end = i < S.length - 1 ? S[i + 1].at : T.dur, d = end - sh.at, lt = t - sh.at, u = clamp(lt / d);
  const pan = sh.pan || [0, 0], panY = sh.panY || [0, 0]; CAM.x = lerp(pan[0], pan[1], eio(u)); CAM.y = lerp(panY[0], panY[1], eio(u));
  const punch = 1 + (sh.punch ?? 0.05) * (1 - eo(clamp(lt / 0.3))), drift = 1 + (sh.zoom ?? 0.05) * eio(u), [cx, cy] = sh.cam || [W / 2, H * 0.45];
  ctx.save(); ctx.translate(dx, 0); if (blur) ctx.filter = `blur(${blur}px)`;
  ctx.translate(cx, cy); ctx.scale(punch * drift, punch * drift); ctx.translate(-cx, -cy);
  sh.draw(lt, d, t); ctx.restore();
}
function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const S = OP._shots; let i = S.length - 1; while (i > 0 && S[i].at > t) i--;
  const next = S[i + 1], sinceIn = t - S[i].at, toNext = next ? next.at - t : 99;
  if (i > 0 && (S[i].tr || 'whip') === 'whip' && sinceIn < WHIP) { const p = eo(sinceIn / WHIP); drawShot(i, t, (1 - p) * W * 0.55, Math.round((1 - p) * 26)); }
  else if (next && (next.tr || 'whip') === 'whip' && toNext < WHIP) { const p = eio(1 - toNext / WHIP); drawShot(i, t, -p * W * 0.55, Math.round(p * 26)); }
  else drawShot(i, t);
  if (i > 0 && S[i].tr === 'flash' && sinceIn < 0.25) { ctx.fillStyle = `rgba(255,250,235,${1 - sinceIn / 0.25})`; ctx.fillRect(0, 0, W, H); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'none'; ctx.globalAlpha = 1;
  finish(t, Math.round(t * FPS));
  if (!OP.script || !OP.script.noCaptions) drawCaption(t);
  if (OP.script && OP.script.fadeOut) { const f = clamp((T.dur - t) / 0.5); if (f < 1) { ctx.fillStyle = `rgba(0,0,0,${1 - f})`; ctx.fillRect(0, 0, W, H); } }
}

(async () => {
  try {
    await Promise.all([document.fonts.load('900 100px Inter'), document.fonts.load('800 100px Inter')]);
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadTiming(); buildCaptions(script);
    const { shots, cues } = buildShots(); shots.sort((a, b) => a.at - b.at);
    OP._shots = shots; OP.script = script; OP.duration = () => T.dur; OP.draw = draw;
    OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => shots.map((s, i) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3), note: s.note || '' }));
    OP.captions = () => captionList().map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.words.map((w) => (w.hi ? '*' : '') + w.txt).join(' ') }));
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.ready = true;
    const q = new URLSearchParams(location.search); if (!q.has('capture') && q.has('t')) draw(+q.get('t'));
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
