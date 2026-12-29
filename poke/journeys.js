// Each expedition is a separate namespace for the existing four chapter
// records, the descent checkpoint, history and photographs. No save migration.
const Expeditions=(()=>{
    const root=Game.SAVE, preference=Game.SET+'_journey', slots=[root,...[2,3,4].map(n=>root+'_slot'+n)];
    const {round,floor,min,max}=Math, gold='#ffc56e',teal='#7ce1d0',blue='#9bbac9',white='#fff1ce';
    const label=(g,s,x,y,col,w=450,align='left')=>GizaArrival.label(g,String(s),x,y,col,align,w);
    const read=k=>{try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}};
    const active=()=>slots.indexOf(Game.SAVE);
    const cached=new Map(),previews=new Map();
    let screen=null,need=null,toast='',seconds=0;
    function load(){
        const v=read(preference);
        if(Number.isInteger(v)&&slots[v])Game.SAVE=slots[v];
    }
    function select(index){
        if(!slots[index]||index===active())return;
        Game.SAVE=slots[index];Cairo.switchSlot();Alex.invalidate();Title.sel=0;
        need=null;
        try{localStorage.setItem(preference,String(index));}catch(e){notify('Selection lasts until you close this tab.');}
    }
    function summary(i){
        const id=slots[i];if(cached.has(id))return cached.get(id);
        const shot=read(id+'_still');
        let card={};
        for(const [suffix,ch,title] of [['_road',4,'Expedition'],['_alex',3,'Alexandria'],['_cairo',2,'Cairo'],['',1,'Chapter I']]){
            const d=read(id+suffix);if(!d?.name)continue;
            const n=d.ch||ch;
            const place=n>=4&&Voyage.chapters[n]?Voyage.definition(d).title:n===1?({archaeologist:'Giza',inspector:'Saqqara',fixer:'Marsa Tarfa',journalist:'Port Said'})[d.bg]:title;
            card={name:d.name,bg:d.bg,place,n,bypass:!!d.f?.ch13_bypass,photo:shot?.chapter===n&&d.name===shot.name&&d.bg===shot.bg?shot:null};
            break;
        }
        cached.set(id,card);return card;
    }
    function saved(chapter){
        if(active()<0||Game.state==='trials')return;
        if(typeof StreetMemory!=='undefined')StreetMemory.save(chapter);
        const id=Game.SAVE;cached.delete(id);
        need={id,chapter};
    }
    function portrait(g,photo,x,y,w,h){
        if(!photo?.image)return false;
        if(!previews.has(photo.image)&&typeof Image!=='undefined'){
            const im=new Image();im.src=photo.image;
            if(previews.size>9)previews.clear();
            previews.set(photo.image,im);
        }
        const img=previews.get(photo.image);
        if(!img||!img.width)return false;
        g.drawImage(img,x,y,w,h);return true;
    }
    function capture(c,ch){
        if(!need||need.id!==Game.SAVE||need.chapter!==ch||screen||Game.fade)return;
        const player=c||Game.player;
        if(!player?.name)return;
        const id=need.id;need=null;
        // Only on a real save. A missing image or a full disk never affects the save.
        try{
            const [pic,g]=mk(144,90),w=Game.VW,h=Game.VH,k=min(w/144,h/90);
            g.drawImage(Game.canvas,round((w-k*144)/2),round((h-k*90)/2),round(k*144),round(k*90),0,0,144,90);
            const image=pic.toDataURL('image/jpeg',.79);
            if(image.length>64000)return;
            const shot={name:player.name,bg:player.bg,chapter:ch,image,date:Date.now()};
            localStorage.setItem(id+'_still',JSON.stringify(shot));
            previews.set(image,pic);if(previews.size>10)previews.delete(previews.keys().next().value);
            cached.delete(id);
        }catch(e){/* Persistence is optional in a local file viewer. */}
    }
    function open(fresh=false){
        const here=active();if(here<0)return false;
        const free=slots.findIndex((_,i)=>!summary(i).name);
        screen={i:fresh&&free>=0?free:here,fresh,confirm:false};Sfx.move();return true;
    }
    function start(){
        if(active()>=0&&summary(active()).name){open(true);return;}
        Game.fadeTo(()=>{Game.state='intro';Intro.start();});
    }
    function update(I){
        const s=screen;
        if(I.back||I.menu||I.reels){if(s.confirm)s.confirm=false;else screen=null;Sfx.back();return;}
        if(!s.confirm&&(I.left||I.right||I.up||I.down)){
            s.i=(s.i+4+(I.left?-1:I.right?1:2))%4;Sfx.move();return;
        }
        if(!I.ok)return;
        if(s.fresh&&summary(s.i).name&&!s.confirm){s.confirm=true;Sfx.bump();return;}
        select(s.i);screen=null;Title.sel=0;Sfx.ok();
        if(s.fresh)Game.fadeTo(()=>{Game.state='intro';Intro.start();});
    }
    function placeholder(g,x,y,w,h){
        const a=pa(g),v=y+h-10;
        a.vgrad(x,y,w,h,'#14233f','#bf795b').ell(x+w-22,y+20,9,9,'#ffe593');
        for(let j=0;j<3;j++){
            const u=x+round(w*(.26+.25*j)),sz=round((.22-j*.04)*w);
            a.poly([[u-sz,v],[u,v-sz],[u+sz,v]],'#9d5a45').poly([[u,v-sz],[u+3,v],[u+sz,v]],'#452f41');
        }
        a.r(x,v,w,10,'#292339').hl(x,v,w,gold);
    }
    function stamp(g,x,y,w,h,r){
        const a=pa(g);a.r(x+2,y+3,w+6,h+7,'#070d1d99').r(x-3,y-3,w+6,h+7,'#edd4a3');
        if(!portrait(g,r.photo,x,y,w,h))placeholder(g,x,y,w,h);
        a.r(x+round(w*.36),y-6,round(w*.28),7,'#cfae6cb5');
    }
    function draw(g){
        const s=screen,a=pa(g);
        a.r(0,0,480,300,'#0a1528').r(9,6,462,288,'#73513b').r(10,7,460,286,'#101e32');
        label(g,s.fresh?'BEGIN A NEW JOURNEY':'FIELD ARCHIVE',23,18,gold);
        label(g,'Four independent journeys',456,18,blue,194,'right');
        a.hl(22,37,436,'#416075');
        slots.forEach((k,i)=>{
            const x=22+(i%2)*222,y=48+floor(i/2)*96,on=i===s.i,r=summary(i);
            a.r(x,y,214,88,on?gold:'#375068').r(x+1,y+1,212,86,on?'#204055':'#13253c');
            stamp(g,x+10,y+15,92,58,r);
            const X=x+113;
            label(g,'0'+(i+1)+(i===active()?'   IN USE':''),X,y+8,on?gold:teal,96);
            label(g,r.name||'Empty',X,y+26,white,96);
            if(r.name){
                label(g,Voyage.roman[r.n]+'   '+r.place,X,y+43,teal,96);
                const day=r.photo&&new Date(r.photo.date);
                label(g,day?day.toLocaleDateString():r.bg,X,y+61,blue,96);
            }
        });
        if(s.confirm){
            a.r(22,236,436,44,'#592b34');
            label(g,'This journey already has a save. A new start will replace Chapter I.',31,241,'#ffe1bc',417);
            label(g,'E   Start over here      Esc   Keep this journey',31,260,white);
        }else{
            label(g,s.fresh?'Pick an empty slot to keep your current journey.':'Switch journeys, then choose a chapter from the title screen.',23,242,white,430);
            label(g,'Arrows   Select       E   '+(s.fresh?'Begin':'Use slot')+'       Esc   Back',23,264,teal);
        }
    }
    let citySky;
    function cairo(g,t,w,h){
        if(!citySky){
            const [pic,p]=mk(480,300),a=pa(p),r=rng(216);
            a.vgrad(0,0,480,199,'#22244b','#ff9c59').ell(334,114,42,42,'#ffb76e').ell(334,114,38,38,'#fff1af');
            for(let j=0;j<35;j++)a.hl(r()*477,43+r()*91,8+r()*61,'#ffb88153');
            for(let l=0;l<3;l++){
                const col=['#a55b58','#543457','#192037'][l];
                for(let i=-15;i<480;i+=11){
                    const y=155+l*12+floor(r()*27);
                    a.r(i,y,22,56,col).hl(i,y,20,'#e69564');
                    for(let j=0;j<3;j++)if(r()<.53)a.r(i+2+j*4,y+5,2,5,'#ffc567');
                }
            }
            for(const [x,y] of [[300,84],[393,54],[444,92]]){
                a.r(x-5,y+34,11,156,'#242138').r(x-3,y,7,90,'#382537');
                a.ell(x,y,4,7,'#44263b').vl(x,y-18,12,gold).vl(x-5,y+33,94,'#ec9661');
                for(let i=0;i<3;i++)a.r(x-8,y+15+i*19,17,5,'#251f39').hl(x-8,y+15+i*19,16,'#f59053').r(x-1,y+7+i*19,2,6,gold);
            }
            for(const [x,y,w] of [[425,134,22],[391,139,17],[351,139,27],[274,136,14]]){
                a.ell(x,y,w,w,'#1b1b37').r(x-w-3,y,w*2+6,64,'#1b1b37').vl(x,y-w-9,9,gold).hl(x-w-1,y,w*2+3,'#995151');
                for(let i=x-w+4;i<x+w;i+=6)a.ell(i,y+9,1,4,gold);
            }
            a.vgrad(0,200,480,100,'#733853','#141b39');
            for(let i=0;i<462;i++)a.hl(floor(r()*480),201+r()*97,2+floor(r()*28),i%4?'#e37e663e':'#1d122c8e');
            citySky=pic;
        }
        g.save();g.scale(w/480,h/300);g.drawImage(citySky,0,0);
        const a=pa(g);
        for(let i=0;i<22;i++)a.hl(332+R1(i,t),201+i*4,4+i%15,i%3?'#ffd178':'#f29373');
        function R1(i,t){return round(Math.sin(t*1.4+i*4)*(12+i)-i*.6);}
        const x=305+round(40*Math.sin(t*.08)),y=233+round(2*Math.sin(t));
        a.poly([[x-35,y],[x+40,y],[x+26,y+9],[x-24,y+9]],'#0a1224').vl(x,y-67,68,'#101c30')
            .poly([[x-31,y-5],[x-1,y-61],[x-1,y-12]],'#f2ac70').poly([[x+2,y-64],[x+27,y-8],[x+2,y-14]],'#ffd98b');
        g.restore();
    }
    function horizon(g,t,w,h){
        const i=active();if(i<0)return;
        const q=summary(i);if(!q.name||q.n<2)return;
        g.save();
        if(q.n===2)cairo(g,t,w,h);
        else if(q.n===3)AlexCoast.arrival(g,{t,time:1050,old:{flags:{}}});
        else{
            const pw=max(w,round(h*3.27)),ph=max(h,round(w/3.27));
            VoyageArt.vista(g,{ch:q.n,f:{ch13_bypass:q.bypass}},round((w-pw)*.5+min(12,(pw-w)*.35)*Math.sin(t*.14)),round((h-ph)*.5),pw,ph);
        }
        const shade=g.createLinearGradient(0,0,w,0);
        shade.addColorStop(0,'#0a1126fa');shade.addColorStop(.33,'#0a1126eb');shade.addColorStop(.65,'#0a112622');shade.addColorStop(1,'#10153200');
        g.fillStyle=shade;g.fillRect(0,0,w,h);
        const bottom=g.createLinearGradient(0,h*.56,0,h);
        bottom.addColorStop(0,'#0a112600');bottom.addColorStop(1,'#0a1126ef');
        g.fillStyle=bottom;g.fillRect(0,0,w,h);g.restore();
    }
    function title(g){
        const w=Game.VW,h=Game.VH,i=active();if(i<0)return;
        const a=pa(g),r=summary(i),x=w-131;
        if(w>392&&h>=248&&r.name&&r.photo){
            g.save();g.translate(w-95,round(h*(r.n>=2?.70:.49)));g.rotate(-.052);
            a.r(-73,-49,147,116,'#080b19a9').r(-77,-53,147,116,'#edd4a3');
            stamp(g,-72,-48,137,85,r);
            label(g,r.name+'    /    '+r.place,-3,44,'#463445',135,'center');g.restore();
        }
        if(w>340&&h>185){
            a.r(x,10,121,20,'#101a32ed').vl(x,10,20,gold);
            label(g,'R   /   Journey 0'+(i+1),x+9,14,white,105);
        }
    }
    function notify(line){toast=line;seconds=2.2;}
    function notice(g,dt){
        if(seconds<=0)return;
        seconds-=dt;
        const w=min(Game.VW-16,Txt.width(toast)+28),x=round((Game.VW-w)/2),y=Game.VH-47;
        pa(g).r(x,y,w,22,'#09162aee').hl(x,y,w,gold);
        label(g,toast,Game.VW/2,y+5,white,w-13,'center');
    }
    return {load,open,start,saved,update,draw,capture,horizon,title,notice,notify,active,summary,get showing(){return !!screen;}};
})();
