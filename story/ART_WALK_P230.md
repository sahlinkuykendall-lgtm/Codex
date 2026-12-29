# The Codex of Giza · P2.30 field notes

This edition follows the same investigation as [P2.20](https://github.com/sahlinkuykendall-lgtm/Codex/commit/b81133f54a3471cbac02538b648704a7be891494). The four starts, invitations, evidence, optional jobs, routes, checkpoint and four endings retain their original conditions. The people on the street have new things to say to one another. You can ignore those conversations and still follow the same story.

## A short walk

Start as the archaeologist. On the evening shift, look near the darkroom around 20:30. Wait long enough to see the lamp tender handle the wick. Use **G** to greet a worker. **E** still handles ordinary interactions. Try stopping by after a delivery, then leaving and coming back. Two people who meet at work can mention each other. The pair's own routine can change with the number of meetings.

Try the wider camera zoom to see more of the roofline. Compare a sunny street with the same street after dark. The strongest lighting setting adds a softer shadow edge and can cast a second shadow away from a nearby lamp. Reduced Motion quiets the moving details. Decorative light never determines whether a guard sees you.

For a short second visit, try the journalist. Check the time on the station clock, then look around the photographer's studio. Watch the line of prints on the roof and the marks left by the tripod inside.

## Places to compare

The list names locations. It leaves the way in and the outcomes for you to find. Different journeys can miss entire rows.

| Chapter | Stop | What to look for |
| --- | --- | --- |
| I · Giza | Miriam's tent and the site office | Indigo cloth and brass weights echo the entrance. Wires and cane shade mark the office. |
| I · Saqqara | Village café and bakery | Woven shade, a cooling rack, loaves and tiled work areas. |
| I · Marsa Tarfa | Hotel and dive shop | Rose planters on the terrace and fins drying above the shop. |
| I · Port Said | Station and Studio Magdy | A working clock, a roof light and prints drying in a row. |
| II · Cairo | Zamalek and the wedding | Compare the rose trellis with the canopy of flowers. Stop for mint tea at El-Fishawy around 13:15. |
| III · Alexandria | Waterfront, tram depot and catacombs | Rope work near the harbor, enamel shelter signs and wheel hoists. The underground rooms get no window light. |
| IV · The Delta | Tanis gate | Match the kite outside to the ones inside. Look for the rubber stamp. |
| V · The Faiyum | Tunis kiln | The fire moves behind the clay pots. Look for changes in the glow at dusk. |
| VI · Western Desert | Repair shed | The tire tracks line up with the workshop. Look for the hook on the bench. |
| VII · Siwa Oasis | Shali and the guest house | Stepped earthen walls, woven floor coverings, the date harvest and the kitchen oven. |
| VIII · Hermopolis | The stone baboons | Two seated guardians outside and a smaller pair inside. |
| IX · Luxor | Deir el-Bahari | Terraces and painted columns rise in steps above the forecourt. |
| X · The River | Sobek Queen | Lifebelts and a compass inlay. Try the moorings around 10:52 for a shared break. |
| XI · Aswan & Philae | Old Cataract | Arched balconies, tiles, flowers and the guest ledger. |
| XII · Lake Nasser | Airfield and playback raft | A tower and windsock at the terminal. A hatch and coils of line aboard the raft. |
| XIII · Sinai | Monastery library | Tiers of masonry, books, an open letter and a woven runner. |
| XIII · The Luxor copy | Print office and survey darkroom | Look for the press and the red light over the negatives. |
| XIV · Beneath Giza | Crew gate and winch house | A shift clock, lift machinery and the field radio. Below the gate, look for rails, gauges and cedar drawers. |

## Existing journeys

The campaign still uses the P2.20 save keys. The extra pair history is optional. A save without it starts with unfamiliar workers. The history sits alongside the street records. It does not award money, reveal clues, change a relationship with a story character or unlock a location. No worker can obstruct a door.

Browsers can give a downloaded file its own storage. If a newly named copy shows no journeys, keep the previous file and its browser profile. The two practice downloads use their own keys so their progress stays separate from the campaign.

## How this build was checked

- The opening art check covers 85 door anchors, 84 exterior structures and 103 room treatments across four starts.
- The pavement cache was compared with direct tile drawing at three viewport sizes. All 264 test positions matched pixel for pixel. At the café, hotel and station, the pavement overlay went from 12,506 draws onto the main canvas to 99 over 99 views. This figure excludes the separate work of refreshing the cached sheet. Frame rates depend on the device.
- The city check draws 192 views at 96 addresses, plus eight tram stops. The later route check inspects 192 addresses on twelve maps, including both versions of XIII. The test traveler had 156 open and 36 locked entrances. Locked rooms were inspected with separate test positions. Controller movement reached each room's person, exhibit and supply point, 576 targets in total.
- The workday check includes 108 pairs, twelve jobs and three shared-break routines. A separate schedule sweep checked for stationary workers standing on top of each other. People in motion can still pass one another.
- The continuity check uses 26 departure states, three readers and three credit choices. Its 234 journeys include 108 journalist combinations, 1,638 restores and 26 retries. Results matched P2.20. Each of the four endings appeared.
- Eighteen representative P2.20 saves loaded into the new campaign with their sampled story and inventory values intact. Those tests used a shared storage environment.
- Automated tests include controller inputs, direct scene setups and simulations. The story simulations begin at the handoff to Chapter IV and assume successful activities. They are separate from the activity and movement checks. They cannot prove every possible playthrough, device or input sequence.

## Recheck the story

The optional comparison in `tools/poke_checks/poke_branches.js` checks recorded P2.20 outcomes. Each run covers 1,200 journeys. It compares the sequence of scene text, goals, answers offered, chosen labels, responses, money and final reports, routes, flags and inventory. The references came from the prior commit. Keep them separate from any future intentional story revisions.

```sh
for seed in 4201 5678 8939 9941 13013
do
  node tools/poke_checks/poke_branches.js 1200 --check-220 "$seed" || exit 1
done
```

The five sets together exercised 2,329,255 selections. A selection is a visit to a choice during a simulation. Several visits can involve the same decision.
