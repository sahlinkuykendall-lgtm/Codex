// From the repository root: node tools/poke_checks/poke_cairo.js
// Only finances and outdoor positions are fixtures. Use the normal door,
// walking, conversation, activity, checkpoint and departure handlers.
const path = require('path');
let pw;
try { pw = require('playwright'); }
catch (e) { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium } = pw;
const ROOT = path.resolve(__dirname, '../..');
const LAUNCH = process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } :
    (require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
(async () => {
    const browser = await chromium.launch(LAUNCH);
    try {
        const p = await browser.newPage({viewport:{width:960,height:600}});
        const errors=[];
        p.on('pageerror',e=>errors.push(e.message));
        await p.goto('file://' + ROOT + '/poke.html');
        await p.waitForFunction(()=>window.POKE_READY);
        const passed=await p.evaluate(()=>{
            const original=Game.SAVE, motion=Game.set.motion;
            const stored=key=>localStorage.getItem(key);
            const oldSave=stored(original), oldCairo=stored(original+'_cairo');
            let scratch=original+'_regression';
            while(stored(scratch)!==null||stored(scratch+'_cairo')!==null)scratch+='_';
            Game.SAVE=scratch;
            Game.set.motion=1;
            const current=()=>Cairo.current;
            const names=()=>current().dialog.next.map(pair=>pair[0]);
            const results=[];
            let route;
            function check(test,why){
                if(test)return;
                const c=current();
                throw Error([route,c?.f.stage,c?.room,c?.mode,c?.dialog?.who,why,
                    Array.isArray(c?.dialog?.next)?names().join(' / '):c?.dialog?.text].join(' | '));
            }
            function step(key='',keys={}){
                Game.I=key?{[key]:true}:{};
                Game.keys=keys;
                Game.update(.05);
                Game.I={};Game.keys={};
                if(Game.err)throw Game.err;
            }
            function read(){
                for(let n=0;n<100;n++){
                    const d=current().dialog;
                    if(!d||Array.isArray(d.next))return;
                    step('ok');
                }
                check(false,'conversation loop');
            }
            function choose(label){
                read();
                const d=current().dialog;
                check(Array.isArray(d?.next),'no prompt for '+label);
                const target=typeof label==='number'?label:names().findIndex(s=>s.includes(label));
                check(target>=0&&target<d.next.length,'missing option '+label);
                for(let n=0;n<35&&d.sel!==target;n++){
                    step('down'); // turn a page or move the option cursor
                    check(current().dialog===d,'unexpected selection on page turn');
                }
                check(d.sel===target,'cannot focus '+label);
                for(let n=0;n<32&&current().dialog===d;n++)step('ok');
                check(current().dialog!==d,'stalled at '+label);
            }
            function visit(id){
                read();
                const c=current();
                check(!c.dialog&&!c.mode,'unfinished interaction before '+id);
                c.go(id);
                for(let n=0;n<6;n++)step();
                check(Cairo.nearby(c)?.kind==='door','missing door '+id);
                step('ok');
                check(c.room===id,'could not enter '+id);
                for(let n=0;n<35&&c.y>181;n++)step('',{up:true,run:true});
                check(Cairo.nearby(c)?.kind==='talk','blocked path to '+id);
                step('ok');read();
            }
            function resume(){
                const storedState=JSON.parse(stored(scratch+'_cairo'));
                check(storedState?.old.c1_last===route,'checkpoint lost departure');
                Cairo.preview();choose('Continue Cairo');
                const c=current();
                check(!c.dialog&&!c.mode&&JSON.stringify(c.f)===JSON.stringify(storedState.f),'bad resume');
                check(!Cairo.solid(c,c.x,c.y),'blocked position on resume');
            }
            try{
                const departures=['ghost','signal','file','custody','advance','receipt','roster','blind'];
                for(const [i,last] of departures.entries()){
                    route=last;
                    Game.set.motion=i===3?0:1;
                    Cairo.preview();
                    choose(i+(names()[0].includes('Continue Cairo')?1:0));
                    if(current().dialog?.who==='New departure')choose('Start this route');
                    check(current().old.c1_last===last,'wrong Giza departure');
                    const prior=JSON.stringify(current().old);
                    const funds=i===5?12600:i===4?250:0;
                    current().money=funds;
                    if(last==='advance')choose('Photograph the second voucher');
                    choose('Help push');read();
                    check(current().goal().id==='roof','wrong arrival objective');
                    visit('roof');if(!i)Game.draw();
                    choose('Run tea');read();
                    check(current().f.ch2_rent==='tea'&&current().f.ch2_fare==='push','missing free room or fare');
                    check(current().goal().id==='cafe','roof did not lead to café');
                    if(i===0)resume();
                    visit('cafe');choose('Wait at the café');
                    choose(['Face the door','Take the mirror','Pull up the third chair'][i%3]);
                    if(i%2)choose('Watch the corner table');
                    if(i>=4)choose('Count the helmets');
                    choose('Miriam sent me');read();
                    check(names().some(n=>n.includes('delivery yard'))===(i>=4),'scooter shortcut not gated');
                    const way=i>=4?'yard':i%2?'roof':'lane';
                    choose({yard:'delivery yard',roof:'roofs',lane:'stallholders'}[way]);
                    check(current().mode==='chase','chase did not open');
                    if(!i)Game.draw();
                    step('phone');check(current().hold,'pause did not engage');
                    step('back');step('phone');
                    if(i===0){
                        step('back');step('back');step('back');
                        check(!current().f.ch2_rescue,'escape made a rescue decision');
                    }else if(i===3){
                        // Deliberately miss every jump. Both landing choices
                        // must remain available from the lower lane.
                        step('ok');
                        for(let n=0;n<120;n++)step();
                        step('ok');
                        for(let n=0;n<150;n++)step();
                        step('ok');
                    }else{
                        step('ok');step('ok');step('ok'); // untimed start, two jumps
                        if(i%2===0)step('right'); // bypass the blocked stair
                        step('ok');
                        for(let n=2;n<({roof:5,lane:4,yard:3})[way];n++)step('ok');
                        step('ok'); // horn
                    }
                    if(i%2===0)step('right');
                    step('ok');read();
                    const chase=current().f;
                    check(chase.ch2_rescue===(i%2?'boy':'bag')&&chase.ch2_chase===(!i||i===3?'lower':'clean'),'wrong landing');
                    if(way==='yard')check(chase.ch2_rider==='seen','missed rider shortcut');
                    choose(i%2?'Report the theft':'Let him go');read();
                    check(current().goal().id==='library'&&current().bag['The Codex']===1,'lost Codex after chase');
                    if(i===1||i===2){
                        visit('wedding');
                        visit('samira');choose('Speak to the drummer');choose('Play the first dance');read();
                        visit('tailor');choose('Collect the wedding dress');choose('Open the fold');read();
                        visit('wedding');choose('Join the wedding');choose('Follow the drummer');
                        check(current().mode==='dance','missing dance');Game.draw();
                        if(i===1)step('back');
                        else for(const key of ['ok','left','left','right','up','right','right','left','up','ok'])step(key);
                        read();
                        check(current().f.ch2_danced===(i===2)&&current().bag['Fahmy invitation']===1,'wedding outcome');
                        check(current().goal().id==='library'&&current().money===0,'wedding changed the main objective or balance');
                    }
                    visit('library');choose('see the page first');
                    if(i===4){choose('Foundation’s terms');choose('Give Vasse');}
                    else choose(i===5?'Hire Wassef':'Study with Bishoy');
                    choose('Record only');choose('shift stamp');
                    choose(i%2?'Send approved initials':'Decide before leaving Cairo');
                    choose(i===5?'Wait until Saturday':'Open the tracing');read();
                    check(current().mode==='tracing','tracing did not open');
                    if(!i)Game.draw();
                    if(!i)step('back');
                    else for(const key of ['right','ok','up','up','up','ok','up','ok','right','ok','right','right','ok'])step(key);
                    step('ok');choose(i%2?'Pin Martha':'Mark the reading');read();
                    check(current().f.ch2_assisted===!i&&current().f.ch2_read,'reading outcome lost');
                    check(current().f.ch2_reader===(i===4?'foundation':i===5?'wassef':'bishoy'),'reader changed');
                    check(current().goal().options?.length===4,'expected four appointments');
                    if(i===5)resume();
                    const meetings=['museum','police','gebali','villa'];
                    if(i%2)meetings.reverse();
                    for(const id of meetings){
                        check(current().goal().options?.includes(id),'missing meeting '+id);
                        visit(id);
                        if(id==='museum')choose(i>=6?'minibus crew':'Reconstruct the timeline');
                        if(id==='police'){choose(i%2?'Somebody else':'Use my name');choose('Keep the evidence');}
                        if(id==='gebali'){
                            if(names().some(s=>s.includes('Wait until')))choose('Wait until');
                            choose(i%2||!i?'Leave it on':'Break the seal');
                        }
                        if(id==='villa'){choose('Who did the inventory');choose('Let the first course');choose('keeping it');}
                        read();
                    }
                    check(current().goal().id==='train','station did not unlock');
                    visit('train');choose('Line up the stitch holes');read();
                    const mode=i===5?'car':i===4?'train':'shift';
                    const option={car:'Hire a car',train:'Train to Alexandria',shift:'Carry books'}[mode];
                    choose(option);choose('Go back');read();
                    check(!current().f.ch2_travel&&!current().handoff,'premature departure');
                    choose(option);choose(i%2?'Leave for Alexandria':'Seal the account');read();
                    const c=current(),h=c.handoff;
                    check(h?.flags.ch2_complete&&h.flags.ch2_travel===mode,'missing departure');
                    check(h.money===0&&h.bag['The Codex']===1,'fare or custody error');
                    check(h.flags.ch2_credit===(i%2?'initials':'sealed'),'lost account decision');
                    check(JSON.stringify(h.chapter1)===prior,'prior choices mutated');
                    const fixed=JSON.stringify(h);
                    choose('Keep exploring');read();
                    if(!i){
                        resume();visit('gebali');choose('Break the seal');read();
                        check(current().f.ch2_invoice&&!current().handoff.flags.ch2_invoice,'parcel follow-up bled into departure');
                    }
                    check(JSON.stringify(current().handoff)===fixed,'revisit rewrote departure');
                    results.push([last,chase.ch2_approach,h.flags.ch2_reader,mode].join('/'));
                }
                check(stored(original)===oldSave&&stored(original+'_cairo')===oldCairo,'original saves changed');
                return results;
            }finally{
                localStorage.removeItem(scratch+'_cairo');
                localStorage.removeItem(scratch);
                Game.SAVE=original;Game.set.motion=motion;
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Cairo departures passed',passed);
    } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
