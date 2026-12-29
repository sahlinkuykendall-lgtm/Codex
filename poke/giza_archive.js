// The contact sheet. Three small, optional rooms use the normal walk-in,
// exit and save system. The print and the 1926 waybill are separate leads.
const GizaArchive = (() => {
    const ink='#15172d',navy='#243452',brass='#c17a45',gold='#ffbd60',paper='#fff0bd',
        sea='#24747b',mint='#84ebd6',ruby='#b63843',red='#ff6452',blue='#528ba2';
    const {floor,round,sin,cos,PI,min,max}=Math;
    const has=id=>GizaTrace.has(id);
    function label(a,s,x,y,c=paper){
        Txt.draw(a.g,s,x,y,{col:c,align:'center'});
    }
    function glow(a,x,y,r,c) {
        const g=a.g,l=g.createRadialGradient(x,y,1,x,y,r);
        l.addColorStop(0,c+'85');l.addColorStop(.6,c+'2a');l.addColorStop(1,c+'00');
        g.save();g.globalCompositeOperation='screen';g.fillStyle=l;
        g.fillRect(x-r,y-r,2*r,2*r);g.restore();
    }
    function art(w,h,fn){
        const [c,g]=mk(w,h);fn(pa(g));return {c,ox:0,oy:-h};
    }
    function furnishing(w,d,h,fn){
        const spr=art(w,d+h,fn);
        return {...spr,oy:-h,solid:[0,0,w,d]};
    }
    const action=(label,id)=>({label,script:'archive_'+id});
    const detail=(label,text)=>({label,say:['System',text]});
    const prepared=new WeakSet();
    function prepare(m){
        if(prepared.has(m))return;
        prepared.add(m);
        // Right wing of the dormitory and the first bay of the equipment canopy.
        // Both already occupy the ground. No new collision or waypoint.
        for(const [to,label,x,y,building] of [
            ['INT_INFIRMARY','First aid',356,800,'dorm_bldg'],
            ['INT_DARKROOM','Darkroom',1557,992,'d_gearstor']
        ]){
            const aid=to==='INT_INFIRMARY',paint=aid?sea:ruby;
            const spr=art(38,50,a=>{
                a.r(1,6,36,44,ink).r(3,8,32,41,paint).hl(3,8,32,gold).r(6,13,26,34,ink);
                if(aid){
                    a.r(7,13,24,32,'#337481').r(8,14,21,10,'#99d3cb').r(8,26,21,17,'#285761');
                    for(const x of [12,19,26])a.vl(x,14,10,sea);
                    a.ell(26,32,1,1,paper);
                }else{
                    for(let i=0;i<5;i++)a.r(6+i*5,14,3,31,i%2?'#a32844':'#73223a').vl(6+i*5,16,28,'#ba4740');
                    a.r(18,15,3,29,'#331337').vl(18,30,14,red);
                }
                a.r(2,46,34,3,brass).hl(2,46,34,paper);
                a.r(5,0,28,15,ink).r(6,1,26,13,aid?paper:'#6c1b37');
                if(aid)a.ell(18,7,5,5,ruby).ell(20,6,4,4,paper);
                else a.r(11,4,16,8,paper).r(13,2,6,2,paper).ell(19,8,4,4,ink).ell(19,8,2,2,red).px(18,7,paper);
                for(const u of [1,33])a.r(u,5,4,4,aid?mint:red).r(u+1,5,2,3,paper);
            });
            World.addEnt(m,{x:x-19,y,w:38,d:0,sortY:y+1,spr,light:{x:0,y:-34,r:62,c:aid?'#75eed8':'#ff433e'}});
            m.doors.push({x:x-14,y:y-8,w:28,h:14,to,label,b:m.ents.find(e=>e.id===building)});
        }
        // A covered ladder, set flush with the sand so the gap remains walkable.
        const spr=art(42,34,a=>{
            a.r(0,14,42,19,ink).r(0,14,42,16,brass).r(2,15,38,13,gold).r(4,16,34,11,ink);
            for(const x of [15,26])a.vl(x,17,10,'#c4855d');
            for(let y=18;y<27;y+=4)a.hl(16,y,10,'#ffc675');
            a.r(1,0,40,16,ink).r(2,1,38,13,sea).r(4,3,34,10,navy);
            for(let x=5;x<38;x+=8)a.vl(x,2,11,blue);
            a.r(13,2,16,11,ink);mark(a,21,7,0,mint);
            for(const x of [3,36])a.r(x,13,3,4,gold);
        });
        spr.oy=-16;
        World.addEnt(m,{id:'archive_steps',x:838,y:1314,w:42,d:16,spr,...action('Survey ladder','steps'),
            light:{x:0,y:-12,r:47,c:'#66e9db'}});
    }
    function floorTiles(a,dark) {
        const R=rng(dark?'darkroom':'sick bay');
        for(let j=0;j<8;j++)for(let i=0;i<19;i++){
            const x=8+i*16,y=56+j*16;
            a.r(x,y,16,16,dark?'#311932':'#5c7887')
                .r(x,y,15,15,dark?(R()<.5?'#53203a':'#59243c'):(R()<.5?'#9fc6c4':'#93bfbe'))
                .hl(x,y,15,dark?'#923244':'#c4e1cc').hl(x+R()*10,y+R()*14,2+R()*3,'#14192421');
        }
        a.r(0,0,320,56,ink).r(4,4,312,47,dark?'#711e35':'#ffe3af')
            .r(4,34,312,17,dark?'#421837':sea).hl(4,34,312,dark?'#cc4534':mint);
        for(const x of [4,308])a.r(x,4,8,46,dark?'#421736':'#54788a').vl(x,4,46,dark?red:paper);
        a.r(8,56,304,5,'#271b3866');
        for(const x of [138,178])a.vl(x,147,34,dark?red:paper);
        for(const x of [152,158,164])a.line(x,174,x+3,177,gold).line(x+3,177,x+6,174,gold);
    }
    function windowLight(a){
        a.r(105,5,110,43,ink).r(108,8,104,37,'#23365d').r(108,24,104,21,'#52638d');
        for(let i=0;i<37;i++)a.px(110+hash2(i,5)*98,9+hash2(i,7)*16,paper);
        a.ell(176,17,7,7,paper).ell(179,15,6,6,'#23365d');
        for(const [x,y] of [[129,28],[161,25],[190,29]]){
            a.poly([[x-20,43],[x,y],[x+21,43]],ink).poly([[x-20,43],[x,y],[x-5,43]],'#896876');
        }
        for(const x of [139,179])a.r(x,6,3,39,ink).vl(x,6,38,blue);
        a.r(108,42,104,3,ink);
        for(const x of [108,142,182])a.poly([[x,56],[x+26,56],[x+8,110],[x-27,110]],'#cffcff4a');
        a.hl(101,47,118,paper);
    }
    function vials(a,x,y,n){
        for(let i=0;i<n;i++) {
            const u=x+8*i,v=y-(i%3)*2;
            a.r(u,v-8,6,8,ink).r(u+1,v-7,4,6,[red,sea,gold][i%3])
                .r(u+1,v-10,4,2,paper).vl(u+1,v-7,4,'#fffad8b3');
        }
    }
    ROOMS.INT_INFIRMARY={name:'FIRST AID',tw:10,th:6,style:'concrete',build({map,A:a,put,wall}){
        floorTiles(a,false);windowLight(a);
        WALLART.clock(a,51,18);
        a.r(239,8,48,33,ink).r(241,10,44,28,paper).ell(261,24,11,11,ruby).ell(265,22,9,9,paper);
        roomLight(map,262,25,72,'#ffdea6');
        for(const x of [32,255]) {
            // The night medic stitched the pockets from flour sacks.
            put(x,68,FURN.bed(PAL.white));put(x+27,71,FURN.stool());
            a.r(x-6,50,3,73,ink).r(x-5,51,1,71,paper).hl(x-6,50,14,ink)
                .r(x-2,51,8,12,sea).r(x-1,52,6,6,mint).vl(x,64,15,paper);
        }
        put(118,62,furnishing(84,18,16,b=>{
            b.r(0,8,84,26,ink).r(2,10,80,11,'#548f9c').hl(1,9,82,paper);
            for(let x=3;x<81;x+=20)b.r(x,23,18,9,sea).hl(x+5,24,8,mint);
            vials(b,5,16,3);
            b.r(31,2,22,18,ink).r(32,3,20,15,paper).ell(41,10,6,6,ruby).ell(44,9,5,5,paper);
            b.r(61,12,17,7,ink).r(62,13,15,4,mint).hl(63,14,13,paper);
        }),'archive_tin',action('Dressings','tin'));
        put(218,97,FURN.chair(false));put(283,133,FURN.fan());put(20,143,FURN.plant());
        put(66,131,FURN.desk(76,false),'archive_notes',action('Night register','notes'));
        put(173,126,FURN.stool());
        wall(237,45,'archive_badge',detail('Enamel sign','On the back of the enamel plate someone has scratched the date the old dorm finally got running water. Below it, in much fresher scratches, the date it stopped.'));
        glow(a,130,80,70,'#fff3ad');
    }};
    function print(a,x,y,n){
        a.r(x,y,25,23,paper).r(x+2,y+2,21,16,navy);
        if(n%2) {
            for(let i=0;i<5;i++)a.hl(x+4,y+4+i*3,10+(i*3)%7,blue);
            a.line(x+5,y+15,x+15,y+10,paper).line(x+15,y+10,x+14,y+14,paper);
        }else{
            a.poly([[x+2,y+17],[x+14,y+4],[x+23,y+17]],blue).poly([[x+14,y+4],[x+23,y+17],[x+12,y+17]],ink);
            a.ell(x+7,y+6,2,2,paper);
        }
    }
    ROOMS.INT_DARKROOM={name:'THE DARKROOM',tw:10,th:6,style:'tent',build({map,A:a,put}){
        floorTiles(a,true);
        for(const x of [34,285]){
            a.vl(x,2,14,ink).r(x-6,13,13,12,ink).r(x-5,14,11,10,red).r(x-3,15,5,7,paper);
            a.poly([[x-6,22],[x+6,22],[x+26,89],[x-26,89]],'#fd493b35');
            roomLight(map,x,20,75,'#ff4134');glow(a,x,20,58,'#ff320e');
        }
        for(let x=42;x<=277;x++)a.px(x,8+sin((x-42)*PI/235)*9,gold);
        for(let j=0;j<6;j++){
            const x=54+j*37,y=9+round(sin((x-28)*PI/235)*9);
            print(a,x,y,j);a.r(x+10,y-6,3,11,brass).vl(x+10,y-5,9,gold);
        }
        put(21,62,furnishing(88,22,14,b=>{
            b.r(0,5,88,31,ink).r(2,6,84,16,'#915057').hl(2,6,84,gold);
            for(let i=0;i<3;i++){
                const x=5+i*27;
                b.r(x,8,24,13,paper).r(x+1,9,22,11,['#ab2a37',sea,navy][i])
                    .hl(x+2,10,10,paper).hl(x+12,18,8,paper).r(x,24,23,9,'#562036').hl(x+5,26,10,brass);
            }
            b.r(11,11,13,7,gold).hl(14,13,7,ruby);
        }),'archive_trays',detail('Developing trays','Three baths marked with tape. Developer, stop, fixer. A test print of a ledger lies in the washing tray. The room smells of vinegar.'));
        put(212,61,furnishing(83,20,19,b=>{
            b.r(0,8,83,30,ink).r(1,10,81,18,'#7a413c').hl(1,10,81,gold);
            vials(b,5,16,4);
            b.r(42,9,33,16,paper).vl(59,9,16,brass);
            for(let i=0;i<4;i++)mark(b,49+i*7,16,i%3,navy);
            for(let i=1;i<80;i+=10)b.hl(i,30,6,brass);
        }),'archive_map',action('1926 field atlas','map'));
        put(118,63,furnishing(83,21,45,b=>{
            b.r(0,30,83,35,ink).r(1,32,81,19,'#983b3e').hl(1,31,81,gold);
            for(const x of [3,30,57])b.r(x,53,23,9,'#70203a').hl(x+6,54,10,gold);
            b.r(63,0,5,39,ink).vl(64,1,38,paper).r(49,5,15,5,ink)
             .r(28,0,26,14,ink).r(30,1,22,10,blue).hl(31,2,19,mint)
             .r(35,13,12,9,ink).hl(35,16,12,brass).hl(36,21,10,paper)
             .r(20,37,42,11,paper).r(22,38,38,9,navy);
            for(let i=0;i<5;i++)b.hl(24+i*7,41,5,mint);
            b.poly([[36,22],[45,22],[60,44],[22,44]],'#ffde7c85');
            glow(b,41,41,18,'#ffc653');
        }),'archive_enlarger',action('Enlarger','enlarger'));
        put(26,133,FURN.cabinet(true));put(64,136,FURN.bookCrate());
        put(208,131,FURN.stool());put(264,140,FURN.trunk());
        glow(a,160,70,54,'#ff7939');
    }};
    // The sight has three rotating masks. Each engraved sign appears once
    // per ring. The opening at twelve o'clock is where the beam crosses.
    const marks=['Water','Reed','Star','Sun','Eye','Hill'];
    function mark(a,x,y,k,c){
        if(k===0)for(let j=-2;j<=2;j+=4)for(let i=-6;i<6;i+=4)
            a.line(x+i,y+j+1,x+i+2,y+j-1,c).line(x+i+2,y+j-1,x+i+4,y+j+1,c);
        if(k===1)a.vl(x,y-5,11,c).r(x-1,y-5,3,5,c).line(x,y+4,x-4,y,c).line(x,y+3,x+4,y-1,c);
        if(k===2)for(let i=0;i<5;i++)a.line(x,y,x+round(6*sin(2*PI*i/5)),y-round(6*cos(2*PI*i/5)),c);
        if(k===3)a.ell(x,y,4,4,c).ell(x,y,3,3,ink).ell(x,y,1,1,c);
        if(k===4)a.ell(x,y,6,3,c).ell(x,y,4,2,ink).ell(x,y,1,1,c).line(x-5,y+2,x-3,y+5,c);
        if(k===5)a.line(x-6,y+3,x,y-4,c).line(x,y-4,x+6,y+3,c).hl(x-6,y+3,13,c);
    }
    const correct=[2,1,0];
    const solved=s=>s.rings.every((v,i)=>v===correct[i]);
    MINIS.archivesight={
        title:'THE SURVEY LAMP',keys:'↑↓ Ring   ←→ Turn   SPACE Light   P Help   ESC',
        start(){
            const rings=[4,3,5];
            if(has('compass'))rings[0]=2;
            if(has('lamp'))rings[2]=0;
            return {rings,sel:has('compass')?1:0,fail:false,tested:[],spin:[0,0,0],pulse:0};
        },
        update(s,dt,I,keys,press){
            s.pulse=max(0,s.pulse-dt);
            for(let i=0;i<3;i++)s.spin[i]*=max(0,1-dt*14);
            if(I.up||I.down){s.sel=(s.sel+(I.up?2:1))%3;Sfx.tick();}
            if(I.left||I.right){
                s.rings[s.sel]=(s.rings[s.sel]+(I.left?5:1))%6;
                s.fail=false;s.spin[s.sel]=I.left?-1:1;s.tested[s.sel]=null;Sfx.tick();
            }
            if(press||I.ok){
                s.pulse=.56;s.tested=s.rings.map((v,i)=>v===correct[i]);
                if(!solved(s)){s.fail=true;Sfx.bump();return;}
                Sfx.get();
                Mini.finish({ok:true},'A star on the wall. A reed on the step. A wave on the floor. Under the wave, a tin wrapped in waxed cloth.','THE LIGHT HOLDS');
            }
        },
        draw(s,g,a,w,h){
            const r=min(103,max(48,(h-49)>>1),floor(w*.226)),x=round(w*.265),y=(h+9)>>1;
            a.r(0,0,w,h,'#10182a');
            for(let i=0;i<150;i++)a.px(hash2(i,2)*w,hash2(i,72)*h,'#586778');
            a.r(0,h-18,w,18,ink);glow(a,x,y,r*1.5,'#a76137');
            for(let i=0;i<3;i++){
                const outer=r-i*floor(r*.29),d=outer-floor(.146*r),active=i===s.sel;
                a.ell(x,y,outer,outer,ink).ell(x,y,outer-2,outer-2,active?gold:brass)
                    .ell(x,y,outer-4,outer-4,active?'#784a37':navy);
                for(let k=0;k<6;k++){
                    const ang=PI*(k+(Game.set.motion?0:s.spin[i]))/3,u=x+round(sin(ang)*d),v=y-round(cos(ang)*d);
                    a.ell(u,v,8,8,k===0?sea:ink);mark(a,u,v,(k+s.rings[i])%6,k===0?paper:active?gold:mint);
                }
            }
            a.r(x-2,y-r-3,5,r+3,'#ffe67940').ell(x,y,8,8,ink).ell(x,y,6,6,gold).ell(x,y,3,3,paper);
            a.poly([[x-5,y-r-3],[x+6,y-r-3],[x,y-r+4]],paper);
            const tx=round(w*.535),rh=min(26,floor((h-76)/4)),ty=y-floor(1.5*rh);
            a.r(tx-4,ty-25,w-tx-4,3*rh+50,ink).hl(tx-4,ty-25,w-tx-4,brass);
            label(a,'AT THE POINTER',tx+floor((w-tx-8)/2),ty-19,gold);
            const guide=sflag('archive_chart');
            if(s.pulse>0){
                a.poly([[x,y],[x-7,y-r-4],[x+7,y-r-4]],'#ffe59c88');
                a.ell(x,y,9+round(s.pulse*18),9+round(s.pulse*18),'#ffd07666');
            }
            for(let i=0;i<3;i++){
                const v=ty+i*rh;
                a.r(tx,v,w-tx-16,rh-2,s.sel===i?sea:navy);
                mark(a,tx+11,v+floor((rh-1)/2),s.rings[i],paper);
                if(s.tested[i]!=null)a.ell(w-10,v+floor((rh-1)/2),3,3,s.tested[i]?mint:red);
                Txt.draw(g,marks[s.rings[i]],tx+22,v+floor((rh-14)/2),{col:paper});
                Txt.draw(g,guide?marks[correct[i]]:['Sky','Bank','River'][i],w-22,v+floor((rh-14)/2),{col:mint,align:'right'});
            }
            label(a,s.fail?s.tested.filter(Boolean).length+' / 3 aligned':guide?'Field atlas':'Match the clues',tx+floor((w-tx-8)/2),ty+3*rh+3,s.fail?red:mint);
        }
    };
    function pool(frame){
        return furnishing(78,76,0,a=>{
            a.r(0,0,78,76,ink).r(3,3,72,70,'#514153').r(5,5,68,66,navy);
            for(let i=0;i<70;i++){
                const x=6+floor(hash2(i,7)*54),y=8+floor(hash2(i,4)*58);
                a.hl(x+sin(frame*PI/4+y)*2,y,2+hash2(i,1)*9,i%8?sea:mint);
            }
            for(let i=1;i<=6;i++){
                const y=i*10+1;
                a.hl(25+sin(y+frame*PI/4)*4,y,18+i,'#f2c46e91');
            }
            for(let x=0;x<=72;x+=12)a.hl(x,0,6,paper).hl(x,72,6,brass);
        });
    }
    ROOMS.INT_CISTERN={name:'THE WEST CISTERN',tw:11,th:7,style:'rock',build({map,A:a,put}){
        const R=rng('Basin 1926');
        for(let i=0;i<15;i++)for(let j=0;j<5;j++){
            const x=i*26-(j%2)*13,y=j*11;
            a.r(x,y,26,11,ink).r(x,y,25,10,R()<.5?'#85514a':'#965f49').hl(x,y,25,'#d88c51');
            for(let k=0;k<7;k++)a.hl(x+R()*19,y+R()*9,4,'#39173557');
        }
        for(const x of [53,176,299]){
            a.ell(x,34,36,30,brass).ell(x,34,32,27,ink).r(x-32,34,65,21,ink);
            for(let i=0;i<28;i++)a.hl(x-29+R()*53,30+R()*23,6,i%7?navy:sea);
            for(const u of [x-38,x+31])a.r(u,29,8,26,brass).vl(u,29,26,paper);
            a.hl(x-34,54,68,brass);
            roomLight(map,x,49,85,x===176?'#ffcc63':'#62cade');
        }
        for(const x of [18,256]){
            const p=pool(0);
            const frames=Array.from({length:8},(_,i)=>pool(i).c);
            Object.defineProperty(p,'frames',{get:()=>Game.set.motion?null:frames});p.fps=5;
            put(x,82,p,'archive_pool'+x,detail('Still water','A copper float marks the waterline. A small school of fish scatters when your light hits the surface.'));
            roomLight(map,x+39,120,75,'#39ced7');glow(a,x+39,120,75,'#25afc7');
        }
        for(let y=59;y<213;y+=17){
            for(const x of [108,233])a.r(x,y,11,15,ink).r(x+1,y,9,13,'#b97543').hl(x,y,11,paper);
        }
        a.poly([[159,14],[193,14],[217,167],[135,167]],'#ffc75225');
        for(const x of [140,212]){
            a.vl(x,0,31,ink).r(x-5,29,11,18,ink).r(x-3,32,7,11,gold).r(x-2,34,4,8,paper);
            glow(a,x,37,40,'#fa9427');
        }
        put(147,63,furnishing(58,20,50,b=>{
            b.r(0,48,58,22,ink).r(2,49,54,13,'#bd7140').hl(0,49,58,paper).r(5,63,48,5,brass);
            for(let i=0;i<3;i++){
                const r=27-7*i;
                b.ell(29,28,r,r,gold).ell(29,28,r-2,r-2,i%2?sea:navy);
            }
            b.ell(29,28,8,8,brass).ell(29,28,6,6,gold).ell(29,28,4,4,paper);
            for(let i=0;i<3;i++)mark(b,i*15+14,56,correct[i],ink);
            glow(b,29,28,34,'#e59433');
        }),'archive_wheel',action('Survey lamp','wheel'));
        put(38,176,FURN.bookCrate(),'archive_log',detail('Survey notebook','“The stones were already worn when the well was dug. To save the steps, we copied their signs onto a lamp. Turn the masks until the light touches all three.”\n\nWestern Field, 1926.'));
        put(251,179,FURN.lamp());put(284,182,FURN.trunk());
        roomLight(map,176,82,96,'#ffb854');roomLight(map,251,184,60,'#ffbc5c');
    }};
    // Facsimiles stay available where they were found, including on a
    // return trip after loading a save. Picture scales the paper as one unit.
    function document(a,title){
        a.r(0,0,200,130,'#77503d').r(1,1,198,128,'#eed7a5').hl(2,1,196,paper);
        const R=rng(title);
        for(let i=0;i<410;i++)a.hl(2+194*R(),2+124*R(),1+R()*3,'#94412120');
        for(let i=0;i<10;i++)a.ell(R()*200,R()*130,5+7*R(),4+9*R(),'#b34c110e');
        miniText(a,'WESTERN FIELD',10,8,navy);miniText(a,title,186-title.length*4,8,navy);
        a.hl(9,16,182,brass).vl(98,2,126,'#ffe8b955').vl(99,2,126,'#9b531825');
    }
    function atlas(g,a){
        document(a,'PLATE 14 / 1926');
        const pen='#795339';
        // The broken walls, rail elbow and palm follow the survey coordinates.
        const x=u=>round((u-550)*.29)+8,y=v=>round((v-1140)*.29)+20;
        for(const [u,v,w,h] of [[608,1216,96,22],[832,1216,22,96],[800,1344,64,19],[640,1248,126,16],[750,1248,16,54],[640,1248,16,53],[640,1291,53,11]]){
            a.r(x(u),y(v),w*.29,h*.29,pen).r(x(u)+1,y(v)+1,w*.29-2,h*.29-2,'#c49964');
        }
        for(let i=7;i<122;i+=4)a.vl(i,99,9,brass);
        for(let i=60;i<102;i+=4)a.hl(118,i,9,brass);
        a.hl(6,101,116,navy).hl(6,105,120,navy).vl(120,58,43,navy).vl(124,58,47,navy);
        miniText(a,'RAIL HALT',24,113,pen);
        a.line(11,115,19,115,pen).line(11,115,15,112,pen).line(11,115,15,118,pen);
        a.vl(15,28,13,navy).poly([[11,31],[15,24],[20,31]],navy);
        miniText(a,'N',13,43,navy);
        const u=x(859),v=y(1320);
        a.ell(u,v,7,7,ruby).ell(u,v,5,5,paper).r(u-2,v-1,5,3,ink);
        for(let j=0;j<4;j++)a.hl(60+j*8,88-j*3,5,ruby);
        a.vl(111,69,15,pen);
        for(let k=-1;k<=1;k++)a.line(111,71,111+6*k,67,sea).line(111,71,111+7*k,73,sea);
        a.line(u+2,v-6,u+11,v-22,ruby);miniText(a,'CISTERN',99,39,ruby);
        a.vl(132,20,101,brass);miniText(a,'RIM > CORE',162,25,pen,true);
        for(let i=0;i<3;i++){
            const v=48+i*28;a.ell(162,v,9,9,navy);mark(a,162,v,correct[i],paper);
            miniText(a,marks[correct[i]],162,v+11,ink,true);
        }
    }
    function waybill(g,a){
        document(a,'CARRIAGE / 1926');
        const sepia='#563f39',tan='#a27b51',dark='#302733';
        a.r(9,22,92,83,paper).r(13,26,84,74,tan).r(13,27,84,36,'#d3b684');
        a.ell(76,39,8,8,paper).poly([[13,65],[37,32],[70,65]],tan)
            .poly([[37,32],[70,65],[42,65]],sepia);
        for(let i=0;i<18;i++)a.hl(18+hash2(1,i)*62,82+hash2(2,i)*15,11,sepia);
        // Seat, driver and roped glass crate in the open cab.
        a.r(21,48,68,6,dark).r(24,54,3,28,sepia).r(82,54,3,28,sepia)
            .r(21,77,68,12,dark).hl(21,78,68,'#ead49c');
        for(const x of [29,73])a.ell(x,89,8,8,dark).ell(x,89,4,4,tan).ell(x,89,2,2,sepia);
        a.r(31,60,25,18,dark).r(32,61,23,15,tan).line(32,61,54,74,sepia).line(32,74,54,61,sepia);
        for(const x of [35,50])a.vl(x,61,15,paper);
        a.ell(70,61,6,6,sepia).ell(70,58,7,3,paper).r(66,64,7,3,dark)
            .poly([[59,77],[62,67],[74,66],[80,77]],paper).ell(70,72,6,3,sepia).ell(70,72,4,2,tan);
        const R=rng('collodion');
        for(let i=0;i<190;i++)a.px(13+83*R(),27+72*R(),'#fdeebb52');
        miniText(a,'GIZA / NEG. 411',55,111,sepia,true);
        a.r(106,26,86,60,'#f9e9be').hl(106,26,86,tan).hl(106,85,86,tan);
        for(let i=0;i<4;i++)a.hl(111,40+i*12,76,'#b89161');
        miniText(a,'1 / WOODEN CASE',113,32,ink);
        miniText(a,'GLASS PLATES',113,44,ink);
        miniText(a,'PASSENGER FARE',113,56,ruby);
        miniText(a,'SEAT  1',113,68,ink);
        a.ell(168,80,13,12,ruby).ell(168,80,12,11,paper);
        miniText(a,'PAID',168,78,ruby,true);
        miniText(a,'M. HALE',111,99,sea);
        miniText(a,'I COUNTED PEOPLE.',111,111,sea);
    }
    // All discoveries live in story flags. No open room or puzzle is saved.
    scene('archive_tin',{speaker:'First aid',
        text:()=>sflag('injured')?'Fresh gauze and a roll of tape. Someone has already torn off two strips for the next patient.':
            'A stack of towels, clean sheets, and a note. “We’re all right for cotton. Send coffee.”',
        choices:[{text:'Get patched up.',when:()=>!!sflag('injured'),onSelect:()=>{
            sflag('archive_aid',true);healInjury('infirmary');
        }},{text:'Close the tin.'}]
    });
    scene('archive_notes',{speaker:'Night register',
        text:'A piece of card serves as a bookmark. “The night I broke my wrist, Dr Hale sat beside me until first light. She showed me how to print a picture with one good hand.”\n\nOn the back, a sketch of a camera above a door under the blue equipment canopy, south of Hana’s tent.'
    });
    scene('archive_enlarger',{speaker:'Contact sheet',
        text:()=>sflag('archive_photo')?'The two signatures overlap exactly. Anyone with access to this page could have made the copy.':
          'The last frame shows a page of the lamp register from the main gate. Miriam’s signature ends in a tiny dot. Even the nick where her pen caught the paper is sharp.'+
            (sflag('trace_carbon')?' I have a copy of a shuttle booking to compare it with.':' The register should still be at the main gate.'),
        choices:[{text:()=>has('camera')?'Overlay the two images in the camera.':has('uv')?'Compare the outlines under UV.':'Line up the two pages by hand.  (5 min)',
            when:()=>!!sflag('trace_carbon')&&!sflag('archive_photo'),onSelect:()=>{
                if(!has('camera')&&!has('uv'))clockAdvance(5);
                sflag('archive_photo',true);sflag('trace_copy',true);skillXP('photography',12);
                const text='The nick in Miriam’s old signature sits right under the one on the shuttle booking. Someone traced it. I still can’t say who took that seat.';
                storyNote('The nick in the paper',text);Dlg.open('Contact sheet',text);
            }},{text:'Put the sheet back.'}]
    });
    scene('archive_map',{speaker:'Western Field, 1926',
        text:'A blue line runs to the ruins just north of the railway, west of the main road. A ladder beside a palm leads down to a cistern.\n\n“Masks of the survey lamp, from rim to centre. A star above the bank, a reed at the edge, water below.”',
        choices:[{text:'Copy the surveyor’s sketch.',when:()=>!sflag('archive_chart'),onSelect:()=>{
            sflag('archive_chart',true);storyNote('A surveyor’s sketch','West of the main road. Look beside the palm at the ruined walls just north of the railway. The cistern lamp reads star, reed, water from rim to centre.');Sfx.get();
        }},{text:'Unfold the sketch.',onSelect:()=>Picture.show(atlas)},
            {text:'Close the atlas.'}]
    });
    scene('archive_steps',{speaker:'Survey ladder',
        text:()=>sflag('archive_open')?'The service ladder is still in place. There’s a light below the stone rim.':
            'A blue hatch with a wave on the lid. The iron latch has rusted shut. Through the gap I can see a ladder and the reflection of a lamp.',
        choices:[{text:()=>sflag('archive_open')?'Climb down.':has('rope')?'Pull the hatch open with the rope.':has('picks')?'Lift the latch with a pick.':'Work the latch loose.  (10 min)',
            onSelect:()=>{
                if(!sflag('archive_open')&&!has('rope')&&!has('picks'))clockAdvance(10);
                sflag('archive_open',true);Game.goInside({to:'INT_CISTERN',x:838,y:1314,w:42,h:20});
            }},{text:'Leave it.'}]
    });
    const ticket='Photograph of a waybill';
    ITEM_INFO[ticket]={desc:'Western Field, 1926. A seat for a crate of glass negatives. A stamp covers the fare.',key:1};
    scene('archive_wheel',{speaker:'Survey lamp',
        text:()=>sflag('archive_solved')?'The tin is back in its hiding place. In the light, three old marks are just visible on the stone.':
            'A surveyor’s lamp points at three worn carvings. Each brass ring turns independently. Line the signs up under the pointer, from sky to river.'+
            (has('compass')?' The compass puts the outer ring on its bearing.':'')+(has('lamp')?' My lamp picks out the inner notch.':''),
        choices:[{text:'Turn the masks.',when:()=>!sflag('archive_solved'),onSelect:()=>{
            playMinigame('archivesight',{},r=>{
                if(!r.ok||sflag('archive_solved'))return;
                sflag('archive_solved',true);pocket(ticket,1,true);skillXP('hieroglyphs',20);
                const text='On the photograph a wooden crate sits beside a driver. Its waybill reads “Glass plates, one passenger fare. Western Field, 1926.”\n\nInside the lid, a line in Miriam’s hand. “All those years I counted people.”\n\nIn the margin she drew a way out through the cistern wall. A pencilled arrow ends at the quarry road.';
                storyNote('The passenger in the front seat',text);Dlg.open('Under the third step',text);
            });
        }},{text:'Unfold the waybill.',when:()=>!!sflag('archive_solved'),onSelect:()=>Picture.show(waybill)},
            {text:'Step away.'}]
    });
    return {prepare};
})();
