// Cairo • The third chair. Choices are committed at the action they describe.
// In particular the café threshold, the scanner and the station all allow a
// last look back. Evidence in c.old belongs to the original departure record.
const CairoPlot = (() => {
    function arrival(c) {
        const h=c.old, route=h.c1_exit;
        if (c.bg==='inspector') return ({
            quiet:'The man asleep on your shoulder wakes at the taxi rank. You help him down. He hands you the oranges from Mit Rahina, one by one, until you ask for the bag as well.',
            legal:'“SAQ/EV/0419?” Amira pulls her Hyundai over. “Who gave you that number?” She covers the phone. “Get in the white taxi. I’ll ring you.”',
            deal:'The service phone gives a chirp. Six days and twenty-three hours left on your promise to Karim. The driver at the rank is having a worse morning.'
        })[route];
        if (c.bg==='fixer') return (h.c1c_left_by==='lorry'?'The lorry backs out of the rank. Over the reversing alarm, a taxi driver is trying to settle a domestic dispute.':'As you get off the bus, a chicken lands on the bonnet of a white taxi. The driver folds his mirror in to give her room.')+
            (route==='legal'?' Amira expects you to bring the book in person.':route==='deal'?' Bassem sends a number in Cairo. The Gebalis want their favour.':'');
        if (c.bg==='journalist') return CairoPress.arrival(c);
        return ({
            ghost:'The last watermelon rolls off the lorry. A red stream runs down the kerb to a white taxi. Ten quiet minutes with Miriam’s note. Father Bishoy, El-Fishawy, Thursday.',
            signal:'The lorry pulls away. On a cab radio, Dr. Amira Sayed repeats your warning word for word. “The caller can collect a message at the Ministry. Please keep the press away from camp.”',
            file:'Amira calls you a cab. Behind her Hyundai, a second car takes the same two turns. The police courier is still asking which gate. You fold the case number into your wallet.',
            custody:'Amira taps the time on your private receipt. “If I ever say you didn’t show me that book, make me read this back.” Her copy is still in her shoe. She flags you a cab.',
            advance:'At a hotel you never booked, the clerk offers you a pen. “Sign here for the research advance.” You turn the voucher over. The money in your pocket has already cost you one signature.',
            receipt:'The Mercedes drops you at a hotel you never booked. The driver checks the photo of his signature twice. “Keep your copy too, Doctor.” He points you to a white Lada.',
            roster:'The minibus pulls in. Gamal holds out his phone. First the correction in print, with his name on it. Then the cancellation of his next shift. “I want you to print this too.”',
            blind:'“Who signed which number?” You can hear the voice from the back of the minibus. The driver puts the phone away. “They’ve taken me off the rota.” He gives you his dispatch slip.'
        })[h.c1_last] || 'At the Cairo taxi rank, a line of drivers sits in the shade. One of them is arguing with his windscreen.';
    }
    function roofNews(c) {
        const h=c.old;
        if (c.bg==='journalist') return CairoPress.roof(c);
        if (h.ch1b_samy_fate==='fled') return 'One lead from Saqqara to keep. Samy was headed for Alexandria.';
        if (h.c1c_rana_bye) return 'A voice note from Rana. “Made it? Good. Call me before you go in the water again. I mean it.”';
        if (h.lena_log==='hana') return 'Hana rings. “I’ve got the carbon under a lamp. ‘Director consented.’ You can read every letter under the line.” You ask if she’ll let you quote it. “Ask me on Friday.”';
        if (h.lena_log==='kept') return 'You smooth the carbon flat under a glass. Lena crossed out “Director consented.” Who could have signed for a missing woman?';
        if (h.farouk_bribed) return 'Farouk sends a picture. Beside his tea glass, the old causeway key. He’s keeping it for you.';
        if (h.payroll==='paid') return 'Gamal sends a photo of your empty pay envelope. “Abdallah says keep this. He won’t say why.”';
        if (h.payroll==='confronted') return h.lq_receipt?'Lindqvist signed the withdrawal with you. You fold the receipt along the line between the two signatures.':'A message from the crew. “If Peter says you took that money, you tell him we saw whose hand was on the safe.”';
        if (h.payroll==='delayed') return 'Abdallah sends two words. “Eleven days.” The workers are still waiting for their pay.';
        if (h.store_witness) return h.store_witness+' signed for the find with you. You copy the time into the margin of your notebook.';
        return '';
    }
    const extra=(id,c)=>CairoLeads.extra(id,c);
    const leave=['Leave for now.',()=>{}];
    const meetings={museum:'amira', police:'radwan', gebali:'gebali', villa:'vasse'};
    const names={museum:'Amira at the museum', police:'Radwan at Abdeen', gebali:'Mahmoud at home', villa:'Vasse in Zamalek'};
    const pending=f=>Object.keys(meetings).filter(id=>!f['ch2_'+meetings[id]]);
    const convoy=c=>c.old.c1_exit==='convoy';
    const official=c=>c.old.c1_exit==='legal'&&c.old.c1_last!=='custody';
    const clue='Beneath the Daughter, where Serapis sleeps. Where the lighthouse fell into the sea, the other half.';
    function goal(c){
        const f=c.f;
        switch(f.stage){
        case 'arrival': return {id:'roof',title:'The first fare',text:'Talk to the driver of the white Lada.'};
        case 'roof': return {id:'roof',title:'Find a room',text:'Ask Umm Hassan on the roof about Father Bishoy.'};
        case 'cafe': return {id:'cafe',title:'The third chair',text:'Meet Bishoy at El-Fishawy. You can wait there until Thursday evening.'};
        case 'chase': return {id:'gate',title:f.ch2_chase?'Get the boy home':'Catch the runner',text:'Meet at Bab Zuweila. The alley leads to the gate.'};
        case 'library': return {id:'library',title:f.ch2_reader?'The first account':'Find Father Bishoy',text:'Take the Codex to St. Mercurius in Coptic Cairo.'};
        case 'meet': {
            const ids=pending(f);
            if (!f.ch2_read) ids.push('library');
            if (ids.length) return {id:ids[0],options:ids,title:'The first entry',text:ids.map(i=>names[i]||'Finish at the library').join(' • ')};
            break;
        }
        case 'done': return {id:'train',title:'Cairo revisited',text:'Follow up on open leads or return to Ramses Station to resume your journey to Alexandria.'};
        }
        return {id:'train',title:'The other half',text:f.ch2_clue?'Take the train, hire a car or work a shift for the fare.':'Compare the two fragments at the station. Leave for Alexandria when ready.'};
    }
    function start(c){
        const taxi=()=>{c.film='proof';c.seq([
            ['','A wedding invitation is trapped under the wiper of a white Lada. The driver is trying to film it through the windscreen.'],
            ['Youssef','“Can you see a woman’s name on here?”\n\n“The bride?”\n\n“Her mother. Apparently I raised five daughters by myself.”'],
            ['Samah','“Then you’ll have no trouble picking up the cake.”\n\nThe call ends. The driver looks at the empty seat beside him.']
        ],()=>{c.film='arrival';fare(c);});};
        if(c.bg==='archaeologist'&&c.old.c1_exit==='deal'&&c.old.c1_last==='advance'){
            const voucher=k=>{c.f.ch2_voucher=k;c.note('Two vouchers',k==='photo'?'One advance. A photograph of the second slip, unsigned.':'The clerk named the villa accounts desk. Both forms came from there.');taxi();};
            c.say('Reception',arrival(c),[['Photograph the second voucher.',()=>voucher('photo')],['Ask who ordered it.',()=>voucher('desk')]]);
        } else c.say('',arrival(c),taxi);
    }
    function fare(c){
        const f=c.f, choices=[];
        function ride(kind,cost){
            if(cost&&!c.pay(cost))return fare(c);
            f.ch2_fare=kind;
            c.pass(kind==='push'?35:25);
            f.stage='roof';
            c.go('roof');
            c.seq([
                ['Youssef',kind==='push'?'You steer while Youssef and a grocer push. Two clicks, then a roar. “Nefertiti! Always a lady. You have to ask her twice. We’re even.”':'Two clicks before the engine catches. “Nefertiti,” says Youssef. “You have to ask her twice.”'],
                ['','At a red light someone tries the back door. Youssef sees how tight you’re holding your bag. He reaches across and pushes the lock down.'],
                ['Youssef','“The roof with the pigeons. Tell Umm Hassan I sent you.” He saves himself in your phone as Joe, English excellent. “See the white cabs at the main intersections? Tell them you’re with the wedding. We’ve got the fares covered.”']
            ],()=>c.autosave());
        }
        if(c.money>=180)choices.push(['Pay the asking price • 180 EGP',()=>ride('tourist',180)]);
        if(c.money>=95)choices.push(['“Run the meter.” • 95 EGP',()=>ride('meter',95)]);
        if(c.money>=70)choices.push(['“Seventy if I sit up front.” • 70 EGP',()=>ride('haggle',70)]);
        choices.push(['Help push the taxi out • free',()=>ride('push',0)]);
        c.say('Youssef','“How far?”\n\nYou ask about a room near El-Fishawy.\n\n“Darb al-Ahmar. A hundred and eighty. My English is very good.”',choices);
    }
    function roof(c){
        const f=c.f,h=c.old;
        if(f.stage!=='roof'){
            const choices=extra('roof',c);
            const bell=CairoWatch.landlady(c);
            if(bell)choices.push(bell);
            const map=CairoInk.option(c);
            if(map)choices.unshift(map);
            if(f.stage==='cafe' && c.time<2520)choices.unshift(['Wait here until Thursday at 6 pm.',()=>{c.until(1,18);c.say('','As the evening call to prayer rises, Youssef stops halfway through a sentence. For a minute you can hear the whole city breathing below you.');}]);
            choices.push(['Save in the room.',()=>{c.autosave();c.toast('Rested on the roof');}],leave);
            return c.say('Umm Hassan','“Your key still works.”\n\nThe city map curls off the wall above the pillow. A pin holds down each of Youssef’s taxi stops.',choices);
        }
        const room=(rent)=>{
            if(rent&&!c.pay(1200))return roof(c);
            f.ch2_rent=rent?'week':'tea';
            if(!rent)c.pass(20);
            f.stage='cafe';
            const lines=[['Umm Hassan',(rent?'She counts your rent.':'You take six teas downstairs and bring back seven glasses. “I’ve been looking for that one.”')+' She changes your new contact to Joe, white Lada. “His English is terrible. And mind Nagi’s pigeons downstairs. They know their way around Cairo better than he does.”']];
            if(official(c)){
                f.ch2_courier=true;
                lines.push(['Amira',(['fixer','journalist'].includes(c.bg)?'You meet her downstairs with the original. She examines the binding, then hands it back. ':'')+'“I refused the police courier. His reference is right. Even the typo is right. Somebody sent him a photograph of my desk. Keep the book. Sit somewhere you can see the door.”']);
            }
            const news=roofNews(c);
            if(news)lines.push(['',news]);
            lines.push(['Umm Hassan','“Father Bishoy? Hold on.” She dials the café and hands you the phone. From the parapet you can see the twin minarets of Bab Zuweila.'],
                ['El-Fishawy','“Thursday, six in the evening. Dr. Hale booked three places. One for the priest, one for herself. For the third she just put ‘whoever brings it’.”']);
            const tips=CairoLeads.reminders(c);
            const task='Meet Bishoy at El-Fishawy on Thursday evening. Wait here or at the café. Press C outside to find a taxi or M to open the city map. Q on the map shows local places. Look for the mint lanterns.';
            c.note('A table for three',[task,...tips].join('\n'));
            lines.push(['The map above the bed',[task,...tips].join('\n\n')]);
            c.seq(lines,()=>c.autosave());
        };
        const choices=[];
        if(c.money>=1200)choices.push(['Pay for the week • 1,200 EGP',()=>room(true)]);
        choices.push(['Run tea downstairs for the first night.',()=>room(false)],leave);
        c.say('Umm Hassan','“Twelve hundred for a week. If you only need tonight, I’ve got a tray going downstairs.”\n\nYoussef puts your bags down and quietly takes a glass.',choices);
    }
    function cafe(c){
        const f=c.f;
        if(c.time<2520)return c.say('El-Fishawy','“Dr. Hale’s table? Six this evening, Thursday. I’ll keep the books on the chairs till then.”',
            [['Wait at the café until Thursday at 6 pm.',()=>{c.until(1,18);cafe(c);}],...extra('cafe',c),leave]);
        const sit=seat=>{
            f.ch2_seat=seat;
            f.stage='chase';
            c.autosave();
            observe(c);
        };
        const tips=CairoLeads.reminders(c);
        c.say('El-Fishawy','A man in round glasses sits opposite a pile of books. A boy in an enormous delivery jacket drags in a third chair. Bishoy puts a glass of tea within his reach. Two sugar cubes go in the glass. One goes in his pocket.'+
            (tips.length?'\n\nOnce you sit, the private visits end.\n'+tips.join('\n'):''),
            [['Face the door.',()=>sit('door')],['Take the mirror.',()=>sit('mirror')],['Pull up the third chair.',()=>sit('chair')],...extra('cafe',c),['Stay outside.',()=>{}]]);
    }
    function observe(c){
        const f=c.f,h=c.old;
        const views={
            door:'You can see straight down the lane. The boy keeps glancing at two scooters.',
            mirror:'In the mirror you can see the corner table and the foot of the back stairs.',
            chair:'“Have you eaten today, Ibrahim?” whispers the tea seller. He takes the sugar out of his pocket and offers her half.'
        };
        const choices=[];
        function look(key,label,text){
            if(!f[key])choices.push([label,()=>{f[key]=true;c.say('',text,()=>observe(c));}]);
        }
        const portView=c.bg==='journalist'&&CairoPress.observe(c,look);
        if(portView!=='ch2_phones')look('ch2_phones','Watch the corner table.',(h.lena_photos||h.farouk_plate?'The green plate outside matches the one from camp. ':'')+(h.lena_overheard?'You know that voice. ':'')+'A woman touches her ear. Two phones rise together. In their screens you see the back stairs. She points. One man stands.');
        if(portView!=='ch2_scooters')look('ch2_scooters','Count the helmets.',(h.ch1b_samy_fate==='exposed'?'One rider mouths “Inspector” to the other. ':'')+'Two scooters, different plates. They pass the same spare helmet back and forth across the delivery yard. You could get between them there.');
        look('ch2_officer','Follow the man in shirtsleeves.',(f.ch2_duty?'Exactly as the duty clerk described him. ':'')+'He copies down the number of a police car as it pulls away. He raises one finger. The car stops.');
        look('ch2_tray','Look under the tea tray.',(c.bag['Painted tile: a lamp in a doorway']?'The same mark as the tile in your pocket. ':'')+'A lamp painted in a doorway. The tea seller turns the tray against the wall as a camera rises. Behind her a latch lifts and you glimpse a courtyard.');
        choices.push(['“Father Bishoy? Miriam sent me.”',()=>c.say('Bishoy','A tiny metal click. A man lowers his phone.\n\n“Not here.”\n\nYou stand up. Off your ankle comes the shoulder strap. Both buckles are open. The boy is already through the door with your bag. The Codex is inside.',()=>routes(c))]);
        c.say('El-Fishawy',views[f.ch2_seat]+' You hook the strap of your bag around your ankle.',choices);
    }
    function routes(c){
        const f=c.f;
        const options=[];
        const route=(id,text)=>options.push([text,()=>{f.ch2_approach=id;c.autosave();chase(c);}]);
        if(f.ch2_thread==='patch')route('dye','Take Marwa’s shortcut through the dye yard.');
        if(f.ch2_scooters)route('yard','Cut between the riders in the delivery yard.');
        route('roof',f.ch2_phones?'Slip past the men and take the roofs.':'Climb the back stairs to the roofs.');
        route('lane','Follow the stallholders’ calls.');
        const port=c.old.c1d_crossing;
        const memory=port==='run'?'You remember the run to the ferry. Look two steps ahead. ':port==='crew'?'You remember moving with the deckhands. The stallholders are opening a way through. ':'';
        c.say('Khan el-Khalili',memory+'A rider leans out for the bag. The boy ducks his hand. Now the rider is chasing him too.',options);
    }
    function chase(c){
        const f=c.f;
        if(!f.ch2_approach)return observe(c);
        if(!f.ch2_chase)return c.play('chase',()=>{c.go('gate');chase(c);});
        f.ch2_engine_started=true;
        c.note('Nefertiti’s Engine','Two clicks and a stall in the lane. Look for a starter at the Shubra garage.');
        c.autosave();
        const face=f.ch2_approach==='yard'||f.ch2_approach==='dye';
        f.ch2_rider=face?'seen':f.ch2_rescue==='boy'?'told':'asked';
        c.seq([
            ['Bab Zuweila','You feel the raised stitching under your thumb. The Codex is safe.'+(f.ch2_thread?' The torn sleeve has Marwa’s blue stitching.':'')+(f.ch2_seat!=='chair'?' The boy says his name is Ibrahim.':'')],
            ['Ibrahim','“You’ve got a really boring bag.”\n\n“You ran a long way with it.”\n\n“I was going to give it back.”'],
            ['',(face?'You recognise the rider from the yard.':f.ch2_rescue==='boy'?'Ibrahim points down through the rails.':'You have to ask twice before Ibrahim points down through the rails.')+' “That one. He said Karim would take it off what I owe.” A scooter idles under the arch.'],
        ],()=>ibrahim(c));
    }
    function ibrahim(c){
        const f=c.f;
        function choose(kind,price,line){
            if(price&&!c.pay(price))return ibrahim(c);
            f.ch2_ibrahim=kind;
            f.ch2_ibrahim_cost=price;
            if(kind==='police')f.rel_karim=Math.min(-10,f.rel_karim??c.old.relations?.karim??0);
            if(kind==='free')f.ch2_safe_lane=true;
            if(kind==='recruited'&&!price)f.ch2_advance_due=true;
            f.stage='library';
            c.note('The boy from the Khan',line+' Karim’s debt still stands.');
            c.until(2,9);
            c.seq([['Ibrahim',line],['','The tea seller waits at the foot of the stairs.'+(f.ch2_tray?' She lets you out through the hidden courtyard.':'')+' On the back of Bishoy’s library card, in pencil, “St. Mercurius, Coptic Cairo. Friday, first thing. Bring it yourself.”'],
                ['Friday','The first bread carts rattle out. Time to find the library.']],()=>c.autosave());
        }
        const jacket=c.money>=150,work=c.money>=100;
        const memory=({spared:'A flash of yellow shoes on the Port Fouad landing. You remember letting the boy go. ',returned:'You remember making a report about a boy in yellow shoes on the Port Fouad landing. '})[c.old.c1d_press]||'';
        c.say('Ibrahim',memory+'“Can we wait for him to go?”',[
            ['Report the theft. Wait with him for family.',()=>choose('police',0,'“Stay till my brother gets here?” The officer in shirtsleeves opens a report. You stay. A lawyer named Nabil leaves you his card.')],
            ['Let him go by the other stairs.',()=>choose('free',0,'He counts out loud between engines. At thirty, he gives you a map of a safe lane drawn on a sugar packet. “Now.”')],
            [jacket?'Pay for the jacket • 150 EGP':'Cover the jacket with a stall shift.',()=>choose('paid',jacket?150:0,(jacket?'He checks the size on the label before taking the money.':'You load boxes until the stallholder hands him the price of a repair.')+' “It’s my brother’s. I’ll tell him what you did.”')],
            [work?'Offer work after school • 100 EGP upfront':'Offer work after your next paid job.',()=>choose('recruited',work?100:0,(work?'He counts his advance.':'“Pay me first when you can. Then I’ll start.”')+' His first job will be to find Wassef. “Daylight only. I’ve got school.”')]
        ]);
    }
    const origin=(c)=>({
        archaeologist:'“I took her job. I’ve spent most of it asking people how she did it.”',
        inspector:'“I’ve got a reference number for every hand this went through. Even the brick.”',
        fixer:'“The man who got this ashore is called Zaki.”'+(c.old.ch1c_zaki_saved===false?' “I owe him an apology.”':''),
        journalist:'“When the paper says ‘our correspondent’, there’s usually somebody else doing half the work.”'
    })[c.bg];
    function library(c){
        const f=c.f,h=c.old;
        if(f.ch2_account)return desk(c);
        if(f.ch2_reader)return account(c);
        const lines=[['','Bishoy sets a third place by habit. He notices, then lays a fresh sheet of paper in front of the empty chair.'],
            ['Bishoy','“Miriam rang last week. She wanted an extra place for whoever had done the work.”\n\n“Who was that?”\n\n“I thought she’d tell me on Thursday.”']];
        if(f.watch_gate==='seen'&&f.watch_door==='library')lines.push(['Bishoy','He draws the blind. “Was that man with the newspaper expecting an invitation too?”']);
        else if(f.watch_gate==='decoy')lines.push(['Bishoy','“A man telephoned for the ferry timetable.” He looks at you. “This is a library.”']);
        if(h.codex&&c.bg==='archaeologist')lines.push(['Bishoy','You pass him the petrol receipt. “Who paid the fifth fare?”\n\n“She tried it on me too. I said you could be charged for a trunk.”\n\n“What did she say?”\n\n“She asked when I last saw a trunk pay its own way.”']);
        if(c.bg==='journalist'){
            const chairs=h.c1d_pedestal==='chairs'?'You think of the barber’s mother, carrying three chairs down to the canal. ':'';
            lines.push(['Bishoy',chairs+'You unfold Miriam’s note. “Who paid for the fifth fare?”\n\nHis cup stops halfway to his mouth. “The last time she asked me that, I said I couldn’t afford the first four. She didn’t laugh.”']);
        }
        c.seq(lines,()=>c.say('Bishoy','“Would you like to tell me how you came by it?”',
            [[origin(c),()=>{f.ch2_confided=true;readers(c);}],['“Let me see the page first.”',()=>readers(c)],leave]));
    }
    function readers(c){
        const f=c.f;
        function choose(reader,line){
            if(reader==='wassef'&&!c.pay(12000))return readers(c);
            f.ch2_reader=reader;
            if(reader==='bishoy'){c.rel('bishoy',15);f.ch2_greek=1;}
            if(reader==='foundation')f.ch2_scan=true;
            c.note('The first reader',line+' I keep the original.');
            c.autosave();
            c.say('Bishoy',line,()=>account(c));
        }
        const choices=[['Study with Bishoy • free, Greek I',()=>choose('bishoy','You catch one error in his tracing. He uncaps a pen. “Your correction. Your initials.” By the time you’ve finished the first lesson, he’s given you his chair.')]];
        if(c.money>=12000)choices.push(['Hire Wassef • 12,000 EGP, ready Saturday',()=>choose('wassef','Wassef will check the old edition at Azbakeya. The only copy is bound backwards. He wants until Saturday. His translation will be waiting here.')]);
        choices.push(['Hear the Foundation’s terms.',()=>c.say('Foundation scholars','You keep the original. Conrad Vasse gets photographs of all 48 leaves today. He can reach every remaining House in Act I ahead of you.',
            [['Give Vasse the complete scan.',()=>choose('foundation','The scanner stops on leaf 48. A scholar steps into the corridor. “Alexandria marina? I’m calling about a berth.”')],['Back to the other readers.',()=>readers(c)]])],leave);
        c.say('Bishoy','“Seven identical headings. I think you’ve found an index. I’ll teach you enough Greek to start today, for free. Wassef charges twelve thousand. The Foundation can read it by lunch if you let them copy it.”\n\n“Who gets to work from the original?”',choices);
    }
    function account(c){
        const f=c.f,h=c.old;
        const lines=[['Hana Mostafa',(h.met_hana?'Hana is already at the work table.':'“Hana Mostafa. I looked after Miriam’s finds.”')+' She turns the paper over. “I can tell you when that tear happened. What can you tell me?”']];
        if(h.lena_log==='hana')lines.push(['Hana Mostafa','“You can quote the line Lena crossed out if you see her. I’ll keep the carbon.”']);
        c.seq(lines,()=>c.say('The first account','This sheet records the book’s condition and movements. The text, photos, find sites and key stay off it. No children or names from earlier statements.',
            [['Describe the recovery at Bab Zuweila.',()=>consent(c,true)],['Record only what you can see here.',()=>consent(c,false)]]));
    }
    function consent(c,recovery){
        const f=c.f;
        f.ch2_recovery=recovery;
        const lines=[['Bishoy','“A message from Dr. Hoda Nasr in Alexandria. Miriam missed a check-in. A launch worker thinks she saw the Foundation yacht from the ferry. Hoda wants somebody to check the sightline.”'],
            ['Hana Mostafa','You ask how she wants to sign. “Hana Mostafa. One n. H.M. if you use initials. Put me beside the binding, please. That’s all I saw.”']];
        c.seq(lines,()=>c.say('The ferry crossing','The worker comes on the line. “I’ll tell you which crossing. My supervisor gets hold of my name, I stop getting shifts.”',[
            ['Ask to cite just the shift stamp and time.',()=>prepare(true)],
            ['Ask if she wants to sign the page.',()=>prepare(false)]
        ]));
        function prepare(stamp){
            f.ch2_stamp=stamp;
            f.ch2_account=true;
            f.stage='meet';
            if(c.old.lena_log==='hana')f.ch2_hana_quote=true;
            c.note('Four appointments','Amira in the museum garden. Colonel Radwan at Abdeen. Hagg Mahmoud at the Gebali house. Dinner with Conrad Vasse. Any order. Nobody needs your promise.');
            c.say('Launch worker',stamp?'“The stamp covers the whole shift. You can use that and the time.” You erase the signature line.':'“No. Use the ferry timetable, please. Leave me out.” Her line disappears. You mark the sighting unverified.',()=>credit(c,()=>afterSheet(c)));
        }
    }
    function credit(c,next){
        const f=c.f;
        function send(key){
            f.ch2_credit=key;
            const line={
                byline:'Hana checks the spelling over speakerphone. Hoda sends back a voice note. “Dina at harbour dispatch is expecting you.” The villa has a name it can call now.',
                initials:'“Binding, H.M.” Hana reads the public copy aloud. The reference fits in your margin. Ask Dina to match it at harbour dispatch.',
                sealed:'Bishoy dates the envelope and leaves the signature line clear. Nothing circulates. You’ll need to walk the quay with Dina to reconstruct the sightline.'
            }[key];
            c.note('The first account',line);
            c.say('The first account',line,next);
        }
        c.say('Bishoy','“Would you send that back to Dr. Hoda as it stands?”\n\nBinding • Hana Mostafa, with permission'+(f.ch2_recovery?'\nRecovery • your account, no other names':'')+'\nCrossing • '+(f.ch2_stamp?'shift stamp and time only':'public timetable, sighting unverified')+'\n\nThe ferry lead says nothing about where the first House is.',[
            ['Send the approved bylines to Hoda.',()=>send('byline')],
            ['Send approved initials and a reference.',()=>send('initials')],
            ['Seal it in the library.',()=>send('sealed')],
            ['Decide before leaving Cairo.',next]
        ]);
    }
    function afterSheet(c){
        c.say('Bishoy','“Hoda rang the minute Miriam missed her call. By then somebody had paid a boatman to wait for Miriam. I’d like to know who.”\n\nHe turns over four messages. “Amira, Colonel Radwan, Hagg Mahmoud and Conrad Vasse. They all want to see you. Ask each one what time they heard.”',()=>desk(c));
    }
    function desk(c){
        const f=c.f,choices=[];
        const wait=f.ch2_reader==='wassef'&&c.time<3*1440+540;
        if(!f.ch2_read)choices.push([wait?'Wait until Saturday at 9 am and read.':'Open the tracing.',()=>{
            if(wait)c.until(3,9);
            const play=()=>c.play('tracing',()=>margin(c));
            if(f.ch2_reader==='wassef')c.say('Wassef','A bookmark divides two entries a printer joined by mistake. “That cost me a night. You can have it for free.” He leaves the word cards beside the tracing.',play);
            else play();
        }]);
        else choices.push(['Check the margin again.',()=>c.say('Bishoy','“ΜΑΡΘΑ. Martha? Five letters beside two entries. I’d keep that question mark.”')]);
        if(!f.ch2_credit)choices.push(['Reopen the account.',()=>credit(c,()=>desk(c))]);
        choices.push(...extra('library',c),leave);
        c.say('Bishoy',wait?'“Wassef’s translation will be here Saturday morning. You can keep your appointments while he works.”':'“The original stays with you. We’ll work from a tracing.”',choices);
    }
    function margin(c){
        const done=answer=>{
            const f=c.f;
            f.ch2_martha=answer;
            f.ch2_read=true;
            c.note('Martha?',(answer==='name'?'A possible name.':'Reading uncertain.')+' Five small letters beside two different entries. The larger text reads “the house beneath the Daughter.”');
            progress(c,'Bishoy','“The first entry runs off the edge of the sheet. Take this strip. I’ll send the other half to the station when it’s dry.”');
        };
        c.say('Bishoy','He takes off his glasses, cleans them and tries again.\n\n“ΜΑΡΘΑ. Martha? I think it might be somebody’s name.”\n\nThe same tiny correction beside two different entries. The cipher marks sit in a separate column.',[
            ['Pin Martha? as a possible name.',()=>done('name')],['Mark the reading uncertain.',()=>done('uncertain')]
        ]);
    }
    function progress(c,speaker,line){
        if(!pending(c.f).length&&c.f.ch2_read){
            c.f.stage='train';
            c.note('The other half','Collect the second strip at the station. Compare it with the tracing before boarding.');
            line+='\n\nA message from the station. “A strip of paper under glass. Your name on the envelope.”';
        }
        c.autosave();
        c.say(speaker,line);
    }
    // This account belongs in the player's notebook, never in Hoda's sheet.
    // Every meeting contributes a time, even if the player refuses the offer.
    const calls={
        museum:['8.03 • Amira','“She rang Hoda every evening at eight. You could set your watch by it. Hoda gave her three minutes. That’s when she called me.”'],
        police:['8.12 • Abdeen','The clerk lets you see the first line of the missing person report. Opened at twelve minutes past eight, on a call from Dr. Amira Sayed.'],
        gebali:['7.40 • The boatman','“My cousin was on the water when the hotel rang. A passenger called Hale. I remember the time because he missed the first goal. Twenty to eight.”'],
        villa:['7.32 • The villa','“Who ordered the boat?” Lena reads from the ledger. “Instructions to the hotel, seven thirty-two. A seat for Dr. Hale. Pay the boatman even if she doesn’t come.”']
    };
    function meet(c,id,who,line){
        const f=c.f;
        f['ch2_'+meetings[id]]=true;
        c.note(who,line);
        const ledger=Object.keys(calls).filter(k=>f['ch2_'+meetings[k]]).sort((a,b)=>calls[a][0].localeCompare(calls[b][0])).map(k=>calls[k].join('\n'));
        c.note('The night Miriam missed her call',ledger.join('\n\n'));
        c.say(who,line,()=>progress(c,calls[id][0],calls[id][1]));
    }
    function museum(c){
        const f=c.f,h=c.old;
        function result(kind,line){
            f.ch2_garden=kind;
            if(kind==='crew')f.ch2_crew='museum';
            if(f.ch2_booth==='line'){
                f.ch2_stamped=true;
                line+=' She gives you a stamped copy of Abdallah’s hours for the crew.';
            }
            if(c.bg==='journalist'){
                const verification=CairoPress.verify(c);
                c.say('Amira',line,()=>meet(c,'museum','Amira',verification));
            }else meet(c,'museum','Amira',line);
        }
        const choices=[];
        if(convoy(c)&&!f.ch2_crew)choices.push(['Ask for a hearing for the minibus crew.',()=>result('crew',h.c1_last==='blind'?'Hana verifies the order of the numbers in private. The museum books the driver for an equipment run.':'Gamal reads his cancellation aloud. A curator hires him for a paid day documenting finds.')]);
        choices.push(['Reconstruct the timeline.',()=>result('timeline','You lay out the evidence in order. Miriam’s call to Bishoy last week. Her booking, confirmed by the café. The empty chair on Thursday. No proof of where she went.')],
            ['“Tell me about your friend.”',()=>result('memory',(h.photos_seen?'You recognise the garden from the photograph in Miriam’s tent. “The only two who read the footnotes.” ':'')+'“She put a label upside down in her first catalogue. After that she always asked the person who wrapped a find which way up it went.”')],
            ...extra('museum',c),leave);
        c.say('Amira',(h.c1_exit!=='legal'&&!h.called_amira?'“Dr. Amira Sayed. I worked with Miriam.” ':'')+'She gives you her own coffee. The other is made exactly how Miriam likes it. Her thumb hovers over a familiar number.\n\n“I spent the whole of yesterday hoping she’d call. Now I want five minutes to get my temper under control.”',choices);
    }
    function police(c){
        const f=c.f,h=c.old;
        const lines=[['Abdeen','A clerk types your name at the top of a report and keeps typing. Nobody has asked a question yet.']];
        if(f.ch2_officer)lines.push(['Radwan','“Why was your man at El-Fishawy?”\n\nRadwan looks at the man in shirtsleeves. “To find out who else was.”']);
        if(f.ch2_booth==='room')lines.push(['Abdeen','You read out Riham’s extensions. Radwan dials. “I already told you,” says the contractor. “I just want the names.” The colonel records the call times.']);
        function answer(truth){
            const reply=truth?'He crosses the proposed witness list out with a single stroke.':'He turns the report facedown. “Leave us, please.” The clerk slips outside.';
            const done=proof=>{
                f.ch2_radwan_truth=truth;
                f.ch2_radwan_proof=!!proof;
                f.ch2_conscience=(f.ch2_conscience||0)+Number(truth)+Number(!!proof);
                const receipt=c.bg==='journalist'?CairoPress.proof(c,proof):proof?'He staples a copy of the burned transfer papers to the report. ':'';
                meet(c,'police','Colonel Radwan',receipt+'His phone rings. “Baba, if I tell you the number, will you let me finish?” Radwan steps into the corridor with an unlit cigarette. His son Omar waits for him to answer.');
            };
            const choices=[];
            if(c.bg==='journalist')CairoPress.evidence(c,choices,done);
            else if(h.lindqvist_papers)choices.push(['Leave copies of the burned transfer papers.',()=>done(true)]);
            choices.push(['Keep the evidence to yourself.',()=>done(false)]);
            c.say('Abdeen',reply,choices);
        }
        c.seq(lines,()=>c.say('Radwan','He turns the screen away. “I know a book changed hands. I want to know one thing. Do you have it now?”',[
            ['“Yes. I recovered it. Use my name.”',()=>answer(true)],
            ['“I brought a message. Somebody else has it.”',()=>answer(false)],
            ...extra('police',c),leave]));
    }
    function gebali(c){
        const f=c.f,h=c.old;
        if(f.ch2_gebali)return parcel(c);
        if(c.time%1440<1140)return c.say('Courtyard','“He’ll see you after evening prayer.”',[['Wait until 7 pm.',()=>{c.pass(1140-c.time%1440);gebali(c);}],leave]);
        const hostile=(f.rel_karim??h.relations?.karim??0)<=-10||h.ch1b_samy_fate==='exposed';
        const deal=h.c1_exit==='deal';
        const intro=deal&&c.bg==='inspector'?'“You promised Karim a week. The book stays with you.” ':deal&&c.bg==='fixer'?'He inspects the closed case. “Bassem promised us a delivery. I have seen it delivered.” He hands it back. ':'';
        c.seq([['Hagg Mahmoud','He turns his prayer beads as he tells you about the royal cache in 1881. When he gets to his own family in Qurna, he puts the beads down.\n\n“The men who carried things out remembered the weight. Ask the man who bought them and he remembers what they cost.”'],
            ['Hagg Mahmoud',intro+(hostile?'Karim stays inside. Mahmoud hands you a parcel at the gate.':'Karim brings out a parcel wrapped in brown paper.')+' “Your book is your business. This is mine.”']],()=>parcel(c));
    }
    function parcel(c){
        const f=c.f;
        function resolve(outcome,line){
            if(outcome)f.ch2_package=outcome;
            const current=id=>f['rep_'+id]??c.old.reputation?.[id]??0;
            if(outcome==='unopened')f.rep_gebali=Math.min(100,current('gebali')+10);
            if(outcome==='police'){f.rep_gebali=Math.min(-10,current('gebali'));f.rep_ministry=Math.min(100,current('ministry')+10);}
            if(outcome==='opened')f.ch2_invoice=true;
            if(f.ch2_gebali){c.note('The parcel',line);c.say('The parcel',line);}
            else meet(c,'gebali','Hagg Mahmoud',line);
        }
        c.say('The parcel','A dispatch number on the seal, an address on the back. Mahmoud offers you his pen.',[
            ['Deliver it unopened.',()=>resolve('unopened','The receiver signs and writes a direct number underneath. “Next time call me yourself.”')],
            ['Break the seal and check the contents.',()=>resolve('opened','A sales invoice. Karim’s name at the top. The buyer is the Vasse Foundation. You keep a copy.')],
            ['Take it to the police, still sealed.',()=>resolve('police','The officer records the time. The Gebalis get a copy of the receipt before you reach the gate.')],
            ['Leave it on the table for now.',()=>resolve(null,'“It’ll keep.” The sealed parcel waits at the Gebali house.')]
        ]);
    }
    function villa(c){
        const f=c.f,h=c.old;
        const answer={
            archaeologist:'“An empty seat someone paid for.”',
            inspector:'“A brick that’s worth exactly one book.”',
            fixer:'“The green light at the end of the breakwater. Ask any skipper.”',
            journalist:'“The prints Magdy leaves to dry after the editor goes home.”'
        }[c.bg];
        function value(){
            let welcome='The place card gets your title right. The menu gets your name wrong. Vasse swaps with you.';
            if(c.bg==='journalist'&&h.c1_exit!=='deal'&&h.c1d_hook){
                welcome=h.c1d_hook==='press'?'“Kern said to ask you who changed the destination.” Vasse puts down the menu. “Whoever owned it.”':
                    '“Kern says the client can always call it back.” Vasse folds his napkin into a little boat. “Has he told you who the client is?”';
            }
            c.say('Conrad Vasse',welcome+'\n\n“Tell me the most interesting thing you ever found that nobody wanted to buy.”',[
                [answer,()=>evidence('“You have an extraordinary memory for people. On our projects I can usually tell you the director and the year.”\n\n“Who did the inventory?”\n\nHe looks at Lena. She knows.')],
                ['“Who did the inventory on your first dig?”',()=>evidence('Vasse looks at Lena. She has the name before he’s halfway through the question.')]
            ]);
        }
        function evidence(line){
            const options=[];
            function ask(key,label,text){
                if(!f[key])options.push([label,()=>{f[key]=true;evidence(text);}]);
            }
            if(c.bg==='journalist')CairoPress.questions(c,ask);
            if(f.watch_plate||f.watch_help==='desk')ask('watch_dispatch',f.watch_plate?'Show her the dispatch card for car 17.':'Read back the dispatch extension.',
                'Lena sets down her glass. “Seventeen was to bring you here if you needed a ride.”\n\n“Then why didn’t he offer me one?”\n\nShe makes a short call. “Take that name off the collection sheet. All copies.”');
            if(f.watch_decoy)ask('watch_ferry','“Did your man catch his ferry?”','“He sent us three hours of photographs of the wrong bank.” Lena almost smiles. “Very good light, though.”');
            if(h.lena_log==='kept'||f.ch2_hana_quote)ask('ch2_log_shown',h.lena_log==='kept'?'Lay the signed carbon on the table.':'Quote the line Hana cleared.','“Director consented.”\n\nLena puts down her fork. “It came printed on the form. I crossed it out because Miriam wasn’t there.”');
            if(c.bg==='archaeologist'&&h.c1_exit==='deal'&&h.c1_last==='receipt')ask('ch2_correction','Match the ride receipt to their ledger.','“A research grant?” Lena beckons the accountant. “Change that to transport. Initial it here, where Mr. Vasse can see.”');
            if(f.ch2_voucher)ask('ch2_duplicate',f.ch2_voucher==='photo'?'Show the second voucher.':'Name the desk that ordered both forms.','Vasse asks how much you received. “Five thousand. Once.” He tears the duplicate out of his ledger and gives it to you.');
            if(f.ch2_invoice)ask('ch2_sale_asked','Read out Karim’s invoice number.','Lena knows the number by heart. “If you have the invoice, you can read who authorised the sale.”');
            options.push(['Let the first course end.',offer]);
            c.say('The villa',line,options);
        }
        function offer(){
            function result(key,line){
                f.ch2_offer=key;
                f.ch2_dinner=true;
                meet(c,'villa','Conrad Vasse',line+' You leave with the original. Nothing signed.');
            }
            c.say('Conrad Vasse',(h.c1c_lena_word?'Lena leans over. “You gave me your word you wouldn’t open it.”\n\n':'')+(f.ch2_scan?'“The scans are magnificent. But the original…” ':'')+'“Two hundred and fifty thousand pounds. Or simply your friendship.”',[
                ['“I’m keeping it.”',()=>result('refused','He nods. “Of course. Coffee?”')],
                ['Ask for the terms in writing.',()=>result('terms','A page of terms arrives folded into the menu. You circle the blank line for the seller.')],
                ['Take his private number.',()=>result('number','He writes on the back of your place card. “That one rings in my study.”')]
            ]);
        }
        if(c.bg==='journalist'&&h.c1_exit==='deal')CairoPress.interview(c,value);
        else if(f.ch2_ticket)CairoLeads.dinner(c,value);
        else value();
    }
    function station(c){
        const f=c.f;
        if(!f.ch2_clue){
            return c.say('The left luggage desk','You put the four times in order. The villa booked Miriam’s crossing twenty-eight minutes before she missed her call. Did anyone see her board? Ask Dina at the harbour.\n\nIn the envelope, Bishoy’s tracing. The edge matches your strip, down to the ragged hole left by a stitch.',[
                ['Line up the stitch holes.',()=>{
                    f.ch2_clue=true;
                    c.note('Alexandria',clue+' The Serapeum and the sunken harbour. Two places to check.');
                    c.say('The first entry',clue,()=>c.say('Bishoy','“The Daughter library. The Serapeum in Alexandria. And where did the lighthouse fall? Into the harbour. Mark them both. We still have to find out what’s left.”',()=>station(c)));
                }],leave]);
        }
        const choices=[];
        if(c.money>=250)choices.push(['Train to Alexandria • 250 EGP',()=>depart(c,'train',250)]);
        if(c.money>=600)choices.push(['Hire a car • 600 EGP',()=>depart(c,'car',600)]);
        choices.push(['Carry books to cover the train fare.',()=>depart(c,'shift',0)]);
        if(!f.ch2_credit)choices.push(['Review the account with Bishoy.',()=>credit(c,()=>station(c))]);
        choices.push(['Read the joined strips.',()=>c.say('The first entry',clue,()=>station(c))],...extra('train',c),leave);
        c.say('Ramses Station','Two entries in your notebook. The Serapeum. The sunken harbour. There’s still time to see Cairo before you leave.',choices);
    }
    function depart(c,how,price){
        const f=c.f,seal=!f.ch2_credit;
        const method=how==='shift'?'Work one hour loading books for the price of a ticket.':how==='train'?'Buy the 250 EGP train ticket.':'Pay the driver 600 EGP.';
        c.say('Alexandria',method+(seal?' The account is still in the library. Leaving now seals it for its owners.':'')+' Your unfinished public work will be here when you return.',[
            [seal?'Seal the account and depart.':'Leave for Alexandria.',()=>{
                if(price&&!c.pay(price))return station(c);
                if(seal){f.ch2_credit='sealed';c.note('The first account','Sealed at St. Mercurius. Reconstruct the crossing with Dina at the harbour.');}
                f.ch2_travel=how;
                const lines=[];
                if(how==='shift'){
                    c.pass(60);
                    lines.push(['Station clerk','The Azbakeya bundles are already here. An hour later you have ink on both hands and a ticket drying on the counter.']);
                }
                if(convoy(c)){
                    const driver=c.old.c1_last==='blind';
                    const result=f.ch2_crew==='museum'?(driver?'“First load leaves at six. The museum pays for the return trip too.”':'“They gave me a whole day’s pay to write down the things I found. Imagine that.”'):f.ch2_crew==='nabil'?'“Back on the rota. The boss knows about the complaint. We’re keeping our copies.”':'“The crew took up a collection. Enough to cover the shift.”';
                    f.ch2_crew=f.ch2_crew||'collection';
                    lines.push([driver?'Minibus driver':'Gamal',result]);
                    c.note('The minibus call',result);
                }
                const goodbye=CairoInk.goodbye(c);
                if(goodbye)lines.push(goodbye);
                lines.push(['Youssef',f.ch2_wedding?'You take the creased invitation from your pocket. The stairs to the Fahmy flat are sketched on the back.':'A photo of the corrected invitation. Samah’s name is on the first line. “I asked him to print my name a little smaller. Look at the bottom.”'],
                    ['','In very small letters beneath the address of the wedding hall,\n\nFor directions, call Joe. English excellent.']);
                const leaveCity=()=>c.seq(lines,()=>{f.stage='done';c.finish();});
                if(c.bg==='journalist')CairoPress.deadline(c,leaveCity);
                else leaveCity();
            }],['Go back to the station.',()=>station(c)]
        ]);
    }
    function interact(id,c){
        const f=c.f,stage=f.stage;
        if(stage==='arrival')start(c);
        else if(id==='roof')roof(c);
        else if(id==='cafe'&&stage==='cafe')cafe(c);
        else if((id==='gate'||id==='cafe')&&stage==='chase')chase(c);
        else if(id==='library'&&['library','meet','train','done'].includes(stage))library(c);
        else if(id==='train'&&stage==='train')station(c);
        else if(id==='gebali'&&f.ch2_gebali&&!f.ch2_package)parcel(c);
        else if(stage==='meet'&&pending(f).includes(id))({museum,police,gebali,villa})[id](c);
        else return false;
        return true;
    }
    return {start,goal,interact};
})();
