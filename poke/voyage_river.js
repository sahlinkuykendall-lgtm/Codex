// Luxor to Sinai. Choices remembered by the people who were there.
// Claims attach to the living roster at the bronze table, once. All later
// scenes, including the route through Aswan, use that same name.
(()=>{
    const names={amira:'Amira',youssef:'Youssef',lena:'Lena',nour:'Nour',miriam:'Miriam',ibrahim:'Ibrahim',karim:'Karim',radwan:'Radwan'};
    const remember={
        amira:'“It’s Sayed, with an e. You’d be amazed how many papers I’ve had to correct.”',
        youssef:'“Samah can’t sleep until she hears the car. Even when she’s angry with me.”',
        miriam:'“When my father rings, please don’t call me Doctor. He’ll think it’s a hospital.”',
        ibrahim:'“My bag’s got a hole in it. Don’t put the coins in there.”',
        lena:'“Tell them I gave the order. The man on the radio has two months left on his contract.”',
        nour:'“My grandmother gets the recording first. She gets to take things out.”'
    };
    const freeJoe=f=>!['jailed','left','arrested','estranged'].includes(f.youssef_state);
    const reader=f=>!f.amira_left;
    function honest(f){
        const proof=f.ch2_radwan_proof||f.ch4_proof||f.ch8_medical_file;
        const count=[f.ch2_radwan_truth,proof,['paid','exposed'].includes(f.ch2_omar),f.ch4_radwan==='spare'].filter(Boolean).length;
        return f.radwan_path!=='corrupt'&&f.ch4_radwan!=='expose'&&count>=2;
    }
    const inventory=f=>'Alexandria, '+(f.ch3_scrolls==='sold'||f.ch3_scrolls==='sell'?'39, one sold':'40')+
        '. Tanis, '+(f.ch4_mahrous?'40, last crate below':'70')+
        '. Hawara, 110. Hermopolis, 90. Qurna, 120.\nAddresses and witness details removed.';
    const add=Voyage.add;
    const story=(id,title,...steps)=>({id,title,steps});
    const task=(at,goal,text,more={})=>({at,goal,text,...more});
    const object=(at,goal,text,more={})=>task(at,goal,text,{spot:'exhibit',...more});
    const choice=(label,mutate,after,when,game)=>[label,mutate,after,when,game];
    const gain=(item,amount=0)=>c=>{if(item)c.give(item);c.money+=amount;};
    const watch=(c,h)=>c.pass((1440+60*h-Math.floor(c.time)%1440)%1440);
    const sideNames={ministry:'the Ministry',gebali:'the Gebali',vasse:'the Foundation',alone:'nobody'};
    const qurnaAccess=c=>c.f.bc1_side==='vasse'?'Vasse’s contractors have put everyone on the street. They let you pass between two lorries.':
        c.f.ch9_sabah?'Sabah opens the back door. Two streets and a front room later you are on the other side of the checkpoint.':
        c.f.bc1_side==='ministry'?'The Ministry permit gets you through. Someone has written your name on the wall beside the guard.':
        c.f.bc1_side==='gebali'&&c.rep('gebali')>-50?'Sabah hands you a key on a string. “Shut it after you. There are goats.”':
        'The workmen have cut a set of survey stairs below the trench. A painter’s ladder reaches the last few feet.';
    const ibrahimHere=c=>c.f.ch2_ibrahim!=='police'||!!c.f.ch2_boy||!!c.f.ch3_cousin;
    function newSide(c,id){
        const f=c.f,old=f.bc1_side;
        f.bc1_original=old;f.bc1_switched=id!==old;f.bc1_side=id;
        if(f.bc1_switched){
            if(old!=='alone')c.rep(old,-40);
            if(id!=='alone')c.rep(id,20);
            if(old==='vasse'){c.rel('lena',8);c.rel('amira',20);}
        }
        if(id==='vasse'){f.amira_left=true;f.rom_amira=false;c.rel('amira',-30);c.rep('gebali',-30);}
        else if(old==='vasse')f.amira_left=false;
        if(!f.youssef_state)f.youssef_state='free';
        if(!ibrahimHere(c)){
            f.ibrahim_fate='prison';
            c.note('A call from Cairo','Ibrahim’s brother tells me the police still have him. There is a court date in three weeks. Nabil has his papers.');
        }else if(!f.ibrahim_fate)f.ibrahim_fate=c.f.ch2_boy==='school'?'school':c.f.ch2_boy==='books'?'apprentice':'crew';
        c.note('The signature',f.bc1_switched?(old==='alone'?'I took a side. ':'I left '+sideNames[old]+'. ')+(id==='alone'?'I answer to nobody.':'I answer to '+sideNames[id]+' now.'):'I kept the arrangement I made at Tanis.');
    }
    function theft(c){
        const f=c.f;
        f.house_5=true;f.ch9_band=true;
        if(c.bg==='inspector')f.ch10_tomb_known=true;
        c.give('Bronze band rubbing');c.give('Theban maps');
        c.note('House Five','120 rolls of geography. A bronze band with a fork in its upper edge. The map points to the island Isis left. Our rubbing fits even if the box goes missing.'+
            (c.bg==='inspector'?' I have seen this boat in a family tomb on the Saqqara inspection circuit. Naneferkaptah.':''));
    }
    function breakBand(c){
        const f=c.f;
        f.bc2_book_opened=true;f.book_pull=20;f.vasse_has_book=false;c.rep('keepers',-30);
        c.give('Book of Thoth');f.claimed=c.claim()||null;
        c.note('The first line','A beetle spoke under my hand. I knew its words before I heard my own.');
    }
    function staySealed(c,vasse){
        c.f.bc2_book_opened=false;c.f.vasse_has_book=vasse;c.f.claimed=null;
        c.give(vasse?'Sobek Queen freight tag':'Sealed cedar box');
    }
    const flight=c=>!c.f.ch9_raid;
    add(9,{
        title:'Luxor',subtitle:'The bronze band',
        districts:['East Bank','The cache','Qurna','Theban hills'],
        intro:['Hassan',c=>'A horse puts its warm nose in your hand. Its driver has been waiting at Luxor station since first light. “The fair price is fifty. On holiday it’s a hundred. Are you on holiday?”\n\n'+
            (c.f.ch8_miriam==='stay'?'The packet from Miriam holds a boat key and a hand-drawn horse.': 'Miriam leans out of the carriage. “Hassan, this is work. Give me my change.”')+' The Hathor is moored on the corniche.'],
        places:[
            ['calesh','Calèche yard','station','Hassan','Stable ledger','There are two columns for takings. The right one is labelled CARROTS.','“My mare comes back before I do. Very good with directions.”'],
            ['hathor','Dahabiya Hathor','boat','Captain Ramzi','Saloon clock','The pendulum has a little brass clamp to keep it still in the lock.','“A boat on dry land is a very expensive cupboard.”'],
            ['karnak','Karnak stores','temple','Light technician','Cue sheet','The dark between the second and third cues lasts long enough to cross the court.','“If I tell people there’s a switch they all want to try it.”'],
            ['cruise','Corniche berth','port','Cruise manager','Boarding tags','Only the green tags carry a date. Every new passenger gets one.','“One passenger keeps coming aboard twice.”'],
            ['memnon','Colossi of Memnon','ruin','Juice seller','Fissure sketch','Visitors once came at sunrise hoping to hear the northern statue sing.','“The quietest hour in Luxor. Until everyone starts saying how quiet it is.”'],
            ['cache','Deir el-Bahari','archive','Collections officer','Cache ledger','A rubbing of the cache door fits beneath the photograph like a missing shadow.','“If the label is longer than the shelf we get a bigger shelf.”'],
            ['balloon','Balloon meadow','camp','Mustafa','Basket floor','A little square has been cut to fit the lens of a camera.','“The wind gets the last word. It’s never in a hurry.”'],
            ['carter','Carter House','house','Caretaker','Driver’s log','The driver drew the profile of a cliff in place of the mileage.','“We have a complete record of the fuel bill. The destinations are another matter.”'],
            ['sabah','Sabah’s courtyard','house','Sabah el-Gebali','Guest register','Every entry on the last page has been made in a different hand. The last is a thumbprint.','“Mother made this place big enough for every argument in Qurna.”'],
            ['village','Deir el-Medina','ruin','Site guard','Ration jar','The tomb builders went on strike under Ramesses III. Their rations were late. A scribe put their complaints on record.','“Lunch first. That’s the lesson of this place.”'],
            ['stone','Alabaster shop','workshop','Lathe operator','Offcuts','With a lamp inside it a plain white stone becomes a map of floodwater.','“Keep the offcuts. My sister makes buttons.”'],
            ['office','Night survey','tower','Surveyor','Contact prints','The last print is reversed. The walking sticks lean towards the wrong hands.','“If a light goes out up there, take a second one.”'],
            ['lamp','Lamp exchange','camp','Shift clerk','Shift list','Names in pencil on a carbon sheet. At the bottom, two empty boxes and a greasy thumbprint.','“One lamp per head. Unless you’re the kettle.”'],
            ['shaft','Survey stairs','cave','Gate tender','Wall prop','One timber holds two walls apart. The boards on one side have been worn smooth by hand.','“Pull the rope twice before you put weight on it.”'],
            ['door','Western vestibule','tomb','The inner door','Band impressions','The impression of the lock survives in clay pressed against the stone.','Dust falls from the lintel and collects in the recesses of a bronze grille.',c=>!!c.f.ch9_capstan,'An iron gate bars the door. The chain runs up through the survey stairs.'],
            ['wadi','Side wadi','shrine','Old Qurnawi','Hillside plan','Someone has inked an outline round a whole village in the margin. A street ends in the sky.','“You can move a family. The shortcuts take longer.”']
        ],
        main:[
            task('hathor','Find Captain Ramzi aboard the Hathor.',c=>'A row of wet socks marks the best berths. Ramzi makes room between two pairs. “Twenty years I’ve been sailing for the Hales. Doctor Miriam’s instruction was to take you wherever the book says.”\n\n'+(c.f.miriam_state==='keeper'?'He unfolds a telegram. She sent the name of a tomb.':'Miriam flicks a sock at him. “I said as far as Aswan.”')+' He traces a path to Deir el-Bahari.',{
                verb:'Take the cabin key.',do:c=>c.give('Hathor cabin key'),after:'Your bunk has a little desk. Tucked under the blotter is a copy of the 1881 cache inventory.'}),
            object('cache','Compare the 1881 inventory at Deir el-Bahari.',c=>'The Abd el-Rassul family knew the royal cache before its contents were removed in 1881. Your copy has a second layer in a more recent hand. A different family, a different tomb. The Gebali, in the 1890s.\n\n'+
                (c.f.ch2_package==='opened'?'Karim’s invoice carries the same lot number.':'A twin of the mark from Hermopolis shows through.'),
                {game:['trace','Two inventories','Compare the carbon with the register.'],after:'Someone has cut a small square from the margin. Beneath it, a compact with the Keepers. “Take the gold. Never open the inner door.”'}),
            task('sabah','Ask Sabah who holds the old pact.',c=>(c.f.bc1_side==='vasse'?'A contractor searches the yard. Sabah speaks through the slats in the gate.':'Sabah pours three cups. One stays empty, for her brother Mahmoud.')+
                ' “My brother’s grandson thinks a promise has an expiry date. Karim has a buyer. My brother has a cane and the word of our father. Which would you put over this house?”'+
                (c.f.ch2_invoice?' You show her Karim’s invoice. She folds it into a little knife.':''),{
                options:[
                    choice('“I’ll stand by Mahmoud.”',c=>{c.f.ch9_heir_chosen=true;c.f.ch9_gebali_heir='mahmoud';c.rep('gebali',15);},'“Then find a way to keep Karim breathing while we do this. His mother still rings me every night.”'),
                    choice('“Let Karim negotiate.”',c=>{c.f.ch9_heir_chosen=true;c.f.ch9_gebali_heir='karim';c.rep('gebali',-12);c.rep('vasse',12);},'The phone rings twice. “Get my brother on the train.” Mahmoud leaves for Cairo with a single suitcase. Karim’s trucks turn up before the tea goes cold.')
                ]}),
            task('office','Listen to the dispatch at Night Survey.',c=>'Lena’s voice comes through the desk radio. A second voice cuts in, faint and out of breath. Vasse. “My doctors have given me weeks. If the box is there I want it shipped sealed. Nobody opens it. Not even our people.”\n\n'+
                (c.f.ch8_medical_file?'The diagnosis in Minya was real. ':'')+(c.f.bc1_side==='alone'?'You went alone at Tanis.':'At Tanis you gave your word to '+sideNames[c.f.bc1_side]+'.')+' The channel is still open. This is your last chance to change that arrangement.',{
                options:c=>[c.f.bc1_side,...Object.keys(sideNames).filter(k=>k!==c.f.bc1_side)].map(k=>
                    choice(k===c.f.bc1_side?'Keep the Tanis agreement.':k==='alone'?'Withdraw. Go alone.':'Call '+sideNames[k]+' instead.',v=>newSide(v,k),
                        v=>k==='vasse'?'“You’ll have a place on the manifest.” Amira leaves you her field notebook. She takes her name off the project and walks out.':
                        (v.f.bc1_switched?'Your old channel goes dead. ':'')+'The surveyor slips you the night roster. “Finish your calls before you sign in at the lamps.”'))}),
            task('lamp','Meet the night shift on the hillside.',c=>(c.f.ch4_pension?'Mahrous phones from the pension office. “Tell your clerk to turn over every helmet and read what’s scratched underneath.”':c.f.ch8_wael?'Wael phones. “They go in after the last prayer.”':c.f.ch2_ibrahim==='recruited'?'Ibrahim texts a picture of a lorry. “Recognise the plates?”':'The work lights go dark up the hill, one after another. The last bulb lights the cab of a climbing truck.')+
                '\n\nThe shift clerk has an electric kettle on top of a helmet. “Twelve helmets. How many men?” The bottom of her list is wrapped round a broken lamp. The clerk glances towards the village. “When I file this, the day crew packs up.”',{
                verb:'Put the torn names back together.',game:['trace','Signing out','Compare the roll with the shift carbon.'],do:c=>{watch(c,20);c.f.ch9_raid=true;},
                after:c=>qurnaAccess(c)+(ibrahimHere(c)?' A red cap ducks under the rope by the lamps.':' The last man points down the survey stairs.')}),
            task('lamp','Catch Ibrahim before the gap.','Ibrahim puts his cap in his bag. The lamp ten feet in front of him shatters. He ducks, breathless. “There’s a bolt on the inside. That’s how we used to get in.”',{
                when:ibrahimHere,who:'Ibrahim',
                options:[
                    choice('“Take this list to the clerk. Stay up top.”',c=>{c.f.ch9_roll=true;c.f.ch9_ibrahim_job=false;c.rel('ibrahim',5);},'You hear him calling names as he runs. At the bottom of the roll he adds “One kettle.”'),
                    choice('“Only as far as the bolt. Then straight back.”',c=>{c.f.ch9_ibrahim_job=true;},'He crawls under the boarding. The lamps are trained on the opening. A breach now would put him directly in the line of fire.')
                ]}),
            task('shaft','Open the gate from the survey stairs.',c=>c.f.ch9_ibrahim_job?'The bolt slides halfway back and sticks. A small hand comes through the gap for help. A red dot travels across the wall.':
                'Each turn of the capstan lifts the gate a handspan. You can lock it in place to look around. A single lamp behind the boards stays lit as the generator cuts out.',{
                options:[
                    choice('Cover his hand. Work in silence.',c=>{c.f.ch9_approach='gap';c.rel('ibrahim',6);},'Ibrahim comes out backwards. You pull him behind the stone and send him up the hill.',c=>c.f.ch9_ibrahim_job,['stealth','The short gap','Move between the searchlights.']),
                    choice('Blow the gate with Ibrahim inside.',c=>{c.f.ch9_approach='breach';c.f.ibrahim_fate='dead';},'The gunfire stops. Nobody answers you. Upstairs the clerk is still calling his name. She puts his bag in your hands and waits with you until the rescue team comes back empty.',c=>c.f.ch9_ibrahim_job),
                    choice('Use the dry passage and post a lookout.',c=>{c.f.ch9_approach='dry';},'You follow the narrow hand you think is Martha’s. A workman holds the second latch while you turn the first.',c=>!c.f.ch9_ibrahim_job&&c.f.ch8_reading==='named',['stealth','Under the lamp rack','Stay on the dry side of the stones.']),
                    choice('Climb the winding stair.',c=>{c.f.ch9_approach='stair';},'The stitch holes on your card pick out a stair above the patrol. Their lights pass underneath you.',c=>!c.f.ch9_ibrahim_job&&c.f.ch8_reading==='trade',['climb','The winding stair','Take the high way over the men.']),
                    choice('Descend through the air shaft.',c=>{c.f.ch9_approach='shaft';},'Your photograph shows a chimney the guard cannot see from the gate.',c=>!c.f.ch9_ibrahim_job&&c.f.ch9_air,['climb','The chimney','Reach the service ladder.']),
                    choice('Wait for the change of watch.',c=>{c.f.ch9_approach='stairs';c.pass(35);},'You take the work stairs by the glow of a battery light.',c=>!c.f.ch9_ibrahim_job,['stealth','Work light','Cross during the change of shift.'])
                ]}),
            object('shaft','Set the capstan. Watch the crossing below.',c=>c.f.ch9_gebali_heir==='mahmoud'?'Between the volleys a man in white trainers breaks for the wrong door. Karim. He cannot see who’s behind it. You have his attention.':'Karim steps over a fallen board and sends his men up the slope with the Foundation. There’s a rope caught in the winch.',{
                options:[
                    choice('Wave him across. Hold the lamp high.',c=>{c.f.ch9_capstan=true;c.f.karim_dead=false;c.rel('karim',10);},'Sabah pulls him inside. The light catches the edges of a school slate behind the boards.',c=>c.f.ch9_gebali_heir==='mahmoud'),
                    choice('Leave Karim in the crossfire.',c=>{c.f.ch9_capstan=true;c.f.karim_dead=true;},'He reaches the wrong doorway. One white trainer comes off as he falls. Sabah sends two men out to carry him in.',c=>c.f.ch9_gebali_heir==='mahmoud'),
                    choice('Free the rope. Set the brake.',c=>{c.f.ch9_capstan=true;},'A ratchet catches. The gate will hold now. Light from the lamp behind the boards falls across your hand.',c=>c.f.ch9_gebali_heir==='karim')
                ]}),
            object('door','Fit the Tanis grid to the inner door.','The Word of Amun gives you the order. The last few signs have flaked off. A second inscription repeats them on the opposite jamb.',{
                game:['seal','The two jambs','Fit the repeated signs beneath the grid.'],verb:'Turn the sign rings.',do:theft,after:'The gate rises and the timber above it snaps. A hundred and twenty rolls of geography lie in long wooden trays. On the basalt table, a cedar box. You take the impression of its bronze band. The fifth sign is safe.'}),
            task('door','Examine the bronze band before it leaves the room.',c=>'You turn the cedar box over. “Who opens this pays the river’s price.”\n\n'+(c.f.miriam_state==='saved'?'Miriam holds up her scarred palm. “I thought I was reading a warning. I still hear it when I wake up.”':'A Keeper standing on the far side of the table says, “There is a family in that story.”')+
                (c.f.bc1_side==='vasse'?' A locksmith from the Foundation has the shipping case open. Vasse’s order still stands.':''),{
                who:'House Five',options:[
                    choice('Wrap it with both bands intact.',c=>staySealed(c,false),'You wrap the box in a cotton shirt. The buckle catches on a button. It takes three tries to get it into your bag.',c=>c.f.bc1_side!=='vasse'),
                    choice('Break the seal and read the first spell.',breakBand,'A beetle under your hand says, very clearly, “Move.” A hundred ibises on the bank answer in one voice. “One passage. One passenger.”',c=>c.f.bc1_side!=='vasse'),
                    choice('Read the destination on the freight tag.',c=>staySealed(c,true),'SOBEK QUEEN. PURSER’S SAFE. Lena watches until the seal goes under the lid. You take the loose half of the tag.',c=>c.f.bc1_side==='vasse')
                ]}),
            task('wadi','Get down the wadi to Ramzi’s launch.',c=>c.f.ibrahim_fate==='dead'?'The bag hangs from your shoulder. An adult on the rescue crew takes the other strap. “I’ll come to the family with you.”':
                'A searchlight passes over the launch below. The old man opens a wicket in the rock. “There used to be a bakery here. Mind the step.”',{
                game:['chase','The baker’s steps','Reach the mooring before the trucks.'],after:'Ramzi leaves his engine off until the current has taken you clear.'}),
            task('hathor','Read the margin with Ramzi before sailing.',c=>'“Before you go south, go where the Book came out of the river.” Ramzi gets out a pencil. “Quft. North first, then.”\n\n'+(c.f.bc2_book_opened?'The ibises walk along the shore, keeping pace. Every one of them knows your name.':'The river is black and flat enough to carry the stars.'),{
                verb:'Cast off for Quft.',do:c=>{c.f.ch9_complete=true;c.pass(110);}})
        ],
        sides:[
            story('table','The empty chair',
                task('sabah','Ask about the picture above the bread.', '“The frame’s empty. My sister left her album as security at the shop. She died. I want the pictures back, but that man had the nerve to ask for cash at the funeral.”',{when:c=>flight(c)&&c.f.bc1_side!=='vasse'}),
                task('stone','Settle the old account at the alabaster shop.','A red album lies under six lamps. “I asked people to chip in for the widow. Nobody listened past the first word.”',{when:flight,
                    options:[
                        choice('Work a shift for the debt.',c=>c.pass(70),'He turns the album round. Every page has tissue between the faces.',null,['scale','Matched lamps','Pair shades of equal weight.']),
                        choice('Pay the 350 EGP.',c=>{c.money-=350;},'He puts the money in a fund for the next funeral.',c=>c.money>=350)
                    ]}),
                task('sabah','Bring the album to Sabah.','Sabah’s sister is in a boat in half the pictures. In every single one she’s holding a plate of food. Sabah sets another place.',{
                    when:flight,verb:'Stay for supper.',do:c=>{c.f.ch9_sabah=true;c.rep('gebali',18);},after:'“Come through my door if the road gets bad.” She lets you keep the key until dawn.'})),
            story('flight','Balloon at first light',
                task('balloon','Help Mustafa lay out the balloon.','“We lift at dawn. A kilo over the basket limit and you’ll have to leave those shoes on the ground.”',{when:flight,verb:'Balance the basket at dawn.',game:['scale','Ballast','Match the loads at either end.'],do:c=>watch(c,5)}),
                object('balloon','Look down through the camera port.','A thread of smoke comes out of a hill with no chimney.',{
                    when:flight,game:['photo','Thin air','Frame the smoke against the chalk.'],do:c=>{c.f.ch9_air=true;c.give('Aerial print');},after:'Mustafa draws a circle round a black dot in the print. “There’s your way down.”'})),
            story('horse','The mare knows the way',
                task('calesh','Ask Hassan who owns the bay mare.','“I own her on paper. In practice she has a controlling interest.” He offers a share in exchange for training her for the spring race.',{
                    options:[
                        choice('Train her for Hassan.',c=>c.pass(60),'You get the loan of a saddle and a blue sash.'),
                        choice('Buy her outright. 60,000 EGP.',c=>{c.money-=60000;c.give('Bay mare');},'Hassan hangs the bridle on your shoulder. “Sundays she gets extra carrots.”',c=>c.money>=60000)
                    ]}),
                task('memnon','Race the West Bank course.','Three lengths of tape and a man with a flag. The mare lines up on her own.',{
                    game:['drive','Between the Colossi','Hold your line out of the bend.'],do:c=>{c.f.ch9_rider=true;c.money+=c.has('Bay mare')?3000:900;},
                    after:c=>'Hassan tries to take her photograph. She eats the ribbon. '+(c.has('Bay mare')?'3,000':'900')+' EGP in winnings.'})),
            story('strike','The first strike',
                task('village','Check the missing ration docket.','The guard’s teaching kit has a real fragment in the place of a copy. He found the copy at a stall near the cruise berth. “Tell me which one was switched.”'),
                object('cruise','Compare the cruise kit to the village rubbing.','An imitation sheet shows the same tear repeated down the spine.',{game:['trace','The ration list','Check the fibres against the copy.']}),
                task('village','Return the fragment to the study collection.','“They wanted bread. Some of my visitors still think they were asking to be paid in gold.”',{
                    options:[
                        choice('Report the swap with his name.',c=>c.rep('ministry',10),'“Spell it right this time.” He writes it on the inside of your wrist.'),
                        choice('Let him make the report.',c=>c.rep('keepers',5),'He phones as you leave. “I need a larger case. I want both on show.”')
                    ]})),
            story('lamps','Karnak by night',
                object('karnak','Read the lighting schedule.','Somebody has lengthened the blackout by eight seconds. The gate in the storeroom hangs open.',{do:c=>watch(c,21)}),
                task('karnak','Cross the court while the projection is dark.','“Look for a ladder with red feet. They keep moving it between cues.”',{
                    game:['stealth','Eight seconds','Look for gaps between the lamps.'],do:c=>{c.give('Night permit');c.money+=850;},
                    after:'A man at the fence drops a coil of copper into a guard’s lap. The technician puts you on the night list. The lost cable reward is 850 EGP.'})),
            story('homes','Room for a street',
                task('wadi','Ask where his old house stood.','“Three steps from here and straight across my front room. Mark the doors. They demolished the houses, but we still use the doors to give directions.”',{when:flight}),
                object('wadi','Photograph the remaining doorsteps.', 'He points out a circular groove where his mother kept a water jar.',{game:['photo','The old lane','Photograph the marks he chose.']}),
                task('office','Give the neighbourhood a copy.', 'The surveyor can put the lane back on a community map. He needs an approved title.',{
                    options:[
                        choice('Ask the old man to name it.',c=>{c.f.ch9_homes='public';c.rep('gebali',10);},'“Second Left at the Mango Tree.” He folds his copy and slips it into a pocket.'),
                        choice('Keep a family album instead.',c=>{c.f.ch9_homes='family';c.rep('gebali',8);},'Half an hour later he returns for three more prints. “There’s been a queue.”')
                    ]})),
            story('boy','Ibrahim comes south',
                task('calesh','Look for the red cap near the stable.',c=>(c.f.ch3_cousin?'His cousin in Alexandria sent him the timetable. ':'')+(c.f.ch2_boy==='school'?'Ibrahim shows you a school report folded into a paper dart. “It’s the holidays.”':'Ibrahim has bought a platform ticket and somehow travelled the whole way. “I owe my brother an explanation.”'),
                    {when:c=>flight(c)&&ibrahimHere(c),who:'Ibrahim'}),
                task('hathor','Help Ibrahim call his brother.','His brother has a pencil ready. “I need to put something down on this form. Ask him what he actually wants.”',{
                    who:'Ibrahim',when:flight,options:[
                        choice('“Let’s put school.”',c=>{c.f.ibrahim_fate='school';c.rel('ibrahim',15);},'“Fine. But write in football too.” Ramzi arranges a place with breakfast.'),
                        choice('Offer a paid apprenticeship.',c=>{c.f.ibrahim_fate='apprentice';c.rel('ibrahim',25);},'“I can read. I can run. I expect lunch.” His brother asks that he do paperwork only.'),
                        choice('Arrange a place with the couriers.',c=>{c.f.ibrahim_fate='crew';c.rep('gebali',5);},'“I know all the shortcuts.” The boy gives his brother an address in Cairo.')
                    ]})),
            story('driver','The driver’s private road',
                object('carter','Match the chauffeur’s sketch to a map.','One unreported stop took four hours. The chauffeur drew the cliff profile twice, once on his way in and once in the mirror.',{game:['mosaic','Two profiles','Join the tracks to the side wadi.']}),
                object('wadi','Look behind the white spur.','In a small rock-cut room a clay face grins up from the fill. It has the driver’s ears.',{
                    game:['dig','KV-X','Expose the clay without breaking it.'],do:c=>{c.give('Driver’s clay portrait');c.rep('ministry',6);},
                    after:'A tool mark on the base dates it to the motor age. Beside it, a sealed ancient door. The Valley office opens a new file.'})),
            story('thief','A ticket for two',
                object('cruise','Check which tags have been used twice.','One green tag bears a date six weeks in the future. The same man is coming aboard with an armful of coats.'),
                task('cruise','Follow the man carrying six coats.','He drops five. There is a purse in every pocket.',{
                    game:['chase','Second boarding','Catch the last coat.'],do:gain('Guiding pass',1200),after:'Six passengers collect their valuables. One wants to hire you as a guide. The manager pays 1,200 EGP.'})),
            story('stoneware','A lamp for Ramzi',
                object('stone','Carve a lamp for the cabin desk.','The stone is thin enough to show the writing on the other side.',{game:['dig','Alabaster','Follow the edge of the cut.']}),
                task('hathor','Decide who gets the lamp.','“The good thing about a lamp on a boat is you get two. The other one swims underneath.”',{
                    options:[
                        choice('Fit it above the chart table.',c=>{c.f.ch9_lamp=true;c.rel('ramzi',8);},'Ramzi has it lit before you get back on deck.'),
                        choice('Sell it to a passenger. 750 EGP.',gain(null,750),'A passenger carries it off cradled in a hat.')
                    ]})),
            story('song','The singing stone',
                object('memnon','Set a recorder at the base of the statue.','A child has drawn a chalk ear at the best listening spot. “Let me know if he asks for anything.”',{do:c=>watch(c,5),verb:'Wait until sunrise.'}),
                task('memnon','Compare the recording to the wind.','The first bus releases its brakes. Something answers half a beat later.',{
                    game:['echo','The second tone','Match the pulses on the recording.'],do:gain('Memnon recording'),after:'You play it back three times. The girl decides he wants juice.'})),
            story('refit','The Hathor’s refit',
                object('hathor','Go over the repair estimates.','Ramzi has crossed out a gold-plated tap. “My son told me to put that in so the other prices looked small.”'),
                task('hathor','Choose a refit with Ramzi.','The sailmaker is still on board. The dockyard will take a crew shift in lieu of cash.',{
                    options:['sails','galley','platform','study'].map((k,i)=>choice(['Splice new sails on the quay.','Fit a galley. 50,000 EGP.','Add a dive platform. 80,000 EGP.','Build a study. 60,000 EGP.'][i],
                        c=>{c.money-=[0,50000,80000,60000][i];c.f.ch9_refit=k;c.give('Hathor • '+k);},
                        ['The sheet runs cleanly. Ramzi catches the evening wind.','The first pan of bread draws a crowd.','A tank rack drops into the rail.','Your copies now have their own dry lockers.'][i],
                        c=>c.money>=[0,50000,80000,60000][i],i?null:['mosaic','New rigging','Route the sheet through the blocks.']))})),
            story('school','A little light',
                object('shaft','Check the lit gap behind the boarding.',c=>c.f.ch9_approach==='dry'?'Kamal’s paper profile fits a broken plaster ear. A rack swings open behind it.':'You reverse Kamal’s binding against a row of stitches. Linen comes away from a patch in a long strip.',{
                    when:c=>c.f.ch9_capstan&&!c.f.ch9_band&&((c.f.ch9_approach==='dry'&&c.f.ch8_study==='profile')||(c.f.ch9_approach==='stair'&&c.f.ch8_study==='binding')),
                    game:['trace','The night school','Read between the practice strokes.'],do:c=>{c.f.ch9_school=true;c.give('Night-school rubbing');},
                    after:c=>(c.f.ch9_approach==='dry'?'Three diggers wrote their names in the soot of a glass chimney.':'A teacher reckoned how many hours each pupil had to work to buy lamp oil.')+' One letter is back to front.'})),
            story('print','The paper safe',
                object('sabah','Follow the packing marks in the register.', 'A tissue envelope marked 1905 has been folded inside the cover. The key to the wall safe is sewn into its edge.',{
                    when:c=>flight(c)&&c.f.ch9_gebali_heir==='mahmoud'&&c.f.bc1_side!=='vasse',
                    options:[
                        choice('Ask Sabah to open the safe.',c=>{c.f.ch9_squeeze=true;c.give('Serabit squeeze');},'“Bring it back dry.” Sabah slides the paper between two pieces of stiff card.',c=>c.rep('gebali')>=50||c.f.ch9_sabah),
                        choice('Take an impression in secret.',c=>{c.f.ch9_squeeze=true;c.give('Serabit squeeze');c.rep('gebali',-10);},'You draw a light pencil over the lifted paper. A row of signs surfaces.',null,['locks','The blind safe','Set the pins in the dark.'])
                    ]})),
            story('armory','Under the stone',
                object('stone','Try the key Sabah left in the shop.', 'The small door opens on a coil of rope, two good harnesses and a first-aid bag.',{
                    when:c=>c.rep('gebali')>=80&&c.f.ch9_gebali_heir==='mahmoud'&&c.f.bc1_side!=='vasse'&&flight(c),verb:'Sign out a rescue harness.',
                    do:c=>{c.give('Rescue harness');c.f.ch9_gear=true;},after:'The previous name has been inked over. Your signature goes beneath it.'}))
        ]
    });
    // The case against Amira is heard while the Hathor waits on the river.
    const bad=c=>c.f.radwan_path==='honest'?false:!honest(c.f);
    const beforeNarrows=c=>!c.f.ch10_narrows&&!c.f.ch10_complete;
    const bailOpen=c=>c.time<(c.f.ch10_deadline||0);
    const papers=c=>!c.f.ch10_qufti_copy;
    function deposit(c){
        c.f.ch10_qufti_copy=true;c.give('Quft receipt');
        c.note('The Quft copy',inventory(c.f)+'\nThe family can amend its copy and notify other crews independently.');
    }
    function dream(){
        return task('hathor','Answer the call about the ferry dream.',c=>(c.f.claimed==='youssef'&&c.f.youssef_state==='arrested'?'Samah forwards a message from the holding cell. It’s ':'A message from ')+names[c.f.claimed]+'. “The conductor on the ferry charges a full fare for each shoe.”\n\n“And what did you do?”\n\n“Took one off. Hopped.” The laugh at the end is real. You play it again.',{
            who:c=>names[c.f.claimed],when:c=>!!c.f.claimed,options:[
                choice('“If it happens again, what should I remember?”',c=>{
                    c.f.ch10_request=remember[c.f.claimed];c.note(names[c.f.claimed]+' asked me',c.f.ch10_request);c.rel(c.f.claimed,6);
                },c=>c.f.ch10_request),
                choice('Leave them with the joke.',c=>{c.f.ch10_request=null;},'For another minute you are both just trying to hop on a moving deck.')
            ]});
    }
    add(10,{
        title:'The River',subtitle:'A number for the door',districts:['Northbound','Coptos','The lock','The narrows'],
        intro:[c=>bad(c)?'The morning edition':'Colonel Radwan',c=>bad(c)?
            'A newspaper lands on deck. There you are at Qurna, beside a truck you never saw. Police want a statement. Radwan has asked the bank to freeze the account. The next hearing in Cairo will be Amira’s. Ramzi has the northbound timetable.':
            'A man on the corniche drops a cigarette into an empty coffee cup. “I’ve cleared the warrant. I can give you the name of the ship following you if you’ll buy me a better coffee.”'],
        places:[
            ['hathor','Hathor mooring','boat','Captain Ramzi','Crew list',c=>c.f.ch9_lamp?'Your alabaster lamp throws a double shadow over Ramzi’s son’s name.':'Someone has written a flight number beside the mate’s name.','“Quft first. Then we put the wind behind us.”'],
            ['court','Railway office','station','Night clerk','Cairo timetable','There are two copies of tomorrow’s train list. The police have already signed one.','“There’s always a seat. It might be mine.”'],
            ['tow','Towpath yard','workshop','Towline hand','Tow hook','The bark of a palm is wound round the handle where a dozen hands have rubbed it smooth.','“The rope’s dearer than the boat some weeks.”'],
            ['dendera','Dendera','temple','Ceiling guard','Zodiac replica','The original zodiac relief went to Paris in the nineteenth century. A rim of modern plaster surrounds its replacement.','“Most people photograph the middle. I keep an eye on the edges.”'],
            ['archive','Qufti archive','archive','Abdallah’s aunt','1912 survey',c=>c.f.ch10_qufti_copy?'A mug ring across your inventory now makes an island of Hawara.':'A folding plan of a family tomb fits inside a surveyor’s tobacco tin.','“One copy is never enough for this family.”'],
            ['house','House by the fan','house','Porter','Whitewashed wall','A fan on a chair faces directly into a stack of papers. Someone has cut off the plug.','“No, the bed goes legs first. We’ve tried the window.”'],
            ['coptos','Coptos landing','port','Boatman','Sandal print','One small wet footprint. Beside it a larger pair, taking half steps.','“They call this the short crossing. Wait until you see the queue.”'],
            ['cane','Cane railway','station','Cane farmer','Locomotive bell','The bell is tied up with a stem of sugar cane to stop it ringing in the wind.','“You can outrun the train. Nobody outruns the smell of it.”'],
            ['lock','Esna lock','tower','Lock keeper','Chalk queue','A white mark above the names shows how far the river has to rise before the gate moves.','“Nobody overtakes anyone here. It’s terrible for business.”'],
            ['stall','Vendor boats','market','Rower','Galabeya bundle','A stone wrapped in cloth helps a parcel carry all the way to the top deck.','“Throw it high. Let the wind do the rest.”'],
            ['queen','Sobek Queen','boat','Purser','Safe key','The ring is worn thin where it hangs on the cord of a whistle.','“All passengers back on deck, please.”',c=>!!c.f.ch10_board&&!c.f.ch10_disembarked&&!c.f.ch10_complete,c=>c.f.ch10_disembarked||c.f.ch10_complete?'Only a coil of rope remains at the Sobek Queen’s berth.':'A steward checks every boarding pass. A vendor waves at you from the next boat.'],
            ['edfu','House of Books','temple','Temple reader','Wall list','The room at Edfu lists the books kept here. The interval between two titles is wider than the rest.','“Imagine owning the shelves but losing the books.”'],
            ['silsila','Gebel el-Silsila','ruin','Quarry guard','Tally wall','The old ropes have left deep parallel grooves in the edge of the quarry.','“Tell your captain to come through one boat at a time.”'],
            ['shrine','Horemheb shrine','shrine','Stone cleaner','Flood marks','Ten high water lines spread out like the ribs of a fan.','“Someone has been putting dates on them with a ballpoint.”'],
            ['pens','Riverside pens','camp','Net maker','Broken float','A clean row of tooth marks fits the curve of a handspan.','“People will throw an entire net away because of one hole.”'],
            ['kom','Crocodile Museum','archive','Ghaffar','Linen wrapping','The knot under the jaw is so fine it looks like another tooth.','“You can tell what a man believes by what he wraps carefully.”']
        ],
        main:[
            task('hathor','Take the call on Ramzi’s quarterdeck.',c=>(bad(c)?'Radwan signs the circular in front of a bank of cameras. “Wanted for the raid at Qurna.”':'Radwan takes the coffee. “Sobek Queen. Vasse chartered her. Stay below deck at Silsila.”')+
                (c.f.bc1_switched?({ministry:' Your old permit has a corner clipped off.',vasse:' The Foundation wants its grant back.',gebali:' Your name has been crossed out on the safehouse roster.',alone:' Your private berth has been given away.'}[c.f.bc1_original]||''):''),
                {verb:'Check what’s left on board.',do:c=>{
                    const f=c.f;f.radwan_path=honest(f)?'honest':'corrupt';f.heat=bad(c)?4:0;
                    if(bad(c)){f.ch10_bank=c.money;c.money=0;}
                    if(f.bc1_switched){if(f.bc1_original==='vasse')c.rep('vasse',-6);else c.pass(90);}
                },after:c=>bad(c)?'The bank card fails. Ramzi finds an unused rail pass for Cairo. Meet him at the railway office.':'A police launch eases away from the quay. You turn north to Quft.'}),
            task('court','Take the early train to Amira’s hearing.','Cairo. The station exits fill with men in plain clothes. Outside, a white car edges forward one paving stone at a time. Someone has given Radwan a list of your addresses.',{
                when:bad,who:'Ramses Station',options:[
                    choice('Knock at the Fahmys’ flat.',c=>{c.f.ch10_hide='family';c.rel('youssef',10);},'Samah takes you in through the kitchen. “He brought you to the wedding and now he thinks I run a hotel.” A plate is already laid.',c=>c.f.ch2_wedding),
                    choice('Go up to Umm Hassan’s roof.',c=>{c.f.ch10_hide='roof';},'“Never saw them in my life.” She tells two officers this while taking your washing off the line.',c=>c.f.ch2_umm_hassan),
                    choice('Follow the map of Lime Kiln Lane.',c=>{c.f.ch10_hide='lane';},'The four school satchels are on the wall. A little hand pulls you inside.',c=>c.f.ch2_tomb==='home'),
                    choice('Call the family safehouse.',c=>{c.f.ch10_hide='house';c.rep('gebali',-5);},'“Your next delivery is free.” The lock turns.',c=>c.rep('gebali')>=50&&!(c.f.bc1_original==='gebali'&&c.f.bc1_switched)),
                    choice('Use the Foundation villa.',c=>{c.f.ch10_hide='villa';},'A glass of water waits beside a camera. The camera follows your face.',c=>c.rep('vasse')>=50),
                    choice('Let Youssef drive you through.',c=>{c.f.ch10_hide='driver';c.f.youssef_state='arrested';c.f.ch10_deadline=c.time+2880;},'He lets you out behind an ambulance. In the rear window you see him put his hands on the roof. Samah has two days to find bail.',c=>freeJoe(c.f)),
                    choice('Face the arrest at Abdeen.',c=>{c.f.ch10_hide='cell';c.pass(190);},'Nabil slips the duplicate rail pass under the grille. The time stamp proves you were north of the alleged second raid. You walk out in time for the hearing.',null,['trace','Abdeen','Match the times on the two carbons.'])
                ]}),
            task('court','Decide what to say at the Cairo hearing.', 'A loose fan blade taps against the guard. Amira stands at a table meant for two people. A clerk asks for the next witness.',{
                when:bad,who:'The hearing',options:[
                    choice('“I signed out the gear. Check my name.”',c=>{c.rel('amira',15);c.rep('ministry',10);c.f.ch10_hearing=true;},'Amira stops the fan with the handle of a ruler. “I’d like that on the record, please.”'),
                    choice('Slip the inventory under the door.',c=>{c.f.ch10_hearing=false;},'She sees the page. She looks up for a moment, then starts to read.')
                ]}),
            task('court','Collect the release order for the bank.',c=>'A rubber stamp gives you access to '+c.f.ch10_bank+' EGP again. The officer pressing it down has crossed out the word PERMANENT.'+(c.f.youssef_state==='arrested'?' Nabil is waiting by the exit with Youssef’s papers.':''),{
                when:bad,verb:'Countersign and return to Quft.',do:c=>{c.money+=c.f.ch10_bank;c.f.ch10_bank=0;c.f.ch10_released=true;c.pass(240);},after:c=>'The police car stays with you to the station. In Quft, Ramzi is waiting with your bags.'+(c.f.youssef_state==='arrested'?' Nabil can still take your signature by fax at the railway office.':'')}),
            dream(),
            task('archive','Bring the day sheets to the Qufti family.',c=>(c.f.ch9_roll?'The aunt reads the last entry aloud. “One kettle.” She has to sit down.':c.f.mina==='done'?'“You helped Mina.” She hands you the first bundle without a word.':'A boy holds the papers down until his aunt finds two mugs heavy enough.')+
                '\n\n'+({archaeologist:c.f.c1_exit==='convoy'?'A Giza worker unfolds the bus copy. The wage dispute is still there.':'You recognise the foreman’s way of folding the day sheet.',inspector:'You turn the 1912 plan to face the inspection path.',journalist:'You line up the two editions of a photograph. The first has space for the carriers’ names.',fixer:'One signature for the weight, another for the crossing. You have done it yourself.'}[c.bg])+'\n\n“Would you leave us a copy of yours?”\n'+inventory(c.f),{
                options:[
                    choice('“Keep one. Ring the other crews first.”',deposit,'She starts dialling before you take your hand off the page.'),
                    choice('Take both for safekeeping.',c=>{c.f.ch10_qufti_copy=false;},'“Both, then.” The ring from her mug comes with you.')
                ]}),
            object('archive','Inspect the 1912 family tomb plan.',c=>c.f.ch10_tomb_known?'The route you remember is here in blue pencil. A woman and boy stand by a boat.':'The caption reads “The magician’s family at the river.” A corner of the ground plan remains in the case.',{
                options:[
                    choice('Fit the torn corner to the survey.',c=>{c.f.ch10_tomb_known=true;c.note('The family tomb','Saqqara. Naneferkaptah’s wife and son by the river. The lower path.');},'The pencil path ends at Saqqara, at the tomb of Naneferkaptah.',null,['mosaic','Family plan','Join the survey paths.']),
                    choice('Let the aunt keep the plan.',null,'She slips it back into the case. “You know where to find us.”')
                ]}),
            task('coptos','Wait at the landing for the boat south.',c=>c.f.bc2_book_opened?'Two wet people stand just beyond the end of the pier, on nothing. The woman’s skirt is perfectly still. “Ahwere,” she says. “My son is Merib. Take the Book home to him.”':
                'A ferry ticket falls out of your papers. A child hops up the steps with one sandal in his hand. His mother runs down to meet him.',{
                verb:'Look back from the deck.',do:c=>{if(c.f.bc2_book_opened){c.f.ch10_tomb_known=true;c.f.book_pull=40;c.note('Ahwere','The family tomb at Saqqara. A return can release a debt.');}c.f.ch10_left=true;},
                after:c=>c.f.bc2_book_opened?'The boy traces a route to Naneferkaptah’s tomb on the wet timber. “He keeps calling the wrong names.”':'The child stops hopping to wave. Ramzi turns south.'}),
            task('lock','Take your place in the Esna lock.',c=>'A galabeya sails clean over Ramzi’s head. A vendor rows furiously after it. Beyond him, one white rail higher than yours, the Sobek Queen.'+
                (c.f.vasse_has_book?' The purser takes a long wooden package down to his office.':' Lena is at the rail. She looks right through you.'),{
                options:[
                    choice('Trade shirts and board as a vendor.',c=>{c.f.ch10_board=true;},'The steward waves you through with an armful of shirts.',c=>c.f.vasse_has_book,['sail','Between hulls','Reach the boarding steps.']),
                    choice('Keep watch from the Hathor.',c=>{c.f.ch10_warning=c.rel('lena')>=30;},c=>c.f.ch10_warning?'A paper pellet hits your ear. “Silsila. Tomorrow. Don’t be on deck.”':'The lock opens. The other boat gives you just enough room.')
                ]}),
            object('queen','Get the cedar box out of the purser’s safe.','One shelf is deep enough. Above you the launch horn sounds. The pursers are coming downstairs.',{
                when:c=>c.f.ch10_board,commit:c=>{c.f.ch10_disembarked=true;},jump:'lock',options:[
                    choice('Work the lock before the water drops.',c=>{c.f.vasse_has_book=false;c.give('Sealed cedar box');c.f.ch10_heist=true;},'You wrap the box in two galabeyas and hand it down to Ramzi. The bands are intact.',null,['locks','The river heist','Lift the pins before you turn the key.']),
                    choice('Take the invoice and abandon the attempt.',c=>{c.give('Purser’s invoice');},'The safe stays shut. The tag lists the next destination as Giza.')
                ]}),
            object('edfu','Read the gap in the House of Books.','The walls carry a list of titles. Under one of them a chisel has cut Esmet-Akhom’s sign. The line beside it is much shallower.',{
                game:['translate','A later hand','Read the addition to the list.',['Philae','below the waters','that came after']],
                after:'A fleck of blue ballpoint ink has dried in the cut. A Keeper added this after the dam was built.'}),
            task('silsila','Get the Hathor through the quarry narrows.',c=>(c.f.ch10_warning||c.f.ch10_abu||honest(c.f)?'With the warning you have time to clear the deck. ':'A speedboat clips the stern. ')+(c.f.ch10_manifest?'The number painted on the launch matches the water boy’s chit.':c.f.ch10_qufti_copy?'A Qufti driver calls out the bearing of an unlisted launch.':'You find the launch number on your copy just as a grappling line catches.')+' Smoke rises through the hatch.',{commit:c=>{c.f.ch10_narrows=true;},
                options:[
                    choice('Get Ramzi’s son to hold the tiller.',c=>{c.rel('ramzi',10);},'He catches the line on the bollard and turns the speedboat in a circle.',c=>c.f.ch10_son==='crew',['sail','Hard over','Make the turn out of the smoke.']),
                    choice('Call the water boy on the bank.',c=>{c.f.ch10_shore=true;c.rel('ramzi',6);},'An answer comes from the wharf. A tug gets between the boats. The line parts with a crack.',c=>c.f.ch10_manifest,['echo','The signal','Repeat the dock signal.']),
                    choice('Clear the line with Amira.',c=>c.rel('amira',10),'She brings a wet blanket down over the flame and pulls her fingers back just in time.',c=>reader(c.f),['rescue','Over the cleat','Reach the lower deck with a line.']),
                    choice('Cut the line and steer clear.',c=>{c.f.ch10_scar=true;},c=>honest(c.f)?'A police launch takes the last boat in tow.':'The scorched rail will need a new coat of paint. Every person on board answers the roll.',null,['sail','The narrows','Steer clear of the launches.'])
                ]}),
            task('kom','Find Ghaffar in the Crocodile Museum.',c=>c.rep('keepers')<=-50?'The glass case shows two men standing behind you. A hand closes over your bag.':c.rep('keepers')< -9?'Ghaffar shuts the inner door. A map of the public landing is pinned to it.':'“At Philae, ask the guard where the goddess used to live.” Ghaffar makes you say it twice.',{
                options:[
                    choice('Duck behind the cases.',c=>{c.f.ch10_cover=true;},'The outer cover tears but the Codex stays in your hands.',c=>c.rep('keepers')<=-50,['stealth','Blind corners','Get clear of both men.']),
                    choice('Copy the landing on your chart.',null,'The numbered floats show a safe line into the harbour.',c=>c.rep('keepers')< -9&&c.rep('keepers')>-50),
                    choice('Remember the password.',c=>{c.f.ch10_password=true;},'“I hope you get a better answer than I did.”',c=>c.rep('keepers')>=-9)
                ]}),
            task('hathor','Take the midnight watch for Aswan.',c=>(c.f.bc2_book_opened?(c.f.claimed?'The voice from the ferry dream comes back. One shoe. Then a hop.':'A ferry bell is ringing inside a locked display case.'):'A strip of linen has caught on your sleeve.')+
                (c.f.youssef_state==='arrested'?(bailOpen(c)?' Samah’s last message reads “The railway office can fax the bond. If you sail before you sign, he stays in.”':' A message from Samah. “We missed the hearing. I’ll take him his paper on Thursday.”'):' The first granite boulders appear in the moonlight.'),{
                verb:'Sail into the cataracts.',do:c=>{if(c.f.youssef_state==='arrested')c.f.youssef_state='jailed';c.f.ch10_complete=true;watch(c,0);c.pass(c.f.ch9_refit==='sails'?75:150);}})
        ],
        sides:[
            story('bail','The keys to Nefertiti',
                task('court','Call Nabil before the hearing closes.',c=>!bailOpen(c)?'Samah has collected the car keys. The bond hearing is over.':'Nabil can put the car up as security if you witness the application.',{
                    when:c=>c.f.youssef_state==='arrested'&&c.f.ch10_released,who:'Nabil',
                    options:[
                        choice('Use the car as surety.',c=>{c.f.youssef_state='free';c.rel('youssef',10);},'“Samah says we can have the car back when I learn to drive.”',bailOpen,['trace','The guarantee','Match the registration to the bond.']),
                        choice('Post bail. 10,000 EGP.',c=>{c.money-=10000;c.f.youssef_state='free';c.rel('youssef',20);},'He rings before you leave the counter. “Where do you need picking up?”',c=>bailOpen(c)&&c.money>=10000),
                        choice('Ask Samah about visiting hours.',c=>{c.f.youssef_state='jailed';},'“Thursdays. Bring the paper.”',c=>!bailOpen(c))
                    ]})),
            story('zodiac','Edges of the sky',
                object('dendera','Photograph the missing rim.','The zodiac in Paris took more stone with it than the replica covers.',{game:['photo','The empty rim','Frame the cut and the plaster together.']}),
                task('dendera','Show the guard both edges.','“No one has ever taken a postcard of the hole before.”',{do:c=>{c.rep('ministry',6);c.give('Zodiac print');},after:'He puts your print on the board next to the picture of Paris.'})),
            story('vendors','One size fits nobody',
                task('stall','Load the shirts by deck number.','The vendor throws you a red bundle. “The man on the top deck ordered a blue one. He’s colour blind. His wife isn’t.”',{game:['scale','Laundry run','Balance the two baskets.']}),
                object('stall','Deliver the parcels beside the lock.','The wind catches the sleeves. You have one chance to keep the trousers dry.',{game:['sail','High fashion','Follow the vendor boats.'],do:gain(null,800),after:'The clothes stay dry. You don’t. Your share is 800 EGP.'})),
            story('catalogue','A century of dust',
                task('archive','Ask about the uncatalogued bundles.', '“My father filed everything by the name of the donkey that carried it. Please find another system.”'),
                object('archive','Sort the papers by excavation.', 'The last bundle contains the second half of the 1912 ground plan.',{game:['trace','The family archive','Match the numbers on the bundles.'],do:c=>{c.f.ch10_tomb_known=true;c.give('Saqqara sketch');c.train('excavation',70);},after:'Naneferkaptah’s tomb, Saqqara. The donkey was called Magician.'})),
            story('courtyard','A number for the door',
                object('house','Fit the enamel number above the door.', 'You hand over the enamel sign from Manzala. The aunt holds it upside down and laughs. “I was about to tell you we lived next door.”',{when:c=>c.f.ch4_enamel&&!c.f.ch10_left,game:['dig','Soot and plaster','Wash a strip of wall below the lamp.'],
                    do:c=>{c.f.ch10_door=true;if(c.has('Enamel house number'))c.give('Enamel house number',-1);if(c.f.ch9_school)c.give('First wages book copy');},after:c=>c.f.ch9_school?'The same backward letter as at Qurna. She fetches a wages book. First purchase, lamp oil. “He made me do my letters too. Look. Very straight.”':'The soot lifts away to reveal an alphabet. The porters cheer. They have got the bed round the bend.'})),
            story('marks','The quarrymen',
                object('silsila','Photograph the rope grooves.', 'Someone sketched a boat in a moment of idleness. It floats on one of the tally marks.',{game:['photo','A workman’s boat','Keep the tally in frame.']}),
                object('shrine','Match the sketch to the flood wall.', 'The line under the boat reaches the eighth mark. A little tile sits in the gap.',{do:c=>{c.give('Keeper tile VIII');c.train('hieroglyphs',60);},after:'The tile shows the same boat, sails furled.'})),
            story('son','A return ticket',
                object('hathor','Read the flight number with Ramzi’s son.','He has an offer of a hotel job in Dubai. “Baba says the river will miss me. It’s a very big river.”',{when:beforeNarrows}),
                task('tow','Offer him a hand with the last repairs.','“One last contract or a one-way flight?”',{when:beforeNarrows,
                    options:[
                        choice('“Stay for this run. Ask for proper pay.”',c=>{c.f.ch10_son='crew';c.rel('ramzi',10);},'He gets a share of the fares and a morning off.'),
                        choice('“Take the flight. Send him the ticket home.”',c=>{c.f.ch10_son='away';c.rel('ramzi',5);},'Ramzi pins the first postcard over the bunk.')
                    ]})),
            story('net','The expensive hole',
                task('pens','Help Ghaffar at the holding pen.','The net is moving. “That one was in the river last week. Ask the fisherman what he caught.”'),
                object('pens','Lift the float free of the mesh.','The fisherman has climbed a pole. He insists the crocodile is on the small side.',{game:['rescue','Loose teeth','Reach the float with a loop.'],do:c=>{c.rel('ghaffar',8);c.money+=550;},after:'The small crocodile takes up most of the pool. The fisherman sends 550 EGP down by rope.'})),
            story('train','The sugar train',
                task('cane','Ask for a place in the race.','“The train has to stop for a flag. The horse usually stops for a snack.”'),
                object('cane','Race the train to the weighbridge.',c=>c.f.ch9_rider?'A familiar bay mare steals a stem of cane from your pocket.':'The farmer lends you his daughter’s pony.',{game:['drive','Cane country','Race the train along the bank.'],do:c=>{c.money+=c.f.ch9_rider?1800:900;},after:c=>'A photograph decides it. Your prize is '+(c.f.ch9_rider?1800:900)+' EGP.'})),
            story('crypt','The cupboard under the list',
                object('edfu','Check the empty interval in the list.',c=>c.f.ch5_student?'Rania’s student is here, with the camera you saved at Hawara. “There’s a whole cellar under that gap. Look at the shadow of my tripod.”':'Every time the temple reader walks past the gap the little lamp at his feet gutters.',{
                    when:c=>!!c.f.ch5_margin,game:c=>c.f.ch5_margin==='faces'?['photo','One interval','Match the edge of the shadow to your optics list.']:['scale','The bread line','Load the offering tray to the weight on your receipt.'],
                    after:'A cupboard sinks into the floor. On its back wall is a painted door.'}),
                task('edfu','Ask the reader to lower the cupboard.', 'There are two slots in the wall. A little silver mirror rests in the top one. The bottom one holds a tile the colour of a kingfisher’s back.',{
                    options:[
                        choice('Copy the mirror with foil and a box.',c=>{c.f.ch10_lens=true;c.give('Edfu reflector');},'He tests it on the latch. “Put it in your dive bag. It works even in the wet.”',null,['mosaic','The cupboard','Trace the beam through the box.']),
                        choice('Copy the painted door.',c=>{c.f.ch10_tiles=true;c.give('Edfu door card');},'The reader cuts out a little window. “Look through this at the roof of the Isis temple. The stairs will be on your right.”',null,['trace','The blue door','Separate the old lines from the new.'])
                    ]})),
            story('water','A jug for the launch',
                task('tow','Ask who broke the water jug.', c=>c.f.ch9_refit==='galley'?'The water boy mops the new galley. “I saw two of our own boats upstream at once. I walked into the wall.”':'The water boy lays a pair of receipts on the planks. “Two deliveries to the same boat. One on either bank. At the same time.”',{
                    when:c=>!c.f.ch10_left,verb:'Take the two receipts.'}),
                object(c=>c.f.ch9_refit==='study'?'hathor':'archive','Check the two receipts against the boat register.',c=>c.f.ch9_refit==='study'?'The study has a dry copy of the register. A thin sheet over each chit will show you the difference.':'The family lent Ramzi the original register the day he bought the boat. He brought it back with a shopping list on the cover.',{
                    when:beforeNarrows,game:['trace','Sister boats','Compare the two hull numbers.'],after:'A merchant launch has borrowed the Hathor’s call sign. She paid the boy in hotel tokens.'}),
                task('tow','Decide what to do with the second chit.','The boy has a shift at Silsila tomorrow. He shows you how to call a tug from the shore.',{when:beforeNarrows,
                    options:[
                        choice('Keep the number. Learn the signal.',c=>{c.f.ch10_manifest=true;c.rel('ramzi',6);},'He cups his hands around his mouth. The tug captain leans out of his window to wave.'),
                        choice('File a claim for both deliveries.',c=>{c.f.ch10_claim=true;c.money+=620;c.rep('ministry',6);},'The hotel pays in cash. Your share is 620 EGP. The boy buys a jug with two handles.')
                    ]})),
            story('oil','A proper lid',
                task('court','Get a message through to Youssef.',c=>c.f.youssef_state==='arrested'?'Nabil holds the telephone to the grille. “There’s one thing I need you to check. The bottle from Siwa. Did it leak?”':'A call from Youssef. “Before you tell me anything else, did that bottle from Siwa leak?”',{
                    when:c=>!!c.f.ch7_oil&&(freeJoe(c.f)||c.f.youssef_state==='arrested')&&!c.f.ch10_complete,who:'Youssef',
                    options:[
                        choice('“The lid held. When do we eat?”',c=>c.rel('youssef',6),'“Get Ramzi to save some bread. The ends. He knows what I like.”'),
                        choice('“Too late. The car smells delicious.”',c=>c.rel('youssef',8),'There is a long pause. “You know I’m going to have to check.”')
                    ]})),
            story('ali','Inland catch',
                task('coptos','Find the Manzala fisherman.', 'You find the cousin who hates fish holding a crate at arm’s length. Abu Ali trots down the jetty after him. “A boat offered me double to deliver it to Silsila. There’s no kitchen aboard that boat.”',{when:c=>!!c.f.ch4_reeds&&beforeNarrows(c),who:'Abu Ali',do:c=>{c.f.ch10_abu=true;c.rel('abuali',12);},after:'He writes the launch number on the lid in fish scales.'})),
            story('copy','A second copy',
                task('archive','Leave the crew a copy after all.', 'The aunt takes down the second mug. “I kept the space open.”',{when:c=>c.f.ch10_qufti_copy===false&&!c.f.ch13_key_source&&!c.f.ch13_column_pledges,do:deposit,after:'Both copies now carry her corrections.'}))
        ]
    });
    // The cataract and the lake. A language lesson can earn a passage, never
    // ownership of another person's story. Only an approved export is public.
    const nob=c=>c.f.ch11_nobiin||0;
    const sailing=c=>nob(c)>=2&&c.rel('nour')>=20;
    const lake=c=>c.rep('nubian')>=50&&c.rel('nour')>=20;
    const east=c=>c.rel('bishoy')>=30||c.rep('bedouin')>=50||c.f.ch13_escort;
    function lesson(c,n){
        c.f.ch11_nobiin=Math.max(nob(c),n);
        const xp=[0,100,250,450][n];c.train('nubian',Math.max(0,xp-(c.xp.nubian||0)));
        c.rep('nubian',12);c.rel('nour',10);
    }
    function transfer(c,to){
        c.f.ch11_philae=to;
        if(to==='museum'){c.rep('nubian',25);c.rel('nour',8);}
        if(to==='ministry')c.rep('ministry',15);
        c.give(to==='museum'?'Bilingual museum receipt':to==='ministry'?'Ministry dispatch slip':'Philae transport cases');
        c.note('The Philae account','Eighty rolls. '+({museum:'Separate catalogue at the Nubian Museum.',ministry:'National register. The crew reviewed the credits.',keep:'Checked by me alone. Dry storage on the Hathor.'}[to]));
    }
    const wake=c=>c.f.claimed?'An empty chair at the rail. A wet handprint on its back. A message from '+names[c.f.claimed]+' arrives with no words, just the sound of a wake going the wrong way.':'The last boat of the night has turned back for a passenger on the steps.';
    function departKey(c,bypass){
        c.f.ch13_bypass=bypass;c.next=13;c.f.ch11_complete=true;
        if(c.ch===12)c.f.ch12_complete=true;
        if(c.f.ch11_philae==='keep')c.pass(45);
        if(c.bg==='inspector')c.f.ch10_tomb_known=true;
    }
    const leaving=c=>(c.f.ch11_philae==='ministry'?'The manifest clears your gear without a search. ':c.f.ch11_philae==='keep'?'You spend a watch with Ramzi drying the straps. ':'The registrar posts a duplicate receipt to Quft. ')+wake(c);
    function northbound(lakePort){
        return [
            choice('Take the eastern road to Sinai.',c=>departKey(c,false),c=>leaving(c)+' '+(c.rel('bishoy')>=30?'Bishoy has written your name on the visitor slip.':'A guide meets you on the far side of the canal.'),east),
            choice('Join the guides before the checkpoint.',c=>{departKey(c,false);c.f.ch13_escort=true;c.f.ch13_herd=true;c.rep('bedouin',12);},c=>leaving(c)+' The last kid runs after its mother. Sheikh Mousa breaks a round of bread and hands you half. “You’re with me.”',
                c=>!east(c),['chase','The public road','Help the Jebeliya round up a stray herd before the gate.']),
            choice(lakePort?'Fly back to Aswan for the Luxor copy.':'Go downriver for the Luxor copy.',c=>departKey(c,true),
                c=>leaving(c)+' '+(c.f.ch9_squeeze?'Sabah’s envelope still lies between the leaves of the field book.':'The survey office can make a print from the 1905 negative.'))
        ];
    }
    const corrections=()=>story('return','Post for Quft',
        task('travel','Send a sealed copy to the Quftis.', 'A driver is leaving for Quft. The aunt has left you two envelopes, both already stamped.\n\n'+
            'One is addressed to the crew, the other to you.',{when:c=>papers(c)&&!c.f.ch13_key_source&&!c.f.ch13_column_pledges,
            options:[
                choice('Send the working inventory.',deposit,'By evening the corrected carbon is on its way back.'),
                choice('Ask for the plan. Keep the inventory.',c=>{c.f.ch10_tomb_known=true;},'The plan comes by return post. On it someone has circled the family tomb of Naneferkaptah in Saqqara.',null,['mosaic','A plan by post','Match the corner with the quay.'])
            ]}));
    add(11,{
        title:'Aswan & Philae',subtitle:'The island she left',districts:['The cataract','Gharb Soheil','The survey','Philae'],
        intro:['Captain Ramzi','Black granite boulders rise from a river almost too blue to look at. A yellow and blue sail cuts across the bow. The woman at the tiller calls something out and laughs.\n\n“Captain Nour. I think she just said we’re too pretty to sail this badly.”'],
        places:[
            ['hathor','Hathor landing','boat','Captain Ramzi','Cargo straps',c=>c.f.ch9_refit==='platform'?'Your platform hangs level with a waiting launch.':'One buckle has been borrowed to secure a kettle.','“See the paint marks on those rocks? Most of them came off my boat.”'],
            ['nilometer','Elephantine','tower','River guard','Flood scale','A flight of steps vanishes underwater. The scale helped estimate the coming harvest and its tax.','“If you think the river owes you, start at the lowest step.”'],
            ['hotel','Old Cataract','hotel','Guest in linen','Guest list','Agatha Christie stayed here. Tonight every guest has been handed a fictional motive for murder.','“My character is a retired tax inspector. I’d rather be the victim.”'],
            ['nobles','Qubbet el-Hawa','tomb','Tomb guard','Royal letter','A young Pepi II wrote to Harkhuf about the safe return of a dancer. Harkhuf put the letter on his tomb.','“Think of it as a long reference from a very short king.”'],
            ['nour','Amanirenas','boat','Nour','Felucca rudder','A queen’s profile is carved in the tiller. Amanirenas, the Kushite queen who fought Rome.','“Look at the water. You can see which rocks are pretending to be small.”'],
            ['lessons','Guest courtyard','garden','Ustaz Karam','Lesson cards','A sail, a rope and a hand. On the backs somebody has drawn an entire ferry.','“She’ll understand you if you point. It’s worth asking what she wants to say back.”'],
            ['grand','House of the key','house','Hajja Fatma','Door jamb','A line carved in the wood is marked 1964. The same hand marked a child’s height each year afterwards.','“Bring the chair over here. That one has a view of both my neighbours.”'],
            ['monastery','St. Simeon','shrine','Visiting monk','Fresco fragments','A pair of painted sandals has been waiting for a pair of feet.','“The wall in the photograph is now under your left elbow.”'],
            ['museum','Nubian Museum','archive','Registrar','Model island','A pier and a row of tiny painted houses. The last house has a real lock on its door.','“We have room for a new catalogue. The old spelling stays beside each correction.”'],
            ['quarry','Obelisk quarry','ruin','Quarry guide','Chisel marks','The unfinished obelisk lies where a crack interrupted the work. Marks from the tools run straight up to it.','“The crack came last. I show people the work first.”'],
            ['daraw','Daraw market','market','Camel trader','Brass bells','Each bell carries a short length of blue thread. The longest is tied to an empty halter.','“That camel can hear me from the next village. Listening is a different matter.”'],
            ['travel','Dam weighbridge','station','Manifest clerk','Truck scale','A stack of brass relocation tags is sealed in wax inside the clerk’s window.','“There’s a northbound van for letters next to the public office.”'],
            ['gate','Agilkia gate','temple','Island guard','Graffito','Esmet-Akhom’s inscription of 24 August 394 is the last known dated hieroglyphic inscription. The temple was moved here from Philae.','“Mind your step. They marked every block before the move.”'],
            ['launch','Channel soundings','port','Launch engineer','Float chart','The numbers curve round a gap in the soundings. An outline of the former island is visible underneath.','“The channel is easier at dawn. Bring a pencil.”'],
            ['deep','Old Philae','cave','Dive marshal','Bronze mirrors','Four metal discs face an unlit tunnel. A rail carries their reflections into the dark.','“Two tugs to haul the sling. Three means send down more rope.”',c=>!!c.f.ch11_sail,'The old foundations are underwater. Book a crossing at Channel Soundings.'],
            ['case','Conservation quay','workshop','Shift diver','Light table','A light shines through two sheets of glass separated by a strip of old felt.','“Finish the check before we send the empty case back.”']
        ],
        main:[
            task('nour','Speak to the captain of Amanirenas.','“I said your sail was inside out.” Nour pulls a rope. On the Hathor a bright patch of mending disappears behind the mast. “And now it’s the right way round.”',{
                options:[
                    choice('“Will you teach me to see the current?”',c=>{c.f.ch11_nour=true;c.rel('nour',12);},'“Eventually. First go to Agilkia. Find out where they got their island.”'),
                    choice('“We need a crossing. What’s the rate?”',c=>{c.f.ch11_nour=true;},'“For tourists? A fortune. For somebody who can take an order on a boat, tea. Work out where you’re going first. Try Agilkia.”')
                ]}),
            object('gate','Set your copy beside the inscription at Agilkia.',c=>(c.f.ch10_password?(c.f.ch5_keeper_warning==='listen'?'A little blue door painted on the key ring. Sayed was right. The password opens a way out beside the broken pier. ':'The guard smiles at the password and angles the light for you. '):'You wait until the last visitors move on. ')+'A mark on the next block lines up with the one from Edfu. The cipher runs round the edge.',{
                game:['translate','A displaced goddess','Read the three pieces together.',['The house is','on the island','the goddess left']],
                after:c=>'The temple was dismantled and rebuilt here. The older island is underwater. '+(sailing(c)?'Nour has put your name on the list at Channel Soundings.':'Nour will take a crew who understand her. Ask Karam for lessons or exchange a shift for passage at Channel Soundings.')}),
            task('launch',c=>sailing(c)?'Choose a crossing at Channel Soundings.':'Arrange a crossing. Karam and Nour offer lessons first.',c=>sailing(c)?'A blue and yellow sail passes the window. The clerk puts a tick beside your name.':'“Nour needs you to understand orders in Nobiin and work with her first. The public launch needs another pair of hands tonight. We can pay in passage.”',{
                options:[
                    choice('Join Nour’s crew.',c=>{c.f.ch11_sail='nour';c.rel('nour',8);watch(c,21);},'Her first order is for tea. You understand it before she lifts the pot.',sailing),
                    choice('Take a night shift with the Gebali.',c=>{c.f.ch11_sail='smuggler';c.f.heat=Math.min(5,c.f.heat+1);watch(c,22);},'There is no guide on the old boat. The engine coughs at every turn.',c=>c.rep('gebali')>-50,['stealth','Last boat','Keep the unregistered gear out of sight.']),
                    choice('Sound the channel for the maintenance launch.',c=>{c.f.ch11_sail='public';watch(c,4);},'The engineer marks a safe passage and tears you off a copy.',null,['sail','The dawn run','Pass the numbered floats.'])
                ]}),
            task('nour','Take your watch on the night sail.','Nour sings so softly the river seems loud beside her. She gives you the tiller. “When it pulls, give it a little. Keep your hands here.”',{
                when:c=>c.f.ch11_sail==='nour',options:[
                    choice('“I’d like another night like this. Just us.”',c=>{c.f.rom_nour=true;},'“Friday.” She touches your cheek. “And next time, let me pack the food.”',c=>c.rel('nour')>=80),
                    choice('Ask her about the name of the boat.',c=>c.rel('nour',10),'“My grandmother wanted a queen at the front. I told her there was one at the back already.”')
                ]}),
            task('deep','Dive the pylons of the original Philae.',c=>(c.f.ch11_sail==='nour'?'Nour takes the spare cylinder and checks your line.':'The engine cuts out over the island. You count to nine before it catches.')+
                (c.f.ch10_lens?' The box from Edfu has a reflector. The tender clips it to the line.':c.f.ch9_refit==='platform'?' Ramzi’s new rack has kept the lamps dry.':' A single lamp tests green.')+' The missing stubs of two towers lie under you.',{
                game:['dive','Where Isis stood','Reach the foot of the ruined pylons.'],after:'A pool of air shines above the old platform. The entrance is dark.'}),
            object('deep','Carry the light through the bronze mirrors.','A polished disc turns on its pin. The reflection slips across the next disc, then breaks against a lintel. A latch in the stone clicks once.',{
                game:c=>c.f.ch10_lens?['stars','The box from Edfu','Turn the reflector until the rays match.']:['mosaic','The lamp chain','Connect the lamp to the latch.'],do:c=>{c.f.house_6=true;c.give('Bronze Philae plate');c.give('Esmet-Akhom’s letter');},
                after:'A dry chamber. Eighty rolls under a letter, and one half of a lock. You clip the bronze plate to your belt before touching anything else.'}),
            task('deep','Bring the cases up the line.', 'The sealed case is too heavy for a diver. A frayed sling lies beside the rail. Eight groups of ten, counted twice.',{
                game:['rescue','The lift bags','Reach the case with the guide line.'],after:c=>c.f.bc2_book_opened?'While the sling rises, new marks spread across your copy of the Codex. “A return or a flame ends the debt. To finish the second line is to collect it.”':'At the surface the marshal hangs the wet labels out on a clothesline.'}),
            object('case','Compare the drafts on the conservation table.',c=>'A complaint shows through the priest’s discarded draft. “I have amended the title as Martha asked. It took less time than arguing with her.”\n\n'+
                ({named:'Your proof omits the question mark after her name. Someone made a guess into a certainty.',trade:'Your copy ends just after the words “corrected by”. There’s room for a name.'}[c.f.ch8_reading]||'Both drafts have the same two words crossed through.'),{
                game:['trace','Martha’s correction','Find the repeated strokes.'],do:c=>{c.f.ch11_corrected=true;c.note('The copyist','Martha proposed the correction. Esmet-Akhom acknowledged it. The fifth fare is still unexplained.');},
                after:'You write her name beside the amended title and cite the letter. One blank remains in the fare column.'}),
            task('case','Sign for the eighty rolls.', 'The custodian reads the terms back. The crew have approved their own credits. Nobody has agreed to hand over their private notes.',{
                options:[
                    choice('“Keep a local catalogue at the Nubian Museum.”',c=>transfer(c,'museum'),'The registrar gives you a receipt in two languages. “And how do you spell your name?” A survey launch can take you south. The trolley is going to the model room.'),
                    choice('“National register. Crew on the first page.”',c=>transfer(c,'ministry'),'The driver waits for a signed copy before he moves the truck. You could ride with him to the weighbridge.'),
                    choice('“I’ll check each entry on the Hathor.”',c=>transfer(c,'keep'),'Ramzi straps the cases down below deck. A retired ferryman follows the empty trolley to your landing.')
                ]}),
            task('hathor','Check on the person who called about the ferry.',c=>(c.f.claimed==='youssef'&&c.f.youssef_state==='jailed'?'A call from the prison visiting room. Samah holds the phone to the grille.':'A wet hand slides over a phone screen.')+' A voice you know asks your name. You tell them. They ask you again.\n\n“If it happens by the river, meet me on the steps. If it happens up there, look for the broken pillar.”',{
                when:c=>!!c.f.claimed,who:c=>names[c.f.claimed],verb:'Mark both places and send a copy.',do:c=>{c.f.ch11_plan=true;c.f.book_pull=Math.max(65,c.f.book_pull);c.note('Two meeting places','The ferry steps at Aswan. The broken pillar at Serabit. Give them time to answer.');},
                after:c=>(c.f.claimed==='youssef'&&c.f.youssef_state==='jailed'?'Samah sends a photograph of his drawing.':'The reply contains a drawing of the mark, exactly as you drew it.')+' One dot beside the steps. Two beside the pillar.'}),
            task('hathor','Check the clinic car against the passenger list.',c=>(c.f.ch8_wael?'Wael has the wrong registration on a clinic pass.':c.rel('lena')>=20?'Lena’s message reads “He needs somebody who read the inscription.”':'A clinic car is waiting at the wrong landing.')+
                (c.f.ch8_miriam==='stay'?' The phone at the Minya hall rings and rings.':' Miriam’s bunk is empty. A cup has rolled all the way across the deck.'),{
                game:['trace','A second plate','Compare the two vehicle records.'],do:c=>{
                    const f=c.f;f.ch11_closed=true;f.miriam_taken=!(f.ch8_miriam==='stay'&&c.rep('keepers')>=50);
                    f.miriam_wish=f.ch8_miriam==='stay'?'keeper':'saved';if(f.miriam_taken){f.miriam_state='captive';f.ch11_van=true;}
                },after:c=>c.f.miriam_taken?'Vasse’s people took Miriam. A duplicate order gives the route north. The clerk at the dam has the next dispatch.':'Sitt Meret opens a cupboard door on the video call. Miriam, very quietly, asks for a biscuit. The search party has gone.'}),
            task('travel','Review the manifest and choose your next crossing.',c=>'The clerk has held the last northbound ticket. '+(c.f.miriam_taken?'Miriam’s transfer is on hold until the charter clears. There’s time for one trip south if you have a berth. ':'')+(east(c)?'There is a place for you in the eastern convoy.':'Sheikh Mousa needs help with a lost herd on the public road. He can take you east. The survey print in Luxor is another way.'),{
                options:c=>[
                    choice('Join Nour on Lake Nasser.',v=>{v.f.ch11_complete=true;v.f.ch12_crew='nour';v.next=12;},'You change boats above the dam. Someone has tied a folding chair to the rail.',lake),
                    choice('Take the museum launch to Lake Nasser.',v=>{v.f.ch11_complete=true;v.f.ch12_crew='survey';v.next=12;},'The museum assigns you a berth. The last item on the manifest is a folding chair.',v=>v.f.ch11_philae==='museum'),
                    ...northbound(false)
                ]})
        ],
        sides:[
            story('language','A voice on the water',
                task('lessons','Ask Karam for a first lesson in Nobiin.','Karam puts his hands behind his back. “Every time you look lost I point. I’m going to make myself stop.”',{
                    game:['echo','A word for each line','Repeat his sequence of hand signs.'],do:c=>lesson(c,1),after:'From the next room you recognise a request for the bow line. You are ready for a practice crossing.'}),
                object('nour','Identify the ropes on Nour’s boat.','She calls the orders in a different sequence. A little boy on the quay folds his arms and waits for you to slip.',{
                    game:['mosaic','Fore and aft','Thread the lines back through the blocks.'],do:c=>lesson(c,2),after:c=>'The boy uncrosses his arms and claps. '+(c.f.ch11_sail?'Nour tosses you a coil of rope. “Pack it up, sailor.”':sailing(c)?'Nour offers to take you diving.':'Nour sets another coil on the quay. “Tell my grandmother what you learned.”')}),
                task('grand','Tell Fatma about the practice crossing.', 'You need three tries at the word for wind. Fatma listens to every one. “Careful. I almost thought you’d fallen in.”',{
                    verb:'Tell the whole story.',do:c=>lesson(c,3),after:'She answers at full speed. For the first time you catch the joke before Nour translates it.'})),
            story('mother','The drowned village',
                task('grand','Ask about Old Ballana.','“When we moved, my mother packed the key first. No door to open with it. The key went into a box for the museum.” She offers to let you take a family copy of the pictures.',{
                    verb:'Get her permission for a private copy.',do:c=>{c.f.ch11_fatma=true;c.rel('nour',12);}}),
                object('grand','Rephotograph the family prints.','The same thumb obscures the top corner of every landscape.',{game:['photo','A family copy','Keep every edge in the picture.']}),
                task('museum','Ask the registrar for the old house key.','“We have a lot of keys. Hers has a little gate filed into the handle.”',{game:['locks','Drawer of keys','Match the teeth to the pin heights.'],do:gain('Ballana house key')}),
                task('grand','Take her mother’s key home.','She turns it gently in the air. “It’ll open the tin box too. It belongs in the family.”',{
                    do:c=>{if(c.f.ch12_ashore||c.f.ch13_key_source)c.give('Ballana house key',-1);else c.f.ch11_key=true;c.rel('nour',18);c.rep('nubian',25);},after:c=>c.f.ch12_ashore||c.f.ch13_key_source?'Fatma tucks the key away in her dress.':'She asks you to take it on the boat. Nour ties it to your belt with a double knot.'})),
            story('model','The empty trolley',
                object(c=>({museum:'museum',ministry:'travel',keep:'hathor'}[c.f.ch11_philae]),'Follow the straps from the conservation quay.',c=>({
                    museum:'The plaster island faces the wrong way. The registrar gives you the crank. A little roof protrudes from under the pier.',
                    ministry:'The load runs a case high. Two brass tags have stuck together in the wax.',
                    keep:'An old ferryman takes you under the landing stage. Marks on the beams show where a bell had to be lowered twice.'
                }[c.f.ch11_philae]),{when:c=>!!c.f.ch11_philae&&!c.f.ch11_closed,
                    game:c=>({museum:['mosaic','The school roof','Turn the pier towards the lake.'],ministry:['scale','Double tally','Separate the shipment weights.'],keep:['sail','Under the stage','Follow the salvaged bell.']}[c.f.ch11_philae]),
                    do:c=>{const k=c.f.ch11_school=({museum:'Model maker’s plan',ministry:'Double tag rubbing',keep:'Bell route'}[c.f.ch11_philae]);c.give(k);},
                    after:c=>c.f.ch11_school+'. The school in Ballana seems to have had two rooms.'})),
            story('scale','Where the boundary ran',
                object('nilometer','Read the old flood scale.','Two farmers each claim the last row of trees. Their deeds refer to a water level lost beneath the mud.',{game:['dig','The missing mark','Expose the foot of the scale.']}),
                task('nilometer','Bring the farmers to the mark.','The line goes right between two trunks. The roots have grown together.',{
                    options:[
                        choice('Suggest sharing the harvest.',c=>c.rep('nubian',10),'They divide the fruit. A little bag appears outside your cabin.'),
                        choice('File the mark with the land office.',c=>c.rep('ministry',10),'The office sends out a surveyor. He orders two chairs.')
                    ]})),
            story('tally','The last working day',
                object('quarry','Look along the crack in the obelisk.','The men cut a tally every evening. Near the crack the strokes are only half as long.',{game:['trace','The last shift','Compare each side of the crack.']}),
                task('quarry','Show the guide your tracing.','“The apprentice kept going. Look. His tools were smaller.”',{do:c=>{c.give('Quarry tally');c.train('hieroglyphs',65);},after:'He adds the apprentice to tomorrow’s tour.'})),
            story('tea','Tea with a witness',
                task('hotel','Find out which crime is real.','The hotel’s murder weekend is going well until a pearl necklace vanishes. In the photograph of the afternoon tea everyone but the victim is wearing gloves.'),
                object('hotel','Look at the reflection in the tea urn.','An extra hand is reaching into the picture. The cuff carries two silver buttons.',{game:['photo','An extra guest','Bring the reflection into focus.']}),
                task('hotel','Identify the second uniform.','The real waiters wear brass buttons. There’s a spare jacket hanging by the service door.',{
                    options:[
                        choice('Call the manager quietly.',c=>{c.money+=1200;c.rel('nour',6);},'The necklace is in the lining. A waiter keeps his job. The hotel sends a reward of 1,200 EGP.'),
                        choice('Let the guest play detective.',gain(null,800),'The “victim” solves the case before supper and gives you 800 EGP of the prize.')
                    ]})),
            story('dancer','Safe on both sides',
                object('nobles','Read the boy king’s letter.', 'The child king wants someone posted on either side of the dancer, lest he fall overboard.',{game:['route','A royal escort','Trace a route between the escorts.']}),
                task('nobles','Give the guard a copy for his class.','“My youngest insisted on drawing in a life jacket.”',{do:c=>{c.rep('nubian',8);c.rel('nour',8);},after:'Nour keeps a copy in her safety kit.'})),
            story('camel','The blue thread',
                task('daraw','Find out who owns the long halter.','The camel has already taken a tourist’s hat and three pastries. The trader offers you a share of the prize if you can get her round the course.'),
                object('daraw','Run the Daraw course.','The bells go very quiet as the gate opens.',{game:['drive','The blue thread','Stay between the market carts.'],do:gain('Blue bell',1600),after:'Second place and 1,600 EGP. The trader insists you keep the bell.'})),
            story('wedding','Three evenings',
                task('lessons','Accept the wedding invitation.','A cousin asks for another pair of hands with the henna trays. “Three nights. You can nap in the morning.”',{when:c=>c.rep('nubian')>=80&&!c.f.miriam_taken,who:'Nour’s cousin',do:c=>watch(c,18),game:['scale','Henna night','Keep both trays level.']}),
                task('grand','Learn the pattern for the second evening.','Fatma beats out a rhythm on her knee. “Again. This time look at the bride.”',{do:c=>c.pass(1440),game:['echo','The second evening','Follow the clapping hands.']}),
                task('nour','Help carry the feast.','The bride and groom are in every photograph except the one they took of you.',{do:c=>{c.pass(1440);c.rel('nour',35);c.f.ch11_wedding=true;c.give('Wedding photograph');},after:'Nour sends it to you while you’re still standing there.'})),
            story('wall','A pair of sandals',
                object('monastery','Fit the painted fragments.','Every fragment is numbered twice. You find the right order by looking at the sandals.',{game:['mosaic','The desert wall','Join the old painted borders.']}),
                task('monastery','Ask the monk to send a print to Bishoy.','“He’ll want to know the recipe for the limewash.”',{do:c=>{c.rel('bishoy',20);c.train('coptic',100);},after:'The reply comes in three minutes. “What did you use for the limewash?”'})),
            story('pursuit','One passenger too many',
                task('grand','Check what’s under the water jar.','A boy is keeping count of footsteps under the furniture. Four at a time. “It’s our crocodile. It’s gone to the ferry.”'),
                task('nour','Warn Nour before she sails.','Nour has already fetched the wildlife team. “I’m going to ask you to keep the children behind the rope.”',{
                    game:['chase','To the ferry','Head off the children running to the quay.'],do:c=>{c.rep('nubian',15);c.rel('nour',18);},after:'The last child stops just in time. The crocodile gets a boat of its own.'})),
            story('roof','Under the roof tile',
                task('gate','Ask to see the rooftop chapel.','A sliver of blue pottery gleams behind a wooden shutter.',{when:c=>!!c.f.ch10_password||c.f.ch10_tiles,game:['climb','The roof rail','Reach the shutter.'],do:gain('Keeper tile IX'),after:'A little tile shows a goddess stepping from one island onto another.'})),
            corrections()
        ]
    });
    // Ballana. The family's photographs, the notebook and the recording
    // have three different permissions, independent of the sixty annals.
    const onLake=c=>!c.f.ch12_complete;
    const firstDive=c=>c.f.ch12_dive&&!c.f.ch12_ashore;
    function charter(c,delta){
        if(c.rel('lena')>=30&&c.f.miriam_taken)c.f.ch12_plate=true;
        c.rel('lena',delta);
    }
    const lakeCaptain=c=>c.f.ch12_crew==='nour'?'Nour':'Survey captain';
    const seated=c=>onLake(c)?'Hajja Fatma':'Jetty attendant';
    add(12,{
        title:'Lake Nasser',subtitle:'The missing photographer',
        districts:['High water','The fishing camp','Old Ballana','Abu Simbel'],
        intro:[c=>lakeCaptain(c),c=>(c.f.ch12_crew==='nour'?'Nour catches the rope with her foot.':'The survey captain leans out of the wheelhouse.')+' “Who put a chair on my deck?”\n\n'+
            (c.f.ch11_fatma?'Hajja Fatma gives you a conspiratorial look.':'An older woman in a pair of enormous sunglasses introduces herself as Hajja Fatma.')+' “Turn it round, please. I want to look at the water that sits on my mother’s house.”'],
        places:[
            ['deck','Survey jetty','port',seated,'Folding chair','A hinged chair with a piece of sailcloth for a seat and the name of a village painted on the underside.',c=>onLake(c)?'“The chair comes with me. You may carry it.”':'“We have a seat for the next trip.”'],
            ['qasr','Qasr Ibrim watch','tower','Heritage guard','Sightline','A telescope points across to the old fortress wall. The hill is still in its old place. The lake has made it an island.','“From the boat only. I can lend you a longer lens.”'],
            ['chart','Sounding office','archive','Chart draughtswoman','Contour chart','Blue pencil fills the valley up to a little village. Then it goes right over the top.','“We use old maps where the lake is deepest.”'],
            ['cistern','Cistern survey','ruin','Survey diver','Well section','The drawing of the cistern shows a shelf just above the maximum waterline.','“Nobody goes ashore here. I have a camera on a line.”'],
            ['camp','Idris’s camp','camp','Uncle Idris','Weighing cradle','A scale large enough to hold a grown man hangs from the camp lintel.','“If I’d caught every fish I remember catching there’d be none left in the lake.”'],
            ['net','Net loft','workshop','Net mender','Frayed net','One row of knots contains a little woven cross. The mender counts in tens.','“Take one end. I haven’t got enough hands.”'],
            ['hill','Sunken hill','shrine','Lake scout','Island tile','A strip of white stone around the hill records the higher lake level. A green triangle catches the light.','“You can see the wind coming from here. It turns the lake inside out.”'],
            ['sebua','Wadi es-Sebua','temple','Retired engineer','Lifting sketch','A neat pencil sketch breaks a monumental stone face into blocks. Each has four tiny lifting points.','“They gave me a white hard hat. It was white until lunchtime.”'],
            ['house','Ballana mooring','boat','Dive tender','Painted doorway','A diver’s sketch shows three blue uprights against the dark. The one in the middle is a palm trunk.', '“Touch the line on the way back. We count the tugs.”',c=>!!c.f.ch12_dive,'The camp keeps the boat here until the lines are set.'],
            ['school','Village school','ruin','Survey photographer','Broken slate','The edge is scratched with letters and the date of the next football match.','“No sun down here. We measure by the width of the old windows.”',c=>!!c.f.ch12_dive,'A tangle of ropes bars the old school. Ask Idris at camp.'],
            ['chapel','Chapel survey','cave','Lift operator','Stone lintel','The later plaster covers all but a handspan of a much older doorway.','“If the bag catches under a ledge, let it down before you try again.”',c=>!!c.f.ch12_shrine,'The small launch is out checking the palm stumps.'],
            ['raft','Playback raft','boat',seated,'White envelope',c=>c.f.ch12_pitch?'A pitch drawn on one side. An empty space left for a photograph on the other.':'The letter inside was never sent. The stamp came off when the rain came.',c=>onLake(c)?'“A little to your left. That’s the old street.”':'“The chairs are put away until the next crossing.”'],
            ['cliff','Great Temple','temple','Sunrise guide','Sun calendar','Two marks on the yearly calendar show when the sunlight reaches the inner statues at Abu Simbel.','“You can wait for the light here every morning. I am only promising a sunrise.”'],
            ['amada','Amada','temple','Rail engineer','Old steel rail','A cut section of rail, and a picture of a temple on the move.','“There is no horn for a temple crossing. You have to wave your arms.”'],
            ['stores','Airfield stores','workshop','Flight mechanic','Fuel docket','A charter aircraft has crossed out its home base and requested fuel for a leg to Sharm.','“They like it ready even if they’re only going shopping.”'],
            ['travel','Abu Simbel airport','station','Dispatcher','Arrivals book','Somebody has written the number of a helicopter over the line marked PASSENGER NAME.','“We’re holding the connection at Aswan.”']
        ],
        main:[
            task('deck','Help Fatma set her chair on the survey deck.', '“My mother carried a house key the day we moved. My father took the front step. He wanted to be able to sit outside his own door in the evening. Find a bit of wall that hasn’t moved. We can work from there.”',{
                verb:'Turn the chair towards Qasr Ibrim.',do:c=>{c.f.ch12_fatma=true;},after:'On the skyline a fortress stands well above the water. She shades your eyes with her hand.'}),
            object('qasr','Search the fortress wall through the long lens.', 'The film from the last survey shows a mark like a comb missing one tooth. A Keeper’s mark, cut into the face of the rock.',{
                game:['photo','The fortress','Frame the mark above the line of salt.'],after:'It looks like the ribs of a leaf. Fatma draws in the missing tooth. “You’re looking at the turn for Ballana.”'}),
            object('chart','Line up the old road with today’s soundings.', 'The road from the gate used to follow the river. One of the bends ends under a long, shallow spur.',{
                game:['mosaic','A road under water','Bring the village road to the shore.'],do:c=>{c.give('Ballana chart');},after:'The net mender has circled the spur in red. Three nets lost there this winter.'}),
            task('camp','Ask Idris where the nets were lost.','“We put the floats above the palms. They still catch. Tell your divers to look for three uprights and keep clear of the middle one.”',{
                options:[
                    choice('Mark the snags for the fishing crews.',c=>{c.f.ch12_buoys=true;c.rep('nubian',10);},'Idris raises a red flag at the furthest palm and waves you in.',null,['sail','Red flags','Mark a safe lane across the stumps.']),
                    choice('Pay for a tow to the old road. 400 EGP.',c=>{c.money-=400;},'Idris takes your bow line. A fisherman beats the water ahead of you with an oar.',c=>c.money>=400)
                ]}),
            task('net','Lay the guide line to the house.',c=>(c.f.ch12_buoys?'A row of flags parts in the wind. ':'The towline lifts clear. ')+'You can see the old door through a gap in the weeds. Above you, Idris pulls a loop of net out of the way.',{
                game:['dive','The painted door','Swim between rooftops to the house.'],do:c=>{c.f.ch12_dive=true;},after:c=>c.f.ch11_school?'The school has the mark from your '+c.f.ch11_school.toLowerCase()+'. Idris can hold the side line until you surface.':'Two blue posts. Between them, a doorstep barely wider than your shoulders.'}),
            object('house','Check the chest behind Fatma’s doorway.',c=>c.f.ch11_key?'Her mother’s key turns in the tarred tin. A packet of photographs has stuck together at the edges.':'The chest is tarred shut. Fatma asked for the width of the door if you couldn’t get inside.',{
                options:[
                    choice('Lift the packet in its tin.',c=>{c.f.ch12_chest=true;c.give('Family photographs');},'A little girl is looking out of the top print. You leave the edges for the conservator.',c=>c.f.ch11_key,['rescue','The tin','Carry the packet in a sling.']),
                    choice('Measure the step. Leave the chest.',c=>{c.f.ch12_measure=true;},'You tie two knots in a cord. The child who jumped across that step must have been very small.')
                ]}),
            task('house','Follow the plaster under the family house.','One wall runs below the floor. The old road passes a shrine at its foot. The tender asks whether to send down a second line. Once you surface, Idris has to pull in the school line.',{
                options:[
                    choice('Follow the line to the chapel.',c=>{c.f.ch12_shrine=true;},'A doorway appears where the plaster flakes away. The survey launch is ready.',null,['dive','The lower wall','Follow the wall to the shrine.']),
                    choice('Come up and keep the family visit private.',c=>{c.f.ch12_ashore=true;},'Idris lets go of the line. The nets settle slowly over the school.')
                ]}),
            object('chapel','Read the stone below the village.', 'Kushite royal annals in sixty rolls. The stories that never came downriver. An old code beneath the lintel repeats the sixth mark, with a little house inside it.',{
                game:['seal','A House within a House','Align the inside mark.'],when:c=>!!c.f.ch12_shrine,
                do:c=>{c.f.house_6b=true;c.note('House Six • Ballana','Sixty rolls of Kushite and Nubian histories under the later village.');},after:'A diver puts a hand against the wall and waits for your signal.'}),
            task('chapel','Give the signal for the shrine cases.','The rig is ready. On the surface a registrar has laid out six blank receipts. The operator holds up a bag and points towards the surface.',{
                when:c=>!!c.f.house_6b,options:[
                    choice('Raise all six cases.',c=>{c.f.ch12_left_in_place=false;c.f.ch12_ashore=true;c.give('Ballana recovery receipts',6);},'Ten in each. Fatma watches the registrar sign six times before she takes the copies.',null,['scale','Six lift bags','Match the lift to the load.']),
                    choice('Leave them. Recover the gear.',c=>{c.f.ch12_left_in_place=true;c.f.ch12_ashore=true;c.rep('nubian',Math.max(0,80-c.rep('nubian')));},'“Some things belong to the water now, and to us.” Fatma puts the folded receipts into her hat.')
                ]}),
            task('raft','Leave space for the missing photographer.',c=>(c.f.ch12_chest?'The conservator passes the packet to Fatma. She lifts the first print. A little girl stands in the doorway.':'Fatma stretches the knotted cord across the deck and draws a door with her shoe.')+
                (c.f.ch12_chest?' “You’re standing where my mother stood when she took it.':' “Stand right there. That’s where my mother used to stand with her camera.')+' She was forever taking pictures of us. You could show a stranger the whole album and they’d think we didn’t have one.”',{
                verb:'Step aside.',do:c=>{
                    const f=c.f;
                    if(f.ch12_pitch){f.ch12_envelope=true;c.give('Goalkeeper’s envelope');}
                    if(f.ch12_chest){c.give('Family photographs',-1);f.ch12_private=true;}
                },after:c=>c.f.ch12_pitch?(c.f.ch12_chest?'She lines up the two teams from the slate with two halves of a print. In the window, right across the join, you see her mother holding the camera. Both halves stay with Fatma. ':'')+
                    '“That goalkeeper was me. I couldn’t bear to choose sides.” She hands you the drawing. “Draw me a pitch when you get up there.”':'She puts one hand on your elbow and starts walking.'}),
            object('raft','Play back the walk to school.', 'She records the walk from the door to the school. A wrong turn. A laugh. A neighbour’s name. Her thumb hovers above the screen. “Can we do something about that last bit?”',{
                who:'Hajja Fatma',options:[
                    choice('“You tell me what stays.”',c=>{c.f.ch12_memory=true;c.give('Approved village walk');c.rep('nubian',12);},'She cuts the name out and puts the wrong turn back. “People used to get lost there.” The family gets the first copy. She signs for the museum release.'),
                    choice('“We’ll keep the walk between us.”',c=>{c.f.ch12_memory=false;c.rel('nour',10);},'You delete the draft together. Fatma turns you round. “All right. This time you tell me how to get home.”')
                ]}),
            task('stores','Look for the charter helicopter.',c=>'A gust from the rotor flattens a row of cardboard boxes. Lena steps out of the slipstream, one hand on her knee. “Sinai. He’s going to Sinai. Choose soon.”'+(c.rel('lena')>=30&&c.f.miriam_taken?' She writes a number in the dust on the cabin door. “The transfer van. Remember it.”':''),{
                who:'Lena Brandt',options:[
                    choice('Offer her a place in the shade.',c=>charter(c,8),'She sits down for exactly two minutes. “I used to think about a house on the lake. Now I’d settle for a chair.”'),
                    choice('Take a photograph of the tail number.',c=>{c.give('Charter photograph');charter(c,-6);},'Lena steps out of your frame. “I thought so.”')
                ]}),
            task('travel','Choose a connection for the final impression.',c=>'The van to Quft waits by the mail hatch. '+(east(c)?'A driver holds up a board for Sinai.':'Sheikh Mousa will take you through the checkpoint for a hand with a missing herd. There is another copy in Luxor.'),{options:northbound(true)})
        ],
        sides:[
            story('perch','Measure twice',
                object('camp','Check the cradle against the camp weights.', 'Idris has been waiting years for a fish too big for the scales. Today he has two.',{game:['scale','The camp record','Check the empty cradle first.']}),
                task('camp','Help Idris settle the record.','The first fish is a giant perch. The second is a smaller perch and half a broken anchor.',{
                    options:[
                        choice('Return the big perch alive.',c=>{c.rep('nubian',8);c.give('Record photograph');},'It takes the two of you to get it over the side. The photograph takes up the whole wall.'),
                        choice('Sell the smaller catch to the camp.',gain(null,950),'The cooks pay 950 EGP. They ask you to take the anchor back.')
                    ]})),
            story('fortress','A wall with three lives',
                task('qasr','Ask for the survey negatives.','Three surveys, three different names for a single doorway. “The cathedral is only its last life.”'),
                object('cistern','Check the older writing against the wall.','The camera on the line turns slowly. A shelf of inscriptions comes into view.',{game:['trace','Qasr Ibrim','Compare the earlier marks with the later hand.'],do:c=>{c.train('coptic',60);c.give('Cistern contact sheet');},after:'Two marks continue into a line of Meroitic signs. The guard has the older catalogue amended.'})),
            story('sun','A place for the sun',
                task('cliff','Take the guide’s place in the queue.','The last rehearsal for the Sun Festival starts before dawn. A child calls out for a parent in the crowd.',{verb:'Make a path to the railing.',do:c=>watch(c,5),game:['route','Before the light','Find the gap in the crowd.']}),
                object('cliff','Mark the safe viewing spot.','The guide sets a lamp on a model of the sanctuary. “Show me where our shortest visitors can stand.”',{game:['stars','Two mornings a year','Find the line of sunrise.'],do:c=>{c.rep('nubian',12);c.give('Sun festival plan');},after:'A bar of gold creeps over the faces in the model. He writes CHILDREN on the front row.'})),
            story('move','The moved temples',
                object('sebua','Find the block with the chalk bird.', 'A retired engineer recognises the bird as his own mark. “My daughter asked me how a temple could fly.”'),
                task('amada','Look for the rails at Amada.','At Amada the builders rolled a temple on tracks. The engineer wants a little working model for his great-granddaughter.',{game:['mosaic','On rails','Build a continuous track for the model.']}),
                task('sebua','Bring him the model.','“She has one question. Where were the brakes?”',{
                    options:[
                        choice('Invite him to demonstrate at the museum.',c=>{c.f.ch12_model='museum';c.rep('nubian',8);},'He practises the first slide on you. It shows a very large wheel chock.'),
                        choice('Leave the model with his family.',c=>{c.f.ch12_model='family';},'His great-granddaughter sends a drawing of a bird wearing a hard hat.')
                    ]})),
            story('boat','The boat that came back',
                task('net','Identify the knots on an abandoned line.','The net mender recognises a cross. “Idris ties every tenth one like that. His boat disappeared last week.”'),
                task('hill','Bring the stolen skiff home.','A row of empty petrol cans bobs under the gunwale. The men who borrowed the boat have gone.',{game:['sail','Against the wind','Take the skiff back across the chop.'],do:gain('Idris’s spare key',1450),after:'The owner gives you 1,450 EGP and a spare key for your next visit.'})),
            story('song','The other verse',
                task('deck','Ask Fatma for her mother’s song.', 'You catch every word this time. She teaches you the verse her brothers always left out.',{when:c=>nob(c)>=3&&onLake(c),game:['echo','Hands on the chair','Repeat the pattern she taps out.']}),
                task('raft','Sing it back without the recorder.', 'Fatma taps the last beat on the arm of her chair and looks out across the water.',{when:onLake,do:c=>{c.rel('nour',20);c.rep('nubian',25);},after:'“Again.” A second voice joins you. For the last verse she carries it alone.'})),
            story('slate','Nobody went on Friday',
                object('school','Follow the last clue through the old school.',c=>({museum:'An extra roof behind the playground, just as the model maker drew it.',ministry:'Two sets of hinge holes at one address. The double tag was right.',keep:'The bolts for the bell run along a second wall.'}[c.f.ch11_philae])+' Idris holds the net clear.',{
                    when:c=>firstDive(c)&&!!c.f.ch11_school,game:['dig','The second classroom','Clear the back of the slate.'],
                    do:c=>{c.f.ch12_pitch=true;c.give('School pitch drawing');},after:'Friday. No lessons. A football pitch. Two columns of names. The goalkeeper has made one goal nearly twice as wide as the other.'})),
            story('pupil','The last lesson',
                task('school','Copy the letters on the front of the slate.','A pupil drew pictures beside every letter. A little boat beside a familiar word for wind.',{when:c=>!!c.f.ch12_dive,
                    game:['echo','A slate under water','Follow the strokes.'],do:c=>{lesson(c,Math.min(3,nob(c)+1));c.give('Ballana alphabet');},after:'The tender corrects your last stroke. You have written the word for a sail instead.'})),
            story('markers','The other address',
                task('chart','Ask about the unnamed lane on the chart.',c=>(c.f.ch9_homes==='public'?'The draughtswoman has a print of Second Left at the Mango Tree over her desk. “That’s what we need here.”':'The draughtswoman knows about the private album in Qurna. “How did you keep their addresses off the public sheet?”')+' The residents have asked for a second map, one that shows how to get from house to house.',{
                    when:c=>!!c.f.ch9_homes&&!!c.f.ch12_dive}),
                object('net','Find out where the lane met the nets.', 'A strip of green thread runs from one house to the next. The mender tells you where it used to snag on an old fig tree.',{
                    game:['mosaic','Outside the houses','Follow the green thread to the landing.']}),
                task('chart','Mark the stop for the boatman.', 'The label says “Family use”. The second copy has a space for the boat stop but no houses.',{
                    options:[
                        choice('Put the turning on the public copy.',c=>{c.rep('nubian',12);c.f.ch12_lane='turn';},'Tomorrow’s crew can turn at the green marker. They leave you the first ferry ticket.'),
                        choice('Mark only the landing.',c=>{c.rep('nubian',8);c.f.ch12_lane='landing';},'The boatman rings ahead. A family comes to the landing to meet him.')
                    ]})),
            story('lost','The lost block',
                object('cistern','Check the last photograph from the cistern.', 'A spray of little marks disappears behind one of the blocks. Something in the last frame is reflecting the flash.',{
                    when:c=>c.has('Cistern contact sheet'),game:['photo','Behind the block','Read the faint signs beside the glint.']}),
                task('qasr','Help the guard match the piece to his survey.', 'A field number on the back of a Meroitic bronze. On the day the superintendent counted the pieces, two of them were stuck together.',{
                    game:['trace','The second bronze','Find the duplicate field number.'],do:c=>{c.give('Meroitic bronze record');c.train('hieroglyphs',60);},after:'The survey diver adds the number to the recovery list. The guard puts your photograph under glass.'})),
            story('island','The hill above the lake',
                object('hill','Free a loose tile from the rock pool.','An ibis has made a nest of fishing line. Under it the triangle of green turns into the prow of a boat.',{game:['climb','Above the waterline','Follow the pale shelves.'],do:gain('Keeper tile X'),after:'A painted hilltop before the flood, green with date palms.'})),
            corrections()
        ]
    });
    // The mountain road and the copy route solve the same problems in
    // different places. The copy route never reveals a Sinai map or enrols
    // the player retroactively in a mountain household.
    const copyRoute=c=>!!c.f.ch13_bypass;
    const either=(high,low)=>c=>copyRoute(c)?low:high;
    const beforeDawn=c=>!c.f.ch13_climb&&!c.f.ch13_column_pledges;
    const byPhone=c=>copyRoute(c)||(c.f.miriam_state==='keeper'&&!c.f.ch11_van);
    const withParty=(c,k)=>{
        const f=c.f;
        if(f[k+'_dead']||f.claimed===k&&(f.ch13_missing||f.claim_lost))return false;
        if(k==='amira')return reader(f)&&c.rel(k)>-10;
        if(k==='youssef')return freeJoe(f);
        if(k==='nour')return f.ch11_nour&&c.rel(k)>=20;
        if(k==='lena')return f.lena_defected;
        if(k==='miriam')return f.miriam_state==='saved';
        if(k==='karim')return f.ch9_gebali_heir==='karim'&&c.rep('gebali')>=20;
        return k==='radwan'&&f.radwan_path==='honest';
    };
    function findMiriam(c,success){
        const f=c.f;
        f.miriam_wish=f.ch8_miriam==='stay'?'keeper':'saved';
        if(success){
            f.miriam_state=f.miriam_wish;f.miriam_taken=false;c.rel('miriam',12);
            return;
        }
        f.ch13_missed=true;
        if(f.claimed==='miriam'){
            f.ch13_coat=true;f.miriam_state='lost';f.miriam_taken=false;
        }else if(c.rel('miriam')>=20||f.ch8_wael){
            f.miriam_state='captive';
        }else{
            f.miriam_state='dead';f.miriam_taken=false;
        }
    }
    function weighing(c,back){
        const f=c.f;f.ch13_missing=!back;f.ch13_weighed=true;
        if(f.claimed==='miriam')f.miriam_state=back?f.miriam_wish:'lost';
        if(back)c.rel(f.claimed,6);
    }
    function key(c){
        const f=c.f;f.ch13_key_source=copyRoute(c)?'squeeze':'serabit';f.vasse_has_key=copyRoute(c);
        c.give('First Letters impression');
        c.note('The Lady','The second impression fits the Philae plate. I traced the outline in pencil as a spare.'+(copyRoute(c)?' The survey print went out twice. Vasse has the other copy.':' The signs were read by sound.'));
    }
    function lena(c){
        const f=c.f,n=c.rel('lena');
        f.lena_choice=n>=50?'defect':n<0?'betray':'neutral';
        f.lena_defected=n>=50;
        if(n<0){
            f.ch13_theft=f.bc2_book_opened?'book':'key';
            c.give(f.bc2_book_opened?'Book of Thoth':'First Letters impression',-1);
        }
    }
    function road(c,won){
        const f=c.f;f.ch13_recovered=won;
        if(won)c.give(f.ch13_theft==='book'?'Book of Thoth':'First Letters impression');
        else if(f.ch13_theft==='book')f.vasse_has_book=true;
        else{f.vasse_has_key=true;f.ch13_key_lost=true;}
    }
    function replies(c){
        const f=c.f,p=c.pledges(),lines=[];
        if(p.includes('field'))lines.push(f.ch4_mahrous?
            (f.ch10_qufti_copy?'Mahrous calls out the first twenty. The aunt in Quft finishes the forty.':'Mahrous counts all forty into the phone.'):'In Quft a woman reads the count of seventy. She leaves the line for the witness blank.');
        if(p.includes('river'))lines.push(f.ch11_philae==='museum'?'The registrar asks who should answer requests to see the river catalogue.':f.ch12_memory?'The family has the first copy of the walk. A folding chair scrapes on deck.':'A voice from the lake. “We can look after the list as well as the books.”');
        if(p.includes('readers'))lines.push((!f.amira_left&&c.rel('amira')>=50?'Amira':'Bishoy')+' circles a word in red. “I’ll vouch for my reading. If you want me to vouch for yours, send me the page.”');
        return lines.join('\n\n')||'Nobody answers. You fold the page and put it back in your pocket. There’s room on the other side.';
    }
    function ring(c){
        const f=c.f;
        const who=withParty(c,'amira')?'Amira':f.radwan_path==='honest'?'Radwan':
            f.ch9_gebali_heir==='mahmoud'&&c.rep('gebali')>=20?'Hagg Mahmoud':c.rep('keepers')>-10?'Sitt Meret':null;
        return (who?who+' gets through on the second try. “Vasse is at Giza.”':'The morning news shows a Foundation truck backing up to the floodlit fence. Vasse gets out of the passenger seat.')+
            (f.vasse_has_book?' Two men unload a case just long enough for the cedar box.':f.vasse_has_key?' A photograph of the lock is clipped to a survey board.':'')+'\n\nThe road home is open.';
    }
    const mount=[
        ['post','Guide post','station','Sheikh Mousa','Bread board','The last piece of bread is split in two and set aside for the returning guides.','“Watch the goats if you want to find a path. Follow me if you want to come back down.”'],
        ['garden','Wadi orchard','garden','Orchard keeper','Stone channel','A slim channel runs through the garden wall and ends at the roots of an almond tree.','“Water is a guest. Show it where to sit.”'],
        ['wall','Wadi Mukattab','ruin','Valley guide','Handprints','High on the wall a hand fashioned from small engraved strokes reaches towards a camel.','“Different scripts, same favourite rock.”'],
        ['camp','Coastal works','camp','Night mechanic','Vehicle docket','Two departure times beside one vehicle. The pencil line between them has been rubbed out.','“The night shift changes when the lamps go round.”'],
        ['library','Monastery library','archive','Father Bishoy','Pupil’s letter','A late copy of an earlier letter. The copyist recorded the date of his own work.','“I was a chemist. Now I work with compounds of a different kind. That was a joke.”'],
        ['bush','Monastery garden','shrine','Gardener','Cut stem','The bramble held by tradition to be the Burning Bush grows against the wall. A small branch has been cut.','“A cutting has roots long before it looks alive.”'],
        ['lab','Bishoy’s laboratory','workshop','Manuscript assistant','Ink samples','Test swatches, each mounted beside a dated specimen and a clean piece of paper.','“We can give you a range. If you want a day and a month, try the calendar.”'],
        ['bind','Laundry stair','house','Bookbinder','Boarding case','Tiny stitches hold one leather hinge in place. The repair has lasted longer than the original lid.','“The best guards are made of the thinnest paper.”',c=>!!c.f.ch7_proof&&beforeDawn(c),'The laundry is shut. A spool of thread rests on the sill.'],
        ['pillar','Hathor court','temple','Jebeliya guide','Broken pillar','A deep crack runs from the first band of inscription to the base. The shadow cuts it in two.','“When there are two stars over that rock the cold comes down all at once.”'],
        ['ledge','Serabit track','cave','Turquoise miner','Stone lamp','A worked cup of stone still carries a line of dark soot.','“Keep to the pale rock. The green crumbles.”'],
        ['mine','Lady’s gallery','cave','Mine surveyor','Miner’s signs','An ox head, a house and water. The pictures are standing in for sounds.', '“Read what the miner would say first.”',c=>!!c.f.ch13_plateau,'Loose rock. Take a guide up the Serabit track first.'],
        ['road','Monastery road','tower','Road keeper','Roadside shrine','Long marks end where tyres met the soft shoulder and a camel path begins.','“The jeep has to take the long way round.”'],
        ['guest','Guest house','hotel','Guest master','Travel case','The man with the bookbinder’s needle repaired this hinge before the kettle boiled.','“You’re welcome to wait for the bus here.”'],
        ['gear','Mountain stores','market','Equipment clerk','Canvas harness','A separate test certificate is stitched to every harness.','“I need a name for every belt.”'],
        ['summit','Steps of Repentance','shrine','Summit guide','Sheltered niche','A few folded letters have been wedged in a dry place beneath a rock.','“Leave a hand free for the way down.”'],
        ['end','Eastern convoy','port','Bus driver','Windscreen map','A pencil route runs down past the old mines, through the tunnel and west to Giza.','“No luggage in the aisle, even if it’s priceless.”']
    ];
    const west=[
        ['post','Aswan freight','station','Dispatch clerk','Transfer docket','The carbon copy catches a number missed on the top sheet. A coastal registration.','“The other half goes to the driver. In theory.”'],
        ['garden','Granite terrace','garden','Terrace gardener','Irrigation map','The terrace used to carry a row of fruit trees. A root is growing through a discarded clay pipe.','“The wall is older than any of us. The leak is new.”'],
        ['wall','East bank quarry','ruin','Stone carver','Haulage marks','A six-fingered hand on the guide stone. A thumb on each side, so nobody loses the way back.','“You have to read it from the road.”'],
        ['camp','Loading bay','camp','Ramp operator','Pedestrian gate','The bottom of the wicket has been filed down to clear the ramp.','“Leave the gate clear for the next shift.”'],
        ['library','Dispatch archive','archive','Map clerk','Rail manifest','A charred edge runs from the date to the freight stamp. The negatives went north to Luxor.','“One receipt shows what we sent. The other shows what came back.”'],
        ['bush','River nursery','shrine','Nursery worker','New shoots','An old fig tree’s root system goes beneath the road. It sprouts new leaves on the opposite bank.','“We grow the shade first.”'],
        ['lab','Glass plate store','workshop','Lab attendant','Plate sleeves','The first negative is mounted with its shiny face against the caption. The image runs backwards.','“You have to turn it over to read the numbers.”'],
        ['bind','Drying room','house','Registrar','Film dryer','Each turn of the handle feeds one more strip through the soft wooden rollers.','“Don’t touch the shiny side.”',c=>!!c.f.ch8_study&&beforeDawn(c),'The contact prints are back in cold storage.'],
        ['pillar','Ferry steps','port','Boatman','Brass bollard','Fresh rope marks. Somebody tried to leave a boat tied here overnight.','“The steps go a long way down this time of year.”'],
        ['ledge','Luxor print office','archive','Survey clerk','Packing board','A green board to protect the print, with a little window for the lot number.','“One print can go out with you. The original stays here.”'],
        ['mine','Survey darkroom','workshop','Print technician','Backlit negative','The film records every tear in a sheet of soft paper stamped 1905.','“Emulsion towards the glass.”',c=>!!c.f.ch13_plateau,'The technician needs a docket from the print office.'],
        ['road','Service road','market','Fruit seller','Crushed crate','A tyre track cuts a neat diagonal through the oranges.','“You can get through to the quay behind the bakery.”'],
        ['guest','Luxor landing','port','Night porter','Tea glass','A scrap of paper is tucked beneath a glass to steady it on the table.','“First boat north in twenty minutes.”'],
        ['gear','Rescue shed','workshop','Equipment clerk','Webbing belt','A name tag on the webbing has been unpicked and stitched on again.', '“Take one for a friend. Sign the book.”'],
        ['summit','Hathor foredeck','boat','Captain Ramzi','Coils of rope','A cat has made a perfect circle of herself between two coils of rope.','“We can stay tied up till you’ve read everything.”'],
        ['end','Northbound train','station','Conductor','Journey board','Three changes of platform and a handwritten correction to the time.','“There’s a luggage van behind the last carriage.”']
    ];
    const ridge=[
        task('post',either('Meet Sheikh Mousa at the guide post.','Check the transfer docket at Aswan freight.'),c=>copyRoute(c)?
            (c.f.ch9_squeeze?'The clerk identifies the stamp on your envelope.':'A delivery list shows a contact print of the missing half went to Luxor.')+' “Listen. There’s a new line on the vehicle manifest.”':
            (c.f.ch13_herd?'“The goat you brought back has eaten your permit.” Mousa produces a second copy.':c.rel('bishoy')>=30?'“Father Bishoy left you a message. Two words. Bring coffee.”':'“Someone in the west said you knew how to accept bread.” Mousa breaks a loaf between you.')+' The library is open this morning.',{
            do:c=>{if(!copyRoute(c))watch(c,8);},after:either('A novice opens the reading room. You hear Bishoy laughing before you see him.','The duplicate is in the dispatch archive. The top copy has already gone north.')}),
        object('library',either('Compare the pupil’s letter in the monastery library.','Reconstruct the duplicate at the dispatch archive.'),either(
            'A pupil wrote this letter after the flight from Alexandria. A copyist dated his own work two centuries later. Beside the words “house of the goddess” someone has pencilled “underwater” in modern Arabic.',
            'A second sheet has stuck to the back of the manifest. The 1905 paper squeeze went to the Luxor survey office for photography. The corner with the address is missing.'),{
            options:[
                choice('Ask Bishoy to read the line.',c=>c.rel('bishoy',10),'“One half in the house of the goddess. One where miners wrote to the Lady, in letters before letters.” He taps the map. “Serabit.”',c=>!copyRoute(c)),
                choice('Read it in Coptic.',c=>{c.give('Pupil’s transcript');c.rel('bishoy',12);},'“You got to the miners before I did.” Bishoy circles Serabit el-Khadim.',c=>!copyRoute(c)&&(c.skill('coptic')>=3||c.f.ch8_coptic),['translate','The later copy','Follow the pupil’s directions.',['where miners','wrote to the Lady','in letters','before letters']]),
                choice('Match the loose docket to the manifest.',c=>c.give('Freight carbon'),'The receiving clerk signed twice. A second copy went to the Vasse Foundation.',copyRoute,['trace','Transfer docket','Look for the matching tear.'])
            ]}),
        task('camp',either('Get Miriam out of the coastal works.','Intercept Miriam’s transfer at the loading bay.'),c=>(c.f.ch8_wael?'Wael has marked the right vehicle in chalk.':c.f.ch12_plate?'The transfer number matches the one Lena wrote in the dust.':c.has('Charter photograph')?'The charter number on the manifest matches your photograph at Abu Simbel.':c.rel('lena')>=30?'An unsigned message identifies the van.':'One driver’s docket carries Miriam’s initials.')+
            ' The guard steps away. The side gate is open. If they move her again you may lose her.',{
            when:c=>!!c.f.miriam_taken,options:[
                choice('Reach the van under cover.',c=>findMiriam(c,true),'A hand with a burn scar slides through the gap. “I nearly had that lock. Give me another year.”',null,['stealth','The side gate','Pass the sweep of the yard lamps.']),
                choice('Send the driver to the wrong gate.',c=>findMiriam(c,true),'She walks out between two men sent to look for her. “I ought to be offended.”',c=>c.f.ch8_wael||c.f.ch10_qufti_copy||c.f.ch12_plate||c.has('Charter photograph'),['trace','Two loading orders','Separate the two sets of instructions.']),
                choice('Leave her. Let the transfer go.',c=>findMiriam(c,false),c=>c.f.ch13_coat?'An empty coat is caught on the gate. Wet tracks lead out of the yard.':c.f.miriam_state==='captive'?'She tries the latch once more before they drive off. Vasse’s manifest lists one reader for Giza.':'A driver loses control on the turn. The rescue crew works until dawn. The doctor returns her watch and asks who should call her father.')
            ]}),
        task('guest',c=>copyRoute(c)?'Take Miriam’s call at the landing.':byPhone(c)?'Take Miriam’s call at the guest house.':'Meet Miriam at the guest house.',c=>c.f.miriam_state==='keeper'?(c.f.ch11_van?'“When I got in that car I meant to stay for an hour. Then they took my phone. I want the next hour to be mine.”':'Miriam holds the phone up to the little window of the hall in Minya. “I’m getting rather attached to that tree. I’d like to know what it’s called.”'):'“My father keeps ringing. I’m going to let him tell me how he fixed the boiler. Every last nut.”',{
            when:c=>['saved','keeper'].includes(c.f.miriam_state),who:'Miriam Hale',options:[
                choice('“Where do you want to be tomorrow?”',c=>c.rel('miriam',12),c=>c.f.miriam_wish==='keeper'?(c.f.ch11_van?'“Back with Meret. This time the key stays in my pocket.”':'“Here with Meret. The key’s still in my pocket.”'):'“Home first. Then there’s a wall at Giza I need to show you.”'),
                choice(c=>byPhone(c)?'Send her the field notes.':'Give her the field notes.',c=>{c.f.ch13_margin=true;c.rel('miriam',6);},c=>byPhone(c)?'“Where’s the rest of the story?” You turn the notebook towards the camera. “Oh good. You left room.”':'“Where’s the rest of the story?” She turns the whole notebook over. “Oh good. You left room.”')
            ]}),
        task('pillar',either('Follow the tracks to the broken pillar.','Follow the wet footprints to the ferry steps.'),c=>(c.f.claimed==='youssef'&&c.f.youssef_state==='jailed'?'A frantic message from the guard. The cell is locked. A line of wet prints leads out. ':c.f.ch13_coat?'The footprints from the empty coat reach the place she drew for you. ':c.f.claimed==='miriam'&&byPhone(c)?'A wet footprint forms beside the phone. Nobody can reach Miriam. ':'The last person on watch has counted twice. '+names[c.f.claimed]+' is missing. ')+
            (copyRoute(c)?'On the steps a mooring line slips free. The launch is drifting out.':'The tracks cross the rock in a straight line. They end at the broken pillar from the drawing.'),{
            when:c=>!!c.f.claimed,game:c=>copyRoute(c)?['rescue','The loose launch','Reach across from the steps.']:['climb','The wet track','Follow the prints to the ridge.'],
            do:c=>{c.f.book_pull=82;},after:'A familiar figure turns to look straight past you. Someone you cannot see has begun to count.'}),
        object('pillar','Give them time to answer.',c=>c.f.ch10_request?'You know what they asked you to remember.\n\n'+c.f.ch10_request:'The drawing is in your pocket. A mark beside the steps. Two small dots beside the broken pillar.',{
            when:c=>!!c.f.claimed,who:c=>names[c.f.claimed],options:[
                choice('Repeat their words and wait.',c=>weighing(c,true),c=>'“I remember saying that.” '+(c.f.youssef_state==='jailed'&&c.f.claimed==='youssef'?'The guard sits with him and offers his blanket. The order still stands.':'A cold hand takes yours. A voice in the dark keeps counting.'),c=>!!c.f.ch10_request),
                choice('Read back the directions. One step at a time.',c=>weighing(c,true),'The counting falters. “Wait. Go back to the part where we come home.”',null,['echo','The way back','Follow the pattern they left for you.']),
                choice('Let go and follow the other voice.',c=>weighing(c,false),'A wet footprint appears on the page where the water gate should be. Nothing else comes back.')
            ]}),
        task('ledge',either('Climb the Serabit track to the mine.','Request the 1905 impression in Luxor.'),c=>copyRoute(c)?
            (c.f.ch9_squeeze?'Your envelope fits the outline on the packing board.':'The safe is out of reach. The survey clerk produces an earlier contact sheet.')+' A light table is free in the next room.':
            'The plateau is the colour of old pennies. Mouths of turquoise mines open where the cliffs turn green. The miner points up. “Hathor, Lady of Turquoise.”',{
            game:c=>copyRoute(c)?['trace','The old address','Match the archive number to the board.']:['climb','Lady of Turquoise','Find the miner’s steps.'],
            do:c=>{c.f.ch13_plateau=true;},after:either('Behind the temple, a row of signs continues into the mine.','The clerk gives you the docket and switches on the red light.')}),
        object('mine',either('Set the miners’ signs in the Lady’s gallery.','Match the torn corners in the darkroom.'),either(
            'The miner drew a house. Say the name of the thing. Keep its first sound. Now the house stands for a consonant. Your copy of the dedication reads “to the Lady”. L, B, a catch in the throat, L, T.',
            'The contact print is reversed. A lost corner of the paper will line up with a crack in the glass if you turn the negative over.'),{
            game:c=>copyRoute(c)?['mosaic','Reversed negative','Fit the pieces around the crack.']:['translate','Letters before letters','To the Lady • L, B, breath, L, T',['L','B','’','L','T']],
            do:key,after:c=>copyRoute(c)?'You trace the last line and fit the result to your plate. The clerk looks at the delivery list. “I should tell you, there was a second order.”':'The inscription reads l-b’lt. The outline behind it matches the other edge of the Philae plate. You press soft paper into the opening.'}),
        task('guest',either('Check the guest house for Lena’s reply.','Look under the tea glass at the landing.'),c=>(c.f.ch3_lena_freed?'For a moment you remember the weight on the rope in Alexandria.':c.f.ch3_rescue==='late'?'You rub the places where the rope cut your hands in Alexandria.':'You remember the sound of stone settling in the shaft at Alexandria.')+'\n\nThe glass on the table is still warm.',{
            verb:'Turn the glass over.',do:lena,after:c=>c.f.lena_choice==='defect'?'Lena walks in with both hands open. Her pistol is already on the table, magazine out. “I’m done. Will you take a statement?”':c.f.lena_choice==='neutral'?'Two lines on the back of the bill. “Bavaria. Don’t write.” Her car is gone.':'The bag at your feet is lighter. Lena has the '+(c.f.ch13_theft==='book'?'Book':'impression')+'. Through the window you see the tail lights.'}),
        task('guest','Take Lena’s statement.','“The orders came from him. The men heard them from me. Write that bit down.” She pushes the page towards you. “I’d like to see an ordinary lake again.”',{
            when:c=>c.f.lena_defected,who:'Lena Brandt',options:[
                choice('“I’d like to see that lake with you.”',c=>{c.f.rom_lena=true;c.give('Lena’s statement');},'“Good. I’m not driving.” She takes your hand with the one that has ink all over it.',c=>c.rel('lena')>=80),
                choice('“You can make the introduction tomorrow.”',c=>{c.give('Lena’s statement');c.rel('lena',6);},'She texts the men still on duty. Three read receipts arrive before she puts the phone down.')
            ]}),
        task('road',either('Catch the jeep on the monastery road.','Follow the service car along the quay.'),c=>'The driver is waiting for a barrier. '+(copyRoute(c)?'You can cut across the market behind the bakery.':'The animal track cuts out a long bend. A rider holds a spare rein towards you.'),{
            when:c=>c.f.lena_choice==='betray',options:[
                choice('Take the shortcut.',c=>road(c,true),'The strap catches on the barrier. You lift the bag clear. She leaves without looking back.',null,c=>copyRoute(c)?['chase','Between the stalls','Get to the crossing on foot.']:['drive','The wadi','Cut across the bend.']),
                choice('Let her go.',c=>road(c,false),c=>c.f.ch13_theft==='book'?'The Foundation now has the Book.':'You have the Philae plate and your pencil copy. The Foundation has the impression.')
            ]}),
        task('gear','Check the rescue gear before the dawn watch.',c=>(c.f.ch9_gear?'You still have the Qurna harness. ':'')+'There is a spare belt in the rack. Anyone going down the shaft can collect one here. You can arrange extra sets before you leave.',{
            options:c=>[...['amira','youssef','lena','nour','miriam','karim','radwan'].filter(k=>withParty(c,k)).map(k=>
                choice('Fit a belt for '+names[k]+'.',v=>{v.f.ch13_gear=[k];},'The clerk writes the name on the certificate.')),
                choice('Put the spare in the crew box.',v=>{v.f.ch13_gear=[];},'There is a small green light next to the seal.')]}),
        task('summit',either('Begin the night climb up the steps.','Take the last watch on the Hathor.'),either(
            'The guide sets off at two. Anyone catching the monastery bus must leave now. A row of hand lamps rises above you in the darkness. Far below, the first house light goes on.',
            'The registrar puts the negatives away at two. Ramzi lays a folded blanket on the deck and sits facing east. The shore lights make a second river.'),{
            game:c=>copyRoute(c)?['stars','First watch','Take a last bearing from the boat.']:['climb','Steps of Repentance','Climb towards first light.'],
            do:c=>{c.f.ch13_climb=true;watch(c,2);c.pass(180);},after:c=>c.f.ch12_envelope?'You lay out a goal and send Fatma the photograph. One word comes back. “Wider.”':'The first sunlight touches your hand. You lay out the day sheets.'}),
        object('summit','Lay out the corrections. Ask who holds a copy.',c=>'The phone keeps slipping off the blanket. A folded menu holds it in place.\n\nCairo · '+({byline:'approved bylines',initials:'initials only',sealed:'account sealed'}[c.f.ch2_credit]||'see first account')+
            '. Philae · '+({museum:'museum catalogue',ministry:'national register',keep:'private check'}[c.f.ch11_philae]||'first draft')+'. Martha’s correction is certain. The fare remains open.\n\n“If I take this down there and I don’t come back up, who else has it?”',{
            verb:'Check the replies.',do:c=>{c.f.ch13_replies=true;c.note('Who holds a copy?',replies(c));},after:replies}),
        task('end','Answer the last call before Giza.',ring,{verb:'Set out for the plateau.',do:c=>{c.f.ch13_complete=true;c.f.ch13_column_pledges=c.pledges();}})
    ];
    const summitTalk={
        amira:['“I keep trying to decide what to wear to work on Monday. Every time I get as far as shoes I remember I might not have a job.”','“Wear the ones you can run in.”','She puts her heels back in her bag.'],
        youssef:['“If you should see a very beautiful young woman at the gate tomorrow, do not say she looks like me.”','“Samah?”','“Samah would have my ears. My eldest. She’s bringing the food.”'],
        miriam:['“I’ve had one good idea in the past month. I wish I’d had it sooner.”','“Which one?”','“I wrote an address on the outside of my notebook. Yours.”'],
        nour:['“I used to think a place went away once the last person who remembered it died.”','“What changed?”','“My little cousin can walk down our old street. She’s nine.”'],
        lena:['“There are six people left on the day team. I hired all of them. Two can’t swim.”','“Tell them about the shaft.”','“I just did. One rang back to ask if I was all right.”']
    };
    const equip=c=>['lena','karim','radwan','amira','miriam','nour','youssef'].filter(k=>withParty(c,k)&&!(c.f.ch13_gear||[]).includes(k));
    function common(){
        return [
            story('belts','Spare harnesses',
                object('gear','Check the certificates on the spare sets.', 'The clerk can release the rescue stock if you test it first. There’s time for one more field check.',{
                    when:c=>Array.isArray(c.f.ch13_gear)&&!c.f.ch13_complete&&equip(c).length>0,
                    options:c=>equip(c).map(k=>choice('Test one for '+names[k]+'.',v=>{v.f.ch13_gear.push(k);v.pass(40);},'Two small marks on the tag. The belt is safe.',null,['scale','Weight test','Set an even test load.']))
                })),
            story('crewkit','A second order',
                task('gear','Order spare belts for the rescue party.', 'A certified box of harnesses sits behind the counter. The crew can fit them before departure.',{
                    when:c=>Array.isArray(c.f.ch13_gear)&&!c.f.ch13_complete&&equip(c).length>0&&(c.f.ch9_gear||c.money>=equip(c).length*1000),
                    options:c=>[choice(c.f.ch9_gear?'Trade the Qurna harness for crew gear.':'Buy the remaining sets. '+equip(c).length*1000+' EGP.',v=>{
                        const list=equip(v);if(v.f.ch9_gear){v.f.ch9_gear=false;v.give('Rescue harness',-1);}else v.money-=1000*list.length;v.f.ch13_gear.push(...list);
                    },'The clerk sends the equipment van ahead. Each harness has its owner’s name.')]})),
            ...Object.keys(summitTalk).map(k=>story('last_'+k,'Before sunrise • '+names[k],
                task('summit','Spend a moment with '+names[k]+'.',summitTalk[k][0],{
                    when:c=>c.f.ch13_climb&&!c.f.ch13_replies&&withParty(c,k),who:names[k],verb:summitTalk[k][1],do:c=>c.rel(k,8),after:summitTalk[k][2]}))),
            story('mile','The last milepost',
                object('post','Read the message from the supply driver.',c=>c.f.ch6_boy==='carried'?'On the back of a photograph Hamdi has written “I walked this bit for you.” The road runs to a milestone with no number.':'You recognise the call sign of the truck that went back for Hamdi. A photograph of him in the passenger seat. A broken milepost. “Next time we might miss somebody.”',{
                    when:c=>!!c.f.ch6_boy&&!c.f.ch13_complete,after:'A second print shows the next marker on the salt road. The dispatcher needs both locations to place a water tank.'}),
                task('road','Match the broken marker to a road book.', c=>c.f.ch6_bike?'Hamdi’s sketch of the bakery route gives you the distance from the last turning.':'A supply run takes twenty minutes longer on the way out, when the tank is full.',{
                    game:c=>c.f.ch6_bike?['mosaic','The bread route','Work back from the bakery.']:['trace','Full and empty','Compare the recorded distances.']}),
                task('post','Give the dispatcher the new location.', 'The office has enough money for one tank now. The second one has to come from donations.',{
                    options:[
                        choice('Call the caravan about the second tank.',c=>{c.rep('bedouin',10);c.rel('salem',6);},'Salem agrees to top up a second tank. A thumbprint and Hamdi’s first name go on the maintenance form.'),
                        choice('Buy a second tank. 2,000 EGP.',c=>{c.money-=2000;c.rep('bedouin',20);},'The first photograph arrives that afternoon. Hamdi is standing between the tanks in the shade.',c=>c.money>=2000)
                    ]})),
            story('departure','The last orders',
                object('camp','Look at the second entry in the dispatch book.', c=>c.f.ch8_medical_file?
                    'The clinic code from Minya appears beside the last order. Somebody has requested a wheelchair at Giza.':'A requisition for portable oxygen and a chair. The patient has added a word in his own hand. “Folding.”',{
                    when:c=>!c.f.ch13_complete,game:['trace','The patient','Compare the two requests.']}),
                task('post','Decide who should see the order.',c=>c.f.ch7_alexander==='sell'?'A familiar buyer has a standing order for anything with the Foundation stamp. He gets a busy signal.':c.bg==='journalist'?'Claire has a full column to fill tonight. “Do we have enough to run it?”':'The duty clerk asks for a name to put on the envelope.',{when:c=>!c.f.ch13_complete,
                    options:[
                        choice('Send the medical details only to the doctor.',c=>{c.f.ch13_patient='private';c.rep('keepers',6);},'A doctor at the plateau calls for one more ambulance.'),
                        choice('File the invoice without the diagnosis.',c=>{c.f.ch13_patient='public';c.rep('ministry',6);},'A foundation driver agrees to speak about the flight in return for anonymity.')
                    ]}))
        ];
    }
    const highStories=[
        story('escort','Before the checkpoint',
            task('post','Help Mousa find the last goat.',c=>c.f.ch13_herd?'The permit has survived the journey. A very small culprit is eyeing the new one.':'Mousa shows you a bell with a split strap. “She always gets through to the public side.”',{game:['chase','The last kid','Bring her back from the busy road.']}),
            task('garden','Reunite the herd at the water trough.', 'The young goat stops at the sound of the bread oven. Mousa breaks the new loaf and offers it to you.',{verb:'Share a meal with the guides.',do:c=>{c.rep('bedouin',15);c.train('desert',65);},after:'Someone has kept a place for you under a tree. The goat gets the crumbs.'})),
        story('bush','The missing cutting',
            object('bush','Inspect the clean cut on the bramble.','A trail of damp tissue leads from the wall towards the orchard.'),
            object('garden','Find the missing branch among the saplings.','A clipping in a jar. The orchard keeper takes the tissue off. “He said it was from the hotel.”',{game:['dig','The borrowed cutting','Lift the roots without tearing them.']}),
            task('bush','Return the cutting.','“We’ll plant it here. Come back in a year and tell me which end you saved.”',{do:c=>{c.rel('bishoy',10);c.train('coptic',50);},after:'A little boy adds the date to a label beside the jar.'})),
        story('leaves','The lost leaves',
            task('library','Ask Bishoy about the unexamined box.','“In 1975 there was a whole room of pages to go through. Today I’m asking you to manage a box.”'),
            object('library','Identify a second hand in the margins.','The writer is trying to imitate the librarian. A single backward stroke gives the game away.',{
                game:['trace','A pupil’s copy','Find the practice strokes.'],do:c=>{c.give('Petamun’s teaching letter');c.train('greek',80);c.train('coptic',80);},
                after:'“Omit the title if you must. Keep the name of the person to whom I am writing.” Bishoy underlines the last eleven words.'})),
        story('water','The high orchard',
            task('garden','Help water the almond trees.','“I can hear the spring at night, but nothing reaches the little trees.” He hands you a flat stone.'),
            object('garden','Repair the broken channel.','Two stones have slipped down and wedged together. You free one with the heel of your hand.',{
                game:['mosaic','Orchard water','Join the channel to the roots.'],do:c=>{c.rep('bedouin',12);c.give('Dried apricots',3);},after:'A line of wet soil traces the wall. The gardener insists you fill both pockets.'})),
        story('valley','A rock full of names',
            task('wall','Ask the guide which hand is oldest.','“Some days, mine.” He has a set of annotated photographs. The tenth is missing.'),
            object('wall','Frame the hand without hiding the camel.','The camel belongs to another century. The hand appears to lead it.',{
                game:['photo','Wadi Mukattab','Align your photograph with the other nine.'],do:c=>{c.give('Valley prints',10);c.train('hieroglyphs',70);},after:'He puts the photographs in order. “There. A whole caravan.”'})),
        story('stone','Lady of turquoise',
            task('ledge','Help the miner sort today’s offcuts.','“The green is mine. The dust belongs to everybody.” He hands you a cloth and a bowl.',{game:['dig','The green seam','Expose the turquoise edge.']}),
            task('gear','Choose a setting at the mountain stores.','The jeweller can buy it or mount it on a sliver of brass.',{
                options:c=>[...['amira','nour','lena'].filter(k=>c.f['rom_'+k]&&withParty(c,k)).map(k=>choice('Make a gift for '+names[k]+'.',v=>{v.rel(k,10);v.f.ch13_gift=k;},'The stone is cool in your hand when you pass it over.')),
                    choice('Keep a small brass pin.',gain('Turquoise pin'),'It catches the light as you turn to go.'),choice('Sell the offcut. 1,400 EGP.',gain(null,1400),'The next customer buys the stone before the jeweller can wrap it.')]
            })),
        story('ink','Bishoy’s laboratory',
            task('lab','Compare the letter’s ink to dated samples.','“I used to think the pleasure was getting an answer,” Bishoy says. “Now I rather enjoy crossing out the wrong ones.”',{game:['scale','Bishoy’s samples','Bring the samples to equal weights.']}),
            object('lab','Decide how to label the comparison.','The nearest swatches are fifty years apart. Neither matches every stroke.',{
                options:[
                    choice('Record a range and explain the limits.',c=>{c.f.ch13_lab=true;c.rel('bishoy',12);c.train('excavation',70);},'“Excellent. They’ll ask us for a year anyway.”'),
                    choice('Leave it undated for a second opinion.',c=>{c.f.ch13_undated=true;c.rel('bishoy',4);},'He writes a question mark on each sleeve and files them together.')
                ]})),
        story('guard','Before the morning bus',
            task('guest','Give the traveller the sealed proof from Siwa.', 'He holds the envelope against his sleeve while he finishes a stitch. “I told her if she took her own wedding picture she’d have to run very fast.”',{
                when:c=>!!c.f.ch7_proof&&beforeDawn(c),who:'Bookbinder',do:c=>{c.f.ch13_delivery=true;if(c.has('Folded proof'))c.give('Folded proof',-1);}}),
            object('bind','Fold a guard around the picture over the laundry.','Tiny breaks in the board line up like a row of doorways. “Her first attempt. She taught me with this.”',{
                when:beforeDawn,game:['mosaic','The paper guard','Fit the strips behind the broken boards.'],do:gain('Bookbinder’s strip'),after:'He tucks a narrow strip into your notebook. The spool is empty when the morning bus leaves.'})),
        story('eleven','The last shelf',
            task('bush','Ask about the blue door behind the garden.',c=>c.f.ch5_keeper_warning==='listen'?'“Sayed asked whether you found the way out.” The gardener lays down his shears. The door opens on a bone house, bright and perfectly swept.':'A visitor cleaning a little blue door offers you her brush. “The men in here each looked after this garden once.”',{
                when:c=>c.has('Keeper tile X')||c.f.ch5_keeper_warning==='listen'}),
            object('bush','Brush the sand from the last shelf.', 'Through a row of empty jars you can see right out into the orchard. An almond seed in a pot has two pale leaves.',{
                game:['dig','The bone house','Clear the sand around the little pot.'],do:gain('Keeper tile XI'),after:'A flowering branch on a blue tile. The gardener gives you the spare he made to fit the slot.'})),
        story('miners','The green lamp',
            object('mine','Look behind the lowest row of signs.', 'Soot spills out of a crack alongside the lamp niche. The light catches on something green.',{
                when:c=>!!c.f.ch13_key_source,game:['dig','Soot','Expose the edge of the lamp.']}),
            task('mine','Take a cast of the lamp handle.', 'A tiny handprint in the clay. Under it the maker has pressed a tool into the soft surface, making a second, bigger hand.',{
                game:['seal','Two hands','Fit the tool marks to the handle.'],do:gain('Lamp handle cast'),after:'A miner lays his hand against the cast. “Same size as my little girl’s. I’d better make a copy for her.”'})),
        story('chapel','Shelter on the mountain',
            object('summit','Find the loose letter in the niche.','A lamp winding slowly up the mountain lights the back of a folded letter. “We have enough pages for the books,” it says. “We shall need a second book for the people.”',{
                when:c=>c.f.ch13_climb,do:gain('Letter from the mountain'),after:'You tuck the photograph of the letter between two pages of your own.'})),
        ...common()
    ];
    const lowStories=[
        story('dry','A last exposure',
            task('bind','Bring Kamal’s sample to the registrar.',c=>'The registrar recognises the packing mark on the '+(c.f.ch8_study==='profile'?'paper profile.':'sample binding.')+' “Stay and turn this handle. I’ve got one more strip.”',{when:c=>!!c.f.ch8_study&&!!c.f.ch13_key_source&&beforeDawn(c)}),
            object('bind','Look behind the survey team.', 'A child passes a sheet of paper out of shot. In the last exposure another child has a hand on the shutter.',{
                when:beforeDawn,game:['photo','Behind the crew','Frame the little hand behind the tripod.'],do:gain('Last exposure'),after:'The registrar makes you a print before she puts the negatives back into cold storage.'})),
        story('post','A letter from Siwa',
            object('post','Ask who takes the post to the monastery.','A travel case repairer has left a forwarding address with the desk. His name matches the one on the sealed proof.',{
                when:c=>!!c.f.ch7_proof,verb:'Send it by registered post.',do:c=>{c.f.ch13_delivery=true;if(c.has('Folded proof'))c.give('Folded proof',-1);},
                after:'He sends word through the driver. “The picture arrived before I did.”'})),
        story('root','A garden divided',
            object('bush','Follow the fig roots to the road.','A tree has travelled further underground than its shade ever reached. A new shoot grows beside a drain.'),
            task('garden','Negotiate with the terrace gardener.','“I grow the fruit and the nursery sells it?” He looks at the shoot and scratches his head.',{
                options:[
                    choice('Split the crop between both gardens.',c=>c.rep('nubian',8),'He signs on the back of a seed packet.'),
                    choice('Divert water for another tree.',c=>c.rep('nubian',12),'A second sapling goes in on the other side of the road.',null,['mosaic','Two trees','Route the water under the wall.'])
                ]})),
        story('mirror','Who held the plate?',
            object('lab','Find the glass with the second shadow.','A glass negative has caught a hand in a mirror. A photographer with a ring on the little finger.'),
            task('ledge','Show the shadow to the survey clerk.','A woman in the next room offers you her hand. The ring belonged to her grandfather.',{
                game:['trace','A photographer’s ring','Find the matching mark.'],do:c=>{c.give('Surveyor’s print');c.rep('ministry',8);},after:'She asks that the new caption name him as an assistant. “He was still learning.”'})),
        story('fruit','The orange cart',
            task('road','Offer the fruit seller a hand.','“An expensive car, and the driver couldn’t go round one orange.”'),
            object('road','Save the unbruised fruit.','The seller has promised exactly half the good fruit to the hotel.',{game:['scale','Divide the oranges','Balance the baskets.'],do:gain('Oranges',400),after:'He pays you 400 EGP and slips in the biggest orange.'})),
        story('bell','The empty launch',
            task('pillar','Check the ferry bell.','The boatman goes twice to meet an empty launch. Someone has cut the rope to the bell and tied it to a loose rail.'),
            object('pillar','Haul the loose rail ashore.','The last ferry is coming in. The rope twitches with every ripple.',{game:['rescue','A wet rope','Lift the rail clear of the propeller.'],do:c=>{c.rep('nubian',10);c.money+=650;},after:'Two apprentices admit to the prank. The ferryman pays you 650 EGP in coins.'})),
        story('hand','The man with two thumbs',
            object('wall','Follow the six-fingered mark.','The carver puts his palm up to the drawing. “I can’t do it either.”',{game:['climb','The guide stone','Find the rock above the mark.']}),
            task('wall','Show him the second handprint.','One set points towards the quarry, the other out of it. A guide for the youngest workers.',{do:c=>{c.train('climbing',70);c.give('Two-thumb rubbing');},after:'He shows you the same sign in blue marker on his toolbox.'})),
        story('tea','First boat of the morning',
            task('guest','Take a shift on the tea launch.','“Leave the small pot with the man fixing the pump. He can’t come up here.”'),
            object('guest','Take the kettle out between the moorings.','Three pumps are being repaired. Only one mechanic has an empty cup.',{game:['sail','Tea run','Navigate the moorings.'],do:gain(null,600),after:'A whistle, a wave and six hundred pounds tucked under the lid.'})),
        ...common()
    ];
    add(13,{
        title:'Sinai',subtitle:'Letters before letters',districts:['The guide road','The monastery','Serabit','The high path'],
        intro:['Father Bishoy','A very happy monk is trying to get a signal in a lemon tree. “I have a letter from one of Petamun’s students. Sixteen hundred years to get here. You’re doing rather well by comparison.” His picture freezes. Ask Mousa for the reading room.'],
        places:mount,main:ridge,sides:highStories,
        alternate:{title:'The Luxor copy',subtitle:'The last impression',districts:['Aswan freight','East bank','The 1905 print','Luxor quay'],
            intro:['The freight window','The clerk hangs a pencilled sign saying CLOSED over the window and waves you round the back. “Here’s the torn half of the docket. Help me check that last entry first.” The launch to Luxor waits below the steps.'],
            places:west,sides:lowStories}
    });
})();
