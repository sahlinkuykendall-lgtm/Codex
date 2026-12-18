// Giza's working equipment. The image is attached using the existing
// footprint and sort key. Keep the actual light, scripts and solids intact.
const GizaFieldArt=(()=>{
    const {sin,cos,PI,round,floor,min}=Math;
    const ink='#241e37',deep='#151c31',dark='#423048',wood='#754039',rust='#aa5533',tan='#cb8551',
        orange='#fc8952',cream='#ffedba',sand='#f1bb75',linen='#ffdf9f',ivory='#fff4d5',white='#fffdf1',gold='#ffc250',
        red='#c13d3b',scarlet='#fa6951',iron='#46506a',steel='#808698',silver='#b7c1be',
        frost='#e1ecda',glass='#18435d',blue='#297187',aqua='#71c6bb',jade='#136967';
    const clock=()=>Game.set.motion?0:Game.time;
    const power=()=>!Game.story||!sflag('night_blackout');
    const lamps=()=>power() && (!Game.story||!(sflag('night_test')>0));
    function frame(w,h,paint,f=0){
        const [c,g]=mk(w,h);
        paint(pa(g),f);
        return c;
    }
    function artwork(sp,w,d,W,H,paint,n=1,choose=null){
        const cells=Array.from({length:n},(_,i)=>frame(W,H,paint,i));
        return {...sp,ox:floor((w-W)/2),oy:d-H+1,
            get c(){return n===1?cells[0]:cells[choose()];}};
    }
    // Thin, hand-painted road markings and inventory numbers.
    function number(a,num,x,y,col){
        // A five-row stencil on the oil cans, end panels and rolling stock.
        const glyphs=['75557','26227','71747','71717','55711','74717','74757','71222','75757','75717'];
        for(const c of String(num)){
            const rows=glyphs[+c];
            for(let i=0;i<5;i++)for(let j=0;j<3;j++)if((+rows[i])&(4>>j))a.px(x+j,y+i,col);
            x+=4;
        }
    }
    function tire(a,x,y,r,f=0){
        a.ell(x+1,y+1,r,r,ink).ell(x,y,r,r,deep).ell(x,y,r-2,r-2,'#373448')
         .ell(x,y,r-3,r-3,ink).ell(x,y,r-4,r-4,steel).ell(x,y-1,r-5,r-5,silver)
         .ell(x,y,r-6,r-6,iron);
        for(let i=0;i<12;i++){
            const u=cos((i+f/6)*PI/6),v=sin((i+f/6)*PI/6);
            const dx=n=>round(n*u),dy=n=>round(n*v);
            a.px(x+dx(r-1),y+dy(r-1),v<0?'#70606a':iron);
            if(i%2===0)a.px(x+dx(r-6),y+dy(r-6),deep);
        }
        a.ell(x,y,2,2,steel).hl(x-1,y-1,3,frost).px(x+1,y+1,iron);
    }
    function windowpane(a,x,y,w,h,tint=false){
        const lo=tint?deep:glass,mid=tint?'#303346':blue,hi=tint?iron:aqua;
        a.r(x,y,w,h,ink).r(x+1,y+1,w-2,h-2,lo).hl(x,y+h,w,silver);
        a.poly([[x+1,y+1],[x+w-1,y+1],[x+w-1,y+3],[x+1,y+h-3]],mid)
         .line(x+1,y+h-3,x+w-2,y+2,hi).hl(x+2,y+1,w-4,hi);
        if(w>=13)a.line(x+3,y+h-3,x+10,y+2,hi).line(x+6,y+h-4,x+12,y+2,hi);
        a.hl(x+1,y+2,w-2,'#161b3933').px(x+2,y+1,frost);
    }
    function pennant(a,x,y){
        a.r(x,y,10,6,ink).r(x+1,y,8,2,red).r(x+1,y+2,8,2,white).r(x+4,y+2,2,2,gold);
    }
    function rack(a,x,y,w){
        a.r(x,y,w,2,ink).hl(x+1,y,w-2,steel).hl(x-1,y+4,w+1,ink);
        for(let i=x+1;i<x+w;i+=8)a.vl(i,y+1,4,iron).px(i,y+1,frost);
    }
    function jeep(a,black){
        // A high roof over the patrol car, folded windscreen sunshade,
        // spare wheel and the diplomatic green plate on the second car.
        const coat=black?'#303347':'#ecdec1',shade=black?ink:'#a69c90',hi=black?'#83818b':white;
        const line=black?'#545266':wood;
        a.ell(54,53,49,3,'#5d372661').r(9,39,85,9,deep)
         .r(3,23,8,21,ink).r(4,24,4,16,iron).vl(5,25,14,steel);
        a.poly([[9,44],[9,11],[13,7],[68,7],[83,26],[100,27],[103,30],[103,45]],ink)
         .poly([[10,43],[10,12],[14,9],[67,9],[82,27],[99,28],[101,31],[101,43]],coat);
        rack(a,14,2,49);
        a.hl(13,8,54,hi).hl(10,10,57,shade).hl(11,27,70,hi).hl(81,28,18,hi)
         .hl(11,29,89,shade).r(10,39,88,5,shade).hl(10,38,90,line)
         .hl(10,35,89,black?iron:rust).r(10,36,89,2,line).r(10,41,87,3,iron);
        for(const [x,w] of [[12,18],[32,18],[52,15]])windowpane(a,x,12,w,14,black);
        a.poly([[68,13],[78,25],[68,25]],deep).poly([[69,16],[76,24],[69,24]],black?iron:blue)
         .line(70,19,74,24,black?steel:aqua);
        for(const x of [31,51,72])a.vl(x,26,16,line).vl(x+1,27,8,hi).r(x+4,29,5,2,ink).hl(x+4,29,4,steel);
        a.hl(73,23,8,ink).r(77,19,6,6,ink).r(78,20,3,3,steel).hl(78,20,3,hi)
         .r(98,30,4,6,ink).r(99,31,3,3,ivory).r(99,35,3,2,gold)
         .r(8,30,4,7,red).hl(8,31,4,scarlet).hl(8,35,4,gold)
         .r(5,42,14,4,ink).hl(5,42,14,steel).r(94,41,11,5,ink).hl(94,41,10,silver);
        if(black)a.r(94,38,8,3,'#1e795b').hl(96,39,4,ivory);
        else pennant(a,59,29);
        for(const x of [26,84]){
            a.ell(x,44,12,10,line).ell(x,44,11,9,ink);
            tire(a,x,46,9);
        }
        a.r(38,45,34,2,iron).hl(39,45,31,silver);
        if(!black)a.line(91,26,88,9,iron).px(88,8,scarlet);
    }
    function cruiser(spr){return artwork(spr,96,64,108,57,a=>jeep(a,true));}
    function van(a,long){
        const w=long?124:98,door=w-42;
        if(!long){a.g.translate(w,0);a.g.scale(-1,1);}
        // White enamel facet, Ministry blue stripe and stamped door crest.
        a.ell(w/2,56,w/2-2,3,'#532c2655').r(8,39,w-17,10,deep)
         .poly([[4,45],[4,12],[8,6],[door+20,6],[w-11,17],[w-6,28],[w-3,31],[w-3,46]],ink)
         .poly([[5,44],[5,12],[9,7],[door+19,7],[w-12,18],[w-8,29],[w-4,32],[w-4,44]],'#c6cad3')
         .poly([[6,26],[6,13],[10,9],[door+17,9],[door+25,18],[door+26,28],[w-6,32],[w-6,39],[6,39]],'#f3ebd8')
         .hl(10,7,door+9,white).hl(7,11,door+13,white).hl(6,28,door+20,silver)
         .r(5,33,w-9,6,'#22537c').hl(6,33,w-11,'#639fb8').hl(5,39,w-10,white)
         .r(5,42,w-8,3,steel).hl(6,44,w-11,iron);
        for(let j=0;j<(long?3:2);j++){
            const v=10+j*18;
            windowpane(a,v,13,16,13,j===0);
            a.hl(v,30,14,'#ddd2bc');
        }
        a.r(door-13,14,9,11,'#bbb7b7').r(door-12,14,8,10,'#dbd6ca');
        for(let i=0;i<4;i++)a.hl(door-11,16+2*i,6,steel);
        windowpane(a,door+3,13,15,14);
        a.poly([[door+20,13],[w-11,27],[door+20,27]],deep)
         .poly([[door+21,15],[w-13,26],[door+21,26]],blue)
         .line(door+22,17,w-14,25,aqua).hl(door+20,27,10,silver);
        for(const x of [28,door-16,door,door+19])a.vl(x,11,31,steel).vl(x+1,12,16,white);
        a.hl(31,29,6,ink).hl(door+4,29,5,iron)
         .ell(door+11,36,4,5,ink).ell(door+11,35,3,4,gold).ell(door+11,35,2,3,blue)
         .hl(door+10,34,3,ivory).px(door+11,36,gold);
        a.line(door+18,25,door+24,23,ink).r(door+21,19,6,7,ink)
         .r(door+22,20,3,4,steel).hl(door+22,20,3,frost);
        if(long){
            // The photograph tucked behind the wing mirror.
            a.r(door+26,21,3,5,wood).r(door+26,21,2,4,white).px(door+26,22,blue);
            a.r(door-5,3,19,4,iron).r(door-4,2,8,4,red).r(door+5,2,8,4,blue)
             .hl(door-3,2,5,scarlet).hl(door+6,2,5,aqua).px(door-3,3,white);
        }else{
            rack(a,13,2,36);pennant(a,9,27);
        }
        for(const x of [20,w-20]){
            a.ell(x,45,12,11,steel).ell(x,46,11,10,deep);
            tire(a,x,48,9);
        }
        a.r(3,29,4,10,ink).r(4,30,2,5,red).r(4,35,2,2,gold)
         .r(w-8,31,5,7,iron).r(w-7,32,4,4,cream).hl(w-7,36,4,orange)
         .r(1,42,10,5,ink).hl(2,42,9,steel).r(w-12,41,11,6,ink).hl(w-12,41,10,silver)
         .hl(31,45,w-63,glass);
        number(a,long?17:4,door-33,34,cream);
    }
    function stitcher(a,p){
        // The canvas is rolled up at the rear of the south lorry. A man
        // stitches felt onto the boots described at this very tailgate.
        a.r(6,16,38,29,'#402635').r(9,18,32,25,'#5c3330');
        a.ell(24,37,10,9,ink).ell(24,36,9,8,jade).r(21,27,6,6,tan)
         .ell(24,24,7,7,ink).ell(24,25,6,6,'#b26741').r(19,22,8,6,'#db8656')
         .r(20,24,2,2,ink).r(25,24,2,2,ink).hl(21,28,5,wood)
         .ell(24,19,7,4,ivory).r(16,19,16,3,linen).hl(17,19,13,white)
         .line(18,20,25,17,sand).r(29,21,3,6,linen);
        const y=33+round(2*sin(p*PI/3));
        a.line(17,31,15,y,ink).line(16,32,14,y,jade).r(13,y,4,4,tan)
         .line(16,y,25,39,ivory).r(29,33,4,6,aqua).r(26,36,5,3,tan);
        for(let j=0;j<6;j++){
            const x=7+j*6,y=40-(j%2)*2;
            a.r(x,y,4,6,ink).r(x+1,y+1,2,4,rust).r(x,y+4,6,3,deep)
             .hl(x,y+6,6,sand).hl(x+1,y+1,2,gold);
        }
        a.r(4,9,42,7,wood).r(5,10,39,4,tan).hl(6,10,37,sand);
        for(const x of [10,37])a.r(x,9,3,7,ink).vl(x,10,5,steel);
    }
    function truck(a,p,west){
        const cab=west?'#176373':'#826444',bright=west?'#48a0a7':'#ba9259',shine=west?'#7cd7d2':linen;
        if(!west){a.g.translate(160,0);a.g.scale(-1,1);}
        a.ell(79,75,76,3,'#49213555').r(7,54,147,10,ink).r(9,54,141,6,'#404154')
         .r(5,47,101,9,wood).r(5,46,101,7,cab).hl(6,47,99,shine)
         .r(4,51,100,2,iron).r(4,55,103,2,deep);
        a.r(6,10,95,37,wood);
        const start=west?44:6;
        a.poly([[start-1,45],[start-1,11],[start+5,5],[95,5],[101,12],[101,45]],'#50313a')
         .poly([[start,43],[start,12],[start+5,6],[95,6],[100,12],[100,43]],tan)
         .r(start+1,11,98-start,27,sand);
        for(let x=start;x<96;x+=14){
            const u=min(99,x+13);
            a.poly([[x,40],[u-2,17],[u,10],[u,43]],'#c48247')
             .poly([[x,39],[u-4,14],[x+2,30]],linen).vl(x,11,32,wood)
             .line(x+1,40,u-6,50,cream).line(u-6,50,u,39,cream).px(u-6,50,ink);
        }
        a.hl(start+4,6,91-start,linen).hl(start+2,9,95-start,'#e6a755');
        if(west)stitcher(a,p);
        a.r(49,55,37,13,ink).r(50,56,35,10,steel).r(50,57,35,3,silver)
         .hl(50,66,35,iron).r(54,56,4,11,dark).r(78,56,4,11,dark).r(86,60,12,8,deep);
        // Split cab, sun visor, folded tarpaulin, step and slotted grille.
        a.poly([[105,57],[105,18],[109,13],[134,13],[141,37],[156,39],[158,57]],deep)
         .poly([[106,56],[106,18],[110,14],[133,14],[139,38],[155,40],[156,56]],cab)
         .r(107,18,25,32,bright).hl(108,14,25,shine).r(107,16,30,3,cab);
        windowpane(a,109,20,20,16);
        a.vl(121,20,16,deep).poly([[131,20],[136,36],[131,36]],glass)
         .line(132,23,135,35,aqua).r(131,29,9,2,deep).r(136,25,5,8,ink)
         .r(137,26,3,5,steel).hl(137,26,2,ivory)
         .hl(109,38,20,shine).r(110,40,6,2,deep).r(108,46,21,5,cab)
         .r(108,51,21,2,shine).r(109,57,18,3,ink).hl(110,57,15,silver)
         .hl(133,39,21,shine).r(144,42,10,8,glass);
        for(let x=145;x<154;x+=2)a.vl(x,43,6,iron);
        a.r(154,44,4,6,ink).r(155,45,2,3,ivory).hl(154,50,3,gold)
         .r(151,55,8,6,deep).hl(151,55,7,silver).r(3,51,4,7,red).hl(3,51,4,cream)
         .r(101,19,3,25,ink).vl(102,16,22,steel).r(99,14,5,3,iron);
        pennant(a,117,44);
        for(const x of [19,42,140]){
            a.ell(x,64,13,12,dark).ell(x,64,12,11,deep);tire(a,x,65,10);
        }
    }
    function wreck(a){
        // An interwar flatbed left in the wadi. Its steel has gone to rust.
        const oxide='#81534a';
        a.ell(48,56,48,4,'#763d3380').r(6,41,86,7,ink);
        for(let x=18;x<=83;x+=65){
            a.ell(x,47,11,11,ink).ell(x,47,9,9,oxide).ell(x,47,7,7,sand);
            for(let i=0;i<8;i++)a.line(x,47,x+round(cos(i*PI/4)*8),47+round(sin(i*PI/4)*8),wood);
            a.ell(x,47,3,3,dark).px(x-1,46,silver);
        }
        for(let j=0;j<4;j++){
            const v=19+j*5;
            a.r(4,v,44,6,wood).hl(5,v,42,tan).hl(10+j,v+2,20,sandstone)
             .hl(29,v+1,16,tan);
        }
        for(const x of [7,32,45])a.r(x,15,3,25,ink).vl(x,15,21,oxide).px(x,35,silver);
        number(a,1926,13,28,linen);
        a.r(50,13,19,31,iron).r(51,12,18,28,oxide).r(54,15,12,12,deep)
         .r(52,28,15,9,'#8f6550').hl(52,28,13,tan).hl(53,30,5,ink)
         .r(48,10,23,4,wood).hl(50,10,19,sand).hl(52,13,18,dark)
         .line(54,25,61,26,steel).line(65,16,57,16,glass)
         .r(69,27,18,14,wood).r(69,25,17,12,oxide).hl(69,25,17,sandstone)
         .r(85,22,3,14,ink).r(84,20,5,3,wood).hl(84,20,4,tan)
         .ell(90,33,4,4,ink).ell(90,32,3,3,tan).ell(91,32,2,2,deep)
         .r(89,42,7,3,wood);
        for(let x=72;x<84;x+=3)a.vl(x,28,7,dark);
        for(let i=0;i<35;i++)a.hl(53+(i*13)%34,27+i%9,2,i%3?rust:iron);
        a.poly([[0,56],[32,42],[46,45],[63,33],[86,47],[98,51],[99,56]],'#d7a263')
         .poly([[1,55],[32,43],[43,45],[62,34],[93,51],[99,56]],'#f0be7a')
         .line(33,43,46,45,linen).line(46,45,62,34,linen).hl(19,52,21,'#e1a965')
         .hl(38,48,13,linen).hl(56,40,8,linen).hl(65,51,24,tan);
        for(let i=0;i<13;i++){
            const x=4+i*7, y=53+(i*3%6);
            a.ell(x,y,4+i%4,1,i%2?'#ecc081':'#f4c686').hl(x-2,y,4,linen)
             .px(x,48+(i*17%7),tan);
        }
        a.ell(47,54,3,2,oxide).hl(46,53,3,tan).hl(43,56,10,'#d99254')
         .ell(73,47,2,1,tan).hl(75,48,6,sandstone);
    }
    const sandstone='#b7754b';
    function railway(a,f){
        // A little industrial shunter and the three skips in Hamid's story.
        a.r(3,39,152,6,ink).hl(5,41,149,steel);
        for(let j=0;j<4;j++){
            const x=j?51+36*(j-1):1;
            for(const u of [x+8,x+(j?25:38)]){
                a.ell(u,45,6,6,ink).ell(u,45,5,5,iron).ell(u,45,3,3,steel).ell(u,45,2,2,deep);
                for(let k=0;k<3;k++){
                    const q=(k*2+f*.25)*PI/3;
                    a.line(u,45,u+round(cos(q)*4),45+round(sin(q)*4),silver);
                }
                a.px(u,45,ink);
            }
            if(!j)continue;
            a.r(x,36,34,6,ink).r(x+1,37,32,3,iron).hl(x+1,37,31,steel)
             .poly([[x,21],[x+32,21],[x+27,36],[x+6,36]],ink)
             .poly([[x+1,22],[x+31,22],[x+26,35],[x+7,35]],red)
             .hl(x+2,23,28,scarlet).hl(x+7,33,20,wood);
            for(let k=1;k<=3;k++)a.vl(x+8*k,23,12,ink).vl(x+8*k+1,23,10,steel);
            a.r(x-1,12,35,11,ink).r(x,13,33,8,steel).r(x+2,14,29,5,deep).hl(x,12,32,frost);
            if(j!==3){
                for(let i=0;i<22;i++){
                    const u=x+5+i*9%24, v=17-(i*17%7)-floor(sin(i*2)*1.5);
                    a.ell(u,v,3,2,wood).ell(u,v-1,3,2,i%3?tan:sand).px(u-1,v-2,linen);
                }
                a.hl(x+1,20,31,iron);
            }
            number(a,j,x+11,25,linen);
            a.r(x-3,39,3,4,dark).px(x-2,40,gold);
        }
        a.r(2,17,45,24,ink).r(3,18,41,21,'#b4612a').r(4,19,27,15,'#e99a39')
         .r(29,7,17,29,ink).r(30,9,15,26,gold).r(27,6,21,3,iron).hl(28,6,19,frost);
        windowpane(a,31,11,13,14);
        a.r(35,27,6,2,wood).r(35,30,9,3,iron)
         .r(8,9,5,8,ink).r(7,7,7,3,iron).hl(8,7,5,steel)
         .hl(4,17,24,linen).r(5,21,18,10,ink).r(1,23,4,6,gold).vl(1,23,4,white);
        for(let i=6;i<23;i+=3)a.vl(i,22,8,steel);
        a.r(1,36,46,4,red).hl(1,35,46,deep).hl(1,36,44,scarlet);
        for(let j=0;j<8;j++)a.line(3+j*5,36,6+j*5,39,cream);
        if(f>0)for(let j=0;j<3;j++)a.ell(10+floor((j+f)%3),5-2*j,1+j,1,'#42304b40');
    }
    function powerUnit(a,f){
        const on=f<4,dy=on?f%2:0;
        a.ell(29,40,26,3,'#5f383f44').r(5,33,50,7,ink).hl(6,34,47,steel)
         .r(8,39,8,3,iron).r(43,39,7,3,iron).hl(9,39,5,silver)
         .ell(50,33,8,6,deep).ell(50,33,5,4,iron).ell(50,33,3,2,ink);
        a.r(7,12+dy,44,22,wood).r(8,11+dy,41,19,'#c47e32').r(9,10+dy,38,16,gold)
         .hl(8,10+dy,38,linen).r(12,15+dy,16,14,ink).r(13,16+dy,14,12,iron);
        for(let i=0;i<4;i++)a.hl(13,16+dy+3*i,14,steel).hl(13,17+dy+3*i,14,deep);
        a.r(31,14+dy,15,15,deep).r(32,15+dy,13,13,iron).r(33,16+dy,8,5,ink)
         .r(34,17+dy,6,3,cream).line(36,19+dy,36+dy,17+dy,red)
         .r(42,17+dy,2,3,on?mintGreen:red).r(34,23+dy,3,3,red).hl(34,23+dy,3,scarlet)
         .r(39,23+dy,5,3,ink).hl(39,23+dy,5,steel)
         .r(44,2+dy,4,10,ink).vl(45,2+dy,8,silver).r(42,2+dy,7,3,iron).hl(42,1+dy,6,steel);
        for(const x of [5,27,49])a.r(x,8,4,29,ink).vl(x+1,9,26,steel).px(x+2,30,frost);
        a.r(5,7,48,3,ink).hl(6,7,45,steel).hl(7,7,21,silver)
         .hl(7,34,43,iron).r(12,7,14,6,linen).hl(13,8,10,wood).hl(13,10,7,rust)
         .line(38,25,44,34,dark).line(44,34,57,39,dark).line(42,31,52,32,red).line(52,32,55,36,red);
    }
    const mintGreen='#78ffd7';
    function drum(a,x,y,water,n,ajar){
        const lo=water?'#224664':'#832e32',mid=water?'#267190':red,hi=water?'#459ea4':scarlet;
        a.ell(x,y,10,3,ink).r(x-10,y-22,21,23,ink)
         .ell(x,y-1,9,3,lo).r(x-9,y-21,19,21,lo).r(x-8,y-21,13,21,mid)
         .r(x-7,y-21,4,21,hi).vl(x-5,y-19,16,silver);
        for(const v of [-16,-6,0])a.hl(x-9,y+v,19,ink).hl(x-9,y+v-1,17,iron).hl(x-7,y+v-1,8,silver);
        a.ell(x,y-22,10,4,ink).ell(x,y-22,9,3,hi).ell(x,y-22,8,2,ajar?deep:mid);
        if(ajar)a.ell(x+2,y-25,10,3,wood).ell(x+1,y-26,10,3,scarlet).hl(x-5,y-27,11,linen);
        a.ell(x-3,y-23,2,1,iron).hl(x-4,y-24,3,silver);
        if(water){
            a.poly([[x,y-15],[x-3,y-10],[x,y-8],[x+3,y-10]],ivory).px(x,y-10,aqua);
        }else number(a,n,x-3,y-13,cream);
    }
    function barrels(a,f,water){
        a.ell(32,36,31,6,'#61324250').r(3,31,59,7,wood).hl(3,31,58,tan)
         .r(6,36,8,4,ink).r(43,36,8,4,ink);
        for(let j=0;j<3;j++)drum(a,12+j*20,29+(j===0?5:0),water,j+16,!water&&j===1);
        if(!water){
            a.r(34,26,18,14,ink).r(35,27,16,12,'#796c48').r(36,29,13,9,'#a69156')
             .r(37,24,9,5,ink).r(39,25,5,3,wood).r(47,24,4,3,red)
             .line(37,30,47,37,wood).line(47,30,37,37,wood).hl(36,29,11,sand);
        }else{
            a.r(47,28,6,4,iron).r(48,28,5,2,silver).r(51,28,3,6,iron).vl(51,29,4,frost)
             .hl(47,26,7,red).hl(47,25,6,orange)
             .ell(54,42,8,2,glass).ell(54,41,7,1,aqua);
            if(f<5)a.vl(52,34+floor(f*f*.31),2,'#dbffff').px(53,35+floor(f*f*.31),blue);
            if(f===5)a.hl(49,41,8,ivory);
        }
    }
    function radio(a,f,guard){
        const shell=guard?blue:red,trim=guard?aqua:orange;
        a.r(6,30,23,12,ink).r(7,31,21,10,wood).r(8,32,19,7,tan)
         .line(8,39,26,32,wood).hl(6,31,22,sand).vl(9,32,8,wood).vl(25,32,8,wood)
         .r(8,18,21,14,ink).r(9,19,19,11,shell).hl(9,19,18,trim);
        a.r(11,21,8,8,deep).r(20,21,7,4,ink).hl(21,22,5,f?gold:tan).px(22+f,23,linen)
         .r(21,26,2,2,silver).r(25,26,2,2,cream)
         .r(13,15,12,2,iron).vl(13,16,3,ink).vl(24,16,3,ink)
         .line(27,18,34,3,ink).line(28,17,34,4,steel).r(33,2,3,2,ink);
        for(let i=0;i<3;i++)a.hl(12,22+i*2,6,steel);
        if(guard)a.r(29,26,6,14,ink).r(30,27,4,12,steel).vl(31,28,9,frost)
            .r(29,25,6,4,red).hl(30,25,4,cream).hl(29,35,6,blue);
    }
    function aerial(a,f){
        a.ell(17,65,12,2,'#5c383c80').r(10,60,15,6,ink).r(12,60,11,3,steel)
         .line(16,22,3,64,iron).line(18,22,31,64,iron)
         .line(16,26,13,60,ink).line(18,26,21,60,ink)
         .r(16,6,3,54,iron).vl(16,6,54,silver);
        for(let i=0;i<4;i++){
            const y=12+6*i,d=4+2*i;
            a.hl(17-d,y,2*d+1,ink).hl(17-d,y-1,2*d+1,silver)
             .vl(17-d,y-2,4,iron).vl(17+d,y-2,4,iron);
        }
        for(let y=32;y<58;y+=6)a.line(15,y,20,y+5,steel).line(19,y,14,y+5,steel);
        a.vl(17,3,5,iron).r(15,3,5,4,ink).r(16,3,3,3,f?red:scarlet).px(17,3,f?red:white);
    }
    function dish(a,f){
        a.ell(23,47,19,3,'#53344845')
         .r(13,41,22,6,ink).r(14,41,20,4,iron).hl(14,41,19,silver)
         .line(22,23,16,42,ink).line(23,24,30,42,ink).r(20,24,5,20,ink).r(21,26,3,17,steel)
         .ell(21,21,7,7,iron).r(11,18,12,7,steel);
        // Concave ceramic dish. Offset rings track the tilted reflector.
        for(let j=0;j<17;j++){
            const x=6+j*2,y=10+floor(j*.76);
            const h=round(10*sin(PI*j/16));
            a.r(x,y-h-3,2,h*2+7,ink).r(x,y-h-1,2,h*2+4,iron)
             .r(x,y-h-2,2,h*2,frost).r(x,y-h,2,h,white).r(x,y+1,2,h,silver);
        }
        a.line(9,10,34,7,iron).line(34,7,36,19,iron)
         .line(22,17,33,5,deep).line(21,17,32,5,silver)
         .r(31,3,6,5,ink).r(32,4,4,3,steel).hl(33,4,3,white)
         .r(29,34,13,12,ink).r(30,35,11,9,blue).r(31,36,9,4,deep)
         .hl(32,37,7,f?aqua:mintGreen).hl(32,41,4,silver).px(38,41,red)
         .line(29,41,20,45,ink);
    }
    function timber(a,x,y,h){
        a.r(x-2,y,5,h,ink).r(x-1,y+1,3,h-2,wood).vl(x-1,y+1,h-2,tan);
        for(let i=6;i<h-3;i+=14)a.hl(x-2,y+i,5,dark).hl(x-2,y+i+1,5,sandstone);
    }
    function well(a,f,oasis){
        a.ell(35,61,29,5,'#6d3a4055');
        for(const u of [13,52])timber(a,u,9,48);
        a.line(14,23,22,14,wood).line(51,22,44,14,wood);
        // Rough limestone barrel with individually mortared courses.
        a.ell(33,56,23,8,wood).r(10,44,47,11,wood);
        for(let j=0;j<3;j++){
            const y=44+j*5;
            a.ell(33,y+2,23,7,wood).ell(33,y+1,22,7, j===0?sand:tan);
            for(let i=-2;i<=2;i++){
                const x=34+8*i+(j%2?2:-2),d=round(8*cos((x-33)*.061));
                a.vl(x,y+d-3,5,wood).hl(x-5,y+d-1,4,sand).px(x-3,y+d,linen);
            }
        }
        a.ell(33,43,23,9,wood).ell(33,42,22,8,linen).ell(33,42,18,6,wood)
         .ell(33,42,17,5,deep).ell(33,44,15,3,blue).ell(33,44,11,2,jade);
        for(const [x,y] of [[18,39],[24,35],[40,35],[46,39],[46,45],[34,47],[21,44]])
            a.line(x,y,x+(x-33)*.22,y+(y-42)*.38,tan);
        a.hl(21+f*2,44,5,aqua).hl(36-f,45,6,'#8aebdc').px(40+f,43,frost);
        a.r(7,10,52,6,ink).r(8,11,50,3,wood).hl(8,11,50,tan)
         .ell(33,14,6,6,ink).ell(33,14,5,5,rust).ell(33,14,3,3,wood).r(31,13,4,3,gold)
         .vl(28,13,19,wood).vl(29,16,15,sand).vl(38,12,31,tan)
         .line(28,29,21,35,iron).line(28,29,35,35,iron)
         .poly([[20,34],[36,34],[33,43],[23,43]],ink)
         .r(23,35,10,7,steel).r(24,35,3,7,silver).hl(21,34,14,iron).hl(22,34,9,frost);
        if(oasis){
            a.poly([[3,9],[15,2],[50,2],[63,9]],ink)
             .poly([[5,9],[15,3],[50,3],[61,9]],jade).hl(14,3,37,aqua).hl(6,8,55,blue);
            for(let x=7;x<=59;x+=5)a.line(x,9,33+floor((x-33)*.69),4,x%2?blue:aqua);
            a.r(4,9,58,3,wood).hl(5,9,56,gold);
        }else{
            for(let j=0;j<3;j++)a.vl(17+2*j,9,9,tan);
            a.r(42,10,9,14,red).hl(42,12,9,orange).hl(42,20,9,sand);
            for(let x=42;x<51;x+=3)a.vl(x,23,3,tan);
        }
        a.ell(54,57,8,3,wood).ell(54,56,7,2,tan).ell(54,56,4,1,ink);
        for(let j=0;j<4;j++)a.line(12+j,52+j,5+j,47+j,j%2?jade:blue);
    }
    function jar(a,x,y,small=false){
        const w=small?6:7;
        a.ell(x,y-9,w,10,wood).ell(x,y-9,w-1,9,rust)
         .ell(x-1,y-10,w-2,8,tan).ell(x-3,y-12,2,5,sand)
         .r(x-3,y-21,7,5,rust).ell(x,y-21,5,2,wood).ell(x,y-22,4,1,linen)
         .hl(x-w,y-12,2*w,wood).hl(x-w+1,y-11,2*w-2,gold).hl(x-w+1,y-10,2*w-2,jade)
         .hl(x-w+2,y-6,2*w-4,rust);
        for(let i=-3;i<=3;i+=3)a.px(x+i,y-10,ivory);
    }
    function jars(a,k){
        const cool=k==='post'?'#32788c':k==='dig'?'#aa4542':jade;
        a.ell(19,45,18,4,'#5932304a');
        for(const x of [4,33])timber(a,x,12,34);
        a.r(3,12,31,7,wood).r(1,35,36,6,dark).r(1,35,36,4,tan).hl(2,35,34,linen)
         .hl(2,38,34,wood).r(4,41,30,3,wood);
        jar(a,11,35,true);jar(a,26,35,true);
        a.poly([[0,9],[6,2],[31,2],[37,9]],ink)
         .poly([[2,9],[7,3],[30,3],[35,9]],cool)
         .r(1,9,36,3,cool).hl(2,9,34,gold).hl(6,3,24,linen);
        for(let j=0;j<6;j++){
            const x=1+j*6;
            a.poly([[x,11],[x+5,11],[x+2,14]],cool).px(x+2,14,sand);
        }
        a.r(31,21,6,7,ink).r(32,22,4,5,steel).vl(33,22,4,frost);
        if(k==='trench')a.r(9,36,16,6,linen).hl(11,38,12,wood).hl(13,40,8,tan);
    }
    function sabil(a){
        a.ell(20,47,19,3,'#42203b55').ell(20,16,16,14,wood).r(4,16,33,30,wood)
         .ell(20,16,15,13,tan).r(5,17,31,27,tan)
         .ell(20,18,13,12,linen).r(7,18,27,23,linen)
         .ell(20,20,10,11,jade).r(10,20,21,21,jade)
         .ell(20,21,8,10,ink).r(12,21,17,20,ink);
        for(const x of [7,31]){
            a.r(x,18,3,22,sand).vl(x,18,21,ivory);
            for(let j=21;j<40;j+=5)a.r(x,j,3,3,blue).px(x+1,j+1,aqua);
        }
        jar(a,20,40);
        a.ell(20,7,4,3,blue).px(20,6,cream).hl(19,7,3,linen)
         .r(2,40,37,8,wood).r(3,40,35,5,tan).hl(3,40,34,ivory).hl(5,44,30,sand);
    }
    function flood(a,f){
        const off=f===1;
        a.ell(16,40,14,2,'#51374655');
        for(const k of [-1,0,1]){
            const x=16+k*11;
            a.line(16,21,x,39,ink).line(17,22,x+1,38,steel).hl(x-1,39,5,dark);
        }
        a.r(14,15,5,18,iron).vl(15,15,17,silver).r(12,21,9,4,ink).hl(13,21,7,gold)
         .r(5,8,23,11,ink).r(6,9,21,8,steel).r(8,9,17,8,glass)
         .r(4,6,25,10,ink).r(5,5,23,10,iron).r(6,6,21,8,off?steel:gold)
         .r(7,7,19,6,off?iron:ivory).hl(7,7,19,off?blue:white).vl(16,7,6,off?deep:sand)
         .hl(4,4,24,silver).hl(6,3,20,ink).r(19,29,8,6,ink).r(20,30,6,4,rust)
         .line(25,34,29,38,ink).line(29,38,22,41,ink);
    }
    function hurricane(a,f){
        timber(a,10,2,39);
        a.hl(7,4,22,wood).hl(8,3,20,tan).line(11,12,18,5,wood).vl(23,4,6,ink)
         .r(6,37,10,5,dark).hl(6,37,10,steel)
         .r(17,10,13,16,ink).r(18,11,11,13,rust).r(19,12,9,11,gold)
         .ell(23,17,3,5,linen).ell(23,19,2,3,white)
         .r(19,8,9,3,wood).hl(20,8,7,gold).r(18,23,11,3,dark).hl(19,23,8,tan)
         .vl(19,13,10,rust).vl(27,13,10,rust).vl(23+(f===1?1:0),14+f,6,white)
         .r(9,24,4,7,red).hl(9,26,4,linen);
    }
    function lamp(a,f){
        const col=f?iron:gold,core=f?steel:ivory;
        a.r(6,40,12,5,ink).r(7,40,10,3,iron).hl(7,40,9,brass)
         .r(10,16,5,25,ink).vl(11,16,24,tan).vl(12,16,24,wood);
        for(const y of [22,35,38])a.r(9,y,7,3,dark).hl(9,y,7,brass).px(10,y,linen);
        a.r(5,9,15,13,ink).r(6,10,13,10,col).r(8,11,9,9,core)
         .r(4,8,17,3,ink).r(6,6,13,3,jade).r(8,4,9,3,glass).r(10,3,5,3,iron)
         .vl(12,1,3,wood).hl(7,6,7,aqua).hl(4,8,16,brass).hl(6,19,13,brass)
         .vl(7,10,9,wood).vl(17,10,9,wood).hl(10,21,5,silver)
         .px(12,1,linen).hl(10,4,3,aqua);
    }
    const brass='#da9550';
    function gate(a){
        timber(a,11,5,45);
        a.r(6,37,11,14,ink).r(7,37,9,12,steel).hl(8,37,8,silver)
         .r(8,19,7,16,red).r(8,25,7,4,ivory).r(8,12,7,5,cream)
         .r(5,4,13,8,ink).r(6,4,11,6,red).hl(7,4,9,scarlet).hl(7,7,9,white)
         .r(14,22,11,9,wood).r(15,23,9,7,gold);
        for(let i=0;i<5;i++)a.ell(24+i*3,28+round(3*sin(i*.5)),2,2,ink)
            .ell(24+i*3,28+round(3*sin(i*.5)),1,1,steel);
    }
    function barrier(a){
        for(const u of [9,31])a.r(u-2,11,5,15,wood).r(u-4,24,9,3,ink).vl(u-1,12,12,tan);
        for(const v of [6,16]){
            a.r(1,v,39,8,ink).r(2,v+1,37,6,cream);
            for(let i=0;i<4;i++)a.poly([[2+i*9,v+6],[6+i*9,v+1],[10+i*9,v+1],[6+i*9,v+6]],red);
            a.hl(2,v,37,tan).px(9,v+3,ink).px(31,v+3,ink);
        }
        a.r(16,1,8,5,ink).r(17,2,6,3,gold).hl(18,2,4,ivory);
    }
    // Only Giza's own outdoor entities reach this pass. Reuse small animation
    // cells across all like fixtures and keep the engine's existing bboxes.
    function dress(m){
        const cache=new Map();
        for(const e of m.ents){
            if(!e.spr||!e.id)continue;
            const apply=(W,H,fn,n=1,choose=null,key=e.id)=>{
                let s=cache.get(key);
                if(!s){s=artwork(e.spr,e.w,e.d,W,H,fn,n,choose);cache.set(key,s);}
                e.spr=s;
            };
            const ticks=(n,hz)=>floor(clock()*hz)%n;
            switch(e.id){
                case 'd_min1':apply(124,61,a=>van(a,true));break;
                case 'd_min2':apply(98,61,a=>van(a,false));break;
                case 'inspector':apply(108,57,a=>jeep(a,false));e.spr.oy-=6;break;
                case 'd_truck1':apply(160,79,(a,f)=>truck(a,f,true),6,()=>ticks(6,6));break;
                case 'd_truck2':apply(160,79,(a,f)=>truck(a,f,false));break;
                case 'ow_wreck':apply(100,59,wreck);break;
                case 'carts':apply(160,53,railway,8,()=>e.running&&!Game.set.motion?floor(e.x/3)%8:0);e.spr.oy+=7;break;
                case 'camp_radio':case 'c1m_farouk_radio':
                    apply(38,44,(a,f)=>radio(a,f,e.id!=='camp_radio'),3,()=>ticks(3,1));break;
                case 'd_antenna':apply(36,69,aerial,2,()=>ticks(2,1));break;
                case 'satphone':apply(46,52,dish,2,()=>ticks(2,2));break;
                case 'generator':apply(60,44,powerUnit,5,()=>power()?ticks(4,7):4);break;
                case 'water_barrels':apply(66,46,(a,f)=>barrels(a,f,true),8,()=>ticks(8,6));break;
                case 'fl_fuel_drums':apply(66,46,(a,f)=>barrels(a,f,false));break;
                case 'ow_well':case 'c1w_well2':apply(68,68,(a,f)=>well(a,f,e.id==='ow_well'),5,()=>ticks(5,3));break;
                case 'c1w_sabil':apply(41,51,sabil);break;
                case 'c1w_zeer_post':case 'c1w_zeer_dig':case 'c1w_zeer_trench':
                    apply(38,49,a=>jars(a,e.id.slice(9)));break;
                case 'fl_gate_post':apply(38,53,gate);break;
                case 'ow_roadblock0':case 'ow_roadblock1':apply(41,29,barrier);break;
                default:
                    if(e.id.startsWith('d_worklamp'))apply(32,44,flood,2,()=>lamps()?0:1,'flood');
                    if(e.id.startsWith('d_lantern'))apply(32,44,hurricane,3,()=>ticks(3,5),'hurricane');
                    if(e.id.startsWith('ow_pathlamp'))apply(24,47,lamp,2,()=>lamps()?0:1,'lamp');
            }
        }
    }
    return {dress,cruiser};
})();
