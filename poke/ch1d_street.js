// Port Said streets. Paint the facades once on their existing sprites so
// they disappear behind shutters, palms and pedestrians in the usual order.
const PortStreet=(()=>{
    const blue='#203c60',ink='#1b273b',glaze='#4e849e',brass='#efbf66',ivory='#fff4db',
        green='#17555b',rose='#ae3447',clay='#ba6947';
    function plate(a,x,y,w,name,color=blue,letters=ivory){
        const l=x-(w>>1);
        a.r(l-1,y-1,w+2,16,ink).r(l,y,w,13,color)
         .hl(l,y,w,brass).hl(l,y+12,w,'#ca8d44');
        for(const u of [l+2,l+w-4])a.r(u,y+5,2,2,brass).px(u,y+5,ivory);
        Txt.draw(a.g,name,x,y+1,{align:'center',col:letters,shadow:ink});
    }
    function lamp(a,x,y){
        a.ell(x,y,12,12,'#ffb44528').ell(x,y,8,8,'#ffdb823c')
         .r(x-3,y-4,7,9,ink).r(x-2,y-3,5,7,'#ffbc52').r(x-1,y-2,3,4,ivory)
         .r(x-4,y-5,9,2,ink).hl(x-2,y-6,5,ink).px(x,y-7,brass).hl(x-2,y+5,5,ink);
    }
    function flowers(a,x,y,n=8,c=rose){
        const w=n*3;
        a.r(x,y,w,6,'#71393a').r(x+1,y,w-3,5,clay).hl(x,y+1,w,brass);
        for(let j=0;j<n;j++){
            const u=x+2+j*3,v=y-3-(j*7)%4;
            a.ell(u,v+1,3,3,j%3?'#38704a':'#7f9e45').ell(u,v-1,2,2,c)
             .px(u-1,v-2,ivory).px(u,v-1,brass);
        }
    }
    function string(a,x,y,w,n,bunting){
        for(let j=0;j<=w;j++){
            const u=x+j,v=y+Math.round(8*Math.sin(j*Math.PI/w));
            a.px(u,v,'#563f3c');
            if(j%n!==5)continue;
            if(bunting){
                a.poly([[u-4,v+1],[u+5,v+1],[u,v+10]],['#f6bd4b',ivory,'#cd4553','#4aa597'][Math.floor(j/n)%4]);
                a.hl(u-3,v+1,7,'#fff2ae');
            }else{
                a.vl(u,v+1,3,ink).ell(u,v+4,5,4,'#ffbd5477').ell(u,v+4,2,2,'#ffd066').px(u,v+3,ivory);
            }
        }
    }
    function roofTiles(a,w,top,h){
        for(let j=0;j<h-1;j+=10){
            a.hl(5,top+j,w-10,'#82695440').hl(5,top+j+1,w-10,'#faf6ed4a');
            for(let i=10+j%20;i<w-10;i+=20)a.vl(i,top+j,Math.min(10,h-j),'#79655c33');
        }
        a.r(5,top,4,h,'#41363230').r(5,top,w-10,3,'#41363230');
    }
    function skylight(a,x,y,w,h){
        a.r(x+3,y+5,w+3,h,'#47425148').r(x,y,w,h,ink).r(x+1,y+1,w-2,h-2,glaze)
         .r(x+2,y+1,w-4,(h>>1)-1,'#96c7cf').hl(x,y,w,ivory).hl(x,y+(h>>1),w,ink);
        for(let j=x+3;j<x+w-6;j+=8){
            a.line(j,y+7,j+4,y+2,'#d3eee9').vl(j+5,y, h,ink).vl(j+6,y,h,'#acd5d6');
        }
    }
    function roofDeck(a,x,y,w,h){
        a.r(x,y,w,h,'#8c664e');
        for(let j=0;j<h;j+=5)a.r(x,y+j,w,4,'#b68a67').hl(x,y+j,w,'#dcb492');
        a.r(x+7,y+7,30,16,'#724233').r(x+8,y+6,28,14,ivory).r(x+8,y+6,7,14,blue)
         .r(x+33,y+6,3,14,blue).hl(x+9,y+7,23,'#d6d3d0');
        a.r(x+7,y+h-17,30,14,'#724233').r(x+8,y+h-18,28,12,ivory)
         .r(x+29,y+h-18,7,12,green).r(x+8,y+h-18,3,12,green);
        a.ell(x+51,y+25,12,8,'#5d473a').ell(x+51,y+23,12,8,ivory)
         .ell(x+51,y+23,9,6,'#d5ad78').ell(x+47,y+23,3,2,blue).ell(x+54,y+23,3,2,green);
        flowers(a,x+w-29,y+6,8);
    }
    function facing(id,paint){
        const key='c1d_'+id;
        SPR[key]=(w,d,o)=>{
            const s=SPR_L[o.model](w,d,o),a=pa(s.c.getContext('2d'));
            const mid=w>>1,door=Math.round(w*s.doorFrac);
            a.g.save();a.g.translate(-s.ox,d-s.oy);
            paint(a,w,mid,door,d);
            a.g.restore();
            return s;
        };
    }
    facing('station',(a,w,m)=>{
        const roof=-114;
        a.r(m-16,roof-21,32,26,'#87513c').r(m-14,roof-20,28,23,'#dcaf70')
         .hl(m-14,roof-20,28,ivory).r(m-17,roof-22,34,3,green).hl(m-17,roof-22,34,'#96c0ad')
         .ell(m,roof-8,11,11,ink).ell(m,roof-8,10,10,brass).ell(m,roof-8,9,9,ivory);
        for(let i=0;i<12;i++)a.px(m+Math.round(8*Math.sin(i*Math.PI/6)),roof-8+Math.round(8*Math.cos(i*Math.PI/6)),ink);
        a.vl(m,roof-14,7,ink).hl(m,roof-8,6,ink).ell(m,roof-8,1,1,rose);
        for(const x of [13,w-64]){
            a.r(x,-93,50,32,'#ad8c6a').r(x,-94,50,30,green);
            for(let i=0;i<6;i++){
                const u=x+2+8*i;
                a.r(u,-92,6,26,'#89b1bd').vl(u,-92,26,ivory).hl(u,-82,6,green)
                 .line(u,-72,u+5,-78,'#c9dcd5');
            }
        }
        skylight(a,m-32,-88,64,21);
        for(const x of [m-47,m+46])a.r(x,-102,2,50,'#b89373').vl(x-1,-102,50,ivory);
        plate(a,m,-41,w-18,'P O R T   S A I D   •   RAILWAY');
        for(let i=0;i<9;i++){
            const x=Math.round((i+.5)*w/9);
            if(i===4)continue;
            a.r(x-7,-23,14,18,blue).r(x-5,-22,10,11,glaze).vl(x,-22,11,ink)
             .hl(x-5,-16,10,ink).line(x-4,-18,x-1,-21,ivory)
             .r(x-10,-23,2,19,'#ab6b49').vl(x-10,-23,19,ivory);
        }
        for(const x of [m-15,m+15])lamp(a,x,-18);
        a.hl(0,-4,w,brass).hl(0,-1,w,ink);
    });
    facing('hotel',(a,w,m,door,d)=>{
        const y=-d-108;
        a.r(m-42,y-2,84,26,ink).r(m-40,y,80,22,blue);
        plate(a,m,y+4,76,'H O T E L',blue,'#fff490');
        roofTiles(a,w,-d-50,60);
        roofDeck(a,21,-d-46,77,49);
        skylight(a,m-24,-d-35,48,30);
        roofDeck(a,w-99,-d-46,77,49);
        plate(a,door,-49,102,'CANAL HOTEL',green);
        for(let i=0;i<10;i++)a.r(door-25+i*5,-34,5,9,i%2?ivory:blue)
            .ell(door-23+i*5,-25,2,2,i%2?ivory:blue);
        for(const x of [door-23,door+23])lamp(a,x,-17);
        for(const x of [27,w-55]){
            flowers(a,x,-64,9);flowers(a,x+7,-15,8,'#ef6783');
        }
    });
    facing('studio',(a,w,m,door)=>{
        roofTiles(a,w,-94,26);
        skylight(a,m-17,-92,34,20);
        plate(a,m,-43,w-10,'STUDIO MAGDY','#492f41','#ffdc85');
        a.r(m-11,-57,22,14,ink).r(m-5,-60,10,3,ink).r(m-9,-55,5,3,ivory)
         .ell(m+2,-50,6,6,brass).ell(m+2,-50,5,5,ink).ell(m+2,-50,3,3,glaze).px(m+1,-52,ivory);
        lamp(a,door+14,-18);
    });
    facing('agent',(a,w,m)=>{
        roofTiles(a,w,-118,26);
        skylight(a,m-19,-114,38,18);
        plate(a,m,-44,w-13,'MARITIME & GENERAL',blue);
        for(const x of [m-32,m+32])lamp(a,x,-18);
        for(const y of [-73,-49]){
            a.r(m-42,y-2,8,10,green).r(m+34,y-2,8,10,green);
            for(let i=0;i<4;i++)a.hl(m-41,y+i*2,6,glaze).hl(m+35,y+i*2,6,glaze);
        }
        a.ell(m,-65,12,12,ink).ell(m,-65,11,11,brass).ell(m,-65,10,10,blue)
         .ell(m,-71,2,2,ivory).px(m,-71,blue).vl(m,-70,12,ivory).hl(m-5,-67,11,ivory)
         .line(m,-59,m-6,-63,ivory).line(m,-59,m+6,-63,ivory)
         .vl(m-6,-65,3,ivory).vl(m+6,-65,3,ivory);
    });
    facing('cafe',(a,w,m)=>{
        roofTiles(a,w,-101,30);
        flowers(a,10,-77,12);
        flowers(a,52,-77,11,'#f9805e');
        skylight(a,w-63,-115,47,29);
        plate(a,m,-49,126,'WATERFRONT CAFÉ',green,'#ffe49f');
        for(let i=0;i<26;i++)a.r(2+i*6,-33,6,8,i%2?ivory:green)
            .ell(5+i*6,-25,3,2,i%2?ivory:green);
        for(const x of [m-35,m+35])lamp(a,x,-16);
        string(a,5,-70,w-10,11,true);
        for(const x of [m-32,m+20]){
            a.r(x,-9,13,7,clay).hl(x,-8,13,brass);
            for(let j=0;j<4;j++)a.ell(x+2+3*j,-11-j%2*3,3,3,j%2?'#548654':'#779548');
        }
    });
    facing('customs',(a,w,m)=>plate(a,m,-39,117,'CUSTOMS','#584239','#f7d4a2'));
    facing('termoffice',(a,w,m)=>plate(a,m,-44,102,'YARD OFFICE'));
    facing('gatehut',(a,w,m)=>plate(a,m,-47,59,'PORT'));
    facing('fishmarket',(a,w,m)=>{
        string(a,5,-65,w-10,14,true);
        plate(a,m,-46,w-59,'FISH MARKET',green);
    });
    for(let i=1;i<=12;i++)facing('house'+i,(a,w,m,door)=>{
        const side=door<m?w-31:28;
        const front=-14-PSHSTY[i].fl*24;
        if(i%3!==0){
            roofTiles(a,w,front-38,30);
            if(i%2===0)skylight(a,m-17,front-30,34,20);
            else flowers(a,w-49,front-15,12,i%3===1?'#e99958':rose);
        }
        if(i===6){
            for(const y of [-82,-58])string(a,4,y,w-8,10,false);
            for(const x of [door-13,door+13])flowers(a,x-4,-14,3,ivory);
        }else if(i===5){
            for(const y of [-100,-76])string(a,6,y,w-12,13,true);
            a.vl(side,-92,69,ink).r(side-7,-23,15,9,'#8d522c').hl(side-7,-22,15,brass).hl(side-7,-18,15,brass);
        }else if(i===3)plate(a,m,-48,72,'FOR RENT','#8d433c');
        else if(i===7){
            string(a,5,-63,w-10,13,true);
            flowers(a,side-16,-7,10,'#e88929');
        }else if(i===12)plate(a,m,-51,74,'DENTIST','#356986');
        else{
            flowers(a,side-13,-40,8,i%2?'#e64d68':'#f89554');
            if(i===4||i===11){
                const x=m-15;
                a.r(x,-70,30,23,rose).r(x+2,-68,26,19,brass).r(x+4,-66,22,15,green)
                 .poly([[m,-65],[m+9,-59],[m,-53],[m-9,-59]],brass).ell(m,-59,4,3,rose);
                for(let j=0;j<10;j++)a.vl(x+j*3,-47,3,ivory);
            }
        }
    });
    for(let n=1;n<=5;n++)facing('pfvilla'+n,(a,w,m,door)=>{
        for(const x of [18,50,82,114,144]){
            if(Math.abs(door-x)<15)continue;
            flowers(a,x-14,-9,8,n%2?'#c83e82':'#df5d42');
        }
        a.r(door-10,-8,21,7,'#ac896a').hl(door-10,-8,21,ivory).hl(door-10,-5,21,ivory);
        if(n===5)plate(a,m,-44,80,'FOR SALE',rose);
        else lamp(a,door<60?door+16:door-16,-25);
    });
    for(let n=1;n<=15;n++)facing('stack'+n,(a,w)=>{
        for(let i=0;i<2;i++){
            const x=i*(w>>1),height=2+(n+i)%2;
            for(let j=0;j<height;j++){
                const y=-24-j*22;
                a.hl(x+1,y,61,'#b9d8e78a').hl(x+1,y+19,61,'#18223788');
                for(const u of [x+2,x+60])a.r(u,y,2,3,brass).r(u,y+18,2,3,brass);
                for(const u of [x+11,x+15,x+49,x+53])a.vl(u,y+2,16,'#cbd2c7a6').px(u,y+10,ink);
                a.r(x+20,y+5,12,8,'#e7dec5').hl(x+21,y+7,9,ink).hl(x+21,y+9,6,ink)
                 .r(x+35,y+8,8,4,j%2?brass:ivory);
                if((i+n+j)%4===0)a.poly([[x+39,y+3],[x+46,y+10],[x+39,y+17],[x+32,y+10]],brass)
                 .vl(x+39,y+6,5,ink).px(x+39,y+13,ink);
            }
        }
    });

    // Street paint is beneath all sprites. These marks never change the
    // collision grid. Only visible intersections, patios and loading bays draw.
    function ground(g,cx,cy){
        const a=pa(g),left=cx-12,top=cy-12,right=cx+Game.VW+12,bottom=cy+Game.VH+12;
        const visible=(x,y,w,h)=>x+w>left&&y+h>top&&x<right&&y<bottom;
        g.save();g.translate(-cx,-cy);
        const stripe='#efe3be9e';
        for(const tx of [13,22,34,46])for(const ty of [13,21,29,37]){
            const x=tx*TILE,y=ty*TILE;
            if(!visible(x-32,y-32,128,128))continue;
            for(const off of [-24,68])for(let j=6;j<60;j+=9){
                if(tx!==13||off>0||ty===21)a.r(x+off,y+j,20,4,stripe);
                if(ty!==37||tx===13||off<0)a.r(x+j,y+off,4,20,stripe);
            }
            for(const off of [-16,68]){
                if(tx===13&&off<0)continue;
                a.ell(x+off+7,y+76,7,4,'#9e907d').ell(x+off+7,y+75,6,3,'#826d5c');
                for(let i=0;i<4;i++)a.hl(x+off+3,y+73+i*2,9,'#a99e87');
            }
        }
        // Inlaid blue-and-cream terrazzo outside the station and hotel.
        for(const [tx,ty,tiles] of [[4,17,8],[48,19,9],[48,27,9],[36,19,4],[24,19,5]]){
            const x=tx*TILE,y=ty*TILE,w=tiles*TILE;
            if(!visible(x,y,w,40))continue;
            a.r(x,y,w,9,'#28314833').hl(x,y+9,w,'#91816b');
            for(const v of [y+11,y+33]){
                a.hl(x,v,w,'#786d65').hl(x,v+5,w,'#fff4d4');
                for(let i=0;i<w;i+=8)a.r(x+i,v+1,8,4,i%16?'#658691':'#eedcb0').px(x+i+1,v+1,ivory);
            }
            for(let i=16;i<w;i+=32){
                const u=x+i,v=y+24;
                a.poly([[u-9,v],[u,v-6],[u+9,v],[u,v+6]],'#648891')
                 .poly([[u-6,v],[u,v-5],[u+6,v],[u,v+5]],'#f6daad').ell(u,v,2,2,'#c68762');
            }
        }
        // Twin crane rails and a painted safe margin on the quay.
        if(bottom>39*TILE&&right>24*TILE){
            const y=40*TILE,rail=58*TILE;
            for(const x of [rail+4,rail+89]){
                a.r(x-3,y,10,18*TILE,'#6a6864').r(x,y,3,18*TILE,'#d8d6cf');
                for(let j=0;j<18*TILE;j+=16)a.hl(x-2,y+j,8,'#4a4c50').px(x+5,y+j+2,'#c7c6bc');
            }
            for(const tx of [28,33,38,48,53])for(const ty of [45,49,53]){
                const x=tx*TILE,v=ty*TILE;
                if(!visible(x-70,v-60,140,92))continue;
                a.r(x-65,v,130,6,'#1c223d41').r(x-66,v+8,132,2,brass);
                for(let j=-60;j<65;j+=15){
                    const u=x+j;
                    a.poly([[u-5,v+11],[u+3,v+11],[u-1,v+16],[u-9,v+16]],'#efd38e');
                }
                for(const dir of [-1,1]){
                    const u=x+dir*69;
                    a.r(u-1,v-58,3,68,'#e8bd63').r(u-1,v-56,3,19,ivory);
                    for(let k=0;k<3;k++)a.r(u-1,v-28+k*9,3,5,ink);
                }
            }
            for(const x of [40*TILE,45*TILE+30,56*TILE]){
                a.r(x,42*TILE,2,15*TILE,'#f2ca5a');
                for(let j=0;j<60;j++)a.r(x+5,42*TILE+j*8,2,4,'#f4ebbc');
            }
            const u=41*TILE;
            a.r(u-28,y+22,56,3,ivory).r(u-28,y+38,56,3,ivory);
            Txt.draw(g,'STOP',u,y+26,{align:'center',col:ivory});
        }
        // An iron mooring bit, the shadow of the ring and a coil of rope.
        for(const [tx,dir] of [[62,-1],[70,1]])for(let ty=4;ty<56;ty+=4){
            if(ty===20||ty===24)continue;
            const x=tx*TILE+dir*8,y=ty*TILE+10;
            if(!visible(x-24,y-18,48,33))continue;
            a.ell(x+1,y+2,8,3,'#34313d59').ell(x,y,7,3,ink).r(x-4,y-8,9,9,ink)
             .vl(x-3,y-7,7,'#7f94a0').ell(x,y-8,6,3,ink).ell(x,y-9,5,2,'#627382')
             .hl(x-3,y-10,5,ivory);
            if(ty%8===0)for(let i=0;i<3;i++)a.ell(x+dir*9,y+6+i*2,9,4,'#986b47')
                .ell(x+dir*9,y+5+i*2,9,4,'#e3b974').ell(x+dir*9,y+5+i*2,6,2,'#987e5b');
        }
        g.restore();
    }
    function draw(g,cx,cy){
        const a=pa(g),t=Game.set.motion?0:Game.time;
        const dark=Game.light().dark;
        if(dark<.15)return;
        g.save();g.globalAlpha=Math.min(1,dark*1.5);
        function glow(x,y,red=false){
            x-=cx;y-=cy;
            if(x< -14||x>Game.VW+14||y< -14||y>Game.VH+14)return;
            a.ell(x,y,11,9,red?'#e45b3528':'#ffc37720').ell(x,y,6,6,red?'#f3352550':'#ffce5a45')
             .ell(x,y,2,2,red?'#ff6533':'#ffdc88').px(x,y,ivory);
        }
        // Wedding lights are tied to the gallery rails.
        for(let i=5;i<120;i+=10)for(const y of [-82,-58])
            glow(24*TILE+4+i,27*TILE+y+Math.round(8*Math.sin(i*Math.PI/120))+4);
        for(const [tx,ty,dx,dy] of [[8,17,15,-18],[26.5,19,32,-18],[50.5,27,35,-16],[52.9375,19,23,-17]])
            for(const d of [-1,1])glow(tx*TILE+dx*d,ty*TILE+dy);
        // A handful of rooms face the canal after dark. Keep their light
        // behind the balustrade and leave the remaining shutters closed.
        const hotel=48*TILE-cx,base=19*TILE-cy;
        if(hotel<Game.VW&&hotel+288>0&&base>0&&base<Game.VH+112){
            for(let floor=1;floor<4;floor++)for(let i=0;i<10;i++){
                if((i+floor)%3)continue;
                const x=hotel+Math.round(28.8*(i+.5)),y=base-28-floor*24;
                a.ell(x,y+6,11,10,'#f9a64320').r(x-4,y+1,8,8,'#f9b155b3')
                 .r(x-4,y+1,2,8,'#df6d3e').hl(x-3,y+1,7,'#ffde8c').vl(x,y+1,8,'#674b39');
            }
        }
        // Safety beacons on the terminal buildings, far above the yard.
        if(Math.sin(t*2.1)>-.35){
            glow(44*TILE-7,42*TILE-41,true);
            glow(29*TILE-9,42*TILE-47,true);
        }
        g.restore();
    }
    return {ground,draw};
})();
