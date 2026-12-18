// The concession's four offices date from different expeditions. Surfaces
// and furniture are painted in room coordinates, keeping the original feet.
const GizaOffices=(()=>{
    const ink='#251e3a', pine='#104658',blue='#2b7682', jade='#48b2a4', brass='#db9349',
          gold='#ffd379', paper='#fff1bd', foam='#bfe8e5', oak='#91503e', rust='#a23d34';
    const {floor,round,sin,cos,PI}=Math;
    function box(a,x,y,w,h,c){
        a.r(x,y,w,h,ink).r(x+1,y+1,w-2,h-2,c)
         .hl(x+1,y+1,w-2,shade(c,.5)).vl(x+1,y+1,h-2,shade(c,.33))
         .hl(x+2,y+h-2,w-3,shade(c,-.4));
    }
    function trim(a,x,y,w,h,c){
        a.hl(x,y,w,c).hl(x,y+h-1,w,c).vl(x,y,h,c).vl(x+w-1,y,h,c);
    }
    function diamond(a,x,y,r,c) {
        for(let i=-r;i<=r;i++) a.hl(x-r+Math.abs(i),y+i,1+2*(r-Math.abs(i)),c);
    }
    function shine(a,x,y,r,c) {
        const g=a.g,d=g.createRadialGradient(x,y,0,x,y,r);
        d.addColorStop(0,c+'9d'); d.addColorStop(.38,c+'3f');d.addColorStop(1,c+'00');
        g.save();g.globalCompositeOperation='screen';g.fillStyle=d;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
    }
    function fixture(a,x,y,on) {
        a.vl(x,3,y-2,ink).vl(x+1,4,y-4,brass).r(x-3,y-4,7,4,ink).hl(x-2,y-3,5,brass);
        a.poly([[x-4,y-2],[x+5,y-2],[x+11,y+6],[x-10,y+6]],ink)
         .poly([[x-3,y-1],[x+4,y-1],[x+9,y+5],[x-8,y+5]],pine)
         .line(x-3,y,x-6,y+4,jade).hl(x-8,y+4,17,brass).r(x-6,y+6,13,2,ink)
         .hl(x-5,y+6,11,on?paper:brass);
        if(on)shine(a,x,y+7,38,'#ff9b32');
    }
    // Painted metal casement, a ridge in the distance, a short strip of
    // passing headlights on the checkpoint approach and a striped awning.
    function panorama(a,x,y,w,h,t,booth=false){
        const night=Game.light().dark>.45, sky=night?'#162554':'#4a98b3',land=night?'#553f59':'#c27552';
        const b=x+w-1,v=y+h-1;
        a.r(x,y,w,h,sky).r(x,y+6,w,h-6,night?'#363f73':'#84cada')
         .r(x,y+11,w,h-11,night?'#814f68':'#ffd596');
        if(night){
            a.ell(x+7,y+5,3,3,paper).ell(x+6,y+4,3,3,sky);
            for(let i=0;i<5;i++)a.px(x+12+(i*11)%(w-13),y+(i*7)%6,foam);
        }
        for(const n of [w-20,w-10]){
            const p=x+n,py=y+(n===w-20?4:9);
            a.poly([[p-13,v],[p,py],[p+11,v]],land)
             .poly([[p-13,v],[p,py],[p-3,v]],night?'#ab7067':'#edaa63');
        }
        a.r(x,v-5,w,6,night?'#24263c':'#c48d68').hl(x,v-2,w,night?'#545069':'#efc58a');
        for(let i=0;i<4;i++) a.hl(x+2+i*7,v-6-(i%2),2,gold);
        if(booth){
            const q=floor(t*13)%140;
            if(q>8&&q<w-3) a.r(x+q-8,v-4,9,3,ink).r(x+q-4,v-6,4,2,blue)
                .hl(x+q-8,v-3,2,rust).hl(x+q,v-3,3,paper).px(x+q+2,v-2,gold);
        }
        for(let j=x+6;j<b-2;j+=9) a.vl(j,y,h,ink).vl(j+1,y,h,night?'#665976':'#c79665');
        for(let j=x;j<b-5;j+=7) a.r(j,y,7,3,((j-x)/7)%2?rust:'#d69a60').hl(j+1,y+3,5,oak);
        a.hl(x,v,w,ink);
    }
    function casement(a,x,y,w) {
        box(a,x-5,y-4,w+10,29,oak);
        box(a,x-2,y-1,w+4,24,pine);
        box(a,x-7,y+23,w+14,5,brass);
        for(const u of [x-10,x+w+2]){
            box(a,u,y-2,8,25,blue);
            for(let j=0;j<5;j++)a.hl(u+2,y+2+j*4,4,jade).hl(u+2,y+3+j*4,4,pine);
        }
    }
    function lightfall(a,x,w,y,length){
        // Broken stripes of light on the floor from the vertical bars.
        const c=Game.light().dark>.45?'#82dfff':'#ffdb8a';
        for(let i=0;i<w;i+=9){
            const u=x+i,v=u-36;
            a.poly([[u,y],[u+7,y],[v+7,y+length],[v,y+length]],c+'21');
            a.poly([[u,y+length],[u+7,y+length],[v+7,y+2*length],[v,y+2*length]].map(([z,p])=>[z-36,p]),c+'0c');
        }
    }
    function lamp(a,x,y){
        a.ell(x,y+11,5,2,ink).ell(x,y+10,4,1,brass).r(x-1,y+1,3,9,ink).vl(x,y+1,9,gold)
         .r(x-7,y-1,15,5,ink).r(x-6,y-3,13,6,ink).r(x-5,y-2,11,4,'#207456')
         .hl(x-4,y-2,9,'#a1ffba').hl(x-6,y+2,12,'#1bb977').hl(x-5,y+4,11,paper).vl(x+5,y+5,3,brass);
    }
    function joins(a,w,h,c){
        for(let i=0;i<4;i++)trim(a,11+i*2,59+i*2,w-22-i*4,h-70-i*4,[ink,c,ink,c][i]);
    }
    function rug(a,x,y,w,h,c,b,accent){
        for(let i=0;i<w;i+=3)a.vl(x+i,y-2,h+5,'#562e477d').px(x+i,y-2,paper).vl(x+i,y+h,2,gold);
        a.r(x-1,y,w+2,h,ink).r(x,y,w,h,c);
        trim(a,x+2,y+2,w-4,h-4,b);trim(a,x+6,y+6,w-12,h-12,accent);
        const mid=x+w/2;
        for(let s of [1,-1]){
            for(let i=0;i<4;i++) {
                const u=mid+s*(14+i*16);
                if(u<=x+10||u>=x+w-9)break;
                for(const v of [y+9,y+h-10]) {
                    diamond(a,u,v,5,b);diamond(a,u,v,3,c);diamond(a,u,v,1,accent);
                }
            }
        }
        for(let i=1;i<h;i+=3)a.hl(x,y+i,w,'#170e281d');
    }
    // A registrar's office with a border of glazed tiles. The corners are
    // pairs of water lilies cut from the same tiles in opposite directions.
    function office(m,a,r){
        const w=m.pw,h=m.ph;
        a.r(8,56,w-16,h-64,pine);
        for(let y=56;y<h-16;y+=24)for(let x=8;x<w-10;x+=24) {
            const c=shade('#367678',r()*.12-.08);
            a.r(x+1,y+1,23,23,c).hl(x+1,y+1,23,shade(c,.2)).vl(x+1,y,23,shade(c,.14));
            for(let i=0;i<4;i++)a.px(x+2+r()*20,y+1+r()*22,shade(c,i%2?.2:-.17));
        }
        a.r(56,80,336,176,'#ad7966');
        for(let y=80;y<256;y+=16)for(let x=56;x<392;x+=16){
            const c=shade('#dabc8b',r()*.08-.07);
            a.r(x+1,y+1,15,15,c).hl(x+1,y+1,15,shade(c,.28)).vl(x+1,y+2,14,shade(c,.15));
            a.px(x+2+12*r(),y+2+12*r(),shade(c,-.1));
        }
        for(let y=80;y<=256;y+=32)for(let x=56;x<=392;x+=32) {
            diamond(a,x,y,3,'#885a4b');diamond(a,x,y,2,pine);a.px(x,y,gold);
        }
        for(let i=0;i<=7;i++)trim(a,48+i,72+i,352-i*2,192-i*2,
            [ink,brass,pine,pine,blue,pine,gold,oak][i]);
        for(const x of [48,388])for(let y=89;y<249;y+=16){
            diamond(a,x+6,y,4,brass);diamond(a,x+6,y,2,pine);a.px(x+6,y,paper);
        }
        for(const [x,s] of [[56,1],[391,-1]])for(const [y,v] of [[80,1],[255,-1]]){
            a.g.save();a.g.translate(x,y);a.g.scale(s,v);
            a.poly([[0,0],[57,0],[0,57]],pine).line(0,57,57,0,brass)
             .line(0,59,59,0,oak).line(0,60,60,0,gold);
            for(const j of [0,1]) {
                a.poly([[7,6],[28,9],[35,16],[24,16]],brass)
                 .line(9,7,29,13,paper).hl(11,3,31,blue);
                a.g.transform(0,1,1,0,0,0);
            }
            a.poly([[5,5],[18,9],[23,23],[9,18]],jade).line(7,7,21,21,foam);
            diamond(a,4,4,4,brass);diamond(a,4,4,2,rust);a.g.restore();
        }
        joins(a,w,h,brass);
        a.r(10,56,w-20,8,'#18152a33').r(20,74,99,8,'#22153933');
        // A high panelled dado and a skylight face the appointment book.
        for(const x of [117,128,216,251,313,324,389,400,411,422]){
            box(a,x,6,9,43,oak);a.vl(x+3,10,33,brass).vl(x+5,12,26,'#5b3432');
        }
        casement(a,342,14,42);
        for(let i=0;i<5;i++) {
            const x=15+i*19;
            box(a,x,12-i%3,18,10,[rust,pine,oak][i%3]);
            a.hl(x+4,16-i%3,9,paper).vl(x+12,12-i%3,10,brass);
        }
        for(const x of [8,300])a.hl(x,50,130,brass);
        a.r(163,93,122,93,'#41203c48');
        // Brass arms secure the two moving camera heads to the side walls.
        for(const [x,y,s] of [[18,100,-1],[424,125,1]]) {
            const u=s>0?432:9;
            box(a,u,y-9,7,17,pine);
            a.hl(s>0?x:u+3,y-2,13,ink).hl(s>0?x:u+3,y-1,13,brass)
             .line(u+3,y+4,x,y-1,ink).px(u+3,y-6,gold);
        }
        // Escaped carbon copies, a scorched corner and a fan cord.
        for(const [x,y] of [[379,229],[388,232],[103,87],[86,90]]) {
            a.r(x+1,y+2,12,7,'#36213a60').r(x,y,12,7,paper).hl(x+1,y+1,9,brass)
             .hl(x+2,y+3,6,blue).hl(x+2,y+5,8,'#bd927a');
        }
        for(let i=0;i<21;i++)a.hl(385+r()*41,207+r()*13,1+r()*3,i%3?'#422937':'#8b6655');
        a.line(24,232,31,240,ink).line(31,240,25,246,ink).hl(9,246,17,ink);
        box(a,9,236,6,15,oak);
    }
    function trailer(m,a,r){
        // Polished planks, sunken floor vents and a Swedish flatweave.
        for(let y=59;y<176;y+=16){
            for(let i=0;i<26;i++)a.hl(10+r()*308,y+floor(r()*12),3+r()*19,i%2?'#ffe39a35':'#6d2c3f39');
            for(let x=14;x<340;x+=84)a.px(x,y+1,ink).px(x,y+2,brass);
        }
        for(const [x,y] of [[15,138],[269,158]]){
            box(a,x,y,25,11,'#74524c');
            for(let u=x+3;u<x+23;u+=3)a.vl(u,y+2,6,ink).vl(u+1,y+2,6,'#d8a168');
        }
        rug(a,25,79,90,54,'#743c42',brass,'#db6440');
        rug(a,192,95,108,56,'#1e455a','#69b3a6','#f0c57a');
        for(let i=-1;i<=1;i++) {
            const x=246+i*30;
            for(let j=0;j<4;j++)diamond(a,x,123,12-j*3,[gold,blue,foam,rust][j]);
            for(let s of [-1,1])a.hl(x-12,123+s*3,25,'#10244945');
        }
        for(let i=0;i<40;i++)a.hl(130+r()*32,155+r()*22,1+i%4,'#56323c69');
        for(const x of [14,26,94,105,198,209,223,236,249,321,332]) {
            a.vl(x,5,29,'#5660738c').vl(x+1,5,29,'#d9faf389').px(x+3,8,pine);
        }
        // Copper conduit and cabinet strip light, dry coffee tins below.
        a.hl(12,8,97,ink).hl(12,9,97,brass).vl(109,8,30,ink).vl(108,9,27,brass);
        box(a,238,7,81,7,blue);
        for(let i=0;i<4;i++) {
            const x=237+i*6;
            box(a,x,24-(i%2)*3,6,11+(i%2)*3,[rust,pine,oak][i%3]);
            a.hl(x+2,27,2,paper);
        }
        a.hl(234,35,86,ink).hl(234,36,86,brass);
        box(a,17,17,21,16,oak);
        for(let j=0;j<3;j++)a.hl(21,21+j*4,13,ink).hl(21,22+j*4,13,gold);
        for(let i=0;i<5;i++)a.r(11,40+i*2,33,1,'#2137504a');
        // The trailing charger cable bends around the corner of the desk.
        a.line(39,100,18,104,ink).line(18,104,10,94,ink).vl(10,78,17,ink);
        box(a,9,71,8,13,blue);a.r(11,75,4,5,ink).px(13,76,paper);
        box(a,320,82,24,21,oak);
        a.r(322,84,20,13,'#d99251').vl(326,84,14,ink).vl(339,84,14,ink)
         .r(330,86,6,6,paper).hl(331,89,4,rust).hl(328,95,6,ink);
        a.r(317,103,27,7,ink).r(319,104,24,5,oak).hl(319,104,24,brass);
        // Extension lead from the photograph board to the security camera.
        a.line(174,36,182,45,ink).hl(182,45,12,ink).vl(193,45,8,ink);
    }

    function booth(m,a,r){
        for(let y=56;y<184;y+=16)for(let x=8;x<216;x+=16){
            const c=shade('#c57245',r()*.16-.08);
            a.r(x,y,16,16,'#794549').r(x+1,y+1,15,15,c)
             .hl(x+1,y+1,14,shade(c,.32)).vl(x+1,y+2,14,shade(c,.14));
            for(let j=0;j<4;j++)a.hl(x+2+r()*9,y+3+r()*12,1+r()*4,shade(c,j%2?.11:-.12));
            if(x>8&&y>56)diamond(a,x,y,2,'#945142');
        }
        joins(a,224,192,'#daac6c');
        rug(a,54,68,100,65,'#8f3435','#ffb95c','#219693');
        for(let i=0;i<5;i++)diamond(a,104,100,19-i*4,[gold,pine,rust,brass,pine][i]);
        for(const x of [72,136]){
            diamond(a,x,100,10,gold);diamond(a,x,100,8,pine);diamond(a,x,100,5,jade);
            a.hl(x-4,100,9,gold).vl(x,96,9,gold).px(x,100,rust);
        }
        // The separate high shelf belongs to Farouk's cloth-bound book.
        for(const x of [60,87])a.line(x,35,x+2,40,ink).vl(x+2,35,6,brass);
        a.hl(60,31,32,gold).vl(82,17,10,jade).hl(70,15,11,jade).hl(70,27,11,jade);
        casement(a,140,14,58);
        for(const x of [46,96,125]){
            box(a,x,7,6,43,oak);a.vl(x+2,8,39,brass);
        }
        a.hl(15,42,109,'#83b5ad').hl(14,46,108,pine);
        for(let j=16;j<125;j+=6)a.px(j,44,gold);
        a.line(10,101,22,102,ink).line(22,102,39,90,ink).line(39,90,26,73,ink);
        box(a,9,91,8,13,pine);a.hl(11,96,4,brass);
        for(let i=0;i<40;i++)a.hl(82+r()*62,147+17*r(),1+r()*4,'#7e41294e');
    }
    function ministry(m,a,r){
        const base='#86a9a3';
        for(let y=56;y<216;y+=20)for(let x=8;x<312;x+=19){
            const c=shade(base,r()*.13-.065);
            a.r(x,y,19,20,'#49646a').r(x+1,y+1,18,19,c)
             .hl(x+1,y+1,18,shade(c,.37)).vl(x+1,y+1,19,shade(c,.23));
            for(let i=0;i<16;i++)a.hl(x+1+r()*16,y+2+r()*17,1+r()*2,shade(c,i%2?.18:-.18));
        }
        // Inlaid faience solar disk. Dust has taken the shine off one wing.
        const x=161,y=103;
        for(const s of [1,-1]){
            a.g.save();a.g.translate(x,y);a.g.scale(s,1);
            a.poly([[4,-4],[23,-10],[57,-10],[39,7],[19,8],[4,4]],pine)
             .line(8,-4,24,-10,brass).hl(24,-10,34,gold).line(40,7,58,-10,oak);
            for(let i=0;i<11;i++){
                const u=16+3*i;
                a.line(u,-4,u-7,6,i%2?brass:jade).line(u+1,-4,u-6,6,i%2?gold:blue);
            }
            a.line(8,-1,21,-6,gold).hl(21,-6,30,brass);
            a.g.restore();
        }
        for(const [i,c] of [[13,pine],[11,gold],[10,oak],[8,brass],[6,'#f7b455']])a.ell(x,y,i,i,c);
        a.ell(x-2,y-2,3,3,gold);
        a.r(83,87,142,33,'#76a7ad42');
        for(let i=0;i<160;i++)a.hl(89+r()*124,87+r()*33,1+r()*3,'#afbbb65a');
        joins(a,320,224,'#c69f68');
        for(const i of [8,17,302,310])a.vl(i,6,44,oak);
        casement(a,202,13,42);
        for(const u of [22,66,112,186,255]){
            for(let j=0;j<14;j++)a.hl(u+r()*9,10+r()*33,1+r()*5,j%2?'#8e634c99':'#ffe3aa87');
        }
        // Worn plaster around the window and floor, with scuffs in the grit.
        for(const [x,y] of [[89,59],[196,61],[17,70],[61,191],[238,168],[295,84]]) {
            for(let i=0;i<52;i++){
                const dx=r()*29-14,dy=r()*10;
                a.hl(x+dx,y+dy,1+r()*4,i%3?'#f8d28e50':'#8a5e4e73');
            }
        }
        // A single exposed run of wire from the wall to the old fan.
        a.line(10,109,20,123,pine).vl(20,124,23,pine).line(20,146,26,166,pine);
        box(a,8,104,8,14,blue);a.r(10,109,4,6,ink);
        for(const [u,v] of [[70,132],[78,136],[206,153],[219,147],[222,153],[235,162]]){
            a.r(u+1,v+2,10,5,'#183d4d68').r(u,v,10,5,paper).hl(u+1,v+1,4,brass)
             .hl(u+1,v+3,4,rust).vl(u+6,v,4,pine).vl(u+8,v+1,3,brass);
        }
        for(const [u,v] of [[247,62],[251,58],[252,65],[247,170],[34,76]]){
            a.line(u,v,u-10,v+19,'#435858').line(u-10,v+19,u-6,v+20,'#435858')
             .line(u-6,v+21,u-15,v+29,'#3c5658').line(u-4,v+22,u+2,v+25,'#bacab8');
        }
        a.r(129,17,4,28,oak).r(141,21,3,2,rust).r(171,35,3,2,rust);
    }
    function details(m,e){
        if(!e.spr)return;
        const a=pa(e.spr.c.getContext('2d'));
        if(e.w===26&&e.d===14&&e.spr.c.height===50){
            for(let i=0;i<3;i++){
                const y=17+i*11;
                a.r(3,y,21,9,i===0&&e.id==='for_manifest'?rust:'#365060')
                 .hl(3,y,21,'#90b4ba').r(7,y+2,11,3,paper).hl(9,y+3,6,oak)
                 .hl(9,y+6,7,gold).px(21,y+4,brass);
            }
            if(e.id==='for_manifest'){
                box(a,3,5,21,10,rust);a.vl(7,6,8,gold).hl(10,9,10,paper).hl(10,11,8,paper);
            }
        }
        if(e.id==='for_desk'){
            lamp(a,18,5);a.r(29,25,13,4,ink).hl(30,26,10,brass).hl(31,27,7,paper);
            // Recessed panels below the writing surface and leather blotter.
            a.r(26,33,26,10,'#42253a').r(27,34,24,8,'#7c4134')
             .hl(27,34,24,brass).hl(31,38,15,oak).px(38,36,gold);
            for(const x of [3,68])a.hl(x,33,8,brass).hl(x,39,8,brass).hl(x,42,8,ink);
            for(const x of [4,71])a.vl(x,35,6,gold);
            // The old desk lamp was at the far end of the tabletop.
            if(e.light){e.light.x=-22;e.light.y=-36;}
        }
        if(e.w===14&&e.d===10){
            a.r(2,3,12,10,'#633137').r(3,4,10,8,m.key==='INT_BOOTH'?'#b9853a':pine)
             .hl(4,4,8,gold).px(2,2,gold).px(13,2,gold);
            for(let i=5;i<13;i+=5)a.px(i,7,brass).px(i,8,ink);
        }
        if(m.key==='INT_BOOTH'&&e.w===26&&e.d===14){
            box(a,3,7,16,11,'#533337');
            for(let i=6;i<=12;i+=2)a.vl(i,10,5,gold);
            a.hl(13,10,4,foam).px(15,10,rust).ell(15,14,1,1,brass);
        }
        if(e.w===28&&e.d===44){
            const trail=m.key==='INT_TRAILER';
            for(let i=0;i<4;i++)a.hl(4,24+i*4,21,trail?'#76c1ec5f':'#ece4b55f');
            a.hl(5,9,9,'#ceac79').hl(7,10,6,'#e6cfae').hl(14,13,8,'#fffdf0');
            if(trail){
                box(a,6,27,15,10,rust);a.vl(13,27,9,ink).hl(8,29,4,gold).hl(8,30,4,paper).hl(15,29,4,foam)
                 .hl(15,34,4,foam).vl(17,31,3,ink);
            }
        }
        if(m.key==='INT_MINPOST'&&e.w===30){
            for(let i=0;i<3;i++){
                const u=4+8*i;
                box(a,u,11-i*2,9,13,i%2?'#b66b4d':'#c78c60');a.hl(u+2,15-i*2,4,paper).vl(u+5,11-i*2,12,brass);
            }
        }
    }
    // Three blades behind a brass wire guard. Keep the stand and grille
    // still when the line is cut or reduced motion is selected.
    const fans=new WeakMap();
    function fan(m,e) {
        const frames=Array.from({length:8},(_,i)=>{
            const [c,g]=mk(18,40),a=pa(g);
            a.ell(9,36,7,3,ink).ell(9,35,6,2,blue).hl(5,34,7,foam)
             .r(7,15,4,20,ink).vl(8,16,17,brass).vl(9,16,17,blue)
             .ell(9,11,8,9,ink).ell(9,11,7,8,brass).ell(9,11,6,7,pine);
            for(let j=0;j<3;j++){
                const z=(j+i/8)*2*PI/3,x=round(9+cos(z)*4),y=round(11+sin(z)*5);
                a.line(9,11,x,y,jade).ell(x,y,2,2,jade).hl(x-1,y-1,2,foam);
            }
            for(const x of [6,9,12])a.vl(x,5,13,'#fff6bf55');
            a.hl(3,11,13,'#fff6bf55').ell(9,11,2,2,ink).ell(9,11,1,1,gold);
            return c;
        });
        e.spr.frames=null;e.spr.c=frames[0];
        fans.set(m,{sprite:e.spr,frames});
    }
    const paint={INT_FOREMAN:office,INT_BOOTH:booth,INT_MINPOST:ministry,INT_TRAILER:trailer};
    function dress(m,a){
        // Preserve the original room exit and its directional mat.
        const g=a.g,w=m.pw,h=m.ph;
        g.save();g.beginPath();
        g.rect(0,0,w,h-20);g.rect(0,h-20,w/2-18,12);g.rect(w/2+18,h-20,w/2-18,12);
        g.clip();
        paint[m.key](m,a,rng('offices-'+m.key));
        g.restore();
        for(const e of m.ents){
            if(e.spr?.frames&&e.w===16&&e.d===8)fan(m,e);
            else details(m,e);
        }
        const lights={
            INT_FOREMAN:[[126,35,75],[321,35,82],[364,26,46,'#79c5ff']],
            INT_TRAILER:[[110,24,70],[277,15,62],[44,93,35,'#7ee7ff']],
            INT_BOOTH:[[24,61,52],[165,25,60,'#7fa3ec']],
            INT_MINPOST:[[73,30,70],[220,27,80,'#80daf6']]
        };
        for(const [x,y,size,c] of lights[m.key])roomLight(m,x,y,size,c||'#ffba58');
    }
    function animate(g,m,t){
        const a=pa(g),on=!GizaNight.offline(m),f=fans.get(m);
        if(f)f.sprite.c=f.frames[on?floor(t*22)%f.frames.length:0];
        if(m.key==='INT_FOREMAN'){
            panorama(a,342,14,42,21,t);lightfall(a,342,42,62,67);
            fixture(a,126,28,on);fixture(a,321,28,on);
            const z=floor(t)*PI/30;
            a.line(240,22,round(240+sin(z)*8),round(22-cos(z)*8),rust);
        } else if(m.key==='INT_BOOTH'){
            panorama(a,140,14,58,21,t,true);lightfall(a,142,54,63,39);
            shine(a,196,49,40,'#fe9028');
        } else if(m.key==='INT_MINPOST'){
            panorama(a,202,13,42,21,t);lightfall(a,203,42,61,55);
            fixture(a,73,23,on);
        } else if(m.key==='INT_TRAILER'){
            fixture(a,110,17,on);
            if(on){
                a.hl(241,12,74,paper).hl(242,13,72,gold);
                shine(a,280,14,44,'#f89334');
                a.hl(56,24+floor(3+sin(t*6)*2),20,'#d8ecdb7a');
                a.px(80,24,sin(t*3)>0?jade:paper);
            }
        }
    }
    function steam(a,x,y,t){
        for(let i=0;i<12;i++){
            const j=(floor(t*10)+i*3)%18;
            a.hl(x+sin(i+j*.5)*2,y-j,j<10?1:2,j<12?'#ffdeb283':'#ffefbe42');
        }
    }
    function foreground(g,m,t){
        const a=pa(g),k=m.key;
        if(k==='INT_BOOTH'){steam(a,30,51,t);a.px(93,61,sin(t*4)>0?gold:rust);return;}
        if(GizaNight.offline(m))return;
        if(k==='INT_TRAILER'){steam(a,245,39,t);shine(a,45,95,18,'#85dbf4');}
        if(k==='INT_FOREMAN'){
            shine(a,201,101,23,'#ffd75a');
            const j=floor(t*6)%32;
            if(j<9)a.px(423+sin(t*6)*2,42-j,foam);
        }
    }
    return {dress,animate,foreground};
})();
