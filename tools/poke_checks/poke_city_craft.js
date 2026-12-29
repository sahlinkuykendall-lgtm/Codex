// Isolated pixel fixtures and live campaign smoke test for Cairo and Alexandria.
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
            const slots=['','_road','_cairo','_alex','_street_2','_street_3','_still'];
            let temp=oldSave+'_city_check';
            while(slots.some(k=>localStorage.getItem(temp+k)!==null))temp+='_';
            Game.SAVE=temp;
            const original={...CityCraft};
            try{
                Game.set.depth=2;Game.set.weather=1;Game.set.names=0;
                const [art,g]=mk(480,300),garage=CairoAtlas.places.find(p=>p.id==='garage');
                const samples=[
                    (t,h)=>CityCraft.cairo(g,garage,240,179,t,h),
                    (t,h)=>CityCraft.insideCairo(g,{room:'garage',t},h,null),
                    (t,h)=>{g.translate(240,220);CityCraft.alex(g,AlexCity.place('yacht'),t,h);},
                    (t,h)=>CityCraft.alexAir(g,{room:'depot',time:h*60},t)
                ];
                for(const [i,paint] of samples.entries()){
                    const snap=(motion,t,h=14)=>{
                        Game.set.motion=motion;
                        g.clearRect(0,0,480,300);
                        g.save();paint(t,h);g.restore();
                        return art.toDataURL();
                    };
                    check(snap(0,1.2)!==snap(0,3.67),'frozen animation '+i);
                    const noon=snap(1,1.2);
                    check(noon===snap(1,3.67),'motion despite reduced motion '+i);
                    if(i<3){
                        check(noon!==snap(1,1.2,21),'night plate '+i);
                        check(noon===snap(1,1.2),'night leaked into daylight '+i);
                    }
                }
                const kiosk=(x,y,k,time)=>{
                    g.clearRect(0,0,480,300);
                    g.save();g.translate(240-x,150-y);
                    CityCraft.kiosk(g,{x,y,k},time);
                    g.restore();
                    return art.toDataURL();
                };
                const stops=new Set(AlexCity.stops.map(o=>kiosk(o.x,o.y,'stop',730)));
                check(stops.size===8,'district tram panels');
                check(kiosk(1920,701,'fish',830)!==kiosk(1920,701,'fish',920),'fish stall closing');
                const painted=new Set();
                // Count only actual draws for the posed camera, including
                // shots placed in the static street and room caches.
                for(const key of ['cairo','shop','insideCairo','alex','alexAir']){
                    CityCraft[key]=(...args)=>{
                        const obj=args[1],id=obj.room||obj.id;
                        const result=original[key](...args);
                        painted.add(key+'/'+id);
                        return result;
                    };
                }
                let views=0;
                const render=(c,p,inside,alex)=>{
                    // Cover each detail preset while keeping the full sweep
                    // practical in software canvas implementations.
                    Game.set.depth=[0,1,0,0,2,0][views%6];
                    c.time=views%2?740:1200;c.t=11.3;c.notice=0;
                    c.film=c.dialog=c.near=c.show=null;c.stop=c.shade=c.speed=0;
                    c.room=inside?p.id:null;c.x=inside?240:p.x+(alex?-16:12);
                    c.y=inside?212:p.y+(p.kind?45:18);c.dir=DIR.up;
                    CairoMotion.stop(c);
                    const capture=()=>JSON.stringify([
                        c.x,c.y,c.room,c.time,c.f,c.bag,c.money,c.notes,c.visited,c.old,
                        alex?AlexCity.solid({},p.x,p.y+18):CairoAtlas.solid(p.x,p.y+18),p
                    ]);
                    const before=capture();
                    Game.draw();
                    if(Game.err)throw Game.err;
                    const layer=alex?(inside?'alexAir':'alex'):inside?'insideCairo':p.kind?'shop':'cairo';
                    check(painted.has(layer+'/'+p.id),'missing '+layer+' '+p.id);
                    check(before===capture(),'render changed progress or geometry at '+p.id);
                    // Read one rendered pixel to flush deferred canvas work in
                    // the same event loop as this full-address sweep.
                    check(Game.g.getImageData(240,150,1,1).data[3]>0,'empty frame '+p.id);
                    views++;
                    if(window.gc&&views%4===0)window.gc();
                };
                Cairo.preview();Cairo.current.dialog.next[0][1]();
                const c=Cairo.current;c.f.stage='cafe';
                const markets=CairoAtlas.places.concat(CairoLocal.all);
                for(const inside of [false,true])for(const p of markets)render(c,p,inside,false);
                Alex.preview();Alex.current.dialog.next[0][1]();
                const a=Alex.current;a.f.stage='window';
                for(const inside of [false,true])for(const p of AlexCity.places)render(a,p,inside,true);
                check(views===192,'missing address');
                return {views,stops:stops.size,shops:CairoLocal.all.length,landmarks:CairoAtlas.places.length+AlexCity.places.length,motion:samples.length};
            }finally{
                Object.assign(CityCraft,original);
                Game.set=oldSet;Game.SAVE=oldSave;
                for(const key of slots)localStorage.removeItem(temp+key);
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('City craft passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
