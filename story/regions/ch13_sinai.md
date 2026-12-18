# CH13 — SINAI (missable, with fallback)

| | |
|---|---|
| Act | III (convergence) · story plan |
| Biome | High granite mountains, deep wadis, Bedouin orchards hidden in the ranges, a 1,500-year-old monastery, turquoise-mine plateaus |
| Size | Large |
| Main / side hours | 3 / 4 |
| Revisit | ↺ once unlocked (until Ch14 begins) |
| **Access (⊘)** | `rel_bishoy` ≥ 30 **or** a Jebeliya escort (Bedouin ≥ Trusted, or SQ-13-01). Otherwise **RESTRICTED** ("Checkpoint: foreigners need an approved guide" / "Monastery closed to you"). **Fallback:** the Gebali's stolen **Serabit squeeze** (Ch9) gives the same final-lock half, and the convergence plays in Aswan and Luxor before Ch14. Vasse gets a copy too (an ambush in Ch14) |
| Real places | **St. Catherine's Monastery** (founded under Justinian in the 6th century; its library is one of the oldest working libraries on earth; home of the **Codex Sinaiticus** until most of it went abroad in the 1840s–50s; more leaves were found in a sealed room in 1975), the **Jebeliya** Bedouin (the real monastery-guardian tribe), **Mount Sinai (Jebel Musa)** and its night climb to sunrise, **Serabit el-Khadim** (the temple of Hathor, Lady of Turquoise, and the mines with the **Proto-Sinaitic inscriptions**, the ancestor of nearly every alphabet), **Wadi Mukattab** (the Valley of Inscriptions) |

---

## ARRIVAL
By road from Sharm, or the long desert road from Cairo through the Suez tunnel. Father
**Bishoy** is home: in the monastery, he's lighter and happier, and full of jokes. The
Jebeliya's **Sheikh Mousa** runs the guides and the mountain.

---

## MAIN BEATS

1. **The monastery library.** Find a sixth-century copy of an older letter from **a pupil of Petamun**. The pupil wrote soon after the flight from Alexandria. The later copyist left a date beneath the text. Both documents belong to the fiction. Read it with Coptic 3 or ask Bishoy to read. *“Two halves. One in the house of the goddess. One where miners wrote to the Lady, in letters before letters.”* Beside *house* someone has pencilled *“now underwater”* in modern Arabic. The other half is at **Serabit el-Khadim**.
2. **Miriam's rescue** (if `miriam_taken`). Wael, Lena or Bishoy's Jebeliya contacts find
   Vasse's desert camp in an abandoned manganese-mine town on the Gulf of Suez coast. It's
   a night **rescue mission** with your chosen ally.
   - **Success:** Miriam chooses her own future from your earlier talks: `miriam_state` =
     `saved` or `keeper`.
   - **Failure:** she's lost in the escape if trust is low (`dead`), or recaptured if trust
     is high (she's at Ch14 as Vasse's reader, rescuable there).
   - **If she is the Claimed person**, a failed rescue ends with the empty coat and the tracks leading out. Resolve her disappearance through *The Weighing*. Keep `lost` for a final loss to the Book. Never resolve her death twice.
   - If the Keepers hid her, play the same conversation about her future at a safe meeting instead. If a promised handover from Ch8 fell due while the player was away, honour it before choosing the site of this reunion.
3. **The Weighing** (SQ-13-W, opened track with someone Claimed). **The Claimed, stage 3 (Vanishing):** the
   night after you arrive, the Claimed walks out into the mountains. Follow their tracks
   (Bedouin dialect helps, and so do Aisha or Mousa) to the **temple of Hathor at Serabit**,
   where you find them standing in the dark among the stelae, talking to someone who isn't
   there.
   - **Bring them back.** Follow the plan they chose in Aswan. Call out a shared memory, using only scenes they lived through. Give them time to answer. If the player missed the ferry dream, read the directions back to them one step at a time. A successful return keeps them with you until Ch14. A miss brings them to the water gate instead. Neither resolves the claim. A prisoner, if affected, leaves tracks from the place of confinement. Reuniting them with their escort preserves any outstanding sentence.
4. **Serabit el-Khadim** (a big climb and puzzle zone). Climb to the plateau temple of
   Hathor, with turquoise-mine mouths in the cliffs.
   - **THE ALPHABET LOCK:** in a mine gallery are the real Proto-Sinaitic signs (an ox head,
     a house, water, a snake). You must turn pictures into sounds, the same step that
     invented the alphabet, and spell the word Petamun chose. The real inscription *l-b'lt*,
     "to the Lady," is the solution. It's a clever, learnable puzzle.
   - Behind it lies the **second half of the final lock**. Save the solution as `ch13_key_source = serabit`. If the player struggles, illuminate the corresponding outline in the copyist's drawing and let them rotate one letter at a time.
5. **Lena's choice** (automatic from `rel_lena`) → `lena_choice` ★. That night, in the
   monastery guest house:
   - **Defect (≥ 50):** she walks in unarmed and lays her pistol on the table: *"I'm done."*
     She becomes a combat ally. With romance (Bonded), `rom_lena`.
   - **Neutral (0–49):** she leaves a note (*"Bavaria. Don't write."*) and quits. She's gone
     for the rest of the game.
   - **Betray (< 0):** she takes what matters most. **The Book** (opened track) or **the
     final impression** (sealed track). Chase her: **SQ-13-M "The Monastery Road"**, a
     night jeep and camel chase through the wadis. Succeed and you get it back. Fail on the
     opened track and set `vasse_has_book` for the last recovery attempt. Fail on the sealed track and
     Vasse has the key (an ambush in Ch14, but still winnable).
6. **Sunrise on Mount Sinai** (the calm before the end). The night climb up the 3,750 Steps
   of Repentance (real) with everyone who's still with you. At the summit at dawn you get
   **the last conversations** with the allies still present. Someone in hiding may leave a letter. Never conjure up the dead, jailed or estranged. It's the last chance to
   raise affinity, and to **equip your allies** (buy them gear, see Ch14).
7. **The phone rings.** Amira, Radwan (if honest), Hagg Mahmoud or Sitt Meret. *“Vasse is at Giza.”* When no ally will call, a shot of the floodlit plateau on the morning news shows the Foundation truck backing up to the fence.

## If the mountain road is closed

Ask for the Jebeliya escort **at the approach**, before the checkpoint. If the player chooses the squeeze, loses a guide or never travels east, keep the map of Sinai closed and use these scenes instead. This route works even if the player left immediately after Philae.

1. **Aswan, the ferry steps.** A missing Miriam is being moved north. The transfer docket reaches the player through a contact or a torn duplicate at the freight window. Intercept the transfer at the loading bay before the vehicle leaves for the coast. Use the same rescue outcomes and conversation as on the mountain route. With nobody to assist, delay the loading ramp and use the pedestrian gate. If Miriam is safe, receive her decision through the hall instead.
2. **The Weighing**, only when due. At the Nile bank follow the wet prints to the steps marked on the map. If the player has visited the lake, route the return flight through Aswan before heading for Luxor. The launch is drifting out. Put the line over a bollard and talk across the gap. A missing personal memory never disables the directions they gave in Aswan. This resolves SQ-13-W exactly once.
3. **Luxor, the copy.** Use the 1905 Serabit squeeze from Hagg Mahmoud's safe. If he is exiled, the family is hostile or the safe won't open, the survey archive holds a contact print of the same paper. Match the torn corners against a reversed negative on the light table. The clerk helps after two misses. The print supplies the impression. Set `ch13_key_source = squeeze`. Vasse made his own copy, so his men will be ready at Giza. Nothing here can alter the Philae plate.
4. **Lena at the landing.** Run exactly the same affinity test as in the monastery guest house. A defector walks up the gangplank unarmed. A neutral Lena leaves the note under a tea glass. If she betrays the player, pursue her service car along the quay in SQ-13-M. Cut across the market on foot if no driver remains. Losing the impression leaves a recovery at the Giza survey board. Losing the opened Book sets `vasse_has_book`. Winning back a key cannot recover a box already aboard Vasse's ship.
5. **Dawn aboard the *Hathor*.** Give the same time for conversations, purchases and the calls below. The boatman waits until the player closes the journal.

### Before the morning bus

At the monastery guest house, a man is repairing a travel case with a bookbinder's needle. His seat on the morning bus is paid for. Put the **folded proof** from Siwa on the bench opposite him. The seal is still good. He opens the envelope himself.

> **Bookbinder**  
> I told her if she took her own wedding picture she'd have to run very fast.

He has time to show you the **bindery above the laundry**. Help him fold a guard around the photograph. A line of tiny breaks in the boards of an old book comes into view in the work light. Fit a paper strip behind the breaks and lift it out. The holes make a row of little doorways. It was a child's first try at stitching. His sister taught him the same way. Fold the strip into your notebook.

He leaves when the party starts the sunrise climb. The spool on the guest-house bench is empty when you come back. Without the sealed envelope he finishes the repair over tea and keeps the bindery locked. A delivery missed by taking the Luxor route can still go by post. The bus journey, invitation and lesson belong to that evening.

**On the squeeze route**, the archive registrar is feeding a contact print through a dryer. With either the **paper profile** or the **sample binding** from Kamal, she recognizes the packing mark. Stay to turn the handle while she unrolls a second strip of negatives. Look behind the well-known survey crew and see children passing a sheet of paper out of shot. One last exposure catches the child operating the shutter. On the next morning the negatives are back in cold storage. Give every visitor the key impression before this scene.

## The Second Column · Who will keep a copy?

At either dawn, if Fatma gave you the envelope, turn it over. Draw a goal between two piles of stone, or on deck between two coils of rope. Send her a photograph of the empty goal. She sends back one word. *“Wider.”*

Before leaving either dawn scene, lay out the day sheets on a blanket. The phone keeps sliding down the slope. On the boat, Ramzi wedges it level with a folded menu. Give the player the list of corrections they made, including uncertainties left in. They can review the consent terms of the first account and every later deposit.

> **Player**  
> If I take this down there and I don't come back up, who else has it?

Collect the replies as **`ch13_column_pledges`**, a set of distinct groups. Resolve it after the last conversations and before the trip to Giza. Show only voices that can answer. A colleague may deliver a prior commitment. Keep unanswered lines blank. Don't display an ending prompt, a progress bar or a threshold.

| Group | When a commitment exists | What the player hears |
|---|---|---|
| `field` | Mahrous survived Tanis **or** the family holds `ch10_qufti_copy`. | Mahrous counts forty into the phone. If Quft also has a copy, his voice stops halfway and another voice finishes. With Quft alone the aunt reads the actual count and leaves the witness line blank. |
| `river` | The Nubian Museum received the Philae records, **or** `ch12_memory` was approved, **or** `ch12_left_in_place`. | A registrar answers from Aswan or a chair scrapes as Hajja Fatma takes the call. Use only approved audio. The keeper of the river catalogue asks who will answer requests to see it. |
| `readers` | Bishoy or Amira at Trusted or above and willing to vouch for the edition. A permanent break rules out Amira. | A reader circles one word on a proof sheet. *“I'll vouch for my reading. If you want me to vouch for yours, send me the page.”* |

With two or three different groups, offer [shared stewardship within Discovery](../04_ENDINGS.md#the-second-column) (`bc3_library = reveal`) on either track. Count a group once, however many people speak for it. The Qufti copy and Philae museum deposit suffice on any opening. A single field or river pledge can support local custody under **Burial** if the Keepers are Hostile. Resolve who keeps each record at Giza.

If nobody replies, let the player fold the sheet and put it back in their pocket. Once the party sets out, loss of a signatory cannot erase a copy already in another person's hands.

**Handoff to Giza.** Keep [the fate of the Book](../04_ENDINGS.md#at-the-water-gate) separate from the four outcomes for the archive. Reading as the Scribe, returning the Book and burning the Book happen within the story. Only burning the Library produces **Fire**. If Vasse takes the Book and keeps it through the final attempt to recover it, resolve **Sale** without a payment. Otherwise apply the ordinary archive choices and fallback rules. No missed invitation, keepsake or pledge can halt the descent.

**Leaving.** Go to **Ch14 Beneath Giza**. The point of no return is at the winch. Keep the surface save separate.

---

## SIDE QUESTS

| ID | Name | Giver | Summary | Outcome |
|---|---|---|---|---|
| SQ-13-M | **The Monastery Road** | Auto (if Lena betrays) | Step 5 | `vasse_has_book`, or you recover the key |
| SQ-13-W | **The Weighing** | Auto (opened track with a Claimed person) | Step 3 | Keeps the Claimed alive to Ch14 |
| SQ-13-01 | The Jebeliya Escort | Sheikh Mousa | Meet Mousa at the approach before the checkpoint. Bring back a lost goat herd on the public side and share bread | The Sinai access fallback, and Bedouin + |
| SQ-13-02 | The Bush | A monk | The monastery's famous bramble (by tradition, the Burning Bush). A cutting is stolen; find it | `rel_bishoy` +, and Coptic XP |
| SQ-13-03 | The Lost Leaves | Bishoy | In 1975 monks found a sealed room of forgotten manuscripts, including Codex Sinaiticus leaves (real). Help Bishoy catalogue a box never studied | Greek and Coptic XP, and a Petamun letter (collectible) |
| SQ-13-04 | Mountain Gardens | A Jebeliya gardener | The Jebeliya's hidden high orchards (real). Carry water and fix a stone channel | Food supply, and Bedouin + |
| SQ-13-05 | The Valley of Inscriptions | A tour guide | **Wadi Mukattab**'s rock graffiti in many scripts (real). Photograph ten | Collectibles, and Hieroglyphs XP |
| SQ-13-06 | Turquoise | A Bedouin miner | Modern turquoise mining (real, small-scale). Mine and sell a stone | Money, and a gift for your romance partner |
| SQ-13-07 | Bishoy's Laboratory | Bishoy | He was a chemist. Compare the ink with dated samples. The result supports a period and leaves the exact year open | Excavation XP, and one line in the Discovery epilogue |

## JOBS
- Mountain guiding (the night climb)
- Turquoise mining
- Orchard work
- Photography

## SECRETS
- **The charnel house** (real monastery ossuary): a Keeper shrine tile, #11
- **Serabit's sealed mine:** an Egyptian mining expedition's lamp and tools (Major)
- **Mount Sinai's chapel of Elijah:** a Petamun letter collectible

## DAY / NIGHT
- The night climb starts at 2 am.
- The monastery is open to visitors only in the morning.
- Serabit is hot and exposed by day, and freezing by night.
