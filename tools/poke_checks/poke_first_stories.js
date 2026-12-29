// Opening neighbourhoods and their Cairo counterparts. Flood each walkable map, then use
// the ordinary target selection at a reachable position. The departures are test fixtures.
const path=require('path');
let pw;
try {pw=require('playwright');} catch(e) {pw=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');}
const { chromium } = pw;
const root=path.resolve(__dirname,'../..');
(async()=>{
    const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{});
    try{
        const p=await browser.newPage({viewport:{width:960,height:600}}),errors=[];
        p.on('pageerror',e=>errors.push(e.message));
        await p.goto(process.env.POKE_HTML?require('url').pathToFileURL(process.env.POKE_HTML).href:'file://'+root+'/poke.html');
        await p.waitForFunction(()=>window.POKE_READY);
        const passed=await p.evaluate(()=>{
            function reachable(){
                const m=Game.map,d=8,w=Math.ceil(m.pw/d),h=Math.ceil(m.ph/d);
                const seen=new Uint8Array(w*h),queue=new Int32Array(w*h);
                let top=0,ix=0;
                const put=(x,y)=>{
                    if(x<0||x>=w||y<0||y>=h||seen[x+y*w])return;
                    if(World.blocked(m,x*d-6,y*d-8,12,8))return;
                    seen[x+y*w]=1;queue[top++]=x+y*w;
                };
                for(const [x,y] of [m.spawn,...(area().auditSeeds?.()||[])])put(Math.round(x/d),Math.round(y/d));
                while(ix<top){
                    const n=queue[ix++],x=n%w,y=Math.floor(n/w);
                    put(x-1,y);put(x+1,y);put(x,y-1);put(x,y+1);
                }
                return (x,y)=>!!seen[x/d+(y/d)*w];
            }
            function position(e,test){
                const p=Game.player;
                for(let y=Math.floor((e.y-32)/8)*8;y<=e.y+(e.d||0)+32;y+=8){
                    for(let x=Math.floor((e.x-32)/8)*8;x<=e.x+(e.w||0)+32;x+=8){
                        if(!test(x,y)||Game.solidAt(x,y))continue;
                        Object.assign(p,{x,y});
                        for(const dir of [DIR.up,DIR.right,DIR.down,DIR.left]){
                            p.dir=dir;if(Game.findTarget()===e)return {x,y,dir};
                        }
                    }
                }
            }
            const original=Game.SAVE,json=JSON.stringify;
            let slot=original+'_first_check';
            while(['','_cairo','_alex','_road'].some(k=>localStorage.getItem(slot+k)!==null))slot+='_';
            Game.SAVE=slot;
            const check=(v,s)=>{if(!v)throw Error(s);};
            const spots=new Set(),doors=new Set(),outcomes=new Set();
            let cancels=0,resumes=0,tickets=0;
            function pick(i=0){
                check(Dlg.active,'no dialogue');
                Dlg.page=Dlg.pages.length-1;Dlg.shown=Dlg.len();Dlg.ct=1;Dlg.csel=i;
                Dlg.update(0,{ok:true});
            }
            function opening(bg,b,n){
                Object.assign(Game.player,{name:'Nahla',bg,gender:'f',choices:CHOICES_F});
                Game.newGame();Dlg.active=false;Story.cur=null;
                const walk=reachable(),quests=FirstStories.cases.filter(q=>q.bg===b);
                check(quests.length===3,'expected three '+bg+' cases');
                for(const q of quests){
                    const accepted=[];
                    for(const [i,row] of q.rows.entries()){
                        const id=row[0],e=Game.map.ents.find(e=>e.id===id);
                        check(e&&position(e,walk),'cannot reach '+id);spots.add(id);
                        const sc=scriptFor(e);
                        check(sc,'missing prompt '+id);
                        const before=money(),xp=skillsState().investigation;
                        const touch=()=>{
                            check(Game.findTarget()===e,'lost target '+id);
                            Game.examine(e);
                            check(Dlg.active&&Dlg.choices?.includes(row[3+n]),'bad choices '+id);
                        };
                        touch();pick(2);if(Dlg.active)pick();
                        check(!Dlg.active&&json(sflag(q.key)||[])===json(accepted)&&money()===before&&xp===skillsState().investigation,'cancel '+id);
                        cancels++;
                        touch();pick(n);pick();
                        accepted.push(n);outcomes.add(id+n);
                        check(!Dlg.active&&json(sflag(q.key))===json(accepted),'progress '+id);
                        const last=i===q.rows.length-1;
                        check(Story.s.tasks.find(t=>t.id===q.key)?.done===last,'journal '+id);
                        check(money()===before+(last&&!n?90:0)&&skillsState().investigation===xp+(last&&n?45:0),'reward '+id);
                        check(!scriptFor(e),'repeated case '+id);
                        const record=JSON.parse(localStorage.getItem(slot));
                        check(json(record.story.flags[q.key])===json(accepted),'autosave '+id);
                    }
                }
                const saved=json([Story.s.flags,Story.s.tasks,money(),skillsState()]);
                Game.load();resumes++;
                check(saved===json([Story.s.flags,Story.s.tasks,money(),skillsState()]),'reload '+bg);
                sflag('ch1_complete',true);sflag('c1_exit','quiet');Cairo.freeze();Game.save();
            }
            function city(n,legacy=false){
                if(legacy){
                    const f=Story.s.flags;
                    for(const k in f)if(k.startsWith('lane_')||k==='c1_handoff')delete f[k];
                    Cairo.freeze();Game.save();
                }
                localStorage.removeItem(slot+'_cairo');Cairo.invalidate();Cairo.open(true);
                let c=Cairo.current;
                if(c.dialog?.who==='Two departures'){c.dialog.next[1][1]();c=Cairo.current;}
                check(c.bg===Game.player.bg,'wrong arrival');
                const step=k=>{c.stop=0;Cairo.update(.04,{[k]:true});};
                function read(){
                    for(let i=0;c.dialog&&!Array.isArray(c.dialog.next);i++){
                        check(i<45,'conversation loop');step('ok');
                    }
                }
                function choose(label){
                    read();const d=c.dialog;
                    check(Array.isArray(d?.next),'no options '+label+' in '+c.room);
                    const i=typeof label==='number'?label:d.next.findIndex(x=>x[0].includes(label));
                    check(d.next[i],'expected '+label+' got '+d.next.map(x=>x[0]).join(','));
                    d.sel=i;
                    for(let t=0;d===c.dialog;t++){
                        check(t<30,'blocked at '+label);step('ok');
                    }
                    read();
                }
                choose('Help push');
                check(!c.dialog&&c.f.stage==='roof','arrival failed');
                const from=json(c.old);
                for(const [j,[title,key,rows]] of CairoAfter.cases.entries()){
                    const history='ch2_after_'+key,accepted=[];
                    for(const [i,[id,verb]] of rows.entries()){
                        c.go(id);check(!Cairo.solid(c,c.x,c.y),'blocked at '+id);
                        step('ok');check(c.room===id,'door '+id);
                        Game.keys={up:true};
                        for(let t=0;t<50&&Cairo.nearby(c)?.kind!=='talk';t++)step();
                        Game.keys={};check(Cairo.nearby(c)?.kind==='talk','counter '+id);doors.add(id);
                        const before=c.money;
                        step('ok');choose(verb);choose('Leave for now');
                        check(json(c.f[history]||[])===json(accepted)&&c.money===before,'cancel '+verb);cancels++;
                        step('ok');choose(verb);choose(n);accepted.push(n);
                        check(!c.dialog&&json(c.f[history])===json(accepted),'progress '+id);
                        check(c.money===before+(j===2&&i===2&&!n?240:0),'wages '+id);
                        check(!CairoLeads.extra(id,c).some(o=>o[0].includes(verb)),'repeat '+verb);
                        if(i<2)check(c.notes[0].track===rows[i+1][0],'bad lead '+title);
                        outcomes.add(key+i+n);
                    }
                    check(!!c.f['ch2_pass_'+key]===!legacy,'invitation '+key+' '+c.bg);
                    check(c.bag[CairoAfter.gifts[j][n]]===1,'missing item '+title);
                    const saved=json([c.f,c.bag,c.money,c.notes]);
                    Cairo.open();c=Cairo.current;resumes++;
                    check(json([c.f,c.bag,c.money,c.notes])===saved,'restore '+title);
                }
                c.finish();tickets++;
                check(json(c.old)===from&&json(c.handoff.chapter1)===from,'departure changed on revisit');
                check(CairoAfter.cases.every(q=>c.handoff.flags['ch2_after_'+q[1]]?.length===3),'Alexandria handoff');
            }
            try{
                for(const [j,bg] of ['inspector','fixer','journalist'].entries()){
                    for(const n of [0,1]){
                        opening(bg,'bcd'[j],n);city(n);
                    }
                }
                city(1,true);
                check(spots.size===27&&doors.size===9&&outcomes.size===72,'choice coverage');
                return {spots:spots.size,doors:doors.size,answers:outcomes.size,cancels,resumes,tickets};
            }finally{
                for(const k of ['','_cairo','_alex','_road'])localStorage.removeItem(slot+k);
                Game.SAVE=original;Game.keys={};
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('First stories passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
