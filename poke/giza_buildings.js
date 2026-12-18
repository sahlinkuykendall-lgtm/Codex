// Giza exterior art. Local coordinates start at the original footprint.
// Draw once at camp creation. Preserve the old sprite metadata, in particular
// the collision rectangles, the shaft light and the loose seal on the find store.
const GizaBuildings = (() => {
    const ink = '#392941', shadeWood = '#673d3d', wood = '#aa6041', copper = '#e39653',
        honey = '#ffcf73', white = '#fff9db', teal = '#26777d', deep = '#22435c', blue = '#4eafa8',
        red = '#b1433a', berry = '#873c43', coal = '#201e34';

    // The winged sun on the expedition's cloth and on the stone lintel.
    function disk(A, x, y, k) {
        for (const s of [-1, 1]) {
            const f = i => x + s * Math.round(i * k);
            for (let n = 0; n < 3; n++) {
                const a = f(23 - n * 4), b = f(10 - n), v = y - 5 + n * 4;
                A.poly([[f(2), y + n * 2], [b, v + 1], [a, v - 1], [a, v + 1], [b, v + 4], [f(2), y + 3 + n * 2]], deep);
                A.line(b, v + 1, a, v - 1, blue).line(f(4), y + n * 2, b, v + 1, teal);
            }
        }
        A.ell(x, y, 6, 6, shadeWood).ell(x, y, 5, 5, '#ffdb73').ell(x, y, 4, 4, '#c14d39');
        A.ell(x - 1, y - 1, 3, 3, '#f8863f').hl(x - 2, y - 3, 3, white);
    }

    function pole(A, x, y, h) {
        A.r(x - 1, y, 4, h, ink).r(x, y, 2, h - 1, wood).vl(x, y + 1, h - 4, copper);
        A.r(x - 1, y + 3, 4, 3, shadeWood).hl(x - 1, y + 3, 3, honey).hl(x - 1, y + h - 4, 3, copper);
    }

    function rope(A, x, y, u, v) {
        A.line(x + 1, y, u + 1, v, shadeWood).line(x, y, u, v, '#f6cd88');
        A.r(u - 1, v - 3, 3, 5, shadeWood).hl(u - 2, v - 3, 4, copper).hl(u - 1, v - 1, 3, honey);
    }

    function textile(A, x, y, w) {
        A.r(x, y, w, 7, berry).hl(x, y, w, honey).hl(x, y + 6, w, ink);
        A.r(x, y + 2, w, 3, teal);
        for (let i = x + 4; i < x + w - 3; i += 9) {
            A.poly([[i - 3, y + 3], [i, y + 1], [i + 3, y + 3], [i, y + 6]], honey).px(i, y + 3, red);
        }
    }

    function fabricWindow(A, x, y, w) {
        A.r(x - 3, y - 2, w + 6, 20, '#ab644b').r(x - 2, y - 1, w + 4, 17, berry);
        A.r(x, y, w, 14, '#ec7441').r(x + 3, y, w - 7, 13, '#ffbb50').r(x + 5, y + 3, w - 11, 9, '#ffe889');
        A.hl(x, y + 13, w, copper).vl(x + (w >> 1), y, 14, berry).hl(x, y + 7, w, red);
        A.r(x - 3, y - 4, w + 6, 5, shadeWood).r(x - 2, y - 4, w + 4, 4, copper).hl(x - 1, y - 4, w + 2, white);
        for (const u of [x + 3, x + w - 5]) A.r(u, y - 5, 2, 7, shadeWood).vl(u, y - 4, 4, wood);
    }

    function fly(A, x, y, w) {
        const l = x - w / 2, r = l + w;
        for (const i of [l + 5, r - 5]) pole(A, i, y - 35, 35);
        A.poly([[l + 6, y - 43], [r - 6, y - 43], [r, y - 33], [l, y - 33]], deep);
        A.poly([[l + 8, y - 42], [r - 8, y - 42], [r - 2, y - 34], [l + 2, y - 34]], teal);
        A.hl(l + 7, y - 43, w - 14, blue).hl(l + 1, y - 34, w - 2, blue);
        for (const s of [-1, 1]) {
            for (let k = 0; k < 3; k++) A.line(x + s * (5 + k * 2), y - 42, x + s * (6 + k * 3), y - 35, k === 0 ? blue : '#328b8a');
        }
        textile(A, l, y - 33, w);
        for (const i of [l + 1, r - 3]) A.r(i, y - 26, 2, 6, red).hl(i - 1, y - 21, 4, honey);
    }

    // The tied-back canvas, brocade lining, sill and narrow strip of carpet.
    function flap(A, x, y) {
        A.r(x - 16, y - 37, 32, 36, ink).r(x - 13, y - 33, 26, 30, '#652937');
        A.r(x - 11, y - 28, 22, 24, '#ad4037').r(x - 7, y - 25, 14, 20, '#e16f32');
        A.r(x - 6, y - 21, 12, 15, '#ffae41').r(x - 5, y - 15, 10, 10, '#ffdf7c');
        A.r(x - 13, y - 5, 26, 5, red).hl(x - 12, y - 5, 24, honey).hl(x - 13, y - 1, 26, honey);
        for (const s of [-1, 1]) {
            const f = i => x + s * i;
            A.poly([[f(5), y - 34], [f(18), y - 31], [f(17), y - 14], [f(21), y - 2], [f(10), y - 2], [f(13), y - 14]], berry);
            A.poly([[f(5), y - 30], [f(16), y - 30], [f(15), y - 14], [f(18), y - 3], [f(12), y - 3], [f(14), y - 14]], '#cf513d');
            A.line(f(6), y - 28, f(13), y - 14, honey).line(f(13), y - 14, f(10), y - 3, copper);
            A.r(f(15) - 3, y - 14, 6, 2, honey).hl(f(15) - 3, y - 14, 4, white);
        }
    }

    // Wide tensioned fly sheets. The seams bend where the fabric is slack.
    function marquee(A, w, d, windows, mess) {
        const x = w / 2, b = d - 1, y = b - 38, peak = y - 36, back = peak - 48;
        const p = mess ? ['#e0d795','#c2bf79','#a4a665','#7a865a','#5e6a50','#3d4c49'] :
                         ['#fff9d6','#ffeaad','#efc17c','#d19457','#ab6350','#84434a'];
        const l = 6, r = w - 6;
        // Wall in the shade of the fly.
        A.r(l, y - 6, w - 12, 44, p[3]).r(l, y + 6, w - 12, 29, p[2]).r(l, b - 5, w - 12, 5, p[4]);
        for (let i = l; i < r - 10; i += 13) {
            A.poly([[i, y], [i + 6, b - 6], [i + 1, b - 5]], p[3]);
            A.poly([[i + 7, b - 5], [i + 10, y + 8], [i + 10, b - 5]], p[1]);
        }
        A.poly([[l, y + 4], [x, peak - 3], [r, y + 4]], p[2]);
        A.poly([[l + 12, y], [x, peak + 1], [x, y + 6]], p[1]);
        A.poly([[x, peak], [r - 2, y], [r - 2, y + 6], [x + 14, peak + 16]], p[3]);
        A.vl(x, peak + 3, 24, p[4]);
        for (const s of [-1, 1]) {
            const f = i => x + s * Math.round((x - 1) * i);
            const edge = f(1), sun = s < 0;
            // The long roof slopes break into panels and triangular folds.
            for (let i = 0; i < 4; i++) {
                const a = back + i * 12, z = y - 48 + i * 12;
                const pts = [[x, a], [f(.5), z - 23], [edge, z], [edge, z + 13], [f(.5), z - 10], [x, a + 13]];
                A.poly(pts, p[sun ? 1 : 2]);
                A.poly([[x, a], [f(.46), z - 24], [edge, z], [f(.49), z - 18], [f(.15), a + 5]], p[sun ? 0 : 1]);
                A.poly([[edge, z], [edge, z + 12], [f(.65), z - 5], [f(.92), z + 3]], p[sun ? 2 : 3]);
                A.line(x, a, f(.5), z - 23, p[sun ? 2 : 3]).line(f(.5), z - 23, edge, z, p[sun ? 2 : 3]);
            }
            A.line(edge, y - 47, edge, y, p[4]);
            A.line(f(.75), y - 55, f(.75), y - 11, p[sun ? 1 : 2]);
            // Folded eave piping and tied ropes.
            for (let n = 0; n < 5; n++) A.line(x, peak + n, edge, y + n, [p[0],p[3],p[4],p[4],p[5]][n]);
            pole(A, edge - 4 * s, y, b - y);
            for (let i = 0; i < 3; i++) rope(A, edge, y - 44 + 22 * i, edge + s * (9 + i), b - 46 + i * 22);
        }
        A.r(x - 2, back - 2, 5, peak - back + 6, shadeWood).r(x - 1, back - 2, 3, peak - back + 5, copper).vl(x - 1, back, peak - back, white);
        for (const j of [back, peak]) A.r(x - 3, j - 3, 7, 5, shadeWood).hl(x - 2, j - 3, 5, honey);
        if (mess) {
            A.r(14, y + 3, w - 28, b - y - 4, '#392736').r(15, y + 5, w - 30, 14, '#79503a');
            A.r(14, y + 4, w - 28, 4, p[4]).hl(15, y + 4, w - 30, p[1]);
            for (let i = 18; i < w - 15; i += 15) A.r(i, y + 4, 3, 6, p[5]);
            for (const s of [-1, 1]) {
                const a = x + 52 * s;
                A.r(a - 27, b - 13, 54, 4, wood).hl(a - 27, b - 13, 54, honey);
                for (const i of [-21, 19]) A.r(a + i, b - 9, 3, 9, wood);
                A.r(a - 24, b - 6, 48, 3, copper).hl(a - 24, b - 4, 48, shadeWood);
                for (let i = -20; i < 25; i += 14) A.r(a + i, b - 17, 3, 4, '#8ac7bf').hl(a + i, b - 17, 4, white);
                A.ell(a, b - 17, 4, 4, honey).r(a - 4, b - 22, 9, 2, copper).line(a - 4, b - 16, a - 8, b - 20, honey);
                windows.push([a, b - 19, 30]);
                pole(A, x + s * 21, y + 6, 32);
            }
            // Stencilled plate and a replacement canvas patch.
            A.r(x - 11, peak + 12, 22, 10, p[4]).hl(x - 11, peak + 12, 22, p[0]);
            A.r(x - 7, peak + 15, 2, 5, p[1]).r(x - 3, peak + 15, 5, 2, p[1]).r(x, peak + 15, 2, 5, p[1]).r(x + 5, peak + 15, 2, 5, p[1]);
            A.r(38, back + 31, 14, 9, p[2]).hl(38, back + 31, 14, p[0]).vl(51, back + 31, 9, p[3]);
        } else {
            for (const s of [-1, 1]) {
                const wx = x + s * 67;
                textile(A, wx - 31, y - 2, 62);
                fabricWindow(A, wx - 13, y + 12, 26);
                windows.push([wx, y + 19, 34]);
                rope(A, wx + s * 18, y + 1, wx + s * 24, b - 2);
            }
            disk(A, x, peak + 19, 1.1);
            flap(A, x, b);
            fly(A, x, b, 62);
            // The director's name plate, a pinned field sheet, and bales.
            A.r(x + 36, b - 24, 2, 24, shadeWood).r(x + 28, b - 27, 19, 12, ink).r(x + 29, b - 26, 17, 10, wood);
            A.hl(x + 29, b - 26, 17, honey).hl(x + 31, b - 23, 13, white).hl(x + 33, b - 20, 8, honey);
            A.r(x - 47, b - 22, 10, 13, '#fff2c4').hl(x - 46, b - 19, 7, wood).hl(x - 45, b - 17, 5, wood).r(x - 43, b - 23, 2, 2, berry);
            crateAt(A, 5, b - 16, 16, 0);
            crateAt(A, w - 25, b - 19, 19, 1);
        }
    }

    function roundTent(A, w, d, windows) {
        const x = w / 2, y = 42, b = 92;
        // Patchwork bell tent, low hem at the front and three colours of cloth.
        A.ell(x, y + 25, 46, 24, berry).r(x - 46, y, 93, 27, '#b37758');
        A.ell(x, y + 20, 46, 23, '#dc9e61');
        const p = ['#de8a52','#ffcb78','#fff3bc','#ffe299','#ffce7f','#efae70','#d77a53','#c0664e','#984448','#ba674f','#c4523e','#dc8857'];
        const point = i => [x + Math.round(48 * Math.cos(i * Math.PI / 6)), y + Math.round(23 * Math.sin(i * Math.PI / 6))];
        for (let i = 6; i >= 0; i--) {
            const [u, v] = point(i);
            A.line(u, v, u, v + 22, shadeWood);
            rope(A, u, v + 3, u + Math.round((u - x) * 0.21), v + 23);
        }
        for (let i = 0; i < 12; i++) {
            const [u, v] = point(i), [a, c] = point(i + 1);
            A.poly([[x, y - 33], [u, v], [a, c]], p[i]);
            A.line(x, y - 33, u, v, '#c27754');
            A.line(u, v, a, c, shadeWood).line(u, v + 1, a, c + 1, honey).line(u, v + 2, a, c + 2, teal);
        }
        A.ell(x, y - 29, 8, 4, berry).ell(x, y - 30, 7, 3, '#e55b36').ell(x, y - 32, 4, 2, honey);
        A.vl(x, y - 47, 15, shadeWood).poly([[x + 1, y - 47], [x + 20, y - 43], [x + 1, y - 39]], teal);
        A.hl(x + 1, y - 46, 6, blue);
        flap(A, x, b);
        fly(A, x, b, 44);
        for (const i of [x + 23, x + 29]) {
            A.r(i, b - 8, 4, 7, shadeWood).r(i, b - 3, 6, 3, wood).hl(i, b - 1, 6, ink).hl(i, b - 8, 4, copper);
        }
    }
    // Sheet metal in shallow relief. Break up the ridges with repairs, dust,
    // rivets, and short runs of rust rather than high-contrast striping.
    function panels(A, x, y, w, h, p, seed) {
        const rand = rng(seed);
        A.r(x, y, w, h, p[2]);
        for (let i = 0; i < w - 3; i += 14) {
            const c = x + i;
            A.r(c, y, Math.min(w - i, 14), h, rand() < .4 ? p[1] : p[2]);
            A.vl(c, y, h, p[3]).vl(c + 1, y, h - 2, p[0]);
            for (const j of [y + 3, y + h - 4]) A.hl(c, j, 2, p[4]).px(c, j - 1, p[0]);
            if (rand() > .52) {
                const z = y + 4 + (rand() * (h - 13) | 0);
                A.r(c + 2, z, 2, 4, '#a0614a').vl(c + 3, z + 4, 4, '#c58a5e').hl(c + 1, z, 3, '#f0b575');
            }
        }
        A.hl(x, y, w, p[0]).hl(x, y + h - 1, w, p[4]).vl(x + w - 1, y, h, p[4]);
    }

    const ocean = ['#8dc4c6','#5f999e','#518e9a','#3a7286','#25445a'];
    const tin = ['#e2e2ce','#c1baa6','#b8ad9e','#948e89','#4f4856'];
    const sage = ['#d3c88b','#a19862','#908759','#686347','#3d4142'];
    function tinRoof(A, w, y, p, seed) {
        const z = y - 84;
        panels(A, -1, z, w + 2, 24, p, seed);
        A.soft(-1, z + 1, w + 2, 23, deep, .4);
        panels(A, -1, z + 24, w + 2, 59, p, seed + 1);
        A.poly([[-1, y - 9], [w * .53, y - 21], [w, y - 16], [w, y], [-1, y]], 'rgba(43,37,73,0.15)');
        for (const i of [z + 22, y - 4]) {
            A.r(-3, i, w + 6, 5, p[4]).r(-3, i, w + 6, 3, p[2]).hl(-3, i, w + 6, p[0]);
            for (let k = 5; k < w; k += 30) A.hl(k, i + 2, 3, p[4]);
        }
    }

    function solar(A, x, y, n) {
        const w = n * 10 + 2;
        A.poly([[x,y],[x+w,y],[x+w+8,y+25],[x+7,y+25]], 'rgba(59,37,60,.34)');
        A.r(x, y, w, 23, ink).r(x+1, y+1, w-2, 20, '#93afbf');
        A.hl(x, y, w, white).vl(x, y, 21, '#efdbbb');
        for(let i=0; i<n; i++) for(let j=0; j<3; j++){
            const a=x+2+i*10, b=y+2+j*6;
            A.r(a,b,9,5,'#354966').r(a+1,b+1,8,4,'#416582');
            if (j===0 || i===2) A.hl(a+1,b+1,6,'#5984a1');
        }
        A.poly([[x+10,y],[x+22,y],[x+13,y+20],[x+1,y+20]],'rgba(220,244,241,.25)');
    }

    function casement(A, x, y, w, windows, lit, shutters) {
        A.r(x - 3, y - 3, w + 6, 23, ink).r(x - 2, y - 2, w + 4, 21, wood);
        if (lit) {
            A.r(x, y, w, 16, '#ff9b42').r(x + 3, y + 2, w - 6, 12, honey).r(x + 6, y + 4, w - 12, 9, '#fff4a1');
            for(const i of [x,x+w-3]) A.r(i,y,3,16,red).vl(i+1,y,13,'#e05a33');
            windows.push([x + (w >> 1), y + 8, w + 9]);
        } else {
            A.r(x, y, w, 16, deep).r(x, y + 4, w, 12, '#568fa2');
            A.poly([[x+13,y+1],[x+17,y+1],[x+7,y+15],[x+3,y+15]], '#89bdbe');
        }
        A.vl(x + (w>>1), y, 16, shadeWood).hl(x, y + 7, w, shadeWood);
        A.hl(x - 3, y - 3, w + 6, honey).r(x - 4, y + 17, w + 8, 3, shadeWood).hl(x - 4, y + 17, w + 8, '#ffc789');
        if (shutters) for (const i of [x - 13, x + w + 3]) {
            A.r(i,y-3,10,22,deep).r(i+1,y-2,8,20,teal).vl(i+1,y-2,19,blue);
            for (let k=0;k<6;k++) A.hl(i+2,y+k*3,6,blue).hl(i+2,y+k*3+1,6,'#30606d');
        }
    }

    function entry(A, x, b, color) {
        const t=b-36;
        A.r(x-13,t-3,26,39,ink).r(x-11,t-1,22,36,color);
        A.vl(x - 11, t, 34, shade(color, .25)).hl(x-10,t+1,20,shade(color,.28));
        for (let i=0;i<2;i++) for (let j=0;j<2;j++) {
            const l=x-8+9*i, y=t+4+15*j;
            A.r(l,y,7,12,shade(color,-.24)).r(l+1,y+1,6,11,shade(color,-.12)).hl(l,y+12,7,shade(color,.24));
        }
        A.r(x+7,t+17,3,3,ink).hl(x+6,t+17,4,honey).px(x+8,t+18,copper);
        A.r(x-15,t-5,30,4,shadeWood).hl(x-15,t-5,30,copper).r(x-15,b-2,30,3,shadeWood).hl(x-15,b-2,30,white);
    }

    function laundry(A,x,y,w){
        for(const k of [0,w]) pole(A,x+k,y-4,28);
        const colors=['#ebddbe', '#ce5b43', '#e5be7b', '#82c1b5', '#f6eacf', '#89649a'];
        for (let i=0; i<=w; i++) A.px(x+i, y+Math.round(Math.sin(Math.PI*i/w)*4), ink);
        for(let i=0; i<colors.length; i++) {
            const u=x+6+i*14, v=y+Math.round(Math.sin(Math.PI*(u-x)/w)*4), c=colors[i], h=i%2?10:13;
            if(i%2) A.r(u-2,v+1,14,4,c);
            A.r(u,v,10,h,c).r(u+7,v,3,h,shade(c,-.15)).hl(u,v+h,10,shade(c,-.35));
            A.vl(u+1,v-1,3,shadeWood).vl(u+8,v-1,3,shadeWood);
        }
    }

    function bunkhouse(A,w,d,windows) {
        const y=d-48, x=Math.round(w*.55);
        A.r(1,y,w-2,47,wood);
        const R = rng('dorm-wall');
        for(let i=3;i<w-13;i+=11){
            A.vl(i,y,47,'#864140').vl(i+1,y,47,'#c97b47');
            if(R() < .45) A.r(i+2,y+3,9,39,'#9c503c');
            A.hl(i+4,y+5+R()*35,3,'#83433c');
        }
        A.r(1,y,w-2,7,shadeWood).r(1,d-7,w-2,6,shadeWood).hl(1,d-7,w-2,copper);
        for(const k of [3,64,125,158,211,w-6]) pole(A,k,y,47);
        for(const k of [22,83,171,221]) casement(A,k,y+15,22,windows,k!==171);
        entry(A,x,d-2,teal);
        tinRoof(A,w,y,ocean,'dorm');
        // Water tank, heater flue, drying clothes on the upper roof.
        A.ell(29,y-63,16,6,deep).r(13,y-79,33,17,'#35465a').r(17,y-79,7,17,'#526079');
        A.ell(29,y-79,16,6,'#6e8d99').ell(29,y-79,8,3,deep);
        for(const j of [y-74,y-67]) A.hl(13,j,33,'#8fb2af');
        A.r(w-26,y-79,8,18,ink).r(w-25,y-78,3,16,'#9d8276').r(w-28,y-81,12,4,shadeWood).hl(w-28,y-81,12,honey);
        laundry(A,25,y-36,95);
        solar(A,166,y-40,5);
        A.r(x-21,y-3,42,10,deep).r(x-21,y-3,42,6,teal).hl(x-21,y-3,42,blue).hl(x-20,y+4,40,honey);
        // Low bench.
        for(const k of [w-51,w-14]) A.r(k,d-11,4,10,ink);
        A.r(w-54,d-12,47,5,shadeWood).hl(w-54,d-12,47,honey).hl(w-54,d-11,47,copper);
    }

    function office(A,w,d,windows) {
        const x=Math.round(w*.6), y=d-52;
        // Ochre plaster return, exposed bricks and shaded flat roof.
        A.r(1,y,w-2,51,'#efc88c').r(1,y,w-2,8,'#bd7858').r(1,d-11,w-2,10,'#bc7250');
        A.r(2,d-10,w-4,7,'#d19a63').hl(1,d-1,w-2,shadeWood);
        for(const i of [3,w-14]) A.r(i,y,11,51,'#f8d690').vl(i,y,51,white).vl(i+10,y,51,'#b17a5d');
        for(const [i,j] of [[18,d-15],[26,d-15],[16,d-19],[94,d-39],[100,d-35],[192,d-13]]) A.r(i,j,7,3,'#cd7351').hl(i,j+3,7,honey);
        A.r(0,y-75,w,75,'#ffe9ad').r(6,y-69,w-12,62,'#dfac75');
        A.r(6,y-69,5,62,'#bc815b').r(6,y-69,w-12,9,'#b97a52').hl(0,y-75,w,white);
        A.poly([[6,y-60],[w-6,y-60],[w-6,y-53],[50,y-55],[11,y-29]],'#cf915e');
        // Tile cap and corner piers.
        for(const i of [0,w-10]) for(const j of [y-80,y-10]) A.r(i,j,10,12,wood).r(i,j,10,7,'#ffdf92').hl(i,j,10,white);
        A.r(-2,y-3,w+4,6,shadeWood).r(-2,y-4,w+4,4,'#d99458').hl(-2,y-4,w+4,white);
        for(let i=2;i<w-4;i+=13)A.r(i,y+3,5,3,wood).hl(i,y+3,5,honey);
        // Roof plumbing, dish and field radio aerial.
        A.r(152,y-47,49,4,shadeWood).hl(152,y-47,49,white).r(199,y-47,3,33,shadeWood).vl(199,y-47,33,white);
        solar(A,118,y-58,5);roofTank(A,183,y-72);roofDish(A,24,y-66);
        A.ell(81,y-51,11,4,'#976153').r(76,y-56,9,6,ink).vl(80,y-96,41,ink).vl(81,y-94,39,white);
        A.line(80,y-83,59,y-52,shadeWood).line(81,y-83,100,y-52,shadeWood);
        for(const dx of [5,10,14]) A.hl(80-dx,y-94+dx,dx*2,ink).hl(80-dx,y-95+dx,dx*2,copper);
        // A rug airing, folded over the front parapet.
        A.r(24,y-32,37,43,berry).r(26,y-30,33,27,red).r(30,y-27,25,21,deep);
        for(const k of [12,8,4]) A.poly([[42-k,y-16],[42,y-16-k*.8],[42+k,y-16],[42,y-16+k*.8]],k===12?honey:k===8?red:teal);
        textile(A,24,y-2,37);
        for(let i=25;i<60;i+=3)A.vl(i,y+10,3,honey);
        casement(A,36,y+21,20,windows,true,true); casement(A,176,y+17,21,windows,false,true);
        A.r(76,y+12,35,15,deep).hl(77,y+12,33,blue).hl(79,y+16,18,white).hl(79,y+19,21,white).r(102,y+15,6,8,red);
        roofAC(A,85,y+32);
        entry(A,x,d-2,'#2d838e');
        A.r(x-21,y-4,42,11,deep).r(x-21,y-4,42,7,teal).hl(x-21,y-4,42,blue).hl(x-21,y+4,42,honey);
    }

    function shed(A,w,d,windows,store) {
        const x=w/2,y=d-45, p=store?tin:sage;
        panels(A,1,y,w-2,44,p,'front'+w);
        A.r(1,y,w-2,5,p[4]).hl(1,d-4,w-2,p[4]);
        // Double doors. The existing gameplay sprite overlays the wax seal.
        A.r(x-23,d-38,46,37,ink);
        for(const side of [-1,1]){
            const j=side<0?x-21:x+1;
            A.r(j,d-36,20,35,store?'#576b7b':wood).hl(j,d-36,20,store?'#bec9ca':honey);
            for (let k=0;k<3;k++) A.hl(j+2,d-33+k*3,16,store?deep:shadeWood);
            for (let k=0;k<2;k++) {
                const a=side<0?j:j+15;
                A.r(a,d-30+k*21,5,3,ink).hl(a,d-30+k*21,5,tin[1]);
            }
            A.r(j+2,d-20,16,14,store?'#445969':'#904a3b').hl(j+2,d-6,16,store?ocean[1]:copper);
        }
        A.r(x-6,d-18,12,5,ink).hl(x-6,d-18,12,tin[1]);
        tinRoof(A,w,y,store?tin:ocean,'roof'+w);
        A.r(10,y+10,29,14,ink).r(11,y+11,27,12,'#e99941').hl(11,y+11,27,honey);
        A.hl(14,y+15,20,shadeWood).hl(14,y+18,15,shadeWood);
        // Barred skylights on the finds store. The work shed runs a small
        // solar array and has a folding sunshade over the loading doors.
        for (const wx of store?[w*.18|0,w*.62|0]:[w*.66|0]) {
            A.r(wx,y-44,34,19,deep).r(wx+2,y-42,30,14,'#43657e').hl(wx,y-44,34,white);
            A.poly([[wx+15,y-42],[wx+24,y-42],[wx+12,y-28],[wx+3,y-28]],'#79a8ba');
            for(let k=10;k<32;k+=10)A.vl(wx+k,y-42,14,deep);
            A.hl(wx,y-25,34,ink);
            if(store)for(let k=0;k<3;k++)A.hl(wx,y-40+k*5,34,deep);
        }
        A.r(x-16,y-68,32,9,deep).r(x-18,y-70,36,6,p[3]).hl(x-18,y-70,36,white);
        if (store) {
            // A separate steel ventilation duct for the sealed magazine.
            A.r(x-6,y-60,16,51,'#44324b44').r(x-7,y-63,13,47,deep);
            A.r(x-6,y-62,11,45,'#76777e').r(x-5,y-62,6,44,tin[1]).vl(x-5,y-59,40,white);
            for(const v of [y-56,y-38,y-22])
                A.r(x-8,v,15,3,tin[4]).hl(x-8,v,15,white);
            A.r(x-10,y-20,20,12,deep).r(x-9,y-19,18,9,tin[2]).hl(x-9,y-19,18,white);
            for(let i=0;i<3;i++)A.hl(x-7,y-17+i*2,14,tin[4]);
            for(const u of [x-26,x+23]){
                A.r(u,y+3,4,38,deep).vl(u+1,y+3,36,tin[0]);
                for(let k=0;k<6;k++)A.line(u,y+5+k*6,u+3,y+8+k*6,copper);
            }
            for(let i=0;i<3;i++) A.r(w-41,y+15+i*4,28,3,deep).hl(w-41,y+15+i*4,28,tin[0]);
            crateAt(A,7,d-18,16,1); crateAt(A,w-25,d-16,15,0);
        } else {
            solar(A,19,y-47,6);
            A.line(19,y-32,11,y-24,deep).vl(11,y-24,22,deep);
            A.line(20,y-32,12,y-24,white).vl(12,y-24,20,tin[0]);
            A.poly([[x-33,y+2],[x+36,y+2],[x+42,y+16],[x-25,y+13]],'#482f4655');
            for(const u of [x-31,x+28])pole(A,u,y-1,46);
            A.poly([[x-26,y-12],[x+26,y-12],[x+36,y+3],[x-36,y+3]],shadeWood);
            for(let i=0;i<9;i++){
                const a=x-25+i*5.5,b=x-34+i*7.5;
                A.poly([[a,y-11],[a+6,y-11],[b+8,y+1],[b,y+1]],i%2?honey:'#d26a40');
                A.r(b,y+1,8,5,i%2?'#bd783d':'#a54735').hl(b,y+1,8,i%2?white:honey);
            }
            A.hl(x-27,y-12,54,white).hl(x-34,y+6,69,shadeWood);
            const k=x+36;
            A.r(k,y+12,18,23,shadeWood).r(k+2,y+14,14,19,white).r(k+5,y+10,8,5,ink);
            for(let i=0;i<4;i++) A.hl(k+4,y+18+i*3,i===3?5:10,wood);
            A.r(k+11,y+25,3,3,red);
            crateAt(A,w-28,d-25,23,1);
        }
    }

    function caravan(A, w, d, windows) {
        const y = d - 55, x = Math.round(w * .66);
        // Hitch, blocks, wheels and the cable to the generator.
        A.r(9, d-12, w-18, 6, ink).r(-5,d-15,20,4,tin[3]).r(-6,d-14,3,11,ink);
        A.ell(-5,d-4,4,3,coal);
        for (const u of [51, 71]) {
            A.ell(u,d-8,9,8,coal).ell(u,d-8,5,4,tin[3]).ell(u,d-9,3,3,ink).px(u-2,d-10,white);
            A.r(u-5,d-2,10,2,shadeWood);
        }
        A.line(w-3,d-21,w+6,d-1,ink);
        // Sun-bleached white ribbed aluminum with a turquoise stripe.
        A.r(2,y,w-4,43,'#e6d5b7').r(2,y,4,42,white).r(w-8,y,6,42,tin[3]);
        for(let j=0; j<8; j++) A.hl(5,y+4+j*5,w-13,'#c5ad9c').hl(5,y+5+j*5,w-13,'#fff2d4');
        A.r(2,y+18,w-4,8,teal).hl(2,y+18,w-4,blue).hl(2,y+25,w-4,deep).hl(2,y+28,w-4,teal);
        A.r(2,y+40,w-4,4,deep).hl(3,y+40,w-6,tin[3]);
        casement(A,13,y+11,27,windows,false);
        casement(A,59,y+11,23,windows,true);
        // The window unit, dark water mark below.
        A.r(14,y+20,24,14,ink).r(15,y+21,22,12,tin[0]).hl(14,y+20,24,white);
        for(let u=17;u<34;u+=2) A.vl(u,y+23,7,tin[4]);
        A.r(29,y+34,3,6,tin[3]).px(30,y+41,blue);
        // His Swedish flag sticker. Unopened envelopes on the step.
        entry(A,x,d-13,'#818995');
        A.r(x-6,y+11,12,8,'#225494').r(x-3,y+11,2,8,'#ffca2c').r(x-6,y+14,12,2,'#ffca2c');
        for(let j=0;j<3;j++) {
            A.r(x-12-j*2,d-14+j*4,24+4*j,4,shadeWood).r(x-12-j*2,d-14+j*4,24+4*j,2,copper);
            A.r(x+3+j*2,d-15+j*3,8,3,white).px(x+9+j*2,d-15+j*3,red);
        }
        for (const u of [w-26,w-23,w-20,w-17]) A.vl(u,y+8,7,tin[4]);
        A.r(w-26,y+32,12,5,red).hl(w-25,y+32,9,copper);
        // Rounded roof corners, brackets, photovoltaic array and satellite.
        A.r(1,y-71,w-2,71,'#fff0d2').r(3,y-73,w-6,74,'#fff0d2');
        panels(A,5,y-69,w-10,64,tin,'trailer');
        A.r(1,y-5,w-2,7,tin[3]).hl(1,y-5,w-2,white).hl(1,y+2,w-2,tin[4]);
        A.r(2,y+3,w-4,3,'#a0928b');
        solar(A,14,y-58,6);
        for(const v of [y-55,y-30]){
            A.r(86,v,32,18,tin[4]).r(86,v,32,15,tin[0]).hl(86,v,32,white);
            for(let j=0;j<4;j++)A.hl(90,v+3+j*3,24,tin[3]);
        }
        A.ell(137,y-23,10,5,'#796b67');
        pole(A,134,y-46,24);
        A.ell(134,y-46,12,10,ink).ell(134,y-46,11,9,tin[3]).ell(135,y-48,10,8,white).ell(136,y-48,7,6,tin[1]);
        A.line(135,y-47,144,y-56,shadeWood).r(142,y-58,4,4,deep).hl(142,y-58,4,blue);
        A.r(x-18,y-3,36,7,teal).hl(x-18,y-3,36,blue).hl(x-18,y+4,36,deep);
    }

    function canopy(A,w,d,windows,bedouin) {
        const l=bedouin?22:1, r=w-l, b=bedouin?44:d-1, y=b-32, n=bedouin?3:4;
        const p=bedouin?['#8d675d','#69474b','#453044','#2e273c']:['#a8ded0','#57aba3','#328085','#235064'];
        if (bedouin) {
            A.r(l,y,r-l,31,coal).r(l+4,y+5,r-l-8,12,'#623449');
            textile(A,l+2,b-8,r-l-4);
            for (const k of [l+10,l+25,r-16]) A.ell(k,b-12,7,4,red).hl(k-5,b-14,10,copper);
            A.ell(w/2,b-12,10,3,'#b28a74').ell(w/2,b-15,6,2,honey).ell(w/2,b-16,5,1,wood);
            A.ell(r-34,b-19,4,8,'#945344').r(r-36,b-29,4,5,wood);
        } else {
            A.r(l+2,y+2,r-l-4,27,'rgba(51,29,41,.35)');
            for(const k of [9,28,47,71,113,134]) {
                crateAt(A,k,b-18,18,k%2);
                if(k===28 || k===113) crateAt(A,k+2,b-33,16,1);
            }
        }
        for(let i=0; i<r-l; i++) {
            const u=l+i, z=i*n/(r-l), sag=Math.round(Math.sin(Math.PI*(z%1))*5);
            const top=y-(bedouin?39:50)+sag;
            A.vl(u,top,y-top+sag,p[1]).vl(u,top+6,y-top-6+sag,p[2]);
            A.vl(u,top+1,2,p[0]).vl(u,y+sag,5,p[3]).px(u,y+sag,p[0]);
            for (let k=0;k<2;k++) {
                const stripe = top + 10 + 14*k;
                A.vl(u,stripe,3,bedouin?'#c3926e':p[1]).px(u,stripe+3,p[3]);
            }
            A.px(u,y+sag+2,bedouin?red:honey);
        }
        for(let i=0;i<=n;i++){
            const u=Math.round(l+i*(r-l)/n);
            pole(A,u,y-3,35);pole(A,u,y-(bedouin?43:54),7);
        }
        for (const s of [-1,1]) rope(A,s===-1?l:r,y-2,s===-1?l-8:r+8,b-1);
    }

    function shrine(A,w,d) {
        const x=w>>1,l=x-28,r=x+28,b=d-1,y=b-35;
        A.r(l,y-37,56,72,'#f7e5c3').r(l+3,y-34,50,28,'#cfb499').r(l,y-6,56,7,'#c08f6d');
        A.r(l,y+1,56,5,'#d9ac83').hl(l,y-6,56,white).hl(l,y-2,56,wood);
        A.r(l,b-4,56,4,'#c69578').hl(l,b-4,56,white);
        for(const u of [l,r-6]){
            for (const v of [y-41,y-10]) A.r(u,v,6,9,'#eacaa6').r(u,v,6,5,white).hl(u,v+8,6,shadeWood);
            A.vl(u,y+1,32,white).r(u+4,y+1,2,33,'#cc9c80');
        }
        // Blue-green pointed doorway, pairs of inset niches.
        A.ell(x,b-18,10,9,shadeWood).r(x-10,b-18,21,18,shadeWood);
        A.ell(x,b-17,8,8,deep).r(x-8,b-17,17,17,deep);
        A.r(x-7,b-18,15,16,teal).vl(x,b-21,21,deep).hl(x-7,b-18,15,blue);
        for(const s of [-1,1]){
            const u=x+s*17;
            A.ell(u,b-18,3,4,shadeWood).r(u-3,b-18,7,8,shadeWood).r(u-2,b-18,5,8,ink);
            A.hl(u-4,b-10,9,'#ac7459').px(x+s*4,b-11,honey).px(x+s*4,b-10,copper);
        }
        // Dome, shaded from the lower right with sun catching its shoulder.
        const cy=y-24;
        A.ell(x,cy+8,23,10,'#9b726a').ell(x,cy,22,19,'#a58989').ell(x-2,cy-1,20,18,'#c7ab9f');
        A.ell(x-5,cy-4,17,15,'#f0d6b1').ell(x-7,cy-6,14,12,'#fff6d8').ell(x-11,cy-9,5,4,'#ffffff');
        A.vl(x,cy-38,21,shadeWood).ell(x,cy-21,2,3,wood).px(x-1,cy-22,honey);
        for(let j=0;j<15;j++) {
            const v=cy-37+Math.round(1.7*Math.sin(j*.4));
            A.vl(x+j+1,v,8-(j%3===1?0:1),teal).px(x+j+1,v,blue).px(x+j+1,v+6,deep);
        }
        for(const [i,j] of [[-21,1],[20,-2],[-16,-1]]) A.ell(x+i,b+j-3,4,2,'#d8a167').hl(x+i-2,b+j-5,4,honey);
    }

    // The Osiris Shaft. A modern hoist sits on the two limestone shoulders.
    function shaft(A,w,d) {
        const x=w/2,b=d-1,t=b-58;
        const stone=['#ffedbd','#e7b984','#c89061','#92594b','#553545'];
        for(const s of [-1,1]){
            const f=i=>x+s*i;
            A.poly([[f(4),t-24],[f(30),t-3],[f(23),t-3],[f(1),t-21]],shadeWood);
            A.line(f(3),t-24,f(29),t-3,copper).line(f(4),t-23,f(29),t-2,wood);
        }
        A.r(x-6,t-25,13,6,wood).hl(x-6,t-25,13,honey);
        A.ell(x,t-19,6,6,ink).ell(x,t-19,4,4,'#657185').ell(x,t-19,2,2,ink).px(x-1,t-20,white);
        A.vl(x-3,t-15,14,wood).vl(x+3,t-15,14,shadeWood);
        A.r(x-27,t,54,b-t,coal);
        for(const s of [-1,1]) {
            const xx=s<0?x-34:x+17;
            for(let j=0;j<5;j++) {
                const v=t+9+j*10;
                A.r(xx,v,17,10,stone[4]).r(xx,v,16,9,stone[1+j%2]);
                A.hl(xx,v,16,stone[0]).r(xx+12,v+1,4,8,stone[3]).hl(xx+3,v+3,3,stone[2]);
            }
            A.r(x+s*17-2,t+10,4,48,shadeWood).vl(x+s*17-2,t+11,47,copper);
        }
        // The ladder disappears into a dark shaft.
        for(const i of [x-7,x+5]) A.r(i,t+18,2,37,wood).vl(i,t+20,25,copper);
        for(let k=0;k<7;k++) A.hl(x-5,t+21+k*5,10,copper);
        A.soft(x-13,b-17,26,17,coal,.4).soft(x-13,b-8,26,8,coal,.5);
        A.r(x-35,t-5,70,17,stone[4]).r(x-35,t-4,70,14,stone[1]).hl(x-36,t-5,72,stone[0]);
        A.hl(x-35,t+8,70,stone[2]);disk(A,x,t+2,.95);
        // Open grille and the hazard placard to the left, lamp to the right.
        for(let k=0;k<4;k++) A.vl(x-29+k*3,t+13,43,deep);
        for(let k=0;k<7;k++) A.hl(x-29,t+13+k*6,11,tin[4]);
        A.r(x-42,b-31,18,13,ink).r(x-41,b-30,16,11,'#f7b83b').poly([[x-39,b-20],[x-33,b-29],[x-27,b-20]],ink);
        A.vl(x-33,b-26,3,honey).px(x-33,b-22,honey);
        A.r(x+23,b-46,8,3,ink).vl(x+29,b-44,4,ink).r(x+25,b-41,9,13,ink);
        A.r(x+26,b-39,7,8,'#ff963b').r(x+27,b-38,5,6,honey).r(x+28,b-37,3,4,white);
        for(const q of [-1,1])for(const [dx,dy] of [[33,0],[20,0],[26,-5]]) {
            A.ell(x+dx*q,b+dy-3,7,3,stone[4]).ell(x+dx*q,b+dy-4,6,2,stone[2]).hl(x+dx*q-4,b+dy-5,8,stone[0]);
        }
    }

    // The sentry's things are story clues. Keep the original set dressing on
    // these two sprites and build over it with the local field-office palette.
    function booth(A,w,d,windows,sp) {
        A.g.drawImage(sp.c,sp.ox,sp.oy);
        windows.push([34,35,36]);
        A.r(3,13,90,8,deep).r(3,13,90,5,teal).hl(4,13,88,blue);
        A.r(10,48,51,4,teal).hl(10,48,51,blue).hl(10,51,51,deep);
        for(const i of [8,62,85]) A.r(i,21,3,37,shadeWood).vl(i,21,37,copper);
        A.r(6,21,82,3,'rgba(81,43,46,.3)').hl(11,45,50,wood);
        A.r(4,-11,88,24,'rgba(161,91,53,.18)');
        solar(A,32,-10,3);
        A.ell(77,4,6,3,ink).r(71,-9,13,13,'#ae6b45').ell(77,-9,6,2,honey);
        A.r(72,-7,3,11,'#d58948').hl(71,-3,13,shadeWood).hl(71,1,13,shadeWood);
        A.vl(14,-29,35,shadeWood).vl(15,-28,35,white);
        for(const k of [5,10,15]) A.hl(7,-30+k,16,deep).hl(7,-31+k,16,tin[2]);
        A.line(15,-19,28,1,shadeWood).line(15,-20,28,0,tin[0]);
        A.r(67,24,14,32,teal).vl(67,25,30,blue).r(69,27,10,10,deep).r(70,28,8,8,honey).hl(70,28,8,white);
        A.r(69,41,10,12,deep).r(70,42,9,11,'#306078').r(77,40,3,2,honey);
        A.hl(64,58,20,honey).hl(64,60,20,shadeWood);
        A.r(68,21,12,3,ink).r(70,23,8,2,honey).hl(71,23,6,white);
    }

    function post(A,w,d,windows,sp) {
        A.g.drawImage(sp.c,sp.ox,sp.oy);
        // Warm plaster, rust streaks where a second storey was never built,
        // a more legible Egyptian flag and a slab canopy over the padlocked door.
        A.soft(1,-41,w-2,133,'#a0583c',.21);
        A.r(2,47,w-4,7,'#835349').hl(1,47,w-2,honey).hl(2,54,w-4,shadeWood);
        for(const i of [2,53,132,180,w-10]) {
            A.r(i,47,8,45,'#c18a6a').r(i,47,5,45,'#e9be83').hl(i,47,8,white);
            A.vl(i+7,52,39,'#a06952');
        }
        for(const i of [7,56,w-16]){
            A.r(i,-37,5,81,'#d9c3a1').vl(i,-36,81,'#947266');
            A.hl(i-1,39,7,white);
        }
        for(const k of [2,47]) A.hl(6,k,46,'#c89a70');
        A.r(16,-7,32,18,shadeWood).r(16,-8,32,15,'#9f6f5d').hl(16,-8,32,honey);
        for (const k of [18,22,26,30,34,38,42]) A.r(k,-5,2,9,ink).vl(k,-5,7,tin[3]);
        A.r(15,7,34,3,tin[2]);
        A.r(137,50,40,6,'#ffdc98').hl(137,50,40,white).hl(137,56,40,wood);
        A.r(153,62,8,3,shadeWood).hl(155,64,5,white);
        A.r(82,63,46,15,deep).hl(82,63,46,blue).hl(84,64,42,'#498189');
        A.hl(86,68,19,white).hl(88,70,28,honey).hl(86,74,37,white);
        A.vl(8,-72,35,ink).vl(9,-72,35,tin[1]);
        for(let i=0;i<24;i++) {
            const y = -72 + Math.round(2*Math.sin(i*.28)), n=i>=20?1:0;
            A.vl(10+i,y,5,red).vl(10+i,y+5,5,white).vl(10+i,y+10,5-n*(i%3),coal);
        }
        A.r(20,-67,3,4,'#dc9934').px(21,-67,'#a45a35');
    }

    function tower(A,w,d) {
        for(const x of [10,50]) A.r(x,0,4,62,ink).vl(x,0,60,tin[2]).r(x-2,58,8,5,shadeWood).hl(x-2,58,8,tin[0]);
        for(let i=0;i<3;i++){
            const y=i*19;
            A.line(13,y,50,y+18,deep).line(13,y+1,50,y+19,tin[3]);
            A.line(50,y,13,y+18,deep).line(50,y+1,13,y+19,tin[3]);
            A.r(11,y,42,3,deep).hl(11,y,42,tin[2]);
        }
        for(const x of [25,37]) A.r(x,0,2,63,shadeWood).vl(x,1,62,copper);
        for(let y=5;y<62;y+=6) A.hl(26,y,12,honey).hl(26,y+1,12,shadeWood);
        A.r(8,-29,48,30,sage[2]).r(11,-23,42,13,coal).r(13,-21,38,9,deep);
        for(const u of [14,27,39]){
            A.line(u,-14,u+5,-21,'#567479').vl(u+10,-22,12,tin[1]);
            A.hl(u,-7,6,shadeWood);
        }
        A.r(4,-39,56,13,deep).r(4,-39,56,9,teal).hl(4,-39,56,blue);
        for(let i=6;i<58;i+=7) A.vl(i,-39,9,blue);
        A.r(1,-3,62,5,shadeWood).hl(1,-3,62,copper);
        for(let i=3;i<62;i+=14) A.vl(i,-10,8,tin[2]);
        A.hl(2,-10,60,ink);
        A.vl(15,-57,20,ink).vl(16,-57,20,tin[1]).r(14,-59,4,3,red).hl(14,-59,3,honey);
        A.line(16,-54,30,-39,ink);
    }

    function trim(st) {
        const { c, ox, oy } = fit(st);
        const { width:w, height:h } = c;
        const a = st.g.getImageData(0,0,w,h).data;
        let l=w, t=h, r=0, b=0;
        for(let y=0; y<h; y++) for(let x=0; x<w; x++) if(a[(y*w+x)*4+3]){
            l=Math.min(x,l); r=Math.max(x,r); t=Math.min(y,t); b=Math.max(y,b);
        }
        // Align the name tags and cast shadows with the actual painted bounds.
        const [crop,g] = mk(r-l+1,b-t+1);
        g.drawImage(c,-l,-t);
        return {c:crop,ox:ox+l,oy:oy+t};
    }
    // Entity-specific draws. Draw relative to e.x, e.y, with room for eaves.
    const painters = {
        fl_guard_booth: booth, fl_ministry_post: post, c1p_tower: tower,
        fl_trailer: caravan, d_gearstor: (A,w,d,l) => canopy(A,w,d,l,false), ow_shelter: (A,w,d,l) => canopy(A,w,d,l,true),
        c1p_maqam: shrine, tunnel_mouth: shaft,
        dorm_bldg: bunkhouse, foreman_bldg: office, fl_digshed: (A,w,d,l) => shed(A,w,d,l,false), fl_toolshed: (A,w,d,l) => shed(A,w,d,l,true),
        tent_bldg: (A,w,d,l) => marquee(A,w,d,l,false), c1m_mess: (A,w,d,lights) => marquee(A,w,d,lights,true), c1m_hanatent: roundTent,
    };
    function sprite(e) {
        const paint = painters[e.id];
        if (!paint || !e.spr) return e.spr;
        const st = stage(e.w, e.d, 75, 14), windows = [];
        st.g.translate(st.x, st.y);
        paint(st.A, e.w, e.d, windows, e.spr);
        st.g.setTransform(1, 0, 0, 1, 0, 0);
        return { ...e.spr, ...trim(st), windows };
    }
    return { sprite };
})();
