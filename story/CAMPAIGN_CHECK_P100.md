# The Codex of Giza · Chapter check

**P1.00 · 24 December 2026 · chatgbt-version**

All four backgrounds can reach the last chapter. The checks reached all four endings. This page mentions places and characters along the way but leaves the ending choices and their consequences out.

## Playing the campaign

Start a new game for the complete story. An existing P0.87 Alexandria ticket also works at the minibus if the browser can see the earlier save. A different file path, browser or profile can have its own storage. Keep the old file and save until you have checked Continue. The separate Delta Express build starts with a choice of four sample histories and uses its own save.

From Tanis onward use **M** to browse addresses, **C** on the map to travel, **E** to pin an address and **T** to track the main story again. **C** on foot takes a photograph. **J** opens the casebook. **Q** assists with an activity and leaves the story decision to you. The winch keeps a separate checkpoint before the descent.

## Chapter review

The later maps each have 16 addresses with interiors and four off-road discoveries. The two versions of XIII have different places and stories. The numbers below count authored side stories, including opportunities that depend on previous decisions. They are not a checklist for a single playthrough. The early chapters use different opening and city systems.

| Chapter | Optional content | What the review covered |
|---|---|---|
| I · Four openings | Varies by background | Checked Giza's eight exits, 22 rooms and 123 interior targets. Compared 45 Giza views with P0.87. Fixed an Inspector warning that could miss the 04:40 clock limit and stale objectives in older saves. Restored the Fixer's crossing and deck state on reload. Checked 18 Journalist runs, 52 reloads, nine local stories and three secrets. |
| II · Cairo | 24 neighborhood stories plus city leads | Checked 6,400 walking connections, 80 taxi trips and 59 local outcomes. Fixed the return objective so the player goes to Ramses Station. Checked reader and attribution choices, including the Journalist's evidence. |
| III · Alexandria | Harbor leads, invitations and rescues | Checked nine journeys, 400 routes and 45 restores. Tested returning to the city and using the minibus ticket. The road keeps the departure record separate from later changes. |
| IV · The Delta | 11 stories | Checked arriving at night and without money, checkpoint access, debt and the rescued roll count. |
| V · The Faiyum | 11 stories | Reviewed the rescue deadline, alternate help from Rania and rewards. Missing a rescue now closes the opportunity without marking it successful. |
| VI · Western Desert | 12 stories | Followed the storm, fuel and permit choices, including the route past Siwa. Checked that a closed ridge stays closed after committing to a route. |
| VII · Siwa Oasis | 12 stories | Checked the wedding invitation, kitchen access, the pebble and earlier contacts. Also tested leaving Siwa out of the journey. |
| VIII · Hermopolis | 13 stories | Checked the seven vents and the route without Wael or money. Tested the stealth alternative and Zaki's response. |
| IX · Luxor | 15 stories | Checked the river crossing and Ibrahim's status before the bronze table. The game records who was present at that moment so later relationship changes cannot substitute another person. |
| X · The River | 14 stories | Checked the bail window, midnight departure, disembarking after the heist and closing crew work once the ship has left. |
| XI · Aswan & Philae | 13 stories | Checked Samah's route when Youssef is unavailable, the free launch, museum access and the dive lesson before the lake trip. |
| XII · Lake Nasser | 12 stories | Checked the photographer's clue with measurements and the route that skips the lake. The 60 Ballana records left underwater no longer appear in the ending inventory or sale value. |
| XIII · Sinai or the Luxor copy | 20 or 17 stories | Tested both itineraries. Checked handoffs, missing contacts, Miriam's availability, who can receive a gift and the difference between losing a key and losing the Book. |
| XIV · Beneath Giza | 12 stories | Checked the seven-key puzzle, help and solo access, the descent save, cancellation, payment, ending history and return eligibility. Tested six possible people in five specific finale situations each. |

## What passed

| Test | Coverage | Limits |
|---|---|---|
| Continuity | 26 Chapter I departures × 3 readers × 3 attributions gave 234 completed journeys, including 108 Journalist journeys and 1,638 restores. | Starts from prepared departure states. Positions the player near targets and uses activity assistance. Other decisions rotate across the runs. |
| Branches | 1,200 seeded runs from Chapter IV covered eight itineraries, 20 activity types and 17 combinations of the Book's fate and the four endings. | Runs decision logic without walking, rendering or playing the activities. The 17 combinations are variations within the four endings. |
| Browser | Five journeys from the Alexandria ticket through the finale, 996 rides and 69 resumes. Also checked the opening, camera, room views and the separate shortcut. | Uses the game controls, assists activities and shortens walking inside rooms. |
| Movement and activities | Checked access to the 192 addresses and 48 outdoor discoveries across the regional variants. Separately solved all 20 activity types with scripted keyboard inputs and assistance off. | Checks paths and mechanics. It cannot tell us how difficult a clue feels to a new player. |

The larger cities and the road chapters have different scales. The road chapters share building components and concentrate their stories in smaller areas. Human playtime and perceived density have not been measured. The checks sample combinations of secondary choices and cannot rule out every possible conflict.

## Running the checks again

From the repository root, use Node for the first check. The browser checks also need Playwright and Chromium. Set `CHROMIUM` to a local browser executable if needed. Use a clean test profile.

```sh
node tools/poke_checks/poke_branches.js 1200
node tools/poke_checks/poke_continuity.js
node tools/poke_checks/poke_voyage.js
node tools/poke_checks/poke_inspector.js
node tools/poke_checks/poke_fixer.js
```

For this review the controller tests also ran through a local canvas harness and the standalone browser checks ran in Chromium via Qt WebEngine. The table includes supplementary one-off checks alongside the tests kept in the repository.
