// Short procedural sounds on the game's effects channel. Nothing loops across
// doors or survives a change of chapter. The score has its own volume control.
const AlexSound=(()=>{
    const {min,abs,sin}=Math;
    let ac,output,noise,owner,beat,next;
    function stop(){
        if(output)output.disconnect();
        ac=output=owner=noise=null;
    }
    function init(context,c){
        stop();ac=context;owner=c;beat=next=-1;
        output=ac.createGain();output.connect(ac.destination);
        noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);
        const data=noise.getChannelData(0),random=rng('The Corniche');
        let y=0;
        for(let i=0;i<data.length;i++){y=.76*y+.24*(random()*2-1);data[i]=y;}
    }
    function swell(hz,amp,dur,peak,pan){
        const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain(),t=ac.currentTime;
        src.buffer=noise;filter.type='lowpass';filter.frequency.value=hz;
        gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(amp,t+peak);gain.gain.linearRampToValueAtTime(0,t+dur);
        src.connect(filter);filter.connect(gain);
        if(ac.createStereoPanner){const pos=ac.createStereoPanner();pos.pan.value=pan;gain.connect(pos);pos.connect(output);}
        else gain.connect(output);
        src.start(t);src.stop(t+dur+.02);
    }
    function tick(c){
        // On the expedition the regional sound layer owns the room,
        // footsteps and travel. Keep the score clock running past Alexandria.
        if(Game.state==='voyage'){if(ac)stop();Music.tick();return;}
        const ctx=Music.ctx();
        if(!ctx||!Sfx.on||!Game.set.volume||document.hidden){if(ac)stop();return;}
        if(owner!==c||ctx!==ac)init(ctx,c);
        const quiet=c.show||c.hold;
        output.gain.value=quiet?0:Game.set.volume*(c.dialog ? .52 : 1);
        if(quiet)return;
        const t=c.t;
        if(c.trip||c.film){
            if(t>beat){swell(620,.15,.16,.01,0);beat=t+.32;}
            return;
        }
        if(t<next)return;
        const kind=c.activity?.kind;
        if(kind==='dive'){
            if(c.activity.brief||c.activity.chart)return;
            swell(260,.20,1.7,.29,.12);next=t+3.4;
        }else if(kind==='tomb'){
            if(!c.activity.page)Sfx.tone(739,.26,'sine',.012,488);
            next=t+3.8+sin(t);
        }else if(kind==='sight'||!c.room&&c.y<660||['fort','yacht','boat','launch'].includes(c.room)){
            const level=c.room ? .056 : kind==='sight' ? .19 : .18*min(1,(700-c.y)/280);
            swell(1200+sin(t)*420,level,2.9,.79,.42*sin(t));next=t+2.17;
        }else if(!c.room&&min(abs(c.y-800),abs(c.y-1710))<160){
            swell(488,.1,1.54,.45,sin(t));next=t+2.1;
        }
    }
    return {tick,stop};
})();
