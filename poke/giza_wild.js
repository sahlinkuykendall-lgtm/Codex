// The dry wadi. The journal, task and keepsakes live in the ordinary save.
// Tracks, the mat and the owl's post are targets. Animals never block a path.
const GizaWild = (() => {
    const {sin,cos,round,floor,min,max,hypot,abs,PI}=Math;
    const ink='#302036', dusk='#76404a', rust='#af5430', fur='#eb9548',
        sand='#f6bb67', cream='#ffe7af', white='#fff4d6', gold='#ffc84b';
    const name='The third little shadow', photo='The three wadi foxes';
    // The van tracks and the den move with the Ministry post.
    const wadi = ([x,y])=>[GizaRoad.east(x),y];
    const trail=[[2451,1620],[2437,1667],[2446,1702],[2479,1721],[2486,1762],[2513,1800],[2537,1809]].map(wadi);
    const mat=wadi([2461,1780]), den=wadi([2514,1805]);
    let active, t=0, px, py, quiet=0, outside=0, ready=false, hide;
    const done=()=>sflag('wadi_record');
    const alert=()=>!!sflag('night_blackout');
    const dist=(p,x,y)=>hypot(p.x-x,p.y-y);
    const entries=[
        ['wild_post','Feather on the post',1391,1358],
        ['wild_tracks','Tiny paw prints',...trail[0]],
        ['wild_hide','Woven mat',...mat],
    ];
    AREAS.archaeologist.sideIds.add('wadi');
    AREAS.archaeologist.sideQuests.push({name,done:()=>!!done()});
    TASK_TARGETS.wadi=()=>sflag('wadi_prints')?'wild_hide':'wild_tracks';
    function follow(prints){
        if(done() || (prints?sflag('wadi_prints'):sflag('wadi_start')))return;
        if(prints)sflag('wadi_prints',true);
        sflag('wadi_start',true);
        task('wadi',prints?'Follow the paw prints south. Hold V near the woven mat, then stand still.':
            'Find the little tracks between the two white vans east of the Ministry post.');
    }
    scene('wild_post',{
        speaker:'System',
        text:()=>done()?'A small feather is caught under the nail. Another night on watch.':
            'A barred feather under a drawing pin. Behind it, a torn strip from a field notebook.\n\n“Owl at the gate again. Two more ears by the Ministry vans, then four, then six. Must take a cushion next time. M.”',
        get choices(){return done()||sflag('wadi_start')?[]:[
            {text:'Look for those tracks.',onSelect:()=>follow(false)},{text:'Leave the feather.'}];}
    });
    scene('wild_tracks',{
        speaker:'System',
        text:()=>done()?'Three sets of prints, the smallest still skipping.':
            'Little pads and claws in a neat line between the vans. Two sets of smaller prints keep crossing it.\n\nUnder the wheel, a red thread. Another down the bank, on a woven mat. The tracks lead south along the dry wadi.',
        get choices(){return done()?[]:[{text:'Follow the prints south.',onSelect:()=>follow(true)},{text:'Step away.'}];}
    });
    const sketch='Miriam’s fox sketch';
    ITEM_INFO[sketch]={desc:'A vixen, two kits and a crooked ear. On the back, in pencil, “The third little shadow. Same ear as her mother.”'};
    function commit(mark){
        if(done())return;
        sflag('wadi_record',mark);
        taskDone('wadi');
        if(mark==='flags'){
            rep('bedouin',4,true);
            storyNote(name,'I marked a wide turn around the den for the drivers. Three small shadows crossed the old tyre marks after dark.');
        }else{
            skillXP('desert',20);
            storyNote(name,'The youngest fox has the same bent ear as her mother. Miriam saw it too. Her drawing was tucked into the edge of the mat.');
            pocket(sketch);Picture.show(watercolour);
        }
    }
    scene('wild_hide',{
        speaker:'System',
        text:()=>{
            if(!ready)return 'The mat is still warm. Two eyes blink in the dark under the ledge. Gravel shifts under your boot.\n\nStand still by the mat for a moment, then look again. Hold V to creep closer.';
            if(done())return done()==='flags'?'The vans give the flags a wide berth. One of the kits has fallen asleep with its chin on the other.':'The little fox is digging her own hole now. Up comes a tiny fountain of sand.';
            return (alert()?'The engines have fallen silent. You hear claws on stone.\n\n':'')+
                'A desert fox trots out with two kits. The smaller one has a crooked ear. Her mother turns her head. The same ear.\n\nA folded sketch peeks out of the mat. Beside it, two survey flags. The van tracks cut very close.';
        },
        get choices(){
            if(done()==='sketch')return [{text:'Unfold the sketch.',onSelect:()=>Picture.show(watercolour)},{text:'Leave.'}];
            if(!ready || done())return [];
            return [
                {text:'Mark a detour for the vans.',onSelect:()=>commit('flags'),nextScene:'wild_flags'},
                {text:'Keep the sketch. Leave no signs.',onSelect:()=>commit('sketch')},
                {text:'Watch a little longer.'}
            ];
        }
    });
    scene('wild_flags',{speaker:'System',text:'You plant both flags well clear of the burrow. A driver at the shelter lifts a hand to say he’s seen. The smallest fox makes a lunge for her mother’s tail and misses.'});

    // Home positions and escape paths. The owl at the gate sits on the sign.
    const birds=[
        [1384,1314,1,1],[717,1224,-1,1],[1072,736,-1,1],[GizaRoad.east(2447),1743,1,1,true],
        [260,486,1,0],[304,479,1,0],[224,500,-1,0],[1520,1144,-1,1],
        [473,842,1,1],[GizaRoad.east(2318),894,1,1,true],
        [3230,1285,1,1,true],[4480,1618,-1,1,true],
    ].map(([x,y,dir,owl,stake])=>({x,y,dir,owl,stake,flight:0}));
    // beetles, scorpions and sand snakes. They retreat on footfall.
    const small=[
        [1106,1603,0],[1317,1851,0],[1409,1451,1],[1318,1182,0],
        [976,1017,0],[1064,1102,1],[1769,1186,2],[1690,1193,0],
        [1550,1048,1],[561,1099,0],[340,635,2],[720,1370,0],
        [879,1254,1],[1946,1101,0],[1804,1630,1],[1660,1675,0],
        [GizaRoad.east(2591),1770,2],[GizaRoad.east(2647),1652,1],[GizaRoad.east(2352),1546,0],[GizaRoad.east(2544),968,1],
        [1110,676,0],[1392,492,1],[805,496,2],[549,565,1],
        [429,1583,2],[623,1480,0],[337,1067,0],[1222,1545,1],
        [2680,1194,0],[3385,1231,1],[4212,1254,0],[4640,1190,2],[5190,1239,1],
        [2320,1630,1],[3650,1688,0],[4660,1676,1],[5325,1632,2],
    ].map(([x,y,k],i)=>({x,y,k,i,escape:0}));
    function prepare(m){
        if(!m.outdoor || !area().giza || m.ents.some(e=>e.id==='wild_hide'))return;
        for(const [id,label,x,y] of entries){
            const e=World.addEnt(m,{id,label,x,y,w:0,d:0,script:id});
            if(id==='wild_hide')hide=e;
        }
    }
    function enter(m){
        active=m.outdoor && area().giza && m.ents.includes(hide)?m:null;
        t=quiet=outside=0;
        ready=false;
        delete PHOTO_SUBJECTS.wild_hide;
        if(!active)return;
        px=Game.player.x;py=Game.player.y;
        for(const b of birds)b.flight=0;
        for(const b of small)b.escape=0;
    }
    function step(dt){
        if(!active || Game.map!==active)return;
        const p=Game.player,moving=dist(p,px,py)>.02,soft=!!Game.keys.sneak;
        // Keep credit for the portrait even if a full phone album later
        // drops the oldest exposure.
        if(!sflag('wadi_photo') && Story.s.photos?.[0]?.what===photo)sflag('wadi_photo',true);
        px=p.x;py=p.y;t+=dt;
        const near=dist(p,...den), dark=alert();
        if(near<27 || (near<118 && moving && !soft)) quiet=0;
        else if(near<145) quiet+=dt*(soft||dark?2:1);
        else quiet=0;
        const out=near>=145||quiet>.82;
        outside=max(0,min(1,outside+dt*(out?1.35:-3.8)));
        ready=outside>.75 && out;
        hide.label=ready?'Wadi foxes':'Woven mat';
        if(ready)PHOTO_SUBJECTS.wild_hide=photo;
        else delete PHOTO_SUBJECTS.wild_hide;
        for(const b of birds){
            const range=dist(p,b.x,b.y);
            if(b.flight>0){
                b.flight+=dt;
                if(b.flight>6)b.flight=0;
            } else if(moving && range<(soft?21:dark?43:61)) b.flight=.01;
        }
        for(const b of small){
            if(dist(p,b.x,b.y)<(soft?11:49) && moving)b.escape=min(1,b.escape+dt*3.5);
            else b.escape=max(0,b.escape-dt*.63);
        }
    }
    function paw(A,x,y,c){
        A.ell(x,y,2,1,c).px(x-3,y-2,c).px(x-1,y-3,c).px(x+1,y-3,c).px(x+3,y-2,c);
        A.hl(x-1,y+2,3,'#ffe5a8');
    }
    function ground(g,m,cx,cy){
        if(active!==m||cx+Game.VW<GizaRoad.east(2310)||cy+Game.VH<1400)return;
        const A=pa(g);g.save();g.translate(-cx,-cy);
        for(let i=1;i<trail.length;i++){
            const [x,y]=trail[i-1],[u,v]=trail[i],n=round(hypot(u-x,v-y)/10);
            for(let j=0;j<n;j++){
                const X=round(x+(u-x)*j/n),Y=round(y+(v-y)*j/n);
                paw(A,X+(j%2?3:-2),Y,'#774336');
                if(j%2)A.ell(X-8,Y+2,1,1,'#ab7052').px(X-7,Y,'#774336');
            }
        }
        const [x,y]=mat;
        A.ell(x,y,20,5,'#7b433650');
        for(let v=-6;v<=5;v++){
            const l=x-14-floor(v/2);
            A.hl(l-3,y+v,35,v%2?'#f5c57e':'#975539').hl(l,y+v,29,v%2?'#b84739':'#9c3837');
            for(const u of [2,5,23,26])A.px(l+u,y+v,cream);
            const d=6-abs(v);
            A.hl(l+14-d,y+v,d*2+1,sand).hl(l+16-d,y+v,d*2-3,'#276769');
        }
        const [X,Y]=den;
        A.ell(X,Y+1,36,7,'#7b433665');
        for(const [dx,dy,r] of [[-23,0,10],[16,-3,16],[-7,-8,13],[30,3,6],[-32,5,5]]){
            A.ell(X+dx,Y+dy-r/2,r,floor(r*.7),dusk)
             .ell(X+dx,Y+dy-r/2-2,r-1,floor(r*.7)-1,'#bd8056')
             .ell(X+dx-2,Y+dy-r+1,floor(r*.68),floor(r*.31),sand);
        }
        A.ell(X,Y-4,15,9,dusk).ell(X,Y-3,13,7,ink).hl(X-11,Y+4,24,'#ad6843');
        for(let i=0;i<16;i++)A.r(X+round(sin(i*8)*30),Y+5+i%5,2,1,i%2?dusk:cream);
        g.restore();
    }
    // A vixen and two smaller kits, each with its own gait and ear flick.
    function fox(A,x,y,dir,i,moving,time){
        const g=A.g, pup=i>0, w=pup?5:9, phase=time*13+i*2;
        const coat=i===1?'#d87940':fur;
        g.save();g.translate(round(x),round(y));g.scale(dir,1);
        A.ell(0,0,w+4,2,'#22152769');
        const hip=pup?-5:-8, skip=moving?round(sin(phase)*1.5):0;
        // Curved brush, pale tip.
        const wave=sin(time*3+i), n=pup?10:17;
        for(let j=0;j<n;j++){
            const a=j/n;
            const X=w-2+j,Y=round(hip+2+sin(a*3.5)*2+wave*a*3-4*a*a);
            const r=round((pup?1.5:2.2)*sin(a*PI))+1;
            A.vl(X,Y-r,2*r+1,ink).vl(X,Y-r+1,2*r-1,a>.68?cream:rust);
            if(a<.72)A.vl(X,Y-r+1,r,coat);
        }
        for(let j=0;j<4;j++){
            const u=round((j<2?-w+2:w-2)+(j%2)*2-1),f=moving?phase+(j%2)*PI+j*.7:0;
            const dx=round(sin(f)*3),v=moving&&cos(f)<-.25?-2:0;
            A.line(u,hip,u+dx,v-1,ink).line(u+1,hip,u+dx+1,v-1,j%2?rust:dusk)
             .hl(u+dx-1,v,3,ink);
        }
        const H=hip+skip;
        A.ell(0,H,w+1,pup?4:5,ink).ell(0,H,w,pup?3:4,coat)
         .hl(-w+3,H-(pup?3:4),2*w-5,sand)
         .ell(-2,H+2,w-4,pup?1:2,cream);
        const X=-w+1,Y=H-(pup?3:5)+(!moving&&sin(time*2+i)>.83?2:0);
        // Prominent dark-edged ears, the left ear of the youngest folds.
        for(const k of [-1,1]){
            const a=X+k*3,b=Y-3,d=a+k*3,
                y1=b-((i!==1&&k===-1)?4:pup?6:8)+(sin(5*time+k)> .95?2:0);
            A.poly([[a-3,b+3],[d-1,y1],[d+1,y1+2],[a+3,b+3]],ink)
             .poly([[a-2,b+2],[d,y1+2],[a+2,b+2]],sand)
             .line(d,y1+3,a,b,dusk);
        }
        A.ell(X,Y,6,4,ink).ell(X,Y,5,4,coat)
         .hl(X-2,Y-4,5,sand).ell(X-2,Y+2,4,2,cream)
         .r(X-7,Y+1,4,2,cream).r(X-8,Y+1,2,2,ink);
        A.hl(X-4,Y-2,3,white).hl(X-4,Y,2,ink);
        if(sin(time*2.7+i)<.987)A.vl(X-3,Y-1,2,ink).px(X-4,Y-1,gold);
        A.px(X-5,Y+3,rust).px(X+2,Y,cream);
        g.restore();
    }
    // A page out of Miriam's field book. Its pinholes line up with the
    // empty ones in the margin of the feather note back at the gate.
    function watercolour(g,A,W,H){
        const r=rng('wadi observations'), sepia='#72412d', paper='#f3dfac';
        A.r(0,0,W,H,'#7a472d').r(1,1,W-2,H-2,paper);
        for(let i=0;i<12;i++)A.ell(floor(r()*W),floor(r()*H),26,13,'#a46d2915');
        for(let i=0;i<430;i++)A.r(2+r()*(W-5),1+r()*(H-3),2,1,'#89412c20');
        for(let y=12;y<H;y+=16)A.ell(7,y+1,2,2,cream).ell(7,y,2,2,'#754128');
        A.vl(14,3,H-6,'#ac4c42').hl(20,23,W-32,'#ba8a5e');
        Txt.draw(g,'FIELD NOTES   /   DRY WADI',21,7,{col:sepia});
        const sun='#da7646';
        A.ell(207,53,20,20,'#e6a461').ell(207,53,17,17,sun);
        for(let j=0;j<4;j++) A.hl(180+j*2,59+j*3,52,paper);
        for(let i=0;i<2;i++){
            const x=[154,192][i], y=[39,51][i];
            A.poly([[x-33,78],[x,y],[x+36,78]],'#c88751')
             .poly([[x-3,78],[x,y],[x+36,78]],'#a46145')
             .line(x-34,78,x,y,cream);
        }
        for(let i=0;i<120;i++)A.hl(22+r()*(W-65),77+r()*46,4+floor(24*r()),'#994b2f36');
        g.save();g.translate(92,94);g.scale(3,3);fox(A,0,0,1,0,false,.2);g.restore();
        g.save();g.translate(163,113);g.scale(2,2);fox(A,0,0,-1,1,false,1);g.restore();
        g.save();g.translate(221,102);g.scale(2,2);fox(A,0,0,1,2,false,1);g.restore();
        A.line(44,77,33,86,sepia).line(33,86,42,106,sepia).line(42,106,65,106,sepia);
        Txt.draw(g,'Same ear!',66,101,{col:sepia});
        A.hl(20,H-26,W-30,'#ba8a5e');
        Txt.draw(g,'The third little shadow.',21,H-21,{col:sepia});
        Txt.draw(g,'M. Hale',W-14,H-21,{col:sepia,align:'right'});
        paw(A,W-18,15,sepia);
    }
    watercolour.W=266;watercolour.H=155;
    function family(A,time){
        const [X,Y]=den;
        if(outside<.3){
            if(sin(time*3)<.94) A.r(X-5,Y-4,2,2,gold).r(X+2,Y-4,2,2,gold);
            A.px(X-6,Y-4,white).px(X+3,Y-4,white);
        }
        for(const [i,dx,dy,dir] of [[0,1,-19,1],[1,-27,12,-1],[2,19,22,1]]){
            const r=min(1,max(0,outside*1.6-i*.3));
            if(!r)continue;
            const w=time*1.6+i*2, drift=max(0,sin(w))*(i?7:3);
            const u=X+r*(dx+drift*dir),v=Y+r*dy;
            if(dist(Game.player,u,v)<14)continue;
            A.g.globalAlpha=min(1,r*2.5);
            fox(A,u,v,dir,i,r<1||drift>.9,time);
            A.g.globalAlpha=1;
        }
        if(done()==='flags'){
            for(const [u,v] of [[GizaRoad.east(2554),1749],[GizaRoad.east(2580),1845]]){
                const d=round(2*sin(time*4+v));
                A.vl(u,v-24,25,ink).vl(u+1,v-24,25,sand)
                 .poly([[u+2,v-24],[u+17,v-22+d],[u+2,v-14]],'#c63837')
                 .line(u+2,v-24,u+16,v-22+d,'#ff9151');
            }
        }
    }
    function bird(A,b,time){
        const {x,y,flight,dir,owl}=b;
        const f=flight<3?flight:max(0,6-flight);
        const X=x+round(dir*80*f),Y=y-round(f*59+sin(f*2)*10);
        if(owl && b.stake && dist(Game.player,x,y+23)>19){
            // Reclaimed survey stakes, with blue surveyor's twine.
            A.ell(x,y+22,7,2,'#3220335c').r(x-2,y,5,22,ink).r(x-1,y,2,21,'#af7d57')
             .hl(x-4,y,9,sand).r(x-2,y+5,5,3,'#298d96').hl(x-2,y+5,5,'#86e0d3');
        }
        if(flight===3 || f>2.95)return;
        if(flight>0){
            const v=round((owl?11:8)*sin(time*(owl?12:16)+x));
            for(const k of [-1,1]){
                const a=X+k*7; const q=X+k*(owl?17:13);
                A.poly([[X,Y],[a,Y-5],[q,Y+v],[a,Y],[X,Y+3]],ink)
                 .line(a,Y-4,q,Y+v,cream).line(X,Y-1,a,Y-5,sand);
                for(let j=0;j<3;j++)A.line(a,Y-2,q-3*j*k,Y+v+2*j,'#926044');
            }
            A.ell(X,Y,4,3,ink).hl(X-3,Y-2,6,cream);
        } else if(owl){
            A.ell(x,y-6,6,7,ink).ell(x,y-7,5,6,'#9d6247').ell(x,y-6,3,5,cream);
            for(const k of [-1,1]){
                A.ell(x+4*k,y-6,1,3,dusk).px(x+3*k,y-7,sand).px(x+k,y-4,dusk)
                 .hl(x+2*k-1,y-1,3,gold);
            }
            const a=x+round(sin(time*.94+x)),v=y-13;
            A.ell(a,v,7,5,ink).ell(a,v,6,4,sand);
            for(const k of [-1,1]){
                const u=a+3*k;
                A.ell(u,v,3,3,cream).ell(u,v,2,2,dusk);
                if(cos(time*2.3+y)>.982)A.hl(u-2,v,5,ink);
                else A.ell(u,v,1,1,gold).vl(u,v-1,3,ink).px(u+1,v-1,white);
            }
            A.vl(a,v+2,2,rust).hl(a-1,v-4,3,dusk);
        }else{
            const h=round(sin(time*2+x));
            A.hl(x-7,y+2,15,'#77c6d6').ell(x,y-2,6,3,ink).ell(x,y-3,5,2,cream)
             .ell(x-2,y-3,3,1,'#708f99').r(x+2,y-7+h,3,6-h,white)
             .ell(x+4,y-8+h,3,2,white).px(x+5,y-9+h,ink).hl(x+6,y-8+h,5,gold);
        }
    }
    function groundling(A,b,time,dark){
        const {i,k,escape}=b, dir=i%2?1:-1, phase=time*(dark?1.7:1)+i;
        const x=b.x+round((sin(phase*.63)*12+escape*26)*dir);
        const y=b.y+round(cos(phase*.72)*4-escape*5);
        if(dist(Game.player,x,y)<13)return;
        const g=A.g;
        g.save();g.translate(x,y);g.scale(dir*(cos(phase*.63)<0&&escape===0?-1:1),1);
        if(k===2){
            let h;
            for(let j=-22;j<=2;j++){
                h=round(3*sin(phase*4+j*.42));
                const r=j<-17?1:2;
                A.vl(j,h-r,2*r+1,ink).vl(j,h-r+1,2*r-1,j%5===0?dusk:fur).px(j,h-r+1,sand);
            }
            A.ell(3,h,4,3,ink).ell(3,h,3,2,sand).px(5,h-1,ink).px(5,h+1,ink);
            if(sin(phase*6)>.2)A.hl(8,h,3,'#cd4652');
        } else {
            for(let j=-2;j<=2;j+=2){
                const u=round(sin(phase*12+j));
                A.line(j,0,j+u,4,ink).line(j,0,j-u,-4,ink);
            }
            if(k===1){
                const tail=round(2*sin(phase*3));
                A.ell(0,0,5,2,ink).hl(-2,-1,6,fur);
                for(const v of [-1,1]){
                    A.line(2,0,6,v*3,ink).ell(7,v*3,2,2,ink).hl(6,v*3,3,sand).px(9,v*3,ink);
                }
                for(let j=0;j<7;j++) {
                    const u=round(-4-4*sin(j*.69)),v=round(-j*1.55+tail*j/6);
                    A.ell(u,v,1,1,ink).px(u,v,fur);
                }
                A.px(1,-8+tail,gold);
            } else {
                A.ell(0,0,4,3,ink).ell(0,-1,3,2,'#117f80')
                 .hl(-2,-2,4,'#80ead6').hl(-2,0,5,ink).vl(3,-2,4,ink)
                 .line(3,0,6,-2,ink).line(3,0,6,2,ink);
            }
        }
        g.restore();
    }
    function draw(g,m,cx,cy){
        if(active!==m)return;
        const A=pa(g), dark=alert(), motion=Game.set.motion===1, time=motion?t*.42:t;
        const visible=(x,y,r)=>x>cx-r&&y>cy-r&&x<cx+Game.VW+r&&y<cy+Game.VH+r;
        g.save();g.translate(-cx,-cy);
        for(const b of small)if(visible(b.x,b.y,58))groundling(A,b,time,dark);
        for(const b of birds)if(visible(b.x,b.y,b.flight?280:35))bird(A,b,time);
        if(visible(...den,108))family(A,time);
        const [x,y]=trail[0];
        if(visible(x,y,50)){
            A.line(x-7,y+5,x,y+1,'#f85e45').line(x,y+1,x+6,y+2,'#ff8651');
            paw(A,x,y-5,'#432234');
        }
        if(visible(1391,1358,55)){
            A.line(1382,1358,1393,1350,cream).line(1385,1354,1393,1349,sand)
             .line(1384,1357,1395,1350,cream).px(1391,1352,ink).px(1388,1354,ink);
        }
        for(const [id,,u,v] of entries){
            if(done() || id==='wild_post'&&sflag('wadi_start') || id==='wild_tracks'&&sflag('wadi_prints'))continue;
            const pulse=motion?2:round((sin(time*3+v)+1)*1.65);
            if(visible(u,v,27) && pulse>0 && dist(Game.player,u,v)>14){
                A.hl(u-pulse,v-7,pulse*2+1,gold).vl(u,v-7-pulse,2*pulse+1,cream).px(u,v-7,white);
            }
        }
        g.restore();
    }
    return {prepare,enter,step,ground,draw};
})();
