// Vasse's three staffed yards. Walking the roads, cameras, Lena's search and the
// regular plot interactions never start a confrontation. Staff can account for
// a visitor once per post, whether they recognised the visitor or were bluffed.
const GizaBluff = (() => {
    const {round,sin,cos,abs,ceil}=Math;
    const ink='#162034',ivory='#fff0c8',copper='#ca7941',turq='#79eee0';
    const posts={
        watch_0:{name:'Motor pool',x:GizaRoad.east(2518),y:1495,
            greet:'“I’ve got a photograph of every car on this lot. I still couldn’t tell you who drove any of them.”',
            stop:'“Hands where I can see them. Last time a mirror got broken, they took it out of my pay.”',
            proof:'night_call',ask:'“Who has the other radio from the fuel drums?”',
            answer:'He cups his hand over the microphone. “I never signed for a radio. We got two empty drums and a set of keys.”'},
        watch_1:{name:'Film store',x:1924,y:475,
            greet:'“See the black cloth on the cases? The film goes bad if you shine a torch on it. They pay me to do exactly that.”',
            stop:'He drops the torch to your feet. “Tell me you didn’t open the carrier. Please.”',
            proof:'night_chart',ask:'Show him the quarry map from the lunch tin.',
            answer:'He tips the page towards the light. “That corner there. We had to photograph it before they filled it in. You can look, but keep the lid down.”'},
        watch_2:{name:'Dispatch',x:GizaRoad.east(2604),y:459,
            greet:'“I sign for a parcel. Somebody signs for me. The poor devil at the gate signs for us both.”',
            stop:'“Where’s your chit?” His pen hovers over a page of names. “I’ve already got one missing.”',
            proof:'trace_copy',ask:'“Look. Someone traced her signature.”',
            answer:'He compares the strokes, then turns the book over. “They can ask me in the morning why this page is blank.”'}
    };
    const circuits={signals:'Signals',INT_FOREMAN:'Site office',INT_TRAILER:'Trailer'};
    const post=()=>posts[Game.talkId]||posts.watch_0;
    const record=()=> 'bluff_'+Game.talkId;
    const authorised=value=>['permit','crew','proof','list','relief','register'].includes(value);
    const live=()=>!sflag('ch1_complete');
    const crew=()=>!!(GizaMemory.cover()&&!sflag('bluff_help'));
    let preview,status,board;
    function prepare(m){
        // The canvas hangs over an open loading frame. Walk through; holding V
        // ducks below the sight slit. It never adds collision on top of a save.
        for(const {x,y} of Object.values(posts)){
            const [c,g]=mk(60,46),a=pa(g);
            a.ell(31,37,29,8,'#22163180')
             .poly([[3,21],[54,21],[58,39],[7,39]],ink)
             .poly([[5,22],[53,22],[56,38],[8,38]],'#786044');
            for(let i=0;i<5;i++)a.hl(6+i,23+i*3,46,'#a48153');
            for(const i of [4,46]){
                a.r(i,9,10,27,ink).r(i+1,10,8,15,'#ba7643').r(i+1,26,8,9,'#824536')
                    .hl(i+1,10,8,ivory).hl(i+1,28,8,'#ca995b').r(i+4,11,2,24,'#5f3830');
            }
            a.poly([[1,18],[8,5],[49,5],[58,18]],ink).poly([[3,16],[9,6],[48,6],[56,16]],'#347977')
             .hl(9,6,40,'#91d2ae').hl(7,9,44,'#4a9c8e').r(2,16,56,7,ink).r(3,17,54,4,'#389393')
             .hl(4,17,52,'#80ceae').r(21,12,17,5,ink).hl(23,13,13,'#8bbbab');
            for(const i of [13,36])a.line(i+3,7,i,16,'#d3c797').vl(i,17,1,5,ivory);
            // Matching chevrons mark the duck-in pockets on all three racks.
            for(const i of [28,36])a.line(i-3,39,i,42,turq).line(i,42,i+3,39,turq);
            World.addEnt(m,{x:x-30,y:y-10,w:60,d:20,spr:{c,ox:0,oy:-24},sortY:y+11,light:{x:0,y:-20,c:'#9edccc',r:39}});
        }
        const [c,g]=mk(36,44),a=pa(g);
        a.ell(17,41,17,3,'#120d2266');
        for(const i of [5,26])a.r(i,19,4,23,ink).vl(i+1,25,14,'#859799');
        a.r(2,5,31,29,ink).r(4,7,27,24,'#747376').r(5,8,25,21,'#2e494e')
          .r(0,3,35,4,ink).hl(1,4,32,ivory).hl(4,32,26,copper)
          .r(7,10,9,16,ink).r(8,11,7,8,'#ffd26e').line(12,11,10,15,ink)
          .line(10,15,13,15,ink).line(13,15,11,18,ink).r(9,22,6,2,'#df542a');
        for(let i=0;i<3;i++)a.r(18,10+6*i,10,5,ink).hl(23,12+6*i,4,ivory);
        a.r(25,26,7,10,ink).r(26,27,5,8,'#16879b').hl(26,30,5,ivory);
        board=World.addEnt(m,{id:'bluff_panel',label:'Camera relays',script:'bluff_panel',
            x:1406,y:524,w:32,d:10,sortY:534,spr:{c,ox:-2,oy:-32},light:{x:0,y:-22,c:'#ffcc75',r:39}});
    }
    const cut=key=>sflag('bluff_line')===key&&sflag('bluff_left')>0&&live();
    function reset(){status=preview=null;}
    function tick(dt){
        reset();
        if(sflag('bluff_left')>0){
            const left=Math.max(0,sflag('bluff_left')-dt);
            sflag('bluff_left',left);
            if(!left&&live())GizaNight.hint(circuits[sflag('bluff_line')]+' cameras are back online.',3);
        }
    }
    // Only called for a live, staffed zone containing the player.
    function screened(l,running,quiet){
        const id=l.guard.id,{x,y}=posts[id],p=Game.player;
        if(quiet && abs(x-p.x)<=19 && abs(y-p.y)<=11){
            preview=p.anim?null:l;
            status=preview?'PEEK  ·  NEXT SWEEP':'BEHIND CANVAS';
            return true;
        }
        if(GizaTransit.mounted())return false;
        const clearance=sflag('bluff_'+id);
        if(authorised(clearance)){
            status='CLEARED  ·  '+l.name;return true;
        }
        if(sflag('bluff_band')&&!sflag('bluff_detained')&&!reported()&&id!=='watch_2'&&!running&&!quiet&&!sflag('night_alert')){
            status='COURIER  ·  WALK';return true;
        }
        return false;
    }
    function draw(g,m,cx,cy,elapsed,stone,clear){
        const a=pa(g);
        const bx=board.x-cx,by=board.y-cy;
        Object.keys(circuits).forEach((k,i)=>a.r(bx+17,by-21+i*6,3,3,cut(k)?'#ec4b20':turq));
        if(!live()||Dlg.active)return;
        if(sflag('bluff_band')&&!GizaTransit.riding()&&!GizaTransit.mounted()){
            const p=Game.player,x=round(p.x-cx)+(p.dir===DIR.left?-7:3),y=round(p.y-cy)-(GizaNight.quiet()?11:14);
            a.r(x-1,y-1,6,5,ink).r(x,y,4,3,'#1289a2').hl(x,y+1,4,turq);
        }
        if(!preview||!GizaNight.quiet())return;
        const l=preview,[x,y,u,v]=l.zone;
        g.save();
        g.beginPath();g.rect(x-cx,y-cy-4,u-x,v-y);g.clip();
        // A short prediction of the actual lamp path. A throw changes it and
        // a solid obstacle clips it in exactly the same way as a live beam.
        const future=sec=>{
            const t=elapsed+l.phase+sec,py=l.base+l.path*sin(t*.54)*.5;
            const theta=stone?.target===l&&stone.left>sec?Math.atan2(stone.y-py,stone.x-l.x):l.angle+l.arc*sin(t*l.rate);
            const color=sec>1?'#ffcd78':turq;
            for(let i=0;i<=20;i++){
                const q=theta-.42+.84*i/20,dx=cos(q),dy=sin(q);
                const distance=clear(m,l.x,py,dx,dy,l.range);
                for(let d=i%20===0?6:distance;d<=distance;d+=6){
                    const px=round(l.x-cx+dx*d),ty=round(py-cy+dy*d);
                    a.r(px-1,ty-1,3,3,'#0d1c33ad').px(px,ty,color);
                }
            }
        };
        future(1);
        if(GizaTrace.has('glasses'))future(2);
        g.restore();
    }
    function label(){
        if(status)return status;
        const m=Game.map;
        if(cut(m.key)||(m.outdoor&&cut('signals')&&Math.hypot(Game.player.x-1524,Game.player.y-502)<140))
            return 'CAMERA OFF  '+ceil(sflag('bluff_left'))+'s';
        return '';
    }
    function isolate(key){
        sflag('bluff_line',key);sflag('bluff_left',75);
        Sfx.tone(102,.16,'triangle',.04);
        GizaNight.hint(circuits[key]+' cameras off for 75 seconds. The other feeds stay live.',4);
    }
    const leave={text:'Step away.'};
    scene('bluff_panel',{speaker:'Service board',
        text:()=>!live()?'The relay panel is locked.':
            'Three camera feeds. Miriam has crossed out the word PERMANENT above the test switch and written “75 seconds. One line at a time.”'+
            (sflag('bluff_left')>0?'\n\n'+circuits[sflag('bluff_line')]+' is isolated.':'')+
            (sflag('bluff_open')?'':'\n\nA blue courier band hangs inside the grille. A service key or lockpicks would open it.'),
        get choices(){
            const c=[];
            if(live()){
                if(sflag('bluff_open')) {
                    c.push({text:'Select a camera feed.',nextScene:'bluff_cut'});
                    if(!sflag('bluff_detained'))c.push({text:sflag('bluff_band')?'Put the band back.':'Wear the courier band.',nextScene:sflag('bluff_band')?null:'bluff_band',onSelect:()=>sflag('bluff_band',!sflag('bluff_band'))});
                } else if(sflag('night_repair')||c1aHelped()||GizaTrace.has('picks')){
                    c.push({text:sflag('night_repair')?'Use Mounir’s key.':c1aHelped()?'Borrow the crew’s service key.':'Use the lockpicks.',nextScene:'bluff_panel',onSelect:()=>sflag('bluff_open',true)});
                }
            }
            c.push(leave);return c;
        }});
    scene('bluff_cut',{speaker:'Service board',text:'Which line should go dark? A switch restores the previous feed.',
        get choices(){return [...Object.entries(circuits).map(([key,name])=>({text:name+'  ·  75s',onSelect:()=>isolate(key)})),leave];}});
    scene('bluff_band',{speaker:'System',text:'A card tucked behind the band reads “Walk the film and motor yards. Never run. At dispatch, present your papers.” Someone has added, “They check the cuffs now.”',
        choices:[{text:'Fasten the band.',onSelect:()=>{if(!sflag('bluff_note')){
            sflag('bluff_note',true);storyNote('The blue band','Walking openly with a blue courier band gets me past the film and motor patrols. Dispatch checks the paperwork. The service board by the sieve controls the cameras.');}}}]});

    // Only a fully raised meter starts a check. Returning to a post after an
    // unsuccessful check can raise a radio alert, but never loops a dialogue.
    function challenge(l){
        if(!l?.guard||!sflag('met_rais')||GizaTransit.mounted()||sflag('bluff_'+l.guard.id))return false;
        Game.talkId=l.guard.id;
        GizaLens.examine(l.guard);
        startDialogue('bluff_stop');
        return true;
    }
    const documented=()=>sflag('night_tagged')||sflag('night_lantern')==='punch';
    function outcome(result){
        // A successful challenge grants one local clearance. No plot item
        // or gate key is ever confiscated, even if dispatch calls ahead.
        sflag(record(),result);
        if(result==='held'||result==='warned'){
            if(result==='held'){
                sflag('bluff_detained',true);sflag('bluff_band',false);
                storyNote('A call ahead','Security held me over a missing entry. They let me keep my things and put a call through to the road post.');
            }
            return;
        }
        sflag('night_alert',0);sflag('night_sus',0);
        if(result==='crew')sflag('bluff_help',true);
        if(result==='list'||result==='proof')skillXP('stealth',8);
        GizaNight.hint(post().name+' cleared for this shift.',3);
    }
    const line=()=>post().name+' guard';
    // Dispatch broadcasts a missing sheet once. The post cares about an
    // actual loss, not someone photographing a copy and leaving it in place.
    const reported=()=>sflag('trespass_copy')==='kept'&&!sflag('vigil_returned');
    function word(){
        if(reported())return '“Dispatch called about a missing page. No more walking through on a blue band.”';
        if(sflag('vigil_returned'))return '“The clerk says he found his page. Funny how things turn up.”';
        if(sflag('vigil_guard'))return '“Farouk put three names in the gate book. Now they want to see mine.”';
        if(sflag('rounds_promise')==='post'&&!sflag('rounds_repair'))return '“The new doctor writes names on the board. I’ll be keeping mine to myself.”';
        return '';
    }
    function defence(){
        const c=[];
        if(sflag(post().proof))c.push({text:post().ask,nextScene:'bluff_proof',onSelect:()=>outcome('proof')});
        if(crew())c.push({text:'“Call the crew. They’ll vouch for me.”',nextScene:'bluff_cover',onSelect:()=>outcome('crew')});
        if(!sflag('vigil_help')&&GizaRounds.trust())
            c.push({text:'“Radio the relief watch. Fikri knows me.”',nextScene:'vigil_cover',
                onSelect:()=>{outcome('relief');sflag('vigil_help',post().name);}});
        if(Game.talkId==='watch_2'&&sflag('trespass_access')==='permit'&&sflag('trespass_copy'))
            c.push({text:'Show Raouf’s entry in the visitors’ book.',nextScene:'vigil_entry',onSelect:()=>outcome('register')});
        return c;
    }
    scene('vigil_cover',{speaker:line,text:()=> '“Did you send the director over?” The radio spits. “I did,” Fikri says. “Give the doctor a minute.”\n\n'+
        (reported()?'The guard lowers his torch. “You’ll tell the office that if they ask?” Fikri repeats it, more slowly this time.':
        'He even gives a time. Six minutes ago you were nowhere near him. The guard opens the book and waves you through.'),choices:[leave]});
    scene('vigil_entry',{speaker:line,text:'“His initials. The page number. Fine.” He rubs the paper between his fingers. “Give him this back. It’s the only proof he let you in.”',choices:[leave]});
    scene('bluff_stop',{speaker:line,
        text:()=>(word()||post().stop)+'\n\n“Claim a delivery and I have to check the punch.”',
        get choices(){
            const proof=documented();
            return [...defence(),{text:proof?'“Guest return.” Sketch the star punch.':'Bluff. “I’m on the delivery list.”',
                nextScene:proof?'bluff_pass':'bluff_check',onSelect:proof?()=>outcome('list'):undefined},
                {text:'Give your real name.',nextScene:'bluff_warning',onSelect:()=>outcome('warned')}];
        }});
    scene('bluff_check',{speaker:line,text:'He brings the radio to his mouth. “What shape did they punch? Get this wrong and I have to ring the road post.”',
        choices:[{text:'“A crescent.” Keep bluffing.',nextScene:'bluff_held',onSelect:()=>outcome('held')},
            {text:'Give your real name.',nextScene:'bluff_warning',onSelect:()=>outcome('warned')}]});
    scene('bluff_cover',{speaker:line,text:'“Director? Here?” He listens to the answer, then offers an embarrassed salute. “They say you can work this yard. They also say you owe them a pot of tea.”',choices:[leave]});
    scene('bluff_pass',{speaker:line,text:'He fits his punch over your sketch. “Guest return, by hand. Same as four nights ago.” He turns away to give you room.',choices:[leave]});
    scene('bluff_proof',{speaker:line,text:()=>post().answer,choices:[leave]});
    scene('bluff_warning',{speaker:line,text:'He repeats your name into the radio. “Once that light goes off, I’ll be looking the other way.”',choices:[leave]});
    scene('bluff_held',{speaker:line,text:'“Nobody comes through without the star.” He holds you there while dispatch takes your description.\n\n“Let the doctor finish,” the radio answers. “I’ll tell the road post.” He gives you back your bag. Everything is still there.',choices:[leave]});
    function greeting(){
        if(!live())return '“My relief just called. The road is clear.”';
        if(authorised(sflag(record())))return '“All in order, Doctor. You’re cleared for this yard.”';
        const status=word()||(sflag(record())?'“They took your name already. Bring your papers next time.”':post().greet);
        return status+'\n\n“Red stakes mark my post. The crew can sign you in.”';
    }
    function requests(){
        if(!live()||authorised(sflag(record())))return [leave];
        const c=defence();
        if(c1aHelped()||sflag('night_repair'))c.push({text:'Ask for a service permit.',nextScene:'bluff_permit',onSelect:()=>outcome('permit')});
        c.push(leave);return c;
    }
    scene('bluff_permit',{speaker:line,text:'He initials a slip and clips it to the duty book. “This post only. If the cameras are giving you trouble, try the service board by the sieve.”',choices:[leave]});
    return {prepare,reset,tick,cut,screened,draw,label,challenge,greeting,requests};
})();
