// Landmarks on the two public roads. Each silhouette is drawn once, and
// collision follows the feet of the object, not the canopy or crane arm.
const GizaRoadside=(()=>{
    const {round,floor}=Math;
    const ink='#292038',iron='#424059',steel='#83819a',silver='#c4c7cd',
        wine='#66333d',rust='#a04930',red='#df5432',clay='#cf814b',
        amber='#fbac30',gold='#ffd958',straw='#ffd791',ivory='#fff0be',
        paper='#ffffe3',sea='#165169',deep='#19344b',teal='#199289',
        mint='#90f2d8',shadow='#4224496a',mud='#69393985';
    // Coordinates are measured from the middle of the ground contact.
    function prop(m,cx,cy,span,height,w,d,paint,options={},contactX=0){
        // Clear the small plants and stones scattered on this patch of sand.
        for(const e of m.ents){
            if(e.id||e.person||e.label||e.w||e.d||e.solidRef||!e.spr||e.spr.c.width>TILE)continue;
            if(Math.abs(e.x-cx)<span+8&&e.y>cy-46&&e.y<cy+22)e.gone=true;
        }
        const [c,g]=mk(2*span,height+9);
        g.translate(span,height);
        paint(pa(g));
        const spr={c,ox:w/2-span,oy:d-height,noShadow:true};
        if(w&&d)spr.solid=[contactX,0,w,d];
        World.addEnt(m,{x:cx-w/2,y:cy-d,w,d,spr,...options});
    }
    function lamp(a,x,y){
        a.r(x-4,y-6,9,12,ink).r(x-3,y-5,7,9,amber)
            .r(x-2,y-4,5,7,ivory).r(x-1,y-3,3,5,paper)
            .r(x-2,y-9,5,3,iron).hl(x-2,y-8,4,silver)
            .hl(x-5,y-6,11,ink).hl(x-3,y+4,7,rust);
    }
    function stripedPost(a,x,y){
        a.ell(x+2,y+1,8,2,mud).r(x-6,y-2,13,3,ink).r(x-3,y-23,7,22,ink)
            .r(x-2,y-22,4,20,ivory);
        for(let k=0;k<3;k++){
            const v=y-6-7*k;
            a.poly([[x-2,v+1],[x+2,v-1],[x+2,v+3],[x-2,v+5]],red);
        }
        a.hl(x-3,y-23,6,paper);
    }
    function block(a,x,y,w,h,seed){
        a.r(x,y-h,w,h,wine).r(x+1,y-h+1,w-2,h-2,'#ecb873')
            .r(x+1,y-h+2,4,h-3,clay).hl(x+3,y-2,w-4,'#be713f')
            .hl(x+4,y-h+2,w-5,ivory);
        a.poly([[x,y-h+1],[x+7,y-h-6],[x+w+5,y-h-6],[x+w,y-h+1]],wine)
            .poly([[x+2,y-h],[x+7,y-h-5],[x+w+3,y-h-5],[x+w-1,y-h]],ivory)
            .poly([[x+w-1,y-h],[x+w+5,y-h-6],[x+w+5,y-6],[x+w-1,y]],wine)
            .poly([[x+w,y-h+1],[x+w+4,y-h-4],[x+w+4,y-7],[x+w,y-2]],rust);
        for(let i=0;i<w;i++){
            const u=x+3+floor(hash2(seed,i)*(w-8)),v=y-3-floor(hash2(i,seed)*(h-6));
            a.hl(u,v,1+i%3,i%3?'#c2784570':'#ffefc777');
        }
        a.hl(x+7,y-h-4,round(w*.67),paper).vl(x+w-3,y-h+3,4,ivory);
    }
    function haul(a,old){
        a.ell(0,0,79,5,shadow).ell(-11,-2,72,6,mud);
        if(old){
            for(let j=0;j<2;j++)for(let i=0;i<3;i++)block(a,-56+i*35,-4-j*16,34,16,i+5*j);
            block(a,-37,-36,52,16,8);
            for(let x=-38;x<38;x+=15)a.r(x,-23,8,4,rust).hl(x,-18,8,ivory);
            stripedPost(a,56,-1);lamp(a,56,-30);
            return;
        }
        // Chocked wheels and two ratchet straps on the low-loader.
        for(let x of [-48,-24,36,60]){
            a.ell(x,-11,11,11,ink).ell(x,-11,8,8,iron)
             .ell(x,-11,6,6,silver).ell(x,-11,4,4,iron).ell(x,-11,2,2,rust);
            for(let u of [-3,3])a.px(x+u,-11,ink);
        }
        a.r(-75,-23,154,8,ink).r(-73,-22,150,5,sea).hl(-72,-22,147,teal);
        for(let x=-70;x<68;x+=19)a.hl(x,-20,10,x%2?gold:paper);
        a.r(-75,-25,146,3,ink).hl(-75,-25,145,straw);
        for(let k=0;k<2;k++)block(a,-57+k*48,-24,47,20,k);
        block(a,-39,-44,66,16,3);
        for(const u of [-30,20]){
            a.poly([[u,-61],[u+5,-65],[u+9,-65],[u+5,-61],[u+5,-22],[u,-22]],wine);
            a.r(u+1,-60,3,37,red).r(u,-31,6,8,ink).r(u+1,-30,4,5,silver).hl(u+2,-28,3,iron);
        }
        a.r(50,-57,4,34,ink).vl(51,-56,31,steel).r(57,-37,8,14,rust).hl(57,-36,7,straw);
        lamp(a,52,-61);
        a.poly([[-7,-1],[-13,-1],[-13,-9],[-6,-3]],amber);
        stripedPost(a,-86,0);stripedPost(a,87,-2);
    }
    function digger(a){
        a.ell(-8,-1,102,6,shadow).ell(28,-4,69,6,mud);
        // Linked tread, track shoes and rollers.
        for(let j=0;j<2;j++){
            const x=3-8*j,y=-22+10*j;
            a.ell(x,y,12,12,ink).ell(x+79,y,12,12,ink).r(x,y-12,79,25,ink)
                .r(x,y-9,79,18,iron).hl(x,y-10,79,steel);
            for(let i=0;i<6;i++){
                const u=x+16*i;
                a.ell(u,y,9,9,iron).ell(u,y,7,7,ink).ell(u,y,6,6,rust)
                    .ell(u,y,4,4,clay).ell(u,y,2,2,ink);
                a.hl(u-3,y-6,7,straw);
            }
            for(let u=x;u<x+80;u+=5)a.hl(u,y-11,3,silver).hl(u,y+10,3,iron);
        }
        // Bucket and the two hinged arms. Separate steel piston rods run
        // parallel to the boom and dipper, with a dark fluid line above.
        a.poly([[-88,-36],[-76,-31],[-73,-15],[-66,-9],[-60,-6],[-63,-3],[-91,-4],[-101,-16],[-99,-30]],ink)
            .poly([[-90,-33],[-79,-29],[-78,-12],[-69,-6],[-91,-7],[-99,-17],[-97,-29]],rust)
            .line(-91,-29,-92,-13,clay).line(-87,-27,-88,-12,amber).hl(-90,-7,18,steel);
        for(let i=0;i<4;i++)a.r(-72+i*5,-7,3,5,iron);
        a.poly([[-94,-28],[-82,-85],[-66,-83],[-80,-28]],ink)
            .poly([[-92,-29],[-81,-83],[-70,-83],[-82,-30]],amber)
            .line(-90,-30,-79,-82,gold).line(-71,-81,-82,-31,rust)
            .line(-94,-31,-85,-77,silver).line(-97,-30,-90,-63,iron).line(-96,-30,-89,-63,steel);
        a.poly([[-75,-86],[-42,-91],[-9,-51],[-5,-33],[-23,-33],[-50,-72],[-80,-70]],ink)
            .poly([[-74,-84],[-43,-89],[-12,-50],[-8,-35],[-22,-35],[-49,-75],[-77,-72]],amber)
            .line(-71,-82,-44,-87,gold).line(-44,-87,-15,-51,gold)
            .line(-74,-73,-49,-76,rust).line(-48,-76,-21,-37,rust)
            .line(-77,-87,-41,-94,iron).line(-41,-94,-4,-52,ink)
            .line(-66,-66,-29,-36,ink).line(-65,-66,-29,-37,silver)
            .line(-47,-49,-29,-35,iron).line(-47,-50,-29,-36,iron).line(-47,-51,-29,-37,steel);
        for(const [x,y] of [[-87,-30],[-75,-78],[-44,-83],[-19,-42]])
            a.ell(x,y,5,5,ink).ell(x,y,4,4,rust).ell(x,y,2,2,silver);
        // Turret, engine cover and glazed cab.
        a.r(3,-36,54,12,ink).r(-17,-48,103,21,ink).r(-14,-45,97,14,amber).hl(-15,-33,99,rust)
            .r(30,-56,53,18,ink).r(32,-54,49,17,amber).hl(32,-54,48,gold)
            .r(58,-53,18,14,rust).r(68,-69,5,14,ink).hl(67,-70,6,steel);
        for(let i=0;i<5;i++)a.hl(60,-51+i*3,14,i%2?iron:ink);
        a.poly([[-8,-37],[-11,-64],[-3,-80],[29,-80],[35,-36]],ink)
            .poly([[-6,-40],[-8,-63],[-1,-77],[27,-77],[32,-40]],sea)
            .poly([[-4,-55],[1,-75],[24,-75],[26,-55]],deep)
            .r(5,-75,19,6,'#34798a').r(3,-75,2,35,ink).vl(25,-75,30,iron)
            .line(8,-58,21,-74,mint).line(12,-59,22,-71,teal)
            .r(-3,-82,35,4,ink).hl(-3,-82,35,ivory).hl(-3,-81,35,amber)
            .r(6,-49,19,9,rust).hl(7,-49,17,clay).hl(17,-46,6,ink)
            .r(40,-48,12,7,ink).hl(41,-45,10,ivory).r(79,-43,5,4,red);
        for(let i=0;i<5;i++)a.line(40+i*8,-36,44+i*8,-31,ink);
        a.r(-11,-75,9,5,ink).r(-10,-74,7,3,paper);
        stripedPost(a,-108,-2);stripedPost(a,98,0);
    }
    function shelter(a,south){
        const mid=south?red:teal,low=south?wine:sea;
        a.ell(1,1,76,6,shadow).r(-58,-2,115,6,wine).r(-58,-4,115,5,clay)
            .r(-57,-20,113,18,'#c76640').hl(-58,-3,114,straw);
        for(let x=-52;x<56;x+=6)a.vl(x,-18,16,rust);
        for(const x of [-52,43]){
            a.r(x,-54,5,49,ink).vl(x+1,-54,48,straw)
                .r(x-2,-18,9,15,rust).hl(x-2,-19,9,straw);
        }
        // Kilim hung in the back of the shelter.
        a.r(-47,-46,91,33,wine).r(-45,-43,87,28,red)
            .r(-41,-39,79,21,low).r(-39,-38,75,19,mid);
        for(const x of [-28,-2,24]){
            a.poly([[x-10,-29],[x,-37],[x+10,-29],[x,-20]],gold)
                .poly([[x-7,-29],[x,-35],[x+7,-29],[x,-23]],wine)
                .r(x-2,-31,5,5,ivory);
        }
        a.r(-29,-22,59,16,ink).r(-27,-21,55,7,straw).r(-26,-20,23,5,clay)
            .r(-26,-14,51,7,rust).hl(-26,-14,50,amber);
        for(let i=0;i<7;i++)a.r(-23+i*7,-12,3,3,ivory);
        for(const x of [-61,56]){
            a.r(x,-52,5,53,wine).vl(x+1,-49,49,straw).r(x-1,-7,7,9,ink)
                .vl(x+1,-6,6,rust).hl(x,-6,5,amber);
            const u=x<0?-83:83;
            a.line(x+2,-49,u,-1,wine).line(x+2,-47,u,-2,straw).r(u-1,-4,3,6,iron);
        }
        // Alternating strips of canvas are outlined with a narrow gold hem.
        for(let i=0;i<14;i++){
            const x=-70+i*10,u=-49+i*7;
            a.poly([[u,-71],[u+7,-71],[x+10,-49],[x,-49]],i%2?ivory:mid)
                .poly([[x,-49],[x+10,-49],[x+10,-44],[x+5,-41],[x,-44]],i%2?straw:low)
                .line(u,-70,x,-49,i%2?gold:low).hl(x,-49,10,i%2?paper:mint)
                .line(x,-44,x+5,-41,gold).line(x+5,-41,x+9,-44,gold);
            if(i%2===0)a.vl(x+5,-40,5,clay).r(x+4,-36,3,2,gold);
        }
        a.hl(-49,-72,98,ink).hl(-50,-71,100,ivory)
            .r(-6,-82,2,12,wine).poly([[-4,-81],[12,-78],[-4,-74]],red);
        // Glazed water crock with a metal ladle and a white droplet.
        a.ell(37,-5,13,4,ink).ell(37,-14,12,13,sea)
            .ell(35,-15,9,11,teal).ell(31,-21,2,3,mint).r(29,-29,16,4,ink)
            .hl(29,-28,16,mint).r(34,-33,6,4,ink).hl(34,-31,6,silver)
            .poly([[37,-23],[41,-16],[37,-13],[33,-16]],paper)
            .ell(37,-16,3,3,paper).line(43,-26,50,-38,silver).ell(50,-38,3,2,ink);
        a.hl(-45,-33,27,gold).r(-45,-32,27,5,ink);
        lamp(a,-39,-20);
    }
    function station(a,closed){
        a.ell(0,1,82,6,shadow);
        for(let j=0;j<4;j++){
            for(let i=0;i<5;i++){
                const x=-62+i*24;
                block(a,x,-1-14*j,24,14,j*17+i);
            }
        }
        a.r(-64,-62,130,8,wine).r(-63,-61,128,4,straw).hl(-63,-61,128,ivory)
            .r(-62,-54,121,4,'#83402e9b');
        // Chimney and a tall narrow ticket window shuttered on the return road.
        for(const x of [-52,-10,32])a.r(x,-72,15,11,rust).r(x,-72,12,10,'#dda361')
            .hl(x,-72,14,paper).hl(x+1,-68,10,clay);
        a.r(-49,-43,44,30,wine).r(-46,-41,38,26,ink).r(-45,-40,36,22,sea);
        for(let x=-45;x<-9;x+=6)a.vl(x,-40,24,ink);
        if(closed){
            for(let i=0;i<6;i++)a.r(-46,-41+i*4,38,3,steel).hl(-46,-41+i*4,38,silver);
        }else{
            a.r(-43,-36,12,14,ivory).r(-41,-34,8,2,wine).hl(-41,-30,6,clay).hl(-41,-28,8,clay)
             .r(-27,-27,11,10,rust).hl(-27,-25,11,gold);
        }
        a.r(-50,-17,45,4,ink).hl(-49,-17,44,straw);
        a.r(14,-46,29,45,wine).r(16,-45,25,43,deep);
        for(let x=18;x<41;x+=5)a.r(x,-42,4,39,sea).vl(x,-42,34,teal);
        for(const y of [-36,-10])a.r(16,y,24,4,iron).hl(16,y,25,silver);
        a.r(32,-26,6,5,ink).hl(34,-25,5,gold).r(8,-3,42,6,rust).hl(9,-3,39,ivory);
        // A weathered enamel plaque above the ticket slot.
        a.r(-50,-61,45,17,ink).r(-49,-60,43,14,sea).vl(-28,-58,11,ivory)
            .hl(-40,-57,25,gold).hl(-34,-48,13,gold);
        for(const x of [-37,-19])a.line(x,-57,x-4,-51,ivory)
            .line(x,-57,x+4,-51,ivory).r(x-4,-51,9,2,gold);
        a.r(-86,-12,28,11,ink).r(-85,-12,26,8,iron).hl(-86,-12,28,silver)
            .r(-77,-26,5,16,ink).ell(-75,-28,9,9,ink).ell(-75,-28,7,7,ivory)
            .line(-75,-28,-79,-32,red).hl(-77,-24,5,iron);
        lamp(a,4,-39);
    }
    function arch(a,east){
        a.ell(1,0,89,5,shadow);
        for(const side of [-1,1]){
            const x=side*44;
            block(a,x-20,0,40,12,41);
            for(let i=0;i<4;i++){
                const u=x-14+(i%2?2:0);
                block(a,u,-12-i*12,27,12,i+44);
                if(i===2)a.vl(x,-45,7,rust).hl(x-3,-43,7,rust);
            }
            block(a,x-18,-60,36,12,49);
            block(a,x-17+side*28,-1,23,13,59);
        }
        if(east){
            block(a,-69,-72,135,14,51);
            a.r(-59,-83,116,6,clay).hl(-58,-78,115,gold);
            for(let u=-58;u<57;u+=7)a.line(u,-82,u+4,-79,ivory);
            a.ell(0,-80,5,5,wine).ell(0,-80,4,4,red).ell(-1,-81,2,2,gold);
        }else{
            block(a,-61,-72,56,11,63);block(a,15,-72,47,10,60);
        }
        a.r(-52,-57,16,9,rust).hl(-52,-57,16,ink).vl(-49,-56,8,gold);
        lamp(a,-44,-40);
    }
    scene('road_shade',{speaker:'Water stop',
        text:'The crew have left a jar of cool water in the shade. A ladle hangs from a chain long enough to reach the bottom.',
        choices:[{text:'Drink and refill the canteen.',onSelect:()=>{
            const r=refill();drink(45,'Cool water');if(r)Notice.show(r.trim());
        }},{text:'Keep going.'}]});
    function prepare(m){
        const warm=(x,y,r=91,c='#ffbd68')=>({x,y,r,c});
        prop(m,2440,1154,100,75,145,25,a=>haul(a,false),{
            id:'road_load',label:'Stone carrier',light:warm(52,-61),
            say:['System','A chalk mark runs across both straps and the block between them. If the load shifts even a little, the lines will come apart.']});
        prop(m,4088,1600,72,66,111,22,a=>haul(a,true),{light:warm(56,-30)});
        prop(m,4378,1338,121,99,110,27,digger,{
            id:'road_excavator',label:'Parked excavator',light:warm(-6,-73,113,'#ffe6a0'),
            say:['System','The bucket rests on the ground. A neatly folded newspaper covers the seat, held down by a flask of tea.']},36);
        World.addSolid(m,4378-97,1338-14,33,11); // bucket
        for(const [x,y,south] of [[3730,1154,false],[3460,1770,true]]){
            prop(m,x,y,91,88,121,28,a=>shelter(a,south),{
                id:south?'road_shade_south':'road_shade_north',label:'Water stop',
                light:warm(-39,-20,110),script:'road_shade'});
        }
        for(const [x,y,closed] of [[3080,1335,false],[4990,1768,true]]){
            prop(m,x,y,91,80,130,29,a=>station(a,closed),{
                light:warm(4,-39),...(closed?{id:'road_scale_south'}:{id:'road_scale',label:'Old weigh station',
                    say:['System','The last ticket in the window is for a truckload of fine sand. Someone scrawled “one pair of spectacles” underneath the weight.']})});
        }
        for(const [x,y,east] of [[5000,1153,true],[2490,1602,false]]){
            prop(m,x,y,100,98,0,0,a=>arch(a,east),{light:warm(-44,-40,99)});
            // Only the masonry is solid. Leave the opening free for foot traffic.
            for(const u of [-90,23])World.addSolid(m,x+u,y-19,67,19);
        }
    }
    return {prepare};
})();
