// Giza, Chapter 1-A. A breeze moving east over the plateau. Each kind of
// fabric reacts at its own speed, with the same gust arriving later downwind.
const GizaBreeze = (() => {
    const { floor, round, sin, cos, PI } = Math;
    const ink = '#302139', gold = '#ffbd5e', ivory = '#fff5c0', teal = '#1b938d';
    const props = new WeakMap(), sites = new WeakMap();
    const CW = 96, CH = 72, count = 32;
    let leaves, shade, foreground, reveal;
    const phase = (x, y, t) => t - x / 380 + y / 930;
    const gust = q => Math.max(0, sin(.77 * q + 2.7) * .76 + cos(1.49 * q - .8) * .29);
    // A squall has a direction, and each wall shields some of the cloth.
    // Sample at the exposed edge of the roof, above the sheltered doorstep.
    const windAt = (x,y) => Game.set.motion===1?0:GizaWeather.at(x,y)*GizaWeather.direction();

    // Animated palm crowns. Build a sheet shared by all the trees on the
    // plateau, plus a matching shadow sheet. Each curved rib bends at its
    // flexible tip. Leaflets follow, a little behind the rib in the wind.
    function crowns() {
        if (leaves) return;
        const cols = 16, w = CW * cols, h = CH * 2 * count / cols;
        const pixels = new ImageData(w, h), data = new Uint32Array(pixels.data.buffer);
        const rgb = new Uint8ClampedArray(4), word = new Uint32Array(rgb.buffer);
        const color = c => { rgb.set(hex(c)); rgb[3] = 255; return word[0]; };
        const p = ['#192842', '#13505a', '#116760', '#1a8567', '#39a575', '#80c966', '#dbdf78', '#fff099'].map(color);
        const line = (x, y, u, v, c) => {
            const n = Math.max(Math.abs(u - x), Math.abs(v - y), 1);
            for (let i = 0; i <= n; i++) data[round(y + (v - y) * i / n) * w + round(x + (u - x) * i / n)] = p[c];
        };
        for (let k = 0; k < 2 * count; k++) {
            const time = k * 2 * PI / count, cx = (k % cols) * CW + 48, cy = floor(k / cols) * CH + 30;
            const R = rng(k < count ? 'east-bank' : 'west-bank');
            function branch(dx, dy, lift, tone) {
                const s = Math.sign(dx), n = round(Math.hypot(dx, dy) * .49);
                dx += 4 * R() - 2; dy += 6 * R() - 3;
                const delay = R() * .7 - dx * .014;
                let lastX, lastY;
                for (let j = n; j >= 0; j--) {
                    const t = j / n, arch = 4 * t * (1 - t);
                    const q = time + delay - t * 1.15;
                    const drift = 1.65 + sin(q) * 2.8 + sin(q * 2) * 1.1;
                    const x = cx + round(dx * t + t * t * drift * (1 - .4 * s));
                    const y = cy + round(dy * t - arch * lift - t * t * s * (2.35 * sin(q + .67) + 1.35 * cos(3 * q)));
                    const blade = round(1 + arch * (R() * 4 + 3 + cos(2 * q + .6)));
                    const end = x + round(blade * s * .57 + arch * (1 + sin(2 * q - .9)));
                    if (j < n) {
                        line(x, y + 1, lastX, lastY + 1, tone - 1);
                        line(x, y - 1, lastX, lastY - 1, tone + 2);
                    }
                    line(x, y, end, y + blade, 0);
                    line(x, y - 1, end, y + blade - 1, tone - 1);
                    line(x, y - 1, end - s, y + blade - 2, tone);
                    line(x, y - 1, x + s * 2, y, tone + 1);
                    if (j % 3) line(x - 1, y - 2, x + 1, y - 2, tone + 2);
                    lastX = x; lastY = y;
                }
            }
            for (const [u,v,hue,height] of [[20,-16,2,6],[35,15,2,17],[18,28,2,12],
                    [36,-1,3,12],[11,-19,4,3],[29,21,3,15],[11,24,3,7],[26,-5,4,8]]) {
                for (const d of [-1, 1]) branch(d * u, v, height, hue);
            }
        }
        const dark = color('#251d43');
        for (let i = w; i < data.length - w; i++) {
            if (!data[i] && (data[i-1] === p[0] || data[i+1] === p[0] ||
                data[i-w] && data[i-w] !== dark || data[i+w] && data[i+w] !== dark)) data[i] = dark;
        }
        leaves = mk(w, h)[0];
        leaves.getContext('2d').putImageData(pixels, 0, 0);
        for (let i = 0; i < data.length; i++) if (data[i]) data[i] = dark;
        shade = mk(w, h)[0];
        shade.getContext('2d').putImageData(pixels, 0, 0);
    }

    function tree(e) {
        const marked = e.id === 'fl_palm', fruit = marked || /^c1f_/.test(e.id);
        const R = rng('dates' + e.x + '-' + e.y);
        const lean = marked ? 0 : round(R() * 15 - 7), height = marked ? 55 : 69 - floor(12 * R());
        const [trunk, g] = mk(96, marked ? 102 : 96), a = pa(g);
        for (let j = 0; j < height; j++) {
            const x = 48 + round(lean * (j / height) ** 2), y = 93 - j;
            const r = j < 6 || j > height - 12 ? 5 : 3 + (j % 5 === 0 ? 1 : 0);
            a.hl(x - r, y, 2 * r + 1, '#75414a').hl(x - r, y, r + 1, '#b76942');
            if (j % 5 === 0) a.hl(x - r, y, r, gold).hl(x, y, r, '#a55134');
            else if (j % 5 === 1) a.hl(x - r + 2, y, r, '#8e4037');
            else a.hl(x - r, y, 2, '#e89a53').px(x + 1, y, '#9f5539');
        }
        const x = 48 + lean, y = 95 - height;
        a.ell(x, y + 4, 7, 6, '#813443');
        outline(trunk, ink);
        // Retain the red sash, stones and watering can at Miriam's tree.
        if (marked) g.drawImage(e.spr.c, 0, 65, 96, 27, 0, 75, 96, 27);
        const [dates, ctx] = mk(34, 20), d = pa(ctx);
        if (fruit) {
            for (const dx of [9, 25, 17]) {
                const dy = dx === 17 ? 10 : 6;
                d.line(17, 0, dx, dy, '#9b553b').ell(dx, dy + 2, 4, 5, '#882237');
                for (let j = 0; j < 4; j++) for (let i = j % 2; i < 4; i++) {
                    const u = dx - 4 + i * 2 - j % 2, v = dy - 2 + j * 2;
                    d.r(u, v, 2, 2, i < 2 ? '#ee7236' : '#c44c32').px(u, v, i < 2 ? '#ffdd70' : '#ffa23c');
                }
            }
            outline(dates, ink);
        } else {
            d.ell(14, 3, 2, 2, '#a95733').ell(19, 5, 3, 2, '#e0812b').hl(17, 4, 3, gold);
        }
        e.spr.noShadow = true;
        return {e, kind:'tree', trunk, dates, lean, height, offset: floor(2 * R()) * count, delay: R() * .8};
    }

    function frame(p, t) {
        const q = phase(p.e.x, p.e.y, t) + p.delay, wind=windAt(p.e.x,p.e.y-p.height);
        // Draw the exact same gust pose into the shadow and the tree.
        const bend=wind*(4+1.7*sin(q*4.2));
        return p.offset + (floor(8 * q + sin(.77*q) + 2 * sin(.51*q)+bend) & (count - 1));
    }
    function crown(g, canvas, k, x, y) {
        g.drawImage(canvas, k % 16 * CW, floor(k / 16) * CH, CW, CH, x - 48, y - 30, CW, CH);
    }

    function ground(g, m, cx, cy, w, h, t) {
        const site = sites.get(m);
        if (!site) return;
        const a = pa(g), light = Game.light().dark;
        if (Game.set.motion===1) t=0;
        GizaAtmosphere.ground(g,m,cx,cy);
        GizaAtmosphere.reflection(g,cx,cy,light);
        const length = .42 + (1 - light) * Math.min(.5, Math.abs(Game.hour - 12) * .08);
        g.save();
        if(site.dune && Game.set.motion!==1){
            const x=site.dune.x+16-cx,y=site.dune.y-4-cy;
            if(x>=-100&&x<w+50&&y>=-24&&y<h+36){
                const q=phase(x+cx,y+cy,t);
                for(let k=0;k<24;k++){
                    const u=(t*(.58+(k%5)*.09)+k*.637)%1, s=sin(PI*u);
                    const dx=round(u*94-12),dy=round(2+(k%9)-s*(11+k%11)+u*8);
                    g.globalAlpha=s*(.34+.43*gust(q));
                    a.hl(x+dx,y+dy,k%5?1+k%3:7,ivory);
                }
            }
        }
        for (const p of site.trees) {
            const x = round(p.e.x - cx), y = round(p.e.y - cy);
            if (p.e.gone || x < -145 || y < -90 || x > w + 60 || y > h + 20) continue;
            const u = x + round(p.lean + length * p.height), v = y + round(length * p.height * .48);
            if(p.e.id==='fl_palm'){
                g.globalAlpha=1;
                a.ell(x,y+2,22,6,'#c88c58').ell(x,y,18,6,'#986042').ell(x-3,y,12,4,'#744744');
                a.hl(x+9,y+4,5,'#f6bf75').hl(x-16,y+2,4,'#dba86b').hl(x-13,y+3,3,'#ffe3a0');
                for(const j of [-17,-13,9]){
                    a.line(x+j,y,x+j-3,y-6,'#689447').vl(x+j+1,y-7,6,'#527940');
                    a.px(x+j-3,y-6,'#d8e765').line(x+j,y,x+j+4,y-4,'#9eba54');
                }
            }
            g.globalAlpha = .31;
            a.ell(x, y, 9, 3, '#2d2043');
            g.globalAlpha = .23;
            a.poly([[x-4,y-1],[x+4,y-1],[u+3,v],[u-3,v]], '#2d2043');
            g.save();
            g.translate(u, v); g.transform(.89, 0, -length, -length * .53, 0, 0);
            crown(g, shade, frame(p, t), 0, 0);
            g.restore();
        }
        g.restore();
    }

    // Small canvas streamers hung from the poles and the front of the fly.
    // The top of each strip stays nailed down as the wind turns the hem.
    function ribbon(a, x, y, w, h, q, blue, wind) {
        const face = blue ? '#178788' : '#e44c38', dim = blue ? '#184456' : '#81263e';
        const strength = 2 + 5 * gust(q) + wind*10;
        for (let j = 0; j < h; j++) {
            const s = j/h, wave = 4.3*q - s * 3;
            const u = x + round(strength * s*s * (1 + .46 * sin(wave)) + sin(wave) * s);
            const n = w - (s > .8 ? floor((s - .8) * 5 * w) : 0);
            const l = u - (n >> 1);
            a.hl(l - 1, y+j, n+2, ink).hl(l, y+j, n, dim).hl(l, y+j, n-1, face);
            if (s < .81) {
                a.px(l+1, y+j, blue ? '#4cb5b2' : '#f89458');
                if (j === 1 || j === 4 || j === h-6) a.hl(l, y+j, n, gold);
                if (Math.abs(j - (h>>1)) <= 3) {
                    const d = 3 - Math.abs(j - (h>>1));
                    a.hl(u-d, y+j, d*2+1, j === (h>>1) ? ivory : gold);
                    if (d > 1) a.px(u, y+j, dim);
                }
            }
        }
    }

    // The national colours on the Ministry building and the site gate,
    // turquoise pennants on the bell tent and shrine.
    function flag(a, x, y, q, national) {
        const n = national ? 26 : 21, size = national ? 12 : 9;
        for (let i = 0; i < n; i++) {
            const d = i / n, f = i * .31 - q * 4.9;
            const v = y + round(2.5 * sin(f) * Math.sqrt(d) + d * (1.5 - 2 * gust(q)));
            const r = national ? size : Math.max(1, round((1-d)*size));
            const top = v + ((size-r)>>1), bright = cos(f) > -.35;
            a.vl(x+i, top-1, r+2, ink);
            if (national) {
                a.vl(x+i, top, 4, bright ? '#f25143' : '#ba323c')
                 .vl(x+i, top+4, 4, bright ? '#fff4d5' : '#cfbba7')
                 .vl(x+i, top+8, 4, bright ? '#303044' : '#191629');
                if (i>=10 && i<=14) a.vl(x+i, top+5, i===12?3:2, '#ce8738');
            } else {
                a.vl(x+i, top, r, bright ? teal : '#136370').px(x+i, top, '#63c4bc');
                if (i<5) a.px(x+i, top+r-1, gold);
            }
        }
    }

    function festoon(a, x, y, w, q, wind) {
        const load=Math.abs(wind), lift=load*(9+3*sin(3.6*q));
        const sag = u => 2 + round((52-lift) * u * (1-u));
        for (let i=1; i<=w; i++) {
            const v = y+sag(i/w);
            a.vl(x+i, v, 2, ink).px(x+i, v, '#ad6940');
        }
        const cloth = [teal, '#f55230', '#eba52d'];
        for (let i=1; i<12; i++) {
            const u = x + round(i*w/12), v = y+sag(i/12);
            if (i%2) {
                const d = q - i * .048 * (wind<-.2?-1:1), col = cloth[(i>>1)%3];
                const flutter = sin(d*4.3)+load*.5*sin(d*8.2);
                const tip = u + round((2+5*gust(d))*(1-load)+flutter*3+wind*12);
                const end = v + round(13 - gust(d)*3 + cos(d*4)-5*load);
                a.poly([[u-5,v+1],[u+5,v+1],[tip,end]], ink)
                    .poly([[u-4,v+1],[u+4,v+1],[tip,end-2]], col)
                    .line(u-4,v+2,tip,end-2,flutter > .1 ? gold : '#87384a')
                    .hl(u-3,v+2,6,ivory).px(u,v+5,ivory);
            } else {
                const n = i===6?3:2, h = i===6?10:6;
                const sx = u+round(sin(q*3.5-i*.4)*1.1+wind*3);
                a.line(u,v,sx,v+4,ink).r(sx-n-1,v+3,n*2+3,h+2,ink)
                 .r(sx-n,v+4,n*2+1,h,'#ff8e22').r(sx-n+1,v+4,n*2-1,h-1,'#ffdc64')
                 .vl(sx,v+4,h-2,'#fffce0').hl(sx-n,v+3,2*n+1,gold);
                if (n===3) a.hl(sx-4,v+4+h,9,'#b9632c').hl(sx-2,v+4+h,4,gold).px(sx,v+5+h,ivory);
            }
        }
    }

    function roof(a, x, y, q, w, mess, wind) {
        // Ropes restrain the canvas. Only the bottom corner and the fringe
        // are free to move. Kept clear of the entrances and nameplates.
        for (const s of [-1, 1]) {
            const u = x + s * ((w >> 1) - 7);
            const d = q - s * .23;
            const peg = y - 42;
            const bow = round(1 + 6 * gust(d) + sin(3.1*d) + 6*wind);
            const tip = u + bow;
            a.poly([[u-4,peg],[u+4,peg],[tip+3,peg+29],[tip-3,peg+30]],'#853f3b')
             .poly([[u-4,peg],[u,peg],[tip+2,peg+26],[tip-3,peg+28]],'#ffbe6e')
             .line(u-1,peg,tip-2,peg+24,'#fff2aa');
            ribbon(a, u, peg+4, 8, 23, d, !mess,wind);
            a.r(u-5,peg+2,11,3,ink).hl(u-5,peg+2,11,gold);
            const l = x + (mess ? 25 : 29) * s;
            const hem = y - (mess ? 28 : 25);
            for (let i=0; i<3; i++) {
                const xx = l + i*s;
                const f = sin(3.6*d + .7*i);
                const tx = xx + round(1 + 2*f + gust(q)*2 + 6*wind), ty = hem + 6 + round(1-f-2*Math.abs(wind));
                a.line(xx,hem,tx,ty,'#7f2d39').px(tx,ty,gold);
            }
        }
        if (!mess) curtains(a,x,y,q,wind);
    }

    function curtains(a, x, y, q, wind) {
        for (const s of [-1,1]) {
            const f = x + 14*s;
            const drag = wind*(6+2*sin(5*q+s*.25));
            const z = round(2.8 * sin(3*q-s*.4) + 4 * gust(q)*(1-Math.abs(wind))+drag);
            const b = y - 3 - Math.abs(z >> 1);
            a.poly([[f-2,y-13],[f+2,y-13],[f+6+z,b],[f-5+z,b]], '#853049')
             .poly([[f,y-13],[f+1,y-13],[f+4+z,b-1],[f-3+z,b-1]], '#e5583d')
             .line(f-1,y-12,f-2+z,b-2,'#f78950').hl(f-5+z,b-1,11,gold)
             .hl(f-2,y-13,4,ivory);
        }
    }

    // Remove the painted flag from the background once so the live one
    // can lift higher and fall lower than the original.
    function barePole(sp, x, y, w, h) {
        const [c,g] = mk(sp.c.width, sp.c.height);
        g.drawImage(sp.c, 0, 0);
        g.clearRect(x - sp.ox, y - sp.oy, w, h);
        return c;
    }

    // The original collision strips are sorted panel by panel on the east
    // return. Keep those sprites separate. On the long runs, alternate taut
    // and sagging wire between galvanised supports, with weathered red tape.
    function boundary(e) {
        const horizontal=e.d===4, span=horizontal?e.w:e.d;
        const [c,g]=mk(horizontal?span+16:16,horizontal?40:span+28);
        const A=pa(g),R=rng('quarry wire '+e.x+' '+e.y),n=m=>floor(R()*m);
        const dark='#392e3d',steel='#58616b',glint='#b7c4b8',oxide='#a35e44';
        function support(x,y) {
            A.ell(x+2,y+1,6,2,'#64333955');
            A.r(x-2,y-26,5,26,dark).r(x-1,y-25,3,24,steel).vl(x-1,y-25,23,glint);
            A.r(x-3,y-27,7,3,dark).hl(x-2,y-27,5,'#ffe2ac').hl(x-2,y-26,5,oxide);
            for(const h of [7,22])A.hl(x-2,y-h,6,dark).hl(x-2,y-h-1,4,'#bd906a').px(x-2,y-h-1,ivory);
            A.r(x-3,y-3,7,4,dark).r(x-2,y-3,4,3,'#92756b').hl(x-2,y-3,4,'#e9c38f');
        }
        if(horizontal){
            const segments=Math.ceil(span/60);
            for(let i=0;i<segments;i++){
                const x=8+round(i*span/segments),right=8+round((i+1)*span/segments);
                const w=right-x,sag=n(4);
                A.poly([[x,30],[right,30],[right+7,34],[x+7,34]],'#5a323b44');
                A.line(x+1,30,x+7,34,'#653a3866');
                for(let a=0;a<w;a++){
                    const droop=round(sin(a/w*PI)*sag),u=x+a;
                    A.vl(u,10+droop,16,'#563d4833');
                    for(let b=10+droop;b<26;b++){
                        if((u+b)%8===0)A.px(u,b,'#665661');
                        if((u-b)%8===0)A.px(u,b,'#76717b');
                    }
                    A.px(u,8+droop,'#fff0be').px(u,9+droop,steel).px(u,10+droop,dark);
                    A.px(u,26,steel).px(u,27,dark);
                }
                if(n(4)===0)A.line(x,26,right,10,dark).line(x,25,right,9,'#ba8966');
                if(i%4===1){
                    const u=x+round(w*.54);
                    A.r(u-7,10,15,13,dark).r(u-6,11,13,11,'#c14832').r(u-5,12,11,9,'#ffcc72');
                    A.poly([[u,12],[u-5,21],[u+5,21]],'#8b352b').vl(u,15,3,ivory).px(u,19,ivory);
                }else if(n(2)){
                    const u=x+7+n(w-14);
                    A.vl(u,8+sag,7,'#932d35').r(u+1,8+sag,2,5,'#f26745');
                    A.hl(u+1,8+sag,3,'#ffc96d').px(u+1,14+sag,oxide);
                }
                support(x,30);
            }
            support(span+8,30);
        }else{
            A.r(9,25,6,span,'#653a3944').r(3,1,7,span+21,'#58495750');
            for(let y=0;y<span+21;y++)for(let x=4;x<=9;x++){
                if((x+y)%7===0||(x-y)%7===0)A.px(x,y,steel);
            }
            A.vl(3,0,span,glint).vl(4,0,span,dark).vl(10,24,span,dark);
            support(7,27);
            if(n(3)===1)A.r(4,9,6,3,'#a63d30').hl(4,9,5,'#f69754');
        }
        return {...e.spr,c,ox:horizontal?-8:-5,oy:horizontal?-26:-24};
    }

    // Small, walkable details use the original anchors and pickup state.
    // Each of Hana's eight fragments carries a different piece of the same
    // ochre border and black brushwork, never a whole bird on one shard.
    function fragment(e) {
        const k=+e.id.slice(-1),[c,g]=mk(22,21),A=pa(g);
        const p=[[2,9],[5+k%3,3],[12,2+k%2],[19,4+k%4],[18-k%3,12],[11,17],[6,14]];
        A.poly(p.map(([x,y])=>[x,y+2]),'#783035').poly(p,'#e79457');
        A.poly([[3,9],[7,4],[14,3],[17,6],[14,11],[9,14]],'#f5b66d');
        A.line(4,8,10,5,'#9d332d').line(10,5,17,6,'#9d332d');
        A.line(4,9,10,6,'#c24328').hl(11,6,6,'#c24328');
        A.line(5,5,11,2+k%2,'#ffe29b');
        const pattern=[
            [[6,10],[10,9],[12,11],[12,15]], [[7,11],[12,9],[16,9]], [[9,8],[10,12],[8,14]],
            [[7,12],[12,12],[15,8]], [[8,10],[13,10],[15,12]], [[6,12],[10,10],[15,10]],
            [[8,9],[12,12],[10,15]], [[7,13],[12,10],[15,9]]
        ][k];
        for(let j=1;j<pattern.length;j++)A.line(...pattern[j-1],...pattern[j],ink);
        return {...e.spr,c:outline(c,'#4c2831'),ox:5,oy:12};
    }

    function driftwood(e) {
        const [c,g]=mk(50,20),A=pa(g);
        A.poly([[2,14],[13,9],[21,10],[34,6],[46,6],[39,10],[23,14],[11,14],[4,17]],'#75413c');
        A.poly([[3,14],[12,9],[20,10],[31,7],[38,3],[35,7],[47,6],[31,10],[19,12],[10,12]],'#c07b48');
        A.line(11,10,5,5,'#794537').line(18,10,24,3,'#99543e').line(19,11,25,3,'#f6c17a');
        A.line(7,12,14,10,'#ffe1a2').line(23,10,33,7,'#ffd584').hl(36,6,9,'#f9c889');
        A.hl(12,11,4,'#78453b').line(26,12,31,15,'#875146');
        return {...e.spr,c:outline(c,'#603938'),ox:-13,oy:6};
    }

    function bones(e) {
        const [c,g]=mk(64,32),A=pa(g);
        const pale='#fff5d0', bone='#ddbe8d',shade='#936448';
        // Skull with a long nasal bridge, a curved neck, then a row of
        // vertebrae. Thin rims of shade keep light bones readable in sand.
        A.ell(13,20,10,3,'#d4965e').ell(37,17,18,5,'#cd905b');
        for(let k=0;k<11;k++){
            const x=14+k*3,y=17-round(10*sin(k*.21));
            A.ell(x,y,2,2,shade).r(x-1,y-2,3,3,bone).hl(x-1,y-2,3,pale);
        }
        A.poly([[2,19],[8,15],[10,12],[17,13],[17,19],[12,20],[5,22],[2,21]],shade);
        A.poly([[2,19],[10,13],[15,13],[16,18],[10,18],[4,21]],pale);
        A.ell(12,15,2,1,'#6d4540').px(5,19,shade).hl(8,19,5,bone);
        for(let k=0;k<6;k++){
            const x=25+3*k,y=8+(k<2?1:0),h=10+round(2*sin(k*.74));
            A.line(x,y,x-2,y+5,shade).line(x-2,y+5,x+1,y+h,shade);
            A.line(x+1,y,x-1,y+5,pale).line(x-1,y+5,x+2,y+h,pale);
            A.hl(x+1,y+h,2,bone).hl(x,y-1,2,pale);
        }
        A.ell(47,9,6,5,shade).ell(47,8,5,4,bone).ell(47,7,4,3,pale).ell(47,8,2,2,'#a47654');
        for(const [x,y,u,v] of [[49,12,55,18],[55,18,46,25],[27,20,19,24],[19,24,32,26],[50,11,59,14]]){
            A.line(x,y+1,u,v+1,shade).line(x,y,u,v,pale).r(u-1,v-1,3,3,bone).hl(u-1,v-1,3,pale);
        }
        return {...e.spr,c,ox:0,oy:1};
    }

    function stones(e){
        const [c,g]=mk(48,32),A=pa(g),k=+e.id.slice(-1);
        const canyon='#73433d';
        function facet(x,y,w,h){
            const r=x+w,t=y-h,s=x+round(.38*w);
            A.poly([[x,y-3],[x+2,t+4],[s,t],[r-4,t+1],[r,t+7],[r-2,y],[s,y+1]],canyon);
            A.poly([[x+1,y-3],[x+2,t+4],[s,t],[r-6,t+3],[r-4,y-2],[s,y-1]],'#c1875c');
            A.poly([[x+1,y-4],[x+2,t+4],[s,t],[r-6,t+4],[s+2,t+7]],'#e3b17a');
            A.poly([[x+2,t+5],[s,t],[r-4,t+1],[r-6,t+4],[s,t+6]],'#ffdd9f');
            A.line(s,t+6,s+2,y-3,'#a56446').hl(x+3,y-4,w*.46,'#f2b16f');
        }
        A.poly([[5,22],[43,22],[41,28],[31,30],[12,29]],'#875042');
        facet(3,25,23,15+k*2);facet(21,26,23,21-k*2);facet(14+k*2,28,16,10);
        A.hl(4,27,6,'#a56c50').hl(5,26,4,ivory).hl(37,28,4,'#80443a');
        return {...e.spr,c:outline(c,canyon),ox:e.w/2-24,oy:2};
    }

    // A long-abandoned split. Retain the original six wedge holes and
    // worked face, add mineral bands, a sheared corner and discarded chips.
    function quarryStone(e){
        const sp=e.spr,[c,g]=mk(sp.c.width,sp.c.height),A=pa(g);
        g.drawImage(sp.c,0,0);
        A.poly([[9,18],[17,10],[24,8],[35,9],[26,14],[14,17]],'#fff1cb');
        A.poly([[40,7],[56,9],[64,14],[50,12],[33,18]],'#d1b387');
        A.poly([[50,14],[66,15],[61,21],[36,24],[43,21]],'#b78a62');
        A.line(13,22,28,24,'#fff3ca').line(43,22,58,21,'#ffdb9d');
        A.poly([[64,23],[68,17],[72,24],[70,42],[65,47],[64,38]],'#966049');
        A.line(65,39,70,34,'#6b423b').line(67,40,70,37,'#e0a26a');
        A.poly([[58,35],[64,28],[63,46],[55,48],[59,43]],'#a67d58');
        A.line(13,38,17,46,'#96674c').line(17,46,31,48,'#996447');
        A.line(39,33,36,40,'#6f473d').line(36,40,40,50,'#67433c');
        A.line(37,40,45,37,'#9c7655').line(40,34,38,39,'#ffe9b0');
        for(let x=19;x<61;x+=7){
            A.hl(x-1,28,4,'#513438').vl(x-1,29,4,'#653e39').hl(x,34,4,'#ffe8b2');
        }
        A.poly([[48,52],[52,46],[58,48],[60,53],[52,55]],'#875240');
        A.poly([[49,51],[52,46],[58,48],[52,51]],'#f6d6a0');
        A.hl(24,50,11,'#ae724b').hl(12,52,4,'#ffedb5');
        return {...sp,c};
    }

    function prepare(m) {
        if (sites.has(m)) return;
        crowns();
        const site = { trees:[], lamps:[], smoke:[] };
        sites.set(m, site);
        for (const e of m.ents) {
            const {id,spr:sp,x,y} = e;
            if(id==='fl_sand_east')site.dune=e;
            if (!sp) continue;
            if(/^ow_sherd[0-7]$/.test(id))e.spr=fragment(e);
            else if(/^d_rockpile[1-3]$/.test(id))e.spr=stones(e);
            else if(id==='fl_boulder')e.spr=quarryStone(e);
            else if(id==='ow_bones')e.spr=bones(e);
            else if(id==='d_driftwood')e.spr=driftwood(e);
            if(!id && sp.thin && (e.d===4 || e.w===4)){
                e.spr=boundary(e);
                continue;
            }
            let info;
            if ((sp.c.width===96 && sp.c.height===96 && sp.oy===-95) || id==='fl_palm') {
                info = tree(e); site.trees.push(info);
            } else if (e.gizaDecor && sp.c.height===35 && sp.ox===0 && sp.noShadow) {
                info = {kind:'festoon'};
            } else if (e.gizaDecor && sp.c.width===86 && sp.c.height===47) {
                info = {kind:'sign'};
            } else if (id==='tent_bldg' || id==='c1m_mess') {
                info = {kind:'roof'};
                if (id==='c1m_mess') for (const s of [-1,1])
                    site.smoke.push([x+e.w/2+52*s,y+e.d-24,17]);
            } else if (id==='c1m_hanatent') {
                info = {kind:'bell', cloth:barePole(sp,e.w/2+1,-7,22,12)};
            } else if (id==='fl_ministry_post') {
                info = {kind:'ministry', cloth:barePole(sp,10,-75,27,22)};
            } else if (id==='c1p_maqam') {
                info = {kind:'shrine', cloth:barePole(sp,e.w/2+1,e.d-101,20,15)};
            } else if (id==='rest_brazier') {
                site.smoke.push([x+15,y-1,64]);
            } else if (id==='d_cooking') {
                site.smoke.push([x+20,y-6,32]);
            } else if (id==='ow_tea') {
                site.smoke.push([x+22,y+20,20]);
            }
            if (e.light && (e.gizaDecor || /^d_lantern/.test(id))) {
                site.lamps.push([x + e.w/2 + e.light.x, y+e.d+e.light.y]);
                if (e.gizaDecor && sp.c.width===36 && sp.c.height===60) info = {kind:'gate'};
            }
            if (info) props.set(e, info);
        }
    }

    // Reveal the person behind a foreground palm or roof. Fade with
    // distance to the painted edge. The collision shape never changes.
    function occlusion(e,p) {
        const player=Game.player,s=e.spr;
        if (e.sortY<=player.y || s.flat || s.thin || s.c.height<40 || s.c.width<26) return 0;
        const x=player.x-e.x, y=player.y-e.y;
        let depth;
        if (p?.kind==='tree') {
            const crown=1-Math.hypot((x-p.lean)/41,(y+p.height-13)/39);
            const trunk=1-Math.abs(x-p.lean*.5)/16;
            depth=Math.max(crown*30, y>=-p.height+10?trunk*14:0);
        } else {
            depth=Math.min(x-s.ox+7,s.ox+s.c.width+7-x,y-s.oy+5,s.oy+s.c.height-y+26);
        }
        return Math.min(1,Math.max(0,depth/13));
    }
    function paintProp(g,e,cx,cy,t,p) {
        if (p) drawProp(g,e,cx,cy,Game.set.motion===1?0:t,p);
        else {
            const s=e.spr,c=s.frames?s.frames[floor(t*s.fps)%s.frames.length]:s.c;
            g.drawImage(c,round(e.x-cx+s.ox),round(e.y-cy+s.oy));
        }
    }
    function sprite(g,e,cx,cy,t) {
        const p=props.get(e),fade=occlusion(e,p);
        if (!p && fade<=0) return false;
        // Only the area over the player fades. A narrow gap through the
        // leaves should never make the rest of the tree blink in and out.
        const sp=e.spr;
        if (!fade || sp.c.width>300 || sp.c.height>168) {
            if (!p) return false;
            paintProp(g,e,cx,cy,t,p);
            return true;
        }
        if (!foreground) {
            foreground=mk(336,224);
            const [c,z]=mk(96,96);
            const halo=z.createRadialGradient(48,48,0,48,48,48);
            halo.addColorStop(0,'#000000e0');halo.addColorStop(.35,'#000000ca');
            halo.addColorStop(1,'#00000000');z.fillStyle=halo;z.fillRect(0,0,96,96);
            reveal=c;
        }
        const [layer,z]=foreground,u=round(e.x+sp.ox)-18,v=round(e.y+sp.oy)-32;
        const w=sp.c.width+36,h=sp.c.height+56;
        z.clearRect(0,0,w,h);
        paintProp(z,e,u,v,t,p);
        z.save();z.globalCompositeOperation='destination-out';z.globalAlpha=fade;
        z.drawImage(reveal,round(Game.player.x-u)-48,round(Game.player.y-v)-63);
        z.restore();g.drawImage(layer,0,0,w,h,u-cx,v-cy,w,h);
        return true;
    }
    function drawProp(g,e,cx,cy,t,p) {
        const a = pa(g), x = round(e.x-cx), y = round(e.y-cy);
        const wind=windAt(e.x+e.w*.5,e.y);
        const q = phase(e.x,e.y,t)+wind*1.2, sp = e.spr;
        if (p.kind==='tree') {
            g.drawImage(p.trunk, x-48, y-95);
            const u = x+p.lean, v = y-p.height;
            crown(g, leaves, frame(p,t), u,v);
            g.drawImage(p.dates,u-17+round(sin(q*1.9)*.75),v+1);
            if (e.id==='fl_palm') {
                const dx = x+10+round(4*gust(q)), dy = y-11+round(2*sin(q*4));
                a.line(x+3,y-17,dx,dy,'#b42031').line(x+3,y-18,dx,dy-1,'#ed4c37').px(dx,dy,gold);
            }
        } else if (p.kind==='festoon') {
            festoon(a,x,y+sp.oy,sp.c.width-2,q,wind);
        } else {
            const c = sp.frames ? sp.frames[floor(t * sp.fps) % sp.frames.length] : sp.c;
            g.drawImage(p.cloth || c,x+sp.ox,y+sp.oy);
            if (p.kind==='sign') {
                a.r(x+30,y-65,3,28,ink).vl(x+31,y-63,25,'#dc9252')
                 .ell(x+31,y-65,2,2,ink).px(x+31,y-66,ivory);
                flag(a,x+33,y-62,q,true);
            } else if (p.kind==='gate') {
                ribbon(a,x,y-31,8,22,q,true,wind);
                a.r(x-5,y-33,11,3,ink).hl(x-5,y-33,11,gold);
            } else if (p.kind==='roof') {
                roof(a,x+e.w/2,y+e.d-1,q,e.w,e.id==='c1m_mess',wind);
            } else if (p.kind==='bell') {
                flag(a,x+e.w/2+1,y-5,q,false);
                curtains(a,x+e.w/2,y+92,q,wind);
            } else if (p.kind==='ministry') {
                flag(a,x+10,y-71,q,true);
            } else if (p.kind==='shrine') {
                flag(a,x+e.w/2+1,y+e.d-97,q,false);
            }
        }
    }

    function column(a, x, y, h, t, q, wind) {
        // Braid small rolls of smoke. Their centres travel with the wind,
        // widening and cooling as they leave the coals. Tea throws fine steam.
        const fire = h > 40, drag = fire ? 32 : 8, force=Math.abs(wind);
        const n = fire ? 22 : 8;
        for (let i=0; i<n; i++) {
            const r = (t * (fire ? .41 : .78) + i / n) % 1;
            const swing = sin(r*8 + q*2.1) * 5 + sin(r*18-q*2.7)*2;
            const dx = r*r*drag*(.65+gust(q-r))*(1-force)+wind*h*r*1.45+swing*(r+.18);
            const u = x + round(dx), v = y - round(h * r*(1-.68*force*r));
            const rx = fire ? 2 + floor(r*9) : 1 + floor(r*2);
            a.g.globalAlpha = (.5 - .5 * cos(2*PI*r)) * (fire ? .11 : .35)*(1-force*r*.68);
            a.ell(u,v,rx,round(rx*.65),fire && r>.35 ? '#b2a5ac' : '#fff3d6');
            if (fire) {
                a.g.globalAlpha *= .85;
                a.ell(u-round(rx*.6),v-2,round(rx*.48),round(rx*.35),'#fff3e5');
                a.ell(u+round(rx*.7),v+1,round(rx*.6),round(rx*.42),'#73576b');
            }
        }
    }

    function sand(a, m, cx, cy, w, h, t) {
        // World-anchored bands of sand. Skip water, ruins and hard ground.
        const u = t * 87;
        for (let i = floor((cx-u-120)/320); i<=(cx+w-u+36)/320; i++) {
            for (let j = floor((cy-115)/100); j<=(cy+h+20)/100; j++) {
                const seed = hash2(i+43,j+9);
                const x = round(i*320 + u + seed*225), y = round(j*100 + hash2(j,i)*80 + sin(t+seed)*8);
                if (x<cx-105 || x>cx+w+58 || y<cy-30 || y>cy+h+30) continue;
                // The storm front carries its own field of directional grains.
                const q=phase(x,y,t), power=gust(q)*Math.max(0,1-GizaWeather.at(x,y)*2);
                if (power<.18) continue;
                const type = m.camp.get(floor(x/TILE),floor(y/TILE));
                if (type!==T.SAND && type!==T.PATH && type!==T.GRAVEL && type!==T.YARD) continue;
                for (let k=0; k<6; k++) {
                    const dx = round(50 * hash2(k+9,j) - 25 + sin(2*q+k)*12);
                    const dy = round(16 * hash2(i,k+8) + cos(3*q+k)*4);
                    const left = x-cx+dx, top = y-cy+dy;
                    a.g.globalAlpha = .27 * power * (.7 + .3 * sin(3*q+k));
                    a.hl(left,top,4+k*2,ivory).hl(left+21,top,2,ivory);
                    a.g.globalAlpha *= .45;
                    a.hl(left-6,top+1,20+k*3,'#deb073');
                    a.hl(left-10,top,6+k*3,ivory).hl(left-13,top+2,28+k*4,ivory);
                }
            }
        }
    }

    function air(g, m, cx, cy, w, h, t) {
        if (Game.set.motion===1) return;
        const site = sites.get(m);
        if (!site) return;
        const a = pa(g);
        g.save();
        sand(a,m,cx,cy,w,h,t);
        for (const [x,y,n] of site.smoke) {
            if (x+106<cx || x-106>cx+w || y+10<cy || y-n>cy+h) continue;
            column(a,x-cx,y-cy,n,t,phase(x,y,t),windAt(x,y));
        }
        if (Game.hour>=18 || Game.hour<6) for (const [x,y] of site.lamps) {
            if (x+25<cx || x-25>cx+w || y+18<cy || y-18>cy+h) continue;
            const q = t * 2.8 + x - y, span = Math.abs(sin(3.9*q))>.59 ? 1 : 0;
            const u = round(x-cx + sin(q)*14 + sin(q*2.4)*4);
            const v = round(y-cy - 6 + cos(q*1.85)*9 + sin(q*4)*2);
            g.globalAlpha = .9*Math.max(0,1-2*GizaWeather.at(x,y));
            a.px(u-span,v,ivory).px(u+span,v,ivory).px(u,v+1,'#c88b54');
        }
        g.restore();
    }
    return { prepare, ground, sprite, air };
})();
