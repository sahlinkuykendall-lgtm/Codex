// IX–XIV. People met on the banks have their own reasons to follow the survey.
// Each row uses the ordinary scene controller, including its activity rollback,
// notes, pins and save points. A leading @ means the local exhibit.
(()=>{
    const region=n=>n===113?Voyage.chapters[13].alternate:Voyage.chapters[n];
    const val=(x,c)=>Voyage.value(x,c);
    const give=item=>c=>c.give(item);
    const pay=amount=>c=>{c.money+=amount;};
    const skill=id=>c=>c.train(id,35);
    const choose=(flag,yes,a,b)=>c=>c.f['ns_'+flag]===yes?a:b;
    function scene(where,who,goal,text,flag,...ways){
        const exhibit=typeof where==='string'&&where.startsWith('@');
        return {at:exhibit?where.slice(1):where,spot:exhibit?'exhibit':'person',who,goal,text,
            options:ways.map(([result,title,reply,game,effect,needs])=>[
                title,c=>{c.f['ns_'+flag]=result;if(effect)effect(c);},reply,needs,game
            ])};
    }
    function story(n,id,title,rows,available){
        // A travelling projectionist can only be met on the first passage.
        // Other local people remain available on a return visit.
        if(['picture','interval','tow','bell','screen','guest'].includes(id)){
            const prior=available;
            available=c=>!c.local.complete&&(!prior||prior(c));
        }
        if(available)for(const s of rows)s.when=available;
        region(n).sides.push({id:'ns_'+id,title,steps:rows});
    }
    function changed(n,where,key,detail){
        const place=region(n).places.find(p=>p[0]===where),old=place[5];
        place[5]=c=>val(old,c)+(c.f['ns_'+key]?'\n\n'+val(detail,c):'');
    }

    // Luxor | A travelling projector, a garden court, a crooked game and a cold kiln.
    story(9,'picture','Six frames of rain',[
        scene('karnak','Hanan','Ask who brought the film projector.',c=>
            (({names:'Hanan checks the names in the shadow programme. “My old crew!” ',hands:'Hanan knows the thumbprints from the shadow troupe. “I’d know that crooked one anywhere.” ',silent:'Hanan heard the stories after the shadow play. “We need evenings like that here.” '})[c.f.ds_billing]||
            'A woman in blue overalls shakes your hand. “Hanan. Projectionist.” ')+'The fan rattles. “Where can I hang a sheet and try the new reel?”','wall',
            ['stable','Offer the stable wall.','“Only if the mare gets the front row.”'],
            ['cliff','Try a cliff behind the balloon meadow.','“We’ll need a longer lead.”'],
            ['stage','Borrow the shadow troupe’s canvas.','They deliver a screen to the stable with an embroidered moon.',null,give('Embroidered moon'),c=>!!c.f.ds_billing]),
        scene(choose('wall','cliff','balloon','calesh'),'Hanan','Run the test print.',choose('wall','cliff','Rain falls upwards across the cliff. Hanan squints. “Did I thread it backwards?”','Rain falls upwards across the sheet. A mare sticks her head through the doorway.'),'rain',
            ['splice','Find the bad splice.','Six reversed frames. Someone used the end of a home movie as leader.',['trace','White scratches','Compare the edges of the film.']],
            ['hand','Turn the film by hand.','A little girl skips backwards for six frames and then jumps into a river.',null,skill('investigation')]),
        scene('@office','Film viewer','Identify the landing in the six frames.',choose('rain','hand','The girl’s sandals land on a plaque.','One frame has a date scratched through the sky.'),'frame',
            ['face','Enlarge the portrait for the family.','The lab boy goes still. “That’s my aunt.”',['photo','One face','Focus on the girl at the edge of the pier.']],
            ['boat','Read the boat number.','The register puts that ferry at the Corniche. The lab boy calls his aunt.',null,give('Ferry timetable')]),
        scene('cruise','Aunt Naima','Find Naima at the berth.','“Everybody thinks I jumped in. My cousin pushed me. You can show the picture if I get to tell that bit.”','picture',
            ['family','Send the reel round the family first.','Naima seals it with a postage stamp. A forwarding address in Esna.'],
            ['crew','Invite the old ferry crew to supper.','Two retired pilots pool their tips for a projector belt.',null,pay(260)])
    ]);
    changed(9,'cruise','picture',choose('picture','crew','A length of replacement belt hangs beside three empty plates.','A page torn from the register lists the route of a borrowed film.'));

    story(9,'vine','The moving garden',[
        scene('memnon','Lamia','Meet the woman selling vine cuttings.','“They let me take six vines when we moved. We used to call the lanes by their grapes. My father can’t find his way to tea.”','vine',
            ['scent','Take the fragrant leaf.','“Follow that smell. It used to get in the washing.”',null,give('Pressed vine leaf')],
            ['path','Ask him to draw the old lanes.','His stick draws a road between two flat stones.',null,skill('investigation')]),
        scene('@wadi','Garden steps','Locate the old kitchen.',choose('vine','scent','Crush the leaf. The same peppery smell rises from a crevice.','A matching fork in the path leads to a pair of broken steps.'),'kitchen',
            ['press','Brush away the grit.','A grape press, worn thin by feet.',['dig','By the kitchen','Find the shallow bowl without scratching it.']],
            ['trough','Follow the damp line.','A watering trough still catches the dawn mist.',null,give('Trough dimensions')]),
        scene('stone','Lathe operator','Order a landmark for Lamia’s father.','“He likes to stop and run his hand round something familiar. Which shall I make?”','landmark',
            ['round','A bowl that turns under his fingers.','The bowl spins for a full minute.'],
            ['long','A narrow trough for all six vines.','Six holes, the last two joined like twins.',['mosaic','Six drips','Feed water down the runnel.']]),
        scene('village','Lamia','Set the marker in the new lane.',choose('landmark','round','Her father sets a bunch turning in the bowl.','Her father leans on the trough. “The fourth one needs shade.”'),'garden',
            ['tea','Start a tea garden here.','He takes the first order. “Tell me about your kitchen.”',null,give('Vineyard tea')],
            ['bench','Save the spot for a quiet bench.','By evening three men are quietly cheating at dominoes.',null,pay(190)])
    ]);
    changed(9,'village','garden',choose('garden','tea','Vine leaves cast little shadows in the tea glasses.','A double six is wedged in a crack in the bench.'));

    story(9,'game','The brass pigeon',[
        scene('carter','Hisham','Watch the man with three cups.','A little brass pigeon goes under a cup. You see it leave in a sleeve. A driver puts his petrol money on the middle one.','trick',
            ['warn','Kick the driver under the table.','He pulls back his hand. Hisham winks. “Your friend wants a lesson?”'],
            ['lift','Raise all three cups.','The driver snatches back his money. Hisham takes a bow.']),
        scene('calesh','Hisham','Find Hisham beside the coaches.','“This was my father’s act. He could make the bird fly. Here, you try.” A thread leads under the box.','bird',
            ['lesson','Learn his sleight of hand.','He slaps the table in delight. “Nearly!”',['echo','Three cups','Repeat the moves in order.']],
            ['box','Inspect the mechanism.','A second bird is caught in a spring.',['locks','Spring box','Free the pin below the tail.']]),
        scene(choose('bird','box','stone','memnon'),'Hisham','Help him stage a fair trick.',choose('bird','box','A new spring sends the pigeon into the rafters.','Two juice glasses and a borrowed cup. This time he lets you catch him.'),'hat',
            ['hat','Pass a hat after the show.','The driver drops in one coin and three sunflower seeds.',null,pay(160)],
            ['trade','Offer the secret for another trick.','A woman shows him how to pull a thread through glass.',null,give('Glass trick')]),
        scene('carter','Driver','Ask what makes him keep coming back.',choose('trick','warn','“You kick like his father.” He holds up a second pigeon.','“Used to be me with the cups.” He sets another pigeon beside the first.'),'double',
            ['pair','Book a double act.','They argue over top billing all the way to the bus.'],
            ['school','Offer a class for trainee drivers.','“Lesson one. Keep the petrol money in your shoes.”',null,skill('haggling')])
    ]);

    story(9,'kiln','A kiln gone cold',[
        scene('stone','Mona','Check why the glaze samples are cold.','Mona is setting blue tiles in the sun. “We got a gas bill for a month the kiln was cold.” Under her mark is a second, smaller stamp.','kiln',
            ['stamp','Copy the stamp.','It matches a souvenir stall by the berth.',null,give('Glazier’s stamp')],
            ['meter','Read the meter by the flue.','The pipe bends behind a loose panel.',['climb','Red ladder','Get a clear view of the gauge.']]),
        scene(choose('kiln','meter','office','cruise'),'Glaze apprentice','Find the night firing.','An apprentice shows you a tray of tiny blue sandals. “We have six weeks of orders and one hour of kiln time.”','night',
            ['wait','Count the orders after closing.','A watchman waves a torch through a crack. You see three more trays.',['stealth','Night orders','Cross between the inspection lamps.']],
            ['ask','Ask who signed the orders.','The stamp belongs to Mona’s old instructor.',null,give('Duplicate order')]),
        scene('@cache','Packing list','Check the invoice under the glaze tray.','School groups get one sandal each. The price includes fuel. The payment has been sent to an account closed last year.','refund',
            ['cash','Claim the arrears for Mona.','The clerk finds her under her maiden name.',null,pay(310)],
            ['hours','Ask for paid firing hours instead.','An extra shift opens for the apprentices.',null,give('Firing voucher')]),
        scene('stone','Mona','Bring the corrected invoice back.',choose('refund','cash','She clears the gas bill. “Enough left over for biscuits.”','She opens the shutters after dark. “Now, about that stamp.”'),'blue',
            ['teach','Invite the instructor back to teach.','He brings a box of stamps. One for every hand.'],
            ['solo','Give the apprentices a stamp of their own.','They vote for two left feet. Mona makes you the first pair.',null,give('Two left sandals')])
    ]);
    story(9,'interval','Admission for one',[
        scene('@karnak','Projection booth','Lift the flap on Hanan’s ticket box.','Two tickets for the interval. A blue sandal folded into each one. “Can you find an act while I change reels?”','interval',
            ['pigeon','Ask for a brass pigeon.','Three cups sit in a row against the moon.',null,give('Brass pigeon')],
            ['vines','Lay out vine leaves for a shadow game.','The audience makes a flock of birds with their hands.',null,skill('photography')])
    ],c=>c.f.ns_picture&&c.f.ns_double&&c.f.ns_blue);

    // The River | The reel changes hands at the lock.
    story(10,'tow','Intermission at Esna',[
        scene('lock','Hanan','Check the tin at Esna lock.',c=>({
            crew:'A retired pilot’s parcel. “New belt. But where’s the rest of the film?”',
            family:'A parcel from Naima. “Her cousins saw the rest of this film somewhere on the line.”'
        })[c.f.ns_picture]||'A projectionist has set up at the lock. “Hanan. I’m looking for a film about a village ferry. The tin came in empty.”','parcel',
            ['river','Check the parcel boats.','A rower has been using a film can as a mirror.'],
            ['rail','Look for a railway stamp.','Half a green stamp says FREIGHT. A fleck of cane sticks to your sleeve.'],
            ['mail','Ring the Tanis boat post.','The postmaster sends a launch to the vendors with the next parcel.',null,give('Boat post credit'),c=>c.f.ds_post==='boats']),
        scene(choose('parcel','rail','cane','stall'),'Parcel sorter','Trace the second parcel.','A film marked SECOND HALF went to the quarry hands. The return date is smudged. “They never sent it back.”','second',
            ['hunt','Follow the porter with the spare can.','He runs straight to a rack of canvas bags.',['chase','Red scarf','Keep sight of the porter in the crowd.']],
            ['receipt','Ask for the freight copy.','A receipt gives the initials of a quarry foreman.',null,skill('investigation')]),
        scene('silsila','Foreman','Find the foreman on the quarry steps.',choose('second','hunt','He recognises the porter’s bag. “That’s our cinema club.”','He checks the initials. “Club business.”') ,'club',
            ['loan','Offer the projector for a night.','He hands you a strip of perforated paper. “We made our own ending.”',null,give('Paper shadow reel')],
            ['return','Read the return date aloud.','He fetches the second half. “The ferry scenes are good. Wait till you see the credits.”']),
        scene('lock','Hanan','Try the second reel on the lock wall.',choose('club','loan','A little paper ferry glides across the lock. Behind it five cutout figures are towing the boat.','The reel runs out on five men towing a ferry. Only the captain gets a credit.'),'reel',
            ['call','Let the audience call out names.','The lock keeper recognises his father by the way he ties his trousers.'],
            ['cue','Leave five spaces on the title card.','Three men fill in their own names before the lock opens.',null,give('Unfinished credits')])
    ]);
    changed(10,'lock','reel',choose('reel','call','The lock keeper has drawn his father’s knot above the queue.','The title card is pinned beside the names of waiting boats.'));

    story(10,'calf','A clapper without a bell',[
        scene('pens','Azza','Listen for a calf behind the nets.','A calf is bawling from a cut-off strip of pasture. Azza holds up a brass tongue on a cord. “The bell’s on her mother.”','calf',
            ['sound','Ring the loose clapper on a rail.','An answering bell comes from the towpath.',['echo','Call and answer','Pick the bell out of the flock.']],
            ['track','Follow the hoofprints.','The tracks end at a crossing under the cane wagons.']),
        scene(choose('calf','sound','tow','cane'),'Drover','Catch up with the herd.','The cow’s been sold to a farmer upriver. “Her calf? Nobody put a calf on the receipt.”','herd',
            ['mother','Walk the cow back to the cut.','She strides ahead and waits impatiently at every turn.',null,skill('riding')],
            ['boat','Fetch the farmer’s little boat.','He paints a white cross on the bow. “So you can see it in the reeds.”',null,give('Reed pole')]),
        scene('@coptos','The crossing','Choose a crossing for the calf.',choose('herd','mother','The cow calls. The calf is up to her knees already.','A fisherman holds the bow steady while Azza rubs the calf dry.'),'beast',
            ['sail','Take her across in the skiff.','She noses the tiller the entire way.',['sail','Precious cargo','Steer wide of the reeds.']],
            ['ford','Lead her over the low sandbar.','One leg in front of another. Azza holds your belt.',null,skill('firstAid')]),
        scene('pens','Azza','Settle the calf’s ownership.','Mother and calf rub their heads together. The farmer offers to buy both. “I can keep her here with my sister’s cow too.”','cow',
            ['buy','Ask for a fair price for both.','Azza folds the receipt into her scarf. “You get the ferryman’s share.”',null,pay(450)],
            ['keep','Introduce the calf to her aunt.','The new cow takes one long sniff and goes on chewing.',null,give('Bell with blue cord')])
    ]);

    story(10,'glove','A hand on the scales',[
        scene('@dendera','Fruit scales','Examine the oranges outside the temple.','One tray of oranges always weighs a little more at this end of the stall. A girl is filming the scale with her phone.','oranges',
            ['load','Try a known weight.','The pan sinks on the sunny side.',['scale','In the sun','Match the brass measure.']],
            ['shade','Move the tray into shade.','The stallholder laughs. “Wait till that lorry goes.”']),
        scene('stall','Lamis','Find Lamis by the vendor boats.','“See my film? His scale’s fine. Look behind him.” A packing lorry reverses and a crate vanishes.','lorry',
            ['tag','Zoom in on the loading tag.','The fruit is bound for the railway office.',['photo','Orange paint','Frame the tiny tag on the tailboard.']],
            ['shadow','Watch the shadow below the truck.','Somebody is reaching through from the tow yard.']),
        scene(choose('lorry','tag','court','tow'),'Loader','Find the missing crate.','A man is slicing oranges into quarters. “We set one aside for the night shift. The boss used to pay for it.”','slices',
            ['pool','Ask every stall for one orange.','Some send two. One sends a knife.'],
            ['pay','Take a loading shift to cover it.','A crate goes on the night list under your name.',null,pay(225)]),
        scene('dendera','Lamis','Find out what was moving the scale.',choose('oranges','load','The same tray sinks again. Lamis pauses her film. “Down there.”','The tray tips in the sun. Lamis points to the very edge of the frame.'),'pan',
            ['film','Run Lamis’s film backwards.','A striped paw lifts off the pan. The kitten sits up.',null,give('Print of a thief')],
            ['kneel','Look under the stall.','A kitten is warming one paw on the brass. Lamis moves a towel into the sun.',null,skill('investigation')])
    ]);

    story(10,'hour','Half past yesterday',[
        scene('house','Night porter','Compare the clocks in the fan house.','The porter winds four clocks. “My father forgot an hour. Every day now he waits for a train that left before he arrived.”','clocks',
            ['station','Choose the clock with the railway crest.','“It lost a hand in the move. See if the clerk has a spare.”'],
            ['river','Try the ferry clock.','“He goes by the river bell, anyway.”']),
        scene(choose('clocks','station','court','coptos'),'Ticket clerk','Trace the missing service.','The timetable is correct. The porter’s father comes here to meet his old shift. “The crew where he trained moved to the quarry.”','hours',
            ['message','Send a message along the line.','A reply comes back in telegraph shorthand.',['translate','Return service','Reassemble the reply.',['Last carriage','standing by','bring a cup']]],
            ['visit','Ask who took his place.','A young man still uses his punch. “I’ve been hoping to meet him.”']),
        scene('shrine','Retired guard','Call the old shift together.',choose('hours','message','Three cups, three men. “What time did we take tea?”','The new guard punches an old ticket. “Anybody know him?”'),'time',
            ['train','Run a special service on foot.','The guards put their caps on. One blows a whistle.',null,give('Platform pass')],
            ['bench','Have tea on the platform bench.','The bench fills. A stranger gets asked if he takes sugar.']),
        scene('house','Night porter','Help the porter set his clocks.','“He’s back now. Told me my clock was wrong.” A man behind him quietly adjusts the minute hand.','clock',
            ['gift','Ask him to be timekeeper.','He takes a pencil from behind his ear. “You’re late.”'],
            ['silent','Set one clock aside for tea.','The hands are fixed at five. The kettle never cools.',null,give('Brass tea token')])
    ]);
    changed(10,'house','clock',choose('clock','gift','The night porter has to sign in at his own front door.','At least one clock says it is time for tea.'));
    story(10,'bell','Sound effects',[
        scene('@lock','A box of noises','Help Hanan dub the ferry scene.','For the first time there will be sound. Hanan points at a boat gliding noiselessly away from a herd of cattle.','sound',
            ['herd','Bring the bell up close.','On screen a boat moos. Hanan falls off her seat.',null,give('Cinema stub')],
            ['lock','Use the splash from the lock.','Half the audience lifts both feet at the same moment.',null,skill('investigation')])
    ],c=>c.f.ns_reel&&c.f.ns_cow);

    // Aswan | An operator retires, a conductor swaps routes and a pilot vanishes.
    story(11,'screen','A room full of daylight',[
        scene('hotel','Hanan','Check the light behind the terrace.',c=>(c.f.ns_reel==='cue'?'Two empty spaces on the credits remain. ':c.f.ns_reel?'An Esna pilot has come to watch his father. ':'Hanan is rehearsing a ferry film. ')+'“They’ve booked a matinee. I can’t show anything with that much daylight.”','curtain',
            ['carpet','Ask the market for carpets.','The manager offers a donkey cart and a luggage porter.'],
            ['cellar','Look for shade in the museum.','A call to the museum. “Try the model room.”'],
            ['tent','Borrow the touring shadow screen.','The troupe sends you a black hood and a little handbell.',null,give('Shadow bell'),c=>c.f.ns_wall==='stage']),
        scene(choose('curtain','cellar','museum','daraw'),'Basel','Find the retiring projectionist.',c=>(c.f.ns_curtain==='cellar'?'A hand emerges from a dark alcove.':'A man folds a long black cloth into a bag.')+' “My last show, if this thing holds out. We’ve lost a lens.”','glass',
            ['lens','Ask the conservators for a lens.','A phone call reserves a survey lens.'],
            ['mirror','Turn the image with mirrors.','Basel begs two silvered mirrors from the pilot boats.',null,give('Silvered mirror')]),
        scene(choose('glass','lens','case','launch'),'Basel','Inspect one of the ferry frames.','Basel points just above the mooring. “My sister had her picture taken there every birthday. Ask for the woman in the hat.”','hatFilm',
            ['close','Focus on the figure by the mooring.','A hat with a badge on it. She worked at the hotel.',['photo','Wide brim','Focus on the badge in the light.']],
            ['edge','Read the date below the frame.','The date matches a group portrait in the hotel lobby.',null,skill('photography')]),
        scene('hotel','Nahla','Ask for the woman in the hat.',choose('hatFilm','close','The badge says TRAINEE. The name over her desk says DIRECTOR.','Nahla finds her own face in the group. “Why am I so serious?”'),'pilot',
            ['teach','Have Nahla train a new operator.','She gives the usher the controls and takes charge of the fan. Basel salutes.',null,give('Booth key')],
            ['debut','Give her the matinee.','The house goes dark. When it comes up, Basel has a seat in the front row.'])
    ]);
    changed(11,'hotel','pilot',choose('pilot','teach','The lights go down twice in quick succession. An usher blushes.','The best seat has a permanent reserve card for Basel.'));

    story(11,'fig','The fig express',[
        scene('travel','Fathi','Ask why the bus is full of figs.','“It was figs or the school party. Guess which lot had tickets.” In the back, a crate leaks juice on a little flag.','express',
            ['split','Put the figs on the weighbridge.','There is room for the pupils if the second pallet goes by boat.',['scale','Fruit bus','Check the weight of the second pallet.']],
            ['replace','Call for an empty bus.','A quarry bus goes off shift at noon. The driver owes Fathi a favour.'],
            ['post','Use the Tanis school network.','The teachers organise a second bus and a replacement flag.',null,give('School dispatch stamp'),c=>c.f.ds_post==='school']),
        scene(choose('express','split','launch','quarry'),'Fathi','Divide the day’s passengers.',choose('express','split','The pilot wants a tour guide for the school.','The quarry driver offers to lead a tour on the way back.'),'guide',
            ['king','Take the class to a royal tomb.','They vote to hear about the small king with the long letter.'],
            ['steps','Show them how to read the river.','“Are we going to get our feet wet?”']),
        scene(choose('guide','king','nobles','nilometer'),'Class monitor','Let the monitor pick a souvenir.',choose('guide','king','“If we send a letter, who sticks it on a wall?”','“If the river marks our height, who marks the river?”'),'class',
            ['book','Ask for a page from every pupil.','One girl draws a map of every road they took.',null,give('School atlas')],
            ['stamp','Make a stamp for the whole class.','The printer hands you a little block of rubber.',['seal','Our class','Set the signs they chose.']]),
        scene('travel','Fathi','Check the bus before heading back.',choose('class','book','One page is missing. Fathi finds it over the sun visor.','A row of matching stamps marches up the windscreen. “It washes off. I checked.”'),'figs',
            ['start','Make a school run part of the timetable.','The pupils paint a fig on the bus. Fathi paints one on the stop.'],
            ['fruit','Let the farmers keep the charter.','Fathi puts aside two days a month for the class. The cooperative pays you for the survey.',null,pay(470)])
    ]);

    story(11,'pilot','Where the current splits',[
        scene('launch','Engineer','Ask after the orange launch.','The afternoon pilot never came back. His lunch tin is going round in a slow circle. “He often eats at his sister’s. The launch usually stays tied up.”','tin',
            ['rope','Look for the rope in the eddy.','A frayed loop lies below the pier. The working end points to Elephantine.',['dive','Below the pier','Locate the scraps around the mooring.']],
            ['radio','Call the ferry office.','His last fare paid at Agilkia. The office hears an engine on an open channel.']),
        scene(choose('tin','rope','nilometer','gate'),'Landing hand','Check the pilot’s last stop.','“His sister went over to mend the engine. There were two short blasts, then they went round in circles.”','blasts',
            ['sail','Take a dinghy out.','Behind a broken pontoon the pilot is holding his boat against the current.',['sail','The sharp bend','Slip between the shoals.']],
            ['look','Climb the lookout.','You get a signal mirror up high. His sister waves a spanner.',['climb','Rung by rung','Reach the lookout platform.']],
            ['glass','Signal with the cinema mirror.','A bright glint. Two people, a red rope and an orange launch.',null,skill('firstAid'),c=>c.has('Silvered mirror')]),
        scene('launch','Engineer','Help bring the orange launch in.',choose('blasts','sail','Your dinghy is holding them but the strain is building.','The engineer swivels the yard crane. The pilot signals twice.'),'line',
            ['hoist','Lift the pilot out first.','His feet touch the deck. His sister lets the crane take the strain.',['rescue','Under the jib','Drop a line to the pilot.']],
            ['tug','Ask his sister to throw a towline.','She ties it by feel. Both wave as the tug takes up the slack.',null,skill('riding')]),
        scene('case','Pilot’s sister','See what broke the rudder.',choose('line','hoist','“His hand is fine. Now look what’s left of the pin.”','“That rope was ready. This pin wasn’t.”'),'rudder',
            ['inspect','Call the other pilots off duty to check.','Two more split pins. Three boats go to the workshop.',null,give('Launch inspection pass')],
            ['team','Take a repair crew from boat to boat.','The pilots leave out tea. You split the day’s wage.',null,pay(360)])
    ]);
    changed(11,'launch','rudder',choose('rudder','inspect','There are three orange crosses on the repair board.','New pins shine under every stern.'));

    story(11,'choir','The last chair',[
        scene('lessons','Widad','Find the woman setting out seats.','Widad calls the roll for a reading circle. A dozen different voices answer from the courtyard. She saves the last chair for a man who never speaks.','seat',
            ['join','Read the short part with her.','“He used to read the king. He gave it up when his hearing went.”',null,skill('nubian')],
            ['sign','Write a greeting on the slate.','He answers with a drawing of a very small crown.',null,give('Little crown')]),
        scene('@monastery','A sketch in a book','Study Widad’s plan for a silent part.','A line of painted feet in different colours. Widad wants the old reader to answer with a gesture.','cue',
            ['ribbon','Tie ribbons round the scripts.','A red ribbon to warn him the line is coming. A green one to start.'],
            ['torch','Work the cues with a lantern.','The first few flashes come too quickly. He puts a hand on your wrist.',['echo','Take your time','Follow his tempo.']]),
        scene('grand','The reader','Rehearse outside the House of the key.',choose('cue','torch','You shade the lantern. He draws his crown again.','He chooses the green ribbon. “Will I be king?” he writes.'),'part',
            ['king','Let him give the royal order.','He points a spoon at you. You kneel. A dog joins you.'],
            ['bard','Give him the opening lines instead.','He once told this story with his hands at a fair.',null,give('Drawing of a throne')]),
        scene('lessons','Widad','Set the stage for the reading.',choose('part','king','A spoon rises. The entire audience gets down on one knee.','The reader finishes the opening. Everyone starts waving their hands.'),'reader',
            ['tour','Take it to the schools.','The reader saves the last chair for his understudy.',null,skill('nubian')],
            ['stay','Keep one night a week here.','Two neighbours pull up a bench. The circle overflows into the lane.'])
    ]);
    story(11,'guest','A free matinee',[
        scene('@hotel','Guest list','Check the back row on the seating plan.','An entire school group, struck out. Nahla is barred from issuing more free tickets but has a budget for ushers.','matinee',
            ['usher','Offer a class in projection.','The monitor grins. “Do we have to sit still?”',null,give('Student pass')],
            ['job','Arrange a paid performance by the readers.','The old man signs the receipt. All the students get in as his guests.',null,pay(220)])
    ],c=>c.f.ns_pilot&&c.f.ns_reader&&c.f.ns_figs==='start');

    // Lake Nasser | Listening posts, nesting islands and the price of a map.
    story(12,'voice','A second soundtrack',[
        scene('deck','Khalil','Meet the sound recordist.',c=>(c.f.ns_pilot==='teach'?'The usher from the matinee is here. ':c.f.ns_sound==='herd'?'Khalil plays a recording of a cow on a ferry. ':'A young man has tied a microphone to an oar. ')+'“I’m doing the sound for Hanan’s film. Can we find out what a crossing used to sound like?”','shore',
            ['bell','Find an old crossing bell.','The railway engineer has one in a bag of bolts.'],
            ['pole','Find a boatman who still poles a punt.','Khalil points to a man coming in from the nets.'],
            ['class','Ask the student ushers for an introduction.','A classmate’s grandfather kept a ferry bell under a chair.',null,give('Recording slate'),c=>c.has('Student pass')]),
        scene(choose('shore','pole','net','amada'),'Khalil','Try a take by the water.',choose('shore','pole','A paddle bites the mud. The pole sticks. The boatman swears.','One ringing note, a splash and the sound of a man dropping his lunch.'),'take',
            ['raw','Keep the sound as it happened.','“On condition you let my wife hear it first.” She asks for three copies.'],
            ['again','Do a clean take.','A rhythm comes through in the intervals.',['echo','Water and iron','Follow the rhythm on the meter.']]),
        scene('@chart','Old soundings','Place the audio on the old river chart.','The channel on the chart ran east, the boat on the film goes west. Khalil turns his head sideways. “What if it was coming back?”','return',
            ['wake','Match the wake to the current.','A backwards letter shows the print was flipped.',['trace','A mirror view','Compare the two shores.']],
            ['call','Phone the old ferryman.','“They ran the film the wrong way round so we’d end up at the pier.”',null,give('Pilot’s directions')]),
        scene('raft','Khalil','Deliver a sound mix from the raft.',choose('take','raw','The whole boat waits for the bit that made his wife laugh.','A clear beat rings across the water.'),'mix',
            ['river','Keep the recording with the village.','Khalil leaves an edited mix for Hanan and a master at the jetty.',null,give('Listening room key')],
            ['sync','Cut the sound to the reversed print.','At last the splash and the oar land together. Hanan sends the balance.',null,pay(330)])
    ]);
    changed(12,'deck','mix',choose('mix','river','A pair of headphones hangs by the chair. The seat is still warm.','A pencilled arrow marks the direction of the current.'));

    story(12,'kite','The island that whistles',[
        scene('hill','Dunya','Help the scout check an island.','A thin whistle comes from an island that used to be a hilltop. Dunya won’t take a motor near the nests. “Can you see that red thing?”','kite',
            ['scope','Use the telescope at Qasr Ibrim.','She puts in a call to the watch.'],
            ['paddle','Ask Idris for an oar and a canoe.','“Don’t ask him for both at once. He likes to bargain.”']),
        scene(choose('kite','scope','qasr','camp'),'Dunya','Identify the red shape.',choose('kite','scope','A paper kite dips in and out of the eyepiece. A tail of cloth is trailing behind it.','From a canoe you can see the red cloth flutter. A bird of prey is caught in a kite string.'),'nest',
            ['look','Study the bird from above.','A line runs from a dry thorn to the kite. An adult bird is tangled below.',['photo','Red cloth','Frame the twig without disturbing the nest.']],
            ['help','Call the wildlife team.','They know the nest. They bring a box, a hood and a long pole.',null,give('Scout’s radio channel')]),
        scene('hill','Wildlife warden','Get the warden to the right spot.',choose('nest','look','She studies the photo. “I’ll need a boat at the low end.”','The warden pulls on a glove. “Where’s the nearest landing?”'),'wild',
            ['lower','Steer around to the low end.','She frees the bird. A wing opens, then folds.',['sail','Shallow water','Stay off the nesting island.']],
            ['hold','Lay out a signal cloth on the shore.','A ranger launch spots it and picks her up. She returns with the bird in a box.',null,skill('firstAid')]),
        scene('travel','Wildlife warden','Check the bird before its release.','An hour later the warden has a cut thumb. “Strong grip. Good sign.” The scout hands over the wet kite.','birdward',
            ['nest','Mark a seasonal exclusion zone.','New flight maps leave a circle clear around the island.',null,give('Ranger clearance')],
            ['story','Take the kite to the landing.','Children start a kite club upwind of the village. The bird goes straight back to her thorn.'])
    ]);
    changed(12,'travel','birdward',choose('birdward','nest','Pilots have drawn a careful detour around the red circle.','A paper kite is pinned to the airfield noticeboard.'));

    story(12,'pencil','Blue pencil country',[
        scene('@chart','Sounding office','Find a blue line under the new contours.','A straight line marked SERVICE. The draughtswoman wants to put it on a public boating map. It passes through the middle of a lost street.','blueLine',
            ['dive','Send a camera down by the cistern.','The diver holds a lamp outside the ruined house.'],
            ['ask','Compare the engineers’ copy at Sebua.','A retired engineer tells you to bring a magnifier.']),
        scene(choose('blueLine','ask','sebua','cistern'),'Surveyor','Follow the line under the street.',choose('blueLine','ask','Little circles on the old plan might be tree roots.','The camera finds ceramic cups, round as saucers, fixed to a row of posts.'),'poles',
            ['count','Fix three positions on the chart.','A row of telegraph poles runs parallel to the street.',['mosaic','Across the bend','Connect the three known points.']],
            ['write','Ask the old exchange for a street name.','“We used to ring the house nearest the poles.” She remembers the number.',null,give('Exchange number')]),
        scene('stores','Radio mechanic','Check an old telephone number.',choose('poles','count','The post numbers run up the map. The mechanic counts down on his fingers.','The mechanic crosses out the prefix and puts in the new one.'),'dial',
            ['dial','Call the number.','“You’ve reached a bicycle shop.” A pause. “Who are you trying to reach?”'],
            ['trace','Follow the exchange records.','The first telephone belonged to a bicycle shop. The shop moved twice.',null,skill('investigation')]),
        scene('chart','Draughtswoman','Help finish the new chart.','The shopkeeper sends his receipt book, full of bearings to other people’s front steps. “If somebody moves, they tell the man fixing the bike.”','chart',
            ['keep','Make a separate chart for the old street.','Three generations add their own bearings.',null,give('Cyclist’s street map')],
            ['post','Mark submerged poles for pilots.','Two survey boats change course. The old street goes in the index.',null,pay(280)])
    ]);

    story(12,'light','Borrowed sunrise',[
        scene('cliff','Salwa','Ask about a cardboard temple.','A guide holds her model level. “When I started, my father let me demonstrate the sun moving through the temple. The model’s shrunk. The sun misses by a nose.”','sun',
            ['measure','Measure the doorway from outside.','The sweep of the first rays is wider than her doorway.',null,give('Paper sight')],
            ['wait','Wait for the early light.','The shadow on the back wall has an unexpected extra nose.',null,skill('investigation')]),
        scene('@amada','Model workshop','Set the cardboard temple on the rail.',choose('sun','measure','The door frame lifts off in one piece. Underneath is a second frame.','Two profiles cast the same shadow. The guide’s father cut one from a bus ticket.'),'profile',
            ['align','Line the profiles up.','The extra nose becomes the shadow of a seated visitor.',['stars','Paper horizon','Align the marks through the card.']],
            ['open','Open a side panel.','There is a tiny row of tourists behind the wall.',null,give('Spare viewing card')]),
        scene('cliff','Salwa','Find the last figure in the temple.','“That’s my dad. His cap had a hole in it.” Salwa pops the figure out. A pinhole of light lands on your palm.','tourist',
            ['camera','Try the pinhole on a sheet of paper.','An upside-down image of the doorway fills the roof.'],
            ['fix','Mount the figure by the entrance.','The little man holds the door at exactly the right angle.',null,skill('photography')]),
        scene('travel','Salwa','Send the model on tour.',choose('tourist','camera','Passengers take turns watching each other upside down.','A group of pilots nurse the little figure through the cabin door.'),'model',
            ['lend','Lend it to guides in training.','A trainee sends you a photograph of the sun hitting its mark.',null,give('Model photograph')],
            ['copy','Sell model kits in the terminal.','You assemble the first dozen kits. Salwa pays your share.',null,pay(430)],
            ['class','Send a kit to the bus class.','The conductor slips a paper fig inside the doorway.',null,give('Card temple'),c=>c.has('School atlas')])
    ]);
    story(12,'receiver','Two bells at noon',[
        scene('@deck','Listening room','Try the key at the jetty.','On an old local news tape you hear two bicycle bells. The shopkeeper would like to play one each time somebody opens his door.','bells',
            ['first','Send the sharp little bell.','The mechanic rings you so you can hear it at work.',null,skill('investigation')],
            ['both','Send both with the sound of traffic.','He calls you from the empty shop. It sounds like rush hour.',null,pay(150)])
    ],c=>c.f.ns_mix==='river'&&c.f.ns_chart);

    // Sinai | Different company and a different trail from the print journey.
    story(13,'celluloid','The long exposure',[
        scene('guest','Guest master','Examine a parcel with a picture of a ferry.',c=>(c.f.ns_mix?'The parcel has Khalil’s recording on a memory stick. ':c.f.ns_reel?'Esna lock, in smudged pencil. ':'A film can labelled FERRY. ')+'“A lady called Hanan says there’s a frame here from our valley. The driver will take it to Giza. Can you check?”','edge',
            ['lab','Borrow a glass from the laboratory.','A manuscript assistant clears a bench.'],
            ['valley','Take a print to Wadi Mukattab.','The guide there keeps a book of mountain outlines.']),
        scene(choose('edge','lab','lab','wall'),'Harun the guide','Identify the silhouette in the print.',choose('edge','lab','The grain resolves into a dark figure with a white pack.','Harun plants a finger on a shadow between two peaks. “I had a white bag like that.”'),'ridge',
            ['stones','Compare the distant summits.','A familiar tooth of rock. Harun’s chin lifts. “I know that spot.”',['trace','The saddle','Find the peaks that have changed.']],
            ['pack','Show Harun the white pack.','“That was my first job! The crew had me carry the spare film.”',null,skill('photography')]),
        scene('summit','Harun the guide','Look for the old camera position.',choose('ridge','pack','“I had to walk up this twice.” He points with his stick. “It took them all morning to lose a bag.”','A patch of white under the tall rock. A canvas bag, held down by three stones.'),'leader',
            ['tin','Check the tin in the bag.','A strip of white film. The last little square has a mountain drawn on it.',null,give('Mountain leader')],
            ['book','Read the page sewn into the bag.','“Last shot. Harun against the sky.” He asks for a copy.',null,give('Camera notes')]),
        scene('end','Harun the guide','Prepare Hanan’s parcel at the convoy.',choose('leader','tin','Harun recognises the mountain. “I did a lot of drawing up there.”','The notes confirm his day rate was double for the second trip.'),'print',
            ['face','Offer him the closing frame.','Harun chooses one where he’s pretending to push the mountain over.'],
            ['peak','Put his drawing on the film tin.','He signs it beside the handle. “They can get that on camera.”',null,give('Harun’s sketch')])
    ]);
    changed(13,'end','print',choose('print','face','A man in a white pack steadies a mountain on the dashboard.','A mountain has been added to the map. It sits on top of a lorry.'));

    story(13,'lightwell','A ladder in the orchard',[
        scene('garden','Rabab','Ask who left a ladder in the tree.','An orchard keeper works a long pole between the branches. “The well is nearly dry. That ladder is the whole argument.”','well',
            ['climb','Climb the stone steps for a better look.','A pipe vanishes below the boundary.',['climb','Orchard steps','Climb above the garden wall.']],
            ['count','Count the wet planting beds.','Only the three youngest trees have had a drink.',null,skill('desert')]),
        scene('@bush','Irrigation gate','Find the source of the water.',choose('well','climb','The pipe runs back uphill to the monastery garden.','A little crow stands in a muddy track between the gardens.'),'drip',
            ['wait','Watch where the drips land.','A split feed runs into a shallow crack. The stone rings hollow.'],
            ['plan','Fetch the old planting plan.','A roof is drawn below the topsoil. The gardener remembers a cistern.',null,give('Cistern plan')]),
        scene('gear','Stores hand','Find a way into the cistern.','A square lid two paces from the almond tree. The ladder in the branches was the last one used here. Rabab wants to know whether to bring it down.','lid',
            ['lamp','Lower a lamp through the grate.','The light sweeps across a chalk line. There’s water right up to it.',null,give('Grate key')],
            ['flush','Test the overflow instead.','Water races down a clean channel and stops at a stone.',['mosaic','The overflow','Lead the water round the blockage.']]),
        scene('garden','Rabab','Help Rabab agree on water rights.',choose('lid','lamp','“So both gardens fill the same tank. Who gets the ladder?”','The stone rolls free. The two gardeners lean on opposite sides of a wall.'),'orchard',
            ['time','Use the ladder’s shadow as a clock.','The shadow crosses the wall. Rabab hands over the key.',null,give('Orchard pass')],
            ['drain','Lay a permanent channel together.','The gardeners pay for a morning’s work. The ladder stays in the tree.',null,pay(295)])
    ]);

    story(13,'truck','A truck with two shadows',[
        scene('road','Laila the driver','Look under the broken road lamp.','A driver points at the sand. “Another truck has my registration. I’ve just been fined for driving both.” A little stack of route receipts sits on her knee.','truck',
            ['wheel','Compare tyre marks.','The second truck is missing half a tread.',['dig','Tracks at dusk','Brush the sand from three clear prints.']],
            ['receipt','Sort the receipts by time.','The duplicate left the works ten minutes earlier.',null,give('Marked receipt')],
            ['net','Contact the desert radio escorts.','Three drivers give you matching descriptions.',null,give('Radio log'),c=>c.f.ds_bypass==='radio']),
        scene('@camp','Vehicle docket','Check the copied registration.',choose('truck','wheel','A tyre invoice has been used as a bookmark.','One set of entries is in very faint pencil.'),'copy',
            ['hide','Observe the transport desk unseen.','The night clerk changes a plate on a trailer.',['stealth','Two tail lights','Use the truck shadows to reach the ramp.']],
            ['confront','Ask the night clerk in person.','The clerk brings out a number plate with no holes for screws.']),
        scene('post','Laila the driver','Meet Laila at the guide post.',choose('copy','hide','“A trailer? I sold that two years ago.”','“That’s my old trailer plate. Never had a chance to use it.”'),'haul',
            ['tow','Tow the trailer in for inspection.','A second coupling rattles under the bed.',['drive','Unladen','Keep the empty trailer on the road.']],
            ['inspect','Have a mechanic look at the plate.','Two clips hold it to a brand-new trailer.',null,skill('investigation')]),
        scene('road','Laila the driver','Decide how to contest the fine.','The trailer pool has been lending plates to late arrivals. Some drivers have paid the same fine twice.','appeal',
            ['whole','Have the entire pool sign a request.','The road keeper calls for another ledger. The desk stays open all night.',null,give('Pool drivers’ stamp')],
            ['one','Clear Laila’s name first.','She gets her fine back. You get a seat on the first truck.',null,give('Convoy seat')])
    ]);

    story(13,'chalk','The man who painted stars',[
        scene('pillar','Tariq','Follow the new chalk marks.','“Every year my brother painted a star at the turn for the mine.” Tariq rubs a fresh star with a finger. “He went to Cairo in April.”','star',
            ['line','Look for the next mark.','It gleams on the lip of the track.'],
            ['colour','Check the colour at the works.','The workshop walls are dusted in the same luminous chalk.']),
        scene(choose('star','line','ledge','camp'),'Tariq','Find the source of the chalk.','A survey crew is marking a running course for the school. “My brother showed them his way through. Did he show them the turn he never uses?”','turn',
            ['stones','Follow Tariq between the markers.','At the last turn a whole slope of loose stone slides away.',['route','Last bend','Stay between the markers.']],
            ['call','Phone his brother.','“If you can see the garden you’ve gone too far.”',null,give('Old trail directions')]),
        scene('post','School coach','Rehearse a safer finish.','The coach needs a shaded finish and two adults to count the runners. Tariq raises his hand.','race',
            ['tea','Use the guest house.','The guest master sets out tea glasses and a length of ribbon.'],
            ['guide','Finish at the guide post.','The guides line up at the last bend. They have three stopwatches.'],
            ['trees','Ask Rabab for the orchard.','She chalks a line in the shade of the ladder.',null,skill('desert'),c=>c.f.ns_orchard==='time']),
        scene(c=>({tea:'guest',guide:'post',trees:'garden'})[c.f.ns_race]||'post','School coach','Count the last runners.','Every runner accounted for. Tariq’s phone rings. “My brother wants to know what time he has to beat.”','record',
            ['send','Send him a photograph of the winners.','A message comes back. “Tell them I’ve started training.”',null,give('Star badge')],
            ['invite','Invite him to run next year.','He sends the entry fee and a donation for more chalk.',null,pay(180)])
    ]);
    story(13,'relay','The invitation',[
        scene('@post','Race results','Read the back of the invitation.','A driver has offered to bring the school team to Cairo. There’s one seat left on the truck.','invite',
            ['artist','Invite Harun to Hanan’s show.','“If anyone asks, I only carried one bag.”',null,give('Ticket for Harun')],
            ['scout','Bring Tariq to meet his brother.','Tariq takes both stopwatches. He leaves a star at the gate.',null,give('Chalk star')])
    ],c=>c.f.ns_record&&c.f.ns_print&&c.f.ns_appeal==='one');

    // The copy route | The print lab, a charity regatta and a second departure.
    story(113,'negative','The dark between pictures',[
        scene('library','Najwa','Ask who booked a whole wagon for a cinema.',c=>(c.f.ns_pilot?'An envelope arrives from the Old Cataract. ':c.f.ns_reel?'A reel from Esna is jammed in the post slot. ':'A film marked FERRY has been delivered to the wrong office. ')+'“I’m copying this for Hanan. The last few feet are perfectly black. Any idea why?”','film',
            ['burn','Inspect the plate sleeves.','A glass plate has scorched the back of the packet.'],
            ['edges','Compare the two shipping weights.','The railway return says there were two tins in the shipment.']),
        scene(choose('film','burn','lab','post'),'Najwa','Check the gap in Hanan’s film.',choose('film','burn','A note in the sleeve reads SECOND NEGATIVE, PRINT TWICE.','A separate strip of film in a black envelope. A pencilled cross at each end.'),'last',
            ['light','Hold the strip up to the light.','A line of white dots. The ferry lights after dark.',null,skill('photography')],
            ['print','Expose a corner on scrap paper.','A woman leaning over the rail with a camera.',['photo','Test print','Catch her face as the print develops.']]),
        scene('@ledge','Contact sheet','Read the markings beside the perforations.',choose('last','light','Three rows of dots could be the badge of the ferry company.','The woman appears again on a crew photograph. Her shoulder hides a row of dots.'),'dots',
            ['phone','Ask the old captains about signals.','“One for each pilot on board. Plus one for the pilot’s wife. She owned the boat.”'],
            ['titles','Read the caption in reverse.','The paint on the rail spells CAPTAIN FAYZA.',['translate','Wet paint','Restore the lines of the caption.',['Captain Fayza','hands over','the last watch']]]),
        scene('guest','Najwa','Return the print to the landing.',choose('dots','phone','The captain’s daughter brings a pilot’s hat. “It fits me now.”','The new print catches the captain handing a small girl her hat.'),'luxprint',
            ['pan','End on the captain.','A slow pan. A small camera rises towards the lens. “Now she’s filming us.”',null,give('Contact print')],
            ['dark','Let the lights go out one by one.','The last pilot stays until the last light. He leaves a tip for the projectionist.',null,pay(270)])
    ]);
    changed(113,'ledge','luxprint',choose('luxprint','pan','A contact print over the door puts every visitor in Fayza’s sights.','A small line of lights goes dark whenever a print goes in the bath.'));

    story(113,'oars','The slowest boat',[
        scene('pillar','Captain Amal','Ask about the silver oar.','“We give the prize to the last boat in. People bet on how late we’ll be and the clinic gets the money.” Her boat is suspiciously low in the water.','oar',
            ['hold','Inspect the forward locker.','A sleeping cat on a bag of wet sand.',['locks','Bow locker','Free the rusty catch.']],
            ['stern','Weigh the ballast at the stern.','Three granite samples wrapped in cloth.',['scale','Balance the hull','Match the weight in the stern.']]),
        scene('wall','Rival captain','Take the ballast back to its owner.',choose('oar','hold','The wet bag has a quarry stamp.','The samples carry a quarry number.') ,'ballast',
            ['rule','Ask for a ruling.','“No ballast! I need the boat back after the race.”',null,give('Regatta flag')],
            ['pact','Help both crews unload.','Two piles of stones on the quay. A pair of identical grins.']),
        scene('pillar','Captain Amal','Take the tiller for the regatta.',choose('ballast','rule','The marshal lifts the flag. “No dragging your feet.”','The other crew is rowing furiously in reverse.'),'regatta',
            ['slow','Steer the widest legal course.','Amal noses across the line backwards. The other boat drifts past sideways.',['sail','Give way','Clear all the pennants.']],
            ['float','Unship the oars and drift.','A tug sweeps the boat ahead by half a length.',null,skill('riding')]),
        scene('summit','Clinic cashier','Help award the silver oar.',choose('regatta','slow','A dead heat. Both crews file an objection.','Amal comes second to last. The crowd asks for another race.'),'prize',
            ['cash','Auction the trophy for the clinic.','Both crews bid together. The boatman gets to carry the oar home.',null,give('Clinic receipt')],
            ['loan','Put the trophy on the clinic launch.','It takes the place of a broken steering handle.',null,give('Silver oar badge')])
    ]);

    story(113,'freight','What the forklift saw',[
        scene('@camp','Packing crate','Look through a hole in the packaging.','Pale green shoots curl through a row of air holes. A foreman is about to load the crate onto a truck for broken machinery.','crate',
            ['write','Find a legible corner of the label.','One word survives. NURSERY.',['trace','Oil stains','Spot the marks left under the grease.']],
            ['open','Ask the foreman to lift the top.','A cluster of young trees in tied sacks. Each has its own destination.',null,give('Tree list')]),
        scene('bush','Nursery worker','Match the shipment to the nursery order.',choose('crate','open','Names of twelve families. No street numbers.','“Our order arrived an hour ago. Somebody got the palms, too.”') ,'trees',
            ['leaf','Identify the parent tree by its leaves.','A stone terrace has the same variety of fig.'],
            ['root','Find the grower at the market.','The grower spots the knot in the sack. “My father ties these.”']),
        scene(choose('trees','leaf','garden','road'),'Orchard foreman','Find the man who tied the sacks.','“They were meant to travel by ferry. I paid for somebody to look after them.” The noon boat is pulling away.','manifest',
            ['run','Catch the porter with the shipping book.','The porter flags down a smaller boat.',['chase','Last porter','Catch the red scarf before the quay.']],
            ['turn','Try the railway instead.','The conductor is willing if the trees have tickets.',null,skill('haggling')]),
        scene(choose('manifest','run','pillar','end'),'Orchard foreman','Agree on a fare for the trees.',choose('manifest','run','The boat has room for six trees. The captain could make two trips.','The conductor quotes the rate for travelling musicians. He calls them a band.'),'treeFare',
            ['work','Help load freight to cover the cost.','The last fig gets a drink before it leaves.',null,pay(230)],
            ['grow','Offer a lesson in propagation.','The crew plant a cutting where the passengers have to wait.',null,give('Fig cutting')])
    ]);
    changed(113,'camp','treeFare',choose('treeFare','grow','A cutting sits in a jar with its own freight number.','Twelve empty spaces in the yard. Little piles of dark soil.'));

    story(113,'whistle','A seat in the mail van',[
        scene('end','Hussein','Ask about a seat in the post carriage.','“I have to sit with my bees. But my ticket says second class and there’s no way the guard will have them in there.” A wooden hive hums through its mesh.','bees',
            ['papers','Offer to check the livestock rules.','The freight office keeps a book of exceptions.'],
            ['net','Offer to fit a travel cover.','The rescue shed has a roll of netting.']),
        scene(choose('bees','papers','post','gear'),'Hussein','Help Hussein get a permit.',choose('bees','papers','The book allows one person to accompany a working animal. “Well, they’re working.”','A roll of netting. Three air holes in the lid. A strip of wax under the lip.'),'mesh',
            ['stamp','Request a livestock stamp.','The clerk chooses a horse. “It’s the smallest one I’ve got.”',['seal','The special rate','Match the three marks on the pass.']],
            ['quiet','Let the clerk listen at the mesh.','He offers a place in the van on condition the bees get shade.',null,give('Ventilated luggage tag')]),
        scene('road','Fruit seller','Look for shade for the hive.',choose('mesh','stamp','The horse stamp earns you a horse blanket. “Hotter in that.”','A fruit seller has a stack of folded awnings.'),'hive',
            ['rail','Borrow a striped awning.','The seller asks for a jar from the next harvest.'],
            ['cart','Hire a covered fruit cart.','The driver offers to go all the way by road.']),
        scene(choose('hive','rail','end','road'),'Hussein','Help the bees on their way.',choose('hive','rail','“They’ve given me a stool. I’ll be very happy.”','The driver and Hussein are talking about a pollination run through every orchard.'),'honey',
            ['home','Let him take the hive home.','He gives you one jar from the last harvest.',null,give('Clover honey')],
            ['tour','Arrange stops at the orchard towns.','The fruit seller becomes his first booking. You collect a fee.',null,pay(230)])
    ]);
    story(113,'ward','Room for a show',[
        scene('@summit','Clinic ledger','Look for a spare wall near the ward.','Amal asks if the patients can see the captain’s film. “Half the children here have never set foot on a boat.”','ward',
            ['wall','Show it on the sail of the clinic launch.','A pair of binoculars moves from bed to bed.',null,give('Paper sail')],
            ['watch','Take a lamp show to the ward.','Hussein sends honey for the tea. A nurse makes a ferry with her hands.',null,skill('firstAid')])
    ],c=>c.f.ns_prize&&c.f.ns_luxprint&&c.f.ns_honey);

    // Beneath Giza. Every unfinished task expires with its own part of the shift.
    // Neither a closing door nor an Exchange can leave an active lead upstairs.
    const above=c=>!c.f.descended;
    const earlier=c=>c.f.descended&&!c.f.ch14_surge;
    const openShelf=c=>earlier(c)&&c.f.ch14_door;
    const lastWatch=c=>c.f.ch14_rescue&&(!c.f.ch14_risk||c.f.ch14_close_call||c.f.ch14_casualty)
        &&!c.f.bound&&!c.f.bc3_library&&!c.f.ch14_intent;
    story(14,'show','The late show',[
        scene('crew','Hanan','Check the light on the canteen wall.',c=>
            (c.f.ns_print==='face'?'A guide holds a mountain above his head. ':c.f.ns_print==='peak'?'A mountain drawn on a film tin. ':c.f.ns_luxprint==='pan'?'A captain raises her own camera towards you. ':c.f.ns_luxprint==='dark'?'One last light on a ferry. ':c.f.ns_picture?'Naima skips across a sheet on the wall. ':'A woman in blue overalls is showing a film to the night shift. ')+
            '“Hanan. I have the ferry picture in one piece at last. There’s a request for one more shot.”','shot',
            ['gate','Photograph the workers coming through.','Hanan steps away from the gate. “Ask the shift first.”'],
            ['quiet','Collect the tools they leave behind.','The gatekeeper turns out his pockets. A whistle and a teaspoon.'],
            ['guest','Give the spare film to a guest.','A visitor takes aim at the new arrivals. Hanan checks for a raised hand before every exposure.',null,give('First night stub'),c=>c.f.ns_invite||c.f.ns_ward]),
        scene('@fence','A row of pegs','Plan the last shot by the fence.',c=>c.f.ns_shot==='quiet'?'Each peg carries a tin cup and a folded letter.':c.f.ns_shot==='guest'?'The visitor hands you the camera to check the focus. A man raises a cup to hide his face.':'“No faces.” One by one they hold up their tea glasses in salute.','frame14',
            ['photo','Frame the pegs with the hands above them.','A hand with a silver ring appears twice.',['photo','Last frame','Keep the cups in view.']],
            ['voice','Ask for a word from every worker.','One man says “mother” and regrets it. The next thirty follow suit.',null,give('Tape of greetings')]),
        scene('crew','Hanan','Discuss who may see the film.',c=>(c.f.ns_mix==='river'?'Khalil sent the short mix. ':c.f.ns_mix==='sync'?'Khalil’s sound lines up with the picture. ':'The title card still has wet ink. ')+'“We can show the crew cut to anyone on shift. The relatives want the long cut. Only one machine.”','screen',
            ['outside','Put the crew cut on the canteen wall.','A scaffold goes up. The whole shift helps hold the corners.'],
            ['booth','Put a screen in the family booth.','She clears two chairs and fetches a box of letters.']),
        scene('@crew','Ticket box','Set a time for the next showing.',choose('screen','outside','“The people who keep this place open all night miss the show every time.”','A man in an oilskin approaches with a family ticket he’s kept for years.'),'time14',
            ['dawn','Leave two seats free for the shift change.','Hanan keeps a pair by the aisle. “Two sets of eyes. You can borrow them if you need a lookout.”',null,give('Shift change tickets')],
            ['lunch','Run the projector at the lunch break.','Hanan makes room on a reel for the next survey. “Go on, take the camera.”',null,give('Canteen camera')])
    ],above);
    changed(14,'crew','screen',choose('screen','outside','Light spills over the top of a canvas. Every mug on the rail casts a giant shadow.','One couple comes out. Another goes in. They shake hands on the way.'));

    story(14,'rail','A rail at shoulder height',[
        scene('@shaft','Measuring tape','Find the shallow marks on the first landing.','A row of nicks crosses the wall at shoulder height. On the far side of the stair the same marks run just above the floor.','notch',
            ['hand','Run a hand over each mark.','Smooth inside. A rail used to run between these sockets.',null,skill('investigation')],
            ['chalk','Make a rubbing for the pump crew.','The chalk picks up a little turn at every fifth mark.',null,give('Rail rubbing')]),
        scene('pump','Warda','Find out why the rail dropped.',choose('notch','chalk','Warda traces the turn. “That’s the pitch of the ladder.”','“The builders would have put the first landing much higher. We’re standing on the bottom step.”'),'step',
            ['gauge','Read the depth at the island.','“Take my graduated pole. Bring it back.”'],
            ['map','Trace the original ladder.','Warda lifts her lamp. There is a line of iron jutting from the ceiling.',['climb','Bottom step','Follow the sockets above the landing.']]),
        scene(choose('step','gauge','island','shaft'),'Relay operator','Look for an emergency rung.',choose('step','gauge','The pole hits an iron bar in the shallows. You send it back to Warda.','One rung pivots cleanly away from the wall. A chain drops into your hand.'),'rung',
            ['hinge','Swing the iron clear.','A short ladder unfolds from a recess.',['locks','A copper catch','Release the pins in the hinge.']],
            ['bell','Test how far the sound carries.','Tap, tap, pause. A voice from the stair calls back.',['echo','Knock twice','Answer the knock from the ladder.']]),
        scene('pump','Warda','Mark the old surface for the next crew.',choose('rung','hinge','A new person can get out here. “But can they get themselves noticed?”','“We can hear you at both ends. Someone ought to keep watch.”'),'rail',
            ['post','Put a lookout above the old stair.','A worker climbs up with a spool of cable.',null,give('Stair relay')],
            ['lamp','Fit a lamp along the handrail.','The lamp makes a line of reflected gold under the water.',null,give('Handrail lantern')])
    ],earlier);
    changed(14,'shaft','rail',choose('rail','lamp','The dark edge of the stair now glows amber.','The lookout blows on his hands and winds a loose turn of cable.'));

    story(14,'meal','What the mouse ate',[
        scene('@stacks','Cedar dust','Examine the hole in an empty case.','A bite right through the bottom of the case. Somebody has already filled the hole with scraps of a letter. In one corner a priest complains of a mouse.','mouse',
            ['dust','Brush dust from the scraps.','A list of names under a fine layer of sawdust.',['dig','Cedar flakes','Separate the fragments from the dust.']],
            ['light','Shine a lamp from below.','The light shines through two columns of tiny holes.',null,skill('hieroglyphs')],
            ['camera','Use the canteen camera.','The close view picks up part of a seal. A little mouse.',null,give('Case negative'),c=>c.has('Canteen camera')]),
        scene('table','Copy assistant','Identify the mouse in the letter.',choose('mouse','light','“Those marks are where someone sewed up a purse.”','“That name at the top. The little mouse. One of the messengers.”'),'messenger',
            ['letter','Read the priest’s complaint.','“He took the food and kept the money.”',['translate','The complaint','Fit together the surviving words.',['The messenger','took the food','and kept','the money']]],
            ['purse','Match the seams on the purse.','An extra pocket conceals a food receipt.',null,give('Seam tracing')]),
        scene('@slips','Freight bill','Check the food deliveries.',choose('messenger','letter','The priest signed for two suppers with an empty purse.','A little purse stamped in the wax. The priest has signed for two suppers.'),'dinner',
            ['bill','Compare the prices.','Enough to buy both suppers. No change left.',['scale','Two suppers','Balance the coins against the bill.']],
            ['second','Identify the second diner.','“Ferry hand. Returned too late for his meal.”',null,give('Meal voucher copy')]),
        scene('hall','Copy assistant','Choose a caption for the priest’s letter.',choose('dinner','second','“Somebody fed the ferryman. I’d like to know who.”','“It all adds up on paper. We don’t know if the second man ate.”'),'verdict',
            ['clear','Put the receipt beside the accusation.','The assistant draws the little mouse under both.',null,give('Paper mouse')],
            ['question','Keep a space for the messenger’s account.','“His side of it would fit right here.” She measures the hole.'])
    ],openShelf);

    story(14,'tally','The last man up',[
        scene('landing','Brake operator','Ask why the head count is out.','“I have one more helmet than heads. The last man up left his lamp burning.” There’s a fresh chalk line under the empty hook.','extra',
            ['call','Ask the desk to read the list.','They have a spare signature. A G beside the hook number.'],
            ['walk','Follow the chalk through the gallery.','It runs along the edge of the spray. The lamp is low down behind the rail.',['route','The empty hook','Follow the dry walkway.']]),
        scene(choose('extra','call','desk','water'),'Safety marshal','Identify the unclaimed lamp.',choose('extra','call','A second look at the G. An arrow curled round a number.','The lamp is lying on its side. An arrow points back to the landing.'),'arrow',
            ['up','Check the lift log.','“Guide light sent down empty. Spare lamp on return.”'],
            ['down','Ask the lamplighter.','“Somebody sent a light down to show us the way home.”']),
        scene('watch','Duty reader','Report to the reader.',choose('arrow','up','The log checks out. A light went down with no passenger.','She laughs. “We wanted the next person to see the steps.”'),'count',
            ['lamp','Make a separate line for the lamp.','The reader marks a small sun on the return sheet.',null,give('Stamped return sheet')],
            ['tag','Mark the helmet as a spare.','The helmet gets a straw tassel. The next hand in line tries it on.']),
        scene('landing','Brake operator','Decide who holds the guide light.','The operator lets out a breath. “Right. That accounts for everyone. If the power goes, where do you want the light?”','guideLight',
            ['station','Hang it over the lift.','It rocks gently. Each time it swings the whole chamber seems to turn.'],
            ['carry','Have the last person carry it.','“I’ll take it.” The operator loops it round one wrist.',null,give('Free lamp hook')])
    ],lastWatch);
    story(14,'final','The back of the ticket',[
        scene('@watch','Duty reader','Check the message on Hanan’s ticket.',choose('time14','dawn','Hanan asks where to leave the seats. Somebody has drawn a little mouse on the edge.','Hanan asks for one picture from below. The reader holds up a paper mouse.'),'lastLight',
            ['hand','Send a shadow of the messenger.','A photograph travels up the wire. The canteen sends back a shadow cat.',null,give('Shadow cat')],
            ['light','Send a picture of the guide light.','In the picture you can just see a hand keeping the light steady.',null,give('Last exposure')])
    ],c=>lastWatch(c)&&c.f.ns_time14&&c.f.ns_verdict==='clear'&&c.f.ns_guideLight);

    // Look again even after the casebook has closed the lead.
    changed(9,'carter','double',choose('double','pair','Two sets of cups. Under the dented one, a sunflower seed.','Six drivers are trying the routine. One is still looking for his fare. Black sleeve, left arm.'));
    changed(9,'stone','blue',choose('blue','teach','The oldest hand here is collecting his first set of stamps.','Two tiny sandals. Both left. The mark has caught on.'));
    changed(10,'pens','cow',choose('cow','buy','Two pale rings in the mud where the last pair of feed bowls stood.','A calf stands with all four feet in a single feed bowl.'));
    changed(10,'dendera','pan',choose('pan','film','A photograph of the culprit has been pinned to the scales.','A striped kitten and three oranges share a towel.'));
    changed(11,'travel','figs',choose('figs','start','A cartoon fig on the school timetable wears a conductor’s cap.','Two dates on the calendar have been marked in purple juice.'));
    changed(11,'lessons','reader',choose('reader','tour','A boy in a crown rehearses facing a wall.','The bench has moved into the lane. The lane has joined the reading circle.'));
    changed(12,'chart','chart',choose('chart','post','A dotted line takes boats around the telephone poles.','On the old street map a little wheel marks a shop on the corner.'));
    changed(12,'cliff','model',choose('model','lend','A trainee gives a demonstration. Clouds on demand, courtesy of a handful of cotton.','Painted figures dry in the sun, each an inch high.'));
    changed(13,'garden','orchard',choose('orchard','time','A shadow touches the trunk of the fourth tree. Someone turns the water on.','Clear water trickles through a new notch in the garden wall.'));
    changed(13,'road','appeal',choose('appeal','whole','A queue of drivers passes a single pen back and forth.','Laila’s name is crossed off the board.'));
    changed(13,'post','record',choose('record','send','The runners have drawn a little star round every name.','The next race has one entry already. His brother put his name down.'));
    changed(113,'summit','prize',choose('prize','cash','There is a silver oar propped against a locker with a pink SOLD tag on it.','An ordinary piece of wood lies on deck in place of the silver oar. It broke right through the middle.'));
    changed(113,'end','honey',choose('honey','home','The stationmaster stands well back from a humming carriage.','An orchard route is taped up by the post van. There are requests for three more stops.'));
    changed(14,'slips','verdict',choose('verdict','clear','Two halves of a story beneath one tiny mouse.','There is room on the sheet for another witness.'));
    changed(14,'landing','guideLight',choose('guideLight','station','Light sways back and forth across the drum.','The brake operator has a little circle of light around one hand.'));

    // Append an earned approach to an existing decision. Reuse its consequence
    // so the rescue, crossing or recovery only occurs after the activity succeeds.
    function approach(n,where,base,requires,label,response){
        const host=region(n).main.find(s=>s.at===where&&Array.isArray(s.options)&&s.options.some(o=>o[0]===base));
        if(!host)return;
        const original=host.options.find(o=>o[0]===base);
        host.options.push([label,original[1],response,requires]);
    }
    approach(9,'shaft','Cover his hand. Work in silence.',c=>c.f.ch9_ibrahim_job&&c.f.ns_double==='pair',
        'Signal the two men with the cups.','A brass pigeon shoots into the lamps. Every head turns. Ibrahim wriggles out and grabs your arm.');
    approach(10,'lock','Trade shirts and board as a vendor.',c=>c.f.vasse_has_book&&c.f.ns_reel,
        'Help Hanan carry the projector aboard.','A steward asks when the picture starts and points you towards the saloon. The purser’s safe is one deck below.');
    approach(11,'launch','Sound the channel for the maintenance launch.',c=>c.has('Launch inspection pass'),
        'Show the engineer the inspection pass.','The pilot of the orange launch taps the new pin. “First run tomorrow. You’re coming with me.”');
    approach(12,'camp','Mark the snags for the fishing crews.',c=>c.f.ns_chart==='post',
        'Have the pilots lay flags along the poles.','Idris matches your chart to the first row of snags. A pilot boat takes you out and drops the last flag.');
    approach(13,'camp','Reach the van under cover.',c=>!c.f.ch13_bypass&&c.has('Pool drivers’ stamp'),
        'Bring the drivers in for a plate inspection.','The drivers park across the exit. While the guards are arguing, Miriam steps onto a running board and Laila pulls her inside.');
    approach(13,'camp','Reach the van under cover.',c=>c.f.ch13_bypass&&c.has('Clinic receipt'),
        'Call the regatta clinic for a transfer check.','A nurse waves the vehicle to a halt. She opens the rear door and waits for Miriam to climb out.');
    approach(14,'fence','Borrow Gad’s helmet. Sign your name.',c=>c.has('Shift change tickets'),
        'Ask the last audience to watch the gate.','Two hands rise above a sheet. You sign in with the relief shift as the patrol turns the corner.');
    approach(14,'landing','Use the spare line.',c=>c.has('Stair relay'),
        'Have the lookout drop the reserve cable.','The spool runs steadily down to the lower platform. One by one the crew come up, clipped to the line.');
})();
