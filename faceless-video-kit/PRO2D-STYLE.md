# PRO 2D — house style for all future Shorts & videos

Replaces the old flat stick-figure look. Everything is still drawn in code (canvas → headless Chrome → ffmpeg), free, local voice.
Start a new video: copy `template/` → write `script.json` → voice.py + words.py → write `src/shots.js` (see `example-shots-why-time.js`).

## 1. Characters (`src/core/rig.js` → `human({...})`)
- Real cartoon people: shaded body, clothes (tee / hoodie / shirt+tie / sweater / stripe), hands with thumbs, shoes, hair with shine.
- Ages: `kid` (big head), `teen`, `adult`, `old` (gray side hair, glasses, lean). Same person across ages = same hair colour + skin.
- Faces: eyes with iris + double highlight + lash line, blinking eyelids, expressive brows; moods `calm happy joy sad worried surprised tired smug wonder`.
- Always alive: auto-blink, idle breathing, hair/hoodie-string sway (pass `t`). Hands are placed by target points (IK).
- Soft contact shadow under every character. Light from TOP-LEFT, always.

## 2. Lighting & depth (`src/core/pro.js`)
- Every scene: gradient sky/wall + 2–4 depth layers. Far layers hazier (lighter colour) and blurred (`blur` arg), near layers sharp.
- `layer(depth, fn)` + shot `pan: [x0, x1]` / `panY` = parallax: background moves slower than foreground.
- Interiors: `room()` gives wall/floor gradients + window light shaft + floating dust. Furniture via `box()` (shaded faces + shadow).
- Glow on suns, lamps, screens, memory orbs.

## 3. Camera & transitions (`src/main.js`)
- Every shot: slow push (`zoom`), small punch-in on the cut (`punch`), optional pan.
- Transitions INTO a shot: `tr: 'whip'` (default; slide + motion blur), `'cut'` (rapid montages), `'flash'`.
- Match cuts: end a scene on the same composition the next one starts with (e.g. loop ending → opening frame).

## 4. Animation feel
- Everything that appears uses `pop()` (overshoot ease). Text headlines pop letter by letter (`headline()`).
- Montages on words: cut on each spoken word for lists ("wake, commute, work…").
- Nothing frozen: idle motion on characters, drifting clouds, dust, orbiting objects.

## 5. Finish (automatic, `GRADE` in pro.js)
- Soft-light colour tint, warm light leak, vignette, fine film grain on every frame. One grade per video.
- Keep it subtle: tint ≤ 0.08, grain ≈ 0.035, vignette ≈ 0.32 (stronger looks muddy).

## 6. Typography (`src/core/captions.js` + pro.js)
- Captions: 2–4 words, each word POPS in exactly when spoken; key word on a gold pill (dark text); others white with dark edge + shadow.
- Caption line at y ≈ 1580 (9:16). Characters stand at y ≈ 1380 so captions never cover them. Keep important art above y 1450.
- Hook headline on frame 1: big, outlined, with `topScrim()` behind it on bright skies.
- Graphics: `card()` glass panels with soft shadow, `tag()` pills, `pie()`, `counter()` for animated numbers, `memoryOrb()`.

## 7. Sound (`tools/mix.py`)
- Music: `"music": "dream"` (warm pad + music box + echo) for nostalgic/reflective; `"bed"` upbeat; `"tension"` mysteries.
- FX: whoosh on every whip (automatic in shots helper), `ding` on every big reveal/number, `chime` for magical/memory moments,
  `tick` for clocks/montage beats, `pop` on graphics, `riser` before the final question.

## 8. Story rules (from what worked)
- Hook in the first second (question headline + strongest image). 30–45 s for Shorts.
- A gag or reveal every 2–4 s; facts hidden inside visuals, never a lecture.
- Loop ending: the last frame returns to the first. Last line = a comment question.
- Check every fact; frame contested science as "scientists think" / "one study".

## 9. QA checklist (every video)
`node tools/capture.mjs check` → `sheet review/all.jpg 0.6 10` → read every frame:
hair covering the head, arms natural, no text over faces, captions never over characters, headline readable, no blank frames
after a whip, consistent light direction. Fix → re-sheet → render.

## v2 upgrade (rig2 + framing) — USE THIS FOR ALL FUTURE PRO 2D WORK
**Characters:** `import { human } from './core/rig2.js'` (not rig.js).
- Cel shading: outline, then base, then a shadow band (bottom-right), then a rim light (top-left). Light always comes from the top-left.
- Limbs are ONE smooth tapered outline per arm/leg (never overlapping circles).
- Head sits on the shoulders with a short neck. Heads are big: adult ≈ 0.24 h, kid ≈ 0.34 h.
- `shade()` returns hex, so colours can be re-shaded safely.

**Framing (most important):** never full-body tiny characters.
- Medium shot by default: the character fills 50–70% of the frame height.
- Feet at y ≈ 1900 (just off the bottom); head top ≈ 650–900.
- Use `M(anchorX, scale, fn)` to scale the character AND anything it touches (bike, desk, guitar, cake) together.
- `cast(base, scale)` auto-frames: adult 1.5, kid 1.75. Pass `raw:1` when inside `M()`, or `h` for custom close-ups.

**Sets:**
- Rooms are never bare. Use `P.furnish('living' | 'office' | 'bedroom' | 'party', t, {side})`. It adds wall art, shelves, couch, lamp and a plant at parallax depths.
- Put props on one side and the character on the other.
- Add `P.fgLeaves(side, y, t)` (a blurred foreground at depth 1.35) on outdoor shots for depth.
- Data visuals (pies, counters) need contrast against busy sets: use a dark pie or a tag pill for numbers.

**QA before render:** check the full-size frames for floating heads, limb seams, hands off props, and text overlapping set dressing.
