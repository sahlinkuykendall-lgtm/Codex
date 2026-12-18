// The yellow carbon. The night clerk safeguards one press, never the
// payroll desk, the original safe, the printer, or the way out. A save
// returns outdoors, so a held lock, hiding pose and line of sight are
// local to this visit. Evidence, borrowed keys and damaged seals survive.
const GizaIntrusion=(()=>{
    const {round,min,max,abs,floor,hypot,sin,cos,PI}=Math;
    const ink='#171a31',night='#14273b',metal='#496382',rim='#a1c0cc',
        teal='#53d3cb',brass='#cf8441',gold='#ffcf72',paper='#fff2c9',red='#e95e47';
    const office='INT_FOREMAN',trailer='INT_TRAILER';
    const keyName='Blue-tagged key',order='Witness instructions';
    ITEM_INFO[keyName]={key:1,desc:'Lindqvist’s duplicate. A blue enamel tag matches the records press on the east wall of the site office.'};
    ITEM_INFO[order]={key:1,desc:'Instructions to the inventory team on a Vasse carbon. “Leave witness blank until after inventory.”'};
    const f=k=>sflag('trespass_'+k),set=(k,v)=>sflag('trespass_'+k,v);
    const live=()=>!sflag('ch1_complete');
    const vouched=()=>c1aHelped()||GizaMemory.cover()||sflag('vigil_note')||sflag('detail_stub')||f('heard');
    const leave={text:'Step away.'};
    const occupied=()=>!!(f('copy')||f('withdrawn'));
    const files=new WeakMap();
    let room,cover,working,elapsed,noise,delay,look;
    function reset(){
        room=cover=working=noise=null;
        elapsed=delay=0;look=false;
    }
    const hidden=()=>!!(cover&&room&&Game.map===room.map&&live());
    const busy=()=>hidden()||!!(working&&room&&room.map===Game.map&&live());
    function cabinet(a,w,h,locker){
        a.r(0,0,w,h,ink).r(1,1,w-2,h-4,metal).hl(2,1,w-4,rim)
         .r(2,2,w-4,4,locker?'#6a9596':'#7695b2').hl(1,6,w-2,ink)
         .r(1,7,w-2,h-10,locker?'#265865':'#394e70').vl(1,8,h-12,rim)
         .vl(w-3,7,h-10,night).hl(3,h-3,w-5,night);
        for(let i=3;i<w-4;i+=7)a.hl(i,4,4,'#ffffff22');
        if(locker){
            for(let x=3;x<w-6;x+=14){
                a.r(x,8,14,h-12,ink).r(x+1,9,12,h-14,'#407679')
                 .vl(x+1,10,h-16,'#69a099').hl(x+1,9,11,'#9bbcb0');
                for(let k=0;k<4;k++)a.hl(x+3,13+k*3,8,night).hl(x+4,14+k*3,7,'#5f938d');
                a.r(x+3,28,3,9,night).vl(x+4,29,6,gold).hl(x+3,h-11,8,night);
                for(let i=0;i<3;i++)a.px(x+6+i*2,40+i,metal);
            }
            a.hl(12,3,11,paper).hl(14,4,6,ink);
        }else{
            for(let i=0;i<3;i++){
                const y=9+i*11;
                a.r(4,y,w-8,11,ink).r(5,y+1,w-10,9,metal).hl(5,y+1,w-10,rim)
                 .r(8,y+3,10,5,brass).r(9,y+4,8,3,paper).hl(10,y+5,5,ink)
                 .r(21,y+4,10,4,night).hl(22,y+5,8,gold);
            }
            a.r(30,8,4,35,ink).vl(31,9,31,brass).hl(25,3,9,teal);
        }
    }
    function prop(m,id,label,x,y,w,d,h,paint){
        const [c,g]=mk(w,h);paint(pa(g),w,h);
        return World.addEnt(m,{x,y,w,d,id,script:id,label,
            spr:{c,ox:0,oy:d-h,solid:[0,0,w,d]}});
    }
    function enter(m){
        reset();
        if(![office,trailer].includes(m.key))return;
        if(files.has(m)){room=files.get(m);return;}
        room={map:m};files.set(m,room);
        if(m.key===trailer){
            prop(m,'trespass_hook','Key tray',273,98,28,11,21,(a,w,h)=>{
                a.r(0,0,w,h,ink).r(1,1,w-2,10,'#975340').r(3,2,w-6,8,'#452939')
                 .r(1,12,w-2,7,'#975340').hl(1,11,w-2,brass).hl(1,12,w-2,gold)
                 .vl(3,13,5,brass).r(10,14,8,3,ink).hl(11,15,6,teal);
            });
            return;
        }
        prop(m,'trespass_press','Records press',396,140,39,13,47,cabinet);
        prop(m,'trespass_locker','Coat locker',321,229,34,14,57,(a,w,h)=>cabinet(a,w,h,true));
        // The space between the two visitor chairs opens under the desk.
        World.addEnt(m,{x:211,y:165,w:23,d:8,id:'trespass_desk',label:'Under the desk',script:'trespass_desk'});
        const id='trespass_clerk';
        LOOKS[id]={skin:5,top:CLOTH.ochre,topKind:'jacket',legs:CLOTH.navy,head:'cap',headCol:CLOTH.navy,face:'glasses'};
        CAST[id]=id;
        const e=World.addEnt(m,{id,script:id,label:'Raouf · records',ghost:true,x:318,y:98,w:0,d:0,sortY:98,
            person:{sheet:personSheet(LOOKS[id]),dir:DIR.down,frame:0}});
        m.people.push(e);room.clerk=e;
        patrol();
    }
    function patrol(){
        // Down to the coat locker, across to check the red seal, then
        // back to copying numbers. A noise buys one unbroken interval.
        const e=room.clerk,t=elapsed%16;
        const fraction=min(1,t/4,max(0,(11-t)/4));
        const motion=!noise&&(t<4||(t>7&&t<11));
        if(!noise)e.y=e.sortY=round(98+93*fraction);
        e.person.dir=noise?DIR.left:t<4?DIR.down:t<7?DIR.right:t<11?DIR.up:t<13?DIR.right:DIR.left;
        e.person.action=motion?'walk':'idle';
        e.person.pose=motion?floor(fraction*22)%12:0;
        e.person.stepping=motion;
        e.person.frame=motion?[1,0,2,0][floor(fraction*12)%4]:0;
        room.watching=e.person.dir===DIR.right;
    }
    function hide(kind){
        if(!room||room.map.key!==office||!live())return;
        room.map.searchFiles=false;
        cover={kind,time:0};look=false;
        Game.target=null;
        Sfx.tone(141,.13,'triangle',.045);
    }
    // This local distraction is a pebble against the metal fan housing.
    // F in every other situation still belongs to the existing throw system.
    function divert(){
        if(delay>0)return;
        noise={left:sflag('night_rattle')?7:5.4};
        delay=noise.left+4;
        Sfx.tone(473,.14,'triangle',.045);
    }
    function begin(method){
        working={method,progress:0,notice:0,ready:false};
        Game.target=null;
    }
    function released(){
        working=null;cover=null;look=false;
    }
    function step(dt,I){
        if(!room||room.map!==Game.map||Game.map.key!==office)return false;
        if(!live()){released();return false;}
        if(!noise)elapsed+=dt;
        delay=max(0,delay-dt);
        if(noise&&(noise.left-=dt)<=0)noise=null;
        patrol();
        const p=Game.player,moved=Game.keys.up||Game.keys.left||Game.keys.right||Game.keys.down;
        const close=hypot(p.x-413,p.y-150)<69;
        if((working||cover||close)&&I.pebble){
            divert();I.pebble=false;patrol();
        }
        if(cover){
            if(moved||I.back){released();return false;}
            if(I.ok)look=!look;
            cover.time+=dt;
            if(look&&cover.time>3.5&&!f('heard')&&!noise){
                set('heard',true);
                storyNote('A name for later','I heard Raouf repeat the order into the phone. He was told to collect a witness signature after the search. I can ask to see the instructions.');
                cover.call=cover.time+5;
                Sfx.tone(370,.08,'triangle',.036);
            }
            return true;
        }
        if(!working)return false;
        if(moved||I.back||!close){released();return false;}
        if(!Game.keys.act||I.ok)working.ready=true;
        if(!working.ready)return true;
        // A glance at a shut press is harmless. Only a hand on the lock
        // attracts attention. Releasing it holds the pins where they are.
        const engaged=Game.keys.act;
        const seen=room.watching&&engaged;
        if(seen)working.notice=min(1,working.notice+dt*(GizaNight.quiet() ? .75 : 1.35));
        else working.notice=max(0,working.notice-dt*1.3);
        if(working.notice>=1){
            set('caught',true);released();Sfx.tone(172,.18,'triangle',.06);
            startDialogue('trespass_stopped');return true;
        }
        const before=working.progress;
        if(engaged&&!room.watching)working.progress=min(1,before+dt/(working.method==='key' ? .65 : 2.4));
        if(floor(before*3)!==floor(working.progress*3))Sfx.tone(310+round(working.progress*180),.09,'triangle',.04);
        if(working.progress>=1){
            set('access',working.method);released();startDialogue('trespass_read');
        }
        return true;
    }
    function archive(method){
        if(occupied())return;
        set('copy',method);
        if(method==='kept')pocket(order);
        if(f('access')!=='permit'&&(method==='kept'||!hasItem('Conservation wax')))set('seal',true);
        sflag('vasse_named',true);
        storyNote('A witness to what?',(method==='photo'?'I photographed':'I kept')+' the instructions in Raouf’s press. “Leave witness blank until after inventory.”'+
            (f('seal')?' A torn seal and my fingerprints on the brass.':f('access')==='permit'?' Raouf countersigned my request.':' A dab of Hana’s wax closed the seal.'));
        skillXP('investigation',6);
    }
    scene('trespass_hook',{speaker:'System',text:()=>f('surrendered')?'The tray is empty. Raouf has the key.':f('key')?
        'A narrow line of clean wood marks the place where the duplicate lay.':
        'An enamel tag on the ring reads RECORDS • SITE OFFICE. Lindqvist keeps his duplicate in a tray by the bunk.',
        get choices(){
            const c=[];
            if(f('key'))c.push({text:'Return the key to its place.',onSelect:()=>{set('key',false);set('returned',true);dropItem(keyName);}});
            else if(live()&&!occupied()&&!f('surrendered'))c.push({text:'Steal the duplicate.',onSelect:()=>{
                if(f('key'))return;
                set('key',true);pocket(keyName);
                if(!f('borrowed'))storyNote('Blue enamel','Lindqvist kept a duplicate key for the records press in the site office. The pale strip in the tray may give me away.');
                set('borrowed',true);
            }});
            return c.concat(leave);
        }});
    const clerk='Raouf';
    scene('trespass_clerk',{speaker:clerk,text:()=>!live()?'“That’s my last shift. I’m putting the book away.”':
        f('withdrawn')?'“They took the file. I signed for the empty drawer.”':
        sflag('vigil_returned')?'“The sheet is back. They made me chain up the press anyway.”':
        f('copy')==='kept'?'“A whole sheet gone. Do you know whose name they put beside the loss?”':
        f('copy')&&f('seal')?'“Someone broke the seal. They want me to initial every page now.”':
        f('copy')?'“I’m keeping the yellow pages in order. Every one of them.”':
        f('permit')?'“The blue tag on the right. You can check the yellow carbon here.”':
        f('caught')?'“Back again? If you have a reason to see that file, tell me.”':
        '“Two signatures on every inventory. The director and a witness. I count them before I put the file away.” He checks the press. “They sent me the instructions in a sealed envelope.”',
        get choices(){
            const c=[];
            if(live()&&f('copy')==='kept'&&!sflag('vigil_returned')&&hasItem(order))
                c.push({text:'Give back the missing page. Keep your notes.',nextScene:'vigil_return',onSelect:()=>{
                    sflag('vigil_returned',true);dropItem(order);
                    storyNote('An amended entry','Raouf reported the missing sheet found. My copy of its instructions stays in my notes.');
                }});
            if(live()&&!occupied()&&!f('permit')){
                if(vouched())c.push({text:f('heard')?'“I heard that call. Can we read the order together?”':sflag('vigil_note')||sflag('detail_stub')?'Ask him to compare the two boxes on the yellow slip.':'Ask him to check your name with the crew.',
                    nextScene:'trespass_permission'});
                c.push({text:'“Who else has the key?”',nextScene:'trespass_key_tip'});
            }
            return c.concat(leave);
        }});
    scene('vigil_return',{speaker:clerk,text:'Raouf checks both sides twice. “Found between the drawers,” he says into the phone. “Cancel the alert on the courier bands.” He keeps his hand on the receiver until you’re out of earshot.',choices:[leave]});
    scene('trespass_permission',{speaker:clerk,text:'He takes out the visitors’ register. “If I let you look, they’ll see my initials next to your name. Take a picture if you must. Leave the carbon where you find it.”',
        choices:[{text:'Sign in for a supervised inspection.',onSelect:()=>{set('permit',true);GizaNight.hint('Raouf unlocks the records press on the east wall.',4);}},leave]});
    scene('trespass_key_tip',{speaker:clerk,text:'“Dr Lindqvist. He keeps losing things, so I tied that big blue tag to his key. If you need permission, ask the men on the payroll to vouch for you.”',choices:[leave]});
    scene('trespass_locker',{speaker:'System',text:'A row of empty hooks above an old pair of shoes. The upper vents face the records press.',
        choices:[{text:'Step inside. Listen through the vents.',when:live,onSelect:()=>hide('locker')},leave]});
    scene('trespass_desk',{speaker:'System',text:'Two chairs screen the space under the desk. Through the chair legs you can see the clerk’s shoes.',
        choices:[{text:'Get under the desk.',when:live,onSelect:()=>hide('desk')},leave]});
    scene('trespass_press',{speaker:'System',text:()=>f('withdrawn')?'A red transfer docket covers the lock. The sealed packet has gone to dispatch.':
        sflag('vigil_returned')?'The sheet is back under the spare chain. Raouf’s initials are on the tape.':
        f('copy')==='kept'?'A spare chain and a pale rectangle where the yellow sheet used to lie.':
        f('seal')?'A second chain runs through the handle. Raouf has put his initials on a new strip of tape.':
        f('copy')?'The yellow sheet is still in place. My photograph is in the casebook.':
        !live()?'The records are sealed for the morning shift.':f('permit')?'Raouf turns his key and waits by the press.':
        'A blue tag and a paper seal. Raouf checks the lock on each round. You can ask him for permission or try it out of sight. The inspection kit holds lock picks. [K]',
        get choices(){
            const c=[];
            if(live()&&!occupied()){
                if(f('permit'))c.push({text:'Read the carbon with Raouf.',onSelect:()=>set('access','permit'),nextScene:'trespass_read'});
                else{
                    if(f('key'))c.push({text:'Try Lindqvist’s key while Raouf looks away.',onSelect:()=>begin('key')});
                    if(GizaTrace.has('picks'))c.push({text:'Use the picks when Raouf turns.',onSelect:()=>begin('picks')});
                    c.push({text:'Look for a place to wait.',nextScene:'trespass_cover'});
                }
            }
            return c.concat(leave);
        }});
    scene('trespass_cover',{speaker:'System',text:'There’s space under the desk and a vent in the coat locker. Either gives a view of his rounds. One pebble against that fan would make a racket.',choices:[leave]});
    scene('trespass_read',{speaker:'System',text:'On Vasse stationery, under “Director’s tent”. The top sheet is missing. On the carbon you can still read “Leave witness blank until after inventory.”\n\nThere’s no name. Someone expected to fill it in later.',
        get choices(){
            const c=[{text:f('access')==='permit'?'Photograph it in Raouf’s presence.':hasItem('Conservation wax')?'Photograph it. Close the seal with Hana’s wax.':'Take a photograph. Leave the torn seal.',onSelect:()=>archive('photo')}];
            if(f('access')!=='permit')c.unshift({text:'Take the carbon. The missing page will show.',onSelect:()=>archive('kept')});
            return c;
        }});
    scene('trespass_stopped',{speaker:clerk,text:'A pencil taps the brass just above your hand. “They’ll say I let you in.” His voice drops. “Give me one good reason to leave that envelope here.”',
        get choices(){
            const c=[];
            if(vouched())c.push({text:'Tell him what you know. Ask to sign the book.',nextScene:'trespass_permission'});
            if(f('key'))c.push({text:'Hand over the stolen duplicate.',onSelect:()=>{dropItem(keyName);set('key',false);set('surrendered',true);},nextScene:'trespass_forgiven'});
            c.push({text:'Back off. Let him send the packet away.',onSelect:()=>{
                set('withdrawn',true);storyNote('Sealed transfer','Raouf caught me at the press and sent the sealed packet to dispatch. The desk and payroll records remain open.');
            }});
            return c;
        }});
    scene('trespass_forgiven',{speaker:clerk,text:'He pockets the duplicate. “I’ll return this to Dr Lindqvist. If anyone asks, it was under his bunk.”',choices:[leave]});
    function marker(a,x,y,color){
        a.ell(x,y,4,3,ink).ell(x,y,3,2,color).px(x,y,ink).px(x+1,y-1,paper);
    }
    function draw(g,m,cx,cy){
        if(!room||room.map!==m)return;
        const a=pa(g),x=396-cx,y=106-cy;
        if(m.key===trailer){
            const k=282-cx,t=93-cy;
            if(f('key')||f('surrendered'))a.hl(k-3,t,16,'#936150').hl(k-2,t-1,11,'#835144');
            else a.ell(k,t,3,3,gold).ell(k,t,2,2,ink).hl(k+3,t,9,gold)
                .vl(k+9,t,3,gold).vl(k+11,t,2,gold).r(k-5,t-2,4,4,teal);
            return;
        }
        a.r(x+9,y+12,13,4,(f('copy')==='kept'&&!sflag('vigil_returned'))||f('withdrawn')?night:gold).hl(x+10,y+13,8,ink)
            .r(x+28,y+21,8,7,ink).r(x+29,y+22,6,5,'#2d70b2').hl(x+30,y+22,4,teal)
            .vl(x+31,y+24,2,gold);
        if(f('withdrawn')||f('seal')){
            // A second chain and a signed closure strip on the press.
            for(let i=0;i<10;i++){
                const u=x+1+i*4,v=y+18+round(8*sin(i/9*PI));
                a.ell(u,v,3,2,ink).hl(u-2,v-1,5,rim).px(u+2,v,paper);
            }
            a.r(x+10,y+25,18,9,ink).r(x+11,y+26,16,7,paper).hl(x+12,y+27,13,red)
             .hl(x+14,y+29,8,ink).line(x+20,y+31,x+25,y+29,brass);
        }else{
            a.ell(x+15,y+30,4,4,ink).ell(x+15,y+30,3,3,f('permit')?teal:red)
             .hl(x+14,y+28,3,gold).px(x+15,y+30,paper);
        }
        if(!live())return;
        const e=room.clerk,eyeX=round(e.x-cx),eyeY=round(e.y-cy-37);
        const observed=room.watching;
        if((working||cover&&look)&&!Dlg.active){
            const color=observed?red:teal;
            // Raouf watches a single lock. Never paint a danger zone on
            // public floor tiles or penalise walking through his eyeline.
            if(observed)for(let i=1;i<20;i++){
                const u=round(eyeX+(x+31-eyeX)*i/20),v=round(eyeY+10+(y+14-eyeY)*i/20);
                a.r(u-1,v,3,2,ink+'83').hl(u-1,v,2,gold);
            }
            marker(a,eyeX,eyeY,color);marker(a,x+32,y-7,color);
        }
        if(noise){
            const d=Game.set.motion?3:floor(noise.left*8)%4;
            for(let j=0;j<3;j++){
                const u=37-cx+j*5+d,v=196-cy;
                a.line(u,v-3,u+2,v,gold).line(u+2,v,u,v+3,gold);
            }
        }
        if(cover){
            const locker=cover.kind==='locker',u=(locker?331:221)-cx,v=(locker?202:133)-cy;
            a.r(u-5,v-1,10,3,ink).hl(u-4,v,2,teal).hl(u+1,v,2,teal);
        }
        if(Dlg.active||(!cover&&!working))return;
        const label=working?(!working.ready?'Release Space to begin':observed?'Release  ·  Raouf is watching':'Hold Space  ·  '+(working.method==='key'?'Turn key':'Set pins')):
            !look?'Hidden  ·  Space to peek':observed?'Peeking  ·  He sees the lock':'Peeking  ·  Clear';
        const detail=(delay>0?'F  '+Math.ceil(delay)+'s':'F  Distract')+'     Move to '+(working?'stop':'leave');
        const w=min(Game.VW-10,max(Txt.width(label),Txt.width(detail))+22);
        const topLines=Txt.wrap(label,w-15),lowLines=Txt.wrap(detail,w-15);
        const call=cover&&cover.call>cover.time?Txt.wrap('Raouf on the phone  “You want me to find a witness afterwards?”',w-15):[];
        const h=14+12*(topLines.length+lowLines.length+call.length)+(working?8:0);
        // Leave the exit diamond and the two rear-wall HUD strips clear.
        const u=6,v=max(28,Game.VH-h-(w+18<Game.VW/2?7:46));
        a.r(u,v,w,h,ink).r(u+1,v+1,w-2,h-2,night).hl(u+3,v,w-6,brass);
        let row=v+4;
        for(const s of topLines){
            Txt.draw(g,s,u+8,row,{col:observed&&(working||look)?'#ff9a79':teal});row+=12;
        }
        if(working){
            a.r(u+8,row+1,w-16,4,metal).r(u+8,row+1,round((w-16)*working.progress),4,gold);
            for(const i of [1,2])a.vl(round(u+8+(w-16)*i/3),row,6,ink);
            a.hl(u+8,row+6,round((w-16)*working.notice),red);
            row+=8;
        }
        for(const s of call){Txt.draw(g,s,u+8,row+1,{col:gold});row+=12;}
        for(const s of lowLines){Txt.draw(g,s,u+8,row+2,{col:paper});row+=12;}
    }
    function departure(lines){
        if(sflag('vigil_returned'))lines.push('Raouf found his missing page. You still have the wording in your notes.');
        else if(f('copy')==='kept')lines.push('Raouf counts the sheets again. The missing yellow page is in my pocket.');
        else if(f('seal'))lines.push('A chain crosses the records press. I still have a photograph of the instructions.');
        else if(f('copy')&&f('permit'))lines.push('Raouf and I signed one register together. I can prove who saw the inventory order.');
        else if(f('withdrawn'))lines.push('Raouf sends a sealed packet away with the morning dispatch.');
    }
    return {prepare:reset,enter,step,draw,hidden,busy,departure};
})();
