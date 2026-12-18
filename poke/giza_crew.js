// Optional Giza invitations. A private copy and a signed original do
// different work. No placeholder, locked icon or quest count reveals a miss.
const GizaCrew = (() => {
    const desks = {
        lamp: {room:'INT_LANTERN', label:'lamp tent', script:'c1a_safiya'},
        freight: {room:'INT_FREIGHT', label:'night freight office', script:'c1a_tarek'},
    };
    function prepare(m) {
        const names=['c1a_runner','c1a_payday','c1a_ladder'];
        m.people.filter(e=>e.label==='Workman').forEach((e,i)=>{if(names[i]) e.script=names[i];});
    }
    // The escort walks you back to a known walkable point on leaving.
    // Saving inside a side room returns to that same point on loading.
    function visit(which) {
        const d=desks[which];
        if (!d || which!==sflag('night_invite') || !Game.map.outdoor || Game.fade || sflag('ch1_complete')) return;
        const p=Game.player, back=[p.x,p.y];
        Sfx.door();
        Game.fadeTo(()=>{
            const room = Game.maps[d.room] || (Game.maps[d.room]=buildRoom(d.room,window.POKE_MAP,back));
            room.back=back;
            p.x=room.spawn[0]; p.y=room.spawn[1]; p.dir=DIR.up;
            Game.enter(room);
            if(!sflag('in_'+d.room)) {
                sflag('in_'+d.room,true);
                Dlg.open('System',which==='lamp'?
                    'Behind the canvas drying on a line, a second tent. A woman dispatches the night buses with a pencil and a kitchen timer. Someone has set a place for you.' :
                    'You slip between two parked lorries. Behind them is a working freight office. A man in spectacles feeds blue paper into a machine that should have been retired thirty years ago.');
            }
        });
    }
    scene('c1a_runner',{
        speaker:'Younes',
        text:()=> {
            if (sflag('ch1_complete')) return 'Younes folds a cloth over the bread. "Leave one for the next shift."';
            if (sflag('night_invite')==='lamp') return '"The tea’s going cold. Come on, I’ll show you the way."';
            if (sflag('night_invite')==='freight') return '"He’ll let you in while the printer’s running. Mind the step."';
            if (sflag('night_invite')==='closed') return 'He listens to a radio crackle, waits a moment and switches it off. "They changed frequencies again."';
            if (sflag('camp_record') || sflag('saber_cover')) return 'Younes is trying to match the dispatch list to the men by the fire. He keeps getting to forty-one.\n\n"Doctor, can you check something for me? The last bus carried one more passenger than we had on shift."';
            return '"Younes. I run the messages." He tips his tray to show you a stack of folded slips under the glasses.\n\n"We get more people going out than coming in. If you go by the office, see who’s on the pay sheet, will you?"';
        },
        get choices() {
            const k=sflag('night_invite'), c=[];
            if(!sflag('ch1_complete')) {
                if (desks[k]) c.push({text:'Follow Younes to the '+desks[k].label+'.',onSelect:()=>visit(k)});
                else if (!k && (sflag('camp_record') || sflag('saber_cover'))) {
                    const privateList = sflag('camp_record') ? sflag('camp_record')==='numbers' : sflag('saber_cover')==='private';
                    c.push({text:privateList?'Compare badge numbers under the tray.':'Check the signatures with him.',nextScene:privateList?'c1a_runner_tea':'c1a_runner_freight'});
                    c.push({text:'Ask dispatch over the camp radio.',nextScene:'c1a_runner_air'});
                }
            }
            c.push({text:'Let him get on with his rounds.'});
            return c;
        },
    });
    function invite(kind,note) {
        if (sflag('night_invite')) return;
        sflag('night_invite',kind); storyNote('The extra passenger',note);
    }
    scene('c1a_runner_tea',{
        speaker:'Younes',
        text:'"Two seventeens. One in blue, one in pencil." He turns the sheet sideways. The pencil mark is a seat number.\n\nHe talks quietly into the radio. A woman answers. "Bring the doctor. We’ve got enough for one more."',
        choices:[{text:'Ask him to wait by the fire.',onSelect:()=>invite('lamp','Younes at the workers’ fire offered to take me to supper at the lamp tent.')}],
    });
    scene('c1a_runner_freight',{
        speaker:'Younes',
        text:'The last signature goes the wrong way. "See? She held the paper against the window while he signed it from the other side."\n\nYounes takes a slip from his tray. "The man who did that works nights. He wants to see you."',
        choices:[{text:'Take the folded slip.',onSelect:()=>invite('freight','Younes at the fire knows a clerk in the night freight office. He can take me there.')}],
    });
    scene('c1a_runner_air',{
        speaker:'Younes',
        text:'"Forty-one?" A pause long enough for three other people to come on the line. "Forty passengers. One driver. Are you counting yourself again, Younes?"\n\nSomebody laughs. Under his breath he says, "I wasn’t driving that night."',
        choices:[{text:'Hand him back the radio.',onSelect:()=>{invite('closed','Dispatch claims the extra fare was the driver. Younes says he was off duty.');skillXP('investigation',10);}}],
    });
    scene('c1a_payday',{
        speaker:'Hassan',
        text:()=> c1aHelped() ? (sflag('payroll')==='paid'?
            '"My wife said to say thank you." He holds up two envelopes. "Rent. School. She’s given me the one with the easier walk."':
            '"Peter came down with the money himself." Hassan rubs the folded edge of an envelope. "First time I’ve seen his shoes this dusty."') :
            sflag('payroll')==='delayed' ? 'Hassan folds an empty pay envelope into a little boat. "My daughter has eleven of these now."':
            '"Eleven days." Hassan holds an empty pay envelope up to the fire. "If you find the money, put it in here before my daughter makes another boat out of it."',
        get choices() {
            const c=[];
            if (!sflag('boat_fold') && !c1aHelped()) c.push({text:'Sit beside him. Ask him to show you the fold.',onSelect:()=>{
                sflag('boat_fold',true); rel('workmen',4,true);
                storyNote('A boat made of paper','Hassan’s daughter folds the corners back first. It leaves a pocket underneath to keep a message dry.');
            }});
            if (sflag('boat_fold') && c1aHelped() && !sflag('boat_note')) c.push({text:'Ask him about the paper boats.',nextScene:'c1a_paper_boat'});
            c.push({text:'Wish him a quiet shift.'});return c;
        },
    });
    scene('c1a_paper_boat',{
        speaker:'Hassan',
        text:'He leaves the last one on your palm. Tucked underneath is a torn corner of a carbon slip. A request to send an empty crate from Giza to Cairo. Freight paid both ways.\n\n"Why would you pay to bring an empty box back?"',
        choices:[{text:'Keep the little boat.',onSelect:()=>{
            sflag('boat_note',true); pocket('Paper boat',1,true);
            storyNote('A boat made of paper','A return freight slip hidden in a paper boat. Somebody paid to bring the crate back. Hassan can prove it.');
        }}],
    });
    scene('c1a_ladder',{
        speaker:'Adel',
        text:()=>sflag('porter_spoke')? 'Adel checks each knot on a coil of rope. He takes his time over the third one.' :
            sflag('boots_explained') ? 'A man pulls a white fleck from the seam of his cuff. "Peter told you about the ladder, didn’t he?"' :
            'Adel catches you looking at his hands. "Rope burns. If anyone asks, I got them playing the violin."',
        get choices(){
            const c=[];
            if (sflag('boots_explained') && !sflag('porter_spoke'))
                c.push({text:'Sit down. Let him tell you.',nextScene:'c1a_ladder_story'});
            c.push({text:'Give him some room.'});return c;
        },
    });
    scene('c1a_ladder_story',{
        speaker:'Adel',
        text:'"She knocked three times. Our signal for pull. But then she shouted to stop. The basket was so light I thought I’d dropped it."\n\nHe rubs his thumb across a blister. "A green scarf in the bottom. She came up the ladder herself. Took the scarf out, folded it tight and sent me home with the empty basket."',
        choices:[
            {text:'"I can leave your name out of it."',onSelect:()=>{
                sflag('porter_spoke','private');rel('workmen',7,true);
                storyNote('Three knocks','The porter saw Miriam take the bundle out of the basket. I agreed to leave his name out of my notes.');
            }},
            {text:'"Would you sign that?"',onSelect:()=>{
                sflag('porter_spoke','refused');storyNote('Three knocks','The porter declined to sign. He remembers the scarf and three knocks from the shaft.');
            }},
        ],
    });
    scene('c1a_safiya',{
        speaker:'Safiya',
        text:()=> sflag('salon_visit') ? 'Safiya winds the timer back. "My cousin Marwa keeps the keyhole oiled. Turn twice. The second turn is stiff."' :
            '"Safiya. I put people on buses." She sets her kitchen timer for six minutes.\n\n"Doctor Miriam paid for seat seventeen four nights ago. I saw her leave in a car. She waved at me, so I kept the seat free. At the last stop my cousin Marwa got on, took a parcel off the seat and left again."\n\nThe timer rings. Safiya hands you a brass key. "Marwa’s storeroom. Back stairs beside El-Fishawy. Ask her what was in the parcel."',
        get choices(){
            if (sflag('salon_visit')) return [{text:'Let her catch the next bus.'}];
            const take=who=>{
                if(sflag('salon_visit'))return;
                sflag('salon_visit',true);sflag('seat_copy',who);pocket('Marwa’s brass key',1,true);
                storyNote('Seat seventeen','A parcel travelled in Miriam’s place. Marwa’s storeroom is up the back stairs by Café El-Fishawy. '+(who==='hana'?'Hana has the number too.':'Safiya kept the passenger list.'));
                if(who==='hana'){rel('hana',5,true);storyMessage('Hana','Seventeen. That was the tray I asked Miriam to send to Cairo. It came back empty.');}
                else rel('workmen',6,true);
            };
            return [{text:'Take the key. Give Hana the seat number.',onSelect:()=>take('hana')},
                    {text:'Take the key. Let Safiya keep the list private.',onSelect:()=>take('private')}];
        },
    });
    scene('c1a_tarek',{
        speaker:'Tarek',
        text:()=>sflag('manifest_visit')?'Tarek taps his ear. "Hear that? If the machine stops, I have to start the whole run again."':
            '"Nabil sent me down here to check a fuel invoice." Tarek tears off a sheet of blue paper. "I’ve been here three nights."\n\nA refrigerated van. No ice. No food. The weight of its cargo matches a crate of archive paper. The delivery address is a hotel laundry in Cairo.\n\n"Ride the service lift and punch in the routing code. That’ll get you past reception. Don’t let them see my signature."',
        get choices(){
            if(sflag('manifest_visit'))return [{text:'Leave him to his print run.'}];
            const take=method=>{
                if (sflag('manifest_visit'))return;
                sflag('manifest_visit',true);sflag('freight_copy',method);pocket('Hotel routing code',1,true);
                storyNote('Cold freight','The hotel service lift accepts this freight number. The van was billed for refrigeration and delivered paper. I kept '+(method==='amount'?'the amount charged.':'the delivery times.'));
                if(method==='amount') skillXP('investigation',20);
                else {sflag('van_warning',true); storyMessage('Tarek','The courier uses a Mercedes. The people checking tents have their own vehicle.');}
            };
            return [{text:'Copy the amount. Leave his signature out.',onSelect:()=>take('amount')},
                {text:'Memorise the times and routing code.',onSelect:()=>take('times')}];
        },
    });
    ITEM_INFO['Marwa’s brass key']={key:1,desc:'A storeroom by Café El-Fishawy. Turn twice.'};
    ITEM_INFO['Hotel routing code']={key:1,desc:'A delivery number for the service lift at a Cairo hotel.'};
    ITEM_INFO['Paper boat']={desc:'A return freight slip is hidden under a paper hull. Hassan folded it for you.'};
    return {prepare};
})();
