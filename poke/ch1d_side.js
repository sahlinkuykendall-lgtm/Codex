// Port Said • stories people volunteer, the work that pays for them and three finds.
// Progress belongs to the departure save. A lead and a completed choice have
// separate keys so a half-finished interview never counts as consent in Cairo.
const PortSide = (() => {
    const titles = {
        pedestal:'The Empty Pedestal', wedding:'Magdy’s Wedding Photos', scales:'The Fish Market Fraud',
        pilot:'Canal Pilot’s Tale', press:'The Stolen Press Card', letters:'The Balcony Letters',
        ships:'The Ship-Spotter', simsim:'The Simsimiyya', light:'The Old Lighthouse'
    };
    const get = id => sflag('c1d_'+id), set = (id,value=true) => sflag('c1d_'+id,value);
    const here = (name,fn) => ({text:name,onSelect:fn}), next = (text,key) => ({text,nextScene:'c1d_'+key});
    const later = {text:'Another time.'};
    function talk(id,speaker,text,options) {
        const key = 'c1d_'+id;
        STORY_SCRIPTS[key] = key;
        scene(key,{speaker,text,get choices(){return [...options(),later];}});
    }
    function pass(minutes) {
        clockAdvance(minutes);
        if(Game.set.time===5)Game.hour=storyHour();
    }
    function lead(id,text){
        set('lead_'+id);
        task('c1d_sq_'+id,'('+titles[id]+') '+text);
        storyNote(titles[id],text);
    }
    function finish(id,value,text){
        if(get(id))return;
        if(!get('lead_'+id))lead(id,text);
        set(id,value);
        taskDone('c1d_sq_'+id);
        storyNote(titles[id],text);
    }
    function photo(subject,what,then,index=0) {
        playMinigame('portPhoto',{subject,index},r=>{
            if(!r.ok)return;
            pass(4);
            const photos=Story.s.photos||(Story.s.photos=[]);
            if(!photos.some(p=>p.what===what))skillXP('photography',16,what);
            photos.unshift({what,t:clockStr(),where:Game.placeName().replace(/^THE /,'')});
            if(photos.length>30)photos.pop();
            then();
        });
    }
    Object.assign(TASK_TARGETS,{
        c1d_sq_pedestal:()=> 'c1d_pedestal',
        c1d_sq_wedding:()=> ({room:'INT_HOUSE6_1D',id:'c1d_wedding',out:'c1d_house6'}),
        c1d_sq_scales:()=> 'c1d_fishseller',
        c1d_sq_pilot:()=> 'c1d_pilot',
        c1d_sq_press:()=> 'c1d_pffountain',
        c1d_sq_letters:()=> 'c1d_balconywoman',
        c1d_sq_ships:()=> 'c1d_shipboy',
        c1d_sq_simsim:()=> hasItem('Lyre string')?'c1d_simsim':'c1d_lakefisher',
        c1d_sq_light:()=> ({room:'INT_LIGHTHOUSE1D',id:'c1d_lighttop',out:'c1d_lighthouse'})
    });

    // The barber remembers what people brought with them to watch the ships.
    talk('barber','The Old Barber',()=>get('pedestal')?
        (get('pedestal')==='chairs'?'“That’s my mother’s chair. I recognise the mend.”':'“Very nice bronze. Next time, ask me about the chair.”'):
        '“The photographs all stop in 1956, when they pulled de Lesseps down. But on Fridays my mother still took her folding chair out there.” He brushes a hair from your collar. “Now she takes three. Look at the top step.”',
        ()=>get('pedestal')?[]:[here('Ask for directions to the steps.',()=>{
            lead('pedestal','At the north end of the canal, photograph the empty pedestal and send Claire a caption.');
            Dlg.open('The Old Barber','“Follow the water north. If she offers you a chair, check the hinge.”');
        })]);
    talk('pedestal','The breakwater',()=>get('pedestal')?'Three chairs on a step. A fourth has joined them.':
        'The stone has a pale rectangle where the statue stood. On the step below it three folding chairs face the water. Copper wire holds one hinge together.',
        ()=>{
            const c=[here('Borrow a rod. Fish for ten minutes.',fish)];
            if(get('lead_pedestal')&&!get('pedestal'))c.unshift(get('steps_photo')?next('Write the caption.','caption'):
                here('Frame the chairs and plinth.',()=>photo('pedestal','Friday chairs',()=>{
                    set('steps_photo');startDialogue('c1d_caption');
                })));
            return c;
        });
    function caption(choice,line){
        finish('pedestal',choice,line);
        storyPay(180,'Claire • picture desk');
        storyMessage('Claire',choice==='chairs'?'We found a whole column for the women in the chairs. Send a receipt for the hinge.':'One photograph, two dates and a very good empty space. Page eight.');
    }
    talk('caption','Picture desk','Claire has room for one line under the photograph. What do you send?',()=>[
        here('“Three women still keep their seats.”',()=>caption('chairs','A mother carried her folding chair down to the steps. Now her two friends come too.')),
        here('“De Lesseps stood here until 1956.”',()=>caption('statue','The empty pedestal at the mouth of the canal marks where the statue came down in 1956.'))
    ]);

    // Two weddings, one photographer. The couple can give permission for a display.
    function studio(){
        const c=[];
        if(!get('wedding'))c.push(next('Ask about the two wedding albums.','doublebook'));
        else c.push(next('Ask for another wedding commission.','commission'));
        if(skillLevel('lockpicking')<1)c.push(next('Try the old camera case clasp.','clasp'));
        return c;
    }
    talk('doublebook','Magdy Hanna',()=>get('lead_wedding')?'“The house with the lights beside the barber. Her grandmother made the flower arch.”':
        'Two bookings. Same afternoon. “I tried asking the families to share a photographer. The mothers haven’t spoken since my own wedding.” He slides you a card with tiny bells on it. “Would you take the one next to the barber?”',
        ()=>[here('Take the second booking.',()=>{
            lead('wedding','Look inside the house with fairy lights immediately west of the barber. The bride wants a portrait under the flower arch.');
            Dlg.open('Magdy Hanna','“Ask before you put a photograph in my window. I live round here.”');
        })]);
    talk('wedding','The bride',()=>get('wedding')?
        (get('wedding')==='family'?'She has tucked the family print inside her bouquet.':'She wants directions to Magdy’s window so her grandmother can see the print.'):
        get('lead_wedding')?'Outside on the quay her grandmother tucks one last blossom into the arch. “Those two met under this tree,” she tells you. “There was a tree then.” She steps out of the frame. “Quick!”':
        '“Are you the second photographer? Check with Magdy at his studio. He’s written us down in two different books.”',()=>{
            if(!get('lead_wedding')||get('wedding'))return [];
            return [get('wedding_photo')?next('Show her the photograph.','proof'):
                here('Frame the newlyweds.',()=>photo('wedding','Two under the flower arch',()=>{
                    set('wedding_photo');startDialogue('c1d_proof');
                }))];
        });
    function printWedding(use){
        finish('wedding',use,use==='family'?'Only the family received the print.':'The newlyweds approved a print for Magdy’s window.');
        rel('magdy',12);storyPay(320,'Second photographer');
        storyMessage('Magdy','The bride called! You saved my reputation and possibly my marriage. More paid work at the studio.');
    }
    talk('proof','The bride','She shows her husband the picture and they look at one another. “In Magdy’s window, if you like,” he says. “Just make Grandma a copy first.”',()=>[
        here('Make a private print for the family.',()=>printWedding('family')),
        here('Print two. One for Magdy’s window.',()=>printWedding('studio'))
    ]);

    // The false weight shorts customers even when the pointer reads level.
    REP_NAMES.portsaid='The market traders';
    talk('fishseller','Fish Seller',()=>get('scales')?'A new set of weights sits on the counter. The old one holds down a list of customers who are owed a refund.':
        'A boy translates for the seller. “She bought these weights from the wholesale stall on Monday. Every time she weighs a half kilo it looks smaller than the one on the next table. Can you prove it?”',()=>{
        const c=[];
        if(!get('scales'))c.push(here('Test the brass weights.',()=>{
            lead('scales','Help the seller test her new brass weights against a known mass.');
            playMinigame('portScales',{},r=>{
                if(!r.ok)return;
                pass(8);
                finish('scales',true,'The half-kilo brass weight had been filed light. The seller is offering refunds and a free fish supper.');
                skillXP('investigation',25,'Weighing the weights');rep('portsaid',12);
                Dlg.open('Fish Seller','She drags a nail over the fresh file marks. A man from the next stall opens his own box. Then three more join him.\n\n“Bring me an empty stomach. Your first fish is on me.”');
            });
        }));
        if(get('scales')&&!get('fish_supper'))c.push(here('Share the free supper.',()=>{
            set('fish_supper');eat(80,'Hot mullet and flatbread');drink(25,'Lemon water');pass(12);
        }));
        if(catchValue())c.push(here('Sell your catch for '+catchValue()+' EGP.',()=>{
            const sum=catchValue();
            for(const [name] of Object.values(fishes))dropItem(name,Game.bag[name]);
            storyPay(sum,'Breakwater catch');
        }));
        return c;
    });

    // Consent and evidence stay distinct. The ledger also works without this visit.
    const reference='PS/94/17';
    function recordPilot(use){
        const consent=use==='private'?'Private lead only. The tape stays with me.':'Permission to quote the voyage number. Keep his name out.';
        finish('pilot',use,'In 1956, he knew the sound of each tug before he could read its name. '+consent);
        storyFile('ps_pilot','A crossing in 1994','A retired pilot remembers a cultural shipment under '+reference+'. '+consent);
        skillXP('investigation',20,'Oral history');pass(6);
        Dlg.open('Retired pilot',get('sec_ledger')?'He compares the number on your photograph with the one in his book. He closes it very carefully.':'“Look for the old reference in a freight book. It’ll be in the left margin.”');
    }
    talk('pilot','Retired pilot',()=>get('pilot')?
        (get('pilot')==='private'?'“That tape stays with you, yes?”':'“The number you can have. I’ve no wish to see my name in Paris.”'):
        '“In ’56 my brother and I could tell the tugs apart by their whistles. We used to do impressions. One morning we stood on that step there and couldn’t hear a single one.”\n\nHe turns his captain’s cap round in his hands. “Can you put that in a newspaper? What you couldn’t hear?”',
        ()=>get('pilot')?[]:[here('Ask to record his account.',()=>{
            lead('pilot','Agree with the retired pilot what can go in print.');startDialogue('c1d_pilot_terms');
        })]);
    talk('pilot_terms','Retired pilot','He lets you start the recorder. From a salt-stiff pocketbook he reads a 1994 voyage number. “PS/94/17. Cultural goods. Same Swiss people. Over thirty years ago. No names, please.”',()=>[
        here('Keep the whole recording private.',()=>recordPilot('private')),
        here('Agree to quote only the voyage number.',()=>recordPilot('quote'))
    ]);

    // A lost card never strands the player. The deckhand has an independent
    // recovery route, even when the player ignores the trail through the square.
    const landing=STORY.c1d_ferrye;
    scene('c1d_ferrye',{
        speaker:'Ferryman',
        text:()=>get('card_lost')?'“Missing something? The boy in the yellow shoes went into the square. I can call him back.”':landing.text,
        get choices(){
            const c=landing.choices.slice();
            if(get('card_lost')){
                c[0]=here('Have him return it and cross back.',()=>{recover('returned');c1dFerry('w');});
                c.unshift(here('Follow him to the fountain.',()=>Toast.show('Yellow shoes • the fountain in the square')));
            }else if(get('hotel')&&!get('press')&&!get('terminal')&&!sflag('codex')&&hasItem('Press card')){
                c.splice(1,0,here('Follow the crowd into the square.',()=>{
                    set('card_lost');dropItem('Press card');
                    lead('press','Find the yellow shoes at the fountain in Port Fouad. The deckhand can also get your card back.');
                    Dlg.open('System','A shoulder bumps your camera bag. A hand pulls away. A pair of yellow shoes flashes through the crowd towards the fountain.\n\nYour press card is gone.');
                }));
            }
            return c;
        }
    });
    function recover(use){
        if(!get('card_lost'))return;
        if(!hasItem('Press card'))pocket('Press card');
        set('card_lost',false);
        finish('press',use,use==='spared'?'I took my card back and let him go.':'I recovered my card and reported the theft to the ferry crew.');
        skillXP('investigation',20,'Yellow shoes');
    }
    talk('pffountain','Port Fouad',()=>get('card_lost')?
        'Yellow shoes on the fountain rim. The young man is trying to peel the photograph off your press card. When you hold out your hand he gives it back with an embarrassed bow.':
        'A child jumps across the spray. A French film crew has been trying to record the sound of the fountain for twenty minutes.',
        ()=>get('card_lost')?[
            here('Take it and let him go.',()=>recover('spared')),
            here('Take it and call the deckhand.',()=>recover('returned'))
        ]:get('film_job')?[]:[next('Help subtitle the ferry film. (French)','film_job')]);

    talk('balconywoman','Old Woman',()=>get('letters')?
        'Her spectacles lie on the table. She knows the last page by heart.':
        '“Vous lisez le français?” An old woman holds out an envelope almost as thin as the onionskin inside it. “I can still read the date. My grandmother wrote it in 1934. Would you read the rest?”',
        ()=>get('letters')?[]:[here('Read it aloud in French.',()=>{
            lead('letters','Read the family letters on the balcony.');startDialogue('c1d_envelope');
        })]);
    talk('envelope','The letters','“Ma petite, on a fermé la boutique. Tu peux dormir maintenant.”\n\nMy little one, the shop is closed. You may go to sleep now.\n\nThe woman laughs. “I was frightened the shop would close forever if I shut my eyes. She posted me a letter from downstairs every night.”',()=>[
        here('Read the others over tea.',()=>{
            finish('letters',true,'A bundle of letters from the shop downstairs, each one a promise to open again in the morning.');
            skillXP('french',30,'Letters from the balcony');eat(30,'Orange cake');drink(25,'Sweet tea');pass(12);
            Dlg.open('Old Woman','A round jam tin holds every envelope. “When I learnt to read she taught me to write back. I charged her for the stamps.”');
        })
    ]);

    // Five different frames. Save after each, so breaking off never costs a shot.
    const ships=[
        ['the red bow','The first red bow','“The first one used to be white. I’ve got it in last year’s book.”'],
        ['the blue ship','A blue ship with a white bridge','“My brother counted her twice.” He crosses out an entry very slowly.'],
        ['the green hull','A green ship riding high','“My father says she’s on her way back for more.”'],
        ['the low stack','A single row of containers','“Where does she put the rest of them?” He peers through the binoculars.'],
        ['the grey stern','The last grey stern in the convoy','He carefully gives you the duplicates. In the column headed PHOTOGRAPHER he writes your name.']
    ];
    talk('shipboy','Boy with a Notebook',()=>{
        const n=Math.min(4,get('ship_count')||0);
        if(get('ships'))return 'There are five pictures in his book now. “I’ve made a start on tomorrow.”';
        return n?'He turns a page. “Number '+(n+1)+'. Look for '+ships[n][0]+'.”':
            'Five ships in the convoy have gold stars next to them. “The longest ones today. I can get the whole ship in the picture if I stand in Port Fouad. But then I miss the next one.”';
    },()=>{
        if(get('ships'))return [];
        const n=Math.min(4,get('ship_count')||0);
        return [here('Wait for '+ships[n][0]+'. ('+(n+1)+'/5)',()=>{
            lead('ships','Catch five ships with the boy on the south quay. '+n+' of 5 photographed.');
            photo('ship',ships[n][1],()=>{
                set('ship_count',n+1);
                if(n===4){
                    finish('ships',true,'All five ships in the log. The boy gave me his second set of pictures.');
                    pocket('Convoy prints');
                }else lead('ships','Photographed '+(n+1)+' of 5. Look next for '+ships[n+1][0]+'.');
                Dlg.open('Boy with a Notebook',ships[n][2]);
            },n+1);
        })];
    });

    function music(){
        const pattern=[[0,294],[2,349],[3,392],[5,440],[8,523],[9,440],[11,392],[13,330],[14,349],[16,294]];
        const save=Story.s;
        for(const [beat,hz] of pattern)setTimeout(()=>{
            if(Game.state==='play'&&Story.s===save&&area()===AREAS.journalist){
                Sfx.tone(hz,.24,'triangle',.052);
                Sfx.tone(hz*2,.058,'sine',.018);
            }
        },beat*140);
    }
    talk('simsim','Musician',()=>get('simsim')?'He plucks a string. “That one knows the way across the lake.”':
        hasItem('Lyre string')?'The old man knots the wire to his simsimiyya, winds the peg twice and listens. “The fisherman always gives me a little more than I need.”':
        'A string has broken on the old man’s lyre. “Ask the net mender, west of the railway, by the reeds. He keeps a spool of music wire in his tobacco tin.”',()=>{
        if(get('simsim'))return [here('Listen to the tune again.',music)];
        if(!hasItem('Lyre string'))return [here('Find the right wire.',()=>lead('simsim','Ask the fisherman west of the tracks, by Lake Manzala, for music wire.'))];
        return [here('Record the tune with his permission.',()=>{
            dropItem('Lyre string');
            finish('simsim',true,'The net mender’s wire brought the last string back to life. The musician called the tune “The Last Ferry”.');
            music();
            Dlg.open('Musician','“The Last Ferry,” he says into the microphone. A deckhand whistles the ending before he can play it.');
        })];
    });
    talk('lakefisher','Lake Fisherman',()=>get('lead_simsim')?
        'You mime a lyre. He lifts a tin from his pocket, taps the lid in a rhythm and waits for you to tap back.':
        'A net mender plucks the wire between his hands. The note carries a long way across the reeds.',
        ()=>get('lead_simsim')&&!get('simsim')&&!hasItem('Lyre string')?[here('Echo the rhythm on the camera case.',()=>{
            Sfx.tone(294,.18,'triangle',.055);pocket('Lyre string');
            lead('simsim','Take the wire to the musician outside the waterfront café. Record his song.');
        })]:[]);

    // A visitor arriving after sunset can still help mount the keeper's old slide.
    talk('lhcare','Caretaker',()=>get('light')?'There’s a fresh print in the empty rectangle on the plaque.':
        'A brass plaque reads 1869. Beside the date is an empty rectangle. “The picture washed white in the sun. Could you do another? At dusk the windows catch fire all the way down the tower.”',
        ()=>get('light')?[]:[here('Help with the lighthouse plaque.',()=>{
            lead('light','Go inside the lighthouse to the stairs. The caretaker wants a sunset photograph.');
            Dlg.open('Caretaker','“Come up. You’ll see where to stand. I can wait with you till sunset if you’ve time.”');
        })]);
    function shootLight(){
        const late=Story.s.clock>19*60;
        if(!late&&Story.s.clock<18*60)pass(18*60-Story.s.clock);
        photo('lighthouse',late?'Restored lighthouse slide':'Lighthouse at dusk',()=>{
            set('light_slide',late);
            finish('light',true,late?'From the top I matched the skyline to the keeper’s slide, then made a new print from it.':
                'From the top I found the one clear view along the square. Back on the street, we caught the last light in the windows.');
            Dlg.open('Caretaker',late?'A hairline scratch runs across the sky. He won’t let you touch it up. “My daughter did that. She was five.”':
                'At the very top of the tower you can just see the keeper’s hand, waving his handkerchief.');
        });
    }
    talk('lighttop','The lantern room',()=>!get('lead_light')?'A curled transparency rests on a light box by the stairs. The keeper is in the square below.':
        get('light')?'The green domes, the canal, the other bank. A ship turns the whole square dark.':
        Story.s.clock>19*60?'Too late for sunset. From the gallery the keeper picks out a skyline on his old slide. “The negative is fine. It was the print we lost.”':
        'A hundred steps above the city you can see the exact gap between the roofs where the tower will catch the light. The keeper offers to stand in the window when you get back down.',
        ()=>get('lead_light')&&!get('light')?[here(Story.s.clock>19*60?'Climb up and copy his sunset slide.':
            Story.s.clock<18*60?'Climb, then wait until 18:00 for the shot.':'Climb up to scout the shot, then photograph it.',shootLight)]:[]);

    // Commissions pay once per order. The first wedding unlocks the studio work.
    Object.assign(ITEM_INFO,{
        'Lyre string':{key:1,desc:'Music wire from the lake. The simsimiyya player is near the waterfront café.'},
        'Convoy prints':{desc:'Five pictures, with the names of the ships written in careful capitals.'},
        'Canal medal':{desc:'Rare • A bronze commemorative medal for the opening of the canal, 1869. The rim has been worn smooth by a thumb.'},
        'Steamship poster':{desc:'Port Said, the Gateway to the East. A 1930s liner advertisement from the department store.'}
    });
    function commission(subject,what,amount,text){
        photo(subject,what,()=>{
            set('job_'+subject);storyPay(amount,what);pass(10);
            Dlg.open('System',text);
        });
    }
    talk('commission','Magdy Hanna',()=>get('job_wedding')?'The last print hangs by two pegs over the developing tray. “We’re caught up. For once.”':
        '“Another pair on the quay. They spotted the flowers from the ferry and decided to get married again. Thirty years to the day.”',
        ()=>get('job_wedding')?[]:[here('Shoot the anniversary portrait. (260 EGP)',()=>commission('wedding','Thirty years to the day',260,'Magdy gets out his oldest album. Same smiles, same spot, thirty years ago.'))]);
    talk('bollards','Waterfront',()=>get('job_port')?'Your picture of the harbour is already on its way to the printer.':
        'A publisher is putting together a pocket guide for ferry passengers. She wants a picture that shows the port from the old iron bollards.',
        ()=>get('job_port')?[]:[here('Frame the harbour. (140 EGP)',()=>commission('port','Port guide cover',140,'“Perfect. Fold it here and the ship keeps going on the back.”'))]);
    talk('pfwoman','Woman with a Pram',()=>get('job_tourists')?'“My daughter wants another one. She says she blinked.”':
        '“Could you take one of my husband, our daughter and me?” She parks the pram under a tree where her mother can watch it. “No flash, please. The baby’s asleep.”',
        ()=>get('job_tourists')?[]:[here('Take the family picture. (150 EGP)',()=>commission('tourists','Three visitors on the ferry',150,'Their daughter wants to know if she can try your camera next.'))]);

    function translate(kind,amount,good){
        if(!good){
            Dlg.open('Interpreter’s notes','That would change what happened. Check the sentence against the picture and try again.');return;
        }
        set(kind);skillXP('french',30,'Interpreting');storyPay(amount,'French • crew translation');pass(12);
        Dlg.open('System',kind==='translated'?'The director rewinds the film. “Thank you. I’d nearly sent the whole crew home.”':
            'The officer tears up the first version. “Three missing launches would have taken me until Friday to explain.”');
    }
    talk('translate','Ship’s officer',()=>get('crew_job')?'He shows you the dispatch book. Three shuttles completed and signed off.':
        '“Trois rotations, une seule vedette.” He points through the window at the same little launch coming in for the third time. “Can you put that in English for dispatch?”',
        ()=>get('crew_job')||skillLevel('french')<2?[]:[
            here('Three launches, one trip. (200 EGP)',()=>translate('crew_job',200,false)),
            here('Three trips, one launch. (200 EGP)',()=>translate('crew_job',200,true))
        ]);
    talk('film_job','Film crew','A deckhand waves at the boat in the picture. “Le dernier bac de la prise.” The director has written THE LAST FERRY OF THE DAY. Another one is pulling in behind it.',()=>get('film_job')||skillLevel('french')<2?[]:[
        here('Last ferry in this take. (225 EGP)',()=>{translate('translated',225,true);set('film_job');}),
        here('Last ferry of the day. (225 EGP)',()=>translate('translated',225,false))
    ]);

    // Keep the existing rod, bite and reeling physics. Map catches on landing
    // rather than changing the Red Sea table used by the Fixer's island.
    const fishes={
        'Parrotfish':['Grey mullet',20],'Spangled emperor':['Sea bream',30],
        'Red snapper':['Bluefish',45],'Bluefin trevally':['Sea bass',55],'Coral grouper':['Meagre',70]
    };
    for(const [name,price] of Object.values(fishes))ITEM_INFO[name]={desc:'Off the Port Said breakwater. The market seller pays '+price+' EGP.'};
    function catchValue(){return Object.values(fishes).reduce((sum,[name,n])=>sum+n*(Game.bag[name]||0),0);}
    MINIS.portFish={
        ...MINIS.fish,title:'ON THE BREAKWATER',
        howto:['Cast near the rocks or out into the channel. Small fish stay close to shore.',...MINIS.fish.howto.slice(2)],
        update(S,...args){
            MINIS.fish.update.call(this,S,...args);
            if(S.result?.junk)S.line='A rubber sandal. You add it to the pair drying on the rail.';
            if(S.result?.fish&&fishes[S.result.fish]){
                const [name,price]=fishes[S.result.fish];
                S.result.fish=name;S.big=name.toUpperCase();
                S.line='A '+name.toLowerCase()+'! The seller at the fish market pays '+price+' EGP.';
            }
        },
        draw(S,g,a,w,h){
            MINIS.fish.draw(S,g,a,w,h);
            if(S.ph==='cast'){
                const bw=Math.min(w-30,440),x=((w-bw)>>1)+150,y=Math.min(h-70,240)-4;
                a.r(x,y,106,13,'#2a7ab8');Txt.draw(g,'NEAR: ROCKS',x,y,{col:'#c8d0f0'});
            }
        }
    };
    function fish(){
        playMinigame('portFish',{},r=>{
            if(r.left)return;
            pass(10);
            if(r.fish){pocket(r.fish);set('catches',(get('catches')||0)+1);}
        });
    }

    // The little teaching case and Kern’s drawer use the existing pin physics.
    // Q parks the clock and holds the next pin on the line for a single tap.
    MINIS.portLock={
        ...MINIS.lockpick,title:'THE CLASP',keys:'',
        howto:['Set each pin on the gold line before the clock runs out.',
            ['ARROWS','Move between pins. The pin with a mint dot is ready.'],
            ['SPACE','Hold to lift it. Release as the gap touches the gold line.'],
            ['Q','Pause the clock and line up one pin at a time. Tap SPACE to set it.']],
        update(s,dt,I,K,pressed,released){
            if(I.tool){s.guide=!s.guide;Sfx.move();}
            if(s.guide){
                s.sel=this.binding(s);
                const q=s.pins[s.sel];
                q.p=46-q.key;
                if(!I.ok)return;
                MINIS.lockpick.update.call(this,s,0,{}, {},false,true);
            }else MINIS.lockpick.update.call(this,s,dt,I,K,pressed,released);
            if(s.result?.opened)s.line=s.pins.length===2?'The catch springs free. Magdy tries the lens and beams.':'The dial turns. A stiff leather cover slides into view.';
        },
        draw(s,g,a,w,h){
            const center=w>>1,mid=h>>1,tan='#ffce85',mint='#87e9d3',ink='#132039',ready=this.binding(s);
            const label=(msg,x,y,col,width)=>GizaArrival.label(g,msg,x,y,col,'center',width);
            const lesson=s.pins.length===2,caseColor=lesson?'#774334':'#344a68';
            a.r(0,0,w,h,ink);
            label(s.guide?'Q   Assist on':'Q   Assist',w-49,7,s.guide?mint:tan,88);
            const width=Math.min(242,w-28),left=center-(width>>1);
            a.r(left,mid-56,width,112,'#091527').r(left+2,mid-54,width-4,108,caseColor);
            for(const x of [left+9,left+width-10])for(const y of [mid-45,mid+45]){
                a.ell(x,y,4,4,'#2b2a37').ell(x,y-1,3,3,tan).hl(x-2,y-1,5,'#6b4e40');
            }
            a.r(center-67,mid-50,134,100,'#af7645').r(center-64,mid-47,128,94,'#121b2d');
            for(let i=0;i<s.pins.length;i++){
                const q=s.pins[i],x=center+(i-(s.pins.length-1)/2)*36;
                const y=mid+46-Math.round(q.key+q.p);
                a.r(x-11,mid-43,22,86,'#07111f');
                for(let j=mid-38;j<y-22;j+=4)a.hl(x-5,j,11,'#8098b0');
                a.r(x-7,y-21,14,20,'#a1b2c2').vl(x-6,y-21,20,'#ecf4f3')
                    .r(x-7,y+2,14,mid+41-y,q.set?mint:'#bd7748').vl(x-5,y+2,mid+40-y,tan);
                if(q.set||i===ready)a.ell(x,mid-37,3,3,mint);
                if(i===s.sel)a.poly([[x-6,mid+47],[x,mid+40],[x+6,mid+47]],'#fff7de');
            }
            a.hl(center-67,mid,134,tan);
            a.r(left,mid-61,width,4,'#061120').r(left,mid-61,Math.round(width*Math.max(0,s.time/s.t0)),4,s.time<8?'#ff8070':mint);
            label(lesson?'Magdy’s camera case':'Kern’s office safe',center,mid-78,tan,width);
            if(!s.result){
                label(s.guide?'Press SPACE to set the marked pin.':s.msgT>0?s.msg:'Release when the gap meets the gold line.',center,mid+60,mint,w-14);
                label('← → Pin    SPACE Lift    ESC Leave',center,h-16,'#cedbed',w-10);
            }
        }
    };

    const secrets={medal:'The canal medal',ledger:'The old shipping ledger',poster:'The steamship poster'};
    function count(){return Object.keys(secrets).filter(k=>get('sec_'+k)).length;}
    function secret(id,note,item){
        if(get('sec_'+id))return;
        set('sec_'+id);if(item)pocket(item);
        storyNote(secrets[id],note);
        storyNotice('Secrets of Port Said   '+count()+' / 3');
        Dlg.open('System',note);
    }
    talk('medal','Customs House',()=>get('sec_medal')?'The shallow drawer slides all the way in now.':
        'The bottom drawer of the customs desk stops a finger short. When you push it something rolls behind the backboard.',
        ()=>get('sec_medal')?[]:[here('Lift the drawer clear.',()=>secret('medal','A canal-opening medal dated 1869. Someone wrapped it in a child’s drawing of a ship.','Canal medal'))]);
    talk('poster','The water tank',()=>get('sec_poster')?'The cardboard tube is empty.':
        'A cardboard tube has rolled behind the water tank. A corner of brilliant blue paper shows at one end.',
        ()=>get('sec_poster')?[]:[here('Unroll the blue sheet.',()=>secret('poster','PORT SAID, THE GATEWAY TO THE EAST. In the 1930s a passenger liner filled the sky above this very store.','Steamship poster'))]);
    talk('clasp','Magdy Hanna','“A spring broke on the old case. The lens is worth more than my car. Will you get it out?” He offers you the bent clasp to practise on.',()=>skillLevel('lockpicking')<1?[
        here('Try the broken clasp.',()=>playMinigame('portLock',{pins:2,time:60,outBig:'STILL SHUT',outLine:'Magdy pours another cup. The old case can wait.'},r=>{
            if(!r.opened)return;
            skillXP('lockpicking',Math.max(0,SKILL_XP[1]-(skillsState().lockpicking||0)),'Camera case');pass(10);
            Dlg.open('Magdy Hanna','“Keep the case. I’ll keep the lens.” There is a photograph inside of Magdy aged six with his first camera.');
        }))
    ]:[]);
    function photographLedger(){
        photo('ledger','Foundation stamp • '+reference,()=>{
            const entry='PS/94/17. Cultural goods, 1994. The entry carries the Vasse Foundation stamp.'+
                (get('pilot')?' The number matches the pilot’s account.':'');
            storyFile('ps_ledger','The 1994 ledger',entry);
            secret('ledger',entry+' You photograph the page and put the book back.');
        });
    }
    talk('ledger','The office safe',()=>get('sec_ledger')?'The book is back where you found it.':
        get('safe_open')?'The clasp is still loose. The ledger opens to a page from 1994.':
        skillLevel('lockpicking')<1?'The little lock above the dial looks like the clasp on an old camera case. Magdy has one at the studio. You need a little practice.':
        'The steel box has a worn brass lock. A ledger spine shows through the slot for deposit envelopes.',()=>{
        if(get('sec_ledger')||skillLevel('lockpicking')<1)return [];
        if(get('safe_open'))return [here('Photograph the shipping ledger.',photographLedger)];
        return [here('Try the lock. (Lockpicking 1)',()=>playMinigame('portLock',{pins:3,time:45,outBig:'WAIT',outLine:'A door swings open outside. Step away and try again later.'},r=>{
            if(!r.opened)return;
            pass(5);set('safe_open');photographLedger();
        }))];
    });

    function summary(){
        const found=Object.keys(titles).filter(k=>get(k));
        const lines=['Port Said stories   '+found.length+' / 9     •     Secrets   '+count()+' / 3'];
        for(const k of found)lines.push(titles[k]);
        return lines;
    }
    return {studio,summary};
})();
