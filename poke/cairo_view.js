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
    // Street puzzles preview the highlighted move before it is committed.
    // These drawings are transient. The dialogue owns all choices and rewards.
    function study(g,d,top){
        if(!d.study||top<66||Game.VW<280)return;
        const a=pa(g),x=(Game.VW-270)>>1,y=(top-60)>>1,sel=d.sel;
        g.save();
        a.r(0,0,Game.VW,top,'#080b2282');
        g.translate(x,y);
        tile(a,0,0,270,60,ochre,'#251828');
        a.hl(3,2,264,gold).hl(3,57,264,ochre);
        for(const u of [6,263])for(const v of [6,53])gem(a,u,v,2,gold);
        const timber='#9b5b40',cream='#f7d192',red='#cd4950',jade='#257b79';
        if(d.study==='tawla'){
            a.r(12,7,194,46,timber).r(14,9,190,42,cream);
            for(let i=0;i<6;i++){
                const u=28+i*26;
                a.poly([[u-12,49],[u,23],[u+12,49]],i%2?jade:'#973b3c');
                label(g,String(6-i),u,9,ink,'center');
            }
            label(g,'Off',186,22,ink,'center');
            if(sel<2){
                const u=sel?80:132;
                for(let x=29;x<u;x+=6)a.hl(x,6,3,mint);
                a.poly([[u-5,4],[u+5,4],[u,9]],mint);
                gem(a,u,32,6,gold);gem(a,u,32,4,jade);
            }
            for(const [u,v,color] of [[28,40,red],[132,40,ink],[132,25,ink]]){
                a.ell(u,v+2,9,8,'#602d37').ell(u,v,9,8,color).ell(u,v,7,6,'#e79962').ell(u,v,6,5,color).hl(u-3,v-5,6,ivory);
            }
            for(let i=0;i<2;i++){
                const u=222+i*25,v=sel===i?23:34;
                a.r(u-11,v-11,22,22,i===sel?mint:timber).r(u-9,v-9,18,18,ivory);
                for(const n of [-4,4]){
                    a.ell(u+n,v+n,2,2,red);
                    if(!i)a.ell(u+n,v-n,2,2,red);
                }
            }
        }else if(d.study==='plates'){
            const off=sel===1?7:sel===0?0:3;
            for(let i=0;i<2;i++){
                const u=13+i*123,v=8+(i?1:-1)*off;
                a.r(u,5,121,50,cream).r(u+3,8,115,44,'#efb77a');
                for(let k=0;k<9;k++){
                    const h=4+(k*7+i*4)%10;
                    a.r(u+3+k*12,max(8,v+18-h),10,h,timber);
                }
                a.r(u+3,v+18,115,34-v,'#327687');
                for(let k=0;k<5;k++)a.hl(u+6+(k*31)%83,v+20+k*2,14,'#a2cbbe');
                const bridge=u+(i?3:57);
                a.r(bridge,v+12,61,10,'#603c42').hl(bridge,v+12,61,ivory);
                for(let k=0;k<3;k++)a.ell(bridge+10+20*k,v+22,7,7,'#327687');
                const boy=u+(i?88:14);
                a.r(u+3,v+34,115,3,'#975344');
                a.ell(boy,v+23,4,4,ink).r(boy-2,v+26,5,7,ink).hl(boy,v+28,8,ink);
                a.ell(boy+12,v+29,5,5,ink).ell(boy+12,v+29,4,4,'#327687');
                a.r(u,52,121,3,cream);
            }
            a.r(118,37,34,15,ink);label(g,'1926',135,37,ivory,'center');
        }else if(d.study==='press'){
            for(let i=0;i<2;i++){
                const x=13+i*126,c=i?ink:ivory;
                a.r(x,7,118,46,i?cream:timber);
                for(let j=0;j<10;j++)a.hl(x+3+(j*19)%79,10+j*4,23,'#81362e44');
                label(g,i?'Proof':'Block',x+59,10,c,'center');
                if(sel<2){
                    const u=x+59,k=sel===i?1:-1;
                    a.r(u-20,34,40,6,c).poly([[u+25*k,37],[u+10*k,26],[u+10*k,48]],c);
                }
            }
        }else if(d.study==='fig'){
            // Fig has one white wing. Preview the call as spaced taps.
            a.r(12,43,82,7,timber).hl(12,43,82,gold);
            a.ell(50,30,19,11,sky).ell(67,20,9,10,sky).r(57,23,15,11,sky)
                .poly([[39,31],[21,28],[38,38]],sky).ell(46,29,15,8,ivory)
                .hl(31,32,14,'#d0c3b1').ell(69,17,2,2,ink).r(74,20,7,3,gold);
            for(const x of [47,55])a.vl(x,39,4,peach);
            if(sel<2){
                a.hl(112,30,133,ochre);
                for(let i=0;i<4;i++){
                    const u=124+i*35,hit=i<2||i===2+sel;
                    a.ell(u,30,10,10,hit?gold:blue).ell(u,30,8,8,hit?timber:ink);
                    if(hit)gem(a,u,30,5,ivory);
                }
            }else label(g,'The water stand',174,23,ivory,'center');
        }else if(d.study==='binding'){
            const names=['Lift','Needle','Pull'];
            for(let i=0;i<3;i++){
                const u=14+i*82;
                a.r(u,7,78,46,sel===i&&sel<2?mint:cream);
                label(g,names[i],u+39,9,ink,'center');
                a.hl(u+4,39,70,timber).hl(u+5,41,69,ochre);
                for(let k=0;k<3;k++)a.ell(u+16+k*22,39,2,2,ink);
                a.hl(u+16,37,23,red);
                if(!i)a.r(u+34,25,10,7,timber).hl(u+29,30,9,timber);
                else if(i===1)a.line(u+38,39,u+44,26,ink).vl(u+38,38,9,red);
                else a.line(u+38,39,u+60,27,red).hl(u+60,27,12,ink);
            }
        }
        g.restore();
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
        if(!c.alex&&!c.film&&!c.mode&&!c.trip)CairoCinema.draw(g,c,actor,cast,room,c.time/60%24,y-3);
        CairoInk.plate(g,c,y-3);
        study(g,d,y-3);
        if(c.bg==='journalist'&&!c.alex)CairoPress.plate(g,c,y-3);
        if(!c.film&&!c.trip&&!c.activity)GizaPortraits.inset(g,c,x+4,y-2,bw);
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
        const low=sheet===c.sheet&&c.low;
        const duty=c.room&&sheet!==c.sheet&&x===240?LivingWorld.counter(c,c.room):null;
        const img=LivingWorld.pose(c,sheet,x,y,dir,speed,cycle,low,phase,duty?.pose||'');
        CairoDepth.figure(g,img,x,y);
        pa(g).ell(x+1,y,10,3,'#251e39a0');
        g.drawImage(img,x-22,y-36);
        if(duty?.item)LivingWorld.hand(pa(g),x,y,duty.item,duty.t,DIR.right);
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
        g.save();g.translate(tx,ty);
        CairoDepth.begin(g,c,hour,true);
        const local=CairoLocal.byId.get(c.room);
        if(local)CairoLocal.drawRoom(g,local,c.t,hour);
        else CairoRooms.draw(g,c.room,c.t,hour);
        if(typeof CityCraft!=='undefined')CityCraft.insideCairo(g,c,hour,local);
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
        CairoDepth.end();
        if(typeof Glass!=='undefined')Glass.scene(g,'cairo',c,0,0);
        if(typeof Sunlight!=='undefined')Sunlight.scene(g,'cairo',c,0,0);
        if(typeof Atmosphere!=='undefined')Atmosphere.scene(g,'cairo',c,0,0);
        if(typeof LivingWorld!=='undefined')LivingWorld.scene(g,'cairo',c,0,0);
        if(typeof Neighbors!=='undefined')Neighbors.scene(g,'cairo',c,0,0);
        if(typeof StreetMemory!=='undefined')StreetMemory.draw(g,'cairo',c,0,0);
        if(typeof Passage!=='undefined')Passage.scene(g,'cairo',c,0,0);
        if(!c.dialog){
            icon(a,240,99,c.goal().id===c.room?gold:mint,c.t);
            if(local||c.room==='roof')icon(a,388,144,ivory,c.t);
            if(!c.visited[c.room+'#'])icon(a,92,144,ivory,c.t);
            a.poly([[234,267],[246,267],[240,273]],gold);
        }
        g.restore();
    }
    function street(g,c,hour,car=null){
        const a=pa(g),w=Game.VW,h=Game.VH,px=round((car||c).x),py=round((car||c).y),t=c.t;
        const [fx,fy]=car?[px,py]:CairoMotion.camera(c);
        const cx=clamp(fx-(w>>1),0,CairoAtlas.width-w),cy=clamp(fy-(car?14:min(32,floor(h*.11)))-(h>>1),0,CairoAtlas.height-h);
        CairoDepth.begin(g,c,hour);
        CairoStreets.draw(g,cx,cy,t,hour,c.districts,c.places);
        const reach=CairoDepth.reach(g);
        const layers=[],target=car?null:CairoRoute.target(c);
        for(const b of CairoAtlas.blocks){
            if(b.x>cx+w+reach||b.x+b.w<cx-reach||b.y>cy+h+164||b.y+b.h<cy-reach)continue;
            CairoBlocks.layers(g,b,cx,cy,t,hour,px,py,layers);
            CairoCrowds.layers(g,c,b,cx,cy,hour,layers,actor,cast);
        }
        CairoCorners.layers(g,c,cx,cy,hour,layers,car,actor,cast);
        CairoEvents.layers(g,c,cx,cy,hour,layers,car,actor,cast);
        if(!car){
            CairoRoute.trail(g,c,cx,cy);
            CairoWatch.layers(g,c,cx,cy,layers,actor,cast);
        }
        CairoLocal.layers(g,c,cx,cy,hour,layers,car,target);
        for(const p of c.places){
            const x=p.x-cx,y=p.y-cy;
            if(x< -138-reach||x>w+138+reach||y< -36-reach||y>h+223)continue;
            layers.push([y,()=>{
                g.save();
                if(py<p.y&&py>p.y-226&&abs(px-p.x)<132)g.globalAlpha=.38;
                CairoFacades.draw(g,p,x,y,t,hour,c);
                g.restore();
                if(p===target)icon(a,x,y-56,gold,t);
                if(!car&&y>=130&&Game.set.names&&abs(c.x-p.x)<166&&c.y>p.y&&c.y<p.y+147){
                    const tw=Txt.width(p.name)+14;
                    const ny=c.watch?max(71,y-85):y-85;
                    tile(a,x-(tw>>1),ny,tw,18,p===target?ochre:rim);
                    label(g,p.name,x,ny+2,p===target?gold:ivory,'center');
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
        if(typeof Neighbors!=='undefined')Neighbors.layer(g,'cairo',c,cx,cy,layers);
        layers.sort((a,b)=>a[0]-b[0]).forEach(entry=>entry[1]());
        CairoStreets.light(g,cx,cy,t,hour,c.districts,c.places);
        CairoAir.draw(g,c,cx,cy,hour,car);
        CairoDepth.end();
        if(!car){
            if(typeof Glass!=='undefined')Glass.scene(g,'cairo',c,cx,cy);
            if(typeof Sunlight!=='undefined')Sunlight.scene(g,'cairo',c,cx,cy);
            if(typeof Atmosphere!=='undefined')Atmosphere.scene(g,'cairo',c,cx,cy);
            if(typeof LivingWorld!=='undefined')LivingWorld.scene(g,'cairo',c,cx,cy);
            if(typeof Neighbors!=='undefined')Neighbors.scene(g,'cairo',c,cx,cy);
            if(typeof StreetMemory!=='undefined')StreetMemory.draw(g,'cairo',c,cx,cy);
            if(typeof Passage!=='undefined')Passage.scene(g,'cairo',c,cx,cy);
        }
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
        if(!c.room)CairoWatch.hud(g,c);
        if(n){
            const s='E   '+(n.kind==='door'?'Enter   ':n.kind==='look'?'Inspect   ':'')+n.label+(n.kind==='look'?'     B   Loupe':'');
            const ww=min(w-18,Txt.width(s)+28);
            tile(a,(w-ww)>>1,h-31,ww,23,ochre);label(g,s,w>>1,h-26,gold,'center',ww-12);
        }else{
            const ride=c.room?'':c.f.ch2_engine?'P  Call Joe     ':'C  Taxi     ';
            const s=ride+'M  Map     J  Casebook     '+(w>=410?'B  Desk     ':'')+'ESC  Menu';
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
        if(c.show==='journal'&&c.pressFile)return CairoPress.pages(c);
        const h=c.old,q=c.goal();
        return [{title:q.title,body:q.text+'\n\n'+c.dist(c.place(q.id).district).name+'   /   '+c.place(q.id).name},
            ...CairoCorners.pages(c),{title:'The road in',body:C1A_LAST[h.c1_last]&&c.bg==='archaeologist'?C1A_LAST[h.c1_last]:'The journey from '+(c.bg==='inspector'?'Saqqara':c.bg==='fixer'?'Marsa Tarfa':'Port Said')+' brought you to Cairo with the Codex.'},
            {title:'Getting around',body:'Move with WASD or the arrows. Shift to run. Hold V to move quietly. Press E at a door, person or glint. M opens the map. Q switches between landmarks and local places. Look for mint lanterns on shop doors. Press Enter to pin a place. The arrow shows the next turn. Press T to return to your main lead.\n\nA green speech bubble means someone outside has a story. In the casebook, press T on a lead to follow it.\n\nPress C outside to find a white taxi. Joe can take you to any marked door, even in your district. Choose with the arrows and Enter. The two bridges cross the Nile. If someone follows you, put a corner between you or slip into a taxi.'}];
    }
    function overlays(g,c){
        const w=Game.VW,h=Game.VH,a=pa(g),bw=min(470,w-12),bh=min(326,h-10),x=(w-bw)>>1,y=(h-bh)>>1;
        const key=c.show;
        if(key==='map'||key==='taxi')return CairoGuide.draw(g,c);
        const pause=key==='pause',settings=key==='settings';
        a.r(0,0,w,h,'#070e21a6');tile(a,x,y,bw,bh,ochre);
        const title={pause:'Chapter II    /    The Third Chair',settings:'Settings',journal:c.pressFile?'Story file   /   Private':'Casebook',bag:'Field bag'}[key];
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
        const report=key==='journal'&&c.bg==='journalist';
        const help=report?'↑ ↓  Browse    ← →  Read    Q  '+(c.pressFile?'Casebook':'Story file')+(pages(c)[c.sel]?.track?'    T  Follow':'')+'    ESC  Close':pause?'↑ ↓   Choose     ENTER   Select     ESC   Resume':settings?'↑ ↓  Choose     ← →  Change     ESC  Close':pages(c)[c.sel]?.track?'↑ ↓  Browse    ← →  Read    T  Follow    ESC  Close':'↑ ↓   Browse     ← →   Read     ESC  Close';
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
    return {draw,dialogue,pages,cast};
})();

// Lighting for Cairo is built from the original cutouts. Project the same
// frame that will be drawn. No world or dialogue state is written here.
const CairoDepth=(()=>{
    const {round,floor,min,max,abs,sin,hypot}=Math;
    const clamp=x=>max(0,min(1,x));
    let scene;
    function begin(g,c,hour,room=false){
        const level=typeof DepthFX==='undefined'?0:DepthFX.level();
        if(!level){scene=null;return;}
        const sky=CairoAir.sample(c),sun=max(-1,min(1,(hour-12.25)/5.7));
        const day=sky.daylight,night=1-day;
        scene={g,c,hour,room,level,q:level===2?1:.47,night,day,
            t:Game.set.motion?0:c.t,lamps:[],sun,dx:sun*.54*day,dy:.14+day*(.07+.21*abs(sun)),
            direct:day*(1-.84*sky.storm)};
        if(typeof Sunlight!=='undefined'){
            const b=Sunlight.sky(hour);
            scene.dx=b.dx*.61;
            scene.dy=b.dy*.7;
            scene.sun=b.x;
            scene.direct=min(scene.direct,b.direct);
            if(room)Sunlight.begin('cairo',c);
        }
    }
    function end(){scene=null;}
    const active=g=>scene&&scene.g===g;
    // A weak key keeps the masks on the same lifetime as the source art.
    // Filter once per frame of character animation, never per screen pixel.
    const silhouettes=new WeakMap();
    function mask(sprite,lit=false){
        let shape=silhouettes.get(sprite);
        if(!shape){shape={};silhouettes.set(sprite,shape);}
        const key=lit?'sun':'shade';
        if(!shape[key]){
            const [surface,p]=mk(sprite.width,sprite.height);
            p.drawImage(sprite,0,0);p.globalCompositeOperation='source-in';
            p.fillStyle=lit?'#fff0b3':'#151538';p.fillRect(0,0,sprite.width,sprite.height);
            shape[key]=surface;
        }
        return shape[key];
    }
    function cast(g,sprite,x,y,pivot,dx,dy,alpha){
        if(alpha<.01)return;
        g.save();g.globalAlpha*=alpha;g.imageSmoothingEnabled=false;
        g.translate(round(x),round(y+pivot));g.transform(1,0,-dx,-dy,0,0);
        const stamp=mask(sprite);
        // Overlap two lighter projections to soften the far edge, keeping
        // the foot of the wall tight against the pavement.
        if(pivot>70&&scene.level===2){
            g.globalAlpha*=.56;g.drawImage(stamp,0,-pivot);
            g.scale(1,.945);
        }
        g.drawImage(stamp,0,-pivot);g.restore();
    }
    // A lamp throws a shadow away from its foot. Near midday a compact
    // blue shadow sits directly under the character's shoes.
    function figure(g,sprite,x,y){
        if(!active(g))return;
        const s=scene;
        if(typeof Sunlight!=='undefined'){
            Sunlight.cast(g,sprite,x,y,22,36,s.hour,s.room);
            return;
        }
        let dx=s.dx*1.32,dy=s.dy*1.28,weight=s.direct*.49,lum=s.direct*.68;
        if(s.night>.02||s.room){
            let nearest=142,offset=0;
            for(const [u,v] of s.lamps){
                const d=hypot(x-u,y-v);
                if(d<nearest){nearest=d;offset=x-u;}
            }
            const falloff=clamp(1-nearest/142);
            const warm=s.room ? .39+.61*s.night : s.night;
            dx+=(offset/115)*warm;dy+=.14*warm;
            weight=weight*(1-warm)+(.26+.29*falloff)*warm;
            lum=lum*(1-warm)+warm*(.26+.71*falloff);
        }
        cast(g,sprite,x-22,y-36,36,dx,dy,s.q*weight);
        g.save();g.globalAlpha*=s.q*lum;
        g.drawImage(mask(sprite,true),x-22+(dx>0?-1:1),y-37);
        g.restore();
    }
    function wall(g,sprite,x,y,pivot,kind){
        if(!active(g)){g.drawImage(sprite,x,y);return;}
        const s=scene,q=s.q;
        // The side receiving light swaps as the sun crosses Cairo.
        cast(g,sprite,x,y,pivot,s.dx,s.dy,q*(.37*s.direct+.15*s.night));
        g.drawImage(sprite,x,y);
        if(kind==='prop'||kind==='leaf')return;
        const w=sprite.width,h=sprite.height;
        let layers=silhouettes.get(sprite);
        if(!layers){layers={};silhouettes.set(sprite,layers);}
        const right=s.sun<0,key=right?'east':'west';
        if(!layers[key]){
            const [tile,p]=mk(w,h);
            if(right){p.translate(w,0);p.scale(-1,1);}
            const side=p.createLinearGradient(w*.13,0,w*.88,0);
            side.addColorStop(0,'#fff3a963');side.addColorStop(.33,'#ffcf7620');
            side.addColorStop(.53,'#512b4400');side.addColorStop(.87,'#25255458');side.addColorStop(1,'#29184188');
            p.fillStyle=side;p.fillRect(0,0,w,h);
            const a=pa(p);
            // A stepped shadow at the eaves, interrupted by the balcony.
            a.poly([[w*.53,pivot],[w*.73,pivot-38],[w*.68,pivot-38],[w,pivot-h*.54],[w,pivot]],'#24224933');
            a.poly([[0,0],[w,0],[w,pivot*.17],[0,pivot*.69]],'#ffecb22a');
            if(right){p.scale(-1,1);p.translate(-w,0);}
            p.globalCompositeOperation='destination-in';p.drawImage(sprite,0,0);
            layers[key]=tile;
        }
        g.save();g.globalAlpha*=q*(.22*s.direct+.69*abs(s.sun)*s.direct+.18*s.night);
        g.drawImage(layers[key],x,y);g.restore();
    }
    // Paint before passing traffic, characters and street signs. Little
    // broken reflections follow each lit door and its coordinates in town.
    function pavement(g,cx,cy,places,eachLight){
        if(!active(g))return;
        const s=scene,{night,q,direct}=s,a=pa(g);
        if(typeof Sunlight!=='undefined')Sunlight.begin('cairo',s.c,cx,cy);
        g.save();
        const distant=g.createLinearGradient(0,cy,0,cy+Game.VH);
        distant.addColorStop(0,night>.5?'#68508849':'#fad9a959');
        distant.addColorStop(.48,'#80507e00');distant.addColorStop(.83,'#21244c24');
        distant.addColorStop(1,'#12183f53');
        g.globalAlpha=q;g.fillStyle=distant;g.fillRect(cx,cy,Game.VW,Game.VH);
        eachLight(cx,cy,(x,y)=>{
            s.lamps.push([x-cx,y-cy]);
            if(typeof Sunlight!=='undefined')Sunlight.lamp(x,y);
            if(direct>.03){
                const dx=round(45*s.dx),dy=round(45*s.dy);
                g.globalAlpha=q*direct*.49;
                for(let k=-1;k<=1;k++)a.line(x+k,y,x+k+dx,y+dy,'#20193c');
                a.ell(x+dx,y+dy,6,3,'#20193c');
            }
        });
        for(const p of places){
            if(p.x<cx-152||p.x>cx+Game.VW+152||p.y<cy-147||p.y>cy+Game.VH+100)continue;
            s.lamps.push([p.x-cx,p.y-cy]);
        }
        g.restore();
    }
    const lamps=new Map();
    function lampTile(door){
        if(lamps.has(door))return lamps.get(door);
        const [lamp,g]=mk(168,154),a=pa(g),R=rng(door?'lit glass':'lit curb');
        g.translate(84,60);
        const top=door?-22:-45;
        const cone=g.createLinearGradient(0,top,0,20);
        cone.addColorStop(0,'#ffe39b72');cone.addColorStop(.59,'#fca95e38');cone.addColorStop(1,'#ffbd6d00');
        const width=door?39:27;
        g.beginPath();g.moveTo(-5,top);g.lineTo(5,top);g.lineTo(width,15);g.lineTo(-width,15);
        g.closePath();g.fillStyle=cone;g.fill();
        for(let i=0;i<65;i++){
            const y=floor(R()*78),x=floor((R()-.5)*(i%3?26:75));
            g.globalAlpha=(1-y/78)*(i%4?.23:.49);
            a.hl(x-5,y,1+floor(R()*17),i%3?'#e47444':'#ffdca5');
        }
        g.globalAlpha=1;
        for(let i=0;i<5;i++)a.hl(-4+i,i*4,9-i,'#ffbe6766');
        if(!door)a.hl(-12,top,25,'#ffdda076').hl(-7,top+1,15,'#fff4ce');
        lamps.set(door,lamp);return lamp;
    }
    function light(g,x,y,door=false){
        if(!active(g)||scene.night<.03)return;
        g.save();g.globalAlpha*=scene.q*.83;
        g.drawImage(lampTile(door),x-84,y-60);
        if(scene.level===2){
            const a=pa(g),t=scene.t;
            for(let i=0;i<9;i++){
                const k=(i*11+t*4)%39;
                a.px(x+sin(x+i*13+t*.6)*(3+k*.31),y-(door?19:40)+k,'#fff6c572');
            }
        }
        g.restore();
    }
    function motor(g,x,y,dir,vertical=false){
        if(!active(g))return;
        const s=scene,a=pa(g);
        x=round(x);y=round(y);
        if(typeof Sunlight!=='undefined')Sunlight.motor(g,x,y,vertical?39:74,vertical?26:32,s.c,vertical);
        g.save();
        g.globalAlpha*=s.q;
        const alpha=g.globalAlpha;
        g.globalAlpha=alpha*(s.direct*.39+s.night*.32);
        a.ell(x+round(s.dx*19),y+round(s.dy*18),vertical?20:39,vertical?24:8,'#161734');
        if(s.night>.03){
            const clipped=typeof Sunlight!=='undefined'&&Sunlight.clipWorld(g,x,y,112);
            g.translate(x,y);
            if(vertical)g.rotate(dir*Math.PI/2);else g.scale(dir,1);
            const h=vertical?0:-7;
            const beam=g.createLinearGradient(30,0,102,0);
            beam.addColorStop(0,'#ffe5a7b3');beam.addColorStop(1,'#ffcc6c00');
            g.globalAlpha=alpha*s.night*.69;g.globalCompositeOperation='lighter';
            g.beginPath();g.moveTo(30,h-3);g.lineTo(102,h-18);g.lineTo(102,h+17);g.lineTo(30,h+3);
            g.fillStyle=beam;g.fill();
            for(let i=0;i<4;i++)a.hl(39+i*6,h+4+i*2,5+i*2,'#ffd48a3d').hl(-38-i*5,h+6+i*2,7,'#ff4e393d');
            if(clipped)g.restore();
        }
        g.restore();
    }
    function pool(g,x,y,w,h,color,alpha){
        g.save();g.translate(x,y);g.scale(w,h);g.globalAlpha*=alpha;
        const fill=g.createRadialGradient(0,0,0,0,0,1);
        fill.addColorStop(0,color);fill.addColorStop(1,color+'00');
        g.fillStyle=fill;g.fillRect(-1,-1,2,2);g.restore();
    }
    function beam(g,x,y,width,slant,length,color,opacity,scale){
        g.save();g.translate(x,y);
        const grad=g.createLinearGradient(0,0,0,length);
        grad.addColorStop(0,color+'6d');grad.addColorStop(.53,color+'39');grad.addColorStop(1,color+'00');
        g.globalAlpha*=opacity;
        pa(g).poly([[-width,0],[width,0],[slant+width*scale,length],[slant-width*scale,length]],grad);
        g.restore();
    }
    // Rooms share the same footprint, but have different glazed bays,
    // practical lamps, floors and roof openings. Bake at most one of each
    // sheet, then crossfade them with the chapter clock and the sand fronts.
    let cutaway;
    const openAir=new Set(['roof','wedding','gardens','garden','museum','dock','club','gate','books','garage','workshop','masons','stalls','train']);
    function bakeRoom(id,source,side){
        const [ambient,g]=mk(480,300),a=pa(g),[day,s]=mk(480,300),[night,n]=mk(480,300);
        const local=id.startsWith('local_'),kind=local?id.slice(6):id;
        const outside=openAir.has(kind),glass=kind==='glass',film=kind==='film'||kind==='reels';
        const library=kind==='library'||kind==='church';
        const warm='#ffe198',sky='#a8dbff';
        // A cool contact band under the back wall, the desks and the sill.
        const floorShade=g.createLinearGradient(0,99,0,126);
        floorShade.addColorStop(0,'#0b102977');floorShade.addColorStop(1,'#14203a00');
        a.r(20,99,440,27,floorShade);
        for(const x of [92,388]){
            pool(g,x+side*5,186,68,17,'#100923',.76);
            a.poly([[x-40,184],[x+40,184],[x+40+side*19,198],[x-40+side*19,198]],'#15153749');
            for(const u of [x-35,x+35])a.hl(u-4,186,10,'#2d1d39aa');
        }
        for(const x of [14,466])pool(g,x,181,51,232,'#131133',.44);
        pool(g,240,272,336,39,'#160f2d',.47);
        // Reflected objects come from the cutaway itself. Keep to the
        // polished tile either side of the rug, breaking at grout lines.
        if(!outside){
            g.save();g.globalAlpha=local ? .18 : .11;g.translate(0,190);g.scale(1,-.69);
            for(const x of [52,348])for(let j=0;j<8;j++)
                g.drawImage(source,x,185-j*8,80,7,x+(j%3)-1,-j*8-7,80,7);
            g.restore();
        }
        const lanterns=local?(CairoLocal.byId.get(id)?.index<24?[[37,121],[443,121]]:[[40,66],[440,66]]):
            outside?[[50,84],[429,84]]:[[141,48],[339,48]];
        if(['villa','cafe','gebali'].includes(kind))lanterns.push([240,29]);
        if(kind==='brass')lanterns.splice(0,2,[66,62],[206,62],[346,62],[416,62]);
        if(kind==='oven'||kind==='clay')lanterns.push([240,81]);
        if(kind==='reels')lanterns.push([112,70]);
        const lamps=[];
        pa(n).r(12,0,456,262,film?'#260f273e':'#131b4757');
        for(const [x,y] of lanterns){
            const dx=(240-x)*.21,color=film?'#ff6956':'#ff973c';
            lamps.push([x+dx,152]);
            const target=y>85?186:163;
            beam(n,x,y,5,dx,target+26-y,warm,.67,10);
            pool(n,x+dx,target,84,41,color,.34);
            pool(n,x,y,79,77,color,.34);
            pool(n,x,y,33,33,warm,.5);
            pa(n).hl(x-12,y,25,'#ffbd5e9a').hl(x-8,y,17,'#ffef9d92');
            pool(g,x,y,27,32,color,.25);
        }
        if(!outside){
            for(const x of [92,388])pool(n,x,156,62,47,'#ffad54',.28);
            pool(n,240,171,123,73,sky,.12);
        }
        const rays=glass?[81,161,240,319,399]:library?[183,240,297]:local?[84,396]:[183,297];
        const colors=['#ff978c','#ffda65','#a3edfa','#9cebb6','#cfa7ff'];
        if(!film&&!outside){
            const b=pa(s);
            for(const x of rays){
                const dx=(glass?-.33:side*.47),wide=glass?29:19;
                const tint=glass?sky:warm;
                pool(s,x,65,wide*2.6,69,tint,.35);
                beam(s,x,48,wide,dx*161,161,tint,.57,1.65);
                // Break the projected light where a sash crosses the glass.
                for(let j=-2;j<=2;j++){
                    const color=glass?colors[j+2]:tint;
                    beam(s,x+j*7,60,2,dx*159,159,color,.69,2.8);
                }
                const Y=glass?123:112;
                for(let j=0;j<5;j++){
                    for(let k=-2;k<=2;k++){
                        const y=Y+j*13,u=round(x+dx*(y-52)+k*8);
                        if((u<138||u>342)&&y>130)continue;
                        const color=glass?colors[(j+2*k+5)%5]:warm;
                        if(glass||library){
                            const m=round(dx*6);
                            b.poly([[u,y],[u+m+4,y+6],[u+2*m,y+12],[u+m-4,y+6]],color+(glass?'76':'4b'));
                        }else if(k!==0&&j!==2){
                            b.poly([[u,y],[u+7,y],[u+7+round(dx*12),y+12],[u+round(dx*12),y+12]],color+'36');
                        }
                    }
                }
            }
        }else if(outside){
            pool(s,240-side*182,53,210,116,warm,.54);
            const b=pa(s);
            for(const x of [33,113,357,437]){
                const shade=side*49;
                b.poly([[x-8,103],[x+9,103],[x+9+shade,147],[x-8+shade,147]],'#1e234537');
                beam(s,x,18,13,side*98,214,warm,.53,3.35);
            }
        }
        return {source,side,ambient,day,night,lamps,rays:film||outside?[]:rays,dx:glass?-.33:side*.47};
    }
    function interior(g,src){
        if(!active(g)||!scene.room)return;
        const s=scene,side=s.sun<0?-1:1;
        if(!cutaway||cutaway.source!==src||cutaway.side!==side)
            cutaway=bakeRoom(s.c.room,src,side);
        const k=cutaway;
        s.lamps=k.lamps;
        g.save();g.globalAlpha=s.q;g.drawImage(k.ambient,0,0);
        if(s.direct>.01){g.globalAlpha=s.q*s.direct;g.drawImage(k.day,0,0);}
        if(s.night>.01){g.globalAlpha=s.q*s.night;g.drawImage(k.night,0,0);}
        if(s.level===2&&s.direct>.03){
            const a=pa(g);
            for(const x of k.rays)for(let i=0;i<14;i++){
                const t=s.t,seed=i*29+x,u=(seed+t*4)%120;
                g.globalAlpha=.84*s.direct*sin(u*.026);
                a.px(x+u*k.dx+sin(t*.6+seed)*12,56+u,'#fffad2');
            }
        }
        g.restore();
    }
    const reach=g=>active(g)?round(28+abs(scene.dx)*153):0;
    const hasShutters=id=>!openAir.has(id.replace(/^local_/,''))&&!['local_film','local_reels'].includes(id);
    return {begin,end,figure,wall,pavement,light,motor,interior,reach,hasShutters};
})();
