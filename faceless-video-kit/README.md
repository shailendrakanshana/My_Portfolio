# Faceless video kit · "Your Brain Is Weird"

Code-drawn 2D animation pipeline (canvas → headless Chrome → ffmpeg) with a local Kokoro voice and Whisper word-timed captions.

- `SERIES.md`: series guide (cast, voice, running gags, format rules). **Read first.**
- `PRO2D-STYLE.md`: house visual style (rig v2 cel shading, framing, sets, finish).
- `brain-weird/shared/`: engine: `core/` (lib, timing, captions, pro sets, rig2 humans, brainy cast + comedy FX, ep helpers), `tools/` (capture.mjs, mix.py), fonts.
- `brain-weird/e*/`: episodes (script.json + src/shots.js). `cast/`: cast test sheet.

Rebuild an episode: link `shared/core` → `<ep>/src/core`, `shared/tools` → `<ep>/tools`, `shared/fonts` → `<ep>/fonts`, copy `shared/index.html`,
run the yt-faceless-shorts skill's `voice.py` + `words.py` on the episode, then `render.sh <ep>`.
