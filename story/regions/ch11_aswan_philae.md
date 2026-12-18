# CH11 — ASWAN & PHILAE

| | |
|---|---|
| Act | III · story plan |
| Biome | Granite cataracts and islands in a fast blue river, golden dunes on the west bank, colorful Nubian villages, and two dams |
| Size | Large (city, islands, villages, and a big underwater zone) |
| Main / side hours | 3 / 6 |
| Revisit | ↺ |
| Home base | The Hathor (moored at the corniche), or the **Nubian guest room** (buy, or free at Nubian Sworn) |
| Real places | The Aswan corniche, **Elephantine Island** (the Nilometer, the Khnum temple), **Gharb Soheil** and other Nubian villages, **Qubbet el-Hawa** (the Tombs of the Nobles), the **Unfinished Obelisk**, the **Old Cataract Hotel**, the **Monastery of St. Simeon**, the **Nubian Museum**, **Philae (the temple of Isis, rebuilt on Agilkia island)** and the **Graffito of Esmet-Akhom** (24 August 394 AD, the last hieroglyphic inscription), the **drowned original Philae island**, the **Aswan High Dam**, the Daraw camel market |

---

## ARRIVAL
The Hathor sails into Aswan through the granite boulders of the cataract. It's the most
beautiful arrival in the game. A felucca with a blue-and-yellow sail cuts across your bow,
and a woman at the tiller shouts something in Nobiin, laughing. It's **Nour**.

---

## MAIN BEATS

1. **The last hieroglyph.** At **Philae** (Agilkia), in the Gate of Hadrian, is the real
   **Graffito of Esmet-Akhom**, the last hieroglyphic inscription ever carved, dated 394 AD.
   Beside it, only visible with the Codex's cipher, is a mark: *"The house is on the island
   the goddess left."* The temple was moved in the 1970s, so the island the goddess left is
   **the original Philae island, now underwater** behind the dam (real).
2. **You need Nour** (the language gate; see `06_SYSTEMS.md` §3).
   - Nour won't take you past the First Cataract until **Nubian ≥ 1**. You learn through
     SQ-11-01 (Ustaz Karam's lessons), jobs with Nubian speakers, and songs at the
     guesthouse. **It's a 1–2 hour loop by design.**
   - She won't take you to the drowned island until **Nubian ≥ 2 and `rel_nour` ≥ 20**.
     You earn her trust through the Nubian side quests, and by respecting Hajja Fatma.
   - **Fallback.** Trade a deck shift for an unguided night crossing on a smuggler's boat with stronger currents. If the Gebali refuse, the maintenance launch takes an extra crew member in exchange for sounding the channel. Follow its numbered floats. A missed float restarts the run from the last buoy. Neither passage demands money, a language level or a permanent alliance.
3. **The night sail** (romance-eligible). Only on Nour's boat, she sings in Nobiin. At Bonded the player may answer her invitation (`rom_nour`). On the other boats the engine cuts out above the old village. Count the seconds until it catches again.
4. **House 6: the drowned island** (a big dive). The original Philae's foundations lie in
   murky water: toppled columns, the stubs of pylons, and a submerged priest's house.
   - **Puzzle:** a **mirror and light** chain. Carry a dive lamp to reflect off polished
     bronze mirrors the Philae priests left, and open a sealed chamber in an air pocket
     under the old temple platform.
   - **Inside, dry, by a miracle of engineering:** **80 scrolls** (the Philae priests' own
     records, the last centuries of the old religion), **Esmet-Akhom's letter**, and **one
     half of the final lock** (a bronze plate).
   - **On the opened track**, Petamun's margin notes in the Codex have *changed*. They describe [how a claim can end](../04_ENDINGS.md#the-claimed). Keep the drowned priests' records and the evidence about the copyist identical on both tracks.
5. **The Philae scrolls choice** → `ch11_philae`. Play **The correction** below. File the bronze plate with the keys before deciding where the records will go.
6. **Sickness**, opened track with a Claimed person. Their hands are cold, there's water on the floor and they forget your name. Afterward, they give instructions. *“If it happens by the river, meet me at the steps. If it happens up there, look for the broken pillar.”* Let them mark both places on the map. If separated, get their plan by telephone or via a trusted intermediary. Keep a copy with the person who took the call.
7. **Vasse takes Miriam** (the staged end of chapter). Wael or Lena (if she's warm to you)
   warns you. *“He needs someone who read the line on the gallery wall.”* Without a warning, a clinic car turns up at the wrong landing. That night, Vasse's men
   take **Miriam**, from your boat if she's with you, or from the Keepers' Minya hall.
   - **Unless** she stayed with the Keepers **and** Keepers ≥ Trusted: then they hid her,
     and Vasse's men come up empty (`miriam_state` stays safe).
   - Otherwise `miriam_taken` = true, and her rescue happens in Ch13.

## The Second Column · The correction

Put Esmet-Akhom's letter against the lamp. The writing underneath belongs to a discarded draft. One line is a complaint about a copyist who keeps sending things back. Two crossed-out words match the title from Hermopolis.

> *I have amended the title as Martha asked. It took less time than arguing with her.*

That is the first proof of who proposed the correction. **Named** puts a galley proof on the table, the question mark missing. Mark where someone quietly made your guess into a fact. **Trade** leaves a blank after *corrected by*. Write her name and cite the letter. With neither earlier card, the two drafts travel together. Let the player compare the actual strokes. Leave the disputed fare open for Giza.

The evidence lies under the dry seal of a case too heavy to swim out with. Run the sling up the guide line. Count eighty rolls on the landing. Before choosing, hear the custodian read the terms back.

| Recipient | Player line | What happens on shore |
|---|---|---|
| Nubian Museum | *“Keep your own catalogue. Tell me when I've spelled somebody's name wrong.”* | A registrar hands back a receipt in two languages, then asks which spelling you want for yourself. Nubian +25. A museum launch can take the player to the lake. The river catalogue has a home. |
| Ministry | *“Use the national register. Put the diving crew on the first page.”* | The truck waits until its driver gets a signed copy. At the next checkpoint the case number clears the player's gear. The truck's manifest lists the crew by their approved forms of credit. |
| Keep | *“I want to check every entry before I sign anything.”* | Lash the sealed transport cases into the *Hathor*'s study. At the next departure spend a watch with Ramzi drying the outer straps. The first edition in the journal has the player's corrections alone. |

Nour can challenge a decision only if she's there. A player arriving alone still meets the registrar. A participating repository can still stand for its catalogue if its representative later goes missing.

### The case that comes back empty

After the signatures, let the player follow the last trolley. Each recipient takes it to a different place. The diver on the next shift is waiting for its straps.

- **Museum.** In the **model room**, help the registrar turn a huge plaster island so the pier faces the right way. Beneath it are the cardboard roofs of Ballana. A child has drawn an extra building beside the school. The registrar gives you a **model maker's plan** to check with the family.
- **Ministry.** Ride the truck to the **weighbridge**. The tally runs one crate high. Help the clerk separate a stack of brass relocation tags stuck together with wax. One has been punched twice for a single school address. Take a **rubbing of the double tag**.
- **Keep.** Stay through Ramzi's watch. A retired ferryman recognizes the straps from the salvage runs. Row under the **old landing stage** with him. Marks cut into the timber show where a school bell had to be lowered twice to clear the deckhouse. He sketches the **bell's route** on the back of a menu.

The trolley returns empty when you leave the landing district. Its next trip belongs to the new shift. Missing the visit never costs the bronze plate, the crossing, the choice of recipient or the mother's key in SQ-11-02. None of these plans can unlock the family chest.

**Leaving.** Nour offers passage to **Ch12** with Nubian reputation at Trusted or above and `rel_nour` at Warm or above. A Nubian Museum deposit also opens Ch12 via a survey launch. Use the museum crew if Nour declines. Keep the choice to travel directly to **Ch13** by way of Sharm or to return to Luxor for the squeeze. On departure, check the gear manifest or the storage straps as promised above.

---

## SIDE QUESTS

| ID | Name | Giver | Summary | Outcome |
|---|---|---|---|---|
| SQ-11-01 | Speak Nobiin | Ustaz Karam | Nubian lessons: words, then songs, then a whole conversation with Hajja Fatma | Nubian skill (the Nour gate) |
| SQ-11-02 | **The Drowned Village** | Hajja Fatma (Nour's grandmother) | A memory project: record her memories of Old Ballana (drowned 1964), photograph the old family photos, and find her mother's lost house key in the museum stores | Nubian +25 toward passage with Nour, the family key and `ch12_memory` groundwork |
| SQ-11-03 | The Nilometer | An Elephantine guard | The real **Nilometer** measured the flood that set taxes. Read the old marks and settle a modern land dispute with them | Ministry +, a history lesson |
| SQ-11-04 | The Unfinished Obelisk | A quarry guide | The biggest obelisk ever attempted, abandoned when it cracked (real). Find the ancient workers' tally marks | Hieroglyphs XP, collectibles |
| SQ-11-05 | Tea at the Old Cataract | A hotel guest | A murder-mystery weekend at the hotel where Agatha Christie stayed (real) goes wrong: a real theft. Solve it in true Poirot style | Money, and a fun detective quest |
| SQ-11-06 | The Dancing Dwarf | A tomb guard at **Qubbet el-Hawa** | The real letter of the boy-king Pepi II to the explorer Harkhuf, begging him to bring home a dancer safely. Recreate the journey's route | Lore, and a great sweet story |
| SQ-11-07 | Daraw Camels | A camel trader | The real Daraw camel market: buy, sell, and race | Money, a camel |
| SQ-11-08 | A Nubian Wedding | Nour's cousin | (Nubian Sworn) Help with a three-day Nubian wedding: henna night, songs, the feast | Huge Nubian and `rel_nour` gain, and an epilogue photo |
| SQ-11-09 | St. Simeon's Walls | A monk (visiting) | Restore a fresco fragment in the desert monastery (real ruins) | Coptic XP, and `rel_bishoy` + |
| SQ-11-10 | The House Crocodile | Nubian kids | A family keeps a pet Nile crocodile (a real Aswan curiosity). It's escaped | A funny chase, and village +10 |

## JOBS
- Felucca fares
- Diving salvage (the dam lake shallows)
- Nubian guesthouse help
- Guiding (Philae, the Tombs of the Nobles)
- The Daraw camel market
- Fishing

## SECRETS
- **The Isis temple's hidden roof room** (real rooftop Osiris chapels): Keeper shrine tile #9
- **Sunken Philae collectibles:** 12 underwater carved blocks with priestly names
- **Kitchener's Island rare trees:** a botany collectible set

## DAY / NIGHT
- Philae has a Sound and Light show at night, and entering during it is easy.
- The Nubian villages are liveliest at sunset.
- Currents are gentlest before dawn.
