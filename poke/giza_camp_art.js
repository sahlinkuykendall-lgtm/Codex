// Small outdoor still lifes for Giza. Keep the original entity, including
// its sort line, collision, dialogue and light. The two labelled work areas
// above the cooking table and supply crates have no separate sprite.
const GizaCampArt=(()=>{
    const ink='#271d36',shadeWood='#5b3037',cedar='#9d5236',tan='#d18845',sand='#edb66a',gold='#ffcf70',
        cream='#fff1c2',red='#b32e39',rose='#ef5a3c',teal='#246276',jade='#34968b',lagoon='#7edac3',
        navy='#35435c',steel='#5a7083',silver='#9caeb6',ice='#deeee3',leaf='#496a39',lime='#9ec35b';
    const complete=new WeakSet();
    function edge(A,x,y,w,h,c,high,low=ink) {
        A.r(x,y,w,h,ink).r(x+1,y+1,w-2,h-2,c)
            .hl(x+1,y+1,w-2,high).vl(x+1,y+2,h-4,high)
            .hl(x+2,y+h-2,w-3,low).vl(x+w-2,y+2,h-4,low);
    }
    function diamond(A,x,y,r,c) {
        for(let j=-r;j<=r;j++)A.hl(x+Math.abs(j)-r,y+j,1+(r-Math.abs(j))*2,c);
    }
    function plank(A,x,y,w,h){
        edge(A,x,y,w,h,cedar,tan,shadeWood);
        A.hl(x+1,y+1,w-2,sand).hl(x+3,y+3,w/3,tan).hl(x+w/2,y+h-3,w/3,shadeWood);
        for(const v of [x+2,x+w-3])A.px(v,y+2,ink).px(v,y+3,gold);
    }
    function trestle(A,x,y,w){
        for(const u of [x+5,x+(w>>1)-2,x+w-9]){
            edge(A,u,y+16,5,12,cedar,tan,shadeWood);
            A.line(u+4,y+22,u+9,y+17,shadeWood).line(u+3,y+22,u+8,y+17,cedar);
        }
        edge(A,x,y,w,18,tan,sand,cedar);
        for(let j=9;j<w;j+=13){
            A.vl(x+j,y+2,14,cedar).vl(x+j+1,y+2,14,sand);
            A.hl(x+j-7,y+4+hash2(j,1)*7,5,j%2?sand:cedar);
        }
        plank(A,x,y+16,w,5);
    }
    function bottle(A,x,y,c){
        edge(A,x,y+2,7,9,c,lagoon,navy);
        A.r(x+1,y,5,3,ink).hl(x+2,y,3,cream).r(x+2,y+5,3,3,cream).px(x+3,y+6,red);
    }
    function equipment(A){
        trestle(A,1,16,128);
        // Spring press with knurled handles and a silver key taped to its lid.
        edge(A,6,13,28,15,navy,silver,ink);
        edge(A,9,13,22,11,teal,lagoon,navy);
        A.line(13,22,20,15,steel).line(17,22,24,15,steel).ell(17,18,2,2,gold)
            .px(17,18,teal).hl(19,18,6,gold).vl(24,19,2,gold).vl(21,16,5,'#e5d892cc');
        for(const x of [6,29]){
            edge(A,x,8,5,18,steel,silver);
            A.r(x-1,7,7,4,ink).r(x,8,5,2,rose).hl(x,8,3,gold).hl(x+1,18,3,cream);
        }
        for(let u=36;u<=91;u+=4)A.r(u,29,4,2,u%8?ink:cream);
        // The independent finds sprite covers the middle of this table.
        edge(A,94,19,15,11,sand,cream,shadeWood);
        A.hl(96,22,10,steel).hl(96,24,7,steel).hl(96,26,9,red).vl(107,19,8,ink);
        bottle(A,110,13,red);bottle(A,118,15,teal);
    }
    function finds(A){
        edge(A,4,17,50,15,shadeWood,sand,cedar);
        for(let u=6;u<52;u+=12)A.r(u,19,10,10,cream).hl(u,28,10,sand);
        // Black wig on a seated figure, sole of a sandal, curled papyrus, pierced bowl.
        A.r(8,20,7,7,shadeWood).r(9,19,4,6,tan).r(10,24,5,2,sand)
            .ell(11,17,4,4,ink).r(10,16,4,4,sand).px(13,17,ink).hl(9,26,6,tan)
            .ell(23,23,3,4,cedar).line(20,21,24,23,sand).line(24,23,25,20,sand)
            .r(31,21,8,6,tan).hl(31,21,8,sand).hl(31,26,8,cedar).hl(32,23,5,ink)
            .ell(47,24,4,3,shadeWood).ell(47,23,4,2,rose).ell(47,23,3,1,cedar)
            .px(46,24,ink).px(48,24,ink).px(47,22,ink);
        // Bent arm task lamp.
        A.r(1,16,5,4,ink).vl(2,3,16,ink).vl(3,3,14,silver).line(3,4,14,2,ink)
            .line(3,5,14,3,silver).poly([[11,1],[17,1],[21,8],[8,8]],ink)
            .poly([[12,2],[16,2],[19,7],[10,7]],jade).hl(10,7,9,gold).hl(12,8,5,cream);
    }
    function crate(A,x,y,w,h,c=cedar){
        edge(A,x,y,w,h,c,tan,shadeWood);
        for(let j=x+4;j<x+w-1;j+=4)A.vl(j,y+1,h-3,shadeWood);
        A.line(x+2,y+h-4,x+w-4,y+4,ink).line(x+1,y+h-4,x+w-4,y+3,sand)
            .line(x+2,y+h-4,x+w-3,y+3,tan);
        plank(A,x,y,w,5);plank(A,x,y+h-5,w,5);
    }
    function detector(A){
        // The handle leans against a small packing crate, with one loose
        // length of wire running out to the open coil.
        crate(A,15,15,18,17);
        A.line(9,32,24,2,ink).line(11,32,26,2,ink).line(10,32,25,2,silver)
            .line(10,30,13,17,ink).line(13,17,23,8,ink)
            .line(19,9,15,5,ink).line(20,9,16,5,navy).hl(13,4,7,ink)
            .r(23,1,6,5,ink).hl(24,3,4,silver);
        for(let i=0;i<4;i++)A.hl(13+i*2,23-i*4,4,steel);
        edge(A,18,5,11,9,tan,gold,cedar);
        A.r(20,7,6,3,navy).px(21,8,'#7fff76').hl(23,8,2,ice)
            .ell(10,33,9,4,ink).ell(10,32,8,3,steel).ell(10,32,7,2,ink);
        A.g.clearRect(6,31,8,3);A.vl(10,30,5,ink).hl(3,32,14,ink).px(10,32,silver);
    }
    function tarp(A){
        crate(A,1,13,22,22);crate(A,23,11,24,24);crate(A,46,15,19,20);
        A.poly([[1,27],[3,8],[12,3],[31,3],[37,1],[55,4],[64,11],[66,27],[53,31],[36,25],[22,30],[9,25]],ink)
            .poly([[2,24],[4,9],[12,4],[33,4],[38,2],[55,5],[63,12],[65,26],[53,29],[36,23],[23,28],[9,23]],'#557054')
            .poly([[4,9],[12,4],[33,4],[38,2],[54,5],[61,11],[40,10],[17,13]],'#a2a05a')
            .line(5,9,14,5,'#e6c976').hl(14,5,14,'#e6c976')
            .poly([[49,10],[61,11],[63,25],[53,28],[47,23]],'#2768a1')
            .line(50,11,60,12,'#6bc9da').line(61,13,54,25,'#285082');
        for(const u of [9,24,43]){
            A.line(u,10,u-5,24,'#394d45').line(u+1,10,u+4,25,'#91a45c')
                .line(u+4,4,u,10,shadeWood).line(u+5,4,u+1,10,gold)
                .r(u,10,3,22,shadeWood).vl(u+1,10,22,sand);
            edge(A,u-1,18,5,7,tan,cream,ink);
            A.hl(u-2,16,7,cream);
        }
        A.r(29,14,9,6,'#969152').hl(29,14,9,'#bec173').vl(29,14,5,'#b4b66c').hl(31,20,7,'#344a42');
        for(let x=31;x<38;x+=3)A.px(x,15,'#4c5d40').px(x,19,'#4c5d40');
    }

    function cylinder(A,x,y){
        A.ell(x,y+16,6,3,ink).r(x-6,y+5,13,11,ink).ell(x,y+6,6,4,ink)
            .ell(x,y+15,5,3,'#264775').r(x-5,y+6,11,9,'#336fab')
            .ell(x,y+6,5,3,'#659ad6').vl(x-3,y+5,10,'#97cfda')
            .r(x-2,y+1,5,4,ink).hl(x-3,y,7,ink).hl(x-2,y+1,5,silver)
            .hl(x-5,y+10,11,navy).hl(x-5,y+11,11,'#86c9dc').px(x+2,y+5,ice);
    }
    function picnic(A){
        A.r(2,19,64,25,ink).r(3,20,62,23,'#86343e');
        for(const y of [21,41]){
            A.hl(3,y,61,gold).hl(4,y+1,59,shadeWood);
            for(let u=6;u<61;u+=6)A.hl(u,y-1,3,cream);
        }
        for(let y=20;y<43;y+=3)for(const u of [1,65])A.hl(u-1,y,4,sand);
        for(let x=12;x<60;x+=13){diamond(A,x,31,6,gold);diamond(A,x,31,5,teal);diamond(A,x,31,3,jade);diamond(A,x,31,1,cream);}
        // Enamel stove and its two raised burner rings.
        for(const u of [8,27])edge(A,u,16,4,16,steel,silver);
        edge(A,6,2,26,13,leaf,'#97b779',teal);
        A.r(8,5,22,6,'#334f43').hl(10,6,11,'#59734b');
        edge(A,5,12,28,13,'#5d8c62','#a4cb76',teal);
        for(const u of [12,25])A.ell(u,16,5,3,ink).ell(u,16,3,2,silver).ell(u,16,2,1,ink)
            .r(u-2,21,5,2,ink).px(u,21,cream);
        for(const s of [-1,1])A.line(50+s*10,33,50-s*10,20,ink).line(51+s*10,33,51-s*10,20,silver);
        plank(A,38,17,26,6);
        for(const u of [46,55])A.r(u-3,11,7,8,ink).r(u-2,12,5,6,ice)
            .hl(u-2,17,5,teal).r(u+3,13,2,4,steel).hl(u-2,12,5,cream);
        cylinder(A,34,17);
        edge(A,43,25,20,13,red,rose,shadeWood);
        A.r(43,25,20,4,ink).r(44,25,18,3,ice).hl(45,25,16,cream).r(51,28,4,4,navy).hl(52,29,2,ice);
    }
    function darts(A){
        for(const u of [13,19]) edge(A,u,17,5,31,cedar,tan,shadeWood);
        for(let u=1;u<34;u+=7)edge(A,u,4,8,26,cedar,tan,shadeWood);
        A.ell(18,15,14,14,ink).ell(18,15,13,13,silver).ell(18,15,12,12,ink);
        for(let y=-11;y<=11;y++)for(let x=-11;x<=11;x++){
            const r=Math.hypot(x,y);
            if(r>11)continue;
            const a=Math.floor(Math.atan2(y,x)*10/Math.PI+.5)&1;
            const ring=r>9||Math.abs(r-6)<.8;
            A.px(18+x,15+y,ring?a?jade:red:a?cream:ink);
        }
        A.ell(18,15,2,2,ink).ell(18,15,1,1,red).px(18,15,gold);
        A.line(20,12,28,7,steel).r(27,5,4,4,rose).hl(27,5,4,gold);
        plank(A,1,31,34,11);A.r(2,33,32,7,'#394b4a');miniText(A,'RAIS',4,34,cream);miniText(A,'132',22,34,gold);
    }
    function produce(A,x,y,kind){
        const [base,mid,lit]={
            tomato:[red,rose,'#ffbc6c'],orange:[cedar,'#ef8b28',gold],onion:['#925549','#d69b65',cream],
            aubergine:['#402548','#714072','#bd73a4'],cucumber:['#264e3e',leaf,lime]
        }[kind];
        const long=kind==='cucumber',tall=kind==='aubergine';
        A.ell(x,y,long?4:3,tall?4:2,ink).ell(x,y,long?3:2,tall?3:2,base)
            .ell(x-1,y-1,long?2:1,tall?2:1,mid).px(x-1,y-1,lit)
            .hl(x-1,y-(tall?3:2),3,kind==='onion'?sand:leaf).px(x,y-(tall?4:3),lime);
    }
    function produceBox(A,x,y,kind){
        edge(A,x,y,22,16,shadeWood,tan,cedar);
        for(let j=0;j<2;j++)for(let i=0;i<3;i++)produce(A,x+4+6*i+j*2,y+1-i%2+4*j,kind);
        plank(A,x,y+6,22,6);plank(A,x,y+11,22,5);
        A.hl(x+8,y+9,6,ink).hl(x+8,y+10,6,tan);
        for(const u of [x+2,x+17])A.r(u,y+6,3,10,tan).vl(u,y+6,9,sand).px(u+1,y+8,ink).px(u+1,y+13,ink);
    }
    function grocer(A,f,id){
        const two=id==='c1c_veg2';
        produceBox(A,13,6,two?'aubergine':'cucumber');
        produceBox(A,1,17,two?'cucumber':'tomato');produceBox(A,23,18,two?'orange':'onion');
        // A flour sack with a blue identification stripe.
        A.ell(49,25,8,10,ink).ell(49,25,7,9,tan).ell(47,23,5,7,sand)
            .r(44,12,10,5,ink).r(45,12,8,5,sand).hl(44,16,11,shadeWood)
            .hl(45,17,9,gold).r(48,19,3,13,teal).vl(48,19,8,jade);
        for(let y=21;y<32;y+=3)A.hl(45,y,6,'#80513b66');
        produce(A,40,35,two?'orange':'onion');
    }
    function tray(A,x,y){
        A.ell(x,y+2,10,5,ink).ell(x,y+1,10,4,cedar).ell(x,y,10,4,gold).ell(x,y,8,3,tan);
        for(const [u,v] of [[-4,-2],[2,-2],[-1,1],[5,1]]){
            A.r(x+u-2,y+v-5,5,6,shadeWood).r(x+u-1,y+v-4,3,4,red)
                .hl(x+u-2,y+v-5,5,cream).vl(x+u-1,y+v-4,3,ice).hl(x+u,y+v-3,2,rose);
        }
    }
    function kettle(A,x,y){
        A.ell(x,y-7,6,6,ink).ell(x,y-7,4,4,steel)
            .poly([[x+5,y],[x+7,y-1],[x+12,y-8],[x+8,y-8],[x+6,y-5],[x+4,y-5]],ink)
            .line(x+6,y-3,x+10,y-7,silver).ell(x,y,8,6,ink).ell(x,y-1,7,5,navy)
            .ell(x-3,y-2,3,3,steel).hl(x-4,y-3,3,silver).hl(x-4,y+3,8,steel)
            .ell(x,y-6,5,2,ink).hl(x-4,y-7,9,silver).r(x-1,y-10,3,3,ink).px(x-1,y-9,gold);
    }
    function kettleStand(A){
        A.ell(18,22,16,4,'#51354577');
        kettle(A,20,14);tray(A,11,21);
        for(const [x,y] of [[26,23],[29,21],[31,24],[26,20]]){
            A.ell(x,y,2,2,leaf).hl(x-1,y-1,3,lime).line(x,y,23,24,leaf);
        }
    }
    function cooking(A,f){
        // Rough reed roof with a woven red edge and strings of peppers.
        for(const u of [6,153]){
            edge(A,u,3,6,63,cedar,tan,shadeWood);
            for(let y=11;y<65;y+=20)A.r(u-1,y,8,3,shadeWood).hl(u-1,y,8,sand);
        }
        A.r(12,14,141,24,'#35172829');
        for(let j=0;j<3;j++){
            const u=11+47*j;
            A.line(u,10,u+24,20,ink).line(u+24,20,u+47,10,ink);
            for(let k=-1;k<=1;k++){
                const x=u+24+k*9,y=19-Math.abs(k)*4;
                A.r(x-1,y,3,4,leaf).r(x-2,y+3,4,6,ink).r(x-2,y+3,3,5,k===0?red:rose)
                    .vl(x-2,y+3,3,gold).px(x-3,y+8,red);
            }
        }
        edge(A,1,1,162,13,tan,gold,shadeWood);
        for(let x=3;x<161;x+=3){
            A.vl(x,2,8,x%2?cedar:shadeWood).vl(x+1,2,7,sand).vl(x,13,2+x%4,tan);
        }
        A.r(2,8,160,5,red).hl(2,8,160,cream).hl(2,12,160,gold);
        for(let u=7;u<160;u+=8)diamond(A,u,10,1,cream);
        trestle(A,5,40,154);
        edge(A,12,42,21,8,navy,silver);A.hl(16,46,13,'#50cfdc');
        // A big aluminium stockpot, with a little steam in each source frame.
        A.r(11,33,23,4,ink).r(13,29,19,14,ink).ell(22,42,9,3,ink)
            .ell(22,41,8,3,steel).r(14,30,17,11,silver).r(27,29,4,13,steel)
            .r(16,31,3,10,ice).hl(15,40,14,steel).ell(22,29,10,4,ink).ell(22,28,9,3,ice)
            .ell(22,28,7,2,cedar).hl(17,27,5,gold).hl(23,29,4,tan)
            .line(26,28,31,21,ink).line(27,28,32,21,silver);
        for(const u of [17,22]){
            const q=u+f;
            A.line(u,25,q,21,'#fff7dcbc').line(q,21,u-1,18-f,'#fff7dc8a').px(u,16-f,cream);
        }
        cylinder(A,41,34);
        for(let j=0;j<4;j++){
            const x=57+j%2,y=49-3*j;
            A.ell(x,y,8,3,shadeWood).ell(x,y-1,8,2,sand).hl(x-4,y-2,7,cream).px(x+4,y,tan).px(x-3,y,cedar);
        }
        tray(A,77,48);kettle(A,97,45);
        edge(A,109,41,16,12,sand,cream,cedar);
        produce(A,114,45,'onion');A.hl(111,49,12,ink).hl(111,48,7,ice);
        for(let j=0;j<3;j++)A.ell(132,50-j*3,6,3,navy).ell(132,49-j*3,6,2,ice).ell(132,48-j*3,4,1,steel);
        A.ell(147,47,8,6,shadeWood).ell(147,47,7,5,tan);
        for(const [x,y] of [[145,42],[150,42],[147,39],[143,45],[148,45],[152,45]])produce(A,x,y,'tomato');
        A.hl(141,48,13,gold).hl(143,50,10,shadeWood);
    }

    function brazier(A,f){
        A.ell(17,42,14,2,'#2a1b304a').r(16,26,3,15,ink);
        for(const s of [-1,1]) {
            const x=17+s*8;
            A.line(x,27,x+3*s,42,ink).line(x+1,27,x+3*s+1,42,ink)
                .line(x-s,27,x+2*s,42,steel).hl(x+3*s-2,42,5,ink)
                .line(x,32,17,37,ink);
        }
        A.poly([[3,18],[31,18],[27,32],[7,32]],ink).poly([[5,21],[29,21],[26,30],[8,30]],'#702f36')
            .ell(17,20,14,5,ink).ell(17,20,12,4,red).ell(17,20,10,3,rose);
        for(const j of [-8,-4,0,4,8]){
            A.vl(17+j,24,6,ink).vl(18+j,25,4,steel).vl(19+j,25,2,j%8?rose:gold);
        }
        A.hl(7,30,21,steel).hl(10,31,15,ink).hl(6,23,23,tan);
        // Lean, split and settle on the existing animation cadence.
        for(const [x,h,r] of [[11,10+f*2,5],[22,13-f,5],[16,[17,20,16][f],7]]){
            const u=x+[1,-2,0][f],y=22-h;
            A.poly([[x-r,21],[x-r+2,14],[u,8+y/2],[u+2,y],[u+4,y+6],[x+r,16],[x+r-1,22]],rose)
                .poly([[x-r+1,20],[u+1,y+4],[x+r-1,20]],'#ffb734')
                .poly([[x-3,21],[u+1,10+y/2],[x+3,21]],'#fff6a6');
        }
        for(let i=0;i<4;i++)A.vl(8+((i*7+f*3)%19),2+((i*3+f*5)%10),1+i%2,i%2?gold:cream);
        A.hl(9,22,16,gold).hl(14,21,7,cream);
    }
    function sorted(A){
        crate(A,11,9,27,23);
        crate(A,1,26,25,22);crate(A,26,25,25,23);
        A.r(16,7,18,5,ink);
        for(let j=0;j<7;j++){
            const x=16+j*3,y=1+j%3;
            A.vl(x,2+y,8,sand).r(x-1,y,3,4,shadeWood).hl(x-1,y,3,cream).hl(x-1,y+3,3,silver);
        }
        for(const [x,y,t] of [[24,18,'KIT'],[13,34,'BAGS'],[38,34,'PHOTO']]){
            const radius=2*t.length+1;
            A.r(x-radius,y-1,2*radius+1,9,shadeWood).r(x-radius,y-2,2*radius,9,cream);
            miniText(A,t,x,y,ink,true);
        }
        for(let i=0;i<6;i++)A.r(28+3*i,24,3,3,i%2?cream:ink);
    }
    function army(A){
        for(const [x,y] of [[11,2],[1,16],[22,17]]){
            edge(A,x,y,22,16,'#4d5a41','#a8ad66','#344040');
            edge(A,x,y,22,6,'#76834e','#b8ba78','#40503e');
            for(const u of [x+3,x+16])A.r(u,y+1,2,14,ink).px(u,y+2,silver).px(u,y+12,silver);
            A.r(x+7,y+7,8,5,shadeWood).hl(x+7,y+7,8,gold).hl(x+9,y+9,4,tan);
        }
    }
    function oil(A){
        A.r(2,5,18,20,ink).ell(11,25,8,3,ink).ell(11,24,8,3,'#723137')
            .r(3,5,16,19,red).r(4,6,4,17,rose).vl(6,7,16,tan).r(15,6,3,17,shadeWood)
            .r(3,11,16,6,'#cf995a').r(4,11,6,6,cream).r(14,11,4,6,cedar);
        for(const y of [9,19])A.r(2,y,18,3,ink).hl(3,y,16,silver).hl(4,y,6,ice).hl(4,y+1,12,steel);
        A.ell(11,5,9,4,ink).ell(11,5,8,3,steel).ell(11,5,7,2,navy)
            .ell(7,5,2,1,tan).px(7,5,ink).hl(9,3,6,silver);
    }
    function level(A){
        A.ell(17,16,16,5,'#a569427c').line(20,9,31,14,shadeWood).line(18,7,32,13,tan)
            .line(17,9,5,17,shadeWood).line(17,11,6,18,cedar).hl(13,12,7,ink)
            .line(16,11,22,19,ink).line(15,11,21,19,cedar).vl(25,16,3,shadeWood)
            .r(15,8,4,6,navy).hl(14,11,6,gold);
        edge(A,6,5,20,7,tan,gold,cedar);edge(A,10,3,9,10,cedar,gold,shadeWood);
        A.ell(23,7,4,5,ink).ell(23,7,3,4,sand).ell(23,7,2,3,teal).px(22,6,ice)
            .r(4,6,4,5,ink).hl(5,6,3,steel).r(12,6,4,3,ink).hl(12,6,3,silver)
            .ell(7,17,7,2,sand).hl(3,15,8,cream).ell(23,18,9,2,sand).hl(16,17,9,cream).px(21,16,tan);
    }
    // The finds sit on the table as a separately targeted foreground
    // sprite. All other sprites rest on their entity's original baseline.
    const art={
        d_equiptbl:[130,45,equipment],c1a_finds:[58,33,finds,-15],
        ow_detector:[34,38,detector],d_tarp:[68,36,tarp],
        c1m_kitchen:[68,46,picnic],camp_darts:[36,49,darts],d_cooking:[164,69,cooking],
        c1c_veg1:[58,39,grocer],c1c_veg2:[58,39,grocer],
        rest_brazier:[36,46,brazier],ow_tea:[36,30,kettleStand],
        d_crates1:[52,49,sorted],c1c_milcrates:[46,35,army],
        d_dustbin:[22,30,oil],sams_gear:[34,23,level]
    };
    function dress(m){
        if(!m.outdoor||complete.has(m))return;
        for(const e of m.ents){
            const spec=art[e.id],sp=e.spr;
            if(!spec||!sp)continue;
            const [w,h,paint,lift=0]=spec;
            const frames=Array.from({length:sp.frames?.length||1},(_,i)=>{
                const [c,g]=mk(w,h);
                paint(pa(g),i,e.id);
                return c;
            });
            e.spr={...sp,c:frames[0],ox:Math.round((e.w-w)/2),oy:e.d-h+1+lift};
            if(sp.frames)e.spr.frames=frames;
        }
        complete.add(m);
    }
    return {dress};
})();
