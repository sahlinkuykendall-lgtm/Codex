# The Codex of Giza — four endings

**Chapter 14 story design.** Who can read the Library when the player is gone? Only four states of the archive can end the campaign. Both tracks allow all four. Each has a single closing scene and one last image. Resolve the Book before the archive. Its price changes who comes home.

## Private routing rules

Never show this table to the player. A phone rings, somebody brings the local seal, a courier waits for a signature. Let people reveal their own intentions. Keep the scores, unavailable actions, pledge count, future losses and ending names off the screen. The one-way descent and an explicit act of destruction warrant clear language.

| `bc3_library` | Ending | Available when |
|---|---|---|
| `reveal` | 1. The Discovery | Unless Hostile Ministry, Cold or worse Amira and corrupt Radwan all coincide. |
| `reseal` | 2. The Burial | Keepers above Hostile, or a field or river pledge. Willing former Keepers still count after Saqqara. |
| `sell` | 3. The Sale | Vasse alive, free and offering, or Gebali above Cold. A takeover bypasses this check. |
| `burn` | 4. The Fire | Always possible while the player controls the room. |

Recheck access after Vasse's departure. If the only action left would be arson, a duty conservator accepts a witnessed emergency deposit. Play The Discovery without sponsorship, immunity or a place on stage. No accident or missed timed input commits a final choice. Save one archive outcome for the credits.

## At the water gate

Resolve `ch14_book` once. These scenes occur during the campaign. If the player kept the box sealed, record `sealed` and go directly to the archive decision. The box follows the archive unless a buyer refuses it. On the opened track the player can read, return or destroy the Book. If Vasse keeps control, use `taken` on either track.

### The Scribe

*Opened ·* `ch14_book = read`

> **Player — Finish it**
> Pass me the lamp. I want to see the last line.

**Sit down.** A pencil rolls towards the edge of the table. Catch it. The first line gives the player the speech of every animal within hearing. At the second, the gods are visible between the shelves. One is watching the pencil. Hold on its eye until the player looks away.

Resolve Vasse's request **before** the last line. He asks to read a single line with the player. Refuse and he dies at the threshold. Let him and he takes on a claim of his own, speaking to an empty place beside him as if someone has come to collect him. This fragment cannot replace the player's claim or grant him the whole Book.

If there is a Claimed person, give them a line from [the river scenes](#the-river-scenes). They know what the player is about to do. An apology, a promise to remember or silence changes their answer. None of these can pay the price.

- **Read to the end.** The Claimed is lost for good. In the later river scene their footprints go into the water. Stay ashore with the person who came looking for them. For Ibrahim keep the camera on his abandoned bag and the adults calling his name. No recovered friend or romance can cancel the last line.
- **The Exchange, Keepers Sworn with an active claim.** Before the last line Sitt Meret has taught the player how to put their own name in the empty space. *“Read mine. Let them go home.”* The Claimed draws breath. The player remains long-lived and bound to the Book. Each year the person who was freed can leave a letter at the door. One year the handwriting changes.
- **No claim.** If nobody qualified when the Book was opened, leave the other chair empty. The player understands every bird on the river. The evening call log is empty too. Never select a new victim at this table.

The operator calls down to ask which way the cases are going. Return to the archive. After the Exchange the Book stays with the bound player in a watch room outside the stacks. Send their instructions up the lift. An ally or duty operator handles actions on the surface. The sacrifice stands even if the archive burns.

### The Return

*Opened ·* `ch14_book = return` *· requires* `ch10_tomb_known`

> **Player — Ask for the car**
> Saqqara. There's a family there that's waited long enough.

The Inspector recognizes the turn before the headlights reach it. Other backgrounds need the Coptos echo or the Qufti papers. The Inspector gets the location automatically after Chapter 9. Check at the end of Chapter 12. The tomb and its family follow the game's version of the Setne tale.

**Carry the box.** A road with speed bumps, a plastic bag blowing against the windscreen. If the Claimed is in the car, the driver asks if the patient in the back needs a hospital. If the Claimed is still missing, leave the rear seat empty. The belt alarm keeps sounding.

At Saqqara, put the Book back into Naneferkaptah's hands. In the painting, Ahwere turns her eyes towards her son Merib. He looks back. Let the player lower the light. In the sudden dark the Claimed speaks first. If they were lost at the gate, they wake on the steps outside. If nobody was Claimed, let the player hear a bird and realize they can no longer understand it.

> **Youssef, if freed**
> Please tell me you didn't pay him to wait with the meter running.

With the Inspector, Fathi has brought the wrong key ring. Umm Sabry has the right one and a blanket. At Neutral or better, Sitt Meret is present. She sits down and cries until someone fetches her a glass of water. If Hostile she arrives in time to see the others coming out. **The Keepers disband either way.** A Keeper Miriam gets to decide what to do on her first free morning.

Somebody tries to take a group photo. On the second attempt the person who was missing pulls the photographer into the middle. The phone rings in their hand. The next shift starts in an hour and someone has to sign for the cases. Go back to Giza.

### A single page

*Opened ·* `ch14_book = burn`

> **Player**  
> Just this one. Take the rest of the cart away from me.

Wait for the cart to clear. As the last line curls up, somebody knocks on the other side of the gate. A Claimed person comes back even if still missing. They remember a room where a voice kept calling the roll. Some mornings they wake just before their name. With nobody Claimed, the player hears their own name instead. The lamp goes out. The shelves are still there.

### The Usurper

*Either track ·* `ch14_book = taken`

Vasse can keep the box after the missed River Heist, receive the opened Book from a betraying Lena, or retain it after the failed Monastery Road pursuit. On the sealed route Lena steals the final key. A stolen key alone cannot put the Book in his hands.

Any one of a defected Lena, honest Radwan, Gebali Sworn, saved Miriam or Stealth 4 suffices to stop him. Show the actual intervention in [Chapter 14](regions/ch14_beneath_giza.md). The full reading must never begin when the player successfully recovers the Book.

**Change hands.** Put the player behind Vasse's eyes. A hand rises to straighten a cuff. It takes two attempts. The player can ask for water or refuse it. The protagonist, across the table, answers in their own words from an earlier conversation. This is the last time we control where Vasse looks.

> **Vasse**
> I would like ten minutes in which nobody tells me to make the most of them.

On the sealed route his men carry the box out unopened. His hand steadies only when the pilot confirms receipt. On the opened route he reads. The pain goes. Every voice he has ever bought begins speaking at once. The gods lean close enough to blot out the work lamps. The previous Claimed is freed.

Stealth 3 or an ally gets the player out with a consignment number. Otherwise a rescue team finds them alive and silent at the door. Follow the case to [The Sale](#3-the-sale). Set `bc3_library = sell` with no signature and no payment.

## 1. The Discovery

*Both tracks ·* `reveal`

> **Player — Call it in**
> I'm under the causeway. I have an inventory and people who can verify it. Get somebody down here who knows what happens to wet paper.

A tired woman at the Ministry asks the player to spell their name. A second voice, further from the phone, says, *“Ask how wet.”* For the first time tonight two people are arguing about the right problem.

**Carry the first case.** The conservators seal the first roll in a transit case and pass it up the shaft hand to hand. Put the camera just inside the rim. Names and gloved hands pass over the lens. At the top, a television producer tries to take the case. The player has to wait for the last pair of gloves.

**At the handoff.** With two independent pledges there is a co-signed carbon copy on the desk. The player can give it to the partners to register (`ch14_shared = true`) or file a single copy with the conservator. Without the agreement the conservator registers it as usual. The same public archive opens either way. Continue to the interview.

At dawn a reporter asks who discovered the Library. A producer holds up one finger. There are twelve seconds left.

- **Name the crew.** *“Mahrous was there at Tanis. You should ask him what came up and what we left in the water.”* Only name a willing witness. If Mahrous died or declines, use the first willing witness and their actual work. With nobody beside you, read Martha's name from the receipt. The network cuts away before the player gives their own name. A local station goes back for the full interviews.
- **Take responsibility.** *“I signed for it. Start with me. Can you get the people behind us out of the sun?”* The player's photograph goes around the world. Their signature also opens the inquiry into every unreported find.

Amira, if present, has a box of printed admission tickets for the opening. She turns one over. The museum has reserved the first week for donors. She starts cancelling reservations on her phone, in alphabetical order.

| Thread | Payoff |
|---|---|
| At the microphones | Amira if Warm or closer and still with you, Mahrous if saved, Rania if her student survived, Nour if Bonded, Youssef if free and still a friend. Mahrous wears his new work boots if the player won him his pension. If nobody qualifies, hold the wide shot on the unused microphones. |
| Miriam | Saved, she shares the credit and corrects the official account of her disappearance. As a Keeper, she leaves an empty chair. If dead, her name goes above the first hall. |
| Vasse | Honest Radwan or his unit can bring him out under arrest. Corrupt Radwan clears the airfield for a fleeing Vasse, who dies abroad. Respect the player's explicit choice at the gate. A published medical file changes what the public understands about his motive. |
| The collection | Name the Houses and the works actually recovered. Show forty rolls from Tanis if the player saved Mahrous and seventy if they lifted the crate. Mark losses, including the sold Alexandrian scroll in Geneva. Only raised 6b scrolls join the count. A recorded village has its own exhibit with permission. |
| The news | Announcing Alexander gives the press a double discovery. The first question is about his face. Warm Keepers watch in Sitt Meret's sitting room. Hostile Keepers leave a warning on the pillow. Nothing supernatural follows. |

**Last image.** Years later, a schoolgirl is reading a lost play by Sophocles on a museum screen. A portrait of the speaker hangs behind her, or a group photograph if the broadcast cut away. The screen times out halfway through a joke. She knows exactly where to tap to get it back.

### The second column

At the end of Chapter 13, including the squeeze route that bypasses Sinai, record `ch13_column_pledges` as a set. Count each group once. Their messages are about a specific promise to keep or distribute a record. No ending notice. A colleague carries an existing pledge if a signatory is injured, missing, Claimed or killed at Giza.

| Group | Any one qualifies | What they bring |
|---|---|---|
| `field` | Saved Mahrous at Tanis (`ch4_mahrous`) or left a copy with the Qufti family (`ch10_qufti_copy`) | The signed day sheets, including the names of the crews who went home before the photographers came. |
| `river` | `ch11_philae` to the Nubian Museum, `ch12_memory` recorded, or `ch12_left_in_place` | A place to keep a second catalogue and an agreement about which stories can be heard outside the community. |
| `readers` | Father Bishoy or Amira at Trusted or above, willing to vouch for the edition | Independent readers who will print a correction even when it embarrasses the first editor. A permanent break with Amira disqualifies her promise. |

**Two different groups** suffice. An injured or temporarily missing friend can have left instructions with a colleague. Earlier kindnesses to a single group never count twice. Finding 6b, visiting Siwa or Sinai, romance, a particular opening and allegiance at Tanis are all optional. A player from any background can earn this with the Qufti copy and the Philae deposit alone. All three groups add a third independent copy. They cannot remove the cost.

With a co-signed receipt the partners hold independent catalogues and a vote on exhibition and corrections. A field worker can correct their father's credit without waiting for the capital. A family asks to withhold a burial register on the back of a play. A school party comes a long way to see an empty case.

> **Pupil**  
> Why did your website say it would be here?

The player gives up sole credit, first publication and any exclusive. Their own custody record goes into review, including sales and gaps. Respect the witnesses' permissions in `ch2_credit`. By the time of the schoolgirl's visit the front of the roll is readable. The reverse is still under review.

With one signature a central office has the exhibition ready on time. A correction from Quft comes back three times for want of a stamp. Show this during the same museum sequence.

## 2. The Burial

*Both tracks ·* `reseal`

> **Player — Close the House**
> Bring the lamps. I want to know how many people are still inside before we put the door back.

**Count them out.** Touch the shoulder of each person leaving. There is one more lamp than there are people. Sitt Meret sets it down by Petamun to see the lower hinge. Leave her there a moment, an old woman on her knees having trouble with a pin. Help her or hold the light.

If Amira is Trusted and still with the player, she agreed to the closing. Her hands stay on the last box long after the others have let go.

> **Amira**
> I can read the first three lines through that split.
> *(She turns the split towards the wall.)*
> I have a class on Monday. I told them I'd try to find a better example.

**Give up the key.** The local custodian holds out a hand for the player's field book. The last pages contain the route, the witnesses and the only evidence that can clear the player's name. Turn those pages once. The custodian closes the book inside the House. The state hears the expedition failed. The player accepts responsibility and loses their post, contract or byline.

Use a foreman or boat captain from a pledged group in Meret's place if she refuses. After Saqqara former Keepers can help without rejoining the order. Two local signatures are needed for conservation access. The player has no key. A saved Miriam returns to teaching. A Keeper Miriam can put her name on the watch roster.

**Last image.** A painted shrine tile holds down the corner of the roster in a house near the causeway. A woman has finished her shift. She waits for her relief to finish his tea before handing over the lamp. In the space for the person who found the Library there is a thumbprint and a blank line.

## 3. The Sale

*Both tracks ·* `sell`

**At the scale.** A packer weighs the first case and tears off two identical slips. If Vasse took control, his assistant pockets both. The invoice shows payment to the Foundation. A witness or the consignment number can clear the player. Follow the shipment straight to the manifest. Otherwise play the negotiation.

> **Player — Take the offer**
> I want the money cleared before the first wheel leaves the ground. Put that in too.

Sign the top slip. It goes into the crate. The other is the only copy the player gets to keep.

**Check the manifest.** The airstrip has a portable cabin with a printer on a chair. A clerk is removing the place of origin from every line. Hold the original beside his screen. *“Giza, lower chamber, shelf four”* becomes *“Family collection, before 1970.”* The last line he deletes is the one the player just corrected.

> **Clerk**
> You can keep your receipt. Just don't fold it where the number is.

If present and willing, Amira witnesses the sale. She asks the clerk for his full name. He gives it. She spells it back to him and leaves. She will use that name at the hearing. If the player signed, give them time to call after her. She will hear them. She will keep walking.

| Thread | Payoff |
|---|---|
| Buyer | A free Vasse buys for Geneva. An eligible Gebali buyer follows `ch9_gebali_heir`. Karim's operation sends a courier if he is gone. Hagg Mahmoud refuses the cedar box. If still sealed, keep it in Egypt. |
| Price | The actual recovered inventory sets the **4–25 million EGP** offer. Show Alexander's separate proceeds if sold. Never pay for the same object twice. |
| Manifest | A defected Lena or Gebali Sworn can get a copy to investigators. It can cost the buyer an export licence. The collection remains private. |
| Amira | She names the player as seller at the hearing and walks away for good if they signed. In a takeover she testifies that Vasse booked the plane before the descent. |

**Last image.** In a private vault, a gloved hand opens the first case. A school has written to ask for a copy of a play. The secretary slips the request under a stack of identical letters and turns the key. The school envelope is the only thing in the frame with a place of origin.

## 4. The Fire

*Both tracks ·* `burn`

> **Player — Clear the room**
> Take the living out. Count them twice. When I give you the lamp, shut the door.

**Look at the freight map.** A Foundation surveyor has put a red dot beside every family address and unexcavated site identified through the catalogue. A dispatch sheet assigns crews to the first three. On the sealed route that is what makes the archive a weapon. On the opened route whole passages of the Book were copied into the margins before the scrolls were hidden. Even after Saqqara nobody knows which copies might still work.

Allow the player to put the lamp down. Committing to **Burn the archive** sends the crew out first. Meret can light the lamp if willing. Martha's receipt goes dark before the ink vanishes. A sealed box burns closed. A Book already read stays with its reader outside the stacks. The archive fire cannot restore a lost friend or exact a second price.

| Witness | What remains |
|---|---|
| Amira | If alive, she never forgives it. She puts out a request for photographs of the missing works. The player's first contribution comes back unopened. |
| Miriam | If alive and free of the Book, she refuses to speak to the player. Her catalogue of the destroyed Library grows one handwritten description at a time. |
| Father Bishoy | Below Bonded he sends back the player's library card. Bonded, he says, *“I would have read it. I understand.”* He has to start the sentence twice. |
| Hajja Fatma | If House 6b was left in place, those rolls survive. Leave them where the player promised. A permitted recording of the drowned village can still be heard in the museum. |

**Last image.** The morning after, a woman from the night shift shakes out the cloth the crew used to carry the cases. A blackened scrap lands on the clean table. The only word left is *“paid.”* Behind her someone asks whether she kept the list of names.

## The Claimed

Only the player's opening of the Book sets `claimed`. Use the eligible allies in [01_CHARACTERS.md](01_CHARACTERS.md) at that instant, with Warm as the minimum. Highest affinity wins. Resolve ties in favour of an established romance, then Youssef, then roster order. A person met only later cannot be chosen retroactively. If a route has yet to introduce Nour or give Lena the chance to defect, their scenes below remain unused on that route. Ibrahim must be an apprentice. Leave the value empty if nobody qualifies.

Keep the name fixed even if a relationship deteriorates. A death that already happened stays a death. Where a claim and a later avoidable physical death would collide, use the disappearance beat for that person instead. A rescue from the Book cannot undo unrelated casualties, release a prisoner or repair a friendship. For a Claimed Miriam, a Chapter 13 value of `lost` means missing until the water gate. If freed, restore her last living choice of `saved` or `keeper`.

| When | Playable beat |
|---|---|
| Chapter 10 · Dreams | They tell the player a ridiculous detail about a ferry dream. Let the player ask about it. Save the answer in the journal. |
| Chapter 11 · Sickness | Their hands are cold. They forget the player's name. There is water on the floor. They make a plan of their own for the next time it happens. |
| Chapters 12–13 · Vanishing | In *The Weighing* (SQ-13-W), follow that plan to the Nile bank at Aswan or the Serabit temple. An inaccessible Sinai always leaves the river route. Success brings them back alive for the descent. A miss leads to the water gate. The claim persists in both cases. |
| Chapter 14 · Choice | Return frees them without taking another person. Destroying the Book brings them back with memories. Scribe takes them unless the player offers the Exchange. Usurper releases the prior claim. The archive decision never changes the result. |

The player can learn these stakes from Sitt Meret when Sworn, from the changed marginal notes alongside House 6's letter, or from the Coptos echo. If they missed every warning, allow the same actions with less certainty. The character's request still plays. Never describe a missing person as lost for good before the final reading.

### The river scenes

Use each line once, with a different image to answer it at the end. A friend can want something the player would never choose. Their request has no effect on the available buttons.

| Person | What they ask the player to remember | If they come home | If the Book keeps them |
|---|---|---|---|
| Amira | *“It's Sayed, with an e. You'd be amazed how many papers I've had to correct.”* | She corrects her own name on the hospital form, then the address of the hospital. | Her students circulate her unfinished lecture with the names of everyone who supplied a slide. |
| Youssef | *“Samah can't sleep until she hears the car. Even when she's angry with me.”* | He lets the engine idle below the flat. Upstairs five separate lights come on. | Samah asks the player to start Nefertiti once so she can hear it from the kitchen. Then she comes down for the keys. |
| Miriam | *“When my father rings, please don't call me Doctor. He'll think it's a hospital.”* | She makes the call herself. For a long time she just listens to him fixing something. | Set `miriam_state = lost`. Her father keeps the last message because it includes a small, exasperated laugh. |
| Ibrahim | *“My bag's got a hole in it. Don't put the coins in there.”* | He counts his money twice and asks to pick his own schoolbag. | An adult mends the lining and finds a bus ticket tucked into the seam. Preserve his recorded apprenticeship separately from the loss. |
| Lena, if eligible | *“Tell them I gave the order. The man on the radio has two months left on his contract.”* | She signs a statement in her own name and walks it down the hall. | The junior guard brings her statement to the inquiry, in the plastic sleeve she used to keep it dry. |
| Nour, if eligible | *“My grandmother gets the recording first. She gets to take things out.”* | She plays it for Hajja Fatma, who cuts a long section and records a much funnier version. | The recording stays with the family. A museum gets only the parts they agree to release. |

## Epilogue order

Use one short scene or still for each surviving thread. Remove a slide for a stranger the player never met. A death gets a consequence in the lives of others. When a river scene has already resolved that person's thread, use its image here once. Give each companion a future independent of romance. An established relationship can change who is in the room.

| Order | Thread | Select from the final state |
|---|---|---|
| 1 | Library and Book | Place the actual surviving inventory in its new home. Show the sealed box, empty plinth, returned Book or ashes as appropriate. A private buyer's copy has no place names. |
| 2 | Egypt | Follow the first person who tries to read something. A museum queue, a request denied, a classified ad, a copied page or a public correction. Include Alexander and the drowned village only where earned. |
| 3 | Miriam | Saved with family, Keeper by choice, released from that duty after Return, lost to the Book, or remembered after Sinai. |
| 4 | Amira | A class, a hearing, a resignation or the research partnership. A voluntary sale or intentional fire ends the romance. Coercion alone does not. |
| 5 | Youssef and Samah | Free, jailed without bail, safely out of the story after a break, or the river scene. If the player attended the wedding, find them in the family photograph. |
| 6 | Lena | Defected, neutral, betrayed, hurt, dead or bound to the Book. Keep a surviving witness's statement even when the player never sees her again. |
| 7 | Nour and Nubia | A charter aboard *Amanirenas*, a closed landing, an approved recording or the village kept private. Respect whether 6b was recovered. |
| 8 | The Gebali family | Who won the split, whether the pact survived, and who now has the squeeze. Respect Karim's death if it occurred. |
| 9 | Radwan and Omar | An honest officer's testimony, a funeral, or the next call collecting a debt. A paid debt stays paid. |
| 10 | Sitt Meret | The next watch, the empty meeting room after Return, a warning delivered, or a vigil after the fire. |
| 11 | Ibrahim | Always resolve his thread. School, apprenticeship, crew, prison or death at Qurna. A claim resolves separately. No later scene can hire or recruit a dead child. |
| 12 | The way in | Archaeologist, the first payroll and Abdallah. Inspector, the contested evidence at Saqqara. Fixer, Bassem's balance and the boat on the Red Sea. Journalist, the byline or the story withheld. Use the player's actual opening choice. |
| 13 | The player | The chosen ending’s single last image. Hold through the first few seconds of the credits. |

In the credits, let the names of the fictional crews the player recorded run with their work beside them. Leave uncertain attributions visible. An unnamed entry can stay unnamed. Respect the choice of anyone who asked to be left out.
