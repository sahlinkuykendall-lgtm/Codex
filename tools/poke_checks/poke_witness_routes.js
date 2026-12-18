// From the repository root run node tools/poke_checks/poke_witness_routes.js.
// Positions and hostile optional flags are fixtures. The clock, save format,
// dialogue, interactions, search, keys, store and departures use game code.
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
        await p.goto('file://' + ROOT + '/poke.html');
        await p.waitForFunction(()=>window.POKE_READY);
        const passed=await p.evaluate(()=>{
            let run='start', matrices=0;
            const done=[];
            const check=(ok,msg)=>{
                if(!ok)throw Error([run,clockStr(),Game.map?.key,Story.cur||'-',msg].join(' / '));
            };
            const me=Game.player;
            function step(I={}){
                Game.I=I;Game.update(.05);Game.I={};
                if(Game.err)throw Game.err;
            }
            function settle(){
                for(let i=0;i<15&&Game.fade;i++)step();
                check(!Game.fade,'unfinished fade');
            }
            function show(){
                check(Dlg.active,'expected conversation');
                Dlg.page=Dlg.pages.length-1;Dlg.shown=Dlg.len();Dlg.ct=1;
            }
            function choose(word=0){
                show();
                const n=typeof word==='number'?word:Dlg.choices?.findIndex(v=>v.includes(word));
                check(n>=0&&n<(Dlg.choices?.length||1),'missing '+word+' in '+Dlg.choices);
                Dlg.csel=n;Dlg.update(0,{ok:true});
            }
            function deliberate(){
                const scene=Story.cur;
                show();Dlg.update(0,{back:true});
                check(Dlg.active && Story.cur===scene,'Escape chose an answer');
            }
            function inspect(id){
                const e=Game.map.ents.find(e=>e.id===id&&!e.gone);
                check(e,'missing '+id);
                const x=e.x+e.w/2,y=e.y+e.d/2;
                for(const d of [14,18,10,22])for(const [u,v,dir] of [
                    [x,e.y+e.d+d,DIR.up],[e.x-d,y+5,DIR.right],[e.x+e.w+d,y+5,DIR.left],[x,e.y-d+5,DIR.down]
                ]){
                    if(Game.solidAt(u,v))continue;
                    Object.assign(me,{x:u,y:v,dir});
                    if(Game.findTarget()!==e)continue;
                    Game.target=e;Game.examine(e);return;
                }
                check(false,'cannot target '+id);
            }
            function enter(key){
                const d=Game.map.doors.find(q=>q.to===key);
                Object.assign(me,{x:d.x+d.w/2,y:d.y+d.h+2,dir:DIR.up});
                Game.goInside(d);settle();
                if(Dlg.active&&!Dlg.choices)choose();
                check(Game.map.key===key&&!Game.solidAt(me.x,me.y),'blocked '+key);
            }
            function load(serialized){
                check(!Dlg.active&&!Game.fade&&!EndCard.open,'unexpected modal before reload');
                localStorage.setItem(Game.SAVE,serialized);
                Game.load();
                check(Game.map.outdoor&&!Game.solidAt(me.x,me.y),'unsafe reload position');
            }
            function save(){
                check(Game.save(),'save failed');
                return localStorage.getItem(Game.SAVE);
            }
            function search(){
                inspect('rest_brazier');choose('Wait until midnight');settle();
                check(sflag('lena_event')==='coming','no car at midnight');
                clockAdvance(8);step();
                check(Search.on()&&Game.lenaCar&&Search.ents().length===3,'missing search party');
            }
            function skipFilm(){
                for(let n=0;n<8&&GizaVigil.playing();n++)GizaVigil.update(.4,{ok:true});
                check(!GizaVigil.playing(),'unable to skip scene');
            }
            function gone(){
                check(!Game.lenaCar&&!Search.ents().length&&sflag('lena_event')==='gone','search never cleared');
                check(!Story.s.tasks.some(t=>!t.done&&['midnight','lena'].includes(t.id)),'stale search task');
            }
            function unlock(paid=false){
                inspect('tariq_talk');choose('about the wages');
                if(!paid){
                    Story.s.money=0;choose('Pay the six');choose('Back');
                }
                choose(paid?'Pay the six':'wait a few');choose('Take the keys');
                check(sflag('gate_open')&&Game.bag["Miriam's keys"]===1,'no gate key');
            }
            function reachStore(){
                if(!sflag('gate_open'))unlock();
                enter('INT_DIGSHED');inspect('digshed_clip');choose('Photograph');
                Game.goOutside();settle();
                inspect('ow_sieve');choose('no fee');choose('Pocket');
                check(sflag('mag_key')&&Game.bag['Find-store key (MAG)']===1,'no free key');
                inspect('fl_toolshed');choose('Leave the seal intact');
                check(!sflag('codex')&&!Dlg.active,'declining the store failed');
                inspect('fl_toolshed');choose('Break the seal');choose('Unwrap');choose('Wrap');
                check(Story.cur==='c1a_headlights'&&Game.bag['The Codex']===1,'no exit menu');
            }
            const routes={quiet:'quarry',legal:'Ministry',deal:'meet the car',convoy:'minibus'};
            function leave(kind,last){
                check(Story.cur==='c1a_headlights','expected departure choices');
                deliberate();
                for(const k in routes){
                    const offered=Dlg.choices.some(s=>s.includes(routes[k]));
                    check(offered===(k!=='convoy'||c1aSupport().convoy),'exit availability '+k);
                }
                choose(routes[kind]);deliberate();
                const cash=money();
                choose(['ghost','file','advance','roster'].includes(last)?0:1);
                const r=sflag('c1_handoff');
                check(EndCard.open&&r?.c1_exit===kind&&r.c1_last===last&&r.bag['The Codex']===1,'wrong ending');
                check(r.vigil_route===sflag('vigil_route')&&areaLeft().main===0,'lost route or open task');
                const saved=JSON.parse(localStorage.getItem(Game.SAVE));
                check(saved.story.flags.c1_handoff.c1_last===last,'missing chapter save');
                EndCard.update(.01,{back:true});EndCard.update(1.1,{ok:true});
                check(!EndCard.open&&!Dlg.active,'stuck on card');
                c1aChapterEnd(kind,last);
                check(money()===cash+(last==='advance'?5000:0)&&!EndCard.open,'repeated reward');
                clockAdvance(500);step();gone();
                done.push([run,kind,last].join('/'));
            }
            me.name='Sami';Game.resetWorld();Game.state='play';Game.enter(Game.maps.ch1);
            [me.x,me.y]=Game.map.spawn;Game.set.textSpeed=3;Game.set.motion=1;
            area().newGame();startDialogue('scene1_start');
            choose('Walk up');choose('Can this wait');choose();choose('Where do I sleep');choose('Watch him');
            check(sflag('met_rais'),'arrival failed');
            sflag('needs_told',true);
            const base=save();

            run='handover';
            for(let i=0;i<3;i++){
                const partner=Game.map.ents.find(e=>e.id==='night_relief_'+i);
                const guard=Game.map.ents.find(e=>e.id==='watch_'+i);
                check(partner&&guard,'missing post '+i);
                for(let n=-1;n<=8;n++){
                    Story.s.clock=clockAt(23,45)+i*5+n/2;
                    GizaNight.step(.02,{});
                    check(Boolean(partner.gone)===(n<0||n>=8),'relief timing '+i);
                    if(!partner.gone)check(!Game.solidAt(partner.x,partner.y),'blocked relief '+i);
                    if(n===4){Game.draw();check(!Game.err,'handover render '+i);}
                }
            }
            load(base);

            // The main story can finish before the search, even with no money.
            run='before';reachStore();
            const interrupted=save();
            leave('deal','receipt');

            // A save restored between taking the book and confirming an exit
            // must not require a second inventory grant or a new playthrough.
            run='interrupted';load(interrupted);
            inspect('fl_toolshed');choose('Stay a little longer');
            inspect('fl_toolshed');choose('Decide how to leave');
            check(Game.bag['The Codex']===1&&Game.bag["Miriam's note"]===1,'duplicate discovery');
            leave('deal','advance');

            run='caught';load(base);unlock(true);search();
            const lena=Search.ents().find(e=>e.id==='c1a_lena');
            Object.assign(me,{x:lena.x,y:lena.y+16});Search.frame(.05);
            check(Story.cur==='c1a_lena_seen','missing confrontation');
            deliberate();choose('Call for the Rais');choose('Hold');choose('Peel');choose('Trust Hana');
            gone();check(sflag('lena_log')==='hana','missing witness');
            reachStore();leave('convoy','blind');

            run='knockout';load(base);search();startDialogue('c1a_lena');choose('Slip into');choose();
            settle();choose('Drink');gone();
            check(sflag('lena_knocked')&&money()>=6000,'unrecoverable knockout');
            reachStore();leave('quiet','ghost');

            run='during';load(base);search();
            const active=save();
            reachStore();leave('legal','file');
            check(sflag('c1_search_at_exit')==='searching','departed during search');
            load(localStorage.getItem(Game.SAVE));step();gone();
            check(sflag('ch1_complete')&&sflag('c1_handoff').c1_last==='file','finished save replayed');

            // Sleep through the entire incident without leaving the tent.
            run='absent';load(base);enter('INT_TENT');
            clockAdvance(CLOCK_END-Story.s.clock);step();gone();
            check(sflag('lena_missed')&&sflag('vigil_route')==='absent','a missed raid started late');
            inspect('tent_codex');choose('Leave everything');
            Game.goOutside();settle();
            check(sflag('desk_seen')&&!Dlg.active,'desk blocked at dawn');
            reachStore();leave('quiet','signal');

            // A pre-witness-patch save may be in the middle of a search.
            run='legacy';const legacy=JSON.parse(active);
            for(const k of Object.keys(legacy.story.flags))if(k.startsWith('vigil_'))delete legacy.story.flags[k];
            load(JSON.stringify(legacy));step();
            check(Search.on()&&Game.lenaCar,'lost old search');
            clockAdvance(100);step();gone();
            enter('INT_TENT');Game.goOutside();settle();
            reachStore();leave('legal','custody');

            function watch(next){
                check(Story.cur==='vigil_watch','no watch menu');
                deliberate();
                const c=STORY.vigil_watch.choices.find(q=>q.nextScene===next);
                check(c,'missing action '+next);
                choose(_val(c.text));skipFilm();
                if(Dlg.active){choose();skipFilm();}
                if(Story.cur==='vigil_summary')choose();
            }
            run='inside';load(base);enter('INT_TENT');
            inspect('tent_cot');choose('Wait until midnight');settle();
            clockAdvance(8);step();skipFilm();
            watch('vigil_look');
            check(sflag('vigil_window')&&sflag('vigil_note'),'missing observation');
            Game.goOutside();settle();
            reachStore();leave('quiet','ghost');

            run='window';load(active);step();inspect('vigil_seam');choose('Back away');
            check(Search.on()&&!sflag('vigil_window'),'backing away chose to watch');
            Game.set.motion=0;
            inspect('vigil_seam');watch('vigil_look');
            Game.set.motion=1;gone();
            check(sflag('vigil_window')&&sflag('vigil_route')==='window','missing window evidence');
            sflag('route_water','share');sflag('route_light','hana');
            reachStore();leave('convoy','roster');

            run='decline';load(active);step();inspect('vigil_seam');choose('Follow it');choose('Let him go');
            gone();step();inspect('vigil_seam');choose('Keep the scrap');
            check(sflag('vigil_paper')&&!sflag('vigil_tail'),'wrong fallback evidence');
            reachStore();leave('quiet','ghost');

            run='guard';load(active);step();inspect('vigil_seam');watch('vigil_warn');
            check(sflag('vigil_guard'),'no warning recorded');
            // Follow a wrong lead first, then use that contradiction to file an objection.
            GizaCasebook.open(true);step({left:true});step({ok:true});step({back:true});
            check(sflag('slip_theory')==='return','could not pursue a wrong lead');
            inspect('c1a_farouk');choose('come back to sign');choose();
            check(sflag('slip_no_return'),'false lead did not produce a correction');
            GizaCasebook.open(true);step({left:true});step({up:true});step({ok:true});step({back:true});
            inspect('c1a_hana');choose('could they mean me');deliberate();choose('Post it');
            sflag('trespass_caught',true);
            load(save());step();
            check(sflag('vigil_guard')&&sflag('slip_filed')==='public','lost report on reload');
            reachStore();leave('legal','file');

            run='diversion';load(active);step();inspect('vigil_seam');watch('vigil_noise');
            clockAdvance(120);step();gone();
            reachStore();leave('deal','receipt');

            run='tail-timeout';load(active);step();inspect('vigil_seam');watch('vigil_follow');
            check(GizaVigil.tailing()&&Game.lenaCar,'runner never left');
            const tail=save();
            clockAdvance(120);step();gone();
            reachStore();leave('quiet','signal');

            run='too-close';load(tail);
            const runner=Game.map.ents.find(e=>e.id==='vigil_runner');
            for(let i=0;i<40&&!Dlg.active;i++){
                Object.assign(me,{x:runner.x-16,y:runner.y+6});step();
            }
            check(Story.cur==='vigil_near','no detection on close follow');
            choose();gone();
            check(sflag('vigil_made')&&!sflag('vigil_tail'),'close follow gave away the clue');
            reachStore();leave('legal','custody');

            run='tail';load(tail);step();
            check(GizaVigil.tailing()&&Game.lenaCar,'runner lost on reload');
            clockAdvance(6);
            Object.assign(me,{x:1336,y:1062});
            for(let i=0;i<500&&!Dlg.active&&!GizaVigil.playing()&&GizaVigil.tailing();i++)step();
            skipFilm();if(Dlg.active)choose();
            check(sflag('vigil_tail'),'failed to follow to car');
            gone();reachStore();leave('deal','advance');

            // Pressure-test alternatives independently of which clues were found.
            const original=Story.s.flags;
            for(const route of ['window','guard','tail','divert','inside','absent'])
            for(const theory of ['director','return','witness'])
            for(const filed of ['public','quiet',null])
            for(const caught of [true,false])
            for(const supported of [true,false]){
                Story.s.flags={codex:true,vigil_route:route,slip_theory:theory,slip_filed:filed,
                    trespass_caught:caught,bluff_detained:caught,archive_solved:supported,
                    trace_copy:supported,night_blackout:caught,route_light:supported?'hana':null,
                    route_water:supported?'share':null};
                const set=STORY.c1a_headlights.choices.map(c=>c.nextScene);
                for(const kind in routes)if(kind!=='convoy'||supported){
                    const key='c1a_exit_'+kind;
                    check(set.includes(key)&&STORY[key].choices.length>=2,'missing '+key+' '+route+' '+theory);
                }
                matrices++;
            }
            Story.s.flags=original;
            return {done,matrices};
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Giza witness routes passed',passed);
    } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
