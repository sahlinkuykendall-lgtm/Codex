// Lighting controls, saved preference, three render tiers and cache isolation.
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
            const before={...Game.set},settings=Game.SET,save=Game.SAVE;
            let temp=save+'_light_check',frames=0,groups=0;
            while(['','_road','_settings','_alex','_cairo'].some(k=>localStorage.getItem(temp+k)))temp+='_';
            Game.SET=temp+'_settings';Game.SAVE=temp;
            function draw(n){
                Game.setFromIndex('depth',n);Game.draw();frames++;
                if(Game.err)throw Game.err;
            }
            function compare(label){
                const picture=n=>{draw(n);return Game.canvas.toDataURL();};
                const original=picture(0),soft=picture(1),full=picture(2);
                assert(new Set([original,soft,full]).size===3,label+' levels look identical');
                assert(original===picture(0),label+' Classic left a stale layer');
                groups++;
            }
            try{
                Game.set.motion=1;
                const idx=Menu.SETTINGS.findIndex(row=>row.key==='depth');
                assert(idx>=0&&Cairo.settings().some(r=>r.key==='depth'),'missing menu');
                Object.assign(Menu,{fromTitle:true,open:true,page:'settings',sub:idx});
                draw(0);Menu.update(.02,{right:true});
                assert(DepthFX.level()===1,'menu did not switch');
                Game.draw();Menu.update(.02,{back:true});
                Game.set.depth=2;Game.loadSettings();assert(DepthFX.level()===1,'preference was lost');
                Game.player.name='Nour';Game.player.bg='archaeologist';
                Game.resetWorld();Game.enter(Game.maps.ch1);Game.state='play';
                Game.hintT=99;Game.hour=17;compare('Giza');
                Cairo.preview();Cairo.current.dialog.next[0][1]();
                const city=Cairo.current;city.dialog=city.film=null;city.go('train');city.time=1260;
                compare('Cairo');
                Alex.preview();Alex.current.dialog.next[0][1]();
                while(Alex.current.dialog)Alex.update(.02,{ok:true});
                Alex.current.time=1260;compare('Alexandria');
                let addresses=0,annexes=0;
                for(const n of [4,5,6,7,8,9,10,11,12,13,113,14]){
                    const d=Voyage.initial({name:'Nour',bg:'journalist',gender:'f',handoff:{flags:{}}});
                    d.ch=n===113?13:n;d.f.ch13_bypass=n===113;
                    const c=Voyage.launch(d,false,false);
                    for(const p of c.places){
                        c.f.descended=c.ch===14&&p.i>=4;
                        c.go(p.id);c.stop=c.shade=0;c.time=(p.i%2?10:21)*60;c.t=2.8;
                        if(!p.i)compare(n+' road');else draw(2);
                        // Render locked rooms as well. No session progress or access rules change.
                        c.room=p.id;c.cacheInside=null;c.x=240;c.y=222;
                        if(!p.i)compare(n+' room');else draw(2);
                        addresses++;
                        if(Crossings.find(c,p)>=0){
                            c.inset=true;c.cacheInside=null;draw(2);annexes++;
                        }
                    }
                    if(window.gc)window.gc();
                }
                assert(addresses===192&&annexes===24,'room coverage '+addresses+' / '+annexes);
                return {frames,groups,addresses,annexes};
            }finally{
                for(const k of ['','_road','_settings','_cairo','_alex'])localStorage.removeItem(temp+k);
                Game.SET=settings;Game.SAVE=save;Game.set=before;
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Lighting passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
