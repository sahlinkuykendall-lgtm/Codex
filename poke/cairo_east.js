// The people on the pavement are distinct from the hosts inside each door.
// A plus sign records an errand in progress. Nothing expires at the café.
const CairoEast=(()=>{
    const sites={
        roof:['roof','Nagi’s pigeons',nagi],gate:['roof','Iman’s water stand',iman],
        printers:['printers','Mai’s street press',mai],train:['printers','Bashir, porter',bashir],
        masons:['masons','Ayman, stone carver',ayman],workshop:['masons','Rasha’s mosaic bench',rasha],
        church:['church','Lydia’s choir sheets',lydia],stalls:['church','Fawzi’s book cart',fawzi]
    };
    const titles={roof:'Fig goes home',printers:'The last ramp',masons:'Blue swallow',church:'The binding song'};
    const later=['Leave for now.',()=>{}];
    const status=(c,id)=>c.f['street_'+sites[id][0]];
    const active=(c,id)=>!!sites[id]&&(sites[id][0]===id||!!status(c,id));
    const label=(c,id)=>active(c,id)?sites[id][1]:'';
    const exit=(c,route)=>c.bg==='archaeologist'&&c.old.c1_exit===route?c.old.c1_last:'';
    function use(c,id){
        if(!active(c,id))return false;
        sites[id][2](c,status(c,id));
        return true;
    }
    function entry(c,id,state,body,item){
        c.f['street_'+id]=state;
        if(item)c.bag[item]=1;
        c.note(titles[id],body);
    }
    Object.assign(ITEM_INFO,{
        'Fig’s time card':{key:1,desc:'Thirty-eight seconds from Bab Zuweila. Iman has crossed out the printed word OWNER and written BROTHER.'},
        'Ramses pocket map':{key:1,desc:'Unfold the station clock and the route to the ramp runs through the parcels hall. One corner has a crescent cut out for a thumb.'},
        'Swallow stencil':{key:1,desc:'A paper bird dusted blue at the edges. The tip of its wing is the print of a little finger.'},
        'Stitched refrain':{key:1,desc:'Two knots a finger apart on a strip of card. Push the thread through the first. Draw it tight at the second.'}
    });

    // Darb al-Ahmar. The bird's first loft and her present one are both home.
    function nagi(c,s){
        if(s==='ribbon')return c.say('Nagi','He tries the ribbon on Fig. She walks backwards until it comes off. He ties it to the coop instead.');
        if(s==='loft')return c.say('Nagi','“My sister sends me pictures of Fig eating breakfast. I get a bill for the grain at the end of the week.”');
        if(s)return c.say('Nagi','“Iman sells water by Bab Zuweila. Look for a grey hen with one white wing. Two quick taps, a pause, then one.”');
        const wager=exit(c,'quiet')==='ghost'?' He draws a melon on a blank entry card, just like your driver. “Loser buys.”':' “Loser buys a watermelon.”';
        c.say('Nagi','He taps the coop twice, waits, then taps once. Every head turns.\n\n“Fig still flies back to my sister’s old loft over the water stand. I say she can get here from Bab Zuweila in forty seconds. Iman says she’d rather live there.”'+wager,[
            ['Take the race clock.',()=>{
                entry(c,'roof','+race','Find Iman outside Bab Zuweila. Fig has one white wing. Start her with two quick taps, a pause and one more. Nagi will time her home.');
                c.say('Nagi','He rings his sister. “Get the one with the white wing ready.” A long silence. “Well, ask her.”');
            }],
            ['Take over a new nest box.',()=>{
                entry(c,'roof','+rescue','Fit a nest box at Iman’s water stand outside Bab Zuweila. Fig keeps going back to her first home.');
                c.say('Nagi','He puts the clock away and hands you a slatted box. “I made it weeks ago. Don’t tell my sister.”');
            }],later
        ]);
    }
    function iman(c,s){
        if(s==='ribbon')return c.say('Iman','“Thirty-eight seconds.” She saves a wedge of melon for her brother. “She took the long way, too.”');
        if(s==='loft')return c.say('Iman','A grey wing and a white one stretch out of the slats. “It was very peaceful here without her.” Iman is smiling.');
        function settle(){
            entry(c,'roof','loft','We put a new box above the water stand. Fig moved in. Nagi still brings her grain from the roof.');
            c.say('Iman','You bolt the box above the cart. Fig carries in a single twig. Then she takes it out again.\n\n“Exactly like Nagi. Three months to choose a chair.”');
        }
        if(s==='+rescue')return c.say('Iman','A grey pigeon with one white wing sleeps in a dented scoop. Iman holds up your box. Four holes in the wall fit four screws exactly.\n\n“He let you think this was your idea?”',[
            ['Fit the box to the old wall.',settle],later
        ]);
        function fly(){
            entry(c,'roof','ribbon','Fig beat the family record. Nagi put her ribbon on the coop by Umm Hassan’s roof. Iman owes him a watermelon.','Fig’s time card');
            c.say('The water stand','One white wing opens over the cups. You hit the clock. Fig banks round a line of shirts, cuts between the minarets and vanishes.\n\nAt thirty-eight seconds Nagi yells down the phone. Iman gives you the time card. “Ask him how big a melon we agreed on.”');
        }
        c.say('Iman','Nagi’s on the phone with his hand on the finish bell. Fig stands over a twig on the empty ledge. “You can still call it off. We could make her a box from this old crate.”',[
            ['Tap three times quickly.',()=>c.say('Iman','Six pigeons sit down to eat. “That’s the dinner call. Leave a gap before the last tap.”')],
            ['Tap twice. Wait. Tap once.',fly],
            ...(exit(c,'quiet')==='signal'?[['Have Iman repeat your signal.',()=>{
                c.f.street_echo=true;
                c.say('Iman','You remember how Amira answered a stranger over the radio. Iman taps back the same pattern on her copper jug. Fig answers with two steps and a hop.',fly);
            }]]:[]),
            ['Scratch the race. Fit the box.',settle],later
        ]);
        c.dialog.study='fig';
    }

    // Ramses. The direction on the block is reversed in the printed proof.
    function mai(c,s){
        if(s==='board')return c.say('Mai','“My father saw the arrow from his chair. First time in weeks he’s gone to the station without asking me to come.”');
        if(s==='tickets')return c.say('Mai','A cardboard clock hangs on her press. When you pull the minute hand, a folded ramp map comes out.');
        if(s)return c.say('Mai','“Bashir’s outside Ramses Station. He’s got the ink. Remember, what points right on the block points left on paper.”');
        const start=maps=>{
            entry(c,'printers',maps?'+pocket':'+poster','Take Mai’s '+(maps?'map block':'sign block')+' to Bashir outside Ramses Station. The ramp is left of the clock. The press reverses the arrow.');
            c.say('Mai','She oils a little hand roller. “Bashir’s by the luggage. We need an arrow pointing left, so think backwards when you set the type.”');
        };
        c.say('Mai','“My father followed every wheelchair sign in Ramses Station. Know what he found at the end?” She holds up a photograph of twelve steps.\n\n“I have one sheet of weatherproof stock. Do we put a sign under the clock or cut it up for pocket maps?”',[
            ['One big arrow by the clock.',()=>start(false)],
            ['Maps for the taxi queue.',()=>start(true)],later
        ]);
    }
    function bashir(c,s){
        if(s==='board')return c.say('Bashir','A stream of suitcases rolls under the new arrow. The porter has both hands free for his tea.');
        if(s==='tickets')return c.say('Bashir','He slips a map under a taxi wiper. The driver opens his glove box to show him six more.');
        const maps=s==='+pocket',crew=exit(c,'convoy');
        function print(bus){
            const extra=bus?(crew==='roster'?' Gamal sends back a picture of the route pinned up at the stop.':' The driver sends the directions to the other buses. Nobody has to sign.'):'';
            if(bus)c.f.street_bus=crew;
            if(maps){
                entry(c,'printers','tickets','Bashir’s maps lead from the taxi queue through the parcels hall to the ramp.'+extra,'Ramses pocket map');
                c.say('Bashir','You fold the clock down the middle. When it opens, a path runs left past the parcels window. Bashir puts the first copy in your pocket.'+extra);
            }else{
                entry(c,'printers','board','A new sign under the clock points left to the ramp. Mai’s father tried it first.'+extra);
                c.say('Bashir','You press the block into the sheet. Bashir hangs it under the clock, then takes it down. A man in a wheelchair holds out a hand. “About here, if you want me to see it.”\n\nMai’s father gets the first trip.'+extra);
            }
        }
        const mah=c.old.night_guest_help==='driver'?' You trace the route with two buttons, remembering the wheels of Maher’s toy bus.':'';
        c.say('Bashir','Facing the clock, you see the steps on the right and the ramp on the left. Bashir has a scrap of paper for a test print.'+mah,[
            ['Set the block pointing right.',()=>print(false)],
            ['Set it pointing left.',()=>c.say('Bashir','The printed arrow points straight at the steps. “Good thing we found that scrap. Turn the block around.”')],
            ...(['roster','blind'].includes(crew)?[[crew==='roster'?'Ask Gamal to test it too.':'Send a nameless proof to the driver.',()=>{
                c.say('The minibus',crew==='roster'?'Gamal sends a voice note. “Put the arrow to the right on the block. Can I make a copy for our stop?”':'Your driver sends back a photo of the print in his mirror. “Set it right. I can pass it on without the crew list.”',[
                    ['Print it. Share the route.',()=>print(true)],['Just the station run.',()=>print(false)],later
                ]);
            }]]:[]),later
        ]);
        c.dialog.study='press';
    }

    // City of the Dead. A family's own mosaic, separate from the deed and shrine.
    function ayman(c,s){
        if(s==='wall')return c.say('Ayman',c.f.street_mould?'Beside each little stone bird he sells, Ayman has stamped the name of the woman who first drew it.':'He has started cutting small stone birds. The first is a swallow. The second looks like a very surprised chicken.');
        if(s==='fountain')return c.say('Ayman','He takes the long way to work now so he can have a drink under his mother’s swallow.');
        if(s)return c.say('Ayman','“Rasha has the glass outside the Restoration yard. You’ll know her by the blue under her nails.”');
        const legal=exit(c,'legal');
        function take(cast,signed=false){
            entry(c,'masons',cast?'+cast':'+trace','Bring the '+(cast?'wax impression of the channels':'tracing of the swallow')+' to Rasha at the bench outside the Restoration yard. She and Ayman are rebuilding their mother’s mosaic.');
            if(signed){
                c.f.street_mould=true;
                return c.say('Ayman','A name shows up on the reverse. “Hoda Saber. That’s Mum.” '+(legal==='custody'?'You each keep a copy, the way you did with Amira.':'This time you check every letter with the family before you file the tracing.')+' “Tell Rasha we can put that back too.”');
            }
            c.say('Ayman',cast?'You lift the wax. From the bird’s beak a narrow channel runs downhill to a round hole.':'The pencil picks out a second, much smaller handprint at the wingtip. “Rasha was five when she helped Mum with that bit.”');
        }
        c.say('Ayman','A swallow is missing from a slab of stone. “Mum made it from blue bottles. When the wall came down, my sister saved every piece. Now she’s forgotten how it went together.”',[
            ['Trace the wing on paper.',()=>take(false)],
            ['Press wax into the grooves.',()=>take(true)],
            ...(legal==='file'||legal==='custody'||c.old.archive_solved?[[legal==='custody'?'Make twin rubbings of both sides.':'Catalogue both faces of the slab.',()=>take(false,true)]]:[]),later
        ]);
    }
    function rasha(c,s){
        if(s==='wall')return c.say('Rasha','Five blue fingerprints fan out from the wingtip. Five grown fingers hover over them for a moment.');
        if(s==='fountain')return c.say('Rasha',c.f.street_cup?'A boy dips the blue cup into the stream. When he lets go it swings against the stone like a little bell.':'A bicycle courier rinses a peach under the swallow’s beak. He leaves another on the bench for Rasha.');
        const signed=c.f.street_mould?' Her mother’s name goes back under the wing.':'';
        function water(cup){
            if(cup)c.f.street_cup=true;
            entry(c,'masons','fountain','Rasha set the swallow into a drinking fountain.'+signed+(cup?' We hung a little blue cup where the children can reach it.':' The old wingtip stayed in her pocket.'));
            c.say('Rasha','She angles the beak over the basin and opens the tap. Water draws a long silver line from its mouth.'+signed+(cup?' You hang a blue cup low, like the one at the tap you fixed in Giza. A small hand reaches up for it.':' She puts the last bit of blue glass in her pocket. “My thumb used to be that size.”'));
        }
        c.say('Rasha',(s==='+trace'?'Rasha fits her little finger into the smallest print. “We used to drink from its beak.”':'The channel in the wax fits a brass pipe. “This was the fountain outside our first house.”')+'\n\n“The whole wing fits on the new wall. If I set it over the basin, I’ll have to leave off the tip. Ayman says it’s up to us.”',[
            ['Keep the whole wing on the wall.',()=>{
                entry(c,'masons','wall','We rebuilt the swallow on the wall. Rasha’s childhood handprint makes the tip of its wing.'+signed,'Swallow stencil');
                c.say('Rasha','You hold up the stencil while she sets the last five pieces.'+signed+' She gives you the paper. “Mum spent years trying to get me to keep my hands off that wall.”');
            }],
            ['Give the street its fountain.',()=>water(false)],
            ...(c.old.route_water==='share'?[['Add a low cup like the Giza tap.',()=>water(true)]]:[]),later
        ]);
    }

    // Coptic Cairo. A work song survives in the spacing of a binder's stitches.
    function lydia(c,s){
        if(s==='choir')return c.say('Lydia','The singers have started leaving a place in the circle for whoever happens to answer from the street.');
        if(s==='folio')return c.say('Lydia','Her music stand holds a strip of knotted thread. “Fawzi’s granddaughter can follow it with her eyes shut. She makes me do it too.”');
        if(s)return c.say('Lydia','“The binder’s cart is outside the Book market. Wait for Fawzi to push his needle through. That’s when you answer.”');
        const deal=exit(c,'deal');
        const memory=deal==='advance'?' After the second voucher at the hotel, you check for a second sheet. Her father has written a whole verse on it.':deal==='receipt'?' Remembering the driver’s receipt, you offer to photograph it for her. She accepts.':'';
        const echo=c.old.night_tape||c.old.night_frequency==='tape'?' You leave your phone in your pocket. You know how far a recorded voice can travel.':'';
        function carry(ear){
            entry(c,'church',ear?'+ear':'+score','Find Fawzi’s cart outside the Book market. '+(ear?'Sing the missing answer.':'Help stitch a copy his granddaughter can feel.')+' Answer on the second beat, when the needle comes through.');
            c.say('Lydia',(ear?'You sing until you can find your part without her.'+echo:'She gives you the sheet. On the back a child has traced the holes with a finger.'+memory)+' “Fawzi’s outside the Book market. When he pushes the needle through, answer him.”');
        }
        c.say('Lydia','“Who holds the thread?” A beat of silence. “I do.”\n\nShe shows you two holes in a sheet of music. “My father sang that while he bound books. He’s forgotten the answer. My niece wants to learn it.”',[
            ['Learn it and lead the reply.',()=>carry(true)],
            ['Make a score you can feel.',()=>carry(false)],later
        ]);
    }
    function fawzi(c,s){
        if(s==='choir')return c.say('Fawzi','“Who holds the thread?” Three answers come from the book carts. Somebody in the next street gets it wrong on purpose.');
        if(s==='folio')return c.say('Fawzi','He has added a second page. Four green knots and a long, long loop. “That’s where she takes a breath.”');
        const ear=s==='+ear';
        function finish(drum){
            if(drum)c.f.street_rhythm=true;
            const intro=drum?'You tap the beat Aziz left for you on a tea glass. Fawzi takes a spoon out of his pocket. “I’ll do the rest.”\n\n':'';
            if(ear){
                entry(c,'church','choir','Lydia’s family song is back in the market. The binders answer Fawzi from cart to cart.');
                c.say('Fawzi',intro+'“I do.” A woman at the next cart sings it back. By the fourth book a whole circle has formed around the cart. Fawzi sings another verse. Lydia never taught you that one.');
            }else{
                entry(c,'church','folio','Fawzi stitched the answer into a book for his granddaughter. He let me keep the first practice strip.','Stitched refrain');
                c.say('Fawzi',intro+'A knot at each end of the answer. He guides his granddaughter’s hand across the page. She sings before his needle is clear. “That’s my girl. Always a little early.”');
            }
        }
        c.say('Fawzi','“Who holds the thread?” His hand lifts on the first beat. The needle comes through on the second. On the third he pulls it tight.',[
            [ear?'Sing over his question.':'Tie the first knot as he lifts.',()=>c.say('Fawzi','“We can’t both have the first beat.” He backs the needle out. “Wait till you see the point.”')],
            [ear?'Sing when the needle shows.':'Knot the thread on beat two.',()=>finish(false)],
            ...(c.old.night_guest_help==='drummer'?[['Play Aziz’s answering beat.',()=>finish(true)]]:[]),later
        ]);
        c.dialog.study='binding';
    }
    return {use,label,active};
})();
