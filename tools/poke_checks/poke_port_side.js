// Optional Port Said routes. Uses the actual scene choices and activity controllers.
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
            const check=(ok,message)=>{if(!ok)throw Error(message+' at '+Story.cur+' in '+Game.map.key);};
            const original=Game.SAVE;
            let slot=original+'_ps_side';
            while(localStorage.getItem(slot)!==null)slot+='_';
            Game.SAVE=slot;
            const ids=['pedestal','wedding','scales','pilot','press','letters','ships','simsim','light'];
            const a=k=>sflag('c1d_'+k);
            const areas={
                magdy_studio:'INT_STUDIO',wedding:'INT_HOUSE6_1D',translate:'INT_AGENT1D',
                ledger:'INT_DIETER1D',medal:'INT_CUSTOMS1D',poster:'INT_STORE1D',lighttop:'INT_LIGHTHOUSE1D'
            };
            function speak(id){
                check(!Dlg.active&&!Mini.cur,'unexpected interaction before '+id);
                const key=areas[id],camp=Game.maps.ch1;
                const map=key?Game.maps[key]||(Game.maps[key]=buildRoom(key,window.POKE_MAP,camp.spawn)):camp;
                Game.enter(map);
                const e=map.ents.find(q=>q.id==='c1d_'+id);
                check(e&&scriptFor(e),'missing scene '+id);
                Game.examine(e);check(Dlg.active,'cannot examine '+id);
                Game.draw();
            }
            function pick(name){
                check(Dlg.active,'no dialogue for '+name);
                Dlg.page=Dlg.pages.length-1;Dlg.shown=Dlg.len();Dlg.ct=1;
                if(name){
                    const i=Dlg.choices?.findIndex(k=>k.includes(name));
                    check(i>=0,'no '+name+' in '+JSON.stringify(Dlg.choices));
                    Dlg.csel=i;
                }
                Dlg.update(0,{ok:true});
            }
            function response(who,what){speak(who);pick(what);}
            function mini(kind,back=false){
                const s=Mini.cur;
                check(s?.kind===kind,'expected '+kind);
                // The separate activity checks cover the instruction card.
                s.howto=false;s.lock=false;
                const pulse=(i={},keys={})=>Mini.update(.04,i,keys);
                Game.draw();
                if(back)pulse({back:true});
                else if(kind==='portLock'){
                    while(!s.result){
                        const j=Mini.G.binding(s);
                        while(s.sel!==j)pulse({right:true});
                        const pin=s.pins[j];
                        while(!s.result&&pin.key+pin.p<44)pulse({},{act:true});
                        pulse();
                    }
                    check(s.result.opened,'lock failed');
                }else if(kind==='portFish'){
                    // A hooked fish on its final frame. Verify the catch and the local seller.
                    Object.assign(s,{ph:'reel',fish:'Red snapper',fy:.4,ft:.4,fT:3,zone:.35,prog:.999});
                    pulse();
                }else pulse({tool:true,ok:true});
                check(s.result,'no result for '+kind);
                for(let i=0;i<16&&Mini.cur===s;i++)pulse({ok:true});
                check(Mini.cur!==s,'did not finish '+kind);
            }
            function recover(){
                check(Game.save(),'failed save');
                const saved=JSON.stringify([Story.s.flags,Game.bag,Story.s.storyFile]);
                Game.load();
                check(JSON.stringify([Story.s.flags,Game.bag,Story.s.storyFile])===saved,'save drift');
            }
            try{
                Game.player.name='Ola';Game.player.bg='journalist';Game.newGame();
                Game.state='play';Dlg.active=false;
                for(const k of ['c1d_hotel','c1d_studio','c1d_claire','c1d_magdy'])sflag(k,true);
                sflag('c1d_rate',500);
                const cash=money();
                response('barber','directions');pick();
                response('pedestal','Frame');mini('portPhoto',true);
                check(!a('steps_photo'),'cancelled shot recorded');
                response('pedestal','Frame');mini('portPhoto');pick('Another time');
                response('pedestal','caption');pick('Three women');
                response('magdy_studio','two wedding');pick('second booking');pick();
                response('wedding','newlyweds');mini('portPhoto');pick('Another time');
                response('wedding','Show her');pick('two.');
                response('magdy_studio','commission');pick('anniversary');mini('portPhoto');pick();
                response('fishseller','Test the');mini('portScales',true);
                check(!a('scales'),'abandoned scales');
                response('fishseller','Test the');mini('portScales');pick();
                response('fishseller','free supper');
                response('pedestal','rod');mini('portFish');
                check(hasItem('Bluefish'),'no local catch');
                response('fishseller','Sell your catch');check(!hasItem('Bluefish'),'fish unsold');
                response('pilot','record');pick('private');
                pick();
                response('ferrye','crowd');pick();
                check(!hasItem('Press card')&&a('card_lost'),'theft did not stick');
                recover();
                response('pffountain','let him go');
                check(hasItem('Press card')&&!a('card_lost'),'lost press card');
                response('balconywoman','French');pick('over tea');pick();
                for(let i=0;i<5;i++){
                    response('shipboy','Wait for');mini('portPhoto');pick();
                    if(i===2)recover();
                    check(a('ship_count')===i+1,'missed ship');
                }
                response('simsim','wire');response('lakefisher','Echo');response('simsim','Record');pick();
                response('bollards','harbour');mini('portPhoto');pick();
                response('pfwoman','picture');mini('portPhoto');pick();
                response('translate','Three launches');pick();check(!a('crew_job'),'translation error paid');
                response('translate','Three trips');pick();
                response('pffountain','subtitle');pick('Last ferry in');pick();
                response('lhcare','plaque');pick();response('lighttop','Climb');mini('portPhoto');pick();
                check(!a('light_slide')&&Story.s.clock>=1080,'incorrect sunset');
                response('medal','drawer');pick();response('poster','Unroll');pick();
                response('magdy_studio','clasp');pick('broken clasp');mini('portLock');pick();
                check(skillLevel('lockpicking')>=1,'clasp practice');
                response('ledger','lock');mini('portLock');mini('portPhoto',true);
                check(!a('sec_ledger'),'missing photo still credited');
                response('ledger','Photograph');mini('portPhoto');pick();
                recover();
                for(const id of ids)check(a(id)&&Story.s.tasks.find(t=>t.id==='c1d_sq_'+id)?.done,'side quest '+id);
                for(const id of ['sec_medal','sec_poster','sec_ledger','translated','job_port','job_tourists','job_wedding','crew_job'])check(a(id),'missing '+id);
                check(a('pilot')==='private'&&a('wedding')==='studio'&&a('press')==='spared'&&a('pedestal')==='chairs','permissions');
                check(['ps_pilot','ps_ledger'].every(id=>Story.s.storyFile.find(e=>e.id===id)),'evidence');
                check(PortSide.summary().length===10&&money()-cash===180+320+260+45+140+150+200+225,'summary or pay');
                check(Story.s.ledger.length===9&&a('rate')===500&&!sflag('c1_exit')&&!sflag('codex')&&!sflag('ch1_complete'),'story changed');
                const result={stories:ids.length,secrets:3,films:Story.s.photos.length,pay:money()-cash};
                // Re-enter from fresh state and take the other consent options and recovery path.
                Game.newGame();Dlg.active=false;
                for(const k of ['c1d_hotel','c1d_studio','c1d_claire','c1d_magdy'])sflag(k,true);
                response('barber','directions');pick();response('pedestal','Frame');mini('portPhoto');pick('1956');
                response('magdy_studio','two wedding');pick('second booking');pick();
                response('wedding','newlyweds');mini('portPhoto');pick('private');
                response('pilot','record');pick('quote');pick();
                Story.s.clock=1300;response('lhcare','plaque');pick();
                response('lighttop','slide');mini('portPhoto');pick();
                response('ferrye','crowd');pick();response('ferrye','cross back');
                check(a('pilot')==='quote'&&a('wedding')==='family'&&a('press')==='returned'&&a('pedestal')==='statue'&&a('light_slide'),'alternate choices');
                check(hasItem('Press card')&&!a('card_lost'),'deckhand recovery');
                return result;
            }finally{
                localStorage.removeItem(slot);
                Game.SAVE=original;
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Port Said stories passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
