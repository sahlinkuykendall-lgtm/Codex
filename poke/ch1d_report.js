// Port Said • The thirteenth case. A real copy of the paperwork has to
// survive the escape. All three ways of obtaining it leave different clues.
const PortReport=(()=>{
    const read=id=>sflag('c1d_'+id), write=(id,value=true)=>sflag('c1d_'+id,value);
    const next=(text,id)=>({text,nextScene:'c1d_'+id}),act=(text,onSelect)=>({text,onSelect});
    const later={text:'Step away for now.'};
    const file=(name,title,body)=>storyFile(name,title,body);
    const checkpoint=()=>{if(!Game.save())Toast.show('Storage unavailable. Keep the game open.',5);};
    function lead(done,key,body){
        taskDone('c1d_'+done);task('c1d_'+key,body);Story.s.track='c1d_'+key;
    }
    const indoors=(key,id,out)=>({room:'INT_'+key+'1D',id:'c1d_'+id,out:'c1d_'+out});
    const inYard=()=>Game.outdoorPos()[1]>=40*TILE&&Game.outdoorPos()[0]>=24*TILE&&Game.outdoorPos()[0]<62*TILE;
    Object.assign(TASK_TARGETS,{
        c1d_agent:()=>indoors('AGENT','clerk','agent'),
        c1d_coffee:()=>indoors('CAFE','dieter','cafe'),
        c1d_yard:()=>'c1d_gate',
        c1d_row:()=>inYard()?'c1d_stack14':'c1d_gate',
        c1d_crate:()=>!inYard()?'c1d_gate':indoors('CONTAINER','crate','stack14'),
        c1d_deck:()=>indoors('FERRY','deck','ferryw')
    });
    Object.assign(STORY_SCRIPTS,{
        c1d_clerk:'c1d_clerk',c1d_dieter:'c1d_dieter',c1d_crate:'c1d_crate',
        c1d_gate:'c1d_gate',c1d_gateguard:'c1d_gate',c1d_stack14:'c1d_row'
    });
    // A skipped call is still waiting at the studio. Old preview saves can
    // go straight to the clerk, even if they found the studio out of order.
    scene('c1d_at_studio',{speaker:'Studio assistant',text:()=>!read('magdy')?
        '“Magdy went to the station with your name on a piece of cardboard. He said I wasn’t to let you meet him here because he’d look a fool out there.”':
        '“He’s in the darkroom. Check in at the waterfront hotel. He’ll be ready when you get back.”'});
    STORY_SCRIPTS.c1d_magdy_studio=()=>!read('studio')&&(!read('magdy')||!read('hotel'))?'c1d_at_studio':
        !read('claire')&&!read('studio')?'c1d_call_back':'c1d_magdy_studio';
    STORY_SCRIPTS.c1d_magdy_counter=STORY_SCRIPTS.c1d_magdy_studio;
    scene('c1d_call_back',{speaker:'Magdy Hanna',text:'“Someone in Paris has rung this studio three times since you got off the train. She’s on the line now.”',
        choices:[next('Take Claire’s call.','claire1'),later]});
    scene('c1d_clerk',{
        speaker:'Shipping clerk',
        text:()=>!read('studio')?'“Which owner? Which row?” He slides the request back. Magdy can get the night list.':
            read('papers')?read('hook')?'The clerk lines up twelve paper clips on his blotter. “That is all I signed for.”':
            '“The gentleman who rang about your copy is at the waterfront café. Grey jacket. He ordered for two.”':
            'A yellow carbon sticks out beneath the clerk’s elbow. VSSU. He folds the corner over the number.\n\n“Sorry. Freight records are for customers, port staff and whoever’s bringing us the signed originals. Which are you?”',
        get choices(){
            if(!read('studio')||read('papers'))return [later];
            return [
                act('[French] Ask for a buyer’s sample contract.',()=>papers('buyer')),
                act('Sit at the spare desk as the relief clerk.',()=>playMinigame('portForms',{},r=>r.ok?papers('clerk'):startDialogue('c1d_revise'))),
                act('Offer to take the signed copies on delivery.',()=>papers('delivery')),later
            ];
        }
    });
    scene('c1d_revise',{speaker:'Shipping clerk',text:'“Mind the boxes. Their old form has the fields the other way round.” He slides over a fresh sheet.',
        choices:[next('Try the desk again or change your approach.','clerk'),later]});
    function papers(method){
        if(read('papers'))return;
        write('papers',method);pocket('Shipping carbon',1,true);
        skillXP(method==='buyer'?'french':'investigation',15,'The agency');
        const clue={
            buyer:'The clerk translates “return to lender” for you. You answer in French, “Then why does this say storage?” His finger stops on the line. He gives you the sample to read for yourself.',
            clerk:'You lift the last sheet. The amendment box is blank. At the bottom, in a different hand, someone has added a charge for lifting equipment.',
            delivery:'“Leave me the white sheet.” The clerk tears off a stub and sends you out with the yellow lender’s copy. A signature has gone through both sheets, but the name above it has been rubbed out.'
        }[method];
        file('papers','Twelve on paper','VSSU 417882. Cultural loan, diplomatic seal. Twelve cases consigned to the Geneva freeport. '+clue);
        lead('agent','coffee','Meet the man who called the agency at the waterfront café.');
        checkpoint();
        Dlg.open('Maritime & General',clue+'\n\nTwelve cases. Cultural loan, diplomatic seal. From the ship to the Geneva freeport by rail. The booking is stamped Tuesday, 08:00. Thirty-six hours until sailing. The last inspection is tonight.'+
        '\n\nBehind the frosted glass the clerk makes a call. Your own phone rings before you reach the stairs.',()=>startDialogue('c1d_ring'));
    }
    scene('c1d_ring',{speaker:'Unknown number',text:'“I’m Dieter Kern. I handle logistics for Mr Vasse. I’d prefer to talk somewhere the boy needn’t listen.”\n\nA cup touches a saucer on the line. “The waterfront café. Come before the coffee cools.”',
        choices:[{text:'Save the number.',onSelect:()=>storyMessage('Dieter Kern','South of the hotel. Table beside the window.')} ]});
    scene('c1d_dieter',{
        speaker:'Dieter Kern',
        text:()=>!read('papers')||read('hook')?'An empty cup. The sugar packet is folded into a boat.':
            'Kern has turned his spoon over so he can see the door in it.\n\n“Your editor asked for an interview with Mr Vasse last winter. I can give you an hour, alone, in Cairo.”\n\nHe folds his sugar packet into a boat. “All I want in return is the chance to answer your questions before I have to read them.”',
        get choices(){return !read('papers')||read('hook')?[later]:[
            act('“Why did Miriam change the destination?”',()=>coffee('press')),
            act('Let him keep talking. Watch the spoon.',()=>coffee('listen')),later];}
    });
    function coffee(hook){
        write('hook',hook);pocket('Kern’s card',1,true);
        const line=hook==='press'?'“Dr Hale changed nothing.” A drop of coffee lands on his cuff. “I owe you a better answer than that. Ask my employer.”':
            'When the porter in the reflection goes by, Kern leans closer. “A client can always call something back. Even after it has been sealed.”';
        file('invitation','An hour with Vasse',line+' Kern offered a car from the station and an interview fee. I haven’t agreed.');
        lead('coffee','yard','Meet Magdy’s cousin at the south gate. You can wait for the night shift there.');
        storyMessage('Magdy','The Swiss inspector comes at two in a white van. Cousin’s on the south gate. I’m taking the launch. Two angles are better than one.');
        checkpoint();
        Dlg.open('Dieter Kern',line+'\n\n“A car at the station. Five thousand Egyptian pounds for your time. Call me before the first train if you want it.” He leaves his card under the cup. The little boat tips over in the spill.',
            ()=>Dlg.open('Magdy   /   Voice message','“The Swiss inspector comes at two with a white van. My cousin has a vest, if you look like you lift things. Otherwise take cash. The old fence by the water has a hole above the lamp.”\n\n“I can get a camera on the water. Give me a wave if you see me. Actually, don’t.”'));
    }
    function waitUntil(minutes){
        // The skipped time includes a meal. No one loses the only inspection
        // by spending the afternoon on a job or reading a source's letters.
        if(Story.s.clock<minutes)Story.s.clock=minutes;
        if(Game.set.time===5)Game.hour=storyHour();
        eat(55);drink(75);
    }
    scene('c1d_bed',{
        speaker:'Room 41',text:'You can hear cutlery through the floor. The kitchen sends up bread, cheese and a flask of tea with the wake-up call.',
        get choices(){
            const c=[];
            if(!sflag('ch1_complete')&&Story.s.clock<18*60)c.push(act('Rest until sunset.',()=>waitUntil(18*60)));
            if(read('hook')&&!read('entry')&&Story.s.clock<23*60)c.push(act('Sleep until the night shift.',()=>waitUntil(23*60)));
            return [...c,act('Rest for half an hour.',()=>{clockAdvance(30);eat(25);drink(45);}),later];
        }
    });
    scene('c1d_gate',{
        speaker:()=>read('hook')?'Night shift':'Terminal guard',
        text:()=>!read('hook')?'“Not past the barrier. Try the shipping agent if you’re after a number.”':
            read('crossing')?'Two guards are comparing the gate book with a picture on a phone. The terminal is closed.':
            read('entry')?'A lorry draws up. The barrier lifts for the next load.':
            'In the guard hut a man with Magdy’s eyes taps a photograph of a wedding on the glass. “My cousin says you need a look at fourteen.” He draws a clock in the dust. Two o’clock.\n\nChoose a way inside to wait with the night crew until 01:25. You can finish your business in town first.',
        get choices(){
            if(!read('hook')||read('crossing'))return [later];
            if(read('entry'))return [act(inYard()?'Step out to the street.':'Return to the stacks.',()=>crossGate(!inYard())),later];
            const c=[];
            if(money()>=200)c.push(act('Pay 200 EGP for a nod at the gate.',()=>admit('bribe')));
            c.push(act('Borrow a vest. Walk in with the night shift.',()=>admit('vest')),
                act('Wait for the lamp to turn. Climb the east fence.',()=>playMinigame('portClimb',{},r=>r.ok?admit('fence'):startDialogue('c1d_gate'))),
                {text:'Stay in town for now.'});
            return c;
        }
    });
    function crossGate(inside){
        Game.fadeTo(()=>{
            const p=Game.player;
            [p.x,p.y]=inside?PortWatch.start():[41*TILE,38.4*TILE];p.dir=inside?DIR.down:DIR.up;
            PortWatch.reset();checkpoint();
        });
    }
    function admit(entry){
        if(read('entry'))return;
        if(entry==='bribe')storyPay(-200,'Night gate');
        write('entry',entry);waitUntil(25*60+25);
        lead('yard','row','Find VSSU 417882 in row 14, south of the second carrier. Stay out of the lamps.');
        const memory={
            bribe:'The guard nods. You see a second man farther down the line nod back. Magdy’s cousin points out a service lane.',
            vest:'You turn your collar up like the people ahead of you. In the glare everyone wears the same yellow. The vest will buy you a second if a lamp catches you.',
            fence:'The last lamp turns away. From the top rail you can see the inspection aisle below and the white stencilled numbers on the boxes.'
        }[entry];
        Dlg.open('01:25   /   Night shift',memory+'\n\n“Fourteen is the second stack from the water, back row. Go round the end if you need to. Wait behind steel for the lights to pass. Come to the front of the box and look at the number.”',()=>crossGate(true));
    }
    return {read,write,lead,checkpoint,inYard,indoors};
})();

// The two vantage points supply different eyewitness accounts. A notebook
// stays useful even if the player never finishes a camera activity.
(()=>{
    const {read,write,lead,checkpoint,inYard}=PortReport;
    const next=(text,id)=>({text,nextScene:'c1d_'+id}),act=(text,onSelect)=>({text,onSelect});
    const back={text:'Keep looking.'};
    function room(key,out){
        Game.fadeTo(()=>{
            const r=Game.maps[key]||(Game.maps[key]=buildRoom(key,window.POKE_MAP_1D,out));
            r.back=out;
            const p=Game.player;[p.x,p.y]=r.spawn;p.dir=DIR.up;
            Game.enter(r);checkpoint();
        });
    }
    const inside=()=>room('INT_CONTAINER1D',[48*TILE,53.6*TILE]);
    function board(){
        room('INT_FERRY1D',PSF.e.map(v=>v*TILE));
    }
    scene('c1d_row',{
        speaker:'VSSU 417882',
        text:()=>read('crossing')?'A customs seal holds the two doors together. The book is out of here.':
            read('watch')?'The yellow inspection lamp has gone out. The door is still resting on the folded manifest.':
            'A rubber wedge holds the near door open. Through the gap you see pale wood. Someone is whistling a tune, counting off the last few bars.\n\nMagdy texts. “White van coming round the end. Two minutes. Get out of sight.”',
        get choices(){
            if(read('crossing')||!read('entry'))return [back];
            if(read('watch'))return [act('Go back into the container.',inside),back];
            return [
                act('Slip inside. Leave the door on the wedge.',()=>observe('hide',false)),
                act('Take the crane stairs. Frame the inspection.',()=>playMinigame('portPhoto',{subject:'van'},r=>{
                    if(r.ok)observe('crane',true);else startDialogue('c1d_lens');
                })),back
            ];
        }
    });
    for(let i=1;i<=15;i++){
        if(i===14)continue;
        STORY_SCRIPTS['c1d_stack'+i]='c1d_number';
    }
    scene('c1d_number',{speaker:'Container yard',text:()=>{
        const n=Number((Game.talkId||'').replace('c1d_stack',''))||1;
        return 'Row '+String(n).padStart(2,'0')+'. '+(n<11?'The stacks are numbered in groups of five. The last group is farther south.':n<14?'Fourteen is farther east, towards the water.':'Fourteen is one stack west, towards the carrier.');
    }});
    scene('c1d_lens',{speaker:'Crane stairs',text:'The wind shakes the rail. There’s still time to brace the camera, or you can keep your eye on the people in the van.',
        choices:[act('Watch and write down the time.',()=>observe('crane',false)),next('Try for a photograph or get inside.','row')]});
    function saveFrame(what,where){
        const list=Story.s.photos||(Story.s.photos=[]);
        list.unshift({what,where,t:clockStr()});if(list.length>30)list.pop();
    }
    function observe(where,photo){
        write('watch',where);write('photo',photo);
        Story.s.clock=clockAt(2);if(Game.set.time===5)Game.hour=2;
        const line=where==='hide'?'A voice at the door says, “Count the seals. Leave the cases alone.” She taps twice on the wall by your ear. A man outside calls her Brandt.':
            photo?'In your viewfinder Lena Brandt lifts her hand to shade her eyes. A strand of copper wire holds the split band of her watch together. The driver and a second man check the seals.':
            'Two in the morning. A woman with a clipboard and two men. On the way down the ladder you hear the driver call her Brandt.';
        storyFile('van','Two in the morning',line);
        if(photo){
            skillXP('photography',15,'White van');
            saveFrame('Lena at the van','Crane stairs');
        }
        lead('row','crate','Inspect the unlabelled case at the far end of VSSU 417882.');
        checkpoint();
        startDialogue('c1d_inspection');
    }
    scene('c1d_inspection',{
        speaker:'02:00   /   The white van',
        text:()=>Story.s.storyFile?.find(o=>o.id==='van')?.text||'The white van pulls up beside row fourteen.',
        choices:[next('Wait for the engines to stop.','voice')]
    });
    scene('c1d_voice',{
        speaker:'Lena Brandt',
        text:'“Did you hear from the doctor?”\n\nOne man says something you miss under the crane bell. A pause.\n\n“Then leave the light on for her.”\n\nThe driver pulls the wedge away. The door swings shut, almost. A folded sheet of paper has caught under the sill.',
        get choices(){return [act(read('watch')==='hide'?'Switch on the little inspection lamp.':'Climb down and ease the door open.',inside)];}
    });
    scene('c1d_crate',{
        speaker:'The thirteenth case',
        text:()=>read('book')?'The cloth under the book has pulled a wire free. A red light starts to blink.':
            'You match twelve seals to twelve lines on the yellow sheet. The thirteenth has no number. Someone has chalked LIFTING GEAR on the lid. Four knots of green thread stick out from under its lid.\n\nMiriam used to do that at interviews. One knot for each name she wanted kept out of the paper.',
        get choices(){
            if(read('book'))return [next('Get out.','alarm')];
            return [act('Photograph the case beside the manifest.',()=>{
                playMinigame('portPhoto',{subject:'crate'},r=>r.ok?find(true):startDialogue('c1d_crate'));
            }),act('Keep the camera dark. Take a rubbing.',()=>find(false)),back];
        }
    });
    function find(photo){
        if(read('book'))return;
        write('book');write('crate_photo',photo);sflag('codex',true);
        pocket('The Codex',1,true);pocket('Miriam’s note',1,true);
        if(photo)saveFrame('The thirteenth case','VSSU 417882');
        skillXP(photo?'photography':'investigation',15,'The extra case');
        storyFile('crate',photo?'One frame, thirteen cases':'A rubbing from the lid',
            (photo?'Photograph of the extra case alongside the twelve recorded numbers.':'Pencil rubbing of the maker’s mark. The other twelve numbers copied by hand.')+
            ' Under the lid, a book wrapped in green cloth. A note in Miriam’s hand.');
        storyNote('The fifth fare','Father Bishoy. El-Fishawy, Thursday night. Ask him who paid for the fifth fare.');
        checkpoint();startDialogue('c1d_note');
    }
    scene('c1d_note',{
        speaker:'Miriam’s hand',
        text:'The nail heads are painted on. The lid lifts at a touch. A leather book in a green scarf. Four names, two boats, five strokes in the margin. You find a slip of paper in the seam.\n\n“Father Bishoy, El-Fishawy, Thursday. Ask him who paid for the fifth fare.”\n\nA second line, almost worn through. “You promised me I could read the story before you sent it.”',
        choices:[next('Tuck the book beneath the camera tray.','alarm')]
    });
    scene('c1d_alarm',{
        speaker:'Magdy   /   On the line',
        text:'The empty cradle clicks. Out in the yard a bell starts ringing.\n\n“Leave the bag on your shoulder. Freight steps to the ferry. I’ll be by the bread van.”',
        choices:[
            act('Run through the stacks.',()=>playMinigame('portChase',{},r=>r.ok?escape('run'):startDialogue('c1d_freight'))),
            act('Walk out with the ferry workers.',()=>escape('crew'))
        ]
    });
    scene('c1d_freight',{speaker:'Freight steps',text:'The loading crew opens the service door. The last van has to be on the next ferry.',
        choices:[act('Fall in behind the crew.',()=>escape('crew')),next('Try the open lane again.','alarm')]});
    function escape(how){
        if(read('crossing'))return;
        write('crossing',how);clockAdvance(how==='run'?12:24);
        lead('crate','deck','Talk to Magdy beside the bread van before the ramp drops.');
        Dlg.open('The free ferry',how==='run'?'You catch the ramp just as it comes up. Two men run to the edge of the quay. By the time one thinks to take out a phone, a bus has rolled between you.':
            'Two dozen tired workers file past the ticket cabin. You walk with them, carrying the case like the heaviest lunch box in Port Said. The ramp lifts behind you.',board);
    }
    // Room saves normally resume at the street. For a crossing there is no
    // street until the bill is settled. Restore the deck even after a reload.
    const A=AREAS.journalist;
    const begin=A.newGame;
    A.newGame=function(){
        PortWatch.reset();C1D.ship=null;C1D.shipN=0;
        begin.call(this);
    };
    A.beforeExit=()=>{
        if(Game.map.key==='INT_FERRY1D'&&sflag('ch1d_magdy_paid')===undefined){
            Game.player.y=Game.map.exit.y-5;startDialogue('c1d_deck');return true;
        }
        if(Game.map.key==='INT_CONTAINER1D'&&read('book')){
            Game.player.y=Game.map.exit.y-5;startDialogue('c1d_alarm');return true;
        }
        return false;
    };
    A.door=d=>{
        const key=d.to;
        if(key==='INT_SCA1D'&&(Story.s.clock<540||Story.s.clock>=1020)){
            Dlg.open('Canal Authority','The public counter opens at nine and closes at five. Shipping inquiries go to the agency in the old town.');return true;
        }
        return false;
    };
    A.clockPassed=()=>{
        if(!sflag('ch1_complete')&&!read('watch'))Story.s.clock=Math.min(Story.s.clock,read('entry')?clockAt(1,58):clockAt(1,25));
    };
    A.sync=()=>{
        C1D.ship=null;PortWatch.reset();
        const m=Game.maps.ch1,e=m.ents.find(o=>o.id==='c1d_magdy');
        if(e&&read('magdy'))e.gone=true;
        if(read('studio')){
            for(const id of ['claire','magdy','hotel','studio'])taskDone('c1d_'+id);
            if(!read('papers')&&!Story.s.tasks.some(t=>t.id==='c1d_agent'&&!t.done))task('c1d_agent','Collect the shipping papers from the agency.');
        }
        if(!read('entry')&&inYard()){Game.player.x=41*TILE;Game.player.y=38.4*TILE;}
    };
    A.frame=dt=>{
        c1dShips(dt);
        if(Game.map.outdoor&&read('crossing')&&sflag('ch1d_magdy_paid')===undefined){board();return;}
        PortWatch.step(dt);
    };
    A.overlay=(g,cx,cy)=>PortWatch.draw(g,cx,cy);
    NEEDS_WHERE.journalist='Water at the clay jars and the public tap. The market grill and the food carts sell meals. Room 41 has a flask of tea and bread.';
    const contact=(name,key,when,text)=>{
        PHONE_CALLS.push({name,when:()=>Game.player.bg==='journalist'&&when(),scene:key});
        scene(key,{speaker:name,text});
    };
    contact('Magdy Hanna','c1d_help',()=>read('magdy')&&!read('crossing'),()=>
        read('watch')?'“You need to get that case open before they lock up.”':
        read('entry')?'“Last row, second from the water. Watch the moving lights. Steel throws a very good shadow.”':
        read('hook')?'“Meet my cousin at the south gate. Go in with the crew if you don’t want to spend anything.”':
        read('papers')?'“Kern is waiting at the waterfront café, south of your hotel.”':
        read('studio')?'“The shipping office is west of my studio. Ask the clerk.”':
        read('hotel')?'“Studio Magdy. Look for the photograph of the fish.”':'“Check in first. You’ll need the room.”');
    contact('Claire (Paris)','c1d_editor',()=>read('claire'),()=>sflag('ch1_complete')?'“Call me from Cairo.”':
        read('crossing')?'“From the station, please. Before you get into anybody’s car.”':
        read('papers')?'“A manifest proves what they put on a piece of paper. I want to know what they put on that ship.”':
        '“Look for the copy the lender keeps. Everybody forgets there are two.”');
    contact('Dieter Kern','c1d_office',()=>read('hook')&&!sflag('ch1_complete'),'“I can have a driver meet you at the station. Let me know before you leave.”');
    contact('Dr. Amira Sayed','c1d_ministry',()=>read('teaser'),'“I’ll be in Cairo. Keep the original with you.”');
})();
