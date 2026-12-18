// Run at the repository root with Playwright, as for poke_giza_choices.js.
// The test begins after the gate conversation and exercises the production
// loop, room builders, dialogue choices and browser saves.
const path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium } = pw;
const ROOT = path.resolve(__dirname, '../..');
const LAUNCH = process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : (require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
(async () => {
    const browser = await chromium.launch(LAUNCH);
    try {
        const p = await browser.newPage({viewport:{width:1440,height:900}});
        const errors=[];
        p.on('pageerror', e => errors.push(e.message));
        await p.goto('file://' + ROOT + '/poke.html');
        await p.waitForFunction(() => window.POKE_READY);
        const passed=await p.evaluate(()=>{
            const results=[];
            const check=(ok,msg)=>{if(!ok)throw Error(msg);results.push(msg);};
            Game.player.bg='archaeologist';
            Game.resetWorld();Game.state='play';Game.hintT=20;
            Game.enter(Game.maps.ch1); area().sync();
            sflag('met_rais',true);
            const me=Game.player;
            const at=(x,y,dir=DIR.up)=>Object.assign(me,{x,y,dir,frame:0,anim:0});
            const ent=id=>Game.map.ents.find(e=>e.id===id);
            function tick(n=1,input={}){
                for(let i=0;i<n;i++){
                    Game.I=i?{}:input;Game.update(.05);Game.I={};
                }
            }
            function pick(text){
                const choices=Dlg.choices||[],i=choices.findIndex(s=>s.includes(text));
                if(!Dlg.active||i<0)throw Error(Story.cur+' lacks '+text+' / '+choices.join(' | '));
                Dlg.page=Dlg.pages.length-1;Dlg.shown=Dlg.len();Dlg.ct=1;Dlg.csel=i;Dlg.update(0,{ok:true});
            }
            function room(id){
                const m=buildRoom(id,window.POKE_MAP,[614,816]);
                Game.enter(m);at(...m.spawn);return m;
            }
            at(1250,1360);
            Game.keys={sneak:true,run:true,up:true};tick();
            check(Math.abs(me.y-1356.9)<.01,'quiet stride overrides run');
            Game.keys={};
            for(const [x,y] of [[1168,1158],[475,858],[1072,875],[1410,776],[GizaRoad.east(2056),734],[1280,1358],[GizaRoad.east(2336),1588],[GizaRoad.east(2390),1580]]){
                at(x,y);me.anim=1;Game.keys.run=true;tick(2);
                if(sflag('night_sus')||sflag('night_alert')||sflag('night_spotted'))throw Error('public patrol '+x+','+y);
            }
            Game.keys={};check(true,'public roads, camp and ministry entrance are clear');
            at(GizaRoad.east(2432),1500,DIR.right);tick(1,{pebble:true});
            const id=sflag('night_stone')?.id;
            check(id==='watch_0','stone turns nearby patrol');
            check(Game.save(),'save distraction');Game.load();
            check(sflag('night_stone')?.id===id && sflag('night_throw')>0,'restore distraction and cooldown');
            at(1250,1360);tick(100);
            check(!sflag('night_stone')&&sflag('night_throw')>0,'distraction expires before cooldown');
            tick(565);
            check(sflag('night_blackout')&&!ent('night_lamp').gone&&!ent('night_van').gone,'outage, runner and van');
            const remaining=sflag('night_left');
            startDialogue('night_truck');tick(10);
            check(sflag('night_left')===remaining,'conversation pauses outage');pick('Step away');
            check(Game.save(),'save outage');
            const backup=localStorage.getItem(Game.SAVE);
            const restore=()=>{localStorage.setItem(Game.SAVE,backup);Game.load();};
            restore();
            check(sflag('night_left')===remaining&&!ent('night_lamp').gone,'reload active event');
            Game.examine(ent('night_lamp'));pick('Hide your badge');pick('Promise');
            check(ent('night_lamp').gone&&sflag('night_lantern')==='trust','one-time introduction');
            const office=room('INT_FOREMAN');
            at(55,86);tick();Game.draw();
            check(GizaNight.offline(office)&&Game.findTarget()?.label==='Filing Cabinet','dark office with reachable cabinet');
            tick(1,{ok:true});pick('Lift the drawer');pick('Make a note');
            check(sflag('night_file')&&c1aSupport().convoy,'witness plus evidence');
            at(48,188,DIR.left);tick(1,{ok:true});pick('Turn the dial');pick('Pocket');
            check(hasItem('Bus ticket stub')&&sflag('night_safe')==='kept','ticket');
            restore();at(GizaRoad.east(2080),910);tick(1,{ok:true});pick('Hold the throttle');pick('Go inside');tick(13);
            check(Game.map.key==='INT_WORKSHOP'&&sflag('night_repair')&&!sflag('night_blackout'),'restore power and open workshop');
            Game.examine(ent('night_bits'));pick('Take a handful');
            check(hasItem('Brass bearings')&&sflag('night_rattle'),'equipment earned');
            Game.goOutside();tick(13);
            check(Game.map.outdoor&&!Game.solidAt(me.x,me.y)&&ent('night_lamp').gone,'repair closes encounter without trapping player');
            Game.examine(ent('generator'));pick('lamp test');tick();
            check(GizaNight.offline(Game.map)&&!sflag('night_blackout'),'lamp test does not replay outage');
            restore();tick(1810);
            check(!sflag('night_blackout')&&!sflag('night_repair')&&ent('night_lamp').gone,'outage resolves without help');
            const file=room('INT_FOREMAN').ents.find(e=>e.label==='Filing Cabinet');
            // Stand in a lamp sweep. Leave the normal ledger usable while watched.
            at(32,160);tick(260);
            check(!sflag('night_spotted')&&!sflag('night_sus'),'ordinary office visit is safe');
            Game.examine(file);pick('Risk the camera');tick(260);
            check(sflag('night_spotted')>0,'repeated light exposure reports a sighting');
            sflag('night_alert',4);
            Game.examine(file);check(Dlg.choices.length===1,'private drawer unavailable while watched');pick('Step away');
            Game.examine(ent('for_manifest'));check(Story.cur==='c1a_office_ledger','story ledger always available');pick('Close it');
            at(224,268);tick(150);
            check(!sflag('night_alert'),'attention fades away from light');
            restore();sflag('ch1_complete',true);tick();
            check(!sflag('night_blackout')&&ent('night_van').gone,'return to camp after departure');
            return results;
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Night shift checks passed',passed.length,passed);
    } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
