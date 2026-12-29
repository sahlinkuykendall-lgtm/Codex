// Giza conversation portraits. Original 80px pixel busts, painted on transparency.
// Keep the player's choices and the overworld cast as the source of costume colours.
const GizaPortraits = (() => {
    const names = new Map([
        ['Rais Abdallah','rais'], ['Hana','hana'], ['Dr. Lindqvist','lindqvist'],
        ['Lena Brandt','lena'], ['The Woman in Black','lena'], ['Gamal','gamal'],
        ['Dr. Amira Sayed','amira'], ['Uncle Farouk','farouk'], ['Saber','saber'],
        ['Uncle Hamid','hamid'], ['Hagg Sayed','sayed'], ['An Old Woman','oldwoman'],
        ['The Man by the Car','galal'], ['Sergeant Galal','galal'], ['Workman','worker1'],
        ['Younes','worker1'], ['Hassan','worker2'], ['Adel','worker3'],
        ['Safiya','safiya'], ['Tarek','tarek'], ['Bosta','dog'], ['__player__','player']
    ]);
    const ink = '#20182d', deep = '#321d2d', pearl = '#ffefd0', glint = '#fffce9';
    const gold = '#ffc363', brass = '#b65f35', jade = '#36c2b4';
    const ivory = ['#353455','#53567c','#88879c','#b3b2b6','#e1daca','#fff1d6','#fffbea'];
    const silver = ['#312940','#544359','#787082','#aca7aa','#d9ccbe','#ffefd6','#fffcde'];
    const frameCache = new Map();
    const has = s => names.has(s);
    function profile(id,subject) {
        if(id==='guest')return subject.look;
        if (id === 'player') {
            const p = subject;
            return lookFromChoices(p.choices || (p.gender === 'f' ? CHOICES_F : CHOICES_M), p.gender);
        }
        if (id === 'amira') return {skin: 1, slim: true, hairCol: ['#49343c'], hairStyle: 'bun',
            topKind: 'jacket', top: ['#51a9a4','#276679','#19415a'], acc: 'ankh'};
        if (id === 'galal') return WATCHER_LOOK;
        if (id === 'gamal') return LOOKS.worker2;
        return LOOKS[id];
    }

    // A cool bounce from the night at left, amber lamp light from the right.
    function ramp(c) {
        return [mix(ink,c,.15),mix('#30213c',c,.36),mix('#463047',c,.57),c,
            mix(c,'#ffda94',.28),mix(c,'#ffe8b4',.55),mix(c,glint,.78)];
    }
    function complexion(c) {
        return [mix('#2d1834',c,.12),mix('#3a162b',c,.28),mix('#6e2d35',c,.43),
            mix('#8f3d31',c,.58),mix(c,'#de6542',.14),mix(c,'#ffc97e',.42),mix(c,'#fff2b1',.71)];
    }
    function pen(g) {
        const a = pa(g);
        function P(c, ...v) {
            const pts = [];
            for (let i=0; i<v.length; i+=2) pts.push([v[i],v[i+1]]);
            a.poly(pts,c);
        }
        function L(c, ...v) {
            for (let i=2; i<v.length; i+=2) a.line(v[i-2], v[i-1], v[i], v[i+1], c);
        }
        const E = (c,x,y,rx,ry) => a.ell(x,y,rx,ry,c);
        return {P,L,E,a};
    }
    function clothing({P,L,E,a}, s, lift) {
        const {cloth:c, skin:k, look:l, id, slim} = s;
        const n = slim ? 3 : l.wide ? -4 : 0;
        const left=7+n, right=75-n, y=62-lift;
        // The neckline and the self-shadow under the chin.
        P(k[1],29+n,42,53-n,48,54-n,63,65,71,45,83,17,71,27+n,59);
        P(k[2],30+n,47,48,54,43,68,50,78,36,71,28+n,61);
        P(k[3],32+n,50,39,65,46,68,51,60,54,73,48,78,35,67);
        P(k[4],34+n,56,38,64,48,72,44,72,35,65);
        // Folded shoulders, with an edge light and a turned lapel.
        P(c[1],left-5,83,left,69,left+6,y+2,25,y-3,47,74,54,y-2,67-n,y+2,right,70,right+4,83);
        P(c[2],left-3,83,left+1,69,left+9,y+2,26,y,45,75,55,y+2,69-n,y+4,right+2,80);
        P(c[3],left+3,78,left+9,y+3,24,y+1,33,68,40,79,24,76,19,80,22,72,15,69);
        P(c[4],58,y+1,68-n,y+4,right+1,80,53,81,59,75,55,69);
        P(c[3],68-n,y+8,right+1,80,right-6,80,64-n,71,60,76);
        L(c[5],57,y,67-n,y+3,right-2,69,right+1,78);
        L(c[4],left+2,y+7,left+8,y+3,24,y);
        L(c[1],left+10,72,left+12,75,left+12,80);
        L('#92b5cc',left-2,75,left+1,69,left+6,y+2);
        if (l.robe || l.topKind === 'tunic' || l.topKind === 'kaftan') {
            P(c[2],25,y-6,32,57,46,71,55,y-5,59,y+2,51,72,49,82,43,82,39,73,22,y);
            P(c[4],25,y-5,31,y-5,35,64,47,72,44,75,27,65);
            L(c[5],27,y-4,31,y-4,36,64,47,71,55,y-4);
            L(c[0],25,y-2,27,64,41,74,42,80);
            L(c[0],54,y-6,56,y-2,49,72,48,80);
            L(gold,54,y-5,55,y-2,48,72,47,80);
            if (l.stripes) for (let x=15;x<=66;x+=6) L(c[2],x,68,x-2,80);
            if (id==='rais') {
                L('#446371',20,64,31,72,34,80);
                L(brass,22,64,32,71,36,80);
                L(c[6],23,64,34,71,38,80);
                P('#21536a',43,73,47,75,47,80,43,80);
                for (const u of [74,78]) a.r(44,u,2,2,gold).px(44,u,glint);
            }
        } else if (['tee','football','tank','kalasiris'].includes(l.topKind)) {
            L(c[0],23,y-2,29,68,44,74,52,69,56,y-2);
            L(c[5],23,y-1,29,69,44,75,52,70,57,y-2);
            if (l.topKind==='football') {
                for(let j=0;j<3;j++) L(pearl,12+j*4,66,19+j*3,62);
                P(pearl,25,72,33,73,32,78,28,80,25,78);
                P(gold,26,73,32,74,29,78);
            }
            if(l.topKind==='tank') P(k[3],left-3,81,left+2,69,left+7,67,left+10,72,left+10,81);
        } else {
            P(c[0],19,y+1,24,y-7,30,y-6,45,73,43,80,32,71,24,75);
            P(c[3],20,y,24,y-7,30,y-7,44,72,38,77,31,68,25,72);
            P(c[5],23,y-2,26,y-6,30,y-6,31,y-2,42,71,30,65,25,68);
            L(c[4],21,y+1,25,70,32,67,38,76);
            P(c[1],48,72,53,y-6,58,y-2,64,74,55,70,49,80);
            P(c[4],49,71,54,y-5,57,y-2,63,72,56,68,52,75);
            L(c[6],55,y-4,57,y-2,61,69);
            L(c[0],45,73,46,80);
            if(l.topKind==='jacket') {
                L(c[0],20,67,26,73,22,74,29,81);
                L(c[4],21,67,27,73,24,74,32,81);
                if(id==='galal') for(let j=0;j<3;j++) L(gold,12+j*2,66,13+j*2,68);
            }
            if (id==='lindqvist') P('#8f3d42',40,72,48,71,50,74,48,77,49,81,43,81,44,77);
        }
        if(l.topKind==='mariner'){
            for(const y of [67,73,79]) {
                L(ivory[4],15,y,26,y-1,37,y+4); L(ivory[6],56,y+2,64,y,69,y+1);
            }
        }
        if(l.topKind==='bomber'||l.topKind==='hoodie') {
            const d=l.topKind==='bomber'?ivory:c;
            P(d[1],13,64,15,55,24,51,31,58,44,73,43,80,35,74,21,69);
            P(d[3],14,61,18,54,24,53,32,61,37,69,21,66);
            L(d[5],15,60,18,55,24,54,32,61,38,71);
            L(d[2],17,60,25,60,33,67);
            P(d[4],51,74,54,57,61,55,66,60,65,65,59,67);
            L(d[6],51,74,55,57,61,55,66,60);
            if(l.topKind==='hoodie') {
                L(gold,36,69,34,78);L(gold,54,70,56,80);
            }
        }
        if(l.topKind==='utility') for(const x of [18,58]){
            a.r(x,68,11,11,c[1]).r(x+1,68,9,9,c[3]).r(x,68,11,4,c[4]);
            a.hl(x,68,11,c[5]).r(x+4,71,3,2,brass).px(x+5,71,pearl);
        }
        if (l.acc==='radio') {
            L(ink,16,46,18,67); L('#858097',17,46,19,67);
            a.r(16,63,12,17,ink).r(17,64,10,16,'#444356').r(18,66,8,3,jade);
            for(let y=71;y<80;y+=2) a.hl(18,y,8,ink);
            a.r(24,61,3,3,brass).px(25,61,gold);
        } else if(l.acc==='wrap') {
            P(ivory[2],21,56,33,64,49,67,58,57,64,63,54,76,33,80,25,69);
            P(ivory[4],21,57,38,67,56,65,61,60,56,70,31,74,24,67);
            L('#364c71',27,64,38,69,56,67);L(ivory[6],32,77,54,73,60,65);
        } else if (['satchel','backpack','camera','canteen','binoculars','journal'].includes(l.acc)) {
            const strap = l.acc==='satchel'||l.acc==='canteen'||l.acc==='journal';
            P(ink,13,65,20,62,25,64,strap?41:30,81,strap?30:20,81,17,67);
            P(strap?'#9c4c2f':'#343750',15,65,21,63,24,65,strap?40:29,81,strap?32:22,81,18,67);
            L(strap?'#df8a46':'#646684',16,65,20,63,24,65,strap?38:28,80);
            L(gold,22,73,27,69,31,73,26,77,22,73);
            L(pearl,23,72,27,69);
            if(!strap) P(ink,64,65,69,66,64,81,57,81);
        } else if (l.acc==='scarf') {
            P('#852b46',25,57,33,66,45,68,54,64,57,59,58,69,48,76,56,82,46,82,41,75,30,72,23,64);
            P('#e24a34',25,58,34,66,52,68,43,72,29,69);
            L('#ffb15d',25,59,31,65,43,68,52,67);
            L('#fb7851',39,75,54,69,57,64);
        } else if (l.acc==='collar') {
            for(let j=0;j<9;j++)L([gold,jade,ink,brass][j%4],20-j,y+1,29,71+j,47,75+j,59,68+j,62+j,y+2);
        } else if(['ankh','scarab','horus','compass'].includes(l.acc)) {
            L(gold,28,61,44,74,56,62);
            E(brass,44,76,3,3);E(gold,44,76,2,2);E(jade,44,76,1,1);
            a.px(43,75,glint);
        }
    }

    function visage({P,L,E,a},s) {
        const {skin:k,slim,kid,wide,id,aged,look:l}=s;
        const w=wide?3:id==='hana'||kid?1:slim?-1:0;
        const jaw=({amira:2,oldwoman:1,hana:3,lindqvist:-1,lena:4,sayed:-2,galal:-1})[id] || (slim?4:kid?6:1);
        // Temple, cheekbones, shadowed side of the jaw.
        P(k[1],17-w,28,21,15,35,8,50,10,60+w,19,62+w,31,61+w,39,
            58+w,51-jaw,52,60-jaw,41,60-jaw,30-w,55-jaw,22-w,48-jaw);
        P(k[2],20-w,26,27,13,46,10,60+w,21,61+w,36,58+w,49-jaw,
            51,59-jaw,41,59-jaw,28,51-jaw,26-w,42,23-w,41);
        P(k[3],24-w,21,34,13,53,14,60+w,22,60+w,36,58+w,47-jaw,
            50,58-jaw,43,58-jaw,37,53-jaw,28,49-jaw,29,44,26-w,37);
        P(k[4],26,20,32,14,53,13,59+w,21,60+w,30,56,34,60+w,38,57+w,46-jaw,
            54,48-jaw,51,55-jaw,46,56-jaw,42,54-jaw,36,48-jaw,33,40,30,39,29,33,31,30);
        P(k[5],33,19,48,15,58,21,59,27,54,25,41,27,38,24,32,24);
        L(k[6],55,18,59+w,23,60+w,29);
        P(k[5],28,37,34,39,42,37,38,43,33,44);
        L(k[6],32,39,35,40,39,39);
        P(k[5],52,38,60+w,36,58+w,44,54,44);
        L(k[6],60+w,37,58+w,43);
        if(id==='sayed'){
            P(k[3],26,35,28,43,44,55,56,52,62,42,60,50,54,59,46,62,31,57,23,48);
            P(k[4],37,50,48,53,58,48,56,53,51,58,41,57);
            L(k[2],27,44,32,50,39,54);
            L(k[6],61,40,60,45,57,49);
        } else if(id==='hamid'){
            P(k[2],26,38,32,44,35,52,41,57,33,55,25,48);
            L(k[1],27,41,30,48,35,53);
            L(k[6],60,39,59,44,57,45);
        } else if(id==='lena'){
            P(k[3],27,39,34,42,40,42,36,44,37,49,32,46);
            P(k[5],31,39,41,38,39,41,34,42);
            L(k[6],56,47,53,50,51,53);
        } else if(id==='hana'||kid){
            E(mix(k[4],'#d45149',.36),34,41,5,2);
            E(mix(k[4],'#d45149',.33),56,41,3,2);
            L(k[5],33,40,37,40);
        } else if(id==='lindqvist'){
            P(k[3],24,32,34,43,37,44,37,51,41,57,32,53,26,48);
            L(k[2],27,40,35,46,35,50);
            L(k[5],55,47,52,55,50,56);
            L(k[3],30,22,41,20,53,21);
            L(k[4],34,23,42,21);
            a.hl(44,54,6,k[3]);
        } else if(id==='oldwoman'){
            L(k[2],32,44,33,48,36,52,42,56);
            L(k[3],44,56,50,56,54,53);
            L(k[3],35,22,42,21,49,22);
        }
        // Ear and its reflected light.
        E(k[1],20-w,37,5,7);
        P(k[3],15-w,33,20-w,31,23-w,35,22-w,42,20-w,43,16-w,38);
        L(k[4],16-w,33,19-w,32,21-w,34);
        L(k[1],18-w,35,20-w,36,21-w,40,19-w,39,20-w,37);
        L('#a98d9f',15-w,34,16-w,39,19-w,43);
        // The nose projects beyond the far cheek plane.
        const h = kid?3:slim?2:0, n = id==='rais'||id==='lindqvist'?1:0;
        P(k[3],45,30,45,38-h,40,42-h,44,45-h,50,44-h,53,42-h,48,35-h);
        P(k[5],46,31,47,31,49,37-h,52+n,41-h,48,43-h,45,41-h);
        L(k[6],47,34,49,38-h,51+n,40-h);
        L(k[1],42,42-h,44,42-h,45,43-h);
        L(k[2],47,44-h,50,43-h,52+n,42-h);
        a.hl(48,41-h,3,k[6]);
        if(aged) {
            L(k[2],31,24,37,23,43,24,51,22);
            L(k[4],33,25,39,24,44,25);
            L(k[2],40,43,37,46,36,50);
            L(k[3],52,43,55,47,55,50);
            L(k[1],26,36,30,35,27,39);
            L(k[2],28,37,32,38,38,38,41,36);
            L(k[2],56,37,60,35);
        }
        if (l.mark==='paint') {
            for (let j=0;j<3;j++) L(j===0?jade:'#16697a',26,37+j,33,42+j,38,43+j);
            L(gold,26,41,32,45,36,46);
        }
        if (l.mark==='mole') E(k[0],35,44,1,1);
        if (l.mark==='dimple') {
            L(k[2],35,46,36,49,38,50); L(k[5],34,47,35,49,38,51);
        }
        if(l.mark==='scar'||l.face==='scar') {
            L(k[2],30,23,38,43);L(k[5],31,24,39,42);
        }
        if (l.mark==='freckles'||l.face==='freckles' || id==='saber') {
            for (const [x,y] of [[31,40],[33,42],[36,39],[38,41],[40,39],[42,40],[53,39],[56,41],[57,38]]) a.px(x,y,k[2]);
        }
    }

    // The near and far eyes have different widths in three-quarter view.
    function expression({P,L,E,a}, s, blink, mouth, mood) {
        const {look:l,skin:k,hair:h,id,slim,kid,aged,wide}=s;
        const [lift,slope,squint,corners] = ({
            neutral:[0,0,0,0], warm:[0,-1,1,-2], tense:[0,2,0,1],
            angry:[1,3,1,2], sad:[0,-2,1,2], surprised:[-2,-1,-1,0],
            guarded:[1,1,1,1], doubtful:[0,-1,0,1], uneasy:[0,-2,0,1]
        })[mood] || [0,0,0,0];
        const cool = id==='lena' || id==='lindqvist',
            iris = l.eyeCol || (cool ? '#347d87' : id==='hana' ? '#876331' : '#81402d');
        const brow = id==='rais'||id==='farouk' ? silver : h;
        const lower = kid || id==='lindqvist' ? 1 : 0;
        for (const side of [-1,1]) {
            const near = side < 0, y = 34 + lower, x = near ? (wide||kid?35:36) : 54, w = near ? (id==='gamal'?5:6) : 5;
            const lx = x-w, rx = x+w-1, arch = (near ? -1 : 1),
                m = y-7 + lift - ((id==='lena' || id==='amira') && near ? 1 : 0)
                    - (mood==='doubtful' && near ? 3 : 0),
                inner = x-side*w, outer = x+side*(w+1);
            // Plane change in the socket, then a warm rim on the lower lid.
            P(k[3],lx-1,m+1,x,m-1,rx+1,m+2,rx,y,lx,y+2);
            L(k[2],lx,y-1,x-2,y-4,rx-2,y-3,rx+1,y);
            L(k[5],lx+2,y+2,x+2,y+2,rx,y+1);
            const tilt = Math.min(3, slope + (id==='lena'||id==='amira'||id==='galal'?1:id==='sayed'?-1:0));
            P(near ? k[2] : k[3],outer,m+3-tilt, x+arch,m-1, inner,m+tilt,inner,m+tilt+4, x,m+2);
            const b = slim || cool ? 1 : id==='sayed'?3:2;
            L(ink,outer,m+2-tilt, x+arch,m-1,inner,m+tilt);
            for(let j=0;j<b;j++)L(brow[1],outer-side*(j+1),m+2-tilt, x+arch,m+j, inner,m+Math.min(tilt+1+j,4));
            if (aged || cool) L(brow[4],outer-side*2,m-tilt+1, x+arch,m,inner+side*3,m+tilt);
            if(mood==='tense'||mood==='angry') {
                L(k[2],inner-side,y-5,inner-side*2,y-7);
                L(ink,x,m,inner,m+tilt);
            }
            const open=kid || id==='hana' || id==='rais' && mood==='tense';
            const sleepy = id==='gamal' && mood==='neutral';
            const top = y-2 + squint - (open?1:0) + (sleepy?1:0), bot = y+1 + (kid?1:0);
            if (blink) {
                L(ink,lx,y-1,x-1,y+1,x+2,y+1,rx,y);
                L(k[2],lx+2,y,x-1,y+2,x+2,y+2);
            } else {
                P(k[1],lx-1,y, x-2,top-1,x+2,top-1,rx+1,y,rx-1,bot+1,lx+2,bot+1);
                P('#e0b494',lx,y,x-3,top,x+2,top,rx,y,rx-1,bot+1,lx+2,bot+1);
                P(pearl,lx+1,y,x-2,top+1, x+3,top+1,rx,y+1,x+2,bot+1,lx+2,bot+1);
                const pupil = x+(kid?0:1)-(mood==='guarded'||mood==='uneasy'?2:0), d=open?5:4;
                a.r(pupil-2,top,d,bot-top+1,ink);
                a.r(pupil-1,top+1,d-2,bot-top,iris);
                a.r(pupil-1,top,2,bot-top,ink);
                a.px(pupil-2,bot,iris).px(pupil+1,bot,k[2]);
                L(k[2],lx+1,bot,lx+3,bot+1,rx-2,bot+1);
                a.hl(x-1,bot+1,3,k[3]);
                if(kid||slim) a.px(pupil-1,bot,cool?'#89dad7':'#c57c37');
                L(ink,lx,y,x-2,top,x+2,top,rx,y-1);
                if(slim || l.face==='kohl') {
                    L(ink,outer+side,y-3, x+side*3,top, x-side,top-1);
                    a.hl(x-2,bot+1,4,k[2]);
                    if(l.face==='kohl') L('#1c676f',outer,y, x+side*3,bot+1,x,bot+1);
                }
                a.px(pupil+1,top+1,glint);
                if(kid) a.px(pupil,top+1,glint);
                if(l.eyeCol) a.vl(pupil-2,top+1,bot-top,iris).hl(pupil-1,bot,3,iris).px(pupil-1,bot,mix(iris,pearl,.36));
            }
        }
        if(l.face==='round') {
            L(brass,20,31,27,33,29,33); L(gold,42,33,45,32,49,33);
            for(const x of [35,55]){
                L(brass,x-7,32,x-5,29,x+3,28,x+6,31,x+6,36,x+3,40,x-3,40,x-7,36,x-7,32);
                L(gold,x-7,32,x-4,29,x+2,28,x+5,30);
                L(pearl,x-6,33,x-4,30,x-1,30); L('#99cddd',x+5,35,x+3,38,x+1,39);
            }
        } else if(['glasses','shades','monocle','aviator'].includes(l.face)){
            const mono=l.face==='monocle', aviator=l.face==='aviator', dark=l.face==='shades'||aviator, frame=mono||aviator?brass:'#24213a';
            if(!mono) L(frame,21,31,27,32,43,31,46,30,48,31);
            for(const [x,w] of [[27,16],[49,12]]){
                if(mono && x===27)continue;
                const u=x+w;
                if(dark) {
                    P(ink,x,31,u,31,u,37,u-3,40,x+4,40,x,36);
                    P('#505575',x+2,32,u-4,32,x+6,37,x+3,37);
                }
                L(frame,x,31,u,31,u-1,37,u-3,39,x+3,39,x+1,37,x,31);
                L(mono?gold:'#7797ac',x+1,32,x+1,35,x+3,37);
                a.hl(x+2,31,5,pearl).px(x+2,32,glint).hl(x+4,39,5,'#92c2cd');
                if(mono) L(gold,u-1,37,u+1,41,u+1,54);
                if(aviator) {
                    L(gold,26,30,58,30,61,32);
                    P('#165579',x+1,32,u-1,32,u-2,36,u-4,39,x+5,39,x+1,36);
                    P('#63c6bf',x+2,32,u-3,32,x+6,36,x+2,35);
                    L(pearl,x+3,33,x+7,32); L(brass,u-1,37,u-3,40,x+5,40,x+1,36);
                }
            }
        }

        const y = kid ? 46 : slim ? 47 : id==='lindqvist'||id==='sayed'?50:49;
        const half = (kid||slim?5:wide?7:6) - (mood==='surprised'||mood==='uneasy'?2:0);
        const color = slim&&!aged ? '#9d3943' : k[2];
        const beard = l.facialHair || l.face;
        if(beard==='stubble'||id==='gamal') {
            P(mix(k[1],h[1],.35),23,39,26,43,30,47,33,48,38,51,47,55,55,51,59,46,56,54,52,59,43,60,35,57,26,50);
            P(mix(k[3],h[1],.31),26,45,31,48,38,49,44,53,56,50,54,54,52,57,44,58,36,55,30,50);
            P(k[3],40,52,48,53,55,51,51,56,45,57);
            L(k[5],45,54,49,54);
            L(k[2],37,48,42,46,46,47,50,46,53,48);
            L(k[6],57,50,54,54);
            for(let j=0;j<28;j++){
                const x=25 + (j*17)%32;
                const dy = x<43 ? Math.floor((x-25)*.6) : Math.floor((55-x)*.62)+4;
                a.px(x,45+dy+(j%3),k[2]);
            }
        }
        L(k[3],43,y+4,49,y+4);
        L(k[5],44,y+5,49,y+5);
        P(color,46-half,y+corners,44,y-1,46,y,48,y-1,46+half,y+corners,49,y+1,43,y+1);
        if (mouth) {
            P(deep,46-half,y+corners,43,y,49,y,46+half,y+corners,
                49,y+mouth+1,44,y+mouth+1);
            if (mouth>1) {
                a.hl(43,y,7,'#f9d8b6');
                a.hl(45,y+mouth,4,'#d26556');
            }
        } else L(ink,46-half,y+corners,44,y,49,y,46+half,y+(mood==='doubtful'?-1:corners));
        if (slim && !aged) a.hl(43,y+mouth+1,7,'#cb5a53').hl(45,y+mouth+1,3,'#ffad83');
        else if (mood==='warm'||mouth) a.hl(44,y+mouth+1,5,k[4]).hl(46,y+mouth+1,2,k[5]);
        if (id==='lena') a.px(35,46,k[1]);
        if (beard==='chinstrap') {
            P(h[1],22,36,28,46,41,54,53,54,60,43,57,52,51,60,40,60,30,55,24,49);
            L(h[3],25,44,33,53,44,57,52,56,57,51);
            L(h[4],41,57,50,58,53,56);
        }
        if(beard==='vandyke'){
            P(h[1],41,y+3,47,y+4,53,y+3,50,y+11,45,y+15);
            L(h[4],51,y+5,48,y+8,46,y+13);
            L(h[3],42,y+5,45,y+8,46,y+12);
        }
        if(beard==='goatee') {
            P(h[1],39,y+1,43,y+4,50,y+4,54,y+1,52,y+9,47,y+12,42,y+10);
            P(h[3],42,y+4,45,y+6,52,y+4,50,y+8,47,y+10);
            a.hl(47,y+6,3,h[4]);
        }
        if(beard==='beard') {
            const c=id==='rais'?silver:h;
            // Distinct locks run from the sideburn down beneath the jaw.
            P(c[1],21,37,27,40,29,43,35,46,43,53,50,53,56,47,60,38,
                60,47,57,55,55,54,53,61,48,66,47,64,44,68,37,65,37,62,32,63,28,57,28,54,25,55,21,47);
            P(c[2],22,38,31,44,40,52,47,56,56,50,59,41,57,54,54,52,51,61,46,65,38,62,34,56,34,60,28,55);
            P(c[3],27,42,35,46,42,53,50,53,57,46,54,53,49,56,54,54,50,60,45,63,40,59,41,62,33,55,34,52);
            P(c[4],32,45,42,52,49,52,55,48,52,54,48,55,45,59,39,57,35,52,40,55);
            L(c[5],54,50,51,53,47,54);
            L(c[5],52,56,49,60,46,62);
            L(c[4],25,43,27,49,32,54);
            L(c[4],32,53,33,56,36,58);
            L(c[6],41,54,44,55,47,55);
            L(c[5],57,46,59,41);
            L(c[2],42,57,43,60,45,61);
            L('#7992ad',21,43,22,48,24,52);
        }
        if(['tache','beard','goatee','vandyke'].includes(beard)){
            const c=id==='rais'||id==='farouk'?silver:h;
            const dy=slim?-2:0, d = wide ? 2 : 0;
            P(c[0],34-d,51+dy,38,47+dy,43,45+dy,47,45+dy,51,45+dy,57+d,49+dy,56,52+dy,
                52,49+dy,47,48+dy,43,48+dy,37,51+dy);
            P(c[3],34-d,50+dy,39,46+dy,44,45+dy,46,46+dy,41,48+dy);
            P(c[4],47,46+dy,51,45+dy,56+d,49+dy,52,48+dy);
            L(c[5],38,48+dy,43,46+dy,45,46+dy);
            L(c[5],48,46+dy,51,46+dy,54,48+dy);
        }
    }

    function back({P,E,L},s) {
        const {hair:h,look:l}=s, style=l.hairStyle;
        if (['hijab','keffiyeh','nemes'].includes(l.head)) {
            const c=headCloth(l);
            P(c[0],13,63,15,19,33,8,52,8,64,19,67,44,73,60,54,64,43,48);
            P(c[2],56,56,62,21,66,43,71,58,61,57,66,62);
            L(c[5],64,26,65,43,69,53);
        } else if (style==='bun') {
            E(h[1],19,19,12,12);
            L(h[4],10,19,12,13,18,9,21,9);
            L(h[3],10,22,15,14,22,11,26,12);
        } else if (style==='pony') {
            P(h[1],23,16,10,26,9,43,3,52,14,49,8,61,22,57,29,24);
            L(h[3],16,22,12,32,12,41,9,47);
            L(h[4],17,28,15,36,15,46,12,52);
        } else if(['braids','long','waves','bob','cleo','sidelock'].includes(style)) {
            const end=style==='bob'?48:style==='cleo'?55:69;
            P(h[0],8,end,13,33,20,16,42,8,62,17,64,41,71,end,52,end-4,46,40,33,35,25,end);
            L(h[3],60,21,62,37,65,end-6);
        }
    }
    function headCloth(l) {
        if(l.headCol) return l.headCol===CLOTH.white?ivory:ramp(l.headCol[1]);
        const t=l.head;
        if(['turban','keffiyeh','skullcap','pith'].includes(t)) return ivory;
        return ramp((t==='hijab'?CLOTH.faience:t==='cap'?CLOTH.nile:t==='straw'?CLOTH.ochre:t==='nemes'?CLOTH.indigo:
            t==='fez'||t==='bandana'?CLOTH.red:CLOTH.sand)[1]);
    }

    function hair({P,L,E,a},s) {
        const {hair:h, look:l, id}=s, style=l.hairStyle||'short';
        if(style==='bald'||['hijab','keffiyeh','nemes','turban'].includes(l.head)) return;
        // Crown follows the original head, keeping the selected hair visible under hats.
        P(h[1],16,32,13,26,17,14,28,7,42,5,55,8,61,15,62,29,58,24,55,19,
            48,19,37,16,29,20,25,27,24,37,20,31);
        P(h[2],17,25,19,15,29,8,44,6,54,9,60,16,59,23,55,16,44,18,34,15,26,19,21,28);
        L('#7080a0',14,26,17,17,21,13);
        if(style==='pixie') {
            P(h[3],13,29,16,13,23,14,21,10,36,3,43,5,55,5,63,17,57,12,58,18,52,13,39,24,41,19,32,23,36,16,24,24,26,19);
            L(h[5],24,12,33,7,47,6,54,9,47,10,37,16);
            L(h[4],17,23,23,17,31,14,23,22);L(h[5],39,21,50,13);
        } else if(style==='part'){
            P(h[3],13,27,14,16,20,9,35,3,49,4,56,8,62,16,51,11,47,7,38,17,26,23,22,23,17,31);
            L(h[4],15,21,24,12,38,8,46,6,32,16,22,20);
            L(h[5],21,12,30,6,45,5,49,7);L(h[2],15,25,27,15,36,12);
            L(h[5],48,8,42,14,37,17);L(h[4],51,7,58,12,61,19);
        } else if(style==='buzz' || style==='mohawk') {
            P(h[3],17,26,19,16,31,7,43,6,56,10,61,20,55,16,48,17,34,13,23,19);
            for(let i=0;i<11;i++)L(i%3?h[4]:h[5],23+i*3,14-(i%2),27+i*3,10+(i%3));
            L(h[5],38,6,48,7,55,10,59,14);
            L(h[3],18,27,20,22,24,18);
            if(style==='mohawk'&&['none','headband','headlamp','circlet'].includes(l.head)){
                P(h[2],26,15,27,5,36,8,40,2,45,6,54,3,53,14,49,19,42,15);
                L(h[5],46,13,51,6,47,8);
            }
            if(id==='lena'){
                P(h[4],19,23,25,10,37,5,54,8,61,14,59,19,47,13,50,16,43,15,38,21,39,17,28,24,31,18,23,25,26,18);
                P(h[5],23,17,34,7,51,8,39,10,31,15,33,11);
                L(h[6],46,9,56,11,59,15);
                L(h[3],24,21,33,16,39,15);
                L(h[5],27,20,38,14,48,12);
                L(h[6],33,19,41,13,45,12);
                L(h[3],21,25,23,18,29,14);
                a.r(18,42,3,2,ivory[4]).px(19,42,glint);
            }
        } else if (style==='curls'|| style==='afro' || s.kid) {
            if(style==='afro'&&['none','headband','headlamp','circlet'].includes(l.head)) {
                for(const [x,y] of [[11,27],[9,20],[15,12],[21,9],[31,8],[41,7],[50,9],[59,14],[64,20]]) {
                    const r=Math.min(y-1,8);
                    E(h[1],x,y,r,r);E(h[3],x,y-2,r-2,r-2);
                    L(h[4],x-4,y-4,x,y-r+1,x+4,y-r+3);
                    for(let j=0;j<4;j++) E(h[2],x-4+j*3,y-1-j%2*2,2,2);
                }
            }
            for(const [x,y,r] of [[20,23,7],[21,15,6],[26,12,7],[34,9,6],[44,8,5],[51,11,7],[57,16,6],[42,16,5],[32,16,5]]) {
                E(h[0],x,y,r,r); E(h[2],x,y-1,r-1,r-1);E(h[1],x-1,y+1,r-2,r-2);
                L(h[4],x-3,y-2,x,y-r+1,x+3,y-r+2);
                a.px(x+2,y-r+2,h[5]);
            }
        } else {
            P(h[3],15,24,20,13,34,5,43,4,57,10,61,20,56,16,54,12,47,17,50,13,
                35,18,26,23,31,16,21,23,25,17);
            P(h[2],17,22,25,12,37,8,30,13,51,8,55,10,39,13,28,19,30,15);
            L(h[5],24,11,32,7,44,5,51,7);
            L(h[4],30,13,40,9,49,8);
            L(h[4],44,15,53,11,57,14);
            L(h[3],21,30,23,24,26,21);
            if(id==='amira') {
                P(h[4],20,27,25,17,45,8,32,16,29,16);
                L(silver[4],18,24,24,17,33,13);
                L(silver[2],19,27,25,20,36,13);
                E(gold,19,43,2,2);a.px(19,42,glint);
            }
        }
        if(style==='locs'||style==='pigtails') {
            const twin=style==='pigtails';
            for(const x of (twin?[17,65]:[11,16,20,24,66,63])){
                const end=twin?68:56+((x*7)%15), side=x>40?-1:1;
                L(h[1],x,28,x+side*5,16,x+side*13,12);
                for(let y=18;y<end;y+=4) {
                    const d=x+Math.round(side*Math.max(0,31-y)*.5+Math.sin(y*.17+x)), twist=(y%8===2?1:-1);
                    if(twin){
                        E(h[0],d,y,4,5); E(h[3],d,y-1,3,4);
                        L(h[4],d-2,y,d+twist,y-2,d+2,y-2);
                        L(h[1],d-3*twist,y-3,d+3*twist,y+1);
                    }else{
                        E(h[0],d,y,3,5);E(h[3],d,y,2,4);
                        L(h[4],d+1,y-1,d+1,y+1);L(h[2],d-1,y-2,d-1,y+2);
                    }
                }
                if(twin||x%4===0)a.r(x-2,end-5,5,3,brass).hl(x-2,end-5,5,gold);
            }
        }
        if(['long','waves','bob','cleo','braids','sidelock'].includes(style)) {
            const end=style==='bob'?49:style==='cleo'?57:71;
            if(style==='braids'||style==='sidelock'){
                for(let x=12; x<=24; x+=5){
                    if(x<22&&style==='sidelock')continue;
                    for(let y=21+x%5; y<end-7+(x%3);y+=5) {
                        E(h[1],x,y,3,4);L(h[4],x-1,y,x+1,y-2);
                    }
                    a.r(x-2,end-9,5,4,brass).hl(x-2,end-8,5,gold).px(x+1,end-8,pearl);
                }
            } else {
                P(h[1],13,26,22,14,36,11,29,19,24,28,24,43,29,end-6,33,end-2,20,end,16,end-6,8,end,12,47);
                P(h[3],16,28,23,18,22,34,19,44,22,end-7,18,end-11,17,end-4,14,43);
                L(h[4],25,19,19,28,18,40,20,46);
                L(h[2],16,31,17,44,19,end-8);
                L(h[4],22,38,22,44,25,end-9,28,end-6);
                L('#7977a2',12,33,11,47,9,end-3);
                if(style==='cleo'){
                    P(h[3],20,24,27,13,47,9,57,14,60,24,43,24,42,20,41,24);
                    for(let i=26;i<57;i+=4) L(h[2],i,23,i+2,15);
                    L(h[4],29,18,43,16,56,16);
                }
                if(style==='waves') for(let i=0;i<4;i++){
                    const y=32+i*10;
                    L(h[4],15,y,13,y+4,14,y+9,17,y+11);
                }
            }
        }
    }
    function headpiece({P,L,E,a},s) {
        const {look:l,id}=s, t=l.head;
        if(!t || t==='none')return;
        const c=headCloth(l);
        if(t==='headlamp'||t==='headband') {
            P(c[1],13,22,27,17,46,15,61,18,63,24,49,21,28,23,14,29);
            L(c[4],14,23,28,18,45,16,61,19);
            L(c[3],15,25,28,21,45,18,61,21);
            if(t==='headlamp'){
                a.r(36,12,17,12,ink);
                E(brass,45,18,6,6);E(gold,45,18,5,5); E('#4881a2',45,18,4,4);
                E('#8df3e0',46,18,3,3);E(glint,47,17,2,2);
            }
        } else if(t==='beret'){
            P(c[1],8,20,10,13,24,7,51,3,63,10,62,21,44,17,23,22,15,28,8,25);
            P(c[3],9,19,12,13,30,6,53,4,62,11,48,14,32,15,15,23,11,23);
            L(c[5],15,14,24,9,51,4,60,9); L(c[2],21,18,43,10,52,9);
            E(brass,52,12,4,4);E(gold,52,12,3,3);E(c[2],52,12,2,2);a.px(52,11,glint);
        } else if(t==='bucket'){
            P(c[1],6,30,14,16,19,8,28,4,54,6,60,12,70,27,54,21,29,23,15,31);
            P(c[3],9,29,18,10,31,5,54,7,60,14,67,25,53,19,29,21);
            L(c[5],19,11,29,5,54,7,59,13,66,24); L(c[2],15,19,32,14,55,14,61,17);
            L(c[4],12,24,31,17,53,17,64,20);a.r(25,11,2,2,brass).r(31,10,2,2,brass);
        } else if(t==='turban') {
            // Wrapped muslin, from the knotted base up over the forehead.
            P(c[1],12,28,11,18,16,11,27,6,45,4,58,9,64,16,63,25,60,30,57,22,47,21,
                34,24,24,30,22,37,19,31,15,31);
            P(c[3],14,21,15,13,24,7,37,4,51,6,59,10,62,18,62,26,54,19,37,20,21,30,14,29);
            P(c[5],16,18,20,11,29,7,45,5,56,9,46,10,29,14);
            P(c[2],13,21,26,13,38,10,26,16,17,24,16,29);
            P(c[4],14,26,22,18,38,11,50,9,58,13,46,12,26,19,20,27);
            P(c[2],20,22,33,16,50,13,58,15,63,22,60,23,55,19,40,17,30,21,23,28);
            P(c[5],23,21,42,13,54,12,61,17,53,15,39,16,27,22);
            P(c[6],40,7,50,7,56,10,48,9);
            P(c[3],17,13,24,9,49,17,54,21,45,19,32,17,20,17);
            P(c[5],20,12,24,10,38,15,26,14);
            L(c[1],20,16,31,17,44,20,55,20);
            L(c[4],17,28,28,21,38,19);
            L(c[5],39,19,50,18,58,20);
            L(c[6],49,16,56,17,62,22);
            L('#a1c6d5',12,24,13,17,18,11);
            L(c[2],16,19,21,16,24,16);
            L(c[1],22,26,32,21,42,20);
            L(c[6],19,26,25,21,32,19);
            L(c[2],43,10,53,11,59,14);
            L(c[4],15,14,20,10,31,7);
            L(c[1],14,24,17,21,17,18);
            L(c[6],50,8,57,10,61,14);
        } else if(t==='hijab'||t==='keffiyeh'||t==='nemes') {
            const scarf=t==='hijab';
            P(c[1],8,61,14,38,14,23,20,13,32,7,48,6,57,10,64,20,64,32,58,23,54,19,40,17,
                29,22,25,30,26,43,33,51,45,58,57,55,66,63,56,76,38,80,20,72,8,71);
            P(c[2],10,65,15,44,16,23,23,13,38,7,52,8,60,14,64,26,54,16,43,14,28,18,23,29,22,45,18,61,27,57,48,64,56,59,64,64,55,71,36,76,20,67);
            P(c[3],14,41,16,22,24,12,38,7,54,9,61,17,45,13,29,16,22,23,17,44,14,51);
            P(c[4],18,23,25,12,37,8,53,9,58,13,42,11,31,14,23,20);
            L(c[6],39,7,52,8,60,13,63,22);
            L(c[4],21,26,30,18,43,15,53,17,59,21);
            L(c[2],25,21,30,15,42,12,50,12);
            L('#79a5c5',11,56,14,40,15,24,19,17);
            if(scarf){
                P(c[3],20,40,29,50,44,58,53,55,61,49,60,57,48,63,33,60,25,53,30,60,41,65,22,61);
                P(c[4],23,46,30,52,44,58,54,55,59,51,53,58,44,61,31,56);
                P(c[3],11,59,29,64,53,65,61,59,59,66,50,71,31,74,17,70,22,68,11,67);
                P(c[4],19,60,34,66,49,67,58,64,51,69,37,69);
                L(c[5],20,43,27,51,41,58,49,58,56,54);
                L(c[5],26,61,41,65,54,64);
                L(c[1],15,62,27,68,43,71,57,68);
                E(brass,23,52,3,4);E(gold,23,52,2,3);E('#16466b',23,52,1,2);a.px(23,51,jade).px(22,50,glint);
            } else {
                if(t==='keffiyeh') {
                    P(c[2],22,53,35,59,49,61,58,55,62,57,53,64,37,66,24,61);
                    L(c[3],25,57,35,61,47,63,55,60);
                    L(c[4],25,64,36,68,52,70,60,66);
                    L(c[2],27,69,37,72,48,73);
                }
                P(c[1],13,30,21,21,25,39,20,51,24,70,15,71,11,77,8,55);
                P(c[3],11,33,18,19,24,24,20,45,17,50,21,52,19,67,14,62,11,70);
                L(c[5],20,21,16,27,14,42,13,56);
                if(t==='keffiyeh'){
                    L(ink,14,24,25,17,46,13,58,15,63,20);
                    L(ink,14,25,25,18,46,14,58,16,63,21);
                    L(ink,14,27,25,20,46,16,58,18,63,23);
                    if(l.check) for(let y=26;y<62;y+=4)for(let x=12;x<20;x+=4)a.r(x+y%8/2,y,2,2,l.check);
                } else {
                    for(let y=24;y<67;y+=5)L(gold,12,y,20,y+1);
                    L(gold,17,24,28,19,44,16,58,18,63,23);
                    E(gold,44,14,4,6);E(jade,44,13,2,3);
                }
            }
        } else if(['hat','straw','pith'].includes(t)) {
            const band=t==='straw'?'#b63229':'#61322d';
            P(c[1],3,22,15,18,19,8,28,4,50,4,58,7,62,17,76,20,77,24,64,28,54,23,31,25,17,30,5,27);
            P(c[3],16,22,19,9,27,5,47,6,56,5,61,19,45,16,27,19);
            P(c[4],23,16,25,7,38,9,45,12,54,7,58,15);
            P(c[5],30,7,46,6,55,5,43,10);
            P(band,16,18,35,13,54,13,62,15,62,20,49,18,35,18,15,23);
            P(c[3],3,22,12,22,33,18,55,17,76,20,76,23,56,21,42,21,17,27,6,26);
            L(c[6],5,22,13,23,34,18,58,18,75,20);
            L(c[5],24,9,27,5,41,5);L(c[6],47,5,55,5,58,9);
            L(c[0],19,26,37,22,55,21,68,24);
            a.r(28,15,5,4,gold).r(29,16,3,2,'#176473').px(29,16,jade);
            if(t==='pith') E(brass,40,4,3,2);
            if(t==='straw') for(let i=0;i<9;i++)a.hl(23+4*i,9+i%3,2,c[2]);
        } else if(t==='circlet') {
            for(let j=0;j<3;j++)L(j===1?gold:brass,18,24+j,30,19+j,54,18+j,61,21+j);
            E(gold,44,19,4,5);E('#267496',44,19,2,3);a.px(45,18,glint);
        } else {
            const fez=t==='fez';
            P(c[1],14,27,fez?20:15,11,30,5,49,5,58,8,63,23,44,20,26,24,17,30);
            P(c[3],17,24,21,12,31,6,49,6,58,10,61,19,43,17,25,20);
            L(c[5],31,6,50,6,58,9,61,16);
            L(c[2],16,26,30,19,49,18,60,20);
            if(t==='cap'){
                P(c[0],24,24,38,19,57,18,75,23,66,26,52,22);
                L(c[4],25,23,40,19,57,18,74,23);
                if(id==='galal'){E(gold,42,13,3,4);a.r(41,11,2,4,brass);}
            } else if(fez) {
                L(ink,38,5,21,6,17,17,17,23);E(ink,17,25,2,5);
            } else if(t==='bandana'){
                P(c[3],13,22,6,25,9,31,3,37,13,35,17,26);
                for(let i=0;i<5;i++)a.r(23+7*i,13+i%3,2,2,pearl);
            } else {
                for(let i=0;i<5;i++) L(c[4],21+i*8,16-i%2,22+i*7,12-i,27+i*6,8);
            }
        }
    }

    function bosta({P,L,E,a},blink,mouth) {
        // The baladi has a very particular silhouette. Only one ear stands up.
        const c=['#452435','#80402d','#a65431','#cb773e','#ed9d52','#f6c67e',pearl];
        P(c[1],7,81,14,68,23,60,16,37,20,22,36,19,47,21,61,6,63,15,59,32,63,44,72,49,
            68,59,57,64,53,67,60,80);
        P(c[3],10,80,19,67,26,61,18,41,22,25,41,21,52,25,57,32,62,45,70,50,65,58,
            55,64,51,67,57,80);
        P(c[4],15,78,21,66,26,63,22,49,31,56,40,63,50,62,57,80);
        P(c[5],26,59,38,62,49,61,56,80,32,80,33,75,28,77,31,70,25,72);
        P(c[6],35,64,45,67,48,64,54,81,44,80,38,71,36,73);
        P(c[5],47,24,60,8,62,16,57,31);
        P('#b35b45',51,25,60,14,59,22,56,29);
        P(c[2],6,32,19,20,28,19,35,26,26,27,19,39,17,50,9,46);
        P(c[4],6,30,21,18,30,20,35,27,24,24,12,37,9,46);
        L(c[6],7,31,21,19,29,20);
        L(c[0],23,27,17,42,17,49);
        P(c[4],25,28,34,21,47,21,57,30,60,43,52,41,43,44,32,43,26,49);
        P(c[5],26,32,34,23,43,22,55,27,60,41,51,39,48,29,44,31,40,28,35,29);
        P(c[5],25,46,34,39,40,40,43,46,49,46,41,54,33,54,27,51);
        P(c[6],29,47,39,42,41,50,38,51);
        P(c[4],38,51,47,43,51,38,57,42,67,46,60,57,49,56);
        P(c[6],39,50,45,47,55,49,67,48,65,55,58,57,50,54,45,57);
        P(c[5],36,54,46,57,61,56,66,55,63,61,54,65,45,62);
        if(mouth) {
            P(ink,42,55,54,58,62,56,59,63,50,64);
            P('#df7166',49,60,56,59,58,66,52,69,49,66);
        }
        L(ink,39,53,44,57,54,59,61,56,65,56,67,53);
        E(ink,65,49,6,4);a.hl(62,47,6,'#8f8590').hl(63,47,3,pearl);
        for(const x of [37,54]){
            E(c[3],x,37,6,5);
            if(blink)L(ink,x-4,36,x,38,x+4,36);
            else { E(ink,x,37,4,4);E('#7a3821',x+1,37,3,3);E(ink,x+1,36,2,3);a.r(x+1,34,2,2,glint); }
            a.hl(x-3,30,5,c[6]);
        }
        for(const [x,y] of [[49,51],[51,53],[54,51],[56,54]])a.px(x,y,c[2]);
    }

    function paint(id,blink,mouth,emotion,breath,subject) {
        const [c,g]=mk(80,80), p=pen(g);
        if(id==='dog'){
            g.translate(0,-breath);
            bosta(p,blink,mouth);
        } else {
            const l=profile(id,subject);
            const k=l.skinCol || SKINS[[2,4,6,8][l.skin || 0]] || SKINS[4];
            const s={id,look:l,skin:complexion(k[0]),hair:ramp((l.hairCol||HAIRS[0])[0]),
                cloth:ramp((l.robe||l.top||CLOTH.khaki)[1]),slim:l.slim,kid:l.kid,wide:l.wide,
                aged:['rais','oldwoman','farouk','amira','hamid'].includes(id)};
            back(p,s);
            clothing(p,s,breath+(l.kid?3:0));
            g.translate(0,(l.kid?5:0)-breath);
            visage(p,s);
            expression(p,s,blink,mouth,emotion);
            if(id==='player' && !['none','headband','headlamp','circlet'].includes(l.head)){
                g.save();
                g.beginPath(); g.rect(0,10,80,70); g.clip();
                hair(p,s);
                g.restore();
            } else hair(p,s);
            headpiece(p,s);
        }
        return outline(c,ink);
    }

    function draw(g,x,y,size,speaker,talking,emotion,t,flip=false,subject=Game.player) {
        const id=speaker==='guest'?'guest':names.get(speaker);
        if(!id)return;
        const phase=Math.max(0,t||0)+id.charCodeAt(0)*.21+id.length*.13;
        const breath=Math.sin(phase*1.93)>.26?1:0;
        const blink=phase%3.83<.13 || phase%11.49>11.23 && phase%11.49<11.34;
        const mouth=talking?[0,1,2,1,0,2,3,1][Math.floor(phase*11)%8]:0;
        const costume=id==='guest'?JSON.stringify(subject.look):id==='player'?subject.gender+JSON.stringify(subject.choices):'';
        const key=[id,blink,mouth,emotion,breath,costume].join('|');
        if(!frameCache.has(key)){
            if(frameCache.size>=128)frameCache.delete(frameCache.keys().next().value);
            frameCache.set(key,paint(id,blink,mouth,emotion,breath,subject));
        }
        g.save();
        g.imageSmoothingEnabled=false;
        if(flip){g.translate(x+size,y);g.scale(-1,1);x=0;y=0;}
        g.drawImage(frameCache.get(key),x,y,size,size);
        g.restore();
    }
        // The speaker's live sprite provides the palette, hat and face. Unidentified
    // narrators, objects and location headings never invent a new character.
    const faces=new WeakMap();
    function speaker(c,who){
        if(!who)return null;
        const short=String(who).split(/\s+\/\s+/)[0];
        if(has(short))return {name:short};
        if(c&&who===c.name)return {name:'__player__',subject:c};
        let sheet;
        if(!c){
            sheet=Game.map?.people.find(e=>e.label===who)?.person?.sheet;
        }else if(c.ch){
            const current=c.room&&c.place(c.room);
            if(current&&current.exhibit===short)return null;
            if((current&&Voyage.text(current.who,c)===short)||c.dialog?.opts?.lead?.step?.spot!=='exhibit'&&
               /^(?:Dr\. |Captain |Lt\. |Hana|Miriam|Lena|Amira|Youssef|Vasse|Karim|Nour|Meret|Radwan|Bishoy)\b/i.test(short)||
               c.inset&&Crossings.pairOf(c)?.rooms.some(r=>r.host===short))
                sheet=VoyageLife.make(short);
        }else if(c.alex){
            const id={Dina:'launch',Hoda:'survey',Yannis:'boat',Sabri:'market'}[short]||AlexCity.places.find(q=>q.who===short)?.id;
            if(id)sheet=AlexView.cast(id);
        }else{
            const id=CairoAtlas.places.find(p=>p.who===short)?.id||({Bishoy:'library',Samira:'samira',Ibrahim:'ibrahim',Youssef:'joe',Radwan:'police',Wassef:'books'})[short];
            if(id)sheet=CairoView.cast(id);
        }
        if(sheet?.look)return {name:'guest',subject:sheet};
    }
    function inset(g,c,x,bottom,wide){
        const d=c?c.dialog:Dlg;
        if(!d||bottom<50||wide<274)return;
        const name=c?d.who:d.speaker;
        const page=d.page??d.offset??0;
        let f=faces.get(d);
        if(!f||f.name!==name||f.page!==page||!c&&d.t<f.age){
            const line=String(d.pages?.[page]?.join(' ')||d.text||'');
            const mood=/!/.test(line)?'tense':/\?/.test(line)?'doubtful':/thank|friend|welcome|smil|good\b/i.test(line)?'warm':
                /sorry|lost|dead|died|death/i.test(line)?'sad':/guard|danger|careful|quiet|police/i.test(line)?'guarded':'neutral';
            f={person:speaker(c,name),name,page,mood,age:0,duration:Math.min(6,line.length*.052),t:c?.t||0};faces.set(d,f);
        }
        if(!f.person)return;
        f.age=c?Math.max(0,c.t-f.t):d.t;
        const size=Math.min(75,bottom-7),y=bottom-size-3,a=pa(g),quiet=!!Game.set.motion;
        const talk=!quiet&&f.age<f.duration&&(f.age%1.84)<1.49;
        a.r(x+3,y+3,size+4,size+4,'#07102188').r(x,y,size+4,size+4,ink).r(x+1,y+1,size+2,size+2,gold);
        a.vgrad(x+2,y+2,size,size,'#1e324a','#457675');
        const p=f.person;
        draw(g,x+2,y+2,size,p.name,talk,f.mood,quiet?0:(c?.t??Game.time),false,p.subject);
        a.hl(x+3,y+size+2,size-2,ink);
    }
    return {draw,has,inset};
})();
