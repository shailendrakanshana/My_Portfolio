"""Inside Out soundtrack: narration + soft procedural sound effects + a quiet music bed, all made here with numpy.
No samples, no AI audio, no downloads.

  python3 tools/mix.py [project=.]          → data/mix.wav (48 kHz stereo)

Reads data/cues.json (node tools/capture.mjs cues), data/narration.wav if it exists (voice.py or words.py --audio),
and script.json "music": "bed" (the procedural score, default) · "none" · "audio/your-track.mp3" (your own royalty-free
track, any format ffmpeg reads). The music ducks under the voice.

Sound rules (STYLE.md): every effect is soft and rounded, nothing above ~5 kHz, no ticks / hats / glitches / beeps.
Cue types: whoosh slide pop plop gulp boing bubbles sizzle sparkle thud slam tock zip alarm  (+ gain, dur)
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

P = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
SR = 48000
rng = np.random.default_rng(11)
cj = json.loads((P / 'data/cues.json').read_text())
script = json.loads((P / 'script.json').read_text())
DUR = float(cj['duration'])
N = int(DUR * SR) + SR // 10


def lp(x, f, o=2): b, a = signal.butter(o, min(f, SR / 2 - 100) / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, o=2): b, a = signal.butter(o, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def bp(x, f0, f1, o=2): b, a = signal.butter(o, [f0 / (SR / 2), f1 / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
def db(x): return 10 ** (x / 20)
def tt(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=None):
    """attack a seconds then exponential release over the rest"""
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    rest = n - na; e[na:] = np.exp(-np.linspace(0, r or 5, rest)) if rest > 0 else 1; return e
def sweep(f0, f1, d, shape='exp'):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d) if shape == 'exp' else f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def noise(d): return rng.standard_normal(int(d * SR))


# ---------- the effects ----------
def whoosh(d=0.38, **_):
    n = noise(d); lo, hi = lp(n, 500), lp(n, 2200)
    k = np.sin(np.pi * np.linspace(0, 1, len(n))); x = (lo * (1 - k) + hi * k) * k ** 1.5
    return x / (np.abs(x).max() + 1e-9) * 0.5
def slide(d=1.0, **_):
    n = lp(noise(d), 700); e = np.sin(np.pi * np.linspace(0, 1, len(n))) ** 2
    return n / (np.abs(n).max() + 1e-9) * e * 0.35 + sweep(260, 120, d) * e * 0.08
def pop(**_): x = sweep(560, 240, 0.11) * env(int(0.11 * SR), 0.002, 6); return lp(x, 3000) * 0.7
def plop(**_): x = sweep(700, 180, 0.14) * env(int(0.14 * SR), 0.002, 5); return lp(x, 2500) * 0.6
def gulp(**_):
    a = sweep(320, 140, 0.16) * env(int(0.16 * SR), 0.01, 4); b = sweep(240, 90, 0.2) * env(int(0.2 * SR), 0.01, 4)
    x = np.concatenate([a, np.zeros(int(0.04 * SR)), b]); return lp(x, 1800) * 0.8
def boing(**_):
    d = 0.42; t = tt(d); f = 200 * (1 + 0.6 * t / d) * (1 + 0.08 * np.sin(2 * np.pi * 18 * t))
    return lp(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.004, 4), 2000) * 0.55
def bubbles(d=2.0, **_):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * 7)):
        st = rng.integers(0, max(1, len(x) - int(0.08 * SR))); f = rng.uniform(380, 900); b = sweep(f, f * 1.6, 0.06) * env(int(0.06 * SR), 0.003, 5)
        x[st:st + len(b)] += b * rng.uniform(0.2, 0.5)
    return lp(x, 2500) * 0.5
def sizzle(d=1.0, **_):
    n = bp(noise(d), 1800, 4500); crack = (rng.random(len(n)) < 0.002).astype(float); crack = lp(crack, 300) * 40
    e = np.minimum(1, np.linspace(0, 6, len(n))) * np.linspace(1, 0.2, len(n)); return n * (0.4 + crack) * e * 0.12
def sparkle(d=1.2, **_):
    notes = [784, 880, 1047, 1175, 1319, 1568]; x = np.zeros(int(d * SR) + SR // 2)
    for k, f in enumerate(notes):
        st = int(k * d / len(notes) * SR); n = int(0.4 * SR); t = tt(0.4)
        x[st:st + n] += (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(n, 0.004, 6) * 0.22
    return lp(x, 4500)
def thud(**_):
    d = 0.35; t = tt(d); x = np.sin(2 * np.pi * (70 + 40 * np.exp(-t * 30)) * t) * env(len(t), 0.002, 7)
    return x * 0.9 + lp(noise(d), 220) * env(len(t), 0.001, 12) * 0.3
def slam(**_):
    d = 0.5; t = tt(d); x = np.sin(2 * np.pi * (60 + 60 * np.exp(-t * 25)) * t) * env(len(t), 0.002, 6)
    return np.tanh(1.6 * (x + lp(noise(d), 1200) * env(len(t), 0.001, 10) * 0.6)) * 0.9
def tock(**_): d = 0.09; t = tt(d); return (np.sin(2 * np.pi * 420 * t) + 0.3 * np.sin(2 * np.pi * 840 * t)) * env(len(t), 0.001, 9) * 0.35
def zip_(**_):
    d = 0.32; n = bp(noise(d), 400, 3000); k = np.linspace(0, 1, len(n))
    return (n / (np.abs(n).max() + 1e-9) * 0.35 + sweep(300, 1100, d) * 0.12) * np.sin(np.pi * k) ** 1.2
def alarm(d=2.0, **_):
    x = np.zeros(int(d * SR)); one = np.sin(2 * np.pi * 150 * tt(0.22)) * env(int(0.22 * SR), 0.02, 5)
    for st in np.arange(0, d - 0.25, 0.5): i = int(st * SR); x[i:i + len(one)] += one
    return lp(x, 900) * 0.55

def inhale(d=1.0, **_):
    n = bp(noise(d), 300, 2600); k = np.linspace(0, 1, len(n)); e = np.sin(np.pi * np.minimum(1, k * 1.15)) ** 1.5 * (0.6 + 0.4 * k)
    return n / (np.abs(n).max() + 1e-9) * e * 0.5
def heartbeat(**_):
    one = lambda d, f: np.sin(2 * np.pi * f * tt(d)) * env(int(d * SR), 0.004, 7)
    x = np.concatenate([one(0.16, 58), np.zeros(int(0.09 * SR)), one(0.2, 52) * 0.75]); return lp(x, 300) * 1.0

FX = dict(inhale=inhale, heartbeat=heartbeat, whoosh=whoosh, slide=slide, pop=pop, plop=plop, gulp=gulp, boing=boing, bubbles=bubbles, sizzle=sizzle,
          sparkle=sparkle, thud=thud, slam=slam, tock=tock, zip=zip_, alarm=alarm)
LEVEL = dict(inhale=-15, heartbeat=-8, whoosh=-17, slide=-19, pop=-14, plop=-15, gulp=-11, boing=-15, bubbles=-21, sizzle=-18, sparkle=-17,
             thud=-11, slam=-9, tock=-18, zip=-14, alarm=-17)


# ---------- the music bed: soft pad + plucked arpeggio, 100 BPM, I–vi–IV–V ----------
def music_bed():
    bpm = 100; beat = 60 / bpm; bar = beat * 4
    chords = [[261.6, 329.6, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 246.9, 293.7]]
    x = np.zeros(N)
    nb = int(np.ceil(DUR / bar)) + 1
    for b in range(nb):
        ch = chords[b % 4]; st = int(b * bar * SR); n = int(bar * SR)
        if st >= N: break
        t = tt(bar); e = np.minimum(1, t / 0.4) * np.minimum(1, (bar - t) / 0.4)
        pad = sum(np.sin(2 * np.pi * f / 2 * t) + 0.25 * np.sin(2 * np.pi * f * t) for f in ch) * e * 0.10
        x[st:st + n] += pad[:max(0, min(n, N - st))]
        for k in range(8):                                                       # eighth-note pluck arpeggio
            f = ch[[0, 1, 2, 1, 2, 0, 1, 2][k]] * (2 if k % 4 == 2 else 1); ps = st + int(k * beat / 2 * SR); pn = int(0.5 * SR)
            if ps + pn >= N: continue
            pt = tt(0.5); pl = (np.sin(2 * np.pi * f * pt) + 0.35 * np.sin(4 * np.pi * f * pt)) * env(pn, 0.003, 7) * 0.12
            x[ps:ps + pn] += pl
    x = lp(x, 3200)
    fade = np.ones(N); fo = int(1.2 * SR); fade[-fo:] = np.linspace(1, 0, fo)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_tension():
    """low drone + slow minor pulse, for mysterious / tense explainers (script.json "music": "tension")"""
    t = np.arange(N) / SR; x = np.zeros(N)
    for f, g in [(55, 0.5), (82.4, 0.3), (110, 0.2), (130.8, 0.12)]: x += np.sin(2 * np.pi * f * t + np.sin(t * 0.3) * 0.5) * g
    x *= 0.55 + 0.45 * np.sin(2 * np.pi * t / 8) ** 2
    beat = 60 / 84; ping = lambda f: (np.sin(2 * np.pi * f * tt(1.2)) + 0.3 * np.sin(4 * np.pi * f * tt(1.2))) * env(int(1.2 * SR), 0.01, 5)
    seq = [220.0, 261.6, 196.0, 174.6]
    for k in range(int(DUR / (beat * 2))):
        i = int(k * beat * 2 * SR); pg = ping(seq[(k // 2) % 4]) * 0.35
        if i + len(pg) < N: x[i:i + len(pg)] += pg
    x = lp(x, 2200); fade = np.ones(N); fo = int(1.5 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(0.8 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return x / (np.abs(x).max() + 1e-9) * fade

def load_audio(f):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(out, dtype=np.float32).reshape(-1, 2).astype(np.float64); return a

# ---------- Pro 2D additions: soft bell ding, chime, riser, clock tick ----------
def bell(f, d, decay=5.0):
    t = tt(d); return (np.sin(2*np.pi*f*t) + 0.45*np.sin(2*np.pi*f*2.01*t) + 0.2*np.sin(2*np.pi*f*3.02*t)) * env(len(t), 0.002, decay)
def ding(**_): return lp(bell(1318.5, 1.2, 6) + 0.6 * bell(1975.5, 1.2, 7), 5000) * 0.6
def chime(d=1.4, **_):
    x = np.zeros(int(d * SR))
    for k, f in enumerate([1046.5, 1318.5, 1568.0, 2093.0]): i = int(k * 0.07 * SR); b = bell(f, d - k * 0.07, 6) * 0.4; x[i:i + len(b)] += b[:len(x) - i]
    return lp(x, 5000)
def riser(d=1.2, **_):
    n = bp(noise(d), 400, 4000); k = np.linspace(0, 1, len(n)); return n / (np.abs(n).max() + 1e-9) * k ** 2 * 0.4 + sweep(200, 800, d) * k ** 2 * 0.08
def tick(**_): d = 0.06; t = tt(d); return lp(np.sin(2*np.pi*1600*t) * env(len(t), 0.001, 14), 3500) * 0.4
FX.update(ding=ding, chime=chime, riser=riser, tick=tick); LEVEL.update(ding=-13, chime=-15, riser=-18, tick=-22)

def music_dream():
    """nostalgic: warm pad + music-box arpeggio + soft echo, 76 BPM, I-V-vi-IV in D"""
    bpm = 76; beat = 60 / bpm; bar = beat * 4
    chords = [[293.7, 370.0, 440.0], [220.0, 277.2, 329.6], [246.9, 293.7, 370.0], [196.0, 246.9, 293.7]]
    x = np.zeros(N); nb = int(np.ceil(DUR / bar)) + 1
    for b in range(nb):
        ch = chords[b % 4]; st = int(b * bar * SR); n = int(bar * SR)
        if st >= N: break
        t = tt(bar); e = np.minimum(1, t / 0.8) * np.minimum(1, (bar - t) / 0.8)
        pad = sum(np.sin(2*np.pi*f/2*t + 0.3*np.sin(2*np.pi*0.2*t)) + 0.2*np.sin(2*np.pi*f*t) for f in ch) * e * 0.09
        x[st:st + n] += pad[:max(0, min(n, N - st))]
        for k in range(8):
            f = ch[[0, 2, 1, 2, 0, 2, 1, 2][k]] * 2 * (2 if k == 6 else 1); ps = st + int(k * beat / 2 * SR); pn = int(1.0 * SR)
            if ps + pn >= N: continue
            x[ps:ps + pn] += bell(f, 1.0, 5) * 0.07
    dl = int(beat * 0.75 * SR); y = x.copy(); y[dl:] += 0.35 * x[:-dl]; y[2*dl:] += 0.15 * x[:-2*dl]
    y = lp(y, 4200); fade = np.ones(N); fo = int(1.2 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(0.4 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return y / (np.abs(y).max() + 1e-9) * fade


# ---------- comedy kit (Brain Is Weird series) ----------
def scratch(**_):
    d = 0.42; t = tt(d); f = 900 + 700 * np.sin(2 * np.pi * 7 * t) * np.exp(-t * 3)
    x = bp(noise(d), 300, 3500) * (0.6 + 0.4 * np.sin(np.cumsum(2 * np.pi * f / SR)))
    return x * env(len(t), 0.002, 4)
def bonk(**_):
    d = 0.25; t = tt(d); x = (np.sin(2 * np.pi * 180 * t * (1 - t)) + 0.6 * np.sin(2 * np.pi * 523 * t) * np.exp(-t * 30))
    return lp(x * env(len(t), 0.001, 10), 3000)
def squeak(**_):
    d = 0.16; x = sweep(900, 1700, d) * env(int(d * SR), 0.005, 4); return lp(x, 4000) * 0.8
def wahwah(**_):
    out = []
    for i, (f, d) in enumerate([(311, 0.32), (293.7, 0.32), (277.2, 0.32), (261.6, 0.9)]):
        t = tt(d); vib = 1 + (0.012 * np.sin(2 * np.pi * 6 * t) if i == 3 else 0)
        ph = np.cumsum(2 * np.pi * f * vib / SR); x = signal.sawtooth(ph) * 0.5 + np.sin(ph)
        e = np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.06) * (0.6 + 0.4 * np.minimum(1, t / 0.15)); out.append(lp(x * e, 1800))
    return np.concatenate(out)
def honk(**_):
    d = 0.3; t = tt(d); ph = 2 * np.pi * 260 * t; return lp(signal.square(ph) * 0.4 + signal.sawtooth(ph * 1.5) * 0.3, 2200) * env(len(t), 0.005, 5)
def ohh(**_):
    d = 1.2; t = tt(d); x = np.zeros(len(t))
    for k in range(9): f = rng.uniform(140, 300); x += np.sin(2 * np.pi * f * t * (1 - 0.08 * t) + rng.uniform(0, 6)) * rng.uniform(0.5, 1)
    return lp(x * np.minimum(1, t / 0.15) * np.exp(-t * 1.4) + bp(noise(d), 300, 900) * 0.2 * np.exp(-t * 2), 1500)
def snore(d=1.4, **_):
    t = tt(d); return lp(bp(noise(d), 80, 400) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.8 * t)) ** 2 * 2, 600)
def beepbeep(d=1.5, **_):
    t = tt(d); g = ((t * 4) % 1 < 0.45).astype(float); return lp(signal.square(2 * np.pi * 1046 * t) * g * 0.5, 4000)
FX.update(scratch=scratch, bonk=bonk, squeak=squeak, wahwah=wahwah, honk=honk, ohh=ohh, snore=snore, beepbeep=beepbeep)
LEVEL.update(scratch=-12, bonk=-12, squeak=-16, wahwah=-15, honk=-15, ohh=-18, snore=-18, beepbeep=-20)

def music_bouncy():
    """comedy: staccato bass + pizzicato off-beats + light shaker, 118 BPM, C–A7–Dm–G7"""
    bpm = 118; beat = 60 / bpm; bar = beat * 4
    chords = [[261.6, 329.6, 392.0], [220.0, 277.2, 392.0], [293.7, 349.2, 440.0], [196.0, 246.9, 349.2]]
    roots = [130.8, 110.0, 146.8, 98.0]; x = np.zeros(N); nb = int(np.ceil(DUR / bar)) + 1
    def note(f, d, dec, g, kind='pluck'):
        t = tt(d); ph = 2 * np.pi * f * t
        y = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) if kind == 'bass' else (np.sin(ph) + 0.3 * np.sin(2 * ph) + 0.15 * np.sin(4 * ph))
        return y * env(len(t), 0.003, dec) * g
    for b in range(nb):
        st = int(b * bar * SR)
        if st >= N: break
        ch, r = chords[b % 4], roots[b % 4]
        for k in range(4):
            ps = st + int(k * beat * SR)
            bn = note(r if k % 2 == 0 else r * 1.5, 0.22, 9, 0.5, 'bass')
            if ps + len(bn) < N: x[ps:ps + len(bn)] += bn
            qs = st + int((k + 0.5) * beat * SR)
            for f in ch:
                pn = note(f * 2, 0.18, 14, 0.12)
                if qs + len(pn) < N: x[qs:qs + len(pn)] += pn
            hs = st + int((k + 0.75) * beat * SR); sh = hp(noise(0.05), 3000) * env(int(0.05 * SR), 0.001, 20) * 0.08
            if hs + len(sh) < N: x[hs:hs + len(sh)] += sh
        mel = [ch[2] * 2, ch[1] * 2, ch[2] * 2, ch[0] * 4] if b % 2 == 0 else [ch[0] * 2, ch[1] * 2, ch[2] * 2, ch[1] * 2]
        for k, f in enumerate(mel):
            ps = st + int(k * beat * SR); bl = bell(f, 0.5, 9) * 0.06
            if ps + len(bl) < N: x[ps:ps + len(bl)] += bl
    x = lp(x, 4500); fade = np.ones(N); fo = int(0.8 * SR); fade[-fo:] = np.linspace(1, 0, fo)
    return x / (np.abs(x).max() + 1e-9) * fade

mix = np.zeros((N, 2))
# voice
vf = P / 'data/narration.wav'
voice = None
if vf.exists():
    v = load_audio(vf)[:N]; voice = np.zeros((N, 2)); voice[:len(v)] = v
    rms = np.sqrt(np.mean(voice ** 2) + 1e-12); voice *= db(-19) / rms
    mix += voice
# music
mus = script.get('music', 'bed')
if mus and mus != 'none':
    m = music_bed() if mus == 'bed' else music_tension() if mus == 'tension' else music_dream() if mus == 'dream' else music_bouncy() if mus == 'bouncy' else None
    if m is None:
        a = load_audio(P / mus)[:N]; m = np.zeros(N); m[:len(a)] = a.mean(1); m /= np.abs(m).max() + 1e-9
    m = np.stack([m, m], 1) * db(-24 if voice is not None else -20)
    if voice is not None:                                                        # duck under the voice
        lev = np.abs(voice.mean(1)); lev = signal.lfilter([1 - 0.9995], [1, -0.9995], lev); lev /= lev.max() + 1e-9
        m *= (1 - 0.55 * np.clip(lev * 3, 0, 1))[:, None]
    for c in cj['cues']:                                                         # 'mute': music drops out (comic beat before a punchline)
        if c['type'] != 'mute': continue
        a, b = int(c['t'] * SR), int((c['t'] + c.get('dur', 0.6)) * SR); g = np.ones(N); g[a:b] = 0.0
        g = signal.lfilter([1 - 0.995], [1, -0.995], g); m *= g[:, None]
    mix += m
# effects
for c in cj['cues']:
    fn = FX.get(c['type'])
    if c['type'] == 'mute': continue
    if not fn: print('unknown cue type, skipped:', c['type']); continue
    x = fn(**({'d': c['dur']} if c.get('dur') else {}))
    x = lp(x, 5000) * db(LEVEL[c['type']]) * c.get('gain', 1.0) / (np.abs(x).max() + 1e-9) * 0.9
    i = int(c['t'] * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0: pan = c.get('pan', 0.0); mix[i:i + n, 0] += x[:n] * (1 - max(0, pan)); mix[i:i + n, 1] += x[:n] * (1 + min(0, pan))
# master: gentle soft-clip, peak -1 dBFS
mix = np.tanh(mix * 1.2) / 1.2
mix *= db(-1) / (np.abs(mix).max() + 1e-9)
wavfile.write(P / 'data/mix.wav', SR, (mix * 32767).astype(np.int16))
print(f"data/mix.wav: {DUR:.2f} s · voice: {'yes' if voice is not None else 'NO (captions-only)'} · music: {mus} · {len(cj['cues'])} cues")
