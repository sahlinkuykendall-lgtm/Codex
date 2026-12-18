// The relief book. One clock drives the two shifts, the meal, the handoff
// and the papers on the desk. No path timer or actor references go in a save.
const GizaRounds=(()=>{
    const {round,min,max,sin,floor,hypot,abs}=Math;
    const ink='#1a1d35',amber='#ffbf59',cream='#fff4cc',teal='#70e6cf',red='#e95943';
    const yard='ch1',mess='INT_MESS',dorm='INT_DORM';
    const staff=[
        ['rounds_heba','Heba',{skin:2,top:CLOTH.lagoon,topKind:'jacket',legs:CLOTH.indigo,head:'hijab',headCol:CLOTH.date,face:'glasses'}],
        ['rounds_fikri','Fikri',{skin:3,top:CLOTH.navy,topKind:'jacket',legs:CLOTH.grey,head:'cap',headCol:CLOTH.ochre,face:'tache'}]
    ];
    const f=()=>Story.s.flags;
    const now=()=>Story.s.clock;
    const trust=()=>!!(f().rounds_repair || f().rounds_promise==='shield' || f().rounds_result==='seal');
    const closed=()=>f().rounds_promise==='post'&&!f().rounds_repair;
    const late=()=>now()>=clockAt(1,18);
    const eating=()=>now()>=clockAt(23,45)&&now()<clockAt(23,53);
    const meeting=()=>now()>=clockAt(0,25)&&now()<clockAt(1,18);
    const early=()=>now()<clockAt(23,25);
    let active,voice,spoken;
    // Mark the actual thresholds in both rooms. The yard route takes the
    // narrow lane between the kitchen stove and the water barrels.
    function roster(index,barred){
        const start=index?[802,920]:[754,920],face=index?DIR.left:DIR.right;
        let x=start[0],y=start[1],key=yard,clock=clockAt(20,30),steps=[];
        function mark(t,job,dir,u=x,v=y){
            steps.push({at:clock,to:t,key,x,y,dx:u-x,dy:v-y,dir,job});
            clock=t;x=u;y=v;
        }
        function wait(h,m,job,dir=face){mark(clockAt(h,m),job,dir);}
        function walk(route){
            for(const [u,v] of route){
                const dx=u-x,dy=v-y;
                const dir=abs(dx)>abs(dy)?(dx<0?DIR.left:DIR.right):(dy<0?DIR.up:DIR.down);
                mark(clock+hypot(dx,dy)/78,'walk',dir,u,v);
            }
        }
        function through(k,p){key=k;[x,y]=p;}
        function visit(room,h,m,job){
            const meal=room===mess;
            const path=meal?[[814,883],[817,807],[832,746]]:
                [[757,941],[660,922],[606,893],[417,890],[269,875],[269,810]];
            const floor=meal?[[192,205],[167,179],[77,179],[46,147]]:
                [[271,299],[245,286],[229,244],[230,152],[64,140],[52,122]];
            if(meal&&!index)floor.push([46,105]);
            if(!meal&&index)floor.splice(4,2,[369,124],[402,154]);
            walk(path);through(room,floor[0]);walk(floor.slice(1));
            wait(h,m,job,meal?(job==='meet'?(index?DIR.up:DIR.down):DIR.right):DIR.up);
            walk(floor.slice(0,-1).reverse());through(yard,path[path.length-1]);
            walk(path.slice(0,-1).reverse().concat([start]));
        }
        // Off-duty clerk takes the fresh bedding out herself. The relief
        // watchman walks the lane before and after the late supper sitting.
        function patrol(h,m){
            walk([[863,932],[895,904]]);
            wait(h,m,'watch',DIR.right);
            walk([[863,932],start]);
        }
        if(!index){
            wait(21,4,'book');visit(dorm,21,43,'linen');
            wait(23,26,'book');visit(dorm,0,2,'linen');
            wait(0,16,'book');visit(mess,1,20,'meet');
            wait(2,25,'book');visit(dorm,3,35,'linen');
        }else{
            wait(20,56,'keys');patrol(21,44);
            wait(23,33,'keys');visit(mess,23,53,'meal');
            wait(0,20,'keys');
            if(barred)patrol(1,20);
            else visit(mess,1,18,'meet');
            wait(1,59,'keys');patrol(2,41);
            wait(3,8,'keys');visit(dorm,4,10,'linen');
        }
        mark(Infinity,index?'keys':'book',face);
        return steps;
    }
    const heba=roster(0,false),fikri=roster(1,false),patrol=roster(1,true);
    const tint=()=>f().rounds_result==='file'||f().rounds_repair?teal:closed()?red:amber;
    function ticket(a,x,y,color){
        a.r(x,y,10,10,ink).r(x+1,y+1,8,8,color).hl(x+2,y+3,6,ink)
         .hl(x+2,y+5,4,ink).r(x+6,y+6,2,2,red);
    }
    function ledger(g,cx,cy){
        const x=round(778-cx),y=round(919-cy);
        g.save();g.translate(x,y);
        const a=pa(g);
        a.ell(0,0,19,4,'#28192988');
        for(const q of [-12,8])a.r(q,-11,4,13,ink).vl(q+1,-10,11,'#99644a');
        a.r(-16,-17,32,10,ink).r(-15,-16,30,8,'#97573a')
         .r(-15,-16,30,4,'#d28c51').hl(-15,-16,30,cream).hl(-14,-11,27,ink)
         .r(-3,-11,6,4,ink).hl(-2,-10,4,amber);
        a.r(-12,-22,14,8,ink).r(-11,-21,12,6,cream).hl(-9,-20,7,'#524156').hl(-9,-18,8,'#524156');
        if(!late()||f().rounds_result==='file'||f().rounds_repair){
            ticket(a,-5,-24,tint());
            if(f().rounds_result==='file'||f().rounds_repair)a.line(-4,-16,3,-22,ink);
        }else if(closed())a.r(-5,-22,9,7,red).hl(-4,-19,7,cream);
        else a.hl(-8,-18,8,'#d28c51');
        a.r(6,-29,7,14,ink).r(7,-26,5,8,amber).r(8,-25,3,6,cream).hl(7,-28,5,'#9a6258');
        g.restore();
    }
    function hands(a,e,t){
        const right=e.person.dir===DIR.right,side=right?1:-1,beat=round(sin(t*3));
        const x=side*8,y=-15+beat;
        switch(e.job){
        case 'book':ticket(a,x-2,y-4,tint());a.line(x+2,y,x+5,y-6,ink).px(x+4,y-4,cream);break;
        case 'keys':
            a.ell(x,y,3,3,amber).ell(x,y,2,2,ink);
            for(let i=0;i<2;i++)a.line(x+i*3-2,y+2,x+i*3-2+beat,y+7,cream).hl(x+i*3-2+beat,y+7,2,amber);
            break;
        case 'linen':
            for(let i=0;i<2;i++)a.r(-8,-11-i*4,16,5,ink).r(-7,-10-i*4,14,3,cream).hl(-7,-8-i*4,13,'#a7b1bb').vl(3,-10-i*4,3,teal);
            break;
        case 'watch':
            a.r(x-5,y,8,5,ink).r(x,y+1,4,3,'#b2b6c5').vl(x+3,y+1,3,amber);break;
        case 'meal':
            a.ell(x,y+1,7,3,ink).ell(x,y,6,3,cream).ell(x,y-1,5,2,'#c66a39');
            for(let i=0;i<2;i++)a.vl(x+i*4-2+beat,y-6-i*2,3,'#ffecbca0');
            break;
        case 'meet':
            if(right||e.person.dir===DIR.down)ticket(a,5,-14+beat,f().rounds_copy?teal:cream);
            break;
        }
    }
    function prepare(m){
        voice=active=null;spoken=new Set();
        for(const [id,,look] of staff){LOOKS[id]=look;CAST[id]=id;}
        const [c]=mk(42,36);
        World.addEnt(m,{x:778,y:919,w:0,d:0,id:'rounds_book',script:'rounds_book',label:'Relief book',
            spr:{c,ox:-21,oy:-32,noShadow:true},light:{x:9,y:-22,r:60,c:'#ffc268'},custom:ledger});
    }
    function join(m,i){
        const [id,label,look]=staff[i];
        const e=World.addEnt(m,{id,label,script:id,w:0,d:0,x:0,y:0,gone:true,ghost:true,
            person:{sheet:personSheet(look),dir:DIR.down,frame:0}});
        m.people.push(e);
        // Use the same depth as the worker so a bed, table or the player
        // can occlude the object in their hands.
        const [c]=mk(40,35);
        const prop=World.addEnt(m,{w:0,d:0,x:0,y:0,gone:true,spr:{c,ox:-20,oy:-35,noShadow:true},
            custom(g,cx,cy){
                g.save();g.translate(round(e.x-cx),round(e.y-cy));
                hands(pa(g),e,Game.set.motion?0:Game.time);g.restore();
            }});
        return {e,prop};
    }
    function place(pair,s,clock){
        const {e,prop}=pair;
        e.gone=prop.gone=s.key!==Game.map.key||!!sflag('ch1_complete');
        if(e.gone)return;
        const moving=s.job==='walk';
        const amt=moving?min(1,max(0,(clock-s.at)/(s.to-s.at))):0;
        e.x=prop.x=s.x+s.dx*amt;e.y=e.sortY=prop.y=s.y+s.dy*amt;prop.sortY=e.y+.01;
        e.job=s.job;
        const t=Game.set.motion?0:Game.time;
        const action=moving?'walk':s.job==='linen'?'carry':s.job==='meet'||s.job==='watch'?'idle':'look';
        Object.assign(e.person,{dir:s.dir,action,pose:moving?floor(2*clock*10)%12:action==='look'?1+round(sin(t*2)+1):0});
    }
    function sync(){
        if(!active)return;
        const clock=now();
        const relief=f().rounds_promise==='post'?patrol:fikri;
        place(active[0],heba.find(s=>s.to>clock),clock);
        place(active[1],relief.find(s=>s.to>clock),clock);
    }
    function enter(m){
        voice=active=null;
        if(![yard,dorm,mess].includes(m.key))return;
        active=m.rounds||(m.rounds=[join(m,0),join(m,1)]);
        sync();
    }
    function exchange(){
        const [h,k]=active.map(p=>p.e);
        if(h.gone||k.gone||closed())return;
        if(h.job==='meet'&&k.job==='meet'&&meeting()&&!f().rounds_result)
            return ['tea', 'Did you keep the chit?', 'In my shoe. Dry side.', 'Let me see the time.'];
        if(h.job==='book'&&k.job==='keys'){
            if(late())return trust()?['late','I heard you put your name down.','Only mine.'] : ['late','Have they taken it?','An hour ago.'];
            if(!early())return ['change','Save me a seat, Fikri.','West end of the mess.'];
            if(f().rounds_promise==='shield')return ['safe','You can put the pencil down.','I’d rather keep it.'];
            if(now()<clockAt(21))return ['start','Early supper tonight?','Quarter to twelve, as usual.','Then who signs you in?'];
            return ['argument','That box is already ticked.','They only want my initials!','Then let them write their own.'];
        }
    }
    // A two-person exchange pauses for other nearby lines. It has no quest,
    // flag or dialogue side effects and never competes with a search cue.
    function step(dt){
        sync();
        if(!active||Dlg.active||Game.fade||Game.target||Banner.t<3.4||GizaTransit.riding()||sflag('ch1_complete')||
            !sflag('met_rais')||GizaSocial.speaker()||Search.near(32)||Game.map.outdoor&&GizaWeather.storm()>.45){
            voice=null;return;
        }
        const first=active[0].e;
        if(first.gone||hypot(first.x-Game.player.x,first.y-Game.player.y)>145){voice=null;return;}
        const lines=exchange();
        if(!lines||spoken.has(lines[0])){voice=null;return;}
        if(!voice||voice.key!==lines[0])voice={key:lines[0],i:1,age:0};
        voice.age+=dt;
        if(voice.age>2.3){
            voice.age=0;
            if(++voice.i>=lines.length){spoken.add(voice.key);voice=null;return;}
        }
        const e=active[(voice.i-1)%2].e;
        voice.x=e.x;voice.y=e.y;voice.line=lines[voice.i];
        e.person.action='talk';e.person.pose=Game.set.motion?0:1+floor(voice.age*6)%6;
    }
    function murmur(){return voice&&!Dlg.active&&!GizaSocial.speaker()?voice:null;}
    function draw(g,m,cx,cy){
        const v=murmur();
        if(!v||!Game.set.notices||Game.target||Game.fade||Menu.open||Mini.cur||WorldMap.open||Phone.open||Detector.dig||Banner.t<3.4)return;
        const w=Txt.width(v.line)+14,x=round(v.x-cx),y=round(v.y-cy)-62;
        if(y<50||y>Game.VH-48||x<12||x>Game.VW-12||w>Game.VW-14)return;
        const l=max(6,min(Game.VW-6-w,x-(w>>1))),col=v.i%2?teal:amber;
        pa(g).r(l,y+1,w,16,ink).hl(l+1,y,w-2,col).hl(l+1,y+17,w-2,col)
            .poly([[x-3,y+17],[x+3,y+17],[x,y+21]],col);
        Txt.draw(g,v.line,l+7,y+3,{col:cream});
    }
    const timeLine='Miriam’s tent, 23:45. The box for DIRECTOR PRESENT is already ticked. The witness line is empty.';
    const directions=' Heba and Fikri plan to meet at the west table in the mess at 00:25.';
    function read(){
        if(f().rounds_stamp)return;
        sflag('rounds_stamp',true);
        storyNote('The yellow envelope',timeLine+(!late()&&!closed()?directions:''));
    }
    function promise(how){
        if(!early()||f().rounds_promise)return;
        read();
        sflag('rounds_promise',how);
        const safe=how==='shield';
        rel('workmen',safe?3:-3,true);
        storyNote('The yellow envelope',timeLine+(safe?' I kept Fikri’s name out of my notes.'+directions:
            ' I put his name on the shift board. He’ll walk the kitchen patrol alone after midnight.'));
    }
    function chit(){
        if(f().rounds_copy)return;
        read();sflag('rounds_copy',true);
        storyNote('One bowl of lentils','A carbon from the mess puts the relief watchman at supper at 23:45. He could not have witnessed the handover at the tent.');
        skillXP('investigation',5);
    }
    function settle(how){
        if(f().rounds_result)return;
        read();sflag('rounds_result',how);
        if(how==='seal'){
            chit();rel('workmen',3,true);
            storyNote('A folded chit','I have the serving time. Heba kept the part bearing Fikri’s name.');
        }else storyNote('Across the box','Heba and I struck through the prefilled box. The relief book stays open on the stand outside the mess.');
    }
    function repair(){
        if(!closed())return;
        sflag('rounds_repair',true);
        rel('workmen',2,true);
        storyNote('A correction','Hana’s evidence gave me grounds to withdraw my accusation. Fikri’s name is off the board.');
    }
    const leave={text:'Leave them to their shift.'};
    const atStand=()=>active&&active.every(({e})=>!e.gone&&(e.job==='book'||e.job==='keys'));
    const canKeep=()=>trust()||f().vigil_note||f().slip_filed||f().rounds_copy;
    const envelope={text:'Check the time on the yellow envelope.',nextScene:'rounds_time'};
    function resolve(){
        const choices=[];
        if(closed()&&f().slip_filed)choices.push({text:'Use Hana’s record to take back the accusation.',nextScene:'rounds_fix',onSelect:repair});
        if(!late()&&!f().rounds_stamp&&Game.map.key===yard&&atStand())choices.push(envelope);
        if(early()&&atStand()&&!f().rounds_promise&&f().rounds_stamp)choices.push(...decisions());
        return choices;
    }
    function decisions(){
        return [
            {text:'“Leave your initials off. I’ll answer for the delay.”',nextScene:'rounds_safe',onSelect:()=>promise('shield')},
            {text:'Post Fikri’s name on the board as a suspect.',nextScene:'rounds_post',onSelect:()=>promise('post')}];
    }
    function speaker(i){
        const a=f(),job=active?.[i]?.e.job;
        if(a.ch1_complete)return 'Their watch is over.';
        if(closed())return i?'“My name’s been up on that board for everyone to read. My son brings the bread here, Doctor.”':
            '“The supervisor has him on patrol alone after midnight. You put him on that board. Find someone with a record of their own if you want to take him off.”';
        if(a.rounds_repair)return i?'“When my boy comes with the bread, I’ll have him read that out loud.”':'“The correction’s right over his name. His boy will see it when he brings the bread.”';
        if(a.rounds_result)return a.rounds_result==='seal'?'“Same time on both papers. You can tell that much without a name.”':
            '“Wait till they find that line through their beautiful little box.”';
        if(i&&job==='meal'&&a.rounds_copy)return '“Don’t let the soup soak through that chit. The blue comes off.”';
        if(i&&job==='meal')return eating()?'Fikri tears a corner from his bread. A fresh blue chit is stuck to his sleeve. “They stamp the time on everything now. Even soup.”':
            '“It’s the same lentils, only cheaper if you wait until quarter to twelve. Watch her stamp the chit.”';
        if(meeting()&&job==='meet'){
            const line=a.slip_filed==='public'?'“Hana’s objection is up on the board. We can put something beside it.”':
                a.slip_filed==='quiet'?'“You’ve got something in writing? Keep it safe. Here’s another.”':
                a.lena_log?'“They made an entry in the search register? Compare the times.”':a.vigil_note?'“You saw the yellow slip? Look at the minute they chose.”':'“Dalia stamps every bowl.”';
            if(!canKeep())return 'Heba shows you the folded edge of a blue carbon. “He was here at supper at 23:45. I’ll correct that box in the relief book if you say so. The chit stays with us.”';
            if(a.rounds_copy)return 'Heba holds out a pen. “You already have the meal chit. Will you fold his name under or shall I strike that box out of the relief book?”';
            return line+'\n\nHeba unfolds a blue carbon in her lap. “Fikri was standing right here at 23:45 with a spoon in his hand. Shall I put a line through that box, or will you take this?”';
        }
        if(job==='linen')return i?'“She said I could take the east bunk if I brought my own sheets.”':'“Fold it lengthwise first. It’ll fit under the pillow.” She counts the bundles under her breath.';
        if(late())return '“The runner took the envelope. They’ll file it away before breakfast.”';
        if(job==='walk')return i?'“Let me get off my feet, then we’ll talk.”':'“Catch me on my next round. Our book’s on the little lamp stand by the shift board.”';
        if(job==='watch'&&early())return '“I take this side as far as the stove. The relief book’s on the little stand west of here. I’ll be back there by ten.”';
        if(!early())return '“If you need us, west end of the mess, twenty-five past midnight. Come before the late sitting.”';
        if(!atStand())return '“We’re both at the stand between ten and eleven. Bring your questions then.”';
        if(a.rounds_promise==='shield')return '“We’ll sit at the west end of the mess, twenty-five past midnight. Look for Fikri’s yellow cap.”';
        return i?'“Fikri. Relief watch. They’ve left a square for my initials on that envelope. Heba won’t give me the pencil.”':
            '“I keep the spare keys. He signs them out.” Heba holds up a yellow envelope. “Someone wants him to sign for something he hasn’t seen.”';
    }
    for(const [i,[id,label]] of staff.entries())scene(id,{
        speaker:label,text:()=>speaker(i),
        get choices(){
            const job=active?.[i]?.e.job;
            if(f().ch1_complete||job==='walk'||f().rounds_repair)return [leave];
            const choices=resolve();
            if(!closed()&&i&&job==='meal'&&eating()&&!f().rounds_copy)
                choices.unshift({text:'Ask for the carbon while the ink is fresh.',nextScene:'rounds_bowl',onSelect:chit});
            if(!closed()&&job==='meet'&&meeting()&&!f().rounds_result){
                if(!canKeep())
                    return [{text:'Let them correct the relief book.',nextScene:'rounds_line',onSelect:()=>settle('file')},leave];
                return [{text:f().rounds_copy?'Keep the serving time and seal the names.':'Take only the serving time. Seal the names.',nextScene:'rounds_fold',onSelect:()=>settle('seal')},
                    {text:'Strike through the box in the relief book.',nextScene:'rounds_line',onSelect:()=>settle('file')},leave];
            }
            return choices.concat(leave);
        }
    });
    scene('rounds_book',{speaker:'System',text:()=>{
        if(f().ch1_complete)return 'The relief book is closed for the day.';
        if(closed())return 'A red reassignment order over Fikri’s name. “After midnight, kitchen patrol. No exchanges.”';
        if(f().rounds_result==='file'||f().rounds_repair)return 'A green line through the entry. “Presence of director unverified.” Only the clerk’s initials underneath.';
        if(late())return 'The runner has collected the envelope. Its outline remains in the dust.';
        return 'The relief book lies open beneath a little lamp. A yellow envelope marked “Witness return” rests between the columns for keys issued and keys returned.';
    },get choices(){
        return (!f().ch1_complete&&!late()&&!closed()&&!f().rounds_result?[envelope]:[]).concat({text:'Close the book.'});
    }});
    scene('rounds_time',{speaker:'System',text:()=>f().rounds_stamp?timeLine:
        '“Miriam Hale’s tent. 23:45. Director present.” The box is ticked. Next to the empty witness line is a key number. The relief watchman’s name beside it is Fikri.',
        get choices(){
            const options=[{text:'Copy the wording into the journal.',onSelect:read}];
            if(early()&&atStand()&&!f().rounds_promise&&staff.some(([id])=>id===Game.talkId))
                options.push(...decisions());
            return options.concat({text:'Leave the envelope alone.'});
        }});
    const replies={
        safe:['Heba','“I’ll save you a place. West end of the mess, twenty-five past midnight. Before the late sitting.”'],
        post:['Fikri','“If I’d signed it, would I still be asking her for the pencil?” He watches the supervisor put him down for a solitary patrol.'],
        fix:['Heba','“I’ll pin your correction over his name. They still want him on patrol till twenty past.”'],
        bowl:['Fikri','“My soup’s got the same stamp as the witness envelope. 23:45. If they ask where I was, tell them I burnt my tongue.”'],
        line:['Heba','She draws one green stroke through the tick. “They’ll have to explain why it was there in the first place.”'],
        fold:['Heba','“There. The time’s on your half.” She tucks the other half inside her watch strap.']
    };
    for(const [key,[speaker,text]] of Object.entries(replies))
        scene('rounds_'+key,{speaker,text,choices:[{text:'Step away.'}]});
    function extend(key,choices){
        if(key==='shift_slate'&&!f().ch1_complete&&!late())
            choices.splice(max(0,choices.length-1),0,{text:'Check the relief shift.',nextScene:'rounds_hours'});
    }
    scene('rounds_hours',{speaker:'System',text:()=>closed()?
        'Fikri. Extra patrol until 01:20. No relief.':'Heba keeps the keys by the lamp east of this board. Fikri signs them out. Supper break at 23:45. A second note below it reads “West table, 00:25.”',
        choices:[{text:'Check the three yard handovers.',nextScene:'rounds_posts'},{text:'Turn back.',nextScene:'shift_slate'},{text:'Step away.'}]});
    scene('rounds_posts',{speaker:'Handover sheet',
        text:'Motor pool 23:45. Film store 23:50. Dispatch 23:55. Both guards must read the last entry together. A burnt patch cuts through the last line. Someone has written it again in red pencil. “Point torches DOWN when signing.”',
        choices:[{text:'Remember the times.',onSelect:()=>storyNote('Changing the watch','Motor pool 23:45, film store 23:50, dispatch 23:55. Both guards look down at the book to sign.')}]
    });
    function departure(lines){
        if(f().rounds_repair)lines.push('Fikri’s son will find a correction where his father’s name was pinned.');
        else if(closed())lines.push('Fikri walks the kitchen patrol alone. His name is still on the board.');
        else if(f().rounds_result==='file')lines.push('A green stroke in the relief book contests the director’s presence.');
        else if(f().rounds_copy)lines.push('The watchman’s alibi is a bowl of lentils stamped 23:45.');
    }
    return {prepare,enter,step,draw,extend,departure,murmur,trust};
})();
