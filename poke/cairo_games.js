// Cairo • The gates and the margin. These activities touch no inventory,
// clocks or story flags. A miss changes the landing, never the next choice.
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
    function runner(A,sheet,x,y,t,small=false,carry=false){
        const size=small?1.23:1.6,g=A.g;
        const tile=GizaArt.preview(sheet||rider,DIR.right,t?'run':'idle',floor(t*17)%12);
        A.ell(x,191,small?13:17,3,'#0a10228f');
        g.drawImage(tile,round(x-size*22),round(y-size*36),round(size*44),round(size*40));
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
        s.d=0;s.next=0;s.jump=-300;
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
        const gate=s.gates[s.next], old=s.d;
        if(s.still){
            // Untimed alternatives use the same obstacles and route decision.
            s.d=gate-51;
            if(!I.ok)return;
            s.jump=s.d;s.d=gate+61;
        }else{
            s.d+=min(dt,.1)*(s.route==='roof'?137:120);
            const gap=gate-s.d;
            // Briefly buffer an early press. The cue uses this same window.
            if(I.ok&&s.d-s.jump>=111){
                s.jump=gap<=s.early+16&&gap>=-6?clamp(s.d,gate-86,gate-13):s.d;
                Sfx.tone(330,.15,'triangle',.04,780);
            }
            if(old<gate+7&&s.d>=gate+7){
                if(s.d-s.jump<17||s.d-s.jump>96){
                    s.clean=false;s.lead+=12;s.stumble=s.d;
                    Sfx.bump();
                }else Sfx.tick();
            }
            if(s.d<gate+62)return;
        }
        s.next++;
        if(s.next===s.gates.length)enter(s,'horn');
        else if(s.next===2)enter(s,'turn');
    }
    function jumpHeight(n){
        return n>0&&n<112?round(48*sin(PI*n/112)):0;
    }
    function crate(A,x,roof){
        if(roof){
            A.r(x-16,190,32,56,ink).vl(x-17,190,56,copper).vl(x+16,190,56,gold);
            for(let i=0;i<3;i++)A.r(x-12+i*8,218,4,8,'#9c5340');
        }else{
            A.r(x-14,170,28,21,ink);
            for(let i=0;i<3;i++)A.r(x-13,172+i*6,26,5,'#ac6644').hl(x-13,172+i*6,26,gold);
            A.line(x-12,189,x+12,172,'#e9aa62').vl(x-10,173,17,'#633842');
        }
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
            const next=s.gates[s.next]-d;
            const boyX=x+s.lead;
            for(const gate of s.gates)if(abs(gate-d)<390)crate(A,x+gate-d,s.route==='roof');
            const near=s.gates.find(gate=>abs(gate-d-s.lead)<57);
            runner(A,boy,boyX,190-(near?jumpHeight(56+d+s.lead-near):0),run?t:0,true,true);
            const trip=d-s.stumble<48;
            runner(A,s.c.sheet||Game.player.sheet,x,190-jumpHeight(d-s.jump)+(trip?4:0),run?t:0);
            if(p==='turn'){
                scooter(A,374);
                if(s.route==='dye')A.ell(327,182,10,8,ink).hl(320,178,13,gold);
                card(A,13,37,326,66);
                label(g,s.route==='dye'?'You knock the helmet loose. The rider turns.':s.route==='yard'?'You see the first rider’s face as he turns.':'The rider circles back. The boy cuts down a lane.',24,44,gold,'left',303);
                label(g,'The boy bolts for the gate.',24,62,light);
                label(g,f.ch2_phones?'Those two phones. They’re covering the stair.':'Two men wait by the stair. The fruit stalls are open.',24,80,green,'left',303);
                choice(A,s.pick,f.ch2_phones?'Slip behind the men':'Take the near stair','Weave through the stalls');
            }else if(ready){
                card(A,13,36,320,64);
                label(g,s.intro,24,43,gold,'left',297);
                label(g,s.still?'No timer. Press SPACE once for each crossing.':'You run automatically. Jump inside the green strip.',24,61,light,'left',297);
                label(g,'If you stumble, take the lower lane.',24,78,silver);
                card(A,12,199,456,38);
                label(g,s.still?' <   Step by step   >':' <   Running jump   >',240,203,green,'center');
                label(g,'LEFT / RIGHT   Change pace',240,218,silver,'center');
                footer(A,'SPACE   Set off','ESC   Lower lane');
            }else{
                const hot=next<=s.early+16&&next>=-6;
                A.r(x+next-s.early,191,s.early-14,4,green);
                for(let u=0;u<3;u++)A.line(x+next-44+u*6,195,x+next-40+u*6,192,ink);
                const cue=s.still?'SPACE   Cross':trip?'Lower lane':d-s.jump<110&&d>=s.jump?'Vault':hot?'SPACE   Jump':'Watch the strip';
                card(A,29,204,164,28,ink,trip?rose:hot?green:copper);
                label(g,cue,111,211,trip?rose:hot?green:light,'center');
                for(let i=0;i<s.gates.length;i++)diamond(A,348+i*23,218,5,i<s.next?green:i===s.next?gold:'#81748b');
                footer(A,s.still?'SPACE   Clear the obstacle':'SPACE   Jump when your feet reach green','ESC   Lower lane');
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
        A.vl(34,44,181,red).vl(36,44,181,'#b2644d').vl(195,44,181,'#9e643b');
        for(const x of [30,224])A.r(x,31,26,12,'#835032').r(x,31,26,9,'#c9924e')
            .hl(x,33,26,light).r(x+9,31,8,9,'#7a4133').r(x+10,32,6,6,gold);
    }
    const tabs=['OIKOC','TONOC','TOYTO'];
    function traceInput(s,I){
        const p=s.phase,v=step(I);
        if(p==='read'){
            if(I.ok||I.back){s.c.f.ch2_assisted=!!s.assist;finish(s);}
            return;
        }
        if(I.back){s.assist=true;enter(s,'read');return;}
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
            if(s.misses<2)return;
            next={title:'line',line:'place',place:'edge',edge:'fit',fit:'read'}[p];
            s.assist=true;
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
            line:['02   The index','Slide the window to isolate the very first entry.','Move the frame to the top.'],
            place:['03   Place words','The heading means “place”. Which card gives a location?','Look for a house.'],
            edge:['04   The other hand','Slide right to cover the large letters. Compare the two red corrections.','Move onto the narrow strip.'],
            fit:['05   The correction','Slide the lower scrap. Join the red strokes on both sides.','Match the torn letters, one notch at a time.'],
            read:['05   A reading',s.assist?'Bishoy steadies the scraps for you. One correction fits both entries.':'Five letters. The same small correction beside two different entries.']
        }[p];
        const reader={wassef:'Wassef’s word cards',foundation:'Foundation translation',bishoy:'Bishoy   /   Greek I'};
        header(A,'THE TWO COLUMNS',reader[s.c.f.ch2_reader]||'St. Mercurius   /   Copy');
        if(fit||read){
            A.r(19,44,242,190,'#39251c79');
            const offset=read?0:s.shift*10;
            A.r(35,55,211,79,'#704333').r(34,54,211,77,'#ffdf9e');
            A.r(35+offset,134,211,83,'#764735').r(34+offset,132,211,82,'#f3cf8b');
            for(let i=0;i<20;i++){
                A.hl(36+i*7,63+(i*83)%34,38,'#a4663c32');
                A.hl(36+offset+i*7,170+(i*47)%35,44,'#9855323d');
            }
            label(g,'I',139,71,sepia,'center');label(g,'IV',139+offset,181,sepia,'center');
            for(const x of [53,220]){
                A.vl(x,117,14,red).vl(x+1,117,14,red).hl(x-4,119,10,red);
                A.vl(x+offset,132,15,red).vl(x+offset+1,132,15,red).hl(x+offset-4,144,10,red);
            }
            word(A,'MAPQA',67,111,5,sepia,0,4);
            word(A,'MAPQA',67+offset,112,5,sepia,4,7);
            if(!offset)A.hl(34,131,211,'#ffe4a6');
        }else{
            const R=rng('index');
            for(let i=0;i<7;i++){
                const y=51+i*25;
                A.hl(39,y+19,209,'#9c57353d');
                word(A,'TONOC',42,y+1,1,red);
                word(A,['OIKOC','TOY','OIKIA','TO','TON','TOY','OIKOC'][i],82,y+1,1,sepia);
                for(let x=115;x<183;x+=4)A.vl(x,y+3,1+R()*5,sepia).hl(x,y+2,1+R()*4,sepia);
                for(let x=44;x<157;x+=4)A.hl(x,y+13,1+R()*4,sepia).vl(x+1,y+10,1+R()*5,'#814531');
                const mark=i===0||i===3;
                if(mark)word(A,'MAPQA',209,y+3,1,sepia,i?4:0,i?7:4);
                else A.hl(211,y+6,14,sepia).hl(216,y+8,19,sepia);
                if(mark)A.line(204,y+10,207,y+1,red).hl(202,y+4,7,red);
                if(row!==-1&&(s.col||i!==row))A.r(37,y-4,157,24,'#5b402caf');
            }
            if(row!==-1){
                const x=s.col?197:37,y=s.col?45:47+row*25,w=s.col?54:157,h=s.col?177:25;
                for(const u of [x,x+w])A.r(u-2,y,4,h,'#684332').vl(u,y,h,gold);
                for(const v of [y,y+h])A.r(x-2,v-2,w+4,4,'#684332').hl(x-2,v,w+4,gold);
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
            label(g,p==='line'?'Entry   '+(s.row+1)+' / 7':s.col?'Small hand':'Place names',372,132,green,'center');
        }else if(fit){
            for(let k=-3;k<=3;k++)diamond(A,372+k*18,149,k===s.shift?5:2,k===s.shift?green:silver);
        }else{
            label(g,'The first entry reads',372,133,gold,'center');
            label(g,'“The house beneath',372,157,light,'center');
            label(g,'the Daughter.”',372,173,light,'center');
        }
        if(s.hint)Txt.wrap(copy[2],169).forEach((ln,i)=>label(g,ln,287,197+i*15,rose));
        else if(!read)label(g,isList?'Select a card':p==='line'?'Up / down':'Left / right',372,208,silver,'center');
        footer(A,read?'SPACE   Show Bishoy':fit?'Arrows   Align     SPACE   Check':p==='edge'?'Arrows   Slide     SPACE   Fold back':'Arrows   Move     SPACE   Check',read?'':'ESC   Assist');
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
        s.still=s.reduced;s.results=[];s.score=0;s.beat=0;
        enter(s,'ready');
    }
    function danceInput(s,I){
        if(I.back||s.phase==='bow'&&I.ok){
            active=null;
            s.done(s.phase==='bow'&&s.score>=5);return;
        }
        if(s.phase==='ready'){
            if(step(I)){s.still=!s.still;Sfx.move();}
            if(I.ok){enter(s,'dance');Sfx.tone(160,.14,'triangle',.055,55);}
            return;
        }
        if(s.phase==='bow')return;
        const dir=['left','right','up','down'].find(k=>I[k]);
        const tick=s.age/.86, at=s.still?s.beat:floor(tick-.5);
        if(!s.still&&floor(tick)>s.beat){
            s.beat=floor(tick);Sfx.tone(s.beat%4?145:194,.18,'triangle',.09,47);
        }
        if(dir&&at>=0&&at<8&&s.results[at]===undefined){
            const hit=dir===steps[at]&&(s.still||abs(tick-at-1)<.35);
            s.results[at]=hit;
            if(hit){s.score++;Sfx.tone([392,440,466,587][at%4],.17,'triangle',.06);}
            else Sfx.bump();
            if(s.still)s.beat++;
        }
        if(at>=8||s.still&&s.beat>=8){enter(s,'bow');if(s.score>=5)Sfx.get();}
    }
    function danceDraw(A,s){
        const g=A.g,ready=s.phase==='ready',bow=s.phase==='bow';
        const tick=ready?0:bow?9:s.still?s.beat+1:s.age/.86;
        const t=s.reduced||s.still?0:s.t;
        street(A,s,'roof',140,t);
        A.r(0,132,480,85,'#613442').hl(0,132,480,'#ffbc79');
        for(let x=0;x<480;x+=15){
            diamond(A,x,141,6,'#a95948');diamond(A,x,141,2,gold);
            A.r(x,150,12,33,'#834147');
        }
        A.r(0,167,480,25,'#13505c').hl(0,169,480,gold).hl(0,187,480,gold);
        for(let x=0;x<480;x+=20){
            diamond(A,x,178,7,'#1b7770');diamond(A,x,178,3,gold);
        }
        for(let i=0;i<6;i++){
            const player=i===2,sheet=player?s.c.sheet||Game.player.sheet||rider:sisters[i>2?i-1:i];
            const beat=clamp(round(tick)-1,0,7),dir=steps[beat];
            const cycle=sin(tick*PI),bounce=ready||bow||!t?0:abs(cycle);
            const x=78+i*64+round((dir==='left'?-1:dir==='right'?1:0)*10*bounce);
            const y=157+(player?13:0)-round(bounce*(dir==='up'?9:3));
            A.ell(x,157+(player?13:0),20,4,'#14132c85');
            const tile=GizaArt.preview(sheet,DIR.down,bounce?'walk':'idle',floor(tick*12)%12);
            g.drawImage(tile,x-38,y-63,77,70);
            if(player)diamond(A,x,y-61,4,green);
        }
        for(let i=0;i<54;i++)A.r((i*47+round(sin(i+t*3)*5))%480,27+((i*23+round(t*24))%151),2,3,[gold,rose,green][i%3]);
        header(A,'THE FAHMY WEDDING','Shubra   /   '+s.score+' of 8 beats');
        A.r(0,192,480,54,blue);
        if(ready||bow){
            label(g,ready?'Match five of eight arrows. Left, right or up for a jump.':s.score>=5?'All five sisters turn and bow.':'A cheer goes up. The drummer takes a bow.',240,200,light,'center',448);
            label(g,ready?(s.still?'<   One step at a time   >':'<   On the drumbeat   >'):s.score+' / 8 steps',240,221,gold,'center');
            footer(A,ready?'LEFT / RIGHT   Pace      SPACE   Start':'SPACE   Return to the party',ready?'ESC   Watch':'');
        }else{
            const at=clamp(round(tick)-1,0,7);
            for(let i=0;i<8;i++){
                const x=54+i*53,dir=steps[i],hot=s.still?i===at:abs(tick-i-1)<.35;
                const c=s.results[i]===true?green:s.results[i]===false||i<at?rose:hot?gold:silver;
                card(A,x-19,201,38,31,hot?'#704047':ink,c);
                g.save();g.translate(x,216);g.rotate(dir==='up'?0:dir==='left'?-PI/2:PI/2);
                A.poly([[0,-10],[10,0],[3,0],[3,9],[-3,9],[-3,0],[-10,0]],c);
                g.restore();
            }
            A.hl(14,239,451,'#596887');diamond(A,round(1+53*tick),239,4,gold);
            footer(A,s.still?'Copy the highlighted arrow':'Press the arrow when the tile turns gold','ESC   Watch');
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
