// Chapter II • A pocket street map, shared by walkers and Joe's passengers.
// Use one projection for both layers so the route crosses the actual bridges.
const CairoGuide=(()=>{
    const {round,floor,min,max,abs,hypot}=Math;
    const ink='#0c1729', navy='#14253a', gold='#ffd384', amber='#cb8d4c',
        mint='#6af9ce', ivory='#fff3d5', cream='#f8dfa9', blue='#b3cbe0', teal='#28646a';
    const text=(...args)=>GizaArrival.label(...args);
    function diamond(a,x,y,r,c){
        for(let i=-r;i<=r;i++)a.hl(x-r+abs(i),y+i,2*(r-abs(i))+1,c);
    }
    function corners(a,x,y,w,h,n,c){
        for(const dx of [0,1])for(const dy of [0,1]){
            a.hl(x+(w-n)*dx,y+(h-1)*dy,n,c).vl(x+(w-1)*dx,y+(h-n)*dy,n,c);
        }
    }
    function marker(a,type,x,y,small=false){
        if(type==='chat'){
            a.r(x-5,y-4,11,9,ink).r(x-3,y+4,4,2,ink).r(x-4,y-3,9,7,mint).hl(x-2,y+4,2,mint);
            for(const i of [-2,0,2])a.px(x+i,y,ink);
        }else if(type==='you'){
            a.ell(x,y,5,5,ink).ell(x,y,4,4,mint).ell(x,y,2,2,ink).px(x,y,ivory);
        }else if(type==='taxi'){
            // Chequered roof light.
            a.r(x-6,y-4,13,9,ink).r(x-3,y-5,7,1,ink).r(x-5,y-3,11,7,gold).hl(x-3,y-4,7,gold);
            for(let i=-4;i<=4;i+=2)a.r(x+i-1,y-2+((i+4)%4),2,2,ink);
        }else if(type==='story'){
            diamond(a,x,y,5,ink);diamond(a,x,y,4,gold);diamond(a,x,y,1,'#af522e');
        }else{
            const r=small?1:2;
            a.r(x-r-1,y-r-1,2*r+3,2*r+3,ink).r(x-r,y-r,2*r+1,2*r+1,blue);
            if(type!=='visited')a.r(x-r+1,y-r+1,2*r-1,2*r-1,ink);
        }
    }
    function projection(w,h){
        const atlas=CairoAtlas;
        return {u:x=>round(x*(w-1)/atlas.width),v:y=>round(y*(h-1)/atlas.height)};
    }
    // Cache only the current size. The markers and itinerary are overlays.
    let paper;
    function chart(w,h){
        if(paper&&paper.width===w&&paper.height===h)return paper;
        const [cv,g]=mk(w,h),a=pa(g),atlas=CairoAtlas,{u,v}=projection(w,h);
        const R=rng('cairo street plan'),l=u(atlas.left),r=u(atlas.right);
        const pavement=['#254455','#263a57','#293c55','#433950','#214455','#2c3d51','#40394a','#38364e'];
        a.r(0,0,w,h,'#202f46');
        for(const b of atlas.blocks){
            const d=atlas.districts.findIndex(o=>o.id===b.district);
            const x=u(b.x)+2,y=v(b.y)+2,ww=u(b.x+b.w)-x-1,hh=v(b.y+b.h)-y-1;
            const park=(d===0||d===4||d===5)&&R()<.34;
            a.r(x,y,ww,hh,park?'#25544f':pavement[d]);
            if(ww<5||hh<4)continue;
            // Small gardens, roofs and courtyards sit between the street grid.
            if(park){
                const n=floor(ww*.3);
                for(let j=0;j<n;j++)a.ell(x+2+floor(R()*(ww-4)),y+1+floor(R()*(hh-2)),1,1,j%2?'#33715f':'#30645f');
            }else{
                const split=round((.3+R()*.32)*ww);
                a.r(x+1,y+1,max(1,split-2),hh-2,'#0b142a4d');
                a.r(x+split,y+1,ww-split-1,floor(hh*.48),'#1018285d');
                if(hh>7)a.hl(x+split,y+hh-3,ww-split-1,'#cfaa801f');
            }
        }
        for(const X of atlas.xs){
            const x=u(X);
            a.vl(x,0,h,X%atlas.dw===atlas.dw/2?'#9ba19e':'#526075');
        }
        for(const Y of atlas.ys){
            const y=v(Y),main=atlas.bridges.includes(Y);
            if(main)a.r(0,y-1,w,3,'#715753');
            a.hl(0,y,w,main?'#d5a970':'#5d6b7d');
        }
        // The pale quay walls end at the two bridge decks.
        a.r(l,0,r-l+1,h,'#167b9b').r(l+2,0,r-l-3,h,'#146886')
          .vl(l,0,h,'#71c4bc').vl(r,0,h,'#71c4bc');
        for(let i=0;i<h*.68;i++){
            const x=l+3+floor(R()*max(1,r-l-8)),y=floor(R()*h);
            a.hl(x,y,1+floor(R()*3),i%2?'#4b9daa':'#105875');
        }
        for(const Y of atlas.bridges){
            const y=v(Y);
            a.r(l-2,y-3,r-l+5,7,ink).r(l-2,y-2,r-l+5,5,'#b98457')
              .hl(l-2,y-2,r-l+5,cream).hl(l-2,y+2,r-l+5,cream).hl(l-2,y,r-l+5,'#ffcd88');
            for(const x of [l,r])a.vl(x,y-4,9,ink).px(x,y-4,ivory).px(x,y+4,ivory);
        }
        if(r-l>10){
            const x=(l+r)>>1,y=(h>>1)-(h>=145?5:0);
            a.poly([[x-4,y+1],[x,y-6],[x,y+1]],ivory).poly([[x+1,y-4],[x+4,y+1],[x+1,y+1]],gold)
             .hl(x-4,y+2,9,ink).hl(x-3,y+3,7,cream);
            if(h>=145)text(g,'NILE',x,y+5,'#a0e4e8','center',r-l-4);
        }
        paper=cv;return cv;
    }
    let itinerary;
    function plan(c,here,p,taxi){
        if(itinerary&&itinerary.x===here.x&&itinerary.y===here.y&&itinerary.p===p&&itinerary.taxi===taxi)return itinerary;
        const line=CairoRoute.line(here,p),length=CairoRoute.length(line);
        const seconds=max(1,round(length/101)),near=hypot(here.x-p.x,here.y-p.y)<86;
        const walk=seconds>=60?floor(seconds/60)+'m '+seconds%60+'s':seconds+'s';
        const pts=taxi&&!near?CairoTravel.path(here,p):line;
        const ride=taxi&&!near?round(CairoTravel.duration(pts))+'s':'';
        itinerary={x:here.x,y:here.y,p,taxi,pts,walk,ride,near};return itinerary;
    }
    function map(g,c,w,h,here,route,ids,sel){
        const a=pa(g),atlas=CairoAtlas,{u,v}=projection(w,h);
        g.drawImage(chart(w,h),0,0);
        const d=atlas.districts[c.col],x=u(d.x),y=v(d.y),bw=u(d.x+atlas.dw)-x,bh=v(d.y+atlas.dh)-y;
        a.r(x+1,y+1,bw-1,bh-1,'#70bfae28').hl(x,y,bw,amber).hl(x,y+bh,bw,amber).vl(x,y,bh,amber).vl(x+bw,y,bh,amber);
        corners(a,x,y,bw+1,bh+1,7,gold);
        if(c.show==='taxi'||Game.showQuestLines(true)){
            // A dark casing keeps the route legible over a road or river.
            const points=route.pts.map(([x,y])=>[u(x),v(y)]);
            for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[0,0]]){
                for(let i=1;i<points.length;i++){
                    const [x,y]=points[i-1],[X,Y]=points[i];
                    a.line(x+dx,y+dy,X+dx,Y+dy,dx||dy?ink:mint);
                }
            }
        }
        // At a rank the two markers coincide. Lift its sign above the player.
        for(const s of atlas.stops){
            const x=u(s.x),y=v(s.y),overlap=abs(x-u(here.x))<11&&abs(y-v(here.y))<9;
            if(overlap)a.vl(x,y-7,8,gold);
            marker(a,'taxi',x,overlap?min(y,v(here.y))-10:y);
        }
        for(const p of c.local?CairoLocal.all:c.places){
            const x=u(p.x),y=v(p.y);
            marker(a,ids.includes(p.id)?'story':c.visited[p.id]?'visited':'place',x,y,w<410);
            if(CairoCorners.visible(c,p.id))marker(a,'chat',x+(x+18<w?13:-13),y);
            if(p===sel){
                const rad=h<108?6:7;
                corners(a,x-rad,y-rad,rad*2+1,rad*2+1,4,gold);
                corners(a,x-rad+1,y-rad+1,rad*2-1,rad*2-1,2,ink);
            }
        }
        marker(a,'you',u(here.x),v(here.y));
    }
    function draw(g,c){
        const a=pa(g),W=Game.VW,H=Game.VH,taxi=c.show==='taxi',compact=W<418||H<260;
        const p=CairoLocal.selected(c),where=c.room?c.place(c.room):c;
        const here=c.room?{x:where.x,y:where.y+36}:where;
        const goal=c.goal(),ids=c.f.stage==='done'?[]:goal.options||[goal.id];
        const route=plan(c,here,p,taxi);
        const rows=c.local?3:2;
        const w=min(878,W-(compact?12:24),floor(H*1.84)),x=(W-w)>>1;
        const top=compact?20:28,tail=compact?18:24,caption=compact?15:19,rh=compact?18:min(32,floor(H*.08));
        const h=max(48,min(round(w*.352),H-top-tail-caption*2-rh*rows-(compact?21:27)));
        const free=H-h-top-tail-caption*2-rh*rows-5;
        const gap=min(34,free),pad=max(0,(free-gap)>>1),y=top+caption+pad;
        g.save();
        a.r(0,0,W,H,ink);
        const head=pad+floor((top-14)/2);
        const heading=c.local?(taxi?'TAXI  /  LOCAL':'CAIRO  /  LOCAL'):taxi?'JOE’S TAXI':compact?'CAIRO   /   MAP':'CAIRO   /   CITY MAP';
        text(g,heading,x+1,head,gold,'left',w*.29);
        const legend=[['you','You'],['taxi','Taxi'],['story','Story'],['visited','Visited']];
        const step=min(76,floor((w*.7)/4));
        const edge=x+w-4*step,left=x+Txt.width(heading)+10;
        if(edge-left>28){
            const j=(edge+left-6)>>1,k=head+7;
            a.hl(left,k,edge-left-6,'#83684d').vl(j,k-7,15,amber);
            diamond(a,j,k,5,ink);diamond(a,j,k,3,gold);diamond(a,j,k,1,ink);
            a.vl(j,k-6,5,ivory).px(j-5,k,gold).px(j+5,k,gold);
        }
        for(let i=0;i<legend.length;i++){
            const [type,name]=legend[i],u=x+w-step*(4-i);
            marker(a,type,u+6,head+7);text(g,name,u+15,head,blue,'left',step-18);
        }
        a.r(x-2,y-1-caption,w+4,h+caption*2+2,'#344e62');
        g.save();g.translate(x,y);map(g,c,w,h,here,route,ids,p);g.restore();
        c.districts.forEach((d,i)=>{
            const chosen=c.col===i,u=x+round(w*(i%4)/4),v=i<4?y-caption:y+h;
            const span=x+round(w*(i%4+1)/4)-u;
            a.r(u,v,span-1,caption,chosen?gold:navy);
            text(g,d.name,u+(span>>1),v+((caption-14)>>1),chosen?ink:ivory,'center',span-6);
        });
        const rowY=y+h+caption+gap+3,v=y+h+caption+((gap-12)>>1);
        const time=route.near?'You are here':(taxi?'Ride   '+route.ride+'      ':'')+'Walk   '+route.walk;
        text(g,(compact?'':'→   ')+p.name,x+1,v,gold,'left',w*.47);
        text(g,time,x+w-1,v,mint,'right',w*.5);
        for(let i=0;i<rows*2;i++){
            const q=CairoLocal.selected(c,i),active=c.sel===i,story=ids.includes(q.id);
            const xx=x+(i%2)*((w+3)>>1),yy=rowY+floor(i/2)*rh,bw=(w-3)>>1,mid=yy+((rh-2)>>1);
            a.r(xx,yy,bw,rh-2,active?teal:navy);
            if(active)a.r(xx,yy,3,rh-2,gold);
            marker(a,story?'story':c.visited[q.id]?'visited':'place',xx+12,mid);
            const chat=CairoCorners.visible(c,q.id);
            if(chat)marker(a,'chat',xx+bw-10,mid);
            const detail=chat?'':!compact&&story?'Story':!compact&&c.visited[q.id]?'Visited':'';
            const end=chat?14:detail?min(bw*.27,Txt.width(detail)+3):0;
            text(g,q.name,xx+22,mid-7,active?ivory:blue,'left',bw-29-end);
            if(detail)text(g,detail,xx+bw-5,mid-7,story?gold:mint,'right',end);
        }
        const help=!taxi&&c.f.street_map==='wall'?'←→ Area   ↑↓ Place   J Notes   ENTER Pin'+(!c.room?'   C Taxi':'')+'   ESC Exit':
            taxi&&c.f.street_map==='cab'?'↑ ↓  Place   ← →  Area   J  Ask Joe   ENTER  Ride   ESC  Close':compact?'←→ Area  ↑↓ Place  ENTER '+(taxi?'Ride':'Pin')+(!taxi&&!c.room?'  C Nearest taxi':'')+'  ESC Exit':
            '← →   District      ↑ ↓   Place      ENTER   '+(taxi?'Ride':'Pin')+(!taxi&&!c.room?'      C   Nearest taxi':'')+'      ESC   Close';
        const swap=c.local?'Q   Landmarks':'Q   Local places';
        const hints=swap+'     '+help;
        const footer=Txt.width(hints)<=w-4?hints:swap+'    ←→ District   ↑↓ Place   E '+(taxi?'Ride':'Pin')+
            ((taxi?c.f.street_map==='cab':c.f.street_map==='wall')?'   J Tips':'')+'   Esc Close';
        text(g,footer,W>>1,rowY+rows*rh+((tail-14)>>1),mint,'center',w-4);
        g.restore();
    }
    return {draw};
})();
