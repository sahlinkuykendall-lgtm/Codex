// Eight closing plates. All the paint except the ripples, embers and stray
// glints is cached. Reading time, including at the end, belongs to the player.
const VoyageEnding=(()=>{
    const {sin,cos,PI,round:R,floor:F,min,max,abs}=Math;
    const w=480,H=151,ink='#090f22',night='#101d33',slate='#23425b',blue='#466989',mist='#96baca',
        ice='#d3f7ef',teal='#267c81',mint='#81ddc2',paper='#fff2c6',cream='#ffe09c',gold='#ffbe52',
        tan='#d68349',bronze='#9a5441',sienna='#653447',wood='#472a39',plum='#2c1e36',
        red='#be383b',orange='#fa6436',ash='#201826',ivory='#fffae8',white='#fffdeb73',shadow='#16132e6a';
    const plates=new Map();
    const text=(g,s,x,y,col,align='left',mw=420)=>GizaArrival.label(g,String(s),x,y,col,align,mw);
    const sides=fn=>{fn(-1);fn(1);};
    function band(a,y,h,start,end,n=24){
        for(let j=0;j<n;j++){
            const z=F(h*j/n);a.r(0,y+z,w,F(h*(j+1)/n)-z,mix(start,end,j/(n-1)));
        }
    }
    function box(a,x,y,width,height,col,edge=ink){
        a.r(x,y,width,height,edge).r(x+1,y+1,width-2,height-2,col)
            .hl(x+1,y+1,width-2,white).vl(x+1,y+2,height-3,'#ffffe533')
            .hl(x+1,y+height-2,width-2,shadow).vl(x+width-2,y+2,height-4,shadow);
    }
    function gem(a,x,y,k,col){
        a.poly([[x,y-k],[x+k,y],[x,y+k],[x-k,y]],col);
    }
    function lampGlow(a,x,y,r,col){
        for(const [f,b] of [[1,'07'],[.82,'0c'],[.63,'13'],[.4,'22'],[.24,'35'],[.12,'55']])
            a.ell(x,y,R(r*f),R(.85*r*f),col+b);
    }
    function stars(a,r){
        for(let j=0;j<114;j++){
            const x=F(r()*480),y=F(r()*74);
            a.px(x,y,r()>.6?paper:'#adcfea');
            if(j%15===0)a.hl(x-1,y,3,white).vl(x,y-1,3,white);
        }
    }
    function textLines(a,x,y,width,n,step,r,col){
        for(let j=0;j<n;j++){
            for(let u=0;u<width-5;){
                const k=min(width-u,4+F(r()*16)),z=F(r()*3)-1;
                a.hl(x+u,y+j*step+z,k,col).vl(x+u+F(.6*k),y+j*step-2,3,col);
                u+=k+2+F(r()*3);
            }
        }
    }
    function glyph(a,u,v,b,k){
        switch(k%7){
        case 0:
            a.ell(u,v-2,2,3,b).px(u,v-2,cream).hl(u-4,v+1,9,b).vl(u,v,6,b);break;
        case 1:
            a.line(u-4,v+3,u+1,v-3,b).line(u+1,v-3,u+4,v+3,b).hl(u-4,v+3,9,b);break;
        case 2:
            a.ell(u,v,3,3,b).hl(u-4,v+5,9,b);break;
        case 3:
            a.hl(u-4,v-2,9,b).line(u-4,v-2,u-2,v+2,b).line(u+4,v-2,u+2,v+2,b).hl(u-2,v+2,5,b);break;
        case 4:
            a.hl(u-4,v-3,9,b).vl(u-2,v-3,7,b).vl(u+2,v-3,7,b).hl(u-4,v+4,9,b);break;
        case 5:
            a.vl(u-3,v-2,6,b).vl(u,v-3,8,b).vl(u+3,v-2,6,b);break;
        case 6:
            a.ell(u,v-1,4,2,b).vl(u+2,v,5,b).line(u+2,v+4,u-4,v+1,b);
        }
    }
    function pillar(a,x,c){
        box(a,x-17,-5,35,165,c);
        for(let j=-1;j<=1;j++)a.vl(x+8*j-2,13,109,shadow).vl(x+8*j-1,13,109,white);
        for(let y of [1,123,130])box(a,x-21,y,43,9,c);
        for(let u=-13;u<18;u+=9)gem(a,x+u,5,3,gold);
        box(a,x-27,137,55,16,c);
    }
    function reader(a){
        // Profile at the glass. The hand follows one line of the account.
        a.ell(308,67,21,20,ink).ell(315,53,11,8,ink).ell(315,52,9,7,wood)
            .poly([[288,60],[286,69],[282,73],[286,75],[287,83],[295,85],[295,95],[312,94],[311,63]],ink)
            .poly([[289,61],[287,70],[284,73],[288,74],[288,82],[296,84],[296,93],[309,91],[309,63]],tan)
            .poly([[304,65],[303,77],[297,83],[310,89],[314,68]],bronze)
            .hl(288,69,4,ink).r(290,68,2,4,wood).px(290,68,ivory).hl(287,65,6,sienna)
            .hl(288,78,3,wood).ell(304,72,4,5,bronze).hl(303,70,2,paper)
            .poly([[286,59],[293,48],[301,45],[317,49],[328,60],[329,83],[337,104],[318,111],[308,89],[306,72],[298,61]],ink)
            .poly([[295,54],[303,47],[316,50],[326,62],[322,82],[313,69]],plum)
            .line(297,51,306,48,bronze).line(290,54,287,61,cream)
            .r(323,78,7,4,red).hl(324,79,6,orange).px(297,82,gold)
            .poly([[292,88],[305,86],[317,92],[323,105],[330,150],[278,150],[284,104]],ink)
            .poly([[293,90],[304,88],[316,94],[320,111],[327,150],[281,150],[286,105]],teal)
            .poly([[304,90],[316,94],[327,150],[301,150],[308,116]],slate)
            .line(294,90,303,88,ivory).line(294,90,286,105,mint);
        // Rucksack, flap, buckle and shoulder strap.
        box(a,314,104,25,44,sienna);box(a,317,100,20,34,red);box(a,313,102,29,13,red);
        box(a,325,110,6,9,tan);a.hl(316,105,21,orange).hl(318,133,14,sienna)
            .line(301,91,317,121,ink).line(303,92,319,120,tan).line(304,92,320,120,red);
        a.poly([[297,102],[283,112],[274,110],[261,84],[258,79],[249,76],[244,71],[243,66],[260,71],[265,75],[281,98],[294,90]],ink)
            .poly([[288,97],[278,104],[262,78],[257,78],[244,70],[245,68],[260,73],[265,79],[281,99]],tan)
            .poly([[294,93],[279,101],[268,90],[263,96],[273,111],[284,110],[301,99]],mint)
            .poly([[300,99],[283,110],[275,110],[266,98],[279,105]],teal)
            .line(245,68,259,73,cream).line(289,96,280,101,ivory);
    }
    function discovery(a,r){
        band(a,0,H,'#0c3550','#508d91');
        for(let j=0;j<10;j++){
            const x=j*50-6;
            box(a,x,11,47,113,slate);box(a,x+5,17,37,101,teal);
            for(let i=0;i<7;i++)glyph(a,x+23,27+i*13,blue,j*i+i);
        }
        a.r(0,121,480,32,'#31526a').hl(0,121,480,mint);
        for(let i=0;i<7;i++)a.line(i*77,122,i*93-45,151,slate);
        for(let x of [44,115,365,436])pillar(a,x,'#407b83');
        a.poly([[128,0],[156,0],[250,151],[176,151]],'#c2ffee25')
            .poly([[160,0],[201,0],[262,151],[245,151]],'#fffeda19');
        lampGlow(a,222,56,135,gold);
        // A virtual tablet on a museum touch screen.
        box(a,147,0,167,119,slate);box(a,151,4,159,110,teal);
        a.r(155,7,151,101,'#539697').hl(155,7,151,ivory);
        a.poly([[155,8],[201,8],[305,103],[305,108],[266,108]],'#c5eef12e');
        lampGlow(a,220,42,112,gold);
        box(a,174,9,108,94,night);box(a,177,12,102,88,slate);
        const pts=[[189,100],[188,23],[200,13],[226,14],[232,19],[243,15],[265,17],[270,24],[269,99]];
        a.poly(pts.map(([x,y])=>[x+4,y+3]),wood).poly(pts,tan)
            .poly([[189,96],[189,24],[202,14],[225,15],[232,21],[248,17],[266,19],[265,96]],cream)
            .line(191,25,202,15,ivory).hl(192,28,72,tan).hl(192,90,71,tan)
            .line(232,20,228,27,bronze).line(228,27,230,31,bronze).vl(227,32,56,tan);
        for(let j=0;j<5;j++)for(let i=0;i<6;i++)glyph(a,198+12*i,35+12*j,j===3?sienna:bronze,F(r()*7));
        for(let i=0;i<52;i++)a.px(192+F(70*r()),19+F(74*r()),white);
        a.r(178,90,100,10,night).hl(194,95,70,blue).hl(194,95,31,mint)
            .ell(224,95,2,2,ivory).poly([[185,92],[190,95],[185,98]],ice)
            .vl(269,93,5,mint).vl(272,93,5,mint);
        a.poly([[215,8],[224,8],[171,109],[161,109]],'#fffee831')
            .poly([[232,8],[235,8],[182,109],[178,109]],'#fffeee27').vl(158,8,101,ice);
        box(a,139,106,183,48,slate);box(a,135,105,191,9,bronze);box(a,184,119,94,26,cream);
        a.hl(198,124,60,bronze);textLines(a,192,131,76,2,6,r,tan);
        reader(a);
    }
    function lantern(a,x,y){
        a.ell(x+4,y,23,5,shadow).ell(x,y-5,17,5,ink).ell(x,y-6,15,5,bronze)
            .ell(x,y-8,12,5,gold).r(x-10,y-44,20,34,wood).r(x-8,y-43,16,30,tan)
            .r(x-7,y-41,14,26,paper).r(x-4,y-39,8,23,ivory)
            .hl(x-13,y-43,27,ink).hl(x-13,y-45,27,gold)
            .poly([[x-14,y-46],[x-5,y-53],[x+5,y-53],[x+14,y-46]],bronze);
        for(const s of [-1,1])a.vl(x+s*12,y-44,33,ink).vl(x+s*11,y-43,33,tan);
        a.hl(x-4,y-53,8,gold);lampGlow(a,x,y-26,78,gold);
    }
    function nightShift(a,r){
        band(a,0,H,'#151933','#423453');
        for(let j=0;j<7;j++){
            const y=j*22;
            a.hl(0,y,w,night).hl(0,y+1,w,'#fbdb8519');
            for(let x=j%2?0:35;x<480;x+=71)a.vl(x,y,23,ink);
        }
        for(let x of [61,420])pillar(a,x,slate);
        box(a,120,-30,240,154,blue);
        for(let s of [-1,1]){
            const x=s===1?240:129;
            box(a,x,-4,111,120,slate);box(a,x+8,-4,95,121,night);
            for(let i=0;i<10;i++)for(let j=0;j<3;j++)glyph(a,240+s*(23+j*25),11+i*13,slate,i+j);
            for(let y of [22,67]){
                box(a,241+s*106-16,y-4,32,12,bronze);
                a.r(239+s*106-7,y-1,4,4,gold).r(239+s*106+8,y-1,4,4,wood);
            }
            box(a,231+s*9,-4,18,115,blue);
        }
        for(let [d,c] of [[39,ink],[37,bronze],[34,tan],[32,slate],[26,night],[20,teal],[17,night]])
            a.ell(240,41,d,d,c);
        for(let i=0;i<7;i++){
            const v=i*PI*2/7-PI/2;gem(a,240+R(29*cos(v)),41+R(29*sin(v)),3,cream);
        }
        a.vl(240,0,93,ink);gem(a,240,41,13,bronze);gem(a,240,41,9,gold);gem(a,240,41,6,wood);
        box(a,109,87,262,18,blue);box(a,94,98,292,17,slate);
        band(a,105,47,'#844545','#352135',8);
        for(let i=0;i<97;i++)a.hl(F(r()*480),F(108+r()*43),F(r()*54),r()>.4?'#ffe49523':'#28162746');
        // Watch ledger with two signatures per shift, left open under the lamp.
        a.poly([[115,151],[149,110],[300,110],[338,151]],ash)
            .poly([[122,151],[152,108],[294,108],[330,151]],tan)
            .poly([[128,151],[155,109],[218,109],[218,151]],cream)
            .poly([[221,151],[221,109],[291,109],[327,151]],paper);
        for(let j=0;j<5;j++){
            const y=115+7*j,x=155-j*4;
            a.hl(x,y,130+9*j,bronze).vl(233,y,8,tan).vl(199,y,8,tan);
            textLines(a,x+9,y+4,25,1,4,r,bronze);
            textLines(a,244,y+4,32,1,4,r,sienna);
        }
        a.line(257,148,319,113,ink).line(258,148,321,113,wood).line(260,147,322,112,gold);
        box(a,131,106,33,26,wood);box(a,132,103,31,26,teal);
        a.hl(135,107,25,gold).hl(135,125,25,gold);
        glyph(a,141,116,cream,0);glyph(a,154,116,mint,1);
        lantern(a,351,137);lantern(a,90,113);
    }
    function vault(a,r){
        band(a,0,H,slate,night);
        for(let j=0;j<7;j++)for(let i=0;i<10;i++){
            const x=i*50-10,y=j*21-1;
            box(a,x,y,49,21,slate);box(a,x+9,y+6,28,9,night);
            for(let k=0;k<6;k++)a.hl(x+12+k*3,y+9,1+F(2*r()),mist);
            a.r(x+40,y+9,3,3,ink).hl(x+40,y+8,3,mist);
        }
        box(a,136,-5,208,155,slate);box(a,145,-4,190,152,'#3a5972');
        for(const s of [-1,1]){
            box(a,229+s*110,4,22,139,night);
            a.vl(241+s*112,4,139,ice);
            for(let y of [18,98]){box(a,220+s*95,y,40,16,blue);box(a,225+s*95,y-8,18,32,mist);}
        }
        const x=240,y=67;
        for(let [d,c] of [[80,ink],[77,blue],[74,ice],[73,slate],[70,ink],[65,blue],[63,mist],[59,blue],[49,night],[45,slate],[36,night],[34,blue]])
            a.ell(x,y,d,d,c);
        for(let j=0;j<20;j++){
            const v=PI*j/10,u=x+R(55*cos(v)),z=y+R(55*sin(v));
            a.ell(u,z,3,3,slate).ell(u,z-1,2,2,mist).hl(u-1,z-2,3,ice);
            if(j%2)continue;
            const l=x+R(39*cos(v)),h=y+R(39*sin(v));
            a.line(x,y,l,h,ink).line(x+1,y-1,l+1,h-1,mist).line(x+1,y-2,l+1,h-2,ice);
            a.ell(l,h,4,4,ink).ell(l,h-1,3,3,mist);
        }
        a.ell(x,y,19,19,ink).ell(x,y,16,16,mist).ell(x,y,13,13,slate).ell(x,y,9,9,night).r(237,64,6,8,ink);
        a.ell(339,35,16,16,ink).ell(339,35,14,14,mist).ell(339,35,12,12,night);
        for(let i=-4;i<=4;i++){
            const d=i*PI/6;
            a.line(339+R(9*sin(d)),35-R(9*cos(d)),339+R(11*sin(d)),35-R(11*cos(d)),i>2?orange:ice);
        }
        a.line(339,35,333,29,red).ell(339,35,2,2,ice).hl(336,41,6,teal);
        box(a,326,54,26,39,ink);a.r(331,59,16,5,red).hl(332,59,13,orange);
        for(let j=0;j<12;j++)a.r(332+j%3*5,67+F(j/3)*6,4,4,j%3===0?mist:blue);
        a.poly([[113,0],[165,0],[303,151],[230,151]],'#e3faff13').r(0,134,480,18,ink);
        // A velvet queue rope sweeps across the lower edge.
        for(let u=0;u<480;u++){
            const y=R(100+31*sin((u-83)*PI/315));
            a.vl(u,y,9,ink).vl(u,y+1,6,'#6d1e3d').vl(u,y+2,3,red).px(u,y+1,orange);
        }
        for(let u of [83,398]){
            box(a,u-6,89,13,64,bronze);a.vl(u-3,99,52,gold).ell(u,88,12,12,ink)
                .ell(u,87,11,11,bronze).ell(u-3,84,7,7,tan).ell(u-4,82,4,4,gold).ell(u-5,81,2,2,ivory);
        }
    }
    function embers(a,r){
        band(a,0,H,plum,orange);
        // Broken shelving recedes into flame.
        for(let j=0;j<11;j++){
            const x=j*52-19;
            box(a,x,-12,8,90,wood);
            for(let y=13;y<75;y+=24){
                box(a,x,y,52,5,sienna);
                for(let k=0;k<3;k++){
                    const u=x+14+k*13;
                    a.ell(u,y-7,6,7,sienna).r(u-3,y-17,7,11,sienna).hl(u-4,y-17,9,bronze);
                }
            }
        }
        for(let j=0;j<4;j++){
            const col=['#a72f3c',orange,gold,paper][j];
            for(let i=0;i<37;i++){
                const x=i*14-6,y=F(38+r()*24+j*8),h=F((28+r()*42)*(1-j*.2));
                a.poly([[x-25,y+23],[x-17,y],[x+4,y-h*.52],[x+1,y-h],[x+13,y-h*.58],[x+7,y-8],
                    [x+21,y+2],[x+14,y+26]],col);
            }
        }
        for(let j=0;j<3;j++){
            for(let i=0;i<50;i++){
                const x=i*10,y=F(r()*18)+39+j*9;
                a.poly([[x-15,y+37],[x-12,y+4],[x+3,y],[x+17,y+14],[x+20,y+46]],[sienna,plum,ash][j]);
            }
        }
        band(a,90,61,ash,ink,8);
        for(let i=0;i<340;i++){
            const x=F(480*r()),y=F(118*r()+35);
            a.hl(x,y,2+F(14*r()),i%6===1?orange:i%4?wood:sienna);
            if(i%7===0)a.hl(x,y,3,gold);
        }
        for(let s of [-1,1]){
            a.g.save();a.g.translate(s===1?480:0,0);a.g.scale(-s,1);
            a.poly([[-1,-1],[45,-1],[37,58],[64,63],[71,94],[119,116],[91,136],[1,152]],ink)
                .poly([[1,14],[60,-8],[92,-8],[53,30],[37,52],[0,49]],ash)
                .line(38,59,63,65,orange).line(68,94,117,116,tan);
            a.g.restore();
        }
        lampGlow(a,243,81,117,orange);
        // The remaining fragment has a burnt, irregular edge and a legible stamp.
        const pts=[[118,113],[124,88],[146,81],[151,66],[175,69],[187,61],[205,65],[224,54],[241,55],
            [263,51],[279,62],[304,57],[320,70],[328,76],[329,95],[347,108],[330,107],[322,116],
            [305,113],[296,126],[272,123],[255,130],[231,126],[212,137],[193,129],[183,133],[167,123],
            [150,128],[146,119],[126,121]];
        for(let [dy,c] of [[6,ink],[3,red],[2,orange],[0,sienna]])a.poly(pts.map(([x,y])=>[x,y+dy]),c);
        for(let [f,c] of [[.94,tan],[.88,cream]])a.poly(pts.map(([x,y])=>[240+(x-240)*f,93+(y-93)*f]),c);
        for(let j=0;j<6;j++)textLines(a,168,79+j*7,30,1,5,r,bronze);
        textLines(a,214,72,81,1,4,r,bronze);
        textLines(a,216,115,55,1,5,r,tan);
        box(a,207,78,85,33,cream,red);box(a,209,80,81,29,cream,red);
        Txt.draw(a.g,'PAID',250,80,{font:Txt.BIG,align:'center',col:red});
        for(let j=0;j<87;j++)a.px(157+F(r()*155),68+F(r()*48),j%3?white:shadow);
        for(let i=0;i<10;i++){
            const [x,y]=pts[i*3];
            a.ell(x,y,4,3,ash).hl(x-4,y+3,7,orange);
        }
        // The glass has caught light across two opposite edges.
        a.poly([[104,50],[128,50],[192,144],[169,144]],'#ffefd21e')
            .poly([[176,50],[184,50],[250,144],[243,144]],'#fffbeb25')
            .hl(103,50,271,'#ffeccc66').vl(103,50,94,'#ffeccc88')
            .hl(103,144,272,'#ffeccc69').vl(374,50,94,'#ffeccc73');
        for(let j=0;j<35;j++){
            const x=F(r()*480),y=F(r()*42);
            a.poly([[x-7,y],[x+4,y+1],[x+5,y+5],[x,y+4]],'#26192da6');
        }
    }
    function palm(a,x,y,k,col,lit){
        const g=a.g;g.save();g.translate(x,y);g.scale(k,k);
        a.poly([[-4,0],[-2,-20],[4,-44],[3,-70],[9,-70],[8,-40],[4,-19],[4,0]],col)
            .line(-4,0,1,-32,lit).line(1,-32,4,-58,lit);
        for(let j=0;j<12;j++)a.hl(-2+F(j*.56),-5*j-5,4,lit);
        for(const s of [-1,1])for(let j=0;j<6;j++){
            const len=17+j*4,peak=j*7-30;
            for(let i=0;i<len;i++){
                const f=i/len,u=6+s*i,v=R(-67+peak*f-15*sin(PI*f));
                if(i%5)a.line(u,v,u+s*3,v+R(8*(1-f)+2),col);
                a.vl(u,v,2,col).px(u,v-1,i%7?lit:col);
            }
        }
        a.ell(5,-63,5,7,col);g.restore();
    }
    function skyline(a,r,y,col,hi,lit){
        for(let x=-8;x<484;){
            const len=11+F(r()*19),h=5+F(r()*25);
            a.r(x,y-h,len,h,col).hl(x,y-h,len,hi).vl(x,y-h,h,hi);
            if(h>16){
                a.r(x+4,y-h-6,7,6,col).hl(x+4,y-h-6,7,hi);
                if(len>18)a.vl(x+len-6,y-h-13,14,col).hl(x+len-10,y-h-10,9,col);
            }
            for(let v=y-h+3;v<y-3;v+=6)for(let u=x+4;u<x+len-3;u+=6)
                a.r(u,v,2,3,r()>.66?lit:shadow);
            x+=len;
        }
    }
    function mosque(a,x,y,k,col,hi){
        const g=a.g;g.save();g.translate(x,y);g.scale(k,k);
        a.ell(0,-19,24,23,col).r(-34,-19,68,20,col).vl(0,-51,14,col).ell(0,-51,3,3,col)
            .hl(-34,-19,68,hi).hl(-32,-16,64,hi);
        for(let j=-3;j<=3;j++)a.r(7*j-1,-11,3,9,hi);
        for(let u of [-38,38]){
            a.r(u-4,-51,9,52,col).r(u-2,-63,5,19,col).poly([[u-3,-61],[u,-78],[u+3,-61]],col)
                .hl(u-5,-60,11,col).hl(u-6,-51,13,col).hl(u-5,-50,11,hi).vl(u-4,-48,47,hi)
                .r(u-7,-32,15,3,col).hl(u-6,-31,13,hi).r(u,-47,2,4,hi);
        }
        g.restore();
    }
    function river(a,r){
        band(a,0,82,'#101734','#66548e');stars(a,r);
        lampGlow(a,293,35,76,ice);a.ell(293,35,17,17,'#fff2d2');
        for(let j=0;j<65;j++)a.hl(F(r()*477),10+F(r()*45),8+F(58*r()),'#b5d1ec29');
        skyline(a,r,86,'#392e54','#88709a',cream);
        mosque(a,95,83,.92,plum,tan);mosque(a,386,89,.74,night,bronze);
        a.r(0,81,480,5,ink);band(a,86,70,'#396887','#112a4a');
        for(let j=0;j<267;j++){
            const x=F(r()*472),y=F(r()*64)+86;
            a.hl(x,y,F(r()*15)+2,j%3?'#698bc042':'#141e496c');
            if(j%5===0)a.hl(293+F((r()-.5)*(y-53)),y,2+F(r()*21),'#fff1b5a7');
        }
        for(let x of [22,97,124,270,360,389,426]){
            a.ell(x,82,1,1,paper);lampGlow(a,x,82,12,gold);
            for(let j=0;j<8;j++)a.hl(x+F(r()*8)-4,86+j*3,3+F(r()*4),'#ffcf8264');
        }
        // Lantern at the bow of the last lateen boat.
        a.ell(200,122,56,4,'#0c213eaa').poly([[137,106],[246,109],[263,104],[251,116],[231,120],[160,119],[146,116]],ink)
            .line(139,107,247,110,tan).hl(153,115,88,bronze).hl(153,116,86,gold)
            .r(181,100,47,9,plum).hl(180,99,49,cream).vl(207,48,58,ink).vl(208,49,57,cream)
            .poly([[168,19],[245,96],[190,87]],'#7e83a2')
            .poly([[168,19],[241,94],[190,83]],'#f5cbaf')
            .poly([[168,19],[216,82],[190,83]],'#b48fa2')
            .line(165,15,252,101,ink).line(166,15,253,101,paper).line(168,19,140,106,night)
            .line(168,19,158,7,ink).hl(183,62,25,white).hl(188,74,34,white);
        for(let x of [151,235]){
            a.vl(x,96,12,ink).r(x-1,95,3,5,gold).vl(x,96,3,ivory);lampGlow(a,x,97,20,gold);
        }
        a.poly([[0,106],[86,130],[173,151],[0,151]],ink).poly([[339,151],[480,112],[480,151]],ink);
        for(const [x,y,k] of [[32,139,1.31],[77,146,.87],[430,145,1.1],[472,138,1.45]])
            palm(a,x,y,k,ink,slate);
    }
    function laundry(a,r){
        band(a,0,H,'#79cbd6','#ffe5aa');
        a.ell(348,38,22,22,paper);lampGlow(a,348,38,67,cream);
        for(let j=0;j<45;j++)a.hl(F(r()*460),12+F(r()*50),8+F(r()*69),'#fff8e587');
        skyline(a,r,98,'#c99685','#ffdb9d',cream);mosque(a,284,105,1.15,'#ad6f67',paper);
        skyline(a,r,120,'#8a5261',tan,gold);
        a.r(0,117,480,34,bronze);skyline(a,r,140,'#71445b',tan,cream);
        for(let x of [24,97,421]){
            const h=x===97?54:21;
            box(a,x-35,h,70,134,bronze);
            for(let j=0;j<4;j++){
                for(let u of [x-15,x+15]){
                    box(a,u-10,h+j*29+5,20,22,night);
                    a.vl(u,h+j*29+6,18,cream).hl(u-8,h+j*29+11,18,tan);
                    for(const s of [-1,1])box(a,u+12*s-3,h+j*29+5,6,22,teal);
                }
                box(a,x-37,h+24+j*29,74,7,tan);
            }
            box(a,x-40,h-6,80,9,tan);box(a,x-15,h-16,30,12,sienna);
            a.vl(x,h-38,22,ink).hl(x-12,h-34,24,ink);
        }
        palm(a,395,151,1.09,slate,teal);palm(a,149,156,.81,slate,teal);
        a.r(0,136,480,15,wood).hl(0,136,480,gold);
        for(let k=0;k<3;k++)box(a,69+k*29,120,22,24,sienna);
        // Washing between rooftops in the morning sun.
        for(let j=0;j<410;j++)a.px(35+j,8+F(30*sin(j*PI/410)),wood);
        for(let i=0;i<8;i++){
            const x=53+i*29,y=8+F(30*sin((x-35)*PI/410)),col=[teal,paper,red,blue,ivory,tan,mint,red][i];
            a.poly([[x,y],[x+20,y+3],[x+23,y+31],[x+14,y+33],[x+11,y+19],[x+10,y+34],[x+1,y+32]],shadow)
                .poly([[x,y],[x+19,y+2],[x+22,y+28],[x+13,y+30],[x+10,y+16],[x+9,y+31],[x,y+30]],col)
                .line(x+3,y,x+4,y+27,white).vl(x+16,y+4,20,shadow)
                .r(x+2,y-1,2,5,wood).r(x+16,y,2,5,wood);
        }
        for(let j=0;j<4;j++){
            const x=310+j*24,h=22+F(r()*14);
            a.line(x-5,h-3,x,h,slate).line(x,h,x+5,h-2,slate);
        }
    }
    function openBook(a,r){
        band(a,0,H,wood,bronze);
        for(let j=0;j<168;j++)a.hl(F(r()*477),F(r()*149),4+F(r()*89),j%2?shadow:'#ffe3a921');
        for(let y=19;y<151;y+=32)a.hl(0,y,480,plum).hl(0,y+1,480,'#ffcca348');
        lampGlow(a,213,81,164,gold);
        a.poly([[120,12],[356,11],[397,145],[369,151],[80,144]],ink)
            .poly([[118,8],[356,8],[397,141],[81,141]],teal)
            .poly([[124,6],[227,12],[246,12],[345,6],[382,136],[90,136]],tan);
        for(let s of [-1,1]){
            a.g.save();a.g.translate(238,0);a.g.scale(s,1);
            a.poly([[0,14],[15,8],[60,4],[111,8],[140,131],[58,129],[18,131],[0,137]],s===1?paper:cream)
                .poly([[1,15],[15,8],[18,131],[1,135]],'#88344537').hl(31,23,67,bronze)
                .line(0,14,0,137,wood).line(5,14,5,133,white);
            textLines(a,24,33,78,4,7,r,bronze);textLines(a,25,107,86,3,8,r,bronze);
            for(let j=0;j<7;j++)glyph(a,28+j*12,65,tan,j);
            if(s===1){
                for(let j=0;j<3;j++)a.ell(45+j*24,87,10,10,tan).ell(45+j*24,87,9,9,cream);
                a.line(40,88,68,85,teal).line(68,85,95,89,teal).line(95,89,75,95,teal);
            }else textLines(a,27,80,83,3,7,r,sienna);
            a.g.restore();
        }
        a.r(247,4,9,139,red).vl(248,4,139,orange).poly([[247,143],[251,138],[256,143]],teal);
        box(a,391,47,48,46,ink);box(a,394,51,42,37,slate);box(a,399,33,33,21,night);
        a.ell(415,34,16,5,slate).ell(415,34,13,3,ink).vl(398,58,22,mist);
        box(a,403,57,26,25,cream);glyph(a,416,69,sienna,0);
        a.poly([[303,124],[307,112],[392,7],[400,10],[394,19],[313,117]],ink)
            .line(311,111,396,9,teal).line(308,112,394,8,mint).line(319,103,324,108,gold)
            .poly([[303,124],[307,112],[313,117]],gold);
        const x=71,y=73;
        a.ell(x+3,y+5,34,34,shadow).ell(x,y,34,34,ink).ell(x,y,33,33,tan).ell(x,y,30,30,gold)
            .ell(x,y,27,27,wood).ell(x,y,25,25,slate);
        for(let i=0;i<16;i++){
            const v=i*PI/8;
            a.line(x+R(cos(v)*20),y+R(sin(v)*20),x+R(cos(v)*24),y+R(sin(v)*24),i%4?paper:gold);
        }
        a.poly([[65,52],[79,71],[66,76]],orange).poly([[66,76],[79,71],[78,93]],paper)
            .ell(72,73,4,4,ink).ell(72,73,3,3,gold);
    }
    function plateau(a,r){
        band(a,0,105,'#655889','#ffb469');a.ell(331,52,25,25,cream);lampGlow(a,331,52,89,gold);
        for(let j=0;j<74;j++)a.hl(F(r()*465),8+F(r()*60),13+F(r()*57),'#ffd9be53');
        for(const [x,y,h] of [[295,94,34],[223,93,54],[118,94,76]]){
            a.poly([[x-h*1.18,y],[x,y-h],[x+h*1.37,y]],wood)
                .poly([[x+h*.15,y],[x,y-h],[x+h*1.37,y]],bronze)
                .line(x+1,y-h+1,x+h*1.37,y,gold);
            for(let j=5;j<h;j+=4)a.hl(x+.12*j,y-h+j,1.13*j,'#ffcb975e');
        }
        band(a,91,61,sienna,tan,9);
        for(let j=0;j<222;j++)a.hl(F(r()*476),92+F(r()*56),F(r()*45),j%3?shadow:'#ffbd7355');
        a.poly([[216,91],[249,91],[411,151],[62,151]],ink).poly([[224,91],[245,91],[391,151],[82,151]],'#4c4052');
        a.line(216,91,64,150,cream).line(249,91,409,150,cream);
        for(let y=91;y<151;y+=F((y-91)*.36)+3){
            const k=R((y-91)*.12);a.r(233-k,y,k+1,k*2+1,paper);
        }
        for(let j=0;j<5;j++){
            const x=198-j*j*10,y=91+j*j*3,h=18+j*j*6;
            a.r(x,y-h,2+j,h,ink).r(x-6-j*3,y-h+4,14+j*7,j+1,ink);
            if(j<4)a.line(x,y-h+5,x-10*(2*j+1),y-h+5-(2*j+1)*3,ink);
        }
        for(let x of [332,369,454])palm(a,x,97,.55+(x-330)*.004,wood,bronze);
        // A dusty utility wagon with luggage tied to the roof.
        a.ell(282,132,45,5,shadow).r(250,103,62,29,ink).r(254,93,54,21,ink)
            .r(256,94,50,18,tan).r(253,105,57,21,bronze).r(257,97,48,14,night)
            .r(260,99,42,10,blue).hl(260,99,42,mist).vl(280,97,14,ink)
            .r(255,122,55,5,ink).hl(254,122,55,cream)
            .r(273,116,16,6,cream).hl(275,118,12,wood).r(259,90,44,3,ink);
        box(a,263,83,22,8,teal);box(a,284,81,15,10,wood);
        for(let x of [258,303])a.r(x-4,126,9,8,ink).r(x-4,113,9,5,orange).hl(x-3,114,7,cream);
    }
    const paintings={reveal:discovery,reseal:nightShift,sell:vault,burn:embers,water:river,day:laundry,book:openBook,road:plateau};
    function art(name){
        if(!plates.has(name)){
            const [image,g]=mk(w,H),a=pa(g);
            paintings[name](a,rng('library.'+name));
            for(let i=0;i<7;i++){
                const col=ink+'0d';
                a.r(0,0,(i+1)*10,H,col).r(w-(i+1)*10,0,(i+1)*10,H,col);
                a.r(0,H-2-i*2,w,2+i*2,col);
            }
            plates.set(name,image);
        }
        return plates.get(name);
    }
    function movement(a,t,name){
        if(name==='water'){
            for(let i=0;i<15;i++){
                const x=289+R(25*sin(t*.75+i*2)),y=90+3*i;
                a.hl(x,y,6+R(3*cos(i+t)),'#fffddc9e');
                if(i<9)a.hl(146+i*13+R(4*sin(t)),122+i%3*2,7,'#9eebec70');
            }
        }else if(name==='burn'){
            for(let j=0;j<39;j++){
                const x=R(8+hash2(j,324)*451+8*sin(t+j*.36)),y=R(76-(j*32.2+t*(14+j%7))%85);
                a.r(x,y,j%3?1:2,j%2?2:3,j%2?cream:orange).px(x,y+3,gold);
            }
        }else if(name==='reseal'){
            for(let [x,y] of [[351,110],[90,86]])a.ell(x,y,R(14+sin(t*4)*2),16,'#ffe1a638');
        }else if(name==='sell'){
            if(F(t*1.5)%2)lampGlow(a,338,60,18,orange);
        }else{
            for(let j=0;j<16;j++){
                const v=F((j*31+t*4)%H);
                a.px(R(hash2(j,56)*455+8+4*cos(j+t*.4)),v,'#fff9cbbe');
            }
        }
    }
    // The final leaf belongs to this journey. Print the player's actual
    // first and last photographs, or a view of a town on their itinerary
    // when no exposure was made. Do not borrow pictures for an old account.
    const leaves=new WeakMap();
    function photograph(a,c,x,y,ref,from){
        const g=a.g;
        const n=ref?.ch||from,def=Voyage.definition(c,n);
        const d={ch:n,t:0,time:ref?.time??800,def,f:c.f};
        d.places=def.places.map(([id,name,kind],i)=>{
            const [x,y]=VoyageArt.layout(n,i);return {id,name,kind,i,x,y};
        });
        const p=d.places[ref?.i];
        box(a,x+3,y+4,139,96,wood);
        box(a,x,y,139,96,paper);
        g.save();g.beginPath();g.rect(x+5,y+5,129,69);g.clip();g.translate(x+5,y+5);
        if(p&&ref.inside){
            d.room=p.id;g.scale(.27,.27);
            if(ref.lane&&Crossings.find(d,p)>=0)LanternArt.photo(g,d,p,ref);
            else VoyageArt.room(g,d,p);
        }else{
            VoyageArt.vista(g,d,0,0,129,69);
            if(p){g.scale(.4,.4);VoyageArt.building(g,d,p,p.x-161,p.y-156);}
        }
        g.restore();
        text(g,p?ref.title:def.title,x+69,y+77,wood,'center',122);
        gem(a,x+68,y,4,wood);gem(a,x+68,y-1,3,red);
    }
    function keepsake(g,c){
        if(!leaves.has(c)){
            const [sheet,ctx]=mk(480,H),a=pa(ctx);
            ctx.drawImage(art('book'),0,0);
            a.r(0,0,480,H,'#2616327c');
            const pics=c.gallery||[],route=c.route;
            photograph(a,c,15,14,pics[pics.length-1],route[0]||4);
            photograph(a,c,326,14,pics.length>1?pics[0]:null,route[route.length-1]||14);
            box(a,171,9,138,104,night);
            const pos=Voyage.roman,frame=GizaArt.preview(c.sheet,DIR.down);
            for(let j=0;j<42;j++){
                const x=F(hash2(j,21)*130)+175,y=12+F(hash2(j,72)*73);
                a.px(x,y,j%4?mist:gold);
            }
            lampGlow(a,241,53,74,gold);
            ctx.drawImage(frame,196,12,88,80);
            text(ctx,c.name,240,91,ivory,'center',130);
            // A brass binding records the actual stops. A missed chapter
            // stays absent. The northern diversion keeps its own artwork.
            a.r(0,121,480,30,ink).hl(0,121,480,gold);
            const stops=[1,2,3,...route],span=420/max(1,stops.length-1);
            for(let j=0;j<stops.length;j++){
                const u=30+R(j*span),n=stops[j];
                if(j) a.hl(u-R(span)+11,136,max(1,R(span)-22),bronze);
                text(ctx,pos[n],u,129,n===14?gold:paper,'center',24);
            }
            leaves.set(c,sheet);
        }
        g.drawImage(leaves.get(c),0,0);
    }
    // The Book has an outcome independent of the collection. This plate
    // makes that distinction visible without replacing the written record.
    function cedar(g,c,t){
        const a=pa(g),book=c.f.ch14_book;
        const burned=book==='burn'||book==='sealed'&&c.f.bc3_library==='burn';
        g.drawImage(art(book==='return'?'water':'book'),0,0);
        a.r(0,0,480,H,burned?'#35102ac5':'#1810299e');
        g.save();
        const rise=Game.set.motion?0:R(12*Math.exp(-2.6*t));
        g.translate(0,rise);
        a.ell(239,126,157,12,'#110e23ad');
        const edge=burned?ash:wood,core=burned?'#302537':bronze,high=burned?'#964037':tan;
        box(a,124,58,232,62,edge);
        a.poly([[124,58],[143,27],[337,27],[356,58]],ink)
            .poly([[128,57],[145,29],[335,29],[351,57]],core);
        box(a,126,63,228,54,core);
        for(let i=0;i<53;i++){
            const x=132+F(hash2(i,8)*182),y=70+F(hash2(i,19)*43);
            a.hl(x,y,5+F(hash2(i,22)*28),i%3?shadow:'#ffebba38');
        }
        if(book==='read'){
            // The lift is already complete when the player requests reduced motion.
            const dy=Game.set.motion?34:R(34*(1-Math.exp(-3*t)));
            box(a,127,58-dy,226,dy+3,ink);
            box(a,123,53-dy,234,10,edge);a.hl(125,54-dy,227,gold);
            if(dy>11){
                a.r(146,62-dy,185,dy-6,cream).vl(237,63-dy,dy-6,tan);
                if(dy>24)for(let j=0;j<14;j++)glyph(a,155+13*j,46,bronze,j);
                lampGlow(a,240,54,119,gold);
            }
        }else box(a,123,54,234,10,edge);
        for(const u of [148,314]){
            box(a,u,53,16,66,high);a.vl(u+3,56,59,burned?wood:gold);
            for(const y of [66,107])a.ell(u+8,y,3,3,ink).ell(u+8,y-1,2,2,high);
        }
        for(let j=0;j<7;j++)glyph(a,181+j*20,93,burned?ash:cream,j);
        if(book!=='read'){
            a.r(237,27,6,91,edge).vl(238,28,87,high).hl(126,72,228,high);
            a.ell(240,71,15,15,ink).ell(240,70,13,14,burned?ash:red);
            if(!burned){a.ell(240,69,9,10,sienna);glyph(a,240,69,cream,1);}
        }
        if(book==='taken'){
            box(a,267,65,45,28,paper);a.hl(270,68,37,red);
            for(let i=0;i<8;i++)a.vl(271+i*4,74,13,ink);
        }
        g.restore();
        if(burned){
            lampGlow(a,210,113,120,orange);
            for(let i=0;i<38;i++){
                const u=R(116+hash2(i,61)*244+sin(t+i)*4),v=F(123-(t*(8+i%14)+i*31)%112);
                a.hl(u,v,i%3+1,i%4===0?cream:orange);
            }
        }else if(book==='return'){
            for(let i=0;i<42;i++){
                const x=R(116+i*6);a.ell(x,122,15,2+i%11,tan).hl(x,121-i%11,7,cream);
            }
        }
    }
    // Native title and body sizes are kept intact by taking vertical space
    // from the picture on a longer page. Scripted pages normally use 3–6 rows.
    let lastPage,layout;
    function compose(p){
        if(p===lastPage)return layout;
        const rows=Txt.wrap(p.body||'',420);
        const h=H-max(0,rows.length-6)*14;
        const title=Txt.make(p.title||'',cream,Txt.BIG);
        const tw=min(336,title.width);
        const name=Object.prototype.hasOwnProperty.call(paintings,p.art)?p.art:'book';
        lastPage=p;
        layout={name,rows,title,tw,h:max(28,h)};
        return layout;
    }
    function draw(g,c){
        const b=c.credits,pages=b.archive||c.report,p=pages[b.index];
        if(!p)return;
        const {name,h,title,tw,rows}=compose(p),a=pa(g);
        const accent=({reveal:mint,reseal:gold,sell:mist,burn:'#ff9765'})[name]||gold;
        g.save();g.imageSmoothingEnabled=false;
        a.r(0,0,480,300,ink).r(0,h,480,273-h,'#101f33');
        g.save();
        if(h!==H)g.scale(1,h/H);
        if(!b.archive&&p.title==='The cedar box')cedar(g,c,Game.set.motion?0:b.t||0);
        else if(!b.archive&&b.index===pages.length-1&&p.title==='The Codex of Giza')keepsake(g,c);
        else{
            g.drawImage(art(name),0,0);
            if(!Game.set.motion)movement(a,b.t||0,name);
        }
        g.restore();
        a.hl(0,h,480,bronze).hl(27,h,425,accent);
        gem(a,22,h,4,accent);gem(a,458,h,4,accent);
        g.drawImage(title,29,h+2,tw,28);
        text(g,(b.index+1)+'  /  '+pages.length,449,h+11,accent,'right',80);
        const step=min(14,(242-h)/max(1,rows.length));
        rows.forEach((s,j)=>text(g,s,29,h+31+R(j*step),ivory));
        a.hl(0,273,480,slate).hl(29,273,R(422*(b.index+1)/pages.length),accent);
        text(g,'Esc   Close',29,281,mist,'left',118);
        if(b.index>0)text(g,'←   Back',240,281,paper,'center',108);
        text(g,b.index+1===pages.length?'E  /  →   Finish':'E  /  →   Next',449,281,mint,'right',143);
        g.restore();
    }
    return {draw};
})();
