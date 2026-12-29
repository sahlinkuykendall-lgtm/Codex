// Alexandria • Eight stories told across the public counters and the street.
// A bent brass clip marks someone at work. Only an accepted lead marks a room.
const AlexQuarters=(()=>{
    const {max,min,round,hypot,sin}=Math;
    const place=AlexCity.place;
    const stories=[];
    const read=(c,q)=>c.f.ch3_quarters?.[q.key]||[];
    const value=(v,a,c)=>typeof v==='function'?v(a,c):v;
    const street='outside';
    const ask=(where,who,text,...options)=>({where,who,text,options});
    const option=(label,reply,act,game,when)=>({label,reply,act,game,when});
    const add=(key,title,base,person,look,steps,aftermath)=>{
        const p=place(base);
        stories.push({key,title,base,person,look,steps,aftermath,x:p.x-64,y:p.y+34,d:p.d});
    };
    const pay=(sum,item)=>c=>{c.money+=sum;if(item)c.bag[item]=1;};
    const gift=item=>pay(0,item);
    const sign=(key,outcome,action)=>c=>{c.f['ch3_'+key]=outcome;action?.(c);};
    const note=(c,q,a=read(c,q))=>{
        const step=q.steps[a.length];
        if(!step)return null;
        const target=value(step.where,a,c),out=target===street,p=place(out?q.base:target);
        return {q,p,out,step,where:out?q.person+' outside '+p.name:p.exhibit+' at '+p.name};
    };
    const tasks=(c,id)=>stories.filter(q=>read(c,q).length).map(q=>note(c,q)).filter(t=>t?.p.id===id);
    function pin(c,t){
        c.pin=t.p.id;c.destination=null;c.toast(t.where+'    /    T  Main lead');
    }
    function scene(c,q){
        const a=read(c,q),t=note(c,q,a);
        if(!t)return c.say(q.person,value(q.aftermath,a,c));
        const d=t.step,who=d.who||q.person,next=[];
        for(const [i,o] of d.options.entries()){
            if(o.when&&!o.when(a,c))continue;
            const commit=()=>{
                if(read(c,q).length!==a.length)return;
                const answers=a.concat(i),before=c.money;
                (c.f.ch3_quarters||(c.f.ch3_quarters={}))[q.key]=answers;
                o.act?.(c,answers);
                c.pass(6);
                const reply=value(o.reply,answers,c)+(c.money>before?'    +'+(c.money-before)+' EGP':''),follow=note(c,q);
                let line=follow?'Next   /   '+follow.where:'';
                if(!follow){
                    if(c.pin===t.p.id)c.pin=null;
                    const trail=c.notes.find(v=>v.title===q.title)?.body?.split('\n\n').slice(1)||[];
                    const lead={balcony:'The hotel key rack has a brass clip.',radio:'Return to the tawla board at Café Thalassa.',mender:'Look for the blue atlas by the Greek index.',whistle:'Check the wheel at the tram depot.'};
                    const destination={balcony:'hotel',radio:'cafe',mender:'books',whistle:'depot'}[q.key];
                    const hook=invitations[destination]?.open(c.f)?lead[q.key]:'';
                    c.note(q.title,[reply,hook,...trail].filter(Boolean).join('\n\n'));Sfx.save();
                    if(hook)line=hook;
                }else{
                    const prev=c.notes.find(v=>v.title===q.title)?.body?.split('\n\n').slice(1)||[];
                    c.note(q.title,[line,...prev,reply].join('\n\n'));
                    c.notes[0].quarter=q.key;
                    if(!c.pin||c.pin===t.p.id)pin(c,follow);
                }
                c.saveCity();
                c.say(who,reply+(line?'\n\n'+line:''));
            };
            next.push([value(o.label,a,c),()=>{
                if(o.game)field(c,o.game,commit,()=>scene(c,q));
                else commit();
            }]);
        }
        next.push(['Leave it here for now.',()=>{}]);
        c.say(who+'   /   '+q.title,value(d.text,a,c),next);
    }
    function talk(c,q){
        const t=note(c,q);
        if(!t||t.out)return scene(c,q);
        c.say(q.person,'“I can keep an eye on things this end.”\n\n'+t.where,[
            ['Pin the address.',()=>pin(c,t)],['I remember.',()=>{}]]);
    }
    function inspect(c,p,look){
        const active=tasks(c,p.id).filter(t=>!t.out),inv=invite(c,p);
        if(!active.length&&!inv)return look();
        c.say(p.exhibit,'A brass clip holds a place for you.',[
            ...active.map(t=>[t.q.title+'    /    '+(t.step.who||t.q.person),()=>scene(c,t.q)]),
            ...(inv?[[inv.title,()=>visit(c,inv)]]:[]),
            ['Examine '+p.exhibit+'.',look],
            ['Step away.',()=>{}]
        ]);
    }
    function track(c,item){
        const q=stories.find(q=>q.key===item?.quarter);
        if(!q)return false;
        const t=note(c,q);
        if(!t)return false;
        pin(c,t);c.show=null;c.saveCity();return true;
    }
    function near(c){
        const q=stories.find(o=>hypot(c.x-o.x,c.y-o.y)<38);
        return q?{kind:'worker',label:q.person+'   /   '+q.title,q}:null;
    }
    // Reuse the expedition toolkit without touching the Cairo departure record.
    function field(c,spec,win,back){
        const a=c.activity={kind:'neighbourhood',ch:3,t:c.t,local:{main:c.time|0},sheet:c.sheet,f:c.f,
            skill:k=>SKILL_XP.filter(level=>(c.old.chapter1?.skills?.[k]||0)>=level).length-1,
            train:()=>{},pass:n=>c.pass(n)};
        const close=fn=>()=>{c.activity=null;c.hold=false;fn();};
        VoyageGames.start(a,spec,close(win),close(back));
    }
    function render(g,c){
        const s=min(Game.VW/480,Game.VH/300);
        g.save();g.translate(round((Game.VW-480*s)/2),round((Game.VH-300*s)/2));g.scale(s,s);
        VoyageGames.view(g,c.activity);
        g.restore();
    }
    // Qaitbay • The depth of a working boat changes what it can see.
    add('lamp','A light below the rail','fort','Layla',{skin:3,head:'hijab',headCol:CLOTH.ochre,top:CLOTH.navy,topKind:'utility',legs:CLOTH.navy},[
        ask(street,null,(a,c)=>(c.hour()>=18||c.hour()<6?'A green light blinks against your shoes.':'A triangle of sun climbs the wall.')+' Layla crouches behind a battered lamp. “I can see the jetty from the bridge of a ferry. Put me in a fishing boat and that rail eats the light.”',
            option('Test it from a skiff.','Yannis offers a seat in a boat the size of a bathtub. Look for the painted helmet in the dive shed.'),
            option('Go up to the yacht deck.','The purser agrees to a trial from the high deck. “Sign for the ladder. We’ve only just got it back.”'),
            option('Use the old pilot’s sighting.', 'The pilot puts you through to his former lookout. “Boat height was one boy standing in a bucket.”',null,null,(a,c)=>!!c.old.chapter1?.c1d_pilot)),
        ask(a=>a[0]===1?'yacht':'boat','Lookout',a=>a[0]===1?'“Now put your hand over the top half of the lens. From here it looks exactly like a ship coming at us.”':'The gunwale bangs the ladder. The light disappears each time a wave lifts the bow.',
            option('Take the sight between two crests.', 'One photo catches the light in the rusty lip of the rail. You mark the angle for Layla.',gift('Low angle photograph'),['photo','The sighting','Catch the frame before the boat rises.']),
            option('Tie a ribbon at the blind spot.', 'A yellow ribbon snaps above the worst angle. Somebody on the jetty ties another at the far end.',c=>c.rel('yannis',4))),
        ask('fort','Retired keeper',a=>a[1]===0?'He turns your print upside down. “There. On the water. See, we’ve got two lamps.”':'“Those ribbons. Haven’t seen a line like that since we used to bring the pilot in by lead.”',
            option('Angle the mirror towards the water.','The reflection reaches under the rail. In rough water it breaks into a hundred little lights.'),
            option('Rig a pair of low shutters.','The two shutters cut the beam into short pieces. Layla takes the mechanism apart just to see if she can put it together again.')),
        ask('fort','Retired keeper',a=>a[2]===0?'“The ferries will blot out your reflection for twenty seconds. The skippers will want a warning.”':'“Who gets to practise with the new code first?”',
            option('Have the fishing crews take turns.','A boy signals the night watch correctly on his third try. His father gets it on his fifth.',c=>c.rel('yannis',7),['echo','Practice on the mole','Copy the keeper’s signal.']),
            option('Invite the survey crew out instead.','The survey launch trails a tape through the light. Hoda sends you the shifts with the weakest current.',c=>c.rel('hoda',7))),
        ask(street,null,a=>'“'+(a[3]?'Hoda wants a copy for every launch.':'The fishermen want to keep watch from here.')+' If the harbour office lists this jetty they’ll want a fee every time a boat ties up.”',
            option('Leave it with the night keepers.','The keepers open the night landing to small boats. Yannis stows a reserve bottle for your dives.',sign('lamp','keepers',c=>c.rel('yannis',5))),
            option('Put the light on the official chart.','Three green triangles go onto the chart. Hoda circles the crossing at slack water. Your dive crew can now avoid the strong tide.',sign('lamp','chart',c=>c.rep('ministry',5))))
    ],(a,c)=>c.f.ch3_lamp==='chart'?'A fresh harbour chart curls against the lamp glass. “They put our name on it. And a little warning about the fee.”':'Two skiffs pull up without a sound. Layla lifts her hand off the shutter twice.');
    // Eastern Harbour • Three men on the payroll and six collecting water.
    add('names','Half a shift','launch','Assem',{skin:5,head:'cap',headCol:CLOTH.nile,top:CLOTH.linen,topKind:'vest',legs:CLOTH.olive},[
        ask(street,null,(a,c)=>(c.old.flags.ch2_crew?'“I heard about your crew in Cairo.” ':'')+'Assem fans a pair of leather gloves under a sunshade. “My brother went down on the quay. He worked a double in this heat. Two different bosses. Each remembers half a day.”',
            option('Trace the first load at the pier.','The first boss paid by the case. Look for the six crates delivered to the yacht.'),
            option('Check the second crew’s hotel receipts.','The last load went to Hotel Azur. The manager gives the men a key to the washroom after every shift.')),
        ask(a=>a[0]?'hotel':'yacht','Timekeeper',a=>a[0]?'“Washroom key seven. Issued at five, back at ten. He signed both times.”':'“I have six cases with a single thumbprint. I couldn’t tell you which of the six men it belongs to.”',
            option('Compare the two versions.', 'The old sheet has no lunch break. The new one has a full hour beginning five minutes before the accident.',gift('Amended shift sheet'),['trace','The inserted hour','Find the additions on the later copy.']),
            option('Take a statement off the record.', 'She writes out what she saw, folds it lengthways and seals it with a strip of cloth. “For his doctor’s eyes only.”',c=>c.rel('salah',6))),
        ask(a=>a[1]?'cafe':'survey','Assem’s brother',a=>a[1]?'“It’s okay. My doctor read it. He’ll write his own letter. Now, when they ask what happened next…”':'“Hoda’s got the two sheets on glass. She says it looks like I stopped to eat while they were putting me on a stretcher.”',
            option('Request paid recovery time.', 'He grins. “A week? I could find my kitchen table.” The request goes under his name.'),
            option('Ask for a relief crew on long shifts.', '“We’d see fewer overtime hours,” he says. “Might get the chance to spend the money.”')),
        ask(street,null,(a,c)=>(a[2]?'The second shift needs somewhere to rest.':'Three more men have brought slips from the clinic.')+(c.f.ch3_ice==='crew'?' The fish porters bring a second chest of ice.':' Assem has borrowed a length of sailcloth.'),
            option('Spend an hour rigging a shelter.', 'The first man under it sleeps before anyone can bring him tea. Dina takes the next turn at the ropes.',c=>{c.pass(60);c.rel('dina',8);}),
            option('Arrange turns at the launch office.', 'Dina hangs a string across the room and lends the crew half the chairs.',c=>c.rel('salah',4))),
        ask(street,null,a=>(a[2]?'The men agree to try a month of shorter shifts.':'The doctor signs off a week on full pay.')+' “The union would like to use our hours. We agreed they can have them without our names.”',
            option('Send the union a copy without names.', 'The next rota has two columns. The union puts you on the relief launch list. Ask Yannis before you book.',sign('names','union',c=>c.rep('ministry',4))),
            option('Close the file at the clinic.', 'The clinic locks away the originals. Assem hands you the envelope for your hours on the case.',sign('names','private',pay(850))))
    ],a=>a[4]?'“My brother made soup yesterday.” Assem produces a pot. “For practically the entire harbour.”':'Two crews play backgammon under the sailcloth. They trade places at the sound of a bell.');
    // Corniche • A hotel darkroom, a wedding and a nearly perfect alibi.
    add('balcony','The other bride','hotel','Salwa',{skin:2,hairStyle:'bob',hairCol:HAIRS[3],top:CLOTH.rose,topKind:'shirt',legs:CLOTH.navy,face:'glasses'},[
        ask(street,null,(a,c)=>(c.old.flags.ch2_wedding?'You recognise a face from the Fahmy wedding. ':'')+'Two brides lean out of adjacent windows in a ruined print. “Same afternoon, same flowers, same aunt. I’ve given each family the wrong album.”',
            option('Look for the old hotel photograph.','“There’s a picture of the entire hotel frontage at Cavafy House. Before they changed the room numbers.”'),
            option('Follow the hotel car to Misr Station.','A porter kept the ribbon off the bridal car. He put it in the lost property trunk at Misr Station.')),
        ask(a=>a[0]?'train':'poet','Nadia',a=>a[0]?'The ribbon has two words in gold. “Nadia and… well, both of us are Nadia.” The woman holding it laughs.':'A young bride traces the frontage with the tip of her veil. “Grandma’s room here. Ours just above it. They moved Grandma twice.”',
            option('Ask about the aunt in both pictures.', '“Aunt Gigi. She went downstairs between toasts because she’d promised to cry at both.” She knows which family ate first.'),
            option('Ask who tied the flowers.', '“My husband. See the little loop? He ties his shoes the same way.” You find a matching knot on the back of a chair.')),
        ask('cafe','Aunt Gigi',a=>a[1]?'“Yes, his mother showed him that. Here, try it.” Gigi pushes two strings across the board.':'“First there was rice pudding. Then I ran down four flights for more rice pudding. Don’t let them tell you the lift was working.”',
            option('Sort the photographs at the café.', 'The café cat plants a paw on one print. A porter in the background is lifting a wrapped bundle off the yacht.',gift('A wedding in the harbour')),
            option('Recreate the angle through the window.', 'A red wedding shawl draped over a case makes the perfect seat for a child. From the water you would swear it was a woman.',c=>c.rel('dina',4),['photo','Two windows','Catch the chair through the window.'])),
        ask('hotel','Both Nadias',a=>a[2]?'Gigi has a whole roll of the girls as children. The two brides are still arguing over the red shawl.':'“Can you get my mother out of the corner? She paid for the entire thing.” There’s half a face between two shoulders.',
            option('Leave the edges in. Use a wider mount.', 'In the wide shot the brides are leaning across to touch hands. Salwa cuts eight new mounts.',c=>c.pass(25)),
            option('Bind the two views as folding pages.', 'As you open the page, two matching balconies unfold over the spine.',c=>c.rel('salwa',5))),
        ask(street,null,a=>'Salwa turns the '+(a[3]?'folding page':'wide print')+' round. “They want to put one in the lobby. Both girls loved it. The families downstairs prefer to keep the feud going.”',
            option('Hang the photograph with their signatures.', 'By supper someone has put fresh jasmine under the frame. The porter offers you his spare room key.',sign('balcony','lobby',gift('Azur balcony key'))),
            option('Send both albums home in plain covers.', 'Two identical envelopes arrive at the desk with two identical fees. Salwa pays you out of the first.',sign('balcony','home',pay(550))))
    ],a=>a[4]?'Salwa waves a blue envelope. “A third wedding. One bride this time.”':'The aunt has booked a table for both families. Somebody had to bring two tables.');
    // Shatby • The binding is a second witness. Permission follows the owner.
    add('mender','The blue endpaper','books','Ferial',{skin:4,head:'hijab',headCol:CLOTH.lagoon,top:CLOTH.indigo,topKind:'jacket',legs:CLOTH.navy},[
        ask(street,null,(a,c)=>('“It’s the test for the bindery.” Ferial peels blue paper from a school atlas. A line of handwriting lifts with it. “They gave me waste to practise on.”')+(c.old.flags.ch2_credit==='sealed'?' She offers a sheet to cover the names.':''),
            option('Find an older edition at Cavafy House.', '“Look under the ink bottle. They use a map of the coast to keep the desk level.”'),
            option('Consult the map repairer at Nabi Daniel.','The caretaker has a drawer full of scraps from the same press. Ask beside the pasted maps.')),
        ask(a=>a[0]?'mosque':'poet','The repairer',a=>a[0]?'“The road to Rosetta. Look. At one time this was the only way to the ferry.”':'“A publisher wanted a pretty coastline. All these houses came off the plate.” She folds back the blue edge.',
            option('Lift the loose strip with steam.','The ink underneath forms a line of Greek. Ferial recognises the word for wages.',gift('Blue atlas strip'),['translate','The loose strip','Put the pay instruction in order.',['Pay','the woman','who sewed','these maps']]),
            option('Leave the glue. Trace the strokes.','The tracing has ten little forks. They mark payments by a woman who signed with a needle.',gift('Needle mark tracing'))),
        ask('books','Ferial',a=>a[1]?'“She folded ten sheets to a section. I’m only getting eight.” She adjusts the stops on her folding board.':'“I know exactly who that woman was. My grandmother always asked for her work.” A blank card waits beside the atlas.',
            option('Repeat the stitching in a sample.', 'Ferial shows you where to pass the thread. The book opens flat. A clerk offers her the test a day early.',c=>c.pass(25)),
            option('Make a filing card under the binder’s name.', 'A whole drawer in the catalogue now begins with the names of binders. The clerk hands you a cross-reference.',gift('Bindery cross-reference'))),
        ask('books','Examiners',a=>a[2]?'“We need somebody to read a drawer of shipping labels.” Ferial has two hours until her bus.':'Ferial has passed. She is holding the little slip so tight it has already started to curl.',
            option('Take the label shift together.', (a,c)=>c.f.ch3_scrolls?'Ferial and the archivist pay you for a corrected entry.':'Ferial spots a filing trick you can use at the jar catalogue. Hoda can pay for a full identification.',c=>{if(c.f.ch3_scrolls)c.money+=380;c.f.ch3_index=true;c.pass(40);}),
            option('Get her to the evening class instead.', 'At the front door, a class of eight push their chairs together to make room. The school pays the evening rate.',pay(320))),
        ask(street,null,a=>'“'+(a[3]?'They gave me a class key.':'They’ve offered me the afternoon desk.')+' I can give the old atlas to the school or let the archivist pay me for it.”',
            option('Put it on the school’s lending shelf.', 'A pupil has already traced the missing street on a sheet of tissue. The book comes back with the tracing tucked inside.',sign('mender','school',c=>c.rel('bishoy',8))),
            option('Ask the archive to buy the atlas.', 'She uses her first fee to pay for the next apprentice’s kit. You get her introduction to the night survey.',sign('mender','archive',c=>{c.f.ch3_pass=true;c.bag['Night permit']=1;})))
    ],a=>a[4]?'“My apprentice, Nabil. Show them the spine, Nabil.”':'Three children are waiting with library cards, all for the same atlas.');
    // Kom el-Shoqafa • Two jobs that depend on the same cold store.
    add('ice','The price of water','market','Maysa',{skin:4,head:'hijab',headCol:CLOTH.coral,top:CLOTH.nile,topKind:'tunic',legs:CLOTH.black},[
        ask(street,null,(a,c)=>c.old.chapter1?.c1d_scales?'“You did the scales at Port Said? Good. I’m buying fifteen kilos of ice, getting eleven, and losing the rest off the end of this cart.”':'A thin line of water runs off the end of Maysa’s cart. “Fifteen kilos I bought. Eleven I got. Four kilos to the street? I’d like to see that puddle.”',
            option('Try the scales with the pan dry.','She takes you aside. “Sabri uses the same pan at auction. Check the cord first.”'),
            option('Measure the ice at the tram depot.','Maysa whistles to her driver. “You’ll find my spare box on the platform with the old wheels.”')),
        ask(a=>a[0]?'depot':'market','Maysa’s driver',a=>a[0]?'A printed tare weight on the lid, a different one on the empty box. Somebody has swapped lids.':'“The cord keeps the pan steady in the wind.” He slides a second set of weights along the counter.',
            option('Test the load.', 'The steel box weighs exactly four kilos more than the wooden one on Maysa’s account. The scales are true.',gift('Cold store weights'),['scale','The empty box','Balance the empty ice box.']),
            option('Follow the batch numbers instead.', 'Six boxes came from the launch office. They all had metal liners. The store deducted for thin pine.',c=>c.rel('dina',4))),
        ask('launch','Cold store clerk',a=>a[1]?'She arranges the six labels on the desk and writes PINE under each. She looks at the steel box and starts again.':'“I weighed it empty myself. On Thursday.” The new boxes came on Friday. She sits down.',
            option('Refund everyone by the kilo.', 'There is a run on small change. A skipper puts his cap down and offers to count it.',c=>c.rep('ministry',3)),
            option('Issue a second delivery at cost.', 'The clerk brings down a man with a handcart. The men at the quay wave him into the shade.',c=>c.rel('salah',4))),
        ask(street,null,(a,c)=>(a[2]?'Another load arrives with the right lids.':'Maysa brings a whole sack of coins back from the quay.')+(c.f.ch3_names==='union'?' The relief crew offer to help pack the next load.':' One of the porters rubs the cold edge of the box across his forehead.'),
            option('Fit the chest with a drinking tap.', 'A porter runs a tin cup along the rail for anyone who wants a turn.',c=>c.rel('salah',4)),
            option('Try packing the lid with rice straw.', 'The last blade of ice is still sharp at the end of a test run. Maysa writes down how you did it.',c=>c.rel('maysa',5))),
        ask(street,null,a=>'“'+(a[3]?'I can take a longer route now.':'They’ve drunk half the load already.')+' The store is giving us a spare cart for a month. Where do we send it?”',
            option('Send cold water to the quay crews.', 'Two paper cups are waiting at the dive shed. Yannis puts you on the ice run. That includes a berth.',sign('ice','crew',c=>c.rel('yannis',6))),
            option('Share a cart among the night stalls.', 'Sabri gives you the difference on your fare. Show him the market tally before you book.',sign('ice','market',gift('Market tally'))))
    ],a=>a[4]?'Maysa has painted the names of six stalls on the same cart. The newest one says MUM.':'Three porters roll a chest across the quay. A tin cup rings against the handles.');
    // Serapeum • A working drain, and a dangerous room the player may visit later.
    add('drain','Something under the steps','pillar','Gaber',{skin:3,head:'cap',headCol:CLOTH.olive,top:CLOTH.ochre,topKind:'utility',legs:CLOTH.khaki,face:'tache'},[
        ask(street,null,(a,c)=>c.bag['Jar label photographs']?'Gaber has a photograph of the broken hoist. “Every time a tram goes by, that drum drops another inch.”':'A glass of tea on the step shivers every time a tram goes by. Gaber offers you the glass. “Put your ear there now. What do you hear?”',
            option('Listen for a second blow below.', '“Twice on the iron. My apprentice at Kom el-Shoqafa. We used to work that drain together.”'),
            option('Find the old watercourse.', 'He unrolls a plan on his knees. The last sheet peeled off on the bus. There’s a spare in the map room at Nabi Daniel.')),
        ask(a=>a[0]?'mosque':'catacombs','Hossam',a=>a[0]?'The plan gives the distance in the number of men it took to lift the inspection lids. “Two men here, then three, then a mule.”':'“He’s my uncle. He thinks he’s still my boss.” Two knocks through the pipe. “He’s also hard of hearing.”',
            option('Trace the drain to the broken join.', 'A crushed channel has sent water into a stairwell. A handwheel in the upper gallery can shift it.',gift('Drain survey'),['mosaic','Crossed pipes','Reconnect the channel beneath the steps.']),
            option('Get the maintenance keys from his uncle.', 'A ring of heavy keys changes hands on the street. “All of them, Uncle?” Gaber waves him on.',c=>c.rel('gaber',8))),
        ask('pillar','Hossam',a=>a[1]?'The keys let you try each wheel in turn. Behind one, a small inspection hatch opens into a landing.':'Water in the channel rises to the height of a reed carved into the stone. The wheel won’t stay shut.',
            option('Jam the valve. Lower the water.', 'The water drops slowly. You can see the landing, a hoist and a damp mark where a ladder used to be.'),
            option('Call the watch and borrow a pump.', 'It takes half an hour to find a hose. The watchman sets out three glasses and signs you in as a visitor.',c=>c.pass(30))),
        ask('pillar','Hossam',a=>a[2]?'At the end of the hose is a lead tag stamped with a bird’s foot.':'Where the water stood, a strip of lead is stuck to the wall. A bird’s foot or a little fork?',
            option('Cast the mark for Gaber.', 'A row of tiny cuts runs down the side of the cast. “Work days,” says Hossam. “We used to do the same on a stick.”',gift('Lead tag cast')),
            option('Check it against the maintenance book.', 'On the last page all the paid hours are in red. One mark just like the one on the tag sits against each name.',c=>c.rel('bishoy',5))),
        ask(street,null,(a,c)=>c.bag['Petamun’s first letter']?'“We could still brace that hoist before the next team goes down. Or leave a guide line on the landing.”':'“One length of rope left. The hoist could do with a second sling. The watchman wants a guide line across the gallery.”',
            option('Use the rope on the hoist.', (a,c)=>c.bag['Petamun’s first letter']?'The conservation team test the new sling and pay for the day.':'The sling holds the load for ten extra seconds. Gaber makes you try the release twice.',sign('drain','hoist',c=>{if(c.bag['Petamun’s first letter'])c.money+=620;})),
            option('Leave a safe route for the gallery watch.', 'The guard signs your survey slip. “Any night you like. Mind the wet steps.”',sign('drain','watch',c=>{c.f.ch3_pass=true;c.bag['Night permit']=1;})))
    ],a=>a[4]?'A white line now runs the length of the gallery.':'Hossam is teaching his uncle how to repair a pump. Gaber interrupts at regular intervals.');
    // Misr Station • At the travel hub the small case comes first.
    add('whistle','The passenger in the trunk','train','Saif',{skin:3,head:'cap',headCol:CLOTH.navy,top:CLOTH.linen,topKind:'jacket',legs:CLOTH.navy,face:'glasses'},[
        ask(street,null,'Saif unfolds a telegram. “Mona went home on the train. Her trunk went east in a van. Her cat got out and caught a tram. At this rate she’ll be the first of them home.”',
            option('Check the lost property trunk.', 'A kitten pictured on the luggage tag looks nothing like the description on the telegram. Saif hands you the key.'),
            option('Trace the van to the Delta minibuses.', '“The van dropped the trunk at the minibus stop. The driver took a collar off the wheel. Ask him by the ticket rolls.”')),
        ask(a=>a[0]?'bus':'train', 'Baggage clerk',a=>a[0]?'Wound round a ticket roll is a red collar. “He jumped off by the sea. He’s called Taxi.”':'Two eyes painted on the trunk look out over a little brass latch. Somebody has written TAXI above them.',
            option('Open the little brass box.', 'A round tin holds two dried fish and a whistle. Hotel Azur, seventh floor.',gift('Mona’s whistle'),['locks','The collar box','Line up the pins on the little tin.']),
            option('Ask the clerk to read out the telegram.', '“Taxi left his bell at Hotel Azur.” A cab driver waiting by the office has other business and goes away.',c=>c.rel('adel',5))),
        ask('hotel','Porter',a=>a[1]?'A cat trots past the key rack, pauses at the word “Taxi”, then carries on with its inspection.':'The cat looks at you. You blow the whistle. The cat stares at your hand.',
            option('Open a tin of sardines.', 'Taxi comes at speed. The porter shuts the door behind him. “Six months we’ve had that tin.”'),
            option('Open an empty suitcase and look away.', 'Three soft footsteps and the sound of a scarf being rearranged. Two yellow eyes appear above the rim.')),
        ask('hotel','Mona   /   by phone',(a,c)=>'“Does he look comfortable? '+(a[2]?'He’s got my good scarf, hasn’t he?”':'Ask if they have any more of those.”')+(c.f.ch3_balcony==='lobby'?' Two brides wave at you from the new portrait.':''),
            option('Take a picture for Mona.', 'She laughs for a full minute. “I’m sorry. I couldn’t see him. I thought I’d lost him.”',gift('Portrait of Taxi'),['photo','A portrait for Mona','Catch him between yawns.']),
            option('Hold the receiver to his ear.', '“Taxi?” A paw hooks around the cord. He pulls the earpiece down and sits on it.',c=>c.rel('adel',5))),
        ask(street,null,'Saif has a proper carrier now. “Mona’s uncle is on the next train. Or she’ll be back here herself in the morning. I’m happy to keep him company.”',
            option('Send him with her uncle.', 'Her uncle works the gallery. He puts your name down for the night survey.',sign('whistle','uncle',c=>{c.f.ch3_pass=true;c.bag['Night permit']=1;})),
            option('Wait with Saif until morning.', 'You see Mona through the train window. She is the only person who gets off backwards. Taxi never does let go of her scarf.',sign('whistle','mona',c=>{c.wait(7);c.money+=440;})))
    ],a=>a[4]?'A photograph of Taxi asleep on the porter’s cap goes up at the station.':'“Mona says he rode in first class. We’re going to get letters.”');
    // Raml • Recover an unfinished radio play without naming someone for them.
    add('radio','The sound of a fare','poet','Eman',{skin:2,hairStyle:'bob',hairCol:HAIRS[1],top:CLOTH.coral,topKind:'vest',legs:CLOTH.navy,face:'glasses'},[
        ask(street,null,'A tape reels back through Eman’s fingers. “The station wanted a play about the library. They cut six minutes of a boatman trying to get his wages. Now I can’t find the end.”',
            option('Listen for the boatman in the café.', 'The man who played him used to warm up at Café Thalassa. Sometimes the owner taped him from the counter.'),
            option('Read the uncut script at the library.', 'Eman gives you the shelf number. Someone filed the script under Maritime Law.')),
        ask(a=>a[0]?'books':'cafe','Producer',a=>a[0]?'Three pages of dialogue, two pages of accounts. Beside the last line someone has drawn a little fork.':'“I can get you two cups of tea or silence.” The proprietor switches the grinder off. From the tape, an oar dips into water.',
            option('Ask about the cut line.', '“He’d already been paid once. That’s the joke.” The boatman had gone back for a man who fell into the river.'),
            option('Isolate the signal under his voice.', 'Two calls from across the water. The ferry was answering another crew. A relay.',gift('Two calls on tape'),['echo','A second crew','Repeat the signal beneath the voice.'])),
        ask('launch','Dina',a=>a[1]?'“I know that call. They still use it on fishing boats.” Dina winds the tape back with a pencil.':'“I pay for a second trip. I pay for a rescue too.” Dina picks up the microphone. “Try telling a builder that only four men came across.”',
            option('Let Dina read the account.', 'Dina disputes every figure. Eman decides to keep all twelve minutes of the recording.',c=>c.rel('dina',8)),
            option('Ask permission to record the harbour.', 'The pier empties for lunch. Two distant bells argue over the hour. On tape, the voices on the crossing stay indistinct.',gift('Harbour tape'))),
        ask('poet','Producer',a=>a[2]?'“The boatman’s son offers his father’s outtakes if we credit him as the editor.”':'“Dina said we can use her voice if she signs off on the cut. The studio wants a name in the credits.”',
            option('Wait for a signed release.', 'An envelope comes with the name spelled out in block letters and one correction to the date.',c=>c.pass(45)),
            option('Record a new ending with the crew.', 'Four men try to speak into one microphone. The producer brings them back at different times.',c=>c.rep('keepers',4))),
        ask(street,null,(a,c)=>'“I’ve kept the argument over the second fare.” '+(c.f.ch3_heron?'You show her the fork beside Heron’s name. She heads back into the booth for one last line.':'She lets the sound of the oars play out over the titles.'),
            option('Broadcast it on the harbour frequency.', 'The jetty reports back first. The pilot offers to teach you his signal at Dina’s office once the disk is read.',sign('radio','air',gift('Pilot’s call sign'))),
            option('Arrange a listening room for the families.', 'By the second showing, the room above the café has a hand-painted sign. Eman gives you the ticket money.',sign('radio','room',pay(720))))
    ],a=>a[4]?'A queue stretches to the café. Eman counts heads and orders another dozen chairs.':'The pilot has asked for a repeat. Next time he wants to hear it on land.');

    // Invitations are deliberately absent from the city map. The person who
    // grants one gives the location. A visit spends the opportunity only on
    // answering. When you return to town the original bus ticket stays intact.
    const invitations={
        hotel:{flag:'ch3_azur',open:f=>f.ch3_balcony==='lobby',title:'Use the brass balcony key.',who:'On the hotel balcony',
            line:'The porter lends you a pair of opera glasses. The Theodora lies broadside with her lights on. Someone is taking down one of the dark awnings. “You have a minute before they see us.”',
            opts:[
                ['Photograph the delivery slips.','carbon','Two receipts hanging in a porthole have the same number. The porter finds the carbon in his delivery book. Proof for Radwan.',c=>{c.f.ch3_records=true;c.bag['Theodora freight carbon']=1;}],
                ['Watch the relief divers.','patrol','An hour before dawn the extra patrol comes off duty. The crew can now avoid the early patrol and give you cover until you pass the first pier.']
            ]},
        cafe:{flag:'ch3_loft',open:f=>f.ch3_radio==='room',title:'Climb to the listening room.',who:'Above Café Thalassa',
            line:'The final reel has run through. The voices are starting up again in the dark. A retired pilot rubs a pencil flat against the edge of the chart. “Does this still count as a return trip?”',
            opts:[
                ['Ask the pilot for his old chart.','tracing','A jetty on Lake Manzala curls out across a sheet of blue. His sister still works there. You fold the sheet in four.',c=>{if(!c.f.ch3_relief){c.f.ch3_relief='tracing';c.bag['Blue tracing']=1;}else c.rel('dina',7);}],
                ['Negotiate a fee for repeat broadcasts.','repeat','A young woman calculates the rate using the café till. You get a cut for the field recording.',pay(650)]
            ]},
        books:{flag:'ch3_atlas',open:f=>f.ch3_mender==='school',title:'Visit the map class.',who:'Ferial’s lending shelf',
            line:'Two rows of Atlas No. 4. A child lays her own map of sinking streets on top. “There was a story about a king’s body going down this road. Where does it go?”',
            opts:[
                ['Trace the way to the oasis.','desert','Behind the blue endpaper is a pencil line towards Siwa. The child signs her name at the head of the road.',c=>{c.f.ch3_oracle=true;}],
                ['Trace the coast to the jetty.','sea','The small islands in the harbour fit together like the pieces of a broken tower. A student volunteer agrees to show you the return channel.',gift('Harbour soundings')]
            ]},
        depot:{flag:'ch3_relay',open:f=>f.ch3_whistle==='mona',title:'Follow Saif into the dispatch booth.',who:'Depot night desk',
            line:'Saif has a telegram from Mona and a second one from the driver who found the trunk. The driver’s allowance for finding lost property is up for grabs.',
            opts:[
                ['Pay it into the depot tea fund.','crew','The conductor passes your name along the line. Flag an express from any tram stop to cut your travel time.',c=>c.rel('adel',10)],
                ['Offer to do the telegram run.','porter','You take the whole bundle down to the shelter and earn the late rate.',c=>{c.pass(35);c.money+=570;}]
            ]}
    };
    function invite(c,p){
        const t=invitations[p.id];
        return t&&!c.f[t.flag]&&t.open(c.f)?t:null;
    }
    function visit(c,t){
        const options=t.opts.map(([label,id,line,fn])=>[label,()=>{
            if(c.f[t.flag])return;
            const before=c.money;c.f[t.flag]=id;
            let reply=line;
            if(id==='tracing'&&c.f.ch3_relief)reply='He recognises his sister’s jetty in your notes. Dina sends him a copy of the interview.';
            fn?.(c);c.pass(12);
            if(c.money>before)reply+='   +'+(c.money-before)+' EGP';
            c.note(t.who,reply);c.saveCity();c.say(t.who,reply);
        }]);
        options.push(['Come back later.',()=>{}]);
        c.say(t.who,t.line,options);
    }
    const ink='#19203b',cream='#ffefbd',gold='#ffcb67',jade='#67f4d1',blue='#4786b5',coral='#ea6852',honey='#b77946';
    const sheets=new Map();
    function clip(a,x,y,on,t){
        const v=y+round(sin(t*3)*1.4),col=on?jade:gold;
        a.ell(x,v,9,9,'#1d284548').ell(x,v,7,7,ink).ell(x,v,6,6,col).ell(x,v,5,5,'#243c58');
        a.r(x-3,v-3,6,7,cream).hl(x-2,v-1,4,honey).hl(x-2,v+1,3,honey).r(x-2,v-5,4,3,col).hl(x-1,v-4,2,ink);
    }
    function work(a,q,x,y,t,outcome,night){
        const v=round(sin(t*4)),colour=outcome?jade:gold;
        a.ell(x+3,y+1,17,3,'#291e3e66');
        switch(q.key){
        case 'lamp':
            if(night||outcome){
                a.ell(x,y-7,19,15,'#c4ffdd24').ell(x,y-7,10,10,'#fdffd837');
                if(t%2<1)a.poly([[x,y-10],[x+44,y-3],[x+45,y+4]],'#ffffb648');
            }
            a.r(x-7,y-18,14,18,ink).r(x-4,y-15,8,12,colour).vl(x-2,y-13,7,cream)
              .r(x-10,y-17,20,3,honey).hl(x-10,y-17,20,gold).hl(x-9,y-3,18,honey)
              .r(x-3,y-21,6,4,ink).hl(x-2,y-21,4,gold);break;
        case 'names':
            a.r(x-13,y-8,24,9,ink).r(x-12,y-7,22,6,'#a2593d').r(x-10,y-11,14,9,cream);
            for(let i=0;i<3;i++)a.hl(x-8,y-9+i*2,10,blue);
            a.r(x+6,y-12+v,6,8,coral).hl(x+5,y-5+v,8,ink);break;
        case 'balcony':
            a.r(x-12,y-15,14,13,ink).r(x-11,y-14,12,11,blue).r(x-7,y-18,6,4,ink).ell(x-5,y-9,4,4,ink).ell(x-6,y-10,2,2,jade);
            for(let i=0;i<2;i++)a.r(x+3+i*5,y-9+i,9,10,cream).r(x+4+i*5,y-8+i,7,6,i?coral:blue);
            break;
        case 'mender':
            for(let i=0;i<3;i++)a.r(x-12+i,y-4*i-4,20,5,ink).r(x-11+i,y-4*i-3,18,3,i===1?coral:blue).hl(x-8+i,y-4*i-2,14,cream);
            a.line(x+8,y-11,x+16,y-13+v,gold).vl(x+16,y-13+v,9,cream);break;
        case 'ice':
            for(let i=0;i<3;i++)a.r(x-12+i*7,y-14+i*2,9,9,'#87d5ec').hl(x-11+i*7,y-13+i*2,7,'#ffffff');
            a.r(x-14,y-7,28,8,ink).r(x-13,y-6,26,6,blue).hl(x-13,y-6,26,cream).r(x-2,y-4,6,2,ink);
            a.hl(x+9,y+4,8+v*2,'#a2e5eb');break;
        case 'drain':
            a.ell(x,y-4,12,6,ink).ell(x,y-5,11,5,honey).ell(x,y-5,8,4,ink).ell(x,y-5,7,3,gold).ell(x,y-5,4,2,ink)
            .line(x+5,y-3,x+18,y+v,cream).r(x+10,y-12,5,9,blue).r(x+9,y-14,7,4,ink);break;
        case 'whistle':
            a.r(x-13,y-14,26,15,ink).r(x-12,y-13,24,12,'#964539').r(x-6,y-18,12,5,ink).hl(x-4,y-16,8,honey)
              .hl(x-12,y-10,24,gold).vl(x-9,y-13,12,honey).vl(x+8,y-13,12,honey).r(x-2,y-11,4,5,gold).r(x+3,y-8,6,4,cream);break;
        case 'radio':
            a.r(x-13,y-17,26,18,ink).r(x-12,y-16,24,16,'#955033').r(x-9,y-5,18,3,ink).px(x+3+v,y-4,coral);
            for(const u of [x-6,x+6]){
                a.ell(u,y-11,5,5,ink).ell(u,y-11,4,4,cream).ell(u,y-11,2,2,ink);
                a.px(u+round(3*Math.cos(t*4)),y-11+round(3*sin(t*4)),blue);
            }break;
        }
    }
    function draw(g,c,l,t,r,b){
        const a=pa(g),night=c.hour()<6||c.hour()>=18;
        for(const q of stories){
            if(q.x<l-60||q.x>r+60||q.y<t-8||q.y>b+70)continue;
            if(!sheets.has(q.key))sheets.set(q.key,personSheet(q.look));
            const time=Game.set.motion?0:c.t+q.d,phase=time%9,walk=phase>=3&&phase<4||phase>=6&&phase<7,
                go=min(1,max(0,phase-3),max(0,7-phase)),x=round(q.x-7*go),y=round(q.y-14*go);
            const outcome=c.f['ch3_'+q.key],active=read(c,q).length;
            work(a,q,q.x-27,q.y-8,time,outcome,night);
            if(hypot(c.x-x,c.y-y)<14){g.save();g.globalAlpha=.55;}
            const tool={lamp:'tools',names:'ledger',balcony:'print',mender:'post',ice:'case',drain:'tools',whistle:'tools',radio:'tools'}[q.key];
            const job=!walk&&go===0&&!c.dialog;
            c.actor(g,sheets.get(q.key),x,y,go===1?DIR.down:DIR.left,walk?1:0,phase*7,job?'reach':'');
            if(hypot(c.x-x,c.y-y)<14)g.restore();
            if(job)LivingWorld.hand(a,x,y,outcome?'ledger':tool,time,DIR.left);
            if(!c.dialog&&!c.show&&!outcome)clip(a,x,y-43,active,time);
        }
    }
    function room(g,c){
        const p=place(c.room),t=tasks(c,p.id).some(n=>!n.out);
        if(!(t||invite(c,p)))return;
        const a=pa(g);
        a.r(64,143,22,14,ink).r(65,144,20,12,honey).r(67,141,17,12,cream).hl(69,145,12,blue).hl(69,148,9,blue).r(74,139,4,6,gold);
        if(!c.dialog&&!c.show)clip(a,85,115,t,Game.set.motion?0:c.t);
    }
    // The four private invitations each get a little view over the dialogue.
    function cutaway(g,c){
        const q=invitations[c.room];
        if(!q||q.who!==c.dialog.who)return;
        const a=pa(g),t=Game.set.motion?0:c.t,h=Game.VH,w=Game.VW;
        const s=min(1,(h-147)/112,w/320);
        if(s<.5)return;
        g.save();g.translate(round(w/2-144*s),5);g.scale(s,s);
        a.r(-2,-2,292,108,ink).r(0,0,288,104,gold).r(1,1,286,102,'#855441');
        if(c.room==='hotel'){
            const night=c.hour()>=18||c.hour()<5;
            a.r(2,2,284,46,night?'#1d405d':'#fbba71').ell(76,23,12,12,cream).r(2,48,284,54,night?'#142f4c':'#427d99');
            for(let i=0;i<46;i++){
                const x=4+i*6,y=26+i*29%18;
                a.r(x,y,7,48-y,'#243751').hl(x,y,7,coral).r(x+2,y+3,2,3,i%3?gold:cream);
                a.hl(x,77+i*3%15,5,i%2?blue:'#569ba9');
            }
            const y=65+round(sin(t*2)*2);
            a.poly([[61,y],[244,y],[221,y+13],[77,y+13]],ink).hl(70,y+4,161,coral).r(93,y-9,114,9,cream).r(108,y-18,50,10,honey).vl(163,y-43,42,ink).hl(145,y-30,35,ink);
            for(let x=101;x<205;x+=10)a.r(x,y-7,6,4,blue);
            a.hl(90,y+16,123,'#8ccad5').r(2,91,284,11,'#683b39').hl(2,91,284,cream);
            for(const x of [16,264])a.vl(x,2,89,ink);
        }else if(c.room==='cafe'){
            a.r(4,4,280,96,'#6c3834').r(41,11,205,86,ink).r(45,14,197,80,'#366179');
            for(const x of [90,199]){
                a.ell(x,49,30,30,ink).ell(x,49,28,28,cream).ell(x,49,9,9,honey).ell(x,49,4,4,ink);
                for(let i=0;i<3;i++){
                    const r=i*2*Math.PI/3+t;
                    a.ell(x+round(Math.cos(r)*18),49+round(sin(r)*18),7,7,ink);
                }
            }
            a.hl(90,20,109,ink).r(124,61,39,19,honey).r(126,63,35,11,cream);
            a.line(143,73,143+round(12*sin(4*t)),64,coral);
            for(let i=0;i<7;i++)a.r(108+i*11,86,9,4,i===2?coral:cream);
        }else if(c.room==='books'){
            a.r(40,7,210,90,ink).r(43,10,204,84,cream).r(46,13,198,78,'#d7b26e').r(46,13,198,31,blue);
            a.poly([[73,44],[145,18],[169,44]],'#d7b26e');
            for(let i=0;i<8;i++)a.line(143,28,132+i*3,67,blue);
            a.vl(144,10,83,honey).hl(48,52,132,honey);
            for(let i=0;i<11;i++)a.r(167-i*10,44+round(i*3),4,3,coral);
            a.ell(67,74,5,5,ink).ell(67,74,3,3,gold).r(197,63,40,21,cream);
            for(let i=0;i<4;i++)a.hl(201,67+i*4,28-i*3,honey);
        }else{
            a.r(13,9,262,86,ink).r(17,13,254,78,'#314764');
            for(let i=0;i<3;i++){
                const x=31+i*82;
                a.r(x,20,60,62,ink).ell(x+30,47,22,22,honey).ell(x+30,47,19,19,cream);
                for(let j=0;j<12;j++)a.r(x+29+round(16*Math.cos(j*Math.PI/6)),46+round(16*sin(j*Math.PI/6)),2,2,ink);
                a.line(x+30,47,x+20,43,ink).line(x+30,47,x+30+round(14*sin(t*.6)),47-round(14*Math.cos(t*.6)),coral);
                a.hl(x+12,76,36,blue).hl(x+12,76,10+round(8*sin(t+i)),jade);
            }
        }
        g.restore();
    }
    return {stories,read,near,talk,inspect,note,tasks,track,draw,room,render,invite,cutaway};
})();
