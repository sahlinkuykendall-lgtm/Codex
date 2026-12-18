// Gate evidence, confidential testimony, the optional call and every road scene.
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
            let checks=0;
            const must=(v,msg)=>{checks++;if(!v)throw Error(msg);};
            const input=(I={},dt=.05)=>{Game.I=I;Game.update(dt);Game.I={};};
            const pick=answer=>{
                const options=Dlg.choices||[],k=typeof answer==='number'?answer:options.findIndex(v=>v.includes(answer));
                must(Dlg.active && k>=0 && k<options.length,'No answer '+answer+' in '+Story.cur+' '+options.join(' / '));
                Dlg.page=Dlg.pages.length-1;Dlg.shown=Dlg.len();Dlg.csel=k;Dlg.ct=1;
                input({ok:true});
            };
            Game.player.bg='archaeologist';Game.player.name='Nadia';
            Game.resetWorld();Game.state='play';Game.enter(Game.maps.ch1);
            Game.hintT=100;area().sync();sflag('met_rais',true);
            const walk=(x,y,id)=>{
                Object.assign(Game.player,{x,y,dir:DIR.up});Game.keys={};
                must(!Game.solidAt(x,y)&&Game.findTarget()?.id===id,'Approach '+id);
                input({ok:true});pick(0);must(Menu.open&&Menu.page==='trace','Open viewer '+id);
            };
            input({kit:true});input({ok:true});input({back:true});
            must(GizaTrace.has('camera')&&GizaTrace.has('uv'),'Default kit');
            walk(1184,1364,'trace_log');
            input({cam:true});input({ok:true});must(!sflag('trace_copy'),'Misaligned signature credited');
            for(const key of ['left','left','down','down','ok','ok','down','ok'])input({[key]:true});
            must(!Menu.open&&sflag('trace_copy')&&sflag('trace_ridge')&&sflag('trace_guess')==='proxy','Carbon');
            for(const key of ['kit','right','ok','down','ok'])input({[key]:true});
            must(!Menu.open&&sflag('trace_revised')&&sflag('trace_guess')==='cargo','Revised theory');
            for(const key of ['kit','down','down','ok','back'])input({[key]:true});
            must(GizaTrace.has('shovel')&&GizaTrace.has('rope'),'Tool swap');
            walk(1178,1416,'trace_tread');
            for(const key of ['ok','left','left','ok','ok'])input({[key]:true});
            must(!Menu.open&&sflag('trace_print'),'Heel cast');
            const before=JSON.stringify(Story.s.flags);
            for(const [word,kind] of [[0,'glass'],[2,'scarf']]){
                Story.s.flags=JSON.parse(before);startDialogue('rest_brazier');
                for(const q of ['copied signature',word,0,2,0])pick(q);
                if(Dlg.active)pick(0);
                must(!Dlg.active&&sflag('memory_tale')===kind&&GizaMemory.cover()===(word===0),'Conflicting testimony');
            }
            for(const [guess,record] of [['proxy','drivers'],['cargo','freight'],['person','passengers'],['','stubs']]){
                for(const choice of [0,1,2]){
                    Story.s.flags={...JSON.parse(before),trace_guess:guess};
                    startDialogue('c1a_headlights');pick('gate copy');pick(choice);
                    must(Story.cur==='c1a_headlights'&&!Dlg.choices.some(s=>s.includes('gate copy')),'Only one call');
                    must(sflag('road_call')===['desk','direct','closed'][choice]&&
                        (choice===2?!sflag('road_lead'):sflag('road_lead')===record),'Type of enquiry');
                    Dlg.active=false;Story.cur=null;
                }
            }
            // Existing departures must work when unrelated optional records are missing or contradictory.
            for(let bits=0;bits<512;bits++){
                const flags=Story.s.flags={};
                ['bluff_detained','archive_solved','trace_copy','incident_example','trace_print','memory_amends','night_blackout','lena_knocked','archive_photo']
                    .forEach((key,i)=>flags[key]=!!(bits&(1<<i)));
                const routes=STORY.c1a_headlights.choices;
                must(['quiet','legal','deal'].every(k=>routes.some(r=>r.nextScene==='c1a_exit_'+k)),'Route loss in '+bits);
                must(routes.every(r=>STORY[r.nextScene]?.choices.length>=2),'Blind alley in '+bits);
            }
            for(const extra of [false,true]){
                for(const [kind,last,path] of [['quiet','ghost','tunnel'],['legal','file','escort'],['deal','receipt','dark'],['convoy','blind','pledge']]){
                    Story.s.flags={met_rais:true,codex:true,payroll:'paid',lq_receipt:true,bluff_detained:extra,
                        archive_solved:extra,night_blackout:extra,memory_amends:extra};
                    Game.bag['The Codex']=1;startDialogue('c1a_headlights');
                    pick({quiet:'quarry',legal:'Ministry',deal:'meet the car',convoy:'minibus'}[kind]);pick(last==='ghost'||last==='file'?0:1);
                    const f=sflag('c1_handoff');
                    must(EndCard.open&&EndCard.film&&f.road_path===(extra?path:kind)&&f.c1_last===last,'Departure '+kind);
                    Game.draw();input({phone:true});const t=EndCard.film.t;input();must(t===EndCard.film.t,'Pause');
                    input({phone:true});input({ok:true});Game.draw();must(EndCard.film.shot===1,'Next');
                    input({back:true});must(!EndCard.film&&EndCard.open&&!Menu.open,'Skip');
                    for(let i=0;i<24;i++)input();Game.draw();input({ok:true});
                    must(!EndCard.open&&Game.state==='play'&&!Game.err,'Resume');
                }
            }
            const frozen=JSON.stringify(sflag('c1_handoff'));
            sflag('memory_amends',false);Game.save();Game.load();
            must(JSON.stringify(sflag('c1_handoff'))===frozen,'Departure snapshot');
            return checks;
        });
        if(errors.length)throw Error(errors.join(', '));
        console.log('Passenger checks passed',passed);
    } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
