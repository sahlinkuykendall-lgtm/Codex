// Small outdoor mysteries. The old description stays available from every prompt.
// Progress belongs to the local chapter. Cairo only sees the signed departure.
const FirstStories=(()=>{
    const cases=[],sites=new Map();
    function series(bg,title,key,rows){
        const q={bg,title,key:'lane_'+key,rows};
        cases.push(q);
        for(const [i,row] of rows.entries()){
            const id='c1'+bg+'_'+row[0];
            row[0]=id;
            if(sites.has(id)||STORY_SCRIPTS[id])throw Error('Occupied site '+id);
            sites.set(id,{q,i,row});
        }
    }
    // The two letters at a stop are permanent. A previous stop can change
    // the owner of an object, the price of a favour or who appears next.
    series('b','The extra wheel','wheel',[
        ['bicycle','A courier’s bicycle','An inspection pouch is chained to a child’s bicycle. A narrow front wheel sits beside it. Inside the spokes, an inspector’s seal made of sugar.',
         'Taste a flake.','Bag it in the shade.','Aniseed. You know the stall.','The vendor has pressed the rim into ground cumin.', 'Visit the spice stall.'],
        ['stall_spice','Siham',a=>a[0]?'“Before you tell me that’s evidence, smell your envelope.” Someone used discarded seal moulds for sweets.':'“My boy says you ate a wheel. Two pounds, please.” The little vendor grins and holds out a tin full of seals.',
         'Trade a sketch for the mould.','Ask for a demonstration.','You make a drawing for the boy. The mould still has a ticket number on it.','An old tram ticket softens the impact of the press. You can read the series backwards.', 'Check the number at the ticket kiosk.'],
        ['kiosk','The spare turnstile',a=>a[1]?'An abandoned wad of tickets has been feeding the little press. A line of schoolchildren starts behind you.':'The only surface that fits the mould is a disused brass turnstile at the side of the kiosk.',
         'File an order to cut off the crest.','Stamp a ring of stars around every sweet.','The boy gets the old wheel. He makes biscuits with holes in the middle.','The new batch glitters in a tin. His mother asks you to send the pattern to the print works in Cairo.',null]
    ]);
    series('b','A ferry for a king','king',[
        ['statues','The broken parade','A row of tiny paper boats lies between the statue fragments. The last one has a drawing of a king with a wooden leg. A boy whispers, “Can he cross without it?”',
         'Carve a splint from a date stalk.','Fold a seat into the boat.','He weighs his king and frowns. “Too tall for the bridge.”','The king sits, looking offended. “We’ll need a canopy.”','Find a scrap at the cloth stall.'],
        ['stall_cloth','The seamstress',a=>a[0]?'“A royal canopy? From my wedding samples?” She considers it.':'“A drawbridge it is, then. Hold the tape straight.”',
         'Use gold braid.','Use her old blue apron.','The cloth catches even the weakest breeze.','She cuts around the pocket. It still holds a button.', 'Take the fabric to the donkey cart.'],
        ['donkey','The procession',a=>a[1]?'The button holds the cloth down. The cart driver points to the empty space by his knee.':'The braid curls over the rail. Everyone wants a turn to drive the cart.',
         'Give the reins to the boy.','Let the other children build a fleet.','One very small king gets a procession through the village.','The king reaches the far bank in a convoy of folded schoolwork.',null]
    ]);
    series('b','The empty loft','loft',[
        ['souvenirs','Eight clay pigeons','Every pigeon has a tiny crack above its beak. “Blow gently,” says the woman selling them. Outside, something answers.',
         'Repeat the two low notes.','Try a falling trill.','A bird hops down from the awning. A red band circles one foot.','The answer comes from inside a vegetable basket.', 'Check the vegetable stall.'],
        ['stall_veg','A sleeping passenger',a=>a[0]?'The bird is asleep on a bed of parsley. A pencilled address runs around its leg ring.':'The woman holds out a handful of peas. The bird settles and you can read its ring.',
         'Write to the owner.','Let the vendor take charge.','An address in Tanis and a racing number go in your pocket.','The vendor brings out a shoebox lined with wool.', 'Check the crates in the village.'],
        ['crates','The race box',a=>a[1]?'An identical box sits on top of the stack. Its owner put back a weak bird before the race.':'The man from Tanis has sent several racing birds. One compartment holds a small painted egg.',
         'Send it home with the drivers.','Give it a season off here.','It goes north with the morning pigeons.','Now the clay whistles get an answer every morning.',null]
    ]);
    series('c','Under the blue paint','keel',[
        ['beachboat','A second name','Someone has sanded a fishing boat down to two names. The owner pays for one name at the harbour every year. A widow on the other side of town pays for the other.',
         'Trace the older letters.','Copy the registration.','The lettering runs right under the replacement plank.','Two names, one engine number.', 'Compare the hull at the boat trailer.'],
        ['boattrailer','Abla',a=>a[0]?'“Yes, that engine moves between boats. My husband built them both. Come and see.”':'Abla rubs the paper between her fingers. “That is his handwriting. He would have drawn a tail on the last letter.”',
         'Find the second engine mount.','Ask her to put both owners on record.','A spare coupling still fits. The family shared the motor.','She dictates the old agreement on a sheet of wrapping paper.', 'Meet her at the fish market.'],
        ['fishmarket','One engine, two families',a=>a[1]?'The families have signed. They want a way to settle the order of sailing.':'A small crowd tries the coupling, passing it round like a beautiful shell. “Who goes first?”',
         'Draw up alternating tides.','Run the two crews as one.','They chalk the hours on the market door. You get the first delivery fee.','A crew photo goes to the print works in Cairo with everyone’s share written on the back.',null]
    ]);
    series('c','The bitter jar','jar',[
        ['pots','The basil seller','Three pots in the shade. Three prices for the same basil. A woman offers you the most expensive. “If you can tell the difference.”',
         'Rub the leaves.','Look underneath.','The cheapest smells of salt.','There’s a layer of white grit on the cheap one.', 'Follow the salt trail to the pickup.'],
        ['pickup','A missing gasket',a=>a[0]?'White grit circles the spout of a water tank in the back.':'A dark stripe runs down the old water tank. A drop on your sleeve dries white.',
         'Make a seal out of rubber.','Move the jars to the front.','The next load arrives dry.','The driver leaves the last rack free.', 'Tell the driver at the town sign.'],
        ['sign','The driver',a=>a[1]?'“Less room now. Who gets the first water?”':'“One more job before dark. Where do you want me?”',
         'Fill the nursery barrels.','Make a run for the clinic.','The basil seller writes your share on a seed packet.','You have a fresh water contact if the desert road closes.',null]
    ]);
    series('c','The visitor’s chair','chair',[
        ['parasol1','A chair in the sand','A woman sits facing away from the sea. Beside her a second chair has left two pairs of holes. “Tell me when that truck moves.”',
         'Watch the road.','Offer to move the shade.','The truck uncovers a painted arrow on the hotel wall.','From the higher seat she can see the hotel’s service window.', 'Walk over to the beach hotel.'],
        ['hotel','The service window',a=>a[0]?'An old hotel porter is waving two fingers. He holds up two cups.':'The arrow leads to the linen hatch. A porter has saved two coffees on his windowsill.',
         'Borrow a tray.','Ask him to carry the cups.','You take a familiar path through the sand.','“I was wondering how long she’d make me wait.”', 'Bring the coffee to the other parasol.'],
        ['parasol2','Second honeymoon',a=>a[1]?'He takes the empty chair. She reaches across and stirs his cup.':'She tells you that every year on this day, her husband walks down that beach and proposes again. He is coming now.',
         'Leave the two of them alone.','Offer to take their picture.','A tip under the saucer. Two rings clink against the china.','The porter sends a print to the hotel desk every year. This one has a new face in the reflection.',null]
    ]);
    series('d','The wrong edition','date',[
        ['bench1','An evening paper','Somebody has folded the paper so the ferry times sit beside the obituaries. A heavily underlined date is tomorrow’s.',
         'Copy the printer’s mark.','Keep the folded section.','The composing room has a mark for a proof copy. This one has two.','A few words of type have come off on your palm.', 'Check the old department store.'],
        ['store','The window dresser',a=>a[0]?'A man in the window is pressing yesterday’s proofs flat under a dummy. “Any good news?”':'He shows you where he gets the proofs. “Off the train. A whole sack of them.”',
         'Trade him the shipping page.','Ask to see the whole sack.','You get the correction slip for the railway column.','There are three versions of the ferry timetable. All three give the same departure.', 'Find the buffer stop at the station.'],
        ['buffer','The railway edition',a=>a[1]?'The papers were printed for different cities. The conductor reads out the one thing they got wrong. “No ferry on Fridays.”':'The correction is printed on the reverse of the timetable. The conductor shakes his head. “Who reads the back?”',
         'Hang a correction at the platform.','Call the print works in Cairo.','The queue breaks up before the bus fills.','The typesetter promises to put a box around the change. Ask him in Cairo.',null]
    ]);
    series('d','One size too small','ring',[
        ['lifebelt','Paint on the rope','Letters in blue paint spell out the name of a different ferry. A deckhand says, “That one went to the breakers before I got here.”',
         'Ask how long he’s worked here.','Read the service date.','“Nine years.” His face changes when he hears it aloud.','Somebody has painted a seven over a one.', 'Look for the old customs house.'],
        ['customs','Storekeeper',a=>a[0]?'She turns back six years in the ledger. There is the sale, and here is a credit for safety stores.':'The ledger lists the deckhand as an apprentice. His first job was to carry six rings to the beach.',
         'Take a rubbing of the invoice.','Find the handover signature.','Every new belt was invoiced at the child rate.','A name you recognise from the fish market.', 'Ask at the fish market.'],
        ['fishmarket','The apprentice',a=>a[1]?'He signed when he was seventeen. Somebody handed him the form and told him it was for his wages.':'He pulls a little cork jacket out of a crate. “We never got the adult ones. The ferry’s got a new rack now.”',
         'Have him ask for an inspection.','Help the crew check the racks.','An inspector arrives with a tape measure and a list of boats.','Everyone chalks their size. You keep a copy of the crew’s safety signal.',null]
    ]);
    series('d','The voice on the bench','voice',[
        ['bench2','A school recorder','A pocket recorder plays a boy calling over the harbour. Every time the echo comes back he adds a word. A woman wants to know if your paper will buy it.',
         'Listen to the whole side.','Ask who made the tape.','The last reply comes a second too early.','“My sons. One here and one across the water.”', 'Take a ride out to the ferry landing and check the ferry.'],
        ['ferry1','The answer',a=>a[0]?'The brothers wave at each other across the engine housing. “You found us.”':'Two boys shout into opposite ends of a loose speaking tube. They invite you to try it.',
         'Ask them to say their names.','Send the sound of the water.','Two names come back in opposite order.','The echo sounds like an audience.', 'Find the little fishing boat.'],
        ['lakeboat','The floating studio',a=>a[1]?'A girl cups the microphone in both hands. The recording of the water lasts as long as the crossing.':'The boys and their sister want their first radio spot. Their mother wants an honest price.',
         'Send the demo to local radio.','Help them record a ferry guide.','A producer asks for a second tape in the children’s own time.','“Look to your left,” the boys begin together. The skipper buys the first copy.',null]
    ]);
    const read=(q)=>sflag(q.key)||[];
    for(const [id,{q,i,row}] of sites){
        const key='street_'+id,active=()=>read(q).length===i;
        STORY_SCRIPTS[id]=()=>active()?key:null;
        const prompt=()=>typeof row[2]==='function'?row[2](read(q)):row[2];
        scene(key,{speaker:row[1],text:prompt,get choices(){
            const resolve=n=>{
                if(!active())return;
                const a=read(q).concat(n);sflag(q.key,a);
                const last=i===q.rows.length-1;
                const reply=row[5+n]+(last?'':'\n\n'+row[7]);
                if(last){
                    taskDone(q.key);
                    if(n)skillXP('investigation',45);else storyPay(90,'Local work');
                }else task(q.key,'('+q.title+') '+row[7]);
                storyNote(q.title,reply);
                Game.save();Dlg.open(row[1],reply);
            };
            return [0,1].map(n=>({text:row[n+3],onSelect:()=>resolve(n)})).concat({text:'Leave it for now.',onSelect:()=>{
                const e=Game.map.ents.find(v=>v.id===id);if(e?.say)Dlg.open(...e.say);
            }});
        }});
    }
    function marks(g,m,cx,cy){
        if(!m.outdoor||Dlg.active||!Game.set.names)return;
        const b=pa(g);
        for(const e of m.ents){
            const s=sites.get(e.id);if(!s||e.gone||read(s.q).length!==s.i)continue;
            const x=Math.round(e.x+(e.w||0)/2-cx),y=Math.round(e.y+(e.d||0)-cy-12);
            if(Math.abs(e.x-Game.player.x)>210||Math.abs(e.y-Game.player.y)>164)continue;
            b.r(x-6,y-5,13,10,'#291b30').r(x-5,y-4,11,8,s.i?'#85e5ce':'#ffda87').line(x-5,y-4,x,y,'#835142').line(x,y,x+5,y-4,'#835142').r(x-1,y,3,2,'#9a4733');
        }
    }
    return {cases,marks,has:id=>sites.has(id)};
})();

// Cairo takes the signed version of the three local stories. Each invitation
// belongs to a different trade, and is still playable with a legacy departure.
const CairoAfter=(()=>{
    const links={
        inspector:['wheel','loft','king'],fixer:['keel','jar','chair'],journalist:['date','ring','voice']
    };
    const cases=[
        ['The spare plate','print',[
            ['printers','Turn over the loose sheet.',c=>({
                inspector:'“Someone wants a whole page of those sweet wrappers. I have orders from the village, but the old coat of arms is still on the plate.”',
                fixer:'“Two crews have sent me the same engine number. How do I put that on the boat cards without charging twice?”',
                journalist:'“My sister caught the wrong ferry last week. Now she wants proof I read everything I print. You know about that.”',
                archaeologist:'“Someone brought me a reversed impression of your camp stamp. I have a drawer full of people who want to use it.”'
            })[c.bg],
            'Run a proof in water-soluble ink.','Lock the plate and trace its owner.','The duplicate mark lifts cleanly. Underneath it sits a single name.','In the mirror you read a name worked into the bottom edge.'],
            ['masons','Find the maker’s mark.',a=>a[0]?'The mason passes over a mirror. “My father. He could cut his name backwards before he could write it.”':'He rubs his thumb over the damp paper. “My father. He cut that plate in our backyard.”',
            'Ask him to strike out the name.','Commission a signed replacement.','The plate will carry a date instead.','His daughter offers to engrave her grandfather’s name.'],
            ['gallery','Hang the test sheet.',a=>a[1]?'A glass case waits for three generations of work.':'The curator has found the year in a stock book.',
            'Give the plate to the apprentices.','Exhibit only the impression.','At closing time the students send you their first field stencil.','A porter at the gallery offers a letter of introduction.']
        ]],
        ['Whose turn?','water',[
            ['dock','Look under the spare oar.',c=>'A stack of brass tokens rolls out. A ferry worker catches the last one with a bare foot. “The early crews get every seat at the clinic. Some people can only get here at night.”',
            'Try a rotating boat list.','Take the late shift’s tokens.','A column for every morning crossing.','Thirty-two hot discs in a handkerchief.'],
            ['hospital','Ask for an evening surgery.',a=>a[0]?'“Thirty-two? I’ve got two hands and one afternoon.” A nurse turns a disc over. “What if we met them at the landing?”':'The nurse puts her fingernail on a row of blank spaces. “There. That’s everyone working inland.”',
            'Reserve the first appointment for each village.','Take a nurse on the launch.','The next boat must carry a village roster.','A nurse puts her bag under the skipper’s bench.'],
            ['garage','Give the mechanic the schedule.',a=>a[1]?'“She’ll need a case with a dry seal. And who goes for parts?”':'“An engine can wait. The patients can’t. Where do I put the spares?”',
            'Stock the river landings.','Put a kit on the desert buses.','A launch takes six orange cases upstream.','A coach pulls away with a white crescent on its toolbox.']
        ]],
        ['Proof of a picnic','garden',[
            ['gardens','Ask why the bench is empty.',c=>'A photographer is taking portraits of an empty bench. “People kept calling in sick to come here. Now I supply the view.”',
            'Sit just out of frame.','Watch through his viewfinder.','A woman sits down with a lunch pail.','A figure slips out of the trees holding a lunch pail.'],
            ['samira','Find the woman with the lunch pail.',a=>a[0]?'“I saw the lens move. It’s my first day off in five years. Do I have to share it?”':'“I was hoping he’d catch the two of us. You almost made it.” She lays a stack of paper flowers on the counter.',
            'Make a backdrop with the flowers.','Record the afternoon in her words.','She pins every flower at a different height.','She can name every boat on the river by its horn.'],
            ['tailor','Take the portrait order to the tailor.',a=>a[1]?'The tailor makes a pocket just big enough for a cassette.':'The tailor recognises the paper flowers from his own wedding.',
            'Keep the commission in the family.','Send the pattern to night workers.','The family pays you for a sitting.','Ten little packets go south by train. One comes back with an address.']
        ]]
    ];
    const gifts=[
        ['Apprentice stencil','Gallery introduction'],
        ['Launch repair tag','Coach repair tag'],
        ['Picnic portrait','Night workers’ address']
    ];
    function offer(c,id,add){
        if(c.handoff||c.f.ch2_complete)return;
        cases.forEach(([title,key,rows],j)=>{
            const k='ch2_after_'+key,a=c.f[k]||[],row=rows[a.length];
            if(!row||row[0]!==id)return;
            const history=c.old['lane_'+links[c.bg]?.[j]],known=history?.length===3;
            const can=known||c.bg==='archaeologist'&&[c.old.payroll,c.old.route_water,c.old.seat_copy][j];
            const lead=can?'A note has arrived for you. ':'';
            add((can?'✦ ':'')+row[1],()=>{
                const settle=n=>{
                    if((c.f[k]?.length||0)!==a.length)return;
                    c.f[k]=a.concat(n);
                    let reply=row[5+n],to=rows[a.length+1];
                    if(to)reply+='\n\n'+c.place(to[0]).name+'   /   '+to[1];
                    else{
                        const item=gifts[j][n];
                        c.bag[item]=1;reply+='\n\n'+item;
                        if(j===2&&!n)c.earn(240);
                        if(can){
                            c.f['ch2_pass_'+key]=true;
                            reply+='\n“Tell the people on the night shift you came through us.”';
                        }
                    }
                    c.note(title,reply);
                    if(to)c.notes[0].track=to[0];
                    c.autosave();c.say(title,reply);
                };
                const source=[
                    c.bg==='inspector'?'The sweets have '+(history?.[2]?'stars around their rims.':'a hole in the middle.'):c.bg==='fixer'?'The two hulls '+(history?.[2]?'share a crew.':'take turns on the tide.'):'The railway correction '+(history?.[2]?'arrived by phone.':'is in a photograph from the platform.'),
                    c.bg==='inspector'?'The message came in a pigeon basket.':c.bg==='fixer'?'The water driver sent your name ahead.':'A copy of a ferry safety report bears your initials.',
                    c.bg==='inspector'?'A little paper boat falls out of the envelope.':c.bg==='fixer'?'The hotel porter remembers you.':'The boys on the ferry want to know if Cairo sounds different.'
                ][j];
                const first=known?lead+source+'\n':can?'Someone from your dig has vouched for you.\n':'';
                const line=!a.length?(j===0&&!can?'A printer is trying to clean a plate. “This seal still works. It was retired three years ago. Someone’s ordering new ones.”':row[2](c)):row[2](a);
                c.say(title,(!a.length?first:'')+line,[[row[3],()=>settle(0)],[row[4],()=>settle(1)],['Leave for now.',()=>{}]]);
            });
        });
    }
    return {offer,cases,gifts};
})();
