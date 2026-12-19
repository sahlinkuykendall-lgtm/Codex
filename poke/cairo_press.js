// The Journalist's own notebook. The Cairo sheet and the story sent to Paris
// have different sources and permissions. Never reconstruct either from notes
// acquired in free play after a departure.
const CairoPress=(()=>{
    function file(c,id,title,text){
        const list=c.f.ch2_story||(c.f.ch2_story=[]);
        if(!list.some(n=>n.id===id))list.unshift({id,title,text});
    }
    function pages(c){
        const list=(c.f.ch2_story||[]).map(n=>({title:n.title,body:'CAIRO\n\n'+n.text}));
        for(const n of c.old.storyFile||[])list.push({title:n.title,body:'PORT SAID'+(n.t?'   /   '+n.t:'')+'\n\n'+n.text});
        if(!list.length)list.push({title:'Story file',body:'Your reporting from Cairo will appear here.'});
        return list;
    }
    function arrival(c){
        const h=c.old;
        if(h.c1_exit==='deal')return 'The Foundation car pulls up at Ramses. You keep the camera bag on your knees until the driver opens the door. Kern texts, “A standing invitation to dinner in Zamalek. Bring your recorder.”';
        if(h.c1_exit==='legal')return 'The Port Said train pulls in. At the first white taxi, a driver is reading your piece on diplomatic crates. He scrolls past your byline to enlarge the weather forecast.';
        return 'The Port Said train pulls in. Claire has sent you seven possible headlines. The last reads, “Correspondent loses job somewhere between Ismailia and Cairo.” You ring her back. She lets it go to voicemail.';
    }
    function roof(c){
        const h=c.old;
        let line;
        if(h.ch1d_magdy_paid){
            const receipt=h.c1d_rate===300?'Three hundred pounds. Resale rights after publication.':h.c1d_rate===500?'Five hundred pounds, paid in full.':'Paid in full.';
            line='Magdy sends a receipt. '+receipt+(h.c1d_wire?' Paid by wire from Paris.':'')+' On the back he has drawn a little rectangle round the clock and the nose of the van. “Show that much if they ask for a time. The rest stays between us.”';
        }else if(h.ch1d_magdy_paid===false){
            line='A picture agency offers Claire a photograph of a white van in Port Said. “I thought Magdy worked for us.” You tell her what you paid him. There’s a long silence. “Well, he doesn’t.”';
        }else line='Claire wants to know what you can put in print about the crate. She leaves a blank space for a second source.';
        if(h.c1d_missed_call)file(c,'cairo_callback','Missed call','Claire rings as I reach the roof. “First ring this time. Thank you.” Only then does she tell me she spent that morning calling hospitals in Port Said.');
        if(h.c1d_greeting==='coffee')file(c,'cairo_coffee','Expenses',h.ch1d_magdy_paid?
            'Magdy has slipped a second bill into the camera bag. Two coffees. No charge. “Next time you really are paying.”':
            'I find my first note from Port Said. I promised him coffee before I promised him money.');
        if(h.c1d_greeting==='joke'&&h.ch1d_magdy_paid)file(c,'cairo_sign','The other side','Magdy has sent a photo of the back of his cardboard sign. Three more ways to spell my name. “Claire exaggerates. I only needed four tries.”');
        if(h.c1d_fr_desk)line+=' The hotel in Port Said sends a second receipt. In the margin, in French, the clerk has written “The lift is working again.”';
        if(h.c1d_fr_claire)file(c,'cairo_voice','Her voice','“Elle avait peur.” I told Claire I thought Miriam sounded frightened. When I read the email back, I hear how carefully she chose every word.');
        file(c,'cairo_rights','Picture desk',line);
        return line+'\n\nJ   Casebook    /    Q   Story file';
    }
    function lead(c){
        const h=c.old;
        return c.bg==='journalist'&&c.f.stage==='cafe'&&!c.f.ch2_seat&&!c.f.ch2_canal_index&&(h.c1d_pilot||h.c1d_sec_ledger);
    }
    function index(c){
        const f=c.f,h=c.old;
        const privateLead=h.c1d_pilot==='private';
        const context=privateLead?'You keep your promise to the pilot. You ask for the public index by year, without giving a name or voyage number.':
            h.c1d_sec_ledger?'You copy one reference from Kern’s ledger onto a request slip. The rest stays in your pocket.':
            'The pilot cleared the voyage number. The clerk finds it in a drawer marked 1994.';
        function take(method){
            f.ch2_canal_index=method;
            const detail=method==='copy'?'The clerk stamps a copy of the public entry. Your name is on the request slip.':
                'You leave the order slip blank. The clerk lets you copy the shelf mark in pencil.';
            const line=detail+' PS/94/17. A Foundation loan went out through Port Said in 1994. In the return column someone has drawn a single dash.'+
                (privateLead?' The pilot stays out of the file.':'');
            file(c,'cairo_index','The return column',line);
            c.note('The return column',line);
            c.say('Archive clerk','“A dash can mean the return is filed somewhere else. I’d ask whoever booked the loan.”\n\n'+line);
        }
        c.say('Archive clerk',context+'\n\n“Last volume before we box this shelf for the move. I need a signature for a certified copy.”',[
            ['Sign for a certified copy.',()=>take('copy')],
            ['Copy the shelf mark privately.',()=>take('pencil')],
            ['Decide later.',()=>{}]
        ]);
    }
    function observe(c,look){
        const h=c.old;
        const memory={
            vest:['Count the helmets. See who moves with the shift.','You used a borrowed vest to blend in. One delivery man has changed his jacket three times without making a delivery. He keeps handing a spare helmet to the other rider.'],
            bribe:['See who waits for a nod.','At the terminal, one man’s nod opened a gate. Here, a woman touches her ear. Two phones turn towards the back stairs.'],
            fence:['Look above the lights.','You remember waiting for the light to pass below you on the fence. In the brass lamp above the table, two bright rectangles turn towards the back stairs. Phones.']
        }[h.c1d_entry];
        if(!memory)return;
        if(h.c1d_escort)memory[1]+=' A waiter shifts sideways to block their view. Just like the night crew did for you.';
        const key=h.c1d_entry==='vest'?'ch2_scooters':'ch2_phones';
        look(key,memory[0],memory[1]);
        return key;
    }
    function verify(c){
        const h=c.old,f=c.f;
        const method=({
            buyer:'You ask for the same list a buyer could request. Amira puts down the public exhibition catalogue.',
            clerk:'You sketch the form from the shipping desk. Amira recognises the space for an amendment.',
            delivery:'You describe the delivery handover. Amira checks the duplicate held by the lender.'
        })[h.c1d_papers]||'Amira opens the loan register.';
        const photo=!!h.c1d_crate_photo;
        f.ch2_source=photo?'register':'caption';
        const line=method+' '+(photo?'You line up your photograph with the register. Twelve cases. Amira taps the extra box beside the list. “Since when does lifting gear have a lid?”':
            'You lay your rubbing of the thirteenth case beside the twelve numbers in your notebook. She checks the register. “I can vouch for what we sent. You’ll have to sign for what you saw.”');
        file(c,'cairo_cargo','One case over',line);
        return line;
    }
    // A faceless crop or a redacted extract can support the report. Neither
    // transfers Magdy's negatives or grants permission to publish them.
    function evidence(c,choices,done){
        if(c.old.ch1d_magdy_paid)choices.push(['Show the van and clock only.',()=>done('photo')]);
        if(c.old.c1d_sec_ledger)choices.push(['Show the ledger with the names covered.',()=>done('ledger')]);
    }
    function proof(c,which){
        c.f.ch2_press_proof=which||'kept';
        if(!which)return '';
        const line=which==='photo'?'You show Radwan the crop Magdy approved. A white bonnet under the terminal clock. The full negatives stay in your bag.':
            'Radwan copies the shipping reference and the Foundation stamp. You keep the names covered.';
        file(c,'cairo_crop','At Abdeen',line);
        return line+' ';
    }
    function interview(c,next){
        const h=c.old,f=c.f;
        if(f.ch2_interview)return next();
        const hook=h.c1d_hook==='press'?'“Dieter tells me he owes you an answer.”':'“Dieter tells me you’re a very good listener.”';
        function ask(kind,line){
            f.ch2_interview=kind;c.pass(60);
            file(c,'cairo_tape','The Zamalek tape',line+'\n\nThe Foundation paid 5,000 EGP for the interview. Claire needs that in print if we run this.');
            record(line+'\n\nThe hour is up. He waits for the light to go out. “Shall we join Lena? I have a question for you.”',next);
        }
        const opts=[
            ['“Who can break the seal?”',()=>ask('seal','“Our inspector signs. The carrier watches.” You ask who watches the inspector. Vasse taps your recorder. “You did.” He leaves his finger on the red light.')],
            ['“Who paid for this interview?”',()=>ask('invoice','“Public relations.” You ask him to check which department paid. He reads the heading twice. “Freight?” He phones downstairs. “Leave the freight book on the table, please.”')]
        ];
        if(h.c1d_sec_ledger)opts.push(['Read the ledger reference aloud.',()=>ask('ledger','“PS/94/17.” Vasse finishes the number before you do. “That loan came home.” You ask for the return slip. Vasse writes a reminder on his cuff. “Ask the harbour office.”')]);
        function record(words,options){
            c.say('Conrad Vasse',words,options);
            c.dialog.recording=true;
        }
        record(hook+' An hour alone in his study, as promised. Everything on tape. He spends fifty minutes on the history of the Foundation.\n\n“You have time for one more.”',opts);
    }
    function questions(c,ask){
        const h=c.old,f=c.f;
        if(h.c1d_watch==='hide')ask('ch2_van','“What did you check inside that container?”','“I had them count the seals,” Lena says. “Did you count the cases?” She reaches for her glass. “That wasn’t on the form.”');
        else if(h.c1d_photo)ask('ch2_van','Show Lena your frame from the crane.','You show her only the van and her own face. Lena studies the line of light along the van roof. “So that’s where you were.” She moves her glass off the list of inspectors.');
        else if(h.c1d_watch==='crane')ask('ch2_van','Describe the van from above.','“White roof. It could belong to anybody.” Lena waits for you to produce a photograph. You let the silence stretch. “It was a hire.”');
        if(f.ch2_canal_index)ask('ch2_index_asked',f.ch2_canal_index==='copy'?'Put the certified copy beside the meal.':'Ask where a return would be filed.',
            (f.ch2_canal_index==='copy'?'Lena presses a finger to the embossed stamp.':'You keep the shelf mark to yourself.')+' “A loan comes back by sea, it gets a new number at the quay. Look under arrivals in Alexandria.”');
        if(h.c1_exit==='legal')ask('ch2_byline','“Did you read the piece?”','Lena recites your byline, then the headline. “My mother cut it out. She rings every day to ask if the Swiss are going to give the crates back.”');
    }
    function deadline(c,next){
        const f=c.f,h=c.old;
        if(f.ch2_press)return next();
        const draft=f.ch2_source==='register'?'At Port Said, a photograph shows a thirteenth case beside a Vasse Foundation shipping list of twelve.':
            'Our correspondent counted thirteen cases inside a Vasse Foundation container at Port Said. The lender’s register lists twelve.';
        const disclosure=f.ch2_interview?' The Foundation provided transport and paid our correspondent 5,000 EGP for an interview.':'';
        const source=f.ch2_interview==='seal'?' Vasse says the carrier witnessed the inspection.':f.ch2_interview==='ledger'?' Vasse says an earlier loan was returned. We have requested the receipt.':'';
        const copy=draft+' The extra case travelled as lifting gear.'+source+disclosure;
        function decide(choice){
            f.ch2_press=choice;
            const publish=choice==='publish';
            f.heat=(h.heat||0)+Number(publish);
            if(publish)f.rep_vasse=Math.max(-100,(f.rep_vasse??h.reputation?.vasse??0)-10);
            const line=publish?'The first call is from the Foundation press office. Then a second, asking how you’re travelling. Claire turns her phone face down. “I liked it better when they asked for corrections.”':
                'Claire moves the copy into a folder marked HOLD. “Find me the other end of that shipment. I’ll keep the space.” You hear her turn to the night desk. “Give the front to the nurses.”';
            file(c,'cairo_desk',publish?'In print':'Held for checking',(publish?'Published':'Held')+' by the Paris desk.\n\n'+copy);
            const rights=publish&&h.ch1d_magdy_paid&&h.c1d_rate===300;
            if(rights)f.ch2_resale=true;
            c.say('Claire',line+(rights?'\n\nYou send Magdy the edition time. His reply comes at once. “I’ll crop the faces.”':''),next);
        }
        function choose(){
            const context=h.c1_exit==='legal'?'“The teaser bought us time. Here’s the follow-up.”':h.c1_exit==='deal'?'“That car and the fee go in the story. Even if we cut his interview.”':'“I’m still cross about Port Said. But I’ve saved you a column.”';
            c.say('Claire',context+'\n\nMiriam’s note. You promised her first read.\n\n“Just the cargo. No names, no book. Run it or wait?”',[
                ['Publish the cargo story now.',()=>decide('publish')],
                ['Hold the cargo story for more evidence.',()=>decide('hold')],
                ['Read the copy back.',()=>c.say('Paris   /   Proof',copy,choose)]
            ]);
        }
        choose();
    }
    // The proof and the notebook are distinct. A speakerphone keeps Claire
    // in Paris while the reporter compares the two on a table at Ramses.
    function plate(g,c,top){
        if(top<82||c.room!=='train'||c.bg!=='journalist'||c.alex||
            !['Claire','Paris   /   Proof'].includes(c.dialog.who))return;
        const {floor,round,sin,abs,min,max}=Math;
        const w=Game.VW,ink='#121429',sky='#5288a4',blue='#173651',a=pa(g);
        const paper='#ffedc8',gold='#ffcb7a',mint='#8ee2d6',rust='#b34a3c',tan='#c99468';
        const time=Game.set.motion?0:c.t;
        const k=max(1,min(floor((w-14)/294),floor((top-4)/88)));
        g.save();
        a.r(0,0,w,Game.VH,ink);
        g.beginPath();g.rect(0,0,w,top);g.clip();
        g.translate(w>>1,top>>1);g.scale(k,k);
        const left=-Math.ceil(w/2/k)-2;
        const text=(s,x,y,col,width)=>GizaArrival.label(g,s,x,y-7,col,'center',width);
        for(let i=-8;i<=8;i++){
            const y=i*28-2;
            a.r(left,y,-left*2,27,i%2?'#48283a':'#4e2d3c').hl(left,y,-left*2,'#724044').hl(left,y+26,-left*2,'#2e1d31');
            for(let n=0;n<6;n++)a.hl(left+(n*109+i*37+600)%(-2*left),y+3+n*4,35+n*7,n%2?'#a566502d':'#311d304d');
        }
        // Leather folder and carbon pad under the galley.
        a.r(-111,-36,178,89,'#150f2499').r(-115,-40,177,87,'#371c30').r(-114,-39,175,85,'#974530')
         .r(-112,-37,171,82,'#b26e44').hl(-112,-37,171,gold).vl(-109,-34,75,'#61413c');
        for(let y=-34;y<41;y+=5)a.vl(-109,y,2,'#edb472');
        a.r(-51,-37,131,84,ink).r(-50,-36,129,82,tan).r(-47,-42,130,83,paper).hl(-47,-42,130,'#fffdf5')
         .r(-39,-37,114,15,blue).hl(-39,-20,114,rust);
        text('PORT SAID',18,-30,paper,98);
        // Ink sketch of the quays and a creased container label.
        a.r(-39,-17,65,40,ink).r(-38,-16,63,38,sky).r(-38,-7,63,15,'#f7b177').r(-38,8,63,13,'#347283')
         .ell(-19,-3,5,5,paper).line(-36,1,18,1,ink).r(-35,2,59,7,blue)
         .r(-6,-2,17,4,ink).r(-2,-5,7,4,ink).r(-1,-4,5,2,paper)
         .r(-35,-1,12,4,rust).r(-20,0,9,3,'#ffe3a2');
        for(const x of [-32,16]){
            a.vl(x,-12,16,ink).vl(x+1,-12,16,blue).line(x,-12,x-8,-5,ink)
             .hl(x-8,-5,15,ink).vl(x-6,-5,4,ink).r(x-8,-2,4,3,ink);
        }
        for(let i=0;i<8;i++)a.hl(-37+(i*13+round(sin(time+i)*2)+4)%54,10+i,6,i%2?'#98cfba':sky);
        for(const x of [31,55])for(let y=-17;y<22;y+=4)a.hl(x,y,18-(y%5),y===-17?ink:'#84655b');
        a.hl(-39,26,114,tan).hl(-39,28,114,tan);
        for(let i=0;i<4;i++)a.hl(-39,31+i*2,101-i%2*9,'#bd9067');
        const state=c.f.ch2_press;
        if(state){
            const col=state==='publish'?rust:blue;
            a.r(28,-7,49,22,col).r(30,-5,45,18,paper);
            text(state==='publish'?'FILED':'HOLD',52,4,col,40);
        }
        a.r(-142,-38,73,84,'#1a10259a').r(-145,-42,72,84,ink).r(-143,-40,68,80,'#8499a1')
         .r(-142,-39,66,78,ink).hl(-117,-36,17,'#5e6371').r(-139,-32,60,63,blue)
         .r(-139,-32,60,14,'#225a63').hl(-139,-18,60,'#59a798');
        text('CLAIRE',-109,-25,mint,53);
        for(let i=-11;i<12;i++){
            const h=round(1+abs(sin(i*1.23+time*6))*abs(sin(i*.18+time*2.3))*10);
            a.vl(-109+2*i,-3-h,h*2+1,abs(i)<6?mint:'#5bb3b0');
        }
        a.ell(-109,18,7,7,'#bf4a48').ell(-109,18,5,5,'#e5664c').hl(-112,17,7,paper)
         .vl(-112,17,3,paper).vl(-106,17,3,paper).hl(-116,35,15,'#7f8e92');
        // A silver recorder and a yellow grease pencil.
        a.r(101,-26,42,74,'#1f1526ae').r(98,-29,42,74,ink).r(100,-27,38,70,'#708193')
         .hl(100,-27,38,'#ffd4a3').r(102,-24,34,16,blue).r(103,-22,32,12,'#8bc8b3');
        for(let i=0;i<8;i++)a.r(105+i*4,-13-i%3*2,2,2+i%3*2,blue);
        for(let i=0;i<4;i++)a.hl(106,-4+3*i,26,ink);
        for(const x of [110,128])a.ell(x,16,7,7,ink).ell(x,16,5,5,x===110?rust:'#94aab2');
        a.r(91,-16,5,51,ink).r(92,-15,3,48,gold).vl(94,-15,48,tan)
         .r(91,26,5,6,'#cd5a46').poly([[92,-16],[94,-16],[93,-23]],paper).px(93,-23,ink);
        g.restore();
    }
    return {plate,pages,arrival,roof,lead,index,observe,verify,evidence,proof,interview,questions,deadline};
})();
