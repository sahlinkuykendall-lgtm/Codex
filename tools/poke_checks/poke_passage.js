// Preview the same view under both skies, check footprints, weather and the focal plane.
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

            const before=Game.SAVE,prefs={...Game.set},[canvas,g]=mk(480,300);
            const image=()=>canvas.toDataURL();
            const clear=()=>g.clearRect(0,0,480,300);
            try{
                let slot=before+'_terrain';
                while(['','_alex','_cairo','_road'].some(s=>localStorage.getItem(slot+s)))slot+='_';
                Game.SAVE=slot;Game.set.depth=2;Game.set.motion=0;Game.set.weather=2;
                Game.player.name='Salma';
                for(const bg of ['archaeologist','inspector','fixer','journalist']){
                    Game.player.bg=bg;Game.resetWorld();Game.enter(Game.maps.ch1);Game.state='play';Game.fade=Game.arrivalRais=null;
                    const s=Passage.sky(Game);
                    check(bg==='journalist'?s.rain>.75:s.sand>.65,'weather '+bg);
                    Game.draw();if(window.gc)window.gc();
                }
                Alex.preview();Alex.current.dialog.next[0][1]();
                const c=Alex.current;c.dialog=c.film=null;c.x=2000;c.y=293;c.shade=c.stop=0;
                const state=JSON.stringify([c.f,c.time,c.bag,c.x,c.y]);
                clear();Passage.ground(g,c,1760,218);
                Passage.scene(g,'alex',c,1760,218);const shower=image();
                check(Passage.sky(c).rain>.75,'no rain');
                Game.set.weather=1;clear();Passage.ground(g,c,1760,218);Passage.scene(g,'alex',c,1760,218);
                check(shower!==image(),'unchanged');
                check(state===JSON.stringify([c.f,c.time,c.bag,c.x,c.y]),'render changed campaign');
                Game.set.weather=2;clear();Passage.ground(g,c,1760,218);const start=image();
                Passage.step(c,.05);c.x+=14;Passage.step(c,.05);
                clear();Passage.ground(g,c,1760,218);
                check(start!==image(),'a step left no print');
                Game.set.motion=1;const clock=Passage.sky(c).t;
                Passage.step(c,.04);check(Passage.sky(c).t===clock,'reduced motion advanced the storm');
                Game.set.depth=0;clear();const off=image();Passage.scene(g,'alex',c,1760,218);Passage.ground(g,c,1760,218);
                check(off===image(),'classic drew weather');
                Game.set.depth=2;Game.set.motion=0;Game.set.weather=0;
                g.fillStyle='white';g.fillRect(0,0,480,300);c.dialog={who:'Dina',text:'One moment.'};
                Passage.focus(g,c,1760,218);
                check(g.getImageData(2,2,1,1).data[0]<230&&g.getImageData(254,58,1,1).data[0]===255,'focus');
                c.dialog=null;let low=1,high=0;
                for(let i=0;i<1600;i++){Passage.step(c,.15);const s=Passage.sky(c);low=Math.min(low,s.rain);high=Math.max(high,s.rain);}
                check(low===0&&high>.5,'local weather stuck');
                return {starts:4,wetSteps:true,focus:true,weather:'clear and showers'};
            }finally{Game.SAVE=before;Game.set=prefs;}
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('passage passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
