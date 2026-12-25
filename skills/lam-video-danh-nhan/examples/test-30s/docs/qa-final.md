# QA — Lincoln test-30s editable

- Duration 30.274s, 1920x1080, 24fps, 81 words, en-GB-RyanNeural +3%
- Modes: story_action 13.67s (45.1%), dialogue_scene 7.13s (23.5%), multi_node_board 9.48s (31.3%)
- Loudness preview: -14.04 LUFS integrated, TP -1.44 dBTP; BGM RMS -20 dB under voice
- Displacement: s01 cx 280->1420 (1140px), s02 zoom 1.00->1.16 + writing hand, s03 700->752 / 1220->1168 + handshake, s04 cx 240->640 (400px)
- Poses: walk+book, sit_write+quill, listen/argue/handshake, walk/point
- Pixel diff (mean abs, 480x270): s01 3.21, s02 1.92, s03 0.39 (char-region 0.71), s04 0.51 (char-region 2.32); near-static<0.5: s01 0%, s02 4.9%, s03 78% whole-frame (characters ~15% of frame, gestures continuous), s04 53%
- graphic_over_face = 0 by declared face/node boxes (s04 face swept across walk range)
- Character alpha: s03/s04 VP9 alpha_mode=1, alpha 0..255, transparent 81.5%/90.1%
- HyperFrames: lint 0 errors/0 warnings; runtime browser blocked by env permissions (see qa-final.json)
- ASR: NOT CHECKED (install failed, /tmp full); edge-tts word boundaries in docs/words.json
- Rebuild: --check PASS; --shot s04 PASS on temporary copy
