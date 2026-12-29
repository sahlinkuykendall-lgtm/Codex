// Run on an isolated browser page. Verify light leaks, exact projections and the campaign under all three graphics modes.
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
            const [canvas,g]=mk(144,112),[card,a]=mk(12,36);
            a.fillStyle='#ffffff';a.fillRect(2,0,8,36);
            // Test the pixels on each side of a real gap in a wall.
            const c={ch:8,time:1250,places:[],blocks:[[60,0,28,45],[60,67,28,45],[105,72,26,24]]};
            const sample=(x,y)=>g.getImageData(x,y,1,1).data[3];
            const clear=()=>g.clearRect(0,0,144,112);
            const frame=()=>{Game.draw();if(Game.err)throw Game.err;frames++;};
            let frames=0,rooms=0,archives=0;
            const before=Game.SAVE;
            Game.SAVE=before+'_sunlight_test';
            try{
                Game.set.depth=2;
                Sunlight.tone(c,0);Sunlight.begin('voyage',c);
                const blocked=Sunlight.clipWorld(g,28,56,132);check(blocked,'unclipped source');
                g.fillStyle='#fff';g.fillRect(0,0,144,112);g.restore();
                check(sample(113,56)===255&&sample(113,8)===0&&sample(113,98)===0,'a wall leaked or a doorway sealed');
                Sunlight.lamp(28,56,154);
                check(Sunlight.ray(21,113,56).dx>.7,'no doorway cast');
                check(Math.abs(Sunlight.ray(21,113,8).dx)<.1,'light through a wall');
                clear();
                const cast=h=>{clear();Sunlight.cast(g,card,72,49,6,36,h,false);};
                cast(7);check(sample(96,61)>0&&!sample(45,61),'morning shadow');
                const level=sample(96,61);
                cast(17.6);check(sample(46,61)>0&&!sample(96,61),'afternoon shadow');
                Sunlight.tone(c,.96);cast(7);check(sample(96,61)<level,'overcast shadow too strong');
                Sunlight.tone(c,0);Game.set.depth=1;cast(7);
                check(sample(96,61)>0&&sample(96,61)<level,'soft mode');
                Game.set.depth=0;cast(7);check(!sample(96,61)&&!Sunlight.clipWorld(g,28,56,132),'classic mode');
                Game.set.depth=2;clear();Sunlight.motor(g,60,42,52,25,{time:420});
                check(sample(78,48)>0,'vehicle silhouette missing');
                Game.set.motion=1;
                for(const bg of ['archaeologist','inspector','fixer','journalist']){
                    Game.player.bg=bg;Game.player.name='Rana';Game.resetWorld();
                    const m=Game.maps.ch1;[Game.player.x,Game.player.y]=m.spawn;
                    Game.enter(m);Game.state='play';Game.fade=null;
                    Game.draw(); // The HUD creates story.needs on first paint.
                    const frozen=JSON.stringify([Game.story,Game.bag,Game.player.x,Game.player.y]);
                    for(const h of [7,12,17.5,22]){Game.hour=h;frame();}
                    check(frozen===JSON.stringify([Game.story,Game.bag,Game.player.x,Game.player.y]),'opening state changed '+bg);
                }
                for(const n of [2,3,4,5,6,7,8,9,10,11,12,13,113,14]){
                    let d;
                    if(n===2){Cairo.preview();Cairo.current.dialog.next[0][1]();d=Cairo.current;d.go('cafe');}
                    else if(n===3){Alex.preview();Alex.current.dialog.next[0][1]();d=Alex.current;d.go('cafe');}
                    else{
                        const initial=Voyage.initial({name:'Rana',bg:'journalist',gender:'f',handoff:{flags:{}}});
                        initial.ch=n===113?13:n;initial.f.ch13_bypass=n===113;
                        d=Voyage.launch(initial,false,false);d.go(d.places[0].id);
                    }
                    d.dialog=d.film=null;d.stop=d.shade=0;d.near=null;
                    Game.draw();
                    const frozen=JSON.stringify([d.f,d.bag]);
                    for(const h of [7,16,21]){d.time=h*60;frame();}
                    d.room=n<=3?'cafe':d.places[0].id;d.x=240;d.y=212;d.cacheInside=null;
                    for(const h of [12,22]){d.time=h*60;frame();}
                    rooms++;
                    if(n>3){
                        const p=d.places.find(v=>Crossings.find(d,v)>=0);
                        if(p){
                            const view={ch:d.ch,room:p.id,t:0,def:d.def,time:485,f:d.f,places:d.places};
                            LanternArt.photo(g,view,p);archives++;
                            check(!view.cacheInside,'the photograph acquired live state');
                        }
                    }
                    check(frozen===JSON.stringify([d.f,d.bag]),'decision changed '+n);
                }
                check(frames===86&&rooms===14&&archives>0,'coverage');
                return {frames,rooms,archives};
            }finally{Game.SAVE=before;}
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Sunlight passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
