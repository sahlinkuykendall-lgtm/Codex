# CH1-A — THE GIZA DIG CAMP (Archaeologist opening)

**Playable in the pixel build, P0.73.** The working scenes live in `poke/ch1_scenes.js`, `ch1_side.js`, `ch1_search.js`, `giza_crew.js`, `giza_secrets.js` and the night shift files coordinated by `giza_night.js`. This branch has a new departure record. The earlier 3D version is a separate build.

| | |
|---|---|
| Act | I (prologue) |
| Background | Archaeologist only (no other background can visit this area) |
| Biome | The desert plateau and dig camp on the western edge of the Giza necropolis, with the pyramids on the skyline |
| Size | 209 × 70 tiles on the surface |
| Main / side hours | 1–1.5 / 1.5–2 |
| Time | **One night.** The story clock runs from 20:30 to 04:40 (an in-game minute every 2 real seconds while you play). Resting at the fire or the camp bed skips an hour, or straight to midnight |
| Revisit | No (it's the opening). Giza returns in Ch14. After the chapter ends you can keep exploring the camp |
| Real places | The Giza plateau, the causeway of Khafre, the **Osiris Shaft** (three levels, the lowest flooded, cleared in 1999), the ancient limestone quarries, the Harvard–Boston Expedition (worked at Giza 1902–42) |
| Built assets reused | The whole existing Ch1: tents, dorm, site office (formerly the foreman's office), trenches, the supply line, oasis, the old truck, guard booth, sherds, caches, the detector, backpack, tips; the sieve, tea, darts and seal minigames |

---

## PREMISE

You've been hired to take over the **Giza Western Field Survey**, because its director,
Dr. Miriam Hale, "left for family reasons" four days ago. Nobody at camp believes that.

---

## CHARACTERS HERE

| Character | Where | Role |
|---|---|---|
| **Rais Abdallah** | The workers' fire (west) | The foreman, from Quft. The heart of the camp |
| **Dr. Peter Lindqvist** | The site trailer (east, by Trench A) | The deputy. Kind, frightened, lying badly. Took Vasse money |
| **Hana Mostafa** | Her conservation table by the director's tent | The conservator, Miriam's student |
| **Uncle Farouk** | The booth at the south checkpoint | The night guard (*ghafir*) |
| **Saber** | The tea kettle at the workers' fire | The tea boy. Knows everything |
| **Uncle Hamid** | The supply line (south) | The rail foreman |
| **Gamal** | The dormitory | A night-shift worker |
| **Lena Brandt** and two men | Miriam’s tent from 00:08, until the search ends | Vasse’s security |
| **Heba and Fikri** | The relief book, dorm and mess | Relief clerk and watchman. A signature could cost Fikri his job |
| **Raouf** | Site office | Clerk responsible for the sealed witness instructions |
| **Sawsan**, **Halim** and **Madiha** | Fossil Pavement, oasis and caravan yard respectively | Two of the three are working for the night school on any given night |
| **Wagdy** | Tomb Road, west of the shrine, from 00:15 on some nights | Can carry mail to Cairo |

---

## THE NIGHT SHIFT

The taxi ride begins in Cairo. Miriam does not answer the phone. At the gate the foreman has a pair of boots that put the official account of her departure in doubt. Skipping the ride preserves the same leads and clock. J opens the casebook. Compare Family leave and White plaster for an early deduction. Optional evidence can strengthen the investigation without becoming a requirement for leaving.

The duty board east of the fire follows the story clock. Roll call begins at 20:30. Supper, first watch and handover follow at 21:15, 22:00 and 23:45. The second watch starts at 00:15, the late sitting at 01:30, packing at 02:00 and first light at 04:00. After wages are settled the player can post the porter at the canteen or send him to light the road to Trench A. The lamps survive a blackout. A change of posting at the board moves the crew again.

Storms move across the plateau during free play. An exposed crossing slows travel but also shortens a guard’s view. Buildings and sheltered areas offer a break from the wind.

### Reading the opening

In the illustrated history, Enter or Space reveals the rest of the page, then advances. On the road to Giza each caption waits until the player presses Enter or Space. Left Arrow revisits the previous page or shot within that sequence. Esc skips the current sequence. The dig camp clock starts on arrival.

### The last look at camp

On a public departure the player may see an ally, a witness or a watchman turning away. Who appears depends on the completed inventory and the decisions already saved. The quarry exit stays private. A final close-up on the road recalls which of the two choices the player made on that route. Skipping the film leaves the same handoff, rewards and ability to stay in the camp.

### The yellow copy

The inventory form for Miriam’s tent already says DIRECTOR PRESENT at 23:45. The two lines for names are empty. A director had just been appointed, and Miriam’s supposed departure is still in dispute. The slip alone cannot establish who was present. This is why the shift book, Farouk’s register and the instructions in the site office matter.

- **Before the search.** The loose inventory slip at Miriam’s desk and the argument at the relief book are separate ways in. Speak up before 23:25 to protect Fikri or have his name put on the board. Watch the motor pool, film store and dispatch change shifts at 23:45, 23:50 and 23:55. The soup chit can place Fikri in the mess between 23:45 and 23:53.
- **At 00:08.** Farouk can record when the three visitors arrived. A player already inside can hide behind the rug. Outside, the loose canvas under the west window offers a different view. The door still leads to the original encounter. Tipping the lamp, calling the gate and following the envelope reveal different things. Following starts a fifteen-minute story clock. Getting too close or losing the courier costs that lead. A missed visit can leave a torn corner by the window.
- **Afterwards.** Who you blamed can change the patrol and the private meeting in the mess from 00:25 until 01:18. Evidence can clear Fikri. In the office, returning the missing page to Raouf leaves the notes in your journal. The casebook supports three competing explanations. Test them at the gate or with Hana. A public objection leaves a notice in the mess. A private one keeps the witness out of sight.
- **Leaving.** The crew can vouch for the director. Farouk’s record, the meal chit and the office copy can corroborate a story. None of the new papers replaces a store key. The quarry, Ministry and deal remain available even if every lead goes cold. The minibus still needs support.

### The night school

Two volunteers are at work. The absent one is saved in `school_away`. Each meeting presents a choice between protecting pupils and keeping a copy. The outcomes live in `school_camera`, `school_ink` and `school_type`. Preserve those choices across the departure. After 00:15 Wagdy may be waiting on Tomb Road by chance. Earn two volunteers’ trust, or earn one and file two deductions, to arrange a meeting even on a night he would otherwise miss. The five casts at the fossil station offer another use for the mail. Keep the meetings and the courier off the main objective.

Abdallah shields the lantern with his hand. The first moving light and a short note in the field journal teach the controls. Let a player notice the light, the watchman’s pause or a pair of voices without turning a possible action into an order.

| People | Place | What changes |
|---|---|---|
| Mounir | Generator by Trench A | Needs a hand during the blackout. Helping him opens the lamp workshop and ends the visit from the ridge. |
| Yusuf | Road along the quarry fence | A blue signal travels north on the dark road. Trust, a sample ticket or a lost introduction depend on how the director approaches him. |
| Dalia, Adel, Hassan and Younes | Workers’ fire and mess | The crew remember an injury, a disputed meal and the last shift. A story told over supper changes how the firelight conversation reads. |
| Warda, Aziz or Maher | The mess before 01:30 | One visitor or an empty seat, drawn once per game. A save preserves the visitor. |
| Noura and Badri | By the horses | The merchant bargains over felt overshoes and a field lens. She buys reproductions. The worker rolls dice for small stakes or for practice. |

At the gate the first lead points up the main road and left to Miriam’s tent. Check the desk or follow another lead. The objective changes with the evidence and decisions already recorded. The player can recall guidance with T, open the map with M and switch to the shuttle view with Space. Only ordinary leads belong on the main trail.

The dorm, mess and workers’ fire sit west of the main road. The dig gate controls the fenced northern yard. The east road serves the trailer and Trench A. The watchtower has a public approach. Six shuttle stops connect the workers’ camp, main gate, Trench A, Ministry Post, south checkpoint and tomb road. The caravan yard has access to the rail halt.

The supply truck takes the northern road across the plateau. Ask at either sign for a ride between Main Road and Trench Road. A person walking that stretch passes a stone carrier, the weigh station, a water stop, a parked excavator and a limestone arch. The southern road connects Farouk’s checkpoint to the Ministry Post. Turn south at the second crossing for the tomb. Both roads are open to foot traffic. Nothing on either road is required to advance the investigation.

The shuttle and the supply truck wait twenty seconds before setting out again. A passenger who names a destination leaves at once. On an empty run the men step down for a short exchange, climb back in and wait for passengers. On a booked run the stop clock starts after the arrival scene.

Three guards watch the motor pool, dispatch yard and film store. A fixed camera covers the receiver. Keep their attention inside the marked staff areas. A pebble can turn a guard. Ordinary footsteps and public lights are safe. Reading private files in the site office and trailer is a deliberate choice. Only Lena’s midnight search turns the yard around Miriam’s tent into a watched space. Keep the roads clear even then. The payroll ledger, tent, trench, find store and main exits keep their story conditions.


A carbon, a worksheet, a fuel docket, a voice on the radio and a ticket tell parts of the same story. The fifth fare may have been for the book. A recorded voice can put Miriam in two places. Leave that question open. The crew can corroborate the new records at departure. A recording and the workshop original strengthen the account together. All four departure routes retain both of their previous decisions.

## THE EMPTY SEAT

The spare fare is the connection between these optional scenes. A ticket or a copied signature can put a name in a register. Neither puts a person on a particular bus.

The gate register is just west of the main entrance. Compare a booking with a lamp receipt. A patch of hard plaster nearby holds a heel print. K opens the field kit, including the booking once found. One pair of tools is ready at a time and can be changed freely.

Ask Adel by the fire about the bus. He served tea. Hassan has his own reasons to cut in. The player can protect Adel, pressure him or wait. A correction and an apology have separate consequences. Let players discover how far their words travel through the camp.

On tonight’s run the porters struggle with a case at the west rail line from 20:50 until 21:50. Watch the argument at the southern checkpoint from 22:10 until 23:35. By the workers’ fire, the crew dispose of receipts from 00:50 to 02:20. Late arrivals can still examine the ashes. These are contemporary events, four nights after the disputed booking.

The dormitory has an infirmary at its east end. Look for the darkroom at the gear canopy. Its survey plan points west of the gate, north of the rails. Descend into the cistern. Align star, reed and water from rim to centre. The glass plates on the 1926 waybill took up a passenger seat. That precedent leaves the truth about Miriam open.

Salih and Ibrahim exchange a few words at regular stops. Their lines change with location, return visits and discoveries. On foot a player can keep walking. On board, the trip ends before the short scene begins and the clock stays still until it ends. Space or Esc dismisses it.

## MAIN BEATS

1. **The gate.** A taxi waits for Abdallah’s lantern. Miriam’s boots are full of plaster. Learn who wanted them washed, ask to see the figures, or put off the conversation. Peter’s reason for hiding a porter can be checked beside the fire.
2. **Eleven days.** The account is 6,000 EGP short. Pay, press Peter for the emergency float, or ask the men to wait. Delay opens the gate and leaves the crew free to refuse. A late payment never grants a second key ring. Even a player with no money can get through. Proof allows a signed release.
3. **The trench.** With help, Trench A costs 20 minutes. Alone, 45. Follow the page to B’s backfill or ask Hana to read the marks on the invitation. Carry the page, share it with her or hide the original behind lamp oil. Win the sieve game, work through the spoil by hand for an hour or let Hana identify the right tray in 15 minutes. The brass tag says MAG.
4. **An evening in camp.** At the workers’ fire Hassan folds empty pay envelopes. Ask about it before payday and come back afterwards. Ask Adel about white plaster after questioning Peter. Younes’s private invitation depends on the ledger or the way you covered for Saber. The dispatch tent and freight office exclude one another. A public question can lose both. Each room holds a person, two pieces of local history and a way into Cairo. Neither appears as a missing entry in the quest list.
5. **The cars in Miriam’s case.** Four nights ago a woman collected Miriam. Farouk saw her get in voluntarily. A different Land Cruiser returns at midnight to search the tent. The Foundation sends a Mercedes when the book leaves the store. Never assume a player heard Farouk’s account.
6. **Searchlights.** Listen, photograph, confront, slip inside or miss the search. A favour from Farouk can yield both testimony and a plate. Repair the winch to get a diversion. A paid crew can require a witness log. An ambush costs time and money but leaves the page and keys. A coded copy protects the locations.
7. **The shaft.** Optional. Three levels lead to an empty niche. Owl, eye, serpent, lion opens the older seal. A mistake can injure you. Rest or ask Hana for help. The bronze seal stays optional.
8. **The store.** Slit, break or witness the seal. Hana’s wax can hide the cut. A crate of sherds hides a green scarf, a leather codex and a petrol receipt. Four passengers. Five fares. Miriam asks the finder to take the book to Father Bishoy in Cairo on Thursday night.
9. **Leaving.** Every player can take the quarry road, call Amira or meet the driver. A corroborated account can bring the minibus. Each offers two personal decisions. These routes begin the next chapter under different circumstances. None chooses the fate of the Library.

## SIDE QUESTS

| ID | Name | Giver | Summary | Outcome |
|---|---|---|---|---|
| SQ-01A-01 | The Rais's Son | Rais Abdallah | Mina owes Hagg Sayed, a Nazlet el-Samman stable owner, 1,500 EGP. Pay it, let Mina use part of the darts winnings, direct Hamid’s fee to him, or **race Hagg Sayed** on his old grey mare at the camp gate (three choices during the race decide it) | Rais +15, and the Qufti family owes you (Ch10). Riding XP |
| SQ-01A-02 | Hana's Conservation | Hana | Bring her three painted sherds. The flicks join into an ibis | Hana +15, **conservation wax** (reseals the find store), and **Hana's valuation** (+20% on sieve finds and the sherd set) |
| SQ-01A-03 | The Tea Boy's Secret | Saber | Pour a perfect glass (**tea minigame**), and he tells you Lindqvist burned papers in the site-office bin | **Half-burned papers**: Vasse transfers, and "Dr. Hale's cooperation is no longer required" (a Radwan proof item in Ch4) |
| SQ-01A-04 | The Truck of 1926 | Exploration | The Harvard–Boston Expedition truck: a diary in the glovebox (an old woman with a lamp at the shaft, "one of the Keepers"), and **four relics** round it for the detector: a Kodak camera, a trowel, a brass find tag, and a glass-plate photo of the crew with a boy who is the Rais's grandfather | 600 EGP, Ministry +5, and showing the Rais the photo (Rais +12) |
| SQ-01A-05 | Supply Line Blues | Uncle Hamid | The skip line's coupling pin sheared. There's a spare in the sorted crates | Take 1,500 EGP, settle Mina’s debt if open or buy supper for the crew |
| SQ-01A-06 | Miriam's Caches | The detector | Some of the buried caches are Miriam's (orange survey tape): 1,200 EGP, **her spare phone** (one number: "A.S."), field glasses, her old rucksack (16 space) | Money and gear. **Calling "A.S." from the phone** reaches Amira early (Amira +12, and the legal exit remembers the promise) |
| SQ-01A-07 | Darts Night | The dartboard | A 200 EGP stake. Beat the Rais's 132 (**darts minigame**) | 2,000 EGP, and a nickname ("Abu Ramy") |
| SQ-01A-08 | Bosta | The camp dog | Win the camp dog over (ear scratches, dates) and she follows you. Teach her to sit and give a paw | A companion for the night, who barks at the midnight car and growls at Lena |
| SQ-01A-09 | Pharaoh's Lentils | The fossil pavement | Five nummulite fossils ("the lentils of the pyramid workers", Herodotus) | Excavation XP, lore |
| SQ-01A-10 | The Lamp at the Tomb | The old woman at the sheikh's tomb (night only) | She knows where Miriam is ("somewhere safe") and gives you a painted tile: a lamp in a doorway, the Keepers' sign | Keepers +5. The first Keeper shrine tile (shrine travel in later chapters) |
| SQ-01A-11 | The Looters' Pit | The workers' cemetery | Fresh robbers' digging. Take the faience Eye of Horus they missed, or leave it for the Ministry | An amulet, or Ministry +3 |
| SQ-01A-12 | The blue cup | Blue paper on the main road | Trace the water line to the south bank of the oasis | A working tap for the crew or emergency water |
| SQ-01A-13 | Behind the camera | Red envelope by the rails | Inspect the tripod foot at the truck | Give Salma Fahmy credit with the crew or at the museum |
| SQ-01A-14 | The silent bell | Violet envelope at the east turn | Examine the wire under the watchtower | Show Farouk the cut or let Hana follow it |
| SQ-01A-15 | A place at the table | Three survey rubbings | Align three sheets to find a tin at the ruins | Leave directions for the next arrival or carry Miriam’s route around the checkpoint |
| SQ-01A-16 | The last shift | Scaffold by Trench A | Climb, push the counterweight, operate the winch and crawl through the cut | The crew get the shift register or the Ministry receives the survey. A quiet crossing earns extra experience. |
| SQ-01A-17 | The third little shadow | The dry wadi | Follow prints, watch the den and look for the smallest kit | Protect the den from passing drivers or keep Miriam’s sketch. |

## PLACES (discovered on first visit; the watchtower reveals them all)

| Place | What's there |
|---|---|
| The Director's Camp | Miriam's tent, Hana's table, the date palm, Bosta's home by the fire |
| The Workers' Camp | The Rais at the fire (**the brazier's fire and its sound**), the dorm, the site office, the kettle, the cooking table, darts, water barrels |
| The Dig Zone | The dig shed, the find store, the survey shaft, Petamun's old seal |
| Trench A | Lindqvist's trailer, the trench, the scaffold, Mounir’s generator and lamp workshop |
| The Old Ministry Post | Ministry building and restricted motor pool in the east |
| South checkpoint | Farouk’s booth at the junction and the south shuttle stop |
| Camp Gate | Taxi arrival, Giza sign, main shuttle stop and road to the director’s tent |
| The Caravan Yard | Hagg Sayed and his horses, traders and the nearby supply line |
| The Oasis | Pool, well (drink), canteen |
| The Old Village | Mud-brick ruins, the fallen lintel |
| The Spoil Field | The sieve (Trench B's key) |
| The Dry Wadi | Acacias, camel bones |
| The Lookout | The cairn |
| The 1926 Truck | The Harvard–Boston truck and its relics |
| Bedouin Shelter | A goat-hair tent, a hearth with brass coffee pots, and a couched camel |
| **The Old Quarry** | The limestone knobs, and **the mason's marks**: "The Drunkards of Menkaure" in red ochre (a real Giza gang name), and a later eye-in-a-house mark that matches the Codex's margin (pays off with Bishoy in Ch2) |
| **The Workers' Cemetery** | The pyramid builders' tomb chapels (found 1990), a false door with Petety's real curse (needs Hieroglyphs 2), and the looters' pit |
| **The Sheikh's Tomb** | A whitewashed village saint's shrine. At night, the old woman with the lamp |
| **The Watchtower** | An old antiquities-police tower. Climb it (Climbing XP) and every place goes on your map. With the field glasses, you see a car waiting by the Osiris Shaft |
| **The Builders' Ramp** | A construction ramp with sledge ruts, and the history of the ramp debate (Hatnub, 2018) |
| **The Fossil Pavement** | Find the teal shelter on the road east of the entrance. Chip the limestone and brush each of the five numbered nummulites clean. The tray fills as you work. Return to the tray for a rubbing and the journal entry “A sea under the sand”. |
| **The Mess Tent** (V4.1.2) | An army marquee north of the director's camp: trestle table, benches, tea urn |
| **Hana's Tent** (V4.1.2) | A round canvas tent with an awning |
| **Miriam's Camp Kitchen** (V4.1.2) | Stove, gas bottle, cooler and mugs on a kilim beside her tent |
| **The Tool Rack** (V4.1.2) | In front of the dig shed; a wheelbarrow kit at the east trench |

## PEOPLE (besides the main cast above)
- **Bosta**, the camp dog: a sandy baladi dog, one ear up and one flopped, named for the
  post van she arrived in. She has her own routine and can follow you.
- **Hagg Sayed**: horse and camel owner from Nazlet el-Samman, and moneylender. He holds
  Mina's debt.
- **The old woman with the lamp**: at the sheikh's tomb, at night. Kind and unafraid. A
  Keeper, though nothing on screen says so.
- **The cook**, **Gamal** (night shift), the workmen.
- **Sergeant Ashraf Galal** *(addition, P0.53, at the owner's request)*: the man by the white
  Ministry Land Cruiser at the guard post. Ministry plates, police boots: Tourist and Antiquities
  Police, writing down who comes and goes from Miriam's tent for "a colonel in Cairo" (Radwan,
  never named here: "not a bad man, a tired one"). Bring him a glass of tea and he reads his log of
  the night Miriam left (23:40 to the find store with the green-scarf bundle, out without it;
  00:30 the black Land Cruiser, a woman in the back, Miriam got in by herself), which backs up
  Hana and Farouk (`c1a_watcher_log`). You can photograph him (`c1a_watcher_photo`, an item).
  **For Ch2 to use** (a suggestion, not yet a rule): in the Radwan interview, the photo shows him
  you know his men were watching Miriam. It doesn't change his conscience points unless the
  owner decides it should.

## SYSTEMS HERE (see `06_SYSTEMS.md`)
- **The clock:** the chapter runs one night, 20:30 to 04:40. After the chapter-end card, the
  clock runs free (a 48-minute day): dawn, full day with a moving sun, and dusk.
- **Skills and XP:**
  - Excavation (digging, sieving, finds, fossils, relics)
  - Hieroglyphs (the seal, the false door, the mason's marks)
  - Coptic (the red stake)
  - Greek (the seal's name, the Codex)
  - Arabic (every real conversation with an Egyptian speaker)
  - Photography, Stealth, Climbing, Riding, First aid
- **Thirst and hunger:**
  - Water comes from the well, the water barrels, the canteen and tea.
  - Food comes from the cooking table (lentils) and dates.
  - At empty you can't sprint.
- **Failure states:**
  - The old seal's dart **injures** you, so you limp until Hana patches you or you rest.
  - Slipping into the tent behind Lena's men gets you **knocked out**. You wake by the
    workers' fire 1.5 hours later, injured. **They take the cash in your wallet** (up to 1,000
    EGP, so it looks like thieves, never so much you can't pay the men's wages) and **photograph Miriam's notebook page, but leave it with you**
    (`lena_has_page`: whoever they work for now knows about the shaft). They never take
    anything you need for a task.
- **The phone (P):**
  - Map, with tasks and places found
  - Messages (the department's welcome; an unknown number at midnight, from the people in the black car: "Stay in your tent tonight, Doctor. Whatever you hear.")
  - Contacts and calls
  - Bank, with a ledger
  - Skills
  - Notes (J also opens the notes)

## JOBS
- Sieving at the spoil field (3 heaps; Excavation and Hana raise the pay)
- Detector sweeps (caches and relics)
- Painted sherds (8, with a bounty for the set)
- The darts tournament

## SECRETS
- The bronze seal of Petamun (step 7)
- The painted sherds form an ibis (a deniable Thoth hint)
- Miriam's bookmarked Setne story in her tent: *"Coptos. The river. Why always the river?"*
  It pays off in Ch10
- The mason's eye-in-a-house mark (Ch2)
- The car by the Osiris Shaft, seen from the watchtower through the field glasses

## VISUALS

- **The interiors (P0.70).** The 22 rooms preserve the existing entrances, invitations and puzzle routes. The restored ibis appears on Hana’s display. Another screw beside Miriam’s desk can give away a search, and the dorm board changes with the payroll outcome. In the west cistern, the lights along the steps come on when the mechanism is solved. These are visual reminders. The player can miss them without losing a clue or a route.
- The Al Ahly poster is on the dorm wall next to the east locker. The player can now stand in front of it and read the original inspection text.
- **The old quarry (V4.0.1).** The rock knobs are the limestone the pyramids were cut from:
  weathered crowns, and cut faces stepping down in terraces with half-cut blocks, wedge
  sockets and spoil.
- **The 1926 truck (V4.0.1)**, **the find store (V4.0.1)**, **the brazier's fire (V4.0.3)**,
  **Bosta, the turning loop, the Bedouin camp, the site office front (V4.0.4)**.
- **The new places (V4.1.0):** tomb chapels, the maqam, the watchtower, the ramp, the fossil
  pavement.

## LEAVING

The end card records the departure and offers free exploration or a return to the title. `Game.story.flags.c1_handoff` freezes the state that a future Cairo chapter should read. The playable story ends here. See [the departure records](../03_CHOICES_AND_FLAGS.md) for the eight approaches and [the Cairo design](ch02_cairo.md) for their consequences.
