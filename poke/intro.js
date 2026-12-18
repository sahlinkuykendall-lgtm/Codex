// ============================================================
// THE CODEX OF GIZA — POKE STYLE: THE OPENING (poke/intro.js)
// What a new player sees before they can move:
//   1. the story so far, in four illustrated scenes (from the story bible:
//      the flight from Alexandria in 391 AD, Petamun's seven Houses, the Codex
//      sealed at Giza, Miriam finding it, the black car)
//   2. who you are: one of the four backgrounds (poke/backgrounds.js)
//   3. your papers: male or female, how you look (the character creator),
//      your name (a DS-style letter grid; typing works too)
//   4. your background's own opening scene, then you arrive
// ESC skips the story scenes.
// ============================================================

// a sprite drawn big (whole-number scale, so the pixels stay square)
function bigSprite(g, c, x, y, k) { g.drawImage(c, 0, 0, c.width, c.height, Math.round(x), Math.round(y), c.width * k, c.height * k); }
function skyBands(g, cols, h, W) { const A = pa(g); for (let i = 0; i < cols.length; i++) { const y0 = Math.round(h * i / cols.length), y1 = Math.round(h * (i + 1) / cols.length); A.r(0, y0, W, y1 - y0, cols[i]); if (i < cols.length - 1) A.dith(0, y1 - 4, W, 4, cols[i + 1], i); } }

const SCENES = [
    {
        cap: 'ALEXANDRIA   ·   AD 391',
        text: 'On the night the Serapeum fell, four passengers left Alexandria in a hired boat. The boatman charged them for five.\n\nOne of the four was a librarian named Petamun. Under the benches, wrapped in linen, lay the first of the scrolls his friends had saved.',
    },
    {
        cap: 'THE NILE   ·   AD 391–395',
        text: 'For four years, families along the river hid the scrolls in seven places. Petamun called them Houses. Each held a clue to the next.\n\nHe wrote the route in a little leather book. Beside the titles, in much smaller letters, he kept a second column.',
    },
    {
        cap: 'GIZA   ·   LAST WEEK',
        text: 'Behind a patch of plaster at the bottom of the Osiris Shaft, Dr. Miriam Hale found a jar. Inside was Petamun’s book.\n\nShe photographed the first page twice. On the second photograph she had covered the right-hand column with her thumb.',
    },
    {
        cap: 'THE DIG   ·   FOUR NIGHTS AGO',
        text: 'A black car came up the road with its lights off. The night guard saw Miriam get in.\n\nBy morning the Ministry had an explanation. “Dr. Hale has left for family reasons.”\n\nHer family spent the morning calling the camp.',
    },
];

const Intro = {
    phase: 'story', i: 0, oi: 0, t: 0, bg: 0, egyptian: false, gender: 'm', choices: null, row: 0, name: '', kx: 0, ky: 0, confirmSel: 0, sheet: null, sheetKey: '',
    KEYS: ['ABCDEFGHIJ', 'KLMNOPQRST', 'UVWXYZ \'-.', 'abcdefghij', 'klmnopqrst', 'uvwxyz    '],
    start() {
        this.phase = 'story'; this.i = 0; this.t = 0; this.bg = 0; this.egyptian = false; this.name = ''; this.gender = 'm'; this.choices = Object.assign({}, CHOICES_M); this.row = 0; this.kx = 0; this.ky = 0;
        this.showScene();
    },
    showScene(review = false) {
        this.t = 0;
        Dlg.open('', SCENES[this.i].text, () => {
            if (this.i < SCENES.length - 1) Game.fadeTo(() => { this.i++; this.showScene(); });
            else Game.fadeTo(() => { this.phase = 'background'; this.t = 0; });
        });
        if (review) { Dlg.page = Dlg.pages.length - 1; Dlg.shown = Dlg.len(); }
    },
    look() { return lookFromChoices(this.choices, this.gender); },
    // your background's own scenes, one after another; then you arrive (or, for an opening not built yet, back to the choice)
    showOpening() {
        const B = BACKGROUNDS[this.bg], sc = B.scenes[this.oi];
        if (B.id === 'archaeologist') {
            this.phase = 'arrival'; this.t = 0; this.paused = false;
            return;
        }
        this.phase = 'opening'; this.t = 0;
        const text = sc.text.replace('{origin}', Game.player.egyptian ? 'Arabic is your own language, and you read it.' : 'Your Arabic is street Arabic, learned on the docks.');
        Dlg.open('', text, () => {
            if (this.oi < B.scenes.length - 1) Game.fadeTo(() => { this.oi++; this.showOpening(); });
            else if (B.ready) Game.fadeTo(() => Game.newGame());
            else Game.fadeTo(() => { this.phase = 'soon'; this.t = 0; Dlg.open('', 'To be continued.\n\nThe ' + B.place.split('  ·  ')[0] + ' opening is being built, and it comes next. For now the Archaeologist\'s story is the one you can play.', () => Game.fadeTo(() => { this.phase = 'background'; this.bg = 0; this.t = 0; })); });
        });
    },
    // the preview sheet, redrawn only when a choice changes
    preview() { const k = JSON.stringify(this.choices) + this.gender; if (k !== this.sheetKey) { this.sheetKey = k; this.sheet = personSheet(this.look()); } return this.sheet; },
    finish() {
        const B = BACKGROUNDS[this.bg];
        Object.assign(Game.player, { name: this.name.trim(), gender: this.gender, choices: Object.assign({}, this.choices), bg: B.id, egyptian: !!(B.origin && this.egyptian) });
        this.oi = 0; Game.fadeTo(() => this.showOpening());
    },
    // keys that the name screen takes for itself (so you can just type)
    key(e) {
        if (this.phase !== 'name') return false;
        if (e.key === 'Backspace') { this.name = this.name.slice(0, -1); Sfx.back(); return true; }
        if (e.key.length === 1 && /[A-Za-z '\-.]/.test(e.key) && e.key !== ' ') { if (this.name.length < 10) { this.name += e.key; Sfx.tick(); } this.ky = 6; this.kx = 1; return true; }
        return false;
    },
    update(dt, I) {
        if (this.phase === 'arrival') return GizaArrival.update(this, dt, I);
        this.t += dt;
        if (Dlg.active && this.phase === 'story') {
            if (I.back) {
                Dlg.active = false; Sfx.back();
                Game.fadeTo(() => { this.phase = 'background'; this.t = 0; });
                return;
            }
            if (I.left) {
                if (Dlg.page > 0) { Dlg.page--; Dlg.shown = Dlg.len(); Sfx.move(); }
                else if (this.i > 0) {
                    Sfx.move();
                    Game.fadeTo(() => { this.i--; this.showScene(true); });
                }
                return;
            }
            // A press while text is appearing only reveals the current page,
            // even on the frame in which its final character would appear.
            if (I.ok && Dlg.shown < Dlg.len()) { Dlg.shown = Dlg.len(); return; }
        }
        if (Dlg.active) { Dlg.update(dt, I); return; }
        if (this.phase === 'background') {
            const n = BACKGROUNDS.length, B = BACKGROUNDS[this.bg];
            if (I.up) { this.bg = (this.bg + n - 1) % n; this.t = 0; Sfx.move(); }
            if (I.down) { this.bg = (this.bg + 1) % n; this.t = 0; Sfx.move(); }
            if ((I.left || I.right) && B.origin) { this.egyptian = !this.egyptian; Sfx.tick(); }
            if (I.ok || I.enter) { Sfx.ok(); this.phase = 'gender'; }
            else if (I.back) { Sfx.back(); Game.fadeTo(() => { Game.state = 'title'; }); }
            return;
        }
        if (this.phase === 'gender') {
            if (I.left || I.right) { this.gender = this.gender === 'm' ? 'f' : 'm'; this.choices = Object.assign({}, this.gender === 'm' ? CHOICES_M : CHOICES_F); Sfx.move(); }
            if (I.ok) { Sfx.ok(); this.phase = 'creator'; this.row = 0; }
            if (I.back) { Sfx.back(); this.phase = 'background'; }
        } else if (this.phase === 'creator') {
            const n = CREATOR.length + 2;
            if (I.enter) { Sfx.ok(); this.phase = 'name'; this.kx = 0; this.ky = 0; return; }        // ENTER: done, from any row
            if (I.up) { this.row = (this.row + n - 1) % n; Sfx.move(); }
            if (I.down) { this.row = (this.row + 1) % n; Sfx.move(); }
            if (this.row < CREATOR.length) {
                const cat = CREATOR[this.row], m = cat.opts.length;
                if (I.left) { this.choices[cat.key] = (this.choices[cat.key] + m - 1) % m; Sfx.tick(); }
                if (I.right || I.ok) { this.choices[cat.key] = (this.choices[cat.key] + 1) % m; Sfx.tick(); }
            } else if (I.ok) { Sfx.ok(); if (this.row === CREATOR.length) this.choices = randomChoices(); else { this.phase = 'name'; this.kx = 0; this.ky = 0; } }
            if (I.back) { Sfx.back(); this.phase = 'gender'; }
        } else if (this.phase === 'name') {
            if (I.left) { this.kx = (this.kx + 9) % 10; Sfx.move(); } if (I.right) { this.kx = (this.kx + 1) % 10; Sfx.move(); }
            if (I.up) { this.ky = (this.ky + 6) % 7; Sfx.move(); } if (I.down) { this.ky = (this.ky + 1) % 7; Sfx.move(); }
            if (this.ky === 6) this.kx = this.kx < 5 ? 0 : 1;               // the bottom row is two buttons: DELETE, DONE
            if (I.enter && this.name.trim()) { Sfx.ok(); this.phase = 'confirm'; this.confirmSel = 0; return; }
            if (I.ok) {
                if (this.ky === 6) { if (this.kx === 0) { this.name = this.name.slice(0, -1); Sfx.back(); } else if (this.name.trim()) { Sfx.ok(); this.phase = 'confirm'; this.confirmSel = 0; } else Sfx.bump(); }
                else { const ch = this.KEYS[this.ky][this.kx]; if (this.name.length < 10 && !(ch === ' ' && !this.name)) { this.name += ch; Sfx.tick(); } }
            }
            if (I.back && !this.name) { this.phase = 'creator'; Sfx.back(); }
        } else if (this.phase === 'confirm') {
            if (I.up) { this.confirmSel = (this.confirmSel + 3) % 4; Sfx.move(); } if (I.down) { this.confirmSel = (this.confirmSel + 1) % 4; Sfx.move(); }
            if (I.ok) { Sfx.ok(); this.phase = ['finish', 'creator', 'name', 'background'][this.confirmSel]; if (this.phase === 'finish') { this.phase = 'confirm'; this.finish(); } }
        }
    },
    draw(g) {
        if (this.phase === 'arrival') return GizaArrival.draw(g, this);
        const W = Game.VW, H = Game.VH, A = pa(g);
        if (this.phase === 'story' || this.phase === 'background') {
            GizaTitle.intro(g, this);
            return;
        } else if (this.phase === 'opening' || this.phase === 'soon') {
            const B = BACKGROUNDS[this.bg], sc = this.phase === 'soon' ? { cap: B.name, place: true } : B.scenes[this.oi];
            if (sc.place) bgWide(g, B.id, this.t, W, H, this.phase === 'soon' ? null : this.preview()); else sc.draw(g, this.t, W, H);
            const cw = Txt.width(sc.cap) + 20; plaque(g, 8, 8, cw, 20); Txt.draw(g, sc.cap, 18, 12, { col: '#fff4d0', shadow: PAL.wood[3] });
        } else {
            // the permit desk: a dark blotter, and whichever page you're on
            A.r(0, 0, W, H, '#2c2238'); for (let y = 0; y < H; y += 4) for (let x = (y & 4) * 2; x < W; x += 16) A.px(x, y, '#3a2e4a');
            frieze(g, 0, 0, W); frieze(g, 0, H - 16, W, 3);
            if (this.phase === 'gender') this.drawGender(g, W, H);
            else if (this.phase === 'creator') this.drawCreator(g, W, H);
            else if (this.phase === 'name') this.drawName(g, W, H);
            else this.drawConfirm(g, W, H);
        }
        if (Dlg.active) Dlg.draw(g);
    },
    drawGender(g, W, H) {
        const A = pa(g), cx = W >> 1, cy = Math.round(H * 0.44);
        frame(g, cx - 130, cy - 96, 260, 192);
        Txt.draw(g, 'YOUR PAPERS ASK:', cx, cy - 86, { align: 'center', col: UI.gold });
        Txt.draw(g, 'MALE OR FEMALE?', cx, cy - 72, { align: 'center', col: UI.ink });
        ['m', 'f'].forEach((k, i) => {
            const x = cx + (i ? 18 : -114), on = this.gender === k;
            if (on) { A.r(x - 4, cy - 52, 104, 118, '#5890d8'); A.r(x - 2, cy - 50, 100, 114, '#d8ecff'); }
            const sh = this.sh || (this.sh = { m: personSheet(lookFromChoices(CHOICES_M, 'm')), f: personSheet(lookFromChoices(CHOICES_F, 'f')) });
            g.globalAlpha = on ? 1 : 0.4; bigSprite(g, sh[k].frames[0][on ? [1, 0, 2, 0][(this.t * 5 | 0) % 4] : 0], x, cy - 46, 3); g.globalAlpha = 1;
            Txt.draw(g, k === 'm' ? 'MALE' : 'FEMALE', x + 48, cy + 50, { align: 'center', col: on ? UI.ink : UI.dim });
        });
        Txt.draw(g, '◄ ► choose     SPACE: next     ESC: back', cx, cy + 76, { align: 'center', col: UI.dim });
    },
    drawCreator(g, W, H) {
        const A = pa(g), pw = 132, lw = Math.min(250, W - pw - 36), x0 = (W - pw - lw - 12) >> 1, y0 = Math.max(6, (H - 236) >> 1);
        // the photograph
        frame(g, x0, y0, pw, 170, { band: '#e0a030', hi: '#ffe090' });
        Txt.draw(g, 'PERMIT PHOTO', x0 + (pw >> 1), y0 + 8, { align: 'center', col: UI.gold });
        A.r(x0 + 12, y0 + 24, pw - 24, 118, '#b8d4f0'); A.dith(x0 + 12, y0 + 100, pw - 24, 42, '#ecd698', 0); A.r(x0 + 12, y0 + 116, pw - 24, 26, '#ecd698');
        const sheet = this.preview(), dir = [0, 2, 3, 1][(this.t / 1.6 | 0) % 4];
        A.ell(x0 + (pw >> 1), y0 + 131, 20, 5, 'rgba(40,28,16,0.3)');
        bigSprite(g, sheet.frames[dir][[1, 0, 2, 0][(this.t * 5 | 0) % 4]], x0 + (pw >> 1) - 48, y0 + 38, 3);
        Txt.draw(g, this.gender === 'm' ? 'Male' : 'Female', x0 + (pw >> 1), y0 + 150, { align: 'center', col: UI.dim });
        frame(g, x0, y0 + 174, pw, 62);
        ['▲▼ category', '◄► change', 'ENTER: done'].forEach((s, i) => Txt.draw(g, s, x0 + 12, y0 + 182 + i * 14, { col: UI.dim }));
        // the list
        const lx = x0 + pw + 12, rows = CREATOR.length + 2;
        frame(g, lx, y0, lw, 236);
        Txt.draw(g, 'HOW DO YOU LOOK?', lx + 12, y0 + 8, { col: UI.gold });
        for (let i = 0; i < rows; i++) {
            const y = y0 + 25 + i * 16, on = i === this.row;
            if (on) A.r(lx + 6, y - 3, lw - 12, 15, '#d8ecff');
            if (i < CREATOR.length) {
                const cat = CREATOR[i], v = cat.opts[this.choices[cat.key] % cat.opts.length];
                Txt.draw(g, cat.label, lx + 12, y, { col: on ? UI.ink : UI.dim });
                Txt.draw(g, (on ? '◄ ' : '') + v + (on ? ' ►' : ''), lx + lw - 12, y, { col: on ? '#3058a0' : UI.ink, align: 'right' });
                if (on) Txt.draw(g, (this.choices[cat.key] % cat.opts.length + 1) + '/' + cat.opts.length, lx + 96, y, { col: UI.dim });
                const sw = cat.key === 'skin' ? SKINS[this.choices.skin % SKINS.length] : cat.key === 'hairCol' ? HAIRS[this.choices.hairCol % HAIRS.length] : cat.key === 'topCol' || cat.key === 'botCol' ? CLOTH[CLOTH_LIST[this.choices[cat.key] % CLOTH_LIST.length][1]] : null;
                if (sw) { const wv = Txt.width((on ? '◄ ' : '') + v + (on ? ' ►' : '')); A.r(lx + lw - 27 - wv, y + 1, 10, 10, '#38404c'); A.r(lx + lw - 26 - wv, y + 2, 8, 8, sw[sw.length > 2 ? 1 : 0]); A.r(lx + lw - 26 - wv, y + 8, 8, 2, sw[sw.length - 1]); }
            } else {
                Txt.draw(g, i === CREATOR.length ? 'SURPRISE ME' : 'DONE', lx + (lw >> 1), y, { col: on ? (i === CREATOR.length ? '#8050b0' : '#388030') : UI.dim, align: 'center' });
                if (on) A.poly([[lx + (lw >> 1) - 50, y + 1], [lx + (lw >> 1) - 50, y + 9], [lx + (lw >> 1) - 45, y + 5]], '#d04838');
            }
        }
    },
    drawName(g, W, H) {
        const A = pa(g), cx = W >> 1, y0 = Math.max(6, (H - 222) >> 1);
        frame(g, cx - 130, y0, 260, 58, { band: '#e0a030', hi: '#ffe090' });
        bigSprite(g, this.preview().frames[0][[1, 0, 2, 0][(this.t * 5 | 0) % 4]], cx - 120, y0 + 8, 1);
        Txt.draw(g, 'YOUR NAME?', cx - 84, y0 + 9, { col: UI.gold });
        for (let i = 0; i < 10; i++) { const x = cx - 84 + i * 16; A.r(x, y0 + 40, 12, 2, i === this.name.length && (this.t * 2 | 0) % 2 ? '#d04838' : '#38404c'); if (this.name[i]) Txt.draw(g, this.name[i], x + 6, y0 + 26, { col: UI.ink, align: 'center' }); }
        frame(g, cx - 130, y0 + 62, 260, 160);
        this.KEYS.forEach((row, j) => [...row].forEach((ch, i) => {
            const x = cx - 108 + i * 23, y = y0 + 74 + j * 19, on = j === this.ky && i === this.kx;
            if (on) { A.r(x - 4, y - 3, 17, 16, '#5890d8'); A.r(x - 3, y - 2, 15, 14, '#d8ecff'); }
            Txt.draw(g, ch === ' ' ? '␣' : ch, x + 4, y, { col: on ? UI.ink : UI.dim, align: 'center' });
        }));
        ['DELETE', 'DONE'].forEach((s, i) => { const x = cx + (i ? 34 : -96), y = y0 + 196, on = this.ky === 6 && this.kx === i; if (on) { A.r(x - 6, y - 4, 72, 18, '#5890d8'); A.r(x - 5, y - 3, 70, 16, '#d8ecff'); } Txt.draw(g, s, x + 30, y, { col: on ? UI.ink : UI.dim, align: 'center' }); });
        Txt.draw(g, 'Arrows + SPACE, or just type. ENTER when done.', cx, y0 + 226 > H - 12 ? H - 12 : y0 + 226, { col: '#d8c8a0', align: 'center' });
    },
    drawConfirm(g, W, H) {
        const A = pa(g), w = Math.min(300, W - 40), h = 170, x = (W - w) >> 1, y = Math.max(8, (H - h - 84) >> 1), D = BACKGROUNDS[this.bg].doc;
        A.r(x + 4, y + 4, w, h, '#1e140e'); A.r(x, y, w, h, '#f4ecd4'); A.r(x, y, w, 3, '#fffaf0');
        A.r(x, y + 3, w, 2, D.col);
        A.r(x + 14, y + 12, 26, 26, '#f4ecd4'); BG_EMBLEM[BACKGROUNDS[this.bg].id](A, x + 17, y + 15);
        Txt.draw(g, D.org, x + 44, y + 12, { col: D.col });
        Txt.draw(g, D.kind, x + 44, y + 25, { col: '#30302c' });
        A.r(x + 12, y + 42, w - 24, 1, '#b8a880');
        A.r(x + 14, y + 50, 70, 84, '#38404c'); A.r(x + 16, y + 52, 66, 80, '#b8d4f0'); A.r(x + 16, y + 108, 66, 24, '#ecd698');
        bigSprite(g, this.preview().frames[0][0], x + 17, y + 58, 2);
        D.rows(this.name.trim()).forEach(([k, v], i) => { Txt.draw(g, k, x + 94, y + 54 + i * 19, { col: '#8a7c60' }); Txt.draw(g, v, x + 150, y + 54 + i * 19, { col: '#30302c' }); A.r(x + 150, y + 66 + i * 19, w - 164, 1, '#c8bc9c'); });
        const sx = x + w - 40, sy = y + h - 34; A.ell(sx, sy, 20, 20, '#c03828'); A.ell(sx, sy, 17, 17, '#f4ecd4'); A.ell(sx, sy, 14, 14, '#c03828'); A.ell(sx, sy, 12, 12, '#f4ecd4'); Txt.draw(g, D.seal, sx, sy - 6, { col: '#c03828', align: 'center' });
        const opts = ['THIS IS ME', 'CHANGE MY LOOK', 'CHANGE MY NAME', 'CHANGE BACKGROUND'];
        frame(g, (W - 170) >> 1, y + h + 8, 170, 14 + opts.length * 15);
        opts.forEach((s, i) => { const yy = y + h + 16 + i * 15, ox = (W - 170) >> 1; Txt.draw(g, s, ox + 24, yy, { col: i === this.confirmSel ? UI.ink : UI.dim }); if (i === this.confirmSel) A.poly([[ox + 12, yy + 2], [ox + 12, yy + 10], [ox + 17, yy + 6]], '#d04838'); });
    },
};
