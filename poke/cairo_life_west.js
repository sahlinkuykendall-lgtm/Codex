// Cairo • The counter and the street. A shop can be visited in either order.
// Only accepting a suggestion writes a lead. Its last stop replaces that lead
// with a memory, even when visited after the train has left.
const CairoLifeWest=(()=>{
    // Each pair supplies both hosts and their opening lines. Each path holds
    // a flag value, the offer, the lead, the action, its result and the
    // original host’s reply if the player goes back.
    const pairs=[
        ['florist','framer','Under glass','Florist','Frame maker',
            '“My parents kept a pressed jasmine flower from their wedding. Now the petals are the same colour as the paper. The gilding studio will frame it if I can decide what to put behind it.”',
            '“It’s a small frame. Tell the florist I saved the good glass.”',[
                ['blue','Try a scrap of midnight blue.','The pale petals stand out. “That was the colour of my father’s suit. Take it over to the gilding studio.”',
                 'Set the flower against the blue.', 'The frame maker holds it to the light. A speck of gold glints at the edge. “The bride wore glitter.”',
                 'The florist shows you a wedding portrait. “He liked the suit so much he slept in it.”'],
                ['paper','Turn the backing paper over.','“That’s their shopping list. She wanted twelve chairs. He put thirteen. See if the gilding studio can keep both sides.”',
                 'Fit glass on both sides.', 'Two thin panes fit the frame. You can turn the jasmine over to read the list. In the fold, one more guest in tiny handwriting.',
                 '“Thirteen was the photographer. My father wouldn’t have anybody eating on their feet.”']
            ]],
        ['violin','radio','The long note','Luthier','Radio engineer',
            '“My brother at the radio workshop has a tape of our father tuning up. He meant to record the whole concert. There are nine seconds.” The luthier draws a bow across an open string.',
            '“You should hear what a microphone picks up when the room is supposed to be empty.”',[
                ['string','Match the violin to the recording.','“I’ll bring the violin round. Will you start the tape for us at the radio workshop?”',
                 'Play the tape under the live note.', 'For two seconds the strings waver against one another. The luthier turns a peg. Father and son sound like one violin.',
                 'The luthier lets you try the open string. “I’ll have to tune it again tomorrow. Good.”'],
                ['room','Listen just before the first note.','A woman laughs. “My brother can bring that up a little. Ask at the radio workshop.”',
                 'Isolate the room microphone.', '“You’ve got it backwards, darling.” Then the laugh. The engineer goes red. “My mother. That was my very first time behind the desk.”',
                 '“He’s made us all copies. My sister wants hers on the answering machine.”']
            ]],
        ['ceramics','tea','The left hand','Potter','Tea blender',
            '“My sister keeps pouring tea down her sleeve. She says the handle is wrong. Her son says it’s the lid.” Two test pots sit side by side.',
            '“I’m on my third dry sleeve today. My brother the potter says it’s a family record.”',[
                ['handle','Try the pot with the side handle.','“She pours left-handed. Let’s see it in her hands at the garden tea room.”',
                 'Turn the handle towards her left hand.', 'Six cups in a clean sweep. She rolls her sleeve down again, very slowly, to make sure you notice.',
                 'A row of side handles dries on the rack. “She wants twelve. She’s offered to pay in tea.”'],
                ['vent','Clear the little hole in the lid.','A thread of clay comes away. “I’ll send it over. Ask her for the first pour at the garden tea room.”',
                 'Hold a cup under the spout.', 'Tea comes out in a single thin stream. “Air has to get in.” She makes you promise to let her explain it to her brother.',
                 '“She explained it. My apprentice was there. I shall never hear the end of it.”']
            ]],
        ['oven','wheels','Hot bread','Baker','Bike mechanic',
            'The baker stacks two rounds of bread. The lower one goes flat. “Half the loaves on my brother’s delivery bike reach the customers like that. He says the rack can only get so big.”',
            '“Half this street rides on my wheels. The rest of it gets a lift on the handlebars.”',[
                ['shelves','Sketch two light shelves on the flour sack.','“You’ve got the height right. Show the drawing at the bicycle repair shop.”',
                 'Slide the slats into the rack.', 'The mechanic rides round the block. Both loaves stay puffed up. “If the wind takes me I’ll be in Giza by breakfast.”',
                 'The baker lifts the top shelf with a flourish. Underneath it, six perfect rounds.'],
                ['rounds','Split the run between two riders.','“My niece has been asking for the short run. Can you see if her bike’s ready at the bicycle repair shop?”',
                 'Hold the bike while she tries the saddle.', 'The mechanic lowers it one notch. She rides off with the short list tucked in her collar. At the corner she rings her bell twice.',
                 '“She came back for the long list too.” The baker has set out a second tray.']
            ]],
        ['reels','buttons','The back row','Projectionist','Haberdasher',
            '“Our last row has a little plaque for every usher who worked here. One card just says SUNDAYS. The button shop used to mend our jackets.”',
            '“Sunday was always a busy night. There was an usher who walked everyone home after the late show.”',[
                ['ticket','Check an old pay envelope.','There’s a thumbprint beside a row of Sundays and a little sketch of a bird. “Show the button shop that bird.”',
                 'Match the bird to the order book.', 'A swallow marks a private account. The haberdasher calls her aunt, then hands you the receiver. “Yes, that was me. Put my name up in big letters.”',
                 'The new card reads NADIA, SUNDAYS. Below it somebody has written THANK YOU FOR WALKING ME HOME.'],
                ['coat','Look in the lining of the spare jacket.','Four different hems, each neatly let out and taken in again. “Ask at the button shop who wore it.”',
                 'Follow the four seams.', '“Four sisters. Every Sunday a different one put that jacket on. There was only one Sunday shift between them.” She finds four matching buttons.',
                 'Four buttons sewn onto the Sunday card. “Now I have to find them four seats. They’re all coming on Friday.”']
            ]],
        ['fruit','drums','The sugarcane press','Juice seller','Drum maker',
            'The press knocks three times and sighs. “The drum maker wants that sound for his students. How do you write down a machine?”',
            '“My pupils play beautifully until one of them looks out the window.”',[
                ['beat','Tap the three knocks on the counter.','A row of glasses rattles in reply. “Try that at the drum workshop. He’s got a whole class waiting.”',
                 'Play the three knocks.', 'The class answers in perfect time. A moment later the drum maker plays a recording of the press at double speed. Nobody can finish for laughing.',
                 '“The students get thirsty.” Six empty glasses are lined up beside the press.'],
                ['rest','Count out the silence after each stalk.','“Two beats while I reach for another. Tell them that at the drum workshop.”',
                 'Raise your hand for two quiet beats.', 'In the gap you hear a street vendor singing his prices. The smallest drummer waits for the last word, then brings everyone back in.',
                 'The juice seller pauses between stalks. Two new customers at the counter count out the gap.']
            ]],
        ['cases','parcels','Two brown cases','Leatherworker','Parcel clerk',
            'Two railway porters have ordered identical brown cases for the same journey. “They can barely tell them apart with the lights on. They collect them in the dark.”',
            '“Brown case? We’ve got seventeen. Seventeen and a half if you count the one missing its lid.”',[
                ['knots','Put one knot on a handle and two on the other.','The leatherworker ties the cords. “Try a blind test at the parcel counter.”',
                 'Close your eyes and choose the double knot.', 'You get the right one. A porter tries it in his work gloves and asks for thicker cord. The clerk cuts some from a mail sack.',
                 'The handles now wear fat cotton knots. “Even in gloves. Good catch.”'],
                ['bells','Fit the clasps with different bells.','One sharp note, one low. “Listen for them at the parcel counter.”',
                 'Shake each clasp.', 'One porter takes the low bell. The other shakes the high one twice. From a basket on the shelf a cat answers both.',
                 '“I’ve had a third order. A very small collar.”']
            ]],
        ['watches','canteen','A minute for lunch','Clockmaker','Cook',
            '“The canteen clock keeps railway time. The cook keeps soup time. At twelve sharp the queue starts arguing.”',
            'The cook nudges a pot with a long spoon. “Would you mind telling the clock I’m busy?”',[
                ['face','Add a paper hand the cook can move.','“A red hand for the next pot. Try it on the clock at the railway canteen.”',
                 'Set the red hand where the cook points.', 'The queue breaks into little groups. Two cleaners slip out for errands. Both are back just as the lid comes off.',
                 'The clockmaker cuts a permanent hand out of red tin. “I get a bowl every time it goes round.”'],
                ['bell','Give the cook the alarm bell.','“Here. Turn this little key when the pot’s ready at the railway canteen.”',
                 'Wait for the nod, then ring.', 'A porter runs in carrying his shoes. “I can hear it from the prayer room!” The cook tries a folded towel under the bell.',
                 '“One towel under it and a sock on top. Just right.”']
            ]],
        ['news','stamps','The upside-down train','Copy editor','Collector',
            '“The train on this stamp is upside down. My editor thinks it’s a printing error worth a fortune. Can you check before we run the story?”',
            '“A good stamp has a whole journey on it before you even post it.”',[
                ['ink','Magnify the black postmark.','The date runs the right way up. “Can the stamp dealer find the rest of the envelope?”',
                 'Fit the two halves of the postmark.', 'The envelope is upright. The train is upside down. “My granddaughter stuck that one on.” The collector phones the newsroom to cross out RARE.',
                 'The headline reads ORDINARY STAMP, UNUSUAL GRANDDAUGHTER.'],
                ['plate','Check the edge of the photograph.','A tiny second train peeks in from below. “Ask the stamp dealer for the full sheet.”',
                 'Unroll the sheet.', 'Every other row is upside down. The collector folds two trains nose to nose. “They printed them in pairs. Your editor cropped the other one out.”',
                 'The editor shows you the new spread. “We’ve given the second train a whole page.”']
            ]],
        ['clay','fountain','The thirsty handle','Kiln keeper','Caretaker',
            '“The children at the water house can’t reach the big dipper. I have enough clay left for one more firing.”',
            'A line of small wet footprints ends at a hook far above your elbow.',[
                ['cups','Shape a row of little cups.', '“Turn the rims out just a hair. They’ll be on the low shelf at the water house.”',
                 'Fill the first little cup.', 'The smallest child takes a sip. Her taller brother reaches over her shoulder. “Back of the queue,” she tells him.',
                 'Four new cups drying in a row. Each has a little handprint underneath.'],
                ['hook','Make a hook shaped like a fish.', '“The tail can hold a handle. Pick a spot for it at the water house.”',
                 'Set the fish at a child’s shoulder height.', 'The caretaker fastens it to a timber post. A boy hangs the dipper from the tail and says he caught it himself.',
                 '“That boy’s back again. Says the fish needs a family.”']
            ]],
        ['carver','school','A street in chalk','Letter cutter','Teacher',
            '“The evening class wants to learn our old street names. A stone sign weighs more than the desk.”',
            'A girl copies the teacher’s handwriting onto a scrap of paper. Then she turns it over and draws the street from memory.',[
                ['rub','Take a rubbing of the oldest sign.', 'The charcoal catches a smaller inscription along the rim. “Hold it up to the lamp at the evening classroom.”',
                 'Light the rubbing from behind.', 'The class makes out the stonecutter’s own tiny signature. By the end of the lesson every copy has its maker’s name in the margin.',
                 '“One of the students brought me a copy. Signed on both sides.”'],
                ['tiles','Make a set of loose letters.', '“Enough for three streets if we share the dots.” The carver packs a wooden tray for the evening classroom.',
                 'Let the class arrange the letters.', 'One child builds the name his grandmother uses. Another adds the name on the buses. The teacher keeps both on the board.',
                 '“They’ve sent the box back. Apparently we need an entire square.”']
            ]],
        ['reed','seeds','Sun through a mat','Weaver','Gardener',
            '“My neighbour grows herbs in tins. The little ones wilt in direct sun. I can make her a shade if you’ll hold this end.”',
            'The gardener is moving the smallest seedlings into a strip of shade no wider than a hand.',[
                ['stripes','Weave a gap every three reeds.', 'Pale lines cross your hand. “See how that falls on the mint at the courtyard nursery.”',
                 'Stretch the mat above the mint.', 'As the sun moves, the lines of light travel from tin to tin. A boy brings out his school ruler to measure how fast they go.',
                 'The weaver unfolds a very serious drawing of the sun’s progress across six tins of mint.'],
                ['roll','Tie loops so she can roll it back.', 'The weaver tugs one cord. The whole mat curls up. “Try the other end at the courtyard nursery.”',
                 'Fasten the cord by the potting bench.', 'A single tug puts the seedlings in shade. The gardener gives the other cord to her neighbour. “He gets up before the sun.”',
                 '“They’ve put a bell on the cord. Now they both get up before the sun.”']
            ]]
    ];

    // One object on the left worktop at each address. Inspecting the exhibit
    // is independent of what the player chooses to tell the person behind it.
    const exhibits={
        florist:['Last delivery','A fold of damp newspaper cups the cut ends of the bouquet. The crossword has been filled in all the way down to the waterline.'],
        framer:['Gold leaf','Only the side facing the door is gilded. The note under the frame reads “Hang it low enough for her to see from bed.”'],
        violin:['A bow in two places','A white thread marks the middle of the bow. A second one, nearer the heel, marks the middle for a much shorter arm.'],
        radio:['The little dial','Three slivers of tape mark a football station, a singer and a stretch of static. Someone has pencilled QUIET under the last one.'],
        ceramics:['Cobalt','One blue thumbprint sits just under the rim. The apprentice has practised the same print in ink on a scrap of paper.'],
        tea:['Table for two','A dent in the teapot matches the curve of a teaspoon. The note underneath asks for one glass of mint tea and one glass of just mint.'],
        oven:['The heel of the batch','A little round of bread sits on top of the pile. The baker rolls it from the scraps and sets it aside for the flour boy.'],
        wheels:['The last spoke','A bead rattles along one of the spokes. Spin the wheel fast enough and the bead stands perfectly still.'],
        reels:['One second','A circle of film. You follow twenty-four tiny images of a man making up his mind whether to wave.'],
        buttons:['Mother of pearl','The largest button is polished smooth. Underneath it somebody has written “Ask him what happened to the rest of the suit.”'],
        fruit:['The orange peel','One long spiral. The price of a glass is written at one end and the record length of peel at the other.'],
        drums:['The practice drum','A square of felt takes the edge off the sound. A note from upstairs thanks the drummer for getting the baby to sleep.'],
        cases:['A brass corner','The corner of the case is polished bright. Somebody has carried it for years against a ring on the same finger.'],
        canteen:['Lunch money','A heel of bread sits on the chits to keep them from blowing away. The last chit is good for a hot meal on either shift.'],
        watches:['Eight minutes fast','A pocket watch on a short chain. The owner has written “Clean it, please. Leave the time alone.”'],
        parcels:['The clever knot','A single length of cotton ties up the box. Pull the loose end and it turns into a carrying handle.'],
        news:['An early edition','On the proof, a small square in the classifieds is empty. The missing dog has made it home between editions.'],
        stamps:['The green envelope','Three different post offices have crossed out the street number. In the end somebody drew the right door on the back.'],
        clay:['A cool patch','The jar is almost dry on top. Just below the waterline on the outside, the clay is cool and dark.'],
        carver:['Test cuts','At first the chisel marks look like a fan. Each one is a trial at a different angle to see how the stone will split.'],
        school:['A shared slate','A sum on one side, a drawing of a bus on the other. It has exactly enough windows to fit everybody in the class.'],
        reed:['Loose ends','A half-finished basket. The weaver has tucked an extra reed under the rim in case the handle breaks on market day.'],
        seeds:['Two leaves','The seedling has outgrown its tin. A drawing on the label shows where to cut the metal without touching the roots.'],
        fountain:['Blue glaze','The handle of the blue jug has been repaired in two places. The paper underneath is a rota for carrying water up the hill.']
    };

    // These extra approaches come from things the player has actually seen.
    // The ordinary suggestions are still available in every chapter state.
    function extra(c,id){
        const f=c.f;
        if(id==='florist'&&f.street_gallery==='window')return [
            'window','Borrow the idea from Leila’s window.',
            '“A whole wedding street, with the flower where our house was. Can you describe it to the gilding studio?”',
            'Set the blossom over the old street.',
            'The frame maker fits a sketch behind the glass. “They lived on different sides of the street. I’ve let the petals touch both balconies.”',
            '“That’s my father’s balcony. See that little gap? He used to take out one rail to get the piano in.”'];
        if(id==='fruit'&&f.ch2_band)return [
            'band',f.ch2_band==='brass'?'Tap the brass band’s street rhythm.':'Try the opening of the first dance.',
            '“I know that tune! Give the drum workshop the first few beats. Keep the last one for me.”',
            'Leave the last beat open.',
            'A juice glass rings out in the doorway. The seller lifts a spoon in salute and takes a bow. The class demands an encore.',
            'The juice seller’s spoon now hangs between a pair of drumsticks.'];
        if(id==='cases'&&f.street_printers)return [
            'ramp','Use the ramp symbol from the station project.',
            '“One ramp, one set of stairs. Ask at the parcel counter whether they can feel the shapes.”',
            'Press the patterns into leather.',
            'A porter runs his fingers over the little notches. “Stairs for me. My brother’s got the trolley.”',
            'The luggage tags on the counter all bear the same two familiar marks.'];
        if(id==='carver'&&f.ch2_tomb==='home')return [
            'lane','Show the cutter how the deed spells Lime Kiln Lane.',
            '“We’ve got three spellings and a date now.” The cutter traces the oldest for the evening classroom.',
            'Put the date next to the old spelling.',
            '“1926.” An older pupil smiles. Her mother used that same spelling on every letter she wrote. She adds a tiny envelope beside the name.',
            'The cutter is lettering a new classroom sign. A little envelope sits beside the date.'];
    }
    function memory(c,id){
        const h=c.bg==='archaeologist'?c.old:{},f=c.f;
        if(id==='news'&&c.old.c1d_pedestal)return c.old.c1d_pedestal==='chairs'?'The copy editor has pinned your piece about three chairs to the wall. ':'A cutting from your piece on the empty pedestal marks the stamp column. ';
        if(id==='reels'&&c.old.c1d_translated)return 'You recognise your own translation on the leader of a film about the Port Said ferry. ';
        if(id==='fruit'&&c.old.c1d_scales)return 'After the fish market you check the scale by the juicer. The seller grins and hands you a test weight. ';
        if(id==='violin'&&h.c1_last==='signal')return 'For a moment you hear the hiss before your own radio warning at Giza. ';
        if(id==='watches'&&h.payroll==='delayed')return 'After eleven days of waiting for pay at the dig, you know how slowly a clock can run. ';
        if(id==='cases'&&h.c1_exit==='convoy')return 'You remember how alike the bags looked on the crew run from Giza. ';
        if(id==='news'&&h.c1_last==='receipt')return 'You turn the print over. The driver’s photograph of his receipt taught you to check both sides. ';
        if(id==='carver'&&f.ch2_tomb==='home')return 'You recognise the street name from the caretaker’s deed. ';
        if(id==='reels'&&f.ch2_dress==='receipt')return 'You remember the tailor’s carbon with a line hidden in the fold. ';
        if(id==='reed'&&f.local_clay_done&&f.local_clay==='cups')return 'A child fills a tin from a freshly fired cup. ';
        return '';
    }
    // What changed on the receiving side, after the initial handover.
    const afterwards={
        blue:'A few more flecks of gold have worked loose. The frame maker catches one on the end of a brush.',
        paper:'A little mirror stands behind the double frame. “Now you can read the list backwards.”',
        window:'One last brushstroke on a scrap of card. “There. A pigeon for the windowsill.”',
        string:'“We got one good take. I could play it again if my brother would stop playing along.”',
        room:'The engineer points at a short length of tape. “My mother’s been laughing in here all morning.”',
        handle:'Two customers have asked to try the left-handed pot. The blender keeps them to one cup each.',
        vent:'A fine piece of wire now hangs beside the pots. “A present from my brother.”',
        shelves:'The mechanic hangs a second bread rack on the wall. This one folds up in the rain.',
        rounds:'Two bells ring from the street. “That’s her. First delivery of the new run.”',
        ticket:'“My aunt wants to know who wrote that thank you.” The haberdasher smiles. “It was me.”',
        coat:'The four sisters have sent a photograph. Same jacket, four different hats.',
        beat:'The students drop into the rhythm the moment they see you at the door.',
        rest:'“I’ve never heard them sit so still. They’re waiting for the man with the dates.”',
        band:'A spoon rests on the smallest drum. “We’ve kept a place for our soloist.”',
        knots:'“That luggage trick works on the mail sacks too.” A row of cord loops hangs by the scale.',
        bells:'The cat opens one eye when you come in. The clerk makes a show of hiding the bells.',
        ramp:'Two raised steps and a slope. The clerk has made a little stamp for each.',
        face:'“That red hand pays for itself.” A second pot is already simmering.',
        bell:'The cook tries the bell with a sock on it. It sounds like a very small cough.',
        ink:'The collector shows you a clipping of the story. “She’s taken it to school twice.”',
        plate:'The sheet has pride of place on the wall. Under it, the picture of both trains.',
        cups:'The low shelf has a painted line for every cup. Small fingers have added another in chalk.',
        hook:'“Same little fisherman every day. He tells me that one got away.”',
        rub:'The teacher weighs down the rubbing with two pieces of chalk. The smallest signatures stretch all the way to the edge.',
        tiles:'The class has used every last letter. Four desks make a crossroads in the middle of the room.',
        lane:'The older pupil has brought in one of the letters. The class is trying to find the old post office.',
        stripes:'A tiny ruler now measures the mint itself. “It grew half a finger since yesterday.”',
        roll:'The gardener flicks the bell on the new cord. A hand waves from the opposite roof.'
    };
    const index=new Map();
    for(const row of pairs){
        index.set(row[0],row);
        index.set(row[1],row);
    }
    const later=['Another time.',()=>{}];
    function visit(c,kind){
        const row=index.get(kind);
        if(!row)return false;
        const [from,to,title,source,host,question,early,paths]=row;
        const f=c.f,key='local_'+from,done=key+'_done',first=kind===from;
        const bonus=extra(c,from);
        const choices=bonus?[...paths,bonus]:paths;
        const selected=choices.find(p=>p[0]===f[key]);
        if(!selected){
            if(!first)c.say(host,early,[
                ['Ask where to start.',()=>{
                    const p=c.place('local_'+from);
                    const lead='Ask the '+source.toLowerCase()+' at '+p.name+' about “'+title+'”.';
                    c.localNote(from,title,lead);
                    c.say(host,lead);
                }],later
            ]);
            else c.say(source,memory(c,from)+question,[
                ...choices.map(p=>[p[1],()=>{
                    f[key]=p[0];
                    c.localNote(to,title,p[2]);
                    c.say(source,p[2]);
                }]),later
            ]);
        }else if(first){
            c.say(source,f[done]?selected[5]:selected[2]);
        }else if(f[done]){
            c.say(host,afterwards[selected[0]]);
        }else{
            c.say(host,early,[[selected[3],()=>{
                f[done]=true;
                c.note(title,selected[4]);
                c.say(host,selected[4]);
            }],later]);
        }
        return true;
    }
    return {visit,exhibits};
})();
