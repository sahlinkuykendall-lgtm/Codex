// Giza interiors. All scenery is baked into an individual room's canvases.
// The only per-frame work is the reflection on the water below the shaft.
const GizaRooms = (() => {
    const painted = new WeakSet();
    const ink = '#292034', gold = '#f4bf72', ivory = '#ffe6ab', teal = '#286070';
    const { WALL, EDGE } = ROOM;

    function lozenge(A, x, y, w, h, col) {
        for (let j = -h; j <= h; ++j) {
            const r = Math.round(w * (1 - Math.abs(j) / h));
            A.hl(x - r, y + j, r * 2 + 1, col);
        }
    }

    // Kilim with a stepped central medallion, little stars and tied fringe.
    function kilim(A, w, h, blue) {
        const field = blue ? '#23476a' : '#963d3a', band = blue ? '#277981' : '#c65c3b';
        const edge = blue ? '#1d304e' : '#562a40', accent = blue ? '#c46248' : teal;
        const cx = w >> 1, cy = h >> 1;
        A.g.clearRect(0, 0, w, h);
        for (let y = 2; y < h - 1; y += 3)
            for (const x of [0, w - 4]) A.hl(x, y + 1, 4, '#ac774f').hl(x, y, 4, ivory);
        for (const [b, col] of [[0, edge], [1, gold], [2, edge], [7, band], [8, gold], [9, field]]) {
            A.r(3 + b, b, w - 6 - b * 2, h - b * 2, col);
        }
        for (let x = cx % 10 + 10; x < w - 8; x += 10) for (const y of [4, h - 5]) {
            lozenge(A, x, y, 3, 2, band);
            A.hl(x - 1, y, 3, ivory).px(x + 5, y, gold);
        }
        for (let y = cy % 8 + 8; y < h - 6; y += 8) for (const x of [7, w - 8]) {
            lozenge(A, x, y, 2, 2, gold);
            A.px(x, y, band);
        }
        for (const sign of [-1, 1]) {
            for (let i = 0; i < 6; i++) {
                const n = (6 - i) * 3;
                A.r(cx + sign * (cx - 15 - i * 3) - 1, 10, 3, n >> 1, band)
                    .r(cx + sign * (cx - 15 - i * 3) - 1, h - 10 - (n >> 1), 3, n >> 1, band);
            }
            for (const side of [-1, 1]) {
                const x = cx + sign * Math.round(w * .215), y = cy + side * Math.round(h * .21);
                lozenge(A, x, y, 5, 3, edge);
                A.hl(x - 3, y, 7, gold).vl(x, y - 3, 7, gold).px(x, y, ivory);
            }
        }
        for (const i of [-1, 0, 1]) {
            const x = cx + i * Math.round(w * .27), r = i ? 10 : 20, s = i ? 7 : Math.min(17, cy - 11);
            for (const [b, col] of [[0, edge], [2, gold], [3, i ? band : accent], [6, edge]]) {
                lozenge(A, x, cy, r - b, s - b, col);
            }
            if (!i) {
                lozenge(A, x, cy, 11, 4, gold);
                lozenge(A, x, cy, 5, 8, gold);
                lozenge(A, x, cy, 6, 4, band);
            }
            lozenge(A, x, cy, 3, 2, ivory);
        }
        for (let y = 3; y < h; y += 4) A.hl(4, y, w - 8, '#32183919');
    }

    function lantern(A, x, y) {
        A.vl(x, 2, y, ink).r(x - 3, y - 2, 7, 2, ink).r(x - 5, y, 11, 13, ink);
        A.r(x - 4, y + 1, 9, 10, '#ca6335').r(x - 3, y + 1, 7, 9, gold)
            .r(x - 2, y + 2, 5, 7, '#fffbd6').hl(x - 3, y - 1, 6, gold)
            .hl(x - 4, y + 11, 9, gold).r(x - 2, y + 13, 5, 2, ink);
    }

    function photos(A, x, y, sweden) {
        A.r(x - 4, y - 2, 49, 31, '#43264055').r(x - 5, y - 3, 49, 31, '#764137')
            .r(x - 4, y - 2, 47, 29, '#b17351');
        WALLART.photos(A, x, y);
        for (const [i, j] of [[0, 2], [15, 0], [28, 3], [4, 15], [18, 15]]) {
            A.r(x + i + 1, y + j + 1, 8, 6, '#81afc0');
            A.r(x + i + 1, y + j + 5, 8, 2, sweden ? '#367f8b' : '#f1be7b');
            A.poly([[x + i + 2, y + j + 6], [x + i + 5, y + j + 2], [x + i + 8, y + j + 6]], sweden ? '#296361' : '#b26c43');
            if (i === 18 || i === 0) A.r(x + i + 4, y + j + 4, 3, 3, '#773738').r(x + i + 4, y + j + 2, 2, 2, ivory);
            if (i === 18) A.r(x + i + 7, y + j + 4, 3, 3, '#275761').r(x + i + 7, y + j + 2, 2, 2, '#dfa071');
        }
    }

    function survey(A, x) {
        A.r(x, 13, 47, 31, '#39213d66');
        WALLART.map(A, x, 12);
        A.vl(x + 22, 12, 28, '#a96f5044').hl(x, 26, 44, '#a96f5044');
        A.poly([[x + 16, 20], [x + 16, 32], [x + 24, 32]], '#995134')
            .poly([[x + 30, 23], [x + 30, 34], [x + 38, 34]], '#995134');
        for (let i = 0; i < 3; i++) A.r(x + 3 + i, 16 + i * 5, 5, 3, '#c76645').hl(x + 4 + i, 17 + i * 5, 3, ivory);
        A.px(x + 1, 13, ink).px(x + 42, 13, ink);
    }

    function tent(A, key, w) {
        const center = w >> 1, hana = key === 'INT_HANA';
        const cloth = hana ? ['#aa815c', '#bf9469', '#b17a5c'] : ['#d1a269', '#d6aa70', '#c99763'];
        for (let x = EDGE, i = 0; x < w - EDGE; x += 40, i++) {
            const base = cloth[i % 3];
            A.r(x, 0, 40, WALL, base);
            A.poly([[x + 3, 0], [x + 17, 0], [x + 5, 52]], shade(base, .1));
            A.poly([[x + 40, 3], [x + 32, 50], [x + 40, 50]], shade(base, -.11));
            A.vl(x, 0, 56, '#896149').vl(x + 1, 0, 56, '#ffdda1');
            for (let y = 11; y < 51; y += 4) A.px(x + 3, y, '#f0c884');
        }
        A.r(8, 47, w - 16, 9, '#815044').hl(8, 48, w - 16, gold).r(8, 53, w - 16, 3, '#4d3132');
        for (const x of [8, center - 4, w - 16]) {
            A.r(x, 0, 8, WALL, '#54303a').r(x + 1, 0, 5, WALL, '#9f5332').vl(x + 2, 0, WALL, '#d5894d');
            for (const y of [10, 12, 44, 46]) A.hl(x, y, 8, gold);
        }
        A.r(8, 0, w - 16, 9, '#63363a').r(8, 1, w - 16, 5, hana ? teal : '#903a39').hl(8, 7, w - 16, gold);
        for (let x = 16; x < w - 10; x += 16) {
            lozenge(A, x, 3, 4, 2, gold);
            A.px(x, 3, ink).hl(x + 6, 3, 4, '#d98957');
        }
        if (key === 'INT_TENT') {
            survey(A, 70);
            photos(A, w - 82, 14);
            WALLART.flap(A, 136, 16);
            WALLART.hooks(A, w - 150, 18);
            lantern(A, center + 44, 16);
        } else if (hana) {
            photos(A, 40, 14);
            lantern(A, center, 16);
            WALLART.shelfWall(A, 187, 20);
        } else {
            for (const x of [60, w - 60]) lantern(A, x, 18);
            for (const x of [102, w - 130]) WALLART.flap(A, x, 16);
            // Two racks for cooking utensils.
            for (const x of [141, center + 13]) {
                A.r(x, 18, 37, 3, '#694035').hl(x, 18, 37, gold);
                for (let i = 0; i < 3; i++) {
                    const u = x + 6 + i * 12;
                    A.r(u - 1, 20, 2, 10, ink).ell(u, 32, 4, 5, ink)
                        .ell(u, 32, 3, 4, i === 1 ? '#c96e3d' : '#586175').hl(u - 2, 30, 4, ivory);
                }
            }
        }
    }

    // Stitching follows large canvas panels instead of a screen-space dither.
    function canvasFloor(A, w, h, rand) {
        for (let x = 8; x < w; x += 80) {
            A.r(x, 56, 80, h, rand() < .5 ? '#be905f' : '#c39663');
            A.vl(x, 56, h, '#99694f').vl(x + 1, 56, h, '#d7ac72');
            for (let y = 60; y < h; y += 6) A.vl(x + 3, y, 2, '#a47c57');
            for (let y = 64; y < h; y += 10) {
                const q = x + 6 + rand() * 51;
                A.hl(q, y, 4 + rand() * 12, '#81563d24').hl(q + 5, y + 2, 6, '#e8b8796b');
            }
        }
        for (const x of [13, w - 18]) for (let y = 70; y < h - 20; y += 32) {
            A.ell(x, y, 2, 2, '#825441').ell(x, y, 1, 1, ink).hl(x - 1, y + 2, 3, gold);
        }
    }

    function boards(A, w, h, rand, vinyl) {
        for (let y = 56; y < h; y += 16) {
            for (let x = -Math.floor(rand() * 90); x < w; x += 96) {
                const c = shade(vinyl ? '#b5805a' : '#ac6e49', rand() * .14 - .07);
                A.r(x, y, 96, 16, c).hl(x, y, 96, '#734638').hl(x + 1, y + 1, 95, shade(c, .18))
                    .vl(x, y, 16, '#794938').hl(x, y + 15, 96, shade(c, -.1));
                for (let i = 0; i < 4; i++) A.hl(x + 5 + rand() * 65, y + 4 + rand() * 9, 8 + rand() * 16, shade(c, i & 1 ? -.08 : .08));
                if (!vinyl) for (const u of [x + 3, x + 92]) A.px(u, y + 5, ink).px(u, y + 12, ink);
            }
        }
    }

    function tiles(A, w, h, rand, shrine) {
        const size = shrine ? 24 : 32;
        for (let y = 56; y < h; y += size) {
            for (let x = (w / 2) % size - size; x < w; x += size) {
                const c = shade(shrine ? '#d9c393' : '#b7b6a7', rand() * .1 - .05);
                A.r(x, y, size, size, c).vl(x, y, size, shade(c, -.18)).hl(x, y, size, shade(c, -.19))
                    .hl(x + 1, y + 1, size - 1, shade(c, .3)).vl(x + 1, y + 1, size - 1, shade(c, .2));
                for (let i = 0; i < 6; i++) A.px(x + 2 + rand() * (size - 4), y + 3 + rand() * (size - 5), shade(c, i & 1 ? -.14 : .16));
            }
        }
        for (let y = 56; y < h; y += size) for (let x = (w / 2) % size; x < w; x += size) {
            lozenge(A, x, y, 3, 3, shrine ? teal : '#7a7774');
            A.px(x, y, shrine ? gold : '#cbc2aa');
        }
    }

    function stone(A, x, y, w, h, base, rand, wall) {
        const c = shade(base, rand() * .16 - .08), face = shade(c, -.21), rim = shade(c, .23);
        A.r(x, y, w, h, face).r(x + 1, y + 1, w - 2, h - 2, c)
            .hl(x + 2, y + 1, w - 5, rim).vl(x + 1, y + 2, h - 5, shade(c, .09));
        if (wall) {
            A.poly([[x + w - 14, y + h], [x + w - 1, y + 2], [x + w, y + h]], shade(c, -.13));
            A.r(x, y + h - 2, w, 2, shade(c, -.38));
        }
        for (let j = 0; j < 5; j++) {
            const u = x + 3 + rand() * (w - 12), v = y + 3 + rand() * (h - 7);
            A.hl(u, v, 1 + rand() * 5, shade(c, j % 2 ? -.1 : .1));
            if (wall && j < 2) A.line(u, v + 1, u + 3, v - 1, face);
        }
        if (rand() < .38) {
            const u = x + 4 + rand() * (w - 21);
            A.line(u, y, u + 5, y + 5, face).hl(u + 5, y + 5, 5, face)
                .line(u + 10, y + 5, u + 14, y + 9, face).hl(u + 6, y + 6, 4, rim);
        }
    }

    // A dark shelf below the water line, broken reflections, and one small
    // outcrop. These bounds match the ledge and causeway in ch1_places.js.
    function water(A, x, rand) {
        A.r(x, 86, 160, 162, '#10253b');
        for (let y = 86; y < 248; y += 3) {
            const edge = Math.floor(rand() * 8);
            A.r(x, y, 12 + edge, 3, '#17374a').r(x + 147 - edge, y, 13 + edge, 3, '#17374a');
            A.r(x, y, edge, 3, '#20515d').r(x + 159 - edge, y, edge + 1, 3, '#20515d');
        }
        for (let i = 0; i < 160; i++) {
            const u = x + i, v = 93 + Math.floor(rand() * 3);
            A.vl(u, 86, 6, i % 32 < 2 ? ink : '#67483b').vl(u, 89, 5, '#473239')
                .vl(u, 92, v - 91, '#27273a').px(u, v, '#44777a');
        }
        for (let i = 0; i < 95; i++) {
            const u = x + 3 + Math.floor(rand() * 135), y = 98 + Math.floor(rand() * 146);
            A.hl(u, y, 3 + rand() * 10, i % 3 ? '#19384e' : '#0c1f36').hl(u + 9, y - 2, 6, '#143047');
        }
        for (let i = 0; i < 50; i++) {
            const u = x + Math.floor(rand() * 144);
            A.hl(u, 96 + rand() * 15, 3 + rand() * 10, '#20475a');
        }
    }

    function shaft(A, m, rand) {
        const {pw: w, ph: h, key} = m, flooded = key === 'INT_SHAFT3';
        const base = key === 'INT_SHAFT1' ? '#b8895d' : flooded ? '#97765f' : '#ac8362';
        for (let y = 56; y < h; y += 24) {
            for (let x = -16 - (((y - 56) / 24) % 2) * 32; x < w; x += 64) stone(A, x, y, 64, 24, base, rand, false);
        }
        for (let y = 3; y < 53; y += 17) for (let x = -24 * ((y - 3) / 17 % 2); x < w; x += 48)
            stone(A, x, y, 48, 17, shade(base, .15), rand, true);
        A.r(0, 0, w, 4, ink).r(0, 4, w, 4, '#30203670').r(0, 51, w, 5, '#4e3840').hl(0, 51, w, '#d19e72');
        if (key === 'INT_SHAFT2') {
            for (const x of [58, 172, 286]) {
                A.r(x - 36, 11, 72, 45, '#67413e').r(x - 33, 14, 66, 42, '#342836');
                A.r(x - 28, 19, 56, 36, '#513441').r(x - 27, 24, 54, 31, '#654646');
                A.hl(x - 27, 38, 54, '#48303b').r(x - 27, 50, 54, 6, '#362638');
                stone(A, x - 39, 4, 78, 12, '#bc9160', rand, true);
            }
        }
        const pillars = key === 'INT_SHAFT2' ? [8, 106, 220, 335] : flooded ? [8, 112, 249, 353] : [8, 353];
        for (const x of pillars) {
            A.r(x + 4, 5, 24, 51, '#34203688').r(x + 3, 56, 26, 6, '#3420364d');
            for (let y = 9; y < 50; y += 14) stone(A, x + 2, y, 19, 14, base, rand, true);
            stone(A, x, 0, 23, 10, base, rand, true);
            stone(A, x, 49, 23, 9, base, rand, true);
        }
        if (key === 'INT_SHAFT1') SHAFT_ART.mark(A, 40, 26);
        if (flooded) {
            A.r(w - 96, 11, 44, 36, '#dbb787').r(w - 93, 13, 38, 32, '#9f7860');
            SHAFT_ART.niche(A, w - 90, 16);
            for (let i = 0; i < 14; i++) A.hl(296 + rand() * 28, 43 + rand() * 6, 1 + rand() * 3, ivory);
            for (let x = 8; x < w - 8; x += 46) stone(A, x, 56, 46, 30, base, rand, false);
            for (let y = 86; y < h; y += 21) stone(A, 168, y, 48, 21, base, rand, false);
            A.vl(168, 86, 162, '#d6ac7b').r(213, 86, 3, 162, '#5b4241');
            water(A, 8, rand);
            water(A, 216, rand);
            A.ell(252, 155, 30, 14, '#0a192a').ell(250, 152, 27, 14, '#326069')
                .ell(250, 150, 27, 14, '#543f40').ell(250, 147, 27, 13, '#b18965')
                .ell(251, 146, 25, 12, '#926550');
            for (let i = 0; i < 12; i++) A.hl(237 + rand() * 24, 151 + rand() * 7, 1 + rand() * 4, '#ce9c68');
        }
        // Chips and windblown grit are clustered along the perimeter.
        for (let i = 0; i < 120; i++) {
            const x = rand() * (w - 25) + 10;
            const y = flooded || i % 2 ? 58 + rand() ** 2 * 23 : h - 10 - rand() ** 2 * 42;
            const n = 1 + rand() ** 3 * 6;
            A.hl(x, y, n, '#644749').hl(x, y - 1, n - 1, '#dfb77f');
        }
    }

    function animate(g, m, cx, cy, time) {
        if (m.key !== 'INT_SHAFT3' || !painted.has(m)) return;
        g.save();
        g.translate(-cx, -cy);
        const A = pa(g);
        for (let i = 0; i < 50; i++) {
            const x = (i % 2 ? 12 : 220) + Math.floor(hash2(i, 1) * 133);
            const y = 97 + Math.floor(hash2(i, 3) * 145);
            if (x >= 216 && x < 280 && y < 170) continue;
            const phase = i * 14 + time * 1.6;
            const w = Math.round(4 + 4 * Math.sin(phase));
            A.hl(x + Math.sin(phase) * 3, y, w, i % 4 ? '#2b5162' : '#4b8186');
        }
        for (let i = 0; i < 15; i++) {
            const y = 96 + 3 * i, dx = Math.sin(i * 9 + time * 2);
            A.hl(25 + dx * (3 + i * .4), y, 8 + dx * 4, i < 5 ? '#cb8f56' : '#866350');
        }
        for (const [x, y, delay] of [[94, 151, 0], [322, 190, 1.2], [54, 222, 2.4]]) {
            const t = (time + delay) % 3.6;
            if (t > 1.6) continue;
            const rx = Math.round(t * 11), ry = Math.round(t * 4);
            g.globalAlpha = .85 - t * .5;
            for (const sign of [-1, 1]) {
                A.hl(x - (rx >> 1), y + ry * sign, rx, '#79b2ae');
                A.hl(x + sign * rx - 1, y, 3, '#79b2ae');
                A.hl(x + sign * rx * .8 - 1, y + ry * sign * .65, 4, '#79b2ae');
            }
        }
        g.restore();
    }

    function bedding(A, e, key) {
        if (e.id !== 'dorm_awake') {
            A.r(3, 7, 24, 12, '#c4a584').r(4, 7, 21, 10, '#fff2cd')
                .hl(7, 15, 15, '#ebd6b1').hl(5, 9, 4, '#fffbeb').hl(6, 18, 16, '#a38675');
            A.r(3, 22, 24, 26, '#48223b30').r(3, 22, 2, 23, '#ffdd9b49');
        }
        A.r(24, 22, 4, 26, '#281e423b').hl(2, 22, 24, '#fff2d7ab')
            .r(2, 40, 26, 5, '#3426439a').hl(2, 41, 26, gold).hl(2, 44, 26, gold);
        for (let i = 4; i < 28; i += 4) A.px(i, 43, ivory);
        if (key === 'INT_TRAILER') A.r(7, 28, 11, 8, ink).r(7, 28, 10, 7, '#942f37').hl(8, 29, 7, ivory);
        if (key === 'INT_HANA') A.r(9, 9, 13, 9, '#a3b1b8').r(9, 9, 12, 8, '#e1e7e0').hl(12, 10, 6, teal).vl(15, 11, 6, '#bdcdd0');
        if (e.id === 'dorm_talisman') {
            // The photograph and blue eye on the frame.
            A.r(19, 5, 8, 9, '#fff4d8').r(20, 6, 6, 6, '#a87555').ell(23, 9, 2, 2, '#f6c797');
            A.vl(25, 5, 10, '#7d553d').ell(25, 15, 4, 4, '#1c3672')
                .ell(25, 15, 3, 3, '#2e85d1').ell(25, 15, 2, 2, '#e9f7f5').ell(25, 15, 1, 1, ink);
        }
    }

    function coffin(A, dark) {
        const [rim, side, joint, lip] = dark ? ['#999293', '#4e4857', '#2b2636', '#c4b49d'] : ['#e0b27d', '#ae7c5c', '#734a44', '#ffdb9e'];
        A.r(1, 3, 44, 14, rim).hl(2, 3, 42, lip)
            .r(4, 6, 38, 9, joint).r(6, 8, 35, 7, '#21192a').hl(4, 15, 38, lip);
        A.r(1, 17, 44, 21, side).hl(1, 17, 44, lip).r(42, 18, 3, 20, joint)
            .vl(2, 18, 20, rim).r(1, 35, 44, 3, joint).hl(2, 35, 40, rim);
        for (let i = 0; i < 22; i++) A.hl(4 + hash2(i, 15) * 34, 19 + hash2(i, 3) * 15, 1 + i % 2, i & 1 ? rim : joint);
        A.line(31, 17, 27, 21, joint).line(27, 21, 29, 24, joint).vl(28, 25, 4, joint);
    }

    function furnishings(A, m) {
        for (const e of m.ents) {
            if (!e.spr) continue;
            const {w, d, x, y, spr} = e, c = spr.c, P = pa(c.getContext('2d'));
            if (spr.flat) {
                A.r(x + 2, y + 2, w, c.height - 2, '#36203a60');
                if (w >= 96) kilim(P, c.width, c.height, m.key === 'INT_HANA' || m.key === 'INT_DORM');
                if (w === 26) {
                    for (const u of [3, 24]) for (let v = 3; v < 39; v += 4) P.hl(u, v, 2, gold);
                    P.hl(5, 37, 18, gold).hl(6, 35, 16, gold);
                }
                continue;
            }
            A.r(x + 2, y + 4, w + 2, d, '#31183030').r(x + 1, y + d - 2, w, 4, '#21172e4d');
            if (w === 28 && d === 44) bedding(P, e, m.key);
            if (w === 10 && e.light) {
                P.g.clearRect(0, 0, c.width, c.height);
                P.r(4, 12, 4, 11, ink).vl(5, 15, 8, '#bf734d').r(1, 22, 10, 3, ink).hl(2, 22, 8, gold);
                lantern(P, 6, 3);
            }
            if (w === 44 && d === 22 && m.dark) coffin(P, e.x === 150 || m.key === 'INT_SHAFT3');
            if (w === 34 && d === 26 && m.dark) {
                P.hl(1, 17, 7, gold).hl(27, 17, 8, gold).hl(1, 42, 34, '#c19361');
                for (const u of [9, 24]) P.vl(u, 3, 26, gold).hl(u, 3, 3, ivory);
                for (let v = 7; v < 33; v += 6) P.hl(12, v, 12, v < 19 ? gold : '#ad7048');
            }
            if (w === 34 && d === 16) {
                for (const u of [6, 28]) P.hl(u, 4, 2, gold).hl(u, 14, 2, gold).hl(u, 24, 2, gold);
                P.r(14, 14, 8, 6, ink).r(15, 14, 6, 5, gold).hl(15, 14, 6, ivory).vl(18, 16, 2, ink);
            }
            if (d === 22 && (w === 76 || w === 80 || w === 84)) {
                P.hl(1, 24, w, '#f2bb76').hl(1, 28, w, '#5b3835').r(1, 26, w, 2, '#99603e');
                if (w === 80) {
                    P.r(12, 10, 16, 6, teal).hl(13, 11, 12, '#98e2ce').hl(13, 13, 7, '#68b5ab')
                        .hl(13, 14, 9, '#68b5ab').r(23, 13, 4, 2, '#d23b35');
                } else if (e.id === 'tent_codex') {
                    // Miriam's laptop is missing its drive. Only the light reflects.
                    P.r(12, 10, 16, 6, '#232943').line(14, 14, 18, 10, '#43516c')
                        .line(17, 14, 21, 10, '#43516c').hl(13, 17, 14, '#687284');
                    P.r(36, 16, 12, 7, ivory).hl(37, 17, 10, '#bf7544').hl(38, 20, 8, '#a56b4d')
                        .ell(43, 18, 4, 2, '#c9b6a0').ell(43, 17, 4, 2, '#fff1cd').ell(43, 17, 3, 1, '#834937');
                }
            }
            if (w === 240) {
                P.hl(1, 3, w, gold);
                for (let u = 7; u < w - 11; u += 24) P.hl(u, 4, 10, '#ffdc9999').hl(u + 7, 6, 11, '#69363366');
                if (d === 18) {
                    P.hl(1, 17, 240, '#9d4237').hl(1, 18, 240, gold);
                    for (let u = 13; u < 190; u += 18) {
                        if (u === 31) continue;
                        P.ell(u + 1, 12, 3, 1, '#b57e53').r(u, 7, 3, 5, ivory).hl(u, 9, 3, '#b95e38');
                    }
                }
            }
            if (m.key === 'INT_MAQAM' && w === 76) {
                P.r(14, 30, 50, 21, '#20544b').r(14, 33, 50, 2, gold).hl(14, 48, 50, gold);
                for (let u = 19; u < 63; u += 8) {
                    lozenge(P, u, 41, 3, 4, gold);
                    lozenge(P, u, 41, 2, 3, '#20544b');
                    P.px(u, 41, ivory);
                }
            }
        }
    }

    function frame(A, w, h, rock) {
        const c = w >> 1;
        for (const [size, col] of [[11, '#30203919'], [6, '#3020392b'], [2, '#30203955']]) {
            A.r(EDGE, WALL, w - EDGE * 2, size, col).r(EDGE, WALL, size, h, col)
                .r(w - EDGE - size, WALL, size, h, col).r(0, h - EDGE - size, w, size, col);
        }
        for (const x of [0, w - EDGE]) {
            A.r(x, 0, EDGE, h, ink).r(x + 2, 0, 4, h, '#523546');
            A.vl(x + 2, 0, h, '#825241');
            for (let y = 5; y < h; y += 35) A.r(x + 1, y, 6, 3, ink).hl(x + 2, y + 1, 4, '#ab7655');
        }
        A.r(0, h - EDGE, w, EDGE, ink).r(4, h - EDGE, w - 8, 3, '#674345').hl(4, h - EDGE, w - 8, '#9d6d55');
        A.r(c - 22, h - EDGE, 44, EDGE, rock ? '#191627' : '#be8c5a');
        if (rock) {
            for (const x of [c - 10, c + 7]) A.r(x, h - 30, 3, 30, '#905439').vl(x, h - 30, 29, '#e2a65e');
            for (let y = h - 26; y < h; y += 6) A.r(c - 7, y, 14, 3, '#925633').hl(c - 7, y, 14, '#edb873');
            A.poly([[c, h - 40], [c - 7, h - 32], [c + 7, h - 32]], ink)
                .poly([[c, h - 39], [c - 6, h - 33], [c + 6, h - 33]], ivory);
        } else {
            A.r(c - 18, h - 20, 36, 17, '#862c3b').hl(c - 18, h - 20, 36, gold).hl(c - 18, h - 18, 36, '#cc5d3d')
                .hl(c - 18, h - 4, 36, gold);
            for (const x of [c - 13, c + 13]) lozenge(A, x, h - 11, 2, 3, gold);
            A.poly([[c, h - 5], [c - 7, h - 13], [c + 7, h - 13]], ivory);
        }
    }

    function dress(m) {
        if (painted.has(m)) return;
        const {key, pw: w, ph: h} = m;
        const rand = rng(key), A = pa(m.bg.getContext('2d'));
        switch (key) {
            // Both dispatch rooms supply their own walls and floors.
            case 'INT_LANTERN': case 'INT_FREIGHT': break;
            case 'INT_TENT': case 'INT_HANA': case 'INT_MESS':
                canvasFloor(A, w, h, rand);
                tent(A, key, w);
                break;
            case 'INT_DORM': case 'INT_TRAILER':
                boards(A, w, h, rand, key === 'INT_TRAILER');
                if (key === 'INT_TRAILER') photos(A, 150, 12, true);
                else {
                    for (const x of [92, 470]) {
                        lantern(A, x, 16);
                        roomLight(m, x, 29, 112);
                    }
                }
                break;
            case 'INT_MAQAM':
                tiles(A, w, h, rand, true);
                for (let x = 44; x < w - 12; x += 8) lozenge(A, x, 46, 3, 3, '#47846c');
                A.hl(8, 54, w - 16, gold).hl(8, 55, w - 16, teal);
                break;
            case 'INT_FOREMAN': case 'INT_BOOTH':
                tiles(A, w, h, rand, false);
                A.r(8, 45, w - 16, 11, '#51716d').hl(8, 46, w - 16, '#769387').r(8, 52, w - 16, 4, '#36434a');
                if (key === 'INT_FOREMAN') survey(A, 264);
                break;
            case 'INT_MINPOST': case 'INT_DIGSHED':
                if (key === 'INT_MINPOST') survey(A, 134);
                A.soft(8, 56, w - 16, h - 64, '#86432e', .16);
                for (let i = 0; i < 80; i++) {
                    const x = 12 + rand() * (w - 32), y = h - 10 - rand() ** 2 * 42;
                    A.hl(x, y, 2 + rand() * 5, '#75463757').hl(x + 1, y - 1, 3, '#ffde9e74');
                }
                break;
            case 'INT_SHAFT1': case 'INT_SHAFT2': case 'INT_SHAFT3':
                shaft(A, m, rand);
                break;
            default: return;
        }
        frame(A, w, h, m.dark);
        furnishings(A, m);
        painted.add(m);
    }

    return {dress, animate};
})();
