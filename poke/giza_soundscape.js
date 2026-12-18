// Giza's night watch. The existing walking animation and 78 bpm transport
// own all timing. No timers or audio contexts are created by this layer.
const GizaSoundscape=(()=>{
    const {min,max,sin,exp,round,floor,hypot,PI}=Math, tau=2*PI, sr=22050;
    const R=rng('carbon paper and a pocket watch');
    const clips=new Map(), live=new Set();
    const active=()=>Game.state==='play'&&Game.story&&Game.map&&area().giza&&!sflag('ch1_complete');
    const film=()=>GizaVigil.playing();
    const paused=()=>document.hidden||Game.fade||Menu.open||Mini.cur||EndCard.open||WorldMap.open||Picture.open||Phone.open||GizaVigil.paused?.();
    const free=()=>active()&&!paused()&&!Dlg.active&&!Game.arrivalRais&&!film()&&!GizaMotor.active();
    const sound=()=>Sfx.on&&Game.set.volume>0&&Sfx.ac?.state==='running'&&Sfx.ac;
    let camp, people, heard, talk, rest, outside, pending, lastClue;
    let tools=new WeakMap();
    // Each recording is synthesized at first use. Tone pairs need slightly
    // different pitches to avoid the sound of a single oscillator repeating.
    function clip(ac,key){
        if(clips.has(key))return clips.get(key);
        const lengths={rug:.21,tile:.29,grate:.35,cave:.43,board:.27,rubber:.24,wet:.3,
            hammer:.42,pour:1.55,brush:.44,watch:.81,alarm:.7,paper:.61,car:1.82,
            drip:.36,train:1.94,ink:.48,pulse:.46,string:1.9};
        const b=ac.createBuffer(1,round(sr*lengths[key]),sr),a=b.getChannelData(0),random=rng('night watch '+key);
        function stroke(at,len,start,end,amp,noise=false,rise=.002,fall=4){
            const offset=round(at*sr),n=min(a.length-offset,round(len*sr));
            let high=0,low=0,angle=0;
            for(let k=0;k<n;k++){
                const t=k/sr,u=k/n,w=tau*(start+(end-start)*u)/sr;
                let y;
                if(noise){
                    high+=min(.95,w)*(2*random()-1-high);low+=.21*w*(high-low);
                    y=1.6*(high-low);
                }else{angle+=w;y=sin(angle);}
                a[offset+k]+=y*amp*min(1,t/rise,(1-u)*9)*exp(-fall*u);
            }
        }
        const scrape=(at,len,f,amp,attack=.009,decay=3)=>stroke(at,len,f,f*.54,amp,true,attack,decay);
        const ring=(at,len,f,amp)=>stroke(at,len,f,f*.993,amp);
        switch(key){
        case 'watch':
            for(const t of [0,.51]){
                scrape(t,.032,3750,.33,.001);
                ring(t,.065,t?976:1241,.36);ring(t+.014,.06,t?570:670,.29);
            }
            break;
        case 'alarm':
            // Handset opening on a busy channel.
            scrape(0,.13,2900,.54);ring(.02,.085,797,.17);
            scrape(.12,.29,2040,.32,.034,1.2);scrape(.39,.07,1840,.61);
            stroke(.42,.14,360,108,.46);
            break;
        case 'paper':
            for(let i=0;i<18;i++)scrape(.025*i,.073+random()*.04,1200+random()*2900,.12+random()*.17);
            scrape(.06,.47,2260,.32,.123);scrape(.39,.15,680,.38);
            break;
        case 'ink':
            for(let i=0;i<3;i++)scrape(i*.134,.115,3200,.31,.024);
            break;
        case 'car':
            // A latch, then ignition and a climb through first gear.
            stroke(0,.15,167,56,.72);scrape(.008,.15,2160,.48);ring(.028,.25,321,.19);
            for(let i=0;i<3;i++)scrape(.11+i*.076,.09,682,.53);
            for(const k of [1,2,3])stroke(.26,1.56,64*k,138*k,.58/k,false,.32,.76);
            scrape(.52,1.3,881,.46,.31,1.1);
            break;
        case 'train':
            stroke(0,1.9,94,86,.37,false,.26,.62);scrape(0,1.9,735,.58,.23,.62);
            for(let j=0;j<4;j++)for(const t of [.04,.16]){
                const at=j*.46+t;
                stroke(at,.16,161,89,.38);ring(at,.19,585,.19);scrape(at,.15,2380,.37);
            }
            break;
        case 'pour':
            scrape(.04,1.5,1580,.3,.24,.45);
            for(let j=0;j<26;j++)stroke(.03+.051*j,.079,430+j*18+random()*168,1100+j*12,.11);
            ring(1.33,.22,1845,.15);
            break;
        case 'brush':
            for(const t of [0,.25])scrape(t,.18,2570,.48,.041,2.4);
            break;
        case 'hammer':
            scrape(0,.076,3600,.6,.001);ring(0,.24,523,.44);ring(.002,.35,1232,.24);ring(.008,.38,1736,.16);
            break;
        case 'drip':
            stroke(0,.06,548,933,.33);ring(.032,.27,904,.23);scrape(.01,.19,2054,.17);
            break;
        case 'pulse':
            for(const at of [0,.153])stroke(at,.2,at?135:97,49,at ? .28 : .48,false,.009);
            break;
        case 'string':
            // Played at D4; the booking slip and the witness share this motif.
            for(const k of [1,1.006,2,3])stroke(0,1.9,293.66*k,292.8*k,.31/k,false,.092,2.5);
            scrape(0,.46,1100,.15,.05);
            break;
        case 'rug':case 'rubber':
            stroke(0,.122,114,59,.49);scrape(.018,.13,key==='rug'?865:512,.49);
            if(key==='rubber')stroke(.068,.074,325,282,.11);
            break;
        default:
            // Heel strike, soft toe contact, and the response of the floor.
            stroke(0,.13,158,69,.47);scrape(.001,.064,2240,.43,.001);
            stroke(.042,.096,132,71,.29);scrape(.053,.123,840,.32);
            if(key==='board'){ring(.004,.18,221,.28);stroke(.079,.136,495,414,.077);}
            if(key==='grate'){ring(.002,.25,441,.27);ring(.007,.29,1064,.14);}
            if(key==='tile')ring(.012,.14,439,.24);
            if(key==='cave'||key==='wet'){
                for(const t of [.057,.121,.202]){
                    ring(t,.18,289,.12*(1-3*t));scrape(t,.093,1250,.22*(1-3*t));
                }
                if(key==='wet')for(let i=0;i<6;i++)scrape(.014+i*.02,.043,2270,.25);
            }
        }
        clips.set(key,b);
        return b;
    }
    // Share one audio-clock release across the weather, room and speech
    // layers. A hard disconnect mid-cycle pops, especially at a threshold.
    // The source's own ended event takes care of disconnecting its nodes.
    function fade(src,gain,seconds=.055){
        const ac=src.context, t=ac.currentTime, a=gain.gain;
        if(document.hidden||ac.state==='closed'||!seconds){src.stop();return;}
        const level=a.value;
        a.cancelScheduledValues(t);
        a.setValueAtTime(level,t);
        a.linearRampToValueAtTime(0,t+seconds);
        src.stop(t+seconds+.005);
    }
    function release(v){
        if(!live.delete(v)||v.src.context.currentTime>=v.end)return;
        fade(v.src,v.gain,Game.fade?.done===false ? .17 : .04);
    }
    function silence(){for(const v of live)release(v);}
    window.addEventListener('visibilitychange',()=>{if(document.hidden)silence();});
    function start(ac,key,gain,pan=0,rate=1,mode='fx',when=ac.currentTime,low=0){
        if(!ac||!ac.createBuffer||gain<.0001||live.size>=12)return;
        const src=ac.createBufferSource(),amp=ac.createGain(),stereo=ac.createStereoPanner?.();
        const lp=low&&ac.createBiquadFilter?ac.createBiquadFilter():null;
        src.buffer=clip(ac,key);src.playbackRate.value=rate;
        if(lp){lp.type='lowpass';lp.frequency.value=low;lp.Q.value=.18;src.connect(lp);lp.connect(amp);}
        else src.connect(amp);
        const out=mode==='score'?Music.out():ac.destination;
        amp.gain.value=gain*(mode==='score'?1:Game.set.volume);
        if(stereo){stereo.pan.value=max(-.87,min(.87,pan));amp.connect(stereo);stereo.connect(out);}
        else amp.connect(out);
        const v={src,gain:amp,pan:stereo,lp,mode,end:when+src.buffer.duration/rate,level:gain,volume:Game.set.volume};
        live.add(v);
        src.onended=()=>{live.delete(v);src.disconnect();amp.disconnect();stereo?.disconnect();lp?.disconnect();};
        src.start(when);
    }
    function cue(key){
        const ac=sound();
        const strength={watch:.077,alarm:.084,paper:.087,car:.095}[key];
        if(!ac||!strength||!active()||paused())return;
        start(ac,key,strength,key==='car' ? .23 : -.09,1,film()?'film':'accent');
    }
    // The soft patches follow the cutaway floor art, including the smaller
    // mats that sit under the workshop's repair bench and in the darkroom.
    const soft={
        INT_TENT:[[106,94,204,122],[25,185,74,60],[347,66,43,55]],
        INT_HANA:[[18,63,98,40],[251,111,48,66],[80,117,160,80]],
        INT_DORM:[[65,119,407,49],[375,196,146,82],[51,182,132,77]],
        INT_MESS:[[44,78,292,95]],INT_TRAILER:[[25,79,90,54],[192,95,108,56]],
        INT_BOOTH:[[54,68,100,65]],INT_LANTERN:[[67,78,186,76]],
        INT_DIGSHED:[[14,118,76,35]],INT_WORKSHOP:[[46,73,96,52],[229,112,63,38]],
        INT_DARKROOM:[[17,78,95,24],[118,83,83,28]]
    };
    function material(m,p){
        if(soft[m.key]?.some(([x,y,w,h])=>p.x>=x&&p.x<x+w&&p.y>=y&&p.y<y+h))
            return /DARKROOM|WORKSHOP/.test(m.key)?'rubber':'rug';
        if(m.key==='INT_HOIST')return Math.abs(p.y-130)<16?'grate':'board';
        if(m.dark)return /SHAFT3|CISTERN|MASONS/.test(m.key)?'wet':'cave';
        if(/DARKROOM/.test(m.key))return 'wet';
        if(/BOOTH|DORM|TRAILER/.test(m.key))return 'board';
        if(/TENT|HANA|MESS|LANTERN/.test(m.key))return null;
        return 'tile';
    }
    function foot(m,p,speed,side){
        if(m.outdoor||!free())return false;
        const ac=sound(),key=material(m,p);
        if(!ac||!key)return false;
        const softStep=GizaNight.quiet()||GizaActions.crawling();
        const level=(softStep ? .007 : speed>120 ? .063 : .042)*(key==='rug' ? .52 : 1);
        start(ac,key,level*(.90+R()*.17),side*.092,.94+R()*.104+side*.022);
        return true;
    }
    const clues=['vigil_window','vigil_tail','vigil_guard','detail_stub','detail_rule',
        'detail_print','rounds_copy','rounds_stamp','trespass_heard'];
    function evidence(){
        const f=Story.s.flags;
        let count=Number(f.case_count)||0;
        for(const k of clues)if(f[k])count++;
        return count;
    }
    // Resolve the high phrase after a clue. Let the danger rhythm override
    // it if the player is still in a lamp beam. No new music transport.
    function score(ac,i,t,dt){
        if(!free()||Music.cur!=='giza'||!Music.gain||!Game.set.music)return;
        const suspect=max(Number(sflag('night_sus'))||0,Search.near(80)?Search.sus:0);
        const pressure=max(suspect,sflag('night_alert')>0 ? .85 : 0,GizaVigil.tailing() ? .38 : 0);
        if(pressure>.2){
            if(i%4===1||pressure>.66&&i%4===3)start(ac,'pulse',.025+.073*pressure,0,1,'score',t+.13*dt);
        }else if(Search.near(135)&&i%8===0){
            start(ac,'string',.029,-.3,.5,'score',t);
            start(ac,'string',.017,.23,.52973,'score',t+dt*2);
        }else if(pending&&i%4===0){
            pending=false;
            for(const [delay,pitch,pan] of [[0,1.498,-.36],[1,1.26,0],[2,1,.29]])
                start(ac,'string',.037,pan,pitch,'score',t+delay*dt);
        }
    }
    function frame(dt){
        // During the window sequence the main clock intentionally bypasses
        // Music.tick. Release the yard once and restore it on the next tick.
        if(film()&&!wasFilm){
            GizaWeather.sound(0,false);
            GizaScore.frame(null);
            if(Music.cur==='giza'&&Music.gain&&Sfx.ac){
                const gain=Music.gain.gain,now=Sfx.ac.currentTime;
                gain.cancelScheduledValues(now);
                gain.setTargetAtTime(.0001,now,.051);
                Music.level=-1;
            }
        }
        wasFilm=film();
        if(!live.size)return;
        if(!active()||paused()){silence();return;}
        const music=Game.set.music&&Music.cur==='giza',fx=sound(),allowed=free();
        for(const v of live){
            const heard=v.mode==='film'?film():v.mode==='accent'?!film():allowed;
            if(v.src.context.currentTime>=v.end||!heard||(v.mode==='score'?!music:!fx))release(v);
            else if(v.mode!=='score'&&v.volume!==Game.set.volume){
                v.volume=Game.set.volume;
                v.gain.gain.setTargetAtTime(v.level*v.volume,v.src.context.currentTime,.018);
            }
        }
    }
    let wasFilm=false;
    function prepare(m){
        silence();camp=m;heard=new Set();tools=new WeakMap();talk=null;people={};
        pending=false;lastClue=null;wasFilm=false;
    }
    function enter(m){
        silence();rest=1.1;talk=null;outside=1.5+R()*1.8;
        if(m===camp)people=Object.fromEntries(m.ents.filter(e=>e.id).map(e=>[e.id,e]));
        if(active())lastClue=evidence();
    }
    function local(key,x,y,power,range,through=false){
        const ac=sound();
        if(!ac)return;
        const p=Game.player,dx=x-p.x,dy=y-p.y,d=hypot(dx,dy);
        if(d>=range)return;
        const focus=1-d/range;
        let low=through?510+660*focus:0;
        if(!through&&d>37)for(let r=18;r<d-15;r+=12){
            if(World.blocked(Game.map,p.x+r*dx/d,p.y+r*dy/d,1,1)){
                low=675;power*=.45;break;
            }
        }
        const wind=Game.map.outdoor?1-.57*GizaWeather.storm():1;
        start(ac,key,power*focus*wind,dx/hypot(dx,73+Math.abs(dy)*.28),.944+R()*.11,'fx',ac.currentTime,low);
    }
    // Detect a single action crossing even if the render skips its exact
    // frame. A save or jump in time starts with a fresh animation sample.
    function action(e){
        const s=GizaRoutines.activity(e);
        if(!s||!s.tool||s.walking||e.gone)return;
        const key=s.tool,t=s.t;
        let mark=tools.get(e);
        if(!mark){tools.set(e,{key,t});return;}
        const before=mark.t,changed=mark.key!==key;
        mark.t=t;mark.key=key;
        if(changed||before>t||t-before>.26)return;
        const hit=(hz,phase=0)=>floor(t*hz-phase)>floor(before*hz-phase);
        const emit=(name,level,range)=>local(name,e.x+(e.person.dir===DIR.left?-11:11),e.y,level,range);
        if(key==='hammer'&&hit(1.23,.72))emit('hammer',.046,183);
        if((key==='kettle'||key==='water')&&before<.65&&t>=.65)emit('pour',.056,134);
        if((key==='book'||key==='receipt')&&before<.23&&t>=.23)emit('ink',.041,90);
        if((key==='pot'||key==='sherd')&&hit(6/tau,.065)&&t<3.5)emit('brush',.03,93);
        if((key==='boat'||key==='pay')&&before<1.5&&t>=1.5)emit('paper',.036,97);
    }
    function inside(m,dt){
        const crossed=(rate,phase)=>floor(Game.time*rate-phase)>floor((Game.time-dt)*rate-phase);
        if(m.key==='INT_DARKROOM'&&crossed(.42,0))local('drip',85,62,.045,191);
        if(m.key==='INT_FREIGHT'&&crossed(1/17,10/17))local('train',131,40,.071,325,true);
        if(m.key==='INT_INFIRMARY'&&crossed(1/4,0))local('watch',51,32,.017,123);
        if(m.dark||(outside-=dt)>0)return;
        outside=7+R()*8;
        // The back coordinate is the actual outside door. The player hears
        // the nearby yard through it without hearing distant tools in camp.
        const [x,y]=m.back||[],car=Game.lenaCar;
        let key;
        // No ignition loop from a stationary Land Cruiser. The search
        // party speaks outside. A moving shuttle has its own position.
        if(car&&!car.gone&&hypot(x-car.x,y-car.y)<430)key='paper';
        else if(m.key==='INT_DIGSHED'||m.key==='INT_WORKSHOP')key=R()<.57?'hammer':'brush';
        else {
            const near=camp.people.find(e=>!e.gone&&hypot(x-e.x,y-e.y)<235);
            // Foot traffic through the nearest flap. The first soft step
            // is followed by a second just to the other side of the door.
            if(near){
                const v=m.exit.x+m.exit.w/2;
                local('board',v-12,m.exit.y,.041,268,true);
                const ac=sound();
                const focus=max(0,1-hypot(v-Game.player.x,m.exit.y-Game.player.y)/268);
                if(ac)start(ac,'board',.035*focus,.12,.84,'fx',ac.currentTime+.39,610);
            }
        }
        if(key)local(key,m.exit.x+m.exit.w/2,m.exit.y,.042,289,true);
    }
    // Short market exchanges supplement the fire and mess conversations.
    // They never interrupt the walk or award a clue by proximity alone.
    function chorus(dt){
        if(GizaSocial.speaker()||GizaRounds.murmur()||Game.map!==camp||Game.target||Banner.t<3.4||!Game.set.notices||GizaTransit.riding()||
            !sflag('met_rais')||Search.near(96)||GizaWeather.storm()>.51){
            talk=null;rest=1.65;return;
        }
        const p=Game.player;
        const near=e=>e&&!e.gone&&hypot(p.x-e.x-(e.w||0)*.5,p.y-e.y)<114;
        if(talk){
            if(!talk.lines.every(([e])=>near(e))){talk=null;rest=1.5;return;}
            const duration=1.34+.043*talk.lines[talk.i][1].length;
            if((talk.age+=dt)>duration){
                talk.age=0;
                if(++talk.i>=talk.lines.length){heard.add(talk.key);talk=null;rest=23;}
            }
            return;
        }
        if((rest-=dt)>0)return;
        rest=.38;
        const f=Story.s.flags;
        const ask=(key,a,b,first,second)=>{
            if(heard.has(key)||!near(people[a])||!near(people[b]))return false;
            talk={key,age:0,i:0,lines:[[people[a],first],[people[b],second]]};
            return true;
        };
        const stall=(k,q,a)=>ask(k,'night_trader','night_wager',q,a);
        if(f.night_blackout&&stall('out','Badri, did you roll that?','In this dark? I won.'))return;
        if(f.vigil_guard&&stall('gate','They want a witness.','Try the man with the gate book.'))return;
        if(f.vigil_note&&stall('slip','A yellow order came through.','At this hour?'))return;
        if(f.night_cart&&stall('cart','Keep those dice off my glass!','Just testing the level.'))return;
        if(stall('first','Two more cups, Badri?','Three. One for the driver.'))return;
        if(ask('relay','shift_porter','night_tech','Can I leave the kettle here?','Off the wiring, please.'))return;
        if(ask('stable','c1a_sayed','night_wager','You still owe me a saddle.','Double or nothing?'))return;
        ask('trade','night_trader','c1a_sayed','I’ve got your red thread.','Leave it by the reins.');
    }
    function speaker(){
        if(!free()||GizaSocial.speaker())return null;
        const pair=GizaRounds.murmur();
        if(pair)return {actor:pair,line:pair.line,age:pair.age};
        if(!talk)return null;
        const [actor,line]=talk.lines[talk.i];
        return {actor,line,age:talk.age};
    }
    function step(dt){
        if(!free())return;
        const n=evidence();
        if(lastClue!==null&&n>lastClue&&Game.set.music)pending=true;
        lastClue=n;
        chorus(dt);
        if(!sound()||GizaTransit.riding())return;
        if(Game.map===camp){
            for(const e of camp.people)if(!e.gone&&Math.abs(e.x-Game.player.x)<205&&Math.abs(e.y-Game.player.y)<205)action(e);
        }else inside(Game.map,dt);
    }
    function draw(g,m,cx,cy){
        if(!talk||!free()||m!==camp||GizaSocial.speaker()||Game.target||Detector.dig||
            GizaRounds.murmur())return;
        const [e,line]=talk.lines[talk.i],a=pa(g);
        const x=round(e.x+(e.w||0)*.5-cx),y=round(e.y+(e.d||0)-cy);
        const text=Txt.wrap(line,min(161,Game.VW-28)),w=max(...text.map(s=>Txt.width(s)))+14,h=8+12*text.length;
        let u=max(5,min(Game.VW-5-w,x-(w>>1))),v=y-h-(e.spr?e.spr.c.height:32)-5;
        // A high stall has room for its speech just left of the objective.
        const edge=Game.VW-201;
        if(v<82&&u+w>edge&&edge>=w+7&&x<edge-4)u=edge-w;
        if(v<28||u+w>Game.VW-4||x<9||x>Game.VW-10||v>Game.VH-51||u+w>edge&&v<70)return;
        const col=talk.i?'#ffca74':'#6ddcc7',ink='#151829';
        g.save();
        if(!Game.set.motion)g.globalAlpha=min(1,talk.age*9);
        a.r(u,v+2,w,h-4,ink).r(u+2,v,w-4,h,ink).hl(u+2,v,w-4,col).hl(u+2,v+h-1,w-4,col)
            .vl(u,v+2,h-4,col).vl(u+w-1,v+2,h-4,col);
        for(let i=0;i<4;i++)a.hl(x-3+i,v+h-1+i,7-i*2,col);
        text.forEach((s,i)=>Txt.draw(g,s,u+(w>>1),v+3+i*12,{align:'center',col:'#ffefc4'}));
        g.restore();
    }
    return {prepare,enter,step,draw,frame,foot,score,speaker,cue,fade};
})();
