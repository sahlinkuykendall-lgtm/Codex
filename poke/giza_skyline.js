// The eastward view from the survey gate, before Abdallah speaks.
// All coordinates are canvas pixels. Only the night sky, camp and distant city are
// painted into the cache. The little pin lights, flag and embers move independently.
const GizaSkyline = (() => {
    let plate;
    const ink = '#10142c', sand = '#edac6c', lamp = '#fff6bf';
    const round = Math.round;

    function glow(g, x, y, radius, colour, strength, squash = 1) {
        g.save();
        g.translate(x, y); g.scale(1, squash);
        const halo = g.createRadialGradient(0, 0, 0, 0, 0, radius);
        halo.addColorStop(0, colour);
        halo.addColorStop(0.36, colour + '68');
        halo.addColorStop(1, colour + '00');
        g.globalAlpha = strength;
        g.fillStyle = halo;
        g.fillRect(-radius, -radius, radius * 2, radius * 2);
        g.restore();
    }

    function night(A, w, horizon, scale, rand, stars) {
        const g = A.g;
        const colours = [[0, '#0b153b'], [0.24, '#183864'], [0.56, '#44749a'],
            [0.75, '#a38aa0'], [0.90, '#f49a7e'], [1, '#ffca82']];
        for (let y = 0, n = 1; y < horizon; y++) {
            const k = y / horizon;
            while (colours[n][0] < k) n++;
            const [a, ca] = colours[n - 1], [b, cb] = colours[n];
            A.hl(0, y, w, mix(ca, cb, (k - a) / (b - a)));
        }
        A.r(0, horizon, w, g.canvas.height - horizon, '#ffca82');
        glow(g, w / 2, horizon, w * 0.65, '#ffba83', 0.42, 0.24);
        const r = Math.max(5, round(scale * 14));
        // Keep enough sky above the moon for the location plaque.
        const moonX = round(w * .215), moonY = Math.max(36 + r, round(horizon * .317));
        for (let i = 0; i < w * horizon / 217; i++) {
            const x = rand() * w | 0, y = (1 - Math.sqrt(rand())) * horizon * 0.82 | 0;
            if (Math.hypot(x - moonX, y - moonY) < r + 6) continue;
            const t = rand();
            A.px(x, y, t > 0.89 ? '#fff5d5' : t > 0.6 ? '#a6c7dc' : '#6488ad');
            if (t > 0.922) stars.push([x, y, rand() * 6]);
        }
        // Long, torn cloud banks above the city's light pollution.
        for (const [u, v, f] of [[0.03,.34,.118],[.125,.51,.128],[.305,.625,.088],
            [.94,.27,.14],[.795,.45,.127],[.62,.58,.09],[.94,.67,.19],[.03,.715,.295],
            [.25,.87,.24],[.665,.84,.17],[.983,.92,.27]]) {
            const x = round(u*w), y = round(horizon*v), len = round(w*f);
            const swatch = v < .53 ? ['#4d749b','#7195ad'] : ['#bb8fa1','#f6b39c'];
            let x0 = x - len;
            for (let i = 0; i < 10; i++) {
                const width = Math.max(3,round((.15 + rand()*.3)*len));
                if (x0 > x+len) break;
                const depth = round((.5+rand())*(1-Math.abs(x0+width/2-x)/(len+width)) * 5*scale);
                A.r(x0, y-depth, width, depth+1, swatch[0]);
                if (i%3) A.hl(x0, y, width-1, swatch[1]);
                x0 += width - 1;
            }
            A.hl(x - len - 7, y+2, len*.42, swatch[1]);
            A.hl(x + len*.46, y+3, len*.37, swatch[1]);
        }
        glow(g, moonX, moonY, r * 5, '#76c6de', 0.42);
        glow(g, moonX, moonY, r * 2, '#ffefc2', 0.55);
        A.ell(moonX, moonY, r, r, '#fffbd9');
        for (const [x,y,b] of [[-7,-6,3],[-4,-8,3],[-5,-4,3],[-2,-5,2],[5,-7,2],
            [-4,9,2],[-8,7,1],[9,-2,1],[1,2,1],[-9,0,1],[7,5,3],[4,6,2],[5,9,1]]) {
            const rad = round(b * r / 14);
            A.ell(round(moonX + x * r / 14), round(moonY + y * r / 14), rad, rad, '#f7e7b6');
        }
    }

    function city(A, w, hz, scale, rand) {
        for (let i = 0; i < 2; i++) {
            const shade = i ? '#664962' : '#b86f74', y = hz + 5 + 4*i;
            for (let x = 0; x < w;) {
                const width = 3 + (rand()*10|0);
                const top = y - round((5 + rand() ** 3 * 10 + rand()*4)*scale);
                A.r(x,top,width,y-top,shade);
                A.r(x+1,top-2,2,2,shade);
                if (rand() < .2) A.vl(x+3,top-6,7,shade);
                for (let j=top+1;j<y-1;j+=3) for(let k=x+1;k<x+width-1;k+=3) {
                    if (rand()>.56) A.hl(k,j,rand()<.5 ? 1 : 2,rand()>.5 ? '#ffcf7a' : '#ff9c61');
                }
                x+=width;
            }
        }
        // The minarets and domes seen through the haze, with little gold finials.
        for (const pct of [.133,.941]) {
            const x=round(w*pct), b=hz-4;
            A.ell(x,b,7,7,'#563f60'); A.vl(x,b-11,5,'#633c5c');
            A.px(x,b-12,sand); A.r(x-9,b,19,11,'#563f60');
            for (const d of [-13,13]) {
                const t=b-(d<0?21:17);
                A.r(x+d-1,t,3,b+10-t,'#563f60');
                A.hl(x+d-2,t+6,5,'#563f60'); A.hl(x+d-2,t+2,5,'#563f60');
                A.vl(x+d,t-5,5,'#563f60'); A.px(x+d,t-6,lamp);
                A.hl(x+d-1,t+3,3,'#f59857');
            }
            for (let j=-6;j<=6;j+=3) A.vl(x+j,b+1,3,'#ffcc79');
        }
    }

    // One layer per visible course. Individual weathered blocks catch the light
    // from the moon above and the floodlights along the edge of the plateau.
    function pyramid(A, x, y, h, depth, rand) {
        const cap = depth === 1 ? .215 : 0;
        const face = ['#8897b5','#9893ae','#b48998'][depth];
        const shadow = ['#263356','#454065','#7a516b'][depth];
        const mid = ['#4a5887','#686088','#ae767e'][depth];
        const haze = ['#d58965','#d58365','#e88f6c'][depth];
        const edge = ['#d3d8cc','#ccc6ce','#f3b493'][depth];
        let row=0;
        for (let i = 0; i < h;) {
            const th = Math.min(h-i, round(1 + i/h + (rand()>.77 ? .54 : 0)));
            const k = i / h, casing = k < cap;
            const left = x-round((i+th)*1.16), ridge = x+round((i+th)*.30);
            const right = x+round((i+th)*1.04);
            const hot = Math.max(0,(k-.5)*2) ** 2;
            const base = mix(casing ? '#d6c4b7' : face, haze, hot*.9);
            const dark = mix(casing ? mid : shadow, haze, hot*.51);
            A.r(left,y+i,ridge-left,th,base).r(ridge,y+i,right-ridge+1,th,dark);
            if (!casing) {
                // Clusters, not an even brick pattern.
                for (let j=left+1; j<right; j+=2+(rand()*6|0)) {
                    const sun = j < ridge;
                    const size = Math.min(1+round(rand()*4), (sun ? ridge : right) - j);
                    const tone = rand();
                    if (tone > .59) continue;
                    A.r(j,y+i,size, tone<.2 ? th : 1,
                        mix(sun ? base : dark, tone<.24 ? '#fdd5a1' : '#201e42', (sun ? .22 : .095)*rand()));
                }
                if (row%3 === 1) A.hl(left+2,y+i+th-1,(ridge-left)*.47,mix(base,mid,.23));
                if (i>h*.37 && rand()<.54) A.hl(ridge+1,y+i+th-1,rand()*(right-ridge),mix(dark,mid,.17));
                if (i>h*.55 && rand()<.8) A.hl(left,y+i,(ridge-left)*rand()*.6,mix(base,mid,.28));
            }
            A.px(left,y+i,edge);
            if (i>1 && rand()>.23) A.px(ridge-1,y+i,mix(base,edge,.53));
            if (row%3===0) A.px(right,y+i,mix(dark,haze,.55));
            i+=th; row++;
        }
        // Survey floodlights pool at the base.
        for (const d of [-.74, -.25, .16, .76]) {
            const sx=round(x+h*d);
            glow(A.g,sx,y+h,h*.35,'#ff9e59',.48,.85);
            A.hl(sx,y+h-1,2,'#fff6ad');
        }
    }

    function palms(A,x,y,h,seed) {
        const rand = rng(seed);
        const dx = round((rand()-.5)*h*.49), sx=x+dx, sy=y-h;
        A.poly([[x-h*.044,y],[sx-2,sy],[sx+1,sy],[x+h*.046,y]],ink);
        for (let j=7;j<h-2;j+=4) {
            const bx=round(sx-dx*j/h);
            A.hl(bx-2,sy+j,4,'#22213c'); A.px(bx+2,sy+j+1,'#40304a');
        }
        for (let i=0;i<14;i++) {
            const dir = i%2 ? -1 : 1, k = Math.floor(i/2);
            const len=round(h*(.52- Math.abs(k-3)*.115)*(.82+rand()*.34));
            const lift=[.82,.65,.47,.32,.19,.13,.04][k]*h;
            const drop=[.56,.44,.38,.39,.41,.47,.51][k]*h + rand()*h*.04;
            const col = k===0 || k===2 ? '#17213c' : ink;
            let lx=sx,ly=sy;
            for (let j=1;j<=len;j++) {
                const t=j/len, px=sx+dir*j, py=round(sy-lift*t+drop*t*t);
                A.line(lx,ly,px,py,col);
                A.line(lx,ly+1,px,py+1,col);
                if (k<=3 && j%4 !== 0) A.vl(px,py+1,round(h*.042),col);
                if (j%3!==0 || rand()>.43) {
                    const tuft=round(Math.sin(Math.PI*t)*h*.078*(.4+rand()*.9));
                    A.line(px,py,round(px+dir*tuft*.4),py+tuft,col);
                }
                lx=px;ly=py;
            }
        }
        A.ell(sx,sy+1,3,4,ink);
    }

    function tent(A,x,y,size,lit) {
        const p = pts => pts.map(([i,j])=>[x+i*size,y+j*size]);
        const edge=lit?'#fac971':'#bf8177',roof=lit?'#b26357':'#76516a';
        for (const [d,k] of [[-34,-44],[20,31],[39,51]]) {
            A.line(x+d*size,y-13*size,x+k*size,y,ink);
            A.vl(x+k*size,y-3,4,ink);
        }
        A.poly(p([[-32,-17],[42,-17],[42,0],[-32,0]]),lit?'#843b41':'#513448');
        A.poly(p([[-36,-13],[-16,-32],[5,-13],[5,0],[-36,0]]),lit?'#f19649':'#a06154');
        A.poly(p([[-16,-31],[20,-28],[45,-12],[4,-11]]),roof);
        for (let j=3;j<37;j+=8) {
            A.line(x+(-15+j)*size,y+(-31+j*.09)*size,x+(4+j)*size,y-12*size,lit?'#cc7251':'#845971');
        }
        A.line(x-16*size,y-32*size,x+20*size,y-29*size,edge);
        A.line(x-16*size,y-32*size,x-37*size,y-13*size,edge);
        A.line(x-16*size,y-32*size,x+5*size,y-11*size,edge);
        A.line(x+4*size,y-11*size,x+45*size,y-12*size,'#432c46');
        A.poly(p([[-17,-19],[-24,0],[-9,0]]),lit?'#ffdd7f':'#35223c');
        A.poly(p([[-17,-19],[-13,-8],[-8,0],[-12,0]]),'#934446');
        A.line(x-17*size,y-28*size,x-17*size,y,lit?'#9c5237':'#33203e');
        for(const dx of [8,17,26,35]) A.r(x+dx*size,y-8*size,5*size,4*size,lit?'#ef8d43':'#3a2743');
        A.r(x-35*size,y,79*size,1,ink);
        if(lit) glow(A.g,x-16*size,y-6*size,20*size,'#ff9b2c',.56);
    }

    function paint(w,h) {
        const [canvas,g] = mk(w,h), A = pa(g), rand = rng('western-field');
        const stars=[], bulbs=[];
        // Anchoring the camp to the bottom leaves the peaks above the dialogue,
        // including at the game's closest zoom level.
        const scale = Math.max(.1,Math.min(w/427,(h-84)/179,2.3));
        // On narrow screens leave both corners clear for the location name.
        const maxHorizon = round(h-76-68*scale);
        const high = Math.min(round(84*scale), Math.max(12, maxHorizon-30));
        const horizon = Math.max(high + 30, round(h-89-68*scale));
        night(A,w,horizon,scale,rand,stars);
        city(A,w,horizon,scale,rand);
        const peaks = [[.829,.455,-4],[.636,.795,-1],[.416,1,5]];
        for(let n=2;n>=0;n--) {
            const [u,f,offset] = peaks[2-n], height=round(high*f);
            pyramid(A,round(w*u),horizon+offset-height,height,n,rand);
        }
        const z = horizon + round(5*scale);
        // Tiers of the plateau. Maroon dust and hard dark rock on the near side.
        for(let i=0;i<4;i++){
            let top=z;
            const colour=['#664664','#493957','#362e4c','#29233e'][i];
            for(let x=0;x<=w;) {
                const width=1+round(rand()*(5+i*4));
                top= z+round(scale*(i*7+Math.sin((x+73*i)*.04)*2.7+Math.sin(x*.017)*3-2*rand()));
                A.r(x,top,width,h,colour);
                if(i===0 && rand()>.6) A.hl(x,top,1+rand()*3,'#ffb060');
                if(i===2 && rand()>.81) A.hl(x,top,width*.6,'#885960');
                if(i===1 && rand()>.6) A.hl(x,top-2,rand()*width,'#76536a');
                x+=width;
            }
        }
        // A wash catches the last warm light. Its bends lead to the lamps.
        const campY = z+round(59*scale);
        for(let i=0;i<h-z;i++) {
            const k=i/(campY-z), left=round(w*(.51+.044*Math.sin(k*8)) - k*k*23*scale);
            const width=round((3+42*k*k)*scale);
            A.hl(left,z+i,width,i<10?'#8d6265':i<20?'#715064':i<34?'#603e52':'#58394b');
            if (i%4===1) A.hl(left-3,z+i,width*.67,'#865358');
        }
        const posts=[];
        for(const [u,base,up] of [[.064,61,56],[.322,53,39],[.673,49,35],[.949,54,64]]) {
            const x=round(u*w), y=z+round(scale*base);
            const y1 = y - round(scale*up);
            posts.push([x,y1]);
            A.r(x-1,y1-3,2,y-y1+4,ink);
            A.hl(x-2,y1,6,'#4f3347');
        }
        tent(A,round(.375*w),z+round(36*scale),scale*.54,true);
        tent(A,round(.614*w),z+round(34*scale),scale*.49,false);
        tent(A,round(.804*w),z+round(56*scale),scale*1.24,true);
        tent(A,round(.184*w),z+round(61*scale),scale*1.45,false);
        const flagX=round(.294*w), flagY=z-round(13*scale);
        A.vl(flagX,flagY,round(74*scale),ink);
        A.px(flagX,flagY-1,sand);
        for (const n of [0,2]) {
            const [x1,y1]=posts[n],[x2,y2]=posts[n+1];
            for (let x=x1; x<x2; x++) {
                const v=(x-x1)/(x2-x1), y=round(y1+(y2-y1)*v+scale*46*v*(1-v));
                A.px(x,y,ink);
                if ((x-x1)%Math.max(7,round(13*scale))===5) {
                    A.vl(x,y,3,ink);
                    A.r(x-1,y+3,3,2,'#ffb658'); A.px(x,y+3,lamp);
                    glow(g,x,y+4,8,'#ffa136',.52);
                    bulbs.push([x,y+4]);
                }
            }
        }
        // Ropes, gear and workers round the fire.
        const fireX=round(.557*w), fireY=campY-3;
        A.ell(fireX,fireY+1,round(24*scale),round(3*scale),'#c06041');
        glow(g,fireX,fireY-3,31*scale,'#ff762a',.67);
        A.hl(fireX-6,fireY,13,ink);
        for(const [x,y] of [[fireX-14,fireY],[fireX+14,fireY-2],[round(w*.365),campY-11]]) {
            A.ell(x,y-11,2,2,ink);
            A.r(x-2,y-9,5,8,ink); A.r(x-3,y-7,7,3,ink);
            A.vl(x-2,y-2,4,ink); A.vl(x+2,y-2,4,ink);
            A.px(x+(x>fireX?-2:2),y-11,'#ffb660');
        }
        for(const [pct,size,dy] of [[.017,72,0],[.105,47,2],[.456,19,-16],[.646,29,-8],[.935,68,-5],[1,98,5]]) {
            palms(A,round(pct*w),campY+dy,round(size*scale),pct);
        }
        for(let x=0;x<w;x+=4) {
            const y = campY+7-round(Math.pow(Math.abs(x/w-.5)*2,3)*scale*15+rand()*2);
            A.r(x,y,4,h,ink);
            if(rand()>.72) A.hl(x,y-1,5,'#38233c');
        }
        for(let j=0;j<14;j++){
            const x=round(rand()*w), y=campY+5;
            if(Math.abs(x-fireX)<26 || Math.abs(x/w-.38)<.06)continue;
            const size=round(scale*(5+rand()*8));
            A.r(x,y-size,size+3,size+2,ink); A.hl(x,y-size,size+3,'#9c5c50');
            A.line(x+1,y-size+1,x+size,y-1,'#332239');
        }
        // A guard rail seen close to the camera, with Giza's brass hurricane lamp.
        const railY = campY + 11, lx = round(w*.077), lampY = railY - 14;
        A.r(lx-16,lampY-11,6,h,ink);
        A.vl(lx-11,lampY-10,35,'#844443');
        A.r(lx-17,lampY-12,22,3,ink);
        A.line(lx-11,lampY-2,lx-4,lampY-10,ink);
        A.hl(lx-14,lampY-9,18,'#995444');
        A.vl(lx,lampY-10,8,ink);
        A.r(lx-4,lampY-3,9,3,ink); A.r(lx-2,lampY-5,5,3,ink);
        A.r(lx-5,lampY,11,12,ink); A.r(lx-6,lampY+11,13,2,ink);
        A.r(lx-3,lampY,7,10,'#ffad39'); A.r(lx-2,lampY+2,5,7,lamp);
        A.line(lx-3,lampY,lx+3,lampY+9,'#b65d2b'); A.line(lx+3,lampY,lx-3,lampY+9,'#b65d2b');
        glow(g,lx,lampY+4,28,'#ff952e',.56);
        glow(g,lx,lampY+5,10,'#ffd46a',.62);
        A.vl(lx,lampY+3,4,lamp);
        for (let x=0; x<w; x++) {
            const t=(x/w-.055)*2.3;
            const y=round(railY+8+12*Math.abs(Math.sin(t*Math.PI)));
            A.vl(x,y,2,'#281f36');
            if (x%5!==0) A.px(x,y,'#63404b');
            if (Math.abs(t-round(t)) < .007) A.vl(x,railY+3,35,'#35243a');
        }
        // Cull flickering points occulted by a pyramid or a cloud.
        const rgb=g.getImageData(0,0,w,horizon).data;
        const visible=stars.filter(([x,y])=>rgb[(x+y*w)*4]===255);
        return {canvas,stars:visible,bulbs,fireX,fireY,flagX,flagY,scale};
    }

    function draw(g,w,h,time) {
        if(!plate || plate.canvas.width!==w || plate.canvas.height!==h) plate=paint(w,h);
        const {canvas,stars,bulbs,fireX,fireY,flagX,flagY,scale}=plate;
        const A=pa(g);
        g.save();
        g.drawImage(canvas,0,0);
        for(const [x,y,phase] of stars) {
            const a=Math.sin(time*1.7+phase*6);
            if(a<0) A.px(x,y,'#a1c3d9');
            if(a>.93) {
                A.hl(x-1,y,3,'#a8cadf'); A.vl(x,y-1,3,'#a8cadf'); A.px(x,y,lamp);
            }
        }
        for(const [x,y] of bulbs) A.px(x,y,Math.sin(time*3+x)>.4 ? lamp : '#ffda73');
        const q=Math.max(1,round(scale*2)),len=Math.max(8,round(14*scale));
        for(let j=1; j<=len;j++) {
            const y=flagY+round(Math.sin(j*.49-time*2.5)*j/len*1.4)+1;
            A.vl(flagX+j,y,q,'#e75146'); A.vl(flagX+j,y+q,q,'#fff4c8');
            A.vl(flagX+j,y+2*q,q,ink);
            if(j===round(len*.5)) A.px(flagX+j,y+q,'#f9b54a');
        }
        // An irregular ember trail drifts in the same breeze as the flag.
        for(let j=-4;j<=4;j++){
            const n=Math.floor(time*9);
            const span=Math.max(1,round((5-Math.abs(j))*(.65+hash2(j,n)*1.4)));
            A.vl(fireX+j,fireY-span,span,'#ff982a');
            A.vl(fireX+j,fireY-(span>>1),span>>1,lamp);
        }
        for(let j=0;j<10;j++){
            const t=(time*.38+hash2(j,781))%1;
            const x=fireX+round(t*10+Math.sin(t*8+j)*4), y=fireY-5-round(t*30);
            if(t<.82) A.px(x,y,t<.3?lamp:t<.56?'#ff9b44':'#da7358');
        }
        g.restore();
    }
    return {draw};
})();
