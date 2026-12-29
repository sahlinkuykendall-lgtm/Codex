// Run with node tools/poke_checks/poke_voyage.js. Set POKE_HTML to exercise a standalone build.
// Start at Alexandria's ticket. Only reposition within rooms and use the normal activity assist.
const path = require('path');
const { pathToFileURL } = require('url');
let pw;
try { pw = require('playwright'); }
catch (e) { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium } = pw;
const BIN = process.env.CHROMIUM || (require('fs').existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
const HTML = process.env.POKE_HTML || path.resolve(__dirname, '../../poke.html');

(async () => {
    const browser=await chromium.launch({executablePath:BIN});
    try{
        const p=await browser.newPage({viewport:{width:960,height:600}}),errors=[];
        p.on('pageerror',e=>errors.push(e.message));
        await p.goto(pathToFileURL(HTML).href);
        await p.waitForFunction(()=>window.POKE_READY);
        const passed=await p.evaluate(()=>{
            const V=Voyage,base=Game.SAVE,activities=new Set(),sides=new Set(),visited=new Set(),outcomes=[];
            let c,steps=0,resumes=0,rides=0;
            const check=(ok,msg)=>{if(!ok)throw Error([c?.bg,c?.ch,c?.goal()?.title,msg].join(' / '));};
            const press=(k,dt=.04)=>V.update(dt,{[k]:true});
            const clean=s=>typeof s==='string'&&s.length&&!/\bundefined\b|\[object Object\]|\bNaN\b/.test(s);
            function answer(index=0){
                const d=c.dialog;
                check(d&&clean(d.text)&&clean(d.who),'bad dialogue '+d?.text);
                while(d.page<d.pages.length-1)press('ok');
                if(Array.isArray(d.next)){
                    check(d.next[index]&&d.next.every(a=>clean(a[0])),'bad choice at '+d.who);
                    d.sel=index;
                }
                press('ok');
            }
            function reload(){
                const saved=JSON.stringify(V.record(c));
                check(localStorage.getItem(Game.SAVE+'_road')===saved,'autosave differs');
                c=V.open();resumes++;
                check(JSON.stringify(V.record(c))===saved,'reload differs');
            }
            // Use the travel ledger while a place is booked, then resume on the correct branch.
            function returnTrip(){
                const onward=c.next,ch=c.ch;
                answer(1);
                for(const n of [4,ch]){
                    press('menu');c.sel=V.rows(c).findIndex(r=>r[0]==='Travel ledger');press('ok');
                    c.sel=V.rows(c).findIndex(r=>r[2]===n);press('ok');answer();
                    check(c.ch===n,'ledger');
                    if(n===4)check(!V.current(c)&&c.local.complete&&!c.booked,'reopened Tanis');
                }
                check(c.booked&&c.next===onward,'lost connection');
                reload();
            }
            function visit(p,spot){
                if(c.room!==p.id){
                    press('map');c.sel=p.i;press('cam');check(c.ride?.p===p,'ride to '+p.id);
                    press('ok');rides++;
                    press('ok',.3);press('ok');check(c.room===p.id,'enter '+p.id);
                }
                const [x,y]=V.points(c)[spot];
                for(let dy=-40;dy<=40;dy+=4)for(let dx=-40;dx<=40;dx+=4){
                    c.x=x+dx;c.y=y+dy;
                    if(!V.solid(c,c.x,c.y)&&V.nearby(c)?.kind===spot){
                        c.stop=0;press('ok');return;
                    }
                }
                throw Error('Cannot reach '+p.id+' / '+spot);
            }
            const plans=[
                ['archaeologist','ministry',true,true,false,'return','reveal'],
                ['inspector','alone',false,false,false,'sealed','reseal'],
                ['fixer','gebali',true,false,true,'read','sell'],
                ['journalist','vasse',false,true,true,'burn','burn'],
                ['fixer','vasse',false,false,true,'taken','sell']
            ];
            for(const [i,[bg,party,siwa,lake,copy,book,end]] of plans.entries()){
                const takeover=book==='taken';
                let slot=base+'_test_road_'+i;
                while(['_alex','_road','_road_history','_road_cage'].some(k=>localStorage.getItem(slot+k)))slot+='_';
                Game.SAVE=slot;
                try{
                    // Cairo records including an empty wallet and a police report.
                    Alex.open({name:'Noor',bg,gender:'f',egyptian:i===1||i===2,choices:CHOICES_F,
                        handoff:{money:i===1?0:9200,clock:4800,bag:{'The Codex':1,'Bronze star disk':1},
                            flags:{ch2_travel:'train',ch2_credit:i?'initials':'byline',ch2_ibrahim:i===1?'police':'free',ch2_radwan_truth:i!==3&&!takeover},
                            chapter1:{relations:{bishoy:33,amira:40},reputation:{bedouin:5,keepers:10}}}});
                    const a=Alex.current;
                    Object.assign(a.f,{ch3_scrolls:i===2?'sell':'report',ch3_lena_freed:true,ch3_oracle:true,ch3_relief:'calls',ch3_manifest:'radio'});
                    a.finish();a.dialog.next[0][1]();c=V.currentGame;
                    const original=JSON.stringify(a.handoff);
                    check(c.bg===bg&&c.ch===4&&c.money===a.money,'ticket');
                    let fireChecked=false;
                    function index(opts){
                        const match=re=>opts.findIndex(q=>re.test(V.text(q[0],c)));
                        const overrides={
                            4:[{ministry:/File every name/,alone:/Trust the village/,gebali:/Karim, get/,vasse:/Accept Lena/}[party],
                                takeover?/Lift the crate/:/Lift Mahrous/],
                            6:[...(i===1?[/Radio his milepost/]:[]),siwa?/Siwa caravan/:/temple route/],
                            8:takeover?[/Insist she keeps/]:[],
                            9:[i===3?/Withdraw\. Go alone/:/Keep the Tanis/,book==='sealed'?/both bands/:/Break the seal/],
                            10:takeover?[/Keep watch from the Hathor/,/Take both for safekeeping/]:[],
                            11:[takeover?/National register/:/Nubian Museum/,lake?/Lake Nasser/:copy?/Luxor copy/:/eastern road|Join the guides/],
                            12:[copy?/Luxor copy/:/eastern road|Join the guides/],
                            13:takeover?[/Leave her/]:[],
                            14:[{return:/car to Saqqara/,read:/see the last line/,burn:/Burn the Book alone/}[book]||/^$/,
                                /Hear his offer/,/Read to the end/,
                                {reveal:/site number|emergency deposit/,sell:/collector’s packing/,burn:/Bring a flame/,reseal:/Hand over the field/}[end]]
                        };
                        if(match(/^Burn the archive/)>=0){
                            if(fireChecked)return match(/^Burn the archive/);
                            fireChecked=true;return match(/^Put down the lamp/);
                        }
                        for(const re of overrides[c.ch]||[]){const n=match(re);if(n>=0)return n;}
                        return 0;
                    }
                    for(let guard=0;!c.ending&&guard<1050;guard++){
                        if(c.banner){
                            const id=c.def.title;
                            if(!visited.has(id)){visited.add(id);Game.draw();}
                            answer();
                        }
                        if(c.booked){
                            if(c.ch===6||c.ch===11)returnTrip();
                            answer();continue;
                        }
                        const goal=c.goal();
                        check(goal&&c.place(goal.at),'missing objective');
                        const open=c.places.filter(p=>V.canRide(c,p));
                        const leads=open.flatMap(p=>['person','exhibit'].flatMap(k=>V.leads(c,p,k)));
                        // Two main-only routes and three completionists. Recompute after every choice.
                        const l=(i!==1&&!takeover&&leads.find(x=>!x.main))||leads.find(x=>x.main);
                        check(l,'stranded');
                        const s=l.step,p=c.place(V.value(s.at,c)),spot=s.spot||'person';
                        visit(p,spot);
                        if(!c.dialog?.opts.lead)answer(V.leads(c,p,spot).findIndex(x=>x.step===s));
                        check(c.dialog?.opts.lead?.step===s,'wrong lead');
                        const opts=V.choices(c,s),n=l.main?index(opts):0;
                        check(!!opts[n],'no playable choice');
                        const before=JSON.stringify(V.record(c));
                        answer(n);
                        if(c.game){
                            const kind=c.game.kind;
                            if(!activities.has(kind)){
                                activities.add(kind);press('ok');press('back');
                                check(c.dialog&&JSON.stringify(V.record(c))===before,'cancel changed '+kind);
                                answer(n);check(c.game?.kind===kind,'retry '+kind);
                            }
                            press('tool');press('ok',.25);
                            check(!c.game,'assist '+kind);
                        }
                        if(c.dialog&&!Array.isArray(c.dialog.next))answer();
                        steps++;
                        check(c.money>=0&&Number.isFinite(c.time),'wallet or clock');
                        if(!l.main&&c.done(l.q.id))sides.add(c.def.title+'/'+l.q.id);
                        if(l.main&&l.i===0)reload();
                    }
                    const f=c.f;
                    check(c.ending===end&&f.ch14_book===book&&c.credits,'ending '+[c.ending,f.ch14_book]);
                    check(c.route.includes(7)===siwa&&c.route.includes(12)===lake&&!!f.ch13_bypass===copy,'wrong detour');
                    check(f.bc1_original===party&&f.house_2&&f.house_3&&f.house_4&&f.house_5&&f.house_6,'handoff flags');
                    check(end!=='burn'||fireChecked,'fire confirmation');
                    check(!f.bc2_book_opened||f.ch10_tomb_known,'lost tomb location');
                    check(f.bc1_switched===(i===3)&&f.ch13_column_pledges.includes('field')===!takeover,'missing consequences');
                    check(!!f.takeover===takeover&&f.ch4_rolls===(takeover?70:40),'box or crate');
                    check(i!==1||f.ibrahim_fate==='prison','police choice');
                    check(i!==0||f.ch10_door&&f.ch12_pitch&&f.ch12_memory&&f.ch14_shared,'continuity');
                    check(JSON.stringify(c.origin)===original&&JSON.stringify(a.handoff)===original,'changed ticket');
                    check(c.report.length&&c.report.every(row=>clean(row.title)&&clean(row.body)&&clean(row.art)),'epilogue');
                    for(let j=0;j<c.report.length;j++){
                        check(c.credits?.index===j,'epilogue page '+j);
                        Game.draw();press('right');
                    }
                    check(c.dialog&&V.stored('_history')[0].ch===end,'history');
                    outcomes.push(end+'/'+book);
                    reload();check(c.ending===end&&V.stored('_history').length===1,'duplicate history');
                    if(!f.bound&&!f.player_lost){
                        press('back');answer();
                        check(c.f.roam&&c.ch===4&&!V.current(c),'postgame');
                        reload();check(!c.credits&&c.ending===end,'postgame reload');
                    }
                    c=V.restore(c);check(c.ch===14&&!c.ending&&!c.f.descended&&V.current(c).checkpoint,'descent save');
                }finally{
                    for(const suffix of ['_alex','_road','_road_history','_road_cage'])localStorage.removeItem(slot+suffix);
                    Game.SAVE=base;Game.keys={};
                }
            }
            check(visited.size===12&&activities.size===Object.keys(VoyageGames.instructions).length&&sides.size,'incomplete campaign coverage');
            return {outcomes,steps,rides,resumes,stories:sides.size,activities:activities.size};
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Voyage passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
