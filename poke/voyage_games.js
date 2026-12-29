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
        stars:'Match gold spokes to stars on both rings. Switch rings with Up or Down. Press E to set the disk.',
        dive:'Collect the three glints and surface. Use V to kick faster. Surface or visit the bubble vent to refill air.',
        stealth:'Go through the gaps to the arch. Dodge the light. Rest under blue awnings or throw a stone to turn a lamp.',
        sail:'Stay between the pennants. Take the blue current for speed or ease off to round a tight bend.',
        drive:'Steer between the verge stones. Brake for bends. Collect brass markers for a clean run.',
        storm:'Reach three gold flags in order. Brace with V during gusts. Rest inside a shelter to recover.',
        chase:'Watch the courier ahead. Move through the same gaps. Slow down to take a corner or sprint to catch up.',
        dig:'Brush across the tray. The wide brush sweeps loose gold sand. Switch to fine for red clay. Uncover the whole piece.',
        photo:'Frame the gold point. Hold still to steady the shot. Press E while the needle is in the gold band.',
        scale:'Select brass weights to match the load on the left. Press E to put one on the scale or take it off.',
        seal:'Match the three signs. Turning one seal moves its right neighbor the other way. Work from the left.',
        echo:'Watch which stones light up. Repeat the order with the arrow keys. You can watch again at any time.',
        mosaic:'Rotate pieces of the channel to carry water from the inlet at the left to the outlet at the right.',
        locks:'Lift each pin into its notch. When the sliding pick crosses the green band, press E to set the pin.',
        trace:'Compare the marks on the two pages. Select the three positions that differ on the right page.',
        rescue:'Aim ahead of the raft. Lower the hook, then steer over the load while it rises. A slack line slips loose.',
        translate:'Rebuild the torn note. Match the edge marks to the sign on the left. Read the recovered line to check the order.',
        route:'Find both lights and reach the green exit. Hold an arrow to keep moving. The floor remembers your steps.',
        climb:'Find the scratch under a solid hold. Move across, then press E when the swinging rope crosses it.',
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
        Object.assign(a,{age:0,pulse:0,bad:0,paused:false,held:'',repeat:0,vx:0,vy:0,offset:0,lap:0,trail:[],brushWait:0,paint:false,focus:0,tow:0,slack:0,ring:0,core:0,previous:0,wobble:0,score:0,gates:[],elapsed:0,wind:0,preview:null});
        // Never eat held confirmation from the instructions or a retry.
        a.released=false;
        a.numbers=Array.from({length:40},()=>pick(6));
        if(a.kind==='stars'){
            a.core=2+pick(9);a.idx=2+pick(9);a.stars=[0,1+pick(3),5+pick(2),8,10+pick(2)];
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
            walk(52);a.maze=arr;a.idx=52;a.items=[2+pick(5),47+pick(5)];a.trail[52]=true;
        }
        if(a.kind==='mosaic'){
            // Pipe masks in compass order, laid out along a winding through route.
            const tiles=[6,10,12,6,12,9,6,9,5,3,2,3,10,9,10];
            // Entry at (0,1), exit at (4,1). The extra stones are decoys.
            if(pick(2))tiles.splice(0,15,3,10,12,6,12,12,6,9,5,3,3,9,10,3,12);
            // The first and last rows can exchange places by reflecting N/S.
            if(pick(2)){
                const vertical=tiles.map((v,i)=>tiles[(2-floor(i/5))*5+i%5]);
                vertical.forEach((v,i)=>tiles[i]=(v&10)|(v&1)<<2|(v&4)>>2);
            }
            a.turns=tiles.map((v,i)=>{let n=pick(4);while(n--)v=rotate(v);return v;});
        }
        if(a.kind==='climb'){a.idx=1;a.climber=1;a.grab=0;a.from=1;a.path=Array.from({length:6},()=>pick(3));}
        if(a.kind==='rescue'){a.x=216;a.y=92;a.down=a.latched=false;}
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
    function mark(a,s){a.hint=s;a.wait=1.85;a.wrong++;a.bad=.32;Sfx.bump();}
    function good(a){a.pulse=.34;a.wait=a.bad=0;a.hint='';Sfx.tick();}
    function pass(a){a.phase='won';a.paused=false;a.wait=.15;a.hint='';if(!a.help)Sfx.ok();}
    function fail(a,t){Sfx.bump();a.phase='retry';a.failed++;a.hint=t;}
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
    function token(a,n){return road(a,n)+[0,24,-24][(n+a.seed)%3];}
    function raft(a,ahead=0){return 240+131*sin((a.t+ahead)*.95+a.seed);}
    const focus=a=>.5+(.5-.22*a.focus)*sin(a.t*2.8);
    const pickPos=a=>.5+.48*sin(a.t*2.7+a.idx*1.4);
    const swing=a=>240+124*sin(a.t*2.05);
    const hand=(i,j)=>138+102*i+(j%2*2-1)*14;
    const pulseWidth=a=>min(.37,.185+.015*a.level+.035*a.wrong);
    const proximity=a=>min(55,31+a.level*2+a.wrong*3);
    const nearAir=a=>hypot(a.x-305,a.y-146)<26;
    const course=['drive','sail','chase'];
    function direction(a,I,keys,dt){
        // Discrete puzzles have one repeat rate at every monitor refresh rate.
        let k=['left','right','up','down'].find(x=>I[x])||['left','right','up','down'].find(x=>keys[x]);
        if(!k){a.held='';return '';}
        if(!keys[k]){a.held='';return k;}
        if(a.held!==k){a.held=k;a.repeat=.28;return k;}
        a.repeat-=dt;
        if(a.repeat>0||a.kind==='echo')return '';
        a.repeat=a.kind==='route'?.103:.145;
        return k;
    }
    function follow(a,dx,dy,speed,dt){
        const k=1-Math.exp(-dt*23),s=speed/(hypot(dx,dy)||1);
        a.vx+=(s*dx-a.vx)*k;a.vy+=(s*dy-a.vy)*k;
        a.x+=a.vx*dt;a.y+=a.vy*dt;
    }
    function brush(a){
        const z=a.soil[a.idx],i=a.idx;
        if(!z)return;
        if(z!==2-a.brush){if(a.wait<=0)mark(a,z===2?'C   Switch to wide for gold sand.':'C   Switch to fine for red clay.');return;}
        if(a.brush===0){
            for(const j of [i-5,i+5,i-1,i+1])if(abs(i%5-j%5)<2&&a.soil[j]===2)a.soil[j]=1;
        }
        a.soil[i]--;a.last=i;a.brushWait=.1;good(a);
        if(!a.soil.some(Boolean))pass(a);
    }
    function update(c,dt,I){
        const a=c.game,k=a.kind,keys=Game.keys;
        if(I.back){c.game=null;return a.back();}
        if(I.phone&&a.phase==='active'){a.paused=!a.paused;a.held='';a.released=false;return;}
        if(a.paused){if(I.ok)a.paused=false;return;}
        a.age+=dt;
        if(a.phase==='won'){a.wait-=dt;if(I.ok&&a.wait<=0)finish(c,a);return;}
        if(I.tool){a.help=true;pass(a);return;}
        if(a.phase!=='active'){
            if(I.ok){if(a.phase==='retry')init(c,a);a.phase='active';a.released=false;}
            return;
        }
        const dir=direction(a,I,keys,dt),h=+(dir==='right')-+(dir==='left'),v=+(dir==='down')-+(dir==='up');
        const dx=+!!(keys.right||I.right)-+!!(keys.left||I.left),dy=+!!(keys.down||I.down)-+!!(keys.up||I.up);
        const speed=(128+(a.level||0)*4)*dt/(hypot(dx,dy)||1);
        if(!keys.act)a.released=true;
        a.pulse=max(0,a.pulse-dt);a.bad=max(0,a.bad-dt);a.brushWait-=dt;
        a.elapsed+=dt;
        const rate=course.includes(k)?dy>0?.63:dy<0?1.27:k==='sail'&&a.pulse?1.15:1:1;
        a.t+=dt*rate;a.wait-=dt;if(a.wait<=0)a.hint='';
        if(k!=='scale')a.offset*=Math.exp(-dt*14);a.wobble*=Math.exp(-dt*12);
        if(k==='stars'){
            if(v)a.ring=1-a.ring;
            if(h){const key=a.ring?'core':'idx';a[key]=ix(a[key]+h,12);a.wobble-=h;Sfx.tick();}
            if(I.ok){if(!a.idx&&!a.core)pass(a);else mark(a,a.idx?'Align the outer spokes with the mint stars.':'Turn the inner ring to the three blue diamonds.');}
        }else if(k==='scale'){
            a.idx=ix(a.idx+h-v,6);
            if(I.ok){a.selected[a.idx]=!a.selected[a.idx];good(a);}
            a.offset+=(clamp(total(a)-a.load,-14,14)-a.offset)*(1-Math.exp(-dt*10));
            if(total(a)===a.load)pass(a);
        }else if(k==='locks'||k==='seal'){
            a.idx=ix(a.idx+h,a.pins);
            if(v&&!a.selected[a.idx]){
                a.values[a.idx]=ix(a.values[a.idx]-v,6);a.wobble=v;Sfx.tick();
                if(k==='seal'&&a.idx+1<a.pins)a.values[a.idx+1]=ix(a.values[a.idx+1]+v,6);
            }
            if(I.ok&&k==='locks'){
                if(a.values[a.idx]!==a.goal[a.idx])mark(a,'Use Up or Down to meet the mint notch.');
                else if(abs(pickPos(a)-.5)>pulseWidth(a))mark(a,'Set the pin when the pick enters the green band.');
                else{
                    a.selected[a.idx]=true;good(a);
                    for(let j=0;j<a.pins;j++){a.idx=ix(a.idx+1,a.pins);if(!a.selected[a.idx])break;}
                }
            }
            if(k==='locks'?a.selected.filter(Boolean).length===a.pins:a.values.every((q,i)=>q===a.goal[i]))pass(a);
        }else if(k==='translate'){
            a.idx=ix(a.idx+v+h,a.words.length);
            if(I.ok){
                if(a.words[a.order[a.idx]]===a.words[a.step]&&!a.selected.includes(a.idx)){
                    a.selected.push(a.idx);a.step++;good(a);
                    if(a.step===a.words.length)pass(a);
                    else while(a.selected.includes(a.idx))a.idx=ix(a.idx+1,a.words.length);
                }else mark(a,a.wrong>0?'Look for “'+a.words[a.step]+'”.':'The edges disagree. Try another fragment.');
            }
        }else if(k==='echo'){
            if(I.ok){a.show=a.t;a.step=0;return;}
            if(a.t-a.show<a.order.length*.78)return;
            const d=['left','up','down','right'].indexOf(dir);
            if(d>=0){
                if(a.order[a.step]!==d){a.show=a.t;a.step=0;mark(a,'Watch the stones once more.');}
                else{good(a);a.last=d;if(++a.step===a.order.length)pass(a);}
            }
        }else if(['mosaic','trace','dig'].includes(k)){
            a.idx=ix(a.idx%5+h,5)+5*ix(floor(a.idx/5)+v,3);
            if(k==='dig'&&I.cam)a.brush=1-a.brush;
            if(k==='dig'&&(I.ok||a.released&&keys.act&&a.brushWait<=0))brush(a);
            else if(I.ok){
                if(k==='mosaic'){
                    good(a);
                    a.turns[a.idx]=rotate(a.turns[a.idx]);
                    if(connected(a).has(9)&&a.turns[9]&2)pass(a);
                }else if(k==='trace'){
                    if(!a.errors.includes(a.idx))mark(a,'These marks match. Compare the other rows.');
                    else if(!a.selected[a.idx]){a.selected[a.idx]=1;good(a);if(a.selected.filter(Boolean).length===3)pass(a);}
                }
            }
        }else if(k==='route'){
            const dir=h<0?1:h>0?2:v<0?4:v>0?8:0;
            if(a.maze[a.idx]&dir){
                a.previous=a.idx;a.idx+=h||v*13;a.trail[a.idx]=true;a.offset=1;
                if(a.items.includes(a.idx)&&!a.selected[a.idx])good(a);
            }
            if(a.items.includes(a.idx))a.selected[a.idx]=1;
            if(dir&&a.idx===12){if(a.selected.filter(Boolean).length===2)pass(a);else mark(a,'You need a light for each chamber.');}
        }else if(k==='keys'){
            const row=a.keys[a.step],n=row[1].length;
            a.idx=ix(a.idx+h+v,n);
            if(I.ok){
                if(a.idx===row[2]||!a.forgiven&&(c.f.petamun_seal||c.f.ch14_ally==='amira')){
                    if(a.idx!==row[2]){a.forgiven=true;mark(a,c.f.petamun_seal?'Petamun’s seal has caught the pin.':'Amira steadies the pin.');}
                    a.idx=0;if(!a.bad)good(a);a.wrong=0;if(++a.step===a.keys.length)pass(a);
                }else mark(a,a.wrong>=1?row[3]:'The pin springs free. Check your notes.');
            }
        }else if(k==='climb'){
            a.grab=max(0,a.grab-dt);
            a.idx=ix(a.idx+h-v,3);
            if(I.ok&&a.grab<=0){
                if(a.path[a.step]!==a.idx)mark(a,'Loose stone. Look for the pale scratch.');
                else if(abs(swing(a)-hand(a.idx,a.step))>proximity(a))mark(a,'Grab when the swinging knot passes your hold.');
                else{a.grab=.25;a.from=a.climber;a.climber=a.idx;good(a);if(++a.step===6)pass(a);}
            }
        }else if(k==='photo'){
            follow(a,dx,dy,keys.sneak?62:186,dt);
            a.x=clamp(a.x,65,415);a.y=clamp(a.y,86,204);
            const offset=hypot(a.x-a.tx,a.y-a.ty);
            a.focus=clamp(a.focus+dt*(offset<24&&hypot(a.vx,a.vy)<28?2:-3),0,1);
            if(I.ok){
                if(offset>24)mark(a,'Move the brackets onto the gold subject.');
                else if(abs(focus(a)-.5)>.22)mark(a,'Hold still to steady the needle.');
                else pass(a);
            }
        }else if(k==='rescue'){
            follow(a,dx,0,210,dt);a.x=clamp(a.x,66,415);
            if(a.latched){
                const offset=abs(raft(a)-a.x);
                a.slack=clamp(a.slack+dt*(offset>48?1.22:-2),0,1);
                if(offset<=48)a.tow+=dt;
                a.y=178-84*min(1,a.tow/1.7);
                if(a.tow>=1.7)pass(a);
                else if(a.slack>=1){a.latched=a.down=false;a.y=92;a.slack=a.tow=0;mark(a,'Keep the winch over the raft as you lift.');}
            }else if(!a.down){if(I.ok)a.down=true;}
            else if((a.y+=dt*200)>178){
                if(abs(raft(a)-a.x)<41){a.latched=true;a.y=178;good(a);}
                else {a.down=false;a.y=92;mark(a,'Lead the raft. The small diamond predicts the catch.');}
            }
        }else if(course.includes(k)){
            a.progress=a.t;a.steer=dx;a.rate=rate;
            follow(a,dx,0,k==='chase'?242:212,dt);
            a.x=clamp(a.x+(k==='sail'?sin(a.t*1.5)*16*dt:0),42,438);
            if(k==='chase'){
                a.x=clamp(a.x,105,375);
                if(a.step<9&&a.t>=a.step+1){
                    const gap=a.lanes[++a.step];
                    if(abs(a.x-gap)>40){a.hp--;a.penalty=a.t+.42;mark(a,'Use the gap beneath the red scarf.');}
                    else{a.score++;good(a);}
                    if(a.hp<=0)fail(a,'Too far behind. Watch the runner ahead of you.');
                    else if(a.step===9&&abs(a.x-gap)>40)fail(a,'The gate shut behind the courier. Follow the red scarf.');
                }
            }else{
                if(abs(a.x-road(a,a.t))>57&&a.penalty<a.t){
                    a.hp--;a.penalty=a.t+1.13;
                    mark(a,k==='sail'?'Steer back between the pennants.':'Keep inside the white markers.');
                    if(a.hp<=0)fail(a,'Out of the lane. Start the turn a little earlier.');
                }
                if(a.step<9&&a.t>=a.step+1){
                    const n=++a.step;
                    if(abs(a.x-token(a,n))<23){a.score++;good(a);}
                }
            }
            if(a.phase==='active'&&a.progress>9.4)pass(a);
        }else if(k==='stealth'){
            watch(a,dx,dy,speed,!!keys.sneak,I.pebble,dt);
        }else{
            follow(a,dx,dy,k==='dive'?(keys.sneak?197:144):keys.sneak?87:148,dt);
            a.x=clamp(a.x,35,445);a.y=clamp(a.y,76,215);
            if(k==='dive'){
                a.air=a.y<91?100:nearAir(a)?min(100,a.air+dt*62):a.air-dt*(keys.sneak?19:12);
                for(let i=0;i<3;i++)if(!a.selected[i]&&hypot(a.x-a.items[i][0],a.y-a.items[i][1])<19){a.selected[i]=true;good(a);}
                if(a.y<91&&a.selected.filter(Boolean).length===3)pass(a);
                if(a.air<=0)fail(a,'Surface between finds, or swim into the rising bubbles.');
            }else if(k==='storm'){
                const safe=a.items.some(([x,y])=>hypot(x-a.x,y-a.y)<29);
                a.wind=.5+.5*sin(a.t*2.45+a.seed);
                a.strength=min(100,a.strength+dt*(safe?55:keys.sneak?-5:-12-18*a.wind));
                if(!safe&&!keys.sneak)a.x=max(35,a.x-(13+a.wind*53)*dt);
                const [u,w]=a.items[a.step];
                if(hypot(a.x-u,a.y-w)<23){good(a);if(++a.step===3)pass(a);}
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
    // Lit work surfaces and tools. The board stays visible during instructions.
    function table(b,a){
        b.r(17,52,446,179,'#362336');
        for(let j=0;j<7;j++){
            const y=51+j*27;
            b.r(17,y,446,25,j%2?'#5d3536':'#683e38').hl(17,y,446,'#8c5240');
            for(let i=0;i<16;i++)b.hl(17+hash2(i,j)*418,y+3+hash2(j,i+16)*20,7+hash2(i+21,j)*32,i%2?'#854939':'#4c2c37');
        }
        b.ell(239,145,195,118,'#edd6720b');
        for(const x of [19,439]){
            b.r(x,52,21,179,'#271f32').vl(x+2,52,179,'#cd8b50').vl(x+17,52,179,'#b07346');
            for(let i=0;i<8;i++)GLYPHS[(i+(a.seed%8))%8](b,x+6,61+i*22,'#ae8054');
        }
    }
    function diamond(b,x,y,d,color){
        b.poly([[x-d,y],[x,y-d],[x+d,y],[x,y+d]],night).poly([[x-d+2,y],[x,y-d+2],[x+d-2,y],[x,y+d-2]],color);
    }
    function gauge(b,x,y,w,unit,width){
        b.r(x-2,y-2,w+4,12,night).r(x,y,w,8,'#694550').r(x+w*(.5-width),y,w*2*width,8,'#36aa92')
          .hl(x+w*(.5-width),y,w*2*width,mint).r(x+w*unit-2,y-4,5,16,night).r(x+w*unit-1,y-3,3,14,gold);
    }
    function relief(g,b,a){
        // A single glazed relief gradually appears beneath the sediment.
        b.r(114,63,252,154,night).r(117,66,246,148,'#a7653b').r(120,69,240,142,'#123959');
        for(let i=0;i<5;i++)b.hl(121,73+i*33,238,'#265375');
        b.ell(240,141,66,65,'#1e6680').ell(240,141,61,60,'#d99541').ell(240,141,58,57,navy);
        const col=a.seed%2?'#43b9a1':'#82add5';
        for(const dir of [-1,1]){
            for(let i=0;i<10;i++){
                const x=240+dir*(45+i*6),y=174-i*5;
                b.poly([[240+dir*16,137+i*2],[x,y],[x+dir*9,y-24],[240+dir*15,118]],'#ab693c')
                    .line(240+dir*15,124+i*3,x+dir*5,y-18,gold).line(240+dir*15,126+i*3,x+dir*5,y-14,i%2?col:'#efac52');
            }
            for(let j=0;j<3;j++)b.line(240+dir*11,137+j*8,240+dir*27,125+j*18,gold).line(240+dir*27,125+j*18,240+dir*32,118+j*23,gold);
            for(let j=0;j<6;j++)GLYPHS[(j+a.seed)%8](b,240+dir*(53+j*10)-3,192,'#eabb76');
        }
        b.ell(240,100,16,16,gold).ell(240,100,12,12,'#e47537').ell(237,97,6,6,'#fbaf49');
        b.ell(240,146,21,30,gold).ell(240,145,18,27,col).ell(240,126,17,13,night)
          .ell(240,125,13,10,col).hl(225,136,30,night).vl(239,136,36,night).vl(241,137,32,pale);
        for(let i=0;i<15;i++){
            const x=120+i%5*48,y=68+floor(i/5)*48,z=a.soil[i];
            if(z){
                b.r(x,y,48,48,z===2?'#e9ae5e':'#984933').hl(x,y,48,z===2?'#ffdb88':'#ce7046').hl(x,y+47,48,'#773e33');
                for(let j=0;j<37;j++)b.hl(x+1+42*hash2(i,j+50),y+1+44*hash2(j,i),j%4+1,z===2?(j%2?'#ce8c44':'#ffd788'):(j%2?'#743733':'#b8643f'));
            }
            if(i===a.idx&&a.phase!=='won'){
                const c=a.bad?ember:gold;
                for(const l of [-1,1])for(const v of [-1,1]){
                    const u=x+24+l*21,w=y+24+v*21;
                    b.line(u,w,u-l*10,w,night).line(u,w,u,w-v*10,night).line(u-l,w-v,u-l*10,w-v,c).line(u-l,w-v,u-l,w-v*10,c);
                }
            }
        }
        if(a.phase!=='won'){
            const x=142+a.idx%5*48+(Game.set.motion?0:sin(a.pulse*18)*6),y=93+floor(a.idx/5)*48,w=a.brush?3:9;
            b.line(x+2,y+1,x+19,y-22,night).line(x,y,x+17,y-23,'#e4a055').line(x+1,y,x+18,y-23,gold)
             .poly([[x-w,y+6],[x+3,y-8],[x+9,y-4],[x+w,y+9]],pale).line(x+2,y-8,x+10,y-4,blue);
            if(a.pulse&&!Game.set.motion)for(let i=0;i<12;i++)b.r(x+sin(i*5)*(24-a.pulse*50),y-22+64*a.pulse+i,2,2,gold);
        }
        ink(g,a.brush?'FINE':'WIDE',77,126,pale,'center');
        for(let i=0;i<2;i++)b.r(57+i*21,145,17,12,i?'#b35237':'#ffce6e').hl(57+i*21,158,17,i===a.brush?mint:night);
        ink(g,a.soil.filter(z=>!z).length+'/15',401,133,mint,'center');
    }
    function view(g,c){
        const a=c.game,k=a.kind,t=a.t,b=pa(g),controls={
            stars:'Left / Right   Turn      Up / Down   Ring      E   Set',dive:'Arrows   Swim      V   Kick      Bubbles   Air',
            stealth:'Arrows   Move      V   Crouch      F   Throw a stone',
            storm:'Arrows   Walk     V   Brace against the wind',dig:'Arrows   Move      Hold E   Brush      C   Change brush',
            photo:'Arrows   Aim      V   Fine aim      E   Shutter',scale:'Left / Right   Select      E   Add or remove',
            seal:'Left / Right   Select     Up / Down   Turn',echo:'Repeat with arrows      E   Watch again',
            mosaic:'Arrows   Select      E   Turn clockwise',locks:'Left / Right   Pin     Up / Down   Lift     E   Set',
            trace:'Arrows   Select a mark       E   Compare',rescue:'Left / Right   Steer      E   Lower away',
            translate:'Up / Down   Choose a scrap      E   Place',route:'Hold an arrow to walk the passage',climb:'Left / Right   Aim      E   Catch the rope',
            keys:'Up / Down   Choose      E   Set pin'
        }[k]||'Left / Right   Steer      Up   Speed up      Down   Brake';
        const intro=a.phase==='brief',retry=a.phase==='retry',won=a.phase==='won',action=!a.paused&&!intro&&!retry&&!won;
        const accent=a.bad&&action||retry?ember:won||a.pulse?mint:gold;
        b.r(0,0,480,300,'#081326').r(0,0,480,43,'#102339').hl(0,43,480,'#43657a').hl(12,43,90,gold);
        b.r(13,8,3,28,accent);
        ink(g,c.practice?'FIELD TRIALS':(c.ch===3?'ALEXANDRIA':c.def.title).toUpperCase()+'   /   '+Voyage.roman[c.ch],23,6,mint,'left',285);
        ink(g,a.title,23,21,pale,'left',336);
        ink(g,SKILLS[skills[k]]||'Fieldwork',463,6,blue,'right',149);
        ink(g,a.paused?'PAUSED':retry?'TRY AGAIN':won?a.help?'ASSISTED':'COMPLETE':intro?'READY':a.elapsed.toFixed(1)+' s',463,22,accent,'right',91);
        b.r(15,50,450,183,'#334c62').r(16,51,448,181,night);
        for(const x of [15,447])b.hl(x,50,18,accent).hl(x,232,18,accent);
        g.save();g.beginPath();g.rect(17,52,446,179);g.clip();
        if(['scale','seal','locks','mosaic','dig','translate','trace'].includes(k))table(b,a);
        if(k==='stars'){
            for(let j=0;j<83;j++){let x=25+hash2(j,349)*430,y=56+hash2(j,563)*169;b.px(x,y,j%3?blue:pale);}
            for(let i=0;i<2;i++){
                const r=i?40:75,bright=a.ring===i,stars=i?[0,3,8]:a.stars,turn=i?a.core:a.idx;
                b.ell(240,141,r+7,r+7,'#633d32').ell(240,140,r+6,r+6,bright?gold:'#97604a').ell(240,140,r,r,'#152540')
                    .ell(240,140,r-4,r-4,night);
                for(let j=0;j<12;j++){
                    const u=cos(angle(a,j)),v=sin(angle(a,j)),ang=angle(a,j+turn+(bright&&!Game.set.motion?a.wobble:0));
                    b.line(240+r*u,140+r*v,240+(r+5)*u,140+(r+5)*v,pale);
                    if(stars.includes(j)){
                        const x=240+(r-7)*u,y=140+(r-7)*v;
                        if(i)diamond(b,x,y,6,blue);else flare(b,x,y,mint);
                        const xx=240+(r-14)*cos(ang),yy=140+(r-14)*sin(ang);
                        b.line(240,140,xx,yy,'#bd7540').ell(xx,yy,3,3,!turn?mint:gold);
                    }
                }
            }
            rune(b,240,140,2,13,gold);
            for(const [i,label,x] of [[0,'OUTER',96],[1,'INNER',383]]){
                const ok=!(i?a.core:a.idx);
                chip(b,x-41,112,82,56,i===a.ring,ok);
                if(i)diamond(b,x,126,7,blue);else flare(b,x,126,mint);
                ink(g,label,x,136,pale,'center');ink(g,ok?'SET':i===a.ring?'TURN':'FREE',x,151,ok?mint:gold,'center');
            }
        }else if(k==='locks'||k==='seal'){
            for(let j=0;j<a.pins;j++){
                const x=240+(j-(a.pins-1)/2)*95,ok=a.selected[j]||k==='seal'&&a.values[j]===a.goal[j];
                if(k==='seal'){
                    if(j<2)b.r(x+34,149,28,10,night).r(x+34,151,28,5,'#db9e5a');
                    b.ell(x,158,43,43,night);
                    for(let q=0;q<16;q++){
                        const w=PI*(q-(Game.set.motion?0:a.idx===j?a.wobble:a.idx+1===j?-a.wobble:0))/8;
                        b.r(x+38*cos(w)-3,153+38*sin(w)-3,7,7,'#cb8b4e');
                    }
                    rune(b,x,87,a.goal[j],17,blue);rune(b,x,154,a.values[j],37,ok?mint:gold);
                }else{
                    b.r(x-21,72,42,133,'#8b593d').r(x-16,76,32,125,night);
                    for(let l=0;l<6;l++)b.hl(x-21,91+l*19,42,l+a.goal[j]===5?mint:'#3e4b58');
                    b.r(x-8,80,16,121,'#92603f').r(x-6,80,3,119,'#c69552').r(x-14,181-a.values[j]*19,28,10,ok?mint:gold)
                        .hl(x-24,186-a.goal[j]*19,13,mint).hl(x+11,186-a.goal[j]*19,13,mint);
                }
                if(k==='locks'&&j===a.idx)gauge(b,x-37,209,74,pickPos(a),pulseWidth(a));
                if(k==='seal'&&a.idx===j)b.poly([[x,203],[x-7,213],[x+7,213]],pale);
            }
        }else if(k==='scale'){
            const sum=total(a),d=Game.set.motion?clamp(sum-a.load,-14,14):round(a.offset);
            b.poly([[240,82],[218,158],[262,158]],'#a56a43').hl(215,157,51,gold);
            for(const side of [-1,1]){
                const x=240+side*111,y=90+side*d;
                b.line(240,89,x,y,gold).line(240,90,x,y+1,gold).line(x,y,x-41,y+46,pale).line(x,y,x+41,y+46,pale)
                    .poly([[x-45,y+46],[x+45,y+46],[x+28,y+55],[x-28,y+55]],gold);
                chip(b,x-19,y+23,38,23,false,false);ink(g,side<0?a.load:sum,x,y+28,pale,'center');
            }
            rune(b,240,90,2,13,gold);
            a.weights.forEach((v,j)=>{const x=56+j*63,y=176-(j===a.idx?5:0);chip(b,x,y,53,35,j===a.idx,a.selected[j]);
                b.ell(x+26,y+6,6,4,gold).ell(x+26,y+6,3,2,night).poly([[x+11,y+29],[x+17,y+9],[x+35,y+9],[x+41,y+29]],a.selected[j]?mint:'#e3aa59');
                ink(g,v,x+26,y+13,night,'center');});
        }else if(k==='trace'){
            for(let m=0;m<2;m++){
                const l=32+m*222;
                b.r(l,70,193,143,'#e7be78').r(l+4,74,185,135,'#fae5b8').hl(l+9,94,175,'#af7842');
                ink(g,m?'COPY':'ORIGINAL',l+96,77,night,'center');
                for(let j=0;j<15;j++){
                    const x=l+27+j%5*35,y=117+floor(j/5)*35;
                    if(j===a.idx)chip(b,x-17,y-17,34,34,m,!m);
                    if(a.selected[j])b.ell(x,y,17,17,'#1e997d');
                    rune(b,x,y,(a.numbers[j]+(m&&a.errors.includes(j)?1:0))%6,13,a.selected[j]?mint:'#bb7a49');
                }
            }
        }else if(k==='dig')relief(g,b,a);
        else if(k==='mosaic'){
            const wet=connected(a),flow=Game.set.motion?0:floor(t*36)%19;
            b.r(58,130,72,18,night).r(58,134,72,10,sea).hl(58,136,72,mint).r(351,130,55,18,night);
            for(let j=0;j<3;j++)b.hl(62+flow+j*18,139,7,pale);
            flare(b,410,139,a.phase==='won'?mint:gold);
            for(let i=0;i<15;i++){
                const x=120+i%5*48,y=68+floor(i/5)*48,v=a.turns[i],on=wet.has(i);
                b.r(x,y,46,46,i===a.idx?gold:'#703c35').r(x+3,y+3,40,40,'#a96847').hl(x+4,y+3,38,'#fed997');
                for(let j=0;j<6;j++)b.hl(x+5+hash2(i,j)*29,y+6+hash2(j,i)*32,5,'#be8155');
                for(const [mask,dx,dy] of [[1,0,-1],[2,1,0],[4,0,1],[8,-1,0]])if(v&mask){
                    const u=x+23,w=y+23;
                    b.r(u-8+dx*8,w-8+dy*8,16+abs(dx)*8,16+abs(dy)*8,'#623e36')
                     .r(u-5+dx*10,w-5+dy*10,10+abs(dx)*9,10+abs(dy)*9,on?'#2a9ab1':'#382936');
                    if(on)b.ell(u+dx*flow,w+dy*flow,2,2,mint);
                }
                if(i===a.idx)for(let l of [-1,1])for(let v of [-1,1])b.r(x+21+20*l,y+21+20*v,5,5,pale);
            }
        }else if(k==='echo'){
            const u=t-a.show,id=u<a.order.length*.78&&u%.78<.58?a.order[floor(u/.78)]:-1;
            for(let j=0;j<4;j++){
                const x=94+j*97;
                b.r(x-40,95,80,109,night).r(x-37,97,74,103,'#475177').hl(x-36,98,72,'#c99464').r(x-36,173,72,25,'#1a2948');
                if(id===j||a.pulse&&a.last===j)b.ell(x,138,44,44,'#ffe3a259');
                rune(b,x,134,j+1,34,j===id?gold:blue);
                ink(g,['←','↑','↓','→'][j],x,181,pale,'center');
            }
            a.order.forEach((v,j)=>diamond(b,240+(j-(a.order.length-1)/2)*23,216,6,j<a.step?mint:floor(u/.78)===j?gold:blue));
            centre(g,u<a.order.length*.78?'WATCH':'YOUR TURN    '+a.step+' / '+a.order.length,67,mint);
        }else if(k==='translate'){
            const height=min(27,floor(140/a.words.length));
            rune(b,59,132,a.step%6,14,mint);
            b.line(61,154,70,158,gold).line(61,162,70,158,gold);
            centre(g,a.selected.map(i=>a.words[a.order[i]]).join(' ')||'·   ·   ·',60,gold,423);
            a.order.forEach((j,i)=>{
                const y=82+i*height;
                const used=a.selected.includes(i),start=i===a.idx?89:82;
                b.r(start,y,310,height-2,night).r(start+2,y+1,306,height-5,used?'#225455':i===a.idx?'#ffcf75':'#d69a65');
                rune(b,start+14,y+height/2-2,j%6,9,used?mint:pale);
                rune(b,start+295,y+height/2-2,(j+1)%6,9,used?mint:pale);
                ink(g,a.words[j],240,y+(height-15)/2,used?mint:night,'center',259);
            });
        }else if(k==='route'){
            for(let j=0;j<65;j++){
                const x=45+j%13*30,y=66+floor(j/13)*30,v=a.maze[j];
                b.r(x,y,30,30,'#916249').r(x+3,y+3,24,24,night);
                if(v&1)b.r(x,y+3,8,24,night);if(v&2)b.r(x+22,y+3,8,24,night);
                if(v&4)b.r(x+3,y,24,8,night);if(v&8)b.r(x+3,y+22,24,8,night);
                if(a.items.includes(j)&&!a.selected[j])flare(b,x+15,y+15);
                if(j===12)rune(b,x+15,y+15,0,10,mint);
                if(a.trail[j]&&j!==12)b.ell(x+15,y+15,3,3,'#86735a').px(x+14,y+14,gold);
            }
            const f=Game.set.motion?0:a.offset,x=60+30*(a.idx%13+(a.previous%13-a.idx%13)*f),y=81+30*(floor(a.idx/13)+(floor(a.previous/13)-floor(a.idx/13))*f);
            b.ell(x,y,42,42,'#ffaf3925').ell(x,y,24,24,'#ffcd4533');
            LanternArt.lamp(b,x,y);
        }else if(k==='climb'){
            b.r(17,52,446,179,'#633849');
            for(let i=0;i<98;i++)b.r(17+hash2(i,11)*445,52+hash2(i,77)*174,6+hash2(i,24)*63,2+hash2(i,38)*8,'#77453e');
            for(let j=0;j<6;j++)for(let i=0;i<3;i++){
                const x=138+102*i+(j%2*2-1)*14,y=193-j*25,good=a.path[j]===i;
                b.r(x-25,y+3,50,10,'#2f1b33').r(x-25,y,50,8,j<a.step&&good?mint:'#c68752').hl(x-24,y,48,pale);
                if(good)b.line(x-4,y+15,x+5,y+11,pale);
                if(j===a.step&&i===a.idx)b.poly([[x-29,y+4],[x-37,y-1],[x-37,y+9]],gold);
            }
            const j=min(5,a.step),y=197-j*25,x=hand(a.idx,j),hook=swing(a),ready=abs(hook-x)<=proximity(a);
            b.line(240,52,hook,y,night).line(241,52,hook+1,y,pale).hl(x-proximity(a),y-2,2*proximity(a),ready?mint:gold);
            diamond(b,hook,y,8,ready?mint:gold);
            const l=a.step-1,f=Game.set.motion?0:a.grab/.25;
            const u=a.step?hand(a.climber,l):240,v=l>0?hand(a.from,l-1):240;
            VoyageLife.actor(g,c,c.sheet,u+(v-u)*f,218-25*(a.step-f),DIR.up,1,t*8);
        }else if(k==='keys'){
            const row=a.keys[min(a.keys.length-1,a.step)];
            b.r(17,52,446,179,'#181b35');
            for(let i=0;i<50;i++)b.hl(19+hash2(i,38)*440,53+hash2(102,i)*177,9,'#342e46');
            for(let i=0;i<6;i++)b.ell(104,140,79-i*3,79-i*3,['#734035',gold,'#5c3a3c',navy,'#b88243',night][i]);
            for(let j=0;j<7;j++){
                const u=j*PI*2/7-PI/2,x=104+sin(u+PI/2)*50,y=140+sin(u)*50,hot=j===a.step;
                if(hot)b.ell(x,y,21,21,'#ffb34242');
                b.line(104,140,x,y,j<a.step?mint:'#805745');
                rune(b,x,y,j%6,15,j<a.step?mint:hot?gold:blue);
            }
            rune(b,104,140,2,24,a.step===7?mint:gold);
            ink(g,'HOUSE   '+min(7,a.step+1)+'  /  7',192,62,gold);
            Txt.wrap(row[0],259).slice(0,4).forEach((l,i)=>ink(g,l,192,82+i*13,pale,'left',259));
            row[1].forEach((v,j)=>{chip(b,192,143+j*26,258,23,j===a.idx,false);ink(g,v,321,148+j*26,pale,'center',246);});
        }else motion(g,c,a,b);
        g.restore();
        if(a.pulse>0&&action&&!Game.set.motion)b.hl(15,231,450*min(1,a.pulse*4),mint);
        if(!action){
            const earned=course.includes(k)?a.score+' / 9 markers    ·    '+a.elapsed.toFixed(1)+' s':a.wrong?a.wrong+' corrections    ·    '+a.elapsed.toFixed(1)+' s':'Clean finish    ·    '+a.elapsed.toFixed(1)+' s';
            const line=won?(a.help?'Assistance used. Your story decision is still yours.':earned):retry?a.hint:instructions[k];
            const rows=Txt.wrap(line,430);
            if(rows.length>2)b.r(15,220,450,58,night);
            rows.slice(0,3).forEach((l,i)=>centre(g,l,rows.length>2?222+i*14:239+(2-rows.length)*6+i*14,pale,440));
            b.r(12,271,456,23,navy).hl(12,271,456,'#2f526a');
            ink(g,'Esc    Leave',22,277,blue);
            centre(g,won?'E    Continue':retry?'E    Try again':a.paused?'E    Resume':'E    Begin',277,accent);
            ink(g,won?'':a.paused?'P    Resume':'Q    Assist',458,277,mint,'right');
        }else{
            const status=()=>{
                switch(k){
                case 'rescue':return a.latched?'Haul   '+round(a.tow/1.7*100)+'%     Keep the line over the raft.':a.down?'Steer as the hook descends.':'The small diamond predicts the raft position.';
                case 'dive':return a.selected.filter(Boolean).length===3?'All three found. Return to the surface.':a.air<32?'Low air. Rise now or reach the vent.':'Find the glints and return above the waves.';
                case 'stealth':return a.hidden?'In shade. Wait for the next opening.':a.lit?'In the light. Move into cover.':'Reach the arch through the three gaps.';
                case 'climb':return 'Hold   '+(a.step+1)+' / 6      Match the pale scratch and the knot.';
                case 'locks':return a.values[a.idx]===a.goal[a.idx]?'Height matched. Press E inside the green band.':'Align the gold pin with the green notch.';
                case 'trace':return 'Differences    '+a.selected.filter(Boolean).length+' / 3';
                case 'route':return 'Lanterns    '+a.selected.filter(Boolean).length+' / 2     Reach the upper right corner.';
                case 'seal':return 'Each turn moves the next seal. Start on the left.';
                case 'scale':return total(a)<a.load?'Add   '+(a.load-total(a))+'   to balance the load.':'Remove   '+(total(a)-a.load)+'   to balance the load.';
                case 'photo':return a.focus>.9?'Steady. Time the shutter.':'Hold still over the gold mark for a steadier shot.';
                case 'mosaic':return 'Connect the water to the gold outlet.';
                case 'dig':return a.brush?'Fine brush   /   Red clay':'Wide brush   /   Gold sand';
                case 'sail':case 'drive':case 'chase':return (k==='chase'?'Gaps   ':'Markers   ')+a.score+' / 9        '+(a.rate>1?'Fast':a.rate<1?'Braking':'Cruising');
                default:return a.flavour||a.title;
                }
            };
            centre(g,a.hint||status(),239,a.hint?gold:pale,450);
            centre(g,controls,257,mint,456);
            centre(g,'Esc   Leave         P   Pause         Q   Assist',280,blue);
        }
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
            if(away)b.r(x-21,y+18,42,4,night).r(x-20,y+19,40*min(1,(a.away[j]-a.t)/2.25),2,mint);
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
                    if(j>0&&j<=9&&j>a.step){
                        const u=token(a,j);
                        b.ell(u+1,y+3,11,6,'#08213966');
                        if(water){
                            b.poly([[u-10,y+3],[u,y-6],[u+10,y+3],[u,y]],mint).line(u-7,y+8,u,y+3,pale).line(u,y+3,u+7,y+8,pale);
                        }else{
                            b.ell(u,y,8,8,'#844329').ell(u,y-1,7,7,gold).ell(u,y-1,4,4,'#ad5d32');flare(b,u,y-2);
                        }
                    }
                    if(j===10)for(let l=0;l<18;l++)for(let v=0;v<2;v++)b.r(x-72+l*8,y-12+v*8,8,8,(l+v)%2?pale:night);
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
            if(k!=='chase'){
                const turn=clamp(a.vx/216,-1,1);
                g.save();g.translate(x,191);if(!Game.set.motion)g.rotate(turn*.15);g.translate(-x,-191);
                b.ell(x+4,199,15,12,'#0e193985');
                if(water)b.ell(x,200,11,8,'#23778c').hl(x-10,203,21,pale);
                else{
                    b.r(x-14,181,27,9,night).r(x-14,195,27,8,night);
                    if(a.rate<1)for(const side of [-1,1])b.ell(x+7*side,205,6,5,'#ff5e518a');
                }
            }
            if(water)b.poly([[x-9,201],[x-8,182],[x,169],[x+8,182],[x+9,201]],pale).r(x-5,181,10,16,night).r(x-2,181,4,8,gold);
            else if(k==='drive')b.r(x-11,176,22,32,night).r(x-9,174,18,31,ember).r(x-8,179,16,8,night).r(x-7,197,14,5,night).r(x-6,182,11,2,blue).r(x-8,174,5,3,gold).r(x+4,174,5,3,gold).hl(x-8,204,4,'#b13134').hl(x+5,204,4,'#b13134');
            else VoyageLife.actor(g,c,c.sheet,x,205,DIR.up,2,t*22);
            if(k!=='chase'){
                if(water)b.line(x-5,186,x-14,193,gold).line(x+5,186,x+14,193,gold).hl(x-6,191,13,'#efa85f');
                else b.hl(x-7,189,14,'#ffbb75').r(x-4,190,8,6,'#963f33').hl(x-3,191,6,pale);
                g.restore();
            }
            if(a.pulse&&!Game.set.motion)for(let i=0;i<8;i++)b.r(x+cos(i*PI/4)*(24-36*a.pulse),191+sin(i*PI/4)*(24-36*a.pulse),2,2,gold);
            b.r(32,63,381,5,night).r(32,63,381*min(1,a.t/9.4),5,mint);
            for(let j=0;j<a.hp;j++)b.ell(424+j*10,65,3,3,gold);
        }else if(k==='dive'||k==='rescue'){
            b.r(16,52,448,179,'#98d2ce');
            for(let j=0;j<6;j++)b.r(16,83+24*j,448,27,['#47bfc3','#2b99ad','#197899','#155783','#154269','#123450'][j]);
            for(let j=0;j<35;j++)b.hl(22+ix(67*j-z*27,433),85+hash2(j,9)*38,15,'#9eddd4');
            for(let j=0;j<18;j++){
                b.ell(16+27*j,228,22,7+floor(12*hash2(74,j)),'#112541');
                if(j%3===0)b.line(j*27,232,j*27-8,192,mint).line(j*27-4,208,j*27+5,199,mint);
            }
            for(let i=0;i<5;i++){
                const x=35+i*105+12*sin(z*.4+i);
                b.poly([[x,82],[x+16,82],[x+83,231],[x+25,231]],'#fff8c913');
            }
            if(k==='rescue'){
                const x=raft(a),y=round(a.y),future=raft(a,a.down?max(0,(178-y)/200):.43);
                b.r(48,59,378,5,night).r(a.x-10,61,20,11,gold).r(a.x-6,64,12,6,'#9f5c43');
                for(let i=0;i<18;i++)b.r(57+i*21,60,8,3,'#af7743');
                if(!a.latched){
                    for(let i=0;i<8;i++)b.r(a.x,96+i*10,1,4,'#ffe6aaa8');
                    diamond(b,future,197,7,abs(a.x-future)<41?mint:gold);
                    b.hl(future-40,196,81,abs(a.x-future)<41?mint:gold);
                }
                b.vl(a.x,68,y-66,night).vl(a.x+1,68,y-66,pale).ell(a.x,y,5,5,gold).ell(a.x,y,2,2,night)
                 .r(x-36,181,72,9,'#ce824f').hl(x-34,181,68,gold).hl(x-36,190,74,'#76cfd0');
                for(let i=-3;i<=3;i++)b.vl(x+i*10,182,7,'#844134');
                const u=a.latched?a.x:x,w=a.latched?y+11:182;
                b.r(u-9,w-16,18,15,ember).ell(u,w-21,7,7,'#c07b51').r(u+7,w-28,3,17,ember).r(u+7,w-30,4,4,pale)
                 .hl(u-8,w-24,16,night).r(u-5,w-13,10,3,gold);
                if(a.latched){
                    b.line(u,y,x,182,'#fff2b9a0').hl(x-48,200,96,night).hl(x-48,199,96,mint);
                    b.r(165,210,150,10,night).r(167,212,min(146,a.tow*146/1.7),6,a.slack>.25?ember:mint);
                }
            }else{
                // Sunken colonnade, air vent and shoals in the middle distance.
                for(let i=0;i<6;i++){
                    const u=47+i*73,w=141+round(hash2(i,76)*60);
                    b.r(u-8,w,16,222-w,'#164971').r(u-12,w-5,24,10,'#296987').hl(u-12,w-6,24,'#5da2a6').vl(u-6,w+6,208-w,'#267390');
                    for(let l=0;l<3;l++)b.hl(u-8,w+17+l*19,15,'#123951');
                }
                for(let i=0;i<5;i++){
                    const u=24+ix(i*104+z*25,430),w=111+hash2(i,33)*28+sin(z+i)*4;
                    b.ell(u,w,5,2,'#64c9bc').poly([[u-3,w],[u-9,w+3],[u-9,w-3]],'#6eb6bd');
                }
                for(let j=0;j<11;j++){
                    const v=ix(z*31+j*7,83),u=306+sin(j+z)*10;
                    b.ell(u,188-v,3,3,'#a5eeed').ell(u,188-v,2,2,'#3a91ab');
                }
                for(let i=0;i<3;i++){const [x,y]=a.items[i];if(!a.selected[i]){b.r(x-12,y,24,12,'#9a6140').r(x-11,y+1,22,4,gold);flare(b,x,y,mint);}}
                b.r(25,62,103,8,night).r(26,63,max(0,a.air),6,a.air>35?mint:ember);
                const x=a.x,y=a.y;
                g.save();g.translate(x,y);if(a.vx<-4)g.scale(-1,1);
                b.ell(-4,0,11,5,night).r(-10,-7,13,4,'#c79862').ell(7,-3,6,6,navy).r(6,-6,7,5,mint).r(10,1,7,2,night);
                for(const j of [-1,1])b.line(-9,0,-19,4*j+sin(z*11)*2,night).r(-23,4*j+sin(z*11)*2-2,7,4,gold);
                for(let j=0;j<4;j++)b.px(10+sin(j*4+z)*4,-ix(z*20+j*7,28),pale);
                g.restore();
                ink(g,nearAir(a)?'REFILL':a.selected.filter(Boolean).length+' / 3',445,60,night,'right');
            }
        }else if(k==='photo'){
            // Compose over the actual location, including the correct workshop.
            const p=c.ch!==3&&c.places&&c.place?.(c.room);
            if(c.ch===3){
                b.r(17,52,446,179,'#4ca5b6').r(17,52,446,57,'#f7c891');
                for(let i=0;i<14;i++)b.r(i*34,81+hash2(i,19)*17,32,32,'#b87964').r(i*34+4,104,9,7,night);
                for(let i=0;i<60;i++)b.hl(20+hash2(i,47)*437,120+hash2(i,39)*105,13,'#79c2be');
                b.poly([[157,164],[266,164],[251,177],[171,177]],'#874637').vl(211,90,74,night).poly([[213,93],[213,156],[257,156]],pale);
            }else if(p){
                g.save();g.translate(0,-22);
                if(c.inset)LanternArt.photo(g,c,p);else VoyageArt.room(g,c,p);
                g.restore();
            }else{
                const site=c.places.reduce((l,r)=>hypot(c.x-l.x,c.y-l.y)<hypot(c.x-r.x,c.y-r.y)?l:r);
                VoyageArt.vista(g,c,0,0,480,300);
                VoyageArt.building(g,c,site,site.x-240,site.y-181);
            }
            const x=round(a.x),y=round(a.y),ok=hypot(x-a.tx,y-a.ty)<24;
            b.r(17,52,446,max(0,y-76),'#03152564').r(17,y+24,446,max(0,207-y),'#03152564')
             .r(17,y-24,x-49,48,'#03152564').r(x+32,y-24,431-x,48,'#03152564');
            diamond(b,a.tx,a.ty,8,ok?mint:gold);
            if(ok)b.hl(x-30,y+24,60*a.focus,mint);
            for(let u of [-1,1])for(let v of [-1,1]){
                const xx=x+u*32,yy=y+v*24;b.line(xx,yy,xx-10*u,yy,pale).line(xx,yy,xx,yy-10*v,pale);
            }
            b.hl(x-4,y,9,pale).vl(x,y-4,9,pale).r(150,210,180,9,night).r(200,212,80,5,gold).r(149+focus(a)*180,207,3,15,pale);
        }else if(k==='storm'){
            b.r(17,52,446,179,'#cb8853');
            for(let i=0;i<7;i++){
                const x=30+i*76,y=76+hash2(i,128)*146;
                b.ell(x,y,61,25,'#b8744d').ell(x+6,y+7,64,25,'#d2955d').hl(x-26,y-14,62,'#e5a964');
            }
            a.items.forEach(([x,y],i)=>{
                b.ell(x,y,29,28,i===a.step?'#f8c87877':'#64413560');
                b.poly([[x-29,y+3],[x-12,y-20],[x+5,y+3]],'#6f3a3e').poly([[x-12,y-20],[x+11,y-17],[x+23,y+3],[x+5,y+3]],'#e8ae68');
                b.ell(x,y,29,16,'#95654e').vl(x,y-36,36,night).r(x,y-36,14,10,i===a.step?gold:i<a.step?mint:pale);});
            for(let j=0;j<55+80*a.wind;j++)b.hl(17+ix(j*337-z*(147+j),448),55+hash2(j,178)*172,10+j%24,'#ffde9385');
            VoyageLife.actor(g,c,c.sheet,a.x,a.y+9,a.vx<0?DIR.left:DIR.right,hypot(a.vx,a.vy)>4?1:0,t*14,Game.keys.sneak);
            b.r(356,196,93,23,night);ink(g,Game.keys.sneak?'BRACED':a.wind>.55?'GUST':'LULL',402,202,Game.keys.sneak?mint:a.wind>.55?ember:gold,'center');
            b.r(27,60,103,8,night).r(28,61,max(0,a.strength),6,a.strength<30?ember:mint);
        }else crossing(g,c,a,b,z);
    }
    return {start,update,view,connected,skills,instructions};
})();
