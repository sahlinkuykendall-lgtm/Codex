// Giza walking camera. Run from the repository root like poke_playthrough.js.
const path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium } = pw;
const ROOT = path.resolve(__dirname, '../..');
const LAUNCH = process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : (require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
function exerciseCamera() {
    const p = Game.player;
    const check = (ok, why) => { if (!ok) throw Error(why); };
    const tick = keys => {
        Game.keys = keys;
        Game.I = {};
        Game.update(1 / 60);
        Game.draw();
    };
    // An open patch of the road well clear of a viewport clamp.
    p.x = 1250; p.y = 1360;
    Game.enter(Game.maps.ch1);
    const anchor = () => {
        const [x, y] = Game.cam;
        check(x === Math.round(p.x) - (Game.VW >> 1), 'horizontal camera offset');
        check(y === Math.round(p.y) - 12 - (Game.VH >> 1), 'vertical camera offset');
    };
    let count = 0;
    for (const [keys, frames] of [[{},2], [{right:true},12], [{left:true,run:true},14],
            [{right:true,down:true},16], [{up:true,left:true},15], [{},18]]) {
        const prev = [p.x,p.y];
        for(let i=0; i<frames; i++) { tick(keys); anchor(); count++; }
        check((p.x !== prev[0] || p.y !== prev[1]) === !!Object.keys(keys).length, 'input did not match travel');
    }
    // Start walking immediately after closing a close-up. Once it clears,
    // the camera should be fully anchored even with movement keys held.
    for (const mode of [0,1]) {
        Game.set.motion = mode;
        Dlg.open('Hana','One moment.');
        for(let i=0; i<18; i++) tick({});
        const scale = () => GizaLens.project(1,0)[0] - GizaLens.project(0,0)[0];
        if (mode) check(scale() === 1, 'reduced motion zoom');
        Dlg.active = false;
        let previous = scale();
        for(let i=0; i<22; i++) {
            tick({right:true,run:true});
            check(scale() <= previous+1e-6, 'zoom rebounded');
            previous = scale();
        }
        anchor();
        check(previous === 1, 'close-up did not release');
    }
    Game.keys = {}; Game.set.motion = 0;
    // On the same clear lane, acceleration must cover the same distance
    // at different display rates. Release cannot keep drifting or turning.
    const rates=[20,30,60,120];
    for(const run of [false,true]){
        const speed=run?168:96,ramp=run ? .13 : .09;
        for(const hz of rates){
            p.x=1250;p.y=1360;
            GizaMovement.clear();
            Game.keys={right:true,run};
            for(let n=0;n<hz/2;n++){
                const x=p.x;
                Game.movePlayer(1/hz);
                const rate=(p.x-x)*hz;
                check(rate>=speed*.59 && rate<=speed+.0001,'bad acceleration '+hz);
                if(!n)check(rate<speed,'no takeoff');
            }
            const rest=p.x;
            check(Math.abs(p.x-1250-speed*(.5-.4*ramp/3))<.001,'travel varies with frame rate '+hz);
            Game.keys={};Game.movePlayer(1/hz);
            check(p.x===rest&&p.y===1360,'stop drift '+hz);
            Game.keys={left:true};Game.movePlayer(1/hz);
            check(p.x<rest,'input delayed '+hz);
        }
    }
    Game.keys={};
    // No early camera lead when pressing against an obstacle.
    p.x=1250;p.y=1360;
    Game.enter(Game.maps.ch1);
    const barrier=Game.map;
    World.addSolid(barrier,1256,1340,2,40);
    for(let i=0;i<6;i++){tick({right:true,run:true});anchor();}
    check(p.x===1250 && p.y===1360,'moved through solid');
    Game.keys={};
    return count;
}
(async () => {
    const browser = await chromium.launch(LAUNCH);
    try {
        for(const [width,height] of [[1280,800],[1440,900]]) {
            const page = await browser.newPage({viewport:{width,height}});
            await page.goto('file://' + ROOT + '/poke.html');
            await page.waitForFunction(() => window.POKE_READY);
            await page.evaluate(() => {
                Game.player.name = 'Nadia'; Game.player.bg = 'archaeologist';
                Game.resetWorld(); Game.enter(Game.maps.ch1); Game.state = 'play';
            });
            console.log(width,height,await page.evaluate(exerciseCamera),'walking frames passed');
            await page.close();
        }
    } finally { await browser.close(); }
})().catch(e=>{ console.error(e); process.exitCode=1; });
