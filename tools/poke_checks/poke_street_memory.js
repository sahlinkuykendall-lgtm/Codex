// Use a disposable game and storage to follow the same greeting and rumour before and after loading.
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

            const base=Game.SAVE,actual=Neighbors.people,blocked=World.blocked;
            let frames=0;
            const slots=[2,3,4].map(i=>base+'_slot'+i).filter(k=>!['','_street_1','_still','_cairo','_alex','_road'].some(s=>localStorage.getItem(k+s)));
            check(slots.length>=2,'requires two blank slots on a disposable page');
            const [tmp,second]=slots;
            const stored=()=>JSON.parse(localStorage.getItem(Game.SAVE+'_street_1')||'{"rows":[]}').rows;
            const tick=(greet=false,dt=.05)=>{
                Game.I=greet?{greet:true}:{};Game.update(dt);Game.I={};frames++;if(Game.err)throw Game.err;
            };
            const say=()=>{tick(true);Game.draw();};
            const set=(x,y)=>Object.assign(Game.player,{x,y,dir:DIR.up});
            const save=()=>{check(Game.save(),'save failed');return stored();};
            try{
                Game.SAVE=tmp;Game.player.name='Salma';Game.player.bg='archaeologist';
                Game.resetWorld();Game.enter(Game.maps.ch1);Game.state='play';Game.hintT=9;Game.hour=20.5;
                Game.fade=Game.arrivalRais=null;Game.keys={};Dlg.active=false;Game.story.clock=1230;
                const shop=Neighbors.plan('start',Game).find(p=>p.job==='lamps');
                const {x,y}=shop.store;set(x-20,y+23);
                const old=JSON.stringify([Game.bag,Game.story.rel,Game.story.rep,Game.story.tasks]);
                tick();
                const pad=Object.getOwnPropertyDescriptor(navigator,'getGamepads');
                const buttons=Array.from({length:16},()=>({pressed:false}));
                const update=Game.update;
                try{
                    Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[{mapping:'standard',axes:[],buttons}]});
                    Game.update=dt=>{
                        check(!Game.I.tool&&!Game.keys.sneak,'greeting leaked a second action');
                        update.call(Game,dt);
                    };
                    for(const [lb,x] of [[false,false],[true,true],[true,true],[false,true],[false,false]]){
                        buttons[4].pressed=lb;buttons[2].pressed=x;Game.I={};StageInput.frame(.04);frames++;
                    }
                }finally{
                    if(pad)Object.defineProperty(navigator,'getGamepads',pad);else delete navigator.getGamepads;
                    Game.update=update;Game.I={};
                }
                check(StreetMemory.addressed(Game),'no controller answer');
                const a=save();check(a.length===1&&a[0][1]===1&&a[0][0].includes(shop.id),'first greeting');
                Game.load();Game.fade=null;Game.hintT=9;Game.target=null;Game.arrivalRais=null;Dlg.active=false;
                say();check(save()[0][1]===2,'recognition did not persist');
                check(old===JSON.stringify([Game.bag,Game.story.rel,Game.story.rep,Game.story.tasks]),'greeting changed story');
                const before=localStorage.getItem(tmp+'_street_1');
                Game.SAVE=second;tick();check(!StreetMemory.addressed(Game),'address in another slot');
                check(!save().length,'another slot inherited knowledge');
                // A controlled encounter on the same stretch of pavement.
                const first={id:'a',x,y,dir:DIR.down,job:'ink',role:'Printer'};
                const next={...first,id:'b',x:x+190},last={...first,id:'c',x:x+375};
                const crew=[first,next,last];
                Neighbors.people=()=>crew;
                const heard=()=>save().filter(a=>a[2]).map(a=>a[3]);
                set(x-18,y+25);Game.keys.sneak=true;
                World.blocked=()=>true;
                for(let i=0;i<27;i++)tick();
                check(!heard().length,'a solid wall leaked an event');
                World.blocked=blocked;
                for(let i=0;i<31;i++)tick();
                check(heard().join()==='0','only one witness expected');
                Game.keys.sneak=false;
                next.x=x+28;
                for(let i=0;i<42;i++)tick();
                check(heard().length===1,'instant relay');
                for(let i=0;i<104;i++)tick();
                check(heard().join()==='0,1','two people failed to exchange a report');
                first.x=x-170;last.x=x-8;
                for(let i=0;i<138;i++)tick();
                check(heard().join()==='0,1,2','last relay');
                check(before===localStorage.getItem(tmp+'_street_1'),'crossed save slots');
                check(!Game.story.flags.night_spotted&&!Dlg.active,'hearsay raised an alarm');
                return {frames,slots:2,direct:1,relays:2};
            }finally{
                Game.keys={};World.blocked=blocked;Neighbors.people=actual;Game.SAVE=base;
                for(const suffix of ['','_street_1','_still'])for(const k of [tmp,second])localStorage.removeItem(k+suffix);
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('street_memory passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
