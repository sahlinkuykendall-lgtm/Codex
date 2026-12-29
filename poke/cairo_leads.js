// Optional Cairo encounters. Only an earned invitation can make a private
// scene visible. The tea order is the cutoff, even after a save and reload.
const CairoLeads=(()=>{
function encounters(c){
    const f=c.f,r=c.old;
    const giza=c.bg==='archaeologist';
    const message=giza&&((r.c1_exit==='quiet'&&r.c1_last==='signal')||(r.c1_exit==='legal'&&r.c1_last==='custody'));
    const say=(...args)=>c.say(...args);
    const ask=(who,what,options)=>c.say(who,what,options.map(([label,fn])=>[label,fn||(()=>{})]));
    function upstairs(){
        if(f.ch2_seat||f.ch2_visit)return;
        if(!giza)return;
        if(r.salon_visit)return 'marwa';
        if(r.manifest_visit)return 'badr';
    }
    function reminders(){
        const a=[];
        if(f.ch2_seat)return a;
        if(CairoPress.lead(c))a.push('The Ministry archive in Zamalek is packing up the 1994 shipping index. Check it before tea.');
        if(upstairs()==='marwa')a.push('Safiya said Marwa locks the back stairs at El-Fishawy when the tea goes in.');
        if(upstairs()==='badr')a.push('Tarek said to use the hotel service lift in Zamalek before the first tea.');
        if(message&&!f.ch2_duty)a.push(r.c1_last==='signal'?'The duty message is waiting at the Ministry archive in Zamalek.':'Amira offered to meet at the Ministry archive in Zamalek before the café.');
        if(message&&f.ch2_duty&&!f.ch2_booth)a.push('Riham leaves the Ministry switchboard when the tea comes. Ring twice.');
        return a;
    }
    function marwa(){
        ask('Back stairs','A spool of thread hangs from the bow of Safiya’s key. The first turn is easy. The second catches on a spring.',[
            ['Press in. Turn again.',()=>ask('Marwa','Six jackets swing against your head. A woman sitting cross-legged on a cutting table threads a needle.\n\n“Seat seventeen? By your left ear.”\n\nIn the wrapper, a sheet of carbon kept flat in excavation tray 17. A note in Miriam’s hand. Please mend the pocket. He lost a whole day’s tips.\n\n“What size?”\n“Medium.”\n“Look inside.”',[
                ['Turn back the cuff.',()=>seam(r.seat_copy)],
                ['Let Marwa guide your hands.',()=>seam(r.seat_copy,true)],
            ])],
            ['Leave the key in your pocket.']
        ]);
    }
    function seam(copy,help=false){
        const action=help?'She puts her hand over yours and angles the key under three loose stitches.':'You ease three stitches out of the blue deposit patch with the key.';
        ask('Marwa','Six different names in the cuff. '+action+' Marwa lays the patch against the carbon. Six separate deductions line up.\n\n“Half these boys borrow a brother’s name. The company gives one refund. Who gets it?”\n\nA runner calls up from the lane. There’s time for one last repair.',[
            ['Sew the ticket back in.',()=>finishSeam(copy,'patch')],
            ['Keep it for the lawyer.',()=>finishSeam(copy,'spool')],
            ['Let me think.']
        ]);
    }
    function finishSeam(copy,answer){
        if(upstairs()!=='marwa')return;
        f.ch2_visit='marwa';f.ch2_thread=answer;
        const wrapper=copy==='hana'?'Hana gets a photo of the empty wrapper. ':copy==='private'?'You feed the passenger strip to the stove. Safiya keeps the only list. ':'';
        say('Marwa',wrapper+(answer==='patch'?'Marwa bites off the blue thread and hands down the jacket. “Tell the boy to bring his brother. If you need a way through the dye yard I’ll be here.”':'Marwa winds the patch round the spool and seals it with the carbon. The jacket goes downstairs without a ticket.\n\nShe bolts the dye yard. “I’ll take the bus to Nabil’s. Tell him to file for six when you know the jacket’s back.”'));
    }
    function badr(){
        ask('Loading bay','The hotel lift has two buttons and a brass keyhole. Tarek’s code goes into the little keypad on the trolley, under a stack of pillowcases.',[
            ['Ride down with the laundry.',()=>{
                const match=r.freight_copy==='amount'?'The refrigeration bill matches Tarek’s total to the pound. You copy the figures, leaving his signature covered.':r.freight_copy==='times'?'On Tarek’s minute, a Mercedes reverses up to the next load. You’ll know that driver again.':'The cold charge carries the hotel controller’s stamp.';
                ask('Linen floor','Steam wets your face. Under a broken table, you brace the leg and ease the lid off a refrigerated crate. Reams of paper cut down for freight slips. '+match+'\n\nAt the next table a porter rehearses a speech into a silver tray. He sees you in it.\n\n“How much did you hear?”\n“Dear colleagues.”\n“Good. That’s as far as I got.”',[
                    ['Ask to hear the rest.',tickets],
                    ['Take the lift back up.']
                ]);
            }],
            ['Leave the trolley.']
        ]);
    }
    function tickets(){
        ask('Badr','“They took three damaged trunks out of our tips. I brought down one.” He fans out the lift tickets. Three torn corners. A brown curve on each slip.',[
            ['Match the torn corners.',()=>ticketChoice('The tears match tooth for tooth.')],
            ['Fold at the perforations.',()=>ticketChoice('The three slips fit on top of one another.')],
            ['Step outside.']
        ]);
    }
    function ticketChoice(clue){
        ask('Badr',clue+' The coffee stain goes through every layer. One trip in triplicate. Badr folds the guest list under the tray.\n\n“The owner pays today if I hand it over. Keep it and we could get every shift checked. But the pay window’s closing.”',[
            ['Take it to the owner.',()=>finishTicket('owner')],
            ['Run copies for the shift.',()=>finishTicket('copies')],
            ['Give him a moment.']
        ]);
    }
    function finishTicket(answer){
        if(upstairs()!=='badr')return;
        f.ch2_visit='badr';f.ch2_ticket=answer;
        const slip=r.c1_exit!=='deal'?'':r.c1_last==='receipt'?'The same desk billed your ride as a research grant.\n\n':r.c1_last==='advance'?'The stamp matches the second voucher at reception.\n\n':'';
        say('Badr',slip+(answer==='owner'?'You wait outside the counting room. Badr comes out counting a week’s tips. The owner keeps the original.':'You mask the guest names. Over the copier you hear “Dear colleagues” again. This time he keeps going.\n\nPayday passes. The shift sends a signed demand to the villa. “Look for me in the pantry.”'));
    }
    function dinner(next){
        if(f.ch2_visit!=='badr'||f.ch2_porters)return next();
        const result=(answer,line)=>{
            f.ch2_porters=answer;
            say('The first course',line,next);
        };
        const pantry=()=>ask('Badr','“Dear colleagues.” The controller pretends to be busy with a bottle. Badr lays three copies on the counter, joins the coffee stain and finishes his speech without looking down once.\n\n“Where do you want me to read this next?”',[
            ['Take it to the whole table.',()=>result('table','Vasse promises a full audit in front of his guests. As Badr passes the door, the steward strikes his name off the next villa shift.')],
            ['Ask for a date in writing.',()=>result('audit','Badr holds the bottle until the controller signs. Tuesday, ten o’clock. Every shift can send a delegate.')]
        ]);
        function service(){
            if(f.ch2_ticket==='owner')return ask('Hotel controller','“We’ve never charged a porter for damage.” Badr has taken his share and gone home.',[
                ['“I was at the pay window.”',()=>result('denied','He asks for the original and waits, quite comfortably, while the soup cools.')],
                ['Leave Badr out of it.',()=>result('paid','The first course arrives. No money is missing from this week’s tips.')]
            ]);
            ask('Villa staff entrance','A porter taps the pantry door twice. The soup is going in. Once it’s served, the delegate goes home.',[
                ['Meet Badr in the pantry.',pantry],
                ...(r.freight_copy==='times'?[['Ask the driver to take it in.',()=>result('driver','The Mercedes driver takes their demand straight to accounts. Badr misses his chance to speak, but the shift gets a hearing.')]]:[]),
                ['Stay at the table.',()=>result('missed','A taxi door slams outside. The porters still have their copies.')]
            ]);
        }
        if(r.freight_copy!=='amount')return service();
        ask('Freight bill','The controller has brought the accounts to dinner. You have the stamped cost of keeping paper cold.',[
            ['Circle the surcharge.',()=>{
                f.ch2_itemized=true;
                say('Conrad Vasse','“Have them bring my books. My own, please.” He reads the bill twice. You keep the itemized account.',service);
            }],
            ['Keep the figures private.',service]
        ]);
    }
    const later=['Another time.'];
    const leave=['Head outside.'];
    function duty(){
        f.ch2_duty=true;
        const detail=r.c1_last==='signal'?'“No name, please.” The clerk passes you a folded note. A man in shirtsleeves at the café can stop a patrol car with one finger.':'Amira takes her copy of the receipt out of her shoe. The times match. “I asked about the courier. There’s a plainclothes officer at the café. Watch his hand when a police car passes.”';
        say('Ministry side entrance',detail+'\n\nThe switchboard operator leans out. “I’m Riham. I’m here till the tea comes. Ring twice if you want to see how it works.”',booth);
    }
    function booth(){
        ask('Switchboard','The second bell is barely louder than the fan. Through frosted glass you see a woman holding a receiver to each ear. A contractor is trying every extension. He wants to know who made a complaint at Giza.\n\n“I have one line left. Do you want to come in or shall I put the camp through?”',[
            ['Go in. Trace the calls.',()=>{
                f.ch2_booth='room';
                say('Riham','You call out the numbers as she moves the plugs. Four calls in seven minutes. She gives you the extensions and the times. “Have them try the last one at Abdeen.”');
            }],
            ['Give Abdallah the line.',()=>{
                f.ch2_booth='line';
                say('Riham','Abdallah gets through. “I want a stamp next to the hours, Doctor. Even the ones already paid.”\n\nA new row of numbers rolls over the contractor’s calls. The blind comes down.');
            }],later
        ]);
    }

    // Public errands. Persist a single outcome per dispute. Money changes
    // hands only at the named choice. A free route is always available.
    function settle(amount,action){
        if(amount&&!c.pay(amount))return say('','You have '+c.money+' EGP. There’s paid work at the Nile landing and the printer’s near the station.');
        action();
    }
    function complaint(){
        f.ch2_complaint=true;
        say('Nabil Shawky','“Six claims, one jacket. I’ve got her tin right here.” His clerk brings you a receipt. No fee.\n\n“His brother gave up the coat without a refund. Send those two to me first.”');
    }
    function envelopes(){
        f.ch2_refunds='six';
        say('Nabil’s office','Six envelopes sit under a paperweight. Ibrahim’s brother takes the first, feels the weight and starts to cry.\n\nIbrahim studies a very small hole in the carpet until his brother has finished.');
    }
    function crew(){
        const publicName=r.c1_last==='roster';
        ask('Nabil Shawky',(publicName?'Gamal sent the cancelled shift and his published correction.':'The minibus driver sent his dispatch slip. The crew’s names stay sealed.')+' “I can make them put him back. If I file this, his contractor will know there’s an inquiry.”',[
            ['File the complaint.',()=>{
                f.ch2_crew='nabil';
                say('Nabil Shawky',(publicName?'Gamal’s shift is back on the board.':'The driver is back on the rota.')+' The contractor signs for his copy before you leave.');
            }],later
        ]);
    }
    function hassan(){
        if(f.ch2_umm_hassan)return say('Umm Hassan','“Leave your washing outside. Hassan has been out there since six, rescuing socks off the aerial.”');
        f.ch2_nephew=true;
        c.note('Umm Hassan’s nephew','Hassan’s time card is at the printers by the station. Take it to Nabil or ask about Hassan at Abdeen.');
        say('Umm Hassan','She reaches past you and turns off the radio. “That’s my nephew they picked up for the warehouse raid. He was on a press the whole night. At the printer’s, by the station.”\n\nShe gives you Nabil’s number. “Or ask at Abdeen yourself. Hassan. Two S’s.”');
    }
    function release(method){
        f.ch2_hassan_release=method;f.ch2_umm_hassan=true;
        c.note('Umm Hassan’s nephew','Hassan is home. Umm Hassan tore up the rent book.');
        say('Umm Hassan','“You should see what they gave him to wear home.” On the other end of the call you hear a furious objection. She laughs.\n\n“And stop putting money under that sugar bowl. The room’s yours.”');
    }
    function boy(){
        const route=f.ch2_ibrahim;
        if(f.ch2_thread==='patch'&&!f.ch2_refunds){
            f.ch2_refunds='split';
            return say('The blue patch','Marwa gives the brothers one refund to split. Five deductions stand. The bigger boy tucks the money into Ibrahim’s sock.\n\n“Now” says Ibrahim, “I owe Karim slightly less.”',boy);
        }
        const intro={police:'Nabil calls his brother. You hear a second voice demand the phone.',free:'Ibrahim adds a little arrow to your map. “That’s us. You were holding it upside down.”',paid:'“My brother says to tell you his sleeve fits. He says I have to thank you properly.”',recruited:'“I found Wassef. Blue awning. He buys schoolbooks by the kilo.”'};
        ask('Ibrahim',intro[route]+'\n\n“Karim says the bag was a job. I say if two of his men tried to rob me it was three jobs. My brother says I should finish school.”',[
            ['Cover school fees · 350 EGP',()=>settle(350,()=>follow('school','His brother takes him to enrol. Ibrahim tucks the receipt into his sock. “I still have to work off the debt. Mornings are mine, though.”'))],
            ['Ask Wassef about paid work.',()=>follow('books','Wassef wants a runner after school. At the stalls, Ibrahim leaves a paper arrow under a weight to show you where the missing books end up.')],
            ['Clear the debt · 600 EGP',()=>settle(600,()=>follow('debt','His brother comes back with the crossed-out IOU. Ibrahim holds it against the window to check both sides. “Can I tear it?”'))],
            later
        ]);
    }
    function follow(choice,text){
        f.ch2_boy=choice;
        c.note('The boy from the Khan',text);
        say('Ibrahim',text);
    }
    function omar(){
        ask('Omar Radwan','Omar has spent half an hour arranging sugar packets in a line. “My father thinks it’s a card debt. That was last week. Look who bought it.”\n\nThe casino’s letterhead carries the Foundation’s address. “They want him to call. He’ll do it for me, too.”',[
            ['“Tell him. I’ll stay.”',()=>debt('exposed','Omar dials. “Baba, listen to the address first.” You hear Radwan pull up a chair. He asks his son to read every word.')],
            ['Settle it · 2,400 EGP',()=>settle(2400,()=>debt('paid','You watch the cashier stamp PAID. Omar rings his father. “You can hang up on them now.”'))],
            ['“I won’t get involved.”',()=>debt('ignored','He nods. On your way out you see him move the first packet to the end of the line.')],
            later
        ]);
    }
    function debt(choice,text){
        if(f.ch2_omar)return;
        f.ch2_omar=choice;
        if(choice!=='ignored')f.ch2_conscience=(f.ch2_conscience||0)+1;
        say('Omar Radwan',text);
    }

    // The Fahmys. Getting the Lada back on the road and turning up for
    // the family are independent favors. Neither is needed for the train.
    function engine(){
        ask('Shubra mechanic','“New starter, six hundred.” Youssef clicks his tongue twice. The mechanic turns around to see who tried to start the car.\n\nUnder the bench you see a tray of little copper contacts.',[
            ['Fit the new one · 600 EGP',()=>settle(600,()=>repair('new'))],
            ['“How much for the contacts?”',()=>ask('Shubra mechanic','He turns a worn copper disc over. “One fifty fitted. Or sort out those deliveries for me while I’m under the car.”',[
                ['Pay 150 EGP.',()=>settle(150,()=>repair('contacts'))],
                ['Sort the parts · 25 min',()=>{c.pass(25);repair('trade');}],later
            ])],later
        ]);
    }
    function repair(choice){
        if(f.ch2_engine)return;
        f.ch2_engine=true;f.ch2_starter=choice;c.rel('youssef',10);
        c.note('Nefertiti’s Engine','One turn of the key. Youssef will come if you need a quick exit.');
        say('Youssef','The engine catches on the first turn. Youssef switches it off, looks at you, and does it again.\n\n“If you need to get out somewhere in a hurry, give me one ring. I’ll know.”');
    }
    function wedding(){
        if(f.ch2_wedding)return say('Samah','“That’s your plate in the fridge. The one with your name on. He’s already eaten the other two.”');
        if(!f.ch2_plans){
            f.ch2_plans=true;
            c.note('The Fahmy wedding','Samah needs a band from Madame Samira’s and a dress from the tailor. Both are in Shubra. Take them back to the wedding hall.');
        }
        if(!f.ch2_band||!f.ch2_dress)return say('Samah Fahmy','Samah is borrowing pins from her own sleeve to hold up a paper garland. “My husband promised to book the band. He thought they’d know from the invitation.”\n\n'+(!f.ch2_band?'“Try Madame Samira’s. The drummer plays tawla there every day.” ':'')+(!f.ch2_dress?'“The tailor wants paying twice. Take this carbon with you.”':'The dress hangs between two electric fans.'));
        const music=f.ch2_ferry_song?'The drummer waits an extra beat. Across the room, the bride whistles the next line of The Last Ferry.':f.ch2_band==='brass'?'Brass fills the street outside.':'The drummer taps the opening bars of the first dance.';
        ask('Samah Fahmy','She takes a pin out of her mouth. “There. I’ve saved you a seat with the family.”\n\n'+music+' Youssef tries to hide behind the cake.',[
            ['Join the wedding · 1 hour',()=>{
                c.pass(60);f.ch2_wedding=true;c.rel('youssef',25);
                c.bag['Fahmy invitation']=1;
                c.note('The Fahmy wedding','On the back of the invitation, Samah drew the stairs to their flat in Shubra.');
                ask('Youssef','His daughter has taken off her shoes and is leading her four sisters onto the floor. “If I get up there, you get up there.”',[
                    ['Follow the drummer.',()=>c.play('dance',finishParty)],
                    ['Keep time from your seat.',()=>finishParty(false)]
                ]);
            }],later
        ]);
    }
    function finishParty(good){
        f.ch2_danced=!!good;
        say('Samah',(good?'You catch the last beat with all five sisters. Youssef bows to you from the wrong end of the line.':'Youssef dances with his daughter. For three whole minutes you don’t hear him say a word.')+'\n\nSamah draws the stairs to their flat on your invitation. “Second landing, green door. If the bell doesn’t work, shout.”');
    }
    function band(){
        ask('The drummer','“We’ve got another booking at nine. Does she want the brass in the street or the whole band inside?”',[
            ['Lead them in from the street.',()=>book('brass')],
            ['Play the first dance inside.',()=>book('dance')],
            ...(r.c1d_simsim?[['Hum The Last Ferry from Port Said.',()=>{
                f.ch2_band='dance';f.ch2_ferry_song=true;
                say('The drummer','You hum the passage you recorded by the canal. He taps the table once. “I know that ferryman. He’s a beat late.”');
            }]]:[]),later
        ]);
    }
    function book(kind){
        f.ch2_band=kind;
        say('The drummer',kind==='brass'?'He borrows a lipstick to draw the route on his arm.':'He taps out the opening bars. Every table in the café joins in.');
    }
    function dress(){
        ask('Tailor','“There’s a balance on the alterations.” On Samah’s carbon, a line of handwriting runs under the stamp. The tailor’s own copy is folded at that line.',[
            ['Open the fold. Match both slips.',()=>{
                f.ch2_dress='receipt';
                say('Tailor','“Hem included.” He smooths the fold with his thumbnail and hands you the dress without another word.');
            }],
            ['Settle the difference · 80 EGP',()=>settle(80,()=>{f.ch2_dress='paid';say('Tailor','He takes the money and wraps the dress in fresh tissue. Samah wants both receipts.');})],later
        ]);
    }

    // At the cemetery a lost address can be recovered in two ways. The
    // family's papers and the concealed copy remain in the family's hands.
    function home(){
        if(!f.ch2_tomb){
            f.ch2_tomb='missing';
            c.note('The missing house','The caretaker’s family needs a deed from the 1920s. Check the stone yard or the model in the Zamalek gallery for the old street name. Then try the Ministry archive.');
            return say('Caretaker','“The developer marked us down as vacant.” She points to four school satchels hung on the wall. “Our deed’s at the Ministry. They want the street name my grandfather used. We called it home.”\n\nShe remembers a carver in the stone yard. There’s a model of the lane at the Zamalek gallery too.');
        }
        if(f.ch2_tomb==='missing')return say('Caretaker',f.ch2_street?'“Lime Kiln Lane. Ask for the 1926 volume in the Ministry archive.”':'“Ask at the stone yard or the gallery. Someone remembers the old name.”');
        if(f.ch2_tomb==='copy'){
            f.ch2_tomb='home';
            c.note('The missing house','The deed was accepted. The caretakers offered a bed and marked a path to the shrine by the mausoleum.');
            return say('Caretaker','She pins the stamped copy over the word VACANT. One of the children draws you a map on the back of an exercise sheet.\n\n“If you ever need to disappear, knock at the shrine. My sister has a key.”');
        }
        say('Caretaker','The word VACANT has peeled off. Under it, four heights marked in pencil and a fifth line much lower down for the cat.');
    }
    function lane(source){
        f.ch2_street=source;
        c.note('The missing house','Lime Kiln Lane, 1926. Take the address to the Ministry archive in Zamalek. Ask Nabil near the station for an introduction if needed.');
        say(source==='stone'?'Stone carver':'Gallery guide',source==='stone'?'He runs a thumb along the reverse of a stone waiting to be cut. “See that? Lime Kiln Lane. The family moved in when they roofed the kiln, 1926.”':'The model lifts off its plinth. A child has written an address underneath in violet pencil. Lime Kiln Lane, opposite the kiln, 1926.');
    }
    function deed(){
        const pass=giza&&r.c1_exit==='legal'&&r.c1_last==='file'&&!f.ch2_archive_used;
        if(!pass&&!f.ch2_intro)return say('Archive clerk','“A private deed needs a letter from the family solicitor. Try Nabil’s office by the station.”');
        ask('Archive clerk','In the 1926 volume two properties share a gate. A line of school satchels hangs in one photograph. The other shows a locked kiln.',[
            [pass?'Use the case number once. Copy the home entry.':'Show Nabil’s letter. Copy the home entry.',()=>{
                if(pass)f.ch2_archive_used=true;
                f.ch2_tomb='copy';
                c.note('The missing house','Return the stamped copy to the caretaker at the mausoleum.');
                say('Archive clerk','He presses the seal through the photograph and the deed at once. “Take it back to the family. The address is the same on both.”');
            }],later
        ]);
    }
    function crypt(){
        const lamp=f.ch2_tile||c.bag['Painted tile: a lamp in a doorway'];
        ask('Shrine keeper','The keeper takes you down a narrow stair. The family’s sealed cupboard has a lamp on either side of the catch. '+(lamp?'You know the doorway mark. The left lamp faces into it.':'The lamp on the left is worn smooth at the wick.'),[
            ['Turn the left lamp inward.',()=>{
                f.ch2_letter=true;
                c.bag['Petamun’s letter · copy']=1;
                const quote='“I told your mother I could mend the torn edge. She said to leave it. It fitted her thumb, and she could open the book in the dark.”';
                c.note('A letter in the cupboard',quote+' A medieval copy signed Petamun. The original fragment stayed in the shrine.');
                say('Shrine keeper','There’s a bronze wick trimmer in the recess and a medieval copy of an older letter. She lets you copy what survives above the signature, Petamun.\n\n'+quote);
            }],
            ['Try the other lamp.',()=>say('Shrine keeper','The lamp comes off in your hand. “That one’s for lighting the stairs.” She puts it back. “Look for a thumbprint.”')],later
        ]);
    }
    function tile(){
        f.ch2_tile=true;c.bag['Courtyard rubbing']=1;
        say('The hidden courtyard',(c.bag['Painted tile: a lamp in a doorway']?'The lamp in your pocket fits against the same outline on the wall. ':'A lamp in a doorway, like the one on the tray. ')+'You rub the mark onto the paper from a sugar cube. Its wick points inwards. Across the yard, the old woman locks a cupboard with a quarter turn of her thumb.');
    }

    function hunt(){
        if(!f.ch2_hunt){
            f.ch2_hunt='cover';
            c.note('The Azbakeya hunt','Find Wassef’s stolen grammar. Start among the book stalls in Coptic Cairo. The cloth under the spine came from an old choir robe.');
            return say('Mr. Wassef','“I bought my Greek grammar back yesterday. Just the covers, it turns out.” The spine was mended with a piece of choir robe. Inside, someone has pasted an advertisement for a dentist.\n\n“Try the book stalls in Coptic Cairo. Whatever he paid for the pages, I’ll double it.”');
        }
        if(f.ch2_hunt==='found'){
            f.ch2_grammar=true;
            c.note('The Azbakeya hunt','The book is whole again. Wassef copied out a lesson for me.');
            return say('Mr. Wassef','You slip the pages between the boards. A tiny ink thumbprint on the inside cover meets its other half.\n\n“Mine. Aged nine.” He finds the entry beside the print and writes you a lesson in Greek plurals. On the back, his price for the next lesson, crossed out.');
        }
        say('Mr. Wassef',f.ch2_hunt==='cover'?'“Try the book stalls in Coptic Cairo.”':'“The split pages went to a book cart outside the synagogue. Ask the librarian.”');
    }
    function bookseller(){
        f.ch2_hunt='pages';
        say('Bookseller',(f.ch2_boy==='books'?'A paper arrow from Ibrahim points under a fruit crate. ':'Under a fruit crate, a scrap of choir silk. ')+'The seller rubs the fabric. “I know the bundle. The book cart by the synagogue took it. The librarian there bought the lot.”');
    }
    function grammar(){
        ask('Librarian','Three piles of unbound pages. One has brass staple marks, one a blue thread and a trace of silk, and one bears the dentist’s name in gold.',[
            ['Try the advertisement.',()=>say('Librarian','A price list for gold teeth. “Have another look. Someone’s picked the sewing out of the one you want.”')],
            ['Follow the sewing.',()=>{
                f.ch2_hunt='found';
                say('Librarian','The ripped silk meets the edge of the binding exactly. She unties the pages. “Take these back to Wassef. Tell him to keep the book indoors this time.”');
            }],later
        ]);
    }
    function lesson(){
        f.ch2_lesson=true;
        f.ch2_greek=Math.max(f.ch2_greek||0,1);
        say('Mr. Wassef','He writes one house, then two, then an entire street, moving the stress as he goes. By the time the kettle boils you can read all three aloud.');
    }
    function lab(){
        const tray=f.ch2_visit==='marwa'&&r.seat_copy==='hana'?'Hana shows you tray seventeen. “Look at that groove. I spent an hour looking for a coin. It was a jacket button.”\n\n':'';
        const q=[
            ['An old glass bead on modern nylon. Which date can you defend?','The date of the restringing.','The day the glass was made.','Thread goes through a bead more than once.'],
            [(f.ch2_garden==='memory'?'You remember Miriam’s upside-down label. ':'')+'A painted label reads 61. The hole for its string is at the bottom.','Turn it over. Read 19.','Enter 61.','The label hung from a string. Think which way it hung.'],
            [(r.c1d_sec_medal?'Hana rolls your 1869 canal medal along the workbench. “Here’s a question.” ':'')+'A coin struck in 1922 is sealed into a repaired floor. When did they mend it?','In 1922 or later.','Exactly 1922.','Check the oldest coin you’ve got on you. Did you put it there the day they struck it?']
        ];
        const n=f.ch2_lab||0;
        if(n===3)return say('Hana Mostafa','The bead has a new card. Date of restringing known. Date of manufacture uncertain. Your initials are right under hers.');
        const [question,good,bad,hint]=q[n];
        const correct=[good,()=>{
            f.ch2_lab=n+1;
            if(n<2)return lab();
            f.ch2_appraisal=true;
            c.rel('hana',5);
            c.note('Hana’s lab','Three labels checked. Hana showed me how to tell a new mount from an old object.');
            say('Hana Mostafa','Hana initials the last label. “If they offer you anything on old paper, check the glue. And if it’s on new paper, still check the glue.”');
        }];
        const wrong=[bad,()=>say('Hana Mostafa',hint,lab)];
        ask('Hana Mostafa',(n===0?tray:'')+question,[...(n===1?[correct,wrong]:[wrong,correct]),later]);
    }
    function lookout(){
        ask('Minaret keeper','One flight is closed for repair. The stone steps on the other side have worn into low bowls. A knotted rope hangs against the inner wall.',[
            ['Take the inside steps.',()=>{
                f.ch2_view=true;
                c.note('From Bab Zuweila','North beyond the tracks, the Fahmy wedding hall in Shubra. East, the caretaker’s home by the mausoleum. West, the landing offers work. Wassef keeps a stall by the station. Mint speech bubbles on the map mark people working outside.');
                const memory=r.c1d_light?(r.c1d_light_slide?'You remember the caretaker’s slide. Match one old roof to a new one, then find your bearings. ':'You shade the lens the way you did at the lighthouse. '):'';
                say('From Bab Zuweila',memory+'Over the washing lines you spot the Fahmys hanging garlands in Shubra. The ferry crew on the Nile landing are taking on hands. A row of school bags hangs outside a house someone has marked VACANT. You mark the places in your notes.');
            }],
            ['Test the outside flight.',()=>say('Minaret keeper','A step rocks under your heel. The keeper puts out an arm. “Give the mortar another day. The other side’s safe.”')],later
        ]);
    }

    function forgery(){
        const clue=f.ch2_appraisal?'You remember Hana’s trick. A bead of fresh glue shines just under the museum stamp.':'The stamp on the backing is old. A clear bead along its edge is still soft.';
        ask('Art gallery','A couple have paid for an ancient papyrus. The guide offers to send it to their hotel. They ask you to look first. '+clue,[
            ['Ask to see the underside.',()=>{
                if(!f.ch2_appraisal&&!f.ch2_restore)return say('Gallery guide','“I can’t take it off the mount.” He’s right. You’ll need someone at the restoration yard or Hana at the lab to show you how to check it in place.');
                f.ch2_forgery='slip';
                c.note('A genuine antique','The couple bought a banana leaf on an old mount. Take the payment slip to the exchange in Downtown.');
                say('Art gallery','You hold it up to the window. The stamp is on the mount alone. The leaf on top has a single thick rib. Banana.\n\nThe couple hand you their payment slip. “He said if we paid in advance he’d send the other three to our grandchildren.”');
            }],
            ['Ask the guide where he trained.',()=>say('Gallery guide','“I used to cut mounts in the restoration yard.” When he looks down at his hands, you do too. A little clear glue on his thumb.')],later
        ]);
    }
    function restore(){
        f.ch2_restore=true;c.pass(15);
        say('Restorer','You spend a quarter of an hour holding an old wooden frame to the window. While he works, the restorer shows you how to read the grain of the leaf inside without breaking the seal. “The gallery in Zamalek could use a trick like that.”');
    }
    function exchange(){
        f.ch2_forgery='stopped';
        c.note('A genuine antique','The exchange stopped the second payment. Four more addresses on the same account, all in Giza.');
        say('Teller','“I can stop the second payment. I can’t unpay the first.” She phones the couple herself. There are four shops on that account, every one of them in Giza.');
    }
    function shift(place){
        const press=place==='printers',photo=place==='gardens';
        const extraPrint=photo&&r.c1d_wedding&&!f.ch2_second_print;
        const rate=press?300:photo?(extraPrint?300:200):400,minutes=press?30:photo?20:45;
        const complete=()=>{
            c.pass(minutes);
            const due=f.ch2_advance_due;
            if(due)f.ch2_advance_due=false;
            c.earn(rate-(due?100:0));
            if(extraPrint){
                f.ch2_second_print=r.c1d_wedding;
                const idea=r.c1d_wedding==='family'?'As you did in Port Said, you offer a private print. “Two, please. One for each grandmother.”':'Remembering Magdy’s window, you ask about the display. “One for your wall if we can have one for ours.”';
                return say('Photographer',idea+' The second print earns another hundred.\n\n'+rate+' EGP earned.'+(due?' You send Ibrahim his 100 EGP advance.':''));
            }
            say(press?'Printer':photo?'Photographer':'Boatman',(press?'You stack the sheets while they dry. The last job through the press is a tiny card asking whoever borrowed the trolley to bring it back.':photo?'You catch the family reflected in the fountain. Their grandmother wants the print where nobody is looking at the camera.':'Three crates of lemons come aboard. On the trip back the boat rides higher, and your hands smell of peel.')+'\n\n'+rate+' EGP earned.'+(due?' You send Ibrahim his 100 EGP advance.':''));
        };
        return [(press?'Run the press':photo?(extraPrint?'Make two portrait prints':'Take portraits'):'Load the ferry')+' · '+rate+' EGP, '+minutes+' min',complete];
    }
    function dispatch(){
        const report=({
            passengers:'“Seat seventeen travelled under a booking. No passenger got a stub for it.”',
            drivers:'“The second signature belongs to the relief driver. He signed when he took the wheel.”',
            freight:'“That parcel was weighed with the luggage. But whoever sent it bought a seat as well.”',
            stubs:'“There’s an unused stub stapled to the dispatch sheet. The driver kept it.”'
        })[r.road_lead]||'“I can confirm the booking. I can’t tell you who got on.”';
        f.ch2_dispatch=true;
        say('Night dispatcher',(r.road_call==='direct'?'Your phone lights up. A number you know. ':'The clerk slides a Western Survey envelope under the glass. ')+report+'\n\nAt the bottom of the sheet, a different hand has written “Ask who paid.”');
    }
    function extra(id){
        const a=[],add=(label,fn)=>a.push([label,fn]);
        const before=!f.ch2_seat;
        if(id==='roof'){
            if(before&&reminders().length)add('Check your messages.',()=>say('Messages',reminders().join('\n\n')));
            add(f.ch2_umm_hassan?'Ask how Hassan is.':'Ask about the radio.',hassan);
        }
        if(id==='cafe'){
            if(upstairs()==='marwa')add('Try Safiya’s key upstairs.',marwa);
            if(f.ch2_ibrahim&&f.ch2_ibrahim!=='police'&&!f.ch2_boy)add('Look for Ibrahim.',f.ch2_advance_due?()=>say('Tea seller','“He’s waiting for his advance. They’re hiring at the Nile landing. One trip will cover it.”'):boy);
            if(f.ch2_tray&&!f.ch2_tile)add('Follow the tea seller’s latch.',tile);
        }
        if(id==='hotel'&&upstairs()==='badr')add('Use Tarek’s lift code.',badr);
        if(id==='archive'){
            if(CairoPress.lead(c))add('Check the 1994 shipping index.',()=>CairoPress.index(c));
            if(before&&message&&!f.ch2_duty)add(r.c1_last==='signal'?'Ask for the duty message.':'Meet Amira in private.',duty);
            if(before&&message&&f.ch2_duty&&!f.ch2_booth)add('Ring twice for Riham.',booth);
            if(f.ch2_street&&f.ch2_tomb==='missing')add('Look up Lime Kiln Lane.',deed);
        }
        if(id==='nabil'){
            if(f.ch2_thread==='spool'&&f.ch2_ibrahim&&!f.ch2_refunds)add(f.ch2_complaint?'Check for the envelopes.':'Pass on Marwa’s message.',f.ch2_complaint?envelopes:complaint);
            if(giza&&r.c1_exit==='convoy'&&!f.ch2_crew)add('Show the minibus slip.',crew);
            if(f.ch2_ibrahim==='police'&&!f.ch2_boy)add('Ask for Ibrahim’s brother.',boy);
            if(f.ch2_tomb==='missing'&&!f.ch2_intro)add('Ask about the caretaker’s deed.',()=>{
                f.ch2_intro=true;
                say('Nabil Shawky','He calls the family for permission. “Show my letter at the Ministry archive. You’ll need the old street name too.”');
            });
            if(f.ch2_timecard&&!f.ch2_umm_hassan)add('File Hassan’s time card.',()=>release('nabil'));
        }
        if(id==='police'&&f.ch2_nephew&&!f.ch2_umm_hassan){
            if(f.ch2_radwan)add('Ask Radwan to check the press log.',()=>release('radwan'));
            add('Pay for Hassan’s release · 500 EGP',()=>settle(500,()=>release('cash')));
        }
        if(id==='club'&&f.ch2_radwan&&!f.ch2_omar)add('Sit down with Omar.',omar);
        if(id==='printers'&&f.ch2_nephew&&!f.ch2_timecard&&!f.ch2_umm_hassan)add('Ask for Hassan’s time card.',()=>{
            f.ch2_timecard=true;
            say('Printer','He pulls the card from the rack. Every machine stop is punched into it. “Take it to Nabil. I’ll sign the back.”');
        });
        if(id==='train'&&!f.ch2_dispatch&&['desk','direct'].includes(r.road_call))add(r.road_call==='desk'?'Ask for Western Survey.':'Answer the dispatcher.',dispatch);
        if(id==='garage'&&f.ch2_engine_started&&!f.ch2_engine)add('Fix Nefertiti’s starter.',engine);
        if(id==='samira'&&f.ch2_plans&&!f.ch2_band)add('Speak to the drummer.',band);
        if(id==='tailor'&&f.ch2_plans&&!f.ch2_dress)add('Collect the wedding dress.',dress);
        if(id==='gallery'&&!f.ch2_forgery)add('Check the couple’s papyrus.',forgery);
        if(id==='workshop'&&!f.ch2_restore)add('Help with a frame · 15 min',restore);
        if(id==='bank'&&f.ch2_forgery==='slip')add('Trace the payment slip.',exchange);
        if(id==='gallery'||id==='masons'){
            if(f.ch2_tomb==='missing'&&!f.ch2_street)a.unshift(['Find the old street name.',()=>lane(id==='gallery'?'model':'stone')]);
        }
        if(id==='shrine'&&f.ch2_tomb==='home'&&!f.ch2_letter)add('Follow the child’s map.',crypt);
        if(id==='stalls'&&f.ch2_hunt==='cover')add('Trace the choir silk.',bookseller);
        if(id==='synagogue'&&f.ch2_hunt==='pages')add('Ask about the book cart.',grammar);
        if(id==='books'){
            if(!f.ch2_grammar)add(f.ch2_hunt==='found'?'Return the grammar.':'Ask about the empty covers.',hunt);
            else if(!f.ch2_lesson)add('Try Wassef’s free Greek lesson.',lesson);
        }
        if(id==='lab'&&f.ch2_reader)add('Help date three finds.',lab);
        if(id==='gate'&&!f.ch2_view)add('Climb the minaret.',lookout);
        if(['dock','printers','gardens'].includes(id))a.push(shift(id));
        CairoAfter.offer(c,id,add);
        return a;
    }
    function interact(id){
        if(id==='tomb'){home();return true;}
        if(id==='wedding'){
            if(f.ch2_ibrahim)wedding();
            else say('Samah Fahmy','“The hall is ours from Friday. If you’re still in town, come by. I’ll find you a job.”');
            return true;
        }
        const places={
            archive:['Archive clerk','“Street, year and authority to inspect. In any order.”'],
            hotel:['Porter','A uniformed porter coasts across the marble on a luggage trolley. He steps off just before the manager looks up.'],
            gallery:['Gallery guide','“See that model by the window? Every street in the cemetery before they changed the names.”'],
            garage:['Mechanic',f.ch2_engine?'“Your friend was here at six. Started the car three times for me, just to show me it worked.”':'An old starter motor turns slowly on the bench. “They all sound alike when they’re new.”'],
            samira:['Madame Samira','One of the players drums on the table between turns. “You want musicians, you’ve come to the right café. You want peace, try the train station.”'],
            tailor:['Tailor',f.ch2_dress?'The hook where the wedding dress hung now holds a single white glove.':'The tailor shakes out a paper pattern. A handwritten sign above him says all alterations cost extra.'],
            books:['Mr. Wassef',f.ch2_grammar?'“The grammar sleeps indoors from now on.”':'A man in thick spectacles holds an empty book cover up to the light.'],
            nabil:['Nabil Shawky','“If you brought me a problem, have a seat. If you brought me a receipt, have two.”'],
            printers:['Printer','“Mind your sleeves. These rollers don’t care how much your shirt cost.”'],
            shrine:['Shrine keeper',f.ch2_letter?'The wick trimmer is back behind brass doors. The keeper hands you a stub of candle for the steps.':'“My sister lives down by the mausoleum. Always losing the key. Always knows where to find me.”'],
            masons:['Stone carver','“Read the backs before we cut them. The old street names turn up under the plaster.”'],
            dock:['Boatman','“I need hands for a crossing. The last fellow got off with the lemons.”'],
            club:[f.ch2_radwan?'Omar Radwan':'River club',f.ch2_omar?'An empty cup sits beside a line of sugar packets.':'A young man at the rail keeps checking his phone. Each time he sees the number he turns it facedown.'],
            gardens:['Photographer','“I need someone to work the second camera. Family portraits. Paid on the spot.”'],
            lab:['Conservation desk',f.ch2_reader?'Hana has laid out three objects and three blank cards.':'An assistant sets out a tray of practice pieces. “Hana’s still on a job for Father Bishoy. Come back after the library.”'],
            gate:['Minaret keeper',f.ch2_view?'“I’ve seen every kite that’s ever flown over this street. Some of them I still have.”':'The keeper tests the knots in a new handrail.'],
            stalls:['Bookseller','“The best paper in Cairo? I get it from a man who thinks he’s selling onions.”'],
            synagogue:['Librarian','A ledger on the desk lists books brought in from the street carts. Three leaves of loose paper mark one entry.'],
            cafe:['Tea seller','She shakes a box of sugar cubes. There’s a second, smaller box she keeps under the counter.'],
            police:['Desk officer','The clerk turns a fresh sheet in the typewriter.'],
            train:['Station clerk','“Lost luggage on the left. Any letters go through me.”'],
            workshop:['Restorer','A man paints the number of each fallen tile on its back. “Put them back in order and even the cracks make a picture.”'],
            hospital:['Dr. Sherif',f.ch2_chase?'He picks grit out of your sleeve. “Motorcycle?” You hold up two fingers. “Two, actually.”':'He turns over an egg timer beside the waiting list. “If I forget to eat, my wife has instructions to come and fetch me.”'],
            bank:['Teller','You ask for your balance. The teller writes “'+c.money+' EGP” in tiny letters and folds the slip so nobody behind you can read it.'],
            church:['Organist','“A bookseller bought the old choir robes by the kilo. Green silk. He said he could mend a hundred spines.”']
        };
        if(!places[id])return false;
        const a=extra(id);
        const [who,what]=places[id];
        if(a.length)ask(who,what,[...a,leave]);else say(who,what);
        return true;
    }
    return {interact,extra,reminders,dinner};
}
return {
    interact:(id,c)=>encounters(c).interact(id),
    extra:(id,c)=>encounters(c).extra(id),
    reminders:c=>encounters(c).reminders(),
    dinner:(c,next)=>encounters(c).dinner(next)
};
})();
