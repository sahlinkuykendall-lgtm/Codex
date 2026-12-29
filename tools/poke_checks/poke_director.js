// Stage every arrival and check the player can skip each transfer.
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
            const assert=(value,error)=>{if(!value)throw Error(error);};
            const before={...Game.set},save=Game.SAVE;
            let temp=save+'_stage',frames=0,rides=0;
            while(['','_road','_alex','_cairo'].some(k=>localStorage.getItem(temp+k)))temp+='_';
            Game.SAVE=temp;
            const screen=()=>{
                Game.draw();frames++;
                if(Game.err)throw Game.err;
                return Game.canvas.toDataURL();
            };
            try{
                Game.set.motion=0;
                Game.player.name='Nour';Game.player.bg='archaeologist';
                Game.resetWorld();Game.enter(Game.maps.ch1);Game.state='play';Game.arrivalRais=true;
                for(const [id,clue] of [['c1a_arr1','boots'],['c1a_arr_wages','folded sheet']]){
                    startDialogue(id);
                    Dlg.page=Dlg.pages.findIndex(page=>page.join(' ').includes(clue));
                    assert(Dlg.page>=0,'missing '+clue);
                    Dlg.shown=Dlg.pages[Dlg.page].join(' ').indexOf(clue)+clue.length+3;
                    screen();Game.time+=1;screen();Dlg.active=false;
                }
                Cairo.preview();Cairo.current.dialog.next[0][1]();
                const taxi=Cairo.current;taxi.dialog=taxi.film=null;taxi.go('train');
                taxi.trip=CairoTravel.start(taxi,CairoAtlas.places.find(p=>p.id==='cafe'));
                taxi.trip.t=.2;screen();taxi.trip.t=1;screen();
                Alex.preview();Alex.current.dialog.next[0][1]();
                const dock=Alex.current;
                for(let i=0;i<10&&dock.dialog?.who!=='The Eastern Harbour';i++)Alex.update(.02,{ok:true});
                assert(dock.dialog?.who==='The Eastern Harbour','missing harbour');
                const ship=screen();dock.t+=2;assert(ship!==screen(),'still harbour');
                for(let i=0;i<8&&dock.dialog;i++)Alex.update(.02,{ok:true});
                assert(!dock.dialog,'harbour dialogue stuck');
                dock.trip={from:AlexCity.stops[0],to:AlexCity.stops[2],t:.26};
                screen();dock.trip.t=2.55;screen();
                for(const n of [4,5,6,7,8,9,10,11,12,13,113,14]){
                    const d=Voyage.initial({name:'Nour',bg:'journalist',gender:'f',handoff:{flags:{}}});
                    d.ch=n===113?13:n;d.f.bc1_original='ministry';d.f.ch13_bypass=n===113;
                    d.route=Array.from({length:d.ch-3},(_,j)=>j+4);
                    const c=Voyage.launch(d,true,false);
                    const first=screen(),intro=c.dialog;
                    Voyage.update(4,{});
                    assert(c.banner&&c.dialog===intro&&first!==screen(),'arrival '+n);
                    Game.set.motion=1;
                    const still=screen();Voyage.update(3,{});
                    assert(still===screen(),'reduced motion '+n);
                    Game.set.motion=0;
                    for(let i=0;i<12&&c.dialog;i++)Voyage.update(.03,{ok:true});
                    assert(!c.banner&&!c.dialog,'stuck '+n);
                    c.f.descended=c.ch===14;
                    const p=c.places.find(v=>v.i>0&&Voyage.canRide(c,v));
                    assert(p,'no accessible destination '+n);
                    Voyage.update(.03,{map:true});c.sel=p.i;Voyage.update(.03,{cam:true});
                    assert(c.ride,'no ride '+n);
                    const start=screen();Voyage.update(c.ride.dur*.5,{});
                    assert(start!==screen(),'static ride '+n);Voyage.update(c.ride.dur*.44,{});screen();
                    Voyage.update(.03,rides%2?{ok:true}:{back:true});
                    assert(!c.ride&&c.x===p.x&&c.y===p.y+32,'failed skip '+n);rides++;
                }
                const c=Voyage.currentGame;
                c.report=[{title:'The cedar box',body:'',art:'book'},{title:'The Codex of Giza',body:'',art:'road'}];
                c.credits={t:1,index:0};
                const lids=['taken','read','return','burn','sealed'].map(choice=>{
                    c.f.ch14_book=choice;return screen();
                });
                assert(new Set(lids).size===5,'missing book outcome');
                c.credits.index=1;
                const memory=screen();
                const second=Voyage.launch(c,false,false);
                second.shade=c.shade;second.credits={t:1,index:1};
                second.gallery=[{ch:4,i:0,title:'Field stop',time:800}];
                assert(screen()!==memory,'missing photograph');
                return {frames,rides};
            }finally{
                for(const k of ['','_road','_cairo','_alex'])localStorage.removeItem(temp+k);
                Game.SAVE=save;Game.set=before;
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Cinematic staging passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
