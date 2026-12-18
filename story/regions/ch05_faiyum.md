# CH5 — THE FAIYUM

| | |
|---|---|
| Act | II · story plan |
| Biome | An oasis basin: a huge salt lake, farmland watered by ancient canals and creaking waterwheels, desert escarpments, a fossil valley |
| Size | Large |
| Main / side hours | 2.5 / 4 |
| Revisit | ↺ |
| Real places | Faiyum's **waterwheels** (sakias), **Lake Qarun**, the **pyramid of Amenemhat III at Hawara** (site of Herodotus's Labyrinth), **Tunis pottery village**, **Qasr Qarun** temple, **Karanis** (Kom Aushim), **Wadi el-Hitan** (the Valley of the Whales, a UNESCO fossil site) |

---

## ARRIVAL
The Act II opening cinematic: the road off the desert drops into a green bowl, and the
waterwheels groan. The state depends on `bc1_side`:

| `bc1_side` | Who's in the Faiyum |
|---|---|
| Ministry | Amira travels with you on permits. Vasse's hit squad is already in the region |
| Vasse | A Foundation Land Cruiser and stipend. The Keepers are watching and hostile |
| Gebali | A Gebali safehouse in Faiyum city. Police patrols looking for you |
| Alone | Everyone, a little |

---

## MAIN BEATS

1. **Miriam's car.** A tip leads to her rental car, abandoned at the desert edge south of
   the lake. Inside: fuel receipts from **Bahariya** dated *after* she vanished, and a
   drawing of an ibis. *(This sets up Ch6.)*
2. **The Keeper warning** (the staged event). In **Tunis village**, the potter **Sayed**
   invites you in for tea and, while shaping a pot, tells you plainly: *"Stop. You don't
   know what's in the last box. We've kept it closed for sixteen hundred years."* This is
   the Keepers' first contact.
   **`ch5_keeper_warning`** ★: listen (Keeper shrine fast travel unlocks now), threaten
   him, or report him.
3. **Finding the Labyrinth.** At Hawara, the mud-brick pyramid of Amenemhat III stands
   beside a waterlogged field of limestone chips. That's all that's left of what Herodotus
   called greater than the pyramids (real). The cipher grid, laid over the field, marks
   an entrance under a canal culvert.
4. **THE LABYRINTH OF HAWARA** (the biggest puzzle dungeon of Act II):
   - **Structure:** twelve courts, like Herodotus described, laid out in three water
     levels. The whole place is a **water-level machine**: opening sluices floods some
     courts and drains others.
   - **The player must:**
     - Map the courts (the phone drawing tool)
     - Route water to raise timber pontoons faced with thin slabs of stone
     - Read Hieroglyphs-2 plaques naming the old nomes, or fit the matching reliefs on the survey plan. The second route takes an extra sluice cycle.
     - Avoid "the crocodile rooms," where sacred-crocodile mummies stand in the shallows
       (Sobek was the Faiyum's god, which is real)
   - **Enemies by `bc1_side`:** Vasse's squad (stealth), Keeper saboteurs (they flood your
     route), or police.
   - **An optional wing** with Dr. Rania's trapped student (SQ-05-03). The rescue route stays open from either side of the ledger room below.
5. **House 3.** In the central court: **110 scrolls** of mathematics and astronomy (the
   narration names lost works, such as Eratosthenes's lost geography). Petamun's second
   letter says the next House *"opens only to the Word of Amun, where the son of Amun was
   named."* That means **Siwa**, where Alexander was named son of Amun.
6. **Petamun's Coptic notes** (need Coptic 1, or Bishoy by phone at Warm): the Word of Amun
   is a **spoken key**. They recommend hearing it at Siwa. If neither reading is available, play Miriam's practice recording from the rental car. It ends with her asking where else the seven tones were kept.
7. **The lake night** (romance-eligible). At Lake Qarun at sunset, if `rel_amira` is
   Bonded: `rom_amira`. Otherwise it's a quiet talk about Miriam with whoever is with you.

## The Second Column · The bread account

At the last sluice before House 3, the player hangs the Tanis tag on a peg to free both hands. Forty rolls, with Mahrous's signature, or seventy with a blank line. The wooden tally beside it lists **110** titles in groups of ten. Its narrow right edge has eleven marks. Try entering eleven in the water gauge. The water rises to a red notch and the overflow knocks a little shutter open.

Two old inventory sheets are laid back to back across the shutter, ink transferring from one onto the other. The advancing damp darkens the lower edge. The phone has time to take a survey image of one side before the shutter closes. Preview both sides, pause the water while reading and choose which gate to lower.

| `ch5_margin` | What the player sees | What changes |
|---|---|---|
| `faces` · “I want the titles in order.” | Lower the west gate. The phone joins the rows into a plan of the dry ledges. | Take the upper walk past the crocodile rooms. In Hermopolis, match a word on the optics list against a correction to a medical title. |
| `backs` · “Turn it over. Somebody's been paid.” | Lower the east gate. The ink on the reverse comes into focus. *Taesis, field hand. Bread for three nights.* Someone has ticked the bread and left the next line open. | Go out through the work passage beside the student's wing. In Hermopolis, the loop on the final letter of *bread* identifies a second hand. |

Set the gauge to **ten** rolls per group. Both routes uncover the setting. After a second miss the gauge itself shows ten little cuts under one long stroke. A wrong turn drains back to the ledge. Save the photograph to the journal. It stays a fragment, even after the gates reset. The next time you return the two sheets have stuck together.

### Two places to eat

Follow the sound of crockery as the gate descends. The counterweight lifts a service hatch on the **dry** side. The other opening disappears below the waterline.

- With **faces**, crawl out above the crocodile rooms into a **daylight workshop**. Set a polished bowl at the right angle and a strip of sunlight grazes a bread mould. Trace the relief of a man's face, the same man at three ages. Take a **raking-light photograph** for Kamal.
- With **backs**, climb into the **bakers' loft** above the work passage. Feed a loose length of cord through the surviving knot holes of a tally board. A hanging tray comes level. Beneath it, the day's flour allowance goes up on the nights when two children came to help. Take a **knot diagram** for Kamal.

Once you equalize the courts to leave, the counterweight settles and the hatch closes under several feet of silt. On a later dive the crockery can still be seen through the grille. Leave the student's rescue, the gauge and the lake exit accessible from both walks.

At the lake, a companion reads out the eleven marks, slowly. If alone, let the player tap the groups on the phone. The sound continues under the first shots of the road.

**Leaving.** Take a 4×4 or hire a jeep southwest to Bahariya in **Ch6**. Youssef refuses to take Nefertiti onto the sand. Short of money, ride with the supply driver for a turn unloading at Bawiti.

---

## SIDE QUESTS

| ID | Name | Giver | Summary | Outcome |
|---|---|---|---|---|
| SQ-05-01 | The Singing Wheels | A farmer | Repair three waterwheels (carpentry) before the irrigation day | Village rep, and free food and lodging |
| SQ-05-02 | Sayed's Kiln | Sayed (if you listened) | Fire a pot the Keeper way: your pot bears a Keeper sign | Keepers +10, and a **Keeper hall** under the workshop (Trusted) |
| SQ-05-03 | The Student in the Water | Dr. Rania Khalil | Her student went into the Labyrinth's flooded wing. Find him | `ch5_student`: Rania's fossil jobs, and she appears at *The Discovery* |
| SQ-05-04 | Whale Valley | Dr. Rania | Map fossil whale skeletons at **Wadi el-Hitan** (real) and stop fossil poachers | Photography and Excavation XP, and a big reward |
| SQ-05-05 | The Crocodile Priest | Echo quest (**opened track only** on revisit) / a sealed-track legend | A priest of Sobek's ghost at **Qasr Qarun**. On the sealed track it's a museum audio guide bug that "talks back" (deniable) | A Rare find |
| SQ-05-06 | Karanis Granary | Ministry archaeologist | Stop grain-store looting at **Karanis** (a Roman town, real) | Ministry +, and the looter joins your informants |
| SQ-05-07 | The Salt Harvest | A lake fisherman | Lake Qarun is saltier than the sea (real). Help with the salt harvest, and fish at night | Fishing, money |
| SQ-05-08 | Pots for the Market | Tunis potters | Sell pottery at the Faiyum Thursday market (a haggling minigame) | Money, Haggling XP |

## JOBS
- Fishing (Lake Qarun)
- Waterwheel carpentry
- Fossil survey (with Rania)
- Pottery market selling
- Guiding (desert-lake tours)

## SECRETS
- **The Labyrinth's hidden 13th court** (Herodotus says 12): the best loot in Act II, a
  gold Sobek crown (Major)
- **Medinet Madi's** crocodile nursery (real site): a Keeper shrine tile
- **Karanis coins:** 8 collectibles

## DAY / NIGHT
- The Labyrinth's water levels change at dawn and dusk (tides from the canal sluices).
- The Tunis market is on Thursdays.
