// Cairo and Alexandria, detail at the scale of the painted world. Make each
// address recognisable from its silhouette and from its work. Paint only
// on the existing surfaces. No actor, target, collision or save ownership.
const CityCraft=(()=>{
    const {floor:F,round:R,sin,cos,PI,abs,max,min}=Math;
    const ink='#241e34',steel='#394866',sea='#246984',tide='#3caca8',foam='#a4edd8',
        shadeBrown='#562e3e',wood='#92523d',copper='#cd7842',ochre='#eca151',gold='#ffcd70',
        ivory='#ffebbc',pearl='#fffbe6',rose='#d64556',blush='#ff9a88',leaf='#417855',
        mint='#8db45c',jade='#245449',plum='#904664',lilac='#ba759f';
    const pools=new Map();
    // Keep only a handful of the detailed plates in memory while travelling.
    // The cache contains static art. The moving light, clock hands, trains,
    // boats and fabric come from the local clock after placement.
    function stamp(g,key,x,y,w,h,ox,oy,paint){
        let plate=pools.get(key);
        if(plate)pools.delete(key);
        else{
            const [cv,u]=mk(w,h);u.translate(ox,oy);paint(pa(u));
            if(pools.size>=18)pools.delete(pools.keys().next().value);
            plate=cv;
        }
        pools.set(key,plate);
        g.drawImage(plate,R(x)-ox,R(y)-oy);
    }
    function pool(g,x,y,w,h,col,strength=.42){
        if(!DepthFX.level())return;
        g.save();g.translate(x,y);g.scale(w,h);
        g.globalAlpha*=strength*(DepthFX.level()===1?.65:1);
        const gr=g.createRadialGradient(0,0,0,0,0,1);
        gr.addColorStop(0,col);gr.addColorStop(.44,col+'72');gr.addColorStop(1,col+'00');
        g.fillStyle=gr;g.fillRect(-1,-1,2,2);g.restore();
    }
    function diamond(a,x,y,w,h,c){
        a.poly([[x,y-h],[x+w,y],[x,y+h],[x-w,y]],c);
    }
    function relief(a,x,y,w,h,c,edge=ivory){
        a.r(x+1,y+2,w+1,h,'#261c3942').r(x,y,w,h,ink)
         .r(x+1,y+1,w-2,h-2,mix(c,ink,.36)).r(x+1,y+1,w-4,h-4,c)
         .hl(x+1,y+1,w-3,edge).vl(x+1,y+2,h-4,mix(c,edge,.43));
    }
    function slab(a,x,y,w,c=wood){
        a.r(x+1,y+2,w,6,'#20173246').r(x,y,w,5,ink).r(x+1,y+1,w-2,3,c)
         .hl(x+1,y+1,w-2,mix(c,ivory,.65)).hl(x+2,y+3,w-4,mix(c,ink,.4));
    }
    function lantern(a,x,y,c=gold){
        a.r(x-1,y-9,3,19,ink).r(x-4,y-6,9,12,ink).hl(x-5,y+5,11,ochre)
         .hl(x-5,y-6,11,copper).r(x-3,y-5,7,9,mix(c,wood,.36))
         .r(x-2,y-4,5,7,c).vl(x-1,y-4,7,pearl).hl(x-4,y,9,'#49274076').px(x,y+7,ivory);
    }
    function wreath(a,x,y,n,col,seed,drop=2){
        const rnd=rng('bloom'+seed);
        for(let i=0;i<n;i+=5){
            const u=x+i,v=y+R((rnd()-.5)*4);
            a.ell(u+1,v+2,6,5,ink).ell(u,v+1,6,5,jade).ell(u-1,v-1,5,4,leaf)
             .hl(u-3,v-4,4,mint).hl(u-4,v-3,2,mint);
            if(rnd()<.55){
                for(let j=2,d=R(4+rnd()*drop);j<d;j+=3){
                    const k=u+R(sin(j)*2);
                    a.ell(k+1,v+j+2,2,2,jade).ell(k,v+j+1,2,2,leaf).px(k-1,v+j,mint);
                    if(rnd()>.55)a.hl(k,v+j,2,col);
                }
            }
            if(rnd()<.76)a.ell(u+1,v+1,3,3,shadeBrown).ell(u,v,3,2,col)
             .ell(u+2,v+2,2,2,mix(col,plum,.4)).px(u+1,v,gold).hl(u-2,v-2,2,ivory);
        }
    }
    function pot(a,x,y,c,flowers){
        a.ell(x+2,y+1,12,3,'#1b132d70').r(x-7,y-14,15,14,ink).r(x-9,y-15,19,6,ink)
         .r(x-6,y-10,13,9,mix(c,ink,.3)).r(x-5,y-9,9,7,c).vl(x-4,y-8,5,ivory)
         .r(x-8,y-14,17,4,c).hl(x-8,y-14,17,gold).hl(x-6,y-5,12,gold);
        if(flowers)wreath(a,x-6,y-17,15,flowers,x,6);
        else for(let d=-2;d<=2;d++){
            const u=x+d*5,v=y-41+abs(d)*6;
            a.line(x,y-14,u,v,jade).line(x-1,y-14,u-1,v,leaf).line(x-1,y-16,u-3,v+3,mint)
             .line(u-3,v+3,u+2,v,leaf);
        }
    }
    function rosette(a,x,y,w,h,c){
        for(let i=0;i<8;i++){
            const p=i*PI/4,u=R(x+w*cos(p)),v=R(y+h*sin(p));
            diamond(a,u,v,R(w*.57),R(h*.56),c);
            diamond(a,u,v,R(w*.27),R(h*.29),ivory+'88');
        }
        diamond(a,x,y,max(2,R(w*.55)),max(2,R(h*.56)),gold);
    }
    function sail(a,x,y,d,r,c){
        a.line(x,y-r,x+d*7,y,ink).vl(x,y-r,r,wood)
         .poly([[x-1,y-r+2],[x-2,y-5],[x-d*r*.65,y-6]],c)
         .poly([[x-2,y-r+6],[x-2,y-5],[x-d*r*.28,y-7]],mix(c,wood,.25));
        a.poly([[x-r*.66,y-4],[x+r*.66,y-4],[x+r*.42,y],[x-r*.46,y]],ink)
         .hl(x-r*.49,y-3,r,rose);
    }
    function wheel(a,x,y,r,c,t){
        a.ell(x,y,r+1,r+1,ink).ell(x,y,r,r,c).ell(x,y,r-2,r-2,steel);
        for(let j=0;j<8;j++){
            const theta=t+PI*j/4;
            a.line(x,y,x+R(cos(theta)*(r-2)),y+R(sin(theta)*(r-2)),c);
        }
        a.ell(x,y,2,2,ink).px(x,y,gold);
    }
    function pennant(a,x,y,w,h,c,t){
        a.vl(x,y-h-4,h+5,ink).vl(x+1,y-h-3,h+3,ochre).ell(x,y-h-5,1,1,gold);
        for(let j=0;j<w;j++){
            const v=y-h+R(sin(t*1.7+j*.3)*j*.1);
            const n=R((w-j)*.46);a.vl(x+2+j,v,n,c).px(x+2+j,v,ivory);
        }
    }
    function eave(a,x,y,w,h,c,alt=ivory){
        const n=max(4,R(w/8)),d=mix(c,ink,.36);
        a.poly([[x,y+3],[x+w,y+3],[x+w+9,y+h+13],[x+2,y+h+13]],'#25163458');
        for(let i=0;i<n;i++){
            const u=x+R(w*i/n),v=x+R(w*(i+1)/n),b=i%2?alt:c;
            const dx=R((i/n-.5)*8);
            a.poly([[u,y],[v,y],[v+dx+1,y+h],[u+dx,y+h]],b)
             .r(u+dx,y+h,v-u+1,5,d).r(u+dx+1,y+h+1,v-u-1,3,mix(b,ink,.19))
             .hl(u+dx,y+h-1,v-u+1,mix(b,pearl,.4));
        }
        a.hl(x,y,w,ink).hl(x,y+1,w,ivory);
    }
    // The shaded edge of a pilaster continues down to the ground. Its
    // contact shadow falls inside the existing building footprint.
    function pier(a,x,y,h,c,cap=gold){
        a.r(x-5,y-h,15,h+2,'#2a1c3a43').r(x-5,y-h,10,h,ink)
         .r(x-4,y-h,8,h-1,mix(c,ink,.39)).r(x-3,y-h,4,h-1,c)
         .vl(x-3,y-h, h-1,mix(c,ivory,.5)).vl(x+2,y-h,h-2,mix(c,ink,.23));
        slab(a,x-7,y-h,15,c);slab(a,x-7,y-5,15,c);
        for(const v of [y-h+6,y-9])a.hl(x-4,v,8,cap).hl(x-4,v+1,8,shadeBrown);
    }
    function screen(a,x,y,w,h,c,lit=false){
        relief(a,x,y,w,h,c);
        a.r(x+3,y+3,w-6,h-6,lit?'#b16240':ink);
        for(let i=5;i<w-4;i+=4)for(let j=4;j<h-4;j+=4){
            const u=x+i+((j>>2)%2?0:1),v=y+j;
            a.r(u-1,v-1,2,3,lit?gold:mix(c,ivory,.26)).hl(u-2,v,4,lit?ochre:c).px(u,v,lit?pearl:ink);
        }
        slab(a,x-2,y+h-1,w+4,c);
    }
    function threshold(a,r,c,ritual=false){
        const hue=mix(c,ink,.3),width=r*2,y=1;
        a.r(-r,y,width,14,'#1c153152').r(-r+1,y+1,width-2,11,hue+'9c').hl(-r+2,y+2,width-4,ivory+'a4')
         .hl(-r+2,y+10,width-4,ivory+'88');
        for(let i=-r+6;i<r-4;i+=10)diamond(a,i,y+6,3,2,ivory+'73');
        if(ritual)rosette(a,0,20,13,6,hue+'a0');
    }
    function stained(a,x,y,w,h,tint,lit){
        const col=lit?gold:tint;
        a.r(x-w,y-h,w*2,h,ink).ell(x,y-h,w,w,ink)
         .r(x-w+2,y-h,2*w-4,h-2,steel).ell(x,y-h,w-2,w-2,steel);
        for(let i=-w+4;i<=w-4;i+=6){
            const v=R(Math.sqrt((w-2)**2-i*i));
            a.r(x+i-2,y-h-v+2,5,h+v-5,mix(col,i%3?ivory:rose,.35))
             .vl(x+i-2,y-h-v+2,h+v-6,ink);
        }
        a.vl(x,y-h-w+1,h+w,ink).hl(x-w,y-h,2*w,ink).hl(x-w+1,y-7,2*w-2,ink);
        rosette(a,x,y-h,F(w*.46),F(w*.46),tint);
        slab(a,x-w-2,y,2*w+5,wood);
    }
    function rail(a,x,y,w,c){
        a.r(x+1,y-7,w,13,'#1e163b3d').hl(x,y-8,w,ink).hl(x,y-7,w,c)
         .hl(x,y-1,w,ink).hl(x,y,w,ink);
        for(let i=1;i<w;i+=5)a.vl(x+i,y-8,9,ink).hl(x+i-1,y-5,3,ink).px(x+i,y-6,c);
    }
    const cairene={
        villa:[119,'#1f6865',rose],archive:[123,'#354f6e',gold],hotel:[159,plum,gold],gallery:[103,'#166e7a',lilac],
        garage:[83,rose,gold],wedding:[97,'#bd384c',ivory],samira:[119,'#237872',blush],tailor:[86,plum,rose],
        books:[84,'#207777',gold],train:[119,steel,rose],nabil:[119,'#5a4b69',gold],printers:[84,'#315775',gold],
        tomb:[88,wood,ivory],shrine:[88,'#216863',gold],workshop:[88,'#267782',rose],masons:[88,'#97523b',gold],
        dock:[48,sea,ivory],hospital:[131,'#26777b',rose],club:[116,sea,rose],gardens:[67,leaf,blush],
        museum:[115,'#a64144',gold],police:[105,'#374c70',gold],lab:[116,sea,foam],bank:[105,'#356056',gold],
        roof:[111,'#357673',lilac],cafe:[111,'#ae3945',gold],gebali:[112,'#a85c34',lilac],gate:[102,wood,gold],
        library:[89,'#824035',gold],church:[88,'#325e7e',gold],synagogue:[88,'#366560',foam],stalls:[84,plum,gold]
    };
    function cairoFace(a,id,dark){
        const [height,c,d]=cairene[id],both=fn=>{fn(-1);fn(1);};
        const clay=mix(c,copper,.46);
        a.ell(0,1,113,5,'#2515393e');
        if(['villa','archive','gallery','train','nabil','museum','lab','bank','police','hospital','hotel'].includes(id)){
            // Steps, brackets, carved string courses and paired return walls.
            both(s=>{
                const x=s*109;
                pier(a,x,-1,min(101,height-3),mix(c,ivory,.62));
                slab(a,s*77-31,-62,61,c);
                for(let i=0;i<9;i++)a.r(s*77-27+i*6,-58,3,3,shadeBrown).hl(s*77-27+i*6,-58,2,ivory);
                a.r(s*37-3,-42,6,41,'#30203944').vl(s*37-3,-42,40,ivory+'92');
            });
            for(let i=0;i<3;i++)slab(a,-23-i*6,-5+i*3,47+i*12,mix(c,ivory,.62));
        }else if(!['dock','gardens','gate'].includes(id)){
            both(s=>{
                const n=min(81,height-1);
                pier(a,s*107,-1,n,clay);
                a.hl(s*73-31,0,63,shadeBrown).hl(s*73-31,-1,61,gold);
            });
        }
        switch(id){
        case 'villa':
            both(s=>{
                const x=s*81;
                // Trained bougainvillea climbs the sides of the veranda.
                wreath(a,x-27,-108,58,d,x,18);
                for(let i=0;i<5;i++)wreath(a,s*109-5,-98+i*14,10,i%2?blush:d,i,10);
                pot(a,36*s,-1,c,d);
            });
            a.poly([[-34,-7],[34,-7],[41,10],[-41,10]],plum)
                .hl(-40,10,81,gold).hl(-39,8,79,gold);
            for(const s of [-1,1])a.line(30*s,-5,34*s,9,ivory);
            break;
        case 'archive':
            both(s=>{screen(a,s*77-23,-153,47,25,c,dark);rail(a,s*77-24,-122,49,gold);
                for(let j=0;j<2;j++)pier(a,s*(50+j*50),-5,93,'#d9ad82');});
            break;
        case 'gallery':
            both(s=>{const x=s*70;slab(a,x-33,-65,66,c);rail(a,x-29,-61,59,gold);
                pot(a,s*36,0,c);wreath(a,x-22,-60,48,lilac,x,4);});
            for(let i=0;i<3;i++)rosette(a,(i-1)*69,-112,8,6,[c,rose,sea][i]);
            break;
        case 'hotel':
            // A lit valance and two rows of brass canopy supports.
            for(let j=0;j<3;j++){
                const y=-125+j*27;
                for(let i=-3;i<=3;i++){
                    const x=i*29-13;
                    rail(a,x,y,26,gold);
                    if((i+j)%3===0)wreath(a,x+4,y,19,blush,i,3);
                }
            }
            both(s=>{pier(a,42*s,-3,53,c);lantern(a,42*s,-38);});
            eave(a,-44,-66,89,15,c,'#ae4956');
            for(let j=-5;j<=5;j++)a.r(j*8,-46,2,2,pearl);
            break;
        case 'garage':case 'workshop':case 'masons':
            both(s=>{
                const x=s*108;
                a.r(x-4,-69,8,66,steel).vl(x-3,-68,63,gold);
                for(let j=0;j<4;j++){
                    const v=-67+16*j;
                    a.line(x-2,v,x+3,v+14,ink).line(x+3,v,x-2,v+14,ink).r(x-1,v,3,2,ivory);
                }
            });
            slab(a,-111,-90,223,steel);
            if(id==='garage'){
                for(let j=0;j<5;j++)a.r(46+j*10,-82,7,8,j%2?ivory:rose);
                a.r(-95,-69,32,4,ink).hl(-94,-68,30,rose);
                for(const x of [65,83])a.r(x,-104,3,16,ink).vl(x+1,-101,12,ochre);
            }else if(id==='workshop'){
                for(const s of [-1,1])for(let i=0;i<8;i++)diamond(a,s*44+s*i*8,-77,4,5,i%2?foam:tide);
            }else{
                // A block suspended in a timber gantry, chisel cuts below.
                a.r(-107,-142,214,6,ink).hl(-106,-141,212,ochre).r(-106,-139,211,2,wood);
                both(s=>{pier(a,103*s,-86,55,wood);a.line(s*102,-103,s*72,-137,shadeBrown);});
                for(let j=0;j<3;j++)a.vl(-52+14*j,-137,26,ink);
                relief(a,-58,-114,41,14,'#dcc09e');
                for(const x of [-52,-26])a.vl(x,-113,13,wood);
            }
            break;
        case 'wedding':
            both(s=>{for(let j=0;j<4;j++)wreath(a,106*s-5,-79+17*j,14,j%2?d:rose,j,11);
                pot(a,30*s,0,c,d);});
            for(let i=-51;i<=51;i+=8)wreath(a,i,-70+R(6*cos(i*.055)),9,i%3?rose:ivory,i,3);
            break;
        case 'tailor':
            // A shaded cutting room above the shop, and bolts hung to air.
            for(let i=0;i<5;i++){
                const x=-104+i*42;relief(a,x,-110,39,21,c);
                for(let j=0;j<5;j++)a.r(x+4+j*6,-106,5,13,[blush,rose,ivory,sea,lilac][(j+i)%5]);
            }
            slab(a,-109,-91,219,c);
            break;
        case 'books':case 'stalls':case 'printers':
            if(id!=='printers')both(s=>{
                const x=s*97;screen(a,x-12,-134,24,43,c,dark);
                a.line(x,-130,x-26*s,-95,wood).line(x+s,-130,x-25*s,-95,ink);
                if(id==='books')wreath(a,x-9,-92,23,blush,x,6);
            });
            for(const s of [-1,1])lantern(a,s*35,-47);
            if(id==='stalls')both(s=>eave(a,s*72-31,-57,60,9,c,gold));
            if(id==='printers')both(s=>rail(a,s*72-28,-60,56,gold));
            break;
        case 'train':
            both(s=>{
                const x=s*78;
                rail(a,x-25,-71,51,gold);
                eave(a,x-25,-65,52,8,c,'#567480');
                pier(a,s*51,-2,102,'#d0a272');
                lantern(a,s*51,-39);
            });
            break;
        case 'nabil':
            both(s=>{pier(a,s*41,-2,109,'#b97957');screen(a,s*101-9,-118,17,53,c,dark);});
            break;
        case 'dock':case 'club':
            both(s=>{
                const x=s*107; a.r(x-2,-129,5,130,ink).vl(x-1,-128,127,ivory).vl(x,-128,127,wood);
                for(let i=0;i<8;i++)a.r(x-3,-49+i*6,7,3,copper).hl(x-3,-49+i*6,7,ivory);
                a.line(x,-121,53*s,-78,shadeBrown).line(x,-117,53*s,-74,gold);
                if(id==='club')rail(a,x-22-(s>0?18:-18),-65,41,ivory);
            });
            break;
        case 'gardens':
            for(const s of [-1,1]){pier(a,s*106,-4,71,c);wreath(a,s*74-32,-75,68,d,s,20);}
            break;
        case 'police':
            for(let j=-4;j<=4;j++)a.r(48+j*6,-113,4,6,j%2?c:ivory);
            both(s=>{screen(a,101*s-7,-103,14,44,c,false);lantern(a,s*38,-25);});break;
        case 'bank':
            both(s=>{
                for(let j=0;j<2;j++)pier(a,s*(44+j*31),-1,106,'#ebc097');
                rail(a,76*s-28,-59,57,gold);
            });
            break;
        case 'museum':
            both(s=>{
                const x=s*44;
                pier(a,x,-3,104,'#edb087');
                a.r(x-5,-83,11,48,c).hl(x-5,-81,11,gold);
                rosette(a,x,-61,4,6,gold);
                diamond(a,x,-35,6,7,c);
            });break;
        case 'lab':case 'hospital':
            both(s=>{
                const x=s*103;
                a.r(x-3,-height,6,height-61,c).vl(x-2,-height,height-61,foam);
                a.line(x,-91,x-15*s,-67,ink);
                if(id==='hospital')wreath(a,s*74-27,-60,56,pearl,s,2);
            });
            if(id==='lab')for(let j=0;j<3;j++)a.r(14+j*28,-142,23,21,steel).r(16+j*28,-140,18,16,sea).hl(16+j*28,-139,18,foam);
            else eave(a,-36,-58,72,12,c,'#349698');
            break;
        case 'samira':case 'roof':case 'gebali':case 'cafe':
            both(s=>{
                const x=98*s;
                rail(a,x-10,-62,21,ochre);
                if(id!=='roof')screen(a,x-10,-104,21,39,id==='cafe'?wood:c,dark);
                if(id!=='gebali')wreath(a,x-7,-61,18,d,s,12);
                if(id==='cafe'||id==='samira')pot(a,s*103,0,c);
            });
            if(id==='cafe'||id==='samira'){
                const y=id==='cafe'?-118:-110;
                for(let i=-3;i<=3;i++){
                    const x=i*28,v=y+R(cos(i*.85)*8);a.vl(x,v,14+abs(i)*3,ink);
                    lantern(a,x,v+14+abs(i)*3,i%2?gold:blush);
                }
            }
            if(id==='gebali')for(const x of [-37,37])pier(a,x,0,109,'#ac6943');
            break;
        case 'gate':
            both(s=>{
                for(const j of [-1,1]){
                    pier(a,s*76+j*30,-2,99,'#d2aa80');
                    lantern(a,s*76+j*21,-45);
                }
            });
            break;
        case 'church':case 'library':case 'synagogue':case 'shrine':case 'tomb':
            both(s=>{
                const x=104*s;
                pier(a,x,-4,82,mix(c,ivory,.57));
                if(id==='church'||id==='library')stained(a,75*s,-17,12,25,id==='church'?sea:rose,dark);
                if(id==='tomb'||id==='shrine')pot(a,99*s,0,clay,id==='shrine'?blush:null);
                if(id==='synagogue')screen(a,s*74-19,-72,38,22,c,dark);
                for(let j=0;j<7;j++)diamond(a,s*51+s*j*8,-8,4,3,j%2?c:ochre);
            });break;
        }
        if(id!=='villa')threshold(a,id==='gate'?38:23,c,['wedding','church','shrine','synagogue','museum'].includes(id));
    }
    function cairo(g,p,x,y,t,hour){
        if(!cairene[p.id]||x< -137||x>Game.VW+137||y< -19||y>Game.VH+173)return;
        const id=p.id,dark=hour<6||hour>=18;
        stamp(g,'c/'+id+dark,x,y,274,209,137,172,a=>cairoFace(a,id,dark));
        const a=pa(g);
        g.save();g.translate(R(x),R(y));
        if(Game.set.motion)t=0;
        if(id==='dock'||id==='club')for(const s of [-1,1])pennant(a,107*s,-128,19,14,s>0?rose:gold,t+s);
        if(id==='garage'||id==='hospital'||id==='lab'){
            const top=cairene[id][0];
            if(id==='garage'){
                // A wheel turns on the workshop's sign.
                wheel(a,74,-104,12,gold,t*.88);
            }else for(let j=0;j<3;j++){
                const x=-82+24*j,v=-top-24;
                a.ell(x,v,5,5,steel);
                for(let i=0;i<4;i++){
                    const q=t*2.7+PI*i/2;
                    a.line(x,v,x+R(4*cos(q)),v+R(4*sin(q)),tide);
                }
                a.px(x,v,pearl);
            }
        }
        if(id==='cafe'||id==='samira'){
            const v=id==='cafe'?-118:-110;
            for(let i=-3;i<=3;i++){
                const u=i*28,w=v+R(cos(i*.85)*8);
                if(i<3)a.line(u,w,u+28,v+R(cos((i+1)*.85)*8),ink);
                if(dark)pool(g,u,w+14+abs(i)*3,22,19,i%2?gold:blush,.45+.05*sin(t*2+i));
            }
        }
        if(dark){
            pool(g,0,-5,29,10,ochre,.38);
            if(['wedding','hotel','train','gate','villa'].includes(id))for(const s of [-1,1])pool(g,41*s,-38,25,44,gold,.34);
        }
        g.restore();
    }
    // The sign and merchandise are still visible between the brackets.
    // Each shop links the shape of its awning with the tools kept inside.
    const trades={
        florist:'garden',framer:'gallery',violin:'sound',radio:'power',ceramics:'pot',tea:'garden',
        oven:'heat',wheels:'power',reels:'marquee',buttons:'cloth',fruit:'garden',drums:'sound',
        cases:'gallery',canteen:'heat',watches:'power',parcels:'parcel',news:'press',stamps:'press',
        clay:'pot',carver:'gallery',school:'press',reed:'cloth',seeds:'garden',fountain:'pot',
        sails:'sail',nets:'nets',kitchen:'heat',ferry:'sail',oars:'nets',birds:'garden',
        lens:'marquee',records:'sound',lawcopy:'press',sweets:'marquee',film:'marquee',atlas:'parcel',
        brass:'lamp',spice:'heat',textile:'cloth',perfume:'pot',inlay:'gallery',coffee:'heat',
        bindery:'press',glass:'lamp',candles:'lamp',mosaic:'pot',music:'sound',paper:'parcel'
    };
    function merchant(a,p,b,col,dark){
        const k=trades[p.kind],id=p.kind;
        for(const s of [-1,1]){
            const u=s*(b+3),x=R(s*(b+15)/2);
            pier(a,u,-1,58,mix(col,copper,.42));
            a.line(u,-40,s*(b-14),-60,ink).line(u,-38,s*(b-14),-58,gold);
            a.vl(u,-52,13,ink);
            const l=s<0?16-b:18;
            a.r(l,-30,b-33,2,'#ffe3aa62').hl(l,-10,b-34,ivory+'89');
            if(k==='garden'){
                wreath(a,x-12,-60,30,s===1?blush:lilac,u,9);pot(a,u,0,col,rose);
            }else if(k==='lamp'||k==='pot'){
                for(let i=0;i<3;i++){
                    const v=x-11+i*11;
                    if(k==='lamp'){
                        a.vl(v,-82,12,ink);lantern(a,v,-69,[gold,foam,blush][i]);
                    }else stained(a,v,-56,5,10,mix(col,s>0?foam:ivory,.49),dark);
                }
                slab(a,x-17,-59,35,col);
            }else if(k==='nets'||k==='sail'){
                const v=x-13;
                if(k==='sail')sail(a,x,-58,-1,22,ivory);
                else{
                    for(let j=0;j<5;j++){
                        a.line(v+j*4,-73,v+j*4+11,-57,ivory).line(v+j*4,-57,v+j*4+11,-73,gold);
                    }
                    for(const n of [-1,1])a.ell(x+n*12,-72,3,3,ink).ell(x+n*12,-72,2,2,rose);
                }
            }else if(['marquee','power','sound'].includes(k)){
                const x0=x-12;
                relief(a,x0,-72,25,17,col);
                if(k==='power'||id==='records')wheel(a,x,-64,6,gold,.4);
                else if(k==='marquee'){
                    a.r(x-9,-68,19,10,ink);
                    for(let j=0;j<4;j++)a.r(x-8+j*5,-66,3,6,j%2?ivory:blush);
                }else{
                    for(let i=0;i<7;i++)a.r(x-10+i*3,-60-(i*5)%9,2,2+(i*5)%9,ivory);
                }
            }else if(k==='parcel'||k==='press'){
                for(let i=0;i<4;i++){
                    const v=x-14+i*7;
                    a.r(v,-69+i%2,7,11,shadeBrown).r(v+1,-69+i%2,6,10,ivory).hl(v+2,-66+i%2,4,rose).hl(v+2,-64+i%2,4,steel);
                }
                a.hl(x-15,-70,30,ink);
            }else if(k==='heat'){
                a.r(x-8,-79,16,20,ink).r(x-7,-78,14,19,wood);
                for(let j=0;j<5;j++)a.r(x-6,-77+j*4,12,3,copper).vl(x-4+j%2*5,-77+j*4,3,wood);
                slab(a,x-10,-82,21,col);
            }else if(k==='cloth'){
                eave(a,x-17,-67,34,10,col,blush);
                for(let j=0;j<6;j++)a.vl(x-15+j*6,-52,4+j%2,gold);
            }else{
                screen(a,x-15,-72,31,13,col,dark);
            }
            if(k!=='garden')lantern(a,u,-32,dark?gold:foam);
        }
        threshold(a,15,col);
    }
    function shop(g,p,x,y,b,col,t,hour){
        const id=p.kind,k=trades[id],dark=hour<6||hour>=18;
        if(!k)return;
        stamp(g,'s/'+id+dark,x,y,2*b+50,108,b+25,92,a=>merchant(a,p,b,col,dark));
        if(Game.set.motion)t=0;
        const a=pa(g);
        for(const s of [-1,1]){
            const u=x+s*(b+3),v=R(x+s*(b+15)/2);
            if(dark){
                pool(g,u,y-31,23,32,gold,.56);
                pool(g,v,y-20,b*.38,24,id==='film'?rose:gold,.32);
            }
            if(k==='heat')for(let i=0;i<7;i++){
                const f=(t*.38+i/7)%1;
                a.hl(v-4+R(sin(t+f*6)*3),y-83-R(20*f),3+R(f*7),f<.43?'#fff7d382':'#fff7d343');
            }
            if(k==='marquee')for(let j=-1;j<=1;j++)
                a.r(v+j*7,y-70,2,2,sin(t*3+j)>.2?ivory:ochre);
            if(k==='sound'&&id==='records'||k==='power')wheel(a,v,y-64,6,gold,t*(id==='watches'?.12:.65));
        }
    }
    // Shallow work courtyards have room only for stone, tracks and inlay.
    // Draw these before doors, the shade pass, weather, traffic and actors.
    function forecourt(a,id,c,wide){
        const rnd=rng('paving'+id);
        const tradesman=['garage','workshop','printers','masons','boat','survey','depot','bus','market'].includes(id);
        if(tradesman){
            const x=id==='garage'||id==='boat'?-71:69;
            const t=id==='garage'||id==='depot'||id==='bus';
            for(let i=0;i<45;i++){
                const v=R(rnd()*48),u=x+R(rnd()*50-25);
                a.hl(u,v,2+rnd()*6,ink+'29').px(u,v+1,ivory+'68');
            }
            if(t)for(const s of [-1,1])for(let j=0;j<16;j++){
                const u=x+s*18+R(j*j*.03);
                a.line(u,3*j,u+4,3*j+1,ink+'54').hl(u,3*j+1,4,ink+'36');
            }
            else for(let j=1;j<8;j++){
                const u=x+R(sin(j)*8),v=j*6;
                a.ell(u,v,3,2,mix(c,ink,.32)+'39').hl(u-1,v+3,3,ink+'26');
            }
            return;
        }
        if(['tomb','gate','pillar','catacombs','fort','shrine'].includes(id)){
            for(let j=0;j<6;j++){
                const x=j%2?-131:-145;
                for(let i=0;i<10;i++)a.r(x+i*29,j*8,28,7,j%2?'#bf90694e':'#83624c42')
                    .hl(x+i*29,j*8,28,'#f8e1ae74').vl(x+i*29,j*8,7,'#65423d31');
            }
        }else if(['dock','club','yacht','launch'].includes(id)){
            for(let j=0;j<5;j++){
                a.r(-44,j*8,89,7,wood+'8f').hl(-44,j*8,89,ivory+'9e');
                for(const x of [-39,40])a.r(x,j*8+3,2,2,shadeBrown+'88');
                for(let i=0;i<8;i++)a.hl(-42+F(rnd()*73),j*8+1+F(rnd()*5),F(rnd()*12),ink+'30');
            }
        }else{
            const center=['villa','wedding','museum','hotel','gallery','church','mosque','cafe','books','train'].includes(id);
            const w=wide?132:110;
            for(const s of [-1,1]){
                const l=s<0?-w:21;
                a.r(l,5,w-21,23,c+'1f').hl(l,5,w-21,c+'6b').hl(l,7,w-21,c+'60')
                    .hl(l,26,w-21,c+'5d').hl(l,28,w-21,ivory+'b0').vl(s*w,5,23,c+'62');
                for(let j=27;j<w-6;j+=14){
                    const x=s*j;
                    diamond(a,x,16,7,5,c+'75');diamond(a,x,16,5,3,ivory+'9f');diamond(a,x,16,2,2,c+'8a');
                }
            }
            if(center){
                a.r(-19,1,39,43,c+'6c').vl(-18,3,40,ivory+'b2').vl(18,3,40,ivory+'b2');
                rosette(a,0,32,9,6,mix(c,ink,.13)+'ab');
            }
        }
        if(['villa','wedding','gardens','samira','gallery','poet','roof'].includes(id)){
            for(let i=0;i<48;i++){
                const x=(rnd()>.5?1:-1)*(47+F(rnd()*75)),v=F(rnd()**2*48);
                a.hl(x+1,v+1,3,ink+'51').hl(x,v,2,i%3?blush:ivory).px(x+1,v+1,i%2?rose:leaf);
            }
        }
    }
    function paving(g,places,cx,cy,wide=false){
        for(const p of places){
            if(p.x<cx-160||p.x>cx+Game.VW+160||p.y<cy-50||p.y>cy+Game.VH)continue;
            const col=(wide?harbour:cairene)[p.id]?.[1];
            if(col)stamp(g,'p/'+wide+p.id,p.x,p.y,324,54,162,2,a=>forecourt(a,p.id,col,wide));
        }
    }
    function drape(a,x,y,w,h,c,s){
        const q=mix(c,ink,.52),m=mix(c,ivory,.24);
        for(let j=0;j<h;j++){
            const span=R(w*(1-.62*sin(PI*j/h)**1.45)),u=x-(s<0?span:0);
            a.hl(u+2,y+j+3,span+2,ink+'5b').hl(u,y+j,span,q);
            for(let i=0;i<4;i++){
                const k=R(i*span/4);
                a.hl(u+k,y+j,R(span*.18),c).px(u+k+1,y+j,m);
            }
            a.px(u+(s===1?span:0),y+j,gold);
        }
        a.r(x-(s<0?R(w*.44):0),y+R(h*.5),R(w*.44),4,ochre).hl(x-(s<0?R(w*.44):0),y+R(h*.5),R(w*.44),ivory);
    }
    function panels(a,x,y,w,h,n,r,c,kind){
        relief(a,x,y,w,h,c);
        const dw=F((w-6)/n),dh=F((h-6)/r);
        for(let i=0;i<n;i++)for(let j=0;j<r;j++){
            const l=x+3+i*dw,t=y+3+j*dh;
            a.r(l,t,dw-1,dh-1,ink).r(l+1,t+1,dw-3,dh-3,mix(c,ink,.32));
            if(kind==='file'){
                a.r(l+3,t+2,dw-6,dh-5,mix(c,ivory,.12)).r(l+R(dw/2)-4,t+2,7,3,ivory)
                 .hl(l+R(dw/2)-3,t+3,4,wood).hl(l+R(dw/2)-3,t+dh-4,5,gold);
            }else if(kind==='keys'){
                a.hl(l+3,t+2,dw-6,2,ivory);
                if((i*2+j)%5)a.vl(l+4,t+4,5,gold).r(l+3,t+8,4,3,(i+j)%2?rose:tide);
            }else if(kind==='shelf'){
                for(let k=0;k<dw-7;k+=6){
                    const height=dh-7-(i+2*j+k)%4;
                    const z=[rose,copper,foam,gold,tide,lilac][(i+j+k/6)%6];
                    a.r(l+3+k,t+dh-height-2,4,height,z).hl(l+3+k,t+dh-height,4,ivory).hl(l+3+k,t+dh-5,4,wood);
                }
            }else if(kind==='specimen'){
                const u=l+F(dw/2),v=t+dh-2,col=[foam,blush,gold,tide][(i+2*j)%4];
                a.r(u-5,v-13,11,12,ink).r(u-4,v-12,9,11,mix(col,steel,.6))
                 .r(u-4,v-8,9,7,col).vl(u-3,v-12,9,pearl).hl(u-5,v-12,11,gold)
                 .r(u-2,v-6,4,3,ivory);
            }
        }
    }
    function brasswork(a,x,y,c){
        a.vl(x,y-66,58,copper).vl(x+1,y-66,58,ink).ell(x,y-29,4,5,wood).ell(x-1,y-30,3,4,gold);
        for(let i=-2;i<=2;i++){
            const u=x+i*15,v=y-6*abs(i);
            a.line(x,y-12,u,v-10,copper).line(x,y-11,u,v-9,ink).vl(u,v-12,16,wood);
            lantern(a,u,v,c);
        }
    }
    function lightArm(a,x,y,s,col){
        a.r(x-7,y-4,14,6,ink).hl(x-6,y-3,12,gold);
        const u=x+16*s,v=x+41*s;
        for(let k=-1;k<2;k++)a.line(x+k,y-5,u+k,y-36,k===-1?ivory:steel)
            .line(u,y-36+k,v,y-29+k,k===-1?ivory:steel);
        a.ell(u,y-36,4,4,ink).ell(u-1,y-37,2,2,ochre)
         .poly([[v-3,y-32],[v+4,y-32],[v+10,y-22],[v-10,y-22]],ink)
         .poly([[v-2,y-31],[v+3,y-31],[v+8,y-23],[v-8,y-23]],col)
         .hl(v-8,y-23,17,ivory).poly([[v-8,y-22],[v+8,y-22],[v+18,y+7],[v-18,y+7]],'#ffed9944');
    }
    function dryline(a,x,y,w,cloth){
        for(let i=0;i<w;i++)a.px(x+i,y+R(7*sin(i*PI/w)),ink);
        for(let i=8;i<w-20;i+=24){
            const u=x+i,v=y+R(7*sin((i+10)*PI/w)),h=cloth?32+(i*3)%11:22;
            relief(a,u,v,19,h,cloth?[rose,tide,lilac,foam][(i-8)/24%4]:ivory);
            a.r(u+3,v-2,3,6,wood).r(u+14,v-2,3,6,wood);
            if(cloth)for(let j=3;j<=h-3;j+=5)a.hl(u+3,v+j,12,gold+'ac');
            else for(let j=6;j<16;j+=3)a.hl(u+2,v+j,j%6?9:14,j===6?rose:steel);
        }
    }
    function sailRig(a,s,c){
        const x=s===1?403:83;
        for(const d of [-1,1]){
            for(let k=0;k<4;k++)a.line(x-31*d,33+k,x+31*d,85+k,k===0||k===3?ink:wood);
            a.line(x-31*d,33,x+31*d,85,ivory);
            a.poly([[x-38*d,26],[x-35*d,43],[x-26*d,48],[x-18*d,38]],c);
            a.line(x-31*d,37,x+30*d,85,ivory);
        }
        a.ell(x,59,15,15,ink).ell(x,59,13,13,rose).ell(x,59,9,9,ivory).ell(x,59,6,6,steel);
    }
    // Work extends beyond each display in small ways. Sawdust, scraps and
    // flour are flat wear marks, kept near the feet of the existing counters.
    function traces(a,x,y,kind,id){
        const rnd=rng(id+x);
        if(['power','heat','pot','garden','cloth','nets','sail','parcel','press','gallery'].includes(kind)){
            const c=({power:ink,heat:ivory,pot:copper,garden:mint,cloth:plum,nets:tide,sail:ivory,parcel:ochre,press:steel,gallery:gold})[kind];
            for(let j=0;j<26;j++){
                const u=x+F(rnd()*70-35),v=y+F(rnd()**1.8*34);
                a.ell(u+2,v+1,2,1,ink+'37').hl(u,v,2+F(rnd()*4),c+'a3').px(u,v-1,ivory+'79');
                if(kind==='garden')a.hl(u+1,v-1,2,j%2?blush:rose);
            }
            if(kind==='power'||kind==='nets'){
                for(let j=0;j<3;j++){
                    const u=x+F(rnd()*65-22),v=y+F(rnd()*23);
                    a.ell(u,v,5,4,ink+'ab').ell(u,v,4,3,ochre+'99').ell(u,v,2,2,steel+'bf');
                }
            }
            if(kind==='press'||kind==='parcel'){
                for(let j=0;j<2;j++){
                    const u=x+F(rnd()*36-30),v=y+F(rnd()*19);
                    a.r(u+2,v+2,14,8,ink+'66').r(u,v,14,8,ivory+'ca').hl(u+2,v+2,9,steel).hl(u+2,v+5,5,copper);
                }
            }
        }else if(kind==='marquee'||kind==='lamp'){
            const colors=id==='film'?[rose,blush,rose]:[gold,foam,blush];
            for(let j=-3;j<=3;j++){
                const u=x+j*7;
                for(let k=0;k<3;k++)diamond(a,u+(k%2?3:0),y+6*k,3,3,colors[(j+3+k)%3]+'6f');
            }
        }else if(kind==='sound'){
            a.ell(x,y,18,10,ink+'55').ell(x,y,14,8,wood+'93').ell(x,y,10,5,ink+'6c').ell(x,y,6,3,ochre+'a4');
        }
    }
    function localRoom(a,p,dark){
        const k=trades[p.kind],id=p.kind,c=[leaf,rose,steel,wood,sea,plum,copper,'#317482'][F(p.index/6)];
        // A second tier of task lights, matching the cases in the street.
        const x=p.index%2?388:92;
        for(const s of [1,-1]){
            const u=s<0?437:43;
            if(k==='garden'||id==='tea'){
                wreath(a,u-10,54,27,s===1?rose:ivory,p.index+s,23);
                pot(a,u,117,c,id==='seeds'?blush:null);
            }else if(k==='lamp'||k==='marquee'||k==='sound'){
                drape(a,u+(s<0?11:-11),6,26,95,id==='film'?shadeBrown:c,s);
                lantern(a,u,72,id==='film'?rose:gold);
            }else if(['heat','power','pot'].includes(k)){
                a.r(u-6,15,12,82,ink).r(u-5,16,9,81,mix(c,ink,.35)).vl(u-4,17,78,ochre);
                for(let i=0;i<4;i++)slab(a,u-9,22+i*22,18,copper);
            }else if(k==='nets'||k==='sail'){
                for(let i=0;i<5;i++)a.ell(u,55+i*5,9,7,wood).ell(u,55+i*5,8,6,gold).ell(u,55+i*5,6,4,wood);
            }else pier(a,u,103,81,mix(c,ivory,.5));
        }
        if(k==='power'||k==='gallery'||k==='press'){
            lightArm(a,x+(x===92?-42:42),143,x===92?1:-1,c);
        }
        if(k==='cloth'||id==='sails')dryline(a,x-49,52,98,true);
        if(k==='heat'&&id!=='spice')for(let i=0;i<3;i++)lantern(a,x-29+i*29,81,i===1?blush:gold);
        traces(a,x,194,k,id);
        const l=x===92?388:92;
        a.r(l-39,188,78,3,ink+'64').hl(l-36,191,72,c+'a0');
        for(let j=-3;j<=3;j++)diamond(a,l+10*j,194,4,2,mix(c,ivory,.34)+'cd');

    }
    function cairoInterior(a,id,dark){
        const [h,c,d]=cairene[id];
        const ends=fn=>{fn(82,1);fn(398,-1);};
        const formal=['villa','bank','police','nabil','gallery','hotel','museum','archive','synagogue','library','church','shrine','tomb'];
        if(formal.includes(id)){
            for(const x of [28,148,332,452])pier(a,x,98,89,mix(c,ivory,.54));
            for(const x of [29,333])slab(a,x,92,120,c);
            for(const x of [140,340])for(let y=124;y<245;y+=14)diamond(a,x,y,3,5,c+'95');
        }
        switch(id){
        case 'villa':case 'gallery':
            ends((x,s)=>{
                drape(a,x-48,5,35,89,c,1);drape(a,x+48,5,35,89,c,-1);
                if(id==='gallery'){
                    relief(a,x-31,31,62,50,copper);
                    a.r(x-27,35,54,39,s===1?'#be6052':sea).ell(x+11*s,45,8,8,gold)
                     .r(x-27,64,54,10,s===1?sea:steel);
                    for(let j=0;j<6;j++){
                        const u=x-24+j*8,v=56+j%3*3;
                        a.r(u,v,8,65-v,wood).ell(u+4,v,4,4,s===1?c:ochre).r(u+3,v+1,2,4,ivory);
                    }
                }else wreath(a,x-31,86,66,s===1?blush:rose,x,9);
            });
            brasswork(a,240,53,id==='villa'?gold:foam);
            break;
        case 'hotel':case 'bank':case 'archive':
            ends(x=>{
                panels(a,x-46,23,92,64,id==='hotel'?7:id==='bank'?4:5,id==='hotel'?4:5,c,id==='hotel'?'keys':'file');
                slab(a,x-48,83,97,wood);
                if(id==='bank')rail(a,x-47,92,94,gold);
            });
            if(id==='hotel'){
                for(const x of [154,328])drape(a,x,8,30,82,plum,x<240?1:-1);
            }
            if(id==='archive')lightArm(a,47,145,1,leaf);
            break;
        case 'train':
            ends(x=>{
                relief(a,x-49,43,99,38,steel);
                for(let j=0;j<4;j++)for(let k=0;k<10;k++){
                    const u=x-44+k*9,v=47+j*8;
                    a.r(u,v,8,7,ink).hl(u+2,v+2,k%3?4:3,k>6?gold:ivory).hl(u+2,v+4,k%2?3:4,k>6?copper:ivory);
                }
                a.hl(x-42,82,85,ivory);
            });
            for(const x of [166,314]){
                a.vl(x,0,68,steel).vl(x+1,0,65,ivory);lantern(a,x,62,foam);
            }
            // Identical blue ribbons on the two cases in the observation.
            for(const x of [83,380])a.r(x-4,132,9,6,sea).hl(x-4,132,9,foam).vl(x,138,7,foam);
            break;
        case 'police':
            ends(x=>{
                relief(a,x-46,32,93,53,wood);
                for(let j=0;j<8;j++){
                    const u=x-41+j%4*21,v=37+F(j/4)*22;
                    a.r(u,v,16,19,ivory).r(u+2,v+2,12,11,steel).ell(u+8,v+6,3,3,ochre)
                     .hl(u+2,v+15,11,wood).px(u+8,v,rose);
                }
            });break;
        case 'lab':case 'hospital':
            ends((x,s)=>{
                panels(a,x-47,37,94,55,5,2,id==='lab'?steel:sea,'specimen');
                if(id==='lab')lightArm(a,x-s*34,145,s,sea);
                else drape(a,x-s*53,12,33,84,tide,s);
            });
            if(id==='hospital'){
                for(const x of [174,307]){
                    a.r(x-15,48,31,30,ivory).ell(x,63,12,12,rose).ell(x+4,63,10,10,ivory);
                }
            }break;
        case 'tailor':case 'printers':
            ends(x=>dryline(a,x-50,37,104,id==='tailor'));
            traces(a,366,195,id==='tailor'?'cloth':'press',id);break;
        case 'nabil':case 'books':case 'library':case 'stalls':
            ends(x=>{
                if(id!=='library')panels(a,x-47,id==='stalls'?48:30,94,id==='stalls'?46:60,3,id==='stalls'?2:3,c,'shelf');
                if(id==='books'||id==='stalls')eave(a,x-51,19,103,24,c);
                if(id==='library'||id==='nabil')lantern(a,x-27,53);
            });
            if(id==='library')lightArm(a,433,145,-1,leaf);
            if(id==='books')traces(a,395,194,'press',id);
            break;
        case 'tomb':case 'shrine':case 'synagogue':case 'church':
            ends((x,s)=>{
                if(id==='tomb'||id==='shrine'){
                    screen(a,x-40,34,80,51,c,dark);
                    for(let j=-1;j<=1;j++){
                        const u=x+j*21;
                        a.ell(u,78,10,14,ink).ell(u,78,9,13,j?wood:copper).r(u-5,61,11,14,copper)
                         .hl(u-6,61,13,gold).hl(u-8,74,17,ivory).hl(u-8,78,17,plum).vl(u-5,69,5,ivory);
                    }
                    if(id==='shrine')wreath(a,x-39,85,82,rose,x,8);
                }else{
                    for(let j=-1;j<=1;j++)stained(a,x+j*30,85,13,j===0?39:30,j?sea:id==='church'?rose:tide,dark);
                    for(let k=0;k<3;k++){
                        const u=x+s*34+k*s*23,v=114+k*11;
                        diamond(a,u,v,11,7,[blush,foam,gold][k]+'70');
                    }
                }
            });break;
        case 'cafe':case 'samira':case 'gebali':
            ends(x=>{screen(a,x-48,35,97,52,wood,dark);lantern(a,x-22,65,blush);lantern(a,x+22,65,gold);});
            if(id!=='gebali')brasswork(a,240,64,gold);
            else{drape(a,154,2,30,96,c,1);drape(a,326,2,30,96,c,-1);}
            break;
        case 'wedding':case 'gardens':case 'museum':
            for(const x of [61,419]){
                pier(a,x,99,92,mix(c,ivory,.6));
                if(id==='museum'){
                    a.r(x-13,6,26,70,rose).hl(x-12,68,24,gold);
                    diamond(a,x,75,13,10,rose);rosette(a,x,54,6,8,gold);
                }else for(let j=0;j<4;j++)wreath(a,x-8,27+j*17,19,j%2?rose:blush,j,12);
            }
            if(id==='wedding'){
                for(let j=0;j<11;j++){
                    const x=60+j*36,y=10+R(27*sin(PI*j/10));
                    wreath(a,x-15,y,36,j%2?ivory:rose,j,7);lantern(a,x,y+15,j%2?gold:blush);
                }
                a.r(199,105,82,154,rose+'5a').vl(200,106,154,gold).vl(280,106,154,gold);
                for(let i=0;i<57;i++){
                    const x=193+F(94*((i*71)%107)/107),y=107+i*23%146;
                    a.hl(x,y,3,i%2?blush:ivory).px(x+2,y+1,rose);
                }
            }else if(id==='gardens'){
                for(const x of [134,346])for(let j=-1;j<=1;j++)pot(a,x+j*22,103,j?wood:c,j?blush:null);
                traces(a,74,191,'garden',id);
            }else{
                for(let i=0;i<4;i++)a.r(183+i*5,92+i*3,115-i*10,3,ochre).hl(183+i*5,92+i*3,115-10*i,ivory);
            }break;
        case 'garage':case 'workshop':case 'masons':
            for(const x of [44,141,339,436]){
                pier(a,x,101,94,wood);
                a.r(x-6,57,12,41,steel).vl(x-4,57,39,ochre);
                for(let j=0;j<4;j++)a.line(x-4,57+j*10,x+4,64+j*10,gold);
            }
            ends(x=>{
                relief(a,x-34,38,69,53,wood);
                if(id==='masons')for(let j=-1;j<=1;j++){
                    const u=x+j*19;
                    a.r(u-8,46,17,37,ink).r(u-7,47,15,33,'#b98a62').ell(u,61,6,9,'#e3c699')
                     .hl(u-4,59,8,wood).vl(u,61,3,copper).hl(u-2,66,4,wood);
                }
                else if(id==='workshop')for(let j=-2;j<=2;j++)for(let k=0;k<3;k++){
                    const u=x+j*12,v=50+k*15;
                    diamond(a,u,v,7,8,(j+k)%2?foam:ivory);
                    diamond(a,u,v,4,5,(j+k)%2?sea:tide);
                }
                else for(let j=0;j<6;j++){
                    const u=x-25+j*10,v=47+j%3*3;
                    a.r(u,v,4,24,steel).hl(u,v,4,ivory).r(u-2,v+18,8,11,j%2?rose:gold)
                     .vl(u,v+19,9,ivory).ell(u+2,v-1,4,4,ink).ell(u+2,v-1,3,3,foam).ell(u+2,v-1,2,2,steel);
                }
            });
            traces(a,90,194,id==='garage'?'power':'pot',id);break;
        case 'dock':case 'club':
            for(const x of [30,146,334,450]){
                a.r(x-4,28,9,76,ink).r(x-3,30,6,70,wood).vl(x-2,31,69,ochre);
                for(let j=0;j<4;j++)a.hl(x-5,72+j*4,11,ivory);
            }
            if(id==='club')for(const s of [-1,1])sailRig(a,s,rose);
            else for(const x of [67,426])lantern(a,x,74);
            traces(a,387,195,'nets',id);break;
        case 'gate':case 'roof':
            if(id==='roof'){
                dryline(a,303,22,133,true);
                pot(a,44,106,wood,blush);pot(a,74,106,c);pot(a,438,107,wood);
            }else for(const s of [-1,1]){
                const x=240+154*s;
                pier(a,x,104,74,'#d2ac79');
                for(let j=-2;j<=2;j++)a.r(x+j*21-7,71,15,24,shadeBrown).r(x+j*21-6,72,13,23,'#ce9f72').hl(x+j*21-6,72,12,ivory);
                slab(a,x-50,96,101,'#ad7656');
            }
            break;
        }
    }
    function insideCairo(g,c,hour,local){
        const id=c.room,dark=hour<6||hour>=18,t=Game.set.motion?0:c.t;
        if(!local&&!cairene[id])return;
        stamp(g,'i/'+id+dark,0,0,480,262,0,0,a=>{
            if(local)localRoom(a,local,dark);
            else cairoInterior(a,id,dark);
            if(dark){
                a.g.globalCompositeOperation='source-atop';
                a.r(0,0,480,262,id==='local_film'?'#74132f55':'#11143947');
                a.g.globalCompositeOperation='source-over';
            }
        });
        if(local){
            const x=local.index%2?388:92,k=trades[local.kind];
            if(k==='power'||k==='gallery'||k==='press')pool(g,x,137,43,45,gold,.29);
            if(k==='garden'||k==='heat')pool(g,x,147,62,40,local.kind==='oven'?ochre:gold,.14+.06*sin(t*2));
            if(k==='lamp'||k==='marquee'||k==='sound')for(const x of [43,437])pool(g,x,70,36,72,local.kind==='film'?rose:gold,.29);
            return;
        }
        const a=pa(g);
        if(id==='garage'||id==='workshop'){
            // The wall drive turns behind the two work benches.
            a.r(140,39,200,6,ink).r(141,40,198,3,wood).hl(141,40,198,ochre);
            for(const x of [161,320])wheel(a,x,42,13,gold,-t*.91);
            a.hl(161,28,160,ink).hl(161,56,160,ink);
            for(let j=0;j<5;j++)a.hl(162+R((t*13+j*29)%152),28,4,ivory);
        }
        if(id==='dock'||id==='club'){
            const u=185+R((t*7)%116),v=75+R(sin(t));
            sail(a,u,v,1,25,ivory);
            for(let i=0;i<6;i++)a.hl(u-13+i*5+R(sin(t*3+i)*4),v+4+i%3*3,5,foam+'aa');
        }
        if(id==='gate')for(const x of [86,394])pennant(a,x,43,24,39,rose,t);
        if(id==='cafe'||id==='samira'||id==='villa'||id==='gallery'){
            for(const x of [75,405])pool(g,x,59,64,68,gold,.24);
            pool(g,240,53,70,75,ochre,.41+.05*sin(t*1.9));
        }
        if(id==='wedding')for(let j=0;j<6;j++)pool(g,60+72*j,26+28*sin(PI*j/5),36,42,gold,.42+.05*sin(t*2+j));
        if(id==='lab'||id==='hospital')for(const x of [85,395])pool(g,x,93,92,88,foam,.28);
    }
    // Small touches on the ordinary residential blocks between landmarks.
    // Keep them within the silhouette recorded by the terrace painter so
    // the terraces continue to cast a single shadow and fade as a unit.
    function terrace(a,w,style,seed,roof,foot,wall,trim){
        const n=seed%11;
        if(foot-roof<61||w<92)return;
        const left=seed%2===0,x=left?8:w-12;
        if(['zamalek','river'].includes(style)&&n<7){
            const b=left?15:w-56;
            rail(a,b,roof+12,39,trim);
            wreath(a,b+4,roof+9,32,style==='river'?ivory:blush,seed,9);
        }else if((style==='downtown'||style==='station')&&n<6){
            const y=roof+3;
            a.r(x-3,y,7,foot-y-3,'#23183536').r(x-2,y,4,foot-y-3,ink).vl(x-1,y,foot-y-3,trim)
             .vl(x,y,foot-y-3,mix(wall,ivory,.3));
            for(let j=y+5;j<foot-5;j+=22)a.r(x-3,j,6,3,ink).hl(x-3,j,6,ochre);
        }else if(style==='dead'&&n<6){
            for(let j=13;j<w-10;j+=14){
                diamond(a,j,roof+10,6,4,trim);diamond(a,j,roof+10,3,2,wall);
            }
        }else if(style==='shubra'&&n<5){
            for(let i=0;i<4;i++){
                const v=foot-i*13-23;wreath(a,x-3,v,8,i%2?rose:blush,seed+i,11);
            }
        }else if(['khan','coptic'].includes(style)&&n<6){
            for(const u of [7,w-12]){
                a.vl(u,roof+4,18,ink);lantern(a,u,roof+22,style==='khan'?gold:foam);
            }
        }
    }
    const harbour={
        fort:[145,'#a76c46',gold],yacht:[134,sea,rose],launch:[109,'#226d83',gold],boat:[102,sea,blush],
        hotel:[153,plum,ivory],survey:[102,'#2c7877',foam],books:[87,steel,tide],cafe:[104,sea,blush],
        catacombs:[85,'#844739',ochre],market:[95,sea,rose],pillar:[98,wood,ivory],mosque:[95,'#267777',gold],
        train:[115,'#2d707c',gold],depot:[110,steel,ochre],poet:[146,sea,blush],bus:[98,'#a15336',gold]
    };
    function rings(a,x,y,c){
        a.ell(x+1,y+2,11,11,ink).ell(x,y,10,10,c).ell(x,y,6,6,ink).ell(x,y,5,5,steel);
        for(const s of [-1,1])a.r(x-2,y+8*s-1,5,3,ivory).r(x+8*s-1,y-2,3,5,ivory);
    }
    function rope(a,x,v,w,drop,c,flags){
        for(let i=0;i<w;i++){
            const y=v+R(sin(PI*i/w)*drop);
            a.px(x+i,y+1,ink).px(x+i,y,c);
            if(flags&&i%13===2){
                a.poly([[x+i,y+1],[x+i+10,y+2],[x+i+4,y+14]],ink)
                 .poly([[x+i,y+1],[x+i+9,y+2],[x+i+4,y+11]],flags[F(i/13)%flags.length]);
            }
        }
    }
    function broadside(a,x,y,r){
        a.r(x-5,y-42,11,43,ink).r(x-4,y-41,9,40,wood).vl(x-3,y-41,39,copper);
        for(let j=0;j<6;j++)a.r(x-6,y-31+4*j,13,4,shadeBrown).hl(x-6,y-31+4*j,13,ivory).hl(x-6,y-30+4*j,13,ochre);
        if(r)rings(a,x,y-20,rose);
    }
    function alexFace(a,id,dark){
        const [h,c,d]=harbour[id],both=fn=>{fn(-1);fn(1);};
        a.ell(0,-1,143,6,ink+'3d');
        if(['hotel','cafe','poet','train','boat','market','launch','survey','bus','depot'].includes(id)){
            both(s=>{
                const x=s*143;
                pier(a,x,-2,h-2,mix(c,ivory,.48));
                for(let j=0;j<3;j++)slab(a,x-7,-h+8+j*4,15,c);
            });
        }
        switch(id){
        case 'fort':
            both(s=>{
                const x=s*110;
                // Recessed archer slits. Vary the courses across the towers.
                for(let j=0;j<7;j++)for(let i=0;i<6;i++){
                    const u=x-34+i*11+j%2*4,v=-111+j*14;
                    a.hl(u,v,10,'#6437483f').vl(u,v-6,7,'#6437483f').hl(u+1,v+1,9,'#fff4d44a');
                }
                for(const j of [-1,1])pier(a,x+32*j,-8,118,'#d1a671');
                for(const v of [-81,-39]){
                    a.r(x-4,v,8,21,'#73432f').r(x-2,v+1,4,20,ink).vl(x+2,v+1,20,ivory);
                }
                a.r(x-13,-143,26,43,c).r(x-11,-141,22,40,rose);
                diamond(a,x,-100,13,10,rose);rosette(a,x,-117,5,7,ivory);
                lantern(a,43*s,-41);
            });break;
        case 'yacht':
            both(s=>{
                const x=s*134;
                broadside(a,x,0,true);rope(a,s>0?55:-134,-28,79,10,ivory);
                a.vl(x,-162,56,ink).vl(x+1,-161,55,ivory).line(x,-159,s*81,-113,ink);
                rope(a,s>0?42:-134,-130,92,19,ivory,[rose,foam,gold,sea]);
                rail(a,s*95-28,-87,56,ivory);
            });break;
        case 'launch':
            both(s=>{
                const x=101*s;
                // Enamel trim frames the two shipping windows. Leave Dina's
                // handwritten copy at the lower left completely exposed.
                eave(a,x-33,-95,67,18,c,ivory);rail(a,x-33,-75,66,gold);
                pier(a,s*58,-2,129,sea);
                lantern(a,s*54,-51);
                broadside(a,s*145,0,false);
                for(let j=-1;j<=1;j++)diamond(a,x+j*15,-100,6,4,j?c:gold);
                rope(a,s>0?60:-136,-115,76,11,ivory,[rose,ivory,steel]);
                a.r(s*136-2,-129,4,47,ink).vl(s*136-1,-128,43,gold);
            });break;
        case 'boat':
            both(s=>{broadside(a,s*145,0);rail(a,s*92-39,-86,78,gold);});
            a.r(61,-131,81,6,ink).hl(61,-131,81,gold).vl(135,-129,41,ink)
             .line(135,-127,107,-99,ink).line(134,-128,106,-100,copper);
            a.vl(71,-125,46,ink).vl(72,-125,46,ivory).ell(72,-80,6,9,ink).ell(72,-81,5,7,ochre).hl(67,-80,10,ivory);
            rings(a,-135,-30,rose);
            break;
        case 'hotel':
            for(let j=0;j<3;j++){
                for(const s of [-1,1]){
                    const y=-119+41*j,x=95*s;
                    eave(a,x-44,y,89,8,c,j===1?'#964753':'#a95b55');
                    if(j>0)wreath(a,x-33,y+14,63,blush,x+j,6);
                }
            }
            both(s=>{pier(a,42*s,-1,82,'#ecc58b');lantern(a,s*42,-40);});
            eave(a,-36,-62,72,12,rose,c);
            for(let j=-4;j<=4;j++)a.r(j*8,-45,2,2,ivory);break;
        case 'survey':
            both(s=>{
                const x=s*93;
                a.r(x-37,-35,73,4,c).hl(x-37,-35,73,foam);
                rail(a,x-38,-34,75,ivory);
                for(let i=-1;i<=1;i++)a.r(x-4+i*15,-26,8,8,ink).r(x-3+i*15,-25,6,6,i?foam:rose);
            });
            a.r(-123,-143,4,48,ink).hl(-121,-142,28,ivory).line(-122,-118,-94,-140,wood);
            a.vl(-97,-141,34,ink);wheel(a,-97,-105,8,gold,.73);
            break;
        case 'books':
            // The tilted roof carries a row of glazed triangular skylights.
            for(let j=0;j<9;j++){
                const x=-111+j*26,v=-113-R(x*.365);
                a.poly([[x,v],[x+24,v-10],[x+21,v-3]],foam+'bf')
                 .line(x,v,x+24,v-10,'#fffcccbc').line(x+21,v-3,x+21,v-9,steel);
            }
            for(const s of [-1,1]){
                pier(a,s*67,-3,66,sea);
                lantern(a,s*67,-40);
                pot(a,s*107,0,c);
            }
            break;
        case 'cafe':
            both(s=>{
                const x=s*95;
                eave(a,x-40,-90,80,18,c,ivory);rail(a,x-36,-63,72,gold);
                wreath(a,x-32,-62,67,d,x,13);
                pot(a,s*133,0,sea,blush);lantern(a,47*s,-39);
            });
            rope(a,-114,-133,216,14,wood,[rose,gold,foam,ivory]);break;
        case 'catacombs':
            both(s=>{
                const x=s*112;
                pier(a,x,-1,84,'#ca8d6d');
                slab(a,x-19,-83,39,wood);
                for(let j=0;j<4;j++)a.hl(x-8,-66+17*j,15,copper).hl(x-7,-65+17*j,12,ivory);
                lantern(a,s*52,-29);
                wreath(a,s*126-17,-15,31,leaf,x,3);
            });
            for(let j=-8;j<=8;j++)diamond(a,j*7,-106,3,4,j%2?copper:c);
            break;
        case 'market':
            // Net lofts over the auction stalls. The traded goods and prices
            // occupy the bottom third of each opening.
            both(s=>{
                const x=s*90;
                for(let j=0;j<11;j++){
                    const u=x-44+j*8;
                    a.line(u,-70,u+14,-43,ivory+'b0').line(u+14,-70,u,-43,foam+'ac');
                }
                eave(a,x-47,-89,95,14,c,'#378f86');
                for(let j=-2;j<=2;j++)a.ell(x+j*17,-66,3,4,ink).ell(x+j*17,-67,2,3,j%2?gold:rose);
            });break;
        case 'pillar':
            both(s=>{
                for(let j=0;j<6;j++){
                    const x=s*(57+14*j);
                    a.hl(x-4,-10,12,'#f8d1999c').hl(x-6,-7,7,shadeBrown+'6c');
                }
                wreath(a,137*s-16,-26,30,mint,s,5);
                lantern(a,s*38,-33);
            });break;
        case 'mosque':
            for(let j=-8;j<=8;j++){
                const x=j*10;
                diamond(a,x,-108,5,6,tide);diamond(a,x,-108,3,4,ivory);a.px(x,-107,sea);
            }
            both(s=>{
                pier(a,s*51,-3,111,'#eac497');
                for(let j=0;j<3;j++)lantern(a,s*(65+j*15),-86+5*j);
                for(let j=0;j<9;j++)diamond(a,s*(55+j*10),-12,4,4,j%2?tide:c);
            });break;
        case 'train':
            both(s=>{
                const x=s*104;
                // Station ironwork is cut away around the central clock face.
                for(const u of [x-36,x+36]){
                    pier(a,u,-4,67,c);
                    a.line(u,-51,x,-69,ink).line(u,-49,x,-67,gold);
                }
                eave(a,x-43,-88,86,14,c,'#236067');
                for(let i=-3;i<=3;i++)a.r(x+11*i,-69,3,3,ivory);
                rail(a,x-39,-97,78,gold);
            });break;
        case 'depot':
            both(s=>{
                for(let i=0;i<7;i++)a.r(s*(48+13*i)-7,-103,12,7,i%2?ochre:ink);
                const x=s*89;
                a.r(x-33,-142,66,5,ink).hl(x-32,-141,63,gold);
                for(const u of [x-28,x+28])a.vl(u,-142,31,ink).vl(u+1,-141,31,copper);
                a.line(x-28,-140,x+27,-114,wood).line(x+28,-140,x-27,-114,wood);
            });break;
        case 'poet':
            both(s=>{
                for(const j of [-1,1]){
                    const x=s*91+j*28;
                    wreath(a,x-14,-86,26,j===1?rose:blush,x,9);
                }
                pier(a,s*37,-2,78,'#efc89a');lantern(a,s*37,-45);
            });
            dryline(a,-125,-155,97,true);break;
        case 'bus':
            both(s=>{
                const x=s*97;
                eave(a,x-40,-102,80,19,c,ivory);
                for(let i=0;i<5;i++)a.r(x-35+i*15,-79,13,5,i%2?gold:steel);
                a.r(s*50-2,-117,4,49,wood).vl(s*50-1,-117,47,gold);
                lantern(a,s*50,-71);
            });break;
        }
    }
    function alex(g,p,t,hour){
        const id=p.id;
        if(!harbour[id])return;
        const a=pa(g),dark=hour>=18||hour<6;
        if(Game.set.motion)t=0;
        stamp(g,'a/'+id+dark,0,0,334,226,167,214,b=>alexFace(b,id,dark));
        if(id==='yacht'||id==='launch'||id==='survey'){
            const h=id==='yacht'?-160:id==='launch'?-126:-142;
            if(id!=='survey')pennant(a,134,h,19,22,rose,t);
            pennant(a,id==='survey'?-122:-134,h,19,22,foam,t+.73);
        }
        if(id==='books'){
            const q=(t*.11)%1;
            if(q<.7){
                const u=-98+R(212*q/.7),v=-117-R(u*.365);
                a.line(u-7,v+4,u+7,v-2,pearl).vl(u,v-3,7,pearl);
            }
        }
        if(id==='depot'){
            for(const s of [-1,1])for(let j=-1;j<=1;j++){
                const u=s*89+j*16;
                a.ell(u,-129,5,5,ink).ell(u,-129,3,3,j===F(hour/2)%3-1?foam:rose).px(u-1,-130,ivory);
            }
        }
        if(dark){
            for(const s of [-1,1]){
                const x=s*(id==='catacombs'||id==='pillar'?42:101);
                pool(g,x,-24,56,46,id==='books'||id==='survey'?foam:gold,.21);
            }
        }
    }
    function alexRoom(a,id,light){
        const [h,col,d]=harbour[id],dark=light===2;
        const both=fn=>{fn(-1);fn(1);};
        switch(id){
        case 'fort':
            // A viewing scope on one of the existing crenellations.
            for(const x of [98,167,313,382])pier(a,x,104,64,'#d6a66c');
            for(const x of [40,440]){
                a.r(x-6,42,13,44,rose).hl(x-6,42,13,gold);
                diamond(a,x,86,7,8,rose);rosette(a,x,63,4,5,ivory);
            }
            a.r(204,53,5,32,wood).vl(205,53,30,ivory).hl(197,83,19,ink);
            for(let i=0;i<6;i++)a.line(192,60+i,235,40+i,i===0||i===5?ink:i===1?ivory:ochre);
            a.r(230,39,9,10,ink).r(231,40,7,8,wood).vl(236,40,8,foam);
            break;
        case 'yacht':
            both(s=>{
                const x=240+s*43;
                a.r(x-4,12,9,87,ink).r(x-3,13,6,85,wood).vl(x-2,15,80,ochre);
                for(let j=0;j<5;j++)a.r(x-5,24+15*j,11,4,shadeBrown).hl(x-4,24+15*j,9,gold);
                lantern(a,x,57,foam);
                rope(a,s>0?294:48,85,138,9,ochre);
            });
            rope(a,119,36,242,10,ivory,[rose,gold,tide]);
            break;
        case 'launch':
            // Brass filing trays flank the dispatch clock. The route map,
            // paper and visitor's duplicate remain the active observations.
            for(const x of [30,450]){
                pier(a,x,101,73,wood);
                lantern(a,x,67,foam);
            }
            for(const x of [172,308]){
                a.vl(x,14,76,steel).vl(x+1,16,74,ivory);
                for(const y of [34,70])wheel(a,x,y,6,ochre,.55);
                a.r(x-2,82,6,7,copper);
            }
            lightArm(a,39,145,1,sea);
            for(let i=0;i<3;i++){
                const x=174+i*51;
                a.hl(x,78,43,'#e8fbaa88').hl(x+5,83,31,foam+'8a');
            }
            break;
        case 'boat':
            for(const x of [142,338]){
                a.vl(x-3,15,74,ink).vl(x,21,67,ochre).r(x-9,37,19,10,ink).hl(x-8,38,17,ivory);
                wheel(a,x,41,8,gold,.58);
                a.vl(x+7,41,40,ivory);rings(a,x+7,84,rose);
            }
            for(let i=0;i<11;i++)a.hl(190+i*9,91,8,i%2?rose:ivory);
            traces(a,383,193,'nets',id);
            break;
        case 'hotel':
            drape(a,29,6,31,95,plum,1);drape(a,451,6,31,95,plum,-1);
            both(s=>{
                const x=240+58*s;
                slab(a,x-17,77,35,copper);
                for(let i=-1;i<=1;i++)lantern(a,x+i*11,63+R(cos(i*2)*6),gold);
            });
            for(let v=120;v<249;v+=9)for(const x of [153,328])diamond(a,x,v,5,4,'#eeb66d86');
            break;
        case 'survey':
            // The surveyor's map is repaired with the same black thread as
            // the text describes. Leave survey pins at 207, 230 and 253.
            for(let i=0;i<8;i++){
                const x=172+i*4;
                a.line(x,62,x-2,67,ink).px(x,61,ivory);
            }
            a.hl(170,64,32,ink).line(182,65,182,45,ink).line(183,46,197,58,ink).hl(182,58,15,ink);
            for(const s of [-1,1]){
                const x=240+s*113;
                a.vl(x,16,71,ink).vl(x+1,16,71,gold);
                for(let y=20;y<=85;y+=4)a.hl(x-4,y,y%12?5:8,wood);
            }
            lightArm(a,42,145,1,sea);
            break;
        case 'books':
            for(const s of [-1,1]){
                // Sliding library ladders with runners mounted to the shelves.
                const x=s<0?52:408;
                for(const k of [-11,11])for(let j=0;j<4;j++)a.line(x+k+j,102,x+k+s*19+j,20,j===1?gold:wood);
                for(let j=0;j<7;j++)slab(a,x-10+R(s*j*2.6),94-j*11,22,copper);
            }
            for(const u of [174,305])lantern(a,u,70,foam);
            traces(a,394,198,'press',id);
            break;
        case 'cafe':
            wreath(a,34,56,108,blush,113,13);wreath(a,342,56,108,blush,129,13);
            for(const s of [-1,1])for(let i=-1;i<=1;i++){
                const x=240+s*92+i*10;
                a.vl(x,25,47,ink);
                lantern(a,x,55+i*8,i===0?gold:foam);
            }
            for(const x of [50,429])pot(a,x,99,sea);
            break;
        case 'catacombs':case 'pillar':{
            const deep=id==='catacombs',color=deep?'#7a5655':'#9a5940';
            // Recessed courses and worn edges lead into the existing
            // cutaway. The two sites have different walls and end chambers.
            for(const s of [-1,1]){
                const x=240+s*153;
                if(deep){
                    a.ell(x,101,44,6,'#2a203838');
                    for(let i=-1;i<=1;i+=2){
                        const u=x+34*i;
                        a.r(u-6,26,12,74,ink).r(u-5,29,10,67,'#ad7050')
                         .vl(u-4,29,66,ochre).vl(u+3,28,67,shadeBrown);
                        for(let j=0;j<10;j++)a.r(u-4,31+j*6,8,3,j%2?sea:ivory);
                    }
                }else{
                    for(let i=0;i<9;i++){
                        const y=34+i*7;
                        a.hl(x-38,y,76,ink+'84').hl(x-37,y+1,74,copper+'7e');
                        for(let j=0;j<4;j++)a.vl(x-37+(i%2?9:1)+j*18,y,7,ink+'76');
                    }
                    for(let j=0;j<5;j++){
                        const u=x-29+j*14;
                        a.r(u-5,51,10,18,ink).r(u-4,52,8,13,copper).hl(u-4,53,8,gold)
                         .vl(u+1,59,5,wood);diamond(a,u,57,3,4,steel);
                    }
                }
                for(let j=0;j<6;j++){
                    const u=240+s*(46+j*4),y=68+j*6;
                    a.r(u-8,y,16,6,color).hl(u-8,y,16,ochre).hl(u-7,y+5,14,ink);
                }
            }
            if(deep){
                a.ell(240,70,30,23,'#142139').r(210,69,61,11,'#142139');
                for(let j=0;j<4;j++){
                    const r=26-j*4;
                    a.ell(240,69,r,r,mix(steel,ink,j*.23)).r(240-r,68,r*2+1,11,mix(steel,ink,j*.23));
                }
                for(let j=0;j<6;j++)a.r(232-j*6,65+j*6,17+j*12,6,mix(steel,wood,j/6))
                 .hl(232-j*6,65+j*6,17+j*12,j<4?foam:ochre);
                for(let i=0;i<7;i++)diamond(a,240,142+i*15,i+3,2,foam+'53');
            }else{
                for(let i=0;i<4;i++){
                    const x=198+i*25;
                    a.r(x,64,10,29,shadeBrown).vl(x,64,29,copper);
                    diamond(a,x+5,69,4,6,gold);
                }
                for(let j=0;j<12;j++){
                    const theta=PI*j/6,u=R(240+cos(theta)*62),v=R(180+sin(theta)*36);
                    diamond(a,u,v,6,4,ochre+'89');diamond(a,u,v,3,2,steel+'65');
                }
            }
            break;
        }
        case 'market':
            for(const s of [-1,1]){
                const x=240+153*s;
                eave(a,x-51,23,103,19,sea,ivory);
                for(let i=0;i<7;i++){
                    const u=x-45+i*14;
                    a.vl(u,46,26,ink).ell(u,72,4,8,steel).vl(u-2,67,8,foam).px(u,75,ink);
                }
                slab(a,x-48,81,97,sea);
            }
            traces(a,85,191,'nets',id);break;
        case 'mosque':
            for(const x of [80,400])stained(a,x,80,24,32,tide,dark);
            for(let i=0;i<6;i++){
                const x=151+i*36;
                a.vl(x,15,44,wood);lantern(a,x,56,i%2?gold:foam);
            }
            for(const s of [-1,1])for(let j=0;j<8;j++)diamond(a,240+s*(93+R(5*sin(j*.5))),122+j*16,5,6,gold+'71');
            break;
        case 'train':case 'bus':case 'depot':
            both(s=>{
                const x=240+149*s;
                if(id==='train'){
                    relief(a,x-43,41,86,28,steel);
                    for(let i=0;i<4;i++){
                        a.hl(x-39,47+i*5,11,ivory).hl(x-22,47+i*5,25,ivory);
                        a.hl(x+15,47+i*5,18,i===2?rose:gold);
                    }
                    for(const n of [-1,1])a.vl(x+n*37,13,29,ink);
                }else if(id==='bus'){
                    for(const u of [x-14,x,x+14])a.vl(u,9,46,ink).r(u-5,52,11,22,ink).r(u-4,53,9,20,ivory)
                        .hl(u-4,54,9,rose).hl(u-2,65,5,steel).hl(u-2,68,4,steel);
                }else{
                    a.r(x-11,15,22,81,steel).vl(x-10,15,81,gold);
                    for(let j=0;j<6;j++)a.line(x-7,16+j*13,x+7,27+j*13,ink)
                        .line(x-7,27+j*13,x+7,16+j*13,ochre);
                    slab(a,x-20,95,40,steel);slab(a,x-20,18,40,steel);
                }
            });
            if(id==='depot'){
                for(const x of [148,332])for(let j=0;j<10;j++)a.r(x-4,106+j*15,8,14,ink+'5f').r(x-3,106+j*15,3,13,ivory+'a0');
                traces(a,85,192,'power',id);
            }
            break;
        case 'poet':
            drape(a,167,8,32,90,plum,1);drape(a,313,8,32,90,plum,-1);
            wreath(a,174,84,133,ivory,194,5);
            for(let i=0;i<4;i++){
                const x=58+i*16;
                a.r(x,75-i%2*9,12,9,ivory).hl(x+2,78-i%2*9,7,steel).hl(x+2,81-i%2*9,4,wood);
            }
            lightArm(a,43,148,1,leaf);break;
        }
    }
    function alexAir(g,c,t){
        const id=c.room, a=pa(g),hour=c.time/60%24;
        if(Game.set.motion)t=0;
        if(id==='launch'||id==='boat'||id==='fort'||id==='market'||id==='cafe'||id==='poet'){
            // Boats appear only within the harbour windows.
            const span=id==='cafe'?55:id==='boat'?146:id==='poet'?90:122;
            const x=R(240-span/2+(t*4.5)%(span+40))-20;
            if(x>240-span/2-15&&x<240+span/2+15){
                const y=R(id==='fort'?57+sin(t):71+sin(t));
                g.save();
                g.beginPath();g.rect(240-F(span/2),y-19,span,26);g.clip();
                sail(a,x,y,1,15,hour<6||hour>=18?'#7f90ad':ivory);
                a.hl(x-14,y+2,10,foam+'ad').hl(x-12,y+4+R(sin(t)),6,ivory+'a1');
                g.restore();
            }
        }
        if(id==='catacombs'||id==='pillar'){
            if(id==='catacombs')pool(g,240,72,70,75,foam,.23);
            for(const x of [146,334]){
                const dx=R(3*sin(t*2.8+x));
                pool(g,x+dx,122,48,33,gold,.19+.03*sin(t*5+x));
                for(let j=0;j<4;j++){
                    const u=x+R(11*sin(j*3.5+t*1.4)),v=109+R((j*47+t*6)%82);
                    a.hl(u,v,3,ochre+'68');
                }
            }
        }
        if(id==='train'){
            // Torn paper tag still looped through the handle on the trunk.
            a.line(87,144,93,148,wood).r(91,147,12,7,ivory).hl(93,149,7,wood).hl(93,152,5,rose);
        }
        if(id==='launch'||id==='survey'||id==='poet')pool(g,84,137,39,45,gold,.36);
        if(id==='depot'){
            for(const s of [-1,1]){
                const x=240+149*s;
                wheel(a,x,59,12,ochre,s*t*.96);
                a.vl(x+12,57,42,ink).vl(x+13,57,42,gold);
                a.r(x+11,84+R(8*sin(t)),4,7,rose);
            }
        }
        if(id==='market'||id==='boat'||id==='yacht'){
            const m=id==='market'?5:3;
            for(let j=0;j<m;j++){
                const x=144+47*j,y=133+R(sin(t+j)*6)+21*(j%2);
                for(let n=0;n<3;n++)a.hl(x+R(6*cos(t*1.7+j+n)),y+n*4,13+R(5*cos(t+n)),foam+'48');
            }
        }
        if(id==='books'||id==='mosque'){
            const sun=cos((hour-6)*PI/12);
            if(hour>6&&hour<18&&DepthFX.level()){
                const dx=R(50*sun);
                for(const s of [-1,1])for(let j=0;j<6;j++){
                    const u=240+s*69+R(dx*(j+4)/12),v=111+j*18;
                    diamond(a,u,v,7,6,[gold,blush,foam][j%3]+'61');
                }
            }
        }
    }
    // A strip of painted enamel across each shelter. The eight panels
    // borrow their motifs from the district you see when stepping off.
    function shelter(a,dark,d){
        const coat=['#256a78','#215487','#398397',plum,wood,'#a96a48','#32596b','#aa4147'][d];
        const glint=dark?gold:ivory;
        for(const s of [-1,1]){
            const x=s*44;
            a.r(x-3,-44,7,44,ink).r(x-2,-41,5,35,coat).vl(x-1,-41,35,glint)
             .r(x-5,-5,11,4,ink).hl(x-5,-5,11,gold)
             .line(x,-29,x-s*14,-43,ink).line(x,-31,x-s*12,-43,glint)
             .vl(x-s*7,-43,6,ink).r(x-s*7-2,-38,5,5,ink).r(x-s*7-1,-37,3,3,glint);
            if(s===-1){
                a.r(-41,-26,18,11,coat).vl(-27,-40,27,ivory+'83').hl(-41,-24,18,glint);
                for(let j=0;j<4;j++)a.r(-40+j*4,-21,3,4,j===d%4?gold:tide);
            }
        }
        a.r(-50,-55,90,10,ink).r(-49,-54,89,8,coat).hl(-49,-54,89,ivory)
         .r(-47,-62,87,7,ink).r(-46,-61,86,5,coat).hl(-46,-61,86,glint).hl(-47,-56,87,gold);
        for(let x=-43;x<37;x+=10){
            a.vl(x,-60,4,ink).vl(x+1,-60,4,glint);
            diamond(a,x+1,-50,4,3,glint);diamond(a,x+1,-50,2,2,coat);
        }
        a.ell(-4,-58,15,15,ink).ell(-4,-59,14,14,gold).ell(-4,-59,13,13,ink).ell(-4,-59,12,12,coat);
        switch(d){
        case 0: // The crenellations at Qaitbay
            a.r(-12,-61,17,8,ivory).r(-6,-57,5,4,coat);
            for(let j=0;j<5;j++)a.r(-12+j*4,-64,2,4,ivory);
            a.hl(-10,-52,13,tide);break;
        case 1:
            sail(a,-4,-54,1,14,ivory);a.hl(-11,-52,14,foam);break;
        case 2:
            a.ell(-4,-60,6,6,gold).hl(-15,-58,22,coat).hl(-12,-56,17,foam)
             .hl(-9,-54,11,gold).hl(-7,-52,7,ivory);break;
        case 3: // Open books on the library's sloping roof
            for(let i=-8;i<=8;i++)if(i)a.vl(i-4,-62-R(abs(i)*.36),9,ivory);
            a.hl(-13,-52,19,gold);break;
        case 4:
            a.ell(-4,-60,8,8,ochre).ell(-4,-60,5,5,shadeBrown);
            for(let i=0;i<4;i++)a.hl(-6-2*i,-59+i*2,5+4*i,ivory);break;
        case 5:
            a.r(-6,-65,5,13,ivory).vl(-3,-65,13,ochre).r(-10,-67,13,3,gold).r(-11,-53,15,2,gold);
            break;
        case 6:
            wheel(a,-4,-59,9,gold,0);break;
        case 7:
            a.r(-10,-61,10,8,ivory).line(-9,-54,2,-65,ink)
             .line(-8,-53,3,-64,ink).ell(3,-65,2,4,gold);break;
        }
    }
    const vendor={tea:copper,print:jade,fish:sea,fruit:rose};
    function kiosk(g,o,time){
        const {k,x,y}=o,hour=time/60%24,dark=hour<6||hour>=18;
        if(k==='stop'){
            const d=AlexCity.district(x,y);
            stamp(g,'stop/'+d+dark,x,y,116,84,58,82,a=>shelter(a,dark,d));
            if(dark)for(const s of [-1,1])pool(g,x+s*37,y-36,26,28,gold,.48);
        }else if(vendor[k]){
            const open=hour>=5&&hour<(k==='fish'?15:21);
            stamp(g,'vendor/'+k+open,x,y,104,86,52,81,a=>{
                const col=vendor[k];
                for(let i=-3;i<=3;i++){
                    const v=-31-abs(i)*2,u=i*12;
                    a.vl(u,v-7,7,gold).r(u-1,v-2,3,3,ink).px(u,v-1,ivory);
                }
                if(!open)return;
                a.hl(-33,-9,66,col);
                for(let x=-29;x<34;x+=8)diamond(a,x,-8,2,2,ivory);
                if(k==='fish'){
                    a.line(-37,-32,-35,-6,ink);
                    for(let i=0;i<4;i++){
                        const y=-30+i*6;a.line(-43,y,-33,y+6,wood).line(-43,y+6,-33,y,ivory);
                    }
                    a.ell(-38,-29,5,2,sea).hl(-43,-30,10,foam);
                }else if(k==='print'){
                    for(let j=0;j<2;j++){
                        const x=j*68-35;
                        a.r(x-5,-34,11,15,ink).r(x-4,-33,9,13,ivory).r(x-3,-32,7,7,j?sea:rose)
                         .hl(x-3,-24,7,wood).hl(x-3,-22,5,wood);
                    }
                }else if(k==='fruit'){
                    wreath(a,-41,-30,12,rose,4,3);wreath(a,30,-30,12,gold,9,4);
                }else for(const s of [-1,1])lantern(a,s*36,-30,gold);
            });
            if(open&&dark&&k==='tea')for(const s of [-1,1])pool(g,x+s*36,y-29,22,24,gold,.43);
        }else if(k==='dinghy'){
            stamp(g,'keel',x,y,120,55,60,53,a=>{
                rings(a,-28,-22,rose);rope(a,-32,-17,71,9,ivory);
                for(let j=0;j<3;j++){
                    const x=25+j*6;a.ell(x,-27,3,5,ink).ell(x,-28,2,4,j?ochre:foam);
                }
            });
        }
    }
    return {cairo,shop,paving,insideCairo,terrace,alex,alexRoom,alexAir,kiosk};
})();
