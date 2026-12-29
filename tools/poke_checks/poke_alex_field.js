// Player-directed walkthrough. No warping during any activity.
const path=require('path');
let pw;
try {pw=require('playwright');} catch(e) {pw=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');}
const { chromium } = pw;
const root=path.resolve(__dirname,'../..');
(async()=>{
    const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{});
    try{
        const p=await browser.newPage({viewport:{width:960,height:600}}),errors=[];
        p.on('pageerror',e=>errors.push(e.message));
        await p.goto(process.env.POKE_HTML?require('url').pathToFileURL(process.env.POKE_HTML).href:'file://'+root+'/poke.html');
        await p.waitForFunction(()=>window.POKE_READY);
        const passed=await p.evaluate(()=>{
            const save=Game.SAVE,run=Game.set.run,motion=Game.set.motion;
            Game.SAVE='test_alex_field';Game.set.motion=Game.set.run=false;
            const check=(v,msg)=>{if(!v)throw Error(msg);};
            try{
                Alex.preview();Alex.current.dialog.next[0][1]();
                const c=Alex.current;
                c.film=null;c.dialog=null;c.stop=c.notice=c.shade=0;
                let result;
                c.resolve=r=>{result=r;};
                const tick=(key='',dt=.04)=>Alex.update(dt,{[key]:true});
                const hit=(...keys)=>keys.forEach(k=>tick(k));
                const ok=()=>tick('ok');
                const move=(x,y,fast=false)=>{
                    const s=c.activity;
                    for(let i=0;i<1200;i++){
                        const dx=x-s.x,dy=y-s.y;
                        if(Math.max(Math.abs(dx),Math.abs(dy))<6){Game.keys={};return;}
                        Game.keys={left:dx<=-5,right:dx>=5,down:dy>=5,up:dy<=-5,run:fast};
                        tick();
                        if(s.page)break;
                    }
                    throw Error('Cannot reach '+[x,y]+' from '+[s.x,s.y]+(s.page?.who||''));
                };
                for(const manifest of ['radio','carbon']){
                    result=null;c.f.ch3_manifest=manifest;c.play('dive');Game.draw();ok();
                    const d=c.activity;
                    tick('cam');check(d.found[0],'sonar');
                    const air=d.air;hit('map','tool','tool');Game.draw();tick('map');
                    check(d.air===air&&!d.assist,'chart must pause the dive');
                    Game.keys={sneak:true};tick();check(d.dark,'glide');
                    tick('',3.2);check(d.spent&&!d.dark,'glide limit');
                    Game.keys={};tick('',6);check(d.quiet===3&&!d.spent,'glide recharge');
                    move(580,268);move(650,701);
                    tick('cam');Game.draw();check(d.supply[0],'tank not charted');
                    const before=d.air;ok();check(d.air>before&&d.used[0],'air refill');
                    const after=d.air;ok();check(d.air<after,'repeat refill');
                    move(1080,723);move(1320,688);move(1745,696);ok();
                    move(2000,725);ok();check(d.disk,'disk pickup');
                    move(1753,198,true);move(1080,210,true);move(165,117,true);ok();
                    check(result?.won&&!d.assist&&d.air>0&&c.f.ch3_survey_sites.length===1,'surface '+manifest);
                }
                c.play('sight');tick('cam');Game.draw();check(c.activity.trace,'sight trace');
                result=null;hit('right','ok');check(result?.won,'sight alignment');
                c.play('stars');result=null;hit('tool','ok');Game.draw();
                check(c.activity.hint&&!result,'unmatched free rings');
                hit('right','right','right','down','left','left','down','right','ok');
                check(result?.won,'three independent rings');
                c.play('docket');result=null;tick('tool');Game.draw();
                ok();check(c.activity.hint&&!result,'misaligned edges');
                hit('up','up');
                if(c.activity.pos===c.activity.match)tick('right');
                ok();check(c.activity.hint&&!result,'wrong carbon');
                for(let i=0;i<3&&c.activity.pos!==c.activity.match;i++)tick('right');
                ok();check(result?.won,'matching carbon');
                const gallery=()=>{
                    c.f.ch3_permit=false;c.play('tomb');const s=c.activity;ok();
                    move(657,182);Game.keys={sneak:true};tick('pebble');Game.draw();
                    check(s.pebbles===1&&s.lure===1,'first distraction');
                    move(412,180,true);ok();check(s.gate,'sluice');
                    ok();check(s.gate.tried&&!s.cistern,'sluice low');Game.draw();
                    hit('right','right','right','up','ok','ok');check(s.cistern,'sluice aligned');
                    move(363,180,true);Game.keys={sneak:true};tick('pebble');
                    check(s.pebbles===0&&s.lure===0,'second distraction');
                    move(52,180,true);hit('ok','ok');move(265,169);ok();
                    hit('left','ok','left','ok','left','ok','ok','ok');
                    check(s.area===2&&s.page?.choices?.length===4,'hoist choices');Game.draw();
                    return s;
                };
                result=null;
                let s=gallery();hit('up','ok');check(s.manual,'manual rescue');
                move(72,164);ok();Game.draw();tick('left');check(s.gear.miss,'drum feedback');
                hit('up','right','down','left');move(408,164);ok();Game.draw();
                hit('up','up','up','ok');move(240,180);ok();Game.draw();
                hit('left','right','left','right');tick('',1);Game.draw();ok();
                check(s.rescue==='lifted'&&s.area===3,'manual rescue outcome');
                move(121,160);move(240,160);hit('ok','ok');
                move(179,160);move(179,222);move(240,222);hit('ok','ok');
                check(result?.won&&result.cistern&&result.freed,'chamber resolution');
                s=gallery();ok();tick('',23);check(s.rescue==='late','timeout');
                hit('down','ok');check(!s.rescue&&!s.slow&&!s.task&&s.seconds===22,'retry');
                move(72,164);ok();move(408,164);ok();move(240,180);ok();
                check(s.rescue==='lifted'&&s.seconds>0,'timed finish');
                return {dives:2,rescues:2,clock:Math.round(s.seconds),freeRings:true,carbon:true};
            }finally{
                Game.SAVE=save;Game.keys={};Game.set.run=run;Game.set.motion=motion;
                localStorage.removeItem('test_alex_field_alex');
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Alexandria fieldwork passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
