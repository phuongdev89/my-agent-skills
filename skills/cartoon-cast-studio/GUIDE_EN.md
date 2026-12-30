# Cartoon Cast Studio: install and first video

Free edition CCS-FREE-1. **Not for resale.** If you paid for this file, you were tricked: ask for your money back.

## What is inside
- 167 characters, each with 2 views (three-quarter and side) and 6 hand-drawn faces
- jointed arms and legs, backgrounds (streets, grass, trees, mountains, clouds), light, text, lists and charts
- a joint checker: finds arms bent the wrong way, feet in the ground, hands that slip off a prop
- the painter, to make new characters
- 134 rules for story, movement, camera, light, text and sound
- 131 types of sound effects, with files and the rule for each

## Honest notes before you start
- **Sound files are included for all 131 types:** 211 files. Most are free Freesound recordings (CC0, no credit needed). Only the 32 risers and tension sounds by PlayOnLoop need a credit line. Most types have one file and about 30 are close matches, so add your own files for important moments: put them in `sfx/<name>/` in your film folder.
- No voice, no music and no transcription inside.
- The recipes for the big staged scenes of the demo film are not in this edition.
- Your first video will not be perfect. Plan a few rounds with Claude.

## What you need
| | |
|---|---|
| Computer | Mac, tested on an M1 Pro. Windows and Linux: written to work, not tested |
| Memory | 16 GB recommended |
| Disk | about 100 MB for the package, 1 to 5 GB free while rendering |
| Claude Code | on your own computer. A web chat has no Chrome to render with |
| Node | 22 or newer, nodejs.org |
| Chrome | Google Chrome or Microsoft Edge |
| ffmpeg | Mac: `brew install ffmpeg`. Windows: `winget install ffmpeg` |
| Python 3 | only for sound and new characters: `python3 -m pip install numpy pillow scipy` |

## Install
1. Unzip. You get the folder `cartoon-cast-studio`.
2. Copy the whole folder into the skills folder of Claude Code:
   - Mac, Linux: `~/.claude/skills/`
   - Windows: `C:\Users\<you>\.claude\skills\`
3. Restart Claude Code.
4. Tell Claude: **"Use the cartoon-cast-studio skill and run doctor to see what my computer is missing."**

## First video
1. Make an empty folder and open Claude Code in it.
2. Paste this:

> Use the cartoon-cast-studio skill to make a 5 second landscape shot: a king walks in with a pile of books taller than himself, trips, and all the books fall. Late afternoon, sun from the right, an old town far away. Show me the storyboard first, build it after I agree.

3. Read the storyboard and change what you do not like, before anything is built.
4. Look at the frames Claude shows you. Say which second is wrong and what is wrong.
5. Render when you are happy.

Good corrections have four parts: **which second, what, what is wrong, what it should become**. After a fix, add: **"Save this mistake as a rule, and read it before you start next time."** Claude writes it to `my-rules.md` in the skill folder.

Your own voice: put `voice.wav` in the film folder with a transcript that has word times. Claude times the actions to the words.

## Common problems
- **Chrome not found, ffmpeg not found:** set the environment variable `CHROME` or `FFMPEG` to the full path of the program.
- **Slow or stuck render:** close heavy apps, add `--jobs 1`. Then run the command again, it starts from the beginning.
- **no character called ...:** wrong id, see `cast/CAST.md`.
- **Silent video:** make sure `cues` and `mix` were run and the render has `--audio`. `python3 tools/sound.py missing <film folder>` shows if a file is missing.

Terms: see `LICENSE.txt`. The videos you make are yours, earn money with them. The package itself must not be sold.
