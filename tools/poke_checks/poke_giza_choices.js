// Giza's branching scenes on the production dialogue and save systems.
// Run from the repository root with Playwright as for poke_playthrough.js.
const path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium } = pw;
const ROOT = path.resolve(__dirname, '../..');
const LAUNCH = process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : (require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
(async () => {
  const browser = await chromium.launch(LAUNCH);
  try {
    const p = await browser.newPage({ viewport:{width:1280,height:800} });
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.goto('file://' + ROOT + '/poke.html');
    await p.waitForFunction(() => window.POKE_READY);
    await p.evaluate(() => { Game.player.name='Nadia'; Game.newGame(); });
    await p.waitForTimeout(1000);
    const outcomes = await p.evaluate(() => {
      const check = (v,msg) => { if (!v) throw Error(msg); };
      function pick(word) {
        const id=Story.cur, opts=Dlg.choices;
        check(Dlg.active && opts, 'Expected dialogue for '+word+' in '+id);
        const i = typeof word==='number' ? word : opts.findIndex(s=>s.includes(word));
        check(i>=0 && i<opts.length, 'No '+word+' in '+id+' / '+opts.join(' | '));
        Dlg.page=Dlg.pages.length-1; Dlg.shown=Dlg.len();
        Dlg.ct=1; Dlg.csel=i; Dlg.update(0,{ok:true});
      }
      pick('Walk up'); pick('Who asked'); pick('figures'); pick(0); pick('Watch him');
      check(sflag('roll_photo') && sflag('first_word')==='office','arrival');
      check(Game.save(),'save unavailable');
      const before=localStorage.getItem(Game.SAVE);
      function reset() {
        if(window.gc)window.gc();
        Dlg.active=false; Story.cur=null; EndCard.open=false; Game.fade=null;
        localStorage.setItem(Game.SAVE,before);
        Game.load();
      }

      // Refusing the emergency withdrawal can never trap the player.
      startDialogue('c1a_pay'); pick('Lindqvist is going'); pick(0);
      startDialogue('c1a_lq_confront'); pick('drawer');
      Story.s.money=0;
      startDialogue('c1a_rais'); pick('shortfall'); pick('Pay the six'); pick('Back');
      pick('wait a few'); pick('Take the keys');
      check(sflag('gate_open') && Game.bag["Miriam's keys"]===1,'no-money route');
      startDialogue('c1a_rais'); pick('thought again'); pick('Lindqvist is going'); pick(0);
      startDialogue('c1a_lq_confront'); pick('Sign the release'); pick(0);
      check(sflag('lq_receipt') && c1aSupport().convoy && money()===0 && Game.bag["Miriam's keys"]===1,'late release');
      reset();
      startDialogue('c1a_pay'); pick('wait a few'); pick(0);
      startDialogue('c1a_pay'); pick('Pay the six'); pick(0);
      check(money()===2000 && Game.bag["Miriam's keys"]===1,'late payment');

      for(const copy of ['private','hana','redacted']) {
        reset(); sflag('met_hana',true);
        startDialogue('c1a_trenchA_find'); pick({private:0,hana:1,redacted:2}[copy]);
        check(sflag('page_copy')===copy,'copy '+copy);
        const when=Story.s.clock;
        startDialogue('c1a_sieve'); pick('no fee'); pick('Pocket');
        check(Story.s.clock-when===(copy==='hana'?15:60) && sflag('mag_key'),'sorting '+copy);
        c1aKnockedOut(); Game.update(.23); Game.update(.28); pick('Drink');
        check(!!sflag('lena_has_page')===(copy!=='redacted') && sflag('mag_key'),'search '+copy);
        startDialogue('c1a_hana_aid'); pick(0);
        check(!sflag('injured'),'injury');
      }
      reset(); sflag('route_light','farouk');
      startDialogue('c1a_farouk'); pick('bell wire'); pick('signal'); pick('Goodnight');
      startDialogue('c1a_lena'); pick('Signal Farouk'); pick('breath');
      check(sflag('farouk_plate') && sflag('lena_overheard'),'plate and testimony');
      // A bystander, two private rooms and the plausible answer on the radio.
      // No quest list or journal reveals the people on the other path.
      for (const [copy,reply,room,npc,flag,item] of [
        ['badge','tray','INT_LANTERN','c1a_safiya','salon_visit','Marwa’s brass key'],
        ['names','signatures','INT_FREIGHT','c1a_tarek','manifest_visit','Hotel routing code'],
        ['names','radio']
      ]) {
        reset();
        const fire=Game.map.people.find(e=>e.script==='c1a_runner');
        Game.player.x=fire.x; Game.player.y=fire.y+16;
        Game.examine(fire); check(Dlg.choices.length===1,'early hint'); pick(0);
        startDialogue('c1a_office_ledger'); pick(copy);
        Game.examine(fire); pick(reply); pick(0); Game.examine(fire);
        if (!room) {
          check(sflag('night_invite')==='closed' && Dlg.choices.length===1,'radio did not close the meeting');
          pick(0); continue;
        }
        pick('Follow'); Game.update(.24); Game.update(.28);
        check(Game.map.key===room && Dlg.active,'arrival '+room);
        Dlg.page=Dlg.pages.length-1; Dlg.shown=Dlg.len(); Dlg.update(0,{ok:true});
        const contact=Game.map.people.find(e=>e.id===npc);
        Game.examine(contact); Game.draw(); pick(0); Game.examine(contact); pick(0);
        check(sflag(flag) && Game.bag[item]===1 && !(sflag('salon_visit') && sflag('manifest_visit')),'exclusive meeting');
        Game.save(); Game.load();
        check(Game.map.outdoor && sflag(flag),'save inside invitation');
        Game.examine(Game.map.people.find(e=>e.script==='c1a_runner')); pick('Follow');
        Game.update(.24); Game.update(.28);
        check(!Dlg.active && Game.map.key===room,'revisit');
        Game.goOutside(); Game.update(.24); Game.update(.28);
        check(Game.map.outdoor && Game.bag[item]===1,'mat exit');
      }
      reset();
      startDialogue('c1a_payday'); pick('fold');
      startDialogue('c1a_pay'); pick('Pay the six'); pick(0);
      startDialogue('c1a_payday'); pick('boats'); pick(0);
      check(sflag('boat_note') && c1aSupport().convoy,'paper boat');
      const branches=[['quiet','quarry','ghost','signal'],['legal','Ministry','file','custody'],
        ['deal','meet the car','advance','receipt'],['convoy','minibus','roster','blind']];
      const seen=[];
      for(const [kind,route,a,b] of branches) for(const last of [a,b]) {
        reset();
        startDialogue('c1a_pay'); pick('wait a few'); pick(0);
        if(kind==='convoy') {
          if(last==='roster') { sflag('route_water','share'); sflag('route_light','hana'); }
          else { sflag('camp_record','numbers'); sflag('route_plate','crew'); }
        }
        if(last==='file') { sflag('called_amira',true); sflag('amira_brief','all'); }
        sflag('mag_key',true);
        startDialogue('c1a_store'); pick(kind==='convoy'?'witness':'Break'); pick('Unwrap'); pick('Wrap');
        check(Dlg.choices.length===(kind==='convoy'?4:3),'access '+kind);
        pick(route);
        const cash=money();
        Dlg.page=Dlg.pages.length-1; Dlg.shown=Dlg.len(); Dlg.ct=1;
        Dlg.update(0,{back:true});
        check(Dlg.active && !sflag('ch1_complete'),'accidental exit');
        pick(last===a?0:1);
        check(EndCard.open && sflag('ch1_complete') && sflag('c1_exit')===kind && sflag('c1_last')===last,'outcome '+last);
        check(areaLeft().main===0, 'main tasks remain '+last);
        c1aChapterEnd(kind,last);
        check(money()===cash+(last==='advance'?5000:0),'payment '+last);
        const record=JSON.stringify(sflag('c1_handoff'));
        check(sflag('c1_handoff').bag['The Codex']===1,'inventory');
        EndCard.open=false;
        Game.load(); sflag('payroll','paid'); Story.s.rel.hana=99; Game.bag['Mint Tea']=7; Game.save(); Game.load();
        check(JSON.stringify(sflag('c1_handoff'))===record && sflag('payroll')==='paid','independent save '+last);
        seen.push(kind+'/'+last);
      }
      // All combinations of the four walking survey outcomes have a way out.
      for (const water of [null,'share','carry']) for (const plate of [null,'crew','museum'])
        for (const light of [null,'farouk','hana']) for (const lamp of [null,'carry','leave']) {
          Story.s.flags={route_water:water,route_plate:plate,route_light:light,route_lamp:lamp};
          const choices=STORY.c1a_headlights.choices;
          check(choices.length>=3 && choices.every(v=>STORY[v.nextScene].choices.length>=2),'survey access');
        }
      return seen;
    });
    if(errors.length) throw Error(errors.join('\n'));
    console.log('Giza choices passed',outcomes);
  } finally { await browser.close(); }
})().catch(e=>{ console.error(e); process.exitCode=1; });
