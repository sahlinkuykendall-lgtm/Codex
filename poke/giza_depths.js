// An optional route from the scaffold on the east lip of Trench A. Only the
// scaffold belongs to the camp. The three interior maps are built on demand.
const GizaDepths = (() => {
    const RIG='INT_HOIST', CUT='INT_CRAWL', COURT='INT_MASONS';
    const ink='#211a32', dark='#402d40', rust='#ae5137', gold='#f1ad51', ivory='#fff0af',
        blue='#156579', jade='#58d4bb', moon='#93dce3', wood='#955544';
    const {round,sin,cos,min,max,PI}=Math;
    const leave={text:'Step away.'};
    const escape={text:'Follow the safety line outside.',onSelect:()=>travel('ch1')};
    const record=()=>sflag('depths_record');
    const winched=()=>sflag('depths_rope')>=1;
    const docked=()=>sflag('depths_cart')>=192;
    const blackout=()=>!!sflag('night_blackout');
    const once=(flag,fn)=>{if(!sflag(flag)){sflag(flag,true);fn();}};
    const taskId='depths_survey';
    const taskHint=()=>!docked()?'Push the stone cart east onto the sun plate.':
        !winched()?'Hold Space at the brass winch.':'Take the rope and crawl north to the lost court.';
    const updateTask=()=>{if(!record())task(taskId,taskHint());};
    AREAS.archaeologist.sideIds.add(taskId);
    AREAS.archaeologist.sideQuests.push({name:'The last shift',done:()=>!!record()});
    TASK_TARGETS[taskId]=()=>{
        const k=Game.map.key;
        const id=k===RIG?(!docked()?'depth_cart':'depth_drum'):k===CUT?'depth_arch':'depth_book';
        return {room:[RIG,CUT,COURT].includes(k)?k:RIG,id,out:'fl_scaffold'};
    };
    ITEM_INFO['Copy of the shift register']={key:1,desc:'A pencilled list of the mason families who reopened the galleries in 1926.'};
    ITEM_INFO['Survey receipt']={key:1,desc:'An acknowledgement from the Ministry for a photographed register and the route to the collapsed galleries.'};

    function prepare(m) {
        const e=m.ents.find(a=>a.id==='fl_scaffold');
        if(!e)return;
        m.hoist=e;
        e.label='Climb the scaffold'; e.script='depth_scaffold';
        // A safety ladder, portable lamp and the striped wrap the crew uses to
        // mark this route. The existing scaffold keeps its exact footprint.
        const sp=e.spr,A=pa(sp.c.getContext('2d')),u=round(e.w/2-sp.ox)+6,v=e.d-sp.oy-6;
        for(const x of [u,u+13])A.r(x,v-72,3,75,ink).vl(x+1,v-71,73,gold);
        for(let y=v-66;y<v;y+=6)A.r(u+2,y,12,2,wood).hl(u+2,y,12,ivory);
        A.r(u-12,v-68,11,16,ink).r(u-10,v-66,7,11,gold).r(u-9,v-64,5,7,ivory);
        for(let j=0;j<3;j++)A.hl(u-11,v-65+j*4,9,rust);
        e.light={x:0,y:-66,r:51,c:'#ffb458',flicker:true};
        sp.sparkle={big:true,x:(u+6)/sp.c.width,y:(v-68)/sp.c.height};
    }
    function enter(m) {
        if(!m.depths)return;
        m.lastY=Game.player.y;
        if(m.key===RIG)once('depths_entered',()=>{
            updateTask();
            storyNote('The last shift','Climb the scaffold east of Trench A. Push the cart from the left. At the winch hold Space to lower the rope. The red bells lead straight back outside.');
        });
        if(m.key===CUT)once('depths_cut',()=>Dlg.open('System',
            'A narrow gap under fallen stone. Hold V and move north to crawl through it.\n\n' +
            (blackout()?'The guard’s lamp has gone dark. A pair of painted hands catches the light.':
                'A beam moves across the stone. The man above whistles the same three notes every time it comes back.')));
    }
    function travel(key){
        if(Game.fade)return;
        const m=Game.map,sc=Game.maps.ch1.hoist;
        const back=m.outdoor?[sc.x+32,sc.y+sc.d+14]:m.back;
        Sfx.door();
        Game.fadeTo(()=>{
            const dest=Game.maps[key] || (Game.maps[key]=buildRoom(key,window.POKE_MAP,back));
            if(!dest.outdoor) dest.back=back;
            if(key===CUT)dest.up={key:RIG,at:[284,148]};
            if(key===COURT)dest.up={key:CUT,at:[58,93]};
            const [x,y]=dest.outdoor?back:dest.spawn;
            Object.assign(Game.player,{x,y,dir:dest.outdoor?DIR.down:DIR.up});
            Game.target=null; Game.enter(dest);
        });
    }
    // Up the scaffold and down the rope. Held movement goes one rung at a
    // time, Escape always returns to the original safe spot.
    const passage=(down)=>{
        if(Game.set.motion===1 || sflag(down?'depths_cut':'depths_entered')) return travel(down?CUT:RIG);
        playMinigame('depth_climb',{down},r=>{if(r.ok)travel(down?CUT:RIG);});
    };
    MINIS.depth_climb={
        title:'TRENCH A',keys:'Hold Up to climb    Esc to return',
        howto:[['Up/down','Hold Up to climb or Down to descend.'],['Esc','Return to the last ledge.']],
        start({down}){
            this.keys=down?'Hold Down to descend    Esc to return':'Hold Up to climb    Esc to return';
            return {down,p:0};
        },
        update(s,dt,I,k){
            if(!k[s.down?'down':'up']&&!k.act)return;
            const before=Math.floor(s.p*9);
            s.p=min(1,s.p+dt*.6);
            if(Math.floor(s.p*9)>before)Sfx.tone(before%2?115:94,.05,'triangle',.06);
            if(s.p>=1)Mini.finish({ok:true},s.down?'Boots on dry stone.':'A ledge behind the planks.');
        },
        draw(s,g,A,w,h){
            if(s.down)GizaDescent.draw(g,w,h,s.p,true);
            else climbArt(s,g,A,w,h);
            A.r(0,h-20,w,20,'#121127').r(0,h-20,round(w*s.p),2,gold);
        }
    };
    scene('depth_scaffold',{speaker:'System',
        text:()=>sflag('depths_entered')?'The striped ladder leads back to the abandoned hoist.':
            'A lamp hangs from the scaffold next to two socks. Behind the top deck, a gap in the limestone. A rusty rail runs straight into it.\n\nAn old safety line leads back here from below. Ring any red bell to come straight out.',
        choices:[{text:'Climb the scaffold. (Hold Up)',onSelect:()=>passage(false)},leave]});
    scene('depth_alarm',{speaker:'System',text:'The bell rope follows an old rescue route to the scaffold. You can come back the way you came or follow it straight out.',choices:[escape,leave]});
    scene('depth_cart',{speaker:'System',text:()=>docked()?'The wheel has dropped into a stop. A cable leads to the winch on the right.':
        'A stone counterweight on wheels. The word EAST has been punched into the brake plate. A worn sun on the floor marks the stop.\n\nStand to the left of the cart and walk right against it.',choices:[leave]});
    scene('depth_drum',{speaker:'System',
        text:()=>!docked()?'The brake is jammed. An empty socket in the shape of a sun sits at the far end of the rails. Push the cart there from the left.':
            !winched()?'The brake is free. Face the brass wheel and hold Space to pay out the rope.':'The rope reaches the floor below. Cool air is coming up.',
        get choices(){return winched()?[{text:'Go down the rope. (Hold Down)',onSelect:()=>passage(true)},escape,leave]:[escape,leave];}});
    scene('depth_gap',{speaker:'System',text:'A stripe of blue paint on both lips of the opening. Hold V and move through the narrow gap to crawl.',choices:[escape,leave]});
    scene('depth_arch',{speaker:'System',text:'The tunnel turns west. Over the doorway a workman painted two hands, one reaching down, the other up.',
        choices:[{text:'Pass between the hands.',onSelect:()=>travel(COURT)},escape,leave]});
    scene('depth_print',{speaker:'System',text:()=>sflag('depths_print')?
        'A small palm fits inside the outline of a larger one. Both prints are missing the tip of the little finger.':
        'Two handprints in red ochre, one very small. The same little finger stops short in both. Then you see the trick. Someone laid the small hand over a hole in the rock and drew a bigger one around it.',
        choices:[{text:'Trace the edge on paper.',onSelect:()=>once('depths_print',()=>{
            skillXP('excavation',20);storyNote('Two hands','An old work gang marked a vent with a pair of handprints. A child and an adult, or one person with a sense of humour.');
            storyNotice('Two hands copied into your journal.');
        })},leave]});
    scene('depth_book',{speaker:'System',
        text:()=>record()?'The register is safe in its stone box. A drawn pair of hands points back towards the rescue line.':
            'A biscuit tin lined with waxed cloth. A shift register from 1926, written in pencil. The same six masons signed in every morning for a month after the official dig ended.\n\nThe last line is in a different hand. "Today we heard tapping. All six came out. I made each one sign here so his mother could see."'+
            (sflag('depths_print')?'\n\nBeside the last name someone drew two hands around a little round hole. The vent carried the sound.':'')+
            (sflag('depths_seen')?'\n\nA voice up the shaft asks for your name.':'\n\nNo one above has heard you.'),
        get choices(){
            const c=record()?[]:[
                {text:'Send the names to the Rais. Keep the route private.',onSelect:()=>settle('crew')},
                {text:'Report the gallery to the Ministry for protection.',onSelect:()=>settle('ministry')}];
            return [...c,escape,leave];
        }});
    function settle(side) {
        if(record())return;
        const crew=side==='crew',quiet=!sflag('depths_seen');
        sflag('depths_record',side);sflag('depths_quiet',quiet);taskDone(taskId);
        if(quiet)skillXP('stealth',25);
        if(crew){
            pocket('Copy of the shift register');rel('workmen',12);rel('abdallah',6,true);
            storyMessage('Rais Abdallah','Six families were told the dig ended on time. One of them is my neighbour. I’ll knock in the morning.');
        }else{
            pocket('Survey receipt');rep('ministry',10);skillXP('investigation',25);
            storyMessage('Survey office','Received your coordinates and photographs. An engineer will inspect the roof before we send in a team.');
        }
        storyNote('The last shift','All six masons came out alive in 1926. '+
            (crew?'The Rais has the names. I kept the route private.':'The Ministry has the coordinates and will inspect the roof.')+
            (quiet?' The guard never saw me.':' A guard saw me in the cut.'));
        Dlg.open('System', (quiet?'You slipped past the guard. ':'The guard calls down. "Mind the roof on your way out." ')+
            'You close the tin. The register stays where you found it. Take the south steps back, or ring the red bell to leave.');
    }

    // Gameplay. One moving solid uses the whole span of track in the spatial
    // grid. Only its exact narrow-phase rectangle changes as the trolley rolls.
    function step(dt) {
        const m=Game.map,p=Game.player,k=Game.keys;
        if(Game.fade)return false;
        if(m.outdoor){
            if(m.hoist&&!sflag('depths_entered')&&!sflag('depths_hint')&&Math.hypot(p.x-m.hoist.x,p.y-m.hoist.y)<210){
                sflag('depths_hint',true);storyNotice('A striped ladder on the scaffold east of Trench A.');
            }
            return false;
        }
        if(!m.depths)return false;
        m.t+=dt;
        if(m.key===RIG) {
            const e=m.cart;
            if(!docked()&&k.right&&!k.left&&p.y>e.y&&p.y<e.y+e.d+8&&p.x>=e.x-14&&p.x<=e.x-6){
                const last=e.x;
                e.x=min(192,e.x+dt*37);m.cartBox.x=e.x;
                p.x=e.x-6;p.dir=DIR.right;
                sflag('depths_cart',e.x);
                if(Math.floor(last/9)!==Math.floor(e.x/9))Sfx.tone(95,.055,'triangle',.055);
                if(docked()){Sfx.get();updateTask();storyNotice('Brake free. Hold Space at the brass wheel.');}
                return true;
            }
            if(docked()&&!winched()&&k.act&&Game.findTarget()===m.drum) {
                const prev=sflag('depths_rope')||0, next=min(1,prev+dt*.61);
                sflag('depths_rope',next);
                if(Math.floor(prev*12)!==Math.floor(next*12))Sfx.tone(184,.06,'triangle',.06);
                if(winched()){
                    Sfx.get();updateTask();skillXP('climbing',20);
                    storyNotice('Rope down. Press Space again to descend.');
                }
                return true;
            }
        }
        if(m.key===CUT){
            const gap=p.x>166&&p.x<218;
            if(gap&&!k.sneak&&p.y>136&&p.y<192){
                if(m.lastY>=192)p.y=192;
                else if(m.lastY<=136)p.y=136;
                else p.y=m.lastY;
                if(!m.warn){m.warn=true;Toast.show('Hold V and move to crawl.');}
            }
            if(gap&&p.y>136&&p.y<192&&k.sneak)m.warn=false;
            m.lastY=p.y;
            if(!record()&&!sflag('depths_seen')&&!blackout()&&
                ((p.x-beamX(m))/38)**2+((p.y-104)/26)**2<1) {
                sflag('depths_seen',true);sflag('night_spotted',(sflag('night_spotted')||0)+1);
                Sfx.tone(340,.17,'triangle',.06);
                storyNotice('“Someone down there?” A second voice answers from the rim.');
            }
        }
        return false;
    }
    const beamX=m=>192+138*sin(m.t*.92);

    // Paint the rooms once at their native resolution. Warm side light against
    // cold limestone makes the clear floor and the broken edges easy to read.
    function light(m,x,y,r,c,flicker=false){
        m.ents.push({x,y,w:0,d:0,sortY:0,light:{x:0,y:0,r,c,flicker}});
    }
    function diamond(A,x,y,r,c){
        A.poly([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],c);
    }
    function lamp(A,x,y){
        A.r(x-4,y-7,9,15,ink).r(x-3,y-6,7,10,'#f58326').r(x-2,y-5,5,9,ivory)
            .hl(x-5,y-7,11,gold).hl(x-5,y+5,11,gold).r(x-2,y-10,5,3,ink).vl(x,y-5,9,'#ffd857');
    }
    function stone(A,x,y,w,h,i){
        const face=['#736379','#776477','#886f78','#91777a'][i%4];
        A.r(x,y,w,h,ink).r(x+1,y+1,w-2,h-3,face).hl(x+2,y+1,w-4,'#c9a087')
            .vl(x+1,y+2,h-5,'#bc9282').hl(x+3,y+h-3,w-5,'#594957');
        for(let j=0;j<5;j++)A.hl(x+3+hash2(i,j)*(w-10),y+3+hash2(j,i)*(h-8),2+j%3,j%2?'#9e8580':'#6e5863');
        if(i%4===1)A.line(x+w-9,y+1,x+w-6,y+5,dark).vl(x+w-6,y+5,3,dark);
    }
    function hand(A,x,y,flip,c){
        A.r(x-4,y-5,9,10,c).r(x-3,y+5,6,5,c);
        for(let j=0;j<4;j++)A.vl(x+(j*2-3)*flip,y-9-(j===1?3:j===2?2:0),j===1?8:7,c);
        A.line(x-3*flip,y+3,x-7*flip,y-4,c).line(x-4*flip,y+3,x-8*flip,y-4,c);
    }
    function shell({map:m,pw:w,ph:h,A,put},i){
        const R=rng(m.key);
        Object.assign(m,{depths:true,t:0});
        for(let j=0;j<4;j++)for(let k=-1;k<10;k++)stone(A,k*41+(j%2)*19,j*14,41,14,56+k+j*19);
        A.r(0,56,w,h-56,ink);
        for(let y=57;y<h;y+=16)for(let x=0;x<w;x+=32){
            const c= i===0?['#aa6944','#b7724a','#8d5240']:i===1?['#84717b','#93817e','#867278']:['#599097','#658d91','#689598'];
            A.r(x,y,31,15,c[Math.floor(R()*3)]).hl(x+1,y,29,'#edca9f99').hl(x+1,y+14,29,'#30223d55');
            if(i===0) A.hl(x+7,y+5,17,'#764244').px(x+5,y+4,gold);
            else A.vl(x,y+1,13,'#cba983');
            for(let k=0;k<4;k++)A.hl(x+3+R()*18,y+2+R()*10,1+R()*7,k%2?'#241b302c':'#ffe0a448');
        }
        A.r(0,55,w,5,'#26183399').r(0,60,w,4,'#26183344');
        for(const x of [0,w-9])A.r(x,0,9,h,ink).r(x+2,1,4,h,wood).vl(x+2,0,h,gold);
        A.r(0,h-8,w,8,ink).r(170,h-9,44,9,'#533645');
        for(const x of [177,204])A.r(x,h-24,4,24,wood).vl(x,h-24,24,gold);
        for(let y=h-22;y<h;y+=6)A.r(180,y,25,3,wood).hl(180,y,25,ivory);
        A.poly([[185,h-34],[199,h-34],[192,h-26]],ink).poly([[187,h-33],[197,h-33],[192,h-28]],ivory);
        for(const x of [25,w-27]){
            A.vl(x,5,28,ink);lamp(A,x,37);light(m,x,37,69,'#ffad49',true);
        }
        light(m,192,h-6,68,'#ffb966');
        // The conspicuous red alarm always gives a one-step way back out.
        const b=stage(20,12,29),B=b.A,x=b.x,y=b.y-27;
        B.r(x+2,y,16,37,ink).r(x+4,y+2,12,31,'#ac2936').r(x+5,y+5,10,16,'#e14a39')
            .r(x+9,y+3,2,7,ivory).ell(x+10,y+13,6,5,gold).hl(x+3,y+18,15,ivory)
            .vl(x+10,y+19,8,ivory).r(x+7,y+26,7,3,gold);
        miniText(B,'SOS',x+4,y+30,ivory);
        put(38,h-54,fit(b,{solid:[1,1,18,11]}),'depth_alarm',{label:'Rescue bell',script:'depth_alarm'});
        light(m,48,h-60,47,'#ff7038');
    }

    function wheel(A,x,y,r,angle) {
        A.ell(x,y,r+2,r+2,ink).ell(x,y,r,r,'#a66032').ell(x,y-1,r-1,r-1,gold).ell(x,y,r-3,r-3,dark);
        for(let j=0;j<8;j++){
            const a=j*PI/4+angle,dx=round(cos(a)*r),dy=round(sin(a)*r);
            A.line(x,y,x+dx,y+dy,'#c38549').line(x,y-1,x+dx,y+dy-1,ivory)
             .r(x+dx-1,y+dy-1,3,3,wood).px(x+dx,y+dy,ivory);
        }
        A.ell(x,y,5,5,ink).ell(x,y,4,4,gold).r(x-1,y-1,3,3,rust);
    }
    function rig(ctx){
        const {map:m,A,put}=ctx;
        shell(ctx,0);
        // Cable drums hang from a timber lattice under a narrow strip of sky.
        A.r(48,3,291,49,ink).r(51,6,285,39,'#31305b').r(51,21,285,24,'#43426a').r(51,30,285,15,'#91576b');
        for(let i=0;i<43;i++)A.px(52+hash2(i,9)*283,6+hash2(i,10)*20,ivory);
        A.ell(184,22,12,12,ivory).ell(180,18,10,10,'#31305b');
        for(let i=0;i<75;i++)A.r(51+i*3.8,36-hash2(i,2)*7,4,14,'#251f39').hl(51+i*3.8,39,1,i%3?gold:moon);
        for(let x=48;x<335;x+=48){
            A.line(x,4,x+46,48,ink).line(x+1,4,x+47,48,wood).r(x,1,5,52,ink).vl(x+1,2,49,wood);
        }
        for(const x of [47,141,282,331]){
            A.r(x,0,9,57,ink).r(x+1,1,6,53,wood).vl(x+2,0,55,'#e8994b');
            for(const y of [7,41])A.r(x-2,y,13,5,dark).hl(x-2,y,13,gold).px(x+4,y+2,ivory);
        }
        A.r(8,49,368,7,ink).hl(8,51,368,gold);
        for(let x=88;x<230;x+=11)A.r(x,109,6,34,dark).vl(x,109,34,wood);
        for(const y of [115,135])A.r(67,y,169,4,ink).hl(67,y,169,'#fbc58d');
        A.ell(210,126,21,19,ink).ell(210,126,18,16,gold).ell(210,126,15,13,wood);
        for(let i=0;i<8;i++)diamond(A,210+round(11*cos(i*PI/4)),126+round(9*sin(i*PI/4)),3,gold);
        A.ell(210,126,7,6,ivory);
        light(m,204,128,83,'#ffc44e');
        light(m,91,112,88,'#ffb465');
        light(m,187,14,83,'#91dffa');
        const st=stage(36,20,20),B=st.A,x=st.x,y=st.y-18;
        B.r(x+2,y+10,32,18,dark).r(x+4,y+5,28,12,'#bd8262').hl(x+5,y+6,25,ivory);
        stone(B,x+6,y,24,15,27);
        B.r(x,y+14,36,14,wood).hl(x,y+14,36,gold).hl(x,y+27,36,ink);
        for(const d of [3,30])B.r(x+d,y+14,3,14,ink).px(x+d+1,y+16,gold).px(x+d+1,y+24,gold);
        for(const d of [7,29])B.ell(x+d,y+30,6,6,ink).ell(x+d,y+30,4,4,wood).ell(x+d,y+30,2,2,gold);
        B.poly([[x+15,y+16],[x+23,y+20],[x+15,y+25]],ivory);
        const cart=put(sflag('depths_cart')||86,115,fit(st),'depth_cart',{script:'depth_cart',label:'Counterweight',d:20});
        m.cart=cart;
        World.addSolid(m,86,115,142,20,cart);
        m.cartBox=Object.values(m.grid).flat().find(b=>b.owner===cart);
        Object.assign(m.cartBox,{x:cart.x,w:36});
        A.r(248,78,102,53,ink).r(252,82,94,45,'#805036').r(257,87,84,35,'#0c122b');
        for(let j=0;j<5;j++)A.r(260+j*4,89+j*3,78-j*8,28-j*5,j%2?'#1c2038':'#11162c');
        A.hl(250,128,98,gold);
        for(const x of [251,341])A.r(x,56,7,75,dark).vl(x+2,56,73,wood);
        const drum=stage(96,50,46),D=drum.A;
        D.r(5,2,8,72,wood).r(83,2,8,72,wood).r(1,1,95,8,ink).hl(2,2,93,gold);
        for(const x of [6,84])D.vl(x,9,59,gold);
        for(let i=0;i<6;i++)D.r(32+i*5,9,4,11,gold).vl(32+i*5,9,11,wood);
        m.drum=put(251,79,fit(drum,{solid:[0,0,96,50]}),'depth_drum',{script:'depth_drum',label:'Brass winch'});
        light(m,288,70,96,'#ffd494');
        put(65,63,FURN.trunk());put(108,65,FURN.jerrycans());put(313,175,FURN.bookCrate(),null,inspect('Survey box','A scratched brass plaque. "Shift 6. Bell once to stop the winch. Twice to fetch the rescue crew."'));
        for(let j=0;j<3;j++)wheel(A,84+j*23,33-j%2*9,10,0);
        light(m,87,44,62,'#ff963e');
    }
    function inspect(label,text){return {label,say:['System',text]};}
    function rubble(A,x,y,w,h,n){
        const R=rng('fall-'+n);
        A.r(x,y,w,h,ink);
        for(let a=0;a<60;a++){
            const u=x+8+R()*(w-20),v=y+5+R()*(h-14),r=4+R()*11;
            A.poly([[u-r,v+5],[u-r*.7,v-r*.45],[u+r*.3,v-r*.8],[u+r,v],[u+r*.6,v+8],[u-r*.5,v+10]],dark)
               .poly([[u-r,v+2],[u-r*.6,v-r*.45],[u+r*.3,v-r*.8],[u+r,v],[u+2,v+5]],a%3?'#967479':'#795d6c')
               .line(u-r*.6,v-r*.45,u+r*.3,v-r*.8,'#e1ad86');
        }
    }
    function arch(A,x){
        A.r(x-27,9,54,46,ink).r(x-21,14,42,41,'#131525');
        for(const side of [-1,1])for(let j=0;j<4;j++)stone(A,x+side*24-6,11+j*12,13,12,26+j);
        A.r(x-32,5,65,10,ink).r(x-30,6,61,7,blue).hl(x-30,6,61,gold).hl(x-30,12,61,gold);
        for(let i=-2;i<=2;i++)diamond(A,x+11*i,9,3,i%2?rust:gold);
        hand(A,x-8,37,1,gold);hand(A,x+8,37,-1,ivory);
    }
    function cut(ctx){
        const {A,wall,map:m}=ctx;
        shell(ctx,1);
        for(const x of [8,218]){
            World.addSolid(m,x,128,158,53);
            rubble(A,x,129,158,50,x);
        }
        // The jambs leave a 52-pixel passage. The V crawl has no timer.
        A.r(166,128,52,53,'#302238');
        for(let y=129;y<182;y+=6)A.hl(170,y,44,'#745052');
        for(const x of [166,213])A.r(x,122,5,62,blue).vl(x+2,122,62,moon);
        A.hl(170,182,44,jade).hl(170,124,44,jade);
        m.ents.push({id:'depth_gap',script:'depth_gap',label:'Crawl • hold V',x:170,y:133,w:44,d:47});
        for(const y of [134,146,158,170,202])A.line(187,y,192,y-4,moon).line(192,y-4,197,y,moon);
        arch(A,57);
        wall(30,55,'depth_arch',{script:'depth_arch',label:'Court of hands'});
        A.r(154,0,76,37,ink).r(158,0,68,32,'#274665').r(160,0,64,20,'#5d829b');
        for(let x=160;x<225;x+=8)A.r(x,0,3,36,ink);
        A.hl(156,34,71,moon);
        for(const x of [32,111,254,333]){
            for(let j=0;j<4;j++)stone(A,x,13+j*11,18,11,j+12);
            A.r(x-3,8,24,7,blue).hl(x-3,8,24,gold).hl(x-3,13,24,jade);
        }
        for(const x of [108,251])light(m,x,197,77,'#a1d0ed');
        light(m,196,58,97,'#8bd6fa');
        light(m,60,70,54,'#ffc844');
        hand(A,333,218,1,rust);hand(A,349,218,-1,dark);
        m.ents.push({id:'depth_print',script:'depth_print',label:'Two hands',x:320,y:204,w:37,d:21});
        light(m,335,212,47,'#ffc767');
        A.vl(220,194,92,wood).vl(221,194,92,gold);
        for(let y=202;y<280;y+=12)A.hl(218,y,5,ivory);
    }
    function court(ctx){
        const {A,map:m,put}=ctx;
        shell(ctx,2);
        A.r(10,4,364,46,ink).r(12,6,360,42,blue).r(14,8,356,38,'#273550');
        for(let x=18;x<365;x+=12) {
            diamond(A,x,11,3,gold);diamond(A,x,43,3,jade);
            if(x<150||x>225){
                const y=27;
                A.hl(x-4,y-7,8,ivory).vl(x,y-7,15,gold);
                if(x%24===6)A.ell(x,y,3,2,gold).hl(x-3,y+6,7,ivory);
                else A.line(x-3,y+6,x+4,y-4,gold).hl(x-3,y-1,8,ivory);
            }
        }
        // Winged sun over the entrance to the old sanctuary.
        for(const s of [-1,1])for(let j=0;j<12;j++){
            const x=192+s*(9+3*j),y=26-j*.85;
            A.line(x,y,x+s*6,y+13,j%3?gold:jade).line(x+s,y,x+s*7,y+13,ivory);
        }
        A.ell(192,26,12,12,gold).ell(192,26,10,10,rust).ell(189,23,6,6,'#f6863d');
        // A flooded channel on either side of the causeway.
        for(const x of [12,233]){
            World.addSolid(m,x,99,139,63);
            A.r(x,96,139,69,ink).r(x+2,98,135,63,'#123853').r(x+6,101,127,50,'#11576f').r(x+13,106,113,40,'#144861');
            for(let j=0;j<85;j++)A.hl(x+8+hash2(x,j)*112,101+hash2(j,x)*54,2+hash2(j,12)*11,j%3?'#25838e':'#55969a');
            light(m,x+70,124,86,'#33d7de');
            for(const xx of [x+18,x+96]){
                for(let j=0;j<5;j++)stone(A,xx,11+j*14,24,14,j);
                A.r(xx-5,4,35,10,ink).r(xx-3,6,31,6,blue).hl(xx-3,7,31,gold).hl(xx-3,11,31,jade);
                A.r(xx-3,78,30,7,ink).hl(xx-3,78,30,gold);
                World.addSolid(m,xx-3,56,30,29);
            }
        }
        for(const x of [153,224])A.r(x,92,6,76,blue).vl(x+2,92,76,gold);
        for(let y=100;y<164;y+=15)diamond(A,192,y,4,ivory);
        for(const x of [105,278]){lamp(A,x,73);light(m,x,74,71,'#ffb842',true);}
        const st=stage(50,17,28),B=st.A,x=st.x,y=st.y-22;
        stone(B,x,y+12,50,27,7);
        B.r(x+6,y+5,38,20,dark).r(x+7,y+5,36,14,blue).hl(x+6,y+5,38,gold)
            .hl(x+6,y+19,38,gold).r(x+22,y+18,6,6,ivory);
        for(const u of [x+11,x+26]){
            B.r(u,y,14,15,ivory);for(let j=0;j<4;j++)B.hl(u+2,y+3+j*3,10,j===3?rust:wood);
        }
        const sp=fit(st,{solid:[0,0,50,17]});sp.sparkle={big:true};
        put(167,62,sp,'depth_book',{script:'depth_book',label:'Shift register'});
        light(m,192,64,91,'#ffcb5b');
        put(316,191,FURN.trunk(),null,inspect('The rescue kit','A leather breathing mask, a coil of waxed string and six lengths of chalk. A child has carefully wrapped each one in a scrap of newspaper.'));
    }
    ROOMS[RIG]={name:'THE ABANDONED HOIST',tw:12,th:7,style:'rock',build:rig};
    ROOMS[CUT]={name:'THE COLLAPSED CUT',tw:12,th:9,style:'rock',build:cut};
    ROOMS[COURT]={name:'COURT OF HANDS',tw:12,th:8,style:'rock',build:court};

    function climbArt(s,g,A,w,h){
        const mid=w>>1, foot=round(h-28-s.p*(h-84));
        A.r(0,0,w,h,'#181d3a').r(0,h*.2,w,h*.3,'#303760').r(0,h*.5,w,h*.5,'#934f56');
        A.ell(mid+95,42,22,22,ivory).ell(mid+88,37,19,19,'#181d3a');
        for(let j=0;j<70;j++)A.px(hash2(j,4)*w,hash2(j,9)*h*.44,moon);
        for(const x of [mid-108,mid+119]) {
            A.poly([[x-98,h*.57],[x,h*.57-88],[x+98,h*.57]],'#25203b');
            A.poly([[x,h*.57-88],[x+30,h*.57],[x+98,h*.57]],'#61405a');
        }
        for(let j=0;j<w;j+=5){
            const sky=h*.55-hash2(j,18)*15;
            A.r(j,sky,5,h,'#241e34');
            for(let i=0;i<5;i++) if(hash2(j,i)>.44)A.hl(j+1,sky+2+i*3,2,hash2(j,i+22)>.5?gold:moon);
        }
        for(let y=round(h*.64);y<h;y+=21)for(let x=0;x<w;x+=53)stone(A,x,y,53,21,(x+y)%4);
        for(const side of [-1,1]){
            const x=mid+side*67;
            A.r(x-5,0,10,h,ink).r(x-3,1,6,h,wood).vl(x-2,0,h,gold);
            for(let y=h-16;y>0;y-=61){
                A.line(x,y,mid,y-60,ink).line(x+1,y,mid+1,y-60,wood);
                A.r(mid-87,y,175,6,dark).hl(mid-87,y,175,gold);
                A.r(x-8,y-3,16,8,ink).hl(x-7,y-2,14,moon).px(x,y,ivory);
            }
            A.r(mid+side*12-2,7,5,h,dark).vl(mid+side*12,9,h,ivory);
        }
        for(let y=14;y<h;y+=10)A.r(mid-10,y,21,4,wood).hl(mid-10,y,21,gold);
        const grip=round(sin(s.p*PI*16)*5);
        for(const dir of [-1,1]){
            const handY=foot-19+grip*dir;
            A.line(mid+dir*4,foot-12,mid+dir*10,handY,wood).r(mid+dir*10-1,handY,3,3,ivory);
        }
        g.drawImage(Game.player.sheet.frames[DIR.up][grip>0?1:2],mid-16,foot-30);
        A.vl(mid-50,0,41,ink);lamp(A,mid-50,49);
    }

    function overlay(A,x,y,text) {
        const w=Txt.width(text)+13;
        A.r(x-(w>>1),y,w,16,'#17142be8').hl(x-(w>>1),y,w,gold);
        Txt.draw(A.g,text,x,y+3,{col:ivory,align:'center'});
    }
    function draw(g,m,cx,cy) {
        if(!m.depths)return;
        const p=Game.player,t=m.t,quiet=!Dlg.active&&!Menu.open&&!Phone.open&&!Game.fade;
        g.save();g.translate(-cx,-cy);const A=pa(g);
        if(m.key===RIG){
            const q=sflag('depths_rope')||0;
            wheel(A,268,79,14,q*PI*3);
            const end=round(52+q*68);
            A.r(295,47,4,end-45,wood).vl(296,47,end-45,gold);
            for(let y=end-4;y>47;y-=4)A.hl(295,y,3,ivory);
            A.r(291,end,13,4,gold).r(295,end+4,5,4,ivory);
            if(docked()){
                A.ell(334,66,4,4,ink).ell(334,66,3,3,jade).px(334,65,ivory);
                A.r(254,111,86,6,ink).r(256,113,round(q*82),2,winched()?jade:gold);
            }
            if(quiet){
                const hint=!docked()?'Walk right against the cart':winched()?'Face the winch · Space to descend':'Hold Space at the wheel';
                overlay(A,192,p.y>146?85:164,hint);
            }
        }
        if(m.key===CUT){
            if(!blackout()){
                const x=round(beamX(m));
                A.poly([[184,18],[200,18],[x+39,104],[x-39,104]],'rgba(219,229,238,.18)');
                A.ell(x,104,39,26,'#ffefbd43').ell(x,104,32,21,'#ffedaf35').ell(x,104,23,16,'#ffefb638');
                for(let i=0;i<17;i++) {
                    const u=hash2(i,8),v=(t*.22+hash2(i,9))%1;
                    A.px(192+(x-192)*v+(u-.5)*(14+v*56),19+v*87,'#fff6d28a');
                }
            }
            // A cutaway through the collapsed roof. The player's hat and
            // shoulders remain visible with the arms alternating below them.
            if(p.y>136&&p.y<192&&p.x>166&&p.x<218){
                const x=round(p.x),y=round(p.y),s=Game.keys.sneak?round(sin(t*12)*3):0;
                A.r(x-14,y-34,28,34,'#271e30');
                for(let i=0;i<7;i++) A.hl(x-13,y-33+i*5,26,'#372438');
                for(const d of [-1,1]){
                    const v=y-8+s*d;
                    A.r(x+d*8-2,v,4,5,wood).hl(x+d*8-2,v,4,ivory).r(x+d*3-2,y-7,4,6,dark);
                }
                g.drawImage(p.sheet.frames[p.dir][0],5,1,22,20,x-11,y-20,22,18);
            }
            if(quiet&&p.y>178)overlay(A,192,148,'Hold V and move north to crawl');
            else if(quiet&&p.y>123)overlay(A,192,192,'Hold V and move through');
        }
        if(m.key===COURT){
            for(const x of [12,233])for(let j=0;j<32;j++){
                const y=104+round(hash2(j,17)*50);
                A.hl(x+14+hash2(j,7)*105+sin(t+j)*4,y,3+4*cos(t*2+j),j%2?'#69cbc3':'#428f9e');
            }
        }
        g.restore();
    }
    return {prepare,enter,step,draw};
})();
