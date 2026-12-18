// Giza Chapter 1. Room art is local to the map and never alters movement.
const GizaInteriors=(()=>{
    const scenes=new WeakMap();
    const {min,max,abs,round,floor,sin,cos,PI}=Math;
    const ink='#16192c',dark='#342538',sand='#e2a351',lamp='#ffdc88',
          pearl='#ffefbe',copper='#a35f40',brass='#be8150';
    const tent=/^INT_(TENT|HANA|MESS|LANTERN|DARKROOM)$/;
    const steel=/^INT_(TRAILER|FREIGHT|INFIRMARY|DIGSHED|WORKSHOP)$/;
    const shrine='INT_MAQAM';
    const MARGIN=148;
    // In the unlit space beyond the cutaway, continue the footprint of
    // each building out into the sand. A buried chamber gets rock strata.
    function rubble(a,x,y,w,c){
        const h=round(w*.56),u=round(w*.71),b=round(w*.28);
        a.ell(x+2,y,w+2,h,ink+'72')
         .poly([[x-w,y],[x-u,y-h],[x+b,y-h-2],[x+w,y-1],[x+u,y+h],[x-b,y+h]],c[2])
         .poly([[x-w,y],[x-u,y-h],[x+b,y-h-2],[x+u,y-1],[x-b,y+1]],c[1])
         .line(x-u,y-h,x+b,y-h-2,c[0]).line(x-w,y,x-u,y-h,c[0]);
        if(w>4)a.line(x+u,y-1,x+w-1,y,c[0]).line(x+b,y-h,x+u,y-1,c[0]);
    }
    function desert(a,m,R){
        const w=m.pw,h=m.ph,P=MARGIN;
        a.r(-P,-P,w+P*2,h+P*2,'#38364c');
        for(let n=0;n<240;n++){
            const x=floor(R()*(w+2*P))-P,y=floor(R()*(h+2*P))-P;
            if(x>0&&x<w&&y>0&&y<h)continue;
            const len=floor(4+R()*26);
            a.hl(x,y,len,'#453d51').hl(x+2,y-1,len*.6,'#6e536222')
             .hl(x-4,y+3,len*.7,'#20243e33').px(x-7,y+3,'#91665c55');
        }
        for(let n=0;n<2100;n++){
            const x=floor(R()*(w+2*P))-P,y=floor(R()*(h+2*P))-P;
            if(x>0&&x<w&&y>0&&y<h)continue;
            a.hl(x,y,1+R()**4*5,n%3?'#aa816648':'#17192f58');
        }
        const rock=['#756172','#4f4155','#2e293e'];
        for(const side of [-1,1]){
            const edge=side<0?0:w;
            for(let i=0;i<8;i++){
                const x=edge+side*(24+round(R()*90)),y=round(R()*(h+68))-34;
                rubble(a,x,y,3+floor(R()*8),rock);
                for(let j=0;j<3;j++)rubble(a,x-9+round(R()*21),y+6+round(R()*7),1+round(R()*2),rock);
                if(i%2)continue;
                const bx=x-8,by=y+4;
                a.ell(bx,by,8,2,'#211b31');
                for(let j=0;j<6;j++){
                    const dx=round(R()*20)-10,dy=round(3+R()*7);
                    a.line(bx,by,bx+dx,by-dy,'#0f2638').line(bx,by-2,bx+dx,by-dy-1,j%2?'#38605f':'#264657');
                }
            }
        }
        for(let i=0;i<13;i++){
            const x=round(R()*w),y=(i%2?h+15+floor(R()*40):-12-floor(R()*41));
            if(abs(x-w/2)>42)rubble(a,x,y,2+floor(R()*6),rock);
        }
        // A soft apron of lamplight and worn steps identify the only way out.
        const mid=w>>1;
        a.poly([[mid-18,h],[mid+19,h],[mid+41,h+72],[mid-38,h+78]],'#a5795c3c');
        for(let j=0;j<14;j++){
            const y=h+18+j*5,x=round(mid+sin(j*1.1)*6+sin(j*.4)*9);
            a.ell(x,y,2,1,'#241b2d61').hl(x-1,y+2,3,'#251d334e').hl(x-1,y+3,2,'#bc85623e');
        }
        a.r(-4,-8,w+10,h+22,'#13112359').r(-12,-3,w+19,h+11,'#1510245a')
         .r(-7,-5,w+14,h+14,'#15102491').r(7,8,w+9,h+7,'#1c162960');
    }
    function cavern(a,m,R){
        const w=m.pw,h=m.ph,P=MARGIN;
        a.r(-P,-P,w+P*2,h+P*2,'#151c2d');
        for(let j=-6;j<20;j++){
            let x=-P-32+floor(30*R());
            while(x<w+P+22){
                const y=22*j+round(R()*9),r=12+floor(R()*22);
                if(x<30||x>w-30||y<12||y>h-20){
                    const color=j%3?['#736482','#483f59','#292942']:['#806872','#514260','#2e2d48'];
                    rubble(a,x,y,r,color);
                    if(R()<.75)rubble(a,x-8,y+4,3+round(R()*8),color);
                }
                x+=r+floor(R()*22);
            }
        }
        a.r(-9,-9,w+18,h+20,'#0d1428a6');
    }
    function rope(a,x,y,dir){
        const end=x+dir*32;
        a.line(x,y+9,end,y+34,'#1315248c').line(x,y,end,y+30,ink)
         .line(x,y-1,end,y+29,'#ae7350').line(x,y-2,end,y+28,'#7c5955');
        a.ell(end,y+32,5,2,'#1e1a28').r(end-2,y+24,5,9,ink).r(end-1,y+24,2,7,brass)
         .hl(end-3,y+24,7,sand).hl(end-2,y+27,5,'#e6b97b').hl(end-2,y+29,5,'#c4936e');
    }
    function columns(a,m,s,R){
        const w=m.pw,h=m.ph,c=w>>1;
        const pale=s.rock?'#ac8e80':s.steel?'#a9b8b8':s.cloth?'#e8af70':'#de9c61';
        const face=s.rock?'#695061':s.steel?'#4f677d':s.cloth?'#925334':'#945040';
        const base=s.rock?'#3e3045':s.steel?'#2d3b51':'#552c34';
        const beam=(x,y,len)=>{
            a.r(x,y,len,9,ink).r(x+1,y+1,len-2,6,base).r(x+1,y+1,len-2,3,face)
             .hl(x+2,y+1,len-4,pale).hl(x+2,y+6,len-4,'#13132773');
            for(let i=4;i<len-5;i+=s.rock?20:32){
                if(s.rock){
                    const n=i+round(R()*5);
                    a.vl(x+n,y+1,6,ink).vl(x+n+1,y+2,5,pale).hl(x+n-4,y+2,3,face);
                }else{
                    const pin=x+i;
                    a.r(pin,y,4,8,ink).r(pin+1,y+1,2,6,s.cloth?'#af7344':face)
                     .hl(pin+1,y+1,2,pale).px(pin+1,y+4,lamp);
                }
            }
        };
        beam(-5,-5,w+10);
        for(const d of [-1,1]){
            const x=d<0?-4:w-8,outer=x+(d<0?0:11);
            a.r(x,-5,12,h+8,ink).r(x+1,-3,10,h+5,base).r(x+2,-2,6,h+3,face)
             .vl(x+2,-2,h+3,pale).vl(x+8,-2,h+3,dark);
            for(let y=6;y<h-9;y+=s.rock?18+round(R()*8):36){
                if(s.rock){
                    a.hl(x+1,y,10,ink).hl(x+2,y+1,8,pale).hl(x+3,y+2,3,'#dbc097')
                     .line(x+7,y+2,x+4,y+6,base).vl(x+4,y+6,5,base);
                }else{
                    a.r(x,y,12,6,ink).r(x+1,y+1,10,3,s.steel?face:copper)
                     .hl(x+1,y+1,9,pale).px(x+4,y+3,pearl);
                    if(s.cloth&&y+30<h-12){
                        a.poly([[outer,y+5],[outer+d*4,y+14],[outer,y+30]],'#5d3841')
                         .vl(outer+d,y+7,15,'#af6644');
                    }
                }
            }
            if(s.cloth){rope(a,outer,3,d);rope(a,outer,h-8,d);}
            if(!s.rock){
                const u=x+2;
                a.r(u-2,-8,12,11,ink).r(u-1,-7,10,7,face).hl(u-1,-7,9,pale)
                 .r(u+2,-5,4,3,base).hl(u+2,-5,3,pale);
            }
        }
        for(const x of [-5,c+22]){
            beam(x,h-7,c-17);
            for(let j=x+2;j<x+c-21;j+=10){
                if(s.cloth){
                    a.r(j,h+2,9,5,base).hl(j+1,h+7,7,ink).hl(j+1,h+5,7,face).hl(j+2,h+6,5,pale);
                }else a.r(j,h+2,9,4,base).hl(j,h+4,8,'#1511266e');
            }
        }
    }
    function steps(a,m,s){
        const w=m.pw,h=m.ph,c=w>>1;
        if(s.rock){
            a.r(c-22,h,44,12,ink);
            const half=m.depths?12:7;
            for(let i=0;i<3;i++)a.hl(c-half,h+i*6,half*2,copper).hl(c-half,h+i*6+1,half*2,'#683b37');
            for(const x of [c-half-3,c+half])a.r(x,h,3,17,copper).vl(x,h,16,sand);
            return;
        }
        const rail=s.steel?'#62798a':copper,top=s.steel?'#b0c6c7':'#f2b672';
        for(let j=2;j>=0;j--){
            const x=c-21-j*2,y=h-3+j*5,n=42+j*4;
            a.r(x,y,n,7,ink).r(x+1,y,n-2,4,rail).hl(x+2,y,n-4,top)
             .hl(x+2,y+4,n-4,'#734448').hl(x+7,y+2,8,'#ffd6854f')
             .px(x+4,y+2,dark).px(x+n-5,y+2,dark);
        }
        for(const d of [-1,1]){
            const x=c+d*26;
            a.r(x-5,h-11,11,17,ink).r(x-4,h-10,9,14,rail).hl(x-4,h-10,9,top)
             .r(x-5,h-5,11,5,ink).r(x-4,h-4,9,3,dark).hl(x-3,h-4,6,sand)
             .vl(x-3,h-9,4,top).r(x-3,h-14,7,5,ink).hl(x-2,h-13,5,top);
            a.r(x-2,h-12,5,5,m.key==='INT_DARKROOM'?'#fc5541':sand)
             .r(x-1,h-11,3,3,m.key==='INT_DARKROOM'?'#ff9164':pearl);
            if(s.cloth){
                a.poly([[x-3,h-13],[x+3,h-13],[x+10*d,h-19],[x+13*d,h-24],[x+d*5,h-22]],'#a85a39');
                a.line(x,h-13,x+9*d,h-20,top).line(x+3*d,h-14,x+16*d,h-19,rail);
            }
        }
    }
    // On the two smallest footprints the cutaway includes the courtyard.
    // Keep everything outside the walls low contrast and below the eaves.
    function yard(a,m){
        const w=m.pw,h=m.ph;
        if(m.key===shrine){
            for(const d of [-1,1]){
                const x=d===1?w+27:-27;
                for(let i=0;i<4;i++){
                    const y=21+i*48;
                    a.ell(x+4,y+3,13,6,ink).r(x-7,y-14,15,17,'#24233b')
                     .r(x-7,y-14,9,15,'#554258').hl(x-6,y-7,13,ink)
                     .r(x-9,y-17,19,5,ink).r(x-8,y-16,17,3,'#685265')
                     .hl(x-8,y-16,17,'#997268').ell(x,y-17,5,2,'#412835')
                     .ell(x,y-18,3,1,'#c77746').vl(x,y-21,4,'#fbb353');
                    for(const r of [12,7,4])a.ell(x,y-20,r,r,'#ff924515');
                }
            }
        }else if(m.key==='INT_BOOTH'){
            // The lead from the booth runs out to a small telephone pole.
            const x=w+53,y=h-20;
            a.ell(x+7,y,16,5,ink).r(x-4,y-98,8,100,ink).r(x-3,y-97,4,96,'#654653')
             .vl(x-3,y-96,90,'#966256').r(x-20,y-89,40,5,ink).hl(x-19,y-89,38,'#805969')
             .r(x-9,y-30,14,21,ink).r(x-8,y-29,11,17,'#44516b').hl(x-8,y-29,11,'#877883')
             .hl(x-6,y-24,6,ink).hl(x-6,y-22,6,ink).px(x-6,y-16,'#e8a759');
            for(const i of [-15,15]){
                a.r(x+i-2,y-96,5,8,ink).r(x+i-1,y-95,3,5,'#665d73').hl(x+i-1,y-95,3,'#b2a494');
                const start=i<0?w:x+i,end=i<0?x+i:w+MARGIN;
                for(let k=start;k<end;k++){
                    const phase=(k-start)/(end-start);
                    a.vl(k,y-94+round(10*sin(PI*phase)),2,ink);
                }
            }
        }
    }
    function rim(m,s){
        const w=m.pw,h=m.ph,P=MARGIN,R=rng('silhouette/'+m.key);
        const [image,g]=mk(w+P*2,h+2*P),a=pa(g);
        g.translate(P,P);
        if(s.rock)cavern(a,m,R);else {desert(a,m,R);yard(a,m);}
        // The room back wall sits on top of the cast shadow. Tint only
        // the unplayable space beyond the exterior edge.
        for(let k=0;k<32;k++){
            const f=k/32,r=round(P*(.02+f*f));
            const col=s.rock?'#080f2011':'#05092208';
            a.r(-P,-P,w+2*P,P-r,col).r(-P,h+r,w+2*P,P-r,col)
             .r(-P,-r,P-r,h+2*r,col).r(w+r,-r,P-r,h+2*r,col);
        }
        // Blend into the same ink as the backdrop. Wide displays and the
        // far zoom can see past the cached canvas on either side.
        const fade=56;
        for(const [x,y,dx,dy] of [[-P,-P,fade,0],[w+P,-P,-fade,0],[-P,-P,0,fade],[-P,h+P,0,-fade]]){
            const blend=g.createLinearGradient(x,y,x+dx,y+dy);
            blend.addColorStop(0,'#0d0a17');
            blend.addColorStop(.12,'#0d0a17');
            blend.addColorStop(1,'#0d0a1700');
            g.fillStyle=blend;
            g.fillRect(x+min(dx,0),y+min(dy,0),dx?fade:w+2*P,dy?fade:h+2*P);
        }
        g.clearRect(0,0,w,h);
        columns(a,m,s,R);
        steps(a,m,s);
        return image;
    }

    // Threshold light spills over objects as well as the floor. The darkroom
    // has a red curtain between the two doors and no white light.
    function fill(tg,m,cx,cy,L,pool,outage){
        const s=scenes.get(m);
        if(!s)return;
        const x=(m.pw>>1)-cx,y=m.ph-cy;
        if(s.rock){
            pool(tg,x,y,74,51,'#ffa267',m.depths ? .22 : .33);
            return;
        }
        const day=1-L.dark,red=m.key==='INT_DARKROOM';
        const sky=red?'#ed3425':day>.52?'#ffd485':'#7ca1fe';
        pool(tg,x,y-8,82,78,sky,.5);
        pool(tg,x,y+20,46,35,red?'#f04831':'#ffb356',.59);
        if(!red){
            pool(tg,0-cx,m.ph*.55-cy,120,170,'#78b3f4',.17+day*.3);
            pool(tg,m.pw-cx,m.ph*.4-cy,117,191,'#ad95ed',.16+day*.2);
            if(!outage){
                // A warm cloth ceiling catches substantially more bounce
                // than corrugated tin or the pale enamel of the infirmary.
                const tint=m.key==='INT_INFIRMARY'?'#b0effb':s.steel?'#e2cfaf':'#ffbb6e';
                pool(tg,x,y-m.ph*.56,m.pw*.63,m.ph*.66,tint,s.cloth ? .34 : .25);
            }
        }
        tg.globalAlpha=1;
    }
    function bounce(g,m,cx,cy,L,pool,outage){
        const s=scenes.get(m);
        if(!s||s.rock)return;
        const red=m.key==='INT_DARKROOM',x=(m.pw>>1)-cx,y=m.ph-cy;
        const tint=red?'#ff4728':'#ffba61',t=time();
        const f=outage ? .18 : .39+.025*cos(t*4)+.018*sin(t*5);
        for(const d of [-26,26]) {
            pool(g,x+d,y-10,17,17,tint,f);
            pool(g,x+d,y-10,6,6,tint,f*1.3);
        }
        pool(g,x,y+11,59,26,tint,f*.47);
        if(!red&&L.dark<1)pool(g,x+6,y-21,60,59,'#ffdea2',(1-L.dark)*.19);
    }
    function aperture(g,m,s){
        if(s.rock)return;
        const day=Game.light().dark<.45, red=m.key==='INT_DARKROOM', w=m.pw,h=m.ph;
        const center=w>>1,len=red?30:day?87:52;
        g.save();
        g.globalCompositeOperation='screen';
        const a=pa(g);
        for(let j=0;j<len;j++){
            g.globalAlpha=(day ? .22 : .14)*(1-j/len);
            const d=day?j*.32:-j*.19,n=round(18+j*.09);
            const x=round(center+d);
            a.hl(x-n,h-6-j,2*n,red?'#ff5623':day?'#ffcb80':'#6aaffe');
        }
        g.restore();
    }
    // Let the silhouette of a person point away from the strongest lamp
    // in range. Blend directions instead of snapping between light sources.
    function project(g,m,e,c,x,y,base){
        const s=scenes.get(m);
        if(!s||!s.lights.length||GizaNight.offline(m))return false;
        let vx=0,vy=.4;
        for(const l of s.lights){
            if(l.e.gone)continue;
            const dx=e.x+(e.w||0)*.5-l.x,dy=e.y+(e.d||0)-l.y;
            const d2=dx*dx+dy*dy;
            if(d2>l.range)continue;
            const power=(1-d2/l.range)/(28+Math.sqrt(d2));
            vx+=dx*power;vy+=dy*power;
        }
        const factor=.62/max(1,Math.sqrt(vx*vx+vy*vy));
        g.save();
        g.transform(1,0,-vx*factor,-max(.10,vy*factor*.56),x,y);
        g.globalAlpha=e.person ? .36 : .28;
        g.drawImage(c,0,-base);
        g.restore();
        return true;
    }
    function dust(g,m,s,t){
        if(quiet||Game.set.motion===1||GizaNight.offline(m))return;
        const w=m.pw,h=m.ph,a=pa(g);
        for(const d of s.dust){
            const z=(d.z+t*d.speed)%1;
            const x=round(d.x+sin(t*.61+d.y)*6+z*10),y=round(d.y-z*36+cos(d.x+t*.7)*2);
            if(x<10||x>w-10||y<8||y>h-9)continue;
            const alpha=sin(z*PI)*(.48+.26*sin(t*1.9+d.x));
            g.globalAlpha=alpha;
            a.px(x,y,d.c);
            if(d.big&&alpha>.6){g.globalAlpha=alpha*.26;a.hl(x-1,y,3,d.c).vl(x,y-1,3,d.c);}
        }
        g.globalAlpha=1;
    }
    // Brackets are purely local feedback for the active target. Nothing
    // undiscovered or behind the player is marked.
    function focus(g,m){
        const e=Game.target;
        if(!e||e.gone||!e.label||!Game.set.names||Dlg.active||Game.fade||Mini.cur||Picture.open||!m.ents.includes(e))return;
        const sp=e.spr,a=pa(g);
        const x=round(e.x+(sp?sp.ox:0))-2,w=(sp?sp.c.width:e.w)+3;
        const y=round(e.y+(sp?sp.oy:-40))-2,h=(sp?sp.c.height:e.d+39)+3;
        if(w>m.pw*.6 || w<8)return;
        for(const i of [-1,1])for(const j of [-1,1]){
            const u=i<0?x:x+w,v=j<0?y:y+h;
            a.r(u-(i>0?4:1),v-1,6,3,'#130f218c').r(u-1,v-(j>0?4:1),3,6,'#130f218c')
             .hl(u-(i>0?3:0),v,4,lamp).vl(u,v-(j>0?3:0),4,lamp).px(u,v,pearl);
        }
    }

    function artist(key){
        switch(key){
            case 'INT_TENT': case 'INT_HANA': case 'INT_DORM': case 'INT_MESS': return GizaLodgings;
            case 'INT_TRAILER': case 'INT_FOREMAN': case 'INT_BOOTH': case 'INT_MINPOST': return GizaOffices;
            case 'INT_WORKSHOP': case 'INT_DIGSHED': case 'INT_INFIRMARY': case 'INT_DARKROOM': return GizaStudios;
            case 'INT_MAQAM': case 'INT_SHAFT1': case 'INT_SHAFT2': case 'INT_SHAFT3': return GizaSanctums;
            case 'INT_LANTERN': case 'INT_FREIGHT': case 'INT_CISTERN': case 'INT_HOIST': case 'INT_CRAWL': case 'INT_MASONS': return GizaHavens;
        }
    }
    const quiet=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    const time=()=>quiet||Game.set.motion===1?0:Game.time;
    function dress(m){
        if(scenes.has(m))return;
        const art=artist(m.key),g=m.bg.getContext('2d'),s={art,rock:m.dark,cloth:tent.test(m.key),steel:steel.test(m.key)};
        scenes.set(m,s);
        g.save();
        if(art)art.dress?.(m,pa(g));
        g.restore();
        s.rim=rim(m,s);
        if(m.key===shrine||m.key==='INT_BOOTH'){
            const right=m.key===shrine;
            s.palm={image:GizaLens.frond(right,false),right};
        }
        s.lights=[];s.dust=[];
        const R=rng('lit dust/'+m.key);
        for(const e of m.ents){
            const l=e.light;if(!l||e.person)continue;
            const x=e.x+(e.w||0)*.5+(l.x||0),y=e.y+(e.w?e.d:0)+(l.y||0);
            s.lights.push({x,y,e,range:(l.r*1.8)**2});
            for(let i=0;i<4;i++)s.dust.push({x:x+R()*76-38,y:y+R()*65+16,
                speed:.07+R()*.13,big:i===0,c:m.key==='INT_DARKROOM'?'#ff9e70':i%2?'#fff5af':'#b5e5ff',z:R()});
        }
    }
    function layer(g,m,cx,cy,pass){
        const s=scenes.get(m);
        if(!s)return;
        const t=time();
        g.save();g.translate(-cx,-cy);
        if(s.art)s.art[pass]?.(g,m,t);
        g.restore();
    }
    function backdrop(g,m,cx,cy){
        const s=scenes.get(m);
        g.fillStyle='#0d0a17';g.fillRect(0,0,Game.VW,Game.VH);
        g.drawImage(m.bg,-cx,-cy);
        if(s){
            g.drawImage(s.rim,-cx-MARGIN,-cy-MARGIN);
            if(s.palm){
                // Keep the branch rooted offscreen even at the widest zoom.
                const {image,right}=s.palm;
                const margin=right?Game.VW-(m.pw-cx):-cx;
                if(margin>45){
                    const reach=min(margin-12,121)+round(2*sin(time()*1.3));
                    g.drawImage(image,right?Game.VW-reach:reach-image.width,-8);
                }
            }
        }
        GizaRooms.animate(g,m,cx,cy,time());
        layer(g,m,cx,cy,'animate');
        if(s){g.save();g.translate(-cx,-cy);aperture(g,m,s);g.restore();}
    }
    function front(g,m,cx,cy){
        const s=scenes.get(m);
        if(!s)return;
        layer(g,m,cx,cy,'foreground');
        g.save();g.translate(-cx,-cy);
        dust(g,m,s,time());focus(g,m);
        g.restore();
    }
    return {dress,backdrop,front,fill,bounce,project};
})();
