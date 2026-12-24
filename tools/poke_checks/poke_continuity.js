// Start at all four Chapter I departure cards. Cross every exit with every
// reader and credit. For Port Said also cross payment with both vantage points.
// Rotate secondary decisions, including filing now or holding the cargo story.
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
            const suffixes=['','_cairo','_alex','_road','_road_history','_road_cage'];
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
            const reports=new Set(),shifts=new Set(),interviews=new Set(),evidence=new Set(),dockets=new Set();
            const sources=new Set(),registers=new Set(),berths=new Set();
            const negatives='Magdy’s negatives';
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
            for(const exit of ['quiet','legal','deal'])for(const paid of [true,false])for(const watch of ['crane','hide'])
                departures.push(['journalist',exit,null,{paid,watch}]);
            const permutations=items=>items.length?items.flatMap(item=>
                permutations(items.filter(other=>other!==item)).map(rest=>[item,...rest])):[[]];
            const visits=permutations(['museum','police','gebali','villa']);
            function pressDeparture(i,exit,{paid,watch}){
                const s=Story.s,f=s.flags;
                // Start on the ferry and let the actual fee and departure
                // actions populate the frozen record. Some wallets are empty.
                s.clock=26*60+55;
                const group=Math.floor(i/9);
                Object.assign(f,{
                    c1d_papers:['buyer','clerk','delivery'][(i+group)%3],
                    c1d_entry:['bribe','vest','fence'][(Math.floor(i/3)+group)%3],c1d_watch:watch,
                    c1d_rate:i%5<2?300:500,
                    c1d_photo:watch==='crane'&&i%4!==0,c1d_crate_photo:i%2===1,
                    c1d_hook:i%7<3?'press':'listen',c1d_sec_ledger:i%4<2
                });
                Object.assign(Game.bag,{Phone:1,Camera:1,Notebook:1,'Press card':1});
                if(i%3)f.c1d_pilot=i%3===1?'quote':'private';
                // Exercise both consent decisions, both press card outcomes,
                // and an untouched notebook. The departure copies the flags.
                if(i%4<2){
                    Object.assign(f,{c1d_pedestal:i%2?'chairs':'statue',c1d_wedding:i%2?'family':'studio',
                        c1d_press:i%2?'spared':'returned',c1d_scales:true,c1d_letters:true,c1d_ships:true,
                        c1d_simsim:true,c1d_light:true,c1d_sec_medal:true,c1d_sec_poster:true});
                    Object.assign(Game.bag,{'Canal medal':1,'Steamship poster':1});
                    s.rel.magdy=12;
                }
                storyFile('miriam_email','Miriam’s email','Port Said, VSSU 417882.');
                storyFile('papers','The shipping agent',f.c1d_papers+' / '+f.c1d_entry);
                if(f.c1d_sec_ledger)storyFile('ps_ledger','The 1994 ledger','PS/94/17.');
                if(f.c1d_pilot)storyFile('ps_pilot','A crossing in 1994',f.c1d_pilot);
                shifts.add(f.c1d_papers+'/'+f.c1d_entry);
                const balance=s.money,trust=relGet('magdy');
                if(paid&&balance)s.money+=f.c1d_rate;
                STORY.c1d_deck.choices[paid?0:1].onSelect();
                check(s.money===balance&&!!f.c1d_wire===(paid&&!balance)&&s.rel.magdy===trust+(paid?15:-25),
                    'wrong payment to Magdy');
                const ticket=STORY.c1d_train.choices.find(o=>o.nextScene==='c1d_'+exit);
                check(ticket,'missing onward fare');
                STORY[ticket.nextScene].choices[0].onSelect();
                check(s.money===balance+(exit==='deal'?5000:0)&&s.clock===1440+280&&f.c1_handoff,
                    'wrong departure fee or date');
            }
            function depart(bg,exit,last,i,reader,press){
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
                }else if(press){
                    pressDeparture(i,exit,press);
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
                if(press){
                    const h=c.old;
                    check(!h.c1_last&&h.ch1d_magdy_paid===press.paid&&h.c1d_watch===press.watch&&
                        !!c.bag[negatives]===press.paid&&json(h.storyFile)===json(s.storyFile),'Port Said file lost');
                    check(c.time===280+(exit==='deal'?155:195)&&!!h.c1d_teaser===(exit==='legal')&&
                        !!h.c1d_interview===(exit==='deal'),'arrival date or obligations');
                    for(const k of Object.keys(f).filter(k=>k.startsWith('c1d_')))
                        check(json(h[k])===json(f[k]),'missing field '+k);
                    check(h.relations.magdy===s.rel.magdy&&h.relations.amira===s.rel.amira,'missing relationship');
                }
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
            function pressPolice(i,c){
                const h=c.old;
                check(offered('Show the van')===h.ch1d_magdy_paid&&
                    offered('Show the ledger')===!!h.c1d_sec_ledger,'wrong evidence options');
                const sample=Math.floor(i/4)%3;
                const proof=h.ch1d_magdy_paid&&sample===0?'photo':h.c1d_sec_ledger&&sample===1?'ledger':'kept';
                choose({photo:'Show the van',ledger:'Show the ledger',kept:'Keep the evidence'}[proof]);
                check(c.f.ch2_press_proof===proof&&c.f.ch2_radwan_proof===(proof!=='kept')&&
                    !!c.bag[negatives]===h.ch1d_magdy_paid,'redacted proof changed the negatives');
                evidence.add(proof);
            }
            function interview(i,c){
                const deal=c.old.c1_exit==='deal';
                check(offered('Who can break the seal')===deal&&offered('Who paid for this interview')===deal&&
                    offered('Read the ledger')===!!(deal&&c.old.c1d_sec_ledger),'wrong Vasse questions');
                if(!deal)return;
                const subject=c.old.c1d_sec_ledger&&i%7<3?'ledger':i%2?'invoice':'seal';
                choose({seal:'Who can break the seal',invoice:'Who paid for this interview',ledger:'Read the ledger'}[subject]);
                check(c.f.ch2_interview===subject,'interview response lost');
                interviews.add(subject);
            }
            function followUp(c){
                const h=c.old,f=c.f;
                const topic=h.c1d_watch==='hide'?'inside that container':h.c1d_photo?'frame from the crane':'the van from above';
                choose(topic);
                check(f.ch2_van&&offered('read the piece')===(h.c1_exit==='legal'),'wrong Port Said memory');
                if(h.c1_exit==='legal')choose('read the piece');
                if(f.ch2_canal_index)choose(f.ch2_canal_index==='copy'?'certified copy':'where a return');
                check(!!f.ch2_index_asked===!!f.ch2_canal_index&&!!f.ch2_byline===(h.c1_exit==='legal'),
                    'wrong follow-up at dinner');
            }
            function appointments(i,order){
                for(const id of order){
                    visit(id);
                    const c=current();
                    if(id==='museum')choose(offered('minibus crew')?'minibus crew':i%2?'Reconstruct the timeline':'about your friend');
                    if(id==='police'){
                        choose(i%2?'Somebody else':'Use my name');
                        if(c.bg==='journalist')pressPolice(i,c);
                        else choose(c.old.lindqvist_papers?'Leave copies':'Keep the evidence');
                    }
                    if(id==='gebali'){
                        if(offered('Wait until'))choose('Wait until');
                        choose(['Deliver it unopened','Break the seal','Take it to the police','Leave it on'][i%4]);
                    }
                    if(id==='villa'){
                        if(c.bg==='journalist')interview(i,c);
                        if(current().f.ch2_ticket==='owner')choose('Leave Badr');
                        if(current().f.ch2_ticket==='copies'){choose('Meet Badr');choose('date in writing');}
                        choose('Who did the inventory');
                        if(c.bg==='journalist')followUp(c);
                        choose('Let the first course');
                        choose(['keeping it','terms in writing','private number'][Math.floor(i/5)%3]);
                    }
                }
                orders.add(order.join('/'));
            }
            function fileCargo(i,c){
                const h=c.old,f=c.f;
                const publish=(i+Math.floor(i/5))%2===0;
                const reputation=f.rep_vasse??h.reputation.vasse??0;
                if(i%3===0)choose('Read the copy back');
                choose(publish?'Publish the cargo story':'Hold the cargo story');
                check(f.ch2_press===(publish?'publish':'hold')&&f.heat===(h.heat||0)+Number(publish),
                    'editor decision did not affect exposure');
                check((f.rep_vasse??h.reputation.vasse??0)===reputation-(publish?10:0),'publication reputation');
                check(f.ch2_source===(h.c1d_crate_photo?'register':'caption'),'museum source');
                check(!!f.ch2_interview===(h.c1_exit==='deal'),'Vasse obligation');
                const ids=f.ch2_story.map(s=>s.id);
                check(new Set(ids).size===ids.length&&ids.includes('cairo_desk')&&ids.includes('cairo_cargo')&&
                    ids.includes('cairo_tape')===!!f.ch2_interview&&ids.includes('cairo_crop')===(f.ch2_press_proof!=='kept'),
                    'Cairo reporting entries');
            }
            function archive(i,c){
                const h=c.old;
                check(!!c.f.ch2_courier===(h.c1_exit==='legal'),'Ministry call');
                step('casebook');step('tool');
                const pages=CairoView.pages(c);
                check(c.pressFile&&h.storyFile.every(n=>pages.some(p=>p.title===n.title&&p.body.includes(n.text))),
                    'Port Said pages missing in Cairo');
                step('back');
                if(i%5===0)return;
                visit('archive');
                const lead=!!(h.c1d_pilot||h.c1d_sec_ledger);
                check(offered('Check the 1994')===lead,'archive lead');
                if(lead){
                    choose('Check the 1994');
                    choose(i%2?'Sign for a certified':'Copy the shelf');
                    check(c.f.ch2_canal_index===(i%2?'copy':'pencil'),'archive request');
                }
            }
            function cairo(i,reader,credit,prior){
                if(current().old.c1_last==='advance'&&current().bg==='archaeologist')choose('Photograph the second voucher');
                choose(funded(i)?'Run the meter':'Help push');
                visit('roof');choose(funded(i)?'Pay for the week':'Run tea');
                resume();
                const c=current(),attend=i%2;
                if(c.bg==='journalist')archive(i,c);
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
                if(c.bg==='journalist'&&i%5!==0){
                    choose({bribe:'waits for a nod',vest:'moves with the shift',fence:'above the lights'}[c.old.c1d_entry]);
                    check(c.old.c1d_entry==='vest'?c.f.ch2_scooters:c.f.ch2_phones,'terminal observation');
                }
                if(way==='yard'&&!c.f.ch2_scooters)choose('Count the helmets');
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
                if(current().bg==='journalist')fileCargo(i,current());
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
                const berth=c.f.ch3_followup;
                const sabri=!zaki&&!berth&&c.money>=500&&i%3===1;
                visit(sabri?'market':'boat');
                if(berth){
                    const before=c.money;
                    choose(berth==='reply'?'Photograph the rigging':'Ride on Hoda');
                    check(c.money===before&&c.f.ch3_press_berth===berth,'reporting berth');
                    berths.add(berth);
                }else choose(zaki?'Call Captain':sabri?'Pay 500':c.money>=3000?'Pay Yannis':'Unload');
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
            function alexFile(c){
                step('casebook');step('tool');
                const rows=Alex.rows(c);
                for(const entry of [...c.old.chapter1.storyFile,...c.old.flags.ch2_story,...c.f.ch3_story])
                    check(rows.some(row=>row.title.includes(entry.title)&&row.text.includes(entry.text)),
                        'missing casebook page '+entry.title);
                step('back');
            }
            function returnDocket(i,c){
                // A lead in the harbour may be followed by either route or
                // left alone. All three decisions must permit boarding.
                const action=['skip','desk','survey'][Math.floor(i/2)%3],h=c.old.chapter1,r=c.old.flags;
                check(c.f.heat===r.heat,'Alexandria lost publication exposure');
                const register=r.ch2_canal_index||(h.c1d_pilot==='private'?'private':h.c1d_sec_ledger?'ledger':h.c1d_pilot);
                if(register&&i%7!==0){
                    visit('books');choose('Check the 1994');
                    check(c.f.ch3_register===register,'wrong source for 1994 voyage');
                    registers.add(register);
                }
                if(action!=='skip'){
                    visit('yacht');choose('Trace the return docket');
                    const a=c.activity;
                    check(a?.kind==='docket','missing docket puzzle');
                    const tag=h.c1d_crate_photo?'R 16':'R 19';
                    const answer=a.slips.findIndex(([w,t])=>w==='W 47'&&t===tag);
                    check(answer===({bribe:0,fence:1,vest:2})[h.c1d_entry],'wrong Port Said reference');
                    if(a.pos===answer)step('right');
                    ok();check(a.hint&&!c.f.ch3_docket,'wrong docket accepted');
                    for(let n=0;n<3&&a.pos!==answer;n++)step('right');
                    ok();choose(action==='desk'?'Send Claire':'Seal the copy');
                    const access=r.ch2_press==='publish'?'reply':h.c1_exit==='deal'?'interview':
                        h.c1_exit==='legal'?'ministry':h.ch1d_magdy_paid?'magdy':'counter';
                    check(c.f.ch3_docket===action&&c.f.ch3_docket_route===access,'wrong source at the pier');
                    sources.add(access);
                    if(i%2){
                        visit(action==='desk'?'hotel':'survey');
                        choose(action==='desk'?'Ask for the reply':'Ask Hoda to weigh');
                        check(c.f.ch3_followup===(action==='desk'?'reply':'weight'),'missing follow-up');
                    }
                }
                dockets.add(action);
                const ids=c.f.ch3_story.map(s=>s.id);
                check(ids.includes('alex_ticket')&&ids.includes('alex_docket')===(action!=='skip')&&
                    new Set(ids).size===ids.length,'Alexandria reporting entries');
                alexFile(c);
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
                if(current().bg==='journalist')returnDocket(i,current());
                resume();
                gallery(i);harbour(i,reader);
                visit('bus');choose('Board');choose('Keep');
                const h=current().handoff;
                check(h?.flags.ch3_complete&&h.bag['Bronze star disk']&&h.money>=0&&
                    json(h.chapter2)===ticket&&!!h.flags.ch3_relief===!!(i%2),'bad Delta ticket');
                if(current().bg==='journalist'){
                    check(!!h.bag[negatives]===h.chapter2.chapter1.ch1d_magdy_paid&&
                        !!h.bag['Canal medal']===!!h.chapter2.chapter1.c1d_sec_medal&&
                        !!h.bag['Steamship poster']===!!h.chapter2.chapter1.c1d_sec_poster&&
                        h.flags.ch3_story.some(s=>s.id==='alex_ticket')&&
                        h.flags.ch3_story.some(s=>s.id==='alex_docket')===!!h.flags.ch3_docket,
                        'reporting material lost before the Delta');
                    reports.add(route);
                }
                const fixed=json(h);
                resume();
                visit('train');choose('Revisit');
                check(Game.state==='cairo'&&json(current().handoff)===ticket,'Cairo return rewrote ticket');
                visit('train');choose('Travel to Alexandria');
                check(Game.state==='alex'&&json(current().handoff)===fixed,'Delta ticket changed on return');
                if(current().bg==='journalist')alexFile(current());
            }
            // Use the actual nested ticket created above. Quick completion
            // samples one decision per stop and uses the in-game activity assist.
            // poke_voyage separately checks travel, visits, replay and side stories.
            const endings=new Set(),prices=new Set(),regions=new Set();
            function complete(i){
                const a=Alex.current,h=json(a.handoff),v=Voyage;
                const c=v.launch(v.initial(a),true);
                const press=k=>v.update(.1,{[k]:true});
                check(c.name===a.name&&c.bg===a.bg&&c.ch===4&&c.money===a.money,'Tanis arrival');
                check(c.f.ch3_scrolls===a.f.ch3_scrolls&&c.f.ch2_credit===a.handoff.chapter2.flags.ch2_credit,'missing provenance');
                let turn=0;
                while(!c.ending&&turn++<980){
                    if(c.dialog){
                        const d=c.dialog;
                        if(Array.isArray(d.next)){
                            const n=d.next.length;
                            const east=i%2?/Luxor copy/:/eastern road|Join the guides/;
                            const prefer={
                                6:[i%2?/desert permit|Siwa caravan/:/temple route/],
                                11:i%3?[ /Nubian Museum/, /Lake Nasser/ ]:[east],
                                12:[east],
                                14:[/Burn the archive/,/Hear his offer/,
                                    [/site number|emergency deposit/,/Hand over the field/,/collector’s packing/,/Bring a flame/][i%4]]
                            }[c.ch]||[];
                            d.sel=c.booked?0:(i+turn)%n;
                            if(!c.booked)for(const re of prefer){
                                const k=d.next.findIndex(r=>re.test(r[0]));
                                if(k>=0){d.sel=k;break;}
                            }
                        }
                        press('ok');continue;
                    }
                    if(c.game){press('tool');press('ok');continue;}
                    const s=v.current(c),goal=c.goal(),p=c.place(goal?.at);
                    check(s&&p&&v.canRide(c,p),'no route in '+c.def.title);
                    regions.add(c.def.title);
                    const l=v.leads(c,p,goal.spot).find(l=>l.main);
                    check(l&&v.choices(c,s).length,'no choice for '+goal.title);
                    v.scene(c,l);
                }
                check(c.ending&&c.credits&&c.report.length>10&&c.f.ch14_book,'incomplete finale');
                check(json(c.origin)===h&&json(a.handoff)===h,'Alexandria ticket changed');
                endings.add(c.ending);prices.add(c.f.ch14_book);
            }
            try{
                let i=0;
                for(const [bg,exit,last,press] of departures){
                    for(const reader of ['bishoy','wassef','foundation'])for(const credit of ['sealed','initials','byline']){
                        const variants=press?[press.paid?'paid':'unpaid',press.watch]:[];
                        route=[bg,last||exit,...variants,reader,credit].join('/');
                        const prior=depart(bg,exit,last,i,reader,press),chapter1=localStorage.getItem(slot);
                        const ticket=cairo(i,reader,credit,prior);
                        alexandria(i,reader,credit,ticket);
                        complete(i);
                        check(chapter1&&chapter1===localStorage.getItem(slot),'Chapter I save changed');
                        journeys.add(route);i++;
                    }
                }
                check(reports.size===108&&shifts.size===9&&interviews.size===3&&evidence.size===3&&
                    dockets.size===3&&sources.size===5&&registers.size===5&&berths.size===2,'reporting coverage');
                check(journeys.size===234&&orders.size===24&&chases.size===4&&boys.size===4&&
                    invitations.size===6&&fares.size===3&&scrolls.size===3&&
                    rescues.size===3&&boats.size===3&&empty>0&&retries>0,'route coverage');
                check(snapshot(original)===untouched,'original saves changed');
                check(endings.size===4&&regions.size===12,'campaign coverage '+[...endings]+' / '+[...regions]);
                return {journeys:journeys.size,endings:[...endings],book:[...prices],regions:regions.size,journalist:reports.size,entryPairs:shifts.size,
                    interviews:[...interviews],evidence:[...evidence],dockets:[...dockets],
                    sources:[...sources],registers:[...registers],berths:[...berths],
                    appointments:orders.size,chases:[...chases],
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
