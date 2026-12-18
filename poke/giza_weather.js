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
        const length={wind:2.7,cloth:.8,motor:1.85,voices:1.65,fire:1.4,dog:1.24,crickets:1.23,
            bird:.98,water:1.35,owl:1.6,drip:.8,rail:.32,gravel:.22,wood:.21,stone:.19,sand:.23,
            path:.17,hoof:.23,engine:1.6};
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
            layer(0,1.6,95,132,.58,.31,.6,'throat',18);
            layer(.08,1.42,186,261,.14,.15,.9,'throat',24);
            rustle(.11,1.43,487,267,.43,.16,.86,14);
        }else if(name==='voices'){
            // Two overlapping inflections, below intelligible speech.
            for(const [at,pitch] of [[0,141],[.71,198]])for(let i=0;i<4;i++){
                const f=pitch+R()*32;
                layer(at+i*.187,.26,f,f*(i===3?.8:1.13),.33,.067,1.2,'throat');
                rustle(at+i*.18,.17,720,515,.12,.06,2.7);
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
    function hush(machineOnly=false) {
        for(const v of voices) if(!machineOnly || v.name==='motor'){
            v.source.stop(); v.source.disconnect(); v.gain.disconnect();
            if(v.pan)v.pan.disconnect();
            voices.delete(v);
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
            else play(surface(Game.map,p),Game.keys.sneak?.007:speed>120?.068:.044,foot*.105,.91+rand()*.16+foot*.025);
        }
    }
    function sound(dt,playing){
        if(!playing||!active()||!ready()){
            if(voices.size)hush();
            return;
        }
        const m=Game.map,off=!!sflag('night_blackout'),p=Game.player;
        if(off && !lastMachine)hush(true);
        lastMachine=off;
        for(const v of voices) v.gain.gain.value=v.level*Game.set.volume;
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
        if(!m.outdoor)return;
        if((locality-=dt)<=0){
            let pick,amp=0,side=0;
            const consider=(name,x,y,range,volume)=>{
                const dx=x*TILE-p.x,dy=y*TILE-p.y;
                const v=(1-hypot(dx,dy)/(TILE*range))*volume;
                if(v>amp){pick=name;amp=v;side=dx/(TILE*4);}
            };
            if(!off)consider('motor',65,27.5,9,.05);
            for(const r of routes)if(!r.wait)consider('engine',r.x/TILE,r.y/TILE,7,.032);
            consider(rand()<.47||late?'fire':'voices',16.5,30.5,8,.045);
            consider('water',8.5,16.5,8,.028);
            consider(late?'cloth':'voices',25,22,7,.026);
            consider('cloth',34,26,5,.032);
            if(Bosta.awake)consider('dog',Bosta.x/TILE,Bosta.y/TILE,5,.014);
            if(pick)play(pick,amp*(1-storm()*.55),side,.88+.19*rand());
            locality=pick?(pick==='motor'?2.7:4.1)+rand()*3:.82;
        }
        if((breeze-=dt)<=0){
            const wind=storm();
            if(wind>.06)play('wind',.027+.066*wind,rand()*.8-.4,.79+rand()*.26);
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
        camp=m;elapsed=0;
        routes=m.ents.filter(e=>e.route).map(e=>e.route);
        clue=World.addEnt(m,{x:round(40.75*TILE),y:round(41.8*TILE),w:0,d:0,
            id:'wind_receipt',script:'wind_receipt',label:'Pink fuel docket',spr:peg(),gone:true});
    }
    function enter(m){
        hush();
        px=Game.player.x;py=Game.player.y;gait=0;
        ambient=2+rand()*3;locality=.37;breeze=0;
        if(m===camp&&clue){
            elapsed=+sflag('night_wind_time')||0;
            clue.gone=!sflag('night_wind_exposed')||!!sflag('night_wind_evidence')||!!sflag('ch1_complete');
        }
    }

    // The squall runs east with a slightly bowed front. Sample it at a
    // world position both for visibility and for the patrol's hearing.
    function strength(x,y){
        const q=(elapsed-8.5-x/246-1.15*sin(y/153)+88)%88;
        if(q>22||q<0)return 0;
        // Walls and palms break the wind on the west bank of the oasis.
        const cover=1-.58*ramp(1-hypot(x-266,y-505)/263);
        return ramp(q/4.6)*ramp((22-q)/6)*cover*(.93+.07*cos(y*.021+q*.97));
    }
    function storm(){
        return camp && Game.map===camp && active() ? strength(Game.player.x,Game.player.y) : 0;
    }
    function step(dt){
        if(!active())return;
        const p=Game.player;
        if(ready())footsteps(dt,p);
        else{px=p.x;py=p.y;gait=0;}
        if(Game.map!==camp)return;
        elapsed+=min(.25,dt);
        sflag('night_wind_time',elapsed);
        if(!sflag('night_wind_exposed')&&strength(clue.x,clue.y)>.61){
            sflag('night_wind_exposed',true);
            clue.gone=!!sflag('night_wind_evidence');
        }
        if(!clue.gone&&!sflag('night_wind_found')&&!sflag('night_wind_glimpse')&&
            hypot(p.x-clue.x,p.y-clue.y)<min(126,Game.VH*.43)){
            sflag('night_wind_glimpse',true);
            Toast.show('Pink paper flutters by the Giza sign.');
        }
    }

    // Hand-built pixel wisps. Reuse the same three alpha masks across all
    // maps and screen sizes. Their irregular contours travel at different
    // speeds. The light tint is applied after the lamp pass, below the HUD.
    const drifts=[];
    function drift(k){
        if(drifts[k])return drifts[k];
        const w=208,h=56,[c,g]=mk(w,h),R=rng('drift'+k);
        const im=g.createImageData(w,h);
        for(let x=0;x<w;x++){
            const u=x/w,fade=sin(u*PI)**1.5;
            const y0=31+5*sin(u*7+k)-4*sin(u*17-k)+2*sin(u*31);
            const spread=fade*(13+4*sin(u*18+k*2)+2*cos(u*22))+1;
            for(let y=0;y<h;y++){
                const e=(y-y0)/spread;
                const fall=max(0,1-e*e),i=(y*w+x)*4;
                im.data[i]=255;im.data[i+1]=193+k*7;im.data[i+2]=126+k*11;
                im.data[i+3]=round(fade*fall*(5+R())*.98)*22;
            }
        }
        g.putImageData(im,0,0);
        return drifts[k]=c;
    }
    function draw(g,m,cx,cy){
        if(m!==camp||!clue)return;
        if(!active()){clue.gone=true;return;}
        const W=Game.VW,H=Game.VH,a=pa(g),p=Game.player;
        const reduced=Game.set.motion===1,t=reduced?1.53:elapsed;
        const paint=storm();
        g.save();
        if(paint>0){
            g.globalAlpha=paint*(reduced?.13:.21);
            a.r(0,0,W,H,'#da9b61');
        }
        // Soft eddies appear just before the body of the front arrives.
        const front=elapsed%88;
        if(front>5 && front<46){
            for(let j=floor((cy-72)/43);j<(cy+H+60)/43;j++){
                const shift=floor(t*(49+hash2(j,33)*55)+hash2(j,27)*310);
                for(let i=floor((cx-shift-280)/268);i<=(cx+W-shift)/268;i++){
                    const x=i*268+shift, y=round(j*43+9*sin(t*.9+i+j*.4));
                    const power=strength(x+104,y);
                    if(power<.04||x+277<cx)continue;
                    g.globalAlpha=power*(reduced?.22:.46);
                    g.drawImage(drift(Math.abs(i+j)%3),x-cx,y-cy-26,278,65);
                }
            }
            if(!reduced)for(let j=floor((cy-30)/29);j<(cy+H+30)/29;j++){
                const shift=floor(t*(144+hash2(j,8)*95));
                for(let i=floor((cx-shift-146)/112);i<=(cx+W-shift)/112;i++){
                    const x=i*112+shift,y=j*29+round(7*sin(t*1.73+i));
                    const power=strength(x+40,y);
                    if(power<.05)continue;
                    g.globalAlpha=power*(.19+.2*hash2(i,j));
                    for(let r=0;r<7;r++){
                        const u=x-cx+floor(100*hash2(i+r,31+j)),v=y-cy+floor(29*hash2(j+r,i));
                        const z=r===0?13:1+floor(5*hash2(r,j));
                        a.hl(u,v,z,r%2?'#ffda9f':'#fff2c2');
                        if(!r)a.hl(u+z+4,v,2,'#fff6e0').hl(u-8,v+1,10,'#ffe09b');
                    }
                }
            }
        }
        if(!clue.gone&&!sflag('night_wind_found')&&hypot(p.x-clue.x,p.y-clue.y)>18){
            const x=round(clue.x-cx+6),y=round(clue.y-cy-20);
            g.globalAlpha=reduced?.77:.53+.46*sin(t*3.4);
            a.vl(x,y-3,7,'#fff9af').hl(x-2,y,5,'#fff9af').px(x,y,'#ffffff');
        }
        g.restore();
    }
    return {prepare,enter,step,draw,sound,storm};
})();
