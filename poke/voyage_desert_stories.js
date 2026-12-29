// Working hours • optional journeys between Tanis and Hermopolis.
// All routes stay inside always-open rooms. No optional story can hold up a ticket.
(()=>{
    const def=n=>Voyage.chapters[n];
    const pick=(value,label,reply,reward,game,when)=>({value,label,reply,reward,game,when});
    const fork=(key,value,a,b)=>c=>c.f['ds_'+key]===value?a:b;
    function beat(key,place,goal,line,...paths){
        const [who,text]=Array.isArray(line)?line:[null,line];
        // A colon selects an exhibit. A branch can also change venue.
        const exhibit=typeof place==='object'||typeof place==='string'&&place.startsWith(':');
        const at=typeof place==='object'?place.exhibit:exhibit?place.slice(1):place;
        return {
            at,spot:exhibit?'exhibit':'person',who,goal,text,
            options:paths.map(({value,label,reply,reward,game,when})=>[label,c=>{
                c.f['ds_'+key]=value;
                if(typeof reward==='function')reward(c);
                else if(typeof reward==='number')c.money+=reward;
                else if(reward)c.give(reward);
            },reply,when,game])
        };
    }
    const story=(n,id,title,...steps)=>def(n).sides.push({id:'ds_'+id,title,steps});
    const only=(test,step)=>({...step,when:test});
    function echo(n,site,key,lines){
        const row=def(n).places.find(p=>p[0]===site.replace(/^:/,''));
        const i=site.startsWith(':')?5:6,prior=row[i];
        row[i]=c=>{
            const addition=lines[c.f['ds_'+key]];
            return Voyage.value(prior,c)+(addition?'\n\n'+addition:'');
        };
    }
    const skill=(id,n=36)=>c=>c.train(id,n);

    // IV • Tanis. The night drivers, the shore workers and a theatre in a suitcase.
    story(4,'ferry','The ferryman’s sleeve',
        beat('screen','house','Talk to the watchmaker about the poplin cuff.',
            'The watchmaker unfolds a long strip of poplin. A tiny man in a boat rises on the wall. “Maha and her shadow players are due at the festival. Their ferryman’s lost his hand. Can you see how it worked?”',
            pick('light','Put the puppet against the clock face.','A fan of pinholes. The hand must have opened one finger at a time. A pigeon band would fit.',null,['stars','A hand of light','Lay the pinholes over the illuminated dial.']),
            pick('stitch','Feel along the hem for a snag.','Five threads lead back to one cotton knot. A girl at the shed still ties them this way.',skill('investigation'))),
        beat('hand',fork('screen','light','tower','shed'),'Ask who can repair the puppet.',
            fork('screen','light','The steward tips a tin of brass rings on the table. A strip of leather among them has the crease of a real palm.','The forewoman calls the new girl over. “My mother made the original. Let me do it.” She picks a worn glove out of the rag bin.'),
            pick('open','Join the fingers so they can wave.','Five black tips wave hello. The smallest finger catches up a moment later.'),
            pick('grip','Give him a thumb that can grip the pole.','He can push off from shore unaided now. Someone on the far side of the wall applauds.')),
        beat('fare','sheikh','Find Maha in the festival court.',
            ['Maha',fork('hand','open','“He can wave! Good. He’s seen somebody on the bank. Only we have a problem. Four places, five people. Whom does he leave behind?”','“He can punt alone now. I can spare my other hand for a fifth passenger. Four places though. Who goes?”')],
            pick('return','Have him come back for the last fare.','The children boo at the empty bank, then cheer when the boat comes back. Maha draws a loop on her script.','Ferryman’s return ticket'),
            pick('walk','Let the fifth passenger walk on the riverbed.','A dancer goes under the sheet and walks on her hands. The boat follows her off the screen.','Underwater playbill'),
            pick('pilot','Put the fifth one at the tiller.','Maha lets you call the turns. “I forgot about the person who works the boat.”','Paper tiller',null,c=>!!c.f.ch3_heron||!!c.f.ch3_manifest)),
        beat('trunk',':bus','Help Maha pack by the school atlas.',
            'Inside the puppet trunk, under the velvet, a map of the Faiyum. Maha has the price of one seat on a minibus. The driver refuses to count the puppet as a lap child.',
            pick('kiln','Put him in the potters’ straw crate.','A clay stamp seals the lid. “Tell the apprentice at Potters’ court to unpack him gently.”'),
            pick('wheel','Ride him to the wheel house on a sack of flax.','The driver ties the little man on top. The boat rocks with the engine.','Bent puppet hook')));
    echo(4,':house','hand',{open:'The watchmaker has added a second hand to the clock. It waves every hour.',grip:'A tiny punt pole holds the cuff open.'});

    story(4,'chalk','No fixed address',
        beat('route',':bus','Check the odd road in the school atlas.',
            'Somebody has drawn a road in chalk across Lake Manzala. Inside the cover are seven envelopes marked “No fixed address”. One is holding a tooth.',
            pick('shore','Trace it over the bird recorder’s wetlands map.','The road follows the reed beds. In summer it really does go through the lake.',null,['trace','Vanishing road','Find where the ink and chalk part company.']),
            pick('dates','Check the postmarks against the shift sheets.','All seven letters arrived on cotton paydays. They were meant for families at the shed.')),
        beat('tooth',fork('route','shore','blind','shed'),'Find the family with the missing tooth.',
            'A small boy with a gap in his smile says the tooth is for his sister. “She said it would fall out before hers. I owe her ten.” Their family follows the harvest.',
            pick('gift','Let him write on the envelope.','He draws a sister three times his height. A schoolmaster will know that family.'),
            pick('debt','Offer to deliver the ten pounds too.','He counts out ten coins. A fish porter knows the children on the boat.','Ten coins in a sock')),
        beat('post',fork('tooth','gift','office','market'),'Arrange a regular stop for the letters.',
            'The sister is waiting with her own tooth wrapped in paper. Neither child can prove who lost one first. Their mother has a practical question. “Can we still get letters when we move?”',
            pick('school','Ask the school to take mail for its pupils.','A canvas pouch goes on the atlas van. At the end of term it will travel to the desert.',c=>{c.give('School mail stamp');c.give('Ten coins in a sock',-1);}),
            pick('boats','Enrol the family with the fishing boats.','Every boat has a number. The youngest sailor paints it inside the boy’s schoolbag. “Tap it on the hatch and they’ll let you in.”',c=>{c.give('Lake mail token');c.give('Ten coins in a sock',-1);})),
        beat('circuit',':tower','Mark the first delivery on the arrival clock.',
            fork('post','school','The school van waits for the bell. The clock has two free slots.','A pigeon outruns the first mail boat. An envelope tied to its band asks for a return time.'),
            pick('early','Keep the dawn run for medicine.','The steward puts a red cross beside the first hour.','Red dispatch card'),
            pick('late','Hold the last run until after work.','A flock wheels above the cotton shed. At the bridge a man in a paper visor lifts a blind and beckons.','Evening dispatch card')));
    echo(4,':bus','post',{school:'A mail pouch brushes your wrist. Two baby teeth rattle in the same tin.',boats:'Someone has added boat numbers along the chalk road.'});

    story(4,'thaw','Meltwater',
        beat('ice',':market','Look under the basket weights.',
            c=>(c.f.ch3_ice==='crew'?'A deckhand remembers you from Alexandria and lifts the weights. ':c.f.ch3_ice==='market'?'An Alexandria trader has written “show them the pink one” in your name. ':'')+'Pink meltwater. The fish inside are perfectly fresh. The porter is on the hook for half a day’s catch.',
            pick('sample','Separate the ice from the catch.','Inside the pink block a strip of dye cloth floats loose. The cotton shed is upstream.',null,['scale','Tare weight','Match the load after the melt drains away.']),
            pick('barge','Follow the red barge to the weigh house.','You spot a woman feeding strips of rag between the blocks.',null,['sail','The red barge','Stay in the channel behind the ice boat.'])),
        beat('dye',fork('ice','sample','shed','scale'),'Ask why there is cloth inside the ice.',
            ['Wafaa','“If the strip bleeds the block has thawed once already. We started marking them after the sick season. You can tell who sold it to us by the stitch.”'],
            pick('public','Take a whole strip to the clerk.','The distributor’s initials show in red. The checkpoint will hold the next barge.'),
            pick('quiet','Cut off the initials. Ask for a fresh load.','She slips the stitch into her shoe. The distributor offers a single block in exchange for the rest.'),
            pick('trade','Call in the Alexandria shipment.','A sound load is on the way. The distributor waits at the bridge to find out who paid.',null,null,c=>!!c.f.ch3_ice)),
        beat('cold','bridge','Negotiate with the ice distributor.',
            c=>c.f.ds_dye==='quiet'?'One block is big enough to save the most expensive fish. The small fry will spoil.':'The fish need packing before the next boat. The distributor wants to pay in ice.',
            pick('split','Chip it fine. Give each stall a layer.','The porter saves the small fish too. He lends you his ice pick for the next load.','Ice pick'),
            pick('smoke','Rent the smoke shed with the refund.','The smoke reaches all the way to the landing. Your share of the stall money comes in a damp wad.',340),
            pick('charge','Have the clerk add spoilage to the claim.','Every stall gets a signed chit. Nobody makes a sale before lunch.',skill('haggling'),null,c=>c.f.ds_dye==='public')));
    echo(4,'market','cold',{split:'“Watch your step. The whole floor is wet.”',smoke:'The porter opens a tin of smoked mullet for you.',charge:'The porter has pinned a receipt to his shirt.'});

    story(4,'merit','Three pairs of shoes',
        beat('shade',':shed','Examine the canvas slippers in the shed.',
            c=>(c.f.ch3_names==='union'?'Your union contact sent a warning about heat on this shift. ':c.f.ch3_names==='private'?'The forewoman asks for the same privacy you offered the dockers. ':'')+'The footprints end halfway up the wall. Beyond them the roof rattles like a drum.',
            pick('climb','Climb the bale stack to the roof.','A girl is pulling a shade cloth across the rafters. There is blood on the rope.',null,['climb','Bale stack','Use the bindings to reach the roof.']),
            pick('listen','Answer the knocking.','She knocks your rhythm back and opens a hatch. You pass up a spare pair of gloves.',null,['echo','Up in the eaves','Tap the same signal on the timber.'])),
        beat('count',':office','Look for three girls on the claims sheet.',
            'One name. Three pairs of shoes. The sisters have been taking turns on a single contract to keep their mother at home. The eldest cut her hand on the roof.',
            pick('claim','Ask each sister for a separate statement.','Two agree. The youngest asks if you can keep her name off the sheet.'),
            pick('hours','Reconstruct the hours from the pay envelopes.','The hours alone make a case for a second contract.',skill('investigation'))),
        beat('apprentice','shed','Take the proposal back to the sisters.',
            fork('count','claim','The forewoman offers a contract to the two who signed. The youngest has a different idea.','“Another job on the same roof?” The youngest draws a picture of a sewing machine.'),
            pick('tailor','Help the youngest open a repair stall.','The first job is a long canvas shade. Payment is a bundle of leftover cloth.','Striped awning'),
            pick('union','Take the second contract to the sisters.','They read it sitting on the bales, stopping at every word they disagree with.',skill('arabicRead')),
            pick('uniondesk','Ask the dockers for a safety inspection.','The roof comes off in sections. The sisters are paid for the week it takes to fit the new one.',null,null,c=>c.f.ch3_names==='union')));
    echo(4,':shed','apprentice',{tailor:'A freshly sewn canopy pulls tight above you.',union:'Two pay envelopes hang on separate hooks.',uniondesk:'A ridge of cool air passes over the bales.'});

    story(4,'nest','The one that came second',
        beat('band','tower','Ask about the silent race clock.',
            'The winning pigeon has been home for hours. Its leg band has arrived on another bird. The steward’s nephew is refusing to come down from the tower.',
            pick('perch','Study the silhouettes on the upper ledge.','Two birds sitting on one nest. One of them is limping.',null,['photo','At the lip of the tower','Catch both birds against the sky.']),
            pick('lad','Give the boy a head start. Follow his scarf.','He leads you to a basket with a folded sling in it.',null,['chase','Across the stalls','Keep the red scarf in sight.'])),
        beat('nest',':blind','Read the rescue dates in the weather ledger.',
            'The first bird came in hurt. The boy cut the band and sent it home on a foster parent. His uncle says the family needs the prize.',
            pick('void','Give the second bird the time it earned.','The judges call it a draw with the next loft. There will have to be a fly-off.'),
            pick('rescue','Withdraw both birds. Register a rescue loft.','The recorder lends him a stamp and the spare key to the hide.','Loft key')),
        beat('flight',fork('nest','void','tower','blind'),'Help the boy train a new bird.',
            fork('nest','void','He has picked a small grey hen to fly the deciding race. “We can teach her one thing before tomorrow.”','A grey hen is ready to leave the hide. The boy wants her to be his first messenger.'),
            pick('lamp','Train her to a lamp.','She comes in after dark with a scrap of blue paper. You keep the lamp pattern.',skill('investigation')),
            pick('noise','Teach her the whistle for home.','By the third whistle the whole loft is sitting on your shoulders.','Clay bird whistle')));

    // V • Faiyum. A pottery strike, a poisoned field, a rare fossil and a very small boat.
    story(5,'lantern','The second sun',
        beat('lamp',fork('trunk','wheel','wheel','market'),'Help Maha test her new lantern.',
            ['Maha',c=>(c.f.ds_trunk==='wheel'?'The ferryman rides round on the wheel, still tied to the flax. ':c.f.ds_trunk==='kiln'?'You find the ferryman snug between two soup bowls. ':'A puppeteer is trying to get a boat to sail along the wall. ')+'“Every time I light a second wick he gets two shadows. I’m down to my last sheet.”'],
            pick('double','Cut a second boat for the other shadow.','Now the boat can pass itself on the lake. She sends you to the landing for a story.'),
            pick('lens','Hunt for curved glass at the garage.','A spare headlamp will throw one beam. The mechanic wants a seat in the first row.')),
        beat('role',fork('lamp','double','pier','car'),'Ask who should be in the second act.',
            fork('lamp','double','“One boat going out and one coming in? I know somebody who went out twice.” The fisherman writes his wife’s name on the gunwale.','“I once spent a night looking for a missing wheel. Turned out the ferryman was using it for a seat.”'),
            pick('repair','Build a wheel that goes the wrong way.','Maha makes a furious little mechanic out of a glove. The children start arguing about which way is wrong.'),
            pick('boat','Let the woman steer herself home.','The fisherman practises the part of the wind. His wife leans out of a window and tells him he is overdoing it.'),
            pick('fifth','Bring the fifth passenger back.','A familiar shape crawls under the sheet. An audience member in the back row shouts “I know this bit!”',null,null,c=>c.f.ds_fare==='walk')),
        beat('venue','chapel','See the gardener about the evening show.',
            'The gardener has two sites in mind. Above the canal the light will draw half the district. Behind the wall only the night watch will see it.',
            pick('square','Put up the screen by the canal.','The sheet fills with mosquitoes. The front row is delighted.',c=>{c.pass(35);c.money+=220;}),
            pick('dark','Play behind the wall.','A watchman sits down halfway through his round. When he stands up again his tea is cold. “Try channel nine at the museum after we pack up.”','Night watch ribbon'),
            pick('tent','Stretch the striped awning over the lamp.','The doors stay open and the light stays in the garden. A night guard whispers, “Channel nine at the museum. When you’re free.”',c=>c.give('Striped awning',-1),null,c=>c.has('Striped awning'))),
        beat('villain',':shrine','Listen to the recording in the earphones.',
            c=>'The attendant caught the show on the museum recorder. In the middle of the '+(c.f.ds_role==='repair'?'wheel argument':'return crossing')+' somebody in the audience shouts, “That’s what you told the driver in Bahariya!” A second voice hisses, “Quiet.”',
            pick('full','Keep the interruption on your copy.','Maha marks the reel “Bawiti. Play to the house caretaker.”','Audience reel'),
            pick('cut','Give the uncut reel to the attendant.','He makes a clean print for the players. You hear a second engine on the soundtrack.','Clean reel')));
    echo(5,':shrine','villain',{full:'On channel six, somebody in the audience is eating an apple.',cut:'Behind the counter a reel sits in an unmarked tin.'});

    story(5,'clay','The broken dozen',
        beat('clay',':market','Add up the broken bowls in the ledger.',
            'One broken bowl on each of twelve deliveries. Every loss has come out of Hala’s wages. On the next page she has calculated the cost of a new job.',
            pick('weigh','Check a packed crate against its tare mark.','There is room for eleven. The twelfth has been sitting on the scales.',null,['scale','An empty space','Compare the crate with twelve small bowls.']),
            pick('join','Put the fragments together.','Twelve identical handles. Ten have no glaze at the join. The clay was broken before it left the wheel.',skill('excavation'))),
        beat('firing',':pot','Look under the kiln shelf.',
            c=>(c.f.ch5_keeper_warning==='threaten'?'Hala meets you outside while Sayed works. ':'')+'A trial firing agreement. One sample from every batch goes to the buyer free. Hala taps the signature. “I had to hold his pen steady.”',
            pick('paper','Make a rubbing of the agreement.','There is a second signature from the lorry yard.',skill('investigation')),
            pick('fire','Have her make a spare at each firing.','She stamps a little flame on the bottom. “I want to be the one who gets to break the first one.”','Hala’s sample')),
        beat('kiln',fork('firing','paper','road','market'),'Settle the cost of the samples.',
            fork('firing','paper','The supply driver counts the pieces. “Somebody has to pay for the samples on the road.”','Three buyers are waiting. Hala holds up her thirteenth bowl. Each buyer puts up a hand.'),
            pick('shop','Licence the samples to Hala.','She puts a price on them, then doubles it the moment all three hands go up.','Maker’s clay seal'),
            pick('pooled','Share the cost across all the stalls.','The potters make a little bank shaped like a crocodile. Your first commission comes out of its mouth.',260)));
    echo(5,'market','kiln',{shop:'Hala has sold the sample shelf bare.',pooled:'The apprentice counts coins through a crocodile’s teeth.'});

    story(5,'reed','An orchard drinks first',
        beat('channel',':wheel','Look for blue notches on the measuring stick.',
            'The blue line marks the level due to a young orchard. The channel above it is running full. A lemon rolls down the dry bed below.',
            pick('gate','Trace the water back past the village.','A ditch runs into a field trial at the granary.',null,['mosaic','Where the water goes','Run the supply through the orchard branch.']),
            pick('fruit','Take the lemon to the gardener.','He has scraped the salt from six trees already. “Taste that. Even the peel is brackish.”')),
        beat('orchard',fork('channel','gate','granary','chapel'),'Find out who paid for the ditch.',
            'A school is testing which ancient grains can still grow in salty soil. They were told the field was unused. The first wheat comes up between the roots of the lemons.',
            pick('lift','Move the seedlings into trays.','The class takes the trays to the landing. They can finish the test on lake water.',skill('excavation')),
            pick('share','Give the lemons mornings and the wheat nights.','The gardener draws a sun and a moon on the sluice. Someone has to change it twice a day.')),
        beat('test',{exhibit:fork('orchard','lift','pier','wheel')},'See what the children built.',
            fork('orchard','lift','A floating garden on three planks. Water creeps round the roots.','They have made a float to move the gate when the level rises. It works until the wheel starts.'),
            pick('assist','Build in a hand lever.','The youngest pupil gets the first turn. Everyone goes home covered in mud.',skill('climbing')),
            pick('leave','Leave it for a full cycle.','An error shows up at the low mark. The children turn the chart over and start again.',c=>c.pass(55))),
        beat('seed','granary','Visit the new seed table.',
            fork('test','leave','The second graph is a lot less impressive. “That was the point,” says the teacher.','The class has grown a small crop. None of the pupils will eat the bread. They know exactly where the water came from.'),
            pick('west','Send a packet with the oasis driver.','The envelope has a small lemon drawn on the flap. “Bir Sitta. Compare notes.”'),
            pick('local','Plant a row at the school.','They hire you to put up a little fence. Enough grain stays behind for next year.',310)));
    echo(5,':granary','seed',{west:'A row of envelopes waits by the tray, each with a yellow lemon on the flap.',local:'Somebody has set a toy tractor in the sprouting wheat.'});

    story(5,'shadow','Footprints in the lunch break',
        beat('fluke',':camp','Lift the lid of the field lunch box.',
            'A tracing of a tiny foot on a sandwich wrapper. Rania’s cook has tucked it under the lid with a warning. “Before you get excited, I wear size forty-four.”',
            pick('cast','Look for the impression beside the tent.','In hard clay under the mat, five toes and a fan of lines running back.',null,['dig','Under the mat','Lift the loose sand away from the print.']),
            pick('camera','Check the backs of the survey photographs.','The same fan repeats every few metres, on both sides of the tyre marks.',skill('photography'))),
        beat('owner','car','Compare the print with the tyres at the garage.',
            'The mechanic rolls out a punctured tyre. A toy crocodile has been hammered into the tread to mark the way for a missing team.',
            pick('follow','Hire the mechanic to show you their last turn.','At the end of the marked trail three people are waving from a bus with its bonnet up.',null,['drive','Plastic tracks','Drive the ruts left by the survey bus.']),
            pick('horn','Signal the bus from the turnoff.','One long blast comes back from a side track. The driver asks for a belt and some thread.')),
        beat('bus','road','Ask the supply driver to help the stranded team.',
            fork('owner','horn','The supply driver has a spare belt in his lunch sack.','The last two passengers have enough water for the hour. The cook has been on the radio twice.'),
            pick('carry','Send the spare parts. Bring the cook along.','The team is back for supper. A little crocodile sits on every plate.','Rubber crocodile'),
            pick('tow','Tow the whole bus to the garage.','The cook accepts a ride with you. You get paid in cash and four oranges.',280)),
        beat('trail','camp','See what Rania has put on display.',
            '“What would you call this species?” The cook has labelled the tyre tracks with fake Latin. A group of students are making very careful copies.',
            pick('quiz','Ask them to prove him wrong.','A first-year student gets it from the seam along the tail. The cook offers him a job.',skill('investigation')),
            pick('guide','Turn it into a trail for visiting classes.','Even the staff take the wrong turn on the first day. The driver offers you the seat by the cook.','Track stencil')));
    echo(5,':camp','trail',{quiz:'An enormous seam has been circled in green crayon.',guide:'Visitors stamp their notebooks with small crocodile tracks.'});

    story(5,'saltbank','A house on a boat',
        beat('drift',':pier','Turn the palm map into the light.',
            'A girl has drawn a house on a boat. A man on the quay turns the paper sideways. “My house. On her boat.” A dust squall has stripped his roof down to the frame.',
            pick('lines','Push out before the mat sinks.','You catch the roof by its longest reed. The paint is still wet.',null,['sail','Reed roof','Keep a clear line between the fishing nets.']),
            pick('rope','Get a net under the loose corner.','The girl swims the net back herself. One plank comes up painted with stars.')),
        beat('sky',':chapel','Compare the roof with the gardener’s cradle.',
            'The cradle has the same stars. The girl’s father painted both before he went to sea. The tenant offers to buy a new roof if somebody can move the old one.',
            pick('keep','Salvage the painted plank.','She counts the stars and gives you a tiny piece for luck.','Painted star chip'),
            pick('trace','Copy the stars onto a new sail.','A fleet of small boats lines up to borrow the pattern.',skill('photography'))),
        beat('dock','pier','Find the girl on her boat.',
            fork('sky','keep','She has drawn one new star. “That’s where he was when he called yesterday.”','She holds the sail up to the sun. A hole in each star lets in a little light.'),
            pick('lesson','Help her plot the course to the port.','On the palm map a new line runs out to sea.',skill('riding')),
            pick('radio','Borrow the shore radio and call him.','He wants to know how many people had to get wet. She gives him an estimate.','Sailmaker’s pencil')));

    // VI • Western Desert. Work the dispatch board and follow the road used by the players.
    story(6,'secondvan','A van behind the van',
        beat('ears','refuge','Meet the old projectionist in Bawiti.',
            c=>(c.f.ds_villain==='full'?'The caretaker recognises the voice on Maha’s reel. “My brother. Never could watch a show in silence.”':c.f.ds_villain==='cut'?'The caretaker listens to the second engine on the clean reel. “That’s my projector.”':'A man who used to show films at the house is rewinding an old reel. A puppet boat comes to rest on his thumb.')+' He wants a lift for the players. Two vans keep turning up for the same booking.',
            pick('ticket','Compare the drivers’ tickets.','Two tickets, one serial number. The smaller print runs right to the edge of the paper.',null,['trace','One passenger too many','Spot the changes on the reprint.']),
            pick('motor','Listen at the gate when they start up.','The second van has no silencer. You hear the same rattle after every show.'),
            pick('name','Call his brother from the yard.','“The blue one is mine. Sit in the back of the white one and look up.”',null,null,c=>c.f.ds_villain==='full')),
        beat('van',{exhibit:fork('ears','motor','repair','post')},'Check the roof of the extra van.',
            'A wooden rack holds a second set of puppets, cut from stop signs. One man has a clock for a head. The conductor locks the rear doors and goes for a cigarette.',
            pick('hide','Stay behind the seats until the rehearsal.','The men behind the screen rehearse a skit about unpaid overtime. The clock swallows an entire family.',null,['stealth','Stage left','Keep out of the torch beams behind the screen.']),
            pick('ask','Tap the glass. Ask for a ticket.','“Drivers only.” When you ask how much they owe the theatre he tells you the theatre owes them.')),
        beat('matinee','road','Find the organiser at the dispatch office.',
            fork('van','hide','The clock head belongs to the youngest dispatcher. He goes pale when you ask about the family.','A row of ticket stubs runs along the desk. On the back of each is a little drawing of a driver’s family.'),
            pick('joint','Book a double bill with Maha.','Maha gives them the first half and the better screen. Nobody backstage can agree on the price.'),
            pick('alone','Give the drivers a private show at the depot.','Friends and family only. Three off-duty drivers turn up with folding stools tucked under one arm.'),
            pick('truck','Get the projectionist’s brother to carry both sets.','He offers to take both plays to Minya. The clock puppet rides on the dashboard.',null,null,c=>c.f.ds_ears==='name')),
        beat('boxoffice',fork('matinee','alone','convoy','tents'),'Take charge of the ticket box.',
            c=>c.f.ds_matinee==='truck'?'At a farewell supper the projectionist passes his hat round. It comes back unexpectedly heavy.':'The smallest hand in the crowd returns an adult ticket. “My father’s still driving.” Others are waiting behind her.',
            pick('credit','Keep the seats for the night shift.','They watch at dawn. At the end of the show the clock spits the family out again.','Night shift admission'),
            pick('refund','Refund every missing guest.','The drivers buy lamp oil with the change. The next performance starts in a car park.',skill('haggling'))));
    echo(6,':refuge','boxoffice',{credit:'A ticket marked “dawn” has been stapled to the old one.',refund:'A driver has written the location of a free show on the glass.'});

    story(6,'relay','The call nobody answered',
        beat('vanish',':post','Follow the row of pins on the route board.',
            c=>(c.f.ds_circuit==='early'?'A red cross from the pigeon tower marks the morning run. ':'')+'One truck leaves at dawn every Friday. It never checks back in. A new pin appears in the same hole a week later.',
            pick('tyre','Ask about the tyres kept at the shed.','The fitter says it comes home on a different set every week. There is a red crescent on the jack.'),
            pick('pin','Look for a second hole under the board.','A carbon sheet covers a ledger of trips made without a fare. Each page has a thumbprint from the well.')),
        beat('loss',fork('vanish','tyre','repair','well'),'Find the truck carrying patients.',
            ['Reem','“Friday clinic, round trip. They put these down as empty runs. Once, with an old man in my cab, I drove six hours before anyone took the call.” She shows you a cracked radio and an empty fuel gauge.'],
            pick('mast','Help her raise a mast above the chalk.','You lash two spare poles together. At the first click a woman in town asks after the old man.',null,['climb','Line of sight','Carry the aerial up the chalk ledge.']),
            pick('drum','Leave a sealed fuel drum at the water depot.','The village painters put a handprint on the lid. The next truck will know who was here.'),
            pick('escort','Reserve the dawn dispatch for Reem.','The little red card gets a second stamp. The mail driver will check in every Friday.',c=>c.give('Red dispatch card',-1),null,c=>c.has('Red dispatch card'))),
        beat('bypass','convoy','Agree on the escort signal with Aisha.',
            c=>(c.f.ds_loss==='mast'?'Your mast can reach all the way to Bawiti. ':c.f.ds_loss==='drum'?'The drum has survived its first night. ':'The mail driver taps the red card. ')+'“What if we’re out of sight?” Aisha asks. “Give me one way to bring my people back.”',
            pick('radio','Give Reem a regular radio window.','Two calls, then the plate number. The men at the checkpoint write it on the wall.','Escort frequency'),
            pick('oil','Make every truck carry a reserve for the next.','The convoy agrees to stop at every raised oil flag. Aisha paints one on the side of the tanker.','Convoy pennant')),
        beat('clinic',fork('bypass','radio','post','road'),'Get the Friday clinic on the board.',
            fork('loss','escort','Reem and the mail driver are already there. “Do I have to write the patients’ names?”','The Friday run has its first official number. The new ledger asks for every passenger’s address.'),
            pick('coded','Put a trip number in place of an address.','Seventeen passengers where there used to be none. Reem pencils a number on your palm. “Try this under the basin at Flag well.”',skill('arabicRead')),
            pick('blanks','Post the free seats. Keep no passenger list.','A woman with a bad knee claims the seat by the door. “I’ve been asking since March.”',skill('firstAid'))));
    echo(6,':post','clinic',{coded:'Every Friday, a row of little red dots beside a number.',blanks:'The board reads “Friday clinic. Seat by the door taken.”'});

    story(6,'saltgrain','Bed of glass',
        beat('soil','spring','Visit the trial plot at Bir Sitta.',
            c=>(c.f.ds_seed==='west'?'An envelope with a yellow lemon on it is propped against a brick. The school wants a reply. ':'The spring keeper fills an old shoe with grain. “Want to give me a hand?” ')+'In the back plot everything has gone white.',
            pick('ash','Brush back the crust without disturbing the roots.','The crust breaks into glinting flakes. The grains underneath are still intact.',null,['dig','Glass garden','Sweep between the first shoots.']),
            pick('cups','Compare two cups of water.','The older leaves are dusted white on their tops alone. The cup facing the road clouds over too.',skill('desert'))),
        beat('dust',{exhibit:fork('soil','ash','crystal','convoy')},'Find the source of the white dust.',
            'A lorry that sprays chalk slurry to mark the road has lost a washer. A rooster is walking around in brilliant white shoes.',
            pick('washer','Patch the valve at the repair shed.','A two-pound washer. The fitter puts the old one on a string over the door.'),
            pick('road','Give the marker crew a different line.','The chalk guide suggests a safer bend away from the plot. The crew lends you a flag.','Marker flag')),
        beat('seedbed','spring','Go back and check the shoots.',
            c=>(c.f.ds_seed==='west'?'The school’s wheat is up. ':'The grain in the shoe has germinated. ')+'The keeper wants to put in twice as much next year. The kitchen is short of greens already.',
            pick('bread','Leave this strip to the kitchen.','A handful of green shoots goes into your soup. The keeper writes down the yield.','Oasis seed packet'),
            pick('trial','Reserve a row for the next trial.','The class sends back a page of figures with a beetle pressed between the folds.',skill('investigation')),
            pick('compare','Run the second trial at the school instead.','Two sites, two different results. The keeper makes a copy for Minya.','Two-site field sheet',null,c=>c.f.ds_seed==='west')));
    echo(6,':spring','seedbed',{bread:'Fresh mint grows in a cracked clay pot.',trial:'A glass jar has been turned upside down over the seedlings.',compare:'Two rows of dates have been pinned above the taps.'});

    story(6,'frame','The photographer’s blind spot',
        beat('frame',':crystal','Hold the negatives up to the light.',
            'In every holiday group, behind the last shoulder, a child in a paper crown. Even in a photograph of a completely empty road.',
            pick('zoom','Enlarge the corner of the frame.','The crown is torn on the left. You have seen it on a poster at the museum.',null,['photo','One more face','Centre the face under the paper crown.']),
            pick('reverse','Look through the camera backwards.','A ragged piece of paper is trapped behind the glass. There is a rush job number on the edge.')),
        beat('model',fork('frame','zoom','museum','crystal'),'Find the sitter from the old portrait.',
            ['Lubna','“That face on the postcards? Mine. My father used his favourite negative to patch a light leak. I’m thirty now. People come here and ask my kids where they can find me.”'],
            pick('retire','Retire the old plate.','She holds it up to her daughter, who decides immediately that the crown is too small.'),
            pick('today','Take the same photograph today.','Lubna is a head taller than the photographer. He fetches a step.','Lubna’s present-day portrait')),
        beat('card',':museum','Check the rack of postcards.',
            fork('model','today','Lubna has written her own caption. The printer offers two prices.','Most of the stock has been sold. One packet remains, tied to a torn mailing list.'),
            pick('pay','Put every unsold card in Lubna’s hands.','She bills the kiosk for the empty slot. It is her first royalty.','Crowned postcard'),
            pick('swap','Give her the space for new work.','Her first exhibition is a row of family photographs of photographers. Nobody is looking at the camera.',skill('photography'))));
    echo(6,'crystal','card',{pay:'“Ask Lubna about prices.”',swap:'There is a photograph of the photographer looking out of a bus.'});

    story(6,'shears','The runaway tent',
        beat('guy','mushroom','Ask the guide where the blue tent went.',
            'One minute there was a wedding tent on the sand. The next there were two men holding a pair of scissors, staring after it. A blue speck moves on the horizon.',
            pick('sand','Track the pegs through the loose sand.','Three parallel furrows lead to the camel pens.',null,['storm','Runaway canvas','Brace in the gusts and reach the marker flags.']),
            pick('shade','Ask the children where to find the moving shade.','A small procession of bare feet leads away towards the hollow.')),
        beat('bride',fork('guy','sand','pens','cave'),'Catch the tail of the tent.',
            'The bride has beaten you to it. The damage runs all the way across the roof. “I can put this towards the sky or towards the guests.”',
            pick('stars','Cut the tear into a row of stars.','The two men with scissors finally have a use. The bride peeps through the stars.'),
            pick('runner','Take off both ends. Make a long blue runner.','The sky will have to do for a roof. The children unroll the cloth down the aisle.')),
        beat('guest','tents','Find the last guest at Salem’s camp.',
            'The musician has arrived without his drum. He taps a little pattern on the tea tray while the groom turns the buses inside out.',
            pick('tray','Learn his part on the tray.','The musician hands you two spoons and gets up to dance.',null,['echo','The tin tray','Tap back the drummer’s pattern.']),
            pick('drum','Help them check under the bridal seat.','The drum is right where the groom put it. A receipt from the photographer is caught under the strap.',skill('investigation'))),
        beat('portrait','crystal','Wait for the wedding party at the camera.',
            fork('bride','stars','Every guest has a star on their face.','The long runner comes right up to the tripod. The wind is getting up again.'),
            pick('snap','Take the picture before the wind changes.','For once everyone is in it, including the photographer.','Wedding contact print'),
            pick('wait','Wait for the next gust.','The blue cloth goes up. Seven people grab it. The bride buys the whole roll and pays you for the idea.',375)));
    echo(6,':tents','guest',{tray:'A pair of soup spoons lies across the middle.',drum:'A little drum rests on the tin tray.'});

    // VII • Siwa. The unwritten part of a performance and the return journey of a promise.
    story(7,'shadows','The audience on the roof',
        beat('shutters',':roof','Look behind the lantern maker’s shutters.',
            c=>(c.f.ds_matinee==='joint'?'Two companies are arguing over a single lamp. ':c.f.ds_boxoffice==='credit'?'Your dawn ticket gets you into a rehearsal. ':'A puppet family has been packed into an olive tin. ')+'“The front seats can see the puppets. The house opposite can see right up my sleeve.”',
            pick('lace','Stretch lace over the inner shutter.','A hundred tiny boats float up the wall. The lantern maker wants a scrap for his kitchen.'),
            pick('turn','Turn the lamp round. Let the neighbours see.','A woman opposite raises both thumbs. An entire family starts bringing chairs up the stairs.')),
        beat('voice',fork('shutters','lace','kitchen','lodge'),'Check who can hear the players.',
            ['Maha',fork('shutters','lace','“The cook can hear every word through a drain. He just sent me a better ending on a plate.”','“They can see our hands better than our puppets. The woman on the left is playing the ferryman with a fork.”')],
            pick('sign','Let the actors tell it with their hands.','A curved finger becomes a wave. Put two together and you have a gull.',skill('investigation')),
            pick('caller','Give the cook the last word.','He stands on an upturned pot. For his first line he asks what time the show starts.'),
            pick('siwi','Learn the cook’s line in Siwi.','He makes you wait for the answer. The neighbours start practising their reply.',null,null,c=>!!c.f.ch7_siwi)),
        beat('bill','roof','Return for the rooftop show.',
            c=>c.f.ds_voice==='sign'?'A girl in the audience copies the actors’ hands exactly. Behind her another child is teaching a smaller one.':'At the pause, someone on a third roof calls back. Maha’s audience is now four streets wide.',
            pick('join','Invite the other roofs into the story.','Now there are four endings. The fourth roof gets home before anybody else.','Four endings on a napkin'),
            pick('listen','Lower your own lamp. Watch them finish.','The last thing to disappear is the shadow of a hand waving from a window.','Perforated shade')),
        beat('play','out','Find the puppets in the coach luggage.',
            fork('bill','join','One of the endings needs a whole new cast. Maha draws a crocodile on the back of a parcel ticket.','Maha has left a blank space at the end of her script. “They did better without us.”'),
            pick('open','Put a blank sheet in the trunk for Minya.','It folds down to the size of a shirt pocket. The dispatcher marks it “wash by hand”.'),
            pick('reel','Send the whole performance south.','The reel goes in an empty tea tin. Somebody has taped the cook’s corrections to the lid.')));
    echo(7,':roof','bill',{join:'Other roofs still answer when you lift the latch.',listen:'A hand waves to you through the slats.'});

    story(7,'brine','The path that eats shoes',
        beat('measure',':salt','Check the cutter’s measuring stick.',
            'There are three sets of marks. Boots, sandals and bare feet. The last column stops in the middle of the lake. A radio on a shelf is stuck on transmit.',
            pick('radio','Answer when the button springs back.','A woman whispers, “He’s heard the engine. Kill it.” You can hear wings moving.'),
            pick('feet','Follow the footprints from shore.','You see a white wing caught on a strand of fishing line. The woman next to it has taken off her shoes.',null,['route','Salt flats','Cross the safe ridges and collect both marker lights.'])),
        beat('wing','salt','Help the ranger free the bird.',
            ['Ranger Rasha','“Watch the beak. He can have my shoes if he likes, but I do need that finger.” On his ankle a ring spins round and round.'],
            pick('ring','Photograph the band while she works.','Under the salt a date appears, three years before the lake flooded this path.',null,['photo','The salted ring','Focus on the mark under the bird’s knee.']),
            pick('boots','Wade in beside her. Hold the wing steady.','Rasha frees the last strand. You are holding one large feather and an empty shoe.',skill('firstAid')),
            pick('bird','Use the loft whistle to draw him forward.','He takes two brisk steps. Rasha lifts the line clear with her finger.','Ranger’s field pass',null,c=>c.has('Clay bird whistle'))),
        beat('reedbed',':trail','Find the matching band in the compass case.',
            'Rasha used to note every nesting site. A guide copied her map and now visitors are getting too close. She wants to try showing people just one place.',
            pick('hide','Offer a view from the old sunshade.','She paints a bird the size of a thumb above the new watching slot.'),
            pick('empty','Leave the map blank. Train guides in person.','The first group meets beside the well. Rasha asks you to draw the path from memory.')),
        beat('pass',fork('reedbed','hide','mawta','trail'),'Test the new bird walk.',
            fork('reedbed','hide','The first visitors arrive with a lantern and two folding chairs. Inside, a pair of wings fills the slot.','Someone has driven a stake into the wrong patch of salt. The guide gives you the mallet.'),
            pick('close','Close the walk for the nesting season.','Rasha puts a date on the gate. The birds move back within a week.','Nesting calendar'),
            pick('guide','Keep a single guided visit at dusk.','The visitors pay a little extra to wait for the flight out. Your share comes in salt-flecked notes.',310)));
    echo(7,':salt','pass',{close:'The walking stick is wrapped up for the season.',guide:'A lantern stands ready at the shore.'});

    story(7,'ghost','Room zero',
        beat('zero',':lodge','Check Mona’s wake-up list.',
            'Every morning at four someone in room zero asks for hot water. There are only six rooms. All of them have keys hanging behind the desk.',
            pick('stairs','Take the first kettle upstairs.','A hand reaches through a high window and comes back empty. A voice says “Cold again.”'),
            pick('carbon','Check the back of the old list.','The paper was cut from a larger ledger. The rest of the building has been taken down.',skill('arabicRead'))),
        beat('roofline','shali','Check the old lodge plans with the architect.',
            'A room up among the palm beams. The old laundry was built against the next house. A retired midwife still lives on the other side of the wall.',
            pick('ladder','Get permission to put a ladder in the lane.','She agrees, provided nobody looks into the courtyard.',null,['climb','Six palm beams','Climb to the window above the old laundry.']),
            pick('stairs','Take the long way round through the guest house.','She gets her kettle, quite hot this time. You get a tour of the rooftops.',c=>c.pass(20))),
        beat('cloth',fork('roofline','ladder','shali','guest'),'Meet the woman in room zero.',
            ['Um Azza','“I’ve been washing the children’s things upstairs since Mona was in school. When she took down the sign she told me I could stay. Now they want to put a staircase through my bed.”'],
            pick('stairs','Stand with her at the planning meeting.','She puts the old laundry lists on the table. Every person in the room finds a name they know.'),
            pick('move','Help her pick out a new room downstairs.','She tests the mattresses with an elbow and sends two of them away. “I can hear a kettle better down here.”')),
        beat('door','lodge','Take Mona the new door number.',
            fork('cloth','stairs','The staircase bends round a bed. The drawing has to go to the inspector with a photograph of the bend.','Mona has found the first set of keys. “Keep the old number?”'),
            pick('plaque','Hang a brass zero on the new door.','The breakfast boy brings water without having to ask. Um Azza leaves you a brass key.','Mona’s guest key'),
            pick('name','Let Um Azza paint her own name there.','In the morning a line of visitors forms with laundry and very small children.',skill('arabicRead'))));
    echo(7,':lodge','door',{plaque:'The first name on the list is circled in brass. In tiny letters beside it, “Laundry window, Shali.”',name:'Mona has written “Kettle for Um Azza” on every page.'});

    story(7,'wager','The oldest bowl',
        beat('bowl',':hill','Turn the crooked festival bowl over.',
            'A boy sits beside it taking bets. His grandmother says she can tell which family made a bowl even with her eyes shut. One family is missing from the table.',
            pick('texture','Let her trace the rim with one hand.','“There’s a chip where the glaze should be. Who packed these?” She sends for the cook.'),
            pick('tap','Tap the bowl against a date stone.','“Hear how it rings twice? A little hollow inside.” The kitchen has a matching lid.',null,['echo','Two notes in one bowl','Repeat the sounds at the serving table.'])),
        beat('kitchen','kitchen','Ask about the empty place at Dakrur.',
            'A family at the olive press used to bring the first oil. Last year somebody switched the good bottle for lamp oil. They have not shared a meal since.',
            pick('test','Ask the press owner to run another test.','He fills the glass tube. A thick layer settles at the bottom.'),
            pick('bottle','Look for the old bottle by the lamps.','One bottle has a thumbprint under the wax. There is no name.'),
            pick('seal','Compare the clay mark you got from Hala.','Both labels are sample marks. Both bottles left the press as gifts.','Pair of sample labels',null,c=>c.has('Maker’s clay seal'))),
        beat('table',{exhibit:fork('kitchen','bottle','roof','press')},'Check the labels against the feast list.',
            c=>(c.f.ds_kitchen==='seal'?'The paired labels fit on one cork. ':'')+'The bottles were to have gone together. The one marked “light” was for a lamp in memory of the woman who made the first bowl.',
            pick('both','Carry both bottles up the hill.','The men at the press let you use their linen and their best oil.'),
            pick('wife','Invite the family to bring the light.','The youngest daughter makes you practise carrying a lamp on a plate.')),
        beat('seat','hill','Go back to the feast.',
            fork('table','both','There are two bottles and just one empty seat. Someone makes room on the floor.','A little flame appears through the trees, then six more. The boy at the table puts all his money away.'),
            pick('supper','Stay and wash the bowls.','Under the last one the boy finds his grandmother’s initials. He pays out in dates.',c=>{c.give('Dakrur dates');c.pass(40);}),
            pick('story','Ask the grandmother who made the lid.','“I did. I had to. Her bowls were such funny shapes.” She draws you a pattern.','Bowl pattern')));
    echo(7,':hill','seat',{supper:'The bowls have been left upside down to show their makers’ marks.',story:'A lid fits exactly over the one crooked little bowl.'});

    story(7,'bells','Special delivery',
        beat('lens','spring','Help the boy with the lost spectacles.',
            c=>(c.has('Mona’s guest key')?'He recognises the brass key. “Did you bring Um Azza?” ':'')+'Three guests have claimed the same pair. They can all read the largest line on the card. So can you. It says “BATHS”.',
            pick('sun','Look for scratches in the sunlight.','Pairs of numbers have been etched where the arms fold.',skill('photography')),
            pick('read','Put each pair on the open guest ledger.','Through the smallest pair only a row of numbers comes into focus.')),
        beat('letters',':guest','Check the numbers against the palm abacus.',
            'Magnifying lenses for reading miniature messages. The first line has the name of a date grower engraved across an entire palm seed.',
            pick('deliver','Carry his message out to the coach station.','The engraver sends you ahead with a full pocket of seeds.'),
            pick('invite','Ask him to show the boy how it’s done.','He comes up the path with a jeweller’s eyepiece wedged under one eyebrow.')),
        beat('glass',fork('letters','deliver','out','path'),'Arrange the return message.',
            fork('letters','deliver','The date grower is on the coach. He has time to give you one empty stone.','The boy signs his name the way he has always wanted to. He shows you how to hold the point.'),
            pick('glass','Engrave two arrows pointing towards each other.','In the glass they meet at a single point.','Message lens'),
            pick('name','Sign your name on a date stone.','The grower gives you a card for the Minya bindery. “They like people who can write small.”','Binder’s introduction')));
    echo(7,':spring','glass',{glass:'Only three pairs of spectacles are left.',name:'The boy has engraved his name in the brass lip of the tray.'});

    // VIII • Minya. Choosing what stays on paper, who gets paid and who gets to answer.
    story(8,'castlist','The people behind the sheet',
        beat('cast','sew','See what the bookbinder is sewing.',
            c=>(c.f.ds_play==='open'?'A perfectly blank sheet has arrived from Siwa. ':c.f.ds_play==='reel'?'Maha’s reel is perched on a stack of books. The tin still smells of tea. ':c.f.ds_boxoffice?'The drivers from Bawiti have sent a bag of glove puppets. ':'A woman in the window is sewing black cloth around a tiny pair of wrists. ')+'“We want to take the play out on the train. They want a list of everyone in the company. Where do I start?”',
            pick('road','Find the people who drove the vans.','The station porter has an envelope full of unsigned overtime sheets.'),
            pick('stage','Find the people who made the hands.','A box of fingers has turned up in the plaster store. One still holds a wedding band.'),
            pick('mini','Show the binder the date grower’s tiny letters.','A miniature list has been sewn into the spine. He gives you a slip for the station porter.','Binder’s magnifier',null,c=>c.has('Binder’s introduction')||c.has('Message lens'))),
        beat('billhand',{exhibit:fork('cast','stage','casts','train')},'Find the first name left off the list.',
            c=>c.f.ds_cast==='stage'?'The ring is real. Inside the band, neatly engraved, “Salwa. Keep it safe this time.”':'The first signature ends just above the bottom edge of a map. Hold it sideways. “Salwa. Keep it safe this time.”',
            pick('visit','Ask Salwa why she stopped performing.','“Stopped? I’m the river.” Two yards of blue silk slide through her fingers.'),
            pick('observe','Watch the river act before you introduce yourself.','A woman with both sleeves rolled up coaxes a wave over the gunwale of the boat.',null,['stealth','The wings','Stay clear of the light until the curtain drops.'])),
        beat('billing','train','Agree on the programme with Maha and Salwa.',
            ['Maha',c=>c.f.ds_hand==='open'?'The ferryman waves, little finger last. “When the curtain comes up, who will they think made that happen?”':'Two hands meet under a scrap of blue silk. “They put my name in big letters. Ask anyone who makes the river.”'],
            pick('names','Print a line for everyone who wants their name there.','Salwa is first. A driver asks to be left off. Maha moves her own name down to the bottom.','Signed theatre programme'),
            pick('hands','Have the company sign with thumbprints.','No two waves in the printed river are alike. The inspectorate calls about the thirteenth print.','Thumbprint playbill'),
            pick('silent','Give the audience the stage for the last act.','The sheet rises. A passenger starts to tell a story about the first day she drove a bus.','Open stage pass',null,c=>c.f.ds_play==='open'||c.f.ds_matinee==='joint'||c.f.ds_billhand==='visit')),
        beat('playhouse','sugar','Find a berth for the company at the cane siding.',
            c=>'One flat truck is free. The porter looks at '+(c.f.ds_billing==='names'?'the list of names':c.f.ds_billing==='hands'?'the river of thumbprints':'the notes from the audience')+'. “If there’s another show on the way, I can probably make it stop.”',
            pick('tour','Send the show down the line.','At every stop a fresh face appears in the train window. Maha saves you a ticket.','Players’ rail pass'),
            pick('here','Unroll the sheet on the side of a cane wagon.','For a week the station becomes a theatre. At every performance one driver watches from the engine.',c=>{c.give('Corner of the screen');c.money+=360;})));
    echo(8,'train','playhouse',{tour:'The porter knows the entire story of the ferryman.',here:'A small railway timetable lists the performances.'});

    story(8,'plaster','One cast too many',
        beat('mould',':casts','Turn the plaster model to face the window.',
            'A painted baboon, hardly bigger than a teapot. When you lift it, a second set of feet stays on the board. The model maker pulls the blind down.',
            pick('watch','Stand back. Wait for the buyer.','The buyer wears the uniform of a freight clerk. He leaves his hat on the model’s head.',null,['stealth','The model shop','Cross between the pools of light in the yard.']),
            pick('lift','Brush the second feet clean.','The maker swears. Each foot is a seal for a separate shipping crate.',null,['dig','Beneath the plinth','Free the little seals from their bed.'])),
        beat('freight','store','Ask the packer which crate takes two seals.',
            '“The one that never leaves the platform.” A perfectly empty crate is being weighed and insured every Friday. The premiums are charged to the crew.',
            pick('empty','Move the crate to the platform in plain view.','A man in a pressed shirt claims it before it reaches the train.'),
            pick('dust','Dust the handle with orange chalk.','Only one person has orange fingers when the inspectors arrive.','Chalk handprint'),
            pick('clock','Send the clock puppet round with the crew.','As the clock swallows its first passenger the foreman brings out the payments book.',null,null,c=>!!c.f.ds_matinee)),
        beat('freightcase','office','Arrange a hearing at the inspectorate.',
            c=>c.f.ds_freight==='clock'?'The foreman is ready to pay the difference if the crew never performs that play again.':'“You have evidence against the foreman. His clerk signed all the forms. Who should be here when we open the books?”',
            pick('audit','Call a representative from each shift.','Twenty voices fit into an office with three chairs. Somebody brings a tin to hold the repayment.'),
            pick('deal','Let the clerk explain to the packers first.','The clerk produces pay envelopes going back six months. The foreman leaves by the side door.')),
        beat('repaid','store','Check the final payout.',
            fork('freightcase','audit','The collected premiums are enough to cover everyone except the casual loaders.','A line of names on the packing table ends in seven tick marks for men hired by the hour.'),
            pick('hour','Hold the balance until the loaders return.','Seven claim numbers go up at the gate. The packers offer to carry your kit.',skill('haggling')),
            pick('pot','Set up a fund for the next lost shift.','The first payment goes to the man who broke his toe moving the empty crate.','Packing crew token')));
    echo(8,':store','repaid',{hour:'Seven slips of paper flutter above the doorway.',pot:'A biscuit tin marked “lost hours” sits on a stack of straw.'});

    story(8,'siding','The bicycle carriage',
        beat('bike',':sugar','Try the coupling pin at the cane siding.',
            'The brass plate says a bicycle can travel free. Someone has loaded nine. The conductor will accept one explanation before he uncouples the whole wagon.',
            pick('wheel','Check the wheel numbers.','Eight of the bicycles have the same front wheel mark. The ninth has a hospital tag.',null,['trace','Puncture patches','Find the three marks the repairman left.']),
            pick('rider','Ask the rider with the red scarf.','“You’ve got the wrong end of the train.” She takes off at a run towards the engine.',null,['chase','Outrun a cane train','Follow the rider along the stationary wagons.'])),
        beat('pedal','clinic','Ask the night desk about the hospital tag.',
            'Nine nurses on a split shift. The ferry is out and the road passes a quarry with no lights. The bikes have to be on the far bank when the train arrives.',
            pick('ferry','Get the family boatman to take the wheels.','He has room if everyone helps with the crossing.'),
            pick('team','Recruit a team to light the route.','The wrestlers at Beni Hasan turn up with twelve lamps and one long rope.'),
            pick('relay','Call the clinic escort on the desert radio.','Reem knows a driver on this side of the river. He brings space for nine bikes.','Driver’s signal card',null,c=>c.f.ds_bypass==='radio')),
        beat('escort',c=>c.f.ds_pedal==='ferry'?'farm':c.f.ds_pedal==='relay'?'train':'gym','Meet the night escort.',
            c=>(c.f.ds_pedal==='ferry'?'Eight bikes fit in the boat. ':c.f.ds_pedal==='relay'?'The truck bed is full. ':'The rope has room for eight lamps. ')+'The last rider is a trainee on her first shift. “I’ll manage.”',
            pick('stay','Stay with her for the last trip.','She lectures you on sprained ankles all the way back. By the end you know how to wrap one.',c=>{c.pass(32);c.train('firstAid',54);}),
            pick('swap','Lend her the place of honour. Take the last bike.','She is already at work when you arrive. There is hot tea under your name.',skill('riding'))),
        beat('passage','sugar','Get the brass plate changed.',
            'The conductor taps the plate. “A bicycle may travel free.” He has a hammer, a set of punched letters and ten minutes to make that useful.',
            pick('shift','Add the words “per shift worker”.','The morning crew are the first to bring their bikes.','Railway cycle pass'),
            pick('fleet','Turn one wagon into a bike rack.','Nurses paint each slot a different colour. The conductor pays you for a day’s work.',460)));
    echo(8,':sugar','passage',{shift:'A second line in fresh brass reads “per shift worker”.',fleet:'An entire wagon rings with bicycle bells.'});

    story(8,'question','The writer of the question',
        beat('margin',':sew','Unpick a cord from the bindery scrap pile.',
            c=>(c.f.ch3_mender==='school'?'An apprentice sent a school exercise from Alexandria. ':c.f.ch3_mender==='archive'?'An apprentice sent a damaged index from Alexandria. ':'The binder has taught his apprentice to practise on old railway guides. ')+'On the inside fold, next to every mention of the ibis galleries, a tiny question mark.',
            pick('invert','Read the pages backwards.','Every mark faces a different way. Pairs lead from the garden to a particular wall.',skill('arabicRead')),
            pick('pierce','Check the light through the stitch holes.','With the paper folded twice the marks become an arrow. It points towards the boundary relief.',null,['stars','Needle holes','Fit the piercings onto the pattern of light.'])),
        beat('inkwork',{exhibit:fork('margin','invert','tomb','stela')},'Check the letter shapes on the stone.',
            'Two masons, each correcting the other’s work. A line that looks like a question is the edge of an unfinished bird. In the margin of the guide someone has written “My hand trembles too.”',
            pick('teach','Make a study of the unfinished stroke.','The binder will use it with students who have difficulty holding the pen.',skill('hieroglyphs')),
            pick('artist','Ask the survey crew about the writer.','A retired surveyor sometimes has lunch at the rest house. He still signs his name with a bird.')),
        beat('lesson','parish','Meet the retired surveyor at lunch.',
            ['Abdou','“I couldn’t make a straight line. They gave me the old forms to practise on. See how the bird turns back to check its tail? That was the first one they kept.”'],
            pick('paper','Ask him to sign another bird for the bindery.','He puts the date on it, then draws the bird holding a pencil.','Abdou’s bird'),
            pick('reed','Show him how to turn the reed in a wider grip.','The next bird stretches its wings all the way across the page.',skill('firstAid')),
            pick('send','Offer an exchange with the Alexandria apprentice.','The first two birds go into a cream envelope addressed to Alexandria.','Two hands exercise',null,c=>!!c.f.ch3_mender)),
        beat('leaf','sew','Choose a cover for Abdou’s exercise book.',
            fork('lesson','send','A return envelope contains a bird holding a needle in its beak.','Abdou has filled half the pages already. The rest are waiting for a second hand.'),
            pick('linen','Bind it in linen for the school.','A class of thirty signs the first page. By the last name most of the letters have feathers.','Practice alphabet'),
            pick('loose','Give each learner a loose leaf to send back.','The binder lends you a folding light box. “Bring a page to the inspectorate. Ask for the paper conservator.”','Folding light box')));
    echo(8,':sew','leaf',{linen:'The apprentice has sketched a bird holding up a book.',loose:'The first returned page is held flat by a spool of thread.'});

    story(8,'chicks','The stowaways',
        beat('chick',':train','Check under the bench on the platform.',
            'A little yellow beak, a broken lid and a startled railway porter. “It sneezed and the gentleman said excuse me. I thought it was his.”',
            pick('whistle','Call the chick back with a whistle.','Three of its brothers waddle out from behind the crates.',null,['echo','Little yellow passengers','Repeat the whistle from inside the box.']),
            pick('feed','Scatter a few grains near the bench.','You find four hungry mouths. The railway porter sells you the rest of his lunch for a good story.',skill('investigation'))),
        beat('brood','farm','Take the chicks to the island farm.',
            'The farmer’s daughter has an incubator, one handcart and a tray of eggs to turn. “My brother left me the business and joined the wrestling team.”',
            pick('fetch','Find her brother in the gym.','He admits he left without showing her how to use the flywheel.'),
            pick('build','Get a replacement handle cast.','The model maker can give you a mould. He wants proof that it works before signing it out.')),
        beat('home',fork('brood','fetch','gym','casts'),'Choose how to power the incubator.',
            'The flywheel has to turn once every hour. The four chicks watch you through the spokes. One of them sneezes.',
            pick('clock','Fit a timer from the station.','The porter gets a basket of eggs with the train times written on them.',skill('lockpicking')),
            pick('pedal','Use an old bicycle pedal.','It is the first exercise machine the entire team has agreed to use. A coach pays you for the design.',270)));
    echo(8,':farm','home',{clock:'Every hour a little bell rings. Four startled birds run under the lintel.',pedal:'A wrestler in a vest is turning a single pedal extremely slowly.'});

    // Private invitations. A refusal at one venue never blocks an open investigation.
    story(4,'shift','Letters by moonlight',
        only(c=>c.f.ds_circuit==='late',beat('sort',':bridge','Slip behind the checkpoint after the last run.',
            'A man in a paper visor lowers the blind. “The evening post is for people whose employers open the morning post. If you read one of those letters, you’ll never sort another.” Two sacks carry the same chalk mark.',
            pick('guard','Pass the lighted windows with the mail sack.','The watchman has laid out fourteen empty envelopes for a decoy run.',null,['stealth','The sorting shed','Carry the sack from shadow to shadow.']),
            pick('blind','Sort by the raised address marks.','You close your eyes. Seven houses. Each has a guard who collects letters on his way home.',null,['seal','Letters in relief','Follow the raised delivery marks.']))),
        beat('watch',':gate','Find the night drivers’ pouch by the stamp.',
            'A brass key is tied to the drawstring. There is a third sack behind an old chair. It contains letters from the women at the shed, written years ago.',
            pick('night','Join the night post. Keep the letters sealed.','The night guard signs your round into the site register. You may carry the pouch after the gate closes.','Night post badge'),
            pick('home','Take the old letters back to the shed.','The women open a front door in the back of a wardrobe. A little room holds a table, a kettle and a hundred undelivered replies.','Sorting room key')));
    echo(4,'shed','watch',{home:'The women leave a chair free for you in the sorting room.',night:'“You’re on the night round? Wait while I finish this.”'});

    story(5,'double','The crocodile’s autograph',
        only(c=>c.f.ds_venue==='dark'||c.f.ds_venue==='tent',beat('negative',':shrine','Answer the night watchman on channel nine.',
            '“You put on that show for us. Come down and see mine.” Below the museum a service lamp turns on a little painted crocodile. By turning the shutter he can make a signature appear under the tail.',
            pick('shade','Fit an extra mask to the lamp.','The name comes into focus, one stroke at a time. A pupil from the pottery school.',null,['stars','A creature of light','Line up the holes in the lamp masks.']),
            pick('flip','Ask him to turn the shutter over.','A fine outline of the tail has eaten into the brass. A pupil’s mark, dotted with soot.'))),
        beat('mask',':pot','Ask the apprentice about the mark on the tail.',
            '“I made it last winter. The man said he’d give me a cut if it made the guidebook.” The copper mask has a second setting for reading shallow carvings in low light.',
            pick('lens','Ask her to lend you the reading mask.','“Bring me a drawing from the sluice courts.” Her address is scratched on the back.','Copper reading mask'),
            pick('cart','Photograph the signature for the guidebook.','She makes a tiny crocodile for every guide in the district. Your share comes to 550 pounds.',550)));
    echo(5,':pot','mask',{lens:'A note from the court engineer says “That one saw more than I did.”',cart:'The little crocodiles line up on the damp shelf to dry.'});

    story(6,'crew','A red door in the sand',
        only(c=>c.f.ds_clinic==='coded',beat('dispatch',':well','Use Reem’s trip number at the well.',
            'The carrier lifts the enamel basin. A hidden dial. On Reem’s number a woman in Siwa asks, “Which side of the road are you on? We have two vehicles and exactly one driver.”',
            pick('driver','Offer to take the second vehicle.','A woman opens a red door under a canvas awning and hands you the keys.',null,['drive','Clinic road','Take the empty van along the marked track.']),
            pick('relief','Ask the carrier to share a run.','The carrier is a relief driver. “I take my exams on Friday. Tell me if I miss a flag.”',skill('desert')))),
        beat('permit','road','Check the second vehicle into the escort pool.',
            'Reem can ask the escort office for a place in the next caravan. The request is good for one trip. So is a voucher for the drivers’ hostel.',
            pick('seat','Have your name added to the westbound crew.','“Use it at the dispatch desk before you sign off. Don’t forget it’s a job.”','Relief driver permit',null,c=>!c.f.ch6_road),
            pick('worker','Nominate the relief driver instead.','A stamped card goes to the man at the well. On the line for recommendations you draw five stars.',skill('riding')),
            pick('hostel','Lodge with the dispatchers.','In a little room under the road the radio stays on all night. You learn an entire route by ear.','Crew hostel key')));
    echo(6,'well','permit',{seat:'“If they put you in the white van, check the mirror.”',worker:'The carrier is practising a three-point turn on a toy truck.',hostel:'The hostel kitchen has sent a meal down to the well.'});

    story(7,'bend','A staircase bent round a bed',
        only(c=>c.f.ds_door==='plaque'&&c.f.ds_cloth==='stairs',beat('shortcut',':shali','Ask at the laundry window for room zero.',
            'Um Azza’s bed now has the finest view of the old town. Between two strips of drying cloth a little stair runs through the walls. “I used this to get to births. Look where I’m pointing.”',
            pick('arch','Take the narrow arch above the ovens.','You come out beside a heap of lamps and a chipped blue jug.',null,['route','A path for one','Find the lamps without waking the cook.']),
            pick('cloth','Follow the clothesline along the parapet.','The whole way across the roofs, the knots are a handspan apart.',skill('climbing')))),
        beat('window',':roof','Ask who can use the laundry passage.',
            'The lantern maker points at the chipped jug. “A handful of pegs means one person. A jug of water means the lane is clear for everyone.”',
            pick('pegs','Leave a handful of pegs in the jug.','The maker leaves a wicket open for you in Shali.','Laundry wicket key'),
            pick('water','Fill it for the people in the lane.','One woman carries a baby through. Then come the schoolchildren, two donkeys and a delivery of melons.',skill('haggling'))));
    echo(7,':shali','window',{pegs:'The little wicket stands ajar.',water:'A row of pegs now marks the passage to the ovens.'});

    story(8,'proof','The blank page',
        only(c=>c.f.ds_leaf==='loose'||c.f.ds_billing==='hands',beat('paper',':office','Take a loose page to the inspectorate.',
            'A paper conservator is testing the marks on a pile of anonymous questionnaires. “Somebody has been matching Thumb Thirteen to a sample in the gallery log.” A tray slides under your chair.',
            pick('press','Put a stack of fresh paper on the tray.','A blind impression rises on the top sheet. It reads “Eye examinations. Casual staff.”',null,['trace','Pressure copy','Compare the indentations in both forms.']),
            pick('lift','Follow the tray back to the desk.','Someone has brought the log to a clerk in a white coat. His forms are all for eye examinations.'))),
        beat('roster','clinic','Ask the clinic why it needs a gallery log.',
            'The visiting optician has funding to examine a dozen workers. The supervisor gave him a list of the twelve who completed the least work in the dark. “I never asked which ones.”',
            pick('all','Add an open session at the gallery.','You are on the list as the person who volunteered to carry the lamps. The tomb attendant has the time.','Lamp inspection badge'),
            pick('clinic','Offer private appointments here instead.','A worker comes back to read the smallest word on the sign. She does it twice, once from across the road.',skill('firstAid'))));
    echo(8,'clinic','roster',{all:'“Two more lamps for the inspection team. They all want to try the chart.”',clinic:'A woman in red frames is reading the paper with her arms folded.'});

    // A second visit can show the other half of a scene even before the errand ends.
    echo(4,':blind','band',{perch:'One pencil sketch shows two pigeons sharing the same perch.',lad:'A small basket has left a damp oval on the page.'});
    echo(4,'tower','flight',{lamp:'At dusk a lamp in the tower calls in its newest messenger.',noise:'The boy whistles. The steward ducks.'});
    echo(4,':office','shade',{climb:'The forewoman has requested a longer ladder.',listen:'A request for six pairs of gloves lies on top of the form.'});
    echo(4,':bridge','sort',{guard:'Fourteen envelopes. Nothing in them but the smell of tea.',blind:'The handles of the cups are marked with raised street numbers.'});
    echo(5,'car','bus',{carry:'A coil of new belt hangs over the back of the mechanic’s chair.',tow:'“The survey team asked for a guarantee. I gave them my phone number.”'});
    echo(5,'pot','clay',{weigh:'Somebody has circled the number eleven in red chalk.',join:'Twelve small handles are laid out on a strip of burlap.'});
    echo(5,':chapel','drift',{lines:'Fresh paint from the roof has been matched to the blue on the cradle.',rope:'A star the size of your thumbnail has been painted under the cot.'});
    echo(5,'pier','dock',{lesson:'The fisherman has pinned the new course above his bunk.',radio:'“Her father sent a message for you. He says thank you.”'});
    echo(5,'camp','fluke',{cast:'The cook asks you to autograph the sandwich wrapper.',camera:'“I’ve had four requests for a signed print of that footprint.”'});
    echo(5,'shrine','negative',{shade:'Now the attendant wants a mask of his own.',flip:'The attendant keeps turning the brass over to check the artist’s mark.'});
    echo(6,':repair','dust',{washer:'The old washer swings in the draught.',road:'An arrow in white paint points away from the trial plot.'});
    echo(6,'crystal','portrait',{snap:'“A group portrait and I’m in it. I shall have to ask you for a copy.”',wait:'The photographer shows the windblown picture to every engaged couple.'});
    echo(6,':well','dispatch',{driver:'Two sets of keys lie side by side under the basin.',relief:'A rough diagram shows the flags in their correct order.'});
    echo(7,'press','bowl',{texture:'The owner knows the exact shape of the chip. He did it.',tap:'The owner knocks twice on his lunch bowl. “Similar, isn’t it?”'});
    echo(7,'lodge','zero',{stairs:'“I wash the kettles before bed. Leave the last one on the boil.”',carbon:'Mona has rescued the rest of the old ledger from the fireplace.'});
    echo(7,'guest','lens',{sun:'“Now I’ll have to put numbers on the spare ones as well.”',read:'Sheikh Yahya has had the very small entries copied onto bigger paper.'});
    echo(7,':trail','measure',{radio:'The radio has been wedged under the case to keep the button free.',feet:'A row of salt prints ends at the edge of the shelf.'});
    echo(7,'salt','wing',{ring:'A copy of your photograph arrives from the ranger’s office.',boots:'The cutter is drying a single shoe on a stick.',bird:'“Do that whistle again. The last time I counted eleven birds.”'});
    echo(7,'roof','shortcut',{arch:'There is a loaf of bread waiting by the jug.',cloth:'The lantern maker has tied fresh knots in the line.'});
    echo(8,'sugar','bike',{wheel:'“There’s a market in puncture repairs on that route.”',rider:'A red scarf hangs from the front of the engine.'});
    echo(8,'farm','escort',{stay:'The boatman knows the ankle drill by heart now.',swap:'A spare bicycle leans against a palm at the landing.'});
    echo(8,':parish','inkwork',{teach:'A child has added a beak to one of the dots.',artist:'Abdou has left a tiny feather between two blank pages.'});
    echo(8,'casts','mould',{watch:'A railway hat still sits on the model baboon.',lift:'The soles of the little feet are dusted with chalk.'});
    echo(8,'office','paper',{press:'The conservator keeps a single clean sheet over the tray.',lift:'The old gallery log has gone back into a cupboard.'});
    echo(8,':train','chick',{whistle:'Four yellow feathers stick out from behind the railway map.',feed:'A little trail of crumbs leads to the porter’s box.'});

    // Append approaches to existing scenes so old saves keep every step index.
    const main=(n,i)=>def(n).main[i];
    const option=(n,i,label,when,act,reply,game)=>main(n,i).options.push([label,act,reply,when,game]);
    const startShift=(c,h)=>c.pass((h*60-c.time%1440+1440)%1440);
    option(4,0,'Deliver the night post to the watch.',c=>c.has('Night post badge'),
        c=>{c.f.ch4_pass='mail';startShift(c,20);},
        'Mahrous reads the postmark without opening the letter. “Give it to me coming back. I like to have something to look forward to.”');
    option(4,10,'Tap the number on the lake mail token.',c=>c.f.ds_post==='boats',
        c=>{c.f.ch4_window=true;c.f.ds_mailEscape=true;},
        'A woman reads out the next number in the sequence. “You’re early.” The trapdoor swings open above you.');
    option(5,5,'Read the shallow relief with the copper mask.',c=>c.has('Copper reading mask'),
        c=>{c.f.ch5_plaques='mask';c.train('hieroglyphs',32);c.give('Sluice drawing');},
        'The carving leaps into view. You send a drawing back to the apprentice. A minute later she adds two little eyes to your crocodile.');
    option(5,13,'Take the empty seat in the recovered survey bus.',c=>!!c.f.ds_trail,
        c=>{c.f.ch5_ride='survey';c.give('Survey crew pass');},
        'The cook insists on checking the belt twice before you set off. He catches you counting oranges and offers you another.');
    const arrival=def(6).intro[1];
    def(6).intro[1]=c=>c.f.ch5_ride!=='survey'?arrival(c):
        'The bus leaves you at the barrier. A rubber crocodile marks its last turn in the dust. A lieutenant puts one foot on a traffic cone. “Everyone going beyond the oasis, come and see me.”';
    option(6,6,'Relay your position on the escort frequency.',c=>c.f.ds_bypass==='radio',
        c=>{c.f.ch6_storm='escort';c.pass(115);c.train('desert',32);},
        '“Two calls. Good. Stay there.” Reem talks you into the lee of the clinic truck. Hamdi waves from the cab at Flag well.');
    option(6,6,'Raise the convoy pennant and wait for the tanker.',c=>c.f.ds_bypass==='oil',
        c=>{c.f.ch6_storm='tanker';c.pass(145);},
        'Through the yellow dust you see a handprint on a fuel drum. The driver points to the back of the cab. A thermos rolls into your lap.');
    const permit=c=>c.has('Relief driver permit')&&!main(6,8).options[0][3](c);
    const road=main(6,8).text;
    main(6,8).text=c=>permit(c)?'“Road is closed to visitors. You can still take Reem’s place on the crew or study the old bellows here. Visit Far ridge before we pull the flags.”':road(c);
    option(6,8,'Work as relief driver with the Siwa caravan.',permit,
        c=>{c.f.ch6_road='siwa';c.f.ds_relief=true;c.give('Relief driver permit',-1);},
        'The dispatcher files the permit. “You’re in the white van. Check your mirror.”');
    option(7,7,'Take the passage through Um Azza’s laundry.',c=>c.has('Laundry wicket key'),
        c=>{c.f.ch7_run='laundry';if(c.has('Coffee in blue paper'))c.give('Coffee in blue paper',-1);},
        'Two women change the sheets just as you reach the wicket. Behind them a man asks very politely if anyone has gone through.');
    option(8,2,'Report for lamp duty with the visiting optician.',c=>c.has('Lamp inspection badge'),
        c=>{c.f.ch8_entry='optician';startShift(c,20);},
        'The attendant sets you down by the first jar and rubs his eyes. “Is it me or is that bird moving?”');
    option(8,10,'Use the bicycle crew’s spare pedal and spring.',c=>c.f.ds_home==='pedal',
        c=>{c.f.ch8_pair='spring';c.train('lockpicking',42);},
        'A quick turn of the incubator crank holds the first vane down. The spring takes exactly long enough to unwind.');
})();
