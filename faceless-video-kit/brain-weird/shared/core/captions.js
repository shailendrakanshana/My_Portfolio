// PRO 2D captions: 2-4 word chunks, each word POPS in on the exact moment it is spoken (overshoot), white Inter Black
// with a soft shadow + dark edge; the key word sits on a gold highlight pill. Script "caps" ("a *b | c d") override chunking.
import { ctx, W, clamp, lerp, seg, eob } from './lib.js';
import { T, lineWords } from './timing.js';
export const CAP = { y: 1580, size: 80, maxW: 960, hi: '#FFC94A', hiText: '#1E2233' };
let caps = [];
const STOP = new Set("a an the and or but so if of to in on at for with is are was were be it its it's that this as by from your you their they them we our i my me just do does did has have had not no than then there what which who".split(' '));
const NUMW = /^(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|sixty|eighty|ninety|hundred|thousand|million|percent|half|first|fifth)/i;
const bare = (w) => w.toLowerCase().replace(/[^a-z0-9']+/g, '');
function autoChunks(text) {
  const ws = text.split(/\s+/).filter(Boolean), out = []; let cur = [];
  ws.forEach((w, i) => { cur.push(w); const punct = /[,.;:?!]["')]*$/.test(w), next = ws[i + 1];
    if (punct && cur.length >= 2) { out.push(cur); cur = []; } else if ((cur.length >= 3 || cur.join(' ').length >= 16) && (!STOP.has(bare(w)) || punct) && next) { out.push(cur); cur = []; } });
  if (cur.length) out.push(cur);
  if (out.length > 1 && out[out.length - 1].length === 1 && out[out.length - 2].length <= 3) out[out.length - 2].push(...out.pop());
  return out.map((c) => { let k = c.findIndex((w) => NUMW.test(bare(w)) || /\d/.test(w)); if (k < 0) k = c.reduce((b, w, j) => { const sc = (x) => (STOP.has(bare(x)) ? -1 : bare(x).length); return sc(w) > sc(c[b]) ? j : b; }, 0); return c.map((w, j) => (j === k ? '*' + w : w)).join(' '); });
}
export function buildCaptions(script) {
  caps = [];
  script.lines.forEach((ln, i) => {
    const ws = lineWords(i); if (!ws.length) return;
    const chunks = (ln.caps ? ln.caps.split('|') : autoChunks(ln.text)).map((s) => s.trim()).filter(Boolean);
    let k = 0;
    chunks.forEach((c) => { const words = c.split(/\s+/).map((w) => { const tw = ws[Math.min(k++, ws.length - 1)]; return { txt: w.replace('*', ''), hi: w.startsWith('*'), s: tw.s }; }); caps.push({ line: i, s: words[0].s - 0.06, words }); });
  });
  caps.forEach((c, k) => { const n = caps[k + 1], le = T.lines[c.line].end; c.e = n ? (n.s - le > 0.6 && n.line !== c.line ? le + 0.3 : n.s) : T.dur; });
  return caps;
}
export const captionList = () => caps;
export function drawCaption(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  ctx.save(); ctx.font = `900 ${CAP.size}px Inter`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const sp = CAP.size * 0.28, ws = c.words.map((w) => ctx.measureText(w.txt).width), tw = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  const fit = Math.min(1, CAP.maxW / tw); ctx.translate(W / 2, CAP.y); ctx.scale(fit, fit);
  let x = -tw / 2;
  c.words.forEach((w, i) => {
    const p = clamp((t - w.s + 0.04) / 0.16), sc = p <= 0 ? 0 : eob(p), cx = x + ws[i] / 2;
    if (sc > 0) { ctx.save(); ctx.translate(cx, 0); ctx.scale(sc, sc); ctx.translate(-cx, 0);
      if (w.hi) { ctx.save(); ctx.rotate(-0.02); ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; ctx.beginPath(); ctx.roundRect(x - 18, -CAP.size * 0.62, ws[i] + 36, CAP.size * 1.24, 18); ctx.fillStyle = CAP.hi; ctx.fill(); ctx.restore(); ctx.fillStyle = CAP.hiText; ctx.fillText(w.txt, x, 4); }
      else { ctx.lineJoin = 'round'; ctx.lineWidth = CAP.size * 0.16; ctx.strokeStyle = 'rgba(20,18,40,0.85)'; ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; ctx.strokeText(w.txt, x, 4); ctx.shadowColor = 'transparent'; ctx.fillStyle = '#FFFFFF'; ctx.fillText(w.txt, x, 4); }
      ctx.restore(); }
    x += ws[i] + sp;
  });
  ctx.restore();
}
