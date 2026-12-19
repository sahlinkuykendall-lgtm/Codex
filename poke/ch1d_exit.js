// Port Said • the deck, the first edition and the 04:40 departure.
// Embargo, photo rights and custody are separate. The editor cannot spend
// Magdy's pictures, even when the reporter has a copy for verification.
Object.assign(ITEM_INFO,{
    'Magdy’s negatives':{key:1,desc:'Uncut film. The terminal clock, the white van, then three faces. Permission to show the van and clock only. Keep the rest under seal.'},
    'Miriam’s note':{key:1,desc:'“Father Bishoy, El-Fishawy, Thursday. Ask him who paid for the fifth fare.” The paper is folded through the seam of the green scarf.'},
    'Shipping carbon':{key:1,desc:'VSSU 417882. Twelve cases on loan. Final storage in the Geneva freeport.'},
    'Kern’s card':{key:1,desc:'Dieter Kern, Foundation logistics. On the back, the number to ring for a car to Cairo.'}
});
function c1dChapterEnd(){
    const f=Story.s.flags;
    const first=!f.ch1_complete;
    if(first){
        sflag('ch1_complete',true);
        for(const t of [...Story.s.tasks])if(!t.done&&/^c1d_(?!sq_)/.test(t.id))taskDone(t.id);
        Story.s.clock=CLOCK_END;
        Cairo.freeze();
    }
    const h=f.c1_handoff||f;
    const lines=[
        {quiet:'You left on the first train. Claire has an empty column to fill. Nobody in Geneva knows what you took.',
         legal:'Your name is on the first dispatch. Dr. Amira Sayed is expecting you. The duty officer made a second call after yours.',
         deal:'Kern paid 5,000 EGP. A Foundation driver has your name on his board. You owe Vasse an interview.'}[h.c1_exit],
        h.ch1d_magdy_paid?'Magdy was paid. His negatives are in your camera bag, under his conditions.':'Magdy kept the negatives. He has other buyers.',
        h.c1d_watch==='hide'?'Inside the container you heard the inspector count the seals.':h.c1d_photo?'Your frame from the crane places Lena beside the van.':'You saw the inspection from above. Your notebook has the time.',
        h.c1d_crate_photo?'Your photograph puts the thirteenth case beside a list of twelve.':'You copied the twelve numbers and made a rubbing of the thirteenth.',
        ...PortSide.summary()
    ];
    if(first){
        Story.s.portSummary=lines.filter(Boolean);
        if(!Game.save())lines.push('Storage unavailable. Continue to Cairo without closing the game.');
    }
    EndCard.show('END OF CHAPTER ONE','PORT SAID   /   THE THIRTEENTH CASE',first?lines.filter(Boolean):Story.s.portSummary||lines.filter(Boolean),
        'Thursday, El-Fishawy. Find Father Bishoy and ask about the fifth fare. Press C for Cairo.');
    EndCard.sel=2;
}
function c1dPayStringer(paid){
    if(sflag('ch1d_magdy_paid')!==undefined)return;
    const fee=sflag('c1d_rate')||500;
    sflag('ch1d_magdy_paid',paid);
    if(paid){
        if(money()>=fee)storyPay(-fee,'Magdy Hanna, photographer');
        else{ sflag('c1d_wire',true);storyMessage('Claire','Paris has wired his fee. The bank wants a signature. His will do.'); }
        rel('magdy',15,true);pocket('Magdy’s negatives',1,true);
        storyFile('magdy','The other camera','Magdy caught Lena, her team and the clock in a single roll. Show the clock and van only. The full strip stays sealed.');
    }else{
        rel('magdy',-25);
        storyFile('magdy','Film withheld','Magdy took the roll with him. I have no rights to it and no say in who buys it.');
    }
    taskDone('c1d_deck');
    task('c1d_leave','Cross back on the free ferry. Choose how to reach Cairo at the station ticket desk.');
    Story.s.track='c1d_leave';
}
scene('c1d_deck',{
    speaker:'Magdy Hanna',
    text:()=>sflag('ch1d_magdy_paid')!==undefined?'“The first train. You still have time.”':
        'A man waves his cap on the far side of a bread van. Magdy. He has a roll of film in his fist.\n\n“From the pilots’ launch. Brandt, both men and the clock behind them. Even the minute hand.” He starts to grin. “I had to stand in a bucket.”\n\nHe takes a folded receipt from his pocket. “We agreed on '+(sflag('c1d_rate')||500)+'.”',
    get choices(){
        if(sflag('ch1d_magdy_paid')!==undefined)return [{text:'Go ashore.',onSelect:c1dLand}];
        const fee=sflag('c1d_rate')||500;
        return [
            {text:money()>=fee?'Pay the agreed '+fee+' EGP.':'Call Claire. Have Paris wire his full fee.',onSelect:()=>c1dPayStringer(true),nextScene:'c1d_receipt'},
            {text:'Refuse to pay. Let him sell the pictures.',onSelect:()=>c1dPayStringer(false),nextScene:'c1d_receipt'}
        ];
    }
});
scene('c1d_receipt',{
    speaker:'Magdy Hanna',
    text:()=>sflag('ch1d_magdy_paid')?
        'He slides the film into a tin. “If you show anyone, crop it to the van and the clock. A face in the glass could cost my cousin his job.”'+(sflag('c1d_rate')===300?' He taps the receipt. “And when you run the story, I can sell my own pictures. Remember?”':'')+
        (sflag('c1d_wedding')?'\n\n“By the way. The bride asked for you by name.”':''):
        'He smooths the receipt on his knee. “You could have told me before I climbed down to the launch.” He dials a number. A voice answers before the first ring ends. “How much for an exclusive?”',
    choices:[{text:'Step into the crowd at Port Fouad.',onSelect:c1dLand}]
});
function c1dLand(){
    Game.fadeTo(()=>{
        const p=Game.player;[p.x,p.y]=PSF.e.map(v=>v*TILE);p.dir=DIR.right;
        Game.enter(Game.maps.ch1);Game.save();
        storyMessage('Claire','Magdy says you made the boat. Ring me from the station before the first train. I need to know what I can print.');
        Toast.show('Port Fouad   /   Cross back to the station when you’re ready.',6);
    });
}
STORY_SCRIPTS.c1d_train='c1d_train';
STORY_SCRIPTS.c1d_deck='c1d_deck';
scene('c1d_train',{
    speaker:()=>sflag('ch1_complete')?'Ticket clerk':sflag('ch1d_magdy_paid')===undefined?'Ticket clerk':'Claire Fontaine',
    text:()=>sflag('ch1_complete')?'“You have a ticket already. Here. You left the little part with the seat number.”':
        sflag('ch1d_magdy_paid')===undefined?'“Cairo? First departure at 04:40. The ticket window stays open all night.”':
        '“I have room on page three for a hundred words.” You hear Claire rubbing out a pencil mark. “Or I can give the space to the election desk. I need to know now.”\n\nYou have a paid return ticket, Dr. Sayed’s number and the card Kern left beneath his cup.',
    get choices(){
        if(sflag('ch1_complete'))return [{text:'Review the departure.',onSelect:c1dChapterEnd},{text:'Keep exploring.'}];
        if(sflag('ch1d_magdy_paid')===undefined)return [{text:'Leave the ticket window.'}];
        return [
            {text:'Take the train quietly. Give up the column.',nextScene:'c1d_quiet'},
            {text:'File a short dispatch and call the Ministry.',nextScene:'c1d_legal'},
            {text:'Accept Kern’s car and the Vasse interview.',nextScene:'c1d_deal'},
            {text:'Stay in Port Said a little longer.'}
        ];
    }
});
for(const [exit,who,text,go] of [
    ['quiet','Claire Fontaine','“You call me at this hour with a book in your bag and all I get is a train timetable?”\n\nThere is a long click. You think she’s gone. Then, very quietly, “Send me the carriage number. Just me.”','Board the train without filing.'],
    ['legal','Dr. Amira Sayed','Claire reads your headline back. “A Swiss foundation’s diplomatic crates.” Your name will run under it. She has cut the exact row and every detail that could identify a worker.\n\nAmira picks up on the second ring. “Bring it to me yourself. If anyone offers to collect it, ask them to put me on the phone.”','Send the dispatch and take the train.'],
    ['deal','Dieter Kern','“Five thousand for the interview. Your editor is welcome to listen in.”\n\nYou can hear Claire on the other line. “If you take his money, I put that in the very first paragraph.”\n\nThe book fits under the false bottom of the camera bag. A white car pulls up at the station.','Take the fee and get into the car.']
]){
    scene('c1d_'+exit,{speaker:who,text,choices:[
        {text:go,onSelect:()=>{
            if(sflag('ch1_complete'))return;
            sflag('c1_exit',exit);
            if(exit==='legal'){
                rel('amira',15,true);rep('ministry',10,true);sflag('c1d_teaser',true);
                storyFile('teaser','First edition','A Swiss foundation’s diplomatic crates. A short dispatch with my byline. No names from the night shift.');
                storyMessage('Dr. Sayed','Bring the book yourself. Do not send a scan.');
            }else if(exit==='deal'){
                sflag('c1d_interview',true);storyPay(5000,'Vasse interview fee');rep('vasse',10,true);
                storyFile('fee','Disclosure','Kern paid 5,000 pounds and provided the car. Disclose both when the interview runs.');
            }else{Story.s.heat=0;rel('claire',-5,true);}
            c1dChapterEnd();
        }},
        {text:'Wait. Call Claire back.',nextScene:'c1d_train'}
    ]});
}
TASK_TARGETS.c1d_leave=()=>Game.map.key==='INT_FERRY1D'?'c1d_ferrye':Game.outdoorPos()[0]>=70*TILE?'c1d_ferrye':{room:'INT_STATION1D',id:'c1d_train',out:'c1d_station'};
