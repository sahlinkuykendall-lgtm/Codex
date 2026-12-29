// Exercise the two workshops for every region and both versions of XIII.
// Uses a fresh test slot, short walks from the curb and assisted activities.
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
            const V=Voyage,X=Crossings,base=Game.SAVE,labels=new Set(),favors=new Set(),methods=new Set();
            let c,code,visits=0,reloads=0,cancels=0,photos=0,slot=base+'_workshop';
            while(['','_history','_cage'].some(k=>localStorage.getItem(slot+'_road'+k)))slot+='_';
            Game.SAVE=slot;
            const check=(ok,msg)=>{if(!ok)throw Error([code,c.room,msg].join(' / '));};
            const press=(k,dt=.04)=>V.update(dt,{[k]:true});
            const draw=()=>{Game.draw();if(Game.err)throw Game.err;};
            function reply(n=0){
                const q=c.dialog;
                check(q&&q.text&&!/undefined|\[object Object\]/.test(q.text),'bad speech');
                while(q.page<q.pages.length-1)press('ok');
                if(Array.isArray(q.next)){
                    check(q.next[n]&&q.next[n][0],'option '+n);
                    q.sel=n;
                }
                press('ok');
            }
            function reload(){
                c.save();
                const before=JSON.stringify(V.record(c));c=V.open();reloads++;
                check(c.inset&&before===JSON.stringify(V.record(c)),'room save');
            }
            function assist(){
                check(c.game,'no game');
                press('tool');press('ok',.25);check(!c.game,'assist');
            }
            function at(i){
                const [x,y]=V.points(c)[['exhibit','supply','person'][i]]||[240,250];
                c.x=x;c.y=y+(i===3?0:25);c.stop=0;
                check(!V.solid(c,c.x,c.y)&&V.nearby(c)?.i===i,'blocked '+i);press('ok');
            }
            try{
                for(const key of Object.keys(X.sites))for(let pass=0;pass<3;pass++){
                    code=+key;
                    const d=V.initial({name:'Rana',gender:'f',bg:'inspector',handoff:{chapter2:{flags:{},chapter1:{}},flags:{}}});
                    d.ch=code===113?13:code;d.route=[d.ch];d.f.ch13_bypass=code===113;
                    c=V.launch(d,false,false);
                    const pair=X.pairOf(c);
                    for(const j of pass===2?[1,0]:[0,1]){
                        const r=pair.rooms[j],p=c.places[r.i];c.go(p.id);
                        c.stop=c.shade=0;
                        Game.keys={left:true};
                        for(let k=0;k<22&&V.nearby(c)?.kind!=='lantern';k++)V.update(.04,{});
                        Game.keys={};V.update(.04,{});
                        check(c.near?.kind==='lantern'&&!V.solid(c,c.x,c.y),'unreachable '+r.name);
                        if(!pass){press('map');c.sel=p.i;draw();press('map');}
                        press('ok');
                        if(j){
                            const opts=c.dialog.next;
                            const n=pass===0?opts.findIndex(o=>/invitation/.test(o[0])):opts.length-(pass===1?1:2);
                            reply(n);
                            if(pass){
                                press('ok');press('back');cancels++;
                                check(!c.local.entry&&c.dialog,'entry cancel');reply(n);assist();
                            }
                            check(c.local.entry===['invite','slip','shift'][pass],'access');
                            methods.add(c.local.entry);
                        }
                        check(c.inset&&c.room===p.id,'entry');visits++;reload();
                        if(!pass){
                            draw();press('cam');assist();check(c.gallery[0].lane&&c.gallery[0].title===r.name,'photo');
                            V.panel(c,'album');draw();press('back');photos++;
                        }
                        at(2);check(!c.dialog.next&&!X.solved(c,j*3+2),'host ready early');reply();
                        for(const i of pass===1?[1,0,2]:[0,1,2]){
                            const n=pass===1?1:0,index=j*3+i;
                            at(i);check(c.dialog.next.length===2,'options');press('back');cancels++;
                            check(!X.solved(c,index),'cancelled choice');at(i);reply(n);
                            if(c.game){
                                press('ok');press('back');cancels++;
                                check(c.dialog&&!X.solved(c,index),'cancelled work');reply(n);assist();
                            }
                            check(c.local.lantern[index]===n,'commit');
                            labels.add([code,j,i,n].join('/'));reply();
                            reload();
                            const reward=JSON.stringify([c.money,c.bag,c.xp,c.time]);at(i);reply();
                            check(reward===JSON.stringify([c.money,c.bag,c.xp,c.time]),'repeat reward');
                        }
                        if(!j&&!pass){
                            press('casebook');c.sel=V.rows(c).findIndex(t=>t[3]==='@lantern');
                            check(c.sel>=0,'journal');press('ok');reload();
                            check(c.pinLead==='@lantern'&&c.target().i===pair.rooms[1].i,'lane pin');
                        }
                        at(3);check(!c.inset&&!c.room&&!V.solid(c,c.x,c.y),'exit');
                    }
                    const pages=[];X.epilogue(c,(a,b)=>pages.push(b));check(pages.length===1&&pages[0].includes(pair.rooms[1].name),'epilogue');
                    check(!c.pinLead,'stale pin');
                    const offers=c.def.main.filter(s=>s.game&&X.assists(c,s,[['Test']]).length>1);
                    check(offers.length===1,'favor missing');
                    const s=offers[0],options=V.choices(c,s),help=options[options.length-1];
                    check(options.length>1&&!help[4],'no new solution');favors.add(help[0]);
                    if(c.ch===14){c.f.descended=true;check(!X.info(c,c.places[0]),'surface reopens');}
                }
                // Feed earlier decisions through the actual ticket reader. Other guards
                // recognize completed work from the per-region save, including the XIII fork.
                const contacts=[
                    [4,{flags:{ch3_lamp:'keepers'}}],[5,{chapter2:{flags:{ch2_pass_print:true}}}],
                    [6,{chapter2:{chapter1:{lane_jar:[0,0,1]}}}],[7,{},6,1],
                    [8,{flags:{ch3_mender:'archive'}}],[9,{chapter2:{flags:{ch2_pass_garden:true}}}],
                    [10,{},9,0],[11,{},10,0],[12,{},11,0],[13,{},6,1],[113,{},11,1],
                    [14,{},13,0],[14,{},113,0]
                ];
                for(const [dest,handoff,from,n] of contacts){
                    code=dest;
                    const d=V.initial({name:'Rana',bg:'fixer',gender:'f',handoff});
                    d.ch=code===113?13:code;d.f.ch13_bypass=code===113||from===113;
                    if(from)d.progress[from===113?13:from]={lantern:[1,1,1,1,1,n]};
                    c=V.launch(d,false,false);
                    const pair=X.pairOf(c),p=c.places[pair.rooms[1].i];c.go(p.id);
                    c.stop=0;c.x-=83;c.y+=4;press('ok');
                    check(pair.pass(c)&&c.dialog.next[0][0]===pair.pass(c),'missing introduction');
                    reply();check(c.inset&&c.local.entry==='friend','contact lost');
                    methods.add(c.local.entry);
                }
                check(labels.size===144&&favors.size===12&&methods.size===4,'coverage');
                return {visits,reloads,cancels,photos,contacts:contacts.length,answers:labels.size,favors:favors.size,methods:[...methods]};
            }finally{Game.keys={};localStorage.removeItem(slot+'_road');Game.SAVE=base;}
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Lanterns passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
