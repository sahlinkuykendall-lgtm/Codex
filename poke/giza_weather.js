// Giza • the sound of the night shift and the wind moving off the quarry.
// Weather advances only while walking is available. All time is in seconds.
const GizaWeather = (() => {
    const {floor,round,sin,cos,PI,min,max,hypot,exp}=Math;
    const tau=2*PI, rand=rng('wind across the plateau');
    const unit=x=>min(1,max(0,x));
    const ramp=x=>{x=unit(x);return x*x*(3-2*x);};
    const active=()=>Game.state==='play' && Game.story && area().giza && !sflag('ch1_complete');
    let camp, clue, routes=[], elapsed=0, gait=0, foot=1, px, py;
    let ambient=0, locality=0, breeze=0, lastMachine=false;

    // Each voice is a short, one-shot mono sample, built once on demand.
    // A single playback node per event keeps long walks inexpensive. No audio
    // contexts are created here. The game's normal input gesture wakes Sfx.
    const clips=new Map(), voices=new Set();
    const SR=22050;
    function synth(ac,name) {
        if(clips.has(name))return clips.get(name);
        const R=rng('giza sound '+name);
        const length={wind:2.7,cloth:.8,motor:1.85,fire:1.4,dog:1.24,crickets:1.23,
            bird:.98,water:1.35,owl:1.6,drip:.8,rail:.32,gravel:.22,wood:.21,stone:.19,sand:.23,
            path:.17,hoof:.23,engine:2};
        const buffer=ac.createBuffer(1,round(SR*length[name]),SR);
        const out=buffer.getChannelData(0);
        // Each layer has its own pitch ramp, attack and natural decay.
        function layer(at,dur,lo,hi,amp,attack,fall,shape='sine',flutter=0) {
            const first=round(SR*at), n=min(out.length-first,round(SR*dur));
            let ph=0,fast=0,slow=0;
            for(let i=0;i<n;i++){
                const u=i/n,t=i/SR,f=lo+(hi-lo)*u;
                const env=min(1,t/attack)*min(1,(1-u)*9)*exp(-fall*u);
                let wave;
                if(shape==='noise'){
                    // A broad band of grain with a gently moving centre.
                    const b=min(.95,tau*f/SR),v=R()*2-1;
                    fast+=b*(v-fast);slow+=b*.22*(fast-slow);
                    wave=(fast-slow)*2;
                }else{
                    ph+=tau*f/SR;
                    wave=sin(ph);
                    if(shape==='throat')wave=.57*wave+.25*sin(2*ph+.8)+.18*sin(3*ph+.5);
                }
                out[first+i]+=wave*amp*env*(flutter?.72+.28*cos(t*flutter*tau):1);
            }
        }
        function tone(at,dur,f,to,amp,attack=.004,fall=4){layer(at,dur,f,to,amp,attack,fall);}
        function rustle(at,dur,f,to,amp,attack=.006,fall=3,flutter=0){layer(at,dur,f,to,amp,attack,fall,'noise',flutter);}
        if(name==='wind'){
            rustle(0,2.68,295,745,.72,.66,1.17,1.17);
            rustle(.26,1.85,1200,430,.24,.4,1.2,2.54);
            rustle(.97,1.44,315,125,.29,.36,1.24,3.8);
        }else if(name==='cloth'){
            for(let i=0;i<5;i++)rustle(i*.123,.18,620+R()*360,125,.4+R()*.4,.021,4);
        }else if(name==='motor'){
            layer(0,1.83,58,62,.5,.24,1,'throat',11);
            layer(.04,1.71,118,124,.25,.23,1,'throat',19);
            rustle(.03,1.77,365,305,.43,.15,1,28);
            for(let i=0;i<12;i++)tone(.22+i*.098,.05,375,149,.12);
        }else if(name==='hoof'){
            for(const at of [0,.073]){
                tone(at,.1,168,73,.43);
                tone(at+.008,.14,431,323,.24,.002,5);
                rustle(at,.092,1190,314,.52,.001,6);
            }
            rustle(.091,.112,961,548,.47,.009,4);
        }else if(name==='engine'){
            // Two seamless seconds. The crank and harmonics complete whole
            // cycles. Air noise is low-passed and spliced across the seam.
            let air=0;
            for(let i=0;i<out.length;i++){
                const t=i/SR,phase=tau*69*t+.21*sin(tau*1.5*t)+.11*sin(tau*3*t);
                const rpm=.83+.13*cos(tau*17*t)+.04*cos(tau*37.5*t);
                air+=.22*(R()*2-1-air);
                out[i]=rpm*(.44*sin(phase)+.18*sin(2*phase+.24)+.097*sin(3*phase)
                    +.064*sin(5*phase)+.51*air*min(1,t*17,(2-t)*17));
            }
        }else if(name==='fire'){
            rustle(0,1.4,420,271,.44,.17,1.2,7);
            for(let i=0;i<17;i++)rustle(.14+R()*1.1,.04,3250,740,R()*.62,.001,6);
        }else if(name==='dog'){
            for(const at of [0,.42]){
                layer(at,.075,171,385,.58,.02,.35,'throat');
                layer(at+.064,.22,368,126,.64,.007,2.8,'throat');
                rustle(at,.32,1160,364,.47,.038,3);
                tone(at+.32,.4,329,148,.09,.08,4);
            }
        }else if(name==='crickets'){
            for(const at of [0,.27,.73])for(let i=0;i<4;i++)tone(at+i*.043,.033,3620,3880,.31,.01,1.2);
        }else if(name==='owl'){
            tone(0,.49,428,354,.5,.089,1.4);tone(.55,.89,346,279,.38,.13,1.4);
            tone(.56,.8,692,558,.11,.08,1.45);
        }else if(name==='bird'){
            for(const at of [0,.29,.5]){
                tone(at,.11,1250,2230,.38,.019,1);
                tone(at+.1,.13,2185,1540,.24,.012,2);
            }
        }else if(name==='water'||name==='drip'){
            const single=name==='drip';
            if(!single)rustle(0,1.3,1250,855,.36,.28,1.4,3);
            for(let i=0;i<(single?1:6);i++){
                const f=620+R()*510,at=single?0:R()*.9;
                tone(at,.078,f,f*1.83,.32);tone(at+.08,.35,f*1.8,f*1.77,.086,.021,4);
                if(single)tone(.32,.39,f,f*1.6,.061,.039);
            }
        }else{
            // Heel, weight transfer and toe release. The loose surfaces have
            // two bands of scatter. Hard soles leave a short pitched impact.
            const loose=['sand','path','gravel'].includes(name);
            tone(0,.105,loose?128:183,62,loose?.29:.51);
            rustle(0,.093,480,198,.48);
            if(loose){
                const f=name==='sand'?1330:name==='gravel'?2700:880;
                rustle(.008,.14,f,581,name==='gravel'?.44:.63,.014);
                rustle(.059,.11,f*1.1,930,.32,.015);
                if(name==='gravel')for(let i=0;i<7;i++)rustle(.023+R()*.104,.025,3330,825,.42,.001,5);
            }else{
                rustle(0,.067,2220,536,.43,.001,6);
                tone(.026,.116,name==='wood'?252:385,161,.21);
                if(name==='rail'){tone(.01,.3,874,861,.29);tone(.011,.19,1432,1423,.18);}
                if(name==='stone')tone(.058,.122,489,342,.16);
            }
        }
        clips.set(name,buffer);
        return buffer;
    }
    const motors=new Map();
    function releaseMotor(r,v){
        motors.delete(r);
        GizaSoundscape.fade(v.source,v.gain,Game.fade ? .19 : .09);
    }
    function hush(machineOnly=false) {
        if(!machineOnly)for(const [r,v] of motors)releaseMotor(r,v);
        for(const v of voices) if(!machineOnly || v.name==='motor'){
            voices.delete(v);
            GizaSoundscape.fade(v.source,v.gain,Game.fade ? .17 : .044);
        }
    }
    // The sound stays attached to the vehicle at each turn and dies away
    // at the stop. A listener inside hears a quieter engine from the cab.
    function engines(ac,p){
        for(const r of routes){
            let v=motors.get(r);
            const dx=r.x-p.x,dy=r.y-p.y,d=hypot(dx,dy),moving=r.speed>1&&r.wait<=0;
            if(!moving||d>=326||r.e.gone){if(v)releaseMotor(r,v);continue;}
            const cart=r.id==='cart',passenger=d<3&&GizaTransit.riding();
            const speed=unit(r.speed/(cart?332:380));
            const approaching=-((r.vertical?dy*r.vertical:dx*r.sign)/max(1,d));
            const rev=.76+speed*.73+.036*approaching+.024*sin(elapsed*2.3);
            const pitch=rev*(cart?.91:1.08);
            const near=ramp(1-d/325);
            const amp=Game.set.volume*near*(passenger?.022:.038)*(.7+.3*speed)*(1-.44*storm());
            if(!v){
                const source=ac.createBufferSource(),gain=ac.createGain(),pan=ac.createStereoPanner?.();
                source.loop=true;source.buffer=synth(ac,'engine');
                source.playbackRate.value=pitch;gain.gain.value=0;source.connect(gain);
                if(pan){gain.connect(pan);pan.connect(ac.destination);}else gain.connect(ac.destination);
                source.onended=()=>{source.disconnect();gain.disconnect();pan?.disconnect();};
                v={source,gain,pan,next:0};motors.set(r,v);source.start();
            }
            const t=ac.currentTime;
            if(t<v.next)continue;
            v.next=t+.031;
            v.source.playbackRate.setTargetAtTime(pitch,t,.085);
            v.gain.gain.setTargetAtTime(amp,t,.058);
            if(v.pan)v.pan.pan.setTargetAtTime(.93*dx/hypot(dx,88),t,.042);
        }
    }
    function ready(){
        const ac=Sfx.ac;
        return Sfx.on && ac && ac.state==='running' && Game.set.volume>0 && !document.hidden && ac;
    }
    // Animation frames can be suspended before the first hidden update.
    window.addEventListener('visibilitychange',()=>{if(document.hidden)hush();});
    function play(name,level,pan=0,rate=1) {
        const ac=ready();
        if(!ac || voices.size>=10 || level<.0005)return;
        const source=ac.createBufferSource(),gain=ac.createGain();
        const stereo=ac.createStereoPanner?ac.createStereoPanner():null;
        source.buffer=synth(ac,name);
        source.playbackRate.value=rate;
        gain.gain.value=level*Game.set.volume;
        source.connect(gain);
        if(stereo){stereo.pan.value=max(-.95,min(.95,pan));gain.connect(stereo);stereo.connect(ac.destination);}
        else gain.connect(ac.destination);
        const voice={name,source,gain,pan:stereo,level};
        voices.add(voice);
        source.onended=()=>{voices.delete(voice);source.disconnect();gain.disconnect();if(stereo)stereo.disconnect();};
        source.start();
    }
    function surface(m,p){
        if(!m.outdoor)return m.dark?'stone':/TENT|DORM|MESS/.test(m.key)?'sand':'wood';
        const type=m.camp.get(floor(p.x/TILE),floor((p.y-2)/TILE));
        switch(type){
            case T.RAIL:return 'rail';
            case T.STONE:case T.PAVE:return 'stone';
            case T.GRAVEL:case T.ROCK:return 'gravel';
            case T.PATH:case T.ROAD:case T.YARD:return 'path';
            default:return 'sand';
        }
    }
    function footsteps(dt,p) {
        const dist=hypot(p.x-px,p.y-py);
        px=p.x;py=p.y;
        if(dist<.01||dist>20||GizaTransit.riding?.()){gait=0;return;}
        // One foot plants every two animation poses. Keep the first contact
        // under the heel, even when tapping to line up with an object.
        gait+=dist;
        if(gait>=9){
            const speed=dist/max(.005,dt),mounted=GizaTransit.mounted();
            foot=-foot;gait-=mounted?43:26;
            if(mounted)play('hoof',.061,foot*.14,(speed>180?1.09:.92)+rand()*.08);
            else if(!GizaSoundscape.foot(Game.map,p,speed,foot))play(surface(Game.map,p),Game.keys.sneak?.007:speed>120?.068:.044,foot*.105,.91+rand()*.16+foot*.025);
        }
    }
    function sound(dt,playing){
        if(!playing||!active()||!ready()){
            if(voices.size||motors.size)hush();
            return;
        }
        const m=Game.map,off=!!sflag('night_blackout'),p=Game.player;
        if(off && !lastMachine)hush(true);
        lastMachine=off;
        for(const v of voices)if(v.volume!==Game.set.volume){
            v.volume=Game.set.volume;
            v.gain.gain.setTargetAtTime(v.level*v.volume,v.source.context.currentTime,.023);
        }
        const inDark=storyHour(),late=inDark<4, dawn=inDark>=4&&inDark<10;
        if((ambient-=dt)<=0){
            ambient=5+rand()*8;
            const side=rand()*1.6-.8;
            if(m.dark)play('drip',.039,side,.85+rand()*.3);
            else if(!m.outdoor)play('cloth',.012,side,.94+rand()*.17);
            else if(storm()<.45){
                const k=rand(),spot=p.y<580||p.x<550;
                const name=dawn?'bird':spot&&k<.58?'crickets':k<.24?'dog':late&&k<.68?'owl':k<.62?'cloth':'crickets';
                play(name,name==='crickets'?.013:name==='dog'?.015:.018,side,.88+.2*rand());
            }
        }
        if(!m.outdoor){
            if(!m.dark&&(breeze-=dt)<=0){
                const wind=outside();
                if(wind>.08)play('wind',.022*wind,source*-.24,.61+.13*rand());
                breeze=wind>.08?2.2+.38*rand():.3;
            }
            return;
        }
        engines(Sfx.ac,p);
        if((locality-=dt)<=0){
            let pick,amp=0,side=0;
            const consider=(name,x,y,range,volume)=>{
                const dx=x*TILE-p.x,dy=y*TILE-p.y;
                const v=(1-hypot(dx,dy)/(TILE*range))*volume;
                if(v>amp){pick=name;amp=v;side=dx/(TILE*4);}
            };
            if(!off)consider('motor',65+GizaRoad.tiles,27.5,9,.05);
            consider('fire',16.5,30.5,8,.045);
            consider('water',8.5,16.5,8,.028);
            consider('cloth',25,22,7,.026);
            consider('cloth',34,26,5,.032);
            if(Bosta.awake)consider('dog',Bosta.x/TILE,Bosta.y/TILE,5,.014);
            if(pick)play(pick,amp*(1-storm()*.55),side,.88+.19*rand());
            locality=pick?(pick==='motor'?2.7:4.1)+rand()*3:.82;
        }
        if((breeze-=dt)<=0){
            const wind=storm();
            if(wind>.06)play('wind',.027+.066*wind,source*(rand()*.48-.5),.79+rand()*.26);
            breeze=wind>.06?1.57+rand()*.52:.25;
        }
    }

    // A discarded carbon copy caught on the wire of a survey peg. The first
    // gust lifts the sand. The player can return long after the wind drops.
    const receipt="Vasse fuel receipt";
    ITEM_INFO[receipt]={key:1,desc:'Fuel docket 162. Vasse Foundation. East gate at midnight. The driver was told to cut the lights.'};
    function record(method){
        if(sflag('night_wind_evidence'))return;
        sflag('night_wind_evidence',method);
        if(method==='photo'){
            const photos=Story.s.photos||(Story.s.photos=[]);
            photos.unshift({what:receipt,t:clockStr(),where:'GIZA GATE'});
            if(photos.length>30)photos.pop();
            skillXP('photography',10);
        }else{
            pocket(receipt);skillXP('investigation',10);
        }
        clue.gone=true;
        storyNote('The midnight pickup',ITEM_INFO[receipt].desc+' '+(method==='photo'?
            'I photographed both sides at the road sign.':'I have the original, with the staple still in it.'));
    }
    scene('wind_receipt',{
        speaker:'System',
        text:()=>{
            sflag('night_wind_found',true);
            return 'A pink carbon copy, stapled to the back of an old survey peg. The staple has rusted a hole through the date.\n\nFuel docket 162. Vasse Foundation. Under the total, in blue ink, “East gate. 00:00. Lights off from the bend.”';
        },
        choices:[
            {text:'Photograph both sides.',onSelect:()=>record('photo')},
            {text:'Ease it off the peg and keep it.',onSelect:()=>record('take')},
            {text:'Leave it here.'}
        ]
    });
    function peg(){
        const [c,g]=mk(26,23),a=pa(g);
        a.ell(14,19,11,2,'#53384d88').r(9,3,5,17,'#281d30').r(10,4,3,15,'#be7046').vl(10,4,14,'#febe61');
        a.r(8,3,7,3,'#922645').hl(8,3,7,'#ff9658');
        a.poly([[10,7],[20,6],[23,15],[12,17]],'#34192f').poly([[11,7],[19,7],[22,14],[12,16]],'#ffaaa0');
        a.hl(11,7,9,'#fff2cf').hl(14,10,5,'#a24258').hl(14,12,4,'#aa5353').px(11,8,'#593237');
        return {c,ox:-12,oy:-20,noShadow:true};
    }
    function prepare(m){
        hush();
        camp=m;elapsed=0;wave=null;
        // Leave room for the latest front (52s), its slowest sweep
        // (79 px/s), the longest tail (32s) and the last airborne grains.
        // Keep its actual speed and the first storm at the gate unchanged.
        period=max(132,Math.ceil(52+(m.pw+350)/79+32));
        // Bake these once with the rest of the map so the first gust
        // never interrupts movement to generate three noise textures.
        if(!Game.set.motion)for(let i=0;i<3;i++)plume(i);
        const windbreaks=['ow_shelter','d_gearstor','d_truck1','d_truck2','d_tarp',
            'road_shade_north','road_shade_south','road_scale','road_scale_south'];
        walls=m.doors.map(d=>d.b).filter(Boolean)
            .concat(m.ents.filter(e=>windbreaks.includes(e.id)));
        routes=m.ents.filter(e=>e.route).map(e=>e.route);
        clue=World.addEnt(m,{x:round(40.75*TILE),y:round(41.8*TILE),w:0,d:0,
            id:'wind_receipt',script:'wind_receipt',label:'Pink fuel docket',spr:peg(),gone:true});
    }
    function enter(m){
        hush();
        px=Game.player.x;py=Game.player.y;gait=0;
        ambient=2+rand()*3;locality=.37;breeze=0;
        elapsed=+sflag('night_wind_time')||0;
        seed=sflag('night_weather_seed')??sflag('night_weather_seed',floor(Math.random()*65536));
        forecast();
        if(m===camp&&clue){
            clue.gone=!sflag('night_wind_exposed')||!!sflag('night_wind_evidence')||!!sflag('ch1_complete');
        }
    }

    // A front crosses the entire plateau, rather than following the camera.
    // The saved seed fixes its direction, strength and timing on reload. Time
    // also moves indoors, so waiting under canvas is a real way to sit it out.
    let seed, wave, period, source=1, duration=24, peak=1, front=0, velocity=92, walls=[];
    function forecast(){
        const cycle=floor(elapsed/period);
        if(wave!==cycle){
            wave=cycle;
            const draw=i=>hash2(seed+31*i,cycle+23);
            source=cycle && draw(0)<.5 ? -1 : 1;
            velocity=cycle ? 79+draw(1)*44 : 92;
            duration=cycle ? 18+draw(2)*14 : 26;
            peak=cycle ? .72+draw(3)*.28 : 1;
        }
        const start=cycle ? 28+hash2(seed,cycle)*24 : 45;
        front=(elapsed-period*cycle-start)*velocity;
    }
    function direction(){return source;}
    function face(y){
        return front+43*sin(y/157+wave)+19*sin(y/51-wave*.64);
    }
    function phase(x,y){
        return (face(y)-(source>0?x:camp.pw-x))/velocity;
    }
    function field(x,y){
        const q=phase(x,y);
        if(q<=0||q>=duration)return 0;
        const gust=.89+.075*sin(q*1.26+.012*y)+.035*cos(q*.67+y*.028);
        return peak*ramp(q/3.6)*ramp((duration-q)/6.8)*gust;
    }
    // The still pocket at a building's downwind wall extends about two
    // strides. The doorway awning works even if the wind comes around.
    function lee(x,y){
        let cover=.76*ramp(1-hypot(x-266,y-505)/286);
        for(const b of walls){
            const dx=x-b.x,dy=y-b.y,back=source>0?dx-b.w:-dx;
            if(dy < -38 || dy>b.d+56 || dx < -112 || dx>b.w+112)continue;
            const awning=.87*ramp((min(dx+26,b.w+26-dx))/30)*ramp(1-Math.abs(dy-b.d)/54);
            const shade=.9*ramp(1-max(0,back)/110)*ramp(1-max(0,-dy,dy-b.d)/38)*ramp((back+18)/18);
            cover=max(cover,awning,shade);
        }
        return cover;
    }
    function outside(){
        if(!camp||!active())return 0;
        const [x,y]=Game.outdoorPos();
        return field(x,y);
    }
    function shelter(){
        if(!camp||!active())return 0;
        return Game.map!==camp?1:lee(Game.player.x,Game.player.y);
    }
    function at(x,y){
        if(!camp||Game.map!==camp||!active())return 0;
        const force=field(x,y);
        return force>0?force*(1-lee(x,y)):0;
    }
    function storm(){return at(Game.player.x,Game.player.y);}
    // No forced movement. Crosswind costs a little speed, facing the wind
    // costs more. Walking the road, riding or hugging the walls is easier.
    function travel(speed,mounted,quiet){
        const dust=storm();
        if(!dust)return speed;
        const k=Game.keys;
        const dx=(k.right?1:0)-(k.left?1:0),dy=(k.down?1:0)-(k.up?1:0);
        const head=-source*dx/max(1,hypot(dx,dy));
        const road=surface(camp,Game.player)==='path';
        const drag=(.17+.105*head)*(mounted?.50:quiet?.58:1)*(road?.68:1);
        return speed*(1-dust*drag);
    }
    function step(dt){
        if(!active())return;
        const p=Game.player;
        if(ready())footsteps(dt,p);
        else{px=p.x;py=p.y;gait=0;}
        elapsed+=min(.25,dt);
        sflag('night_wind_time',elapsed);
        forecast();
        // A little eddy at the sign uncovers the docket early, even if
        // the player takes shelter through every major gust.
        if(!sflag('night_wind_exposed')&&elapsed>=16){
            sflag('night_wind_exposed',true);
            clue.gone=!!sflag('night_wind_evidence');
        }
        if(Game.map!==camp)return;
        const q=phase(p.x,p.y);
        if(q>-7&&q<.6&&!sflag('hint_wind_warning')&&
            !Game.arrivalRais&&!Search.near(48)&&!GizaTransit.riding()&&!GizaTransit.mounted()){
            GizaNight.tip('wind_warning','Sand blowing in from the '+(source>0?'west':'east')+'. Walls break the wind. Guards see less in the dust.',5);
        }
        if(!clue.gone&&!sflag('night_wind_found')&&!sflag('night_wind_glimpse')&&
            hypot(p.x-clue.x,p.y-clue.y)<min(126,Game.VH*.43)){
            sflag('night_wind_glimpse',true);
            Toast.show('Pink paper flutters by the Giza sign.');
        }
    }
    function hud(g){
        if(!active()||Game.VH<192||Game.VW<299||Game.map.depths||Game.map.dark||
            (Banner.text&&Banner.t<3.4)||Game.set.notices===0||Search.near(48))return;
        const [x,y]=Game.outdoorPos(),q=phase(x,y);
        if(q<=-7||q>duration+1)return;
        const roof=Game.map!==camp||shelter()>.58;
        const easing=q>duration-5;
        const label=easing?'Clearing':q<0?'Wind rising':roof?'Sheltered':'Sandstorm';
        const colour=roof||easing?'#6ee8d3':q>0?'#ffac6b':'#f9d994';
        const a=pa(g),power=round(outside()*4),w=Txt.width(label)+51;
        a.r(8,36,w-2,18,'#111f36').r(7,38,w,14,'#111f36')
         .hl(9,36,w-4,'#60727a').hl(9,53,w-4,'#526376');
        // The striped windsock points in the same direction as the sand.
        const u=source>0?12:26,v=41+(Game.set.motion?0:round(sin(elapsed*5)));
        a.vl(u,40,11,'#f3d591').hl(u-2,50,5,'#b47a56');
        for(let i=0;i<12;i++){
            const j=round((v-40)*i/12+(1-power/4)*i*i/27);
            a.vl(u+(i+1)*source,40+j+(i>>3),6-(i>>2),floor(i/3)%2?'#ff815e':'#ffedbd');
        }
        Txt.draw(g,label,32,39,{col:colour});
        for(let i=0;i<4;i++)a.r(w-13+i*4,48-i*2,3,3+2*i,i<power?colour:'#465373');
    }
    // Pixel-cloud silhouettes, with a sharp pale ridge on the advancing
    // side and deep rust in the folds. These are generated once and shared.
    const clouds=[];
    function plume(k){
        if(clouds[k])return clouds[k];
        const w=228,h=96,[c,g]=mk(w,h),im=g.createImageData(w,h);
        const colors=[[87,43,64],[127,65,66],[176,92,66],[202,119,69],
            [225,148,86],[247,180,115],[255,218,146],[255,242,187]];
        for(let x=0;x<w;x++){
            const u=x/w, wave=sin(10*u+2*k);
            const centre=49+6*wave+3*cos(23*u+k*2)-6*u;
            const vertical=8+32*sin(u*PI)**.52;
            for(let y=0;y<h;y++){
                const j=y+k*157,dy=(y-centre)/vertical;
                const l=vnoise(x,j,22,19),s=vnoise(x,j,8,27),f=vnoise(x,j,3,41);
                const ridge=1-(u-.45)**2*3.04-dy*dy*.93+(l-.5)*.74+(s-.5)*.25+(f-.5)*.12;
                if(ridge<=0)continue;
                const opacity=ramp(u*3.1)*ramp(7*(1-u))*ramp(ridge*5);
                const light=.42+.3*u-.16*dy+(l-.5)*.68+(s-.5)*.27+(f-.5)*.1;
                const tone=unit(light*.9+max(0,.4-ridge)*1.74-.08);
                const col=colors[min(7,floor(tone*8))],i=(y*w+x)*4;
                im.data[i]=col[0];im.data[i+1]=col[1];im.data[i+2]=col[2];
                im.data[i+3]=round(opacity*(170+66*light));
            }
        }
        g.putImageData(im,0,0);
        return clouds[k]=c;
    }

    let layer;
    function squall(g,cx,cy,t,force,reduced){
        const W=Game.VW,H=Game.VH,p=Game.player;
        const base=source>0?cx:camp.pw-cx-W;
        if(front+310<base||front-duration*velocity-350>base+W)return;
        if(!layer||layer[0].width!==W||layer[0].height!==H)layer=mk(W,H);
        const [c,b]=layer,a=pa(b),day=Game.light().dark<.52;
        b.clearRect(0,0,W,H);b.save();
        if(source<0){b.translate(W,0);b.scale(-1,1);}
        b.globalAlpha=force*(reduced?.26:.49);
        a.r(0,0,W,H,day?'#a85339':'#bc744d');
        if(!reduced){
            // A crumpled wall of sand advances in front of the diffuse veil.
            for(let j=floor((cy-115)/56);j*56<=cy+H+115;j++){
                const y=j*56, edge=face(y)-base;
                if(edge < -96||edge>W+440)continue;
                const h=round(147+26*sin(j+t*.7));
                b.globalAlpha=.64*peak;
                b.drawImage(plume(Math.abs(j)%3),round(edge)-302,y-cy-(h>>1),367,h);
                b.globalAlpha=.36*peak;
                b.drawImage(plume(Math.abs(j+1)%3),round(edge)-189,round(y-cy-51+18*sin(j+t)),241,97);
            }
            // Loose sheets of sand roll through behind it in separate layers.
            for(let j=floor((cy-75)/53);j*53<=cy+H+75;j++){
                const offset=floor(t*(50+hash2(j,33)*48)+hash2(j,27)*310);
                for(let i=floor((base-offset-310)/254);i*254+offset<=base+W;i++){
                    const x=i*254+offset,y=round(j*53+12*sin(t*.89+i+j*.4));
                    const q=field(source>0?x+145:camp.pw-x-145,y);
                    if(q<.025 || x+310<base)continue;
                    b.globalAlpha=q*(.26+.34*hash2(i,j));
                    b.drawImage(plume(Math.abs(i+j)%3),x-base,y-cy-48,310,101);
                }
            }
        }
        b.restore();
        // Keep the character, the next few steps and nearby cover readable.
        // The mask tracks world position even at a corner of the plateau.
        const x=round(p.x-cx),y=round(p.y-cy-15),r=min(174,max(86,H*.48));
        b.save();
        const fade=b.createRadialGradient(x,y,14,x,y,r);
        fade.addColorStop(0,'rgba(0,0,0,.94)');
        fade.addColorStop(.46,'rgba(0,0,0,.60)');
        fade.addColorStop(1,'rgba(0,0,0,0)');
        b.globalCompositeOperation='destination-out';
        b.fillStyle=fade;b.fillRect(0,0,W,H);b.restore();
        g.globalAlpha=1-.60*shelter();
        g.drawImage(c,0,0);
    }
    // The smallest flecks catch the light nearest to the viewer.
    function grains(g,a,cx,cy,t){
        const W=Game.VW,H=Game.VH,base=source>0?cx:camp.pw-cx-W;
        if(front+350<base||front-duration*velocity-190>base+W)return;
        g.save();
        if(source<0){g.translate(W,0);g.scale(-1,1);}
        const cover=1-.76*shelter();
        for(let j=floor((cy-36)/28);j*28<=cy+H+30;j++){
            const offset=floor(t*(159+hash2(j,8)*92));
            for(let i=floor((base-offset-128)/117);i*117+offset<=base+W;i++){
                const x=i*117+offset,y=j*28+round(6*sin(t*1.73+i));
                const q=(face(y)-x-51)/velocity;
                if(q< -3||q>=duration)continue;
                const force=cover*peak*ramp((q+3)/4)*ramp((duration-q)/6.8);
                g.globalAlpha=force*(.25+.32*hash2(i,j));
                for(let n=0;n<6;n++){
                    const u=x-base+floor(116*hash2(i+n,31+j)),v=y-cy+floor(28*hash2(j+n,i));
                    const len=n===0?12:1+floor(4*hash2(n,j));
                    a.hl(u,v,len,n%2?'#ffd290':'#fff0b9');
                    if(!n){
                        a.hl(u+len+4,v,2,'#fff6e0').hl(u-8,v+1,10,'#fdc27a');
                        if(hash2(i,j)<.24){
                            a.hl(u+9,v-1,16,'#ffd290').hl(u+22,v-2,19,'#ffdf98');
                            a.hl(u+41,v-3,5,'#fff8d8').px(u+51,v-3,'#ffe8af');
                        }
                    }
                }
            }
        }
        g.restore();
    }
    function draw(g,m,cx,cy){
        if(m!==camp||!clue)return;
        if(!active()){clue.gone=true;return;}
        const a=pa(g),p=Game.player;
        const reduced=Game.set.motion===1,t=elapsed;
        g.save();
        squall(g,cx,cy,t,outside(),reduced);
        if(!reduced)grains(g,a,cx,cy,t);
        const puff=sin(PI*unit((t-14)/4));
        if(!reduced&&puff>.01&&!sflag('night_wind_found')){
            g.globalAlpha=.51*puff;
            g.drawImage(plume(0),floor(clue.x-cx-180+(t-14)*65),round(clue.y-cy-24),117,39);
        }
        if(!clue.gone&&!sflag('night_wind_found')&&hypot(p.x-clue.x,p.y-clue.y)>18){
            const x=round(clue.x-cx+6),y=round(clue.y-cy-20);
            g.globalAlpha=reduced?.77:.53+.46*sin(t*3.4);
            a.vl(x,y-3,7,'#fff9af').hl(x-2,y,5,'#fff9af').px(x,y,'#ffffff');
        }
        g.restore();
    }
    return {prepare,enter,step,draw,sound,storm,at,hud,outside,shelter,direction,travel};
})();
