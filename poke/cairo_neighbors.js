// Sidewalk work in Chapter II. The people are already going about their day
// before introductions. A finished job leaves an object in the neighborhood.
const CairoNeighbors=(()=>{
    const {sin,cos,round,floor,max,min,PI}=Math;
    const ink='#241e34',shadow='#2a1b3e58',wine='#702f3a',cedar='#804337',oak='#c17442',honey='#eca154',
        gold='#ffd378',paper='#fff1c7',snow='#fffef0',jade='#238784',teal='#17465b',mint='#81e8cb',
        iron='#4e5370',tin='#98afbb',red='#e55541',rose='#f99376',azure='#527dc5',indigo='#283e79';
    const C=CLOTH,looks={
        gallery:{skin:1,hairStyle:'bun',hairCol:HAIRS[2],top:C.malachite,topKind:'vest',legs:C.linen,botKind:'skirt',face:'glasses'},
        hotel:{skin:2,head:'fez',headCol:C.date,top:C.date,topKind:'jacket',legs:C.navy,face:'tache'},
        samira:{skin:2,head:'hijab',headCol:C.lilac,top:C.indigo,topKind:'kaftan',legs:C.linen,acc:'bracelets'},
        garage:{skin:1,hairStyle:'buzz',hairCol:HAIRS[0],top:C.coral,topKind:'tee',legs:C.indigo,botKind:'cargo',wide:true},
        dock:{skin:3,head:'skullcap',headCol:C.linen,top:C.lagoon,topKind:'mariner',legs:C.sand,botKind:'rolled',face:'beard',beard:'#dad1ba'},
        hospital:{skin:2,head:'hijab',headCol:C.white,top:C.faience,topKind:'tunic',legs:C.white,shoe:'#e1ecec'},
        museum:{skin:2,head:'hat',headCol:C.sand,top:C.date,topKind:'vest',legs:C.navy,acc:'satchel',face:'tache'},
        lab:{skin:1,hairStyle:'curls',hairCol:HAIRS[2],top:C.white,topKind:'jacket',legs:C.malachite,face:'glasses'},
        roof:{skin:2,head:'cap',headCol:C.nile,top:C.ochre,topKind:'football',legs:C.navy,shoe:'#ddd6cb'},
        gate:{skin:2,head:'hijab',headCol:C.coral,top:C.linen,topKind:'tunic',legs:C.nile,botKind:'skirt'},
        printers:{skin:1,hairStyle:'pony',hairCol:HAIRS[3],top:C.red,topKind:'shirt',legs:C.black},
        train:{skin:2,head:'cap',headCol:C.navy,top:C.nile,topKind:'utility',legs:C.indigo,face:'tache'},
        masons:{skin:2,head:'bandana',headCol:C.ochre,top:C.linen,topKind:'tank',legs:C.olive,wide:true},
        workshop:{skin:1,head:'hijab',headCol:C.malachite,top:C.sand,topKind:'jacket',legs:C.date},
        church:{skin:1,hairCol:HAIRS[2],hairStyle:'waves',top:C.lilac,topKind:'shirt',legs:C.purple,botKind:'skirt'},
        stalls:{skin:2,hairStyle:'side',hairCol:HAIRS[8],face:'glasses',top:C.sand,topKind:'vest',legs:C.olive}
    };
    const sheets=new Map();
    function neighbor(id){
        if(!sheets.has(id))sheets.set(id,personSheet(looks[id]));
        return sheets.get(id);
    }
    function spark(a,x,y){
        a.hl(x-2,y,5,paper).vl(x,y-2,5,paper).px(x,y,snow);
    }
    function wood(a,x,y,w,h){
        a.r(x,y,w,h,ink).r(x+1,y+1,w-2,h-2,cedar).hl(x+1,y+1,w-2,honey).hl(x+1,y+2,w-2,oak);
    }
    function trestle(a,x,w,height=13){
        for(const u of [x+2,x+w-6])a.r(u,-height,4,height,ink).vl(u+1,3-height,height-4,oak);
        a.hl(x+3,-4,w-8,cedar);wood(a,x,-height-1,w,5);
    }
    function roller(a,x){
        a.ell(x,-2,3,3,ink).ell(x,-3,2,2,iron).hl(x-1,-4,3,tin).px(x,-2,paper);
    }
    function pennant(a,x,top,t,col){
        a.r(x,top,3,-top,ink).vl(x+1,top,-top,honey).ell(x+1,top,2,2,cedar).hl(x,top-1,2,gold);
        for(let i=0;i<13;i++){
            const u=x-i,v=round(top+3+sin(i*.55-t*5)*i*.17),h=9-floor(i*.6);
            a.vl(u,v-1,h+2,wine).vl(u,v,h,col).px(u,v, i<6?paper:gold);
        }
    }
    // Repair table and luggage trolley. A print in a family frame is much
    // smaller than one hanging in the gallery window.
    function print(a,x,y,w,h,sky,water){
        wood(a,x,y,w,h);
        a.r(x+1,y+1,w-2,h-2,honey).r(x+2,y+2,w-4,h-4,ink).r(x+3,y+3,w-6,h-6,sky);
        const s=x+(w>>1),v=y+h-6;
        a.ell(s+2,y+5,2,2,paper).r(x+3,v,w-6,3,water).hl(s,v+1,4,mint)
            .vl(s-2,v-5,6,ink).poly([[s-3,v-5],[s-3,v],[s-7,v]],snow).hl(s-5,v,6,ink);
        if(w>22)for(const u of [x+5,x+w-8]){
            a.r(u,v-3,2,4,wine).r(u,v-5,2,2,ink).ell(u+3,v,1,1,ink).px(u+3,v,water);
        }
        for(const k of [x+1,x+w-2])a.px(k,y+1,snow).px(k,y+h-2,paper);
    }
    function gallery(a,f,t,h){
        const panorama=f.street_gallery==='window',returned=f.street_gallery==='family';
        a.ell(11,-1,18,4,shadow);
        for(const d of [-1,1])a.line(12,-32,12+12*d,0,ink).line(13,-32,13+12*d,0,oak);
        if(panorama||!returned)print(a,-4,-29,32,19,panorama?'#78caf2':'#e7cda0',panorama?'#1c7796':'#8e7b74');
        else{
            wood(a,0,-29,24,19);
            a.r(1,-28,22,17,honey).r(3,-26,18,13,ink).r(4,-25,16,11,'#9d7e63')
                .r(6,-23,12,7,paper).hl(8,-21,8,cedar).hl(8,-19,6,cedar).vl(7,-25,4,ink).vl(16,-25,4,ink);
        }
        wood(a,-4,-11,33,4);
        a.r(22,-12,4,4,ink).r(23,-11,2,2,jade);
        if(h) a.line(-6,-8-h,1,-13-2*h,ink).line(-5,-8-h,2,-13-2*h,gold).r(1,-15-2*h,3,3,panorama?snow:teal);
        if(panorama&&t%4>3.7)spark(a,24,-26);
    }
    function hotel(a,f,t,h){
        a.ell(12,0,19,4,shadow);
        for(const x of [-2,25]){
            roller(a,x);a.r(x,-28,3,24,ink).vl(x+1,-27,22,gold);
        }
        a.line(-1,-28,3,-33,ink).line(3,-33,21,-33,ink).line(21,-33,26,-28,ink)
            .line(0,-28,4,-32,gold).hl(4,-32,17,gold).line(20,-32,25,-28,gold);
        wood(a,-5,-7,36,5);
        for(const [x,y,w,base,lit] of [[1,-18,23,wine,red],[3,-27,18,teal,jade]]){
            a.r(x+6,y-2,6,3,ink).r(x,y,w,11,ink).r(x+1,y+1,w-2,8,base).r(x+1,y+1,w-2,4,lit)
                .hl(x+2,y+1,w-4,rose);
            for(const u of [x+3,x+w-5])a.r(u,y+1,2,8,oak).px(u,y+5,paper);
        }
        if(f.street_gallery==='family')print(a,7,-21,20,15,honey,'#a05b41');
        a.r(-3,-13,6,2,ink).r(-2,-12,3,4,paper).px(-1,-11,cedar);
        if(h)a.hl(-6,-8-h,4,gold);
    }
    function board(a,x,y,challenge=false){
        wood(a,x,y,25,12);
        a.r(x+1,y+1,23,9,'#e7ac69').vl(x+12,y+1,10,ink);
        for(let n=0;n<8;n++){
            const q=x+2+(n%4)*2+(n>3?12:0),col=n%2?wine:paper;
            a.vl(q,y+1,4,col).vl(q,y+6,4,n%2?paper:wine);
        }
        if(challenge){
            for(const v of [5,8])a.ell(x+6,y+v,1,1,ink).px(x+5,y+v-1,iron);
            return;
        }
        for(const [i,j] of [[3,3],[6,3],[20,3],[20,6],[4,8],[16,7],[9,7]]){
            a.ell(x+i,y+j,1,1,ink).r(x+i-1,y+j-1,2,2,i<11?red:snow);
        }
    }
    function samira(a,f,t,h){
        a.ell(9,0,23,5,shadow);
        if(f.street_samira==='open'){
            wood(a,22,-21,11,9);wood(a,21,-14,13,6);
            for(const u of [23,30])a.r(u,-9,3,9,ink).vl(u+1,-8,7,oak);
        }
        trestle(a,-6,29,9);board(a,-5,-18,true);
        const u=h?h-5:-4,v=h?-9-h:-10;
        a.ell(u,v,2,1,wine).hl(u-1,v-1,3,red);
        a.r(15,-22,6,6,ink).r(16,-21,4,4,red).hl(16,-21,4,paper).vl(17,-20,3,honey);
        for(let i=0;i<6;i++)a.px(17+round(sin(t*4+i)),i-29,'#fff9e6b0');
    }
    function garage(a,f,t,h){
        a.ell(9,0,17,4,shadow);
        if(f.street_samira==='road'){trestle(a,4,27,19);board(a,5,-28);}
        a.ell(6,-10,11,11,ink).ell(6,-10,10,10,'#39364a').ell(6,-10,7,7,ink).ell(6,-10,6,6,tin)
            .ell(6,-10,5,5,iron).ell(6,-10,2,2,ink).px(6,-10,snow);
        for(let i=0;i<6;i++){
            const angle=i*PI/3+.07*h,dx=cos(angle),dy=sin(angle);
            a.line(6+round(dx*2),-10+round(dy*2),6+round(dx*5),-10+round(dy*5),paper)
                .px(6+round(dx*9),-10+round(dy*9),iron);
        }
        a.line(-7,-8-h,5,-10,ink).line(-7,-9-h,5,-11,tin).hl(-6,-9-h,3,paper);
        a.r(17,-7,13,7,ink).r(18,-6,11,5,red).hl(18,-6,11,rose).r(20,-10,7,3,ink).hl(21,-9,5,honey).hl(22,-4,3,paper);
    }
    function dock(a,f,t,h){
        a.ell(10,0,19,4,shadow);
        if(f.street_dock==='flag')pennant(a,27,-37,t,gold);
        if(f.street_dock==='bell'){
            wood(a,25,-34,4,34);wood(a,11,-34,18,4);
            const u=17+round(sin(3*t));
            a.vl(17,-31,5,ink).ell(u,-23,5,5,ink).ell(u,-23,4,4,honey)
                .hl(u-5,-20,11,gold).vl(u-2,-25,4,paper).r(u-1,-19,3,3,ink).px(u,-18,honey);
        }
        for(let u=0;u<=22;u+=4){
            a.line(u,-6,u-7,-14-h,teal).line(u,-6,min(22,u+7),-14-h,jade);
        }
        a.line(-7,-14-h,22,-14-h,cedar);
        for(let u=-5;u<22;u+=6)a.r(u,-15-h,3,3,u%4===1?red:paper);
        for(let j=0;j<3;j++)a.ell(11,-3-j*2,13,4,ink).ell(11,-4-j*2,12,3,honey).ell(11,-4-j*2,6,2,cedar).hl(6,-7-j*2,10,gold);
        a.vl(22,-21,17,ink).r(21,-21,4,4,oak).hl(21,-21,4,paper);
    }
    function hospital(a,f,t,h){
        a.ell(10,0,19,4,shadow);
        if(f.street_dock==='flag')pennant(a,25,-47,t,gold);
        for(const u of [-2,22]){
            roller(a,u);a.r(u,-22,3,18,iron).vl(u+1,-21,17,tin);
        }
        a.r(-6,-14,34,3,teal).hl(-5,-14,32,iron).r(0,-12,21,7,jade).vl(8,-11,5,mint)
            .r(-5,-8,33,4,ink).hl(-4,-7,31,tin);
        for(let j=0;j<7;j++){
            const y=-14-j*3;
            a.r(-1,y-2,24,4,teal).r(0,y-2,22,2,j%2?mint:snow).hl(1,y-2,20,paper).vl(15,y-2,3,jade).px(21,y-1,tin);
        }
        const u=h-3;
        a.r(u,-14,6,8,paper).hl(u,-9,6,jade).vl(u+4,-12,4,tin);
        if(f.street_dock==='bell'){
            a.r(13,-18,3,5,ink).ell(14,-11,4,4,cedar).ell(14,-11,3,3,honey)
                .hl(9,-8,11,gold).hl(12,-12,2,snow).hl(13,-7,3,ink);
        }
    }
    function museum(a,f,t,h){
        a.ell(7,0,17,4,shadow);
        for(const x of [-4,8,18])a.line(7,-19,x,0,ink).line(8,-19,x+1,0,oak);
        a.r(0,-27,15,10,ink).r(1,-26,13,7,iron).r(2,-29,6,4,ink).hl(2,-29,6,gold)
            .r(1,-26,4,7,cedar).vl(2,-26,6,oak).ell(11,-23,5,5,ink).ell(11,-23,4,4,tin)
            .ell(11,-23,3,3,teal).hl(9,-25,3,mint).px(10,-24,snow);
        a.line(-7,-8-h,-3,-12,ink).line(-3,-12,2,-20,ink).r(-7,-10-h,3,2,red);
        if(t%5.8>3.1&&t%5.8<3.31)spark(a,11,-24);
        if(f.street_museum==='show'){
            trestle(a,11,22,10);wood(a,10,-23,24,15);
            a.r(11,-22,22,12,paper).r(12,-21,20,10,'#795099');
            for(let i=0;i<6;i++){
                const u=13+i*3,v=-14-i%3;
                a.vl(u,v,-10-v,'#d4b7f1').r(u,v-2,2,3,'#fce0ff').px(u,v-3,paper);
            }
            a.hl(12,-12,20,indigo);
        }
    }
    function lab(a,f,t,h){
        a.ell(10,0,20,4,shadow);trestle(a,-6,34,12);
        a.r(-6,-17,34,6,iron).r(-5,-16,32,3,jade).hl(-5,-12,32,snow).r(18,-20,6,7,ink).r(19,-19,4,5,mint).hl(19,-19,4,paper);
        if(f.street_museum==='album'){
            a.r(0,-23,19,12,ink).r(1,-22,17,10,cedar).r(2,-21,15,8,paper).r(3,-20,6,6,'#795099').vl(9,-21,8,oak);
            for(let j=0;j<3;j++)a.hl(11,-20+j*2,4,cedar);
        }else{
            a.r(-2,-16,16,4,paper).hl(0,-15,7,iron).r(8,-16,4,3,'#be89cb');
        }
        a.line(-6,-8-h,h,-13,ink).line(-6,-9-h,h,-14,gold).px(h,-14,jade);
    }
    function pigeon(a,x,y,t,fig){
        const head=sin(t*3)>0.77?2:0;
        a.vl(x-2,y-3,4,red).vl(x+1,y-3,4,red).line(x-8,y-6,x,y-4,ink)
            .ell(x,y-4,5,3,ink).ell(x,y-5,4,2,tin).ell(x+3,y-7+head,3,3,ink)
            .ell(x+3,y-7+head,2,2,iron).px(x+4,y-8+head,snow).hl(x+6,y-7+head,2,honey)
            .hl(x+2,y-5+head,3,jade).hl(x+3,y-5+head,2,mint)
            .ell(x-2,y-4,3,2,fig?snow:iron).hl(x-4,y-5,4,fig?snow:tin).hl(x-4,y-3,2,fig?tin:ink);
    }
    function coop(a,x,y){
        wood(a,x,y-14,20,15);
        a.r(x+2,y-12,16,10,ink);
        for(let j=3;j<13;j+=3)a.vl(x+j,y-11,8,honey);
        a.poly([[x-2,y-14],[x+10,y-21],[x+22,y-14]],ink)
            .poly([[x,y-14],[x+10,y-20],[x+20,y-14]],red).hl(x,y-15,20,rose).hl(x+13,y-5,6,oak);
    }
    function roof(a,f,t,h){
        a.ell(10,0,21,4,shadow);
        wood(a,1,-12,25,12);coop(a,5,-13);
        wood(a,0,-10,23,4);
        pigeon(a,10,-10,t,f.street_roof==='ribbon');
        pigeon(a,15,-33,t+.8,false);
        if(f.street_roof==='ribbon'){
            a.line(22,-24,20,-15,wine).line(22,-24,24,-15,red).ell(22,-24,4,4,wine)
                .ell(22,-24,3,3,red).ell(22,-24,2,2,gold).px(21,-25,snow);
        }
        a.ell(-2,-8,5,3,wine).ell(-2,-9,4,2,honey);
        for(let j=0;j<4;j++)a.px(-4+j,-9-j%2,paper);
        const beat=t%3;
        if(beat<.13||beat>.31&&beat<.44||beat>1.46&&beat<1.59)
            a.line(-6,-11,0,-11,gold).px(2,-12,paper).px(2,-14,paper);
    }
    function gate(a,f,t,h){
        a.ell(10,0,19,4,shadow);
        wood(a,20,-27,4,27);wood(a,13,-27,18,4);
        if(f.street_roof==='loft')coop(a,11,-18);
        if(f.street_roof!=='ribbon')pigeon(a,21,-27,t,true);
        trestle(a,-5,18,8);
        a.ell(5,-15,7,9,ink).ell(5,-16,6,8,cedar).ell(4,-17,5,6,oak).hl(1,-19,8,honey)
            .r(1,-26,8,5,ink).r(2,-25,6,4,oak).hl(0,-26,10,gold).hl(0,-14,11,teal)
            .hl(1,-13,9,mint).r(-2,-17,5,2,ink).hl(-2,-17,4,paper);
        if(h===3)a.px(-3,-15+floor(t*8)%3,mint);
        a.r(-6,-9-h,6,5,ink).r(-5,-9-h,4,4,mint).hl(-5,-9-h,4,snow);
    }
    function printers(a,f,t,h){
        a.ell(11,0,21,4,shadow);
        trestle(a,-5,33,10);
        for(const x of [3,20])a.r(x,-32,5,22,ink).vl(x+1,-31,20,tin).vl(x+2,-31,20,iron);
        a.r(2,-33,24,5,ink).hl(3,-32,22,tin).r(11,-35,6,13+h,ink).r(12,-34,4,11+h,iron)
            .hl(7,-35,14,ink).hl(8,-36,12,oak).r(6,-23+h,15,6,ink).r(7,-22+h,13,3,teal)
            .r(3,-13,21,3,ink).r(5,-15,15,3,paper).hl(6,-14,12,f.street_printers==='board'?jade:indigo);
        a.line(-6,-8-h,11,-25,ink).line(-5,-8-h,12,-25,oak).r(-6,-9-h,4,3,red);
        a.r(19,-10,11,9,ink).r(20,-9,9,7,gold).hl(20,-7,9,cedar).hl(20,-4,9,cedar);
        if(f.street_printers==='tickets'){
            a.ell(21,-23,6,6,ink).ell(21,-23,5,5,paper).line(21,-23,21,-27,ink).line(21,-23,18,-22,red)
                .r(18,-17,6,4,paper).hl(19,-15,4,red);
        }
    }
    function train(a,f,t,h){
        const board=f.street_printers==='board',tickets=f.street_printers==='tickets';
        a.ell(11,0,21,4,shadow);
        for(const x of [3,22])a.r(x,-32,3,32,ink).vl(x+1,-29,28,tin);
        a.r(-2,-34,32,16,ink).r(-1,-33,30,14,indigo).hl(0,-33,28,tin);
        a.ell(6,-26,5,5,paper).line(6,-26,6,-29,ink).line(6,-26,9,-25,ink);
        for(let j=0;j<3;j++)a.hl(14,-30+3*j,10-2*j,gold).px(26,-30+3*j,snow);
        if(board){
            // The block is reversed. The finished sign under the clock points left.
            a.r(-1,-18,30,13,ink).r(0,-17,28,11,jade).r(7,-13,17,3,snow).poly([[9,-17],[2,-11],[9,-6]],snow);
            return;
        }
        wood(a,1,-11,26,11);a.r(3,-10,22,7,teal).hl(3,-9,20,jade).r(6,-10,2,7,honey).r(20,-10,2,7,honey);
        if(tickets){
            for(let j=0;j<4;j++)a.r(2+6*j,-14-(j%2),5,6,paper).hl(3+6*j,-13-(j%2),3,red);
            a.r(-6,-13-h,8,7,ink).r(-5,-12-h,6,5,paper).hl(-4,-11-h,4,red).vl(-3,-10-h,3,jade);
        }else a.r(-5,-10-h,5,6,ink).r(-4,-9-h,3,3,h===3?mint:gold);
    }
    function masons(a,f,t,h){
        a.ell(12,0,22,4,shadow);
        for(let j=0;j<3;j++){
            const x=j===1?6:9,y=-6-j*6;
            a.r(x,y,19,7,ink).r(x+1,y+1,17,5,'#bf8866').hl(x+1,y+1,17,paper).vl(x+14,y+2,4,cedar).hl(x+3,y+3,4,honey);
        }
        a.r(-4,-9,17,10,ink).r(-3,-8,15,8,'#c28f76').r(-3,-8,15,3,gold).hl(-2,-8,12,paper).vl(8,-5,5,cedar);
        for(let j=1;j<=4;j++)a.r(j*2-3,-7+(j%2),2,2,j%2?indigo:azure);
        const y=-10-h*2;
        a.line(-6,-8-h,2,y,ink).line(-5,-8-h,3,y,honey).r(0,y-2,7,5,ink).r(1,y-1,5,3,iron).hl(1,y-1,5,tin);
        if(!h)for(let j=0;j<3;j++)a.px(5+j*2,-10-j%2,paper);
    }
    function workshop(a,f,t,h){
        a.ell(10,-1,21,4,shadow);
        wood(a,-1,-26,29,26);
        a.r(1,-24,25,22,teal).r(2,-23,23,20,jade);
        for(let i=0;i<6;i++)for(let j=0;j<5;j++){
            const x=2+4*i,y=-23+4*j;
            a.r(x,y,3,3,(i+j)%2?paper:gold);
        }
        if(f.street_masons==='wall'){
            a.poly([[3,-21],[12,-16],[17,-17],[20,-15],[17,-14],[15,-11],[22,-5],[14,-9],[7,-5],[10,-12]],indigo)
                .line(6,-19,13,-14,azure).hl(16,-16,2,snow).hl(20,-15,2,red);
            for(let j=0;j<5;j++)a.px(3+j,-22+j%2,azure);
        }else if(f.street_masons==='fountain'){
            a.ell(13,-17,5,5,indigo).ell(13,-17,4,4,azure).r(11,-18,4,4,ink).hl(12,-18,2,honey)
                .ell(12,-4,15,5,teal).ell(12,-5,14,4,tin).ell(12,-6,12,3,jade).vl(13,-15,10,mint)
                .px(13,-14+floor(t*12)%9,snow).hl(10,-6,3+round(2*sin(t*8)),paper);
            if(f.street_cup){
                const u=24+round(sin(t*3));
                a.line(24,-17,u,-9,ink).r(u-4,-10,3,4,indigo).r(u-2,-11,6,7,ink).r(u-1,-10,4,5,azure).hl(u-1,-10,4,mint);
            }
        }else{
            for(let j=0;j<5;j++)a.r(6+j*4,-11+(j%2)*4,3,3,j%2?azure:indigo);
            a.r(4,-22,19,9,'#c99267').hl(6,-19,7,paper);
        }
        a.line(-6,-8-h,2,-12-h,ink).hl(1,-13-h,3,tin);
    }
    function music(a,x,y,t){
        for(let i=0;i<2;i++){
            const rise=(t*.55+i*.5)%1;
            const u=x+i*10+round(2*sin(7*rise)),v=y-round(12*rise);
            a.ell(u,v,2,1,ink).vl(u+1,v-6,6,ink).hl(u+2,v-6,3,ink).hl(u-1,v-1,2,gold);
        }
    }
    function score(a,x,y,col){
        a.r(x,y,21,11,ink).r(x+1,y+1,19,9,paper).r(x+10,y+1,1,9,oak);
        for(let j=0;j<3;j++)for(const k of [2,12]){
            a.hl(x+k,y+3+j*2,7,tin).px(x+k+1+j*2,y+3+j*2,col);
        }
        a.vl(x+14,y+9,2,red);
    }
    function church(a,f,t,h){
        a.ell(6,0,15,4,shadow);
        for(const u of [0,8,15])a.line(8,-6,u,0,ink);
        a.r(6,-18,3,14,ink).vl(7,-15,10,honey);
        wood(a,-4,-21,24,12);score(a,-3,-21,wine);
        a.line(-7,-8-h,0,-14-h*2,ink).line(-6,-8-h,1,-14-h*2,gold);
        music(a,4,-23,t);
    }
    function stalls(a,f,t,h){
        a.ell(11,0,20,4,shadow);
        roller(a,1);roller(a,23);wood(a,-4,-12,33,9);a.hl(-2,-7,28,honey).r(9,-7,5,3,ink).hl(10,-6,3,gold);
        for(let j=0;j<4;j++){
            const y=-11-3*j;
            a.r(12,y-3,14,4,ink).r(13,y-2,12,2,[wine,jade,indigo,red][j]).hl(16,y-2,9,paper);
        }
        if(f.street_church==='folio'){
            score(a,-4,-21,indigo);
            for(let j=0;j<4;j++)a.r(-2+j*4,-18+j%2,2,2,jade);
            a.ell(12,-15,2,1,jade).hl(11,-15,3,paper);
        }
        else{
            a.r(-4,-18,15,8,ink).r(-3,-17,13,6,red).hl(-2,-17,11,gold).vl(0,-16,6,wine).r(3,-16,5,3,paper);
            a.line(-7,-8-h,h,-16,gold);
        }
        if(f.street_church==='choir')music(a,12,-22,t+.5);
    }
    const scenes={gallery,hotel,samira,garage,dock,hospital,museum,lab,roof,gate,printers,train,masons,workshop,church,stalls};
    const reverse=new Set(['hotel','samira','hospital','lab','gate','printers','workshop','stalls']);
    function draw(g,c,id,x,y,hour,actor,cast){
        const paint=scenes[id];
        if(!paint)return;
        const t=Game.set.motion?0:c.t, a=pa(g),mirror=reverse.has(id);
        const phase=t*(id==='masons'?1.5:id==='church'?1.3:.85);
        const beat=t%3;
        // Two quick taps and one late tap are Nagi's signal to Fig.
        const tap=max(0,1-4*min(beat,Math.abs(beat-.31),Math.abs(beat-1.46),3-beat));
        const h=Game.set.motion?2:id==='roof'?round(3*tap):round(3*(.5-.5*cos(phase*PI)));
        g.save();
        g.translate(round(x),round(y));
        if(mirror)g.scale(-1,1);
        if(id==='stalls'&&c.f.street_church==='choir'){
            actor(g,{t},cast(11),15,-9,DIR.left,0,0,1);
            actor(g,{t},cast(6),-26,-5,DIR.right,0,0,2);
        }
        a.ell(-10,0,10,3,shadow);
        // The near wrist of the talking pose rises from y -7 to -12.
        // The brush, wheel brace, press bar and mallet follow this arc.
        const figure=GizaArt.preview(neighbor(id),DIR.right,'talk',h,t%4>3.88);
        g.drawImage(figure,-33,-36);
        paint(a,c.f,t,h);
        if((hour>17.5||hour<6.2)&&!(id==='stalls'&&c.f.street_church==='choir')){
            const glow=['hospital','lab','train','garage'].includes(id)?'#8adff7':'#ffbb55';
            a.ell(-23,0,6,2,shadow).r(-26,-9,7,10,ink).r(-25,-7,5,6,glow)
                .r(-24,-6,2,4,paper).r(-25,-11,5,3,ink).hl(-24,-11,3,honey).hl(-25,-2,5,oak);
            GizaArrival.halo(g,-23,-5,39,glow,.44+.04*sin(t*6));
        }
        g.restore();
    }
    return {draw};
})();
