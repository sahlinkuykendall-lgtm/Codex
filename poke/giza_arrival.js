// The Archaeologist's last few minutes on the road. Until the cut back to
// Game.newGame(), neither simulated time nor the story's flags are touched.
const GizaArrival = (() => {
    const {min,max,round,floor,cos,sin,PI}=Math;
    const night='#0b1022', ink='#101630', gold='#ffd37b', mint='#7ce1cc', ivory='#fff5df';
    function label(g,s,x,y,col=ivory,align='left',maxWidth=Infinity){
        x=round(x);y=round(y);
        if(Txt.width(s)<=maxWidth)return Txt.draw(g,s,x,y,{col,align});
        if(align==='right')x-=maxWidth;
        if(align==='center')x-=maxWidth>>1;
        g.drawImage(Txt.make(s,col),x,y,maxWidth,14);
    }
    const clip=n=>max(0,min(1,n));
    const ease=n=>clip(n)**2*(3-2*clip(n));
    const reduced=()=>Game.set.motion===1;
    let city, rais;
    function halo(g,x,y,r,c,amount,squash=1) {
        const grad=g.createRadialGradient(0,0,0,0,0,r);
        grad.addColorStop(0,c);grad.addColorStop(.3,c+'7c');grad.addColorStop(1,c+'00');
        g.save();g.translate(x,y);g.scale(1,squash);g.globalAlpha*=amount;
        g.fillStyle=grad;g.fillRect(-r,-r,2*r,2*r);g.restore();
    }

    // Four bands of Cairo roofs and minarets. Pan through a wider canvas
    // rather than re-rolling windows as the car moves.
    function Cairo(g,w,h,t){
        const width=w+92;
        if(!city || city.width!==width || city.height!==h){
            const [canvas,c]=mk(width,h), a=pa(c), R=rng('Cairo taxi');
            city=canvas;
            const y=round(h*.56);
            const sky=c.createLinearGradient(0,0,0,y);
            for(const [stop,col] of [[0,'#0e1a35'],[.39,'#294b74'],[.68,'#8a728a'],[.94,'#f89975'],[1,'#ffcd8a']])sky.addColorStop(stop,col);
            a.r(0,0,width,h,sky);
            for(let i=0;i<width*h/440;i++)a.px(R()*width,R()*y*.69,R()<.8?'#c1d1eb88':ivory);
            const mx=round(width*.74),my=round(y*.3);
            halo(c,mx,my,54,'#79c9f7',.49);halo(c,mx,my,28,'#ffedc1',.35);
            a.ell(mx,my,12,12,'#fffbe0');
            for(const [x,v,r] of [[-6,-4,3],[-4,-7,2],[5,4,2],[-3,4,3],[7,-5,1],[-8,1,1]])
                a.ell(mx+x,my+v,r,r,'#f3e3bb');
            for(let i=0;i<42;i++){
                const x=R()*width,v=round(y*(.43+R()*.48)),k=R()*37+7;
                a.hl(x,v,k,'#efb9a550').hl(x-9,v+1,k*.6,'#ffa8817a');
            }
            for(let k=0;k<4;k++){
                const shade=['#8f5869','#5c425c','#362e49','#211f39'][k],z=y+k*11;
                for(let x=-15;x<width;){
                    const dx=6+floor(R()*(12+k*7)),roof=z-floor(R()**2*19);
                    a.r(x,roof,dx,h,shade).hl(x,roof,dx,'#f3b38769');
                    if(R()<.5)a.r(x+2,roof-5,7,5,shade).vl(x+6,roof-10,6,shade);
                    for(let i=roof+3;i<roof+18;i+=5)for(let u=x+2;u<=x+dx-3;u+=4)
                        if(R()>.48)a.r(u,i,2,R()>.63?2:1,R()<.7?'#ffb958':'#9cc8d3');
                    x+=dx;
                }
                if(k===1 || k===2)for(const f of k===1?[.15,.65,.93]:[.41,.8]){
                    const x=round(f*width),v=z-13;
                    a.ell(x,v,12,11,shade).r(x-13,v,27,16,shade).vl(x,v-16,6,shade).px(x,v-17,gold);
                    for(const d of [-1,1]){
                        const u=x+20*d,b=v-29-(d===1?11:0);
                        a.r(u-2,b,5,v-b+10,shade).r(u-4,b+7,9,2,shade).r(u-3,b+16,7,3,shade);
                        a.poly([[u-3,b],[u,b-8],[u+4,b]],shade).vl(u,b-12,6,shade).px(u,b-13,gold);
                        a.hl(u-2,b+6,4,gold).hl(u-3,b+15,6,'#ffb355');
                    }
                    for(let i=-9;i<=9;i+=3)a.vl(x+i,v+3,3,i%2?gold:'#ed8556');
                }
            }
        }
        g.drawImage(city,-round(t*12),0);
    }
    function tarmac(g,w,h,travel){
        const a=pa(g),y=h-44;
        a.r(0,y,w,44,'#342b40').hl(0,y,w,'#926356').hl(0,y+4,w,'#5b4354');
        for(let i=0;i<120;i++)a.hl((hash2(i,11)*w+w*16-travel)%w,y+3+hash2(i,9)*38,hash2(i,5)*19+2,i%2?'#42344a':'#594052');
        for(let x=-(travel%105);x<w;x+=105)a.r(x,y+32,44,2,'#ab7561').hl(x-3,y+34,44,'#734a51');
        a.r(0,h-6,w,6,night).hl(0,h-7,w,'#855954');
    }
    // A right-facing Cairo cab. Distance turns the wheels. The rear door
    // pivots about the front sill, then shuts behind the chosen character.
    function cab(g,x,y,d,open=0,brake=false){
        const a=pa(g);
        g.save();g.translate(round(x),round(y));
        a.ell(0,2,87,5,'#0f1121d6');
        a.poly([[61,-18],[221,-9],[235,8],[64,-10]],'#ffe69537');
        halo(g,130,1,89,'#ffd671',.53,.12);
        a.poly([[-67,-22],[-53,-25],[-34,-44],[18,-44],[42,-26],[64,-24],[69,-19],[69,-3],[-68,-3]],night);
        a.poly([[-63,-22],[-51,-24],[-32,-42],[17,-42],[42,-25],[63,-23],[66,-19],[66,-9],[-64,-8]],'#d4b9a2');
        a.poly([[-47,-24],[-31,-41],[16,-41],[39,-24]],'#29324a');
        a.poly([[-41,-26],[-30,-39],[-7,-39],[-7,-26]],open>.25?night:'#465b74');
        a.poly([[-3,-26],[-3,-39],[15,-39],[32,-26]],'#52748a');
        a.line(-3,-38,12,-38,'#b7d5d7').line(18,-36,27,-29,'#819da4');
        for(const k of [10,-24]){
            if(k<0 && open>.25)continue;
            a.ell(k,-33,4,4,night).r(k-4,-30,9,6,night).vl(k+4,-34,3,'#ce8760');
        }
        a.line(14,-28,22,-27,ink).r(24,-29,4,6,night).hl(-33,-44,53,ivory);
        a.r(-13,-50,24,7,ink).r(-12,-49,22,5,'#ffab37').hl(-11,-49,20,ivory);
        for(let i=-9;i<=6;i+=3)a.r(i,-47,2,2,'#884425');
        a.r(-65,-23,130,15,'#e7d3b9').hl(-64,-23,127,ivory).hl(-65,-9,129,'#a3867d');
        a.r(-65,-17,131,4,'#22243a');
        for(let i=-63;i<=62;i+=6)a.r(i,-17,3,2,'#b1998d').r(i+3,-15,3,2,'#b1998d');
        for(const k of [-6,29])a.vl(k,-23,15,'#846f70').hl(k-31,-21,6,'#493549');
        a.r(-69,-17,6,5,'#e44131').hl(-69,-17,6,brake?'#ffdf89':'#ff8760');
        halo(g,-68,-14,19,'#ff4731',brake?.94:.32);
        a.r(61,-20,7,6,ivory).r(66,-14,3,4,'#ff8e2e');
        halo(g,65,-17,28,'#ffdb6f',.83);
        for(const s of [-1,1]) {
            a.r(s*65-5,-9,11,4,night).hl(s*65-4,-9,9,'#b2a7b0');
            const u=s*43;
            a.ell(u,-8,12,12,'#0b0c18').ell(u,-8,8,8,'#454960').ell(u,-8,6,6,'#838095').ell(u,-8,4,4,'#302e48');
            for(let i=0;i<5;i++){
                const f=d/12+i*2*PI/5;
                a.r(u+round(cos(f)*5)-1,-9+round(sin(f)*5),2,2,'#d7c2a8');
            }
            a.ell(u,-8,2,2,'#9f9da5');
        }
        if(open>0) {
            const u=round(-37+open*14),v=round(open*12);
            a.r(-33,-23,26,15,'#171626').poly([[u,-39+v],[-7,-40],[-7,-8],[u,v-8]],night);
            a.poly([[u+2,-37+v],[-9,-38],[-9,-26],[u+2,v-26]],'#62798c');
            a.poly([[u+1,-23+v],[-7,-23],[-7,-9],[u+1,v-9]],'#b69788');
            a.line(u+1,-23+v,-7,-23,ivory).line(u+1,-17+v,-7,-17,ink);
        }
        g.restore();
    }
    function drive(g,w,h,t){
        const a=pa(g),d=round(t*147),v=h-44;
        Cairo(g,w,h,t);
        a.r(0,v-9,w,10,ink).hl(0,v-9,w,'#99646a');
        for(let x=-(d%72);x<w;x+=72)a.r(x,v-14,4,16,night).r(x,v-12,4,3,gold);
        for(let x=round(220-(d*.84%225))-225;x<w+50;x+=225){
            a.r(x-2,v-115,5,122,ink).hl(x-10,v-106,22,ink).line(x,v-90,x+13,v-111,ink);
            a.line(x,v-109,x+14,v-115,ink).hl(x+12,v-115,14,ink).hl(x+14,v-114,11,ivory);
            halo(g,x+18,v-112,36,'#ffa342',.66);
            a.poly([[x+13,v-113],[x+22,v-113],[x+56,v],[x-7,v]],'#fdb15910');
        }
        tarmac(g,w,h,d);
        cab(g,w*(.29+.086*t),h-24+round(.6*sin(t*17)),d);
        for(let i=0;i<16;i++){
            const q=(hash2(i,4)+t*1.6)%1;
            a.hl(w*(.29+.086*t)-54-98*q,h-23-q*hash2(i,8)*11,5+i%7,'#efc1925f');
        }
    }
    function call(g,w,h,t,I){
        const a=pa(g),x=w>>1,y=h>>1;
        Cairo(g,w,h,t);
        a.r(0,0,w,h,'#10173067').r(0,0,w,13,night).hl(0,13,w,'#554059');
        for(let u=-(round(t*90)%148);u<w;u+=148){
            a.r(u,0,4,h,ink).hl(u-7,16,28,night).hl(u+9,17,10,ivory);
            halo(g,u+13,19,25,'#fc9852',.61);
        }
        a.poly([[x-123,10],[x-103,10],[x-141,y+41],[x-169,y+41]],night);
        a.r(0,y+17,w,y,night).hl(0,y+17,w,'#7d5263').r(0,y+23,w,24,'#35273e');
        a.r(0,y+27,w,7,'#292139').hl(0,y+34,w,'#56364a');
        // Luggage and the sealed appointment letter in the back seat.
        const ux=x-166,uy=y-63;
        a.r(ux-13,uy+6,206,153,night).r(ux-10,uy+9,200,151,'#6b3c38').hl(ux-8,uy+9,196,'#cd8954');
        a.r(ux-6,uy+1,165,143,'#795040').r(ux-5,uy+2,164,141,'#bf9265');
        a.r(ux,uy,162,138,'#e3c696').r(ux+1,uy+1,159,136,'#fae2b2').hl(ux,uy,160,ivory);
        a.r(ux+5,uy+5,152,128,'#b59067').r(ux+6,uy+6,150,126,'#f7dca6');
        wingedSun(g,ux+81,uy+17,29);
        label(g,'MINISTRY OF ANTIQUITIES',ux+81,uy+31,'#533747','center',142);
        a.hl(ux+12,uy+46,138,'#b59067');
        label(g,'Giza Western Field',ux+16,uy+53,'#703833');
        label(g,'Acting director',ux+16,uy+71,'#785342');
        label(g,'Dr. '+Game.player.name,ux+16,uy+86,'#183455','left',102);
        a.hl(ux+16,uy+101,110,'#ba9567');
        label(g,'Effective tonight',ux+16,uy+108,'#703833');
        a.ell(ux+138,uy+94,16,16,'#a33b36').ell(ux+138,uy+94,14,14,'#f5cb88').ell(ux+138,uy+94,12,12,'#a33b36');
        GLYPHS[1](a,ux+135,uy+89,ivory);
        // As the player puts in the call, their reflection catches the
        // window. It uses the finished appearance, including accessories.
        const size=132;
        g.save();g.globalAlpha=.51;
        GizaPortraits.draw(g,x+54,y-87,size,'__player__',false,'tense',t,true);g.restore();
        a.r(x+54,y+45,size,3,night);
        const q=round(43*(1-ease(t*1.7))),u=x+11,v=y-79+q;
        const skin=I.look().skinCol;
        a.poly([[u+5,v+100],[u+68,v+58],[u+109,v+83],[u+169,h],[u+23,h]],mix(skin[1],'#342039',.58));
        for(let i=0;i<4;i++)a.ell(u+95+i%2,v+77+15*i,14,9,'#371f32').ell(u+94,v+76+15*i,13,8,skin[1]).hl(u+95,v+71+15*i,8,skin[0]);
        a.r(u,v+4,99,156,night).r(u+4,v,91,164,night).r(u+4,v+3,91,158,'#67637c').r(u+5,v+5,89,155,night);
        a.r(u+8,v+12,83,140,'#19304a').hl(u+9,v+12,81,'#537891').hl(u+39,v+7,21,'#4c516a');
        a.hl(u+32,v+156,35,'#716787');
        const no=t>=4.25, sx=u+49,sy=v+57;
        label(g,'20:24',u+13,v+16,'#afc9d1');
        for(let j=0;j<4;j++)a.vl(u+74+j*3,v+25-j*2,1+j*2,mint);
        if(!no && !reduced())for(const k of [0,.5]){
            const e=(t*.85+k)%1;
            a.ell(sx,sy,19+round(e*10),19+round(e*10),'#27505c');
            a.ell(sx,sy,18+round(e*10),18+round(e*10),'#19304a');
        }
        a.ell(sx,sy,20,20,mint).ell(sx,sy,18,18,'#284661');
        const m=SCENES[2],sh=m.sh||(m.sh=personSheet(LOOKS.miriam));
        bigSprite(g,sh.frames[DIR.down][0],sx-16,sy-16,1);
        label(g,'Dr. Miriam',sx,v+82,ivory,'center');label(g,'Hale',sx,v+95,ivory,'center');
        label(g,no?'No answer':'Calling',sx,v+113,no?'#ffc286':mint,'center');
        a.ell(sx,v+138,9,9,'#e34e4b').hl(sx-5,v+136,11,ivory).hl(sx-5,v+137,11,ivory);
        a.r(sx-6,v+137,4,3,ivory).r(sx+3,v+137,4,3,ivory);
        halo(g,sx,sy,77,'#62f5db',.1);
    }
    function lamp(g,x,y,t){
        const a=pa(g);
        a.ell(x,y-8,5,7,night).ell(x,y-8,4,6,'#89533c');
        a.r(x-6,y-9,13,18,night).r(x-5,y-8,11,14,'#a34e29').r(x-4,y-7,9,12,'#ffb945');
        a.r(x-3,y-6,6,10,'#fff4b0').r(x-7,y+6,15,3,night).hl(x-6,y+6,11,'#db8141');
        a.r(x-8,y-11,17,3,night).hl(x-6,y-10,10,gold);
        a.line(x-4,y-6,x+4,y+4,'#cc7032').line(x+4,y-6,x-4,y+4,'#cc7032');
        halo(g,x,y,40,'#ff8a25',.62+.07*sin(t*11));
        halo(g,x,y,15,'#ffdc5b',.71);
        a.r(x-1,y-4,3,7,ivory);
    }
    function skyline(g,w,h,t) {
        // Paint the panorama at full logical resolution under both shots.
        GizaSkyline.draw(g,w,h+7,t);
    }
    function gate(g,w,h,t,I){
        const a=pa(g),cx=w>>1;
        skyline(g,w,h,t);
        tarmac(g,w,h,0);
        // The brass light over the gate and its loops of cloth pennants.
        const p=cx+132,b=h-47;
        a.r(p-5,b-96,10,99,night).vl(p-4,b-95,94,'#91514b').vl(p+4,b-95,95,'#725567');
        a.r(p-23,b-96,32,5,night).hl(p-22,b-96,28,'#b0774f').line(p-6,b-81,p-17,b-92,'#91514b');
        a.vl(p-19,b-92,7,night);
        lamp(g,p-19,b-73,t);
        for(let i=5;i<w-p+6;i++){
            const yy=b-86+round(sin(i*.015)*21);
            a.px(p+i,yy,ink);
            if(i%14===11){
                const u=p+i,z=round(sin(t*2+i)*2);
                a.poly([[u-6,yy-1],[u+6,yy+2],[u+z,yy+15]],i%28===11?'#eb8555':'#43928e');
            }
        }
        a.r(p-24,b-47,67,24,night).r(p-22,b-45,63,20,'#225663').hl(p-22,b-45,63,gold);
        label(g,'GIZA',p+10,b-42,gold,'center');
        const d=1-(1-clip(t/1.44))**2;
        const x=cx-100-154*(1-d),y=h-27;
        const open=ease((t-1.45)*2.7)-ease((t-2.47)*3);
        cab(g,x,y,154*d,open,t>1.05);
        const move=ease((t-1.85)/2.55);
        if(t>1.80){
            const px=round(x-20+move*105),py=round(h-14-14*(1-ease((t-1.8)*2)));
            const step=move>=1?0:[1,0,2,0][floor(move*13)%4];
            const k=ease((t-1.8)*3);
            g.save();g.globalAlpha=k;
            a.ell(px,py,21,4,'#0d1228a4');
            bigSprite(g,I.preview().frames[DIR.right][step],px-32,py-61,2);
            g.restore();
        }
        const walk=ease((t-2.4)/2.3),rx=round(cx+88-44*walk),ry=h-23;
        const frame=walk===0||walk===1?0:[0,1,0,2][floor(walk*8)%4];
        rais=rais||personSheet(LOOKS.rais);
        a.ell(rx,ry,21,4,'#0d1228a4');
        bigSprite(g,rais.frames[DIR.left][frame],rx-32,ry-61,2);
        const lift=round(23*ease((t-3.7)/.8)),lx=rx-20,ly=ry-15-lift;
        a.line(rx-10,ry-31,lx,ly-14,'#e9d5b5').line(rx-9,ry-31,lx,ly-13,ivory);
        a.line(rx-8,ry-31,lx,ly-12,'#e9d5b5').r(lx-2,ly-16,5,4,'#c27b46');
        lamp(g,lx,ly,t);
        for(const r of [-1,1]){
            const u=rx+11+r*6;
            a.line(rx+11,ry-28,u,ry-17,ink).r(u-4,ry-17,9,13,night).r(u-3,ry-16,7,10,'#955847');
            a.r(u-8,ry-10,13,7,night).r(u-7,ry-10,10,4,'#a6673e').hl(u-6,ry-9,4,ivory);
        }
        halo(g,lx,ry+1,73,'#ed8a36',.52,.12);
    }
    function foreman(g,w,h,t) {
        const a=pa(g),cx=w>>1, k=h>224?2.6:2.25;
        skyline(g,w,h,t);
        a.r(0,0,w,h,'#1c123366');
        // Two-shot from the rear window as the cab turns away.
        const y=round(h-80*k),x=cx+8;
        GizaPortraits.draw(g,x-179,h-166,166,'__player__',false,'tense',t);
        GizaPortraits.draw(g,x-11,y,round(80*k),'Rais Abdallah',t<2.88 && !reduced(),'warm',t,true);
        halo(g,cx+3,h-32,109,'#f5913d',.35);
        g.save();g.translate(cx-6,h-34+round(sin(3*t)*1.5));g.scale(3,3);lamp(g,0,0,t);g.restore();
        a.r(0,h-7,w,7,night).hl(0,h-8,w,'#876361');
    }
    const shots=[
        {title:'CAIRO   ·   WEDNESDAY',who:'Taxi driver',duration:5.3,still:2.4,paint:drive,
            text:'“All the way to the dig? Better call ahead, Doctor. It’s dark up there.”'},
        {title:'ON THE PLATEAU ROAD',who:()=> 'Dr. '+Game.player.name+'   ·   Acting director',duration:5.9,still:4.6,paint:call,
            text:'The Ministry sent you to replace a woman who vanished four nights ago. The number they gave you is hers.'},
        {title:'GIZA   ·   20:30',who:'Taxi driver',duration:5.5,still:5,paint:gate,
            text:'“No answer? I’ll keep the lights on till somebody comes.”'},
        {title:'WESTERN FIELD SURVEY',who:'Rais Abdallah   ·   Foreman',duration:3.85,still:2.5,paint:foreman,
            text:'“You can go now, brother. I’ll see the doctor in.”'}
    ];
    // Trigger short cues from elapsed time, never from queued callbacks.
    // A skip, slow frame, or paused scene cannot leave a ringing telephone.
    function cues(i,old,t){
        if(!Sfx.on || !Game.set.volume)return;
        const at=n=>old<n&&t>=n;
        if(i===0 && [0.06,1.2,2.4,3.6,4.8].some(at))Sfx.tone(70,1.5,'triangle',.049,101);
        if(i===1){
            if([.85,2.67].some(at)){
                Sfx.tone(425,1.3,'sine',.038);
                Sfx.tone(441,1.3,'sine',.026);
            }
            if([4.25,4.48].some(at))Sfx.tone(395,.17,'sine',.043,349);
        }
        if(i===2){
            if(at(.09))Sfx.tone(120,1.6,'triangle',.083,49);
            if(at(1.52))Sfx.tone(254,.22,'triangle',.06,143);
            if(at(2.8)){
                Sfx.tone(111,.41,'triangle',.11,49);Sfx.tone(623,.13,'triangle',.035,140);
            }
            if(at(4.31))Sfx.tone(1388,.35,'sine',.019,1213);
        }
    }
    function update(I,dt,input){
        if(input.back)return Game.fadeTo(()=>Game.newGame());
        if(input.left && I.oi>0){
            I.oi--;I.t=0;I.paused=false;
            return;
        }
        if(input.ok || input.enter){
            if(I.oi===shots.length-1)return Game.fadeTo(()=>Game.newGame());
            I.t=0;I.oi++;I.paused=false;
            return;
        }
        // Duration belongs to the animation. Leave its finished frame and
        // the whole caption visible until the reader chooses to move on.
        const s=shots[I.oi];
        if(I.t>=s.duration)return;
        if(input.phone)I.paused=!I.paused;
        if(!I.paused) {
            const next=min(s.duration,I.t+dt);
            cues(I.oi,I.t,next);
            I.t=next;
        }
    }
    function draw(g,I){
        const shot=shots[I.oi],a=pa(g),w=Game.VW,h=Game.VH,small=w<352;
        const mid=w>>1,head=small?34:25,pad=min(16,max(6,w>>5));
        const lines=Txt.wrap(shot.text,w-2*pad),caption=h-28-13*lines.length;
        const maxH=max(40,caption-head);
        const k=min(w/348,maxH/200,1.35);
        const outerW=round(w/k),outerH=min(273,round(maxH/k)),top=head+round((maxH-k*outerH)/2);
        const t=reduced()?shot.still:I.t;
        g.save();g.imageSmoothingEnabled=false;
        a.r(0,0,w,h,night);
        g.save();g.translate(0,top);g.scale(w/outerW,k);
        g.beginPath();g.rect(0,0,outerW,outerH);g.clip();
        shot.paint(g,outerW,outerH,t,I);
        if(!reduced() && I.oi && !I.paused && I.t<.17){
            g.globalAlpha=1-clip(I.t/.17);a.r(0,0,outerW,outerH,night);
        }
        g.restore();
        label(g,shot.title,pad,small?2:6,gold,'left',w-pad*2);
        const buttons=w-2*pad-(small?0:Txt.width(shot.title)+8);
        const next=I.oi===shots.length-1?'Start':'Next';
        const back=I.oi?'← Back   ':'';
        const pause=I.paused?'P Resume   ':I.t>=shot.duration||reduced()?'':'P Pause   ';
        const prompts=[back+pause+'ESC Skip   ENTER / SPACE '+next,
            back+pause+'ESC Skip   ENTER '+next,back+'ESC Skip   ENTER '+next,'ESC Skip   ENTER '+next];
        const help=prompts.find(str=>Txt.width(str)<=buttons)||'ENTER '+next;
        label(g,help,w-pad,small?17:6,mint,'right',buttons);
        a.hl(0,top-1,w,'#8a6951').hl(0,caption,w,'#82624e');
        // Discrete scene markers, not a countdown to the next caption.
        for(let i=0;i<shots.length;i++)a.hl(mid-24+i*13,caption,10,i===I.oi?mint:gold);
        const who=typeof shot.who==='string'?shot.who:shot.who();
        label(g,Txt.width(who)>w-8?who.split('   ·')[0]:who,mid,caption+5,mint,'center',w-8);
        lines.forEach((line,i)=>label(g,line,mid,caption+20+13*i,ivory,'center'));
        g.restore();
    }
    return {draw,update,Cairo,label,halo,tarmac,cab};
})();
