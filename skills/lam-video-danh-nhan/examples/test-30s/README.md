# Lincoln test-30s — Editable Bundle (Visual Wikipedia v2.5)

30.27s sample: story_action 45.1% / dialogue_scene 23.5% / multi_node_board 31.3%.
Preview: `exports/test-30s-preview.mp4` · Contact sheet: `contact-sheet-1fps.jpg`

## Rebuild (Python + ffmpeg only, any working directory)
    python rebuild.py --check
    python rebuild.py --shot s04
    python rebuild.py --all

Replace an image in `archival/` (keep the filename) or edit `overlays/*.txt`,
then rebuild only that shot. All paths are relative.

## Layers
- `shots/s01_base.mp4`, `s02_base.mp4` — story_action (walk / seated writing)
- `shots/s03_bg.mp4` + `s03_character.webm` (VP9 alpha, bbox in project.json) + portrait-card nodes
- `shots/s04_bg.mp4` + `s04_character.webm` (VP9 alpha) + independent board nodes
- `archival/` real portrait/Douglass/map-1863/memorial/Emancipation doc + rights sidecars (sha256 verified)
- `audio/voice/seg-*.wav`, `audio/voice.wav`, `bgm.wav` (-20 dB under voice), `sfx.wav`; mix loudnorm -14 LUFS in rebuild
- `captions.srt` from edge-tts word boundaries (`docs/words.json`)
- HyperFrames at bundle ROOT: `index.html`, `hyperframes.json`, `scenes/s01..s04.html` (no `../` paths)
- `interchange/timeline.otio`, `timeline.fcpxml` (relative paths)
- `docs/` script, voice text, voice manifest, QA report
