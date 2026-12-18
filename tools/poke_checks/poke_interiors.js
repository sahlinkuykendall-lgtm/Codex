// Giza Chapter 1 interiors. From the repository root run
// node tools/poke_checks/poke_interiors.js with Playwright installed.
// The gate, invitations and repair are fixtures. Doors, ladders, cart,
// winch, crawl, rendering, target selection and return trips use game code.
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
            const check=(ok,why)=>{if(!ok)throw Error(Game.map.key+' · '+why);};
            const me=Game.player;
            me.bg='archaeologist';
            Game.resetWorld(); Game.state='play'; Game.keys={}; Game.I={};
            Game.hintT=20; Game.set.textSpeed=3; Game.set.run=0;
            const camp=Game.maps.ch1;
            Game.enter(camp); area().sync(); sflag('met_rais',true); gateOpen();
            sflag('night_social',{guest:'driver',heard:{}});
            const signatures={
                TENT:['tent_codex','tent_photos','tent_journal','Survey Map'],
                HANA:['Conservation Table','Chemicals'],
                DORM:['dorm_talisman','dorm_awake','dorm_graffiti','Poster'],
                MESS:['c1a_mess_urn','c1a_mess_bread','night_cook','night_driver'],
                FOREMAN:['for_manifest','for_desk','night_folder','night_safe','for_sams_notes'],
                TRAILER:['night_laptop','c1a_trailer_fridge'],
                BOOTH:['c1a_booth_tea','Radio and Thermos'],
                MINPOST:['Ministry Desk','Boxes of Tickets'],
                DIGSHED:['digshed_clip','Finds Trays'],
                WORKSHOP:['night_player','night_bits'],
                MAQAM:['c1p_maqam','The Tomb'],
                INFIRMARY:['archive_tin','archive_notes','archive_badge'],
                DARKROOM:['archive_trays','archive_map','archive_enlarger'],
                LANTERN:['safiya_board','safiya_meal','c1a_safiya'],
                FREIGHT:['tarek_wires','tarek_book','c1a_tarek'],
                SHAFT1:['Survey Mark','c1a_ladder_down'],
                SHAFT2:['Sarcophagus','c1a_ladder_down'],
                SHAFT3:['Granite Sarcophagus','c1a_shaft_l3','The Water'],
                CISTERN:['archive_wheel','archive_log'],
                HOIST:['depth_alarm','depth_cart','depth_drum'],
                CRAWL:['depth_alarm','depth_gap','depth_arch','depth_print'],
                MASONS:['depth_alarm','depth_book']
            };
            const visited=new Set(),missed=[];
            let targets=0,frames=0,animated=0;
            const at=(x,y,dir=DIR.up)=>Object.assign(me,{x,y,dir,anim:0,frame:0});
            const name=e=>e.id||e.script||e.label;
            function answer(i=0){
                check(Dlg.active && (!Dlg.choices||i<Dlg.choices.length),'missing choice '+i);
                Dlg.page=Dlg.pages.length-1;Dlg.shown=Dlg.len();Dlg.ct=1;Dlg.csel=i;
                Dlg.update(0,{ok:true});
            }
            function arrive(key){
                check(Game.fade,'no transition to '+key);
                for(let n=0;n<12&&Game.fade;n++){Game.I={};Game.update(.05);}
                check(!Game.fade&&Game.map.key===key,'expected '+key);
                if(Dlg.active&&!Dlg.choices)answer();
                check(!Dlg.active&&!Game.solidAt(me.x,me.y),'bad landing '+me.x+','+me.y);
            }
            function walk(keys,n){
                Game.keys=keys;
                for(let i=0;i<n&&!Game.fade;i++){
                    Game.movePlayer(.03);
                    if(Game.map.depths&&!Game.fade)GizaDepths.step(.03);
                }
                Game.keys={};
            }
            function leave(){
                const m=Game.map;
                const [x,y]=m.up?.at||m.back;
                at(...m.spawn);walk({down:true},14);arrive(m.up?.key||camp.key);
                check(me.x===x&&me.y===y,'wrong return from '+m.key);
            }
            // Flood a four-pixel grid with the player's actual foot box. A
            // reachable tile near an object is insufficient if another prop
            // wins the facing test. Check the same target the action key sees.
            function reachable(m){
                const S=4,W=m.pw/S,H=m.ph/S,seen=new Uint8Array(W*H);
                const q=[Math.round(m.spawn[0]/S)+Math.round(m.spawn[1]/S)*W];
                while(q.length){
                    const k=q.pop(); if(k<0||k>=seen.length||seen[k])continue;
                    seen[k]=1;
                    const x=(k%W)*S,y=Math.floor(k/W)*S;
                    if(y>m.exit.y||Game.solidAt(x,y))continue;
                    seen[k]=2;
                    q.push(k-1,k+1,k-W,k+W);
                }
                const poses=new Map();
                for(const e of m.ents){
                    if(e.gone||e.noLook||(!e.say&&!scriptFor(e)))continue;
                    targets++;let found=false;
                    search:for(let y=Math.floor((e.y-32)/S);y<=(e.y+e.d+32)/S;y++){
                        for(let x=Math.floor((e.x-30)/S);x<=(e.x+e.w+30)/S;x++){
                            if(seen[y*W+x]!==2)continue;
                            for(let d=0;d<4;d++){
                                at(x*S,y*S,d);
                                if(Game.findTarget()===e){
                                    found=true;poses.set(name(e),[me.x,me.y,d]);
                                    break search;
                                }
                            }
                        }
                    }
                    if(!found)missed.push(m.key+' '+name(e));
                }
                return poses;
            }
            function inspect(id){
                Game.target=Game.findTarget();
                check(Game.target&&name(Game.target)===id,'cannot face '+id);
                Game.examine(Game.target);
            }
            // Compare the two interior passes alone, excluding the HUD,
            // player, spotlights and independently timed puzzle mechanics.
            const [scratch,g]=mk(1,1);
            function scenery(m,t){
                Game.time=t;
                g.clearRect(0,0,m.pw,m.ph);
                GizaInteriors.backdrop(g,m,0,0);
                GizaInteriors.front(g,m,0,0);
                return new Uint32Array(g.getImageData(0,0,m.pw,m.ph).data.buffer);
            }
            function visit(){
                const m=Game.map,key=m.key.slice(4),spawn=[me.x,me.y];
                check(signatures[key]&&!visited.has(key),'unexpected room');visited.add(key);
                check(m.bg.width===m.pw&&m.bg.height===m.ph,'room canvas dimensions');
                check(Game.save(),'save failed');
                const save=JSON.parse(localStorage.getItem(Game.SAVE));
                check(save.x===m.back[0]&&save.y===m.back[1],'save lost outdoor return position');
                const count=m.ents.length;
                Game.target=null;Banner.t=100;
                scratch.width=m.pw;scratch.height=m.ph;
                for(const [mode,t] of [[0,101],[0,102.75],[1,104]]){
                    Game.set.motion=mode;Game.time=t;Game.draw();frames++;
                    check(!Game.err,'render '+Game.err);
                }
                const still=scenery(m,104),next=scenery(m,106);
                check(still.every((px,i)=>px===next[i]),'scenery moves with reduced motion');
                Game.set.motion=0;
                const a=scenery(m,101),b=scenery(m,102.75);
                if(a.some((px,i)=>px!==b[i]))animated++;
                Game.enter(m);
                check(count===m.ents.length,'objects duplicated on re-entry');
                const poses=reachable(m);
                for(const id of signatures[key]){
                    check(m.ents.some(e=>name(e)===id&&!!(scriptFor(e)||e.say)),'missing interaction '+id);
                }
                at(...spawn);
                return poses;
            }
            // Use the real door footprints, including the two annexes.
            for(const door of camp.doors){
                at(door.x+door.w/2,door.y+door.h+12);
                check(!Game.solidAt(me.x,me.y),'blocked door '+door.to);
                walk({up:true},12);arrive(door.to);
                const poses=visit();
                if(door.to==='INT_DARKROOM'){
                    at(...poses.get('archive_map'));inspect('archive_map');answer();
                    check(sflag('archive_chart'),'missing survey sketch');
                }
                leave();
            }
            // Invitation rooms are mutually exclusive in a regular run.
            for(const [scene,flag,value,dest] of [
                ['c1a_runner','night_invite','lamp','LANTERN'],
                ['c1a_runner','night_invite','freight','FREIGHT'],
                ['night_tech','night_repair',true,'WORKSHOP'],
                ['archive_steps','archive_open',true,'CISTERN']
            ]){
                at(1280,1344);sflag(flag,value);
                startDialogue(scene);answer();arrive('INT_'+dest);visit();leave();
            }
            c1aShaftDown('INT_SHAFT1');
            for(const key of ['INT_SHAFT1','INT_SHAFT2','INT_SHAFT3']){
                arrive(key);
                const poses=visit();
                const id=key==='INT_SHAFT3'?'c1a_shaft_l3':'c1a_ladder_down';
                at(...poses.get(id));inspect(id);answer();
            }
            check(sflag('shaft_seen'),'niche did not update story');
            leave();leave();leave();
            // Reduced motion skips the climbing mini, but still uses the
            // same ladder, cart, winch and narrow passage.
            Game.set.motion=1;
            at(camp.hoist.x+32,camp.hoist.y+camp.hoist.d+14);
            inspect('fl_scaffold');answer();arrive('INT_HOIST');visit();
            at(70,127);walk({right:true},120);
            at(292,148);walk({act:true},60);
            check(sflag('depths_cart')===192&&sflag('depths_rope')===1,'winch failed');
            Game.set.motion=1;
            inspect('depth_drum');answer();arrive('INT_CRAWL');visit();
            walk({up:true},50);check(me.y===192,'crawl gate missing');
            walk({up:true,sneak:true},60);check(me.y<100,'crawl blocked');
            at(56,80);inspect('depth_arch');answer();arrive('INT_MASONS');
            const court=visit();at(...court.get('depth_book'));inspect('depth_book');answer();
            check(sflag('depths_record'),'register did not update story');
            if(Dlg.active)answer();
            leave();leave();leave();
            check(!missed.length,'unreachable interactions '+missed.join(', '));
            check(visited.size===Object.keys(signatures).length&&Game.map===camp,'coverage or final return');
            if(typeof matchMedia!=='function'||!matchMedia('(prefers-reduced-motion: reduce)').matches){
                check(animated>0,'no interior scenery animated');
            }
            return {rooms:visited.size,targets,frames,animated};
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Giza interior checks passed',passed);
    } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
