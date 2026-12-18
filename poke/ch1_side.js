// ============================================================
// THE CODEX OF GIZA — POKE STYLE: CHAPTER 1-A SIDE QUESTS (poke/ch1_side.js)
// The bible's SQ-01A-01 to 11 (story/regions/ch01_opening_archaeologist.md), ported
// from the 3D build (ch1a_story.js, ch1a_extras.js, ch1a_places.js):
//   01 The Rais's Son: pay, the darts winnings, or race Hagg Sayed (here)
//   02 Hana's Conservation: the sherds (ch1_scenes.js), Hana's valuation, the sherd set (here)
//   03 The Tea Boy's Secret: Saber and the kettle (here), the burn bin (ch1_scenes.js)
//   04 The Truck of 1926: the glovebox diary (here), the four relics (detector.js)
//   05 Supply Line Blues: Uncle Hamid and the coupling pin (here)
//   06 Miriam's Caches: dug with the detector (detector.js), calling "A.S." (here)
//   07 Darts Night (here)
//   08 Bosta (bosta.js)
//   09 Pharaoh's Lentils: the five fossils (here)
//   10 The Lamp at the Tomb: the old woman, and the saint's tomb (here)
//   11 The Looters' Pit (here)
// The minigames (the race, darts, tea) are in poke/minigames.js.
// ============================================================

Object.assign(ITEM_INFO, {
    'Painted tile: a lamp in a doorway': { key: 1, desc: 'From the old woman at the saint\'s tomb: a little painted tile, a lamp inside a doorway. "Where you see one, you may rest."' },
    'Faience amulet (Eye of Horus)': { key: 1, desc: 'A tiny blue-green faience wedjat, the Eye of Horus, the glaze still bright after four thousand years. The looters missed it.' },
    'Fossil': { desc: 'Nummulites: coin-shaped fossils from the limestone the pyramids are built of. Herodotus thought they were the builders\' lentils.' },
});

// ---- the fossil pavement: each nummulite is chipped out of the rock (the fossil minigame) ----
function fossilDig(e) {
    playMinigame('fossil', {}, r => {
        if (!r.ok) return;                                                  // (left in the rock: it'll still be there)
        if (r.cracks === 0) { sflag('fossil_perfect', (sflag('fossil_perfect') || 0) + 1); skillXP('excavation', 6); }
        Game.takePickup(e);
    });
}

// ---- things you pick up off the ground (Game.examine calls this) ----
function storyPickup(kind) {
    const count = pre => Object.keys(Game.taken).filter(k => k.startsWith(pre)).length;
    if (kind === 'Painted sherd') {
        const n = count('ow_sherd'); skillXP('excavation', 6);
        if (sflag('hana_q') === 'open' && hasItem('Painted sherd', 3) && !sflag('sherd_hint')) { sflag('sherd_hint', true); storyNotice('That\'s three sherds. Take them to Hana, by the director\'s tent.'); }
        if (n >= 8 && !sflag('sherd_set')) {
            sflag('sherd_set', true);
            const pay = sflag('hana_valuation') ? 300 : 250;
            storyPay(pay, sflag('hana_valuation') ? 'The sherd set (Hana\'s valuation)' : 'The register\'s bounty for the set');
            storyNote('The painted sherds', 'All eight fragments bear the same quick black brushstroke. Even on different pots, this painter gave each ibis the same raised foot, the same long curve of the beak. Thoth\'s bird.');
            storyNotice('All eight sherds: one painter, one ibis.');
        } else Toast.show('Painted sherd ' + n + ' of 8');
    }
    if (kind === 'Fossil') {
        const n = count('c1p_fossil');
        skillXP('excavation', 6);
        if (n >= 5 && !sflag('fossils_done')) {
            sflag('fossils_done', true); taskDone('fossils');
            storyNote('Pharaoh\'s lentils (side quest)', 'Five nummulites from the fossil pavement: "pharaoh\'s lentils". Herodotus was told they were the pyramid workers\' food turned to stone. They\'re 45-million-year-old sea creatures, and the pyramids are made of them.');
            const perfect = sflag('fossil_perfect') || 0;
            storyNotice('Pharaoh\'s lentils: all five' + (perfect === 5 ? ', every one perfect.' : perfect ? ' (' + perfect + ' perfect).' : '.'));
            if (perfect === 5) skillXP('excavation', 30, 'five perfect nummulites');
        } else if (n < 5) { Toast.show('Nummulite ' + n + ' of 5'); if (n === 1) task('fossils', 'Find all five nummulite fossils on the fossil pavement.'); }
    }
}

// ============================================================
// SQ-01A-01 — HAGG SAYED'S HORSE RACE (the other way to clear Mina's debt)
// ============================================================
STORY_SCRIPTS.c1a_sayed = 'c1a_sayed';
scene('c1a_sayed', {
    speaker: 'Hagg Sayed',
    text: () => {
        if (sflag('hamid_fee') === 'mina') return `Hagg Sayed pats his breast pocket. "Hamid made me sign a receipt. In triplicate. Is the whole rail department watching my books now?" He grins. "Mina owes me nothing."`;
        if (sflag('mina') === 'done') return `Hagg Sayed touches his chest. "The boy's debt is settled. God is generous, and so, it seems, is the new doctor."`;
        if (sflag('race') === 'lost') return `"You rode well enough," Hagg Sayed says, which is a lie. "The debt is still fifteen hundred. Friday."`;
        if (sflag('mina') === 'open') return `A heavy man in a dark galabeya, holding two horses at the camp gate as if he owns the road, which, round Nazlet el-Samman, he more or less does.\n\n"You are the doctor who talks for Mina? Good. Fifteen hundred pounds, Friday. Or..." he pats the grey's neck "...you race me. To the quarry markers and back. You win, the boy owes nothing. You lose, the boy owes me the same, and I have had a nice evening."`;
        return `A heavy man in a dark galabeya, holding two horses by the camp gate. He nods to you, and goes back to watching the road. "Hagg Sayed. I keep horses under the pyramids. Tourists, weddings, films." He smiles. "And loans."`;
    },
    get choices() {
        const c = [];
        if (sflag('mina') === 'open' && !sflag('race')) c.push({ text: '"You\'re on. Which horse is mine?"', nextScene: 'c1a_race1' });
        c.push({ text: '"Good night, Hagg."' });
        return c;
    },
});
scene('c1a_race1', {
    speaker: 'System',
    text: `He gives you the grey. "She's old, she's wise, she's slower than my bay. A fair race." He swings into the saddle. Half the camp has come to the gate. Saber has chalked the odds on the back of his tea tray.\n\n"One race," Hagg Sayed says. "You win, the boy owes nothing. You lose, it's fifteen hundred, and no second race. I have a living to make."\n\nThe Rais raises his handkerchief.`,
    choices: [{ text: 'Swing up onto the grey. (minigame: one try)', onSelect: () => playMinigame('race', {}, r => {
        if (r.unstarted) { Dlg.open('Hagg Sayed', '"Nervous? Take a minute. The bay isn\'t going anywhere." He pats its neck. "Neither am I."'); return; }
        if (r.left) sflag('race_pulled', true);
        c1aRaceResult(!!r.won); startDialogue('c1a_race_end');
    }) }, { text: '"Give me a minute."' }],
});
scene('c1a_race_end', {
    speaker: 'System',
    text: () => sflag('race') === 'won'
        ? `The grey puts her nose in front at the gate by the width of a hand. The camp goes up like a wedding. Saber is paying out bets with the face of a ruined man.\n\nHagg Sayed slides down, breathing hard, and laughs until he has to hold the bay's saddle. "Mina's debt is nothing. Nothing! God is great. Next time you ride for me."\n\nThe Rais says nothing at all. He just takes your hand in both of his.`
        : sflag('race_pulled') ? `You pull the grey up halfway, and the bay canters home alone. The camp groans. Hagg Sayed walks the bay back, not even out of breath.\n\n"No shame. She is old. So am I." He pats your knee. "But a race is a race. Fifteen hundred, Doctor. Friday."`
        : `The bay is clear at the gate. The camp groans. Hagg Sayed slides down, delighted with himself, and pats your knee.\n\n"You rode well. She is old. So am I." He considers. "Fifteen hundred, still. I am not a monster."`,
    choices: [{ text: 'Get down off the grey.' }],
});
function c1aRaceResult(won) {
    sflag('race', won ? 'won' : 'lost');
    skillXP('riding', won ? 90 : 60);
    clockAdvance(15);
    if (won) {
        sflag('mina', 'done'); rel('abdallah', 15); rel('workmen', 10, true); taskDone('mina');
        storyNote('The Rais\'s son (side quest)', 'Done. You beat Hagg Sayed on his own old grey mare, and Mina\'s debt is forgiven. The camp will talk about it for years.');
    } else storyNote('The Rais\'s son (side quest)', 'Hagg Sayed won. No rematch. Mina still owes him 1,500 EGP. Take the money to the Rais or try the darts tournament.' + (!sflag('hamid_fee') && sflag('hamid') !== 'fixed' ? ' Ask Hamid if he needs a hand at the rail line.' : ''));
}

// ============================================================
// SQ-01A-07 — DARTS NIGHT
// ============================================================
STORY_SCRIPTS.camp_darts = 'fun_dartboard';
scene('fun_dartboard', {
    speaker: 'System',
    text: () => sflag('darts_won')
        ? `The dartboard on the dormitory post. Your name is chalked on the plank now, above the Rais's 132. Somebody has drawn a crown on it.`
        : `A dartboard nailed to the dormitory post, and a plank with the camp record chalked on it: RAIS, 132. The Rais will tell you about it whether you ask or not.\n\nThe men run a tournament on Wednesday nights. It is Wednesday night.`,
    get choices() {
        const c = [];
        if (!sflag('darts_won')) c.push({ text: money() >= 200 ? 'Enter the tournament. (200 EGP stake: beat 132 to win)' : 'Enter the tournament. (you need 200 EGP)', onSelect: () => {
            if (money() < 200) return;
            storyPay(-200, 'Tournament stake');
            playMinigame('darts', { best: 132 }, r => { if (r.left) { Dlg.open('System', 'You walk away from the line. The stake stays in the pot.'); return; } clockAdvance(20); c1aDartsResult(r.score, true); });
        } });
        c.push({ text: 'Throw a few for fun.', onSelect: () => playMinigame('darts', { best: 132 }, r => { if (r.left) return; clockAdvance(10); c1aDartsResult(r.score, false); }) });
        c.push({ text: 'Leave it.' });
        return c;
    },
});
function c1aDartsResult(score, tourney) {
    if (tourney && score > 132) {
        sflag('darts_won', true);
        rel('abdallah', 5, true); rel('workmen', 10, true);
        storyPay(2000, 'Tournament winnings');
        storyNote('Darts night (side quest)', 'You beat the Rais\'s 132 with ' + score + '. The men call you "Abu Ramy" now, the father of throwing. Nobody will explain the joke.' + (sflag('mina') === 'open' ? '\n\nThe stable owner who holds Mina\'s debt bet against you. The Rais might want to hear about that.' : ''));
        Dlg.open('System', `${score}. The Rais's chalk number falls. From the fire, a roar, and 2,000 pounds in crumpled notes. They're calling you "Abu Ramy" now.`);
    } else Dlg.open('System', `You score ${score}.` + (tourney ? ` The tournament goes on without you. (Beat 132 to win.)` : score > 132 ? ` Better than the Rais. Nobody saw.` : ''));
}

// ============================================================
// SQ-01A-03 — SABER, THE TEA BOY
// ============================================================
STORY_SCRIPTS.c1a_saber = 'c1a_saber';
STORY_SCRIPTS.ow_tea = 'c1a_tea';
scene('c1a_saber', {
    speaker: 'Saber',
    text: () => {
        const q = sflag('saber');
        if (q === 'told') {
            if (sflag('lindqvist_papers') && !sflag('saber_cover')) return `"You found the papers?" Saber grins. "I told you the foam was worth it."`;
            if (sflag('saber_followup')) return sflag('saber_cover') === 'private'
                ? `"Evening, Doctor. The usual?" He pours you a glass with a spectacular head of foam. The two of you talk about football.`
                : `Saber slides a glass across the tray. "I'm thinking of keeping books myself. You wouldn't believe what the night shift owes me."`;
            if (sflag('lindqvist_papers')) return sflag('saber_cover') === 'ledger'
                ? sflag('ledger_seen') ? `He lowers his voice. "Did the book and the papers tell the same story?"`
                    : `"You found them?" He stops polishing a glass. "Check the dates against the payroll book on the office desk."`
                : `"Did anybody see you?" he whispers. For the first time tonight he looks his age.`;
            return `Saber sets a glass down hard. "The bin behind the desk. In the office by the dormitory." Then, much louder, "One sugar, Doctor?"`;
        }
        if (q === 'poured') return `Saber measures the foam against his thumbnail. He lets you wait an extra second before he nods.`;
        if (q === 'pour') return `"From up high, Doctor. High enough to get the foam. Then I'll tell you."`;
        return `A boy of thirteen in an orange football shirt tends the kettle. Forty men take their tea forty different ways. He hasn't written down a single order.\n\n"Tea, Doctor? Everybody drinks tea here. Even the Swiss."`;
    },
    get choices() {
        const c = [], q = sflag('saber');
        if (q === 'poured') return [{ text: '"Well? That was a proper glass."', nextScene: 'c1a_saber_told' }];
        if (!q) c.push({ text: '"You know everything that happens here, don\'t you?"', nextScene: 'c1a_saber_know' });
        if (q === 'pour') c.push({ text: 'Pour a glass.', onSelect: c1aPourTea });
        if (q === 'told' && sflag('lindqvist_papers') && !sflag('saber_followup')) {
            if (sflag('saber_cover') === 'private') c.push({ text: '"I found the papers. Your name stayed out of it."', nextScene: 'c1a_saber_dates' });
            if (sflag('saber_cover') === 'ledger' && sflag('ledger_seen')) c.push({ text: 'Compare the dates on the slips with the payroll ledger.', nextScene: 'c1a_saber_accounts' });
        }
        if (sflag('hamid_fee') === 'crew' && !sflag('crew_meal')) c.push({ text: 'Sit down for the supper Hamid ordered.', nextScene: 'c1a_crew_supper' });
        c.push({ text: '"Later, Saber."' });
        return c;
    },
});
scene('c1a_saber_know', {
    speaker: 'Saber',
    text: `"Everything. But I only tell people who can pour a proper glass of tea. The Rais's rule."\n\nAcross the fire the Rais raises an eyebrow. Saber turns his back on him.`,
    choices: [{ text: '"Fine. Show me the kettle."', onSelect: () => { sflag('saber', 'pour'); storyNote('Saber (side quest)', 'Saber has information to trade for a properly poured glass of tea. Pour from high up for foam.'); task('saber', 'Pour Saber a proper glass of tea at the kettle by the workers\' fire.'); } }],
});
function c1aSaberConfidence(cover) {
    if (sflag('saber') !== 'poured') return;
    const privateTip = cover === 'private';
    sflag('saber_cover', cover); sflag('saber', 'told');
    rel('saber', privateTip ? 10 : 4, true);
    storyNote('Saber (side quest)', 'The night after Miriam left, Lindqvist burned papers in the site office. The bottom of the bin was wet. Some pages survived.');
    storyNote('A word by the kettle', privateTip
        ? 'I promised to keep Saber out of this. Let him know when the papers are safe.'
        : 'Saber saw Lindqvist checking the payroll book. Read it on the office desk, then compare dates with the surviving slips back at the fire.');
    task('saber', 'Check the burn bin in the office by the dormitory.' + (privateTip ? '' : ' Read the payroll ledger there too.'));
}
scene('c1a_saber_told', {
    speaker: 'Saber',
    text: `"The night after Doctor Miriam left, Lindqvist ordered tea at two in the morning. I took it to the site office. He had the payroll book open and a fistful of papers on fire."\n\nSaber wipes a ring of tea off the tray. "He dropped them in the burn bin behind the desk. I'd just emptied the kettle in there. The ones at the bottom went out."\n\nHe glances at the men. "He thinks I was too stupid to notice."`,
    choices: [
        { text: '"You\'re not stupid at all. I\'ll keep your name out of it."', onSelect: () => c1aSaberConfidence('private') },
        { text: '"Help me check the payroll dates when I get back."', onSelect: () => c1aSaberConfidence('ledger') },
    ],
});
scene('c1a_saber_dates', {
    speaker: 'Saber',
    text: `He lets out a breath. "Good. Because I like this job."\n\nTwo dates land in your palm. "One for the road. And one for that dog. She likes the soft ones."`,
    choices: [{ text: '"Thank you, Saber."', onSelect: () => {
        if (sflag('saber_followup')) return;
        sflag('saber_followup', true); pocket('Dates', 2); rel('saber', 5, true);
        storyNote('A word by the kettle', 'I let Saber know the papers were safe. He gave me two dates, one for me and one for Bosta.');
    } }],
});
scene('c1a_saber_accounts', {
    speaker: 'Saber',
    text: `The last transfer on the scorched slips matches the last payment in the book. The day before Miriam left.\n\n"Put those dates together," Saber says, "and put the other one beside them. The night he burned the papers."\n\nHe turns the tray over. Three dates, already there in chalk.`,
    choices: [{ text: 'Copy the timeline. Wipe the tray clean.', onSelect: () => {
        if (sflag('saber_followup')) return;
        sflag('saber_followup', true); skillXP('investigation', 35, 'checking the transfers'); rel('saber', 5, true);
        storyNote('A word by the kettle', 'The last Vasse transfer reached the site the day before Miriam left. The following night, Lindqvist tried to burn the slips. Saber helped me check the dates.');
    } }],
});
scene('c1a_tea', {
    speaker: 'System',
    text: () => `A blackened kettle sits on the brazier beside a tray of little glasses and a bunch of fresh mint. The men lift the kettle high to get a good head of foam.`,
    choices: [{ text: 'Pour a glass.', onSelect: c1aPourTea }, { text: 'Leave it.' }],
});
function c1aPourTea() {
    playMinigame('tea', {}, r => {
        if (r.left) return;
        clockAdvance(5);
        if (r.kind !== 'over') drink(r.ok ? 18 : 10);                  // you drink what you poured
        if (!r.ok) return;                                             // (the minigame already said how it went)
        const extra = !hasItem('Mint Tea');
        if (extra) pocket('Mint Tea', 1, true);
        if (sflag('saber') === 'pour') { sflag('saber', 'poured'); Dlg.open('System', 'The tea lands with a hiss. A thick head of foam rises almost to the rim.\n\nAcross the fire, Saber beckons you over. You set aside a glass for the road.'); }
        else Dlg.open('System', extra ? 'You drink the first glass and save the second. The night guard might appreciate it.' : 'You finish your tea. You still have a full glass to spare.');
    });
}

// ============================================================
// SQ-01A-05 — SUPPLY LINE BLUES
// ============================================================
STORY_SCRIPTS.c1a_hamid = STORY_SCRIPTS.carts = 'c1a_hamid';
STORY_SCRIPTS.fl_crates = 'c1a_crates';
scene('c1a_hamid', {
    speaker: 'Uncle Hamid',
    text: () => {
        const q = sflag('hamid');
        if (q === 'fixed') {
            if (sflag('hamid_fee') === 'mina') return `Hamid waves a folded slip of paper at you. "Paid in full. Hagg Sayed signed it. The boy gets to keep his bike."`;
            if (sflag('hamid_fee') === 'crew') return sflag('crew_meal')
                ? `"Next time we feed forty men, remind me to count the tea boy. He eats for three."`
                : `"Go see Saber by the fire," Hamid shouts over the clatter. "He's saving you a plate."`;
            return `Uncle Hamid takes his cap off to you. The skips rattle by so loudly you can't hear a word he says.`;
        }
        if (q === 'open') return hasItem('Coupling pin')
            ? `He catches sight of the greasy newspaper. "You found one! Let me see."`
            : `"Try the sorted crates by the site office. Rusty old rail fittings. Miriam made me put a spare in there last spring."`;
        return `A man in a flat cap kneels between two rail skips. He holds up a broken pin.\n\n"Sheared clean through. This is how we haul the spoil away, Doctor. If the skips stop here, by breakfast the men will be digging the same sand twice."`;
    },
    get choices() {
        const q = sflag('hamid'), c = [];
        if (!q) c.push({ text: '"Where would a spare be?"', onSelect: () => {
            sflag('hamid', 'open');
            storyNote('Supply line (side quest)', 'The third skip broke its coupling pin. Miriam had Hamid put a spare in the sorted crates by the site office.');
            task('hamid', 'Find a spare coupling pin in the sorted crates by the site office.');
        }, nextScene: 'c1a_hamid' });
        if (q === 'open' && hasItem('Coupling pin')) c.push({ text: 'Hand him the coupling pin.', nextScene: 'c1a_hamid_fixed' });
        if (sflag('rais_record') === 'crew' && !sflag('hamid_photo')) c.push({ text: 'Show him the man with the wrench on the 1926 plate.', nextScene: 'c1a_hamid_photo' });
        if (hasItem("Hamid's multitool")) c.push({ text: 'Show him the multitool with HAMID scratched on it.', onSelect: () => { dropItem("Hamid's multitool"); rel('hamid', 5, true); storyPay(50, 'Hamid\'s thanks'); startDialogue('c1a_hamid_tool'); } });
        c.push({ text: q ? 'Later.' : '"Good luck with it."' });
        return c;
    },
});
// Consume the pin, settle the invoice and mark the line running together.
// Routing the fee to the stable counts as a debt payment, never a second prize.
function c1aRepairLine(fee) {
    if (sflag('hamid') !== 'open' || !hasItem('Coupling pin') || sflag('hamid_fee')) return;
    dropItem('Coupling pin'); sflag('hamid', 'fixed'); taskDone('hamid');
    if (fee === 'mina' && sflag('mina') !== 'open') fee = 'cash';
    sflag('hamid_fee', fee); rel('workmen', 10); rel('hamid', 10, true);
    storyPay(1500, 'Supply line fixed');
    let note = 'The skips are running. Hamid paid the 1,500 EGP repair fee.';
    if (fee === 'mina') {
        storyPay(-1500, "Mina's debt"); sflag('mina', 'done'); taskDone('mina'); rel('abdallah', 15);
        note += ' I sent the whole fee to Hagg Sayed for Mina.';
        storyNote("The Rais's son (side quest)", 'Hamid got a signed receipt. The repair fee cleared all 1,500 pounds of Mina\'s debt. The family in Quft will remember.');
        storyMessage('Rais Abdallah', 'Hamid sent me a picture of the receipt. Mina read it aloud twice. You have family in Quft now, Doctor.');
    } else if (fee === 'crew') {
        storyPay(-1500, 'Supper for the crew'); rel('workmen', 10);
        note += ' I spent it on supper for the crew. Saber is keeping a plate for me by the fire.';
        storyNotice('Saber has your supper by the fire.');
    }
    storyNote('Supply line (side quest)', note);
}
scene('c1a_hamid_fixed', {
    speaker: 'Uncle Hamid',
    text: `Four blows of his hammer. The first skip rolls, then the second. The third clanks over the joint and keeps going.\n\nHamid opens a steel cashbox. "Fifteen hundred pounds. That's the callout fee we saved. Before you ask, the railway pays for its own repairs. I can't touch the payroll."`,
    get choices() {
        const c = [];
        if (sflag('mina') === 'open') c.push({ text: 'Send the 1,500 EGP to Hagg Sayed to clear Mina\'s debt.', onSelect: () => c1aRepairLine('mina') });
        c.push({ text: 'Spend the 1,500 EGP on supper for the crew.', onSelect: () => c1aRepairLine('crew') });
        // Back selects the final answer. Preserve the original payment if the player skips past the offer.
        c.push({ text: 'Take the repair fee. (+1,500 EGP)', onSelect: () => c1aRepairLine('cash') });
        return c;
    },
});
scene('c1a_crew_supper', {
    speaker: 'Saber',
    text: () => `Saber digs a spoon into a foil tray of koshari. "I saved you the bottom bit. That's where all the onions are."` +
        (c1aHelped() ? `\n\nSomeone raises a glass of tea in your direction. All around the fire, the other glasses go up.` :
            `\n\nA man makes room for you on the bench. "Thank you for supper, Doctor. Now, about those wages..."`),
    choices: [
        { text: 'Eat together. (10 minutes, restores food and water)', onSelect: () => {
            if (sflag('crew_meal') || sflag('hamid_fee') !== 'crew') return;
            sflag('crew_meal', true); clockAdvance(10); eat(65); drink(35); rel('saber', 5, true);
            storyNote('Supply line (side quest)', 'The skips are running. I used the repair fee to feed the night shift. Saber made sure I got the crisp onions.');
        } },
        { text: '"Keep it warm a little longer."' },
    ],
});
scene('c1a_hamid_tool', {
    speaker: 'Uncle Hamid',
    text: `"My multitool!" Hamid snaps out the little blade. "Two years I’ve been borrowing the boy’s knife. Where was it?" You tell him. "In the sand. Of course." He presses fifty pounds into your hand.`,
    choices: [{ text: '"Keep it out of the sand."' }],
});
scene('c1a_crates', {
    speaker: 'System',
    text: () => sflag('hamid') === 'open' && !sflag('pin_found')
        ? `Crates sorted by someone who cared: brushes, trowels, rope, a crate of rusted rail fittings. Under the fittings, greased and wrapped in newspaper: a coupling pin.`
        : `Crates sorted by someone who cared: brushes by size, trowels by wear, labels in Miriam's square capitals. SMALL FINDS BAGS. PHOTO SCALES. DO NOT SELL. THIS MEANS YOU, SABER.`,
    get choices() {
        if (sflag('hamid') === 'open' && !sflag('pin_found')) return [{ text: 'Take the coupling pin.', onSelect: () => { sflag('pin_found', true); pocket('Coupling pin'); task('hamid', 'Take the coupling pin to Uncle Hamid at the supply line.'); } }];
        return [{ text: 'Leave them tidy.' }];
    },
});

// ============================================================
// SQ-01A-04 — THE TRUCK OF 1926 (the relics are dug with the detector)
// ============================================================
STORY_SCRIPTS.ow_wreck = 'c1a_wreck';
scene('c1a_wreck', {
    speaker: 'System',
    text: `Sand reaches the door handles of an old expedition truck. Most of the paint has blown away. In the shelter of a hinge a few stencilled letters survive. HARVARD–BOSTON EXPEDITION, 1926.`,
    get choices() {
        return [{ text: sflag('wreck_glovebox') ? 'Look in the glovebox again.' : 'Check the glovebox.', onSelect: () => {
            if (sflag('wreck_glovebox')) { startDialogue('c1a_wreck_empty'); return; }
            sflag('wreck_glovebox', true); storyPay(40, 'Coins in the glovebox');
            // Separate journal titles keep the diary readable as the detector logs each relic.
            storyNote('The expedition diary', 'In 1926 a surveyor saw a woman waiting with a lamp at the shaft. The men called her a Keeper.' +
                (sflag('oldwoman') ? ' The woman at the tomb carries a lamp like the one he drew. Ask her about it.' : ' There is a lamp burning by the saint\'s tomb south of camp.'));
            if (!sflag('relics_done') && (sflag('relics_1926') || 0) < 4) task('relics', 'Search around the 1926 truck with the detector for four expedition relics.');
            startDialogue('c1a_wreck_found');
        } }, { text: 'Leave it to the sand.' }];
    },
});
scene('c1a_wreck_found', {
    speaker: 'System',
    text: () => `A folded street map of Cairo. Forty pounds in modern coins. Under them, a biscuit tin with a surveyor's diary inside.\n\nThe last entry is dated 1926. Beside a sketch of a brass lamp, he wrote, "Saw the old woman again at the causeway tonight. She sat by the shaft as if waiting for somebody. The men call her one of the Keepers."` +
        (sflag('oldwoman') ? `\n\nYou know the little dent in the rim of that lamp. You saw it tonight at the tomb.` : '') +
        (!sflag('relics_done') ? `\n\nThe surveyor marked where the crew camped. Worth a sweep with the detector.` : ''),
    choices: [{ text: 'Close the diary.' }],
});
scene('c1a_wreck_empty', { speaker: 'System', text: `Only the map now. You leave it for the next archaeologist.`, choices: [{ text: 'Close the glovebox.' }] });
// all four relics: the Ministry logs them (the bible's reward), and the photo is for the Rais
function c1aRelicsDone() {
    if (sflag('relics_done')) return;
    sflag('relics_done', true); taskDone('relics');
    storyPay(600, 'Relics logged with the Ministry'); rep('ministry', 5, true); skillXP('excavation', 40);
    storyNote('The expedition register', 'All four finds logged with the Ministry. A Kodak camera, a trowel, a brass tag and a glass plate of the dig crew.' +
        (sflag('rais_photo') ? ' The boy in front is Abdallah Mahmoud Qufti.' : ' The boy in front has the Rais\'s face. Show him the plate.'));
    if (!sflag('rais_photo')) task('photo', 'Show the Rais the glass plate photograph from 1926.');
}
function c1aPlateRecord(record) {
    if (sflag('rais_photo') || !hasItem('Glass plate photograph')) return;
    sflag('rais_photo', true); sflag('rais_record', record); rel('abdallah', 12); taskDone('photo');
    const crew = record === 'crew';
    if (crew) { clockAdvance(10); rel('workmen', 5, true); }
    else { rep('ministry', 3, true); skillXP('photography', 15); }
    storyNote('The boy on the glass plate', 'Abdallah Mahmoud Qufti. The Rais\'s grandfather, photographed in 1926.' +
        (crew ? ' The crew identified six more faces. Ask Hamid about the man with the wrench.' :
            ' I sent the museum a copy with his name written out in full.'));
    if (crew) storyNotice('Show the plate to Uncle Hamid at the rail line.');
}
scene('c1a_rais_photo', {
    speaker: R,
    text: `He holds the plate up to the fire. One finger comes to rest on the boy in the front row.\n\n"My grandfather. He told me about those Americans. They paid in silver and he kept the first coin all his life."\n\nHe turns the plate over. "Forty men. They only wrote the date." He hands it back. "When it goes to the museum, put his name on it. Abdallah Mahmoud Qufti."`,
    choices: [
        { text: '"I will." Send the museum a labelled copy now.', onSelect: () => c1aPlateRecord('museum') },
        { text: '"Who else can we name?" Pass it round the fire. (10 minutes)', onSelect: () => c1aPlateRecord('crew') },
    ],
});
scene('c1a_hamid_photo', {
    speaker: 'Uncle Hamid',
    text: `"I know that wrench." Hamid ducks into the tool shed. When he returns, he's carrying it. The same broken jaw. The same extra hole in the handle.\n\n"My grandfather, Youssef. Everybody told me he worked here. I've never seen his face before."\n\nHe takes his cap off for a photograph beside the plate.`,
    choices: [{ text: 'Take his picture and send him a copy.', onSelect: () => {
        if (sflag('hamid_photo') || sflag('rais_record') !== 'crew') return;
        sflag('hamid_photo', true); rel('hamid', 10); skillXP('photography', 25);
        const photos = Story.s.photos || (Story.s.photos = []);
        photos.unshift({ what: 'Hamid and Youssef, a century apart', t: clockStr(), where: 'The supply line' });
        if (photos.length > 30) photos.pop();
        storyNote('A family tool', 'The man with the wrench was Youssef, Hamid\'s grandfather. I added his name to the museum record and sent Hamid both portraits.');
    } }],
});
// ============================================================
// SQ-01A-06 — MIRIAM'S SPARE PHONE: calling "A.S."
// ============================================================
scene('c1a_phone_found', {
    speaker: 'System',
    text: `You switch it on. One bar of signal, a battery two-thirds full, and one number in the contacts: "A.S."`,
    choices: [{ text: 'Call "A.S." now.', nextScene: 'c1a_call_amira' }, { text: 'Not yet. (You can call from Miriam\'s desk, in her tent.)' }],
});
STORY_SCRIPTS.tent_codex = () => hasItem("Miriam's spare phone") && !sflag('called_amira') && !sflag('c1_exit') ? 'c1a_desk_phone' : 'c1a_tent_desk';
scene('c1a_desk_phone', {
    speaker: 'System',
    text: `Miriam's desk. Her spare phone is warm in your pocket, the one number in it: "A.S."`,
    choices: [{ text: 'Call "A.S."', nextScene: 'c1a_call_amira' }, { text: 'Look at the desk.', nextScene: 'c1a_tent_desk' }, { text: 'Not yet.' }],
});
scene('c1a_call_amira', {
    speaker: 'Dr. Amira Sayed',
    text: `One ring.\n\n"Miriam? Oh, thank God. Where are you?"\n\nYou give her your name. For a moment the line is so quiet you check the signal.\n\n"Amira Sayed. Ministry of Antiquities. Miriam and I go back a long way." She draws a breath. "How did you get her emergency phone?"`,
    choices: [
        { text: 'Tell her everything you know.', onSelect: () => {
            sflag('called_amira', true); sflag('amira_brief', 'all');
            if (sflag('lindqvist_papers')) sflag('amira_papers', true);
            rel('amira', 12); rep('ministry', 5, true);
        }, nextScene: 'c1a_call_amira2' },
        { text: '"I found it. I thought you should know. That\'s all, for now."', onSelect: () => {
            sflag('called_amira', true); sflag('amira_brief', 'name'); rel('amira', 4, true);
        }, nextScene: 'c1a_call_amira2' },
    ],
});
scene('c1a_call_amira2', {
    speaker: 'Dr. Amira Sayed',
    text: () => (sflag('amira_brief') === 'name' ? `"All right. I wouldn't trust a stranger on the phone either."` :
        sflag('amira_papers') ? `"Read me that line about her cooperation again." You hear a pen scratching. "Keep those papers dry. And keep the originals."` :
        `She lets you finish. "Thank you. The last four days, all anybody's told me is she's on leave."`) +
        `\n\n"Keep this between us. Especially around Lindqvist." Her voice drops. "If you find what she hid, call me first. Before the police. Before anyone here at the Ministry. Promise me."`,
    choices: [{ text: '"I promise."', onSelect: () => storyNote('Dr. Amira Sayed', 'A.S. is Amira Sayed, Miriam\'s friend at the Ministry. ' +
        (sflag('amira_brief') === 'name' ? 'I gave her my name and kept the rest to myself.' : sflag('amira_papers') ? 'She copied the line from the burned email.' : 'I told her everything I knew.') +
        ' I promised to call her first if I found what Miriam hid.') }],
});
// ============================================================
// SQ-01A-10 — THE LAMP AT THE TOMB (the old woman is there at night)
// ============================================================
STORY_SCRIPTS.c1p_oldwoman = 'c1p_oldwoman';
STORY_SCRIPTS.c1p_maqam = 'c1p_maqam';
scene('c1p_oldwoman', {
    speaker: 'An Old Woman',
    text: () => {
        if (sflag('codex')) return `The old woman looks at your pack.\n\n"So. You have it." She turns the wick down. "Take it to the old man at the café, my child. He reads. He doesn't keep."`;
        if (sflag('oldwoman') || sflag('lamp_diary')) {
            if (sflag('lamp_diary') === 'ask') return `"Still trying to work out how old I am?" The corners of her mouth twitch.`;
            if (sflag('lamp_diary') === 'quiet') return `A small flame still burns in the niche. The old woman pats the mat beside her. You sit in silence a moment.`;
            return sflag('wreck_glovebox') ? `She trims the wick. There it is again, that little dent in the brass. The surveyor drew it in 1926.`
                : `She trims the wick. "Still here, my child? The night is long."`;
        }
        return `An old woman sits on a mat by the tomb door. In her lap is a brass lamp with a dent in the rim.` +
            (sflag('wreck_glovebox') ? ` You have seen that dent before, in the surveyor's drawing.` : '') +
            `\n\n"You're the new one at the dig." She tilts the lamp to see you better. "The last one went down into the ground and came up with plaster on her hands. Be careful what you bring up, my child. Some things are only sleeping."`;
    },
    get choices() {
        const c = [];
        if (sflag('codex')) return [{ text: 'Leave her with her lamp.' }];
        if (!hasItem('Painted tile: a lamp in a doorway')) c.push({ text: '"Do you know where Dr. Hale went?"', nextScene: 'c1p_oldwoman2' });
        // Either visit order works. The diary is an extra conversation, never a requirement for the tile.
        if (sflag('wreck_glovebox') && !sflag('lamp_diary')) {
            c.push({ text: '"Who held that lamp in 1926?"', nextScene: 'c1p_lamp_history' });
            c.push({ text: 'Keep the diary to yourself. Shield the flame from the wind.', nextScene: 'c1p_lamp_quiet' });
        }
        if (sflag('oldwoman')) c.push({ text: 'Leave her with her lamp.' });
        else c.push({ text: '"Good night, Hajja."', onSelect: () => { sflag('oldwoman', true); rep('keepers', 2, true); } });
        return c;
    },
});
function c1pLampChoice(path) {
    if (sflag('lamp_diary') || !sflag('wreck_glovebox')) return;
    sflag('lamp_diary', path);
    const ask = path === 'ask';
    if (ask) skillXP('investigation', 25, 'following the surveyor\'s trail');
    else { rep('keepers', 3, true); drink(25, 'Cool water'); }
    storyNote('A dent in the brass', ask
        ? 'She remembers the sound of the surveyor\'s pencil. His sketch shows a stone ring behind the brace at the shaft entrance and a dart hole in the timber. The owl is marked first.'
        : 'I kept the diary to myself. She showed me how to shelter a flame at the tomb. A lamp in a doorway means a place of rest.');
}
scene('c1p_lamp_history', {
    speaker: 'An Old Woman',
    text: () => `"That American! You could hear his pencil scratching halfway down the shaft."\n\nShe smiles at your expression. "Look at the ring he drew near the ladder. He put a one beside the owl. He got the second stone wrong."` +
        (sflag('petamun_seal') ? `\n\nShe touches the pocket where you put the bronze seal. "You did better."` :
            `\n\nShe taps a dark dot in the sketch. "See that hole in the brace? The dart missed his knee by an inch."`),
    choices: [{ text: 'Note the mark beside the owl.', onSelect: () => c1pLampChoice('ask') }],
});
scene('c1p_lamp_quiet', {
    speaker: 'An Old Woman',
    text: `The two of you cup your hands round the flame. She moves the lamp a finger's width into the lee of the doorpost. The flame stands straight.\n\n"This is how you tell a traveller they can rest here. Even if you don't speak the same language." She passes you a cup of cool water.`,
    choices: [{ text: 'Drink with her until the wind drops.', onSelect: () => c1pLampChoice('quiet') }],
});
scene('c1p_oldwoman2', {
    speaker: 'An Old Woman',
    text: `"Somewhere safe." For a moment she seems to weigh the word. "Safer than here."\n\nShe hands you a little tile. Someone has painted a lamp inside a doorway. "For your pocket. You'll see more of these. Where you see one, you may rest."`,
    choices: [{ text: 'Take the tile.', onSelect: () => {
        if (hasItem('Painted tile: a lamp in a doorway')) return;
        // A polite goodbye earns two points. Returning later grants only the balance.
        pocket('Painted tile: a lamp in a doorway'); rep('keepers', sflag('oldwoman') ? 3 : 5, true);
        sflag('oldwoman', true);
        storyNote('The old woman with the lamp', 'A woman at the tomb knew about the plaster on Miriam\'s hands. She said Miriam was safer where she was. The lamp painted on the tile means a place to rest.' +
            (sflag('wreck_glovebox') ? ' Her lamp matches the one in the 1926 diary.' : ''));
        if (sflag('wreck_glovebox') && !sflag('lamp_diary')) storyNotice('You could ask her about the 1926 diary.');
    } }],
});
scene('c1p_maqam', {
    speaker: 'System',
    text: `A village saint's tomb, a maqam: a whitewashed cube under a dome, a green door, rag flags on a pole snapping in the wind. Somebody holy is buried here, long enough ago that nobody agrees who. People still come: there are candle stubs by the door, and a lamp burning in the niche.`,
    choices: [
        { text: 'Light a candle stub from the lamp.', onSelect: () => { if (!sflag('maqam_candle')) { sflag('maqam_candle', true); rep('keepers', 3, true); } } },
        { text: 'Leave it in peace.' },
    ],
});

// ============================================================
// SQ-01A-11 — THE LOOTERS' PIT
// ============================================================
STORY_SCRIPTS.c1p_looterpit = 'c1p_looterpit';
scene('c1p_looterpit', {
    speaker: 'System',
    text: () => sflag('looterpit') === 'left' ? `A speck of blue still catches the light. You marked its position for the inspectors. Best to leave it undisturbed.` :
        sflag('looterpit') ? `The shovel is still here. The little hollow where the amulet lay is filling with sand.` : `A fresh hole at the edge of a tomb chapel, spoil thrown back carelessly, a broken shovel. Robbers, and recently. They went down a man's height and gave up.\n\nIn the spoil, something glints that they missed.`,
    get choices() {
        if (sflag('looterpit')) return [{ text: 'Leave it.' }];
        return [
            { text: 'Pick it out of the spoil.', onSelect: () => { sflag('looterpit', 'taken'); pocket('Faience amulet (Eye of Horus)'); skillXP('excavation', 20); storyNote("Looters' pit (side quest)", 'Someone has been digging into the workers\' cemetery at night. You found a faience Eye of Horus amulet they missed. (Report it, or not.)'); startDialogue('c1p_amulet'); } },
            { text: 'Mark the spot. Leave it for the Ministry to find.', onSelect: () => { sflag('looterpit', 'left'); rep('ministry', 3, true); storyNote("Looters' pit (side quest)", 'Fresh robbers\' digging in the workers\' cemetery. You left the amulet they missed where it was, for the Ministry\'s inspectors.'); } },
        ];
    },
});
scene('c1p_amulet', { speaker: 'System', text: `A tiny blue-green faience amulet, the wedjat, the Eye of Horus, no bigger than a fingernail, the glaze still bright after four thousand years. Hana would want to see it. So would the men who dug this hole.`, choices: [{ text: 'Keep it safe.' }] });
// Hana will log it for the Ministry, if you let her
scene('c1a_hana_amulet', {
    speaker: 'Hana',
    text: `She goes very still, then reaches for her loupe. "Where did you... the cemetery? Somebody's digging in the cemetery?" She turns the Eye under the lamp. "Twelfth dynasty glaze. Perfect." A breath. "I'll log it tonight and it goes to the inspectorate in the morning. Unless you have a reason it shouldn't."`,
    choices: [
        { text: '"Log it. It belongs in a museum."', onSelect: () => { dropItem('Faience amulet (Eye of Horus)'); sflag('amulet_logged', true); rep('ministry', 3, true); rel('hana', 5, true); storyNote("Looters' pit (side quest)", 'Done. Hana logged the faience Eye of Horus for the inspectorate, and reported the looters\' digging.'); } },
        { text: '"I\'ll hold on to it a while."', onSelect: () => {
            if (!sflag('amulet_held')) { sflag('amulet_held', true); rel('hana', -3, true); }
        } },
    ],
});

// ============================================================
// HANA'S FINDS TRAY (by her table)
// ============================================================
STORY_SCRIPTS.c1a_finds = 'c1a_finds';
scene('c1a_finds', {
    speaker: 'System',
    text: () => `Hana has bent a lamp low over her finds tray. Each piece rests on its own square of acid-free card.\n\n• A seated statuette in painted limestone, the length of your hand: an official on a block seat, hands on his knees, a black wig, a patient face. Old Kingdom: somebody who served a pyramid's owner, and wanted to be remembered sitting down.\n• A leather sandal, the thong still stitched, the sole worn thin at the heel.\n• A scrap of papyrus, curled like a dry leaf: a column of Demotic in faded black, bread and beer, and the names of the men who were owed it.` +
        (sflag('met_hana') ? `\n\n"The statuette came out of Trench B," Hana says without looking up. "Before Miriam backfilled it. She wouldn't let me put it in the store. She said the store wasn't safe any more."` : ''),
    choices: [{ text: 'Look closely, and put everything back exactly.', onSelect: () => {
        if (!sflag('finds_tray')) { sflag('finds_tray', true); skillXP('excavation', 20); }
        storyNote("Hana's finds", 'A seated Old Kingdom official, a worn sandal and a papyrus listing workers owed bread and beer.' +
            (sflag('met_hana') ? ' Hana says the statuette came from Trench B. Miriam told her the find store was no longer safe.' : ' Come back to the tray after meeting Hana.'));
    } }],
});

// ============================================================
// THE BEDOUIN SHELTER: dates for the road (and for Bosta)
// ============================================================
STORY_SCRIPTS.ow_shelter = 'c1a_shelter';
scene('c1a_shelter', {
    speaker: 'System',
    text: `Poles and goat-hair cloth, a ring of blackened stones, a water skin hung from the ridge-pole. Bedouin, gone for the season, or just gone for the night. A clay dish of dates sits covered on a flat stone, the way you leave food for a guest.`,
    get choices() {
        if (sflag('shelter_dates')) return [{ text: 'Leave everything as it is.' }];
        return [{ text: 'Take a handful of dates for the road.', onSelect: () => { sflag('shelter_dates', true); pocket('Dates', 3); rep('bedouin', 1, true); } }, { text: 'Leave everything as it is.' }];
    },
});
