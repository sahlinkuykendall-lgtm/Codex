// Start at the three Chapter I departure cards. Cross every exit with every
// reader and publication decision. Rotate secondary decisions independently.
// Positions and the pre-departure state are fixtures. Both onward tickets,
// including the one used on a return trip, must be produced by the game.
const path = require('path');
let pw;
try { pw = require('playwright'); }
catch (e) { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium } = pw;
const ROOT = path.resolve(__dirname, '../..');
const LAUNCH = process.env.CHROMIUM ? {executablePath:process.env.CHROMIUM} :
    (require('fs').existsSync('/opt/pw-browsers/chromium') ? {executablePath:'/opt/pw-browsers/chromium'} : {});

(async () => {
    const browser=await chromium.launch(LAUNCH);
    try {
        const p=await browser.newPage({viewport:{width:960,height:600}});
        const errors=[];
        p.on('pageerror',e=>errors.push(e.message));
        await p.goto('file://'+ROOT+'/poke.html');
        await p.waitForFunction(()=>window.POKE_READY);
        const passed=await p.evaluate(()=>{
            const original=Game.SAVE,motion=Game.set.motion;
            const suffixes=['','_cairo','_alex'];
            let slot=original+'_continuity';
            while(suffixes.some(s=>localStorage.getItem(slot+s)!==null))slot+='_';
            const snapshot=key=>JSON.stringify(suffixes.map(s=>localStorage.getItem(key+s)));
            const untouched=snapshot(original);
            Game.SAVE=slot;
            const json=JSON.stringify;
            const current=()=>Game.state==='alex'?Alex.current:Cairo.current;
            const labels=()=>current().dialog?.next?.map?.(q=>q[0])||[];
            const offered=text=>labels().some(label=>label.includes(text));
            const journeys=new Set(),orders=new Set(),chases=new Set(),boys=new Set(),rescues=new Set(),boats=new Set();
            const invitations=new Set(),fares=new Set(),scrolls=new Set();
            let route,restores=0,retries=0,empty=0;
            const funded=i=>(i+Math.floor(i/4))%2===1;
            function check(ok,msg){
                if(ok)return;
                const c=current();
                throw Error([route,Game.state,c?.f.stage,c?.room,c?.dialog?.who,msg,
                    c?labels().join(' / '):''].join(' | '));
            }
            function step(key,dt=.05){
                const input=key?{[key]:true}:{};
                if(Game.state==='alex')Alex.update(dt,input);
                else Cairo.update(dt,input);
            }
            const ok=()=>step('ok');
            function read(){
                for(let n=0;n<80;n++){
                    const d=current().dialog;
                    if(!d||Array.isArray(d.next))return;
                    ok();
                }
                check(false,'dialogue did not finish');
            }
            function choose(text){
                read();
                const d=current().dialog,i=labels().findIndex(label=>label.includes(text));
                check(i>=0,'missing option '+text);
                for(let n=0;n<30&&d.sel!==i;n++)step('down');
                check(d.sel===i,'could not focus '+text);
                for(let n=0;n<30&&current().dialog===d;n++)ok();
                check(current().dialog!==d,'stalled at '+text);
                read();
            }
            function visit(id){
                const c=current(),alex=Game.state==='alex';
                const reached=()=>alex?AlexCity.nearby(c)?.kind==='host':Cairo.nearby(c)?.kind==='talk';
                check(!c.dialog&&!c.mode&&!c.activity,'unfinished interaction before '+id);
                c.go(id);c.stop=0;ok();
                check(c.room===id,'could not enter '+id);
                Game.keys={up:true};
                for(let n=0;n<42&&!reached();n++)step();
                Game.keys={};step();check(reached(),'blocked inside '+id);
                ok();read();
            }
            function resume(){
                const alex=Game.state==='alex',saved=JSON.parse(localStorage.getItem(slot+(alex?'_alex':'_cairo')));
                check(saved&&json(saved.f)===json(current().f),'missing checkpoint');
                if(alex)Alex.open();else Cairo.open();
                const c=current();
                check(!c.dialog&&json(saved.f)===json(c.f)&&json(saved.old)===json(c.old)&&
                    c.money===saved.money&&json(c.bag)===json(saved.bag),'checkpoint changed');
                restores++;
            }
            const departures=['ghost','signal','file','custody','advance','receipt','roster','blind']
                .map((last,i)=>['archaeologist',['quiet','legal','deal','convoy'][i>>1],last]);
            for(const bg of ['inspector','fixer'])for(const exit of ['quiet','legal','deal'])departures.push([bg,exit]);
            const permutations=items=>items.length?items.flatMap(item=>
                permutations(items.filter(other=>other!==item)).map(rest=>[item,...rest])):[[]];
            const visits=permutations(['museum','police','gebali','villa']);
            function depart(bg,exit,last,i,reader){
                if(Game.player.bg!==bg||!i){
                    Object.assign(Game.player,{name:'Mina',gender:'f',bg,choices:{...CHOICES_F}});
                    Game.resetWorld();
                    [Game.player.x,Game.player.y]=Game.maps.ch1.spawn;
                    Game.enter(Game.maps.ch1);
                }
                Game.state='play';Game.story=Story.fresh(bg);
                Game.bag={'The Codex':1,'Mint Tea':2};Game.journal=[];
                const s=Story.s,f=s.flags;
                s.clock=1590+i;
                // With Wassef, reserve just enough to cover the selected
                // promise to Ibrahim before paying for the translation.
                s.money=(reader==='wassef'?12000+[0,0,150,100][i%4]:0)+(funded(i)?6000:0);
                f.codex=true;
                if(bg==='archaeologist'){
                    const invitation=(i+Math.floor(i/9))%3;
                    if(invitation===0)Object.assign(f,{salon_visit:true,seat_copy:'hana'});
                    if(invitation===1)Object.assign(f,{manifest_visit:true,freight_copy:'times'});
                    if(i%5===0){f.lindqvist_papers=true;Game.bag['Half-burned papers']=1;}
                    c1aChapterEnd(exit,last);
                }else if(bg==='inspector'){
                    Object.assign(f,{c1_exit:exit,ch1b_samy_fate:['fled','exposed','ran'][i%3]});
                    c1bChapterEnd();
                }else{
                    Object.assign(f,{c1_exit:exit,c1c_left_by:i%2?'lorry':'bus',ch1c_zaki_saved:!!(i%2),c1c_tracker:'reef'});
                    s.debt=40000;s.heat=3;c1cChapterEnd();
                }
                check(EndCard.open,'chapter card');
                if(EndCard.film)EndCard.update(.05,{back:true});
                EndCard.update(1.1,{cam:true});
                check(Game.state==='cairo','Cairo transfer');
                if(current().dialog?.who==='Two departures')choose('Start Cairo from');
                read();
                const c=current();
                check(c.bg===bg&&c.old.c1_exit===exit&&(!last||c.old.c1_last===last)&&c.old.clock===s.clock&&
                    c.money===s.money&&c.bag['Mint Tea']===2,'wrong departure');
                return json(c.old);
            }
            function chase(i,way){
                const miss=i%7===2,skip=i%7===1;
                Game.set.motion=miss?0:1;
                choose({yard:'delivery yard',lane:'stallholders',roof:'roofs',dye:'dye yard'}[way]);
                check(current().mode==='chase','no chase');
                if(skip){step('back');step('back');}
                else if(miss){
                    ok();for(let n=0;n<120;n++)step();
                    ok();for(let n=0;n<150;n++)step();
                    ok();
                }else{
                    ok();ok();ok();step('right');ok();
                    for(let n=2;n<({roof:5,lane:4,yard:3,dye:3})[way];n++)ok();
                    ok();
                }
                if(i%2)step('right');
                ok();read();
                const f=current().f;
                check(f.ch2_approach===way&&f.ch2_chase===(miss||skip?'lower':'clean')&&
                    f.ch2_rescue===(i%2?'bag':'boy'),'chase outcome');
                chases.add(way);
                choose(['Report the theft','Let him go','jacket','Offer work'][i%4]);
                check(f.ch2_ibrahim===['police','free','paid','recruited'][i%4]&&current().bag['The Codex']===1,'Ibrahim outcome');
                boys.add(f.ch2_ibrahim);
            }
            function trace(i){
                choose(offered('Wait until Saturday')?'Wait until Saturday':'Open the tracing');
                check(current().mode==='tracing','tracing unavailable');
                if(i%2)step('back');
                else for(const key of ['right','ok','up','up','up','ok','up','ok','right','ok','right','right','ok'])step(key);
                ok();choose(i%2?'Pin Martha':'Mark the reading');
                check(current().f.ch2_read,'reading lost');
            }
            function appointments(i,order){
                for(const id of order){
                    visit(id);
                    if(id==='museum')choose(offered('minibus crew')?'minibus crew':i%2?'Reconstruct the timeline':'about your friend');
                    if(id==='police'){
                        choose(i%2?'Somebody else':'Use my name');
                        choose(current().old.lindqvist_papers?'Leave copies':'Keep the evidence');
                    }
                    if(id==='gebali'){
                        if(offered('Wait until'))choose('Wait until');
                        choose(['Deliver it unopened','Break the seal','Take it to the police','Leave it on'][i%4]);
                    }
                    if(id==='villa'){
                        if(current().f.ch2_ticket==='owner')choose('Leave Badr');
                        if(current().f.ch2_ticket==='copies'){choose('Meet Badr');choose('date in writing');}
                        choose('Who did the inventory');choose('Let the first course');
                        choose(['keeping it','terms in writing','private number'][Math.floor(i/5)%3]);
                    }
                }
                orders.add(order.join('/'));
            }
            function cairo(i,reader,credit,prior){
                if(current().old.c1_last==='advance'&&current().bg==='archaeologist')choose('Photograph the second voucher');
                choose(funded(i)?'Run the meter':'Help push');
                visit('roof');choose(funded(i)?'Pay for the week':'Run tea');
                resume();
                const c=current(),attend=i%2;
                if(c.old.manifest_visit&&attend){
                    visit('hotel');choose('lift code');choose('Ride down');choose('Ask to hear');
                    choose('Match the torn');choose(i%4===1?'Run copies':'Take it to the owner');
                }
                visit('cafe');
                if(c.old.salon_visit&&attend){
                    choose('key upstairs');choose('Press in');choose('Turn back');
                    choose(i%4===1?'Keep it for':'Sew the ticket');
                    visit('cafe');
                }
                choose('Wait at the café');
                choose(['Face the door','Take the mirror','Pull up the third chair'][i%3]);
                const invited=c.old.salon_visit||c.old.manifest_visit;
                check(!!c.f.ch2_visit===!!(invited&&attend),'optional visit required or lost');
                invitations.add(c.f.ch2_thread||c.f.ch2_ticket||(invited?'ignored':'none'));
                const way=c.f.ch2_thread==='patch'?'dye':['roof','lane','yard'][Math.floor(i/4)%3];
                if(way==='yard')choose('Count the helmets');
                choose('Miriam sent me');chase(i,way);
                visit('library');choose('see the page first');
                if(reader==='foundation'){choose('Foundation’s terms');choose('Give Vasse');}
                else choose(reader==='wassef'?'Hire Wassef':'Study with Bishoy');
                choose(i%2?'Record only':'Describe the recovery');choose(i%2?'shift stamp':'wants to sign');
                const defer=credit==='sealed'&&i%2;
                choose(defer?'Decide before leaving Cairo':{byline:'Send the approved bylines',initials:'Send approved initials',sealed:'Seal it in the library'}[credit]);
                if(i%5===0)choose('Leave for now');else trace(i);
                appointments(i,visits[i%visits.length]);
                if(i%5===0){visit('library');trace(i);}
                check(current().goal().id==='train','station locked');
                resume();
                visit('train');choose('Line up the stitch holes');
                choose(!current().money?'Carry books':i%2?'Hire a car':'Train to Alexandria');
                choose(defer?'Seal the account':'Leave for Alexandria');
                const h=current().handoff;
                check(h?.flags.ch2_complete&&h.flags.ch2_reader===reader&&h.flags.ch2_credit===credit&&
                    h.money>=0&&h.bag['The Codex']===1&&json(h.chapter1)===prior,'bad Cairo ticket');
                fares.add(h.flags.ch2_travel);
                if(!h.money)empty++;
                const fixed=json(h);
                choose('Continue to Alexandria');
                if(current().dialog?.who==='Two journeys')choose('Start from');
                check(Game.state==='alex'&&json(current().old)===fixed&&current().money===h.money,'wrong Alexandria arrival');
                return fixed;
            }
            const move=(x,y)=>Object.assign(current().activity,{x,y});
            function gallery(i){
                visit('pillar');ok();read();
                if(i%2){visit('survey');choose('Join the night');}
                const rescue=['lifted','left','late'][Math.floor(i/4)%3];
                Game.set.motion=rescue==='lifted'?i%2:0;
                visit('pillar');choose(i%2?'Show Hoda':'Slip past');
                check(current().activity?.kind==='tomb','tomb unavailable');
                ok();move(52,156);ok();ok();move(265,156);ok();
                for(let j=0;j<3;j++){step('left');ok();}
                ok();ok();if(rescue==='left')step('down');ok();
                if(rescue==='lifted')for(const x of [72,408,240]){move(x,164);ok();}
                if(rescue==='late')step('',23);
                ok();move(240,156);ok();ok();move(240,214);ok();ok();read();
                check(current().f.ch3_rescue===rescue&&current().room==='catacombs','rescue changed');
                rescues.add(rescue);
                if(i%7===1){
                    choose('Take the photographs');visit('books');choose('Compare');visit('catacombs');
                }
                const choice=['Seal','Report','Sell'][Math.floor(i/2)%3];
                choose(choice);if(choice==='Sell')choose('Hand over');
                scrolls.add(current().f.ch3_scrolls);
                resume();
            }
            function harbour(i,reader){
                const c=current(),zaki=c.old.chapter1.ch1c_zaki_saved;
                const sabri=!zaki&&c.money>=500&&i%3===1;
                visit(sabri?'market':'boat');
                choose(zaki?'Call Captain':sabri?'Pay 500':c.money>=3000?'Pay Yannis':'Unload');
                boats.add(c.f.ch3_dive_boat);
                const fare=c.money;
                visit('launch');choose(i%3?'Slide':'Put the');choose(i%2?'Radio':'Bring both');
                resume();
                visit('fort');choose('Go over');
                if(i%9===0){
                    ok();current().activity.air=.001;step();read();
                    check(current().money===fare&&current().f.stage==='dive','dive retry');
                    visit('fort');choose('Go over');retries++;
                }
                step('tool');ok();
                if(!(i%2)){move(1080,723);step();}
                move(2000,725);ok();
                if(i%2){move(1080,210);step();}
                move(165,117);ok();read();
                check(current().f.stage==='disk'&&current().money===fare,'dive charged twice');
                visit('launch');
                if(i%2&&reader==='bishoy')choose('Call Father');
                else if(i%2&&reader==='wassef')choose('Send Amira');
                else{
                    choose('Turn the disk');ok();check(current().activity?.hint,'disk retry');
                    for(let j=0;j<3;j++)step('right');
                    ok();read();
                }
                resume();
                if(i%2){visit('launch');ok();read();}
            }
            function alexandria(i,reader,credit,ticket){
                visit('launch');
                if(credit==='byline')choose(i%2?'Take the call':'Stay with her');
                if(credit==='initials')choose(i%2?'18.20':'17.40');
                if(current().f.stage==='sight'){
                    Object.assign(current(),{room:null,x:2000,y:264,stop:0});
                    ok();ok();check(current().activity?.hint,'crane retry');
                    step('right');ok();read();
                }
                check(current().f.ch3_dina&&current().f.stage==='day','Dina blocked');
                resume();
                gallery(i);harbour(i,reader);
                visit('bus');choose('Board');choose('Keep');
                const h=current().handoff;
                check(h?.flags.ch3_complete&&h.bag['Bronze star disk']&&h.money>=0&&
                    json(h.chapter2)===ticket&&!!h.flags.ch3_relief===!!(i%2),'bad Delta ticket');
                const fixed=json(h);
                resume();
                visit('train');choose('Revisit');
                check(Game.state==='cairo'&&json(current().handoff)===ticket,'Cairo return rewrote ticket');
                visit('train');choose('Travel to Alexandria');
                check(Game.state==='alex'&&json(current().handoff)===fixed,'Delta ticket changed on return');
            }
            try{
                let i=0;
                for(const [bg,exit,last] of departures){
                    for(const reader of ['bishoy','wassef','foundation'])for(const credit of ['sealed','initials','byline']){
                        route=[bg,last||exit,reader,credit].join('/');
                        const prior=depart(bg,exit,last,i,reader),giza=localStorage.getItem(slot);
                        const ticket=cairo(i,reader,credit,prior);
                        alexandria(i,reader,credit,ticket);
                        check(giza&&giza===localStorage.getItem(slot),'Chapter I save changed');
                        journeys.add(route);i++;
                    }
                }
                check(journeys.size===126&&orders.size===24&&chases.size===4&&boys.size===4&&
                    invitations.size===6&&fares.size===3&&scrolls.size===3&&
                    rescues.size===3&&boats.size===3&&empty>0&&retries>0,'route coverage');
                check(snapshot(original)===untouched,'original saves changed');
                return {journeys:journeys.size,appointments:orders.size,chases:[...chases],
                    Ibrahim:[...boys],invitations:[...invitations],fares:[...fares],scrolls:[...scrolls],
                    rescues:[...rescues],boats:[...boats],empty,restores,retries};
            }finally{
                for(const s of suffixes)localStorage.removeItem(slot+s);
                Game.SAVE=original;Game.set.motion=motion;Game.keys={};
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Continuity passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
