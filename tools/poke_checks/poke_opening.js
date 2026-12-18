// Run from the repository root with node tools/poke_checks/poke_opening.js.
// Drive the same keys used in the game, with a long reading break per shot.
const path = require('path');
let pw;
try { pw = require('playwright'); }
catch (e) { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium } = pw;
const ROOT = path.resolve(__dirname, '../..');
const LAUNCH = process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } :
    (require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
function checkOpening(reduced) {
    const check=(ok,msg)=>{if(!ok)throw Error([msg,Intro.phase,Intro.i,Intro.oi,Intro.t].join(' / '));};
    function tick(n=1){
        for(let i=0;i<n;i++){Game.update(.05);Game.I={};if(Game.err)throw Game.err;}
    }
    const event=(name,key,repeat=false)=>window.dispatchEvent(new KeyboardEvent(name,{key,repeat,cancelable:true}));
    function press(key){
        event('keydown',key);tick();event('keyup',key);tick(11);
    }
    function image(){
        Game.draw();
        return Game.canvas.toDataURL();
    }
    Game.set.motion=+reduced;Game.set.volume=0;Game.set.textSpeed=1;
    check(Game.state==='title'&&!Game.hasSave(),'use a fresh profile');
    press('Enter');
    check(Intro.phase==='story' && Dlg.active,'prologue');
    Dlg.shown=Dlg.len()-.1;
    press(' ');
    check(Dlg.page===0 && Dlg.shown===Dlg.len(),'show all must not advance');
    tick(600);check(!Intro.i&&!Dlg.page,'first page timed out');
    press('Enter');check(Dlg.page===1,'second page');
    press('ArrowLeft');check(!Dlg.page && Dlg.shown===Dlg.len(),'previous page');
    const finishPage=()=>{if(Dlg.shown<Dlg.len())press(' ');press('Enter');};
    for(let n=0;n<20&&!Intro.i;n++)finishPage();
    check(Intro.i===1&&!Dlg.page,'second chapter of prologue');
    press('ArrowLeft');
    check(Intro.i===0&&Dlg.page===Dlg.pages.length-1 && Dlg.shown===Dlg.len(),'previous scene');
    if(reduced)press('Escape');
    else for(let n=0;n<60&&Intro.phase==='story';n++)finishPage();
    check(Intro.phase==='background','background selection');
    press('Enter');press('Enter');press('Enter');
    for(const ch of 'Salma')press(ch);
    press('Enter');press('Enter');
    check(Intro.phase==='arrival' && Game.player.name==='Salma','appearance or name lost');
    const at=i=>check(Game.state==='intro'&&Intro.phase==='arrival'&&Intro.oi===i&&!Game.fade,'shot '+i);
    at(0);press('p');const t=Intro.t;tick(45);
    check(Intro.paused && Intro.t===t,'pause');
    press('p');check(!Intro.paused && Intro.t>t,'resume');
    const stills=new Set();
    for(let i=0;i<4;i++){
        at(i);
        tick(150);
        const still=image(),t=Intro.t;
        stills.add(still);
        tick(1800);at(i);
        check(t===Intro.t && image()===still,'caption or image changed while reading');
        check(!Game.hasSave(),'intro created a save');
        if(i===2){
            press('ArrowLeft');at(1);
            event('keydown','ArrowLeft',true);tick();event('keyup','ArrowLeft');at(1);
            press('Enter');at(2);
        }
        press(i===3&&reduced?'Escape':i%2?' ':'Enter');
    }
    check(stills.size===4,'missing shot');
    check(Game.state==='play'&&Game.arrivalRais&&Game.map.key==='ch1','failed to enter camp');
    return [Game.player.name,Game.map.key,stills.size];
}
(async()=>{
    const browser=await chromium.launch(LAUNCH);
    try {
        for(const [width,height,reduced] of [[1440,900,false],[640,480,true]]){
            const page=await browser.newPage({viewport:{width,height}});
            await page.goto('file://'+ROOT+'/poke.html');
            await page.waitForFunction(()=>window.POKE_READY);
            console.log(width,height,await page.evaluate(checkOpening,reduced));
            await page.close();
        }
    } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
