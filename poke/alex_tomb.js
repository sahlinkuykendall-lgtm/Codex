// Alexandria • The west gallery. Changes stay local until the player
// has both the photograph and the letter. Text and choices stop all clocks.
const AlexTomb=(()=>{
    const {sin,cos,abs,max,min,floor,hypot,round}=Math;
    const ink='#0b1020',night='#151d35',gold='#ffd180',ivory='#fff0ca',mint='#80efd8',mist='#bccde3',rose='#ffa089';
    const label=(...args)=>GizaArrival.label(...args),halo=(...args)=>GizaArrival.halo(...args);
    const clamp=(n,lo,hi)=>min(hi,max(lo,n));
    const names=['Serapeum   /   West gallery','Kom el-Shoqafa   /   Below','The flooded shaft','The first House'];
    const guards=[271,553],screens=[165,363,657];
    const symbols=['Sun','Reed','Wave'];
    const width=s=>[800,560,480,480][s.area];
    const distracted=(s,i)=>s.lure===i&&s.t<s.until;
    const beam=(s,i)=>distracted(s,i)?s.aim:.88*sin(s.t*1.67+i*1.9);
    const shelter=(s)=>s.low&&screens.some(x=>abs(s.x-x)<33&&s.y<201);
    const guarded=s=>!s.permit&&!s.clear&&s.area===0;
    const action=(name,x,y,help)=>({name,x,y,help});
    function points(s){
        if(!s.area)return [action('door',52,156,'Push the marked stone'),
            ...(!s.cistern?[action('sluice',412,152,'Inspect the sluice')]:[])];
        if(s.area===1)return [action('lock',265,156,'Study the three seals'),
            ...(!s.fragment?[action('bone',475,155,'Examine the scraps')]:[])];
        if(s.area===2)return [action(['winch','pin','pull'][s.task],[72,408,240][s.task],164,
            ['Wind the slack out','Knock out the pin','Lift the slab'][s.task])];
        return [!s.photo?action('photo',240,156,'Photograph the jar labels'):action('letter',240,214,'Read the folded letter')];
    }
    const near=s=>points(s).find(p=>hypot(s.x-p.x,s.y-p.y)<(p.name==='letter'?52:42));
    function say(s,who,text,done=null,choices=null){
        s.page={who,text,done,choices,sel:0,elapsed:0};
    }
    function ask(s,who,text,choices){say(s,who,text,null,choices);}
    function place(s,area,x,y){
        Object.assign(s,{area,x,y,dir:DIR.left,walk:false,low:false,alert:0,seen:false});
    }
    function start(c){
        const s=c.activity={kind:'tomb',permit:!!c.f.ch3_permit,early:c.old.flags.ch2_reader==='foundation',
            pebbles:2,sling:c.f.ch3_drain==='hoist',t:0,step:0,tries:0,cistern:false,fragment:false,clear:false,photo:false,ring:0,order:[],task:0,seconds:22};
        place(s,0,748,196);
        say(s,s.permit?'The Ministry seal':'After closing',s.permit?
            'The watchman initials your permit. “The gallery runs west. The damp stops at the last block. I always wondered why.”':
            'Reach the marked stone to the west. Hold V behind a stone barrier. From cover, throw a pebble with F to draw a lamp aside. You have two.');
    }
    function leave(c,s){
        const prev=s.page;
        ask(s,'Return to the surface?','Leaving now restarts the descent next time. Nothing you found below will be recorded.',[
            ['Stay here',()=>s.page=prev],['Leave the galleries',()=>c.resolve({left:true})]]);
        s.page.leaving=true;
    }
    function caught(s){
        const x=s.x>390?748:363;
        s.alert=0;
        place(s,0,x,180);
        ask(s,'Boots on stone','“This gallery is closed.” Your shadow slips out of the beam just as a radio crackles. Both men turn away.',[
            ['Double back and try again',()=>{}],
            ['Wait until the guards change shifts',()=>{s.clear=true;s.waited=true;
                say(s,'A thermos changes hands','Both men walk up to the gate with their tea. The path west is clear.');}]]);
    }
    function openDoor(s){
        say(s,'The false wall','The stone pivots on a bronze heel. In the narrow tunnel beyond, a groove runs west at shoulder height. Someone carried a heavy load this way.',()=>{
            place(s,1,509,201);Sfx.door();
        });
        s.page.shot='passage';
        Sfx.tone(86,.63,'triangle',.09,43);
    }
    // Two ratchets share a sluice. The broad teeth lift two steps, the
    // fine teeth bleed one. Moving the lever is immediately reversible.
    function cistern(s){
        s.gate={large:0,small:0,water:0,t:0};
    }
    function sluice(s,dt,I){
        const p=s.gate;
        p.t+=dt;
        if(I.left||I.right||I.up||I.down){
            p.large=clamp(p.large+Number(!!I.right)-Number(!!I.left),0,4);
            p.small=clamp(p.small+Number(!!I.up)-Number(!!I.down),0,3);
            Sfx.move();p.tried=false;
        }
        const target=2*p.large-p.small;
        p.water=Game.set.motion?target:p.water+(target-p.water)*min(1,dt*10);
        if(!I.ok)return;
        if(target!==5){p.tried=true;Sfx.back();return;}
        s.gate=null;s.cistern=true;Sfx.save();
        say(s,'In the boat','A blue faience seal rolls through the slot into your palm. An impression on the stern shows a small hand leading a large one.');
        s.page.shot='sluice';
    }
    function cipher(s){
        s.lock=false;s.order=[];
        place(s,2,172,207);Sfx.tone(65,.7,'triangle',.14,27);
        say(s,'Kom el-Shoqafa',s.early?
            'A fresh chalk line runs up the shaft. The Foundation has copied the passage numbers from your photographs. The timber above you splits.':
            'A rope drops through the shaft from the far side. “Easy,” a woman calls down in German. The timber above you splits.',()=>{
            say(s,'Lena Brandt','Water runs under the slab across her leg. She pushes her radio up onto the ledge. “Tell them the top step’s rotten.”',()=>rescue(s));
        });
    }
    function resetHoist(s,manual,slow){
        place(s,2,172,207);
        s.slow=slow;s.manual=manual;s.seconds=s.sling?32:22;s.task=0;
        s.gear=null;s.rescue=null;
    }
    function rescue(s){
        const limit=s.sling?32:22;
        ask(s,'The broken hoist','Left drum, right pin, then the slab. Press E at each. Lena can guide your hands, or you can work the gears.'+(Game.set.motion?'':' Water rises in '+limit+' seconds.'),[
            [Game.set.motion?'Follow Lena’s lead   /   No timer':'Follow Lena’s lead',()=>resetHoist(s,false,!!Game.set.motion)],
            ['Leave her and enter the dry room',()=>chamber(s,'left')],
            ...(!Game.set.motion?[['Follow Lena’s lead   /   No timer',()=>resetHoist(s,false,true)]]:[]),
            ['Work the gears yourself   /   No timer',()=>resetHoist(s,true,true)]]);
    }
    function operate(s){
        s.gear=null;
        if(s.task===2)return chamber(s,'lifted');
        s.task++;Sfx.tone(s.task===1?134:245,.26,'triangle',.1,84);
    }
    const turn=['up','right','down','left'],arrows=['↑','→','↓','←'];
    function gearKeys(s,dt,I){
        const p=s.gear;
        p.miss=max(0,p.miss-dt);
        if(I.tool)return operate(s);
        if(s.task===0){
            const next=turn.findIndex(k=>I[k]);
            if(next===-1&&!I.ok)return;
            if(next===p.n){
                p.n++;Sfx.move();
                if(p.n===4)return operate(s);
                p.miss=0;return;
            }
        }else if(s.task===1){
            const delta=Number(!!I.up)-Number(!!I.down);
            if(delta){p.n=clamp(p.n+delta,0,5);p.miss=0;Sfx.move();}
            if(!I.ok)return;
            if(p.n===3)return operate(s);
        }else{
            // The lever changes sides as the pawl passes the centre.
            const push=p.n%2?I.right:I.left;
            if(push){
                p.n++;p.miss=0;Sfx.move();
                if(p.n===4)return operate(s);
                return;
            }
            if(!I.left&&!I.right&&!I.ok)return;
        }
        p.miss=1;Sfx.back();
    }
    function chamber(s,result){
        s.rescue=result;
        const words={
            lifted:'Lena grips the ledge. You count to three. On two she’s through. “Bad knee,” she says. “Always was.”',
            left:'You step over the sill. Behind you, Lena loops her belt around the rail and starts working the buckle through the gap.',
            late:'The drum slips. “Out of the way.” Lena saws through her bootlace and braces against the rail. One foot starts to slide free.'
        };
        if(result==='late')return ask(s,'Lena Brandt',words.late,[
            ['Take her lead and move on',()=>place(s,3,111,209)],
            ['Retry the rescue',()=>resetHoist(s,false,false)],
            ['Retry without a timer',()=>resetHoist(s,false,true)]]);
        say(s,'Lena Brandt',words[result],()=>{
            place(s,3,111,209);Sfx.tone(196,.45,'triangle',.09,392);
        });
    }
    function use(c,s,p){
        switch(p.name){
        case 'door':return openDoor(s);
        case 'sluice':return cistern(s);
        case 'bone':
            s.fragment=true;
            return say(s,'Hall of Caracalla','A scrap of a letter lies in a hollow beside the bones. “The boy slept on my coat. If the list is ever copied, give his mother my place on it.”  — Petamun');
        case 'lock':s.lock=true;return;
        case 'winch':case 'pin':case 'pull':
            if(s.manual){s.gear={n:0,miss:0};Sfx.tick();return;}
            return operate(s);
        case 'photo':
            s.photo=true;Sfx.tick();
            say(s,'Four shelves of ten','The labels fill the viewfinder. Forty rolls, each with its own seal. You take an extra photograph where a fold hides part of a line.');
            s.page.shot='photo';return;
        case 'letter':
            return say(s,'Under a square of linen','A letter, folded into quarters. The first line is in the same hand as the index in your case.',()=>{
                c.resolve({won:true,freed:s.rescue==='lifted',rescue:s.rescue,cistern:s.cistern,fragment:s.fragment,waited:!!s.waited});
            });
        }
    }
    function sealKeys(s,I){
        if(I.track){
            if(s.tries>=2)return ask(s,'A rubbing from the Codex','Traced from the tip of the spear, the line begins with water and ends in daylight.',[
                ['Follow the rubbing through the lock',()=>cipher(s)],['Keep working',()=>{}]]);
            return say(s,'The point of the spear','Begin on the right, at the spear tip. Follow the row back towards the shield. The three signs are wave, reed, sun.');
        }
        const d=Number(!!(I.right||I.down))-Number(!!(I.left||I.up));
        if(d){s.ring=(s.ring+d+3)%3;Sfx.move();}
        if(!I.ok)return;
        if(s.ring!==2-s.order.length){
            s.tries++;s.order=[];Sfx.back();
            return say(s,'The stones spring back',s.tries>=2?
                'Press T to lay the rubbing across the lock. You can also keep trying.':
                'The spear lies across the row. Its iron point casts a shadow over the sign on the right. Press T for a closer look.');
        }
        s.order.push(s.ring);Sfx.tone(196+s.order.length*98,.3,'triangle',.09);
        if(s.order.length===3)cipher(s);
    }
    function update(c,dt,I){
        const s=c.activity;
        if(I.back||I.menu){
            if(s.page?.leaving){s.page.choices[0][1]();return;}
            if(s.gate||s.gear){s.gate=s.gear=null;return;}
            if(!s.page&&s.lock){s.lock=false;return;}
            return leave(c,s);
        }
        const p=s.page;
        if(p){
            p.elapsed+=dt;
            const d=Number(!!(I.down||I.right))-Number(!!(I.up||I.left));
            if(p.choices&&d){p.sel=(p.sel+d+p.choices.length)%p.choices.length;Sfx.move();}
            if(I.ok){s.page=null;Sfx.tick();if(p.choices)p.choices[p.sel][1]();else p.done?.();}
            return;
        }
        if(s.gate)return sluice(s,dt,I);
        if(s.gear)return gearKeys(s,dt,I);
        if(s.lock)return sealKeys(s,I);
        s.t+=dt;
        const k=Game.keys,dx=Number(!!k.right)-Number(!!k.left),dy=Number(!!k.down)-Number(!!k.up);
        s.low=!!(k.sneak&&!s.area);s.run=!s.low&&!!k.run!==!!Game.set.run;
        const rate=(s.low?62:s.run?161:106)*dt/(hypot(dx,dy)||1);
        const x=s.x,y=s.y;
        s.x=clamp(s.x+dx*rate,22,width(s)-22);
        s.y=clamp(s.y+dy*rate,152,231);
        // Keep the player on the near side of the cover and the broken
        // beam. Against the lectern, slide tangentially along its edge.
        if(!s.area)for(const u of screens)s.y=max(s.y,170-max(0,abs(s.x-u)-34)*1.4);
        if(s.area===2)s.y=max(s.y,176-max(0,abs(s.x-240)-28)*1.4);
        if(s.area===3&&abs(s.x-240)<33&&s.y>177&&s.y<216){
            if(abs(x-240)>=33)s.x=x;
            else s.y=y<=177?177:216;
        }
        const travel=hypot(s.x-x,s.y-y);
        s.walk=travel>0;s.step+=travel/3.6;
        if(s.walk)s.dir=dx?(dx<0?DIR.left:DIR.right):dy<0?DIR.up:DIR.down;
        if(guarded(s)){
            if(I.pebble&&shelter(s)&&s.pebbles>0){
                s.pebbles--;s.lure=s.x>500?1:0;s.until=s.t+3.5;
                // Throw behind the guard. His cone and its hit test turn together.
                s.aim=s.x<guards[s.lure]?1.1:-1.1;
                Sfx.tick();
            }
            s.seen=!shelter(s)&&guards.some((x,i)=>{
                if(distracted(s,i))return false;
                const dy=s.y-110;
                return abs(s.x-x-dy*beam(s,i))<dy*.38+6;
            });
            s.alert=clamp(s.alert+dt*(s.seen?(s.low?1.05:2.1):-.95),0,1);
            if(s.alert>=1)return caught(s);
        }
        if(s.area===2){
            if(!s.slow)s.seconds-=dt;
            if(s.seconds<=0)return chamber(s,'late');
        }
        const spot=near(s);
        if(spot&&I.ok)use(c,s,spot);
    }
    // Paint each wall once at native resolution. Actors, sweep, dust and
    // reflections are separate so the light and the hit test share one clock.
    const back=[],ochre='#c88353',blue='#286481',wine='#a84248';
    function slab(a,x,y,w,h,face,cap='#b18770',edge='#362b40'){
        a.r(x,y,w,h,edge).r(x,y,w-2,h-2,face).hl(x,y,w-1,cap).vl(x,y, h-1,cap);
    }
    function pillar(a,x,y,h,light){
        const lo=light?'#763e3f':'#322c4a',mid=light?'#b96a47':'#545374',hi=light?'#ffb869':'#a9a4ac';
        a.ell(x+4,y,25,5,'#13112573');
        slab(a,x-18,y-8,36,9,mid,hi,ink);
        slab(a,x-13,y-h,26,h-8,mid,hi,lo);
        for(let u=x-10;u<=x+10;u+=6)a.vl(u,y-h,h-9,hi).vl(u-1,y-h,h-9,lo);
        a.r(x+4,y-h,8,h-9,'#22153066');
        for(const d of [11,h-12,h-7])slab(a,x-16,y-d,32,4,light?blue:lo,light?gold:hi,ink);
        a.poly([[x-22,y-h],[x+22,y-h],[x+13,y-h+14],[x-13,y-h+14]],mid);
        for(let i=-3;i<=3;i++)a.line(x+i*3,y-h+13,x+i*6,y-h+2,hi);
        slab(a,x-23,y-h-3,46,6,lo,hi,ink);
    }
    function arch(a,x,y,w,h){
        const r=w>>1;
        for(const [d,c] of [[7,'#493d56'],[5,'#988098'],[4,'#605670'],[1,'#302c47'],[0,ink]]){
            a.ell(x,y-h+r,r+d,r+d,c).r(x-r-d,y-h+r,w+2*d+1,h-r,c);
        }
        for(let k=-4;k<=4;k++){
            const v=sin(k*.34),u=cos(k*.34);
            a.line(x+(r+1)*v,y-h+r-(r+1)*u,x+(r+6)*v,y-h+r-(r+6)*u,'#413347');
        }
        slab(a,x-4,y-h-8,10,12,'#968797','#c39c89');
    }
    function glyph(a,id,x,y,c){
        if(id===0)a.ell(x,y,8,8,c).ell(x,y,6,6,ink).ell(x,y,2,2,c);
        if(id===1)a.line(x-4,y+8,x+1,y-8,c).line(x-1,y,x+5,y-6,c)
            .line(x-3,y+5,x+6,y,c).line(x-2,y+3,x-6,y-4,c).r(x-1,y-8,4,5,c);
        if(id===2)for(let i=-9;i<9;i+=6)for(let k=-3;k<=3;k+=5)
            a.line(x+i,y+k,x+i+3,y+k-3,c).line(x+i+3,y+k-3,x+i+6,y+k,c);
    }
    function diamond(a,x,y,r,col){a.poly([[x-r,y],[x,y-r],[x+r,y],[x,y+r]],col);}
    function jackal(a,x,y){
        const dark='#131831',lo='#25324a',hi='#527387',metal='#ae6038';
        a.g.save();a.g.translate(x,y);
        const p=(points,c)=>a.poly(points,c);
        // Sandals and greaves, cuirass, then the two upright ears.
        for(const d of [-1,1]){
            const u=9*d;
            a.r(u-4,-27,8,26,dark).r(u-3,-23,4,21,hi).hl(u-4,-24,8,gold)
              .r(u-5,-5,11,6,dark).r(u-5,-3,11,2,ochre).hl(u-5,-1,11,gold);
        }
        p([[-14,-67],[10,-67],[18,-56],[11,-40],[17,-23],[-18,-23],[-11,-41],[-20,-56]],metal);
        for(let i=-2;i<=2;i++)a.line(4*i,-37,6*i,-24,gold);
        a.r(-12,-42,24,5,blue).hl(-12,-41,24,gold).hl(-12,-38,24,gold);
        p([[-16,-61],[-6,-48],[5,-48],[16,-61],[7,-52],[0,-56],[-7,-52]],gold);
        a.r(-8,-71,16,11,dark);
        p([[-9,-62],[-12,-95],[-3,-83],[3,-98],[8,-80],[19,-76],[24,-77],[23,-72],[9,-69],[5,-62]],dark);
        p([[-10,-91],[-6,-82],[-9,-80]],hi);p([[3,-93],[6,-81],[1,-82]],hi);
        a.line(-11,-92,-8,-65,hi).line(6,-81,17,-76,hi).line(9,-71,22,-74,hi)
            .hl(3,-77,6,gold).px(5,-77,ivory).px(7,-78,ochre).r(-10,-64,20,6,blue).hl(-10,-64,20,gold);
        for(let i=-9;i<10;i+=4)a.vl(i,-63,4,gold);
        // Round shield on the left, spear on the right.
        for(const [r,c] of [[17,dark],[16,gold],[15,metal],[13,wine],[5,metal],[4,gold],[2,ochre]])a.ell(-20,-44,r,r+2,c);
        a.line(-18,-58,-22,-30,gold).hl(-31,-44,23,gold).ell(-21,-46,2,2,ivory);
        a.r(13,-61,7,17,dark).r(17,-51,14,5,hi).r(15,-52,9,7,ochre).vl(22,-52,7,gold);
        a.r(27,-86,2,86,ochre).vl(27,-86,86,gold).r(25,-52,6,7,dark);
        p([[24,-83],[28,-95],[32,-83],[28,-79]],gold);
        a.g.restore();
    }
    function amphora(a,x,y,i){
        const clay=['#c16c3b','#e59150','#bc8050'][i%3];
        a.ell(x+2,y,10,2,'#291323b0');
        a.ell(x,y-10,9,6,ink).ell(x,y-10,8,5,ochre).ell(x,y-10,7,4,'#502637');
        a.ell(x,y-9,6,9,'#662e30').ell(x-1,y-10,5,8,clay)
            .r(x-4,y-20,8,5,clay).r(x-5,y-21,10,3,'#713338').hl(x-5,y-21,10,gold)
            .hl(x-5,y-14,11,wine).r(x-3,y-11,7,6,'#efd5a1').hl(x-2,y-9,4,'#9a6344')
            .hl(x-2,y-7,3,'#9a6344').vl(x-5,y-12,5,gold).r(x+2,y-17,3,5,'#863738');
        if(i===7||i===9)a.vl(x,y-10,4,wine).hl(x-1,y-10,3,wine);
    }
    function winch(a,x){
        a.ell(x,150,36,9,'#141f30');
        for(const u of [x-22,x+17])slab(a,u,111,7,40,'#9a5741',ochre,ink);
        a.r(x-29,121,58,7,'#8a4740').hl(x-29,121,58,gold);
        for(const [r,c] of [[23,ink],[21,ochre],[19,'#723842'],[17,'#231c32']])a.ell(x,125,r,r,c);
        for(let i=0;i<8;i++)a.line(x,125,x+round(18*cos(i*.785)),125+round(18*sin(i*.785)),ochre);
        a.ell(x,125,6,6,ochre).ell(x-1,124,3,3,gold).r(x-2,108,5,5,gold);
    }
    function background(s){
        if(back[s.area])return back[s.area];
        const w=width(s),n=s.area,last=n===3,[cv,g]=mk(w,270),a=pa(g),R=rng('Petamun'+n);
        const stone=last?['#8b4143','#8d4e43','#915245','#804141']:['#3b3c59','#424360','#3c4059','#43405b'];
        a.r(0,0,w,270,last?'#583342':'#262641');
        for(let y=18;y<146;y+=16)for(let x=-((y%32)*1.5);x<w;x+=48)
            slab(a,x,y,49,17,stone[floor(R()*4)],last?'#a56651':'#514b66',last?'#66343a':'#35344c');
        const floorCols=last?['#a45f49','#a4634c','#ab684e']:['#56506a','#53506a','#4f4c68'];
        for(let j=0;j<9;j++)for(let x=-19*(j%2);x<w;x+=39)
            slab(a,x,144+14*j,40,15,floorCols[floor(R()*3)],last?'#b57456':'#59576e',last?'#874741':'#49445e');
        for(let i=0;i<200;i++){
            const x=R()*w,y=146+89*R();
            a.hl(x,y,floor(1+R()*8),'#24143330').px(x,y+1,'#ffd8b734');
        }
        a.r(0,144,w,17,'#090f243f').r(0,144,w,7,'#090f243f');
        for(let x=0;x<w;x+=130)for(let i=0;i<12;i++){
            const u=x+R()*55,v=144+R()*15;
            a.ell(u,v,3,2,'#222237').hl(u-2,v-2,5,'#7d7188');
        }
        if(!n){
            for(const x of [191,338,484,633,754]){
                arch(a,x,144,76,101);
                a.r(x-37,102,75,42,'#111931').r(x-24,112,48,32,'#1b2640');
                for(let i=0;i<4;i++)a.hl(x-26-3*i,125+i*6,53+6*i,'#49435a');
                for(let i=0;i<3;i++)a.vl(x-17+i*16,90,53,'#242d42');
            }
            for(const x of [119,265,412,558,706])pillar(a,x,146,119,false);
            for(let i=0;i<5;i++)slab(a,18,47+19*i,70,20,'#4f4964','#8f7682');
            a.r(28,47,5,94,ink).r(74,47,3,94,ink).r(32,71,42,41,night).r(34,73,38,37,'#394d67');
            glyph(a,2,53,93,gold);
            a.ell(412,140,28,7,ink).ell(412,138,25,5,'#76bac5').ell(412,138,20,3,'#347388');
            halo(g,412,135,58,'#56efdb',.4);
            for(const x of screens){
                a.ell(x+7,164,38,6,'#14162a8a');
                slab(a,x-32,136,64,29,'#3c3651','#918398',ink);
                slab(a,x-34,135,68,9,'#787081','#c6977a');
                for(let u=x-25;u<x+30;u+=10)diamond(a,u,152,4,'#6d5e70');
            }
        }
        if(n===1){
            for(const x of [63,469]){
                arch(a,x,144,90,104);
                for(let i=0;i<3;i++){
                    const y=89+i*22;
                    a.r(x-41,y-2,82,6,'#584650').hl(x-41,y-2,82,'#90707c');
                    for(let j=0;j<6;j++){
                        const u=x-35+13*j;
                        a.ell(u,y-8,5,5,'#a88a7a').r(u-3,y-7,7,5,'#977663').r(u-3,y-8,2,3,ink).r(u+1,y-8,2,3,ink);
                    }
                }
            }
            for(const x of [136,394])pillar(a,x,148,122,false);
            a.r(163,30,205,108,night).r(165,32,201,105,'#244060').r(168,34,195,100,'#367686');
            for(let u=171;u<=361;u+=7)diamond(a,u,40,3,gold);
            jackal(a,211,132);
            for(let i=0;i<3;i++){
                const x=257+36*i;
                a.r(x-14,66,28,48,ink).r(x-12,68,24,44,'#192c42');
                glyph(a,i,x,87,gold);
            }
            a.hl(246,116,95,gold).poly([[335,112],[351,116],[335,121]],gold);
            slab(a,153,134,225,12,'#785451',gold,ink);
            a.r(459,139,23,4,ivory).hl(462,141,13,wine);
        }
        if(n===2){
            arch(a,240,144,113,111);
            for(const x of [145,335])pillar(a,x,146,117,false);
            for(let i=0;i<28;i++){
                const x=148+180*R(),y=103+40*R(),b=7+R()*20;
                slab(a,x,y,b,b*.75,'#41394b','#887379',ink);
            }
            for(const x of [72,408]){
                a.vl(x-3,25,89,ink).vl(x-2,25,89,ochre).vl(x,25,89,ink);
                a.line(x,38,240,122,'#211c27').line(x,39,240,123,ochre);
                winch(a,x);
            }
            a.r(0,172,480,68,'#0848715e').r(0,185,480,55,'#1557785e');
            halo(g,239,181,146,'#42cedb',.45);
        }
        if(last){
            for(const x of [30,450])pillar(a,x,150,125,true);
            for(const d of [-1,1]){
                const x=240+d*105;
                a.r(x-78,27,156,117,ink);
                for(let j=0;j<4;j++){
                    const y=53+j*28;
                    slab(a,x-83,y,166,6,'#9e553f',gold,ink);
                    for(let i=0;i<5;i++)amphora(a,x-62+i*31,y-1,j*10+(d>0?5:0)+i);
                }
            }
            slab(a,217,23,47,121,'#27435b',gold,ink);
            for(let i=0;i<3;i++)glyph(a,i,240,49+i*32,gold);
            for(let y=145;y<244;y+=8)for(const d of [-1,1])diamond(a,240+d*33,y,4,'#ba754a');
            a.ell(240,212,39,8,'#432335b3');
            slab(a,214,191,52,22,'#602f39','#a25d3f',ink);
            slab(a,210,185,60,10,'#b6714a',gold,ink);
            a.r(229,186,21,6,ivory).hl(231,189,16,ochre).r(238,186,3,6,wine);
            halo(g,240,157,209,'#ffbc57',.46);
        }
        for(const x of [10,w-10])a.r(x-10,20,20,225,'#08061d55');
        a.r(0,235,w,11,'#0c132c85').r(0,239,w,7,'#0912269e');
        back[n]=cv;return cv;
    }
    let watchman,lena;
    function actor(a,s,sheet,x,y,dir,pose='idle',fr){
        x=round(x);y=round(y);
        const frame=fr??(Game.set.motion?0:floor(s.t*4)%12);
        const img=GizaArt.preview(sheet,dir,pose,frame,false);
        a.ell(x,y,11,3,'#110d2895');a.g.drawImage(img,x-22,y-36);
    }
    function lamp(a,x,y,t){
        const h=round(3*sin(t*7+x));
        a.r(x-1,y-1,3,19,ink).r(x-4,y-2,9,6,ochre).hl(x-5,y-2,11,gold);
        a.poly([[x-4,y-1],[x-5,y-10],[x-2,y-8],[x+2,y-19+h],[x+5,y-7],[x+3,y-1]],'#ff7533')
            .ell(x,y-6,2,4,gold).ell(x,y-4,1,2,ivory);
        halo(a.g,x,y-7,64+h,'#ff9f49',.55);
    }
    function stage(a,c,s){
        const g=a.g,w=width(s),t=Game.set.motion?0:s.t;
        g.drawImage(background(s),0,0);
        if(!s.area){
            if(!watchman)watchman=personSheet({skin:3,head:'cap',headCol:CLOTH.navy,top:CLOTH.indigo,topKind:'utility',legs:CLOTH.navy,face:'tache'});
            for(let i=0;i<2&&!s.clear;i++){
                const x=guards[i],v=beam(s,i);
                actor(a,s,watchman,x-7,134,distracted(s,i)?DIR.up:DIR.down);
                if(!s.permit){
                    if(distracted(s,i)){
                        const q=x+v*56;
                        for(const b of [.38,.22,.09])a.poly([[x-4,110],[x+4,110],[q+56*b,54],[q-56*b,54]],'#ffea9a45');
                        a.ell(q,55,6,2,ink).ell(q,54,4,2,mist);
                        diamond(a,x-7,85,6,ink);label(g,'!',x-7,78,gold,'center');
                        a.r(x-21,73,28,3,ink).r(x-21,73,round(28*(s.until-s.t)/3.5),3,mint);
                    }else for(const b of [.38,.26,.105]){
                        a.poly([[x-4,110],[x+4,110],[x+132*(v+b)+5,242],[x+132*(v-b)-5,242]],b===.38?'#ffefac4f':'#fff7b927');
                    }
                    halo(g,x,110,22,'#fff8be',.7);a.ell(x,110,3,3,ivory);
                }
            }
            lamp(a,86,96,t);lamp(a,709,91,t);
        }else if(s.area===1){
            lamp(a,136,101,t);lamp(a,394,101,t);
            if(s.lock)for(let i=0;i<3;i++){
                const x=257+36*i,done=s.order.includes(i);
                if(!done&&s.ring!==i)continue;
                const col=done?mint:gold;
                a.r(x-13,67,26,46,col).r(x-12,68,24,44,done?'#224254':night);
                glyph(a,i,x,87,col);
                halo(g,x,87,26,col,.25);
                if(done)diamond(a,x,105,3,mint);
            }
            halo(g,266,110,94,'#2cbccc',.23);
        }else if(s.area===2){
            if(!lena)lena=personSheet(LOOKS.lena);
            const slack=s.task===0?18:0;
            for(const x of [72,408]){
                const mid=(x+240)/2;
                for(let j=0;j<3;j++)a.line(x,118+j,mid,81+slack+j,j===1?gold:ink)
                    .line(mid,81+slack+j,240,44+j,j===1?gold:ink);
            }
            const freed=s.rescue==='lifted',time=Game.set.motion?2:s.page?.elapsed||0;
            const lift=freed?round(54*min(1,time*1.6)):0;
            wheel(a,240,45,13,s.task*.8+lift*.08);
            for(const x of [216,263])a.line(240,54,x,156-lift,gold).line(241,54,x+1,156-lift,ink);
            if(freed){
                const f=clamp((time-.35)*2,0,1);
                actor(a,s,lena,241+f*63,156,DIR.right,f===1?'idle':f?'walk':'low',floor(f*11));
            }else actor(a,s,lena,241,156,DIR.down,'low');
            g.save();g.translate(0,-lift);
            a.poly([[202,168],[211,144],[239,152],[263,144],[278,169]],'#251e34')
              .poly([[211,146],[257,151],[275,163],[205,165]],'#645b73')
              .line(210,145,256,150,'#b79a7e').line(238,149,232,163,ink);
            g.restore();
            for(let i=0;i<2;i++)a.ell(i?408:72,125,3,3,s.task>i?mint:rose);
            lamp(a,147,88,t);
        }else{
            lamp(a,28,96,t);lamp(a,452,96,t);
            for(let i=0;i<4;i++){
                const x=203+i*22+4*sin(.3*t+i);
                a.poly([[x,21],[x+16,21],[x-31,228],[x-74,221]],'#fff6a711');
            }
            halo(g,240,186,42,'#ffd06b',.43);
        }
        const x=round(s.x),y=round(s.y);
        halo(g,x,y-17,62,'#d99f53',.23);
        actor(a,s,c.sheet,x,y,s.dir,s.low?(s.walk?'sneak':'low'):s.walk?s.run?'run':'walk':'idle',s.walk?floor(s.step)%12:undefined);
        if(s.area===2){
            const level=s.slow?0:1-max(0,s.seconds)/(s.sling?32:22);
            const row=round(175-32*level);
            a.r(0,row,480,245-row,'#10446654');
            for(let i=0;i<78;i++){
                const x=round((i*139+sin(t+i)*9+12)%480),y=row+floor((i*41)%67*(239-row)/67);
                a.hl(x,y,4+i%19,i%4?'#54c6c563':'#affee58c');
            }
            if(y>=row)a.ell(x,y,14,3,'#a7efe599').ell(x,y-1,12,2,'#14698d');
        }
        for(let i=0;i<36;i++)a.px((i*1993+9*sin(t+i)+10)%w,29+(i*133+5*t)%188,i%4?'#ffeeb97c':'#fff9de');
        if(s.gate||s.gear||s.lock||s.page)return;
        const active=near(s);
        for(const p of points(s)){
            const y=(p.name==='letter'?172:p.name==='pull'?102:116)+round(2*sin(t*3));
            const col=active?.name===p.name?mint:p.name==='bone'||p.name==='sluice'?mist:gold;
            diamond(a,p.x,y,7,ink);diamond(a,p.x,y,5,col);diamond(a,p.x,y,2,ink);
        }
    }
    function box(a,x,y,w,h,color){
        a.r(x+2,y+2,w,h,'#08071690').r(x,y,w,h,color).r(x+1,y+1,w-2,h-2,'#0d1528fc');
        for(const d of [x,x+w-1])for(const v of [y,y+h-1])a.px(d,v,ink);
    }
    // The three inserts sit above the text. None advances on its own.
    function detail(a,p,bottom){
        const g=a.g,t=Game.set.motion?1.5:p.elapsed;
        const h=bottom-33,y=round((bottom+24)*.5);
        a.r(0,23,480,222,'#090d1fdc');
        box(a,18,28,444,h,ochre);
        g.save();g.beginPath();g.rect(20,30,440,h-4);g.clip();
        g.translate(240,y);
        if(p.shot==='passage'){
            a.r(-220,-90,440,180,'#352a3a');
            for(let i=0;i<6;i++){
                const r=round(184*.72**i);
                arch(a,0,round(r*.58),2*r,round(r*1.36));
                const cols=['#382638','#30263a','#28243a','#20213a','#181c33','#14172e'];
                a.ell(0,round(r*.22),r-1,r-1,cols[i]).r(-r+1,r*.22,2*r-1,r*.36,cols[i]);
            }
            a.poly([[-225,87],[-24,10],[24,10],[225,87]],'#4f4152');
            for(const side of [-1,1]){
                a.line(25*side,10,207*side,83,'#f0a059');
                a.line(25*side,-8,185*side,-23,'#8d6264').line(25*side,-7,185*side,-22,ink);
                a.line(6*side,10,73*side,83,'#36253d');
            }
            for(const r of [13,18,27,42,66])a.hl(-r*2,r,4*r,'#36253d');
            lamp(a,89,6,t);lamp(a,-40,3,t);
            halo(g,1,5,46,'#77d5df',.41);
            const off=round(158*(1-(1-min(1,t/.7))**3));
            for(let z=-96;z<96;z+=27)slab(a,-221-off,z,250,27,'#554458','#9e7163');
            a.r(24-off,-100,4,200,ink).vl(21-off,-100,200,ochre);
        }else if(p.shot==='sluice'){
            const rise=20,travel=round(48*clamp(t*1.6,0,1));
            a.r(-220,-70,440,140,'#203c51');
            for(let i=0;i<3;i++)for(const x of [-184,-144,-104,101,141])slab(a,x,-46+i*16,41,17,'#305669','#437485','#183947');
            a.r(-220,4-rise,440,95,'#25637a').hl(-220,3-rise,440,mint);
            for(let i=0;i<60;i++)a.hl(round(-217+((i*239)%385)+4*sin(i+t)),8-rise+(i*39)%79,16+i,'#6ed0c5');
            a.r(57,-47,40,82,night).r(59,-21,37,9,mint).r(61,-20,33,7,ink);
            for(let j=0;j<3;j++)a.hl(56,-17+j*10,20,j?ivory:mint);
            const z=round(sin(t*2))-rise;
            g.translate(travel,0);
            a.poly([[-74,-12+z],[-56,-3+z],[9,-3+z],[39,-15+z],[25,4+z],[-59,4+z]],ochre);
            a.line(7,-4+z,39,-16+z,gold).hl(-56,-4+z,65,gold).ell(-26,-9+z,7,6,mint).ell(-26,-9+z,4,4,blue);
            halo(g,-26,-9+z,54,'#69eece',.43);
            if(!Game.set.motion)a.hl(-66,5+z,93,gold);
        }else{
            a.r(-220,-80,440,160,'#523142');
            // Two titles, one fork. Brackets on the capture indicate which
            // part of the label is needed on the launch office light table.
            for(const x of [-137,0,137]){
                a.ell(x,5,60,83,'#201427').ell(x,5,57,83,'#964435').ell(x-6,-7,49,82,'#cf7443')
                    .ell(x-22,-7,23,83,'#de8742').r(x-51,-41,99,5,wine).hl(x-49,-40,96,gold);
                const v=x===0?-7:0;
                slab(a,x-49,v-27,97,53,'#dea45e','#ffdb8a','#7e3a32');
                a.r(x-46,v-25,89,48,'#f1c77b').hl(x-44,v-22,85,'#ffc76e');
                label(g,x<0?'VII':x===0?'VIII':'IX',x-34,v-19,'#602c35');
                for(let i=0;i<4;i++)for(let j=0;j<6;j++)
                    a.hl(x-36+j*10,v-3+i*5,2+((x+i*17+j*43+190)%8),'#ab613c');
                if(x!==0){
                    a.r(x+28,v-8,2,21,'#5d253a').line(x+28,v-8,x+23,v-14,'#5d253a')
                        .line(x+29,v-8,x+35,v-14,'#5d253a').r(x+28,v-19,2,11,'#5d253a');
                }
            }
            a.r(-220,-90,440,180,'#1a0f252f');
            for(const d of [-1,1])for(const z of [-1,1]){
                const x=207*d,b=46*z;
                a.line(x,b,x-19*d,b,mint).line(x,b,x,b-z*13,mint);
            }
            if(!Game.set.motion&&p.elapsed<.2)a.r(-220,-90,440,180,'#ffdc9d77');
        }
        g.restore();
    }
    // Brass windlass, with the handle at the current tooth.
    function wheel(a,x,y,r,angle){
        for(const [d,col] of [[0,ink],[2,gold],[4,'#8f4f36'],[7,night]])a.ell(x,y,r-d,r-d,col);
        for(let i=0;i<8;i++){
            const q=angle+i*Math.PI/4;
            a.line(x,y,x+cos(q)*(r-3),y+sin(q)*(r-3),i%2?ochre:gold);
        }
        a.ell(x,y,5,5,ink).ell(x,y,4,4,ochre).hl(x-2,y-1,5,gold);
        const u=x+sin(angle)*(r-4),v=y-cos(angle)*(r-4);
        a.ell(u,v,5,5,ink).ell(u,v,3,3,mint);
    }
    function gateView(a,p){
        const g=a.g,level=p.large*2-p.small,t=Game.set.motion?0:p.t;
        const y=151-round(10*p.water),target=101;
        box(a,20,31,440,205,ochre);
        label(g,'Float the boat into the green slot',240,39,gold,'center');
        a.r(32,59,416,132,'#23445a');
        for(let j=0;j<6;j++)for(let i=0;i<10;i++)
            slab(a,32+i*41,59+j*22,42,22,(i+j)%3?'#294760':'#2a4e67','#375e72','#132438');
        a.r(32,y+5,416,190-y,'#185e79').hl(32,y+5,416,mint);
        for(let i=0;i<48;i++)a.hl(36+(i*157)%390+sin(t+i)*3,y+7+(i*43)%max(2,185-y),8+i%14,'#519eb0');
        a.r(303,63,39,125,ink).r(303,target-6,35,13,mint).r(306,target-4,32,9,night);
        for(let i=-3;i<=8;i++)a.hl(291,151-i*10,12,i===5?mint:mist);
        const col=level===5?mint:gold;
        for(let i=0;i<8;i++)a.hl(249+i*6,151-10*level,4,col);
        a.poly([[154,y-13],[183,y-2],[220,y-2],[248,y-14],[238,y+5],[171,y+5]],'#b7613a')
            .line(154,y-13,181,y-2,gold).hl(181,y-2,42,gold).line(221,y-2,248,y-14,gold)
            .ell(204,y-8,7,7,mint).ell(204,y-8,4,4,blue).hl(175,y+2,62,ivory);
        halo(g,204,y-8,35,mint,.35);
        for(const [x,n,hint] of [[88,p.large,'← →   Inlet ×2'],[394,p.small,'↑ ↓   Drain ×1']]){
            a.r(x-49,72,98,100,'#09162af2').hl(x-49,72,98,ochre);
            wheel(a,x,109,30,n*Math.PI/4);
            label(g,hint,x,148,ivory,'center',92);
            a.r(x-6,102,13,14,ink);label(g,''+n,x,102,ivory,'center');
        }
        label(g,'Water   '+level+' / 5      '+(level===5?'E   Launch':level>5?'Lower the boat':'Raise the boat'),240,201,p.tried?rose:col,'center');
        label(g,'← →   Fill by two      ↑ ↓   Drain by one      Esc   Back',240,250,mint,'center',456);
    }
    function gearView(a,s){
        const g=a.g,p=s.gear,n=p.n,col=p.miss?rose:mint;
        box(a,64,37,352,190,ochre);
        label(g,['Drum   /   Turn clockwise','Pin   /   Line up the bolt','Lever   /   Raise the slab'][s.task],240,49,gold,'center');
        a.r(80,73,320,115,'#1d2a41');
        for(const x of [87,393])for(const y of [80,181])a.ell(x,y,3,3,ink).hl(x-2,y,5,ochre);
        if(!s.task){
            wheel(a,240,130,37,n*Math.PI/2);
            for(const [i,[x,y]] of [[240,75],[296,123],[240,169],[184,123]].entries())
                label(g,arrows[i],x,y,i===n?col:i<n?gold:mist,'center');
        }else if(s.task===1){
            const y=170-n*16;
            for(let i=0;i<=5;i++)a.hl(146,170-i*16,177,i===3?mint:'#34425b');
            slab(a,277,81,39,98,'#6b4842');
            a.r(277,114,40,17,mint).r(279,116,35,13,ink);
            a.r(154,y-8,120,17,ink).r(160,y-6,115,13,ochre).hl(160,y-4,113,gold)
             .r(184,y-11,11,23,ink).r(185,y-10,9,21,gold);
            label(g,n<3?'↑':n>3?'↓':'E',344,116,col,'center');
        }else{
            const x=n%2?187:293;
            a.line(x,99,240,150,ink).line(x+1,99,241,150,gold).ell(x,99,9,9,ink).ell(x,99,7,7,ochre);
            wheel(a,240,150,26,n*Math.PI/2);
            label(g,n%2?'→':'←',240,88,col,'center');
            for(let i=0;i<4;i++)a.r(326,159-i*20,25,14,i<n?mint:ink);
        }
        label(g,['Press   '+arrows[n]+'    /    '+n+' of 4 turns','↑ ↓   Align with the slot     E   Slide the pin',
            (n%2?'→   Push right':'←   Pull left')+'    /    '+n+' of 4 strokes'][s.task],240,199,col,'center',330);
        label(g,'Q   Ask Lena for this step      Esc   Step back',240,250,mint,'center');
    }
    function overlay(a,s){
        const g=a.g,p=s.page;
        a.r(0,0,480,22,ink).hl(0,22,480,'#986249').r(0,245,480,25,ink).hl(0,245,480,'#454666');
        diamond(a,12,11,5,gold);diamond(a,12,11,2,ink);
        label(g,names[s.area],24,4,gold,'left',225);
        let title=s.area===0?s.permit?'Permit checked':s.clear?'Changing shifts':'Follow the gallery west':
            s.area===1?'Find the jackal seal':s.area===2?s.page?'Rising water':s.slow?(s.manual?'Manual hoist':'Hoist   /   Assisted'):'Water rises    '+Math.ceil(s.seconds)+' s':
            s.photo?'Petamun’s letter':'Forty jars';
        if(!s.page&&guarded(s)&&(s.alert>0||s.low)){
            title=shelter(s)?'In cover':s.seen?'In the light':s.low?'Moving quietly':'Out of sight';
            label(g,title,358,4,s.seen?rose:mint,'right',120);
            a.r(370,8,95,7,'#273555').r(371,9,round(93*s.alert),5,s.seen?rose:gold);
        }else label(g,title,467,4,s.area===2&&s.seconds<8?rose:mint,'right',215);
        if(s.gate)return gateView(a,s.gate);
        if(s.gear)return gearView(a,s);
        if(p){
            const lines=Txt.wrap(p.text,418),n=p.choices?.length||0,y=237-(35+13*lines.length+n*21);
            if(p.shot)detail(a,p,y);
            box(a,18,y,444,237-y,'#bb8255');
            label(g,p.who,31,y+6,gold);
            let v=y+24;
            for(const line of lines){label(g,line,31,v,ivory,'left',417);v+=13;}
            v+=4;
            for(let i=0;i<n;i++){
                const sel=i===p.sel;
                a.r(28,v,424,19,sel?'#215060':'#192841');
                if(sel)a.r(28,v,3,19,mint);
                diamond(a,41,v+10,sel?4:2,sel?gold:mist);
                label(g,p.choices[i][0],54,v+3,sel?ivory:mist,'left',388);v+=21;
            }
            label(g,n?'↑ ↓    Choose       E    Select':'E    Continue',240,251,mint,'center');
            return;
        }
        if(s.lock){
            box(a,44,137,392,101,'#bb8255');
            label(g,'From spear point to shield',59,144,gold);
            label(g,s.order.length+' / 3',421,144,mint,'right');
            for(let i=0;i<3;i++){
                const x=60+122*i,sel=i===s.ring;
                box(a,x,166,115,38,sel?gold:'#464d66');
                if(sel)a.r(x+1,167,113,36,'#21505d');
                glyph(a,i,x+20,185,sel?ivory:mist);
                label(g,symbols[i],x+39,178,sel?ivory:mist);
                if(s.order.includes(i))label(g,''+(1+s.order.indexOf(i)),x+102,177,mint,'center');
            }
            label(g,'← →   Choose a seal      E   Press      ESC   Step back',240,213,ivory,'center',370);
            label(g,s.tries>=2?'T    Use the rubbing':'T    Look for a clue',240,251,mint,'center');
            return;
        }
        const p0=near(s),dest=points(s)[0];
        const help=guarded(s)&&shelter(s)&&s.pebbles?'F   Throw a pebble   /   '+s.pebbles+' left':s.area===0&&!p0?(guarded(s)?'←   Head west      V   Crouch by the stone barriers':'←   Head west to the marked stone'):
            (s.x>dest.x+22?'←   ':s.x<dest.x-22?'→   ':s.y>dest.y?'↑   ':'↓   ')+dest.help;
        label(g,p0?'E    '+p0.help:help,13,251,p0?gold:mint,'left',365);
        label(g,'ESC   Exit',467,251,mist,'right',85);
    }
    let screen;
    function draw(g,c){
        const s=c.activity;
        if(!screen)screen=mk(480,270);
        const [cv,k]=screen,a=pa(k);
        k.save();k.translate(-clamp(round(s.x)-240,0,width(s)-480),0);
        stage(a,c,s);
        k.restore();overlay(a,s);
        const scale=min(Game.VW/480,Game.VH/270),w=round(480*scale),h=round(270*scale);
        g.save();g.imageSmoothingEnabled=false;
        pa(g).r(0,0,Game.VW,Game.VH,ink);
        g.drawImage(cv,(Game.VW-w)>>1,(Game.VH-h)>>1,w,h);
        g.restore();
    }
    return {start,update,draw};
})();
