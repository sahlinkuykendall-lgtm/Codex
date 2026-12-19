// Chapter II • Cairo on foot, front-of-house and travel plates.
const CairoView=(()=>{
    const {sin,cos,abs,max,min,round,floor,hypot}=Math;
    const label=(...args)=>GizaArrival.label(...args),ink='#0e172c',sky='#aabfd7',ivory='#fff6de',mint='#8de9cd',
        gold='#ffd182',rim='#496281',blue='#1b304b',ochre='#c98855',peach='#ffae89';
    const clamp=(v,a,b)=>max(a,min(v,b));
    function tile(a,x,y,w,h,b=rim,col=ink){
        a.r(x+2,y+3,w,h,'#070c1c68').r(x,y,w,h,b).r(x+1,y+1,w-2,h-2,col);
        for(const u of [x,x+w-1])for(const v of [y,y+h-1])a.px(u,v,ink);
    }
    function gem(a,x,y,r,col){
        x=round(x);y=round(y);
        for(let i=-r;i<=r;i++)a.hl(x-r+abs(i),y+i,2*(r-abs(i))+1,col);
    }
    function row(g,x,y,w,h,sel,text){
        const a=pa(g);
        a.r(x,y,w,h-2,sel?'#1e5260':blue);
        if(sel)a.r(x,y,3,h-2,gold);
        gem(a,x+11,y+(h>>1)-1,sel?3:2,sel?gold:'#7796ac');
        label(g,text,x+21,y+(h>>1)-8,sel?ivory:'#c8dceb','left',w-26);
    }
    function date(c){
        const day=['Wed','Thu','Fri','Sat','Sun','Mon','Tue'][floor(c.time/1440)%7],pad=n=>String(floor(n)).padStart(2,'0');
        return day+'  '+pad(c.time/60%24)+':'+pad(c.time%60);
    }
    // The same pagination calculation handles drawing and input, including
    // after a resize. A tap on the last text page reveals or selects one row.
    function dialogue(g,c,I){
        const d=c.dialog,w=Game.VW,h=Game.VH,bw=min(486,w-16),x=(w-bw)>>1;
        const lines=Txt.wrap(d.text,bw-28),choices=Array.isArray(d.next)?d.next:[],n=choices.length;
        const rh=h>=245?21:18,cap=max(1,min(6,floor((h*.51)/rh))),fit=min(cap,n);
        const count=max(1,min(7,floor((h-61-rh*fit)/13))),first=min(d.offset,lines.length-1);
        const more=lines.length>first+count,shown=min(count,lines.length-first);
        const rows=more?0:fit,start=clamp(d.sel-floor(rows/2),0,n-rows);
        if(I){
            if(more){
                if(I.ok||I.down){d.offset=first+count;Sfx.tick();}
                else if(I.up)d.offset=max(0,first-count);
                return;
            }
            if(n&&(I.down||I.up)){d.sel=(d.sel+n+(I.down?1:-1))%n;Sfx.move();}
            if(I.left&&first){d.offset=max(0,first-count);return;}
            if(I.ok)return (n?choices[d.sel][1]:d.next)||(()=>{});
            return;
        }
        const a=pa(g),bh=shown*13+rh*rows+46,y=h-bh-7;
        CairoInk.plate(g,c,y-3);
        tile(a,x,y,bw,bh,ochre,'#0d172df8');
        a.hl(x+10,y,bw-20,gold).hl(x+12,y+21,bw-24,'#384762');
        gem(a,x+13,y+11,4,gold);gem(a,x+13,y+11,1,blue);
        label(g,d.who||'Cairo',x+24,y+4,gold,'left',bw-107);
        label(g,round(c.money)+' EGP',x+bw-12,y+4,mint,'right',74);
        let v=y+25;
        for(let i=0;i<shown;i++,v+=13)label(g,lines[first+i],x+13,v,ivory,'left',bw-26);
        for(let i=start;i<start+rows;i++,v+=rh)row(g,x+8,v,bw-16,rh,i===d.sel,choices[i][0]);
        if(first>0)label(g,'←  Reread',x+12,v+1,sky);
        const help=rows?(d.sel+1)+' / '+n+'    ↑ ↓   Choose     ENTER   Select':more?'ENTER   Read on':'ENTER   Continue';
        label(g,help,x+bw-12,v+1,mint,'right',bw-(first>0?88:22));
    }
    const actors=new Map();
    function cast(id){
        if(actors.has(id))return actors.get(id);
        // Recurring characters keep their actual sheets. Other people have
        // separate costumes, hair, builds and accessories.
        const C=CLOTH;
        const looks={
            library:{skin:2,head:'skullcap',headCol:C.black,robe:C.black,face:'round',facialHair:'beard',beard:'#bbb4a5',tall:true},
            museum:{skin:2,head:'hijab',headCol:C.malachite,top:C.linen,topKind:'jacket',legs:C.navy,face:'glasses',slim:true},
            roof:{skin:3,head:'hijab',headCol:C.ochre,robe:C.date,wide:true},
            cafe:{skin:2,head:'turban',headCol:C.linen,top:C.ochre,topKind:'vest',legs:C.navy,face:'tache'},
            gebali:{skin:2,head:'skullcap',headCol:C.linen,robe:C.lagoon,face:'beard',beard:'#cfc3ad',wide:true},
            villa:{skin:0,hairCol:HAIRS[8]||HAIRS[7],hairStyle:'side',top:C.navy,topKind:'vest',legs:C.navy,tall:true},
            lab:LOOKS.hana,
            tomb:{skin:3,head:'hijab',headCol:C.navy,robe:C.faience,slim:true},
            garage:{skin:3,head:'cap',headCol:C.ochre,top:C.indigo,topKind:'utility',legs:C.indigo,wide:true},
            police:{skin:2,top:C.sand,topKind:'utility',head:'cap',headCol:C.navy,legs:C.olive,face:'tache'},
            wedding:{skin:1,top:C.lilac,topKind:'kaftan',legs:C.linen,head:'hijab',headCol:C.rose,slim:true},
            samira:{skin:2,top:C.red,topKind:'kaftan',head:'hijab',headCol:C.black,face:'glasses'},
            ibrahim:{skin:4,head:'cap',headCol:C.red,kid:true,top:C.ochre,topKind:'jacket',legs:C.navy},
            joe:{skin:2,hairStyle:'buzz',hairCol:HAIRS[0],face:'tache',top:C.white,topKind:'shirt',legs:C.navy,wide:true}
        };
        const n=typeof id==='number'?id:[...id].reduce((a,b)=>a*3+b.charCodeAt(0),0);
        const top=C[['lagoon','date','white','papyrus','navy','red','malachite','ochre','linen','sand','nile','coral'][n%12]];
        const person=looks[id]||{skin:1+n%2,head:['cap','hijab','turban',null,null,'skullcap'][n%6],headCol:n%3?C.navy:top,
            top,topKind:['jacket','robe','football','vest','shirt','tunic','tee'][n%7],legs:n%2?C.black:C.navy,face:n%4?null:'tache'};
        const sheet=personSheet(person);actors.set(id,sheet);return sheet;
    }
    function actor(g,c,sheet,x,y,dir,speed=0,cycle=0,phase=0){
        const t=c.t+phase,fr=speed?floor(cycle%12):floor(t*4)%12;
        const img=GizaArt.preview(sheet,dir,speed===2?'run':speed?'walk':'idle',fr,(t%4)<.155);
        pa(g).ell(x+1,y,10,3,'#251e39a0');
        g.drawImage(img,x-22,y-36);
    }
    function icon(a,x,y,col,t){
        y+=Game.set.motion?0:round(sin(t*3)*1.4);
        gem(a,x,y,7,ink);gem(a,x,y,5,col);gem(a,x,y,2,ink);
        a.vl(x,y+7,4,ink).vl(x,y+7,3,col);
    }
    function room(g,c,hour){
        const w=Game.VW,h=Game.VH,tx=w>=480?(w-480)>>1:-clamp(round(c.x)-floor(w/2),0,480-w),
            ty=h>=300?(h-300)>>1:-clamp(round(c.y)-floor(h/2)-12,0,300-h),a=pa(g);
        a.r(0,0,w,h,ink);
        g.save();g.translate(tx,ty);CairoRooms.draw(g,c.room,c.t,hour);
        const dinner=c.room==='cafe'&&c.time>=2520&&['cafe','chase'].includes(c.f.stage);
        if(c.room==='roof'){
            a.ell(385,161,12,4,'#814537').ell(385,159,11,3,'#f7c475').ell(381,157,6,2,'#ffe09c');
            a.ell(406,155,6,9,'#964234').ell(405,154,5,8,'#da7749').r(403,143,6,7,'#ba5838').hl(401,143,9,gold).vl(402,151,5,'#ffa360');
        }
        if(dinner){
            actor(g,c,cast('ibrahim'),145,163,DIR.left,0,0,1.2);
            actor(g,c,cast('cafe'),76,143,DIR.right,0,0,2.8);
        }
        if(c.room==='library'&&c.f.ch2_reader)actor(g,c,cast('lab'),377,141,DIR.down,0,0,2);
        if(c.room==='roof'&&c.f.stage==='roof')actor(g,c,cast('joe'),333,163,DIR.right,0,0,3.2);
        const person=()=>actor(g,c,cast(dinner?'library':c.room),240,147,c.y<140?DIR.up:c.x<185?DIR.left:c.x>295?DIR.right:DIR.down);
        if(c.y>=147)person();
        actor(g,c,c.sheet,round(c.x),round(c.y),c.dir,c.speed,c.anim,1);
        if(c.y<147)person();
        if(!c.dialog){
            icon(a,240,99,c.goal().id===c.room?gold:mint,c.t);
            if(c.room==='roof')icon(a,388,144,ivory,c.t);
            if(!c.visited[c.room+'#'])icon(a,92,144,ivory,c.t);
            a.poly([[234,267],[246,267],[240,273]],gold);
        }
        g.restore();
    }
    // Each pavement has its own small loop. Porters wait to unload at
    // awnings and walkers stop at the corners before heading back.
    function pedestrians(g,c,b,cx,cy,hour,layers){
        const density=b.district==='dead'?3:b.district==='khan'||b.district==='station'?9:6;
        const count=hour<5||hour>23?Math.ceil(density*.45):density;
        const w=Game.VW,h=Game.VH,a=pa(g);
        for(let j=0;j<count;j++){
            const seed=b.i*17+j,v=j%4>=2,other=j%2,pace=27+seed*11%21;
            const span=(v?b.h:b.w)-202,edge=69+seed%8;
            const tick=(c.t*pace+hash2(seed,28)*(span+92)*2)%((span+92)*2);
            const back=tick>span+92,walk=(back?tick-span-92:tick)<span;
            const u=101+round(clamp(back?span*2+92-tick:tick,0,span));
            const x=b.x+(v?(other?b.w-edge:edge):u)-cx;
            let y=b.y+(v?u:(other?b.h-edge:edge))-cy;
            if(!v&&other)y+=CairoCorners.skirt(c,x+cx,y+cy);
            if(x< -24||x>w+24||y< -10||y>h+43)continue;
            if(!v&&!other&&b.x%3360===1680&&b.y%2304===1152&&u<155)continue;
            const dir=walk?(v?(back?DIR.up:DIR.down):(back?DIR.left:DIR.right)):
                (v?(other?DIR.left:DIR.right):(other?DIR.up:DIR.down));
            layers.push([y,()=>{
                actor(g,c,cast(seed%23),x,y,dir,walk?1:0,u/3.8,seed);
                if(seed%5===1&&dir!==DIR.up){
                    const dx=x-6+(dir===DIR.right?5:dir===DIR.left?-5:0);
                    a.r(dx,y-16,13,9,'#744134').r(dx+1,y-15,11,6,'#db9250').hl(dx,y-15,13,'#ffcf7c').vl(dx+5,y-15,2,'#fff7b5');
                }
            }]);
        }
    }
    function street(g,c,hour,car=null){
        const a=pa(g),w=Game.VW,h=Game.VH,px=round((car||c).x),py=round((car||c).y),t=c.t;
        const cx=clamp(px-(w>>1),0,CairoAtlas.width-w),cy=clamp(py-14-(h>>1),0,CairoAtlas.height-h);
        CairoStreets.draw(g,cx,cy,t,hour,c.districts,c.places);
        const layers=[],target=car?null:CairoRoute.target(c);
        for(const b of CairoAtlas.blocks){
            if(b.x>cx+w||b.x+b.w<cx||b.y>cy+h+164||b.y+b.h<cy)continue;
            CairoBlocks.layers(g,b,cx,cy,t,hour,px,py,layers);
            pedestrians(g,c,b,cx,cy,hour,layers);
        }
        CairoCorners.layers(g,c,cx,cy,hour,layers,car,actor,cast);
        if(!car)CairoRoute.trail(g,c,cx,cy);
        for(const p of c.places){
            const x=p.x-cx,y=p.y-cy;
            if(x< -138||x>w+138||y< -36||y>h+223)continue;
            layers.push([y,()=>{
                g.save();
                if(py<p.y&&py>p.y-226&&abs(px-p.x)<132)g.globalAlpha=.38;
                CairoFacades.draw(g,p,x,y,t,hour,c);
                g.restore();
                if(p===target)icon(a,x,y-56,gold,t);
                if(!car&&y>=130&&Game.set.names&&abs(c.x-p.x)<166&&c.y>p.y&&c.y<p.y+147){
                    const tw=Txt.width(p.name)+14;
                    tile(a,x-(tw>>1),y-85,tw,18,p===target?ochre:rim);
                    label(g,p.name,x,y-83,p===target?gold:ivory,'center');
                }
            }]);
        }
        for(const stop of CairoAtlas.stops){
            const x=stop.x-cx,y=stop.y-cy;
            if(x< -130||x>w+83||y< -52||y>h+99)continue;
            layers.push([y,()=>{
                if(!car)CairoStreets.taxi(g,x,y,1);
                a.vl(x+43,y-40,41,ink).vl(x+44,y-40,41,gold);
                tile(a,x+25,y-52,38,16,ochre);label(g,'TAXI',x+44,y-51,gold,'center');
                if(stop===target)icon(a,x,y-49,mint,t);
            }]);
        }
        if(car)layers.push([py-cy+16,()=>{
            if(car.vertical)CairoStreets.vertical(g,px-cx,py-cy,0,car.dir);
            else CairoStreets.taxi(g,px-cx,py-cy+12,car.dir);
        }]);
        else layers.push([py-cy,()=>actor(g,c,c.sheet,px-cx,py-cy,c.dir,c.speed,c.anim,1)]);
        layers.sort((a,b)=>a[0]-b[0]).forEach(entry=>entry[1]());
        CairoStreets.light(g,cx,cy,t,hour,c.districts,c.places);
    }
    function direction(c){
        const p=CairoRoute.target(c);
        if(c.room)return p===c.place(c.room)?'Speak to '+Cairo.host(c):'Outside   /   '+p.name;
        const route=CairoRoute.line(c,p),dist=CairoRoute.length(route);
        const [x,y]=route[1],angle=Math.atan2(y-c.y,x-c.x);
        const arrow=['→','↘','↓','↙','←','↖','↑','↗'][(round(angle*4/Math.PI)+8)%8];
        const eta=dist<80?'Here':Math.ceil(dist/101)+'s walk';
        return (dist>40?arrow+'  ':'')+p.name+'   /   '+eta;
    }
    function hud(g,c){
        const w=Game.VW,h=Game.VH,a=pa(g),n=Cairo.nearby(c),bw=min(w-120,196);
        tile(a,6,6,bw,37,rim,'#0d172de8');
        gem(a,17,17,4,gold);
        label(g,c.taxiPin?'White taxi   /   T  Reset':CairoCorners.target(c)?'Outside   /   T  Reset':c.pin?'Map pin   /   T  Reset':c.goal().title,26,10,gold,'left',bw-26);
        label(g,direction(c),14,25,ivory,'left',bw-14);
        tile(a,w-112,6,106,37,rim,'#0d172de8');
        label(g,c.room?c.place(c.room).name:c.here().name,w-59,10,mint,'center',98);
        label(g,date(c),w-59,25,ivory,'center',99);
        if(n){
            const s='E   '+(n.kind==='door'?'Enter   ':n.kind==='look'?'Inspect   ':'')+n.label;
            const ww=min(w-18,Txt.width(s)+28);
            tile(a,(w-ww)>>1,h-31,ww,23,ochre);label(g,s,w>>1,h-26,gold,'center',ww-12);
        }else{
            const ride=c.room?'':c.f.ch2_engine?'P  Call Joe     ':'C  Taxi     ';
            const s=ride+'M  Map     J  Casebook     '+(w>=410?'SHIFT  Run     ':'')+'ESC  Menu';
            const ww=Txt.width(s)+22;
            tile(a,(w-ww)>>1,h-25,ww,20,rim,'#0d172ddc');label(g,s,w>>1,h-22,sky,'center',w-18);
        }
        if(c.unsaved||c.notice>0){
            const msg=c.unsaved?'Storage unavailable   /   Keep this game open':c.message;
            const lines=Txt.wrap(msg,w-40),ww=min(w-12,max(...lines.map(s=>Txt.width(s)))+22),y=h-39-14*lines.length;
            tile(a,(w-ww)>>1,y-4,ww,14*lines.length+7);lines.forEach((s,i)=>label(g,s,w>>1,y+i*14,c.unsaved?peach:mint,'center',ww-12));
        }
    }
    function pages(c){
        if(c.show==='bag'){
            const items=Object.keys(c.bag).filter(k=>c.bag[k]);
            return items.map(k=>({title:k+(c.bag[k]>1?' ×'+c.bag[k]:''),body:k==='The Codex'?'The binding is coming apart along a line of paired holes. The thread has left two different sets of marks.':ITEM_INFO[k]?.desc||'Kept in your field bag.'}));
        }
        const h=c.old,q=c.goal();
        return [{title:q.title,body:q.text+'\n\n'+c.dist(c.place(q.id).district).name+'   /   '+c.place(q.id).name},
            ...CairoCorners.pages(c),{title:'The road in',body:C1A_LAST[h.c1_last]&&c.bg==='archaeologist'?C1A_LAST[h.c1_last]:'The journey from '+(c.bg==='inspector'?'Saqqara':c.bg==='fixer'?'Marsa Tarfa':'Port Said')+' brought you to Cairo with the Codex.'},
            {title:'Getting around',body:'Move with WASD or the arrows. Shift to run. Press E at a door, person or glint. M opens the map. Pick a place and press Enter to follow it. T resets the route.\n\nA green speech bubble means someone outside has a story. In the casebook, press T on a lead to follow it.\n\nPress C outside to find a white taxi. Joe can take you to any marked door, even in your district. Choose with the arrows and Enter. The two bridges cross the Nile.'}];
    }
    function overlays(g,c){
        const w=Game.VW,h=Game.VH,a=pa(g),bw=min(470,w-12),bh=min(326,h-10),x=(w-bw)>>1,y=(h-bh)>>1;
        const key=c.show;
        if(key==='map'||key==='taxi')return CairoGuide.draw(g,c);
        const pause=key==='pause',settings=key==='settings';
        a.r(0,0,w,h,'#070e21a6');tile(a,x,y,bw,bh,ochre);
        const title={pause:'Chapter II    /    The Third Chair',settings:'Settings',journal:'Casebook',bag:'Field bag'}[key];
        label(g,title,x+11,y+7,gold,'left',bw-104);
        label(g,c.money+' EGP',x+bw-10,y+7,mint,'right',88);
        a.hl(x+11,y+24,bw-22,'#3c4c68');
        const Y=y+29,H=bh-53;
        if(pause||settings){
            const rows=pause?Cairo.menu():Cairo.settings(),rh=min(32,floor(H/rows.length));
            rows.forEach((item,i)=>{
                row(g,x+12,Y+i*rh,bw-24,rh,c.sel===i,pause?item:item.label);
                if(settings)label(g,'‹  '+item.opts[Game.setIndex(item.key)]+'  ›',x+bw-24,Y+i*rh+(rh>>1)-8,mint,'right',bw*.4);
            });
        }else{
            const notes=pages(c),note=notes[c.sel],lw=floor(bw*.4),right=x+lw+18,ww=bw-lw-30;
            const cap=floor(H/21),start=clamp(c.sel-floor(cap/2),0,max(0,notes.length-cap));
            notes.slice(start,start+cap).forEach((n,i)=>row(g,x+8,Y+21*i,lw,21,c.sel===start+i,(n.track?'→  ':'')+n.title));
            label(g,note.title,right,Y+2,gold,'left',ww);
            const lines=Txt.wrap(note.body,ww),n=max(1,floor((H-35)/14));
            c.maxPage=max(0,Math.ceil(lines.length/n)-1);c.page=min(c.page,c.maxPage);
            lines.slice(c.page*n,(c.page+1)*n).forEach((s,i)=>label(g,s,right,Y+21+i*14,ivory,'left',ww));
            if(c.maxPage)label(g,'←    '+(c.page+1)+' / '+(c.maxPage+1)+'    →',right,Y+H-14,mint);
        }
        const help=pause?'↑ ↓   Choose     ENTER   Select     ESC   Resume':settings?'↑ ↓  Choose     ← →  Change     ESC  Close':pages(c)[c.sel]?.track?'↑ ↓  Browse    ← →  Read    T  Follow    ESC  Close':'↑ ↓   Browse     ← →   Read     ESC  Close';
        label(g,help,x+(bw>>1),y+bh-19,sky,'center',bw-17);
    }
    function proof(g,c,t,room){
        const a=pa(g),w=Game.VW,mid=w>>1;
        const y=round(room*.5),tilt=sin(t*2);
        a.r(0,0,w,room,'#102241').r(0,room-16,w,17,'#071222');
        for(let i=-2;i<13;i++){
            const u=round(i*62+tilt*2);
            a.poly([[u,0],[u+21,0],[u-48,room],[u-69,room]],'#182d4a');
        }
        const x=mid-72,b=y-50;
        a.r(x-3,b+4,149,102,'#0c142c').r(x,b,144,100,'#ffdda4').r(x+3,b+3,138,94,'#a14c3c').r(x+5,b+5,134,90,'#fff1c7');
        for(const u of [x+6,x+138])for(const v of [b+6,b+94]){gem(a,u,v,6,'#b0563a');gem(a,u,v,3,gold);}
        for(const u of [x+29,x+115])a.hl(u-13,b+18,27,ochre);
        for(const u of [-6,6])a.ell(mid+u,b+18,8,8,ochre).ell(mid+u,b+18,6,6,'#fff1c7');
        gem(a,mid,b+18,3,'#ac4433');
        label(g,'The Fahmy family',mid,b+30,'#87384a','center');
        label(g,'requests your company',mid,b+44,'#543039','center',120);
        label(g,'SHUBRA   /   FRIDAY',mid,b+60,'#87384a','center');
        a.hl(x+24,b+80,96,ochre);
        for(let i=1;i<6;i++)a.line(0,room+2-i,mid+153,room-44-i,i===3?'#425272':'#0b1426');
        const u=min(w-74,mid+93),v=y-34+round(tilt);
        tile(a,u,v,55,82,'#5f7698','#080f20');a.r(u+4,v+6,47,64,'#285471');
        for(const i of [-1,1])for(const j of [-1,1]){
            const dx=u+27+i*18,dy=v+39+j*24;
            a.line(dx,dy,dx-i*6,dy,ivory).line(dx,dy,dx,dy-j*6,ivory);
        }
        a.r(u+12,v+20,31,35,'#f5ca95').r(u+16,v+23,23,29,'#ffe8bf');
        for(let i=0;i<4;i++)a.hl(u+20,v+30+i*4,14,'#c57c42');
        a.ell(u+27,v+75,3,3,peach);
    }
    function cinema(g,c){
        const a=pa(g),w=Game.VW,h=Game.VH,leaving=c.film==='farewell',ride=c.f.ch2_fare;
        const t=Game.set.motion?0:c.t,mid=w>>1;
        const rows=c.dialog&&Array.isArray(c.dialog.next)?c.dialog.next.length:0;
        const y=rows?max(52,floor(h*.29)):floor(h*.50),travel=ride?t*78:0;
        if(c.film==='proof')return proof(g,c,t,max(115,floor(h*.53)));
        GizaArrival.Cairo(g,w,max(85,y+19),3.5-3.3*cos(t*.37));
        const hour=c.time/60%24;
        if(hour>6.7&&hour<17.6)a.r(0,0,w,y-10,'#ffdb8b45');
        a.r(0,y-10,w,h-y+10,'#0b142a');
        GizaArrival.tarmac(g,w,y+19,travel);
        for(let i=-1;i<w/86+2;i++){
            const x=round(i*86-travel%86);
            a.r(x,y-35,4,12,'#232138').hl(x,y-34,3,gold);
        }
        a.hl(0,y-32,w,'#312136').hl(0,y-30,w,'#ffc28c');
        if(leaving&&c.f.ch2_travel!=='car'){
            for(let i=-1;i<2+w/142;i++){
                const x=round(i*142+travel%142);
                a.r(x,y-49,140,46,'#1a203a').r(x+2,y-47,136,39,'#b35b43').r(x+2,y-46,136,29,'#ebba76');
                for(let j=0;j<6;j++)a.r(x+7+j*19,y-42,16,17,ink).r(x+8+j*19,y-41,14,14,'#3d6475').hl(x+8+j*19,y-41,14,gold);
                a.r(x+122,y-44,13,35,blue).hl(x,y-13,139,gold);
                for(const u of [17,31,110,124])a.ell(x+u,y-4,5,5,ink);
            }
        }else GizaArrival.cab(g,mid,y,travel,ride?0:.8,!ride);
        const caption=leaving?'CAIRO    /    ALEXANDRIA':'II      THE THIRD CHAIR';
        if(y<78)return;
        tile(a,mid-110,7,220,21,ochre);
        label(g,caption,mid,11,gold,'center',208);
    }
    function draw(g,c){
        const w=Game.VW,h=Game.VH,a=pa(g),hour=c.time/60%24;
        g.save();
        if(c.mode){
            CairoGames.draw(g);
            if(c.hold){a.r(0,0,w,h,'#0b152de2');label(g,'PAUSED     /     P   Resume',w>>1,h>>1,gold,'center');}
        }else{
            if(c.trip)CairoTravel.draw(g,c,hour,street);
            else if(c.film){a.r(0,0,w,h,ink);cinema(g,c);}
            else if(c.room)room(g,c,hour);
            else street(g,c,hour);
            if(c.dialog){dialogue(g,c);}
            else if(c.show)overlays(g,c);
            else if(!c.trip)hud(g,c);
            if(c.shade>0&&!Game.set.motion){g.globalAlpha=c.shade/.24;a.r(0,0,w,h,ink);}
        }
        g.restore();
    }
    return {draw,dialogue,pages};
})();
