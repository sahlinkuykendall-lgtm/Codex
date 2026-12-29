// Opening art, route coverage, still frames and immutable scene checks.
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
            let temp=oldSave+'_workshop_check';
            while(slots.some(k=>localStorage.getItem(temp+k)!==null))temp+='_';
            Game.SAVE=temp;
            try{
                const routes={
                    archaeologist:['INT_SHAFT1','INT_SHAFT2','INT_SHAFT3','INT_LANTERN','INT_FREIGHT','INT_HOIST','INT_CRAWL','INT_MASONS','INT_WORKSHOP','INT_CISTERN'],
                    inspector:['INT_SERAPEUM','INT_SER26'],
                    fixer:['INT_DHOW','INT_SHIP'],
                    journalist:['INT_ROOM1D','INT_DIETER1D','INT_CONTAINER1D','INT_FERRY1D']
                };
                const [art,g]=mk(480,300),covered=new Set();
                let buildings=0,doors=0,views=0;
                const capture=m=>JSON.stringify([
                    Game.player.x,Game.player.y,Game.player.bg,Game.story,Game.bag,Game.seen,Game.taken,
                    m.ents.map(e=>[e.id,e.x,e.y,e.w,e.d,e.sortY,e.gone]),
                    m.doors.map(d=>[d.to,d.x,d.y,d.w,d.h]),m.exit,m.spawn,m.grid
                ]);
                const clear=()=>g.clearRect(0,0,480,300);
                const count=()=>{
                    const pixels=g.getImageData(0,0,480,300).data;
                    let live=0;
                    for(let i=3;i<pixels.length;i+=4)if(pixels[i])live++;
                    return live;
                };
                const render=()=>{
                    const progress=()=>JSON.stringify([Game.player.x,Game.player.y,Game.player.bg,Game.story,Game.bag,Game.seen,Game.taken]);
                    const before=progress();
                    Game.draw();
                    if(Game.err)throw Game.err;
                    check(before===progress(),'campaign changed in draw '+Game.map.key);
                    views++;
                };
                Game.set.weather=1;Game.set.depth=2;Game.set.motion=1;
                for(const [bg,extras] of Object.entries(routes)){
                    Game.player.bg=bg;Game.player.name='Aida';Game.resetWorld();
                    const outside=Game.maps.ch1;
                    Game.enter(outside); Game.state='play';
                    Game.draw(); // The HUD initializes the needs meter on its first draw.
                    const roofs=new Set(outside.doors.map(d=>d.b));
                    const before=capture(outside);
                    Game.hour=11.5;
                    OpeningCraft.ground(g,outside,0,0);
                    for(const e of roofs){
                        clear();
                        OpeningCraft.facade(g,e,e.x-10,e.y+e.spr.oy);
                        check(count()>24,'missing elevation '+e.id);
                        buildings++;
                    }
                    check(before===capture(outside),'door or campaign changed '+bg);
                    doors+=outside.doors.length;
                    const e=outside.doors[0].b;
                    Object.assign(Game.player,{x:e.x+e.w/2,y:e.y+e.d+19});
                    render();
                    const rooms=new Set([...outside.doors.map(d=>d.to),...extras]);
                    for(const key of rooms){
                        const m=buildRoom(key,window.POKE_MAP,[0,0]);
                        covered.add(key);
                        const progress=capture(m);
                        const sample=(time,hour)=>{
                            Game.time=time;Game.hour=hour;clear();
                            OpeningCraft.ground(g,m,0,0);
                        };
                        sample(1,11.5);
                        check(count()>35,'empty room '+key);
                        if(key===outside.doors[0].to){
                            const first=art.toDataURL();
                            sample(7,11.5);
                            check(first===art.toDataURL(),'motion setting ignored '+key);
                            sample(7,21);
                            check(first!==art.toDataURL(),'no evening changes '+key);
                            check(capture(m)===progress,'room changed '+key);
                            Game.enter(m);
                            Object.assign(Game.player,{x:m.spawn[0],y:m.spawn[1]-6});
                            render();
                            Game.enter(outside);
                        }else{
                            sample(7,21);
                            check(capture(m)===progress,'room changed '+key);
                        }
                    }
                }
                check(covered.size===Object.keys(ROOMS).length,'missing: '+Object.keys(ROOMS).filter(k=>!covered.has(k)));
                return {doors,buildings,rooms:covered.size,views};
            }finally{
                Game.set=oldSet;Game.SAVE=oldSave;
                for(const key of slots)localStorage.removeItem(temp+key);
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Chapter I art passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
