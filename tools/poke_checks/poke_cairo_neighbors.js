// From the repository root run node tools/poke_checks/poke_cairo_neighbors.js.
// Reach each street conversation from the adjacent taxi drop using movement
// input. Replay choices from checkpoints, without calling their handlers.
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
            const pairs=[
                ['roof','gate','ribbon','loft'],['printers','train','board','tickets'],
                ['masons','workshop','wall','fountain'],['church','stalls','choir','folio'],
                ['gallery','hotel','window','family'],['samira','garage','open','road'],
                ['dock','hospital','flag','bell'],['museum','lab','show','album']
            ];
            const departures=['ghost','signal','file','custody','advance','receipt','roster','blind'];
            const stored=k=>localStorage.getItem(k),json=JSON.stringify;
            const original=Game.SAVE,oldSave=stored(original),oldCairo=stored(original+'_cairo');
            let key=original+'_neighbors_test';
            while(stored(key)!==null||stored(key+'_cairo')!==null)key+='_';
            const slot=key+'_cairo',outcomes=new Set(),reached=new Set();
            let c,route,spot,prior,leaves=0,reloads=0,tracked=0;
            function check(ok,why){
                if(!ok)throw Error([route,spot,c?.dialog?.who,why,c?.dialog?.text].join(' | '));
            }
            function step(button='',keys={}){
                Game.I=button?{[button]:true}:{};
                Game.keys=keys;
                Game.update(.05);
                Game.I={};Game.keys={};
                if(Game.err)throw Game.err;
            }
            function read(){
                for(let i=0;i<96&&c.dialog&&!Array.isArray(c.dialog.next);i++)step('ok');
                check(!c.dialog||Array.isArray(c.dialog.next),'conversation never ends');
            }
            function choose(index){
                read();
                const d=c.dialog;
                if(typeof index==='string')index=d?.next.findIndex(o=>o[0].includes(index));
                check(d&&index>=0&&index<d.next.length,'missing choice');
                for(let n=0;n<32&&d.sel!==index;n++)step('down');
                check(c.dialog===d&&d.sel===index,'unreachable choice '+index);
                for(let n=0;n<32&&c.dialog===d;n++)step('ok');
                check(c.dialog!==d,'choice did not advance');
                read();
            }
            function start(i){
                route=departures[i];spot='departure';
                Cairo.preview();c=Cairo.current;
                choose(i+Number(c.dialog.next[0][0].includes('Continue Cairo')));
                if(c.dialog?.who==='New departure')choose('Start this route');
                c=Cairo.current;
                check(c.old.c1_last===route,'wrong departure');
                prior=json(c.old);
                c.money=0;
                if(route==='advance')choose('Photograph the second voucher');
                choose('Help push');
                check(!c.dialog&&c.f.stage==='roof','arrival did not finish');
            }
            function settle(){
                for(let i=0;i<12&&c.stop>0;i++)step();
                check(!c.dialog&&!c.mode&&!c.show&&!(c.stop>0),'input did not resume');
            }
            function approach(id){
                spot=id;
                const s=CairoCorners.spots.find(x=>x.id===id);
                check(s,'missing corner');
                c.go(id);settle();
                check(Cairo.nearby(c)?.kind==='door','corner took over door');
                for(const axis of ['x','y']){
                    const [less,more]=axis==='x'?['left','right']:['up','down'];
                    for(let n=0;n<54&&Math.abs(c[axis]-s[axis])>5;n++)
                        step('',{[c[axis]<s[axis]?more:less]:true});
                }
                check(!c.room&&!Cairo.solid(c,c.x,c.y)&&Math.hypot(c.x-s.x,c.y-s.y)<16,'unreachable corner');
                const near=Cairo.nearby(c);
                if(CairoCorners.active(c,id)){
                    check(near?.kind==='corner'&&near.id===id&&near.label,'missing interaction');
                    if(!reached.has(id))Game.draw();
                    reached.add(id);
                }else check(near?.kind!=='corner','unearned invitation');
            }
            function restored(data){
                Object.assign(c,{streetPin:null,taxiPin:null,streetVisit:null},JSON.parse(data));
                c.stop=0;c.near=null;c.notice=0;c.dialog=null;
            }
            function reload(data){
                restored(data);
                check(c.autosave(),'unable to write test checkpoint');
                Cairo.open();c=Cairo.current;reloads++;
                const saved=JSON.parse(data);
                for(const k of ['f','old','money','time','bag','notes','x','y','pin','streetPin','handoff'])
                    check(json(c[k])===json(saved[k]),'reload changed '+k);
                check(!Cairo.solid(c,c.x,c.y),'invalid checkpoint');
            }
            function integrity(){
                check(json(c.old)===prior&&c.bag['The Codex']===1,'changed evidence or departure');
                check(c.f.stage==='roof'&&c.f.ch2_fare==='push'&&c.goal().id==='roof'&&!c.handoff,
                    'street visit changed main route');
                check(Number.isFinite(c.money)&&c.money>=0,'invalid balance');
                check(new Set(c.notes.map(n=>n.title)).size===c.notes.length,'duplicated casebook entry');
            }
            function follow(id){
                step('casebook');
                const pages=CairoView.pages(c),index=pages.findIndex(p=>p.street&&p.track===id);
                check(index>=0&&CairoCorners.visible(c,id),'no casebook lead to '+id);
                for(let n=0;n<index;n++)step('down');
                step('track');
                check(!c.show&&c.streetPin===id,'casebook failed to pin '+id);
                const points=CairoRoute.line(c,CairoRoute.target(c));
                const [x,y]=points[points.length-1];
                for(let n=1;n<points.length;n++){
                    const [u,v]=points[n-1],dx=points[n][0]-u,dy=points[n][1]-v;
                    const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/2));
                    for(let i=1;i<=steps;i++)
                        if(Cairo.solid(c,u+i*dx/steps,v+i*dy/steps))check(false,'route blocked to '+id);
                }
                const near=Cairo.nearby({...c,x,y});
                check(near?.kind==='corner'&&near.id===id,'trail ends at wrong interaction '+id);
                step('track');
                check(!c.streetPin&&CairoRoute.target(c).id===c.goal().id,'cannot resume story route');
                tracked++;
            }
            // A branch point is replayed from outside the conversation.
            // This catches hidden callbacks mutating flags while turning pages.
            function branches(id){
                approach(id);
                check(c.autosave(),'missing checkpoint');
                const base=stored(slot),pending=[[]],results=[];
                while(pending.length){
                    const path=pending.pop();
                    check(path.length<12&&results.length<96,'dialogue loop');
                    restored(base);
                    step('ok');
                    check(c.dialog,'interaction did not start');
                    read();
                    for(const n of path)choose(n);
                    if(c.dialog){
                        const options=c.dialog.next;
                        check(options.length&&options.every(([label,run])=>label&&typeof run==='function'),
                            'dead option');
                        for(let n=0;n<options.length;n++)pending.push(path.concat(n));
                    }else{
                        check(!c.mode&&!c.show,'unexpected screen');
                        integrity();
                        const state=stored(slot);
                        const saved=JSON.parse(state);
                        for(const k of ['f','old','bag','money','notes'])
                            check(json(saved[k])===json(c[k]),'conversation failed to save '+k);
                        leaves++;results.push(saved);
                    }
                }
                return results;
            }
            function solve(first,second,round){
                const flag='street_'+first;
                check(!CairoCorners.active(c,second)&&!CairoCorners.visible(c,second)&&!c.f[flag],
                    'premature second act '+second);
                approach(second);
                const before=json(c.bag),attempts=branches(first);
                const left=attempts.find(s=>!s.f[flag]);
                check(left&&!CairoCorners.active(left,second)&&json(left.bag)===before,
                    'cannot walk away without accepting '+first);
                const choices=attempts.filter(s=>s.f[flag]?.startsWith('+'));
                check(choices.length,'cannot start '+first);
                if(first==='gallery'){
                    const glass=!!(c.old.route_plate||c.visited['gallery#']||c.f.street_museum==='show'||
                        route==='receipt'||(route==='advance'&&c.f.ch2_voucher==='photo'));
                    check(choices.some(s=>s.f[flag]==='+negative')===glass,'unearned or missing plate clue');
                }
                const solved=[];
                for(const start of choices){
                    if(!round){
                        reload(json(start));follow(second);
                    }else restored(json(start));
                    check(CairoCorners.active(c,second),'lead did not unlock '+second);
                    const paths=branches(second).filter(s=>s.f[flag]&&!s.f[flag].startsWith('+'));
                    check(paths.length,'no resolution for '+start.f[flag]);
                    for(const path of paths){
                        outcomes.add(first+'/'+path.f[flag]);
                        solved.push(path);
                    }
                }
                // One departure lets Iman answer the radio signal. Only
                // visitors with a crew contact can call the minibus group.
                const links={roof:'street_echo',printers:'street_bus',samira:'street_minibus'};
                if(links[first]){
                    const eligible=first==='roof'?route==='signal':['roster','blind'].includes(route);
                    check(solved.some(s=>s.f[links[first]])===eligible,'incorrect Giza callback '+first);
                    if(first==='printers')check(solved.every(s=>!s.f.street_bus||s.f.street_bus===route),
                        'changed permission to share names');
                }
                const selected=solved[round%solved.length];
                reload(json(selected));
                check(!CairoCorners.visible(c,second)&&!CairoView.pages(c).some(p=>p.street&&p.track===second),
                    'stale route to '+second);
                for(const id of [first,second]){
                    if(!CairoCorners.active(c,id))continue;
                    for(const after of branches(id)){
                        check(after.f[flag]===selected.f[flag],'revisit changed outcome');
                        check(json(after.bag)===json(selected.bag)&&after.money===selected.money,'repeated award');
                    }
                }
                restored(json(selected));
            }
            function visit(id){
                spot=id;
                c.go(id);settle();step('ok');settle();
                check(c.room===id,'blocked door');
                for(let n=0;n<32&&c.y>181;n++)step('',{up:true});
                check(Cairo.nearby(c)?.kind==='talk','blocked host');
                step('ok');read();
            }
            try{
                Game.SAVE=key;
                for(const i of departures.keys()){
                    start(i);
                    for(const [first,second] of (i%2?pairs.slice().reverse():pairs))solve(first,second,i);
                    integrity();
                    visit('roof');choose('Run tea');
                    check(c.goal().id==='cafe','side choices blocked the appointment');
                    visit('cafe');
                    if(c.time<2520)choose('Wait at the café');
                    choose('Face the door');
                    check(c.f.stage==='chase'&&c.f.ch2_seat==='door','café did not advance');
                    check(pairs.every(([id])=>outcomes.has(id+'/'+c.f['street_'+id])),'street progress lost');
                }
                for(const [first,,a,b] of pairs)for(const outcome of [a,b])
                    check(outcomes.has(first+'/'+outcome),'missing outcome '+first+'/'+outcome);
                check(stored(original)===oldSave&&stored(original+'_cairo')===oldCairo,'live save overwritten');
                return {departures:departures.length,spots:reached.size,outcomes:outcomes.size,leaves,reloads,tracked};
            }finally{
                localStorage.removeItem(slot);
                localStorage.removeItem(key);
                Game.SAVE=original;
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Cairo neighbors passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
