// Two long crossings. All coordinates are anchored to CairoAtlas. The water,
// stonework and bridge spans repeat on small tiles rather than a full city canvas.
const CairoNile=(()=>{
    const {round,floor,abs,sin,cos,min,max}=Math;
    const ink='#192138',steel='#335663',iron='#294057',gold='#efb75f',ivory='#ffebad',
        stone='#c08a60',rust='#804d3e',mint='#73c9b0',sky='#cff7ed';
    const tiles=new Map(), wh=288;
    function tile(key,w,h,paint){
        if(!tiles.has(key)){
            const [cv,g]=mk(w,h);
            paint(pa(g),rng('Nile '+key));
            tiles.set(key,cv);
        }
        return tiles.get(key);
    }
    function spanWidth(){return (CairoAtlas.right-CairoAtlas.left+20)/3;}
    function ripple(a,x,y,w,c){
        a.hl(x,y,w,c).hl(x+w*.6,y+1,w*.7,c).hl(x+w*.9,y+3,w*.3,c);
    }
    function water(k){
        const w=spanWidth();
        return tile('river'+k,w,wh,(a,r)=>{
            for(let x=0;x<w;x++){
                const bank=min(k*w+x,(3-k)*w-x);
                const v=min(1,max(0,(bank-10)/146));
                a.vl(x,0,wh,mix('#164257','#288886',v));
            }
            for(let j=0;j<165;j++){
                const x=r()*w,y=r()*wh,c=r()<.5?'#8bcdc424':'#2038591a';
                for(let i=0;i<4;i++)ripple(a,x+8*sin(i*1.8+j),y+i*3,r()*24+4,c);
            }
            for(let i=0;i<1030;i++){
                const x=r()*w,y=r()*wh;
                a.hl(x,y,r()*13+1,r()<.5?'#7bd3c733':'#121d4c30');
                if(!(i%7))a.hl(x+2,y+2,r()*5+2,'#d5ffcb4a');
            }
        });
    }
    function shore(){
        return tile('quay',53,wh,(a,r)=>{
            a.r(0,0,13,wh,ink).r(0,0,11,wh,'#dcab74').vl(2,0,wh,ivory);
            for(let y=0;y<wh;y+=18){
                a.hl(0,y,12,'#885a42').hl(1,y+1,9,'#fff5ca')
                 .r(6,y+3,5,7,ink).r(7,y+3,3,5,steel).hl(7,y+3,3,gold);
                if(!(y%72)){
                    a.r(3,y,14,14,ink).r(4,y+1,12,10,stone)
                      .r(4,y+1,12,6,ivory).r(6,y+2,8,3,'#ffdb8e');
                    a.r(13,y+8,11,7,'#16223777').hl(17,y+4,7,mint);
                }
            }
            a.vl(8,0,wh,ink).vl(9,0,wh,gold);
            for(let i=0;i<61;i++)a.hl(14+r()*20,r()*wh,4+r()*9,i%2?'#1735456b':'#79bdb2a8');
            for(let i=0;i<26;i++){
                const x=16+r()*14,y=r()*45+158;
                a.ell(x,y,6,2,'#15293d').ell(x,y-1,5,2,'#487531').hl(x-3,y-2,5,'#95c254');
                if(i%6===0)a.ell(x,y-4,2,2,'#ec7f80').px(x,y-5,ivory);
            }
        });
    }
    // Landings sit below the towpath. A ladder leads down to the moored boats.
    function landing(){
        return tile('jetty',96,59,a=>{
            a.r(4,28,90,19,'#0f243f77').r(6,13,76,26,ink);
            for(let x=9;x<=76;x+=6)a.r(x,14,5,21,'#bd7651').vl(x,14,18,'#f5a65e');
            for(const x of [7,34,59,81])for(const y of [18,38])
                a.r(x-3,y-10,7,15,ink).r(x-2,y-9,4,12,rust).hl(x-2,y-9,5,ivory);
            a.r(18,12,10,10,rust).hl(18,12,10,gold).r(23,24,9,7,'#85463e');
            a.line(34,13,57,2,ivory).line(57,2,72,13,ivory).ell(66,32,4,2,ink).hl(64,29,4,ivory);
        });
    }
    function lantern(a,x,y,modern){
        a.r(x-2,y-33,5,33,ink).vl(x-1,y-32,29,modern?mint:gold)
         .r(x-4,y-10,9,10,ink).hl(x-4,y-10,9,stone);
        if(modern){
            a.r(x-8,y-37,17,5,iron).hl(x-8,y-37,17,sky).r(x-6,y-34,13,3,ivory);
        }else{
            for(const dx of [-7,7]){
                a.line(x,y-24,x+dx,y-29,gold);
                a.r(x+dx-3,y-37,7,9,ink).r(x+dx-2,y-36,5,7,gold)
                    .r(x+dx-1,y-36,2,6,ivory).hl(x+dx-4,y-37,9,gold);
            }
            a.vl(x,y-42,12,gold).ell(x,y-41,2,2,ivory);
        }
    }
    function cables(a,m,y){
        // The paired stays run to a reinforced concrete needle.
        for(const sign of [-1,1])for(let j=0;j<6;j++){
            const x=m+sign*(33+27*j),u=y-80-11*j;
            a.line(x,y,m,u,'#132f47').line(x-1,y,m-1,u,'#96c7bb').line(x+1,y,m+1,u,ivory);
            a.r(x-3,y-5,7,6,iron).hl(x-3,y-5,6,gold);
        }
        a.poly([[m-18,y],[m-5,y-150],[m+5,y-150],[m+18,y]],ink)
            .poly([[m-16,y],[m-4,y-148],[m+4,y-148],[m+16,y]],'#79a7ac')
            .poly([[m-16,y],[m-4,y-148],[m,y-148],[m-8,y]],'#f7e3b7')
            .poly([[m+8,y],[m+2,y-134],[m+4,y-130],[m+15,y]],steel);
        a.r(m-6,y-150,13,5,ink).hl(m-5,y-149,11,ivory).vl(m,y-159,10,ink)
         .r(m-2,y-159,5,3,'#ed5444').px(m,y-159,ivory);
        for(let i=0;i<4;i++)a.hl(m-7-i*2,y-112+i*25,14+i*4,iron);
        a.r(m-20,y-8,41,10,ink).r(m-19,y-7,39,5,'#7da5a8').hl(m-18,y-7,35,ivory);
    }
    function lattice(a,w,m,y){
        function curve(x){return y-10-round(81*(1-((x-m)/m)**2));}
        for(let i=0;i<14;i++){
            const x=i*26,yy=curve(x);
            a.r(x,yy,3,y-yy,iron).vl(x+1,yy,y-yy,mint)
              .line(x,y,x+26,curve(x+26),ink).line(x+1,y,x+27,curve(x+26),steel)
              .line(x,yy,x+26,y,'#27606b').line(x+1,yy,x+27,y,'#397884');
        }
        for(let x=0;x<w;x++){
            const u=curve(x);
            a.vl(x,u-4,8,ink).vl(x,u-3,3,'#407577').px(x,u-3,mint).px(x,u+2,stone);
            if(x%13===0)a.px(x,u-1,ivory);
        }
        for(const x of [8,w-8]){
            a.r(x-7,y-40,14,39,ink).r(x-6,y-37,12,36,stone).r(x-4,y-34,6,30,rust)
                .vl(x-6,y-36,29,ivory).hl(x-7,y-38,14,gold).ell(x,y-44,5,6,ink).ell(x-1,y-45,4,5,gold).px(x-3,y-46,ivory);
        }
    }
    function bridge(modern){
        const w=spanWidth(),m=w>>1,y=230;
        return tile('span'+modern,w,350,(a,r)=>{
            const trim=modern?mint:gold,kerb=modern?'#759699':'#ac684c';
            for(let i=0;i<6;i++)a.r(0,y+62+7*i,w,7,['#101935dd','#111731ad','#0917358b','#13214164','#1c1c491f','#112a460d'][i]);
            for(const x of [12,w-12]){
                a.r(x-11,y+60,22,33,ink).r(x-10,y+65,20,24,iron)
                  .vl(x-10,y+68,17,kerb).hl(x-10,y+89,18,'#558487');
                for(let i=0;i<16;i++)a.hl(x+r()*20-16,y+94+r()*10,r()*13+1,i%3?mint:'#154266');
            }
            a.r(0,y+51,w,21,ink).r(0,y+55,w,14,iron).hl(0,y+60,w,'#102336')
              .hl(0,y+65,w,kerb).hl(0,y+69,w,'#232140');
            for(let i=0;i<w;i+=14)a.r(i+3,y+56,4,10,ink).vl(i+3,y+57,8,steel).px(i+3,y+64,trim);
            if(modern)cables(a,m,y-54);else lattice(a,w,m,y-54);
            a.r(0,y-54,w,108,ink).r(0,y-52,w,104,kerb).r(0,y-46,w,92,modern?'#58616d':'#68616a');
            for(const v of [-37,-16,10,30])a.r(0,y+v,w,6,'#16162b2c');
            for(let i=0;i<760;i++)a.hl(r()*w,y-46+r()*92,r()*8,r()<.5?'#efd2b431':'#19122733');
            for(let i=0;i<w;i+=52)a.r(i+9,y-1,28,2,'#e6c691');
            for(const x of [0,w-2])a.vl(x,y-46,92,'#26263b').vl(x+1,y-46,92,'#90837f');
            for(const v of [y-49,y+54]){
                a.hl(0,v-2,w,ivory);
                for(let x=0;x<w;x+=7)a.vl(x,v-14,12,ink).vl(x+1,v-14,12,kerb);
                a.r(0,v-16,w,3,ink).hl(0,v-16,w,trim);
                for(let x=0;x<w;x+=52)a.r(x,v-18,6,18,ink).r(x+1,v-17,3,15,kerb).hl(x,v-18,6,ivory);
            }
            for(const x of [52,156,260])lantern(a,x,y-54,modern);
            a.hl(0,y+47,w,trim);
        });
    }
    function felucca(n){
        return tile('sail'+n,126,137,a=>{
            const trim=['#ae4938','#2a8993','#cf8136'][n];
            a.ell(64,98,52,7,'#11244499');
            for(let i=0;i<20;i++) {
                const u=15+Math.sin(i*3)*6+i*3;
                a.hl(u,104+i,94-4*i,i%3?'#ffc29141':'#edd3a25a');
            }
            a.poly([[10,85],[108,83],[119,78],[109,93],[98,98],[24,98]],ink)
              .poly([[13,86],[109,84],[115,82],[107,91],[26,94]],'#f2dca5')
              .hl(27,94,73,trim).hl(29,95,69,'#ecac5c');
            a.vl(66,22,65,'#452c34').vl(67,22,65,'#d49152')
              .line(14,86,90,6,ink).line(91,7,115,82,'#c19666');
            a.poly([[20,78],[88,8],[85,45],[94,77],[69,71],[43,73]],'#dbab71')
              .poly([[23,76],[86,12],[79,42],[84,68],[57,65]],'#fff1c3')
              .poly([[25,76],[71,33],[65,61]],'#fff8e5')
              .line(19,75,90,6,'#775142').line(19,74,90,5,'#f4bd77')
              .poly([[89,6],[70,7],[74,4],[69,3],[90,3]],trim);
            a.r(37,78,24,7,'#805531').r(35,75,28,4,trim).hl(36,75,26,'#ffcc79');
            a.r(92,77,6,8,'#2d4658').r(93,73,4,5,'#bd7150').hl(92,73,6,'#fff3bc');
            for(let i=30;i<100;i+=10) a.r(i,87,6,3,trim).hl(i+1,87,4,'#ffa848');
            for(let i=0;i<13;i++) {
                a.hl(8+hash2(i,n)*29,98+hash2(i,3)*5,3+hash2(i,1)*9,'#9accc4');
                a.hl(85+hash2(i,3)*29,93+hash2(i,n)*7,2+hash2(i,1)*7,'#b6dfce');
            }
        });
    }
    function ferry(){
        return tile('ferry',126,137,a=>{
            a.ell(63,97,58,6,'#1b2b4f8f');
            for(let j=0;j<15;j++)a.hl(8+j*2+sin(j*3)*6,104+j,96-4*j,j%3?'#e699623a':'#e7755125');
            a.poly([[5,79],[123,74],[111,94],[97,99],[19,98]],ink)
             .poly([[8,80],[118,76],[108,91],[19,94]],'#faf1cf')
             .poly([[13,88],[110,85],[106,91],[19,95]],'#b33f38')
             .hl(19,93,87,gold).r(17,52,73,28,ink)
             .r(18,54,71,24,'#f8d49b').r(71,43,23,28,ink)
             .r(73,44,19,30,'#fff1c0').r(76,46,15,9,iron)
             .vl(84,46,9,stone).hl(70,42,27,rust).r(15,51,56,5,'#ec754a')
             .hl(16,51,54,ivory).r(27,33,9,18,ink).r(28,39,7,11,'#d46339')
             .r(39,39,8,12,ink).r(40,43,6,7,steel).vl(82,26,2,ivory)
             .vl(82,24,18,iron).hl(77,29,11,ivory).px(82,23,gold);
            for(let x=21;x<81;x+=10)a.r(x,59,8,12,ink).r(x+1,60,6,10,steel).hl(x+1,60,6,'#81cdca');
            for(let x=26;x<110;x+=19)a.ell(x,83,4,5,ink).ell(x,83,2,2,ivory);
            a.line(93,69,116,64,iron).vl(108,66,9,iron).r(112,62,4,3,gold);
        });
    }
    // A moving hull and its reflection share the same pixel art. The wake
    // breaks the reflection into narrow, differently displaced fragments.
    function mirror(n,phase){
        return tile('mirror'+n+'-'+phase,136,57,a=>{
            const sprite=n===3?ferry():felucca(n);
            for(let i=0;i<55;i+=2){
                const shift=round((1+i*.075)*sin(i*1.33+phase*Math.PI/4));
                a.g.globalAlpha=(1-i/60)*(i%6===0 ? .42 : .25);
                a.g.drawImage(sprite,0,94-round(i*1.6),126,2,5+shift,i,126,i%4===0?1:2);
            }
        });
    }
    function gild(g,cx,cy,t,hour){
        const a=pa(g),{left,right}=CairoAtlas;
        const sky=CairoAir.sample(Cairo.current||{time:hour*60,x:cx+Game.VW/2});
        const gold=sky.golden,day=sky.daylight,night=1-day;
        const x0=max(cx,left),x1=min(cx+Game.VW,right);
        if(x0>=x1)return;
        g.save();
        g.beginPath();g.rect(x0,cy,x1-x0,Game.VH);g.clip();
        const mid=(left+right)/2,x=round(mid+285*cos((hour-6)*Math.PI/12));
        if(gold>.01){
            // The projection of the sky moves from east to west by evening.
            const grad=g.createLinearGradient(x-540,0,x+540,0);
            const color=sky.dawn?'#ecac8c':'#fa824a';
            grad.addColorStop(0,'#73529c56');grad.addColorStop(.24,color+'58');
            grad.addColorStop(.45,color+'ac');grad.addColorStop(.5,'#ffe09fb0');
            grad.addColorStop(.55,color+'ac');grad.addColorStop(.76,color+'58');
            grad.addColorStop(1,'#73529c56');
            g.globalAlpha=gold*(1-.65*sky.storm);
            g.fillStyle=grad;g.fillRect(x0,cy,x1-x0,Game.VH);
        }
        if(day>.01&&x0<x+230&&x1>x-230){
            g.globalAlpha=(.25+.74*gold)*day*(1-.76*sky.storm);
            const palette=['#fff7bb','#ffce6d','#ff926c'].map((h,i)=>mix('#e8ffde',h,min(1,3*gold))+['da','cf','90'][i]);
            for(let j=floor(cy/3)-1;j<=(cy+Game.VH)/3+1;j++){
                // Broken, fine sun track. Random offsets stay anchored in
                // water coordinates when the camera or viewport changes.
                const y=j*3+round(sin(j+t));
                const u=x+21*sin(j*.13+t*.66)+6*sin(j+t*2);
                for(let k=0;k<3;k++){
                    const seed=j*3+k,z=(hash2(seed,81)-.5)*(72+117*k);
                    const dx=round(u+z+sin(t*1.2+j*.4+k)*11);
                    const width=round((11+12*hash2(seed,56))*(1+.62*cos(t*1.9+seed)));
                    a.hl(dx,y,width,palette[k]);
                    if(!k&&j%12===0){
                        const r=round(1.6+1.4*cos(j*7+t*1.6));
                        a.vl(dx+4,y-r,2*r+1,'#fff6cc').hl(dx-2,y,13,'#ffffed');
                    }
                }
            }
        }
        if(night>.02){
            // Reflected shop lights hug the two banks, behind the jetties.
            for(const side of [-1,1]){
                const u=side<0?left+45:right-66;
                if(x0>u+90||x1<u-70)continue;
                for(let i=floor(cy/140);i<=floor((cy+Game.VH)/140);i++){
                    const color=(i+(side===1?1:0))%2?'#ffaa55':'#71ffe6';
                    const base=i*140+13;
                    for(let j=0;j<31;j++){
                        const s=sin(j*.15+i+t);
                        g.globalAlpha=night*(.56-.014*j);
                        const offset=round(s*10+27*hash2(i,j)+10*sin(j+t*2));
                        a.hl(u+side*offset,base+j*3,5+13*hash2(i+1,j),j%6?color:'#fffadb');
                    }
                }
            }
        }
        g.restore();
    }
    function boat(g,x,y,t,n,dir,lit){
        if(lit){
            glow(g,x+dir*44,y-14,16,1,'#ffae4d');return;
        }
        g.save();g.translate(x,y);g.scale(dir,1);
        const a=pa(g);
        for(let j=0;t!==null&&j<21;j++){
            const k=(j*7+t*28)%62;
            a.hl(-51-k,j%2?-9-k*.14:k*.13,3+j%7,'#a9e7d2a0');
        }
        g.drawImage(mirror(n,floor(t*5)%8),-67,2);
        g.drawImage(n===3?ferry():felucca(n),-62,-97);
        g.restore();
    }
    function traffic(g,cx,cy,t,lit){
        const {left,right,bridges}=CairoAtlas;
        // Each reach has its own beat. Turn on approach to the quay.
        const lo=max(0,floor((cy-120)/wh)),hi=floor((cy+Game.VH+160)/wh);
        for(let i=lo;i<=hi;i++){
            const base=i*wh+117, crossing=bridges.includes(i*wh);
            if(bridges.includes((i+1)*wh))continue;
            // Keep both turns clear of the moorings and hulls below the bridge shadow.
            const y=round(crossing?i*wh+151+sin(i+t)*2:base+sin(i+t*.12)*12);
            const u=t*(crossing||i%3===0 ? .091 : .054)+i*2.2;
            const x=round((left+right)/2+(right-left-(crossing?482:355))*sin(u)/2);
            if(x<cx-130||x>cx+Game.VW+130)continue;
            boat(g,x,y,t,crossing?3:i%4,cos(u)<0?-1:1,lit);
        }
        // Small sailing skiffs moored off the bridge approaches.
        for(const y of bridges)for(const side of [-1,1]){
            const v=y+(side<0?-127:168);
            if(v<cy-50||v>cy+Game.VH+100)continue;
            for(const bank of [-1,1]){
                const x=bank<0?left+113:right-113;
                if(x>=cx-68&&x<=cx+Game.VW+68)
                    boat(g,x,v+round(sin(t*1.8)),null,side<0?1:2,-bank,lit);
            }
        }
    }
    const limited=t=>Game.set.motion?18:t;
    function draw(g,cx,cy,t,hour){
        const {left,right,bridges}=CairoAtlas,w=spanWidth(),x=left-10;
        if(cx>right+10||cx+Game.VW<x)return;
        const a=pa(g);t=limited(t);
        const top=max(0,floor(cy/wh)),bottom=floor((cy+Game.VH)/wh);
        for(let k=0;k<3;k++){
            const u=x+k*w;
            if(u>cx+Game.VW||u+w<cx)continue;
            for(let j=top;j<=bottom;j++){
                const v=j*wh;
                g.drawImage(water(k),u,v);
                for(let i=0;i<104;i++){
                    const seed=i+j*157,xx=u+hash2(seed,k+15)*(w-15),yy=v+hash2(seed,42)*wh;
                    if(yy<cy-4||yy>cy+Game.VH+2||xx<cx-18||xx>cx+Game.VW+4)continue;
                    const n=sin(seed*.28+t*1.4);
                    a.hl(xx+5*n,yy+sin(t+i),3+6*(1+n),i%7?'#87dcc888':'#ffefb6a8');
                    if(i%13===0&&n>.35){
                        g.globalAlpha=(n-.35)*1.45;
                        a.vl(xx+9,yy-2,5,ivory).hl(xx+5,yy,8,ivory);
                        g.globalAlpha=1;
                    }
                }
            }
        }
        gild(g,cx,cy,t,hour);
        // The far truss, deck and balustrade arrive in the water before
        // the moorings and traffic, so a boat breaks their reflection.
        if(typeof Glass!=='undefined'&&DepthFX.level())bridges.forEach((y,i)=>{
            if(y+73>cy+Game.VH||y+193<cy)return;
            for(let k=0;k<3;k++){
                const u=x+k*w;
                if(u<=cx+Game.VW&&u+w>=cx)
                    Glass.ripple(g,bridge(i===0),u,y+72,302,114,t,.6,2.25);
            }
        });
        for(const bank of [-1,1]){
            const u=bank<0?x:right+10;
            if(u<cx-100||u>cx+Game.VW+100)continue;
            g.save();g.translate(u,0);g.scale(-bank,1);
            for(let j=max(0,top-1);j<=bottom;j++){
                g.drawImage(shore(),0,j*wh);
                if((j%4===1)&&!bridges.some(v=>abs(v-j*wh)<180))
                    g.drawImage(landing(),0,j*wh+29);
            }
            g.restore();
        }
        // Reflections sit behind the hulls and are graded with the water at dusk.
        const night=darkness(hour);
        if(night){
            g.save();g.globalAlpha=night;g.globalCompositeOperation='lighter';
            bridges.forEach((y,i)=>{
                if(y+75>cy+Game.VH||y+143<cy)return;
                for(let k=0;k<3;k++)for(const dx of [52,156,260]){
                    const u=x+k*w+dx;
                    if(u<cx-24||u>cx+Game.VW+24)continue;
                    const hue=i===0?'#77c4ff':'#ff9e44';
                    g.drawImage(reflections(hue,(floor(t*5)+u)%12),u-20,y+75);
                }
            });
            g.restore();
        }
        traffic(g,cx,cy,t,false);
        bridges.forEach((y,i)=>{
            if(y<cy-120||y>cy+Game.VH+230)return;
            for(let k=0;k<3;k++){
                const u=x+k*w;
                if(u<=cx+Game.VW&&u+w>=cx)g.drawImage(bridge(i===0),u,y-230);
            }
        });
    }
    function glow(g,x,y,r,ratio,color){
        const cv=tile('light'+r+color,2*r,2*r,a=>{
            const grad=a.g.createRadialGradient(r,r,0,r,r,r);
            grad.addColorStop(0,color+'da');grad.addColorStop(.44,color+'56');grad.addColorStop(1,color+'00');
            a.r(0,0,r*2,r*2,grad);
        });
        g.drawImage(cv,round(x-r),round(y-r*ratio),2*r,round(2*r*ratio));
    }
    // A 12-frame loop shared between lamps, offset in time along the span.
    function reflections(hue,phase){
        return tile('reflections'+hue+phase,44,68,a=>{
            for(let j=0;j<34;j++){
                const x=8+sin(phase*Math.PI/6+j)*7+hash2(42,j)*14;
                a.hl(x,j*2,2+hash2(54,j)*14,j%3?hue+'b0':'#fffbb6af');
            }
        });
    }
    function darkness(hour){return min(1,max(0,(abs(hour-12.25)-5.45)/1.6));}
    function light(g,cx,cy,t,hour){
        const {left,right,bridges}=CairoAtlas;
        const night=darkness(hour);
        if(!night||cx>right+35||cx+Game.VW<left-35)return;
        t=limited(t);
        g.save();g.globalAlpha=night*.84;g.globalCompositeOperation='lighter';
        traffic(g,cx,cy,t,true);
        const a=pa(g),w=spanWidth();
        bridges.forEach((y,i)=>{
            if(y<cy-160||y>cy+Game.VH+234)return;
            const hue=i===0?'#77c4ff':'#ff9e44';
            for(let k=0;k<3;k++){
                const u=left-10+k*w;
                if(u>cx+Game.VW+30||u+w<cx-30)continue;
                if(i===0){
                    glow(g,u+w/2,y-213,12,1,'#ff4239');
                    glow(g,u+w/2,y-81,40,1,hue);
                }else{
                    for(let j=13;j<w;j+=26){
                        const b=y-66-round(81*(1-((j-w/2)/(w/2))**2));
                        a.r(u+j,b,2,2,ivory);glow(g,u+j,b,9,1,hue);
                    }
                }
                for(const dx of [52,156,260]){
                    const x=u+dx;
                    if(x<cx-65||x>cx+Game.VW+65)continue;
                    glow(g,x,y-50,64,.72,hue);glow(g,x,y-88,27,1,hue);glow(g,x,y-88,9,1,ivory);
                    a.hl(x-5,y+40,11,ivory);
                }
            }
        });
        g.restore();
    }
    return {draw,light};
})();
