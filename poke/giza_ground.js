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
        const area = L.W*L.H/(78*58);
        for (let i = 0; i < 900*area; i++) {
            const x = n(w), y = n(h), r = 20 + n(95), s = 3 + n(21);
            const col = ['#f8d89c', '#f2cb8c', '#f6d599', '#f1cb8a'][n(4)];
            A.poly([[x-r,y+6], [x-r*.3,y-s*.5], [x+r*.4,y-s], [x+r,y-s*.75],
                [x+r*.2,y+2], [x+r*.1,y+s*.4], [x-r*.6,y+s*.6]], col);
            A.hl(x - r*.3, y + s*.6 + 2, 5 + n(r*.3), col);
        }
        for (let i = 0; i < 480*area; i++) {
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
        for (let i = 0; i < 2800*area; i++) {
            const x = n(w), y = n(h);
            A.hl(x, y, 1 + n(4), '#dea86c').hl(x + 1, y + 1, 2 + n(6), '#ffe6b1');
            if (n(3)) A.hl(x + 4 + n(7), y - n(3), 1 + n(3), '#e8b977');
        }
        this.flats(A, L);
        this.quarry(A, L);
        this.trails(A, L);
        this.laneMarks(A, L);
        this.wadi(A, L);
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

    // A sliver of the same layered, weathered limestone as the escarpment.
    slab(A,x,y,w,h,n) {
        const d = 2+n(3), cusp = Math.floor(w*(.28+n(4)*.1)), r=x+w;
        A.ell(x+w*.68,y+1,w*.65,1+Math.floor(h/2),'#d39161');
        A.poly([[x,y-2],[x+2,y-h],[x+cusp,y-h-d],[r-2,y-h],[r,y-1],[r-4,y+2],[x+1,y+1]],'#9b5745');
        A.poly([[x+1,y-2],[x+3,y-h],[x+cusp,y-h-1],[r-5,y-h+1],[r-7,y],[x+2,y]],'#ce8054');
        A.poly([[x,y-2],[x+3,y-h-1],[x+cusp,y-h-d],[r-2,y-h],[r-3,y-h+3],[x+5,y-2]],'#ffe2a0');
        A.poly([[x+3,y-h-1],[x+cusp,y-h-d],[r-2,y-h],[x+cusp-2,y-h+2]],'#ebaf70');
        if (w>14) A.hl(x+3,y-2,w*.4,'#e09a60').line(r-6,y-h+2,r-8,y,'#ac5c4a');
    },

    tuft(A,x,y,n,green=false) {
        const shade=green?'#68834b':'#a37246', mid=green?'#90a84b':'#c9994c', light=green?'#d6da69':'#ffe499';
        A.ell(x+2,y,6,1,'#d79b5e').hl(x-3,y,7,shade);
        for(let i=-2;i<=2;i++) {
            const a=x+i,b=a+i+n(3),v=y-3-n(5)+(Math.abs(i)===2?2:0);
            A.line(a,y-1,b,v,shade).line(a-1,y-1,b-1,v-1,mid).px(b-1,v-1,light);
        }
        A.hl(x-1,y-2,2,light);
    },

    flats(A,L) {
        const R=rng('Giza • wind erosion'),n=m=>Math.floor(R()*m);
        const sand=(x,y)=>L.get(Math.floor(x/TILE),Math.floor(y/TILE))===T.SAND;
        // Low scalloped sand banks, their tips swept almost flat. Keep most
        // of the surface open for characters, equipment, and small finds.
        for(let k=0;k<L.W*L.H/26;k++) {
            const x=n(L.W*TILE),y=n(L.H*TILE),r=44+n(64),s=6+n(11);
            if(!sand(x,y)||!sand(x-r*.6,y)||!sand(x+r*.6,y))continue;
            const ridge=[[x-r,y+3],[x-r*.57,y],[x-r*.19,y-s*.6],[x+4,y-s],
                [x+r*.4,y-s*.86],[x+r*.69,y-s*.55],[x+r,y-s*.6]];
            A.poly([...ridge,[x+r*.45,y+2],[x-r*.1,y+5],[x-r*.6,y+5]],'#eebc7c');
            A.poly([...ridge,[x+r*.37,y-1],[x+r*.12,y],[x-r*.53,y+2]],'#e8b276');
            A.poly([...ridge,[x+r*.36,y-s-5],[x-r*.12,y-s-6],[x-r*.6,y-3]],'#fadb9f');
            for(let i=1;i<ridge.length-1;i++) {
                const [a,b]=ridge[i], [u,v]=ridge[i+1];
                A.line(a,b,u,v,'#ffe9b1');
                if(n(3))A.hl(a+4,b+4,4+n(12),'#edc286');
            }
            for(let j=0;j<12;j++)A.hl(x+n(r)-r/2,y+1+n(7),2+n(3),n(2)?'#f8d694':'#e8b778');
        }
        // Isolated patches of deflation pavement with tiny fans of pebbles.
        for(let k=0;k<L.W*L.H/16;k++) {
            const x=n(L.W*TILE),y=n(L.H*TILE);
            if(!sand(x,y)||!sand(x+19,y))continue;
            const shrub=n(3)===0;
            A.ell(x+3,y,11+n(15),3+n(4),'#e9b779').hl(x-16,y+3,14,'#ffdf9e');
            for(let i=0;i<12;i++){
                const dx=x+n(50)-21,dy=y+n(13)-6;
                A.hl(dx,dy,2+n(4),'#dca367').hl(dx+2,dy+1,1+n(5),'#ffe3a5');
                if(!n(4))this.chip(A,dx,dy,1+n(2));
            }
            if(!n(3))this.slab(A,x-6,y,10+n(12),3+n(4),n);
            if(shrub){
                this.tuft(A,x+9,y-1,n,!n(4));
                if(n(2))this.tuft(A,x+17,y+4,n);
            }
        }
        // A little runoff around palm roots. These lie below the moving
        // shadows and are always anchored at the trunk's world position.
        for(const [i,j] of L.trees) {
            const x=(i+.5)*TILE,y=(j+.87)*TILE;
            const wet=L.get(i-1,j)===T.WATER||L.get(i+1,j)===T.WATER||L.get(i,j-1)===T.WATER||L.get(i,j+1)===T.WATER;
            for(let k=0;k<(wet?12:6);k++)A.ell(x+n(33)-16,y+n(13)-6,6+n(12),3+n(4),wet?'#c8b568':'#eaba74');
            for(let k=0;k<(wet?8:3);k++){
                const a=x+n(50)-25,b=y+n(19)-8;
                this.tuft(A,a,b,n,wet||!!n(3));
            }
        }
        // The howling dune has a steep lee face and a long windward apron.
        // Its singing crest sits directly above the existing examine point.
        const dune=L.things.find(([id])=>id==='fl_sand_east');
        if(dune){
            const x=(dune[1]+.5)*TILE,y=(dune[2]+.5)*TILE;
            const fill=(p,col)=>A.poly(p.map(([u,v])=>[u+x,v+y]),col);
            fill([[-102,14],[-78,5],[-34,-17],[-8,-23],[15,-22],[38,-13],[76,4],[107,7],[75,14],[42,25],[-16,20]],'#f8dba0');
            fill([[-116,21],[-72,8],[-25,-15],[-1,-21],[13,-19],[37,-11],[49,4],[-51,19]],'#ffe4a9');
            fill([[-96,23],[-50,9],[-13,-11],[-1,-19],[10,-18],[41,-9],[55,2],[75,8],[116,10],[57,21],[13,26],[-6,22],[-37,26]],'#edb473');
            fill([[-80,15],[-41,4],[-10,-10],[1,-20],[14,-18],[51,-2],[71,6],[24,8],[9,15],[-13,14],[-43,19]],'#e3a365');
            fill([[-13,15],[-1,3],[1,-19],[13,-17],[32,-9],[65,4],[27,0],[7,11]],'#d88f55');
            fill([[-80,13],[-43,1],[-23,-10],[1,-21],[17,-18],[54,-4],[81,5],[22,-14],[1,-18],[-28,0]],'#fff2be');
            for(let i=0;i<6;i++){
                const a=x-22-i*7,b=y-12+i*3;
                A.line(a-9,b,a,b-2,'#ecbc77').line(a-7,b+1,a+2,b-1,'#fff2bc');
                A.line(x+4+i*5,y-17+i*2,x+1+i*5,y-7+i*2,'#e49e61');
                A.hl(x+6+i*5,y-12+i*2,2,'#f8b46f');
            }
            for(let i=0;i<26;i++){
                const a=x+n(110)-35,b=y+8+n(18);
                A.hl(a,b,2+n(10),n(2)?'#f3c389':'#db9c5e');
            }
        }
    },

    // The wash comes out of the northern cut. Its gravel banks disappear
    // under both graded roads, so both crossings still read as driveable.
    quarry(A, L) {
        const R=rng('quarry wash'), n=m=>Math.floor(R()*m), banks=[];
        for(let j=16;j<L.H;j++){
            const x=4670+Math.sin(j*.29)*76+Math.sin(j*.68)*27;
            banks[j]=[x-65-n(17),x+51+n(25)];
        }
        this.gravel(A,banks,n);
        // Fan-shaped scree below the limestone outcrops. The marks are
        // flat gravel, leaving the player's footing clear all the way up.
        for(let i=65;i<64+GizaRoad.tiles;i++){
            let j=1;
            while(j<L.H && L.get(i,j)===T.ROCK)j++;
            const x=i*TILE, y=j*TILE;
            for(let k=0;k<11;k++){
                const a=x+n(68)-14,b=y+Math.floor(R()*R()*105);
                A.ell(a,b,9+n(22),2+n(6),n(2)?'#eebd7d':'#efc389');
                A.hl(a,b+1,3+n(11),'#ffe6af');
                if(!n(3))this.chip(A,a,b,1+n(3));
                if(!n(9))this.slab(A,a,b,12+n(14),4+n(5),n);
            }
        }
        // Heavy crawler tread left in an arc behind the parked excavator.
        for(let t=0;t<154;t+=5)for(const side of [-1,1]){
            const x=4340+t, y=1338+side*13+Math.round(t*t/185);
            if(n(8)){
                const d=Math.round(t/23);
                A.line(x+d,y-3,x-d,y+3,'#d39660').line(x+2+d,y-3,x+2-d,y+3,'#ffe1a3');
            }
        }
    },

    // Chipped lime on the vehicle routes. Break the centre line before
    // each junction and place a short stop bar on the entering side.
    laneMarks(A,L){
        const R=rng('haul road'),n=m=>Math.floor(m*R());
        function stripe(x,y,vertical,w){
            const dx=vertical?0:1,dy=vertical?1:0;
            for(let i=0;i<w;i++){
                const u=x+i*dx,v=y+i*dy;
                if(!n(17))continue;
                A.px(u-dy,v-dx,n(4)?'#fff1c0':'#f8d898').px(u,v,'#ffe6ad');
                A.px(u+dy,v+dx,n(4)?'#d69255':'#edbc80');
            }
        }
        for(const [x,y,u,v] of L.publicRoads){
            const vert=x===u, length=(u-x+v-y)*TILE;
            for(let t=56;t<length-56;t+=40){
                const a=x*TILE+(vert?0:t),b=y*TILE+(vert?t:0);
                if(!vert && L.publicRoads.some(([i,j,k,l])=>i===k && y>=j && y<=l && Math.abs(i*TILE-a-9)<48))continue;
                stripe(a,b,vert,17+n(4));
            }
            if(vert){
                if(y===38||y===52)stripe(x*TILE+3,y*TILE+43,false,21);
                if(v===38||v===52)stripe(x*TILE-24,v*TILE-43,false,21);
            }
        }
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
        // Scuffed yard edges. Let trampled sand feather out along the lip.
        for (let j = 0; j < L.H; j++) for (let i = 0; i < L.W; i++) {
            if(L.get(i,j)!==T.YARD)continue;
            for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){
                if(L.get(i+dx,j+dy)!==T.SAND)continue;
                for(let k=0;k<11;k++){
                    const x=(i+.5+dx*.5)*TILE+n(dx?15:32)-(dx?7:16);
                    const y=(j+.5+dy*.5)*TILE+n(dy?15:32)-(dy?7:16);
                    A.ell(x,y,3+n(8),1+n(3),n(2)?'#f1c68a':'#f5ce8d');
                    A.hl(x,y,3+n(6),n(2)?'#e6b47a':'#ffdaa0');
                }
            }
            const x=i*TILE+n(TILE),y=j*TILE+n(TILE);
            A.ell(x,y,4+n(9),1+n(4),n(3)?'#ebba7e':'#f3c98b');
            if(!n(3))A.hl(x-3,y,8,'#dd9e69').hl(x,y+1,3,'#ffd697');
        }
        // Foot traffic fans out past the ends of the surfaced lanes.
        // These lighter traces bend around courtyards and hillside tombs.
        for(const pts of L.walks){
            let stride=0;
            for(let i=1;i<pts.length;i++){
                const [x,y]=pts[i-1].map(t=>t*TILE), [u,v]=pts[i].map(t=>t*TILE);
                const len=Math.hypot(u-x,v-y),dx=(u-x)/len,dy=(v-y)/len;
                for(let s=0;s<len;s+=3,stride++){
                    const offset=2*Math.sin(stride/6);
                    const a=Math.round(x+dx*s-dy*offset), b=Math.round(y+dy*s+dx*offset);
                    A.ell(a,b,11+n(7),10+n(4),'#eab57b74');
                    for(let j=0;j<3;j++){
                        const k=n(36)-18;
                        A.hl(a+Math.round(dy*k),b-Math.round(dx*k),2+n(4),n(2)?'#ffd999':'#dfa46d');
                    }
                }
                for(let s=5;s<len;s+=9){
                    const k=(s%2?3:-3);
                    const a=Math.round(x+dx*s-dy*k),b=Math.round(y+dy*s+dx*k);
                    if(n(4))A.ell(a,b,1+Math.round(Math.abs(dx)),1+Math.round(Math.abs(dy)),'#ce8955ad');
                }
            }
        }
        // Tile-space spines let each trail taper and merge into its
        // neighbours. The paired grooves follow the same gentle turns.
        const routes = L.routes;
        for (const [i, [x1, y1, x2, y2, width = 29]] of routes.entries()) {
            const x=Math.min(x1,x2),y=Math.min(y1,y2),u=Math.max(x1,x2),v=Math.max(y1,y2);
            const vertical = u === x, len = Math.round((u - x + v - y) * TILE);
            // Interpolate the same meander for the packed surface,
            // scattered sand and the wheels, sampled at 8px intervals.
            const bends = new Float32Array(len+9);
            let last = 0;
            for (let t = 0; t < len+8; t += 8) {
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
                // Sand blowing over the last few metres of a track. At a
                // junction the same tapered strokes soften the outside turn.
                for(const end of [0,len]){
                    const [a,b]=point(end,0),dir=end?1:-1;
                    for(let k=-r;k<=r;k+=3){
                        const d=2+n(6)+Math.floor((1-(k/r)**2)*(r*.6+n(7)));
                        if(vertical)A.r(a+k,b-(end?2:d),4,d+2,color);
                        else A.r(a-(end?2:d),b+k,d+2,4,color);
                        if(!n(2))A.ell(a+(vertical?k:dir*(d+3)),b+(vertical?dir*(d+3):k),4,2,color);
                    }
                }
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
                        if(t%6===2 && vnoise(t,i*79,85,33)>.53) {
                            const dx=vertical?4*side:1,dy=vertical?1:4*side;
                            A.line(a,b,a+dx,b+dy,'#ca8856').line(a+1,b+1,a+dx+1,b+dy+1,'#f2c185');
                        }
                    }
                }
            } else {
                // Faded boot prints only on footpaths, in staggered pairs.
                for(let t=0;t<len;t+=10){
                    if(vnoise(t,i*113,52,74)<.57)continue;
                    const [a,b]=point(t,Math.sin(t/23)*3+(t%20?3:-3));
                    A.ell(a,b,vertical?1:2,vertical?2:1,'#cf935e');
                    A.hl(a+(vertical?0:4),b+(vertical?4:1),2,'#d5975f');
                }
            }
            for (let t = 0; t < len; t += 2 + n(5)) {
                const [a, b] = point(t, (2*R()-1) * (width + 6));
                A.hl(a, b, 1 + n(3), '#c38559').hl(a, b + 1, 1 + n(5), '#f9cf92');
            }
        }
    },

    // A continuous dry wash. Interpolate the banks between the tile rows so
    // that even diagonal bends have a sweeping outline and graded sediment.
    wadi(A,L) {
        const R=rng('Giza • wadi'),n=m=>Math.floor(R()*m), banks=[];
        for(let j=0;j<L.H;j++){
            for(let i=0;i<L.W;i++)if(L.get(i,j)===T.GRAVEL){
                if(!banks[j])banks[j]=[i*TILE,(i+1)*TILE];
                else banks[j][1]=(i+1)*TILE;
            }
        }
        this.gravel(A,banks,n);
    },

    gravel(A,banks,n) {
        const bank=(row,side,t)=>{
            const v=banks[row][side],u=(banks[row+(t<0?-1:1)]||banks[row])[side];
            return v+(u-v)*Math.abs(t);
        };
        for(let y=0;y<banks.length*TILE;y++){
            const j=Math.floor(y/TILE);if(!banks[j])continue;
            const t=y/TILE-j-.5;
            const a=bank(j,0,t)+7*Math.sin(y*.12)+n(3), b=bank(j,1,t)+6*Math.sin(y*.1+1)+n(4);
            const w=b-a,mid=a+w*(.5+.12*Math.cos(y*.038));
            A.hl(a-11,y,w+21,'#e9b878').hl(a-4,y,w+10,'#f9d597').hl(a-2,y,w+4,'#c5865d');
            A.hl(a+3,y,w-3,'#d09a70').hl(a+6+n(6),y,w-17,'#d9ae81');
            A.hl(mid-w*.22+n(4),y,w*.39+n(6),'#edc78e');
            A.hl(mid-w*.08+n(3),y,w*.11+n(5),'#e2b77f');
            for(let k=0;k<3;k++){
                const x=(n(2)?a:b)+(n(25)-10);
                A.hl(x,y,1+n(6),n(2)?'#c6865f':'#f4cd95');
                if(!n(6))this.chip(A,x,y,1+n(3));
            }
            if(!n(8))this.chip(A,a+n(w),y,1+n(3));
            if(!n(24))this.slab(A,(n(2)?a:b)-7,y,11+n(12),4+n(6),n);
            if(!n(37))this.tuft(A,n(2)?a-7:b+7,y,n);
            if(!n(11)){
                const x=mid+n(30)-15;
                A.line(x-1,y-3,x+4,y-8,'#d5a274').line(x+4,y-8,x+2,y-14,'#d5a274');
                A.line(x+4,y-8,x+12,y-9,'#daa777').hl(x+7,y-8,4,'#ffdfa0');
            }
        }
    },

    excavation(A, L) {
        const R = rng('giza-geology'), n = max => Math.floor(max * R());
        let pit;
        for (let j = 0; j < L.H; j++) for (let i = 0; i < L.W; i++) {
            const x = i * TILE, y = j * TILE, type = L.get(i, j);
            if (type===T.DIG&&!pit)pit=[x,y];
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
                // Loose sand breaks up the exposed perimeter of the flags.
                for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){
                    if(L.get(i+dx,j+dy)!==T.SAND)continue;
                    for(let k=0;k<9;k++){
                        const a=x+16+dx*16+(dy?n(32)-16:n(5)-2);
                        const b=y+16+dy*16+(dx?n(32)-16:n(5)-2);
                        A.ell(a,b,3+n(6),1+n(3),'#f5d294').hl(a,b,1+n(3),'#dcac72');
                        if(!n(4))this.chip(A,a,b,1+n(2));
                    }
                }
            }
        }

        // Trench A. Its west bank throws a shadow into the cut. Timbers
        // and survey lines sit underneath the existing walkable planks.
        if(!pit)return;
        const [x,y]=pit,w=4*TILE,h=12*TILE;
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
        // Exposed plateau. Follow geological bands across the entire shelf
        // instead of placing a separate spot of texture in each tile.
        for(let j=0;j<L.H;j++)for(let i=0;i<L.W;i++){
            if(!rock(i,j))continue;
            A.r(i*TILE,j*TILE,TILE,TILE,'#d89a6a');
        }
        for(let k=0;k<L.W*L.H*2;k++){
            const x=n(L.W*TILE),y=n(L.H*TILE),w=10+n(72),h=4+n(13);
            const inside=(a,b)=>rock(Math.floor(a/TILE),Math.floor(b/TILE));
            if(!inside(x,y)||!inside(x+w,y)||!inside(x+w/2,y-h)||!inside(x,y-h)||!inside(x+w,y-h))continue;
            const xl=x+w*.24,xr=x+w*.83,b=y-h+n(4);
            A.poly([[x,y-3],[xl,b+2],[xr,b-3],[x+w,y-4],[x+w*.7,y-1],[xl,y]],
                ['#d28e63','#e1a66f','#e8ae79','#d19468'][n(4)]);
            if(n(3))A.hl(xl,y,w*.4,'#c8805c').hl(x+w*.34,b,w*.32,'#f2bd81');
            if(!n(9))this.slab(A,x,y,10+n(19),3+n(5),n);
        }
        // Side ledges. A lit western lip, a shadowed eastern drop, and
        // a winding darker band just below the top surface of the rock.
        for(let j=0;j<L.H;j++)for(let i=0;i<L.W;i++){
            if(!rock(i,j))continue;
            const x=i*TILE,y=j*TILE;
            for(const side of [-1,1]){
                if(rock(i+side,j))continue;
                const edge=x+(side>0?TILE:0),east=side>0;
                let d=Math.floor(hash2(edge,y)*8)-4;
                for(let k=0;k<TILE;){
                    const u=y+k,h=Math.min(6+n(12),TILE-k),f=Math.floor(hash2(edge,u+h)*8)-4;
                    const slice=(lo,hi,col)=>{
                        const a=edge+side*d,b=edge+side*f;
                        A.poly([[a+side*lo,u],[a+side*hi,u],[b+side*hi,u+h],[b+side*lo,u+h]],col);
                    };
                    slice(-21,3,east?'#a25346':'#ba6b4e');
                    slice(-19,0,east?'#c37352':'#efad6d');slice(-15,-4,east?'#a75c49':'#e0975b');
                    slice(-21,-15,east?'#ffd08a':'#ffe196');
                    if (h>=7) {
                        const a=edge+side*d,b=edge+side*f,w=24+n(12),v=u+h;
                        A.poly([[a-side*w,u],[a-side*19,u-2],[a-side*12,u+2],[b-side*16,v-1],
                            [b-side*(w-4),v-2]],n(3)?'#eeb075':'#e59f68');
                        A.line(a-side*18,u,b-side*15,v-2,'#ffe695');
                        A.poly([[a-side*13,u+1],[a-side*3,u-2],[b-side*5,v-1],[b-side*18,v]],
                            east?'#cc7a4d':'#f4b770');
                        A.line(b-side*16,v-1,b-side*3,v-3,'#9d5746');
                        if(n(2))A.hl(a-(east?33:-20),u+1,5+n(9),'#ffd892');
                    }
                    k+=h;d=f;
                }
                if(!n(2))this.slab(A,edge+side*n(5)-7,y+20,12+n(14),4+n(7),n);
                if(!n(4))this.tuft(A,edge+side*8,y+n(30),n,true);
                for(let k=0;k<3;k++)this.chip(A,edge+side*(3+n(12)),y+n(32),1+n(3));
            }
            if(!rock(i,j-1)){
                const h=9+n(6),a=x+n(11),b=x+22+n(9);
                const crown=[[x-2,y+1],[a,y-3-n(4)],[b,y-2],[x+35,y+2],[b-2,y+h],[a,y+h+3]];
                A.poly(crown.map(([u,v])=>[u,v+6]),'#ac604b');
                A.poly(crown.map(([u,v])=>[u,v+4]),'#cf7852');
                A.poly(crown,'#ffc579');
                A.poly([[x,y+1],[a,y-4],[b,y-2],[x+34,y+3],[b-3,y+6],[a+3,y+9]],'#ffdf99');
                A.poly([[a,y],[b,y-2],[x+30,y+3],[b-4,y+4],[a-1,y+6]],'#eaaf72');
                if(n(2))this.slab(A,b-8,y+h+n(6),9+n(9),3+n(4),n);
                if(n(3))this.chip(A,a,y-6,2+n(4));
                if(!n(4))this.tuft(A,a+4,y-4,n);
            }
        }

        // The escarpment is built up in strata. Each face gets a different
        // slope, fracture, cap and overhang. Scree hides the hard lower edge.
        const face=(x,y,w,h)=>{
            const tall=h>35,r=x+w,top=y-h,d=n(8)-3,f=n(7)-3;
            const s=x+w*(.25+.01*n(35)),p=x+w*(.64+.01*n(23));
            A.ell(x+w*.56,y+1,w*.64,tall?9:5,'#e6ac72');
            A.ell(x+w*.53,y,w*.55,tall?6:3,'#bd7754');
            A.poly([[x-1,y],[x-4,top+1],[r+1,top-3],[r+3,y-1],[p,y+1],[s,y+3]],'#7e4340');
            A.poly([[x+1,y-5],[x-4,top+2],[r,top+d],[r-2,y-10],[r+3,y-4],[s,y-1]],'#af5d48');
            A.poly([[x+1,y-7],[x+w*.06,top+h*.67],[x-3,top],[p,top+d],
                [p-4,top+h*.29],[r-4,top+h*.43],[p+4,top+h*.61],[r-7,y-8],[s,y-3]],n(2)?'#d18354':'#cf7951');
            if(tall){
                A.poly([[x-1,y-6],[x-2,top+4],[s,top+6],[x+w*.21,top+h*.41],
                    [x+w*.33,y-h*.28],[x+w*.1,y-h*.22]],'#e3955e');
                A.poly([[s,y-5],[s-2,y-h*.37],[p,y-h*.68],[r-7,y-10],[r-2,y-5]],'#c37451');
            }
            for(let level=y-9-n(6);level>top+3;level-=7+n(12)){
                const z=1+n(4),a=x+3+n(w*.33),b=r-2-n(w*.15),t=n(6)-2;
                A.poly([[x-1,level+1],[a,level+t],[b,level-1],[r,level+2],
                    [r,level+z+3],[b,level+z],[a,level+t+z],[x+3,level+2]],'#a45746');
                A.line(a,level+t-1,b,level-2,'#eea668').hl(a+1,level+z+2,n(w*.41),'#e89058');
                if(n(2))A.hl(b-9,level,10,'#89453e');
            }
            for(let k=0;k<w*h/135;k++){
                const a=x+3+n(w-10),b=top+n(h-4);
                A.hl(a,b,1+n(7),n(3)?'#ba674a':'#f5af70');
            }
            if(tall&&n(3)){
                const a=s+n(8),b=top+h*.37;
                A.poly([[a-6,top],[a+1,top+d],[a+3,b-4],[a-7,b+2],[a-8,b+10],[a-11,b],
                    [a,b-6]],'#85463f');
                A.line(a-6,top+3,a-2,b-7,'#ffc480');
                if(n(2))this.slab(A,x-5,y-2,19+n(16),6+n(10),n);
            }else if(tall){
                const v=y-h*.4;
                A.poly([[x+3,v],[s,v-3],[r,v-1],[r-6,v+1],[s,v+5],[x+6,v+6]],'#a25643');
                A.line(x+2,v,s,v-4,'#ffd587').line(s,v-4,r-4,v-2,'#eea36a');
                this.slab(A,r-26,y,20+n(11),5+n(6),n);
            }
            const lip=[[x-6,top+f],[x+n(6),top-5],[s,top-8-n(7)],[r-10,top-8+d],
                [r+2,top+d],[p,top+3+d],[s,top+7+f],[x+2,top+4]];
            for(const [lift,col] of [[6,'#85453d'],[4,'#cf774d'],[1,'#ffe5a4']])
                A.poly(lip.map(([u,v])=>[u,v+lift]),col);
            A.poly([...lip.slice(0,5),[s+2,top+2],[x+1,top+1]],'#efb577');
            A.hl(x+4,top-4,w*.29,'#ffcf85').hl(s+2,top-2,w*.17,'#df9462');
            for(let k=0;k<w/11;k++)this.chip(A,x+n(w),y+n(10)-2,1+n(4));
            if(tall&&!n(3))this.tuft(A,x+n(w),y+n(5),n);
        };
        for(let j=1;j<L.H;j++)for(let i=0;i<L.W;i++){
            if(!rock(i,j)||rock(i,j+1))continue;
            const start=i*TILE;
            while(i+1<L.W&&rock(i+1,j)&&!rock(i+1,j+1))i++;
            const end=(i+1)*TILE;
            for(let u=start;u<end;){
                let w=36+n(69);
                if(end-u-w<27)w=end-u;
                const high=j<10 || (u>=64*TILE && u<(64+GizaRoad.tiles)*TILE && j<32);
                const h=high?48+Math.round(vnoise(u,j,147,29)*47)+n(15):15+n(8);
                face(u,(j+1)*TILE-2+n(4),w,h);
                u+=w;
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
