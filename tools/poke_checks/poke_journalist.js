// Run from the project root. Cross each entrance and departure with both fee choices.
// Start each run on the train platform. Place the player near distant doors, then
// walk through them and use the game controls, including activity cancellations.
const path = require('path');
let pw;
try { pw = require('playwright'); }
catch (e) { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium } = pw;
const ROOT = path.resolve(__dirname, '../..');
const LAUNCH = process.env.CHROMIUM ? {executablePath:process.env.CHROMIUM} :
    (require('fs').existsSync('/opt/pw-browsers/chromium') ? {executablePath:'/opt/pw-browsers/chromium'} : {});

(async () => {
    const browser=await chromium.launch(LAUNCH);
    try {
        const p=await browser.newPage({viewport:{width:960,height:600}});
        const errors=[];
        p.on('pageerror',e=>errors.push(e.message));
        await p.goto('file://'+ROOT+'/poke.html');
        await p.waitForFunction(()=>window.POKE_READY);
        const passed=await p.evaluate(()=>{
            const old=Game.SAVE;
            let slot=old+'_journalist';while(['','_cairo','_alex'].some(s=>localStorage.getItem(slot+s)!==null))slot+='_';
            Game.SAVE=slot;
            const unique=new Set(),positions=new Set();
            let loads=0,i=0,scenario='';
            function check(cond,label){
                if(!cond)throw Error([scenario,label,clockStr(),Game.map.key,Story.cur,JSON.stringify(Dlg.choices),Mini.cur?.kind].join(' | '));
            }
            function step(k='',held={}){
                Game.I=k?{[k]:true}:{};Game.keys=held;Game.update(.05);Game.I={};Game.keys={};
                if(Game.err)throw Game.err;
            }
            function pick(which=0){
                check(Dlg.active,'no conversation at '+which);
                if(Dlg.choices){
                    const index=typeof which==='string'?Dlg.choices.findIndex(s=>s.includes(which)):which;
                    check(index>=0&&index<Dlg.choices.length,'missing option '+which);
                    Dlg.csel=index;
                }
                Dlg.page=Dlg.pages.length-1;Dlg.shown=Dlg.len();Dlg.ct=1;step('ok');
            }
            function read(){
                for(let n=0;Dlg.active&&!Dlg.choices&&n<14;n++)pick();
            }
            function settle(){
                for(let n=0;Game.fade&&n<35;n++)step();
                check(!Game.fade,'fade never ended');read();
            }
            function reload(){
                const before=JSON.stringify([Story.s.flags,Game.bag,money()]);
                check(Game.save(),'save');Game.load();step();settle();loads++;
                check(before===JSON.stringify([Story.s.flags,Game.bag,money()]),'lost flag on load');
            }
            function place(x,y,dir=DIR.up){
                check(!Game.solidAt(x,y),'blocked spawn '+[x,y]);
                Object.assign(Game.player,{x,y,dir});
            }
            function use(script){
                const e=Game.findTarget();check(e&&scriptFor(e)===script,'missing target '+script+' got '+(e&&scriptFor(e)));
                step('ok');check(Dlg.active,'no text '+script);
            }
            function door(key){
                check(Game.map.outdoor,'expected outside');
                const d=Game.map.doors.find(q=>q.to===key);
                place(d.x+d.w/2,d.y+d.h+12);
                for(let j=0;j<12&&!Game.fade;j++)step('',{up:true});
                settle();check(Game.map.key===key,'could not enter '+key);positions.add(key);
            }
            function out(){
                const r=Game.map;place(r.spawn[0],r.spawn[1]);
                for(let n=0;!Game.fade&&n<20;n++)step('',{down:true});
                settle();check(Game.map.outdoor,'could not leave '+r.key);
            }
            function approach(script){
                for(let j=0;j<55;j++){
                    const e=Game.findTarget();if(e&&scriptFor(e)===script)break;
                    step('',{up:true});
                }
                use(script);
            }
            function activity(name,cancel=false){
                check(Mini.cur?.kind===name,'expected '+name);
                for(let n=0;n<7;n++)step();
                step(cancel?'back':'tool');
                for(let n=0;!Mini.cur.result&&n<24;n++)step('ok');
                check(!!Mini.cur.result&&!!Mini.cur.result.ok!==cancel,'activity result');
                for(let n=0;n<12;n++)step();
                step('ok');check(!Mini.cur,'unfinished activity');
            }
            function run(){
                const pay=i%2===0,exit=['quiet','legal','deal'][Math.floor(i/2)%3],
                    access=['bribe','vest','fence'][Math.floor(i/6)],
                    papers=['buyer','clerk','delivery'][(Math.floor(i/2)+Math.floor(i/6))%3],
                    crane=(i+Math.floor(i/6))%2,photo=i%3!==1,fee=i%4<2?500:300;
                scenario=[i,papers,access,exit,pay].join('/');
                Object.assign(Game.player,{name:'Nadia',gender:'f',bg:'journalist',choices:{...CHOICES_F}});
                Game.newGame();Game.state='play';
                // Each evaluation is synchronous. Fire the same opening as the delayed train call.
                const later=i%4===3;
                startDialogue('c1d_start');pick(later?1:0);
                if(!later){pick(i%2);pick();}
                check(!!sflag('c1d_missed_call')===later&&money()===12000,'first call');
                const man=Game.map.ents.find(e=>e.id==='c1d_magdy');
                place(man.x,man.y+18);use('c1d_magdy');pick(i%2);pick();pick();
                door('INT_HOTEL1D');place(110,119);use('c1d_desk');pick(i%2);pick();read();out();
                door('INT_STUDIO');
                if(later){approach('c1d_call_back');pick();pick(i%2);pick();}
                check(sflag('c1d_claire')&&sflag('c1d_greeting')===(i%2?'coffee':'joke'),'Claire and Magdy');
                approach('c1d_magdy_studio');pick();pick();pick(fee===500?0:1);read();out();
                check(sflag('c1d_rate')===fee&&sflag('c1d_studio'),'agreement');
                if(i===0)reload();
                door('INT_AGENT1D');approach('c1d_clerk');
                if(!i){pick(1);activity('portForms',true);pick();}
                pick(['buyer','clerk','delivery'].indexOf(papers));
                if(papers==='clerk')activity('portForms');
                read();pick();out();check(sflag('c1d_papers')===papers,'shipping copy');
                door('INT_CAFE1D');approach('c1d_dieter');pick(i%2);read();out();
                if(i===1){clockAdvance(2200);step();check(Story.s.clock<=clockAt(1,25),'missed night');}
                if(Story.cur==='needs_tut')pick();read();
                place(41*TILE,39*TILE-5,DIR.down);use('c1d_gate');
                if(!i){pick(2);activity('portClimb',true);}
                pick(['bribe','vest','fence'].indexOf(access));
                if(access==='fence')activity('portClimb');
                read();settle();check(sflag('c1d_entry')===access&&PortReport.inYard(),'gate');
                reload();
                if(!i){
                    place(41*TILE-25,45.5*TILE+9);
                    for(let n=0;n<600&&!Dlg.active;n++)step();
                    check(Story.cur==='c1d_light_alert','searchlight');pick(1);
                }
                place(48*TILE,53*TILE+9);use('c1d_row');pick(crane?1:0);
                if(crane){
                    const missed=i%4===1;activity('portPhoto',missed);if(missed)pick(0);
                }
                pick();pick();settle();
                check(Game.map.key==='INT_CONTAINER1D'&&sflag('c1d_watch')===(crane?'crane':'hide'),'inspection');
                if(i%3===0){reload();place(48*TILE,53*TILE+9);use('c1d_row');pick();settle();}
                approach('c1d_crate');
                if(!i){pick();activity('portPhoto',true);}
                pick(photo?0:1);if(photo)activity('portPhoto');
                check(Game.bag['The Codex']===1&&sflag('c1d_crate_photo')===photo,'case');
                pick();pick(i%3===1?1:0);
                if(i%3!==1){activity('portChase',!i);if(!i)pick(0);}
                read();settle();check(Game.map.key==='INT_FERRY1D','no ferry');
                if(i%2===0)reload();
                approach('c1d_deck');if(i===0)Story.s.money=0;
                const balance=money();pick(pay?0:1);pick();settle();
                check(sflag('ch1d_magdy_paid')===pay&&!!Game.bag['Magdy’s negatives']===pay,'film custody');
                check(Game.map.outdoor&&Game.player.x>70*TILE&&Tracker.target(),'ashore');reload();
                place(71*TILE,28*TILE+12);use('c1d_ferrye');pick();settle();
                check(Game.player.x<62*TILE,'return crossing');
                door('INT_STATION1D');approach('c1d_train');
                if(!i){pick(2);pick(1);check(money()===0,'declined fee');}
                pick(['quiet','legal','deal'].indexOf(exit));pick();
                const h=sflag('c1_handoff');
                check(EndCard.open&&h?.c1_exit===exit&&h.ch1d_magdy_paid===pay&&h.bag['The Codex']===1,'departure');
                check(h.money===balance-(pay&&balance>=fee?fee:0)+(exit==='deal'?5000:0),'money changed');
                check(h.storyFile.some(page=>page.id==='crate'),'missing notebook');
                check(exit!=='legal'||h.relations.amira===15&&h.reputation.ministry===10,'Ministry');
                EndCard.update(1.05,{cam:true});
                if(Cairo.current.dialog?.who==='Two departures')Cairo.current.dialog.next[1][1]();
                check(Game.state==='cairo'&&JSON.stringify(Cairo.current.old)===JSON.stringify(h),'handoff');
                unique.add([access,exit,pay].join('/'));
            }
            try{
                for(;i<18;i++){
                    run();
                    if(window.gc)window.gc();
                }
                check(unique.size===18,'coverage');
                return {journeys:unique.size,loads,rooms:[...positions]};
            }finally{
                for(const suffix of ['','_cairo','_alex'])localStorage.removeItem(slot+suffix);
                Game.SAVE=old;
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Port Said passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
