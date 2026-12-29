// Chapter II • The third chair. Store Cairo separately so the player can still
// explore the chapter-one site. Story callbacks never capture a live Giza save.
const Cairo=(()=>{
    const {max,min,hypot,floor,round,abs}=Math;
    const {districts,places,districtAt,stops}=CairoAtlas;
    const place=id=>CairoLocal.byId.get(id)||places.find(o=>o.id===id),dist=id=>districts.find(o=>o.id===id);
    const defaults={quiet:'ghost',legal:'file',deal:'advance',convoy:'roster'};
    const copy=o=>JSON.parse(JSON.stringify(o));
    const slot=()=>Game.SAVE+'_cairo';
    const read=k=>{try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}};
    let ctx,cache=null,inMemory=null,departure=null;
    function available(){
        if(cache===null)cache=!!(read(slot())||read(Game.SAVE)?.story?.flags?.ch1_complete);
        return cache;
    }
    function record(s,bag){
        return copy({...s.flags,clock:s.clock,money:s.money,bag,relations:s.rel,reputation:s.rep,skills:s.skills,debt:s.debt,heat:s.heat,storyFile:s.storyFile});
    }
    function freeze(){
        const s=Game.story;
        if(!s.flags.c1_handoff)s.flags.c1_handoff=record(s,Game.bag);
    }
    function source(d){
        const s=d.story,r=s.flags.c1_handoff?copy(s.flags.c1_handoff):record(s,d.bag);
        r.c1_exit=r.c1_exit||'quiet';
        if(!r.c1_last&&d.bg!=='journalist')r.c1_last=defaults[r.c1_exit];
        const extra=d.bg==='journalist'?(r.c1_exit==='deal'?155:195):d.bg==='fixer'?480:d.bg==='inspector'?70:r.c1_exit==='quiet'?85:55;
        // Saqqara, Port Said and Marsa Tarfa count from Tuesday, the field camp from
        // Wednesday. The early Ministry appointment takes place at 07:00.
        const t=r.clock??1600;
        const depart=d.bg==='inspector'?max(r.c1_exit==='legal'?420:300,t-1440):['fixer','journalist'].includes(d.bg)?max(0,t-1440):t;
        return {name:d.name,gender:d.gender,bg:d.bg,choices:d.choices,egyptian:d.egyptian,
            old:r,f:{stage:'arrival'},money:r.money??0,time:depart+extra,
            bag:{...r.bag,'The Codex':1},notes:[],room:null,layout:81,x:stops[6].x,y:stops[6].y+20,dir:DIR.down,visited:{},pin:null};
    }
    function open(fromCard=false){
        const p=Game.player;
        if(fromCard) departure=source({...p,story:Game.story,bag:Game.bag});
        const d=read(Game.SAVE),next=fromCard?departure:d?.story?.flags?.ch1_complete?source(d):departure;
        const save=inMemory||read(slot());
        if(!save&&!next){cache=false;return;}
        cache=true;
        if(!save)return launch(next);
        const same=next&&save.name===next.name&&save.bg===next.bg&&JSON.stringify(save.old)===JSON.stringify(next.old);
        if(!next||same)return launch(save);
        launch(save,false);
        ctx.say('Two departures','Your chapter one save has a different departure. Starting from it will replace your Cairo progress.',[
            ['Resume Cairo with '+save.name+'.',()=>launch(save)],
            ['Start Cairo from '+next.name+'’s departure.',()=>launch(next)]
        ]);
    }
    // The standalone chapter sampler uses its own local-storage namespace.
    function preview(){
        const save=inMemory||read(slot());
        const opts=['Quarry road  /  Leave quietly','Quarry road  /  Radio warning','Ministry  /  Open a case','Ministry  /  Private custody','Foundation  /  Take the advance','Foundation  /  Keep the receipt','Crew  /  Publish names','Crew  /  Protect names'];
        const demo=i=>{
            const kind=Object.keys(defaults)[i>>1],last=Object.keys(C1A_LAST)[i];
            const flags={ch1_complete:true,c1_exit:kind,c1_last:last,codex:true,payroll:i%2?'paid':'confronted',
                ...(i%2?{seat_copy:i%4===1?'hana':'private',salon_visit:true,lena_log:'hana',route_plate:'crew'}:{freight_copy:i%4===0?'times':'amount',manifest_visit:true,farouk_plate:true})};
            return source({name:'Noor',bg:'archaeologist',gender:'f',choices:CHOICES_F,bag:{'Miriam’s notebook':1},
                story:{flags,money:i===4?14000:2200,clock:1690,rep:{},rel:{}}});
        };
        launch(demo(0),false);
        const routes=()=>ctx.say('Chapter II    /    The Third Chair','Choose how Noor left Giza. These sample departures use a separate save. Your full game stays intact.',[
            ...(save?[['Continue Cairo  /  '+save.name,()=>launch(save)]]:[]),
            ...opts.map((name,i)=>[name,()=>save?ctx.say('New departure','Replace this preview’s Cairo save?', [['Start this route.',()=>launch(demo(i))],['Keep my save.',routes]]):launch(demo(i))])
        ]);
        routes();
    }
    function snapshot(c){
        const d={};
        for(const k of ['name','gender','bg','choices','egyptian','old','f','money','time','bag','notes','room','x','y','dir','visited','pin','taxiPin','streetPin','layout','handoff','watch'])d[k]=c[k];
        return copy(d);
    }
    function save(c){
        inMemory=snapshot(c);
        Alex.invalidate();
        try{localStorage.setItem(slot(),JSON.stringify(inMemory));c.unsaved=false;Expeditions.saved(2);return true;}
        catch(e){c.unsaved=true;return false;}
    }
    function launch(data,start=true){
        CairoSound.stop();Game.state='cairo';Game.keys={};Game.I={};Game.fade=null;EndCard.open=false;Menu.open=false;
        GizaWeather.sound(0,false);
        const c=ctx=Object.assign(copy(data),{
            t:0,steps:0,blink:0,speed:0,anim:0,stop:0,near:null,show:null,dialog:null,notice:0,film:null,mode:null,
            sheet:personSheet(lookFromChoices(data.choices||(data.gender==='f'?CHOICES_F:CHOICES_M),data.gender)),
            districts,places,place,dist,here(){return this.room?dist(place(this.room).district):districtAt(this.x,this.y);},
            goal(){return CairoPlot.goal(this);}, target(){return place(this.pin||this.goal().id);},
            pay(n){if(n<0||this.money<n)return false;this.money-=n;return true;},
            earn(n){this.money+=n;},
            pass(n){this.time+=n;},
            until(d,h,m=0){this.time=max(this.time,1440*d+60*h+m);},
            rel(id,n){const k='rel_'+id;this.f[k]=(this.f[k]??this.old.relations?.[id]??0)+n;},
            note(title,body){this.notes=this.notes.filter(n=>n.title!==title);this.notes.unshift({title,body});this.toast('Journal   •   '+title);},
            localNote(kind,title,body){
                const p=place('local_'+kind);
                this.note(title,body+'\n\n'+p.name+'   /   '+dist(p.district).name);
                this.notes[0].track=p.id;
                this.toast('J   Casebook    •    T   Pin '+p.name);
            },
            toast(s){this.message=s;this.notice=3.2;},
            go(id){CairoMotion.stop(this);const p=place(id);this.taxiPin=null;this.room=null;this.x=p.x;this.y=p.y+36;this.dir=DIR.up;this.speed=0;this.stop=.15;},
            autosave(){return save(this);},
            say(who,text,next){
                this.dialog={who,text,next,sel:0,offset:0};CairoMotion.reset(this);
            },
            seq(lines,done){let i=0;const advance=()=>i<lines.length?this.say(...lines[i++],advance):done?.();advance();},
            play(kind,done){
                this.mode=kind;
                CairoGames.start(kind,this,(...args)=>{this.mode=null;done(...args);settle(this);});
            },
            finish(){
                CairoWatch.retire(this);this.f.ch2_complete=true;this.f.stage='done';this.pin=null;this.taxiPin=null;this.streetPin=null;
                // Revisit time and extra errands must never rewrite the departure.
                this.handoff=copy({flags:this.f,clock:this.time,money:this.money,bag:this.bag,chapter1:this.old});
                this.film='farewell';this.autosave();Sfx.save();
                this.say('End of Chapter II    /    The Third Chair','Your departure is recorded. You can return to Cairo later without changing the account you sent ahead.',[
                    ['Continue to Alexandria.',()=>Alex.open(this)],
                    ['Keep exploring Cairo.',()=>{this.film=null;this.go('train');}],
                    [window.CAIRO_PREVIEW?'Return to departures.':'Return to the title.',()=>title(this)]
                ]);
            }
        });
        CairoAtlas.migrate(c);CairoWatch.restore(c);
        if(!start)return;
        if(c.f.stage==='arrival'){
            c.film='arrival';save(c);CairoPlot.start(c);
        }else c.toast('Welcome back   •   '+c.here().name);
    }
    function settle(c){
        if(c!==ctx||c.dialog||c.mode||Game.state!=='cairo')return;
        c.film=null;c.stop=.12;c.speed=0;
        CairoCorners.settle(c);
        if(c.room&&c.pin===c.room&&!c.streetPin)c.pin=null;
        save(c);
    }
    function title(c){
        save(c);CairoSound.stop();Game.keys={};
        if(window.CAIRO_PREVIEW)return preview();
        Game.state='title';Title.sel=0;
    }
    function interact(c,id){
        const local=CairoLocal.byId.get(id);
        if(local)CairoLocal.script(local).visit(c,local.kind);
        else if(id==='train'&&c.handoff){
            c.say('The northbound platform','Your original ticket is on file. The copy you left with Bishoy stays in Cairo.',[
                ['Travel to Alexandria.',()=>Alex.open(c)],['Stay in Cairo.',()=>{}]
            ]);
        }else if(!CairoPlot.interact(id,c)&&!CairoLeads.interact(id,c)){
            const [title,s]=CairoExhibits[id];
            c.say(title,s);
        }
        settle(c);
    }
    function nearby(c){
        if(c.room){
            if(hypot(c.x-240,c.y-147)<45)return {kind:'talk',label:host(c),id:c.room};
            if(CairoLocal.byId.has(c.room)&&hypot(c.x-388,c.y-190)<47)return {kind:'refresh',label:'Tea and water'};
            if(c.room==='roof'&&hypot(c.x-388,c.y-190)<47)return {kind:'breakfast',label:'Bread and water'};
            if(hypot(c.x-92,c.y-190)<47)return {kind:'look',label:CairoLocal.exhibit(c.room)[0],id:c.room};
            if(abs(c.x-240)<43&&c.y>=239)return {kind:'exit',label:'Outside'};
        }else{
            const s=stops[districts.indexOf(c.here())];
            if(hypot(c.x-s.x,c.y-s.y)<63)return {kind:'taxi',label:'Ride with Joe'};
            for(const p of places)if(abs(c.x-p.x)<36&&c.y>=p.y&&c.y<p.y+53)return {kind:'door',label:p.name,id:p.id};
            return CairoLocal.nearby(c)||CairoCorners.nearby(c)||CairoWatch.nearby(c)||CairoEvents.nearby(c);
        }
        return null;
    }
    function host(c){
        const id=c.room,active=(c.goal().options||[c.goal().id]).includes(id);
        return active&&({cafe:'Father Bishoy',museum:'Dr. Amira Sayed',police:'Col. Radwan',gebali:'Hagg Mahmoud',villa:'Vasse'})[id]||place(id).who;
    }
    function use(c,n){
        CairoMotion.reset(c);
        if(n.kind==='event'||n.kind==='watch'){
            if(n.kind==='watch')CairoWatch.use(c,n.id);
            else CairoEvents.use(c,n.id);
            return settle(c);
        }
        if(n.kind==='talk')return interact(c,n.id);
        if(n.kind==='taxi')return panel(c,'taxi');
        if(n.kind==='corner'||n.kind==='trace'){
            if(n.kind==='corner')CairoCorners.use(c,n.id);
            else CairoInk.use(c,n.id);
            return settle(c);
        }
        if(n.kind==='refresh'){
            c.bag.Canteen=1;
            c.say(Cairo.host(c),'“Take a minute. The tea is still hot.” You refill your canteen from the cool clay jar.');
            return;
        }
        if(n.kind==='breakfast'){
            const options=[['Fill your canteen.',()=>{
                c.bag.Canteen=1;c.f.ch2_water=true;
                c.say('Umm Hassan','“Let it run a little. The pipe goes across the roof.” The water goes from hot to cold in your hand.');
            }]];
            if(c.f.ch2_breakfast!==floor(c.time/1440))options.push(['Share breakfast   /   15 min',()=>{
                const lines=['“Do you know how we get a table at El-Fishawy when it’s full? Bring your own chair.”',
                    '“Joe used to drive a blue car. Ask him why the doors are still blue on the inside.”',
                    '“The priest always pays for three. He says someone usually turns up.”'];
                const day=floor(c.time/1440);c.f.ch2_breakfast=day;c.pass(15);
                c.say('Umm Hassan','She splits a round of bread and passes you the bowl of beans. '+lines[day%lines.length]);
            }]);
            options.push(['Leave the tray.',()=>{}]);
            return c.say('The roof','A clay water jar sweats in the shade. A cloth covers the bread.',options);
        }
        if(n.kind==='look'){
            const [title,s]=CairoLocal.exhibit(n.id);
            if(!c.visited[n.id+'#']){c.visited[n.id+'#']=true;c.note(title,s);}
            return c.say(title,s);
        }
        if(n.kind==='door'){
            CairoWatch.door(c,n.id);CairoMotion.stop(c);
            c.room=n.id;c.taxiPin=null;c.visited[n.id]=true;c.x=240;c.y=240;c.dir=DIR.up;
            if(c.pin===n.id&&!c.streetPin)c.pin=null;
        }else{c.go(c.room);c.dir=DIR.down;}
        c.stop=.22;c.shade=.22;c.near=null;Sfx.door();save(c);
    }
    function solid(c,x,y){
        if(c.room)return x<32||x>448||y<105||y>264||hypot(x-240,y-147)<15||
            CairoRooms.blocks(c.room).some(([u,v,w,h])=>x>u-5&&x<u+w+5&&y>v-2&&y<v+h+2);
        return CairoAtlas.solid(x,y);
    }
    function findTaxi(c){
        c.show=null;c.speed=0;
        const nearest=CairoRoute.nearest(c);
        c.taxiPin=nearest.id;
        c.toast('Taxi rank   •   '+dist(nearest.district).name+'     T   Return to goal');
    }
    function walk(c,dt,I){
        c.near=nearby(c);
        if(c.stop>0){c.stop-=dt;CairoMotion.reset(c);return;}
        if(I.ok&&c.near)return use(c,c.near);
        const dy=Number(!!Game.keys.down)-Number(!!Game.keys.up);
        CairoMotion.move(c,dt,solid);
        c.near=nearby(c);
        if(c.near&&((dy<0&&c.near.kind==='door'&&c.y-place(c.near.id).y<5)||
            (dy>0&&c.near.kind==='exit'&&c.y>261)))return use(c,c.near);
    }
    function panel(c,key){
        CairoMotion.reset(c);c.show=key;c.sel=0;c.page=0;c.pressFile=false;
        if(key==='map'||key==='taxi'){
            const p=c.target();
            c.col=districts.indexOf(dist(p.district));c.local=!!p.kind;
            c.sel=c.local?p.index%6:places.indexOf(p)%4;
        }
        Sfx.move();
    }
    const settings=()=>Menu.SETTINGS.filter(s=>['run','zoom','volume','music','names','motion','depth','weather'].includes(s.key)).concat({key:'questLines',label:'Quest lines',opts:['Off','Maps only','On']});
    const menu=()=>['Resume','City map','Casebook','Field bag','Settings','Save now',window.CAIRO_PREVIEW?'Change departure':'Title screen'];
    function menuInput(c,I){
        const key=c.show;
        if(key==='journal'&&I.tool&&c.bg==='journalist'){
            c.pressFile=!c.pressFile;c.sel=0;c.page=0;Sfx.move();return;
        }
        if(key==='journal'&&I.track){
            const page=CairoView.pages(c)[c.sel];
            if(page.track)return CairoCorners.follow(c,page);
        }
        if((key==='map'||key==='taxi')&&I.tool){
            c.local=!c.local;c.sel=0;Sfx.move();return;
        }
        if(key==='map'&&I.casebook&&c.f.street_map==='wall')return CairoInk.guest(c);
        if(key==='taxi'&&I.casebook&&c.f.street_map==='cab')return CairoInk.suggest(c);
        if(key==='map'&&I.cam&&!c.room)return findTaxi(c);
        if(I.back||I.menu||I.phone||(I.map&&key==='map')||(I.casebook&&key==='journal')||(I.kit&&key==='bag')){
            c.show=null;Sfx.back();return;
        }
        const n=(I.right?1:0)-(I.left?1:0),v=(I.down?1:0)-(I.up?1:0);
        if(n||v)Sfx.move();
        if(key==='map'||key==='taxi'){
            const count=c.local?6:4;
            c.col=(c.col+n+8)%8;c.sel=(c.sel+v+count)%count;
            if(!I.ok)return;
            const p=CairoLocal.selected(c);
            c.streetPin=(key==='taxi'&&c.streetPin===p.id)?p.id:null;
            c.pin=!c.streetPin&&p.id===c.goal().id?null:p.id;c.taxiPin=null;c.show=null;
            if(key==='map'){c.toast('Following   •   '+p.name);return;}
            if(hypot(c.x-p.x,c.y-p.y)<86)return c.toast('Already here   •   '+p.name);
            // Commit the arrival before showing the journey. A reload mid-
            // ride is safe, and skipping costs exactly the same story time.
            CairoWatch.ride(c,p);
            c.trip=CairoTravel.start(c,p);
            c.pass(c.trip.minutes);c.go(p.id);c.near=null;
            save(c);Sfx.tone(65,.9,'triangle',.08,153);return;
        }
        const rows=key==='pause'?menu():key==='settings'?settings():CairoView.pages(c);
        if(v){c.sel=(c.sel+rows.length+v)%rows.length;c.page=0;}
        if(key==='pause'){
            if(!I.ok)return;
            if(c.sel===6)return title(c);
            if(c.sel===5){if(save(c)){c.toast('Cairo saved');Sfx.save();}}
            return panel(c,[null,'map','journal','bag','settings'][c.sel]||null);
        }
        if(key==='settings'){
            const d=rows[c.sel],len=d.opts.length;
            if(n||I.ok){Game.setFromIndex(d.key,(Game.setIndex(d.key)+(n||1)+len)%len);Game.saveSettings();}
        }else if(n||I.ok)c.page=max(0,min(c.page+(n||1),c.maxPage||0));
    }
    function update(dt,I){
        const c=ctx;
        CairoSound.tick(c,dt);
        if(c.show)return menuInput(c,I);
        if(c.trip){
            c.t+=dt;c.trip.t+=dt;CairoStreets.update(c,dt);
            if(c.trip.t>=c.trip.duration||I.ok||Game.set.motion){
                c.trip=null;c.shade=.18;c.stop=.14;c.notice=0;CairoWatch.arrive(c);
            }
            return;
        }
        if(c.mode&&I.phone){c.hold=!c.hold;return;}
        if(c.hold)return;
        c.t+=dt;c.shade=max(0,(c.shade||0)-dt);
        if(c.mode)return CairoGames.update(dt,I,Game.keys);
        if(c.dialog){
            const next=CairoView.dialogue(null,c,I);
            if(next){c.dialog=null;Sfx.tick();next();settle(c);}
            return;
        }
        if(I.phone&&!c.room&&c.f.ch2_engine)return panel(c,'taxi');
        if(I.menu||I.back||I.phone)return panel(c,'pause');
        if(I.map)return panel(c,'map');
        if(I.casebook)return panel(c,'journal');
        if(I.kit)return panel(c,'bag');
        if(I.cam&&!c.room)return findTaxi(c);
        if(I.track){c.streetPin=null;c.taxiPin=null;c.pin=null;c.toast(c.goal().text);}
        c.notice=max(0,c.notice-dt);
        c.time+=dt*.5;
        walk(c,dt,I);
        if(!c.room&&!c.dialog&&!c.show&&!c.mode&&!c.film&&!c.trip){
            CairoAir.update(c,dt);
            CairoStreets.update(c,dt);
            CairoWatch.update(c,dt);
            CairoEvents.update(c,dt);
        }
    }
    function music(){
        if(ctx.mode==='chase')return 'camp';
        if(ctx.mode==='dance')return null;
        if(ctx.room&&!['roof','gate','wedding','dock'].includes(ctx.room))return 'room';
        const hour=ctx.time%1440/60;
        return hour<5||hour>19?'night':'cairo';
    }
    return {freeze,open,preview,available,revisit(){const d=inMemory||read(slot());if(d)launch(d);},update,draw:g=>CairoView.draw(g,ctx),music,solid,host,nearby,menu,settings,
        get current(){return ctx;},invalidate(){cache=null;},
        switchSlot(){inMemory=departure=cache=ctx=null;}};
})();
