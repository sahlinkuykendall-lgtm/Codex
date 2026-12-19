// Exercise motion, weather, surveillance and street activity on a disposable
// Cairo save. Use controller inputs for thresholds, dialogue and travel.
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
            const before=Game.SAVE,run=Game.set.run,motion=Game.set.motion;
            let key=before+'_life';
            while(localStorage.getItem(key)!==null||localStorage.getItem(key+'_cairo')!==null)key+='_';
            Game.SAVE=key;Game.set.run=0;Game.set.motion=0;
            const routes=['ghost','signal','file','custody','advance','receipt','roster','blind'];
            const json=JSON.stringify,checks=new Set();
            let c;
            function check(b,text){
                if(!b)throw Error([text,c?.old.c1_last,c?.f.stage,c?.dialog?.who,c?.dialog?.text,c?.show,c?.x,c?.y].join(' | '));
            }
            function tick(k='',keys={},n=1,dt=.04){
                for(let j=0;j<n;j++){
                    Game.keys=keys;Game.I=k?{[k]:true}:{};
                    Game.update(dt);Game.I={};Game.keys={};
                    if(Game.err)throw Game.err;
                }
            }
            function read(){
                for(let j=0;j<60&&c.dialog&&!Array.isArray(c.dialog.next);j++)tick('ok');
            }
            function choose(sub){
                read();let d=c.dialog;
                const i=d?.next.findIndex(([s])=>s.includes(sub));
                check(i>=0,'missing choice '+sub);
                for(let j=0;j<24&&d.sel!==i;j++)tick('down');
                for(let j=0;j<24&&d===c.dialog;j++)tick('ok');
                read();
            }
            function begin(i){
                Cairo.preview();c=Cairo.current;
                const choices=c.dialog.next;
                choose(choices[i+(choices.length===9?1:0)][0]);
                if(c.dialog?.who==='New departure')choose('Start this route');
                c=Cairo.current;
                check(c.old.c1_last===routes[i],'departure');
                c.money=0;
                if(i===4)choose('Photograph the second voucher');
                choose('Help push');
                tick('',{},8);
                check(!c.watch,'watch before room');
                tick('ok');c.y=165;c.stop=0;tick('ok');choose('Run tea downstairs');
                check(!c.watch&&c.f.stage==='cafe','room stage');
                c.y=245;c.stop=0;tick('ok');tick('',{},8);
                check(!c.room&&!!c.watch===[2,4,5].includes(i),'wrong early surveillance');
            }
            function reload(){
                const snapshot=json([c.f,c.old,c.x,c.y,c.watch,c.money,c.notes]);
                c.autosave();Cairo.open();c=Cairo.current;
                check(json([c.f,c.old,c.x,c.y,c.watch,c.money,c.notes])===snapshot,'reload divergence');
            }
            try{
                for(let i=0;i<routes.length;i++){
                    begin(i);
                    const old=json(c.old);
                    if(c.watch){
                        if(i===2){
                            tick('',{right:true},8);tick('',{},69);
                            check(c.watch?.heat>0&&c.watch.heat<1,'tail did not track');
                            tick('menu');const frozen=json(c.watch);
                            tick('',{},70);Game.draw();check(json(c.watch)===frozen,'pause');tick('back');
                            reload();tick('',{},160);check(c.f.watch_roof==='seen'&&c.f.watch_lodging,'tail did not call');
                            const loc=c.place('roof');c.x=loc.x;c.y=loc.y+24;c.stop=0;
                            tick('ok');c.y=165;c.stop=0;tick('ok');choose('downstairs bell');choose('tea sellers');
                            check(c.f.watch_help==='tea','warning');
                            c.room=null;c.go('roof');c.stop=0;c.f.ch2_engine=true;
                            tick('phone');c.col=4;c.sel=0;tick('ok');tick('ok');
                            check(!c.trip&&c.f.watch_joe&&c.notes.some(t=>t.title==='Another fare'),'passenger');
                        }else if(i===4){
                            tick('',{left:true,sneak:true},26);
                            check(Cairo.nearby(c)?.id==='car','could not examine vehicle');
                            tick('ok',{sneak:true});choose('Photograph the plate');
                            check(c.f.watch_plate&&c.f.watch_roof==='plate','plate');
                        }else{
                            tick('',{left:true},16);check(Cairo.nearby(c)?.id==='man','reader inaccessible');
                            tick('ok');choose('other bank');
                            check(c.f.watch_decoy&&c.f.watch_roof==='decoy','decoy');
                        }
                        checks.add(c.f.watch_roof);
                        check(!c.watch,'duplicate tail');
                    }
                    // After the café, the same street has a reason to be watched.
                    c.f.stage='library';c.f.ch2_ibrahim='paid';c.f.ch2_seat='chair';
                    c.go('gate');tick('',{},10);check(c.watch?.leg==='gate','gate tail');
                    if(!i){
                        c.f.ch2_engine=true;tick('phone');c.col=7;c.sel=0;tick('ok');tick('ok');
                        check(!c.trip&&c.f.watch_gate==='cab','cab');
                    }else{
                        tick('',{left:true,run:true},58);
                        check(!c.watch&&c.f.watch_gate==='lost','broke sight');
                    }
                    checks.add(c.f.watch_gate);
                    check(c.goal().id==='library'&&json(c.old)===old&&c.money===0&&c.bag['The Codex'],'main route altered');
                }
                // Real displacement controls framing. Confirm no leading drift
                // on a wall, stop, or turn. Distances agree at three tick rates.
                const trials=[];
                for(const hz of [20,60,120]){
                    CairoMotion.stop(c);c.x=1100;c.y=3456;c.stop=0;
                    tick('',{right:true},hz,1/hz);
                    const x=c.x,frame=json(CairoMotion.camera(c));
                    tick('',{},6,1/hz);
                    check(c.x===x&&frame===json(CairoMotion.camera(c)),'rest drift');
                    tick('',{left:true},1,1/hz);
                    check(c.x<x&&CairoMotion.camera(c)[0]<=JSON.parse(frame)[0],'reverse');
                    trials.push(x);
                }
                check(Math.max(...trials)-Math.min(...trials)<.01,'tick rate changes travel');
                c.go('museum');c.stop=0;c.x+=60;c.y=c.place('museum').y+1;
                const fixed=json(CairoMotion.camera(c));tick('',{up:true},45);
                check(fixed===json(CairoMotion.camera(c)),'camera moving into wall');
                const stormTime=1440+456+c.x/1600;c.time=stormTime;
                check(CairoAir.sample(c).storm>.9,'dust front');
                Game.draw();c.time+=60;check(CairoAir.sample(c).storm===0,'permanent storm');
                c.time=2520;check(CairoAir.sample(c).dusk>.9,'dusk');
                const locations=new Set();
                for(const p of CairoEvents.sites){
                    c.x=p.x-25;c.y=p.y+7;c.time=900;c.f.stage='meet';
                    for(let t=0;t<24&&!CairoEvents.active(c,p);t++)c.time=t*60;
                    if(CairoEvents.active(c,p))locations.add(p.id);
                    tick();Game.draw();
                }
                check(locations.size===8,'event availability '+[...locations].join(','));
                return {departures:routes.length,paths:[...checks],events:locations.size,rates:trials.length};
            }finally{
                Game.SAVE=before;Game.set.run=run;Game.set.motion=motion;
                localStorage.removeItem(key);localStorage.removeItem(key+'_cairo');
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Cairo life passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
