// From the repository root run node tools/poke_checks/poke_cairo_city.js.
// Exercise the actual save, collision, keyboard and travel controllers.
const path = require('path');
let pw;
try { pw = require('playwright'); }
catch (e) { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium } = pw;
const ROOT = path.resolve(__dirname, '../..');
const LAUNCH = process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } :
    (require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});

(async () => {
    const browser = await chromium.launch(LAUNCH);
    try {
        const p = await browser.newPage({viewport:{width:960,height:600}});
        const errors=[];
        p.on('pageerror',e=>errors.push(e.message));
        await p.goto('file://'+ROOT+'/poke.html');
        await p.waitForFunction(()=>window.POKE_READY);
        const passed=await p.evaluate(()=>{
            const {width,height,places,districts,stops,bridges,left,right}=CairoAtlas;
            const addresses=places.concat(CairoLocal.all);
            const original=Game.SAVE,motion=Game.set.motion;
            let key=original+'_city_test';
            while(localStorage.getItem(key)!==null||localStorage.getItem(key+'_cairo')!==null)key+='_';
            const slot=key+'_cairo';
            let c;
            function check(test,why){
                if(!test)throw Error(why+' at '+[c?.x,c?.y,c?.room,c?.show].join('/'));
            }
            function step(key='',keys={}){
                Game.I=key?{[key]:true}:{};
                Game.keys=keys;
                Game.update(.05);
                Game.I={};Game.keys={};
                if(Game.err)throw Game.err;
            }
            const clear=(x,y)=>!Cairo.solid(c,x,y);
            function settle(){
                for(let n=0;n<15&&c.stop>0;n++)step();
                check(!c.show&&!c.trip&&!c.dialog&&!(c.stop>0),'controls did not resume');
            }

            function migration(){
                // A P0.80 save outside the Hanging Church on the old 960 by
                // 704 district grid. These coordinates fall west of it now.
                Cairo.preview();
                const {name,bg,gender,choices,old}=Cairo.current;
                const f={stage:'cafe',ch2_rent:'tea',ch2_fare:'push'};
                localStorage.setItem(slot,JSON.stringify({
                    name,bg,gender,choices,old,f,time:1981,money:0,
                    x:3*960+717,y:704+240+36,dir:DIR.up,room:null,pin:'cafe',
                    visited:{roof:true},notes:[{title:'Table',body:'Three places'}],
                    bag:{'The Codex':1,'Mint Tea':2}
                }));
                Cairo.open();c=Cairo.current;
                check(c.here().id==='coptic'&&clear(c.x,c.y),'legacy outdoor position');
                check(c.time===1981&&c.money===0&&c.pin==='cafe','legacy clock, balance or pin');
                check(c.f.ch2_rent==='tea'&&c.visited.roof&&c.notes.some(n=>n.title==='Table')&&
                    c.bag['Mint Tea']===2&&c.old.c1_last===old.c1_last,'legacy story progress');
                const {x,y}=c;
                check(c.autosave(),'save after migration');
                Cairo.open();c=Cairo.current;
                check(c.x===x&&c.y===y,'repeated conversion of new coordinates');
            }

            function reachability(){
                // Flood from the rooftop entrance on a 12 px lattice. Check
                // each edge at 3 px intervals to catch thin blocked passages.
                const g=12,w=Math.ceil(width/g),h=Math.ceil(height/g);
                const q=new Int32Array(w*h),seen=new Uint8Array(q.length);
                const cell=(x,y)=>Math.floor(y/g)*w+Math.floor(x/g);
                const roof=c.place('roof');
                let head=0,tail=1;
                q[0]=cell(roof.x,roof.y+36);seen[q[0]]=1;
                function visit(i,x,y,dx,dy){
                    if(seen[i])return;
                    if(!clear(x+dx,y+dy)){seen[i]=2;return;}
                    for(let k=1;k<4;k++)if(!clear(x+dx*k/4,y+dy*k/4))return;
                    seen[i]=1;q[tail++]=i;
                }
                while(head<tail){
                    const i=q[head++],x=(i%w+.5)*g,y=(Math.floor(i/w)+.5)*g;
                    if(x>g)visit(i-1,x,y,-g,0);
                    if(x+g<width)visit(i+1,x,y,g,0);
                    if(y>g)visit(i-w,x,y,0,-g);
                    if(y+g<height)visit(i+w,x,y,0,g);
                }
                for(const p of addresses)check(seen[cell(p.x,p.y+36)]===1,'isolated entrance '+p.id);
                for(const s of stops)check(seen[cell(s.x,s.y+20)]===1,'isolated rank '+s.district);
                check(seen[cell(c.x,c.y)]===1,'legacy save stranded');
                return tail;
            }

            function crossings(){
                check(bridges.length===2,'missing bridge');
                const mid=(left+right)/2;
                for(const x of [left+10,mid,right-10]){
                    for(let y=1;y<height;y+=4)
                        check(clear(x,y)===bridges.some(b=>Math.abs(b-y)<=54),'river leak or blockage '+x+','+y);
                }
                for(const [x,y] of [[-1,1152],[width,1152],[1680,-1],[1680,height]])
                    check(!clear(x,y),'map edge '+x+','+y);
                for(const y of bridges){
                    for(const dy of [-54,0,54])for(let x=left;x<=right;x+=4)
                        check(clear(x,y+dy),'blocked bridge '+x+','+(y+dy));
                    c.x=left-30;c.y=y;
                    for(let i=0;i<300&&c.x<right+20;i++)step('',{right:true});
                    check(c.x>=right+20&&c.y===y,'walk across the Nile');
                }
            }

            function walkingPaths(){
                // Keep destinations in the outer loop to reuse the search
                // field. Check the guide against physical collisions.
                let count=0;
                for(const dest of addresses)for(const start of addresses){
                    c.x=start.x;c.y=start.y+36;
                    const points=CairoRoute.line(c,dest);
                    const [u,v]=points[points.length-1];
                    check(points[0][0]===c.x&&points[0][1]===c.y&&
                        Math.hypot(u-dest.x,v-dest.y)<40,'incorrect route endpoints '+dest.id);
                    for(let i=1;i<points.length;i++){
                        const [x,y]=points[i-1],dx=points[i][0]-x,dy=points[i][1]-y;
                        const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/2));
                        for(let k=0;k<=n;k++)
                            if(!clear(x+k*dx/n,y+k*dy/n))throw Error('walking route blocked '+start.id+' to '+dest.id);
                    }
                    count++;
                }
                step('map');Game.draw();step('cam');
                check(!c.show&&stops.some(s=>s.id===c.taxiPin),'map could not find a rank');
                step('track');
                check(!c.taxiPin&&c.target().id===c.goal().id,'story guide did not resume');
                return count;
            }
            function taxiPaths(){
                // Sample the curved trajectories, not just their waypoints.
                let count=0;
                for(const s of stops)for(const dest of addresses){
                    c.x=s.x;c.y=s.y+20;
                    const ride=CairoTravel.start(c,dest);
                    for(let i=0;i<=200;i++){
                        ride.t=ride.duration*i/200;
                        const {x,y}=CairoTravel.position(ride);
                        check(clear(x,y),'blocked taxi route '+s.district+' to '+dest.id+' at '+x+','+y);
                    }
                    count++;
                }
                return count;
            }
            function rides(){
                check(stops.length===8&&places.length===32&&CairoLocal.all.length===48&&districts.length===8,'unexpected city layout');
                const entered=new Set();
                for(const [i,s] of stops.entries())for(let row=0;row<10;row++){
                    // Ten permutations cover every door once and
                    // exercise both same-district and cross-river journeys.
                    const local=row>=4,offset=local?row-4:row;
                    const col=(i+[0,1,4,7,2,3,5,6,0,4][row])%8;
                    const dest=local?CairoLocal.all[col*6+offset]:places[col*4+row];
                    c.x=s.x;c.y=s.y+20;
                    check(clear(c.x,c.y)&&Cairo.nearby(c)?.kind==='taxi','pickup '+s.district);
                    Game.set.motion=row===2?1:0;
                    step('ok');
                    check(c.show==='taxi','taxi menu '+s.district);
                    if(c.local!==local)step('tool');
                    for(let n=0;n<8&&c.col!==col;n++)step('right');
                    for(let n=0;n<6&&c.sel!==offset;n++)step('down');
                    check(c.col===col&&c.sel===offset&&CairoLocal.selected(c)===dest,'select '+dest.id);
                    if(row===1&&i===0)Game.draw();
                    const departure=c.time;
                    step('ok');
                    check(c.time>departure,'ride consumed no time');
                    if(i===0&&row===0){
                        check(c.trip,'no trip to resume');
                        step();
                        const arrival=c.time;
                        Cairo.open();c=Cairo.current;
                        check(!c.trip&&c.time===arrival,'interrupted ride was charged twice');
                    }else if(c.trip&&i===0&&row===1){
                        Game.draw();
                        for(let n=0;n<400&&c.trip;n++)step();
                        check(!c.trip,'unskipped ride did not end');
                    }else if(c.trip)step('ok');
                    settle();
                    check(c.money===0&&c.here().id===dest.district,'fare or district '+dest.id);
                    check(clear(c.x,c.y)&&Cairo.nearby(c)?.id===dest.id,'drop-off '+dest.id);
                    if(i===0||i===7)Game.draw();
                    step('ok');settle();
                    check(c.room===dest.id,'enter '+dest.id);
                    entered.add(c.room);
                    for(let n=0;n<16&&c.room;n++)step('',{down:true});
                    settle();
                    check(!c.room&&clear(c.x,c.y)&&Cairo.nearby(c)?.id===dest.id,'exit '+dest.id);
                }
                check(entered.size===addresses.length,'duplicate or missing destination');
                return entered.size;
            }
            try{
                Game.SAVE=key;
                migration();settle();
                const cells=reachability();
                crossings();
                const walks=walkingPaths();
                const paths=taxiPaths();
                const trips=rides();
                check(c.f.stage==='cafe'&&c.f.ch2_fare==='push','travel changed the story');
                return {cells,bridges:bridges.length,stops:stops.length,walks,paths,trips};
            }finally{
                localStorage.removeItem(slot);
                localStorage.removeItem(key);
                Game.SAVE=original;Game.set.motion=motion;
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Cairo city passed',passed);
    } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
