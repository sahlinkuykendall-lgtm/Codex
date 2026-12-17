// Giza only. Keep the camp's tile map as the authority for movement and
// interactions. Paint the whole landscape once so dunes, ruts and ledges
// can run across tile and chunk boundaries without seams.
const GizaGround = {
    prepare(layout) {
        if (this.layout === layout) return;
        this.terrain = this.paint(layout);
        this.layout = layout;
    },

    draw(g, cx, cy, w, h, m, time) {
        g.drawImage(this.terrain, cx, cy, w, h, 0, 0, w, h);
        if (cx < 12 * TILE && cy < 18 * TILE && cx + w > 4 * TILE && cy + h > 12 * TILE) {
            const A = pa(g);
            for (const [x, y, phase, size] of this.ripples) {
                const t = phase + time * 1.65, strength = Math.sin(t);
                if (strength < 0) continue;
                const u = Math.round(x - cx - Math.cos(t) * 4), v = Math.round(y - cy + Math.sin(t * 2));
                const width = Math.round(size * strength);
                A.hl(u - width, v, 2 * width + 1, strength > 0.78 ? '#cefff1' : '#80ecd9');
                if (size > 5) A.hl(u + 4, v + 2, width, '#7edfd9');
                if (size < 3 && strength > 0.97) A.vl(u, v - 1, 3, '#fffdeb');
            }
        }
    },

    paint(L) {
        const w = L.W * TILE, h = L.H * TILE, [c, g] = mk(w, h);
        // These opaque, pixel-aligned marks amount to several hundred
        // thousand tiny rectangles. Batch them in one RGBA buffer and
        // upload it once. Reading palette words through the same view
        // keeps the byte order independent of the host CPU.
        const pixels = new ImageData(w, h), words = new Uint32Array(pixels.data.buffer);
        const palette = {}, rgba = new Uint8ClampedArray(4), word = new Uint32Array(rgba.buffer);
        const A = pa({
            fillRect(x, y, dx, dy) {
                const color = this.fillStyle;
                if (palette[color] === undefined) {
                    rgba.set(hex(color)); rgba[3] = 255;
                    palette[color] = word[0];
                }
                const ink = palette[color];
                const l = x < 0 ? 0 : x, r = x+dx > w ? w : x+dx;
                for (let row = y < 0 ? 0 : y; row < y+dy && row < h; row++) {
                    const index = row*w;
                    for (let i = l; i < r; i++) words[index+i] = ink;
                }
            },
        });
        const R = rng('giza-sand'), n = max => Math.floor(max * R());
        // Windward faces and lee slopes. The smallest ripples occur in
        // groups, leaving much of the ground clear for the actor sprites.
        A.r(0, 0, w, h, '#f5d294');
        for (let i = 0; i < 900; i++) {
            const x = n(w), y = n(h), r = 20 + n(95), s = 3 + n(21);
            const col = ['#f8d89c', '#f2cb8c', '#f6d599', '#f1cb8a'][n(4)];
            A.poly([[x-r,y+6], [x-r*.3,y-s*.5], [x+r*.4,y-s], [x+r,y-s*.75],
                [x+r*.2,y+2], [x+r*.1,y+s*.4], [x-r*.6,y+s*.6]], col);
            A.hl(x - r*.3, y + s*.6 + 2, 5 + n(r*.3), col);
        }
        for (let i = 0; i < 580; i++) {
            const a = n(w), b = n(h), scale = 12 + n(53);
            const count = 1 + n(4), bend = n(6);
            for (let k = 0; k < count; k++) {
                const x = a + n(12) - k * 3, y = b + k * 5;
                const r = scale * (1 - k * .14), dy = 1 + n(3);
                const ridge = [[x-r,y+bend], [x-r*.28,y], [x+r*.24,y-1], [x+r,y+2]];
                A.poly([...ridge, [x+r*.16,y+dy], [x-r*.3,y+dy]], k ? '#ebbe7e' : '#e7b879');
                if (k < 2) A.poly([...ridge, [x+r*.18,y-3], [x-r*.3,y-1]], '#ffe6ae');
            }
        }
        for (let i = 0; i < 3200; i++) {
            const x = n(w), y = n(h);
            A.hl(x, y, 1 + n(4), '#dea86c').hl(x + 1, y + 1, 2 + n(6), '#ffe6b1');
            if (n(3)) A.hl(x + 4 + n(7), y - n(3), 1 + n(3), '#e8b977');
        }
        this.trails(A, L);
        this.excavation(A, L);
        this.rails(A);
        this.bluffs(A, L);
        this.oasis(A);
        g.putImageData(pixels, 0, 0);
        return c;
    },

    // Low angular chips of limestone. The sun is to the upper left.
    chip(A, x, y, r) {
        const s = Math.ceil(r * .56);
        A.ell(x + 2, y + 1, r + 1, s, '#c9885e');
        A.ell(x, y, r, s, '#9f634e').ell(x - 1, y - 1, r - 1, s, '#d99365');
        A.hl(x - r, y - s, r + 1, '#ffe1a0');
    },

    trails(A, L) {
        const R = rng('giza-caravans'), n = max => Math.floor(max * R());
        // Connected yard tiles share a loose rim of trampled earth.
        for (let j = 0; j < L.H; j++) for (let i = 0; i < L.W; i++) {
            if (L.get(i, j) !== T.YARD) continue;
            const x = i * TILE, y = j * TILE;
            A.r(x, y, TILE, TILE, '#eec187');
            for (let k = 0; k < 6; k++) {
                const u = x + n(TILE), v = y + n(TILE);
                A.ell(u, v, 3 + n(14), 1 + n(7), '#eec187');
                A.hl(u, v, 1 + n(8), n(2) ? '#f7d498' : '#dfad73');
            }
        }
        // Tile-space spines let each trail taper and merge into its
        // neighbours. The paired grooves follow the same gentle turns.
        const routes = [
            [40, 9, 40, L.H + 1], [13.5, 35, 40, 35],
            [40, 38, 65, 38], [65, 29.5, 65, 38], [40, 47, 55.5, 47],
            [13.5, 19.5, 13.5, 47.5, 14], [9.5, 19.5, 13.5, 19.5, 14],
            [13.5, 47.5, 21.5, 47.5, 14], [40, 51.5, 46.5, 51.5, 14],
        ];
        for (const [i, [x, y, u, v, width = 29]] of routes.entries()) {
            const vertical = u === x, len = (u - x + v - y) * TILE;
            // Interpolate the same meander for the packed surface,
            // scattered sand and the wheels, sampled at 8px intervals.
            const bends = new Float32Array(len+9);
            let last = 0;
            for (let t = 0; t <= len; t += 8) {
                const d = 10 * (vnoise(t, i * 90, 97, 11) - .5) + 3 * (vnoise(t, i * 50, 24, 71) - .5);
                if (t > 0) for (let k = 0; k < 8; k++) bends[t-8+k] = last + (d-last)*k/8;
                last = bends[t] = d;
            }
            const point = (t, d) => {
                d += bends[t];
                return vertical ? [x*TILE+d, y*TILE+t] : [x*TILE+t, y*TILE+d];
            };
            for (const [extra, color] of [[6, '#edbf83'], [2, '#e9b479'], [-3, '#e6ae72']]) {
                const r = width + extra;
                let left = 0, right = 0;
                for (let t = 0; t < len; t += 6) {
                    const l = n(6), h = n(6);
                    for (let k = 0; k < 6 && t+k < len; k++) {
                        const a = left + (l-left)*k/6, b = right + (h-right)*k/6;
                        const offset = bends[t+k] - r - a, w = 2*r + a + b;
                        if (vertical) A.hl(x*TILE+offset, y*TILE+t+k, w, color);
                        else A.vl(x*TILE+t+k, y*TILE+offset, w, color);
                    }
                    left = l; right = h;
                }
                // Round the free ends and the two outside corners.
                if (i === 0 || i === 3 || i === 6) A.ell(...point(0, 0), r, r, color);
                if (i === 2 || i === 4 || i === 5 || i >= 7) A.ell(...point(len, 0), r, r, color);
            }
            for (let t = 0; t < len; t += 2 + n(5)) {
                const d = (2*R()-1) * (width + 8), [a, b] = point(t, d);
                const edge = Math.abs(d) > width - 4;
                A.ell(a, b, 1 + n(edge ? 5 : 7), 1 + n(2), n(2) ? '#edbb7f' : edge ? '#f2c887' : '#e2a96f');
                if (edge && n(3) === 0) this.chip(A, a, b, 1 + n(3));
            }
            if (width > 20) {
                for (const side of [-1, 1]) {
                    // Faint, interrupted wheel impressions and sunlit rims.
                    for (let t = 5; t < len - 3; t += 3) {
                        const d = side * (15 + 2 * Math.sin(t / 61));
                        if (vnoise(t, 131*i + 48*side, 19, 23) < .25 || !n(7)) continue;
                        const [a, b] = point(t, d), [c, e] = point(t + 3, d);
                        const stroke = (offset, col) => A.line(a + (vertical ? offset : 0), b + (vertical ? 0 : offset),
                            c + (vertical ? offset : 0), e + (vertical ? 0 : offset), col);
                        stroke(0, '#c48759'); stroke(1, '#d3955b'); stroke(2, '#ffd797');
                        if (!n(4)) stroke(-1, '#de9f68');
                    }
                }
            }
            for (let t = 0; t < len; t += 2 + n(5)) {
                const [a, b] = point(t, (2*R()-1) * (width + 6));
                A.hl(a, b, 1 + n(3), '#c38559').hl(a, b + 1, 1 + n(5), '#f9cf92');
            }
        }
    },

    excavation(A, L) {
        const R = rng('giza-geology'), n = max => Math.floor(max * R());
        for (let j = 0; j < L.H; j++) for (let i = 0; i < L.W; i++) {
            const x = i * TILE, y = j * TILE, type = L.get(i, j);
            if (type === T.GRAVEL) {
                A.ell(x+16, y+16, 25, 23, '#d7ac82');
                for (let k = 0; k < 37; k++) {
                    const a = x + n(44) - 6, b = y + n(44) - 6;
                    if (k < 10) A.ell(a, b, 3+n(7), 1+n(4), n(2) ? '#cca17e' : '#e4ba87');
                    else if (k < 15) this.chip(A, a, b, 1 + n(4));
                    else A.hl(a, b, 1 + n(5), n(2) ? '#b9846a' : '#f8d79f');
                }
            }
            if (type === T.STONE) {
                // Broken limestone flags and round fossils in the quarry.
                A.r(x, y, TILE, TILE, '#c59570');
                for (let row = 0; row < TILE; row += 16) {
                    const split = 10 + n(14);
                    for (const [a, b] of [[0, split], [split, TILE]]) {
                        const l = x + a, r = x + b - 1, t = y + row, d = n(5);
                        A.poly([[l,t+2], [l+2,t], [r-d,t], [r,t+3], [r,t+14], [l+d,t+15], [l,t+13]],
                            n(2) ? '#eace9e' : '#e3bf8d');
                        A.hl(l+2, t, r-l-d-2, '#fff0c5').vl(l, t+2, 8, '#f5dca9');
                        A.hl(l+3, t+14, r-l-3, '#cba47c');
                        if (!n(3)) {
                            const u = (r+l)>>1;
                            A.ell(u, t+7, 3, 2, '#cb9c75').ell(u, t+7, 2, 1, '#fff0c5').px(u, t+7, '#d9ae87');
                        }
                    }
                }
            }
        }

        // Trench A. Its west bank throws a shadow into the cut. Timbers
        // and survey lines sit underneath the existing walkable planks.
        const x = 66*TILE, y = 16*TILE, w = 4*TILE, h = 12*TILE;
        A.r(x-4, y-4, w+8, h+8, '#e7af70').r(x-2, y-2, w+4, h+4, '#ffdf9f');
        A.r(x, y, w, h, '#ad7052');
        for (let i = 0; i < 500; i++) {
            const u = x + n(w), v = y + n(h);
            A.ell(u, v, 2+n(7), 1+n(4), ['#b77858','#a6684d','#b37954'][n(3)]);
            A.hl(u, v, 1+n(4), '#d8966b').hl(u-1, v+1, 1+n(5), '#8c5446');
        }
        A.r(x, y, w, 28, '#683d3b').r(x, y, 18, h, '#794741');
        for (let k = 0; k < 6; k++) {
            const color = ['#d99459','#a96547','#81443c','#945442','#633737','#543138'][k];
            A.r(x + k*2, y + k*4, w - k*4, 4, color);
            A.r(x + k*2, y + k*4, 2, h-k*4, color);
            A.r(x + w - 2 - k*2, y + k*4, 2, h-k*4, ['#9d5741','#d38952','#edb373','#c8784c','#b26447','#874b40'][k]);
        }
        for (let t = 0; t < h; t += 3) {
            for (const edge of [x, x + w - 12]) {
                A.vl(edge+n(10), y+t, 1 + n(5), n(2) ? '#974a36' : '#cb8555');
                if (!n(4)) this.chip(A, edge + n(18)-3, y+t, 1 + n(3));
            }
        }
        A.hl(x, y+h-1, w, '#81443b');
        const peg = (u, v) => {
            A.r(u-2, v-3, 5, 8, '#4d3031').r(u-1, v-1, 2, 5, '#cc8053');
            A.r(u-2, v-4, 4, 3, '#b53628').hl(u-2, v-4, 3, '#ffaf68');
        };
        A.vl(x+w/2+3, y+4, h-4, '#804940').vl(x+w/2, y, h, '#ffe2aa');
        peg(x+w/2, y); peg(x+w/2, y+h);
        for (let v = y + 80; v < y+h; v += 96) {
            A.hl(x+2, v+4, w, '#804940').hl(x, v, w, '#ffe2aa');
            peg(x, v); peg(x+w, v);
            A.r(x+w/2-1, v-1, 3, 3, '#bf3b22').px(x+w/2-1, v-1, '#ffcc89');
        }
    },

    rails(A) {
        const R = rng('giza-train'), n = max => Math.floor(max * R());
        // Centre line, with two mitred bends at the rail halt.
        const pts = [[3*TILE, 44.5*TILE], [29*TILE, 44.5*TILE], [29.5*TILE, 44*TILE],
            [29.5*TILE, 41*TILE], [30*TILE, 40.5*TILE], [34*TILE, 40.5*TILE]];
        const sleepers = [];
        for (let i = 1; i < pts.length; i++) {
            const [x, y] = pts[i-1], [u, v] = pts[i], len = Math.hypot(u-x, v-y);
            const dx = (u-x)/len, dy = (v-y)/len;
            for (let j = 0; j < len; j += 8) {
                const a = x + dx*j, b = y + dy*j;
                sleepers.push([a, b, dx, dy]);
                A.ell(a, b, 14+n(4), 13+n(4), '#c6936d');
            }
        }
        for (const [a, b, dx, dy] of sleepers) {
            for (let i = 0; i < 23; i++) {
                const off = n(34) - 17, along = n(12) - 6;
                const x = a + dy*off + dx*along, y = b - dx*off + dy*along;
                A.r(x, y, 1+n(4), 1+n(2), ['#9e695a','#ddb284','#e8bb86','#ac785f'][n(4)]);
            }
            for (let i = -2; i < 3; i++) {
                A.line(a + dy*11 + i*dx, b - dx*11 + i*dy, a - dy*11 + i*dx, b + dx*11 + i*dy,
                    ['#623d36','#d99861','#a36243','#935038','#583537'][i+2]);
            }
        }
        for (const side of [-1, 1]) {
            for (let layer = -2; layer <= 2; layer++) {
                const off = side*6 + layer;
                // The 45° turns share their endpoints with the straights.
                const bevel = off * .414;
                const rail = pts.map(([x, y], i) => [x + [0,bevel,off,off,bevel,0][i], y + [off,off,bevel,bevel,off,off][i]]);
                for (let i = 1; i < rail.length; i++) {
                    A.line(...rail[i-1], ...rail[i], ['#472d32','#ffdfad','#b7aea1','#75626a','#5c3940'][layer+2]);
                }
            }
        }
    },

    bluffs(A, L) {
        const R = rng('giza-mokattam'), n = max => Math.floor(max * R());
        const rock = (i, j) => L.get(i, j) === T.ROCK;
        // Broken terrace tops. Let the loose stone at the perimeter spill
        // onto the sand a few pixels, keeping its edge on the solid tiles.
        for (let j = 0; j < L.H; j++) for (let i = 0; i < L.W; i++) {
            if (!rock(i, j)) continue;
            const x = i*TILE, y = j*TILE;
            A.r(x, y, TILE, TILE, '#dfa270');
            const r = 6+n(14), u = x + n(TILE-r), v = y + 5 + n(21);
            A.poly([[u,v], [u+3,v-4], [u+r,v-3], [u+r-2,v+2], [u+5,v+3]], '#e9b27b');
            A.hl(u+1, v+3, r-6, '#c6825e');
            for (let k = 0; k < 5; k++) A.hl(x+n(24), y+n(31), 1+n(7), n(2) ? '#f5c48a' : '#d19167');
        }
        // Step the outer shelf in short, uneven ledges. Thin facets catch
        // the light on the west; exposed east faces fall into shadow.
        for (let j = 0; j < L.H; j++) for (let i = 0; i < L.W; i++) {
            if (!rock(i, j)) continue;
            const x = i*TILE, y = j*TILE;
            for (const side of [-1,1]) {
                if (rock(i+side, j)) continue;
                const edge = x + (side > 0 ? TILE : 0);
                const width = 7+n(8), d = 2+n(5), bottom = y+TILE;
                A.poly([[edge-side*width,y], [edge+side*2,y], [edge+side*d,y+11],
                    [edge+side,y+16], [edge+side*4,bottom], [edge-side*width,bottom]], '#a45c4c');
                A.poly([[edge-side*width,y], [edge-2*side,y], [edge+side*(d-2),y+10],
                    [edge-4*side,y+18], [edge,bottom-4], [edge-side*width,bottom]], side > 0 ? '#c97950' : '#ffda8a');
                A.poly([[edge-side*(width+6),y+6], [edge-side*(width-1),y],
                    [edge-side*(width*.4),y+4], [edge-4*side,y+10], [edge-side*width,bottom]], '#eaaf76');
                this.chip(A, edge+side*n(8), y+14+n(7), 2+n(3));
                if (n(2)) this.chip(A, edge+side*n(10), y+9, 2);
            }
            if (!rock(i, j-1)) {
                const height = 9+n(9);
                const ledge = [[x-1,y+1], [x+3,y-3], [x+24,y-4], [x+33,y+2], [x+25,y+height], [x+1,y+height-3]];
                A.poly(ledge, '#ffdc96');
                A.poly(ledge.map(([u,v])=>[u,v+3]), '#eeb578');
                A.hl(x+6,y+height+3,11+n(8),'#bb7156');
                if (n(3)) this.chip(A, x+5+n(20), y-3, 2+n(4));
            }
        }
        // Broad limestone faces above the dig. Shorter, broken shelves
        // on the sides let the player read every notch of the boundary.
        const face = (x, y, w, h) => {
            const top = y-h, right = x+w, cut = Math.floor(w*.22);
            A.ell(x+w*.55, y+1, Math.ceil(w*.55), 5, '#d39062');
            A.r(x, top, w, h, '#703c40');
            A.poly([[x+2,top], [right-1,top], [right-4,y-8], [right,y-3], [x+1,y-2]], '#ae5f49');
            A.poly([[x+3,top], [right-cut,top], [right-cut+3,top+h*.44],
                [right-cut-3,y-10], [right-3,y-6], [x+4,y-5], [x+1,y-12]], '#cf8054');
            // The darker strata break up in short runs, with occluded
            // seams under projecting slabs.
            for (let level = top+4; level < y-5; level += 7+n(13)) {
                const depth = 1+n(4), step = n(4), shelf = x+3+n(cut);
                A.poly([[x+1,level+step], [shelf,level], [right-2,level+1],
                    [right-2,level+depth], [shelf,level+depth], [x+2,level+step+depth]], '#995045');
                A.hl(shelf, level-1, right-cut-shelf+n(4), '#ed9f63');
                A.hl(shelf-1, level+depth+1, n(w/2), '#e69158');
            }
            for (let k = 0; k < w*h/160; k++) {
                const a = x+2+n(w-10), b = top+n(h-4);
                A.hl(a, b, 1+n(8), n(3) ? '#b6684e' : '#e99d66');
            }
            // Angular fissures cut through several layers at once.
            const a = x + cut + n(w - cut*2);
            const b = top + h*.4;
            A.poly([[a-3,top], [a+2,top], [a+2,b-2], [a-5,b+2], [a-6,b+7],
                [a-8,b+1], [a,b-3]], '#814245');
            A.vl(a-4, top+2, h*.28, '#e99961');
            // Sun-bleached capstone.
            const lip = [[x-1,top+1], [x+5,top-6], [right-cut,top-9], [right+1,top-3],
                [right-2,top+2], [x+cut,top+5]];
            A.poly(lip.map(([u,v]) => [u,v+5]), '#884642');
            A.poly(lip.map(([u,v]) => [u,v+3]), '#dc8756');
            A.poly(lip, '#ffdf9d');
            A.poly([[x,top], [x+5,top-6], [right-cut,top-9], [right,top-2],
                [right-cut,top], [x+8,top+2]], '#efb87c');
            A.hl(x+6, top-4, n(w/2), '#ffe3a6');
            for (let k = 0; k < w/8; k++) this.chip(A, x+n(w), y+n(9)-3, 1+n(5));
        };
        for (let j = 1; j < L.H; j++) for (let i = 0; i < L.W; i++) {
            if (!rock(i,j) || rock(i,j+1)) continue;
            const start = i * TILE;
            while (i+1 < L.W && rock(i+1,j) && !rock(i+1,j+1)) i++;
            const end = (i+1)*TILE;
            for (let u = start; u < end;) {
                let w = 33+n(52);
                if (end-u-w < 28) w = end-u;
                const h = j < 10 ? 60+n(37) : 16+n(8);
                face(u, (j+1)*TILE-2, w, h);
                u += w;
            }
        }
    },

    oasis(A) {
        const R = rng('giza-spring'), n = max => Math.floor(max * R());
        const x = 8*TILE, y = 15*TILE;
        // Round the corners of the three overlapping water rectangles
        // without moving the shore far from the collision boundary.
        const bank = [[-64,-86],[-53,-94],[-27,-94],[-19,-96],[37,-96],[56,-92],
            [64,-82],[69,-68],[89,-61],[96,-53],[96,-38],[104,-32],[120,-30],[127,-18],
            [127,21],[122,28],[103,32],[96,39],[91,57],[76,62],[66,68],[59,89],
            [44,94],[9,94],[-16,96],[-52,95],[-63,88],[-67,70],[-75,64],[-91,60],
            [-95,48],[-95,38],[-104,31],[-121,27],[-127,20],[-128,-19],[-121,-28],
            [-100,-33],[-95,-40],[-93,-56],[-88,-62],[-69,-67],[-65,-76]];
        const shore = [], tufts = [];
        for (let i = 0; i < bank.length; i++) {
            const [a,b] = bank[i], [u,v] = bank[(i+1)%bank.length], len = Math.hypot(u-a,v-b);
            for (let t = 0; t < len; t += 5) {
                const l = a + (u-a)*t/len + n(3)-1, k = b + (v-b)*t/len + n(3)-1;
                shore.push([l,k]);
                if (Math.sin(i*.84) > -.25 || !n(5)) {
                    const X = x + l*1.05, Y = y + k*1.06;
                    A.ell(X,Y,10+n(12),6+n(8), '#c6b566');
                    A.ell(X,Y,7+n(9),4+n(5), '#91ad5b');
                    tufts.push([X+n(16)-8, Y+n(12)-6]);
                }
            }
        }
        for (const [r, drop, shift, color] of [
            [1.055,0,0,'#ebbf78'], [1.025,0,0,'#ffeab0'], [1,0,0,'#9f6d48'],
            [.998,4,0,'#83d5b9'], [.976,4,0,'#4fcdb8'], [.90,1,0,'#22b8b4'],
            [.81,-5,2,'#129fa8'], [.69,-10,-6,'#128da1'], [.48,-16,9,'#167e9a']]) {
            A.poly(shore.map(([l,k]) => [x+shift + l*r + n(3), y+drop + k*r + n(3)]), color);
        }
        for (const [l,k] of shore) {
            const a = x + l * .96, b = y + k * .96 + 4;
            A.hl(a-2, b, 3+n(6), n(2) ? '#bcffe4' : '#62d9c3');
            if (!n(3)) this.chip(A, x+l*1.04, y+k*1.05, 2+n(5));
        }
        // Broken reflections of the far palms in deepening water.
        for (const i of [-46, 35]) {
            for (let j = 0; j < 42; j += 2+n(3)) {
                const a = x+i+n(6)+j/5, b = y-90+j;
                A.r(a,b,5+n(4),2,'#268c8f');
                if (j > 22) A.ell(a,b,7+n(17),1,'#217f8d');
            }
        }
        this.ripples = [];
        for (let i = 0; i < 200; i++) {
            const a = n(216)-108, b = n(158)-79;
            if ((a/108)**2+(b/79)**2 > 1) continue;
            if (i%3 === 0) this.ripples.push([x+a,y+b,R()*6.28,1+n(8)]);
            else {
                const length = 2+n(16), color = n(3) ? '#27adb1' : '#51cbc5';
                A.hl(x+a,y+b,length,color);
                if (!n(4)) A.hl(x+a+length-1,y+b-1,3+n(4),color);
            }
        }
        // Floating lilies, with yellow centres and little notched leaves.
        for (const [a,b] of [[-82,2],[73,29],[46,-45],[-30,61]]) {
            for (let k = 0; k < 7; k++) {
                const u = x+a+n(26)-13, v = y+b+n(14)-7, r = 2+n(5);
                A.ell(u+1,v+1,r,2,'#116d77').ell(u,v,r,2,'#68b959').hl(u-r+1,v-1,r,'#bfdb64');
                A.hl(u,v,r,'#309975');
            }
            A.ell(x+a,y+b,5,2,'#127d74').r(x+a-4,y+b-3,9,3,'#ef85ac');
            A.hl(x+a-2,y+b-3,5,'#fff4df').hl(x+a-1,y+b-5,3,'#ffcdcf');
            A.r(x+a-1,y+b-3,3,2,'#ffd861').hl(x+a-3,y+b-1,7,'#ffe1de');
        }
        for (const [u,v] of tufts) {
            A.ell(u,v,7,2,'#619552');
            for (let k = 0; k < 7; k++) {
                const dx = n(17)-8, dy = 3+n(10);
                A.line(u,v+1,u+dx,v-dy,'#217258').line(u-1,v+1,u+dx-1,v-dy,'#6daa46');
                A.hl(u+dx-1,v-dy,2,'#d6e66d');
            }
            if (!n(3)) {
                const h = 12+n(10);
                A.vl(u,v-h,h,'#2d7956').r(u-1,v-h,3,6,'#964428').vl(u-1,v-h,3,'#fc9c43');
            }
        }
    }
};
