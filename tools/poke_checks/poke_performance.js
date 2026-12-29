// Use a disposable page. Exercise the animated roles and isolated social memory.
const path = require('path');
const { pathToFileURL } = require('url');
let pw;
try { pw = require('playwright'); }
catch (e) { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium } = pw;
const BIN = process.env.CHROMIUM || (require('fs').existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
const HTML = process.env.POKE_HTML || path.resolve(__dirname, '../../poke.html');

(async () => {
    const browser=await chromium.launch({executablePath:BIN});
    try{
        const p=await browser.newPage({viewport:{width:960,height:600}}),errors=[];
        p.on('pageerror',e=>errors.push(e.message));
        await p.goto(pathToFileURL(HTML).href);
        await p.waitForFunction(()=>window.POKE_READY);
        const passed=await p.evaluate(()=>{
            const check=(v,msg)=>{if(!v)throw Error(msg);};
            const root=Game.SAVE,settings={...Game.set};
            const keys=['','_road','_cairo','_alex','_street_1','_street_2','_street_3','_street_road','_still'];
            let slot=root+'_performance_test';
            while(keys.some(k=>localStorage.getItem(slot+k)!==null))slot+='_';
            const [plate,g]=mk(94,58),jobs=new Set(),places=new Set(),styles=new Set();
            let frames=0,teams=0,restored=0;
            const time=p=>{
                const a=p.from+p.toWork.length/79,run=p.supply.length/(79+p.seed%10);
                const lunch=p.from+p.span*.49+(p.seed%7-3)*4;
                const whole=lunch-a,cycles=Math.floor((whole-run-3)/(2*run+9.25));
                return {a,run,lunch,drop:a+run,each:(whole-run)/cycles};
            };
            function render(k,c,q,t){
                const cx=Math.round(q.x)-46+q.sign*14,cy=Math.round(q.y)-46,queue=[];
                if(k==='start')Game.time=t;else c.t=t;
                g.save();g.clearRect(0,0,94,58);
                if(k==='alex')g.translate(-cx,-cy);
                Neighbors.layer(g,k,c,cx,cy,queue);
                for(const e of queue)(e.custom||e[1])();
                g.restore();
                check(queue.length,'missing worker '+q.id);
                ++frames;
                return plate.toDataURL();
            }
            function verify(k,c){
                const history=new Map(),list=Neighbors.plan(k,c),player=k==='start'?Game.player:c;
                const point=(p,t)=>{
                    if(k==='start')c.story.clock=t;else c.time=t;
                    return Neighbors.people(k,c).filter(q=>q.pair===p.id);
                };
                for(const p of list){
                    const {a,run,drop,each,lunch}=time(p);
                    const delivery=point(p,drop+2.5),carrier=delivery.find(q=>q.runner);
                    check(carrier?.state==='unload'&&delivery.some(q=>q.state==='receive'),p.id+' exchange');
                    PerformanceArt.meet(history,[carrier],()=>1);
                    check(!history.has(p.id),'lone actor invented a meeting');
                    for(let i=0;i<9;i++)PerformanceArt.meet(history,delivery,q=>+(!q.runner));
                    const h=history.get(p.id);
                    check(h?.loads===1&&h.breaks===0&&h.heard===2,p.id+' counted a single exchange twice');
                    check(PerformanceArt.introduction(carrier,h)&&!PerformanceArt.introduction(delivery.find(q=>!q.runner),h),'wrong introduction');
                    const empty=new Map();
                    PerformanceArt.restore(empty,PerformanceArt.pack(history));restored++;
                    PerformanceArt.meet(empty,delivery,()=>0);
                    check(empty.get(p.id)?.loads===1,p.id+' reload repeated delivery');
                    const first=PerformanceArt.ritual(carrier,h);
                    PerformanceArt.meet(history,point(p,drop+each+2.4),()=>0);
                    check(h.loads===2&&first.game!==PerformanceArt.ritual(carrier,h).game,p.id+' stale ritual');
                    const meal=point(p,lunch+9.6),answer=point(p,lunch+11.5);
                    check(meal.find(q=>!q.runner)?.line&&answer.find(q=>q.runner)?.line,p.id+' no local talk');
                    check(!meal.find(q=>q.runner)?.line&&!answer.find(q=>!q.runner)?.line,'talking over the other worker');
                    places.add(meal[0].region);teams++;
                    PerformanceArt.meet(history,meal,()=>1);
                    PerformanceArt.meet(history,answer,()=>1);
                    check(h.breaks===1&&h.heard===3,p.id+' lost a break');
                    const both=point(p,lunch+19);
                    check(both.filter(q=>PerformanceArt.banter(c,q)).length===1,p.id+' missing turn');
                    for(let i=1;i<4;i++)styles.add(PerformanceArt.ritual(carrier,{loads:i,breaks:1}).game);
                    if(jobs.has(p.job))continue;
                    jobs.add(p.job);
                    const actor=point(p,a+run*.48).find(q=>!q.runner);
                    player.x=p.store.x-78;player.y=p.store.y+30;
                    let work=actor;
                    for(let t=a+.02;t<drop&&work.pose==='sip';t+=.31)work=point(p,t).find(q=>!q.runner);
                    check(work?.state==='work',p.id+' absent from counter');
                    const art=new Set();
                    for(const t of [0,.52,1.4,2.3,3.2,4.02,4.89])art.add(render(k,c,work,t));
                    check(art.size>=3,p.id+' frozen trade');
                    Game.set.motion=1;
                    check(render(k,c,work,0)===render(k,c,work,7.5),p.id+' motion preference');
                    Game.set.motion=0;
                    const actions=new Set();
                    for(const t of [2.8,8.7,11.4,18.25,22.52]){
                        const q=point(p,lunch+t)[0];
                        actions.add(render(k,c,q,1));
                    }
                    check(actions.size>=3,p.id+' frozen meal');
                }
            }
            try{
                Game.SAVE=slot;Game.player.name='Amal';Game.set.weather=1;Game.set.motion=0;
                Game.player.bg='archaeologist';Game.resetWorld();Game.enter(Game.maps.ch1);Game.state='play';
                Game.fade=Game.arrivalRais=null;Dlg.active=false;Game.hintT=20;Game.keys={};Game.I={};
                const pair=Neighbors.plan('start',Game).find(p=>p.job==='lamps'),stamp=time(pair).drop+2.72;
                const tick=()=>{Game.update(.04);Game.I={};};
                const checkpoint=()=>{check(Game.save(),'save');StreetMemory.save(1);return JSON.parse(localStorage.getItem(slot+'_street_1'));};
                Game.story.clock=stamp;
                localStorage.setItem(slot+'_street_1',JSON.stringify({version:1,clock:stamp-.5,tag:'archaeologist/Amal',rows:[['1/'+pair.id+'_shop',2,null,null,0]]}));
                const before=JSON.stringify([Game.story.rel,Game.story.tasks,Game.story.rep,Game.bag]);
                tick();
                const a=checkpoint(),read=d=>d.pairs.find(row=>row[0]===pair.id);
                check(a.rows.some(r=>r[1]===2),'lost pre-upgrade greetings');
                check(read(a)?.[2]===1&&read(a)[4]===2,'pair history not saved');
                Game.load();Game.fade=Game.arrivalRais=null;Dlg.active=false;Game.hintT=20;
                tick();check(JSON.stringify(read(checkpoint()))===JSON.stringify(read(a)),'history changed on reload');
                check(before===JSON.stringify([Game.story.rel,Game.story.tasks,Game.story.rep,Game.bag]),'workers changed story');
                const malformed=new Map();
                PerformanceArt.restore(malformed,[null,['a',2,4,1,2],[pair.id,1,-4,1,0],[pair.id,3,8,2,'no']]);
                check(malformed.size===0,'accepted malformed records');
                for(const bg of ['archaeologist','inspector','fixer','journalist']){
                    Game.player.bg=bg;Game.resetWorld();Game.enter(Game.maps.ch1);
                    verify('start',Game);if(window.gc)window.gc();
                }
                Cairo.preview();Cairo.current.dialog.next[0][1]();verify('cairo',Cairo.current);
                Alex.preview();Alex.current.dialog.next[0][1]();verify('alex',Alex.current);
                for(const n of [4,5,6,7,8,9,10,11,12,13,113,14]){
                    const d=Voyage.initial({name:'Amal',bg:'journalist',gender:'f',handoff:{flags:{}}});
                    d.ch=n===113?13:n;d.f.ch13_bypass=n===113;
                    verify('voyage',Voyage.launch(d,false,false));
                }
                check(places.size===18&&jobs.size===12&&styles.size===3&&teams===108,'missing trade or place');
                return {teams,jobs:jobs.size,regions:places.size,rituals:styles.size,frames,restored};
            }finally{
                if(Game.SAVE===slot)for(const key of keys)localStorage.removeItem(slot+key);
                Game.SAVE=root;Object.assign(Game.set,settings);
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Worker performances passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
