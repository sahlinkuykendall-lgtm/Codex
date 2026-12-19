// Small local encounters, selected by the people the player actually met.
const AlexLocals=(()=>{
    function visit(c,id){
        const p=AlexCity.place(id),f=c.f,r=c.old.flags,opts=[];
        let line=p.detail;
        const add=(name,fn)=>opts.push([name,fn]);
        function entry(title,body){c.note(title,body);c.say(p.who,body);}
        switch(id){
            case 'survey':
                line=r.ch2_credit==='byline'?'“I kept your table free. Hana rang before the doors opened.”':'“Keep your thumb here. I’ve spent the morning trying to make this chart lie flat.”';
                if(f.stage==='night'&&!f.ch3_pass)add('Join the night survey.',()=>{
                    f.ch3_pass=true;c.bag['Night permit']=1;
                    entry('Night survey','Hoda stamps your card. “The guard knows my signature. Take it to the Serapeum after dark.”');
                });
                if(!f.ch3_survey)add('Ask about the pins in the chart.',()=>{
                    f.ch3_survey=true;entry('Hoda’s survey','“Three sites underwater. Bring me the bearings, if you go.” Return to Marine survey once you’ve mapped all three.');
                });
                if(f.ch3_survey_sites?.length>=3&&!f.ch3_survey_paid)add('Deliver the three bearings.',()=>{
                    f.ch3_survey_paid=true;c.money+=1500;c.rep('ministry',4);c.rel('hoda',10);
                    entry('Three bearings','Hoda slides over your survey fee of 1,500 EGP. Her pencil stops at the last bearing. “That’s my father’s handwriting, underneath yours.”');
                });
                break;
            case 'books':
                line='“Lose your place? We keep two catalogues. A reader sometimes knows the title. A porter always knows the weight.”';
                if(c.bag['Jar label photographs']&&!f.ch3_index)add('Compare the labels with the Greek index.',()=>{
                    f.ch3_index=true;entry('The Shepherds','The words after Sophocles give the title. On two different plays the fork sits in the margin. The librarian signs a provisional identification for Hoda.');
                });
                break;
            case 'boat':
                line='“My grandfather wrote to Cavafy once. I’d give a good deal to know what he said.”';
                if(!f.ch3_poet)add('Offer to look for the letter.',()=>{
                    f.ch3_poet='asked';entry('The poet’s room','Ask at Cavafy House in Raml about a letter from an old diver called Kouris.');
                });
                if(f.ch3_poet==='found')add('Give Yannis the letter.',()=>{
                    f.ch3_poet='returned';c.rel('yannis',12);delete c.bag['Kouris letter'];
                    entry('To the poet','“He asked him if he could please stop feeding the gulls above his clean laundry.” Yannis laughs until he cries. “Next time you need the boat, ride with me.”');
                });
                if(f.stage==='done'||f.ch3_disk_reader)line='“If you want to look for anything you missed, I’ll put the boat below Qaitbay.”';
                break;
            case 'poet':
                line='“This building still gets his post.”';
                if(f.ch3_poet==='asked')add('Look for Kouris in the correspondence.',()=>{
                    f.ch3_poet='shop';entry('A bookshop stamp','A receipt points to a bookseller who now keeps the old stock under the counter at Café Thalassa.');
                });
                break;
            case 'cafe':
                line='“The chair by the window is taken. By the sun. It sits there all afternoon.”';
                if(f.ch3_poet==='shop')add('Show the bookshop stamp.',()=>{
                    f.ch3_poet='found';c.bag['Kouris letter']=1;
                    entry('Kouris letter','A letter inside a book of tide tables. The flap is still stuck down. Take it to Captain Yannis at the dive shed.');
                });
                add('Take a tea break.   30 min',()=>{c.pass(30);c.say(p.who,'A boy runs in from the tram, drinks a glass of tea standing up, and runs out to catch the very same tram.');});
                break;
            case 'fort':
                line='“There are days the water clears and I can tell you where the blocks fell from up here.”';
                if(f.ch3_disk_reader)add('Return to the water for a survey dive.',()=>c.play('dive'));
                break;
            case 'mosque':
                line='“Everyone asks about the lost tomb. Very few ask who drew the map.”';
                if(!f.ch3_oracle)add('Help lift the damp map from its backing.',()=>{
                    f.ch3_oracle=true;c.pass(15);
                    entry('Under Nabi Daniel','An old copyist wrote “to his father’s oracle” on the reverse. The caretaker circles Siwa on your map. “A rumour. Take a good pair of shoes.”');
                });
                break;
            case 'depot':
                line='“Everything on these rails comes back to me eventually.”';
                if(r.ch2_ibrahim&&r.ch2_ibrahim!=='police'&&!f.ch3_cousin){
                    line='A boy on the depot steps recognises the voice on your phone. “That’s my cousin. Don’t tell Ibrahim I lost the fare.”';
                    for(const [label,k] of [['Ask him to call Ibrahim himself.','phone'],['Find him a place on the depot shift.','shift']])add(label,()=>{
                        f.ch3_cousin=k;c.rel('ibrahim',k==='phone'?5:2);
                        entry('The boy at the depot',k==='phone'?'Ibrahim answers on the first ring. You leave them the bench.':'The conductor takes a clean shirt from his locker. The boy calls home before reporting for work.');
                    });
                }
                break;
            case 'yacht':
                line=r.ch2_offer==='number'?'The place card gets you as far as the boarding desk. The launch has already gone.':r.ch2_offer==='terms'?'The purser recognises the paper the terms came on. “Those menus cost a fortune.”':'A steward folds the gangway chain over the gate.';
                if(!f.ch3_records&&(r.ch2_invoice||r.ch2_radwan_proof||r.ch2_offer==='number'))add('Compare the stores ledger with Cairo.',()=>{
                    f.ch3_records=true;c.bag['Theodora freight carbon']=1;
                    entry('A return without a passenger',r.ch2_invoice?'Karim’s invoice number reappears here as a return. You keep the carbon for Radwan.':'The return was signed before the launch cast off. You take the duplicate to keep with Radwan’s papers.');
                });
                break;
            case 'market':
                line=c.hour()>=5&&c.hour()<9?'The auction is in full cry. Sabri bids with one finger without breaking his conversation.':'“Come at dawn if you want fish. If you want a boat, try me again when you know what you’re looking for.”';break;
            case 'hotel':
                line='“No charge for the chair in the lobby. You may have to move the cat.”';
                for(const [title,h] of [['Rest until morning.',7],['Rest until evening.',19]])add(title,()=>{c.wait(h);c.say('Hotel Azur',h===7?'The shutters rattle. A market cart is rolling past.':'One by one the tram windows fill with light.');});break;
            case 'catacombs':line='“The lower galleries are sealed. Listen. When a tram goes by, you can hear it all the way over at the pillar.”';break;
            case 'pillar':line='“We open at eight and lock up at four. That rubbing you have looks like the west gallery.”';break;
            case 'train':line='“First time in town? The tram goes to the harbour. Catch it just east of the entrance.”';break;
            case 'bus':line=f.ch3_complete?'“Saved your seat. Your bag’s already on the list.”':'“We go east when you have a destination. Until then, the city tram runs both ways.”';break;
        }
        AlexPress.offer(c,id,add);
        c.say(p.who,line,opts.length?[...opts,['Head back.',()=>{}]]:undefined);
    }
    return {visit};
})();
