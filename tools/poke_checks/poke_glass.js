// Isolated pixel fixtures and live campaign smoke test for glass and water.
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
            const check=(q,label)=>{if(!q)throw Error(label);};
            const oldSave=Game.SAVE,oldSet={...Game.set};
            const slots=['','_road','_cairo','_alex'];
            let temp=oldSave+'_pane_check';
            while(slots.some(k=>localStorage.getItem(temp+k)!==null))temp+='_';
            Game.SAVE=temp;
            try{
                const [art,a]=mk(100,86),[pic,g]=mk(170,165);
                pa(a).r(5,8,76,65,'#884322').r(22,24,30,23,'#2266aa').vl(30,24,23,'#142334');
                Glass.pane(a,22,24,30,23,'2266aa');
                const render=(level,x=0,t=3.5,h=14)=>{
                    Game.set.depth=level;g.clearRect(0,0,pic.width,pic.height);
                    Glass.windows(g,art,0,0,x,t,h,0);
                    return pic.toDataURL();
                };
                Game.set.motion=0;
                const clear=render(0),a1=render(1),a2=render(2);
                check(new Set([clear,a1,a2]).size===3,'modes');
                const alpha=(x,y)=>g.getImageData(x,y,1,1).data[3];
                check(alpha(29,30)>0&&!alpha(30,30)&&!alpha(1,1),'window occlusion mask');
                check(render(2,-150)!==render(2,150),'parallax');
                check(render(2,0,1,12)!==render(2,0,1,23),'day/night');
                Game.set.motion=1;
                check(render(2,-128,3)===render(2,128,10),'still window');
                const image=t=>{
                    g.clearRect(0,0,170,165);
                    Glass.ripple(g,art,1,85,73,43,t);
                    return pic.toDataURL();
                };
                check(image(0)===image(8)&&!alpha(29,25),'still reflection');
                Game.set.motion=0;
                check(image(0)!==image(8),'tide');
                g.clearRect(0,0,170,165);
                Glass.depth(g,art,20,20,78);
                check(pic.toDataURL()!==clear&&!alpha(45,45),'masonry');
                let views=0;
                const renderWorld=c=>{
                    const capture=()=>JSON.stringify(c===Game?[Game.player.x,Game.player.y,Game.bag,Game.story.flags]:[c.x,c.y,c.time,c.f,c.bag,c.notes]);
                    const before=capture();
                    Game.draw();
                    if(Game.err)throw Game.err;
                    check(capture()===before,'render changed progress');
                    views++;
                };
                Game.set.motion=1;Game.set.weather=1;
                for(const bg of ['archaeologist','journalist','inspector','fixer']){
                    Game.player.bg=bg;Game.player.name='Mona';Game.resetWorld();Game.enter(Game.maps.ch1);Game.state='play';
                    const e=Game.map.ents.find(e=>e.spr&&e.spr.c.width>105&&e.spr.c.height>46&&(!area().giza||e.id==='foreman_bldg'));
                    Object.assign(Game.player,{x:e.x+e.w/2,y:e.y+e.d+8});
                    renderWorld(Game);
                }
                Cairo.preview();const city=Cairo.current;city.dialog=city.film=null;city.go('train');city.time=1250;renderWorld(city);
                city.x=(CairoAtlas.left+CairoAtlas.right)/2;city.y=CairoAtlas.bridges[0]+27;renderWorld(city);
                Alex.preview();Alex.current.dialog.next[0][1]();
                const alex=Alex.current;alex.dialog=alex.film=null;alex.go('cafe');alex.time=1200;renderWorld(alex);
                alex.x=3075;alex.y=251;renderWorld(alex);
                for(const n of [4,5,6,7,8,9,10,11,12,13,113,14]){
                    const d=Voyage.initial({name:'Mona',bg:'journalist',gender:'f',handoff:{flags:{}}});
                    d.ch=n===113?13:n;d.f.ch13_bypass=n===113;
                    const c=Voyage.launch(d,false,false);
                    c.time=n%2?550:1210;
                    c.go((c.places.find(p=>p.kind==='house'||p.kind==='archive')||c.places[0]).id);
                    c.shade=c.stop=0;renderWorld(c);
                    c.x=2100;c.y=1245;renderWorld(c);
                }
                return {views};
            }finally{
                Game.set=oldSet;Game.SAVE=oldSave;
                for(const key of slots)localStorage.removeItem(temp+key);
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Glass passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
