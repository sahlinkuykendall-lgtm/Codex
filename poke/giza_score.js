// Chapter 1-A • "The Fifth Fare". A single musical clock carries the
// motif from the taxi into the camp. Changing the mix never resets the
// bar. The radio and the games can still take over the music channel.
const GizaScore = (() => {
    const {min,max,round,floor,hypot,sin,exp,PI} = Math, tau = PI*2;
    const active = () => Game.state==='play' && area().giza && Game.map && Game.story && !sflag('ch1_complete');
    const arrival = () => Game.state==='intro' && Intro.phase==='arrival' && area().giza;
    const paused = () => Menu.open || WorldMap.open || Phone.open || Picture.open;
    function level(){
        if(document.hidden)return 0;
        if(arrival())return Intro.paused ? .15 : Intro.oi===1 ? .35 : .96;
        if(paused())return .26;
        if(Game.fade)return .42;
        if(!active())return 1;
        if(Dlg.active)return .32;
        if(GizaMotor.active()||lastLine)return .48;
        if(GizaIntrusion.hidden())return .29;
        if(GizaTransit.riding())return .72;
        return Game.map.dark ? .58 : Game.map.outdoor ? 1 : .81;
    }

    // Dry, mono instrument samples. Each timbre is built only once,
    // on its first use. Both the envelopes and the little rattles in
    // the strings are repeatable and independent of the story RNG.
    const clips = new Map(), SR=22050;
    function sample(ac,id,duration,write){
        if(clips.has(id))return clips.get(id);
        const b=ac.createBuffer(1,round(SR*duration),SR);
        write(b.getChannelData(0),rng('western survey '+id));
        clips.set(id,b);
        return b;
    }
    function instrument(ac,name){
        const pluck=name==='lute';
        return sample(ac,name,pluck ? 1.8 : 3.3,(out,R)=>{
            let phase=0,wind=0;
            for(let n=0;n<out.length;n++){
                const t=n/SR;
                wind+=.42*(2*R()-1-wind);
                if(pluck){
                    // Two strings, a loose course just below the first,
                    // and the scrape of a plectrum against the bridge.
                    phase=tau*220*t;
                    out[n]=min(1,t*420)*exp(-3.3*t)*(
                        .37*sin(phase)+.31*sin(.997*phase)+
                        .18*sin(phase*2.002)*exp(-3*t)+.14*sin(phase*3.01)*exp(-6*t)+
                        .38*wind*exp(-60*t));
                }else{
                    // Reedy breath with a slight bend into the note.
                    phase+=tau*330/SR*(1-.027*exp(-19*t)+.004*sin(31*t)*min(t*3,1));
                    out[n]=min(1,t*8)*(.78+.08*sin(21*t))*(.69*sin(phase)+
                        .15*sin(2*phase+.2)+.08*sin(3*phase)+.11*wind);
                }
            }
        });
    }
    function phrase(ac,name,note,t,volume,hold,pan){
        if(volume<.001)return;
        const src=ac.createBufferSource(),amp=ac.createGain();
        src.buffer=instrument(ac,name);
        const rate=hz(midi(note))/(name==='lute'?220:330);
        src.playbackRate.value=rate;
        const end=t+min(hold,src.buffer.duration/rate);
        amp.gain.setValueAtTime(volume,t);
        amp.gain.setValueAtTime(volume,max(t,end-.17));
        amp.gain.exponentialRampToValueAtTime(.00001,end);
        src.connect(amp);
        if(ac.createStereoPanner){
            const stereo=ac.createStereoPanner();
            stereo.pan.value=pan; amp.connect(stereo); stereo.connect(Music.out());
        }else amp.connect(Music.out());
        src.start(t); src.stop(end);
    }

    // Same 8-bar harmony for the open desert, the mess and the search.
    // The upper part leaves room for voices. A short answer replaces
    // the missing final note of the opening phrase after finding the book.
    const bass=pat('d2 g2 eb2 d2 bb2 g2 eb2 d2');
    const pairs=pat('d3 a3 g3 d4 eb3 bb3 d3 a3 bb3 d4 g3 d4 eb3 g3 d3 a3');
    const song=pat(`
        a4 - - . bb4 a4 . . | g4 - - - . . . . | g4 - f#4 - eb4 - - . | d4 - - - - . . .
        d5 - - . c5 - bb4 . | g4 - - . a4 - g4 . | eb4 - - - . . f#4 . | a4 - - - . . . .
        d4 - . . eb4 . f#4 . | g4 - - - . . bb4 . | a4 - g4 . eb4 - - . | d4 - - - - . . .
        bb4 - . . a4 . g4 . | d5 - - - c5 - bb4 . | g4 - - . eb4 - - . | f#4 - - - . . . .
    `);
    function mix(){
        if(arrival())return {home:0,paid:false,buried:false,book:false,wind:0,pressure:0,shift:0,still:Intro.paused};
        const m=Game.map, p=Game.player, f=Story.s.flags;
        const home=m.outdoor?max(0,1-hypot(p.x-555,p.y-951)/564):
            /MESS|DORM|HANA/.test(m.key)?1:0;
        const paid=f.payroll==='paid'||f.payroll==='confronted';
        const search=Search.near(100);
        const pressure=max(f.night_alert>0?1:0,Number(f.night_sus)||0,
            search ? .62+.38*Search.sus : 0, f.night_blackout ? .37 : 0);
        const wind=m.outdoor?GizaWeather.storm():m.dark?0:.25*(GizaWeather.outside?.()||0);
        const working=m.outdoor?(GizaTransit.riding()?1:p.x>GizaRoad.east(1890)&&p.y<1010 ? .72 : 0):0;
        return {home,paid,buried:m.dark,book:f.codex,wind,pressure,
            shift:max(home*(paid ? .94 : .29),working),still:paused(),
            speaking:Dlg.active||GizaMotor.active()||!!lastLine,riding:GizaTransit.riding(),hiding:GizaIntrusion.hidden()};
    }
    function compose(ac,i,t,dt){
        if(!arrival()&&!active())return;
        const {home,paid,buried,book,wind,pressure,shift,still,speaking,riding,hiding}=mix();
        const step=i%8,bar=floor(i/8)%8;
        // Keep the clock moving through a rest. On the second statement
        // the melody leaves a gap, so sounds at the desk can come through.
        if(still||hiding)return;
        if(!arrival()&&!book&&!pressure&&!riding&&floor(i/64)%2&&bar===3)return;
        const calm=(1-pressure)*(1-wind*.88), room=buried ? .24 : 1;
        const bassNote=buried || pressure>.5?'d2':bass[bar];
        if(!step&&!riding)Music.note(ac,'bass',hz(midi(bassNote)),t,dt*(speaking?4:7.8),.36+.19*pressure);
        if(speaking)return;
        GizaSoundscape.score(ac,i,t,dt);
        // Alternating bass course and a side-panned reply at the fire.
        if(!step || step===4 || (step===6 && shift>.42)){
            const pick=buried?'d3':pairs[2*bar+(step===4?1:0)];
            phrase(ac,'lute',pick,t,.068*calm*room*(step===6 ? .58 : 1),dt*3.6,-.29);
        }
        if(home && paid && (step===2 || step===5 || step===7))
            phrase(ac,'lute',pairs[2*bar+1],t+.021,.056*home*calm,dt*1.8,.39);
        const k=i%song.length, answer=book && bar===7 && step===5;
        if(answer || (midi(song[k])!=null && (!buried||!step) && (floor(i/128)%2===0||bar%2===0))){
            let hold=1;
            while(song[k+hold]==='-')hold++;
            phrase(ac,answer?'lute':'reed',answer?'d5':song[k],t,
                answer ? .084 : .051*calm*(1-.32*home),dt*(answer?3:hold),.18);
        }
        // A second, close-spaced beat emerges in torchlight. During
        // a blackout the pedal remains but the upper part recedes.
        if(!riding&&(step===0||step===4 || (pressure>.55 && step%2===0))){
            const strength=(step===0 ? .17 : .06)+.42*pressure+.18*shift;
            Music.drum(ac,'D',t,strength);
            if(pressure>.32)Music.drum(ac,'D',t+dt*.48,.35*pressure);
        }
        if(step===3||step===6){
            const rim=max(wind*.63,shift*.46);
            if(rim>.035) Music.drum(ac,'t',t,rim);
        }
        if(pressure>.12 && step%2===1)
            phrase(ac,'lute',step===7?'eb4':'d4',t,.062*pressure,dt*.72,step===3 ? .21 : -.21);
    }

    // Close, muffled syllables with different pitch contours, not spoken
    // dialogue. The captions in GizaSocial carry the exact words.
    function murmur(ac,index){
        return sample(ac,'voices'+index,1.38,(a,R)=>{
            const base=[116,155,178,204][index%4];
            let second=.025;
            for(let syl=0;syl<5;syl++){
                const start=round(second*SR), len=.15+.11*R();
                const duration=min(a.length-start,round(len*SR));
                const register=base*(.83+.28*R()), turn=syl===4?(index%8<4?-.22:.19):.18*R()-.06;
                const vowel=[510+R()*240,1080+R()*530];
                // Two broad resonances driven by short glottal pulses.
                const [lo,hi]=vowel.map(f=>1.95*Math.cos(tau*f/SR));
                let phase=0, a1=0,a2=0,b1=0,b2=0;
                for(let i=0;i<duration;i++){
                    const u=i/duration, noise=R()-.5;
                    phase+=register*(1+u*turn+.035*sin(u*PI))/SR;
                    const impulse=(phase>=1?1:0)+noise*(.054+.28*exp(-16*u));
                    phase%=1;
                    const low=impulse+lo*a1-.951*a2,high=impulse+hi*b1-.951*b2;
                    a2=a1;a1=low;b2=b1;b1=high;
                    const env=min(1,10*u,4*(1-u))*(1-.28*u);
                    a[start+i]+=env*(.058*low+.051*high+.19*sin(phase*tau));
                }
                second+=len+(syl===1 ? .105 : .019);
            }
        });
    }
    function objectSound(ac,key){
        return sample(ac,key,1.45,(a,R)=>{
            const brass=key==='tea', radio=key==='radio';
            const strikes=brass?[0,.074,.59]:radio?[0,.22,.63]:[0,.36,.84];
            for(const at of strikes){
                let prev=0;
                const f=(brass?1645:radio?816:490)*(.92+.13*R());
                const first=round(at*SR);
                for(let i=first;i<a.length;i++){
                    const t=(i-first)/SR,z=tau*t*f,h=2*R()-1;
                    prev+=(h-prev)*.46;
                    const x=radio ? (.11*sin(z)+.48*prev)*exp(-8*t) :
                        .39*sin(z)*exp(-11*t)+.22*sin(2.36*z)*exp(-16*t)+
                        .14*sin(3.09*z)*exp(-19*t)+.36*h*exp(-66*t);
                    a[i]+=min(1,670*t)*x*(at===0?1:.66);
                }
            }
        });
    }
    const playing=new Set(), R=rng('lantern talk');
    let map=null, actors, lastLine, ear=0, next=0;
    const prior=new Map();
    function stop(){
        for(const v of playing)GizaSoundscape.fade(v.source,v.gain,Game.fade ? .17 : .058);
        playing.clear();map=lastLine=null;
    }
    function locate(actor){
        const p=Game.player;
        const dx=actor.x+(actor.w||0)*.5-p.x,dy=actor.y+(actor.d||0)*.5-p.y;
        return {dx,dy,d:hypot(dx,dy)};
    }
    function spatial(v,time,first=false){
        const {dx,dy,d}=locate(v.actor),p=Game.player;
        const wind=GizaWeather.storm(), near=max(0,1-d/v.radius);
        // Ignore the source and listener footprints, then check the actual
        // collision grid. The sound loses brightness behind a hut or crate.
        let cover=0;
        if(near)for(let r=18;r<d-16;r+=12){
            if(World.blocked(map,p.x+dx*r/d,p.y+dy*r/d,1,1)){cover=1;break;}
        }
        const parameter=(param,value)=>first?param.value=value:param.setTargetAtTime(value,time,.042);
        if(v.pan)parameter(v.pan.pan,dx/(hypot(96,dx)+.32*Math.abs(dy)));
        parameter(v.filter.frequency,(v.actor.through ? 420+650*near : 740+4400*near)*(1-.58*cover)*(1-.45*wind));
        parameter(v.gain.gain,v.actor.gone ? 0 :
            Game.set.volume*v.level*near*(1-.63*wind)*(1-.55*cover));
    }
    function emit(ac,actor,voice,level,radius,delay=0){
        if(!actor||actor.gone||playing.size>=4||locate(actor).d>=radius)return;
        const source=ac.createBufferSource(),gain=ac.createGain(),filter=ac.createBiquadFilter();
        const pan=ac.createStereoPanner?.();
        if(typeof voice==='number'){
            // Keep the same speaker's register and sentence contour while
            // avoiding back-to-back recordings with identical syllables.
            const take=((prior.get(voice)??0)+1+floor(R()*2))%3;
            prior.set(voice,take);source.buffer=murmur(ac,voice+take*8);
        }else source.buffer=objectSound(ac,voice);
        source.playbackRate.value=.93+R()*.16;
        filter.type='lowpass';filter.Q.value=.2;
        source.connect(filter);filter.connect(gain);
        if(pan){gain.connect(pan);pan.connect(ac.destination);}
        else gain.connect(ac.destination);
        const v={source,gain,actor,filter,pan,level,radius};
        spatial(v,ac.currentTime,true);
        playing.add(v);
        source.onended=()=>{playing.delete(v);source.disconnect();gain.disconnect();filter.disconnect();pan?.disconnect();};
        source.start(ac.currentTime+delay);
    }
    function ambience(ac){
        const now=ac.currentTime;
        if(map!==Game.map){
            stop();map=Game.map;actors={};
            for(const e of map.ents)if(e.id||e.script)actors[e.id||e.script]=e;
            ear=now;next=now+.82;
        }
        if(now<ear)return;
        ear=now+.055;
        for(const v of playing)spatial(v,now);
        const cue=GizaSocial.speaker()||GizaSoundscape.speaker();
        if(cue?.actor){
            if(lastLine!==cue.line && cue.age<.35){
                const key=cue.actor.id||cue.actor.script;
                const pitch=key==='c1a_hana'||key==='night_cook'?3:key==='c1a_runner'?2:
                    key==='c1a_ladder'||key==='night_driver'?1:0;
                emit(ac,cue.actor,pitch+(cue.line.endsWith('?')?4:0),.089,284);
            }
            lastLine=cue.line;next=now+3;
        }else lastLine=null;
        if(now<next||playing.size)return;
        const f=Story.s.flags, late=storyHour()<3;
        let best=0,chosen;
        function offer(id,voice,volume,radius,answer,reply){
            const actor=actors[id];
            if(!actor||actor.gone)return;
            const strength=(1-locate(actor).d/radius)*volume;
            if(strength<=best)return;
            best=strength;chosen={actor,voice,volume,radius,answer:actors[answer],reply};
        }
        if(map.outdoor){
            if(!late){
                offer('c1a_runner',6,.071,310,'c1a_payday',0);
                offer('night_trader',7,.068,260,'night_wager',1);
            }
            if(f.lena_event==='searching')offer('c1a_lena',3,.068,240,'c1a_lenaman1',0);
            if(!f.night_blackout)offer('night_receiver','radio',.035,164);
            offer('c1a_saber','tea',.043,148);
            if(f.hamid!=='fixed')offer('c1a_hamid','iron',.055,320);
            if(f.payroll==='paid'||f.payroll==='confronted')offer('night_tech','iron',.042,202);
            if(f.night_alert>0)for(let i=0;i<3;i++)offer('watch_'+i,'radio',.08,184);
        }else if(map.key==='INT_MESS')offer('night_cook','tea',.055,240);
        else if(!map.dark&&map.exit&&map.back){
            // Only carry a murmur through a doorway if the two people
            // outside are physically near it. The door is the sound source.
            const [x,y]=map.back, e=map.exit;
            const entry={x:e.x+e.w/2,y:e.y,through:true};
            const pair=Game.maps.ch1.people.filter(a=>!a.gone&&!a.nightOnly&&hypot(x-a.x,y-a.y)<190);
            if(pair.length>1&&locate(entry).d<215){
                const voice=f.lena_event==='searching'&&map.key==='INT_TENT'?3:1;
                chosen={actor:entry,voice,volume:.044,radius:260,answer:entry,reply:0};
            }
        }
        if(!chosen){next=now+.46;return;}
        const {actor,voice,volume,radius,answer,reply}=chosen;
        emit(ac,actor,voice,volume,radius);
        if(answer && hypot(answer.x-actor.x,answer.y-actor.y)<210)
            emit(ac,answer,reply,volume*.93,radius,1.18);
        next=now+6+7*R();
    }
    function frame(ac){
        if(!ac||!Sfx.on||!Game.set.volume||document.hidden||!active()||paused()||
            Dlg.active||Game.fade||EndCard.open||Mini.cur||Game.arrivalRais||
            GizaMotor.active()||GizaTransit.riding()||GizaVigil.playing()){
            if(map)stop();
            return;
        }
        ambience(ac);
    }
    window.addEventListener('visibilitychange',()=>{
        if(!document.hidden)return;
        stop();
        if(Music.cur==='giza'&&Music.gain){
            const t=Sfx.ac.currentTime;
            Music.gain.gain.cancelScheduledValues(t);
            Music.gain.gain.setTargetAtTime(.0001,t,.03);Music.level=-1;
        }
    });
    TUNES.giza={bpm:78,compose};
    return {arrival,active,level,frame};
})();
Music.field=GizaScore;
