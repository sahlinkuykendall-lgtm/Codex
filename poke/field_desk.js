// An optional desk, separate from the casebook and all story actions.
// Only discovered notes and carried objects can enter the player's board.
// Saving a photograph or pin never writes a chapter or earns a reward.
const FieldDesk=(()=>{
    const {min,max,abs,floor,round:R,cos,sin,PI}=Math;
    const ink='#101c30',line='#455673',gold='#ffc871',paper='#f2d6a4',hi='#fff2c5',
        wood='#6a3930',brown='#553024',red='#a33f36',green='#195858',teal='#7fe1c8',blue='#b9ccdd';
    const tabs=['Notebook','Evidence','Drawer','Photographs'];
    const label=(g,s,x,y,col=hi,w=432,align='left')=>GizaArrival.label(g,String(s),x,y,col,align,w);
    const italic='italic bold 12px Georgia, "DejaVu Serif", serif';
    const shorten=(s,w,font)=>{let t=String(s||'');if(Txt.width(t,font)<=w)return t;
        while(t.length&&Txt.width(t+'…',font)>w)t=t.slice(0,-1);return t+'…';};
    const hand=(g,t,x,y,w,col=green)=>Txt.draw(g,shorten(t,w,italic),x,y,{font:italic,col});
    const wrap=(q,n)=>((q%n)+n)%n;
    const memory=new Map(),pictures=new Map();
    let d,desk=null,opened=0;
    function paperclip(a,x,y){
        a.r(x,y,7,12,'#ad865b').r(x+1,y-2,5,13,'#e5c084').r(x+2,y,3,8,brown).vl(x+1,y+1,8,hi);
    }
    function pin(a,x,y,c=red){
        a.ell(x+2,y+3,4,3,'#2917267a').ell(x,y,4,4,ink).ell(x,y-1,3,3,c).r(x-1,y-3,2,2,hi);
    }
    function background(g){
        if(!desk){
            const [sheet,p]=mk(480,300),a=pa(p),rand=rng(200);
            a.r(0,0,480,300,ink);
            for(let j=0;j<6;j++){
                const v=34+j*39;
                a.r(0,v,480,38,j%2?'#754130':'#69372d').hl(0,v,480,'#99533a').hl(0,v+37,480,'#402029');
                for(let k=0;k<115;k++)a.hl(floor(rand()*480),v+floor(rand()*36),floor(8+rand()*54),k%2?'#43202436':'#d4945926');
            }
            a.r(0,265,480,35,ink).hl(0,265,480,gold).hl(0,33,480,'#df9956');
            desk=sheet;
        }
        g.drawImage(desk,0,0);
    }
    function topic(s){
        const words=(s.title+' '+s.text).toLowerCase().match(/[a-zà-ÿ]{4,}|\d{1,2}[.:]\d\d/g)||[];
        const stop=new Set('have this that from with when through your about their they will them look must what just know take where would should come into been there left right first thing went more these then chapter other another were need along here want only before after over each down back which next time room find under notes press field carry made visit same still name could keep read said outside story opens casebook story door work very place'.split(' '));
        return new Set(words.filter(w=>!stop.has(w)));
    }
    function links(x,y){
        const t=topic(y);
        return [...topic(x)].filter(q=>t.has(q)).sort((a,b)=>b.length-a.length);
    }
    function key(){return Game.SAVE+'_desk_'+d.player.bg+'_'+d.player.name;}
    function store(){
        const k=key();memory.set(k,d.local);
        try{localStorage.setItem(k,JSON.stringify(d.local));return true;}catch(e){d.note='Session only. Browser storage is full.';return false;}
    }
    function open(c){
        const player=c||Game.player,ch=c?.ch||(c?.alex||Game.state==='alex'?3:c?2:1);
        const place=c?.ch?c.def.title:ch===2?'Cairo':ch===3?'Alexandria':area().name;
        const where=c?.room?(c.ch?c.place(c.room)?.name:ch===3?AlexCity.place(c.room)?.name:c.place(c.room)?.name):!c&&!Game.map.outdoor?Game.map.name:null;
        const goal=c?c.goal():area().giza?GizaObjective.current():null,task=!c&&Game.story.tasks.find(t=>!t.done);
        const lead=goal?.text||goal?.title||task?.text||'Field observations';
        const bag=c?c.bag:Game.bag;
        const notes=[],items=[],added=new Set();
        function card(list,title,text,ch0=ch){
            if(!title||added.has(title+'@'+text))return;
            added.add(title+'@'+text);
            list.push({title:String(title),text:String(text||''),ch:ch0,id:ch0+'|'+title});
        }
        card(notes,'Current lead',lead+(goal?.summary?'\n'+goal.summary:''));
        for(const q of (c?.notes||Game.journal))card(notes,q.title||q.label,q.body||q.text,q.ch||ch);
        if(!c)for(const t of Game.story.tasks.filter(t=>!t.done))card(notes,'Open task',t.text);
        const desc=!c?Game.bagList():[];
        for(const [name,count] of Object.entries(bag||{})){
            if(!(count>0))continue;
            const text=desc.find(a=>a[2]===name)?.[1]||notes.find(q=>q.title===name)?.text||
                (name==='The Codex'?'The pages travel with you. Look for its name in your notes.':'');
            card(items,name,text.replace(/\s*\(SPACE: use it\.\)/g,'').replace(/SPACE here to drink\./g,'Use it in your bag.'));
            items[items.length-1].count=count;
        }
        if(!items.length)card(items,'Field journal','Your notebook is open on the desk.');
        // Keep the displayed exhibit separate from things in the player's bag.
        const n=c&&!c.show&&(ch===2?Cairo.nearby(c):c.near);
        const near=n&&['look','exhibit','inspect'].includes(n.kind)?n.label||n.name:null;
        const all=[...notes,...items];
        all.forEach((s,i)=>{if(all.findIndex(q=>q.id===s.id)!==i)s.id+='|'+s.text.slice(0,42);});
        d={player,ch,place:where||place,notes,items,all,tab:0,i:0,page:0,t:0,note:'',x:61,y:61,angle:0,flip:0,
            lens:false,raised:false,view:null,focus:null,local:null};
        if(near){
            const found=notes.find(q=>q.title===near);
            d.items.unshift({title:near,text:found?.text||'On display at '+d.place+'. Set it down and use E in the room to investigate.',display:true});
            d.tab=2;d.raised=true;d.lift=0;
        }
        const k=key();
        d.local=memory.get(k);
        if(!d.local)try{d.local=JSON.parse(localStorage.getItem(k));}catch(e){}
        if(!Array.isArray(d.local?.pairs)||!Array.isArray(d.local?.prints))d.local={pairs:[],prints:[]};
        if(!c?.show&&!Menu.open){
            const [snap,sg]=mk(288,180),w=Game.VW,h=Game.VH,k=min(w/288,h/180);
            sg.drawImage(Game.canvas,R((w-288*k)/2),R((h-180*k)/2),R(288*k),R(180*k),0,0,288,180);
            d.view=snap;
        }
        opened=0;Sfx.move();
    }
    function list(){
        if(!d.tab)return d.notes;
        if(d.tab===2)return d.items;
        if(d.tab===3)return [null,...d.local.prints];
        return d.all;
    }
    function press(){
        d.note='';
        if(!d.tab){
            const pages=max(1,Math.ceil(Txt.wrap(d.notes[d.i].text,212).length/8));
            d.page=(d.page+1)%pages;
            if(!d.page)d.i=wrap(d.i+1,d.notes.length);
        }else if(d.tab===1){
            const selected=d.all[d.i];
            if(!d.focus){
                d.focus=selected;
                const other=d.all.filter(s=>s!==selected).sort((a,b)=>links(selected,b).length-links(selected,a).length)[0];
                if(other)d.i=d.all.indexOf(other);
            }else if(d.focus===selected)d.focus=null;
            else{
                const p=[d.focus.id,selected.id].sort(),j=d.local.pairs.findIndex(a=>a[0]===p[0]&&a[1]===p[1]);
                if(j<0){d.local.pairs.unshift(p);d.note='Thread pinned to your board.';}
                else{d.local.pairs.splice(j,1);d.note='Thread removed.';}
                store();d.focus=null;
            }
        }else if(d.tab===2){
            if(!d.raised){d.raised=true;d.lift=d.t;}
            else{d.lens=!d.lens;d.x=d.y=61;}
        }else if(d.i===0){
            if(!d.view)d.note='Return to the world before taking a photograph.';
            else if(d.local.prints.length>=6)d.note='Six prints filed. Select a print and press F to remove it.';
            else try{
                const image=d.view.toDataURL('image/jpeg',.82);
                const shot={name:d.place,chapter:d.ch,image};
                d.local.prints.unshift(shot);pictures.set(image,d.view);d.i=1;
                if(store())d.note='Print filed in this journey.';
            }catch(e){d.note='This browser cannot print the image.';}
        }else d.enlarged=true;
        Sfx.ok();
    }
    function update(dt,I){
        if(!d)return;
        d.t+=dt;opened+=dt;
        if(I.desk){d=null;Sfx.back();return;}
        if(I.back||I.menu){
            Sfx.back();
            if(d.enlarged)d.enlarged=false;
            else if(d.lens)d.lens=false;
            else if(d.raised)d.raised=false;
            else if(d.focus)d.focus=null;
            else if(d.remove)d.remove=false;
            else d=null;
            return;
        }
        const h=+!!I.right-!!I.left,v=+!!I.down-!!I.up;
        if(d.remove){
            if(I.ok){
                const old=d.local.prints.splice(d.i-1,1)[0];pictures.delete(old.image);d.i=0;d.remove=false;
                if(store())d.note='Print removed.';
            }
            return;
        }
        if(d.enlarged){
            if(I.ok)d.enlarged=false;
            if(h||v)d.i=1+wrap(d.i-1+h+v,d.local.prints.length);
            return;
        }
        if(I.cam&&d.tab===2){d.page=(d.page+1)%(d.pages||1);Sfx.tick();return;}
        if(d.raised){
            const k=Game.keys,dx=+!!k.right-!!k.left,dy=+!!k.down-!!k.up;
            if(I.ok)return press();
            if(d.lens){
                d.x=min(116,max(6,d.x+dx*dt*62+h*3));d.y=min(116,max(6,d.y+dy*dt*62+v*3));
            }else{
                d.angle+=h*.16+dx*dt*1.6;
                if(v){d.flip=1-d.flip;Sfx.move();}
            }
            return;
        }
        if(h){d.tab=wrap(d.tab+h,4);d.i=d.page=d.angle=d.flip=0;d.focus=null;d.note='';d.change=d.t;Sfx.move();}
        if(v){d.i=wrap(d.i+v,list().length);d.page=d.angle=d.flip=0;d.note='';d.change=d.t;Sfx.move();}
        if(I.ok)return press();
        if(I.pebble&&d.tab===3&&d.i>0)d.remove=true;
        if(I.cam&&d.tab===1){
            const pairs=d.local.pairs.map(p=>p.map(id=>d.all.find(q=>q.id===id))).filter(p=>p.every(Boolean));
            if(!pairs.length){d.note='Pin two different cards to keep a thread.';return;}
            d.pair=wrap((d.pair??-1)+1,pairs.length);d.focus=pairs[d.pair][0];d.i=d.all.indexOf(pairs[d.pair][1]);d.note='Saved thread   '+(d.pair+1)+' / '+pairs.length;
        }
    }
    function book(g,a){
        const q=d.notes[d.i];
        a.r(15,50,455,207,'#321a27aa').r(11,45,457,207,ink).r(14,48,451,201,wood);
        a.r(19,52,440,194,'#bf935e').r(20,50,438,192,paper).r(215,50,243,192,'#f9e5bb');
        for(let i=0;i<7;i++)a.vl(209+i,50,192,'#6e36272b').vl(216+i,50,192,'#80533416');
        a.r(387,49,13,19,red).poly([[387,67],[400,67],[394,61]],paper);
        for(const y of [65,97,129,161,193,225])a.r(204,y,20,5,brown).r(205,y-2,18,5,'#c48039').hl(206,y-2,16,hi);
        hand(g,d.player.name+'   /   '+Voyage.roman[d.ch],30,60,169);
        a.hl(29,80,168,'#cd9e62');
        const start=min(max(d.i-3,0),max(0,d.notes.length-7));
        d.notes.slice(start,start+7).forEach((n,j)=>{
            const y=85+j*20,on=start+j===d.i;
            if(on)a.r(27,y-1,172,18,green).vl(27,y-1,18,gold);
            label(g,shorten(n.title,153),34,y+2,on?hi:brown,154);
        });
        label(g,[d.i+1,d.notes.length].join(' / '),111,225,green,140,'center');
        hand(g,'Entry '+String(d.i+1).padStart(2,'0')+'     /     '+Voyage.roman[q.ch],232,60,150,red);
        label(g,shorten(q.title,210),232,83,ink,210);
        const lines=Txt.wrap(q.text,212);
        for(let i=0;i<8;i++){
            const y=103+i*15;a.hl(232,y+12,212,'#c9aa79');
            label(g,lines[d.page*8+i]||'',232,y,ink,212);
        }
        label(g,d.page*8+8<lines.length?'E   Turn the page':'E   Next entry',444,224,green,207,'right');
    }
    function board(g,a){
        const q=d.all[d.i],left=d.focus||q;
        const right=d.focus?q:d.all.find(z=>z!==left&&d.local.pairs.some(p=>p.includes(z.id)&&p.includes(left.id)));
        const pair=right&&left!==right,common=pair?links(left,right):[];
        a.r(14,43,452,214,ink).r(17,46,446,208,'#985b39');
        for(let j=0;j<11;j++)a.hl(18,49+j*20,443,'#88462f');
        if(pair)for(let i=0;i<3;i++)a.line(120,71+i,355,82+i,'#832834');
        function card(q,x,y,rot){
            g.save();g.translate(x,y);g.rotate(rot);
            a.r(-95,4,193,119,'#39212b88').r(-99,0,194,119,q?paper:'#b37b50');
            if(!q){label(g,'E   Pin the first card',-79,29,ink,164);label(g,'Choose a second card',-79,51,ink,164);label(g,'to compare the two.',-79,67,ink,164);}
            else{
                hand(g,shorten(q.title,168,italic),-87,18,168);
                a.hl(-87,36,168,'#bc8854');
                const rows=Txt.wrap(q.text||'From your field bag.',169);
                rows.slice(0,5).forEach((s,i)=>label(g,i===4&&rows.length>5?shorten(s+'…',162):s,-87,42+i*14,brown,169));
            }
            pin(a,0,5,q?red:green);g.restore();
        }
        card(left,125,63,-.035);card(pair?right:null,357,70,.036);
        a.r(27,203,426,43,'#321c2bee');
        const title=pair?(common.length?'In both records   /   '+common.slice(0,4).join('  ·  '):'No shared terms. You can still link these records.'):'Select an entry and pin it to compare details.';
        label(g,title,36,208,hi,405);
        label(g,d.note||((d.focus?'E   Toggle thread':'E   Pin a card')+'      C   Review threads     '+(d.i+1)+' / '+d.all.length),36,226,teal,409);
    }
    function drawer(g,a){
        const item=d.items[d.i],inspect=d.raised,pic=Relics.plate(item.title,d.flip);
        const z=Game.set.motion?1:min(1,(d.t-(d.change||0))/.19);
        const lift=inspect?(Game.set.motion?1:min(1,(d.t-d.lift)/.18)):0;
        const y=R(54-(1-z)*9);
        a.r(12,43,456,213,'#3c2123').r(16,46,448,205,'#ab6439').r(20,y-2,440,194,ink).r(23,y,434,187,'#173b3d');
        for(let j=0;j<22;j++)a.hl(24,y+j*8,431,j%2?'#204141':'#1c3839');
        a.r(19,y+185,442,12,'#9f5632').hl(19,y+185,442,gold).r(203,y+186,74,10,brown).r(212,y+188,56,6,gold).hl(214,y+188,52,hi);
        const X=130,Y=y+94;
        for(let i=0;i<15;i++)a.vl(48+i*11,y+146,i%5===0?11:6,'#c9a270');
        a.ell(X+4,Y+49,61+R(8*lift),11,'#080f1f69');
        g.save();g.translate(X,Y-R(5*lift));g.rotate(d.angle);
        const half=R(60+lift*15);g.drawImage(pic,-half,-half,half*2,half*2);g.restore();
        if(d.lens){
            const x=(d.x-61)*half/61,y=(d.y-61)*half/61;
            const lx=R(X+x*cos(d.angle)-y*sin(d.angle)),ly=R(Y-5+x*sin(d.angle)+y*cos(d.angle));
            a.line(lx+23,ly+24,lx+43,ly+43,ink).ell(lx,ly,36,36,ink).ell(lx,ly,34,34,gold).ell(lx,ly,31,31,'#15313a');
            g.save();g.beginPath();g.arc(lx,ly,30,0,2*PI);g.clip();g.translate(lx,ly);g.rotate(d.angle);
            g.drawImage(pic,R(-d.x*3),R(-d.y*3),366,366);
            g.restore();a.hl(lx-9,ly-32,18,hi);
        }
        a.r(236,y+14,209,157,'#080f2099').r(232,y+10,209,156,paper).hl(234,y+12,205,hi);
        paperclip(a,420,y+7);
        hand(g,item.display?'On display':'Object '+(d.i+1)+' / '+d.items.length,244,y+21,165,green);
        a.hl(244,y+39,184,'#b7854d');
        let v=y+44;
        Txt.wrap(item.title,180).slice(0,2).forEach(s=>{label(g,s,244,v,ink,182);v+=14;});
        const detail=item.text||('In your field bag   /   × '+(item.count||1));
        const lines=Txt.wrap(detail,180);
        d.pages=max(1,Math.ceil(lines.length/4));
        if(d.pages>1)label(g,'C   '+(d.page+1)+' / '+d.pages,394,y+21,red,56,'right');
        lines.slice(d.page*4,d.page*4+4).forEach(s=>{label(g,s,244,v+6,brown,182);v+=14;});
        label(g,d.lens?'3×   /   Move the lens':inspect?(d.flip?'Reverse':'Front')+'   /   E   Magnify':'E   Lift from the drawer',244,y+144,green,182);
    }
    function prints(g,a){
        const q=d.local.prints[d.i-1];
        let img=d.view;
        if(q){
            if(!pictures.has(q.image)&&typeof Image!=='undefined'){
                const im=new Image();im.src=q.image;pictures.set(q.image,im);
            }
            img=pictures.get(q.image);
        }
        if(d.enlarged&&img?.width){g.drawImage(img,62,38,356,223);return;}
        a.r(20,47,300,206,ink).r(18,45,300,206,paper);
        if(img?.width)g.drawImage(img,24,51,288,180);
        else{a.r(24,51,288,180,ink);label(g,'Open the desk on foot to take a print.',168,130,teal,260,'center');}
        hand(g,q?q.name:d.place,26,233,282);
        a.r(326,45,135,206,ink);
        label(g,'CONTACT SHEET',336,56,gold,115);
        [null,...d.local.prints].forEach((p,i)=>{
            const y=79+i*19;if(d.i===i)a.r(332,y-3,123,18,green);
            label(g,p?Voyage.roman[p.chapter]+'   '+shorten(p.name,83):'Current view',337,y,d.i===i?hi:blue,111);
        });
        label(g,d.remove?'E   Confirm removal':d.i?'E   View    F   Remove':'E   Keep this view',336,224,teal,115);
    }
    function draw(g){
        if(!d)return;
        const a=pa(g);background(g);
        for(const [i,name] of tabs.entries()){
            const x=8+i*116,on=i===d.tab;
            if(on)a.r(x,5,115,26,'#204856').hl(x,30,115,gold);
            label(g,name,x+58,12,on?hi:blue,109,'center');
        }
        g.save();g.beginPath();g.rect(0,34,480,231);g.clip();
        if(!Game.set.motion)g.translate(0,R(11*(1-min(1,opened/.16))**2));
        [book,board,drawer,prints][d.tab](g,a);g.restore();
        const hint=d.tab===3&&d.note?d.note:d.enlarged?'← →   Browse prints        Esc   Return':
            d.lens?'Arrows   Move lens     E   Lower lens     Esc   Back':
            d.raised?'← →   Rotate      ↑ ↓   Flip      E   Magnify      Esc   Set down':
            '← →   Tabs     ↑ ↓   Browse     E   Select     Esc   Back     B   Close';
        label(g,hint,240,276,teal,460,'center');
    }
    return {open,draw,update,get showing(){return !!d;},get tab(){return d?.tab;}};
})();
