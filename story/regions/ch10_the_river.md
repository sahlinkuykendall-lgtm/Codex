# CH10 — THE RIVER (Qena to Kom Ombo)

| | |
|---|---|
| Act | III (opening) · story plan |
| Biome | The Nile itself: a long river corridor of fields, villages, sandstone cliffs and temple towns. Most travel is by the Hathor |
| Size | Large, but linear (a river strip with stops you can land at) |
| Main / side hours | 2.5 / 4 |
| Revisit | ↺ (the Hathor sails the whole river) |
| Home base | The Hathor (mobile) |
| Real places | **Quft (ancient Coptos)**, where in the Setne tale the Book was first found at the bottom of the river. **Dendera** (the Hathor temple, a Coptos side trip), the **Esna lock and temple** (boat vendors row up to sell to passing ships, which is real), **Edfu** (the best-preserved temple in Egypt, with its real **"House of Books"** whose walls list the titles of the temple library), **Gebel el-Silsila** (sandstone quarries where the Nile narrows), **Kom Ombo** (the double temple, and the **Crocodile Museum**) |

---

## CHAPTER OPENING: THE FRAME

**Resolve `radwan_path` once.** Exposure at Tanis already fixed it at `corrupt`. Otherwise two or more conscience points give `honest`. Fewer give `corrupt`. Blackmail alone buys a diversion at Giza and leaves this count unchanged.

| `radwan_path` | What happens |
|---|---|
| **Corrupt** | Vasse frames you for the Qurna night. **Heat jumps to 4 nationwide**, your account freezes, and Amira is suspended pending a hearing in Cairo. You must go to Cairo for her hearing (a **Cairo interlude mission**), and **Radwan raids your hideouts** |
| **Honest** | Radwan meets you secretly on the Luxor corniche at night. He clears your record (heat 0), tells you Vasse has chartered a cruise ship to shadow you, and gives you the ambush point: **Gebel el-Silsila**. No raid |

### The Cairo interlude (corrupt only): where can you hide?

| Hideout | Needs | Result |
|---|---|---|
| The Fahmy family flat, Shubra | `ch2_wedding` | Safe. Samah feeds you and scolds you. Youssef +10 |
| Umm Hassan's rooftop | `ch2_umm_hassan` | Safe. She lies to the police's faces |
| The Gebali safehouse | Gebali Trusted | Safe, for a price |
| The Foundation villa | Vasse Trusted | Safe, but Vasse knows exactly where you are |
| The City of the Dead family | SQ-02-03 done | Safe, among the tombs |
| **None of the above** | — | **Arrested.** Jail at Abdeen (`06_SYSTEMS.md` §7: bail, lawyer, ally, or breakout) |

**Youssef's risk:** if Youssef drives you during the raid and you get caught, he's
**arrested instead of you** (the "ally takes the fall" failure). Bail him out within two
in-game days, or `youssef_state` = `jailed`.

At the hearing, you can speak for Amira (Ministry +10, `rel_amira` +15), or stay hidden.

---

## MAIN BEATS

1. **North to Coptos first.** The Codex's margin (Petamun's Coptic note) says: *"Before you
   go south, go where the Book came out of the river."* So you sail north from Luxor to
   **Quft**.
   - **Rais Abdallah's family** (the Quftis, Egypt's hereditary dig foremen, which is
     real) keep an archive of every dig their grandfathers worked since the 1890s. Their
     1912 papers include a sketch of a Saqqara tomb *“where the magician's wife and son are painted by the river.”* Match it to the ground plan during the visit or in SQ-10-03 to learn **Naneferkaptah's tomb** (`ch10_tomb_known`). Leaving a copy is a separate decision.
   - **Opened track:** at the river's edge at night, the dead speak (**echo quest**). A
     drowned woman and boy, Ahwere and Merib from the tale, ask you to take the Book "home
     to him." This also sets `ch10_tomb_known`, and it's the first time the opened-track
     player hears the idea of returning the Book spoken aloud. Learning the location makes that personal choice possible at Giza. The archive is decided separately.
   - **Dreams**, only if the Book was opened and someone was Claimed. They dream of a ferry where the conductor charges a full fare for each shoe. Ask what they did. *“Took one off. Hopped.”* Give them a moment to laugh. Ask what to remember if it happens again. Record [their own request](../04_ENDINGS.md#the-river-scenes), in person or by a message passed through someone they trust.
2. **Esna lock** (the staged set piece). Ramzi says: *"At Esna the ships wait in line for
   the lock. The vendors row out and throw galabeyas up onto the decks."* That's real and
   delightful.
   - **If Vasse has the Book** (you sided with him), this is **SQ-10-M "The River Heist"**:
     Vasse's chartered cruise ship, the *Sobek Queen*, is in the lock queue beside you.
     Board it disguised as a vendor, find the box in the purser's safe, and get off before
     the lock opens. Succeed and clear `vasse_has_book`. Fail and he keeps possession into Ch14. Only a failed final recovery forces **Sale**.
   - **Otherwise:** a tense wait beside the Sobek Queen, where Lena watches you from her
     deck. `rel_lena` ≥ 30 → she sends a note: *"Silsila. Tomorrow. Don't be on deck."*
3. **Edfu's House of Books.** In the real temple library room, the walls list the titles of
   sacred books. Among them is one Petamun's Codex refers to, and a chisel mark hides
   Esmet-Akhom's sign: the priests of Philae added to the list. It's the next clue:
   *"Philae, below the waters that came after."*
   (Petamun could not have known of the dam. The Keepers later added the clue, and that's
   a Keeper reveal.)
4. **The Silsila ambush.** Where the Nile narrows between sandstone quarry cliffs, Vasse's
   men strike from speedboats. It's a **river chase**: Ramzi steers the Hathor while you
   fight fires, cut a grappling line, and use an ally (Nour isn't met yet, so this is
   Youssef or Amira if present). A friendly Lena can radio advice from the other boat. With nobody available, kick the line free at the cleat and put out one fire at a time while Ramzi holds the boat against the current.
   - **With the Qufti copy**, a crew member spots the unlisted launch as it joins the formation and passes you its bearing. If the copy stayed with you, match its launch number to the hull beside you and free the bow line before it catches.
   - **With Lena's warning:** you're ready, and it's an easy escape.
   - **Honest Radwan:** a police boat arrives at the end.
5. **Kom Ombo.** A crocodile-god temple and its Crocodile Museum (real). **Ghaffar**, the
   museum keeper, is the last Keeper before Aswan. He gives you the Keepers' Philae
   password (Keepers ≥ Neutral), or tries to take the Codex (Keepers Hostile, a stealth
   defense).
   - **Cold standing** gets a closed door and a map of the public landing. A failed defense leaves a torn cover and a longer way out to the boat. The Codex stays with the player.
   - **Opened track only.** A voice from a crocodile's wrappings repeats the name of the river in the dream. With nobody Claimed, hear the sound of the ferry bell. This adds context to [the warning](../04_ENDINGS.md#the-claimed). It never sets a cure flag.

## The Second Column · What stays in Quft

Play this at the first stop, before the *Hathor* heads south. The Qufti family has put the papers in the front room because the fan in the back room scatters them. A small boy holds the papers down until his aunt finds two mugs heavy enough.

- The Archaeologist who helped Mina in SQ-01A-01 gets the first bundle unasked. With `c1_exit = convoy`, a worker unfolds one of the Giza copies and sets it beside the new inventory. A wage dispute stays on the page even if it embarrasses you.
- The Inspector can tell the aunt which way the 1912 plan faces. The Fixer knows why one man signed twice on the landing. The Journalist can put the two editions of a dig photograph side by side and read out the names cropped from the print.
- Anyone can sit and help. If Ibrahim brought out the roll, his joke about the kettle survives. If nobody brought it, sort a jumble of day sheets by matching the torn edges. The aunt offers the same choice.

> **Aunt**  
> Everybody asks us for a copy. I was wondering if we could have one of yours.

She wants the **working inventory**, including the actual Tanis count and missing entries. The locations, protected witnesses and the Book stay out of it. Put both sheets on the table so the player can read exactly what will be shared.

| `ch10_qufti_copy` | Player | What happens |
|---|---|---|
| `true` | *“You keep this one. If I make a mistake, ring the other crews first.”* | The aunt signs both copies and starts making calls before you leave the room. The family's corrections reach the next landing ahead of the boat. They will stand for the field crews at the handover. |
| `false` | *“I can't ask you to keep papers somebody might come looking for. I'll take both.”* | She hands back the second copy and the mug ring comes with it. That evening you do the count yourself on deck. If Mahrous survived, he still has his signed sheets and his own say. |

The offer is open to every background, even if the family dislikes the player's employer. The family will take the copy on a later visit up to departure for the final key. Once a copy is given, the family keeps it. Refusing it never closes the archive. The 1912 sketch, Inspector's knowledge and opened-track echo each independently give the tomb location. Check for a new deposit before leaving the lake or taking the direct route out of Aswan.

### A number for the door

During the **first stop**, the aunt you came to see is getting ready to move. Porters carry a bedstead past the window twice. It won't go round the corner.

Hand over the **enamel number** from Manzala. She holds it up the wrong way, starts to object and then laughs. She takes you to the **back courtyard** of her old house. A lamp blackened the plaster there every night for thirty years. Wash a strip of wall with her and uncover a child's alphabet beneath the soot.

With the **night-school rubbing** from Qurna, hold it against the wall. A pupil used the same backward letter in Luxor and here. The aunt brings out his first wages book. His first purchase was lamp oil. *“He used to make me do my letters, too. That's mine. Very straight.”* Turn to the next page and let her read his first letter home. With just the number you can uncover the alphabet, but she has no reason to unpack the book.

By the time the *Hathor* leaves for Esna the courtyard has been handed over. On a later visit her new door carries the number if you brought it. The family can still accept the inventory, help with the tomb or finish SQ-10-03 at the archive.

On the sealed track, an old ferry ticket falls from the file. Across the river a child hops off a boat with a sandal in one hand. Let the player watch the boy run up the bank to his mother.

**Leaving.** Sail on to **Ch11 Aswan**.

---

## SIDE QUESTS

| ID | Name | Giver | Summary | Outcome |
|---|---|---|---|---|
| SQ-10-M | **The River Heist** | Auto (if Vasse has the Book) | See step 2 | `vasse_has_book` |
| SQ-10-01 | Dendera's Zodiac | A Dendera guard | The famous zodiac ceiling was taken to Paris in 1821 (real). Photograph the replica and the scar where it was cut | Photography, a history lesson, Ministry + |
| SQ-10-02 | Esna's Vendors | A vendor family | Row and sell with them at the lock for a day (a throwing minigame) | Money, and a fun scene |
| SQ-10-03 | The Quft Archive | The Qufti family | Catalogue their 130 years of dig papers | Lore, `ch10_tomb_known` (if not already), and Excavation XP |
| SQ-10-04 | The Silsila Quarry Marks | A quarry guard | Photograph the ancient quarry marks and graffiti | Hieroglyphs XP, collectibles |
| SQ-10-05 | Ramzi's Son | Ramzi | His son wants to leave the river for Dubai. Help him decide | `rel_ramzi` +, and the Hathor's crew bonus |
| SQ-10-06 | Crocodile Farm | Ghaffar | At a fictional riverside holding pen, help rescue a crocodile from a fisherman's net | A funny, tense rescue. Ghaffar + |
| SQ-10-07 | Sugar Train | A cane farmer | Race the cane train along the riverbank on horseback | Riding XP, money |
| SQ-10-08 | Abu Ali's Visit | Abu Ali (if `ch4_reeds`) | Your Delta friend comes upriver to sell fish. He brings a warning from a Vasse boat crew | Intel, and `rel_abuali` + |

## JOBS
- Felucca fares
- River fishing
- Boat repair
- Guiding at Edfu and Kom Ombo
- Photography

## SECRETS
- **Edfu's hidden crypt** (fiction): a sealed room below the House of Books, with a Rare
  find
- **Silsila's shrine of Horemheb** (real rock-cut shrine): Keeper shrine tile #8
- **River collectibles:** 10 Nile-flood marks carved on old quays
