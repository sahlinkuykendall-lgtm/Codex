// A standard gamepad and a keyboard share one stream of presses. A held
// action stays held for the field games but cannot advance two conversations.
const StageInput=(()=>{
    const {abs,min,max,round,floor}=Math;
    let prior={},locked=false,pad=false,reader=null,help=false,quiet=0;
    const repeat={},rising=new Set(['up','down','left','right']);
    const ctx=()=>Game.state==='cairo'?Cairo.current:Game.state==='alex'?Alex.current:Game.state==='voyage'?Voyage.currentGame:null;
    function blur(){prior={};locked=true;for(const k in repeat)delete repeat[k];}
    function dialog(){return Game.state==='play'&&Dlg.active?Dlg:ctx()?.dialog;}
    function onFoot(){
        if(Game.fade)return false;
        if(Game.state==='play')return !(Mini.cur||Dlg.active||Phone.open||Menu.open||WorldMap.open||Picture.open||EndCard.open||
            GizaMotor.active()||GizaVigil.playing()||area().giza&&(Detector.dig||GizaTransit.riding()||Game.arrivalRais||GizaIntrusion.hidden()));
        const c=ctx();
        return !!(c&&!c.show&&!c.dialog&&!c.activity&&!c.mode&&!c.game&&!c.film&&!c.ride&&!c.trip&&!c.banner&&!c.credits&&!c.shade);
    }
    function poll(dt){
        let p;
        try{p=Array.from(navigator.getGamepads?.()||[]).find(d=>d&&d.connected!==false&&d.mapping==='standard');}catch(e){}
        pad=!!p;
        if(!p){if(Object.keys(prior).length)blur();return {};}
        const held=i=>!!p.buttons[i]?.pressed,axis=(i,s)=>s*(p.axes[i]||0)>.43;
        const k={left:held(14)||axis(0,-1),right:held(15)||axis(0,1),up:held(12)||axis(1,-1),down:held(13)||axis(1,1),
            act:held(0),run:held(5),sneak:held(4),back:held(1),tool:held(2),desk:held(3),map:held(8),menu:held(9),
            cam:held(6),track:held(7),casebook:held(10),reels:held(11),kit:axis(2,1),pebble:axis(2,-1),phone:axis(3,-1),help:axis(3,1)};
        // Releasing LB before X must not fire a tool. If both buttons went
        // down together, a greeting alone should not count as sneaking.
        if(k.tool&&(prior.greet||k.sneak&&onFoot())){
            k.greet=true;k.tool=false;k.sneak=k.sneak&&!!prior.sneak;
        }
        if(locked){
            if(Object.values(k).some(Boolean))return {};
            locked=false;
        }
        const I=Game.I,repeatable=reader||help||FieldDesk.showing||Expeditions.showing||Menu.open||Game.state==='title'||Game.state==='intro'||ctx()?.show;
        for(const key in k){
            if(!k[key]){delete repeat[key];continue;}
            if(!prior[key]){
                I[key]=true;repeat[key]=.39;Sfx.ctx();
                if(key==='act')I.ok=true;
                if(key==='back')I.menu=true;
                if(key==='desk'&&dialog()){I.read=true;delete I.desk;}
                if(key==='menu'&&Game.state==='intro')I.enter=true;
                if(key==='menu'&&(Mini.cur||ctx()?.game||Game.state==='trials')){I.phone=true;delete I.menu;}
            }else if(repeatable&&rising.has(key)&&(repeat[key]-=dt)<=0){
                I[key]=true;repeat[key]=.125;
            }
        }
        prior=k;
        const out={};for(const name of ['left','right','up','down','act','run','sneak'])if(k[name])out[name]=true;
        return out;
    }
    const ink='#08142a',paper='#fff8dc',mint='#89eadc',gold='#ffce7e';
    const label=(g,s,x,y,col=paper,w=440,align='left')=>GizaArrival.label(g,s,x,y,col,align,w);
    function sheet(g,draw){
        const w=Game.VW,h=Game.VH,s=min(w/480,h/300);
        g.save();g.imageSmoothingEnabled=false;g.fillStyle=ink;g.fillRect(0,0,w,h);
        g.translate(round((w-480*s)/2),round((h-300*s)/2));g.scale(s,s);draw(g);g.restore();
    }
    function showHelp(g){
        const a=pa(g);a.r(7,7,466,286,'#14253a').hl(18,38,444,gold);
        label(g,'THE FIELD GUIDE    /    CONTROLS',20,16,gold);
        label(g,pad?'Controller connected':'Standard gamepad',457,16,mint,169,'right');
        const lines=[
            ['Arrows  /  WASD','Walk or choose','Stick or D-pad'],['E  /  Space','Confirm or hold','A'],['Esc  /  X','Back','B'],
            ['Esc  /  P','Pause or field help','Start'],['Shift  /  V','Run or sneak','RB  /  LB'],
            ['B','Journal, links and objects','Y'],['L','Enlarge conversation','Y during a talk'],['R','Save or switch at title','Click right stick'],
            ['M  /  J','Map or casebook','View  /  Click left stick'],['C  /  T','Camera or lead','LT  /  RT'],
            ['Q','Tool or assistance','X'],['K  /  F','Kit or pebble','Right stick →  /  ←'],
            ['P  /  H','Phone or controls','Right stick ↑  /  ↓']];
        for(const [i,row] of lines.entries()){
            const y=44+i*17;if(i%2)a.r(16,y-1,448,16,'#0d1e33');
            label(g,row[0],21,y,gold,97);label(g,row[1],120,y,paper,167);label(g,row[2],292,y,mint,169);
        }
        label(g,'G  /  LB + X   Greet a nearby worker        H or Esc   Close',20,271,blue(),437);
    }
    const blue=()=>'#b2cee4';
    function startRead(){
        const d=dialog();if(!d)return;
        const ch=Game.state==='play',main=ch?d.pages[d.page].join(' '):d.text;
        const options=ch?d.choosing()?d.choices:null:(!d.pages||d.page===d.pages.length-1)&&Array.isArray(d.next)?d.next:null;
        const choices=options?options.map((x,i)=>(i+1)+'. '+(ch?x:x[0])):[];
        reader={name:d.speaker||d.who||'Journal',rows:Txt.wrap([main,...choices].join('\n\n'),431,Txt.BIG),at:0};
    }
    function reading(g){
        const a=pa(g),{name,rows,at}=reader;
        a.r(7,7,466,286,'#101f32').hl(19,40,442,gold);label(g,name,24,17,gold,320);
        label(g,[floor(at/8)+1,Math.ceil(rows.length/8)].join(' / '),451,17,mint,94,'right');
        for(let j=0;j<8&&at+j<rows.length;j++){
            const s=rows[at+j];if(s)g.drawImage(Txt.make(s,paper,Txt.BIG),22,45+j*27,min(436,2+Txt.width(s,Txt.BIG)),28);
        }
        label(g,'↑ ↓   Pages     L or Esc   Return to the conversation',22,270,mint);
    }
    function manualSave(c){
        const ok=c?.ch?c.save():Game.state==='alex'?c.saveCity():c?c.autosave():Game.save();
        if(ok)Sfx.save();else Sfx.bump();
        Expeditions.notify(ok?'Journey 0'+(Expeditions.active()+1)+' saved'+(!c&&!Game.map.outdoor?'   /   Return outside':''):'Storage full or unavailable. Keep this window open.');
    }
    function consume(dt,I){
        const c=ctx(),close=I.back||I.menu;
        if(help){if(close||I.help||I.ok)help=false;return true;}
        if(reader){
            if(close||I.read||I.ok||I.desk)reader=null;
            else if(I.up||I.left)reader.at=max(0,reader.at-8);
            else if((I.down||I.right)&&reader.at+8<reader.rows.length)reader.at+=8;
            return true;
        }
        if(Expeditions.showing){Expeditions.update(I);return true;}
        if(FieldDesk.showing){FieldDesk.update(dt,I);return true;}
        if(I.help){help=true;return true;}
        if(I.read&&dialog()){startRead();return true;}
        if(I.reels&&Game.state==='title'&&!Game.fade&&!Menu.open)return Expeditions.open();
        if(I.desk&&(onFoot()||c?.show==='pause'||Game.state==='play'&&Menu.open&&Menu.page==='main')){
            FieldDesk.open(c);return true;
        }
        if(I.reels&&onFoot()){manualSave(c);return true;}
        return false;
    }
    function frame(dt){
        const g=Game.g,keyboard=Game.keys,held=poll(dt);
        const combine=Object.keys(held).length>0;
        if(combine)Game.keys={...keyboard,...held};
        const joined=Game.keys;
        try{
            if(consume(dt,Game.I)){
                if(!quiet){if(typeof Atmosphere!=='undefined')Atmosphere.suspend?.();quiet=1;}
                if(help)return sheet(g,showHelp);
                if(reader)return sheet(g,reading);
                if(Expeditions.showing)return sheet(g,Expeditions.draw);
                if(FieldDesk.showing)return sheet(g,FieldDesk.draw);
                Game.draw();return;
            }
            quiet=0;
            Game.update(dt);Game.draw();
            const c=ctx();
            if(onFoot())Expeditions.capture(c,c?.ch||({play:1,cairo:2,alex:3})[Game.state]);
            if(Game.state!=='title')Expeditions.notice(g,dt);
        }finally{if(combine&&Game.keys===joined)Game.keys=keyboard;}
    }
    return {frame,blur,ctx,onFoot,get pad(){return pad;},get reading(){return !!reader;},get helping(){return help;}};
})();
