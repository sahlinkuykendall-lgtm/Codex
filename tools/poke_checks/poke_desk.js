// Menu, input and field desk regressions. Runs only on a fresh browser page.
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
            // Use a disposable browser profile. The fixture never clears or
            // replaces a pre-existing campaign.
            const check=(q,t)=>{if(!q)throw Error(t);};
            check(Expeditions.active()===0&&[0,1,2,3].every(n=>!Expeditions.summary(n).name),'requires a blank profile');
            const base=Game.SAVE,previous=Object.getOwnPropertyDescriptor(navigator,'getGamepads');
            const controller={connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
            const tick=(I={})=>{Game.I=I;StageInput.frame(.04);Game.I={};if(Game.err)throw Game.err;};
            const push=(k)=>{controller.buttons[k].pressed=true;tick();controller.buttons[k].pressed=false;tick();};
            let frames=0;
            try{
                Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[controller]});
                tick();push(11);check(Expeditions.showing,'R3 did not open archive');
                push(15);push(0);check(Expeditions.active()===1&&!Expeditions.showing,'wrong slot');
                Game.player.bg='archaeologist';Game.player.name='Layla';Game.resetWorld();
                const m=Game.maps.ch1;Game.enter(m);Game.state='play';
                Object.assign(Game.player,{x:1250,y:1360,dir:DIR.right});
                Game.time=4;Game.set.motion=1;Game.hintT=99;Game.keys={};
                Game.note('Tablet one','Blue string around a sealed roll.');
                Game.note('Tablet two','The roll with blue string came from Tanis.');
                Object.assign(Game.bag,{Fossil:1,'Bronze star disk':1});
                const held=Game.player.x;
                controller.axes[0]=.24;tick();check(Game.player.x===held,'stick drift');
                controller.axes[0]=.85;tick();const step=Game.player.x;check(step>held,'no motion');
                controller.axes[0]=0;tick();check(step===Game.player.x,'after-drift');
                push(11);
                const slot=Game.SAVE,save=localStorage.getItem(slot);
                check(save&&JSON.parse(save).name==='Layla'&&!localStorage.getItem(base),'legacy slot changed');
                check(Expeditions.summary(1).photo?.image?.startsWith('data:image/'),'no thumbnail');
                const t=Game.time;
                push(3);check(FieldDesk.showing,'desk closed');
                push(15);push(13);push(0);push(0);check(FieldDesk.tab===1,'evidence');
                const dataKey=slot+'_desk_archaeologist_Layla';
                check(JSON.parse(localStorage.getItem(dataKey)).pairs.length===1,'could not join notes');
                push(15);push(0);push(15);push(13);push(0);push(14);
                check(FieldDesk.tab===2,'lost lens focus');push(1);push(1);push(15);push(0);
                check(JSON.parse(localStorage.getItem(dataKey)).prints.length===1,'no print');
                check(Game.time===t&&localStorage.getItem(slot)===save,'desk changed campaign state');
                push(3);check(!FieldDesk.showing,'Y did not close desk');
                Dlg.open('Hana','The tablet is in the tent. '+Array(15).fill('Take a closer look.').join(' '));
                push(3);check(StageInput.reading,'large type unavailable');push(13);push(1);
                check(Dlg.active&&!StageInput.reading&&Dlg.page===0,'reading chose a reply');
                Dlg.active=false;tick({help:true});check(StageInput.helping,'help not shown');tick({back:true});
                Game.state='title';Game.fade=null;Title.sel=0;
                tick({reels:true});tick({left:true});tick({ok:true});
                check(Game.SAVE===base&&!Cairo.available()&&!Alex.available()&&!Voyage.available()&&!Game.hasSave(),'slot leakage');
                tick({reels:true});tick({right:true});tick({ok:true});Game.load();check(Game.player.name==='Layla','restore');
                for(const n of ['Fossil','Bronze disk','Water jar','Key','Negative','Codex','Camera','Permit','Basket']){
                    for(const rev of [true,false]){check(Relics.plate(n,rev).width===122,'plate');frames++;}
                }
                for(const num of [2,3,4,5,6,7,8,9,10,11,12,13,113,14]){
                    let c;
                    if(num===2){Cairo.preview();Cairo.current.dialog.next[0][1]();c=Cairo.current;c.go('library');c.room='library';}
                    else if(num===3){Alex.preview();Alex.current.dialog.next[0][1]();c=Alex.current;c.enter('launch');}
                    else{
                        const d=Voyage.initial({name:'Nour',bg:'journalist',gender:'f',handoff:{flags:{}}});
                        d.ch=num===113?13:num;d.f.ch13_bypass=num===113;c=Voyage.launch(d,false,false);
                        c.room=c.places[0].id;c.cacheInside=null;
                    }
                    c.dialog=c.film=null;c.stop=c.shade=0;c.x=240;c.y=203;
                    const before=JSON.stringify([c.f,c.bag,c.time]);
                    tick({desk:true});check(FieldDesk.showing,'chapter '+num);
                    for(let j=0;j<4;j++){tick({right:true});frames++;}
                    tick({desk:true});
                    check(JSON.stringify([c.f,c.bag,c.time])===before,'desk wrote to chapter '+num);
                    c.say(num===2?'Bishoy':num===3?'Dina':Voyage.text(c.places[0].who,c),'Is this the right place?');
                    Game.draw();frames++;
                }
                return {frames,slots:4,variants:14,pad:true,images:true};
            }finally{
                if(previous)Object.defineProperty(navigator,'getGamepads',previous);
                else delete navigator.getGamepads;
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Desk passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
