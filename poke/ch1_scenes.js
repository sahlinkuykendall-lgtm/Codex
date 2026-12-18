// ============================================================
// THE CODEX OF GIZA — POKE STYLE: CHAPTER 1-A SCENES (poke/ch1_scenes.js)
// The Archaeologist's night at the Giza dig camp
// (story/regions/ch01_opening_archaeologist.md), adapted from the 3D build's
// ch1a_story.js with the P0.63 branching Giza story.
//   gameState.funds          → money() / storyPay()
//   gameState.inventory      → hasItem() / pocket() / dropItem()
//   bpFind('sherd').qty      → Game.bag['Painted sherd']
//   interactScene on objects → STORY_SCRIPTS[id]
// ============================================================

const R = () => 'Rais Abdallah';

// ---- canon fixes to the 3D export (map_ch1.js is generated, so they're made here) ----
// The old story's Sam Okafor is retired (story/00_MASTER_BIBLE.md §11): the half-buried level is Miriam's.
(function () {
    const o = POKE_MAP.objects.find(q => q.id === 'sams_gear');
    if (o) { o.label = "Miriam's Level"; o.say = ['System', 'A brass surveyor\'s level on a snapped tripod, half-buried where the wind has drifted sand over it. "M.H." is scratched into the brass. Miriam\'s.\n\nFour days in the sand, and nobody has picked it up. On this site, nobody touches the Doctor\'s things.']; }
})();

// things that happen when you walk into a room
function storyOnEnter(room) {
    if (room === 'INT_TENT') taskDone('tent');
}

// ============================================================
// ARRIVAL (beat 1): the Rais meets you at the gate with a lantern
// ============================================================
scene('scene1_start', {
    speaker: 'System',
    text: 'Wednesday, 8:30 p.m. Half a dozen men sit around a charcoal fire. A radio plays. Nobody is eating.\n\nAt the gate, the foreman holds up a pair of muddy boots. White flakes drop onto the road.',
    choices: [{ text: 'Walk up to him.', nextScene: 'c1a_arr1' }],
});
scene('c1a_arr1', {
    speaker: R,
    text: () => `"` + PC.doctor + `? Abdallah. I run the crews." He offers you his wrist to shake. Both his hands are full.\n\n"These belong to Doctor Miriam. I clean them for her on Wednesdays. Last week she asked me to leave the mud on."\n\nHe tips one boot toward the light. White plaster is packed into the tread.\n\n"Four days ago they told me she went home to her family. Someone wanted me to wash these this morning."`,
    choices: [
        { text: '"What makes you so sure she didn’t go home?"', onSelect: () => { sflag('first_word','trust'); rel('abdallah',5,true); }, nextScene:'c1a_arr_why' },
        { text: '"The Ministry told me the same thing. Who asked you to wash them?"', onSelect: () => sflag('first_word','office'), nextScene:'c1a_arr_why' },
        { text: '"Can this wait until morning?"', onSelect: () => { sflag('first_word','late'); rel('abdallah',-5,true); }, nextScene:'c1a_arr_late' },
    ],
});
scene('c1a_arr_late', {
    speaker: R,
    text: `He starts to hand you the boots. "Of course. You can be the one who tells the men."\n\nThe music cuts out. Someone by the fire has turned the radio off.`,
    choices: [{ text: '"I’m listening."', nextScene: 'c1a_arr_why' }],
});
scene('c1a_arr_why', {
    speaker: R,
    text: () => (sflag('first_word') === 'office'
        ? `"Peter Lindqvist. Your deputy. He even brought me a brush. Twenty-six seasons at Giza and that man has never once noticed my tools."`
        : `"Her passport went with her. Her tea is still on the desk. I can believe she meant to leave. I can’t believe she meant to stay gone."`) +
        `\n\nHe lowers the lantern. "Hana was with her that last night. If you want the truth, ask her before you tell her what you’ve heard."\n\n"One more thing. Forty men here have worked eleven days without pay. You’re the director now. I need something I can tell them."`,
    choices: [
        { text: '"Eleven days? Show me the figures."', onSelect: () => sflag('asked_wages',true), nextScene:'c1a_arr_wages' },
        { text: '"Where do I sleep? I’ll come to the fire."', nextScene:'c1a_arr_tent' },
    ],
});
scene('c1a_arr_wages', {
    speaker: R,
    text: `He angles the lantern under a folded sheet. Forty thumbprints, with an amount beside each one. The last column is blank.\n\n"Six thousand pounds short. Peter says Friday. Last Friday, he said Friday too."\n\nHe lets you photograph the sheet. "Now there are two copies."`,
    choices: [{ text: '"I’ll bring this to the fire."', onSelect: () => {
        rel('abdallah',3,true); sflag('roll_photo',true);
        storyNote('A copy of the pay sheet','Forty thumbprints. The account is 6,000 EGP short. The Rais let me photograph it at the gate. I can use it to demand a signed payment from Lindqvist.');
    }, nextScene:'c1a_arr_tent' }],
});
scene('c1a_arr_tent', {
    speaker: R,
    text: () => `"The big tent up the road. Miriam’s." He sets the boots down, thinks better of it and picks them up again. "I’ll put these back by her door."\n\nA pair of lights moves along the ridge. He cups his hand over the flame. “See how far you can see a light out here? Goes both ways.” He lets the lantern shine again.\n\n"If a car comes up the east road tonight, ` + PC.honor + `, let it pass."`,
    choices: [{ text: 'Watch him walk back toward the fire.', onSelect: () => {
        sflag('met_rais', true);
        storyNote('Rais Abdallah', 'The foreman showed me plaster in Miriam’s boots.' + (sflag('first_word') === 'office' ? ' Peter asked him to wash them today.' : '') + ' Forty men are owed eleven days of wages. Meet him at the fire west of camp.');
        storyNote('Chapter 1: The Giza Dig Camp', 'The Ministry hired me to replace Dr. Miriam Hale. Four days ago, she supposedly left for family reasons. Hana saw her that night.');
        Story.s.tasks.push(
            { id:'tent', text:'Look around Miriam’s tent, north of the gate.', done:false },
            { id:'lindqvist', text:'Meet Dr. Lindqvist at the site trailer, east of camp.', done:false },
            { id:'hana', text:'Ask Hana about Miriam at the conservation table.', done:false },
            { id:'wages', text:'Talk to the Rais about the wages at the workers’ fire, west of camp.', done:false });
        storyNotice('New tasks: see TASKS in the menu (Esc).');
        storyNote('Working after dark', 'Hold V to move quietly. Keep solid cover between you and a light. F tosses a pebble ahead. Torchbearers can turn toward a noise. Fixed lights keep moving.\n\nFace something and press Space to take a closer look. An object may have several parts. Give people a moment to talk among themselves. They sometimes tell each other things they won’t tell you.');
        Game.raisLeaves();
    } }],
});

// ============================================================
// HANA — the conservator (and SQ-01A-02: Hana's Conservation)
// ============================================================
STORY_SCRIPTS.c1a_hana = 'c1a_hana';
function c1aMetHana() { if (!sflag('met_hana')) { sflag('met_hana', true); taskDone('hana'); } }
scene('c1a_hana', {
    speaker: 'Hana',
    text: () => {
        if (!sflag('met_hana')) return `"Hold that." A woman in a pink headscarf puts a curved piece of pottery into your palm. She tests a second fragment against the break. A painted line runs cleanly across both.\n\n"Good. You’ve got a steady hand. I’m Hana Mostafa. Conservation." She takes the pieces back. "Have they given you her tent already?"`;
        if (sflag('page_copy') === 'hana') return `Hana slides a tray of sherds over the copy of Miriam’s page. "If they ask, we spent the evening arguing about pottery."`;
        if (sflag('page_copy') === 'redacted') return `Hana is marking supplies off her list. The box of lamp oil is still sealed. She has no reason to open it till morning.`;
        return `Hana looks up from her work. "` + PC.doctor + `."`;
    },
    get choices() {
        const c = [];
        if (!sflag('hana_miriam')) c.push({ text: '"What was Miriam like, the last week?"', nextScene: 'c1a_hana_miriam' });
        if (!sflag('hana_q')) c.push({ text: '"Is there anything I can do for you?"', nextScene: 'c1a_hana_q' });
        else if (sflag('hana_q') === 'open') {
            const n = Game.bag['Painted sherd'] || 0;
            c.push({ text: n >= 3 ? 'Give her three painted sherds.' : '"Still looking for your sherds." (you have ' + n + ' of 3)', onSelect: () => {
                if (!hasItem('Painted sherd', 3)) return;
                dropItem('Painted sherd', 3);
                sflag('hana_q', 'done'); sflag('hana_valuation', true); rel('hana', 15); taskDone('hana_sherds');
                storyNote('Hana\'s conservation (side quest)', 'Done. Hana joined the sherds: one potter, one ibis. She gave you a stick of conservation wax, "for anything you need to close again without anyone knowing." If you slit a seal cleanly, the wax closes it again so nobody can tell.');
                startDialogue('c1a_hana_done');
            } });
        }
        if (sflag('desk_photo') && !sflag('hana_card')) c.push({text:'Show her the writing on the gala card.', nextScene:'c1a_hana_card'});
        if (sflag('injured')) c.push({ text: '"Hana, have you got a first-aid kit?"', nextScene: 'c1a_hana_aid' });
        if (hasItem('Faience amulet (Eye of Horus)')) c.push({ text: 'Show her the Eye of Horus from the looters\' pit.', nextScene: 'c1a_hana_amulet' });
        c.push({ text: '"Goodnight, Hana."', onSelect: c1aMetHana });
        return c;
    },
});
scene('c1a_hana_miriam', {
    speaker: 'Hana',
    text: `"On her last night she held a pot up to my ear and asked if I could hear the sea. She used to do that when I was a student. It means somebody’s listening."\n\n"She walked into the find store with a bundle under her arm. I knew the green scarf. I stitched the corner for her. When she came out, both hands were empty."\n\nHana turns the lamp down. "I’d like to know what happened between that door and the car."`,
    choices: [{ text: () => sflag('mag_key') ? '"I found the brass key in the spoil."' : sflag('lq_key') ? '"Lindqvist says the key is lost."' : '"Where would she leave the key?"', onSelect: () => { sflag('hana_miriam', true); c1aMetHana(); storyNote('Hana', 'Miriam\'s student. The night Miriam left, Hana saw her take something wrapped in her green scarf INTO the find store, and come out without it.'); }, nextScene: 'c1a_hana_key' }],
});
scene('c1a_hana_key', {
    speaker: 'Hana',
    text: () => sflag('mag_key')
        ? `"Of course she buried it." Hana turns the tag over. "MAG. Use the small door on the east side. Check the seal before you touch it."`
        : `"When she wanted to hide my birthday present she buried it and gave me a grid reference." Hana smiles. "Check her field notes. Look where she dug after everyone else went home."`,
    choices: [{ text: 'Thank Hana.' }],
});
scene('c1a_hana_card', {
    speaker:'Hana',
    text: `"Never again." She turns the phone sideways. "Look at the pressure marks below it. She kept her carbon paper on that desk."\n\nThrough the glare you can make out three reversed letters. MAG.\n\n"That’s our old abbreviation for the magazine. The find store. Look, the slip number too. I signed that one. Trench B. We dumped the spoil by the sieve under a red stake."`,
    choices:[{text:'Ask Hana to mark the heap on your survey.', onSelect:()=>{
        c1aMetHana(); sflag('hana_card',true); rel('hana',4,true);
        storyNote('Pressure marks','Hana picked out MAG on the gala card. We traced the backfill slip number to Trench B. The red stake marks its spoil at the sieve.');
        if (!sflag('mag_key')) task('storekey','Hana identified the Trench B spoil. Sift the heap under the red stake inside the north gate.');
    }}],
});
scene('c1a_hana_q', {
    speaker: 'Hana',
    text: `"Actually, yes. Somebody on this site painted pots with the same black flick for a whole village's worth of jars. The pieces are scattered all over the camp; the wind turns them up. Bring me three and I can show you something."`,
    choices: [{ text: '"I\'ll keep my eyes open."', onSelect: () => {
        sflag('hana_q', 'open'); c1aMetHana();
        storyNote('Hana\'s conservation (side quest)', 'Bring Hana three painted sherds. They glint in the sand.');
        task('hana_sherds', 'Bring Hana three painted sherds (they glint in the sand).');
        if (hasItem('Painted sherd', 3)) storyNotice('You already have three painted sherds. Talk to Hana again to give them to her.');
    } }],
});
scene('c1a_hana_done', {
    speaker: 'Hana',
    text: `She fits them edge to edge under the lamp, and the black flicks become a line, and the line becomes a bird: long curved beak, one leg raised. An ibis.\n\n"Thoth's bird. Ptolemaic, I think. Pretty." She presses a stick of dark wax into your hand. "Conservation wax. For anything you need to close again without anyone knowing. A seal, say. Slit it neatly, press this in after, and nobody can tell it was ever opened." She doesn't explain, and you don't ask.`,
    choices: [{ text: 'Pocket the wax.', onSelect: () => { pocket('Conservation wax'); storyNotice('Conservation wax: slit a seal cleanly and this closes it again.'); } }],
});

// ============================================================
// THE NIGHT (step 2): rest / wait, and what happens at set times
// ============================================================
STORY_SCRIPTS.rest_brazier = 'rest_brazier';
STORY_SCRIPTS.tent_cot = 'c1a_tent_cot';
function c1aWaitChoices() {
    const c = [], s = Story.s, done = sflag('ch1_complete');
    if (done || s.clock < CLOCK_END) c.push({ text: 'Rest a while. (an hour passes)', onSelect: () => c1aRest(60, 'c1a_rested') });
    if (s.clock < 24 * 60 && sflag('met_rais') && !sflag('lena_event') && !sflag('codex')) c.push({ text: 'Wait until midnight.', onSelect: () => c1aRest(24 * 60 - s.clock + 1) });
    c.push({ text: 'Get up.' });
    return c;
}
// the screen goes dark, the clock jumps, the screen comes back
function c1aRest(mins, then) { Game.fadeTo(() => { clockAdvance(mins); healInjury('rest took the worst of it'); if (Game.set.time === 5) Game.hour = storyHour(); if (then) startDialogue(then); }); }
scene('rest_brazier', {
    speaker: 'System',
    text: () => `The workers' fire. Somebody has left a plastic chair for you. The coals tick; the men talk about football and the price of onions. It is ${clockStr()}.` +
        (Story.s.clock >= CLOCK_END && !sflag('ch1_complete') ? `\n\nThe sky over the Nile is going grey. There's no more night left to wait out.` : ''),
    get choices() { return c1aWaitChoices(); },
});
scene('c1a_tent_cot', {
    speaker: 'System',
    text: () => `Miriam's camp bed, the blanket folded with military corners. It feels wrong to lie on it and you're too tired to care. It is ${clockStr()}.` +
        (Story.s.clock >= CLOCK_END && !sflag('ch1_complete') ? `\n\nThe sky over the Nile is going grey. There's no more night left to wait out.` : ''),
    get choices() { return c1aWaitChoices(); },
});
scene('c1a_rested', { speaker: 'System', text: () => `You close your eyes for what feels like a minute. It is ${clockStr()}.`, choices: [{ text: 'Get up.' }] });

// the clock passed from `before` to `after` (story minutes)
function storyClockPassed(before, after) {
    const mid = 24 * 60;
    if (before < mid && after >= mid && sflag('met_rais') && !sflag('lena_event')) c1aLenaArrive();
    if (before < CLOCK_END && after >= CLOCK_END && !sflag('ch1_complete')) storyNotice('04:40. The sky over the Nile is going grey.');
}
// MIDNIGHT (beat 5 begins): the black car on the road in. It parks at the tent (storyFrame, below).
function c1aLenaArrive() {
    if (sflag('codex') || sflag('lena_event')) return;
    sflag('lena_event', 'coming'); sflag('lena_arrive_at', 24 * 60 + 8);        // parked at the tent a few minutes later (storyFrame)
    Toast.show(sflag('warned_midnight') ? 'MIDNIGHT. Headlights on the road in. Farouk was right.' : 'MIDNIGHT. Headlights on the road in.', 4.5);
    Sfx.tone(70, 1.8, 'sawtooth', 0.03); Sfx.tone(92, 1.4, 'sine', 0.04);
}

// ============================================================
// STEP 3: THE MAIN STORY
// ============================================================
// every frame you're free to walk about (after the clock ticks)
function storyFrame(dt) {
    GizaVigil.advance();
    Train.update(dt);
    storySync();
}
// make the world match the story: the dig gate, the midnight visitors and their car
function storySync() {
    const m = Game.maps.ch1; if (!m) return;
    const gate = m.ents.find(e => e.id === 'dig_gate');
    if (gate) {
        if (!gate.sprOpen) {
            gate.sprOpen = gate.spr; gate.sprLocked = gate.sprLocked || digGateLocked(gate.w, gate.d); gate.lock = { gateLock: true };
            const [a, b] = m.camp.fences;                                      // the gap between the two runs of fence
            World.addSolid(m, a[1] * TILE, gate.y + 10, (b[0] - a[1]) * TILE, 8, gate.lock);
        }
        const open = !!sflag('gate_open');
        if (gate.isOpen !== open) { gate.isOpen = open; gate.spr = open ? gate.sprOpen : gate.sprLocked; World.setSolid(m, gate.lock, !open); }
    }
    Bosta.sync(); placesSync(); secretsSync();
    const here = sflag('lena_event') === 'searching';
    for (const e of m.ents) if (e.lenaEvent) e.gone = !here;
    const parked = here || GizaVigil.tailing();
    if (parked && !Game.lenaCar) {
        const w = 3 * TILE, d = 2 * TILE, x = 43 * TILE, y = 31 * TILE;
        Game.lenaCar = World.addEnt(m, { x, y, w, d, spr: GizaFieldArt.cruiser(SPR.inspector(w, d)), label: 'Black Land Cruiser', say: ['System', 'A black Land Cruiser, engine ticking as it cools, parked with its lights off. Diplomatic green plates. The seats are leather and the back is empty.'] });
        // A parked car must not trap a player already standing in its bay.
        if(Game.map===m){
            const p=Game.player;
            if(p.x>x-6&&p.x<x+w+6&&p.y>y&&p.y<y+d+8&&Game.solidAt(p.x,p.y)){
                const borders=[[p.x,y-1],[p.x,y+d+9],[x-7,p.y],[x+w+7,p.y]];
                const dist=q=>Math.hypot(p.x-q[0],p.y-q[1]);
                const clear=borders.sort((a,b)=>dist(a)-dist(b)).find(q=>!Game.solidAt(...q));
                if(clear)[p.x,p.y]=clear;
            }
        }
    } else if (!parked && Game.lenaCar) { World.removeEnt(m, Game.lenaCar); Game.lenaCar = null; }
}
// walking up to a door: return true to stop you going in
function storyDoor(d) {
    if (d.to === 'INT_TENT' && sflag('lena_event') === 'searching') { startDialogue('c1a_lena'); return true; }
    return false;
}
function gateOpen() { sflag('gate_open', true); storySync(); taskDone('wages'); }
function c1aTask(id, text) { task(id, text); }

// ---- the dig gate ----
STORY_SCRIPTS.dig_gate = 'zone_dig_gate';
scene('zone_dig_gate', {
    speaker: 'System',
    text: () => sflag('gate_open')
        ? `The dig zone gate stands open. Beyond it: the dig shed on the west side, the find store on the east, the spoil heaps and the sieve, and at the foot of the cliff, the shaft.`
        : `The dig zone gate: chain-link, a chain and a padlock, Miriam's handwriting on a laminated sign: ACTIVE EXCAVATION, AUTHORISED STAFF ONLY.\n\nThe Rais has the keys. The Rais, at the moment, has a problem with wages.`,
    choices: [{ text: 'Step back.' }],
});

// ============================================================
// RAIS ABDALLAH — the hub of the camp (beat 2: the payroll)
// ============================================================
STORY_SCRIPTS.tariq_talk = 'c1a_rais';
scene('c1a_rais', {
    speaker: R,
    text: () => {
        const p = sflag('payroll');
        if (!p) return sflag('first_word') === 'late' ? `"Morning already?" he asks. Then he hands you a glass of tea. "Sit. We’ve both had a long day."` : sflag('roll_photo') ? `He taps your phone. "You have the figures. Look around the fire. Now you have the faces."` : `He pours a second glass of tea. "You came. Good. Let’s talk about the wages."`;
        if (p === 'confront_pending') return `"Doctor Lindqvist is in his trailer," the Rais says, not looking up from the fire. "He is always in his trailer."`;
        if (p === 'delayed') return `The Rais nods at you: polite, no more. Around the fire the men don't look up.`;
        return `The Rais makes room for you by the fire. "Sit, ${PC.honor}. Tea?"`;
    },
    get choices() {
        const c = [], p = sflag('payroll');
        if (hasItem('Glass plate photograph') && !sflag('rais_photo')) c.push({ text: 'Show him the glass plate photograph from 1926.', nextScene: 'c1a_rais_photo' });
        if (p === 'confront_pending') c.push({text:'"What if I cover the shortfall or ask them to wait?"',nextScene:'c1a_pay'});
        if (!p || p === 'delayed') c.push({ text: p === 'delayed' ? '"About the wages. I\'ve thought again."' : '"Tell me about the wages."', nextScene: 'c1a_pay' });
        if (!sflag('rais_miriam')) c.push({ text: '"What do you think happened to Miriam?"', nextScene: 'c1a_rais_miriam' });
        if (sflag('gate_open')) c.push({ text: '"Tell me about the trenches."', nextScene: 'c1a_rais_trenches' });
        if (!sflag('mina') || sflag('mina') === 'declined') c.push({ text: '"You look like a man with two worries, not one."', nextScene: 'c1a_mina' });
        else if (sflag('mina') === 'open') c.push({ text: '"About Mina\'s debt."', nextScene: 'c1a_mina_resolve' });
        if (sflag('injured')) c.push({ text: '"Is there a first-aid kit?"', nextScene: 'c1a_rais_aid' });
        c.push({ text: 'Drink your tea. "Later, Rais."' });
        return c;
    },
});
scene('c1a_rais_aid', { speaker: R, text: `He looks at the cut and clicks his tongue. "Hana. Hana has the good kit, and the good hands. By the director's tent."`, choices: [{ text: '"Thank you."' }] });
scene('c1a_pay', {
    speaker: R,
    text: () => (sflag('lq_wages') ? `You tell him what Lindqvist said. "Friday," the Rais repeats, and puts another glass on the tray.\n\n` : '') +
        `"Forty men. Eleven days. The site account is six thousand pounds short, and the Swiss money that pays the season comes through Doctor Lindqvist."\n\n"Doctor Miriam paid them from her own pocket last month. I am not asking you to do that. I am telling you what she did."`,
    get choices() {
        const c = [];
        c.push({ text: money() >= 6000 ? 'Pay the six thousand yourself. (−6,000 EGP)' : 'Pay the six thousand yourself. (you don\'t have it)', onSelect: () => {
            if (money() < 6000) { startDialogue('c1a_pay_cant'); return; }
            storyPay(-6000, 'The men\'s wages');
            const was = sflag('payroll');
            if (was === 'delayed') sflag('pay_late', true);
            sflag('payroll', 'paid');
            rel('abdallah', sflag('pay_late') ? 10 : 15); rel('workmen', sflag('pay_late') ? 20 : 25, true);
            gateOpen();
            startDialogue('c1a_pay_paid');
        } });
        if (sflag('payroll') !== 'confront_pending') c.push({ text: '"Lindqvist is going to explain where that money went."', onSelect: () => {
            if (sflag('payroll') === 'delayed') sflag('pay_late', true);
            sflag('payroll', 'confront_pending');
            task('wages', 'Confront Dr. Lindqvist about the missing wages (his site trailer, east).');
            startDialogue('c1a_pay_confront');
        } });
        if (!sflag('payroll') || (sflag('payroll') === 'confront_pending' && !sflag('pay_late'))) c.push({ text: '"They\'ll have to wait a few more days."', onSelect: () => {
            sflag('payroll', 'delayed'); rel('abdallah', -10); rel('workmen', -20, true); gateOpen();
            startDialogue('c1a_pay_delay');
        } });
        c.push({ text: '"Let me think about it."' });
        return c;
    },
});
scene('c1a_pay_cant', {speaker:R, text:`"Please put your wallet away. If Peter has the money, we’ll get it out of him. If he hasn’t, I’ll still let you through the gate."`, choices:[{text:'Back.', nextScene:'c1a_pay'}]});
scene('c1a_pay_paid', {
    speaker:R,
    text: () => (sflag('pay_late') ? `"You came back." Abdallah passes the notes around the fire. Gamal checks the amount twice. "I’ll bring the lamp," he says. The others let him speak for himself.`
        : `He counts the money twice. Someone laughs and gets your name wrong. Three people correct him.\n\nGamal puts his share in his sock. "If you’re going to A tonight, I’ll bring a lamp."`) +
        (hasItem("Miriam's keys") ? '' : `\n\nAbdallah unhooks a key ring. "The gate, the sheds, the shaft. One’s missing. Miriam kept the find-store key separate."`),
    choices:[{text:()=>hasItem("Miriam's keys")?'Thank the crew.':'Take the keys.', onSelect:c1aKeysNote}],
});
scene('c1a_pay_confront', {
    speaker: R,
    text: `A small smile, the first. "Then he will explain it to both of us. He is in his trailer on the east side. He is always in his trailer."`,
    choices: [{ text: 'Go and find Lindqvist.' }],
});
scene('c1a_pay_delay', {
    speaker: R,
    text: () => `He is quiet for a while. Then he unhooks a ring of keys from his belt and puts it in your hand.\n\n"The dig gate. The trenches. The shaft. All but the find store: she kept that key on her.\n\nThe gate is yours, ${PC.doctor}. The men decide for themselves. Tonight, you dig alone."`,
    choices: [{ text: 'Take the keys.', onSelect: c1aKeysNote }],
});
function c1aKeysNote() {
    if (!sflag('pay_notice')) {
        sflag('pay_notice',true);
        storyNotice('The crew will remember what you did tonight.');
    }
    if (hasItem("Miriam's keys")) return;
    pocket("Miriam's keys");
    storyNote('The keys', 'Miriam\'s key ring: the dig gate, the trenches, the shaft. The find-store key is missing: she kept it on her. Her survey has three trenches: A (east of camp, past the trailer), B and C (inside the dig zone). The dig shed inside the gate has the records.');
    storyNotice('The dig zone gate is open.');
    if (!sflag('mag_key')) task('trenches', 'Look at Miriam\'s three trenches: A (east, past the trailer), B and C (inside the dig zone, north). Her records are in the dig shed.');
}
scene('c1a_rais_miriam', {
    speaker: R,
    text: `"The last week she did not sleep. She went down the shaft at night, alone. She came up with plaster on her hands and would not say why."\n\n"The night she left, Farouk at the guard booth saw a car. Not the Ministry. Ask him. Farouk sees everything and tells nothing, unless you are polite."`,
    choices: [{ text: '"Thank you, Rais."', onSelect: () => {
        sflag('rais_miriam', true);
        storyNote('Miriam\'s last week', 'She went down the shaft alone at night and came back with plaster on her hands. Uncle Farouk at the guard booth (by the road in, south-east) saw a car the night she left.');
        if (!sflag('farouk_car')) task('farouk', 'Ask Uncle Farouk about the car he saw (the guard booth, by the road in).');
    } }],
});
scene('c1a_rais_trenches', {
    speaker: R,
    text: () => `"Three trenches this season. A is east, past the trailer: she had it re-opened the week before she left, then made me rope it off. B is inside the dig zone; she backfilled it herself, which a director does not do. C is not a trench, only her red stake inside the gate. She would stand by it and look at the pyramids.\n\nThe dig shed has the records. Doctor Miriam wrote everything down. Everything."` +
        (sflag('payroll') === 'delayed' ? `\n\nHe adds, flatly: "Trench A is roped. The men will not open it for you."` : ''),
    choices: [{ text: '"I\'ll start with them."', onSelect: () => storyNote('The trenches', 'A: east, past the site trailer. Re-opened, then roped off. B: inside the dig zone. Miriam backfilled it herself. C: her red survey stake just inside the dig gate. The dig shed (west side of the dig zone) has the records.') }],
});

// SQ-01A-01 — The Rais's Son (the start; the race with Hagg Sayed comes with the side quests)
scene('c1a_mina', {
    speaker: R,
    text: `He laughs, once, without much in it. "My son Mina. He looks after horses at a stable in Nazlet el-Samman, under the pyramids. He borrowed from the stable owner for a motorbike. Now the man wants it back with interest, fifteen hundred pounds by Friday, or Mina works the tourist camels for a year for nothing."\n\n"He is a good boy. He is a stupid boy. Both."`,
    choices: [
        { text: '"Maybe I can help."', onSelect: () => { sflag('mina', 'open'); storyNote('The Rais\'s son (side quest)', 'Mina owes a stable owner 1,500 EGP. Pay it, or win it at the camp darts (the stable owner bets on the tournament too), or stay out of it.'); task('mina', 'The Rais\'s son Mina owes 1,500 EGP. Pay it, or find another way.'); rel('abdallah', 3, true); } },
        { text: '"That\'s hard. I\'m sorry."', onSelect: () => sflag('mina', 'declined') },
    ],
});
scene('c1a_mina_resolve', {
    speaker: R,
    text: () => `"Mina's debt," the Rais says. "Friday."` + (sflag('darts_won') ? `\n\nHe has already heard about the darts. Everybody has.` : ''),
    get choices() {
        const c = [];
        if (money() >= 1500) c.push({ text: 'Give him 1,500 EGP for Mina. (−1,500 EGP)', onSelect: () => { storyPay(-1500, 'Mina\'s debt'); c1aMinaDone('paid'); } });
        if (sflag('darts_won') && money() >= 1500) c.push({ text: 'Give Mina 1,500 EGP of the darts prize. Let him settle it himself.', onSelect: () => { storyPay(-1500,'Mina’s share of the prize'); sflag('mina_prize',true); rel('workmen',3,true); c1aMinaDone('darts'); } });
        c.push({ text: '"Not yet."' });
        return c;
    },
});
function c1aMinaDone(how) {
    sflag('mina', 'done'); rel('abdallah', 15); taskDone('mina');
    storyNote('The Rais\'s son (side quest)', 'Done. Mina\'s debt is paid' + (how === 'darts' ? ' with the darts winnings.' : '.') + ' The Rais says his family in Quft will not forget it.');
    startDialogue('c1a_mina_thanks');
}
scene('c1a_mina_thanks', {
    speaker: R,
    text: () => sflag('mina_prize') ? `Mina counts out the notes himself. The stable owner stamps his receipt. When he comes back to the fire the men shuffle up to make a space. Abdallah leaves it to his son to tell them how he paid.` : `He takes it with both hands and doesn't say thank you. He says your name, properly, the way people from Quft say the names of people they owe.\n\n"My cousins in Quft keep every paper our family ever touched. One day you will need a paper. You will have it."`,
    choices: [{ text: 'Finish your tea.' }],
});

// ============================================================
// DR. PETER LINDQVIST — the deputy
// ============================================================
STORY_SCRIPTS.c1a_lindqvist = 'c1a_lindqvist';
function c1aMetLq() { if (!sflag('met_lindqvist')) { sflag('met_lindqvist', true); taskDone('lindqvist'); } }
scene('c1a_lindqvist', {
    speaker: 'Dr. Lindqvist',
    text: () => sflag('met_lindqvist')
        ? (sflag('payroll') === 'confront_pending' ? `Lindqvist sees your face and puts his coffee down.` : `"${PC.doctor}. Anything you need. Really."`)
        : `A tall Swede in a sun-bleached shirt, reading glasses pushed up into thinning hair, a coffee he's forgotten about. He shakes your hand too long.\n\n"Peter Lindqvist, deputy director. Thank God you're here. Thank God. The Ministry's been... well. Miriam had a family matter. Her mother, I think. She'll be in touch. In the meantime, the season, the permit, all of it: it's yours."`,
    get choices() {
        const c = [], p = sflag('payroll');
        if (p === 'confront_pending') c.push({ text: '"The payroll is six thousand short. Where did the money go?"', nextScene: 'c1a_lq_confront' });
        if (sflag('first_word') === 'office' && !sflag('boots_explained'))
            c.push({text:'"Why did you want the plaster washed off her boots?"',nextScene:'c1a_boots'});
        // before the payroll is settled at the Rais's fire he can only dodge (the confrontation goes through the Rais)
        if (!sflag('lq_wages') && (!p || p === 'delayed')) c.push({ text: '"The Rais says the men haven\'t been paid in eleven days."', onSelect: () => sflag('lq_wages', true), nextScene: 'c1a_lq_wages' });
        if (!sflag('lq_mother')) c.push({ text: '"Her mother? Miriam\'s mother died years ago. It\'s in her file."', onSelect: () => { sflag('lq_mother', true); rel('lindqvist', -5, true); }, nextScene: 'c1a_lq_mother' });
        if (!sflag('vasse_named')) c.push({ text: '"Who\'s paying for this season?"', nextScene: 'c1a_lq_money' });
        if (!sflag('lq_key')) c.push({ text: '"Where\'s the find-store key?"', onSelect: () => sflag('lq_key', true), nextScene: 'c1a_lq_key' });
        c.push({ text: '"Goodnight, Peter."' });
        // whatever you say, you've met him now
        return c.map(ch => Object.assign({}, ch, { onSelect: () => { c1aMetLq(); if (ch.onSelect) ch.onSelect(); } }));
    },
});
scene('c1a_boots', {
    speaker: 'Dr. Lindqvist',
    text: `"You know what happens when you carry plaster back to the dormitory? You leave a trail." He stares down at the floor.\n\n"I gave the Foundation a list of everyone who went down that shaft. She was the only name on it. If they saw the boots, they’d know I’d left out the man who carried her ladder."`,
    choices: [
        {text:'"Keep his name off it. Show me what you sent."',onSelect:()=>{
            sflag('boots_explained','protected'); rel('lindqvist',6,true);
            storyNote('The missing porter','Peter kept a porter off the list he sent to Geneva. If I ask him to sign for the emergency fund, he’ll know why I need a second record.');
        }},
        {text:'"I’ll ask the crew. You’ve said enough."',onSelect:()=>{
            sflag('boots_explained','crew'); rel('workmen',4,true);
            storyNote('The missing porter','Peter said Miriam went down alone. Somebody carried her ladder. The crew can check his story.');
        }},
    ],
});
scene('c1a_lq_mother', {
    speaker: 'Dr. Lindqvist',
    text: `A long pause. He takes his glasses off, cleans them on a shirt that makes them dirtier.\n\n"Then... something else. Family can mean a lot of things. She was very private." He puts the glasses back on. "I only know what I was told."`,
    choices: [{ text: '"Who told you?"', nextScene: 'c1a_lq_told' }, { text: 'Let it go. For now.', nextScene: 'c1a_lindqvist' }],
});
scene('c1a_lq_told', {
    speaker: 'Dr. Lindqvist',
    text: `"The Foundation's office called. They said she'd asked them to pass it on." He hears himself say it and looks miserable. "Which is odd, I suppose. Now that you... yes."`,
    choices: [{ text: '"Odd is one word for it."', onSelect: () => { sflag('vasse_named', true); storyNote('Lindqvist', 'The deputy. Kind, frightened, lying badly. The story that Miriam left for her mother came from "the Foundation\'s office": the Swiss foundation that pays the season.'); }, nextScene: 'c1a_lindqvist' }],
});
scene('c1a_lq_wages', {
    speaker: 'Dr. Lindqvist',
    text: `"Friday." It comes out too fast. "The transfer's coming Friday. Geneva is... they're slow, the Swiss, everybody thinks they're punctual but the banks..." He hears himself and stops.\n\n"Friday. Tell the Rais Friday. I'll sort it out."\n\nHe picks up his coffee, finds it cold, and drinks it anyway.`,
    choices: [{ text: '"The Rais says you said Friday last Friday."', onSelect: () => {
        rel('lindqvist', -3, true);
        storyNote('The wages', 'Lindqvist says the men will be paid "Friday", when a transfer comes from Geneva. He said that last Friday too. The Rais is waiting to talk about it at the workers\' fire (west).');
    }, nextScene: 'c1a_lq_wages2' }],
});
scene('c1a_lq_wages2', {
    speaker: 'Dr. Lindqvist',
    text: `He looks at the trailer door, as if someone might come through it. "Then this Friday. I promise." He doesn't say who he's promising for.`,
    choices: [{ text: 'Back.', nextScene: 'c1a_lindqvist' }],
});
scene('c1a_lq_money', {
    speaker: 'Dr. Lindqvist',
    text: `"The usual. The university, the Ministry's share, and a private foundation. The Vasse Foundation, in Geneva. Very generous. Very... interested. Mr. Vasse collects. Well, he supports. Heritage."\n\nHe says "heritage" like a word he was given to say.`,
    choices: [{ text: 'Back.', onSelect: () => { sflag('vasse_named', true); storyNote('The Vasse Foundation', 'A private foundation in Geneva pays for most of the season, through Lindqvist. Its founder, Conrad Vasse, "collects".'); }, nextScene: 'c1a_lindqvist' }],
});
scene('c1a_lq_key', {
    speaker: 'Dr. Lindqvist',
    text: `"Lost. Miriam had it on her. The Ministry's sending a replacement seal and a new lock, eventually. Nothing in there but pottery anyway." He laughs. It isn't a laugh.`,
    choices: [{ text: 'Back.', nextScene: 'c1a_lindqvist' }],
});
scene('c1a_lq_confront', {
    speaker: 'Dr. Lindqvist',
    text: () => (sflag('ledger_seen') ? `You put a finger on the line where the university payments stop. Peter closes the door and asks Abdallah to come in.` : `Abdallah catches up with you at the steps. Peter starts to say Friday. When he sees who’s behind you, he unlocks the bottom drawer.`) +
        (sflag('night_file') ? `\n\n“Five fares under fuel?” You slide the photograph across. “You left the carbon in the cabinet.” He looks at the drawer as if he's seeing it for the first time.` :
         sflag('night_wind_evidence') ? `\n\nHe stares at the pink fuel docket. “Where did you find that?”` : '') +
        `\n\n"Since April, Vasse has covered the whole season. The last transfer went to the fuel supplier. We were already a week behind on wages. The day Miriam disappeared, Geneva froze the account."\n\nA bundle of notes lands on the desk. "Six thousand. For getting the Foundation’s people off site in an emergency. What do I call this?"`,
    get choices() {
        const c = [{text:'"Pay the men with it. Tonight."',onSelect:()=>c1aFloat(false)}];
        if (sflag('boat_note') || sflag('roll_photo') || sflag('ledger_seen') || sflag('boots_explained') || sflag('lindqvist_papers') || sflag('night_file') || sflag('night_sheet') || sflag('night_wind_evidence'))
            c.push({text:'"Sign the release with me. We’ll both answer for it."',onSelect:()=>c1aFloat(true)});
        c.push({text:'"Leave it in the drawer. I’ll talk to Abdallah again."',onSelect:()=>sflag('revisit_rais',true)});
        return c;
    },
});
function c1aFloat(signed) {
    if (sflag('payroll') !== 'confront_pending') return;
    sflag('payroll','confronted'); sflag('lq_receipt',signed); sflag('vasse_named',true); c1aMetLq();
    rel('lindqvist',signed ? 5 : -15); rel('abdallah',10); rel('workmen',20,true); gateOpen();
    if (signed) pocket('Signed payroll release',1,true);
    storyNote('The payroll',signed ? 'Peter and I signed for the emergency cash. The crew has been paid. Our signatures tie both of us to the withdrawal.' : 'Peter used the emergency float for wages. He warned me that he would put my name on the withdrawal.');
    startDialogue('c1a_lq_paid');
}
scene('c1a_lq_paid', {
    speaker:'Dr. Lindqvist',
    text: () => (sflag('lq_receipt') ?
        `You sign first. Peter takes his glasses off to read your signature, then puts his name beside yours. Abdallah counts the cash.\n\n"Take the carbon," Peter says. "There’s a driver on the road. If he offers you money, ask him how much he’s already put against your name."` :
        `Abdallah counts the money. Peter waits until he’s on the steps.\n\n"I’ll have to say you ordered it." His pen is already moving. "I’m sorry. I wanted you to know before they ask you."`) +
        (hasItem("Miriam's keys") ? `\n\nOutside, Abdallah tells you he’ll send two men to Trench A.` : `\n\nAt the steps Abdallah hands you Miriam’s keys. "One’s missing. She kept the find-store key herself."`),
    choices:[{text:()=>hasItem("Miriam's keys")?'Catch up with Abdallah.':'Take the keys.',onSelect:c1aKeysNote}],
});

// ============================================================
// UNCLE FAROUK — the night guard (beat 4)
// ============================================================
STORY_SCRIPTS.c1a_farouk = 'c1a_farouk';
scene('c1a_farouk', {
    speaker: 'Uncle Farouk',
    text: () => sflag('met_farouk')
        ? `Farouk lifts two fingers from his stick. "${PC.honor}."`
        : `An old guard on a plastic chair outside the booth, a shotgun older than you across his knees and a transistor radio on the ground. He doesn't get up.\n\n"Masa' el-kheir. You are the new doctor." It isn't a question.`,
    get choices() {
        const c = [];
        if (!sflag('farouk_car')) c.push({ text: sflag('rais_miriam') ? '"The Rais says you saw a car the night Miriam left."' : '"Did a car come for Miriam four nights ago?"', nextScene: 'c1a_farouk_car' });
        if (sflag('route_light') === 'farouk' && !sflag('farouk_bribed'))
            c.push({text:'Show him exactly where the bell wire was cut.',nextScene:'c1a_farouk_wire'});
        if (sflag('farouk_car') && !sflag('farouk_bribed')) {
            if (hasItem('Mint Tea')) c.push({ text: 'Offer him a glass of Saber\'s mint tea.', onSelect: () => { dropItem('Mint Tea'); c1aFaroukBribe('tea'); } });
            c.push({ text: money() >= 500 ? '"For your trouble." (500 EGP)' : '"For your trouble." (you don\'t have 500 EGP)', onSelect: () => { if (money() < 500) return; storyPay(-500, 'For Uncle Farouk'); c1aFaroukBribe('money'); } });
        }
        c.push({ text: '"Goodnight, Uncle."', onSelect: () => sflag('met_farouk', true) });
        return c;
    },
});
scene('c1a_farouk_wire', {
    speaker:'Uncle Farouk',
    text:`He takes the wire between a thumb and a hard yellow nail. "Good clean cut. And I spent all week blaming that dog."\n\nHe hangs a brass key on a nail inside the booth. "The causeway gate. I'll let you through. If you need me tonight, lift your hand. I'll be watching."`,
    choices:[{text:'Agree on a signal.',onSelect:()=>{
        sflag('met_farouk',true); sflag('farouk_bribed',true); sflag('farouk_favor','wire'); rel('farouk',15);
        storyNote('The causeway key','I showed Farouk the cut wire. He offered the key, and we agreed on a signal.');
    },nextScene:'c1a_farouk'}],
});
scene('c1a_farouk_car', {
    speaker: 'Uncle Farouk',
    text: () => `He takes the battery cover off his radio. Inside, three vehicle numbers are written in pencil.\n\n"Four nights ago, a black Land Cruiser. A woman sitting very straight in the back. Miriam opened the door herself. I know what I saw. I don’t know what she was afraid of."\n\n` +
        (sflag('lena_event') ? `He taps the next number. "Midnight. Different plate. Those people come to search her tent. They never ask about the woman who collected her."` :
          `"Twice since then, another Cruiser. Different plate. Midnight both times. They go straight to her tent. I’d turn your lamp out before they get here."`),
    choices: [{ text: '"Midnight."', onSelect: () => {
        sflag('farouk_car', true); sflag('met_farouk', true); if (!sflag('lena_event')) sflag('warned_midnight', true); taskDone('farouk');
        storyNote('Uncle Farouk', 'The night guard. The night Miriam left, a black Land Cruiser came without lights; a woman sat in the back "like an old woman at a funeral". Miriam got in by herself.\n\nANOTHER black car comes at MIDNIGHT and searches her tent with torches. (The fire and her camp bed let you wait.)');
        if (!sflag('lena_event')) task('midnight', 'A black car comes to Miriam\'s tent at midnight. Be there (the fire or her camp bed let you wait).');
    }, nextScene: 'c1a_farouk' }],
});
function c1aFaroukBribe(how) { sflag('farouk_favor',how); sflag('farouk_bribed', true); rel('farouk', 15); startDialogue(how === 'tea' ? 'c1a_farouk_tea' : 'c1a_farouk_money'); }
scene('c1a_farouk_tea', {
    speaker: 'Uncle Farouk',
    text: `He drinks it in three careful sips and nods at the foam. "Saber made this. No, you made this. Saber taught you." Something in his face settles.\n\n"The old gate on the causeway road. I have the key. If you ever need to go into the shaft at night and the gate is... difficult, you ask Farouk."`,
    choices: [{ text: '"I\'ll remember."', onSelect: () => storyNote('The causeway key', 'He has the key to the old causeway gate. "If you ever need to go into the shaft at night, ask Farouk."') }],
});
scene('c1a_farouk_money', {
    speaker: 'Uncle Farouk',
    text: `The notes disappear into his galabeya without him appearing to move.\n\n"The old gate on the causeway road. I have the key. One day, maybe, you need it."`,
    choices: [{ text: '"Maybe."', onSelect: () => storyNote('The causeway key', 'He has the key to the old causeway gate, and now he owes you.') }],
});

// ============================================================
// THE TRENCHES (beat 3)
// ============================================================
STORY_SCRIPTS.trench = 'c1a_trenchA';
STORY_SCRIPTS.fl_digshed = 'c1a_digshed';
STORY_SCRIPTS.fl_stake_sam = 'c1a_trenchC';
STORY_SCRIPTS.ow_sieve = 'c1a_sieve';
const c1aHelped = () => sflag('payroll') === 'paid' || sflag('payroll') === 'confronted';
scene('c1a_trenchA', {
    speaker: 'System',
    text: () => sflag('trenchA')
        ? `Trench A, open to the stars. You found what Miriam left here.`
        : `Trench A: a long cut in the gravel, re-opened recently and then roped off, the rope knotted the way a person knots things in a hurry. Miriam's survey stakes run along the lip, and one, halfway down, has been moved: the old hole is still there beside it.\n\n` +
          (c1aHelped() ? `Two of the men have followed you over with picks and a lamp, uninvited. "The Rais said," one of them says.` :
           sflag('payroll') === 'delayed' ? `Nobody comes to help. You find a spare trowel.` : `The men are at the fire, waiting to hear about their wages. You could dig it yourself.`),
    get choices() {
        if (sflag('trenchA')) return [{ text: 'Leave it.' }];
        const help = c1aHelped();
        return [
            { text: help ? 'Dig where the moved stake was. (with help, about 20 minutes)' : 'Dig where the moved stake was, yourself. (about 45 minutes)', onSelect: () => { clockAdvance(help ? 20 : 45); startDialogue('c1a_trenchA_find'); } },
            { text: 'Not now.' },
        ];
    },
});
function c1aKeepPage(how) {
    if (sflag('trenchA')) return;
    sflag('trenchA', true); sflag('page_copy',how);
    pocket("Miriam's notebook page");
    const journal = 'The empty niche was on level 3. Miriam moved its contents to the find store. The MAG key is under the red stake in the Trench B spoil by the sieve. The older seal is up on the approach. Owl, eye, serpent, lion.';
    const where = {
        private:'I have the only copy.',
        hana:'Hana has a photograph. She circled the number on the backfill slip. It will save time at the sieve.',
        redacted:'I hid the original behind the lamp oil and kept a field copy with the locations omitted. My journal uses our survey shorthand.',
    };
    storyNote("Miriam's notebook page (Trench A)",journal + '\n\n' + where[how]);
    if (how === 'hana') { rel('hana',6,true); storyNotice('Hana marked the right sieve tray. You can sort it together.'); }
    if (how === 'redacted') { clockAdvance(10); skillXP('investigation',15); storyNotice('The original is safe in Hana’s stores.'); }
    if (!sflag('mag_key')) task('storekey','Sift the Trench B spoil under the red stake at the sieve, inside the dig zone.');
    if (!sflag('petamun_seal')) task('seal','(Optional) The old seal at the foot of the cliff. Owl, eye, serpent, lion.');
}
scene('c1a_trenchA_find', {
    speaker:'System',
    text: () => `Your trowel catches the corner of a plastic bag. The page inside has a torn edge and a thumbprint in white plaster.\n\n"Level 3. I broke through the plaster. The jar was still there. I wish I could put it back."\n\n"I moved what was inside to the find store. I buried the key in B’s spoil after the last shift. Red stake, beside the sieve."\n\n"Older seal on the approach. Owl, eye, serpent, lion. I opened it once. I closed it again. Please leave it closed. M."` +
        (sflag('shaft_seen') ? `\n\nThe thumbprint fits the gap you saw in the broken plaster.` : '') +
        (sflag('mag_key') ? `\n\nThe brass tag in your pocket has left a green mark on your fingers.` : ''),
    get choices() {
        const c=[{text:'Fold the page into your pocket. Keep it private.', onSelect:()=>c1aKeepPage('private')}];
        if (sflag('met_hana')) {
            c.push({text:'Fold it away after sending Hana a photo of both sides.',onSelect:()=>c1aKeepPage('hana')});
            c.push({text:'Fold a coded copy. Hide the original in Hana’s lamp supplies. (10 min)',onSelect:()=>c1aKeepPage('redacted')});
        }
        return c;
    },
});

scene('c1a_digshed', {
    speaker: 'System',
    text: () => sflag('gate_open')
        ? `A clipboard hanging on a nail in the dig shed, Miriam's daily record in square capitals, every day of the season. The last week the entries get shorter.\n\n"14th: TRENCH B BACKFILLED (M.H. ALONE). SPOIL TO THE HEAPS BY THE SIEVE. RED STAKE."\n\n"15th: SHAFT L3. PLASTER."\n\n"16th:" and then nothing.`
        : `The dig shed. Its door is padlocked, and the key will be on Miriam's ring. The Rais has the ring, and the Rais wants to talk about wages.`,
    get choices() {
        if (!sflag('gate_open')) return [{ text: 'Leave it.' }];
        return [{ text: 'Photograph the page.', onSelect: () => {
            sflag('trenchB_known', true);
            storyNote('Trench B', 'Miriam backfilled Trench B alone on the 14th and sent its spoil to the heaps by the sieve (the east side of the dig zone). A red stake marks the heap.');
            if (!sflag('mag_key')) task('storekey', 'Trench B\'s spoil is in the heaps by the sieve (the dig zone, east side). Sift the heap under the red stake.');
        } }];
    },
});
scene('c1a_trenchC', {
    speaker: 'System',
    text: () => `A red-painted survey stake, driven in hard, set apart from all the others. Scratched into the wood near the top, small and neat, are three letters that aren't English and aren't Arabic:\n\n    ⲡⲏⲓ\n\nCoptic, the last stage of the Egyptian language, written in Greek letters. You know enough to read it: "the house".\n\nFrom here, in the dark, the stake lines up exactly with the causeway and the Sphinx.`,
    choices: [{ text: 'Note it down.', onSelect: () => {
        if (!sflag('trenchC')) { sflag('trenchC', true); storyNote('Trench C: the red stake', 'Scratched on Miriam\'s red stake: ⲡⲏⲓ, Coptic for "the house". It lines up with the causeway and the Sphinx.'); }
    } }],
});
// the sieve by the spoil heaps: Trench B's spoil hides the key
scene('c1a_sieve', {
    speaker: 'System',
    text: () => sflag('trenchB_known') || sflag('trenchA') || sflag('hana_card')
        ? (sflag('mag_key') ? `The sieve on its trestles. Trench B's heap is sifted flat; the red stake lies on top of it.` : `The spoil heaps. One is fresher than the rest, the sand still dark: Trench B's spoil, carted here on the 14th. A red stake leans out of the top of it.`)
        : `A sieve frame on trestles beside the spoil heaps: cast-off earth, never properly sifted.`,
    get choices() {
        const c = [], left = 3 - (sflag('sieve_runs') || 0);
        if ((sflag('trenchB_known') || sflag('trenchA') || sflag('hana_card')) && !sflag('mag_key')) {
            c.push({text:'Sift the heap under the red stake. (minigame, 30 min)', onSelect:()=>playMinigame('sieve',{key:true},r=>{
                if (r.left) return;
                clockAdvance(30);
                if (r.key) c1aSievePay(r);
                else sflag('sieve_retry',true);
                startDialogue(r.key?'c1a_sieve_key':'c1a_sieve_none');
            })});
            const help = sflag('page_copy') === 'hana' || sflag('hana_card');
            c.push({text:help ? 'Use Hana’s tray number. Sort the spoil together. (15 min, no fee)' : 'Check each tray by hand. (60 min, no fee)', onSelect:()=>{
                if (sflag('mag_key')) return;
                sflag('key_sort',help?'hana':'hand');
                clockAdvance(help?15:60);
                startDialogue('c1a_sieve_key');
            }});
        }

        if (left > 0) c.push({ text: 'Sift one of the old heaps. (' + left + ' left, about 20 minutes)', onSelect: () => playMinigame('sieve', {}, r => { if (r.left) return; sflag('sieve_runs', 4 - left); clockAdvance(20); c1aSievePay(r); }) });
        c.push({ text: c.length ? 'Not now.' : 'Leave it.' });
        return c;
    },
});
// what the register pays for a heap's finds (Hana's valuation: +20%)
function c1aSievePay(r) { if (r.bagged) skillXP('excavation', r.bagged.length * 10); if (r.earned) storyPay(Math.round(r.earned * (sflag('hana_valuation') ? 1.2 : 1)), 'Sieve finds' + (sflag('hana_valuation') ? ' (Hana\'s valuation)' : '')); }
scene('c1a_sieve_key', {
    speaker: 'System',
    text: () => (sflag('key_sort') === 'hana' ? `Hana points to the seam of the third tray. "Look where the sand’s still damp." A green stain comes away on her glove.` :
        sflag('key_sort') === 'hand' ? `You spread the spoil on a blanket, handful by handful. By the time your knees go numb there’s a small hard lump in the hem.` :
        `One last shake. Something hits the frame with a sound like a spoon on a teacup.`) +
        `\n\nA little brass key with three letters on a stained tag. MAG. Magazine. The find store.`,
    choices: [{ text: 'Pocket the key.', onSelect: () => {
        sflag('mag_key', true); pocket('Find-store key (MAG)'); taskDone('storekey'); taskDone('trenches');
        storyNote('The find-store key', 'A small brass key on a cardboard tag marked MAG: magazine, the find store. It was in Trench B\'s spoil, under Miriam\'s red stake. The find store is the steel-doored shed on the east side of the dig zone.');
        task('store', 'Open the find store (the east side of the dig zone) with the MAG key.');
    } }],
});
scene('c1a_sieve_none', { speaker: 'System', text: `Something glinted under the red stake, and you lost it in the sand. Sift it again.`, choices: [{ text: 'Step back.' }] });

// ============================================================
// THE FIND STORE — where the Codex is (beat 6)
// ============================================================
STORY_SCRIPTS.fl_toolshed = 'c1a_store';
// A convoy needs a witness and independent corroboration. No item is
// necessary for the other three routes, including after a failed search.
function c1aSupport() {
    const f = Story.s.flags;
    const crew = c1aHelped() || f.mina === 'done' || f.hamid_fee === 'crew' || f.route_water === 'share' || f.route_plate === 'crew' || f.seat_copy === 'private' || f.porter_spoke === 'private' ||
        !!f.night_adel || f.night_truce==='shared' || f.night_lantern==='trust' || f.depths_record==='crew' || GizaMemory.cover() || GizaRounds.trust();
    const hana = !!f.slip_filed || f.hana_q === 'done' || f.hana_card || f.page_copy === 'hana' || f.lena_log === 'hana' || f.route_light === 'hana' || f.seat_copy === 'hana' || f.obj_edition==='wide';
    const paper = f.vigil_guard || f.rounds_copy || f.trespass_copy || f.lq_receipt || f.camp_record || f.lena_log || f.lena_photos || f.farouk_plate || f.lindqvist_papers || f.route_plate === 'museum' || f.boat_note || f.freight_copy === 'amount' ||
        f.night_file || f.night_safe || f.night_wind_evidence || f.night_frequency==='tape' || f.depths_record==='ministry' || f.trace_copy || f.archive_photo || f.incident_fare==='item';
    return { crew, hana, paper, convoy: !!((crew && hana) || ((crew || hana) && paper)) };
}
scene('c1a_store', {
    speaker: 'System',
    text: () => sflag('codex') ? `The find store, its door pulled to. You've taken what Miriam hid here.`
        : !sflag('mag_key') ? `A strip of Ministry paper spans the hasp of a steel door. Red wax. A brass padlock.\n\nSomewhere on this site there's a key for it.`
        : `The key fits. The Ministry seal will tear the moment you turn it. Past this door you'll have to decide how to leave Giza.` +
          (c1aSupport().convoy ? `\n\nYou've got people willing to vouch for you. If this goes badly, the crew can get a minibus here.` :
          `\n\nSomewhere over by the fire a spoon strikes the rim of a glass. You still have time to go back.`),
    get choices() {
        if (sflag('codex') && !sflag('ch1_complete')) return [
            {text:'Pick up the key. Decide how to leave Giza.',nextScene:'c1a_headlights'},
            {text:'Stay a little longer.'}
        ];
        if (sflag('codex') || !sflag('mag_key')) return [{ text: 'Leave it.' }];
        const support = c1aSupport(), c = [
            { text: hasItem('Conservation wax') ? "Slit the seal. Hana's wax will close it again." : 'Slit the seal along the paper.', onSelect: () => { sflag('seal_clean', true); startDialogue('c1a_store_in'); } },
            { text: "Break the seal. It's your site now.", onSelect: () => { sflag('seal_clean', false); startDialogue('c1a_store_in'); } },
        ];
        if (support.hana || support.crew) c.push({
            text: 'Have ' + (support.hana ? 'Hana' : 'Abdallah') + ' witness the opening and sign the inventory.',
            onSelect: () => {
                const who = support.hana ? 'Hana' : 'Abdallah';
                sflag('store_witness',who); sflag('seal_clean',false);
                pocket('Countersigned inventory',1,true);
                storyNote('A second signature', who + ' kept the carbon copy of the find store inventory. We both signed at ' + clockStr() + '.');
            }, nextScene:'c1a_store_in'
        });
        c.push({text:'Leave the seal intact. Finish up around camp first.'});
        return c;
    },
});
scene('c1a_store_in', {
    speaker: 'System',
    text: () => (sflag('store_witness') ? sflag('store_witness') + ` signs beside your name. You hear the thin snap of the wax as the door swings in.\n\n` : '') +
        `The boxes go all the way to the ceiling. Everything is in its place except a crate on the floor. LATE PERIOD POTTERY, SHERDS. The ink has bled into the wood.` +
        (sflag('hana_card') ? `\n\nYou recognise the green thread before you lift the first sherd. Hana was right.` : '') +
        `\n\nAt the bottom, wrapped in a green scarf, is a parcel the size of a book.`,
    choices: [{ text: 'Unwrap it.', nextScene: 'c1a_codex' }],
});
scene('c1a_codex', {
    speaker: 'System',
    text: `The scarf comes loose. A dark leather cover, a long flap, linen thread through the folds of the papyrus. It's a codex. The last time you saw a binding like this there was an inch of glass between you and it.\n\nYou open the flap. A list in Greek. Four names, two little boats. In a second column, five strokes. You count the names again.\n\nTucked inside the cover is a note on the back of a petrol receipt.\n\n"Don't give it to Vasse. Take it to Father Bishoy. Café El-Fishawy, Cairo. Thursday night.\n\nI thought I was looking for the man who saved the books. Ask him who paid for the fifth fare.\n\nMiriam"`,
    choices: [{ text: 'Wrap it back in the scarf.', onSelect: () => {
        sflag('codex', true); pocket('The Codex'); pocket("Miriam's note", 1, true); taskDone('store');
        storyNote('The Codex', 'A leather-bound papyrus codex, Late Antique, like the Nag Hammadi books. Four names. Two boats. Five fares in a second column. Miriam hid it in the find store in a crate of "Late Period sherds".\n\nHer note: "Don\'t give it to Vasse. Take it to Father Bishoy, Café El-Fishawy, Cairo, Thursday."');
        if (sflag('seal_clean') && hasItem('Conservation wax')) startDialogue('c1a_store_reseal');
        else startDialogue('c1a_headlights');
    } }],
});
scene('c1a_store_reseal', {
    speaker: 'System',
    text: `On the way out you press Hana's wax into the slit seal and smooth it with your thumb. From two steps away, nobody would ever know the find store had been opened.`,
    choices: [{ text: 'Walk away from the store.', onSelect: () => { sflag('store_resealed', true); startDialogue('c1a_headlights'); } }],
});

// ============================================================
// THE SHAFT and PETAMUN'S SEAL (beat 7, optional)
// ============================================================
STORY_SCRIPTS.tunnel_mouth = 'c1a_shaft';
STORY_SCRIPTS.puzzle_glyph = 'puzzle_start_glyph_lock';
scene('c1a_shaft', {
    speaker: 'System',
    text: () => !sflag('gate_open') ? `The survey shaft, cut into the foot of the escarpment. A steel grille is padlocked over the ladder. The key will be on Miriam's ring, and the Rais has the ring.` : `The survey shaft Miriam's team cut to reach the lower levels of the Osiris Shaft, the real one, dug under the causeway in the Late Period and cleared in 1999: three levels of rock-cut chambers going down toward the water table.\n\nA ladder, a rope, and the dark.`,
    get choices() { if (!sflag('gate_open')) return [{ text: 'Leave it.' }]; return [{ text: 'Climb down into the shaft. (5 minutes)', onSelect: () => c1aShaftDown('INT_SHAFT1', null) }, { text: 'Not now.' }]; },
});
// the old seal: press the four stones in the right order (owl, eye, serpent, lion): the seal
// minigame in poke/minigames.js. A wrong stone moves them round (seal_pos).
const SEAL_ORDER = ['owl', 'eye', 'serpent', 'lion'], SEAL_AT = ['north', 'east', 'south', 'west'];
function c1aSealShuffle() { const a = SEAL_ORDER.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } sflag('seal_pos', a); }
scene('puzzle_start_glyph_lock', {
    speaker: 'System',
    text: () => sflag('petamun_seal') ? `The seal stands open. The side passage behind it is empty now.`
        : `Set into the rock of the shaft approach, half hidden by a timber brace: a ring of pale stone around a core of dark amber, and four glyph stones spaced around it like a compass. It is much older than the shaft.\n\nIn the stone above it, carved small, in Greek letters: ΠΕΤΑΜΟΥΝ.` +
          (sflag('trenchA') ? `\n\nMiriam's page: "Owl, eye, serpent, lion. I opened it once. I closed it again. Don't."` : `\n\nThere are old dart holes in the timber opposite. Whoever made this did not want it guessed.`),
    get choices() {
        if (sflag('petamun_seal')) return [{ text: 'Leave it.' }];
        return [
            { text: 'Wake the seal. (minigame)', onSelect: () => { if (!sflag('seal_pos')) c1aSealShuffle(); playMinigame('seal', {}, r => {
                if (r.ok) startDialogue('puzzle_glyph_solved');
                else if (r.dart) { c1aSealShuffle(); setInjured('dart'); startDialogue('puzzle_glyph_fail'); }
            }); } },
            { text: 'Leave it, as she asked.' },
        ];
    },
});
scene('puzzle_glyph_solved', {
    speaker: 'System',
    text: `The four stones flash gold in turn, and something deep in the rock, old stone moving on old stone, lets go.\n\nA slab beside the seal swings inward on a pivot: a passage, low and dry, three paces long. At the end, a niche Miriam cut open before you, empty. And below it, in the floor, a second, smaller niche she missed, still sealed with a disc of plaster.\n\nInside, on a bed of linen gone to dust: a bronze seal the size of your palm, green with age. Cut into its face, in Greek: ΠΕΤΑΜΟΥΝ. Petamun. And an ibis.`,
    choices: [{ text: 'Take the bronze seal.', onSelect: () => {
        sflag('petamun_seal', true); pocket('Bronze seal of Petamun'); taskDone('seal');
        storyNote('The bronze seal', 'Behind the old seal on the shaft approach, in a niche Miriam missed: a bronze seal with PETAMUN in Greek, and an ibis. Whoever Petamun was, he sealed the Osiris Shaft niche, and he knew Thoth\'s bird.');
        storyNotice('Something about this will matter.');
    } }],
});
scene('puzzle_glyph_fail', {
    speaker: 'System',
    text: `Wrong stone. The core flashes red and something hisses out of the rock: a cedar dart that grazes your leg and buries itself in the timber brace behind you.\n\nThen, grinding, the four stones shift around the ring into new places. The seal remembers being touched wrongly. It's the order of the animals that matters, not where they sit.`,
    choices: [{ text: 'Step back and breathe.', onSelect: () => storyNote('The old seal', 'A wrong stone fires a cedar dart. It grazed your leg. Hana has a first-aid kit.') }],
});
// Hana patches the dart graze
scene('c1a_hana_aid', {
    speaker:'Hana',
    text:()=>sflag('injured') === 'head' ?
        `"Look at me. Now follow my finger." She cleans the cut at your hairline and wraps the ice from the sample cooler in a towel.\n\n"I'll get somebody to stay with you. You're seeing a doctor in Cairo."` :
        `She has you sit on a crate under the lamp and cleans the cut.\n\n"Cedar. Old cedar." She holds up the splinter she's pulled out. "Where on earth did you get shot with an antique?"`,
    choices:[{text:'Thank her.',onSelect:()=>{healInjury('Hana cleaned and bound the cut');rel('hana',4,true);}}],
});

// ============================================================
// THE MIDNIGHT CAR (beat 5)
// ============================================================
// (walking up to them, or into their torchlight, is poke/ch1_search.js; reaching the tent door unseen is c1a_lena)
function c1aLenaLeave(missed) {
    sflag('lena_event', 'gone'); taskDone('lena'); taskDone('midnight');
    GizaVigil.finish(missed);
    if (missed) { sflag('lena_missed', true); storyNote('The midnight car', sflag('vigil_declined') ?
            'I watched the man leave with the yellow envelope. I let him go. The canvas is torn at the west window.' :
            'By the time you got back, they were gone. Miriam\'s tent has been gone through carefully by people who did this for a living.'); storyNotice('The car on the road in has gone.'); }
    storySync();
}
scene('c1a_lena', {
    speaker: 'System',
    text: `Three people with torches, working through Miriam's tent the way professionals do: quickly, quietly, putting everything back almost where it was. Two men in dark jackets. The one giving orders is a tall woman with cropped fair hair, who never raises her voice.\n\nNobody has seen you yet.`,
    get choices() { const c = [
        { text: 'Stay in the shadows and listen.', nextScene: 'c1a_lena_listen' },
        { text: 'Photograph them from the dark.', nextScene: 'c1a_lena_photo' },
        { text: 'Slip into the back of the tent while they\'re busy, and see what they\'ve found.', nextScene: 'c1a_lena_slip' },
        { text: 'Step into the light. "Can I help you with something?"', nextScene: 'c1a_lena_confront' },
        ];
        if (sflag('farouk_bribed')) c.push({
            text:'Signal Farouk to write down the plate while you listen.',
            onSelect:()=>{ sflag('farouk_plate',true); pocket("Farouk's gate slip",1,true);
                storyNote("Farouk's gate slip","At my signal Farouk copied the number of the search party's Land Cruiser out of his gate book."); },
            nextScene:'c1a_lena_listen'
        });
        return c;
    },
});
scene('c1a_lena_listen', {
    speaker: 'The Woman in Black',
    text: `"Nothing." German accent, flat and tired. "She moved it before she left. Of course she did."\n\nOne of the men says something about the new director.\n\n"Then we watch the new director. Mr. Vasse will want the deputy's phone records, and he'll want them tonight." A pause. "And stop touching her photographs. We're not animals."\n\nThey leave the way they came, torches off.`,
    choices: [{ text: 'Let out your breath.', onSelect: () => { sflag('lena_overheard', true); sflag('vasse_named', true); storyNote('The midnight car', 'A woman with a German accent and two men searched Miriam\'s tent at midnight. "She moved it before she left." They work for Mr. Vasse, and now they\'re going to watch the new director.'); c1aLenaLeave(false); } }],
});
scene('c1a_lena_photo', {
    speaker: 'System',
    text: `You shoot without flash, bracing the phone on a tent pole, and get eleven frames: the woman's face half-lit by a torch, the two men, and, when they walk back to the car, the licence plate, clear as day. Diplomatic green.\n\nThey never know you were there.`,
    choices: [{ text: 'Check the photos are sharp.', onSelect: () => { sflag('lena_photos', true); pocket('Photos: the midnight visitors'); storyNote('The midnight car', 'You photographed the three people who searched Miriam\'s tent: the woman in charge, her two men, and the car\'s plate (diplomatic green). Evidence, if you ever need it.'); c1aLenaLeave(false); } }],
});
scene('c1a_lena_confront', {
    speaker: 'The Woman in Black',
    text: () => `The torches swing onto you. The two men move apart, the way people move who expect trouble. The woman doesn't move at all.\n\n"${PC.doctor}." She knows your name. "Lena Brandt. Security, Vasse Foundation. The Foundation funds this site. We're recovering property belonging to our client."\n\nShe holds out a card between two fingers.` +
        (Bosta.near() ? `\n\nAt your heel, every hair on Bosta's back is standing up, and she is making a sound like an engine that doesn't want to start. The woman looks at the dog, not at you, for a long moment.` : ''),
    choices: [
        { text: '"Get out of my camp."', onSelect: () => { rel('lena', 5, true); sflag('met_lena', true); sflag('vasse_named',true); }, nextScene: 'c1a_lena_out' },
        { text: '"What property?"', onSelect: () => { sflag('met_lena', true); sflag('vasse_named',true); }, nextScene: 'c1a_lena_book' },
        { text: 'Take the card. Say nothing.', onSelect: () => { sflag('met_lena', true); sflag('vasse_named',true); pocket("Lena Brandt's card"); rel('lena', 3, true); }, nextScene: 'c1a_lena_out' },
    ],
});
scene('c1a_lena_book', {
    speaker: 'Lena Brandt',
    text: () => `"A book. Old. Leather." She says it like reading a shipping manifest. "Dr. Hale borrowed it from the Foundation's collection. If it turns up, Mr. Vasse pays very well for its return. Very well."\n\nShe puts the card in your shirt pocket herself, and pats it once.\n\n"Don't go looking for Dr. Hale, ${PC.doctor}. People who do this for a living are looking for her. You'll just be in the way."`,
    choices: [{ text: '"Goodnight, Ms. Brandt."', onSelect: () => { pocket("Lena Brandt's card"); sflag('vasse_named', true); storyNote('Lena Brandt', 'Security chief, Vasse Foundation. German. Searched Miriam\'s tent at midnight for "a book, old, leather" that Miriam supposedly "borrowed" from Vasse. Told you not to look for Miriam.'); c1aLenaLeave(false); } }],
});
scene('c1a_lena_out', {
    speaker: 'Lena Brandt',
    text: () => `A thin smile: a professional appreciating another professional's nerve.\n\n"Of course. It's your camp." She nods to the men and the torches go off. At the edge of the lamplight she looks back. "Lock your tent, ${PC.doctor}."`,
    choices: [{ text: 'Watch them go.', onSelect: () => { storyNote('Lena Brandt', 'Security chief, Vasse Foundation. She and two men searched Miriam\'s tent at midnight. She knew your name.'); c1aLenaLeave(false); } }],
});
scene('c1a_lena_slip', {
    speaker: 'System',
    text: `You work round to the back of the tent, lift the canvas, and get one knee inside...\n\n...and a hand you never saw closes on your collar. The last thing you hear is the woman's voice, bored: "Gently. We're not animals."`,
    choices: [{ text: '…', onSelect: c1aKnockedOut }],
});
// knocked out: they empty your wallet (so it looks like thieves) and photograph Miriam's page, but
// leave it, and everything else you need, where it was. You wake at the workers' fire an hour and a half later.
function c1aKnockedOut() {
    sflag('lena_knocked', true);
    if (hasItem("Miriam's notebook page")) sflag(sflag('page_copy') === 'redacted' ? 'lena_decoy' : 'lena_has_page', true);
    let took = Math.min(1000, money());                                            // what's in a wallet, not the bank,
    if (sflag('payroll') !== 'paid') took = Math.min(took, Math.max(0, money() - 6000));   // and never so much you can't pay the men
    if (took > 0) { sflag('lena_took_cash', took); Story.s.money -= took; }
    setInjured('head');
    c1aLenaLeave(false);
    Game.fadeTo(() => {
        const m = Game.maps.ch1, f = m.ents.find(e => e.id === 'rest_brazier'), p = Game.player;
        if (Game.map !== m) Game.enter(m);
        p.x = f.x + f.w / 2 + 40; p.y = f.y + f.d + 30; p.dir = DIR.left;
        clockAdvance(90); if (Game.set.time === 5) Game.hour = storyHour();
        startDialogue('c1a_woke');
    });
}
scene('c1a_woke', {
    speaker: R,
    text: () => `Firelight. A glass of tea being held against your lips. The Rais's face, very close, very calm.\n\n"Farouk found you behind the director's tent. He carried you over here himself." He puts the glass in your hand. "They went through your pockets."` +
        (sflag('lena_took_cash') ? `\n\nYour wallet is still there, ${sflag('lena_took_cash').toLocaleString('en')} pounds lighter: thieves, anyone would say.` : '') +
        (sflag('lena_decoy') ? `\n\nThe copy with the locations cut out has been folded the wrong way. You almost laugh. The original is still behind the lamp oil.` : '') +
        (sflag('lena_has_page') ? ` Miriam's notebook page is still folded in your shirt pocket, but it's been unfolded and folded again, the wrong way. They photographed it. Now they know what you know.` : ''),
    choices: [{ text: 'Drink the tea.', onSelect: () => {
        storyNote('The midnight car', 'You tried to slip into Miriam\'s tent behind the searchers and were knocked out. You woke by the workers\' fire an hour and a half later.' + (sflag('lena_took_cash') ? ' They took ' + sflag('lena_took_cash').toLocaleString('en') + ' EGP, to look like thieves.' : '') + (sflag('lena_has_page') ? ' They photographed Miriam\'s notebook page and left it: whoever they work for now knows about the shaft and the find store.' : ''));
        if (sflag('lena_decoy')) storyNote('The copy', 'They searched my pockets. The shaft and store locations stayed hidden behind Hana\'s lamp oil.');
        rel('abdallah', 3, true);
        if (sflag('lena_took_cash')) Toast.show('−' + sflag('lena_took_cash').toLocaleString('en') + ' EGP   Gone from your wallet');
    } }],
});

// ============================================================
// THE WAY OUT — the exit choice (beat 8) and the chapter-end card (beat 9)
// ============================================================
scene('c1a_headlights', {
    speaker:'System',
    text:()=> GizaDeparture.wait() || `Two white bars of light climb the store door. You drop the key. By the time you pick it up, a black Mercedes has stopped at the gate.` +
        (sflag('lena_event') === 'searching' ? `\n\nThe torches at Miriam's tent are still moving. A second team?` :
         sflag('lena_event') === 'coming' ? `\n\nBehind it, a four-wheel drive is making for the tents.` :
         sflag('lena_event') === 'gone' ? `\n\nThe people who searched the tent came in a four-wheel drive. This is a different car.` :
         sflag('farouk_car') ? `\n\nFarouk told you to watch for a Land Cruiser. This is a different car.` : '') +
        `\n\nA text from Lindqvist. "I called you a car. You can thank me later." The driver gets out with a Vasse Foundation placard. Your name is on it.` +
        (sflag('van_warning') ? `\n\nTarek got the time right to the minute.` : '') +
        (sflag('called_amira') ? `\n\nYou promised Amira the first call.` : '') +
        (c1aSupport().convoy ? `\n\nA message comes in from the crew. "Minibus? We can be there in ten."` : ''),
    get choices() {
        const c = [
            {text:'Slip through the quarry to the Cairo road.', nextScene:'c1a_exit_quiet'},
            {text:'Call the Ministry. Ask for Dr. Amira Sayed.',nextScene:'c1a_exit_legal'},
            {text:'Go to meet the car. Hear what Vasse is offering.',nextScene:'c1a_exit_deal'},
        ];
        if (c1aSupport().convoy) c.push({text:'Leave together. Call the crew’s minibus.',nextScene:'c1a_exit_convoy'});
        return GizaDeparture.choices(c);
    },
});
function c1aPart(label,kind,last) {
    return {text:label,onSelect:()=>c1aChapterEnd(kind,last)};
}
scene('c1a_exit_quiet', {
    speaker:'System',
    text:()=> GizaDeparture.before('quiet') + (sflag('farouk_bribed') ? `Farouk sees you over the top of his newspaper. A key turns in the old causeway gate. He goes right on reading.` :
        `You follow the quarry wall until the crunch of your boots gives way to the soft slap of tarmac.`) +
        (sflag('route_lamp')==='carry' ? ` Miriam's sketch gets you round the checkpoint at the last bend.` : '') +
        `\n\nA truck slows. The driver offers you half a watermelon and a lift. On the seat between you, the Ministry's appeal for information about Miriam crackles over the radio.\n\nThe driver taps his phone. "They take messages. You don't have to give a name."`,
    choices:[
        c1aPart('Ride in silence. Keep the discovery to yourself.','quiet','ghost'),
        c1aPart('Send Amira an anonymous warning about the camp.','quiet','signal'),
    ],
});
scene('c1a_exit_legal', {
    speaker:'Dr. Amira Sayed',
    text:()=> GizaDeparture.before('legal') + (sflag('called_amira') ? `"You kept your promise." ` + (sflag('amira_brief')==='name' ? `This time you give her more than a name.` :
         sflag('amira_papers') ? `You can hear the page turn in her notebook. "I'm still looking at the words from that email."` : `"Tell me what happened after we spoke."`)
        : `You find the emergency number on your permit. The duty officer puts you through. "Sayed speaking." You get as far as the green scarf before she interrupts.\n\n"Miriam wore it to my wedding."`) +
        `\n\nThirty-one minutes later a dusty Hyundai noses between you and the Mercedes. Amira has a receipt book in one hand and her phone in the other.` +
        (sflag('store_witness') ? ` She checks the signature beside yours. "Good. Another witness."` : '') +
        `\n\n"We can file now. You'll have a case number and everyone on night duty will know exactly where we are. Or we both sign, one copy each, and I keep mine off the system."`,
    choices:[
        c1aPart('File the discovery now. Get a case number.','legal','file'),
        c1aPart('Sign both copies. Keep the receipt private.','legal','custody'),
    ],
});
scene('c1a_exit_deal', {
    speaker:'System',
    text:()=> GizaDeparture.before('deal') + `The driver opens the rear door. "The Foundation would like to invite you to dinner." An envelope on the seat contains five thousand pounds and a card with Conrad Vasse's name on it.\n\nHe turns over a voucher. ADVANCE FOR FIELD RESEARCH. "I just need a signature."` +
        (sflag('lq_receipt') ? `\n\nIt's the same account number Lindqvist used for the payroll.` : '') +
        `\n\n"And if I only want a lift?"\n\nThe driver checks his mirror. "Then it's my turn to sign."`,
    choices:[
        c1aPart('Ride with them. Accept the 5,000 EGP advance and dinner.','deal','advance'),
        c1aPart('Decline the money. Get a receipt for the ride.','deal','receipt'),
    ],
});
scene('c1a_exit_convoy', {
    speaker:'Rais Abdallah',
    text:()=> GizaDeparture.before('convoy') + `"Everyone getting on that bus has work in the morning. Tell them what we're carrying." You unwrap one corner. The men make room on the bench.` +
        (c1aSupport().hana ? `\n\nHana puts the time and the condition of the binding on a clean sheet. She passes it down the aisle.` :
        `\n\nGamal tears a blank page from his time book. By the time it reaches the driver, eight people have described what they saw.`) +
        (sflag('lena_log') ? ` Lena's signature on the search log goes in the same envelope.` :
        sflag('camp_record') ? ` You clip your copy of the payroll to the inside cover. It stays private.` : '') +
        `\n\nA reporter asks who'll go on record. Gamal raises his hand. The man beside him shakes his head. "They've got tomorrow's rota," he says. "So have I," says Gamal.`,
    choices:[
        c1aPart('Release only the names of the people who volunteer.','convoy','roster'),
        c1aPart('Number all the statements. Keep the names on the bus.','convoy','blind'),
    ],
});
const C1A_LAST = {
    ghost:   "The driver drops you in Cairo. In the space for a passenger's name, he draws a small, perfect melon.",
    signal:  'On the cab radio Amira repeats your warning word for word. Then she asks the press to stay away from the camp.',
    file:    'Before Amira has even entered the address, a police courier calls to ask which gate he should use.',
    custody: 'You keep the book and a private receipt. Amira folds her copy twice, slips it inside her shoe and asks you to drive.',
    advance: "You owe Vasse a dinner. The driver calls ahead to say the advance has been accepted. A voice asks, 'Both of them?'",
    receipt: 'You keep the signed fare receipt. Before you fold it the driver asks to photograph it. "My office loses things."',
    roster:  'The volunteers see their names in print. A new rota comes through. Gamal runs a thumb down the list twice.',
    blind:   'The driver gets a call demanding names. He gives the caller his own, spells it twice and hangs up.',
};
function c1aChapterEnd(kind,last) {
    if (sflag('ch1_complete')) return;
    const f=Story.s.flags;
    f.c1_exit=kind; f.c1_last=last; f.ch1_complete=true;
    f.c1_search_at_exit=f.lena_event || 'before';
    if (f.lena_event !== 'gone' || f.vigil_tail_at) { f.lena_event='gone'; delete f.vigil_tail_at; storySync(); }
    if (kind==='legal') {
        rel('amira',15); rep('ministry',last==='file'?10:4);
        pocket(last==='file'?'Ministry case number':'Private custody receipt',1,true);
    }
    if (kind==='deal') {
        pocket("Vasse's card",1,true);
        if (last==='advance') { rep('vasse',10); storyPay(5000,'A research advance from Vasse'); }
        else pocket('Signed fare receipt',1,true);
    }
    if (kind==='convoy') {
        rel('abdallah',5,true);
        pocket(last==='blind'?'Numbered statements':'Witness statements',1,true);
    }
    const L=[C1A_LAST[last]];
    L.push({paid:'You paid forty people out of your own pocket.',
        confronted:'Lindqvist released the wages.'+(f.lq_receipt?' His signature is on your receipt.':' He can still put the blame on you.'),
        delayed:'The site account is still six thousand pounds short.'}[f.payroll] || 'The payroll is still open.');
    if (f.lena_log) L.push('Lena signed the search log. '+(f.lena_log==='hana'?'Hana kept a copy.':'You kept the record.'));
    else if (f.lena_overheard) L.push('You heard the order to watch you.'+(f.farouk_plate?' Farouk got the plate.':''));
    else if (f.lena_photos) L.push('Your phone holds eleven photographs of the search party.');
    else if (f.met_lena) L.push('Lena Brandt knows your face.');
    else if (f.lena_knocked) L.push('The searchers knocked you out.'+(f.lena_has_page?' They copied the notebook page.':f.lena_decoy?' Your edited copy protected the locations.':''));
    else if (f.vigil_declined) L.push('You let the man with the envelope go.');
    else if (f.lena_missed) L.push("Miriam's tent was searched while you were away.");
    if (f.called_amira && kind!=='legal') L.push('Amira is still waiting for the call you promised.');
    if (f.store_witness) L.push(f.store_witness+' signed for the find with you.');
    if (f.store_resealed) L.push("The seal on the store looks whole again.");
    if (f.mina==='done') L.push("Mina's debt is settled.");
    if (f.petamun_seal) L.push('You carry the bronze seal of Petamun.');
    if (f.lindqvist_papers) L.push("You saved the burned Foundation papers.");
    if (f.salon_visit) L.push('You have the key to Marwa’s storeroom in Cairo.');
    if (f.manifest_visit) L.push('You know the freight code for a hotel service lift.');
    if (f.hana_q==='done') L.push('Hana pieced together the ibis and trusted you with her conservation wax.');
    if (f.route_water==='share') L.push('The blue tap is running again. The next shift can fill up at the oasis.');
    if (f.route_plate) L.push(f.route_plate==='crew'?'The crew heard Salma’s name first.':'Salma Fahmy is credited on the museum label.');
    if (f.route_light) L.push((f.route_light==='hana'?'Hana':'Farouk')+' knows the bell wire was cut.');
    if (f.route_lamp) L.push(f.route_lamp==='leave'?'Your directions are waiting for the next arrival.':"You have Miriam's original sketch.");
    if (f.night_safe) L.push('The clerk issued change in Miriam’s name six hours after she supposedly left.');
    if (f.night_lantern==='trust') L.push('Two blue flashes from the ridge. Yusuf’s father has seen you off.');
    if (f.night_lantern==='punch' && f.night_tagged) L.push('Yusuf’s punch fits the star on the dispatch tag.');
    if (f.night_frequency==='tape' && f.night_tape) L.push('You recognise the recording. Mounir has the original of Miriam’s call.');
    if (f.depths_record) L.push(f.depths_record==='crew'?'The crew have the names in the old shift register.':'The Ministry has the survey. You have a receipt.');
    GizaChance.departure(L);
    GizaMemory.departure(L);
    GizaIncidents.departure(L);
    GizaWitness.departure(L);
    GizaDeparture.record(f,L);
    L.push('Secrets of the plateau  '+(Story.s.secretsN||0)+' / '+SECRETS_1A.length);
    storyNote('The road to Cairo', L.join('\n\n'));
    // Exploring after the card is free play. Keep the departure record
    // independent of further quest, reputation and inventory changes.
    for (const t of [...Story.s.tasks]) if (!t.done && ['lena','midnight','store','storekey','trenches','wages','farouk','lindqvist','tent','hana'].includes(t.id)) taskDone(t.id);
    const record = { clock:Story.s.clock, money:money(), skills:{...Story.s.skills}, bag:{...Game.bag}, relations:{...Story.s.rel}, reputation:{...Story.s.rep} };
    for (const k of Object.keys(f)) if (['string','boolean','number'].includes(typeof f[k])) record[k]=f[k];
    f.c1_handoff=record;
    const saved=Game.save();
    EndCard.show('END OF CHAPTER ONE','GIZA   /   '+({quiet:'QUARRY ROAD',legal:'THE MINISTRY',deal:'THE FOUNDATION',convoy:'THE WITNESSES'}[kind]),
        L,'Thursday night. At El-Fishawy, a boy brings out a third chair. Father Bishoy sets down a fifth glass of tea.\n'+
        (saved?'Departure saved. Cairo is not playable yet.':'Storage unavailable. Leave this game open to keep your progress.'));
    GizaDeparture.start(EndCard);
}

// ============================================================
// INTERIORS: Miriam's tent, the dormitory, the site office
// ============================================================
Object.assign(STORY_SCRIPTS, {
    tent_codex: 'c1a_tent_desk', tent_journal: 'c1a_tent_books', tent_photos: 'c1a_tent_photos',
    dorm_awake: 'c1a_dorm_worker', dorm_graffiti: 'c1a_dorm_tally',
    for_manifest: 'c1a_office_ledger', for_sams_notes: 'c1a_office_bin',
});
scene('c1a_tent_desk', {
    speaker:'System',
    text:()=> `Four tiny screws sit on a saucer beside Miriam’s open laptop. Someone took the drive out and put every screw somewhere it wouldn’t roll away.\n\nBeneath the cold tea, an invitation to a Vasse Foundation gala in Cairo. On the back Miriam wrote "Never again."` +
        (sflag('vigil_route') || sflag('lena_missed') || sflag('lena_overheard') || sflag('lena_photos') || sflag('met_lena') || sflag('lena_knocked')
            ? `\n\nA fifth screw is caught in a fresh fold in the canvas. Someone lifted the table to check underneath.` : `\n\nUnder the writing, three shallow dents catch the light.`),
    get choices() {
        const log = photo => {
            sflag('desk_seen',true); sflag('vasse_named',true);
            if (photo) { sflag('desk_photo',true); skillXP('photography',10); storyNotice('Hana works with impressions. Show her the photograph.'); }
            storyNote('Miriam’s desk','The hard drive was removed carefully. Miriam wrote "Never again" on a Vasse gala invitation.' + (sflag('desk_photo') ? ' I photographed the dents on the back for Hana.' : ''));
        };
        const c=[{text:'Leave everything as it is.',onSelect:()=>log(false)}];
        if (!sflag('desk_photo')) c.push({text:'Photograph the marks in the lamplight for Hana.',onSelect:()=>log(true)});
        return c;
    },
});

scene('c1a_tent_books', {
    speaker: 'System',
    text: `Her books, in a crate on its side: Gardiner's Egyptian Grammar, soft as cloth from use; a Coptic dictionary; Herodotus; and a thin blue volume of Demotic stories in translation, a bookmark halfway through.\n\nThe bookmarked story is about a prince called Setne, who went into an old tomb at Memphis to steal a magic book, and what it cost him.\n\nIn the margin, in pencil: "Coptos. The river. Why always the river?"`,
    choices: [{ text: 'Put it back.', onSelect: () => { if (!sflag('books_seen')) { sflag('books_seen', true); storyNote('Miriam\'s books', 'Bookmarked: the ancient story of Prince Setne, who stole a magic book from a tomb at Memphis and paid for it. Her pencil note: "Coptos. The river. Why always the river?"'); } } }],
});
scene('c1a_tent_photos', {
    speaker: 'System',
    text: `Photographs pinned to the tent wall. Miriam, sun-burned, laughing, a scar across the back of one hand, at a dozen digs. Miriam and a sharp-eyed Egyptian woman her own age, arms around each other outside the Egyptian Museum; on the back, "Amira & me, still the only two who read the footnotes."\n\nAnd one of the Rais, twenty years younger, holding up a small statue and grinning like a boy.`,
    choices: [{ text: 'Leave them.', onSelect: () => { if (!sflag('photos_seen')) { sflag('photos_seen', true); storyNote('Photographs', 'Miriam\'s closest friend: Dr. Amira Sayed, of the Ministry, "the only two who read the footnotes".'); } } }],
});
scene('c1a_dorm_worker', {
    speaker: 'Gamal',
    text: () => {
        const p = sflag('payroll');
        if (p === 'paid') return `Gamal, on the night shift, sits up on his cot. "Doctor. Thank you for the money. Doctor Miriam did the same. From her own pocket. You are two of a kind." He lies down again. "Ask the Rais about his son. He will not ask you."`;
        if (p === 'confronted') return `Gamal, on the night shift, props himself up. "They say you made the Swede pay. Good." He grins. "Ask the Rais about his son, Mina. He will not ask you himself."`;
        if (p === 'delayed') return `Gamal, on the night shift, looks at you and turns over to face the canvas.`;
        return `Gamal, on the night shift, opens one eye. "The new doctor. Are we being paid, doctor?"`;
    },
    choices: [{ text: 'Leave him to sleep.' }],
});
scene('c1a_dorm_tally', {
    speaker: 'System',
    text: () => `Chalk marks on a tent pole, in groups of five: the days since the men were last paid.` + (sflag('payroll') === 'paid' || sflag('payroll') === 'confronted' ? ` Somebody has rubbed them all out, and drawn a smiling face.` : ` Eleven.`),
    choices: [{ text: 'Leave it.' }],
});
scene('c1a_office_ledger', {
    speaker:'System',
    text:()=> `Since April every deposit has come from Vasse in Geneva. The last one went straight to the fuel supplier, a day before Miriam left. Beside WAGES the clerk has written HOLD.\n\nForty signatures stand opposite the empty column. There’s a carbon sheet under the page.` +
        (sflag('camp_record') ? (sflag('camp_record')==='names' ? `\n\nThe signed copy is already in your journal.` : `\n\nYour copy identifies the workers by number.`) : `\n\nA named copy would prove who is owed money. If the Foundation sees it, they’ll know who can testify.`),
    get choices() {
        const file = mode=>{
            sflag('ledger_seen',true); sflag('vasse_named',true);
            if (mode) {
                sflag('camp_record',mode); skillXP('investigation',10);
                if (!sflag('night_invite') && !sflag('ch1_complete'))
                    storyMessage('Abdallah','If you’re still at the office, bring the figures back to the fire. Younes is one passenger out on the bus count.');
            }
            storyNote('The payroll ledger','Vasse froze payments after Miriam left. The last deposit paid for fuel.' + (sflag('camp_record')==='names'?' My signed copy proves which workers were owed wages.':sflag('camp_record')==='numbers'?' My numbered copy protects their identities.':''));
        };
        const c=[];
        if (!sflag('camp_record')) {
            c.push({text:'Copy the names and signatures. Preserve each claim.',onSelect:()=>file('names')});
            c.push({text:'Copy the amounts by badge number. Protect the crew.',onSelect:()=>file('numbers')});
        }
        c.push({text:'Close it.',onSelect:()=>file(null)});
        return c;
    },
});

scene('c1a_office_bin', {
    speaker: 'System',
    text: () => sflag('saber') === 'told' && !hasItem('Half-burned papers')
        ? `The burn bin behind the desk, a steel drum with a grille. Most of it is ash. But the bottom of the drum was wet, and the fire didn't reach it: a wad of papers, brown at the edges.\n\nBank transfer slips from the Vasse Foundation. An email printout: "...security team will attend site to recover the item. Dr. Hale's cooperation is no longer required..." And a page of phone numbers with a Geneva code.`
        : `A steel drum with a grille, full of ash. It smells of burned paper.`,
    get choices() {
        if (sflag('saber') === 'told' && !hasItem('Half-burned papers')) return [{ text: 'Take the papers.', onSelect: () => {
            pocket('Half-burned papers'); sflag('lindqvist_papers', true); taskDone('saber');
            storyNote('Saber (side quest)', 'Done. From Lindqvist\'s burn bin: Vasse Foundation transfer slips, and an email: "security team will attend site to recover the item. Dr. Hale\'s cooperation is no longer required." Proof, one day, for someone who wants proof.');
            storyNotice('Someone, someday, will want to see these.');
        } }];
        return [{ text: 'Leave it.' }];
    },
});
