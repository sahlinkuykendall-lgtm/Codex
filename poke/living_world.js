// The clock, collision bodies and the choice record belong to the game.
// This layer is read-only. All of its activity is reconstructed at draw time.
const LivingWorld=(()=>{
    const {abs,min,max,round,floor,sin,cos,hypot,sign}=Math;
    const ink='#272037',paper='#fff0c2',wood='#a25935',rim='#ebaa56',copper='#bf5539',steel='#6691aa',jade='#4db49c';
    const times=new WeakMap(),quiet=()=>Game.set.motion===1;
    const face=(dx,dy)=>abs(dx)>abs(dy)?dx<0?DIR.left:DIR.right:dy<0?DIR.up:DIR.down;
    function wind(L,t){
        if(!L||!(L.robe||L.acc==='scarf'||['robe','kaftan','kalasiris'].includes(L.topKind)||
            ['long','waves','braids','pony','bob','cleo','locs'].includes(L.hairStyle)))return 0;
        return round(.74*sin(t*2.6)+.25*cos(t*5.7));
    }
    // Offset the breathing, hand work and blinks. Generating frames must
    // never consume the random draws that determine encounters or puzzles.
    function beat(sheet){
        if(!times.has(sheet)){
            const l=sheet.look||{},s=[l.skin,l.hairStyle,l.head,l.face,l.top,l.robe,l.legs,l.acc].join('/');
            let h=1;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%1447;
            times.set(sheet,h/149);
        }
        return times.get(sheet);
    }
    function dust(g,x,y,cycle,dx,dy,t){
        if(quiet()||!Number.isFinite(cycle))return;
        const a=pa(g),k=cycle%6/6;
        if(k>.80)return;
        const side=cycle%12>=6?1:-1;
        for(let i=0;i<4;i++){
            const d=k*(8+i*2),xx=x-round(dx*(d+2)+side*dy*2-sin(i*7+t*3)*k*6),
                yy=y-round(dy*(d+1)-side*dx*2+k*(2+i));
            a.hl(xx,yy,i===0?3:1,k>.46?'#fcd99850':i%2?'#ffe7aea1':'#d18c5384');
        }
    }
    function pose(c,sheet,x,y,dir,speed,cycle,low,offset=0,task='',near=false){
        const still=quiet(),me=sheet===c.sheet;
        const phase=beat(sheet),clock=(c.t||0)+phase+offset,t=still?0:clock;
        const blink=!still&&clock%(3.2+phase*.16)<.122;
        const indoors=!!c.room,side=me&&!c.game&&c.stride&&speed&&c.stride.dy?sign(c.stride.dx):0;
        let act=low?(speed?'sneak':'low'):speed===2?'run':speed?'walk':'idle';
        let fr=speed?cycle%12:t*(3.7+phase*.083)%12,glance=-1;
        // The player keeps their actual facing and position. For actors we
        // turn only the head, and only in coordinate systems shared with c.
        const close=near||indoors&&hypot(c.x-x,c.y-y)<77;
        if(!me&&!speed&&!low){
            if(close&&!c.low&&!c.game){
                glance=typeof near==='object'?face(near.x,near.y):face(c.x-x,c.y-y);
                if(c.dialog||glance+dir===3)dir=glance;
            }
            if(!still&&c.dialog&&close&&!c.game){
                act='talk';fr=floor(t*7)%17;fr=fr>6?0:fr;
            }else if(task){
                act=task;fr=still?0:task==='talk'?1+floor(t*5)%6:t*4.6%12;
            }else if(!still&&indoors&&!c.game&&!c.dialog&&t%10>7.6){
                act=close?'listen':'tend';fr=(t%10-7.6)*5;
            }
        }
        if(still&&speed&&!me&&!c.game)fr=0;
        return GizaArt.preview(sheet,dir,act,fr,blink,glance,indoors||still||c.game?0:wind(sheet.look,t),side);
    }
    function hand(a,x,y,kind,t,dir){
        const s=dir===DIR.left?-1:1,turn=Math.max(0,round(2*sin(t*3)));
        a.g.save();a.g.translate(round(x),round(y));a.g.scale(s,1);
        if(kind==='ledger'||kind==='print'||kind==='post'){
            a.r(3,-17,11,8,ink).r(4,-16,9,6,paper).vl(8,-16,6,wood)
                .hl(5,-15,2,steel).hl(5,-13,3,steel).hl(10,-15,2,steel).line(9,-12,14,-16-turn,copper);
        }else if(kind==='fruit'||kind==='bread'||kind==='spice'){
            a.r(2,-13,14,5,ink).r(3,-12,12,3,wood).hl(3,-12,12,rim);
            for(let i=0;i<3;i++)a.ell(5+i*4,-14-(i===1?turn:0),kind==='bread'?3:2,2,kind==='fruit'?['#f57e30','#c63a36','#7a9b45'][i]:rim)
                .hl(4+i*4,-15-(i===1?turn:0),2,paper);
        }else if(kind==='fish'){
            a.r(5,-14,9,4,ink).r(6,-14,8,3,steel).hl(6,-14,6,'#a7e7df').hl(8,-12,5,paper)
                .poly([[13,-13],[17,-16+turn],[17,-11+turn]],jade).px(7,-13,ink);
        }else if(kind==='tools'){
            a.line(5,-12,12+turn,-20,ink).line(6,-12,13+turn,-20,steel)
                .r(11+turn,-21,5,3,ink).hl(11+turn,-21,5,paper).px(12+turn,-19,steel);
        }else if(kind==='coil'){
            a.ell(8,-12,6,6,ink).ell(8,-12,5,5,rim).ell(8,-12,4,4,wood).ell(8,-12,3,3,rim)
                .ell(8,-12,2,2,ink).line(12,-13,13+turn,-5,rim).line(13+turn,-5,15,-4,ink);
        }else if(kind==='case'){
            a.r(3,-17,13,11,ink).r(4,-16,11,9,wood).hl(4,-16,11,rim).vl(6,-15,8,rim).vl(12,-15,8,rim)
                .hl(4,-13,11,ink).r(8,-13,2,3,paper);
        }
        a.g.restore();
    }
    const occupations={
        ledger:'magdy shipboy pilot samy guide gad imam priest officer cgofficer driver hotelman',
        post:'porter kioskman gateguard lhcare',coil:'boatman boatman2 ferryman fisherman lakefisher cameleer zaki goatboy',
        fruit:'fruitseller',fish:'fishseller griller',bread:'baker cook',spice:'spiceseller',tools:'barber mechanic',
        tea:'teaseller cafeman cafeowner oldman oldman1 oldman2 truckman',case:'champ'
    };
    const duties=new Map();
    for(const [job,ids] of Object.entries(occupations))
        for(const id of ids.split(' '))duties.set(id,job);
    function startActor(g,e,cx,cy){
        const p=e.person,s=p.sheet,u=round(e.x-cx),v=round(e.y-cy),player=Game.player;
        const still=quiet(),clock=still?0:Game.time+beat(s);
        const speed=e.me?!!p.anim&&!Dlg.active:!!(e.walkTo||e.wander?.v||p.stepping);
        const run=e.me&&speed&&(!!Game.keys.run!==!!Game.set.run);
        const close=!e.me&&hypot(player.x-e.x,player.y-e.y)<53;
        const job=!e.me&&!speed&&!Dlg.active&&duties.get(String(e.id||'').slice(4));
        const on=job&&(clock%11<7||still);
        let dir=p.dir,look=-1,act=speed?(run?'run':'walk'):'idle',fr=speed?(p.anim||0)*3%12:clock*3.6%12;
        if(on){
            if((dir!==DIR.left&&dir!==DIR.right)&&!/guard|cop|police/.test(e.id))dir=e.x%128<64?DIR.right:DIR.left;
            act=job==='tea'?'sip':'tend';fr=clock*4.8%12;
        }
        if(close&&!speed&&!/guard|cop|police/.test(e.id||'')){
            look=face(player.x-e.x,player.y-e.y);
            if(!on)dir=look;
            if(!still&&Dlg.active&&e.label===Dlg.speaker){act='talk';fr=floor(clock*7)%13;if(fr>6)fr=0;}
        }
        const img=s.look?GizaArt.preview(s,dir,act,fr,!still&&clock%4.2<.12,look,Game.map.outdoor&&!still?wind(s.look,clock):0):null;
        const frame=img||s.frames[p.dir][p.frame||0],ox=img?22:16,oy=img?36:30;
        DepthFX.cast(g,frame,u,v,ox,oy,Game.hour,!Game.map.outdoor);
        if(run&&Game.map.outdoor)dust(g,u,v,fr,[0,-1,1,0][dir],[1,0,0,-1][dir],clock);
        const a=pa(g);a.ell(u+1,v,8,2,'#26122f55');
        g.drawImage(frame,u-ox,v-oy);if(on&&job!=='tea')hand(a,u,v,job,clock,dir);
    }
    function counter(c,id){
        const t=quiet()?1:c.t,point=String(id).length%5,phase=(t+point)%13;
        const free=c.dialog||c.low||hypot(c.x-240,c.y-146)<76;
        if(free||phase>9)return {t};
        if(phase>7)return {pose:'sip',t};
        const item=({
            cafe:'tea',hotel:'ledger',launch:c.f.ch3_dina?'post':'ledger',boat:'coil',survey:'print',train:'case',books:'ledger',
            catacombs:'tools',fort:'coil',poet:'ledger',pillar:'post',bus:'post',depot:'tools',yacht:'ledger',market:'fish',mosque:'print',
            roof:'tea',lab:'tools',museum:'print',gate:'post',bank:'ledger',dock:'coil',library:'ledger',villa:'tea'
        })[id]||(/tea|coffee|kitchen|cafe/.test(id)?'tea':/mill|work|repair|print|stamp|glass/.test(id)?'tools':'post');
        return item==='tea'?{pose:'sip',t}:{pose:'tend',item,t};
    }
    // One local arrangement on an existing surface. No new target, unlocked
    // room or undiscovered secret is introduced. These are the visible pieces
    // of the lines already read on the room exhibits.
    function aftermath(c){
        const f=c.f||{},r=c.room;
        if(c.ch===4&&r==='shed'&&f.ds_apprentice==='union')return 'wages';
        if(c.ch===5&&r==='market'&&f.ds_kiln)return f.ds_kiln==='shop'?'empty':'coins';
        if(c.ch===6&&r==='spring'&&f.ds_seedbed)return f.ds_seedbed==='bread'?'mint':f.ds_seedbed==='trial'?'jar':'dates';
        if(c.ch===7&&r==='hill'&&f.ds_seat)return f.ds_seat==='supper'?'bowls':'lidded';
        if(c.ch===8&&r==='store'&&f.ds_repaid)return f.ds_repaid==='hour'?'slips':'tin';
        if(c.ch===9&&r==='cruise'&&f.ns_picture)return f.ns_picture==='crew'?'belt':'paper';
        if(c.ch===10&&r==='lock'&&f.ns_reel)return f.ns_reel==='call'?'knot':'paper';
        if(c.ch===11&&r==='launch'&&f.ns_rudder)return f.ns_rudder==='inspect'?'crosses':'pins';
        if(c.ch===12&&r==='deck'&&f.ns_mix)return f.ns_mix==='river'?'phones':'arrow';
        if(c.ch===13&&!f.ch13_bypass&&r==='post'&&f.ns_record==='send')return 'stars';
        if(c.ch===13&&f.ch13_bypass&&r==='summit'&&f.ns_prize)return f.ns_prize==='cash'?'oar':'broken';
        if(c.ch===14&&r==='landing'&&f.ns_guideLight)return f.ns_guideLight==='station'?'swing':'lamp';
        return '';
    }
    function stillLife(g,x,y,key,t){
        const a=pa(g),sway=round(sin(t*2));
        g.save();g.translate(round(x),round(y));
        a.ell(0,1,12,2,'#25192e5a');
        switch(key){
            case 'paper':case 'stars':case 'dates':case 'crosses':case 'pins':case 'arrow':
                a.r(-11,-14,22,16,ink).r(-10,-13,20,14,wood).r(-9,-12,18,11,paper).hl(-6,-14,12,rim);
                for(let j=0;j<3;j++){
                    const y=j*3-10;
                    a.hl(-5,y,8-j*2,steel);
                    if(key==='dates')a.hl(1,y,6,rim);
                    if(key==='crosses')a.line(4,y-1,6,y+1,copper).line(6,y-1,4,y+1,copper);
                    if(key==='stars'||key==='pins')a.hl(4,y,4,jade).vl(6,y-1,3,ink).px(6,y,paper);
                }
                if(key==='arrow')a.line(-6,-3,7,-11,copper).hl(3,-11,5,copper).vl(7,-11,5,copper);
                break;
            case 'empty':case 'coins':
                a.r(-11,-11,22,12,ink).r(-10,-10,20,9,wood).r(-9,-9,18,7,'#683637').hl(-10,-6,20,rim);
                if(key==='coins')for(let i=0;i<4;i++){
                    const u=i*5-7,v=-4-(i*7%3);
                    a.ell(u,v,2,1,rim).hl(u-1,v-1,3,paper);
                }
                break;
            case 'wages':case 'slips':
                {const count=key==='wages'?2:7,step=count===2?13:5;
                for(const i of [-13,13])a.r(i,-14,2,15,ink).vl(i,-13,14,wood);
                a.hl(-17,-13,35,ink).px(-17,-13,rim).px(17,-13,rim);
                for(let i=0;i<count;i++){
                    const u=round((i-count/2)*step);
                    a.r(u,-12,step-1,9,ink).r(u+1,-11,step-3,7,paper)
                      .hl(u+1,-11,step-3,rim).r(u+1+sway,-6,step-3,3,paper).px(u+1,-12,copper);
                    if(count===2)a.line(u+1,-10,u+6,-7,wood).line(u+6,-7,u+10,-10,wood).r(u+5,-8,2,2,copper);
                }}break;
            case 'jar':case 'mint':
                a.ell(0,-5,7,6,ink).ell(0,-5,6,5,wood).r(-7,-10,14,4,copper).hl(-7,-10,14,rim).line(1,-9,-1,-6,ink).line(-1,-6,1,-4,ink);
                for(const u of [-4,0,4]){
                    a.line(u,-9,u+sway,-15,'#306643').ell(u+sway,-16+u%3,3,2,'#498544')
                     .hl(u+sway-2,-17+u%3,3,'#b1d05c');
                }
                if(key==='jar')a.r(-8,-21,16,12,'#82f6ef52').vl(-8,-21,12,paper).hl(-8,-21,16,steel).vl(7,-21,12,steel).hl(-6,-20,5,paper);
                break;
            case 'belt':case 'lidded':case 'bowls':
                for(const u of [-8,0,8])a.ell(u,-2,5,3,ink).ell(u,-3,4,3,u?paper:jade).hl(u-4,-1,9,rim).px(u+1,-5,wood);
                if(key==='lidded')a.hl(-4,-6,9,ink).hl(-1,-7,3,rim);
                if(key==='belt')a.ell(8,-12,4,8,ink).ell(8,-12,3,6,wood).ell(8,-11,2,5,ink);
                break;
            case 'tin':case 'knot':case 'phones':
                a.r(-9,-8,18,10,ink).r(-8,-7,16,8,steel).hl(-9,-8,18,paper).hl(-8,-3,16,jade);
                if(key==='phones')a.ell(0,-14,7,6,ink).ell(0,-13,5,5,wood).r(-8,-13,5,7,ink).r(4,-13,5,7,ink)
                    .vl(-7,-12,4,rim).vl(7,-12,4,rim).line(8,-6,13,-3,ink);
                else if(key==='knot')for(const u of [-4,4])a.ell(u,-6,5,4,ink).ell(u,-6,4,3,rim).ell(u,-6,3,2,wood);
                else a.r(-5,-6,10,5,paper).hl(-4,-4,7,copper);
                break;
            case 'oar':case 'broken':
                if(key==='oar')a.line(-4,0,6,-25,ink).line(-3,0,7,-25,paper).poly([[-2,-10],[4,-8],[-1,0],[-7,-1]],steel)
                    .hl(-6,-1,6,paper).r(3,-16,9,5,'#db6b83').hl(5,-14,5,paper);
                else a.line(-10,-1,-4,-7,wood).line(-4,-3,8,-1,rim).hl(-10,0,4,ink).hl(-2,-1,10,wood);
                break;
            case 'lamp':case 'swing':
                {const k=key==='swing'?3*sway:0;
                a.ell(k,-5,21,9,'#ffc53138').line(0,-26,k,-16,ink).r(k-4,-16,9,12,ink).r(k-3,-14,7,8,rim)
                  .r(k-1,-14,3,8,paper).hl(k-5,-16,11,steel).hl(k-4,-5,9,wood);}break;
        }
        g.restore();
    }

    // Short, optional remarks are tied to two people on screen. They use
    // neither story time nor the dialogue slot. No hint about locked paths.
    function remark(g,c,x,y,line){
        if(!line||quiet()||!Game.set.names||!Game.set.notices||c.dialog||c.activity||c.notice>0||c.near||c.watch||c.show||c.trip||c.low||c.game||c.speed)return;
        const w=Txt.width(line)+13,u=round(x-w/2),v=round(y-57);
        if(u<8||u+w>Game.VW-8||v<52||v>Game.VH-70)return;
        const a=pa(g);
        a.r(u,v,w,17,'#161e33ec').hl(u+3,v,w-6,'#b69561').poly([[x-3,v+16],[x+3,v+16],[x,v+20]],ink);
        GizaArrival.label(g,line,x,v+2,paper,'center',w-8);
    }
    function scene(g,key,c,cx,cy){
        const a=pa(g),t=quiet()?0:key==='start'?Game.time:c.t;
        if(key==='start'){
            if(!Game.map?.outdoor||!area().giza)return;
            const f=Story.s?.flags||{};
            // Three places set at the edge of the mess rug. Folded wages
            // replace the empty pay tray only after the handover.
            const X=602-cx,Y=946-cy;
            if(X>-35&&X<Game.VW+36&&Y>-8&&Y<Game.VH+42){
                g.save();
                if(hypot(Game.player.x-602,Game.player.y-946)<25)g.globalAlpha*=.2;
                a.ell(X,Y,18,3,'#1c102a50').r(X-15,Y-10,30,11,ink).r(X-14,Y-9,28,9,wood).hl(X-14,Y-9,28,rim)
                    .hl(X-14,Y-4,28,ink).r(X-2,Y-6,5,4,rim);
                if(f.payroll==='paid'||f.payroll==='confronted')stillLife(g,X,Y-11,'wages',t);
                else if(f.payroll==='delayed')stillLife(g,X,Y-10,'paper',t);
                else stillLife(g,X,Y-10,'bowls',t);
                g.restore();
            }
            return;
        }
        if(c.room){
            if(c.inset)return;
            let k='',x=108,y=158;
            if(key==='voyage'){
                k=aftermath(c);if(k){const [u,v]=Voyage.points(c).exhibit;x=u+25;y=v-4;}
            }else if(key==='cairo'){
                if(c.room==='wedding'&&c.f.ch2_wedding)k='bowls';
                if(c.room==='library'&&c.f.ch2_reader)k='paper';
                if(c.room==='lab'&&c.f.ch2_scan)k='pins';
            }else if(key==='alex'){
                if(c.room==='survey'&&c.f.ch3_scrolls==='report')k='paper';
                if(c.room==='launch'&&c.f.ch3_dina)k='paper';
                if(c.room==='boat'&&c.f.ch3_dive_boat)k='knot';
                if(c.room==='market'&&c.f.ch3_dive_boat==='sabri')k='coins';
            }
            if(k&&hypot(c.x-x,c.y-y)>21)stillLife(g,x,y,k,t);
        }
    }

    return {startActor,aftermath,remark,counter,pose,wind,dust,face,scene,hand,beat};
})();
