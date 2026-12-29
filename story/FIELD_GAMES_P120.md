# Field games · P1.20

Use the campaign to play for story consequences. Open `poke.html#trials` for the twenty expedition games in isolation. The practice table has its own record book and a different set of questions for the last lock. It never writes a campaign save. Pick a set with Left and Right, switch games with Up and Down, and press E to enter. C deals another layout where the game supports different layouts.

## What to try

| Chapter | A hands-on activity |
|---|---|
| I · Giza | Brush a fossil, sieve pottery, aim the lamp or make tea. Pause with P to reread the instructions. T restarts tea or sieving while paused. |
| I · Inspector | Compare seals with the paired magnifiers. Press T while paused to restart a seal inspection. Answer visitors’ questions on the pyramid tour. |
| I · Fixer | Try the brass pin lock, guide the launch through a nighttime pursuit and handle the rescue in stages. |
| I · Journalist | Try the fine focus on a photograph. The clasp keeps the original assist. |
| II · Cairo | Jump with Space or duck with Down during the chase. Fit the torn tracing together or follow the wedding drummer. Preview your first move on Amal’s tawla board. |
| III · Alexandria | Try sonar with C and a quiet underwater glide with V. Turn the two valves, operate the rescue hoist, split the star rings or compare the carbon copies. |
| IV · The Delta | Align both rings at the obelisk. Switch rings with Up or Down. At the winch, follow the drifting raft if you choose the left ring. |
| V · The Faiyum | At the Glaze kitchen’s potter’s wheel, choose “Lift the fine slip.” Brush away gold sand, then press C for the fine brush to clear red clay. |
| VI · Western Desert | Read gusts and lulls. Brace with V on exposed ground and rest at the shelter flags. |
| VII · Siwa | Watch the illuminated stones. Repeat each direction with a separate press. E repeats the demonstration. |
| VIII · Hermopolis | Repeat the pattern at the seven vents. Compare the title slip with the Hawara image and flag three changed marks. |
| IX · Luxor | At the two jambs, work from left to right. Turning a seal also turns its right neighbor in the opposite direction. |
| X · The River | Race between the pennants. Faster water gives a boost. Brake before a sharp turn. |
| XI · Aswan & Philae | Make a dive, kick faster with V and use the stream of bubbles to extend your time underwater. |
| XII · Lake Nasser | Frame a photograph, use V for fine aim and hold still to steady the focus needle. |
| XIII · Both routes | Time a rope crossing on the scratched holds or study darkroom evidence in the alternate itinerary. |
| XIV · Beneath Giza | Use your journey notes at the bronze door. Choose an answer with Up or Down, then press E to set each of the seven pins. |
 
Your itinerary and choices determine which activities you encounter. In Chapters IV–XIV, look for workshop lanterns under striped awnings to the left of the main doors. A workshop activity starts when you choose the hands-on option at its bench.

## Difficulty and recovery

- Chapter I has P for activity help. Q slows selected timing challenges. Port Said retains its own assistance controls.
- Cairo offers an untimed chase route. In Alexandria you can hand part of the manual rescue back to Lena.
- Expedition activities begin after confirmation. P pauses them, Esc leaves and Q offers assistance. A win only counts after you confirm it. An unanswered story choice remains unanswered.
- A practice time requires an unassisted finish. Pause time does not count. Practice records are browser-local.

## Checks

The controller test runs all 20 expedition games at 20, approximately 30 and approximately 60 updates per second, with 12 layouts per activity. It can read generated puzzle data and sends control inputs. All 240 unassisted finishes and 240 cancellations passed in Chromium. The test checks that pause stops the clock, a canceled run leaves the story unchanged and a completed run pays once. Some layouts are fixed by story design.

The Alexandria test covers movement through two dives, two rescue methods, the independent disk and the Journalist's carbon sheet. Separate checks covered the four Cairo chase approaches, the wedding and ink work, the opening routes and selected timed activities. These are automated checks. Human reaction time and the difficulty of finding clues still need playtesting.
