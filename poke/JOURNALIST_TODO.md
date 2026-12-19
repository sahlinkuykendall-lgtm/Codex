# Port Said · Chapter 1-D · completed in P0.87

All seven beats, side stories, jobs, secrets and interiors are playable on `chatgbt-version`. The reporter now continues through Cairo and Alexandria. Check the live choices in `story/03_CHOICES_AND_FLAGS.md` and run `poke_journalist.js`, `poke_port_side.js` and `poke_continuity.js` in `tools/poke_checks`.

## Original development plan · archived

The notes below record the initial plan and its old branch instructions. Current branch and testing instructions live in `story/08_PROJECT_NOTES.md`.

Started 2026-10-10 after P0.60. **Source of truth:** `story/regions/ch01_opening_journalist.md`
(the beats, side quests, jobs, secrets), `story/01_CHARACTERS.md` §Ch1-D (who's in it) and
§Backgrounds (the Journalist's skills and gear). The flags are in `story/03_CHOICES_AND_FLAGS.md`
(`ch1d_magdy_paid`, `c1_exit`); the camera and the phone in `story/06_SYSTEMS.md`.

**The aim:** the same size as Giza, Saqqara and Marsa Tarfa, and about as much to do, but its
own place: a Mediterranean canal city, ships instead of sand or reef. Only the Journalist ever
plays it.

Rules (the same as the Inspector's and the Fixer's):
- Crisp pixel art only. Every update gets a POKE-STYLE P0.x entry in `UPDATE_LOG.md`, a bump
  of the title version in `poke/ui.js` and of `?v=` in `poke.html`. Commit and push
  `poke-style` after each step.
- **Don't touch Giza's, Saqqara's or Marsa Tarfa's look.** `poke_look.js` must show Giza's 33
  views identical unless a change was meant for Giza.
- **Only the bible's people.** The named cast of Ch1-D is **Claire Fontaine** (your editor in
  Paris, phone only), **Magdy Hanna** (your stringer and photographer) and **Dieter Kern** (the
  Foundation's logistics manager). **Lena Brandt** arrives in the white van in beat 5 (the bible
  puts her here). **Dr. Amira Sayed** is on the phone if you go legal; **Miriam** only in her
  email and her note. Nobody from the other openings appears. Everyone else is a nameless
  local: Magdy's cousin on the night shift, the shipping agent's clerk, the hotel desk man, the
  old barber, the fish seller, the retired canal pilot, the pickpocket, the terminal guards,
  Lena's two men, the wedding party, the ferry crowd.
- **The Journalist doesn't speak Arabic.** Hotel staff, the agent's office and the port speak
  English or French; elsewhere Magdy translates, or people manage in English. A few lines are
  marked as said in Arabic and come to you through Magdy. No new language system.
- **Every map gets water and food:** a public tap and water jars, the fish market's grill, a
  ful and ta'ameya cart, the waterfront café, the hotel breakfast, the ferry's tea seller.
- **Every building you can see has an inside** unless the story keeps you out.
- Test with `tools/poke_checks/`: the audit checks every area; add `poke_journalist.js` (a
  Journalist playthrough, like `poke_fixer.js`) once the beats are in.

**How it'll be built** (like Marsa Tarfa): `poke/portsaid.js` (the layout), `poke/map_ch1d.js`
(what things say), `poke/sprites_ch1d.js` (the art), `poke/ch1d_scenes.js` (the story), and one
file per beat after that. The day starts in the morning (you arrive on the morning train); the
container sails in 36 hours, so tonight is the only night; the white van comes at two; the
clock ends at 04:40 like the others.

**The Journalist's own skills get used here first:** Photography 3 (the camera already in the
game, C, now with a framing minigame), French 2 (dialogue choices), Investigation 2 (spotting
things in documents and rooms). New minigames: **framing** (photo jobs and evidence),
**forms** (fill in the shipping paperwork as a buyer or clerk without slipping), **the stacks**
(stealth among containers and straddle carriers), **the fence climb**, **the foot chase**
(the stacks to the ferry), and **the scales** (the fish-market fraud).

---

## 1. The area, the cast, beat 1: arrive and set up — ✅ DONE in P0.61
> Done in `poke/portsaid.js` (the layout), `poke/map_ch1d.js` (what things say), `poke/sprites_ch1d.js`
> (the art) and `poke/ch1d_scenes.js` (the story): the map (the Corniche, the Canal and the passing ships,
> the waterfront and the empty pedestal, the old town of galleried houses, the Canal Authority, the
> lighthouse, Port Fouad by the free ferry, the fenced terminal, the station, Lake Manzala); canal,
> pavement and terminal ground; Magdy, Claire and nineteen nameless locals; water and food; beat 1 (the
> train, Claire's call, Magdy on the platform, the hotel and room 41, Magdy's studio and his day rate,
> `c1d_rate`); the STORY tab on the phone (`storyFile(id, title, text)`); French as a skill. The
> Journalist is playable. The terminal gate is shut until beat 4.
- **The map** (about 80×58, like the others), the Mediterranean on the north, the Suez Canal
  down the east side:
  - **the old waterfront:** wooden-balconied houses along the promenade, **your hotel**, the
    waterfront café, the barber's
  - **the Suez Canal Authority building** with its green domes (seen, and a lobby by day)
  - **the empty pedestal** at the canal mouth, where de Lesseps' statue stood until 1956
  - **the old town:** streets of balconied houses, the shipping agent's office, **Magdy's photo
    studio**, the fish market, a church and a mosque, the old customs house (boarded up)
  - **the container terminal** down the canal bank to the south: the fence, the gate and its
    guard hut, the stacks, the straddle carriers, the quay cranes, a ship alongside
  - **the free ferry** across the canal, and a strip of **Port Fouad** on the east bank (its
    landing, a square, the crowd)
  - the breakwater and the lighthouse (for fishing and an addition below)
- **New ground:** the canal (a darker, busier water than the Red Sea's), the promenade's
  paving, terminal concrete with painted lanes. Asphalt and quays reused.
- **A sprite for every building and landmark,** ships passing up and down the canal, and the
  cast placed with first lines.
- **Beat 1:** check in at the hotel; Claire's first call ("a week, and receipts"); meet
  **Magdy Hanna** at his studio (funny, broke, knows the port). **The story file** opens on the
  phone (a Journalist-only app: evidence you photograph or find builds your exposé; the bible's
  running thread). The tips teach movement, the camera, the phone and notes.
- The Journalist becomes playable from the intro (`ready: true`).

## 2. Beat 2: follow the paper
- **The Foundation's shipping agent** has an office in the old town. Get the container's
  papers by posing as **a buyer, a clerk or a delivery person** (dialogue choices using the
  press card or French, and **the forms minigame** for the clerk).
- You learn container **VSSU 417882** is flagged *"cultural loan, diplomatic seal,"* sailing
  to the **Geneva freeport** in 36 hours. The first entries in the story file.

## 3. Beat 3: Dieter Kern
- The Foundation's logistics manager finds you before you find him (the agent's clerk called
  him). Charming and suspicious, over coffee on the waterfront. He offers you an **"exclusive
  interview with Mr. Vasse."** It's a hook: the deal exit, held open until the end.
- His office (a room you'll want to come back to: the safe is a secret, step 10).

## 4. Beat 4: get into the terminal
- Three ways in: **bribe Magdy's cousin** on the night shift, **borrow a hi-vis vest** (walk in
  with the shift change), or **climb the fence** (the fence-climb minigame, away from the
  lights).
- **The stacks:** stealth among the containers and straddle carriers (guards' torch cones and
  the carriers' headlights, like the ship in the Fixer's beat 6). Find the right row.

## 5. Beat 5: the staged event
- Magdy's cousin warns you: *"The Swiss inspector comes at two with a white van."*
- At two a white van arrives, and it's **Lena Brandt** with two men doing a last check. **Hide
  in the container itself** or **photograph them from a crane.** The crane photo is the one
  Magdy keeps a copy of (step 7).

## 6. Beat 6: container VSSU 417882
- Inside: crates of real, legal loan pieces, and **one crate that isn't on the manifest.** In it,
  **the Codex**, with Miriam's note in the flap: *"Father Bishoy, El-Fishawy, Thursday."*
- Photograph the manifest against the crate: evidence for the story file.

## 7. Beat 7: get out, and the exit
- **The alarm.** The foot chase through the stacks, onto the canal ferry, and lose them in the
  crowd at Port Fouad.
- **Pay Magdy properly** (he risked his job) → `ch1d_magdy_paid`: his photos of Lena's team
  become **the Radwan proof item in Ch4**. Stiff him, and he sells them to someone else.
- **The exit choice** (`c1_exit`):
  - **Quiet:** take the Codex and disappear to Cairo. Claire is furious.
  - **Legal:** publish a teaser ("A Swiss foundation's diplomatic crates") and call the Ministry.
    Amira asks you to bring it in personally (`rel_amira` +15). Lena now knows your byline.
  - **Deal:** take Dieter's "interview": ride to Cairo in a Foundation car with the Codex hidden
    in your camera bag, playing along. +5,000 EGP "fee," and you owe Vasse an interview (it
    happens in Ch2).
- **Leaving:** the train, or the Foundation car (deal); Claire's last call; the chapter-end card.
- **Claire's question at the act break** (publish now, or wait?) belongs to the end of Act I in
  Ch2, not here; the story file just carries forward.

## 8. Side quests (bible §SIDE QUESTS)
| ID | Name | Giver | What |
|---|---|---|---|
| SQ-01D-01 | The Empty Pedestal | Old waterfront barber | The story of the removed de Lesseps statue (real). Photograph the pedestal and write the story: photography XP, a small fee from Claire |
| SQ-01D-02 | Magdy's Wedding Photos | Magdy | He double-booked: shoot one of the weddings for him (the framing minigame): `rel_magdy` +, the photo job type unlocked |
| SQ-01D-03 | The Fish Market Fraud | Fish seller | Someone's rigging the scales (the scales minigame). Expose them: local rep, a free-fish perk |
| SQ-01D-04 | Canal Pilot's Tale | Retired canal pilot | His memories of the 1956 Suez Crisis (real history). Record them: lore, and a lead (the Foundation shipped "cultural items" through the canal in the 1990s too) into the story file |
| SQ-01D-05 | The Stolen Press Card | Pickpocket | Your press card lifted in the ferry crowd. Track the thief and get it back: teaches the robbery-recovery system |
- **Additions** (not in the bible: the bible gives Port Said 5 side quests, against Giza's 11,
  Saqqara's 9 and Marsa Tarfa's 9, so these bring it up to 9; nameless locals only, nothing that
  touches the main story):

| ID | Name | Giver | What |
|---|---|---|---|
| SQ-01D-06 | The Balcony Letters | An old woman on a wooden balcony | Her grandmother's letters from the 1930s, written in French by a woman of Port Said's old French community. Read them to her (your French gets used): a family story, and tea and cake |
| SQ-01D-07 | The Ship-Spotter | A boy on the canal bank | He logs every ship that passes and wants photographs of the five biggest today (the framing minigame, as the ships go by through the day) |
| SQ-01D-08 | The Simsimiyya | A player at the waterfront café | Port Said's lyre, the simsimiyya (real: the canal cities' folk instrument). A broken string: find one, then record him playing (an original tune) |
| SQ-01D-09 | The Old Lighthouse | The lighthouse caretaker | The 1869 lighthouse (real: one of the first built of concrete), dark for years. He wants one good photograph of it at sunset for the plaque (photography, and the climb to the top) |

- Like the others: the people who are only about by day, the compass for each, and a line each
  on the end card.

## 9. Jobs (bible §JOBS)
- **Photography commissions:** the port, weddings, tourists (the framing minigame; paid by the
  shot). The wedding side quest unlocks the wedding jobs.
- **Fixer or translator for foreign crews** (French): a French ship's officer at the agent's
  office, a film crew at the canal; dialogue jobs with a French check.
- **Fishing off the breakwater** (the fishing minigame, reused); sell to the fish seller.
- Paid into your expense account (the bank app), with Claire's receipts joke.

## 10. Secrets (bible §SECRETS)
- **An 1869 canal-opening commemorative medal** (Rare), hidden in the old customs house
- **A Foundation shipping ledger in Dieter's office safe** (Lockpicking 1): evidence for the
  story file
- **Addition** (not in the bible): **the steamship poster** in the attic of the closed
  department store on the waterfront (Port Said's grand old shops, empty for decades): a 1930s
  liner poster, "PORT SAID: THE GATEWAY TO THE EAST", rolled up behind a water tank. Three
  secrets, like the others.
- Counted like the others (a notice, a journal page, a line on the end card).

## 11. Rooms and the rest
- **Interiors:** your hotel room and the lobby, Magdy's studio, the shipping agent's office,
  Dieter's office, the waterfront café, the barber's, the fish market, the church, the mosque,
  the Canal Authority lobby (by day), the terminal's guard hut, the container (beat 6), the
  ferry deck, the old customs house, the department store, the lighthouse, and the houses you
  can see.
- **The phone:** Claire (calls and messages, pushy and loyal), Magdy, the story file; Dieter's
  card; Amira if you go legal.
- **Rest:** wait or sleep in your hotel room.
- **The checks:** `poke_journalist.js`, a playthrough with each way into the terminal, each
  exit and both choices for Magdy, save and load mid-night, and the speed check; Giza's look
  unchanged.
