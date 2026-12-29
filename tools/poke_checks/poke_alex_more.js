// Alexandria • District workers, staged clues, fieldwork, branch permissions and ticket isolation.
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
            const Q=AlexQuarters,save=Game.SAVE,activities=new Set(),all=new Set(),visits=new Set(),invites=new Set();
            const check=(v,msg)=>{if(!v)throw Error(msg);};
            let c,reloads=0,played=0;
            const step=k=>Alex.update(.04,{[k]:true});
            const ok=()=>step('ok');
            const clean=s=>typeof s==='string'&&s.length&&!/undefined|\[object Object\]|NaN/.test(s);
            const read=()=>{
                for(let i=0;c.dialog&&!Array.isArray(c.dialog.next);i++){
                    check(i<40&&clean(c.dialog.who)&&clean(c.dialog.text),'bad dialogue '+c.dialog.who);ok();
                }
            };
            function choose(x){
                read();
                const d=c.dialog;
                check(d&&clean(d.who)&&clean(d.text)&&d.next.every(y=>clean(y[0])),'missing choice '+x);
                const i=typeof x==='number'?x:d.next.findIndex(y=>y[0].startsWith(x));
                check(!!d.next[i],'option '+x+' unavailable at '+d.who+' '+d.next.map(y=>y[0]));
                d.sel=i;
                for(let n=0;d===c.dialog;n++){check(n<30,'stuck choice '+d.who);ok();}
                read();
            }
            function reload(){
                const prev=JSON.stringify([c.old,c.f,c.notes,c.money,c.bag]);
                Alex.open();c=Alex.current;reloads++;
                check(prev===JSON.stringify([c.old,c.f,c.notes,c.money,c.bag]),'lost progress on reload');
            }
            function at(p,out){
                c.go(p.id);c.stop=0;
                if(out){
                    Game.keys={left:true};
                    for(let j=0;j<18&&AlexCity.nearby(c)?.kind!=='worker';j++)step('left');
                    Game.keys={};
                    check(AlexCity.nearby(c)?.kind==='worker','no worker at '+p.id);
                }else{
                    ok();check(c.room===p.id,'door '+p.id);
                    c.x=85;c.y=204;c.stop=0;
                    check(AlexCity.nearby(c)?.kind==='inspect'&&!AlexCity.solid(c,c.x,c.y),'inspect '+p.id);
                }
                ok();read();
            }
            for(let i=0;i<32;i++){
                let key=save+'_work_'+i;
                while(localStorage.getItem(key+'_alex'))key+='_';
                Game.SAVE=key;
                try{
                    const bg=['fixer','journalist','archaeologist','inspector'][i%4];
                    const data={name:'Noor',bg,gender:'f',choices:CHOICES_F,egyptian:true,
                        handoff:{chapter1:{c1d_pilot:i>15?'private':null},flags:{ch2_reader:'foundation',ch2_credit:'sealed'},money:0,bag:{},clock:700+i*39}};
                    Alex.open(data);c=Alex.current;read();
                    const old=JSON.stringify(c.old);
                    if(i===31){c.finish();choose('Keep exploring');}
                    const ticket=JSON.stringify(c.handoff);
                    for(let j=0;j<5;j++){
                        for(const q of Q.stories){
                            const t=Q.note(c,q);
                            check(t&&Q.read(c,q).length===j,'wrong step '+q.key+'/'+j);
                            const pick=q.key==='lamp'&&j===0&&i>=16?2:(i>>j)&1;
                            const id=q.key+'-'+j+'-'+pick;visits.add(t.p.id);
                            at(t.p,t.out);
                            if(!t.out)choose(q.title);
                            if(!i&&!j){choose('Leave it');check(!c.dialog&&!Q.read(c,q).length,'deferral');at(t.p,true);}
                            choose(pick);
                            if(c.activity){
                                const k=c.activity.game.kind;
                                if(!activities.has(k)){
                                    Game.draw();ok();Game.draw();step('back');
                                    check(!c.activity&&Q.read(c,q).length===j&&c.dialog,'cancel '+k);
                                    choose(pick);activities.add(k);
                                }
                                step('tool');for(let t=0;t<7;t++)ok();read();check(!c.activity,'stuck '+k);
                            }
                            all.add(id);played++;
                            check(Q.read(c,q).length===j+1&&!c.dialog,'not settled '+id);
                            if(!i&&j===0){
                                step('track');step('casebook');step('down');Game.draw();ok();
                                check(!c.show&&c.pin===Q.note(c,q).p.id,'pin '+id);
                            }
                            if(i<3)reload();
                            if(j===4){
                                check(c.f['ch3_'+q.key],'absent result '+id);
                                const amount=c.money;at(t.p,true);check(c.money===amount&&!c.dialog,'already paid '+id);
                            }
                        }
                    }
                    for(const id of ['depot','hotel','cafe','books']){
                        const p=AlexCity.place(id),e=Q.invite(c,p);
                        check(!!e===((i<16)===(id==='hotel'||id==='books')),'permission mismatch '+id);
                        if(!e)continue;
                        at(p,false);choose(e.title);Game.draw();choose('Come back');
                        check(Q.invite(c,p),'invitation lost on decline');
                        at(p,false);choose(e.title);choose(i%2);
                        check(c.f[e.flag]&&!Q.invite(c,p),'invitation not closed');
                        invites.add(id+i%2);
                    }
                    check(JSON.stringify(c.old)===old&&JSON.stringify(c.handoff)===ticket,'retrofitted a departure ticket');
                    if(i!==31){
                        c.finish();choose('Keep exploring');
                        check(c.handoff.flags.ch3_names===c.f.ch3_names&&!!c.handoff.flags.ch3_quarters,'Delta flags');
                    }
                    reload();
                    if(i<2){
                        c.f.stage='skipper';c.money=0;
                        AlexPlot.visit(c,'boat');choose('Board with the relief crew');
                        check(c.f.ch3_dive_boat==='yannis'&&!c.f.ch3_shift,'crew berth');
                    }
                    if(i===16){
                        c.f.stage='skipper';c.money=0;
                        AlexPlot.visit(c,'market');choose('Show Maysa');
                        check(c.f.ch3_dive_boat==='sabri'&&c.f.ch3_leak,'discount lost Sabri consequence');
                    }
                    c.play('dive');
                    check(c.activity.capacity===(i<16?177:145),'reserve bottle');
                    check(c.activity.scan===(c.f.ch3_azur!=='patrol'),'lookout');
                    if(i>=16)check(c.activity.tide===3,'chart');
                }finally{Game.keys={};Game.SAVE=save;localStorage.removeItem(key+'_alex');}
            }
            check(invites.size===8&&all.size===81,'choice coverage '+all.size);
            return {played,distinctAnswers:all.size,invitationAnswers:invites.size,activities:[...activities],reloads,visits:[...visits]};
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Alexandria neighbourhoods passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
