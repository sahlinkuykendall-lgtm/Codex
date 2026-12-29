// Worker motion, choice-dependent props and rendering without campaign side effects.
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
            const check=(ok,reason)=>{if(!ok)throw Error(reason);};
            const before=Game.set.motion,slot=Game.SAVE;
            const [plate,g]=mk(480,300);
            const image=paint=>{
                g.clearRect(0,0,480,300);paint();return plate.toDataURL();
            };
            const same=(label,paint)=>check(image(paint)===image(paint),label+' changed on redraw');
            const changed=(label,left,right)=>check(image(left)!==image(right),label+' did not change');
            const openings=['archaeologist','inspector','fixer','journalist'];
            const changes=[
                [4,'shed','ds_apprentice','union'],[5,'market','ds_kiln','pooled'],
                [6,'spring','ds_seedbed','bread'],[7,'hill','ds_seat','supper'],[8,'store','ds_repaid','hour'],
                [9,'cruise','ns_picture','crew'],[10,'lock','ns_reel','call'],[11,'launch','ns_rudder','inspect'],
                [12,'deck','ns_mix','river'],[13,'post','ns_record','send'],[113,'summit','ns_prize','cash'],
                [14,'landing','ns_guideLight','station']
            ];
            let starts=0;
            try{
                let scratch=slot+'_living';
                while(['','_road','_cairo','_alex'].some(s=>localStorage.getItem(scratch+s)))scratch+='_';
                Game.SAVE=scratch;
                Game.set.motion=0;
                Game.player.name='Nour';
                for(const bg of openings){
                    Game.player.bg=bg;Game.resetWorld();Game.enter(Game.maps.ch1);
                    const m=Game.map;
                    for(const e of m.people.filter(e=>!e.gone)){
                        const state=JSON.stringify([e.person.dir,e.person.pose,e.x,e.y,e.id]);
                        for(const t of [1,3.7,8.2]){
                            Game.time=t;
                            if(bg==='archaeologist')GizaArt.person(g,e,e.x-120,e.y-160);
                            else LivingWorld.startActor(g,e,e.x-120,e.y-160);
                        }
                        check(state===JSON.stringify([e.person.dir,e.person.pose,e.x,e.y,e.id]),'NPC moved during draw');
                        starts++;
                    }
                    if(bg==='archaeologist'){
                        const mess=()=>LivingWorld.scene(g,'start',Game,345,805);
                        changed('pay envelopes',mess,()=>{sflag('payroll','paid');mess();});
                    }
                    if(window.gc)window.gc();
                }
                const worker=VoyageLife.make(921),pose=(dir,task,playerX,t)=>g.drawImage(
                    LivingWorld.pose({t,x:playerX,y:173,room:'office'},worker,100,150,dir,0,0,false,0,task),60,60);
                changed('attention',()=>pose(DIR.down,'',56,1),()=>pose(DIR.down,'',144,1));
                changed('drink',()=>pose(DIR.left,'sip',190,0),()=>pose(DIR.left,'sip',190,1.3));
                Game.set.motion=1;
                check(image(()=>pose(DIR.left,'sip',190,0))===image(()=>pose(DIR.left,'sip',190,1.3)),'reduced motion');
                Game.set.motion=0;
                Alex.preview();Alex.current.dialog.next[0][1]();
                const alex=Alex.current;alex.film=alex.dialog=null;
                alex.x=348;alex.y=303;alex.time=690;
                const harbour=()=>AlexStreets.draw(g,alex,0,0,480,300);
                changed('catch',()=>{alex.t=13;harbour();},()=>{alex.t=17;harbour();});
                for(const [n,id,flag,result] of changes){
                    const d=Voyage.initial({name:'Nour',bg:'journalist',gender:'f',handoff:{flags:{}}});
                    d.ch=n===113?13:n;d.f.ch13_bypass=n===113;d.f.descended=n===14;d.time=600;
                    const c=Voyage.launch(d,false,false);c.go(id);
                    c.room=id;c.x=240;c.y=235;c.t=1.5;c.cacheInside=null;
                    const indoor=()=>LivingWorld.scene(g,'voyage',c,0,0);
                    check(!LivingWorld.aftermath(c),'premature '+flag);
                    changed(flag,indoor,()=>{c.f[flag]=result;indoor();});
                    const pl=c.places[c.ch===14?4:0];c.go(pl.id);
                    const street=()=>VoyageLife.people(g,c,pl.x-240,pl.y-112);
                    const state=()=>JSON.stringify([c.f,c.x,c.y,c.progress,c.money,c.time]);
                    const old=state();
                    same('street '+n,street);check(state()===old,'draw altered '+n);
                    if(n!==14){
                        changed('hours '+n,street,()=>{c.time=1320;street();});
                        Game.set.motion=1;
                        check(image(street)===image(()=>{c.t+=18;street();}),'paused work '+n);
                        Game.set.motion=0;
                    }
                }
                return {openings:openings.length,starts,regions:changes.length,choices:changes.length};
            }finally{
                if(Game.SAVE!==slot)for(const suffix of ['','_cairo','_alex','_road'])localStorage.removeItem(Game.SAVE+suffix);
                Game.SAVE=slot;Game.set.motion=before;
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Living world passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
