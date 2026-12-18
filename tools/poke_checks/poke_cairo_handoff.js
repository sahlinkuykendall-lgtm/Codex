// Run from the repository root with node tools/poke_checks/poke_cairo_handoff.js.
// Each route uses a fresh browser context and the regular game, save and title
// handlers. Start at the last decision so earlier quests need no automation.
const path = require('path');
let pw;
try { pw = require('playwright'); }
catch (e) { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium } = pw;
const ROOT = path.resolve(__dirname, '../..');
const LAUNCH = process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } :
    (require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});

async function run(browser,route) {
    const p=await browser.newPage({viewport:{width:960,height:600}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    try {
        await p.goto('file://'+ROOT+'/poke.html');
        await p.waitForFunction(()=>window.POKE_READY);
        await p.evaluate(route=>{
            const check=(v,msg)=>{if(!v)throw Error(route+' / '+msg);};
            function step(key){
                Game.I=key?{[key]:true}:{};
                Game.update(.05);
                Game.I={};
                if(Game.err)throw Game.err;
            }
            function titleCairo(){
                check(Game.state==='title'&&Title.items().includes('CAIRO'),'title has no Cairo option');
                for(let i=0;i<10&&Title.items()[Title.sel]!=='CAIRO';i++)step('down');
                step('ok');
                check(Game.state==='cairo','title did not enter Cairo');
            }
            function gizaTitle(){
                Menu.toggle();
                for(let i=0;i<16&&Menu.MAIN[Menu.sel]!=='TITLE SCREEN';i++)step('down');
                step('ok');
                for(let i=0;i<15&&Game.fade;i++)step();
                check(Game.state==='title','could not return to title from Giza');
            }
            window.handoffTest={check,step,titleCairo,gizaTitle};
            Game.SAVE+='_handoff_'+route;
            Game.set.motion=1;
            Cairo.invalidate();
            check(!Title.items().includes('CAIRO'),'new slot offers Cairo');
            const bg=['inspector','fixer'].includes(route)?route:'archaeologist';
            Object.assign(Game.player,{name:'Mina',gender:'f',bg,choices:{...CHOICES_F}});
            Game.resetWorld();
            [Game.player.x,Game.player.y]=Game.maps.ch1.spawn;
            Game.enter(Game.maps.ch1);
            Game.state='play';
            const s=Story.s,f=s.flags;
            s.money=2700;s.clock=1600;
            Game.bag={'The Codex':1,'Mint Tea':2};
            if(route==='legacy'){
                Object.assign(f,{ch1_complete:true,c1_exit:'legal',codex:true});
                check(Game.save(),'legacy save failed');
                gizaTitle();titleCairo();
                return;
            }
            if(route==='inspector'){
                Object.assign(f,{c1_exit:'legal',ch1b_samy_fate:'fled'});
                c1bChapterEnd();
            }else if(route==='fixer'){
                Object.assign(f,{c1_exit:'deal',c1c_left_by:'lorry',ch1c_zaki_saved:false,c1c_tracker:'reef'});
                s.heat=3;s.debt=40000;
                c1cChapterEnd();
            }else{
                Object.assign(f,{codex:true,salon_visit:true,seat_copy:'private'});
                c1aChapterEnd('deal','advance');
                check(EndCard.film&&EndCard.open,'no departure film');
                step('back');
                check(!EndCard.film&&EndCard.open,'skipping the film dismissed the card');
                check(f.c1_handoff.money===7700&&f.c1_handoff.clock===1600,'advance was not recorded once');
            }
            for(let i=0;i<24;i++)step();
            check(EndCard.open&&EndCard.t>=1,'no active chapter card');
            if(route==='explore'){
                step('ok');
                check(Game.state==='play'&&!EndCard.open,'Keep exploring left Giza');
                // Acquire a different invitation, spend money and lose an item
                // after departure. Only the old save should see these changes.
                s.money=77;s.clock=5100;
                delete f.salon_visit;f.manifest_visit=true;
                delete Game.bag['Mint Tea'];Game.bag['Half-burned papers']=1;
                check(Game.save(),'free play save failed');
                gizaTitle();titleCairo();
            }
        },route);
        if(!['explore','legacy'].includes(route)){
            await p.keyboard.press('c');
            await p.waitForFunction(()=>Game.state==='cairo');
        }
        const summary=await p.evaluate(route=>{
            const {check,step,titleCairo,gizaTitle}=window.handoffTest;
            const c=Cairo.current, raw=localStorage.getItem(Game.SAVE);
            const from=JSON.parse(raw);
            check(Game.state==='cairo'&&!EndCard.open&&c.f.stage==='arrival','wrong initial scene');
            check(c.bg===from.bg&&c.name==='Mina'&&c.bag['The Codex']===1,'lost identity or book');
            check(c.bag['Mint Tea']===2&&!c.bag['Half-burned papers'],'inventory leaked across chapters');
            const arrival=route==='inspector'?490:route==='fixer'?640:1655;
            check(c.old.clock===1600&&c.time===arrival,'wrong departure time '+c.time);
            if(route==='fixer'){
                check(c.old.ch1c_zaki_saved===false&&c.old.c1c_tracker==='reef','lost coastal choices');
                check(c.dialog.text.includes('lorry'),'wrong vehicle');
                check(c.old.heat===3&&c.old.debt===40000,'lost heat or debt');
            }else if(route==='inspector'){
                check(c.old.ch1b_samy_fate==='fled'&&c.dialog.text.includes('SAQ/EV/0419'),'wrong Saqqara handoff');
            }else if(route==='legacy'){
                check(!from.story.flags.c1_handoff&&!from.story.flags.c1_last,'legacy fixture invalid');
                check(c.old.c1_last==='file'&&c.old.c1_exit==='legal','no legacy fallback');
                check(!c.old.salon_visit&&!c.old.manifest_visit&&!c.old.lena_log,'invented invitation or evidence');
            }else{
                check(c.old.salon_visit&&!c.old.manifest_visit&&c.old.seat_copy==='private','late invitation leaked');
                check(c.old.c1_last==='advance'&&c.old.c1_exit==='deal','wrong Giza exit');
                check(JSON.stringify(c.old)===JSON.stringify(from.story.flags.c1_handoff),'frozen record changed');
                if(route==='explore')check(from.story.money===77&&from.bag['Half-burned papers']===1,'free play save overwritten');
            }
            const funds=['card','explore'].includes(route)?7700:2700;
            check(c.money===funds,'duplicated or lost chapter-one money');
            // Pick the first answer at reception and pay the taxi meter once.
            for(let i=0;i<70&&c.dialog;i++){
                const d=c.dialog;
                const meter=Array.isArray(d.next)?d.next.findIndex(([label])=>label.includes('meter')):-1;
                step(meter>=0&&d.sel!==meter?'down':'ok');
            }
            check(!c.dialog&&c.f.stage==='roof'&&c.money===funds-95,'fare or arrival objective');
            const snapshot=JSON.stringify(c.old);
            c.bag['Mint Tea']=1;
            step('menu');step('up');step('ok');
            check(Game.state==='title','Cairo pause menu failed');
            check(localStorage.getItem(Game.SAVE)===raw,'Cairo changed the old save');
            if(route==='explore'){
                // Return to the continued game after Cairo has its own save.
                for(let i=0;i<10&&Title.items()[Title.sel]!=='CONTINUE';i++)step('down');
                step('ok');
                for(let i=0;i<16&&Game.fade;i++)step();
                check(Game.state==='play'&&Story.s.money===77&&Game.bag['Half-burned papers'],'Continue lost free play');
                Game.bag['Mint Tea']=8;Story.s.money=700;
                check(Game.save(),'could not save resumed Giza');
                gizaTitle();
            }
            titleCairo();
            const resumed=Cairo.current;
            check(!resumed.dialog&&resumed.f.stage==='roof','resume replayed the opening or asked to replace itself');
            check(resumed.money===funds-95&&resumed.bag['Mint Tea']===1,'Cairo progress was reset');
            check(JSON.stringify(resumed.old)===snapshot,'resume changed initial conditions');
            check(!Cairo.solid(resumed,resumed.x,resumed.y),'arrival blocked');
            return [route,resumed.bg,resumed.money].join('/');
        },route);
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Cairo handoff passed',summary);
    }finally{await p.close();}
}

(async()=>{
    const browser=await chromium.launch(LAUNCH);
    try {
        for(const route of ['card','explore','legacy','inspector','fixer'])await run(browser,route);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
