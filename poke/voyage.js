// Chapters IV–XIV. Each location references the same traveller and the same set
// of decisions. Save only data. Rebuild all speakers, choices and map geometry
// after loading. The original Alexandria ticket never changes on a return trip.
const Voyage=(()=>{
    const {min,max,round,floor,hypot,abs}=Math,chapters={},memory=new Map();
    const fields='name bg gender choices egyptian origin ch route next x y dir room inset f money bag time notes progress visited pin pinLead booked xp rideCount gallery ending report'.split(' ');
    const roman=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV'];
    const value=(a,c)=>typeof a==='function'?a(c):a;
    const text=(a,c)=>String(value(a,c)??'').replace(/#/g,c.name);
    const copy=x=>JSON.parse(JSON.stringify(x));
    const add=(num,def)=>{chapters[num]=def;};
    const slot=(suffix='')=>Game.SAVE+'_road'+suffix;
    const stored=(key='')=>{
        const k=slot(key);
        if(memory.has(k))return memory.get(k);
        try{const d=JSON.parse(localStorage.getItem(k)); if(d)memory.set(k,d);return d;}catch(e){return null;}
    };
    function write(key,d){
        const k=slot(key),s=JSON.stringify(d);
        memory.set(k,JSON.parse(s));
        try{localStorage.setItem(k,s);return true;}catch(e){return false;}
    }
    function record(c){
        const d={};for(const k of fields)d[k]=c[k];return d;
    }
    function save(c){
        c.unsaved=!write('',record(c));c.autosave=c.t;
        if(!c.unsaved&&typeof Expeditions!=='undefined')Expeditions.saved(c.ch);
        return !c.unsaved;
    }
    function history(c){
        const h=stored('_history')||[],r=c.f;
        const card={name:c.name,bg:c.bg,ch:r.bc3_library,book:r.ch14_book,xp:c.xp,tally:c.report};
        write('_history',[card,...h].slice(0,24));
    }
    function available(){return !!stored();}
    function label(){const d=stored();return d?.ending?(d.f.roam?'RETURN VISIT':'EPILOGUE'):d?'CHAPTER '+roman[d.ch]:'THE DELTA';}
    function title(c){AlexSound.stop();save(c);Game.state='title';Title.sel=0;Game.keys={};Game.I={};}
    const levels=['Untrained','Learner','Practised','Skilled','Expert','Master'];
    function affinity(c,id,n){
        if(n!==undefined)c.f[id]=max(-100,min(100,(c.f[id]||0)+n));
        return c.f[id]||0;
    }
    function claim(c){
        const f=c.f;
        if(!f.bc2_book_opened||'claimed'in f)return f.claimed||null;
        const eligible={amira:!f.amira_left,youssef:!['jailed','arrested','left','estranged'].includes(f.youssef_state),
            lena:f.lena_defected,nour:f.ch11_nour,miriam:['saved','keeper'].includes(f.miriam_state),ibrahim:f.ibrahim_fate==='apprentice'};
        const score=k=>c.rel(k)*4+(f['rom_'+k]?2:0)+(k==='youssef'?1:0);
        f.claimed=Object.keys(eligible).filter(k=>eligible[k]&&c.rel(k)>=20).sort((a,b)=>score(b)-score(a))[0]||null;
        return f.claimed;
    }
    function pledges(c){
        const f=c.f,r=[];
        if(f.ch4_mahrous||f.ch10_qufti_copy)r.push('field');
        if(f.ch11_philae==='museum'||f.ch12_memory||f.ch12_left_in_place)r.push('river');
        if(!f.amira_left&&c.rel('amira')>=50||!f.bishoy_left&&c.rel('bishoy')>=50)r.push('readers');
        return r;
    }
    function inherit(){
        const last=stored('_history')?.[0];
        if(!last||last.bg===Game.player.bg)return;
        const xp=skillsState();
        for(const [key,n] of Object.entries(last.xp||{}))xp[key]=max(xp[key]||0,floor(n/2));
    }
    function initial(d){
        const h=copy(d.handoff),two=h.chapter2||{},one=two.chapter1||{};
        const f={...one,...two.flags,...h.flags};
        for(const [names,prefix] of [[one.relations,'rel_'],[one.reputation,'rep_']])
            for(const [k,v] of Object.entries(names||{}))if(f[prefix+k]===undefined)f[prefix+k]=v;
        delete f.stage;f.heat=f.heat||0;
        const notes=[{title:'On the road',body:'M opens the region map. Select a place and press C for a ride, or E to pin its name to the compass. T points you back to the main story. J opens the casebook. Mint diamonds mark new stories inside. Lanterns mark workshops under striped awnings, left of the main doors. C on foot takes a photograph. Q helps with a field activity. Esc opens the travel ledger through the pause menu.'}];
        for(const entry of d.notes||[])if(entry.title&&entry.body)notes.push({title:entry.title,body:entry.body,ch:3});
        for(const list of [f.ch3_story,f.ch2_story,f.storyFile])for(const e of list||[])notes.push({title:e.title,body:e.text||e.body||''});
        return {name:d.name,bg:d.bg,gender:d.gender,choices:d.choices,egyptian:d.egyptian,origin:h,
            ch:4,route:[4],next:5,progress:{},time:(h.clock??4800)+165,room:null,dir:DIR.down,
            visited:{},money:h.money??0,bag:{...h.bag},xp:{...one.skills},notes,f,rideCount:0,gallery:[]};
    }
    let ctx;
    function definition(c,num=c.ch){
        const d=chapters[num];
        return num===13&&c.f.ch13_bypass&&d.alternate?{...d,...d.alternate}:d;
    }
    function setup(c){
        c.def=definition(c);
        c.progress[c.ch]=c.progress[c.ch]||{main:0,sides:{},seen:[],found:[]};
        c.local=c.progress[c.ch];
        c.places=c.def.places.map(([id,name,kind,who,exhibit,detail,talk,open,locked],i)=>{
            const [x,y]=VoyageArt.layout(c.ch,i);
            return {i,id,name,kind,who,exhibit,detail,talk,open,locked,x,y,d:i>>2};
        });
        c.blocks=VoyageArt.blocks(c).slice();
        c.finds=VoyageFinds.locate(c);
        c.cacheInside=null;
        c.near=null;c.frame=null;c.stop=0;c.stride=null;
        if(c.room&&!c.place(c.room))c.room=null;
        if(c.inset&&(!c.room||!Crossings.info(c,c.place(c.room)))){c.inset=false;go(c,c.places[0].id);}
        if(c.x==null)go(c,c.places[0].id);
        sync(c);
    }
    function launch(data,start=false,saveNow=true){
        AlexSound.stop();CairoSound.stop();GizaWeather.sound(0,false);
        Game.keys={};Game.I={};Game.fade=null;Menu.open=false;EndCard.open=false;Game.state='voyage';
        const c=ctx=Object.assign(copy(data),{
            t:0,anim:0,steps:0,speed:0,notice:0,shade:0,autosave:0,stop:0,
            sheet:personSheet(lookFromChoices(data.choices||(data.gender==='f'?CHOICES_F:CHOICES_M),data.gender)),
            place(id){return this.places.find(p=>p.id===id);},
            hour(){return this.time%1440/60;},pass(n){this.time+=n;},
            skill(k){return SKILL_XP.filter(v=>(this.xp[k]||0)>=v).length-1;},
            train(k,n){this.xp[k]=min(1000,(this.xp[k]||0)+n);},
            rel(k,n){return affinity(this,'rel_'+k,n);},rep(k,n){return affinity(this,'rep_'+k,n);},
            claim(){return claim(this);},pledges(){return pledges(this);},
            has(k){return (this.bag[k]||0)>0;},give(k,n=1){this.bag[k]=max(0,(this.bag[k]||0)+n);},
            done(k,ch=this.ch){return this.progress[ch]?.sides[k]===-1;},
            note(title,body){this.notes=this.notes.filter(e=>e.title!==title);this.notes.unshift({title,body,ch:this.ch});},
            toast(s){this.message=s;this.notice=3.5;},
            say(who,line,next,opts){return say(this,who,line,next,opts);},
            goal(){return goal(this);},target(){return this.place(this.pin||goal(this)?.at);},
            go(id){return go(this,id);},enter(id){return enter(this,this.place(id));},save(){return save(this);}
        });
        setup(c);
        if(saveNow)save(c);
        if(c.ending&&!c.f.roam)return finish(c,true);
        if(start)intro(c);else if(c.booked)departure(c);
        else if(saveNow)c.toast('Welcome back, '+c.name+'.');
        return c;
    }
    function open(from){
        const d=stored();
        if(!from)return d?launch(d):null;
        const next=initial(from);
        if(!d)return launch(next,true);
        if(from.name===d.name&&from.bg===d.bg&&JSON.stringify(from.handoff)===JSON.stringify(d.origin))return launch(d);
        const c=launch(next,false,false);
        say(c,'Two tickets','The seat for '+d.name+' is still on file in '+definition(d).title+'. Starting this trip will replace that road save.',[
            ['Resume the earlier trip.',()=>launch(d)],
            ['Leave with this Alexandria ticket.',()=>launch(next,true)]],{mandatory:true});
    }
    function sync(c,acted=null){
        const p=c.local,d=c.def;
        if(!p.complete){
            while(p.main<d.main.length&&d.main[p.main].when&&!d.main[p.main].when(c))p.main++;
        }
        for(const q of d.sides){
            let i=p.sides[q.id];if(i===undefined||i<0)continue;
            const site=c.place(value(q.steps[i]?.at,c));
            if(c.ch===14&&c.f.descended&&site&&site.i<4){
                // Keep the uncompleted lead in the surface checkpoint only.
                delete p.sides[q.id];continue;
            }
            while(i<q.steps.length&&q.steps[i].when&&!q.steps[i].when(c))i++;
            // A missed window is different from finishing a story. Never
            // count an unrelated action as doing someone's last favour.
            const closed=i===q.steps.length&&q.id!==acted;
            if(closed&&c.pinLead===q.id)c.pin=c.pinLead=null;
            p.sides[q.id]=i<q.steps.length?i:closed?-2:-1;
        }
    }
    function current(c){return !c.local.complete&&c.def.main[c.local.main]||null;}
    function goal(c){
        const s=current(c);
        if(!s)return null;
        return {at:value(s.at,c),title:text(s.goal,c),spot:s.spot||'person',step:s};
    }
    function leads(c,p,spot,all=false){
        const arr=[],s=current(c),ok=st=>all||value(st.at,c)===p.id&&(st.spot||'person')===spot;
        if(s&&ok(s))arr.push({step:s,main:true,i:c.local.main,title:text(s.goal,c)});
        for(const q of c.def.sides){
            const i=c.local.sides[q.id];
            if(i<0||i===undefined&&all)continue;
            const t=q.steps[i||0];
            if(!t||t.when&&!t.when(c)||!ok(t))continue;
            arr.push({step:t,q,i:i||0,title:text(q.title,c),new:i===undefined});
        }
        return arr;
    }
    function isOpen(c,p){
        if(c.f.bound&&p.id!=='watch')return false;
        if(c.ch===14&&!!c.f.descended!==(p.i>=4))return false;
        if(c.ch===11&&p.id==='nour'&&c.f.claimed==='nour'&&(c.f.claim_lost||c.f.ch13_missing))return false;
        return !p.open||!!value(p.open,c);
    }
    function intro(c){
        c.banner=true;const [who,line]=c.def.intro;
        say(c,who,line,()=>{c.banner=false;c.stop=.16;save(c);},{mandatory:true});
    }
    function travel(c,num,fresh){
        if(fresh){
            if(c.ch===13)c.f.ch13_column_pledges=pledges(c);
            c.route.push(num);
        }
        c.ch=num;c.next=num===6?8:num===11?13:num+1;c.booked=false;
        c.inset=false;c.room=c.pin=c.pinLead=c.show=c.x=c.y=null;
        c.pass(100+abs(num-c.route[c.route.length-2]||1)*29);
        setup(c);save(c);
        if(fresh)intro(c);else c.toast(c.def.title+'   /   Return visit');
    }
    function departure(c){
        if(c.ch===14)return finish(c);
        const d=definition(c,c.next);
        say(c,'Onward   /   '+c.def.title,'Your place is held. You can return to the places you visited from the travel ledger. People who have left may be gone for good.',[
            ['Leave for '+d.title+'.',()=>{c.local.complete=true;c.local.pending=false;travel(c,c.next,true);}],
            ['Stay a little longer.',()=>{c.booked=true;save(c);}]
        ]);
    }
    function say(c,who,line,next,opts={}){
        CairoMotion.reset(c);
        const rows=Txt.wrap(text(line,c),428),pages=[];
        let chunk=[];
        for(const row of rows){
            if(!row&&!chunk.length)continue;
            chunk.push(row);
            if(chunk.length===4){pages.push(chunk);chunk=[];}
        }
        if(chunk.length||!pages.length)pages.push(chunk);
        c.dialog={who:text(who,c),text:text(line,c),pages,page:0,sel:0,next,opts};
    }
    function readReply(c,reply,who,next){
        let r=value(reply,c);
        if(!r)return next();
        if(Array.isArray(r))return say(c,r[0],r[1],next,{mandatory:true});
        return say(c,who,r,next,{mandatory:true});
    }
    function choices(c,s){
        const opts=s.options?value(s.options,c):[[s.verb||'Continue.',s.do,s.after,null,s.game]];
        const available=opts.filter(o=>o&&(!o[3]||value(o[3],c)));
        return typeof Crossings==='undefined'?available:Crossings.assists(c,s,available);
    }
    function select(c,l,option){
        const s=l.step,p=c.place(value(s.at,c)),who=s.who||(s.spot==='exhibit'?p.exhibit:p.who);
        const act=()=>{
            // Only the selected, still-current action can commit a consequence.
            if(l.main?c.local.main!==l.i:(c.local.sides[l.q.id]??0)!==l.i)return;
            const name=text(who,c),before=c.money;
            if(s.checkpoint)write('_cage',record(c));
            if(option[1])option[1](c);
            if(s.commit)s.commit(c);
            c.money=max(0,c.money);c.pass(5);
            if(s.note)c.note(text(s.goal,c),text(s.note,c));
            if(l.main){c.local.main++;c.pin=c.pinLead=null;}
            else c.local.sides[l.q.id]=l.i+1;
            sync(c,l.q?.id);
            if(!l.main){
                if(c.done(l.q.id)){
                    c.pin=c.pinLead=null;c.note(l.title,text(s.goal,c)+'\n'+text(option[0],c));
                    c.toast(l.title+'   /   Complete');
                }else{
                    const nxt=l.q.steps[c.local.sides[l.q.id]];
                    c.pin=value(nxt.at,c);c.pinLead=l.q.id;c.toast('Following   /   '+l.title);
                }
            }
            if(c.money!==before)c.toast((c.money>before?'+':'−')+abs(c.money-before).toLocaleString('en')+' EGP');
            const done=l.main&&!current(c)&&!c.local.complete;
            if(done)c.booked=true;
            if(s.jump)go(c,value(s.jump,c));
            save(c);
            readReply(c,option[2],name,()=>{
                c.stop=.12;save(c);
                if(done)departure(c);
            });
        };
        const game=value(option[4],c);
        if(game)return VoyageGames.start(c,game,act,()=>scene(c,l));
        act();
    }
    function scene(c,l){
        const s=l.step,p=c.place(value(s.at,c)),opts=choices(c,s);
        const who=s.who||(s.spot==='exhibit'?p.exhibit:p.who);
        const run=o=>select(c,l,o);
        const pick=opts.map(o=>[text(o[0],c),()=>run(o)]);
        if(!pick.length)pick.push(['Come back later.',()=>{}]);
        const next=(!s.options&&!s.verb&&!s.game)?()=>run(opts[0]):pick;
        say(c,who,s.text,next,{lead:l,title:l.main?'Main story':l.title});
    }
    function dialog(c,I){
        const d=c.dialog,opts=Array.isArray(d.next)?d.next:null;
        if(I.left&&d.page>0){d.page--;return;}
        if(I.back&&!d.opts.mandatory){c.dialog=null;c.stop=.14;return;}
        if(d.page<d.pages.length-1){if(I.ok||I.right)d.page++;return;}
        if(opts){
            if(I.up||I.down)d.sel=(d.sel+opts.length+(I.up?-1:1))%opts.length;
        }
        if(!I.ok)return;
        c.dialog=null;c.stop=.1;
        if(opts)opts[d.sel][1]();else d.next?.();
    }
    function finish(c,replay=false){
        if(!c.ending){
            if(c.f.bc3_library==='burn'||c.f.bc3_library==='sell'&&!c.f.takeover)c.f.rom_amira=false;
            for(const item of ['Sealed cedar box','Book of Thoth']){
                if(c.bag[item]&&!(item==='Book of Thoth'&&c.f.ch14_book==='read'))delete c.bag[item];
            }
            c.booked=false;c.local.complete=true;c.ending=c.f.bc3_library;
            c.report=VoyageFinal.report(c);history(c);save(c);
        }
        c.credits={index:0,t:0};c.show=c.dialog=null;
        return c;
    }
    function restore(c){
        const b=stored('_cage');
        if(!b||b.name!==c.name||b.bg!==c.bg||JSON.stringify(b.origin)!==JSON.stringify(c.origin))return;
        return launch(b);
    }
    function after(c){
        const opt=[];
        if(!c.f.bound&&!c.f.player_lost)opt.push(['Return to the road.',()=>{c.f.roam=true;travel(c,4,false);}]);
        if(stored('_cage')?.name===c.name)opt.push(['Load the save before the descent.',()=>restore(c)]);
        opt.push(['Read the epilogue again.',()=>finish(c,true)],['Return to title.',()=>title(c)]);
        say(c,'The Codex of Giza','Your ending is recorded. Loading the descent save keeps this account in Past journeys. A new game with a different background carries over half your skill XP.',opt,{mandatory:true});
    }
    function creditInput(c,I,dt){
        const b=c.credits;
        b.t+=dt;
        if(I.left||I.up){b.index=max(0,b.index-1);b.t=0;}
        if(I.ok||I.right||I.down){b.index++;b.t=0;}
        if(I.back||b.index>=(b.archive||c.report).length){c.credits=null;if(b.archive)panel(c,"history");else after(c);}
    }
    function points(c){
        if(c.inset)return c.cacheInside||(c.cacheInside=Crossings.points(c));
        if(!c.cacheInside){
            const p=c.place(c.room);
            c.cacheInside={...VoyageArt.inside(c,p),boxes:VoyageArt.furniture(c,p)};
        }
        return c.cacheInside;
    }
    const inBox=(x,y,b)=>x>b[0]-5&&x<b[0]+b[2]+5&&y>b[1]-2&&y<b[1]+b[3]+2;
    function solid(c,x,y){
        if(c.room){
            const a=points(c);
            return x<24||x>456||y<104||y>265||hypot(x-a.person[0],y-a.person[1])<12||a.boxes.some(b=>inBox(x,y,b));
        }
        if(x<24||x>4176||y<216||y>2208)return true;
        if(c.ch===14&&!!c.f.descended===(x<2100&&y<1110))return true;
        return c.blocks.some(b=>inBox(x,y,b));
    }
    function go(c,id){
        const p=c.place(id);c.inset=false;c.room=null;c.cacheInside=null;c.x=p.x;c.y=p.y+32;c.dir=DIR.down;
        CairoMotion.stop(c);c.stop=.12;c.near=null;c.shade=.16;
    }
    function enter(c,p){
        if(!canRide(c,p))return say(c,p.name,p.locked||'The door is bolted. Nobody answers.');
        c.inset=false;c.room=p.id;c.cacheInside=null;c.x=240;c.y=238;c.dir=DIR.up;c.near=null;c.shade=.15;
        if(!c.local.seen.includes(p.id))c.local.seen.push(p.id);
        CairoMotion.stop(c);c.stop=.12;save(c);
    }
    function nearby(c){
        if(c.inset)return Crossings.near(c);
        if(c.room){
            const p=c.place(c.room),a=points(c);
            const arr=[['person',text(p.who,c),a.person],['exhibit',text(p.exhibit,c),a.exhibit],['supply','Bread and water',a.supply],['exit','Outside',[240,269]]];
            const nearest=arr.map(([kind,name,[x,y]])=>({kind,name,p,dist:hypot(x-c.x,y-c.y)})).filter(n=>n.dist<=(n.kind==='exit'?31:47)).sort((a,b)=>a.dist-b.dist);
            return nearest[0];
        }
        for(const p of c.places){
            if(hypot(c.x-p.x+83,c.y-p.y-36)<31&&Crossings.info(c,p))return {kind:'lantern',p,name:Crossings.pairOf(c).rooms[Crossings.find(c,p)].name};
            if(abs(c.x-p.x)<48&&c.y>p.y-4&&c.y<=p.y+48)return {kind:'door',p,name:p.name};
            if(c.ch!==14&&p.i%4===0&&hypot(c.x-p.x,c.y-p.y-68)<39)return {kind:'ride',p,name:'Travel desk'};
            if((c.ch!==14||p.i<7)&&hypot(c.x-p.x-72,c.y-p.y-35)<26)return {kind:'neighbour',p,name:VoyageLife.name(c,p)};
        }
        return VoyageFinds.near(c);
    }
    function use(c,n){
        if(n.kind==='lantern')return Crossings.use(c,n);
        if(n.kind==='find')return VoyageFinds.encounter(c,n.site);
        const {p,kind}=n;
        if(kind==='ride')return panel(c,'ride');
        if(kind==='neighbour')return VoyageLife.chat(c,p);
        if(kind==='exit'&&c.f.bound)return say(c,'Watch room','You hear the world on the far side of the door. The operator is still on the phone.');
        if(kind==='exit'){go(c,c.room);save(c);return;}
        if(kind==='door')return enter(c,p);
        if(kind==='supply'){
            say(c,'The guest shelf','Flatbread under a towel, a jar of cool water and a bench in the shade.',[
                ['Eat and refill the canteen.',()=>{c.bag.Canteen=1;c.pass(7);c.toast('Water replenished');save(c);}],
                ['Rest until morning.',()=>{c.pass((1800-c.time%1440)%1440||1440);save(c);}],
                ['Wait for nightfall.',()=>{c.pass((2580-c.time%1440)%1440||1440);save(c);}]
            ]);return;
        }
        const l=leads(c,p,kind),who=kind==='exhibit'?p.exhibit:p.who;
        const describe=()=>{
            const line=text(kind==='exhibit'?p.detail:p.talk,c);
            if(kind==='exhibit'){
                c.note(text(p.exhibit,c),line);
                if(!c.local.found.includes(p.id)){c.local.found.push(p.id);c.train('investigation',12);}
            }
            save(c);say(c,who,line);
        };
        if(!l.length)return describe();
        if(l.length===1&&l[0].main)return scene(c,l[0]);
        const options=l.map(v=>[(v.main?'◆  ':'')+v.title,()=>scene(c,v)]);
        options.push([kind==='exhibit'?'Look more closely.':'Ask about this place.',describe]);
        say(c,who,kind==='exhibit'?p.detail:p.talk,options);
    }
    function targetText(c,s){
        const p=c.place(value(s.at,c));if(!p)return '';
        return p.name+'   /   '+text(s.spot==='exhibit'?p.exhibit:p.who,c);
    }
    const travelList=c=>c.route.filter(num=>num!==14||!c.f.descended&&!c.ending);
    function rows(c){
        const here=c.ch===14&&c.f.descended;
        switch(c.show){
            case 'map':case 'ride':return c.places.map(p=>[p.name,c.def.districts[p.d]]);
            case 'ledger':return travelList(c).map(i=>[roman[i]+'    '+definition(c,i).title,c.progress[i].complete?'Return visit':'Current chapter',i]);
            case 'settings':return Cairo.settings().filter(r=>r.key!=='questLines').map(r=>[r.label,r.opts[Game.setIndex(r.key)],r]);
            case 'journal':{
                const list=leads(c,null,null,true).filter(v=>v.main||isOpen(c,c.place(value(v.step.at,c)))).map(v=>[v.main?'Main story':v.title,text(v.step.goal,c)+'\n\n'+targetText(c,v.step),value(v.step.at,c),v.q?.id]);
                if(c.booked)list.unshift(['Depart','Your seat is held. Open the pause menu and choose Continue the journey.']);
                return [...list,...c.notes.map(n=>[n.title,n.body,n.lane&&n.ch===c.ch&&Crossings.open(c)?n.lane:null,n.lane?'@lantern':null])];
            }
            case 'bag':return Object.entries(c.bag).filter(([k,n])=>n>0).map(([k,n])=>[k,n>1?'× '+n:'']);
            case 'skills':return Object.entries(c.xp).filter(([k,v])=>v>0).map(([k,v])=>[SKILLS[k]||(k==='nubian'?'Nobiin':k),levels[c.skill(k)]+'   '+v+' XP']);
            case 'album':return c.gallery.map(e=>[e.title,e.body,e]);
            case 'history':return (stored('_history')||[]).map(r=>[r.name+'   /   '+r.bg,({reveal:'The Discovery',sell:'The Sale',reseal:'The Burial',burn:'The Fire'})[r.ch],r]);
            case 'pause':return [
                ['Resume','',()=>{}],
                ...(c.booked?[['Continue the journey','',()=>departure(c)]]:[]),
                ...[['Region map','map','M'],['Casebook','journal','J'],['Field bag','bag','K'],['Skills','skills',''],['Field album','album','']].map(([name,k,key])=>[name,key,()=>panel(c,k)]),
                ...(!here&&travelList(c).length>1?[['Travel ledger','',()=>panel(c,'ledger')]]:[]),
                ...(c.ending?[['Read the epilogue','',()=>finish(c,true)]]:[]),
                ...(stored('_history')?[['Past journeys','',()=>panel(c,'history')]]:[]),
                ['Settings','',()=>panel(c,'settings')],['Save now','',()=>{if(save(c)){Sfx.save();c.toast('Progress saved');}}],
                ['Title screen','',()=>title(c)]
            ];
            default:return [];
        }
    }
    function panel(c,what){
        CairoMotion.reset(c);c.show=what;c.sel=0;c.page=0;c.notice=0;
        if(what==='map'||what==='ride')c.sel=(c.target()||c.place(c.room)||c.places.reduce((a,b)=>hypot(a.x-c.x,a.y-c.y)<hypot(b.x-c.x,b.y-c.y)?a:b)).i;
        if(what==='ledger'){
            const list=travelList(c);
            c.sel=max(0,list.indexOf(c.route[c.route.length-1]));
            if(c.sel===list.indexOf(c.ch)&&list.length>1)c.sel=(c.sel+list.length-1)%list.length;
        }
    }
    function canRide(c,p){
        return isOpen(c,p);
    }
    function ride(c,p){
        if(c.f.bound){say(c,'Watch room','The door stays shut. Give your orders to the operator here.');return;}
        if(!canRide(c,p)){say(c,p.name,p.locked||'There is no passage that way.');return;}
        const start=c.room?c.place(c.room):c;
        const distance=hypot(p.x-start.x,p.y-start.y);
        c.pass(3+round(distance/145));c.rideCount++;
        c.ride={a:[start.x,start.y],b:[p.x,p.y],p,t:0,dur:Game.set.motion ? .15 : 1.8+min(1,distance/2800)};
        CairoMotion.stop(c);
    }
    function menu(c,I){
        const k=c.show;
        if(I.menu||I.back||k==='map'&&I.map||k==='journal'&&I.casebook||k==='bag'&&I.kit||I.phone){c.show=null;return;}
        const list=rows(c),n=list.length;
        if(!n)return;
        const v=+!!I.down-+!!I.up,h=+!!I.right-+!!I.left;
        if(v||h&&(k==='map'||k==='ride')){
            if(k==='map'||k==='ride'){
                const grid=p=>(p.x>=2100?2:0)+(p.x>1000&&p.x<2100||p.x>3200?1:0)+(p.y>=1110?8:0)+(p.y>700&&p.y<1110||p.y>1780?4:0);
                const ix=grid(c.places[c.sel]),target=((ix%4+h+4)%4)+4*((floor(ix/4)+v+4)%4);
                c.sel=c.places.find(p=>grid(p)===target)?.i??c.sel;
            }else c.sel=(c.sel+v+n)%n;
            c.page=0;
            Sfx.move();return;
        }
        if(k==='settings'&&(h||I.ok)){
            const d=list[c.sel][2],l=d.opts.length;
            Game.setFromIndex(d.key,(Game.setIndex(d.key)+(h||1)+l)%l);Game.saveSettings();return;
        }
        if((k==='journal'||k==='album')&&h){c.page=(c.page+h+(c.pages||1))%(c.pages||1);return;}
        if(k==='map'&&I.track){c.pin=c.pinLead=null;c.sel=c.target()?.i||0;save(c);return;}
        if(k==='map'&&I.cam||k==='ride'&&I.ok){
            const p=c.places[c.sel];c.show=null;return ride(c,p);
        }
        if(!I.ok)return;
        const choice=list[c.sel][2];
        if(k==='pause'){c.show=null;return choice();}
        if(k==='ledger'){
            c.show=null;if(c.ch===choice)return;
            say(c,'Regional service','Travel to '+definition(c,choice).title+'? Your decisions and the time you spent here will travel with you.',[
                ['Take the next service.',()=>{c.local.pending=c.booked;c.local.next=c.next;travel(c,choice,false);c.next=c.local.next||c.next;c.booked=!!c.local.pending&&!c.local.complete;save(c);}],
                ['Stay here.',()=>{}]
            ]);return;
        }
        if(k==='history'&&choice?.tally){
            c.show=null;c.credits={index:0,t:0,archive:choice.tally};return;
        }
        if(k==='map'||k==='journal'&&choice){
            if(k==='map'&&c.ch===14&&!canRide(c,c.places[c.sel])){
                const p=c.places[c.sel];c.show=null;return say(c,p.name,p.locked||'There is no passage that way.');
            }
            c.pin=k==='map'?c.places[c.sel].id:choice;
            c.pinLead=k==='journal'?list[c.sel][3]||null:null;
            c.show=null;c.toast('Following   /   '+c.place(c.pin).name);save(c);return;
        }
        if(k==='journal'||k==='album')c.page=(c.page+1)%(c.pages||1);
    }
    function update(dt,I){
        const c=ctx;c.t+=dt;c.notice=max(0,c.notice-dt);c.shade=max(0,c.shade-dt);
        if(c.dialog)return dialog(c,I);
        if(c.credits)return creditInput(c,I,dt);
        if(c.game)return VoyageGames.update(c,dt,I);
        if(c.show)return menu(c,I);
        if(c.ride){
            const r=c.ride;r.t+=dt;
            if(r.t>=r.dur||I.ok||I.back){c.ride=null;go(c,r.p.id);save(c);}
            return;
        }
        if(I.menu||I.back||I.phone)return panel(c,'pause');
        if(I.casebook)return panel(c,'journal');
        if(I.kit)return panel(c,'bag');
        if(I.map)return panel(c,'map');
        if(I.track){c.pin=c.pinLead=null;c.toast(c.goal()?.title||c.def.title);save(c);}
        if(I.cam)return VoyageLife.frame(c);
        if(c.stop>0){c.stop-=dt;return;}
        const before=c.near=nearby(c);
        if(I.ok&&before)return use(c,before);
        if(I.ok&&c.booked&&!before)return departure(c);
        CairoMotion.move(c,dt,solid);
        if(c.speed)c.pass(dt*.57);
        c.near=nearby(c);
        if(c.t-c.autosave>28&&!c.speed)save(c);
    }
    return {chapters,add,open,available,label,update,save,launch,initial,record,definition,travel,dialog,menu,
        value,text,roman,rows,panel,canRide,points,solid,isOpen,leads,current,choices,scene,select,nearby,use,finish,
        stored,history,restore,inherit, get currentGame(){return ctx;}};
})();
