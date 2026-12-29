// Controller solutions for all twenty route activities. No help, rewrites of play state or direct callbacks.
// The driver can read generated puzzle data. It solves each via input and verifies staged rewards.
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
            const V=Voyage,G=VoyageGames,base=Game.SAVE,slots=new Set(),kinds=Object.keys(G.instructions);
            let c,a,kind,seed,dt,frames=0,wins=0,bails=0,passed=0;
            const check=(v,t)=>{if(!v)throw Error([kind,seed,t,a.phase,a.t,a.idx,a.x,a.y,a.step,a.hint].join(' / '));};
            const tick=(I={},K={})=>{Game.keys=K;V.update(dt,I);Game.keys={};frames++;};
            const key=k=>tick({[k]:true});
            function until(done,fn=()=>tick(),limit=1000){
                while(!done()&&a.phase==='active'&&limit-->0)fn();
                check(done()||a.phase==='won','stuck');
            }
            function aim(x,y){
                const h=x-a.x,v=y-a.y;
                return {left:h< -4,right:h>4,down:v>4,up:v< -4};
            }
            function move(x,y,special={}){
                until(()=>Math.hypot(x-a.x,y-a.y)<9,()=>tick({},{...aim(x,y),...special}));
            }
            function pos(i){
                until(()=>a.idx%5===i%5,()=>key('right'),6);
                until(()=>a.idx===i,()=>key('down'),4);
            }
            function mosaic(){
                const map=new Map();
                function walk(i,inlet){
                    if(map.has(i)||i<0||i>=15)return false;
                    let mask=a.turns[i];
                    for(let j=0;j<4;j++,mask=(mask<<1&15)|(mask>>3)){
                        if(!(mask&inlet))continue;
                        const exit=mask^inlet,step={1:-5,2:1,4:5,8:-1}[exit];
                        map.set(i,mask);
                        if(i===9&&exit===2)return true;
                        if(Math.abs(i%5-(i+step)%5)<2&&walk(i+step,({1:4,2:8,4:1,8:2})[exit]))return true;
                        map.delete(i);
                    }
                    return false;
                }
                check(walk(5,8),'unroutable pipes '+a.turns.join(','));
                for(const [i,n] of map){if(a.phase==='won')break;pos(i);until(()=>a.turns[i]===n,()=>key('ok'),5);}
                if(a.phase==='active')for(let j=0;j<4&&a.phase==='active';j++)key('ok');
            }
            function route(){
                for(const goal of [...a.items,12]){
                    const q=[[a.idx,[]]],seen=new Set();
                    while(q.length){
                        const [i,path]=q.shift();
                        if(seen.has(i))continue;seen.add(i);
                        if(i===goal){path.forEach(key);break;}
                        for(const [d,m,v] of [['left',1,-1],['right',2,1],['up',4,-13],['down',8,13]]){
                            if(a.maze[i]&m)q.push([i+v,[...path,d]]);
                        }
                    }
                    check(a.idx===goal,'maze');
                }
            }
            function play(){
                if(kind==='stars'){
                    until(()=>a.idx===0,()=>key('left'));key('up');
                    until(()=>a.core===0,()=>key('right'));key('ok');
                }else if(kind==='mosaic')mosaic();
                else if(kind==='route')route();
                else if(kind==='dig'){
                    for(const z of [2,1]){
                        if(z===1&&a.phase==='active')key('cam');
                        for(let i=0;i<15;i++)if(a.soil[i]===z){pos(i);key('ok');}
                    }
                }else if(kind==='echo'){
                    until(()=>a.t>a.order.length*.78);
                    for(const d of a.order)key(['left','up','down','right'][d]);
                }else if(kind==='trace'){
                    for(const i of a.errors){pos(i);key('ok');}
                }else if(kind==='seal'||kind==='locks'){
                    for(let i=0;i<a.pins&&a.phase==='active';i++){
                        until(()=>a.values[i]===a.goal[i],()=>key('up'),7);
                        if(a.phase==='won')break;
                        if(kind==='locks'){
                            until(()=>Math.abs(Math.sin((a.t+dt)*2.7+i*1.4))<.2);
                            key('ok');
                        }else key('right');
                    }
                }else if(kind==='scale'){
                    const mask=Array.from({length:64},(_,j)=>j).find(n=>a.weights.reduce((s,w,i)=>s+(n&(1<<i)?w:0),0)===a.load);
                    check(mask,'unreachable weight');
                    for(let i=0;i<6&&a.phase==='active';i++){if(mask&(1<<i))key('ok');if(a.phase==='active')key('right');}
                }else if(kind==='translate'||kind==='keys'){
                    until(()=>a.phase==='won',()=>key(a.idx===(a.words?a.order.indexOf(a.step):a.keys[a.step][2])?'ok':'down'),70);
                }else if(kind==='climb'){
                    for(let j=0;j<6;j++){
                        until(()=>a.idx===a.path[j],()=>key('right'),4);
                        until(()=>!a.grab&&Math.abs(240+124*Math.sin((a.t+dt)*2.05)-(138+102*a.idx+(j%2*2-1)*14))<24);
                        key('ok');
                    }
                }else if(kind==='dive'){
                    for(const [x,y] of a.items)move(x,y);
                    move(a.x,80);
                }else if(kind==='storm'){
                    for(const [x,y] of a.items)move(x,y,{sneak:true});
                }else if(kind==='photo'){
                    move(a.tx,a.ty);
                    until(()=>Math.abs(Math.sin((a.t+dt)*2.8))<.23);key('ok');
                }else if(kind==='stealth'){
                    for(const [x,y] of a.cover){
                        move(a.x,y,{sneak:true});
                        if(x!==124)key('pebble');
                        move(x,y,{sneak:true});
                        for(let i=0;i<14;i++)tick();
                        move(x+73,y,{sneak:true});
                    }
                    move(432,145);
                }else if(kind==='rescue'){
                    const target=t=>240+131*Math.sin((a.t+t)*.95+a.seed);
                    until(()=>a.phase==='won',()=>{
                        const x=target(a.latched?.06:a.down?(178-a.y)/200+.05:.47);
                        tick({ok:!a.down&&Math.abs(x-a.x)<10},aim(x,a.y));
                    },1200);
                }else{
                    until(()=>a.phase==='won',()=>{
                        const d=a.t+.04,road=240+99*Math.sin(d*(.94+.03*(a.seed%5))+a.seed)+18*Math.sin(d*.63+a.seed*2);
                        const x=kind==='chase'?a.lanes[Math.min(9,a.step+1)]:road;
                        tick({},aim(x,a.y));
                    },1400);
                }
            }
            try{
                let slot=base+'_field_test';while(localStorage.getItem(slot+'_road'))slot+='_';Game.SAVE=slot;
                c=V.launch(V.initial({name:'Noor',bg:'journalist',gender:'f',handoff:{flags:{}}}),false,false);
                for(const k of kinds)for(let j=0;j<12;j++){
                    kind=k;dt=[.05,.033,.016][j%3];seed=j*19+4;
                    const start=()=>{G.start(c,[kind,'Field study '+seed,'Test'],()=>wins++,()=>bails++);a=c.game;};
                    const snapshot=JSON.stringify(V.record(c));
                    start();key('ok');key('phone');const t=a.t;tick();
                    check(a.paused&&a.t===t,'time advanced while paused');key('phone');key('back');
                    check(snapshot===JSON.stringify(V.record(c))&&!c.game,'cancellation');
                    start();key('ok');if(!j)Game.draw();
                    play();check(a.phase==='won'&&!a.help&&wins===passed,'premature reward');
                    if(!j)Game.draw();
                    for(let i=0;i<11;i++)tick();
                    key('ok');passed++;slots.add(k);check(!c.game&&wins===passed,'confirm');
                }
                check(bails===wins&&slots.size===20&&!c.f.assists,'coverage');
                return {wins,bails,frames,activities:slots.size};
            }finally{localStorage.removeItem(Game.SAVE+'_road');Game.keys={};Game.SAVE=base;}
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Field games passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
