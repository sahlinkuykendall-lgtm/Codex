// Lantern doors. The public shop and restricted workroom share one mystery.
// Position inside is part of the road save. A game never writes a choice until
// the player confirms success. The two benches can be worked in either order.
const Crossings=(()=>{
    const sites={};
    const counter=(label,text,left,a,right,b,game)=>({label,text,options:[[left,a],[right,b]],game});
    const room=(i,name,host,prop,job,sample,decision)=>({i,name,host,prop,steps:[job,sample,decision]});
    const pair=(n,guard,pass,first,second)=>sites[n]={guard,pass,rooms:[first,second]};
    const prior=(i,a,b)=>s=>s[i]===0?a:b;
    const D=counter,R=room;
    pair(4,'A relief patrol is searching the ice boats for stolen fuel. Only pilots can go through the tally room.',
        c=>c.f.ch3_lamp==='keepers'?'Give the keepers’ signal.':c.f.ch3_lamp==='chart'?'Unroll the chart from Alexandria.':c.f.ch2_pass_water?'Call the clinic launch.':null,
        R(0,'The kite loft','Safaa','loom',
        D('Red sail','A child’s paper hawk pulls at a reel. There are numbers sewn into the tail.','Unwind the tail.','The numbers repeat at every knot.','Count against the wind.','The last knot lifts at a bend in the canal.','trace'),
        D('Three hooks','Someone uses the roof to signal the far bank. A hook on the chimney is still warm.','Hang the red sail.','A boat pulls away from the ice quay.','Hang the white rag.','An engine on the far bank falls silent.'),
        D('Safaa',prior(1,'“That is my brother. He thinks it’s safe to bring the insulin across.”','“Good. My brother saw the white flag. But his ice is melting.”'),'Call the patrol for an escort.','A pilot sends up a braided cord with his number.','Send her the tide marks.','Safaa puts the hawk in your hands. The school can copy it.')),
        R(8,'Ice quay','The pilot','wheel',
        D('Weighing pan','The scales begin at two. That is exactly the weight of an empty medicine tin.','Balance the pan.','The pilot has been buying the ice out of his own pocket.','Check the empty tins.','Under each lid is a thumbprint in red ink.','scale'),
        D('Cold locker',prior(2,'The escort left the seal intact. A motor rattles under the ice.','A corner of white paper points to an air gap in the ice.'),'Lay the tins on cork.','A thin skin of frost melts off the glass.','Pack a second chest.','The crew lines it with wet straw.'),
        D('The pilot',prior(4,'“One trip. Where do I stop?”','“Two crews now. Who gives the signal?”'),'Use the school roof.','At the midday bell the children fly six little hawks.','Send a launch from each clinic.','For the first time a boat comes all the way to the steps.')));
    pair(5,'The excavation team has posted a watch at the experimental kiln. There is a dispute over who owns its contents.',
        c=>c.f.ch2_pass_print?'Use the printer’s introduction.':c.f.ch5_student?'Ask Rania’s student to sign you in.':null,
        R(1,'Glaze kitchen','Mervat','wheel',
        D('Potter’s wheel','A thumb mark in the damp foot of a jar matches the print in a catalogue of ancient lamps.','Lift the fine slip.','A fresh mark sits on top of an old one.','Check the throwing rings.','An old base has been fitted to a new jar.','dig'),
        D('Clay tests','Two unmarked pots sit in the sun. One has the colour of a wet road.','Add vinegar.','The pale pot fizzes. The clay came from the lake.','Rub chalk into the grooves.','One groove is stamped with a date in reverse.'),
        D('Mervat',prior(0,'“I had my thumb on that base when I learned to walk. Grandfather used it for every jar.”','She turns the pot upside down. “I know. It’s the only level thing in this shop.”'),'Donate a new foot for the wheel.','She writes your name on the firing list.','Make a comparison cast.','Her grandmother remembers every customer. Three names go on the cast.')),
        R(6,'Trial kiln','Farid','kiln',
        D('Heat tiles','An experimental batch needs one more tile. The dampers whistle through the gap.','Balance the air channels.','Two blues merge into one.','Let the lower tiles cool.','A date emerges in the ash.','mosaic'),
        D('Test lamp','A lamp from the museum store is sitting among the copies.','Set it on the cool shelf.','The underside is rough.','Compare it with the mould.','A chipped wick hole fits the mould exactly.'),
        D('Farid',prior(3,'“We can reproduce the colour. The museum will want to know how.”','“Even the colour can tell you the year. That old base made fools of us.”'),'Teach the process in the village.','Every student signs a lamp on the underside.','Mark the museum pieces with the family stamp.','Mervat becomes the first living maker in the catalogue.')));
    pair(6,'Only the rescue crew can enter the reserve fuel yard. A sentry checks tank numbers at the floodlights.',
        c=>c.f.ch2_after_water?.[2]===1?'Show the coach repair tag.':c.f.lane_jar?.[2]===1?'Call the water driver from Marsa Tarfa.':null,
        R(0,'Broken mile café','Widad','tea',
        D('Compass tin','“Three lorries took the same wrong turn. Hold this level.” The needle points straight at your cup.','Take a star bearing.','North is a whole hand to the left.','Move the tin.','The spoon turns with the tin. The table is magnetic.','stars'),
        D('Paint drums','The direction arrow on the enamel sign has been reversed.','Sand down the old arrow.','A painted well was hidden underneath it.','Mark the false turn.','A driver adds a mark of his own beside yours.'),
        D('Widad',prior(1,'“It dried up when I was seven. People still drive there.”','“Good. Now the last driver knows where he went wrong.”'),'Ask dispatch to close the road.','The night dispatcher puts you on the yard list.','Put up a new sign yourself.','A tyre fitter gives you his sketch of the old wells.')),
        R(8,'Reserve fuel yard','The fitter','radio',
        D('Relay set','A truck is calling with its engine running. Half the message is lost in the vibration.','Tune the relay.','You hear the name of a dry well.','Cut the motor on this end.','A child in the cab calls out the milepost.','echo'),
        D('Reserve drum','A tag says to leave five litres for the search crew.','Split the load into cans.','Two riders take a can apiece.','Fit the pump hose.','The rescue lorry has a full tank.'),
        D('The fitter',prior(4,'“The riders can take the ridge before dawn.”','“Old tyres. She’ll get us there, but no farther.”'),'Follow the old well route.','The lorry comes home with a driver, a child and two flat tyres.','Guide them by radio.','Someone in the next oasis is carrying your signal.')));
    pair(7,'A night watch protects the seed reserve after last month’s break-in. A white coat alone will not get you past.',
        c=>heard(c,6,1)?'Repeat the fitter’s call sign.':c.f.ch7_siwi?'Give the greeting in Siwi.':null,
        R(2,'Press courtyard','Lobna','wheel',
        D('Cold press','A paper label is wedged under a stone. The press has been running backwards all night.','Reset the drive.','Seeds tumble out of a hidden chute.','Turn it by hand.','The chute is full of uncrushed pits.','locks'),
        D('Three bowls','An elderly man has sorted the pits by sound. A yellow bowl is nearly empty.','Tap two together.','They are hollow.','Split one along the seam.','Inside is a tightly folded planting slip.'),
        D('Lobna',prior(1,'“Every empty pit is a tree my father lost.”','“Every family gets one. My father forgot which pit he put it in.”'),'Lead a count of the surviving trees.','The reserve sends a visitor’s badge.','Make a necklace of the hollow ones.','He hangs it on the first tree in his garden.')),
        R(13,'Seed vault','The gardener','garden',
        D('Tray of cuttings','Dry roots point to three channels. Only one still carries water.','Divert the channel.','New water rises below the oldest tray.','Carry a bowl from the spring.','The youngest trees get a drink first.','route'),
        D('Wind vane','The prevailing wind has changed. A strip of silk hangs limp under the vent.','Move the trays.','The roots settle into deep shade.','Free the shutter.','A smell of thyme fills the room.'),
        D('The gardener',prior(3,'The oldest cutting is a variety believed lost. “Where can I put it?”','“There will be more than we have room for. Which ones leave first?”'),'Keep sister trees in separate gardens.','A trail of small trees follows the old watercourse.','Start a travelling nursery.','The nursery takes its first cuttings south by bus.')));
    pair(8,'The evidence store holds plaster casts from an active investigation. The court has asked for a night watch.',
        c=>c.f.ch3_mender==='archive'?'Show the binder’s fellowship stamp.':c.f.ch2_after_print?.[2]===0?'Use the apprentice stencil.':null,
        R(3,'Parcel hatch','Tawfik','press',
        D('Carbon stack','A parcel weighs less after every transfer. Three receipts are still stuck together.','Separate the layers.','The figures go down in steps of one hundred grams.','Read the bottom copy.','A clerk has drawn a drying rack.','trace'),
        D('Spare wrapping','The paper smells of fennel. A damp patch keeps spreading.','Dry it in the sun.','One corner curls into a perfect tube.','Check the fold.','A crumb of new plaster comes off on your thumb.'),
        D('Tawfik',prior(0,'“My brother gets docked those missing grams every month.”','“The casts are still wet when they leave. Now try telling that to a judge.”'),'Take the case to the union.','They name you as the second witness.','Set up a weight test on the platform.','Drivers take turns watching the number fall.')),
        R(15,'Cast store','The modeller','kiln',
        D('Votive foot','A plaster foot has lost a toe in transit. A child has pencilled in the rest.','Brush back the dust.','The toe was never cast.','Compare the fracture.','The joint is smooth as glass.','dig'),
        D('Docket box','Two scales share a single certificate.','Test with fresh plaster.','The drying weight matches the loss.','Use a metal standard.','The official scale reads high.'),
        D('The modeller',prior(4,'“Time to stop weighing wet things.”','“Do we get our money back for all those years?”'),'Start a compensation fund.','The drivers elect Tawfik to carry their petition.','Sign for the pieces by number.','The next waybill counts every toe.')));
    pair(9,'The night crew keeps watch over a consignment of borrowed instruments. Players only past the barrier.',
        c=>c.f.ch2_pass_garden?'Show the address from Cairo.':c.f.ds_billing==='names'?'Give the shadow players’ names.':null,
        R(0,'Carriage bandstand','Issam','tea',
        D('Copper bells','The last carriage of the night has lost its bell. The horses shy at every replacement.','Match the old rhythm.','They settle at the third note.','Wrap the clapper in cloth.','One mare lowers her head to listen.','echo'),
        D('Music stand','The coachmen keep a roll of fares here. Someone has drawn a rest after every fourth one.','Follow the rests.','A night school has been rehearsing in the yard.','Count the columns.','The fares pay for an hour of lessons every evening.'),
        D('Issam',prior(0,'“She recognises our old song. Will you sit in for the first lesson?”','“She always liked the quiet part best.”'),'Carry the instruments.','The band lends you a green armband.','Mind the horses.','A driver offers to get a message to the west bank.')),
        R(12,'Instrument cage','The accompanist','loom',
        D('Wrapped oud','A seam has opened in the case. A second bill of sale is trapped in the lining.','Unpick the stitches.','One instrument was donated twice.','Use the brass mirror.','There is a second inventory number.','locks'),
        D('Drawer of strings','A woman wants to borrow the last roll for a concert.','String the smallest instrument.','A pupil plays for the first time in public.','Cut half lengths for the class.','The students pluck their open strings together.'),
        D('The accompanist',prior(3,'“We could send it back. But listen to them.”','“Two owners, one oud. We’ve played worse odds.”'),'Start a lending circle.','The oud leaves with a handwritten diary.','Play a benefit for a second instrument.','By morning the horses recognise the new tune.')));
    pair(10,'The lock tender has restricted access to the signal tower. A guard sweeps the service walk when the barges arrive.',
        c=>heard(c,9,0)?'Open the players’ diary.':heard(c,4,1)?'Hail the clinic flotilla.':c.f.ch10_manifest?'Show the second chit.':null,
        R(2,'Line boat','Rofaida','wheel',
        D('Line drum','A wire as thin as a hair runs inside a mooring rope. “Don’t touch it when the engine is running.”','Free the inner line.','Two taps. A bell rings above the lock.','Read the black knots.','Every third knot has been burnt through.','rescue'),
        D('Fender','A bundled tyre is full of paper flowers. A brass number hangs below.','Make a rubbing.','Berth nine. A passenger landing.','Turn it inside out.','A bundle of cancelled tickets drops out.'),
        D('Rofaida',prior(0,'“That wire called the ferry before we had a bridge.”','“It used to be a bell pull. The new engine catches it.”'),'Ask for a test crossing.','The tender writes your name on a chalkboard.','Fix the rope for the fishermen.','The landing gets its first boat back.')),
        R(8,'Signal tower','Night tender','radio',
        D('Red lens','Red and green are reversed on the old diagram. The night tender blames the engraver.','Follow the mirrored circuit.','The original mirror is missing.','Sight down the river.','The old ferry saw the light from the wrong side.','mosaic'),
        D('Service hatch','A queue of vendors wants the crossing reopened for a single hour.','Measure the gap between barges.','There is a forty-minute window.','Ask the crews to take turns.','The last crew agrees to come back.'),
        D('Night tender',prior(4,'“Forty minutes. Who gets the first boat?”','“There’s a spare boat. We need someone to ring that bell.”'),'Make a supply run.','The vendors share the fare and bring back a sack of mail.','Open the crossing to families.','The last ticket carries the date of a reunion.')));
    pair(11,'The power room controls a live winch. A safety officer checks the tags on the blue door.',
        c=>c.f.ch2_after_water?.[2]===0?'Present the launch repair tag.':heard(c,10,0)?'Bring the mail from Esna.':null,
        R(1,'House of shade','Dorra','garden',
        D('Palm screen','Fine stripes of sun run across a table of family portraits. The screens used to cast a map at noon.','Turn the frame to true north.','A line of tiny islands falls across the glass.','Follow the old pinholes.','The thread makes a bend in the middle of the river.','stars'),
        D('Portrait tin','A child in each picture is holding a piece of blue glass.','Find the oldest child.','The glass is a lens from a light on the quay.','Look through the glass.','On the back of one print a white line turns black.'),
        D('Dorra',prior(1,'“That little girl is my aunt. She could walk home by the beam.”','“That is where we put the lamp when the island lost power.”'),'Test the lamp with her aunt.','An electrician brings a tag for the winch room.','Start a book of family landmarks.','Dorra folds a blue print into your journal.')),
        R(11,'Winch room','Sameeh','wheel',
        D('Winch spindle','An old lamp and a drum of steel cable share a fuse. Sameeh has been cranking by hand.','Isolate the drum.','The lamp holds steady for a full minute.','Grease the handles.','The crank turns with one hand.','locks'),
        D('Glass box','Two spare lenses. One catches the whole sky, the other a pinprick.','Try the wide beam.','A shallow ledge appears beneath the water.','Focus on the far steps.','Someone flashes back with a shaving mirror.'),
        D('Sameeh',prior(4,'“Now we know where the old steps are.”','“She’s still up. Tell her she can go to sleep.”'),'Mark the crossing for the pilots.','A blue mark appears on every chart.','Restore the light for the houses.','One by one the mirrors flash goodnight.')));
    pair(12,'The rescue depot stores recovered property under seal. A patrol checks each visitor against the claims book.',
        c=>heard(c,11,0)?'Identify the ledge on Sameeh’s chart.':c.f.ch12_measure?'Compare the survey measurements.':null,
        R(4,'Net school','Aziza','loom',
        D('Knot board','A mesh lesson ends in the shape of a courtyard. A pupil points out where his grandmother kept her jars.','Work the pattern backwards.','The last loop is a deep well.','Ask him to tie the doorway.','The door opens towards the light.','route'),
        D('Reed float','A chain of floats preserves the distances from one house to another.','Check the longest span.','Two missing houses would fit here.','Compare the colours.','The yellow floats mark empty lots.'),
        D('Aziza',prior(1,'“A family lived in each one. Both left before the survey.”','“An empty lot was still somebody’s garden.”'),'Make a claim for the two gardens.','A clerk sets aside a place in the recovery queue.','Weave the missing lengths in yellow.','The children make a second map you can hold in your hands.')),
        R(2,'Rescue depot','The claims clerk','press',
        D('Locker six','A sack of stones is filed as ballast. Each stone has a small hole drilled through it.','Wash the markings.','Three family initials appear above the holes.','Compare them with the floats.','They are the weights from the school nets.','dig'),
        D('Claims desk','The first signature comes from a woman whose name never made the survey.','Look up her family boat.','A boat number links two gardens.','Ask her to describe the stones.','She can put each one in the right hand.'),
        D('The claims clerk',prior(4,'“Now I can open a family file.”','“No address, but three witnesses. I can use that.”'),'Return the stones to the family.','She lifts each stone before choosing the lightest for her grandson.','Create a travelling school set with permission.','The stones become part of a lesson on the weight of a house.')));
    pair(13,'The mountain couriers carry medicine as well as letters. A watch checks the cold room after every run.',
        c=>heard(c,6,1)?'Use the search party’s call sign.':c.f.ds_bypass==='radio'?'Call the desert escorts.':null,
        R(1,'Orchard wall','Farha','garden',
        D('Shadow dial','A line of flat stones under the plum tree gives the hours of a journey. Three are missing.','Set the stones by the sun.','The noonday mark falls at the spring.','Follow the worn edges.','A courier has been resting in the shade.','stars'),
        D('Copper cup','A sliver of ice has survived the afternoon.','Test the spring.','The water is warmer than the cup.','Lift the second bottom.','A twist of silver paper wraps a spare ampoule.'),
        D('Farha',prior(1,'“He brings the ice uphill. The road goes round the village now.”','“We’re trying a shorter run. He packed an extra for luck.”'),'Take the courier oath.','She puts a white cord around your wrist.','Measure the route for her.','Three plum stones make a perfect scale.')),
        R(13,'Cold room','The courier','radio',
        D('Insulated pannier','The ice melts before the second bell at the monastery. A blank strip breaks the lining.','Reseat the lining.','The silver edge holds the cold.','Divide the load.','Two smaller packs fit the upper trail.','mosaic'),
        D('Trail register','Three people have signed the same name.','Match their prints.','Each member of the family takes one leg.','Check the departure stamps.','Someone walks the last mile twice.'),
        D('The courier',prior(3,'“One carrier. One journey. Who should do it?”','“My sister can take the second one if we leave now.”'),'Set a relay at the orchard.','Farha leaves a cold cup on the wall every afternoon.','Move the clinic uphill once a week.','The longest walk becomes the doctor’s.')));
    pair(113,'The glass negatives are under customs seal. The watchman is waiting for the last consignment from the quarry.',
        c=>heard(c,11,1)?'Show the lamp reflected in the glass.':c.f.ch3_mender==='school'?'Bring the bindery class list.':null,
        R(0,'Freight canteen','Nessma','tea',
        D('Tea glasses','A faded landscape appears on the wall whenever the tea cart passes.','Catch it on film.','A valley comes into focus above the stove.','Lift the glasses one by one.','A negative is taped under the tray.','photo'),
        D('Parcel string','The frayed end of a bow still holds a little brass eyelet.','Read the number on the eyelet.','The freight clerk has a matching consignment.','Unpick the cord.','The knot is a photographer’s loop.'),
        D('Nessma',prior(0,'“I know that bend. My father took us there on Fridays.”','“He used to dry his negatives under anything flat.”'),'Bring in the freight clerk.','He takes you through to the night watch.','Make a proof for her family.','The canteen keeps the view on its wall.')),
        R(6,'Glass cabinet','Shady','press',
        D('Slide box','The last image has been filed in two halves.','Line up the mountain tops.','One side has been printed in reverse.','Match the two shadows.','The river runs through the missing centre.','trace'),
        D('Uncut roll','A family portrait takes up the space reserved for the quarry.','Preserve the whole width.','The frame includes a hand on the shutter cord.','Print the family separately.','A girl points to a bridge that is gone.'),
        D('Shady',prior(4,'“Now at least we know how he got into his own picture.”','“We crossed that bridge to get to school.”'),'Hang it at the ferry steps.','Every passenger knows somebody in the picture.','Let Nessma offer prints at cost.','Her first customer buys two copies for the same house.')));
    pair(14,'The night shift has sealed its dispatch bay. Their private messages have been finding their way into the press.',
        c=>c.f.ch2_pass_garden?'Give the night workers’ address.':heard(c,13,0)||heard(c,113,0)?'Ask the last courier to introduce you.':null,
        R(0,'Last shift kitchen','Hind','tea',
        D('Bread board','Every loaf has a different set of notches. One order has been left on the shelf for eleven shifts.','Weigh out the order.','Enough bread for a full survey team.','Match the flour rings.','A single hand has been collecting the bread in secret.','scale'),
        D('Hook of keys','A key to a locker is hanging from a bread ticket.','Read the chalk dates.','The locker belonged to the first shift.','Check the fresh flour.','Somebody still carries it every morning.'),
        D('Hind',prior(0,'“That crew went home. Somebody kept their places.”','“They still come here. Only they sit on the other side of the fence.”'),'Ask for a place at the last handover.','She signs you onto the dispatch crew.','Put a basket beyond the gate.','By the next bell only crumbs remain.')),
        R(1,'Dispatch bay','Rashad','radio',
        D('Switchboard','One call is waiting for everyone who left the first shift. The lamp has been on since dusk.','Reconnect the jack.','The first voice you hear is Hind’s.','Trace the extension.','It goes to a phone outside the fence.','echo'),
        D('Lost property','A dozen lunches are wrapped in the proof sheets of a book of names.','Save the sheets.','There are corrections in eleven different hands.','Write down the corrections.','The spelling of one name has changed three times.'),
        D('Rashad',prior(3,'“Can you hear them? They want to know how we’re doing.”','“They’ve been waiting at the fence. I should have told them they were allowed in.”'),'Bring the first shift in for supper.','The two crews eat from the same long board.','Give them the telephone for the night.','Everyone who went home gets one last call.')));
    const code=c=>c.ch===13&&c.f.ch13_bypass?113:c.ch;
    const pairOf=c=>sites[code(c)];
    const find=(c,p)=>pairOf(c)?.rooms.findIndex(r=>r.i===p.i)??-1;
    const marks=c=>c.local.lantern||[];
    const heard=(c,n,v)=>c.progress[n===113?13:n]?.lantern?.[5]===v&&(n!==13&&n!==113||!!c.f.ch13_bypass===(n===113));
    const solved=(c,i)=>marks(c)[i]!=null;
    const open=c=>!(c.ch===14&&c.f.descended);
    const by=(c,r)=>c.places[r.i];
    function info(c,p){
        if(!open(c))return '';
        const j=find(c,p);if(j<0)return '';
        return pairOf(c).rooms[j].name+(solved(c,3*j+2)?'   ·   Settled':j&&!c.local.entry?'   ·   Watch':'   ·   Open');
    }
    function updateNote(c){
        const s=pairOf(c),a=marks(c),active=s.rooms.find((r,i)=>!solved(c,3*i+2));
        const body=s.rooms.map((r,i)=>{
            const place=by(c,r),last=a[3*i+2];
            return r.name+'   /   '+place.name+'\n'+(last!=null?r.steps[2].options[last][1]:i&&!c.local.entry?'Ask the watch by the striped awning.':r.steps.filter((t,b)=>a[3*i+b]==null).map(t=>t.label).join('   ·   '));
        }).join('\n\n');
        c.note('Lanterns   /   '+c.def.title,body);
        if(active)c.notes[0].lane=by(c,active).id;
        if(c.pinLead==='@lantern'){
            c.pin=c.notes[0].lane||null;
            if(!c.pin)c.pinLead=null;
        }
    }
    function enter(c,p){
        c.inset=true;c.room=p.id;c.cacheInside=null;c.x=240;c.y=236;c.dir=DIR.up;c.shade=.15;c.near=null;
        CairoMotion.stop(c);c.stop=.14;updateNote(c);c.save();
    }
    function knock(c,p){
        const j=find(c,p);if(j<0||!open(c)||c.f.bound)return;
        const s=pairOf(c),r=s.rooms[j];
        if(!j||c.local.entry)return enter(c,p);
        const letIn=method=>{c.local.entry=method;enter(c,p);};
        const options=[],pass=s.pass(c);
        if(pass)options.push([pass,()=>letIn('friend')]);
        if(marks(c)[2]===0)options.push(['Use '+s.rooms[0].host+'’s invitation.',()=>letIn('invite')]);
        const prove=['route','seal','drive','stars','scale','echo','trace','locks','rescue','climb','mosaic','photo'][Object.keys(sites).indexOf(String(code(c)))];
        const work={route:'Plan the relief route.',seal:'Check the delivery seal.',drive:'Cover the supply run.',stars:'Take a night bearing.',scale:'Help weigh the returns.',echo:'Repeat the signal.',trace:'Check a damaged chart.',locks:'Repair the gate latch.',rescue:'Secure a loose load.',climb:'Check the high trail.',mosaic:'Route the spare cable.',photo:'Photograph the crates.'};
        const attempt=(kind,method)=>VoyageGames.start(c,[kind,r.name,method==='slip'?'The patrol watches the delivery gate. The blue awnings break the line of sight.':work[kind]],()=>letIn(method),()=>knock(c,p));
        options.push([work[prove],()=>attempt(prove,'shift')],['Slip through the patrol lights.',()=>attempt('stealth','slip')]);
        c.say(r.name,s.guard+'\n\n'+(options.length===2&&!solved(c,2)?'A friend at '+s.rooms[0].name+' by '+by(c,s.rooms[0]).name+' might get you in.':'The service crew signs in at the front. The loading gate is around the side.'),options);
    }
    function pts(c,p){
        const r=pairOf(c).rooms[find(c,p)],mirror=(r.i+c.ch)%2;
        const shape=(r.i*7+c.ch)%3;
        return {person:[240,[137,155,142][shape]],exhibit:[mirror?380:100,[174,151,184][shape]],supply:[mirror?100:380,[151,184,146][shape]]};
    }
    function points(c,p=c.place(c.room)){
        const v=pts(c,p);return {...v,boxes:[v.exhibit,v.supply].map(([x,y])=>[x-39,y-14,78,29])};
    }
    const table=['exhibit','supply','person'];
    function near(c){
        const p=c.place(c.room),v=Voyage.points(c),j=find(c,p),r=pairOf(c).rooms[j];
        return [...table,'exit'].map((spot,i)=>{
            const [x,y]=v[spot]||[240,267];
            return {kind:'lantern',i,p,name:i===3?'Outside':r.steps[i].label,dist:Math.hypot(x-c.x,y-c.y)};
        }).filter(n=>n.dist<=(n.i===3?30:52)).sort((a,b)=>a.dist-b.dist)[0];
    }
    function use(c,{p,i}){
        if(!c.inset)return knock(c,p);
        if(i===3){
            c.inset=false;c.room=null;c.cacheInside=null;c.x=p.x-83;c.y=p.y+41;c.dir=DIR.down;c.stop=.16;c.shade=.12;c.near=null;
            if(Voyage.solid(c,c.x,c.y)){c.x=p.x;c.y=p.y+32;}
            CairoMotion.stop(c);c.save();return;
        }
        const j=find(c,p),r=pairOf(c).rooms[j],step=r.steps[i],idx=3*j+i,a=marks(c);
        if(solved(c,idx))return c.say(step.label,step.options[a[idx]][1]);
        if(i===2){
            const todo=r.steps.slice(0,2).filter((_,k)=>!solved(c,k+3*j));
            if(todo.length)return c.say(r.host,'“Give me a hand first. Then we’ll talk.”\n\n'+todo.map(t=>t.label).join('   /   '));
        }
        const commit=n=>{
            if(solved(c,idx))return;
            (c.local.lantern||(c.local.lantern=[]))[idx]=n;
            let reply=step.options[n][1];
            if(i===2){
                if(!j){
                    const second=pairOf(c).rooms[1];
                    if(!solved(c,5))reply+='\n\n'+second.name+' is beside '+by(c,second).name+'.';
                    if(n===1)c.train('investigation',40);
                }else{
                    c.give(r.name+' • '+(n?'Field copy':'Crew token'));
                    if(c.local.entry==='shift'){c.money+=170;reply+='\nShift pay   +170 EGP';}
                    else if(c.local.entry==='slip'){c.train('stealth',40);reply+='\nYou leave no name on the visitor sheet.';}
                    else{c.train('investigation',45);reply+='\nThe night crew adds you to its call list.';}
                }
            }else if(i===1||n)c.train(i===0?'investigation':'haggling',22);
            c.pass(4);updateNote(c);c.save();c.say(step.label,reply);
        };
        const options=step.options.map(([name],n)=>[name,()=>{
            if(!n&&step.game)return VoyageGames.start(c,[step.game,step.label,Voyage.value(step.text,a)],()=>commit(n),()=>use(c,{p,i}));
            commit(n);
        }]);
        c.say(step.label,Voyage.value(step.text,a),options);
    }
    // Keep the original route first and preserve its action and its checkpoint.
    // Never offer a shortcut to the seal decision or the seven-key door.
    const favors={
        4:[12,'Line up the kite knots with the school atlas.','The pilots show you the old school grid.'],
        5:[6,'Use Farid’s trial diagram to set the floats.','A drawing of the dampers gives the order of the sluices.'],
        6:[1,'Compare mileages with the rescue team.','The driver’s extra stop is circled in the log.'],
        7:[3,'Take the gardener’s air duct plan.','The nursery uses the same air channels.'],
        8:[12,'Have the modeller light the slip from behind.','A second stroke shows up in the borrowed light.'],
        9:[8,'Use the accompanist’s tuning marks.','He has a mark for every turn of the ring.'],
        10:[10,'Ask the tender for an old rubbing.','The shallow strokes are still clear on his sheet.'],
        11:[6,'Bring Sameeh’s hand winch aboard.','The drum takes the load in one turn.'],
        12:[4,'Use the weights from the net school.','The weighted line comes to rest just below the sill.'],
        13:[6,'Take the courier’s switchbacks.','A white cord marks the last turn.'],
        113:[6,'Use Shady’s contact sheet to find the order.','Shady locates the record by its torn corner.'],
        14:[12,'Ask dispatch to read the carbons back.','Rashad holds a telephone receiver out over the counting table.']
    };
    function assists(c,s,options){
        const [i,label,line]=favors[code(c)];
        if(!solved(c,5)||s!==c.def.main[i]||!s.game||!options.length)return options;
        const first=options[0];
        return [...options,[label,d=>{
            first[1]?.(d);d.local.called=true;d.note('A hand at '+pairOf(d).rooms[1].name,line);
        },d=>{
            const prior=Voyage.value(first[2],d);
            return Array.isArray(prior)?[prior[0],line+'\n'+prior[1]]:line+(prior?'\n'+prior:'');
        }]];
    }
    function epilogue(c,page){
        const f=c.f,towns=c.route.filter(n=>c.progress[n]?.lantern?.[5]!=null);
        if(towns.length){
            const lines=towns.map(n=>{
                const r=sites[n===13&&c.f.ch13_bypass?113:n].rooms[1];
                return r.name+'   /   '+r.steps[2].options[c.progress[n].lantern[5]][1];
            });
            for(let i=0;i<lines.length;i+=2)page(i?'The night mail':'Postmarks',lines.slice(i,i+2).join('\n\n'),'road');
        }
        if(f.ns_screen||f.ds_billing){
            const stage={names:'The programme opens out into a long roll of names. Everyone on it said yes.',hands:'On the back of the programme two small thumbprints almost touch.',silent:'The players leave the stage empty. An old woman comes up and tries her shadow against the screen.'};
            const film={outside:'Hanan hangs a sheet on the canteen wall. The first shift comes back for a second showing.',booth:'Hanan’s booth has two chairs and a box of reels. Someone has put the kettle on.'};
            page('House lights',[stage[f.ds_billing],film[f.ns_screen]].filter(Boolean).join('\n\n'),'day');
        }
    }
    return {sites,code,pairOf,find,info,near,use,points,open,solved,assists,epilogue};
})();
