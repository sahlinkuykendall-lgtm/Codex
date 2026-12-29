# The Codex of Giza · The towns along the way

**P1.10 · 28 December 2026 · chatgbt-version**

The new material is optional. You can take the direct route to the four endings, or spend time with the people whose work makes the expedition possible. The earlier [campaign guide](CAMPAIGN_CHECK_P100.md) covers the main itinerary.

## Where to look

- In the Inspector, Fixer and Journalist openings, watch for a small envelope near an object. Envelopes appear when labels are on. The Archaeologist's Giza camp stays as it was. Work you did there can earn a new introduction in Cairo.
- In Cairo, visit the Print Works, the felucca landing or the riverside gardens. A note from home may be waiting. You can investigate even if nobody sent word.
- In Alexandria, look for brass clips near people working in the street. The casebook can point you to your next stop. Pay attention to invitations. Only the person who offers one will tell you where to go.
- From Tanis onward, a mint diamond in a room marks a new local story. Look at objects as well as people. **J** opens the casebook. Press **E** on a lead to follow it or **T** on foot to return to the main story.
- On the road, open **M** and look for little gold lanterns. Use **C** to travel, then walk left of the main entrance to a striped awning. Inside, try both workbenches in either order, then talk to the host. You can start with either workshop. A contact, an invitation, a work shift or a quiet trip through the loading gate can get you past a watch.
- **C** on foot takes a photograph. **Q** provides activity assistance. You still decide what happens next. Some traveling workers move on when their ride leaves. Finish surface errands before taking the winch down.

## What changed by chapter

Each number counts new decisions across the available routes. A question with three answers counts once. The count excludes door access, travel, inspection, activity retries, repeat dialogue and extra answers added to existing questions.

| Chapter | New decisions | A place or story to try |
|---|---:|---|
| I · Four openings | 27 | Three new stories in each of the three alternate openings. Look for the empty loft, the painted hull or a printing error. |
| II · Cairo | 9 | Follow a printer’s plate through three generations, help the clinic boats or find the subject of an empty portrait. |
| III · Alexandria | 44 | Eight neighborhood stories span all 16 main addresses. Four private follow-ups can open through earlier decisions. |
| IV · The Delta | 25 | A child’s kite signals a boat carrying medicine. Work on the quay can change how you read a map. |
| V · The Faiyum | 26 | Investigate an orchard’s water supply or help two potters settle who owns an experiment. |
| VI · Western Desert | 26 | A second van, unanswered radio calls and a fuel yard lead to different accounts of a rescue. |
| VII · Siwa Oasis | 27 | Follow the shadow theatre onto a roof or investigate a lost fruit variety in the seed vault. |
| VIII · Hermopolis | 27 | Decide who gets credit for a performance. Compare a parcel with a disputed cast. |
| IX · Luxor | 23 | Help a projectionist identify six reversed frames. The theatre's programme can earn you a screen. |
| X · The River | 23 | Follow a broken bell or an impossible timetable. Visit the line boat and the signal tower. |
| XI · Aswan & Philae | 23 | Organize a screening, find a missing chair or help the winch operator locate a drowned staircase. |
| XII · Lake Nasser | 23 | Record the sounds around an island and investigate who can claim property recovered from the lake. |
| XIII · Sinai | 23 | Trace a refrigerated delivery through the orchards and the mountain courier network. |
| XIII · The Luxor copy | 23 | Follow a consignment of glass negatives, a mail van or a possible hospital screening. This is the other itinerary. |
| XIV · Beneath Giza | 23 | Find out who still collects the departed crew’s bread. What you learn upstairs can help you below. |
| **All routes** | **372** | **85 new local storylines, four Alexandria follow-ups and 24 walkable workshops.** |

The 85 stories comprise 9 in the alternate openings, 3 in Cairo, 8 in Alexandria, 30 in Chapters IV–VIII and 35 across the later routes. Each pair of workshops has a separate shared story with six decisions. The 372 decisions include the workshops and the four follow-ups. Some decisions change a line or a reward. Others change a location, an invitation, who can help in a later scene or a page in the ending. A single trip cannot include every encounter.

## Chapter checks

| Check | Result |
|---|---|
| Giza camp | Checked all eight exits, 22 rooms and 123 interior targets. All 45 rendered views matched P1.00. |
| Alternate openings and Cairo | Reached 27 objects and 9 Cairo stops. Tried 72 answers, 117 cancellations and 27 reloads. Checked seven tickets, including one from before these additions. |
| Alexandria | Tested 1,280 selections, 152 reloads and both answers to each of four private invitations. Repeated the nine original journeys, 400 route checks and 45 restores. |
| IV–VIII | Exercised all 101 new local decisions through the dialogue controls, including both escort routes and reloads in the Faiyum and Siwa. |
| IX–XIV | Checked 119 new local decisions, 249 answers and 550 local sequences using prepared states, including both versions of XIII. |
| Workshops | 72 workshop visits, 144 distinct answers, 300 reloads, 288 cancellations and 24 album views. Checked 13 additional entries by prior contact, including both versions of XIII. Tried the 12 earned favors in their main scenes. |
| Campaign | 26 prepared departures × 3 readers × 3 credit decisions gave 234 completed journeys and 1,638 restores. This includes 108 Journalist journeys. All four endings were reached. |
| Route simulation | 1,200 runs sampled eight itineraries and 17 combinations of the Book's fate and the four endings. |
| Standalone build | Five trips from the Alexandria ticket reached the credits, including 1,386 rides, 69 resumes and all 20 activity types. Also checked the title, opening, camera and separate Express build. |

The controller checks use prepared saves, shortened travel, positioning near interactions and activity assistance. The branch simulation skips rendering. The standalone checks use Chromium via Qt WebEngine. These checks establish that the tested routes can finish. They do not measure unassisted play time, establish equal chapter lengths or exhaust every combination.

## Repeating the checks

Run from the repository root. The branch simulation needs Node. The browser checks use Playwright and Chromium. Set CHROMIUM to the browser executable if needed.

```sh
node tools/poke_checks/poke_first_stories.js
node tools/poke_checks/poke_alex_more.js
node tools/poke_checks/poke_lanterns.js
node tools/poke_checks/poke_continuity.js
node tools/poke_checks/poke_voyage.js
node tools/poke_checks/poke_branches.js 1200
```
