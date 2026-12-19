// Exercise the visible paths with normal menu inputs and disposable storage.
const path = require('path');
let pw;
try { pw = require('playwright'); }
catch (e) { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium } = pw;
const ROOT = path.resolve(__dirname, '../..');
const LAUNCH = process.env.CHROMIUM ? {executablePath:process.env.CHROMIUM} :
    (require('fs').existsSync('/opt/pw-browsers/chromium') ? {executablePath:'/opt/pw-browsers/chromium'} : {});

(async () => {
    const browser=await chromium.launch(LAUNCH);
    try {
        const p=await browser.newPage({viewport:{width:960,height:600}});
        const errors=[];
        p.on('pageerror',e=>errors.push(e.message));
        await p.goto('file://'+ROOT+'/poke.html');
        await p.waitForFunction(()=>window.POKE_READY);
        const passed=await p.evaluate(()=>{
            const check=(ok,msg)=>{if(!ok)throw Error(msg);};
            const oldSettings=Game.SET,oldSlot=Game.SAVE,before={...Game.set};
            let key=Game.SAVE+'_quest_lines';
            while(['','_settings','_alex','_cairo'].some(k=>localStorage.getItem(key+k)))key+='_';
            Game.SET=key+'_settings';Game.SAVE=key;
            function frame(v){
                Game.set.questLines=v;Game.draw();
                return Game.canvas.toDataURL();
            }
            function compare(name,map){
                const hidden=frame(0),chart=frame(1),shown=frame(2);
                check(hidden!==shown,name+' has no visible opt-in path');
                check(chart===(map?shown:hidden),'wrong visibility on '+name);
                check(hidden===frame(0),'lingering path on '+name);
            }
            function setting(engine){
                const press=k=>engine.update(.02,{[k]:true});
                press('menu');
                for(let i=0;i<4;i++)press('down');
                press('ok');
                const pos=Cairo.settings().findIndex(q=>q.key==='questLines');
                check(pos>=0&&engine.current.show==='settings','missing preference');
                for(let i=0;i<pos;i++)press('down');
                const old=Game.set.questLines;
                press('right');press('back');
                Game.set.questLines=-1;Game.loadSettings();
                check(Game.set.questLines===(old+1)%3,'preference did not survive reload');
            }
            try{
                check(!Game.showQuestLines()&&!Game.showQuestLines(true),'fresh path');
                for(const streetGuide of [0,1]){
                    localStorage.setItem(Game.SET,JSON.stringify({streetGuide,sv:2,motion:1}));
                    Game.loadSettings();
                    check(!Game.showQuestLines()&&!Game.showQuestLines(true),'old path reappeared');
                }
                Cairo.preview();Cairo.current.dialog.next[0][1]();
                const q=Cairo.current;
                q.dialog=q.film=null;q.f.stage='roof';q.go('train');q.time=720;
                compare('Cairo street',false);
                Cairo.update(.04,{map:true});
                compare('Cairo map',true);
                Cairo.update(.04,{ok:true});
                check(q.goal().id==='roof'&&CairoRoute.target(q).id==='roof','lost destination');
                setting(Cairo);
                check(!Game.showQuestLines()&&Game.showQuestLines(true),'maps only');
                Alex.preview();Alex.current.dialog.next[0][1]();
                const a=Alex.current;
                while(a.dialog)Alex.update(.02,{ok:true});
                check(a.goal().id==='launch'&&Game.set.questLines===1,'chapter change');
                compare('Alexandria street',false);
                Alex.update(.02,{map:true});Alex.update(.02,{right:true});Alex.update(.02,{ok:true});
                const pin=a.pin;check(pin&&a.target().id===pin,'lost map pin');
                setting(Alex);setting(Alex);setting(Alex);
                check(!Game.showQuestLines()&&a.target().id===pin,'pin or path reset');
                Alex.update(.02,{track:true});
                check(!a.pin&&a.target().id==='launch','return to main lead');
                a.play('dive');Alex.update(.02,{ok:true});Alex.update(.02,{map:true});
                compare('Pharos chart',true);
                return 'Two cities, legacy settings, map pins, charts and preference reload passed';
            }finally{
                for(const suffix of ['','_settings','_alex','_cairo'])localStorage.removeItem(key+suffix);
                Game.SAVE=oldSlot;Game.SET=oldSettings;Game.set=before;
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Quest line checks',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
