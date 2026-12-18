# CH6 — THE WESTERN DESERT

| | |
|---|---|
| Act | II · story plan |
| Biome | Deep desert: the Bahariya oasis town and palm groves, the Black Desert's volcanic hills, the **White Desert's chalk formations**, Crystal Mountain, hot springs, the dune ocean of the Great Sand Sea |
| Size | **Huge** (the biggest open landscape in the game) |
| Main / side hours | 2.5 / 5 |
| Revisit | **Partial.** Bahariya town and the Black and White Deserts stay ↺ by road from Cairo. **The Great Sand Sea ⟶ closes after the sandstorm** (the dunes bury the track and the lost-army site) |
| Real places | **Bawiti** (Bahariya), the **Valley of the Golden Mummies** (found 1996), the **Temple of Alexander at Bahariya** (with Alexander's cartouches), the **Black Desert**, **Crystal Mountain**, the **White Desert** (the "Mushroom and Chicken" formations), **Bir Sitta** hot springs, the **Great Sand Sea** |
| Built assets reused | The **White Desert chalk formations** (V3.8.x) and desert terrain systems from the old Ch1 |

---

## ARRIVAL
Five hours of desert road from Cairo or the Faiyum. **Lt. Tamer Saad's** checkpoint at the
oasis edge checks permits, and foreigners need one for the deep desert (a real
requirement). Bribe, show a Ministry permit, or talk (Egyptian Arabic 2).
**Aisha** explains why everything costs so much (see `05_ECONOMY.md` §1).

---

## MAIN BEATS

1. **The Keeper refuge.** Miriam's fuel receipts lead to an old mud-brick house in Bawiti's
   abandoned old town. It's a Keeper refuge, and it's empty. The old caretaker says she was
   here *“until they sent for the car. She said the birds were calling her home, so they took her to the river.”* *(She's at Hermopolis. It pays off in Ch8.)*
   The caretaker recommends **Siwa** for the Word of Amun. He has seen people try the damaged version at Bahariya.
2. **Sheikh Salem's camp.** To reach Siwa across the desert you need a guide. You're taken
   to **Sheikh Salem**'s camp in the Black Desert: coffee three times, bread and salt, a
   hospitality test in dialogue (refusing food or rushing to business costs rep). His
   daughter **Aisha** will guide you if he agrees.
3. **The road west.** The caravan route into the Great Sand Sea past the White Desert (the
   chalk formations are the landmarks, and navigation uses them). Water management starts
   to matter here (thirst runs ×3).
4. **The stranded boy.** A Bedouin boy (Aisha's cousin Hamdi), his motorbike broken, is
   alone with no water. **`ch6_boy`** ★: carry him (you share water, which is slower and
   riskier) or leave him with a promise to send help. Play **A seat on the way back** here.
5. **The sandstorm** (the staged event). Aisha warned at breakfast: *"The sky will go yellow
   after noon."* After noon the sky goes yellow, and the storm hits.
   - **If `ch6_boy` = carried:** Salem's riders find you. It's a
     scripted rescue with you sheltering among the chalk towers.
   - **Otherwise:** a solo **survival sequence**, where you navigate by chalk landmarks,
     ration water and find a well. Failing means "Stranded" (`06_SYSTEMS.md` §7).
   - The storm buries the track behind you. Mark the road closed and let the player explore the exposed camp from the safe side once before the dunes cover it.
6. **The lost army.** The storm strips a dune and exposes bronze. Persian arrowheads, a
   sword, a skeleton in armor: **the Lost Army of Cambyses** (524 BC, real legend). This is
   optional, and starts **SQ-06-03** (it continues in Siwa). On leaving the ridge, close the Great Sand Sea site. Aisha can take the field report, the clan's share or the sale instructions at Bahariya if Siwa stays closed.
7. **Siwa access** (see `02_FACTIONS.md` and `01_CHARACTERS.md`). You get in with
   `rel_salem` ≥ 25 **or** `rep_bedouin` ≥ Warm **or** a Ministry desert permit.
   - **If you have none of these, Siwa is RESTRICTED.** The **fallback**: the Word of Amun
     was also carved, damaged, into the **Temple of Alexander at Bahariya** (a real temple;
     the carving is fiction). A harder sound puzzle there gives the same key. Match the seven vent lengths to the seven tones on a hand bellows. A broken reed leaves one interval blank. Play the phrase against the echo to fill the gap. Show the same information with pulsing bars and captions. Save the complete sequence for House 4 and Giza.

## The Second Column · A seat on the way back

At the refuge, turn over the fuel receipt from Miriam's car. She signed for the fuel. A second hand signed for the empty car on its way **back** to the Faiyum. It cost more to send it back empty. The caretaker points out the driver's bus ticket stapled to the corner.

> **Aisha**  
> You keep asking how many people went with her. You're the first one who's asked who came back.

At Hamdi's bike the same question becomes a practical one. Let the player move a water can off the seat, or pick up the radio.

- **Make room.** *“Take my seat. You can tell me which way I'm walking.”* Carry him to the truck, split the last cool bottle and walk alongside on the slow climb. Hamdi recognizes a tilted chalk spur from the back window. His call brings Salem's riders in the storm. If Aisha isn't guiding, he gives the bearing himself.
- **Send help.** *“Stay with the bike. I'll give them this milepost.”* Read the number back to the driver who answers. His truck turns away from your route to collect Hamdi. When you reach the well alone his voice is on the radio, asking where **you** got to. No bike job or messenger. The refusal still costs Bedouin standing.

If Aisha declines to guide, travel in sight of the scheduled supply convoy to the split. Its driver supplies the road book and weather warning. Permits still determine onward travel. No water or failed navigation brings the existing Stranded recovery to the nearest camp. Keep the rescue decision and its cost. The storm never removes the Bahariya puzzle.

### A wheel in the doorway

After the storm, a flatbed runs from the safe side of the ridge to Bawiti and back. If you carried Hamdi, look for him beside the repair shed. His front wheel spins whenever a bus passes. He is sitting there trying to true it. Help before the **first onward departure from the region** and finish SQ-06-10 by riding the back lanes together. Outside the bakery he passes a folded **wedding invitation** through the spokes. His cousin in Siwa needs somebody to take a parcel of coffee to the bride's family.

If you sent the truck he went straight home with the driver. If you rode on without repairing the bike, an uncle has fetched it by the time you come back. In both cases another cousin carries the coffee. The empty hook on the shed wall swings when the bus passes. A later desert permit can get you into Siwa, but only Hamdi could have put your name on the parcel.

**Leaving:**
- **With access:** Salem's caravan or the army road to **Ch7 Siwa**.
- **Without access:** back to Cairo, then south to **Ch8 Hermopolis** (Ch7 is skipped).

---

## SIDE QUESTS

| ID | Name | Giver | Summary | Outcome |
|---|---|---|---|---|
| SQ-06-01 | The Golden Mummies | A Bawiti museum guard | The **Valley of the Golden Mummies** (real, 1996). Night looters are digging an unexcavated tomb. Stop them, or join them | Ministry + or money. A Keeper shrine tile |
| SQ-06-02 | Crystal Mountain | Aisha | A calcite ridge (real). Photograph it at sunrise for a travel magazine | A photo job, and Aisha + |
| SQ-06-03 | **The Lost Army of Cambyses** | Aisha | A chain: map the storm-exposed sites, then follow a Persian officer's trail to Siwa (continues in Ch7) | Mark `cambyses_found` once the site has been mapped. Resolve `ch6_cambyses` once, here if Siwa is closed or in SQ-07-06 otherwise. Return it to the clan, report, or sell (+150,000, Bedouin -20) |
| SQ-06-04 | Salem's Stars | Sheikh Salem | A night in the Black Desert: Bedouin star names and a poem. Name three stars correctly | Bedouin dialect XP, and Salem + |
| SQ-06-05 | Bir Sitta | A spring keeper | A hot-springs dispute between a hotel and farmers. Mediate it | Rep, and a free rest point |
| SQ-06-06 | The Mushroom and the Chicken | A tourist guide | Rescue a tour group whose jeep broke down among the famous White Desert formations | Money, and the guide becomes a jeep-hire discount |
| SQ-06-07 | Tamer's Dilemma | Lt. Tamer | He knows a smuggler is moving guns, but his captain is paid. Help him catch the smuggler clean | Ministry +, and Tamer waves you through forever |
| SQ-06-08 | The Camel Market | A camel trader | Buy your first camel (haggling). A race at the oasis edge | A camel, and riding XP |
| SQ-06-09 | The Hungarian's Cache | A 1930s logbook in the refuge | The explorer **László Almásy** (real, 1930s) left a supply cache out in the desert. Find it | A Rare find: his map, which marks a Siwa secret (Alexander chain) |
| SQ-06-10 | Hamdi's Bike | Hamdi (if carried, before leaving Bahariya) | Fix his motorbike (carpentry-lite and parts) | Bedouin +, and Hamdi becomes a messenger |

## JOBS
- Camel caravan escort
- Date harvest (Bahariya)
- Desert tour guiding
- Detector hunting (Roman sites)
- Photography

## SECRETS
- **The White Desert "Inselberg"**, the tallest chalk tower: climbable, with Keeper shrine
  tile #4 at the top
- **The Black Desert's lava cave:** a Rare find and a desert fox den (a pet-companion
  easter egg)
- **Star collectibles:** 12 Bedouin star names learned across the desert nights

## DAY / NIGHT
- Travel at dawn and dusk; noon is dangerous (thirst ×5).
- Nights are cold (a fire is needed at camp).
