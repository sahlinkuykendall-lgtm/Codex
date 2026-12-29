# Field games · P1.20

Use the campaign to play for story consequences. Open `poke.html#trials` for the twenty expedition games in isolation. The practice table has its own record book and a different set of questions for the last lock. It never writes a campaign save. Pick a set with Left and Right, switch games with Up and Down, and press E to enter. C deals another layout where the game supports different layouts.

## What to try

| Chapter | A hands-on activity |
|---|---|
| I · Giza | Brush a fossil, sieve pottery, aim the lamp or make tea. Pause with P to reread the instructions. T restarts the unfinished tea, seal or sieve activity while paused. |
| I · Inspector | Use the paired magnifiers on seals and keep the whole party together on the pyramid tour. |
| I · Fixer | Try the brass pin lock, guide the launch through a nighttime pursuit and handle the rescue in stages. |
| I · Journalist | Try the fine focus on a photograph. The clasp keeps the original assist. |
| II · Cairo | Duck or jump through the chase, inspect torn ink edges or follow the wedding drummer. The street puzzles preview the consequences of a move. |
| III · Alexandria | Try sonar with C and a quiet underwater glide with V. Turn the two valves, operate the rescue hoist, split the star rings or compare the carbon copies. |
| IV · The Delta | Change speed on the bends and time a drifting catch. Stay over the raft during the lift. |
| V · The Faiyum | Sweep the pale sand with the wide brush, then switch to fine with C and uncover the glaze beneath the clay. |
| VI · Western Desert | Read gusts and lulls. Brace with V on exposed ground and rest at the shelter flags. |
| VII · Siwa | Watch the illuminated stones. Repeat each direction with a separate press. E repeats the demonstration. |
| VIII · Hermopolis | Rotate channel pieces and watch the water advance. Inspect the two impressions for changed marks. |
| IX · Luxor | Match the outer spokes, switch rings with Up or Down and align the inner diamonds. |
| X · The River | Race between the pennants. Faster water gives a boost. Brake before a sharp turn. |
| XI · Aswan & Philae | Make a dive, kick faster with V and use the stream of bubbles to extend your time underwater. |
| XII · Lake Nasser | Frame a photograph, use V for fine aim and hold still to steady the focus needle. |
| XIII · Both routes | Time a rope crossing on the scratched holds or study darkroom evidence in the alternate itinerary. |
| XIV · Beneath Giza | Examine the rotating lock. All seven answers still come from the player's journey. |
 
These are examples of the mechanics across the campaign. Which activities appear depends on your itinerary and the tasks you accept.

## Difficulty and recovery

- Chapter I has P for activity help. Q slows selected timing challenges. Port Said retains its own assistance controls.
- Cairo offers an untimed chase route. In Alexandria you can hand part of the manual rescue back to Lena.
- Expedition activities begin after confirmation. P pauses them, Esc leaves and Q offers assistance. A win only counts after you confirm it. An unanswered story choice remains unanswered.
- A practice time requires an unassisted finish. Pause time does not count. Practice records are browser-local.

## Checks

The controller test runs all 20 expedition games at 20, approximately 30 and approximately 60 updates per second, with 12 layouts per activity. It can read generated puzzle data and sends control inputs. All 240 unassisted finishes and 240 cancellations passed in Chromium. The test checks that pause stops the clock, a canceled run leaves the story unchanged and a completed run pays once. Some layouts are fixed by story design.

The Alexandria test covers movement through two dives, two rescue methods, the independent disk and the Journalist's carbon sheet. Separate checks covered the four Cairo chase approaches, the wedding and ink work, the opening routes and selected timed activities. These are automated checks. Human reaction time and the difficulty of finding clues still need playtesting.
