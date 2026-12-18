// Integration checks for the evening roster, the fossil station, and the night school.
const path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium } = pw;
const ROOT = path.resolve(__dirname, '../..');
const LAUNCH = process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : (require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
(async () => {
    const browser = await chromium.launch(LAUNCH);
    try {
        const p = await browser.newPage({viewport:{width:1440,height:900}});
        const errors=[];
        p.on('pageerror', e => errors.push(e.message));
        await p.goto('file://' + ROOT + '/poke.html');
        await p.waitForFunction(() => window.POKE_READY);
        const passed=await p.evaluate(()=>{
            let checks=0;
            const must=(ok,name)=>{if(!ok)throw Error(name);checks++;};
            const find=id=>Game.map.ents.find(e=>e.id===id);
            const by=id=>{
                const e=find(id);
                must(e&&!e.gone,'missing '+id);
                const x=e.x+e.w/2,y=e.y+e.d+14;
                Object.assign(Game.player,{x,y,dir:DIR.up});
                must(!Game.solidAt(x,y)&&Game.findTarget()===e,'cannot reach '+id);
                return e;
            };
            const act=(e,i)=>{
                Game.examine(e);
                must(Dlg.active&&Dlg.choices?.[i],'no option '+i+' for '+e.id);
                Dlg.page=Dlg.pages.length-1;
                Dlg.shown=Dlg.len();Dlg.ct=1;Dlg.csel=i;
                Dlg.update(.05,{ok:true});
                for(let j=0;j<15&&Dlg.active&&!Dlg.choices;j++){
                    Dlg.shown=Dlg.len();Dlg.update(.05,{ok:true});
                }
                must(!Dlg.active,'scene stuck '+e.id);
            };
            Game.player.bg='archaeologist';Game.player.name='Asim';
            Game.resetWorld();Game.enter(Game.maps.ch1);Game.state='play';
            sflag('met_rais',true);Game.hintT=40;area().sync();
            const f=Story.s.flags;
            const crew=['camera','type','ink'];
            for(const away of crew){
                f.school_away=away;f.school_extra=false;Game.enter(Game.map);
                must(find('school_'+away).gone,'random assignment');
                for(const id of crew)if(id!==away)by('school_'+id);
            }
            must(find('school_mail').gone,'too early for the mail');
            const start=Story.s.clock;
            Story.s.clock=clockAt(0,15);GizaChance.step();
            must(find('school_mail').gone,'no arranged visit');
            f.school_extra=true;GizaChance.step();by('school_mail');
            f.school_extra=false;Story.s.clock=start;GizaChance.step();
            act(by('school_type'),2);must(!f.school_type,'leaving free');
            act(by('school_type'),0);act(by('school_camera'),1);
            must(hasItem('Contact strip')&&GizaCasebook.evidence().some(c=>c.id==='strip'),'photo entered in file');
            must(!GizaCasebook.evidence().some(c=>c.id==='petition'),'no unsigned petition');
            sflag('desk_seen',true);
            const link=steps=>{
                GizaCasebook.open(true);
                Menu.update(.04,{ok:true});
                for(let n=0;n<steps;n++)Menu.update(.04,{down:true});
                Menu.update(.04,{ok:true});Menu.update(.04,{casebook:true});
            };
            const xp=skillsState().investigation;
            link(0);link(0);link(1);
            must(f.case_count===2&&skillsState().investigation===xp+16,'two unique deductions');
            GizaChance.step();must(f.school_note&&find('school_mail').gone,'meeting scheduled');
            for(const t of [1230,1275,1320,1425,1455,1530,1560,1680]){
                Story.s.clock=t;must(GizaShifts.current()[0]===t,'clock '+t);
            }
            Story.s.clock=clockAt(0,15);GizaChance.step();by('school_mail');
            must(STORY.shift_slate.choices.length===2,'unpaid board');
            f.payroll='paid';act(by('shift_slate'),1);must(!find('shift_rest').gone,'canteen');
            act(by('shift_slate'),0);must(!find('shift_light_0').gone&&find('shift_rest').gone,'lamps');
            act(by('bed_tray'),0);
            for(let i=0;i<5;i++)Game.takePickup(by('c1p_fossil'+i));
            act(by('bed_tray'),0);must(hasItem('Rubbing of five spirals'),'complete tray');
            must(STORY.bed_tray.choices.length===1,'no duplicate rubbing');
            act(by('school_mail'),2);must(f.school_mail==='spirals','special mail');
            const lines=[];GizaChance.departure(lines);
            must(lines.length===1&&lines[0].includes('five stone shells'),'epilogue');
            must(Game.save(),'save fixture');Game.load();
            must(sflag('case_count')===2&&sflag('school_away')==='ink'&&sflag('school_mail')==='spirals','restore decisions');
            must(!find('shift_light_0').gone&&find('shift_rest').gone,'restore post');
            must(find('c1p_fossil1').gone&&STORY.bed_tray.choices.length===1,'restore tray');
            Game.draw();must(!Game.err,'frame');
            return checks;
        });
        if(errors.length)throw Error(errors.join(', '));
        console.log('Fieldwork checks passed',passed);
    } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
