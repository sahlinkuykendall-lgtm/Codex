// Giza night shift. Clock, awareness and one-time tips advance only in free play.
const GizaNight = (() => {
    const {sin,cos,hypot,atan2,PI,round,min,max,abs}=Math;
    const systems=[GizaTransit,GizaWild,GizaWeather,GizaObjects,GizaDepths,GizaSocial,GizaMarket];
    let camp, lights, elapsed, message, stone, near, exposed, hidden;
    const quiet=()=>!!Game.keys.sneak&&!GizaTransit.mounted()&&!GizaTransit.riding()&&!Dlg.active&&!Detector.dig;
    function speed(run){
        const sneaking=quiet();
        const base=sneaking?min(62,moveSpeed(0)):GizaTransit.speed(moveSpeed(run));
        return GizaWeather.travel(base,GizaTransit.mounted(),sneaking);
    }
    const offline=m=>GizaBluff.cut(m.key) || !!(sflag('night_blackout')||sflag('night_test')>0) && (m.outdoor||['INT_FOREMAN','INT_TRAILER','INT_MESS','INT_DIGSHED','INT_MINPOST','INT_FREIGHT'].includes(m.key));
    function hint(text,seconds=4) {
        message={text,remaining:seconds};
    }
    function tip(id,text,seconds) {
        if ((Game.map.outdoor && Game.hintT<14)||message||Game.set.notices===0||sflag('hint_'+id)) return;
        sflag('hint_'+id,true);hint(text,seconds);
    }
    function prepare(m) {
        camp=m;
        message=stone=near=exposed=hidden=null;
        elapsed=0; lights=[];
        for(const sys of systems) sys.prepare?.(m);
        setup(m);
        GizaBluff.prepare(m);
    }
    function enter(m) {
        for(const sys of systems) sys.enter?.(m);
        near=exposed=hidden=null;
        // Only geometry and a stable id go in the save. Rebind the target after loading.
        const saved=sflag('night_stone');
        stone=saved && saved.left>0 && m===camp ? {...saved,
            target:sites.find(l=>l.guard?.id===saved.id)||m.people.find(e=>e.id===saved.id)}:null;
        GizaBluff.reset();
        arrive(m);
    }
    function step(dt,I) {
        for (const sys of systems) {
            const consumed=sys.step?.(dt);
            if (sys===GizaDepths && consumed) return true;
            if (Dlg.active || Game.fade || Mini.cur) return true;
        }
        if(message&&(message.remaining-=dt)<=0)message=null;
        update(dt,I);
        return Dlg.active;
    }
    function draw(g,m,cx,cy) {
        paint(g,m,cx,cy);
        for(const sys of systems) sys.draw?.(g,m,cx,cy);
    }
    // A lookout has a specific posting. The boundary painted on the
    // ground, the visible torch, and the alert all use the same rectangle.
    const inside=(l,p)=>!l.zone||(p.x>=l.zone[0]&&p.x<l.zone[2]&&p.y>=l.zone[1]&&p.y<l.zone[3]);
    function boundary(m,l){
        const [x,y,right,bottom]=l.zone, w=right-x,h=bottom-y,[c,g]=mk(w+8,h+11),a=pa(g);
        for(let i=5;i<w-6;i+=14)for(const v of [4,h+3]){
            a.hl(i,v+1,8,'#49263396').hl(i,v,8,'#ffe293db').hl(i,v,4,'#d45132');
        }
        for(let i=5;i<h-5;i+=12)for(const u of [4,w+3]){
            a.vl(u+1,i,7,'#49263391').vl(u,i,7,'#ffe293db').vl(u,i,4,'#d45132');
        }
        World.addEnt(m,{x,y,w,d:h,spr:{c,ox:-4,oy:-4,flat:true}});
        // Small striped survey posts are non-solid, so they never block an escape.
        for(const [u,v] of [[x,y],[x,bottom],[right,y],[right,bottom]]){
            const [c,g]=mk(15,24),a=pa(g);
            a.ell(8,21,7,2,'#35213771').r(4,17,7,5,dk).r(5,3,5,17,dk).r(6,4,3,14,'#da512d')
             .r(6,8,3,3,paper).r(6,14,3,2,paper).r(4,2,7,5,dk).r(5,3,5,2,'#ffbc46').px(5,3,paper);
            World.addEnt(m,{x:u,y:v,w:0,d:0,spr:{c,ox:-7,oy:-21}});
        }
        const title='STAFF ONLY',n=Txt.width(title)+20,[sign,ctx]=mk(n,24),z=pa(ctx);
        z.r(5,13,3,11,dk).r(n-8,13,3,11,dk).r(0,0,n,16,dk).hl(1,1,n-2,'#ffa859').hl(1,14,n-2,'#c15237')
            .poly([[3,11],[8,3],[13,11]],brass).vl(8,6,3,dk).px(8,10,dk);
        Txt.draw(ctx,title,15,2,{col:paper});
        World.addEnt(m,{x:x+16,y:bottom+1,w:n,d:0,spr:{c:sign,ox:0,oy:-23}});
    }
    let runner,van,mechanic,blackoutTime,sites;
    const dk='#142036',brass='#f0a352',paper='#fff0c4',glass='#83ebd2';
    function actor(m,id,x,y,label,look,script) {
        const uniform=['#38576c','#244054','#13253a'];
        const lookByRole={
            patrol:{skin:2+sites.length%4,top:uniform,topKind:'jacket',legs:CLOTH.black,
                head:'cap',headCol:uniform,shoe:dk,wide:sites.length===1},
            mechanic:{skin:3,top:['#c57d3c','#974022','#5c2924'],topKind:'jacket',legs:uniform,
                head:'cap',headCol:CLOTH.olive,face:'beard',shoe:dk},
            conductor:{skin:4,top:uniform,topKind:'jacket',legs:CLOTH.grey,head:'cap',
                headCol:['#65bbb9','#357177','#124857'],shoe:dk,slim:true}
        };
        LOOKS[id]=lookByRole[look];CAST[id]=id;
        const e=World.addEnt(m,{id,label,x,y,w:0,d:0,ghost:true,sortY:y,script,
            person:{sheet:personSheet(LOOKS[id]),dir:DIR.down,frame:0}});
        m.people.push(e);return e;
    }
    function watch(m,x,y,angle,arc,r,rate,options={}) {
        const l={x,y,angle,arc,r,rate,phase:sites.length*2.13,face:angle,...options};
        if(l.path){
            const index=sites.length;
            l.guard=actor(m,'watch_'+index,x,y,l.name+' guard','patrol','night_watch');
            l.start=clockAt(23,45)+index*5;
            l.first=l.guard.person.sheet;
            const id='night_relief_'+index;
            LOOKS[id]={...LOOKS[l.guard.id],headCol:CLOTH.ochre,skin:5-index,face:'tache'};
            CAST[id]=id;
            l.second=personSheet(LOOKS[id]);
            l.partner=World.addEnt(m,{id,x,y,w:0,d:0,ghost:true,gone:true,
                person:{sheet:l.second,dir:DIR.up,frame:0}});
        }
        if(m===camp){sites.push(l);boundary(m,l);}
        return l;
    }
    function setup(m){
        sites=[];
        watch(m,GizaRoad.east(2608),1518,PI,.91,177,.85,{path:46,notice:1.02,name:'Motor pool',zone:[GizaRoad.east(2416),1460,GizaRoad.east(2640),1612]});
        watch(m,1848,448,0,1.08,163,.81,{path:56,notice:1.13,name:'Film store',zone:[1828,336,2006,548]});
        watch(m,GizaRoad.east(2569),457,-.22,1.06,190,.78,{path:36,notice:1.28,name:'Dispatch',zone:[GizaRoad.east(2538),402,GizaRoad.east(2754),506]});
        watch(m,1465,508,-.18,1.02,128,.92,{wired:true,name:'Signals',zone:[1440,455,1608,554]});
        mechanic=actor(m,'night_tech',GizaRoad.east(2030),908,'Mounir · mechanic','mechanic','night_tech');
        runner=actor(m,'night_lamp',1196,1256,'Blue lantern','conductor','night_lamp');
        runner.light={x:-7,y:-10,c:'#40faff',r:56};
        const [c,g]=mk(92,54),a=pa(g);
        a.ell(47,48,44,5,'#110f254f');
        for(const x of [18,71])a.ell(x,43,9,9,dk).ell(x,43,5,5,'#596076').ell(x,43,3,3,'#222737').px(x,41,paper);
        a.r(5,26,82,16,dk).r(20,9,66,29,dk).r(30,5,54,8,dk)
            .poly([[12,26],[25,8],[42,8],[42,26]],dk).r(6,26,79,10,'#273346')
            .r(29,6,53,3,'#7a8a99').r(25,9,60,3,'#434c64')
            .poly([[15,25],[26,12],[35,12],[35,25]],'#203446').poly([[15,25],[26,12],[29,12],[22,25]],'#80acbc')
            .r(38,13,19,11,'#192332').r(60,13,22,11,'#17212e').hl(40,14,13,'#45818c')
            .r(42,15,3,7,'#31485a').hl(6,28,80,'#596983').hl(7,33,75,'#846143').hl(46,31,5,paper)
            .r(4,29,6,4,paper).r(84,29,4,5,'#e25042').r(3,38,8,3,'#768094').r(81,39,9,3,'#636b80');
        van=World.addEnt(m,{id:'night_van',x:GizaRoad.east(2300),y:1426,w:84,d:15,label:'Unmarked van',script:'night_van',
            spr:{c,ox:-4,oy:-35},sortY:1441,light:{x:-41,y:-18,c:'#ffe6ae',r:48}});
        function bind(id,script) {m.ents.find(e=>e.id===id).script=script;}
        bind('generator','night_tech');bind('fl_fuel_drums','night_drum');
        bind('d_min1','night_polaroid');bind('d_truck1','night_truck');
        const box=(id,x,y,label,script)=>{
            const st=stage(24,10,21), A=st.A, l=st.x, h=st.y-8;
            A.r(l,h,24,18,dk).r(l+1,h+1,22,7,'#bd9052').r(l+1,h+9,22,8,'#82472d')
                .hl(l+1,h+1,21,paper).hl(l+1,h+10,22,brass).r(l+4,h,2,17,dk).r(l+18,h,2,17,dk)
                .r(l+10,h+8,4,5,brass).r(l+11,h+9,2,2,dk).r(l+8,h+2,7,5,'#fff3cc').hl(l+9,h+4,4,dk);
            if(id==='night_receiver'){
                A.r(l,h,24,18,dk).r(l+1,h+1,22,15,'#365159').r(l+2,h+2,20,7,dk)
                    .r(l+3,h+3,10,4,glass).vl(l+8,h+3,4,dk).r(l+15,h+3,6,4,'#ca7947')
                    .vl(l+3,h-12,2,dk).vl(l+3,h-12,1,paper).r(l+2,h-12,4,2,'#ee4e32');
                for(let i=0;i<5;i++)A.r(l+3+i*4,h+11,2,3,paper);
            }else if(id==='night_lunch'){
                A.r(l,h,24,18,dk).r(l+1,h+1,22,15,'#225c7b').r(l+1,h+1,22,8,'#51a6a3')
                 .r(l+7,h-3,10,4,dk).hl(l+9,h-2,6,paper).hl(l+2,h+2,20,glass).hl(l+1,h+9,22,paper)
                 .r(l+10,h+8,4,6,brass).hl(l+11,h+10,2,dk);
            }else if(id==='night_roll'){
                for(const i of [4,11,18])A.ell(l+i,h+3,4,4,dk).ell(l+i,h+3,3,2,'#bdc4c4').px(l+i,h+3,dk);
                A.r(l+1,h+9,22,7,'#b34e31').hl(l+1,h+9,22,paper).r(l+6,h+10,10,4,paper).hl(l+7,h+12,6,dk);
            }
            World.addEnt(m,{id,label,script,x,y,w:24,d:10,spr:fit(st),sortY:y+10});
        };
        box('night_roll',1972,432,'Film carrier','night_roll');
        box('night_receiver',1536,493,'Field receiver','night_receiver');
        box('night_lunch',697,538,'Lunch tin','night_lunch');
        box('night_tag',GizaRoad.east(2682),453,'Dispatch case','night_tag');
    }
    function arrive(m) {
        elapsed=+sflag('night_elapsed')||0;
        blackoutTime=+sflag('night_left')||0;
        m.searchFiles=false;
        if(m===camp) lights=sites;
        else if(m.key==='INT_FOREMAN') {
            lights=[watch(m,18,110,.47,1.09,208,.95,{wired:true}),watch(m,424,135,2.94,1.13,165,1.18,{wired:true})];
            m.ents.find(e=>e.label==='Filing Cabinet').script='night_folder';
            m.ents.find(e=>e.label==='Safe').script='night_safe';
        } else if(m.key==='INT_TRAILER') {
            lights=[watch(m,193,64,2.36,.88,166,1.24,{wired:true})];
            m.ents.find(e=>e.label==='His Laptop').script='night_laptop';
        } else lights=[];
        sync();
        if(m!==camp||!sites.some(l=>inside(l,Game.player)))resetWatch();
        for(const l of lights) aim(l);
    }
    const dist=(e,p=Game.player)=>hypot(e.x-p.x,e.y-p.y);
    function sync() {
        const off=sflag('night_blackout'), t=elapsed-26;
        const departure=sflag('night_depart_at');
        van.gone=t<0||!!sflag('night_van_left')||t>=104;
        const exit=departure==null?0:elapsed-departure;
        van.x=round(GizaRoad.east(2290)+max(0,6-t,exit)*79);
        if(t>=104||exit>=6){sflag('night_van_left',true);van.gone=true;}
        van.noLook=exit>0 || t<6;
        runner.gone=!off||!!sflag('night_lantern');
        if(!runner.gone) {
            const d=min(827,max(0,90-blackoutTime)*36);
            runner.x=1196-max(0,d-618);
            runner.y=runner.sortY=1258-min(618,d);
            runner.person.dir=d>=827?DIR.down:d<618?DIR.up:DIR.left;
            runner.person.action=d<827?'walk':'idle';
            runner.person.pose=d<827?Math.floor(d*12/45)%12:0;
        }
        mechanic.person.dir=off?DIR.up:DIR.right;
    }
    function power(on,help=false) {
        sflag('night_blackout',!on);
        blackoutTime=on?0:90;
        sflag('night_left',blackoutTime);
        if(help) {sflag('night_repair',true);rel('workmen',5,true);}
        if(on&&!sflag('night_depart_at')) sflag('night_depart_at',elapsed);
        sync();
        Sfx.tone(on?130:66,.42,'triangle',.055);
        hint(on?'The generator catches. Light fills the windows.':'The generator coughs twice. The work lights go out.',5);
    }
    function tickEvent(dt) {
        if(sflag('ch1_complete')){
            if(sflag('night_blackout'))power(true);
            van.gone=runner.gone=true;
            return;
        }
        if(!sflag('met_rais'))return;
        const old=elapsed;
        elapsed+=dt;sflag('night_elapsed',elapsed);
        if(!sflag('night_cut') && elapsed>=33 && !sflag('lena_event') && !sflag('codex')) {
            sflag('night_cut',true);power(false);
        } else if(sflag('night_blackout')) {
            blackoutTime=max(0,blackoutTime-dt);
            sflag('night_left',blackoutTime);
            if(!blackoutTime||sflag('lena_event')||sflag('codex'))power(true);
        } else if(old<26&&elapsed>=26&&!sflag('lena_event')) {
            Sfx.tone(85,.54,'triangle',.033);
            hint('Gravel crunches on the south road. A door slides open.',4);
        }
        if(sflag('lena_event')||sflag('codex'))sflag('night_van_left',true);
        sync();
    }
    function clear(m,x,y,dx,dy,r) {
        // Use the same ray for the edge of the light and detection. Every
        // building, desk, solid crate, gate and rock can break line of sight.
        for(let t=4;t<r;t+=4)
            if(World.blocked(m,x+dx*t-1,y+dy*t-1,2,2))return t;
        return r;
    }
    // A watch changes hands over eight real seconds. A guard reads the
    // outgoing log in the middle of the handover. The torch is actually
    // down then, so the painting and the detection test agree.
    function relief(l){
        const c=Story.s.clock-l.start,e=l.guard,b=l.partner;
        const before=c<2;
        e.person.sheet=before?l.first:l.second;
        b.gone=c<0||c>=4||sflag('ch1_complete');
        if(b.gone)return;
        const q=min(1,abs(c-2)/2);
        b.person.sheet=before?l.second:l.first;
        // The motor pool truck occupies the lane west of its guard.
        b.x=e.x+16;
        b.y=b.sortY=e.y+4+q*q*33;
        const rest=c>1&&c<3;
        b.person.dir=rest?(b.x>e.x?DIR.left:DIR.right):before?DIR.up:DIR.down;
        b.person.action=rest?'idle':'walk';
        b.person.pose=rest?0:Math.floor(q*18)%12;
        b.person.stepping=!rest;
        if(rest){
            l.off=true;
            e.person.dir=b.x>e.x?DIR.right:DIR.left;
            e.person.action='idle';e.person.pose=0;
        }
    }
    function aim(l) {
        const t=elapsed+l.phase, lure=stone&&stone.target===l;
        l.off=(l.wired&&(offline(Game.map)||(l.zone&&GizaBluff.cut('signals'))))||(!l.zone&&!Game.map.searchFiles)||sflag('ch1_complete');
        l.hit=false;
        if(l.off){if(l.partner)l.partner.gone=true;return;}
        if(l.guard) {
            const e=l.guard;
            if(l.base==null) l.base=l.y;
            l.y=l.base+l.path*sin(t*.54)*.5;
            e.sortY=e.y=l.y+4;
            e.person.action=abs(cos(t*.54))>.22?'walk':'idle';
            e.person.pose=e.person.action==='walk'?Math.floor(abs(l.y-l.base+l.path)*12/40)%12:0;
        }

        l.face=lure?atan2(stone.y-l.y,stone.x-l.x):l.angle+l.arc*sin(t*l.rate);
        if(l.guard){l.guard.person.dir=Watch.dirOf(l.face);relief(l);}
        // Dust at a guard's location shortens both the visible beam and
        // the exact sight test. Interior cameras stay clear.
        l.range=l.r*(1-.49*GizaWeather.at(l.x,l.y));
    }
    const alert=()=>sflag('night_alert')>0;
    function blocked() {return !!(alert()||exposed);}
    function resetWatch(){
        if(sflag('night_alert'))sflag('night_alert',0);
        if(sflag('night_sus'))sflag('night_sus',0);
    }
    const nearLena=()=>Search.near(48);
    function toss() {
        if(GizaTransit.mounted()||GizaTransit.riding()||Detector.on||Game.map.depths||sflag('ch1_complete')) return;
        if(sflag('night_throw')>0){hint('Another pebble in '+Math.ceil(sflag('night_throw'))+' seconds.',1.25);return;}
        const p=Game.player,[ux,uy]=[[0,1],[-1,0],[1,0],[0,-1]][p.dir];
        const d=max(0,clear(Game.map,p.x,p.y-4,ux,uy,124)-4);
        if(d<14){hint('Too little room for a throw.',1.6);return;}
        const x=p.x+d*ux,y=p.y-4+d*uy;
        const choices=lights.filter(l=>!l.off&&!l.wired);
        if(Search.on())choices.push(...Search.ents());
        const target=choices.filter(l=>dist(l,{x,y})<205).sort((a,b)=>dist(a,{x,y})-dist(b,{x,y}))[0];
        const shot={x,y,fromX:p.x,fromY:p.y-16,left:4.4,id:target?.id||target?.guard?.id};
        stone={...shot,target};
        if(target)sflag('night_stone',shot);
        sflag('night_throw',sflag('night_rattle')?6:12);Sfx.tone(740,.06,'triangle',.035);
        if(!target)hint('The pebble skitters away. Nobody turns.',2.4);
    }
    function lure(e){return stone?.target===e?stone:null;}
    function multiplier() {return (quiet() ? .38 : 1)*(sflag('night_felt') ? .74 : 1)*(1-.56*GizaWeather.storm());}
    function update(dt,I) {
        const p=Game.player,m=Game.map;
        tickEvent(dt);
        GizaBluff.tick(dt);
        for(const k of ['night_throw','night_alert','night_test']) if(sflag(k)>0)sflag(k,max(0,sflag(k)-dt));
        const saved=sflag('night_stone');
        if(saved&&(saved.left-=dt)<=0)sflag('night_stone',null);
        if(stone){
            const last=stone.left;
            stone.left-=dt;
            if(last>4.15 && stone.left<=4.15) Sfx.tone(370,.08,'triangle',.055);
            if(stone.left<=0)stone=null;
        }
        if(I.pebble)toss();
        near=exposed=hidden=null;
        const running=!!(p.anim && (Game.keys.run^Game.set.run) && canRun());
        if(m.searchFiles&&p.y>=m.spawn[1]-4)m.searchFiles=false;
        for(const l of lights) {
            aim(l);if(l.off||GizaIntrusion.hidden()||GizaTransit.riding()||!inside(l,p))continue;
            const dx=p.x-l.x,dy=p.y-4-l.y,d=hypot(dx,dy);
            if(!near||d<dist(near))near=l;
            if(l.guard&&GizaBluff.screened(l,running,quiet())){hidden=l;continue;}
            const angle=atan2(dy,dx), facing=cos(angle-l.face)>cos(.42);
            if(!facing||d>l.range)continue;
            if(clear(m,l.x,l.y,cos(angle),sin(angle),d)<d){hidden=l;continue;}
            l.hit=true;exposed=l;
        }
        if(!near)resetWatch();
        const before=+sflag('night_sus')||0;
        const rate=exposed ? (running?(exposed.guard?1.45:1.26):(exposed.notice||.86))*multiplier() : -.8;
        const current=alert()?0:max(0,min(1,before+rate*dt));
        if(current!==before)sflag('night_sus',current);
        if(current>=1) {
            sflag('night_sus',0);sflag('night_alert',7);sflag('night_spotted',(sflag('night_spotted')||0)+1);
            Sfx.tone(282,.14,'triangle',.045);
            if(m===camp&&!van.gone&&exposed?.name==='Motor pool'&&!sflag('night_depart_at')){
                sflag('night_depart_at',elapsed);
                hint('“That’s the director.” The van door slams.',4);
            } else if(!exposed?.guard&&!sflag('hint_seen')) {
                sflag('hint_seen',true);
                hint('“Director on site.” Your description goes out over the radio.',4);
            }
            if(GizaBluff.challenge(exposed))return;
        }
        if(!sflag('met_rais')||sflag('ch1_complete')||Game.arrivalRais||m.depths||nearLena())return;
        if(near?.guard)tip('canvas','Hold V under striped canvas. Stand still to peek. Dots show the next sweep.',5);
        if(near&&near.guard&&sflag('hint_sneak')&&Game.hintT>14)tip('toss','F tosses a pebble ahead. A guard might turn toward the sound.',5);
        if(near)tip('sneak','Hold V for quiet steps. Solid objects block sight lines.',5);
        if(!m.outdoor&&lights.length&&!offline(m)&&!m.searchFiles)tip('security','Vasse cameras monitor the private files. Ordinary visits are safe.',4);
        if(!m.outdoor&&!lights.length)tip('hands','Space can open a drawer, turn a dial or lift a photograph.',4);
        if(m===camp&&!runner.gone&&dist(runner)<200)tip('blue','A blue flame bobs through the dark. The lantern has a shutter.',4);
        if(m.outdoor&&elapsed>14&&elapsed<22)tip('hands','Space can open a drawer, turn a dial or lift a photograph.',4);
    }
    function beam(g,a,l,m,cx,cy) {
        const x=round(l.x-cx),y=round(l.y-cy),r=l.range;
        if(l.off||x< -r||x>Game.VW+r||y< -r||y>Game.VH+r)return;
        g.save();
        if(l.zone){
            const [u,v,end,base]=l.zone;
            g.beginPath();g.rect(u-cx,v-cy-4,end-u,base-v);g.clip();
        }
        const sx=x+(l.guard?(cos(l.face)<0?-7:7):0),sy=y-(l.guard?9:5);
        const path=[[x,y]];
        for(let i=0;i<=32;i++){
            const v=l.face-.42+.84*i/32,dx=cos(v),dy=sin(v);
            const d=clear(m,l.x,l.y,dx,dy,r);
            path.push([round(x+dx*d),round(y+dy*d)]);
        }
        const fill=g.createRadialGradient(sx,sy,0,x,y,r);
        const hot=l.hit;
        const day=m.outdoor && Game.light().dark<.4;
        // In daylight the translucent wedge shows the sentry's sightline.
        if(day&&!l.wired){
            a.poly(path,hot?'#ff553f58':'#39346619');
            for(let i=1;i<path.length;i+=2)a.px(path[i][0],path[i][1],hot?'#e44230':'#8a4534');
            g.restore();return;
        }
        fill.addColorStop(0,hot?'#ffd190dc':'#fff1babd');
        fill.addColorStop(.4,hot?'#ff64487a':'#ffe38657');
        fill.addColorStop(1,hot?'#ff6b563c':'#ffca5028');
        a.poly(path,fill);
        if(l.wired) {
            a.r(x-2,y-6,4,8,dk).r(x-4,y,8,2,dk).r(x-5,y-10,10,6,dk)
              .hl(x-4,y-9,8,'#728696').r(x-4,y-7,8,3,brass);
        }
        a.line(sx,sy,x,y,hot?'#ff876d':'#ffe3a3');
        a.ell(sx,sy,7,6,'#ffcb5722').ell(sx,sy,4,4,'#ffd37a71')
            .ell(sx,sy,2,2,hot?'#ff8b6c':paper).px(sx,sy,'#ffffff');
        g.restore();
    }
    function paint(g,m,cx,cy) {
        const a=pa(g);
        for(const l of lights){
            if(l.wired&&(!l.zone||l.off)){
                const x=round(l.x-cx),y=round(l.y-cy);
                a.r(x-7,y-13,15,7,dk).hl(x-5,y-12,10,'#99aaa6').r(x-2,y-10,4,5,dk)
                    .r(x-1,y-9,2,2,offline(m)||l.zone?'#4e6978':l.off?'#f8cb67':'#ff4e47');
            }
            if(l.partner&&!l.partner.gone&&l.off){
                const x=round((l.guard.x+l.partner.x)*.5)-cx,y=round(l.guard.y)-cy-17;
                a.r(x-5,y-1,12,10,dk).r(x-4,y,10,8,paper).vl(x,y,8,brass).hl(x+1,y+2,4,dk).hl(x+1,y+4,3,dk);
            }
            beam(g,a,l,m,cx,cy);
        }
        if(m===camp)GizaBluff.draw(g,m,cx,cy,elapsed,stone,clear);
        if(m===camp&&!runner.gone) {
            const x=round(runner.x-cx-7),y=round(runner.y-cy-10);
            a.ell(x,y,13,13,'#36feff21').r(x-3,y-5,7,10,dk).r(x-2,y-4,5,7,glass)
                .r(x-1,y-3,3,5,'#c5ffff').r(x-4,y-6,9,2,brass).hl(x-3,y+4,7,brass);
        }
        if(stone){
            const t=min(1,(4.4-stone.left)*4);
            const x=round(stone.fromX+(stone.x-stone.fromX)*t-cx);
            const y=round(stone.fromY+(stone.y-stone.fromY)*t-20*sin(t*PI)-cy);
            if(t===1){
                const r=Game.set.motion?8:(4.4-stone.left)*22%15;
                g.save();g.strokeStyle='#ffe79694';g.lineWidth=1;g.beginPath();
                g.ellipse(x,y,2+r,1+r*.49,0,0,2*PI);g.stroke();g.restore();
            }
            a.r(x-2,y-1,5,3,dk).r(x-1,y-2,3,2,paper);
        }
    }
    function hud(g) {
        if(Dlg.active||Game.arrivalRais||Game.fade||Mini.cur||Picture.open||Detector.on||Game.map.depths||GizaIntrusion.busy())return;
        GizaWeather.hud(g);
        if(GizaTransit.riding()||GizaTransit.mounted())return;
        const a=pa(g),p=Game.player,level=+sflag('night_sus')||0;
        const status=GizaBluff.label(),search=nearLena(),live=!!(status||quiet()||level||alert()||exposed||near);
        const site=near?.name||'Private files';
        const label=alert()?'SPOTTED  '+Math.ceil(sflag('night_alert'))+'s':exposed?(exposed.wired?'IN CAMERA VIEW':Game.light().dark<.4?'IN GUARD’S VIEW':'IN TORCHLIGHT'):
            status||(hidden?'IN COVER':near?site+' · '+(quiet()?'SNEAK':'RESTRICTED'):'SNEAK');
        const col=exposed||alert()?'#ff9676':level?brass:glass;
        if(live&&!search) {
            const [px,py]=GizaLens.project(p.x-Game.cam[0],p.y-Game.cam[1]);
            const w=Txt.width(label)+28;
            const x=round(max(6,min(Game.VW-w-6,px-w*.5)));
            const y=round(py>Game.VH-78?max(5,py-60):py+9);
            a.r(x+2,y,w-4,19,dk).r(x,y+2,w,15,dk).hl(x+2,y,w-4,'#41637a')
                .poly([[x+4,y+8],[x+10,y+4],[x+16,y+8],[x+10,y+12]],col).ell(x+10,y+8,2,2,dk)
                .hl(x+3,y+15,w-6,'#415167').hl(x+3,y+15,round((w-6)*(alert()?sflag('night_alert')/7:level)),col);
            Txt.draw(g,label,x+20,y+2,{col});
        }
        if(message&&!search&&!(Game.map.outdoor&&Game.hintT<14)&&Game.VH>=190) {
            const lines=Txt.wrap(message.text,min(Game.VW-132,318)),x=8,w=max(...lines.map(l=>Txt.width(l)))+19,h=lines.length*12+10;
            const y=Game.VH-8-h;
            a.r(x,y,w,h,'#101c30ee').r(x,y,2,h,brass).hl(x+2,y,w-2,'#5a5e62');
            lines.forEach((s,i)=>Txt.draw(g,s,x+10,y+5+12*i,{col:paper}));
        }
    }

    // The same objects are useful to a player who walks up in plain view.
    // A private action is available once a sweep passes and radio attention fades.
    const leave={text:'Step away.'};
    function learn(k,title,body,v=true) {
        if(sflag(k))return;
        sflag(k,v);storyNote(title,body);skillXP('investigation',8);
    }
    // The public ledger and the basic visit never count as trespass.
    // Players explicitly commit to tampering before camera checks begin.
    const guarded=()=>!Game.map.outdoor&&lights.length&&!offline(Game.map)&&!Game.map.searchFiles&&!sflag('ch1_complete');
    const tamper={text:'Risk the camera and search the private files.',onSelect:()=>{
        Game.map.searchFiles=true;
        for(const l of lights)aim(l);
        hint('Keep out of the camera sweep. Space to search. Back to the entrance to stop.',5);
    }};
    function privateScene(id,title,view,action,after,flag,extra) {
        const taken=()=>!!sflag(flag);
        scene(id,{
            speaker:'System',
            text:()=>taken()?after:view+(guarded()?'\n\nA red wire runs to a Vasse camera. Disturbing the files will wake it.':blocked()?'\n\nA spot of light holds on your hand. A radio crackles. Someone is waiting to see what you do.':''),
            get choices(){
                const c=[];
                if(!taken()&&!blocked())c.push(guarded()?tamper:{text:action,nextScene:id+'_found'});
                c.push(leave);return c;
            }
        });
        scene(id+'_found',{speaker:'System',text:after,choices:[{text:'Make a note.',onSelect:()=>{
            if(!taken()) {learn(flag,title,after);if(extra)extra();}
        }}]});
    }
    scene('night_watch',{speaker:'Night patrol',text:()=>GizaBluff.greeting(),get choices(){return GizaBluff.requests();}});
    scene('night_truck',{speaker:'System',
        text:'A dozen spare boots on the tailgate, all sizes. Felt stitched to the soles of every pair. A man in the back is doing the sewing. “You can hear a leather heel from halfway up the ridge.”\n\nOn the side of his tin someone has scratched a little eye. One stroke of the file for each time the light swept past him.',
        choices:[{text:'Look under the tailgate.',nextScene:'night_truck_tip'},leave]});
    scene('night_truck_tip',{speaker:'System',text:'A charcoal drawing of two sentries. One watches a circle of light. The other is looking away, at three little arcs spreading out from a stone. Underneath, in English, “Dogs are harder.”',
        choices:[{text:'Copy the drawing.',onSelect:()=>{learn('night_doodle','Under the tailgate','Hold V to soften your step. F throws a pebble the way you face. A nearby guard might turn toward the sound. A fixed lamp keeps sweeping.');hint('V for quiet steps. F to toss a pebble ahead.',5);}}]});
    privateScene('night_folder','The missing carbon',
        'Season files, going back years. The spring folder is thin. A thread sticks out beside the metal runner. When you pull the handle the thread tightens.',
        'Lift the drawer off its runners.',
        'Inside the lining, a Vasse Foundation carbon marked 162. The fuel supplier charged the dig for five passengers on the night Miriam left. The signature is a loop with a dot in the middle. You take a photograph and slip the thread back over the catch.','night_file',()=>sflag('vasse_named',true));
    privateScene('night_laptop','The fifth passenger',
        'A laptop open on a spreadsheet of the season’s costs. Almost every cell is red. A note on the lid reads RING THE FOUNDATION. A small number 5 sits on a grey tab at the bottom.',
        'Open the hidden worksheet.',
        'Four names, five fares. The fifth line reads “Seat must travel empty. Hand luggage. No hold.” The handwriting on the scan belongs to Miriam. Beside the amount, the number 162.','night_sheet');
    privateScene('night_polaroid','The passenger mirror',
        'The side mirror of the Ministry vehicle is tipped all the way in. A strip of white paper shows behind it.',
        'Ease the paper out with two fingers.',
        'A photograph of Miriam in the passenger seat. In the wing mirror, the reflection of a boy on the back step holding a blue lantern. You put the print back after copying it.','night_mirror');
    privateScene('night_roll','A contact print',
        'A film carrier with space for a dozen rolls. One slot has been packed with strips of linen.',
        'Unwind the linen.',
        'Inside a sleeve of black paper a strip of negatives shows the western quarry before the fences went up. In frame six, a stair runs down behind a cut block. On the envelope someone has written “Steps now buried. Make a copy before the rain.”','night_negative');
    privateScene('night_lunch','The tin by the quarry',
        'A child’s lunch tin. The bread is petrified. There is a piece of graph paper folded into the lid.',
        'Slide out the false lid.',
        'A map of the old quarry. Several squares have been rubbed out. A child has drawn the same little blue lamp in each one. A note in the margin reads “Baba, I can still find you when they switch off the lights.”','night_chart');
    privateScene('night_tag','The dispatch case',
        'Names on metal strips, one per worker. The case holds forty. The lid has the impression of a forty-first.',
        'Make a rubbing of the impression.',
        'The letters come out backwards. You hold the rubbing up to your phone. “GUEST. RETURN BY HAND.” In the corner, a little five-pointed star punched straight through the metal.','night_tagged');
    privateScene('night_drum','An empty drum',
        'The fuel drums are painted with numbers in Miriam’s hand. One is warm. When you tap it, you hear the end of a conversation.',
        'Lift the loose lid a finger’s width.',
        'A handset inside the drum. “One six two. The passenger is coming on paper. Stop looking for a woman.” A click, then the sea weather forecast.','night_call');
    scene('night_receiver',{speaker:'System',
        text:()=>sflag('night_frequency')?'Static. They’ve changed frequencies.':
            'The field receiver runs off a car battery. You can make out three digits worn smooth on the keypad.'+
            (blocked()?' The beam rests on the glass. You let the handset hang.':''),
        get choices(){
            if(sflag('night_frequency')||blocked())return [leave];
            return ['261','162','612'].map(n=>({text:'Try '+n+'.',nextScene:n==='162'?'night_wire':'night_hiss'})).concat(leave);
        }});
    scene('night_hiss',{speaker:'System',text:'A football match from Alexandria. It sounds like extra time.',choices:[leave]});
    scene('night_wire',{speaker:'Radio',text:'“Do you have the passenger?”\n\n“Five seats. Four warm.”\n\nA pause. Then, in Miriam’s voice, “Play that back to me.” A tape clicks off. The operator is still there, breathing into his microphone.',
        choices:[{text:'Record the transmission. Stay silent.',onSelect:()=>learn('night_frequency','Channel 162','A recording in Miriam’s voice played on the dispatch channel. I saved the call.','tape')},
            {text:'Press the key. “Miriam?”',onSelect:()=>{learn('night_frequency','Channel 162','I said her name. They cut the line.','voice');sflag('night_alert',7);sflag('night_spotted',(sflag('night_spotted')||0)+1);},nextScene:'night_answered'}]});
    scene('night_answered',{speaker:'Radio',text:'“That’s the new one. Put the new one down for the fifth seat.”',choices:[leave]});
    scene('night_safe',{speaker:'System',text:()=>sflag('night_safe')?'The dial rests at zero. The felt in the bottom is still warm.':
        'The site safe. Clean dial, no sand. A paper strip below the handle reads “Last fuel account.”'+
        (guarded()?' A Vasse camera is wired to the handle.':blocked()?' The light moves across the dial.':''),
        get choices(){
            if(sflag('night_safe')||blocked())return [leave];
            if(guarded())return [tamper,leave];
            const c=[];
            if(['night_file','night_call','night_sheet','night_wind_evidence','night_frequency'].some(k=>sflag(k)))
                c.push({text:'Turn the dial to 1, 6, 2.',nextScene:'night_open'});
            c.push({text:'Try the date on the wall calendar.',nextScene:'night_jam'},leave);return c;
        }});
    scene('night_jam',{speaker:'System',text:'The handle sticks. Outside, someone stops walking.',choices:[{text:'Let go.',onSelect:()=>sflag('night_alert',4)}]});
    scene('night_open',{speaker:'System',
        text:'There’s a place in the felt for a book. In the hollow, a single bus ticket. Five seats, one fare paid in cash. The clerk gave change. There’s a name printed on the back.\n\nM. HALE. Six hours after she was supposed to be gone.',
        choices:[{text:'Photograph it in place.',onSelect:()=>learn('night_safe','Change given','Change issued in Miriam’s name six hours after her reported departure. My photo shows the ticket where I found it.','photo')},
            {text:'Pocket the ticket.',onSelect:()=>{if(!sflag('night_safe'))pocket('Bus ticket stub');learn('night_safe','Change given','Change issued in Miriam’s name six hours after her reported departure. I have the ticket.','kept');}}]});
    ITEM_INFO['Bus ticket stub']={key:1,desc:'Five seats. Change issued to M. Hale, six hours after her reported departure.'};
    scene('night_van',{speaker:'System',
        text:()=>sflag('night_van_note')?'Both windows are shut now. The driver drums four fingers on the wheel.':
            blocked()?'A man meets your eye in the mirror. The voices inside the van fall silent.':
            'The number plate is wrapped in a flour sack. Two men in the back are arguing over the spelling of a name.',
        get choices(){
            if(sflag('night_van_note')||blocked())return [leave];
            return [{text:'Crouch by the sliding door and listen.',nextScene:'night_van_ear'},
                {text:'Knock on the passenger window.',nextScene:'night_van_knock'},leave];
        }});
    scene('night_van_ear',{speaker:'System',text:'“Hale. H, A, L, E.”\n\n“I know how to spell Hale. I’m asking you how to spell the name of the replacement.”\n\nA biro scratches over paper. You hear your name.',
        choices:[{text:'Slip away.',onSelect:()=>learn('night_van_note','The unmarked van','They amended a passenger list. My name went in next to Miriam’s.','heard')}]});
    scene('night_van_knock',{speaker:'Driver',text:'“Doctor, your ride’s already been paid for.” He puts down the envelope he was licking. “Sorry. Wrong doctor.”',
        choices:[{text:'Read the return address.',onSelect:()=>learn('night_van_note','The unmarked van','Return to the Vasse Foundation, Geneva.','address')}]});
    scene('night_lamp',{speaker:'System',
        text:()=>sflag('night_mirror')?'The boy in the photograph has a lamp in one hand and a ticket punch in the other.':
            'A young man in an oversized conductor’s jacket shutters a blue lamp. His other hand closes around a ticket punch. “Who sent you?”',
        get choices(){
            const c=[];
            if(sflag('night_mirror')||sflag('night_chart')||sflag('night_tagged'))
                c.push({text:'Show him what you found.',nextScene:'night_blue'});
            c.push({text:'Hide your badge. “I saw the light.”',nextScene:'night_blue'},
                {text:'Show your badge. Ask his name.',nextScene:'night_run'},leave);return c;
        }});
    scene('night_blue',{speaker:'Yusuf',text:'“Yusuf. My father drove this road for thirty years. When I was little he’d blink the lamp twice to tell me he’d saved me a seat.”\n\nHe opens the shutter twice. Far up on the ridge, a point of blue answers.\n\n“See? They sacked him on Monday. On Tuesday she asked him for one more trip.”',
        choices:[{text:'Promise to leave his father’s name out of it.',onSelect:()=>{learn('night_lantern','Two flashes','Yusuf’s father drove for Miriam after he was dismissed. He can still call a vehicle from the ridge. I promised him privacy.','trust');rel('workmen',4,true);sync();}},
            {text:'Ask him to punch a spare ticket for you.',onSelect:()=>{learn('night_lantern','Two flashes','Yusuf punched the shape of a star into a sample ticket. His father drove for Miriam after dismissal.','punch');sync();}}]});
    scene('night_run',{speaker:'System',text:'The shutter snaps closed. By the time you’ve put your badge away, the only sound is a bus changing gear somewhere on the ridge.',
        choices:[{text:'Listen until it fades.',onSelect:()=>{sflag('night_lantern','gone');sync();}}]});

    // The generator and the man working on it share a conversation, so the
    // player can approach from either side. The breaker always resets itself.
    function workshop(){
        if(!sflag('night_repair')||Game.map!==camp||Game.fade)return;
        const p=Game.player,back=[p.x,p.y];
        Sfx.door();
        Game.fadeTo(()=>{
            const m=Game.maps.INT_WORKSHOP||(Game.maps.INT_WORKSHOP=buildRoom('INT_WORKSHOP',window.POKE_MAP,back));
            m.back=back;[p.x,p.y]=m.spawn;p.dir=DIR.up;Game.enter(m);
        });
    }
    scene('night_tech',{speaker:'Mounir',
        text:()=>sflag('night_repair')?'“Left the workshop open for you. Mind the chair. That’s where the cat sleeps.”':
            sflag('night_blackout')?'“Hold this a second?” The mechanic is lying on his back under the generator. He holds up a short red pin.\n\n“Somebody pulled the pin that holds the throttle open. Takes two hands to get it back in. I could do with a third.”':
            'The generator rattles inside a cage. The fuel log is in Miriam’s hand until four days ago, then in nobody’s.\n\n“Mounir.” The mechanic wipes his hands. “Miriam made me put the lamps on a separate line. The night crews like to see the stars.”',
        get choices(){
            const c=[];
            if(sflag('night_repair'))c.push({text:'Step into the workshop.',onSelect:workshop});
            if(sflag('night_blackout'))c.push({text:'Hold the throttle open for him.',nextScene:'night_restart'});
            else if(sflag('night_cut')&&!sflag('ch1_complete')&&elapsed>=(sflag('night_test_until')||0))
                c.push({text:'Ask for a thirty-second lamp test.',onSelect:()=>{
                    sflag('night_test_until',elapsed+75);sflag('night_test',30);
                    hint('The work lamps blink out. The generator keeps its rhythm.',4);
                }});
            c.push(leave);return c;
        }});
    scene('night_restart',{speaker:'Mounir',
        text:'“There.” Mounir seats the pin and lends you his service key. “For the relay box beside the sieve.” A square of light opens on the ground at your feet. Something blue flickers on the hillside and goes out.\n\n“Found this in the toolbox the day she left. Only ever heard her speak on it once. Come into the workshop. You can have a listen.”',
        choices:[{text:'Go inside with him.',onSelect:()=>{power(true,true);workshop();}},
            {text:'Thank him and stay outside.',onSelect:()=>power(true,true)}]});
    ROOMS.INT_WORKSHOP={name:'THE LAMP WORKSHOP',tw:10,th:6,style:'tin',build({A,put}){
        A.r(48,9,112,36,dk).r(50,11,108,31,'#9b5637');
        for(let i=0;i<11;i++){
            const x=56+9*i,d=12+(i*7)%10;
            A.r(x,15,3,d,dk).r(x,15,2,d-2,i%3?'#97a4ad':brass).r(x-1,14,5,4,'#d5c186')
                .r(x,13,2,3,'#9b5637').r(x-1,12+d,4,6,i%2?'#cc5928':'#514981');
        }
        A.r(52,40,105,2,'#f4bc67').r(214,10,71,36,dk).r(217,13,65,30,'#254367')
            .ell(263,23,6,6,'#fee4aa').hl(218,34,63,'#399497');
        for(let i=0;i<6;i++)A.r(217+11*i,13,2,30,'#172536');
        put(15,61,FURN.cabinet(true));put(51,63,FURN.desk(88,true),'night_player',{label:'Cassette deck',script:'night_tape'});
        put(151,61,FURN.fan());put(191,60,FURN.shelf());
        put(244,64,FURN.trunk(),'night_bits',{label:'Salvage bin',script:'night_bits'});
        put(105,105,FURN.chair(false));put(24,119,FURN.bookCrate());
        put(49,122,FURN.lamp());put(260,121,FURN.teaTable());put(233,142,FURN.stool());put(290,99,FURN.plant());
        put(23,148,FURN.boots());put(203,74,FURN.lamp());
    }};
    scene('night_tape',{speaker:'Cassette deck',
        text:'You press PLAY. A man counting backwards. A click, then Miriam.\n\n“Mounir, when you lend them my voice, give them the one where I say I’m going home.”\n\nSomebody laughs. A child calls for a bedtime story. The rest of the tape is Miriam reading The Fisherman and the Genie.',
        choices:[{text:'Rewind the cassette.',onSelect:()=>learn('night_tape','A borrowed voice','Miriam made a recording about going home. She knew somebody was going to play it back.')} ]});
    scene('night_bits',{speaker:'System',text:()=>sflag('night_rattle')?'The little bag is empty.':
        'A paper bag of tiny brass bearings. One drops onto the concrete. It bounces half a dozen times before the echoes stop. “Help yourself,” says Mounir.',
        get choices(){return sflag('night_rattle')?[leave]:[{text:'Take a handful for distractions.',onSelect:()=>{
            learn('night_rattle','Brass bearings','Mounir gave me a handful of bearings. I can throw one every six seconds.');pocket('Brass bearings');
        }},leave];}});
    ITEM_INFO['Brass bearings']={desc:'Throw with F. Ready again in six seconds.'};

    return {prepare,enter,step,draw,hud,hint,tip,offline,quiet,speed,lure,multiplier};
})();
