# The Codex of Giza — Poke-Style Build (branch `poke-style`)

A 2D remake of Chapter 1 in the style of the DS Pokémon games (HeartGold / SoulSilver).
It uses 32×32 pixel tiles and the three-quarter top-down view. Movement is free, in any
direction, pixel by pixel, not stuck to the grid. Every piece of art is drawn in code;
there are no image files.

**To play:** open `poke.html` in a browser (a double-click works; no server needed).

| Key | Does |
|---|---|
| WASD / arrows | Walk (8 directions, free movement) |
| SHIFT | Run (or turn on "Always run" in Settings) |
| SPACE / ENTER / Z | Look at what you're facing, talk, next page |
| M | The map: your area; M again zooms out to all of Egypt |
| Q | Metal detector on / off (once you've taken it from beside Hana's table) |
| P | Your phone: map and tasks, messages, contacts and calls, bank, skills, notes, photos |
| C | Photograph what you're facing |
| ESC | The menu (Map, Journal, Bag, Settings, Save, Title) · back |
| Walk up into a door | Go inside (Miriam's tent, the dormitory, the site office) |

## What's in it

- **A fresh camp, laid out like a DS town** (`poke/camp.js`): a 78×58 tile map, compact,
  with straight roads between the areas, and a yard of trodden sand for each camp. It has been
  audited so that nothing stands on a road, nothing overlaps and everything can be reached. The director's camp is in the middle, the workers' camp
  to the west, the dig zone under the escarpment to the north (the Osiris Shaft and the sealed
  door are cut into its cliff), trench A to the east, the guard post on the road in, the oasis,
  the supply line, the cemetery, the sheikh's tomb and more. It has a rock plateau all round.
  Every person and thing from the 3D chapter is here, and what each says comes from the 3D
  story (`tools/export_poke_map.js` → `poke/map_ch1.js`, looked up by id).
- **The look:** crisp and solid, with flat colours and hard edges. Things look 3D because the
  light is consistent: lit tops, shaded sides, a contact shadow under each thing. Buildings,
  vehicles and props (crates, barrels, the generator, the well, the wheelbarrow) each have
  their own character.
- **The M map:** your area with the places you've found; M again zooms out to Egypt, with
  every chapter region from the bible, locked until the story takes you there, each with a teaser.
- **The opening** (from the story bible): Alexandria in 391 AD with the Serapeum burning,
  Petamun's seven Houses on a map of Egypt, Miriam finding the Codex in the Osiris Shaft,
  and the black car four nights ago. ESC skips it.
- **Four backgrounds** (`poke/backgrounds.js`, from `story/01_CHARACTERS.md`): the
  Archaeologist (Giza), the Inspector (Saqqara), the Fixer (Marsa Tarfa, Egyptian or
  foreign) and the Journalist (Port Said). Each has its own skills, gear, papers and
  opening cutscenes, and an "only you" strength. Only the Archaeologist's opening is
  playable yet; the others play their cutscenes and then return you to the choice.
- **Character creation, Pokémon-style.** On your papers you choose male or female, then
  build your look in 11 categories with 10–13 options each, many Egyptian-themed:
  - skin (10)
  - hair (13, including the sidelock of youth and a Cleopatra cut)
  - hair colour (11)
  - headwear (13: field hat, pith helmet, straw hat, turban, keffiyeh, headscarf, skullcap,
    fez, cap, bandana, nemes, gold circlet)
  - face (11, including kohl eyes)
  - top (11, including galabeyas, a kaftan and a pleated kalasiris)
  - top colour (12)
  - bottoms (10, including a shendyt kilt)
  - bottoms colour (12)
  - shoes (10)
  - accessory (12: ankh, scarab, Eye of Horus, broad collar…)

  "Surprise me" picks at random. Then you pick your name on a DS-style letter grid, or just
  type it, and check your finished papers (a permit, an inspector's ID, a harbour pass or a
  press card, by background).
- **Day and night:** dawn, day, dusk and night tints, or a moving clock (a day in twelve
  minutes). Lamps, the fire and the old woman's lamp light up after dark; she only appears
  at night.
- **Interiors:** Miriam's tent, the dormitory and the site office, furnished, with
  everything examinable.
- **Menus:** a pause menu with your permit card, a map (places you've found), a journal
  (everything you've looked at), a bag (collect the painted sherds and fossils), settings,
  and save/continue.

## Files (load order, see `poke.html`)

| File | What it does |
|---|---|
| `map_ch1b.js` | What everything at Saqqara says (Chapter 1-B, the Inspector) |
| `map_ch1.js` | What everything says, and the interiors, exported from the 3D build (generated; don't edit) |
| `saqqara.js` | Saqqara's tile layout: the necropolis, the inspectorate, Mit Rahina |
| `camp.js` | The camp's tile layout (where everything goes) and the crisp tile ground |
| `art.js` | Palette, pixel drawing helpers, colour mixing, the outline pass |
| `text.js` | Crisp pixel text, DS window frames, place plaques, sound blips, the Egyptian frieze, menu icons |
| `sprites_ch1b.js` | Saqqara's buildings and landmarks: the Step Pyramid, the Serapeum, the village, the colossus |
| `sprites.js` | Every building, tent, vehicle, prop, plant, animal, fence and rock wall |
| `people.js` | Characters built from parts; the creator's options; the cast |
| `world.js` | Builds the camp from the layout: entities, collision, trees, plants, doors |
| `worldmap.js` | The M map: the area, and Egypt with the chapter regions |
| `interiors.js` | Rooms: the shell (floor and wall styles), the furniture, the first three rooms |
| `music.js` | The tunes: chiptune loops synthesised on the fly (title, camp by day and night, indoors, the shaft) |
| `ui.js` | Text box (with the choice box), place banner, title screen, pause menu |
| `story.js` | The story engine: flags, affinity, reputation, money, items, tasks, notices, and the scene runner |
| `detector.js` | Miriam's metal detector: the 40 buried finds, the signal and metal readout, digging |
| `ch1_side.js` | The eleven side quests (the race, darts, Saber's tea, the 1926 truck, the supply line, Amira's call, the fossils, the old woman, the looters' pit) |
| `bosta.js` | Bosta the camp dog: her sprites, following you, tricks, barking at the midnight car |
| `minigames.js` | Chapter 1-A's minigames: the sieve, mint tea, darts, Petamun's seal, the race (lanes, stride, breath), the fossil dig |
| `systems.js` | Skills and XP, thirst and hunger, injury, the phone (P), the camera (C), the bank ledger and messages |
| `ch1_places.js` | The Osiris Shaft's three levels, the watchtower, the running supply train, Trench B's stake, the find store's seal |
| `ch1_rooms.js` | Seven more rooms, with their furniture and scenes: the guard booth, the old Ministry post, Lindqvist's trailer, the dig shed, the mess tent, Hana's tent, the sheikh's tomb |
| `ch1_scenes.js` | Chapter 1-A's story, ported from the 3D `ch1a_story.js`: every main beat, the midnight car, the exit choice and the chapter-end card |
| `areas.js` | Which place each background opens in: the map, the objects, the start time, the story hooks |
| `ch1_watcher.js` | The man in the Ministry car: Sergeant Galal, his log of the night Miriam left, his photo |
| `ch1_search.js` | Midnight at Miriam's tent: Lena's men's torch cones; walk into the light, or up to them, and you're seen |
| `ch1b_scenes.js` | Chapter 1-B, the Inspector's opening at Saqqara (see `INSPECTOR_TODO.md`) |
| `tracker.js` | The task tracker (the compass, T for an arrow) and the corner panel with water and food |
| `ch1b_seals.js` | Chapter 1-B beat 2: the inspection round, the seal-check minigame, the forged seal and Samy's cigarettes |
| `ch1b_tail.js` | Chapter 1-B beat 3: following Samy through Mit Rahina (view cones, cover, the crowd, the suspicion meter), and listening in on Karim el-Gebali |
| `ch1b_town.js` | Mit Rahina's street life: wires and bunting, the ful cart, cane juice and qullas (food and water), animals, pigeon towers, the old men at dominoes and the boys with a ball |
| `ch1b_serapeum.js` | Chapter 1-B beat 4: waiting for night, the Serapeum's galleries (a dark room of granite bull coffins), the night ghaffir's patrol, Samy's drop in the service room, the Codex, and the black car |
| `ch1b_radwan.js` | Chapter 1-B beat 5: the black car at midnight, Colonel Radwan, Fathi's sealed (empty) box, and listening in without being seen |
| `ch1b_panic.js` | Chapter 1-B beat 6: the ghaffir's message, the dart pistol, Samy searching the galleries with a torch and a knife, and the standoff (talk, dart or run; expose him or let him flee) |
| `ch1b_exit.js` | Chapter 1-B beat 7: Miriam's note inside the Codex, Karim's offer, the exit choice (quiet, legal, deal), the chapter-end card, and Umm Sabry's Saqqara story |
| `ch1b_tawla.js` | The tawla minigame (backgammon cut down to a quick race: four checkers each, hits and blocks, bearing off); the café champion uses it, and Ch2's Madame Samira will |
| `ch1b_side.js` | Chapter 1-B's nine side quests (SQ-01B-01 to 09), the people who are about by day only, and the side-quest lines on the end card |
| `ch1b_jobs.js` | Chapter 1-B's jobs: the seal register and the paid seal shift (eight sealed shafts, two forged), guiding tours of the Step Pyramid (the guide's quiz), sieving at the Teti dig |
| `ch1b_secrets.js` | Chapter 1-B's secrets (the Serapeum's twenty-sixth gallery with its bronze Thoth and a rare find; Naneferkaptah's sealed tomb), counted like Giza's; the Serapeum open after the round |
| `ch1b_rooms.js` | Chapter 1-B's interiors (the café, bakery, mosque, garage, seven village houses, the ghaffir's hut, the kiosk, the Step Pyramid's shaft), the phone calls and messages, and the places to rest |
| `ch1b_egg.js` | A secret at the alabaster sphinx (UP three times in front of it): a rocker's cameo with an original riff. Not in the story bible, on purpose |
| `marsa.js` | Chapter 1-C's map: Marsa Tarfa, the Fixer's Red Sea harbour town (the town, the harbour, the beaches, the fort, Bassem's villa, the reef, the highway, the truck stop, the wadi) |
| `map_ch1c.js` | What everything in Marsa Tarfa says |
| `sprites_ch1c.js` | Marsa Tarfa's art: whitewashed houses, the dive shop, the fish market, the dhow and the boats, the coast guard post, the hotel, the Ottoman fort, the villa, the truck stop |
| `ch1c_scenes.js` | Chapter 1-C's story so far: the cast, the debt (in the bank app), beat 1 (the collectors, Zaki, Rana), water and food, your flat and Rana's dive shop |
| `ch1c_bassem.js` | Chapter 1-C, beat 2: Bassem's gate (open from 16:30, wait for five), the villa inside, Bassem and his offer, the prep tasks for beat 3 |
| `ch1c_prep.js` | Chapter 1-C, beat 3: the haggling, lockpicking and scouting minigames; the night watchman's round and view cone; diesel (pay, steal, bribe), the coast guard route (buy, scout from the fort), Rana's kit |
| `ch1c_island.js` | Marsa Tarfa's Lighthouse Island (an addition): the boatman, the lighthouse and its room, the island's flavour, water and food, the fishing minigame, selling fish |
| `ch1c_truck.js` | Chapter 1-C, beat 4: the truck at ten (headlights down the highway), Lena Brandt's handover and "Don't open it", the pickup or carrying it, the package stowed aboard |
| `ch1c_open.js` | Chapter 1-C, beat 5: casting off (the voyage out on the map), the dhow's deck at sea (a room), opening the case: the Codex, the GPS tracker, the note in the flap; the ship's green lamp |
| `ch1c_ship.js` | Chapter 1-C, beat 6: alongside the ship, the ship's deck (stealth: deckhands' torches, listen to the captain), the boat chase and first aid minigames, Zaki shot (`ch1c_zaki_saved`), home |
| `ch1c_side.js` | The Fixer's side quests: Rana's Reef (the diving minigame), the Fort's Cannon (the old gun platform, the detector minigame) |
| `ch1c_side2.js` | The Fixer's side quests: Fish for the Hotel, the Coast Guard's Cousin, Bassem's Nephew |
| `ch1c_side3.js` | The Fixer's four added side quests (the One Guest and the hotel lobby, truck-stop tawla, the Imam's loudspeaker, goats in the wadi), and the list of all nine |
| `ch1c_jobs.js` | The Fixer's jobs: paying the debt from the bank app, diving salvage (the Lady Haifa), truck-stop loading, Bassem's cigarette runs (the cartons minigame) |
| `ch1c_secrets.js` | The secrets of Marsa Tarfa: the Roman wreck off the island (a dive), the niche in the fort wall, the smugglers' cave |
| `ch1c_rooms.js` | Marsa Tarfa's rooms (café, mosque, kiosk, coast guard post, truck stop café, fort, fish market, 13 houses), resting at the flat, the phone |
| `portsaid.js` | Chapter 1-D's map: Port Said, the Journalist's canal city (the Corniche, the Suez Canal, the waterfront and the empty pedestal, the old town, Port Fouad across the water, the container terminal, the station, Lake Manzala) |
| `map_ch1d.js` | What everything in Port Said says |
| `sprites_ch1d.js` | Port Said's art: houses with wooden galleries, the hotel, the Canal Authority's green domes, the church, the mosque, the old lighthouse, the department store, the customs house, the ferry, Port Fouad's villas, the containers, straddle carriers, quay cranes and ships |
| `ch1d_scenes.js` | Chapter 1-D's story so far: the cast, the phone's STORY tab (the story file), the ships in the Canal, the free ferry, beat 1 (the train, Claire's call, Magdy, the hotel and room 41, Magdy's studio), water and food |
| `leaving.js` | Before you leave an opening: how many main tasks and side quests are still open there |
| `ch1c_exit.js` | Chapter 1-C, beat 7: back on shore, dumping the tracker (reef / bus / Bassem's car), the exit (legal / deal / quiet), goodbyes, leaving by lorry or night bus, the end card |
| `backgrounds.js` | The four backgrounds: skills, gear, papers, their paintings and opening cutscenes |
| `intro.js` | The opening scenes, the background choice, male/female, the character creator, the name grid, your papers |
| `game.js` | The loop: input, movement and collision, camera, drawing, day/night, doors, saving |

To check the game after a change: `node tools/poke_checks/poke_audit.js`, `node tools/poke_checks/poke_playthrough.js`,
`node tools/poke_checks/poke_inspector.js` (Chapter 1-B start to finish, each exit),
and `node tools/poke_checks/poke_look.js <older build>` (see each file's header).

To re-export the map after changing the 3D layout, run
`node tools/export_poke_map.js` (it needs Playwright and Chrome, like the other tools).

## Not in it yet

- Most of the Journalist's opening: Port Said and beat 1 are in (P0.61); the rest is planned in
  `JOURNALIST_TODO.md`. Area 1, the Archaeologist's night at Giza, is complete
  (`AREA1_TODO.md`), and so are the Inspector's Saqqara (`INSPECTOR_TODO.md`) and the Fixer's
  Marsa Tarfa (`FIXER_TODO.md`).
- Other chapters (Cairo onwards).
