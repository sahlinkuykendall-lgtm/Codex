// The car outside. Someone has to know where to look before a tail can
// appear. The men know a street or a door, never what happened inside.
const CairoWatch=(()=>{
    const {abs,min,max,hypot,sin,cos,atan2,round,floor,PI}=Math;
    const ink='#101829',amber='#ffd384',mint='#92e5c7',peach='#ff9b80';
    const delta=a=>atan2(sin(a),cos(a));
    const dist=(u,v)=>hypot(u.x-v.x,u.y-v.y);
    function phase(c){
        const f=c.f,h=c.old;
        if(f.ch2_complete||f.stage==='done'||c.room)return null;
        if(f.stage==='cafe'&&f.ch2_rent&&!f.watch_roof&&c.bg==='journalist'&&
            (h.c1_exit==='legal'||h.c1_exit==='deal'))return 'roof';
        if(f.stage==='cafe'&&f.ch2_rent&&!f.watch_roof&&c.bg==='archaeologist'&&
            ((h.c1_exit==='legal'&&h.c1_last==='file')||
            (h.c1_exit==='deal'&&['advance','receipt'].includes(h.c1_last))))return 'roof';
        if(f.stage==='library'&&f.ch2_ibrahim&&!f.watch_gate&&!f.ch2_account)return 'gate';
        return null;
    }
    function restore(c){
        const w=c.watch;
        if(!w)return;
        if(phase(c)!==w.leg||![w.x,w.y,w.angle,w.heat].every(Number.isFinite))c.watch=null;
    }
    function spawn(c){
        const leg=phase(c);
        if(!leg)return;
        const p=c.place(leg);
        // Only on leaving the lodging or passing back through Bab Zuweila.
        if(abs(c.x-p.x)>66||c.y<p.y||c.y>p.y+67)return;
        const side=leg==='roof'?-1:1;
        const x=p.x+side*89,y=p.y+29;
        if(CairoAtlas.solid(x,y))return;
        const w=c.watch={leg,x,y,cx:p.x+side*86,cy:p.y+66,angle:side===1?PI:0,
            lastX:x,lastY:y,heat:0,wait:1.65,still:0,escape:0,spotted:false,cover:false,
            anim:0,walk:false,clock:0,originX:c.x,originY:c.y,visible:false};
        const h=c.old,f=c.f;
        const familiar=h.farouk_plate||h.lena_photos||f.ch2_phones||f.watch_roof;
        const intro=leg==='roof'&&c.bg==='journalist'?(h.c1_exit==='deal'?'The Foundation car that dropped me at Ramses. Someone else is at the wheel.':'The man who followed Amira to the door has folded the paper right through my byline.'):
            leg==='roof'?(h.c1_exit==='deal'?'The car from the hotel. The driver has changed.':'The second car from the Ministry road has pulled over.'):
            (f.watch_roof?'The Mercedes again. This time the man has the sports page.':
            f.ch2_phones?'There’s the green plate from the café. One of the men from the corner table has bought a paper.':'A man leans against a Mercedes by the gate. He turns the page whenever I stop.');
        c.note(leg==='roof'?'An extra edition':'The paper at the gate',intro+(familiar?' The green plate has a chip under the last digit.':'')+
            '\n\nHold V to see where he’s looking and move quietly. Put a corner between you or slip behind a market stall. A taxi can shake him too. If he sees a door, he knows where I went.');
        c.notice=0;
        CairoSound.cue('watch',side*.55);
        c.autosave();
        return w;
    }
    function finish(c,how,door){
        const w=c.watch;if(!w)return;
        const f=c.f,place=door?c.place(door).name:c.here().name;
        f['watch_'+w.leg]=how;
        c.watch=null;
        let line,msg;
        if(how==='seen'){
            f.watch_street=place;
            if(door)f.watch_door=door;
            if(w.leg==='roof'&&hypot(c.x-c.place('roof').x,c.y-c.place('roof').y)<155)f.watch_lodging=true;
            line=door?'He folded the paper and read the name over the door into his phone. '+place+'.':'The man read the nearest street sign into his phone. Someone can place me in '+place+'.';
            msg=door?'He saw the door   •   '+place:'He made a call   •   '+place;
        }else if(how==='plate'){
            f.watch_plate=true;
            line='I caught the chipped green plate and the numbered dispatch card in the same photograph. Car 17. I could ask Lena whose desk that card came from.';
            msg='Car 17   •   Dispatch card photographed';
        }else if(how==='decoy'){
            f.watch_decoy=true;
            line='I asked for directions to the wrong bank. By the time he called back to correct himself, I was gone.';
            msg='He sent the car the other way';
        }else if(how==='cab'){
            line='Joe let the man see the empty back seat of the next cab. We took the first one.';
            msg='Two white Ladas   •   Lost him';
        }else{
            line='A newspaper folded under one arm. By the time he found the corner I was out of sight.';
            msg='Out of sight   •   Lost him';
        }
        c.note(w.leg==='roof'?'An extra edition':'The paper at the gate',line);
        c.toast(msg);
        c.autosave();
    }
    function limits(c,w){
        const air=CairoAir.sample(c);
        const sight=204-78*air.storm-16*(1-air.daylight);
        const reach=c.low?sight*.64:sight;
        const angle=w.heat>.55 ? .98 : .78;
        return {reach,angle};
    }
    function closeToShade(c){
        if(!c.low)return false;
        for(const b of CairoAtlas.blocks){
            if(c.x<b.x-22||c.x>b.x+b.w+22||c.y<b.y-22||c.y>b.y+b.h+22)continue;
            for(const p of CairoBlocks.objects(b)){
                if(!['stall','shade','tree','palm','auto','box','flat','tomb'].includes(p.kind))continue;
                if(abs(p.x-c.x)<p.w/2+10&&abs(p.y-c.y)<28)return true;
            }
        }
        return false;
    }
    const helped=c=>c.f.ch2_safe_lane||c.f.ch2_tray||c.f.watch_help==='tea';
    function landlady(c){
        const f=c.f;
        if(!f.watch_lodging||f.watch_help||f.ch2_complete)return null;
        return ['Ask about the downstairs bell.',()=>{
            c.say('Umm Hassan','“A man came asking how long you’d taken the room for. I told him to try the bell. The wire’s been cut since last winter.” She glances at the phone. “Do you want him kept busy or do you want his number?”',[
                ['Have the tea sellers keep him busy.',()=>{
                    f.watch_help='tea';
                    c.note('The bell downstairs','The tea sellers pass a warning from stall to stall. If a man follows me at the gate, I need less time out of sight to lose him.');
                    c.say('Umm Hassan','“Tea for one. A long wait for the change.” She passes the order on.');
                }],
                ['Ask where to send his bill.',()=>{
                    f.watch_help='desk';
                    c.note('The bell downstairs','He left a dispatch extension for car 17. Ask Lena about it at the villa.');
                    c.say('Umm Hassan','She hands you a slip of paper with a dispatch extension. “You’d be surprised how often that works.”');
                }],['Leave it for now.',()=>{}]
            ]);
        }];
    }
    // The HUD, departure check and pursuit share the same sight test.
    function sees(c,w,d){
        const {reach,angle}=limits(c,w);
        if(d>=reach||d>=43&&abs(delta(w.angle-atan2(c.y-w.y,c.x-w.x)))>=angle)return false;
        if(d>64&&closeToShade(c))return false;
        return CairoRoute.clear(w.x,w.y,c.x,c.y);
    }
    function update(c,dt){
        if(!c.watch){spawn(c);return;}
        const w=c.watch;
        if(phase(c)!==w.leg){c.watch=null;return;}
        w.clock+=dt;
        const d=dist(c,w),close=d<43;
        w.visible=sees(c,w,d);
        w.cover=!w.visible;
        if(!w.started&&hypot(c.x-w.originX,c.y-w.originY)>12)w.started=true;
        if(!w.started)return;
        w.wait=max(0,w.wait-dt);
        if(w.visible){
            w.escape=0;w.lastX=c.x;w.lastY=c.y;
            w.spotted=true;
            if(!w.wait)w.heat=min(1,w.heat+dt*(c.low ? .085 : c.speed===2 ? .29 : .155)*(close?1.7:1));
        }else{
            w.escape+=dt;w.heat=max(0,w.heat-dt*.31);
        }
        if(w.heat>=1)return finish(c,'seen');
        const headStart=helped(c);
        if(w.escape>=(headStart?1.2:1.85)||d>338)return finish(c,'lost');
        // He turns toward the last confirmed sighting, never through walls.
        // He cannot home in on someone who has doubled back around a stall.
        const u=w.lastX-w.x,v=w.lastY-w.y,L=hypot(u,v);
        if(L>1){
            const turn=delta(atan2(v,u)-w.angle);
            w.angle+=max(-dt*2.8,min(dt*2.8,turn));
        }
        w.walk=false;
        if(w.spotted&&w.wait<1.15&&L>(w.visible?74:12)){
            const step=min(L,dt*(w.heat>.42?97:82));
            const x=w.x+step*u/L,y=w.y+step*v/L;
            if(!CairoAtlas.solid(x,y)&&CairoRoute.clear(w.x,w.y,x,y)){
                w.x=x;w.y=y;w.anim+=step/3.7;w.walk=true;
            }
        }
    }
    function door(c,id){
        const w=c.watch;
        if(!w)return;
        const visible=sees(c,w,dist(c,w));
        if(id===w.leg&&w.leg==='roof'&&visible)c.f.watch_lodging=true;
        finish(c,visible?'seen':'lost',id);
    }
    function ride(c,p){
        if(c.watch)finish(c,'cab');
        const f=c.f;
        if(f.watch_joe||!f.watch_street||f.ch2_complete)return;
        f.watch_joe=true;
        c.note('Another fare','Someone tried Joe’s passenger door. “You picked up a fare near '+f.watch_street+'. Where did they go?” Joe smiles. “I took him to a very good bakery. He still owes me the fare.”');
        c.rideMessage=true;
    }
    function arrive(c){
        if(c.rideMessage){c.rideMessage=false;c.toast('Joe   •   “Somebody asked about you.”     J');}
    }
    function retire(c){c.watch=null;}
    function nearby(c){
        const w=c.watch;
        if(!w)return null;
        if(hypot(w.cx-c.x,w.cy-c.y)<50&&c.low)return {kind:'watch',id:'car',label:'Read the dispatch card'};
        if(dist(c,w)<37)return {kind:'watch',id:'man',label:'Ask for directions'};
        return null;
    }
    function use(c,id){
        const w=c.watch;if(!w)return;
        if(id==='car'){
            return c.say('The Mercedes','A strip of green enamel has chipped away. Inside the windscreen, a dispatch card is wedged behind the tax disc. Car 17. The passenger line is blank.',[
                ['Photograph the plate and card.',()=>{
                    finish(c,'plate');
                    c.say('Car 17','The shutter clicks. He takes the paper down. “If you’re collecting numbers, I’m not allowed to give you mine.” He gets in beside the driver.');
                }],['Step back.',()=>{}]
            ]);
        }
        c.say('Sports page','The paper comes down an inch. There’s a phone against his cheek. “Where are you headed?”',[
            ['Ask for the ferry on the other bank.',()=>{
                finish(c,'decoy');
                c.say('Sports page','He points east. “Wrong bank,” you tell him. The phone goes back to his ear. By the time he’s finished correcting himself you’re out of sight.');
            }],['Keep walking.',()=>{}]
        ]);
    }
    function cone(g,c,w,x,y){
        const {reach,angle}=limits(c,w);
        const pts=[];
        for(let i=0;i<=34;i++){
            const theta=w.angle-angle+angle*2*i/34,dx=cos(theta),dy=sin(theta);
            let r=3;
            for(;r<reach;r+=3)if(CairoAtlas.solid(w.x+dx*r,w.y+dy*r))break;
            pts.push([round(x+dx*(r-2)),round(y+dy*(r-2))]);
        }
        // At arm’s length he hears you from behind too. Clip this arc
        // against the same walls as the forward field.
        const split=pts.length;
        for(let i=0;i<=28;i++){
            const theta=w.angle+angle+(2*PI-2*angle)*i/28,dx=cos(theta),dy=sin(theta);
            let r=3;
            for(;r<min(reach,43);r+=3)if(CairoAtlas.solid(w.x+dx*r,w.y+dy*r))break;
            pts.push([round(x+dx*(r-2)),round(y+dy*(r-2))]);
        }
        const a=pa(g),color=w.heat>.68?'#ff7753':'#ffcf81';
        a.poly(pts,color+'2b');
        for(let i=1;i<pts.length;i++){
            const p=pts[i-1],q=pts[i];
            if(hypot(p[0]-q[0],p[1]-q[1])<23)a.line(...p,...q,color+'90');
        }
        for(const [i,j] of [[0,pts.length-1],[split-1,split]])a.line(...pts[i],...pts[j],color+'8a');
    }
    let reader;
    function layers(g,c,cx,cy,layers,actor,cast){
        const w=c.watch;if(!w)return;
        const a=pa(g),x=round(w.x-cx),y=round(w.y-cy),u=round(w.cx-cx),v=round(w.cy-cy);
        if(c.low&&!c.dialog&&!c.show)cone(g,c,w,x,y);
        layers.push([v,()=>{
            CairoStreets.vehicle(g,u,v,4,1);
            a.r(u-33,v-15,7,6,ink).r(u-32,v-14,7,4,'#5de09e').hl(u-31,v-13,4,'#176350')
                .r(u+9,v-24,7,4,'#fff0bf').hl(u+10,v-23,3,'#a7694a').r(u-25,v-11,28,1,'#efc097');
            if(c.low&&!c.dialog){
                a.ell(u+12,v-30,4,4,ink).hl(u+7,v-30,11,amber).vl(u+12,v-35,11,amber).r(u+11,v-31,3,3,'#fffbe5');
            }
        }]);
        layers.push([y,()=>{
            if(!reader)reader=personSheet({skin:2,hairStyle:'side',face:'tache',top:'#805650',topKind:'jacket',legs:'#242a44',head:'cap',headCol:'#253049'});
            const d=abs(cos(w.angle))>.68?(cos(w.angle)>0?DIR.right:DIR.left):sin(w.angle)>0?DIR.down:DIR.up;
            actor(g,c,reader,x,y,d,w.walk?1:0,w.anim,2.5);
            const s=cos(w.angle)>0?1:-1,k=Game.set.motion?0:round(sin(w.clock*2));
            if(!w.walk&&d!==DIR.up){
                const a0=x+s*6,b=y-20+k;
                a.r(a0-10,b-3,21,13,ink).r(a0-9,b-2,19,11,'#fff1c8').vl(a0,b-2,11,'#aa916c');
                a.hl(a0-8,b,7,'#334959').r(a0+2,b,6,4,'#776556');
                for(const j of [2,4,6])a.hl(a0-8,b+j,6,'#987859');
                a.hl(a0+2,b+6,7,'#67514a').r(a0-11,b+3,3,4,'#a35e41').r(a0+9,b+3,3,4,'#da8757');
            }else a.r(x+s*9-2,y-24,4,9,'#f6ddb0').r(x+3*s-2,y-26,4,6,ink).hl(x+3*s-1,y-24,2,'#5ab6ce');
            const col=w.cover?mint:w.heat>.62?peach:amber;
            a.ell(x,y-46,8,7,ink).ell(x,y-46,6,3,col).ell(x,y-46,3,3,ink).px(x+1,y-46,col);
            if(w.cover)a.line(x-5,y-41,x+5,y-51,col);
        }]);
    }
    function hud(g,c){
        const w=c.watch;if(!w)return;
        const a=pa(g),width=Game.VW,mid=width>>1;
        const col=w.cover?mint:w.heat>.62?peach:amber;
        const t=!w.started?'A tail   /   Hold V to see his view':w.cover?'Hidden   /   Stay out of sight':
            w.heat>.62?'He’s calling   /   Break sight':dist(c,w)<43?'Too close   /   Step away':
            c.low?'In sight   /   Hide by a stall':'In sight   /   V   Move quietly';
        const size=min(width-20,max(175,Txt.width(t)+26)),x=mid-(size>>1);
        a.r(x,46,size,22,'#0c152bf2').hl(x,46,size,'#735845').r(x+4,64,size-8,2,'#465267')
            .r(x+4,64,round((size-8)*(w.cover?min(1,w.escape/(helped(c)?1.2:1.85)):w.heat)),2,col);
        GizaArrival.label(g,t,mid,48,col,'center',size-8);
    }
    return {phase,update,restore,door,ride,arrive,retire,nearby,use,layers,hud,landlady};
})();
