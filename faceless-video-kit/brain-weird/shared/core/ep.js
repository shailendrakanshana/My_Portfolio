// episode helpers: shot list + cue list builders shared by every "Your Brain Is Weird" episode
import { L, Le, Wd } from './timing.js';
export function episode() {
  const S = [], CUES = [];
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const w = (word, line, d = -0.05) => Wd(word, line) + d;
  const shot = (at, id, draw, o = {}) => { S.push({ id, at, draw, zoom: 0.06, punch: 0.1, ...o }); const tr = o.tr || 'whip'; if (at > 0 && tr === 'whip') cue(at - 0.1, 'whoosh', { gain: 0.5 }); if (at > 0 && tr === 'cut' && !o.silent) cue(at, 'pop', { gain: 0.35 }); return at; };
  return { S, CUES, cue, cut, w, shot, L, Le, Wd, done: () => ({ shots: S, cues: CUES }) };
}
