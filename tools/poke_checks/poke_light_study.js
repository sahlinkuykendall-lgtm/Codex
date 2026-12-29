// Check the light layer separately so actor animations cannot mask a timing or state leak.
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
            const ok=(v,msg)=>{if(!v)throw Error(msg);};
            const original={...Game.set},[layer,g]=mk(480,300);
            let exclusions=0,pictures=0;
            const site=(kind,room,add={})=>({kind,room:true,annex:false,c:{room,...add}});
            function sealed(s){
                ok(!LightStudy.shutters(s),'unexpected shutters at '+s.kind+' '+(s.c.map?.key||s.c.room));exclusions++;
            }
            function paint(s){
                g.clearRect(0,0,480,300);
                g.fillStyle='#393d46';g.fillRect(0,0,480,300);
                const prior=JSON.stringify(s);
                LightStudy.finish(g,s,()=>false);
                ok(prior===JSON.stringify(s),'light mutated its input');
                ok(g.globalAlpha===1&&g.globalCompositeOperation==='source-over'&&g.getTransform().isIdentity,'light leaked into HUD');
                pictures++;return layer.toDataURL();
            }
            try{
                Game.set.depth=2;
                for(const key of ['INT_DARKROOM','INT_CONTAINER1D','INT_FERRY1D','INT_FORT','INT_VILLA'])sealed(site('start',key,{map:{key}}));
                sealed(site('start','shaft',{map:{key:'shaft',dark:true}}));
                for(const key of ['local_film','local_reels','wedding','train','roof','gardens','garage','stalls','museum','dock','gate','club','books','workshop','masons'])sealed(site('cairo',key));
                for(const key of ['catacombs','pillar','fort','launch','yacht','boat','market'])sealed(site('alex',key));
                const place=(ch,id,kind,other=false)=>site('voyage',id,{ch,f:{ch13_bypass:other},places:[{id,kind,i:0}]});
                const gallery=place(13,'mine','cave'),studio=place(13,'mine','workshop',true);
                sealed(gallery);sealed(studio);
                ok(LightStudy.safelight(studio.c)&&!LightStudy.safelight(gallery.c)&&LightStudy.belowGround(gallery)&&!LightStudy.belowGround(studio),'wrong light on XIII itinerary');
                for(const s of [place(7,'spring','garden'),place(9,'memnon','temple'),place(10,'queen','boat'),place(11,'deep','cave'),place(12,'school','ruin'),place(14,'pump','workshop')])sealed(s);
                ok(LightStudy.shutters(site('cairo','tomb'))&&LightStudy.shutters(site('alex','books')),'above-ground rooms misclassified');
                const field=place(8,'clinic','house');
                Object.assign(field,{width:480,height:300,cx:0,cy:0,shapes:[],lights:[],doors:[],sky:Sunlight.sky(8)});
                field.c.t=1;Game.set.motion=1;
                const morning=paint(field);field.c.t=13;
                ok(morning===paint(field),'motion setting did not freeze dust');
                field.sky=Sunlight.sky(16);const late=paint(field);
                ok(late!==morning,'slats do not follow clock');
                field.sky=Sunlight.sky(22);const unlit=paint(field);
                ok(unlit!==late&&unlit!==morning,'sunlight did not fade');
                field.lights.push({x:177,y:188,r:118});const lamplit=paint(field);
                ok(lamplit!==unlit,'missing lamp pool');
                field.shapes.push({l:203,t:180,r:239,b:206});ok(lamplit!==paint(field),'missing furniture shadow');
                field.sky=Sunlight.sky(13);field.annex=true;sealed(field);
                const [cutout,ctx]=mk(48,46);
                ctx.fillStyle='black';ctx.fillRect(10,0,24,46);
                const shadow=(mode,visible)=>{
                    Game.set.depth=mode;
                    g.clearRect(0,0,480,300);g.save();g.translate(212,181);
                    LightStudy.second(g,field,cutout,212,181,24,46,true,true,()=>visible);
                    g.restore();pictures++;return layer.toDataURL();
                };
                const dark=shadow(0,true);
                ok(dark===shadow(2,false)&&dark===shadow(1,true)&&dark!==shadow(2,true),'secondary shadow toggles or obstruction');
                return {exclusions,pictures};
            }finally{Object.assign(Game.set,original);}
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Light study passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
