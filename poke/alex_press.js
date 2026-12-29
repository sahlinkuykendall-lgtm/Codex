// Chapter III • the empty sling. Port Said and Cairo belong to the original
// ticket. Alexandria keeps its own notes, even on a return visit.
const AlexPress=(()=>{
    const active=c=>c.bg==='journalist';
    const port=c=>c.old.chapter1||{};
    const here=c=>active(c)&&!c.f.ch3_complete;
    function file(c,id,title,text){
        const entries=c.f.ch3_story||(c.f.ch3_story=[]);
        if(!entries.some(e=>e.id===id))entries.unshift({id,title,text});
    }
    function pages(c){
        if(!active(c))return [];
        const pages=[];
        for(const [city,section] of [['Alexandria',c.f.ch3_story],['Cairo',c.old.flags.ch2_story],['Port Said',port(c).storyFile]]){
            for(const e of section||[])pages.push({title:e.title,text:city.toUpperCase()+(e.t?'   /   '+e.t:'')+'\n\n'+e.text});
        }
        return pages.length?pages:[{title:'Alexandria',text:'Your reporting from the harbour will appear here.'}];
    }
    function arrival(c){
        if(!active(c))return [];
        const h=port(c),r=c.old.flags;
        const first=r.ch2_press==='publish'?
            '“The Foundation sent us a correction. They want the word ‘returned’ in the second paragraph. Ask them what came back.”':
            '“Your copy’s still in my drawer. A man just rang to ask when we were printing it. I asked him which story. He hung up.”';
        const next=r.ch2_resale?
            'Magdy sends you a clipping. A van, the clock, his name in eight-point type. “Enough to buy a ladder. Next time you can stand in the bucket.”':
            h.ch1d_magdy_paid?
            'A message from Magdy follows. “A little professional advice. Always shoot the back too.” He’s attached a photograph of the bottom of his bucket.':
            'You try Magdy’s number. His machine still plays the little burst of dance music before the beep. This time you hang up.';
        const message=h.c1d_escort?' A short message from the night crew follows. “No names, please.”':h.c1d_alerts?' A gate report lists a trespasser in row fourteen. The description is of your camera bag.':'';
        return [['Claire   /   Paris',first+' '+next+message]];
    }
    function lead(c){
        if(!active(c))return [];
        const h=port(c);
        const method=h.c1d_papers==='clerk'?'The same two words you found beneath the amendment box in Port Said appear on the back of Miriam’s ticket. Lifting equipment.':
            h.c1d_papers==='delivery'?'You turn the ticket over. Like the yellow delivery stub in Port Said, a signature has pressed through. This one’s for lifting gear.':
            'On the back of the ticket, the French for “return to lender”. Just like the sample contract in Port Said. Underneath, a charge for lifting gear.';
        const clue='On the back of Miriam’s ticket, a charge for lifting gear. Theodora pier keeps duplicates until the end of the shift.';
        file(c,'alex_ticket','The back of the ticket',clue+' The two halves of Miriam’s fare are still together. No evidence she boarded.');
        c.note('A second receipt',clue+' Ask the deck watch in Qaitbay before leaving for Tanis.');
        return [['Dina',method+' “Want the receipt for that charge? Go to Theodora pier before the shift changes. Ask them what they lifted.”']];
    }
    function recollection(c,r){
        if(!active(c))return [];
        const h=port(c);
        const memory=h.c1d_watch==='hide'?'Lena taps twice on the rail. For a second you’re back inside the container at Port Said, your ear against the steel.':
            h.c1d_photo?'A glint of copper wire on the strap of Lena’s watch. Even in your picture from the crane you could see how neatly she’d twisted it.':
            'You recognise the way she shades her eyes. From the crane in Port Said you thought it was a signal to the driver.';
        const response=r.freed?(c.old.flags.ch2_byline?'“My mother’s going to want a clipping.” She looks down at her knee. “Leave this bit out.”':
            h.c1_exit==='legal'||c.old.flags.ch2_press==='publish'?
            '“I liked your piece,” she says, wringing out her sleeve. “You spelled my employer’s name right.”':
            '“I suppose this is where you ask for a comment.” She points to the camera. You leave it hanging round your neck.'):
            r.rescue==='late'?'Her eyes settle on the rope burns across your fingers. She holds her own hands up. The marks match.':
            'She looks straight into the lens. You put the cap back on.';
        return [['The woman from Port Said',memory+' '+response]];
    }
    // Optional observations are attached to things the player actually
    // inspects. They are private notes, separate from publishable evidence.
    function detail(c,p){
        if(!active(c))return p.detail;
        const h=port(c);
        let memory;
        switch(p.id){
        case 'bus':
            if(h.c1d_job_port)memory='A passenger folds a ferry guide to mark his place. The crease runs along the waterline of your photograph, exactly where the publisher said it would.';
            break;
        case 'mosque':
            if(h.c1d_job_tourists)memory='A family portrait slips from a book. You remember the little girl on the ferry asking for a second picture, certain she had blinked.';
            break;
        case 'market':
            if(h.c1d_scales)memory='You turn the weight over, looking for file marks. This one is true. The fish seller flicks the blue cord and the needle jumps.';
            break;
        case 'poet':
            if(h.c1d_letters)memory='A stamp book on the little desk makes you smile. You think of the woman who posted a letter upstairs every night to put a little girl to sleep.';
            break;
        case 'cafe':
            if(h.c1d_simsim)memory='From the next table, a man taps out the last few notes of “The Last Ferry” with a draughts piece. You find yourself answering with your spoon.';
            break;
        case 'fort':
            if(h.c1d_light)memory=h.c1d_light_slide?'A scratch across the tracing reminds you of the keeper’s slide. You check the original before marking it as a reef.':'The model has an open window at the top, just where the caretaker waved from the Port Said tower.';
            break;
        case 'launch':
            if(h.c1d_ships)memory='The cover bears the name of the blue ship with the white bridge. You take out the boy’s prints and check. He was right. Two entries, one ship.';
            break;
        case 'hotel':
            if(h.c1d_wedding)memory=h.c1d_wedding==='family'?'Another wedding portrait lies face down by the keys. You slide it back into its envelope, just as you did for the couple in Port Said.':'Two honeymooners are asking about a flower arch. “We saw it in a studio window by the canal.” You draw them a map on the hotel paper.';
            break;
        case 'pillar':
            if(h.c1d_pedestal)memory=h.c1d_pedestal==='chairs'?'The first picture you take here is of the guide’s chair at the foot of the column. The barber would have approved.':'You frame the stone against the dark. This time you step back far enough to get the guide’s chair into the picture too.';
            break;
        case 'depot':
            if(h.c1d_press)memory=h.c1d_press==='spared'?'Two yellow shoes poke out from under a carriage. Your hand goes to your press card. A mechanic rolls into view, singing.':'The lost property book is full of press cards. You turn yours over and write a telephone number on the back.';
            break;
        case 'boat':
            if(h.c1d_sec_medal)memory='The rim of your 1869 medal fits the imprint in the helmet stand. Someone rested a coin there for years.';
            break;
        case 'train':
            if(h.c1d_sec_poster)memory='A blue luggage label bears the same liner as your poster. On the back someone has written “Third class. Bring a blanket.”';
            break;
        case 'yacht':
            if(h.c1d_crew_job)memory='Three rotations, one launch. You count the hull numbers as you did for the officer in Port Said.';
            break;
        case 'survey':
            if(h.c1d_translated)memory='The survey film running beside the chart ends just as the ferry pulls in. You wait for the next reel before writing “last boat”.';
            break;
        }
        if(p.id==='hotel'&&h.c1d_job_wedding)memory=(memory?memory+' ':'')+'A couple are booking their thirtieth anniversary. You tell them about the pair who renewed their vows beside the ferry.';
        return memory?p.detail+'\n\n'+memory:p.detail;
    }
    function access(c){
        const h=port(c),r=c.old.flags;
        // A public challenge shuts the cabin but puts a reply into circulation.
        if(r.ch2_press==='publish')return ['reply','The cabin door locks as you approach. A printed reply to your story hangs outside. Somebody stapled all three return slips to it.'];
        if(r.ch2_interview){
            const phrase={invoice:'invoice',ledger:'old shipping ledger',seal:'diplomatic seal'}[r.ch2_interview];
            return ['interview','You ask for a fact check on Vasse’s answer about the '+phrase+'. The purser slides three carbons through the grille. “You’ve got two minutes.”'];
        }
        if(h.c1_exit==='legal')return ['ministry','Amira’s office has asked for the port copies. A clerk holds three slips against the glass so you can read them from the pier.'];
        if(h.ch1d_magdy_paid)return ['magdy','Magdy knows who collects the slings. The rigger turns three receipts face up on the counter. “He says you always pay.”'];
        return ['counter','The watchman lets you use the public counter. Three battered copies hang from a nail. The corners have gone soft with salt.'];
    }
    function offer(c,id,add){
        if(!here(c))return;
        const h=port(c),f=c.f;
        if(id==='yacht'&&f.ch3_dina&&!f.ch3_docket){
            add('Trace the return docket.',()=>{
                c.say('Theodora pier',access(c)[1],()=>c.play('docket'));
            });
        }
        if(id==='books'&&!f.ch3_register&&(h.c1d_sec_ledger||h.c1d_pilot)){
            add('Check the 1994 canal register.',()=>{
                const r=c.old.flags,key=r.ch2_canal_index||(h.c1d_pilot==='private'?'private':h.c1d_sec_ledger?'ledger':h.c1d_pilot);
                const basis=key==='copy'?'The seal from Cairo gets you the companion volume. It contains photocopies of the original bills.':
                    key==='pencil'?'You follow the pencilled shelf mark to a reel of arrival slips. You’ve left no name in the order book.':
                    key==='ledger'?'The number in Kern’s safe gets you straight to the right reel.':
                    key==='quote'?'With the pilot’s permission, you give the librarian the voyage number.':
                    'You keep your word to the pilot and give no names or numbers. You spend the afternoon winding through the public reels.';
                c.pass(key==='private'?120:12);f.ch3_register=key;
                const entry=(r.ch2_index_asked?'Lena was right about the arrivals book. ':'')+'A 1994 bill for “cultural items” lists eight empty slings. Sending them back cost more than the cargo did.'+(r.ch2_interview==='ledger'?' Vasse said the loan came home. The bill only accounts for the gear.':'');
                file(c,'alex_register','The cost of sending nothing',entry+' Source available for quotation in the public register.');
                c.say('Bibliotheca',basis+' '+entry);
            });
        }
        if(f.ch3_followup)return;
        if(id==='hotel'&&f.ch3_docket==='desk'){
            add('Ask for the reply from Paris.',()=>{
                f.ch3_followup='reply';c.rel('claire',4);
                const text='The Foundation’s reply calls it a “routine return of empty lifting equipment”. Claire has underlined “empty” twice. Below it, in her handwriting, “Get me a picture of that hook. Try the dive shed.”';
                file(c,'alex_reply','The right of reply',text);
                c.say('Hotel Azur','The fax rolls over the counter and lands on the cat. '+text);
            });
        }
        if(id==='survey'&&f.ch3_docket==='survey'){
            add('Ask Hoda to weigh the sling.',()=>{
                f.ch3_followup='weight';c.rel('hoda',4);
                const text='Hoda sets a dry sling on the scales. “Four kilos. Look at the return weight. Eighty-six.” She signs the weighing slip and folds it into your notebook.'+(!f.ch3_dive_boat?' “If you need a boat, tell Yannis it’s on my account.”':'');
                file(c,'alex_weight','Eighty-two kilos unaccounted for',text+' The load itself is unidentified.');
                c.say('Hoda',text);
            });
        }
    }
    function berth(c,opts,book){
        const proof=c.f.ch3_followup;
        if(!here(c)||!proof)return;
        opts.push([proof==='weight'?'Ride on Hoda’s survey pass.':'Photograph the rigging for passage.',()=>{
            c.f.ch3_press_berth=proof;c.pass(12);
            const text=proof==='weight'?'Hoda has put your name on the harbour survey. Yannis tears the voucher in half. “Keep that bit. It’s your ride home.”':
                'Yannis wants an insurance photograph of the hook. You frame the serial number and the undamaged pin together. “That’s saved me a trip. Get in.”';
            c.say('Captain Yannis',text,()=>book('yannis'));
        }]);
    }
    // Match a printed serial and a rigging tag. A shared serial alone is
    // ambiguous. A wrong selection costs nothing and never changes the log.
    function start(c){
        const h=port(c),r=c.old.flags;
        const match=h.c1d_entry==='fence'?1:h.c1d_entry==='vest'?2:0;
        const tag=r.ch2_source==='register'?'R 16':'R 19';
        const other=tag==='R 16'?'R 19':'R 16';
        const slips=[['W 47',other],['W 74',tag]];
        slips.splice(match,0,['W 47',tag]);
        c.activity={kind:'docket',match,slips,pos:0,offset:2,carbon:false};
    }
    function update(c,I){
        const a=c.activity;
        if(I.back||I.menu)return c.resolve({left:true});
        if(I.tool){a.carbon=!a.carbon;a.hint=null;Sfx.tick();return;}
        if(a.carbon&&(I.up||I.down)){
            a.offset=Math.max(-3,Math.min(3,a.offset+(I.down?1:-1)));
            a.hint=null;Sfx.move();return;
        }
        if(I.left||I.right||I.up||I.down){
            a.pos=(a.pos+(I.left||I.up?2:1))%3;a.hint=null;Sfx.move();
        }
        if(!I.ok)return;
        if(a.carbon&&a.offset){
            a.hint=a.offset<0?'The lower strip sits too far left. Press ↓.':'The lower strip sits too far right. Press ↑.';
            Sfx.back();return;
        }
        if(a.pos===a.match)return c.resolve({won:true});
        a.hint=a.carbon?(a.slips[a.pos][0]===a.slips[a.match][0]?'The right half doesn’t line up. Try another slip.':'The left half doesn’t line up. Try another slip.'):a.slips[a.pos][0]===a.slips[a.match][0]?'The sling tag is different. Check the R number.':'Check the order of the digits on the W slip.';
        Sfx.back();
    }
    function matched(c){
        const f=c.f,r=c.old.flags;
        function choose(where){
            f.ch3_docket=where;f.ch3_docket_route=access(c)[0];
            const desk=where==='desk';
            const result=desk?'Claire gets the two numbers and weights. She sends a request for comment. Ask at Hotel Azur for the fax.':
                'The equipment records go under seal to Hoda. She can weigh a sling for you at Marine survey.';
            c.pass(8);c.rel(desk?'claire':'hoda',3);
            file(c,'alex_docket','The sling on the return','The unused fare was billed for a sling. The declared weight was 86 kg. '+result);
            c.note('The weight of a return',result);
            c.say(desk?'Paris desk':'Marine survey',result);
        }
        const prior=f.ch3_register?'Another empty sling, like the eight in the old register. ':
            r.ch2_press_proof==='photo'?'You crop out the background, just as you did for Radwan. ':
            r.ch2_press_proof==='ledger'?'You fold back the names, as you did with the ledger in Cairo. ':'You keep the names off the copy. ';
        c.say('An empty sling',prior+'The docket puts the sling’s return weight at eighty-six kilos. There’s no record of what it carried.',[
            ['Send Claire a crop for comment.',()=>choose('desk')],
            ['Seal the copy for Hoda.',()=>choose('survey')],
            ['Put the slips back.',()=>{}]
        ]);
    }

    // A second way to identify the return. Compare the punched edges on
    // the carbon copies, sliding one against the other on the light box.
    function lightbox(g,a,s,u,y,width,height){
        const {floor,min}=Math;
        const x=u-(width>>1),base=y+floor(height*.52),cell=floor((width-22)/22);
        const cream='#ffecc5',amber='#ffc065',mint='#82efd2',ink='#132239';
        const step=min(31,floor((height-76)/2));
        const holes=([w,r])=>(w==='W 47'?'01100101':'01011001')+(r==='R 16'?'00101110':'01100110');
        a.r(x,y+22,width,height-22,ink);
        label('Align the holes on both strips',y+24,cream);
        function label(t,v,col){GizaArrival.label(g,t,u,v,col,'center',width-10);}
        a.r(x+4,base-step-3,width-8,step*2+7,'#6198a1');
        for(let z=0;z<width-12;z+=9)a.vl(x+7+z,base-step-3,step*2+7,'#7fbbbd');
        for(const [j,k] of [s.match,s.pos].entries()){
            const bits=holes(s.slips[k]),left=u+(j*s.offset-8)*cell,v=base+(j?1:-step);
            a.r(left,v,cell*16,step,j?'#dfab65':cream).hl(left,v,cell*16,'#fffbdd');
            for(let i=0;i<bits.length;i++){
                const p=left+i*cell;
                const hole=bits[i]==='1';
                a.vl(p,v+1,step-1,i===8?ink:'#c48658');
                if(hole)a.r(p+2,v+2,cell-3,step-4,ink).hl(p+2,v+2,cell-3,'#894f42');
                else a.px(p+(cell>>1),v+(step>>1),'#9f643d');
            }
        }
        if(height>=215){
            label('LANDING SLIP',base-step-26,amber);
            label('RETURN DOCKET',base+step+11,mint);
            for(const edge of [base-step-20,base+step+17]){
                a.hl(x+14,edge,(width>>1)-83,'#365675').hl(u+69,edge,(width>>1)-83,'#365675');
            }
        }
        for(const side of [-1,1]){
            const p=u+side*cell*8;
            a.poly([[p,base-step],[p-4,base-step-6],[p+4,base-step-6]],amber);
        }
        label(s.hint||'Return 0'+(s.pos+1)+' / 03     ↑ ↓   Slide lower strip',y+height-36,s.hint?amber:cream);
        label('← →   Slip     E   Match     Q   Return to desk',y+height-20,mint);
    }
    function draw(g,c){
        const {min,max,floor}=Math,w=Game.VW,h=Game.VH,a=pa(g),s=c.activity;
        const ink='#132239',cream='#ffecc5',teal='#276778',gold='#ffc065',mint='#82efd2';
        const label=(text,x,y,col,width)=>GizaArrival.label(g,text,x,y,col,'center',width);
        const tight=h<233,width=min(414,w-16),left=(w-width)>>1,u=w>>1;
        const height=max(164,min(268,h)),y=max(0,(h-height)>>1),ref=y+24,rh=tight?36:55;
        const between=tight?8:14,top=ref+rh+between,dh=height-(top-y)-(tight?39:54);
        const gap=max(4,min(10,floor(width*.028))),dw=floor((width-2*gap)/3);
        const [serial,tag]=s.slips[s.match];
        // Varnished chart table, brass binder and a perforated dispatch coupon.
        g.save();
        if(h<height)g.scale(1,h/height);
        a.r(0,0,w,max(h,height),'#563137');
        for(let i=0;i<max(h,height);i+=38){
            a.hl(0,i,w,'#291c2b').hl(0,i+1,w,'#8f5047');
            for(let j=0;j<4;j++){
                const x=(i*7+j*133)%w;
                a.hl(x,i+10+j*5,20+j*8,'#673a3a');
            }
        }
        a.r(left-6,y+3,width+12,height-3,'#311e29').r(left-5,y+2,width+10,height-5,'#b58656')
         .r(left-4,y+3,width+8,height-7,ink);
        for(const x of [left+4,left+width-5]){
            a.ell(x,y+13,3,3,'#774139').ell(x,y+12,2,2,gold).hl(x-1,y+12,3,'#80484b');
        }
        label('THEODORA    /    EQUIPMENT RETURNS',u,y+6,gold,width-24);
        if(s.carbon){lightbox(g,a,s,u,y,width,height);g.restore();return;}
        a.r(left+3,ref+3,width,rh,'#091929').r(left,ref,width,rh,cream).hl(left,ref,width,'#fff8dc');
        const art=width>276?61:0;
        if(art){
            const x=left+7,b=ref+(rh>>1);
            a.r(x,b-14,48,28,'#284965').r(x+1,b-13,46,26,'#eeb576').ell(x+35,b-5,5,5,cream)
             .r(x+1,b+1,46,12,teal).hl(x+4,b+9,12,'#82cdd4').hl(x+27,b+11,13,'#82cdd4')
             .poly([[x+6,b-1],[x+41,b-1],[x+35,b+5],[x+12,b+5]],ink)
             .r(x+12,b-7,17,6,cream).hl(x+11,b-8,20,ink).vl(x+25,b-12,5,ink)
             .r(x+16,b-5,3,2,ink).r(x+21,b-5,3,2,ink).r(x+26,b-5,2,2,ink);
            for(let k=2;k<rh;k+=5)a.vl(x+54,ref+k,2,'#b78e74');
        }
        const cx=u+(art>>1),tw=width-art-14;
        label('WEST LANDING    /    17.40',cx,ref+(tight?2:6),teal,tw);
        label('SLIP    '+serial+'      •      TAG    '+tag,cx,ref+(tight?18:28),ink,tw);
        for(const x of [left,left+width-1])a.ell(x,ref+(rh>>1),3,3,ink);
        for(const [i,[code,rig]] of s.slips.entries()){
            const x=left+i*(dw+gap),on=i===s.pos,b=top-(on?3:0),m=x+(dw>>1);
            const paper=on?'#fff2cc':'#b9dad9',accent=on?'#ac4f38':'#406476';
            a.r(x+2,b+3,dw,dh,'#060d1a');
            if(on)a.r(x-2,b-2,dw+4,dh+4,gold);
            a.r(x,b,dw,dh,paper).r(x,b,dw,17,on?gold:teal);
            label('0'+(i+1)+'  /  03',m,b+2,on?ink:cream,dw-7);
            for(let j=4;j<dw-3;j+=6)a.hl(x+j,b+19,3,accent);
            const ty=b+max(21,floor(dh*.22));
            const wide=dw>=96;
            label((wide?'SLIP   ':'')+code,m,ty,ink,dw-6);
            label((wide?'TAG    ':'')+rig,m,ty+16,accent,dw-6);
            if(dh>=95){
                const base=b+dh-37;
                const stamp=on?'#ba6248':'#527580';
                a.hl(x+8,base-4,dw-16,accent).r(m-17,base+1,34,16,stamp)
                 .r(m-16,base+2,32,14,paper);
                label(i===s.match?'86 kg':code===serial?'14 kg':'26 kg',m,base+2,stamp,29);
                if(wide)for(const side of [-1,1]){
                    const z=m+side*32;
                    a.ell(z,base+4,3,3,stamp).ell(z,base+4,1,1,paper).vl(z,base+6,10,stamp)
                     .hl(z-3,base+9,7,stamp).line(z-5,base+12,z,base+16,stamp).line(z,base+16,z+5,base+12,stamp);
                }
            }
            if(dh>=68){
                const base=b+dh-13;
                for(let j=0;j<floor((dw-22)/4);j++)a.r(x+10+j*4,base,1+(j+i)%3,7,teal);
                a.poly([[x+dw-11,b+dh],[x+dw-1,b+dh-10],[x+dw-1,b+dh]],'#9b8575');
            }
        }
        label(s.hint||'Match both marks on the landing slip.',u,y+height-(tight?37:46),s.hint?gold:cream,width-8);
        label(width<355?'← →   Slip    Q   Carbon    E   Check':'← →   Slip     Q   Carbon copy     E   Check     Esc   Leave',u,y+height-(tight?22:27),mint,width-7);
        g.restore();
    }
    return {pages,arrival,lead,recollection,detail,offer,berth,start,update,matched,draw};
})();
