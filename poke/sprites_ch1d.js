// ============================================================
// THE CODEX OF GIZA — POKE STYLE: PORT SAID'S SPRITES (poke/sprites_ch1d.js)
// Chapter 1-D's buildings, ships and landmarks, drawn the same crisp way
// as the others: flat colours, a light edge toward the sun (upper left),
// a dark one away from it, a 1-px outline round each shape.
// A canal city built by the French and the British in the 1860s: tall
// houses with wooden galleries on every floor, shutters, the green domes
// of the Canal Authority; and south of it, a modern container port.
// ============================================================

// ---- THE BALCONIED HOUSES ----
// Port Said's old houses: three or four storeys, a wooden gallery (a long
// veranda on posts) across the front of every upper floor, tall louvred
// shutters behind it, shops on the ground floor. Each house its own paint,
// its own gallery colour, its own roof clutter.
const PSWALL = {
    cream: ['#fbf0d8', '#efe0bc', '#d6c49c', '#ae9a74'], ochre: ['#f8dca0', '#ecc880', '#d0a860', '#a88440'], rose: ['#f8dcd0', '#ecc4b4', '#d0a494', '#a87e70'],
    sage: ['#e4ecd4', '#ccdab8', '#aec098', '#8a9c76'], grey: ['#eceae4', '#d6d2c8', '#b6b2a6', '#908c82'], blue: ['#e0eaf2', '#c6d6e4', '#a2b6c8', '#7c90a4'],
};
const PSWOOD = { green: ['#5a9a6a', '#3e7a50', '#2c5c3a', '#1c3e26'], brown: ['#a87a4e', '#86603a', '#64442a', '#42301c'], blue: ['#6a8aa8', '#4a6a8a', '#36506c', '#22364a'], red: ['#b05a44', '#8a4030', '#682e22', '#461e16'], white: ['#f8f8f2', '#dcdcd4', '#b8b8b0', '#8e8e86'] };
const PSHSTY = {
    1: { wall: 'ochre', wood: 'green', fl: 3, shops: 1 }, 2: { wall: 'cream', wood: 'brown', fl: 3 }, 3: { wall: 'rose', wood: 'green', fl: 2 },
    4: { wall: 'sage', wood: 'brown', fl: 3, shops: 2 }, 5: { wall: 'cream', wood: 'blue', fl: 4, shops: 1 }, 6: { wall: 'grey', wood: 'red', fl: 3 },
    7: { wall: 'ochre', wood: 'brown', fl: 2, shops: 1 }, 8: { wall: 'blue', wood: 'white', fl: 3 }, 9: { wall: 'rose', wood: 'brown', fl: 4, shops: 2 },
    10: { wall: 'cream', wood: 'green', fl: 2 }, 11: { wall: 'sage', wood: 'red', fl: 3, shops: 1 }, 12: { wall: 'ochre', wood: 'blue', fl: 3 },
};
const PS_BITS = {
    // a tall louvred shutter-door, open (dark room, a curtain) or shut
    shutter(A, x, y, h, B, open, lit) {
        if (open) { A.r(x, y, 10, h, lit ? '#ffd878' : '#3a2e2a'); if (lit) A.r(x, y + (h >> 1), 10, h - (h >> 1), '#f5b54e'); A.r(x + 1, y + 1, 3, h - 1, lit ? '#e0703c' : '#c8b8a0'); A.r(x - 4, y, 4, h, B[1]); A.r(x + 10, y, 4, h, B[1]); for (let j = y + 1; j < y + h; j += 2) { A.hl(x - 4, j, 4, B[2]); A.hl(x + 10, j, 4, B[2]); } }
        else { A.r(x, y, 10, h, B[1]); A.vl(x, y, h, B[0]); A.vl(x + 5, y, h, B[3]); A.vl(x + 9, y, h, B[2]); for (let j = y + 2; j < y + h - 1; j += 2) { A.hl(x + 1, j, 4, B[2]); A.hl(x + 6, j, 3, B[2]); } }
        A.hl(x - 1, y - 1, 12, '#fffaf0');
    },
    // a wooden gallery across the whole front: the floor slab, posts, a railing with balusters
    gallery(A, x, y, w, B, pots) {
        A.r(x - 3, y, w + 6, 4, B[1]); A.hl(x - 3, y, w + 6, B[0]); A.hl(x - 3, y + 3, w + 6, B[3]);                                    // the floor of the gallery, seen edge-on
        A.r(x - 1, y + 4, w + 2, 2, 'rgba(0,0,0,0.16)');
        A.hl(x - 3, y - 9, w + 6, B[0]); A.hl(x - 3, y - 8, w + 6, B[2]);                                                                // the handrail
        for (let i = x - 1; i < x + w + 2; i += 3) A.vl(i, y - 7, 7, B[2]);                                                               // balusters
        for (const k of pots || []) { const px = x + k; A.r(px, y - 5, 5, 4, '#b8643c'); A.ell(px + 2, y - 7, 3, 2, k % 2 ? '#d8389a' : '#3e8a30'); }
    },
    posts(A, x, top, bottom, w, B) { for (let i = 0; i <= w; i += Math.max(22, Math.round(w / Math.round(w / 26)))) { const px = Math.min(x + i, x + w - 3); A.r(px - 1, top, 3, bottom - top, B[1]); A.vl(px - 1, top, bottom - top, B[0]); A.vl(px + 1, top, bottom - top, B[3]); } },
    cornice(A, x, y, w, P) { A.r(x - 3, y, w + 6, 5, P[0]); A.hl(x - 3, y + 5, w + 6, P[3]); for (let i = x; i < x + w; i += 6) A.r(i, y + 6, 3, 2, P[2]); },
    shopfront(A, cx, gy, B, kind) {                                  // a ground-floor shop: a sign, a striped awning or a rolled shutter, what's inside
        const x = cx - 13, w = 26;
        A.r(x, gy, w, 26, '#2a2420');
        if (kind % 3 === 0) { A.r(x, gy, w, 9, '#9aa4ac'); for (let j = 1; j < 9; j += 2) A.hl(x, gy + j, w, '#7a848c'); A.hl(x, gy + 9, w, '#5a6068'); for (let k = 0; k < 5; k++) A.r(x + 2 + k * 5, gy + 14, 3, 12, ['#f0c040', '#d04838', '#58a848', '#3a70c8', '#f4f4f0'][k]); }   // a shutter half up, boxes on shelves
        else { const c = kind % 3 === 1 ? ['#d04838', '#f4f4f0'] : ['#2e7a58', '#f4f4f0']; for (let i = 0; i < w + 4; i += 4) A.r(x - 2 + i, gy - 2, 2, 6, c[(i >> 2) & 1]); A.hl(x - 2, gy + 4, w + 4, '#3a2a1c'); A.r(x + 3, gy + 10, w - 6, 3, '#e8d8b0'); for (let k = 0; k < 4; k++) A.r(x + 4 + k * 5, gy + 6, 3, 4, ['#f08030', '#f0c040', '#d04838', '#58a848'][k]); A.r(x + 4, gy + 16, w - 8, 10, '#4a3a30'); }   // an awning, fruit in crates
        A.r(x, gy - 10, w, 7, B[2]); A.hl(x, gy - 10, w, B[0]); for (let i = 3; i < w - 3; i += 4) A.r(x + i, gy - 8, 2, 3, '#ffffff');   // the sign
    },
};
SPR_L['ps house'] = (w, d, o) => {
    const num = +(String(o.id).match(/\d+$/) || [1])[0], R = rng(o.id), S = PSHSTY[num] || PSHSTY[1], H = PS_BITS;
    const P = PSWALL[S.wall], B = PSWOOD[S.wood], fl = S.fl, FH = 24, WH = 14 + fl * FH, rd = d - 28, lift = WH - 28, st = stage(w, d, lift + 20), { A } = st, x = st.x, top = st.y - lift;
    roofFlat(A, x, top, w, rd, PSWALL.grey);
    roofTank(A, x + 8 + Math.floor(R() * (w - 40)), top + 4);
    if (R() < 0.7) roofDish(A, x + w - 20, top + 6 + Math.floor(R() * 10));
    if (num % 3 === 0) { const ly = top + rd - 18; for (let i = x + 8; i < x + w - 10; i++) A.px(i, ly + Math.round(Math.sin((i - x) / w * Math.PI) * 2), '#5a6068'); for (let k = 0; k < 4; k++) { const cx = x + 12 + k * ((w - 30) / 4) | 0, c = ['#ffffff', '#3a70c8', '#d04838', '#f0c040'][(k + num) % 4]; A.r(cx, ly + 2, 7, 7, c); A.hl(cx, ly + 8, 7, shade(c, -0.25)); } }   // washing on the roof
    if (num % 4 === 1) { A.r(x + w - 34, top + 6, 22, 16, P[1]); A.r(x + w - 34, top + 6, 22, 3, P[0]); A.r(x + w - 28, top + 12, 8, 10, B[2]); }   // a rooftop room
    // ---- the front ----
    const wy = top + rd;
    A.r(x, wy, w, WH, P[1]); A.r(x, wy, 3, WH, P[0]); A.r(x + w - 3, wy, 3, WH, P[2]);
    for (let k = 0; k < 3; k++) A.r(x + 6 + Math.floor(R() * (w - 26)), wy + 10 + Math.floor(R() * (WH - 30)), 8 + Math.floor(R() * 10), 3, P[2]);   // weather stains
    H.cornice(A, x, wy, w, P);
    const n = Math.max(2, Math.round(w / 30)), sw = w / n, cxs = [...Array(n)].map((_, i) => Math.round(x + sw * (i + 0.5)));
    const gy = wy + WH - 28, di = Math.floor(R() * n), shopI = new Set(); for (let k = 0; k < (S.shops || 0); k++) shopI.add((di + 1 + k) % n);
    // the upper floors: shutters, then the gallery in front of them
    for (let f = 1; f < fl; f++) {
        const fy = gy - f * FH;                                         // the top of this floor's openings
        cxs.forEach(cx => H.shutter(A, cx - 5, fy, 18, B, R() < 0.45, R() < 0.12));
        H.gallery(A, x + 2, fy + 18, w - 4, B, f === 1 ? [6 + Math.floor(R() * 10), w - 20] : (R() < 0.5 ? [w >> 1] : []));
    }
    if (fl > 1) H.posts(A, x + 3, gy - (fl - 1) * FH - 6, gy + 22, w - 6, B);
    // the ground floor: the door, shops, windows with iron bars
    A.r(x, gy - 2, w, 30, P[2]); A.hl(x, gy - 2, w, P[0]);
    cxs.forEach((cx, i) => {
        if (i === di) { door(A, cx - 8, gy + 2, 16, 26, B, P); A.ell(cx, gy + 1, 10, 4, P[1]); A.ell(cx, gy + 1, 8, 3, B[1]); A.r(cx - 12, gy + 4, 3, 4, '#f4f4f0'); A.px(cx - 11, gy + 5, B[3]); }
        else if (shopI.has(i)) H.shopfront(A, cx, gy + 2, B, num + i);
        else { win(A, cx - 6, gy + 6, 12, 12, { frame: P }); for (let k = 0; k < 4; k++) A.vl(cx - 5 + k * 3, gy + 5, 14, '#3a3e48'); }
    });
    A.r(x, wy + WH - 3, w, 3, P[3]);
    return fit(st, { doorFrac: (cxs[di] - x) / w, light: { x: (cxs[di] - x) - (w >> 1), y: -10, r: 36, far: 70, c: '#ffe8b0' } });
};

// ---- THE HOTEL ----
SPR_L['ps hotel'] = (w, d) => {                                       // four storeys of galleries on the waterfront, a sign on the roof, a striped awning over the door, flags
    const P = PSWALL.cream, B = PSWOOD.white, FH = 24, fl = 4, WH = 14 + fl * FH, rd = d - 28, lift = WH - 28, st = stage(w, d, lift + 34), { A } = st, x = st.x, top = st.y - lift, H = PS_BITS;
    roofFlat(A, x, top, w, rd, PSWALL.grey); roofTank(A, x + 12, top + 6); roofAC(A, x + w - 44, top + 10); roofAC(A, x + w - 26, top + 12);
    const sx = x + (w >> 1) - 40; A.r(sx + 6, top - 4, 2, 14, '#5a6068'); A.r(sx + 72, top - 4, 2, 14, '#5a6068'); A.r(sx, top - 26, 80, 22, '#203c74'); A.r(sx + 1, top - 25, 78, 20, '#2e5aa0'); A.hl(sx + 1, top - 25, 78, '#5a86cc');   // the roof sign
    for (let i = 0; i < 5; i++) { const lx = sx + 10 + i * 13; A.r(lx, top - 21, 8, 12, '#fff4c0'); A.r(lx + 2, top - 19, 4, 8, '#2e5aa0'); }                       // HOTEL, in lit letters (roughly)
    const wy = top + rd;
    A.r(x, wy, w, WH, P[1]); A.r(x, wy, 3, WH, P[0]); A.r(x + w - 3, wy, 3, WH, P[2]); H.cornice(A, x, wy, w, P);
    const n = Math.round(w / 28), sw = w / n, cxs = [...Array(n)].map((_, i) => Math.round(x + sw * (i + 0.5))), mid = n >> 1, gy = wy + WH - 28;
    for (let f = 1; f < fl; f++) { const fy = gy - f * FH; cxs.forEach((cx, i) => H.shutter(A, cx - 5, fy, 18, PSWOOD.green, (i + f) % 3 === 0, (i * 7 + f) % 9 === 0)); H.gallery(A, x + 2, fy + 18, w - 4, B, f === 1 ? [10, w - 30, (w >> 1) + 30] : []); }
    H.posts(A, x + 3, gy - (fl - 1) * FH - 6, gy + 22, w - 6, B);
    A.r(x, gy - 2, w, 30, P[2]); A.hl(x, gy - 2, w, P[0]);
    cxs.forEach((cx, i) => {
        if (i === mid) { A.r(cx - 14, gy + 2, 28, 26, '#6a4424'); A.r(cx - 12, gy + 4, 11, 24, '#8a5a32'); A.r(cx + 1, gy + 4, 11, 24, '#8a5a32'); for (const gx of [cx - 10, cx + 3]) { A.r(gx, gy + 7, 7, 9, '#c8e4f4'); A.r(gx, gy + 18, 7, 7, '#6a4424'); } A.r(cx - 2, gy + 14, 1, 3, '#f0c040'); A.r(cx + 1, gy + 14, 1, 3, '#f0c040'); }   // the doors, brass handles
        else { win(A, cx - 7, gy + 6, 14, 14, { frame: P, lit: i % 2 === 0 }); }
    });
    const ax = cxs[mid] - 22; for (let i = 0; i < 44; i += 4) A.r(ax + i, gy - 6, 2, 8, ['#2e5aa0', '#f4f4f0'][(i >> 2) & 1]); A.hl(ax, gy + 2, 44, '#1c2a48');   // the awning over the door
    for (const fx of [x + 10, x + w - 14]) { A.vl(fx, gy - 30, 30, '#86949e'); A.r(fx + 1, gy - 30, 10, 3, '#d0402f'); A.r(fx + 1, gy - 27, 10, 3, '#ffffff'); A.r(fx + 1, gy - 24, 10, 3, '#20242c'); }   // flags
    A.r(cxs[mid] - 8, gy - 14, 16, 6, '#c89020'); A.hl(cxs[mid] - 8, gy - 14, 16, '#ffe890');                                                                 // the brass plate: three stars, once
    return fit(st, { doorFrac: (cxs[mid] - x) / w, light: { x: (cxs[mid] - x) - (w >> 1), y: -14, r: 70, far: 140, c: '#ffe8b0' } });
};

// ---- MAGDY'S STUDIO ----
SPR_L['photo studio'] = (w, d) => {                                   // two storeys, a gallery upstairs, and below a window full of framed photographs: weddings, babies, a football team
    const P = PSWALL.blue, B = PSWOOD.brown, FH = 24, WH = 14 + 2 * FH, rd = d - 28, lift = WH - 28, st = stage(w, d, lift + 16), { A } = st, x = st.x, top = st.y - lift, H = PS_BITS;
    roofFlat(A, x, top, w, rd, PSWALL.grey); roofDish(A, x + w - 24, top + 8); roofTank(A, x + 10, top + 6);
    const wy = top + rd, gy = wy + WH - 28;
    A.r(x, wy, w, WH, P[1]); A.r(x, wy, 3, WH, P[0]); A.r(x + w - 3, wy, 3, WH, P[2]); H.cornice(A, x, wy, w, P);
    for (const cx of [x + 22, x + w - 22]) H.shutter(A, cx - 5, gy - FH, 18, B, cx > x + 30, false);
    H.gallery(A, x + 2, gy - FH + 18, w - 4, B, [w >> 1]); H.posts(A, x + 3, gy - FH - 6, gy + 22, w - 6, B);
    A.r(x, gy - 2, w, 30, P[2]); A.hl(x, gy - 2, w, P[0]);
    A.r(x + 4, gy - 12, w - 8, 9, '#20242c'); A.hl(x + 4, gy - 12, w - 8, '#5a6272'); for (let i = 0; i < 6; i++) A.r(x + 10 + i * 6, gy - 10, 4, 5, '#f0c040'); A.ell(x + w - 18, gy - 8, 4, 3, '#e8eef0'); A.ell(x + w - 18, gy - 8, 2, 2, '#20242c');   // STUDIO, and a camera lens
    const wx = x + 6, ww = w - 44; A.r(wx - 2, gy + 2, ww + 4, 24, '#3a2e24'); A.r(wx, gy + 4, ww, 20, '#cfe0ea');                                               // the shop window
    for (let k = 0; k < 6; k++) { const fx = wx + 3 + (k % 3) * Math.floor(ww / 3), fy = gy + 6 + Math.floor(k / 3) * 9, c = ['#f4f4f0', '#f8e0e8', '#e8e0c8', '#d8e8f4', '#f4f4f0', '#e8d8b8'][k]; A.r(fx, fy, Math.floor(ww / 3) - 6, 7, '#c89020'); A.r(fx + 1, fy + 1, Math.floor(ww / 3) - 8, 5, c); A.r(fx + 3, fy + 2, 2, 3, '#5a4a40'); if (k % 2 === 0) A.r(fx + 6, fy + 2, 2, 3, '#f4f4f0'); }   // framed photos
    door(A, x + w - 28, gy + 2, 16, 26, B, P);
    return fit(st, { doorFrac: (w - 20) / w, light: { x: w - 20 - (w >> 1), y: -10, r: 40, far: 80, c: '#ffe8b0' } });
};

// ---- THE SHIPPING AGENT ----
SPR_L['shipping agent'] = (w, d) => {                                 // a narrow three-storey office: brass plates by the door, air conditioners in every window, a blue sign
    const P = PSWALL.grey, B = PSWOOD.blue, FH = 24, fl = 3, WH = 14 + fl * FH, rd = d - 28, lift = WH - 28, st = stage(w, d, lift + 16), { A } = st, x = st.x, top = st.y - lift, H = PS_BITS;
    roofFlat(A, x, top, w, rd, PSWALL.grey); roofAC(A, x + 10, top + 8); roofAC(A, x + 30, top + 6); roofDish(A, x + w - 22, top + 8);
    const wy = top + rd, gy = wy + WH - 28; A.r(x, wy, w, WH, P[1]); A.r(x, wy, 3, WH, P[0]); A.r(x + w - 3, wy, 3, WH, P[2]); H.cornice(A, x, wy, w, P);
    const cxs = [x + 24, x + (w >> 1), x + w - 24];
    for (let f = 1; f < fl; f++) { const fy = gy - f * FH; cxs.forEach((cx, i) => { win(A, cx - 7, fy + 2, 14, 13, { frame: P }); if ((i + f) % 2) { A.r(cx - 6, fy + 16, 12, 6, '#e6eaef'); A.hl(cx - 6, fy + 16, 12, '#ffffff'); A.ell(cx, fy + 19, 2, 2, '#5a6872'); } }); A.r(x, fy + 20, w, 2, P[0]); }
    A.r(x, gy - 2, w, 30, P[2]); A.hl(x, gy - 2, w, P[0]);
    A.r(x + 8, gy - 14, w - 16, 10, '#1c3a6a'); A.hl(x + 8, gy - 14, w - 16, '#3a6aaa'); for (let i = 0; i < 9; i++) A.r(x + 14 + i * 7, gy - 12, 5, 6, '#ffffff');   // the agency's sign
    const cx = x + (w >> 1); door(A, cx - 10, gy + 2, 20, 26, ['#6a7a8a', '#4a5a6a', '#36424e', '#222a32'], P); A.r(cx - 9, gy + 5, 18, 10, '#bcd8e8');            // a glass door
    for (const bx of [cx - 22, cx + 14]) { A.r(bx, gy + 6, 8, 10, '#c89020'); A.hl(bx, gy + 6, 8, '#ffe890'); A.hl(bx + 1, gy + 9, 6, '#806010'); A.hl(bx + 1, gy + 12, 5, '#806010'); }   // brass plates
    for (const wx of [x + 10, x + w - 22]) win(A, wx, gy + 6, 12, 12, { frame: P });
    return fit(st, { doorFrac: 0.5, light: { x: 0, y: -10, r: 40, far: 80, c: '#e8f0ff' } });
};

// ---- THE CANAL AUTHORITY ----
SPR_L['canal authority'] = (w, d) => {                                // the Suez Canal Authority: white arcades on two floors, and three green domes against the sky
    const P = ['#ffffff', '#f0eee6', '#d4d0c4', '#aaa698'], G = ['#7ad08a', '#3ea060', '#2a7a48', '#1a5432'], WH = 66, rd = d - 28, lift = WH - 28, st = stage(w, d, lift + 64), { A } = st, x = st.x, top = st.y - lift, wy = top + rd;
    roofFlat(A, x, top, w, rd, P);
    const dome = (cx, by, r) => { A.r(cx - r - 2, by - 6, 2 * r + 4, 8, P[1]); A.hl(cx - r - 2, by - 6, 2 * r + 4, P[0]); A.r(cx - r + 1, by - 14, 2 * r - 2, 8, P[2]); for (let i = -r + 3; i < r - 2; i += 5) A.r(cx + i, by - 13, 2, 5, '#3a4a5a'); A.ell(cx, by - 16, r, r, G[1]); A.ell(cx - (r >> 2), by - 16 - (r >> 2), r * 0.62, r * 0.62, G[0]); A.ell(cx + (r >> 2), by - 12, r * 0.4, r * 0.32, G[2]); for (let k = -1; k <= 1; k++) A.line(cx + k * (r >> 1), by - 6 - (r >> 2), cx + k * (r >> 2), by - 16 - r + 2, G[3]); A.vl(cx, by - 16 - r - 8, 8, '#c89020'); A.ell(cx, by - 16 - r - 9, 2, 2, '#f0c040'); };
    dome(x + 26, top + 22, 12); dome(x + w - 26, top + 22, 12); dome(x + (w >> 1), top + 24, 20);
    A.r(x, wy, w, WH, P[1]); A.r(x, wy, w, 4, P[2]); A.hl(x, wy + 4, w, P[3]); A.r(x, wy + 32, w, 3, P[0]); A.hl(x, wy + 35, w, P[3]);
    const n = Math.floor(w / 22), sw = w / n, mid = n >> 1;
    for (let i = 0; i < n; i++) {
        const cx = Math.round(x + sw * (i + 0.5));
        A.r(cx - 7, wy + 12, 14, 18, '#3a5a6a'); A.ell(cx, wy + 12, 7, 5, '#3a5a6a'); A.r(cx - 7, wy + 22, 14, 8, '#56788a'); A.r(cx - 9, wy + 29, 18, 2, P[0]);   // the upper arcade
        if (i === mid) { A.r(cx - 9, wy + 40, 18, WH - 40, '#5a3a20'); A.ell(cx, wy + 40, 9, 6, '#5a3a20'); A.vl(cx, wy + 40, WH - 40, '#3a2410'); }
        else { A.r(cx - 7, wy + 42, 14, WH - 46, '#2c3a44'); A.ell(cx, wy + 42, 7, 5, '#2c3a44'); A.r(cx - 7, wy + 52, 14, WH - 56, '#46586a'); }
        A.r(cx - sw / 2 | 0, wy + 38, 3, WH - 38, P[0]);                                                                                                   // the piers
    }
    const fx = x + (w >> 1) - 1; A.r(fx, top - 56, 2, 20, '#86949e'); A.r(fx + 2, top - 56, 14, 3, '#d0402f'); A.r(fx + 2, top - 53, 14, 3, '#ffffff'); A.r(fx + 2, top - 50, 14, 3, '#20242c'); A.px(fx + 9, top - 52, '#f0c040');   // the flag over the big dome
    return fit(st, { light: { x: 0, y: -14, r: 80, far: 160, c: '#f0f8ff' } });
};

// ---- THE CHURCH ----
SPR_L['ps church'] = (w, d) => {                                       // a cream church with a square bell tower, a rose window over the door, a cross on top
    const P = PSWALL.cream, WH = 60, rd = d - 28, lift = WH - 28, st = stage(w, d, lift + 70), { A } = st, x = st.x, top = st.y - lift, wy = top + rd;
    const ridge = top + Math.round(rd * 0.5); A.r(x + 30, top, w - 30, rd, '#b8643c'); A.r(x + 30, ridge, w - 30, rd - (ridge - top), '#d07a4e'); for (let i = x + 33; i < x + w - 2; i += 6) A.vl(i, top + 2, rd - 3, '#a05030'); A.hl(x + 30, ridge, w - 30, '#e8a070');   // a tiled roof
    const tx = x + 2, tw = 28, th = WH + 60; A.r(tx, wy - 60, tw, th, P[1]); A.vl(tx, wy - 60, th, P[0]); A.vl(tx + tw - 1, wy - 60, th, P[3]);              // the bell tower
    A.r(tx + 8, wy - 50, 12, 16, '#2c2a30'); A.ell(tx + 14, wy - 50, 6, 4, '#2c2a30'); A.ell(tx + 14, wy - 40, 4, 4, '#c89020'); A.r(tx - 2, wy - 62, tw + 4, 4, P[0]); A.hl(tx - 2, wy - 58, tw + 4, P[3]);
    A.poly([[tx - 1, wy - 62], [tx + 14, wy - 76], [tx + tw, wy - 62]], '#b8643c'); A.vl(tx + 14, wy - 92, 16, '#3a3e48'); A.hl(tx + 9, wy - 86, 11, '#3a3e48');   // the spire, the cross
    A.r(tx + 10, wy - 20, 8, 12, '#2c3a44');
    const bx = x + 30, bw = w - 30; A.r(bx, wy, bw, WH, P[1]); A.r(bx, wy, bw, 4, P[2]); A.vl(bx + bw - 1, wy, WH, P[3]);
    const cx = bx + (bw >> 1); A.ell(cx, wy + 18, 11, 11, P[3]); A.ell(cx, wy + 18, 9, 9, '#3a70c8'); for (let k = 0; k < 8; k++) A.line(cx, wy + 18, cx + Math.round(Math.cos(k * 0.785) * 9), wy + 18 + Math.round(Math.sin(k * 0.785) * 9), '#f0c040'); A.ell(cx, wy + 18, 3, 3, '#d04838');   // the rose window
    A.r(cx - 10, wy + 36, 20, WH - 36, '#5a3a20'); A.ell(cx, wy + 36, 10, 7, '#5a3a20'); A.vl(cx, wy + 36, WH - 36, '#3a2410'); A.r(cx - 12, wy + WH - 2, 24, 2, P[2]);
    for (const wx of [bx + 10, bx + bw - 18]) { A.r(wx, wy + 30, 8, 20, '#4a6a9a'); A.ell(wx + 4, wy + 30, 4, 3, '#4a6a9a'); A.r(wx + 1, wy + 34, 6, 14, '#6a8ac0'); }
    return fit(st, { light: { x: (cx - x) - (w >> 1), y: -10, r: 46, far: 90, c: '#ffe8b0' } });
};

// ---- THE MOSQUE ----
SPR_L['ps mosque'] = (w, d) => {                                       // a big white mosque, a dome over the prayer hall, a tall minaret with two balconies
    const P = ['#fcfaf2', '#ece6d6', '#d2cab6', '#aea48c'], G = ['#d8e4ec', '#a8bccc', '#7a90a4', '#526678'], WH = 50, rd = d - 28, lift = WH - 28, st = stage(w, d, lift + 96), { A } = st, x = st.x, top = st.y - lift, wy = top + rd;
    roofFlat(A, x, top, w - 24, rd, P);
    const dx = x + Math.round((w - 24) * 0.5), dy = top + 16; A.r(dx - 24, dy + 4, 48, 12, P[1]); for (let i = -20; i < 20; i += 6) A.r(dx + i, dy + 6, 3, 7, '#3a4a5a'); A.ell(dx, dy, 22, 20, G[1]); A.ell(dx - 6, dy - 6, 13, 11, G[0]); A.ell(dx + 9, dy + 6, 8, 7, G[2]); A.vl(dx, dy - 30, 10, '#c89020'); A.ell(dx, dy - 31, 3, 2, '#f0c040');   // the dome
    const mx = x + w - 20, mw = 14; A.r(mx, top - 90, mw, WH + 90 + rd - 4, P[1]); A.vl(mx, top - 90, WH + 86 + rd, P[0]); A.vl(mx + mw - 1, top - 90, WH + 86 + rd, P[3]);   // the minaret
    for (const by of [top - 40, top - 80]) { A.r(mx - 4, by, mw + 8, 4, P[0]); A.hl(mx - 4, by + 4, mw + 8, P[3]); for (let i = mx - 3; i < mx + mw + 4; i += 3) A.vl(i, by - 5, 5, P[2]); A.hl(mx - 4, by - 5, mw + 8, P[2]); }
    A.poly([[mx - 1, top - 90], [mx + 7, top - 108], [mx + mw + 1, top - 90]], G[1]); A.vl(mx + 7, top - 116, 8, '#c89020'); A.r(mx + 3, top - 64, 8, 12, '#2c3a44'); A.r(mx + 3, top - 24, 8, 12, '#2c3a44');
    A.r(mx + mw - 3, top - 70, 5, 4, '#86949e');                                                                                                        // the loudspeaker
    A.r(x, wy, w - 24, WH, P[1]); A.r(x, wy, w - 24, 4, P[2]); A.hl(x, wy + 4, w - 24, P[3]);
    for (let i = 0; i < 9; i++) A.r(x + 6 + i * ((w - 36) / 9) | 0, wy + 6, 4, 3, '#2e7a58');                                                                // a green frieze of script
    const n = Math.floor((w - 24) / 26); for (let i = 0; i < n; i++) { const cx = Math.round(x + (w - 24) / n * (i + 0.5)); if (i === n >> 1) { A.r(cx - 10, wy + 18, 20, WH - 18, '#6a4424'); A.ell(cx, wy + 18, 10, 8, '#6a4424'); A.vl(cx, wy + 18, WH - 18, '#4a2c14'); } else { A.r(cx - 6, wy + 18, 12, 18, '#2c3a44'); A.ell(cx, wy + 18, 6, 5, '#2c3a44'); for (let k = 0; k < 3; k++) A.vl(cx - 4 + k * 4, wy + 15, 21, '#5a6878'); } }
    for (let k = 0; k < 6; k++) A.r(x + (w - 24) / 2 - 18 + k * 6 | 0, wy + WH - 3, 4, 2, ['#3a2a20', '#2a3a5a', '#5a3a20'][k % 3]);                       // shoes by the door
    return fit(st, { doorFrac: ((w - 24) / 2) / w, light: { x: Math.round((w - 24) / 2) - (w >> 1), y: -14, r: 50, far: 100, c: '#d8ffd8' } });
};

// ---- THE OLD LIGHTHOUSE ----
SPR_L['ps lighthouse'] = (w, d) => {                                   // Port Said's 1869 lighthouse: an octagonal tower of grey concrete, banded, its lamp room dark for years
    const st = stage(w, d, 168), { A } = st, x = st.x, foot = st.y + d - 2, cx = x + (w >> 1);
    const C = ['#e8e4dc', '#cfcac0', '#aeaaa0', '#86827a'];
    A.r(cx - 26, foot - 26, 52, 26, C[1]); A.hl(cx - 26, foot - 26, 52, C[0]); A.vl(cx + 25, foot - 26, 26, C[3]); door(A, cx - 7, foot - 22, 14, 22, ['#6a7a8a', '#4a5a6a', '#36424e', '#222a32'], C);   // the keeper's house at its foot
    for (let j = 0; j < 150; j++) {                                                                                                                      // the tower, narrowing as it climbs
        const y = foot - 26 - j, hw = Math.round(17 - j * 0.045), band = Math.floor(j / 22) % 2;
        A.r(cx - hw, y, hw * 2, 1, band ? C[2] : C[1]); A.r(cx - hw, y, 3, 1, band ? C[1] : C[0]); A.r(cx - hw + Math.round(hw * 0.7), y, 1, 1, C[2]); A.r(cx + hw - 3, y, 3, 1, C[3]);
    }
    for (let k = 0; k < 4; k++) A.r(cx - 2, foot - 50 - k * 30, 4, 7, '#2c3a44');                                                                     // little windows up the stair
    const ty = foot - 176; A.r(cx - 14, ty + 6, 28, 4, C[0]); A.hl(cx - 14, ty + 10, 28, C[3]); for (let i = cx - 13; i < cx + 14; i += 3) A.vl(i, ty + 1, 5, '#3a3e48'); A.hl(cx - 14, ty, 28, '#3a3e48');   // the gallery
    A.r(cx - 8, ty - 14, 16, 14, '#3a4250'); for (const lx of [cx - 5, cx, cx + 5]) A.vl(lx, ty - 14, 14, '#20242c'); A.r(cx - 7, ty - 12, 4, 9, '#5a6878');    // the lamp room, its glass dark
    A.poly([[cx - 10, ty - 14], [cx, ty - 22], [cx + 10, ty - 14]], '#2a3038'); A.vl(cx, ty - 28, 6, '#2a3038');
    return fit(st, { solid: [(w >> 1) - 26, d - 12, 52, 12] });
};

// ---- THE OLD DEPARTMENT STORE ----
SPR_L['ps store'] = (w, d) => {                                       // a grand shop of the 1920s on the corner: three floors, a dome over the corner, iron balconies, the big windows papered over
    const P = ['#f4e4c4', '#e2cea4', '#c4ae82', '#9a8460'], WH = 84, rd = d - 28, lift = WH - 28, st = stage(w, d, lift + 46), { A } = st, x = st.x, top = st.y - lift, wy = top + rd;
    roofFlat(A, x, top, w, rd, PSWALL.grey); roofTank(A, x + 40, top + 6);
    const dx = x + w - 30; A.r(dx - 20, top + 10, 40, 14, P[1]); A.ell(dx, top + 6, 20, 18, '#7a8a8a'); A.ell(dx - 6, top + 0, 11, 9, '#9aaaa8'); A.ell(dx + 8, top + 12, 7, 6, '#5a6a6a'); A.vl(dx, top - 20, 8, '#5a6068'); A.ell(dx, top - 21, 3, 2, '#86949e');   // the corner dome, its copper gone grey
    A.r(x, wy, w, WH, P[1]); A.r(x, wy, 3, WH, P[0]); A.r(x + w - 3, wy, 3, WH, P[2]); PS_BITS.cornice(A, x, wy, w, P);
    A.r(x + 12, wy + 9, w - 70, 10, P[2]); for (let i = 0; i < 12; i++) A.r(x + 18 + i * ((w - 90) / 12) | 0, wy + 11, 5, 6, i % 4 === 2 ? P[2] : '#b0a080');   // the painted name, faded to a ghost
    const n = Math.floor(w / 28), sw = w / n;
    for (let i = 0; i < n; i++) {
        const cx = Math.round(x + sw * (i + 0.5));
        for (const fy of [wy + 24, wy + 44]) { A.r(cx - 6, fy, 12, 14, '#3a3a40'); A.ell(cx, fy, 6, 4, '#3a3a40'); A.r(cx - 6, fy + 6, 12, 8, '#56565e'); A.hl(cx - 8, fy + 15, 16, '#3a3e48'); for (let k = cx - 7; k < cx + 8; k += 2) A.vl(k, fy + 10, 5, '#3a3e48'); }   // iron balconies, dark windows
        A.r(cx - 11, wy + 62, 22, 20, '#2a2420'); A.r(cx - 10, wy + 63, 20, 18, i % 3 === 1 ? '#c8c0a8' : '#d8d0b4'); A.line(cx - 8, wy + 66, cx + 6, wy + 78, '#b0a88c'); A.r(cx - 6, wy + 68, 6, 4, '#a89c80');   // the shop windows, papered over
    }
    A.r(x, wy + 58, w, 3, P[0]); A.hl(x, wy + 61, w, P[3]);
    return fit(st, {});
};

// ---- THE OLD CUSTOMS HOUSE ----
SPR_L['customs house'] = (w, d) => {                                  // two floors of dressed stone, arched windows boarded up, a crest with the paint gone, a padlocked door
    const P = ['#e8d8b8', '#d0bc98', '#b29e7a', '#8a7858'], WH = 62, rd = d - 28, lift = WH - 28, st = stage(w, d, lift + 18), { A } = st, x = st.x, top = st.y - lift, wy = top + rd;
    roofFlat(A, x, top, w, rd, P); for (let k = 0; k < 5; k++) A.r(x + 10 + k * ((w - 30) / 5) | 0, top + 8 + (k % 2) * 10, 8, 4, P[2]);                       // the roof, cracked, a weed or two
    A.r(x + 30, top + rd - 12, 4, 6, '#58a848'); A.r(x + w - 50, top + 10, 3, 5, '#3e8a30');
    A.r(x, wy, w, WH, P[1]); for (let j = 6; j < WH; j += 7) { A.hl(x, wy + j, w, P[2]); for (let i = ((j / 7) & 1) * 9; i < w; i += 18) A.vl(x + i, wy + j, 7, P[2]); }   // the stone courses
    A.r(x, wy, w, 5, P[0]); A.hl(x, wy + 5, w, P[3]); A.r(x, wy + 30, w, 3, P[0]); A.hl(x, wy + 33, w, P[3]);
    const cx0 = x + (w >> 1); A.ell(cx0, wy + 15, 9, 8, P[2]); A.ell(cx0, wy + 15, 6, 5, P[3]); A.r(cx0 - 2, wy + 11, 4, 8, P[2]);                             // the crest
    const n = Math.floor(w / 30), sw = w / n;
    for (let i = 0; i < n; i++) {
        const cx = Math.round(x + sw * (i + 0.5)); if (Math.abs(cx - cx0) < 14) continue;
        for (const fy of [wy + 10, wy + 40]) { A.r(cx - 7, fy, 14, 16, '#3a3028'); A.ell(cx, fy, 7, 5, '#3a3028'); for (let k = 0; k < 3; k++) { A.r(cx - 8, fy + 2 + k * 5, 16, 3, '#a88050'); A.hl(cx - 8, fy + 2 + k * 5, 16, '#c8a070'); } A.px(cx - 6, fy + 3, '#5a4a3a'); A.px(cx + 5, fy + 8, '#5a4a3a'); }   // boarded up
    }
    A.r(cx0 - 10, wy + 36, 20, WH - 36, '#5a4a3a'); A.ell(cx0, wy + 36, 10, 7, '#5a4a3a'); for (let k = 0; k < 4; k++) A.vl(cx0 - 8 + k * 5, wy + 34, WH - 34, '#3a3028');   // the old doors behind an iron grille
    A.r(cx0 - 3, wy + 46, 6, 7, '#86949e'); A.ell(cx0, wy + 46, 3, 3, '#5a6068');                                                                          // the padlock
    return fit(st, {});
};

// ---- THE BARBER'S ----
SPR_L['ps barber'] = (w, d) => {                                       // a narrow two-storey shop: the striped pole, a big mirror, a red chair, the gallery upstairs
    const P = PSWALL.ochre, B = PSWOOD.green, FH = 24, WH = 14 + 2 * FH, rd = d - 28, lift = WH - 28, st = stage(w, d, lift + 12), { A } = st, x = st.x, top = st.y - lift, H = PS_BITS;
    roofFlat(A, x, top, w, rd, PSWALL.grey);
    const wy = top + rd, gy = wy + WH - 28; A.r(x, wy, w, WH, P[1]); A.r(x, wy, 3, WH, P[0]); A.r(x + w - 3, wy, 3, WH, P[2]); H.cornice(A, x, wy, w, P);
    H.shutter(A, x + (w >> 1) - 5, gy - FH, 18, B, true, false); H.gallery(A, x + 2, gy - FH + 18, w - 4, B, [8]);
    A.r(x, gy - 2, w, 30, P[2]); A.r(x + 6, gy + 2, w - 12, 26, '#2a2420'); A.r(x + 8, gy + 4, w - 16, 10, '#bfe0f0'); A.hl(x + 8, gy + 4, w - 16, '#ffffff'); A.r(x + (w >> 1) - 4, gy + 16, 8, 12, '#d04838'); A.r(x + (w >> 1) - 5, gy + 15, 10, 2, '#3a3e48');
    const px = x + w - 6; A.r(px, gy - 2, 4, 14, '#ffffff'); for (let k = 0; k < 4; k++) { A.px(px, gy - 1 + k * 3, '#d04838'); A.px(px + 1, gy + k * 3, '#d04838'); A.px(px + 2, gy + 1 + k * 3, '#2466a8'); A.px(px + 3, gy + 2 + k * 3, '#2466a8'); } A.r(px - 1, gy - 3, 6, 1, '#c89020'); A.r(px - 1, gy + 12, 6, 1, '#c89020');
    return fit(st, { light: { x: 0, y: -10, r: 34, far: 70, c: '#ffe8b0' } });
};

// ---- THE WATERFRONT CAFÉ ----
SPR_L['ps cafe'] = (w, d) => {                                         // a café on the ground floor of a two-storey house: a green awning, the door open, a television inside
    const P = PSWALL.sage, B = PSWOOD.green, FH = 24, WH = 14 + 2 * FH, rd = d - 28, lift = WH - 28, st = stage(w, d, lift + 12), { A } = st, x = st.x, top = st.y - lift, H = PS_BITS;
    roofFlat(A, x, top, w, rd, PSWALL.grey); roofTank(A, x + 12, top + 6);
    const wy = top + rd, gy = wy + WH - 28; A.r(x, wy, w, WH, P[1]); A.r(x, wy, 3, WH, P[0]); A.r(x + w - 3, wy, 3, WH, P[2]); H.cornice(A, x, wy, w, P);
    for (const cx of [x + 22, x + (w >> 1) + 8, x + w - 20]) H.shutter(A, cx - 5, gy - FH, 18, B, cx % 2 === 0, false);
    H.gallery(A, x + 2, gy - FH + 18, w - 4, B, [12, w - 24]); H.posts(A, x + 3, gy - FH - 6, gy + 22, w - 6, B);
    A.r(x, gy - 2, w, 30, P[2]); A.r(x + 6, gy + 4, w - 12, 24, '#2a2420'); A.r(x + 12, gy + 8, 16, 10, '#20242c'); A.r(x + 13, gy + 9, 14, 8, '#58a0e0'); A.r(x + 15, gy + 14, 6, 3, '#58a848');   // inside: the television, the football
    A.r(x + w - 30, gy + 10, 18, 12, '#c8a070'); A.hl(x + w - 30, gy + 10, 18, '#e8c890'); for (let k = 0; k < 4; k++) A.r(x + w - 28 + k * 4, gy + 6, 3, 4, '#ffffff');   // the counter, glasses
    for (let i = 0; i < w + 4; i += 6) A.r(x - 2 + i, gy - 4, 4, 8, ['#2e7a58', '#f4f4f0'][((i / 6) | 0) & 1]); A.hl(x - 2, gy + 4, w + 4, '#1c3e26');             // the awning
    return fit(st, { doorFrac: 0.5, light: { x: 0, y: -8, r: 50, far: 100, c: '#ffe8b0' } });
};
SPR_L['café terrace'] = (w, d) => {                                   // tables out on the pavement: tin tables, plastic chairs, a shisha pipe, glasses of tea
    const st = propStage(w, d, w, 30), { A } = st, x = st.x, y = st.y;
    for (let k = 0; k < 3; k++) {
        const tx = x + 10 + k * Math.floor((w - 20) / 3);
        A.r(tx - 6, y + 22, 4, 6, '#d04838'); A.r(tx - 6, y + 16, 4, 6, '#e05848'); A.r(tx + 14, y + 22, 4, 6, '#d04838'); A.r(tx + 14, y + 16, 4, 6, '#e05848');   // chairs
        A.ell(tx + 6, y + 16, 9, 4, '#c8ccd0'); A.ell(tx + 6, y + 15, 8, 3, '#e6eaef'); A.r(tx + 5, y + 18, 2, 10, '#86949e');                             // the table
        A.r(tx + 2, y + 11, 2, 4, '#c87030'); A.r(tx + 9, y + 12, 2, 3, '#ffffff');
        if (k === 1) { A.r(tx + 18, y + 2, 4, 20, '#4ab0a0'); A.ell(tx + 20, y + 22, 5, 3, '#2a8a80'); A.r(tx + 19, y, 2, 3, '#c89020'); A.line(tx + 18, y + 10, tx + 8, y + 14, '#3a3e48'); }   // a shisha
    }
    return propFit(st, w, d, { solid: [0, d - 10, w, 10] });
};

// ---- THE EMPTY PEDESTAL ----
SPR_L['empty pedestal'] = (w, d) => {                                 // the plinth at the canal mouth where de Lesseps stood until 1956: steps, a tall dressed-stone block, nobody on top
    const st = stage(w, d, 74), { A } = st, x = st.x, foot = st.y + d - 2, cx = x + (w >> 1), C = ['#f0e4cc', '#dccaa8', '#bca886', '#968260'];
    for (let k = 0; k < 3; k++) { const sw = 58 - k * 10, sy = foot - 6 - k * 6; A.r(cx - (sw >> 1), sy, sw, 6, C[1]); A.hl(cx - (sw >> 1), sy, sw, C[0]); A.vl(cx + (sw >> 1) - 1, sy, 6, C[3]); }   // the steps
    const bw = 26, by = foot - 76; A.r(cx - 13, by, bw, 58, C[1]); A.vl(cx - 13, by, 58, C[0]); A.vl(cx - 12, by, 58, C[0]); A.vl(cx + 12, by, 58, C[3]); A.vl(cx + 11, by, 58, C[2]);   // the block
    A.r(cx - 16, by - 4, 32, 5, C[0]); A.hl(cx - 16, by + 1, 32, C[3]); A.r(cx - 15, by + 50, 30, 4, C[0]); A.hl(cx - 15, by + 54, 30, C[3]);
    A.r(cx - 8, by + 14, 16, 12, C[2]); A.r(cx - 7, by + 15, 14, 10, C[1]); for (let i = 0; i < 3; i++) A.hl(cx - 5, by + 17 + i * 3, 10, C[3]);              // the plaque, worn smooth
    A.r(cx - 6, by - 7, 4, 3, C[2]); A.r(cx + 3, by - 7, 4, 3, C[2]);                                                                                     // where his feet were bolted
    A.r(cx - 9, by + 36, 6, 2, '#3a70c8'); A.r(cx - 1, by + 35, 8, 3, '#d04838');                                                                        // a little graffiti, a heart
    return fit(st, { solid: [(w >> 1) - 29, d - 18, 58, 18] });
};

// ---- ON THE WATERFRONT ----
SPR_L['ps bench'] = (w, d) => { const st = propStage(w, d, 30, 18), { A } = st, x = st.x, y = st.y; A.r(x + 1, y + 4, 28, 3, '#2e7a58'); A.r(x + 1, y + 9, 28, 3, '#3e9a6a'); A.hl(x + 1, y + 9, 28, '#5ab080'); for (const lx of [x + 3, x + 25]) { A.r(lx, y + 2, 2, 16, '#20242c'); } A.r(x, y + 12, 30, 2, '#20242c'); return propFit(st, w, d, { solid: [w / 2 - 15, d - 8, 30, 8] }); };
SPR_L['lifebelt'] = (w, d) => { const st = propStage(w, d, 18, 30), { A } = st, x = st.x, y = st.y; A.r(x + 8, y + 10, 3, 20, '#86949e'); A.ell(x + 9, y + 9, 8, 8, '#f07030'); A.ell(x + 9, y + 9, 4, 4, '#1c1e24'); for (const [dx, dy] of [[0, -7], [0, 6], [-7, 0], [6, 0]]) A.r(x + 8 + dx, y + 8 + dy, 3, 3, '#ffffff'); return propFit(st, w, d, { solid: [w / 2 - 3, d - 6, 6, 6] }); };
SPR_L['ferry landing'] = (w, d) => {                                  // a shelter on posts over the gangway: a tin roof, a bench, a timetable nobody reads (it's every few minutes)
    const st = propStage(w, d, w, 54), { A } = st, x = st.x, y = st.y;
    A.r(x + 2, y + 2, w - 4, 10, '#2e7a58'); A.hl(x + 2, y + 2, w - 4, '#5ab080'); for (let i = x + 4; i < x + w - 4; i += 4) A.vl(i, y + 3, 8, '#1c5a3a'); A.r(x, y + 12, w, 3, '#1c3e26');   // the roof
    for (const px of [x + 4, x + w - 7]) A.r(px, y + 15, 3, 37, '#5a6068');
    A.r(x + 10, y + 36, w - 20, 4, '#a87a4e'); A.hl(x + 10, y + 36, w - 20, '#c89a6a'); A.r(x + 12, y + 40, 2, 10, '#5a6068'); A.r(x + w - 14, y + 40, 2, 10, '#5a6068');   // a bench
    A.r(x + (w >> 1) - 7, y + 18, 14, 10, '#f4f4f0'); for (let i = 0; i < 3; i++) A.hl(x + (w >> 1) - 5, y + 20 + i * 3, 10, '#5a6068');                       // the timetable
    return propFit(st, w, d, { solid: [0, d - 8, 6, 8] });
};
SPR_L['canal ferry'] = (w, d) => {                                    // the free ferry: a flat deck between two ramps, a bridge across the middle, railings, people and a car or two
    const st = propStage(w, d, w + 8, d + 16), { A } = st, x = st.x + 4, y = st.y + 4, fw = w, fd = d + 4;
    A.r(x - 2, y + fd - 2, fw + 4, 6, '#20323a');                                                                                                      // the hull below the waterline, in shadow
    A.r(x, y, fw, fd, '#d8d8d0'); A.r(x, y + fd - 6, fw, 6, '#c03828'); A.hl(x, y + fd - 6, fw, '#e05848'); A.hl(x, y + fd - 1, fw, '#701c14');            // the deck, the red hull band
    A.r(x + 2, y + 2, fw - 4, fd - 10, '#b8b8b0'); for (let i = x + 6; i < x + fw - 6; i += 12) A.vl(i, y + 3, fd - 12, '#a8a8a0');                       // the car deck
    for (const rx of [x, x + fw - 8]) { A.r(rx, y - 2, 8, fd - 4, '#9aa4ac'); for (let j = y; j < y + fd - 6; j += 3) A.hl(rx + 1, j, 6, '#7a848c'); }        // the ramps
    const bx = x + (fw >> 1) - 10; A.r(bx, y - 14, 20, 14, '#f4f4f0'); A.r(bx, y - 14, 20, 3, '#ffffff'); A.r(bx + 2, y - 10, 16, 4, '#2c3a44'); A.r(bx - 2, y - 16, 24, 3, '#c03828');   // the bridge
    A.r(x + 14, y + 6, 14, 8, '#3a70c8'); A.r(x + 16, y + 4, 10, 4, '#5a90e0'); A.r(x + fw - 32, y + 8, 14, 8, '#f0f0e8'); A.r(x + fw - 30, y + 6, 10, 4, '#dcdcd4');   // a car, a taxi
    for (let k = 0; k < 6; k++) { const px = x + 32 + k * 9 + (k % 2) * 3, py = y + 10 + (k % 3) * 4; A.r(px, py, 3, 5, ['#2a3a5a', '#d04838', '#f4f4f0', '#3a3e48', '#c8a040', '#58a848'][k]); A.r(px, py - 3, 3, 3, ['#c8956a', '#8a5a3a', '#a87a4e'][k % 3]); }   // people standing
    A.hl(x, y - 1, fw, '#5a6068'); for (let i = x; i < x + fw; i += 4) A.vl(i, y - 4, 3, '#5a6068');                                                       // the rail
    return propFit(st, w, d, {});
};

// ---- PORT FOUAD ----
SPR_L['pf villa'] = (w, d, o) => {                                     // Port Fouad's villas of the 1920s: white walls, a red tiled roof, green shutters, a garden wall with bougainvillea
    const num = +(String(o.id).match(/\d+$/) || [1])[0], R = rng(o.id), WH = 48, rd = d - 28, lift = WH - 28, st = stage(w, d, lift + 18), { A } = st, x = st.x, top = st.y - lift, wy = top + rd;
    const P = [['#fcfaf2', '#ece6d8', '#d2cab8', '#aea490'], PSWALL.cream, PSWALL.rose][num % 3], T = ['#e08a5a', '#c86a3e', '#a8502c', '#7a361c'], S = ['#5a9a6a', '#3e7a50', '#2c5c3a', '#1c3e26'];
    const ridge = top + Math.round(rd * 0.42) - 8;
    A.poly([[x - 3, wy + 2], [x + 18, ridge], [x + w - 18, ridge], [x + w + 3, wy + 2]], T[1]); A.poly([[x - 3, wy + 2], [x + 18, ridge], [x + 30, ridge], [x + 10, wy + 2]], T[0]);   // the hipped roof
    for (let j = ridge + 4; j < wy; j += 4) { const k = (j - ridge) / (wy - ridge); A.hl(x + 18 - Math.round(21 * k), j, w - 36 + Math.round(42 * k), T[2]); }
    A.r(x + 16, ridge - 2, w - 32, 3, T[0]); A.hl(x + 16, ridge - 2, w - 32, '#f8b080'); A.r(x + w - 34, ridge - 12, 8, 12, PSWALL.cream[2]); A.r(x + w - 35, ridge - 13, 10, 2, T[3]);   // the ridge, a chimney
    A.r(x, wy, w, WH, P[1]); A.r(x, wy, 3, WH, P[0]); A.r(x + w - 3, wy, 3, WH, P[2]); A.r(x - 2, wy, w + 4, 4, T[2]); A.hl(x - 2, wy + 4, w + 4, T[3]);
    const n = Math.max(3, Math.round(w / 32)), sw = w / n, di = num % n;
    for (let i = 0; i < n; i++) { const cx = Math.round(x + sw * (i + 0.5)); if (i === di) { door(A, cx - 8, wy + WH - 28, 16, 26, S, P); A.r(cx - 12, wy + WH - 30, 24, 3, P[0]); } else win(A, cx - 6, wy + 14, 12, 14, { frame: P, shutters: S, lit: R() < 0.15 }); }
    A.r(x - 4, wy + WH - 8, w + 8, 8, P[2]); A.hl(x - 4, wy + WH - 8, w + 8, P[0]); for (let k = 0; k < 10; k++) { const bx = x - 2 + Math.floor(R() * (w + 2)); A.r(bx, wy + WH - 12 + Math.floor(R() * 4), 3, 3, k % 3 ? '#d8389a' : '#3e8a30'); }   // the garden wall, bougainvillea over it
    return fit(st, { doorFrac: (Math.round(sw * (di + 0.5))) / w, light: { x: Math.round(sw * (di + 0.5)) - (w >> 1), y: -10, r: 34, far: 70, c: '#ffe8b0' } });
};
SPR_L['pf fountain'] = (w, d) => { const st = propStage(w, d, w, 40), { A } = st, x = st.x, y = st.y, cx = x + (w >> 1); A.ell(cx, y + 30, (w >> 1) - 2, 9, '#c8c0b0'); A.ell(cx, y + 29, (w >> 1) - 5, 7, '#5aa6bc'); A.ell(cx - 6, y + 27, 8, 2, '#8ac8d8'); A.r(cx - 3, y + 12, 6, 16, '#d8d0c0'); A.vl(cx - 3, y + 12, 16, '#f0e8d8'); A.ell(cx, y + 12, 8, 3, '#c8c0b0'); A.vl(cx, y + 2, 9, '#bfe8f4'); A.px(cx - 2, y + 5, '#bfe8f4'); A.px(cx + 2, y + 5, '#bfe8f4'); A.px(cx - 4, y + 9, '#bfe8f4'); A.px(cx + 4, y + 9, '#bfe8f4'); return propFit(st, w, d, { solid: [6, d - 16, w - 12, 14] }); };

// ---- THE CONTAINER TERMINAL ----
const CONT = [['#c84838', '#a83428', '#80241c'], ['#2e6ab0', '#22548e', '#183e6a'], ['#3e9a5a', '#2e7a46', '#1e5a32'], ['#e88a30', '#c86e1c', '#9a5210'], ['#9aa4ac', '#7a848c', '#5a6068'], ['#f0c040', '#c89a20', '#9a7410'], ['#f4f4ee', '#d4d4cc', '#acaca4'], ['#7a4a8a', '#5e386c', '#44284e']];
function containerAt(A, x, y, w, h, C, logo) {                         // one container seen from the side: ribbed steel, corner posts, the doors at the end
    A.r(x, y, w, h, C[1]); A.hl(x, y, w, C[0]); A.hl(x, y + h - 1, w, C[2]);
    for (let i = x + 3; i < x + w - 3; i += 3) A.vl(i, y + 2, h - 4, C[2]);
    A.r(x, y, 3, h, C[2]); A.r(x + w - 3, y, 3, h, C[2]); A.vl(x, y, h, C[0]);
    if (logo) { A.r(x + (w >> 1) - 10, y + 4, 20, 5, '#ffffff'); A.r(x + (w >> 1) - 8, y + 5, 3, 3, C[1]); }
}
SPR_L['container stack'] = (w, d, o) => {                              // containers stacked two and three high, every colour of every shipping line
    const num = +(String(o.id).match(/\d+$/) || [1])[0], R = rng(o.id), up = 48, st = stage(w, d, up), { A } = st, x = st.x, foot = st.y + d - 2, CH = 22;
    const cols = 2, cw = Math.floor(w / cols);
    for (let c = 0; c < cols; c++) {
        const hgt = 2 + ((num + c) % 2), cx = x + c * cw;
        A.r(cx + 2, foot - hgt * CH - (d - 16) + 4, cw - 2, d - 16, '#5a5a56');                                                                          // the top of the stack, seen from above (shadowed)
        for (let k = 0; k < hgt; k++) {
            const C = CONT[Math.floor(R() * CONT.length)], ty = foot - (k + 1) * CH;
            if (k === hgt - 1) { A.r(cx, ty - (d - 16), cw - 1, d - 16, C[0]); for (let i = cx + 4; i < cx + cw - 4; i += 6) A.vl(i, ty - (d - 16) + 2, d - 20, C[1]); A.hl(cx, ty - (d - 16), cw - 1, '#ffffff'); }   // the roof of the top container
            containerAt(A, cx, ty, cw - 1, CH, C, R() < 0.4);
        }
    }
    return fit(st, {});
};
SPR_L['straddle carrier'] = (w, d) => {                                // a straddle carrier: four tall legs on wheels, the cab on top, high enough to drive over a stack of containers
    const st = stage(w, d, 80), { A } = st, x = st.x, foot = st.y + d - 2, Y = ['#f0c040', '#c89a20', '#9a7410', '#6a500c'];
    for (const lx of [x + 2, x + w - 8]) { A.r(lx, foot - 84, 6, 80, Y[1]); A.vl(lx, foot - 84, 80, Y[0]); A.vl(lx + 5, foot - 84, 80, Y[2]); A.ell(lx + 3, foot - 3, 5, 4, '#20242c'); A.ell(lx + 3, foot - 3, 2, 2, '#5a6068'); }
    A.r(x, foot - 90, w, 10, Y[1]); A.hl(x, foot - 90, w, Y[0]); A.hl(x, foot - 81, w, Y[3]); for (let i = x + 8; i < x + w - 8; i += 8) A.line(i, foot - 81, i + 6, foot - 89, Y[2]);   // the top beam
    A.r(x + w - 24, foot - 104, 18, 14, '#e6eaef'); A.r(x + w - 22, foot - 102, 14, 6, '#5a86b0'); A.hl(x + w - 24, foot - 104, 18, '#ffffff');               // the cab
    A.r(x + 8, foot - 60, w - 16, 4, '#5a6068'); for (const hx of [x + 14, x + w - 18]) A.vl(hx, foot - 56, 14, '#3a3e48');                                // the spreader
    A.r(x + 4, foot - 96, 4, 6, '#f08030');                                                                                                         // the beacon
    return fit(st, { solid: [0, d - 10, 8, 10], light: { x: (w >> 1) - 6 - (w >> 1), y: -100, r: 20, far: 40, c: '#ffb060' } });
};
SPR_L['quay crane'] = (w, d) => {                                      // a ship-to-shore crane: two A-frame legs on rails, a boom reaching out over the canal, the trolley and its cab
    const BOOM = 170, st = stage(w + BOOM, d, 176), { A } = st, x = st.x, foot = st.y + d - 2, Rr = ['#e85a44', '#c03828', '#901c14'], Wt = ['#ffffff', '#e0e0dc', '#b8b8b0'];
    for (const lx of [x + 4, x + w - 10]) { A.r(lx, foot - 130, 6, 128, Rr[1]); A.vl(lx, foot - 130, 128, Rr[0]); A.vl(lx + 5, foot - 130, 128, Rr[2]); for (let j = foot - 120; j < foot - 10; j += 22) A.line(lx + 6, j, lx + (lx < x + 20 ? w - 14 : -w + 18), j + 18, Rr[2]); A.r(lx - 3, foot - 4, 12, 4, '#3a3e48'); }
    A.r(x, foot - 136, w + BOOM, 8, Wt[1]); A.hl(x, foot - 136, w + BOOM, Wt[0]); A.hl(x, foot - 129, w + BOOM, Wt[2]); for (let i = x + 4; i < x + w + BOOM - 4; i += 10) A.line(i, foot - 129, i + 8, foot - 135, Wt[2]);   // the boom
    A.r(x + 10, foot - 176, 6, 40, Rr[1]); A.vl(x + 10, foot - 176, 40, Rr[0]); A.line(x + 13, foot - 176, x + w + BOOM - 10, foot - 136, '#5a6068'); A.line(x + 13, foot - 176, x - 8, foot - 136, '#5a6068');   // the A-frame and its stays
    const tx = x + w + 70; A.r(tx, foot - 128, 18, 12, '#e6eaef'); A.r(tx + 2, foot - 126, 14, 5, '#3a6a9a'); A.vl(tx + 6, foot - 116, 40, '#3a3e48'); A.vl(tx + 12, foot - 116, 40, '#3a3e48'); A.r(tx - 4, foot - 76, 26, 4, '#f0c040');   // the trolley, the cables, the spreader
    A.r(x + 2, foot - 150, 26, 14, '#e6eaef'); A.r(x + 4, foot - 148, 8, 6, '#3a6a9a'); A.r(x + 16, foot - 148, 8, 6, '#3a6a9a');                             // the machinery house
    A.r(x + w + BOOM - 6, foot - 140, 4, 4, '#f03020');
    const sp = fit(st, { solid: [0, d - 8, 12, 8] }); sp.ox = -1; return Object.assign(sp, { light: { x: w + BOOM - 4 - ((w + BOOM) >> 1), y: -140, r: 16, far: 30, c: '#ff6050' } });
};
SPR_L['container ship'] = (w, d, o) => {                               // a container ship alongside, lying along the canal: the bow to the north, rows of containers, the bridge and funnel at the stern
    const tank = o && o.tanker, st = stage(w, d, 40), { A } = st, x = st.x, y = st.y - 20, H = d + 20, cx = x + (w >> 1);
    const hull = tank ? ['#3a5a3a', '#2a442a', '#1c2e1c'] : ['#3a4450', '#2a323c', '#1c222a'];
    A.poly([[cx, y], [x + w - 4, y + 60], [x + w - 4, y + H - 30], [x + 4, y + H - 30], [x + 4, y + 60]], hull[1]);                                         // the hull, seen from above
    A.poly([[cx, y + 4], [x + w - 8, y + 62], [x + w - 8, y + H - 34], [x + 8, y + H - 34], [x + 8, y + 62]], tank ? '#7a8a6a' : '#8a3a2a');                 // the deck
    A.r(x + 4, y + H - 30, w - 8, 24, hull[0]); A.r(x + 4, y + H - 12, w - 8, 6, '#c03828'); A.hl(x + 4, y + H - 30, w - 8, '#5a6878');                       // the stern, its side above the water
    if (tank) { for (let k = 0; k < 8; k++) { const py = y + 70 + k * Math.floor((H - 190) / 8); A.r(x + 14, py, w - 28, 4, '#5a6a4a'); A.vl(cx, py - 4, 10, '#c8c8c0'); } A.r(cx - 1, y + 64, 2, H - 180, '#c8c8c0'); }   // pipes along the deck
    else for (let r = 0; r < 9; r++) for (let c = 0; c < 3; c++) {                                                                                       // rows of containers seen from above
        const C = CONT[(r * 3 + c + (w | 0)) % CONT.length], px = x + 14 + c * Math.floor((w - 28) / 3), py = y + 70 + r * Math.floor((H - 200) / 9);
        A.r(px, py, Math.floor((w - 28) / 3) - 2, Math.floor((H - 200) / 9) - 3, C[1]); A.hl(px, py, Math.floor((w - 28) / 3) - 2, C[0]); for (let i = px + 3; i < px + Math.floor((w - 28) / 3) - 4; i += 4) A.vl(i, py + 1, Math.floor((H - 200) / 9) - 5, C[2]);
    }
    const by = y + H - 116; A.r(x + 10, by, w - 20, 80, '#f4f4f0'); A.r(x + 10, by, w - 20, 4, '#ffffff'); for (let k = 0; k < 4; k++) A.r(x + 14, by + 10 + k * 16, w - 28, 5, '#2c3a44');   // the bridge house
    A.r(x + 6, by - 4, w - 12, 6, '#e6eaef'); A.r(cx - 10, by + 40, 20, 26, tank ? '#2a442a' : '#c03828'); A.r(cx - 10, by + 40, 20, 6, '#20242c'); A.hl(cx - 10, by + 47, 20, '#ffffff');   // the funnel
    A.poly([[cx, y + 4], [cx + 6, y + 20], [cx - 6, y + 20]], '#c8c8c0');                                                                                // the forecastle
    return fit(st, {});
};

// ---- THE STATION, THE LAKE ----
SPR_L['ps station'] = (w, d) => {                                      // the railway station at the end of the line: a long low building, arches, a clock, a canopy over the platform
    const P = ['#f8e8c8', '#ecd4a8', '#d0b688', '#a88e64'], WH = 46, rd = d - 28, lift = WH - 28, st = stage(w, d, lift + 30), { A } = st, x = st.x, top = st.y - lift, wy = top + rd;
    roofFlat(A, x, top, w, rd, P); roofAC(A, x + 14, top + 6);
    const cx = x + (w >> 1); A.r(cx - 14, top - 18, 28, 22, P[1]); A.r(cx - 14, top - 18, 28, 3, P[0]); A.ell(cx, top - 6, 8, 8, '#ffffff'); A.ell(cx, top - 6, 7, 7, '#f4f4f0'); A.vl(cx, top - 12, 6, '#20242c'); A.hl(cx, top - 6, 4, '#20242c');   // the clock
    A.r(x, wy, w, WH, P[1]); A.r(x, wy, w, 4, P[2]); A.hl(x, wy + 4, w, P[3]);
    A.r(x + 10, wy + 8, w - 20, 8, '#1c3a6a'); for (let i = 0; i < 12; i++) A.r(x + 16 + i * ((w - 40) / 12) | 0, wy + 10, 4, 4, '#ffffff');                // the station name
    const n = Math.floor(w / 26), sw = w / n; for (let i = 0; i < n; i++) { const ax = Math.round(x + sw * (i + 0.5)); A.r(ax - 8, wy + 20, 16, WH - 20, i === n >> 1 ? '#5a3a20' : '#3a3a40'); A.ell(ax, wy + 20, 8, 6, i === n >> 1 ? '#5a3a20' : '#3a3a40'); if (i !== n >> 1) { A.r(ax - 8, wy + 30, 16, WH - 30, '#56565e'); } }
    A.r(x - 4, wy + WH - 4, w + 8, 4, '#2e7a58'); A.hl(x - 4, wy + WH - 4, w + 8, '#5ab080');                                                             // the edge of the canopy
    return fit(st, { doorFrac: 0.5, light: { x: 0, y: -10, r: 60, far: 120, c: '#ffe8b0' } });
};
SPR_L['buffer stop'] = (w, d) => { const st = propStage(w, d, 30, 22), { A } = st, x = st.x, y = st.y; A.r(x + 2, y + 6, 26, 10, '#c03828'); for (let i = 0; i < 26; i += 6) A.r(x + 2 + i, y + 6, 3, 10, '#ffffff'); A.r(x, y + 16, 30, 4, '#3a3e48'); A.ell(x + 7, y + 11, 3, 3, '#f0c040'); A.ell(x + 23, y + 11, 3, 3, '#f0c040'); return propFit(st, w, d, { solid: [w / 2 - 15, d - 8, 30, 8] }); };
SPR_L['lake boat'] = (w, d) => { const st = propStage(w, d, 40, 24), { A } = st, x = st.x, y = st.y; A.poly([[x, y + 14], [x + 40, y + 14], [x + 34, y + 22], [x + 6, y + 22]], '#6a4a2c'); A.hl(x, y + 14, 40, '#a87a4e'); A.r(x + 4, y + 15, 32, 3, '#3a70c8'); A.line(x + 30, y, x + 22, y + 16, '#c8a070'); A.r(x + 12, y + 10, 8, 4, '#3e8a58'); return propFit(st, w, d, {}); };

// ---- the terminal gate, the hut, the office ----
SPR_L['terminal gate'] = (w, d) => {                                   // a red and white barrier arm across the gateway, a STOP sign, a camera on a pole
    const st = propStage(w, d, w + 8, 48), { A } = st, x = st.x + 4, y = st.y;
    for (const px of [x, x + w - 6]) { A.r(px, y + 22, 6, 26, '#e6eaef'); A.hl(px, y + 22, 6, '#ffffff'); A.vl(px + 5, y + 22, 26, '#98a2ae'); }
    A.r(x + 2, y + 28, w - 6, 5, '#ffffff'); for (let i = 0; i < w - 6; i += 8) A.r(x + 2 + i, y + 28, 4, 5, '#d04030'); A.hl(x + 2, y + 33, w - 6, '#5a6068');   // the barrier arm
    A.ell(x + (w >> 1), y + 10, 7, 7, '#d04030'); A.ell(x + (w >> 1), y + 10, 5, 5, '#e85a44'); A.r(x + (w >> 1) - 4, y + 9, 8, 2, '#ffffff'); A.r(x + (w >> 1) - 1, y + 17, 2, 11, '#86949e');   // STOP
    A.vl(x + w - 3, y, 22, '#5a6068'); A.r(x + w - 8, y, 8, 5, '#3a3e48'); A.px(x + w - 7, y + 2, '#f03020');                                             // a camera
    return propFit(st, w, d, { solid: [0, d - 8, w, 8], light: { x: (w >> 1) - 1 - (w >> 1), y: -40, r: 50, far: 100, c: '#fff4d0' } });
};
SPR_L['guard hut'] = (w, d) => { const st = stage(w, d, 30), { A } = st, x = st.x, foot = st.y + d - 2; A.r(x + 2, foot - 46, w - 4, 6, '#3a4250'); A.hl(x + 2, foot - 46, w - 4, '#5a6272'); A.r(x + 4, foot - 40, w - 8, 40, '#e6eaef'); A.vl(x + 4, foot - 40, 40, '#ffffff'); A.vl(x + w - 5, foot - 40, 40, '#98a2ae'); A.r(x + 8, foot - 34, w - 16, 14, '#3a5a7a'); A.r(x + 9, foot - 33, 8, 6, '#5a86b0'); A.r(x + 8, foot - 14, w - 16, 3, '#f0c040'); A.r(x + w - 18, foot - 18, 10, 18, '#86949e'); return fit(st, { light: { x: 0, y: -26, r: 40, far: 80, c: '#e8f4ff' } }); };
SPR_L['terminal office'] = (w, d) => { const st = stage(w, d, 30), { A } = st, x = st.x, foot = st.y + d - 2; A.r(x, foot - 40, w, 6, '#c8ccd0'); A.r(x, foot - 34, w, 34, '#e6eaef'); A.hl(x, foot - 34, w, '#ffffff'); for (let i = x + 4; i < x + w - 2; i += 6) A.vl(i, foot - 33, 32, '#d0d4d8'); for (const wx of [x + 10, x + w - 34]) { A.r(wx, foot - 28, 22, 12, '#3a5a7a'); A.r(wx + 1, foot - 27, 9, 5, '#5a86b0'); } A.r(x + (w >> 1) - 7, foot - 26, 14, 26, '#86949e'); A.r(x + 4, foot - 4, w - 8, 4, '#3a3e48'); A.r(x + w - 24, foot - 46, 16, 6, '#e6eaef'); return fit(st, { light: { x: 0, y: -24, r: 44, far: 90, c: '#e8f4ff' } }); };
