// Giza Western Field Survey • Chapter 1-A
// The map, clock, actor sheets and interaction rectangles still belong to the
// game. These render layers are used only while the Archaeologist is in play.
const GizaArt = (() => {
    const silhouettes = new WeakMap(), costumes = new WeakMap(), pools = new Map();
    const ink = '#201c36', brass = '#d5853f', cream = '#fff3b8';
    const clamp = n => Math.min(1, Math.max(0, n));
    const { round, floor, sin, cos } = Math;
    let veil, view, dissolve = 0, lastStep, prints = [], foot = 1;

    // Bronze oil lamps with a glass chimney and an enamel shade. Use the
    // original pole's footprint so passing a lamp never alters a route.
    function pathLamp(spr) {
        const [c, g] = mk(22, 41), a = pa(g);
        a.r(6, 36, 10, 4, ink).r(7, 36, 8, 2, '#bf805b').hl(7, 36, 6, '#ffe4a2');
        a.r(9, 12, 4, 24, ink).vl(10, 13, 22, '#875542');
        for (const y of [17, 30, 34]) a.r(8, y, 6, 3, ink).hl(9, y, 4, brass).px(9, y, cream);
        a.r(6, 6, 10, 11, ink).r(7, 7, 8, 8, '#ff9838').r(8, 8, 5, 6, '#ffdc69');
        a.r(9, 9, 3, 5, '#fff9ca').vl(13, 8, 6, '#af4a24').hl(6, 15, 10, '#a35031');
        a.r(4, 6, 14, 2, ink).r(6, 4, 10, 2, ink).r(8, 3, 6, 2, ink);
        a.r(10, 0, 2, 4, ink).px(10, 1, cream).hl(7, 5, 7, '#3e8287').hl(6, 6, 5, '#94c7b2');
        a.hl(5, 7, 12, '#5c3232').hl(5, 7, 4, brass);
        return { ...spr, c, ox: 5, oy: -8, light: { x: 0, y: -29, r: 74, c: '#ffb353' } };
    }

    function prepare(m) {
        prints = []; lastStep = null; foot = 1; dissolve = 0;
        let lamp;
        for (const e of m.ents) {
            if (!e.spr || !e.id) continue;
            if (e.id.startsWith('ow_pathlamp')) {
                if (!lamp) lamp = pathLamp(e.spr);
                e.spr = lamp;
            } else e.spr = GizaBuildings.sprite(e);
            if (e.spr.light) e.light = e.spr.light;
        }
        GizaDetails.dress(m);
        GizaGround.prepare(m.camp);
    }

    // No extra click or timed cutscene. The skyline is the illustration for
    // the taxi ride. Cut back to the gate as the text introduces the foreman.
    function arrival(g, m) {
        if (Game.arrivalRais && m.people.includes(Game.arrivalRais) &&
            ((Story.cur === 'scene1_start' && Dlg.page < Dlg.pages.length - 1) || (!Dlg.active && Game.hintT < 0.75))) {
            GizaSkyline.draw(g, Game.VW, Game.VH, Game.time);
            dissolve = Game.time + 0.44;
            return true;
        }
        return false;
    }
    function transition(g) {
        if (dissolve <= Game.time) return;
        g.save();
        const t = clamp((dissolve - Game.time) / 0.44);
        g.globalAlpha = t * t * (3 - 2 * t);
        GizaSkyline.draw(g, Game.VW, Game.VH, Game.time);
        g.restore();
    }

    // A hand-painted light edge and darker folds across each reusable frame.
    // Work on a private copy of the selected outfit, never the creator sheet.
    function costume(src, e, blink) {
        let cache = costumes.get(src);
        if (!cache) { cache = []; costumes.set(src, cache); }
        const idx = blink ? 1 : 0;
        if (cache[idx]) return cache[idx];
        const [c, g] = mk(32, 32), a = pa(g);
        g.drawImage(src, 0, 0);
        const d = g.getImageData(0, 0, 32, 32), px = d.data;
        for (let y = 0; y < 32; y++) for (let x = 1; x < 31; x++) {
            const j = (y * 32 + x) * 4;
            if (!px[j + 3]) continue;
            const alpha = j + 3, stride = 32 * 4;
            const top = !px[alpha - stride * 2], left = !px[alpha - 8], right = !px[alpha + 8];
            const edge = !px[alpha - 4] || !px[alpha + 4] || !px[alpha - stride] || !px[alpha + stride];
            const f = edge ? 0 : top || left ? 0.24 : right ? -0.24 : y === 17 || y === 24 ? -0.18 : 0;
            const aim = f > 0 ? [255, 227, 171] : [38, 25, 62];
            for (let k = 0; k < 3; k++) {
                const v = px[j + k];
                px[j + k] = edge ? [41, 27, 48][k] : (v - 100) * 1.09 + 100 + (aim[k] - v) * Math.abs(f);
            }
        }
        g.putImageData(d, 0, 0);
        const P = e.person, f = P.frame || 0, dir = P.dir;
        const look = e.me ? lookFromChoices(Game.player.choices, Game.player.gender)
            : e.label === 'Rais Abdallah' ? LOOKS.rais : LOOKS[CAST[e.id]];
        const bob = f ? -1 : 0, y = 10 + bob + (look && look.kid ? 2 : 0);
        if (look && dir !== DIR.up && !['glasses','monocle','shades','kohl'].includes(look.face)) {
            const skin = look.skinCol || SKINS[[2, 4, 6, 8][look.skin || 0]] || SKINS[2];
            for (const side of dir === DIR.down ? [-1, 1] : [dir === DIR.left ? -1 : 1]) {
                const x = 16 + side * 3;
                if (blink) a.px(x, y + 1, skin[0]).hl(x - 1, y + 2, 2, ink);
                else a.hl(x - 1, y + 1, 2, ink).px(x - 1, y + 2, '#77483a').px(x, y + 2, ink).px(x - 1, y + 1, cream);
                a.hl(x + (side < 0 ? -1 : 0), y + 3, 2, mix(skin[0], '#c05745', 0.44));
            }
        }
        if (look && look.head === 'hat') {
            a.hl(11, y - 8, 9, '#fff1b0').hl(11, y - 7, 5, '#fdd777');
            a.hl(11, y - 4, 11, '#734028').hl(12, y - 3, 9, '#44273a');
            a.hl(7, y - 2, 9, '#ffe7a2').hl(8, y - 1, 14, '#98532b');
            a.r(18, y - 5, 2, 2, '#239797').px(18, y - 5, '#87f8cf');
        }
        if (e.me && look.acc === 'satchel') {
            const x = dir === DIR.right ? 9 : 17;
            a.r(x, 20 + bob, 6, 6, ink).r(x + 1, 21 + bob, 4, 4, '#ab522c');
            a.r(x, 21 + bob, 6, 2, '#df8b44').hl(x + 1, 21 + bob, 4, '#ffe69e').px(x + 2, 23 + bob, cream);
        }
        if (look === LOOKS.rais) {
            // The old foreman's embroidered collar and the folds of his galabeya.
            a.hl(13, y - 6, 7, '#fffbda').hl(10, y - 4, 4, '#d9d4cd').hl(15, y - 3, 7, '#fff3c5');
            a.vl(19, 18 + bob, 10, '#bbb8ce').vl(12, 22 + bob, 6, '#fffaeb');
            if (dir === DIR.down) a.vl(16, 18 + bob, 5, '#ae6a3f').px(16, 19 + bob, brass).hl(14, 16 + bob, 5, '#d4cbcd');
        }
        cache[idx] = c;
        return c;
    }

    function actorFrame(e) {
        const p = e.person;
        return p.sheet.frames[p.dir][p.frame || 0];
    }
    function person(g, e, cx, cy) {
        const x = round(e.x - cx), y = round(e.y - cy);
        const blink = !e.person.frame && (Game.time + (e.me ? 1.3 : (e.id || e.label || '').length * 0.79)) % 4.2 < 0.13;
        g.drawImage(costume(actorFrame(e), e, blink), x - 16, y - 30);
        if (e.person && e.light && (e.label === 'Rais Abdallah' || e.id === 'c1p_oldwoman')) {
            const a = pa(g), sx = x + 9, sy = y - 12 + (e.person.frame ? -1 : 0);
            a.r(sx - 1, sy - 5, 3, 3, ink).px(sx, sy - 4, brass).r(sx - 3, sy - 3, 7, 8, ink);
            a.r(sx - 2, sy - 2, 5, 5, '#ff8e17').r(sx - 1, sy - 2, 3, 4, '#ffeb72').vl(sx, sy - 1, 3, '#ffffff');
            a.hl(sx - 2, sy + 3, 5, brass).hl(sx - 1, sy - 3, 3, cream);
        }
    }

    // Cast the actual silhouette onto the ground, so trunks, foliage and
    // the player's stride are visible in the shadow. Never read back a frame.
    function mask(src) {
        let c = silhouettes.get(src);
        if (!c) {
            const [s, g] = mk(src.width, src.height);
            g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in';
            g.fillStyle = '#281d44'; g.fillRect(0, 0, s.width, s.height);
            c = s; silhouettes.set(src, s);
        }
        return c;
    }
    function trail(a, m, cx, cy) {
        const p = Game.player, t = Game.time;
        if (!lastStep || Math.hypot(p.x - lastStep.x, p.y - lastStep.y) > 48) {
            lastStep = { x: p.x, y: p.y }; prints = [];
        }
        const dx = p.x - lastStep.x, dy = p.y - lastStep.y, len = Math.hypot(dx, dy);
        if (len >= 10) {
            const u = dx / len, v = dy / len, type = m.camp.get(floor(p.x / TILE), floor(p.y / TILE));
            if ([T.PATH, T.SAND, T.YARD, T.GRAVEL].includes(type)) {
                prints.push({ x: p.x - u * 5 + v * foot * 3, y: p.y - v * 5 - u * foot * 3, t, u, v });
                foot = -foot;
            }
            lastStep = { x: p.x, y: p.y };
        }
        while (prints.length > 18 || (prints.length && t - prints[0].t > 3.8)) prints.shift();
        for (const mark of prints) {
            const age = t - mark.t, x = round(mark.x - cx), y = round(mark.y - cy);
            a.g.globalAlpha = 0.36 * (1 - age / 3.8);
            a.line(x, y, round(x + mark.u * 2), round(y + mark.v * 2), '#61344a').px(x, y + 1, '#fff4b0');
            if (age < 0.42) {
                a.g.globalAlpha = 0.3 * (1 - age / 0.42);
                a.ell(round(x + age * 10), round(y - age * 15), 3 + floor(age * 5), 2, '#fff1c6');
            }
        }
        a.g.globalAlpha = 1;
    }
    function shadows(g, vis, cx, cy, m, L) {
        const a = pa(g);
        if (m.outdoor) trail(a, m, cx, cy);
        const lowSun = m.outdoor && L.dark < 0.6 ? clamp(Math.abs(Game.hour - 12) / 6) : 0;
        const length = m.outdoor ? 0.42 + lowSun * 0.57 : 0.17;
        for (const e of vis) {
            const sp = e.spr;
            if (!e.person && (!sp || e.custom || sp.flat || sp.noShadow || sp.thin)) continue;
            const c = e.person ? actorFrame(e) : sp.c;
            const x = round(e.x - cx + (e.person ? -16 : sp.ox));
            const y = round(e.y - cy + (e.person ? 0 : sp.oy + c.height - 2));
            const w = c.width, h = c.height, large = w > 69 && w >= e.w - 10;
            if (large) {
                const d = Math.min(34, h * 0.38), l = round(length * d);
                a.poly([[x + 6, y - 1], [x + w - 5, y - d], [x + w - 5 + l, y - d + 8],
                        [x + w - 5 + l, y + l * 0.46], [x + 4 + l, y + l * 0.46]], 'rgba(48,24,63,0.26)');
                a.r(x + 5, y - 2, w - 10, 4, 'rgba(52,24,44,0.26)');
            } else {
                const rx = e.person ? 8 : Math.max(3, Math.min(17, round(w * 0.31)));
                a.ell(x + (w >> 1), y, rx, Math.max(2, round(rx * 0.3)), 'rgba(38,17,42,0.32)');
                if (h < 13) continue;
                g.save();
                const k = Math.min(length, 50 / h);
                g.transform(1, 0, -k, -k * 0.57, x, y);
                g.globalAlpha = e.person ? 0.32 : 0.24;
                g.drawImage(mask(c), 0, -h + 1);
                g.restore();
            }
        }
    }

    // The lanterns share soft, prepainted falloffs. Tint the underlying
    // material first and add a small, brighter halo to the actual flame.
    function pool(g, x, y, rx, ry, color, strength) {
        let c = pools.get(color);
        if (!c) {
            const [image, ctx] = mk(160, 160);
            const grad = ctx.createRadialGradient(80, 80, 0, 80, 80, 80);
            const rgb = 'rgba(' + hex(color).join(',') + ',';
            for (const [d, a] of [[0, 1], [0.23, 0.8], [0.55, 0.32], [0.8, 0.07], [1, 0]]) {
                grad.addColorStop(d, rgb + a + ')');
            }
            ctx.fillStyle = grad; ctx.fillRect(0, 0, 160, 160);
            c = image; pools.set(color, c);
        }
        g.globalAlpha = clamp(strength);
        rx = round(rx); ry = round(ry);
        g.drawImage(c, x - rx, y - ry, rx * 2, ry * 2);
    }

    function sparks(g, x, y, t) {
        const a = pa(g);
        for (let i = 0; i < 16; i++) {
            const age = (t * (0.42 + hash2(i, 5) * 0.51) + hash2(i, 9)) % 1;
            const u = round(x + 12 * age * age + 6 * sin(7 * age + i) + i % 5 - 2);
            const v = y - round(age * (25 + 31 * hash2(i, 7)));
            g.globalAlpha = 1 - age * age;
            a.vl(u, v, age < 0.26 ? 2 : 1, age < 0.32 ? cream : '#ff993a');
        }
    }

    function air(g, w, h, cx, cy, t, night) {
        // Keep airborne sand in world space even when the camera scrolls.
        for (let j = floor(cy / 70) - 1; j <= (cy + h + 10) / 70; j++) {
            for (let i = floor((cx - t * 6) / 70) - 1; i <= (cx + w - t * 6 + 10) / 70; i++) {
                const phase = hash2(i + 25, j) * 6.28, al = sin(phase + t * 1.21);
                if (al < 0) continue;
                const x = round(70 * (i + hash2(i, j)) - cx + t * 6 + sin(t + phase) * 6);
                const y = round(70 * (j + hash2(j, i + 19)) - cy + cos(t * 0.77 + phase) * 5);
                g.globalAlpha = al * 0.5;
                g.fillStyle = night ? '#fff0bf' : '#fffcea';
                g.fillRect(x, y, al > 0.9 ? 2 : 1, 1);
            }
        }
    }

    function vignette(g, w, h, alpha) {
        if (!veil || view !== w + '/' + h) {
            const [image, ctx] = mk(w, h);
            ctx.translate(w / 2, h / 2); ctx.scale(w / 2, h / 2);
            const grad = ctx.createRadialGradient(0, 0, 0.44, 0, 0, 1.42);
            grad.addColorStop(0, 'rgba(14,10,41,0)');
            grad.addColorStop(0.53, 'rgba(14,10,41,0.12)');
            grad.addColorStop(1, 'rgba(14,10,41,0.64)');
            ctx.fillStyle = grad; ctx.fillRect(-1, -1, 2, 2);
            veil = image; view = w + '/' + h;
        }
        g.globalAlpha = alpha; g.drawImage(veil, 0, 0);
    }

    function illuminate(g, m, vis, cx, cy, L) {
        const { VW: w, VH: h, time: t, player: p, tintG: tg } = Game;
        const amount = m.outdoor ? L.dark : m.dark ? 1 : 0.39;
        g.save();
        if (amount > 0 || (m.outdoor && L.c[2] < 255)) {
            const ambient = m.outdoor ? L.c.map((c, i) => round(c + [9, 19, 54][i] * amount))
                : m.dark ? [45, 73, 107] : [211, 185, 197];
            const lights = [];
            tg.save();
            tg.globalCompositeOperation = 'source-over';
            tg.fillStyle = 'rgb(' + ambient.join(',') + ')'; tg.fillRect(0, 0, w, h);
            tg.globalCompositeOperation = 'lighter';
            if (amount > 0) {
                // Reflected moonlight at the spring catches the papyrus and
                // the sides of the limestone bank without tinting the whole map.
                if (m.outdoor && cx < 460 && cy < 680 && cy + h > 285)
                    pool(tg, 265 - cx, 468 - cy, 214, 187, '#20abc9', 0.58 * amount);
                for (const e of m.ents) {
                    const li = e.light;
                    if (!li || e.gone || (e.nightOnly && L.dark <= 0.5)) continue;
                    const held = e.person && (e.label === 'Rais Abdallah' || e.id === 'c1p_oldwoman');
                    const x = round(e.x + (e.person || !e.w ? 0 : e.w / 2) + (held ? 9 : li.x) - cx);
                    const y = round(e.y + (e.person || !e.w ? 0 : e.d) + (held ? -12 : li.y) - cy);
                    const r = Math.max(held ? 94 : 0, li.r * 1.53), far = Math.max(r, li.far || 0);
                    if (x < -far || x > w + far || y < -far || y > h + far) continue;
                    const fire = e.id === 'rest_brazier';
                    const pulse = li.flicker || fire ? 0.96 + 0.04 * sin(t * 11 + x + cx) + 0.02 * cos(t * 16) : 1;
                    const power = amount * pulse;
                    if (li.far) pool(tg, x, y, far, far * 0.73, li.c, 0.31 * power);
                    pool(tg, x, y, r, r * 0.86, li.c, power * (fire ? 1 : 0.86));
                    if (m.outdoor && r > 70) pool(tg, x + 2, y + 27, r * 0.76, r * 0.4, li.c, power * 0.34);
                    lights.push({x, y, color: li.c, r, power, fire, lamp: e.id && e.id.startsWith('ow_pathlamp')});
                }
                for (const e of vis) {
                    if (e.person) {
                        const x = round(e.x - cx), y = round(e.y - 14 - cy);
                        pool(tg, x, y, e.me ? 48 : 27, e.me ? 56 : 36, '#ffe9de', amount * (e.me ? 0.63 : 0.34));
                        if (e.me && m.dark) pool(tg, x, y, 122, 97, '#ffdd98', 0.76);
                    } else if (m.outdoor && e.spr && e.spr.windows) {
                        const sp = e.spr;
                        // Cool skylight along the upper canvas, gold below.
                        const left = round(e.x + sp.ox - cx), top = round(e.y + sp.oy - cy);
                        pool(tg, left + (sp.c.width >> 1), top + 9, sp.c.width * 0.62, 54, '#739cfb', 0.24 * amount);
                        for (const [u, v, r] of e.spr.windows) {
                            const x = round(e.x + u - cx), y = round(e.y + v - cy);
                            pool(tg, x, y, r * 1.62, r * 1.43, '#ffb058', 0.88 * amount);
                            lights.push({x, y, color: '#ff912f', r, power: 0.84 * amount});
                        }
                    }
                }
                if (m.outdoor) for (const d of m.doors) {
                    if (!d.b || d.b.gone) continue;
                    const x = round(d.x + d.w / 2 - cx), y = round(d.y + d.h - cy);
                    if (x < -85 || x > w + 85 || y < -70 || y > h + 80) continue;
                    pool(tg, x, y - 5, 95, 63, '#ffa446', 0.76 * amount);
                    tg.fillStyle = '#ffd374';
                    for (let i = 0; i < 37; i++) {
                        const dx = 11 + floor(i * 0.65);
                        tg.globalAlpha = amount * 0.54 * (1 - i / 37);
                        tg.fillRect(x - dx, y + i - 5, dx * 2, 1);
                    }
                }
            }
            tg.restore();
            g.globalCompositeOperation = 'multiply'; g.drawImage(Game.tintC, 0, 0);
            g.globalCompositeOperation = 'screen';
            g.globalAlpha = amount; g.fillStyle = m.dark ? '#051423' : '#040817'; g.fillRect(0, 0, w, h);
            for (const {x, y, color, r, power, fire, lamp} of lights) {
                const size = fire ? 49 : Math.min(33, r * 0.43);
                pool(g, x, y, size, size, color, power * (fire ? 0.44 : 0.32));
                pool(g, x, y, size * 0.36, size * 0.36, '#ffd47d', power * 0.35);
                if (fire) sparks(g, x, y, t);
                if (lamp && power > 0.55) {
                    const q = t * 2.56 + (x + cx) * 0.06;
                    const u = round(x + sin(q) * 10 + sin(4 * q) * 3);
                    const v = round(y - 6 + cos(q * 1.8) * 8);
                    g.globalAlpha = 0.82; g.fillStyle = cream;
                    g.fillRect(u, v, 1 + (sin(q * 7) > 0 ? 1 : 0), 1);
                }
            }
            g.globalCompositeOperation = 'source-over';
        }
        if (m.outdoor) air(g, w, h, cx, cy, t, amount > 0.5);
        vignette(g, w, h, 0.21 + 0.58 * amount);
        g.restore();
    }

    return { prepare, arrival, transition, shadows, person, illuminate };
})();
