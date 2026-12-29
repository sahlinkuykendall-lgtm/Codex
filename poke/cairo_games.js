// Cairo • The gates and the margin. Inventory and time stay with the host.
// Write outcomes only at the handoff. A miss still leaves both landing choices.
const CairoGames = (() => {
    const {min,max,abs,round,floor,sin,PI}=Math;
    const label=(...args)=>GizaArrival.label(...args), halo=(...args)=>GizaArrival.halo(...args);
    const ink='#0b1125', blue='#16243d', gold='#ffce7c', light='#fff5d8',
        green='#88f3d6', silver='#c1d1e3', rose='#ff967d', copper='#ba7851';
    const clamp=(n,a,b)=>max(a,min(b,n));
    const step=I=>+(!!(I.right||I.down))-+(!!(I.left||I.up));
    function card(A,x,y,w,h,c=ink,b='#475472'){
        A.r(x+2,y+3,w,h,'#080a1e72').r(x,y,w,h,b).r(x+1,y+1,w-2,h-2,c);
        for(const u of [x,x+w-1])for(const v of [y,y+h-1])A.px(u,v,ink);
    }
    function diamond(A,x,y,r,c){
        for(let i=-r;i<=r;i++)A.hl(x-r+abs(i),y+i,2*(r-abs(i))+1,c);
    }
    function header(A,title,detail){
        A.r(0,0,480,25,ink).hl(0,24,480,'#835b48');
        diamond(A,14,12,5,copper);diamond(A,14,12,2,gold);
        label(A.g,title,27,5,gold,'left',231);
        label(A.g,detail,466,5,silver,'right',202);
    }
    function footer(A,help,skip='ESC   Assist'){
        A.r(0,246,480,24,ink).hl(0,246,480,'#50506a');
        label(A.g,help,14,251,green,'left',skip?333:450);
        label(A.g,skip,466,251,silver,'right',100);
    }
    // Cache two independent planes of the skyline. The foreground has
    // different silhouettes according to the street the player chose.
    let sky,houses,boy,rider;
    function district(){
        const [bg,g]=mk(660,216),a=pa(g),R=rng('Muizz');
        sky=bg;
        const dusk=g.createLinearGradient(0,23,0,165);
        ['#162347','#484576','#cb697c','#ffb079'].forEach((c,i)=>dusk.addColorStop(i/3,c));
        a.r(0,0,660,216,dusk);
        for(let i=0;i<140;i++)a.px(R()*660,R()*92,R()>.82?light:'#c3d8ff91');
        halo(g,366,65,57,'#fbedc8',.33);
        a.ell(366,65,16,16,'#fff3c6').ell(371,57,14,14,'#484577');
        for(let i=0;i<86;i++)a.hl(R()*660,79+R()*60,10+R()*45,'#ffc59545');
        for(let k=0;k<3;k++){
            const stone=['#9c576d','#684763','#362d4d'][k];
            for(let x=0;x<660;){
                const y=round(133+k*15-26*R()),w=12+floor(31*R());
                if(R()>.72)a.ell(x+12,y,11,14,stone).vl(x+12,y-20,8,stone);
                a.r(x,y,w,120,stone).hl(x,y,w,'#feb47b99');
                for(let u=x+3;u<x+w-2;u+=5)for(let v=y+5;v<178;v+=7)
                    if(R()>.47)a.r(u,v,2,3,R()>.2?'#ffb767':'#ed8e69');
                x+=w;
            }
        }
        function tower(x,y,c){
            a.vl(x,y,18,ink).ell(x,y+11,4,7,c).r(x-5,y+16,11,85,c);
            for(let k=0;k<3;k++){
                const z=y+19+k*19,r=5+2*k;
                a.r(x-r,z,r*2+1,25,c).vl(x-r,z,19,copper).vl(x+r-2,z,19,'#16193695');
                for(let u=x-r+2;u<x+r-1;u+=3)a.vl(u,z+4,6,'#eca670');
                a.r(x-r-3,z+11,2*r+7,4,c).hl(x-r-3,z+11,2*r+7,'#e2956c').hl(x-r-2,z+15,2*r+5,ink);
            }
            a.r(x-1,y+3,3,3,gold);
        }
        tower(76,42,'#483252');tower(164,62,'#74445d');tower(302,77,'#6c425f');
        for(const x of [421,501])tower(x,40,'#342a45');
        a.r(410,120,102,65,'#342a45');
        for(let i=410;i<512;i+=7)a.r(i,116,4,6,'#342a45');
        a.ell(461,153,21,27,'#b76c7c').r(440,151,43,31,'#b76c7c');
        const [fg,h]=mk(1250,216),p=pa(h);
        houses=fg;
        for(let x=-17;x<1250;x+=112){
            const y=floor(98+R()*42);
            p.r(x,y,75,118,'#28263f').r(x+55,y,20,118,'#191d36').r(x-3,y,81,4,ink)
                .hl(x-3,y,81,'#df9569').r(x+8,y-9,19,9,'#242039').vl(x+11,y-22,14,ink);
            for(let v=y+12;v<191;v+=32)for(let u=x+5;u<x+54;u+=17){
                const lit=R()>.35;
                p.r(u-1,v-3,13,24,ink).r(u,v,11,18,lit?'#b7574c':'#3f4965')
                    .ell(u+5,v,5,4,lit?'#f5a45b':'#3f4965').r(u,v,11,8,lit?'#ffc567':'#455574')
                    .vl(u+5,v-4,23,ink).hl(u,v+5,11,ink).r(u-2,v+18,15,2,'#74434e');
                for(let i=0;i<5;i++)p.vl(u+i*2,v+11,7,'#1c192d');
            }
        }
        boy=personSheet({skin:4,head:'cap',headCol:CLOTH.red,top:CLOTH.ochre,topKind:'jacket',legs:CLOTH.navy,shoe:'#b14739'});
        rider=personSheet({...LOOKS.hamid,head:'cap',headCol:CLOTH.navy,top:CLOTH.navy});
    }
    function street(A,s,route,dist,t){
        if(!sky)district();
        const g=A.g;
        g.drawImage(sky,-round(dist*.095),0);
        g.drawImage(houses,-round(dist*.44),0);
        const roof=route==='roof', dye=route==='dye';
        for(let i=-1;i<12;i++){
            const x=154*i-round(dist*.74);
            if(x>480||x<-154)continue;
            const y=62+(i%3)*11;
            A.line(x,y,x+77,y+18,ink).line(x+77,y+18,x+154,62+((i+1)%3)*11,ink);
            for(let k=1;k<=5;k++){
                const u=x+13*k,v=y+3*k;
                if(dye){
                    const drop=36+(k%3)*11;
                    A.r(u-6,v,12,drop,['#31537b','#287f8b','#963859'][k%3])
                        .r(u-4,v+1,3,drop,'#fff2be2e').hl(u-6,v+drop-5,12,gold);
                }else{
                    A.vl(u,v,5,ink).ell(u,v+6,2,2,k%2?gold:'#f38157');
                }
            }
            const z=y+31;
            A.vl(x+77,y+18,8,ink).ell(x+77,z,6,8,ink).r(x+73,z-4,9,10,'#f3753e')
                .r(x+75,z-4,4,9,'#ffef98').hl(x+71,z-6,13,ink).vl(x+77,z+7,6,ink);
            halo(g,x+77,z,34,'#ff9341',.38+.04*sin(t*4+i));
            if(!roof){
                const tone=dye?'#237582':route==='yard'?'#5e7080':i%2?'#ad4457':'#267883';
                A.r(x,152,119,46,ink).r(x+4,154,109,38,'#59354b');
                for(let j=0;j<12;j++){
                    const b=x+j*10;
                    A.r(b+2,133,10,22,tone).r(b+2,133,3,22,'#ffffff30')
                        .ell(b+6,155,5,4,tone).hl(b+2,151,10,'#ecb379')
                        .r(b+3,174+(j%3)*3,7,14,j%2?'#c26a51':'#e89d61');
                }
                A.r(x+3,185,113,10,'#633a3f').hl(x+2,185,115,'#f4ae68');
            }
        }
        A.r(0,190,480,58,roof?'#463046':'#403148').hl(0,190,480,'#ffbc74').hl(0,191,480,'#cf714f');
        for(let row=0;row<5;row++){
            const y=194+row*9;
            A.hl(0,y,480,'#201c30');
            for(let x=-round(dist%35)-row%2*18;x<480;x+=35)
                A.vl(x,y,9,'#201c30').hl(x+1,y+1,33,row?'#73505a':'#ac7465').hl(x+9,y+3,9,'#fab06920');
        }
    }
    function runner(A,sheet,x,y,t,small=false,carry=false,low=false){
        const size=small?1.23:1.6,g=A.g;
        const tile=GizaArt.preview(sheet||rider,DIR.right,low?'sneak':t?'run':'idle',floor(t*17)%12);
        A.ell(x,191,small?13:17,3,'#0a10228f');
        g.drawImage(tile,round(x-size*22),round(y-size*(low?30:36)),round(size*44),round(size*(low?34:40)));
        if(carry){
            A.line(x+5,y-28,x-13,y-17,ink).r(x-19,y-19,16,13,ink).r(x-18,y-18,14,10,'#99503b')
                .r(x-18,y-18,14,5,'#d48f49').r(x-13,y-15,3,4,gold);
        }
    }
    function wheels(A,x,y,r){
        A.ell(x,y,r,r,ink).ell(x,y,r-3,r-3,'#8994a8').ell(x,y,2,2,blue);
    }
    function scooter(A,x){
        const y=180;
        A.ell(x,y+11,30,3,'#0a0e21a9');
        for(const u of [x-15,x+15])wheels(A,u,y+2,8);
        A.r(x-24,y-10,25,11,'#963748').r(x-20,y-12,20,4,ink).r(x-1,y-1,13,3,'#c45046')
            .line(x+15,y,x+8,y-18,ink).r(x+8,y-16,8,14,'#e96642').r(x+12,y-16,5,5,light);
        const pose=GizaArt.preview(rider,DIR.right);
        A.g.drawImage(pose,8,4,28,24,x-20,y-39,36,29);
        A.line(x-3,y-19,x+11,y-16,blue).r(x-4,y-12,8,11,ink);
        halo(A.g,x+17,y-13,21,gold,.35);
    }
    function van(A,x,truck){
        const tone=truck?'#298a92':'#c58451',y=159;
        A.r(x+9,y-18,truck?75:49,21,ink).r(x+11,y-16,truck?71:45,18,tone)
            .r(x+13,y-13,18,12,'#34405b').r(x+35,y-13,18,12,'#34405b')
            .line(x+17,y-12,x+13,y-6,'#7e90a2').r(x,y,85,23,ink)
            .r(x+2,y+1,81,18,tone).hl(x+2,y+1,81,gold).r(x+2,y+11,81,4,'#dac0a0')
            .r(x+2,y+4,5,5,rose).r(x+75,y+4,8,6,light).r(x+31,y+5,5,2,ink);
        for(const u of [x+16,x+67])wheels(A,u,181,9);
        halo(A.g,x+81,165,30,gold,.35);
    }
    const routes={
        roof:['Roofline','Leap the gaps. The boy is making for the twin minarets.',[234,495,762,1020,1276]],
        lane:['Copper market','Follow the calls from the stalls. Vault the produce crates.',[240,520,821,1136]],
        yard:['Delivery yard','A spare helmet changes hands. Cut inside the vans.',[213,482,735]],
        dye:['Dye yard','The dyer spots Marwa’s patch and waves you through.',[223,468,730]]
    };
    function enter(s,phase){
        s.phase=phase;s.age=0;s.pick=0;
    }
    function initChase(s){
        const f=s.c.f;
        s.route=routes[f.ch2_approach]?f.ch2_approach:'lane';
        [s.title,s.intro,s.gates]=routes[s.route];
        s.lead=f.ch2_seat==='door'?93:128;
        s.early=f.ch2_seat==='door'?92:78;
        if(s.c.old?.c1d_crossing==='run')s.early+=10;
        if(s.c.old?.c1d_crossing==='crew'&&s.route==='lane')s.lead-=22;
        s.d=0;s.next=0;s.results=[];s.move=null;
        // The boy demonstrates the move before the player reaches the hazard.
        s.overhead={roof:[1,3],lane:[1,2],yard:[0,2],dye:[1]}[s.route];
        s.clean=true;
        s.still=s.reduced;
        enter(s,'ready');
    }
    function bypass(s){
        s.clean=false;s.skip=true;enter(s,'horn');
    }
    function chaseInput(s,dt,I){
        if(s.phase==='rescue'){
            if(step(I)){s.pick=1-s.pick;Sfx.move();}
            if(I.ok){
                s.c.f.ch2_chase=s.clean?'clean':'lower';
                s.c.f.ch2_rescue=s.pick?'bag':'boy';
                finish(s);
            }
            return;
        }
        if(I.back){if(s.phase==='horn')enter(s,'rescue');else bypass(s);return;}
        if(s.phase==='ready'){
            if(step(I)){s.still=!s.still;Sfx.move();}
            if(I.ok){enter(s,'run');Sfx.ok();}
            return;
        }
        if(s.phase==='horn'){
            if(!s.honk&&s.age>=.4){Sfx.tone(192,.4,'square',.035);Sfx.tone(231,.43,'triangle',.04);s.honk=true;}
            if(I.ok){enter(s,'rescue');Sfx.ok();}
            return;
        }
        if(s.phase==='turn'){
            if(step(I)){s.pick=1-s.pick;Sfx.move();}
            if(I.ok){
                if(s.pick===0&&!s.c.f.ch2_phones){s.clean=false;s.blocked=true;}
                if(s.pick===1)s.lead+=17;
                enter(s,'run');Sfx.ok();
            }
            return;
        }
        const gate=s.gates[s.next],low=s.overhead.includes(s.next);
        if(s.still){
            s.d=gate-51;
            if(!I.ok&&!(low&&I.down))return;
            s.d=gate+62;s.results.push(true);
        }else{
            const before=s.d;
            s.d+=min(dt,.1)*(s.route==='roof'?137:120);
            // Sample the entire frame. Accept a corrected input until the
            // player clears the marker, even if the first press was wrong.
            if(s.d>=gate-s.early-16&&before<=gate+8&&!s.move&&(I.ok||I.down||I.up)){
                if(low?I.down:I.ok||I.up){
                    s.move={low,from:min(s.d,gate-28),to:gate+46};
                    Sfx.tone(330,.15,'triangle',.04,780);
                }else s.wrong=true;
            }
            if(before<=gate+8&&s.d>gate+8){
                s.results.push(!!s.move);
                if(!s.move){
                    s.clean=false;s.lead+=12;s.stumble=gate;
                    Sfx.bump();
                }else Sfx.tick();
            }
            if(s.d<gate+62)return;
        }
        s.move=null;s.wrong=false;
        s.next++;
        if(s.next===s.gates.length)enter(s,'horn');
        else if(s.next===2)enter(s,'turn');
    }
    function jumpHeight(n){
        return n>0&&n<112?round(48*sin(PI*n/112)):0;
    }
    function obstacle(A,x,route,low){
        if(low){
            // Hanging rugs. The hem sits above a crouched head.
            A.vl(x-19,99,17,ink).vl(x+19,99,17,ink).r(x-23,111,47,4,ink).hl(x-22,112,45,gold);
            const c=route==='dye'?'#224481':'#7d1f46';
            A.r(x-18,114,37,35,ink).r(x-17,114,35,33,c);
            for(let u=x-16;u<x+18;u+=4)A.vl(u,148,3,gold).vl(u,115,31,'#fff9c018');
            for(const u of [-13,13])A.vl(x+u,114,32,copper);
            for(const y of [116,143])A.hl(x-16,y,33,gold).hl(x-15,y+2,31,copper);
            diamond(A,x,130,11,gold);diamond(A,x,130,9,'#186074');diamond(A,x,130,6,light);diamond(A,x,130,4,c);
            for(let i=-1;i<=1;i++)A.line(x-6,129+i,x,135+i,light).line(x,135+i,x+6,129+i,light);
        }else if(route==='roof'){
            A.r(x-16,190,32,56,ink).vl(x-17,190,56,copper).vl(x+16,190,56,gold);
            for(let i=0;i<3;i++)A.r(x-12+i*8,203,4,13,'#9c5340').hl(x-12+i*8,203,4,gold);
            for(const u of [x-26,x+16])A.r(u,185,11,6,ink).r(u+1,186,9,4,copper).hl(u+1,186,9,gold);
        }else if(route==='dye'){
            for(let i=0;i<3;i++){
                const y=181-i*7,u=x-17+i*2;
                A.r(u-1,y-1,36,10,ink).r(u,y,34,7,['#3b91a2','#bd3b56','#be7441'][i])
                    .hl(u,y,34,light).r(u+6,y,3,7,gold).r(u+25,y,3,7,gold).hl(u+2,y+5,30,'#461d49a0');
                A.ell(u,y+3,4,4,ink).ell(u,y+3,3,3,light).ell(u,y+3,2,2,copper).px(u,y+3,ink);
            }
        }else if(route==='yard'){
            for(let i=0;i<2;i++){
                const u=x-19+i*7,y=176-i*13;
                A.r(u,y,32,15,ink).r(u+1,y+1,30,12,'#b47954').hl(u+1,y+1,30,gold)
                    .r(u+13,y+1,4,12,'#62403a').r(u+21,y+4,8,6,light).hl(u+22,y+6,6,copper);
            }
            wheels(A,x-14,186,5);wheels(A,x+13,186,5);
        }else{
            A.r(x-17,171,34,20,ink);
            for(let i=0;i<8;i++){
                const u=x-13+(i%5)*6+(i>4?5:0),y=i>4?166:171;
                A.ell(u,y,4,4,ink).ell(u,y,3,3,i%2?'#ed7842':'#ecb341').px(u-1,y-1,light).hl(u+1,y-4,3,green);
            }
            for(let i=0;i<3;i++)A.r(x-16,173+i*6,32,5,'#ac6644').hl(x-16,173+i*6,32,gold);
            for(const u of [x-13,x+10])A.r(u,173,3,17,'#633842').px(u+1,175,gold);
        }
    }
    function arrow(A,x,y,dir,c){
        const g=A.g;
        g.save();g.translate(x,y);g.rotate(dir==='up'?0:dir==='down'?PI:dir==='left'?-PI/2:PI/2);
        A.poly([[0,-9],[9,0],[3,0],[3,8],[-3,8],[-3,0],[-9,0]],c);
        g.restore();
    }
    function choice(A,pick,a,b){
        [a,b].forEach((text,i)=>{
            card(A,13+i*231,213,223,27,i===pick?'#18434d':blue,i===pick?green:'#53647e');
            label(A.g,text,124+i*231,219,i===pick?green:silver,'center',206);
        });
        footer(A,'Arrows   Choose      SPACE   Confirm','');
    }
    function chaseDraw(A,s){
        const g=A.g,f=s.c.f,p=s.phase,still=s.still||s.reduced,t=still?0:s.t;
        const run=p==='run', horn=p==='horn', end=p==='rescue', ready=p==='ready';
        const d=horn||end?1180:round(s.d), x=111;
        street(A,s,end&&s.clean?'roof':horn?'lane':s.route,d,t);
        if(horn){
            for(let i=0;i<10;i++)A.r(210+i*15,183-i*7,150-i*15,7+i*7,'#785157').hl(210+i*15,183-i*7,150-i*15,'#ffcb80');
            van(A,78,false);
            runner(A,rider,84,190,0);
            van(A,241+round(126*clamp((still?2:s.age-.4)/1.1,0,1)),true);
            if(s.age>.35)for(let i=0;i<3;i++)A.line(168,160+i*4,186,153+i*11,gold);
            card(A,15,37,304,49);
            label(g,s.skip?(s.route==='dye'||s.route==='yard'?'You see the rider’s face before you lose the boy.':'The stallholders point you to the lower lane.'):s.blocked?'The men with phones block the stair. You turn back.':s.clean?'You keep pace with the boy up to the last turn.':'You slip. A shopkeeper slams the shutters on the riders.',25,44,gold,'left',284);
            label(g,'Two clicks. Youssef’s Lada stalls. He leans on the horn.',25,63,light,'left',284);
            card(A,12,198,456,40);
            label(g,'A van backs up. The steps to the gate are clear.',24,202,light);
            label(g,s.clean?'You take the stairs two at a time.':'A stallholder waves you through the lower arch.',24,219,green);
            footer(A,'SPACE   Follow the boy to the gate','');
        }else if(end){
            A.r(329,141,164,49,'#844f4a').r(327,136,153,8,'#e0a566').hl(327,136,153,gold);
            for(let i=0;i<4;i++)A.hl(329,147+i*12,151,'#553448');
            A.vl(348,117,27,ink).hl(342,116,7,ink);
            runner(A,s.c.sheet||Game.player.sheet,136,190,0);
            runner(A,boy,320,169,0,true);
            A.line(323,145,345,118,'#ffad43').line(324,146,346,119,'#fde07e');
            const y=still?189:round(142+47*clamp(s.age*2.2,0,1)**2);
            A.r(226,y-13,22,15,ink).r(227,y-12,20,12,'#b56b41').hl(227,y-6,20,gold).r(235,y-7,4,5,gold);
            diamond(A,s.pick?236:319,s.pick?y-25:113,5,green);
            card(A,16,38,296,51);
            label(g,s.clean?'You catch up on the landing.':'You find him inside the lower gate.',28,46,gold);
            label(g,'A sleeve snags on iron. The bag lands between you.',28,66,light,'left',275);
            choice(A,s.pick,'Get him down','Secure the bag first');
        }else{
            const next=s.gates[s.next]-d,low=s.overhead.includes(s.next),boyX=x+s.lead;
            s.gates.forEach((gate,i)=>{
                if(abs(gate-d)<390)obstacle(A,x+gate-d,s.route,s.overhead.includes(i));
            });
            const near=s.gates.findIndex(gate=>abs(gate-d-s.lead)<57),duck=s.overhead.includes(near);
            runner(A,boy,boyX,190-(near>=0&&!duck?jumpHeight(56+d+s.lead-s.gates[near]):0),run?t:0,true,true,duck);
            const trip=d-s.stumble<52,m=s.move,progress=m?(d-m.from)/(m.to-m.from):0;
            runner(A,s.c.sheet||Game.player.sheet,x,190-(m&&!m.low?jumpHeight(progress*112):0)+(trip?4:0),run?t:0,false,false,m&&m.low&&progress<1);
            if(p==='turn'){
                scooter(A,374);
                if(s.route==='dye')A.ell(327,182,10,8,ink).hl(320,178,13,gold);
                card(A,13,37,326,66);
                label(g,s.route==='dye'?'You knock the helmet loose. The rider turns.':s.route==='yard'?'You see the first rider’s face as he turns.':'The rider circles back. The boy cuts down a lane.',24,44,gold,'left',303);
                label(g,'The boy bolts for the gate.',24,62,light);
                label(g,f.ch2_phones?'Those two phones. They’re covering the stair.':'Two men block the stair. The stalls are clear.',24,80,green,'left',303);
                choice(A,s.pick,f.ch2_phones?'Slip behind the men':'Take the near stair','Weave through the stalls');
            }else if(ready){
                card(A,13,36,320,64);
                label(g,s.intro,24,43,gold,'left',297);
                label(g,s.still?'No timer. Press SPACE once for each crossing.':'Run automatically. Act in the green strip.',24,61,light,'left',297);
                label(g,'SPACE   Jump     DOWN   Duck under rugs',24,78,silver);
                card(A,12,199,456,38);
                label(g,s.still?' <   Step by step   >':' <   Run with the boy   >',240,203,green,'center');
                label(g,'LEFT / RIGHT   Change pace',240,218,silver,'center');
                footer(A,'SPACE   Set off','ESC   Lower lane');
            }else{
                const hot=next<=s.early+16&&next>=-8;
                const start=x+next-s.early-16,action=low?'DOWN   Duck':'SPACE   Jump';
                A.r(start,191,s.early+25,5,green).hl(start,191,s.early+25,light);
                for(let u=0;u<3;u++)A.line(x+next-44+u*6,195,x+next-40+u*6,192,ink);
                diamond(A,x,194,5,ink);diamond(A,x,194,3,green);
                if(!m&&!trip&&next>=-8){
                    const u=x+next;
                    card(A,u-26,69,53,23,ink,hot?green:gold);
                    label(g,s.still?'SPACE':low?'DOWN':'SPACE',u,73,hot?green:gold,'center',48);
                    arrow(A,u,103,low?'down':'up',hot?green:gold);
                }
                const cue=s.still?(low?'SPACE   Duck':'SPACE   Jump'):trip?'Lower lane':m?'Clear!':(hot?'Now    ':'Next    ')+action;
                card(A,17,204,188,28,ink,trip?rose:hot||m?green:copper);
                label(g,cue,111,211,trip?rose:hot||m?green:light,'center',180);
                for(let i=0;i<s.gates.length;i++)diamond(A,348+i*23,218,5,i<s.results.length?s.results[i]?green:rose:i===s.next?gold:'#81748b');
                footer(A,s.still?'SPACE   Clear the obstacle':s.wrong?'Try again    '+action:'When green reaches you    SPACE   Jump     DOWN   Duck','ESC   Lower lane');
            }
        }
        header(A,'BAB ZUWEILA',end?'The landing':horn?'Nefertiti’s Engine':s.title+'   /   '+min(s.next+1,s.gates.length)+' of '+s.gates.length);
    }
    // Reproduction only. Keep the two margin fragments separate, split
    // on the pen stroke, until the player registers the corrections.
    const letters={
        M:[17,27,21,21,17,17,17],A:[4,10,17,17,31,17,17],
        P:[30,17,17,30,16,16,16],Q:[14,17,17,31,17,17,14],
        T:[31,4,4,4,4,4,4],O:[14,17,17,17,17,17,14],
        N:[31,17,17,17,17,17,17],K:[17,18,20,24,20,18,17],
        I:[14,4,4,4,4,4,14],C:[14,17,16,16,16,17,14],
        Y:[17,17,10,4,4,4,4]
    };
    function word(A,text,x,y,z,c,lo=0,hi=7){
        for(const l of text){
            for(let j=lo;j<hi;j++)for(let i=0;i<5;i++)if(letters[l][j]&(16>>i))
                A.r(x+i*z,y+j*z,z,z,c);
            x+=z*6;
        }
    }
    const sepia='#583328', red='#ac4932';
    let desk;
    function tabletop(){
        const [img,g]=mk(480,270),A=pa(g),R=rng('Bishoy');
        desk=img;
        A.r(0,0,480,270,'#39262f');
        for(let i=0;i<640;i++)A.hl(R()*480,R()*270,R()*80,'#a6684619');
        for(let i=0;i<7;i++)A.hl(0,i*43,480,'#221c2b').hl(0,i*43+1,480,'#60404a');
        halo(g,175,103,247,gold,.29);
        A.r(23,42,244,201,'#160e2088').r(20,38,244,201,'#aa7048')
            .r(21,36,242,201,'#e1b574').r(19,34,242,201,'#f2d69b');
        for(let i=0;i<3100;i++)A.hl(19+R()*232,34+R()*199,1+R()*10,R()>.5?'#b4582317':'#fff7db4d');
        for(let i=0;i<200;i++)A.vl(19+R()*239,36+R()*178,R()*20,'#a251331b');
        for(let i=0;i<35;i++)A.r(19+R()*236,i%2?34:232,1+R()*7,1+R()*3,'#9b663e80');
        // Blind tooling along the binding, worn corners and two gilt clips.
        for(let y=46;y<225;y+=12){
            diamond(A,26,y,4,'#c18a53');diamond(A,26,y,2,'#734741');
            A.px(26,y,'#f0c578').vl(21,y,12,'#c28454').vl(31,y,12,'#e5b878');
        }
        for(const y of [44,225])A.hl(38,y,215,'#b87849').hl(38,y+2,215,'#dd9e5d');
        for(const x of [44,235])for(const y of [41,228])diamond(A,x,y,3,red);
        A.vl(34,44,181,red).vl(36,44,181,'#b2644d').vl(195,44,181,'#9e643b');
        for(const x of [30,224])A.r(x,31,26,12,'#835032').r(x,31,26,9,'#c9924e')
            .hl(x,33,26,light).r(x+9,31,8,9,'#7a4133').r(x+10,32,6,6,gold);
    }
    // N, Q and C use the Greek forms pi, theta and lunate sigma above.
    const tabs=['OIKOC','TONOC','TOYTO'];
    const entries=['OIKOC','TOY','OIKIA','TO','TON','TOY','OIKOC'];
    // The torn edges share a cut line. Paint the ink on each sheet before
    // the tear is made so that the letter strokes actually join at zero.
    let scraps;
    function tear(){
        const R=rng('two tracings'),edge=[];
        for(let x=0;x<212;x+=3)edge.push(77+round(2*sin(x*.17)+R()*3));
        return [0,1].map(part=>{
            const [sheet,g]=mk(211,160),a=pa(g);
            const c=part?'#f3cf8b':'#ffdf9e';
            for(let x=0;x<211;x++){
                const k=edge[floor(x/3)];
                a.vl(x,part?k:0,part?160-k:k,c).px(x,part?k:k-1,part?'#ffefba':'#bc8758');
                if(x%7===0)a.vl(x,part?k+1:k-6,5,'#b06e422e');
            }
            for(let i=0;i<1200;i++){
                const x=floor(R()*210),y=floor(R()*158);
                if(y<72&&!part||part&&y>83)a.hl(x,y,1+R()*16,R()>.5?'#ab5b351b':'#ffffeb63');
            }
            const y=part?148:11;
            a.hl(9,y,193,'#ac7046').hl(9,y+(part?-2:2),193,'#d59656');
            for(const x of [19,186]){
                a.vl(x,part?edge[floor(x/3)]:58,part?20:edge[floor(x/3)]-58,red);
                a.vl(x+1,part?edge[floor((x+1)/3)]:58,part?20:edge[floor((x+1)/3)]-58,red);
                diamond(a,x,part?98:58,4,red);diamond(a,x,part?98:58,2,c);
                a.hl(x-5,part?93:63,11,red);
                for(let i=0;i<3;i++)a.ell(x-4+i*4,y+(part?-6:6),1,1,'#8e5239');
            }
            const [mask,ctx]=mk(211,160);
            word(pa(ctx),'MAPQA',33,57,5,sepia);
            g.globalCompositeOperation='source-atop';g.drawImage(mask,0,0);
            g.globalCompositeOperation='source-over';
            label(g,part?'IV':'I',105,part?114:28,sepia,'center');
            return sheet;
        });
    }
    function lens(A,s){
        const line=s.phase==='line',col=s.col;
        // The viewer shows the actual row or column under the brass frame.
        card(A,290,114,164,63,'#442732','#bf8559');
        A.r(294,118,156,55,'#f1d39a').hl(298,144,148,'#bc844e');
        if(line){
            word(A,entries[s.row],300,124,2,sepia);
            if(s.row===0||s.row===3)word(A,'MAPQA',382,124,2,red,s.row?4:0,s.row?7:4);
            else A.hl(382,129,42,sepia).hl(388,134,47,sepia);
            label(A.g,'Entry   '+(s.row+1)+' / 7',372,151,sepia,'center');
        }else for(const i of [0,1]){
            label(A.g,i?'IV':'I',309,123+i*27,red,'center');
            word(A,col?'MAPQA':entries[i?3:0],340,124+i*27,2,sepia,col&&i?4:0,col&&!i?4:7);
        }
        for(const x of [291,450])for(const y of [116,172])A.r(x,y,3,3,gold).px(x+1,y+1,copper);
        if(!line)label(A.g,col?'Margin':'Place names',372,180,green,'center');
    }
    function traceInput(s,I){
        const p=s.phase,v=step(I);
        if(p==='read'){
            if(I.ok||I.back){s.c.f.ch2_assisted=!!s.assist;finish(s);}
            return;
        }
        if(I.back){s.assist=true;enter(s,'read');return;}
        if(I.tool){s.hint=!s.hint;return;}
        if(v){
            Sfx.move();s.hint=false;
            if(p==='place'||p==='title')s.pick=(s.pick+3+v)%3;
            if(p==='line')s.row=clamp(s.row+v,0,6);
            if(p==='edge')s.col=v>0?1:0;
            if(p==='fit')s.shift=clamp(s.shift+v,-3,3);
        }
        if(!I.ok)return;
        let next;
        if(p==='title'&&s.pick===1)next='line';
        if(p==='line'&&s.row===0)next='place';
        if(p==='place'&&s.pick===2)next='edge';
        if(p==='edge'&&s.col)next='fit';
        if(p==='fit'&&s.shift===0)next='read';
        if(!next){
            s.hint=true;s.misses++;Sfx.bump();
            // Never finish a puzzle on a second wrong try. ESC is explicit.
            return;
        }
        s.hint=false;s.misses=0;
        if(next==='place')s.row=0;
        enter(s,next);Sfx.get();
    }
    function traceDraw(A,s){
        if(!desk)tabletop();
        const g=A.g,p=s.phase,fit=p==='fit',read=p==='read';
        g.drawImage(desk,0,0);
        const isList=p==='title'||p==='place',row=p==='title'?-1:s.row;
        const copy={
            title:['01   The tracing','Which heading appears seven times on the page?','Compare the third letter. It has two legs.'],
            line:['02   The index','Find the house (OIKOC) with the tops of five letters in the margin.','Look beside the first house, at the top.'],
            place:['03   Place words','OIKOC means house. Which translation fits the marked place?','Look for a house.'],
            edge:['04   The other hand','Which column carries two halves of the same word?','Try the narrow strip along the edge.'],
            fit:['05   The correction','Slide the lower scrap. Join the red strokes on both sides.','Match the torn letters, one notch at a time.'],
            read:['05   A reading',s.assist?'Bishoy steadies the scraps for you. One correction fits both entries.':'Five letters. The same small correction beside two different entries.']
        }[p];
        const reader={wassef:'Wassef’s word cards',foundation:'Foundation translation',bishoy:'Bishoy   /   Greek I'};
        header(A,'THE TWO COLUMNS',reader[s.c.f.ch2_reader]||'St. Mercurius   /   Copy');
        if(fit||read){
            if(!scraps)scraps=tear();
            const offset=read?0:s.shift*9;
            A.r(19,44,242,190,'#39251c98').r(36,57,211,78,'#52283680').r(36+offset,144,211,72,'#52283680');
            g.drawImage(scraps[0],34,54);g.drawImage(scraps[1],34+offset,54);
            if(!offset){
                for(const x of [53,220])diamond(A,x,132,3,'#1c776e');
                // A seal on the copy, never on the original leaf.
                A.ell(212,186,17,15,'#773439').ell(212,184,16,15,'#b33d31').ell(212,184,13,12,'#ec7752').ell(212,184,12,11,'#9e322d');
                diamond(A,212,184,7,gold);diamond(A,212,184,5,'#903235');
                A.r(211,180,3,9,gold).hl(208,183,9,gold);
            }
        }else{
            const R=rng('index');
            for(let i=0;i<7;i++){
                const y=51+i*25;
                A.hl(39,y+19,209,'#9c57353d');
                word(A,'TONOC',42,y+1,1,red);
                word(A,entries[i],82,y+1,1,sepia);
                for(let x=115;x<183;x+=4)A.vl(x,y+3,1+R()*5,sepia).hl(x,y+2,1+R()*4,sepia);
                for(let x=44;x<157;x+=4)A.hl(x,y+13,1+R()*4,sepia).vl(x+1,y+10,1+R()*5,'#814531');
                const mark=i===0||i===3;
                if(mark)word(A,'MAPQA',209,y+3,1,sepia,i?4:0,i?7:4);
                else A.hl(211,y+6,14,sepia).hl(216,y+8,19,sepia);
                if(mark)A.line(204,y+10,207,y+1,red).hl(202,y+4,7,red);
                if(row!==-1&&(s.col||i!==row&&(p!=='edge'||i!==3)))A.r(37,y-4,157,24,'#5b402caf');
            }
            if(row!==-1){
                const x=s.col?197:37,y=p==='edge'?45:47+row*25,w=s.col?54:157,h=p==='edge'?177:25;
                for(const u of [x,x+w])A.r(u-2,y,4,h,'#684332').vl(u,y,h,gold);
                for(const v of [y,y+h])A.r(x-2,v-2,w+4,4,'#684332').hl(x-2,v,w+4,gold);
                for(const u of [x,x+w])for(const v of [y,y+h]){
                    diamond(A,u,v,4,'#654030');diamond(A,u,v,3,gold);A.px(u,v,red);
                }
                if(!s.col)A.poly([[x-11,y+7],[x-4,y+12],[x-11,y+17]],'#116258');

            }
        }
        card(A,275,34,194,203,ink,'#c19259');
        label(g,copy[0],287,44,gold,'left',170);A.hl(286,61,171,'#634753');
        Txt.wrap(copy[1],167).forEach((str,i)=>label(g,str,287,68+i*14,light));
        if(isList)for(let i=0;i<3;i++){
            const y=111+i*28;
            card(A,289,y,166,24,i===s.pick?'#1a484b':blue,i===s.pick?green:'#52617a');
            if(p==='title')word(A,tabs[i],343,y+5,2,i===s.pick?green:light);
            else label(g,['On the seventh day','By the hand of','The house beneath…'][i],372,y+5,i===s.pick?green:light,'center',155);
        }else if(p==='line'||p==='edge'){
            lens(A,s);
        }else if(fit){
            A.hl(309,149,127,copper);
            for(let k=-3;k<=3;k++)diamond(A,372+k*18,149,k===s.shift?5:2,k===s.shift?green:silver);
            label(g,s.shift?'Slide the lower scrap':'The ink joins',372,169,s.shift?silver:green,'center');
        }else{
            label(g,'The first entry reads',372,133,gold,'center');
            label(g,'“The house beneath',372,157,light,'center');
            label(g,'the Daughter.”',372,173,light,'center');
        }
        if(s.hint)Txt.wrap(copy[2],169).forEach((ln,i)=>label(g,ln,287,197+i*15,rose));
        else if(!read)label(g,isList?'Select a card':p==='line'?'Up / down':'Left / right',372,208,silver,'center');
        footer(A,read?'SPACE   Show Bishoy':'Arrows   Move     SPACE   Check     Q   Hint',read?'':'ESC   Assist');
    }
    // One short wedding line. Count the drum on the way in; leave the
    // party invitation to the conversation, irrespective of the score.
    const steps=['left','left','right','up','right','right','left','up'];
    let sisters;
    function initDance(s){
        if(!sisters)sisters=['lagoon','red','lilac','purple','malachite'].map((d,i)=>personSheet({
            skin:i+1,slim:true,hairStyle:i%2?'bun':'curls',hairCol:['#533535','#271821'],
            head:i%2?'none':'hijab',headCol:CLOTH[d],top:CLOTH[d],legs:CLOTH[d],shoe:ink
        }));
        s.still=s.reduced;s.period=.86;
        resetDance(s);
    }
    function resetDance(s){
        s.results=[];s.score=0;s.beat=0;s.chain=0;s.best=0;s.judge=null;s.judged=0;
        enter(s,'ready');
    }
    function feedback(s,msg,col){
        s.judge={msg,col,at:s.age};
    }
    function danceInput(s,I){
        if(I.back||s.phase==='bow'&&I.ok){
            active=null;
            s.done(s.phase==='bow'&&s.score>=5);return;
        }
        if(s.phase==='ready'){
            if(I.left||I.right){s.still=!s.still;Sfx.move();}
            if(!s.still&&(I.up||I.down)){
                const tempi=[1.15,.86,.62];
                s.period=tempi[(tempi.indexOf(s.period)+(I.up?1:2))%3];Sfx.move();
            }
            if(I.ok){enter(s,'dance');Sfx.tone(160,.14,'triangle',.055,55);}
            return;
        }
        if(s.phase==='bow'){
            if(I.tool)resetDance(s);
            return;
        }
        const dir=['left','right','up','down'].find(k=>I[k]);
        const tick=s.age/s.period,at=s.still?s.beat:floor(tick-.5);
        if(!s.still&&floor(tick)>s.beat){
            s.beat=floor(tick);Sfx.tone(s.beat%4?145:194,.18,'triangle',.09,47);
        }
        // Each note is live for one full beat. Missing it briefly breaks
        // the chain. A wrong or early tap needn't lock out a correction.
        if(!s.still)while(s.judged<min(at,8)){
            if(!s.results[s.judged]){
                s.results[s.judged]=false;s.chain=0;feedback(s,'Miss',rose);
            }
            s.judged++;
        }
        if(dir&&at<0)feedback(s,'Wait…',silver);
        if(dir&&at>=0&&at<8&&!s.results[at]){
            if(dir===steps[at]){
                s.results[at]=true;s.score++;s.best=max(s.best,++s.chain);
                feedback(s,s.still?'In step':abs(tick-at-1)<.15?'Perfect!':'In step',green);
                Sfx.tone([392,440,466,587][at%4],.17,'triangle',.06);
                if(s.still)s.beat++;
            }else{
                feedback(s,'Try again',rose);Sfx.bump();
            }
        }
        if(at>=8||s.still&&s.beat>=8){enter(s,'bow');if(s.score>=5)Sfx.get();}
    }
    // A Shubra roof dressed for the evening. Cache the layered embroidery
    // and lamp glass so only people, petals and the beat move each frame.
    let wedding;
    function terrace(){
        const [img,g]=mk(480,270),A=pa(g);
        street(A,{},'roof',140,0);
        A.r(0,130,480,62,'#552d45').hl(0,130,480,'#ffbc79').hl(0,132,480,'#bd6861');
        for(let x=0;x<480;x+=16){
            A.ell(x,144,6,9,'#2e2037').r(x-6,144,13,9,'#2e2037').hl(x-4,150,8,copper);
            A.vl(x+7,136,15,'#a75859').hl(x+6,141,4,gold);
        }
        A.r(0,152,480,40,'#103c54').hl(0,153,480,gold).hl(0,190,480,gold);
        for(let x=0;x<=480;x+=40){
            diamond(A,x,171,16,'#ca7347');diamond(A,x,171,14,'#902a46');diamond(A,x,171,10,'#d39558');
            diamond(A,x,171,7,'#155862');diamond(A,x,171,4,'#f3c37c');diamond(A,x,171,2,'#fffbd5');
            for(const y of [161,181]){
                diamond(A,x+20,y,7,'#1d7773');diamond(A,x+20,y,4,'#e4b461');diamond(A,x+20,y,2,'#b14950');
            }
        }
        for(let x=0;x<480;x+=6)A.hl(x,155,4,'#ffc16e').hl(x,188,4,'#ffc16e');
        for(let x=0;x<480;x+=120){
            for(let u=0;u<120;u++){
                const y=27+round(26*sin(PI*u/120));
                A.px(x+u,y,'#ffb864').vl(x+u,y+1,2,'#b74452');
                if(u%10===0){
                    diamond(A,x+u,y+3,4,u%20?'#ef8660':'#f6ca70');
                    diamond(A,x+u,y+3,2,u%20?'#fff7bc':'#e1444e');
                }
            }
            const u=x+60;
            halo(g,u,71,42,gold,.53);
            A.vl(u,55,39,copper).ell(u,71,8,11,ink).r(u-6,64,13,15,'#d74f47')
                .r(u-3,64,7,15,gold).r(u-1,64,3,15,light).hl(u-8,62,17,gold).hl(u-8,80,17,gold);
            diamond(A,u,85,3,rose);
        }
        for(const x of [19,460]){
            for(let i=0;i<5;i++){
                const u=x-16+i*7;
                A.r(u,25,8,128,i%2?'#862244':'#c2434f').vl(u,25,128,'#ed7360');
            }
            for(let y=29;y<150;y+=12)diamond(A,x,y,5,'#ec8b61');
            A.r(x-17,91,36,9,'#7f3341').r(x-17,93,36,5,gold).hl(x-17,94,36,light);
            diamond(A,x,95,8,copper);diamond(A,x,95,6,light);diamond(A,x,95,4,'#12817e');
            A.r(x-19,144,39,8,ink).r(x-17,145,35,4,copper).hl(x-17,145,35,gold);
        }
        return img;
    }
    function danceDraw(A,s){
        const g=A.g,ready=s.phase==='ready',bow=s.phase==='bow';
        const tick=ready?0:bow?9:s.still?s.beat+1:s.age/s.period;
        const t=s.reduced||s.still?0:s.t,at=floor(tick-.5);
        if(!wedding)wedding=terrace();
        g.drawImage(wedding,0,0);
        const pulse=t&&!ready&&!bow?max(0,1-abs(tick-round(tick))*3):0;
        if(pulse)for(let x=60;x<480;x+=120)halo(g,x,72,43,gold,.48*pulse);
        for(let i=0;i<6;i++){
            const player=i===2,sheet=player?s.c.sheet||Game.player.sheet||rider:sisters[i>2?i-1:i];
            const beat=clamp(at,0,7),dir=steps[beat];
            const bounce=ready||bow||!t||at<0?0:abs(Math.cos(tick*PI));
            const x=77+i*65+round((dir==='left'?-1:dir==='right'?1:0)*12*bounce);
            const y=157+(player?13:0)-round(bounce*(dir==='up'?11:4));
            A.ell(x,157+(player?13:0),20,4,'#14132c85');
            const pose=bow&&s.score>=5?'kneel':bounce?'walk':'idle';
            const tile=GizaArt.preview(sheet,DIR.down,pose,bow?2:floor(tick*12)%12);
            g.drawImage(tile,x-38,y-63,77,70);
            if(player){
                diamond(A,x,y-61,5,ink);diamond(A,x,y-61,4,green);
                if(!ready&&!bow&&s.judge&&s.age-s.judge.at<.53){
                    card(A,x-36,y-89,72,21,ink,s.judge.col);
                    label(g,s.judge.msg,x,y-86,s.judge.col,'center',65);
                }
            }
        }
        for(let i=0;i<54;i++)A.r((i*47+round(sin(i+t*3)*5))%480,27+((i*23+round(t*24))%151),2,3,[gold,rose,green][i%3]);
        header(A,'THE FAHMY WEDDING','Shubra   /   '+s.score+' of 8 beats');
        A.r(0,192,480,54,ink);
        if(ready||bow){
            const speed=s.period===.86?'Standard':s.period<.86?'Brisk':'Slow';
            label(g,ready?'Match five of eight arrows. Press when the tile turns gold.':s.score>=5?'All five sisters turn and bow.':'A cheer goes up. The drummer takes a bow.',240,199,light,'center',448);
            label(g,ready?(s.still?'<   One step at a time   >':'<   Drumbeat   >      UP / DOWN   '+speed):s.score+' / 8 steps     Longest run   '+s.best,240,220,gold,'center');
            footer(A,ready?'LEFT / RIGHT   Pace      SPACE   Start':'SPACE   Return to the party     Q   Try again',ready?'ESC   Watch':'');
        }else{
            // A fixed gold target lets the player read several steps ahead.
            const target=114,pitch=54;
            A.r(0,195,480,43,blue).hl(0,216,480,'#77506a').hl(0,237,480,'#72516c');
            A.r(target-27,195,55,42,'#734243').hl(target-27,195,55,gold).hl(target-27,236,55,gold);
            A.r(201,174,137,16,ink);
            for(let i=0;i<8;i++){
                const x=round(target+(i+1-tick)*pitch),hot=i===at;
                const c=s.results[i]===true?green:s.results[i]===false?rose:hot?gold:silver;
                diamond(A,210+i*16,182,5,ink);diamond(A,210+i*16,182,3,c);
                if(x<-20||x>500)continue;
                card(A,x-18,201,36,30,hot?'#6d433e':ink,c);
                if(s.results[i]){
                    for(let k=0;k<3;k++)A.line(x-8,215+k,x-3,220+k,green).line(x-3,220+k,x+8,209+k,green);
                }else arrow(A,x,216,steps[i],c);
            }
            diamond(A,target,238,5,gold);
            footer(A,s.still?'Copy the gold arrow':'Press the matching arrow in the gold zone','ESC   Watch');
            if(s.chain>1){A.r(350,174,116,16,ink);label(g,s.chain+' in a row',408,175,light,'center',110);}
        }
    }
    let active,frame;
    function finish(s){
        active=null;
        Sfx.ok();s.done();
    }
    function start(kind,c,done){
        const s=active={kind,c,done,t:0,reduced:Game.set.motion===1,row:3,col:0,shift:-2,misses:0};
        if(kind==='chase')initChase(s);
        else if(kind==='dance')initDance(s);
        else enter(s,'title');
    }
    function update(dt,I){
        const s=active;if(!s)return;
        s.t+=dt;s.age+=dt;
        if(s.kind==='chase')chaseInput(s,dt,I);
        else if(s.kind==='dance')danceInput(s,I);
        else traceInput(s,I);
    }
    function draw(g){
        if(!active)return;
        if(!frame)frame=mk(480,270);
        const [img,ctx]=frame,A=pa(ctx);
        if(active.kind==='chase')chaseDraw(A,active);
        else if(active.kind==='dance')danceDraw(A,active);
        else traceDraw(A,active);
        const {VW,VH}=Game,k=min(VW/480,VH/270),w=round(k*480),h=round(k*270);
        g.save();g.imageSmoothingEnabled=false;g.fillStyle=ink;g.fillRect(0,0,VW,VH);
        g.drawImage(img,round((VW-w)/2),round((VH-h)/2),w,h);
        g.restore();
    }
    return {start,update,draw};
})();
