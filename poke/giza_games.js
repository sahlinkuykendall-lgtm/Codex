// Five games on the plateau. Keep the original rules for finishing,
// inventory, skill awards and scene callbacks. Other openers use their
// original handlers even when they borrow one of these activities.
(() => {
    const {min,max,round,abs,hypot,sign,floor}=Math;
    const clip=(n,lo,hi)=>max(lo,min(n,hi));
    const axis=(keys,I,lo,hi)=>+(!!(keys[hi]||I[hi]))-+(!!(keys[lo]||I[lo]));
    function tune(name,setup,play) {
        const game=MINIS[name],start=game.start,step=game.update;
        game.start=function(opts){
            const S=start.call(this,opts);
            if(area().giza||name==='sieve')setup(S);
            return S;
        };
        game.update=function(S,dt,I,keys={},pressed=false,released=false){
            if(!area().giza&&name!=='sieve')return step.call(this,S,dt,I,keys,pressed,released);
            play.call(this,S,dt,I,keys,pressed,released,step);
        };
    }

    // Darts. Let the player correct aim while breathing in. Throw to the
    // sight seen on the previous frame, with no hidden second roll.
    tune('darts',S=>{
        S.amp=19;
        S.aimT=0;
    },function(S,dt,I,keys,pressed,released,step){
        if(S.fly){
            step.call(this,S,dt,I,keys,pressed,released);
            if(!S.fly&&!S.result){
                S.ax=clip(S.ax+(S.darts.length===1?7:-7),-DART_R,DART_R);
                S.ay=clip(S.ay+6,-DART_R,DART_R);
                S.amp=19;
            }
            return;
        }
        if(S.pop)S.pop.t+=dt;
        if((released&&S.holding)||(I.ok&&!keys.act&&!S.holding)){
            const [u,v]=this.sway({...S,t:S.t-dt});
            S.fly={t:0,x:S.ax+u,y:S.ay+v};
            S.holding=false;
            Sfx.tone(680,.05,'square',.03,300);
            return;
        }
        const dx=axis(keys,I,'left','right'),dy=axis(keys,I,'up','down');
        const moving=dx||dy;
        S.aimT=moving?S.aimT+dt:0;
        const precision=!!keys.act;
        const speed=precision?24:62+min(54,S.aimT*140);
        const distance=max(dt*speed,(I.left||I.right||I.up||I.down)?(precision?1:2):0)/max(1,hypot(dx,dy));
        const bound=DART_R+6;
        S.ax=clip(S.ax+dx*distance,-bound,bound);
        S.ay=clip(S.ay+dy*distance,-bound,bound);
        const prev=S.steady;
        S.holding=precision;
        S.steady=precision?S.steady+dt:0;
        const st=S.steady;
        S.amp=st<.85?19-15*st/.85:st<=1.7?4:min(30,4+(st-1.7)*23);
        if(prev<.85&&st>=.85)Sfx.tone(690,.07,'triangle',.043,820);
        if(prev<=1.7&&st>1.7)Sfx.tone(200,.09,'triangle',.033,96);
    });

    // A full glass needs a lower spout. Splashes depend on time spent too
    // high and how full the glass is, never on a random number per frame.
    const teaLines={
        perfect:'Amber tea, sweet mint and a cap of foam that holds. A worker at the fire clicks his tongue in approval.',
        short:'Half a glass. The workers would call that an insult to the mint.',
        flat:'The mint lies flat. Next time, lift the spout earlier to bring up the foam.',
        messy:'Foam on the tea, tea on your boots. Lower the spout as the glass fills.',
        over:'The tea runs off the tray and hisses on the coals.'
    };
    tune('tea',S=>{
        S.limit=.85;
        S.wet=0;
        S.topUp=0;
        S.bubble=0;
    },function(S,dt,I,keys,pressed,released){
        const dy=axis(keys,I,'down','up');
        S.h=clip(S.h+dy*max(.88*dt,(I.up||I.down) ? .025 : 0),0,1);
        S.pouring=!!keys.act;
        S.limit=.85-.22*max(0,S.level-.25);
        const wasFull=S.level>=.78;
        let kind='';
        if(S.pouring) {
            S.topUp=0;
            S.level+=dt*(.27+.018*S.h);
            const lift=S.h>=.45?.25+.95*(S.h-.45):-.045;
            S.foam=clip(S.foam+dt*lift,0,1);
            if(S.h>S.limit){
                S.wet+=dt*(1+4*(S.h-S.limit));
                if(S.wet>=.24){
                    S.wet-=.24;S.splash++;
                    Sfx.tone(420,.065,'triangle',.03,100);
                    for(let i=0;i<5;i++)S.drops.push({x:0,y:0,vx:Math.sin(i*4+S.splash)*55,vy:-41-(i%3)*14,t:0});
                }
            } else S.wet=max(0,S.wet-dt*.5);
            S.bubble-=dt;
            if(S.bubble<=0){
                Sfx.tone(1450+S.level*800,.022,'sine',.013);
                S.bubble=.095;
            }
            if(!wasFull&&S.level>=.78)Sfx.tone(760,.085,'triangle',.052,950);
        } else {
            if(!released)S.foam=max(0,S.foam-dt*.1);
            if(released&&S.level>=.78)kind=S.level>.94?'over':S.foam<.5?'flat':S.splash>3?'messy':'perfect';
            else if(released&&S.level>=.55)S.topUp=1.8;
            else if(S.topUp>0&&(S.topUp-=dt)<=0)kind='short';
        }
        for(const d of S.drops){d.t+=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=180*dt;}
        S.drops=S.drops.filter(d=>d.t<.68);
        if(S.level>.94)kind='over';
        if(kind){
            const ok=kind==='perfect';
            if(ok)Sfx.save();else Sfx.back();
            Mini.finish({ok,kind},teaLines[kind],ok?'A PERFECT GLASS':kind==='over'?'SPILLED':'NOT QUITE');
        }
    });

    // Sieve. Each pocket of soil gets a distinct part of the mesh. Expose
    // finds in reading order of depth so shaking never steals the cursor.
    tune('sieve',S=>{
        const slots=[0,1,2,3,4,5,6,7,8];
        for(const f of S.items){
            const slot=slots.splice(floor(Math.random()*slots.length),1)[0];
            f.x=.185+(slot%3)*.315+(Math.random()-.5)*.105;
            f.y=.18+floor(slot/3)*.32+(Math.random()-.5)*.033;
        }
        S.items.sort((a,b)=>a.depth-b.depth);
        S.items.forEach((f,i)=>{f.depth=.07+i*.099;});
        if(!S.items.some(f=>f.def)){
            const f=S.items[1];f.def=SIEVE_FINDS[0];f.kind=f.def.kind;
        }
        S.stroke=10;
        S.chain=0;
        S.cue='';
        S.cueT=0;
    },function(S,dt,I,keys,pressed,released,step){
        S.stroke+=dt;S.cueT-=dt;
        const d=I.left?-1:I.right?1:0;
        if(d&&S.progress<1){
            if(d!==S.last){
                const before=this.live(S).length;
                const timed=S.stroke>=.12&&S.stroke<=.58;
                S.chain=timed?min(4,S.chain+1):0;
                S.progress=min(1,S.progress+.032+S.chain*.007);
                S.stroke=0;S.last=d;S.shake=1;
                const after=this.live(S).length;
                if(after>before){
                    Sfx.tone(570,.055,'triangle',.05,850);
                    S.cue='Uncovered';S.cueT=.53;
                } else Sfx.tone(130+S.chain*25,.065,'triangle',.045,79);
            } else {
                S.shake=.35;S.cueT=.53;
                S.cue=d<0?'Shake right  →':'←  Shake left';
            }
        }
        const on=this.live(S)[S.sel];
        step.call(this,S,dt,{...I,left:false,right:false});
        S.sel=clip(S.sel,0,max(0,this.live(S).length-1));
        if(on&&on.taken){
            S.cue=on.def?on.kind==='key'?'MAG key bagged':'+'+on.def.value+' EGP':'Only a stone';
            S.cueT=.72;
        }
    });

    // Seal. The four actual glyphs and all the story's reshuffles stay
    // intact. Each true note gives a little resonance back to the stone.
    tune('seal',S=>{S.echo=0;},function(S,dt,I,keys,pressed,released,step){
        const n=S.input,old=S.energy;
        S.echo=max(0,S.echo-dt);
        const guard=S.echo>0&&S.flash.some(f=>f.i===S.sel&&f.ok)&&!I.up&&!I.down&&!I.left&&!I.right;
        step.call(this,S,dt,guard?{...I,ok:false}:I);
        if(S.dart||S.result)return;
        if(S.input>n){
            S.energy=min(1,S.energy+.11);
            S.echo=.22;
            if(sflag('trenchA'))S.noteT=0;
        }
        if(S.awake&&S.energy<.34&&floor(old*10)!==floor(S.energy*10))
            Sfx.tone(243,.12,'triangle',.035,166);
    });

    // The quarry race. Commit decisions on a separate press. Keep the
    // beat and the dog still while reading, so thinking costs no ground.
    tune('race',S=>{
        S.beats=0;
        S.lastStrike=-1;
        S.chain=0;
        S.lastTap=-1;
        S.saddle=0;
    },function(S,dt,I,keys,pressed,released,step){
        const mo=RACE_MOMENTS[S.m];
        if(mo&&S.me>=mo.at*RACE_LEN&&!S.choosing){
            S.choosing=.001;S.csel=0;S.sayT=0;S.judgeT=0;
        }
        if(S.choosing){
            S.t-=dt;
            S.choosing+=dt;
            if(I.up||I.down){
                S.csel=(S.csel+(I.up?-1:1)+mo.opts.length)%mo.opts.length;
                Sfx.move();
            }
            if(!I.ok||S.choosing<.18)return;
            S.say='';
            if(S.m===1&&!S.csel){
                // Good footing is earned by keeping the beat into the bend.
                if(S.chain>=2&&S.stam>=18&&S.stumble<=0){
                    S.boost+=28;S.stam-=12;
                    S.say='She cuts inside the marker without missing a step.';
                } else {
                    S.stumble=.42;S.boost=0;S.chain=0;
                    S.say='A skid on the loose chips. She finds her feet.';
                }
            } else {
                mo.opts[S.csel][1](S);
                if(S.m===0){
                    if(!S.csel)S.say='A flying start. Give her a breath before the bend.';
                    if(S.csel===1)S.say='She settles into an easy canter.';
                    if(S.csel===2)S.say='Follow his lead, then pull out to pass.';
                }
            }
            S.stam=max(0,S.stam);
            S.m++;S.choosing=0;S.sayT=S.say?1.65:0;
            Sfx.ok();
            return;
        }
        // Judge the nearest hoofbeat. A tap just *after* beat one no
        // longer blocks a well-timed tap just *before* beat two.
        const nextPhase=S.phase+dt/RACE_BEAT;
        const beat=S.beats+round(nextPhase);
        const tap=I.ok&&S.stumble<=0&&S.t-S.lastTap>=.14;
        const before=S.perfect+S.good,bumps=S.bumps;
        if(tap){
            S.pressed=S.lastStrike===beat;
            S.lastTap=S.t;S.lastStrike=beat;
        }
        step.call(this,S,dt,tap?I:{...I,ok:false});
        if(nextPhase>=1)S.beats++;
        if(S.result)return;
        if(tap)S.chain=S.perfect+S.good>before&&S.stam>0?S.chain+1:0;
        else if(S.rest>1.12)S.chain=0;
        if(S.bumps>bumps)S.chain=0;
        if(tap&&S.chain>0&&S.chain%4===0){
            S.stam=min(100,S.stam+4);
            S.judge='IN STRIDE';
            Sfx.tone(830,.08,'triangle',.036,980);
        }
        // The opening in the lane, and the timing window, are visible
        // through the stride cue even after an on-beat tap.
        S.pressed=S.lastStrike===S.beats+round(S.phase);
        S.saddle=S.stumble>0?0:min(S.phase,1-S.phase)*RACE_BEAT<.075?2:min(S.phase,1-S.phase)*RACE_BEAT<.16?1:0;
    });
})();

