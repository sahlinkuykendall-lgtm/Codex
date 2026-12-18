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
            lantern(A, center + 44, 16);
        } else if (hana) {
            photos(A, 40, 14);
            lantern(A, center, 16);
        } else {
            for (const x of [60, w - 60]) lantern(A, x, 18);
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
                    const field = m.key === 'INT_MAQAM' ? teal : '#25614e';
                    panel(P, 1, 1, 26, 40, field);
                    P.ell(14, 14, 8, 8, gold).r(6, 14, 17, 23, gold)
                        .ell(14, 15, 7, 7, ink).r(7, 15, 15, 21, ink)
                        .ell(14, 16, 6, 7, field).r(8, 16, 13, 19, field);
                    for (const u of [3, 24]) for (let v = 4; v < 39; v += 4) P.hl(u, v, 2, gold);
                    for (let u = 4; u <= 24; u += 4) P.vl(u, 0, 2, ivory).vl(u, 40, 2, ivory);
                    lozenge(P, 14, 6, 2, 3, gold);
                    lozenge(P, 14, 23, 4, 6, '#3c9980');
                    lozenge(P, 14, 23, 2, 4, field);
                    P.hl(8, 33, 13, gold).hl(6, 38, 16, gold);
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
            if (w === 240) {
                P.hl(1, 3, w, gold);
                for (let u = 7; u < w - 11; u += 24) P.hl(u, 4, 10, '#ffdc9999').hl(u + 7, 6, 11, '#69363366');
                if (d === 18) {
                    P.hl(1, 17, 240, '#9d4237').hl(1, 18, 240, gold);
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

    // Gold trim, painted wood and enamel shared by the camp interiors.
    const mahogany = '#62383b', oak = '#af6440', honey = '#e39c53', paper = '#fff0c4';
    const steel = '#536277', nickel = '#98afb3', glass = '#cdf1dc', rust = '#b44135';
    function panel(A,x,y,w,h,c,edge=ink) {
        A.r(x,y,w,h,edge).r(x+1,y+1,w-2,h-2,c)
            .hl(x+1,y+1,w-2,shade(c,.4)).vl(x+1,y+2,h-3,shade(c,.19))
            .hl(x+2,y+h-2,w-3,shade(c,-.32)).vl(x+w-2,y+2,h-4,shade(c,-.19));
    }
    function note(A,x,y,w,h,tint=paper,rule=teal) {
        A.r(x+1,y+1,w,h,'#241b3980').r(x,y,w,h,tint)
            .hl(x+1,y+1,w-3,rule).px(x+w-1,y+h-1,shade(tint,-.34));
        for(let j=3;j<h-1;j+=2) A.hl(x+1,y+j,Math.floor((w-2)*(.56+.44*hash2(j,x))),shade(tint,-.35));
    }
    function crock(A,x,y,c,cap=ink) {
        A.r(x+1,y-9,5,10,ink).r(x,y-6,7,7,ink).r(x+1,y-6,5,6,c)
            .r(x+2,y-8,3,2,c).hl(x+1,y-9,5,cap).r(x+2,y-5,3,3,paper)
            .px(x+3,y-4,teal).vl(x+1,y-5,3,glass).hl(x+2,y,3,shade(c,-.3));
    }
    function view(A,x,y,w,h,bar=false) {
        A.r(x-1,y+1,w+4,h+4,'#251c3777');
        panel(A,x-2,y-2,w+4,h+4,mahogany);
        A.vgrad(x,y,w,h,'#313562','#d37e70');
        for(let j=0;j<w/3;j++)A.px(x+hash2(j,w)*w,y+hash2(j,7)*h*.45,ivory);
        for(const [k,t] of [[.76,.4],[.29,.53]]){
            const p=x+Math.round(w*k),b=y+h-4,r=Math.round(h*t);
            A.poly([[p-r,b],[p,b-r],[p+r,b]],'#484061').poly([[p,b-r],[p+1,b],[p+r,b]],'#272440')
                .line(p-r,b,p,b-r,'#e6a672');
        }
        for(let j=0;j<w;j+=3){
            const z=3+Math.floor(hash2(j,w)*4);
            A.r(x+j,y+h-z,3,z,ink).px(x+j+1,y+h-z+2,j%2?gold:'#736b8b');
        }
        if(bar)for(let j=3;j<w;j+=6)A.r(x+j,y,2,h,ink).vl(x+j,y,h,steel);
        else A.vl(x+(w>>1),y,h,mahogany).hl(x,y+6,w,mahogany);
        A.r(x-4,y+h+1,w+8,3,mahogany).hl(x-4,y+h+1,w+8,honey);
    }
    function tentView(A,x){
        view(A,x,16,28,22);
        for(const s of [-1,1]){
            const k=x+14+s*15;
            A.poly([[x+14,13],[k,13],[k,39]],'#82513e')
                .poly([[x+14,13],[k,13],[k,33]],'#edba6e')
                .line(x+14,13,k,31,'#fff3b5').line(k,20,k-s*7,15,'#be754c')
                .r(k-1,29,3,4,mahogany).hl(k-1,30,3,gold);
        }
        A.hl(x-2,13,33,'#7b4435').hl(x,14,29,gold);
    }
    // An olive-wood shelf. Each trade has its own tools and materials.
    function rack(A,x,y,type) {
        for(const q of [x+5,x+39])A.line(q,y+7,q+6,y,'#513140').vl(q,y,7,mahogany);
        A.r(x+2,y-1,50,6,'#28163855');
        panel(A,x,y,49,4,oak);
        if(type==='lab'){
            for(let i=0;i<3;i++) crock(A,x+2+i*8,y-1,[teal,rust,steel][i],ivory);
            panel(A,x+28,y-12,17,12,'#b53632');
            A.r(x+35,y-10,3,8,paper).r(x+32,y-7,9,2,paper);
        }else if(type==='dishes'){
            for(let j=0;j<4;j++)A.r(x+4,y-3-j*3,18,3,steel).hl(x+3,y-3-j*3,20,paper).hl(x+6,y-2-j*3,14,nickel);
            for(let j=0;j<2;j++)crock(A,x+27+j*9,y-1,j?rust:'#799b57',honey);
        }else{
            const books=[teal,'#cf5239',mahogany,steel,'#958738',rust];
            for(let i=0;i<6;i++) {
                const u=x+2+i*4,h=10+i*7%6;
                A.r(u,y-h,4,h,ink).r(u,y-h,3,h-1,books[i]).hl(u,y-h+2,3,gold).hl(u,y-4,3,ivory);
            }
            A.ell(x+36,y-4,8,3,mahogany).ell(x+36,y-5,8,2,ivory).r(x+32,y-11,9,6,honey)
                .hl(x+32,y-11,9,ivory).r(x+31,y-7,11,2,mahogany);
        }
    }
    function cloth(A,x,y,c,robe=false) {
        const d=robe?33:15;
        A.r(x-11,y+1,23,10,ink).r(x-8,y,17,d,ink).r(x-10,y+2,21,8,c)
            .r(x-7,y+1,15,d-2,c).r(x+5,y+3,2,d-4,shade(c,-.21))
            .vl(x-6,y+3,d-5,shade(c,.3)).r(x-3,y+1,7,2,shade(c,-.3))
            .hl(x-1,y+2,3,ink).vl(x,y+3,6,shade(c,-.27)).hl(x-7,y+d-3,12,shade(c,-.17));
        for(const q of [x-10,x+8]) A.hl(q,y+8,3,shade(c,.4));
    }
    function clock(A,x) {
        A.r(x-4,9,9,32,mahogany).r(x-2,11,5,28,ink).vl(x,25,12,gold).ell(x,36,2,2,honey)
            .ell(x,21,11,11,ink).ell(x,21,10,10,honey).ell(x,21,9,9,mahogany)
            .ell(x,21,8,8,ivory).ell(x,21,7,7,paper);
        for(const s of [-1,1])A.px(x+s*7,21,mahogany).px(x,21+s*7,mahogany);
        A.line(x,21,x-4,19,ink).line(x,21,x+2,15,ink).px(x,21,rust);
    }
    function indoor(A,m,rand){
        const {pw:w,key}=m;
        if(key==='INT_TENT'){
            const x=267;
            panel(A,x,15,49,5,oak);
            for(let j=0;j<3;j++)A.vl(x+7+j*16,18,6,ink).px(x+8+j*16,22,gold);
            cloth(A,x+17,22,'#516491');
            A.ell(305,30,8,7,mahogany).ell(305,29,8,7,honey).ell(305,28,5,5,mahogany)
                .ell(305,27,4,4,'#ffd78a').hl(302,31,7,rust);
            tentView(A,136);
            rack(A,19,37,'books');
        }else if(key==='INT_HANA'){
            rack(A,187,35,'lab');
            tentView(A,103);
        }else if(key==='INT_MESS'){
            for(const x of [102,w-130])tentView(A,x);
            rack(A,24,41,'dishes'); rack(A,w-72,41,'dishes');
        }else if(key==='INT_DORM'){
            A.r(8,0,w-16,56,mahogany);
            for(let x=9;x<w-13;x+=14){
                const c=shade('#995a40',rand()*.16-.08);
                A.r(x,0,13,54,c).vl(x,3,50,shade(c,.24)).vl(x+12,6,42,shade(c,-.2));
                for(let j=0;j<4;j++)A.vl(x+2+rand()*9,rand()*40,6+rand()*7,shade(c,j%2?.09:-.09));
                A.px(x+7,8,ink).px(x+7,46,ink);
            }
            panel(A,8,0,w-16,6,oak); panel(A,8,49,w-16,7,mahogany);
            for(const x of [112,414])view(A,x,14,47,27);
            rack(A,183,34,'books'); clock(A,272);
            for(const x of [92,470])lantern(A,x,16);
            // Patched club poster and a line of shirts drying above the bunks.
            panel(A,35,10,30,35,paper,mahogany);
            A.r(38,13,24,19,rust).poly([[40,15],[60,15],[58,25],[50,30],[42,25]],ink)
                .poly([[42,16],[49,19],[51,17],[58,16],[52,21],[50,27],[48,21]],paper);
            miniText(A,'AHLY',50,35,rust,true);
            for(const x of [33,58])for(const y of [11,43]) A.line(x,y,x+7,y-2,'#e1bf87').line(x,y+1,x+7,y-1,'#d99665');
            A.line(310,11,356,19,ink).line(356,19,398,11,ink);
            for(const [u,y,c] of [[326,14,paper],[354,18,'#307384'],[382,14,rust]]){
                cloth(A,u,y,c);
                for(const j of [-6,6])A.vl(u+j,y-2,5,gold);
            }
            miniText(A,'10',382,20,paper,true);
        }else if(key==='INT_MAQAM'){
            // A painted arcade, lattice shutters and a low border of faience.
            A.r(8,0,w-16,56,'#133947');
            for(const x of [30,71,112,153,194]){
                A.ell(x,27,18,18,'#c18a4e').r(x-18,27,37,16,'#c18a4e')
                    .ell(x,27,16,16,'#e1cb9b').r(x-16,27,33,16,'#e1cb9b')
                    .ell(x,27,14,14,teal).r(x-14,27,29,16,teal);
                for(let i=-12;i<=12;i+=4)for(let j=16;j<42;j+=4){
                    if((j-28)**2+i*i<187||j>=28)lozenge(A,x+i,j,1,2,'#5a9181');
                }
                if(x===30){
                    A.ell(x,28,12,13,ink).r(x-12,27,25,16,ink).ell(x,32,9,10,'#643536')
                        .r(x-5,35,11,5,mahogany).hl(x-6,35,13,gold).ell(x,31,4,4,'#ee7936')
                        .ell(x,31,2,3,'#fffba5').vl(x,24,5,gold).hl(x-4,38,9,honey);
                    for(let i=0;i<2;i++)A.r(21+i*17,36-i*2,2,6+i*2,ivory).vl(21+i*17,34-i*2,2,gold);
                }
                for(const s of [-1,1]){
                    const u=x+s*19;
                    A.r(u-1,20,3,24,'#c29354').vl(u,20,21,ivory).hl(u-2,20,5,gold);
                }
            }
            for(const y of [1,43]){
                panel(A,8,y,w-16,11,'#247370');
                for(let u=12;u<w-8;u+=8){lozenge(A,u,y+5,3,3,'#173d56');lozenge(A,u,y+5,2,2,u%16===4?gold:glass);}
            }
        }else if(key==='INT_DIGSHED'||key==='INT_WORKSHOP'){
            const shop=key==='INT_WORKSHOP';
            for(let x=8;x<w-8;x+=8){
                if(shop&&((x>=48&&x<160)||(x>=208&&x<288)))continue;
                A.r(x,0,8,55,'#414e56').r(x+1,0,5,54,'#6a8079').vl(x+2,0,51,'#96a48b').px(x+3,8,ink);
                if(x%24===0)A.vl(x+1,25,15,'#904f3a');
            }
            for(const y of [0,49])panel(A,8,y,w-16,7,oak);
            if(shop){
                for(let x=54;x<157;x+=9)A.px(x,13,ink).px(x+1,18,ink).px(x,37,gold);
                for(let x=221;x<280;x+=11)A.px(x,14+hash2(x,3)*15,ivory);
            }else{
                panel(A,35,15,23,30,oak);note(A,38,20,17,22);
                panel(A,41,17,11,5,steel);A.hl(40,31,11,rust);
                panel(A,76,11,72,21,mahogany);miniText(A,'GIZA',112,15,gold,true);
                for(let u=82;u<142;u+=10) A.r(u,24,6,5,nickel).vl(u+2,28,7,ink);
                view(A,165,14,43,27,true);
                for(const x of [235,256]){
                    A.vl(x,7,16,ink).ell(x,27,10,11,ink);
                    for(let j=9;j>3;j-=2) A.ell(x,27,j,j,j===9?honey:oak).ell(x,27,j-1,j-1,mahogany);
                    A.ell(x,27,4,4,steel).vl(x-8,21,19,honey);
                }
            }
        }else if(key==='INT_FOREMAN'||key==='INT_BOOTH'||key==='INT_MINPOST'||key==='INT_TRAILER'){
            const min=key==='INT_MINPOST',van=key==='INT_TRAILER';
            const base=min?'#d0ae83':van?'#abc3c0':'#e5c693',joint=min?'#527066':van?'#42707c':'#3c716e';
            A.r(8,0,w-16,56,base).r(8,36,w-16,20,joint).r(8,37,w-16,2,shade(joint,.24));
            for(let x=10;x<w-8;x+=32){
                A.vl(x,6,45,shade(base,-.16)).vl(x+1,6,46,shade(base,.15)).r(x,36,2,18,shade(joint,-.18)).px(x+3,8,mahogany);
                if(!van)for(let i=0;i<8;i++)A.hl(x+rand()*23,9+rand()*24,2+rand()*5,shade(base,i%2?.065:-.085));
            }
            panel(A,8,0,w-16,6,joint);panel(A,8,50,w-16,6,mahogany);
            if(min){
                // Flaking plaster and a very sun-bleached Ministry advertising print.
                for(let j=0;j<22;j++)A.r(12+rand()*282,32+rand()*13,6,3,shade(base,-.25));
                panel(A,29,9,30,37,paper);
                A.vgrad(32,12,24,21,'#53819a','#edd393').ell(49,18,3,3,paper)
                    .poly([[32,33],[41,17],[51,33]],'#ffd077').poly([[41,17],[51,33],[41,33]],'#bd7240')
                    .poly([[44,33],[50,23],[56,33]],'#d59450').hl(32,34,23,teal);
                miniText(A,'EGYPT',44,37,rust,true);
                panel(A,84,8,30,4,oak);cloth(A,99,13,'#fff2d1',true);
                survey(A,134);view(A,220,13,42,28,true);
            }else if(van){
                panel(A,46,9,44,32,mahogany);
                A.vgrad(50,12,36,24,'#445680','#feab6d');
                panel(A,52,20,32,17,'#d6d6bf');
                for(let i=55;i<77;i+=3) A.vl(i,23,10,steel).vl(i+1,23,10,nickel);
                A.r(79,23,3,6,steel).px(80,24,'#5de49e').r(79,31,3,2,mahogany);
                panel(A,116,12,22,16,'#285d9d');A.r(123,14,3,12,gold).r(118,19,18,2,gold);
                photos(A,150,12,true);rack(A,261,27,'dishes');
            }else if(key==='INT_FOREMAN'){
                panel(A,136,9,80,38,mahogany);panel(A,138,11,76,34,'#bc7547');
                for(let i=0;i<4;i++){
                    const x=141+i*18,y=14+i%3*3;
                    note(A,x,y,15,18+i%2*4,i===1?'#f3c47d':paper,i%2?rust:teal);
                    A.r(x+6,y-1,3,2,rust).px(x+6,y-1,ivory);
                }
                note(A,145,32,22,9);
                A.r(177,18,18,15,paper).r(178,19,16,11,'#c39162').line(179,28,193,21,teal)
                    .ell(188,24,3,3,rust).ell(188,24,2,2,'#c39162').hl(181,21,6,mahogany)
                    .r(184,17,3,2,teal).px(184,17,glass);
                clock(A,240);survey(A,264);view(A,342,12,42,28,true);
            }else{
                panel(A,23,10,21,26,rust);A.r(25,18,17,16,paper);
                for(let u=27;u<42;u+=3)for(let j=20;j<34;j+=3)A.px(u,j,u===39?rust:steel);
                miniText(A,'12',33,12,paper,true);
                panel(A,59,29,34,5,oak);panel(A,66,14,19,15,'#186050');
                lozenge(A,75,21,4,5,gold);lozenge(A,75,21,3,4,'#186050');A.px(75,21,ivory).vl(69,16,11,honey);
                view(A,139,11,60,30,true);
                A.r(107,13,13,24,mahogany).hl(107,13,13,gold);
                for(const u of [110,116])A.ell(u,20,2,2,gold).px(u,20,ink).vl(u,22,8,gold).hl(u,28,3,gold);
            }
        }
    }

    function concrete(A,w,h,rand,ministry) {
        const base=ministry?'#b5957b':'#998070';
        for(let y=WALL;y<h;y+=42){
            for(let x=7;x<w;x+=60) {
                const c=shade(base,rand()*.08-.04);
                A.r(x,y,60,42,c).hl(x,y,60,shade(base,-.24)).vl(x,y,42,shade(base,-.24))
                    .hl(x+1,y+1,59,shade(base,.21)).vl(x+1,y+1,41,shade(base,.14));
                for(let i=0;i<17;i++) A.hl(x+rand()*56,y+rand()*40,1+rand()**2*6,shade(c,i%2?.12:-.13));
                if(rand()<.32){
                    const q=x+8+rand()*34;
                    A.line(q,y,q-6,y+8,'#6a5153').line(q-6,y+8,q-4,y+13,'#6a5153').line(q-4,y+13,q-9,y+19,'#6a5153');
                }
            }
        }
        for(let i=0;i<220;i++){
            const x=rand()*w,y=h-Math.floor(rand()**2*28)-6;
            A.hl(x,y,rand()*9,rand()<.45?'#e9bb7866':'#7752444d');
        }
    }

    function surface(A,w,metal=false) {
        const lip=w===60?21:w===78?32:25, legs=metal?steel:mahogany;
        A.g.clearRect(0,0,w+2,48);
        for(const x of [3,w-5])panel(A,x,lip+2,5,9,legs);
        panel(A,1,lip-18,w,19,metal?nickel:'#d99856');
        for(let x=3;x<w-8;x+=13)A.vl(x,lip-16,15,metal?'#ffffff28':'#873a364b')
            .hl(x+2,lip-13+hash2(x,w)*9,8,metal?'#f8fff659':'#ffc572');
        panel(A,1,lip,w,5,metal?steel:oak);
        A.hl(2,lip,w-2,metal?glass:gold);
        if(w>=76)for(const u of [7,w-25]){
            panel(A,u,lip,20,8,metal?nickel:oak);
            A.r(u+7,lip+3,7,2,ink).hl(u+8,lip+3,5,metal?glass:gold);
        }
    }
    function mug(A,x,y){
        A.ell(x+1,y+4,5,2,'#291f3c65').r(x+2,y,4,4,ink).r(x-3,y,7,5,steel)
            .r(x-3,y,6,4,paper).ell(x,y,3,1,ivory).hl(x-2,y,5,mahogany).px(x+4,y+1,paper);
    }
    function fileCase(A,x,y,w,h,col){
        panel(A,x,y,w,h,col);
        A.hl(x+2,y+2,w-4,shade(col,.25)).hl(x+3,y+h-2,w-6,shade(col,-.2));
        A.r(x+4,y+3,w-8,5,ink).r(x+5,y+4,w-10,3,ivory).hl(x+6,y+5,w-13,oak)
            .hl(x+7,y+9,w-14,ink).hl(x+8,y+10,w-16,nickel);
    }
    function work(A,e,k){
        const {w,id}=e;
        surface(A,w,k==='INT_MINPOST');
        if(id==='for_desk'){
            panel(A,31,12,36,15,'#3f6862');
            note(A,7,15,17,12);note(A,34,13,14,12);note(A,48,13,13,12,'#eed197',rust);
            A.vl(27,15,9,ink).px(27,14,gold).vl(48,13,12,mahogany).hl(9,23,9,'#c85d40');
            A.r(67,18,8,8,ink).r(68,19,6,6,teal).hl(68,19,6,glass)
                .line(70,18,67,11,rust).vl(71,11,8,ink).line(72,18,74,11,steel).px(72,15,ivory);
        }else if(id==='night_player'){
            // Cassette transport, two tape reels, grille and rewind keys.
            panel(A,7,2,44,19,steel);panel(A,9,4,14,14,ink);
            for(let x=11;x<22;x+=2)for(let y=6;y<17;y+=2)A.px(x,y,steel);
            panel(A,25,5,23,10,teal);A.r(28,7,17,6,ink);
            for(const u of [32,41])A.ell(u,9,2,2,paper).px(u,9,ink);
            for(let x=27;x<=44;x+=4)A.r(x,16,3,3,x===43?rust:nickel);
            note(A,68,11,15,10);
            panel(A,55,7,11,8,mahogany);A.hl(57,9,7,ivory).px(58,12,paper).px(62,12,paper);
        }else if(w===60){
            if(k==='INT_HANA'){
                panel(A,6,6,31,13,teal);
                A.ell(16,12,6,4,'#b84e3a').ell(16,11,5,3,honey).hl(11,12,9,ivory)
                    .line(13,9,17,14,paper).line(15,10,17,12,mahogany).ell(31,13,3,2,nickel).hl(29,13,5,mahogany);
                for(let u=40;u<50;u+=3)A.vl(u,9,9,ink).vl(u,8,4,glass);
                A.line(32,8,27,2,ink).line(27,2,23,6,steel).ell(23,7,5,5,ink)
                    .ell(23,7,4,4,'#73b9ba').line(21,8,24,5,glass).px(20,6,paper);
                crock(A,50,15,rust);
            }else if(k==='INT_DIGSHED'){
                for(let i=0;i<3;i++){
                    const u=4+i*18;
                    panel(A,u,6,17,13,mahogany);
                    A.r(u+2,8,13,9,'#ead292').hl(u+3,15,5,rust);
                    for(let j=0;j<=i;j++)A.ell(u+4+j*4,11+j%2*2,2,1,[teal,oak,steel][i]);
                }
            }else{
                note(A,6,5,28,14,ivory,steel);
                A.line(8,7,30,15,teal).line(9,14,18,10,teal).r(24,11,4,3,rust);
                for(const u of [6,32])for(const v of [6,17])A.ell(u,v,2,1,oak);
                A.hl(40,9,14,mahogany).r(40,8,6,3,steel).hl(40,8,5,nickel)
                    .hl(39,13,15,oak).r(49,12,6,3,mahogany);
                for(let i=0;i<5;i++)A.r(39+i*3,17,3,2,i%2?ink:ivory);
            }
        }else if(w===84){
            note(A,7,11,27,10,'#e0cfac');
            panel(A,43,9,24,13,mahogany);note(A,44,10,10,10);note(A,55,10,10,10,ivory,rust);
            A.r(36,15,7,4,ink).r(38,10,3,6,mahogany).ell(39,10,2,2,rust);
            mug(A,74,13);
        }else{
            panel(A,7,2,27,15,steel);
            A.r(9,4,23,11,ink).line(9,12,17,4,'#52506c').line(12,12,20,4,'#52506c')
                .r(7,17,27,5,steel).hl(7,22,27,ink);
            for(let u=10;u<33;u+=3) A.hl(u,18,2,nickel).hl(u,20,2,nickel);
            if(k==='INT_TRAILER'){
                A.r(9,4,23,11,teal).hl(9,4,23,glass);
                for(let y=6;y<=13;y+=2)A.hl(10,y,9,nickel).hl(22,y,7,y%4?'#ff664e':glass);
                A.r(29,5,6,6,gold).hl(30,7,4,ink).hl(30,9,3,rust);
            }
            note(A,42,11,14,10);mug(A,46,13);
            note(A,59,9,11,11,'#f5ce8d',rust);A.vl(71,12,9,ink).px(71,13,ivory);
        }
    }
    function tea(A,dorm,expecting){
        A.g.clearRect(0,0,28,26);
        for(const s of [-1,1])A.line(14+s*8,12,14-s*8,24,ink).line(14+s*8,12,15-s*8,24,honey);
        A.ell(14,13,13,8,ink).ell(14,12,13,7,oak).ell(14,11,13,7,gold)
            .ell(14,11,11,5,mahogany).ell(14,11,10,4,honey);
        if(!expecting) {
            A.ell(13,8,5,4,ink).ell(12,7,3,3,dorm?steel:gold).hl(9,3,8,ink)
                .r(12,1,2,3,ink).line(8,7,6,4,ink).line(8,8,6,5,gold).px(10,6,paper);
        }
        for(const [x,y] of expecting?[[9,9],[18,11]]:dorm?[[5,9],[7,13],[10,14],[14,14],[18,14],[20,11],[23,10],[20,7],[6,6]]:[[6,10],[20,11]]){
            A.r(x-1,y-4,4,6,mahogany).r(x-1,y-4,3,5,glass).hl(x-1,y-4,3,paper);
            if(expecting&&x===18)A.vl(x,y-3,2,nickel).hl(x-1,y,3,paper);
            else A.r(x,y-2,2,3,'#983626').px(x,y-2,gold);
        }
    }
    // Most of the original furniture has no ID. The FURN footprint and
    // sprite height distinguish e.g. filing cabinets from little tea tables.
    function inventory(A,e,k){
        const {w,d,id}=e;
        if(w===26&&(d===14||k==='INT_TRAILER')&&k!=='INT_BOOTH') {
            if(k==='INT_TRAILER'){
                panel(A,1,16,26,5,oak);note(A,4,9,17,9);note(A,5,6,16,9);
                A.line(6,7,13,11,steel).line(13,11,19,7,steel).px(13,11,rust);
                mug(A,19,5);
            }else if(e.spr.c.height===50){
                A.g.clearRect(0,0,28,50);
                panel(A,1,2,26,47,steel);
                for(let u=0;u<3;u++)fileCase(A,3,6+14*u,22,15,u===0&&id?'#af8050':'#768e98');
                if(id)A.r(5,4,16,3,ivory).hl(6,4,6,rust);
            }else tea(A,k==='INT_DORM',k==='INT_TENT');
        }else if(w===34&&d===16){
            panel(A,1,2,34,24,k==='INT_MASONS'?rust:'#456058');
            panel(A,1,2,34,10,k==='INT_MASONS'?'#ba5442':'#75814d');
            for(const x of [5,28]) {
                A.r(x,2,3,23,mahogany).vl(x,3,21,honey);
                for(const y of [5,12,22])A.px(x+1,y,ivory);
            }
            A.hl(2,13,31,ink);panel(A,14,12,8,7,honey);A.vl(18,14,3,ink);
            if(k==='INT_TENT')miniText(A,'HALE',18,5,ivory,true);
            if(k==='INT_MASONS')A.r(14,6,8,2,paper).r(17,4,2,6,paper);
            if(id==='night_bits'){
                A.r(10,2,16,8,mahogany).hl(10,2,16,gold);
                for(let i=0;i<6;i++)A.ell(12+i*2,5+i%3,1,1,honey).px(12+i*2,4+i%3,paper);
            }
        }else if(w===30&&d===16&&k!=='INT_DIGSHED'){
            panel(A,1,3,30,28,mahogany);A.r(3,5,26,14,ink);
            for(let j=0;j<6;j++){
                const x=4+j*4,h=8+Math.floor(hash2(e.x,j)*6),c=[oak,teal,rust,honey,steel,mahogany][j];
                A.r(x,18-h,3,h,c).hl(x,19-h,3,gold).hl(x,15,3,ivory);
            }
            for(const v of [17,23])panel(A,1,v,30,7,oak);
            for(const x of [3,26])panel(A,x,17,3,13,honey);
            note(A,10,20,12,7);
            if(k==='INT_HOIST')miniText(A,'6',14,21,ink);
        }else if(w===38&&d===12){
            panel(A,1,2,38,51,oak);A.r(4,5,32,45,ink);
            for(let i=0;i<3;i++){
                const y=17+15*i;
                if(k==='INT_HANA'||i===0){
                    for(let j=0;j<4;j++)crock(A,5+j*8,y-1,[teal,mahogany,nickel,oak][(i+j)%4],i%2?gold:nickel);
                }else{
                    panel(A,5,y-10,18,10,i===2?steel:honey);note(A,8,y-8,10,6);
                    crock(A,26,y-1,rust,gold);
                }
                panel(A,3,y,34,4,oak);
            }
        }else if(w===16&&d===12&&k==='INT_DORM'){
            const c=e.x<20?'#8193a0':'#6d794c';
            panel(A,1,1,16,50,steel);panel(A,2,4,14,45,c);
            for(let y=7;y<14;y+=3)A.hl(5,y,8,ink).hl(5,y+1,8,nickel);
            A.r(10,23,4,9,ink).r(11,24,2,5,honey).px(12,30,ivory);
            note(A,4,16,6,7);A.hl(5,43,8,ink);
        }else if(w===22&&d===10&&e.spr.c.height===28){
            for(let i=0;i<2;i++){
                const x=1+11*i,c=i?'#327293':'#708348';
                panel(A,x,7,11,20,c);
                A.r(x+2,5,7,3,ink).hl(x+3,6,4,nickel).line(x+2,12,x+8,21,shade(c,-.35))
                    .line(x+2,21,x+8,12,shade(c,-.35)).hl(x+2,24,7,shade(c,.25)).hl(x+1,9,5,gold);
            }
        }else if(w===16&&d===8&&e.spr.c.height===18){
            for(const x of [1,9]) {
                A.r(x,2,6,14,ink).r(x+1,2,4,12,'#954533').r(x,12,8,5,ink).r(x+1,11,6,4,oak)
                    .hl(x+1,12,5,honey).hl(x+1,3,4,mahogany);
                for(let j=6;j<=10;j+=2)A.hl(x+2,j,3,gold);
            }
        }else if(w===16&&d===8){
            A.ell(9,11,8,8,ink).ell(9,11,7,7,nickel).ell(9,11,6,6,steel);
            for(let j=0;j<3;j++){
                const a=j*Math.PI*2/3;
                A.ell(9+Math.cos(a)*4,11+Math.sin(a)*4,2,2,glass);
            }
            A.ell(9,11,2,2,ink).px(9,11,ivory).vl(8,20,12,nickel).hl(3,34,12,nickel);
        }else if(w===28&&d===12){
            panel(A,1,12,28,21,mahogany);panel(A,2,14,26,18,oak);
            panel(A,2,6,26,13,steel);note(A,6,1,18,10);
            A.r(4,12,21,5,ink).r(7,14,14,6,paper).hl(9,16,9,'#9c9c8e').px(24,10,'#74ff99');
        }else if(w===14&&d===10){
            panel(A,1,2,14,12,mahogany);panel(A,2,3,12,9,'#ae4238');
            panel(A,1,14,14,7,oak);
            for(const u of [3,12])A.px(u,5,gold).px(u,10,gold);
        }else if(w===12&&d===6){
            panel(A,1,2,12,7,oak);A.hl(3,4,8,honey).hl(4,6,6,mahogany);
        }else if(w===16&&d===10){
            panel(A,3,28,12,12,'#b3563f');A.r(2,27,14,4,mahogany).hl(2,27,14,honey);
            for(let j=0;j<9;j++){
                const x=1+2*j,y=8+(j%4)*3;
                A.line(8,29,x,y,ink).line(9,29,x,y+2,j%2?'#537646':'#84a843').vl(x,y+1,5,'#b4c955');
            }
        }
    }

    // Fragments of the wall paintings. The central sun, paired falcons
    // and lotus bands survive in different states down the three shafts.
    function relief(A,x,y,n) {
        const red='#aa543c',blue='#30566b',clay='#935446',leaf='#44877d';
        A.r(x-47,y-16,95,35,clay).r(x-46,y-15,93,32,'#c59363');
        for(const d of [-15,13]){
            A.hl(x-46,y+d+2,93,mahogany);
            for(let j=-45;j<46;j+=5)A.r(x+j,y+d,4,2,j%2?blue:gold);
        }
        for(const s of [-1,1]){
            // Striped wings, long tail feathers and a hooked beak.
            const u=x+18*s;
            A.poly([[u,y+4],[u+5*s,y-1],[u+25*s,y-10],[u+24*s,y-5],[u+11*s,y+4]],blue);
            for(let j=0;j<8;j++){
                const h=y+1-j;
                A.line(u+s*(7+2*j),h,u+s*(12+2*j),h+6,j%3?blue:leaf)
                    .line(u+s*(8+2*j),h,u+s*(13+2*j),h+6,gold);
            }
            A.ell(u,y+3,5,6,blue).ell(u,y-3,4,4,blue)
                .poly([[u-2*s,y-5],[u-7*s,y-2],[u-8*s,y+1],[u-3*s,y-1]],gold)
                .ell(u-s,y-4,2,1,ivory).px(u-2*s,y-4,ink)
                .line(u-4*s,y+2,u,y+7,gold).line(u-3*s,y,u+s,y+5,gold)
                .vl(u,y+7,4,mahogany).hl(u-2,y+11,5,mahogany);
            A.line(u+5*s,y,u+23*s,y-10,mahogany).line(u+6*s,y,u+23*s,y-9,gold);
        }
        A.ell(x,y-2,9,9,mahogany).ell(x,y-2,8,8,gold).ell(x,y-2,7,7,red)
            .ell(x-1,y-4,5,4,'#cd6840').hl(x-3,y-8,5,ivory).r(x-1,y+6,3,6,blue).hl(x-4,y+8,9,blue);
        for(let j=0;j<38;j++) {
            const q=hash2(j,n)*88+x-44,v=hash2(j,n+7)*32+y-15;
            A.hl(q,v,1+hash2(n,j)*5,'#d0b08688');
            if(j<4)A.line(q,v,q+3,v+4,'#532b3866');
        }
        A.hl(x-47,y-7,95,'#311c3077').hl(x-47,y+7,95,'#311c3077');
    }
    function roomAccents(A,m,rand){
        const k=m.key;
        if(k==='INT_SHAFT1'||k==='INT_SHAFT3'){
            const low=k==='INT_SHAFT3';
            relief(A,192,28,low?3:1);
            if(!low){
                for(const u of [106,276,313]){
                    for(let i=-2;i<=2;i++){
                        const x=u+7*i;
                        A.vl(x,30,14,'#71704d').poly([[x,34],[x-3,26],[x+3,26]],'#506c69')
                            .line(x-4,25,x,30,'#c2754e').line(x+4,25,x,30,'#c2754e').px(x,26,ivory);
                    }
                    A.hl(u-16,44,33,mahogany).hl(u-16,45,33,gold);
                }
                // The old excavation mark at left remains visible.
                A.hl(38,37,56,'#a8583e');
            }else{
                for(const x of [14,118,255,359]){
                    A.r(x,12,10,36,'#514045aa').vl(x+1,12,36,'#e0b479').vl(x+8,12,36,'#e0b479');
                    for(let y=17;y<48;y+=8)lozenge(A,x+5,y,2,3,'#bb9565');
                }
                for(const x of [170,209]){
                    A.r(x,86,4,162,'#68434299').vl(x+1,88,157,gold);
                    for(let y=93;y<240;y+=21)A.hl(x,y,4,ink);
                }
            }
        }
        if(k==='INT_SHAFT2'){
            for(const x of [58,172,286]){
                for(let i=-3;i<=3;i++){
                    const u=x+7*i;
                    A.r(u-2,7,6,5,i%2?teal:'#994c3b').hl(u-2,7,6,gold).px(u,10,ivory);
                }
                A.ell(x,32,10,10,'#492e39').ell(x,32,8,8,'#bc845a').ell(x,32,6,6,'#88433d');
                for(const s of [-1,1]){
                    A.line(x+s*7,29,x+s*26,23,gold);
                    for(let i=0;i<6;i++)A.line(x+s*(10+3*i),30-i,x+s*(13+3*i),37-i,i%2?'#c9965c':'#598a81');
                }
            }
        }
        if(k==='INT_HOIST'){
            for(const x of [252,340]){
                A.r(x-3,89,9,5,steel).r(x-3,122,9,5,steel);
                for(const y of [89,122])A.hl(x-3,y,9,nickel).px(x,y+2,ivory);
            }
            for(let x=93;x<193;x+=11)for(const y of [117,137])A.px(x,y,gold);
            for(const u of [20,362]){
                A.vl(u,56,84,ink).vl(u+1,56,84,oak);
                for(let y=61;y<142;y+=18)A.r(u-2,y,6,4,steel).hl(u-2,y,6,gold);
            }
        }
        if(k==='INT_CRAWL'){
            for(const x of [32,111,254,333]){
                A.r(x+3,16,12,37,'#402a3d99').vl(x+4,16,37,honey).vl(x+13,16,37,honey);
                for(let y=20;y<53;y+=10)lozenge(A,x+9,y,3,3,'#69a7a6');
            }
            // A stone fall, confined to the two blocked wings of the crawl.
            for(let j=0;j<110;j++){
                const x=13+(j%2?217:0)+rand()*138,y=rand()>.5?130-rand()**2*16:177+rand()**2*15;
                A.ell(x,y,2,1,'#503548').hl(x-1,y-1,3,'#d6a77d');
            }
        }
        if(k==='INT_MASONS'){
            for(const x of [30,108,251,329]){
                A.r(x+4,15,16,62,'#281f3caa').vl(x+4,15,62,honey).vl(x+19,15,62,honey);
                for(let y=22;y<=73;y+=14){
                    lozenge(A,x+12,y,5,5,teal);lozenge(A,x+12,y,3,3,ivory);lozenge(A,x+12,y,2,2,'#b45633');
                }
                for(let y=28;y<74;y+=14)A.hl(x+7,y,10,gold);
            }
            for(const x of [12,233]){
                for(let u=0;u<135;u+=14){
                    panel(A,x+u,95,13,6,teal);panel(A,x+u,159,13,6,teal);
                    A.hl(x+u+1,100,10,'#82d0bb').hl(x+u+1,159,10,'#69bbb0');
                }
                for(const j of [0,1,2,3,4,5,6]) {
                    A.hl(x+17+rand()*9,103+j*3,10+rand()*8,'#51bec4');
                    A.hl(x+92+rand()*9,103+j*3,8+rand()*8,'#2e8894');
                }
            }
            for(const x of [169,212]) {
                A.vl(x,91,79,'#305974').vl(x+1,91,79,'#e3c07d');
                for(let y=95;y<170;y+=15)lozenge(A,x,y,3,2,teal);
            }
        }
        if(k==='INT_FREIGHT'){
            for(const x of [21,235]){
                for(let u=2;u<64;u+=9)A.r(x+u,12,5,3,nickel).hl(x+u,12,5,glass);
            }
            for(let u=0;u<5;u++)A.vl(11+u*3,2,10+u*5,steel);
        }
        if(k==='INT_LANTERN'){
            for(const x of [41,276]){
                A.ell(x,99,13,4,'#42213666').ell(x,97,11,3,mahogany).ell(x,96,11,3,gold).ell(x,96,9,2,oak);
            }
        }
    }

    function specials(A,e,k){
        const {w,d,id}=e;
        if(id==='dorm_graffiti'){
            // Eleven unpaid days. Each diagonal stroke completes a group of five.
            panel(A,0,2,10,66,oak);
            for(const y of [8,58])A.r(0,y,10,5,mahogany).hl(1,y,8,gold).px(3,y+2,ivory);
            for(const y of [24,34]){
                for(let x=2;x<=8;x+=2)A.vl(x,y,6,ivory);
                A.line(1,y+6,8,y,ivory);
            }
            A.vl(2,44,6,ivory);
        }
        if(id==='dorm_awake'){
            // Head resting on a folded pillow.
            A.ell(15,12,6,6,ink).ell(15,13,5,5,'#ac6448').ell(15,10,5,3,ink)
                .hl(11,14,3,ink).hl(16,14,3,ink).hl(14,16,3,mahogany);
        }
        if(w===28&&d===44){
            A.hl(3,23,24,ivory).hl(3,25,23,'#23192960').vl(5,26,14,'#ffffff40');
            for(let x=8;x<26;x+=5)A.line(x,30,x-3,35,'#351d3a44');
            if(k==='INT_DORM'&&e.x===370){note(A,17,12,9,8);A.hl(17,12,9,rust);}
            if(k==='INT_DORM'&&e.x===40)panel(A,6,40,18,6,'#257461');
        }
        if(k==='INT_TENT'&&w===18){
            panel(A,1,3,18,11,oak);A.ell(12,8,5,5,ink).ell(12,8,3,3,teal)
                .ell(12,8,2,2,ink).px(11,7,glass).hl(3,6,3,gold);
            A.line(10,14,2,40,honey).line(10,15,16,40,honey).hl(7,23,7,mahogany);
        }
        if(k==='INT_TENT'&&w===20){
            panel(A,2,13,18,5,mahogany);
            A.ell(8,12,7,4,steel).ell(8,11,7,3,paper).ell(8,11,5,2,'#6ca6b1').hl(5,10,4,glass);
            crock(A,13,11,'#6fa298');
        }
        if(k==='INT_BOOTH'){
            if(w===26&&!e.spr.flat){
                panel(A,1,13,26,9,oak);panel(A,1,6,17,13,steel);
                A.r(3,9,6,8,ink).r(10,9,6,3,ivory).vl(13,9,3,rust)
                    .ell(13,15,2,2,ink).px(13,14,gold).line(14,6,21,0,nickel);
                for(let u=4;u<9;u+=2)A.vl(u,10,6,steel);
                panel(A,19,4,7,15,teal);A.r(19,2,7,4,rust).hl(19,7,7,paper).vl(21,9,8,glass);
            }else if(w===22&&d===10&&e.spr.c.height===26){
                panel(A,1,9,10,15,'#34749f');panel(A,11,16,12,7,steel);
                A.ell(16,12,5,5,ink).ell(16,14,5,4,nickel).hl(12,11,9,steel).line(19,13,22,10,nickel)
                    .r(12,16,9,2,ink).hl(14,14,4,ivory);
            }
        }
        if(k==='INT_DIGSHED'){
            if(w===46){
                A.ell(11,24,5,5,ink).ell(11,24,3,3,steel).ell(11,24,1,1,honey)
                    .hl(13,20,20,ink).line(28,20,43,10,ink).line(29,20,43,11,honey)
                    .poly([[5,8],[34,8],[27,20],[11,20]],ink).poly([[7,10],[32,10],[26,18],[12,18]],'#557265')
                    .line(10,11,30,11,glass).ell(19,8,14,3,mahogany).ell(19,7,12,3,honey)
                    .line(21,8,26,1,ink).hl(24,1,5,steel);
            }else if(w===18){
                panel(A,1,2,18,12,rust);A.r(6,0,8,3,ink).hl(8,1,4,steel).hl(1,8,18,ink).r(9,7,3,4,gold);
            }else if(w===64){
                panel(A,1,9,64,5,oak);
                for(let j=0;j<6;j++){
                    const x=6+j*10;
                    A.r(x,5,3,32,mahogany).vl(x,5,30,honey).hl(x,17,3,rust).hl(x,19,3,ivory);
                    if(j%3===0)A.poly([[x-4,27],[x+6,27],[x+5,35],[x,40],[x-3,34]],steel)
                        .hl(x-4,27,10,nickel).vl(x-2,29,5,glass);
                    else A.r(x-4,4,11,4,ink).hl(x-3,4,9,nickel).hl(x-1,5,6,steel);
                }
            }else if(w===30&&d===16&&k!=='INT_DIGSHED'){
                A.g.clearRect(0,0,32,26);
                panel(A,0,3,32,19,oak);panel(A,2,5,28,15,steel);
                for(let u=4;u<28;u+=3)A.vl(u,6,13,nickel);
                for(let j=7;j<20;j+=3)A.hl(3,j,25,ink);
                A.r(0,21,32,4,mahogany).hl(1,21,30,honey).r(13,21,6,3,ivory);
            }
        }
        if(k==='INT_MESS'){
            if(w===240&&d===18){
                A.r(2,5,238,11,'#efb366').hl(2,4,237,ivory);
                for(let u=13;u<182;u+=35){
                    A.ell(u,10,7,4,oak).ell(u,9,7,4,paper).ell(u,9,5,3,nickel).ell(u,9,4,2,'#cf8149')
                        .hl(u-1,8,3,'#628451').r(u+11,6,5,7,mahogany).r(u+11,5,4,6,glass).r(u+12,7,3,4,rust);
                }
                note(A,194,4,19,12);note(A,213,4,18,12,paper,rust);
                for(let x=215;x<226;x+=2)for(let y=7;y<15;y+=2)if(hash2(x,y)<.38)A.r(x,y,2,2,steel);
                mug(A,229,6);
            }else if(w===26){
                panel(A,1,9,26,17,oak);for(let i=0;i<3;i++)A.ell(7+7*i,11-i,5,4,mahogany).ell(7+7*i,10-i,4,3,gold).hl(6+7*i,8-i,4,ivory);
                A.poly([[1,10],[13,9],[24,17],[11,19],[2,24]],paper).hl(4,16,14,rust).vl(7,11,10,oak);
            }else if(w===22&&d===12){
                panel(A,2,20,20,7,oak);panel(A,4,6,16,16,steel);
                A.ell(11,6,8,3,ink).ell(11,5,7,2,nickel).r(10,1,3,4,ink).r(7,8,3,11,glass)
                    .hl(5,18,13,nickel).r(10,17,4,4,ink).hl(10,17,4,gold).px(12,20,paper);
            }
        }
        if(k==='INT_TRAILER'){
            if(w===84){
                for(let x=1;x<83;x+=21) {
                    panel(A,x,16,21,20,oak);panel(A,x+2,18,17,16,mahogany);
                    A.r(x+3,19,15,13,oak).hl(x+7,20,7,gold);
                }
                panel(A,1,8,84,10,nickel);panel(A,59,9,21,7,steel);A.vl(69,4,8,ink).hl(65,4,5,steel);
                panel(A,5,1,13,15,ink);A.r(8,7,7,6,mahogany).hl(7,6,9,paper).vl(9,8,3,gold);
                panel(A,20,4,9,11,oak);A.r(22,7,5,5,ivory).hl(22,8,5,mahogany);
                mug(A,37,9);
            }else if(w===18){
                panel(A,1,2,18,38,steel);panel(A,2,3,16,13,glass);panel(A,2,16,16,23,'#dadcc7');
                A.r(4,18,2,10,steel).r(4,8,2,6,steel).r(10,6,6,4,teal).hl(10,7,6,gold);
                note(A,9,20,7,9);
            }
        }
        if(k==='INT_FOREMAN'){
            if(id==='for_sams_notes'){
                A.r(1,11,16,17,ink).ell(9,28,7,3,ink).r(2,12,14,16,steel)
                    .ell(9,27,6,3,steel).r(4,14,3,12,nickel).r(12,15,3,11,'#37435a')
                    .ell(9,12,8,4,ink).ell(9,12,6,3,mahogany).hl(5,11,4,ivory)
                    .hl(10,13,4,nickel).hl(2,19,14,ink).hl(2,20,14,nickel).hl(2,26,14,ink);
                for(let u=5;u<15;u+=3)A.vl(u,10,5,ink);
            }else if(w===22){
                panel(A,1,1,22,34,ink);panel(A,2,5,20,28,steel);panel(A,3,7,18,24,'#344055');
                A.ell(10,17,5,5,ink).ell(10,17,4,4,nickel).ell(10,17,3,3,steel).vl(10,14,3,paper)
                    .r(16,14,3,10,ink).vl(17,15,8,honey).hl(6,26,7,steel);
            }else if(w===14&&d===10&&e.spr.c.height===42){
                panel(A,1,13,14,27,steel);panel(A,2,14,12,25,'#c1ccc7');panel(A,4,18,8,9,steel);
                A.ell(8,8,6,7,teal).ell(8,7,5,6,'#66bbd0').vl(5,4,6,glass).hl(4,9,8,nickel).px(6,20,rust).px(10,20,glass);
            }
        }
        if(k==='INT_DORM'&&w===26&&d===12){
            panel(A,1,5,26,18,steel);panel(A,3,7,18,14,'#529247');
            A.vl(12,8,11,glass).ell(12,13,3,3,glass).ell(12,13,2,2,'#529247')
                .r(6,10,2,3,rust).r(15,15,2,3,paper).px(8,14,ivory).r(22,9,3,4,ink).px(23,17,gold);
        }
        if(k==='INT_MAQAM'&&w===76){
            // Little strips of cloth knotted by different hands to the railing.
            for(const [x,c] of [[8,'#f25e3b'],[29,'#50b89e'],[48,paper],[66,'#4c90cb']]){
                A.line(x,54,x-3,63,c).line(x+1,54,x+4,60,c).r(x-1,53,4,4,c).hl(x-1,54,4,shade(c,.6));
            }
            for(let x=20;x<62;x+=8)lozenge(A,x,28,2,1,gold);
            for(const x of [2,74]) A.ell(x,12,2,2,honey).px(x,11,paper);
        }
    }

    function detail(A,m,rand){
        roomAccents(A,m,rand);
        for(const e of m.ents){
            if(!e.spr||e.spr.flat)continue;
            const P=pa(e.spr.c.getContext('2d')), {w,d}=e;
            if((w===60&&d===18)||(d===22&&[76,80,84,88].includes(w))||e.id==='for_desk')work(P,e,m.key);
            else inventory(P,e,m.key);
            specials(P,e,m.key);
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
                if (key === 'INT_DORM') {
                    for (const x of [92, 470]) {
                        roomLight(m, x, 29, 112);
                    }
                }
                break;
            case 'INT_MAQAM':
                tiles(A, w, h, rand, true);
                break;
            case 'INT_FOREMAN': case 'INT_BOOTH':
                tiles(A, w, h, rand, false);
                break;
            case 'INT_MINPOST': case 'INT_DIGSHED': case 'INT_WORKSHOP':
                concrete(A, w, h, rand, key === 'INT_MINPOST');
                break;
            case 'INT_SHAFT1': case 'INT_SHAFT2': case 'INT_SHAFT3':
                shaft(A, m, rand);
                break;
            case 'INT_HOIST': case 'INT_CRAWL': case 'INT_MASONS':
                detail(A,m,rand);
                painted.add(m);
                return;
            default: return;
        }
        indoor(A,m,rand);
        frame(A, w, h, m.dark);
        furnishings(A, m);
        detail(A,m,rand);
        painted.add(m);
    }

    return {dress, animate};
})();
