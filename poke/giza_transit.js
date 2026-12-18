// The two public roads end well outside the dig fence. Only the horse uses
// the normal free movement controls. The driver's seat never moves the
// player farther than the next clear step on a road.
const GizaTransit = (() => {
    const {sin,cos,round,abs,min,max,PI,hypot}=Math;
    const ink='#211d32', leather='#653a32', gold='#ffbc5a', cream='#fff2cd';
    let camp, stable, grey, routes, ride, cab, start, gait, stride, last;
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
        camp=m;ride=null;start=null;stride=gait=0;last=null;
        stable=m.ents.find(e=>e.id==='c1a_horses');
        stable.label='Hagg’s stable';stable.say=['Hagg Sayed','The grey mare.'];
        stable.custom=(g,cx,cy)=>{
            g.save();g.translate(983-cx,1471-cy);
            horse(g,DIR.right,false,true);
            if(!sflag('horse_hire')){g.translate(49,-2);horse(g,DIR.right,false,false);}
            g.restore();
        };
        grey=prop('grey_mare','Ride the grey',0,0,34,10,64,52,g=>horse(g,DIR.right,false,false));
        grey.gone=true;
        routes=[
            route('shuttle','Crew shuttle',462,1256,1104,162,['Workers’ camp','Main road']),
            route('cart','Supply cart',1310,2034,1218,135,['Main road','Trench road'])
        ];
        cab=prop('gate_cab',null,1284,1416,34,16,54,52,g=>taxiArt(g,Game.time-(start??Game.time)));
        cab.light={x:0,y:9,r:40,c:'#ffdfa4'};
    }
    function enter(m) {
        if(!camp)return;
        if(m!==camp){
            if(sflag('on_mare'))park();
            ride=null;return;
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
    function route(id,label,a,b,y,v,names){
        const r={id,label,a,b,y,v,names,x:id==='cart'?a:b,sign:id==='cart'?1:-1,wait:3.4};
        r.e=prop(id,label,r.x,y,48,14,76,48,g=>vehicle(g,r));
        r.e.light={x:24*r.sign,y:-11,r:49,c:'#ffda87'};
        r.e.route=r;
        for(const x of [a,b]){
            const post=prop(id+'_'+x,label+' stop',x+(id==='cart'?32:-32),y+22,10,6,26,34,g=>sign(g,r));
            post.stop=r;post.end=x;
        }
        return r;
    }
    function step(dt){
        if(Game.map!==camp)return;
        const p=Game.player;
        if(mounted()){
            const d=last?hypot(p.x-last[0],p.y-last[1]):0;
            if(d>40||Search.on()){park();return;}
            stride=d>0?1:0;gait+=d*.147;last=[p.x,p.y];
            Detector.on=false;
        }
        for(const r of routes){
            if(r.wait>0){r.wait=max(0,r.wait-dt);continue;}
            const x=min(r.b,max(r.a,r.x+r.sign*r.v*dt));
            // Let a pedestrian in the lane board or finish crossing.
            if(ride!==r && abs(p.y-r.y)<11 && abs(p.x-x)<32 && (p.x-r.x)*r.sign>0){
                r.wait=.25;
                continue;
            }
            if(ride===r&&!path(x,r.y)){leave();continue;}
            r.x=x;point(r.e,x,r.y);
            if(ride===r){p.x=x;p.y=r.y;p.dir=r.sign>0?DIR.right:DIR.left;p.frame=0;}
            if(x===r.b||x===r.a){
                if(ride===r)leave();
                r.sign=x===r.a?1:-1;
                r.e.light.x=24*r.sign;
                r.wait=r.request===x?6:3.7;
                if(r.request===x)r.request=null;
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
        ride=null;Game.target=null;
        for(const [dx,dy] of [[0,16],[0,-16],[21,0],[-21,0]]){
            if(path(p.x+dx,p.y+dy)){p.x+=dx;p.y+=dy;break;}
        }
        p.dir=DIR.up;p.frame=0;Sfx.ok();
    }
    function drive(dt,I){
        if(Game.map!==camp)return false;
        if(Search.on()){if(mounted())park();ride=null;return false;}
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
        if(Search.on()){Toast.show('Keep out of the torchlight.');return true;}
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
        const r=e.route||e.stop, dest=r.names[r.sign>0?1:0];
        if(e.stop&&(abs(r.x-e.end)>26||!r.wait)){
            r.request=e.end;
            Toast.show(r.label+' · flagged for next stop');return true;
        }
        if(!path(r.x,r.y)){Toast.show('Board from the road.');return true;}
        const seen=sflag('rides_'+r.id)||0, cart=r.id==='cart';
        Dlg.open(cart?'Supply driver':'Shuttle driver',stories[(cart?3:0)+seen%3]+'\n\n“Going to '+dest+'. Climb in?”',i=>{
            if(i!==0||!path(r.x,r.y))return;
            sflag('rides_'+r.id,seen+1);ride=r;r.wait=0;Detector.on=false;
            Game.player.x=r.x;Game.player.y=r.y;Game.target=null;
            Toast.show('Space to hop off · '+dest);Sfx.ok();
        },['Ride to '+dest+'. Free.','I’ll walk.']);
        return true;
    }
    function player(g,e,cx,cy){
        if(!e.me)return false;
        if(ride)return true;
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
        const a=pa(g),bus=r.id==='shuttle',paint=bus?'#258e92':'#c16432',trim=bus?'#125365':'#763932';
        if(r.sign<0)g.scale(-1,1);
        a.ell(0,-2,31,5,'rgba(26,13,32,.46)');
        for(const x of [-19,18]){
            a.ell(x,-5,6,6,ink);a.ell(x,-5,3,3,'#7f7b79');a.ell(x,-5,2,2,'#424152');
            a.px(x+round(cos(r.x/5)*2),-5+round(sin(r.x/5)*2),cream);
        }
        g.translate(0,r.wait>0?0:round(sin(r.x*.2)*.55));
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
        if(ride===r){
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
        if(!r.wait){for(let i=0;i<5;i++)a.r(-28-i*2,-4-round(sin(i+r.x/9)*2),2,2,'#ffcd7f66');}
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
    return {prepare,enter,step,drive,inspect,taxi,player,mounted,speed,riding:()=>!!ride};
})();
