// The public roads end well outside the dig fence. Only the horse uses
// the normal free movement controls. The driver's seat never moves the
// player farther than the next clear step on a road.
const GizaTransit = (() => {
    const {sin,cos,round,abs,min,max,PI,hypot}=Math;
    const ink='#211d32', leather='#653a32', gold='#ffbc5a', cream='#fff2cd';
    let camp, stable, grey, routes, ride, cab, start, gait, stride, last;
    const reduce = typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const smooth=t=>(t=min(1,max(0,t)),t*t*(3-2*t));
    let stepIn,stepOut;
    // Boarding follows the already validated footpath. No seat or doorway
    // animation blocks input, extends the stop timer or owns the player.
    function boardStep(r){
        const p=Game.player;
        stepOut=null;
        stepIn={r,x:p.x,y:p.y,t:0};
        ride=r;
    }
    function passengerPoint(){
        if(!ride || !stepIn || Game.set.motion===1 || reduce)return null;
        const b=stepIn,k=smooth(b.t/.36);
        return {x:b.x+(ride.x-b.x)*k,y:b.y+(ride.y-b.y)*k};
    }
    function boarding(r){
        return stepIn && stepIn.r===r && stepIn.t<.43;
    }
    function dismounting(){
        if(!stepOut)return false;
        const p=Game.player;
        if(Game.time-stepOut.t>.29 || p.x!==stepOut.x || p.y!==stepOut.y ||
            Dlg.active || Game.set.motion===1 || reduce){stepOut=null;return false;}
        return true;
    }
    function doorStep(g,r){
        if(reduce||Game.set.motion===1||!boarding(r))return;
        const b=stepIn,t=b.t/.43,entry=smooth((t-.51)/.42);
        const a=pa(g),van=r.id==='shuttle',end=van&&r.vertical;
        const sx=end?-11:-5*r.sign,sy=end?0:-5;
        const x=round(sx+(b.x-r.x-sx)*(1-smooth(t/.76)));
        const y=round(sy+(b.y-r.y-sy)*(1-smooth(t/.76))-entry*7);
        const opening=smooth(t/.28)*(1-smooth((t-.76)/.24));
        if(van){
            const w=round(14*opening);
            a.r(sx-7,-27,14,18,ink).hl(sx-7,-9,14,gold).hl(sx-7,-8,14,'#948984');
            const left=sx-7-w;
            a.r(left-1,-27,15,19,'#104053').r(left,-26,13,17,'#258e92')
                .r(left+1,-25,11,8,'#293950').hl(left+1,-17,11,gold).hl(left+9,-14,3,cream);
        }else{
            a.r(-11,-11,21,3,ink).hl(-10,-11,19,gold).hl(-8,-7,15,cream);
        }
        const dir=t>.52?DIR.up:abs(b.x-r.x)>abs(b.y-r.y)?(b.x>r.x?DIR.left:DIR.right):
                  b.y<r.y?DIR.down:DIR.up;
        if(!entry)a.ell(x,y,7,2,'#100e2055');
        const img=GizaArt.preview(Game.player.sheet,dir,'walk',t*14);
        const crop=round(entry*32);
        g.drawImage(img,0,0,44,40-crop,x-22,y-36+round(entry*20),44,40-crop);
    }
    const mounted = () => !!(camp && Game.map===camp && sflag('on_mare'));
    const speed = v => !mounted() || v < 90 ? v : v > 120 ? 212 : 158;
    const point = (e,x,y) => {e.x=x-e.w/2;e.y=y-e.d;e.sortY=y;};
    function prop(id,label,x,y,w,d,W,H,render) {
        const [c]=mk(W,H);
        const e=World.addEnt(camp,{id,label,w,d,say:label?['System',label]:null,
            spr:{c,ox:(w-W)/2,oy:d-H+3},x:0,y:0});
        point(e,x,y);
        e.custom=(g,cx,cy)=>{
            g.save();g.translate(round(e.x+w/2-cx),round(e.y+d-cy));
            render(g,e);g.restore();
        };
        return e;
    }
    function prepare(m) {
        GizaMotor.clear();
        camp=m;stepIn=stepOut=ride=null;start=null;stride=gait=0;last=null;
        stable=m.ents.find(e=>e.id==='c1a_horses');
        stable.label='Hagg’s stable';stable.say=['Hagg Sayed','The grey mare.'];
        stable.custom=(g,cx,cy)=>{
            g.save();g.translate(stable.x+23-cx,stable.y+31-cy);
            horse(g,DIR.right,false,true);
            if(!sflag('horse_hire')){g.translate(49,-2);horse(g,DIR.right,false,false);}
            g.restore();
        };
        grey=prop('grey_mare','Ride the grey',0,0,34,10,64,52,g=>horse(g,DIR.right,false,false));
        grey.gone=true;
        routes=[
            shuttle(),
            route('cart','Supply truck',cart[0][0],cart[1][0],cart[0][1],332,['Main road','Trench road'])
        ];
        cab=prop('gate_cab',null,1284,1416,34,16,54,52,g=>taxiArt(g,Game.time-(start??Game.time)));
        cab.light={x:0,y:9,r:40,c:'#ffdfa4'};
    }
    function enter(m) {
        if(!camp)return;
        if(m!==camp){
            if(sflag('on_mare'))park();
            stepIn=stepOut=ride=null;return;
        }
        cab.gone=!!sflag('met_rais');
        const pos=sflag('mare_post');
        if(pos&&sflag('horse_hire')&&!sflag('on_mare')){point(grey,pos[0],pos[1]);grey.gone=false;}
        last=[Game.player.x,Game.player.y];
    }
    function taxi(m) {
        if(m!==camp||cab.gone)return;
        if(start==null)start=Game.time;
        const t=max(0,Game.time-start-.45);
        point(cab,1284,1416+min(400,t*t*46,158*t));
        if(t>3.1)cab.gone=true;
    }
    // Real time on the platform. Dialogue, menus and the passenger close-up
    // pause the clock. Boarding either vehicle cancels the remaining stop.
    const stopSeconds=20;
    function route(id,label,a,b,y,v,names){
        const r={id,label,a,b,y,v,names,speed:0,x:id==='cart'?a:b,sign:id==='cart'?1:-1,wait:stopSeconds};
        r.e=prop(id,label,r.x,y,48,14,76,48,g=>vehicle(g,r));
        r.e.light={x:24*r.sign,y:-11,r:49,c:'#ffda87'};
        r.e.route=r;
        for(const x of [a,b]){
            const post=prop(id+'_'+x,label+' stop',x+(x===a?30:-30),y+22,10,6,26,34,g=>sign(g,r));
            post.stop=r;post.end=x;
        }
        return r;
    }
    // Platforms and junctions on the three public roads. No edge crosses a gate.
    const stations=['Workers’ camp','Main gate','Trench A','Ministry Post','South checkpoint','Tomb road'];
    const {east,booth,tomb}=GizaRoad;
    const cart=[[1376,1232],[east(2016),1232]];
    const nodes=[
        [448,1116], [1280,1344], [east(2336),768], [east(2336),1664],
        [booth(1280),1664], [tomb(1568),1984],
        [1280,1116], [1280,1200], [1280,1664],
        [booth(1280),1200], [tomb(1568),1200], [tomb(1568),1664],
        [east(2080),1200], [east(2080),1664], [east(2336),1200]
    ];
    const links=[
        [0,6],[6,7],[7,1],[1,8],                    // main road
        [7,9],[9,10],[10,12],[12,14],[14,2],        // northern haul road
        [8,4],[4,11],[11,13],[13,3],                // southern checkpoint road
        [9,4],[10,11],[11,5],[12,13]                // crossings
    ];
    let bus;
    function shuttle(){
        const r=bus={id:'shuttle',label:'Crew shuttle',x:448,y:1116,sign:1,vertical:0,wait:stopSeconds,
            speed:0,plan:[],destination:0,service:1};
        r.e=prop(r.id,r.label,r.x,r.y,42,14,78,66,g=>vehicle(g,r));
        r.e.light={x:24,y:-10,r:51,c:'#ffdfa9'};
        r.e.route=r;
        stations.forEach((name,i)=>{
            const [x,y]=nodes[i], [dx,dy]=[[0,24],[32,0],[-30,0],[0,24],[32,24],[0,24]][i];
            const post=prop('shuttle_'+i,'Shuttle · '+name,x+dx,y+dy,12,6,42,42,g=>{
                const a=pa(g);
                a.ell(1,0,15,3,'#27172d66').r(-11,-3,21,4,ink).hl(-10,-2,19,'#cf8551');
                sign(g,r);
                a.r(-11,-29,22,4,ink).hl(-10,-29,20,cream).hl(-10,-28,20,'#56d3ca');
                a.r(-5,-33,10,4,ink).r(-4,-32,8,2,'#ffdb77').hl(-3,-32,5,'#fffad0');
                a.r(4,-11,7,8,ink).r(5,-10,5,6,cream).hl(6,-9,3,'#157281').hl(6,-7,3,leather);
            });
            post.stop=r;post.station=i;post.light={x:0,y:-28,r:31,c:'#8efaff'};
        });
        return r;
    }
    // Start at a signed platform OR hail a passing bus between junctions.
    function itinerary(x,y,dest) {
        const dist=nodes.map(()=>Infinity), next=nodes.map(()=>null);
        dist[dest]=0;
        for(let i=0;i<nodes.length;i++){
            for(const [a,b] of links){
                const cost=hypot(nodes[a][0]-nodes[b][0],nodes[a][1]-nodes[b][1]);
                if(dist[a]+cost<dist[b]){dist[b]=dist[a]+cost;next[b]=a;}
                if(dist[b]+cost<dist[a]){dist[a]=dist[b]+cost;next[a]=b;}
            }
        }
        let first=null,distance=Infinity;
        for(const [a,b] of links){
            if((x-nodes[a][0])*(x-nodes[b][0])>0||(y-nodes[a][1])*(y-nodes[b][1])>0)continue;
            for(const k of [a,b]){
                const d=hypot(x-nodes[k][0],y-nodes[k][1])+dist[k];
                if(d<distance){first=k;distance=d;}
            }
        }
        const plan=[];
        for(let k=first;k!=null;k=next[k]){
            const [u,v]=nodes[k];
            if(u===x&&v===y)continue;
            if(plan.length){
                const [a,b]=plan.length===1?[x,y]:plan[plan.length-2], [c,d]=plan[plan.length-1];
                if((a===u&&c===a)||(b===v&&d===b))plan.pop();
            }
            plan.push(nodes[k]);
        }
        return {plan,destination:dest,distance};
    }
    function dispatch(e){
        const r=bus, [x,y]=e.stop?nodes[e.station]:[r.x,r.y];
        if(!path(x,y)){Toast.show('Board from the roadside.');return;}
        const options=stations.map((name,i)=>itinerary(x,y,i)).filter(o=>o.distance>48&&o.plan.length);
        const n=sflag('rides_shuttle')||0;
        const cruise=380*(1-.065*GizaWeather.at(x,y));
        const choices=options.map(o=>stations[o.destination]+'  ·  '+Math.round(o.distance/96)+'s walk   /   '+Math.ceil(o.distance/cruise+o.plan.length*.2+.45)+'s');
        Dlg.open('Crew shuttle',stories[n%stories.length]+'\n\n“Any stop, Doctor. Crew ride free.”',i=>{
            const trip=options[i];if(!trip||!path(x,y))return;
            const board=()=>{
                Object.assign(r,trip,{x,y,speed:0,wait:0,layover:null,remaining:trip.distance});
                point(r.e,x,y);orient(r);
                boardStep(r);Detector.on=false;Game.target=null;Game.player.x=x;Game.player.y=y;Game.player.anim=0;
                sflag('rides_shuttle',n+1);Sfx.ok();

            };
            if(e.stop&&hypot(x-r.x,y-r.y)>64)Game.fadeTo(board);else board();
        },choices.concat('I’ll walk.'));
    }
    function orient(r){
        const [x,y]=r.plan[0];
        r.vertical=Math.sign(y-r.y);
        if(!r.vertical)r.sign=Math.sign(x-r.x);
        r.e.light.x=r.vertical?0:r.sign*24;
        r.e.light.y=r.vertical<0?-36:-10;
    }
    function roll(r,dt,p){
        if(!r.plan.length){
            const cycle=[0,2,3,4,5,1];
            do{Object.assign(r,itinerary(r.x,r.y,cycle[r.service++%cycle.length]));}while(!r.plan.length);
        }
        orient(r);
        const [u,v]=r.plan[0], left=hypot(u-r.x,v-r.y), passenger=ride===r;
        const cruise=(passenger?380:148)*(1-.065*GizaWeather.at(r.x,r.y));
        const takeoff=boarding(r)?22:1250;
        const limit=r.plan.length===1?28:75;
        r.speed=min(cruise,r.speed+dt*takeoff,Math.sqrt(limit*limit+2*1250*left));
        const d=min(left,dt*r.speed);
        const x=d===left?u:r.x+Math.sign(u-r.x)*d, y=d===left?v:r.y+Math.sign(v-r.y)*d;
        if(!passenger && abs(p.x-x)<(r.vertical?18:34) && abs(p.y-y)<(r.vertical?26:12) &&
            (p.x-r.x)*(x-r.x)+(p.y-r.y)*(y-r.y)>0){r.wait=.25;r.speed=0;return;}
        // Only public lanes are driven. Probe even on a long animation frame.
        if(passenger&&!path(x,y)){r.wait=.32;r.speed=0;return;}
        r.x=x;r.y=y;point(r.e,x,y);
        if(passenger){r.remaining=max(0,r.remaining-d);p.x=x;p.y=y;p.dir=r.vertical?(r.vertical>0?DIR.down:DIR.up):(r.sign>0?DIR.right:DIR.left);p.frame=0;}
        if(d===left){
            r.plan.shift();
            if(!r.plan.length){
                r.speed=0;r.wait=stopSeconds;
                GizaMotor.stop(r,passenger);
                if(passenger){leave();Toast.show('Arrived · '+stations[r.destination]);}
            }
        }
    }
    function busEnd(g,r){
        const a=pa(g),front=r.vertical>0;
        a.ell(1,-4,20,6,'#20142878');
        for(const x of [-14,8])a.r(x,-12,6,13,ink).hl(x+1,-2,4,'#544e58');
        a.r(-15,-42,30,36,ink).r(-16,-35,32,26,ink).r(-15,-37,30,26,'#146071')
            .r(-14,-42,28,18,'#ce9568').r(-13,-42,26,15,cream).hl(-11,-42,22,'#fff5d2')
            .r(-11,-40,22,9,ink).r(-10,-39,11,6,'#af5937').r(2,-39,8,6,'#875034')
            .hl(-9,-39,9,gold).vl(-6,-39,8,leather).vl(5,-39,8,leather);
        a.r(-15,-29,30,17,cream).r(-14,-27,28,11,ink).r(-13,-26,26,8,'#386273')
            .r(-15,-16,30,7,'#209194').hl(-15,-15,30,gold).hl(-13,-8,26,'#93a9b3');
        for(const j of [-1,1]){
            const x=j*7;
            a.r(x-2,-24,5,6,'#b77148').r(x-3,-24,6,2,cream).px(x+1,-21,ink)
                .r(j*17-1,-23,3,6,ink).r(j*11-2,-13,4,3,front?'#fff5ab':'#fd4c38');
        }
        if(ride===r&&(!boarding(r)||reduce||Game.set.motion===1))g.drawImage(GizaArt.preview(Game.player.sheet,DIR.down),10,3,24,16,-13,-26,12,9);
        a.vl(0,-26,8,ink).hl(-7,-13,14,ink).hl(-7,-11,14,ink).r(-4,-9,8,3,cream);
        if(!front)a.r(-3,-25,6,13,'#136174').r(-1,-24,2,10,'#388a92');
    }
    function step(dt){
        if(Game.map!==camp)return;
        if(stepIn && ((stepIn.t+=dt)>=.43 || stepIn.r!==ride))stepIn=null;
        const p=Game.player;
        if(mounted()){
            const d=last?hypot(p.x-last[0],p.y-last[1]):0;
            if(d>40||Search.near()){park();return;}
            stride=d>0?1:0;gait+=d*.147;last=[p.x,p.y];
            Detector.on=false;
        }
        for(const r of routes){
            if(r.wait>0){r.wait=max(0,r.wait-dt);continue;}
            r.layover=null;
            if(r===bus){roll(r,dt,p);continue;}
            const left=r.sign>0?r.b-r.x:r.x-r.a;
            const speed=(ride===r?r.v:162)*(1-.12*GizaWeather.at(r.x,r.y));
            r.speed=min(speed,r.speed+(boarding(r)?22:870)*dt,Math.sqrt(28*28+2*870*left));
            const x=r.x+r.sign*min(left,r.speed*dt);
            if(ride!==r&&abs(bus.y-r.y)<28&&abs(bus.x-x)<60){r.wait=.25;continue;}
            // Let a pedestrian in the lane board or finish crossing.
            if(ride!==r && abs(p.y-r.y)<11 && abs(p.x-x)<32 && (p.x-r.x)*r.sign>0){
                r.wait=.25;
                continue;
            }
            if(ride===r&&!path(x,r.y)){r.speed=0;r.wait=.20;continue;}
            r.x=x;point(r.e,x,r.y);
            if(ride===r){r.remaining=abs(r.destination-x);p.x=x;p.y=r.y;p.dir=r.sign>0?DIR.right:DIR.left;p.frame=0;}
            if(x===r.b||x===r.a){
                const aboard=ride===r;
                if(aboard)leave();
                r.sign=x===r.a?1:-1;
                r.e.light.x=24*r.sign;
                r.speed=0;r.wait=stopSeconds;
                GizaMotor.stop(r,aboard);
            }
        }
    }
    // Probe the entire boarding / dismount segment so neither a fence nor
    // a person can be skipped by pressing the action key on the far side.
    function path(x,y){
        const p=Game.player,n=max(1,Math.ceil(hypot(x-p.x,y-p.y)/2));
        if(n>32)return false;
        for(let i=1;i<=n;i++)if(Game.solidAt(p.x+(x-p.x)*i/n,p.y+(y-p.y)*i/n))return false;
        return true;
    }
    function park(){
        const p=Game.player, [x,y]=last||[p.x,p.y];
        sflag('on_mare',false);sflag('mare_post',[x,y]);point(grey,x,y);grey.gone=false;
        stride=0;last=null;
    }
    function leave(){
        const p=Game.player;
        if(mounted())park();
        const from=ride && {x:p.x,y:p.y};
        ride=stepIn=null;Game.target=null;
        for(const [dx,dy] of [[0,16],[0,-16],[21,0],[-21,0]]){
            if(path(p.x+dx,p.y+dy)){p.x+=dx;p.y+=dy;break;}
        }
        if(from)stepOut={from,x:p.x,y:p.y,t:Game.time};
        p.dir=DIR.up;p.frame=0;Sfx.ok();
    }
    function drive(dt,I){
        if(Game.map!==camp)return false;
        if(Search.near()){if(mounted())park();ride=null;return false;}
        if(!ride&&!mounted())return false;
        if(I.ok){leave();return true;}
        if(ride){GizaNight.step(dt,I);Game.target=null;return true;}
        if(I.tool){Toast.show('Dismount first · Space');return true;}
        return false;
    }
    function mount(cost){
        if(cost&&money()<cost)return;
        if(cost)storyPay(-cost,'Hagg’s stable');
        const p=Game.player;
        sflag('horse_hire',true);sflag('on_mare',true);sflag('mare_post',null);
        last=[p.x,p.y];grey.gone=true;Detector.on=false;Game.target=null;
        storyNotice('Shift to gallop · Space to dismount');
        Sfx.ok();
    }
    const stories=[
        '“Saber wrote the darts scores on a payroll slip. For one fine minute, I owed the Ministry a hundred and thirty-two pounds.”',
        '“We keep the front seat for the Rais. He walks. Says that way he hears who’s singing and who isn’t.”',
        '“The little dog used to ride with us. Then someone fed her at the fire, and that was the end of her career.”',
        '“A man came looking for a red stake. Knew the exact shade. Couldn’t tell me which trench he worked.”',
        '“Ask Hamid about the coupling pin. He can hear a bad bearing three tents away, even over the radio.”',
        '“The girl at the finds table made me count every crate twice. The second time there was one more.”'
    ];
    function inspect(e){
        if(Game.map!==camp||!(e===grey||e===stable||e.route||e.stop))return false;
        if(Search.near()){Toast.show('Keep out of the torchlight.');return true;}
        if(e===stable||e===grey){
            const hire=sflag('horse_hire'),free=hire||sflag('mina')==='done'||sflag('race')==='won';
            if(e===grey){mount(0);return true;}
            if(!free&&money()<100){
                Dlg.open('Hagg Sayed','“A hundred pounds for the night, Doctor. If you’re short, the crew shuttle takes everyone for free.”');
                return true;
            }
            const line=hire?'“Mina can fetch her for you. He knows where she goes when she’s hungry.”':
                free?'“You settled Mina’s account. Take the grey tonight. Bring her back with both ears.”':
                '“A hundred for the night. My grey stands where you leave her. Come back here if you lose her in the dark.”';
            Dlg.open('Hagg Sayed',line+'\n\nMove to ride. Shift to gallop. Space to dismount.',
                i=>{if(i===0)mount(free?0:100);},[hire?'Call the grey and ride.':free?'Ride the grey for free.':'Hire the grey for 100 EGP.','Stay on foot.']);
            return true;
        }
        if((e.route||e.stop)===bus){dispatch(e);return true;}
        // A signed platform can call the supply truck from the other end.
        // Hailing a moving vehicle still boards it at its current position.
        const r=e.route||e.stop, x=e.stop?e.end:r.x;
        if(!path(x,r.y)){Toast.show('Board from the roadside.');return true;}
        const sign=e.stop?(x===r.a?1:-1):r.sign;
        const end=sign>0?r.b:r.a,dest=r.names[sign>0?1:0],distance=abs(end-x);
        const seen=sflag('rides_cart')||0, seconds=Math.ceil(distance/r.v+.8);
        const time=Math.round(distance/96)+'s on foot. About '+seconds+'s by truck.';
        Dlg.open('Supply driver',stories[3+seen%3]+'\n\n“Going to '+dest+'. Climb in?”\n'+time,i=>{
            if(i!==0||!path(x,r.y))return;
            const board=()=>{
                Object.assign(r,{x,sign,distance,remaining:distance,destination:end,speed:0,wait:0,layover:null});
                point(r.e,x,r.y);r.e.light.x=24*sign;
                sflag('rides_cart',seen+1);boardStep(r);Detector.on=false;
                Object.assign(Game.player,{x,y:r.y,dir:sign>0?DIR.right:DIR.left,anim:0,frame:0});
                Game.target=null;Sfx.ok();
            };
            if(e.stop&&abs(r.x-x)>64)Game.fadeTo(board);else board();
        },['Ride to '+dest+'. Free.','I’ll walk.']);
        return true;
    }
    function progress(g){
        if(!ride)return;
        const r=ride,truck=r.id==='cart',color=truck?'#ffc273':'#80e0cf';
        const name=truck?r.names[r.sign>0?1:0]:stations[r.destination];
        const ratio=1-min(1,max(0,r.remaining/max(1,r.distance)));
        const a=pa(g),w=min(256,Game.VW-16),x=(Game.VW-w)>>1,y=Game.VH-35;
        a.r(x+2,y,w-4,28,'#10172df5').r(x,y+2,w,24,'#10172df5')
            .hl(x+2,y,w-4,'#697188').hl(x+8,y+20,w-16,'#545667').hl(x+8,y+19,round((w-16)*ratio),color);
        const u=x+8+round((w-16)*ratio);
        a.ell(u,y+20,3,3,color).ell(u,y+20,1,1,ink);
        Txt.draw(g,name,x+8,y+3,{col:color});
        Txt.draw(g,'SPACE   Hop off',x+w-8,y+3,{col:cream,align:'right'});
    }
    function player(g,e,cx,cy){
        if(!e.me)return false;
        if(ride)return true;
        if(dismounting()){
            const {from,x,y,t}=stepOut,k=smooth((Game.time-t)/.29);
            const dx=round(from.x+(x-from.x)*k-cx),dy=round(from.y+(y-from.y)*k-cy);
            const dir=k>.85?DIR.up:y<from.y?DIR.up:x>from.x?DIR.right:x<from.x?DIR.left:DIR.down;
            const img=GizaArt.preview(Game.player.sheet,dir,'walk',k*10);
            pa(g).ell(dx,dy,7,2,'#140d2077');
            g.drawImage(img,dx-22,dy-36-round(4*(1-k)));
            return true;
        }
        if(!mounted())return false;
        g.save();g.translate(round(e.x-cx),round(e.y-cy));
        horse(g,e.person.dir,true,false);
        g.restore();return true;
    }

    // Crop at the belt. The stirrups and seated legs are drawn over the
    // saddle, the head, clothing and equipment come from the actual outfit.
    function rider(g,dir,x,y) {
        const c=GizaArt.preview(Game.player.sheet,dir,'idle',0,Game.time%4.2<.11);
        g.drawImage(c,0,0,44,28,x-22,y-28,44,28);
    }
    function horse(g,dir,up,bay){
        const a=pa(g), side=dir===DIR.right||dir===DIR.left, rear=dir===DIR.up;
        const moving=up&&stride, t=moving?gait:Game.time*2.6,
            bounce=moving?-round(abs(sin(t))*2):0, nod=round(sin(t)), tail=round(sin(t*.62)*2);
        const [hi,coat,low,mane]=bay?['#eeae72','#a85539','#6f3630','#342035']:['#fff0cd','#d2c5b1','#8a8391','#4a4055'];
        const L=up?Game.player.sheet.look:null;
        const boot=L&&L.shoe||leather, pants=L&&L.legs?L.legs[1]:leather;
        g.save();if(dir===DIR.left)g.scale(-1,1);
        a.ell(0,-1,side?19:10,4,'rgba(26,16,44,.38)');
        function leg(x,y,f,far){
            const u=moving?round(cos(f)*(side?6:1)):0,v=moving?round(max(0,sin(f))*4):0;
            const k=x+round(u*.52)+(x>0?1:-1), knee=round((y-15+bounce-v)/2);
            for(let i=-1;i<=1;i++){
                const c=i===1||far?mane:low;
                a.line(x+i,-15+bounce,k+i,knee,c);a.line(k+i,knee,x+u+i,y-v,c);
            }
            a.r(x+u-1,y-v-3,2,2,far?low:hi);a.r(x+u-1,y-v-1,3+(side?1:0),2,ink);
        }
        if(side){
            leg(-8,-2,t,true);leg(10,-2,t+PI,true);leg(-11,0,t+PI,false);leg(9,0,t,false);
            g.translate(0,bounce);
            a.poly([[-11,-23],[-19,-20],[-20+tail,-9],[-24+tail,-4],[-17+tail,-7],[-14,-17],[-10,-19]],mane);
            a.line(-16,-20,-19+tail,-10,low);
            a.ell(-1,-17,14,7,low);a.ell(-1,-19,14,6,coat);
            a.ell(-10,-19,6,6,coat);a.ell(-10,-22,4,2,hi);
            a.poly([[4,-20],[10,-32],[16,-33+nod],[13,-20],[10,-15]],coat);
            a.poly([[4,-24],[7,-29],[11,-34+nod],[16,-34+nod],[11,-29],[10,-23],[8,-25],[6,-22]],mane);
            a.line(10,-30+nod,7,-26,low);a.line(15,-29,13,-21,hi);
            a.r(-8,-24,15,9,ink);a.r(-7,-23,13,7,'#ac3740');a.hl(-7,-18,13,gold);
            for(let i=-6;i<=4;i+=4)a.r(i,-21,2,2,cream);
            a.r(-7,-26,13,3,leather);a.hl(-6,-26,11,gold);
            g.save();g.translate(0,nod);
            a.poly([[12,-31],[12,-38],[16,-34],[18,-37],[18,-32],[24,-26],[23,-23],[19,-23],[14,-27]],low);
            a.poly([[13,-32],[13,-36],[16,-33],[18,-33],[23,-26],[19,-25],[14,-28]],coat);
            a.line(17,-33,21,-28,hi);a.r(20,-26,5,3,mane);a.px(23,-26,ink);
            a.r(16,-31,2,2,ink);a.px(16,-31,cream);
            a.line(14,-32,19,-24,leather);a.line(19,-26,22,-28,leather);a.r(18,-26,2,2,gold);
            a.line(18,-25,10,-22,leather);a.line(10,-22,3,-27,leather);g.restore();
            if(up){
                rider(g,DIR.right,-1,-23);
                a.line(-4,-23,2,-20,pants);a.r(-2,-24,6,5,pants);a.r(1,-20,3,5,boot);a.r(1,-16,5,2,boot);a.hl(1,-14,5,gold);
            }
        }else{
            for(const j of [-1,1]){leg(j*4,-5,t+(j>0?PI:0),true);leg(j*6,0,t+(j>0?0:PI),false);}
            g.translate(0,bounce);
            a.ell(0,-18,10,10,low);a.ell(0,-20,10,9,coat);a.ell(-4,-20,4,5,hi);
            a.r(-10,-25,21,6,'#ae3640');a.hl(-10,-20,21,gold);
            if(rear){a.r(-4,-35,9,10,mane);a.r(-5,-37,2,5,coat);a.r(4,-37,2,5,coat);}
            if(up){
                for(const j of [-1,1]){a.r(j*9-1,-24,3,7,pants);a.r(j*9-1,-17,3,4,boot);a.hl(j*9-1,-13,3,gold);}
                rider(g,dir,0,-22);
            }
            if(rear){
                a.ell(0,-15,8,5,coat);a.ell(-4,-16,3,3,hi);
                a.poly([[-3,-17],[3,-17],[3+tail,-6],[tail,-2],[-2+tail,-5]],mane);
                a.line(-1,-14,tail,-6,low);
            }else{
                a.ell(0,-17,7,8,low);g.translate(0,nod+3);
                a.r(-5,-33,2,6,mane);a.r(4,-33,2,6,mane);
                a.ell(0,-24,6,6,coat);a.r(-3,-25,7,8,coat);a.r(-1,-26,2,8,hi);
                a.ell(0,-29,4,2,mane);a.line(-2,-29,0,-26,mane);
                for(const j of [-1,1]){a.r(j*4-1,-24,2,2,ink);a.line(j*5,-27,j*3,-18,leather);}
                a.r(-3,-18,7,4,mane);a.hl(-3,-19,7,gold);a.px(-2,-17,ink);a.px(2,-17,ink);
            }
        }
        g.restore();
    }
    function sign(g,r){
        const a=pa(g),c=r.id==='cart'?'#ac5030':'#207788';
        a.ell(0,0,8,2,'#291d3e66');a.r(-2,-23,4,23,ink);a.vl(-1,-23,22,gold);
        a.r(-10,-26,20,14,ink);a.r(-9,-25,18,12,cream);a.r(-8,-24,16,10,c);
        a.r(-6,-20,12,3,cream);a.r(2,-22,3,2,cream);
        if(r.id!=='cart')a.r(-6,-22,8,2,cream);
        a.r(-4,-17,2,2,gold);a.r(3,-17,2,2,gold);
    }
    function vehicle(g,r){
        g.save();paintVehicle(g,r);g.restore();
        GizaMotor.street(g,r);
        doorStep(g,r);
    }
    function draw(g,m,cx,cy){
        if(m===camp)for(const r of routes)GizaMotor.caption(g,r,cx,cy);
    }
    function paintVehicle(g,r){
        const a=pa(g),bus=r.id==='shuttle',paint=bus?'#258e92':'#c16432',trim=bus?'#125365':'#763932';
        if(bus&&r.vertical){busEnd(g,r);return;}
        if(r.sign<0)g.scale(-1,1);
        a.ell(0,-2,31,5,'rgba(26,13,32,.46)');
        for(const x of [-19,18]){
            a.ell(x,-5,6,6,ink);a.ell(x,-5,3,3,'#7f7b79');a.ell(x,-5,2,2,'#424152');
            a.px(x+round(cos(r.x/5)*2),-5+round(sin(r.x/5)*2),cream);
        }
        g.translate(0,r.wait>0||reduce||Game.set.motion===1||r.speed<120?0:round(sin(r.x*.057)*.56));
        a.r(-28,-13,57,5,ink);a.r(-29,-18,58,7,paint);a.r(-29,-12,58,2,trim);a.hl(-29,-18,58,gold);
        a.poly([[5,-18],[5,-28],[18,-28],[24,-19],[29,-18],[29,-12],[5,-12]],paint);
        a.poly([[8,-26],[17,-26],[21,-20],[8,-20]],ink);
        a.r(8,-26,9,6,'#346076');a.line(18,-26,21,-21,'#81c2c1');
        a.r(11,-24,4,4,'#ae704d');a.r(10,-25,5,2,cream);a.r(14,-23,2,1,ink);
        a.r(4,-29,14,2,cream);a.vl(6,-26,14,trim);a.hl(8,-17,3,cream);
        if(bus){
            a.r(-28,-28,34,12,cream);a.r(-28,-29,33,2,'#dba47e');
            for(const x of [-26,-16,-6]){
                a.r(x,-26,9,8,ink);a.r(x,-25,8,5,'#386273');
                a.r(x+3,-24,4,5,'#a8684d');a.r(x+2,-25,5,2,'#ded2ba');a.px(x+6,-22,ink);
            }
            a.r(-29,-32,48,4,cream);a.hl(-28,-32,46,gold);
            a.r(-24,-34,31,2,ink);a.r(-20,-37,12,4,leather);a.r(-5,-36,9,3,'#995940');
            a.hl(-19,-37,10,gold);a.hl(-4,-36,7,gold);
        }else{
            a.r(-28,-23,15,9,leather);a.r(-27,-22,12,7,'#d29151');a.line(-27,-16,-16,-22,cream);
            a.r(-13,-20,12,6,'#56503e');a.r(-12,-24,10,5,'#928151');a.hl(-12,-24,10,cream);
            a.r(-29,-17,34,5,'#885232');a.hl(-29,-17,34,'#efae68');
            for(let x=-28;x<5;x+=9)a.r(x,-18,2,6,ink);
        }
        if(ride===r&&(!boarding(r)||reduce||Game.set.motion===1)){
            if(bus){
                // The passenger is visible through a sliding window.
                a.r(-15,-27,20,10,ink);
                const c=GizaArt.preview(Game.player.sheet,DIR.right);
                g.drawImage(c,9,2,26,20,-13,-27,15,11);
                a.hl(-15,-17,20,cream);
            }else rider(g,DIR.right,-3,-14);
            a.r(-13,-16,17,4,paint);a.hl(-13,-16,17,gold);
        }
        a.hl(-29,-12,57,cream);a.r(-29,-16,3,3,'#fc5034');a.r(26,-17,4,3,'#fff7ae');a.r(24,-10,7,2,'#99918b');
        if(!r.wait&&r.speed>30&&!reduce&&Game.set.motion!==1){for(let i=0;i<5;i++)a.r(-28-i*2,-4-round(sin(i+r.x/9)*2),2,2,'#ffcd7f66');}
    }
    function taxiArt(g,t){
        const a=pa(g);
        a.ell(0,-3,20,5,'#281e3280');
        for(const j of [-1,1]){
            a.r(j*12-2,-11,5,10,ink);
            a.poly([[j*10,-6],[j*14,-6],[j*29,22],[j*6,21]],'#ffd87932');
        }
        a.r(-16,-27,33,21,ink);a.r(-14,-37,29,23,'#eee1c2');
        a.r(-11,-36,23,5,'#9e846a');a.r(-13,-27,27,10,'#213344');a.r(-12,-26,25,7,'#3c6b82');
        a.line(-10,-21,-5,-26,'#86b2b8');a.r(5,-24,4,5,'#a27860');a.r(5,-24,4,2,ink);
        a.r(-6,-33,13,5,'#eb902b');a.r(-5,-32,11,3,'#ffe898');
        for(let x=-4;x<=4;x+=2)a.px(x,-31,ink);
        a.r(-15,-17,31,9,'#ddd0b6');a.r(-15,-12,31,5,'#403444');
        a.r(-7,-12,15,4,ink);a.hl(-6,-11,13,'#7d7783');a.r(-16,-6,33,2,'#aca18c');
        for(const j of [-1,1]){
            a.r(j*11-2,-12,5,3,'#fff7ab');a.r(j*16-1,-22,3,3,ink);
            if(t>.45)for(let k=0;k<6;k++)a.r(j*(13+k)-1,-33-k*2+round(sin(k+t*7)*2),3,2,'#ffcd7c55');
        }
    }
    return {prepare,passengerPoint,dismounting,enter,step,draw,drive,progress,inspect,taxi,player,mounted,speed,riding:()=>!!ride,network:{nodes,links,stations,cart}};
})();
