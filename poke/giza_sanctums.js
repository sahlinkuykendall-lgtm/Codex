// The three descents share a seam of stone. The last one is underwater.
// The floor decoration sits behind all actors and follows the original walkable ledge.
const GizaSanctums=(()=>{
    const {round,sin,cos,PI}=Math;
    const ink='#211b32',bronze='#864636',ochre='#d08a4c',gold='#ffc76d',milk='#fff0b5',
        blue='#214562',sea='#368d94',glass='#7fdaca',wine='#a93e37',limestone='#e1b17e';
    function diamond(a,x,y,w,h,c){
        for(let j=-h;j<=h;j++){
            const k=round(w*(1-Math.abs(j)/h));
            a.hl(x-k,y+j,2*k+1,c);
        }
    }
    function halo(a,x,y,rx,ry,c){
        const g=a.g;
        g.save();g.translate(x,y);g.scale(rx,ry);
        const h=g.createRadialGradient(0,0,0,0,0,1);
        h.addColorStop(0,c);h.addColorStop(1,c.slice(0,7)+'00');
        g.fillStyle=h;g.fillRect(-1,-1,2,2);g.restore();
    }
    // Ropes of different ages, in the fixed background. One has been replaced.
    function rope(a,x1,y1,x2,y2,dip,newer=false){
        const n=Math.max(Math.abs(x1-x2),Math.abs(y1-y2),dip)*2;
        for(let j=0;j<=n;j++){
            const t=j/n,x=round(x1+(x2-x1)*t),y=round(y1+(y2-y1)*t+4*dip*t*(1-t));
            a.vl(x,y+1,2,'#1a10269c').px(x,y,j%6<2?bronze:newer?gold:'#cb9a68');
        }
    }
    function gravel(a,x,y,w,h,n,r){
        for(let i=0;i<n;i++){
            const u=round(x+(r()-.5)*w),v=round(y+(r()-.5)*h),k=1+Math.floor(4*r()**3);
            a.hl(u,v+1,k+2,'#29132a77').hl(u,v,k+1,'#734338').hl(u,v-1,k,limestone);
            if(k>2)a.hl(u+1,v-2,k-1,'#ffe3a7');
        }
    }
    // An architectural rhythm that repeats at each depth, from worksite to tomb.
    function column(a,x){
        a.r(x+1,6,17,44,'#3b2330').r(x,7,16,42,'#925744')
            .r(x+1,8,12,40,limestone).vl(x+1,9,39,milk).vl(x+12,10,38,ochre);
        for(const y of [6,47]){
            a.r(x-3,y,22,5,ink).r(x-2,y,20,3,ochre).hl(x-2,y,20,gold);
            for(let i=0;i<5;i++)a.hl(x-1+i*4,y+2,3,i%2?blue:wine);
        }
        a.r(x+3,12,8,33,blue).r(x+4,13,6,31,sea);
        for(const y of [17,25,33,41]){
            diamond(a,x+7,y,3,4,ink);diamond(a,x+7,y,2,3,gold);a.vl(x+7,y-1,3,wine);
        }
    }
    function ladder(a,e){
        const p=pa(e.spr.c.getContext('2d'));
        a.r(e.x-4,e.y-3,42,32,'#281528b0').hl(e.x-3,e.y-3,40,'#ffe6a2')
            .vl(e.x-4,e.y-2,30,'#a66b49').hl(e.x-3,e.y+28,40,'#42222b');
        p.r(1,17,34,26,bronze).r(2,18,32,24,'#0c0d24')
            .r(2,18,32,6,'#3e293a').hl(1,17,34,milk).hl(1,42,34,limestone);
        for(const u of [8,23]){
            p.r(u,2,5,37,'#291629').r(u+1,3,3,31,bronze).hl(u+1,3,3,milk)
                .vl(u+1,4,23,gold).vl(u+1,27,10,ochre);
            for(const j of [6,17])p.r(u,j,5,2,ink).hl(u,j,4,glass);
        }
        for(let j=8;j<=38;j+=6){
            p.r(12,j,12,3,ink).hl(12,j,12,j<=20?milk:j<35?ochre:bronze).hl(12,j+1,12,j<=20?ochre:bronze);
        }
        for(const u of [3,31])p.r(u,20,2,2,ochre).px(u,20,gold);
    }
    function vault(a,x,y){
        // The cages are suspended from the wall, above the reach of the player.
        a.vl(x,4,y-4,ink);
        for(let j=5;j<y-7;j+=3)a.px(x,j,gold);
        a.ell(x,y-5,4,4,ink).hl(x-2,y-8,5,gold)
            .r(x-5,y-6,11,14,ink).r(x-4,y-5,9,11,'#e58138').r(x-3,y-5,7,10,gold)
            .r(x-1,y-4,3,9,'#fffcd5').hl(x-5,y-6,11,gold)
            .hl(x-5,y+6,11,ochre).hl(x-3,y+7,7,gold).vl(x,y+8,2,gold);
        for(const k of [-3,3])a.vl(x+k,y-4,9,bronze);
    }
    function rim(a,r){
        for(const x of [11,362]){
            a.r(x,57,11,188,'#34202d80').vl(x+5,57,188,'#f4b97696');
            for(let y=58;y<240;y+=15){
                a.r(x+2,y,7,12,'#311c30').r(x+3,y,5,11,'#ae744c').hl(x+2,y,7,limestone);
                a.vl(x+4,y+1,2+r()*5,'#eccd89');
            }
        }
    }
    function clearing(m,a,r){
        // The modern truss frames the older image without masking the survey mark.
        a.r(11,3,362,8,'#331922').r(11,3,362,5,'#9d5238').hl(12,4,360,'#d0915a');
        for(const x of [18,122,262,358]){
            a.r(x-5,3,12,8,ink).r(x-4,4,10,5,'#486065')
                .vl(x-3,5,3,'#cba075').vl(x+4,5,3,'#cba075');
            a.r(x-2,8,4,6,ink).r(x-1,9,2,4,gold);
        }
        rope(a,18,12,122,12,4);rope(a,262,12,358,12,9,true);
        a.r(249,9,5,46,'#674034').vl(250,10,40,gold);
        for(let y=10;y<49;y+=6)a.r(249,y,5,3,y%4?milk:wine);
        for(const x of [18,363]){
            a.r(x-4,10,9,63,ink).r(x-3,10,7,61,'#904932').vl(x-2,10,58,'#e39b58');
            for(const y of [15,38,61])a.r(x-5,y,11,5,ink).hl(x-4,y,9,'#748487').px(x,y+2,milk);
        }
        // A shaft of light from an opening well above the floor.
        for(let j=0;j<5;j++){
            a.poly([[231+j*6,11],[265-j*4,11],[206-j*3,149],[97+j*9,149]],'#fff4c010');
        }
        halo(a,151,147,80,31,'#fff7bd96');
        a.ell(151,147,48,13,'#fffab724').ell(151,144,41,12,'#fffad81c');
        for(let j=0;j<76;j++)a.hl(105+r()*75,140+r()*14,1+r()*5,j%2?'#42243630':'#fff5ce70');
        roomLight(m,147,134,97,'#e1d9b1');
        roomLight(m,192,27,83,'#ae7534');
        // The survey paint is easiest to read when the work lamp grazes it.
        halo(a,64,28,39,17,'#ffd97740');
        roomLight(m,65,9,70,'#7b5837');
        roomLight(m,321,97,84,'#ffd78b');
        vault(a,321,39);
        // Gravel follows the edge of the spoil, then a worker's prints lead toward the ladder.
        for(const [x,y] of [[51,68],[291,66],[346,144],[320,220],[48,199]]){
            a.ell(x,y,19,6,'#89523966');gravel(a,x,y,43,15,24,r);
        }
        for(let i=0;i<13;i++){
            const x=130+i*12,y=188-i*6+sin(i*.46)*9+(i%2?4:-4);
            a.line(x,y,x+3,y-2,'#5f342976').line(x+1,y+1,x+4,y-1,'#69332785').hl(x-2,y+3,2,'#4e2b2977');
        }
        // A measuring line tied to an iron peg, then piled next to the water cans.
        rope(a,134,194,165,193,10);rope(a,165,193,143,182,0);
        rope(a,280,167,338,154,17,true);rope(a,338,154,351,103,4,true);
        for(let j=0;j<4;j++){
            a.ell(131+j,195-j*2,10,4,'#3c2733').ell(131+j,194-j*2,10,4,ochre)
                .ell(131+j,194-j*2,7,3,bronze);
        }
        a.ell(134,188,5,2,'#44303a').hl(129,184,10,milk);
        for(const [x,y] of [[280,167],[351,103]]){
            a.r(x-1,y-5,3,8,ink).hl(x-2,y-5,5,milk).vl(x-1,y-4,5,'#9eb7b1');
        }
        // Two paint-striped staff sections laid flat for the next survey.
        for(let i=0;i<2;i++){
            const x=74+i*4,y=136+i*3;
            a.line(x,y+2,x+9,y+29,ink).line(x,y+1,x+9,y+28,gold);
            for(let j=0;j<9;j++)a.vl(x+j,y+j*3,3,j%2?wine:milk);
        }
        // A fan of ochre dust lies in the shadows at the foot of the wall.
        for(let x=27;x<360;x+=3){
            const y=60+6*sin(x*.05)+4*cos(x*.14);
            a.vl(x,y,2+r()*5,'#b17f4d71').hl(x,y+4,r()*3,'#fdc4859e');
        }
        rim(a,r);
    }
    function burial(e){
        const a=pa(e.spr.c.getContext('2d')),basalt=e.x===150||e.x===228,
            mid=basalt?'#454055':'#c48557',rim=basalt?'#aaa5a6':'#ffdd99',line=basalt?'#918994':'#90533c';
        a.r(0,2,46,37,ink).r(1,3,44,14,rim).r(4,5,38,9,line).r(5,7,36,7,'#120f22')
            .hl(1,3,44,milk).hl(2,15,42,milk).r(1,17,44,21,mid).vl(2,18,17,rim)
            .hl(2,18,42,line).hl(3,35,40,rim).r(1,36,44,2,ink);
        for(let i=0;i<35;i++)a.px(3+hash2(14,i)*37,19+hash2(3,i)*16,i%2?line:rim);
        for(let i=0;i<4;i++){
            const x=5+i*10;
            a.r(x,20,7,14,ink).r(x+1,21,5,12,basalt?blue:bronze);
            a.hl(x+2,23,3,gold).vl(x+3,22,5,gold).px(x+1,26,ochre);
            a.hl(x+2,29,3,rim).hl(x+2,31,3,i%2?glass:gold);
        }
        if(e.x===264)for(let j=0;j<6;j++)a.line(18+2*j,15,20+2*j,14,bronze);
    }
    // Worn inlay viewed obliquely. The falcon wings point along the gallery.
    function pectoral(a,x,y){
        a.ell(x,y,76,36,'#3d2134b8').ell(x,y,74,35,ochre).ell(x,y,70,33,blue)
            .ell(x,y,62,29,gold).ell(x,y,60,28,'#b27251');
        for(let i=0;i<44;i++){
            const q=i*PI/22,u=round(66*cos(q)),v=round(31*sin(q));
            a.hl(x+u-2,y+v,4,i%2?glass:gold);
        }
        for(const k of [-1,1]){
            a.poly([[x,y+6],[x+11*k,y-11],[x+54*k,y-17],[x+44*k,y+1],[x+12*k,y+13]],ink);
            for(let j=0;j<10;j++){
                const u=x+k*(12+4*j),v=y-6-j;
                a.line(u,v,u-k*5,v+15,sea).line(u+k,v,u-k*4,v+15,j%2?blue:sea)
                    .line(u+2*k,v,u-k*3,v+14,gold).line(u,v+8,u+k,v+11,gold);
            }
            a.line(x+9*k,y-6,x+53*k,y-17,gold).line(x+9*k,y-5,x+53*k,y-16,ink);
        }
        a.ell(x,y,14,12,ink).ell(x,y,12,10,gold).ell(x,y,10,9,wine)
            .hl(x-5,y-8,11,ochre).r(x-2,y+11,5,12,ink).hl(x-8,y+14,17,ink)
            .vl(x,y+11,11,gold).hl(x-7,y+15,15,gold);
        for(let i=0;i<60;i++)a.hl(x+hash2(i,1)*126-63,y+hash2(i,3)*55-27,2+hash2(i,5)*6,'#f9c98748');
        a.hl(x-68,y-10,138,'#29142d68').hl(x-68,y+13,138,'#29142d68')
            .line(x+27,y+1,x+16,y+10,'#3b253099').line(x+16,y+10,x+19,y+16,'#3b253099');
    }
    // Fade the painted stones in a few irregular strips across the wings.
    function wash(a,x,y,r){
        a.ell(x,y,76,36,'#bc875445');
        for(let j=0;j<140;j++){
            const u=round(x+(r()-.5)*118),v=round(y+(r()-.5)*42);
            a.hl(u,v,1+r()*7,j%3?'#975e4c88':'#f6c49a48');
        }
        for(const k of [-1,1]){
            a.line(x+k*59,y-12,x+k*41,y-6,'#73402c')
                .line(x+k*41,y-6,x+k*41,y+5,'#64403b').line(x+k*41,y+5,x+k*33,y+9,'#64403b');
        }
    }
    // A pair of painted jackals facing the central winged disk.
    function jackal(a,x,k){
        a.r(x-26,18,53,24,'#ab704f').r(x-25,19,51,22,'#cb9357')
            .r(x-25,36,51,5,'#733743').hl(x-24,36,49,'#f5e59c');
        a.ell(x+8*k,28,9,8,ochre).ell(x+8*k,28,7,7,wine);
        a.ell(x-4*k,33,12,3,ink).ell(x-12*k,32,5,4,ink)
            .poly([[x+k,35],[x+5*k,25],[x+10*k,25],[x+9*k,35]],ink)
            .poly([[x+4*k,26],[x+5*k,19],[x+8*k,24],[x+10*k,20],[x+11*k,25],[x+19*k,28],[x+7*k,28]],ink)
            .line(x+7*k,35,x+19*k,35,ink).line(x-14*k,33,x-21*k,34,ink)
            .line(x-21*k,34,x-21*k,40,ink).line(x-20*k,35,x-20*k,39,ink);
        a.px(x+9*k,25,milk).line(x+4*k,29,x+9*k,31,gold).line(x+4*k,30,x+9*k,32,sea);
        for(let i=-13;i<15;i+=4)a.hl(x+i,39,3,i%3?blue:gold);
        a.hl(x-26,32,53,'#f6ba6b45');
    }
    function galleries(m,a,r){
        rim(a,r);
        for(const x of [12,110,224,339])column(a,x);
        for(const x of [58,172,286]){
            a.r(x-30,77,61,10,'#421f3477').hl(x-24,83,49,ochre);
            for(const sign of [-1,1]){
                const u=x+sign*30;
                a.r(u-2,16,5,40,ink).vl(u-1,17,37,gold);
                for(let y=18;y<51;y+=5)a.r(u,y,2,3,y%2?sea:wine);
            }
            if(x!==172)jackal(a,x,x===58?1:-1);
            halo(a,x,40,35,31,'#ffaa4433');
            roomLight(m,x,11,79,x===172?'#99a4b9':'#c08448');
        }
        for(const x of [140,254])vault(a,x,26);
        roomLight(m,162,140,122,'#b6a775');
        roomLight(m,58,169,78,'#83cadb');
        pectoral(a,179,149);wash(a,179,149,r);
        for(const [x,y] of [[53,98],[85,210],[282,102],[299,217],[355,121]]){
            gravel(a,x,y,40,22,24,r);
        }
        for(const y of [104,212]){
            a.hl(31,y,321,'#693239aa').hl(31,y+2,321,'#f5b87888');
            for(let x=41;x<350;x+=10){
                a.hl(x,y,5,x%20===1?gold:blue).hl(x,y+1,5,'#364053a2');
            }
        }
    }
    function flood(m,a,r){
        for(const x of [11,115,252,356])column(a,x);
        // Reflected light is strongest by the back wall and at the causeway.
        for(const x of [74,303])roomLight(m,x,96,122,'#106a75');
        for(const x of [162,221])roomLight(m,x,153,113,'#0b3656');
        roomLight(m,188,58,101,'#ffc374');
        roomLight(m,310,57,87,'#c18f51');
        vault(a,148,34);vault(a,236,34);
        // Reflections rise up the rear stone rather than glowing in the empty niche.
        for(const x of [56,277]){
            a.hl(x-19,79,43,'#77bee459').hl(x-13,80,54,'#7adceb57');
            a.hl(x+20,77,26,'#8ffcea5c').hl(x-24,76,11,'#88ccf240');
        }
        // The white flakes under Miriam's recess are much newer than the rest of the wall.
        a.hl(284,48,49,ink).hl(286,47,45,milk);
        gravel(a,310,55,37,11,11,r);
        for(let i=0;i<27;i++)a.hl(288+r()*39,42+r()*13,1+r()*3,'#fff5d6');
        for(const x of [8,216]){
            a.r(x,94,160,154,'#158ba53e').hl(x,95,160,glass);
            for(let i=0;i<2;i++){
                const k=i?1:-1,u=x+(i?146:14);
                // Broken columns and the drowned procession beneath the surface.
                for(let j=0;j<3;j++){
                    const v=122+j*47;
                    a.ell(u-3*k,v+5,10,9,'#05132799').ell(u,v,10,9,'#245c71')
                        .ell(u,v-1,9,8,'#245168').ell(u,v-1,6,6,'#1c3953');
                    for(let s=0;s<3;s++)a.hl(u-3,v-4+s*3,7,'#2f5e71');
                }
            }
            for(let i=0;i<56;i++){
                const u=x+8+r()*129,v=100+r()*133;
                a.hl(u,v,4+r()*17,'#3271878c').hl(u+4,v+1,4+r()*6,'#77dbc361');
            }
        }
        // Restore the island above the water surface before the granite coffin is drawn.
        a.ell(250,155,29,14,'#091724').ell(250,152,28,14,sea)
            .ell(250,150,27,14,'#594447').ell(250,147,27,13,limestone).ell(250,146,25,12,bronze);
        for(let i=0;i<20;i++)a.hl(232+r()*32,150+r()*7,1+r()*5,'#d29c67');
        for(const u of [167,210]){
            a.r(u,86,7,157,'#4a3245').vl(u+1,86,157,milk).vl(u+5,86,157,glass);
            for(let y=87;y<237;y+=21){
                a.r(u+2,y+1,4,18,ochre).r(u+2,y+2,4,15,blue);
                diamond(a,u+4,y+9,2,4,gold);
            }
        }
        for(let y=96;y<237;y+=21){
            diamond(a,192,y,6,4,'#4a384499');diamond(a,192,y,4,2,'#bc8866');
        }
    }
    function waterLight(a,t,x,y,width,phase,col){
        for(let i=0;i<20;i++){
            const q=phase+i*8+t*1.6,d=round((5+i*.3)*sin(q)),w=round(width*(1.4-.04*i)*(.55+.4*cos(q*1.23)));
            const v=y+3*i;
            a.hl(x+d-w,v,w*2,col+'68').hl(x+d-(w>>1),v+1,w,col+'bf');
        }
    }
    function reflected(a,t){
        waterLight(a,t,146,97,11,1,'#ffdb8d');
        waterLight(a,t,317,97,12,3,'#ffd589');
        waterLight(a,t,248,171,13,2,'#58dce1');
        waterLight(a,t,72,162,20,0,'#50def1');
        for(let i=0;i<40;i++){
            const x=(i%2?219:12)+round(135*hash2(i,13)),y=99+round(hash2(9,i)*138);
            if(x>218&&x<282&&y>116&&y<170)continue;
            const f=t*1.9+i*91.4,dx=round(2*sin(f));
            a.hl(x+dx,y,6+5*sin(f),'#88fff36a').hl(x+dx+4,y-1,1+2*cos(f),'#adffed');
        }
    }
    function rosette(a,x,y){
        diamond(a,x,y,8,8,blue);a.r(x-5,y-5,11,11,blue);
        diamond(a,x,y,6,6,gold);a.r(x-4,y-4,9,9,gold);
        diamond(a,x,y,5,5,sea);a.r(x-3,y-3,7,7,sea);
        diamond(a,x,y,3,3,blue);a.r(x-1,y-1,3,3,milk).px(x,y,wine);
    }
    function shrine(m,a,r){
        for(const x of [71,112,153,194]){
            // The apertures in the wood catch blue light from the courtyard.
            a.ell(x,28,13,13,'#18314e').r(x-13,27,27,15,'#214564');
            for(let k=-12;k<13;k+=4)for(let j=17;j<41;j+=5){
                if(j<27&&k*k+(j-27)**2>137)continue;
                const v=j+(k%8?2:0);
                diamond(a,x+k,v,2,3,sea);diamond(a,x+k,v,1,2,v<26?'#89ddca':'#60acba');
                a.px(x+k,v,milk);
            }
            a.hl(x-14,42,29,gold);
            a.poly([[x-10,56],[x+11,56],[x-9,105],[x-30,105]],'#a7ecff49');
        }
        for(const x of [71,153]){
            vault(a,x,26);halo(a,x,26,20,23,'#ffba6766');
        }
        roomLight(m,114,82,100,'#ffd465');
        // Slivers of light from the side shutters over the tile field.
        for(let n=0;n<4;n++){
            const x=72+n*41;
            for(let i=0;i<4;i++){
                const u=x-9+i*5;
                a.line(u,56,u-20,98,'#c9feff61').line(u+1,56,u-19,98,'#dff5ff51');
            }
        }
        for(const x of [11,205]){
            a.r(x,56,8,121,blue).vl(x+1,56,121,gold).vl(x+6,56,121,gold);
            for(let y=62;y<178;y+=8)diamond(a,x+4,y,2,3,glass);
        }
        // A border of interlocking tile stars, muted by years of footfall.
        a.g.save();a.g.globalAlpha=.77;
        for(const x of [37,61,163,187])for(const y of [72,96,120,144,168]){
            if(x===187&&y>96&&y<155)continue;
            if((x+y)%48===13||(x+y)%48===19)rosette(a,x,y);
            else{
                diamond(a,x,y,5,5,sea);diamond(a,x,y,4,4,gold);
                diamond(a,x,y,3,3,blue);diamond(a,x,y,2,2,glass);
            }
        }
        a.g.restore();
        a.r(68,76,88,61,'#502635bb').r(69,75,86,60,'#125865').r(70,76,84,58,gold)
            .r(71,77,82,56,blue).r(73,78,78,54,sea);
        for(let j=0;j<40;j++){
            const x=62+r()*101,y=128+r()*12;
            a.hl(x,y+1,3,'#8d3c4166').hl(x,y,2,j%3?'#b64048':'#ef7371').px(x+1,y-1,'#f6ae90');
        }
        for(const x of [28,196]){
            a.ell(x,62,10,4,'#41183188').ell(x,58,8,6,bronze).ell(x,56,8,5,gold)
                .ell(x,56,7,4,'#7c2f34');
            for(let j=0;j<18;j++){
                const u=x-5+r()*10,y=52+r()*6;
                a.r(u,y,3,2,j%2?'#c63e63':'#f67a69').px(u+1,y,milk);
            }
        }
        // Fine stitches in the green cloth and turned finials on the railing.
        const e=m.ents.find(e=>e.w===76);
        if(e){
            const b=pa(e.spr.c.getContext('2d'));
            for(const x of [4,73]){
                b.ell(x,12,3,5,bronze).ell(x,11,2,4,gold).vl(x-1,9,4,milk)
                    .hl(x-3,16,7,ink).hl(x-3,17,7,gold);
            }
            for(let i=0;i<11;i++){
                const x=16+4*i;
                b.hl(x,36,2,'#7cdbc0').vl(x+1,49,3,gold).px(x,51,milk);
            }
        }
    }
    function dress(m,a){
        const r=rng('chamber/'+m.key);
        switch(m.key){
            case 'INT_MAQAM':shrine(m,a,r);return;
            case 'INT_SHAFT1':clearing(m,a,r);break;
            case 'INT_SHAFT2':galleries(m,a,r);break;
            case 'INT_SHAFT3':flood(m,a,r);break;
            default:return;
        }
        for(const e of m.ents){
            if(e.shaftDown)ladder(a,e);
            if(e.spr&&e.w===44&&e.d===22)burial(e);
        }
    }
    function animate(g,m,t){
        const a=pa(g);
        if(m.key==='INT_SHAFT3')reflected(a,t);
        if(m.key==='INT_SHAFT1'){
            // Motes circle in the beam. No randomness per frame, so the light
            // also settles in place when the game runs with reduced motion.
            for(let j=0;j<17;j++){
                const y=34+hash2(j,42)*98+9*sin(t*.41+j*3),
                    x=245-.68*y+(hash2(j,41)-.5)*31+6*cos(t*.6+j);
                a.px(x,y,sin(t+j)>.4?'#ffffc4':'#fdfac581');
            }
        }
        if(m.key==='INT_MAQAM'){
            const k=round(sin(t*6)*.8);
            a.vl(30+k,25+k,6,'#fffaba').r(29,29,3,4,'#fffaca');
            halo(a,30,31,11+k,15+k,'#ffc44166');
            if(sflag('maqam_candle')){
                a.ell(39,32,2,3,'#ff962d').vl(39,29-k,4,milk);
                halo(a,39,32,17,16,'#ffae4370');
            }
        }
    }
    return {dress,animate};
})();
