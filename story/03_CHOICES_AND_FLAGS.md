# CHOICES & FLAGS — THE MASTER MAP

This is the wiring diagram of the game: every big choice, every small choice that echoes
later, and the flags they set. **Region files describe scenes. This file is the authority
on what a choice does.** If they ever disagree, this file wins, and the region file gets
fixed.

---

## Local decisions in the playable P1.10 edition

- Opening objects store ordered answers in `lane_*`. Cairo reads the signed departure. The three threads use `ch2_after_print`, `ch2_after_water` and `ch2_after_garden`. A completed trade with an introduction also sets its `ch2_pass_*` flag. Earlier openings without these fields can still start all three investigations.
- Alexandria keeps eight histories in `ch3_quarters`. Outcomes such as `ch3_lamp`, `ch3_ice`, `ch3_mender` and `ch3_names` travel in the ticket. They can change what people offer in Tanis, the Faiyum and Hermopolis. Private invitations are checked at the venue.
- The five desert chapters use `ds_*`. The river, both itineraries of XIII and the final shift use `ns_*`. Decisions can move the next interaction to another venue, change an exhibit or earn an additional way to solve an existing scene. The shadow theatre’s billing can change Hanan's offer and the closing account.
- Each region has six optional answers in `progress[ch].lantern`. Index 0 or 3 is the workbench, 1 or 4 is the second object and 2 or 5 is the host. Value 0 is a real answer. Only null or an absent value means unanswered. Visiting the watched room first can leave empty slots. `entry` records how the player got in. `called` records use of a favor. The final workshop on the surface can still help after descent.
- These encounters never select an ending for the player. See the [chapter guide](CAMPAIGN_CHECK_P110.md) for the count and the route checks.

## 1. STATE THE GAME TRACKS

| Kind | Name pattern | Values | Notes |
|---|---|---|---|
| Background | `bg` | `archaeologist` `inspector` `fixer` `journalist` | Set at New Game |
| Player identity | `pc_name`, `pc_pronouns` | text | Used in dialogue tokens |
| Big choices | `bc1_side`, `bc2_book_opened`, `bc3_library` | see §3–5 | |
| Affinity | `rel_<name>` | -100..100 | Characters in `01_CHARACTERS.md` |
| Reputation | `rep_<faction>` | -100..100 | Factions in `02_FACTIONS.md` |
| Police heat | `heat` | 0..5 | `06_SYSTEMS.md` §6 |
| Chapter flags | `chNN_<name>` | bool / enum | Set by scenes, listed per chapter below |
| Character fates | `miriam_state`, `ibrahim_fate`, `radwan_path`, `lena_choice`, `claimed`, `youssef_state` | enum | Final values feed endings |
| Houses found | `house_1` … `house_7`, `house_6b` | bool | 6b is optional |
| Big optional finds | `alexander_found`, `cambyses_found` | bool | |
| Book track | `book_pull` | 0..100 | Only rises after `bc2_book_opened` |
| Setting | `opt_choice_notices` | bool | The Choice notices setting controls optional hints |

**Keep the routing private.** Ordinary changes in relationship and reputation carry no generic alert at Giza. The crew’s first wage decision and a witnessed signature during the search can earn a single short notice. In planned chapters give an occasional warning for a public promise. An internal star marks a decision for writers and testers. It never automatically triggers UI. Do not reveal an invitation, absent person, locked meeting or lost information through the map, missing checklist entries or a count of possible outcomes. Describe available choices honestly.

---

## 2. CH1 EXIT CHOICE — `c1_exit` (every background)

Three approaches are available to every background. The table gives the baseline when there is no finer-grained record. The Giza variants below take precedence. An opening changes the position in Cairo. It cannot by itself close a campaign ending.

| Option | Archaeologist | Inspector | Fixer | Journalist | Effect in Ch2 |
|---|---|---|---|---|---|
| **`quiet`**: slip away | Walk out through the quarry at night with the Codex | Steal it back from Samy's locker and vanish | Refuse the handoff and ghost Bassem | Take the Codex from the container and disappear | Nobody knows you have it. Heat 0. Vasse's watchers only find you at El-Fishawy. There's no early ally. |
| **`legal`**: go official | Call the Ministry, and Amira meets you | Log it properly and report Samy | Hand it to the coast guard *(Bassem now hunts you, +10 debt pressure)* | Publish a teaser and alert the Ministry | `rel_amira` +15, `rep_ministry` +10. **But** Radwan's office leaks it, so Lena tails you from day one in Cairo |
| **`deal`**: take the stranger's offer | Lindqvist's "Foundation car" (Vasse) | Samy's contact (Gebali) | Bassem's buyer (Gebali) | Dieter Kern's "interview" (Vasse) | +5,000 EGP and +10 with that faction. You start Ch2 *owing* them a favor, which they collect in Ch2 |

### Port Said and the reporting thread · P0.87

At the station, freeze the original flags, story file, inventory, money, skills, relationships and reputation in `c1_handoff`. Cairo copies that record into `handoff.chapter1`. Alexandria preserves it at `handoff.chapter2.chapter1`. Use each chapter’s own notes when showing the story file. Revisiting a city leaves the onward ticket intact.

| Decision | Saved state | Later use |
|---|---|---|
| Call Claire, meet Magdy, check in | `c1d_missed_call`, `c1d_fr_claire`, `c1d_greeting`, `c1d_fr_desk` | Receipts and private recollections on the roof in Cairo |
| Approach the shipping clerk and question Kern | `c1d_papers`, `c1d_hook` | Amira’s comparison, Vasse’s opening answer and the freight slip |
| Enter the terminal, avoid lamps and escape | `c1d_entry`, `c1d_alerts`, `c1d_escort`, `c1d_crossing` | A different observation at the café, chase timing and a harbour message |
| Observe the inspection and record the case | `c1d_watch`, `c1d_photo`, `c1d_crate_photo` | Lena can answer what you actually saw or heard. Amira can check a rubbing too. |
| Agree a rate and settle the fee | `c1d_rate`, `ch1d_magdy_paid`, `c1d_wire` | Payment gives custody of the negatives. Only the clock and van may be shown. The 300 EGP agreement lets Magdy resell a crop after publication. |
| Leave by train or Foundation car | `c1_exit`, `c1d_teaser`, `c1d_interview` | The teaser identifies the reporter. The car adds 5,000 EGP, an interview and a disclosure. Neither commits the full cargo story. |
| Trace the pilot’s voyage or Kern’s ledger | `c1d_pilot`, `c1d_sec_ledger`, `ch2_canal_index`, `ch3_register` | PS/94/17 can be traced in either city. Protect a private source even when another document confirms the trip. |
| Verify the cargo and send or hold the copy | `ch2_source`, `ch2_press_proof`, `ch2_interview`, `ch2_press`, `ch2_resale` | Publication closes the cabin and puts the reply outside. A held story leaves other witnesses available. Keep `ch2_credit` independent. |
| Trace the return slip and act on it | `ch3_docket_route`, `ch3_docket`, `ch3_followup`, `ch3_press_berth` | The desk can request a reply. Hoda can check the weight. Either follow-up can lead to a berth. The normal dive remains available without a slip. |

Keep the complete `c1d_*` record, including unfinished leads. Only a finished story grants a permission. The full strip remains sealed for the future Delta decision.

### Giza departure record · P0.63

Read `c1_handoff` once when starting Cairo. It contains the scalar story flags at departure, inventory, skills, relationships, reputation, clock and cash. Continuing to explore changes the live campsite. It does not rewrite that record. An older save with only `c1_exit` maps to the first result on its row. Preserve missing values as unknown. Neither witnesses nor permission can be inferred from an old save.

| `c1_exit` | First `c1_last` | Other `c1_last` |
|---|---|---|
| `quiet` | `ghost` gives time alone before the café | `signal` leaves Amira an anonymous warning and a message at the desk |
| `legal` | `file` gives a case number and an information leak, Ministry +10 | `custody` gives a private receipt and a meeting, Ministry +4. Both calls earn Amira +15 |
| `deal` | `advance` grants 5,000 EGP and Vasse +10, with a second voucher to investigate | `receipt` keeps the fare slip. No cash. Challenge the false grant |
| `convoy` | `roster` lets volunteers speak on record. Gamal loses a shift | `blind` numbers the accounts. The driver takes the pressure |

The minibus requires the crew and Hana, or either with independent evidence. Crew help includes settling wages, resolving Mina’s debt, funding supper, restoring water or crediting the photograph with the crew first. Hana can vouch after joining the sherds, tracing the invitation, receiving the notebook photo, keeping the search carbon or investigating the wire. A signed release, copy of the payroll, fresh photographic evidence, gate slip, burned papers, signed log or museum attribution supplies independent corroboration. No amount of money is required for any baseline exit.

| Decision in camp | Record | Consequence during play |
|---|---|---|
| Question the request to wash the boots or photograph the pay sheet | `first_word`, `boots_explained`, `roll_photo` | Confront the deputy with evidence and get a countersigned release |
| Put off wages and reconsider | `payroll`, `pay_late`, `lq_receipt` | Pay later or make Peter pay. Preserve the original key ring |
| Copy the ledger by name or number | `camp_record` | Personal claims or protected identities. Neither choice implies permission to publish |
| Compare the invitation with Hana’s records | `desk_photo`, `hana_card` | A second way to identify the right spoil |
| Carry, share or redact the page | `page_copy` | Faster sorting with Hana or protection during an ambush. Hand sorting always works |
| Repair the line and allocate the fee | `hamid_fee`, `lena_hamid_cover` | Cash, a debt or supper. Ask for a single diversion during the search |
| Get somebody to witness the search | `lena_log`, `lena_witnesses`, `farouk_plate` | Signed carbon or plate alongside the overheard order |
| Decide who gets the first call | `called_amira`, `amira_brief`, `amira_papers` | The Ministry ride remembers what Amira heard and what was promised |
| Walk the survey | `route_water`, `route_plate`, `route_light`, `route_lamp` | Water, attribution, a free way to enlist Farouk and the fourth map |
| Choose a witness or repair the seal | `store_witness`, `store_resealed` | A second signature for Amira or a less visible departure |

### Invitations outside the quest list

Younes asks about a forty-first passenger after the player has copied the ledger or spoken with Saber about the papers. The carbon takes priority if both are present. Set `night_invite` once. A radio check ends the inquiry as `closed`. Comparing numbers privately earns `lamp`, comparing signatures earns `freight`. Saber’s private or ledger approach can take the place of the carbon. The unused room and its occupant stay absent from this run. Returning to Younes works until departure. No room is necessary to finish Giza.

| Private scene | Proof carried into Cairo | Opportunity before sitting at El-Fishawy |
|---|---|---|
| `salon_visit` | Marwa’s brass key, `seat_copy` records who heard the seat number | Marwa’s back stairs. `ch2_visit = marwa` and `ch2_thread` records the jacket decision |
| `manifest_visit` | Hotel routing code, `freight_copy` stores the charge or the times | Badr’s linen floor. `ch2_visit = badr` and `ch2_ticket` records the ticket decision |
| Neither | No assumed visit or reward | `ch2_visit = absent`. The café remains open |

Riham’s switchboard depends separately on `signal` or `custody`. The café seat closes unfinished visits. Keep the outcomes in the street chase and archive meetings. Hassan’s paper boat needs a conversation before wages and a second one after. The private statement of the porter, the boat, Safiya’s trust and the freight amount are additional ways to assemble support for the bus.

### The empty seat · P0.68

All of these records are optional. A missing value is an unknown on legacy saves. The four primary routes and their personal decisions keep the meanings above.

| Record | Consequence |
|---|---|
| `trace_kit`, `trace_carbon`, `trace_copy`, `trace_print`, `trace_ridge` | Ready tool pair, booking, tracing, heel and fingerprint. The darkroom photo is a second way to establish the tracing. |
| `trace_guess`, `trace_revised` | Person, proxy or cargo. A hypothesis can be changed. It determines what a dispatcher can check. |
| `memory_word`, `memory_turn`, `memory_tale` | Protection or pressure can produce truthful testimony about a glass or a lie about a scarf. |
| `memory_correction`, `memory_amends` | Correcting the testimony changes what is credible. Making amends can separately restore crew support. |
| `incident_rail`, `incident_fare`, `incident_fire`, `incident_example` | Intervention, paperwork and the fate of tonight’s copies. A documented cargo fare can corroborate the crew. |
| `archive_chart`, `archive_photo`, `archive_solved` | Survey directions, darkroom comparison and a 1926 waybill. The cistern gives the quarry route an underground approach. |
| `bluff_help`, `bluff_detained` | A crew alibi is spent once. A failed bluff alerts the road post. Neither takes away a departure. |
| `road_call`, `road_lead` | The dispatcher can leave a depot envelope, call directly or stay out of it. Enquiries follow the theory. They can concern passengers, drivers, freight or booking stubs. |
| `road_path` | Usually the chosen route. Special scenes are `tunnel` for quiet, `escort` for legal, `dark` for deal and `pledge` for convoy. Read the original `c1_exit` and `c1_last` for the underlying outcome. |

The dispatcher is reachable with a tracing plus a heel print, corrected testimony, an example from tonight’s cargo or the 1926 evidence. Calling is voluntary. The enquiry is a lead for Cairo and supplies no proof of Miriam’s whereabouts.

### Decisions that travel beyond Cairo

- `ch2_credit` records permission as `byline`, `initials` or `sealed`. Ask again before identifying anyone in a different account.
- `ch3_manifest` is `carbon` or `radio`. One produces proof for a pension claim and the other changes dive access and who knows the route.
- `ch5_margin` records `faces` or `backs`. The paths produce different evidence about the fifth fare in Hermopolis.
- `ch8_reading` records `named` or `trade`. Carry the disputed credit to Philae and let the player correct it.
- At the end of Chapter 13 freeze `ch13_column_pledges` as distinct groups. **Field** follows Mahrous’s rescue or `ch10_qufti_copy`. **River** follows the Nubian Museum deposit, `ch12_memory` or `ch12_left_in_place`. **Readers** require a willing Trusted Amira or Bishoy. Two groups enable shared custody during Discovery. One field or river pledge can support Burial. Visiting every optional region is unnecessary.

---

## 3. BIG CHOICE 1 — "WHOSE SIDE ARE YOU ON?" (Ch4, Tanis) ★

`bc1_side` = `ministry` | `vasse` | `gebali` | `alone`

**Setup:** House 2 is open, and the scrolls are lying on the floor of a flooding chamber.
Amira (with Radwan's police), Lena (for Vasse) and Karim (for the Gebali) all arrive. You
have the Codex. Each one makes an offer, and you can only take one, or none.

| | **Ministry** | **Vasse** | **Gebali** | **Alone** |
|---|---|---|---|---|
| Offer | Legal protection, the scrolls go to Egypt, and you become an official consultant | 250,000 EGP now, a stipend, the villa, top gear | A share of any sale, safehouses, the Qurna door | Nothing. You run with the Codex |
| Immediate effect | Reputation per `02_FACTIONS.md` §7, `rel_amira` +15 | Reputation, `rel_lena` +10, `rel_amira` -30 | Reputation, `rel_amira` -15 | `rel_amira` -5, and Keepers impressed (+5) |
| **Who hunts you in Act II** | Vasse (hit squads) and Karim's crews | Nobody officially, but the Keepers sabotage you | Vasse and the police | Everyone, a little |
| **Friendly hubs** | Ministry archive, police armory access | Foundation villa, yacht | Safehouses, black market | Only home bases |
| **Who helps at Luxor (Ch9)** | Amira and Ministry permits open the West Bank officially | Vasse's men clear Qurna by force (Hagg Mahmoud becomes an enemy) | Sabah opens Qurna and House 5's outer tomb | You have to win Sabah over yourself (SQ-09-01) |
| **Tanis** | You save the scrolls, and Amira files them | Lena's team takes them, and the site is flooded to cover it | Karim's men take them and the site floods | You take what you can carry, and the site floods |

**It never locks an ending.** You can switch sides once in Ch9 (see `02_FACTIONS.md` §7).
**Tanis becomes one-way** after this scene in every branch (the sacred lake chamber
floods). The Lake Manzala half of the region stays open.

---

## 4. The Book at Luxor

`bc2_book_opened` records who broke the seal. A closed Book keeps the thriller grounded. An opened Book makes the voices real and activates the price, the pull, animal speech and echo quests. Fix `claimed` at the moment the player reads, using the Warm minimum in [The Claimed](04_ENDINGS.md#the-claimed). Do not forecast the ending to the player.

If the player stayed with Vasse and his team holds the Book, Vasse orders it sealed for shipping. The River Heist offers a chance to take it back. Later recovery remains possible. Resolve the water gate before deciding on the Library. `ch14_book` is `sealed`, `read`, `return`, `burn` or `taken`. Returning the Book requires `ch10_tomb_known`. Burning it here destroys the Book alone. The personal cost belongs to this scene.

## 5. Four campaign endings

Both tracks use the same four values for `bc3_library`. Play one ending and one epilogue. Preserve companion fates, invitations, published names, return journeys, corrections and missing districts as individual changes within that ending.

| Value | Final action | World that follows |
|---|---|---|
| `reveal` | The Discovery | A public collection. Two independent pledges allow `ch14_shared` and community review |
| `reseal` | The Burial | Local custodians restrict access and the player surrenders the route |
| `sell` | The Sale | A buyer controls access. Vasse’s takeover forces an unpaid transfer |
| `burn` | The Fire | The archive is gone. Keep track of which independent copies and witnesses survive |

## 6. Quiet restrictions

Determine access again after resolving Vasse. Never offer the services of a dead, imprisoned or absent buyer. Never restore a pledge merely to make an ending appear.

- Discovery is closed only if the Ministry is Hostile, Amira is Cold or worse and Radwan is corrupt together.
- Burial needs Keepers above Hostile or a local field or river pledge.
- A voluntary Sale needs a free and willing Vasse or the Gebali above Cold. An unrecovered takeover bypasses the negotiation.
- Fire remains possible while the player controls the archive. If it would be the sole choice, a duty conservator accepts an emergency deposit for an unsponsored Discovery.

See [the ending scenes](04_ENDINGS.md) for the exact order and the playable actions.

## 7. KEY SMALL CHOICES BY CHAPTER (the ones that echo)

★ marks a significant branch in this design document.

### Ch1 (per background, see each opening file)
- The exit choice above.
- Background-specific: Archaeologist `ch1a_farouk_bribed` (the night guard) → Ch14, Farouk lets you into the Osiris Shaft without a fight. Inspector `ch1b_samy_exposed` ★ → Ch2, Karim's crew hostile. Fixer `ch1c_zaki_saved` ★ → Ch3, Zaki's boat for the harbor dive. Journalist `ch1d_magdy_paid` → Ch4, Magdy's photos are the proof that turns Radwan honest.

### Ch2 Cairo
| Choice | Flag | Pays off |
|---|---|---|
| Catch Ibrahim and hand him to police / let him go / pay him / recruit him | `ch2_ibrahim` = `police`/`free`/`paid`/`recruited` ★ | Ibrahim's arc (SQ-02-02). If `police`, Karim is Cold to you all game. If `recruited`, he warns you of the Ch9 raid |
| Tell Radwan the truth or lie at the first interview | `ch2_radwan_truth` | Truth: Radwan's conscience +1 (needed for `honest`). Lie: he trusts you less but can't prove anything |
| Who reads the Codex: Bishoy / Wassef / Foundation scholars | `ch2_reader` | Foundation: Vasse gets a full photographic copy, and **is a step ahead at every House in Act I**. Bishoy: `rel_bishoy` +15 (Sinai gate). Wassef: costs 12,000 EGP, slower |
| Attend Youssef's daughter's wedding (SQ-02-05) | `ch2_wedding` ★ | **Ch10:** when Radwan (corrupt) raids your base, the Fahmy family flat in Shubra is open as a hideout. If you skipped the wedding, the door stays shut: *"Samah says you're not family."* |
| Help Umm Hassan's nephew with the police (SQ-02-04) | `ch2_umm_hassan` | Ch10: the rooftop isn't searched, because she lies for you |
| Karim's package: deliver unopened / open it / hand it to police | `ch2_package` ★ | Unopened: `rep_gebali` +10. Opened: you learn Karim is selling to Vasse (Ch9 leverage). Police: Gebali Cold, Ministry +10 |
| Pay off Omar Radwan's debt, expose it, or ignore it (SQ-02-09) | `ch2_omar` | Paid or exposed-to-father: Radwan's conscience +1 |

### Ch3 Alexandria
| Choice | Flag | Pays off |
|---|---|---|
| Free Lena from the collapsed catacomb shaft, or leave her | `ch3_lena_freed` ★ | Freed: `rel_lena` +25 (the start of her defection path). Left: she gets out herself, `rel_lena` -20, and remembers |
| House 1 scrolls: report to Dr. Hoda / hide them / sell one to Sabri | `ch3_scrolls` | Report: Ministry +10. Sell: +40,000 EGP, Keepers -10, and **that scroll turns up in Vasse's vault in Ch14** (an epilogue detail) |
| Dive with Yannis (legal, paid) or Sabri's boat (cheap, illegal) | `ch3_dive_boat` | Sabri: the coast guard incident (heat +1), and Sabri sells your location to Lena in Ch4 |

### Ch4 The Delta
| Choice | Flag | Pays off |
|---|---|---|
| **Big Choice 1** | `bc1_side` | §3 |
| The Radwan standoff at the Tanis checkpoint: spare / expose on camera / blackmail | `ch4_radwan` ★ | Spare: conscience +1. Expose: `radwan_path` locks `corrupt` early, but Ministry +15. Blackmail: he's a reluctant tool (police backup in Ch14 regardless of path, but he hates you) |
| Save guard Mahrous or the last scroll crate as the chamber floods | `ch4_mahrous` ★ | Saved: Mahrous testifies (Ministry +10), and he appears at *The Discovery* ending. Crate: +30 scrolls to House 2's count |
| Hide in Abu Ali's reeds, or run the checkpoint | `ch4_reeds` | Reeds: `rel_abuali` +, and he's a Ch10 river contact. Run: heat +2 |

### Ch5 The Faiyum
| Choice | Flag | Pays off |
|---|---|---|
| The Keeper warning from Sayed the potter: listen / threaten him / report him | `ch5_keeper_warning` ★ | Listen: Keepers +15, **shrine fast travel unlocks now**. Threaten: Keepers -20. Report: Keepers -30 and Ministry +5 |
| Save Dr. Rania's student in the Labyrinth's flooded wing (SQ-05-03) | `ch5_student` | Saved: Rania's whale-valley jobs, and she appears at *The Discovery* |
| The lake night with Amira | `rom_amira` (if Bonded) | Romance |

### Ch6 Western Desert
| Choice | Flag | Pays off |
|---|---|---|
| The stranded Bedouin boy: carry him (costs water) or leave him | `ch6_boy` ★ | Carry: Bedouin +25, and Salem rescues you in the storm. Leave: Bedouin -30, and the storm is a solo survival sequence |
| Cambyses finds: return them to the clan / report / sell | `ch6_cambyses` | Clan: Bedouin Sworn path. Sell: +150,000 EGP, Bedouin -20 |

### Ch7 Siwa (missable)
| Choice | Flag | Pays off |
|---|---|---|
| Learn some Siwi from Sheikh Yahya (or not) | `ch7_siwi` | Needed to hear the Word of Amun properly. Without it, a longer puzzle |
| Alexander's tomb: announce / keep secret / sell to Vasse | `ch7_alexander` ★ | Announce: Ministry +25, and world fame in the epilogue. Secret: Keepers +20. Sell: +5,000,000 EGP, Ministry -40, Keepers -30, and changes several endings' epilogues |

### Ch8 Hermopolis
| Choice | Flag | Pays off |
|---|---|---|
| How you get Miriam from the Keepers: negotiate / sneak her out / let her stay | `ch8_miriam` ★ | Negotiate (needs Keepers ≥ Neutral): `miriam_state` stays open, Keepers +10. Sneak: Keepers -20, and Miriam joins you now. Stay: she re-enters in Ch13 |
| Turn Wael into an informant | `ch8_wael` | Warnings before every Keeper move in Act III, and Keeper-hostile branches get easier |
| Steal Vasse's medical file from the Foundation's Minya clinic contact | `ch8_medical_file` | Radwan's proof item. Journalist bonus: it becomes a published story (Vasse -20) |

### Ch9 Luxor
| Choice | Flag | Pays off |
|---|---|---|
| Qurna: back Hagg Mahmoud or Karim in the family split | `ch9_gebali_heir` ★ | Hagg Mahmoud: the pact stands, the Serabit squeeze is available, and Karim may die in the raid. Karim: the Gebali side with Vasse, and Hagg Mahmoud is exiled |
| Bring Ibrahim on the Qurna job | `ch9_ibrahim_job` | If the job goes loud and he's there, `ibrahim_fate` = `dead` (the only way it happens) |
| **Switch sides** (once) | `bc1_switched` | `02_FACTIONS.md` §7 |
| **Big Choice 2** | `bc2_book_opened` | §4 |

### Ch10 The River
| Choice | Flag | Pays off |
|---|---|---|
| Radwan's decision (automatic from his conscience points) | `radwan_path` ★ | Locks here: two or more points = `honest` |
| The home base raid (if `corrupt`): where you hide | uses `ch2_wedding`, `ch2_umm_hassan`, Gebali Trusted | No hideout means arrest, then jail (see `06_SYSTEMS.md` §7) |
| Coptos echo quest (opened track only), or the Qufti family papers | `ch10_tomb_known` | Allows the return of the Book at the water gate |
| If Youssef was arrested and you didn't bail him out | `youssef_state` | `jailed`: he misses Ch14, and his family epilogue is bitter |

### Ch11 Aswan
| Choice | Flag | Pays off |
|---|---|---|
| Philae scrolls: give to the Nubian Museum / Ministry / keep | `ch11_philae` | Nubian Museum: Nubian +25 (Ch12 gate) |
| The night sail with Nour | `rom_nour` | Romance |

### Ch12 Lake Nasser (missable)
| Choice | Flag | Pays off |
|---|---|---|
| Record Hajja Fatma's memories for the village project | `ch12_memory` | The village account survives in the museum when its contributors allow sharing |
| House 6b: raise the scrolls / leave them in place | `house_6b`, `ch12_left_in_place` | Raised: a Library completeness bonus. Left: Nubian Sworn, and Hajja Fatma's blessing (an epilogue line) |

### Ch13 Sinai (missable, with a fallback)
| Choice | Flag | Pays off |
|---|---|---|
| Lena's choice (automatic from `rel_lena`) | `lena_choice` = `defect`/`neutral`/`betray` ★ | Betray: she takes the Book (opened track) or the Codex's final key (sealed track). You can chase her: SQ-13-M "The Monastery Road" |
| Miriam's rescue (if Vasse took her at the end of Ch11) | `miriam_state` | Fail and low trust: `dead`. Success: `saved` or `keeper` (her pick, based on your earlier talks) |
| The Serabit key or the Gebali squeeze | `ch13_key_source` | Both work. The squeeze route means Vasse also has the key (he ambushes you in Ch14) |

### Ch14 Beneath Giza
- The final confrontation (see the region file), then **Big Choice 3**.

---

## 8. TYPICAL VALUE SCALE (for writers)

| Action | Affinity change |
|---|---|
| A small kindness or joke that lands | +2 to +5 |
| Keeping a promise, defending them | +10 |
| Saving their life, a major sacrifice | +25 |
| A small lie they catch, or rudeness | -5 |
| A broken promise, abandoning them | -15 |
| Betrayal, getting them hurt or arrested | -30 |

**Reputation** changes run about 1.5× these numbers for faction-wide acts, and quarter-size
for small personal acts witnessed by a member.
