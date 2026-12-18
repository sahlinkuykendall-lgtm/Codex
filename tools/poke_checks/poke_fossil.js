// Exercise the full Giza fossil interaction, including rewards and safe cancellation.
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
            let frames=0,tests=0;const must=(ok,name)=>{if(!ok)throw Error(name+' '+JSON.stringify(Mini.cur&&[Mini.cur.kind,Mini.cur.phase,Mini.cur.cracks,Mini.cur.clean,Mini.cur.left]));tests++};
            localStorage.removeItem(Game.SAVE);
            Game.newGame();Game.arrivalRais=null;Game.hintT=12;const baseline=skillsState().excavation;
            let dt=1/60;const items=()=>Game.map.ents.filter(e=>e.pickup==='Fossil'&&!e.gone);
            must(items().length===5,'five pickups');
            function draw(){
             const [c,g]=mk(Game.VW,Game.VH),M=Mini.cur,before=JSON.stringify(M),orig=Math.random;
             Math.random=()=>{throw Error('unexpected RNG')};
             Mini.draw(g);must(before===JSON.stringify(M),'draw mutation');Math.random=orig;frames++;
            }
            function advance(n=1,keys={},I={}){
             for(let i=0;i<n;i++){
              if(!Mini.cur)break;
              Mini.update(dt,i===0?I:{},keys);
             }
            }
            function start(){
             const e=items()[0];Game.examine(e);must(Dlg.active,'pickup dialogue missing');
             for(let j=0;j<25&&Dlg.active;j++){Dlg.shown=Dlg.len();Dlg.ct=1;Dlg.update(.04,{ok:true});}
             const S=Mini.cur;must(S&&S.fieldFossil,'bad launch');draw();
             advance(Math.ceil(.3/dt));
             return S;
            }
            function begin(S){
             if(S.howto){advance(1,{act:true},{ok:true});advance(Math.ceil(.3/dt));}
             must(!S.howto&&!S.lock,'game started');
            }
            function chip(S,seconds,amount=3){
             for(let j=0;j<amount;j++){advance(Math.max(1,Math.round(seconds/dt)),{act:true},{ok:true});draw();advance();draw();}
             must(S.phase==='brush','failed to release');
            }
            function clean(S){
             const line=(k,d)=>advance(Math.ceil(d/dt),{act:true,[k]:true});
             line('left',.72);line('up',.61);
             for(let j=0;j<7&&!S.result;j++){
              line(j%2?'left':'right',1.44);line('down',.245);draw();
             }
             must(S.result&&S.result.ok,'failed brushing');draw();
            }
            function confirm(S){advance(Math.ceil(.65/dt));draw();advance(1,{}, {ok:true});must(!Mini.cur,'callback did not clear')};
            let S=start();must(S.howto,'first play instructions');advance(1,{}, {back:true});
            must(!Mini.cur&&items().length===5,'decline instructions');
            S=start();begin(S);advance(1,{}, {back:true});confirm(S);must(items().length===5&&!Game.bag.Fossil,'cancel during chisel');
            S=start();begin(S);chip(S,.08,6);advance(1,{}, {back:true});confirm(S);must(items().length===5,'cancel brush');
            for(let n=1;n<=5;n++){
             dt=[1/30,1/60,.05,1/120,.024][n-1];Game.VW=[480,320,244,570,427][n-1];Game.VH=[300,200,343,391,267][n-1];
             S=start();must(S.n===n&&!S.howto,'round count');begin(S);
             chip(S,.62);clean(S);must(!S.cracks,'perfect expected');
             must(items().length===6-n,'not yet collected');
             confirm(S);must(items().length===5-n&&Game.bag.Fossil===n,'wrong bag amount');
             must(sflag('fossil_perfect')===n,'perfect flag');
             if(n===2){Game.save();Game.load();must(items().length===3&&Game.bag.Fossil===2,'saved flags');}
            }
            must(sflag('fossils_done')&&(skillsState().excavation-baseline)===90,'five bonus '+(skillsState().excavation-baseline));
            Game.newGame();Game.arrivalRais=null;Game.hintT=12;
            S=start();begin(S);chip(S,2.2);must(S.cracks===2,'overstrike warning and consequence');clean(S);confirm(S);
            must(!sflag('fossil_perfect')&&(skillsState().excavation-baseline)===6&&Game.bag.Fossil===1,'cracked shell reward');
            for(const bg of ['inspector','journalist','fixer']){
             Game.player.bg=bg;Mini.open('fossil',{},()=>{});must(!Mini.cur.fieldFossil&&Mini.cur.torch===40,'other route changed');
             Mini.draw(Game.g);Mini.cur=null;
            }
            return {frames,tests};
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Fossil checks passed',passed);
    } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
