// The yellow copy. The search and the short walk to the car run on the
// same clock as the rest of the night. A save never needs a timer or a
// running cutscene to resolve an encounter.
const GizaVigil=(()=>{
    const {min,max,round,floor,sin,cos,hypot,abs,PI}=Math;
    const ink='#0b1327',lapis='#233351',brass='#e5a455',paper='#ffecbb',mint='#73eadb';
    const F=()=>Story.s.flags;
    const live=()=>!F().ch1_complete&&!F().codex;
    const active=()=>live()&&F().lena_event==='searching';
    const tailing=()=>!!(F().vigil_tail_at&&live()&& !F().vigil_tail_lost&&!F().vigil_tail);
    const route=[[1197,883],[1235,884],[1264,907],[1287,938],[1337,954],[1358,984],[1361,1035]];
    const length=route.slice(1).map(([x,y],i)=>hypot(x-route[i][0],y-route[i][1]));
    const stop=length.reduce((a,b)=>a+b,0);
    let camp,windowEdge,runner,reel=null;
    const reduce=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    const still=()=>Game.set.motion===1||reduce;
    function prepare(m){
        camp=m;reel=null;
        // An open stitch just below the western pane. No obstacle is added.
        windowEdge=World.addEnt(m,{id:'vigil_seam',x:988,y:855,w:32,d:10,label:'Canvas seam',script:'vigil_seam',gone:true});
        const jacket=m.people.find(e=>e.id==='c1a_lenaman2');
        runner=World.addEnt(m,{id:'vigil_runner',x:0,y:0,w:0,d:0,gone:true,ghost:true,
            label:'Yellow envelope',script:'vigil_near',person:{...jacket.person,dir:DIR.right,frame:0}});
    }
    function sync(){
        const f=F();
        windowEdge.gone=!live()||!(active()||f.lena_event==='coming'||f.lena_missed&&!f.vigil_paper);
        windowEdge.script=active()?'vigil_watch':f.lena_missed?'vigil_scrap':'vigil_seam';
        windowEdge.label=active()?'Watch through seam':f.lena_missed?'Torn yellow paper':'Loose canvas';
        runner.gone=!tailing();
        if(!runner.gone)position();
    }
    function enter(){sync();}
    function advance(){
        const f=F(),now=Story.s.clock;
        if(!live()){
            if(f.vigil_tail_at)delete f.vigil_tail_at;
            sync();return;
        }
        const arrival=f.lena_arrive_at||clockAt(0,8);
        if(f.lena_event==='coming' && now>=clockAt(0,1) && !f.vigil_sms){
            f.vigil_sms=true;
            if(now<arrival+90&&!(Story.s.messages||[]).some(x=>x.from==='Unknown number'&&x.text.includes('Stay in your tent')))
                storyMessage('Unknown number','Stay in your tent tonight, Doctor. Whatever you hear.');
        }
        if(f.lena_event==='coming'&&now>=arrival){
            f.lena_event='searching';
            f.lena_until=arrival+90;
            if(now<f.lena_until){
                task('lena','Torches at Miriam’s tent. There’s a loose seam below the west window.');
                if(Game.map.key==='INT_TENT'){
                    startDialogue('vigil_watch');
                }else Toast.show('Torchlight behind the canvas of Miriam’s tent.',4);
            }
        }
        if(f.lena_event==='searching'&&now>=min(f.lena_until||arrival+90,CLOCK_END)){
            c1aLenaLeave(true);
        }
        if(f.vigil_tail_at && now-f.vigil_tail_at>=15)lose();
        sync();
    }
    function finish(missed){
        const f=F();
        if(!f.vigil_route)f.vigil_route=missed?'absent':f.lena_log?'register':f.lena_knocked?'caught':
            f.lena_photos?'photo':f.lena_overheard?'listen':'confront';
        if(f.lena_log)f.vigil_note=true;
        f.vigil_tracks=true;
        sync();
    }
    // A scan of an actual gate entry, a torn stub and a verbal order
    // support different conclusions. None supplies the key to the store.
    function receipt(){
        const f=F();
        if(f.vigil_guard)return;
        f.vigil_guard=true;
        storyMessage('Farouk','00:08. Three visitors. I counted them at the barrier myself. My copy stays in the gate book.');
        storyNote('The gate clock','Farouk logged the search party at 00:08. He will put his name to it.');
    }
    function choose(route){
        if(!active())return;
        const f=F(),inside=Game.map.key==='INT_TENT';
        f.vigil_route=route;
        if(route==='tail'){
            f.vigil_tail_at=Story.s.clock;
            storyNote('Out of the tent','One of the men is carrying a yellow envelope east to the Land Cruiser. I can follow him on foot.');
            GizaNight.hint('Follow the envelope east. Let him get to the car first.',5);
            if(inside)Game.goOutside();
        }else if(route==='guard'){
            receipt();f.met_farouk=true;
            rel('workmen',3,true);
        }else if(route==='divert'){
            f.vigil_note=f.vigil_divert=true;
            f.vigil_lantern=true;
            GizaSoundscape.cue('alarm');
            storyNote('The broken lantern','A yellow inventory sheet blew out. DIRECTOR PRESENT. 23:45. The date is Wednesday. The two signatures are missing. Someone has lashed the lantern upright with wire.');
        }else if(route==='window'||route==='inside'){
            f.vigil_window=f.vigil_note=true;
            storyNote(inside?'Behind the rug':'At the seam','A yellow slip headed DIRECTOR PRESENT at 23:45. The woman wanted both the director and witness lines left blank. J opens my casebook.');
            filmStart(route);
        }
        c1aLenaLeave(false);
    }
    function lose(){
        const f=F();if(!f.vigil_tail_at)return;
        delete f.vigil_tail_at;f.vigil_tail_lost=true;
        storyNote('Out of the tent','The car has gone. Whoever took the envelope with them left two deep tyre tracks in the sand.');
        if(Game.map===camp&&hypot(Game.player.x-1350,Game.player.y-995)<310)GizaNight.hint('The car has pulled away.',3);
        sync();
    }
    function position(){
        const elapsed=2*(Story.s.clock-F().vigil_tail_at);
        let n=max(0,elapsed-.65)*41,i=0;
        const atCar=n>=stop;
        if(n>stop)n=stop;
        const stride=n;
        while(i<length.length-1&&n>length[i])n-=length[i++];
        const [x,y]=route[i],dx=route[i+1][0]-x,dy=route[i+1][1]-y;
        runner.x=x+dx*n/length[i];runner.y=runner.sortY=y+dy*n/length[i];
        runner.person.dir=atCar||dx>=dy?DIR.right:DIR.down;
        runner.person.stepping=!atCar&&n>0;
        runner.person.frame=atCar?0:[0,1,0,2][floor(stride/10)%4];
        runner.script=atCar?'vigil_car':'vigil_near';
        return atCar;
    }
    function step(dt){
        if(!tailing()||Game.map!==camp||GizaTransit.riding()||Detector.dig)return;
        const p=Game.player,f=F(),d=hypot(p.x-runner.x,p.y-runner.y);
        if(runner.script==='vigil_car'){
            if(d<74)startDialogue('vigil_car');
            else if(!f.vigil_parked){f.vigil_parked=true;GizaNight.hint('The engine is running. Get close enough to listen.',4);}
        }else if(d<28){
            f.vigil_risk=(f.vigil_risk||0)+dt*(Game.keys.sneak ? .45 : 1);
            if(f.vigil_risk>=1.1)startDialogue('vigil_near');
        }else f.vigil_risk=max(0,(f.vigil_risk||0)-dt);
    }
    function complete(heard){
        if(!tailing())return;
        const f=F();
        if(heard){
            f.vigil_tail=f.vigil_note=true;
            storyNote('Out of the tent','The man at the car asked which director. “Put the new director down.” They wanted my name on tonight’s inventory.');
            GizaSoundscape.cue('car');
            delete f.vigil_tail_at;
        }else{
            lose();f.vigil_made=true;
            storyNote('Out of the tent','I got too close. The man put the envelope inside his coat. I never saw the writing on it.');
        }
        sync();storySync();
    }
    function tracks(g,m,cx,cy){
        if(m!==camp||!F().vigil_tracks||tailing()||cx>1520||cx+Game.VW<1370)return;
        const a=pa(g);
        for(const side of [-10,10])for(let j=0;j<32;j++){
            const x=1375+j*5-cx,y=1044+side+round(max(0,j-12)**2*.13)-cy;
            a.line(x,y,x+2,y+2,'#2c193856').line(x+2,y+2,x+4,y,'#2c193865')
             .hl(x,y+3,3,'#f8ca8140');
        }
    }
    function draw(g,m,cx,cy){
        if(m!==camp)return;
        const f=F(),a=pa(g),t=still()?0:Game.time;
        if(!windowEdge.gone){
            const x=1004-cx,y=843-cy;
            if(active()){
                const u=round(7*sin(t*1.45));
                a.r(x-11,y-7,23,17,'#4a2635aa').r(x-10,y-6,21,14,'#ed964caf')
                 .ell(x+u,y-2,3,4,ink).ell(x+u,y+4,5,4,ink)
                 .hl(x-11,y,23,'#713733').vl(x,y-7,16,'#784036');
                const l=round(28*sin(t*1.55));
                a.poly([[x-8,y+10],[x+9,y+10],[x+20+l,y+47],[x-21+l,y+47]],'#ffd87736');
            }
            a.hl(x-6,y+13,14,ink).hl(x-5,y+14,11,paper);
            if(f.lena_missed)a.r(x-3,y+14,8,7,brass).hl(x-2,y+16,5,ink).hl(x-2,y+18,3,ink);
        }
        if(f.vigil_lantern){
            const x=947-cx,y=876-cy;
            for(let i=0;i<4;i++)a.line(x-4,y+i*2,x+4,y+i*2+3,i%2?ink:'#b6ae91');
        }
        if(!runner.gone){
            const x=round(runner.x)-cx,y=round(runner.y)-cy;
            a.r(x-10,y-15,10,8,ink).r(x-9,y-14,8,6,'#ffcd55')
             .line(x-9,y-14,x-5,y-11,'#ad632f').line(x-5,y-11,x-2,y-14,'#ad632f');
            if(f.vigil_risk>0&&runner.script!=='vigil_car'){
                a.r(x-12,y-42,24,4,ink).r(x-11,y-41,round(22*min(1,f.vigil_risk/1.1)),2,'#ff9578');
            }
            if(!Dlg.active)for(let i=0;i<3;i++)a.hl(x-3+i,y-47+i+round(sin(t*3)),7-i*2,brass);
        }
    }
    function extend(key,ch){
        const f=F();
        if(!live())return;
        if(key==='c1a_lena')ch.push({text:'Look through the split in the west window.',nextScene:'vigil_watch'});
        if(key==='c1a_farouk'&&!f.vigil_guard){
            if(active())ch.splice(-1,0,{text:'“Miriam’s tent. Get the gate book out.”',nextScene:'vigil_warn'});
            else if(!f.lena_event&&!f.vigil_tip)ch.splice(-1,0,{text:'“How do I reach you after lights out?”',nextScene:'vigil_phone'});
        }
        if(key==='c1a_lena_seen'&&!c1aHelped()&&GizaRounds.trust?.())
            ch.push({text:'Call for the relief watch to send the register.',nextScene:'c1a_lena_witnesses'});
        if(key==='c1a_lena_confront'&&f.trespass_copy)
            ch.push({text:'“I’ve seen your order. The witness line stays blank.”',nextScene:'vigil_order'});
    }
    function departure(lines){
        const f=F();delete f.vigil_tail_at;
        if(f.vigil_help)lines.push('Fikri backed you at the '+f.vigil_help.toLowerCase()+'. His entry remains in the watch book.');
        if(f.vigil_tail)lines.push('The new director. In the car, you finally understood which name belonged in the empty box.');
        else if(f.vigil_guard)lines.push('Farouk keeps one finger in the gate book. Three visitors at 00:08.');
        else if(f.vigil_made)lines.push('The man in the dark jacket recognises you at the gate. He closes his coat over the envelope.');
        else if(f.vigil_window)lines.push('The woman’s order stays with you. Leave both lines blank.');
        else if(f.vigil_divert)lines.push('The old lantern stands straight again. A loop of wire holds it up.');
    }
    scene('vigil_phone',{speaker:'Uncle Farouk',text:'He copies the gate number onto the inside of your appointment letter. “One ring. I’ll call back.”\n\nHe pinches a fold of his sleeve. “If you see the light on in her tent, the canvas has come loose under the west window. Mind your shadow.”',
        choices:[{text:'Save the number.',onSelect:()=>{sflag('vigil_tip',true);sflag('met_farouk',true);storyNote('One ring','Farouk has the gate book. From the loose seam on the west side of Miriam’s tent I can ring him quietly.');}}]});
    scene('vigil_seam',{speaker:'System',text:'The stitching below the window has torn. A strip of moonlight falls across the desk. A car door slams, down on the road.',
        choices:[{text:'Wait in the lee of the tent.',onSelect:()=>clockAdvance(max(0,clockAt(0,8)-Story.s.clock))},{text:'Keep moving.'}]});
    scene('vigil_watch',{speaker:'System',
        text:()=>Game.map===camp?'A strip of canvas beats against the sill. Through the gap, a yellow envelope slides across Miriam’s desk. The woman by the door holds up two fingers. A man takes out a pen.':
            'A key turns. You have time to get behind the hanging rug. From there you see a man set a yellow envelope on the desk. A woman tells him to take out a pen.',
        get choices(){
            const inside=Game.map!==camp;
            return [
                {text:inside?'Hold still behind the rug. Listen.':'Watch through the gap.',nextScene:'vigil_look'},
                {text:'Step out and confront them.',nextScene:'c1a_lena_confront'},
                {text:F().vigil_tip?'Give Farouk one ring.':'Call the gate. Ask for Farouk.',nextScene:'vigil_warn'},
                {text:'Wait for the envelope to leave. Follow it.',nextScene:'vigil_follow'},
                {text:'Pull the guy rope. Tip the lamp.',nextScene:'vigil_noise'},
                {text:inside?'Slip through the back and leave quietly.':'Back away from the window.',onSelect:()=>{if(inside)Game.goOutside();}}
            ];
        }});
    scene('vigil_look',{speaker:'System',text:'The man holds the paper to the light. You can just make out a time in the corner.',
        choices:[{text:'Stay low.',onSelect:()=>choose(Game.map===camp?'window':'inside')}]});
    scene('vigil_warn',{speaker:'Uncle Farouk',text:()=> (Game.talkId==='c1a_farouk'?'He turns the register towards you.':'Farouk answers in a whisper. His radio crackles.')+
        ' “They came through at eight past. Three people, one car. I’ll write it in ink.”\n\nThe gate bell rings twice. The search party packs up. Before they drive off, Farouk sends you a picture of the entry.',
        choices:[{text:'Keep his photograph.',onSelect:()=>choose('guard')}]});
    scene('vigil_follow',{speaker:'System',text:'The man with the envelope steps outside. Across the road, to the east, a Land Cruiser blinks its lights. He checks over his shoulder.',
        choices:[{text:'Follow on foot. Give him some space.',onSelect:()=>choose('tail')},{text:'Let him go.',onSelect:()=>{sflag('vigil_declined',true);c1aLenaLeave(true);}}]});
    scene('vigil_noise',{speaker:'System',text:'The lamp hits the sand. Oil flares along the rope. As the men stamp it out, a yellow sheet slides off the desk and catches under the flap.\n\nDIRECTOR PRESENT. 23:45. Neither box is signed. You slip it back before anyone looks up.',
        choices:[{text:'Remember the time.',onSelect:()=>choose('divert')}]});
    scene('vigil_car',{speaker:'System',text:'“Which director?” The man in the passenger seat pushes the yellow form back out through the window.\n\n“Put the new director down.”\n\nThe man outside flattens the form against the glass. The pen squeaks twice. He folds the sheet before you can read the name.',
        choices:[{text:'Make a note before the car leaves.',onSelect:()=>complete(true)}]});
    scene('vigil_near',{speaker:'System',text:'His shoes go quiet. He turns, looks at your face for a long second and buttons the envelope inside his coat. You let the car go.',
        choices:[{text:'Get clear of the road.',onSelect:()=>complete(false)}]});
    scene('vigil_scrap',{speaker:'System',text:'A corner of yellow paper caught in a broken stitch. The carbon on the back comes off on your thumb. “23:45. DIRECTOR PRESENT.” The date is Wednesday. Who was here at a quarter to twelve?',
        choices:[{text:'Keep the scrap.',onSelect:()=>{sflag('vigil_note',true);sflag('vigil_paper',true);sync();storyNote('A torn corner','The scrap in the tent seam says a director was here at 23:45. No name survives.');}},{text:'Leave it.'}]});
    scene('vigil_order',{speaker:'Lena Brandt',text:'“I wonder who gave you that.” She takes back her card and folds her yellow copy into quarters. “You’ll need somebody who actually saw us here.”',
        choices:[{text:'“Farouk keeps a record.”',nextScene:'vigil_warn',onSelect:()=>{sflag('met_lena',true);sflag('vasse_named',true);}},
            {text:'Stay and demand an entry in the register.',nextScene:'c1a_lena_witnesses',when:()=>c1aHelped()||GizaRounds.trust?.()},
            {text:'Let her leave.',nextScene:'c1a_lena_out',onSelect:()=>{sflag('met_lena',true);sflag('vasse_named',true);}}]});
    // Two cuts: the tent through a split in the canvas, then the slip on
    // the desk. The decision is already recorded when the shot begins.
    const duration=8.6;
    function filmStart(route){
        const m=Game.maps.INT_TENT||buildRoom('INT_TENT',window.POKE_MAP,[1072,880]);
        GizaRooms.dress(m);GizaInteriors.dress(m);
        const [room,g]=mk(m.pw,m.ph);
        GizaInteriors.backdrop(g,m,0,0);
        for(const e of m.ents.filter(e=>e.spr).sort((a,b)=>a.sortY-b.sortY))
            g.drawImage(e.spr.c,e.x+e.spr.ox,e.y+e.spr.oy);
        const actors=['c1a_lena','c1a_lenaman1','c1a_lenaman2'].map(id=>{
            const e=camp.people.find(o=>o.id===id);
            return {id,person:{sheet:e.person.sheet},x:0,y:0};
        });
        reel={room,route,actors,t:0,buffer:mk(274,126),paused:false};
        GizaSoundscape.cue('watch');
    }
    function playing(){return !!reel;}
    function update(dt,I){
        const r=reel;
        if(I.menu&&!I.back)r.paused=!r.paused;
        if(!r.paused){
            if(r.t<3.68&&r.t+dt>=3.68)GizaSoundscape.cue('paper');
            if(r.t<7.34&&r.t+dt>=7.34)GizaSoundscape.cue('car');
            r.t+=dt;
        }
        if(r.t>=duration||I.back||(I.ok&&r.t>.25)){
            reel=null;startDialogue('vigil_summary');
        }
    }
    function pool(g,x,y,r,col){
        const grad=g.createRadialGradient(x,y,0,x,y,r);
        grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+'00');
        g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);
    }
    function figure(g,e,x,y,d,walk){
        e.x=x;e.y=y;e.person.dir=d;e.person.frame=walk?[1,0,2,0][floor(x/6)%4]:0;e.person.stepping=walk;
        pa(g).ell(x,y,12,4,'#0b1327aa');
        GizaArt.person(g,e,0,0);
    }
    function through(g,a,r,t){
        const move=min(1,max(0,t/2.05));
        const ease=move*move*(3-2*move);
        g.drawImage(r.room,-62-round(13*ease),-4);
        const l=round(42+ease*51),b=round(211-24*ease);
        a.r(0,0,274,126,'#0a143977');
        const fx=round(138+22*cos(t*1.74)),fy=round(54+10*sin(t*1.8));
        a.poly([[l+9,76],[fx-16,fy-6],[fx+14,fy+10]],'#fbc88948');
        pool(g,fx,fy,64,'#ffd67991');
        pool(g,172,36,32,'#ffcd6d8a');
        a.r(142,59,18,10,ink).r(143,59,16,8,'#ffc457').hl(145,61,8,'#954422').hl(145,65,11,paper);
        figure(g,r.actors[0],l,94,DIR.right,move<1);
        figure(g,r.actors[1],b,93,DIR.left,move<1);
        figure(g,r.actors[2],226,115,DIR.up,false);
        a.ell(l+9,76,3,2,'#fff5a5').hl(l+11,75,4,paper);
        if(move===1)a.line(b-8,76,b-19,68,'#eab078').line(b-21,62,b-19,70,ink);
        for(let j=0;j<23;j++)a.px(90+round(sin(31*j+t*.7)*66)+j*2,round((j*49+85-t*3)%89)+23,'#ffedb18c');
        // Foreground folds part just enough to follow the pencil.
        for(let k=0;k<2;k++){
            g.save();if(k){g.translate(274,0);g.scale(-1,1);}
            const x=round(59-25*ease),u=r.route==='inside'?'#4f2b36':'#26233e';
            a.poly([[0,0],[x+6,0],[x-9,76],[x+11,126],[0,126]],ink)
             .poly([[0,0],[x+2,0],[x-12,76],[x+8,126],[0,126]],u)
             .line(x,0,x-14,76,'#97604d').line(x-14,76,x+5,125,'#97604d')
             .poly([[0,0],[x-12,0],[8,60],[x-20,126],[0,126]],'#15162b');
            for(let i=1;i<76;i+=6)a.vl(x-4-round(.18*i),i,3,'#bb8358');
            g.restore();
        }
    }
    function close(g,a,t){
        const rng1=rng('Miriam’s desk');
        for(let j=0;j<8;j++){
            a.r(0,j*17,274,17,'#4a2935').hl(0,j*17,274,'#150f22').hl(0,j*17+1,274,'#89513e');
            for(let i=0;i<19;i++)a.hl(rng1()*274,j*17+2+rng1()*13,rng1()*19,i%2?'#331c2c':'#723e38');
        }
        a.r(27,3,148,110,ink).r(28,4,147,106,'#21365a').r(35,10,133,95,'#1e2946')
         .hl(36,13,129,brass).vl(37,13,88,brass);
        for(const [x,y] of [[231,25],[241,65],[224,102]]){
            a.ell(x,y,7,7,ink).ell(x,y-2,6,6,'#895d42').ell(x,y-3,4,4,'#e7c18c')
             .line(x-3,y,x+3,y-6,'#4e3542');
        }
        const left=round(max(0,1-(t-3.57)*2.6)**2*26);
        g.save();g.translate(58+left,11+left);
        a.r(2,4,153,100,'#1c1123aa').r(-3,-2,152,98,'#b57139').r(0,0,150,98,'#efb750')
         .r(2,2,146,94,'#ffcf71').hl(4,4,142,'#ffe6a7').hl(4,21,142,'#aa5635')
         .hl(4,23,142,'#aa5635');
        const mark='#4c2630';
        miniText(a,'GIZA   /   INVENTORY',9,10,mark);
        a.r(111,6,34,13,mark).r(112,7,32,11,'#ffcd76');
        Txt.draw(g,'23:45',128,7,{align:'center',col:mark});
        a.r(10,30,11,11,mark).r(11,31,9,9,'#ffd98b')
         .line(12,34,16,38,'#254c7b').line(16,38,23,28,'#254c7b')
         .line(16,39,23,29,'#254c7b');
        miniText(a,'DIRECTOR PRESENT',30,32,mark);
        for(let i=0;i<2;i++){
            let x=9+i*69;
            a.r(x,49,62,34,'#ad6338').r(x+1,50,60,32,'#f7c16d').hl(x+5,75,51,'#aa6b51');
            miniText(a,i?'WITNESS':'DIRECTOR',x+6,54,mark);
        }
        a.hl(8,88,91,'#c57c42').hl(8,91,53,'#c57c42').r(112,88,29,3,'#cf7546');
        for(let k=7;k<143;k+=4)a.px(k,96,'#9e673d');
        g.restore();
        const x=round(184-6*sin(t*2)),y=round(75+4*cos(t*2)-min(1,max(0,t-6.4))*15);
        a.poly([[x,y+4],[x+38,y-30],[x+44,y-25],[x+4,y+6]],'#60283265')
         .poly([[x,y],[x+9,y-14],[x+16,y-7]],'#f5d296')
         .poly([[x+8,y-14],[x+58,y-64],[x+66,y-56],[x+16,y-6]],ink)
         .line(x+9,y-14,x+58,y-63,'#9cacbe').line(x+1,y-1,x+6,y-6,ink)
         .line(x+12,y-18,x+20,y-10,brass).line(x+15,y-21,x+23,y-13,brass);
        pool(g,132+round(26*sin(t)),48,90,'#fff38527');
    }
    function film(g){
        const r=reel,W=Game.VW,H=Game.VH,a=pa(g),t=r.t,first=t<3.6;
        const [c,b]=r.buffer;
        const st=still(),u=st?(first?2.19:5.2):t;
        b.save();b.imageSmoothingEnabled=false;
        if(first)through(b,pa(b),r,u);else close(b,pa(b),u);
        b.restore();
        const caption=t<1.9?'“This says quarter to twelve.”':first?'“That’s when they booked us.”':
            t<5.9?'“Do I sign for the witness?”':'“Leave both lines blank.”';
        const lines=Txt.wrap(caption,W-18);
        const z=min(W/274,max(50,H-43-lines.length*13)/126);
        const w=round(274*z),h=round(126*z),x=(W-w)>>1,y=round((H-h-13*lines.length)/2);
        a.r(0,0,W,H,'#070d1c');
        g.drawImage(c,x,y,w,h);
        if(!st){
            g.globalAlpha=max(0,1-5*min(t,abs(t-3.6),duration-t));
            a.r(x,y,w,h,ink);g.globalAlpha=1;
        }
        a.hl(x,y-1,w,'#927550').hl(x,y+h,w,'#674b3d');
        const title=(W>254?(r.route==='inside'?'BEHIND THE RUG':'THE WEST WINDOW')+'   /   ':'')+clockStr();
        Txt.draw(g,title,x+3,y-16,{col:brass});
        if(W>254)Txt.draw(g,r.paused?'TAB  Resume':'SPACE  Skip',x+w-3,y-16,{col:'#bdcfe3',align:'right'});
        lines.forEach((l,i)=>Txt.draw(g,l,W>>1,y+h+5+13*i,{col:paper,align:'center'}));
        a.hl(x,y+h,w*t/duration,mint);
    }
    scene('vigil_summary',{speaker:'System',
        text:'“Leave both lines blank.” The woman folds the yellow copy into the envelope. By the time the engine turns over, the light inside the tent is out.\n\n23:45. DIRECTOR PRESENT. Neither the director nor the witness signed.',
        choices:[{text:'Write it down. Check the casebook later.',onSelect:()=>GizaNight.hint('J   Casebook   ·   Left for Theories',4)}]});
    return {prepare,enter,advance,step,draw,finish,choose,tailing,tracks,extend,departure,playing,paused:()=>!!reel?.paused,update,film};
})();
