// The night shift. Only explicit interactions open scenes, spend time or
// change relationships. Overheard lines never take control or interrupt a scene.
// Keep the cast's original jobs, targets and dialogue choices.
const GizaSocial = (() => {
    const {min,max,round,sin,floor} = Math;
    const flags = () => Story.s.flags;
    const live = () => area().giza && !sflag('ch1_complete');
    const paid = f => f.payroll === 'paid' || f.payroll === 'confronted';
    let cast, voices, talking, silence;

    // Pick the visitor once per playthrough. Restores use the saved draw.
    // Even a roll with no visitor leaves the night cook and the meal.
    const visitors = ['projectionist', 'drummer', 'driver', 'empty'];
    function memory() {
        const f = flags();
        if (!f.night_social) f.night_social = {guest: visitors[floor(Math.random()*visitors.length)], heard:{}};
        return f.night_social;
    }
    function prepare(m) {
        GizaShifts.prepare(m);
        cast = {};
        for (const e of m.people) {
            if (e.id) cast[e.id]=e;
            if (e.script) cast[e.script]=e;
        }
        memory();
    }
    const violet = ['#cf9cac','#914e71','#592e58'];
    const sea = ['#64beb6','#2d8b8b','#225666'];
    const outfits = {
        cook: ['Dalia', {skin:3,top:CLOTH.linen,legs:CLOTH.nile,head:'hijab',headCol:sea,topKind:'tunic',shoe:'#5b3835'}],
        projectionist: ['Warda', {skin:2,top:sea,topKind:'jacket',legs:CLOTH.grey,head:'hijab',headCol:violet,face:'glasses',shoe:'#29243a'}],
        drummer: ['Aziz', {skin:3,robe:violet,head:'skullcap',headCol:CLOTH.sand,face:'tache',shoe:'#432c36'}],
        driver: ['Maher', {skin:2,top:CLOTH.olive,legs:CLOTH.brown,head:'cap',headCol:CLOTH.red,face:'beard',shoe:'#422642'}],
    };
    function diner(m, role, x) {
        const id='night_'+role;
        let e=m.people.find(q=>q.id === id);
        if (!e) {
            const [label,look]=outfits[role];
            LOOKS[id]=look; CAST[id]=id;
            // Sit on the footprint of the front bench. No new solid tiles.
            e=World.addEnt(m,{id, label, script:id, x,y:154,sortY:157,w:0,d:0,ghost:true,
                person:{sheet:personSheet(look),dir:DIR.down,frame:0,action:'carry'}});
            m.people.push(e);
        }
        e.gone=false;
        return e;
    }
    function enter(m) {
        GizaShifts.sync(m);
        talking=null; silence=.55;
        voices={};
        if (!live()) return;
        // Game.restore replaces the freshly prepared story before Game.enter.
        const v=memory();
        if (m.outdoor) {
            voices={y:cast.c1a_runner,h:cast.c1a_payday,a:cast.c1a_ladder,s:cast.c1a_saber,
                r:cast.tariq_talk,f:cast.c1a_farouk,l:cast.c1a_lindqvist,n:cast.c1a_hana,u:cast.c1a_hamid};
        } else if (m.key==='INT_MESS') {
            voices.c=diner(m,'cook',124);
            // A visit in progress lasts until you leave. Don't make people
            // disappear in the middle of a line when the clock passes 01:30.
            for (const e of m.people) if(visitors.some(k=>e.id==='night_'+k)) e.gone=true;
            if (Story.s.clock < 25*60+30 && outfits[v.guest]) voices.v=diner(m,v.guest,251);
        }
    }
    // Compose with the existing dynamic scene, including its original leave
    // option. Opening an old save after leaving Giza retains the base script.
    function join(key, extra, aside) {
        const sc=STORY[key], baseText=sc.text, options=Object.getOwnPropertyDescriptor(sc,'choices');
        if(aside) sc.text=()=>{
            const line=typeof baseText==='function' ? baseText() : baseText;
            const more=live() && aside(flags());
            return more ? line+'\n\n'+more : line;
        };
        if(extra) Object.defineProperty(sc,'choices',{configurable:true,get(){
            const list=(options.get ? options.get.call(sc) : options.value).slice();
            if (live()) list.splice(max(0,list.length-1),0,...extra(flags()));
            return list;
        }});
    }
    const choice=(text,nextScene,onSelect)=>({text,nextScene,onSelect});
    const leave=text=>choice(text);
    const aid=f=>f.night_adel && f.injured && !f.night_returned;
    const help=()=>choice('Ask Adel to call the medic.','night_medic');
    const burns=()=>choice('“Adel, let me take that rope.”','night_blister');
    const dispute=()=>choice('“Who’s that bowl for?”','night_rations');
    const fireMenu=f=>{
        const list=[];
        if(aid(f)) list.push(help());
        if(!f.night_adel) list.push(burns());
        if(!f.night_truce) list.push(dispute());
        if(!f.night_story) list.push(choice('Stay for a story. (5 min)','night_story'));
        return list;
    };
    join('rest_brazier',f=>fireMenu(f).length?[choice('Pull up a chair with the crew.','night_circle')]:[],
        f=>!f.night_truce?'Two men have hold of the same covered dish. Neither will let go.':'');
    join('c1a_payday',f=>f.night_truce?[]:[dispute()],f=>f.night_truce==='reported'?
        'He picks up his bowl and moves one seat along. There’s room beside him. He puts his coat there.':
        f.night_truce==='shared'?'Hassan slides the better half of the loaf your way.':'');
    join('c1a_ladder',f=>!f.night_adel?[burns()]:aid(f)?[help()]:[],f=>f.night_adel==='relief'?
        '“First night in a month I’ve had both hands free. I rang my mother.”':f.night_adel?'He raises his bandaged hand in greeting.':'');
    join('c1a_runner',null,f=>f.night_table==='gave'?'“Dalia sent me with that bowl of yours. I had to take a spoon round too. Not a scrap left.”':'');
    join('c1a_saber',null,f=>f.night_spotted && f.night_truce==='reported'?
        '“Someone saw you too, Doctor.” Saber turns the glasses over, one by one. “Funny what gets passed round.”':
        f.night_table==='joined'&&f.night_school?'“Dalia told you the story about the chair? Wait till you hear Hassan’s version.”':'');
    scene('night_circle',{
        speaker:'Younes',
        text:()=>sflag('night_blackout')?'“Here. Shuffle round a bit. Doctor, that’s my knee.”':
            'Younes nudges a chair into the sand until all four feet sit level. “That took me half the night the first time.”',
        get choices(){return [...fireMenu(flags()),leave('Get back to work.')];},
    });
    scene('night_blister',{
        speaker:'Adel',
        text:'The coil slips. Adel tries to catch it against his chest. A red line has opened across his palm.\n\n“I’ve got six more loads. If I go to the first-aid tent they’ll put someone else on the sheet.”',
        choices:[
            choice('“Keep your place. I’ll cover the last six.” (10 min)','night_relief',()=>assist('relief')),
            choice('Call the medic over. Have Younes witness the shift.','night_dressing',()=>assist('aid')),
            leave('Give him some space.'),
        ],
    });
    function assist(kind){
        if(sflag('night_adel')) return;
        sflag('night_adel',kind);
        rel('workmen',kind==='relief'?6:3,true);
        if(kind==='relief') { clockAdvance(10); skillXP('excavation',12); }
        else skillXP('firstAid',10);
        storyNote('Six loads',kind==='relief'?'I took Adel’s last six loads so he could see the medic.':'Younes witnessed Adel’s shift. The medic came to the fire.');
    }
    scene('night_relief',{speaker:'Adel',text:'The last basket comes up with a single stone inside. Someone has drawn two eyes on it.\n\n“Foreman,” Adel says. “He likes to supervise the last one himself.” He shows you the clean dressing. “If you get hurt out here, you come to me.”',choices:[leave('Hand the foreman back.')]});
    scene('night_dressing',{speaker:'Younes',text:'Younes puts the duplicate on the seat beside Adel. “Forty men started. Forty men get paid.” The medic waves you over. “If you get into trouble, tell Adel. He knows where I am.”',choices:[leave('Leave them to it.')]});
    scene('night_medic',{speaker:'Adel',text:'“That doctor who helped with the last six loads,” Adel says into his radio. A voice answers, “I remember.”\n\nIt takes the medic five minutes to get you back on your feet. Adel keeps watch over your bag.',choices:[choice('Thank them both. (5 min)',null,()=>{
        if(!aid(flags())) return;
        sflag('night_returned',true); clockAdvance(5); healInjury('the crew medic came to the fire');
    })]});
    scene('night_rations',{speaker:'Hassan',text:()=> '“It’s for the man on the pump.”\n\nYounes has the other handle. “The porter’s got to eat too. He missed the first sitting.”\n\n'+
        (paid(flags())?'“We just got paid and I’m still arguing over an onion.”':'“Eleven days on credit. The kitchen will give us one more bowl.”'),
        choices:[
            choice('“Split it. I’ll go halves on my bread too.”','night_share',()=>settle('shared')),
            choice('Give the foreman both names. Let him decide.','night_report',()=>settle('reported')),
            leave('Stay out of it.'),
        ],
    });
    function settle(how){
        if(sflag('night_truce')) return;
        sflag('night_truce',how); rel('workmen',how==='shared'?5:-4,true);
        storyNote('The last bowl',how==='shared'?'Younes took half to the pump. Hassan saved half for the porter. Dalia sets a place for us in the mess tent.':'I gave the foreman both names. The kitchen has to keep a list now.');
    }
    scene('night_share',{speaker:'Younes',text:'The two men count out chickpeas with exaggerated care. Then each sneaks an extra one onto the other plate.\n\n“Dalia’s got a place for you in the mess tent. The green tent north of here. Tell her I won.”',choices:[leave('“You both won.”')]});
    scene('night_report',{speaker:'Hassan',text:'The foreman cuts the bread in two and writes down both names. “Sign for it from now on.”\n\nHassan waits until he goes. “Next time just ask for the knife.”',choices:[leave('Stand up.')]});
    scene('night_story',{speaker:'Hassan',text:'“Miriam bought us six folding chairs. First day we lost one. Next day another. By Friday there was nowhere to sit.”\n\nAcross the fire, Younes starts to laugh. “Tell the doctor who you accused.”',choices:[
        choice('“Was it Younes?”','night_chair',()=>{if(!sflag('night_story')){sflag('night_story',true);clockAdvance(5);}}),
    ]});
    scene('night_chair',{speaker:'Hassan',text:'“I made him open the back of the van. Empty. Then I saw Miriam with a chair under each arm.”\n\n“She’d set up a school behind the mess tent. Six of us passed the reading test that year. Younes still makes me read every delivery receipt out loud.”',choices:[leave('Share the last of the tea.')]});

    // The mess has a separate place at the table. Bread, tea, the newspaper
    // and Hamid's paid supper keep their existing schedules and effects.
    const trusted = f => f.night_truce !== 'reported' && (f.night_truce==='shared' || f.night_adel || f.night_table==='gave');
    function cookLine(f) {
        if(f.night_blackout) return '“Sit by me. We’ll count the spoons when the lights come back.”';
        if(f.night_spotted && !f.night_answer) return '“I heard they saw you. The first man said you were looking for a key. By the time the bread arrived you’d stolen the whole door.”';
        if(f.night_truce==='reported') return 'Dalia opens the register. “Name and shift, please. The same as everybody else, Doctor.”';
        if(f.night_table==='gave') return '“The late shift sent this back.” Dalia puts an empty bowl in front of you. Somebody has washed it till it shines.';
        if(f.night_table==='joined') return '“Same seat as before?” She taps the bench twice with the back of her spoon.';
        if(f.night_truce==='shared') return '“Younes says he won. That’s interesting. Hassan told me exactly the same thing.”';
        return '“Dalia. I feed the night shift. The other cook thinks two kilos of onions is plenty. I keep a sack under the bench.”';
    }
    scene('night_cook',{
        speaker:'Dalia',text:()=>cookLine(flags()),
        get choices(){
            const f=flags(), a=[];
            if(f.night_spotted && !f.night_answer) a.push(choice('“What else have you heard?”','night_rumour'));
            if(!f.night_table) {
                a.push(choice('Sit down for supper. (10 min)','night_meal',()=>sup('joined')));
                a.push(choice('“Send mine to the last shift.”','night_extra',()=>sup('gave')));
            }
            if(f.night_story && !f.night_school) a.push(choice('Ask about Miriam’s six chairs.','night_school'));
            if(trusted(f) && !f.night_pack) a.push(choice('“Could I take something for the road?”','night_pack'));
            a.push(leave('Wish her a quiet night.'));
            return a;
        },
    });
    function sup(how){
        if(sflag('night_table')) return;
        sflag('night_table',how);
        if(how==='joined') {clockAdvance(10); eat(48);drink(25);rel('workmen',2,true);}
        else rel('workmen',5,true);
    }
    scene('night_meal',{speaker:'Dalia',text:()=>{
        const g=voices.v;
        return 'She breaks a loaf in two. You both scoop up the beans from the edges and save the egg in the middle for last.\n\n'+
            (g ? g.label+' reaches for the salt and knocks a spoon to the floor. “That’s the third one.”' :
                '“It was Miriam who taught me that. The egg at the end. You think I’d have listened to her about cooking?”');
    },choices:[leave('Help her clear the dishes.')]});
    scene('night_extra',{speaker:'Dalia',text:'“All that way with an empty stomach?” She calls Younes before you can change your mind. “The doctor’s got a delivery for you.”',choices:[leave('Put the lid on tight.')]});
    scene('night_pack',{speaker:'Dalia',text:'“Here. Take two. There’s always somebody walking farther.”',choices:[
        choice('Put two dates in your bag.',null,()=>{if(!sflag('night_pack')&&trusted(flags())){sflag('night_pack',true);pocket('Dates',2);}}),
    ]});
    scene('night_school',{speaker:'Dalia',text:'“Hassan tells everybody Miriam took the chairs. She borrowed five. He took the sixth.”\n\nShe opens a folded napkin. The first menu he ever wrote, in a hand that gets smaller as it gets closer to the edge.',choices:[
        choice('Read the last word out loud. “Onions.”',null,()=>{if(!sflag('night_school')){sflag('night_school',true);skillXP('arabic',12);storyNote('Six chairs','Hassan wrote the school’s first menu. Dalia keeps it in a folded napkin.');}}),
    ]});
    scene('night_rumour',{speaker:'Dalia',text:'“The men at the stove want to know if you work for those people who came asking questions. What do I tell them?”',
        choices:[
            choice('“Tell them I’m looking for Miriam.”',null,()=>sflag('night_answer','miriam')),
            choice('“Please leave me out of it.”',null,()=>sflag('night_answer','quiet')),
        ],
    });

    // Each guest has something that only happens at this sitting. No item
    // from a visitor is necessary for a route, a door, or a story objective.
    const guests={
        projectionist:[
            'A strip of film unrolls across the table. “Warda. I run the travelling cinema. I’ve got one scene out of order and a whole village waiting.”',
            'Hold the strip against the light.',
            'An empty street. A man walking backwards. Water going back into a pot.\n\n“Turn it round,” you say. She tries it. “Oh, that’s a shame. I liked him walking backwards.” She gives you the last frame of the old leader.',
            'A frame of film','A scratched countdown. Warda keeps the number four whenever she changes reels. I have the three.','photography'],
        drummer:[
            'Aziz has wrapped a scarf around the head of a drum. “A wedding tomorrow. I’ve got to rehearse and half the camp’s asleep.”',
            'Tap the answering beat on a tea glass.',
            'He plays the rhythm on the table, missing out the second beat. That one’s yours. You get it on the third try. Dalia joins in with the salt shaker.\n\n“Morning shift will think they’re invited.”',
            'A wedding tune','Aziz tapped it on the table. I did the second beat. Dalia did the rest.','arabic'],
        driver:[
            'A minibus driver turns a model bus over in his hands. “Maher. My son builds these for me. This one pulls to the left, just like mine.”',
            'Look underneath the little bus.',
            'A shirt button on the left, a coat button on the right. Dalia gives you a matching pair. The bus rolls all the way down the table and stops neatly at the tea urn.\n\n“No charge to the end of the line.”',
            'Maher’s bus','Two buttons and a length of wire. Maher says his son can hear a bad wheel from two streets away.','investigation'],
    };
    for(const [k,[intro,action,reply,title,note,skill]] of Object.entries(guests)) {
        const speaker=outfits[k][0];
        scene('night_'+k,{speaker,
            text:()=>sflag('night_guest_help')?'“They’ll be here for me soon. Sit with us a little longer.”':intro,
            get choices(){return sflag('night_guest_help')?[leave('Enjoy the company.')]:[choice(action,'night_gift_'+k),leave('Say goodnight.')];},
        });
        scene('night_gift_'+k,{speaker,text:reply,choices:[choice('Stay until the tea is gone.',null,()=>{
            if(sflag('night_guest_help')) return;
            sflag('night_guest_help',k); storyNote(title,note); skillXP(skill,15); drink(12);
        })]});
    }


    // Voices have their own sources. An account can reach the mess before
    // it reaches the fire. One person may contradict the last one you heard.
    function nearby(e, range) {
        const p=Game.player;
        return e && !e.gone && Math.hypot(p.x-e.x,p.y-e.y)<range;
    }
    function listen(f, heard) {
        const radius=Game.keys.sneak ? 126 : 103;
        function say(key,...lines){
            if (heard[key] || !lines.every(([who])=>nearby(voices[who],radius+28))) return false;
            talking={key,lines,i:0,age:0};
            return true;
        }
        const fire=nearby(voices.h,radius) || nearby(voices.y,radius);
        if(fire) {
            if(f.night_blackout && say('dark',['a','Who’s got my boot?'],['h','Your foot’s in it.'],['a','The other one, Hassan.'])) return;
            if(f.night_repair && !f.night_blackout && say('lit',['y','The doctor got the lights back!'],['h','Now you can find your spoon.'])) return;
            if(f.night_answer==='miriam' && say('miriam',['y','Dalia asked the doctor.'],['h','Still looking for Miriam?'],['y','That’s what she said.'])) return;
            if(f.night_spotted && !f.night_answer && say('saw'+min(f.night_spotted,2),
                ['h',f.night_spotted>1?'They saw the doctor again.':'Someone saw the doctor.'],['y','Saw what, exactly?'],['h','Depends who you ask.'])) return;
            if(f.night_truce==='reported' && say('names',['h','They took both our names.'],['a','Move up. Here comes the doctor.'])) return;
            if(f.night_table==='gave' && say('leftovers',['y','Who sent the extra bowl?'],['h','The doctor. Eat up.'])) return;
            if(f.night_truce==='shared' && say('friends',['h','You gave me the bigger half.'],['y','Funny. I was going to say that.'])) return;
            if(f.night_adel && say('better',['h','How’s the hand, Adel?'],['a',f.night_adel==='relief'?'Better. Doctor did my shift.':'Good. They counted my shift.'])) return;
            if(paid(f)&&!f.shift_post&&say('posting',['r','One man free tonight.'],['r','Chalk his job on the board.']))return;
            if(paid(f) && say('paid',['y',f.payroll==='paid'?'The doctor paid all forty?':'Peter signed for all forty?'],['h','Count it yourself. Twice.'])) return;
            if(f.payroll==='delayed' && say('late',['h','“A few more days.”'],['y','You tell my landlord.'])) return;
            if(f.shift_post==='rest' && say('canteen',['y','He took the big pot east.'],['h','Leave a spoon for the doctor.'])) return;
            if(f.shift_post==='lamps' && say('lamps',['a','Four green lamps at A.'],['y','I filled them to the brim.'])) return;
            const [minute,,watch]=GizaShifts.current();
            if(watch==='change'&&say('roster'+minute,['r','Read me the names, Hassan.'],['h','All forty, Rais. Count again.']))return;
            if(watch==='supper'&&say('roster'+minute,['s','Who took the onion tin?'],['a','I thought that was my bowl.']))return;
            if(watch==='night'&&say('roster'+minute,['y','The next watch is here.'],['h','Give them my stool.']))return;
            if(watch==='pack'&&say('roster'+minute,['a','The rope goes in last.'],['h','First thing we’ll need.']))return;
            if(watch==='dawn'&&say('roster'+minute,['s','A last glass, Rais?'],['r','Make it two. One for the road.']))return;
            if(!f.night_truce && say('bowl',['h','It’s for the pump man!'],['y','The porter hasn’t eaten!'],['h','Give me that bowl.'])) return;
            if(!f.night_adel && say('burns',['a','Ow! Take the other end.'],['h','You’ve opened that cut again.'])) return;
            if(Game.keys.sneak && f.night_file && say('file',['y','Somebody kept a copy.'],['h','Quiet. Let them keep it.'])) return;
            if(!f.night_story && say('seat',['h','Miriam bought six chairs.'],['a','Tell it properly, Hassan.'])) return;
            if(storyHour()<5) say('late_shift',['h','Is that the morning bus?'],['a','That’s Younes snoring.']);
        } else if(voices.c) {
            const ask=(k,q,a)=>voices.v?say(k,['c',q],['v',a]):say(k,['c',q]);
            if(f.night_blackout && ask('pot','Mind the hot pot.','I can hear it boiling.')) return;
            if(f.night_spotted && !f.night_answer && ask('rumour','You heard about our doctor?','Third version tonight.')) return;
            if(f.night_truce==='reported' && ask('pen','Sign here for your supper.','Even for bread?')) return;
            if(f.night_truce==='shared' && ask('knife','They split the last bowl.','One each next time.')) return;
            if(f.night_adel && ask('medic','Adel says you helped him.','A good turn deserves tea.')) return;
            if(f.night_table==='joined' && say('egg',['c','Who had the last egg?'])) return;
            if(voices.v) {
                const visitorLine={drummer:'Who’s tapping the table?',projectionist:'Is there a cinema in Giza?',driver:'How much to the tea urn?'};
                say('guest',['c',visitorLine[memory().guest]],['v',({drummer:'You’re a beat behind.',projectionist:'Tonight? Right here.',driver:'Two pounds. One way.'})[memory().guest]]);
            } else say('meal',['c','There’s room for one more.']);
        } else if(nearby(voices.f,82)) {
            if(f.night_spotted && !f.night_answer && say('gate',['f','They’ve been asking about you.'])) return;
            if(f.night_answer==='quiet' && say('discreet',['f','Dalia said to leave it alone.'])) return;
            if(f.night_answer==='miriam' && say('search',['f','Still looking for Dr. Hale?'])) return;
            if(f.night_blackout) say('gate_dark',['f','Easy now. I can hear you.']);
        } else if(nearby(voices.n,76)) {
            if(f.night_adel && say('thanks',['n','I heard about Adel. Thank you.'])) return;
            if(f.injured) say('hurt',['n','Doctor! You’re limping.']);
            else if(GizaShifts.current()[2]==='pack')say('pack_hana',['n','A little paper between the pieces.']);
            else if(f.hana_q==='done')say('pot_hana',['n','See? The rim fits again.']);
        } else if(nearby(voices.u,78)) {
            if(f.hamid==='fixed'&&say('running',['u','Three skips and a clean run.']))return;
            if(f.night_repair)say('power',['u','Heard you got the lights on.']);
        }
        else if(nearby(voices.l,75) && f.night_file && f.night_spotted) say('copy',['l','You’ve been busy, Doctor.']);
    }

    function step(dt) {
        GizaShifts.sync(Game.map);
        if(!live() || !sflag('met_rais') || Game.fade || Dlg.active) return;
        if(voices.c) {
            voices.c.person.dir=DIR.down;
            if(voices.v) voices.v.person.dir=DIR.down;
        }
        if(!Game.map.outdoor && !voices.c) return;
        const heard=memory().heard;
        if(talking) {
            const t=talking, line=t.lines[t.i];
            if(!nearby(voices[line[0]],170)){
                talking=null; silence=1;
            } else if((t.age+=dt)>1.45+line[1].length*.039) {
                t.age=0;
                if(++t.i===t.lines.length) {
                    heard[t.key]=true; talking=null; silence=3.9;
                }
            }
        } else if((silence-=dt)<=0) {
            silence=.36;
            listen(flags(),heard);
        }
    }
    const ink='#15172e', honey='#efb25a', pale='#ffefbf', seaGlass='#58d9c5';
    function supper(a,e,cx,cy,t) {
        if (!e || e.gone) return;
        const x=round(e.x-cx), y=round(e.y-cy);
        // A bowl in one hand. Dip the spoon, lift it and wait a beat.
        const lift=round(8*max(0,min(1,.6+sin(t*2.7))));
        a.ell(x+6,y-10,6,3,ink).ell(x+6,y-10,5,2,seaGlass)
            .hl(x+1,y-11,10,pale).hl(x+3,y-10,6,honey).hl(x+4,y-9,5,'#923f31');
        a.line(x-5,y-10,x+2,y-10-lift,ink).line(x-5,y-11,x+2,y-11-lift,pale)
            .hl(x+1,y-12-lift,3,honey);
        if(!Game.set.motion) {
            const h=floor(t*7%8);
            a.vl(x+7+round(sin(t*4)),y-14-h,2,'rgba(255,247,213,.73)');
        }
    }
    function draw(g,m,cx,cy) {
        if(!live() || !voices) return;
        const a=pa(g);
        if(voices.c && m.key==='INT_MESS') {
            const t=Game.set.motion ? 0 : Game.time;
            supper(a,voices.c,cx,cy,t); supper(a,voices.v,cx,cy,t+1.4);
            if (voices.v) {
                const x=round(voices.v.x+20-cx), y=round(voices.v.y-cy);
                a.ell(x,y,9,2,'rgba(50,22,33,.33)');
                if(voices.v.id==='night_projectionist'){
                    a.ell(x,y-6,7,7,ink).ell(x,y-6,6,6,'#b5aaa4').ell(x,y-6,4,4,'#455a71')
                        .ell(x,y-6,2,2,honey).hl(x-2,y-12,4,pale).line(x+3,y,x+13,y-1,ink);
                    for(const i of [-3,3])for(const j of [-3,3])a.ell(x+i,y-6+j,1,1,ink);
                } else if(voices.v.id==='night_drummer'){
                    a.r(x-4,y-12,9,12,ink).r(x-3,y-11,7,10,'#bc6743').hl(x-3,y-4,7,honey)
                       .ell(x,y-10,6,4,ink).ell(x,y-10,5,3,'#ab4e35').ell(x,y-12,5,2,pale).hl(x-4,y-8,9,seaGlass);
                } else {
                    a.r(x-7,y-9,16,8,ink).r(x-6,y-8,14,6,'#cb4e39').r(x-6,y-7,14,3,seaGlass)
                        .hl(x-6,y-8,14,pale).vl(x-2,y-7,3,ink).vl(x+3,y-7,3,ink).px(x+7,y-3,honey);
                    for(const i of [-4,5]) a.ell(x+i,y-1,2,2,ink).px(x+i,y-1,pale);
                }
            }
            // Serving dishes reflected in the top of the trestle.
            for (const i of [152,225]) {
                const x=round(i-cx),y=round(109-cy);
                a.ell(x,y+1,9,3,ink).ell(x,y,9,3,'#b4673a').ell(x,y,8,2,pale);
                if(!sflag('night_table') || i===225) a.ell(x,y,6,2,'#b85d32').hl(x-3,y-1,5,honey).px(x+1,y,seaGlass).px(x+4,y,pale);
            }
        }
        if (!talking || Dlg.active || Game.fade || Detector.dig || Game.arrivalRais || Menu.open || Phone.open || Mini.cur || WorldMap.open || Picture.open || EndCard.open) return;
        const [who,line]=talking.lines[talking.i], e=voices[who];
        const sx=round(e.x-cx), sy=round(e.y-cy);
        const lines=Txt.wrap(line,min(158,Game.VW-30));
        const w=max(...lines.map(s=>Txt.width(s)))+14,h=lines.length*12+7;
        let x=max(5,min(Game.VW-w-5,sx-(w>>1))), y=sy-34-h;
        if(sx<12 || sx>Game.VW-12 || sy>Game.VH-5) return;
        // Keep the current interaction tag visible, including when a second
        // worker speaks over the shoulder of the person you are facing.
        const tag=Game.set.names && Game.target;
        if(tag && tag.label){
            const tx=(tag.person || !tag.w ? tag.x : tag.x+tag.w/2)-cx;
            const ty=(tag.person ? tag.y-34 : tag.spr ? tag.y+tag.spr.oy-4 : tag.y-8)-cy-19;
            const hw=Txt.width(tag.label)*.5+9;
            if(x<tx+hw && x+w>tx-hw && y<ty+23 && y+h+5>ty) y=round(ty)-h-6;
        }
        if(y<6) return;
        if(y<36 && x<129) {
            if(sx<136 || w+136>Game.VW) return;
            x=130;
        }
        g.save();
        g.globalAlpha=Game.set.motion?1:min(1,talking.age*9);
        const rim=who==='h'||who==='c'||who==='n'?seaGlass:honey;
        a.r(x+2,y+2,w-4,h,ink).r(x,y+2,w,h-4,ink)
            .hl(x+2,y,w-4,rim).hl(x+2,y+h-1,w-4,rim)
            .vl(x,y+2,h-4,rim).vl(x+w-1,y+2,h-4,rim);
        for(let i=0;i<4;i++)a.hl(sx-3+i,y+h-1+i,7-2*i,rim);
        lines.forEach((s,i)=>Txt.draw(g,s,x+(w>>1),y+3+i*12,{align:'center',col:pale}));
        g.restore();
    }
    function speaker(){
        if(!talking) return null;
        const [who,line]=talking.lines[talking.i];
        return {actor:voices[who],line,age:talking.age};
    }
    function exchange(e){
        if(!talking||!talking.lines.some(([k])=>voices[k]===e))return null;
        const active=voices[talking.lines[talking.i][0]];
        if(active!==e)return {speaker:false,other:active};
        const reply=talking.lines.find(([k])=>voices[k]!==e);
        return {speaker:true,other:reply?voices[reply[0]]:Game.player};
    }
    return {prepare,enter,step,draw,speaker,exchange};
})();
