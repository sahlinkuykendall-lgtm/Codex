// Alexandria • Cairo departure, foot routes, city travel, activities and revisits.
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
            const original=Game.SAVE;
            const check=(v,msg)=>{if(!v)throw Error(msg);};
            const step=(key,dt=.04)=>{
                const I=key?{[key]:true}:{};
                if(Game.state==='alex')Alex.update(dt,I);else Cairo.update(dt,I);
            };
            let c,restores=0,routes=0;
            const all=new Set();
            const read=()=>{
                let n=0;
                while(c.dialog&&!Array.isArray(c.dialog.next)){
                    if(++n>70)throw Error('dialogue loop');step('ok');
                }
            };
            const choose=prefix=>{
                read();const d=c.dialog;
                const i=d?.next.findIndex(q=>q[0].startsWith(prefix));
                check(i>=0,'missing '+prefix+' at '+c.f.stage+' '+d?.next.map(q=>q[0]));
                d.sel=i;step('ok');read();
            };
            function visit(id){
                c.stop=0;c.go(id);step('ok');check(c.room===id,'door '+id);
                Game.keys={up:true};
                for(let i=0;i<36&&AlexCity.nearby(c)?.kind!=='host';i++)step();
                Game.keys={};step();check(AlexCity.nearby(c)?.kind==='host','host '+id);
                step('ok');read();
            }
            function reload(){
                const record=JSON.stringify(c.old),stage=c.f.stage;
                Alex.open();c=Alex.current;restores++;
                check(!c.dialog&&c.f.stage===stage&&JSON.stringify(c.old)===record,'restore '+stage);
            }
            const ok=()=>step('ok');
            const move=(x,y)=>Object.assign(c.activity,{x,y});
            let key;
            for(let i=0;i<9;i++){
                key=original+'_check_alex_'+i;
                while(localStorage.getItem(key+'_alex')||localStorage.getItem(key+'_cairo'))key+='_';
                Game.SAVE=key;
                try{
                    const reader=['bishoy','wassef','foundation'][Math.floor(i/3)],credit=['sealed','initials','byline'][i%3];
                    Cairo.preview();c=Cairo.current;
                    const route=c.dialog.next.find(q=>q[0].startsWith('Crew'));
                    route[1]();if(Cairo.current.dialog?.who==='New departure')Cairo.current.dialog.next[0][1]();
                    c=Cairo.current;c.dialog=null;
                    if(i===8){c.bg='fixer';c.old.ch1c_zaki_saved=true;}
                    Object.assign(c.f,{ch2_reader:reader,ch2_scan:reader==='foundation',ch2_credit:credit,
                        ch2_stamp:i%2===1,ch2_travel:i===0?'shift':i===8?'car':'train',
                        ch2_package:'opened',ch2_offer:'terms',ch2_crew:'museum',ch2_chase:i?'caught':'lost'});
                    c.money=i===0?0:4500;c.finish();
                    const old=JSON.stringify(c.handoff);
                    ok();check(Game.state==='alex','train handoff');
                    c=Alex.current;read();check(c.f.stage==='window','arrival');
                    if(!i){
                        check(Title.items().includes('ALEXANDRIA'),'title entry');
                        for(const dest of c.places.concat(AlexCity.stops,AlexCity.quay)){
                            c.pin=dest.id;
                            for(const p of c.places){
                                c.go(p.id);check(!AlexCity.solid(c,c.x,c.y)&&AlexCity.guide(c).reachable,'walking '+p.id+' to '+dest.id);
                                routes++;
                            }
                        }
                        c.go('train');c.pin=null;step('cam');
                        const stop=c.target();c.x=stop.x;c.y=stop.y;c.stop=0;ok();
                        check(c.show==='tram'&&c.sel===1,'tram destination');ok();Game.draw();ok();check(c.x===2400,'tram');
                    }
                    visit('launch');
                    if(credit==='byline')choose(i===2?'Take the call':'Stay with her');
                    if(credit==='initials')choose(i===4?'18.20':'17.40');
                    if(c.f.stage==='sight'){
                        c.room=null;c.x=2000;c.y=264;c.stop=0;ok();ok();
                        check(c.activity?.hint,'crane');step('right');ok();read();
                    }
                    check(c.f.stage==='day'&&c.f.ch3_dina,'Dina');reload();
                    visit('pillar');ok();read();
                    if(i%2){visit('survey');choose('Join the night');}
                    visit('pillar');choose(i%2?'Show Hoda':'Slip past');
                    check(c.activity.kind==='tomb','tomb');
                    if(!i){Game.draw();step('phone');step();check(c.hold,'pause');step('phone');}
                    ok();move(52,156);ok();ok();move(265,156);ok();
                    for(let j=0;j<3;j++){step('left');ok();}
                    ok();ok();if(i%2)step('down');ok();
                    if(!(i%2))for(const x of [72,408,240]){move(x,164);ok();}
                    ok();move(240,156);ok();ok();move(240,214);ok();ok();read();
                    check(c.f.ch3_lena_freed===!(i%2)&&c.room==='catacombs','rescue');
                    if(i===3){
                        choose('Take the photographs');visit('books');choose('Compare');visit('catacombs');
                    }
                    const value=c.money;
                    choose(['Report','Seal','Sell'][i%3]);
                    if(i%3===2)choose('Hand over');
                    check(c.money-value===(i%3===2?40000:i%3===0?(i===3?4000:2000):0),'scroll payment');
                    reload();
                    const sabri=i===2||i===4;
                    visit(sabri?'market':'boat');choose(sabri?'Pay 500':i===8?'Call Captain':i===0?'Unload':'Pay Yannis');
                    const before=c.money;
                    visit('launch');choose(i%3?'Slide':'Put the');choose(i%2?'Radio':'Bring both');reload();
                    visit('fort');choose('Go over');
                    if(!i){
                        ok();c.activity.air=.001;step();read();
                        check(c.money===before&&c.f.stage==='dive','retry');visit('fort');choose('Go over');
                    }
                    step('tool');ok();
                    if(!i)Game.draw();
                    if(!(i%2)){move(1080,723);step();}
                    move(2000,725);ok();
                    if(i%2){move(1080,210);step();}
                    move(165,117);ok();read();check(c.f.stage==='disk'&&c.money===before,'landing');
                    visit('launch');choose('Turn the disk');ok();check(c.activity?.hint,'disk mismatch');
                    for(let j=0;j<3;j++)step('right');ok();read();reload();
                    if(i!==5){visit('launch');ok();read();}
                    visit('bus');choose('Board');choose('Keep');
                    const end=JSON.stringify(c.handoff);
                    check(c.handoff.flags.ch3_complete&&c.handoff.bag['Bronze star disk'],'Delta');
                    check(JSON.stringify(c.handoff.chapter2)===old,'Cairo changed');
                    check(!!c.f.ch3_relief===(i!==5),'relief crew');
                    all.add([reader,credit,c.f.ch3_dive_boat,c.f.ch3_rescue,c.f.ch3_manifest].join('/'));
                    visit('hotel');ok();read();reload();check(JSON.stringify(c.handoff)===end,'ticket changed');
                    visit('train');choose('Revisit');check(Game.state==='cairo','return journey');
                    check(JSON.stringify(Cairo.current.handoff)===old,'Cairo handoff after revisit');
                    Alex.open(Cairo.current);c=Alex.current;check(JSON.stringify(c.handoff)===end,'resume');
                }finally{
                    Game.keys={};Game.SAVE=original;
                    localStorage.removeItem(key+'_cairo');localStorage.removeItem(key+'_alex');
                }
            }
            return {journeys:all.size,routes,restores};
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Alexandria passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
