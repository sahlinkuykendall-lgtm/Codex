// Run with node tools/poke_checks/poke_shuttle.js from the repository root.
// Only the approach positions are fixtures. All trips use the production
// target selection, dialogue, fare, fade, movement, and dismount code.
// Set SHUTTLE_HZ=60 to repeat at display cadence instead of 50 ms ticks.
// Set SHUTTLE_TABLE=1 to print road distances and times for every direction.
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
        const passed=await p.evaluate(({hz,table})=>{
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
            const stops=[[448,1116],[1280,1344],[6016,768],[6016,1664],[2688,1664],[4224,1984]];
            const net=GizaTransit.network;
            check(stops.every(([x,y],i)=>net.nodes[i][0]===x&&net.nodes[i][1]===y&&net.stations[i]===names[i]),'Map differs from shuttle service');
            const [[west,lane],[east,returnLane]]=net.cart;
            check(east-west===4320&&lane===1232&&lane===returnLane&&cart.a===west&&cart.b===east,'Supply route geometry');
            const at=(x,y)=>Object.assign(me,{x,y,dir:DIR.up,frame:0,anim:0});
            let frame=0;
            function tick(input={}){
                frame++;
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
            // Observe both services together, from spawn through one unoccupied
            // arrival and departure. Keep the player out of both traffic lanes.
            const layover=20;
            function observeStops(){
                at(1280,1388);
                const service=[cart,bus].map(r=>({r,x:r.x,y:r.y,start:frame,departures:0}));
                for(const {r} of service)check(r.wait===layover,r.label+' initial wait');
                while(service.some(s=>s.departures<2)&&frame<95*hz){
                    tick();
                    for(const s of service){
                        const r=s.r;
                        if(s.departures===2)continue;
                        if(s.start===null){
                            if(!r.layover)continue;
                            check(r.wait===layover&&!GizaMotor.active(),r.label+' unattended stop');
                            s.start=frame;s.x=r.x;s.y=r.y;
                        }
                        const elapsed=(frame-s.start)*dt;
                        if(s.x===r.x&&s.y===r.y){
                            check(elapsed<=layover+2*dt,r.label+' missed automatic departure');
                        }else{
                            check(elapsed>=layover&&!r.layover,r.label+' left early at '+elapsed+'s');
                            s.start=null;s.departures++;
                        }
                    }
                }
                check(service.every(s=>s.departures===2),'Both vehicles must complete a scheduled stop');
            }
            observeStops();
            // Trip timings end at the platform. The optional exchange takes
            // place after dismount, with the vehicle held and the clock paused.
            let stopsSeen=0;
            function dismounted(x,y,label,early=false){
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

            // Time a complete crossing on foot rather than extrapolating a
            // few steps. Start each trial ahead of the first weather front.
            const round=t=>+t.toFixed(2);
            const walk=96,sprint=168;
            function clearWeather(){
                sflag('night_wind_time',0);
                GizaWeather.enter(camp);
            }
            function cross(a,b,run){
                at(a,lane);clearWeather();
                const dir=Math.sign(b-a),start=frame,speed=run?sprint:walk;
                Game.keys={left:dir<0,right:dir>0,run};
                while((b-me.x)*dir>1e-5 && frame-start<50*hz){
                    const x=me.x;tick();
                    // Include the short startup acceleration. After the first
                    // 130 ms, every step must be at full walking/running speed.
                    const step=(me.x-x)*dir,full=speed*dt;
                    const ratio=(frame-start-1)*dt>=.13?1:.6;
                    check(step>=ratio*full-1e-5&&step<=full+1e-5&&me.y===lane&&free(),'Foot route blocked or slowed at '+me.x+','+me.y);
                    check(!GizaWeather.storm(),'Benchmark interrupted by a storm');
                }
                Game.keys={};
                const secs=(frame-start)*dt, expected=(east-west)/speed+.4*(run ? .13 : .09)/3;
                check(Math.abs(secs-expected)<=dt+.001,'Unexpected crossing time '+secs+'s');
                return secs;
            }
            const onFoot={east:cross(west,east,false),west:cross(east,west,false),run:cross(west,east,true)};
            const initial=money(),supply=[];
            function cartTrip(a,b,destination){
                clearWeather();
                const start=frame;
                approach('cart_'+a);
                const remote=Math.abs(cart.x-a)>64;
                choose('Ride to '+destination);
                const booked=frame;
                check(!!Game.fade===remote&&(remote||riding()),'Cart dispatch at '+a);
                if(!remote)check(!cart.wait&&!cart.layover,'Boarding did not end the truck stop');
                let x=a;
                while((Game.fade||riding())&&frame-booked<20*hz){
                    tick();
                    if(Game.fade&&!riding())continue;
                    check(free(),'Cart collision at '+me.x+','+me.y);
                    const dx=(cart.x-x)*Math.sign(b-a);
                    if(!remote&&frame===booked+1)check(dx>0,'Boarded truck failed to depart immediately');
                    check(dx>=0&&dx<=cart.v*dt+.001&&cart.y===lane,'Cart skipped a road segment at '+x);
                    check(cart.distance===east-west&&cart.remaining===Math.abs(b-cart.x),'Truck progress at '+cart.x);
                    if(frame-booked===6*hz)Game.draw();
                    if(riding())check(me.x===cart.x&&me.y===cart.y,'Rider left the cart');
                    x=cart.x;
                }
                const arrival=frame;
                check(x===b&&money()===initial,'Cart stop and fare at '+b);
                dismounted(cart.x,cart.y,'Supply truck');
                check(cart.wait===layover,'Passenger truck stop must begin after the scene');
                const travel=(arrival-booked)*dt, total=(frame-start)*dt;
                check(travel>=12&&travel<18&&total<onFoot.run,'Supply trip time '+travel+'s, total '+total+'s');
                supply.push({destination,remote,drive:round(travel),scene:round((frame-arrival)*dt),total:round(total)});
            }
            cartTrip(west,east,'Trench road');
            cartTrip(east,west,'Main road');
            check(!supply[1].remote,'Return trip must board a waiting truck');
            check(supply.some(t=>t.scene>6)&&supply.some(t=>t.scene<1),'Play and skip truck scene');

            // Call the truck from the opposite end. A cancelled call never
            // moves a working vehicle. An early exit bypasses the cutaway.
            approach('cart_'+east);
            check(Math.abs(cart.x-east)>64,'Truck should be remote');
            choose('I’ll walk');
            check(!Game.fade&&!riding()&&cart.x===west,'Cancel truck dispatch');
            approach('cart_'+east);choose('Ride to Main road');
            check(Game.fade,'Dispatch an absent truck');
            for(let k=0;k<3*hz;k++)tick();
            check(riding()&&cart.x<east-300&&cart.x>west+300,'Truck must cross the valley');
            tick({ok:true});dismounted(cart.x,cart.y,'Early truck exit',true);
            check(sflag('rides_cart')===3&&money()===initial,'Truck ride count and fare');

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
                clearWeather();platform(i);
                const remote=Math.hypot(bus.x-sx,bus.y-sy)>64;
                const offer=choose(names[j]),eta=Number(offer.match(/(\d+)s$/)?.[1]);
                check(eta>0&&!!Game.fade===remote,label+' missing time or incorrect boarding fade');
                if(!remote)check(riding()&&!bus.wait&&!bus.layover,label+' boarding did not end shuttle stop');
                let elapsed=0,met=false,x=sx,y=sy,dist=0;
                while((Game.fade||riding())&&elapsed<24){
                    tick();elapsed+=dt;
                    if(!met&&!riding())continue;
                    if(!met){
                        check(me.x===sx&&me.y===sy||!remote,label+' boarded at wrong stop');
                        met=true;
                    }
                    const dx=bus.x-x,dy=bus.y-y,step=Math.hypot(dx,dy);
                    if(!remote&&elapsed===dt)check(step>0,label+' failed to depart immediately');
                    check(!(dx&&dy)&&step<=380*dt+.001,label+' impossible movement '+dx+','+dy);
                    dist+=step;x=bus.x;y=bus.y;
                    check(Math.abs(bus.distance-bus.remaining-dist)<.001,label+' progress at '+dist);
                    check(free(),label+' collision at '+me.x+','+me.y);
                    if(riding())check(me.x===x&&me.y===y,label+' rider not on shuttle');
                    if(i===0&&j===2&&elapsed>=1.2&&elapsed<1.2+dt)Game.draw();
                }
                check(met&&!Game.fade&&x===tx&&y===ty,label+' stalled at '+x+','+y+' after '+elapsed.toFixed(2)+'s');
                dismounted(tx,ty,label);
                check(bus.wait===layover,label+' passenger wait must begin after the scene');
                check(!money()&&sflag('rides_shuttle')===trips.length+1,label+' fare or ride count');
                const direct=Math.hypot(tx-sx,ty-sy);
                check(Number(offer.match(/(\d+)s walk/)?.[1])===Math.round(bus.distance/walk),label+' wrong walking time');
                check(elapsed<dist/walk&&elapsed<dist/sprint,label+' failed to beat foot travel along the same road');
                check(dist>=direct&&elapsed<direct/walk&&elapsed<direct/sprint,
                    label+' '+elapsed.toFixed(2)+'s vs direct sprint '+(direct/sprint).toFixed(2)+'s');
                check(Math.abs(elapsed-eta)<1.51,label+' ETA '+eta+'s vs '+elapsed.toFixed(2)+'s');
                trips.push({label,elapsed,remote,direct,dist,show:table||(i===0&&j===2)||(i===1&&j>=2)});
            }
            check(trips.length===30&&trips.some(t=>t.remote)&&trips.some(t=>!t.remote),'Directed pair and fade coverage');

            // Insert a temporary solid across the main road. The bus should
            // wait rather than jumping the obstruction. Remove it and hop off.
            platform(1);choose(names[4]);
            const block={};
            World.addSolid(camp,1260,1460,40,4,block);
            for(let k=0;k<2.4*hz;k++)tick();
            check(riding()&&me.y>1410&&me.y<1461&&free(),'Shuttle failed to stop at barrier');
            const held=me.y;
            World.setSolid(camp,block,false);
            for(let k=0;k<.7*hz;k++)tick();
            check(riding()&&me.y>held+40,'Shuttle failed to resume');
            tick({ok:true});dismounted(bus.x,bus.y,'Early shuttle exit',true);
            check(me.y<=stops[4][1]&&me.x<stops[4][0]-50&&money()===0,'Early exit location and fare');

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
            dismounted(grey.x+grey.w/2,grey.y+grey.d,'Horse',true);
            approach('grey_mare');
            check(mounted()&&money()===initial-100,'Remount without another charge');
            tick({ok:true});check(!mounted()&&free(),'Leave the mare safely');

            const total=trips.reduce((s,t)=>s+t.elapsed,0);
            const direct=trips.reduce((s,t)=>s+t.direct,0);
            const road=trips.reduce((s,t)=>s+t.dist,0);
            const seconds=(shuttle,dist)=>({shuttle:+shuttle.toFixed(2),walk:+(dist/walk).toFixed(2),sprint:+(dist/sprint).toFixed(2)});
            return {hz,pairs:trips.length,fades:trips.filter(t=>t.remote).length,layover,
                roadSeconds:seconds(total,road),straightLineSeconds:seconds(total,direct),
                examples:trips.filter(t=>t.show).map(t=>({trip:t.label,roadPixels:Math.round(t.dist),...seconds(t.elapsed,t.dist)})),
                onFoot:{...onFoot,run:round(onFoot.run)},supply,horse:'hire, gallop, park and remount',barrier:'stop, resume, early exit and hail'};
        },{hz:Number(process.env.SHUTTLE_HZ)||20,table:process.env.SHUTTLE_TABLE==='1'});
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Shuttle checks passed',passed);
    } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
