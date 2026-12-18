# CH9 — LUXOR (ancient Thebes)

| | |
|---|---|
| Act | II (finale) · story plan |
| Biome | The temple city on the East Bank; on the West Bank, green fields, then the bare Theban hills honeycombed with tombs |
| Size | **Huge.** The second hub of the game |
| Main / side hours | 3.5 / 8+ |
| Revisit | ↺ Always |
| Home base | **The dahabiya *Hathor***: Miriam's family's old sailing houseboat, crewed by **Captain Ramzi**. Upgradeable (`05_ECONOMY.md` §3) |
| Real places | **Karnak**, **Luxor Temple**, the **Avenue of Sphinxes**, the **Valley of the Kings**, the **Valley of the Queens**, **Deir el-Bahari** (Hatshepsut's temple, and the 1881 royal cache), **Qurna** and its hillside, **Deir el-Medina** (the tomb-builders' village), **Medinet Habu**, the **Colossi of Memnon**, **Carter House**, dawn balloons |

---

## ARRIVAL
You arrive by the sleeper train at dawn, or by boat. **Hassan** the calèche driver explains
Luxor's prices (see `05_ECONOMY.md` §1).

**Captain Ramzi** finds you on the corniche. He crewed Miriam's family dahabiya for twenty
years: *"The doctor would want you aboard. The boat is yours while you look for her, or
for what she was looking for."* **The Hathor becomes home base 2.**

**Qurna access by `bc1_side`:**

| `bc1_side` | Qurna |
|---|---|
| Gebali | Sabah el-Gebali opens Qurna and the outer tomb to you |
| Ministry | Permits open the West Bank officially, but Sabah is wary (SQ-09-01 helps) |
| Vasse | Vasse's men "clear" Qurna by force. **Hagg Mahmoud becomes an enemy**, and the tomb is reached through Foundation muscle |
| Alone | Win Sabah over through **SQ-09-01**. If the family refuses contact, follow the workmen's survey stairs during the raid. Her safehouses stay shut. |

---

## MAIN BEATS

1. **The robbers' history.** At Deir el-Bahari, the site of the 1881 royal cache, Hagg
   Mahmoud or Sabah (or a museum placard, if they're hostile) tells the story of the
   Abd el-Rassul family (real), then the secret one: in the 1890s the Gebali found the
   outer rooms of a tomb, and the Keepers came to them with a pact: *take the gold, never
   open the inner door.* For 130 years, they kept it.
2. **The Gebali split.** Karim wants to sell the inner door to Vasse. Hagg Mahmoud wants
   the pact kept. Sabah holds the balance. **`ch9_gebali_heir`** ★: back Hagg Mahmoud or
   Karim (see `03_CHOICES_AND_FLAGS.md` §7).
3. **Switch sides?** Once, now, before the House. `bc1_switched` (`02_FACTIONS.md` §7).
4. **The Qurna night** (the big staged set piece). Wael (if informant) or Ibrahim (if
   recruited) warns you: *"They go in tonight, after the last prayer."* After the last
   prayer:
   - If nobody can warn you, the lights on the hillside go out in sequence while the Foundation trucks climb the road. Follow the last work light.
   - **Vasse's team** (with Karim, if he was backed) storms the Gebali hillside to reach
     the tomb first.
   - **You go in during the chaos.** Stealth through Qurna's hillside houses and tomb
     shafts, with your chosen ally.
   - **`ch9_ibrahim_job`.** If Ibrahim came south, he offers to crawl through a gap. Play the choice below. A loud breach while he's inside is the only route to `ibrahim_fate = dead`. Resolve this before choosing the Claimed.
   - **Karim** risks the crossfire if the player backs Hagg Mahmoud. Let the player wave him across during the gap between volleys. If he falls, Sabah takes the survivors inside. Never use Karim as a later caller, guide or buyer after that.
5. **House 5.** Behind the Gebali outer rooms, the sealed inner door. It needs the Word of
   Amun and the Tanis grid. Hieroglyphs 3 reads the final line. With lower skill, rotate the copied signs against the repeated sequence on the other jamb. Reset only the unmatched sign.
   Inside: **120 scrolls** of geography (lost maps of the ancient world), and on a basalt
   table, **a cedar box bound in bronze**. The carving reads *“Who opens this pays the
   river's price.”* Transfer the band sign to the journal and copy the directions to Philae before anybody handles the box. Even a player who loses the original has the fifth impression for Giza.
6. > **BIG CHOICE 2: "OPEN THE BOOK?"** → `bc2_book_opened`
   > Let the player turn the box in their hands, read the warning again, break the band or wrap it up untouched. Keep the consequences out of the interface.
   > If she is here, Miriam argues from what she has learned. Any Keepers present ask you to leave the seal intact. Vasse's men are minutes away.
   > See `03_CHOICES_AND_FLAGS.md` §4.
   > **Special case:** if you backed Vasse at Tanis and never switched, **his team takes the box
   > sealed.** The choice is theirs. Set `vasse_has_book` and keep the sealed track. You can steal it back in Ch10 (SQ-10-M). His order is audible before the last opportunity to change sides.

   On opening the box, choose the eligible Warm or closer bond using [The Claimed](../04_ENDINGS.md#the-claimed) now. If nobody qualifies, leave the slot empty. Never assign a later acquaintance. The Inspector recognizes the Saqqara tomb from old inspection papers here and gains `ch10_tomb_known` on either track.
7. **The escape.** Down the hill with the box, or with the shipping tag if the Foundation has it, to
   the Hathor. Ramzi casts off in the dark.
   **Act II ends** with a cinematic: the dahabiya slides south under the stars. On the
   opened track, the ibises on the shore are following the boat.

---

## The Second Column · Sign out before you go

A woman with an electric kettle is reading the shift list at the last landing. Someone below has torn off the bottom to wrap a lamp.

> **Woman**  
> How many went in?
>
> **Player**  
> How many helmets?
>
> **Woman**  
> Twelve. One of them's on my kettle.

Bring up the player's working card from Hermopolis. **Named** lets you pick out Martha's cramped writing on a label behind a loose board. Slide the board along its runners so an adult partner can come through the dry passage and hold the inner gate. **Trade** gives the pattern of stitch holes. Find the same pattern on a label sketched beside a stair in the surveyor's plan. Take the winding stair and arrive above the patrol. Without a card or with a lost partner, wait for a generator change and slip down the work stairs. The capstan holds the gate in stages. Every approach works alone.

If Ibrahim is here he is already kneeling at the robbers' gap. A shot hits the lamp in front of him. Pause before he moves.

- **Send him back.** *“Take that list to the woman upstairs. She has to know who's still down here.”* He goes. While you work the gate, hear him calling each name. Later his list goes to the Quftis with all the corrections and his single addition, *“One kettle.”*
- **Take the shortcut.** *“Only as far as the bolt. Then straight back to me.”* He can lift the latch before the patrol returns. Show the danger of raising the alarm while he is inside. A quiet exit brings him back. If he dies, the woman upstairs has his bag. Let the player take it to his family. His earlier plans stay in the journal in the future tense.

The emergency stair can be used even after choosing a side, losing a companion or failing the stealth route. An exposed route costs the quiet approach. It never costs access to the House.

### The room behind the lamp rack

During the **first approach**, the generator coughs and one light stays on behind a boarded doorway. The working card determines which face of the wall you can reach.

- **Named, dry passage.** Hold Kamal's **paper profile** against the missing ear of a plaster head. Push the replacement cast in and the rack pivots. In a lamp keeper's cubby, warm a cold glass chimney in your palms. Soot reveals the names of three diggers who started a night school here. One signed his own name underneath a row of practice strokes.
- **Trade, winding stair.** Turn the **sample binding** inside out. Unlace a false backing in the linen room, then unwind an entire strip of a night school's exercise book used to patch a sack. Turn the strip over. The teacher has worked out how long it took each pupil to earn the price of a lamp.

The two rooms flank the same timber prop. The crew pulls it down when the inner gate lifts. Leave the fold of paper or the stitched sample in your bag if you came by a different route. Never use it to point out what the player missed. Whichever scene you found, you can take a **night-school rubbing** to Quft. The room is accessible solo. Set the capstan before examining the wall.

## SIDE QUESTS

| ID | Name | Giver | Summary | Outcome |
|---|---|---|---|---|
| SQ-09-01 | Sabah's Trust | Sabah el-Gebali | Qurna's matriarch tests you: repay a family debt, return a stolen family photo album, and eat at her table | Sabah opens Qurna and offers shelter before the raid |
| SQ-09-02 | Dawn Balloon | Mustafa | Fly at dawn and photograph the West Bank from the air: you spot the Gebali tomb's air shaft | An alternative entry route for step 4 |
| SQ-09-03 | Hassan's Horse | Hassan | Buy a horse (haggling), train it, and race on the West Bank track | A horse, riding XP, racing bets |
| SQ-09-04 | The First Strike | A Deir el-Medina guard | The tomb-builders' village held **history's first recorded strike** under Ramesses III (real). Find the strike papyrus fragment a smuggler stole | Ministry +, and a great history lesson |
| SQ-09-05 | Karnak by Night | A Sound and Light technician | Someone is stealing from the Karnak stores during the show. Catch them in the dark | Money, and night-permit access |
| SQ-09-06 | Qurna's Lost Houses | An old Qurnawi | The hillside village was demolished in the 2000s (real). Photograph what's left and record his memories | Gebali +, and a memory project for the epilogue |
| SQ-09-07 | Ibrahim Comes South | Ibrahim | Ibrahim runs to Luxor after you. Decide his future (school, apprentice, or send him back to Karim) | Records his choice if he survives the night. Only the apprentice is eligible for a claim |
| SQ-09-08 | Carter's Driver | Carter House caretaker | Howard Carter's chauffeur (fiction, 1920s) left a diary about a tomb Carter never reported | Lore, and a Major find in the Valley of the Kings' side wadi |
| SQ-09-09 | The Cruise Boat Thief | A cruise manager | A thief works the cruise ships. Catch them aboard | Money, and a cruise-guiding job |
| SQ-09-10 | Alabaster | A workshop owner | Carve and sell alabaster vases (a timing minigame) | Money |
| SQ-09-11 | The Singing Colossus | A child at the **Colossi of Memnon** | The ancient legend of the singing statue (real). Wait at dawn with a microphone | A deniable sound hint, and a collectible recording |
| SQ-09-12 | The Hathor's Refit | Captain Ramzi | Upgrade the dahabiya: sails, galley, dive platform, study | Home base upgrades |

## JOBS
- Guiding (the Valley of the Kings, Karnak)
- Calèche fares
- Horse racing
- Felucca fares
- Alabaster carving
- Sieving at the West Bank digs
- Smuggling (Gebali)
- Balloon crew

## SECRETS
- **KV-X** (from Carter's driver): an unrecorded side tomb, and a Major find
- **Hatshepsut's hidden chapel:** Keeper shrine tile #7
- **The Gebali armory** (Gebali Sworn): in Qurna
- **The Serabit squeeze:** the stolen 1905 paper copy of the First Letters, kept in Hagg
  Mahmoud's safe. The **Sinai fallback** (Ch13). He gives it at Gebali Sworn, or you steal
  it (Lockpicking 3). A contact print made before the raid stays in the Luxor survey archive if the safe or the family is lost. Ch13 uses that copy as a last resort.

## DAY / NIGHT
- Balloons fly at dawn only.
- Tombs close at 5 pm, so night entry is illegal (heat).
- The Gebali receive visitors after sunset.
