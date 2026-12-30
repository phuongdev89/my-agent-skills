# 131 sound types, with the rule for each

<!-- Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt -->

**What is inside:** sound files for all 131 types, 211 files. `riser` (20) and `tension` (12) come from PlayOnLoop under CC BY 4.0, so you must credit them. All others are CC0 from Freesound, no credit needed. Sources: CREDITS.txt.
**Close matches only**, replace them first if the sound is important: `body_drag`, `cloth_move`, `cloth_grab`, `head_scratch`, `jump_up`, `duck_down`, `crumble`, `boing`, `paper_slide`, `page_flip`, `card_deal`, `book_drop`, `stamp`, `staple`, `brush_stroke`, `switch_on`, `switch_off`, `lever`, `gears`, `film_reel`, `tape_rewind`, `power_up`, `power_down`, `pop_small`, `tick_mark`, `shimmer`, `rope_creak`, `rope_snap`, `dig`, `shield`, `crowd_gasp`.

Your own files are used before these when you put them in one of the first three places:

- `<film>/sfx/<name>.wav` (or .mp3, .m4a, .ogg, .flac) for one film
- `<film>/sfx/<name>/` with several files: the mixer changes between them
- a folder of your own that uses these names, given in the environment variable `CCS_SFX`
- `sfx/<name>/` in this skill, for every film

`python3 tools/sound.py missing <film>` lists what a film still needs, with search words. A missing sound is skipped and reported, the mix still works.

Level = how far the loudest point sits under the voice peak level. The mixer applies it, so your files can have any loudness.


## Steps and bodies

| name | when to use it | level | length | search words |
|---|---|---|---|---|
| `step_dirt` | A foot lands on dirt or sand. One per contact, never a loop. | -23 dB | 0.18 s | footstep dirt single |
| `step_grass` | A foot lands on grass. | -24 dB | 0.18 s | footstep grass single |
| `step_wood` | A foot lands on a wooden floor or stage. | -22 dB | 0.18 s | footstep wood single |
| `step_stone` | A foot lands on stone or pavement. | -22 dB | 0.18 s | footstep concrete single |
| `step_snow` | A foot lands on snow. | -23 dB | 0.25 s | footstep snow crunch |
| `step_metal` | A foot lands on metal or a ladder rung. | -22 dB | 0.25 s | footstep metal ladder |
| `step_water` | A foot lands in shallow water. | -21 dB | 0.4 s | footstep puddle splash |
| `land_soft` | A small jump ends, both feet land. | -19 dB | 0.4 s | jump land soft |
| `land_heavy` | A heavy character lands or stomps. | -15 dB | 0.6 s | heavy land stomp |
| `body_fall` | A body hits the ground. Put it on the first frame of contact. | -15 dB | 0.6 s | body fall grass |
| `body_drag` | Someone is dragged or skids with both feet. | -20 dB | 0.8 s | body drag dirt |
| `cloth_move` | An arm swings, a character turns fast or stands up. | -23 dB | 0.5 s | clothes whoosh movement |
| `cloth_grab` | A hand grabs a sleeve or a coat. | -21 dB | 0.35 s | cloth grab |
| `hand_clap` | One clap of two hands. | -18 dB | 0.3 s | single hand clap |
| `hand_slap` | A palm hits a table or a back. | -16 dB | 0.35 s | slap hit hand |
| `head_scratch` | Someone scratches their head. | -26 dB | 0.6 s | scratch head |
| `knuckle_knock` | Knuckles on a door or on wood. | -18 dB | 0.5 s | knock wood |

## Air and movement

| name | when to use it | level | length | search words |
|---|---|---|---|---|
| `air_soft` | A slow camera move or a light object passes. | -25 dB | 0.7 s | soft short whoosh |
| `air_long` | A long sweep. At most one every 20 seconds. | -24 dB | 1.2 s | long airy whoosh |
| `whip_fast` | A very fast arm, rope or camera whip. | -20 dB | 0.45 s | fast whip whoosh |
| `throw` | An object leaves the hand. | -20 dB | 0.5 s | throw whoosh |
| `fly_by` | A big object passes the camera. | -19 dB | 0.8 s | fly by pass |
| `spin` | Something spins in the air. | -21 dB | 0.8 s | spinning whoosh |
| `jump_up` | A character pushes off the ground. | -22 dB | 0.4 s | jump whoosh short |
| `duck_down` | A character ducks. | -23 dB | 0.35 s | quick cloth whoosh |
| `puff` | Dust or smoke appears. | -22 dB | 0.5 s | puff of air |
| `wind_gust` | One gust bends the grass. | -22 dB | 1.5 s | wind gust |

## Hits

| name | when to use it | level | length | search words |
|---|---|---|---|---|
| `hit_small` | A small object bumps something. | -17 dB | 0.35 s | small thud |
| `hit_wood` | Wood hits wood. | -16 dB | 0.4 s | wood hit |
| `hit_metal` | Metal hits metal. | -17 dB | 0.6 s | metal hit short |
| `hit_stone` | Stone hits stone or the ground. | -15 dB | 0.6 s | rock impact |
| `hit_big` | The one big impact of a scene. Never twice in 10 seconds. | -11 dB | 0.9 s | cinematic impact low |
| `sub_low` | A low push under a reveal. Felt, not heard. | -14 dB | 1 s | sub bass drop short |
| `crash` | Many things fall at once. | -13 dB | 1.4 s | crash debris |
| `crumble` | Stones or bricks keep falling after a hit. | -18 dB | 1.2 s | rock crumble debris |
| `door_slam` | A door shuts hard. | -14 dB | 0.7 s | door slam wood |
| `bonk` | A comic hit on the head. Rare. | -17 dB | 0.35 s | bonk wood block |
| `boing` | A springy comic bounce. Once per film at most. | -19 dB | 0.6 s | spring boing |
| `squash` | Something soft is squashed. | -19 dB | 0.5 s | squish |

## Paper and desk

| name | when to use it | level | length | search words |
|---|---|---|---|---|
| `paper_slide` | A sheet slides into frame. | -23 dB | 0.6 s | paper slide |
| `paper_rustle` | Someone handles sheets. | -24 dB | 0.7 s | paper rustle |
| `paper_crumple` | Paper is crushed into a ball. | -20 dB | 0.9 s | paper crumple |
| `paper_tear` | Paper is torn. | -18 dB | 0.7 s | paper tear |
| `page_flip` | A page turns. | -22 dB | 0.5 s | page flip |
| `card_deal` | A card lands on the table or pops up. | -22 dB | 0.3 s | card deal |
| `book_drop` | A book or a pile lands on a desk. | -16 dB | 0.6 s | book drop table |
| `book_close` | A book is shut. | -18 dB | 0.5 s | book close |
| `stamp` | A rubber stamp hits paper. | -15 dB | 0.4 s | rubber stamp |
| `staple` | A stapler or a pin. | -19 dB | 0.3 s | stapler |
| `pencil_write` | Pencil on paper while the hand moves. | -24 dB | 0.6 s | pencil write |
| `marker_stroke` | One marker stroke. | -22 dB | 0.6 s | marker stroke |
| `chalk_stroke` | One chalk stroke on a board. | -22 dB | 0.5 s | chalk write |
| `brush_stroke` | A paint brush on paper. | -24 dB | 0.6 s | paint brush stroke |
| `eraser` | Rubbing something out. | -24 dB | 0.6 s | eraser rub |
| `scissors` | One cut. | -20 dB | 0.4 s | scissors cut |
| `tape` | Tape is pulled from the roll. | -19 dB | 0.6 s | tape pull |
| `drawer` | A drawer opens or shuts. | -18 dB | 0.8 s | drawer open |

## Buttons and machines

| name | when to use it | level | length | search words |
|---|---|---|---|---|
| `click_soft` | A small button. Interface only. | -25 dB | 0.15 s | soft ui click |
| `click_hard` | A big button is pressed. | -21 dB | 0.25 s | mechanical button press |
| `key_type` | One key press. Add several, uneven. | -25 dB | 0.12 s | keyboard key single |
| `mouse_click` | A mouse click. | -25 dB | 0.15 s | mouse click |
| `switch_on` | A switch or a lamp turns on. | -19 dB | 0.35 s | switch on |
| `switch_off` | A switch or a lamp turns off. | -20 dB | 0.35 s | switch off |
| `lever` | A big lever is pulled. | -17 dB | 0.6 s | lever pull |
| `latch` | A lock or a clasp closes. | -20 dB | 0.4 s | latch click |
| `crank` | A hand crank turns. Follow the hand. | -21 dB | 1 s | hand crank |
| `gears` | Gears turn. | -22 dB | 1.2 s | gears turning |
| `ratchet` | A ratchet, one click per tooth. | -20 dB | 0.6 s | ratchet |
| `printer` | A small printer works. | -22 dB | 1 s | printer |
| `ticket` | A ticket comes out. | -21 dB | 0.6 s | ticket print |
| `camera_shutter` | A photo is taken. | -18 dB | 0.4 s | camera shutter |
| `film_reel` | A projector or a film strip runs. | -24 dB | 1.2 s | film projector |
| `tape_rewind` | Something goes back in time. | -22 dB | 0.8 s | tape rewind |
| `static` | A screen loses its picture. | -24 dB | 0.6 s | tv static short |
| `glitch` | A digital fault. | -22 dB | 0.5 s | digital glitch short |
| `electric_buzz` | A bad cable or a flickering lamp. | -23 dB | 0.7 s | electric buzz |
| `power_up` | A machine starts. | -20 dB | 1.2 s | machine power up |
| `power_down` | A machine or an idea dies. | -19 dB | 1.4 s | power down |
| `clock_tick` | One tick. Place one per second at most. | -24 dB | 0.2 s | clock tick single |
| `alarm_bell` | An alarm clock or a school bell. | -19 dB | 1 s | alarm bell short |
| `phone_buzz` | A phone vibrates on a table. | -22 dB | 0.7 s | phone vibrate |

## Pops, bells and signs

| name | when to use it | level | length | search words |
|---|---|---|---|---|
| `pop_small` | A small thing appears. | -24 dB | 0.2 s | small pop |
| `pop_big` | A big thing appears. | -20 dB | 0.3 s | pop bubble |
| `tick_mark` | An item on a list is ticked. | -23 dB | 0.25 s | check mark tick |
| `ding` | A good answer. One per idea. | -22 dB | 0.9 s | ding bell short |
| `bell_bright` | An important word lands. | -21 dB | 1.1 s | bright bell hit |
| `chime` | A calm good moment. | -23 dB | 1.4 s | wind chime |
| `shimmer` | Magic or something polished. | -24 dB | 1.2 s | magic shimmer |
| `wrong` | A wrong answer. | -19 dB | 0.6 s | wrong buzzer soft |
| `gong` | A grand entrance. Once. | -17 dB | 2 s | gong hit |
| `drum_hit` | One drum hit. | -16 dB | 0.6 s | taiko drum hit |
| `drum_roll` | Before a reveal. | -19 dB | 1.6 s | drum roll short |
| `fanfare` | A win. | -19 dB | 1.6 s | short fanfare |
| `coin` | One coin lands. | -21 dB | 0.6 s | coin drop |
| `coins` | Many coins fall. | -19 dB | 1.4 s | coins falling |
| `cash_register` | Money is made or paid. | -20 dB | 0.9 s | cash register |

## Rope, wood and tools

| name | when to use it | level | length | search words |
|---|---|---|---|---|
| `rope_creak` | A rope takes the load. | -21 dB | 0.8 s | rope creak |
| `rope_snap` | A rope breaks. | -15 dB | 0.5 s | rope snap |
| `wood_creak` | A board bends. | -21 dB | 0.8 s | wood creak |
| `wood_break` | A board breaks. | -14 dB | 0.8 s | wood break |
| `wood_tap` | A pointer taps a board. | -21 dB | 0.3 s | wood tap |
| `hammer` | One hammer hit. | -16 dB | 0.4 s | hammer nail single |
| `saw` | A saw moves. Follow the arm. | -20 dB | 1 s | hand saw |
| `dig` | A spade goes into the ground. | -19 dB | 0.7 s | shovel dig |
| `sword` | A blade is drawn. | -19 dB | 0.7 s | sword draw |
| `arrow` | An arrow or a dart flies and sticks. | -19 dB | 0.6 s | arrow shot |
| `shield` | A shield takes a hit. | -15 dB | 0.7 s | shield hit metal |
| `chain` | A chain moves. | -20 dB | 0.9 s | chain rattle |
| `wheel` | A cart rolls. | -22 dB | 1 s | cart wheel roll |
| `curtain` | A curtain opens or closes. | -19 dB | 1.1 s | curtain slide |
| `flag` | A flag or a sail flaps. | -22 dB | 1 s | flag flap |

## Water, fire and glass

| name | when to use it | level | length | search words |
|---|---|---|---|---|
| `drip` | One drop. | -24 dB | 0.4 s | water drop |
| `splash_small` | Something small falls in water. | -19 dB | 0.7 s | small splash |
| `splash_big` | Something big falls in water. | -14 dB | 1.4 s | big splash |
| `pour` | A drink is poured. | -22 dB | 1.2 s | pour water glass |
| `bubbles` | Something is under water or boils. | -23 dB | 1 s | bubbles |
| `fire_burst` | A flame starts. | -17 dB | 1 s | fire whoosh |
| `match_light` | A match is lit. | -20 dB | 0.8 s | match strike |
| `steam` | Steam escapes. | -22 dB | 0.9 s | steam hiss |
| `glass_clink` | Two glasses touch. | -22 dB | 0.6 s | glass clink |
| `glass_break` | Glass breaks. | -15 dB | 0.9 s | glass break |
| `cutlery` | A fork or a spoon touches a plate. | -23 dB | 0.5 s | cutlery plate |

## People and tension

| name | when to use it | level | length | search words |
|---|---|---|---|---|
| `crowd_laugh` | A crowd laughs. After the joke, not on it. | -20 dB | 1.8 s | crowd laugh short |
| `crowd_cheer` | A crowd is happy. | -18 dB | 1.8 s | crowd cheer short |
| `crowd_gasp` | A crowd is shocked. | -19 dB | 1 s | crowd gasp |
| `applause` | A show ends or a point is made. | -20 dB | 2 s | applause short |
| `tension` | Pressure grows under a slow camera push. Fade it before the hit. | -22 dB | 3 s | tension build up |
| `riser` | Leads into one big cut. Its end must meet the cut. | -20 dB | 3 s | cinematic riser |

## Backgrounds, as BED

| name | when to use it | level | length | search words |
|---|---|---|---|---|
| `amb_birds_morning` | Day, outside, calm. | -40 dB | loops | birds morning ambience |
| `amb_wind` | Open field, height, loneliness. | -42 dB | loops | wind ambience |
| `amb_city` | A street far away. | -42 dB | loops | city ambience far |
