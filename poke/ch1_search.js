// ============================================================
// THE CODEX OF GIZA — POKE STYLE: THE MIDNIGHT SEARCHERS (poke/ch1_search.js)
// While Lena and her two men go through Miriam's tent (lena_event 'searching')
// they carry torches, and the torches show as cones on the ground. Walk into
// one, or walk right up to one of them, and you've been seen: they turn on you
// and it's a confrontation. Reach the tent door without being seen and you
// get the quiet choices (listen, photograph, slip in the back).
//   Lena stands by the tent door, mostly facing in; every few seconds she
//   turns and looks out across the equipment table.
//   The two men walk up and down the tent's sides, stopping at each end to
//   look outwards. The equipment table in front of the tent is cover.
// ============================================================

const SEARCH_RANGE = 4.2 * TILE, SEARCH_HALF = 0.55, WINCH_SECONDS = 5;
// The search covers the canvas walls, guy ropes and the apron behind the
// finds table. The road east of the tent, Hana's yard and the mess are public.
const SEARCH_YARD = { west: 920, east: 1232, north: 744, south: 976 };
function inSearchYard(x, y, pad = 0) {
    const b = SEARCH_YARD;
    return x >= b.west - pad && x < b.east + pad && y >= b.north - pad && y < b.south + pad;
}
// One ray test for torchlight and sight. Obstacles and the edge of the
// search cut both at the same place, even when a pebble turns the torch.
function searchRay(e, ux, uy, range) {
    for (let t = 4; t <= range; t += 4) {
        const x = e.x + ux * t, y = e.y + uy * t;
        if (!inSearchYard(x, y) || World.blocked(Game.map, x - 2, y - 6, 4, 4)) return t - 4;
    }
    return range;
}
ITEM_INFO['Signed search log'] = { key: 1, desc: 'Your carbon copy of the Ministry register. Lena Brandt crossed out "Director consented" before she signed.' };
const SEARCHERS = {
    c1a_lena: { home: [35.4, 27.5] },          // just along from the door, so you can reach it without walking into her
    c1a_lenaman1: { route: [[29.5, 24.2], [29.5, 26.7]], out: Math.PI * 0.72 },
    c1a_lenaman2: { route: [[37.6, 24.2], [37.6, 28.2]], out: Math.PI * 0.28 },
};
const Search = {
    st: {}, sus: 0, seeing: false, t: 0,
    on() { return Game.map === Game.maps.ch1 && sflag('lena_event') === 'searching' && area() === AREAS.archaeologist; },
    near(pad = 0) { return this.on() && inSearchYard(Game.player.x, Game.player.y, pad); },
    ents() { const m = Game.maps.ch1; return Object.keys(SEARCHERS).map(id => m.people.find(e => e.id === id)).filter(e => e && !e.gone); },
    reset() { this.st = {}; this.sus = 0; this.seeing = false; this.t = 0; this.offered = false; },
    signal() {
        sflag('lena_hamid_cover', true);
        sflag('lena_hamid_left', WINCH_SECONDS);
        this.sus = 0; this.seeing = false;
        Sfx.tone(310, 0.14, 'triangle', 0.07);
        Sfx.tone(72, 0.6, 'sawtooth', 0.04);
    },
    frame(dt) {
        if (!this.on()) { if (this.t || this.sus || this.seeing) this.reset(); return; }
        if (Dlg.active || Game.state !== 'play') return;
        const p = Game.player, inside = inSearchYard(p.x, p.y);
        // Only in-world time spends the diversion. Keep its remaining duration across a save.
        const left = sflag('lena_hamid_left') || 0;
        const cover = left > 0;
        if (cover) {
            sflag('lena_hamid_left', Math.max(0, left - dt));
            if (Math.floor(left * 4) !== Math.floor((left - dt) * 4)) {
                Sfx.tone(93, 0.11, 'triangle', 0.065);
                Sfx.tone(Math.floor(left * 4) % 2 ? 405 : 535, 0.04, 'square', 0.013);
            }
        } else this.t += dt;
        const winch = cover && Game.map.people.find(e => e.id === 'c1a_hamid');
        let seen = false, close = false;
        for (const e of this.ents()) {
            const S = SEARCHERS[e.id], st = this.st[e.id] || (this.st[e.id] = { i: 0, dir: 1, pause: 0, face: Math.PI / 2, t: 0 });
            e.person.stepping = false;
            if (cover) {
                // The search party stops and lifts its lights towards the skip line.
                const [x, y] = S.home || S.route[0];
                e.x = st.x ?? x * TILE;
                e.y = st.y ?? y * TILE;
                st.face = winch ? Math.atan2(winch.y - e.y, winch.x - e.x) : Math.PI * 0.75;
                e.person.frame = 0;
            } else if (S.home) {
                // Six seconds working through the tent, three scanning the yard.
                e.x = S.home[0] * TILE; e.y = S.home[1] * TILE;
                const k = this.t % 9;
                st.face = k < 6 ? -Math.PI / 2 : Math.PI / 2 + Math.sin((k - 6) * 2.1) * 1.3;
                e.person.frame = 0;
            } else {
                if (st.x == null) { st.x = S.route[0][0] * TILE; st.y = S.route[0][1] * TILE; }
                if (st.pause > 0) { st.pause -= dt; st.t += dt; st.face = S.out + Math.sin(st.t * 1.4) * 0.8; e.person.frame = 0; }
                else {
                    const j = st.i + st.dir, [tx, ty] = S.route[j], dx = tx * TILE - st.x, dy = ty * TILE - st.y, d = Math.hypot(dx, dy), v = 22 * dt;
                    if (d <= v) { st.x = tx * TILE; st.y = ty * TILE; st.i = j; if (j === 0 || j === S.route.length - 1) st.dir = -st.dir; st.pause = 2.5; st.t = 0; }
                    else { st.x += dx / d * v; st.y += dy / d * v; st.face = Math.atan2(dy, dx); }
                    e.person.stepping = true;
                    e.person.anim = (e.person.anim || 0) + v / 13; e.person.frame = [1, 0, 2, 0][Math.floor(e.person.anim) % 4];
                }
                e.x = st.x; e.y = st.y;
            }
            const lure = !cover && GizaNight.lure(e);
            if (lure) st.face = Math.atan2(lure.y - e.y, lure.x - e.x);
            e.sortY = e.y; e.person.dir = Watch.dirOf(st.face);
            if (!inside) continue;
            const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy);
            if (d > SEARCH_RANGE) continue;
            const bump = d < 0.9 * TILE;
            if (!bump && (cover || Math.cos(Math.atan2(dy, dx) - st.face) < Math.cos(SEARCH_HALF))) continue;
            if (d && searchRay(e, dx / d, dy / d, d) < d) continue;
            if (bump) close = true;
            else seen = true;
        }
        this.seeing = seen;
        if (!inside) { this.sus = 0; this.offered = false; return; }
        this.sus = seen ? Math.min(1, this.sus + 1.6 * GizaNight.multiplier() * dt) : Math.max(0, this.sus - 0.5 * dt);
        if (!this.sus) this.offered = false;
        if (close || this.sus >= 1) this.spotted();
        else if (seen && !this.offered && sflag('hamid') === 'fixed' && !sflag('lena_hamid_cover')) {
            this.offered = true;
            startDialogue('c1a_lena_signal');
        }
    },
    spotted() { this.sus = 0; this.seeing = true; sflag('lena_spotted', true); sflag('night_spotted', (sflag('night_spotted')||0)+1); startDialogue('c1a_lena_seen'); },
    draw(g, cx, cy) {
        if (!this.on()) return;
        if (Dlg.active && Story.cur && Story.cur.startsWith('c1a_lena_') && !['c1a_lena_signal', 'c1a_lena_seen'].includes(Story.cur)) return;
        const p = Game.player, A = pa(g), left = sflag('lena_hamid_left') || 0;
        const reach = left ? 0.9 * TILE : SEARCH_RANGE;
        // The search overlay draws after the camera crops the world. Project
        // each light with its bearer, then draw the UI at native resolution.
        const [x0, y0] = GizaLens.project(0, 0), zoom = GizaLens.project(1, 0)[0] - x0;
        g.save();
        g.translate(x0, y0); g.scale(zoom, zoom);
        const b = SEARCH_YARD;
        g.beginPath();
        g.rect(b.west - cx, b.north - cy, b.east - b.west, b.south - b.north);
        g.clip();
        for (const e of this.ents()) {
            const st = this.st[e.id]; if (!st || Math.hypot(p.x - e.x, p.y - e.y) > 16 * TILE) continue;
            const a = st.face, hand = e.person.dir === DIR.left ? -6 : 6;
            const pts = [[Math.round(e.x - cx + hand), Math.round(e.y - 10 - cy)]], N = 32;
            for (let k = 0; k <= N; k++) {
                const angle = a - SEARCH_HALF + 2 * SEARCH_HALF * k / N;
                const ux = Math.cos(angle), uy = Math.sin(angle), t = searchRay(e, ux, uy, reach);
                pts.push([Math.round(e.x + ux * t - cx), Math.round(e.y - 4 + uy * t - cy)]);
            }
            const [x, y] = pts[0], beam = g.createRadialGradient(x, y, 0, x, y, reach);
            beam.addColorStop(0, '#fffae3ca');
            beam.addColorStop(0.38, this.seeing ? '#ff754689' : '#ffea885e');
            beam.addColorStop(1, this.seeing ? '#ff504045' : '#ffe0602e');
            A.poly(pts, beam);
            A.ell(x, y, 4, 4, '#ffdb7733').ell(x, y, 2, 2, '#9e783c').ell(x, y, 1, 1, '#fffbdf');
        }
        g.restore();
        const inside = inSearchYard(p.x, p.y);
        if (inside && this.sus > 0.02 && !Dlg.active) {
            const [x, y] = GizaLens.project(p.x - cx, p.y - cy - 48), bx = Math.round(x) - 10, by = Math.round(y);
            A.r(bx - 1, by - 1, 22, 5, '#1c1814'); A.r(bx, by, Math.round(20 * this.sus), 3, this.sus > 0.6 ? '#f04030' : '#f0c040');
            Txt.draw(g, '!', bx + 10, by - 13, { col: '#ffe060', shadow: '#1c1814', align: 'center' });
        }
        if (!Dlg.active && inSearchYard(p.x, p.y, 48)) {
            const x = Game.VW >> 1, small = Game.VW < 238;
            const title = small ? "Raid on Miriam's tent" : "Intruders are searching Miriam's tent";
            const hint = !inside ? (small ? 'Safe outside the yard.' : 'Safe here. Approach to investigate.') :
                left ? (small ? 'Winch   ' : 'Hamid distracts them   ') + left.toFixed(1) + ' s' :
                this.seeing ? (small ? 'Find cover!' : 'In their beam! Find cover.') :
                Math.hypot(p.x-1004,p.y-874)<48 ? (small?'Space   Peek':'Face loose seam   ·   Space to peek') :
                small ? 'V Sneak   F Pebble' : 'V  Sneak     F  Toss a pebble';
            const color = !inside || left ? '#8fffe4' : this.seeing ? '#ff9773' : '#ffe890';
            const w = (Math.max(Txt.width(title), Txt.width(hint)) >> 1) + 10;
            A.r(x - w, 2, 2 * w, 28, 'rgba(10,22,36,0.94)');
            A.r(x - w, 29, Math.round(2 * w * (left ? left / WINCH_SECONDS : 1)), 1, color);
            Txt.draw(g, title, x, 4, { col: color, align: 'center' });
            Txt.draw(g, hint, x, 16, { col: '#ffffff', align: 'center' });
        }
    },
};
scene('c1a_lena_signal', {
    speaker: 'System',
    text: `Light catches the toe of your boot.\n\nDown at the skip line, Hamid stands with one hand on the brake. He sees you. He points at the coupling pin you found him, then holds up five fingers.\n\nFive seconds of glorious racket. He'll only get away with it once.`,
    choices: [
        { text: 'Give Hamid the signal.', onSelect: () => Search.signal() },
        { text: 'Save it. Dodge the beam yourself.' },
    ],
});
// walking up to one of them is being seen
STORY_SCRIPTS.c1a_lena = STORY_SCRIPTS.c1a_lenaman1 = STORY_SCRIPTS.c1a_lenaman2 = () => Search.near() ? 'c1a_lena_seen' : null;
scene('c1a_lena_seen', {
    speaker: 'System',
    text: () => (Search.ents().some(e => Math.hypot(Game.player.x - e.x, Game.player.y - e.y) < 1.4 * TILE)
        ? `You walk right up to them. A torch comes round into your face, and stays there.`
        : `A torch beam swings across the sand, stops, and comes back to you.\n\n"Da," one of the men says quietly. There.`) +
        `\n\nAll three torches are on you now.`,
    choices: [
        { text: 'Squint into the light.', nextScene: 'c1a_lena_confront' },
        { text: 'Call for the Rais. You want witnesses.', when: c1aHelped, nextScene: 'c1a_lena_witnesses' },
    ],
});
scene('c1a_lena_witnesses', {
    speaker: 'Rais Abdallah',
    text: () => `Abdallah comes at a run, still pulling on his shoes. Six men come with him. Two take their tea out to the gate and sit down across the road.\n\n` +
        (sflag('payroll') === 'paid' ? `"You paid us out of your own pocket, Doctor."` :
         sflag('payroll') === 'confronted' ? `"You made Lindqvist find our wages, Doctor."` :
         `"You stood up for the man on relief, Doctor. He came and found me."`) +
        ` He puts a thick book in your hands. "Tonight we do the accounts."\n\nThe Ministry search register. He slips a sheet of carbon under the page.\n\n"Madam, you can sign for what you came for and what you took. Or we can all wait here for the inspector."`,
    choices: [{ text: 'Hold the page steady.', nextScene: 'c1a_lena_signature' }],
});
scene('c1a_lena_signature', {
    speaker: 'Lena Brandt',
    text: `"Lena Brandt. Security, Vasse Foundation." She writes in tidy capitals.\n\nONE LEATHER-BOUND BOOK SOUGHT. NOTHING REMOVED. DIRECTOR CONSENTED.\n\nYou put a finger on the last line. "I'm the director. I didn't."\n\nFor the first time she looks straight at you. "I know."\n\nShe draws one hard stroke through the words and signs. Abdallah whistles to the men at the gate.`,
    choices: [{ text: 'Peel off the carbon copy.', nextScene: 'c1a_lena_carbon' }],
});
scene('c1a_lena_carbon', {
    speaker: 'System',
    text: () => `Abdallah takes the register. On your copy you can still read every letter under the line.\n\n` +
        (sflag('met_hana') ? `Hana has come over from the finds table.` : `The conservator comes over from the finds table. "Hana," she says. "I was Miriam's student."`) +
        ` She tilts the paper to the lamp.\n\n"If she meant Miriam, why cross it out?"\n\nThe car door slams. Hana holds out a clean envelope.`,
    choices: [
        { text: 'Trust Hana with the copy.', onSelect: () => c1aSearchLog('hana') },
        { text: 'Keep it. You may need leverage.', onSelect: () => c1aSearchLog('kept') },
    ],
});
function c1aSearchLog(holder) {
    c1aMetHana();
    storyNotice('Signing that register will have consequences.');
    sflag('lena_witnesses', true); sflag('lena_log', holder);
    sflag('met_lena', true); sflag('vasse_named', true);
    rel('workmen', 5, true);
    if (holder === 'hana') rel('hana', 5, true);
    else pocket('Signed search log');
    storyNote('The midnight search', `Abdallah and the crew made Lena Brandt sign the Ministry register. Vasse Foundation. One leather-bound book sought. Nothing removed. She crossed out "Director consented" when you challenged her. Which director? ` +
        (holder === 'hana' ? 'Hana has the carbon copy.' : 'You kept the carbon copy.'));
    c1aLenaLeave(false);
}
(function () {
    const A = AREAS.archaeologist, _frame = A.frame, _sync = A.sync, _over = A.overlay;
    A.frame = function (dt) { _frame.call(this, dt); Search.frame(dt); };
    A.overlay = function (g, cx, cy) { if (_over) _over.call(this, g, cx, cy); Search.draw(g, cx, cy); };
    A.sync = function () { _sync.call(this); Search.reset(); };
})();
