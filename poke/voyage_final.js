// The last watch. The personal price of reading the Book is settled BEFORE
// disposition of the archive. Neither action can silently overwrite the other.
const VoyageFinal=(()=>{
    const at=(at,goal,text,extra={})=>({at,goal,text,...extra});
    const item=(...a)=>({...at(...a),spot:'exhibit'});
    const story=(id,title,...steps)=>({id,title,steps});
    const name=k=>({amira:'Amira',youssef:'Youssef',miriam:'Miriam',nour:'Nour',lena:'Lena',karim:'Karim',ibrahim:'Ibrahim',radwan:'Radwan'})[k];
    const available=(c,k)=>{
        const f=c.f;
        if(f.claimed===k&&(f.ch13_missing||f.claim_lost))return false;
        return {amira:!f.amira_left,youssef:!['jailed','left','estranged','arrested'].includes(f.youssef_state),
            miriam:f.miriam_state==='saved',nour:f.ch11_nour,lena:f.lena_choice==='defect'&&!f.lena_dead,
            karim:!f.karim_dead&&f.ch9_gebali_heir==='karim'&&c.rep('gebali')>=20,radwan:f.radwan_path==='honest'&&!f.radwan_dead}[k];
    };
    const team=c=>['amira','youssef','miriam','nour','lena'].filter(k=>available(c,k));
    const lead=c=>({archaeologist:'Gamal',inspector:'Rais Gad',fixer:'A contract driver',journalist:'A sound engineer'})[c.bg]||'A shift hand';
    const reunion=c=>({
        archaeologist:(c.f.payroll==='paid'?'Gamal rubs the same two fingers together. “We did get it last time. How about this time?”':'Gamal will sign when he sees the money. “Eleven days on the first job. I’m counting the minutes on this one.”')+(c.f.c1_exit==='convoy'?' He lays the creased convoy list beside the new sheet. The same shifts are missing.':''),
        inspector:'Gad lifts a corner of the tarp. The guard has signed for six empty cases. “Count from the bottom. Use your hands.”',
        fixer:'“They’ll pay me to drive all the way in here. How do they think I get home?” You recognise the faded blue of the form. There’s a second load on the back.',
        journalist:'Behind a van a night shift walks out, one at a time. The camera is pointed at the empty press gate. A sound engineer hands you the microphone. “Want to check the levels?”'
    })[c.bg];
    const fence={
        archaeologist:['Hand over the new shift sheet.','Gamal circles the hours. “Keep the initials as they are.” He folds a copy into his breast pocket.','A night shift, in the crew’s own hand'],
        inspector:['Count them. Slip him the carbon.','Seven cases. The guard rubs a line of blue ink off his thumb. “I’ll keep it till they ask.”','Seven cases counted by Rais Gad and the gate guard'],
        fixer:['Show him the price of the return trip.','He knows that airstrip. His truck settles across the outgoing lane. The driver lights a cigarette.','The return load, held at the barrier'],
        journalist:['Ask the crew for a sound check.','They give a name and the work they did. One woman shakes her head. You lower the mic. The next man wants to do his bit again.','The shift recording, with permission']
    };
    const field=c=>c.f.ch13_column_pledges||c.pledges();
    const signed=c=>field(c).map(k=>({river:'the river crews',readers:'the readers',field:'the field crews'})[k]);
    const under=c=>!!c.f.descended;
    const gate=c=>under(c)&&!!c.f.ch14_door;
    const ops=c=>gate(c)&&!!c.f.ch14_surge;
    const staff=c=>c.f.ch14_ally&&available(c,c.f.ch14_ally)?name(c.f.ch14_ally):'Relay operator';
    const old='The cage is still on the surface.',shut='Seven empty recesses. The door holds fast.',wet='The lower hall has the only working line into this gallery.';
    function keys(c){
        return [
            ['The first leaf lies on a bed of bronze pins. What should touch them?',['The inked edge','The holes in the page','A blank margin'],1,'The holes fit over the pins.'],
            ['The disk from Alexandria turns. Which mark can you hold still?',['The fixed star','A wave','The centre of a letter'],0,'Use the star which never moves.'],
            ['Tanis. A corner of the pattern repeats above the door.',['Put the grid under the clasp','Cover the top row','Slide the grid across the disk'],2,'The disk goes under the grid.'],
            [c.route.includes(7)?'The breath in the oracle chamber, seven pulses long.':'The record from Bahariya carries seven pulses.',['Give the boatman’s name','Speak the Word of Amun','Knock on the lintel'],1,'The Word of Amun travels on the breath.'],
            ['A band of bronze. Even the pencil has picked up its texture.',['Transfer the rubbing','Give up the box','Scrape the sign away'],0,'Your rubbing carries the sign.'],
            ['Philae. A white deposit runs around the stone at one height.',['Match the shadow','Line up the teeth','Match the old waterline'],2,'Follow the white waterline.'],
            ['A last empty space. The alphabet begins here.',['The final word','The First Letters','A royal seal'],1,'Set the First Letters in place.']
        ];
    }
    const safe=(c,k)=>c.rel(k)>=50||(c.f.ch13_gear||[]).includes(k);
    function recover(c){
        return [
            ['Relay Lena’s order to stand down.','One man obeys. The box slides along the rail.',c.f.lena_choice==='defect'],
            ['Call in Radwan’s evidence team.','They take it right out of his hands. Someone remembered the gloves.',c.f.radwan_path==='honest'],
            ['Call for the Gebali winch.','The loading sling flies back through the slot. The crew applauds.',c.rep('gebali')>=80],
            ['Give Miriam the microphone.','She knows the warning by heart. He looks up at the first word. You lift the box away.',c.f.miriam_state==='saved'],
            ['Slip behind the survey screen.','He turns to trim the wick. His hands close on the empty cloth.',c.skill('stealth')>=4]
        ].filter(x=>x[2]).map(([label,reply])=>[label,d=>{d.f.vasse_has_book=false;d.f.ch14_recovered=true;},reply]);
    }
    function release(c,outcome){
        const f=c.f;
        if(f.ch14_book)return;
        f.ch14_book=outcome;
        f.claim_lost=!!(f.claimed&&outcome==='read'&&!f.bound);
        f.ch13_missing=false;
        if(f.claimed==='miriam'&&f.miriam_state!=='dead'){
            if(f.claim_lost)f.miriam_state='lost';
            else if(f.miriam_state==='lost')f.miriam_state=f.miriam_wish||'saved';
        }
        if(outcome==='taken'){f.takeover=true;f.bc3_library='sell';f.ch14_buyer='Vasse';f.vasse_state='departed';}
        if(outcome==='burn'){c.note('One page','The Book was burnt outside the Library. The shelves still stand.');}
    }
    function access(c){
        const f=c.f;
        const publicLine=!(c.rep('ministry')<=-50&&c.rel('amira')<=-10&&f.radwan_path==='corrupt');
        const local=c.rep('keepers')>-50||field(c).some(k=>k==='field'||k==='river');
        const buyer=!!f.vasse_offer||c.rep('gebali')>-10;
        return {local,buyer,publicLine,emergency:!publicLine&&!local&&!buyer};
    }
    const quote=c=>Math.min(25000000,4000000+(c.f.ch4_rolls||40)*50000+(c.f.ch14_labels?5500000:0)+(c.f.ch14_jars?7000000:0)+(c.f.house_6b&&!c.f.ch12_left_in_place?2000000:0)+(c.f.ch3_scrolls==='sell'?0:1000000)+(c.f.ch14_index?2000000:0));
    const label=c=>c.f.ch14_martha?'Martha, return crossing':'Unidentified expense, documents attached';
    const choiceOfCustody=c=>{
        const a=access(c);
        return [
            [a.emergency?'Ask for a witnessed emergency deposit.':'Read the site number into the Ministry line.',v=>{v.f.bc3_library='reveal';v.f.ch14_emergency=a.emergency;},'“I’m under the causeway. I have an inventory and people who can verify it. Get somebody down here who knows what happens to wet paper.”\n\nA woman asks you to spell your name. Farther from the phone somebody says, “Ask how wet.”',()=>a.publicLine||a.emergency],
            ['Hand over the field book. Bring the lamps.',v=>{v.f.bc3_library='reseal';},'“I want to know how many people are still inside before we put the door back.” The foreman starts counting at the far end.',()=>a.local],
            ['Initial the collector’s packing list.',v=>{v.f.bc3_library='sell';},'“I want the money cleared before the first wheel leaves the ground. Put that in too.” The man at the scale tears off two identical slips.',()=>a.buyer],
            ['Clear the room. Bring a flame to the shelves.',v=>{v.f.ch14_fire_pending=true;},'“Take the living out. Count them twice. When I give you the lamp, shut the door.” A surveyor leaves a folder open on the cart.']
        ];
    };
    const down=c=>c.f.ch14_ally;
    const surface=c=>team(c).filter(k=>k!==down(c)).map(k=>({
        amira:'Amira gets a conservator on the phone.',youssef:'Youssef has blocked the road. “Anybody have change for the parking attendant?”',
        lena:'Lena talks two men off the ladder by name.',nour:'Nour hears the intake drawing air. “Switch over, now.”',miriam:'Miriam changes the plan in pencil. The rope lands on the right side of the well.'
    })[k]).join(' ');
    const companion=c=>({amira:'Amira runs her thumb round a missing star. “It was here.”',youssef:'Youssef scratches the ladder with his key. The first mark is already under water.',
        nour:'Nour feels a slack loop just under the surface. “I’ll take the bag.”',lena:'Lena holds up two fingers. Two torch beams vanish from the ladder.',
        miriam:'Miriam stops on the last rung. “Leave the plaster to me.”'})[down(c)]||'The stain on the ladder is a hand above the water. A dry line hangs from the last rung.';
    Voyage.add(14,{
        title:'Beneath Giza',subtitle:'The second column',
        districts:['The causeway','Osiris Shaft','The Library','The water gate'],
        intro:['The night shift',c=>'The lights come on one bank at a time. A truck has backed over the tea table. In the dirt a man squats beside the stove, straightening the little metal legs.\n\nThe Foundation has a permit for one night of restoration. '+lead(c)+' waves from the crew gate.'],
        places:[
            ['crew','Crew gate','camp',lead,'Punch clock','A tooth is missing on the wheel. Every eighth worker clocks in a minute early.','“You’re on the changeover, then?”'],
            ['fence','Sphinx enclosure','ruin','Hatem','Gate ledger','Six passes have been torn out. One left, with the stamp upside down.','“A gate will tell you a great deal about who they’re trying to keep in.”'],
            ['van','Survey van','workshop','Dalia','Survey board','Fresh brass filings glitter in the thumb holes. A cup of cold tea is holding down the plan.','“I’ve got two batteries. One is borrowed. I’m trying to remember which.”',c=>!!c.f.ch14_entry,'The van is on the far side of the fence.'],
            ['cage','Winch house','tower','Mohsen','Field radio','A bit of bread wedged under the button. Take it out and the shaft goes quiet.','“We’re on the second motor now. First one lasted forty years.”',c=>!!c.f.ch14_entry,'The enclosure gate is locked.'],
            ['shaft','First landing','cave','Signal hand','Handset','An old winding handle. Above the worn numbers, seven thin marks.','“Keep your thumbs on this side of the handle.”',under,old],
            ['pump','Pump gallery','workshop','Warda','Switchboard','Someone has moved the label that says DANGER onto a biscuit tin.','“The old cable runs out just here. We made up the rest.”',under,old],
            ['island','Granite island','tomb','Rope hand','Broken plaster','A straight blade mark goes left and then right. A fold of gauze sticks out at the turn.','“Put your weight on the rope first.”',under,old],
            ['door','Seven recesses','temple','Survey assistant','Bronze door','A lost-wax casting. One hinge still bears the ridges of a fingertip.','“Shine a light sideways. Look how many tools slipped.”',under,old],
            ['stacks','Cedar stacks','archive','Conservator','Folded letter','From the seated man’s hand. On the back of the address somebody has been adding up a sum.','“That smell? The wood. I thought it would have gone by now.”',gate,shut],
            ['table','Writing room','archive',staff,'Draft index','A pale ring the size of a cup cuts across four lines of Greek.','“Even the table legs have labels.”',gate,shut],
            ['slips','Freight desk','house','Copy assistant','Five strokes','Four cuts slant down to the left. The last cut takes the long way back.','“See that fork? Same hand. They’ve mended the nib.”',gate,shut],
            ['hall','Lower hall','palace','Shift foreman','Loading rail','The wheels are modern. The track under them was cut into the stone.','“I want a hand signal from both ends of this rail.”',gate,shut],
            ['landing','Upper landing','tower','Brake operator','Cable drum','The handle grows hot in the hand even when it has stopped turning.','“The brake will hold between turns.”',ops,wet],
            ['water','Water gate','shrine','Lamplighter','Stone rail','Each lamp has a number. The last number has been chiselled out.','“Pull a little more wick through.”',ops,wet],
            ['watch','Watch room','garden','Duty reader','Reading lamp','The rim holds a tiny salt crystal from every time the lamp has been dipped.','“When I leave this room someone comes to take my place.”',ops,wet],
            ['desk','Dispatch','station','Lift operator','Freight map','Red dots. Addresses. Three teams ready in the yard above.','“Tell me where the first case goes.”',ops,wet]
        ],
        main:[
            at('crew','Find a familiar face at the crew gate.',reunion,{options:c=>{
                const [label,reply,detail]=fence[c.bg]||fence.archaeologist;
                return [[label,v=>{v.f.ch14_first=detail;v.note('Second shift',detail);},reply],['Let the shift go by.',null,'One by one they empty their pockets into the tray.']];
            }}),
            at('fence','Find a way through the Sphinx enclosure.',c=>(c.f.radwan_path==='honest'?'A police officer by the Sphinx touches his collar. One signal.':'A police van rolls along the barrier in low gear.')+' The generator crew steps out of the light behind a truck.',{options:[
                ['Lift the gate while Farouk turns the key.',c=>{c.f.ch14_entry='farouk';},'It takes two attempts. “You remember the price, then.”',c=>c.bg==='archaeologist'&&(c.f.ch1a_farouk_bribed||c.f.farouk_bribed)],
                ['Borrow Gad’s helmet. Sign your name.',c=>{c.f.ch14_entry='crew';},'Gad’s helmet is still warm.',c=>c.bg==='inspector'],
                ['Pass the bag through the village tunnel.',c=>{c.f.ch14_entry='tunnel';},'For ten seconds somebody else holds the Codex.',c=>c.rep('gebali')>=50],
                ['Follow the chalk below the enclosure.',c=>{c.f.ch14_entry='keeper';},'Someone else has gone ahead for the box.',c=>c.rep('keepers')>=50],
                ['Show the escort order.',c=>{c.f.ch14_entry='official';},'Your arrival goes on the record.',c=>available(c,'radwan')||c.rep('ministry')>=80],
                ['Call in the favour from Tanis.',c=>{c.f.ch14_entry='debt';},'The van takes another turn. Nobody gets out.',c=>c.f.ch4_radwan==='blackmail'],
                ['Slip behind the generator crew.',c=>{c.f.ch14_entry='shadow';},'A boot scrapes metal. By the time they turn, you’re under the van.',null,['stealth','Change of shift','Cross behind the restoration trucks.']]
            ]}),
            item('van','Recover the missing cuts from the survey board.', 'Vasse’s men have an impression of both halves. Their paper is still damp. There is just time for a second print.',{when:c=>!!c.f.vasse_has_key,game:['seal','The missing cuts','Copy both edges of the lock.'],do:c=>{c.f.ch14_print=true;c.give('Survey impression');},after:'Every tooth has taken. Your copy will turn the lock too.'}),
            at('van','Check the shaft plan with Dalia.',c=>'“See that? A light cable down to a station they say is flooded.” '+(c.f.vasse_has_book?'The manifest assigns two men to a cedar box.':'She traces the curve of the causeway to the winch house.'),{options:[
                ['Trace a second way out.',c=>{c.f.ch14_escape=true;},'A disused vent comes up by the cable drum.',null,['route','The service passage','Find the air shafts on the old plan.']],
                ['Send the plan to the night shift.',c=>{c.f.ch14_plan=true;},'Three people answer. One asks if you’ve eaten.']
            ]}),
            item('cage','Check who is on the radio at the winch house.',c=>team(c).map(k=>({youssef:'“I’ve parked.” — Youssef',amira:'“I’ve still got the rubbing.” — Amira',miriam:'“I can show you exactly where.” — Miriam',lena:'“Keep off channel three.” — Lena',nour:'“Take another rope.” — Nour'})[k]).join('\n')+'\nThe cage takes two. Anyone staying up here has work to do.',{options:c=>[...team(c).map(k=>['Ask '+name(k)+' to come down.',v=>{v.f.ch14_ally=k;},'A second helmet swings from the hook.']),['Go down alone.',v=>{v.f.ch14_ally=null;},'You clip the spare line to the floor.']]}),
            at('cage','Talk to Mohsen when you are ready to descend.', '“Once we lower the cage, we’re going all the way down. Finish any business on the surface first.”\n\nA separate save will keep your place here. Esc to stay.',{
                checkpoint:true,jump:'shaft',verb:'Descend.',do:c=>{c.f.descended=true;c.pass(9);},after:'The lights above go out one bank at a time. Your ears pop. There’s a little daylight under the door at the bottom.'}),
            item('shaft','Answer the handset on the first landing.','“Can you hear me?”\n\nA second later your own voice comes back from the operator’s handset. It takes a breath you haven’t taken yet.',{options:[
                ['Turn it off.',c=>{c.f.ch14_quiet=true;},'Boots on the rungs. A pause at every third one.'],
                ['Leave the circuit open.',c=>{c.f.ch14_live=true;},'“Two more turns.” There’s a knock inside the pump gallery.']
            ]}),
            item('pump','Follow the light cable to the pump gallery.','A cable runs between two stone coffins and through the floor. One switch feeds both the lamps and the pump. Warda hands you a piece of chalk.',{options:[
                ['Trace both circuits.',c=>{c.f.ch14_circuits=true;},'The emergency light stays on. Warda marks the bypass.',null,['mosaic','Two circuits','Get the return line around the fuse.']],
                ['Keep the lights on. Take the spare line.',c=>{c.f.ch14_line=true;},'The hemp is stiff with salt.']
            ]}),
            at('island','Cross the water at the granite island.',companion,{options:[
                ['Send the bag across on the dry line.',c=>{c.f.ch14_dry=true;},'The strap clears the water by an inch.',null,['rescue','Over the black water','Hook the guide loop on the island.']],
                ['Let Nour bring it over.',c=>{c.f.ch14_dry=true;},'She steps out with the bag above her head.',c=>down(c)==='nour'],
                ['Bring the crew across first.',c=>{c.f.ch14_crew=true;c.pass(18);},'Your kit dries slowly on the rail. Inside its case the Codex is dry.']
            ]}),
            item('island','Inspect the broken plaster behind the sarcophagus.',c=>down(c)==='miriam'?'“I was so pleased with that cut. You can see where I stopped for lunch.”':c.f.miriam_state==='dead'?'A gap in the time stamps on Miriam’s survey photographs. An hour for lunch, then she came down here again.':c.f.miriam_state==='keeper'?'A fresh patch of plaster. A fingertip has pushed the date into it.':'Under the last piece of gauze, the hooked edge of Miriam’s first cut.',{
                options:[['“Why go on your own?”',c=>c.rel('miriam',7),['Miriam','“I thought I’d work out who I could trust on the way.”'],c=>down(c)==='miriam'],
                    ['Lift the gauze.',null,'A band of reflected light. Seven recesses, one above another.']]}),
            item('door','Fit the seven keys to the bronze door.',c=>'The Codex rests in its cradle. A rubbing of the band, a line of salt on the Philae plate and '+(c.f.ch14_print?'Dalia’s second print':c.f.ch13_key_source==='squeeze'?'the Gebali squeeze':'the First Letters from Serabit')+' lie beside it. The pins spring back one at a time.',{
                game:['keys','The seven keys','Work from the leaf to the First Letters.'],do:c=>{c.f.ch14_door=true;},after:'The door opens away from the water. A small ridge of sand has gathered against a wooden stop. Beyond it, cedar. Take your time here.'}),
            item('stacks','Read the letter at the cedar stacks.','Petamun sits at the entrance, a letter folded in his hands.\n\n“If you are reading this, you have walked the whole of Egypt to reach a room of books. Good. Now you know what they are worth.”',{verb:'Turn it over.',after:'“I owe Taesis one fare. She has asked me twice to correct the account.”',do:c=>{c.f.ch14_letter=true;c.note('On the reverse','I owe Taesis one fare. She has asked me twice to correct the account.');}}),
            item('slips','Line up the receipts at the freight desk.',c=>(c.f.ch5_margin==='backs'?'Just like the sheets at Hawara. ':'')+'Heron, boatman. Two crossings. Four passengers. Five fares. The forked mark from Alexandria is here too. Slide the narrow column over the backs of the receipts.',{game:['trace','The fifth fare','Look for changes of hand and direction.'],after:'Four strokes go downriver. The fifth goes the other way. Taesis bought her daughter a seat back upriver with a second inventory. For three nights the family fed the crew.'}),
            item('table','Join the last fragments of the draft index.',c=>(down(c)==='amira'?'“Three hands here. We gave the credit to one man.” ':'')+'Under Taesis, in a different hand, “My mother has been paid for the bread.” You turn to the question mark beside Martha’s name.',{game:['translate','Her own hand','Read what the copyist signed.',['Dry','the wet rolls','first.','Martha.']],after:'Her copy says which rolls to dry first, who can read them and which house will take them in. Petamun copied her correction into his index. Below them, whole families keep entering on the same line.'}),
            at('table','Decide what to write in the second column.','On your transcription, next to the fifth stroke, somebody has written “Unidentified expense.” The cost was one fare. The pencil still has a rubber on the end.',{options:[
                ['Write “Martha, return crossing.”',c=>{c.f.ch14_martha=true;},c=>!c.f.bishoy_left&&c.rel('bishoy')>=50?['Bishoy','The radio is quiet for a long time. “May I see the signature again?”']:'You erase the question mark. A little curl of rubber clings to the page.'],
                ['Leave it open. Attach both documents.',c=>{c.f.ch14_martha=false;},'A little space between the two slips for the next person to write in.']
            ],note:label}),
            at('table','Look at Miriam’s draft with her.','She unfolds a page. “Hale, M. Sole investigator.” Her finger stays on the heading.\n\n“That was the only box on the form.”',{who:'Miriam',when:c=>available(c,'miriam'),verb:'Hand her the pencil.',after:'“I could have turned it over.”'}),
            item('stacks','Listen beside the folded letter.',c=>c.f.bc2_book_opened?(c.f.claimed?'Petamun’s voice is very close. “Did you write down what they wanted?”':'“How much does the ferryman charge these days?”'):'Cloth drying on a rail. The sound of water against the stone. On the letter a patch of ink catches the light.',{verb:'Open your notebook.',after:c=>c.f.bc2_book_opened&&c.f.claimed?c.f.ch10_request||'A blank line. A place to sit beside it.':'A pair of work gloves appears over the lip of the lower hall.'}),
            at('hall','Meet the man coming through the lower hall.',c=>'Vasse sits on the floor until he can breathe. “Do you know what I wanted when the doctor told me? The end of a very bad detective novel. I’d left it in a hotel in Milan.”\n\n'+(c.f.miriam_state==='captive'?'Miriam is between two guards. One has her shoes.':'Behind him a padded case. A white label with a space for a signature.'),{who:'Vasse',options:[
                ['“Did you ever find out who did it?”',c=>{c.f.ch14_novel=true;},'“My assistant bought the hotel a new copy. I took the old one.”'],
                ['“Tell them to take their hands off the lift.”',null,'He signals with one finger. Too late.']
            ]}),
            at('hall','Get Miriam away from the guards.','One of the men lets go of her arm to catch the loading strap. She plants her bare heel on the other man’s foot.',{when:c=>c.f.miriam_state==='captive',who:'Miriam',verb:'Pull her behind the screen.',do:c=>{c.f.miriam_state=c.f.miriam_wish||'saved';c.f.miriam_taken=false;},after:'“You can help me with the shoes in a minute. Find the brake.”'}),
            item('hall','Check the loading rail.','The lift starts without a signature. The sling pulls tight round the pump cable. Water begins to come over the sill.',{do:c=>{c.f.ch14_surge=true;},after:c=>surface(c)||'Somebody has scratched MANUAL RELEASE into the paint on the upper landing.'}),
            at('landing','Get the night shift clear of the rising water.',c=>(available(c,'radwan')?'“Do I come in now?” Radwan asks. “They’re starting to move the trucks.” ':'')+(c.f.ch14_circuits?'Warda keeps the emergency lights burning. ':'')+'Two voices on the far side of the drum. The line starts to slip.',{commit:c=>{
                const f=c.f;
                if(f.ch14_rescue==='manual')f.ch14_risk=available(c,'lena')?'lena':available(c,'karim')?'karim':null;
                if(available(c,'radwan')&&f.ch14_rescue!=='police')f.ch14_risk='radwan';
            },options:[
                ['Signal Radwan’s team.',c=>{c.f.ch14_rescue='police';},'They get under the rail in pairs. A row of white helmets rises into the light.',c=>available(c,'radwan')],
                ['Send for the Gebali crew.',c=>{c.f.ch14_rescue='village';},'The first man ties a knot. The second man tests it. The third is already halfway down.',c=>c.rep('gebali')>=80],
                ['Use the spare line.',c=>{c.f.ch14_rescue='spare';},'Hemp stiff with salt. You hold until you can feel a hand on the other end.',c=>c.f.ch14_line||c.f.ch14_rope],
                ['Release the manual brake.',c=>{c.f.ch14_rescue='manual';},'The crank holds. You repeat each name as they come across.',null,['rescue','The slipping line','Hold the hook above the line.']]
            ]}),
            item('landing','Answer the call beside the cable drum.',c=>'The line is slipping again. '+name(c.f.ch14_risk)+' is still on the far side. “Can you hold it? Tell me now.”',{when:c=>!!c.f.ch14_risk,options:[
                ['Hold on until they reach the ladder.',c=>{c.f.ch14_close_call=true;},'A hand comes over the last rung. Nobody speaks until it is holding the rail.'],
                ['Cut them loose. Save the brake.',c=>{
                    const f=c.f,k=f.ch14_risk;
                    if(safe(c,k)||f.claimed===k){f.ch14_close_call=true;return;}
                    f[k+'_dead']=true;f.ch14_casualty=k;
                },c=>c.f.ch14_close_call?'The second belt holds. A medic checks the bruising.':'The loose end hits the wall. A medic climbs down. When she comes back up she asks for the person keeping the roll.']
            ]}),
            item('hall','Keep the falling rack off the loading rail.',c=>(c.f.ch14_circuits?'Warda has the bypass open. ':'')+'The outer jars are rolling. If the rack lands on its face every label will be buried in silt.',{options:[
                ['Send one team to each end.',c=>{c.f.ch14_jars=c.f.ch14_labels=true;},'The sling catches the jars. The last label comes up just clear of the water.',c=>c.f.ch14_circuits&&(c.f.ch14_crew||c.f.ch14_plan||down(c)||['police','village'].includes(c.f.ch14_rescue))],
                ['Prop the rack. Keep the labels dry.',c=>{c.f.ch14_labels=true;},'A sound like crockery in a sink. The outer rolls come apart. Every name survives.'],
                ['Cut the pallet. Catch the jars.',c=>{c.f.ch14_jars=true;},'You save the outer rolls. The jars will have to be numbered again.']
            ]}),
            at('hall','Get the cedar box away from Vasse.',c=>c.f.bc2_book_opened?'He lowers the lamp until the flame nearly touches the first sign.':'He has the sealed box on his knees. A case waits on the rail.',{when:c=>!!c.f.vasse_has_book&&recover(c).length>0,who:'Vasse',options:recover}),
            at('hall','Look up from the other side of the table.',c=>'You raise a hand to straighten your cuff. It takes two attempts. The ring is too loose. Across the table you can see '+c.name+'.\n\nFor a moment the eyes you look through belong to Vasse.',{who:'Vasse',when:c=>!!c.f.vasse_has_book,options:[
                ['Ask for water.',null,c=>c.f.ch14_novel?'“Did you ever find out who did it?” The cup touches your mouth.':'“Tell them to take their hands off the lift.” The water is very cold.'],
                ['Push the cup away.',null,'“I would like ten minutes in which nobody tells me to make the most of them.”']
            ]}),
            item('hall','Watch the case leave the rail.',c=>c.f.bc2_book_opened?'Vasse reads. The pain goes. Every voice he ever bought speaks at once. The gods lean close enough to blot out the lamps.':'His men lift the box away unopened. His hand steadies when the pilot confirms receipt.',{
                when:c=>!!c.f.vasse_has_book,do:c=>{release(c,'taken');c.f.ch14_number=!!(down(c)||c.skill('stealth')>=3||c.f.ch14_escape);},
                after:c=>(c.f.claimed?name(c.f.claimed)+' draws a breath. ':'')+(c.f.ch14_number?'Back in your own hands, the consignment number, pressed into your palm.':'The rescue crew finds you alive and silent beside the door. They carry you up to dispatch.')}),
            at('water','Look for the missing passenger at the water gate.',c=>'A hand on the rail. '+name(c.f.claimed)+' looks back at you. “What was the last thing I asked you to remember?”',{when:c=>!c.f.takeover&&!!c.f.claimed&&c.f.ch13_missing,who:c=>name(c.f.claimed),
                commit:c=>{if(c.f.ch14_across){c.f.ch13_missing=false;c.rel(c.f.claimed,5);}},options:[
                ['Repeat the words in your notebook.',c=>{c.f.ch14_across=true;},c=>c.f.ch10_request+'\n\n“I remember you writing that.” A cold hand reaches yours.',c=>!!c.f.ch10_request],
                ['Hold out your hand.',c=>{c.f.ch14_across=c.rel(c.f.claimed)>=50;},c=>c.f.ch14_across?'They take it. The ferryman keeps a hand on the pole.':'They wait on the far side. You can still see each other.']
            ]}),
            item('water','Check the seal by the stone rail.','The wax still carries the thumbprint you know. You turn it into the light. The edge is unbroken.',{when:c=>!c.f.takeover&&!c.f.bc2_book_opened,verb:'Wrap the box again.',do:c=>release(c,'sealed'),after:'The lamplighter checks the knot. “Where do you want the case?”'}),
            item('water','Decide what to do with the Book.',c=>(c.f.claimed?(c.f.ch14_across?'A wet hand rests on your shoulder.':c.f.ch13_missing?'On the far bank a figure grips the rail.':c.f.ch10_request||'“Stay with me a little longer.”')+'\n\nThe ferry is waiting for '+name(c.f.claimed)+'. ':'A second chair stands empty. ')+'The Book is on the cart, clear of the shelves. The last line is still unread.',{
                when:c=>!c.f.takeover&&!!c.f.bc2_book_opened,options:[
                    ['“Pass me the lamp. I want to see the last line.”',c=>{c.f.ch14_intent='read';},'You catch a pencil as it rolls to the edge of the table. At the first line you hear every bird. At the second the gods appear. One is watching the pencil.'],
                    ['Ask for a car to Saqqara.',c=>{c.f.ch14_intent='return';},'The pump settles to a steady rhythm. The watch agrees to hold the room until you get back.',c=>c.f.ch10_tomb_known],
                    ['Burn the Book alone, clear of the shelves.',c=>{c.f.ch14_intent='burn';release(c,'burn');},c=>(c.f.claimed?name(c.f.claimed)+' comes back shivering and remembers every moment. ':'')+'One leaf burns blue and then the rest are ash. Behind you the Library is still dry.']
                ]}),
            at('watch','Take the Book back to Saqqara with the duty reader.', 'The trip is short. The climb down is long. The lid of Naneferkaptah’s coffin slides half a hand before it sticks. In the gap a place worn smooth by the cover.',{
                when:c=>c.f.ch14_intent==='return',verb:'Put it back in his hands.',game:['seal','The last clasp','Turn the three catches on the lid.'],do:c=>{c.pass(101);release(c,'return');},
                after:c=>(c.f.claimed?'A call comes through. '+name(c.f.claimed)+' is breathing. ':'')+'In the car on the way back to Giza the duty reader takes off her badge. “My mother wore this all her life.”'}),
            at('watch','Hear Vasse out before the last line.','“One line. I’ll sit over here. I won’t even touch it.” He drags a chair up beside you.',{when:c=>c.f.ch14_intent==='read',who:'Vasse',options:[
                ['Let him read one line with you.',c=>{c.f.vasse_claim=true;},'He looks past you at an empty place. “I thought you’d send somebody else.” The space on your own page stays empty.'],
                ['Turn the lamp away.',c=>{c.f.vasse_state='dead';},'He walks as far as the threshold. A medic kneels beside him and stays there until a second medic takes her hand.']
            ]}),
            at('watch','Answer the person waiting at the rail.',c=>c.f.ch10_request||'“When you get home, what will you tell them?”',{when:c=>c.f.ch14_intent==='read'&&!!c.f.claimed,who:c=>name(c.f.claimed),options:[
                ['“I’m sorry.”',c=>{c.f.ch14_words='sorry';},'“I know. I wanted you to say it anyway.”'],
                ['“I’ll tell them exactly what you said.”',c=>{c.f.ch14_words='promise';},'“You can leave out the part where my voice went funny.”'],
                ['Stay beside them in silence.',c=>{c.f.ch14_words='silence';},'For a minute your breathing comes at the same time.']
            ]}),
            item('watch','Finish the reading at the lamp.',c=>c.f.claimed?'The empty space is the length of a name. Finish the line and the ferry will take '+name(c.f.claimed)+'.':'A swallow on the wire outside is telling another how far it flew. The other chair stays empty.',{
                when:c=>c.f.ch14_intent==='read',options:[
                    ['“Read mine. Let them go home.” Stay on watch.',c=>{c.f.bound=true;release(c,'read');},'A breath on the far side of the rail. Your fingers will never age. The room will never let you leave. The operator brings the telephone to you.',c=>c.f.claimed&&c.rep('keepers')>=80],
                    ['Read to the end.',c=>release(c,'read'),c=>c.f.claimed?c.f.claimed==='ibrahim'?'An empty bag. Two adults keep calling his name. You stay with them until morning.':'The last footprints run into the water. You stay on the bank with the person who came looking.':'You understand every bird on the river. The evening call log is empty.']
                ]}),
            at(c=>c.f.bound?'watch':'water','Settle who leaves with Vasse.',c=>(c.f.vasse_claim?'He leaves a little space beside him when he walks. ':'')+'His car is waiting beyond the enclosure. So is a courier with a blank packing list.',{when:c=>!c.f.takeover&&c.f.vasse_state!=='dead',who:'Vasse',options:[
                ['Give him to the police.',c=>{c.f.vasse_state='arrested';},'Radwan’s unit checks the cuffs and calls for a doctor.',c=>c.f.radwan_path==='honest'],
                ['Let him go. Send the courier with him.',c=>{c.f.vasse_state='free';},'A car door shuts. The courier leaves the pencil.'],
                ['Hear his offer.',c=>{c.f.vasse_offer=true;c.f.vasse_state='offering';},c=>'“Geneva. '+quote(c).toLocaleString('en')+' Egyptian pounds. For what you got out.”'],
                ['Leave him behind the flooding gate.',c=>{c.f.vasse_state='drowned';},'The water takes the last light. The courier closes his briefcase.']
            ]}),
            at('desk','Tell dispatch where to take the first case.',c=>(signed(c).length?'The line is open to '+signed(c).join(', ')+'. ':'The line rings twice and stops. ')+(access(c).emergency?'A duty conservator can take a witnessed deposit. ':'')+'“The pump’s back on. Where do I tell them to take it?”',{when:c=>!c.f.takeover,options:choiceOfCustody}),
            item('desk','Look at the freight map before lighting the lamp.',c=>'Every red dot marks a family address or an unexcavated site. Crews have already been assigned to the first three.'+(c.f.bc2_book_opened?' Whole passages of the Book are copied into the margins.':'')+'\n\nThe last worker steps clear. You can still set the lamp down.',{when:c=>!!c.f.ch14_fire_pending,options:c=>[
                ['Put down the lamp. Call dispatch again.',v=>{v.f.ch14_fire_pending=false;v.local.main=v.def.main.findIndex(s=>s.options===choiceOfCustody)-1;},'“Still here. Take your time.”'],
                ['Burn the archive.',v=>{v.f.bc3_library='burn';v.f.ch14_fire_pending=false;},'Martha’s receipt goes dark before the ink vanishes. The last person through the door puts both palms on it. You feel the heat through the wood.']
            ]}),
            at('landing','Pass the first transit case hand to hand.', 'A procession of gloved hands. At the top a television producer reaches for the case. The last pair of gloves is just behind him.',{
                when:c=>c.f.bc3_library==='reveal',game:['rescue','The first case','Guide the case up to the conservator.'],after:'The seal snaps shut. One woman asks how to spell your name again.'}),
            at('desk','Choose who holds a catalogue.',c=>'A carbon copy with signatures from '+signed(c).join(', ')+'. Independent catalogues, a vote on loans and corrections. Your own record goes straight to review. No exclusive.',{
                when:c=>c.f.bc3_library==='reveal'&&field(c).length>=2&&!c.f.ch14_emergency,options:[
                    ['Register the copies with the partners.',c=>{c.f.ch14_shared=true;},'One pen goes down the line. A field worker starts writing a correction while the top copy is still wet.'],
                    ['File a single copy with the conservator.',c=>{c.f.ch14_shared=false;},'She numbers every page in front of you.']
                ]}),
            item('desk','Answer the reporter at dawn.',c=>(c.f.ch7_alexander==='announce'?'First they ask about Alexander’s face. ':'')+'“Who discovered the Library?” A producer holds up one finger. Twelve seconds left.',{when:c=>c.f.bc3_library==='reveal'&&!c.f.ch14_emergency,options:[
                ['Give the crew the microphone.',c=>{c.f.ch14_broadcast='crew';},c=>(c.f.ch4_mahrous?'“Mahrous was there at Tanis. Ask him what came up and what we left in the water.”':'You read the second column out loud, starting with Taesis.')+' They cut away before you can give your own name.'],
                ['“I signed for it. Start with me.”',c=>{c.f.ch14_broadcast='self';},'“Can you get the people behind us out of the sun?” Your picture goes round the world. So does your signature.']
            ]}),
            item('door','Count the lamps at the bronze door.',c=>'One more lamp than people. '+(c.rep('keepers')>-50?'Meret gets down on her knees':'A local custodian kneels')+' to see the pin under the bottom hinge.'+(available(c,'amira')&&c.rel('amira')>=50?' Amira turns the split in the last box to the wall. “I have a class on Monday. I told them I’d try to find a better example.”':''),{when:c=>c.f.bc3_library==='reseal',options:[
                ['Hold the light.',null,'The shadow of the pin wavers and settles.'],['Help with the hinge.',null,'A small space opens under the door. Just wide enough for a book.']
            ]}),
            at('door','Surrender the last pages of your field book.','The route, the witnesses and the only evidence that could clear your name. In the morning the office will hear that you failed. You will lose the job.',{when:c=>c.f.bc3_library==='reseal',verb:'Slide the book inside.',after:'The stone moves an inch. The light under the door is gone. Two signatures to get back in and neither is yours.'}),
            at('desk','Choose who takes delivery of the collection.',c=>'The first slip goes in the crate. The second is yours to keep. Payment on the recovered inventory is '+quote(c).toLocaleString('en')+' EGP.',{
                when:c=>c.f.bc3_library==='sell'&&!c.f.takeover,options:[
                    ['Sign the Foundation copy.',c=>{c.f.ch14_buyer='Vasse';},'The courier puts through a call to Geneva.',c=>!!c.f.vasse_offer],
                    [c=>c.f.ch9_gebali_heir==='karim'?'Sign for Karim’s operation.':'Sign for Hagg Mahmoud.',c=>{c.f.ch14_buyer=c.f.ch9_gebali_heir==='karim'?'Karim':'Mahmoud';},c=>c.f.ch14_buyer==='Mahmoud'&&c.f.ch14_book==='sealed'?'He slides the cedar box back across the table. “That one stays here.”':'The village courier checks the seal.',c=>c.rep('gebali')>-10]
                ]}),
            item('desk','Compare the original to the shipping manifest.',c=>(c.f.takeover?'The assistant pockets both slips. Payment to the Foundation. Your name is nowhere on it. ':'The bank confirms the transfer. ')+'A printer on a chair. “Giza, lower chamber, shelf four” becomes “Family collection, before 1970.” The last line to go is “'+label(c)+'.”',{when:c=>c.f.bc3_library==='sell',
                game:['trace','The packing list','Find the three deletions.'],do:c=>{if(!c.f.takeover&&!c.f.ch14_paid){c.f.ch14_paid=quote(c);c.money+=c.f.ch14_paid;}c.f.ch14_manifest=!!(c.f.ch14_number||c.rep('gebali')>=80||c.f.lena_choice==='defect'||c.f.ch14_carbon);},
                after:c=>(c.f.ch14_manifest?'A copy leaves in a sleeve marked EVIDENCE. ':'')+(available(c,'amira')?'Amira asks for the clerk’s full name. She spells it back to him and walks away.':'“You can keep your receipt. Just don’t fold it where the number is.”')}),
            at('desk','Close the shift with the lift operator.',c=>(c.f.bc3_library==='burn'?'A flake of blackened paper lifts in the draught. ':'')+(c.f.bound?'The operator holds the receiver to the open air.':'You can hear the little metal feet of the stove being set down again.')+'\n\n“Anything else before I close the shift?”',{verb:'Close the shift.',do:c=>{c.f.ch14_complete=true;}})
        ],
        sides:[
            story('stove','The fourth leg',
                item('crew','Inspect the dent in the punch clock.','Something is keeping the clock from sitting flat. A brass foot. Beyond the gate a man is trying to stand up a three-legged stove.',{verb:'Fish it out.',do:c=>c.give('Brass stove foot')}),
                at('fence','Find the owner of the brass foot.','“You’ve got it. Now you’ll have to tell me how to screw a round foot into a square hole.”',{options:[
                    ['Use the bottom of the clock as a washer.',c=>{c.give('Brass stove foot',-1);c.f.ch14_tea=true;},'A minute later the first glass of tea goes up to the winch.'],
                    ['Find the original nut.',c=>{c.give('Brass stove foot',-1);c.f.ch14_tea=true;c.give('Spare pin');},'In the sand are three washers, a cotter pin and a torn cinema ticket.',null,['dig','The old tea stand','Work along the outline of the table.']]
                ]})),
            story('carbon','An extra copy',
                item('fence','Check the pass left in the gate ledger.','The stamp is upside down. The man at the barrier hands you a new sheet. “If I put it in here can you get both sets of figures on it?”',{verb:'Put the carbon under the sheet.',when:c=>!!c.f.ch14_entry}),
                item('van','Borrow the board for one clean print.','Dalia swings the lamp round. Two rows of figures print on the same line. Only the last three digits differ.',{game:['trace','Export licence','Separate the two entries.'],do:c=>{c.f.ch14_carbon=true;c.give('Duplicate airway bill');},after:'The guard tears off his half. He knows a clerk who handles missing consignments.'})),
            story('gloves','A size too big',
                at('van','Find out why Dalia keeps changing gloves.','“I bought these when I was sixteen. I thought I’d grow into them.” She holds up two yards of loose cuff.',{when:c=>!!c.f.ch14_entry,options:[
                    ['Take the spare pair to the winch.',c=>{c.f.ch14_glove='loan';},'“Ask Mohsen where he keeps the tape.”'],
                    ['Mark the cuffs for alteration.',c=>{c.f.ch14_glove='sew';},'“Mohsen used to do the uniforms. Don’t ask him about the buttons.”']
                ]}),
                at('cage','Ask Mohsen to fit the spare gloves.',c=>c.f.ch14_glove==='loan'?'The tape runs out after three fingers. Mohsen reaches for his rope bag.':'“If she’d told you about the buttons you’d have brought a needle.”',{do:c=>{c.f.ch14_rope=true;},after:'The gloves go back to the van. The spare rope goes down with you.'})),
            story('spool','An extra turn',
                at('shaft','Check the spare spool below the cage.','The signal hand puts a finger to her lips. “The wire taps out the same pattern every time he lowers a basket. I think he’s stuck.”',{when:c=>under(c)&&!c.f.ch14_surge,game:['echo','On the spool','Watch for a repeated signal.']}),
                at('pump','Have Warda call the man on the drum.','Warda turns white. “That’s the lamp line. If he cuts it we lose the pump.”',{options:[
                    ['Run a second cable.',c=>{c.f.ch14_circuits=true;},'Warda calls upstairs twice to check that he is clear.',null,['mosaic','Lamp circuit','Take the line around the winch.']],
                    ['Clip a warning to the basket.',c=>{c.f.ch14_crew=true;},'A pencilled reply comes down. “Sending two more hands.”']
                ],when:c=>!c.f.ch14_surge})),
            story('lunch','Between photographs',
                item('island','Check the time written on the gauze.','Two times in pencil. An hour missing. On the back, the word “more” in capitals.',{when:under,verb:'Compare the survey photographs.',game:['photo','One hour','Match the framing of the second picture.']}),
                item('shaft','Ask about the old lunch orders on the handset.','A voice answers before the first ring. “The foreign lady? Bought a sandwich for every hand. We sent back the bread until she ordered herself one too.”',{options:[
                    ['Keep the photograph with her papers.',c=>{c.f.ch14_photo=true;},'You slip it behind the formal portrait.'],
                    ['Send it to the crew.',c=>{c.f.ch14_photo=false;},'A dozen replies. Every one of them remembers a different filling.']
                ]})),
            story('cast','The hand in the bronze',
                at('door','Ask about the ridge on the lower hinge.','“How old do you think the apprentice was?” The print is small. Beside it something has left a trail as fine as hair.',{when:under,verb:'Make a wax copy.',do:c=>c.give('Hinge wax')}),
                item('pump','Compare the wax to a new casting.','Warda puts her smallest finger beside it. A perfect fit. “My last apprentice was sixty-two.”',{options:[
                    ['Label the impression “Maker unknown.”',c=>c.note('The hinge','Maker unknown. One whorl at the edge. Warda has a second cast.'),'She puts the wax in her biscuit tin.'],
                    ['Try to read the strokes beside it.',c=>{c.f.ch14_hinge=true;},'A river reed fell across the mould. Its leaves run through the whole impression.',null,['seal','Casting marks','Match the lines on either side of the hinge.']]
                ]})),
            story('chalk','Open at this end',
                at('stacks','Find out why the jars have been turned round.','“There’s an arrow on every third jar. I’d like to know where they point before I move anything.”',{when:c=>gate(c)&&!c.f.ch14_surge,game:['route','The jar aisle','Walk the order in which the lids face.']}),
                at('slips','Take the shelf marks to the freight desk.','The arrows run away from the water. On the slips, a symbol like an open hand. “It’s an evacuation plan.”',{when:c=>!c.f.ch14_surge,options:[
                    ['Number the transit cases in that order.',c=>{c.f.ch14_index=true;},'The foreman tucks the key under the first lid.'],
                    ['Send the key to the night crew.',c=>{c.f.ch14_crew=true;},'Two people volunteer for the first lift.']
                ]})),
            story('bread','Three nights of bread',
                item('slips','Look at the last addition under the freight bill.','Barley, oil and three lines of little circles. A small loaf or a large coin?',{when:c=>!!c.f.ch14_letter,verb:'Weigh a measure against the tally.',game:['scale','The baker’s measure','Match a household ration.']}),
                at('stacks','Ask the conservator about the flour on the last lid.','She opens it and laughs. “Have you ever carried a loaf in the rain?” The jar has a bread crust in the bottom.',{do:c=>{c.f.ch14_bread=true;c.note('Three nights','A bread jar. The flour took a thumbprint. Taesis counted one more loaf than hands.');},after:'A spare loaf for the return trip.'})),
            story('hand','A bad pen',
                item('table','Find the split in the Greek lettering.','Half the names have a little spur at the end. The last few have it twice.',{when:c=>c.f.ch14_martha!==undefined,verb:'Trace the damaged nib.',game:['trace','The spur','Find each change of pen.']}),
                item('stacks','Check the letter for the same split.','Petamun’s expenses show the same spur. He and the copyist passed a pen back and forth between them.',{options:[
                    ['Keep both hands in the margin.',c=>{c.f.ch14_pen=true;},'One pen, two hands, a long afternoon.'],
                    ['Leave a note about the damaged nib.',c=>{c.f.ch14_pen=false;},'A useful warning to the next reader.']
                ]})),
            story('line','The empty reel',
                at('landing','Ask whose line is still down in the water.','“We winched the basket up. Someone’s tied a bag to the bottom.”',{when:c=>ops(c)&&!!c.f.ch14_rescue&&!c.f.bc3_library,verb:'Bring up the bag.',game:['dive','Under the brake','Collect the contents of the open bag.']}),
                at('water','Show the lamplighter the wet marbles.','“My boy’s. I said I’d show them to the ferryman. Give them here.” She lets one run along the rail.',{options:[
                    ['Ask which one he likes best.',c=>{c.f.ch14_glass=true;},'“Blue. Here, take it. He’s got fifteen best ones.”'],
                    ['Stay to play a round.',c=>{c.pass(7);c.f.ch14_play=true;},'She wins by half a thumb. Upstairs a small boy insists on a recount.']
                ]})),
            story('copy','The blank on the form',
                at('watch','Ask the reader for an unused sheet.','The duty reader has a stamp for damaged works, one for missing works and a blank stamp she never uses.',{when:c=>ops(c)&&!c.f.bc3_library,verb:'Try the blank on a scrap.'}),
                item('desk','Compare the impression to the dispatch list.','A white space, exactly big enough to cover an address. “All those people. Did they ask to be on there?”',{when:c=>!c.f.bc3_library,options:[
                    ['Cover the addresses on the visitors’ copy.',c=>{c.f.ch14_private=true;},'The original stays with the duty reader.'],
                    ['Withdraw the visitors’ copy entirely.',c=>{c.f.ch14_private=true;c.f.ch14_withdrawn=true;},'The reader tears it into strips and starts folding paper stars.']
                ]})),
            story('radio','A call for the operator',
                at('pump','Trace a faint voice on Warda’s circuit.','A voice is reading out the same short list every minute. Tea, bread, matches and a comb.',{when:c=>!!c.f.ch14_live,verb:'Trace the signal back to the upper winch.'}),
                at('shaft','Read the order back over the relay.','“Comb?” A hand takes the receiver away. “He loses it every shift. We’re going to tie it to him.”',{do:c=>{c.f.ch14_comb=true;},after:'The next basket has a comb on a string.'}))
        ]
    });
    // After the Exchange the operator carries out the orders. Route
    // remaining actions to the watch room and keep its desk usable.
    for(const s of Voyage.chapters[14].main.slice(Voyage.chapters[14].main.findIndex(s=>s.options===choiceOfCustody))){
        const venue=s.at;
        s.at=c=>c.f.bound?'watch':venue;
        const task=s.goal;
        s.goal=c=>c.f.bound?'By phone   /   '+task:task;
    }
    // Capture the telling once. Returning on the road later never rewrites a
    // finished account. Old journeys are plain data, with their own artwork.
    const titles={reveal:'The Discovery',reseal:'The Burial',sell:'The Sale',burn:'The Fire'};
    const river={
        amira:['She corrects her own name on the hospital form, then the address of the hospital.','Her students circulate the unfinished lecture. Everyone who supplied a slide gets a line of credit.'],
        youssef:['He lets the engine idle below the flat. Upstairs five separate lights come on.','Samah asks you to start Nefertiti once so she can hear it from the kitchen. Then she comes down for the keys.'],
        miriam:['She makes the call herself. For a long time she just listens to her father fixing something.','Her father keeps the last message. Halfway through a sentence there’s a small, exasperated laugh.'],
        ibrahim:['He counts his money twice and asks to pick his own schoolbag.','An adult mends the lining of his bag. In the seam, tucked out of the way, there’s a bus ticket.'],
        lena:['She signs a statement in her own name and walks it down the hall.','A junior guard brings her statement to the inquiry in the plastic sleeve she used to keep it dry.'],
        nour:['She plays the tape for Hajja Fatma, who cuts a long section and records a much funnier version.','The recording stays with the family. A museum gets only the parts they agree to release.']
    };
    function report(c){
        const f=c.f,end=f.bc3_library,book=f.ch14_book,out=[];
        const page=(title,body,art='book')=>out.push({title,body,art});
        const fall=end==='burn'||end==='sell'&&!f.takeover;
        const held=k=>f.claimed===k&&f.claim_lost;
        const home=k=>f.claimed===k&&!held(k);
        const sold=f.ch3_scrolls==='sell',count=f.ch4_rolls||(f.ch4_mahrous?40:70);
        const inventory='Alexandria '+(sold?'39, one sold':'40')+'. Tanis '+count+'. Hawara 110. Hermopolis 90. Qurna 120. Philae 80.'+(f.house_6b&&!f.ch12_left_in_place?' Ballana 60.':'');
        page(titles[end],({
            reveal:f.ch14_emergency?'The duty conservator signs for an emergency deposit. Your name is in the register of witnesses. The invitations go elsewhere.':f.ch14_shared?'The public register has a second column. Each partner keeps a catalogue and a vote. The first person called to account for a gap in custody is you.':'The capital opens the doors on schedule. In a back office a clerk numbers the requests for corrections in pencil.',
            reseal:'Local custodians each hold half the seal. Two signatures to inspect the collection. Your name is on the letter accepting responsibility for the failed expedition. It costs you your post.',
            sell:f.takeover?'Two receipts in one pocket. The Foundation gets paid. You get nothing. '+(f.ch14_number?'One consignment number is enough to clear your name.':'The investigator asks why your signature never appeared.'):'The transfer clears. '+(f.ch14_paid||0).toLocaleString('en')+' EGP. In '+(f.ch14_buyer==='Vasse'?'Geneva':'a private reading room')+' the shelves have been built to order. Every last one is exactly the right length.',
            burn:'Two head counts. Everyone who left the room is on both lists. The conservators mark the archive destroyed. In a long column of empty boxes they begin recording the titles from memory.'
        })[end],end);
        page('The cedar box',({
            sealed:end==='burn'?'The wax melted before the cord gave way. The Book burned closed.':end==='sell'&&f.ch14_buyer==='Mahmoud'?'Mahmoud refused the sealed box. Its register stays in Egypt and the wax stays intact.':'The sealed box travels with the collection. Under the knot, a thumbprint as clear as the day it was made.',
            taken:f.bc2_book_opened?'Every voice Vasse ever paid for follows him home. The doctors ask why he is standing up. The voices answer for him.':'A pilot signs for a sealed cedar box. Vasse’s hand steadies long enough to sign below him.',
            read:f.bound?'The watch room is your home. Every year a letter arrives from the person who was freed. One year the handwriting changes.':'You hear every word the birds say. In spring you learn that the same pair has quarrelled over the same windowsill for thirty years.',
            return:'The Book rests in Naneferkaptah’s hands at Saqqara. Sand fills the line where the lid met the stone. The next morning the ferryman’s place is empty.',
            burn:'A dish of pale ash stood on the cart before anyone asked about the shelves. The people who heard the Book remember every word they heard.'
        })[book],book==='sealed'?'book':'water');
        page('The last inventory',inventory+' '+(f.ch14_labels&&f.ch14_jars?'Every label and outer roll accounted for.':f.ch14_labels?'Outer rolls lost to water. Labels retained.':'Outer rolls recovered. Labels lost to water.')+' '+(end==='sell'?'In the buyer’s copy every place name has gone.':end==='burn'?'Only the paper list survives.':'The last pencilled entry reads “'+label(c)+'.”'));
        page('The first request',({
            reveal:f.ch14_shared?'A family withholds the burial register written on the back of a play. A class travels all morning to see an empty case. “Why did your website say it would be here?” asks a pupil.':'A woman from Quft wants one letter changed in her father’s name. The form comes back three times for want of a stamp. On the fourth trip she brings a stamp of her own.',
            sell:'A reader asks for one page. The clerk replies that the family collection is closed to visitors.'+(f.ch14_manifest?' An investigator has the original manifest. The export licence is suspended. The collection stays private.':' The envelope contains a new request form.'),
            burn:'A small advertisement asks for photographs, sketches, any scrap of a title. By noon the post office has run out of large envelopes.',
            reseal:'A conservator leaves a request at a house near the causeway. A boat captain looks up from the stove. “Who else have you asked?”'
        })[end],'day');
        if(f.ch7_alexander)page('The oasis',({announce:'A picture of Alexander leads the news again. At Siwa a guide turns the page to see if the road is open.',secret:'The way to the chamber stays off the map. A child is practising arithmetic in the shade of the guest house.',sell:'The papers for Alexander travel under a separate invoice. Five million EGP, already paid in Siwa. There is no second payment.'})[f.ch7_alexander]||'At the guest house somebody has mended the abacus.','road');
        function person(k,title,ordinary,art='day'){
            if(held(k))return page(title,river[k][1],'water');
            const back=home(k)?river[k][0]+' ':'';
            page(title,back+ordinary,home(k)?'water':art);
        }
        person('miriam','Miriam Hale',f.miriam_state==='dead'?(end==='reveal'?'Her name goes above the first hall. ':'Her father takes the long way home from the memorial. ')+(f.ch14_photo?'The photograph shows the missing hour.':'The last survey still has an hour missing.'):
            end==='burn'?'She refuses your calls. A catalogue of the lost collection grows one handwritten description at a time.':
            f.miriam_state==='keeper'&&book!=='return'?'She puts her own name on the watch list. Nobody keeps her phone. On Fridays she brings the newspaper.':
            end==='reveal'?'She corrects the account of her disappearance herself. Her next paper has names on both sides of the title page.':'She goes back to teaching. The first assignment is a list of everyone who helped get a single book to the classroom.','book');
        person('amira','Amira Sayed',f.amira_left?'She takes a post in another city. Her next paper arrives with the acknowledgements folded over.':
            end==='burn'?'She places the advertisement for lost works. The envelope you send comes back unopened.':
            end==='sell'?'She reads the clerk’s name into the record. '+(f.takeover?'Your name appears on the witness list.':'She heard you call after her. She kept walking.'):
            end==='reveal'?'The museum saved the first week for donors. Amira starts cancelling reservations in alphabetical order.':'On Monday she teaches a class from a pencilled copy. The students find a better reading before lunch.');
        if(f.rom_amira&&!held('amira')&&!f.amira_left&&!fall)page('Two cups','Amira leaves the second cup where you used to put your papers. Today it holds sharpened pencils.','book');
        if(f.youssef_state==='jailed'&&!held('youssef'))page('Youssef and Samah',(home('youssef')?'The guard hears him draw breath again. ':'')+'The order still stands. Samah gets a visitor’s pass and a chair with three good legs. She brings a block of wood the next day.','day');
        else person('youssef','Youssef and Samah',available(c,'youssef')?(f.ch2_wedding?'You are in the wedding photograph, half hidden behind a raised glass. ':'')+'Samah starts taking bookings herself. Her first rule is a morning off every week.':'A card arrives from a district you have never visited. A photograph of a car, the number plate just outside the frame.','road');
        person('lena','Lena Brandt',f.lena_dead?'Two former guards read her instructions at the hearing. The junior man still has two months to run on his contract.':
            f.lena_choice==='defect'?(f.rom_lena?'She asks you to keep her seat. ':'')+'Her old team comes to testify. Each person gives a name before the recorder starts.':f.lena_choice==='betray'?'She takes a new posting. Her old signature stays on a receipt a lawyer has filed in Cairo.':'She sends a signed statement and declines a second interview.','book');
        if(f.ch11_nour||f.claimed==='nour')person('nour','Nour and the river',(f.ch12_memory?'The museum plays the approved walk. Fatma insisted on keeping the wrong turn.':f.ch12_left_in_place?'A family decides which visitors can come to the landing. The village stays where they left it.':'Amanirenas takes a charter up the river. The first passenger is carrying a birthday cake.')+(f.rom_nour?' A place is kept for you.':''),'water');
        if(f.house_6b||f.ch12_memory||f.ch12_left_in_place)page('The drowned village',f.house_6b&&!f.ch12_left_in_place?'The catalogue for 6b begins with the people who showed the divers where to look.'+(f.ch12_memory?' The village walk is listed on its own terms.':' The house list is withheld.'):'The family keeps the address. The catalogue has a space for a house that stayed below the water.','water');
        page('The Gebali household',(f.karim_dead?'The photograph of Karim comes down for cleaning every Friday. ':'')+(f.ch9_gebali_heir==='karim'?(f.karim_dead?'A courier takes over the deliveries.':'Karim takes the chair by the window. The older men make him wait for the tea.'):'Mahmoud hears the first dispute before breakfast.')+(f.ch13_key_source==='squeeze'?' A folded impression goes back into the family safe.':'')+(f.bc1_switched?' Someone has crossed your first arrangement out in red.':''),'road');
        page('Radwan and Omar',(f.radwan_dead?'Omar leaves the uniform at the cleaner’s for a week after the funeral.':f.radwan_path==='honest'?'Radwan testifies. Every time he gets to a date he checks the little notebook he brought himself.':'Radwan makes a call from outside the arrivals hall. Someone else pays for the car.')+(f.ch2_omar==='paid'?' A line on Omar’s statement shows the debt paid in full.':f.ch2_omar==='exposed'?' Omar’s file is in the public record.':''),'day');
        if(!f.takeover)page('Vasse',({dead:'The nurse signs for a parcel from Milan. She puts the book among his things.',drowned:'The recovery team finds his ring in the grille. His assistant recognises it before the cloth is unfolded.',arrested:'A police doctor examines him behind a screen. His statement runs to six pages.',offering:end==='sell'&&f.ch14_buyer==='Vasse'?'He sends a new set of shelf dimensions to Geneva.':'His offer expires with the last flight out.',free:'His pilot files a flight plan before the morning papers arrive.'})[f.vasse_state]+(f.vasse_claim?' His assistant remembers him making room for a visitor nobody else could see.':''),'book');
        page('Sitt Meret',book==='return'?'The meeting room is empty on Sunday. At first nobody knows what to do with all the free chairs.':end==='burn'?'She keeps a vigil until the last stones are cool. In the morning she takes the lamps home to wash.':f.bound?'Once a week she reads you a letter that came to the wrong address. You learn the whole history of a family that way.':'The next watch begins a little before sunset. Somebody has already made the tea.','road');
        person('ibrahim','Ibrahim',({school:'The teacher finds a football drawn on the back of every page of his new exercise book.',apprentice:'His first binding will never lie flat. He keeps it to show the next apprentice.',crew:'He takes charge of the crew list. At the bottom, in very careful writing, he puts himself down for school in the autumn.',prison:'A visitor signs in with an exercise book. The rules allow a pencil if it comes back out with them.',dead:'At Qurna the adults read the roll again. His bag hangs beside the kettle. His name stays on the page.'})[f.ibrahim_fate]||'A schoolbag with a mended pocket hangs on the back of his chair.');
        const start={
            journalist:f.c1d_teaser?'Your Port Said byline appears under the photograph of the clock.':f.c1d_interview?'Claire has saved the receipt for the Foundation interview.':'The story you held in Port Said is still in the bottom drawer.',
            inspector:f.c1_exit==='legal'?'At Saqqara the inspectorate reopens SAQ/EV/0419. Both signatures are legible.':f.c1_exit==='deal'?'A clerk at Saqqara asks why Karim paid five thousand pounds for a week’s storage.':'A space in the Saqqara book marks the morning you left without signing.',
            fixer:(f.ch4_shark&&f.debt===0?'Bassem’s last figure is a zero. You have the release to prove it.':f.ch1c_debt_grows?'Bassem circles the date you left without a word.':f.c1_exit==='deal'?'The twenty thousand Bassem took off your account is still there in blue.':'Bassem keeps the notice from the coast guard.')+' At the Red Sea a boat comes in on the tide.',
            archaeologist:f.payroll==='paid'?'Abdallah finds the first payroll. Beside the last signature is the mark that says paid.':'Abdallah brings the old payroll to the office. He has kept his own account of the eleven days.'
        };
        page('Where you came in',start[c.bg]+(f.ch14_first?' The night sheet adds one entry. '+f.ch14_first+'.':''),'road');
        if(c.bg==='journalist'&&f.ch2_press){
            const photo=f.ch1d_magdy_paid?'Magdy’s frame shows the van and the clock. Every face in the glass is out of shot.':'Magdy keeps the film.';
            const pilot=f.c1d_pilot==='private'?' The pilot’s notes stay private.':'';
            page('Port Said',photo+pilot+(f.ch2_press==='publish'?' Claire pins the published cargo story beside the shipping forecast.':' Claire seals your unpublished account in a brown envelope.'),'book');
        }
        if(f.ch14_glass||f.ch14_tea||f.ch14_comb){
            const details=[f.ch14_tea?'A stove on four sound legs.':'',f.ch14_glass?'A blue marble the lamplighter’s boy gave you.':'',f.ch14_comb?'A comb tied to a length of wire.':''].filter(Boolean);
            page('Left after the shift',details.join(' ')+' The operator lists them all before he turns in his keys.','road');
        }
        if(typeof Crossings!=='undefined')Crossings.epilogue(c,page);
        const totals=Object.values(c.progress).reduce((n,x)=>n+Object.values(x.sides).filter(m=>m===-1).length,0);
        page('The second column','Heron, two crossings. Taesis, three nights of bread. '+label(c)+'.'+(f.ch14_bread?' One extra loaf.':'')+'\n'+(f.ch2_credit==='sealed'?'Cairo testimony withheld.':f.ch2_credit==='initials'?'Cairo testimony filed under initials.':'Cairo testimony credited by permission.')+(f.ch14_private?' Addresses withheld.':'')+'\n'+(f.ch4_mahrous?'Mahrous, Tanis gate. ':'')+(f.ch5_credit?'Hawara survey, presented by the student.':''),'book');
        page(c.name,({
            reveal:'Years later a schoolgirl reads a lost play by Sophocles on a museum screen. Behind her hangs '+(f.ch14_broadcast==='self'?'your portrait':'a photograph of the crew')+'. The screen goes dark halfway through a joke. She knows exactly where to tap to get it back.',
            reseal:'A painted shrine tile holds down the watch list. A woman waits for her relief to finish his tea before handing over the lamp. In the space for the person who found the Library, a thumbprint and a blank line.',
            sell:'A temperature gauge behind glass. In the reflection a reader holds up a card and waits. The light stays red. On the other side of the door, perfectly dry, a play nobody has read in two thousand years.',
            burn:'A little black curl has caught in the seam of a glove. By a window the conservator flattens it between two pieces of glass. Just one word is still legible. Paid.'
        })[end],end);
        page('The Codex of Giza',c.name+'  /  '+c.bg+'\n'+c.route.length+' regions after Alexandria   ·   '+totals+' side stories   ·   '+(c.gallery||[]).length+' photographs\n\nFor the people in the second column.\nThank you for playing.',end);
        return out;
    }
    return {keys,report,access,recover};
})();
