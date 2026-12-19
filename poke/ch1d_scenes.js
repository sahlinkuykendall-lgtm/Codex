// ============================================================
// THE CODEX OF GIZA — POKE STYLE: CHAPTER 1-D, PORT SAID (poke/ch1d_scenes.js)
// The Journalist's opening (story/regions/ch01_opening_journalist.md). Who's
// here follows the bible (story/01_CHARACTERS.md §Ch1-D): Claire Fontaine
// (the editor, on the phone), Magdy Hanna (the stringer), Dieter Kern (the
// Foundation's logistics man, beat 3). Lena Brandt comes in the white van in
// beat 5. Everyone else is nameless: the hotel, the barber, the ferry, the port.
// This file: the area, the cast on the map, the story file on the phone, the
// ferry and the ships in the Canal, and beat 1: the morning train, Claire's
// call, Magdy on the platform, the hotel, Magdy's studio.
// ============================================================

// ---- the cast's looks (new people: nobody from the other openings) ----
Object.assign(LOOKS, {
    c1d_magdy: { skinCol: SKINS[5], top: CLOTH.khaki, topKind: 'vest', legs: CLOTH.indigo, botKind: 'trousers', head: 'cap', headCol: CLOTH.red, face: 'tache', tache: '#2a2424', acc: 'camera', wide: true, shoeKind: 'sneakers', shoe: '#c4c8d4' },
    c1d_porter: { skinCol: SKINS[7], robe: ['#5a6a8a', '#46546e', '#323e52'], head: 'skullcap', headCol: ['#f4f4f0', '#dcdcd4', '#b8b8b0'], face: 'stubble', shoeKind: 'sandals', shoe: '#5c3418' },
    c1d_barber: { skinCol: SKINS[4], top: ['#f8f8f4', '#e0e0d8', '#c0c0b8'], topKind: 'shirt', legs: ['#4a4038', '#38302a', '#28221e'], hairStyle: 'bald', hairCol: HAIRS[9], face: 'tache', tache: '#f0f0f0', shoe: '#1c1814' },
    c1d_fishseller: { skinCol: SKINS[6], robe: ['#2a4a3a', '#1e382c', '#14281e'], head: 'hijab', headCol: ['#c84838', '#a83428', '#80241c'], shoeKind: 'sandals', shoe: '#1c1814', wide: true },
    c1d_pilot: { skinCol: SKINS[3], top: ['#f4f4f0', '#dcdcd4', '#b8b8b0'], topKind: 'shirt', legs: ['#2a3a5a', '#1e2c48', '#141e34'], head: 'cap', headCol: ['#2a3a5a', '#1e2c48', '#141e34'], face: 'beard', beard: '#f0f0e8', shoe: '#1c1814' },
    c1d_shipboy: { skinCol: SKINS[5], top: ['#3a70c8', '#2a58a8', '#1c4080'], topKind: 'football', legs: CLOTH.linen, botKind: 'shorts', hairCol: HAIRS[0], kid: true, shoeKind: 'sneakers', shoe: '#ffffff', acc: 'binoculars' },
    c1d_simsim: { skinCol: SKINS[7], robe: ['#e8e0c8', '#c8c0a8', '#a8a088'], head: 'skullcap', headCol: ['#3a3e48', '#2a2e36', '#1c1e24'], face: 'beard', beard: '#a8a8ac', shoeKind: 'sandals', shoe: '#5c3418' },
    c1d_lhcare: { skinCol: SKINS[6], top: ['#5a7a9a', '#46607c', '#32465c'], topKind: 'jacket', legs: ['#5a5048', '#443c36', '#2e2824'], hairStyle: 'short', hairCol: HAIRS[8], face: 'glasses', shoe: '#1c1814' },
    c1d_gateguard: { skinCol: SKINS[5], top: ['#3a4a5a', '#2c3a48', '#1e2834'], topKind: 'shirt', legs: ['#3a4a5a', '#2c3a48', '#1e2834'], head: 'cap', headCol: ['#3a4a5a', '#2c3a48', '#1e2834'], face: 'tache', tache: '#2a2424', wide: true, shoe: '#1c1814' },
    c1d_ferryman: { skinCol: SKINS[7], top: ['#f08030', '#c86418', '#9a4a10'], topKind: 'vest', legs: CLOTH.indigo, botKind: 'rolled', hairStyle: 'curls', hairCol: HAIRS[0], face: 'stubble', shoeKind: 'barefoot', shoe: '' },
    c1d_teaseller: { skinCol: SKINS[6], robe: ['#8a5a3a', '#6c4428', '#4e301a'], head: 'turban', headCol: ['#f0f0e8', '#d8d8d0', '#b8b8b0'], face: 'tache', tache: '#2a2424', shoeKind: 'sandals', shoe: '#5c3418' },
    c1d_kioskman: { skinCol: SKINS[4], top: ['#58a848', '#3e8a30', '#2a6420'], topKind: 'football', legs: CLOTH.black, botKind: 'trousers', hairStyle: 'short', hairCol: HAIRS[0], face: 'stubble', shoeKind: 'sneakers', shoe: '#3a3e48' },
    c1d_tapwoman: { skinCol: SKINS[5], robe: ['#4a5a8a', '#3a486e', '#2a3652'], head: 'hijab', headCol: ['#e8e0c8', '#c8c0a8', '#a8a088'], shoeKind: 'babouche', shoe: '#1c1814', slim: true },
    c1d_cop: { skinCol: SKINS[5], top: ['#ffffff', '#ececec', '#cccccc'], topKind: 'shirt', legs: ['#ffffff', '#ececec', '#cccccc'], head: 'cap', headCol: ['#ffffff', '#ececec', '#cccccc'], face: 'tache', tache: '#2a2424', shoe: '#1c1814' },
    c1d_balconywoman: { skinCol: SKINS[2], robe: ['#3a3040', '#2a2230', '#1c1620'], hairStyle: 'bun', hairCol: HAIRS[9], face: 'glasses', shoeKind: 'babouche', shoe: '#1c1814', slim: true },
    c1d_pfwoman: { skinCol: SKINS[4], top: ['#f0a0b8', '#d880a0', '#b06080'], topKind: 'tunic', legs: CLOTH.grey, head: 'hijab', headCol: ['#f8e8f0', '#e8d0dc', '#c8b0bc'], shoeKind: 'sneakers', shoe: '#f4f4f0', slim: true },
    c1d_pfkid: { skinCol: SKINS[4], top: ['#f0c040', '#c89820', '#a07818'], topKind: 'tunic', legs: CLOTH.nile, botKind: 'shorts', hairStyle: 'pony', hairCol: HAIRS[2], kid: true, shoeKind: 'sandals', shoe: '#d04838', slim: true },
    c1d_lakefisher: { skinCol: SKINS[8], robe: ['#7a8a7a', '#5e6c5e', '#424e42'], head: 'turban', headCol: ['#e0d8c0', '#c0b8a0', '#a09880'], face: 'beard', beard: '#3a3030', shoeKind: 'barefoot', shoe: '' },
    c1d_priest: { skinCol: SKINS[3], robe: ['#3a3e48', '#2a2e36', '#1c1e24'], hairStyle: 'short', hairCol: HAIRS[8], face: 'beard', beard: '#a8a8ac', shoe: '#1c1814' },
    c1d_deskman: { skinCol: SKINS[4], top: ['#2a3a5a', '#1e2c48', '#141e34'], topKind: 'jacket', legs: CLOTH.black, hairStyle: 'short', hairCol: HAIRS[8], face: 'tache', tache: '#a8a8ac', shoe: '#1c1814' },
    c1d_cafeman: { skinCol: SKINS[6], top: ['#f4ecd8', '#dcd0b8', '#b8ac90'], topKind: 'vest', legs: ['#3a3e48', '#2a2e36', '#1c1e24'], hairStyle: 'curls', hairCol: HAIRS[8], face: 'tache', tache: '#2a2424', wide: true, shoe: '#1c1814' },
});
Object.assign(CAST, {
    c1d_magdy: 'c1d_magdy', c1d_porter: 'c1d_porter', c1d_barber: 'c1d_barber', c1d_fishseller: 'c1d_fishseller', c1d_pilot: 'c1d_pilot', c1d_shipboy: 'c1d_shipboy',
    c1d_simsim: 'c1d_simsim', c1d_lhcare: 'c1d_lhcare', c1d_gateguard: 'c1d_gateguard', c1d_ferryman: 'c1d_ferryman', c1d_teaseller: 'c1d_teaseller', c1d_kioskman: 'c1d_kioskman',
    c1d_tapwoman: 'c1d_tapwoman', c1d_cop: 'c1d_cop', c1d_balconywoman: 'c1d_balconywoman', c1d_pfwoman: 'c1d_pfwoman', c1d_pfkid: 'c1d_pfkid', c1d_lakefisher: 'c1d_lakefisher',
    c1d_priest: 'c1d_priest',
});
Object.assign(REL_NAMES, { magdy: 'Magdy Hanna', claire: 'Claire Fontaine' });
Object.assign(ITEM_INFO, {
    'Camera': { key: 1, desc: 'Your camera: a battered professional body, two lenses, a strap worn shiny. Of everyone in this story, only your photographs count as proof. (C takes a picture of whatever you\'re facing.)' },
    'Press card': { key: 1, desc: 'FOREIGN PRESS CENTRE, CAIRO: PRESS CARD. Your name, your face, looking tired, and an expiry date one week from now. It opens doors, and makes some people close them.' },
    'Notebook': { key: 1, desc: 'A reporter\'s notebook, spiral at the top, half full of shorthand only you can read. The other half is for Port Said.' },
});
SKILLS.french = 'French';
BG_SKILLS.journalist = { photography: 3, french: 2, investigation: 2, stealth: 1, haggling: 1, arabic: 1 };
SPR.c1d_fulcart = SPR.c1d_pfcart = (w, d, o) => SPR.c1b_fulcart(w, d, o);              // (the same sort of cart as Mit Rahina's and Marsa Tarfa's)

// ============================================================
// THE STORY FILE (Journalist only; the bible's running thread: evidence you
// photograph or find builds your exposé). A tab on the phone.
// ============================================================
function storyFile(id, title, text) {
    const F = Story.s.storyFile || (Story.s.storyFile = []);
    if (F.some(f => f.id === id)) return false;
    F.unshift({ id, title, text, t: clockStr() });
    Notice.show('Story file: ' + title + '. (P: phone → STORY)');
    return true;
}
(function () {
    const base = Phone.TABS;
    Object.defineProperty(Phone, 'TABS', { get: () => Game.player && Game.player.bg === 'journalist' ? base.concat(['STORY']) : base, configurable: true });
    const rows = Phone.rows;
    Phone.rows = function () {
        if (this.TABS[this.tab] !== 'STORY') return rows.call(this);
        const F = Story.s.storyFile || [];
        return [['THE STORY FILE  (' + F.length + ')', 'what you can prove, so far', 1]].concat(F.length ? F.map(f => [f.title, f.text]) : [['Nothing yet. Photograph it, or find it on paper.', '']]);
    };
})();

// ---- the area ----
AREAS.journalist = {
    name: 'PORT SAID', clock: 8 * 60 + 40, giza: false,
    layout: () => portSaidLayout(), objects: () => window.POKE_MAP_1D,
    newGame() {
        const p = Game.player;
        Game.bag = { 'Phone': 1, 'Camera': 1, 'Press card': 1, 'Notebook': 1, Canteen: 1 }; sflag('canteen', 3);
        Story.s.messages = [{ from: 'Claire', t: '08:31', unread: true, text: 'Arrived? Call me. And keep your receipts, I mean it this time. — C.' }];
        Story.s.ledger = [{ t: '08:40', a: money(), why: 'Expense account (Claire: "receipts!")' }];
        storyFile('miriam_email', 'Miriam\'s email', '"If I stop answering, follow the Vasse shipments. Port Said, container VSSU 417882. I\'m sorry. — M." Sent three days ago. She hasn\'t answered since.');
        p.dir = DIR.down;
        task('c1d_claire', 'Call Claire back. (P: phone → CONTACTS)');
        const record=Story.s;
        setTimeout(() => {
            if(Game.state==='play'&&Story.s===record&&!Dlg.active&&!sflag('c1d_claire')&&!sflag('c1d_magdy'))startDialogue('c1d_start');
        },700);
    },
    frame(dt) { c1dShips(dt); }, sync() { C1D.ship = null; }, clockPassed() { },
    door() { return false; },
    onEnter(room) { },
    watch() { return Story.s.clock < 24 * 60 ? ' Tuesday.' : ' Wednesday, very early.'; },
};
const C1D = { ship: null, shipN: 0 };

// ---- the ships in the Canal: one at a time, north or south, along the far side of the channel ----
function c1dShips(dt) {
    const m = Game.maps.ch1; if (!m || Game.map !== m) return;
    let s = C1D.ship;
    if (!s || s.gone) {
        const north = (C1D.shipN++ % 2) === 0, tank = C1D.shipN % 3 === 0, spr = SPR_L['container ship'](4 * TILE - 8, 14 * TILE, { tanker: tank });
        s = C1D.ship = World.addEnt(m, { x: 66 * TILE + 4, y: north ? 60 * TILE : -16 * TILE, w: 0, d: 0, spr, v: north ? -18 : 18, label: tank ? 'Tanker' : 'Container Ship', sortY: 0,
            say: ['System', tank ? 'A tanker going through the Canal, low in the water, a long red deck of pipes and valves, the crew small as ants by the rail. A ship goes through every few minutes, a fifth of the world\'s trade, past the end of a street of wooden balconies.' : 'A container ship going through the Canal, close enough to hit with a stone, stacked six high with containers, her bridge as tall as the houses. She goes by in silence, except for her engines, which you feel in the pavement.'] });
    }
    s.y += s.v * dt; s.sortY = s.y + 14 * TILE;
    if (s.y < -18 * TILE || s.y > 62 * TILE) { s.gone = true; World.removeEnt(m, s); }
}

// ============================================================
// BEAT 1: ARRIVE AND SET UP
// ============================================================
scene('c1d_start', {
    speaker: 'System',
    text: `Twenty to nine, Tuesday morning. The train from Cairo comes in under the canopy and stops, because there is nowhere further to go: past the buffers there is only Port Said, and then the sea.\n\nThe air smells of salt and diesel and frying. Somewhere a ship's horn goes, long and low, like a cow the size of a building.\n\nYour phone buzzes in your pocket. Claire. Of course it is.`,
    choices: [{ text: 'Answer it.', nextScene: 'c1d_claire1' }, { text: 'Let it ring. (Call her back later: P → CONTACTS.)', onSelect: () => { sflag('c1d_missed_call',true); Toast.show('P   Contacts to call Claire. Story holds your notes.', 6); } }],
});
scene('c1d_claire1', {
    speaker: 'Claire',
    text: () => `"You're there? Good. Listen to me." Claire Fontaine, your editor, from a desk in Paris covered in other people's stories. "One week. I've put twelve thousand pounds on the expense account, and I want receipts. Real ones, not napkins."\n\nA pause, and the click of her lighter. "This woman, Hale. You think she's in trouble?"`,
    choices: [
        { text: '"She said if she stopped answering, follow the shipments. She\'s stopped answering."', nextScene: 'c1d_claire2' },
        { text: '[French] "Claire, je pense qu\'elle a peur. Et elle n\'avait jamais peur."', onSelect: () => { sflag('c1d_fr_claire',true); skillXP('french', 10, 'Claire'); rel('claire', 3, true); }, nextScene: 'c1d_claire2' },
    ],
});
scene('c1d_claire2', {
    speaker: 'Claire',
    text: () => sflag('c1d_magdy')?'“Magdy says he found you. Good. He knows who handles the loans. Keep him in the picture, will you? Whatever you do, don’t put him in the paper.”':`"Then follow them." The lighter again. "I've got you a stringer: Magdy Hanna. Photographer, knows the port, knows everybody, speaks Arabic, which you don't. He's meeting you off the train. He'll be the one with the sign."\n\n"And darling: don't get arrested. Do get the story. In that order, if you can manage it."\n\nShe hangs up before you can answer. She always does.`,
    choices: [{ text: 'Put the phone away.', onSelect: () => c1dClaireDone() }],
});
function c1dClaireDone() {
    sflag('c1d_claire', true); taskDone('c1d_claire'); rel('claire', 5, true);
    storyNote('Claire Fontaine', 'Your editor in Paris. One week, twelve thousand on the expense account, and receipts. "Don\'t get arrested. Do get the story." Your stringer is Magdy Hanna; he\'s meeting the train.');
    if (!sflag('c1d_magdy')) task('c1d_magdy', 'Find Magdy Hanna on the platform. He\'ll be the one with the sign.');
    Toast.show('The camera: C takes a photo of whatever you face. Your photos are on the phone (P).', 6);
}
PHONE_CALLS.push({ name: 'Claire (Paris)', when: () => Game.player.bg === 'journalist' && !sflag('c1d_claire'), scene: 'c1d_claire1' });

// ---- Magdy, on the platform ----
STORY_SCRIPTS.c1d_magdy = 'c1d_magdy';
scene('c1d_magdy', {
    speaker: 'Magdy Hanna',
    text: () => `A round man in a photographer's vest with too many pockets, a red cap and a moustache like a scrubbing brush, holding up a sheet of cardboard on which somebody has written your name in marker, very nearly correctly.\n\nHe sees you looking at it and lowers it with dignity. "Is close," he says. "Welcome to Port Said, the most beautiful city in Egypt. Magdy Hanna. Photographer, fixer, translator, guide, and if you need a wedding, I do weddings."\n\nHe shakes your hand like a man pumping water. "Claire says you are the best. Claire says also you never pay for coffee."`,
    choices: [
        { text: '"Claire exaggerates. About the first part."', onSelect: () => { sflag('c1d_greeting','joke'); rel('magdy', 3, true); }, nextScene: 'c1d_magdy2' },
        { text: '"I\'ll pay for the coffee. What do you know about the port?"', onSelect: () => sflag('c1d_greeting','coffee'), nextScene: 'c1d_magdy2' },
    ],
});
scene('c1d_magdy2', {
    speaker: 'Magdy Hanna',
    text: `"The port?" Magdy laughs. "Everything. My father worked the port, my grandfather worked the port, my cousin works the port, nights, in the container terminal." He taps his nose. "Useful cousin."\n\nHe takes your bag before you can stop him. "First, the hotel, on the waterfront: you check in, you shower, you look at the ships. Then you come to my studio, the next street, Studio Magdy, you can't miss it, there's a man with a big fish in the window." He grins. "I'll have coffee. And I've asked some questions already, about your container."`,
    choices: [{ text: '"You\'ve been busy."', nextScene: 'c1d_magdy3' }],
});
scene('c1d_magdy3', {
    speaker: 'Magdy Hanna',
    text: `"In Port Said, everybody is busy and nobody works." He hands your bag to the porter, says something fast in Arabic, and a banknote changes hands. "He takes it to the hotel. You walk; it's a nice walk, and you need to see the city before you can understand it."\n\nHe points down the station road, east, towards the sea and the Canal. "Straight on, then the waterfront. The ships, you can't miss them either."`,
    choices: [{ text: '"See you at the studio."', onSelect: () => c1dMagdyDone() }],
});
function c1dMagdyDone() {
    if(sflag('c1d_magdy'))return;
    sflag('c1d_magdy', true); taskDone('c1d_magdy'); rel('magdy', 5, true);
    const m = Game.maps.ch1, e = m.ents.find(q => q.id === 'c1d_magdy'), st = m.ents.find(q => q.id === 'c1d_studio');
    if (e && st) { e.noLook = true; e.walkTo = [st.x + st.w * 0.7, st.y + st.d + 10]; e.ghost = true; }
    storyNote('Magdy Hanna', 'Claire\'s stringer: a photographer in a vest with too many pockets. Knows the port; his cousin works nights in the container terminal. "First the hotel, then my studio. I\'ve asked some questions already, about your container."');
    if (!sflag('c1d_studio')) task('c1d_studio', 'Magdy\'s studio, the street behind the hotel: coffee, and what he\'s found out.');
    if (!sflag('c1d_hotel')) task('c1d_hotel', 'Check in at the hotel on the waterfront.');
    Game.save();
}

// ---- the hotel: the desk, your room ----
STORY_SCRIPTS.c1d_deskman = 'c1d_desk';
scene('c1d_desk', {
    speaker: 'Desk Clerk',
    text: () => sflag('c1d_hotel')
        ? `The desk clerk looks up from his crossword. "Everything is satisfactory? The ships are not too loud? Some guests complain about the ships." He spreads his hands. "It is the Suez Canal. What can we do."`
        : `Behind a mahogany desk worn pale by a century of elbows, a desk clerk in a blue jacket with gold buttons, grey hair combed flat. ${sflag('c1d_magdy')?'Your bag is already beside him. The porter was quicker than you.':'He clears a space for your bag beside a silver bell.'}\n\n"Welcome, welcome. Your passport, please, and you are with the press?" He looks at your press card the way people look at a dog that might bite. "A journalist. We had a journalist in 1973. Very nice man. He drank."`,
    get choices() {
        if (sflag('c1d_hotel')) return [{ text: 'Breakfast. (included until ten)', onSelect: () => c1dBreakfast() }, { text: '"Everything\'s fine."' }];
        return [
            { text: 'Hand over your passport. "Just the room, thanks."', onSelect: () => c1dCheckIn(false) },
            { text: '[French] "Bonjour, monsieur. Une chambre qui donne sur le canal, si possible?"', onSelect: () => c1dCheckIn(true) },
        ];
    },
});
function c1dCheckIn(fr) {
    sflag('c1d_hotel', true); taskDone('c1d_hotel'); sflag('c1d_canalview', true);
    if (fr) { skillXP('french', 15, 'the hotel'); sflag('c1d_fr_desk', true); }
    pocket('Room key');
    storyNote('The hotel', fr ? 'The desk clerk was so pleased to be asked in French that he moved you to the fourth floor, "the best view in Port Said, the room where the Prince stayed in 1922, I think." Room 41.' : 'Room 41, fourth floor, on the canal side. The desk clerk had a journalist in 1973. He drank.');
    Game.save();
    startDialogue(fr ? 'c1d_desk_fr' : 'c1d_desk_key');
}
scene('c1d_desk_fr', { speaker: 'Desk Clerk', text: `His whole face changes. "Ah! Vous parlez français!" He reaches past the key on the counter for a different one, a heavier one with a brass tassel. "Then you must have forty-one. The fourth floor, the best view in Port Said. A prince stayed in it in 1922, I think, or a cotton merchant. Somebody important."\n\n"Breakfast is until ten, on the house. Bienvenue à Port-Saïd."`, choices: [{ text: '"Merci beaucoup."' }] });
scene('c1d_desk_key', { speaker: 'Desk Clerk', text: `He writes your name in a ledger with a fountain pen, slowly, then hands you a key on a brass tassel. "Forty-one, the fourth floor, on the canal side. The stairs are there; the lift is resting." He doesn't say from what.\n\n"Breakfast is until ten, on the house."`, choices: [{ text: '"Thank you."' }] });
function c1dBreakfast() {
    if (Story.s.clock >= 10 * 60) { Dlg.open('Desk Clerk', '"Breakfast is finished at ten, I am so sorry. The café next door, they do eggs all day. Tell them I sent you, they will charge you the same."'); return; }
    if (sflag('c1d_breakfast')) { Dlg.open('Desk Clerk', '"Again? You are a journalist. Of course." He waves you towards the dining room anyway. "There is still bread."'); eat(15, 'More bread and apricot jam'); return; }
    sflag('c1d_breakfast', true); eat(70, 'Hotel breakfast: eggs, white cheese, bread, apricot jam, a view of a tanker'); drink(30, 'Tea, and a glass of guava juice'); clockAdvance(20);
}
// going up and down the hotel stairs
function c1dStairs(key, from) {
    Sfx.door();
    Game.fadeTo(() => {
        const lobby = Game.map, room = Game.maps[key] || (Game.maps[key] = buildRoom(key, window.POKE_MAP, lobby.back));
        room.back = lobby.back; room.up = { key: lobby.key, at: from };
        Game.player.x = room.spawn[0]; Game.player.y = room.spawn[1] - 12; Game.player.dir = DIR.up;
        Game.enter(room); area().onEnter(key);
        const def = ROOMS[key]; if (def.enter && !sflag('in_' + key)) { sflag('in_' + key, true); Dlg.open(def.enter[0], def.enter[1]); }
    });
}
scene('c1d_stairs', {
    speaker: 'System',
    text: () => sflag('c1d_hotel') ? 'The stairs: marble worn into dips by a hundred and fifty years of feet, a brass rail, a window on every landing full of Canal.' : 'The stairs up to the rooms. "Your passport first, please," the desk clerk calls, without looking up.',
    get choices() { return sflag('c1d_hotel') ? [{ text: 'Up to room 41.', onSelect: () => { const e = Game.map.ents.find(q => q.label === 'The Stairs'); c1dStairs('INT_ROOM1D', [e.x + 20, e.y + e.d + 18]); } }, { text: 'Not now.' }] : [{ text: 'Go back to the desk.' }]; },
});

// ---- Magdy's studio ----
STORY_SCRIPTS.c1d_magdy_studio = 'c1d_magdy_studio';
scene('c1d_magdy_studio', {
    speaker: 'Magdy Hanna',
    text: () => sflag('c1d_hook') ? 'Magdy has a wedding album open on the bench. Your copy of the night list is tucked between two pictures of the groom.' : sflag('c1d_papers') ? '“Kern is at the waterfront café. I can see his car from the window. Give him a minute to order both coffees.”' : sflag('c1d_studio')
        ? `Magdy looks up from a wedding album he's retouching, a bride's face under his brush getting slowly younger. "The shipping agent. Third floor. Choose your face before you go up: buyer, clerk, or a courier with a parcel."`
        : `Magdy is behind his counter in a studio full of other people's best days: brides in frames, babies on cushions, a painted backdrop of a Swiss lake that has been in a thousand wedding photos. An old enlarger in the corner, a curtain to the darkroom, and a brass coffee pot on a gas ring, already bubbling.\n\n"Sit, sit." He pours two tiny cups of coffee, thick as mud. "So. Your container."`,
    get choices() {
        if (sflag('c1d_studio')) return [...PortSide.studio(), { text: 'Leave him to his bride.' }];
        return [{ text: 'Drink the coffee. "Tell me."', onSelect: () => drink(15, 'Magdy\'s coffee, thick and sweet, with cardamom'), nextScene: 'c1d_studio2' }];
    },
});
scene('c1d_studio2', {
    speaker: 'Magdy Hanna',
    text: `"VSSU: the four letters tell you the owner. V, S, S: the Vasse Foundation, from Switzerland. They ship museum pieces, loans, exhibitions." He lowers his voice, though the only other person in the room is a bride in a frame. "My cousin looked on the night list. It's in the terminal now. Stack row fourteen. Waiting for a ship."\n\n"The Foundation's shipping agent has an office in the old town: Maritime and General, third floor, the building with the brass plates. The papers will be there. The clerk is a nice boy." He smiles under the moustache. "Nice boys believe what they are told."`,
    choices: [{ text: '"So who do I tell him I am?"', nextScene: 'c1d_studio3' }],
});
scene('c1d_studio3', {
    speaker: 'Magdy Hanna',
    text: `Magdy counts on his fingers. "A buyer: you want to ship something, very valuable, very quiet, like the Swiss. A clerk from the port, come about the paperwork: you fill in their forms better than they do. Or a courier with a parcel, who waits at the desk while nobody looks at him." He shrugs. "With your French, the clerk believes anything. The press card... the press card, sometimes it opens a door, sometimes it closes the whole building."\n\nHe finishes his coffee. "And my day rate is five hundred, plus expenses. Claire said you would pay me at the end. Claire says lots of things."`,
    choices: [
        { text: '"Five hundred is fair. You\'ll get it at the end, I promise."', onSelect: () => { sflag('c1d_rate', 500); rel('magdy', 5, true); c1dStudioDone(); } },
        { text: '[Haggling] "Three hundred. You keep the resale rights after our story runs."', onSelect: () => { sflag('c1d_rate', 300); skillXP('haggling', 10, 'Magdy'); rel('magdy', -3, true); c1dStudioDone('haggled'); } },
    ],
});
function c1dStudioDone(h) {
    sflag('c1d_studio', true); taskDone('c1d_studio');
    storyFile('vssu', 'Container VSSU 417882', 'VSSU: the owner code is the Vasse Foundation\'s (Switzerland: museum loans, exhibitions). Magdy\'s cousin saw it on the terminal\'s night list: in the stacks, row fourteen, waiting for a ship.');
    storyNote('Magdy Hanna', (h ? 'He took three hundred a day, with a look, and the right to sell the photos once we go to press. ' : 'Five hundred a day, paid at the end. ') + 'The Foundation\'s shipping agent: Maritime & General, third floor, the building with the brass plates. Go in as a buyer, a port clerk, or a courier with a parcel.');
    task('c1d_agent', 'The shipping agent\'s office, third floor: get the container\'s papers. (Buyer, clerk, or delivery.)');
    Game.save();
    storyNotice(h ? '"Three hundred," Magdy says. "My mother would be ashamed of both of us."' : 'Next: the shipping agent\'s office.');
}

// ============================================================
// THE OTHERS (lines for now: their stories come in their beats and side quests)
// ============================================================
const LINES_1D = {
    c1d_porter: ['Porter', 'The station porter, a trolley with one squeaking wheel. He says something to you in Arabic, kindly, and when you don\'t understand, he says it again louder and slower, which is what everybody in the world does.'],
    c1d_barber: ['The Old Barber', 'An old barber in a white shirt, sitting on a chair outside his shop because there are no customers. "English? Français?" He brightens at either. "Fifty years I cut hair in this street. I cut the hair of sailors from every country in the world. Danish, Greek, Russian, American." He points his scissors at the sea. "You know there used to be a statue there? I will tell you about it one day. Come for a shave."'],
    c1d_fishseller: ['Fish Seller', '"Bouri! Mullet, from the lake! Crabs, still angry!" She weighs a heap of shrimp on a brass scale, and frowns at the scale, and weighs it again. "Something wrong with these scales," she mutters, in Arabic, and a boy beside her translates, delighted. "Every day, the scales lie."'],
    c1d_pilot: ['Old Man in a Captain\'s Cap', 'An old man on the bench, in a white shirt and a captain\'s cap with the badge of the Canal on it, watching the ships the way other men watch football. "Thirty-eight years I took them through. Every kind of ship." He nods at a tanker going by. "That one, she\'s riding too low. Somebody\'s been greedy with the cargo." He looks at your camera. "You are a journalist? I remember 1956. Everybody wants to forget 1956. Sit with me one day."'],
    c1d_shipboy: ['Boy with a Notebook', 'A boy with binoculars round his neck and a school notebook full of ship names in careful English capitals: EVER GIVEN, MAERSK SOMETHING, a tanker from Panama. "Fourteen today already," he says, without lowering the binoculars. "My record is fifty-one. The big ones are best. I want to photograph the five biggest, but my phone is rubbish."'],
    c1d_simsim: ['Musician', 'An old man with a simsimiyya across his knees: a lyre made of a wooden bowl and a frame, five strings, a sound like water running over stones. He plays three notes, stops, and holds up the broken sixth string like a dead worm. "Port Said music," he says in English. "Since the Canal. The diggers played it." He shrugs at the string.'],
    c1d_lhcare: ['Caretaker', 'A thin man in a blue jacket and glasses, sitting on a chair by the lighthouse door with a ring of keys on his finger. "It is closed. For years, closed. They built the new light on the shore." He looks up at the tower with real love. "The first in the world made of concrete, you know. Eighteen sixty-nine. Nobody comes to see it now."'],
    c1d_gateguard: ['Terminal Guard', 'A security guard in navy blue, outside the terminal gate, his hands behind his back. "No entry. Port personnel only." He looks at your camera. "And no photographs. Of anything. Not the cranes, not the ships, not me." He says it in English, which means he has said it to a lot of people with cameras.'],
    c1d_ferryman: ['Ferryman', 'A deckhand in an orange vest, barefoot on the ramp, coiling a rope. "Port Fouad? Free! Always free, since forever. Get on, get on, it goes in two minutes." He says "two minutes" the way people here say "God willing".'],
    c1d_cop: ['Traffic Policeman', 'A traffic policeman in summer whites, in the middle of the crossroads, conducting the cars with a whistle and enormous patience. He sees you, a foreigner with a camera, and waves you across the road personally, holding up a taxi with one white glove.'],
    c1d_balconywoman: ['Old Woman', 'A tiny old woman in black, her white hair in a bun, being helped down the step of her house by nobody. "Vous êtes français?" she asks, hopefully, in perfect French. "No? Ah. My grandmother was French. Nobody speaks French in this street any more." She sighs. "I have her letters, you know. I can\'t read them. My eyes."'],
    c1d_pfwoman: ['Woman with a Pram', '"Port Fouad is quiet," a young woman pushing a pram tells you, in careful English. "Port Said is loud. My husband likes Port Said. I like the baby to sleep." The baby is asleep.'],
    c1d_pfkid: ['Girl', 'A girl with a ponytail, balancing along the edge of the fountain. "Are you from a film?" she asks, seeing the camera. "My cousin was in a film. He was a man in a crowd." She considers you. "You could be a man in a crowd."'],
    c1d_lakefisher: ['Lake Fisherman', 'A fisherman at the edge of the reeds, mending a net strung between two canes. He speaks no English; he holds up a fish instead, a fat grey mullet, and grins, and says a price in Arabic, and when you don\'t understand, holds up five fingers. Then, after a moment\'s thought, four.'],
    c1d_priest: ['The Priest', 'A priest in a black cassock, watering the oleanders by the church door. "Bonjour. Good morning." His English has an Italian accent and his French has an Arabic one. "Mass is at seven. Everyone is welcome, even journalists." He smiles. "Especially journalists. You need it more."'],
    c1d_kioskman: ['Kiosk Man', null], c1d_tapwoman: ['Woman at the Tap', 'A woman filling plastic bottles at the tap. "It is good water," she says, in English, seeing you hesitate. "From the Canal they make it clean. Very modern." She drinks some to prove it.'],
};
for (const id in LINES_1D) { if (!LINES_1D[id][1]) continue; STORY_SCRIPTS[id] = id; const [who, text] = LINES_1D[id]; scene(id, { speaker: who, text, choices: [{ text: 'Move on.' }] }); }

// ============================================================
// THE FERRY (free, every few minutes, day and night)
// ============================================================
const PSF = { w: [59.5, 28.8], e: [71.4, 28.8] };
function c1dFerry(to) {
    Game.fadeTo(() => {
        const [tx, ty] = PSF[to], p = Game.player;
        p.x = tx * TILE; p.y = ty * TILE; p.dir = to === 'e' ? DIR.right : DIR.left;
        clockAdvance(10); if (Game.set.time === 5) Game.hour = storyHour();
        Toast.show(to === 'e' ? 'Port Fouad. The ferry ramp goes down with a bang.' : 'Back in Port Said.', 4);
    });
}
STORY_SCRIPTS.c1d_ferryw = STORY_SCRIPTS.c1d_ferryman = 'c1d_ferryw';
STORY_SCRIPTS.c1d_ferrye = 'c1d_ferrye';
scene('c1d_ferryw', {
    speaker: 'Ferryman',
    text: () => `The free ferry is in, its ramp down, cars rolling on, people with shopping, a boy with a crate of chickens. The deckhand in the orange vest waves you aboard. "Port Fouad! Free! Two minutes!"${Story.s.clock >= 24 * 60 || Story.s.clock < 6 * 60 ? `\n\n(It runs most of the night, too: fewer people, more fishermen.)` : ''}`,
    choices: [{ text: 'Cross to Port Fouad. (10 minutes)', onSelect: () => c1dFerry('e') }, { text: 'Not now.' }],
});
scene('c1d_ferrye', {
    speaker: 'System',
    text: 'The ferry landing on the Port Fouad side: a shelter on posts, a bench, a timetable nobody reads, because it\'s every few minutes. Across the water, Port Said\'s waterfront and the green domes.',
    choices: [{ text: 'Cross back to Port Said. (10 minutes)', onSelect: () => c1dFerry('w') }, { text: 'Not now.' }],
});

// ============================================================
// WATER AND FOOD (a tap, water jars where people work, food)
// ============================================================
const JARS_1D = {
    c1d_jars_sq: `Clay water jars in a wooden stand by the tap, a tin cup on a chain, a wet cloth over their mouths to keep them cool.`,
    c1d_jars_q: `Water jars on the waterfront for the ferry crowd and the fishermen, in the shade of a palm. Somebody has written on the stand in Arabic and English: FOR THE PASSER-BY.`,
    c1d_jars_fm: `Water jars by the fish market, sweating in the heat. The water is cold and tastes faintly of clay.`,
    c1d_pfjars: `Water jars by Port Fouad's square, in a little painted cabinet like a shrine. Somebody keeps them full every morning.`,
};
for (const id in JARS_1D) { STORY_SCRIPTS[id] = id; scene(id, { speaker: 'System', text: JARS_1D[id], choices: [{ text: 'Drink.', onSelect: () => { const r = refill(); drink(40, 'Cool water from the jar'); if (r) Notice.show(r.trim()); } }, { text: 'Move on.' }] }); }
STORY_SCRIPTS.c1d_tap = 'c1d_tap';
scene('c1d_tap', {
    speaker: 'System',
    text: `A public tap in a little stone fountain at the corner, a brass spout, a basin worn smooth. A plaque: GIVEN BY THE CANAL COMPANY, 1888.`,
    choices: [{ text: 'Drink, and splash your face.', onSelect: () => { const r = refill(); drink(70, 'Water from the tap'); if (r) Notice.show(r.trim()); } }, { text: 'Move on.' }],
});
const fed1D = (k, mins) => sflag(k) != null && Story.s.clock - sflag(k) < mins;
STORY_SCRIPTS.c1d_grill = 'c1d_grill';
scene('c1d_grill', {
    speaker: 'Fish Grill',
    text: () => fed1D('c1d_fish_at', 180) ? `"Again? Come back tonight. Tonight the crabs."` : `A grill at the end of the fish market, a man fanning the coals with a square of cardboard. Mullet split and salted, sardines in a wire rack, a pot of rice with onions. "You choose it, I grill it. Sixty, with bread and tahina and salad." Magdy is not here to haggle for you; he makes it sixty anyway.`,
    get choices() {
        const c = [];
        if (!fed1D('c1d_fish_at', 180) && money() >= 60) c.push({ text: 'Grilled mullet and rice. (60 EGP, 20 minutes)', onSelect: () => { storyPay(-60, 'Grilled fish, the fish market'); sflag('c1d_fish_at', Story.s.clock); eat(75, 'Grilled mullet, rice with onions, tahina'); drink(10); clockAdvance(20); } });
        c.push({ text: 'Move on.' });
        return c;
    },
});
STORY_SCRIPTS.c1d_fulcart = STORY_SCRIPTS.c1d_pfcart = 'c1d_ful';
scene('c1d_ful', {
    speaker: 'Ful Cart',
    text: () => fed1D('c1d_ful_at', 120) ? `"Another? You'll sleep all afternoon."` : `A ful cart: a copper pot of beans, a stack of bread, little dishes of pickles and chilli. The man stuffs a loaf with beans and oil and cumin without asking. "Ten. For a foreigner, ten. For an Egyptian, also ten. I am an honest man."`,
    get choices() { const c = []; if (!fed1D('c1d_ful_at', 120) && money() >= 10) c.push({ text: 'Buy a ful sandwich. (10 EGP)', onSelect: () => { storyPay(-10, 'Ful sandwich'); sflag('c1d_ful_at', Story.s.clock); eat(35, 'Ful in hot bread'); } }); c.push({ text: 'Move on.' }); return c; },
});
STORY_SCRIPTS.c1d_cafe = STORY_SCRIPTS.c1d_terrace = 'c1d_cafe';
scene('c1d_cafe', {
    speaker: 'Café Owner',
    text: () => `The waterfront café's owner, a big man in a waistcoat, pulls out a chair facing the Canal for you. "The best seats in the world. You watch the ships, the ships watch you." He snaps his fingers at a boy. "Tea? Coffee? Eggs with pastrami? We have menus in English." He hands you one. It is in English, mostly.`,
    get choices() {
        const c = [];
        if (!fed1D('c1d_cafe_at', 180) && money() >= 45) c.push({ text: 'Eggs with pastrami, bread, tea. (45 EGP, 20 minutes)', onSelect: () => { storyPay(-45, 'Breakfast, the waterfront café'); sflag('c1d_cafe_at', Story.s.clock); eat(60, 'Eggs fried with pastrami, hot bread'); drink(15); clockAdvance(20); } });
        if (money() >= 10) c.push({ text: 'A Turkish coffee. (10 EGP)', onSelect: () => { storyPay(-10, 'Coffee, the waterfront café'); drink(15, 'Turkish coffee, a ship going by'); } });
        c.push({ text: 'Move on.' });
        return c;
    },
});
STORY_SCRIPTS.c1d_kiosk = STORY_SCRIPTS.c1d_kioskman = 'c1d_kiosk';
scene('c1d_kiosk', {
    speaker: 'Kiosk Man',
    text: `The kiosk man is watching football on a phone propped against a jar of chewing gum. "Water, juice, crisps, cigarettes, phone cards, newspapers." He holds up an Arabic newspaper, then a French one from last week. "For you, this one. Is a bit old. The news is the same."`,
    get choices() {
        const c = [];
        if (money() >= 8) c.push({ text: 'A cold bottle of water. (8 EGP)', onSelect: () => { storyPay(-8, 'Water, the kiosk'); drink(35, 'Cold bottled water'); } });
        if (money() >= 10) c.push({ text: 'A packet of biscuits. (10 EGP)', onSelect: () => { storyPay(-10, 'Biscuits, the kiosk'); eat(15, 'Date biscuits'); } });
        c.push({ text: 'Move on.' });
        return c;
    },
});
STORY_SCRIPTS.c1d_teaseller = 'c1d_tea';
STORY_SCRIPTS.c1d_barbershop = 'c1d_barber';
STORY_SCRIPTS.c1d_gate = 'c1d_gateguard';
scene('c1d_tea', {
    speaker: 'Tea Seller',
    text: `A tea seller with a great brass urn on his back, glasses clinking in a holster on his belt, cups in a rack. He bends forward and pours a long stream of tea over his shoulder into a glass without spilling a drop, and holds it out. "Five."`,
    get choices() { const c = []; if (money() >= 5) c.push({ text: 'A glass of tea. (5 EGP)', onSelect: () => { storyPay(-5, 'Tea, the waterfront'); drink(25, 'Tea poured from over his shoulder'); } }); c.push({ text: 'Move on.' }); return c; },
});

// ============================================================
// THE ROOMS: the hotel lobby, your room, Magdy's studio (the rest come in step 11)
// ============================================================
const FURN1D = {
    deskTall(w) { const st = stage(w, 14, 22), { A } = st, x = st.x, y = st.y - 12; A.r(x, y, w, 6, '#8a5a32'); A.hl(x, y, w, '#b07a48'); A.r(x, y + 6, w, 22, '#6a4424'); for (let i = 6; i < w; i += 16) { A.r(x + i, y + 10, 10, 14, '#7a4e2c'); A.hl(x + i, y + 10, 10, '#8a5a32'); } A.r(x + 6, y - 6, 10, 6, '#f4f4f0'); A.r(x + w - 22, y - 8, 6, 8, '#c89020'); A.ell(x + w - 19, y - 9, 4, 2, '#f0c040'); A.r(x + (w >> 1), y - 3, 18, 3, '#3a2a1c'); return fit(st, { solid: [0, 2, w, 12] }); },   // the reception desk: a ledger, a bell
    keyboard() { const st = stage(30, 6, 36), { A } = st, x = st.x, y = st.y - 34; A.r(x, y, 30, 34, '#6a4424'); A.hl(x, y, 30, '#8a5a32'); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { A.r(x + 3 + i * 7, y + 4 + j * 10, 5, 8, '#4a2c14'); if ((i + j) % 3) { A.vl(x + 5 + i * 7, y + 6 + j * 10, 4, '#c89020'); A.r(x + 4 + i * 7, y + 10 + j * 10, 3, 1, '#f0c040'); } } return fit(st, { solid: [0, 0, 30, 6] }); },   // the pigeonholes and their keys
    sofa(c) { const st = stage(52, 18, 12), { A } = st, x = st.x, y = st.y - 10; A.r(x, y, 52, 12, c[2]); A.r(x, y + 12, 52, 12, c[1]); A.hl(x, y + 12, 52, c[0]); A.r(x - 1, y + 4, 6, 22, c[2]); A.r(x + 47, y + 4, 6, 22, c[2]); A.r(x + 6, y + 14, 19, 8, c[0]); A.r(x + 27, y + 14, 19, 8, c[0]); A.r(x + 2, y + 24, 3, 4, '#3a2a1c'); A.r(x + 47, y + 24, 3, 4, '#3a2a1c'); return fit(st, { solid: [0, 2, 52, 16] }); },
    stairs() { const st = stage(40, 20, 34), { A } = st, x = st.x, y = st.y - 32; for (let k = 0; k < 6; k++) { A.r(x + k * 2, y + 44 - k * 8, 40 - k * 4, 8, k % 2 ? '#e8e0d0' : '#f4ece0'); A.hl(x + k * 2, y + 44 - k * 8, 40 - k * 4, '#ffffff'); A.hl(x + k * 2, y + 51 - k * 8, 40 - k * 4, '#b8b0a0'); } A.line(x + 38, y + 50, x + 28, y + 2, '#c89020'); A.line(x + 39, y + 50, x + 29, y + 2, '#806010'); return fit(st, { solid: [0, 0, 40, 14] }); },
    bigWindow(A, x, y, w, h) { A.r(x - 3, y - 3, w + 6, h + 6, '#f4f4f0'); A.r(x, y, w, h, '#9ed2f4'); A.r(x, y + h - 14, w, 14, '#2c7290'); A.hl(x, y + h - 14, w, '#5aa6bc'); A.r(x + 10, y + h - 30, w - 30, 14, '#3a4450'); for (let i = 0; i < 5; i++) A.r(x + 14 + i * ((w - 40) / 5) | 0, y + h - 28, (w - 40) / 5 - 2 | 0, 8, CONT[i % CONT.length][1]); A.r(x + w - 34, y + h - 40, 12, 24, '#f4f4f0'); A.vl(x + (w >> 1), y, h, '#f4f4f0'); A.hl(x, y + (h >> 1) - 6, w, '#f4f4f0'); },   // a window full of Canal, a ship going by
    backdrop() { const st = stage(70, 8, 50), { A } = st, x = st.x, y = st.y - 48; A.r(x, y, 70, 56, '#9ed2f4'); A.poly([[x, y + 30], [x + 18, y + 10], [x + 30, y + 22], [x + 46, y + 6], [x + 70, y + 28], [x + 70, y + 40], [x, y + 40]], '#e8eef4'); A.poly([[x, y + 34], [x + 24, y + 20], [x + 50, y + 30], [x + 70, y + 24], [x + 70, y + 44], [x, y + 44]], '#5a8a5a'); A.r(x, y + 44, 70, 12, '#4a90c8'); A.hl(x, y + 44, 70, '#8ac8e8'); A.r(x - 2, y - 2, 74, 3, '#5a6068'); return fit(st, { solid: [0, 0, 70, 8] }); },   // a painted Swiss lake
    umbrella() { const st = stage(24, 10, 46), { A } = st, x = st.x, y = st.y - 44; A.line(x + 12, y + 16, x + 4, y + 54, '#3a3e48'); A.line(x + 12, y + 16, x + 20, y + 54, '#3a3e48'); A.vl(x + 12, y + 16, 38, '#3a3e48'); A.poly([[x, y + 14], [x + 12, y], [x + 24, y + 14]], '#f4f4f0'); A.hl(x, y + 14, 24, '#c8c8c0'); A.ell(x + 12, y + 14, 3, 2, '#fff4c0'); return fit(st, { solid: [2, 4, 20, 6], light: { x: 0, y: -40, r: 30, far: 50, c: '#fffaf0' } }); },
    enlarger() { const st = stage(22, 12, 38), { A } = st, x = st.x, y = st.y - 36; A.r(x, y + 34, 22, 14, '#3a3e48'); A.r(x + 9, y, 4, 36, '#86949e'); A.r(x + 3, y + 8, 16, 10, '#20242c'); A.r(x + 7, y + 18, 8, 6, '#3a3e48'); A.r(x + 2, y + 36, 18, 2, '#f4f4f0'); return fit(st, { solid: [0, 2, 22, 10] }); },
    coffee() { const st = stage(20, 10, 14), { A } = st, x = st.x, y = st.y - 12; A.r(x, y + 10, 20, 8, '#5a6068'); A.ell(x + 6, y + 10, 4, 2, '#4a90e0'); A.r(x + 4, y + 2, 6, 8, '#c89020'); A.vl(x + 4, y + 2, 8, '#ffe890'); A.line(x + 10, y + 4, x + 15, y + 2, '#806010'); A.r(x + 14, y + 12, 3, 3, '#ffffff'); return fit(st, { solid: [0, 4, 20, 6] }); },
};
ROOMS.INT_HOTEL1D = {
    name: 'THE HOTEL', tw: 13, th: 8, style: 'villa',
    enter: ['System', 'The lobby: black and white marble, a ceiling fan turning like it has all day, a mahogany desk, photographs of the waterfront in 1900 when the ladies had parasols, and through the tall windows, a ship going by so close it fills them.'],
    build({ map, A, put, wall, pw, ph, W }) {
        FURN1D.bigWindow(A, pw - 120, 8, 96, 40); wall(pw - 124, 104, null, { label: 'The Windows', say: ['System', 'Through the lobby windows, the Canal, and on it, sliding past at the height of the first floor, a ship, so close you can see a sailor on deck hanging up his washing. He sees you and waves.'] });
        WALLART.photos(A, 40, 14); wall(36, 60, null, { label: 'Old Photographs', say: ['System', 'Photographs of the waterfront a hundred years ago: ladies with parasols, men in white suits and pith helmets, the hotel itself with an awning over every window, and the statue of de Lesseps on its pedestal, hand out, welcoming the ships.'] });
        put(26, W + 4, FURN1D.keyboard(), null, { label: 'The Keys', say: ['System', 'Pigeonholes with the room keys, each on a heavy brass tassel so you can\'t walk off with it. Most of the keys are there. The hotel has seen better decades.'] });
        put(64, W + 26, FURN1D.deskTall(92), null, { label: 'The Desk', script: 'c1d_desk' });
        personAt(map, 110, W + 18, 'c1d_deskman', 'Desk Clerk', 'c1d_deskman', 0);
        put(pw - 64, W + 50, FURN1D.stairs(), null, { label: 'The Stairs', script: 'c1d_stairs' });
        put(30, ph - 82, FURN1D.sofa(['#c84838', '#a83428', '#80241c']), null, { label: 'Sofa', say: ['System', 'A red velvet sofa gone shiny at the arms. On it, yesterday\'s Al-Ahram and a French newspaper from last week, folded to the crossword, which the desk clerk has done in pen.'] });
        put(pw - 150, ph - 66, FURN.plant()); put(14, W + 44, FURN.fan());
        put((pw >> 1) - 50, W + 70, FURN.rug(100, 56, PAL.red));
    },
};
ROOMS.INT_ROOM1D = {
    name: 'ROOM 41', tw: 11, th: 7, style: 'planks',
    enter: ['System', 'Room 41: a high ceiling, a brass bed, a wardrobe that smells of mothballs and 1950, a desk, and a pair of tall shutters which you open, and there is the Canal, right there, a ship sliding by at the level of your eyes, the sailors on deck, Asia on the other side of the water.'],
    build({ map, A, put, wall, pw, ph, W }) {
        FURN1D.bigWindow(A, (pw >> 1) - 50, 8, 100, 40); wall((pw >> 1) - 54, 108, null, { label: 'The Window', say: ['System', 'The Canal, ten metres away. A container ship goes by stacked six high, her bridge level with your window, a man on the bridge drinking coffee who raises his cup to you. Beyond her, Port Fouad, and beyond that, technically, Asia.\n\nSomewhere south of here, in the stacks, a container with Miriam\'s name on it, in a way.'] });
        put(16, W + 4, FURN.bed(PAL.blue), null, { label: 'The Bed', say: ['System', 'A brass bed with a white cover, a little lumpy, a little grand. You could sleep for a week. You have a week. You won\'t.'] });
        put(pw - 70, W + 4, FURN.desk(52, false), null, { label: 'Your Laptop', script: 'c1d_laptop' });
        put(pw - 40, ph - 76, FURN.washstand(), null, { label: 'Washbasin', script: 'c1d_basin' });
        put(16, ph - 70, FURN.trunk(), null, { label: 'Your Bag', say: ['System', 'Your bag, carried up by the porter, who has also, somehow, unpacked your shirts. Spare batteries, the second lens, a charger, a paperback you\'ve been not reading for a year.'] });
        put((pw >> 1) - 40, W + 60, FURN.rug(80, 44, PAL.gold));
    },
};
scene('c1d_laptop', {
    speaker: 'System',
    text: `Your laptop, open on the desk. The email is still there at the top of the inbox, where you've read it forty times on the train.\n\n"If I stop answering, follow the Vasse shipments. Port Said, container VSSU 417882. I'm sorry. — M."\n\nI'm sorry. You still don't know what for.`,
    choices: [{ text: 'Close the laptop.' }],
});
scene('c1d_basin', { speaker: 'System', text: 'A marble washbasin with brass taps, HOT and COLD in French: CHAUD, FROID. Both give the same temperature.', choices: [{ text: 'Drink from the tap.', onSelect: () => { const r = refill(); drink(40, 'Tap water'); if (r) Notice.show(r.trim()); } }, { text: 'Leave it.' }] });
ROOMS.INT_STUDIO = {
    name: 'STUDIO MAGDY', tw: 11, th: 7, style: 'concrete',
    enter: ['System', 'Studio Magdy: a counter, walls of frames, a painted backdrop of a Swiss lake, two umbrella lights, the sour smell of the darkroom behind a curtain, and the much better smell of coffee.'],
    build({ map, A, put, wall, pw, ph, W }) {
        WALLART.photos(A, 30, 12); WALLART.photos(A, pw - 90, 12);
        wall(26, 60, null, { label: 'Frames', say: ['System', 'Port Said\'s best days, in frames: a wedding on the waterfront, a baby in a sailor suit, a football team holding a cup, a fisherman with a fish nearly as big as he is, a graduation, and in the corner, in black and white, a young man in a photographer\'s vest exactly like Magdy\'s, standing in a wrecked street, 1956 written on it in pencil.'] });
        wall(pw - 94, 60, null, { label: 'Frames', say: ['System', 'More frames: brides, brides, brides. Magdy says Port Said marries more than any city in Egypt, because the ships make people romantic. Magdy says a lot of things.'] });
        put(40, W + 4, FURN1D.backdrop(), null, { label: 'The Backdrop', say: ['System', 'A painted backdrop of a Swiss lake: mountains, snow, a meadow, very blue water. Half the couples in Port Said have been married in front of Switzerland. It\'s an irony you can\'t share with Magdy yet.'] });
        put(20, W + 40, FURN1D.umbrella()); put(116, W + 40, FURN1D.umbrella());
        put(pw - 70, W + 6, FURN1D.enlarger(), null, { label: 'Enlarger', say: ['System', 'An old enlarger for printing from film, polished and loved. "Digital is quick," Magdy says. "Film is true."'] });
        put(pw - 40, W + 6, FURN1D.coffee(), null, { label: 'Coffee', say: ['System', 'A brass coffee pot on a gas ring, and two tiny cups.'] });
        put((pw >> 1) - 10, W + 52, FURN.desk(64, false), 'c1d_magdy_counter', { label: 'Magdy Hanna', say: ['System', 'Magdy\'s counter: a wedding album open at a bride he\'s retouching, a magnifying glass, an ashtray full of pencil shavings, a rubber stamp: STUDIO MAGDY, PORT SAID, PHOTOS FOR ALL OCCASIONS.'] });
        personAt(map, (pw >> 1) + 22, W + 46, 'c1d_magdy_studio', 'Magdy Hanna', 'c1d_magdy', 0);
        put(pw - 44, ph - 66, FURN.plant());
    },
};

AREAS.journalist.auditSeeds = () => [[PSF.e[0] * TILE, PSF.e[1] * TILE], [41 * TILE + 16, 41 * TILE + 16]];   // (for the audit: Port Fouad by the ferry; the terminal, which beat 4 gets you into)

// ---- where the compass points ----
TASK_TARGETS.c1d_claire = () => null;
TASK_TARGETS.c1d_magdy = () => 'c1d_magdy';
TASK_TARGETS.c1d_hotel = () => ({ room: 'INT_HOTEL1D', id: 'c1d_deskman', out: 'c1d_hotel' });
TASK_TARGETS.c1d_studio = () => ({ room: 'INT_STUDIO', id: 'c1d_magdy_studio', out: 'c1d_studio' });
TASK_TARGETS.c1d_agent = () => 'c1d_agent';
NEEDS_WHERE.journalist = 'Water: the public tap by the kiosk, the water jars by the tap, on the waterfront, at the fish market and in Port Fouad, the basin in your room, and your canteen (in the bag, three swigs; it refills at any of them). Food: breakfast at the hotel until ten, the waterfront café, the fish grill, the ful carts, the kiosk, and the tea seller on the waterfront.';
