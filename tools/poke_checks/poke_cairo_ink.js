// Verify both branches of every working drawing against the actual pavement,
// note pins, old saves and alternate ways to share the map at the lodgings.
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
            const orig=Game.SAVE;
            let key=orig+'_ink_test';
            while(localStorage.getItem(key)!==null||localStorage.getItem(key+'_cairo')!==null)key+='_';
            Game.SAVE=key;
            const slot=key+'_cairo',A=CairoInk;
            let c,walks=0,visits=0;
            function check(b,s){if(!b)throw Error(s+' / '+c?.dialog?.who+' / '+c?.show);}
            function step(k,keys={}){
                Game.keys=keys;Game.I=k?{[k]:true}:{};
                Game.update(.05);Game.I={};Game.keys={};
                if(Game.err)throw Game.err;
            }
            function read(){
                for(let n=0;n<60&&c.dialog&&!Array.isArray(c.dialog.next);n++)step('ok');
            }
            function choose(label){
                read();
                const d=c.dialog;
                const i=d.next.findIndex(([s])=>s.includes(label));
                check(i>=0,'missing '+label);
                for(let j=0;j<20&&d.sel!==i;j++)step('down');
                for(let j=0;j<20&&c.dialog===d;j++)step('ok');
                check(c.dialog!==d,'missed choice '+label);
                read();
            }
            function go(id){
                c.go(id);for(let j=0;j<8;j++)step();
                check(Cairo.nearby(c)?.kind==='door','entry '+id);
            }
            function begin(){
                Cairo.preview();c=Cairo.current;
                choose('Leave quietly');
                if(c.dialog?.who==='New departure')choose('Start this route');
                c=Cairo.current;c.money=0;choose('Help push');
                check(c.f.stage==='roof','opening');
            }
            function reload(){
                const before=JSON.stringify(c.f);
                Cairo.open();c=Cairo.current;
                check(!c.dialog&&JSON.stringify(c.f)===before,'flags after reload');
            }
            function visit(m,v,expect){
                go(m.stop);
                check(!c.notes.some(n=>n.title===m.title),'unearned note');
                c.x=m.x;c.y=m.y+18;
                check(!Cairo.nearby(c),'unearned interaction '+m.id);
                go(m.stop);
                c.f['street_'+m.id]=v[0];A.hint(c,m.id,v[0]);
                step('casebook');step('down');
                check(CairoView.pages(c)[c.sel].track===m.stop,'missing journal direction');
                step('track');check(!c.show&&c.pin===m.stop&&!c.streetPin,'lost pin');
                const key=m.sign==='west'?'left':'right';
                for(let j=0;j<150&&Math.abs(c.x-m.x)>7;j++)step('',{[key]:true});
                const n=Cairo.nearby(c);
                check(n?.kind==='trace'&&n.id===m.id,'blocked pavement '+m.id);
                walks++;step('ok');
                check(c.dialog.text.includes(v[1])&&c.dialog.art===m,'wrong sketch '+m.id);
                Game.draw();
                if(expect){
                    for(let j=0;j<9&&c.dialog?.art;j++)step('ok');
                    check(c.dialog?.who.includes(expect),'premature introduction');
                }
                read();reload();
                check(c.f['ink_'+m.id]===v[0],'lost sketch');
                const page=CairoView.pages(c).find(n=>n.title===m.title);
                check(page&&!page.track,'finished note has a pin');
                const notes=JSON.stringify(c.notes);
                step('ok');read();check(JSON.stringify(c.notes)===notes,'duplicate note');
                step('track');visits++;
            }
            function rent(){
                go('roof');step('ok');
                c.y=165;c.stop=0;step('ok');choose('Run tea downstairs');
                check(c.f.stage==='cafe','roof route');
            }
            try{
                for(const which of ['wall','cab']){
                    const early=which==='wall';
                    begin();
                    const prior=JSON.stringify(c.old),first=early?'a':'b';
                    if(!early)rent();
                    check(!A.option(c),'map too early');
                    for(let j=0;j<2;j++){
                        const m=A.marks[j];
                        visit(m,m[first],j?(early?'Youssef':'Umm Hassan'):null);
                    }
                    if(early)rent();
                    go('roof');step('ok');c.y=165;c.stop=0;step('ok');
                    choose('Turn the map');check(c.dialog.art==='map','missing sketches');Game.draw();
                    choose('Keep working');check(!c.f.street_map,'deferral');reload();
                    step('ok');choose('Turn the map');choose(early?'Pin them':'Fold them');
                    reload();check(c.f.street_map===which&&A.goodbye(c),'missing map choice');
                    step('map');Game.draw();step('map');
                    check(CairoCorners.visible(c,'roof')===early,'unearned public suggestion');
                    if(early){
                        step('map');
                        for(let j=0;j<8;j++){
                            const d=c.districts[c.col];
                            step('casebook');check(c.dialog?.who.includes(d.name),'wrong guest note');
                            choose('Back to the map');check(c.show==='map','guest map return');
                            step('right');
                        }
                        step('casebook');choose('Mark ');
                        check(c.pin&&c.place(c.pin).district===c.districts[c.col].id,'guest directions');
                        step('track');
                    }else{
                        const s=CairoAtlas.stops[4];
                        c.room=null;c.x=s.x;c.y=s.y+22;c.stop=0;
                        step('ok');check(c.show==='taxi','rank');
                        step('casebook');choose('Choose my own');
                        check(c.show==='taxi','declined suggestion');
                        step('casebook');choose('Show me');
                        check(c.show==='taxi'&&CairoCorners.target(c)?.street,'directions');
                        const dest=c.streetPin;step('ok');check(c.trip,'ride');
                        step('ok');check(c.streetPin===dest&&CairoCorners.target(c)?.street,'lost pavement pin');
                        step('track');
                    }
                    for(const m of A.marks.slice(2))visit(m,m[first],null);
                    check(c.f.stage==='cafe'&&c.money===0&&JSON.stringify(c.old)===prior,'changed story');
                    c.finish();
                    const frozen=JSON.stringify(c.handoff);
                    check(c.handoff.flags.street_map===which,'map absent in handoff');
                    choose('Keep exploring');go('roof');step('ok');c.y=165;c.stop=0;step('ok');
                    choose('Look at the sketches');
                    check(frozen===JSON.stringify(c.handoff),'departure rewritten');
                }
                return {walks,visits,sharing:2};
            }finally{
                localStorage.removeItem(slot);localStorage.removeItem(key);Game.SAVE=orig;
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Cairo sketch map passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
