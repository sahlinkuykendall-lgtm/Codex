// Roadside and camp artwork for the Giza map. New details are scenery only.
const GizaDetails = (() => {
    const ink = '#302339', gold = '#fac15c', cream = '#fff1b0', copper = '#b35d39';
    const warm = (x, y, r) => ({ x, y, r, far: Math.round(r * 1.7), c: '#ffb45c' });

    function sprite(w, h, paint, edge = ink) {
        const [c, g] = mk(w, h);
        paint(pa(g));
        if (edge) outline(c, edge);
        return { c, ox: -Math.floor(w / 2), oy: 1 - h };
    }

    function datePalm(seed, fruit) {
        const R = rng('dates' + seed), lean = Math.round(R() * 15 - 7);
        const cx = 48 + lean, cy = 26 + Math.floor(R() * 12);
        return sprite(96, 96, A => {
            // Scalloped scars of old fronds wrap around the curved trunk.
            for (let y = 93; y >= cy; y--) {
                const t = (93 - y) / (93 - cy), x = Math.round(48 + lean * t * t);
                const w = y > 89 || y < cy + 13 ? 5 : 3 + (y % 5 === 0 ? 1 : 0);
                A.hl(x - w, y, 2 * w + 1, '#704046').hl(x - w, y, w + 2, '#ba6a3f');
                if (y % 5 === 0) A.hl(x - w, y, w, '#ffbc61').hl(x, y, w, '#975036');
                else if (y % 5 === 4) A.hl(x - w + 2, y, w + 1, '#824234');
                else A.hl(x - w, y, 2, '#de904a').px(x + 1, y, '#934e39');
            }
            A.ell(cx, cy + 4, 7, 6, '#73363a');
            const leaf = ['#193646', '#155553', '#167161', '#2d9264', '#64ac53', '#accc56', '#ede177'];
            // Arcing ribs with cut leaflets, layered from the back to the front.
            function frond(dx, dy, arch, tone) {
                const sign = Math.sign(dx), n = Math.max(10, Math.abs(dx * 0.6) | 0);
                const jitter = Math.round(R() * 5 - 2);
                for (let i = n; i >= 0; i--) {
                    const t = i / n, q = 4 * t * (1 - t);
                    const x = Math.round(cx + dx * t), y = Math.round(cy + (dy + jitter) * t - arch * q);
                    const len = Math.floor(1 + q * (4 + R() * 5));
                    const u = x + sign * Math.round(len * 0.65);
                    A.line(x, y + 1, u, y + len, leaf[0]).line(x, y, u, y + len - 1, leaf[tone - 1]);
                    A.line(x, y - 1, u, y + len - 2, leaf[tone]).line(x, y - 1, x + sign * 3, y + 1, leaf[tone + 1]);
                    if (t > 0.3 && t < 0.8) A.hl(x - 1, y - 2, 3, leaf[tone + 2]);
                }
            }
            for (const s of [-1, 1]) {
                frond(24 * s, -13, 7, 2);
                frond(33 * s, 15, 12, 2);
                frond(17 * s, 28, 10, 2);
                frond(36 * s, 1, 11, 3);
                frond(12 * s, -18, 3, 4);
                frond(30 * s, 20, 14, 3);
                frond(9 * s, 24, 8, 3);
                frond(26 * s, -3, 6, 4);
            }
            if (fruit) for (const x of [cx - 9, cx + 5]) {
                A.line(cx, cy, x, cy + 5, '#734033').ell(x, cy + 8, 5, 6, '#803132');
                for (let j = 0; j < 4; j++) for (let i = j % 2; i < 4; i++) {
                    const xx = x - 4 + 2 * i + j % 2, y = cy + 3 + j * 3;
                    A.r(xx, y, 2, 2, i === 3 ? copper : '#f29531').px(xx, y, '#ffdb60');
                }
            }
        }, '#243045');
    }

    function tuft(seed, lush) {
        const R = rng('tuft' + seed);
        const p = lush ? ['#254452', '#156054', '#278667', '#77b955', '#c3d768']
                       : ['#6b4435', '#825a33', '#a7803a', '#caa347', '#f7dc76'];
        return sprite(30, 22, A => {
            for (let i = 0; i < 12; i++) {
                const side = (i % 2) * 2 - 1, x = 15 + Math.round(3 * R() * side);
                const y = 17 - Math.floor((3 + R() * (lush ? 11 : 7)) * (1 - i / 20));
                const u = x + side * Math.round(R() * 9);
                A.poly([[x - 3, 19], [u, y], [x + 3, 19]], p[i % 3 + 1]);
                A.line(u, y, x - 1, 17, p[3 + i % 2]).line(x, 17, x + 1, 19, p[0]);
            }
            A.hl(7, 20, 14, p[1]).hl(10, 19, 8, p[2]).hl(6, 18, 3, p[3]).hl(19, 18, 3, p[4]);
            if (R() < 0.4) for (let i = 0; i < 3; i++) {
                const x = 9 + i * 4, y = 5 + R() * 6 | 0;
                A.line(x, y, 14, 17, p[1]).ell(x, y, 1, 1, '#e25336').hl(x - 1, y - 1, 2, gold);
            }
        }, lush ? '#324344' : '#906040');
    }

    function pricklyPear(seed) {
        const R = rng(seed);
        return sprite(34, 34, A => {
            function pad(x, y, r, h) {
                A.ell(x, y, r, h, '#164555').ell(x - 1, y - 1, r - 1, h - 1, '#228361')
                    .ell(x - 2, y - 2, r - 2, h - 2, '#72ac4a').hl(x - 2, y - h, 4, '#ccd968');
                for (let k = 0; k < 4; k++) A.px(x - 2 + k % 2 * 3, y - 4 + k * 2, k % 2 ? '#2c6545' : '#e5e58e');
            }
            pad(18, 24, 5, 7);
            pad(11, 16, 5, 7);
            pad(25, 16, 5, 7);
            pad(21, 10, 4, 6);
            for (const [x, y] of [[10, 8], [21, 3], [28, 9]]) {
                if (R() < 0.25) continue;
                A.ell(x, y, 2, 2, '#c52f55').hl(x - 2, y - 1, 5, '#ff7663').hl(x - 1, y - 2, 2, cream);
            }
        }, '#243044');
    }

    function post(A, x, y, h) {
        A.r(x - 2, y, 5, h, '#663441').r(x - 2, y, 3, h, copper).vl(x - 2, y, h, '#ec9948');
        for (const v of [y + 2, y + h - 8]) A.r(x - 3, v, 7, 5, '#673840')
            .hl(x - 3, v, 6, cream).hl(x - 3, v + 2, 6, gold);
    }

    function lantern(A, x, y) {
        A.r(x - 3, y - 4, 7, 9, '#bf4c24').r(x - 2, y - 3, 5, 7, '#ff982b')
            .r(x - 1, y - 3, 3, 7, '#ffffad').vl(x, y - 2, 4, '#ffffff');
        for (const v of [y - 6, y + 4]) A.r(x - 4, v, 9, 2, '#663036').hl(x - 3, v, 6, gold);
        A.hl(x - 2, y - 7, 5, '#b2612d').px(x, y + 6, gold);
    }

    function add(m, x, y, spr, light, sortY = y) {
        m.ents.push({ x, y, w: 0, d: 0, spr, sortY, light, gizaDecor: true });
    }

    // Lamps and banners hung high enough to keep the path readable as the player passes.
    function lights(m, left, right, y) {
        const w = right - left;
        const wire = sprite(w + 2, 35, A => {
            const sag = t => Math.round(2 + 52 * t * (1 - t));
            for (let x = 1; x <= w; x++) A.px(x, sag(x / w), '#56323c');
            const colors = ['#11b5ad', '#ec5937', '#ed9f26', '#11b5ad', '#ec5937', '#ed9f26'];
            for (let i = 1; i <= 11; i++) {
                const x = Math.round(w * i / 12), v = sag(i / 12);
                if (i % 2) {
                    const c = colors[(i - 1) / 2];
                    A.poly([[x - 5, v], [x + 5, v], [x - 1, v + 12]], c)
                        .line(x - 4, v + 1, x - 1, v + 9, shade(c, -0.3)).hl(x - 3, v + 2, 6, cream);
                } else {
                    A.vl(x, v, 5, '#73413a');
                    if (i === 6) lantern(A, x, v + 9);
                    else A.r(x - 2, v + 3, 5, 5, gold).r(x - 1, v + 3, 3, 4, '#ffffbd').hl(x - 1, v + 8, 3, copper);
                    add(m, left + x, y - 54 + v + (i === 6 ? 9 : 5), null, warm(0, 0, i === 6 ? 36 : 20));
                }
            }
        });
        add(m, left, y - 20, { ...wire, ox: 0, noShadow: true }, null, y - 54);
        for (const [x, s] of [[left, 1], [right, -1]]) {
            const spr = sprite(36, 60, A => {
                post(A, 18, 2, 56);
                A.r(18 + (s < 0 ? -15 : -2), 12, 18, 3, copper).line(18, 12, 18 + 14 * s, 12, gold);
                A.line(18, 22, 18 + 8 * s, 14, '#79433a').vl(18 + 12 * s, 15, 6, ink);
                lantern(A, 18 + 12 * s, 26);
                A.r(15, 27, 7, 8, '#1b635b').hl(15, 28, 6, '#4dd7b7').hl(15, 33, 6, gold);
            });
            add(m, x, y, spr, warm(12 * s, -33, 52), y - 56);
        }
    }

    function sign() {
        return sprite(86, 47, A => {
            for (const x of [12, 74]) post(A, x, 3, 42);
            A.r(2, 6, 82, 29, '#783738').r(2, 6, 82, 26, copper).hl(2, 6, 82, '#ffce64')
                .r(4, 8, 78, 23, gold).r(5, 9, 76, 21, '#16384b').r(6, 10, 74, 18, '#11505c')
                .hl(6, 10, 74, '#298078').hl(6, 27, 74, '#24746a');
            A.ell(19, 16, 5, 5, '#e7642d').ell(19, 15, 4, 4, '#ffbc43');
            for (const [x, h] of [[17, 9], [27, 14]]) {
                A.poly([[x - h, 26], [x, 26 - h], [x + h, 26]], '#984537')
                    .poly([[x - h, 26], [x, 26 - h], [x + 3, 26]], '#f2a53c')
                    .line(x - h, 26, x, 26 - h, cream).hl(x - 3, 23, 4, gold);
            }
            const glyphs = [[31,32,32,32,39,33,33,33,31], [14,4,4,4,4,4,4,4,14],
                [63,1,2,4,8,8,16,32,63], [12,18,33,33,33,63,33,33,33]];
            glyphs.forEach((rows, i) => rows.forEach((bits, y) => {
                for (let x = 0; x < 6; x++) if (bits & (32 >> x)) A.r(43 + 9 * i + x, 14 + y, 2, 2, y > 4 ? gold : cream);
            }));
            for (const x of [3, 81]) for (const y of [7, 30]) A.r(x, y, 2, 2, ink).px(x, y, cream);
            A.r(37, 2, 12, 4, ink).hl(37, 2, 12, gold).r(39, 5, 8, 2, '#fff287');
        });
    }

    // The supply lorries retain their footprint. The rear canvas is laced to the bed.
    function truck() {
        return sprite(160, 77, A => {
            const blue = '#276388', metal = '#5f6b84', navy = '#1e3855', bright = '#80d8dc';
            A.r(5, 47, 143, 17, navy).r(2, 53, 155, 7, ink).r(4, 58, 151, 3, metal);
            for (let x = 12; x <= 105; x += 14) A.r(x, 54, 10, 3, '#485168').px(x, 54, cream);
            A.r(3, 12, 98, 40, '#85513c').r(5, 7, 94, 34, '#b37c4c').r(8, 4, 88, 18, '#d49c5c');
            A.r(10, 3, 84, 4, '#f0bd78').hl(11, 3, 79, cream);
            for (let x = 6; x < 97; x += 19) {
                A.r(x, 7, 16, 34, '#d4a064').r(x + 2, 6, 12, 24, '#ebba7c').hl(x + 3, 6, 9, '#ffe397');
                A.poly([[x + 15, 14], [x + 17, 41], [x + 4, 41]], '#bc8556')
                    .line(x + 6, 35, x + 12, 22, '#f3c67e').line(x + 10, 39, x + 16, 20, '#a26e44');
                A.vl(x - 1, 11, 29, '#f9cd85').vl(x - 2, 12, 29, '#85513c');
            }
            A.r(3, 42, 98, 10, '#275161').hl(3, 42, 98, '#347e85').hl(3, 51, 98, bright);
            for (let x = 4; x < 100; x += 16) A.r(x, 41, 3, 11, navy)
                .vl(x, 42, 9, metal).line(x + 1, 49, x + 7, 39, '#764240').line(x + 7, 39, x + 16, 49, '#764240')
                .line(x + 2, 49, x + 7, 40, '#f9d98c').line(x + 7, 40, x + 15, 49, '#f9d98c').px(x + 7, 39, ink);
            // Cab, door, steps and louvres.
            A.r(105, 11, 31, 46, navy).r(107, 9, 27, 4, bright).r(106, 11, 28, 43, blue)
                .hl(106, 11, 29, '#438eac').hl(109, 8, 22, cream)
                .poly([[132, 11], [136, 13], [142, 34], [132, 34]], '#4da2ad')
                .line(135, 14, 140, 32, '#c6efdf').r(130, 32, 24, 23, blue)
                .r(130, 32, 22, 4, '#3f96a2').hl(132, 32, 20, bright)
                .r(107, 14, 23, 42, navy).r(108, 15, 21, 40, '#3885a1')
                .r(109, 16, 19, 17, navy).r(110, 17, 17, 14, '#32617c')
                .poly([[110, 17], [126, 17], [113, 30], [110, 30]], '#77cecf')
                .line(116, 17, 110, 23, '#d3f2cb').line(126, 20, 117, 29, '#77cecf')
                .vl(122, 17, 14, navy).hl(108, 35, 21, bright).r(110, 37, 5, 2, ink).hl(110, 37, 4, cream)
                .r(106, 43, 47, 2, gold).hl(106, 45, 47, cream).r(109, 48, 18, 4, blue)
                .hl(107, 55, 22, metal).hl(106, 57, 24, bright)
                .r(133, 20, 4, 8, ink).vl(134, 21, 5, bright).line(134, 27, 127, 31, navy)
                .r(150, 37, 5, 8, navy).r(152, 38, 3, 5, cream).r(151, 48, 4, 8, ink)
                .r(151, 55, 7, 5, metal).hl(151, 55, 7, bright).r(2, 54, 6, 4, '#d44937').hl(3, 54, 4, gold);
            for (let i = 0; i < 5; i++) A.vl(133 + i * 3, 38, 4, navy);
            A.r(101, 12, 3, 40, metal).vl(101, 12, 37, '#bec5be').hl(101, 11, 4, ink);
            for (const x of [20, 43, 141]) {
                A.ell(x, 62, 12, 12, '#17182a').ell(x, 63, 9, 9, '#383749')
                    .ell(x, 63, 7, 7, '#151e32').ell(x, 63, 5, 5, metal)
                    .ell(x - 1, 62, 4, 4, '#a9aea8').ell(x, 63, 3, 3, navy).ell(x, 63, 1, 1, '#d6d6be');
                for (let t = 0; t < 12; t++) A.r(x + Math.cos(t * Math.PI / 6) * 10 - 1, 62 + Math.sin(t * Math.PI / 6) * 10, 2, 2, '#454054');
                A.hl(x - 7, 50, 14, '#638da0').hl(x - 6, 49, 12, bright);
            }
        });
    }

    // Layered tool chests, rolled survey plans, and a brass tripod.
    function supplies() {
        return sprite(64, 42, A => {
            const box = (x, y, color) => {
                A.r(x, y, 27, 17, ink).r(x + 1, y + 1, 25, 15, color)
                    .r(x + 1, y + 1, 25, 4, shade(color, 0.35)).hl(x + 1, y + 1, 23, cream)
                    .hl(x + 1, y + 6, 25, '#593044').r(x + 6, y + 14, 14, 2, shade(color, -0.23));
                for (const u of [x + 4, x + 21]) A.r(u, y + 1, 2, 15, '#563043').r(u, y + 6, 2, 3, gold);
                A.r(x + 10, y + 9, 7, 3, ink).hl(x + 10, y + 9, 7, '#f7dc99');
            };
            box(8, 16, '#ad673d');
            for (let j = 0; j < 2; j++) {
                const y = 11 + j * 4;
                A.r(6, y, 24, 4, '#c99364').hl(6, y, 24, cream).ell(30, y + 1, 2, 2, '#744135')
                    .ell(30, y + 1, 1, 1, '#ffdb8a').vl(11, y, 4, '#ac4544').vl(25, y, 4, '#ac4544');
            }
            for (const dx of [-9, 1, 10]) A.line(50, 10, 50 + dx, 32, '#713040').line(51, 10, 51 + dx, 32, '#eb9952');
            A.r(46, 5, 9, 6, copper).hl(46, 5, 9, gold).r(43, 2, 14, 4, '#775042')
                .hl(43, 2, 14, gold).r(55, 1, 4, 6, ink).vl(57, 2, 4, '#66dfdd');
            box(24, 23, '#256c71');
            lantern(A, 38, 16);
        });
    }

    function ministryCar() {
        return sprite(104, 49, A => {
            const white = '#fff3d3', grey = '#b4aca2', trim = '#5e6677', glass = '#28506c';
            A.r(9, 9, 64, 29, grey).r(11, 7, 59, 28, white).r(70, 19, 30, 17, grey)
                .poly([[65, 7], [73, 7], [84, 19], [65, 19]], white).line(72, 8, 80, 18, trim)
                .r(9, 19, 89, 12, white).hl(77, 19, 21, '#fff9ee')
                .r(8, 32, 92, 6, trim).r(8, 38, 92, 2, ink).r(6, 33, 6, 4, grey).r(94, 33, 8, 4, grey)
                .r(14, 4, 54, 2, trim).hl(14, 4, 54, grey).r(19, 5, 2, 2, ink).r(63, 5, 2, 2, ink);
            for (const x of [13, 33, 53]) {
                A.r(x, 10, 18, 12, trim).r(x + 1, 11, 16, 10, glass)
                    .poly([[x + 1, 11], [x + 12, 11], [x + 1, 21]], '#76c4d0')
                    .line(x + 4, 20, x + 14, 11, '#71a4b2').vl(x - 2, 23, 8, grey);
                if (x > 13) A.hl(x, 24, 5, trim);
            }
            A.r(10, 27, 87, 2, '#9f4432').hl(10, 26, 87, '#f5b062').vl(72, 21, 11, grey)
                .r(96, 22, 4, 5, trim).r(97, 23, 3, 3, cream).hl(96, 28, 4, copper)
                .r(9, 23, 3, 6, '#bd3f34').hl(9, 23, 3, gold)
                .r(72, 16, 5, 6, trim).hl(73, 16, 4, white).r(4, 16, 5, 16, ink).vl(5, 18, 12, trim);
            for (const x of [23, 83]) {
                A.ell(x, 37, 10, 10, ink).ell(x, 37, 8, 8, '#403d4b').ell(x, 37, 6, 6, ink)
                    .ell(x, 37, 4, 4, grey).ell(x, 37, 2, 2, trim).hl(x - 2, 33, 4, white);
            }
        });
    }

    // Fringed woven mat in the workers' yard.
    function rug() {
        return sprite(132, 76, A => {
            const teal = '#285361', red = '#ac473b', sand = '#f0b76b';
            for (let y = 2; y < 74; y += 3) A.hl(y % 2, y, 131, '#c68556');
            A.r(5, 1, 122, 74, '#784039').r(6, 2, 120, 72, red).r(9, 4, 114, 68, sand)
                .r(10, 5, 112, 66, teal).r(15, 10, 102, 56, sand).r(16, 11, 100, 54, '#a34338');
            for (let x = 17; x <= 116; x += 7) for (const y of [7, 68]) A.ell(x, y, 1, 1, sand);
            for (let y = 14; y <= 62; y += 8) for (const x of [12, 119]) A.ell(x, y, 1, 1, sand);
            for (const x of [34, 66, 98]) for (const [r, c] of [[16,'#c35a41'],[12,'#d58345'],[10,teal],[5,sand],[3,red]]) {
                A.poly([[x - r, 38], [x, 38 - r], [x + r, 38], [x, 38 + r]], c);
            }
            for (let y = 13; y < 64; y += 3) A.soft(17, y, 98, 1, '#fff2b1', 0.08);
        }, null);
    }

    // Painted boards on the verge, away from the bus lane. Colour echoes
    // the canvas of the tents, survey stakes and Ministry vehicles.
    function fingerpost(name,dir,face){
        const font='bold 9px Verdana, Tahoma, sans-serif', n=Txt.width(name,font)+20;
        return sprite(n+2,38,A=>{
            const x=Math.floor(n/2);
            A.ell(x,34,8,2,'#80513977').r(x-2,3,5,32,ink).r(x-1,4,3,30,'#986038')
                .vl(x-1,5,28,'#ffc175').hl(x-1,33,3,'#492f34').r(x-3,29,7,3,ink).hl(x-2,29,5,gold);
            const left=dir<0?7:2,right=dir<0?n-1:n-6;
            A.r(left,4,right-left,14,face).hl(left,4,right-left,cream).hl(left,17,right-left,ink);
            if(dir<0) A.poly([[1,11],[7,4],[8,17]],face).line(1,11,7,4,cream);
            else A.poly([[n-7,4],[n,11],[n-7,17]],face).line(n-7,4,n,11,cream);
            Txt.draw(A.g,name,dir<0?11:6,5,{col:'#fff6d0',font});
            A.px(left+1,10,gold).px(right-2,10,gold);
        });
    }
    function dress(m) {
        if (m.ents.some(e => e.gizaDecor)) return;
        const shrubs = {}, lorry = truck();
        // Anonymous roadside trees are anchored at their tile's foot. Keep the
        // whitewashed bed, red sash and watering can of Miriam's palm intact.
        const trees = new Set(m.camp.trees.map(([x, y]) => (x * TILE + 16) + ',' + (y * TILE + 28)));
        for (const e of m.ents) {
            if (!e.spr || !e.spr.c) continue;
            const c = e.spr.c;
            if ((!e.id && trees.has(e.x + ',' + e.y)) || /^(d_palm|c1f_datepalm|fl_cactus$)/.test(e.id)) {
                e.spr = { ...e.spr, ...datePalm(e.x + '-' + e.y, /^c1f_/.test(e.id)) };
            } else if (/^d_cact/.test(e.id)) {
                e.spr = { ...e.spr, ...pricklyPear(e.id) };
            } else if (e.id === 'd_truck1' || e.id === 'd_truck2') {
                e.spr = { ...e.spr, c: lorry.c, ox: 0, oy: -20, footShadow: true };
            } else if (e.id === 'inspector') {
                e.spr = { ...e.spr, c: ministryCar().c, ox: -4, oy: -17, footShadow: true };
            } else if (!e.id && e.spr.noShadow && c.width === 22 && c.height === 18) {
                const lush = Math.hypot(e.x - 256, e.y - 480) < 220 || hash2(e.x, e.y) < 0.5;
                const key = (lush ? 'g' : 's') + Math.floor(hash2(e.y, e.x) * 10);
                e.spr = shrubs[key] || (shrubs[key] = tuft(key, lush));
            }
        }
        for (const [x,y,name,dir,col] of [
            [1213,936,'TENTS',-1,'#87452d'], [1195,1070,'CREW',-1,'#22635c'],
            [1356,1171,'TRENCH A',1,'#8d4227'], [1363,1722,'MINISTRY',1,'#28516b'],
            [616,1504,'RAIL',-1,'#78513c']
        ])add(m,x,y,fingerpost(name,dir,col),warm(0,-28,31));
        const kit = supplies();
        for (const [x, y] of [[1019,1416],[997,459],[GizaRoad.east(1977),924]]) {
            add(m, x, y, kit, warm(6, -25, 47), y - 31);
        }
        add(m, 528, 1015, { ...rug(), flat: true }, null, -1e9);
        lights(m, 473, 617, 897);
        lights(m, 1216, 1344, 1293);
        add(m, 1401, 1355, sign(), warm(0, -40, 45), 1320);
        for (const [x, y] of [[1184,1308],[1209,1295],[1349,1298],[1433,1358],[1475,1376],[1130,1428],[1146,1430],
            [476,901],[610,901],[709,989],[740,997]]) {
            add(m, x, y, tuft(x, true));
        }
    }
    return { dress };
})();
