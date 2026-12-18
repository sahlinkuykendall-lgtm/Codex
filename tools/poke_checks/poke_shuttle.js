// Run with node tools/poke_checks/poke_shuttle.js from the repository root.
// Only the approach positions are fixtures. All trips use the production
// target selection, dialogue, fare, fade, movement, and dismount code.
// Set SHUTTLE_HZ=60 to repeat at display cadence instead of 50 ms ticks.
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
        const passed=await p.evaluate(hz=>{
            const check=(ok,msg)=>{if(!ok)throw Error(msg);};
            Game.player.bg='archaeologist';
            Game.resetWorld();Game.state='play';Game.hintT=20;
            Game.enter(Game.maps.ch1);area().sync();sflag('met_rais',true);
            Game.set.textSpeed=3;Game.set.run=0;Game.keys={};
            const me=Game.player, camp=Game.map, dt=1/hz;
            const ent=id=>camp.ents.find(e=>e.id===id);
            const bus=ent('shuttle').route, cart=ent('cart').route;
            const riding=()=>GizaTransit.riding(), mounted=()=>GizaTransit.mounted();
            const names=['Workers’ camp','Main gate','Trench A','Ministry Post','South checkpoint','Tomb road'];
            const stops=[[448,1116],[1280,1344],[2336,768],[2336,1664],[1280,1664],[1568,1984]];
            const at=(x,y)=>Object.assign(me,{x,y,dir:DIR.up,frame:0,anim:0});
            function tick(input={}){
                Game.I=input;Game.update(dt);Game.I={};
            }
            function approach(id){
                const e=ent(id);
                check(e&&!e.gone,'Missing '+id);
                at(e.x+e.w/2,e.y+e.d+14);
                check(!Game.solidAt(me.x,me.y),id+' approach blocked');
                check(Game.findTarget()===e,id+' targeted '+Game.findTarget()?.id);
                tick({ok:true});
            }
            function choose(prefix){
                const options=Dlg.choices||[],i=options.findIndex(s=>s.startsWith(prefix));
                check(Dlg.active&&i>=0,'Missing '+prefix+' in '+options.join(' | '));
                for(let k=0;k<20&&!Dlg.choosing();k++)tick({ok:true});
                check(Dlg.choosing(),'No choice panel for '+prefix);
                for(let k=0;k<i;k++)tick({down:true});
                for(let k=0;k<Math.ceil(.3*hz);k++)tick();
                check(Dlg.csel===i,'Cannot reach '+prefix);
                tick({ok:true});
                check(!Dlg.active,'Choice did not close '+prefix);
                return options[i];
            }
            function free(){
                return Game.map===camp&&!Game.solidAt(me.x,me.y);
            }
            function platform(i){
                approach('shuttle_'+i);
                check(Dlg.speaker==='Crew shuttle'&&Dlg.choices?.length===6,names[i]+' driver dialogue');
                for(let j=0;j<names.length;j++)check(Dlg.choices.some(s=>s.startsWith(names[j]))===(j!==i),
                    names[i]+' destinations include or omit '+names[j]);
            }
            // Trip timings end at the platform. The optional exchange takes
            // place after dismount, with the vehicle held and the clock paused.
            let stopsSeen=0;
            function dismounted(x,y,label){
                const early=label.startsWith('Horse')||label==='Early shuttle exit';
                check(GizaMotor.active()===!early,label+' stop scene');
                if(!early){
                    const clock=Story.s.clock,px=me.x,py=me.y;
                    if(++stopsSeen===1 || stopsSeen===3){
                        for(let f=0;f<7*hz && GizaMotor.active();f++){
                            if(f%hz===0)Game.draw();
                            tick();
                        }
                    }else tick(stopsSeen%2?{ok:true}:{back:true});
                    check(!GizaMotor.active()&&!Menu.open&&!Dlg.active,label+' return to play');
                    check(Story.s.clock===clock&&px===me.x&&py===me.y,label+' stop changed player state');
                }
                check(!riding()&&!mounted()&&free(),label+' unsafe dismount at '+me.x+','+me.y);
                const d=Math.hypot(me.x-x,me.y-y);
                check(d>0&&d<=21.01,label+' dismount distance '+d);
            }

            // Route overlay never boards a ride and closes before the regional map.
            WorldMap.show(0);tick({ok:true});Game.draw();
            check(WorldMap.shuttleView&&WorldMap.open&&!riding(),'Map to route view');
            tick({back:true});check(!WorldMap.shuttleView&&!WorldMap.level&&WorldMap.open,'Back to camp');
            tick({map:true});check(WorldMap.level===1,'Regional map');
            tick({map:true});check(!WorldMap.open&&!riding(),'Return to the street');

            // Both cart endpoints remain usable alongside the new shuttle.
            const initial=money();
            for(const [a,b,name] of [[1376,2016,'Trench road'],[2016,1376,'Main road']]){
                approach('cart_'+a);choose('Ride to '+name);
                check(riding()&&me.x===a,'Board cart at '+a);
                for(let k=0;k<7.5*hz&&riding();k++){
                    tick();check(free(),'Cart collision at '+me.x+','+me.y);
                }
                check(cart.x===b&&money()===initial,'Cart stop and fare at '+b);
                dismounted(cart.x,cart.y,'Cart');
            }

            // Compare the actual free movement speeds with each journey.
            function speed(run){
                at(1280,1460);Game.keys={down:true,run};
                const y=me.y;
                const ticks=Math.round(.4*hz);
                for(let k=0;k<ticks;k++)tick();
                Game.keys={};
                return (me.y-y)/(ticks*dt);
            }
            const walk=speed(false),sprint=speed(true);
            check(walk>0&&sprint>walk,'Walking and sprinting must both be available');
            Story.s.money=0;
            platform(1);choose('I’ll walk');
            check(!riding()&&!Game.fade&&!sflag('rides_shuttle'),'Cancel a ride');
            const closed={};
            World.addSolid(camp,1294,1334,3,28,closed);
            approach('shuttle_1');
            check(!Dlg.active&&!Game.fade&&!riding(),'Cannot board through a blocked approach');
            World.setSolid(camp,closed,false);

            // Exercise all 30 directed pairs through the six platform signs.
            // Count boarding fades in the timings, excluding only menu reading.
            const trips=[];
            for(let i=0;i<names.length;i++)for(let j=0;j<names.length;j++){
                if(i===j)continue;
                const label=names[i]+' → '+names[j], [sx,sy]=stops[i], [tx,ty]=stops[j];
                platform(i);
                const remote=Math.hypot(bus.x-sx,bus.y-sy)>64;
                const offer=choose(names[j]),eta=Number(offer.match(/(\d+)s$/)?.[1]);
                check(eta>0&&!!Game.fade===remote,label+' missing time or incorrect boarding fade');
                let elapsed=0,met=false,x=sx,y=sy,dist=0;
                while((Game.fade||riding())&&elapsed<18){
                    tick();elapsed+=dt;
                    if(!met&&!riding())continue;
                    if(!met){
                        check(me.x===sx&&me.y===sy||!remote,label+' boarded at wrong stop');
                        met=true;
                    }
                    const dx=bus.x-x,dy=bus.y-y,step=Math.hypot(dx,dy);
                    check(!(dx&&dy)&&step<=380*dt+.001,label+' impossible movement '+dx+','+dy);
                    dist+=step;x=bus.x;y=bus.y;
                    check(free(),label+' collision at '+me.x+','+me.y);
                    if(riding())check(me.x===x&&me.y===y,label+' rider not on shuttle');
                    if(i===0&&j===2&&elapsed>=1.2&&elapsed<1.2+dt)Game.draw();
                }
                check(met&&!Game.fade&&x===tx&&y===ty,label+' stalled at '+x+','+y+' after '+elapsed.toFixed(2)+'s');
                dismounted(tx,ty,label);
                check(!money()&&sflag('rides_shuttle')===trips.length+1,label+' fare or ride count');
                const direct=Math.hypot(tx-sx,ty-sy);
                check(elapsed<dist/walk&&elapsed<dist/sprint,label+' failed to beat foot travel along the same road');
                check(dist>=direct&&elapsed<direct/walk&&elapsed<direct/sprint,
                    label+' '+elapsed.toFixed(2)+'s vs direct sprint '+(direct/sprint).toFixed(2)+'s');
                check(Math.abs(elapsed-eta)<1.51,label+' ETA '+eta+'s vs '+elapsed.toFixed(2)+'s');
                trips.push({label,elapsed,remote,direct,dist,show:i===0&&(j===2||j===3)});
            }
            check(trips.length===30&&trips.some(t=>t.remote)&&trips.some(t=>!t.remote),'Directed pair and fade coverage');

            // Insert a temporary solid across the main road. The bus should
            // wait rather than jumping the obstruction. Remove it and hop off.
            platform(1);choose(names[5]);
            const block={};
            World.addSolid(camp,1260,1460,40,4,block);
            for(let k=0;k<2.4*hz;k++)tick();
            check(riding()&&me.y>1410&&me.y<1461&&free(),'Shuttle failed to stop at barrier');
            const held=me.y;
            World.setSolid(camp,block,false);
            for(let k=0;k<.7*hz;k++)tick();
            check(riding()&&me.y>held+40,'Shuttle failed to resume');
            tick({ok:true});dismounted(bus.x,bus.y,'Early shuttle exit');
            check(me.y<stops[5][1]-50&&money()===0,'Early exit location and fare');

            // Hail that same bus in motion, with cash in hand. Ride back to
            // the gate without a dispatch fade or debit against the balance.
            Story.s.money=initial;
            check(Game.findTarget()===bus.e,'Driver reachable after hopping off');
            tick({ok:true});choose(names[1]);
            check(riding()&&!Game.fade,'Hail a moving shuttle');
            for(let k=0;k<5*hz&&riding();k++)tick();
            dismounted(...stops[1],'Hailed bus');
            check(money()===initial&&sflag('rides_shuttle')===32,'Free hail with cash in hand');

            // The normal stable dialogue must still charge only the first hire.
            approach('c1a_horses');choose('Hire the grey');
            check(mounted()&&money()===initial-100,'Hire the grey for 100 EGP');
            const y=me.y;
            Game.keys={down:true,run:true};
            const gallop=Math.round(.2*hz);
            for(let k=0;k<gallop;k++)tick();
            Game.keys={};
            check(mounted()&&me.y-y>sprint*gallop*dt&&free(),'Gallop faster than sprinting');
            tick({ok:true});
            const grey=ent('grey_mare');
            check(!grey.gone&&sflag('mare_post'),'Park the mare');
            dismounted(grey.x+grey.w/2,grey.y+grey.d,'Horse');
            approach('grey_mare');
            check(mounted()&&money()===initial-100,'Remount without another charge');
            tick({ok:true});check(!mounted()&&free(),'Leave the mare safely');

            const total=trips.reduce((s,t)=>s+t.elapsed,0);
            const direct=trips.reduce((s,t)=>s+t.direct,0);
            const road=trips.reduce((s,t)=>s+t.dist,0);
            const seconds=(shuttle,dist)=>({shuttle:+shuttle.toFixed(2),walk:+(dist/walk).toFixed(2),sprint:+(dist/sprint).toFixed(2)});
            return {hz,pairs:trips.length,fades:trips.filter(t=>t.remote).length,
                roadSeconds:seconds(total,road),straightLineSeconds:seconds(total,direct),
                examples:trips.filter(t=>t.show).map(t=>({trip:t.label,roadPixels:Math.round(t.dist),...seconds(t.elapsed,t.dist)})),
                cart:'round trip',horse:'hire, gallop, park and remount',barrier:'stop, resume, early exit and hail'};
        },Number(process.env.SHUTTLE_HZ)||20);
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Shuttle checks passed',passed);
    } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
