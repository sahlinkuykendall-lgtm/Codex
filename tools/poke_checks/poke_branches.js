// Deterministic simulation of decisions and handoffs, independent of drawing,
// storage or physical movement. Use poke_voyage for those controller paths.
// node tools/poke_checks/poke_branches.js [journey count]
const assert=require('node:assert/strict');
const path=require('node:path');
const vm=require('node:vm');
const fs=require('node:fs');
const journeyCount=Number(process.argv[2]||300);
// The reference traces were collected from b81133f (P2.20). Opt in with
// node tools/poke_checks/poke_branches.js 1200 --check-220 4201
// Record narrative data alone. Capture and hash one event at a time.
const locked=process.argv[3]==='--check-220';
const baseline={
    4201:'490759b57e83789ee4997826323395da4483f994a88a4de3900cea6e627c294e',
    5678:'c73b321234270df019751c124421452b62e348fb64dda6f008bd9c47bd073af6',
    8939:'fa6ff719549aa3f5f9c58232525fced58fd874a8706e00808e61f77f89031f29',
    9941:'b4bd46dc5d205fe8cccb6a2d7605ed95074467242bf40a7fde554739945a2cf9',
    13013:'207b1e3f1b9ba71a9b4c98460675418b5d94554c4740cc8a8a85a4109074432e',
};
const first=Number(process.argv[4]||4201);
const trace=locked?require('node:crypto').createHash('sha256'):null;
function record(sample){trace.update(JSON.stringify(sample)+'\n');}
let seed=1762;
if(locked){
    assert.equal(journeyCount,1200,'Use 1200 journeys per reference trace');
    assert(baseline[first],'Choose a documented P2.20 seed');
    seed=first;
}
const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
const pick=a=>a[Math.floor(rand()*a.length)], bit=()=>rand()>.5;
const regions=new Map(),scenes=new Set(),labels=new Set(),itineraries=new Set(),outcomes=new Set(),games=new Set();
const activities='stars dive stealth sail drive storm chase dig photo scale seal echo mosaic locks trace rescue translate route climb keys'.split(' ');
let selections=0;
const quiet=()=>{};
const env={
    Game:{SAVE:'qa',set:{}},SKILL_XP:[0,100,250,450,700,1000],
    AlexSound:{stop:quiet},CairoSound:{stop:quiet},GizaWeather:{sound:quiet},
    Menu:{},EndCard:{},DIR:{down:1},CHOICES_F:{},personSheet:quiet,lookFromChoices:quiet,
    CairoMotion:{reset:quiet,stop:quiet},VoyageArt:{layout:(n,i)=>[i*100,100],blocks:()=>[]},
    VoyageFinds:{locate:()=>[]},Txt:{wrap:t=>t.split(/\n/)},
    VoyageGames:{start(c,[kind,title,flavour,words],done){
        assert(activities.includes(kind),kind);
        if(kind==='translate')assert(Array.isArray(words)&&words.length>=3&&words.length<=6,title);
        games.add(kind);
        done();
    }}
};
const src=['voyage','voyage_delta','voyage_river','voyage_final','voyage_desert_stories','voyage_nile_stories','voyage_crossings'].map(file=>
    fs.readFileSync(path.join(__dirname,'../../poke',file+'.js'),'utf8')).join('\n');
const [V,final]=vm.runInNewContext(src+'\n;[Voyage,VoyageFinal]',env);
function clean(v,c){
    const t=V.value(v,c);
    assert(typeof t==='string'&&t.length&&!/undefined|NaN|\[object Object\]/.test(t),JSON.stringify(t));
    return t;
}
function start(j){
    const f={heat:0,ch2_omar:pick(['paid','exposed','ignored']),ch2_engine:bit(),ch2_reader:pick(['bishoy','wassef','foundation']),
        ch2_stamp:bit(),ch2_umm_hassan:bit(),ch2_wedding:bit(),ch2_tomb:bit()?'home':'missing',
        ch2_ibrahim:pick(['police','free','paid','recruited']),ch2_radwan_truth:bit(),ch3_scrolls:pick(['report','sell','hide']),
        ch3_manifest:pick(['radio','carbon','']),ch3_relief:pick(['calls','tracing','']),ch3_lena_freed:bit(),ch3_oracle:bit(),
        ch3_records:bit(),ch2_radwan_proof:bit()};
    for(const id of ['amira','ibrahim','youssef','miriam','lena','nour','bishoy'])f['rel_'+id]=pick([-4,0,20,50,80,100]);
    for(const id of ['ministry','keepers','gebali','vasse','bedouin','nubian'])f['rep_'+id]=pick([-65,0,20,50,80,100]);
    return V.launch({ch:4,name:'Noor',bg:pick(['journalist','inspector','archaeologist','fixer']),gender:'f',egyptian:bit(),
        f,room:null,x:12,y:24,progress:{},visited:{},route:[4],money:pick([0,100,3000,100000,400000]),time:28000,
        bag:{},xp:{nubian:pick([0,100,450])},notes:[],gallery:[],next:5},false,false);
}
function handoff(c){
    const f=c.f;
    const fields={4:'ch4_flood ch4_grid house_2 bc1_original',5:'house_3 ch5_ride ch5_margin',6:'ch6_depart ch6_road',
        7:'ch7_depart ch6_word',8:'ch8_depart ch8_reading ch8_met house_4 ch6_word',9:'house_5 ibrahim_fate bc1_side',
        10:'ch10_complete radwan_path',11:'ch11_complete ch11_philae house_6',12:'ch12_complete',13:'ch13_complete ch13_key_source lena_choice',
        14:'ch14_complete ch14_book bc3_library'};
    for(const k of fields[c.ch].split(' '))assert(f[k],c.def.title+' missing '+k);
    if(c.ch===4)assert.equal(f.ch4_rolls,f.ch4_mahrous?40:70);
    if(c.ch===6)assert.equal(c.next,f.ch6_road==='siwa'?7:8);
    if(c.ch===8)assert(c.has('Word of Amun'));
    if(c.ch===9)assert.equal(typeof f.bc2_book_opened,'boolean');
    if(c.ch===13)assert.equal(f.ch13_key_source,f.ch13_bypass?'squeeze':'serabit');
}
function journey(j){
    const c=start(j);
    let claimant;
    for(let turn=0;turn<1050&&!c.ending;turn++){
        const name=c.def.title,d=c.def;
        if(!regions.has(name)){
            assert.equal(new Set(d.places.map(p=>p[0])).size,16,name);
            assert.equal(new Set(d.sides.map(q=>q.id)).size,d.sides.length,name);
            regions.set(name,[d.main.length,d.sides.length,d.sides.reduce((n,q)=>n+q.steps.length,0)]);
        }
        if(!c.local.main){
            d.intro.forEach(x=>clean(x,c));
            for(const p of c.places)for(const a of [p.who,p.talk,p.detail,p.exhibit])clean(a,c);
        }
        if(!V.current(c)){
            handoff(c);
            if(c.ch===9)claimant=c.f.claimed;
            if(c.ch===14){V.finish(c);break;}
            assert(c.next>c.ch&&c.next<=14,name+' invalid next chapter');
            c.local.complete=true;
            V.travel(c,c.next,true);
            continue;
        }
        const goal=c.goal(),p=c.place(goal.at);
        assert(p&&V.canRide(c,p),[name,goal.at,goal.title].join(' / '));
        const main=V.leads(c,p,goal.spot).find(x=>x.main),ls=[];
        assert(main&&V.choices(c,main.step).length,goal.title);
        if(j%5&&(j%10!==6||![10,11].includes(c.ch)))for(const q of d.sides){
            const i=c.local.sides[q.id]??0;
            if(i<0)continue;
            const s=q.steps[i];
            if(s.when&&!s.when(c))continue;
            const place=c.place(V.value(s.at,c));
            assert(place,q.id);
            if(!V.canRide(c,place)){
                assert(!i||c.f.bound,[name,q.id,i,'stranded'].join(' / '));
                continue;
            }
            assert(V.choices(c,s).length,name+' no choice for '+q.id);
            ls.push({q,i,step:s,title:q.title});
        }
        const lead=ls.length&&(j%5===1||j%5===2||rand()<.7)?pick(ls):main;
        const s=lead.step,id=name+'/'+(lead.q?.id||'main')+'/'+lead.i,opts=V.choices(c,s);
        clean(s.text,c);clean(s.goal,c);if(s.who)clean(s.who,c);
        if(locked)record([id,V.value(s.text,c),V.value(s.goal,c),opts.map(a=>V.value(a[0],c))]);
        opts.forEach(a=>clean(a[0],c));
        const fire=opts.find(o=>V.text(o[0],c)==='Burn the archive.');
        const o=fire||(j%7===0?opts[0]:j%7===1?opts[opts.length-1]:pick(opts));
        scenes.add(id);labels.add(id+'-'+V.value(o[0],c));
        c.dialog=null;V.select(c,lead,o);selections++;
        if(locked)record([V.value(o[0],c),c.money,c.dialog?.text]);
        if(c.dialog){clean(c.dialog.text,c);clean(c.dialog.who,c);}
        assert(c.money>=0&&Number.isFinite(c.money)&&Number.isFinite(c.time),id);
    }
    handoff(c);
    if(locked)record([c.ending,c.route,c.report,c.f,c.bag]);
    const f=c.f;
    assert(c.ch===14&&c.ending&&c.report.length>10);
    assert.equal(f.claimed,claimant);
    assert.equal(!!f.claim_lost,!!(claimant&&f.ch14_book==='read'&&!f.bound));
    if(f.takeover)assert(c.ending==='sell'&&!f.ch14_paid&&f.ch14_book==='taken');
    if(f.ch14_shared)assert(c.ending==='reveal'&&f.ch13_column_pledges.length>=2);
    if(f.ch12_left_in_place)assert(!c.report.some(x=>x.body.includes('Ballana 60.')));
    for(const p of c.report){clean(p.title,c);clean(p.body,c);clean(p.art,c);}
    outcomes.add(c.ending+'/'+f.ch14_book);
    itineraries.add(c.route.join(',')+(f.ch13_bypass?'B':'A'));
}
function edges(){
    const c=start(0);
    c.f={rep_ministry:-90,rep_keepers:-90,rep_gebali:-90,rel_amira:-90,radwan_path:'corrupt',ch13_column_pledges:['readers']};
    assert(final.access(c).emergency);
    c.f.ch13_column_pledges.push('river');
    assert(final.access(c).local&&!final.access(c).emergency);
    c.f.vasse_offer=true;
    assert(final.access(c).buyer);
    c.f={};
    assert.equal(final.recover(c).length,0);
    for(const intervention of [{lena_choice:'defect'},{radwan_path:'honest'},{rep_gebali:80},{miriam_state:'saved'}]){
        c.f=intervention;assert.equal(final.recover(c).length,1);
    }
    c.f={};c.xp.stealth=700;assert.equal(final.recover(c).length,1);
}
for(let j=0;j<journeyCount;j++)journey(j);
edges();
if(journeyCount>=300){
    assert.equal(regions.size,12);assert.equal(itineraries.size,8);
    assert.equal(outcomes.size,17);assert.equal(games.size,20);
}
console.log({journeyCount,selections,regions:Object.fromEntries(regions),scenes:scenes.size,choices:labels.size,
    routes:itineraries.size,outcomes:Array.from(outcomes).sort(),activities:games.size});

if(locked){
    assert.equal(trace.digest('hex'),baseline[first],'The story trace for seed '+first+' differs from P2.20');
    console.log('P2.20 story trace matched',first);
}
