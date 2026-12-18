// A place at the fire. The player can earn a personal alibi, lose it by
// putting a witness on the spot, or come back with a correction. No part
// of the gate, store, or departure depends on obtaining this testimony.
const GizaMemory = (() => {
    const f = () => Story.s.flags;
    const clue = a => a.trace_copy || a.trace_print || a.porter_spoke || a.night_safe || a.night_file || a.incident_example;
    const doubtful = a => a.memory_tale === 'scarf' && !a.memory_correction;
    const rebuttal = a => a.hana_miriam || a.memory_hana || a.farouk_car || a.salon_visit ||
        a.night_sheet || a.trace_copy || a.incident_example || hasItem('The Codex');
    // Existing favours matter, even for a player who skips the new scene.
    // A correction can clear the record. Trust still takes a separate act.
    function cover(){
        const a=f();
        if(a.memory_amends) return true;
        if(a.memory_word==='bluff'||a.memory_turn==='press'||doubtful(a)) return false;
        const ally=a.porter_spoke==='private'||a.night_adel||a.night_truce==='shared';
        if(a.memory_turn==='shield'||(a.memory_word==='private' && a.memory_turn==='listen')) return true;
        return !!(ally && (c1aHelped() || a.memory_foreman==='seal'));
    }
    function extend(key,choices) {
        const a=f();
        if(a.ch1_complete) return;
        // Insert immediately above Leave. Never replace an existing choice
        // or mutate the scene definition shared by different saves.
        const add=(text,nextScene)=>choices.splice(Math.max(0, choices.length-1),0,{text,nextScene});
        switch(key){
        case 'rest_brazier':
        case 'c1a_ladder':
            if(!a.memory_word && clue(a)) add(a.trace_copy?'Ask Adel about the copied signature.':
                a.trace_print?'Show Adel the heel print.':'Ask Adel about the last bus.','memory_open');
            else if(a.memory_correction && !a.memory_amends)
                add('Put the correction in Adel’s hands.','memory_apology');
            break;
        case 'c1a_payday':
            if(doubtful(a) && rebuttal(a)) add('Challenge Hassan’s account of the bus.','memory_catch');
            break;
        case 'c1a_hana':
            if(a.memory_tale && !a.memory_hana) add(doubtful(a)?'“Was Miriam wearing her scarf?”':'Tell Hana about the upturned glass.','memory_hana');
            break;
        case 'c1a_lindqvist':
            if(a.memory_tale && !a.memory_peter) add(a.memory_word==='bluff'?'“Have you heard from Adel?”':
                '“How many seats did you pay for?”','memory_peter');
            break;
        case 'c1a_rais':
            if(a.memory_tale && !a.memory_foreman) add('“What have you heard about the fifth seat?”','memory_rais');
            break;
        }
    }

    // The hook into the interruption is opt-in. Only a fully revealed set of
    // answers counts down. Silence follows the same path as an explicit pass.
    const seconds=10;
    function tick(dt,I) {
        // Escape normally chooses the last reply. Here that would start
        // the timed version even though the player never opted into it.
        if(Story.cur==='memory_break' && Dlg.choosing() && I.back && !I.ok){
            Dlg.csel=0;
            I.ok=true;
        }
        if(Story.cur==='memory_live' && Dlg.choosing() && Dlg.ct+dt>=seconds &&
           !I.up && !I.down && !I.ok && !I.back) I.back=true;
    }
    function clock(){
        return Story.cur==='memory_live' && Dlg.choosing()?Math.max(0,seconds-Dlg.ct):null;
    }

    // An aside is a silent reaction by somebody already present in the scene.
    // Remembered choices also colour later answers in the ordinary hubs.
    function bearing(speaker,base){
        const a=f(), scene=Story.cur;
        if(scene==='memory_catch') return Dlg.page?'sad':'uneasy';
        if(scene==='memory_break') return a.memory_word==='private'?'warm':a.memory_word==='bluff'?'surprised':'guarded';
        if(scene==='memory_scarf') return 'guarded';
        if(scene==='memory_glass'||scene==='memory_watch') return cover()?'warm':'neutral';
        if(scene==='memory_live'||scene==='memory_wait') return a.memory_word==='bluff'?'angry':'doubtful';
        if(scene==='memory_hana') return doubtful(a)?'surprised':'warm';
        if(scene==='memory_peter') return a.memory_word==='bluff'?'angry':'uneasy';
        if(scene==='memory_apology') return 'uneasy';
        if(base!=='neutral') return base;
        if(speaker==='Adel' || speaker==='Hassan'){
            if(doubtful(a))return speaker==='Adel'?'uneasy':'guarded';
            if(cover())return 'warm';
        }
        if(speaker==='Hana' && relGet('hana')>=15) return 'warm';
        if(speaker==='Dr. Lindqvist' && (a.memory_peter==='silent' || relGet('lindqvist')<0))return 'guarded';
        if(speaker==='Rais Abdallah') return a.payroll==='delayed'?'doubtful':cover()?'warm':base;
        return base;
    }
    function witness(){
        const a=f();
        switch(Story.cur){
        case 'memory_break':return ['Hassan',a.memory_word==='bluff'?'angry':'doubtful'];
        case 'memory_wait':
        case 'memory_live':return ['Adel',Dlg.choosing() && Dlg.csel===1?'surprised':'uneasy'];
        case 'memory_glass':return ['Adel',cover()?'warm':'neutral'];
        case 'memory_scarf':return ['Adel','guarded'];
        case 'memory_watch':return ['Hassan',cover()?'warm':'doubtful'];
        }
    }
    function word(v){
        if(f().memory_word) return;
        sflag('memory_word',v);
        rel('workmen',v==='private'?3:v==='bluff'?-5:1,true);
    }
    scene('memory_open',{
        speaker:'Adel',
        text:()=>{
            const a=f();
            const clue=a.trace_copy?'Adel holds the two signatures to the firelight. "You can see the same little shake, even here."':
                a.trace_print?'Adel turns his shoe over. A palm leaf on the heel. "Whole camp buys from the same stall."':
                '"The night Doctor Miriam left? I took the tea out to the bus."';
            const trust=a.night_adel?'He flexes the hand you saved. ':a.porter_spoke==='private'?'He glances at your notebook. "Same terms?"\n\n':'';
            return clue+'\n\n'+trust+'"I can tell you what went on that bus. What will you write beside it?"';
        },
        choices:[
            {text:'“No names. I promise.”',onSelect:()=>word('private'),nextScene:'memory_break'},
            {text:'“May I quote you?”',onSelect:()=>word('public'),nextScene:'memory_break'},
            {text:'“Peter told me who signed.” (Lie)',onSelect:()=>word('bluff'),nextScene:'memory_break'},
            {text:'Close the notebook for now.'}
        ]
    });
    scene('memory_break',{
        speaker:'Adel',
        text:()=>{
            const lead={private:'"Good." Adel sits down beside you.',public:'"Write that I washed the glasses. That much I’ll sign."',
                bluff:'"He gave you a name?" He glances across the fire. "Hassan, listen to this."'}[f().memory_word];
            return lead+'\n\n"Four teas for the passengers. The driver takes his in a flask. The fifth glass was for—"\n\nHassan cuts in.';
        },
        choices:[
            {text:'Hear him out. No time limit.',nextScene:'memory_wait'},
            {text:'Catch the pause. 10 s to answer.',nextScene:'memory_live'}
        ]
    });
    function turn(mode){
        const a=f();
        if(a.memory_turn) return;
        sflag('memory_turn',mode);
        // Even a well-meant interruption reads as pressure after a bluff.
        const lie=a.memory_word==='bluff' || mode==='press';
        sflag('memory_tale',lie?'scarf':'glass');
        rel('workmen',lie?-5:mode==='shield'?6:3,true);
        storyNote('The fifth glass',lie?
            'Hassan says he helped Miriam onto the bus in her green scarf. I should check with Hana before I repeat that.':
            'The crew turned a glass upside down to reserve a place. They sent four teas out to the passengers and one empty glass. What did they keep the seat for?');
        startDialogue(lie?'memory_scarf':'memory_glass');
    }
    for(const key of ['memory_live','memory_wait']) scene(key,{
        speaker:'Hassan',
        text:()=>f().memory_word==='bluff'?
            '"Peter named somebody? Funny. I’ve just come from his trailer. You want to know who got on that bus?"':
            '"Leave Adel out of this. I was there. I can tell you who got on board."',
        choices:[
            {text:'“Nobody’s writing his name.”',onSelect:()=>turn('shield')},
            {text:'“Then sign for him.”',onSelect:()=>turn('press')},
            {text:'Stay silent.',onSelect:()=>turn('listen')}
        ]
    });
    scene('memory_glass',{
        speaker:'Hassan',
        text:()=> (f().memory_turn==='shield'? 'Hassan waits for you to put the pencil down.':'The fire spits. You wait. Hassan sits back on his heels.')+
            '\n\n"Try this. You go off to wash your hands." He turns a glass upside down on the bench. "I put that where you sat. Nobody takes your place."\n\n"Four teas. One empty glass. She paid for us to keep a space."',
        choices:[{text:'Leave the glass where it is.',nextScene:'memory_watch'}]
    });
    scene('memory_watch',{
        speaker:'Adel',
        text:()=> f().bluff_help?'"The watch already rang once. Don’t make us improvise a second time."':
            cover()?'"If a watchman asks where you’ve been, we were here working on my knots. All evening."':
            '"Put down what you saw with your own eyes. And leave me room to put my feet up."',
        choices:[{text:'Thank him.'}]
    });
    scene('memory_scarf',{
        speaker:'Hassan',
        text:'"Doctor Miriam. I helped her up myself. She had her green scarf on. You can quote me."\n\nAdel tightens a knot until the cord creaks.',
        choices:[{text:'Write down exactly what Hassan said.'}]
    });
    scene('memory_hana',{
        speaker:'Hana',
        text:()=>{
            const a=f();
            if(doubtful(a)) return '"Green? The one I mended for her?" Hana lays her brush across the bowl. "I saw her leave the store without it. Ask Hassan who he’s trying to keep out of your book."';
            if(a.incident_example) return '"That blue case you saw tonight has travelled first class for years. We used to put it by the window, so the lenses could enjoy the view."';
            if(a.trace_guess==='person') return '"You still think she got on? She could have. All we know is someone saved her a seat."';
            if(a.salon_visit) return '"Seventeen. You know what I used to send on that seat? Slides. One bad bump in the luggage rack and that’s a whole season gone."';
            return '"She used to buy the next seat for my slides. The first time I laughed at her. By Cairo I’d slept three hours with my head resting on that box."';
        },
        choices:[{text:'Leave her to her work.',onSelect:()=>{
            if(f().memory_hana) return;
            c1aMetHana(); sflag('memory_hana',true); rel('hana',3,true);
            if(doubtful(f())) storyNote('The scarf on the bus','Hana saw Miriam leave the store without the scarf. I can ask Hassan about that by the fire.');
        }}]
    });
    scene('memory_peter',{
        speaker:'Dr. Lindqvist',
        text:()=>f().memory_word==='bluff'?
            '"He came to ask why I’d sold him out. What in God’s name did you tell him?"':
            f().memory_word==='private'?
            '"The driver wrote down five. A man came to me asking if you keep your word." He folds his spectacles. "What shall I say?"':
            '"Five fares. Everybody at the fire knows you’re asking. I hear I’m next on your list."',
        get choices(){
            const a=f(),bluff=a.memory_word==='bluff';
            const answer=(v,d)=>()=>{
                if(f().memory_peter)return;
                c1aMetLq(); sflag('memory_peter',v); rel('lindqvist',d,true);
                if(v==='admit') storyNote('A name borrowed','I told Peter I’d used his name. He agreed to tell Hassan he hadn’t given anyone up.');
            };
            return [
                {text:bluff?'“I used your name. I’m sorry.”':'“Only the seat count is going in.”',
                    onSelect:answer(bluff?'admit':'count',bluff?-2:4)},
                {text:'Leave him to wonder.',onSelect:answer('silent',bluff?-9:-2)}
            ];
        }
    });
    scene('memory_catch',{
        speaker:'Hassan',
        text:()=>{
            const a=f();
            const reason=(a.hana_miriam||a.memory_hana)?'You repeat what Hana saw at the find store.':
                hasItem('The Codex')?'You lift one corner of the green scarf.':
                a.salon_visit?'You tell him what Safiya saw at the last stop.':
                a.farouk_car?'You describe the car Farouk saw.':
                a.night_sheet?'You set the instructions for the empty seat beside his tea.':
                a.incident_example?'You describe the seat bought for a blue lens case tonight.':
                'You line up the two signatures. One tremor, twice.';
            return reason+'\n\n"I made it up." He looks at the fire. "Give a stranger one name and they stop asking for another."\n\n"Adel took out four teas. One glass upside down to hold a place. That’s all we saw."';
        },
        choices:[
            {text:'Strike out the line. Write his correction.',onSelect:()=>{
                if(f().memory_correction)return;
                sflag('memory_correction',true); rel('workmen',2,true);
                storyNote('The fifth glass','Hassan withdrew the story about Miriam boarding the bus. Four hot teas and an upturned glass to hold a place. I can show Adel the corrected page.');
            }},
            {text:'Keep the original account for now.'}
        ]
    });
    scene('memory_apology',{
        speaker:'Adel',
        text:()=> f().memory_peter==='admit'?'"Peter called. I heard what you told him." Adel reads your correction twice. "You still have a copy?"':
            '"People see my name on that page, and the next season I turn up for work, they say they’re full."',
        choices:[
            {text:'Give him the original. Keep no names.',onSelect:()=>{
                if(f().memory_amends)return;
                sflag('memory_amends',true);rel('workmen',7,true);
                storyNote('A clean page','Adel has the only page with names on it.'+(f().bluff_help?' The crew already vouched for me once.':' He’ll vouch for me if a watchman calls the fire.'));
                startDialogue('memory_watch');
            }},
            {text:'Keep both accounts.'}
        ]
    });
    scene('memory_rais',{
        speaker:'Rais Abdallah',
        text:()=>doubtful(f())?'"There are three versions going round the fire already. In one of them I drove the bus."':
            cover()?'"The men say you know how to listen. We get a lot of doctors here. That’s rarer than you’d think."':
            '"I know who’s been asking. People carry words round here faster than tea."',
        choices:[
            {text:'“Keep the names by the fire.”',onSelect:()=>{
                if(f().memory_foreman)return;
                sflag('memory_foreman','seal');rel('abdallah',4,true);
            }},
            {text:'Let him change the subject.'}
        ]
    });
    function departure(lines){
        const a=f();
        if(a.memory_amends) lines.push('Adel kept the page. The correction travels with you, without his name.');
        else if(a.memory_correction) lines.push('Hassan took back the story of the green scarf on the bus.');
        else if(doubtful(a)) lines.push('Your notes put a woman in a green scarf aboard the bus. You have Hassan’s word for it.');
        else if(a.memory_tale) lines.push('Four teas and one upturned glass. Someone kept a place on that bus.');
    }
    return {extend,cover,tick,clock,departure,bearing,witness};
})();
