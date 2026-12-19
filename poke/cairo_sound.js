// Cairo hears the same clock and streets that it draws. Short synthesized
// recordings feed the existing effects context. No network audio or timers.
const CairoSound=(()=>{
    const {abs,min,max,sin,cos,exp,sqrt,round,floor,hypot,PI}=Math;
    const rate=11025,turn=PI*2/rate,rand=rng('Two banks, one Cairo');
    const recordings=new Map(),voices=new Set(),beds=new Map(),heard=new WeakMap();
    const limit=x=>max(0,min(1,x));
    const side=(dx,dy)=>.8*dx/(hypot(dx,128)+abs(dy)*.35);
    const roofSpace=new Set(['roof','gate','dock','wedding','gardens','workshop','masons','train','stalls']);
    let listener=null,master=null,muted=false,scan=0,nextDetail=0,quietUntil=0;
    let lastDetail='',lastArt=null,lastTrip=false,district='',detailTime=-10;
    // No words or sampled voices. A shifting bank of noise resonances supplies
    // the murmur of a crowd. Individual actions sit in front of that texture.
    function* build(ac,key){
        const duration={air:3.83,market:3.17,water:3.57,motor:1.8,call:5.4,train:2.5,bell:2.3,
            sketch:.72,stone:1.12,press:1.48,cloth:.92,tea:1.1,watch:.67,wing:.82,drum:1.32,
            oar:1.66,shutter:.34,foot:.22,rug:.18,wood:.26,lock:.41};
        const b=ac.createBuffer(1,round(rate*duration[key]),rate),a=b.getChannelData(0),r=rng('cairo audio '+key);
        // Use phase-continuous sweeps and short releases even for impacts.
        const strokes=[];
        function strike(...params){strokes.push(params);}
        function* render(at,len,hz,to,level,noise=false,attack=.004,decay=4){
            const i=round(rate*at),n=min(round(rate*len),a.length-i);
            const drop=exp(-decay/n),up=1/(rate*attack);
            let ph=0,l=0,q=0,env=1;
            for(let j=0;j<n;j++){
                const u=j/n,w=(hz+(to-hz)*u)*turn;
                let v;
                if(noise){
                    l+=min(.96,w)*(2*r()-1-l);q+=w*.23*(l-q);v=(l-q)*2;
                }else{ph+=w;v=sin(ph);}
                a[i+j]+=v*level*min(1,j*up,(1-u)*8)*env;env*=drop;
                if((j&2047)===2047)yield;
            }
        }
        const hiss=(at,len,hz,level,attack=.008,decay=3)=>strike(at,len,hz,hz*.6,level,true,attack,decay);
        const tap=(at,len,hz,level)=>strike(at,len,hz,hz*.99,level);
        function echo(at,len,hz,to,level){
            strike(at,len,hz,to,level,false,.16,.85);
            strike(at,len,hz*2.003,to*2.003,level*.23,false,.16,1.1);
            hiss(at,len,hz*3,level*.08,.19,1.3);
        }
        if(['air','market','water','motor'].includes(key)){
            let slow=0,mid=0,high=0;
            for(let i=0;i<a.length;i++){
                if((i&2047)===2047)yield;
                const t=i/rate,z=2*r()-1;
                high+=.32*(z-high);mid+=.063*(z-mid);slow+=.018*(z-slow);
                if(key==='air')a[i]=(slow*.95+mid*.2+high*.05)*(.83+.16*sin(3.27*t+.27));
                if(key==='market')a[i]=(mid-slow)*.12+(high-mid)*.045;
                if(key==='water')a[i]=(high*.14+mid*.34)*(.67+.23*sin(5.22*t)+.09*sin(10.6*t));
                if(key==='motor'){
                    const p=turn*62.25*i+.21*sin(2*PI*t);
                    a[i]=.23*sin(p)+.15*sin(2*p)+.072*sin(4*p)+.046*sin(5*p)+(mid*.42+high*.053);
                }
            }
            if(key==='market'){
                // A diffused nonverbal babble, distant enough that no one
                // individual sounds like they're addressing the player.
                for(let j=0;j<45;j++){
                    yield;
                    let v=0,prev=0;
                    const start=floor(r()*a.length),len=floor(rate*(.14+.67*r())),freq=180+740*r();
                    const pole=.966+.021*r(),k=2*pole*Math.cos(turn*freq);
                    for(let i=0;i<len;i++){
                        const out=k*v-pole*pole*prev+(r()-.5)*.015;
                        prev=v;v=out;
                        a[(i+start)%a.length]+=out*sin(i/len*PI);
                    }
                }
            }
            if(key==='water'){
                for(let i=0;i<38;i++){
                    const f=300+r()*365;strike(.04+3.31*r(),.055+.09*r(),f,f*1.29,.04+.087*r());
                }
            }
            // Stitch the ends, then calibrate texture loudness independently
            // from the sharp peaks of the shorter effects.
            for(const stroke of strokes)yield*render(...stroke);
            const seam=round(.078*rate),n=a.length-seam;
            for(let i=0;i<seam;i++)a[i]=a[n+i]*(1-i/seam)+a[i]*i/seam;
            let energy=0;
            for(let i=0;i<n;i++){energy+=a[i]*a[i];if((i&4095)===4095)yield;}
            const scale=.158/sqrt(energy/n);
            for(let i=0;i<n;i++){a[i]=min(1,max(-1,a[i]*scale));if((i&4095)===4095)yield;}
        }else{
            switch(key){
            case 'call':
                // The roof at six. A distant, wordless instrumental response,
                // pitched in D to leave room for Joe's pause in the score.
                echo(0,1.28,290,294,.72);echo(1.14,1.05,329,330,.53);
                echo(2.12,.93,294,289,.58);echo(2.96,1.86,225,219.6,.65);break;
            case 'train':
                // Coupled wheels, a brake hose and a low two-chime whistle.
                hiss(.02,2.32,610,.7,.21,.83);
                for(let j=0;j<5;j++)for(const u of [0,.145]){
                    const t=.08+j*.43+u;
                    strike(t,.18,119,70,.32);hiss(t,.12,1260,.36);tap(t,.16,412,.102);
                }
                echo(.45,1.11,315,309,.23);echo(.46,1.1,390,381,.15);break;
            case 'bell':
                for(const ratio of [1,1.505,2.032,2.77])tap(.005,2.28,292*ratio,.33/ratio);
                hiss(0,.1,1360,.25);break;
            case 'sketch':
                for(let i=0;i<5;i++)hiss(.124*i,.12,2420,.48,.02,1.6);
                hiss(.12,.55,956,.23,.18);break;
            case 'stone':
                for(const t of [0,.221,.588]){
                    tap(t,.17,480,.41);tap(t,.43,1190,.18);hiss(t,.23,1820,.51);
                }
                break;
            case 'press':
                for(const t of [0,.63]){
                    strike(t,.125,136,89,.56);tap(t+.08,.13,358,.32);hiss(t,.24,1950,.44);
                    hiss(t+.18,.38,1130,.45,.056,1.5);tap(t+.34,.13,496,.14);
                }
                break;
            case 'cloth':
                hiss(.015,.41,1040,.44,.058,1.06);hiss(.37,.46,1730,.52,.09,1.43);break;
            case 'tea':
                hiss(.01,.94,1200,.42,.19,1.6);
                for(const t of [.06,.18,.618]){
                    tap(t,.38,934,.26);tap(t,.27,1628,.099);hiss(t,.089,1810,.3);
                }
                break;
            case 'watch':
                hiss(0,.12,1480,.58);tap(.026,.22,311,.42);tap(.194,.22,231,.29);hiss(.17,.44,1960,.38);
                break;
            case 'wing':
                for(let i=0;i<5;i++)hiss(.137*i,.17,770+410*r(),.59,.04,1.37);
                break;
            case 'drum':
                for(const t of [0,.245,.72,.841,1.082]){
                    strike(t,.19,t===0||t===.72?253:377,108,.42);hiss(t,.11,1350,.46);
                }
                break;
            case 'oar':
                for(const t of [0,.81]){
                    hiss(t,.73,870,.65,.097,1.76);
                    for(let i=0;i<7;i++)strike(t+.05+r()*.31,.12,246+r()*92,567,.12);
                    tap(t+.45,.31,233,.16);
                }
                break;
            case 'shutter':case 'lock':
                for(const t of [0,.099]){
                    strike(t,.106,key==='lock'?204:392,126,.53);hiss(t,.086,2417,.49);
                }
                if(key==='lock')strike(.17,.18,122,45,.65);
                break;
            default:
                strike(0,.121,143,68,.51);hiss(.003,.092,key==='rug'?715:1890,.49,.002);
                hiss(.056,.102,931,.21);
                if(key==='wood')tap(.014,.203,242,.32);
            }
            for(const stroke of strokes)yield*render(...stroke);
            if(key==='call'||key==='train'){
                // Work backwards so the three reflections never feed one another.
                const x=round(rate*.135),y=round(rate*.28),z=round(rate*.435);
                for(let i=a.length-1;i>=x;i--){
                    a[i]+=.22*a[i-x]+(i>=y ? .12*a[i-y] : 0)+(i>=z ? .055*a[i-z] : 0);
                    if((i&4095)===0)yield;
                }
            }
        }
        recordings.set(key,b);
    }
    // A first visit to a district must never stall movement. Build a few
    // milliseconds of PCM at a time, favoring a player's own actions. Drop
    // obsolete transients instead of playing a backlog after leaving a menu.
    const jobs=new Map(),pending=new Map();
    function prepare(now){
        if(!jobs.size)return;
        const until=performance.now()+1.7;
        for(let i=0;i<12&&jobs.size;i++){
            const key=pending.keys().next().value||jobs.keys().next().value;
            if(jobs.get(key).next().done){
                jobs.delete(key);
                const v=pending.get(key);
                if(v){
                    pending.delete(key);
                    if(key==='call')quietUntil=now+5.4;
                    if(key==='call'||now-v.time<.66)play(key,v.vol,v.pan,v.ratio);
                }
            }
            if(performance.now()>=until)break;
        }
    }
    function release(v,now,hard=false){
        if(v.ending)return;
        v.ending=true;
        if(v.loop)beds.delete(v.key);
        const a=v.g.gain;
        if(hard||v.src.context.state!=='running'){
            v.src.stop();v.src.onended();return;
        }
        a.cancelScheduledValues(now);a.setValueAtTime(a.value,now);a.linearRampToValueAtTime(0,now+.048);
        v.src.stop(now+.052);
    }
    function stop(){
        pending.clear();jobs.clear();
        const bus=master;
        if(bus){
            for(const v of [...voices])if(v.bus===bus)release(v,bus.ac.currentTime,document.hidden||muted);
            if(!bus.size)bus.g.disconnect();
        }
        listener=null;master=null;scan=nextDetail=quietUntil=0;lastDetail=district='';lastTrip=false;lastArt=null;detailTime=-10;
    }
    window.addEventListener('blur',()=>{muted=true;stop();});
    window.addEventListener('focus',()=>{muted=false;});
    window.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
    window.addEventListener('pagehide',stop);
    function play(key,vol,pan,ratio=1,loop=false){
        if(!master||voices.size>=14||vol<=0)return;
        const bus=master,ac=bus.ac;
        if(!recordings.has(key)){
            if(!jobs.has(key))jobs.set(key,build(ac,key));
            if(!loop)pending.set(key,{vol,pan,ratio,time:ac.currentTime});
            return;
        }
        const src=ac.createBufferSource(),g=ac.createGain(),p=ac.createStereoPanner?.();
        src.buffer=recordings.get(key);src.playbackRate.value=ratio;
        g.gain.value=loop?0:vol;src.connect(g);
        if(p){p.pan.value=pan;g.connect(p);p.connect(bus.g);}
        else g.connect(bus.g);
        if(loop){
            src.loop=true;
            src.loopEnd=src.buffer.duration-.078;
        }
        const v={key,src,g,p,loop,bus};
        voices.add(v);bus.size++;
        if(loop)beds.set(key,v);
        src.onended=()=>{
            if(!voices.delete(v))return;
            src.disconnect();g.disconnect();p?.disconnect();
            if(beds.get(key)===v)beds.delete(key);
            if(!--bus.size&&bus!==master)bus.g.disconnect();
        };
        src.start(ac.currentTime,loop?rand()*src.loopEnd:0);
        return v;
    }
    function mix(key,vol,pan,ratio=1){
        const now=master.ac.currentTime;
        let v=beds.get(key);
        if(vol<.001){
            if(v)release(v,now);
            return;
        }
        if(!v)v=play(key,vol,pan,ratio,true);
        if(!v)return;
        const glide=key==='motor' ? .081 : .29;
        v.g.gain.setTargetAtTime(vol,now,glide);
        v.p?.pan.setTargetAtTime(pan,now,glide);
        v.src.playbackRate.setTargetAtTime(ratio,now,.31);
    }
    function cue(key,pan=0){
        if(!master||!listener||document.hidden||muted||!Sfx.on||!Game.set.volume||listener.show||listener.hold)return;
        const vol={watch:.081,shutter:.066,sketch:.07,lock:.063,call:.05,train:.036,wing:.064}[key];
        if(vol)play(key,vol,min(1,max(-1,pan)));
    }
    function foot(c,n){
        if(!master||listener!==c||!c.speed||c.dialog||c.film||c.mode||c.show||muted||!Sfx.on||!Game.set.volume)return;
        const mat=c.room==='dock'||c.room==='train'?'wood':c.room&&!roofSpace.has(c.room)?'rug':'foot';
        const step=n%2?1:-1,v=Game.keys.sneak ? .008 : c.speed===2 ? .046 : .031;
        play(mat,v*(mat==='rug' ? .63 : 1),.078*step,.91+rand()*.13+.029*step);
    }
    const districts={
        zamalek:['wing','cloth','tea'],shubra:['press','drum','cloth'],
        station:['train','press','train'],dead:['stone','cloth','wing'],
        river:['oar','wing','oar'],downtown:['shutter','press','cloth'],
        khan:['tea','wing','cloth'],coptic:['bell','cloth','wing']
    };
    const nearby={
        train:'train',printers:'press',workshop:'stone',masons:'stone',church:'bell',wedding:'drum',
        samira:'tea',garage:'press',tailor:'cloth',roof:'wing',cafe:'tea',library:'cloth',
        museum:'shutter',gallery:'cloth',dock:'oar',club:'oar',hotel:'tea',books:'cloth',stalls:'cloth'
    };
    function surround(c,now){
        const trip=c.trip,inside=c.room&&!roofSpace.has(c.room);
        const pos=trip||(c.room?c.place(c.room):c);
        const atlas=CairoAtlas,d=atlas.districtAt(pos.x,pos.y).id,h=c.time/60%24;
        const day=h>=6&&h<21,early=h<5||h>=23;
        const work=day&&!(d==='khan'&&floor(c.time/1440)%7===4);
        const busy=h>=7&&h<10||h>=16&&h<19;
        const sky=CairoAir.sample(c),storm=sky.storm;
        const cover=inside ? .16 : trip ? .49 : 1,soft=c.dialog ? .56 : 1;
        const bank=(atlas.left+atlas.right)/2-pos.x;
        const water=max(d==='river' ? .22 : 0,limit(1-(abs(bank)-(atlas.right-atlas.left)/2)/770));
        let crowd=early ? .16 : day?1:.64;
        if(d==='dead')crowd*=.22;
        if(d==='khan')crowd=h>=22||h<1?1.13:work?1:.34;
        if(d==='coptic')crowd*=h>6&&h<12?1.1:.64;
        if(d==='station')crowd*=1.14;
        if(!trip&&!c.room&&h>=18&&h<18.1)evening(c,now);
        mix('air',cover*soft*(.021+.025*sky.wind+.063*storm),.12*sin(c.t*.23),.86+.46*storm+.049*sin(c.t*.36));
        mix('water',cover*soft*.101*water,side(bank,0),.88+.16*storm+.061*cos(c.t*.68));
        mix('market',cover*soft*.087*crowd*(1-storm*.82),.29*sin(pos.x*.007+pos.y*.003),.92+.081*sin(c.t*.21));
        const car=!c.room&&!trip&&CairoStreets.nearest?.(c);
        const ears=car?limit(1-hypot(car.x-pos.x,car.y-pos.y)/338):0;
        const direction=car&&!Game.set.motion?side(car.x-pos.x,car.y-pos.y):0;
        const throttle=trip?limit(min(trip.t,trip.duration-trip.t)):car?limit(abs(car.speed)/144):0;
        const road=busy ? .022 : day ? .015 : .008;
        mix('motor',soft*cover*(trip ? .153 : road+ears*ears*.091),trip?0:direction,.83+.62*throttle+.031*sin(c.t*.91));
        if(!trip&&district!==d){
            district=d;
            nextDetail=min(nextDetail,max(now+.94,detailTime+3.4));
        }
        if(trip||c.show||c.dialog||c.film||inside||now<max(nextDetail,quietUntil))return;
        let place,dist=Infinity;
        for(const p of c.places){
            const len=hypot(p.x-pos.x,p.y-pos.y);
            if(len<dist&&nearby[p.id]){place=p;dist=len;}
        }
        const close=dist<283;
        const pool=districts[d];
        let key=close?nearby[place.id]:pool[floor(rand()*pool.length)];
        if((!work||storm>.55)&&!['train','oar'].includes(key))key=water>.45?'oar':d==='khan'&&h>=22?'tea':null;
        if(key===lastDetail&&key!=='oar')key=null;
        nextDetail=now+4.7+rand()*(day?6.4:11);
        if(!key){lastDetail='';return;}
        const pan=close?side(place.x-pos.x,place.y-pos.y):water>.6?side(bank,0):rand()*1.3-.65;
        const gain=(close ? .078 : .036)*(key==='bell'||key==='train' ? .6 : 1)*(1-.58*storm);
        play(key,gain,pan,key==='bell'?1:.938+.11*rand());lastDetail=key;detailTime=now;
    }
    function evening(c,now){
        if(heard.get(c)===floor(c.time/1440))return;
        heard.set(c,floor(c.time/1440));
        quietUntil=now+5.4;cue('call',.28);
    }
    function tick(c,dt){
        const ac=Sfx.ac;
        if(!ac||ac.state!=='running'||!Sfx.on||!Game.set.volume||document.hidden||muted||c.show||c.mode||c.hold||
           Game.fade||Game.state!=='cairo'||!ac.createBufferSource){
            if(master)stop();
            return;
        }
        if(listener!==c||ac!==master?.ac){
            stop();
            listener=c;
            const g=ac.createGain();
            g.gain.value=Game.set.volume;g.connect(ac.destination);
            master={ac,g,size:0,level:Game.set.volume};
            nextDetail=ac.currentTime+1.17;
        }
        const now=ac.currentTime;
        if(master.level!==Game.set.volume){
            master.level=Game.set.volume;master.g.gain.setTargetAtTime(master.level,now,.021);
        }
        if(c.room==='roof'&&c.time%1440>=1080&&c.time%1440<1086)evening(c,now);
        if(!lastTrip&&c.trip)cue('lock',.17);
        lastTrip=!!c.trip;
        if(c.dialog?.art&&lastArt!==c.dialog.art)cue('sketch',-.13);
        lastArt=c.dialog?.art;
        prepare(now);
        if(now<scan)return;
        scan=now+.096;
        surround(c,now);
    }
    function scoreLevel(){
        if(!master)return 1;
        return master.ac.currentTime<quietUntil ? .29 : listener?.dialog ? .72 : .92;
    }
    return {tick,stop,foot,cue,scoreLevel};
})();
