# THE CODEX OF GIZA — PROJECT NOTES (read this first in a new session)

The working memory for the poke-style build: **what the owner wants, how to work, what's
been done, and what's next.** Keep it current: update the "Where we are" and "What's next"
sections at the end of every step. Branch edition updated 2026-12-29 for P2.30.

---

## 1. The owner's requirements (standing rules)

**How to work**
- This edition lives on **`chatgbt-version`** (repo `sahlinkuykendall-lgtm/Codex`). Commit and push
  after every step: `git push -u origin chatgbt-version`. **Never open a pull request** unless asked.
- **Every update:** a `POKE-STYLE P0.x` entry at the top of `UPDATE_LOG.md`, a bump of the
  title (`POKE-STYLE BUILD  P0.xx` in `poke/giza_title.js`) and of every `?v=N` in `poke.html`.
  (Docs-only changes don't bump the version.)
- The owner **tests along the way**. After each step, tell them plainly what was done and
  what to try, then ask before starting the next step. When they say "do all the rest of
  the steps", go step by step, committing each, without stopping to ask.
- **Look at the result before calling it done:** render screenshots with Playwright
  (Chromium is at `/opt/pw-browsers/chromium`) and check the art yourself.
- **Run the checks before every commit** (section 4). Report failures honestly.

**The story**
- **Follow the story bible** (`story/00_MASTER_BIBLE.md` and the files it lists). The bible is
  the source of truth; the region files (`story/regions/*.md`) give each chapter's beats,
  side quests, jobs and secrets.
- **Don't reuse characters** unless the bible says they're in both stories. Each chapter uses
  only its own named cast; everyone else is a nameless local with a new look (don't reuse a
  named character's look for a stranger either).
- P0.63 revises the Archaeologist’s story, new game flow and shared menus. The owner invited changes to the later campaign and wants four endings. Preserve the Egyptian mystery, build in substantial optional scenes and keep missed invitations invisible. A failed optional job can have lasting consequences. Every critical path needs an alternative.
- Giza has 17 tracked side quests, four new illustrated survey maps and unlisted opportunities. Its numbers do not prescribe other maps.
- Easter eggs are allowed when the owner asks for them (the sphinx one is in `poke/ch1b_egg.js`).
- No copyrighted music or lyrics: write original tunes "in the spirit of" instead.

**The art and the world**
- **Crisp pixel art only:** flat colours, a light edge toward the sun (upper left), a dark edge
  away, a 1-px outline. No blur, smoothing or noisy gradients.
- **Don't change Giza's look** unless the change is meant for Giza: `poke_look.js` must show
  Giza’s 33 views identical for unrelated future work. P0.63, P0.65, P0.66, P0.67, P0.68, P0.69, P0.70, P0.71 and P0.72 deliberately change Giza.
- **Every map gets water and food** (a well or tap, water jars where people work, food).
- **Every building you can see has an inside**, unless the story locks it (then say why).
- The owner dislikes busy patterns: **no harsh stripes** (field tiles are flat colour with
  faint rows since P0.33). Things must read clearly at 1× scale.
- Players must not be able to slip past story gates (block gaps with fences or trees).

---

## 2. What the game is

`poke.html` is a DS-Pokémon-style pixel version of the game (canvas, no build step). The
older 3D build (`index.html`, the root `*.js` files) is separate and not being worked on.
The player picks one of **four backgrounds**, and each has its own Chapter 1 opening:

| Background | Chapter 1 | Status |
|---|---|---|
| Archaeologist | 1-A, the Giza dig camp (one night) | **Done** (P0.7–P0.28; `poke/AREA1_TODO.md`) |
| Inspector | 1-B, Saqqara and Mit Rahina | **Done** (P0.23–P0.39; `poke/INSPECTOR_TODO.md`) |
| Fixer | 1-C, Marsa Tarfa on the Red Sea | **Done** (P0.40–P0.60, `poke/FIXER_TODO.md`): the story, 9 side quests, jobs, 3 secrets, every room, the playthrough check |
| Journalist | 1-D, Port Said | **Done** (P0.61 and P0.87). Seven beats, nine side stories, work, three secrets, all interiors and the reporting thread through Alexandria. |

All four meet in **Chapter 2, Cairo** (`story/regions/ch02_cairo.md`). Each opening ends with
a departure for Cairo. Giza adds a fourth route, the crew convoy, to quiet / legal / deal (see `story/03_CHOICES_AND_FLAGS.md` §2).

---

## 3. How the code is laid out (poke/)

See `poke/README.md` for the file-by-file table. The essentials:
- **Areas:** `AREAS[background]` (per-background map, objects and hooks: `frame`, `sync`,
  `door`, `onEnter`, `overlay`). New features wrap the hooks in an IIFE that chains to the
  previous one.
- **Maps:** the layout file (`camp.js` for Giza, `saqqara.js` for Saqqara), the text file
  (`map_ch1.js`, `map_ch1b.js`), the sprites (`sprites.js`, `sprites_ch1b.js`).
  Sprites are `SPR[id]` or `SPR_L[model]`, drawn with `stage/fit` or `propStage/propFit`
  and the `pa(g)` pixel helpers (`r, px, hl, vl, ell, poly, line, soft`).
- **Story:** `scene(key, {speaker, text, choices})`, `STORY_SCRIPTS` (side-effect free),
  `sflag`, `task/taskDone`, `storyNote`, the clock (`clockAt`, the night ends at 04:40),
  `rel`/`rep`, the phone (`storyMessage`, `PHONE_CALLS`), the end card (`EndCard.show`).
- **Rooms:** `ROOMS[key] = {name, tw, th, style, enter, build(...)}`; doors are listed in the
  area's layout.
- **Minigames:** `MINIS.x = {title, keys, start, update, draw}`; `playMinigame(kind, opts, cb)`.
  So far: sieve, tea, darts, seal, race (rebuilt in P0.51: lanes, stride, breath), fossil, dive, salvage, detect, loading, cartons, tawla, the guide's quiz, and for the Fixer: haggle,
  lockpick, scout (`ch1c_prep.js`), fish (`ch1c_island.js`), lamproom, chase and firstaid
  (`ch1c_island.js`, `ch1c_ship.js`). Don't name a minigame's state field `done`: `Mini` keeps the
  callback there. Give a minigame `howto: [lines]` (a line can be `[label, text]`) and it opens on a
  how-to-play card (once a save: `Story.s.howtoSeen`); ESC on the card returns `{ left, unstarted }`,
  which shouldn't count as a loss. **Every new minigame needs a `howto`.**
- **Leaving an area:** `poke/leaving.js` adds "N main tasks and N side quests still open here" to
  each opening's leaving scene (`area().sideQuests` / `sideIds`, or "(Name) ..." task texts). The
  chapter end settles main tasks; side quests stay open for KEEP EXPLORING, so don't tick them off.
- **Music:** `poke/music.js`, chiptune tunes synthesised on the fly (`TUNES`).
- Script order matters: new files go in `poke.html` after what they depend on.

---

## 4. The checks (run before every commit)

```
node tools/poke_checks/poke_opening_craft.js # four origins, thresholds, exterior art and room layers
node tools/poke_checks/poke_city_craft.js    # both cities, local addresses, tram stops and motion
node tools/poke_checks/poke_voyage_craft.js  # 192 addresses, 576 targets, 24 side rooms and both XIII routes
node tools/poke_checks/poke_performance.js   # work, deliveries, breaks and saved pair history
node tools/poke_checks/poke_light_study.js   # room exclusions, lamp occlusion, daily light and motion
node tools/poke_checks/poke_branches.js 1200 --check-220 4201 # P2.20 narrative reference
node tools/poke_checks/poke_sunlight.js      # shadow directions, obstructions, interior light and archived views
node tools/poke_checks/poke_glass.js         # windows, depth and reflected scenery
node tools/poke_checks/poke_passage.js       # storms, impressions, focus and reduced motion
node tools/poke_checks/poke_neighbors.js     # routes, shifts, 18 variants and two-person delivery cycles
node tools/poke_checks/poke_street_memory.js # greetings, witnesses, relays and save isolation
node tools/poke_checks/poke_desk.js          # separate slots, gamepad, photos, reading, object inspection
node tools/poke_checks/poke_director.js      # travel, regional arrivals, discoveries and epilogue
node tools/poke_checks/poke_living.js        # opening characters, regional work and visible consequences
node tools/poke_checks/poke_atmosphere.js    # surface audio, room effects, mix and sightlines
node tools/poke_checks/poke_field_games.js   # twenty expedition activities via controls, no assistance
node tools/poke_checks/poke_alex_field.js    # dives, manual hoist, independent rings and carbon sheet
node tools/poke_checks/poke_first_stories.js # opening objects, Cairo links, seven signed departures
node tools/poke_checks/poke_alex_more.js     # eight districts, invitations, saves and alternate answers
node tools/poke_checks/poke_lanterns.js      # workshops, patrols, room saves, album and favors
node tools/poke_checks/poke_journalist.js     # platform to Cairo via 3 entrances × 3 departures × 2 payment decisions
node tools/poke_checks/poke_port_side.js      # nine stories, commissions, film and secrets
node tools/poke_checks/poke_continuity.js     # 26 departure states × 3 readers × 3 credits through the finale
node tools/poke_checks/poke_voyage.js        # five browser journeys, activities, returns, endings and saved reports
node tools/poke_checks/poke_branches.js 1200 # simulated choices and access, no rendering
node tools/poke_checks/poke_cairo_local.js    # 48 addresses, 24 stories, 59 outcomes, pins and saves
node tools/poke_checks/poke_navigation.js     # saved quest line settings, maps and pins
node tools/poke_checks/poke_alex.js           # nine accounts, travel, rescue, dive, saves and return
node tools/poke_checks/poke_cairo_life.js      # movement, surveillance, clock and street scenes
node tools/poke_checks/poke_cairo_neighbors.js # encounters, choices, casebook and save / reload
node tools/poke_checks/poke_cairo_ink.js       # public directions, sketches and roof map
node tools/poke_checks/poke_cairo_city.js    # street connectivity, door routes, taxi trips and old saves
node tools/poke_checks/poke_cairo.js         # eight arrivals, chase, readers, choices, work and departures
node tools/poke_checks/poke_cairo_handoff.js # end card, older saves, origins, title and resume
node tools/poke_checks/poke_audit.js          # every scene, script, room and area; must be clean
node tools/poke_checks/poke_opening.js        # prologue, taxi captions, back and skip
node tools/poke_checks/poke_camera.js         # four movement rates, camera anchor and blocked input
node tools/poke_checks/poke_witness_routes.js # handovers, search, exits and interrupted saves
node tools/poke_checks/poke_interiors.js      # 22 rooms, return positions and interactions
node tools/poke_checks/poke_giza_choices.js   # all eight departure records and private meetings
node tools/poke_checks/poke_night.js         # stealth, power, evidence and saves
node tools/poke_checks/poke_shuttle.js       # routes, early stops, horse and cart
node tools/poke_checks/poke_fossil.js        # all five specimens, controls and rewards
node tools/poke_checks/poke_fieldwork.js     # tray, shifts, evidence, visitors and departure saves
node tools/poke_checks/poke_passenger.js     # gates, testimony, crew cover, dispatch and road scenes
node tools/poke_checks/poke_playthrough.js    # Giza start to finish; errors []
node tools/poke_checks/poke_inspector.js      # Saqqara with each exit, save/load, speed
node tools/poke_checks/poke_fixer.js          # Marsa Tarfa with each exit, save/load, speed
git worktree add -f /tmp/old HEAD && node tools/poke_checks/poke_look.js /tmp/old   # 33 identical
```
Add a playthrough file for each new opening. An area can define
`auditOpen()` to open its story gates for the audit (the Fixer's villa gate does), and
`auditSeeds()` for places reached another way (Lighthouse Island, by boat).

---

## 5. Where we are (history in brief)

- **P0.2–P0.6:** the poke-style build: the Giza camp map, crisp art, the M map of Egypt,
  four backgrounds with opening cutscenes, the character creator.
- **P0.7–P0.28: Area 1, the Archaeologist at Giza.** The story engine and clock, the main
  story, Miriam's metal detector, side quests, minigames (sieve, tea, darts), the phone,
  skills, needs, the camera, the shaft, the watchtower, the train, secrets, music, every
  building opened up, water and food everywhere. P0.28 was a round of the owner's fixes
  (compass letters, building light, the survey map, Miriam's kitchen, the radio, harder
  darts, the oasis gap closed).
- **P0.23–P0.38: the Inspector at Saqqara**, in 11 steps: the area; the seal round (one
  forged); tailing Samy through the market (view cones, a suspicion meter); the Serapeum
  at night (patrol, the Codex); Colonel Radwan's empty box; Samy's panic and the standoff;
  Miriam's note and the three exits; nine side quests and tawla; jobs (the seal shift,
  guiding, sieving); secrets (the twenty-sixth gallery, Naneferkaptah's tomb); every
  building's inside, the phone, resting, and an automatic Inspector playthrough.
- **P0.39:** Saqqara redrawn at the owner's request (the Step Pyramid no longer a beehive,
  the colossus lying on his back seen from above, the sphinx in profile, pigeon towers,
  the buffalo, goats, cat, the market and souvenir stalls, the garage Fiat), and the
  sphinx easter egg: UP three times in front of it and a long-haired rocker with a red
  guitar walks out to an original riff, says "Rock on, dude! I gotta go save
  Peachessssss!" and runs off.
- **After P0.39:** `poke/FIXER_TODO.md` written (11 steps for Chapter 1-C).
- **P0.40: the Fixer, step 1.** Marsa Tarfa (`marsa.js`, `map_ch1c.js`, `sprites_ch1c.js`,
  `ch1c_scenes.js`): the map with new sea, reef, beach and quay ground; the cast; beat 1 (the debt
  collectors, the debt in the bank app, Zaki, Rana, the summons to Bassem's at five); water and
  food; your flat and Rana's dive shop. The Fixer is playable. The villa gate stays shut until step 2.
- **After P0.40:** the matching-starter-maps rule; four side quests and a secret added to the Fixer
  plan (marked as additions).
- **P0.41: the Fixer, step 2** (`ch1c_bassem.js`): Bassem's gate opens at 16:30 (or wait for five);
  the villa inside; Bassem's offer (the truck at ten, the dhow, the ship, the Swiss foundation, the
  German woman who doesn't laugh, nobody opens the package); the beat 3 tasks set. New: the
  `villa` room style, the `chain` accessory, and `auditOpen` (an area's story gates opened for the
  audit).
- **P0.42: the Fixer, step 3** (`ch1c_prep.js`): three new minigames (haggling, lockpicking,
  scouting the patrol boat); diesel paid, stolen past the night watchman's view cone, or bribed;
  the coast guard route bought from the fisherman or scouted from the fort's rampart; Rana's kit.
- **P0.43: Lighthouse Island** (`ch1c_island.js`), the owner's idea instead of widening the map's
  west side: a boatman takes you over by day; the lighthouse and its room, flavour (osprey, turtle
  tracks, gulls, flotsam), water and food, and the fishing minigame (sell the catch on the quay).
  The audit now takes `auditSeeds()` for places reached by boat.
- **P0.44:** the lighthouse beam turns (two beams, every eleven seconds, at night), and the climb to
  the lamp opens a 360° view built from the real map (`panoBuild` in `ch1c_island.js`: the map's
  tiles projected to the horizon, every sprite at its true bearing and distance, lit by the hour).
  The same trick could give other high places a view (the fort's rampart, a minaret, the Cairo
  Tower in Ch2).
- **P0.45: the Fixer, step 4** (`ch1c_truck.js`): the truck at ten, Lena Brandt's handover ("Don't
  open it"), the pickup or carrying it, the package aboard Zaki's dhow.
- **P0.46: the Fixer, step 5** (`ch1c_open.js`): casting off and the voyage out on the map, the dhow's
  deck at sea, opening the case (the Codex, the tracker, the note), the green lamp.
- **P0.47:** Marsa Tarfa's houses each given their own character (`HSTY` and `HOUSE_BITS` in
  `sprites_ch1c.js`: washes, coral stone, lattice bay windows, balconies, a barber's and a tailor's,
  roof clutter). The lighthouse view uses the same sprites, so it follows automatically.
- **P0.48: the Fixer, step 6** (`ch1c_ship.js`): the ship, the stealth listen on its deck, the boat
  chase, Zaki shot and the first aid (or keep running): `ch1c_zaki_saved`; home at 01:30.
- **P0.49: the Fixer, step 7** (`ch1c_exit.js`): the tracker dumped (reef, bus south, Bassem's car), the
  exit (legal / deal / quiet), goodbyes, leaving by lorry or night bus, the end card. The Fixer's
  opening plays start to finish.
- **P0.50:** a tester's report on the Inspector: the dates fixed (Miriam logged the Codex five days ago,
  the day before she vanished, matching the shared intro's "four nights ago"; the bible changed too)
  and her reason made plain (she trusted the Ministry, feared the antiquities police). Still open, not
  done by the owner's choice: a line telling players the four starts are separate stories.
- **P0.51: the owner's Giza list** (a tester's playthrough of Chapter 1-A): the male and female starting
  looks made clearly different; notices drawn over the phone and kept up longer; Lena's men at midnight
  carry torch cones (`ch1_search.js`: walk into the light, or up to them, and you're seen); the
  knockout takes wallet cash (never what you need for a task, never the wages) and photographs
  Miriam's page instead of taking it (bible changed, at the owner's request); Hana's sherds and wax
  made clear; the "still open here" line before leaving any opening (`leaving.js`); the horse race
  rebuilt as a real minigame, one try; the supply train kept on its rails and out of the old
  village's stones; the fossils dug out in a new minigame; Miriam's palm made to stand out; the site
  office's burn bin cold; the camel, kitchen and inspector-car lines rewritten. Answered, not
  changed yet: the "Go to bed, Doctor" text and the inspector car with no purpose.
- **P0.52:** the owner's notes on P0.51: a box explains the midnight sneak the first time you come
  near the tent; the race and the fossil dig open on a how-to-play card.
- **P0.53:** the owner's answers: the midnight text reworded ("Stay in your tent tonight, Doctor.
  Whatever you hear."); Sergeant Ashraf Galal by the Ministry car (`ch1_watcher.js`, an addition:
  police watching Miriam's tent for a colonel in Cairo, his log of the night she left, a photo
  for Ch2 to use); how-to-play cards on every minigame.
- **P0.54: the Fixer, step 8, part 1** (`ch1c_side.js`): Rana's Reef (the diving minigame) and the
  Fort's Cannon (the old gun platform, the detector minigame, the Ottoman hoard). Side-quest tasks are
  written "(Name) ..." and the Fixer's chapter end leaves them open. Notices wait out minigames.
- **P0.55: the Fixer, step 8, part 2** (`ch1c_side2.js`): Fish for the Hotel (the cook, his rod, the
  breakwater fishing spot, his kitchen), the Coast Guard's Cousin (the insulin up the wadi, the man
  from the mountain, `ch1c_bedouin`), Bassem's Nephew (the sister, the boy, Bassem's 2,000 off).
- **P0.56: the Fixer, step 8, part 3** (`ch1c_side3.js`): the four additions: the One Guest (the new
  hotel lobby, the lockpicking safe), Tawla at the Truck Stop, the Imam's Loudspeaker (the minaret,
  the boy's remote-control boat), Goats in the Wadi (herding). `AREAS.fixer.sideQuests` lists all nine
  for the leaving line and the end card. **Step 8 is done.**
- **P0.57: the Fixer, step 9** (`ch1c_jobs.js`): paying the debt from the bank app; diving salvage on
  the Lady Haifa (the dive minigame with a wreck); truck-stop loading (new minigame); Bassem's
  cigarette runs (new grid-stealth minigame: 1,000 off the debt, heat if caught). **Step 9 is done.**
- **P0.58: the Fixer, step 10** (`ch1c_secrets.js`): the Roman wreck off Lighthouse Island (a dive, the
  amphora and the denarii), the niche in the fort wall, and the smugglers' cave up the wadi (an addition).
  Counted on the end card. **Step 10 is done.**
- **P0.59: the Fixer, step 11, part 1** (`ch1c_rooms.js`): the café, mosque, kiosk, coast guard post,
  truck stop café, fort courtyard, fish market and thirteen houses; resting on your mattress; phone
  calls to Zaki and Rana. Three townspeople moved off their doorsteps (a test walked into all 25
  doors). `look1C(seed, o)` makes a nameless local's look from a seed.
- **P0.60: the Fixer, step 11, part 2:** `poke_fixer.js`, three full runs (legal, deal, quiet) and
  the speed check. It caught a P0.57 regression (the café man's loading job hid the truck wait).
  **The Fixer's opening is finished** (steps 1–11).
- **P0.61: the Journalist, step 1** (`portsaid.js`, `map_ch1d.js`, `sprites_ch1d.js`, `ch1d_scenes.js`): Port
  Said (80×58; new tiles `T.CANAL`, `T.PAVE`, `T.LOT`), the cast, beat 1, the phone's STORY tab
  (`storyFile`), French as a skill, ships passing in the Canal (`c1dShips`), the free ferry. Playable.

- **P0.62.** The experimental branch restaged the Archaeologist’s dig camp. The previous playable version remains available at commit `a300faa`.
- **P0.63.** Shared arrival, character creation, pause and options screens. Level 1-A adds dialogue portraits, active work shifts, moving scenery, a camera and shaft sequence, a revised investigation, secret places and eight outcomes at departure. The Inspector, Fixer and Journalist keep their existing maps and quests. The Journalist still has an incomplete opening.
- **Data.** The existing local save key and legacy appearances remain readable. `c1_handoff` is captured only at the departure. Free exploration may change current state afterwards. No chapter currently imports that record. The full campaign uses four archive endings. The Book's cost is settled separately.

- **P0.64.** Walking camera fixed at the player's rendered position, including immediate reversals and blocked steps. No changes to the story.

- **P0.65.** Chapter 1-A has patrols, cover, sound distractions, an outage, camp rumours, a hidden workshop, seven other new systems files and two additional tracked quests. `poke/giza_night.js` coordinates free movement, maps, events, guards and the compact visibility indicator. Keep the scripts after their prerequisites in `poke.html`. Approach keys and hints teach possible actions. Unmet visitors, alternative routes and missed rewards stay off the map. The pickup and witness flags feed the existing departure record. No new main-route lock.

- **P0.66.** The plateau is 94 × 70 tiles. Keep the public roads in `camp.js` and `giza_ground.js` aligned with the stops and junctions in `giza_transit.js`. The M map reads the route data directly. Press Space on the Giza map to show the shuttle. T gives guidance. `giza_objective.js` infers the main lead from story flags. The guards’ boundaries exclude public roads. The new excavation lives in `giza_fossil.js`. The other five revised games use `giza_minis.js` and `giza_games.js`. Interior and terrain changes intentionally update the visual reference for Giza.

- **P0.67.** `giza_arrival.js` hands off to the existing opening. Keep the duty board in `giza_shifts.js` and movement in `giza_routines.js` on the same story clock. `giza_weather.js` samples shelter and storm strength at world positions. The score in `giza_score.js` shares the game’s audio context. `giza_actions.js` animates the equipped player. `giza_beds.js` derives the tray from saved finds. `giza_casebook.js` tracks deductions and `giza_chance.js` stores a single roll for the night school cast and another for the courier. Keep those rolls stable across loads. The Giza scenes and character actions intentionally change the render references.

- **P0.68.** `giza_trace.js` owns the K menu, equipment and examination views. `giza_memory.js` inserts optional remarks into existing conversations. `giza_incidents.js` follows the story clock and `giza_archive.js` contains the new rooms. `giza_bluff.js` handles the three guards. The appearance of `giza_atmosphere.js` effects follows the player and local wind. Tracks reset when the map is rebuilt. `giza_motor.js` only starts the passenger cutaway after a successful dismount. On foot its little figures never claim a target or tile. `giza_departure.js` records conditional scenes before saving. Only the presentation is skippable.

- **P0.69.** The plateau is 209 × 70 tiles. `giza_road.js` supplies the eastern, checkpoint and tomb offsets in pixels and migrates older Giza saves. `camp.js` works in tiles. The public lane geometry and shuttle network must stay aligned. `giza_roadside.js` owns the water stops and roadside props. When moving the trench, check the bell wire, survey sheets, tent map, night patrols, weather shelters and event coordinates too. The wait before automatic departure is `stopSeconds` in `giza_transit.js`. The crew animation in `giza_motor.js` has its own clock. Run `poke_audit.js` and `poke_shuttle.js` under `tools/poke_checks/` after road changes. Set `SHUTTLE_HZ=60` to repeat the trips at display speed.

- **P0.70.** On a Giza room entry, `GizaRooms` paints the base and `GizaInteriors` caches the rim and room art by map object. The five room files are `giza_lodgings.js`, `giza_offices.js`, `giza_studios.js`, `giza_sanctums.js` and `giza_havens.js`. Use the animation or foreground pass for anything that can change during a visit. Test a moved prop with `node tools/poke_checks/poke_interiors.js` from the repository root. It checks whether the player can actually select a target, including where two objects compete for the same interaction.

- **P0.71.** In the Giza opening, `GizaWitness` connects the visitors, shift workers, room objects, records clerk, casebook and sound to the existing map and dialogue. `GizaVigil.advance` uses the story clock, including time passed in bed. The search expires even if the player stays indoors. Save flags record the route, the time the courier left and any discoveries. Do not require a running cinematic, an NPC on duty or a successful stealth attempt to continue. `c1aSupport` checks the optional witness and convoy. The store offers the three other departures even after an interrupted save. Check this with `node tools/poke_checks/poke_witness_routes.js` and the existing choice and room checks.

- **P0.72.** The dig camp content pass is complete. `GizaMovement` integrates speed over each frame, with a fixed quiet pace and no momentum after release. `GizaLens` follows the resolved feet or the boarded vehicle. Actor poses, shadows, prints, sound, interface timing and final shots are presentation state. The closing inserts read the frozen handoff. All four exits and eight decisions retain their existing record names. No later level was built in this pass.

- **P0.73.** The opening is reader-paced. In `GizaArrival`, each shot’s duration limits its animation and sound cues. Only player input advances to the next shot. The prologue also supports going back within and between illustrated scenes. Reading does not advance the camp clock.

- **P0.80.** Cairo is playable through the choice to leave for Alexandria. The city uses `Game.state === 'cairo'` with its own small state machine in `poke/cairo.js`. `cairo_plot.js` and `cairo_leads.js` handle the story. The three activities live in `cairo_games.js`. Street, façade, room and presentation files are separate. Scenes wait for input. Press M for districts and pins, T to return to the main lead, J for the casebook, K for the bag and Esc to pause. Repair Joe's car to call him outdoors with P.
- **Saves.** Chapter I uses `Game.SAVE`. Cairo uses `Game.SAVE + '_cairo'`. Read the frozen `c1_handoff` when available. Legacy saves fall back to their current flags and inventory. The Inspector and Fixer clocks start a day earlier than Giza. A different departure gets a replacement prompt if a Cairo save exists. The city clock advances while walking, during travel and through authored time jumps. Checkpoints occur on room changes, after dialogue, on selected story beats and on departure.
- **Playtest entry.** A standalone sampler can set `window.CAIRO_PREVIEW` before boot with an isolated save and settings namespace. The sampler's Noor and eight departure records are fixtures. The main game has no shortcut around the first chapter.

- **P0.81 · 2026-12-18.** `cairo_atlas.js` owns the 13,440 × 4,608 street grid, Nile crossings and old coordinates. `cairo_blocks.js` supplies the same obstacles to drawing, collision and walking directions. Use `cairo_route.js` for footpaths and `cairo_travel.js` for road itineraries. The taxi saves the arrival before playback, so skipping or reloading cannot charge the trip twice. Map and taxi selection share `cairo_guide.js`. C points to a stand and T restores the story lead.

- **P0.82 · 2026-12-18.** `cairo_corners.js` ties public conversations to the pavement by landmark doors. The two dialogue files `cairo_west.js` and `cairo_east.js` store decisions in `c.f`. `cairo_neighbors.js` draws the workers and `cairo_ink.js` handles the discoveries and the roof. Keep the P0.81 layout number because the street geometry is unchanged. Street progress and sketches are optional. See the Cairo region file for the outcome table.

- **P0.83 · 2026-12-18.** Cairo’s `cairo_motion.js` controls movement and framing. `cairo_traffic.js` and `cairo_crowds.js` share signal phases. `cairo_air.js` samples the local clock for the river, sky, pedestrian, road, sound and visibility systems. `cairo_sound.js` generates its own audio. `cairo_cinema.js` stages existing lines without advancing them. The street scenes in `cairo_events.js` persist decisions in the chapter flags. `cairo_watch.js` also saves an active observer in the Cairo snapshot until the encounter resolves. Keep layout 81 because all door coordinates are stable. The flags in the frozen handoff can be read at the next chapter. Live position, sound and camera state stay in Cairo.

- **P0.84 · 2026-12-18.** Alexandria is playable from the Cairo train record to the Delta bus. See `story/regions/ch03_alexandria.md` for scope. `Alex` in `poke/alex.js` owns chapter saves, input and transitions. The sampler offers four example journeys in its own storage. Reuse Cairo’s input-driven dialogue and movement. `AlexCity` shares geography between navigation and collisions. `AlexPlot` and `AlexLocals` own the main and optional conversations. `AlexTomb` and `AlexDive` are transient activities with safe entry checkpoints. `AlexView` handles the street, interiors, map, stars and viewpoint. Coast, streets, buildings, rooms and ambient sound have their own files.

- **P0.85.** Keep navigation free of visible quest lines by default, including on older saves. Use the shared `Game.showQuestLines()` for street trails and `Game.showQuestLines(true)` for map overlays. Keep direction and travel estimates independent of this display preference. The retired `streetGuide` setting has no effect. A taxi itinerary only appears while choosing a ride.

- **P0.86 · 2026-12-18.** `CairoLocal.all` adds 48 existing ground floors to the 32 landmarks. Keep landmark indexes stable. Look up either type with `c.place(id)`. Both map and taxi use `CairoLocal.selected`. The local addresses depend on the order of `CairoAtlas.blocks` and `CairoBlocks.objects`. Rerun the city walk and taxi tests if either changes. Storefront art is in `cairo_storefront.js`. The room and conversation files are split into west and east. Each of the 24 pairs stores its decision in `local_<first shop>` and its result in `local_<first shop>_done`. Use `c.localNote` for a lead and `c.note` with the same title for the result. The casebook can pin a lead in either direction. The dialogue, water and displays are optional. A revisit cannot change the departure record. The Journalist's character selection now marks the Port Said preview.
- The continuity test starts from prepared states at the three playable departure cards. It moves the player near doors and activity targets and uses the chapter controllers. Each of the 14 departure records reaches all nine reader and credit combinations through Alexandria and back. The test samples other choices, including all appointment orders across the suite. It does not cover every possible combination of side quests.

- **P0.87 · 2026-12-18.** The Journalist now has a complete route. `ch1d_report.js` owns progression and the clock limits before the inspection. `ch1d_watch.js` handles the terminal lamps and objective. `ch1d_exit.js` settles payment once and freezes the departure. `ch1d_games.js`, `ch1d_side.js`, `ch1d_rooms.js` and `ch1d_street.js` support the investigation. See `cairo_press.js` and `alex_press.js` for the reporting thread and the two city notebooks.
- The 18 opening tests use the game’s interactions, positioning the player near distant doors. The separate continuity check adds 12 Port Said departures to the previous 14. Each of the 26 reaches the Delta ticket with each reader and attribution, then returns via Cairo. Other decisions rotate across runs. See the master choices file for the permission rules.

- **P1.00 · 2026-12-24.** All four backgrounds can finish the story through Chapter XIV. See [the chapter check](CAMPAIGN_CHECK_P100.md). `voyage.js` copies the Alexandria departure record once. It keeps saves for the road, the descent checkpoint and up to 24 recent epilogues under separate keys. A new game with a different background takes the higher of its starting XP and half the previous completed trip's XP per skill. Money resets. The original Fixer crossing object is now `DhowVoyage`.
- `voyage_delta.js` contains IV–VIII. `voyage_river.js` contains IX–XIII and the alternate northern route. `voyage_final.js` contains XIV, the seven-key puzzle content, eligibility rules and ending reports. `voyage_ending.js` illustrates the reports. `voyage_art.js`, `voyage_view.js`, `voyage_life.js` and `voyage_finds.js` share location geometry. `voyage_games.js` owns the 20 activities. Only a confirmed success commits the associated decision.
- A side story stores the next step number. A value of -1 means completed and -2 means the opportunity expired. Keep each step's availability tests free of state changes. Rebuild locations from the saved chapter and flags. Never derive the identity of a person claimed at Luxor from a later relationship score.
- The Fixer now saves the sailing segment and deck state. The Inspector's capped clock still permits the Serapeum message. Old Inspector tasks are refreshed on load. The Cairo return objective now leads to the train.

- **P1.10 · 2026-12-28.** See [the chapter guide](CAMPAIGN_CHECK_P110.md). Opening prop scripts live in `first_stories.js` and Alexandria's workers and private encounters in `alex_quarters.js`. `voyage_desert_stories.js` and `voyage_nile_stories.js` extend the regional definitions after both original scripts load. The optional lantern interiors are in `voyage_crossings.js` and `lantern_art.js`. Keep the two Chapter XIII settings distinct. In the lookup table only, 113 stands for the Luxor copy. The chapter number in the save remains 13.
- Rebuild the workroom geometry with the saved flags, room and inset state. An album photograph supplies its own venue. A pinned journal entry keeps its story ID as well as the address. A missing ID from an earlier save still works as an address.
- After changing room placement or early leads, run the three new checks as well as the existing journey suites. Recheck the pre-descent save and album. The 45 Giza reference views matched P1.00.

- **P1.20 · 2026-12-28.** [Field guide](FIELD_GAMES_P120.md). Chapter I workshop controls install after the fossil script. The voyage games keep the four states for briefing, active play, retry and confirmed success. The trial table reads the same controls. Its score storage is separate and it uses substitute lock questions.

- **P1.21 · 2026-12-28.** Settings → Lighting stores `depth` as 0 for Classic, 1 for Soft and 2 for Full. Older preferences default to Full. `depth_fx.js` shades static art once, caches silhouettes by source and draws light at the native pixel scale. Cairo and Alexandria have separate lighting routines using that same setting. The shader runs on Canvas 2D without WebGL. Do not send mutable sprites to the surface cache or let a visual light affect a patrol.
- Run `node tools/poke_checks/poke_depth.js` to check switching, persistence, both northern routes and the workshop layers. This test places the player directly in rooms including locked ones to check rendering. Use the route and workshop tests to check legitimate access. To compare the 45 reference views with P1.20, set `Game.set.depth=0` before capture in the new build.

- **P2.00 · 2026-12-29.** [Player guide and checks](FIELD_GUIDE_P200.md). `stage_input.js` owns the outer input frame, pauses overlays, combines held keys with the standard pad and restores keyboard state. `journeys.js` changes the save prefix, clears the active city caches and keeps the original prefix for slot one. Settings are shared. The desk stores links and snapshots by slot, origin and traveller name. Save independently of the thumbnail.
- `director.js` stages existing scenes using their own clocks. `living_world.js` reconstructs gestures and street scenes from the current state. `atmosphere.js` follows the same camera and adds surface sounds and lighting. Keep those effects separate from story flags, route selection, collision and detection. `field_desk.js` and `relics.js` draw evidence the player has already encountered. Keep the original casebook and inspection interactions available.

- **P2.10 · 2026-12-29.** `sunlight.js` builds a local list of occluders for each view, including rooms. `glass.js` collects the window shapes from the actual artwork, and reuses the sprites of visible boats to draw broken reflections. `passage.js` advances the weather, surface marks and focal plane around the original game loop. The Giza wind still controls the story clock events. Never use visual shadow masks for patrol logic. Test the three lighting levels, moving camera, storm and reduced motion after changing these passes.

- **P2.20 · 2026-12-29.** [Street guide](STREET_GUIDE_P220.md). `neighbors.js` plans civilian routes and inserts the workers in the existing depth queues. They do not enter collision lists or the target selector. `street_memory.js` reads only what is observable in public. It stores greetings and short-lived news separately under the journey prefix after a chapter save. G and LB + X are reserved for greeting on foot. Keep the original camera, scripts and four outcomes. Compare the 1,200-route simulation and the save continuity report with P2.00.

- **P2.30 · 2026-12-29.** [Field notes](ART_WALK_P230.md). The three craft modules draw regional layers over the existing footprints. `performance.js` draws the workers and supplies their optional pair history. `light_study.js` receives the light field from `sunlight.js`. Keep the optional history out of the main flags and preserve the route-specific lighting in XIII. The narrative reference test includes five seeds from b81133f. All 45 standard comparison captures changed intentionally for this art update. Treat P2.30 as the new visual reference for unrelated work.

## 6. What's next

Have a player try the station, tram and western roads at their usual zoom. Look for lamps hiding a prompt or a roof crossing the objective panel. Check a physical controller and a lower-powered device before claiming device-specific performance. Keep the four openings, invitations and ending rules fixed unless the owner asks to change them.

Watch a new player find the lamp tender, leave for a meal and return after a save. Check the density near the launch office and the clarity of door signs at night.

Try a physical controller and headphones on a second machine. Check a day and night crossing, a long conversation and a hold action. Watch a new player find Journeys and return from the desk to the same conversation or room.

Watch first-time players find an awning, finish an Alexandria lead and notice a person returning in a later town. Compare time spent exploring against the urgency of the main investigation. Keep the pre-descent checkpoint and saved Alexandria ticket compatible. Review changes with the chapter checks before moving the branch.
