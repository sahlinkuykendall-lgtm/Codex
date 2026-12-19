// Visit every new address and complete every local story with normal menu inputs and disposable storage.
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
            const check=(ok,msg)=>{if(!ok)throw Error(msg);};
            const oldSettings=Game.SET,oldSlot=Game.SAVE,before={...Game.set};
            let key=Game.SAVE+'_local_stories';
            while(['','_settings','_alex','_cairo'].some(k=>localStorage.getItem(key+k)))key+='_';
            Game.SET=key+'_settings';Game.SAVE=key;
            const pairs=[
                ['florist','framer'],['violin','radio'],['ceramics','tea'],
                ['oven','wheels'],['reels','buttons'],['fruit','drums'],
                ['cases','parcels'],['watches','canteen'],['news','stamps'],
                ['clay','fountain'],['carver','school'],['reed','seeds'],
                ['sails','oars'],['nets','birds'],['kitchen','ferry'],
                ['lens','film'],['records','sweets'],['lawcopy','atlas'],
                ['brass','inlay'],['spice','coffee'],['textile','perfume'],
                ['bindery','paper'],['glass','mosaic'],['candles','music']
            ];
            const extras={
                florist:{street_gallery:'window'},fruit:{ch2_band:'brass'},cases:{street_printers:'ramp'},
                carver:{ch2_tomb:'home'},sails:{},kitchen:{street_dock:'bell'},lens:{street_museum:'album'},
                lawcopy:{},textile:{ch2_view:true},glass:{street_mould:true},candles:{street_church:'choir'}
            };
            let c;
            const step=k=>{c.stop=0;Cairo.update(.04,{[k]:true});};
            const outcomes=new Set(),seen=new Set(),items=new Set();
            function enter(kind){
                const id='local_'+kind;
                c.go(id);step('ok');check(c.room===id,'door '+kind);
                if(!seen.has(id)){
                    seen.add(id);
                    Game.draw();
                    c.x=92;c.y=199;step('ok');
                    check(c.dialog?.who===CairoLocal.exhibit(id)[0],'exhibit '+kind);
                    items.add(c.dialog.who);select();
                    delete c.bag.Canteen;
                    c.x=388;step('ok');check(c.bag.Canteen===1,'water '+kind);select();
                }
                c.x=240;c.y=170;step('ok');check(c.dialog,'host '+kind);
            }
            function select(index=0){
                const d=c.dialog;
                if(Array.isArray(d.next)){
                    check(index<d.next.length,'missing option '+index+' in '+c.room);
                    d.sel=index;
                }
                for(let i=0;i<12&&c.dialog;i++)step('ok');
                check(!c.dialog,'unfinished conversation in '+c.room);
            }
            function follow(kind){
                step('casebook');step('down');step('track');
                check(!c.show&&c.pin==='local_'+kind&&!c.streetPin,'lost lead '+kind);
                step('map');check(c.local&&CairoLocal.selected(c).id===c.pin,'map lead '+kind);
                step('tool');check(!c.local,'return to landmarks');step('tool');
                check(c.local&&c.sel===0,'list reset');step('back');step('track');
                check(!c.pin&&c.target().id==='cafe','reset to main lead');
            }
            try{
                Cairo.preview();Cairo.current.dialog.next[0][1]();
                c=Cairo.current;c.dialog=null;c.film=null;c.time=720;c.money=0;
                const arrival=JSON.stringify(c.old);
                for(const [a,b] of pairs){
                    const id='local_'+a,done=id+'_done',n=extras[a]?3:2;
                    for(let i=0;i<n;i++){
                        c.f={stage:'cafe',...(i===2?extras[a]:{})};
                        c.notes=[];c.bg='archaeologist';c.old=JSON.parse(arrival);
                        if(i===2&&a==='sails'){c.bg='fixer';c.old.ch1c_zaki_saved=true;}
                        if(i===2&&a==='lawcopy')c.old.c1_exit='convoy';
                        const prior=JSON.stringify(c.old);
                        if(!i){
                            enter(b);select();check(!c.f[id],a+' chosen too soon');follow(a);
                            enter(a);select(2);check(!c.f[id],a+' not deferred');
                        }
                        enter(a);select(i);
                        check(c.f[id]&&!c.f[done],'missing choice '+a+' '+i);
                        const name=c.f[id];
                        c.autosave();Cairo.revisit();c=Cairo.current;
                        check(c.room===id&&c.f[id]===name,'reload '+a);
                        follow(b);enter(b);select(1);check(!c.f[done],'cannot defer '+b);
                        enter(b);select();check(c.f[done]&&!c.notes[0].track,'unresolved '+b);
                        const total=c.notes.length;
                        enter(a);select();enter(b);select();
                        check(c.notes.length===total&&c.f[id]===name&&c.f[done],'repeat '+a);
                        check(c.f.stage==='cafe'&&c.money===0&&prior===JSON.stringify(c.old),'story mutation '+a);
                        outcomes.add(id+'/'+name);
                    }
                }
                check(seen.size===48&&items.size===48&&outcomes.size===59,'coverage');
                return {doors:seen.size,exhibits:items.size,stories:pairs.length,outcomes:outcomes.size};
            }finally{
                for(const suffix of ['','_settings','_alex','_cairo'])localStorage.removeItem(key+suffix);
                Game.SAVE=oldSlot;Game.SET=oldSettings;Game.set=before;
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Cairo local stories passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
