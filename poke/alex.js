// Alexandria has its own slot. Copy the train record once. Returning to an
// earlier city can never pay the same advance or reopen a completed choice.
const Alex=(()=>{
    const {place,places,stops,districts,nearby,solid,district}=AlexCity;
    const {floor,min,max,hypot}=Math;
    const copy=v=>JSON.parse(JSON.stringify(v));
    const slot=()=>Game.SAVE+'_alex';
    const read=k=>{try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}};
    let ctx,cache,mem;
    function available(){
        if(cache?.slot!==slot())cache={slot:slot(),present:!!(mem?.[slot()]||read(slot())||read(Game.SAVE+'_cairo')?.handoff)};
        return cache.present;
    }
    const prior=()=>mem?.[slot()]||read(slot());
    function save(c){
        const data={};
        for(const k of ['name','gender','bg','choices','egyptian','old','f','notes','bag','money','time','x','y','room','dir','pin','destination','handoff'])data[k]=c[k];
        if(!mem)mem={};
        mem[slot()]=copy(data);cache=null;
        try{localStorage.setItem(slot(),JSON.stringify(data));c.unsaved=false;Expeditions.saved(3);return true;}
        catch(e){c.unsaved=true;return false;}
    }
    function arrival(d){
        const old=copy(d.handoff),s=place('train'),start=old.chapter1||{};
        const heat=d.bg==='journalist'?old.flags.heat??start.heat:start.heat;
        return {old,name:d.name,bg:d.bg,gender:d.gender,choices:d.choices,egyptian:d.egyptian,
            f:{stage:'arrival',heat:heat||0},notes:[],bag:copy(old.bag||{}),money:old.money??0,
            time:(old.clock??3120)+(old.flags.ch2_travel==='car'?168:155),x:s.x,y:s.y+43,room:null,dir:DIR.down};
    }
    function open(from){
        const d=from||read(Game.SAVE+'_cairo'),s=prior();
        if(!s&&!d?.handoff){cache=null;return;}
        if(!s)return launch(arrival(d));
        if(!d?.handoff||d.name===s.name&&d.bg===s.bg&&JSON.stringify(d.handoff)===JSON.stringify(s.old))return launch(s);
        launch(s,false);
        ctx.say('Two journeys','Your departure from Cairo has changed. Starting from that departure replaces the current Alexandria save.',[
            ['Resume Alexandria with '+s.name+'.',()=>launch(s)],
            ['Start from '+d.name+'’s new ticket.',()=>launch(arrival(d))]
        ]);
    }
    function preview(){
        const s=prior();
        function sample(i){
            const flags={ch2_complete:true,ch2_travel:['shift','train','car','train'][i],ch2_reader:['bishoy','wassef','foundation','bishoy'][i],
                ch2_credit:['sealed','initials','byline','initials'][i],ch2_stamp:i===1,ch2_radwan_proof:i===1,
                ch2_offer:['refused','terms','number','refused'][i],ch2_scan:i===2,ch2_ibrahim:['free','police','recruited','paid'][i],
                ch2_invoice:i===2,ch2_crew:i===0?'museum':undefined};
            return arrival({name:'Noor',bg:i===3?'fixer':'archaeologist',gender:'f',choices:CHOICES_F,
                handoff:{flags,bag:{'The Codex':1},clock:4320+[850,415,782,935][i],money:[0,3500,8900,1600][i],
                    chapter1:{c1_exit:['convoy','legal','deal','quiet'][i],ch1c_zaki_saved:i===3}}});
        }
        launch(sample(0),false);
        const routes=()=>ctx.say('Chapter III    /    The Fifth Fare','Choose what Noor sent ahead from Cairo. These sample journeys use a separate save.',[
            ...(s?[['Resume Alexandria',()=>launch(s)]]:[]),
            ...['Sealed account  /  No cash','Initials  /  Wassef’s translation','Signed account  /  Foundation copy','The Fixer  /  Zaki’s debt'].map((n,i)=>[n,()=>s?ctx.say('A new journey','Replace the Alexandria preview save?',[
                ['Start this journey.',()=>launch(sample(i))],['Keep my progress.',routes]
            ]):launch(sample(i))])
        ]);
        ctx.film='train';routes();
    }
    function launch(data,start=true){
        CairoSound.stop();AlexSound.stop();GizaWeather.sound(0,false);
        Game.keys={};Game.I={};Game.fade=null;Menu.open=false;EndCard.open=false;Game.state='alex';
        const c=ctx=Object.assign(copy(data),{
            t:0,alex:true,stop:0,anim:0,steps:0,speed:0,notice:0,shade:0,places,actor:AlexView.actor,cast:AlexView.cast,
            sheet:personSheet(lookFromChoices(data.choices||(data.gender==='f'?CHOICES_F:CHOICES_M),data.gender)),
            hour(){return this.time%1440/60;},
            wait(h){this.pass((h*60-this.time%1440+1440)%1440||1440);},
            pass(n){this.time+=n;},
            rel(k,n){const id='rel_'+k;this.f[id]=(this.f[id]??this.old.flags[id]??this.old.chapter1?.relations?.[k]??0)+n;},
            rep(k,n){const id='rep_'+k;this.f[id]=(this.f[id]??this.old.flags[id]??this.old.chapter1?.reputation?.[k]??0)+n;},
            note(title,body){this.notes=this.notes.filter(o=>o.title!==title);this.notes.unshift({title,body});},
            saveCity(){return save(this);},
            say(who,text,next){CairoMotion.reset(this);this.dialog={who,text,next,offset:0,sel:0};},
            seq(lines,done){let i=0;const advance=()=>i<lines.length?this.say(...lines[i++],advance):done?.();advance();},
            toast(s){this.message=s;this.notice=3.1;},
            goal(){return AlexPlot.goal(this);},
            target(){const id=this.pin||this.goal().id;return id==='quay'?AlexCity.quay:place(id)||place('train');},
            go(id){const p=place(id);this.room=null;this.x=p.x;this.y=p.y+38;this.dir=DIR.down;CairoMotion.stop(this);},
            enter(id){this.room=id;this.x=240;this.y=239;this.dir=DIR.up;this.pin=null;CairoMotion.stop(this);},
            play(k){
                this.pin=null;save(this);
                if(k==='dive')AlexDive.start(this);
                else if(k==='tomb')AlexTomb.start(this);
                else if(k==='docket')AlexPress.start(this);
                else this.activity={kind:k,pos:0};
            },
            resolve(r){
                const k=this.activity.kind;this.activity=null;this.hold=false;
                if(k==='dive'&&this.f.ch3_disk_reader){
                    this.say('Survey launch','The launch carries you back to Qaitbay. Your earlier crossing is on file.');
                }else AlexPlot.resolve(this,k,r);
                // Keep the discovery even if the game closes during the conversation.
                if(r.won)save(this);
                settle(this);
            },
            revisit(){save(this);AlexSound.stop();Cairo.revisit();},
            finish(){
                this.f.stage='done';this.f.ch3_complete=true;
                this.handoff=copy({flags:this.f,clock:this.time,money:this.money,bag:this.bag,chapter2:this.old});
                save(this);Sfx.save();
                this.say('End of Chapter III   /   The Fifth Fare','The driver clips a brass star to the mirror. Every time the bus turns, a spot of light travels across your hand. He puts the list of passengers on your knee. “Count us again when we get to Tanis.” Your ticket is saved.',[
                    ['Continue to the Delta.',()=>Voyage.open(this)],
                    ['Keep exploring Alexandria.',()=>this.go('bus')],
                    [window.ALEX_PREVIEW?'Choose another journey.':'Return to title.',()=>title(this)]
                ]);
            }
        });
        if(!start)return;
        if(c.f.stage==='arrival'){save(c);AlexPlot.intro(c);}
        else c.toast('Welcome back   /   '+(c.room?place(c.room).name:districts[district(c.x,c.y)]));
    }
    function title(c){
        save(c);AlexSound.stop();Game.keys={};
        if(window.ALEX_PREVIEW)return preview();
        if(window.CAIRO_PREVIEW)return Cairo.preview();
        Game.state='title';Title.sel=0;
    }
    function settle(c){
        if(ctx!==c||Game.state!=='alex'||c.dialog||c.activity)return;
        c.stop=.12;c.near=null;CairoMotion.reset(c);save(c);
    }
    function use(c,n){
        CairoMotion.reset(c);
        if(n.kind==='tram')return panel(c,'tram');
        if(n.kind==='worker')AlexQuarters.talk(c,n.q);
        else if(n.kind==='host')AlexPlot.visit(c,c.room);
        else if(n.kind==='quay')AlexPlot.visit(c,'quay');
        else if(n.kind==='inspect'){
            const p=place(c.room),detail=AlexPress.detail(c,p);
            AlexQuarters.inspect(c,p,()=>{c.note(p.exhibit,detail);c.say(p.exhibit,detail);});
        }else if(n.kind==='water'){
            c.bag.Canteen=1;c.say('A little shade','Fresh bread, a pinch of salt and cold water from the clay jar. You refill your canteen.');
        }else{
            if(n.kind==='door')c.enter(n.p.id);else c.go(c.room);
            Sfx.door();c.shade=.18;
        }
        settle(c);
    }
    function rows(c){
        switch(c.show){
            case 'map':return places.map(p=>p.name);
            case 'tram':return districts;
            case 'settings':return Cairo.settings();
            case 'journal':return [c.goal(),...c.notes];
            case 'press':return AlexPress.pages(c);
            case 'bag':return Object.entries(c.bag).filter(([k,v])=>v>0).map(([k,v])=>k+(v>1?'   × '+v:''));
            default:return ['Resume','City map','Casebook','Field bag','Settings','Save now',window.ALEX_PREVIEW?'Change journey':'Title screen'];
        }
    }
    function panel(c,k){
        CairoMotion.reset(c);c.show=k;c.sel=0;c.page=0;
        const p=c.target();
        if(k==='map')c.sel=max(0,places.indexOf(p)<0?p.d*2:places.indexOf(p));
        if(k==='tram'){
            if(c.pin?.startsWith('tram'))c.pin=c.destination||null;
            c.destination=null;c.sel=c.target().d;
        }
        Sfx.move();
    }
    function menuInput(c,I){
        const k=c.show,items=rows(c),n=items.length,v=+!!I.down-+!!I.up,h=+!!I.right-+!!I.left;
        const reading=k==='journal'||k==='press';
        if(I.menu||I.back||I.phone||k==='map'&&I.map||reading&&I.casebook||k==='bag'&&I.kit){c.show=null;Sfx.back();return;}
        if(reading&&c.bg==='journalist'&&I.tool)return panel(c,k==='journal'?'press':'journal');
        if(k==='journal'&&I.ok&&AlexQuarters.track(c,items[c.sel]))return;
        if(k==='map'&&I.cam&&!c.room)return find(c);
        if(k==='map'||k==='tram'){
            const count=k==='map'?8:4;
            if(v||h){c.sel=(c.sel+h+v*count+n)%n;Sfx.move();}
            if(!I.ok)return;
            c.show=null;
            if(k==='map'){
                const p=places[c.sel];c.pin=p.id;c.toast('Following   /   '+p.name+'    T   Main lead');save(c);return;
            }
            const s=stops[c.sel],start=AlexCity.nearest(c);
            if(c.pin?.startsWith('tram'))c.pin=null;
            if(start===s){c.toast('Already at '+s.name);return;}
            c.pass(c.f.ch3_relay==='crew'?3:4+floor(hypot(s.x-c.x,s.y-c.y)/240));c.x=s.x;c.y=s.y;c.stop=.2;
            c.trip={t:0,to:s,from:start};c.near=null;CairoMotion.stop(c);save(c);
            Sfx.tone(774,.3,'sine',.08,690);return;
        }
        if(v&&n){c.sel=(c.sel+v+n)%n;c.page=0;Sfx.move();}
        if(k==='pause'&&I.ok){
            if(c.sel===6)return title(c);
            if(c.sel===5){if(save(c)){c.toast('Alexandria saved');Sfx.save();}c.show=null;return;}
            return panel(c,[null,'map','journal','bag','settings'][c.sel]);
        }
        if(k==='settings'&&(h||I.ok)){
            const d=items[c.sel],l=d.opts.length;
            Game.setFromIndex(d.key,(Game.setIndex(d.key)+(h||1)+l)%l);Game.saveSettings();
        }
        if(reading&&(h||I.ok))c.page=(c.page+(h||1)+(c.pages||1))%(c.pages||1);
    }
    function find(c){
        c.show=null;
        const s=AlexCity.nearest(c);
        if(!c.pin?.startsWith('tram'))c.destination=c.pin;
        c.pin=s.id;c.toast('Nearest tram   /   '+s.name);
    }
    function update(dt,I){
        const c=ctx;
        AlexSound.tick(c);
        if(c.show)return menuInput(c,I);
        if(c.hold){if(I.phone||I.ok||I.back)c.hold=false;return;}
        c.t+=dt;c.shade=max(0,c.shade-dt);
        if(c.trip){
            c.trip.t+=dt;
            if(c.trip.t>2.7||I.ok||Game.set.motion){c.trip=null;c.notice=0;}
            return;
        }
        if(c.activity){
            if(I.phone){c.hold=true;return;}
            const a=c.activity;
            if(a.kind==='neighbourhood')return VoyageGames.update(a,dt,I);
            if(a.kind==='tomb')return AlexTomb.update(c,dt,I);
            if(a.kind==='dive')return AlexDive.update(c,dt,I);
            if(a.kind==='docket')return AlexPress.update(c,I);
            if(I.back||I.menu)return c.resolve({left:true});
            const stars=a.kind==='stars',n=stars?8:3;
            // The free bearings are an optional independent-ring puzzle.
            // Q snaps the mechanism back onto its original shared axle.
            if(stars&&I.tool){
                a.rings=a.rings?null:[0,5,2];a.rim=0;a.hint=false;a.offset=0;Sfx.tick();
            }
            if(!stars&&I.cam){a.trace=!a.trace;a.hint=false;Sfx.tick();}
            if(a.rings&&(I.up||I.down)){
                a.rim=(a.rim+(I.down?1:2))%3;a.offset=0;a.hint=false;Sfx.move();
            }
            if(I.left||I.right){
                const d=I.left?-1:1;
                if(a.rings)a.rings[a.rim]=(a.rings[a.rim]+d+n)%n;
                else a.pos=(a.pos+d+n)%n;
                a.offset=d;a.hint=false;Sfx.move();
            }else if(a.offset)a.offset*=Math.max(0,1-18*dt);
            if(I.ok){
                if(a.rings?a.rings.every(n=>n===3):a.pos===(stars?3:1))return c.resolve({won:true});
                a.hint=true;Sfx.back();
            }
            return;
        }
        if(c.dialog){
            const next=CairoView.dialogue(null,c,I);
            if(next){c.dialog=null;Sfx.tick();next();settle(c);}
            return;
        }
        if(I.menu||I.phone||I.back)return panel(c,'pause');
        if(I.map)return panel(c,'map');
        if(I.casebook)return panel(c,'journal');
        if(I.kit)return panel(c,'bag');
        if(I.cam&&!c.room)return find(c);
        if(I.track){c.pin=null;c.toast(c.goal().title);}
        c.time+=dt*.5;c.notice=max(0,c.notice-dt);c.near=nearby(c);
        if(c.stop>0){c.stop-=dt;return;}
        if(I.ok&&c.near)return use(c,c.near);
        CairoMotion.move(c,dt,solid);c.near=nearby(c);
        if(c.near&&(Game.keys.up&&c.near.kind==='door'&&c.y-c.near.p.y<6||Game.keys.down&&c.near.kind==='out'&&c.y>=261))use(c,c.near);
    }
    function blur(){AlexSound.stop();if(ctx){CairoMotion.reset(ctx);if(ctx.activity)ctx.hold=true;}}
    function music(){return ctx.activity?.kind==='tomb'||ctx.activity?.kind==='dive'?'shaft':ctx.room?'room':'alex';}
    return {available,open,preview,rows,update,blur,music,invalidate(){cache=null;},get current(){return ctx;}};
})();
