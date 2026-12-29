// Light and sound from the same position on the ground. This pass never
// changes the journey, its random numbers, the camera or a visibility test.
const Atmosphere=(()=>{
    const {sin,cos,abs,max,min,PI,round:R,floor:F,ceil,hypot,sqrt,exp}=Math;
    const clamp=x=>min(1,max(0,x)),wrap=(x,w)=>((x%w)+w)%w;
    const page=c=>c.ch===13&&c.f.ch13_bypass?113:c.ch;
    const late=h=>h<5.4||h>=18.7;
    const dry=n=>n===6||n===13||n===14;
    const power=()=>[0,.45,1][DepthFX.level()];
    const flat=c=>c===Game?!Game.map.outdoor:!!c.room;
    const time=c=>Game.set.motion?0:(c===Game?Game.time:c.t)||0;
    const clock=c=>c===Game?Game.hour:(c.time||0)%1440/60;
    const index=(kind,c)=>kind==='start'?Game.player.bg:kind==='alex'?3:kind==='cairo'?2:page(c);
    const cave=(n,c)=>n===14&&c.f.descended||c===Game&&Game.map.dark||c.room==='catacombs';
    const masks=new Map();
    function mask(col){
        if(masks.has(col))return masks.get(col);
        const [tile,ctx]=mk(128,128),r=ctx.createRadialGradient(64,64,0,64,64,64);
        r.addColorStop(0,col);r.addColorStop(.21,col+'ac');r.addColorStop(.58,col+'38');r.addColorStop(1,col+'00');
        ctx.fillStyle=r;ctx.fillRect(0,0,128,128);masks.set(col,tile);return tile;
    }
    function radiance(g,x,y,rx,ry,col,a,mode='screen'){
        if(a<.002)return;
        g.save();g.globalCompositeOperation=mode;g.globalAlpha*=a;
        g.drawImage(mask(col),R(x-rx),R(y-ry),R(rx*2),R(ry*2));g.restore();
    }
    // The glow is restricted to actual lights. Faint brass glints break up
    // the broad pool, with no full-screen bloom or scaling of pixel sprites.
    function flare(g,x,y,bright,warm=true){
        if(bright<=0)return;
        const col=warm?'#ffaf44':'#63e8fc';
        radiance(g,x,y,45,6,col,bright*.34);
        radiance(g,x,y,10,13,warm?'#ffe298':'#abfbff',bright*.47);
        g.save();g.globalCompositeOperation='screen';g.globalAlpha*=bright*.62;
        g.fillStyle=warm?'#ffe9ad':'#a6f5ff';g.fillRect(R(x)-6,R(y),13,1);g.fillRect(R(x),R(y)-4,1,9);g.restore();
    }
    function clouds(g,cx,cy,w,h,t,level){
        const x=cx+t*13,y=cy+t*3;
        // Feathered banks drift in world space. Adjacent lobes belong to
        // one cloud so there is a dry band of sunshine between them.
        for(let j=F((y-180)/480);j<=F((y+h+180)/480);j++){
            const u=j*204;
            for(let i=F((x-u-330)/832);i<=F((x+w-u+350)/832);i++){
                const X=R(i*832+u-x),Y=R(j*480+sin(i*5+j)*51-y);
                radiance(g,X,Y,311,124,'#303780',level*.22,'multiply');
                radiance(g,X-110,Y+49,166,71,'#322964',level*.13,'multiply');
                radiance(g,X+120,Y-35,98,58,'#394176',level*.09,'multiply');
            }
        }
    }
    // Two planes of date palm cutouts or dune grass near the player.
    // Blades share a curved spine, with phase delay out to the tip.
    const fans=new Map();
    function crown(grass,night,phase){
        const id=Number(grass)*64+Number(night)*32+phase;
        if(fans.has(id))return fans.get(id);
        const [tile,ctx]=mk(146,106),a=pa(ctx);
        const colors=night?['#0c1427','#131c34','#22324b','#454460']:grass?
            ['#372745','#784235','#b96837','#f6be65']:['#15273e','#184040','#237064','#80b84b'];
        const q=phase*PI/12;
        for(let l=0;l<(grass?15:4);l++){
            const v=l/(grass?14:3),length=(grass?54+hash2(l,41)*26:91+hash2(l,6)*31);
            const tilt=grass?.26+v*1.17:.08+v*1.09;
            let x=5,y=108;
            for(let i=1;i<=24;i++){
                const k=i/24,angle=tilt+sin(q+l*.8-k)*.068*k;
                const u=R(5+length*sin(angle)*k),v=R(108-length*cos(angle)*k-4*k*(1-k)*(grass?9:33)+k*k*5*sin(q+l*1.3-k));
                if(!grass&&i>2){
                    const span=sin(k*PI)*14+4,dx=span*cos(tilt),dy=span*sin(tilt),tip=5*sin(q-i*.15);
                    a.poly([[x,y],[u,v],[u+R(dx*.68)+7,v+R(dy)+R(tip*.47)+7],[x+R(dx*.25)+3,y+R(dy*.47)+5]],colors[l%2]);
                    a.poly([[x,y],[u,v],[u-R(dx*.96)+7,v-R(dy)+R(tip*.27)+3],[x-R(dx*.56)+4,y-R(dy*.37)+1]],colors[1+l%2]);
                    if(i%3!==0)a.line(u,v,u-R(dx*.95)+6,v-R(dy)+3,colors[2]);
                }
                a.line(x,y,u,v,colors[0]).line(x+1,y,u+1,v,colors[1+l%2]);
                if(!grass||l%3)a.line(x,y-1,u,v-1,colors[i%5===1?3:2]);
                x=u;y=v;
            }
            if(grass&&l%3===0)a.ell(x,y,2,5,colors[0]).hl(x-1,y-5,3,colors[3]);
        }
        fans.set(id,tile);return tile;
    }
    function near(g,x,y,side,grass,night,t,alpha,px,py){
        // Let the fronds enter at the near edge, then sink away before
        // they could conceal a target. No input-based camera movement.
        const w=Game.VW,h=Game.VH;
        const u=R(x+(x-w*.5)*.1),v=R(y+(y-h*.5)*.16);
        if(u< -150||u>w+150||v<h-5||v>h+108)return;
        const coverage=clamp((v-h+5)/41)*clamp((hypot(u-px,v-py)-94)/73);
        if(coverage<.02)return;
        const k=F(wrap(t*1.5,2*PI)*12/PI);
        g.save();g.translate(u,v);g.scale(side,1);g.globalAlpha*=alpha*coverage;
        g.drawImage(crown(grass,night,k),0,-105);g.restore();
    }
    // Ripples over one specific water surface. Draw before boats and bridge
    // work so the highlights never climb up a building, boat or person.
    function glitter(g,x,y,w,h,t,night,amber,focus,scale=1){
        const a=pa(g),l=power()*scale;if(!l||w<4||h<3)return;
        g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.globalAlpha*=l;
        const c=night?'#a4dffc':amber?'#ffe694':'#dafff7';
        radiance(g,focus,y+h*.52,87,h*.78,c,.23);
        for(let i=F((x-32)/36);i<=ceil((x+w)/36);i++)for(let j=0;j<ceil(h/9);j++){
            const q=i*10.6+j*2.5+t*1.48,xx=R(i*36+hash2(i,j+51)*31+sin(q)*5),yy=R(y+3+j*9+hash2(i,j)*5);
            const n=sin(q*.81+j*.22),p=max(0,1-abs(xx-focus)/(21+(yy-y)*.62));
            a.hl(xx,yy+1,10+R(n*5),'#111f4a3b').hl(xx+3,yy,6+R(n*4),c+'6a');
            if(n>.77||p>.14){
                const k=R((n+1.1)*3+9*p);
                a.hl(xx-3,yy,k,c+'99').hl(xx+2,yy-1,max(1,k-6),c+'71');
                if(n>.96&&p>.05)a.hl(xx-2,yy,7,c).vl(xx+1,yy-3,7,c);
            }
        }
        g.restore();
    }
    function poolStart(g,m,cx,cy,w,h,t,hr){
        if(!m.camp?.get)return;
        const tile=32,shine=R(259+10*sin(.47*t));
        for(let j=F(cy/tile);j<=F((cy+h)/tile);j++){
            for(let i=F(cx/tile);i<=F((cx+w)/tile);i++){
                const k=m.camp.get(i,j);
                if(k!==T.WATER&&k!==T.CANAL&&k!==T.SEA)continue;
                const start=i;
                while(i<F((cx+w)/tile)&&m.camp.get(i+1,j)===k)i++;
                const x=start*tile,width=(i+1-start)*tile,y=j*tile;
                g.save();g.translate(-cx,-cy);
                glitter(g,x+6,y+2,width-12,26,t+j*.92,late(hr),hr<7||hr>17,k===T.WATER?shine:x+(width>>1),.79);
                g.restore();
            }
        }
    }
    // Brass wind indicators, painted two columns at a time. The edge stays
    // attached to the upper bar while the free end folds into the wind.
    function streamer(g,x,y,side,t,tint){
        const a=pa(g),q=t*3.8+x*.009;
        g.save();g.translate(R(x),R(y));g.scale(side,1);
        a.vl(0,-13,14,'#35213d').vl(1,-13,14,'#d49754').ell(0,-15,2,2,'#fcda7e');
        for(let i=1;i<=26;i++){
            const u=i/27,v=-14+R(u*(2.6*sin(q-i*.26)+1.6*cos(q*.67-i*.21)+1));
            const n=R(9-u*7+1.2*cos(q-i*.18));
            a.vl(i,v-1,n+2,'#391f39').vl(i,v,n,i>3&&i<8?'#ffe398':tint).px(i,v,'#f8bc65');
            if(sin(q-i*.26)<-.2)a.vl(i,v+1,max(1,n-2),'#2e234569');
        }
        g.restore();
    }
    function traffic(g,c,l,r,t,sun){
        if(!power())return;
        const hr=clock(c),night=late(hr);
        glitter(g,l,151,r-l,71,t,night,hr<7||hr>17,sun,.7);
        if(!night&&DepthFX.level()===2){
            const a=pa(g);
            // A small flock at a distance, moving slower than the near gulls.
            for(let n=0;n<3;n++){
                const u=R(wrap(t*9+n*18+913-l*.27,1024)+l-45),
                    v=R(89-abs(n-1)*4+sin(t*.7+n)*2),k=R(2*sin(t*4.5+n));
                a.line(u-4,v+k,u,v+1,'#4b3c57').line(u,v+1,u+4,v+k,'#4b3c57');
            }
        }
        radiance(g,sun,night?92:hr>17?113:82,168,48,night?'#6dcaff':'#ffbe55',.16*power());
    }
    function shore(g,c,l,r,bank){
        if(!power()||dry(page(c)))return;
        const h=clock(c),t=time(c),night=late(h),sun=bank?2100:670;
        if(bank){
            for(let i=F(l/720);i<=F(r/720);i++)
                glitter(g,i*720,1111,720,127,t,night,h<7||h>17,i*720+R(350+145*cos(h*.27)),.99);
        }else for(let i=F(l/1180);i<=F(r/1180);i++){
            g.save();g.translate(1180*i,0);
            glitter(g,0,151,1180,51,t,night,h<7||h>17,sun,.84);
            g.restore();
        }
    }
    // Reflect the painted skyline in staggered strips. Reuse the cached art
    // rather than sampling the frame or copying the HUD.
    function mirror(g,image,x,t){
        if(!power())return;
        g.save();
        for(let i=0;i<20;i++){
            const dx=R((1+i*.43)*sin(i*1.7+t*1.53));
            g.globalAlpha=.56*power()*(1-i/20);
            g.drawImage(image,0,146-i*3,image.width,3,x+dx,151+i*2,image.width,i%3===1?1:2);
        }
        g.restore();
    }
    // Narrow, slow gusts cross exposed ground. A second plane of finer
    // particles catches the wind before the plants below react.
    function drift(g,n,cx,cy,w,h,t,night,x,y){
        if(Game.set.motion)return;
        const dunes=n==='inspector'||n===6||n===13||n===14;
        const fields=n===4||n===5||n===7||n===8;
        const a=pa(g);
        if(!dunes&&!fields)return;
        for(let i=0;i<6;i++){
            const period=5.2+hash2(i,n===6?12:23)*6;
            const k=wrap(t/period+.7*i,1),s=sin(k*PI);
            if(s<.08)continue;
            const u=R(wrap(133*i+t*(dunes?49:12)-cx,w+214)-103),
                v=R(wrap(hash2(i,44)*633+8*sin(i+t*.69)-cy,h+82)-41);
            if(hypot(x-u,y-v)<56)continue;
            if(dunes){
                radiance(g,u,v,71,9,night?'#dfc8ff':'#ffe3a0',s*.16);
                for(let j=0;j<9;j++){
                    const dx=R(55*sin(i+j*3+t*.38)),dy=R(j*.98+3*sin(t+j));
                    a.hl(u+dx,v+dy,2+R(5*s),night?'#bdabdc42':'#fff0be66');
                }
            }else if(night){
                radiance(g,u,v,7,7,'#b4ff61',s*.31);
                if(s>.47)a.px(u,v,'#edff99ce');
            }else{
                const lean=R(2*sin(t*2+i));
                a.line(u,v,u+lean,v+2,'#f8f492a8').px(u+lean,v+2,'#9f5e44b9');
            }
        }
    }
    function scene(g,kind,c,cx,cy){
        const level=power();if(!level)return;
        const n=index(kind,c),t=time(c),hr=clock(c),night=late(hr)||n===14,inside=flat(c),under=cave(n,c);
        const start=kind==='start',p=start?Game.player:c,w=Game.VW,h=Game.VH;
        const x=p.x-cx,y=p.y-cy;
        g.save();
        if(inside){
            const width=start?w:480,height=start?h:kind==='alex'?288:300;
            if(start){g.beginPath();g.rect(-cx,-cy,Game.map.pw,Game.map.ph);g.clip();}
            // Catch suspended particles in small cones near the work lights.
            const a=pa(g);g.globalAlpha*=level;
            for(let i=0;i<11;i++){
                const u=R(width*(.24+.55*hash2(i,32))+.095*width*sin(i+t*.28));
                const v=R(height*(.14+.4*hash2(i,42))+12*sin(t*.59+i*2.13));
                const b=sin(t*1.4+i*.94);
                if(b>.05&&hypot(x-u,y-16-v)>27)a.hl(u,v,b>.87?2:1,under?'#baf0ff90':'#ffe9b495');
            }
            g.restore();return;
        }
        if(!night&&!under)clouds(g,cx,cy,w,h,t,level);
        if(start)poolStart(g,Game.map,cx,cy,w,h,t,hr);
        const points=start?Game.map.places||[]:c.places||[];
        if(night&&level===1&&!start&&kind==='voyage'){
            for(const v of points){
                const u=v.x-cx,b=v.y-cy;
                if(u< -70||u>w+70||b<0||b>h+70)continue;
                for(const side of [-1,1])flare(g,u+30*side,b-33,.84, !under);
            }
        }
        if(start&&level===1&&night&&(!area().giza||!GizaNight.offline(Game.map))){
            for(const e of Game.map.ents){
                if(!e.light||e.gone||e.person||e.w&&e.w>150)continue;
                const u=e.x+(e.w||0)/2+e.light.x-cx,v=e.y+(e.d||0)+e.light.y-cy;
                if(u< -48||u>w+48||v<0||v>h+17||hypot(x-u,y-v)<36)continue;
                flare(g,u,v,.72);
            }
        }
        if(under){
            const a=pa(g);
            for(let j=0;j<6;j++){
                const u=F((cx-4)/98)*98+j*98,v=F(cy/290)*290+F(hash2(j,19)*280);
                const k=wrap(t*.36+hash2(u,v),1);
                if(k<.22)a.vl(u-cx,v-cy-36+F(k*168),4,'#56d9ef6b');
                else if(k<.4)a.ell(u-cx,v-cy,1+R((k-.22)*30),1,'#56eeef41');
            }
            g.restore();return;
        }
        if(level===1&&!c.watch)drift(g,n,cx,cy,w,h,t,night,x,y);
        if(level===1){
            // Preserve a clear view over the platform and the bridge paths.
            const grass=dry(n)||n==='inspector';
            if(n===3&&p.y<485){
                for(let i=F((cx-100)/400);i<=F((cx+w+110)/400);i++)
                    near(g,i*400+209-cx,390-cy,i%2?1:-1,false,night,t,.91,x,y);
            }else{
                for(let j=0;j<points.length;j++){
                    const place=points[j],u=place.x-cx,v=place.y-cy;
                    if(u< -360||u>w+360||v< -110||v>h+30)continue;
                    const side=j%2?1:-1;
                    near(g,u-(grass?176:204)*side,v+(n===3?160:start?158:203),side,grass,night,t+2,.96,x,y);
                }
                if(n==='archaeologist')near(g,1044-cx,1524-cy,1,false,night,t,.86,x,y);
            }
        }
        g.restore();
    }
    // Draw a small cutaway only where a tall foreground prop meets the
    // player's silhouette. The four intact strips still use the source
    // image directly, even for very large buildings and canal cranes.
    let glass,windowMask;
    function prop(g,src,e,cx,cy){
        const sp=e.spr,w=src.width,h=src.height;
        const left=R(e.x+sp.ox-cx),top=R(e.y+sp.oy-cy),player=Game.player;
        const u=R(player.x-cx)-left,v=R(player.y-cy)-top-16;
        if(!DepthFX.level()||e.sortY<=player.y||sp.flat||sp.thin||w<16||h<34||
            u< -16||u>w+16||v< -19||v>h+19){
            g.drawImage(src,left,top);return;
        }
        if(!glass){
            glass=mk(90,90);
            const [layer,ctx]=mk(90,90);
            const fade=ctx.createRadialGradient(45,45,7,45,45,45);
            fade.addColorStop(0,'#000000e4');fade.addColorStop(.36,'#000000cd');fade.addColorStop(1,'#00000000');
            ctx.fillStyle=fade;ctx.fillRect(0,0,90,90);windowMask=layer;
        }
        const x=max(0,u-45),y=max(0,v-45),r=min(w,u+45),b=min(h,v+45);
        const piece=(a,z,width,height)=>{
            if(width>0&&height>0)g.drawImage(src,a,z,width,height,left+a,top+z,width,height);
        };
        piece(0,0,w,y);piece(0,b,w,h-b);piece(0,y,x,b-y);piece(r,y,w-r,b-y);
        const [tile,ctx]=glass;
        ctx.clearRect(0,0,90,90);
        ctx.drawImage(src,x,y,r-x,b-y,0,0,r-x,b-y);
        ctx.save();ctx.globalAlpha=clamp(min(u+16,w+16-u,v+19,h+19-v)/18)*(DepthFX.level()===1?.82:1);
        ctx.globalCompositeOperation='destination-out';
        ctx.drawImage(windowMask,u-x-45,v-y-45);ctx.restore();
        g.drawImage(tile,0,0,r-x,b-y,left+x,top+y,r-x,b-y);
    }
    // Short effects rendered at 22.05 kHz, cached per AudioContext. Ambient
    // beds are sparse overlapping one-shots, so nothing loops across a cut.
    const SR=22050;
    const profiles={
        archaeologist:['canvas','chisels','sand','cicada'], inspector:['wind','chisels','stone','owl'],
        fixer:['wash','rigging','sand','gull'], journalist:['engine','press','stone','whistle'],
        2:['wind','china','stone','cicada'],3:['wash','gull','stone','rigging'],
        4:['rush','wing','soil','frogs'],5:['wheel','china','soil','cicada'],
        6:['wind','canvas','sand','owl'],7:['rush','wing','sand','cicada'],
        8:['rush','chisels','soil','owl'],9:['wind','press','stone','frogs'],
        10:['wash','rigging','wood','gull'],11:['wash','chisels','stone','wing'],
        12:['wash','gull','sand','frogs'],13:['wind','grit','stone','owl'],
        113:['engine','press','gravel','whistle'],14:['wind','chain','stone','drip']
    };
    const detail={archive:'page',hotel:'china',market:'murmur',camp:'canvas',shrine:'wing',tower:'wing',
        workshop:'chisels',ruin:'grit',station:'whistle',cave:'drip',tomb:'drip',port:'rigging',garden:'wing',
        temple:'wing',boat:'rigging',boatshop:'wheel',depot:'chain',train:'whistle',books:'page',launch:'gull',
        yacht:'rigging',cafe:'china',marketplace:'murmur',catacombs:'drip',survey:'page',pillar:'grit',fort:'gull',
        museum:'page',dock:'rigging',library:'page',masons:'chisels',roof:'wing',tailor:'canvas',stalls:'murmur'};
    const library=new Map(),live=new Set(),random=rng('footfalls and harbours');
    let context,output,reverb,busOwner=null,place='',prior=null,lastSteps=0,gait=0,side=1;
    let nextAir=0,nextPoint=0,nextPeople=0,nextWeather=0,lastClue=0,foundUntil=0,passage=false;
    let levelGoal=0,factor=1,emotion='open',focused=true;
    function clip(ac,key){
        if(library.has(key))return library.get(key);
        const air=['wind','wash','rush','wheel','engine','rain'].includes(key);
        const len=air?3.6:['wood','sand','soil','stone','gravel','rug','metal','splash'].includes(key)?.28:2.45;
        const b=ac.createBuffer(1,R(SR*len),SR),d=b.getChannelData(0),rand=rng('acoustic texture '+key);
        function layer(at,dur,hz,end,gain,noise=false,rise=.008,decay=4,rate=0){
            let phase=0,smooth=0,last=0;
            for(let i=R(at*SR),j=0;i<d.length&&j<dur*SR;i++,j++){
                const age=j/SR,u=age/dur,f=hz+(end-hz)*u;
                let v;
                if(noise){
                    const prev=smooth;
                    smooth+=clamp(f/SR*4.6)*(rand()*2-1-smooth);
                    last+=.11*(prev-last);
                    v=smooth-.61*last;
                }else{phase+=f/SR;v=sin(phase*PI*2);}
                const env=min(1,age/rise,(1-u)*32)*exp(-u*decay)*(rate?.68+.32*cos(rate*age):1);
                d[i]+=v*gain*env;
            }
        }
        const rust=(at,dur,f,v,r=.008,k=4,w=0)=>layer(at,dur,f,.48*f,v,true,r,k,w);
        const ring=(at,dur,f,v,k=6)=>layer(at,dur,f,f*.994,v,false,.003,k);
        const step=(hz,body,high,click)=>{
            layer(.002,.091,hz,hz*.45,body,false,.004,5);
            rust(0,.072,high,click,.002,6);rust(.03,.114,high*.57,click*.64,.011,4);
            rust(.077,.142,high*1.09,click*.32,.018,3);
        };
        switch(key){
        case 'stone':step(330,.53,3100,.51);ring(.015,.071,1030,.14);break;
        case 'wood':step(157,.59,2450,.31);ring(.01,.17,241,.26);ring(.053,.125,416,.13);break;
        case 'sand':step(139,.17,4150,.34);rust(.041,.2,2130,.62,.035,2.8);break;
        case 'soil':step(184,.35,2230,.42);rust(.009,.147,1250,.50,.021,3.1);break;
        case 'gravel':step(171,.34,3200,.46);for(let j=0;j<11;j++)rust(rand()*.14,.02,2500+rand()*1900,.45);break;
        case 'metal':step(247,.42,3800,.35);ring(.01,.24,587,.25);ring(.011,.23,1731,.08);break;
        case 'rug':step(148,.24,823,.29);break;
        case 'wind':rust(0,3.57,980,.38,.74,.74,3.1);rust(.44,3.12,310,.65,.94,.67,2.44);break;
        case 'rain':
            // Water on the paving, with isolated drops falling off the awnings.
            rust(0,3.56,2450,.41,.61,.48);
            rust(.1,3.41,610,.43,.64,.45);
            for(let i=0;i<130;i++){
                const t=.21+3.1*rand();
                rust(t,.011+rand()*.052,1460+rand()*4500,(i%9?.16:.4)*rand(),.001,4);
            }
            break;
        case 'splash':
            rust(0,.12,448,.76,.003,4);rust(.008,.22,2100,.49,.01,3.3);
            for(let i=0;i<9;i++)rust(.04+rand()*.17,.027,1380+rand()*2360,.27,.002,4);
            break;
        case 'wash':rust(0,3.52,370,.89,.77,.74,3.25);rust(.33,2.62,2650,.46,.47,1.98,5);break;
        case 'rush':rust(0,3.54,1550,.47,.66,.83,5.7);for(let j=0;j<36;j++)rust(rand()*3,.27,2650,.10);break;
        case 'wheel':
            rust(.02,3.51,580,.63,.61,1.24,8.4);
            for(let i=0;i<5;i++){const t=.15+i*.68;ring(t,.26,132,.24);rust(t,.53,2130,.41,.09);ring(t+.06,.21,557,.052);}
            break;
        case 'engine':
            layer(0,3.57,62,52,.34,false,.44,.95,31);rust(.03,3.4,680,.51,.36,.51,32);
            layer(.18,3.33,122,104,.07,false,.4,.9,31);break;
        case 'gull':
            for(const t of [0,.62]){
                layer(t,.19,890,1360,.24,false,.079,.3);layer(t+.188,.34,1360,655,.20,false,.005,3.6);
                rust(t,.56,2100,.21,.077);layer(t+.18,.35,2410,1600,.051,false,.04,4);
            }break;
        case 'wing':
            for(let j=0;j<6;j++){const t=j*.138;rust(t,.13,1420,.64,.033,2.6);rust(t+.075,.07,3140,.22);}
            break;
        case 'cicada':
            for(let i=0;i<3;i++){rust(i*.64,.57,4620,.28,.067,1.5,187);layer(i*.64,.42,4450,4560,.041,false,.07,1.2,177);}break;
        case 'frogs':
            for(let j=0;j<4;j++)layer(j*.21,.18,690,435,.22,false,.029,1.7,149);break;
        case 'owl':layer(.02,.48,548,497,.27,false,.066,2.7);layer(.64,.67,509,438,.18,false,.103,2.1);break;
        case 'whistle':layer(.03,1.35,378,360,.18,false,.11,2.3);layer(.03,1.35,546,540,.11,false,.11,2.3);rust(.02,1.59,2160,.24,.21);break;
        case 'canvas':for(let j=0;j<5;j++)rust(rand()*.95,.28+rand()*.21,1780,.63,.05);break;
        case 'drip':for(const t of [0,.96]){rust(t,.1,2650,.23);layer(t,.16,723,1873,.32,false,.006,6);ring(t+.06,.24,851,.12);}break;
        case 'rigging':
            for(let i=0;i<4;i++){const t=i*.29+rand()*.1;rust(t,.26,1120,.42);ring(t,.4,698+rand()*140,.21);ring(t,.38,1570,.092);}
            break;
        case 'chain':case 'chisels':case 'china':case 'press':case 'door':{
            const gap=key==='chain'?.115:key==='chisels'?.31:key==='china'?.19:.39;
            const f={door:114,chain:1109,chisels:751,china:1480,press:266}[key];
            for(let j=0;j<(key==='door'?2:key==='chain'?6:3);j++){
                const t=j*gap+rand()*.045,k=f*(1+rand()*.15);
                rust(t,.16,3320,.41,.002);ring(t,.31,k,.34);ring(t+.002,.39,k*2.26,.15);ring(t+.01,.22,k*3.4,.079);
                if(key==='door'||key==='press')rust(t+.03,.21,650,.81);
            }
            break;}
        case 'murmur':
            for(let i=0;i<13;i++){
                const t=rand()*1.94,f=112+rand()*105,dur=.09+rand()*.33;
                layer(t,dur,f,f*(.8+rand()*.53),.105,false,.051,1.2);
                layer(t,dur,f*3.1,f*3.8,.052,false,.058,1.72);rust(t,dur,1490,.29,.052,1.71);
            }
            break;
        case 'page':rust(0,.29,3020,.58,.043,2.1);rust(.11,.34,1370,.46,.07,2.1);rust(.32,.13,2940,.34);break;
        case 'grit':for(let j=0;j<10;j++)rust(rand()*1.05,.075,2550,.57);break;
        }
        library.set(key,b);return b;
    }
    function release(v,fade=true){
        live.delete(v);
        const now=v.ac.currentTime;
        try{
            if(fade){v.gain.gain.setTargetAtTime(0,now,.012);v.src.stop(now+.055);}
            else v.src.stop();
        }catch(_){}
    }
    function suspend(){
        for(const v of live)release(v,false);
        if(output)output.disconnect();
        output=reverb=busOwner=prior=null;factor=1;emotion='open';
    }
    function init(ac,c,here){
        suspend();
        if(ac!==context){context=ac;library.clear();}
        busOwner=c;place=here;
        output=ac.createGain();output.connect(ac.destination);
        levelGoal=0;output.gain.value=0;
        nextAir=ac.currentTime+.1;nextPoint=ac.currentTime+.67;nextPeople=ac.currentTime+2;nextWeather=ac.currentTime+.29;
        foundUntil=0;lastClue=count(c);lastSteps=c.steps||0;gait=0;passage=false;
        // Two short, filtered, non-feedback early reflections on a shared
        // send. Dry outdoor paths do not reach this bus.
        if(ac.createDelay){
            reverb=ac.createGain();
            for(const [delay,level] of [[.043,.23],[.102,.123]]){
                const tap=ac.createDelay(.13),tone=ac.createBiquadFilter(),amp=ac.createGain();
                tap.delayTime.value=delay;tone.type='lowpass';tone.frequency.value=2000;amp.gain.value=level;
                reverb.connect(tap);tap.connect(tone);tone.connect(amp);amp.connect(output);
            }
        }
    }
    function emit(key,vol,x,y,radius,through=false,ratio=1){
        if(!output||vol<=.0001||live.size>=12)return;
        const ac=context,src=ac.createBufferSource(),gain=ac.createGain(),lp=ac.createBiquadFilter();
        const pan=ac.createStereoPanner?.();
        src.buffer=clip(ac,key);src.playbackRate.value=ratio;
        src.connect(lp);lp.type='lowpass';lp.Q.value=.52;lp.connect(gain);
        if(pan){gain.connect(pan);pan.connect(output);}else gain.connect(output);
        if(reverb&&flat(busOwner))gain.connect(reverb);
        const v={key,vol,x,y,radius,through,ac,src,gain,pan,lp};
        live.add(v);src.onended=()=>live.delete(v);
        placeVoice(v,listener(busOwner),true);src.start();
    }
    const listener=c=>c===Game?c.player:c;
    function placeVoice(v,p,direct=false){
        const dx=v.x-p.x,dy=v.y-p.y,d=hypot(dx,dy),near=clamp(1-d/v.radius);
        if(!near)return release(v);
        const set=(param,value)=>{if(direct)param.value=value;else param.setTargetAtTime(value,v.ac.currentTime,.052);};
        // Smooth, distance-dependent loss of high frequencies, especially
        // through a closed exterior door.
        set(v.gain.gain,v.vol*near*sqrt(near)*(v.through?.44:1));
        set(v.lp.frequency,v.through?360+320*near:1050+7400*near*near);
        if(v.pan)set(v.pan.pan,.88*dx/hypot(dx,74+abs(dy)*.43));
    }
    function surface(c,n,p,site){
        if(cave(n,c))return 'stone';
        if(flat(c)){
            if(c.inset)return 'wood';
            const name=c===Game?c.map.key:c.room;
            if(/tram|train|depot|ENGINE|WORKSHOP/.test(name))return 'metal';
            if(/hotel|library|books|TENT|HOME/.test(name))return 'rug';
            if(/yacht|boat|launch|pier|dock|ISLAND|HOTEL/.test(name)||site?.kind==='boat')return 'wood';
            return 'stone';
        }
        if(c===Game){
            const t=c.map.camp?.get(F(p.x/32),F((p.y-2)/32));
            if(t===T.QUAY||t===T.PAVE||t===T.STONE)return 'stone';
            if(t===T.GRAVEL||t===T.ROCK)return 'gravel';
            if(t===T.RAIL)return 'metal';
            if(t===T.ROAD||t===T.YARD)return 'soil';
            return 'sand';
        }
        if(n===3)return abs(c.y-800)<35||abs(c.y-1710)<35?'metal':'stone';
        if(c.y>=1106&&c.y<1244)return [9,13,14].includes(c.ch)?'stone':'wood';
        if(site?.kind==='station'||site?.kind==='temple')return 'stone';
        return profiles[n]?.[2]||'sand';
    }
    function count(c){
        if(c===Game)return Game.journal?.length||0;
        return (c.notes?.length||0)+(c.gallery?.length||0)+(c.local?.found?.length||0)+(c.f?.ch3_story?.length||0)+(c.f?.ch2_story?.length||0);
    }
    function frame(ac){
        const mode=Game.state,c=mode==='voyage'?Voyage.currentGame:mode==='alex'?Alex.current:mode==='cairo'?Cairo.current:mode==='play'&&Game.map?Game:null;
        if(!ac||!c||!focused||document.hidden||!ac.createBufferSource||Game.fade||
            (c===Game?(Menu.open||WorldMap.open||Phone.open||Picture.open||EndCard.open||GizaVigil.playing()):c.show||c.hold||c.credits||c.game?.paused)){
            if(output)suspend();
            factor=c?.show||Menu.open ? .32 : 1;
            return;
        }
        const p=listener(c),n=index(c===Game?'start':mode,c),pr=profiles[n];
        if(!pr||!Number.isFinite(p.x)||!Number.isFinite(p.y)){if(output)suspend();return;}
        const indoor=flat(c),isCave=cave(n,c),now=ac.currentTime;
        const here=[n,c===Game?c.map.key:c.room,c.inset].join('/');
        const moving=c.trip||c.ride||c.film||c.banner||c===Game&&area().giza&&GizaTransit.riding();
        const speech=c===Game?Dlg.active:!!c.dialog;
        const activity=c===Game?Mini.cur?.kind:c.activity?.kind||c.mode||c.game?.kind;
        const danger=['stealth','storm','chase','dive','climb','rescue','tomb'].includes(activity)||
            c.watch?.danger>0||c===Game&&area().giza&&sflag('night_alert')>0;
        if(!output||context!==ac||busOwner!==c)init(ac,c,here);
        if(here!==place){
            for(const v of live)release(v);
            prior=null;place=here;nextAir=now+.18;nextPoint=now+.47;nextPeople=now+1.94;gait=0;
            if(Sfx.on&&Game.set.volume&&c!==Game)emit('door',.064,p.x-17,p.y,156);
        }
        const total=count(c);
        if(total>lastClue){
            foundUntil=now+2.2;
            if(Sfx.on&&Game.set.volume)emit('page',.062,p.x+21,p.y-4,173);
        }
        lastClue=total;
        // The existing arrangement stays on its own clock. A short duck
        // leaves room for discovery, speech or the onset of a timed event.
        emotion=speech?'talk':danger?'danger':now<foundUntil?'find':activity?'task':moving?'travel':'open';
        factor=({talk:.57,danger:.89,find:.44,task:.59,travel:.91,open:1})[emotion];
        if(mode==='voyage')factor*=.74;
        if(!Sfx.on||Game.set.volume<=0){
            if(levelGoal){
                output.gain.cancelScheduledValues?.(now);output.gain.value=0;levelGoal=0;
            }
            for(const v of live)release(v,false);
            prior=null;lastSteps=c.steps;return;
        }
        const desired=Game.set.volume*(speech?.34:activity?.25:1);
        if(levelGoal!==desired){
            levelGoal=desired;output.gain.setTargetAtTime(desired,now,.034);
        }
        if(reverb)reverb.gain.value=isCave?1.42:indoor?.67:0;
        for(const v of live)placeVoice(v,p);
        if((c.ride||c.trip)&&!passage)emit(n===14?'chain':'engine',.13,p.x+8,p.y,520);
        passage=!!moving;
        if(moving||speech||activity){prior=null;lastSteps=c.steps;return;}
        const sky=typeof Passage!=='undefined'&&!isCave&&DepthFX.level()?Passage.sky(c):null;
        if(sky&&now>=nextWeather){
            nextWeather=now+.6;
            const rain=sky.rain>.12;
            if(rain||sky.sand>.23&&n!=='archaeologist'){
                const power=rain?sky.rain:sky.sand;
                emit(rain?'rain':'wind',power*(rain?.148:.092),p.x+sin(now*.52)*87,p.y-33,574,indoor,.96+.045*sin(now*.47));
                nextWeather=now+2.59;
            }
        }
        let closest,dist=Infinity;
        if(!indoor){
            for(const e of (c===Game?c.map.places:c.places)||[]){
                const d=hypot(e.x-p.x,e.y-p.y);
                if(d<dist){dist=d;closest=e;}
            }
        }else if(c!==Game)closest=c.places?.find(v=>v.id===c.room);
        // Giza and Cairo already have close-miked footsteps. The other
        // openings derive foot plants from displacement, including diagonals.
        if(n!==2&&n!=='archaeologist'){
            const d=prior?hypot(prior.x-p.x,prior.y-p.y):0;
            if(d>19||d===0)gait=0;else gait+=d;
            const contact=c===Game?gait>21:c.steps!==lastSteps&&!!c.speed;
            if(contact){
                gait=0;side=-side;
                const loud=p.low||Game.keys.sneak ? .013 : p.speed===2||Game.keys.run ? .094:.068;
                const damp=!indoor&&sky?.wet>.5&&side===1;
                emit(damp?'splash':surface(c,n,p,dist>123&&!indoor?null:closest),loud,p.x+side*7,p.y,138,false,.949+random()*.109);
            }
        }
        prior={x:p.x,y:p.y};lastSteps=c.steps;
        if(n==='archaeologist'||n===2){
            // Existing street scenes remain the principal sources. Reserve
            // this pass for actual early reflections in enclosed rooms.
            if(!indoor)return;
        }
        if(now>=nextAir){
            const nearBank=typeof n==='number'&&n>=4&&!dry(n)&&abs(c.y-1175)<213;
            const harbor=n===3&&c.y<625;
            const key=isCave?'drip':nearBank||harbor?'wash':pr[0];
            if(indoor)emit(key,.088,c===Game?c.map.exit?.x||p.x:240,c===Game?c.map.exit?.y||p.y:257,431,true);
            else if(isCave)emit('drip',.074,p.x+sin(now)*108,p.y-66,306,false,.88+random()*.24);
            else if(n!==3||harbor)emit(key,.113,p.x+sin(now*.61)*94,nearBank?1175:harbor?198:p.y-64,512,false,.92+random()*.15);
            nextAir=now+(isCave?4.1+random()*2:2.77+random()*.62);
        }
        if(now>=nextPoint){
            const key=indoor?c.inset?'press':detail[c.room]||detail[closest?.kind]||'page':isCave?'chain':
                dist<212?detail[closest.id]||detail[closest.kind]||pr[1]:late(clock(c))?pr[3]:pr[1];
            if(!indoor&&dist<212)emit(key,.077,closest.x+54,closest.y+8,359,false,.9+random()*.19);
            else if(indoor)emit(key,.054,p.x-59,p.y-35,317,false,.9+random()*.23);
            else emit(key,.052,p.x+cos(now)*135,p.y-74,398,false,.91+random()*.18);
            nextPoint=now+5.36+random()*6.3;
        }
        if(now>=nextPeople&&!indoor&&!isCave&&dist<155){
            if(n!==3||!late(clock(c)))emit('murmur',.053,closest.x+72,closest.y+33,189,false,.97+random()*.15);
            nextPeople=now+7.8+random()*6.5;
        }
    }
    function score(){return factor;}
    function mix(track){
        if(emotion==='danger')return track==='drum'?1.18:track==='lead'?.68:track==='bass'?1.15:.85;
        if(emotion==='talk'||emotion==='find')return track==='drum'?.48:track==='lead'?.63:1;
        return 1;
    }
    function roadMusic(c){
        if(!c)return null;
        if(c.credits)return 'title';
        if(c.game?.kind==='echo')return null;
        if(c.ch===14&&c.f.descended||['dive','stealth','keys'].includes(c.game?.kind))return 'shaft';
        if(c.room)return 'room';
        if(late(clock(c)))return 'night';
        return [10,11,12].includes(c.ch)?'alex':c.ch===9||page(c)===113?'cairo':'camp';
    }
    window.addEventListener('blur',()=>{focused=false;suspend();});
    window.addEventListener('focus',()=>{focused=true;});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
    return {scene,prop,traffic,shore,mirror,streamer,frame,suspend,score,mix,roadMusic};
})();
