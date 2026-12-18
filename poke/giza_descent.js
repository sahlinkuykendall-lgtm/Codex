// An intercut for the Osiris Shaft. Three planes of masonry, ladder and
// foreground shoring move past the climber at different rates. Moving up
// retraces the animation, keeping each planted hand and foot on its rung.
const GizaDescent = (() => {
    const { sin, cos, round, PI } = Math;
    const W = 480, H = 300, CX = 193, CY = 147, pitch = 18;
    const dark = '#1c1927', brass = '#d99c57', glint = '#fff3aa';
    let plates, tower;

    // The carved relief is part of the stone, not a separate puzzle or seal.
    function relief(a) {
        const shadow = '#564347', lit = '#ceb384', blue = '#396875', gold = '#b5844f';
        for (const x of [266, 367]) {
            a.r(x, 43, 9, 340, shadow).r(x+1, 43, 7, 340, gold).vl(x+2, 43, 340, lit);
            for (let y = 43; y < 374; y += 22) {
                a.r(x+2, y, 5, 10, blue).hl(x+2, y+10, 5, shadow).r(x+2, y+13, 5, 5, '#a35c40');
            }
        }
        for (const y of [72, 293]) {
            a.r(266, y, 110, 12, shadow).r(266, y+2, 110, 8, gold).hl(266, y+3, 110, lit);
            for (let x = 270; x < 370; x += 10) {
                a.poly([[x,y+4],[x+4,y+9],[x+8,y+4]], blue);
            }
        }
        // The ibis, flanked by bands of faience and burnished ochre.
        a.ell(327, 119, 25, 25, shadow).ell(327, 118, 23, 23, lit)
            .ell(327, 118, 21, 21, '#954e3b').ell(327, 118, 18, 18, '#b55d43');
        a.ell(327, 110, 16, 16, gold).ell(327, 103, 19, 17, '#9f795c');
        a.poly([[323,141],[346,140],[351,178],[362,207],[339,205],[320,185]], shadow);
        a.poly([[325,139],[344,141],[349,178],[357,204],[338,202],[322,185]], blue);
        for (let i=0; i<8; i++) {
            const y = 149+i*7;
            a.line(326, y, 343+i, y+3, gold).line(326, y+1, 344+i, y+4, lit);
        }
        a.poly([[318,144],[334,142],[331,201],[345,208],[320,224],[302,212],[315,197]], shadow);
        a.poly([[320,140],[330,144],[327,201],[338,209],[320,220],[308,212],[318,197]], gold);
        a.line(319,155,315,193,lit);
        a.ell(325,144,21,16,shadow).ell(324,143,19,15,'#3c404c').ell(324,136,17,6,blue);
        a.ell(322,143,8,5,shadow).ell(322,142,7,4,lit).ell(320,142,3,3,dark).px(320,141,glint);
        a.line(317,139,335,137,brass).line(326,144,337,141,brass);
        a.poly([[315,140],[303,144],[292,153],[284,166],[281,185],[289,168],[301,159],[318,152]],'#382d34');
        a.line(314,141,303,145,lit).line(303,145,292,154,gold).line(292,154,286,164,gold);
        a.line(304,149,294,156,blue).line(294,156,286,169,blue);
        a.poly([[281,220],[308,201],[322,216],[344,201],[362,221],[351,271],[363,290],[298,290],[302,258]],shadow);
        a.poly([[285,220],[308,205],[321,219],[345,205],[359,221],[347,274],[353,287],[301,287],[305,250]],gold);
        for (let i=0; i<10; i++) {
            const y = 208+i*3, width = 14+i*2;
            a.line(322-width,y,322,y+14,i%2 ? blue : lit).line(322,y+14,322+width,y,i%2 ? blue : lit);
        }
        a.ell(322,234,5,6,shadow).ell(322,233,4,5,lit).ell(322,233,3,4,'#aa4930').px(321,231,'#ecad5d');
        a.line(303,211,290,220,lit).line(290,220,304,252,lit);
        for (let y=254; y<289; y+=6) a.hl(305,y,42,shadow);
        for (let x=307; x<348; x+=5) a.vl(x, 255, 30, lit);
    }

    function wall() {
        const [c,g] = mk(W, H+90), a = pa(g), rand=rng('osiris.cliff');
        const n = max=>Math.floor(rand()*max);
        a.r(0,0,W,c.height,'#44373c');
        const seams = [];
        let y = -8;
        for (let row=0; y<c.height; row++) {
            const dy = 21+n(18);
            for (let x=-n(68); x<W;) {
                const width = 49+n(66), corner=n(6);
                const shade = ['#987654','#997761','#ab8c68','#8f705c','#926c53'][n(5)];
                a.r(x,y,width-1,dy-1,shade).r(x+3,y+dy-7,width-4,5,'#846452');
                a.poly([[x,y+5],[x+3,y+1],[x+width-5,y],[x+width-9,y+3]],'#bea17a');
                a.vl(x+1,y+2,dy-4,'#ab8f6f');
                a.poly([[x+width,y+dy],[x+width-9,y+dy],[x+width-4,y+dy-6],[x+width,y+dy-7-corner]],'#5d4541');
                for (let j=0;j<8;j++) a.hl(x+2+n(width-16), y+3+n(dy-8),3+n(10),j%3?'#82604d':'#b99a78');
                seams.push([x,y,width,dy]); x+=width;
            }
            y+=dy;
        }
        relief(a);
        // Fractures cross the old paint, as does the mortar at every course.
        for (const [x,y,dx,dy] of seams) {
            a.hl(x,y+dy-1,dx,'#392831a0').hl(x,y+dy,dx,'#ffe8b358').vl(x,y,dy,'#31233365');
            if (rand()<0.27) {
                let u=x+n(dx);
                for (let j=0; j<dy-1; j+=3) {
                    const v=u+n(8)-4;
                    a.line(u,y+j,v,y+j+3,'#442f36a0').px(u+1,y+j,'#edd5ad78'); u=v;
                }
            }
        }
        for(const [x,y] of [[280,67],[339,244],[344,113],[247,189],[294,259]]) {
            a.poly([[x,y],[x+13,y+1],[x+20,y+6],[x+14,y+5],[x+18,y+9],[x+5,y+7]],'#816250')
                .line(x,y+1,x+5,y+7,'#baa177').hl(x+5,y+8,9,'#c0a373');
        }
        for(let j=0;j<1400;j++) a.hl(n(W),n(c.height),1+n(5),j%3 ? '#57343867' : '#efd99267');
        a.r(123,0,124,c.height,'#331b2c78').r(157,0,77,c.height,'#21142169');
        for(let j=0;j<22;j++) a.r(CX-24,j*pitch,61,6,'#35233180');
        return c;
    }

    function cord(a,x,lo,hi,w,bright) {
        a.r(x-1,lo,w+2,hi-lo,dark).r(x,lo,w,hi-lo,'#895139');
        for(let y=lo; y<hi; y+=w+1) {
            a.line(x,y+w,x+w-1,y+1,'#3b2628').line(x,y+w-1,x+w-1,y,bright)
                .line(x,y+w-2,x+w-2,y,'#ba7840');
        }
    }

    function ladder() {
        const [c,g]=mk(W,H+210), a=pa(g);
        // The first rung sits at CY when progress is zero.
        for(let j=-9;j<21;j++) {
            const y = CY+pitch*j;
            a.r(CX-32,y-1,65,8,'#281929').r(CX-30,y,61,5,'#6c3d2f')
                .hl(CX-29,y,59,'#bb8048').hl(CX-25,y+1,43,'#945b37')
                .hl(CX-3,y,24,'#e1ab68').hl(CX+5,y+3,17,'#805335');
        }
        for(const x of [CX-32,CX+26]) {
            a.r(x-1,0,9,c.height,dark).r(x,0,7,c.height,'#714030').r(x+1,0,3,c.height,'#a36739')
                .vl(x,0,c.height,'#d5994d').vl(x+5,0,c.height,'#39202a');
            for(let j=-9;j<21;j++) {
                const y = CY+pitch*j;
                a.r(x+1,y,4,4,'#402831').r(x+1,y,3,3,'#90775a').hl(x+1,y,3,'#f2d78b');
                if(j%4===2) a.r(x-1,y-4,9,11,'#312431').r(x-1,y-4,9,2,'#90734b')
                    .r(x-1,y+4,9,2,'#b7844a').r(x+2,y,2,2,'#bfa36a');
                a.vl(x+2+(j & 1),y+5,4+(j*7&3),'#623729');
            }
        }
        for (const x of [CX-51,CX+59]) cord(a,x,-5,c.height,4,'#ebb968');
        return c;
    }

    function shoring() {
        const [c,g]=mk(W,H+280), a=pa(g), rand=rng('shaft.timber');
        const n=max=>Math.floor(max*rand());
        for (const side of [-1,1]) {
            g.save();
            if(side===1) {g.translate(W,0);g.scale(-1,1);}
            // Near wall. The timber braces hold its irregular courses apart.
            for(let y=-17; y<c.height; y+=39) {
                const w=53+n(33), tip=n(13);
                a.r(0,y,w-9,39,dark)
                    .poly([[0,y],[w-tip,y],[w,y+8],[w-3,y+34],[w-14,y+37],[0,y+37]],'#4a3540')
                    .poly([[0,y+1],[w-tip-2,y+1],[w-2,y+8],[w-4,y+13],[w-15,y+6],[0,y+3]],'#91654d')
                    .line(w-1,y+9,w-4,y+31,'#c3915d');
                for(let i=0;i<9;i++) a.hl(n(w-20),y+9+n(25),2+n(13),'#694748');
            }
            // Eroded spalls and chisel marks along the near jambs.
            for(let i=0;i<22;i++) {
                const x=n(41),y=n(c.height),s=5+n(13);
                a.poly([[x,y],[x+s,y-4],[x+s+4,y],[x+s-3,y+6],[x,y+4]],'#30253a');
                a.line(x,y,x+s,y-4,'#b07648').line(x+s,y-4,x+s+4,y,'#976548');
            }
            a.r(56,0,21,c.height,dark).r(59,0,17,c.height,'#5a3229')
                .r(70,0,5,c.height,'#9b6236').vl(75,0,c.height,'#eab968');
            for(let y=92+(side>0?75:0);y<620;y+=207) {
                a.poly([[30,y+74],[109,y-8],[124,y-5],[40,y+98]],'#251622')
                    .poly([[35,y+78],[110,y-5],[121,y-5],[38,y+90]],'#71412e')
                    .line(120,y-3,38,y+90,'#c18a4b');
                a.r(0,y-23,132,22,dark).r(0,y-21,129,17,'#794331').hl(0,y-22,130,'#eda852')
                    .r(0,y-10,129,6,'#482928').r(115,y-22,14,18,'#946035').vl(129,y-20,17,'#ca8a4e');
                for(let i=0;i<8;i++) a.hl(n(96),y-19+n(7),5+n(14),'#a86033');
                a.r(56,y-22,19,18,'#39262e').hl(56,y-22,19,'#9e7969');
                for(const x of [58,69]) a.ell(x,y-14,2,2,'#634037').hl(x-1,y-15,3,'#c59b61');
                for(let j=0;j<5;j++) {
                    const x=94+j*3;
                    a.line(x-3,y-23,x,y-1,dark).line(x-2,y-23,x+1,y-2,'#b47042').line(x-1,y-23,x+2,y-2,'#825139');
                }
            }
            for (let i=0;i<55;i++) a.vl(61+n(10),n(c.height),2+n(9),i%3?'#35202b':'#b56235');
            cord(a,100,-10,c.height,6,'#d89c5a');
            g.restore();
        }
        return c;
    }

    function prepare() {
        const [canvas,ctx]=mk(W,H);
        const shade=ctx.createLinearGradient(0,0,0,H);
        shade.addColorStop(0,'#03061c99');shade.addColorStop(0.27,'#03061c00');
        shade.addColorStop(0.64,'#03061c00');shade.addColorStop(1,'#03061cf4');
        return {canvas,ctx,shade, wall:wall(), ladder:ladder(), edge:shoring()};
    }

    // Contact alternates every rung. During the planted half of the cycle
    // the hand follows the rung exactly. During release it moves two rungs.
    function grip(phase) {
        const t=Math.max(0,phase-1);
        return -pitch*(1+phase-2*t*t*(3-2*t));
    }

    function limb(a,x,y,u,v,r,clr,edge) {
        const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);
        for(let k=0;k<=n;k++) {
            const px=round(x+(u-x)*k/n), py=round(y+(v-y)*k/n);
            a.r(px-r,py-r,2*r+1,2*r+1,clr);
        }
        a.line(x+r,y,u+r,v,edge);
    }

    function climber(g,a,step,player) {
        const p = player.choices || (player.gender==='f'?CHOICES_F:CHOICES_M);
        const actor=player.sheet?.look || lookFromChoices(p,player.gender);
        const shirt = actor.top, trousers = actor.legs, shoe = actor.shoe || actor.skinCol[1];
        const cuff = ['tee','tank','football'].includes(actor.topKind) ? actor.skinCol : shirt;
        const sleeve = actor.topKind==='tank' ? actor.skinCol : shirt;
        const ankle = ['shorts','rolled','pleat','kilt','wrap'].includes(actor.botKind) ? actor.skinCol : trousers;
        const x = CX + round(2*cos(PI*step)), y = CY + round(2*sin(PI*step*2));
        for(const s of [-1,1]) {
            const phase = (step+(s>0?1:0))%2;
            const arm = grip(phase), leg = grip((phase+1)%2);
            const palm = CY + round(arm) + 1, elbow = round((palm+y)/2)-4;
            const foot = CY + round(leg) + 53, knee = round((foot+y+8)/2);
            const wristX = CX + s*21, elbowX = CX + s*round(19+(arm+30)*0.36);
            const kneeX = CX + s*round(13-(leg+21)*0.34), footX = CX+s*10;
            limb(a,x+s*6,y+7,kneeX,knee,5,dark,dark);
            limb(a,kneeX,knee,footX,foot-4,4,dark,dark);
            limb(a,x+s*6,y+7,kneeX,knee,4,trousers[1],trousers[0]);
            limb(a,kneeX,knee,footX,foot-4,3,ankle[2]||ankle[1],ankle[1]);
            a.r(footX-5,foot-6,11,8,dark).r(footX-4,foot-6,9,5,shoe)
                .hl(footX-3,foot-1,8,'#86503b').hl(footX-1,foot-6,5,'#bb8856');
            if(actor.shoeKind==='barefoot'||actor.shoeKind==='sandals')
                a.r(footX-4,foot-6,9,5,actor.skinCol[1]).hl(footX-3,foot-1,8,shoe).hl(footX-4,foot-4,9,shoe);
            if(actor.shoeKind==='sneakers')a.hl(footX-3,foot-1,8,'#ede4cd');
            if(actor.shoeKind==='riding')a.r(footX-4,foot-10,9,6,shoe);
            limb(a,x+s*8,y-8,elbowX,elbow,5,dark,dark);
            limb(a,elbowX,elbow,wristX,palm,4,dark,dark);
            limb(a,elbowX,elbow,wristX,palm,3,cuff[1],cuff[0]);
            limb(a,x+s*8,y-8,elbowX,elbow,4,sleeve[1],sleeve[0]);
            a.r(wristX-4,palm-4,9,7,dark).r(wristX-3,palm-3,7,6,actor.skinCol[1])
                .hl(wristX-3,palm-3,6,actor.skinCol[0]).vl(wristX+2,palm-2,3,actor.skinCol[0]);
        }
        const hem = actor.robe || ['kaftan','kalasiris'].includes(actor.topKind) ? 9 : 0;
        a.r(x-12,y-12,25,27+hem,dark).r(x-11,y-11,23,25+hem,shirt[2])
            .r(x-8,y-9,19,20+hem,shirt[1]).r(x+8,y-8,3,18,shirt[0]);
        for(let i=0;i<3;i++) a.line(x+3,y+2+i*4,x+9,y-1+i*4,shirt[2]);
        a.r(x-11,y+9,23,3,'#633828').hl(x-10,y+9,20,'#ab7744');
        if(actor.stripes)for(let i=-9;i<10;i+=4)a.vl(x+i,y-8,17,actor.stripes).vl(x+i,y+12,10,actor.stripes);
        if(actor.acc==='backpack') {
            a.r(x-10,y-9,21,21,dark).r(x-9,y-7,19,17,'#736341').r(x-9,y-8,19,7,'#8f8755')
                .hl(x-9,y-1,19,dark).r(x-2,y-3,5,6,dark).r(x-1,y-3,3,4,brass);
        } else if(actor.acc==='satchel') {
            for(let i=0;i<4;i++) a.line(x+10,y-10+i,x-10,y+7+i,i===1?'#b3763c':'#663731');
            a.r(x-16,y+3,14,13,dark).r(x-15,y+4,12,11,'#934626').r(x-15,y+4,12,5,'#b46332')
                .hl(x-15,y+4,12,brass).r(x-11,y+8,4,4,dark).r(x-10,y+8,2,2,brass);
        }
        const head = player.sheet ? player.sheet.frames[DIR.up][0] : personFrame(actor,DIR.up,0);
        g.drawImage(head,2,0,28,17,x-29,y-42,56,34);
        if(actor.acc==='scarf') a.r(x-10,y-9,21,4,'#bc4633').hl(x-10,y-9,19,'#ed7952').r(x-9,y-6,5,10,'#bd3f2c');
        if (['long','braids','pony','waves'].includes(actor.hairStyle) && ['none','circlet','bandana'].includes(actor.head)) {
            const [hair,low]=actor.hairCol;
            const span=actor.hairStyle==='pony'?4:11;
            for(let i=-span;i<=span;i++){
                const len=14+round(2*sin(i*1.2))-Math.floor(Math.abs(i)/3);
                a.vl(x+i,y-18,len+1,dark).vl(x+i,y-19,len,(i+span)%4===1?low:hair);
                if(actor.hairStyle==='braids' && i%4===0) a.hl(x+i,y-21+len,2,brass);
            }
        }
        // The lantern trails the climber a little as weight shifts.
        const lx = x+20+round(2.5*sin(PI*step)), ly = y+16+round(sin(PI*step*2+1));
        a.line(x+9,y+10,lx,ly-8,dark).line(x+9,y+11,lx,ly-7,brass)
            .r(lx-2,ly-11,5,4,dark).r(lx-1,ly-10,3,2,brass)
            .r(lx-6,ly-7,13,15,dark).r(lx-5,ly-6,11,12,'#c57c2d')
            .r(lx-4,ly-5,9,10,'#ffcb4a').r(lx-2,ly-4,5,9,glint)
            .hl(lx-6,ly-7,13,brass).hl(lx-5,ly+6,11,brass);
        return [lx,ly];
    }

    function light(g,x,y,r,stops) {
        const grad=g.createRadialGradient(x,y,0,x,y,r);
        for(const [at,color] of stops) grad.addColorStop(at,color);
        g.fillStyle=grad;g.fillRect(0,0,W,H);
    }

    function draw(target,w,h,progress,descending) {
        if (!plates) plates=prepare();
        const t=descending?progress:1-progress, step=t*4;
        const {ctx:g,canvas}=plates, a=pa(g);
        g.drawImage(plates.wall,0,-round(t*55));
        g.drawImage(plates.ladder,0,-round(step*pitch));
        const [x,y]=climber(g,a,step,Game.player);
        g.drawImage(plates.edge,0,-round(t*154));
        g.globalCompositeOperation='multiply';
        light(g,x,y,268+3*sin(step*9),[[0,'#ffefb5'],[0.22,'#ffc084'],[0.45,'#ae8f9a'],[0.75,'#6966a0'],[1,'#272a52']]);
        g.globalCompositeOperation='screen';
        light(g,194,-37-t*65,263,[[0,'#4280ac'],[0.44,'#1e467b'],[1,'#000000']]);
        light(g,x,y,76+2*sin(step*7),[[0,'#ffbd5a'],[0.25,'#aa4413'],[0.66,'#401508'],[1,'#000000']]);
        g.globalCompositeOperation='source-over';
        a.r(x-1,y-4,3,8,'#fffbd8').hl(x-3,y,7,'#fffde4');
        for(let j=0;j<97;j++) {
            const u = round(60+hash2(j,9)*361+7*cos(j+step*0.84));
            const v = round((hash2(j,16)*486+486-t*(43+125*hash2(j,2)))%486);
            const warm = Math.abs(u-x)+Math.abs(v-y)<120;
            g.globalAlpha=0.52+0.38*sin(step+j);
            a.px(u,v,warm?'#fff093':'#a7dafe');
            if (j%8===0) a.px(u+1,v,warm?'#ffd67d':'#99c6d8');
        }
        g.globalAlpha=1;
        g.fillStyle=plates.shade; g.fillRect(0,0,W,H);
        target.save();
        target.fillStyle='#05081a';target.fillRect(0,0,w,h);
        const scale=Math.min(Math.max(w/W,h/H),w/294,h/168);
        const width=round(W*scale),height=round(H*scale);
        target.imageSmoothingEnabled=false;
        target.drawImage(canvas,round((w-width)/2),round((h-height)/2),width,height);
        target.restore();
    }
    // The timberwork is one moving plane. Cache the braces and lashings once,
    // then move that plane by the exact rung spacing used for hands and feet.
    function trestle() {
        const [frame,g]=mk(W,H+210), a=pa(g);
        for(const d of [-1,1]){
            const x=CX+d*85;
            for(let y=84;y<frame.height+105;y+=108){
                limb(a,x,y,CX+d*29,y+68,4,dark,dark);
                limb(a,x,y,CX+d*29,y+68,2,'#563242','#9d5a47');
                limb(a,x,y,CX+d*29,y-61,4,dark,dark);
                limb(a,x,y,CX+d*29,y-61,2,'#624049','#b5775a');
            }
            a.r(x-7,0,15,frame.height,dark).r(x-5,0,11,frame.height,'#452939')
             .r(x-5,0,6,frame.height,'#794646').vl(x-5,0,frame.height,'#d38c69')
             .vl(x+5,0,frame.height,'#6e4240');
            for(let i=1;i<36;i++)a.vl(x+i%8-4,i*14,4+i%7,'#593239');
        }
        // Upper deck. A brass lamp and two abandoned socks match the crew's
        // scaffold at the edge of the trench.
        for(let y=84;y<frame.height;y+=108){
            a.r(CX-105,y-6,211,15,dark).r(CX-103,y-5,207,11,'#533045')
             .r(CX-103,y-4,207,5,'#8e5348').hl(CX-104,y-5,209,brass);
            if(y===84) a.r(CX-115,y-16,231,11,dark).r(CX-114,y-15,229,7,'#a66646')
                .hl(CX-114,y-15,229,'#e5b576').hl(CX-110,y-11,174,'#85513d');
            for(const d of [-1,1]){
                const x=CX+85*d;
                a.r(x-10,y-10,21,21,dark).r(x-8,y-8,17,17,'#3f3c52').hl(x-8,y-8,17,'#9e8190');
                for(const i of [-5,4])for(const j of [-5,4])
                    a.r(x+i-2,y+j-2,5,5,dark).r(x+i-1,y+j-1,3,3,'#9a5f41').hl(x+i-1,y+j-1,3,brass);
            }
        }
        g.drawImage(ladder(),0,0);
        for(const x of [CX-32,CX+26])for(let j=0;j<4;j++){
            const y=103+j*6;
            a.r(x-1,y,9,6,j%2?'#ebc98b':'#a33933').hl(x,y,5,j%2?'#fff4b6':'#ff7052');
        }
        const u=CX-59,v=119;
        a.vl(u,84,28,dark).vl(u+1,84,26,brass).r(u-10,v-12,21,26,dark)
         .r(u-8,v-10,17,21,'#ef9937').r(u-6,v-8,13,17,'#ffdc80').r(u-3,v-7,7,15,glint);
        for(const j of [-9,-3,3,9])a.hl(u-8,v+j,17,'#894332');
        const [socks,sg]=mk(32,24),b=pa(sg);
        for(const i of [0,1]){
            const x=2+i*13,y=1+i*2;
            b.r(x-1,y-1,11,21,dark).r(x-1,y+13,16,7,dark).r(x,y,9,19,'#d3aea1')
             .r(x,y+14,14,5,'#d3aea1').hl(x,y+2,9,'#9f484f').hl(x,y+5,9,'#9f484f')
             .vl(x,y,14,'#ffebc6').hl(x+8,y+14,6,'#f8d199');
        }
        return {frame,socks,surface:mk(W,H)};
    }

    function scaffold(target,w,h,p,opacity) {
        if(!tower)tower=trestle();
        GizaSkyline.draw(target,w,h,Game.time);
        const [c,g]=tower.surface, a=pa(g);
        const step=9*(1-p), offset=round(34-68*p);
        const top=offset-round(step*pitch);
        g.clearRect(0,0,W,H);
        g.drawImage(tower.frame,0,top);
        if(opacity==null)g.drawImage(tower.socks,CX+41,top+83);
        g.save();g.translate(0,offset);
        const [x,y]=climber(g,a,step,Game.player);
        g.restore();
        // Transparent pools preserve the open view between the braces.
        g.save();g.globalCompositeOperation='screen';
        const glow=[[0,'#ffe984dc'],[.23,'#ff7e34a9'],[.7,'#fd4e191d'],[1,'#ff702300']];
        light(g,x,y+offset,62,glow);
        light(g,CX-59,top+119,86,glow);
        g.restore();
        // Leave the moon and western ridge visible beside the climb.
        const scale=h/H, dx=round(w*(w<h ? .5 : .57)-CX*scale);
        target.save();target.globalAlpha*=(opacity??1);target.imageSmoothingEnabled=false;
        target.drawImage(c,dx,0,round(W*scale),h);
        target.restore();
    }
    return {draw,scaffold};
})();
