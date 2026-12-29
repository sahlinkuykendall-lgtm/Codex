// Public pavement stories. A leading + means a neighbour is expecting us.
// They survive the café threshold. Nothing here grants a private invitation.
const CairoWest=(()=>{
    const pairs={
        gallery:['hotel','The boy with two hoops','Leila, the framer','Atef, the porter'],
        samira:['garage','Winner stays on','Amal’s tawla board','Hany, the mechanic'],
        dock:['hospital','The last crossing','Eid, the boatman','Basma’s trolley'],
        museum:['lab','Hands in the garden','Salah’s camera','Inas, conservator']
    };
    const start=Object.create(null);
    const exits={ghost:'quiet',signal:'quiet',file:'legal',custody:'legal',advance:'deal',receipt:'deal',roster:'convoy',blind:'convoy'};
    for(const [a,[b]] of Object.entries(pairs)){start[a]=a;start[b]=a;}
    const active=(c,id)=>!!start[id]&&(id===start[id]||!!c.f['street_'+start[id]]);
    const label=(c,id)=>active(c,id)?pairs[start[id]][start[id]===id?2:3]:'';
    const postcard='The running boy',counter='Red tawla counter',knot='Boatman’s knot',violet='Violet contact print';
    ITEM_INFO[postcard]={key:1,desc:'A strip of riverbank in 1926. A boy rolls his hoop out of one photograph and straight into the next. In the margin, two pairs of initials.'};
    ITEM_INFO[counter]={key:1,desc:'Amal’s challenge piece. On the underside, a Fahmy garage stamp. The red paint has worn off around the thumbprint.'};
    ITEM_INFO[knot]={key:1,desc:'A loop of red thread with a tiny brass ring. Eid ties a knot for each stop on his run. The last one slides.'};
    ITEM_INFO[violet]={key:1,desc:'A row of hands above a garden wall. One thumb has a nick the width of a sewing needle.'};

    function use(c,id){
        if(!active(c,id))return false;
        const a=start[id],first=id===a,title=pairs[a][1],f=c.f,h=c.old;
        const key='street_'+a,state=f[key],pending=state&&state[0]==='+';
        const giza=c.bg==='archaeologist';
        const last=giza&&exits[h.c1_last]===h.c1_exit?h.c1_last:null;
        const saw=p=>c.visited[p+'#'];
        const say=(...args)=>c.say(...args);
        const ask=(who,line,choices)=>say(who,line,[...choices,['Another time.',()=>{}]]);
        function record(outcome,note,who,line){
            if(f[key]!==state)return;
            f[key]=outcome;
            c.note(title,note);
            say(who,line);
        }

        // A borrowed panorama. Salma's two fares and the child on the
        // plate can only be connected by someone who read her letter.
        if(a==='gallery'){
            const plate=giza&&['crew','museum'].includes(h.route_plate);
            const copy=last==='receipt'||last==='advance'&&f.ch2_voucher==='photo';
            const proof=plate||copy||saw('gallery')||f.street_museum==='show';
            if(!state){
                const take=negative=>record(negative?'+negative':'+print',
                    'Find Atef beside the luggage outside the Nile Hotel in Zamalek. '+(negative?'Match the edges of the two negatives.':'Ask why the boy appears twice in his family’s panorama.'),
                    'Leila',negative?'Leila slides the two glass plates into padded sleeves. “Hold them by the edges. They’ve already survived one fall.”':
                    'She unclips a paper proof. “Atef’s grandmother painted the water blue. Every shade from memory.”');
                const choices=[['Take a paper proof to Atef.',()=>take(false)]];
                if(proof)choices.push([plate?'“S.F. Could that be Salma Fahmy?”':copy?'Look for a second signature.':saw('gallery')?'Check the marks behind the print.':'Ask to see the original plates.',()=>{
                    const line=plate?(h.route_plate==='crew'?'You remember forty voices laughing over Salma’s letter.':'The initials match the museum caption you helped correct.')+' A photographer and a little brother who walked into her shot at Giza.':
                        copy?'This time you check both signatures before you take a copy. Leila shows you a strip of handwriting on each plate.':
                        'One plate has a thumbprint in the corner. The other has half a bridge.';
                    ask('Leila',line+' “Atef said I could send him the glass if anyone spotted that.”',[['Carry both plates to Atef.',()=>take(true)]]);
                }]);
                ask('Leila','A boy rolling a hoop appears at both ends of a framed Nile view. 1926. Initials in the corner, S.F.\n\n“Atef says his family only had one copy. Ask him if he’ll lend it for my window. He’s on luggage duty outside the Nile Hotel.”',choices);
            }else if(!pending){
                const loan=state==='window';
                say(first?'Leila':'Atef',first?
                    (loan?'There’s a little queue at the glass. A girl has found the boy twice. Now she’s looking for his dog.':'Two clips hold a card in the empty space. “Back with the family.”'):
                    (loan?'“My aunt went to see it. She made Leila lower the frame so she could reach the boat her mother painted.”':'Atef shows you the family group chat. Twelve copies of the same photograph, each with a different boat circled.'));
            }else if(first)say('Leila','“Look for Atef with the luggage outside the Nile Hotel. He’s the one with a pencil behind each ear.”');
            else{
                const glass=state==='+negative';
                const resolve=loan=>{
                    const both=glass?'Salma Fahmy, camera. Warda Ali, colour.':'Warda Ali, colour. Photographer signed S.F.';
                    if(glass)c.bag[postcard]=1;
                    record(loan?'window':'family',(loan?'Atef lent the panorama to Leila’s window. ':'The picture went home to Warda’s family. ')+both,
                        'Atef',(loan?'He phones Leila. “A month. Put both credits on the glass, big enough to read from the pavement.”':'He sends his cousin to collect the frame. “My aunt’s been saving a nail for this since we moved.”')+
                        (glass?'\n\nHe slips both plates into his case and gives you a postcard of the running boy. “One for the walk.”':''));
                };
                const clue=last==='receipt'?'You remember the driver photographing his signature. This time you look for both signatures. ':
                    last==='advance'?'Two appearances, one payment. You remember the second voucher. ':'';
                const offer=()=>ask('Atef',clue+'“Grandma Warda was paid by the boat. Look how many sails she painted in. My aunt wants it home. She’ll lend it to Leila first if we ask.”',[
                    ['Arrange a month in Leila’s window.',()=>resolve(true)],
                    ['Send it home to his aunt.',()=>resolve(false)]
                ]);
                if(!glass)say('Atef','He lays a ruler down the middle of the print. “Two views joined together. He must have been quick.”',offer);
                else {
                    ask('Atef','The boy at opposite ends. Half a bridge on each plate. Someone has taped the maker’s slip to the edge of the glass.',[
                        ['Match the two halves of the bridge.',()=>say('The panorama','The boats line up. Across the join, in pencil, “Salma Fahmy. My brother beat me to the second view.” Below it, “Blue by Warda Ali.”',offer)],
                        ['Line up the boy’s two faces.',()=>say('Atef','“You’ve got him standing in the river.” He turns one sleeve. “Try the bridge.”')]
                    ]);
                    c.dialog.study='plates';
                }
            }
        }

        // Amal plays a single bearing-off problem. The first attempt
        // counts, but Hany wants a seat whatever the result.
        if(a==='samira'){
            if(!state){
                const play=win=>{
                    if(win)c.bag[counter]=1;
                    record(win?'+win':'+lesson','Ask Hany by the wheel outside Fahmy garage in Shubra how to include the late shift in Amal’s games.'+
                        (win?' I won her red counter.':''),'Amal',
                        (win?'Two pips to the four, then four and off. Amal hands you a scarlet counter. “You get the next table.”':
                            '“Four lands on my pair. Two first, then four and you’d have won.” She sets the pieces back up.')+
                        '\n\n“Hany keeps missing his turn. Ask him what we should do about it. He’s outside Fahmy garage.”');
                };
                ask('Amal','“Last piece. Six steps from home. You rolled four and two.” Two black pieces block the point two steps from home. You can’t land there.\n\n'+
                    (saw('samira')?'One of the pair is the coat button from inside. ':'')+'“Which die first?”',[
                    ['Move four, then two.',()=>play(false)],['Move two, then four.',()=>play(true)]
                ]);
                c.dialog.study='tawla';
            }else if(!pending){
                const open=state==='open';
                say(first?'Amal':'Hany',first?(open?'The spare seat has a name chalked on it. Someone’s rubbed out HANY and written WHOEVER GETS OFF LAST.':
                    f.street_minibus?'Amal unfolds a long score sheet. “The mechanics took the first game. Your drivers took the next four.”':'Amal looks up from her tea. “If they ask for the button back, tell them I’ve sewn it on.”'):
                    (open?'Hany turns his watch up the right way. “A quarter to go. I think I’ll make it.”':'Two red counters tick against the rim of the travel board. A driver calls a move from under a car.'));
            }else if(first)say('Amal','“Hany’s outside Fahmy garage. He’s been saying ‘one more tyre’ for six years.”');
            else{
                const win=state==='+win';
                const shift=last==='roster'?'You think of Gamal’s cancelled shift. ':last==='blind'?'You remember the driver’s dispatch slip. ':
                    h.payroll==='delayed'?'Eleven days without pay at camp. It’s hard to tell a man to leave work early. ':'';
                const road=()=>record('road','Hany’s travel board goes from bench to bench at Fahmy garage. Amal sends a player over for the last game.',
                    'Hany',(win?'He matches your counter to a hole in an old parts tray. ':'He empties a tray of washers onto the bench. ')+
                    'A strip of red paint, two hinges. By the time Amal arrives he’s already lost twice.');
                const open=()=>record('open','The pavement table at Samira’s now saves a place for the last shift. '+(win?'My red counter stands for the seat.':'Hany’s apprentice takes the wheel at closing.'),
                    'Hany',win?'Amal hears your offer over the phone. “Tell him he can have your seat. You’ll have to win it back.”':'His apprentice snatches up the chalk. “I can mark a puncture. Go before she starts without you.”');
                const options=[[win?'Give Hany your place at the café.':'Arrange cover for the last tyre.',open],['Build a travel board for the garage.',road]];
                if(last==='roster'||last==='blind')options.push(['Invite the minibus crew to play.',()=>{
                    f.street_minibus=true;
                    record('road','Hany built a board from a parts tray. The minibus crew accepted his challenge. Ask Amal at Samira’s for the score.',
                        'Hany','You send the invitation to the minibus group. '+(last==='roster'?'Gamal sends the time of their next break.':'The driver replies with a picture of two dice. Nobody asks for a list.')+
                        ' Hany tips the washers out of a parts tray. “Hold that end. How many triangles?”');
                }]);
                ask('Hany',shift+'“By the time I wash my hands the last game’s over. I tried playing here once. Lost a piece down the drain.”'+
                    (saw('garage')?' He points at the tyre with a zip tooth in it. “That bit came back.”':''),options);
            }
        }

        // The hospital run is a service for visitors and staff. It never
        // replaces or identifies the launch in the missing-person case.
        if(a==='dock'){
            const wire=giza&&['hana','farouk'].includes(h.route_light);
            if(!state){
                const take=sail=>record(sail?'+sail':'+wrap',
                    'Bring the '+(sail?'yellow sailcloth':'wrapped bell')+' to Basma beside the blanket trolley outside Riverside hospital on the Nile Corniche.',
                    'Eid',sail?'Eid cuts a triangle from a torn sail. “Hold that up. See? Even my uncle can see it, and he thinks the bridge is a boat.”':
                    'He rolls a handbell in a square of wool. “So you don’t call my whole family to dinner on the way.”');
                const water=c.bg==='fixer'&&h.ch1c_zaki_saved!==undefined?(h.ch1c_zaki_saved?'You remember stopping for Zaki. ':'You remember leaving Zaki to tie his own bandage. '):
                    saw('dock')?'The red thread on the rope is nearly underwater. ':'';
                ask('Eid',water+'“I can wait for one more boatload at the hospital. Half the time I’m waiting for somebody’s washing. A white sheet is a terrible signal.”\n\nHe shows you two alternatives for Basma at the blanket trolley.',[
                    ['Take the yellow sailcloth.',()=>take(true)],
                    ['Take the bell wrapped in wool.',()=>take(false)]
                ]);
            }else if(!pending){
                const flag=state==='flag';
                say(first?'Eid':'Basma',first?(flag?'Eid shows you a picture. Two little life jackets, one with a hood shaped like a shark. “I’m fitting a smaller rail, too.”':'A new rack on the boat holds six mops. Eid is making room for a bucket.') :
                    (flag?'“I’m on my third flag. The children keep taking them home to play boats.”':'“They’re singing on the way home. One of them sings so badly they’ll hear us all the way to the station.”'));
            }else if(first)say('Eid','“Basma’s on the pavement at Riverside hospital. Look for a trolley stacked higher than she is.”');
            else{
                const sail=state==='+sail';
                const finish=flag=>{
                    const knotGift=flag===sail&&(flag?saw('dock')||last==='ghost':wire||last==='signal');
                    if(knotGift)c.bag[knot]=1;
                    record(flag?'flag':'bell',flag?'A yellow flag means the last family is on its way. Children cross free with a visitor.':'Three rings hold the last crossing for the cleaners coming off shift.',
                        'Basma',(flag?(sail?'Basma hems the triangle. ':'Basma swaps the bell for Eid’s triangle. ')+
                            '“See those two little jackets? Eid won’t charge children riding with a visitor.”':
                            (sail?'Eid takes the cloth back and sends his handbell. ':'She unwraps the brass bell. ')+
                            'Three rings. “Tell the women on the late shift they can walk to the boat now. I’ll wait.”')+
                        (knotGift?'\n\nEid sends you a piece of red line tied into a tiny map of the stops.':''));
                };
                const signal=wire?'One for tea, two for a visitor, three for help. You remember Giza’s bell wire. ':
                    last==='signal'?'A few words on a radio brought an answer in Giza. ':last==='ghost'?'On the quarry road, nobody knew to wait for you. ':'';
                ask('Basma',signal+'“One extra crossing. Families leave while there’s light. The cleaners come down in the dark.”\n\nShe phones Eid. “Can we swap if we need to?” You hear him laugh.',[
                    ['Raise the flag for the families.',()=>finish(true)],
                    ['Ring three times for the cleaners.',()=>finish(false)]
                ]);
            }
        }

        // Any prior keepsake changes the portrait without costing the
        // player an item. No camp photograph or private name circulates.
        if(a==='museum'){
            if(!state){
                const object=c.bag[counter]?'a red tawla counter':c.bag[knot]?'a knot of red thread':c.bag[postcard]?'the running boy’s postcard':
                    h.route_water==='share'?'a little cup, like the one at the Giza tap':h.route_lamp==='carry'?'the outline of a chair from your charcoal sketch':
                    last==='file'?'a rubber stamp, face down':last==='custody'?'a strip of paper folded to fit a shoe':
                    h.route_lamp==='leave'||saw('museum')||h.photos_seen?'a leaf from the garden':null;
                const shoot=trace=>{
                    f.street_sitter=trace?object:'a roll of repair tape';
                    record(trace?'+shadow':'+photo','Find Inas with the tray outside the Conservation lab in Downtown. Ask her about the hand holding '+f.street_sitter+'.',
                        'Salah',(trace?'You arrange '+object+' on the glass. ':'Somebody in a white coat passes a roll of tape over the wall. ')+
                        'A thumb with a fine nick in it steadies the edge. Click. “Inas will want to see that. She’s outside the lab, guarding a tray from the pigeons.”');
                };
                const choices=[['Photograph the repair crew’s hands.',()=>shoot(false)]];
                if(object)choices.push(['Add a silhouette to the portrait.',()=>shoot(true)]);
                ask('Salah',(h.photos_seen?'You recognise the garden from the wall of Miriam’s tent. ':'')+
                    'Six pairs of hands reach over the museum wall. “The people who mend things. They agreed to hands only.” Salah holds up a sheet of glass. “One more exposure. What goes in the middle?”',choices);
            }else if(!pending){
                const show=state==='show';
                say(first?'Salah':'Inas',first?(show?'Salah has to keep wiping the glass. Everyone wants to put a hand against the print to see if it fits.':'“We took one for ourselves.” Salah holds up his own hands. “Guess which pair got left out.”'):
                    (show?'The thumb with the nick is wrapped in a narrow strip of tape. “The price of being famous.”':'The brown album is open on a clean tray. In the margin, six sets of initials and a small drawing of a camera.'));
            }else if(first)say('Salah','“Inas has the last word. Look for the tray outside the Conservation lab.”');
            else{
                const trace=state==='+shadow';
                const old=last==='file'?'You run a finger over the fold in your case number. ':last==='custody'?'You think of Amira slipping her private receipt into her shoe. ':'';
                const finish=show=>{
                    if(trace)c.bag[violet]=1;
                    record(show?'show':'album','Inas’s hand held '+f.street_sitter+'. '+(show?'The violet portrait hangs by the museum garden, with every trade credited.':'The crew kept the portrait in their brown album.'),
                        'Inas',(show?'A violet print goes up by the garden. Below each hand, a job. Paper. Wood. Glass. Thread. Leather. Gold.':
                            'Inas tucks the print inside the brown album. “We’ll leave room for one more pair. We’ve got an apprentice starting Sunday.”')+
                        (trace?'\n\nThe crew have signed off on a pocket print for you. Inas slips it into your hand.':''));
                };
                ask('Inas',old+'Inas lays her thumb against the nick in the print. “Bookbinder’s needle. My first day.”\n\nThe six have approved two places for the original. She hands you the deciding vote.',[
                    ['Display it beside the garden.',()=>finish(true)],['Keep it in the workshop album.',()=>finish(false)]
                ]);
            }
        }
        return true;
    }
    return {use,label,active};
})();
