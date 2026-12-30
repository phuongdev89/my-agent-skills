# Draw a new character

Needs Python 3 with numpy, pillow and scipy.

1. `python painter/draw.py --options` lists all characters and every setting with examples.
2. Write `<film>/people.json`. Start from a character that is close, change what you need:
```json
{"my_baker": {"like": "clerk", "shirt": "#f4f0e6", "hat": "beanie", "hat_col": "#ffffff", "hair": "#b0502a", "seed": 41}}
```
3. `python painter/draw.py <film> <film>/people.json` draws both views with all faces into `<film>/cast/`. Allow one to two minutes per character.
4. Add the id to `"cast"` in film.json and check it: `node tools/studio.mjs sheet <film> look.jpg 1`.

Useful settings
- `bodyw` width 0.5 to 1.0, `bodyh` height 1.3 to 2.6, `headk` head size, `seed` changes the hand-drawn wobble.
- `shirt`, `coat` with `coat_kind`, `vest`, `apron`, `tie`, `sash`, `robe_x` crossed collar, `armor`, `plaid`, `stripes`.
- `hat` with `hat_col`, `hair` with `hairfn` (`short_sides`, `swept`, `parted`, `pigtails`, `curls`, `shaggy` or null).
- Colours are "#rrggbb". `null` removes a part.

Rules: change at least three things (shape, hair or hat, main colour), or it looks like a copy. Do not copy a character of another creator, a brand, or a real living person. All characters use the same six hand-drawn faces (`painter/faces/`): `smile talk mad shock panic dead`. To use your own faces, replace the PNG files in a copy of the painter folder with drawings of the same size on a transparent background.
