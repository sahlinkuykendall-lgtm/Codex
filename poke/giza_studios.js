// The four work rooms have individual work surfaces and working equipment.
// Backgrounds and object art are painted at room entry, on the original
// canvases so none of the furniture's interaction or collision bounds move.
const GizaStudios=(()=>{
    const ink='#171c34', dark='#323045', iron='#597184', steel='#96b6bd', light='#fff2c9',
        mint='#99f2da', sea='#237574', blue='#21516b', red='#ae3737', rust='#ad5037',
        oak='#79473d', brass='#ce8551', sun='#ffbd57', wine='#471f39', paper='#ffe4a6';
    const {sin,cos,floor,round,PI}=Math;
    function rim(a,x,y,w,h,color,edge=ink){
        return a.r(x,y,w,h,edge).r(x+1,y+1,w-2,h-2,color);
    }
    function surface(m,x,draw){
        const e=m.ents.find(q=>q.x===x&&q.spr);
        if(e)draw(pa(e.spr.c.getContext('2d')));
    }
    function haze(a,x,y,r,c){
        const g=a.g, l=g.createRadialGradient(x,y,0,x,y,r);
        l.addColorStop(0,c+'99');l.addColorStop(.49,c+'2d');l.addColorStop(1,c+'00');
        g.save();g.globalCompositeOperation='screen';g.fillStyle=l;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
    }
    function enamel(a,x,y,w,s,c){
        rim(a,x,y,w,11,c).hl(x+1,y+1,w-2,'#ffffff70').px(x+2,y+3,light).px(x+w-3,y+7,light);
        miniText(a,s,x+(w>>1),y+3,light,true);
    }
    function blueprint(a,x,y){
        rim(a,x,y,21,25,'#286484').hl(x+2,y+2,17,mint).r(x+3,y+5,7,7,steel)
          .r(x+4,y+6,5,5,blue).line(x+9,y+7,x+14,y+7,mint).vl(x+14,y+7,6,mint)
          .ell(x+14,y+13,2,2,steel).px(x+14,y+13,blue).hl(x+3,y+17,12,light)
          .hl(x+3,y+19,9,steel).hl(x+3,y+21,15,steel).px(x+10,y+1,sun);
    }
    function mat(a,x,y,w,h,edge,base){
        a.r(x+2,y+3,w,h,'#1d102f55').r(x,y,w,h,edge).r(x+2,y+2,w-4,h-4,base);
        for(let j=4;j<h-3;j+=3)a.hl(x+3,y+j,w-6,'#09132543').hl(x+3,y+j+1,w-6,'#f6dcac13');
        for(const u of [x+3,x+w-4])for(const v of [y+3,y+h-4])a.px(u,v,brass);
    }
    function windowBox(a,x,w){
        rim(a,x,9,w,37,blue).r(x+2,11,w-4,31,'#222e58').r(x+2,24,w-4,18,'#455286');
        for(let i=0;i<27;i++)a.px(x+3+hash2(i,9)*(w-6),12+hash2(i,2)*12,steel);
        a.ell(x+w-15,21,6,6,light).ell(x+w-12,19,5,5,'#222e58');
        const u=x+round(w*.38);
        a.poly([[u-16,41],[u,21],[u+17,41]],ink).poly([[u-16,41],[u,21],[u-4,41]],'#be8069')
          .r(x+2,37,w-4,6,ink);
        for(let j=0;j<7;j++)a.hl(x+4+hash2(j,7)*(w-10),37+j%3,2,j%3?sun:mint);
        for(let j=1;j<4;j++)a.r(x+round(j*w/4),10,2,33,ink).vl(x+round(j*w/4),10,33,iron);
        a.r(x-2,43,w+4,4,ink).hl(x-1,43,w+2,brass).hl(x+1,44,w-2,oak);
    }
    function desk(a,w,c){
        rim(a,1,4,w-2,26,oak).r(2,5,w-4,19,c).hl(2,5,w-4,'#fff1c7ad')
          .hl(2,24,w-4,ink).hl(2,25,w-4,brass);
        for(let i=9;i<24;i+=4)a.hl(3,i,w-6,'#46193235');
        for(const u of [3,w-8])a.r(u,28,5,7,ink).r(u+1,29,2,4,brass);
    }
    function coils(a,x,y,pitch,hue){
        a.vl(x,6,17,ink);
        for(let j=4;j>0;j--)a.ell(x,y,j*2+2,j*2+pitch,ink).ell(x,y,j*2+1,j*2+pitch-1,hue);
        a.ell(x,y,3,1+pitch,dark).vl(x-8,y,17,hue).hl(x-2,y-11,5,steel);
    }
    function lantern(a,x,y){
        a.vl(x,3,y,ink).r(x-1,y-3,3,5,brass).r(x-4,y,9,10,ink).r(x-3,y+1,7,8,sun)
          .r(x-2,y+1,5,6,light).hl(x-4,y+10,9,brass)
          .poly([[x-7,y+2],[x-2,y-2],[x+2,y-2],[x+8,y+2]],dark).hl(x-6,y+2,13,sun);
        haze(a,x,y+5,25,'#ff9b31');
    }

    function dig(m,a){
        // A wheelbarrow has tracked the yellow limestone dust up from the field.
        const R=rng('dig-dust');
        a.r(9,56,270,127,'#d1824a29');
        for(const [x,y,w,h] of [[181,148,36,15],[145,174,19,8],[223,137,36,13],[47,139,38,17],[111,76,34,6]]){
            a.ell(x,y,w,h,'#ffbd6930');
            for(let j=0;j<74;j++){
                const th=R()*2*PI,r=R()*1.3;
                a.hl(x+cos(th)*w*r,y+sin(th)*h*r,1+R()*4,j%3?'#ffd3767a':'#68332f73');
            }
        }
        for(let j=0;j<22;j++){
            const x=142+round(69*sin(j*.067)),y=176-j*2;
            a.line(x,y,x+4,y-2,'#6c40418c').line(x+3,y+1,x+5,y,'#ffd29591');
        }
        for(let i=0;i<8;i++){
            const x=132-7*i+6*(i%2),y=164-i*11;
            a.r(x,y,5,2,'#73434468').line(x-2,y-5,x+2,y-6,'#622e2866').hl(x-1,y-3,5,'#683a3161');
        }
        mat(a,14,118,76,35,'#735148','#864942');
        for(let x=17;x<85;x+=7)a.line(x,119,x+3,121,paper).line(x,149,x+3,151,sun);
        // Worn bay numbers on the floor where the loaded equipment stands.
        for(const [x,y] of [[198,132],[245,132],[213,80],[243,80]]){
            a.hl(x,y,14,'#ffe5aaab').hl(x,y+1,14,'#ffe5aa71');
            for(let i=0;i<3;i++)a.line(x+4*i,y+2,x+4*i+3,y+5,'#f6b55a91');
        }
        a.line(198,143,198,151,brass).hl(198,152,18,paper)
          .line(259,142,259,151,brass).hl(242,152,18,paper);
        for(const x of [15,107,220])haze(a,x,72,47,'#ffa136');
        // A zinc strip along the wall catches the light above the toolboard.
        a.r(9,44,270,5,'#273747').hl(9,44,270,steel).hl(9,51,270,brass);
        rim(a,73,8,77,47,'#563844').hl(75,10,73,brass);
        for(let j=0;j<4;j++)a.hl(75,12+10*j,73,'#382433').hl(75,13+10*j,73,oak);
        enamel(a,82,11,60,'GIZA  /  A',sea);
        for(let i=0;i<6;i++){
            const x=81+i*10;
            rim(a,x,23,10,10,dark).px(x+6,33,brass);
            miniText(a,i+1,x+4,25,sun,true);
        }
        windowBox(a,159,56);
        for(const [x,c] of [[232,brass],[256,'#c69156']])coils(a,x,27,4,c);
        a.poly([[161,56],[213,56],[188,99],[126,99]],'#aedfff1c');
        for(let i=0;i<4;i++)a.line(162+i*13,56,132+i*14,94,'#f1fccf19');
        lantern(a,67,13);lantern(a,223,15);
        rim(a,27,9,34,39,oak).r(29,11,30,35,brass).r(31,13,26,31,ink).r(32,14,24,29,paper)
          .r(38,11,12,5,iron).hl(39,11,10,light).hl(35,19,18,red);
        for(let j=0;j<5;j++)a.hl(35,23+j*3,9+j%3*3,oak).px(52,23+j*3,red);
        a.line(45,40,51,37,red).hl(49,40,5,red);
        haze(a,49,21,32,'#ffb448');
        surface(m,222,b=>{
            b.g.clearRect(0,0,32,26);
            for(const [x,y,w,h] of [[0,12,31,13],[2,7,29,14],[1,2,28,13]]){
                rim(b,x,y,w,h,oak).hl(x+1,y+1,w-2,sun).r(x+2,y+2,w-4,h-6,iron);
                for(let u=x+3;u<x+w-3;u+=3)b.vl(u,y+2,h-6,steel);
                for(let v=y+3;v<y+h-4;v+=3)b.hl(x+2,v,w-4,dark);
                b.hl(x+1,y+h-4,w-2,brass).hl(x+9,y+h-3,9,paper);
            }
        });
        surface(m,20,b=>{
            b.hl(2,2,58,paper);
            for(let j=0;j<3;j++){
                const x=4+j*19;
                b.r(x,14,14,4,light).hl(x+2,15,8,red).hl(x+2,16,4,ink);
            }
            b.ell(48,9,2,2,sea).px(47,8,mint);
        });
        surface(m,204,b=>{
            for(let i=0;i<12;i++)b.hl(9+R()*19,4+R()*5,2,i%2?paper:oak);
            b.ell(11,24,2,2,sun).px(11,24,ink).hl(35,15,7,brass);
        });
        surface(m,150,b=>{for(let j=0;j<2;j++)b.hl(4+j*13,j*4+12,9,iron).hl(5+j*13,j*4+13,4,steel);});
    }

    function shop(m,a){
        // Repair line in blue enamel. Rubber insulating mat under the chair.
        a.r(9,56,302,127,'#10527340');
        mat(a,46,73,96,52,blue,'#29656b');
        for(let x=49;x<138;x+=8)a.line(x,119,x+4,122,sun).line(x+1,119,x+5,122,brass);
        mat(a,229,112,63,38,oak,'#953f37');
        for(const j of [115,145])a.hl(232,j,57,sun).hl(237,j+1,47,brass);
        // Extension cable looped away from the central aisle.
        for(const c of [ink,'#ce6422']){
            const o=c===ink?1:0;
            const path=[[148,55],[148,82],[165,90],[193,90],[207,103],[200,116],[183,117],[178,107],[185,101],[202,107],[220,101],[230,85],[248,80]];
            for(let i=1;i<path.length;i++){
                const [x,y]=path[i-1],[u,v]=path[i];
                a.line(x+o,y+o,u+o,v+o,c).line(x,y+o,u,v+o,c);
            }
        }
        windowBox(a,225,62);
        blueprint(a,168,13);coils(a,29,21,6,rust);
        rim(a,49,8,94,37,'#794636').hl(51,9,90,brass).hl(51,41,90,sun);
        for(let i=0;i<10;i++){
            const x=56+i*9,y=37-i%4*2;
            a.r(x-2,14,6,7,ink).r(x-1,14,4,6,i%3?steel:sun).r(x,14,2,3,oak)
             .r(x,20,3,y-19,ink).vl(x,20,y-23,steel).r(x-1,y-5,5,6,ink)
             .r(x,y-5,3,5,i%2?sea:rust).px(x+1,y-2,light).px(x,11,sun);
        }
        for(const x of [154,296])lantern(a,x,11);
        for(const [x,y,r] of [[38,128,67],[202,75,59],[108,68,40]])haze(a,x,y,r,'#ffb54a');
        for(const x of [232,287])for(let j=117;j<144;j+=5)a.r(x,j,2,2,sun);
        for(let j=0;j<6;j++){
            const x=240+j*8;
            a.line(x,141,x+3,138,brass).line(x+3,138,x+6,141,sun);
        }
        for(const [x,y,r] of [[200,112,12],[181,126,4],[171,123,2],[213,125,2],[176,130,1]]){
            a.ell(x,y,r,r*.6,'#131a3660').hl(x-3,y-1,4,'#e4c58466');
        }
        surface(m,51,b=>{
            desk(b,90,'#c4824c');
            // Wood-cased tape machine with a mesh speaker and VU meter.
            rim(b,5,2,53,21,oak).r(7,3,49,18,iron).hl(7,3,49,steel);
            rim(b,8,5,16,15,dark);
            for(let j=0;j<5;j++)for(let i=0;i<5;i++)b.px(10+3*i,6+3*j,steel);
            rim(b,25,5,21,11,ink).hl(27,6,17,paper).hl(31,14,8,steel);
            for(const x of [30,40])b.ell(x,10,3,3,brass).ell(x,10,2,2,paper).px(x,10,ink);
            rim(b,47,5,8,7,sun).line(49,9,51,7,red);
            b.ell(51,15,2,2,dark).px(51,14,light);
            for(let i=0;i<6;i++)b.r(26+3*i,17,2,3,i?steel:red);
            rim(b,62,7,15,12,paper).hl(64,9,11,red).hl(64,12,8,blue).hl(64,14,10,blue);
            b.ell(80,15,4,3,light).ell(80,14,3,2,oak).hl(79,13,2,sun).hl(2,26,85,steel);
        });
        surface(m,244,b=>{
            rim(b,0,2,35,24,blue).hl(2,3,31,steel).r(2,5,31,11,ink).hl(2,16,31,sun);
            for(let i=0;i<6;i++)b.r(5+4*i,7+i%2*3,2,5,i%2?steel:rust);
            rim(b,8,17,19,8,brass);miniText(b,'BITS',10,19,ink);
        });
        // Ginger cat curled up on Mounir's chair, as promised.
        surface(m,105,b=>{
            b.ell(8,12,7,5,ink).ell(8,12,6,4,'#ea8745').hl(4,14,8,paper);
            for(let j=0;j<3;j++)b.vl(7+j*2,9,3-j,oak);
            b.r(0,6,3,6,ink).r(6,6,3,6,ink).r(1,9,7,6,ink).r(1,7,1,5,sun).r(7,7,1,5,sun)
                .r(1,10,7,4,sun).hl(2,11,2,ink).hl(5,11,2,ink).hl(2,13,5,paper).px(4,12,red)
                .r(13,13,3,7,ink).vl(14,13,6,sun).px(14,16,oak);
        });
    }
    function ward(m,a){
        // Paint line, curtain rails and privacy screens at the head of the beds.
        for(const x of [12,217]){
            a.hl(x,7,89,'#fcfacc').hl(x,33,89,sea).hl(x,48,89,mint).hl(x,49,89,blue);
            for(let j=x+7;j<x+85;j+=13)a.vl(j,35,13,'#182c4350').px(j+1,35,mint);
        }
        for(const x of [91,217]){
            a.r(x-4,7,21,3,ink).hl(x-3,7,19,sun);
            for(let j=0;j<4;j++){
                const u=x+4*j;
                a.r(u,9,4,49,blue).r(u+1,10,2,47,j%2?'#309993':'#278284').vl(u,11,41,'#6ae8cd')
                  .hl(u,49,4,light).hl(u,51,4,mint).px(u+1,7,paper);
            }
            a.r(x-1,33,18,5,blue).hl(x,34,16,sun).hl(x,35,16,brass);
        }
        // Enamel plate and thermometer chart.
        for(const x of [242,283])for(const y of [11,36])a.ell(x,y,1,1,iron).px(x,y,light);
        a.hl(244,10,37,light).hl(248,37,28,sun);
        rim(a,65,10,17,23,steel).r(67,12,13,18,light).hl(68,14,11,sea);
        for(let j=0;j<4;j++)a.hl(68,17+j*3,11,steel);
        a.line(68,21,72,25,red).line(72,25,75,18,red).line(75,18,78,21,red);
        rim(a,19,15,18,26,sea).hl(20,16,16,mint);
        for(let j=0;j<2;j++)a.r(22,19+j*9,12,7,light).hl(24,21+j*9,8,brass).hl(24,23+j*9,6,iron);
        a.hl(13,41,28,ink).hl(13,42,28,steel);
        a.r(8,57,304,124,'#74e4ea15');
        // Aqua glazed border tiles with inset diamonds mark the ward aisle.
        for(let i=0;i<19;i++)for(let j=0;j<8;j++){
            const x=8+16*i,y=56+16*j;
            if((j===7 && Math.abs(i-9)>1)||!i||i===18||!j){
                a.r(x,y,15,15,'#2a7989ad').hl(x,y,15,mint)
                  .poly([[x+7,y+2],[x+13,y+7],[x+7,y+13],[x+2,y+7]],blue)
                  .poly([[x+7,y+4],[x+11,y+7],[x+7,y+11],[x+4,y+7]],'#8dcfc3').px(x+7,y+7,light);
            }else if((j+i)%3===0) a.hl(x+2,y+2,11,'#d9ffe962').hl(x+2,y+3,3,'#d9ffe979');
        }
        for(const x of [19,242]){
            a.r(x,117,66,9,blue).r(x+1,118,64,7,sea);
            for(let u=x+4;u<x+64;u+=5)a.vl(u,119,5,'#70b7a7');
        }
        for(const x of [32,255]){
            // Ticking, turned-down sheets, steel frame and rolled gauze.
            surface(m,x,b=>{
                rim(b,1,2,28,47,steel).r(3,4,24,42,light).hl(4,4,22,mint);
                rim(b,5,6,20,9,'#fffced','#7099a2').hl(6,13,18,'#d8ceba').hl(7,11,5,'#ebdfbc');
                b.r(2,18,26,28,sea).r(4,18,22,27,'#54bcb2').hl(2,18,26,blue)
                 .r(2,18,26,4,'#eaeac8').hl(3,18,24,light).hl(5,22,18,blue)
                 .hl(3,37,24,light).hl(3,39,24,mint).hl(4,44,22,blue)
                 .vl(5,23,12,'#9ae5bf').vl(24,26,17,'#388e8c').vl(22,29,6,sea);
                for(let u=2;u<29;u+=24){
                    b.r(u,44,3,7,ink).vl(u+1,44,6,steel).px(u+1,44,light);
                }
                b.hl(3,46,24,steel).hl(3,47,24,blue);
                if(x===32)b.r(18,32,7,3,blue).r(19,31,6,3,light).vl(22,31,3,rust);
            });
            a.r(x-6,50,3,73,ink).vl(x-5,51,71,paper).hl(x-6,50,14,ink)
              .r(x-2,51,8,12,sea).r(x-1,52,6,6,mint).hl(x,53,3,light).hl(x,60,4,steel);
            a.vl(x-3,64,34,light).vl(x-4,64,34,sea).line(x-3,98,x+3,101,light);
        }
        // Linen stack, tape and labels on the storage drawers.
        surface(m,118,b=>{
            b.r(54,3,21,8,ink).r(55,4,19,6,light).hl(55,7,19,steel)
             .ell(58,14,4,3,paper).ell(58,13,2,1,iron).hl(4,20,76,steel);
            for(let x=4;x<81;x+=20)b.r(x+2,27,10,4,light).hl(x+4,28,6,sea).px(x+14,26,sun);
        });
        surface(m,66,b=>{
            desk(b,78,'#bf794d');
            rim(b,16,5,36,19,red).r(17,6,16,15,light).r(34,6,16,15,paper)
             .hl(19,8,11,red).hl(37,8,11,blue).r(41,18,3,7,rust);
            for(let j=0;j<4;j++)b.hl(19,11+2*j,9+j%3,iron).hl(36,11+2*j,12-j,blue);
            b.line(54,20,61,8,ink).line(55,20,62,8,steel).px(55,20,ink);
            rim(b,4,4,10,14,sea).hl(5,5,8,mint).r(8,1,3,6,iron).r(6,8,6,6,light).hl(7,10,4,red);
            b.ell(68,15,4,3,light).ell(68,14,3,2,oak).hl(67,13,3,sun);
        });
        for(let j=0;j<4;j++){
            const x=108+j*25;
            a.r(x,43,21,2,steel).hl(x,43,21,paper);
            for(let v=12;v<41;v+=7)a.hl(x+2,v,17,'#93e1fb34');
        }
        for(const x of [31,254]){
            a.r(x+7,53,23,10,'#327485').hl(x+7,52,23,ink).hl(x+7,53,23,mint);
            for(let i=0;i<5;i++)a.vl(x+i*5+8,55,7,steel);
        }
        a.r(138,148,40,32,'#acffff27');
        a.hl(139,148,39,mint).hl(139,150,39,sea);
        haze(a,129,73,74,'#abe6ef');haze(a,104,134,54,'#ffca6b');
    }

    function lab(m,a){
        // Gathered blackout curtains, wash line and a draining rack in the wet aisle.
        for(const x of [9,294])for(let i=0;i<4;i++){
            const u=x+i*4;
            a.r(u,7,4,64,wine).r(u+1,8,2,61,i%2?'#aa2843':'#7c2847').vl(u+2,10,39,'#fa5e49')
              .hl(u,48,4,brass).hl(u,50,4,sun);
        }
        for(const x of [34,285]){
            a.r(x-8,11,17,4,ink).hl(x-6,11,13,brass).r(x-8,24,17,3,ink).hl(x-6,24,13,sun);
            for(const u of [x-5,x+5])a.vl(u,15,9,oak);
        }
        // Contact prints show an excavation, a columned hall and the camp lorry.
        for(let j=0;j<2;j++){
            const x=55+37*j,y=j?15:12;
            const u=j?240:203;
            for(const l of [x,u]){
                a.r(l+1,y+2,21,17,'#283253').r(l+1,y+12,21,7,'#7d8199').hl(l+1,y+16,21,iron);
            }
            if(!j){
                a.poly([[x+1,y+14],[x+11,y+3],[x+21,y+14]],ink)
                 .poly([[x+1,y+14],[x+11,y+3],[x+9,y+14]],steel).ell(x+17,y+6,2,2,paper);
                a.r(u+2,y+10,16,4,ink).r(u+12,y+7,6,5,ink).r(u+13,y+8,4,2,steel)
                 .ell(u+6,y+14,2,2,dark).ell(u+15,y+14,2,2,dark).hl(u+3,y+9,8,steel);
            }else{
                for(const l of [x,u]){
                    a.hl(l+2,y+5,18,steel).hl(l+2,y+6,18,ink);
                    for(let i=0;i<4;i++)a.r(l+3+4*i,y+7,3,8,ink).vl(l+4+4*i,y+7,8,steel);
                }
            }
        }
        mat(a,17,78,95,24,ink,'#5a2840');mat(a,118,83,83,28,ink,'#742743');
        for(let x=21;x<107;x+=6)a.vl(x,85,12,'#c44f50').vl(x+2,85,12,ink);
        // Black emulsion, scuffed red rubber, narrow reflections below each lamp.
        const R=rng('lab tiles');
        for(const x of [33,284])for(let n=0;n<42;n++){
            const y=82+R()*96;
            a.hl(x-8+R()*14,y,2+R()*8,n%2?'#f5483f31':'#ffcc7e23');
        }
        a.r(9,140,302,38,'#200d282e');
        for(const x of [16,18,301,303])a.vl(x,73,98,ink);
        // A dim reflection from each safelight fades into the wet floor.
        for(const x of [42,275]){
            haze(a,x,86,72,'#ff4222');
            for(let j=0;j<17;j++)a.hl(x-24+R()*30,88+R()*15,2+R()*18,'#faa8863a');
        }
        a.ell(97,113,18,4,'#0f0b2852').ell(84,116,13,4,'#100b2849')
          .hl(90,111,12,'#ff868162').hl(81,115,7,'#ffbf976b').hl(85,116,5,'#471f39').hl(103,114,9,'#ff8a8268');
        haze(a,159,82,52,'#ffd267');
        surface(m,21,b=>{
            b.hl(3,21,81,brass).hl(4,22,80,oak);
            for(let i=0;i<3;i++){
                const x=6+i*27;
                rim(b,x+2,24,18,9,'#f3bf82');miniText(b,['DEV','STOP','FIX'][i],x+11,26,wine,true);
            }
            b.r(11,11,13,7,paper).hl(13,12,8,red).hl(13,14,9,blue).hl(13,16,6,iron);
            b.line(41,15,49,5,light).line(42,16,51,6,steel);
        });
        surface(m,118,b=>{
            rim(b,27,1,28,12,iron).hl(29,2,24,light).r(31,4,20,7,ink);
            for(let j=0;j<4;j++)b.vl(36+3*j,5,4,steel);
            b.r(35,14,12,6,ink).hl(35,13,12,iron).hl(35,17,12,brass).hl(36,20,10,light);
            b.ell(65,16,5,5,ink).ell(65,16,4,4,iron).ell(65,16,2,2,sun);
            for(let j=0;j<6;j++)b.hl(65,24+3*j,3,steel);
            b.ell(11,42,6,4,ink).ell(11,40,6,4,brass).ell(11,40,4,2,dark).ell(11,40,1,1,light);
            b.hl(2,50,79,brass).hl(3,51,77,oak);
            for(let x=4;x<80;x+=27)b.hl(x,61,21,red).px(x+16,56,light);
        });
        surface(m,212,b=>{
            b.r(41,24,34,3,oak).hl(42,25,32,sun).hl(3,28,76,brass)
             .vl(59,10,14,rust).r(62,23,3,6,red).hl(44,11,12,red);
            for(let j=0;j<4;j++)b.r(6+8*j,12,4,3,light).hl(6+8*j,13,3,iron);
        });
        surface(m,26,b=>{
            for(let j=0;j<3;j++){
                const y=16+j*11;
                rim(b,3,y,22,8,iron).r(7,y+1,14,4,paper).hl(8,y+2,6,red).hl(12,y+3,7,blue);
            }
            b.r(5,3,17,8,dark).hl(6,5,14,sun);
            for(let u=6;u<20;u+=3)b.px(u,9,light);
        });
        surface(m,264,b=>{
            rim(b,0,3,35,22,'#743134').r(2,4,31,8,brass).r(2,13,31,4,oak).hl(2,13,31,sun);
            for(const u of [4,27])b.r(u,4,3,19,ink).vl(u,4,16,steel).px(u+1,14,paper);
            rim(b,12,10,11,11,iron).r(15,12,5,6,ink).hl(16,13,3,sun);
        });
    }

    const artists={INT_DIGSHED:dig,INT_WORKSHOP:shop,INT_INFIRMARY:ward,INT_DARKROOM:lab};
    function dress(m,a){artists[m.key]?.(m,a);}
    function animate(g,m,t){
        const a=pa(g);
        if(m.key==='INT_INFIRMARY'){
            const angle=floor(t)*PI/30;
            a.line(51,18,51+round(5*sin(angle)),18-round(5*cos(angle)),red);
            for(const x of [29,252]){
                const d=(t*.66+x*.31)%1;
                if(d<.62)a.r(x,65+round(d*48),1,3,mint);
            }
        }
        if(m.key==='INT_WORKSHOP'||m.key==='INT_DIGSHED'){
            const shop=m.key==='INT_WORKSHOP', x=shop?256:187;
            // Faraway low headlights moving below the moon.
            const u=x-19+floor(t*5)%39;
            if((u-x)%(shop?15:14)!==0)a.hl(u,39,2,sun);
        }
        if(m.key==='INT_DARKROOM'){
            for(const x of [34,285])a.hl(x-2,15,4,'#fffdcf');
            const f=(t*.42)%1;
            if(f>.66)a.vl(85,37+floor((f-.66)*74),2,'#ffdbaf');
        }
    }
    function foreground(g,m,t){
        const a=pa(g);
        // These fine highlights are on the equipment. Let the player occlude them.
        const clear=(x,y)=>Math.abs(Game.player.x-x)>25||Game.player.y<y-4||Game.player.y>y+40;
        if(m.key==='INT_WORKSHOP'){
            if(clear(272,114)){
                for(let j=0;j<2;j++){
                    const f=(t*.49+j*.55)%1;
                    if(f<.84)a.vl(270+j*6+round(sin(f*9)*1.4),113-round(f*10),2,'#fff0c690');
                }
            }
            if(clear(112,105)){
                const d=round(sin(t*2));
                a.line(118,107,119+d,110,ink).px(119+d,110,sun);
                if(t%8.7>8.35)a.px(106,101,mint).px(109,101,mint);
            }
            if(clear(261,61)&&!sflag('night_rattle')){
                for(let j=0;j<5;j++){
                    const x=255+j*4,y=64-j%2*3;
                    a.ell(x,y,2,2,oak).ell(x,y,1,1,sun).px(x-1,y-1,paper);
                }
            }
            if(clear(85,60)&&Dlg.active&&Dlg.speaker==='Cassette deck'){
                for(const x of [80,90])a.px(x+round(2*cos(t*5)),60+round(2*sin(t*5)),ink);
                a.px(96,67,red);
            }
        }
        if(m.key==='INT_DARKROOM'){
            if(clear(82,64)){
                const ph=(t*.42)%1;
                if(ph<.41){
                    const w=1+floor(ph*14);
                    a.hl(87-w,62,w*2,'#ffdab888').hl(88-w,64,w*2,'#ffdab84c');
                }
            }
            if(clear(159,60)){
                const k=.1+.06*sin(t*3);
                a.poly([[154,40],[163,40],[178,62],[140,62]],'rgba(255,214,120,'+k+')');
                if(sflag('archive_photo'))a.r(153,56,17,8,paper).hl(155,58,11,ink).line(155,62,163,60,red).hl(162,62,6,red);
            }
        }
    }
    return {dress,animate,foreground};
})();
