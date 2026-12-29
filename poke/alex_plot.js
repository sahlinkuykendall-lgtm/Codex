// Chapter III • The Fifth Fare. Only the dispatcher's copy of the account gets
// here. A timetable, a witness and a signed statement are different things.
const AlexPlot=(()=>{
    const leave=['Leave it for now.',()=>{}];
    const leads={
        window:['launch','Find Dina at the launch office','Ask which ferry could see the Theodora.'],
        sight:['quay','Meet Dina on the waterfront','Check the ferry window north of the launch office.'],
        day:['pillar','Read the Serapeum wall','Ask the guide at Pompey’s Pillar for a daylight tour.'],
        night:['pillar','Find Petamun’s way out','Return at night or get a permit from Hoda at Marine survey.'],
        jars:['catacombs','Decide who gets the scrolls','At Kom el-Shoqafa, call Hoda, seal the chamber or contact Sabri.'],
        skipper:['boat','Book a dive with Yannis','He accepts work in place of cash. Sabri also runs a boat.'],
        count:['launch','Sign out at Dina’s window','Check the fifth fare before the launch leaves.'],
        dive:['fort','Dive beneath Qaitbay','Meet your boat at the citadel. The launch waits for you.'],
        disk:['launch','Read the bronze disk','Take it to the chart in Dina’s office.'],
        delta:['bus','Take the Delta minibus','The disk points east to Tanis. Finish any business on this shift.'],
        done:['bus','Travel to the Delta','Board your minibus for Tanis. Misr Station connects to Cairo.']
    };
    function goal(c){const [id,title,text]=leads[c.f.stage]||leads.window;return {id,title,text};}
    function intro(c){
        const r=c.old.flags;
        c.film='train';
        c.seq([
            [r.ch2_travel==='car'?'The coastal road':'The northbound train',r.ch2_travel==='car'?'The driver kills the radio. “Open your window.” Long before you see the sea, you can taste it.':r.ch2_travel==='shift'?'Ink from the books you loaded at Ramses has printed a second ticket across your palm. Outside the glass, the first strip of blue.':'At the first glimpse of blue, a little girl changes sides of the carriage. Within a minute everyone is sitting on the left.'],
            ...AlexPress.arrival(c),
            ['Bishoy   /   voice message','“Twenty-eight minutes. That’s how early the villa booked Miriam’s crossing. See if somebody watched her get on. Dina’s at the launch office.”'],
            ['The Eastern Harbour',r.ch2_reader==='foundation'?'The Theodora is already anchored over a line of marker buoys. On deck, a woman holds a photograph against the light. You recognise the torn edge of your own page.':'The Theodora swings at anchor. Every few minutes the crew drops a weighted line. Whatever they came for, they’re still looking.']
        ],()=>{
            c.film=null;c.f.stage='window';
            c.note('Brass clips','People with brass clips outside the landmarks have jobs of their own. Ask about one, then check the desk on the left inside the address they mention. A green clip means you have business there.\n\nUse E on an open casebook lead to pin the address. T returns to Dina’s trail. Decisions made after boarding stay in Alexandria.');
            c.note('Miriam’s crossing','Find Dina at the launch office in Eastern Harbour. The villa paid before Miriam missed her check-in. Nobody in Cairo could say who stepped aboard.');
            c.say('Misr Station','Find Dina at the launch office on the Eastern Harbour. The compass points there. M opens the map. Press C to find a tram, or walk northwest. Use E at doors and to talk. A brass clip marks a local story. Saif has one just to your left.');
        });
    }
    function windowVisit(c){
        const r=c.old.flags,f=c.f;
        const lines=[['Dina','One telephone rings. She puts it under her chin and answers the other. “Five minutes to unload a boat. Twenty to get the same number of people off it as we put on.”']];
        if(c.old.chapter1?.c1_exit==='convoy')lines.push(['Under the glass','A blank form from the Giza crew. One extra box at the bottom. Count checked by __________.'+(r.ch2_crew==='museum'?' The museum is paying for the return trip.':'')]);
        function quay(){
            f.stage='sight';c.note('The ferry window','Dina will meet me directly north of the office. The outbound ferry passes two cranes. Which point can we use again?');
            c.say('Dina','“We’ll do the trip ourselves. Come to the red bollard just north of here. You can see the whole harbour in the window of a ferry.”');
        }
        c.seq(lines,()=>{
            if(r.ch2_credit==='byline'){
                f.ch3_survey_open=true;
                return c.say('Hoda   /   incoming','“I’ve opened the survey room. Hana called. The Foundation asked for her home address. She wants you on the line.”',[
                    ['Take the call for her.',()=>{f.ch3_call='answer';c.say('Hana','“Give them the museum switchboard. And if they ask again, tell them I commute from the moon.” She signs the binding note herself.',()=>verified(c,'call'));}],
                    ['Stay with her while she answers.',()=>{f.ch3_call='listen';c.say('Hana','“You can ring me here.” A pause. “You just did.” She sends Hoda her own signed version of the binding note.',()=>verified(c,'call'));}]
                ]);
            }
            if(r.ch2_credit==='initials')return c.say('Dina', 'She shields the names with her palm. “H.M. on the binding. West landing on the other slip. The dispatch call came twenty minutes before the six o’clock bell. Which run?”',[
                ['18.20  /  Return',quay],
                ['17.40  /  West landing',()=>verified(c,'log')],
                ['Walk the quay with Dina.',quay]
            ]);
            quay();
        });
    }
    function verified(c,how){
        const r=c.old.flags,f=c.f;
        f.ch3_sightline=how;f.stage='day';f.ch3_dina=true;
        const basis=how==='quay'?'Dina puts her own name under the angle in your sketch.':r.ch2_stamp?'Dina calls the worker privately. She confirms the shift stamp and time. No names go in the log.':'The worker asked to stay out of it. Dina pulls the public timetable instead and checks the angle from the office window.';
        c.note('The empty seat','The ferry had a view of the yacht. Miriam’s unused ticket is still on its spike. Check the carving in daylight at Pompey’s Pillar.');
        c.seq([['The west landing',basis+' At that angle a passenger could see the yacht, but the awning hides the gangway.'],
            ['Dina','She slides a ticket off a spike. “Both halves. Know what that means? Whoever paid for Miriam, nobody tore this ticket.”'],
            ...AlexPress.lead(c),
            ['Dina','“Here’s my number. Go on, show me that little drawing.” She turns the tracing through a quarter turn. “That’s the gallery under Pompey’s Pillar. You want the light coming down the steps.”']]);
    }
    function daylight(c){
        const closed=c.hour()<8||c.hour()>=16;
        c.say('Serapeum   /   day gallery',closed?'The gate closed at four. The guide offers to meet you in the morning.':'A shaft of sunlight crosses a patch of old plaster. Beside it, the edges of the stone almost meet.',[
            [closed?'Return for the eight o’clock tour.':'Lay the tracing against the stone.',()=>{
                if(closed)c.wait(8);c.pass(15);c.f.stage='night';
                c.note('The gallery wall','Wave, reed, sun. Start at the water and read upwards. The false wall opens west. Return at night. Hoda can arrange access at Marine survey.');
                c.seq([['The gallery','A wave. One reed rooted in it. The sun balanced on the tip. All three fit the little holes along the fold of the Codex.'],
                    ['Gallery guide','“See that crack? It runs right through the west wall. At night you can hear the sea.” He checks that no one is close enough to hear. “Dr. Nasr can put you on the night survey.”']]);
            }],leave]);
    }
    function passage(c){
        const f=c.f;
        const ready=c.hour()>=19||c.hour()<5;
        const start=permit=>{
            f.ch3_permit=permit;if(!ready)c.wait(19);
            c.play('tomb');
        };
        c.say('The west wall', (ready?'A guard works the gallery with a torch.':'The gallery is still open to visitors. You can wait here for the night watch.')+' The passage runs west towards Kom el-Shoqafa.',[
            ...(f.ch3_pass?[['Show Hoda’s night permit.',()=>start(true)]]:[['Ask Hoda for a night permit first.',()=>{c.pin='survey';c.say('Night survey','Marine survey is on the Corniche. Take the stamp back here.');}]]),
            ['Slip past the night watch.',()=>start(false)],leave]);
    }
    function chamber(c,r){
        const f=c.f;
        f.stage='jars';f.ch3_lena_freed=r.freed;f.ch3_rescue=r.rescue;
        c.rel('lena',r.freed?25:-20);
        if(r.cistern){f.ch3_cistern=true;c.bag['Faience seal']=1;}
        if(r.fragment){f.ch3_fragment=true;c.bag['Petamun’s margin']=1;}
        c.bag['Petamun’s first letter']=1;c.bag['Jar label photographs']=1;
        c.pass(r.waited?115:85);c.enter('catacombs');
        c.note('House I   /   The daughter library','Forty scrolls under Kom el-Shoqafa. One label carries the little fork. Petamun’s letter sends us to the Pharos blocks beneath Qaitbay.');
        const l=c.old.flags.ch2_reader==='wassef'?'Wassef’s word cards make sense of the salt-stiffened lines.':'Bishoy reads from your photograph over the phone.';
        c.seq([['Kom el-Shoqafa',r.freed?'In the passage behind you, Lena coughs twice. A third cough turns into a laugh. “I had a perfectly good plan,” she says. She is still holding your sleeve.':'A scrape of iron behind the wall. Later you see Lena through a gap in the stone, hauling herself over the lip of the shaft. She sees you too.'],
            ...AlexPress.recollection(c,r),
            ['House I', 'Forty scrolls. On one label, Sophocles. The Shepherds. You photograph the little fork beside the title. The same mark is on a comedy two jars over.'],
            ['Petamun’s first letter',l+' “The night the Serapeum burned, my brother came back for his sandals. I struck him for it. He had carried three men out barefoot.”'],
            ['Petamun','“I left the key where the lighthouse fell into the sea.” The number of jars, the route under the wall, the broken seal. For the first time, you can prove the book tells the truth.']
        ],()=>custody(c));
    }
    function custody(c){
        const f=c.f;
        function assign(k,text){
            f.ch3_scrolls=k;f.stage='skipper';c.pass(20);
            if(k==='sell'){c.money+=40000;c.rep('keepers',-10);f.ch3_print=true;}
            if(k==='report'){c.rep('ministry',10);c.money+=f.ch3_index?4000:2000;}
            c.note('Forty jars',text);
            c.say('The lower chamber',text+' Dina texts a number for Captain Yannis at the dive shed. “Tell him you can lift a tank.”');
        }
        c.say('The first House','The water is dropping. A conservator could get in now. Sabri offers 40,000 for one roll, in cash.',[
            ['Report the chamber to Dr. Hoda.',()=>assign('report','Hoda arrives carrying empty crates and a loaf of bread. “We’re going to be here a while.” The survey pays '+(f.ch3_index?'4,000':'2,000')+' EGP.')],
            ['Seal the chamber. Keep the bearings.',()=>assign('hide','You pack the crack with loose stone. Only your notebook holds the way back.')],
            ['Sell one to Sabri.   +40,000 EGP',()=>c.say('Sabri','“Once my buyer takes it, I can’t get it back.”',[
                ['Hand over the roll.',()=>assign('sell','Sabri lifts one roll out. His wet thumb leaves a grey crescent on the label. Thirty-nine remain.')],['Keep it.',()=>custody(c)]
            ])],
            ['Take the photographs to the library first.',()=>{c.pin='books';c.say('Bibliotheca','The keeper locks the lower door behind you. Return here after comparing the labels.');}]
        ]);
    }
    function skipper(c,market=false){
        const f=c.f;
        function book(boat,work=false,cost=0){
            if(c.money<cost)return;
            c.money-=cost;f.ch3_dive_boat=boat;f.ch3_shift=work;
            if(work)c.pass(60);
            if(boat==='sabri'){f.ch3_leak=true;f.heat=(f.heat||0)+1;}
            f.stage='count';
            const text=boat==='sabri'?'A coast guard launch photographs the hull. Sabri makes a call with his palm over the receiver.':boat==='zaki'?'“You stopped the boat for me. My shoulder still hurts. We’re square.”':work?'The last tank rolls into its cradle. Yannis puts your name above his on the crew sheet.':'Yannis makes you check the spare mask before he accepts your fare.';
            c.note('A berth to Qaitbay',text+' Get Dina’s signature at the launch office.');
            c.say('The crew list',text+' Every skipper signs out at Dina’s window.');
        }
        if(market)return c.say('Sabri','“Five hundred. No questions and no receipt.” His boat has had three names painted over the original.',[
            ...(f.ch3_ice==='market'?[['Show Maysa’s tally. Ride free.',()=>book('sabri')]]:[]),
            ...(c.money>=500?[['Pay 500 EGP for the unlicensed boat.',()=>book('sabri',false,500)]]:[]),
            ['Look for legal passage.',()=>{c.pin='boat';c.say('The shed','Yannis takes work in place of a fare.');}],leave]);
        const opts=[];
        AlexPress.berth(c,opts,book);
        if(f.ch3_names==='union'||f.ch3_ice==='crew')opts.push([f.ch3_names==='union'?'Board with the relief crew.':'Take Maysa’s ice run.',()=>book('yannis')]);
        if(c.old.chapter1?.ch1c_zaki_saved)opts.push(['Call Captain Zaki.   Favour',()=>book('zaki')]);
        if(f.ch3_poet==='returned')opts.push(['Accept the family berth.',()=>book('yannis')]);
        if(c.money>=3000)opts.push(['Pay Yannis 3,000 EGP.',()=>book('yannis',false,3000)]);
        opts.push(['Unload the tanks.   One hour',()=>book('yannis',true)],['Ask Sabri at the fish market.',()=>{c.pin='market';}],leave);
        c.say('Captain Yannis','“Three thousand for the boat. Or you get that lot off the truck and we’ll call it even.” He points to a load of cylinders.',opts);
    }
    function count(c){
        const f=c.f;
        function amend(){
            c.say('Dina','A deckhand wades back with his clothes over his head. He climbs onto the relief boat. Both skippers have counted him. “Right,” says Dina. “Who’s got a pencil?”',[
                ['Bring both skippers a carbon copy.',()=>record('carbon')],
                ['Radio both crews. Just the time and count.',()=>record('radio')]
            ]);
        }
        function record(kind){
            f.ch3_manifest=kind;f.stage='dive';
            const paper=kind==='carbon';
            if(paper){c.pass(19);c.bag['Blank carbon pair']=1;}
            else{c.pass(3);f.ch3_call_sign=true;}
            const line=paper?'Two signatures. A copy for the deckhand. Dina tucks a second pair of blanks into your case. The yacht team is already down. Approach under the blocks.':'Two replies. Five aboard, four returning. The Theodora heard your call sign. You can reach the shrine first, but use the statue line to come up.';
            c.note('The fifth fare',line+' Meet the launch at Qaitbay Citadel.');
            c.say('Dina',line+' “Your boat’s waiting below the fort.”');
        }
        c.say('Dina','“While they load, can I see those labels?” She holds the photograph by one corner. The little fork sits just outside the column of titles.',[
            ['Slide the margin over the photograph.',()=>{
                f.ch3_heron=true;c.note('The second column','Heron. Boatman. Four passengers, five fares. The fork repeats beside different plays.');
                c.seq([['The worn margin', (f.ch3_index?'The index gives you the first word.':'Dina fetches a retired Greek teacher from the queue.')+' You ease the paper sideways until a fifth stroke appears.'],
                    [c.name,'“Heron. Boatman. Four passengers, five fares.”'],['Dina','“Don’t you start. I’ve got one of those out there now.”']],amend);
            }],['Put the photograph away.',amend]
        ]);
    }
    function dive(c){
        const f=c.f,night=c.hour()>=12||c.hour()<5;
        c.say('Off Qaitbay',(f.ch3_dive_boat==='sabri'?'Sabri drops you a little short of the mooring. ':'')+(night?'The current has picked up. ':'A calm morning. ')+(f.ch3_manifest==='carbon'?'The low passage runs beneath the blocks.':'Keep the statue line for your return.'),[
            ['Go over the side.',()=>c.play('dive')],
            ...(night?[['Wait for calm water at seven.',()=>{c.wait(7);dive(c);}]]:[]),leave]);
    }
    function landing(c){
        const f=c.f;f.stage='disk';c.bag['Bronze star disk']=1;c.pass(52);
        c.note('The bronze star disk','Three stars punched through bronze. Dina has a chart and a good lamp at the launch office.');
        c.say('Back on the quay',(f.ch3_lena_freed?'Your line catches. A gloved hand frees it. Lena, still in a bandage, gives a brisk little salute.':'Aboard the Theodora, Lena watches you climb out. She turns away when you see her.')+' Salt water drains out of three holes punched through the disk. Take it to Dina’s chart.');
    }
    function disk(c){
        const f=c.f;
        function chart(k){
            f.ch3_disk_reader=k;f.stage='delta';c.pin=null;
            c.note('Tanis','The three stars mark the ruin field at Tanis. At night, turn the disk against the sky there. The eastbound minibus leaves from Raml.');
            c.seq([[k==='chart'?c.name:k,'“There.” Three small circles of light touch the same canal. The middle one falls on the name Tanis.'],
                ['Dina','She drapes her wet cardigan across the heater. “You’re on my sleeve.” The deckhand stands up.'+(f.ch3_manifest==='radio'?' The night boat calls twice. He beckons you towards the handset.':' He takes his copy upstairs. The hatch to the pilots’ loft stays open.')],
                ['Dina',f.ch3_relief?'“You’ve already got the pilot’s chart. Keep it dry. The eastbound minibus leaves from Raml.”':'“Eastbound minibuses go from Raml. But if you want the man who changed boats, you’ve got until the end of this shift. Come back to my desk.”']]);
        }
        const opts=[['Turn the disk over the chart.',()=>c.play('stars')]];
        if(c.old.flags.ch2_reader==='bishoy')opts.push(['Call Father Bishoy.',()=>chart('Bishoy')]);
        if(c.old.flags.ch2_amira||c.old.flags.ch2_reader!=='foundation')opts.push(['Send Amira the rubbing.',()=>chart('Amira')]);
        c.align=()=>chart('chart');
        c.say('Dina','“What happens if we put the lamp behind it?”',opts);
    }
    function relief(c){
        const f=c.f,paper=f.ch3_manifest==='carbon';
        const hint=paper?'Three charts. On the oldest, the jetty ends at a bend in the coast. A tidy patch of sea replaces it in the other two.':'Two voices overlap on the receiver. The first is close by. The other is repeating each position in a woman’s voice.';
        c.say(paper?'Pilots’ loft':'Floating relay',hint,[
            ...(paper&&f.ch3_radio==='air'?[['Use the pilot’s call sign from the broadcast.',()=>{
                f.ch3_relief='calls';c.note('Across the air','Two calls reach the relay at Lake Manzala.');c.say('Pilot','“Two short calls. My sister will hear you all the way to the lake.”');
            }]]:[]),
            [paper?'Match the coastlines at the bend.':'Tune past the first voice.',()=>{
                const line=paper?'The jetty stayed in use for years after it vanished from the chart. The pilot rolls a blue tracing for his sister on Lake Manzala.':'Two short calls. The pilot’s sister on Lake Manzala has been relaying positions for fishing boats beyond the official service area.';
                f.ch3_relief=paper?'tracing':'calls';if(paper)c.bag['Blue tracing']=1;
                c.note(paper?'A missing jetty':'Two short calls',line);c.say('The relief boat',line);
            }],leave]);
    }
    function resolve(c,k,r){
        if(r.left||r.failed){
            if(k==='tomb'||k==='dive')c.say('Back at the entrance',r.failed?'The crew brings you back up. The boat is paid for. Take another run when you’re ready.':'You can start again here. Your passage is still good.');
            return;
        }
        if(k==='tomb')return chamber(c,r);
        if(k==='dive')return landing(c);
        if(k==='docket')return AlexPress.matched(c);
        if(k==='sight')return verified(c,'quay');
        if(k==='stars')return c.align();
    }
    function visit(c,id){
        const f=c.f;
        if(id==='launch'){
            if(f.stage==='window')return windowVisit(c);
            if(f.stage==='count')return count(c);
            if(f.stage==='disk')return disk(c);
            if(f.stage==='delta'&&!f.ch3_relief)return relief(c);
            return c.say('Dina',f.ch3_complete?'A new pair of hands takes the phones. Fresh charts rustle overhead.':goal(c).text);
        }
        if(id==='quay')return f.stage==='sight'?c.play('sight'):c.say('The ferry window','Two cranes swing together in the glass. The red mooring post holds steady.');
        if(id==='pillar'&&f.stage==='day')return daylight(c);
        if(id==='pillar'&&f.stage==='night')return passage(c);
        if(id==='catacombs'&&f.stage==='jars')return custody(c);
        if((id==='boat'||id==='market')&&f.stage==='skipper')return skipper(c,id==='market');
        if(id==='fort'&&f.stage==='dive')return dive(c);
        if(id==='bus'&&f.stage==='done'&&c.handoff)return c.say('The eastbound minibus','“Your bag’s under the seat. Ready?”',[
            ['Travel to the Delta.',()=>Voyage.open(c)],['Stay in Alexandria.',()=>{}]]);
        if(id==='bus'&&f.stage==='delta')return c.say('The eastbound minibus','The harbour shift changes when you leave. Your seat is covered. This records your departure for the Delta.',[
            ['Board for Tanis.',()=>c.finish()],['Stay in Alexandria.',()=>{}]]);
        if(id==='train'&&!window.ALEX_PREVIEW)return c.say('Misr Station','A return ticket takes you back to Cairo. Your original departure stays on file.',[
            ['Revisit Cairo.',()=>c.revisit()],leave]);
        return AlexLocals.visit(c,id);
    }
    return {goal,intro,visit,resolve};
})();
