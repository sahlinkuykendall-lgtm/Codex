// Chapter 1-A. Only material already seen can be pinned. Store deductions,
// never a separate copy of all the evidence, so old saves work immediately.
const GizaCasebook = (() => {
    const {floor,round,max,min}=Math;
    function evidence() {
        const f = Story.s.flags, items=[];
        // A camera roll can fill up and inventory items can change hands.
        // Both sources of a saved deduction must remain available for review.
        const archived=new Set(threads.filter(t=>f[t.key]).flatMap(t=>[t.a,t.b]));
        const add=(known,id,name,source,art,text)=>{
            if(known||archived.has(id))items.push({id,name,source,art,text});
        };
        const photo = subject => (Story.s.photos||[]).some(p=>p.what===subject);
        add(f.met_rais,'report','Family leave','Ministry brief','letter',
            'Miriam Hale went home four days ago, they told me. My letter makes me acting director immediately.');
        add(f.met_rais,'boots','White plaster','At the gate','boots',
            'Miriam wanted her boots left dirty. Now '+(f.first_word==='office'?'Lindqvist wants':'someone wants')+' them washed. White plaster fills the tread.');
        add(f.roll_photo,'roll','Pay sheet','My photo','roll',
            'Forty thumbprints. Eleven days due. The last column is blank. The Rais puts the shortfall at 6,000 pounds.');
        add(f.desk_seen,'desk','Four screws','In the tent','desk',
            'The tea went cold. Whoever took the drive from her laptop took time to set all four screws on a saucer.');
        add(f.desk_seen,'invite','Gala card',f.desk_photo?'My photo':'In the tent','invite',
            'An invitation from the Vasse Foundation. On the back, in her hand, “Never again.”'+(f.desk_photo?' Pressure marks below.':''));
        add(f.photos_seen,'friends','Old friends','Wall photo','Dr. Amira Sayed',
            'Outside the museum. Miriam and Dr. Amira Sayed. On the back, “Still the only two who read the footnotes.”');
        add(f.spare_phone||hasItem("Miriam's spare phone"),'phone','One contact','Spare phone','phone',
            'One bar of signal, a good charge, just one number. Miriam saved the initials A.S.');
        add(f.called_amira,'call','One ring','Phone call','Dr. Amira Sayed',
            'Amira answered expecting Miriam. Even at the Ministry she wants our conversation kept private.');
        add(f.hana_miriam,'scarf','Green scarf','Hana','Hana',
            'Hana stitched the corner herself. She saw Miriam carry a bundle in that scarf into the find store and leave empty-handed.');
        add(f.hana_card,'pressure','Three letters','Hana','Hana',
            'Hana read MAG in the dents. The find store. She signed the matching slip for backfill from Trench B.');
        add(f.rais_miriam,'shaft','Night descent','Abdallah','Rais Abdallah',
            'The Rais says Miriam went down alone at night. When she came up there was plaster on her hands.');
        add(f.boots_explained,'list','One name','Lindqvist','Dr. Lindqvist',
            'Peter sent a list to Geneva with one name on it. He says someone else carried the ladder.');
        add(f.porter_spoke,'knocks','Three knocks','Off record','scarf',
            'A basket came up from the shaft. Miriam took a green scarf out of it and folded it tight. I’ll leave the witness unnamed.');
        add(f.farouk_car,'car','Two cars','Farouk','Uncle Farouk',
            'Miriam got in of her own accord. A different plate on the car that came back to search the tent at midnight.');
        add(f.ledger_seen,'ledger','Wages on hold','Site office','ledger',
            'The day before she left, the last Vasse deposit went to the fuel supplier. Forty signatures beside an empty column.');
        add(f.lindqvist_papers||hasItem('Half-burned papers'),'burn','Burned email','Burn bin','letter',
            'A security team will “recover the item”. Dr. Hale’s cooperation is no longer required. The paper survived in wet ash.');
        add(f.trenchA,'page','Loose page','Trench A','page',
            'Miriam moved something from the niche on level three to the find store. She recorded the hiding place of its key.');
        add(f.trenchB_known,'backfill','Backfill slip','Dig records','roll',
            'On the 14th she filled Trench B herself. On the 15th she wrote “Shaft L3. Plaster.” The 16th is blank.');
        add(f.mag_key,'key','MAG key','Sieve','key',
            'A brass key in the spoil from Trench B. Three stamped letters identify the find store.');
        add(f.trenchC||photo("Miriam's red stake"),'stake','Red stake',photo("Miriam's red stake")?'My photo':'Trench C','stake',
            f.trenchC?'Coptic for “the house” on a survey stake. It lines up with the causeway and the Sphinx.':'A red survey stake standing on its own at Trench C. There are marks on the wood.');
        add(f.lena_photos||f.farouk_plate,'plate','Second plate',f.lena_photos?'Eleven frames':'Gate slip','truck',
            f.lena_photos?'A woman and two men searching the tent. A clear shot of their car. Diplomatic green plate.':'Farouk took down the number of the car at the tent during the midnight search.');
        add(f.lena_overheard,'order','The order','Overheard','radio',
            'They found nothing in the tent. Now they want to watch me and get the deputy’s phone records for Vasse.');
        add(f.night_wind_evidence||hasItem('Vasse fuel receipt'),'wind','Fuel docket','Vasse / 162','roll',
            'East gate, midnight. The driver has instructions to turn off the lights. Docket number 162.');
        add(f.night_file,'file','Carbon 162','My photo','ledger',
            'The fuel supplier billed for five passengers the night Miriam left. A loop with a dot for a signature.');
        add(f.night_sheet,'sheet','Empty seat','Worksheet','ledger',
            'Four names. Five fares. Miriam wrote “Seat must travel empty. Hand luggage. No hold.” Account 162.');
        add(f.night_call,'drum','Hidden radio','Fuel drum','radio',
            '“One six two. The passenger is coming on paper. Stop looking for a woman.”');
        add(f.night_frequency,'radio','Channel 162',f.night_frequency==='tape'?'My recording':'Radio call','radio',
            '“Five seats. Four warm.” Then Miriam’s voice. A tape clicks off, but someone is still breathing on the line.');
        add(f.night_tape,'tape','Bedtime tape','Workshop','tape',
            'On the cassette Miriam asks Mounir to lend them the take where she says she’s going home. Then she reads a child a story.');
        add(f.night_safe||hasItem('Bus ticket stub'),'ticket','Late change',f.night_safe==='photo'?'My photo':'Ticket stub','roll',
            'Five seats. A cash fare. The printer logged change in Miriam’s name six hours after she supposedly left.');
        add(f.night_van_note,'van','Unmarked van','Motor pool','truck',
            f.night_van_note==='heard'?'The men spelled out Hale, then added my name to their passenger list.':'A ride already paid for. The driver’s envelope has a Vasse return address in Geneva.');
        add(f.night_mirror,'mirror','Side mirror','Copied print','lamp',
            'Miriam sits up front. A boy with a blue lamp stands on the back step, reflected in the mirror.');
        add(f.night_chart,'chart','Blue marks','Quarry map','lamp',
            'A child drew blue lamps in the erased squares. “Baba, I can still find you when they switch off the lights.”');
        add(f.night_lantern==='trust'||f.night_lantern==='punch','lamp','Two flashes','At the ridge','lamp',
            'Two flashes mean a seat is saved. A driver answered from the ridge. Miriam hired him after he lost his job.');
        add(f.salon_visit,'parcel','Seat 17','Safiya','Safiya',
            'Miriam paid for a seat and got into a car instead. At the last stop a woman took a parcel off her seat.');
        add(f.manifest_visit,'freight','Cold cargo','Tarek','Tarek',
            'A refrigerated van, no food or ice. The load weighs as much as a crate of archive paper. Destination, a hotel laundry.');
        add(f.codex,'book','Five strokes','The Codex','book',
            'Four names, two little boats and five strokes. Miriam’s question on a petrol receipt. Who paid the fifth fare?');
        add(f.school_camera==='copy','strip','Edge of a print','Sawsan','roll',
            'Two men behind a group of night pupils are copying badge numbers. Who asked them to take attendance?');
        add(f.school_ink==='copy','ink','Wet carbon','Halim','ledger',
            'Nine lines of overtime survived in the sleeve. The original doubled as a night school attendance sheet.');
        add(f.school_type==='copy','petition','Four volunteers','Madiha','letter',
            'Four pupils signed a petition for a schoolroom. Their work numbers match the unpaid shift.');
        add(f.trace_carbon,'carbon','Gate copy','Main gate','signature',
            'M. Hale on a shuttle booking from four nights ago. The clerk left a viewer under the ledger. K opens my copy.');
        add(f.trace_copy,'trace','Two skips','Gate register','signature',
            'The signature on the booking repeats two skips in the lamp register. Someone traced it. I can record a theory in my field kit.');
        add(f.trace_ridge,'ridge','Ink ridges','Gate copy','ridge',
            'A thumb came down on wet ink. The print broke across the fold. The ridges tell me when the slip was handled, but by whom?');
        add(f.trace_print,'heel','Palm heel','Hardened plaster','tread',
            'A palm frond on a sole. A familiar pattern on work shoes. The cast has no date. A porter might recognise it at the fire.');
        add(f.incident_example,'today','A paid seat','Tonight’s run','truck',
            'The blue survey case had a ticket of its own. That explains one of tonight’s fares. Did they do this four nights ago too?');
        add(f.archive_photo,'contact','A still frame','Darkroom','contact',
            'A photograph gives me another way to check Miriam’s pen strokes. What did the clerk actually see her sign?');
        add(f.archive_chart,'sight','The sight line','Darkroom','stake',
            'The 1926 sketch points to a cistern near the palm north of the railway. From the rim inwards, star, reed, water.');
        add(f.archive_solved,'crate','A crate in 1926','Cistern','roll',
            'A crate of glass plates travelled for the price of a seat in 1926. Miriam wrote, “All those years I counted people.”');
        add(f.memory_tale==='scarf','claim','A passenger?','Hassan','scarf',
            f.memory_correction?'Hassan has withdrawn his account. He invented the green scarf to keep Adel’s name off my list.':
            'Hassan tells me he helped Miriam onto the bus in her green scarf. What does Hana remember?');
        add(f.memory_tale==='glass'||f.memory_correction,'glass','A glass inverted','Hassan','glass',
            'Four teas, one empty glass upside down to keep a seat. Someone paid the crew to leave room.');
        return items;
    }

    // Each pair is symmetric. The player can revisit a note without earning
    // its reward again, even if the second source was found before the first.
    const threads=[
        ['report','boots','A trace left for me','She wanted the dirt left on. Someone tried to erase it the very morning her replacement was due. Why today?'],
        ['report','desk','A prepared exit','She left a cup of tea but someone made sure the drive was gone. Who was meant to find the laptop empty?'],
        ['boots','desk','Selective cleaning','A clean laptop and a dirty pair of boots. Someone cares more about where she’s been than what she left behind.'],
        ['report','call','The wrong person','Even her friend at the Ministry expected Miriam to call. Who actually verified she reached home?'],
        ['friends','phone','A.S.','Amira Sayed. Her initials fit the only number Miriam kept for emergencies. The photograph tells me why.'],
        ['friends','call','A private line','Two old friends, one Ministry. Amira wants the next call before anyone else there hears a word.'],
        ['desk','invite','Ink survives','The drive is gone. A pen can still leave a copy on the paper underneath. I’ll keep the card in mind.'],
        ['report','scarf','Before she left','She had time to hide a bundle before her family leave. What did she expect to happen after she was gone?'],
        ['invite','pressure','A second message','Miriam’s pen pressed a record of the store into a party invitation. Hana recognised her own slip.'],
        ['pressure','key','The right lock','The same three letters on the impression and the brass tag. The slip traces the key back to Miriam.'],
        ['pressure','backfill','Follow the spoil','One slip, two records. The dirt from Trench B went to the sieve. The card ties that soil to the find store.'],
        ['boots','shaft','On hands and feet','The white plaster on the boots fits the Rais’s story. Her last week of night work left a trail.'],
        ['boots','list','An omitted witness','One more set of dirty soles would expose a second person. Peter had a reason to bring that brush.'],
        ['shaft','list','Alone?','Someone brought her ladder. “Alone” may describe who went down, while hiding who brought her back up.'],
        ['list','knocks','A quiet agreement','Peter left the porter off the list. The signal for pulling the basket tells me they had done this before.'],
        ['knocks','scarf','From shaft to store','One witness saw the scarf leave the basket. Hana saw it go into the store. The bundle stayed there.'],
        ['scarf','page','A missing object','The page gives me the route. Hana gives me the wrapping. The scarf may have carried what was in the niche.'],
        ['boots','backfill','The last entry','The plaster in the tread may come from level three. The record ends the next morning.'],
        ['page','key','Trail of brass','The page led to the right key. Someone was supposed to be able to repeat that journey.'],
        ['backfill','stake','Two red markers','The red stake in Trench C is still standing. The record puts the spoil from B at the sieve. Different places.'],
        ['roll','ledger','The missing column','The same forty people on two sheets. There was money coming in. Someone chose fuel over wages.'],
        ['ledger','invite','An uneasy sponsor','Vasse paid for the dig. Miriam wrote “Never again” on their invitation. When did she decide?'],
        ['invite','burn','A broken agreement','Her refusal sits beside an order to recover something without her help. What did Vasse think it owned?'],
        ['burn','order','Recovery team','The search failed. The email helps explain why someone turned from the tent to the people around it.'],
        ['car','plate','Separate journeys','Farouk’s first car collected Miriam. This plate belongs to the searchers. I can keep those visits apart.'],
        ['car','wind','Lights out','The docket describes a midnight trip. Farouk saw more than one car. The time matters more than the paint.'],
        ['plate','wind','Midnight run','A car at the tent, a driver told to kill the lights at midnight. I still need a plate on the docket to be sure.'],
        ['ledger','file','An expensive ride','The wages stopped while the fuel account paid for passengers. Who signed for the ride?'],
        ['wind','file','Same account','Two different records carry 162. I can trace the midnight run through the office accounts.'],
        ['file','sheet','A paper passenger','The supplier billed for five riders, but Miriam reserved an empty seat. Someone paid to move an object.'],
        ['sheet','radio','A cold seat','“Four warm.” The fifth fare was paid on the understanding that nobody would sit there.'],
        ['sheet','drum','On paper','The message fits the empty seat on account 162. A document could have travelled under a passenger’s name.'],
        ['drum','radio','Open frequency','The three digits from the drum are a radio channel too. Two operators are discussing a passenger who may be paper.'],
        ['radio','tape','A borrowed voice','She arranged a recording. The voices on the radio can put her anywhere there’s a tape deck.'],
        ['report','tape','A rehearsed goodbye','I was told she went home. The words that could confirm it were available to anyone who borrowed the tape.'],
        ['report','ticket','Six missing hours','Someone used Miriam’s booking six hours after she supposedly left. Did she go back, or did someone else have her ticket?'],
        ['car','ticket','After the gate','Farouk saw her leave by car. The machine printed her name hours later. The ticket alone can’t tell me where she was.'],
        ['van','sheet','A seat in my name?','I have a ride I never booked. I wonder how many of the four names on that list knew they were travelling.'],
        ['mirror','chart','A family signal','The lamp in the mirror resembles the child’s drawing. The marks on the map may be meeting points.'],
        ['lamp','mirror','A reserved seat','Two flashes saved a seat for a child. The mirror puts a boy carrying that same kind of lamp beside Miriam.'],
        ['lamp','chart','An answer in blue','A child learned to find a parent in the dark. Someone on the ridge still answers that signal.'],
        ['parcel','car','Two ways out','Farouk and Safiya agree about the car. Her reservation on the bus allowed something else to leave.'],
        ['parcel','sheet','Unoccupied','Seat seventeen carried a parcel. The empty seat instruction makes sense if the cargo had to stay in the cabin.'],
        ['freight','drum','A cold archive','A cold van for paper sounds absurd until someone on the radio describes a passenger made of it.'],
        ['freight','ledger','What the fuel bought','The fuel trail led to a van running cold with no food. A laundry is an odd place to send a box of records.'],
        ['strip','roll','Counting twice','The payroll can tell an outsider how many people work here. Sawsan’s strip shows someone checking which of them can read the forms.'],
        ['strip','ink','The second register','There were nine pupils in the photograph and nine lines on the carbon. Was the lesson itself counted as work?'],
        ['strip','petition','Who was asked?','Four people chose to put their names on paper. The men behind the class were taking numbers from everyone.'],
        ['ink','ledger','Hours in the margin','The ledger has a blank column. The missing hours survived because someone reused a carbon for school.'],
        ['ink','petition','In their own hand','The carbon records hours. The petition has four of the same numbers beside signatures the pupils can recognise.'],
        ['petition','roll','A line to check','I can check four of the thumbprints against volunteers’ own signatures. The others never gave me permission.'],
        ['book','sheet','An old arrangement','Four names and five fares, twice. Did Miriam use the old list as instructions for moving the book?'],
        ['book','scarf','The empty hands','Hana saw a scarf go into the store. Now I know why Miriam came out without it.'],
        ['carbon','ticket','One name, two records','The shuttle booking and the late receipt both name Miriam. Either could be in someone else’s pocket.'],
        ['carbon','ridge','Ink on the booking','A clerk could have held the slip while it dried. That thumbprint tells me nothing about who boarded.'],
        ['trace','ridge','Which mark came last?','A thumb blurred the copied line. Whoever pressed it down was there while the tracing dried.'],
        ['trace','contact','A repeatable gesture','The pen strokes survived on film. Someone could copy the name even after the book left the gate.'],
        ['trace','ticket','A name can travel','A traced signature at the gate. Change printed in her name six hours late. I need a witness who saw her face.'],
        ['trace','drum','A paper trail','The voice said the passenger would come on paper. A traced signature could put someone on the passenger list from miles away.'],
        ['trace','file','A different signature','Initials copied from a log on one slip. A loop and dot on the invoice. Who authorised payment?'],
        ['heel','boots','A shared path','White plaster under her boot and a second heel in a spill. Hard to tell which track came first.'],
        ['heel','list','Another worker','The list leaves out a porter. A heel like this would fit a dozen men. I should be careful before I name one.'],
        ['heel','knocks','A safer question','The man who hauled the basket knows what touched the plaster. I can ask how the work was done without asking who did it.'],
        ['today','crate','An old practice','A century apart, two tickets for things that needed a seat. An old custom survived.'],
        ['today','sheet','A familiar instruction','A ticket kept the survey case out of the hold. The worksheet calls for the same care.'],
        ['sight','crate','The expedition’s trail','A mark on the sketch points to a waybill. A surveyor hid a record of one fare beneath the third step.'],
        ['crate','book','An older question','A crate counted as a fare in 1926. How far back does the practice go? The strokes in the Codex could count more than people.'],
        ['claim','scarf','Two stories in green','Hassan first put the scarf on a bus. Hana saw it go into the find store. Are these accounts about the same scarf?'],
        ['claim','glass','The amended line','Hassan took back the boarding story. He can vouch for the four teas and an empty glass.'],
        ['glass','sheet','A place held open','Turning a glass over kept the seat free. Someone at the fire knew about the written order to leave a seat empty.'],
        ['glass','today','The extra glass','Another driver sold a seat for a box. What did the empty glass reserve a place for four nights ago?'],
        ['book','file','An account reopened','Miriam asked about the fifth fare on a petrol receipt. The fuel supplier is still charging for it.']
    ].map(([a,b,title,text])=>({a,b,title,text,key:'case_'+a+'_'+b}));

    let cards=[], links=[], pos=0, tab=0, pinned=null, result=null, viaKey=false, elapsed=0, awarded=false;
    function open(direct=false) {
        if (!area().giza) return;
        cards=evidence(); links=threads.filter(t=>sflag(t.key));
        tab=pos=elapsed=0; pinned=result=null; viaKey=direct;
        Object.assign(Menu,{open:true,fromTitle:false,page:'casebook',sel:Menu.MAIN.indexOf('CASEBOOK'),saved:0,profile:false});
        if(direct) Sfx.move();
    }
    function exit() {
        Menu.page='main'; Menu.open=!viaKey;
        Sfx.back();
    }
    function compare(a,b) {
        awarded=false;
        const link=threads.find(t=>t.a===a.id && t.b===b.id || t.a===b.id && t.b===a.id);
        if(!link) return {a,b,title:'No clear link',text:'These two notes don’t explain one another yet. Try a shared name, object or time. The first clue stays pinned.'};
        if(!sflag(link.key)){
            sflag(link.key,true); links.unshift(link);
            sflag('case_count',links.length);
            skillXP('investigation',8);
            Game.note(link.title, a.name+' + '+b.name+'\n\n'+link.text,link.key);
            awarded=true;
        }
        return {...link,a,b};
    }
    const rows=()=>tab?links:cards;
    function update(dt,I) {
        elapsed+=dt;
        if(I.casebook){viaKey=true;exit();return;}
        const back=I.back||I.menu;
        if(result){
            if(I.ok||back){
                if(result.key)pinned=null;
                result=null; Sfx.back();
            }
            return;
        }
        if(back){
            if(pinned){pos=cards.indexOf(pinned);pinned=null;Sfx.back();}
            else exit();
            return;
        }
        if(!pinned && (I.left||I.right)){tab=1-tab;pos=0;Sfx.move();return;}
        const list=rows();
        if(!list.length)return;
        const step=dir=>{pos=(pos+dir+list.length)%list.length;};
        if(I.up||I.down||(pinned&&(I.right||I.left))){
            step(I.up||I.left?-1:1);Sfx.move();
        }else if(I.ok && !tab && cards.length>1){
            if(!pinned){pinned=cards[pos];step(1);Sfx.ok();}
            else if(pinned===cards[pos]){pinned=null;Sfx.back();}
            else{
                result=compare(pinned,cards[pos]);elapsed=0;
                if(!result.key)Sfx.back();
                else if(awarded)Sfx.save();
                else Sfx.ok();
            }
        }
    }

    const dark='#0a1124',navy='#14223b',blue='#263c57',light='#b1c9d8',aqua='#75e8d0',deep='#14545b',
        gold='#eeb15b',glow='#ffe09a',honey='#b5733e',red='#de5a39',cream='#fff4d6',paper='#efdbac',
        ink='#381f2a',rust='#8b3c31',shade='#c8955c';
    function write(A,s,x,y,col,align='left',limit=999) {
        const img=Txt.make(s,col),w=min(limit,img.width);
        A.g.drawImage(img,round(x-(align==='left'?0:align==='center'?w/2:w)),round(y),w,14);
    }
    function pin(A,x,y,c=red) {
        A.ell(x+1,y+2,4,3,'#32142f70').ell(x,y,4,4,ink).ell(x,y,3,3,c).hl(x-2,y-2,3,cream).px(x-2,y-1,glow);
    }
    function border(A,x,y,w,h,c,b) {
        A.r(x+1,y,w-2,h,c).r(x,y+1,w,h-2,c).r(x+1,y+1,w-2,h-2,b);
    }
    function stock(A,x,y,w,h) {
        A.r(x+2,y+3,w,h,'#080f1e77').r(x,y,w,h,shade).r(x+1,y+1,w-3,h-3,paper)
            .hl(x+2,y+1,w-5,cream).vl(x+1,y+2,h-5,cream).hl(x+3,y+h-4,w-7,'#cd9e6b');
        for(let i=0;i<7;i++)A.hl(x+w-1-i,y+i,i+1,i===6?shade:cream);
    }
    // Small evidence prints, including witness sketches, desk photographs,
    // and the radiograms. Cache only the static art, never the text or flags.
    const prints=new Map();
    function print(art) {
        if(prints.has(art))return prints.get(art);
        const [c,g]=mk(80,52),A=pa(g);
        A.vgrad(0,0,80,52,'#192841','#746078');
        A.ell(40,44,32,4,'#23183199');
        if(GizaPortraits.has(art)){
            A.ell(42,28,27,27,'#a46545').ell(42,28,26,26,'#d8995d');
            GizaPortraits.draw(g,15,2,50,art,false,'neutral',1);
        }else if(art==='boots'){
            for(const [x,y] of [[26,7],[11,13]]) {
                A.r(x,y,22,27,ink).r(x+1,y,19,25,'#a85c39').r(x,y,21,4,'#df905a')
                    .poly([[x,y+14],[x+20,y+7],[x+28,y+18],[x+39,y+20],[x+42,y+30],[x,y+30]],ink)
                    .poly([[x+1,y+16],[x+19,y+9],[x+28,y+20],[x+38,y+21],[x+40,y+27],[x+1,y+26]],'#8e472f')
                    .hl(x+27,y+21,8,'#d4945b').r(x,y+27,41,4,ink).hl(x,y+27,40,shade);
                for(let i=0;i<4;i++)A.line(x+13+i*2,y+9+i*3,x+22+i*2,y+7+i*3,'#f4ae63');
                for(let i=0;i<8;i++)A.r(x+2+i*5,y+30,3,2,i%3?ink:cream);
            }
        }else if(art==='signature'||art==='ridge'){
            stock(A,9,6,60,41);
            A.hl(14,13,47,shade).hl(14,37,49,shade).vl(18,8,33,honey);
            if(art==='signature'){
                for(const [y,c] of [[0,deep],[4,rust]])A.line(19,28+y,25,17+y,c).line(25,17+y,24,27+y,c)
                    .line(24,27+y,34,16+y,c).line(34,16+y,32,28+y,c).line(32,28+y,58,21+y,c)
                    .line(41,17+y,38,30+y,c).line(51,16+y,47,30+y,c).px(35,27+y,c);
            }else{
                for(let i=0;i<6;i++)A.ell(42,26,13-2*i,17-2*i,i%2?paper:deep);
                A.line(34,24,50,10,paper).line(43,27,37,40,paper);
            }
        }else if(art==='tread'){
            A.ell(41,42,25,5,honey).ell(41,24,22,22,paper).ell(41,20,12,15,ink)
                .r(29,20,25,20,ink).vl(41,9,28,gold);
            for(let j=0;j<5;j++)for(const d of [-1,1])A.line(41,16+5*j,41+d*9,11+5*j,gold);
        }else if(art==='contact'){
            A.r(4,7,72,37,dark);
            for(let i=0;i<11;i++)A.r(7+i*6,9,4,3,cream).r(7+i*6,39,4,3,cream);
            for(let i=0;i<3;i++)A.r(7+i*23,14,20,22,rust).r(10+i*23,17,13,16,paper)
                .hl(12+i*23,21,10,honey).line(12+i*23,29,20+i*23,24,ink);
        }else if(art==='glass'){
            A.ell(40,40,33,5,shade);
            for(let i=0;i<5;i++){
                const x=8+i*13,y=i===4?17:12;
                A.r(x,y,10,22,cream).r(x+1,y+1,8,20,i===4?blue:rust)
                    .r(x+2,y+1,6,4,i===4?light:gold).vl(x+1,y+3,12,light).hl(x-1,y+21,12,paper);
            }
        }else if(art==='desk'||art==='phone'){
            if(art==='desk'){
                border(A,8,6,42,28,dark,'#3f5265');A.r(11,9,36,22,dark).line(18,30,33,10,'#2c354b');
                A.poly([[8,34],[49,34],[56,45],[3,45]],light).r(9,36,38,4,blue).hl(5,45,51,ink);
                A.ell(65,36,11,6,cream).ell(65,36,9,4,paper);
                for(const [x,y] of [[62,35],[65,38],[68,35],[71,36]])A.r(x,y,2,2,ink);
            }else{
                border(A,27,3,26,45,dark,blue);A.r(30,7,20,17,aqua);write(A,'A.S.',40,9,navy,'center',18);
                for(let i=0;i<12;i++)A.r(30+(i%3)*7,27+floor(i/3)*5,5,3,light);
            }
        }else if(art==='radio'||art==='tape'){
            const tape=art==='tape';
            border(A,8,11,64,31,ink,'#5b6875');A.r(11,13,58,25,navy).hl(11,12,58,light);
            if(tape){
                A.r(13,15,54,18,gold).r(15,21,50,10,rust);
                for(const u of [24,56])A.ell(u,24,7,7,ink).ell(u,24,5,5,cream).ell(u,24,3,3,navy);
                A.r(33,21,14,6,dark).hl(34,22,8,light);
            }else{
                A.r(14,16,30,18,aqua).ell(57,25,8,8,dark).ell(57,25,6,6,light).line(57,25,62,22,ink);
                write(A,'162',29,18,navy,'center');A.px(66,16,red).line(17,10,35,1,light);
            }
        }else if(art==='key'){
            A.ell(23,25,13,13,ink).ell(23,25,12,12,gold).ell(23,25,7,7,ink).ell(23,25,6,6,blue)
                .r(33,22,37,7,honey).r(33,22,37,5,gold).hl(33,22,37,glow).r(57,28,4,6,gold).r(65,27,5,8,gold);
            stock(A,33,31,31,17);write(A,'MAG',48,32,ink,'center');
        }else if(art==='truck'||art==='stake'||art==='lamp'){
            A.ell(13,12,7,7,cream).ell(17,9,7,7,'#283653');
            for(let i=0;i<24;i++)A.px((i*17+19)%80,(i*7+3)%24,paper);
            A.poly([[0,34],[16,27],[29,31],[54,10],[79,33],[80,52],[0,52]],'#453751')
                .poly([[54,10],[73,28],[59,25]],blue).r(0,34,80,18,'#bc8153').r(0,35,80,2,honey);
            if(art==='truck'){
                A.r(10,25,60,14,dark).r(14,17,44,20,dark).r(16,19,27,8,light).r(46,19,11,8,light)
                    .hl(10,28,58,'#7889a0').r(28,19,2,8,ink).r(67,29,3,3,glow);
                for(const x of [22,57])A.ell(x,39,6,6,dark).ell(x,39,3,3,light);
            }else if(art==='stake')A.r(33,16,8,29,ink).r(34,16,5,28,red).r(34,17,2,27,'#ff997e');
            else A.ell(44,17,9,9,ink).ell(44,17,7,7,blue).r(32,16,25,27,dark).r(36,20,17,18,'#2895da')
                .r(39,21,10,16,aqua).r(41,24,6,12,cream).hl(32,17,25,gold).hl(32,40,25,gold);
        }else if(art==='scarf'||art==='book'){
            A.r(15,9,50,34,ink).r(17,10,46,30,'#186267').hl(17,11,46,aqua);
            for(let i=0;i<5;i++)A.line(17+i*6,39,36+i*6,12,'#339584');
            if(art==='book')A.r(22,4,31,42,ink).r(23,5,28,38,'#7e3c2c').hl(24,43,27,paper)
                .vl(28,5,38,gold).r(33,16,14,14,honey).ell(40,23,5,5,ink).ell(40,23,4,4,gold);
        }else{
            stock(A,13,6,54,39);
            if(art==='letter') {
                A.line(14,8,39,29,honey).line(39,29,65,8,honey).line(14,42,34,25,shade).line(42,25,65,42,shade)
                    .ell(39,25,8,8,rust).ell(39,24,6,6,red).ell(39,24,3,3,glow);
            }else if(art==='invite'){
                border(A,17,10,45,29,honey,navy);
                A.poly([[22,32],[38,15],[56,32]],gold).poly([[38,15],[56,32],[42,32]],honey).hl(22,33,34,glow);
                A.line(16,35,60,14,red).line(16,36,60,15,red);
            }else {
                for(let i=0;i<6;i++)A.hl(18,14+i*4,14+i%3*5,i===0?rust:honey);
                if(art!=='page')for(let i=0;i<6;i++)A.hl(46,14+i*4,15,honey).vl(43+i*3,12,25,shade);
                A.line(43,35,49,39,rust).line(47,40,60,30,rust);
            }
        }
        prints.set(art,c);return c;
    }

    // Casebook plates. Two pins and a length of red silk connect the sources.
    function plate(A,item,x,y,w,h,withPin=true){
        A.r(x+2,y+2,w,h,'#471f264a').r(x,y,w,h,cream);
        A.g.drawImage(print(item.art),x+2,y+2,w-4,h-7);
        if(withPin)pin(A,x+floor(w/2),y+1);
    }
    const byId=id=>cards.find(c=>c.id===id);
    const linked=id=>links.some(t=>t.a===id||t.b===id);
    function details(A,x,y,w,h){
        const row=result||rows()[pos];
        stock(A,x,y,w,h);
        if(!row){
            const title=tab?'No links yet':'An empty file';
            const text=tab?'Choose a clue in Evidence. Pin it, then compare it with a second clue. A shared detail may reveal a new line of inquiry.':'Look around the camp and listen to the people who knew Miriam.';
            plate(A,{art:'letter'},x+(w>>1)-36,y+12,72,48);
            write(A,title,x+w/2,y+66,rust,'center');
            Txt.wrap(text,w-28).forEach((s,i)=>write(A,s,x+14,y+86+i*13,ink));
            return;
        }
        const duo=!!result||!!tab;
        const a=duo?(result?row.a:byId(row.a)):pinned, b=duo?(result?row.b:byId(row.b)):row;
        const label=duo?row.title:b.name;
        const body=Txt.wrap(row.text,w-29);
        let line=13;
        const H=min(109,h-32-body.length*line);
        const bottom=y+h-21, cx=x+(w>>1);
        if(a&&b&&a!==b) {
            const first=x+floor(w*.245),second=x+floor(w*.755);
            const ph=min(66,max(24,H-40)),pw=min(round(ph*1.5),floor(w*.42));
            const py=y+7;
            for(const [obj,u] of [[a,first],[b,second]]){
                plate(A,obj,u-(pw>>1),py,pw,ph,false);
                write(A,obj.name,u,py+ph+1,rust,'center',(w>>1)-15);
            }
            const gy=py+2,travel=Game.set.motion || !result?1:min(1,elapsed*4),end=first+round((second-first)*travel);
            for(const i of [1,0]) {
                const v=gy+i;
                const z=first+floor((second-first)/2),c=i?ink:red;
                A.line(first,v,min(z,end),v+round(5*min(1,2*travel)),c);
                if(end>z)A.line(z,v+5,end,v+round(10*(1-travel)),c);
            }
            pin(A,first,gy);pin(A,second,gy,duo?red:gold);
            write(A,duo?label:b.source,cx,y+H-15,deep,'center',w-18);
        }else{
            const pw=min(112,floor(w*.43),floor((H-10)*1.46)), ph=round(pw*.67);
            const tx=x+pw+20,tw=w-pw-31;
            plate(A,b,x+11,y+floor((H-ph)/2),pw,ph);
            write(A,'FILE  '+String(pos+1).padStart(2,'0'),tx,y+(H>>1)-24,rust,'left',tw);
            write(A,b.name,tx,y+(H>>1)-7,ink,'left',tw);
            A.hl(tx,y+(H>>1)+8,min(tw,91),shade);
            write(A,b.source,tx,y+(H>>1)+11,deep,'left',tw);
        }
        let top=y+H+2;
        for(let v=top+12;v<bottom-1;v+=line)A.hl(x+9,v,w-20,'#d8b583');
        body.forEach((s,i)=>write(A,s,x+14,top+i*line,ink,'left',w-28));
        const status=result?(result.key?(awarded?'Filed   /   +8 Investigation XP':'Already filed'):'Try another pairing'):
            tab?'Filed in the journal':pinned?(a===b?'Pinned':'Choose a second clue'):linked(b.id)?'Linked   /   Pin again to compare':cards.length>1?'Pin a clue to compare it':'Keep looking for evidence';
        A.hl(x+9,bottom-2,w-20,shade);
        write(A,status,cx,bottom+1,result&&!result.key?rust:deep,'center',w-15);
    }
    function index(A,x,y,w,h) {
        const list=rows(), n=list.length;
        const step=min(29,max(19,floor((h-23)/min(8,max(1,n)))));
        const count=min(n,floor((h-23)/step)),first=max(0,min(n-count,pos-floor(count/2)));
        write(A,tab?'DEDUCTIONS':'FIELD INDEX',x+4,y+1,light,'left',w-47);
        write(A,(n?pos+1:0)+' / '+n,x+w-4,y+1,aqua,'right');
        A.hl(x+1,y+18,w-3,blue);
        for(let i=first;i<first+count;i++){
            const item=list[i],top=y+22+(i-first)*step,mid=top+(step>>1)-1;
            if(i===pos)border(A,x,top,w-4,step-1,aqua,deep);
            else if(i%2===0)A.r(x,top,w-4,step-1,'#1c2d49');
            if(tab){
                pin(A,x+8,mid-1,red);A.hl(x+10,mid,7,red);pin(A,x+19,mid+1,red);
            }else{
                A.r(x+5,mid-7,21,14,cream);
                A.g.drawImage(print(item.art),x+6,mid-6,19,11);
                if(pinned===item)pin(A,x+15,mid-5);
            }
            write(A,item.name||item.title,x+30,mid-6,i===pos?cream:light,'left',w-44);
            if(!tab&&linked(item.id)){
                A.line(x+w-14,mid,x+w-12,mid+2,aqua).line(x+w-12,mid+2,x+w-8,mid-3,aqua);
            }
        }
        if(n>count){
            const t=h-22;
            A.vl(x+w-1,y+22,t,blue).r(x+w-2,y+22+floor(t*first/n),2,max(4,floor(t*count/n)),gold);
        }
    }
    function board(A,W,H){
        const w=min(W-12,512),h=min(H-12,297),x=floor((W-w)/2),y=floor((H-h)/2);
        border(A,x+2,y+3,w,h,'#070f2199','#070f2199');
        border(A,x,y,w,h,dark,honey);
        border(A,x+2,y+2,w-4,h-4,gold,navy);
        const wide=w>=400;
        const bodyH=h-67,bodyY=y+35;
        A.hl(x+7,y+30,w-14,blue).hl(x+7,y+h-27,w-14,blue);
        if(wide) {
            A.line(x+13,y+21,x+29,y+11,red);
            pin(A,x+13,y+21);pin(A,x+29,y+11);
        }
        write(A,'CASEBOOK',x+(wide?41:8),y+10,glow,'left',wide?94:64);
        const a=x+w-9;
        if(result)write(A,result.key?'LINK FOUND':'UNRESOLVED',a,y+10,result.key?aqua:glow,'right');
        else if(pinned)write(A,'PINNED   /   '+pinned.name,a,y+10,glow,'right',w-100);
        else {
            const span=min(109,floor((w-92)/2));
            for(let i=0;i<2;i++){
                const tx=a-(2-i)*span;
                if(i===tab)border(A,tx,y+6,span,21,aqua,deep);
                write(A,(i?'Links ':'Evidence ')+(i?links.length:cards.length),tx+span/2,y+10,i===tab?cream:light,'center',span-6);
            }
            if(w>=311)write(A,'◄►',a-2*span-5,y+10,light,'right');
        }
        const side=wide&&!result?min(165,floor(w*.36)):0;
        if(side)index(A,x+9,bodyY,side-8,bodyH);
        details(A,x+10+side,bodyY,w-20-side,bodyH);
        const esc=pinned?'Unpin':viaKey?'Close':'Back';
        const hints=result?['SPACE  Continue']:tab?['▲▼  Read','◄►  Evidence','ESC  '+esc]:
            pinned?['▲▼  Pick',pinned===cards[pos]?'SPACE  Unpin':'SPACE  Compare','ESC  '+esc]:
            ['▲▼  Pick','◄►  Links',cards.length>1?'SPACE  Pin':'','ESC  '+esc].filter(Boolean);
        const chunk=(w-12)/hints.length;
        hints.forEach((s,i)=>write(A,s,x+6+(i+.5)*chunk,y+h-21,i===hints.length-1&&!result?light:glow,'center',chunk-6));
    }
    let small;
    function draw(g) {
        const w=Game.VW,h=Game.VH,W=max(285,w),H=max(251,h);
        g.save();g.imageSmoothingEnabled=false;
        g.fillStyle='#04091abe';g.fillRect(0,0,w,h);
        if(w===W&&h===H)board(pa(g),w,h);
        else{
            if(!small||small[0].width!==W||small[0].height!==H)small=mk(W,H);
            small[1].imageSmoothingEnabled=false;small[1].clearRect(0,0,W,H);
            board(pa(small[1]),W,H);
            g.drawImage(small[0],0,0,w,h);
        }
        g.restore();
    }
    return {open,update,draw,evidence};
})();
