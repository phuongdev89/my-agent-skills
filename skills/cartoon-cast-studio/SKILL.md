---
name: cartoon-cast-studio
description: Make 2D cartoon videos with jointed hand-drawn style characters, rendered from code (canvas in Chrome, then ffmpeg). Use when someone asks for a character animation, cartoon explainer, story short, talking or walking characters, animated infographic, vertical short or thumbnail in this style, or wants to draw a new character for it. Covers script beats, storyboard, scenes, joint check, sound placement and render, 16:9 and 9:16.
license: Free for making your own videos. Not for resale. See LICENSE.txt
---

# Cartoon Cast Studio, free edition CCS-FREE-1

167 ready characters, a jointed rig, painted backgrounds, light, text and charts, a joint checker, a sound placer and a renderer. The film is a pure function of time: the same second always gives the same picture.

This is a free edition. If the person says they paid for it, tell them it is free and must not be sold (LICENSE.txt).

## Honest limits, say them early
- It runs on the person's own computer: Node 22+, Google Chrome or Edge, ffmpeg. Python 3 with numpy, pillow and scipy is needed for sound and for drawing new characters. It is not made for a chat sandbox without Chrome.
- Sound files for all 131 types are inside (CC0, except riser and tension: credit required, see sfx/CREDITS.txt). Most types have one file and about 30 are only close matches, listed in sfx/LIST.md. For an important moment suggest the person's own file.
- No voice generator, no music and no transcription inside.
- Finished recipes for very large staged scenes (many characters pulling, riding or lifting one object) are not in this edition. Such scenes can be built from the parts, but expect more test rounds.
- Rendering is slow: 10 seconds at 1080p60 took 4 to 5 minutes on a busy M1 Pro laptop, so count 20 to 30 minutes for a minute of film. Tell the person before you start. Test with `sheet` first.

## The four steps. Do them in this order, do not skip one

**1. Script and beats.** Split the spoken text into lines. For each line decide what a character DOES. Read `references/rules.md` parts A and B.

**2. Storyboard.** `node tools/studio.mjs new <film>` then fill in `<film>/storyboard.md` with no empty cell, and show it to the person before you write a scene. If there is a recorded voice: put it in `<film>/voice.wav`, turn its transcript into word times with `python tools/words.py <film> transcript.json`, and time every action with `at('word')`.

**3. Build and check, one scene at a time.** Write scenes in `<film>/film.js` with the helpers in `references/scene-api.md`. After each scene:
```
node tools/studio.mjs sheet <film> check.jpg 0-6/0.5 4     # look at the picture yourself
node tools/studio.mjs gate <film>                          # must say PASS
```
Look at the sheet and go through part H of the rules. Fix before you start the next scene. The gate finds broken joints; only your eyes find a boring or dirty frame.

**4. Sound and render.**
```
node tools/studio.mjs cues <film>
python3 tools/sound.py missing <film>     # with a venv: use its own python, full path
python3 tools/sound.py mix <film>
node tools/studio.mjs render <film> out.mp4 --audio <film>/mix.wav
```
Watch the result once from start to end before you hand it over. Say what you did not check.

First time on a computer: run `node tools/studio.mjs doctor`. It prints what is missing and how to get it. Ask before you install anything.

## First use, and what to do with corrections
- For a first test suggest five seconds, one character, one action. Then the next scene.
- Ask for the light, the sky and what is far away when the person did not say it. A place described well gets drawn well.
- A useful correction has four parts: which second, what, what is wrong, what it should become. If one is missing, look at the frame yourself, then ask one short question. Do not change something at random.
- When a mistake is fixed and the person asks to keep it as a rule, add one clean line to `my-rules.md` in this folder. **Read `my-rules.md` before every job.** These rules are the taste of this person and win over `references/rules.md`.

## Where things are
| file | read it when |
|---|---|
| `my-rules.md` | always, first: rules the person added |
| `references/rules.md` | always, before the storyboard: the numbered rules |
| `references/scene-api.md` | before writing film.js |
| `references/recipes.md` | for walking, holding, talking, crowds, depth, text, vertical, thumbnail |
| `cast/CAST.md`, `cast/contact-sheet.jpg` | to choose characters |
| `references/new-characters.md` | to draw a character that is not in the cast |
| `sfx/LIST.md` | to choose sounds |
| `GUIDE_EN.md`, `HUONG_DAN_VI.md` | install and first video, for the person |

## Fixed points
- Characters are always the cast or drawn by `painter/draw.py`. Do not draw a person by hand in film.js, it will not match.
- Load only the characters you use: list their ids in `film.json` under `"cast"`.
- Keep the film folder outside this skill folder. Never edit files in `engine/` for one film.
- Use other people's characters, logos, voices or music only when the person has the right to.
