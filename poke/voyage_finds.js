// The places between addresses. All sprites have a 100 by 85 transparent
// canvas with its origin on the ground at the middle of the bottom edge.
const VoyageFindsArt=(()=>{
    const ink='#241d31',night='#0d172d',navy='#1f4259',blue='#396e8c',spray='#57bfb7',
        jade='#176960',teal='#218f88',mint='#8fe8cf',seafoam='#ccffec',
        white='#fffce0',cream='#ffdfa1',gold='#ffbd49',orange='#fa6c37',rose='#dc494a',
        brass='#ac6636',ochre='#cd8046',wine='#692e41',wood='#6e3d36',cedar='#a85934',
        leaf='#55873f',pea='#accf55',shadeA='#3217444e',shadeB='#21162d72',gloss='#fff5c77a';
    const districts={
        // Masonry, paint and woven stripe
        4:['#e4b771','#237169','#a73b42'],
        5:['#dc925c','#22557b','#bb4538'],
        6:['#fff2c5','#3e4476','#b63745'],
        7:['#d9a569','#1d808a','#a2383b'],
        8:['#ecbc83','#38496e','#287f72'],
        9:['#f4ca85','#a74239','#2b7097'],
        10:['#f6c888','#1d7775','#aa3040'],
        11:['#fff1cc','#1b82a1','#c44358'],
        12:['#d98750','#205380','#c74a30'],
        13:['#cb8361','#7e3442','#26998c'],
        14:['#927280','#253557','#a75942'],
        below:['#896f81','#124f60','#995135']
    };
    const {PI,sin,cos,round:R,floor:F}=Math;
    function pair(fn){fn(-1);fn(1);}
    function box(a,x,y,w,h,b,e=ink){
        a.r(x,y,w,h,e).r(x+1,y+1,w-2,h-2,b)
            .hl(x+1,y+1,w-2,gloss).vl(x+1,y+2,h-3,gloss)
            .hl(x+1,y+h-2,w-2,shadeB).vl(x+w-2,y+1,h-2,shadeA);
    }
    function gem(a,x,y,w,h,b){a.poly([[x,y-h],[x+w,y],[x,y+h],[x-w,y]],b);}
    function band(a,x,y,w,b){
        a.r(x,y,w,7,ink).r(x+1,y+1,w-2,5,b).hl(x+1,y+1,w-2,gold).hl(x+1,y+5,w-2,gold);
        for(let u=x+5;u<x+w-3;u+=7)gem(a,u,y+3,2,2,cream);
    }
    function gleam(a,x,y,k){
        for(let [r,c] of [[10,'0e'],[7,'1f'],[4,'3a']])a.ell(x,y,r,r,k+c);
    }
    function light(a,x,y,p){
        a.vl(x,y-10,19,ink).r(x-4,y-6,9,12,ink).r(x-3,y-5,7,10,p.trim)
            .hl(x-4,y-6,9,gold).hl(x-4,y+5,9,gold)
            .r(x-2,y-4,5,9,p.lamp).r(x-1,y-3,3,7,white).px(x,y+7,cream);
        gleam(a,x,y,p.lamp);
    }
    function board(a,x,y,w,h,b){
        box(a,x,y,w,h,b);
        for(let u=x+5;u<x+w-3;u+=6){
            a.vl(u,y+2,h-4,shadeB).vl(u+1,y+2,h-4,gloss);
            if(u%3)a.px(u+2,y+3,wood);
        }
        a.hl(x+2,y+2,w-4,shadeA).hl(x+2,y+h-4,w-4,gloss);
    }
    function slip(a,x,y,p,k=0){
        box(a,x-8,y-6,17,13,cream);
        a.hl(x-6,y-3,10,wood).hl(x-6,y,7,brass).hl(x-6,y+2,8,brass)
            .ell(x+4,y+2,2,2,k?teal:rose).px(x+4,y+1,white);
    }
    function jar(a,x,y,c){
        a.ell(x+1,y-1,6,2,shadeB).ell(x,y-7,5,6,ink).r(x-3,y-15,7,15,ink)
            .ell(x,y-7,4,5,c).r(x-2,y-13,5,10,c)
            .hl(x-4,y-15,9,ink).hl(x-3,y-14,7,cream).hl(x-4,y-9,9,gloss)
            .hl(x-3,y-6,7,shadeB).vl(x-2,y-10,3,white).vl(x+2,y-10,7,shadeA);
    }
    function wheel(a,x,y,r,p){
        a.ell(x,y,r,r,ink).ell(x,y,r-1,r-1,p.timber).ell(x,y,r-3,r-3,ink)
            .ell(x,y,r-4,r-4,p.below?night:wood);
        for(let i=0;i<10;i++){
            const t=i*PI/5,u=x+R(cos(t)*(r-2)),v=y+R(sin(t)*(r-2));
            a.line(x,y,u,v,p.below?gold:ochre).px(u,v,cream);
            if(p.below)a.r(u-1,v-1,3,3,brass).hl(u-1,v-1,3,gold);
        }
        a.ell(x,y,4,4,ink).ell(x,y,3,3,p.trim).r(x-1,y-1,3,3,cream);
    }
    function weeds(a,x,y,dir=1){
        for(let i=-2;i<=2;i++){
            const u=x+dir*i*4,v=y-7-(i%2===0?2:7);
            a.poly([[x,y],[u-i,v],[u,y-3]],i<1?jade:leaf).line(x,y-1,u,v,pea);
        }
    }
    function striped(a,x,y,w,b){
        const n=R(w/8);
        a.poly([[x+6,y],[x+w-6,y],[x+w,y+17],[x,y+17]],ink);
        for(let j=0;j<n;j++){
            const u=x+R(j*w/n),z=x+R((j+1)*w/n),col=j%2?white:b;
            const s=x+R(j*(w-12)/n)+6,t=x+R((j+1)*(w-12)/n)+6;
            a.poly([[s,y+1],[t-1,y+1],[z-1,y+12],[u+1,y+12]],col);
            a.r(u+1,y+12,z-u-1,5,shade(col,-.21)).hl(u+1,y+12,z-u-1,gloss)
                .hl(u+2,y+17,z-u-3,ink).hl(u+2,y+16,z-u-3,shade(col,-.17));
        }
        a.hl(x+6,y+1,w-12,gloss);
    }
    function stela(a,x,y,w,h,p){
        const b=p.stone;
        box(a,x,y,w,h,b);
        for(let v=y+7;v<y+h-3;v+=8){
            a.hl(x+1,v,w-2,shadeA).hl(x+2,v+1,w-3,gloss);
            for(let u=x+((v-y)%16===7?5:14);u<x+w-1;u+=19){
                a.vl(u,v-6,7,shadeA).vl(u+1,v-6,6,gloss);
            }
        }
    }
    function glyphs(a,x,y,n,col){
        for(let i=0;i<n;i++){
            const u=x+7*i;
            switch(i%5){
                case 0:a.hl(u,y+2,5,col).vl(u+2,y,6,col).px(u+1,y,col).px(u+3,y,col);break;
                case 1:a.line(u,y+4,u+3,y,col).line(u+2,y,u+5,y+4,col).hl(u,y+4,5,col);break;
                case 2:a.vl(u,y,4,col).vl(u+2,y,5,col).vl(u+4,y,4,col);break;
                case 3:a.ell(u+2,y+2,2,2,col).hl(u,y+5,5,col);break;
                case 4:a.hl(u,y+1,5,col).hl(u+1,y+4,3,col).vl(u,y+1,3,col).vl(u+4,y+1,3,col);
            }
        }
    }
    function cart(a,p){
        if(p.below){
            for(const x of [-38,-22,-5,12,28,38])a.r(x-3,-28,7,27,wood).vl(x-3,-27,25,ochre);
            box(a,-48,-21,96,5,blue);box(a,-48,-6,96,5,blue);
        }
        for(let x of [-19,23])wheel(a,x,-22,14,p);
        box(a,-37,-24,72,10,wood);
        if(!p.below){
            a.line(14,-30,47,-43,ink).line(13,-29,47,-42,ochre).line(14,-28,47,-41,ink)
                .line(12,-21,47,-29,ink).line(12,-20,47,-28,ochre).line(12,-19,47,-27,wood);
        }
        board(a,-35,-48,64,25,p.timber);
        for(let x of [-34,23])box(a,x,-58,6,39,p.paint);
        if(p.below){
            for(let j=0;j<3;j++)wheel(a,-20+j*17,-49-j%2*6,11,p);
            a.vl(26,-71,18,ink).hl(16,-71,11,ink);light(a,17,-60,p);
        }else{
            board(a,-21,-57,25,22,cedar);board(a,-28,-46,25,13,ochre);
            jar(a,13,-39,p.trim);jar(a,0,-38,p.paint);jar(a,-12,-57,p.paint);
            a.r(-38,-45,17,27,p.paint).hl(-37,-43,15,mint);
        }
        board(a,-39,-39,72,21,p.paint);
        band(a,-40,-41,74,p.trim);box(a,-40,-23,75,6,p.timber);
        for(let x of [-23,17])wheel(a,x,-13,12,p);
        slip(a,-3,-30,p);a.hl(-20,-33,9,cream);
        return [1,-28];
    }
    function well(a,p){
        const b=p.stone,sh=shade(b,-.29),rim=shade(b,.31);
        for(let x of [-30,24])box(a,x,-66,7,49,p.timber);
        a.r(-31,-48,62,7,ink).r(-32,-47,64,4,cedar).hl(-31,-47,63,cream);
        for(let i=-6;i<=6;i+=2)a.vl(i,-48,7,i%3?gold:ochre);
        a.vl(0,-46,26,ink).vl(1,-46,26,cream);
        if(p.below){
            box(a,-38,-71,76,8,blue);
            for(let x of [-24,0,24])wheel(a,x,-61,10,p);
            for(let x of [-35,28])box(a,x,-50,8,31,navy);
        }else{
            a.poly([[-41,-57],[-27,-73],[27,-73],[41,-57]],ink);
            striped(a,-39,-74,78,p.trim);box(a,-41,-58,82,5,p.timber);
            wheel(a,34,-44,9,p);
        }
        a.ell(0,-12,37,10,ink).r(-37,-25,75,14,ink).ell(0,-13,36,10,sh)
            .r(-36,-27,73,15,b).ell(0,-26,37,10,ink).ell(0,-26,36,9,rim)
            .ell(0,-26,27,7,sh).ell(0,-25,24,5,navy).ell(0,-23,21,3,teal)
            .hl(-11,-24,16,p.lamp).hl(11,-23,5,mint).hl(-6,-22,10,seafoam);
        for(let i=0;i<13;i++){
            const t=PI*i/12,u=R(cos(t)*36),v=R(sin(t)*9);
            a.line(u,-26+v,R(cos(t)*27),-26+R(sin(t)*7),shadeA)
                .vl(u,-26+v,13,shadeB).vl(u+1,-26+v,11,gloss);
        }
        a.hl(-16,-9,32,shadeA).hl(-14,-8,28,gloss);
        board(a,-8,-37,17,13,p.timber);a.hl(-9,-35,19,gold).hl(-9,-28,19,gold);
        light(a,-26,-47,p);
        if(!p.below){weeds(a,33,-5);jar(a,26,-4,p.trim);}
        return [-26,-47];
    }
    function column(a,x,y,h,p,fancy){
        const b=p.stone,r=fancy?10:7;
        box(a,x-r,y-h,r*2+1,h,b);
        a.vl(x-r+3,y-h+1,h-3,gloss).r(x+r-4,y-h+1,4,h-2,shadeA);
        if(fancy){
            a.vl(x-5,y-h+1,h-2,shadeA).vl(x+5,y-h+1,h-2,shadeA);
            for(let i=0;i<5;i++)glyphs(a,x-2,y-h+12+7*i,1,p.paint);
        }else for(let i=0;i<3;i++)a.vl(x-4+4*i,y-h+4,h-7,shadeA);
        box(a,x-r-4,y-5,2*r+9,7,b);
        box(a,x-r-2,y-h+4,2*r+5,6,p.paint);
        a.poly([[x-r-6,y-h-4],[x+r+6,y-h-4],[x+r,y-h+5],[x-r,y-h+5]],p.paint);
        for(let u=-2;u<=2;u++)a.line(x+u*5,y-h-4,x+u*3,y-h+3,u%2?gold:mint);
        box(a,x-r-7,y-h-8,2*r+15,6,b);
    }
    function pillar(a,p){
        stela(a,-30,-15,60,13,p);box(a,-25,-19,50,8,p.stone);
        column(a,0,-19,53,p,true);
        band(a,-11,-37,23,p.trim);
        if(p.below){box(a,12,-47,7,30,navy);wheel(a,17,-40,11,p);}
        else{weeds(a,-24,-10);jar(a,-17,-11,p.paint);}
        stela(a,9,-25,24,19,p);glyphs(a,12,-21,3,p.paint);
        gem(a,0,-50,11,12,ink);gem(a,0,-50,9,10,gold);gem(a,0,-50,7,8,p.paint);
        gem(a,0,-50,4,5,p.lamp);gem(a,0,-50,2,3,white);
        return [0,-50];
    }
    function skiff(a,p){
        // Two timber cradles, keel, rolled cloth, oars, a packet in the bow.
        for(let x of [-23,23]){
            a.poly([[x-10,-2],[x-3,-20],[x+4,-20],[x+10,-2]],ink)
                .poly([[x-8,-4],[x,-19],[x+7,-4]],p.timber).hl(x-6,-5,12,cream);
        }
        box(a,-31,-11,62,6,p.timber);
        a.r(-9,-66,5,46,ink).vl(-7,-65,41,cream)
            .line(-9,-64,-40,-35,ink).line(-9,-63,36,-31,ink);
        if(p.below){
            box(a,-21,-67,45,6,blue);a.vl(20,-63,35,ink);
            wheel(a,12,-50,12,p);board(a,-35,-45,23,17,wood);
        }else{
            a.poly([[-10,-64],[0,-56],[22,-29],[-6,-30]],p.trim)
                .poly([[-8,-61],[10,-35],[14,-34],[-5,-58]],cream)
                .line(-12,-64,21,-30,ink).line(-12,-65,21,-31,ochre)
                .hl(-9,-67,13,p.trim).hl(-9,-66,19,p.trim).hl(-9,-65,11,p.trim);
            a.line(-26,-34,28,-54,ink).line(-25,-33,29,-53,ochre)
                .poly([[23,-54],[34,-59],[39,-53],[25,-50]],cedar).line(26,-55,36,-57,cream);
        }
        a.poly([[-47,-40],[-30,-33],[25,-32],[46,-41],[41,-21],[29,-12],[-31,-12],[-41,-22]],ink)
            .poly([[-45,-38],[-29,-31],[25,-30],[44,-39],[39,-23],[27,-14],[-29,-14],[-39,-23]],p.paint)
            .poly([[-44,-36],[-31,-32],[25,-31],[43,-38],[31,-23],[-32,-23]],wood)
            .hl(-34,-26,68,ochre).hl(-35,-22,72,gold).hl(-30,-16,61,gloss)
            .line(-44,-34,-34,-22,gold).line(43,-34,33,-22,gold);
        for(let j=-2;j<=2;j++)gem(a,j*12,-19,3,2,j%2?cream:p.trim);
        board(a,-25,-37,22,12,p.timber);slip(a,3,-29,p);
        light(a,31,-41,p);
        return [31,-41];
    }
    function kiosk(a,p){
        const b=p.paint;
        a.r(-36,-70,72,66,ink);
        board(a,-36,-29,72,26,b);box(a,-30,-22,60,14,p.timber);
        band(a,-24,-18,48,p.trim);box(a,-38,-7,76,6,p.timber);
        for(let x of [-36,29])box(a,x,-66,7,42,b);
        if(p.below){
            box(a,-29,-63,58,34,navy);
            for(let x of [-21,-7,7,21])box(a,x-4,-58,9,16,teal);
            for(let x of [-19,0,19])wheel(a,x,-47,8,p);
            box(a,-40,-73,80,9,p.paint);band(a,-35,-71,70,blue);
            a.hl(-35,-61,70,p.lamp).vl(23,-42,11,spray);
            for(let j=0;j<5;j++)a.r(j*9-19,-35,5,3,j%2?mint:orange);
        }else{
            for(let j=0;j<3;j++)for(let i=0;i<4;i++){
                const x=i*14-28,y=j*9-58;
                box(a,x,y,14,16,(j+i)%3?cream:mint);
                a.hl(x+2,y+2,10,(i+j)%2?rose:navy).r(x+2,y+4,4,4,p.paint)
                    .hl(x+7,y+5,4,wood).hl(x+7,y+7,4,wood);
            }
            striped(a,-43,-75,86,p.trim);box(a,-40,-59,80,5,p.timber);
        }
        box(a,-40,-31,80,6,ochre);slip(a,-18,-28,p);jar(a,21,-32,p.trim);
        box(a,-26,-83,52,12,p.paint);glyphs(a,-19,-80,6,cream);
        light(a,34,-43,p);
        return [34,-43];
    }
    function slab(a,p){
        const b=p.stone,rim=shade(b,.25),dark=shade(b,-.28);
        if(!p.below)weeds(a,-30,-14);
        a.poly([[-42,-12],[-36,-47],[-19,-56],[17,-55],[28,-49],[40,-16],[35,-4],[-34,-4]],ink)
            .poly([[-40,-12],[-34,-46],[-19,-54],[17,-53],[26,-48],[38,-15],[34,-6],[-33,-6]],dark)
            .poly([[-40,-13],[-34,-46],[-19,-54],[17,-53],[26,-48],[34,-14]],b)
            .poly([[-35,-45],[-19,-54],[17,-53],[26,-48],[-25,-45]],rim)
            .line(-39,-13,-33,-46,gloss).hl(-39,-14,74,rim)
            .line(21,-47,30,-14,shadeB).line(-9,-53,-4,-47,shadeA)
            .line(-22,-13,-27,-8,shadeB).line(-27,-8,-25,-5,shadeB);
        for(let i=0;i<4;i++)glyphs(a,-27,-43+i*7,7,dark);
        a.r(-18,-45,26,29,b).hl(-18,-44,26,dark).hl(-18,-19,26,dark)
            .ell(-5,-32,11,11,ink).ell(-5,-32,10,10,gold).ell(-5,-32,8,8,p.paint);
        for(let j=0;j<8;j++){
            const t=PI*j/4;
            a.line(-5,-32,-5+R(cos(t)*7),-32+R(sin(t)*7),cream);
        }
        a.ell(-5,-32,4,4,p.lamp).ell(-5,-32,2,2,white);
        if(p.below){box(a,18,-37,18,20,navy);wheel(a,27,-29,8,p);}
        else{
            // A brush and its spare wrapping on the near corner.
            a.line(9,-8,35,-27,ink).line(10,-7,36,-26,wood).line(9,-9,35,-28,ochre)
                .poly([[24,-21],[34,-31],[40,-23],[28,-17]],cream)
                .line(23,-20,28,-16,navy).line(24,-21,29,-17,gold);
        }
        return [-5,-32];
    }
    function colonnade(a,p){
        const b=p.stone;
        stela(a,-43,-15,86,13,p);stela(a,-39,-47,78,32,p);
        for(let j=0;j<4;j++)glyphs(a,-25,-44+7*j,8,p.paint);
        for(let x of [-29,29])column(a,x,-16,52,p,false);
        if(!p.below){
            for(let j=0;j<4;j++){
                const x=j*18-29;
                a.line(x,-65,x+5,-59,p.paint).line(x+5,-59,x+16,-64,p.paint);
            }
            weeds(a,-36,-6);jar(a,29,-7,p.trim);
        }else{
            box(a,-20,-64,40,15,navy);
            for(let x of [-13,0,13])wheel(a,x,-55,7,p);
        }
        box(a,-45,-77,90,11,b);band(a,-42,-74,84,p.paint);box(a,-47,-82,94,7,b);
        stela(a,-17,-27,34,22,p);box(a,-19,-30,38,8,p.paint);
        box(a,-13,-20,26,11,brass);glyphs(a,-10,-17,3,cream);
        light(a,0,-37,p);
        return [0,-37];
    }
    function stall(a,p){
        for(let x of [-34,30])box(a,x,-66,6,61,p.timber);
        board(a,-33,-51,66,30,wood);
        if(p.below){
            for(let x of [-23,-8,7,22])wheel(a,x,-44,9,p);
            box(a,-42,-71,84,10,p.timber);band(a,-39,-70,78,p.trim);
            a.hl(-32,-58,64,mint);
        }else{
            striped(a,-44,-71,88,p.paint);
            for(let x of [-19,-4,11,24])jar(a,x,-35,x%2?p.trim:p.paint);
        }
        board(a,-40,-24,80,21,p.timber);
        a.r(-18,-25,36,21,p.trim).hl(-17,-21,34,gold).hl(-17,-7,34,cream);
        for(let x of [-11,0,11]){
            gem(a,x,-14,4,5,ink);gem(a,x,-14,3,4,gold);gem(a,x,-14,1,2,p.paint);
        }
        box(a,-42,-31,84,8,ochre);
        if(!p.below){
            for(let x of [-28,-3]){
                const c=x===-28?orange:pea;
                for(let j=0;j<3;j++)for(let i=0;i<3-j;i++){
                    const u=x+i*6+j*3-5,y=-31-j*5;
                    a.ell(u,y,4,4,ink).ell(u,y,3,3,c).hl(u-1,y-2,2,cream);
                }
                box(a,x-10,-32,23,6,cedar);
            }
        }else{
            for(let x of [-28,-6])board(a,x-8,-40,20,12,cedar);
            slip(a,-9,-33,p);
        }
        jar(a,25,-30,p.paint);light(a,34,-49,p);
        return [34,-49];
    }
    const painters={cart,well,pillar,skiff,kiosk,slab,colonnade,stall};
    const sprites=new Map();
    function render(kind,place){
        const [stone,paint,trim]=districts[place],below=place==='below';
        const p={stone,paint,trim,below,timber:below?blue:cedar,lamp:below?mint:gold};
        const [sheet,g]=mk(100,85),a=pa(g);
        g.translate(50,85);a.ell(3,-6,43,5,shadeA).ell(1,-6,34,4,shadeB);
        const [u,v]=painters[kind](a,p);
        gleam(a,u,v,p.lamp);
        if(below){
            // A little reflected light where the floor is wet.
            a.hl(-30,-4,22,'#60c8c992').hl(12,-2,14,'#72cccf7b').hl(25,-5,9,'#73f4ddd9');
        }
        return {sheet,u,v,col:p.lamp};
    }
    function draw(g,c,kind,x,y){
        const place=c.ch===14&&c.f?.descended?'below':c.ch===13&&c.f?.ch13_bypass?11:c.ch;
        const key=place+'.'+kind;
        if(!sprites.has(key))sprites.set(key,render(kind,place));
        const {sheet,u,v,col}=sprites.get(key);
        x=R(x);y=R(y);g.drawImage(sheet,x-50,y-85);
        const a=pa(g),size=Game.set.motion?3:F(2+3*(.5+.5*cos((c.t||0)*2.6+v))**4);
        x+=u;y+=v;
        a.hl(x-size,y,2*size+1,col).vl(x,y-size,2*size+1,col)
            .hl(x-size+1,y,2*size-1,white).vl(x,y-size+1,2*size-1,white);
        if(size>=4)a.px(x+3,y-3,cream).px(x-2,y+2,white);
    }
    return {draw};
})();

// Off the timetable. There is one unlisted stop in each district. A hint
// appears only on foot. Keep the prop, clear ground and evidence together.
const VoyageFinds=(()=>{
    const data={
4:[
 ['The upside-down king',
  'One end of a granite lintel sticks out under a tea stall. The owner has a standing bet with the sugar merchant. Is the king in the little oval facing the road or the kitchen?',
  'Read the birds upside down.',
  'They face the kitchen. She collects her winnings in sugar and puts the entire stake in your glass.',
  'Look under the counter.',
  'A second royal name faces the road. They agree to settle it the usual way. Two teas on the house.',
  'stall','hieroglyphs'],
 ['A postage stamp bridge',
  'Two boys are sending messages across the canal on a string between tin cans. A thick envelope clipped to the line has stopped halfway. Both banks are yelling instructions. Somebody has written FOR MUM on the back.',
  'Take the slack out of the line.',
  'The envelope slides down. A woman takes out a house key and shouts that the front door was open anyway.',
  'Offer to carry it round.',
  'The younger boy shows you a plank twenty paces upstream. “It takes all the fun out of getting post.”',
  'cart','investigation'],
 ['The name on the stern',
  'A boat painter is sanding down a patch of blue on a skiff. Four layers of names have come through. He has room for one more before the letters interfere with the waterline.',
  'Ask about the first name.',
  'His mother. The next three are his daughters. He leaves the first letter of each showing above the blue.',
  'Lend him your smallest brush.',
  'He paints an absurdly long name in a single breath. His granddaughter, who is watching, insists on the hyphen.',
  'skiff','arabicRead'],
 ['An honest inch',
  'A strip of tarnished brass runs down the old lake steps. A retired pump man is taking a photograph of the highest stain. He wants a witness who has no relatives in the district.',
  'Stand beside the stain.',
  'He sends the picture to his sister. A reply arrives immediately. “All right. You did have to swim to school.”',
  'Check the bottom of the strip.',
  'The first inch folds under the step. He adds it to the measurement with the satisfaction of a man vindicated.',
  'well','photography']
],
5:[
 ['A wing full of water',
  'A tray of little clay birds stands outside a workshop in Tunis. The potter blows into the tail of each one and sets it aside. One bird spits water straight up into her fringe.',
  'Turn the bird on its side.',
  'A bubble escapes through the wing. The next breath produces a perfect warble. A sparrow on the fence answers twice.',
  'Ask her to keep the trick.',
  'She paints a blue drop under its beak. “For my nephew. He’s been asking for something to take to school.”',
  'stall','investigation'],
 ['The floating classroom',
  'A teacher has laid a map of the Faiyum out on a board across a ditch. Whenever she opens the little sluice, the lake fills up beautifully and the school floats off into the reeds.',
  'Anchor the school with a stone.',
  'The children vote to keep the mountain you’ve put in their playground. They want to go climbing after lunch.',
  'Follow the little school.',
  'It comes to rest in a clump of mint. There are already two post offices and a hospital in there.',
  'well','investigation'],
 ['Eyes of Hawara',
  'A portrait seller has put two copies of the same painted face in his rack. On one the man looks straight at you. On the other he seems to be waiting for someone behind you.',
  'Compare the flecks of white paint.',
  'He covers one tiny dot with a fingertip. The gaze shifts. “I spent most of Tuesday on that dot.”',
  'Step behind the rack.',
  'His wife is sitting for a third portrait. She is waiting for him to finish so they can have lunch.',
  'kiosk','photography'],
 ['Where the tide went',
  'A girl in a sun hat is drawing a line between the shells exposed in the rock beside the track. She has left a gap for a road. “Would a whale have fitted across here?”',
  'Pace out a whale together.',
  'At twenty paces you are standing in the middle of the car park. She gives the whale both bus spaces.',
  'Show her the ripples in the rock.',
  'She runs a pencil along the waves on her paper. The road disappears under a very busy stretch of sea.',
  'slab','excavation']
],
6:[
 ['A longer loan',
  'A box of paperback thrillers is strapped to a vegetable cart in Bawiti. The driver has a library card for every stop. One reader has returned a book with the last page folded into a boat.',
  'Unfold the ending.',
  'In the margin, a pencilled warning. “The inspector lies.” You refold the boat very carefully and send it on.',
  'Ask for the next volume.',
  'He fishes it out from under the onions. A slip of paper inside asks for a ship with two sails.',
  'cart','arabicRead'],
 ['Black on black',
  'At the foot of a black hill a surveyor has dropped a roll of film. His assistant has found three pieces of dark stone the exact size and shape of the little canister.',
  'Look for a round shadow.',
  'A short cylinder of shade gives it away. Inside the lid, a label in white paint reads DO NOT LOSE.',
  'Check the assistant’s phone.',
  'There it is at the edge of the last photograph, right beside the spot where you left your bag.',
  'pillar','photography'],
 ['The travelling cinema',
  'A guide is setting up a sheet between two poles beside the chalk formations. The projector works. A very large bird appears across the screen whenever the sheet lifts in the breeze.',
  'Follow the beak to its source.',
  'A knob of chalk beyond the pole casts the shadow. You find a spot where the bird opens its mouth.',
  'Give the bird a speaking part.',
  'You crouch behind the sheet. By common consent the bird gets to read out the names of the entire crew.',
  'cart','stealth'],
 ['A dune through the door',
  'Sand has filled the abandoned survey shelter up to the windowsill. A driver on the roof is fishing through the ventilator with a bent aerial. His father left something in the top drawer.',
  'Guide the hook from the window.',
  'Out comes a small brass compass on a bootlace. The needle swings straight towards the driver’s enormous belt buckle.',
  'Check the outside wall.',
  'A little service hatch opens into the back of the desk. You find a compass and a perfectly clean handkerchief.',
  'slab','desert']
],
7:[
 ['The tax collector',
  'Under a date palm a woman is putting one fruit in a saucer for every basket she fills. The saucer is empty again by the time she turns round. She offers you a place on watch.',
  'Keep still behind the baskets.',
  'A hoopoe hops up, inspects you and leaves. A little hand comes very quietly through the back of the stall.',
  'Sit where everyone can see you.',
  'A solemn boy appears with a saucer of his own. She makes a great show of dividing the tax between you.',
  'stall','stealth'],
 ['The quiet question',
  'A guide on the Aghurmi path has set a school exercise. Each visitor can leave a question for the oracle. His daughter has been going through them with a red pencil, putting some in a separate pile.',
  'Read the rejected questions.',
  '“Can we stop for a drink?” “How far to the top?” She has answered every one in a careful hand.',
  'Add a question of your own.',
  '“What do you want to be?” She takes the paper straight out of the box. “I’m already the guide.”',
  'pillar','arabic'],
 ['A house in a drawer',
  'A joiner has brought a shallow drawer into the open. Inside, a model of Old Shali made of salt clay and slivers of palm. One palm beam sticks out far enough to catch your sleeve.',
  'Follow the beam into the model.',
  'It lifts the roof off a tiny kitchen. The joiner points out the corner where he used to hide from visitors.',
  'Look at the drawer from below.',
  'A pinhole under each window admits a thread of daylight. With the lid on, every house seems to be occupied.',
  'kiosk','investigation'],
 ['The passenger',
  'A cyclist has stopped on the Dakrur road to argue with a goat. She wants to put a sack of salt in the sidecar. The goat has climbed in first and set its chin on the rail.',
  'Offer the goat the front seat.',
  'It moves just far enough. The cyclist tucks an old towel under its chin. “He likes to see the road.”',
  'Find another place for the salt.',
  'Two smaller sacks balance neatly across the rear wheel. The goat watches the whole operation with its eyes closed.',
  'cart','riding']
],
8:[
 ['The return half',
  'A man at a kiosk near Minya station is sorting old railway tickets into envelopes. Every ticket has half a sentence on the back. He holds out one that says IF YOU STILL WANT TO.',
  'Match the dates.',
  'The other half reads COME TO THE PICTURES. He puts the pair in an envelope marked OUR FIRST ARGUMENT.',
  'Ask who kept the tickets.',
  '“My wife kept the outward halves. I kept the returns.” He shows you the empty album for their fiftieth anniversary.',
  'kiosk','arabicRead'],
 ['The short beak',
  'An apprentice sign painter is trying to fit an ibis into a narrow space between two columns. He has shortened the beak twice. An egg seller has just asked him why he painted a chicken.',
  'Turn the ibis towards the lettering.',
  'The beak slips neatly under the first sign. The egg seller comes back for a second look and withdraws her objection.',
  'Find another posture on the stone.',
  'A little ibis is preening with its head tucked under a wing. He gets the whole bird in, feet included.',
  'colonnade','hieroglyphs'],
 ['The paper flock',
  'Near the ibis galleries, a conservator is folding old packing lists into birds. A dozen of them stand on a stone ledge. She has numbered them in pencil under the left wing.',
  'Arrange them in number order.',
  'A sentence runs along their backs. “Please send more packing paper.” The last three birds carry a single exclamation mark each.',
  'Ask for a lesson.',
  'Your first bird stands up with help. She slips a wedge under its foot. “Exactly what we do indoors.”',
  'slab','excavation'],
 ['A game of balance',
  'A ferryman on the east bank has chalked two pairs of feet on the landing. The pose comes from the painted wrestlers at Beni Hasan. His little daughter has added a third pair in the middle.',
  'Stand on the big footprints.',
  'She puts a finger against your shoulder. You shift your weight. She steps onto the small marks and claims a victory.',
  'Try the small ones.',
  'Your heels stick out. The ferryman adds two long chalk lines and announces that the next bout will be open to giants.',
  'skiff','investigation']
],
9:[
    ['The other postcard',
        'The man behind the rack has printed a hundred views of Luxor with his thumb over the sun. His daughter has a pencil and several ideas for what to do about it.',
        'Make the thumb a balloon.',
        'She adds a basket and sixteen passengers, each with the face of someone who owes her father money.',
        'Print the thumb on the back too.',
        'He inks both hands. The next coach buys the whole edition signed, as the driver puts it, by the artist.',
        'kiosk','photography'],
    ['The long litter',
        'Under the columns two porters are trying to carry a long pole around a corner. A woman with a clipboard asks where you would stand to carry a king down this path.',
        'At the foot, walking backwards.',
        'She takes your elbow at the blind turn. The man at the foot needs a third person just to see.',
        'Above the corner, with a rope.',
        'You raise one end. A dozen old grooves in the stone suddenly make sense. She ticks off a box.',
        'colonnade','investigation'],
    ['A window in Qurna',
        'A man is selling a wooden screen from his old front room. Every few minutes he waves through the same little hole in it. On the other side is a blank wall.',
        'Look through the hole.',
        'A second hole in the wall. Beyond it, at a sewing machine, a woman lifts one hand without looking up.',
        'Ask what he wants for it.',
        '“A window facing the Western hills.” He holds it up between two houses. “And my sister where she is.”',
        'stall','investigation'],
    ['A picnic for six',
        'Six circles have been scratched into a stone beside the path. A boy is on his knees, laying date stones in each hollow. He covers one circle with his cap as you approach.',
        'Offer him a seventh date.',
        'The cap comes off. A beetle is having lunch in the last circle. Your date goes on the waiting list.',
        'Watch from the path.',
        'Five black dots advance across the stone. He leans close to count. “All here. Tell my brother I was right.”',
        'slab','stealth']
],
10:[
    ['Downstream mail',
        'A packet of letters is tied to the stern. The addresses say things like “the house with chickens on the roof”. The skipper has letters for three such houses and only two envelopes.',
        'Check the postmarks.',
        'One envelope has two postmarks. Inside is a smaller letter on its second journey. Someone has passed his exams.',
        'Ask where the chickens went.',
        '“Next door. The people went too.” Two families have built a staircase between the roofs since the last delivery.',
        'skiff','investigation'],
    ['The Quft measure',
        'A grocer weighs a bag of lentils against a black stone with a groove around its middle. Beside his thumb, squeezed between two numbers, a name from the local roll of diggers.',
        'Ask about the man on the weight.',
        '“My mother.” She weighed every sack that went out with the digs. He finds her photograph tucked inside the till.',
        'Turn the stone over with him.',
        'On the bottom, little numerals for half a dozen measures. The smallest is labelled “for the cook to take home”.',
        'stall','haggling'],
    ['Esna, size twelve',
        'A sandal floats past the lock. A vendor fishes it out with a boathook and lays it among twenty others, each tied to a card. Somebody has clipped a pencil to the smallest one.',
        'Find the matching sandal.',
        'One has a pencil sharpener on a string. Its owner comes running down the bank to claim his stationery.',
        'Read what the cards say.',
        'Boat names and directions of travel. On a return trip a vendor holds each shoe up until somebody waves.',
        'cart','investigation'],
    ['A boat made of rock',
        'Fifty feet above the river a shallow carving shows a boat under sail. Near the bow a quarry worker left a shorter line of tiny boats. Each has one more stroke under it.',
        'Read the strokes as numbers.',
        'One through nine, then the sign for ten. The smallest boat carried the most stone or the most ambitious captain.',
        'Follow the boats round the corner.',
        'One last hull, upside down, and a little man swimming. A joke in the margin, cut with a very sharp point.',
        'pillar','hieroglyphs']
],
11:[
    ['The backward race',
        'By the cataract a girl sets two boats of orange peel afloat, one in an eddy. One of them comes back to her. “Which one gets to the other side first?”',
        'Back the one that came home.',
        'It makes a second circuit and catches a crossing current. She leans over the gunwale to shake your hand.',
        'Watch the one heading north.',
        'It disappears behind a rock. A little way downstream a boy in a blue cap catches it in his hat.',
        'skiff','diving'],
    ['The green door',
        'Every house in this row has a blue gate except one. Outside the green gate a painter has put out two pots of paint and a school exercise book with a line down the middle.',
        'Put a mark beside green.',
        'The painter’s son comes to see. “That makes six.” He paints a very small green gate on his sandal.',
        'Ask who gets to vote.',
        c=>c.f.ch11_nobiin>=2?'You understand “my mother” straight away. At the upstairs window an elderly woman is pointing firmly at the green.':'“Anyone can vote. My mother counts.” Upstairs a hand reaches through the curtains for the pot of green.',
        'stall','investigation'],
    ['The piece left over',
        'A trainee at the quarry has made a miniature obelisk. Its point has come off. Two apprentices are helping her look for it among several hundred chips of the same pink granite.',
        'Look along the veins.',
        'One streak of white jumps the break perfectly. She asks you to hold it together while she draws the join.',
        'Search under the cart.',
        'An entire second obelisk, flat on its side. “That was my first try. This time I got much further.”',
        'cart','excavation'],
    ['Two number fours',
        'On a stack of old photographs two blocks of the same temple carry the number four. A retired mason asks you to stand beside the wall with one arm in the air.',
        'Hold the photograph up to the seam.',
        'Upside down, one four belongs to the course above. His old foreman is in the photograph, doing exactly what you are.',
        'Ask him which block he moved.',
        '“Both. That’s my hand.” At the edge of the photograph a wedding ring catches the sun between two fingers.',
        'colonnade','photography']
],
12:[
    ['A harbour on a hill',
        'Beside a dry well a woman spreads out a map with two shorelines. At the end of the higher one somebody has drawn a little anchor. There is a boot print over the date.',
        'Fold the map along the valley.',
        'The old road comes out at the anchor. The boatman used to wait there for the bus from the north.',
        'Hold the date against the sky.',
        'A pencilled year shines through. She turns the paper over. “The year my father learned to swim. He was fifty.”',
        'well','investigation'],
    ['A thousand scales',
        'At the cleaning table a cook has put a silver scale as big as a thumbnail over each eye of a wooden fish. A customer is taking bets on what the fish can see.',
        'Look into the left eye.',
        'A tiny upside down image of the camp. Behind the cook a cat is making off with a fillet.',
        'Lift the tail.',
        'A little hinged lid. Under it the cook keeps a tin of salt and the money he wins from newcomers.',
        'stall','haggling'],
    ['An old telephone',
        'A diver shows you a little black receiver he found on the bed of the lake. Several people at the mooring remember this telephone. Each gives you a different number.',
        'Ask who used to answer.',
        'Every hand points at the same woman. “I was nine. If I ran fast enough they gave me an orange.”',
        'Look for the number under the handle.',
        'A faded slip marked POST OFFICE. A whole village used this line. The operator would give you the house number first.',
        'skiff','diving'],
    ['The smallest statue',
        'A photographer has made four seated giants out of paper cups. He is waiting for a boy to stop fussing with something between their feet. The next tour bus is already in sight.',
        'Get down to the boy’s height.',
        'A tiny paper figure in a peaked cap. “My father. He drives that one.” A horn sounds from the car park.',
        'Offer to hold the reflector.',
        'A square of light reaches the gap. The photographer spots the little driver, grins and takes a second, much lower picture.',
        'slab','photography']
],
13:[
    ['The thirsty stone',
        'A guide has set an empty cup upside down beside a stone. The family in the shade has plenty of cups. Nobody touches this one, even when the wind starts to lift it.',
        'Put a pebble on top.',
        'The guide gives you a date. “Good. Now the next man up will see where we left the water.”',
        'Check the shadow under the rock.',
        'A stoppered jar buried to the neck. The guide keeps a cup outside so nobody has to dig to find it.',
        'well','desert'],
    ['The patient cat',
        'A cat sits against the monastery wall, watching a hole several feet above its head. At your approach a folded scrap of paper flutters out. The cat makes no attempt to catch it.',
        'Pass the note back through.',
        'A hand takes it. A second scrap flutters down, this one wrapped round a piece of cheese. The cat rises.',
        'Unfold the paper.',
        'On the inside is a drawing of a very patient cat. A novice leans out to see if you like it.',
        'colonnade','investigation'],
    ['The turquoise bird',
        'A pale bird on the rock has a green vein running straight through its breast. A miner shades it with his hand. “My brother could never decide which way this one was flying.”',
        'Trace its flight towards the mine.',
        'The line of the wing turns into a path. A second bird above the mine has its wings folded.',
        'Look at it from the other end.',
        'You see a fish with a forked tail. The miner nods. “My brother spends half the year at the coast.”',
        'slab','hieroglyphs'],
    ['A patch of sky',
        'The keeper of a mountain tea stand has cut a little square from the roof of his shelter. Underneath it a seat is reserved for a woman who comes up here every winter.',
        'Try the view from her seat.',
        'An inch of sky. “At night she waits for a particular star to cross. Sometimes it takes three pots of tea.”',
        'Ask him what happens when it rains.',
        'He produces a square of glass in a wooden frame. A tiny wiper turns when he pulls a string.',
        'kiosk','desert']
],
113:[
    ['The long way round',
        'A porter is wheeling a single orange around the freight yard in a cart big enough for a wardrobe. After every turn he squats to read a word written on the peel.',
        'Ask where it has to go.',
        '“My niece wants to know which way up Australia is.” He turns the orange halfway round to show you the kangaroo.',
        'Watch which side the orange rolls to.',
        'Always to the left. He tightens a nut on the axle and presents you with the orange for your trouble.',
        'cart','investigation'],
    ['The carver’s lunch',
        'A stone carver spreads a cloth over the top of an unfinished pillar and unpacks his lunch. On the cloth, in a neat circle round his bread, tiny red dots appear.',
        'Ask whether he needs a bandage.',
        'He laughs and shows you ten sound fingers. The red chalk marks the high spots he still has to take down.',
        'Help him lift the cloth straight up.',
        'A ring of red dots and a perfect white circle. He wraps the cloth round a smaller column to check the fit.',
        'pillar','firstAid'],
    ['An almost empty tram',
        'A strip of negatives in a box marked SURVEY includes a photograph of a tram. The front benches look empty. The man selling prints insists his grandmother is sitting in the second row.',
        'Shield the glass from the glare.',
        'A child appears, only just tall enough to see above the slats. The seller has the same unruly hair.',
        'Look for her reflection.',
        'In a shop window you see a face pressed against the glass. A second child is pulling her ear.',
        'kiosk','photography'],
    ['The reserved seat',
        'A ferryman has tied a clean apron round the back of one bench. The other passengers squeeze together at the far end. At the water’s edge a baker is counting out flat rounds of bread.',
        'Offer to carry the bread.',
        'The bottom of the basket is still warm. It fits the empty place exactly. Everybody moves a little closer.',
        'Ask who paid for the seat.',
        '“He pays on the way back.” The ferryman shows you the apron pocket. Each crossing earns him a loaf.',
        'skiff','haggling']
],
14:[
    ['A pair of boots',
        'Beside the causeway two guards are bending over a set of footprints. One boot faces the enclosure. Its mate faces away. Between them is a careful little heap of sand.',
        'Look for the next print.',
        'Two bare heels side by side. On the kerb a barefoot guide is emptying his boots. A guard wins the bet.',
        'Ask what the winner gets.',
        '“The rest of this shift sitting down.” One guard puts his foot in the print. Both men burst out laughing.',
        'kiosk','investigation'],
    ['The second bucket',
        'Two buckets hang over a black pool in the shaft. A small white mark inside the higher one is moving. A line tender asks you to hold the rope while she gets a lamp.',
        'Keep the bucket perfectly still.',
        'A moth climbs over the edge and settles on your cuff. The tender gives it a ride up in her hat.',
        'Shade the pool with your coat.',
        'The white mark disappears. A light from the cage was travelling up the wet rope in a line of drops.',
        'well','investigation'],
    ['The crooked shelf',
        'At the foot of a column a carpenter has used a potsherd to level a shelf. The writing on the exposed edge runs sideways. Somebody has drawn a line through the last word.',
        'Read from floor level.',
        'A list of household expenses. The last word is “timber”. Above your head the shelf stretches the length of the aisle.',
        'Compare the letters to the other end.',
        'A line continues on the opposite face. The carpenter split an old shopping list into a pair of matching wedges.',
        'pillar','hieroglyphs'],
    ['Half a ticket',
        'In a crack beside the water gate you find half a ticket. The ink is fresh. The fare is exactly what you would pay for a crossing at the public landing in Aswan.',
        'Turn it towards the water.',
        c=>c.f.claimed?'In the reflection the other half is filled in. One dot beside the steps. Two beside the broken pillar.':'In the reflection the two halves meet. The return date is printed on the surface of the water.',
        'Leave it where you found it.',
        'A little wave comes up the step and takes the paper. For a moment you can smell diesel and oranges.',
        'slab','investigation']
],

    };
    function locate(c){
        const rows=data[c.ch===13&&c.f.ch13_bypass?113:c.ch];
        c.local.finds=c.local.finds||{};
        const sites=rows.map((row,d)=>{
            const east=d%2,south=d>1,lane=south?1750:679;
            const mid=(east?3050:1020)+(c.ch*137+d*53)%367-180;
            // Stay beside a road, leaving the street itself free. Always test
            // against this chapter's actual buildings and scenery.
            let found;
            for(let j=0;j<66&&!found;j++){
                const x=mid+(j%2?1:-1)*Math.ceil(j/2)*27;
                if(x<120+east*2100||x>1975+east*2100)continue;
                for(const v of [-90,112,-128,143,-201,221,-262,277,-320,322]){
                    const y=lane+v;
                    if(c.blocks.some(([u,t,w,h])=>x+78>u&&x-78<u+w&&y+40>t&&y-63<t+h))continue;
                    if(c.places.some(p=>Math.abs(x-p.x)<235&&Math.abs(y-p.y)<190))continue;
                    found={x,y,d,row};break;
                }
            }
            if(!found)return null;
            c.blocks.push([found.x-43,found.y-25,86,26]);
            return found;
        });
        return sites.filter(Boolean);
    }
    const visible=(c,p)=>c.ch!==14||!!c.f.descended===(p.d!==0);
    function near(c){
        const site=c.finds.find(s=>visible(c,s)&&Math.hypot(s.x-c.x,s.y+12-c.y)<59);
        if(site)return {kind:'find',site,name:Voyage.text(site.row[0],c)};
    }
    function show(g,c,x,y){
        for(const site of c.finds){
            const u=site.x-x,v=site.y-y;
            if(u<-90||u>Game.VW+90||v<-10||v>Game.VH+108||!visible(c,site))continue;
            g.save();
            if(Math.abs(c.x-site.x)<58&&c.y<site.y-16)g.globalAlpha=.55;
            VoyageFindsArt.draw(g,c,site.row[6],u,v);
            g.restore();
            VoyageLife.actor(g,c,VoyageLife.make(9500+16*c.ch+site.d),u+53,v+1,DIR.left);
        }
    }
    function encounter(c,site){
        const [who,text,a,aa,b,bb,prop,skill]=site.row;
        const before=c.local.finds[site.d];
        if(before)return c.say(who,before.reply);
        const act=(choice,answer)=>{
            if(c.local.finds[site.d])return;
            const reply=Voyage.text(answer,c);
            c.local.finds[site.d]={choice,reply};
            c.note(Voyage.text(who,c),c.def.districts[site.d]+'\n'+Voyage.text(text,c)+'\n\n'+reply);
            c.pass(8);c.train(skill,42);
            c.save();c.say(who,reply);
        };
        c.say(who,text,[[Voyage.text(a,c),()=>act(1,aa)],[Voyage.text(b,c),()=>act(2,bb)]]);
    }
    return {locate,near,show,encounter,data};
})();
