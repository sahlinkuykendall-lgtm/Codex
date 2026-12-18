// Giza’s field instruments and local shuttle overlay. The
// campaign owns navigation, contacts, task selection, messages and saves.
(() => {
    const {ceil,floor,max,min,abs,sin,cos,round,PI} = Math;
    const black='#090e20',navy='#141b37',deep='#0d152d',blue='#243454',line='#3a4c6a',
        jade='#13555e',mint='#70e0cd',cream='#fff8dd',paper='#faeac3',gold='#ecaf53',
        gleam='#ffe291',copper='#aa653d',muted='#aec4d8',red='#ff9670',pen='#45273a';
    const small='bold 9px Verdana, Tahoma, "DejaVu Sans", sans-serif';
    const slim='bold 9px Arial, "DejaVu Sans", sans-serif';
    const font=Txt.FONT;
    function print(a,s,x,y,col=paper,align='left',f=font) {
        Txt.draw(a.g,String(s),round(x),round(y),{col,align,font:f});
    }
    function fit(s,w,f=font) {
        if(Txt.width(s,f)<=w) return s;
        let n=s.length;
        while(n && Txt.width(s.slice(0,n)+'…',f)>w) n--;
        return n?s.slice(0,n).trimEnd()+'…':'';
    }
    function cut(a,x,y,w,h,edge,fill) {
        a.r(x+2,y,w-4,h,edge).r(x,y+2,w,h-4,edge).r(x+1,y+1,w-2,h-2,edge);
        a.r(x+2,y+1,w-4,h-2,fill).r(x+1,y+2,w-2,h-4,fill);
    }
    function border(a,x,y,w,h,col) {
        a.hl(x,y,w,col).hl(x,y+h-1,w,col).vl(x,y,h,col).vl(x+w-1,y,h,col);
    }
    function gem(a,x,y,r,c) {
        for(let j=-r;j<=r;j++) a.hl(x-r+abs(j),y+j,1+2*(r-abs(j)),c);
    }
    function compass(a,x,y,r) {
        a.ell(x,y,r+1,r+1,black).ell(x,y,r,r,gold).ell(x,y,r-1,r-1,navy);
        for(let k=0;k<16;k++){
            const u=k*PI/8,s=sin(u),c=cos(u);
            a.px(x+round((r-2)*s),y+round((r-2)*c),k%4?copper:gleam);
        }
        for(let k=0;k<4;k++){
            const u=k*PI/2,s=round(sin(u)),c=round(cos(u)),l=r-(k===0?1:k%2?4:3);
            const tip=[x+l*s,y-l*c];
            a.poly([tip,[x+2*c,y+2*s],[x-2*c,y-2*s]],k===0?red:mint)
             .poly([tip,[x+2*c,y+2*s],[x,y]],k===0?cream:jade);
        }
        a.px(x,y,gold);
    }
    function keys(a,right,y,items) {
        for(let i=items.length-1;i>=0;i--) {
            const [key,name]=items[i], w=Txt.width(key,small)+8;
            print(a,name,right,y,muted,'right',small);
            right-=Txt.width(name,small)+5;
            cut(a,right-w,y-1,w,14,line,blue);
            print(a,key,right-(w>>1),y,cream,'center',small);
            right-=w+10;
        }
    }
    function chartFrame(a,x,y,w,h) {
        border(a,x-2,y-2,w+4,h+4,copper);
        border(a,x-1,y-1,w+2,h+2,black);
        for(let i=0;i<4;i++){
            const u=i%2?x+w+1:x-2,v=i>1?y+h+1:y-2;
            a.hl(u-(i%2?9:0),v,10,gleam).vl(u,v-(i>1?9:0),10,gleam);
        }
    }
    function pin(a,x,y,task=false,t=0) {
        if(task) {
            gem(a,x,y,6,black); gem(a,x,y,5,gold); gem(a,x,y,3,'#ba4036'); gem(a,x,y,1,cream);
        } else {
            const r=Game.set.motion?5:5+round(.55*sin(t*4));
            a.ell(x,y,r,r,black).ell(x,y,r-1,r-1,cream).ell(x,y,r-2,r-2,jade)
                .ell(x,y,1,1,mint);
        }
    }
    // A little vignette of the horizon, picked to match the open spread.
    function horizon(a,x,y,w,h,water=false) {
        const g=a.g; g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip();
        const sky=['#222548','#40365c','#744362','#b86054','#e88e55','#f4c570'];
        for(let i=0;i<6;i++) a.r(x,y+floor(h*i/6),w,ceil(h/6)+1,sky[i]);
        const cx=x+floor(w*.62),cy=y+floor(h*.54),r=round(h*.25);
        a.ell(cx,cy,r,r,gleam).ell(cx,cy-1,max(1,r-2),max(1,r-2),cream);
        for(let i=0;i<18;i++) {
            const px=x+floor(hash2(i,w)*w),py=y+floor(hash2(i,h)*h*.48);
            if(abs(px-cx)>r) a.px(px,py,i%2?gleam:muted);
        }
        const b=y+floor(.79*h);
        for(let i=0;i<12;i++) {
            const px=x+round(i*w/11),py=b-round(hash2(i,32)*h*.25);
            a.poly([[px-16,b],[px,py],[px+20,b]],'#734057');
        }
        a.r(x,b,w,h,'#382741');
        if(water){
            a.r(x,b,w,h,'#236270');
            for(let i=0;i<14;i++)a.hl(x+floor(hash2(i,12)*w),b+1+floor(hash2(i,8)*(h*.19)),5+i%6,i%3?mint:gold);
            const m=cx-r;
            a.line(m,b,m-3,b-h*.58,black).poly([[m-3,b-h*.56],[m-1,b-4],[m-h*.36,b-5]],cream)
                .poly([[m-12,b-2],[m+10,b-2],[m+6,b+2],[m-7,b+2]],black);
        } else {
            for(const [f,rise] of [[.77,.35],[.46,.43],[.26,.57]]) {
                const px=x+round(f*w),py=b-round(h*rise),d=round(h*rise*1.2);
                a.poly([[px-d,b],[px,py],[px+d,b]],'#49283f').poly([[px-d,b],[px,py],[px-4,b]],'#b66a44')
                    .line(px-d,b,px,py,gold);
            }
        }
        g.restore();
    }

    // Survey plate, redrawn only on a layout or resolution change. Project
    // directly from the live camp, including expansions to the road network.
    let sheet, atlas;
    function campSheet(w,h) {
        const m=Game.maps.ch1,L=Game.camp;
        if(sheet && sheet.map===m && sheet.w===w && sheet.h===h) return sheet.c;
        const [c,g]=mk(w,h), a=pa(g);
        const X=u=>round(u*w/L.W),Y=v=>round(v*h/L.H);
        const sand=['#e9bf7b','#f2cd8d','#f4d397','#edc587'];
        for(let j=0;j<L.H;j++)for(let i=0;i<L.W;i++){
            const x=X(i),y=Y(j),dx=X(i+1)-x,dy=Y(j+1)-y,k=L.get(i,j),r=hash2(i,j);
            const near=(u,v)=>i+u>=0 && i+u<L.W && j+v>=0 && j+v<L.H && L.get(i+u,j+v)===k;
            if(k===T.ROCK) {
                a.r(x,y,dx,dy,['#975737','#a96240','#b96d43','#ca814e'][floor(r*4)]);
                if(!near(0,1))a.hl(x,y+dy-1,dx,'#6a3a34');
                if(!near(0,-1))a.hl(x,y,dx,'#eeac62');
                if(r>.55)a.hl(x,y+1,dx-1,'#dd9657');
            } else if(k===T.WATER){
                a.r(x,y,dx,dy,r>.5?'#419996':'#31828a');
                if(!near(0,1)||r>.63)a.hl(x,y+dy-1,dx,'#9fe0c1');
            } else if(k===T.PATH || k===T.ROAD || k===T.RAIL){
                a.r(x,y,dx,dy,'#bc8354');
                if(k===T.RAIL)a.hl(x,y+1,dx,pen).vl(x,y,dy,pen);
                else {
                    if(!near(0,-1))a.hl(x,y,dx,'#fff1b9');
                    if(!near(0,1))a.hl(x,y+dy-1,dx,'#9a603f');
                    if(!near(-1,0))a.vl(x,y,dy,'#fed088');
                    if(!near(1,0))a.vl(x+dx-1,y,dy,'#985735');
                }
            } else if(k===T.DIG){
                a.r(x,y,dx,dy,r>.5?'#a25d38':'#94543d');
                if(!near(0,-1))a.hl(x,y,dx,pen);
                if(!near(-1,0))a.vl(x,y,dy,pen);
                if(!near(0,1))a.hl(x,y+dy-1,dx,cream);
            } else {
                const fill=k===T.YARD?'#e4ae68':k===T.STONE?'#f5dda1':k===T.GRAVEL?'#db9d65':
                    sand[min(3,max(0,floor(1.7+.55*sin(i*.21+j*.32)+.8*cos(i*.14)+r)))];
                a.r(x,y,dx,dy,fill);
                if(r<.27) a.px(x,y+1,'#d6a565');
                if(r>.83) a.hl(x,y,dx-1,'#ffe1a0');
            }
        }
        for(let i=1;i<L.W;i+=10) a.vl(X(i),0,h,'rgba(97,51,30,.10)');
        for(let j=1;j<L.H;j+=10) a.hl(0,Y(j),w,'rgba(97,51,30,.10)');
        for(const [l,r,j] of L.fences) {
            a.hl(X(l),Y(j),X(r)-X(l),'#7d4030');
            for(let i=l;i<=r;i+=2) a.vl(X(i),Y(j)-1,3,pen);
        }
        for(const [i,j] of L.trees) {
            const x=X(i+.5),y=Y(j+.5);
            a.vl(x,y-2,4,'#874533').ell(x,y-2,2,1,'#36594a').vl(x,y-4,3,'#52714b').px(x-1,y-3,'#98a447');
        }
        for(const e of m.ents) {
            if(!e.id||!e.spr||e.gone||e.w<2*TILE||e.spr.flat||e.id.startsWith('night_'))continue;
            const x=X(e.x/TILE),y=Y(e.y/TILE),dx=max(3,X((e.x+e.w)/TILE)-x),dy=max(3,Y((e.y+e.d)/TILE)-y);
            const cx=x+(dx>>1);
            if(/spoil|bould|rockpile|ruin/.test(e.id)){
                a.ell(cx,y+(dy>>1),dx>>1,dy>>1,'#aa6743').hl(x+1,y,dx-2,'#fff0bb'); continue;
            }
            a.r(x+1,y+1,dx,dy,'#ad7043').r(x,y,dx,dy,'#633935').r(x+1,y+1,dx-2,dy-2,'#be6942');
            if(/tent|mess|shelter|tarp|dorm/.test(e.id)) {
                a.poly([[x,y+1],[cx,y-3],[x+dx-1,y+1]],pen)
                    .poly([[x+1,y+1],[cx,y-2],[x+dx-2,y+1]],cream)
                    .r(x+1,y+1,dx-2,dy-2,'#faf0b6').r(cx,y+1,max(1,dx>>2),dy-1,'#58343b');
            } else if(/maqam|tower/.test(e.id)) {
                a.ell(cx,y,dx>>1,dx>>1,pen).ell(cx,y,(dx>>1)-1,(dx>>1)-1,cream).vl(cx,y,dy,'#2b7170');
            } else {
                a.hl(x+1,y+1,dx-2,gleam);
                if(dx>6&&dy>3) a.r(cx,y+dy-3,2,3,pen);
            }
        }
        sheet={map:m,w,h,c};return c;
    }
    // Lettered pegs replace overlapping place labels. Pins sit in their
    // natural spots where possible. Short leader lines separate close sites.
    function shuttle(a,x,y,cart=false) {
        a.r(x-4,y-4,9,9,navy).r(x-3,y-3,7,7,cart?red:mint).r(x-2,y-2,5,5,cart?copper:jade).hl(x-1,y-1,3,cream);
    }
    function star(a,x,y) {
        for(const d of [1.3,1]) {
            const points=[];
            for(let i=0;i<10;i++){
                const r=(i%2?2.9:6)*d;
                points.push([x+round(sin(i*PI/5)*r),y-round(cos(i*PI/5)*r)]);
            }
            a.poly(points,d===1?gleam:black);
        }
        gem(a,x,y,1,copper);
    }
    function pins(a,x,y,w,h,seen,player,target,time,stops,goal,offset) {
        const occupied=[player];
        function place([u,v]){
            let q;
            for(let r=0;!q&&r<=40;r+=4) {
                for(let j=0;j<12;j++){
                    const sx=u+round(r*sin(j*PI/6)),sy=v-round(r*cos(j*PI/6));
                    if(sx<6||sx>w-7||sy<6||sy>h-7)continue;
                    if(occupied.every(([ox,oy])=>abs(ox-sx)>11||abs(oy-sy)>11)) { q=[sx,sy];break; }
                }
            }
            if(!q)q=[max(6,min(w-7,u)),max(6,min(h-7,v))];
            if(u!==q[0]||v!==q[1])a.line(x+u,y+v,x+q[0],y+q[1],pen).r(x+u-1,y+v-1,3,3,pen);
            occupied.push(q);return q;
        }
        if(goal)goal=place(goal);
        if(target)target=place(target);
        stops=stops.map(p=>[...place(p),p[2]]);
        const pegs=seen.map(p=>place([round((w-1)*p.x/Game.maps.ch1.pw),round((h-1)*p.y/Game.maps.ch1.ph)]));
        pegs.forEach(([px,py],i)=>{
            const u=x+px,v=y+py;
            cut(a,u-5,v-5,11,11,deep,jade);
            print(a,String.fromCharCode(65+offset+i),u,v-7,cream,'center',small);
        });
        for (const [u,v,cart] of stops) shuttle(a,x+u,y+v,cart);
        if(target) pin(a,x+target[0],y+target[1],true);
        pin(a,x+player[0],y+player[1],false,time);
        if(goal){a.ell(x+goal[0],y+goal[1],7,7,deep);star(a,x+goal[0],y+goal[1]);}
    }
    function places(a,map,x,y,w,h,seen,task) {
        // Put the index beneath the map so the long east road remains legible.
        // Page the index and its lettered pins together, keeping all stops visible.
        const cols=max(1,min(5,floor(w/120))),cw=floor(w/cols);
        if(!seen.length && w>=370 && h>=50) {
            const artW=min(150,floor(w*.32)),artH=min(h-3,62);
            horizon(a,x,y,artW,artH);
            x+=artW+10;w-=artW+10;
        }
        const lines=task?Txt.wrap(task.summary||task.text,w,small):[];
        const intro=lines.length*12+4;
        if(lines.length && h>=intro+(seen.length?36:0)) {
            lines.forEach((s,i)=>print(a,s,x,y+i*12,cream,'left',small));
            y+=intro; h-=intro;
        }
        if(!seen.length){
            if(h>=13)print(a,fit('Landmarks appear as you explore.',w,small),x,y,muted,'left',small);
            return {items:[],offset:0};
        }
        const rows=max(1,floor((h-16)/14)),size=cols*rows;
        map.localPages=ceil(seen.length/size);
        map.localPage=min(map.localPage||0,map.localPages-1);
        const offset=map.localPage*size,items=seen.slice(offset,offset+size);
        print(a,'LANDMARKS',x,y,mint,'left',small);
        const page=map.localPages>1?'◄   '+(map.localPage+1)+' / '+map.localPages+'   ►':'';
        if(page)print(a,page,x+w,y,gleam,'right',small);
        const last=x+w-(page?Txt.width(page,small)+8:0);
        a.hl(x+77,y+6,max(0,last-x-77),line);
        y+=16;
        const row=min(19,floor((h-16)/ceil(items.length/cols)));
        items.forEach((p,i)=>{
            const u=x+cw*(i%cols),v=y+floor(i/cols)*row+floor((row-13)/2);
            cut(a,u,v,13,13,jade,blue);
            print(a,String.fromCharCode(65+offset+i),u+6,v,mint,'center',small);
            const name=p.name.replace(/^THE /,'').toLowerCase().replace(/(^| )\w/g,ch=>ch.toUpperCase());
            const type=Txt.width(name,small)<=cw-20?small:slim;
            print(a,fit(name,cw-20,type),u+17,v,paper,'left',type);
        });
        return {items,offset};
    }

    // Water and land use the original coordinates. A stippled shore, a band
    // of cultivation and shaded scarps keep the river legible on small screens.
    function country(w,h) {
        if(atlas && atlas.w===w && atlas.h===h) return atlas;
        const [c,g]=mk(w,h),a=pa(g);
        const xy=(lon,lat)=>[round((lon-24.1)*w/13.7),round((32.8-lat)*h/11.35)];
        const sand='#eebf76', island='#ca8b52',coast='#fce0a0',sea='#276782',water='#398c9c';
        a.r(0,0,w,h,sea);
        for(let j=2;j<h;j+=4)for(let i=1;i<w;i+=10){
            const r=hash2(i,j);
            a.hl(i+round(r*4),j,2+round(4*r),r<.4?'#327a8d':'#215677');
        }
        const shape=EGYPT.map(p=>xy(...p));
        a.poly([[0,xy(25,31.6)[1]],xy(25,31.6),xy(25,22),xy(36.9,22),[w,h],[0,h]],island);
        a.poly([xy(34.9,29.49),xy(34.25,31.3),[w,xy(0,31.4)[1]],[w,xy(0,25.3)[1]],xy(36.8,25.8)],island);
        a.poly(shape,sand);
        for(let i=0;i<shape.length;i++)a.line(...shape[i],...shape[(i+1)%shape.length],i<shape.length-2?coast:'#995738');
        for(let j=0;j<110;j++){
            const [x,y]=xy(25.2+hash2(j,2)*5,22.3+hash2(j,3)*7.8);
            const d=1+floor(hash2(j,1)*5);
            a.line(x,y,x+d,y-1,'#d59053').hl(x+1,y+1,d,'#fdd790');
        }
        for(let i=0;i<36;i++){
            const lon=32.65+hash2(i,9)*1.1,lat=22.5+hash2(i,11)*4.5;
            const [x,y]=i<29?xy(lon+.37*(27-lat),lat):xy(33.4+hash2(i,17)*.8,28.9+hash2(i,16)*1.4);
            a.poly([[x-4,y+2],[x,y-3],[x+4,y+2]],'#ba713c').line(x,y-3,x-4,y+2,coast)
                .poly([[x,y-2],[x+4,y+2],[x+1,y+2]],'#844438');
        }
        const delta=xy(31.24,30.05);
        a.poly([delta,xy(30.1,31.41),xy(32.2,31.35)],'#87a653');
        for(const [lo,la] of [[30.4,31.45],[31.8,31.5],[31.1,31.48]])a.line(...delta,...xy(lo,la),sea);
        for(let i=0;i<NILE.length-1;i++){
            const [x,y]=xy(...NILE[i]),[u,v]=xy(...NILE[i+1]);
            for(let k=-3;k<=3;k++)a.line(x+k,y,u+k,v,abs(k)>1?'#85a45b':k===0?sea:water);
        }
        a.poly([[32.9,24.1],[33.1,23.1],[32.2,22],[31.4,22],[32.4,23]].map(p=>xy(...p)),sea);
        for(const [lo,la] of [...OASES,[30.65,29.4]]) {
            const [x,y]=xy(lo,la);
            a.ell(x,y,3,2,'#819549').hl(x-2,y-1,4,mint).hl(x-1,y,3,water);
        }
        const label=(s,lo,la,col,f=small)=>{const [x,y]=xy(lo,la);print(a,s,x,y-6,col,'center',f);};
        label(h>=175?'Mediterranean Sea':'Mediterranean',29.7,32.22,cream);
        label('Western',27.75,26,pen);label('Desert',27.75,25.20,pen);
        label('Red',36.05,27.6,cream);label('Sea',36.05,26.7,cream);
        compass(a,15,h-19,10);
        atlas={c,xy,w,h};return atlas;
    }
    function regions(a,map,x,y,w,h,z) {
        const base=country(w,h),list=map.list(), region=list[map.sel];
        const g=a.g, [gx,gy]=base.xy(list[0][2],list[0][3]);
        const scale=Game.set.motion?1:1+(1-z)*3;
        g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
        g.drawImage(base.c,x+gx*(1-scale),y+gy*(1-scale),w*scale,h*scale);
        if(scale<1.15){
            list.map((r,i)=>i).sort((i,j)=>+(i===map.sel)-+(j===map.sel)).forEach(i=>{
                const [, ,lo,la,,open]=list[i];
                const [sx,sy]=base.xy(lo,la);
                // Giza and Cairo are closer than one pixel at this scale.
                const px=x+sx+(i===1?10:0),py=y+sy-(i===1?5:0);
                const selected=i===map.sel;
                if(i===1)a.line(px,py,x+sx+3,y+sy-1,pen);
                if(selected) {
                    a.ell(px,py,7,7,deep).ell(px,py,6,6,gleam).ell(px,py,5,5,black);
                    if(!Game.set.motion)for(const d of [-1,1]) {
                        const r=9+round(sin(map.t*4));
                        a.hl(px+r*d-1,py,3,pen).vl(px,py+r*d-1,3,pen);
                    }
                }
                if(open) gem(a,px,py,4,pen), gem(a,px,py,3,'#c63738'),gem(a,px,py,1,cream);
                else a.r(px-2,py-4,5,4,black).r(px-1,py-3,3,2,cream).r(px-3,py-1,7,5,black)
                    .r(px-2,py,5,3,selected?gold:muted).px(px,py+1,pen);
            });
        }
        g.restore();
        return region;
    }
    function destination(a,r,x,y,w,h) {
        const [chapter,name,,,text,open]=r;
        let lines=Txt.wrap(text,w),f=font;
        if(lines.length*13+47>h){f=small;lines=Txt.wrap(text,w,small);}
        const gap=f===font?13:11, body=lines.length*gap;
        const art=min(59,h-body-56);
        if(art>26) {
            horizon(a,x,y,w,art,/ALEX|RIVER|ASWAN|LAKE|DELTA|CAIRO/.test(name));
            y+=art+5;
        }
        print(a,'CHAPTER '+chapter,x,y,gold,'left',small);
        print(a,name,x,y+14,cream,'left',Txt.width(name)<=w?font:small);
        gem(a,x+4,y+34,3,open?mint:red);
        print(a,open?'You are here':'Locked',x+13,y+28,open?mint:red,'left',small);
        a.hl(x,y+43,w,line);
        lines.forEach((ln,i)=>print(a,ln,x,y+47+i*gap,paper,'left',f));
    }

    function connections(a,map,x,y,w,h,ix,iy,iw,ih,headY){
        const {stations,nodes,links,cart}=GizaTransit.network;
        const [px,py]=Game.outdoorPos(),m=Game.maps.ch1;
        const at=(u,v)=>[x+round(u*(w-1)/m.pw),y+round(v*(h-1)/m.ph)];
        const pts=nodes.map(([u,v])=>at(u,v)),[sx,sy]=at(px,py);
        const platforms=nodes.slice(0,stations.length).concat(cart);
        const distance=([u,v])=>Math.hypot(u-px,v-py);
        const near=platforms.reduce((best,p,i)=>distance(p)<distance(platforms[best])?i:best,0);
        const truck=m.ents.find(e=>e.route?.id==='cart').route;
        const cargo=cart.map(([u,v])=>at(u,v)),labels=stations.concat(truck.names);
        if(w>=364){
            const d=abs(truck.b-truck.a);
            const eta='A–B   '+round(d/moveSpeed(false))+'s walk  /  '+ceil(d/truck.v+.35)+'s ride';
            print(a,eta,x+w/2+13,headY,cream,'center',small);
        }
        a.r(x,y,w,h,'#141b376b');
        for(const r of [2,1]){
            for(const [u,v] of links){
                const [ax,ay]=pts[u],[bx,by]=pts[v];
                a.r(min(ax,bx)-r,min(ay,by)-r,abs(ax-bx)+1+2*r,abs(ay-by)+1+2*r,r===2?navy:mint);
            }
        }
        // The supply truck shares the northern road. Offset its dashes so
        // both lines survive at maximum zoom and point back to the platforms.
        const [[left,cy],[right]]=cargo,track=cy+4;
        a.r(left-1,track-2,right-left+3,5,navy);
        for(let u=left;u<right;u+=8)a.r(u,track-1,min(5,right-u),3,red);
        const stops=pts.slice(0,stations.length);
        for(const [u,v] of cargo) {
            a.r(u-2,v-13,5,track-v+15,navy).vl(u,v-13,track-v+14,red);
            a.r(u-1,v-1,3,3,cream);
            stops.push([u,v-13]);
        }
        function marker(i,u,v){
            const bus=i<stations.length;
            const col=i===near?gleam:bus?mint:red;
            if(bus)a.ell(u,v,7,7,black).ell(u,v,6,6,col);
            else cut(a,u-7,v-7,15,15,black,col);
            print(a,bus?i+1:String.fromCharCode(65+i-stations.length),u,v-6,navy,'center',small);
        }
        if(stops.some(([u,v])=>Math.hypot(u-sx,v-sy)<12))
            a.ell(...stops[near],10,10,cream).ell(...stops[near],9,9,navy);
        else pin(a,sx,sy,false,map.t);
        stops.forEach(([u,v],i)=>marker(i,u,v));
        const cw=floor(iw/3),head=ih<58?0:14,row=min(24,floor((ih-head)/3));
        const type=cw<125?small:font;
        if(head) {
            print(a,'CREW SHUTTLE',ix+3,iy,mint,'left',type);
            print(a,cw<79?'TRUCK':'SUPPLY TRUCK',ix+2*cw+3,iy,red,'left',cw<100?slim:type);
        }
        a.vl(ix+2*cw-4,iy+1,row*3+head-2,line);
        labels.forEach((name,i)=>{
            const u=ix+floor(i/3)*cw,v=iy+head+(i%3)*row;
            if(i===near)cut(a,u,v,cw-6,row,copper,blue);
            marker(i,u+9,v+floor(row/2));
            const f=Txt.width(name,type)<=cw-24?type:slim;
            if(Txt.width(name,f)>cw-24)name=['Workers','Gate','Trench A','Ministry',cw<91?'S. post':'S. checkpoint','Tomb rd.','Main rd.','Trench rd.'][i];
            print(a,fit(name,cw-24,f),u+19,v+floor(row/2)-6,i===near?gleam:cream,'left',f);
        });
        const end=iy+head+3*row;
        print(a,cw<86?'Nearest':'Gold = nearest',ix+2*cw+4,end-ceil(row/2)-6,gleam,'left',slim);
    }
    function mapDraw(g,map) {
        const a=pa(g),W=Game.VW,H=Game.VH;
        const far=Game.set.motion?!!map.level:map.zoom>=.5;
        const compact=far?H<225||W<360:H<250||W<400,edge=compact?7:13;
        const transit=!far && map.shuttleView;
        const seen=Game.maps.ch1.places.filter(p=>Game.seen[p.id]);
        a.r(0,0,W,H,black);
        cut(a,2,2,W-4,H-4,copper,navy);
        const y=compact?23:34,bottom=H-(compact?21:29),height=bottom-y;
        const ratio=far?1.21:Game.camp.W/Game.camp.H;
        const w=far?min(round(height*ratio),W-edge*2-(compact?121:155)):W-edge*2-4;
        const h=far?round(w/ratio):min(round(w/ratio),max(36,height-(height<122?52:68)));
        const x=edge+2,top=far?y+floor((height-h)/2):y;
        const ix=x+w+(compact?9:14),iw=W-ix-edge;
        compass(a,edge+9,compact?12:16,compact?7:10);
        const objective=!far && !transit && GizaObjective.current();
        const headY=compact?6:10;
        print(a,far?'EGYPT':transit?(W<243?'ROUTES':'GIZA  /  ROUTES'):objective||W<260?'GIZA':'GIZA   /   DIG CAMP',edge+25,headY,gleam);
        const count=seen.length+' / '+Game.maps.ch1.places.length+(W<240?'':objective && W<410?' found':' places found');
        print(a,far?'Region '+(map.sel+1)+' / '+map.list().length:transit?(GizaTransit.network.stations.length+GizaTransit.network.cart.length)+' stops · Free':count,W-edge-2,headY,mint,'right');
        if(objective){
            const goalW=W-2*edge-94-Txt.width(count);
            const name=Txt.width(objective.title,small)<=goalW?objective.title:objective.label||objective.title;
            const f=Txt.width(name)<=goalW?font:small;
            const s=fit(name,goalW,f),cx=edge+76+((goalW-Txt.width(s,f))>>1);
            star(a,cx-11,headY+6);
            print(a,s,cx,headY,cream,'left',f);
        }
        if(far) {
            const region=regions(a,map,x,top,w,h,max(0,min(1,2*map.zoom-1)));
            destination(a,region,ix,y,iw,height);
        } else if(transit) {
            g.drawImage(campSheet(w,h),x,top);
            connections(a,map,x,top,w,h,x,y+h+6,w,height-h-6,headY);
            if(W>=410) print(a,W>=467?'Face a stop sign and press Space.':'Space at a sign to ride.',x,H-(compact?16:21),cream,'left',small);
        } else {
            const [px,py]=Game.outdoorPos(),m=Game.maps.ch1;
            const at=(u,v)=>[round(u*(w-1)/m.pw),round(v*(h-1)/m.ph)];
            const manual=!objective || !GizaObjective.manual || GizaObjective.manual(objective);
            const t=manual && Game.map.outdoor && Tracker.id ? Tracker.target() : null;
            const target=t&&Number.isFinite(t.x+t.y)?at(t.x,t.y):null;
            g.drawImage(campSheet(w,h),x,top);
            const stops=m.ents.filter(e=>e.stop).map(e=>[...at(e.x+e.w/2,e.y+e.d),e.stop.id==='cart']);
            const player=at(px,py);
            const goal=objective && Number.isFinite(objective.x)&&Number.isFinite(objective.y)?at(objective.x,objective.y):null;
            const task=manual?Story.s.tasks.find(t=>t.id===Tracker.id):{text:objective.detail,summary:objective.summary};
            const {items,offset}=places(a,map,x,y+h+6,w,height-h-6,seen,task);
            pins(a,x,top,w,h,items,player,target,map.t,stops,goal,offset);
            if(W>(target?470:421)) {
                const p=edge+(target?102:53),fy=H-(compact?10:15);
                shuttle(a,p,fy);print(a,'Shuttle',p+8,fy-6,cream,'left',small);
                shuttle(a,p+57,fy,true);print(a,'Truck',p+65,fy-6,cream,'left',small);
            }
            if(W>=275) {
                pin(a,edge+7,H-(compact?10:15));
                print(a,'You',edge+17,H-(compact?16:21),cream,'left',small);
            }
            if(target && W>=332) {
                pin(a,edge+54,H-(compact?10:15),true);
                print(a,'Task',edge+64,H-(compact?16:21),cream,'left',small);
            }
        }
        chartFrame(a,x,top,w,h);
        keys(a,W-edge-2,H-(compact?16:21),W<240&&!far?[['SPACE',transit?'Map':'Routes'],['M','Egypt']]:far?[['◄ ►','Region'],['ESC','Back'],['M','Close']]:transit?
            [['SPACE',compact?'Map':'Camp map'],['M','Egypt'],['ESC','Back']]:[['SPACE','Routes'],['M','Egypt'],['ESC','Close']]);
    }


    // A landscape handset. Keep the underlying rows intact, including
    // headers, since their indices are also used to dispatch calls.
    function appIcon(a,id,x,y,c,b) {
        switch(id) {
        case 'MAP':
            a.r(x-6,y-4,4,10,c).r(x-2,y-5,4,10,c).r(x+2,y-4,4,10,c)
                .vl(x-3,y-3,8,b).vl(x+2,y-3,8,b);
            gem(a,x,y-1,2,b);break;
        case 'MESSAGES':
            a.r(x-6,y-4,13,9,c).line(x-6,y-4,x,y+1,b).line(x,y+1,x+6,y-4,b);break;
        case 'CONTACTS':
            a.ell(x,y-3,3,3,c).hl(x-3,y+1,7,c).r(x-5,y+2,11,4,c);break;
        case 'BANK':
            a.poly([[x-7,y-2],[x,y-6],[x+7,y-2]],c).hl(x-6,y+5,13,c);
            for(let j=-4;j<5;j+=4)a.r(x+j-1,y-1,2,5,c);break;
        case 'SKILLS':
            for(let j=0;j<3;j++)a.r(x-5+j*4,y+1-3*j,3,4+3*j,c);break;
        case 'NOTES':
            a.r(x-4,y-6,10,12,c);
            for(let j=-3;j<=3;j+=3)a.hl(x-6,y+j,3,c).hl(x-1,y+j,5,b);
            break;
        case 'PHOTOS':
            a.r(x-6,y-3,13,9,c).r(x-3,y-5,7,3,c).ell(x,y+1,3,3,b).ell(x,y+1,1,1,c);break;
        }
    }
    function tabs(a,phone,x,y,w,h) {
        const apps=phone.TABS, active=apps[phone.tab];
        const extra=Txt.width(active)+13, unit=(w-extra)/apps.length;
        const unread=(Story.s.messages||[]).filter(m=>m.unread).length;
        a.r(x,y,w,h,blue).hl(x,y+h-1,w,gold);
        let X=x;
        apps.forEach((name,i)=>{
            const selected=phone.tab===i;
            const end=x+round(unit*(i+1))+(i>=phone.tab?extra:0);
            const cx=X+round(unit*.5),cy=y+(h>>1);
            if(selected){
                a.r(X,y,end-X,h,gold).hl(X,y,end-X,gleam);
                print(a,name,cx+11,cy-6,deep);
            } else if(i) a.vl(X,y+5,h-10,line);
            appIcon(a,name,cx,cy,selected?deep:paper,selected?gold:blue);
            if(name==='MESSAGES' && unread && !selected){
                cut(a,cx+3,y,13,12,red,'#902f37');
                print(a,min(9,unread),cx+9,y-1,cream,'center',small);
            }
            X=end;
        });
    }
    function meter(a,x,y,skill,w) {
        const l=skillLevel(skill), xp=skillsState()[skill]||0;
        const lo=SKILL_XP[l], hi=SKILL_XP[min(5,l+1)];
        const frac=l>=5?1:(xp-lo)/(hi-lo);
        for(let i=0;i<5;i++){
            gem(a,x+5+i*11,y,4,i<l?gold:line);
            gem(a,x+5+i*11,y,2,i<l?gleam:navy);
        }
        a.r(x+61,y-1,w-61,3,black).r(x+61,y-1,round((w-61)*frac),3,mint);
    }
    function gizaWallpaper(a,x,y,w,h) {
        const g=a.g;
        g.save();
        g.globalAlpha=.8;
        horizon(a,x,y,w,h);
        // Date palms in silhouette at the edge of the escarpment.
        const base=y+h-1;
        for(const [pos,n,dir] of [[.91,.48,-1],[.95,.33,1],[.08,.31,-1]]) {
            const root=x+round(w*pos),rise=round(h*n),X=root+round(dir*rise*.1),Y=base-rise;
            for(let d=-1;d<=1;d++)a.line(root+d,base,X+d,Y,black);
            for(const side of [-1,1])for(let j=0;j<3;j++) {
                const u=X+round(side*rise*(.26+j*.08)),v=Y+round(rise*(-.3+j*.18));
                a.poly([[X,Y],[u,v],[u+side*3,v+5],[u,v+3]],black);
            }
        }
        g.restore();
    }
    // Phone conversations and journal entries expand in place. If an entry
    // exceeds the height of the smallest display, turn just the text page.
    let reading,started;
    function inbox(a,phone,x,y,w,h) {
        const T=phone.TABS[phone.tab],rows=phone.rows(),sel=phone.sel;
        const compact=h<130, gap=compact?12:13, pad=compact?4:7;
        const expandable=T==='MESSAGES'||T==='NOTES'||T==='PHOTOS';
        if(!rows.length||expandable && rows.length===1 && !rows[0][1]) {
            const width=min(w-12,235),left=x+((w-width)>>1);
            const lines=Txt.wrap(rows.length?rows[0][0]:'No notes yet.',width);
            const height=min(76,h-lines.length*gap-12);
            const top=y+((h-height-lines.length*gap-5)>>1);
            horizon(a,left,top,width,height);
            lines.forEach((s,i)=>print(a,s,x+(w>>1),top+height+5+i*gap,paper,'center'));
            return;
        }
        let total=0;
        const progress=min(153,floor(w*.41));
        const layout=rows.map((r,i)=>{
            const [name,details,head,call,skill]=r;
            const show=i===sel&&expandable;
            const brief=expandable||skill?'':details;
            const right=skill?progress+8:brief?Txt.width(brief)+9:0;
            const label=String(name).replace(/^(☐|◆|☎) /,'');
            const title=Txt.wrap(label,w-right-(show?58:32));
            const body=show?Txt.wrap(details,w-32):[];
            const top=total, n=title.length;
            const limit=max(1,floor((h-pad-6)/gap)-n);
            const height=gap*(n+min(body.length,limit))+pad+(show?5:0);
            total+=height;
            return {name,brief,head,call,skill,title,body,limit,top,height};
        });
        const focus=layout[sel]||layout[0];
        // Spare space on the home screen is a strip of the plateau. It
        // recedes entirely on small screens or when the list fills up.
        if(h-total>=52) {
            const vista=min(88,h-total-4),sy=y+h-vista;
            gizaWallpaper(a,x,sy,w-6,vista);
        }
        const offset=max(0,min(total-h,focus.top-(max(0,h-focus.height)>>1)));
        const g=a.g;
        g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
        layout.forEach(({name,brief,head,call,skill,title,body,limit,top,height},i)=>{
            const Y=y+top-offset,on=i===sel;
            if(Y+height<=y||Y>=y+h)return;
            const ty=Y+(pad>>1),cy=ty+6;
            const c=on?cream:head?gleam:paper, s=on?mint:muted;
            if(on) {
                a.r(x,Y,w-6,height-1,jade).vl(x,Y,height-1,mint).hl(x+1,Y,w-7,'#2d7573');
            } else a.r(x,Y,w-6,height-1,head?'#29314d':i%2?'#18213f':navy);
            if(head)gem(a,x+10,cy,4,gold),gem(a,x+10,cy,2,deep);
            else if(name.startsWith('☐')) border(a,x+7,cy-3,7,7,s);
            else if(name.startsWith('◆')) gem(a,x+10,cy,3,s);
            else if(call)print(a,'☎',x+10,ty,mint,'center');
            else if(on)a.poly([[x+7,cy-4],[x+12,cy],[x+7,cy+4]],gold);
            else gem(a,x+10,cy,1,line);
            title.forEach((t,j)=>print(a,t,x+20,ty+j*gap,c));
            if(skill)meter(a,x+w-13-progress,cy,skill,progress);
            else if(brief)print(a,brief,x+w-13,ty,brief.startsWith('−')?red:brief.startsWith('+')?mint:s,'right');
            if(body.length){
                const key=T+sel+name;
                if(reading!==key||started>phone.t){reading=key;started=phone.t;}
                const pages=ceil(body.length/limit);
                const page=floor((phone.t-started)/max(5,limit*1.7))%pages;
                const sy=ty+title.length*gap+3;
                a.hl(x+20,sy-2,w-33,'#3b777b');
                if(pages>1)print(a,(page+1)+'/'+pages,x+w-14,ty,mint,'right',small);
                body.slice(page*limit,(page+1)*limit).forEach((s,j)=>print(a,s,x+20,sy+j*gap,paper));
            }
        });
        g.restore();
        if(total>h){
            const thumb=max(9,round(h*h/total));
            a.r(x+w-3,y,2,h,line).r(x+w-4,y+round((h-thumb)*offset/(total-h)),4,thumb,gold);
        }
    }
    function phoneDraw(g,phone){
        const a=pa(g),W=Game.VW,H=Game.VH,compact=H<250||W<400;
        const w=min(W-(compact?21:54),467),h=min(H-(compact?9:20),353);
        const x=(W-w)>>1,y=(H-h)>>1,inset=compact?6:9;
        const X=x+inset,Y=y+inset,sw=w-inset*2;
        a.r(0,0,W,H,'rgba(5,9,27,.72)');
        cut(a,x-2,y-1,w+4,h+3,black,black);
        cut(a,x,y,w,h,gold,'#6c5246');
        cut(a,x+2,y+2,w-4,h-4,'#34323f',black);
        cut(a,X-1,Y-1,sw+2,h-inset*2+2,line,deep);
        for(let i=0;i<4;i++)a.vl(X+5+i*3,Y+9-i*2,3+i*2,mint);
        print(a,clockStr(),X+23,Y+2,cream);
        const n=needs(),water=X+sw-118;
        for(let j=0;j<2;j++){
            const u=water+j*61,v=Y+8;
            if(j===0) a.poly([[u,v-6],[u+3,v],[u-3,v]],'#6dd7ff').ell(u,v+1,3,3,'#6dd7ff').px(u-1,v+1,cream);
            else a.ell(u,v,5,3,gold).line(u-3,v,u-2,v-2,copper).line(u,v+1,u+1,v-1,copper);
            const value=j?n.food:n.water;
            print(a,round(value)+'%',u+9,Y+2,value<=20?red:cream);
        }
        const tabH=compact?20:25,tabY=Y+(compact?16:19),top=tabY+tabH+3,foot=y+h-inset-16;
        tabs(a,phone,X,tabY,sw,tabH);
        inbox(a,phone,X+3,top,sw-6,foot-top-4);
        a.hl(X+3,foot-2,sw-6,line);
        const hint=[['◄ ►','Apps'],['▲ ▼','Scroll']];
        if(phone.TABS[phone.tab]==='CONTACTS'&&phone.rows()[phone.sel]?.[3]) hint.push(['SPACE','Call']);
        keys(a,X+sw-4,foot+1,hint.concat([['P','Back']]));
    }

    function instrument(ui,render){
        const original=ui.draw;
        ui.draw=function(g){
            if(Game.state!=='play'||!area().giza)return original.call(this,g);
            g.save();
            try {render(g,this);} finally {g.restore();}
        };
    }
    instrument(WorldMap,mapDraw);
    instrument(Phone,phoneDraw);
})();

