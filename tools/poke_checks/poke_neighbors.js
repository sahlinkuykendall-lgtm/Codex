// Sample every delivery route against real world collision. Each check uses
// a separate temporary set of save keys and the live campaign's renderers.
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
            const check=(ok,reason)=>{if(!ok)throw Error(reason);};
            const [plate,g]=mk(480,300),slot=Game.SAVE,settings={...Game.set};
            let teams=0,worlds=0,samples=0,frames=0;
            const names=new Set(),jobs=new Set(),stages=new Set();
            function verify(kind,c){
                const table=Neighbors.plan(kind,c),actor=kind==='start'?c.player:c;
                const solid=(x,y)=>kind==='start'?World.blocked(c.map,x-6,y-8,12,8):
                    kind==='cairo'?CairoAtlas.solid(x,y):kind==='alex'?AlexCity.solid(c,x,y):Voyage.solid(c,x,y);
                const setTime=m=>{if(kind==='start')Game.story.clock=m;else c.time=m;};
                const state=()=>JSON.stringify([c.f,c.story,c.bag,c.notes,c.room,c.money,c.local,actor.x,actor.y,
                    c.map?.people?.map(p=>[p.x,p.y,p.gone,p.person.dir]),localStorage.getItem(Game.SAVE)]);
                const at=(clock,p)=>{
                    setTime(clock);
                    const row=Neighbors.people(kind,c).filter(q=>q.id.startsWith(p.id+'_'));
                    for(const q of row){
                        check(Number.isFinite(q.x+q.y+q.dir)&&q.role&&q.job,q.id+' invalid');
                        check(!solid(q.x,q.y),q.id+' under a building');
                        stages.add(q.state);
                    }
                    return row;
                };
                const draw=(x,y)=>{
                    const cx=Math.round(x)-215,cy=Math.round(y)-155,queue=[];
                    g.clearRect(0,0,480,300);g.save();
                    if(kind==='alex')g.translate(-cx,-cy);
                    Neighbors.layer(g,kind,c,cx,cy,queue);
                    for(const e of queue)(e.custom||e[1])();
                    g.restore();
                    Neighbors.scene(g,kind,c,cx,cy);
                    check(queue.length>0,'missing actors '+kind);frames++;
                    return plate.toDataURL();
                };
                check(table.length>0,'no routes '+kind);worlds++;
                for(const [index,p] of table.entries()){
                    check(!names.has(p.id),'duplicate crew '+p.id);names.add(p.id);teams++;jobs.add(p.job);
                    for(const r of [p.toWork,p.loft,p.supply,p.benchL,p.benchR]){
                        if(!r)continue;
                        const path=r.vertices;
                        for(let i=1;i<path.length;i++){
                            const a=path[i-1],b=path[i],count=Math.ceil((b.dist-a.dist)/5);
                            for(let k=0;k<=count;k++){
                                const x=a.x+(b.x-a.x)*k/count,y=a.y+(b.y-a.y)*k/count;
                                check(!solid(x,y),'wall crossing '+p.id+' at '+x+','+y);
                                if(kind==='cairo')check(!CairoAtlas.xs.some(u=>Math.abs(u-x)<37)&&!CairoAtlas.ys.some(v=>Math.abs(v-y)<37),p.id+' in traffic');
                                samples++;
                            }
                        }
                    }
                    const walk=p.toWork.length/79,shift=p.from+walk,run=p.supply.length/(79+p.seed%10),drop=shift+run;
                    check(!at(p.from-1,p).length,'worker appeared early');
                    check(at(p.from+.5*walk,p).some(q=>q.state==='commute'),'missing commute');
                    const carrier=at(shift+.5*run,p).find(q=>q.state==='carry');
                    check(carrier&&carrier.prop,'missing cargo');
                    const pair=at(drop+1,p);
                    check(pair.some(q=>q.state==='receive'&&q.line)&&pair.some(q=>q.state==='unload'),'no meeting '+p.id);
                    const reply=at(drop+2.4,p);
                    check(reply.some(q=>q.state==='unload'&&q.line),'missing reply');
                    check(at(drop+4.7+run*.5,p).some(q=>q.state==='receipt'&&q.prop==='post'),'missing receipt');
                    const meal=p.from+p.span*.49+(p.seed%7-3)*4+3.5;
                    check(at(meal,p).filter(q=>q.state==='lunch').length===2,'missing meal '+p.id);
                    const note=at(p.from+p.span-walk*.5,p).find(q=>q.state==='home');
                    check(note&&note.moving,'no homeward walk');
                    check(!at(p.from+p.span+.1,p).length,'worker never left');
                    if(index===0){
                        setTime(drop+1);actor.x=p.store.x-60;actor.y=p.store.y+27;
                        const initial=state(),normal=draw(p.store.x,p.store.y);
                        check(normal===draw(p.store.x,p.store.y),'worker changed on redraw');
                        check(state()===initial,'campaign mutated');
                        setTime(meal);
                        check(normal!==draw(p.store.x,p.store.y),'no visible change at lunch');
                        Game.set.motion=1;
                        const reduced=draw(p.store.x,p.store.y);
                        if(kind==='start')Game.time+=8;else c.t+=8;
                        check(reduced===draw(p.store.x,p.store.y),'reduced motion changed');
                        Game.set.motion=0;
                    }
                }
            }
            let tmp=slot+'_neighbors';
            try{
                while(['','_road','_cairo','_alex'].some(s=>localStorage.getItem(tmp+s)))tmp+='_';
                Game.SAVE=tmp;Game.set.weather=1;Game.set.motion=0;Game.player.name='Nour';
                for(const bg of ['archaeologist','inspector','fixer','journalist']){
                    Game.player.bg=bg;Game.resetWorld();Game.enter(Game.maps.ch1);
                    verify('start',Game);if(window.gc)window.gc();
                }
                Cairo.preview();Cairo.current.dialog.next[0][1]();verify('cairo',Cairo.current);
                Alex.preview();Alex.current.dialog.next[0][1]();verify('alex',Alex.current);
                for(const n of [4,5,6,7,8,9,10,11,12,13,113,14]){
                    const d=Voyage.initial({name:'Nour',bg:'journalist',gender:'f',handoff:{flags:{}}});
                    d.ch=n===113?13:n;d.f.ch13_bypass=n===113;
                    const c=Voyage.launch(d,false,false);verify('voyage',c);
                    c.room=c.places[0].id;check(!Neighbors.people('voyage',c).length,'street crew in room');c.room=null;
                    if(n===14){c.f.descended=true;check(!Neighbors.people('voyage',c).length,'crew beyond descent');}
                }
                check(worlds===18&&jobs.size===12&&teams>=90,'coverage');
                return {worlds,teams,jobs:jobs.size,samples,frames,stages:stages.size};
            }finally{
                if(Game.SAVE!==slot)for(const suffix of ['','_road','_cairo','_alex'])localStorage.removeItem(Game.SAVE+suffix);
                Game.SAVE=slot;Object.assign(Game.set,settings);
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Neighborhood schedules passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
