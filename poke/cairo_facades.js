// Cairo landmarks. Local origin at the foot of the entrance, +Y towards the street.
const CairoFacades = (() => {
    const cache = new Map();
    const ink='#2c2137', coal='#1e1c31', plum='#623744', cedar='#995039', copper='#da8546',
        honey='#ffca65', ivory='#fff2bd', snow='#fffae5', blue='#25445d', jade='#26777b',
        mint='#7cd6be', red='#bd3940', coral='#fa6a43', leaf='#588744', lime='#adcb58';
    // Stone palettes from shaded reveal to sunlit edge.
    const sand=['#77504f','#ac7153','#d9965f','#efba76','#ffe0a0'],
        shell=['#8a4148','#b9574b','#da7057','#f2946e','#ffc496'],
        limewash=['#896565','#bc8d72','#dca779','#ffda9c','#ffedc7'],
        limestone=['#6d5160','#99756c','#c99b7b','#e9c398','#ffe3ac'],
        bronze=['#20324b','#255262','#248080','#49ac98','#9ee6c5'],
        slate=['#39354b','#49546f','#697e91','#96b5bf','#dfe5d7'];

    function paint(a, kind, lights) {
        const random = rng('Cairo '+kind);
        const pair = f => { f(-1); f(1); };
        function course(x,y,w,p=sand) {
            a.r(x,y,w,6,p[0]).hl(x,y,w,ink).hl(x,y+1,w,p[4]).hl(x,y+2,w,p[3])
                .hl(x+2,y+3,w-4,p[1]).hl(x+2,y+4,w-4,p[3]).hl(x,y+6,w,ink);
        }
        function block(x,y,w,h,p,stone=false) {
            a.r(x,y,w,h,ink).r(x+1,y+1,w-2,h-2,p[3]).vl(x+1,y+1,h-2,p[4])
                .r(x+w-8,y+1,7,h-2,p[1]).r(x+w-3,y+1,2,h-2,p[0]);
            if(stone) for(let j=0;j<h-6;j+=6) {
                a.hl(x+1,y+j,w-3,'#59203824');
                for(let i=(j%12?5:12);i<w-3;i+=14) a.vl(x+i,y+j,6,'#732f3b30').hl(x+i+1,y+j+1,4,'#fff0b755');
            }
            for(let n=0;n<w*h/140;n++) a.hl(x+2+random()*(w-14),y+2+random()*(h-4),1+random()*4,random()<.45?p[4]:p[2]);
            a.r(x+1,y+1,w-2,7,'#5e264637').r(x+1,y+h-6,w-2,5,p[1]).hl(x+1,y+h-6,w-2,p[4]).hl(x+1,y+h-2,w-2,p[0]);
        }
        function arch(x,y,r,h,c,point=false) {
            // y is the bottom of the jamb. Springline h pixels above.
            a.r(x-r,y-h,2*r+1,h,c);
            for(let j=0;j<r;j++) {
                const b=Math.round(r*Math.sqrt(1-(j/r)**2)*(point?1-.62*j/r:1));
                a.hl(x-b,y-h-j,2*b+1,c);
            }
        }
        function lamp(x,y) {
            lights.push([x,y,13]);
            a.vl(x,y-8,16,ink).r(x-3,y-4,7,8,ink).r(x-2,y-5,5,10,ink)
                .r(x-2,y-3,5,6,coral).r(x-1,y-3,3,6,honey).vl(x,y-3,5,snow)
                .hl(x-2,y+4,5,copper).hl(x-1,y-5,3,honey).px(x,y+6,honey);
            a.ell(x,y,10,10,'#ffaa3218').ell(x,y,6,6,'#fff06926');
        }
        function planter(x,y,flowers=false) {
            a.ell(x+2,y,10,3,'#28193066').r(x-5,y-9,11,9,plum).r(x-6,y-10,13,4,ink)
                .r(x-4,y-6,7,5,cedar).r(x-5,y-9,10,2,copper).r(x-3,y-6,2,4,copper);
            for(let j=0;j<18;j++) {
                const u=x+Math.round(random()*16-8),v=y-12-Math.round(random()*9);
                a.line(x,y-10,u,v,j<10?blue:leaf).ell(u,v,2,2,j<10?'#27544c':leaf)
                    .hl(u-1,v-1,2,flowers&&j%2?coral:lime);
            }
        }
        function windowBay(x,y,r,h,lit=false,point=false) {
            if(lit) lights.push([x,y-Math.round(h*.5),r+7]);
            arch(x,y,r+3,h,'#6f364c55',point);
            arch(x,y-1,r+2,h,ivory,point);
            arch(x,y-1,r+1,h,plum,point);
            arch(x,y-1,r,h,ink,point);
            arch(x,y-3,r-2,h-4,lit?copper:blue,point);
            a.r(x-r+2,y-h+4,r*2-3,h-6,lit?honey:jade)
                .r(x-r+2,y-h+4,2,h-6,lit?ivory:mint)
                .vl(x,y-h-r+1,h+r,ink).hl(x-r,y-h+1,r*2+1,ink)
                .hl(x-r,y-7,r*2,ink).hl(x-r-3,y-1,r*2+7,ivory).hl(x-r-3,y,r*2+7,plum);
        }
        function column(x,y,h,p=limewash) {
            a.r(x-5,y-h,13,h,'#5a263967').r(x-4,y-h,9,h,p[0]).r(x-3,y-h,7,h,p[2])
                .r(x-3,y-h+4,4,h-6,p[3]).vl(x-2,y-h+4,h-6,p[4]).vl(x+2,y-h+4,h-6,p[1]);
            course(x-7,y-6,15,p); course(x-7,y-h-4,15,p);
        }
        function entrance(p,point=false) {
            const modern=['hospital','hotel','lab','gallery','police','club','garage','printers'].includes(kind);
            const bazaar=['books','tailor','stalls','dock','masons','workshop'].includes(kind);
            const grand=['bank','archive','museum','villa','nabil','train'].includes(kind);
            if(modern||bazaar) {
                a.r(-24,-53,49,51,p[0]).r(-22,-51,45,47,ink).r(-19,-48,39,42,blue)
                    .r(-16,-48,33,42,jade).r(-12,-46,25,40,coal).r(-9,-42,19,35,plum)
                    .r(-8,-33,17,23,copper).r(-7,-33,15,23,honey).r(-5,-32,11,18,ivory)
                    .hl(-7,-23,15,copper).vl(1,-32,21,copper).hl(-8,-14,17,cedar)
                    .poly([[-7,-11],[7,-11],[15,-5],[-15,-5]],copper);
                if(modern) {
                    for(let i=-1;i<=1;i++) a.r(-6+i*13,-48,12,7,mint);
                    a.hl(-18,-46,36,snow).hl(-18,-41,36,ink);
                    pair(s=>{
                        const x=s<0?-20:10;
                        a.r(x,-40,11,34,ink).r(x+1,-39,9,30,blue)
                            .poly([[x+1,-39],[x+10,-39],[x+1,-18]],jade)
                            .line(x+1,-21,x+9,-37,mint).hl(x,-23,11,slate[3]);
                    });
                } else {
                    pair(s=>column(s*20,-6,43,sand));
                    a.r(-14,-49,29,9,plum);
                    for(let i=-2;i<=2;i++) a.ell(i*6,-44,2,2,honey);
                }
                course(-26,-56,53,p);
                pair(s=>lamp(s*28,-34));
                a.r(-22,-5,45,6,ink).r(-21,-5,43,4,p[2]).hl(-21,-5,43,p[4]).hl(-21,-3,43,p[1]);
                return;
            }
            arch(0,-4,27,34,p[0],point);
            arch(0,-4,26,34,p[4],point);
            arch(0,-4,23,34,p[1],point);
            arch(0,-4,21,34,ink,point);
            arch(0,-4,19,34,blue,point);
            arch(0,-4,16,34,coal,point);
            for(let i=-3;i<=3;i++) a.line(0,-37,i*5,-50+Math.abs(i)*(point?4:2),copper);
            a.ell(0,-38,6,6,cedar).ell(0,-38,4,4,honey).hl(-17,-39,35,ink);
            a.r(-17,-38,35,33,coal).r(-15,-35,31,30,plum).r(-12,-34,25,27,'#502638')
                .r(-9,-30,19,23,cedar).r(-8,-30,16,19,ink).r(-7,-28,14,15,copper)
                .r(-6,-27,12,13,honey).r(-4,-25,8,11,ivory).vl(0,-29,17,cedar).hl(-8,-22,16,cedar)
                .poly([[-7,-12],[7,-12],[17,-4],[-17,-4]],copper).hl(-9,-11,18,honey);
            pair(s=>{
                const x=s<0?-19:12;
                a.r(x,-37,8,32,ink).r(x+1,-36,6,30,cedar).vl(x+2,-34,28,copper)
                    .r(x+3,-32,3,11,plum).r(x+3,-16,3,8,plum).hl(x+3,-19,3,honey);
                lamp(s*28,-34);
            });
            if(grand) {
                pair(s=>{
                    const x=s<0?-16:6;
                    a.r(x,-37,11,32,ink).r(x+1,-36,9,30,blue).r(x+2,-35,7,18,jade)
                        .vl(x+3,-33,14,mint).hl(x+2,-15,7,honey).r(x+2,-12,7,5,ink);
                });
            } else if(['tomb','shrine','synagogue','gebali'].includes(kind)) {
                a.r(-13,-36,27,34,coal).r(-11,-33,23,29,blue);
                arch(0,-5,8,18,ink,true); arch(0,-5,6,16,plum,true);
                lamp(0,-19);
            }
            for(let i=0;i<3;i++) a.hl(-21-i*3,-5+i*2,43+i*6,i?honey:ivory).hl(-21-i*3,-4+i*2,43+i*6,p[0]);
        }
        function dome(x,y,r,h,p,pattern=false) {
            // Convex ribs follow the cupola's profile and converge on the finial.
            for(let j=0;j<=h;j++) {
                const k=j/h,b=Math.round(Math.sqrt(1-k*k)*r*(pattern?1-k**3*.46:1));
                a.hl(x-b-1,y-j,2*b+3,ink);
                for(let i=-b;i<=b;i++) {
                    const u=i/(b||1),q=u+.28*(1-k);
                    const n=q>.95?0:q>.69?1:q>.28?2:q>-.69?3:2;
                    const rib=Math.round(Math.asin(u)*r)%7===0;
                    const weave=pattern&&((j+i)%10===0||(j-i)%10===0);
                    a.px(x+i,y-j,p[weave?Math.max(0,n-1):rib||Math.abs(q+.33)<.1?Math.min(4,n+1):n]);
                }
            }
            course(x-r-2,y,2*r+5,p);
            a.vl(x,y-h-14,14,ink).r(x-1,y-h-8,3,7,copper).ell(x,y-h-7,3,3,plum)
                .ell(x-1,y-h-8,2,2,honey).px(x-2,y-h-9,snow).px(x,y-h-13,honey);
        }
        function battlements(x,y,w,p) {
            for(let i=x+3;i<x+w-6;i+=12) a.r(i,y-8,8,9,plum).r(i+1,y-9,6,8,p[3])
                .r(i+2,y-11,4,4,p[3]).hl(i+2,y-11,4,p[4]).vl(i+1,y-8,7,p[4]);
        }
        function tower(x,base,church=false) {
            const p=church?limewash:limestone;
            block(x-18,base-43,37,44,p,true);
            windowBay(x,base-8,6,15,true,!church);
            course(x-21,base-43,43,p);
            if(church) {
                dome(x,base-47,18,17,slate);
                a.r(x-6,base-75,13,3,plum).r(x-1,base-80,3,16,plum)
                    .hl(x-5,base-74,11,honey).vl(x,base-79,14,honey);
            } else {
                block(x-11,base-72,23,29,p,true);
                for(let i=-7;i<=7;i+=7) arch(x+i,base-51,2,11,ink,true);
                course(x-15,base-74,31,p);
                dome(x,base-79,10,11,p,true);
            }
        }
        function awning(x,y,w,c,d=ivory) {
            a.poly([[x,y],[x+w,y],[x+w+6,y+25],[x+3,y+25]],'#3c1c3966');
            const n=Math.max(3,Math.round(w/9));
            for(let i=0;i<n;i++) {
                const u=x+Math.round(i*w/n),v=x+Math.round((i+1)*w/n),b=i%2?d:c;
                a.poly([[u,y],[v,y],[v-4,y+13],[u-4,y+13]],b)
                    .r(u-4,y+13,v-u,5,ink).r(u-4,y+13,v-u,3,shade(b,-.23))
                    .hl(u-4,y+12,v-u,shade(b,.28)).hl(u-3,y+16,v-u-2,shade(b,-.23));
            }
            a.hl(x,y,w,ink).hl(x,y+1,w,shade(c,.26));
        }
        function rail(x,y,w) {
            a.r(x,y-10,w,10,'#25203b5a').hl(x,y-11,w,ink).hl(x,y-10,w,copper)
                .hl(x,y-3,w,ink).hl(x,y-1,w,plum);
            for(let i=x+1;i<x+w;i+=5) a.vl(i,y-10,10,ink).hl(i-1,y-7,3,ink);
        }
        function roof(p,height) {
            const y=-height;
            block(-109,y,219,height,p);
            a.r(-110,y-23,221,24,ink).r(-109,y-22,219,22,p[4])
                .r(-105,y-20,211,19,p[1]).r(-104,y-15,207,14,p[2])
                .poly([[74,y],[105,y-17],[105,y]],p[1]);
            course(-112,y,225,p);
        }
        function crest(x,y,r,p) {
            for(let i=0;i<8;i++){
                const k=i*Math.PI/4;
                a.ell(x+Math.round(r*.6*Math.sin(k)),y+Math.round(r*.6*Math.cos(k)),Math.ceil(r*.29),Math.ceil(r*.29),p[1]);
            }
            a.ell(x,y,r>>1,r>>1,p[4]).ell(x,y,r>>2,r>>2,p[2]);
        }
        function pediment(x,y,r,h,p) {
            a.poly([[x-r,y],[x,y-h],[x+r,y]],p[1]).poly([[x-r+10,y],[x,y-h+4],[x+r-10,y]],p[2])
                .line(x-r,y,x,y-h,ink).line(x,y-h,x+r,y,ink)
                .line(x-r+4,y,x,y-h+2,p[4]).line(x,y-h+2,x+r-4,y,p[4]);
            crest(x,y-8,7,p);
            course(x-r,y,r*2+1,p);
        }
        function flag(x,y) {
            a.vl(x,y-29,29,ink).vl(x+1,y-29,29,honey).ell(x,y-30,1,1,honey);
            for(let j=0;j<22;j++) {
                const v=y-28+(j<6?0:j<15?2:1);
                a.vl(x+2+j,v,5,red).vl(x+2+j,v+5,5,snow).vl(x+2+j,v+10,5,coal);
            }
            a.r(x+12,y-21,2,4,copper);
        }
        function clock(x,y) {
            a.ell(x,y,17,17,ink).ell(x,y,16,16,copper).ell(x,y,14,14,plum).ell(x,y,13,13,ivory);
            for(let i=0;i<12;i++) a.ell(x+Math.round(11*Math.sin(i*Math.PI/6)),y+Math.round(11*Math.cos(i*Math.PI/6)),1,1,plum);
            a.line(x,y,x+6,y-7,ink).line(x,y,x-5,y-2,ink).ell(x,y,1,1,red);
        }
        function glass(x,y,w,h) {
            a.r(x,y,w,h,ink).r(x+2,y+2,w-4,h-4,blue).r(x+3,y+7,w-6,h-9,jade)
                .poly([[x+3,y+8],[x+w-6,y+8],[x+3,y+h-4]],'#6bb5ac')
                .line(x+4,y+h-5,x+w-7,y+8,mint);
            for(let i=x+10;i<x+w-4;i+=10) a.vl(i,y,h,ink);
            a.hl(x,y+11,w,blue).hl(x,y+h,w,ivory);
        }
        function gate() {
            const p=limestone;
            block(-109,-85,219,85,p,true);
            battlements(-109,-85,219,p);
            course(-108,-85,217,p);
            for(let i=0;i<3;i++) arch(0,-2,48-i*5,31,[p[0],p[4],ink][i]);
            arch(0,-2,36,31,blue); arch(0,-2,31,31,coal);
            a.r(-32,-34,65,32,coal).poly([[-20,-15],[20,-15],[38,-1],[-38,-1]],p[1]);
            for(let j=0;j<5;j++) a.hl(-16-3*j,-17+3*j,33+j*6,p[4]);
            pair(s=>{
                const x=s*76;
                tower(x,-103);
                block(x-33,-106,67,106,p,true);
                a.r(x+14,-104,18,102,'#592a3e40').r(x+23,-104,9,102,'#4123384a')
                    .r(x-28,-104,10,102,'#fff5b82a');
                battlements(x-32,-107,65,p); course(x-34,-106,69,p);
                course(x-34,-78,69,p);
                for(let i=-1;i<=1;i++) {
                    arch(x+i*16,-83,5,7,p[1],true); arch(x+i*16,-83,3,7,plum,true);
                    a.r(x+i*16-1,-48,3,14,p[0]).vl(x+i*16,-47,12,coal);
                }
                lamp(s*51,-29);
            });
            rail(-43,-86,87);
            for(let i=0;i<7;i++) {
                const u=-22+i*3,v=-18-i*3;
                a.hl(u,v,20,limestone[1]).hl(u,v-1,20,limestone[3]);
            }
            a.ell(0,-16,10,2,'#ef90433a');
            lamp(0,-43);
        }
        function classical() {
            const museum=kind==='museum',train=kind==='train',villa=kind==='villa',police=kind==='police',
                p=museum?shell:villa?limewash:train?sand:police?slate:limestone;
            roof(p,103);
            const canopy=villa||museum||train;
            if(canopy) dome(0,-117,museum?42:30,museum?37:31,villa?shell:bronze);
            if(police||museum||kind==='archive') flag(-87,-120);
            if(kind==='archive') pair(s=>{
                block(78*s-23,-132,47,31,p,true);
                course(78*s-25,-134,51,p);
                for(let i=-1;i<=1;i++) arch(78*s+12*i,-109,3,9,blue,true);
            });
            pair(s=>{
                const x=s*80;
                if(museum||train) {
                    block(x-27,-114,55,107,p,true);
                    course(x-29,-116,59,p);
                    if(train) {
                        battlements(x-26,-116,53,p);
                        glass(x-16,-96,33,25);
                    } else {
                        pediment(x,-116,30,18,p);
                        crest(x,-85,13,limewash);
                    }
                } else {
                    for(const z of [61,90]) windowBay(s*z,-61,8,18,villa);
                }
                for(const z of [65,93]) windowBay(s*z,-17,8,25,train||museum||villa,train);
                course(x-28,-64,57,p);
                if(villa) { rail(x-27,-61,54); awning(x-25,-98,52,jade); }
                if(police) {
                    a.r(x-23,-57,46,5,blue).hl(x-23,-52,46,ivory);
                    for(let i=-20;i<=20;i+=4) a.vl(x+i,-42,25,coal);
                }
                if(museum) column(s*106,-9,51,limewash);
            });
            block(-48,-114,97,111,p,true);
            if(train) {
                pediment(0,-112,52,23,p);
                clock(0,-84);
                pair(s=>{for(let i=0;i<2;i++) arch(s*(26+i*9),-73,3,20,blue,true);});
            } else if(museum) {
                arch(0,-56,39,14,p[0]); arch(0,-56,36,14,ivory); arch(0,-56,33,14,ink);
                arch(0,-56,31,14,blue);
                for(let i=-5;i<=5;i++) {
                    const theta=i*Math.PI/11;
                    a.line(0,-70,Math.sin(theta)*30,-70-30*Math.cos(theta),copper);
                }
                arch(0,-56,15,14,ink);
                crest(0,-78,8,limewash);
                course(-50,-115,101,p);
            } else {
                pediment(0,-111,53,26,p);
                for(const x of [-25,0,25]) windowBay(x,-74,8,12,!police);
                if(villa) rail(-35,-71,71);
                if(police) crest(0,-82,12,sand);
            }
            entrance(p,train);
            pair(s=>{
                column(s*36,-9,museum?96:52,limewash);
                if(!museum) column(s*49,-9,52,limewash);
                planter(s*(villa?52:96),0,villa);
            });
            course(-55,-68,111,p);
            if(train) awning(-55,-69,113,jade,bronze[1]);
            if(kind==='bank') {
                pair(s=>column(s*79,-7,52,p));
                a.ell(0,-86,13,13,ink).ell(0,-86,11,11,honey).ell(0,-86,9,9,copper)
                    .r(-6,-93,12,13,honey).r(-5,-92,10,11,plum);
                for(const i of [-1,0,1]) a.vl(i*3,-90,7,honey);
            }
            if(villa) {
                pair(s=>{for(let i=0;i<3;i++) planter(s*(100-i*13),i-2,true);});
                a.r(-8,-70,17,13,blue).line(-5,-68,0,-60,honey).line(0,-60,5,-68,honey);
            }
        }
        function sacred() {
            const church=kind==='church',library=kind==='library',syn=kind==='synagogue',tomb=kind==='tomb',
                p=church?limewash:library?shell:syn?limestone:tomb?sand:limestone;
            roof(p,88);
            if(kind==='shrine') {
                tower(78,-104);
                block(59,-106,39,20,p,true);
                for(let j=0;j<2;j++) {
                    const x=-97+j*21,y=-118+j*11;
                    a.ell(x,y,11,39,blue).ell(x-3,y-2,8,35,jade).ell(x-4,y-9,6,25,leaf);
                    for(let i=0;i<28;i++) a.hl(x-8+random()*10,y-25+random()*39,2,lime);
                }
            }
            if(church) {
                pair(s=>tower(s*78,-108,true));
                pediment(0,-105,53,33,limewash);
            } else if(library) {
                block(-69,-132,139,40,limestone,true);
                for(let i=-3;i<=3;i++) windowBay(i*18,-108,5,9,true);
                course(-72,-133,145,limestone);
                pediment(0,-134,56,21,limestone);
            } else if(syn) {
                for(let i=-2;i<=2;i++) pediment(i*41,-94,21,19,p);
            } else {
                block(-45,-124,91,26,p,true);
                for(let j=-4;j<=4;j++) arch(j*9,-105,2,8,blue,true);
                dome(0,-127,43,48,tomb?sand:bronze,true);
                battlements(-107,-89,216,p);
            }
            pair(s=>{
                const x=s*76;
                if(church) {
                    block(x-28,-109,57,106,p,true); course(x-29,-110,59,p);
                    arch(x,-65,14,19,p[1]); arch(x,-66,12,18,blue);
                    a.r(x-2,-94,5,24,ivory).r(x-9,-87,19,4,ivory);
                } else {
                    for(const i of [58,78,98]) arch(s*i,-59,5,12,p[0],true);
                }
                course(x-33,-56,67,p);
                for(const i of [62,89]) {
                    windowBay(i*s,-13,8,18,library||syn||church,true);
                    if(library) for(let b=-4;b<=4;b+=3) a.r(i*s+b,-21,2,6+random()*3,random()<.5?red:ivory);
                }
            });
            block(-42,-106,85,105,p,true);
            course(-44,-107,89,p);
            if(!church&&!library&&!syn) battlements(-41,-107,83,p);
            a.ell(0,-82,16,16,p[0]).ell(0,-82,15,15,p[4]).ell(0,-82,13,13,blue);
            if(syn) for(const s of [-1,1]) a.line(-10,-82+5*s,10,-82+5*s,ivory)
                .line(-10,-82+5*s,0,-82-11*s,ivory).line(10,-82+5*s,0,-82-11*s,ivory);
            else {
                crest(0,-82,11,church?bronze:sand);
                if(library) a.r(-8,-87,17,11,plum).r(-7,-86,6,9,ivory).r(1,-86,6,9,honey);
            }
            entrance(p,!church);
            pair(s=>{column(s*37,-8,88,p);planter(s*105,0,church);});
            if(kind==='shrine') {
                pair(s=>{
                    const x=75*s;
                    a.r(x-10,-82,21,56,ink).r(x-9,-82,19,54,jade).r(x-7,-81,15,50,bronze[1])
                        .hl(x-10,-82,21,honey).hl(x-10,-30,21,honey);
                    crest(x,-56,8,sand);
                    lamp(x,-22);
                });
            }
            if(tomb) pair(s=>{for(let j=0;j<4;j++) {
                const x=s*(46+j*14),h=Math.round(8+random()*8);
                a.r(x-5,-h-3,11,h+3,p[0]).r(x-4,-h-4,8,h,p[2]).ell(x,-h-5,4,3,p[3]).hl(x-3,-h-6,6,p[4]);
            }});
        }
        function laundry(x,y,w) {
            a.vl(x,y-22,26,plum).vl(x+w,y-22,26,plum);
            for(let i=0;i<=w;i++) {
                const v=y-20+Math.round(6*Math.sin(Math.PI*i/w));
                a.px(x+i,v,ink);
                if(i%15===4&&i<w-10) {
                    const c=[jade,red,snow,honey,mint][Math.floor(i/15)%5];
                    a.r(x+i-1,v+1,12,5,shade(c,-.23)).r(x+i+1,v+1,8,12,c)
                        .hl(x+i+1,v+10,8,shade(c,-.2)).vl(x+i+6,v+2,8,shade(c,-.08))
                        .px(x+i+2,v,copper).px(x+i+7,v,copper);
                }
            }
        }
        function lattice(x,y,w,h) {
            a.r(x+5,y+7,w,h,'#6223386a').r(x,y,w,h,ink).r(x+2,y+2,w-4,h-4,cedar);
            for(let i=x+4;i<x+w-5;i+=10) {
                a.r(i,y+3,8,h-6,plum).vl(i-2,y+2,h-4,copper);
                for(let j=y+6;j<y+h-4;j+=4) a.hl(i,j,8,cedar).px(i+2,j-1,honey).px(i+5,j+1,copper);
            }
            a.r(x-3,y-3,w+6,4,plum).hl(x-3,y-3,w+6,copper).hl(x-2,y-1,w+4,ink)
                .r(x-2,y+h-2,w+4,5,plum).hl(x-2,y+h-1,w+4,copper);
            for(let i=x+4;i<x+w;i+=12) a.r(i,y+h+2,4,5,plum).vl(i,y+h+2,4,copper);
        }
        function rooftopRoom() {
            block(-95,-154,77,43,limewash);
            a.r(-97,-157,81,8,plum).r(-96,-158,79,5,copper).hl(-96,-158,79,honey);
            for(let j=-95;j<-17;j+=5) a.vl(j,-157,5,cedar);
            glass(-87,-142,23,23);
            a.r(-54,-146,24,37,ink).r(-52,-143,19,33,jade).r(-50,-140,15,14,blue)
                .hl(-50,-121,15,mint).hl(-37,-125,3,honey);
            laundry(-6,-119,97);
            planter(-18,-116,true); planter(87,-111,true);
            a.vl(-77,-178,20,ink).hl(-86,-174,19,ink).hl(-82,-170,11,ink);
            // Pigeons that have come home to roost.
            for(const x of [-67,-53,60]) {
                const y=x<0?-162:-118;
                a.ell(x,y,4,2,slate[3]).ell(x+3,y-3,2,2,blue).px(x+5,y-3,honey)
                    .hl(x-5,y-1,6,snow).hl(x-6,y-2,4,blue);
            }
        }
        function house() {
            const home=kind==='roof',cafe=kind==='cafe'||kind==='samira',gebali=kind==='gebali',
                p=home?limewash:gebali?limestone:kind==='samira'?shell:sand;
            roof(p,109);
            if(home) rooftopRoom();
            else if(kind==='samira') {
                laundry(-82,-120,105);
                block(37,-144,59,28,limewash);
                lattice(40,-140,53,19);
            }
            else if(gebali) {
                battlements(-109,-125,219,p); course(-110,-126,221,p);
                block(-41,-142,83,30,p,true); lattice(-40,-144,81,31);
            } else {
                dome(-71,-118,23,21,kind==='samira'?shell:bronze);
                for(let i=0;i<4;i++) planter(30+i*20,-116,true);
            }
            for(const i of [-2,-1,0,1,2]) {
                const x=i*42;
                if(!home&&i!==0) lattice(x-17,-101,35,27);
                else {
                    windowBay(x,-74,9,17,i%2===0,true);
                    pair(s=>a.r(x+12*s-3,-92,7,17,blue).r(x+12*s-2,-91,5,15,jade).hl(x+12*s-2,-86,5,mint));
                }
            }
            course(-111,-65,223,p);
            if(home) {
                rail(-104,-61,208);
                laundry(-91,-47,53);
                planter(81,-63,true);planter(65,-63);
            }
            pair(s=>{
                const x=72*s;
                if(cafe) {
                    arch(x,-7,32,23,plum); arch(x,-7,29,22,ink);
                    for(let j=-1;j<=1;j++) windowBay(x+j*17,-14,6,16,true,true);
                    awning(x-35,-61,73,kind==='cafe'?red:jade);
                    for(let j=-1;j<=1;j++) lamp(x+j*24,-37+Math.abs(j)*6);
                    // Copper trays and tea glasses.
                    a.r(x-9,-14,18,14,plum).r(x-7,-12,14,11,cedar).ell(x,-14,15,4,ink)
                        .ell(x,-15,14,3,honey).ell(x,-15,11,2,copper);
                    for(let j=-6;j<=6;j+=6) a.r(x+j,-20,4,6,plum).r(x+j,-20,4,2,snow).vl(x+j,-18,3,honey);
                } else {
                    for(const j of [56,87]) windowBay(s*j,-13,9,19,s<0,true);
                    if(gebali) lattice(x-27,-44,55,26);
                }
                planter(105*s,0,cafe||home);
            });
            entrance(p,true);
            if(gebali) {
                pair(s=>column(s*36,-5,59,p));
                a.ell(0,-61,10,10,ink).ell(0,-61,9,9,bronze[1]);crest(0,-61,8,sand);
            }
        }
        function merchandise(x,y,w,cloth=false) {
            a.r(x-2,y-32,w+4,33,ink).r(x,y-31,w,30,plum);
            for(let j=0;j<3;j++) {
                const v=y-j*10;
                for(let i=1;i<w-1;i+=cloth?8:3) {
                    const c=[mint,jade,copper,red,ivory,honey,coral,blue][Math.floor(random()*8)];
                    const h=Math.floor(5+random()*4);
                    a.r(x+i,v-h,cloth?6:2,h,c).hl(x+i,v-h+1,cloth?6:2,shade(c,.2));
                }
                a.hl(x-1,v,w+2,cedar).hl(x-1,v-1,w+2,copper);
            }
        }
        function tire(x,y) {
            a.ell(x,y,10,10,coal).ell(x,y-1,8,8,slate[0])
                .ell(x,y-1,5,5,slate[3]).ell(x,y-1,3,3,ink)
                .hl(x-4,y-8,7,slate[2]).hl(x-3,y-5,5,snow);
        }
        function market() {
            const garage=kind==='garage',masons=kind==='masons',shop=kind==='workshop',
                books=kind==='books',tailor=kind==='tailor',prints=kind==='printers',
                p=garage?slate:tailor?shell:masons?limestone:shop?sand:limewash,
                c=garage?red:tailor?'#993565':shop?blue:books?jade:prints?blue:masons?cedar:red;
            roof(p,82);
            if(tailor) laundry(-81,-103,154);
            else if(prints) {
                block(-100,-116,201,39,slate);
                for(const x of [-90,-28,34]) glass(x,-109,54,23);
                course(-102,-117,205,slate);
            }
            else if(masons) {
                pair(s=>{
                    const x=s*69;
                    block(x-24,-120,49,32,limestone,true);
                    block(x-7,-141,15,24,limewash,true);
                    course(x-12,-144,25,limestone);
                });
            }
            else if(kind==='stalls') {
                for(let i=0;i<3;i++) {
                    const x=-109+i*74;
                    a.poly([[x,-87],[x+36,-122],[x+72,-87]],red)
                        .poly([[x+18,-87],[x+36,-122],[x+54,-87]],ivory)
                        .vl(x+36,-128,8,plum).ell(x+36,-128,2,2,honey);
                }
            }
            else if(garage||shop) {
                for(let i=0;i<3;i++) {
                    const x=-104+70*i;
                    a.poly([[x,-91],[x+66,-128],[x+66,-90]],ink).poly([[x+7,-93],[x+64,-125],[x+64,-93]],blue)
                        .line(x+3,-92,x+65,-126,slate[4]);
                    for(let j=0;j<4;j++) a.r(x+19+j*11,-99-j*5,8,6+j*5,j%2?slate[2]:slate[3]);
                }
            } else {
                for(let i=0;i<4;i++) awning(-108+i*55,-109,56,c);
            }
            pair(s=>{
                const x=s*72;
                a.r(x-33,-63,67,61,plum).r(x-31,-60,63,57,ink)
                    .r(x-28,-52,57,45,blue).r(x-29,-24,59,18,cedar);
                if(garage||shop||masons) {
                    for(let i=0;i<(s>0?10:4);i++) a.r(x-31,-62+i*5,63,4,p[1]).hl(x-31,-62+i*5,63,p[3]);
                    if(garage) {
                        if(s<0) {
                            a.r(x-24,-26,49,24,coal).r(x-21,-29,43,21,coral).r(x-20,-35,40,13,ink)
                                .r(x-18,-34,36,11,jade).hl(x-20,-22,41,honey).r(x-23,-18,47,10,red)
                                .r(x-11,-16,23,7,ink).hl(x-10,-13,21,slate[2]).r(x-22,-8,45,3,slate[3]);
                            for(const j of [-16,16]) a.r(x+j-3,-16,7,5,ivory);
                        } else for(let j=-1;j<=1;j++) tire(x+j*19,-10);
                    } else if(masons) {
                        for(let j=0;j<3;j++) block(x-31+20*j,-17-5*j,21,16+5*j,limestone,true);
                        block(x-13,-36,35,12,limewash);
                    } else {
                        merchandise(x-26,-6,54,true);
                        lamp(x,-44);
                    }
                } else {
                    merchandise(x-29,-7,58,tailor||kind==='stalls');
                    awning(x-33,-65,72,c,prints?slate[3]:ivory);
                    if(books||prints) {
                        for(let i=0;i<6;i++) a.r(x-18+i%2,-4-i*3,21,3,[jade,cedar,red][i%3])
                            .hl(x-17+i%2,-3-i*3,18,ivory);
                    } else planter(s*104,1,true);
                }
            });
            entrance(p);
            a.r(-28,-84,57,23,ink).r(-27,-83,55,21,honey).r(-26,-82,53,19,c);
            if(prints) {
                a.r(-13,-78,27,9,ink).r(-9,-81,19,5,snow).r(-9,-72,19,8,ivory)
                    .hl(-7,-71,15,blue).hl(-7,-68,12,blue).px(10,-75,mint);
            } else if(books) {
                pair(s=>{
                    const x=s<0?-15:1;
                    a.r(x,-79,15,13,ivory).hl(x+2,-76,11,plum).hl(x+2,-73,10,plum).hl(x+2,-70,8,plum);
                });
            } else if(garage) tire(0,-72);
            else if(tailor) {
                pair(s=>a.ell(-8,s*4-73,4,4,honey).ell(-8,s*4-73,2,2,c).line(-4,s*3-73,13,-s*6-73,ivory));
            } else for(const i of [-1,0,1]) crest(i*14,-72,6,limewash);
        }
        function modern() {
            const hospital=kind==='hospital',hotel=kind==='hotel',lab=kind==='lab',club=kind==='club',
                wedding=kind==='wedding',gallery=kind==='gallery',
                p=hospital?limewash:lab?slate:wedding?shell:hotel?limestone:club?bronze:sand,
                c=hospital||lab?jade:wedding?red:hotel?plum:club?blue:cedar;
            const top=hotel?-153:hospital?-131:wedding?-90:gallery?-100:-116;
            roof(p,-top);
            if(hospital||lab||hotel) {
                for(let j=0;j<3;j++) {
                    const x=-90+j*24;
                    a.r(x,top-33,23,17,blue).r(x+1,top-32,21,15,slate[4]).ell(x+8,top-24,6,6,slate[1])
                        .ell(x+8,top-24,4,4,slate[2]).hl(x+15,top-26,5,slate[2]).hl(x+15,top-22,5,slate[2]);
                }
                for(let j=0;j<(hotel?3:2);j++) {
                    const y=top+10+j*27;
                    for(let i=-3;i<=3;i++) {
                        glass(i*29-12,y,25,19);
                        if(hotel&&random()<.35) a.r(i*29-9,y+3,8,13,honey).r(i*29+2,y+3,8,13,copper);
                    }
                    a.r(-107,y+19,215,4,p[1]).hl(-107,y+19,215,p[4]);
                }
            } else {
                for(let i=-3;i<=3;i++) windowBay(i*29,-65,9,Math.abs(top)-85,wedding||club);
                if(wedding) {
                    dome(0,-97,32,24,limewash);
                    pair(s=>dome(s*72,-97,18,15,limewash));
                }
                if(gallery) {
                    for(const i of [-1,0,1]) pediment(69*i,-101,36,29,p);
                }
                if(club) rail(-108,-64,217);
            }
            pair(s=>{
                const x=s*72;
                glass(x-31,-52,63,43);
                if(gallery) {
                    for(let j=-1;j<=1;j++) a.r(x+j*18-8,-44,17,24,ink).r(x+j*18-7,-43,15,22,honey)
                        .r(x+j*18-6,-42,13,20,plum).ell(x+j*18,-35+j*3,5,5,[mint,coral,ivory][j+1]);
                }
                if(wedding||club||hotel) {
                    awning(x-30,-62,64,c,wedding?ivory:shade(c,.1));
                    for(let j=0;j<4;j++) planter(s*(105-j*15),0,true);
                } else {
                    planter(s*97,0);
                    if(!lab) column(s*43,-5,53,p);
                }
            });
            entrance(p);
            course(-110,-67,221,p);
            if(kind==='nabil') {
                pair(s=>{
                    a.r(s*71-20,-116,41,43,plum).r(s*71-18,-115,37,40,blue)
                        .vl(s*71,-109,25,honey).hl(s*71-12,-104,25,honey).hl(s*71-6,-85,13,honey);
                    for(const i of [-1,1]) {
                        const x=s*71+i*10;
                        a.line(x,-104,x-5,-93,honey).line(x,-104,x+5,-93,honey).ell(x,-92,6,2,honey);
                    }
                });
            } else if(hospital) {
                a.r(-15,-90,31,31,ink).r(-14,-89,29,29,snow).ell(0,-75,12,12,red).ell(4,-75,10,10,snow);
            } else if(hotel||club) awning(-43,-68,90,c,shade(c,.1));
            else if(wedding) {
                for(let i=-104;i<=104;i++) {
                    const y=-88+Math.round(15*Math.sin(Math.abs(i)*Math.PI/104));
                    a.px(i,y,plum);
                    if(i%8===0) a.ell(i,y+2,2,2,honey).px(i,y+1,snow);
                }
            } else if(lab) {
                a.r(-22,-82,45,21,blue);
                for(let i=0;i<3;i++) a.r(-11+i*9,-79,5,13,snow).r(-10+i*9,-73,3,6,[jade,coral,honey][i]);
            } else crest(0,-75,12,limewash);
        }
        function landing() {
            const garden=kind==='gardens';
            block(-109,-39,219,39,limestone,true);
            if(garden) {
                for(let i=0;i<28;i++) {
                    const x=Math.round(random()*188)-94,h=Math.round(random()*60+42);
                    a.r(x-3,-h,7,h-27,plum).vl(x-2,-h,h-32,cedar);
                    for(let j=0;j<10;j++) {
                        const u=x+Math.round(random()*28-14),v=-h+Math.round(random()*22-22);
                        a.ell(u,v,10,12,blue).ell(u-2,v-3,9,10,jade).ell(u-4,v-6,7,7,leaf).ell(u-5,v-9,4,3,lime);
                    }
                }
            } else {
                for(let j=-2;j<=2;j++) {
                    const x=j*50;
                    a.r(x-3,-120,7,21,plum).hl(x-3,-120,7,ivory);
                    if(j<2) a.line(x,-115,x+25,-111,plum).line(x+25,-111,x+50,-115,plum);
                }
                a.r(-109,-109,219,70,blue).r(-109,-108,218,60,jade);
                for(let i=0;i<96;i++) a.hl(random()*199-107,-45-random()*58,2+random()*9,random()<.5?blue:mint);
                pair(s=>{
                    const x=s*66;
                    a.line(x-25,-148,x+18,-65,plum).vl(x,-116,59,cedar)
                        .poly([[x-24,-146],[x+17,-67],[x-35,-75]],ivory)
                        .poly([[x-24,-146],[x-19,-84],[x-35,-75]],snow)
                        .poly([[x-24,-146],[x+17,-67],[x-18,-83]],honey)
                        .poly([[x-36,-68],[x+32,-63],[x+24,-53],[x-27,-53]],ink)
                        .hl(x-26,-58,52,red).hl(x-25,-56,48,honey);
                });
            }
            for(let j=-5;j<=5;j++) column(j*19,-4,43,limestone);
            course(-110,-51,221,limestone);
            block(-37,-74,75,74,garden?limestone:sand,true);
            if(garden) dome(0,-77,36,30,bronze);
            else awning(-42,-82,90,jade);
            entrance(limestone,garden);
            pair(s=>{
                planter(s*43,0,true);planter(s*106,0,garden);
                if(!garden) a.ell(s*78,-28,13,13,ink).ell(s*78,-28,12,12,red).ell(s*78,-28,7,7,slate[0])
                    .r(s*78-3,-40,7,5,snow).r(s*78-3,-21,7,5,snow);
            });
        }

        a.poly([[-109,-80],[102,-96],[126,-65],[126,4],[95,8],[-91,8],[-108,2]],'#331f453e');
        a.ell(4,-3,115,10,'#351c3766');
        switch(kind) {
        case 'gate': gate(); break;
        case 'museum': case 'villa': case 'train': case 'archive': case 'police': case 'bank': classical(); break;
        case 'church': case 'library': case 'tomb': case 'shrine': case 'synagogue': sacred(); break;
        case 'roof': case 'cafe': case 'samira': case 'gebali': house(); break;
        case 'garage': case 'workshop': case 'masons': case 'books': case 'tailor': case 'printers': case 'stalls': market(); break;
        case 'dock': case 'gardens': landing(); break;
        default: modern();
        }
    }
    function draw(g,place,x,y,t,hour) {
        if(!cache.has(place.id)) {
            const [canvas,ctx]=mk(264,232);
            ctx.translate(132,216);
            const lights=[];
            paint(pa(ctx),place.id,lights);
            const [glow,b]=mk(264,232);
            b.translate(132,216);
            for(const [u,v,r] of lights) {
                const gradient=b.createRadialGradient(u,v,0,u,v,r);
                gradient.addColorStop(0,'#ffe683df'); gradient.addColorStop(.55,'#fc9a3644'); gradient.addColorStop(1,'#f1762500');
                b.fillStyle=gradient;
                b.fillRect(u-r,v-r,r*2,r*2);
            }
            cache.set(place.id,{canvas,glow});
        }
        const {canvas,glow}=cache.get(place.id);
        const left=Math.round(x)-132,top=Math.round(y)-216;
        g.drawImage(canvas,left,top);
        const night=Math.min(1,(Math.abs(hour-12.25)-5.45)/1.6);
        if(night>0) {
            g.save();
            g.globalAlpha*=night;
            g.globalCompositeOperation='lighter';
            g.drawImage(glow,left,top);
            g.restore();
        }
    }
    return {draw};
})();
