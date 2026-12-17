// Giza field kit. The map, inventory, pause menus, and other openings keep their own UI.
// Read the existing conversation and tracker state without changing input or pagination.
const GizaHud = (() => {
    const ink = '#101b31', slate = '#213953', ivory = '#fff1cb', brass = '#cb9053',
        gold = '#f6ca77', turquoise = '#59dfd2', panel = 'rgba(13,28,47,.94)';
    let messageBottom = 0;
    function diamond(A, x, y, color) {
        A.hl(x - 2, y, 5, color).r(x - 1, y - 1, 3, 3, color).vl(x, y - 2, 5, color);
    }
    // Stepped brass corners, matte inset. Separate scan lines avoid dark seams at low opacity.
    function plate(A, x, y, w, h, rim = brass, fill = panel) {
        A.r(x + 3, y + h, w - 6, 2, 'rgba(7,15,34,.38)');
        A.hl(x + 3, y, w - 6, rim).hl(x + 3, y + h - 1, w - 6, rim);
        A.r(x + 1, y + 3, w - 2, h - 6, fill).vl(x, y + 3, h - 6, rim).vl(x + w - 1, y + 3, h - 6, rim);
        for (const i of [1, 2]) for (const b of [y + i, y + h - 1 - i]) {
            A.hl(x + 4 - i, b, w - 8 + 2 * i, fill).px(x + 3 - i, b, rim).px(x + w - 4 + i, b, rim);
        }
        A.hl(x + 3, y, Math.min(8, w - 6), gold).hl(x + w - 9, y + h - 1, 6, gold);
    }
    function mountains(A, x, y) {
        A.ell(x + 13, y + 3, 3, 3, '#f7864d');
        for (const [dx, h] of [[15, 6], [7, 9]]) {
            A.poly([[x + dx - h, y + 11], [x + dx, y + 11 - h], [x + dx + h, y + 11]], ink);
            A.poly([[x + dx - h + 1, y + 11], [x + dx, y + 12 - h], [x + dx + 2, y + 11]], gold);
            A.poly([[x + dx + 2, y + 11], [x + dx, y + 12 - h], [x + dx + h - 1, y + 11]], '#a16a43');
        }
        A.hl(x, y + 12, 22, turquoise).hl(x + 3, y + 14, 12, '#439492');
    }
    function place(g, A, x, y, name) {
        const w = Txt.width(name) + 42;
        plate(A, x, y, w, 24);
        mountains(A, x + 6, y + 4);
        Txt.draw(g, name, x + 33, y + 6, {col: ivory});
        return w;
    }
    function vitals(g, A, x, y) {
        const n = needs(), text = clockStr(), bx = x + 25 + Txt.width(text);
        plate(A, x, y, bx - x + 62, 26);
        const h = storyHour(), cx = x + 11, cy = y + 13;
        if (h >= 19 || h < 5.5) {
            A.ell(cx, cy, 4, 4, gold).ell(cx + 2, cy - 2, 3, 3, ink).px(cx + 4, cy - 4, ivory);
        } else {
            A.ell(cx, cy, 3, 3, gold);
            for (const d of [-5, 5]) A.px(cx + d, cy, gold).px(cx, cy + d, gold);
        }
        Txt.draw(g, text, x + 19, y + 7, {col: ivory});
        A.vl(bx, y + 5, 16, '#53617a');
        const bar = (dy, val, color, glint) => {
            const left = bx + 17, row = y + dy;
            const f = Math.max(0, Math.min(38, Math.round(38 * val / 100)));
            const low = val <= 20;
            A.r(left, row, 38, 4, low ? '#703443' : '#46516a');
            A.r(left, row, f, 4, low ? '#f06250' : color).hl(left, row, f, glint);
            for (let i = 10; i < 38; i += 10) A.vl(left + i - 1, row, 4, ink);
            if (low && (Game.time * 3 | 0) % 2) A.vl(left + 40, row - 1, 3, '#fb9c71').px(left + 40, row + 3, '#fb9c71');
        };
        const k = bx + 9;
        A.ell(k, y + 9, 3, 2, turquoise).r(k - 1, y + 5, 3, 3, turquoise).px(k, y + 4, turquoise).vl(k - 1, y + 7, 2, ivory);
        A.ell(k, y + 18, 4, 3, '#cb784a').ell(k, y + 17, 4, 2, gold);
        for (const i of [-1, 2]) A.line(k + i, y + 15, k + i - 1, y + 17, '#af6340');
        bar(6, n.water, '#33bcbb', '#93fae7');
        bar(16, n.food, '#e89b47', '#ffe399');
    }

    // A fixed compass rose. The gold half of the needle always points at the tracked task.
    const letters = [
        ['1001','1101','1111','1011','1001'], ['111','100','110','100','111'],
        ['111','100','111','001','111'], ['10001','10001','10101','10101','01010'],
    ];
    function compass(g, A, t) {
        const x = Game.VW - 29, y = Game.VH - 30, p = Game.player;
        const dx = t && t.x - p.x, dy = t && t.y - p.y;
        const a = Math.atan2(dx, -dy), d = Math.hypot(dx, dy);
        const near = t && !t.exit && d < 1.5 * TILE;
        if (t) {
            const head = ['N','NE','E','SE','S','SW','W','NW'][Math.round(4 * a / Math.PI + 8) % 8];
            const label = t.exit ? 'Door' : near ? 'Here' : head + '  ' + Math.round(d / TILE) + ' m';
            const len = Txt.width(label);
            plate(A, x - 30 - len, y - 8, len + 21, 18);
            Txt.draw(g, label, x - 24 - len, y - 5, {col: near ? turquoise : ivory});
        }
        A.ell(x, y + 1, 22, 22, ink).ell(x, y, 21, 21, brass).ell(x, y - 1, 20, 20, gold);
        A.ell(x, y, 19, 19, ink).ell(x, y, 12, 12, '#52637a').ell(x, y, 11, 11, slate);
        for (let i = 1; i < 16; i++) {
            if (i % 4 === 0) continue;
            const ang = i * Math.PI / 8;
            const dot = r => [x + Math.round(Math.sin(ang) * r), y - Math.round(Math.cos(ang) * r)];
            A.line(...dot(i % 2 ? 17 : 14), ...dot(18), i % 2 ? brass : gold);
        }
        letters.forEach((rows, dir) => {
            const lx = x + [-2, 14, -1, -18][dir], ly = y + [-18, -2, 14, -2][dir];
            rows.forEach((s, j) => { for (let i = 0; i < s.length; i++) if (s[i] === '1') A.px(lx + i, ly + j, dir ? ivory : turquoise); });
        });
        if (!t) return diamond(A, x, y, brass);
        const ux = Math.sin(a), uy = -Math.cos(a);
        if (near) {
            A.ell(x, y, 4, 4, turquoise).ell(x, y, 2, 2, ink).px(x, y, ivory);
        } else {
            const pt = (f, r) => [Math.round(x + ux * f - uy * r), Math.round(y + uy * f + ux * r)];
            A.poly([pt(-9,0), pt(0,4), pt(0,-4)], '#54999d');
            A.poly([pt(12,0), pt(0,4), pt(0,-4)], '#fa9745');
            A.poly([pt(12,0), pt(0,0), pt(0,-4)], '#ffe8a1');
            A.ell(x, y, 2, 2, ink).px(x, y, ivory);
        }

        if (Tracker.flashT > 0 && (Tracker.flashT > 0.8 || (Tracker.flashT * 4 | 0) % 2)) {
            const [cx, cy] = Game.cam, r = 30 + Math.sin(Game.time * 8) * 2;
            const arrow = (front, side) => [Math.round(p.x - cx + ux * (r + front) - uy * side), Math.round(p.y - cy - 20 + uy * (r + front) + ux * side)];
            for (const i of [0, 2]) A.poly([arrow(20-i, 0), arrow(i, 11-i), arrow(5+i, 0), arrow(i, -11+i)], i ? gold : ink);
            A.poly([arrow(18,0), arrow(7,0), arrow(2,-9)], ivory);
        }
    }

    function hints(g, A, available) {
        const keys = [['WASD / arrows','Move'],['Shift','Run'],['Space','Look / talk'],['M','Map'],['Esc','Menu']];
        const split = keys.reduce((sum,[k,l]) => sum + Txt.width(k) + Txt.width(l) + 22, 0) > available;
        const rows = [[]], widths = [0];
        for (const [k, l] of keys) {
            const n = Txt.width(k) + 8, len = n + 4 + Txt.width(l);
            let i = rows.length - 1;
            if (widths[i] && (widths[i] + len + 10 > available - 10 || (split && !i && k === 'Space'))) {
                rows.push([]); widths.push(0); i++;
            }
            const x = widths[i] ? widths[i] + 10 : 0;
            rows[i].push({k, l, x, n}); widths[i] = x + len;
        }
        const w = Math.max(...widths), h = rows.length * 17 + 5, y = Game.VH - 7 - h;
        plate(A, 7, y, w + 11, h, '#587286');
        rows.forEach((row, i) => {
            for (const {k, l, x, n} of row) {
                const left = 12 + x, top = y + 4 + i * 17;
                A.r(left, top + 1, n, 12, '#295560').r(left + 1, top, n - 2, 14, '#295560').hl(left + 1, top, n - 2, '#50928f');
                Txt.draw(g, k, left + 4, top + 1, {col: turquoise});
                Txt.draw(g, l, left + 4 + n, top + 1, {col: ivory});
            }
        });
    }
    function tag(g, label, cx, cy) {
        const A = pa(g), w = Txt.width(label) + 14;
        let y = Math.max(3, Math.round(cy) - 19);
        const left = y < 36 && cx > 128 && w + 132 < Game.VW ? 130 : 2;
        const x = Math.max(left, Math.min(Game.VW - w - 2, Math.round(cx - w / 2)));
        if (x < 128 && y < 36) y = 36;
        const pin = Math.min(x + w - 5, Math.max(x + 5, Math.round(cx)));
        plate(A, x, y, w, 17, gold);
        Txt.draw(g, label, x + 7, y + 3, {col: ivory});
        A.poly([[pin - 4,y + 17], [pin + 4,y + 17], [pin,y + 21]], gold);
    }

    function dialogue(g, A) {
        const x = 6, w = Game.VW - 2*x, h = 18 + Dlg.LINES * 13, y = Game.VH - h - 6;
        plate(A, x, y, w, h, ink, ink);
        plate(A, x+1, y+1, w-2, h-2, gold, '#f8eccd');
        A.hl(x+4, y+3, w-8, '#fffadb').hl(x+4, y+h-3, w-8, '#dfbf8a');
        for (const at of [x+6, x+w-7]) {
            A.vl(at, y+11, h-22, '#dfb974');
            for (const row of [y+7, y+h-8]) diamond(A, at, row, '#bb854b');
        }
        let nameW = 0;
        if (Dlg.speaker) {
            nameW = Txt.width(Dlg.speaker) + 29;
            plate(A, x+7, y-14, nameW, 18, gold, ink);
            GLYPHS[7](A, x+14, y-10, turquoise);
            Txt.draw(g, Dlg.speaker, x+25, y-11, {col: ivory});
        }
        let left = Math.floor(Dlg.shown);
        Dlg.pages[Dlg.page].forEach((line, i) => {
            Txt.draw(g, line.slice(0, Math.max(0, left)), x+13, y+7+i*13, {col: ink});
            left -= line.length;
        });
        messageBottom = y - (nameW ? 18 : 4);
        if (Dlg.choosing()) choices(g, A, y, nameW);
        else if (Dlg.shown >= Dlg.len()) {
            const mx = x+w-18, my = y+h-9 + Math.round(Math.sin(Dlg.t * 6));
            A.poly([[mx-4,my],[mx+5,my],[mx,my+5]], '#12696a');
        }
    }
    // Reserve space above the speech box, scroll long lists around the selected row.
    function choices(g, A, boxY, nameW) {
        const maxW = Math.max(50, Math.min(Game.VW-44, Math.max(220, Math.round(Game.VW * .66))));
        const rows = Dlg.choices.map(s => Txt.wrap(s, maxW));
        const w = Math.max(...rows.flat().map(s => Txt.width(s))) + 30, x = Game.VW - w - 6;
        const bottom = boxY - (nameW && x < nameW+17 ? 18 : 4);
        const heights = rows.map(r => 12*r.length + 5);
        let first = 0, last = rows.length-1, h = 9 + heights.reduce((a,b) => a+b, 0);
        while (h > bottom-4 && last > first) {
            if (last - Dlg.csel > Dlg.csel - first) h -= heights[last--];
            else h -= heights[first++];
        }
        const y = bottom - h;
        messageBottom = y - 4;
        plate(A, x, y, w, h, gold, ink);
        let yy = y + 7;
        for (let i = first; i <= last; i++) {
            const selected = Dlg.csel === i;
            if (selected) {
                A.r(x+4, yy-2, w-8, heights[i]-1, '#28575f');
                A.poly([[x+8,yy+1],[x+14,yy+6],[x+8,yy+11]], gold);
            }
            rows[i].forEach((s, j) => Txt.draw(g, s, x+19, yy+j*12, {col: selected ? '#fff6d7' : '#c7dbdd'}));
            yy += heights[i];
        }
        if (first) A.poly([[x+w-12,y+5],[x+w-6,y+5],[x+w-9,y+2]], gold);
        if (last < rows.length-1) A.poly([[x+w-12,bottom-6],[x+w-6,bottom-6],[x+w-9,bottom-3]], gold);
    }

    function draw(g) {
        const A = pa(g);
        messageBottom = Game.VH - 56;
        // Keep the moon in the opening panorama visible even at high zoom.
        if (Game.arrivalRais && Game.map.outdoor && Dlg.active)
            place(g, A, Game.VW - Txt.width(area().name) - 49, 7, area().name);
        else {
            const y = Search.on() ? 33 : 7;
            if (!Dlg.active) vitals(g, A, 7, y);
            if (Banner.text && Banner.t < 3.4) {
                const t = Math.max(0, Math.min(Banner.t / .3, (3.4 - Banner.t) / .4, 1));
                const w = Txt.width(Banner.text) + 42;
                place(g, A, 7 - Math.round((1-t)**2 * (w+9)), y + (Dlg.active ? 0 : 29), Banner.text);
            }
        }
        if (Dlg.active) { dialogue(g, A); return; }
        Detector.drawHud(g);
        const target = Tracker.target();
        compass(g, A, target);
        if (Game.map.outdoor && Game.hintT < 14 && !Detector.on && !Game.arrivalRais) hints(g, A, Game.VW - (target ? 121 : 67));
    }

    // Wait for space before timing out a message that would cover the conversation.
    function notices(g, dt) {
        const A = pa(g);
        const toast = Toast.text && Toast.t <= Toast.dur;
        if (!toast && !Notice.lines.length) return;
        const top = Search.on() || Game.arrivalRais && Dlg.active ? 35 : 7;
        const banner = Banner.t < 3.4 && Banner.text;
        const left = Math.max(Dlg.active ? 0 : 128, banner ? Txt.width(banner) + 58 : 0);
        const limit = Math.min(265, Math.max(115, Game.VW - left - 32));
        let y = top, painted = false;
        const message = (s, accent) => {
            const lines = Txt.wrap(s, limit);
            const h = lines.length * 12 + 7, w = Math.max(...lines.map(l => Txt.width(l))) + 26;
            const x = Game.VW-w-7;
            if (x < left && y < top+57) y = top+57;
            if (y+h > messageBottom || (painted && y+h > Game.VH/2-34)) return false;
            plate(A, x, y, w, h, '#56768a');
            diamond(A, x+9, y+9, accent);
            lines.forEach((l, i) => Txt.draw(g, l, x+17, y+3+i*12, {col: ivory}));
            y += h+3;
            painted = true;
            return true;
        };
        if (toast && message(Toast.text, turquoise)) Toast.t += dt;
        Notice.lines = Notice.lines.filter(l => !message(l.text, gold) || (l.t += dt) < 9);
    }
    return {draw, tag, notices};
})();
