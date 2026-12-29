// Use an isolated page for this full sweep of the road and the alternate XIII route.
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
            const check=(v,k)=>{if(!v)throw Error(k);};
            const base=Game.SAVE,settings={...Game.set},beforeKeys=Game.keys;
            let temp=base+'_craft_test';
            const suffixes=['','_road','_still','_street_road','_road_history','_road_cage'];
            while(suffixes.some(k=>localStorage.getItem(temp+k)!=null))temp+='_';
            Game.SAVE=temp;
            const [obj,g]=mk(96,68),[detail,ctx]=mk(480,300);
            let visits=0,open=0,locked=0,samples=0,objects=0,frames=0,annexes=0,ticks=0;
            const layouts=new Set(),items=new Set(),variants=[];
            const draw=()=>{Game.draw();if(Game.err)throw Game.err;frames++;};
            const snapshot=c=>JSON.stringify([c.f,c.bag,c.money,c.room,c.inset,c.x,c.y,c.time,c.progress,c.notes,c.xp]);
            const walk=(c,key,target,axis)=>{
                Game.keys={[key]:true};
                for(let i=0;i<90&&Math.abs(c[axis]-target)>3.5;i++){
                    Voyage.update(.045,{});ticks++;
                    if(Voyage.solid(c,c.x,c.y))throw Error('walk hit an obstacle '+[c.ch,c.room,c.x,c.y]);
                }
                Game.keys={};Voyage.update(.04,{});
                check(Math.abs(c[axis]-target)<6,'could not walk '+[c.ch,c.room,key,target,c.x,c.y]);
            };
            const settle=c=>{for(let i=0;i<6;i++)Voyage.update(.045,{});};
            const key=c=>{Voyage.update(.04,{ok:true});ticks++;};
            // Movement is via the production controller. Start each route at the
            // ordinary travel landing, including locked addresses to check refusal.
            try{
                Game.keys={};Game.set.depth=2;Game.set.motion=0;Game.set.run=0;
                for(const n of [4,5,6,7,8,9,10,11,12,13,113,14]){
                    const d=Voyage.initial({name:'Nadia',bg:'journalist',gender:'f',handoff:{flags:{}}});
                    d.ch=n===113?13:n;d.f.ch13_bypass=n===113;
                    const c=Voyage.launch(d,false,false);
                    let entered=0;
                    for(const p of c.places){
                        const recipe=VoyageCraft.plan(c,p),where=n+' '+p.name;
                        check(recipe?.trade&&recipe?.item,where+' missing design');
                        layouts.add(recipe.style);items.add(recipe.item);
                        g.clearRect(0,0,96,68);
                        check(VoyageCraft.object(pa(g),c,p,48,54,{wall:'#cc9977',col:'#126655',cloth:'#ab3344'}),where+' missing exhibit');
                        check(g.getImageData(0,0,96,47).data.some((v,i)=>i%4===3&&v>240),where+' blank exhibit');objects++;
                        c.f.descended=n===14&&p.i>=4;c.time=p.i%2?580:1240;c.t=6;c.dialog=c.game=c.show=null;
                        c.go(p.id);settle(c);check(c.near?.kind==='door',where+' lost entry');
                        const allowed=Voyage.canRide(c,p),prior=snapshot(c);
                        draw();check(prior===snapshot(c),where+' rendering changed progress');
                        key(c);
                        if(!allowed){
                            check(!c.room&&c.dialog,where+' closed door opened');locked++;
                            // A fixture lets us check the artwork and walkability
                            // on the other side, without changing its access condition.
                            c.dialog=null;c.room=p.id;c.cacheInside=null;c.x=240;c.y=238;
                        }else{check(c.room===p.id,where+' missing room');open++;entered++;}
                        settle(c);
                        const indoor=snapshot(c);draw();check(indoor===snapshot(c),where+' room changed progress');
                        const spots=Voyage.points(c);
                        for(const kind of ['exhibit','person','supply']){
                            const [u,v]=spots[kind],y=v+(kind==='person'?25:30);
                            walk(c,c.x<u?'right':'left',u,'x');walk(c,'up',y,'y');
                            check(c.near?.kind===kind,where+' cannot reach '+kind);
                            samples++;
                            if(kind==='exhibit'){
                                key(c);check(c.dialog||c.game,where+' inspection failed');
                                c.dialog=null;c.game=null;c.stop=0;
                            }
                            walk(c,'down',236,'y');walk(c,c.x<240?'right':'left',240,'x');
                        }
                        walk(c,'down',251,'y');check(c.near?.kind==='exit',where+' exit lost');key(c);
                        check(!c.room,where+' exit failed');visits++;
                        const j=Crossings.find(c,p);
                        if(j<0)continue;
                        const priorRecord=c.local.lantern;
                        const variations=[];
                        for(const opt of [null,0,1]){
                            c.local.lantern=[];c.local.lantern[j*3+2]=opt;
                            ctx.clearRect(0,0,480,300);
                            const snap=snapshot(c);
                            VoyageCraft.workshop(ctx,c,p,j,1);variations.push(detail.toDataURL());
                            check(snap===snapshot(c),where+' workshop wrote to game');
                        }
                        if(priorRecord===undefined)delete c.local.lantern;else c.local.lantern=priorRecord;
                        check(new Set(variations).size===3,where+' missing workshop response');annexes++;
                    }
                    variants.push([n,entered]);if(window.gc)window.gc();
                }
                check(samples===576&&objects===192&&visits===192&&annexes===24&&open+locked===192,'coverage');
                return {visits,open,locked,objects,samples,frames,annexes,ticks,layouts:layouts.size,items:items.size,variants};
            }finally{
                Game.SAVE=base;Game.keys=beforeKeys;Object.assign(Game.set,settings);
                for(const k of suffixes)localStorage.removeItem(temp+k);
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Road art passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
