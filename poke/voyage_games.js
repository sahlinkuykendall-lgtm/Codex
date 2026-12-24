// Field activities. No clock advances before the player has read the brief.
// A failed attempt is disposable. Only a confirmed success can change the trip.
const VoyageGames=(()=>{
    const {max,min,floor,round,abs,hypot,sin,cos,PI}=Math;
    const pale='#fff1cd',gold='#ffcb65',mint='#75e7d5',sea='#29618a',night='#09152d',navy='#122a42',blue='#75acc4',ember='#f58b65';
    const ink=(g,t,x,y,col=pale,align='left',w=440)=>GizaArrival.label(g,String(t),x,y,col,align,w);
    const centre=(g,t,y,col=pale,w=430)=>ink(g,t,240,y,col,'center',w);
    const clamp=(n,a,b)=>min(max(n,a),b);
    const ix=(i,n)=>((i%n)+n)%n;
    const skills={stars:'hieroglyphs',dive:'diving',stealth:'stealth',sail:'riding',drive:'riding',storm:'desert',chase:'stealth',dig:'excavation',photo:'photography',scale:'haggling',seal:'hieroglyphs',echo:'investigation',mosaic:'investigation',locks:'lockpicking',trace:'investigation',rescue:'firstAid',translate:'greek',route:'investigation',climb:'climbing',keys:'hieroglyphs'};
    const instructions={
        stars:'Rotate the brass ring until every gold point sits on a star. Press E to seat the disk.',
        dive:'Touch the three glints, then swim back to the surface. Surface at any time to refill your air.',
        stealth:'Go through the gaps to the arch. Dodge the light. Rest under blue awnings or throw a stone to turn a lamp.',
        sail:'Steer between the pairs of pennants. A green pennant is to port. Watch the current.',
        drive:'Steer through the bends. Keep all four wheels between the white verge stones.',
        storm:'Find the three shelter flags in order. Hold V to brace against the wind and recover strength by a flag.',
        chase:'Follow the red scarf through the market. Cross each row of crates in the gap the courier takes.',
        dig:'A broad brush clears loose sand. Use the fine brush on the dark packed layer. Clear all the marked squares.',
        photo:'Centre the subject in the white brackets. Press E when the focus needle crosses the gold band.',
        scale:'Select brass weights to match the load on the left. Press E to put one on the scale or take it off.',
        seal:'Turn the three scarabs to match the stamped signs above them. Choose a dial with the left and right arrows.',
        echo:'Watch which stones light up. Repeat the order with the arrow keys. You can watch again at any time.',
        mosaic:'Rotate pieces of the channel to carry water from the inlet at the left to the outlet at the right.',
        locks:'Lift each pin into its brass collar. Change pins with the left and right arrows. Set a pin with E.',
        trace:'Compare the marks on the two pages. Select the three positions that differ on the right page.',
        rescue:'Position the hook over the raised hand. Press E to lower the line. The current moves the raft.',
        translate:'Put the fragments in order, following the sense of the passage. Use the arrow keys to pick a fragment.',
        route:'Follow the passages to the far upper corner. Collect the two lamp wicks before leaving.',
        climb:'Each good hold has a pale scratch underneath it. Choose the next hold with the arrows and climb with E.',
        keys:'Seven recesses circle the lock. Use your field notes to choose a match for each. A mistake releases only the current pin.'
    };
    function start(c,spec,win,back){
        const [kind,title,flavour,extra]=spec;
        if(!instructions[kind])throw Error('Unknown activity '+kind);
        const seed=typeof extra==='number'?extra:([c.ch,c.local.main].join('|')+title).split('').reduce((s,v)=>(s*31+v.charCodeAt(0))%7297,17);
        const a=c.game={kind,title,flavour,extra,seed,win,back,phase:'brief',count:0,failed:0,level:c.skill(skills[kind]),t:0};
        init(c,a);
    }
    function init(c,a){
        Object.assign(a,{idx:0,t:0,step:0,selected:[],hits:0,penalty:0,wait:0,wrong:0,hint:'',hp:3,air:100,strength:100,x:44,y:200});
        const r=rng(9083+a.seed*91);
        const pick=n=>floor(r()*n);
        a.random=r;
        a.numbers=Array.from({length:40},()=>pick(6));
        if(a.kind==='stars'){
            a.idx=2+pick(9);a.stars=[0,1+pick(3),5+pick(2),8,10+pick(2)];
        }
        if(a.kind==='trace'){
            a.errors=[pick(5),5+pick(5),10+pick(5)];
        }
        if(a.kind==='dig'){
            a.soil=Array.from({length:15},(_,i)=>i%5===0||i%5===4?pick(3):1+pick(2));
            a.brush=0;
        }
        if(a.kind==='scale'){
            a.weights=[1,2,4,6,9,12];a.load=14+pick(14);
        }
        if(a.kind==='seal'||a.kind==='locks'){
            a.pins=a.kind==='locks'?4:3;a.goal=Array.from({length:a.pins},()=>pick(6));
            a.values=a.goal.map(x=>(x+1+pick(5))%6);
        }
        if(a.kind==='echo'){a.order=/word of amun|bellows and stone|seven vents/i.test(a.title)?[0,1,3,2,2,1,0]:Array.from({length:4+pick(2)},()=>pick(4));a.show=0;}
        if(a.kind==='translate'){
            const src=Array.isArray(a.extra)?a.extra:['No load','is too small','to enter','in the book'];
            a.words=src.slice();a.order=src.map((_,i)=>i);
            for(let j=src.length-1;j>0;j--){let k=pick(j);[a.order[k],a.order[j]]=[a.order[j],a.order[k]];}
        }
        if(a.kind==='dive'){a.x=54;a.y=81;a.items=[[120,167],[246,196],[393,154]].map(([x,y])=>[x,y+pick(20)-10]);}
        if(a.kind==='stealth'){
            const flip=pick(2);
            a.x=42;a.y=145;a.dir=DIR.right;a.moving=false;a.crouch=false;
            a.cover=[124,232,340].map((x,j)=>[x,(j+flip)%2?188:105]);
            a.lit=a.hidden=false;a.stones=2;a.away=[0,0,0];
        }
        if(a.kind==='storm'){a.items=[[129,93],[245,190],[397,82]];a.x=48;a.y=192;}
        if(a.kind==='photo'){a.x=83;a.y=162;a.tx=201+pick(115);a.ty=116+pick(55);}
        if(a.kind==='route'){
            const w=13,h=5,arr=Array(w*h).fill(0),seen=new Set();
            function walk(i){
                seen.add(i);
                const steps=[[-1,1,2],[1,2,1],[-w,4,8],[w,8,4]];
                while(steps.length){
                    const [v,k,u]=steps.splice(pick(steps.length),1)[0],j=i+v;
                    if(j<0||j>=w*h||seen.has(j)||abs(i%w-j%w)>1)continue;
                    arr[i]|=k;arr[j]|=u;walk(j);
                }
            }
            walk(52);a.maze=arr;a.idx=52;a.items=[2+pick(5),47+pick(5)];
        }
        if(a.kind==='mosaic'){
            // Pipe masks in compass order, laid out along a winding through route.
            const tiles=[6,10,12,6,12,9,6,9,5,3,2,3,10,9,10];
            // Entry at (0,1), exit at (4,1). The extra stones are decoys.
            a.turns=tiles.map((v,i)=>{let n=pick(4);while(n--)v=rotate(v);return v;});
        }
        if(a.kind==='climb'){a.idx=1;a.path=Array.from({length:6},()=>pick(3));}
        if(a.kind==='rescue'){a.x=216;a.y=92;a.down=false;}
        if(a.kind==='drive'||a.kind==='sail'){a.x=road(a,0);a.progress=0;a.steer=0;}
        if(a.kind==='chase'){
            // Adjacent lanes are less than half a second apart at full speed.
            // The leader is a second ahead, enough to see each turn from rest.
            const first=pick(2)?1:-1,last=pick(2)?1:-1;
            a.lanes=[0,first,0,-first,0,last,0,-last,0,pick(2)?1:-1].map(v=>240+v*90);
            a.x=a.lanes[0];a.progress=0;
        }
        if(a.kind==='keys'){
            a.keys=VoyageFinal.keys(c);a.idx=0;
        }
    }
    function mark(a,s){a.hint=s;a.wait=2.4;a.wrong++;}
    function pass(a){a.phase='won';a.wait=.15;a.hint='';}
    function fail(a,t){a.phase='retry';a.failed++;a.hint=t;}
    function finish(c,a){
        c.game=null;c.train(skills[a.kind],a.help?20:45);
        if(a.help)c.f.assists=(c.f.assists||0)+1;
        c.pass(6);a.win();
    }
    const angle=(a,i)=>i*PI/6-PI/2;
    function rotate(n){return (n<<1&15)|(n>>3);}
    function connected(a){
        const b=a.turns,seen=new Set(),q=[];
        if(b[5]&8)q.push(5);
        while(q.length){
            const i=q.pop();seen.add(i);
            for(const [v,k,u] of [[-1,8,2],[1,2,8],[-5,1,4],[5,4,1]]){
                const j=i+v;
                if(!seen.has(j)&&abs(i%5-j%5)<=1&&b[i]&k&&b[j]&u)q.push(j);
            }
        }
        return seen;
    }
    // Road centre and lamps use identical geometry in play and drawing.
    // Even at the steepest bend the driver can turn faster than the road.
    function road(a,d){return 240+99*sin(d*(.94+.03*(a.seed%5))+a.seed)+18*sin(d*.63+a.seed*2);}
    function leader(a){
        const d=min(9,a.t+1),i=floor(d),f=d-i;
        return a.lanes[i]+(a.lanes[min(9,i+1)]-a.lanes[i])*f*f*(3-2*f);
    }
    function sweep(a,j,lead=0){return 147+60*sin((a.t+lead)*(1.08+j*.12)+j*2.7+a.seed);}
    function guardLane(a,j){
        const u=a.x-79-j*108;
        return a.away[j]<=a.t&&u>=0&&u<=84&&abs(a.y-sweep(a,j))<=12+u*.32;
    }
    function wall(x,y,cover){
        return cover.some(([u,v])=>abs(x-(u+42))<12&&abs(y-v)>24);
    }
    function watch(a,dx,dy,speed,crouch,pebble,dt){
        a.moving=!!(dx||dy);a.crouch=crouch;
        if(a.moving)a.dir=dx?(dx>0?DIR.right:DIR.left):(dy>0?DIR.down:DIR.up);
        const pace=speed*(crouch ? .76 : 1);
        const x=clamp(a.x+dx*pace,35,445),y=clamp(a.y+dy*pace,81,212);
        if(!wall(x,a.y,a.cover))a.x=x;
        if(!wall(a.x,y,a.cover))a.y=y;
        // One stone turns the next sentry away. A held key never spends both.
        if(pebble&&a.stones){
            const j=a.cover.findIndex(([x])=>a.x<=x+39);
            if(j>=0&&a.away[j]<=a.t){a.stones--;a.away[j]=a.t+2.25;}
        }
        a.hidden=a.cover.some(([u,v])=>abs(a.x-u)<=25&&abs(a.y-v)<=22);
        a.lit=!a.hidden&&[0,1,2].some(j=>guardLane(a,j));
        a.hits=clamp(a.hits+dt*(a.lit?(crouch?1.05:1.88):a.hidden?-2.2:-.75),0,1);
        if(a.hits>=1)fail(a,'A whistle. Wait under the awnings for the lamps to pass.');
        else if(a.x>420&&abs(a.y-145)<30)pass(a);
    }
    function raft(a){return 240+131*sin(a.t*.95+a.seed);}
    const focus=a=>.5+.5*sin(a.t*2.8);
    function update(c,dt,I){
        const a=c.game,k=a.kind,keys=Game.keys;
        if(I.back){c.game=null;return a.back();}
        if(a.phase==='won'){a.wait-=dt;if(I.ok&&a.wait<=0)finish(c,a);return;}
        if(I.tool){a.help=true;pass(a);return;}
        if(a.phase!=='active'){
            if(I.ok){if(a.phase==='retry')init(c,a);a.phase='active';}
            return;
        }
        const h=+!!I.right-+!!I.left,v=+!!I.down-+!!I.up,dx=+!!(keys.right||I.right)-+!!(keys.left||I.left),dy=+!!(keys.down||I.down)-+!!(keys.up||I.up);
        const speed=(128+(a.level||0)*4)*dt/(hypot(dx,dy)||1);
        a.t+=dt;a.wait-=dt;if(a.wait<=0)a.hint='';
        if(k==='stars'){
            a.idx=ix(a.idx+h-v,12);
            if(I.ok){if(!a.idx)pass(a);else mark(a,'The stars are offset. Turn the ring again.');}
        }else if(k==='scale'){
            a.idx=ix(a.idx+h-v,6);
            if(I.ok)a.selected[a.idx]=!a.selected[a.idx];
            if(total(a)===a.load)pass(a);
        }else if(k==='locks'||k==='seal'){
            a.idx=ix(a.idx+h,a.pins);
            if(!a.selected[a.idx])a.values[a.idx]=ix(a.values[a.idx]-v,6);
            if(I.ok&&k==='locks'){
                if(a.values[a.idx]===a.goal[a.idx]){a.selected[a.idx]=true;a.idx=ix(a.idx+1,a.pins);}
                else mark(a,'Line the pin up with the notch before setting it.');
            }
            if(k==='locks'?a.selected.filter(Boolean).length===a.pins:a.values.every((q,i)=>q===a.goal[i]))pass(a);
        }else if(k==='translate'){
            a.idx=ix(a.idx+v+h,a.words.length);
            if(I.ok){
                if(a.words[a.order[a.idx]]===a.words[a.step]&&!a.selected.includes(a.idx)){
                    a.selected.push(a.idx);a.step++;
                    if(a.step===a.words.length)pass(a);
                    else while(a.selected.includes(a.idx))a.idx=ix(a.idx+1,a.words.length);
                }else mark(a,a.wrong>0?'Look for “'+a.words[a.step]+'”.':'The edges disagree. Try another fragment.');
            }
        }else if(k==='echo'){
            if(I.ok){a.show=a.t;a.step=0;return;}
            if(a.t-a.show<a.order.length*.78)return;
            const d=[I.left,I.up,I.down,I.right].findIndex(Boolean);
            if(d>=0){
                if(a.order[a.step]!==d){a.show=a.t;a.step=0;mark(a,'Watch the stones once more.');}
                else if(++a.step===a.order.length)pass(a);
            }
        }else if(['mosaic','trace','dig'].includes(k)){
            a.idx=ix(a.idx+h+v*5,15);
            if(k==='dig'&&I.cam)a.brush=1-a.brush;
            if(I.ok){
                if(k==='mosaic'){
                    a.turns[a.idx]=rotate(a.turns[a.idx]);
                    if(connected(a).has(9)&&a.turns[9]&2)pass(a);
                }else if(k==='trace'){
                    if(!a.errors.includes(a.idx))mark(a,'These marks match. Compare the other rows.');
                    else{a.selected[a.idx]=1;if(a.selected.filter(Boolean).length===3)pass(a);}
                }else{
                    const z=a.soil[a.idx];
                    if(z===2&&a.brush===0||z===1&&a.brush===1)a.soil[a.idx]--;
                    else if(z)mark(a,z===2?'C   Choose the wide brush for loose sand.':'C   Choose the fine brush near the surface.');
                    if(!a.soil.some(Boolean))pass(a);
                }
            }
        }else if(k==='route'){
            const dir=h<0?1:h>0?2:v<0?4:v>0?8:0;
            if(a.maze[a.idx]&dir)a.idx+=h||v*13;
            if(a.items.includes(a.idx))a.selected[a.idx]=1;
            if(a.idx===12){if(a.selected.filter(Boolean).length===2)pass(a);else mark(a,'You need a light for each chamber.');}
        }else if(k==='keys'){
            const row=a.keys[a.step],n=row[1].length;
            a.idx=ix(a.idx+h+v,n);
            if(I.ok){
                if(a.idx===row[2]||!a.forgiven&&(c.f.petamun_seal||c.f.ch14_ally==='amira')){
                    if(a.idx!==row[2]){a.forgiven=true;mark(a,c.f.petamun_seal?'Petamun’s seal has caught the pin.':'Amira steadies the pin.');}
                    a.idx=0;a.wrong=0;if(++a.step===a.keys.length)pass(a);
                }else mark(a,a.wrong>=1?row[3]:'The pin springs free. Check your notes.');
            }
        }else if(k==='climb'){
            a.idx=ix(a.idx+h-v,3);
            if(I.ok){
                if(a.path[a.step]===a.idx){if(++a.step===6)pass(a);}
                else mark(a,'Loose stone. Look for the scratch.');
            }
        }else if(k==='photo'){
            a.x=clamp(a.x+dx*speed,65,415);a.y=clamp(a.y+dy*speed,86,204);
            if(I.ok){
                if(hypot(a.x-a.tx,a.y-a.ty)>24)mark(a,'Move the brackets onto the gold subject.');
                else if(abs(focus(a)-.5)>.22)mark(a,'Frame is good. Wait for focus.');
                else pass(a);
            }
        }else if(k==='rescue'){
            if(!a.down){a.x=clamp(a.x+dx*speed,66,415);if(I.ok)a.down=true;}
            else if((a.y+=dt*200)>178){
                if(abs(raft(a)-a.x)<41)pass(a);
                else {a.down=false;a.y=92;mark(a,'Lead the drifting raft by half a second.');}
            }
        }else if(['sail','drive','chase'].includes(k)){
            a.progress+=dt;a.steer=dx;
            a.x=clamp(a.x+dx*dt*184+(k==='sail'?sin(a.t*1.5)*16*dt:0),42,438);
            if(k==='chase'){
                a.x=clamp(a.x,105,375);
                // Count each row exactly once, even when a frame crosses it.
                if(a.step<9&&a.t>=a.step+1){
                    const gap=a.lanes[++a.step];
                    if(abs(a.x-gap)>40){a.hp--;a.penalty=a.t+.42;mark(a,'Use the gap beneath the red scarf.');}
                    if(a.hp<=0)fail(a,'Too far behind. Watch the runner ahead of you.');
                    else if(a.step===9&&abs(a.x-gap)>40)fail(a,'The gate shut behind the courier. Follow the red scarf.');
                }
            }else if(abs(a.x-road(a,a.t))>57&&a.penalty<a.t){
                a.hp--;a.penalty=a.t+1.13;
                mark(a,k==='sail'?'Steer back between the pennants.':'Keep inside the white markers.');
                if(a.hp<=0)fail(a,'Out of the lane. Start the turn a little earlier.');
            }
            if(a.phase==='active'&&a.progress>9.4)pass(a);
        }else if(k==='stealth'){
            watch(a,dx,dy,speed,!!keys.sneak,I.pebble,dt);
        }else{
            a.x=clamp(a.x+dx*speed,35,445);a.y=clamp(a.y+dy*speed,76,215);
            if(k==='dive'){
                a.air=a.y<91?100:a.air-dt*13;
                for(let i=0;i<3;i++)if(hypot(a.x-a.items[i][0],a.y-a.items[i][1])<19)a.selected[i]=true;
                if(a.y<91&&a.selected.filter(Boolean).length===3)pass(a);
                if(a.air<=0)fail(a,'Your tender brings you up. Surface to breathe between finds.');
            }else if(k==='storm'){
                const safe=a.items.some(([x,y])=>hypot(x-a.x,y-a.y)<29);
                a.strength=min(100,a.strength+dt*(safe?55:keys.sneak?-6:-19));
                if(!safe&&!keys.sneak)a.x=max(35,a.x-28*dt);
                const [u,w]=a.items[a.step];
                if(hypot(a.x-u,a.y-w)<23&&++a.step===3)pass(a);
                else if(a.strength<=0)fail(a,'The wind turns you back. Shelter at each flag to recover.');
            }
        }
    }
    const total=a=>a.weights.reduce((s,v,i)=>s+(a.selected[i]?v:0),0);
    function rune(b,x,y,n,r,col){
        b.ell(x,y,r,r,'#5d3a3c').ell(x,y-1,r-1,r-1,col).ell(x,y-1,r-3,r-3,navy);
        const u=round(r*.56);
        if(n===0)b.hl(x-u,y,u*2,col).vl(x,y-u,u*2,col).ell(x,y,2,2,col);
        if(n===1)b.line(x-u,y+3,x,y-u,col).line(x,y-u,x+u,y+3,col).hl(x-u,y+3,u*2,col);
        if(n===2)b.ell(x,y,u,3,col).ell(x,y,3,3,night).px(x,y,col);
        if(n===3)b.vl(x,y-u,u*2,col).line(x,y,x-u,y-u,col).line(x,y,x+u,y-u,col);
        if(n===4)b.ell(x,y-3,4,4,col).ell(x,y-3,2,2,navy).vl(x,y,u,col).hl(x-4,y+1,9,col);
        if(n===5)b.line(x-u,y-u,x,y+u,col).line(x,y+u,x+u,y-u,col).vl(x+u,y-u,2*u,col);
    }
    function flare(b,x,y,col=gold){
        b.ell(x,y,6,6,col+'40').hl(x-4,y,9,col).vl(x,y-5,11,col).r(x-1,y-1,3,3,pale);
    }
    function chip(b,x,y,w,h,on,done){
        b.r(x+2,y+3,w,h,night).r(x,y,w,h,on?gold:done?mint:'#516683').r(x+2,y+2,w-4,h-4,done?'#14545a':on?'#664434':'#23324c');
    }
    function view(g,c){
        const a=c.game,k=a.kind,t=a.t,b=pa(g),controls={
            stars:'← →   Turn      E   Set disk',dive:'Arrows   Swim      Return above the waves for air',
            stealth:'Arrows   Move    V   Crouch    F   Throw a stone',sail:'← →   Steer between the flags',drive:'← →   Steer along the road',
            storm:'Arrows   Move      V   Brace',chase:'← →   Follow the red scarf',dig:'Arrows   Select     E   Brush     C   Change brush',
            photo:'Arrows   Aim      E   Shutter',scale:'← →   Choose a weight      E   Add or remove',
            seal:'← →   Select      ↑ ↓   Turn',echo:'Repeat with arrows      E   Watch again',
            mosaic:'Arrows   Select      E   Turn clockwise',locks:'← →   Pin      ↑ ↓   Raise or lower      E   Set',
            trace:'Arrows   Select a mark       E   Compare',rescue:'← →   Slide the hook      E   Lower away',
            translate:'↑ ↓   Fragment      E   Place',route:'Arrows   Walk the passages',climb:'← →   Reach      E   Take hold',
            keys:'↑ ↓   Choose      E   Fit to door'
        }[k];
        b.r(0,0,480,300,night).r(0,0,480,42,navy).hl(20,42,440,'#456582');
        ink(g,'FIELDWORK   /   '+Voyage.roman[c.ch],18,7,mint);
        ink(g,a.title,18,23,gold,'left',363);
        ink(g,SKILLS[skills[k]],462,7,blue,'right',144);
        ink(g,'Q  Assist',462,23,pale,'right');
        b.r(16,51,448,181,'#2d4965').r(17,52,446,179,'#14283e');
        g.save();g.beginPath();g.rect(17,52,446,179);g.clip();
        if(k==='stars'){
            for(let j=0;j<83;j++){let x=25+hash2(j,349)*430,y=56+hash2(j,563)*169;b.px(x,y,j%3?blue:pale);}
            b.ell(240,141,84,84,'#885039').ell(240,141,82,82,gold).ell(240,141,77,77,'#2a354c').ell(240,141,71,71,night);
            for(let j=0;j<12;j++){
                const u=cos(angle(a,j)),v=sin(angle(a,j));
                b.line(240+73*u,141+73*v,240+80*u,141+80*v,pale);
                if(a.stars.includes(j))flare(b,240+round(62*u),141+round(62*v),mint);
                if(a.stars.includes(ix(j-a.idx,12)))b.line(240,141,240+55*u,141+55*v,'#ba7950').ell(240+round(56*u),141+round(56*v),4,4,gold);
            }
            rune(b,240,141,2,19,gold);
            ink(g,'N',240,53,pale,'center');ink(g,'FIXED',40,111,mint);ink(g,'BRASS',40,153,gold);
            flare(b,97,117,mint);b.ell(97,159,4,4,gold);
        }else if(k==='locks'||k==='seal'){
            for(let j=0;j<a.pins;j++){
                const x=240+(j-(a.pins-1)/2)*95,ok=a.selected[j]||k==='seal'&&a.values[j]===a.goal[j];
                if(k==='seal'){
                    rune(b,x,87,a.goal[j],15,blue);rune(b,x,156,a.values[j],36,ok?mint:gold);
                }else{
                    b.r(x-21,72,42,133,'#8b593d').r(x-16,76,32,125,night);
                    for(let l=0;l<6;l++)b.hl(x-21,91+l*19,42,l+a.goal[j]===5?mint:'#3e4b58');
                    b.r(x-8,80,16,121,'#92603f').r(x-6,80,3,119,'#c69552').r(x-14,181-a.values[j]*19,28,10,ok?mint:gold)
                        .hl(x-24,186-a.goal[j]*19,13,mint).hl(x+11,186-a.goal[j]*19,13,mint);
                }
                if(a.idx===j)b.poly([[x,203],[x-7,213],[x+7,213]],pale);
            }
        }else if(k==='scale'){
            const sum=total(a),d=clamp(sum-a.load,-14,14);
            b.poly([[240,82],[218,158],[262,158]],'#a56a43').hl(215,157,51,gold);
            for(const side of [-1,1]){
                const x=240+side*111,y=90+side*d;
                b.line(240,89,x,y,gold).line(240,90,x,y+1,gold).line(x,y,x-41,y+46,pale).line(x,y,x+41,y+46,pale)
                    .poly([[x-45,y+46],[x+45,y+46],[x+28,y+55],[x-28,y+55]],gold);
                chip(b,x-19,y+23,38,23,false,false);ink(g,side<0?a.load:sum,x,y+28,pale,'center');
            }
            rune(b,240,90,2,13,gold);
            a.weights.forEach((v,j)=>{const x=56+j*63;chip(b,x,176,53,33,j===a.idx,a.selected[j]);ink(g,v,x+26,186,pale,'center');});
        }else if(k==='trace'){
            for(let m=0;m<2;m++){
                const l=32+m*222;
                b.r(l,70,193,143,'#e7be78').r(l+4,74,185,135,'#fae5b8').hl(l+9,94,175,'#af7842');
                ink(g,m?'COPY':'ORIGINAL',l+96,77,night,'center');
                for(let j=0;j<15;j++){
                    const x=l+27+j%5*35,y=117+floor(j/5)*35;
                    if(j===a.idx&&m)chip(b,x-17,y-17,34,34,true,false);
                    rune(b,x,y,(a.numbers[j]+(m&&a.errors.includes(j)?1:0))%6,13,a.selected[j]?mint:'#bb7a49');
                }
            }
        }else if(k==='dig'||k==='mosaic'){
            const wet=k==='mosaic'?connected(a):null;
            if(wet)b.r(79,135,63,12,sea).hl(79,137,63,mint).r(349,135,49,12,'#79523d');
            for(let i=0;i<15;i++){
                const x=120+i%5*48,y=68+floor(i/5)*48;
                chip(b,x,y,46,46,i===a.idx,wet?.has(i));
                if(wet){
                    const col=wet.has(i)?mint:'#b68350',v=a.turns[i];
                    b.r(x+17,y+17,12,12,col);
                    if(v&1)b.r(x+17,y+2,12,19,col);if(v&2)b.r(x+23,y+17,21,12,col);
                    if(v&4)b.r(x+17,y+24,12,20,col);if(v&8)b.r(x+2,y+17,20,12,col);
                }else{
                    const z=a.soil[i];
                    if(z){b.r(x+4,y+4,38,38,z===2?'#efc584':'#ad6845');
                        for(let j=0;j<14;j++)b.hl(x+6+32*hash2(i,j+50),y+6+32*hash2(j,i),3,z===2?'#d79a66':'#d6905e');}
                    else rune(b,x+23,y+23,a.numbers[i],14,gold);
                }
            }
            if(!wet)ink(g,a.brush?'FINE':'WIDE',70,135,gold,'center');
        }else if(k==='echo'){
            const u=t-a.show,id=u<a.order.length*.78&&u%.78<.58?a.order[floor(u/.78)]:-1;
            for(let j=0;j<4;j++){
                const x=94+j*97;
                if(id===j)b.ell(x,142,45,45,'#ffe3a233');
                rune(b,x,134,j+1,34,j===id?gold:blue);
                ink(g,['←','↑','↓','→'][j],x,181,pale,'center');
            }
            centre(g,u<a.order.length*.78?'WATCH':'YOUR TURN    '+a.step+' / '+a.order.length,67,mint);
        }else if(k==='translate'){
            const height=min(24,floor(133/a.words.length));
            centre(g,a.selected.map(i=>a.words[a.order[i]]).join(' ')||'·   ·   ·',60,gold,423);
            a.order.forEach((j,i)=>{
                const y=82+i*height;
                chip(b,80,y,320,height-2,i===a.idx,a.selected.includes(i));
                ink(g,a.words[j],240,y+(height-15)/2,a.selected.includes(i)?mint:pale,'center',308);
            });
        }else if(k==='route'){
            for(let j=0;j<65;j++){
                const x=45+j%13*30,y=66+floor(j/13)*30,v=a.maze[j];
                b.r(x,y,30,30,'#916249').r(x+3,y+3,24,24,night);
                if(v&1)b.r(x,y+3,8,24,night);if(v&2)b.r(x+22,y+3,8,24,night);
                if(v&4)b.r(x+3,y,24,8,night);if(v&8)b.r(x+3,y+22,24,8,night);
                if(a.items.includes(j)&&!a.selected[j])flare(b,x+15,y+15);
                if(j===12)rune(b,x+15,y+15,0,10,mint);
                if(a.idx===j)b.ell(x+15,y+15,6,6,pale).ell(x+15,y+15,3,3,sea);
            }
        }else if(k==='climb'){
            b.r(17,52,446,179,'#633849');
            for(let i=0;i<98;i++)b.r(17+hash2(i,11)*445,52+hash2(i,77)*174,6+hash2(i,24)*63,2+hash2(i,38)*8,'#77453e');
            for(let j=0;j<6;j++)for(let i=0;i<3;i++){
                const x=138+102*i+(j%2*2-1)*14,y=193-j*25,good=a.path[j]===i;
                b.r(x-25,y+3,50,10,'#2f1b33').r(x-25,y,50,8,j<a.step&&good?mint:'#c68752').hl(x-24,y,48,pale);
                if(good)b.line(x-4,y+15,x+5,y+11,pale);
                if(j===a.step&&i===a.idx)b.poly([[x-29,y+4],[x-37,y-1],[x-37,y+9]],gold);
            }
        }else if(k==='keys'){
            const row=a.keys[min(a.keys.length-1,a.step)];
            for(let j=0;j<a.keys.length;j++)rune(b,240+(j-3)*36,77,j%6,13,j<a.step?mint:j===a.step?gold:blue);
            const copy=Txt.wrap(row[0],406);
            copy.slice(0,3).forEach((l,i)=>centre(g,l,99+i*13));
            row[1].forEach((v,j)=>{chip(b,55,143+j*26,370,23,j===a.idx,false);centre(g,v,148+j*26);});
        }else motion(g,c,a,b);
        g.restore();
        const intro=a.phase==='brief',retry=a.phase==='retry',won=a.phase==='won';
        if(intro||retry||won){
            b.r(16,51,448,181,'#06142e8f');
            chip(b,44,89,392,109,false,false);
            centre(g,won?a.help?'ASSISTED':'COMPLETE':retry?'TRY AGAIN':'IN THE FIELD',99,mint);
            const s=won?(a.help?'The work is done. You still decide what happens next.':'Ready. Continue when you are.'):retry?a.hint:instructions[k];
            const rows=Txt.wrap(s,350);
            rows.forEach((l,i)=>centre(g,l,126+i*14,pale,360));
            centre(g,won?'E   Continue':retry?'E   Retry':'E   Begin',176,gold);
        }
        centre(g,a.phase==='active'&&a.hint?a.hint:a.flavour||a.title,240,a.phase==='active'&&a.hint?gold:pale);
        centre(g,controls,258,mint);
        centre(g,'Esc   Step back      /      Q   Complete with help',281,blue);
    }
    function alley(g,c,a,b,z){
        const t=a.t;
        b.r(17,52,446,179,'#683c39').r(86,52,308,179,'#b56e47').r(96,52,288,179,'#d8a169');
        for(let j=0;j<14;j++){
            const y=round(ix(j*18+z*96,252)+28);
            for(const x of [88,385])b.r(x,y,7,17,'#ffe09e').hl(x,y+16,7,'#985441');
            for(const x of [143,231,332])b.hl(x+hash2(x,j)*40,y,6,hash2(j,x)>.6?'#e3b172':'#ca8c58');
        }
        for(let j=0;j<4;j++){
            const y=round(ix(j*80+z*96,320)-25);
            for(const x of [17,398]){
                b.r(x,y,65,67,'#493449').r(x+4,y+3,57,60,'#8f4542').r(x+9,y+4,46,42,'#3e2d40');
                for(let h=0;h<6;h++){
                    const col=(h+j)%2?'#edc281':j%2?'#168786':'#c34436';
                    b.r(x+h*11,y,11,29,col).ell(x+h*11+5,y+28,5,5,col);
                }
                for(let h=0;h<6;h++)b.ell(x+8+h*9,y+48+hash2(h,j)*7,5,5,h%3?gold:'#62a064');
            }
        }
        const bright=t<a.penalty;
        for(let j=1;j<=9;j++){
            const y=round(194-(j-t)*96),x=a.lanes[j];
            if(y<30||y>255)continue;
            if(j===9){
                b.r(90,y-14,300,29,'#563042').r(90,y-11,300,18,'#955245').r(x-48,y-15,96,32,'#d8a169');
                for(const u of [-1,1]){
                    b.r(x+u*54-7,y-27,14,41,night).r(x+u*54-5,y-25,10,32,gold);
                    b.r(x+u*54-9,y-26,18,5,pale);flare(b,x+u*54,y-29);
                }
            }else{
                for(const u of [127,173,217,263,307,353]){
                    if(abs(x-u)<45)continue;
                    b.r(u-22,y-11,45,29,'#774334').r(u-21,y-12,42,22,'#f4bd70').r(u-18,y-9,36,16,'#a05838')
                      .line(u-18,y-8,u+17,y+6,'#e0974e').line(u-18,y+6,u+17,y-8,'#e0974e').hl(u-19,y+9,38,'#643141');
                    for(const i of [-1,1])b.vl(u+i*14,y-11,21,'#ce7f45');
                }
            }
            for(const u of [-1,1])b.r(x+u*44-2,y-11,4,21,night).r(x+u*44-1,y-11,3,19,mint);
            if(j>a.step)b.poly([[x-7,y+3],[x,y-3],[x+7,y+3],[x,y+1]],'#fff0bc');
        }
        const x=round(leader(a)),y=107-min(42,max(0,t-8)*30);
        VoyageLife.actor(g,c,VoyageLife.make('market_courier'),x,y,DIR.up,2,t*20);
        b.r(x-7,y-17,15,5,'#972737').r(x-7,y-18,15,4,'#ff5a46')
          .poly([[x+1,y-16],[x+9,y-17],[x+10+sin(z*17)*3,y-3],[x+4,y-6]],'#ee3a38');
        b.poly([[x-6,y-34],[x+6,y-34],[x,y-28]],night).poly([[x-5,y-35],[x+5,y-35],[x,y-30]],'#ff5448');
        if(bright)b.ell(a.x,191,17,15,'#b43040a0');
    }
    function crossing(g,c,a,b,z){
        b.r(17,52,446,179,'#192e4a');
        for(let j=0;j<10;j++){
            const y=63+j*18;
            b.hl(17,y,446,'#142640');
            for(let h=0;h<15;h++)b.vl(26+h*32+(j%2)*16,y,18,'#142640');
        }
        for(let i=0;i<67;i++)b.hl(20+hash2(34,i)*435,53+hash2(i,20)*174,hash2(90,i)*5+1,'#284362');
        for(let j=0;j<3;j++){
            const x=79+j*108,y=sweep(a,j),away=a.away[j]>a.t;
            if(!away){
                const v=sweep(a,j,.67);
                for(let k=0;k<6;k++)b.ell(x+79,v-25+k*10,1,1,'#e1b166');
                b.poly([[x,y-12],[x+84,y-39],[x+84,y+39],[x,y+12]],a.lit&&guardLane(a,j)?'#ff87598c':'#ffd05f66')
                 .poly([[x,y-5],[x+84,y-22],[x+84,y+22],[x,y+5]],'#fff0af40')
                 .line(x,y-12,x+83,y-38,'#d9b06a').line(x,y+12,x+83,y+38,'#d9b06a');
            }else{
                const r=3+ix(z*17,9);
                b.ell(x-28,y,r,r,'#6cd8cb44').ell(x-28,y,2,2,mint);
                b.poly([[x-11,y-5],[x-31,y-14],[x-31,y+14],[x-11,y+5]],'#fcdb762e');
            }
            VoyageLife.actor(g,c,VoyageLife.make('watchman'+j),x-9,y+11,away?DIR.left:DIR.right,1,z*8);
            flare(b,x+(away?-19:0),y,away?mint:gold);
            const [u,v]=a.cover[j],wx=u+42;
            for(const [top,end] of [[52,v-31],[v+31,231]]){
                b.r(wx-8,top,16,end-top,night).r(wx-7,top,13,end-top,'#706282');
                for(let q=top;q<end;q+=13)b.r(wx-6,q,12,min(11,end-q),'#443f60').hl(wx-6,q,10,'#a1888f');
                b.hl(wx-8,end,16,night);
            }
            for(const d of [-1,1])b.r(wx-8,v+d*30-2,16,5,'#bea06d').hl(wx-6,v+d*30,12,gold);
            const on=a.hidden&&abs(a.x-u)<26;
            b.r(u-25,v-22,50,45,'#091c35').hl(u-25,v+22,50,on?mint:'#4a7196');
            for(let k=0;k<7;k++)b.r(u-27+k*8,v-28,8,9,k%2?'#3778a1':'#80bad2');
            b.hl(u-27,v-28,56,mint);
            for(const d of [-1,1])b.vl(u+d*25,v-19,41,'#5b6f86');
        }
        b.ell(438,122,18,20,'#897b80').r(420,122,37,54,'#897b80').ell(438,122,14,15,night).r(424,122,28,54,night)
          .hl(420,174,37,gold).hl(431,145,14,mint).line(440,141,445,145,mint).line(440,149,445,145,mint);
        VoyageLife.actor(g,c,c.sheet,a.x,a.y+10,a.dir,a.moving?1:0,a.t*12,a.crouch);
        if(a.lit)b.ell(a.x,a.y-24,6,6,'#b53436').vl(a.x,a.y-28,5,pale).px(a.x,a.y-21,pale);
        b.r(20,54,147,16,night).r(27,60,95,5,'#4d4356').r(27,60,95*a.hits,5,a.lit?ember:gold);
        for(let i=0;i<2;i++)b.ell(137+i*14,62,4,3,i<a.stones?pale:'#594d54');
        if(a.lit||a.hidden){
            b.r(350,54,110,17,night);
            ink(g,a.lit?'IN LIGHT':'IN SHADE',405,56,a.lit?ember:mint,'center',102);
        }
    }
    function motion(g,c,a,b){
        const k=a.kind,t=a.t,z=Game.set.motion?0:t;
        if(['sail','drive','chase'].includes(k)){
            const water=k==='sail';
            if(k==='chase')alley(g,c,a,b,z);
            else{
                b.r(16,52,448,179,water?'#446f58':'#e6b572');
                for(let y=51;y<=231;y+=2){
                    const d=t+(194-y)/107,x=road(a,d);
                    b.r(x-79,y,158,2,water?'#c6c276':'#895345').r(x-73,y,146,2,water?'#1c7b94':'#5f5560');
                    if(ix(floor(d*110),20)<7)b.r(x-65,y,3,2,pale).r(x+62,y,3,2,pale);
                    if(water)b.hl(x+sin(y*.55+z)*49,y,12,'#4ea5a9');
                    else if(ix(floor(d*110),31)<14)b.r(x-1,y,3,2,'#c99863');
                }
                for(let j=-1;j<=12;j++){
                    const y=194-(j-t)*107,x=road(a,j);
                    if(y<38||y>260)continue;
                    for(const u of [-1,1]){
                        const v=x+u*66;
                        if(water)b.vl(v,y-20,20,night).r(v,y-20,9,6,u<0?mint:ember);
                        else b.r(v-3,y-10,6,11,night).r(v-2,y-10,4,7,gold);
                        // Alternating palms mark opposite sides of the bends.
                        if((j%2?1:-1)===u){
                            const px=round(x+u*136),py=round(y-6);
                            b.ell(px+5,py+3,17,5,water?'#375e50':'#be8853')
                             .line(px,py,px-4,py-24,'#72433b').line(px+1,py,px-3,py-23,'#72433b')
                             .line(px+2,py-1,px-2,py-24,'#bf814e');
                            for(let leaf=0;leaf<7;leaf++){
                                const r=leaf*PI*2/7+hash2(7,j);
                                b.poly([[px-4,py-24],[px-4+20*cos(r),py-24+13*sin(r)],[px-4+9*cos(r+.55),py-24+8*sin(r+.55)]],
                                    ['#276158','#4f894f','#99ac53'][leaf%3]);
                            }
                            b.ell(px-4,py-24,2,2,'#d3b158');
                        }
                        for(let i=0;i<4;i++){
                            const f=road(a,j+i*.25)+u*(92+hash2(i,j)*17),h=y-i*26;
                            if(water)b.vl(f,h-8,12,'#85ad53').line(f,h+2,f-4,h-6,'#9cad58').vl(f+3,h-11,15,'#95bb5a');
                            else b.ell(f,h,7,3,'#b37852').ell(f+2,h-2,5,3,'#c68a5b').hl(f,h-4,6,'#f2c986');
                        }
                    }
                }
                if(t<a.penalty-.65)b.ell(a.x,190,18,20,'#ee583385');
            }
            const x=round(a.x);
            if(k!=='chase'){
                for(let j=0;j<8;j++)for(const s of [-1,1]){
                    const d=ix(j*5+z*83,38);
                    b.hl(x+s*(water?9+d*.34:8)-a.steer*d*.36-1,194+d,3+(j%3),
                        water?(j%2?'#acdde3':'#72bfc8'):'#484956');
                }
            }
            if(water)b.poly([[x-9,201],[x-8,182],[x,169],[x+8,182],[x+9,201]],pale).r(x-5,181,10,16,night).r(x-2,181,4,8,gold);
            else if(k==='drive')b.r(x-11,176,22,32,night).r(x-9,174,18,31,ember).r(x-8,179,16,8,night).r(x-7,197,14,5,night).r(x-6,182,11,2,blue).r(x-8,174,5,3,gold).r(x+4,174,5,3,gold).hl(x-8,204,4,'#b13134').hl(x+5,204,4,'#b13134');
            else VoyageLife.actor(g,c,c.sheet,x,205,DIR.up,2,t*22);
            b.r(32,63,381,5,night).r(32,63,381*a.t/9.4,5,mint);
            for(let j=0;j<a.hp;j++)b.ell(424+j*10,65,3,3,gold);
        }else if(k==='dive'||k==='rescue'){
            b.r(16,52,448,179,'#98d2ce');
            for(let j=0;j<6;j++)b.r(16,83+24*j,448,27,['#47bfc3','#2b99ad','#197899','#155783','#154269','#123450'][j]);
            for(let j=0;j<35;j++)b.hl(22+ix(67*j-z*27,433),85+hash2(j,9)*38,15,'#9eddd4');
            for(let j=0;j<18;j++){
                b.ell(16+27*j,228,22,7+floor(12*hash2(74,j)),'#112541');
                if(j%3===0)b.line(j*27,232,j*27-8,192,mint).line(j*27-4,208,j*27+5,199,mint);
            }
            if(k==='rescue'){
                const x=raft(a);
                b.r(48,59,378,5,night).r(a.x-10,61,20,11,gold).vl(a.x,68,a.y-66,night).ell(a.x,a.y,4,4,gold)
                  .r(x-36,181,72,9,'#ce824f').hl(x-34,181,68,gold).r(x-9,166,18,15,ember).ell(x,161,7,7,'#c07b51').r(x+7,154,3,17,ember).r(x+7,152,4,4,pale);
            }else{
                for(let i=0;i<3;i++){const [x,y]=a.items[i];if(!a.selected[i]){b.r(x-12,y,24,12,'#9a6140').r(x-11,y+1,22,4,gold);flare(b,x,y,mint);}}
                b.r(25,62,103,8,night).r(26,63,a.air,6,a.air>35?mint:ember);
                const x=a.x,y=a.y;b.ell(x-4,y,11,4,night).r(x-17,y-3,6,5,gold).ell(x+7,y-3,6,6,navy).r(x+6,y-6,7,5,mint);
                for(let j=0;j<4;j++)b.px(x+10+sin(j*4+z)*4,y-ix(z*20+j*7,28),pale);
                ink(g,a.selected.filter(Boolean).length+' / 3',445,60,night,'right');
            }
        }else if(k==='photo'){
            b.r(16,52,448,180,'#dda46b').r(16,52,448,62,'#edba79');
            for(let j=0;j<14;j++){
                const x=j*33+16,y=100+hash2(27,j)*25;
                b.r(x,y,38,47,'#a36156').r(x+3,y+3,25,5,'#dfa269').r(x+8,y+17,12,18,'#643e48');
            }
            const x=round(a.x),y=round(a.y);
            b.r(a.tx-14,a.ty-13,28,31,'#764138').r(a.tx-12,a.ty-11,24,26,navy);
            rune(b,a.tx,a.ty,2,10,gold);
            for(let u of [-1,1])for(let v of [-1,1]){
                const xx=x+u*32,yy=y+v*24;b.line(xx,yy,xx-10*u,yy,pale).line(xx,yy,xx,yy-10*v,pale);
            }
            b.hl(x-4,y,9,pale).vl(x,y-4,9,pale).r(150,210,180,9,night).r(200,212,80,5,gold).r(149+focus(a)*180,207,3,15,pale);
        }else if(k==='storm'){
            b.r(17,52,446,179,'#cb8853');
            a.items.forEach(([x,y],i)=>{b.ell(x,y,29,16,'#95654e').vl(x,y-36,36,night).r(x,y-36,14,10,i===a.step?gold:i<a.step?mint:pale);});
            for(let j=0;j<96;j++)b.hl(17+ix(j*337-z*(147+j),448),55+hash2(j,178)*172,10+j%24,'#ffde9385');
            VoyageLife.actor(g,c,c.sheet,a.x,a.y+9,DIR.right,1,t*14);
            b.r(27,60,103,8,night).r(28,61,a.strength,6,mint);
        }else crossing(g,c,a,b,z);
    }
    return {start,update,view,connected,skills,instructions};
})();
