// Ambient traffic has no handles into the plot, collision map or saved game.
// Each lane is ordered from its leading car back to the edge of the city.
// Cars continue round the quay or leave at the edge, even off screen.
const CairoTraffic=(()=>{
    const A=CairoAtlas,{min,max,abs,round,floor,PI,sin,cos,sqrt}=Math;
    const traffic=new WeakMap(),turn=22*PI;
    const clamp=t=>max(0,min(1,t)),ease=t=>{t=clamp(t);return t*t*(3-2*t);};
    const offset=(x,y)=>floor(x/420)*5+y/576*7;
    const phase=(c,x,y,vertical=false)=>((traffic.get(c)?.clock??0)+offset(x,y)+(vertical?8:0))%16;
    const bulb=(c,x,y,v)=>{const t=phase(c,x,y,v);return t<4.7?2:t<5.5?1:0;};
    const delivery=new Set([22,27,54,58,61,65,73,81,90,94,118,122,125]);
    const pickups=new Set([17,25,49,70,77,86,89,93,113,121,126]);
    const bays=A.blocks.filter(b=>delivery.has(b.i)||pickups.has(b.i)).map(b=>({
        x:b.x+(b.i%3===0?565:275),y:b.y,kind:delivery.has(b.i)?3:0,i:b.i
    }));
    // Intersecting roads share a light and an occupied-box test. The gap
    // between greens lets a late arrival clear the opposite zebra crossing.
    function density(hour){
        return hour<5||hour>=23 ? .36 : hour>=7&&hour<10||hour>=16&&hour<19?1.47:hour<6 ? .58 : 1;
    }
    function build(c){
        const hour=(c.time/60)%24,lanes=[],lights=[],stops=[],rand=rng('roads/'+floor(c.time/30));
        const w={lanes,lights,stops,rand,clock:0,time:c.time,near:null};
        for(const x of A.xs.slice(1,-1))for(const y of A.ys.slice(1,-1)){
            if((x===2760||x===3960)&&!A.bridges.includes(y))continue;
            lights.push({x,y,offset:offset(x,y),busy:[0,0]});
        }
        function road(v,cross,from,to,bank=0){
            const pair=[];
            for(const d of [-1,1]){
                const src=d===1?from:to,axis=cross+(v?-22:22)*d;
                const nodes=lights.filter(j=>(v?j.x:j.y)===cross&&(v?j.y:j.x)>from&&(v?j.y:j.x)<to)
                    .map(j=>({s:((v?j.y:j.x)-src)*d,j})).sort((a,b)=>a.s-b.s);
                const lane={v,d,cross,axis,src,len:to-from,nodes,cars:[],stops:[],feed:d!==-bank,wait:rand()*4,
                    gap:v?72:87,limit:v?128:A.bridges.includes(cross)?139:115};
                if(!v&&d===1)for(const b of bays)if(b.y===cross&&b.x>from&&b.x<to){
                    const stop={...b,s:b.x-src,next:0,actor:null,load:0};
                    lane.stops.push(stop);stops.push(stop);
                }
                lanes.push(lane);pair.push(lane);
                // Seed each block between its two stop lines, never across
                // a junction. An occasional first fare is already at the curb.
                let start=0;
                for(let i=0;i<=nodes.length;i++){
                    const end=nodes[i]?.s??lane.len,len=end-start;
                    const stop=lane.stops.find(z=>z.s>start&&z.s<end);
                    if(stop&&open(stop,hour)&&rand()<.66){
                        const q=car(w,lane,stop.s,stop.kind);
                        q.speed=0;q.park=stop;stop.actor=q;q.dwell=rand()*duration(stop)*.8;
                        lane.cars.push(q);
                    }else{
                        const amount=len/625*density(hour),n=min(3,floor(amount+rand()));
                        for(let k=0;k<n;k++){
                            const f=(k+.32+rand()*.36)/n;
                            lane.cars.push(car(w,lane,start+139+f*(len-278)));
                        }
                    }
                    start=end;
                }
                lane.cars.reverse();
            }
            if(bank)pair[bank>0?1:0].out=pair[bank>0?0:1];
        }
        for(const x of A.xs.slice(1,-1))road(true,x,0,A.height);
        for(const y of A.ys.slice(1,-1)){
            if(A.bridges.includes(y))road(false,y,0,A.width);
            else{
                // Turn in a marked pocket before the one-way river approach.
                road(false,y,0,2760-127,1);
                road(false,y,3960+127,A.width,-1);
            }
        }
        for(const l of lanes)for(const q of l.cars)position(l,q);
        traffic.set(c,w);
        return w;
    }
    function car(w,l,s,kind=floor(w.rand()*5)){
        let node=0;
        while(node<l.nodes.length&&l.nodes[node].s<s)node++;
        return {s,node,kind,cruise:l.limit*(.9+w.rand()*.1),speed:65,brake:false,park:null,dwell:0,boarded:false};
    }
    function open(stop,h){return stop.kind===0||h>=6&&h<20;}
    function duration(stop){return stop.kind===0?4.3:7;}
    function position(l,q){
        const u=l.src+l.d*q.s;
        q.v=l.v;q.dir=l.d;
        if(l.v){q.x=l.axis;q.y=u;}
        else if(l.out&&q.s>=l.len){
            const a=(q.s-l.len)/22;
            q.x=l.src+l.d*(l.len+22*sin(a));q.y=l.cross+22*l.d*cos(a);
            q.v=abs(cos(a))<.64;q.dir=q.v?-l.d:cos(a)>0?l.d:-l.d;
        }else{
            q.x=u;q.y=l.axis+(q.park?10*ease(1-abs(q.s-q.park.s)/100):0);
        }
    }
    function loadBay(w,l,q,hour){
        if(!q.park){
            if(q.kind!==0&&q.kind!==3)return;
            for(const z of l.stops)if(z.kind===q.kind&&!z.actor&&z.next<w.clock&&open(z,hour)&&z.s-q.s>105&&z.s-q.s<160){
                z.actor=q;q.park=z;q.dwell=0;q.boarded=false;break;
            }
        }else if(q.s>q.park.s+103)q.park=null;
    }
    function update(c,dt){
        if(!(dt>0)||c.room||c.show||c.dialog||c.mode||c.film||Game.set.motion===1)return;
        let w=traffic.get(c);
        if(!w||abs(c.time-w.time)>80)w=build(c);
        const hour=(c.time/60)%24,storm=typeof CairoAir==='undefined'?0:CairoAir.sample(c).storm;
        w.time=c.time;w.clock+=dt;
        const cap=1-.29*storm,spacing=1/density(hour),time=w.clock;
        let range=360*360;
        w.near=null;
        for(const l of w.lanes){
            const cars=l.cars,v=l.v,d=l.d,stop=v?126:133,a=v?1:0;
            const player=((v?c.y:c.x)-l.src)*d,side=abs((v?c.x:c.y)-l.axis);
            const checkPlayer=!c.trip&&side<47;
            let leader=null;
            for(const q of cars){
                let room=1e5,target=q.cruise*cap;
                if(leader)room=leader.s-q.s-l.gap;
                else if(l.out){
                    const last=l.out.cars[l.out.cars.length-1];
                    if(last)room=last.s+l.len+turn-q.s-l.gap;
                }
                if(l.out&&q.s>l.len-115)target=min(target,45+max(0,l.len-q.s)*.6);
                if(!v&&d===1&&l.stops.length){
                    loadBay(w,l,q,hour);
                    const z=q.park;
                    if(z&&z.actor===q){
                        const dist=z.s-q.s;
                        if(dist<=.1){
                            q.dwell+=dt;
                            if(q.dwell>=duration(z)){
                                z.actor=null;z.next=time+13;
                                q.boarded=z.kind===0;if(!q.boarded)z.load=(z.load+1)%3;
                            }
                        }
                        if(z.actor===q)room=min(room,max(0,dist));
                    }
                }
                // Walkers have priority. Brake while they're approaching
                // our lane, allow people walking away to clear the road.
                let crossing=false;
                if(checkPlayer){
                    const forward=player-q.s;
                    if(forward>0&&forward<195){
                        const approaching=v?c.dir===(c.x<l.axis?DIR.right:DIR.left):c.dir===(c.y<l.axis?DIR.down:DIR.up);
                        crossing=side<(v?29:26)||!!c.speed&&approaching;
                        if(crossing)room=min(room,forward-(v?50:52));
                    }
                }
                const node=l.nodes[q.node];
                if(node){
                    const dist=node.s-q.s,j=node.j;
                    if(dist<=stop+145){
                        const p=(time+j.offset+a*8)%16;
                        const blocked=j.busy[1-a]>time||crossing&&abs(player-node.s)<113||
                            leader&&leader.s-node.s<stop+l.gap&&leader.speed<40;
                        if(dist>=stop-.01&&(blocked||p>=4.7))room=min(room,dist-stop);
                        if(dist<stop-1&&dist> -85)j.busy[a]=time+.095;
                        if(dist< -85)q.node++;
                    }
                }
                // Brake at a finite rate, with a hard limit for a sudden step off the kerb.
                if(room<105)target=min(target,sqrt(max(0,340*room)));
                const old=q.speed;
                q.speed=max(0,min(old+dt*104,max(old-dt*218,target),max(0,room)/dt));
                q.brake=q.speed<old-.5||q.speed<4;
                q.s+=q.speed*dt;
                position(l,q);
                const delta=(q.x-c.x)**2+(q.y-c.y)**2;
                if(delta<range){w.near=q;range=delta;}
                leader=q;
            }
            const head=cars[0];
            if(head&&head.s>=l.len+(l.out?turn:85)){
                cars.shift();
                if(l.out){head.s-=l.len+turn;head.node=0;l.out.cars.push(head);}
            }
            if(l.feed&&(l.wait-=dt)<=0&&(!cars.length||cars[cars.length-1].s>30)){
                const q=car(w,l,-85);position(l,q);cars.push(q);
                l.wait=(4.8+w.rand()*4.9)*spacing/cap;
            }
        }
    }
    function nearest(c){return traffic.get(c)?.near||null;}
    function each(c,cx,cy,paint){
        if(!c)return;
        const w=traffic.get(c)||build(c),x0=cx-104,x1=cx+Game.VW+104,y0=cy-95,y1=cy+Game.VH+95;
        for(const l of w.lanes){
            if(l.v?(l.cross<x0-30||l.cross>x1+30):(l.cross<y0-30||l.cross>y1+30))continue;
            for(const q of l.cars){
                if(q.x<x0||q.x>x1||q.y<y0||q.y>y1)continue;
                const opacity=c.trip?ease((Math.hypot(q.x-c.trip.x,q.y-c.trip.y)-84)/96):1;
                if(opacity)paint(round(q.x),round(q.y)+(q.v?0:12),q.kind,q.dir,q.v,q,opacity);
            }
        }
    }
    const turns=(c,x,y)=>floor(((traffic.get(c)?.clock??0)+offset(x,y))/16);
    const ink='#292238',iron='#445062',paper='#fff2c9',gold='#f9b94e',teal='#268a95',rust='#b75a3b';
    const sheets=[];
    function figure(g,x,y,k,dir,pose,t,alpha=1){
        if(!alpha)return;
        const C=CLOTH;
        if(!sheets[k])sheets[k]=personSheet([
            {skin:2,head:'hijab',headCol:C.lilac,top:C.lagoon,topKind:'jacket',legs:C.navy,botKind:'skirt'},
            {skin:3,head:'cap',headCol:C.malachite,top:C.ochre,topKind:'vest',legs:C.indigo,face:'glasses'},
            {skin:3,head:'cap',headCol:C.ochre,top:C.nile,topKind:'utility',legs:C.navy,face:'tache'}
        ][k]);
        const frame=floor(t*(pose==='walk'?13:4))%12;
        const img=GizaArt.preview(sheets[k],dir,pose,frame,t%4<.16);
        g.save();g.globalAlpha*=alpha;
        pa(g).ell(x,y,9,3,'#231e3654');g.drawImage(img,round(x)-22,round(y)-36);
        g.restore();
    }
    function box(a,x,y,k){
        const shade=k%2?rust:teal;
        a.r(x-8,y-12,17,13,ink).r(x-7,y-11,15,11,shade).r(x-7,y-10,15,2,'#ffffff65')
            .hl(x-7,y-11,15,paper).hl(x-6,y-3,13,'#491e3050').r(x-2,y-8,6,5,paper).hl(x-1,y-6,4,ink);
    }
    // One strip cut into the kerb for through buses, cabs and shop deliveries.
    // Leave the exterior door, taxi-rank sign and zebra crossings clear.
    function bay(a,z){
        const x=z.x,y=z.y;
        a.r(x-65,y+42,130,13,'#736468').hl(x-65,y+54,130,'#463642');
        for(let i=-65;i<65;i+=13)a.r(x+i,y+49,13,5,i%2?'#dfba84':'#514554').hl(x+i,y+49,13,'#edd4a8');
        for(const u of [-55,55])a.vl(x+u,y+25,20,'#d8b696');
        for(let i=-52;i<52;i+=14)a.hl(x+i,y+22,7,'#c69f7b');
        // Chevron on the far side of the bay. Small checkerboard for a cab.
        if(z.kind===0){
            for(let j=0;j<2;j++)for(let i=0;i<4;i++)a.r(x+37+i*4,y+33+j*4,4,4,(i+j)%2?'#e6c27b':'#423b4b');
        }else{
            for(let i=0;i<3;i++)a.line(x-53+i*5,y+42,x-48+i*5,y+28,'#deb768');
        }
    }
    function cab(g,a,z,w){
        const q=z.actor,t=q?.dwell||0;
        // A passenger walks from the kerb to the rear, swings the door,
        // ducks below the roofline, then appears at the back window.
        const walk=ease((t-.38)/1.6),inSeat=ease((t-2.2)/.55);
        const x=round(z.x+22-33*walk),y=round(z.y+78-29*walk-3*inSeat);
        const waiting=z.next?ease((w.clock-z.next+1.5)/1.5):1;
        const alpha=(1-inSeat)*waiting;
        if(t>0){
            const open=ease((t-1.42)/.51)-ease((t-2.93)/.6);
            if(open>0){
                const u=z.x-16,v=z.y+18;
                a.r(u-1,v,15,19,ink).r(u,v+1,12,8,'#303545').hl(u,v+11,11,'#765240');
                const depth=round(10*open);
                a.poly([[u+11,v+7],[u+14,v+20],[u+1,v+20+depth],[u-2,v+7+depth]],ink);
                a.poly([[u+11,v+9],[u+12,v+19],[u+2,v+18+depth],[u,v+9+depth]],'#f4e7cb')
                    .line(u+1,v+12+depth,u+10,v+12,ink);
            }
            if(inSeat>.55)a.r(z.x-12,z.y+21,5,3,ink).hl(z.x-11,z.y+22,3,'#cc8868');
        }
        if(alpha>0){
            g.save();g.globalAlpha*=alpha;
            const face=q&&t<.38?DIR.left:DIR.up;
            const moving=walk>0&&walk<1||waiting<1;
            const v=y+round(20*(1-waiting));
            figure(g,x,v,z.i%2,face,moving?'walk':'idle',w.clock);
            a.r(x+6,v-10,9,10,ink).r(x+7,v-9,7,8,rust).hl(x+7,v-9,7,gold).hl(x+8,v-11,5,ink);
            if(q&&t<.38){
                const u=x-8,b=v-15,f=round(3*sin(w.clock*9));
                a.line(u,b,u-5,b-4,teal).line(u-5,b-4,u-6+f,b-11,ink).r(u-7+f,b-14,3,4,'#e1a272');
            }
            g.restore();
        }
    }
    function unload(g,a,z,w){
        const q=z.actor,t=q?.dwell||0;
        const approach=q?clamp(1-(z.s-q.s)/110):0;
        const count=z.load+(t>4.72?1:0);
        for(let i=0;i<count;i++)box(a,z.x+21+i%2*16,z.y+74-floor(i/2)*11,i+z.i);
        if(!q)return;
        const door=ease((t-.16)/.58)-ease((t-5.4)/.62);
        if(door>0){
            const x=z.x-26,y=z.y+17;
            a.r(x,y,18,20,ink).r(x+1,y+1,16,16,'#553a37').hl(x,y+19,19,'#d8c6a0');
            if(t<2)box(a,x+8,y+17,z.i+z.load);
            const left=18-round(18*door);
            a.r(x,y,left,18,'#d9d5bf').r(x,y+10,left,4,teal).vl(x+left,y,18,ink);
        }
        const u=ease((t-.45)/1.41),v=ease((t-2.2)/2.34),gone=ease((t-5.03)/1.26);
        const x=z.x+round(7-24*u+32*v+15*gone),y=z.y+round(78-26*u+21*v+19*gone);
        const dir=u<1?DIR.up:t<2.28?DIR.left:gone>0?DIR.down:DIR.right;
        const walking=u>0&&u<1||v>0&&v<1||gone>0;
        const alpha=approach*(1-gone);
        figure(g,x,y,2,dir,walking?'walk':'idle',w.clock,alpha);
        if(t>=2&&t<=4.72){
            const lift=round(5*(ease((t-2)/.2)-ease((t-4.37)/.35)));
            box(a,x+(t<2.17?-7:6),y-lift,z.i+z.load);
            a.r(x+1,y-6-lift,4,3,'#c18254');
        }
    }
    function draw(g,c,cx,cy,vehicle,vertical){
        const w=traffic.get(c)||build(c),a=pa(g);
        const nearby=z=>z.x>cx-83&&z.x<cx+Game.VW+83&&z.y>cy-105&&z.y<cy+Game.VH+30;
        for(const z of w.stops)if(nearby(z))bay(a,z);
        each(c,cx,cy,(x,y,k,d,v,q,opacity)=>{
            const old=g.globalAlpha;g.globalAlpha*=opacity;
            if(typeof Passage!=='undefined')Passage.wheels(g,c,q,x,y,d,v);
            (v?vertical:vehicle)(g,x,y,k,d);
            if(q.brake){
                if(v&&d<0)for(const u of [-11,11])a.r(x+u-3,y+17,6,4,'#ff5c32').hl(x+u-2,y+18,4,'#ffb452');
                else if(!v)a.r(x-30*d-2,y-15,5,5,'#f14428').hl(x-30*d-1,y-14,3,'#ffdb74');
            }
            if(!v&&q.park&&w.clock%.8<.41)a.hl(x-31,y-11,4,'#ffd54a').hl(x+27,y-11,4,'#ffd54a');
            if(!v&&q.boarded)a.r(x-12*d,y-22,5,3,ink).hl(x-11*d,y-21,3,'#ce986b');
            g.globalAlpha=old;
        });
        const hour=(c.time/60)%24;
        for(const z of w.stops)if(nearby(z)&&(open(z,hour)||z.actor)){
            const old=g.globalAlpha;
            if(c.trip)g.globalAlpha*=ease((Math.hypot(z.x-c.trip.x,z.y+32-c.trip.y)-84)/96);
            if(z.kind===0)cab(g,a,z,w);else unload(g,a,z,w);
            g.globalAlpha=old;
        }
    }
    return {phase,bulb,nearest,update,each,turns,draw};
})();
