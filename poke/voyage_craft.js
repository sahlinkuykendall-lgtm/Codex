// Each row follows the address order in the existing region definition.
// Architecture, the trace left by the trade and the item on the left desk.
// The row for XIII depends on the itinerary, even where place IDs coincide.
const VoyageCraft=(()=>{
    const {round:R,floor:F,sin,cos,PI,min,max,abs}=Math;
    const ink='#211e35',coal='#13263b',plum='#502739',wood='#743c33',tan='#b0623f',clay='#cc7441',
        wheat='#f6ba75',cream='#ffe8b0',snow='#fff7d5',gold='#ffc053',sun='#ffec87',red='#ae323c',coral='#f4613c',
        opal='#a3f1dc',sea='#168187',blue='#165578',glass='#5597ad',sky='#82c8d9',leaf='#396b46',fern='#7b9e43',
        dark='#2113375e',hi='#fff8c958',sheen='#ffdaa950',low='#35183938',deep='#113145';
    const index=c=>c.ch===13&&c.f?.ch13_bypass?113:c.ch;
    const palette={
        4:[sea,'#e7ab6a',red,'#bee57c'],5:['#155185','#eda369','#bc4526',opal],
        6:['#404568','#c17249','#d64328',cream],7:['#1a8182','#b57741','#962737','#afdb63'],
        8:['#313e5f','#e2b775','#277973',sun],9:['#912e2f','#f0bd86','#216088',cream],
        10:['#105c73','#e9bb7c','#b33d3b',opal],11:['#1669a0','#fff0b9','#ba3952','#6de2d9'],
        12:['#244b69','#d5854c','#e56048',sky],13:['#762f30','#cc8f65','#138c8d',cream],
        113:['#2f5769','#e8b887','#9c2b3e','#82b5c4'],14:['#23314e','#bf7950','#bc4532','#6ef4ec']
    };
    const plans={};
    function address(n,row){
        plans[n]=row.trim().split(/\s+/).map(t=>{const [style,trade,item]=t.split('.');return {style,trade,item};});
    }
    address(4,`
        pylon.kite.stamp       relic.needle.pecks     veranda.floral.cuff     old.tripod.level
        span.rope.tea          old.festoon.chain      old.cage.clock          mill.cotton.shoes
        wharf.ice.waterline    old.reeds.book         scale.weights.trap      old.nets.weights
        old.pipes.pad          old.reeds.torch        bureau.papers.pen       stop.route.atlas`);
    address(5,`
        garage.tyres.visor     kiln.pots.pots         old.pots.book           wharf.nets.atlas
        old.reeds.ruler        granary.grain.grain    old.survey.cradle       old.festoon.audio
        old.tripod.chips       span.pipes.model       scale.pipes.ruler       old.survey.rollers
        old.bones.lunch        old.relic.tripod       relic.reeds.cord        stop.tyres.book`);
    address(6,`
        stop.mile.sign         veranda.papers.ticket  bureau.relic.eye        old.bellows.bellows
        old.jerry.tray         old.reeds.ticket       corral.bell.bell        old.crystal.photo
        depot.jerry.tea        old.mile.flag          old.crystal.ruler       old.jerry.basin
        old.tripod.dry         garage.tyres.hook      old.brazier.ash         depot.route.pad`);
    address(7,`
        mud.dates.abacus       veranda.floral.pad     mill.olives.vial        old.reeds.glasses
        old.mile.sack          relic.brazier.wall     old.wind.vanes          old.relic.dry
        kasbah.dates.brick     oven.bread.seat        old.lamps.slats         old.survey.shade
        old.pots.bowls         wharf.salt.ruler       old.reeds.compass       stop.cases.ticket`);
    address(8,`
        bureau.papers.calendar clinic.medic.pad       granary.grain.reed      rail.cases.atlas
        twins.relic.face       mill.cane.pin          old.cane.stone          veranda.festoon.book
        old.floral.wall        old.reeds.tablet       mud.lamps.tea           relic.wind.pedals
        old.needle.tablet      old.rope.mat           press.thread.cord       atelier.relic.face`);
    address(9,`
        corral.wagon.book      old.festoon.clock      old.brazier.pad         wharf.cases.ticket
        twins.relic.sketch     terraces.survey.book   old.rope.basket         veranda.tripod.book
        veranda.floral.book    old.grain.jar          atelier.rock.chips      old.camera.photo
        old.lamps.pad          old.ladder.strut       old.relic.rubbing       old.tripod.atlas`);
    address(10,`
        old.rope.pad           rail.route.sign        old.rope.hook           old.stars.zodiac
        bureau.papers.sketch   veranda.wind.wall      wharf.nets.shoes        rail.cane.bell
        old.signal.sign        old.thread.cuff        steamer.bell.key        relic.papers.tablet
        old.rock.pecks         old.reeds.waterline    old.cage.float          old.relic.cuff`);
    address(11,`
        old.cases.straps       old.reeds.ruler        palace.floral.book      old.relic.letter
        sail.rope.rudder       old.floral.cards       nubia.floral.stone      old.brazier.chips
        bureau.relic.model     old.needle.pecks       corral.bell.bell        scale.truck.scale
        old.relic.rubbing      wharf.buoy.atlas       old.buoy.mirror         atelier.camera.lightbox`);
    address(12,`
        wharf.buoy.seat        old.tripod.level       bureau.route.atlas      old.reeds.sketch
        old.nets.cradle        mill.nets.net          old.buoy.brick          old.relic.sketch
        sail.floral.door       old.buoy.slate         old.buoy.stone          raft.signal.letter
        old.stars.calendar     old.ladder.rails       depot.jerry.pad         airport.mile.book`);
    address(13,`
        stop.bread.loaf        old.olives.channel     old.relic.hand          old.jerry.pad
        monastery.books.letter old.floral.stem        atelier.vials.ink       mud.thread.case
        old.relic.column       old.tripod.lamp        old.crystal.tablet      old.mile.niche
        veranda.cases.case     old.cases.straps       old.wind.niche          depot.truck.atlas`);
    address(113,`
        rail.cases.pad         old.cane.atlas         old.rock.pecks          old.wagon.door
        bureau.papers.book     veranda.floral.stem    press.camera.photo      lab.thread.dryer
        wharf.rope.pin         press.papers.plank     lab.camera.lightbox     old.cases.crate
        wharf.buoy.tea         garage.rope.straps     old.rope.coil           rail.route.sign`);
    address(14,`
        depot.lamps.clock      old.brazier.book       old.camera.sign         old.rope.radio
        old.signal.phone       old.pipes.panel        old.rock.chips          old.relic.door
        old.books.letter       old.papers.pad         old.cases.pecks         old.relic.rails
        old.pipes.reel         old.reeds.stone        old.lamps.lamp          old.cases.atlas`);
    const plan=(c,p)=>plans[index(c)]?.[p.i];
    function frame(a,x,y,w,h,col,edge=ink){
        a.r(x,y,w,h,edge).r(x+1,y+1,w-2,h-2,col).hl(x+1,y+1,w-2,hi)
         .vl(x+1,y+1,h-2,hi).hl(x+2,y+h-2,w-3,low).vl(x+w-2,y+2,h-3,dark);
    }
    function withOrigin(a,x,y,fn){
        a.g.save();a.g.translate(R(x),R(y));fn(a);a.g.restore();
    }
    function orb(a,x,y,r,k,v){a.ell(x,y,r,r,k).ell(x,y,r-1,r-1,v);}
    function curve(a,x1,y1,x2,y2,dip,col){
        for(let j=0;j<12;j++){
            const pt=u=>[R(x1+(x2-x1)*u),R(y1+(y2-y1)*u+4*dip*u*(1-u))];
            a.line(...pt(j/12),...pt((j+1)/12),col);
        }
    }
    function masonry(a,x,y,w,h,v,seed){
        frame(a,x,y,w,h,v);
        const f=rng('clay.'+seed+x);
        for(let j=y+2;j<y+h-4;j+=8){
            a.hl(x+1,j,w-2,low);let l=x+1+F(f()*12);
            for(;l<x+w-2;l+=12+F(f()*8)){
                a.vl(l,j,7,low).hl(l+1,j+1,min(x+w-2-l,7),hi);
                if(f()>.4)a.r(l+1,j+1,min(x+w-2-l,10),5,f()>.4?'#ffe2991b':'#5415331f');
            }
        }
        a.r(x+w-9,y+2,8,h-3,dark).r(x+2,y+h-6,w-4,5,low);
    }
    function flower(a,x,y,seed,k=1,bloom=true){
        const f=rng(seed);
        for(let j=0;j<36*k;j++){
            const u=x+F((f()-.5)*44*k),v=y-F((.1+f()*.7)*22*k)+R(abs(x-u)*.23);
            a.ell(u,v,5,4,'#1e4541').ell(u-1,v-2,4,3,j%2?leaf:'#29604a').hl(u-3,v-4,4,fern);
            if(bloom&&j%3===1)a.r(u-1,v-3,4,3,'#a82c59').r(u,v-4,3,2,'#ff7b84').px(u,v-4,cream);
            else a.px(u-2,v-4,'#dee685');
        }
    }
    // Hand-painted structures use the footprint and portal in VoyageArt. Every
    // illustrated side bay remains inside the original solid rectangle.
    function house(g,c,p,lit,s,k,front){
        const desc=plan(c,p);if(!desc){front();return;}
        const n=index(c),a=pa(g),{style:z,trade}=desc;
        const [b,base,rim,bloom]=palette[n],stone=shade(base,((p.i*3)%5-1)*.07);
        const paint=[b,rim,b,b,blue][p.i%5],glassCol=lit?gold:glass;
        g.save();
        if(z==='old')front();
        else{
            g.translate(178,201);
            a.ell(9,1,132,11,dark).r(-118,-9,235,13,low);
            const walls=(x,y,w,h,col=stone)=>masonry(a,x,y,w,h,col,p.i+n);
            const cap=(x,y,w,col=paint)=>k.cornice(a,x,y,w,col);
            const pillar=(x,h,w=6)=>k.column(a,x,0,h,w,stone,paint);
            const bay=(x,y,w=12,h=20,shape='arch')=>k.windowBay(a,x,y,paint,lit,shape,w,h);
            const post=(x,y,h,col=wood)=>frame(a,x-3,y,7,h,col);
            const portal=(type='square',colour=paint)=>k.portal(a,colour,type,17);
            const both=fn=>{fn(-1);fn(1);};
            const ridge=(x,y,w,col)=>{
                a.poly([[x,y+1],[x+14,y-15],[x+w-7,y-15],[x+w+1,y+1]],ink)
                    .poly([[x+2,y],[x+14,y-13],[x+w-8,y-13],[x+w-1,y]],shade(col,.27));
                for(let i=x+13;i<x+w-6;i+=9)a.line(i,y,i+F((x+w-i-15)/w*12),y-13,low);
                cap(x-2,y,w+4,col);
            };
            if(['pylon','relic','twins','terraces'].includes(z)){
                const pink=n===9?'#eab683':stone,sep=z==='terraces',twin=z==='twins';
                if(sep){
                    for(let j=0;j<3;j++){
                        const y=-138+j*44,w=93+j*16;
                        walls(-w,y,w*2,50,pink);cap(-w-3,y,2*w+6,shade(pink,.2));
                        for(let v=-w+9;v<w-6;v+=15){
                            a.r(v-6,y+8,12,34,plum).vl(v-6,y+8,32,ink).vl(v-5,y+10,29,wood);
                            a.r(v-3,y+15,7,27,tan).vl(v-2,y+15,26,pink);
                        }
                    }
                    for(let i=0;i<35;i++){const m=19+F(i*.59);a.hl(-m,-73+2*i,2*m,cream).hl(-m,-72+2*i,2*m,tan);}
                }else{
                    walls(-109,-75,218,75,shade(pink,-.17));
                    for(let j=-4;j<=4;j++)pillar(j*24,76,7);
                    cap(-118,-78,236,pink);
                    both(d=>{
                        const x=d*80,H=z==='pylon'?(d<0?117:108):twin?54:84;
                        if(!twin){
                            for(let j=0;j<8;j++){
                                const w=43-j*2,h=F(H/8);
                                walls(x-w,-(j+1)*h,2*w,h+1,shade(pink,.04*(j%2)));
                                a.r(x+w-9,-(j+1)*h+1,8,h-1,low);
                            }
                            cap(x-33,-F(H/8)*8-4,66,pink);
                            for(let j=0;j<3;j++)k.glyphs(a,x-21,-25-j*18,4,shade(pink,-.4),11,n+j);
                            if(z==='pylon'){
                                post(x+17,-139,139,wood);
                                a.r(x+12,-134,12,62,d>0?b:rim).vl(x+14,-133,59,gold).vl(x+21,-133,60,gold);
                                for(let j=0;j<3;j++)k.gem(a,x+18,-120+j*17,4,6,cream);
                            }else k.obelisk(a,x+d*28,0,d>0?99:144,pink,5);
                        }else if(n===9){
                            k.king(a,x,-1,1.35,pink,true);frame(a,x-40,-11,81,12,pink);
                        }else baboon(a,x,pink);
                    });
                }
                walls(-36,-78,72,76,pink);cap(-43,-84,86,pink);portal('rock',shade(pink,-.22));k.wing(a,0,-67,.62,b);
                for(const d of [-1,1])pillar(32*d,61,4);
            }else if(['bureau','clinic','veranda','palace','nubia'].includes(z)){
                const palace=z==='palace',south=z==='nubia',plaster=palace?'#c37052':south?'#fff0c6':z==='clinic'?'#f1e8c0':shade(stone,.3);
                const high=palace?145:z==='veranda'||south?96:119;
                walls(-119,-high,238,high,plaster);ridge(-123,-high-3,246,paint);
                if(south){
                    for(let u=-93;u<=93;u+=31){
                        for(let j=0;j<3;j++)k.gem(a,u,-89+j*9,11,6,[rim,b,tan][j]);
                        a.ell(u,-103,15,12,paint).ell(u,-102,13,10,sky).r(u-15,-103,31,4,paint);
                    }
                }else if(palace){
                    for(const x of [-85,0,85]){
                        walls(x-27,-high-22,54,78,plaster);cap(x-30,-high-26,60,cream);
                        for(const u of [-12,12])bay(x+u,-high+10,7,16);
                    }
                    k.band(a,-116,-113,232,plaster,cream);
                }
                for(const x of [-92,-55,55,92]){
                    if(high>=115)bay(x,-67,9,18,'shutters');
                    bay(x,-16,11,22,south?'arab':'arch');
                }
                a.r(-118,-56,235,14,dark);
                for(const x of [-113,-37,37,113])pillar(x,62,5);
                both(d=>{
                    const u=d*76;
                    ridge(u-44,-63,88,shade(paint,-.22));frame(a,u-44,-82,4,25,wood);frame(a,u+41,-82,4,25,wood);
                    for(let j=-36;j<40;j+=6)a.vl(u+j,-75,14,wood).vl(u+j+1,-74,13,cream);
                    frame(a,u-45,-78,90,4,wood);
                    if(!south)flower(a,u+12*d,-68,50+xSeed(d,p),1.13,z!=='bureau');
                });
                walls(-33,-high+11,66,high-11,plaster);cap(-37,-high+9,74);
                if(z==='clinic'){
                    orb(a,0,-78,13,ink,snow);a.ell(0,-78,10,10,red).ell(4,-79,8,8,snow);
                }else{
                    if(high>97)bay(0,-68,11,15);
                    k.canopy(a,-33,-64,66,rim,10);
                }
                portal('arch');
                if(south)for(const d of [-1,1])for(let j=0;j<3;j++)k.gem(a,d*30,-12-j*15,4,6,j===1?b:rim);
            }else if(['mud','kasbah','monastery','granary'].includes(z)){
                const castle=z==='monastery'||z==='kasbah',h=castle?115:76;
                for(let j=0;j<5;j++){
                    const x=(j-2)*46,t=h+(castle?[12,45,9,31,7]:[22,8,17,3,29])[j];
                    const col=shade(stone,(j%3-1)*.13);
                    walls(x-25,-t,50,t,col);
                    if(z==='granary')a.ell(x,-t,23,16,ink).ell(x,-t+1,21,15,col).r(x-23,-t,46,7,wood);
                    else for(let dx=-23;dx<=19;dx+=12)frame(a,x+dx,-t-7,9,12,col);
                    for(let dy=19;dy<t-17;dy+=26)for(const dx of [-11,10]){
                        const u=x+dx,v=-t+dy;
                        frame(a,u-4,v,9,13,lit?gold:plum,shade(col,-.44));a.hl(u-6,v+13,13,wheat).vl(u,v,13,wood);
                    }
                    cap(x-27,-t+2,54,shade(col,-.19));
                }
                if(z==='monastery'){
                    frame(a,-48,-181,5,25,ink);frame(a,-57,-174,22,5,ink);a.vl(-47,-180,22,gold).hl(-55,-173,18,gold);
                    for(let j=0;j<3;j++)a.r(-106+j*20,-67,11,63,shade(stone,-.13));
                }
                walls(-43,-81,86,81,stone);cap(-48,-83,96,wood);
                for(let j=-40;j<46;j+=10)frame(a,j-2,-73,6,5,wood);
                portal(z==='monastery'?'arch':'point',wood);
                if(z==='mud')k.canopy(a,-91,-65,182,paint,18);
            }else if(['rail','span','airport','stop','scale','depot'].includes(z)){
                const train=z==='rail',runway=z==='airport',bridge=z==='span';
                a.r(-123,-52,246,53,ink).r(-120,-51,240,47,bridge?blue:shade(paint,-.36));
                if(bridge){
                    for(let j=0;j<50;j++)a.hl(-117+F(hash2(j,23)*222),-49+F(hash2(2,j)*43),9,sky);
                }
                for(const d of [-1,1]){
                    const u=d*82;
                    if(!bridge){
                        walls(u-38,-73,76,69,stone);
                        frame(a,u-31,-58,62,50,coal);
                        for(let j=-28;j<25;j+=14)frame(a,u+j,-56,14,14,glassCol,wood);
                        if(train&&d===1){
                            frame(a,48,-41,63,40,paint);a.r(50,-36,59,16,ink).hl(51,-17,57,gold);
                            for(let j=0;j<3;j++)frame(a,52+20*j,-34,14,12,sky);
                            for(const j of [62,98])orb(a,j,-4,6,ink,wood);
                        }else if(z==='stop')bay(u,-17,18,15,'square');
                        else if(runway&&d>0){
                            for(let j=0;j<5;j++)a.hl(u-28,-36+5*j,56,tan);
                        }else for(let j=0;j<3;j++)k.crate(a,u-28+j*18,-4,19,14+j*3);
                    }
                    for(const j of [-31,26])post(u+j,-90,88,paint);
                    frame(a,u-42,-88,84,7,paint);
                    for(let j=0;j<4;j++){
                        const v=u-41+j*20;
                        a.line(v,-81,v+11,-60,wood).line(v+11,-60,v+22,-81,wood)
                            .line(v+1,-80,v+12,-59,wheat).line(v+12,-59,v+23,-80,wheat);
                    }
                    frame(a,u-42,-63,84,6,paint);ridge(u-44,-94,88,paint);
                    if(bridge){
                        frame(a,u-42,-29,86,9,tan);for(let j=-4;j<=4;j++)a.vl(u+j*9,-26,26,wood);
                        frame(a,u-41,-6,84,7,paint);
                    }
                }
                walls(-45,-102,90,102,shade(stone,.18));
                if(runway){
                    post(0,-158,58,paint);frame(a,-29,-133,58,27,blue);
                    for(let j=-2;j<=2;j++)frame(a,j*10-5,-130,10,19,glassCol);
                    cap(-35,-136,70,cream);
                }else if(train||z==='stop'){
                    a.poly([[-51,-100],[0,-132],[51,-100]],ink).poly([[-47,-100],[0,-129],[47,-100]],stone);
                    orb(a,0,-97,17,paint,cream);
                }
                cap(-51,-103,102,paint);
                k.band(a,-40,-77,80,paint,gold);portal('square');
            }else if(['wharf','sail','steamer','raft'].includes(z)){
                boat(a,p,z,lit,k,paint,rim,stone);
            }else{
                works(a,p,z,lit,k,paint,rim,stone);
            }
            for(const d of [-1,1])k.lantern(a,d*30,-33);
        }
        tradeMark(a,c,p,trade,k,lit);
        if(n===14&&p.i>=4)underground(a,p,k);
        g.restore();
    }
    function xSeed(d,p){return p.i*4+d;}
    function clock(a,x,y,r,minutes=610){
        orb(a,x,y,r+2,ink,gold);orb(a,x,y,r,wood,snow);
        for(let j=0;j<12;j++)a.px(x+R((r-2)*cos(j*PI/6)),y+R((r-2)*sin(j*PI/6)),wood);
        const hour=minutes*PI/360,minute=F(minutes)*PI/30;
        a.line(x,y,x+R(sin(minute)*r*.8),y-R(cos(minute)*r*.8),red)
         .line(x,y,x+R(sin(hour)*r*.54),y-R(cos(hour)*r*.54),ink).r(x-1,y-1,3,3,ink);
    }
    function baboon(a,x,v){
        const lo=shade(v,-.28),hi=shade(v,.34);
        withOrigin(a,x,0,()=>{
            a.ell(0,-59,32,39,ink).ell(0,-60,31,38,lo).ell(-3,-64,27,33,v);
            a.ell(0,-86,25,22,ink).ell(0,-87,24,20,v).ell(0,-97,17,9,lo);
            for(const d of [-1,1]){
                const u=d*21;
                a.ell(u,-35,16,21,ink).ell(u,-36,15,20,lo).ell(u-2,-39,11,16,v);
                frame(a,d*14-6,-68,12,48,v);a.hl(u-5,-92,8,hi);
                a.ell(9*d,-91,7,5,lo).hl(9*d-4,-90,8,ink).hl(9*d-5,-95,9,hi);
                a.line(u,-71,u-7*d,-60,ink).line(u,-67,u-6*d,-58,lo);
                for(let i=0;i<4;i++)a.vl(d*14-5+i*3,-26,5,lo);
            }
            a.ell(0,-80,12,13,lo).ell(-1,-82,10,11,v).r(-4,-89,8,12,hi)
             .hl(-7,-75,14,wood).hl(-6,-74,11,hi).r(-5,-81,3,2,wood).r(3,-81,3,2,wood);
            orb(a,0,-120,14,ink,clay);orb(a,-2,-121,10,clay,wheat);
            frame(a,-40,-18,81,19,lo);frame(a,-43,-19,87,6,v);
        });
    }
    function works(a,p,z,lit,k,col,rim,s){
        const kil=z==='kiln'||z==='oven',yard=z==='corral',lab=z==='lab';
        const high=yard?66:lab?116:98;
        if(!yard){
            frame(a,-105,-136,21,60,wood);
            for(let j=0;j<4;j++)frame(a,-107,-134+12*j,25,5,j%2?s:clay);
            if(kil){
                a.ell(71,-84,43,41,ink).ell(71,-84,41,39,clay);
                for(let j=0;j<4;j++)a.hl(59-j*7,-122+6*j,23+j*14,wood);
                frame(a,62,-148,18,28,tan);frame(a,60,-147,22,6,wheat);
            }
        }
        masonry(a,-121,-high,242,high,s,p.i);
        if(yard){
            for(const u of [-80,80]){
                frame(a,u-29,-68,58,61,plum);for(let j=-24;j<27;j+=10)frame(a,u+j,-29,6,29,tan);
                frame(a,u-35,-23,70,5,wood);frame(a,u-36,-10,72,5,clay);
            }
            a.poly([[-128,-60],[-109,-100],[100,-100],[129,-60]],ink)
                .poly([[-125,-62],[-109,-99],[99,-99],[126,-62]],wheat);
            for(let j=0;j<27;j++)a.line(-124+j*9,-63,-108+j*8,-99,j%4?tan:cream);
        }else{
            for(const d of [-1,1]){
                const x=78*d;
                frame(a,x-37,-high+12,74,high-12,col);
                frame(a,x-34,-high+15,68,high-16,coal);
                for(let j=0;j<5;j++)frame(a,x-32+j*13,-high+17,13,19,lab?'#9f322a':lit?gold:glass);
                for(let j=0;j<3;j++)a.hl(x-33,-high+36+3*j,66,wood);
            }
            k.cornice(a,-125,-high,250,col);
            frame(a,-127,-high-8,254,7,s);a.hl(-123,-high-6,246,cream);
            if(kil){
                k.arch(a,75,-1,39,35,plum);k.arch(a,75,-1,36,34,clay);
                k.arch(a,75,-3,30,29,ink);k.arch(a,75,-3,27,27,wood);
                k.arch(a,75,-4,24,17,'#831732');k.arch(a,75,-4,20,9,coral);
                for(let j=-2;j<3;j++)for(let i=0;i<2;i++)frame(a,56+j*6+i*30,-11-j*6,8,7,wheat);
                for(let j=0;j<2;j++){
                    frame(a,-110,-26+23*j,66,5,wood);
                    for(let i=0;i<4;i++)k.amphora(a,-102+i*16,-26+23*j,[sea,clay,gold,col][(i+j)%4],1.02);
                }
            }else if(z==='garage'){
                for(let j=0;j<4;j++){
                    orb(a,-98+j*8,-14-j*6,11,ink,'#32394a');orb(a,-98+j*8,-14-j*6,6,ink,glass);orb(a,-98+j*8,-14-j*6,3,cream,ink);
                }
                for(let j=0;j<4;j++)frame(a,-67,-28+j*7,21,7,red);
                frame(a,48,-32,61,25,col);a.r(52,-40,53,14,coal).r(55,-45,47,15,ink).r(57,-44,43,12,glass);
                a.poly([[57,-43],[87,-43],[76,-33],[57,-33]],sky).vl(78,-44,13,ink);
                for(const u of [56,100]){
                    frame(a,u-6,-17,12,19,coal);orb(a,u,-24,6,ink,gold);orb(a,u,-24,4,tan,cream);
                }
                frame(a,65,-28,27,13,ink);for(let i=68;i<91;i+=3)a.vl(i,-26,9,wheat);
                frame(a,46,-13,65,5,sky);frame(a,72,-12,14,4,cream);
            }else if(z==='mill'){
                for(const x of [-76,76]){
                    frame(a,x-32,-43,64,8,wood);
                    for(let j=0;j<5;j++)frame(a,x-24+j*12,-39,4,35,tan);
                    for(let j=0;j<3;j++)k.crate(a,x-31+j*21,-1,21,17);
                }
            }else{
                for(const x of [-76,76]){
                    for(let i=0;i<(lab?3:2);i++){
                        for(let j=0;j<5;j++){
                            const v=-5-i*23,u=x-27+13*j;
                            if(lab){
                                frame(a,u-4,v-17,12,14,'#683942');
                                a.ell(u+2,v-12,2,2,'#dda567').line(u-3,v-6,u+4,v-10,wheat);
                            }else if(z==='press')frame(a,u-3,v-15,10,15,[s,col,wheat,rim][(j+i)%4]);
                            else k.amphora(a,u+1,v,j%2?cream:s,.9);
                        }
                        frame(a,x-35,-5-i*23,70,4,wood);
                    }
                }
            }
        }
        masonry(a,-37,-80,74,80,shade(s,.13),55);
        k.cornice(a,-40,-80,80,wood);k.portal(a,col,kil?'arch':'square',17);
        if(!yard){
            k.canopy(a,-47,-78,94,lab?plum:rim,13);
            for(const x of [-116,-41,41,116])frame(a,x-3,-high+5,6,high-5,wood);
        }
    }
    function boat(a,p,z,lit,k,col,rim,stone){
        const ferry=z==='wharf',raft=z==='raft';
        frame(a,-123,-90,246,90,blue);
        for(let j=0;j<83;j++)a.hl(F(-121+231*hash2(j,9)),-2-F(86*hash2(j,3)),11,j%2?sky:glass);
        if(ferry){
            for(const d of [-1,1]){
                const x=d*94;
                k.sail(a,x,-32,.7,rim,-d);
                frame(a,x-28,-32,56,14,wood);
                for(let j=0;j<4;j++)frame(a,x-25+16*j,-33,4,28,tan);
                curve(a,x-23,-32,x+24,-32,13,cream);
            }
            masonry(a,-64,-86,128,79,stone,8);
            k.cornice(a,-70,-93,140,col);k.canopy(a,-71,-87,142,col,13);
            for(const d of [-1,1])k.windowBay(a,d*44,-27,col,lit,'square',10,19);
        }else{
            const hull=raft?wood:plum;
            for(const x of [-89,86]){
                frame(a,x-2,-152,5,125,wood);
                if(z==='sail'){
                    const d=x<0?1:-1;
                    a.poly([[x,-151],[x+69*d,-88],[x,-72]],ink)
                     .poly([[x,-148],[x+66*d,-89],[x,-74]],cream).line(x,-127,x+41*d,-85,tan);
                    a.poly([[x,-137],[x-28*d,-76],[x,-80]],wheat);
                }
                curve(a,x,-145,0,-98,11,ink);
            }
            if(z==='steamer')for(const x of [-55,55]){
                frame(a,x-11,-143,22,58,plum);
                frame(a,x-13,-144,26,7,ink);frame(a,x-11,-130,22,11,red);
            }
            a.poly([[-126,-46],[126,-46],[99,-9],[-98,-9]],ink)
             .poly([[-123,-44],[123,-44],[97,-11],[-96,-11]],hull)
             .hl(-115,-37,230,cream).hl(-105,-21,210,clay);
            frame(a,-97,-98,194,55,raft?tan:snow);k.cornice(a,-105,-102,210,col);
            for(const d of [-1,1])for(let j=0;j<3;j++){
                const u=d*(34+j*23);
                k.windowBay(a,u,-56,col,lit,'square',8,17);
                orb(a,u,-27,6,gold,ink);a.hl(u-3,-30,5,glass);
            }
            frame(a,-102,-50,204,6,col);
        }
        frame(a,-28,-82,56,69,col);k.portal(a,rim,'square',15);
        for(const d of [-1,1]){
            const x=d*92;orb(a,x,-33,10,ink,coral);orb(a,x,-33,6,cream,blue);
            a.r(x-2,-42,4,4,cream).r(x-2,-27,4,4,cream);
        }
        frame(a,-24,-6,48,15,tan);for(let j=-20;j<23;j+=7)a.vl(j,-5,13,wood);
    }
    function net(a,x,y,w,h,col){
        for(let i=0;i<=w;i+=6)a.line(x+i,y,x+i-5,y+h,col);
        for(let j=0;j<=h;j+=6)a.line(x-R(j*5/h),y+j,x+w-R(j*5/h),y+j,col);
        for(let j=0;j<w;j+=10)orb(a,x+j,y,2,wood,coral);
    }
    function tripod(a,x,y,body=true){
        for(let j=-1;j<=1;j++)a.line(x,y-35,x+14*j,y,ink).line(x+1,y-34,x+14*j+1,y-1,wheat);
        frame(a,x-8,y-39,16,5,tan);
        if(body){
            frame(a,x-10,y-51,20,13,wood);frame(a,x-9,y-50,13,10,coal);orb(a,x+3,y-45,6,ink,sky);
            orb(a,x+4,y-44,4,blue,coal);a.px(x+2,y-47,snow);
        }else{
            frame(a,x-2,y-46,4,10,wood);frame(a,x-15,y-50,29,7,sea);frame(a,x+11,y-52,4,11,ink);
        }
    }
    function lamp(a,x,y,col){
        a.vl(x,y-26,20,ink);orb(a,x,y-18,3,ink,tan);
        frame(a,x-5,y-15,11,16,wood);frame(a,x-7,y-15,15,4,tan);
        a.r(x-3,y-11,7,9,col).vl(x-1,y-11,8,cream).vl(x+1,y-11,9,low);
    }
    function crates(a,x,y,col){
        for(const [u,v] of [[-20,0],[1,0],[-9,-14]]){
            frame(a,x+u,y+v-14,21,15,col);
            a.line(x+u+1,y+v-2,x+u+18,y+v-12,wheat).vl(x+u+4,y+v-12,12,wood).vl(x+u+17,y+v-12,12,wood);
        }
    }
    function canopy(a,x,y,w,c){
        for(let i=0;i<w;i+=7){
            const d=i%2?cream:c;
            a.r(x+i,y,7,10,d).ell(x+i+3,y+10,3,3,shade(d,-.18)).hl(x+i,y,7,hi);
        }
    }
    function roll(a,x,y,d,col){
        for(let j=0;j<3;j++)a.ell(x,y-j*5,d,6,ink).ell(x,y-1-j*5,d-1,5,col)
            .ell(x,y-j*5-2,d-5,3,wood).hl(x-7,y-j*5+3,9,hi);
    }
    function stalks(a,x,y,f,dry=false){
        for(let i=0;i<24;i++){
            const u=x+F(f()*31-15),h=F(f()*26+9),p=u+F(f()*19-9),col=dry?tan:leaf;
            a.line(u,y,p,y-h,col).line(u+1,y,p+1,y-h,dry?wheat:fern)
             .line(u,y-6,p+6,y-h+3,dry?cream:'#afd07c');
            if(i%6===0)a.r(p-1,y-h-5,3,8,wood).vl(p-1,y-h-5,7,gold);
        }
    }
    function tradeMark(a,c,p,m,k,lit){
        const n=index(c),[col,base,rim]=palette[n],f=rng(n+'.'+p.id),x=96;
        const old=n===14&&p.i>=4,wet=n===11&&p.i===14||n===12&&[6,9,10].includes(p.i);
        if(wet){net(a,86,-43,24,34,'#98e3da91');stalks(a,-102,1,f);return;}
        // Roof and counter clues are part of the building's own sprite,
        // so the normal cutaway and shadow mask include their silhouettes.
        if(['floral','dates','olives','reeds','cane','grain'].includes(m)){
            for(const i of [-1,1]){
                const u=(i===1?102:99)*i;
                if(m==='reeds'||m==='cane'||m==='grain'){
                    stalks(a,u,-3,f,m==='grain');if(m!=='reeds')frame(a,u-18,-19,36,18,clay);
                }else{
                    frame(a,u-14,-17,29,16,wood);frame(a,u-16,-18,33,6,clay);
                    flower(a,u,-20,n+p.i+i,.85,m==='floral');
                    if(m!=='floral')for(let j=0;j<8;j++)a.r(u-14+F(f()*27),-26-F(f()*11),3,4,m==='dates'?coral:opal);
                }
            }
        }else if(m==='nets'||m==='rope'||m==='thread'||m==='buoy'){
            if(m==='nets')net(a,69,-43,36,35,cream);
            if(m==='thread'){
                for(let i=0;i<6;i++)frame(a,58+9*i,-32,9,30,[cream,coral,sea,gold,blue,clay][i]);
                frame(a,55,-8,63,7,wood);
            }else{
                roll(a,103,-3,14,m==='buoy'?coral:wheat);
                if(m!=='nets')for(let j=0;j<3;j++)orb(a,76+j*6,-10,5,ink,j%2?cream:coral);
            }
        }else if(m==='tripod'||m==='camera'||m==='survey'||m==='stars'){
            tripod(a,x,0,m==='camera');
            if(m==='stars'){
                for(let j=0;j<8;j++)a.r(-85+j*6,-80+R(8*sin(j*1.7)),3,3,gold);
                orb(a,-77,-32,12,ink,blue);orb(a,-77,-32,9,gold,blue);a.line(-85,-38,-69,-26,cream);
            }
        }else if(m==='signal'||m==='wind'||m==='mile'||m==='route'||m==='kite'){
            frame(a,x-2,-105,5,106,wood);a.vl(x-1,-102,91,wheat);
            if(m==='signal')for(let i=0;i<3;i++)orb(a,x,-93+i*12,6,ink,i===1?gold:plum);
            else if(m==='route'||m==='mile'){
                for(let j=0;j<2;j++){
                    const u=x-11-j*13;
                    frame(a,u,-96+20*j,38,16,j?col:rim);
                    a.hl(u+9,-87+20*j,20,cream).line(u+(j?13:23),-90+20*j,u+(j?9:28),-87+20*j,cream)
                     .line(u+(j?13:23),-84+20*j,u+(j?9:28),-87+20*j,cream);
                }
                frame(a,x-7,-9,15,11,cream);
            }else if(m==='kite'){
                for(let j=0;j<3;j++)a.hl(x-7,-91+9*j,14,cream).vl(x+6,-96+9*j,6,cream);
                roll(a,104,-3,11,tan);
            }else{
                a.line(x-12,-93,x+12,-93,ink).line(x-12,-96,x-12,-90,rim);
                a.poly([[x+8,-98],[x+18,-93],[x+8,-87]],gold);
            }
        }else if(m==='salt'||m==='ice'||m==='cotton'||m==='cases'||m==='books'||m==='medic'||m==='papers'){
            crates(a,x,-2,{ice:sky,cotton:cream,salt:snow,medic:'#e0debd',books:wood,papers:wheat,cases:tan}[m]);
            if(m==='medic')a.r(x,-26,3,10,red).r(x-4,-23,11,3,red);
            if(m==='books'||m==='papers')for(let i=0;i<4;i++)frame(a,x-9+i%2,-31-i*4,24,4,i%2?cream:col);
        }else if(m==='tyres'||m==='wagon'||m==='weights'||m==='truck'||m==='bellows'){
            if(m==='tyres')for(let j=0;j<3;j++)frame(a,-113,-7-j*7,29,7,'#3f3941');
            else if(m==='weights'){
                a.vl(x,-46,45,ink).hl(x-20,-44,40,cream);
                for(const u of [-16,16])a.line(x+u,-44,x+u-10,-17,ink).line(x+u,-44,x+u+10,-17,ink).ell(x+u,-17,11,4,tan).hl(x+u-10,-18,20,cream);
            }else{
                frame(a,x-34,-12,51,9,wood);frame(a,x-31,-28,47,19,tan);a.hl(x-31,-18,47,gold);
                k.wheel(a,x-20,-9,9,.1,8);k.wheel(a,x+9,-9,9,.1,8);
            }
        }else if(m==='pots'||m==='vials'||m==='bread'||m==='jerry'){
            for(let j=0;j<3;j++){
                const u=x-17+j*14;
                if(m==='pots')k.amphora(a,u,0,[cream,col,rim][j],.9+j*.23);
                else if(m==='bread')a.ell(u,-8,8,5,wood).ell(u,-9,7,4,wheat).hl(u-3,-11,6,cream);
                else{
                    frame(a,u-5,-23,10,5,ink);frame(a,u-6,-19,13,19,m==='jerry'?j?rim:tan:[sea,blue,plum][j]);
                    a.line(u-4,-17,u+4,-4,cream).line(u+4,-17,u-4,-4,wheat);
                }
            }
        }else if(m==='rock'||m==='relic'||m==='needle'||m==='bones'||m==='crystal'){
            if(m==='needle'&&n!==4)k.obelisk(a,101,-4,96,base,3);
            else for(let j=0;j<3;j++){
                const u=75+j*15;
                if(m==='crystal')a.poly([[u-12,0],[u-4,-32-j*9],[u+5,-38-j*8],[u+11,-10],[u+4,0]],opal)
                    .poly([[u+5,-38-j*8],[u+11,-10],[u+4,0],[u-2,-3]],glass);
                else k.slab(a,u,-1,14,9+F(19*f()),j%2?base:shade(base,.29),p.i+j);
            }
        }else if(m==='ladder'||m==='pipes'){
            const u=m==='pipes'?-103:84;
            for(const j of [0,18])frame(a,u+j,-79,5,78,m==='pipes'?glass:tan);
            for(let i=0;i<7;i++)frame(a,u-1,-72+i*10,25,m==='pipes'?5:3,m==='pipes'?blue:wheat);
            if(m==='pipes')k.wheel(a,u+11,-39,12,.32,6);
        }else if(m==='cage'){
            frame(a,x-18,-37,38,37,wood);
            for(let i=0;i<6;i++)a.r(x-16+i*6,-35,4,30,ink).vl(x-17+i*6,-35,28,wheat);
            a.hl(x-18,-17,38,cream);
        }else if(m==='festoon'||m==='lamps'||m==='bell'||m==='brazier'){
            if(m==='festoon'){
                curve(a,-106,-83,106,-83,29,wood);
                for(let j=0;j<19;j++){
                    const u=j/18;
                    a.poly([[-106+212*u,-83+116*u*(1-u)],[-96+212*u,-81+116*u*(1-u)],[-101+212*u,-70+116*u*(1-u)]],[rim,col,cream][j%3]);
                }
            }else if(m==='bell'){
                frame(a,x-16,-61,33,4,wood);a.vl(x,-59,8,ink).ell(x,-44,8,9,gold).r(x-9,-41,19,6,wheat).ell(x,-33,3,3,tan);
            }else for(const u of [-97,97]){
                frame(a,u-4,-41,9,41,wood);frame(a,u-9,-39,19,5,tan);
                lamp(a,u,-37,old?opal:lit?gold:cream);
            }
        }
    }
    // Signs of the jobs already underway below the plateau. The centre
    // aperture, the seven recesses and the water emblem stay unobstructed.
    function underground(a,p,k){
        const i=p.i,bronze='#986047',cedar='#86412c',copper='#e0a054',night='#1e2138',inkBlue='#153452';
        if(i===4||i===12){
            const u=i===4?-85:84;
            for(let j=0;j<6;j++)frame(a,u-22,-83+j*10,44,5,bronze);
            for(const v of [-23,19])frame(a,u+v,-90,5,87,copper);
            if(i===12)for(let j=0;j<5;j++){
                const x=-94+4*j;
                a.vl(x,-119,97,coal).vl(x+1,-119,97,copper);
            }
        }
        if(i===5){
            frame(a,-119,-77,69,16,inkBlue);frame(a,-83,-61,15,57,inkBlue);
            for(let j=0;j<5;j++)frame(a,-115+j*14,-79,5,20,copper);
            for(const u of [71,100]){
                frame(a,u-10,-96,20,81,inkBlue);
                a.r(u-4,-92,8,70,'#5597ad').r(u-3,-54-(u%9),6,31+u%9,'#76decc');
                for(let j=0;j<8;j++)a.hl(u-3,-89+9*j,4,cream);
                orb(a,u,-89,9,bronze,cream);a.line(u,-89,u-4+u%8,-95,red);
            }
        }
        if(i===8){
            for(const d of [-1,1]){
                frame(a,d*84-33,-117,67,109,cedar);
                for(let j=0;j<5;j++){
                    const y=-113+j*20;
                    for(let l=0;l<3;l++){
                        const x=d*84-30+20*l;
                        frame(a,x,y,21,18,bronze);frame(a,x+3,y+4,15,6,wheat);a.hl(x+7,y+12,8,ink);
                    }
                }
                k.cornice(a,d*84-35,-120,70,copper);
            }
        }
        if(i===9){
            for(let j=0;j<2;j++){
                const u=j?80:-80;
                frame(a,u-28,-110,56,82,cedar);
                k.tablet(a,u-23,-104,47,71,cream);
                for(let l=0;l<3;l++)a.hl(u-13,-93+l*10,18+l*5,wood);
                a.line(u+1,-53,u+26,-92,ink).line(u+2,-53,u+27,-92,ink);
                a.poly([[u+13,-73],[u+13,-88],[u+28,-98],[u+25,-83]],opal).line(u+12,-71,u+27,-96,blue);
            }
        }
        if(i===10||i===15){
            for(let j=0;j<2;j++){
                const u=j?84:-84;
                frame(a,u-32,-115,65,92,night);
                if(i===10){
                    for(let m=0;m<3;m++)for(let l=0;l<2;l++){
                        const x=u-28+l*28,y=-34-m*26;
                        k.crate(a,x,y,28,25);a.r(x+5,y-22,12,8,cream).vl(x+18,y-23,21,wood);
                    }
                }else{
                    for(let l=0;l<2;l++){
                        frame(a,u-24+39*l,-114,8,89,bronze);
                        a.vl(u-21+39*l,-108,75,wheat);
                    }
                    for(let h=-113;h< -40;h+=32){
                        a.line(u-18,h,u+17,h+27,wheat).line(u+17,h,u-18,h+27,copper);
                    }
                    frame(a,u-17,j?-111:-58,34,30,inkBlue);
                    for(let l=0;l<5;l++)a.vl(u-12+l*6,j?-108:-55,24,sky);
                }
            }
        }
        if(i===11)for(let j=0;j<5;j++){
            frame(a,-110+j*45,-155,40,25,bronze);
            k.gem(a,-90+j*45,-143,11,8,inkBlue);k.gem(a,-90+j*45,-143,6,4,opal);
        }
        if(i===14){
            for(const u of [-85,85]){
                frame(a,u-31,-119,63,90,inkBlue);
                for(let j=0;j<8;j++){
                    const h=-110+j*10;
                    a.hl(u-26,h,52,glass);a.hl(u-25,h+2,51,blue);
                }
                a.vl(u,-113,46,copper);
                orb(a,u,-69,19,bronze,gold);orb(a,u,-69,14,wood,cream);
                for(const q of [-7,0,7])a.vl(u+q,-85,33,wood);
                frame(a,u-22,-51,45,7,copper);
            }
        }
    }
    const aprons=new WeakMap();
    const reduce=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    function approach(g,c,p,x,y){
        if(!plan(c,p))return;
        let sprite=aprons.get(p);
        if(!sprite){
            const [img,b]=mk(338,138),a=pa(b);
            b.translate(169,89);
            const n=index(c),{style,trade}=plan(c,p),[paint,base,trim]=palette[n];
            const wet=['wharf','raft','sail','steamer'].includes(style)||['boat','port'].includes(p.kind);
            const rough=['old','relic','twins'].includes(style)&&['cave','ruin','tomb','camp'].includes(p.kind);
            const colour=n===14&&p.i>=4?'#393757':wet?'#ab6946':n===14?'#755763':shade(base,.18),f=rng(n+'.'+p.id+'.yard');
            const side=wet?30:rough?31:17;
            // A worn ellipse of paving fades into the verge. Keep the turn
            // into each existing side workshop and the transit pad clear.
            for(let i=-7;i<=5;i++){
                const v=i*7,m=F(152*Math.sqrt(max(0,1-(v/42)**2)));
                for(let u=-m-(i%2)*4;u<m-side+5;u+=side){
                    if(rough&&f()<abs(u)*.003)continue;
                    const j=R(f()*2),z=shade(colour,(f()-.44)*.26);
                    a.r(u+j,v,side-j,7,shade(z,-.26)).r(u+j,v,side-1-j,6,z)
                     .hl(u+j,v,side-j-2,hi).vl(u+j,v,5,hi);
                    if(f()>.4)a.hl(u+4,v+4,5,low);
                    if(wet)a.px(u+j+2,v+3,ink).px(u+side-3,v+3,wood).hl(u+4,v+2,8,low);
                }
            }
            if(n===14&&p.i>=4){
                for(const j of [-1,1])for(let k=0;k<5;k++)a.r(j*34-2,2+k*8,4,4,blue).hl(j*34-2,3+k*8,4,opal);
            }else if(!rough){
                const ribbon=wet?wood:paint;
                for(const d of [-1,1]){
                    const u=d*31-3;
                    a.r(u,-1,6,41,ribbon).vl(u+1,0,41,cream).vl(u+4,0,41,shade(ribbon,.5));
                    for(let j=0;j<4;j++)a.r(u,6+j*9,6,3,shade(trim,.19)).hl(u+1,7+j*9,4,gold);
                }
                for(let i=0;i<3;i++){
                    const w=19+i*4;
                    a.r(-w,i*5,w*2,5,shade(colour,-.37)).r(-w,i*5,2*w,3,shade(colour,.16)).hl(-w,i*5,2*w,hi);
                }
            }
            for(const d of [-1,1]){
                const u=d*130;
                if(wet){
                    a.r(u-5,-57,11,68,wood).vl(u,-57,65,tan);for(let j=0;j<6;j++)a.hl(u-4,-47+j*9,9,cream);
                }else if(n===4||n===5||n===7||n===8||n===9||n===11||n===113){
                    for(let i=0;i<16;i++){
                        const x=u+F(f()*17)*d,v=F(f()*81)-72;
                        a.ell(x+6,v+4,8,3,low).ell(x,v,6,3,leaf).hl(x-3,v-2,6,fern).hl(x-2,v-3,3,'#e0eb91');
                        if(i%3===0)a.r(x,v-3,2,2,trim).px(x,v-4,cream);
                    }
                }else for(let i=0;i<12;i++){
                    const x=u+F(f()*11)*d,v=-F(f()*78);
                    a.r(x,v,9,4,low).r(x-1,v-2,8,4,shade(base,-.26)).hl(x-1,v-2,7,wheat);
                }
            }
            if(['tyres','wagon','truck','jerry','cases'].includes(trade)){
                for(let i=0;i<12;i++)for(const j of [-18,18])a.hl(75+j+R(i*.8),12+i*3,6,low);
            }
            sprite=img;aprons.set(p,img);
        }
        g.drawImage(sprite,x-169,y-89);
    }
    // Soft shoulders are drawn under the streets, before the junctions are
    // paved. This keeps the road centres continuous and free of clutter.
    function verge(a,c,d,l,t,r,b,visible){
        const n=index(c),dry=[6,12,13,14].includes(n),lush=[4,7,8,10,11].includes(n);
        const herb=lush?'#547531':dry?'#9c5137':'#958741';
        const marks=piece(n,d,dry,herb);
        for(const [x,y,w,h] of visible){
            const vert=w<h,start=vert?y:x,end=start+(vert?h:w),one=vert?x:y,two=vert?x+w:y+h;
            for(let u=F(max(start-16,(vert?t:l)-110)/96)*96;u<min(end,vert?b:r);u+=96){
                const k=F(hash2(u,one)*4)*96;
                if(vert){
                    a.g.drawImage(marks,k,24,25,96,one-24,u,25,96);
                    a.g.drawImage(marks,k+30,24,25,96,two-1,u,25,96);
                }else{
                    a.g.drawImage(marks,k,0,96,23,u,one-22,96,23);
                    a.g.drawImage(marks,k,121,96,23,u,two-1,96,23);
                }
            }
        }
    }
    function piece(n,d,dry,col){
        if(d.cache.has('verge'))return d.cache.get('verge');
        const [image,g]=mk(384,144),a=pa(g),f=rng(n+' verge');
        for(let v=0;v<4;v++)for(let k=0;k<4;k++){
            for(let j=0;j<34;j++){
                const u=F(f()*89),w=F(f()**3*16);
                const x=v*96+(k<2?u:k===2?17-w:32+w),y=k>1?25+u:k?122+w:17-w;
                a.r(x,y+2,6,3,low).r(x-1,y,5,3,col+'81').hl(x-1,y,4,hi);
                if(f()>.5&&!dry)a.vl(x,y-2,4,leaf).px(x+1,y-4,fern).px(x+2,y-2,fern);
            }
        }
        d.cache.set('verge',image);return image;
    }
    function kite(a,x,y,t,col){
        const u=x+R(6*sin(.75*t)),v=y+R(4*cos(1.52*t));
        curve(a,96,-99,u,v,8,ink);
        a.poly([[u,v-15],[u+11,v-2],[u,v+16],[u-11,v-2]],ink)
         .poly([[u,v-13],[u+10,v-2],[u,v+13],[u-9,v-2]],col)
         .poly([[u,v-13],[u+9,v-2],[u,v-2],[u-8,v-2],[u,v+12]],cream).vl(u,v-13,25,tan);
        for(let j=0;j<6;j++){
            const p=u+R(4*sin(3*t-j)),q=v+14+4*j;
            a.line(p,q,p+R(4*sin(3*t-j-1))-R(4*sin(3*t-j)),q+4,wood).hl(p-3,q+2,7,j%2?col:snow);
        }
    }
    function work(g,c,p,x,y,t,lit){
        const d=plan(c,p);if(!d)return;
        const a=pa(g),{trade:m,style:z}=d,n=index(c);
        const [b,base,rim]=palette[n],quiet=Game.set.motion||reduce;
        if(quiet)t=0;
        const marks=c.local?.lantern||[];
        g.save();g.translate(x,y);
        if(z==='rail'||z==='stop')clock(a,0,-97,13,c.time);
        if(m==='kite'){
            kite(a,138,-114,t,marks[1]===1?cream:coral);
            if(marks[5]===0)for(let i=0;i<5;i++)kite(a,126-i*21,-159-i%2*22,t+i,red);
        }
        if(z==='kiln'||z==='oven'||m==='brazier'){
            const f=z==='kiln'||z==='oven';
            for(const x of f?[75]:[-97,97]){
                const v=f?-6:-43;
                if(f)for(let j=-3;j<=3;j++){
                    const u=x+j*5,h=R(14+sin(j+3.8*t)*5+sin(5*t+j*4)*4);
                    a.poly([[u-5,v],[u+R(3*cos(t+j)),v-h],[u+6,v]],j%2?coral:gold)
                     .poly([[u-3,v],[u,v-h*.67],[u+4,v]],sun);
                }
                bloom(g,x,v-6,f?56:35,'#ff9135',.58+.08*sin(t*4));
                if(!quiet)for(let j=0;j<5;j++){
                    const e=(.6*t+j*.2)%1;
                    a.r(x+R(7*sin(j*7+t+e)),v-8-R(28*e),2,1,e>.78?coral:sun);
                }
            }
        }
        if(z==='wharf'||z==='steamer'||z==='sail'||z==='raft'||z==='span'){
            for(let i=0;i<10;i++){
                const u=41+(i*19)%64+R(4*sin(t*1.6+i));
                a.hl(i%2?u:-u,-1-i%5*2,8,'#b1ffe0ad');
            }
        }
        if(m==='signal'||m==='mile'||m==='route'){
            const x=96,v=m==='signal'?-81:-104;
            if(lit||m==='signal'){orb(a,x,v,4,wood,gold);bloom(g,x,v,29,'#ff8e35',.52);}
        }
        if(m==='wind'||z==='airport'||m==='mile'&&n===6){
            const u=z==='airport'?1:96,v=z==='airport'?-154:-101;
            for(let j=0;j<12;j++){
                const h=R(5-j/4),y=v+R((j/12)*5*sin(t*2.1-j*.51)+j*.31);
                a.r(u+2+j*2,y-h,2,h*2,j%4<2?rim:snow);
            }
        }
        if(n===14&&p.i>=4){
            const y=p.i===7||p.i===13?-36:-18;
            for(const u of [-30,30]){a.r(u-1,y-1,3,3,opal);bloom(g,u,y,30,'#4be3d9',.32+.08*sin(t*1.2+u));}
        }
        g.restore();
    }
    function bloom(g,x,y,r,c,b){
        if(!DepthFX.level())return;
        g.save();g.globalCompositeOperation='screen';g.globalAlpha*=b*DepthFX.level()/2;
        const grad=g.createRadialGradient(x,y,1,x,y,r);
        grad.addColorStop(0,c);grad.addColorStop(.36,c+'78');grad.addColorStop(1,c+'00');
        g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);g.restore();
    }
    // Flat inlays and worn areas beneath the existing tables. No obstacle
    // or symbol used for navigation is added to the walkable floor.
    function inlay(a,c,p,mode,s){
        const z=plan(c,p);if(!z)return false;
        const n=index(c),i=p.i,[b,wall,rim,light]=palette[n];
        const f=rng(n+' floor '+i),x=240,y=180;
        const faded='#ffefba58',brass='#e5ab67',patina='#42837a',shadow='#180f2a65';
        const below=n===14&&i>=4,wet=n===11&&i===14||n===12&&[6,9,10].includes(i);
        function track(u,col){
            a.r(u-5,103,11,150,shadow).r(u-3,104,6,148,col).vl(u-3,104,148,faded);
            for(let v=107;v<250;v+=14)a.r(u-2,v,4,3,shadow).hl(u-2,v+3,4,faded);
        }
        function terrace(x,y,w,h,colour,edge){
            a.ell(x,y+2,w+2,h+2,shadow).ell(x,y,w,h,edge).ell(x,y,w-3,h-2,colour);
        }
        if(below){
            const paint=['#4d5971','#35636b','#524c58','#795446','#975c4f','#835446',
                '#483c58','#73554a','#334967','#27646c','#695276','#434766'][i-4];
            if([4,5,10,11,12,15].includes(i)){
                const gap=i%3===0?38:57;
                for(let k=0;k<11;k++){
                    const v=106+k*13;
                    a.r(x-gap-10,v,gap*2+20,9,shadow).r(x-gap-9,v,gap*2+18,7,paint)
                        .hl(x-gap-9,v,gap*2+18,'#fedaa72d');
                    if(k%3===1)for(let j=-2;j<=2;j++)a.hl(x+j*9-3,v+3,6,low);
                }
                for(const d of [-1,1])track(x+d*gap,i===5?patina:'#8f7a74');
                if(i===12||i===4){
                    terrace(x,y,32,21,coal,brass);terrace(x,y,25,16,paint,glass);
                    for(let j=-2;j<=2;j++)a.hl(x-15,y+j*4,30,shadow);
                }
            }else if([8,9,14].includes(i)){
                for(let j=0;j<7;j++){
                    const u=163+j*22;
                    a.r(u,107,22,143,shadow).r(u+1,107,20,142,shade(paint,.13*f()));
                    for(let k=0;k<32;k++)a.vl(u+3+F(f()*15),112+F(f()*115),F(15*f()),k%2?'#f7ca9013':low);
                }
                for(const v of [113,222,238])a.r(167,v,146,4,coal).hl(167,v,146,brass);
                for(const u of [174,306])for(let v=119;v<219;v+=10)a.r(u-2,v,5,5,ink).r(u-1,v+1,3,3,brass);
            }else{
                terrace(x,y,83,50,paint,'#94826f');
                terrace(x,y,74,44,coal,brass);terrace(x,y,60,35,paint,patina);
                const count=i===7?7:i===6?4:12;
                for(let j=0;j<count;j++){
                    const u=j*2*PI/count-PI/2;
                    const X=x+R(cos(u)*66),Y=y+R(sin(u)*40);
                    a.ell(X,Y,6,4,patina).ell(X,Y,3,2,i===7?brass:opal);
                }
                if(i===13)for(let j=-2;j<=2;j++){
                    for(let k=-3;k<3;k++)a.line(x+12*k,y+j*8,x+12*k+6,y+j*8-4,opal).line(x+12*k+6,y+j*8-4,x+12*k+12,y+j*8,opal);
                }else for(let j=-2;j<=2;j++)a.r(x+j*12-3,y-18+4*abs(j),7,36-8*abs(j),shadow).hl(x+j*12-3,y-18+4*abs(j),7,brass);
            }
            return true;
        }
        if(wet){
            for(let k=0;k<13;k++){
                const u=F(f()*343)+60,v=F(f()*112)+125,w=F(f()*29)+15;
                a.ell(u,v,w,5,'#14324e42').hl(u-w/2,v,w,'#77b8d534').hl(u,v+3,F(w*.6),'#d5f6dd45');
            }
            for(const d of [-1,1])for(let j=0;j<15;j++){
                const v=121+j*9,u=240+d*F(51+f()*46);
                a.ell(u,v,F(f()*12)+3,4,shadow).hl(u-2,v-2,6,'#76a89f');
            }
            return true;
        }
        if(z.style==='garage'||z.trade==='wagon'||z.style==='corral'){
            for(const d of [-1,1]){
                const u=x+d*46;
                for(let j=0;j<27;j++){
                    const v=110+j*5,k=u+R(2*sin(j*.2));
                    a.line(k-5,v,k,v+2,shadow).line(k,v+2,k+5,v,shadow).hl(k-5,v+2,3,low);
                }
                for(let j=0;j<21;j++)a.ell(u+F(f()*32)-16,112+F(f()*126),F(f()*7)+1,2,low);
            }
            return true;
        }
        if(mode==='ship'||mode==='lookout'){
            const rose=i%2===0||z.style==='steamer';
            if(rose){
                terrace(x,y,61,44,shade(b,-.25),brass);
                terrace(x,y,52,38,'#775946',cream);
                for(let j=0;j<16;j++){
                    const v=j*PI/8,L=j%2?27:45;
                    const pt=(r,t)=>[x+R(cos(t)*r),y+R(.7*sin(t)*r)];
                    a.poly([pt(0,0),pt(11,v-.39),pt(L,v)],j%2?brass:light)
                     .poly([pt(0,0),pt(11,v+.39),pt(L,v)],j%2?wood:b);
                }
                a.ell(x,y,6,4,brass).ell(x,y,4,2,wood);
            }else{
                for(let k=0;k<8;k++){
                    const u=181+k*15;
                    a.r(u,124,14,102,wood).r(u+1,124,12,102,shade(tan,.12*f()));
                    for(const v of [132,217])a.r(u+6,v,3,3,ink).hl(u+6,v,3,brass);
                }
                for(const v of [122,221])a.r(174,v,132,6,wood).hl(174,v,132,wheat);
            }
            for(const u of [52,427]){
                a.vl(u,109,140,wood).vl(u+1,109,140,brass);
                for(let k=0;k<10;k++)a.hl(u-1,111+k*14,5,shadow);
            }
            return true;
        }
        if(mode==='grotto'||mode==='canvas'||mode==='sanctum'&&(n===6||n===7||n===9||n===13)){
            const sand=mode==='canvas'?wheat:mode==='grotto'?'#af897b':wall;
            // Wind-blown edges, stone spalls and the scuffed route past the desk.
            for(let j=0;j<125;j++){
                const u=44+F(f()*392),v=108+F(f()*136);
                const w=F(f()*13)+3;
                a.ell(u,v,w,3,sand+'36').hl(u-w,v+2,w+1,low);
                if(j%4===0)a.hl(u,v,3,faded);
            }
            if(mode==='canvas'){
                for(const d of [-1,1]){
                    const u=x+d*49;
                    a.r(u-4,107,9,144,shade(b,-.2));
                    for(let j=0;j<22;j++)a.r(u-3,110+6*j,7,3,j%2?rim:wheat);
                }
                for(let j=0;j<31;j++)a.hl(x-44,112+j*4,89,j%2?'#8a432a73':'#fbe28991');
            }else for(let j=0;j<3;j++){
                let u=F(f()*220)+118,v=107;
                for(let k=0;k<15;k++){
                    const X=u+F(f()*21)-10,Y=v+F(f()*9)+2;
                    a.line(u,v,X,Y,shadow).line(u+1,v+1,X+1,Y+1,hi);
                    u=X;v=Y;
                }
            }
            return true;
        }
        if(mode==='rail'){
            for(const d of [-1,1]){
                const u=x+d*57;
                a.r(u-8,104,17,146,b);
                for(let j=0;j<9;j++){
                    a.r(u-6,108+j*16,13,13,wheat).r(u-4,110+j*16,9,9,rim);
                    a.hl(u-3,114+j*16,7,cream);
                }
            }
            for(let j=0;j<9;j++)for(let k=0;k<6;k++)if((j+k)%2)a.r(192+k*16,105+j*16,16,16,'#fff3bd53');
            return true;
        }
        if((mode==='home'||mode==='market'||mode==='library')&&(n===7||n===11||n===13||n===113||i%2===0)){
            const warp=n===7||n===13||mode==='market';
            const base=warp?shade(rim,-.25):shade(b,-.22);
            const h=warp?127:110,w=warp?119:145,ox=x-(w>>1),oy=y-(h>>1);
            for(let j=0;j<w;j+=4)for(const d of [-1,1])a.vl(ox+j,y+d*(h>>1)-3,8,cream);
            a.r(ox,oy,w,h,base);
            for(let k=0;k<h;k+=2)a.hl(ox,oy+k,w,k%4?low:hi);
            for(const d of [-1,1]){
                const u=x+d*((w>>1)-9);
                a.r(u-6,oy,12,h,warp?b:rim).vl(u-6,oy,h,cream).vl(u+6,oy,h,cream);
                for(let j=0;j<h-6;j+=9)a.r(u-2,oy+3+j,5,5,light);
            }
            const cols=warp?3:4,W=warp?27:26,H=warp?24:23;
            for(let j=0;j<4;j++)for(let k=0;k<cols;k++){
                const u=x+R((k-(cols-1)/2)*W),v=y+R((j-1.5)*H);
                const gem=(w,h,col)=>a.poly([[u-w,v],[u,v-h],[u+w,v],[u,v+h]],col);
                gem(12,10,(k+j)%2?brass:light);gem(9,8,warp?b:rim);gem(5,4,base);a.hl(u-1,v,3,cream);
            }
            return true;
        }
        return false;
    }
    // A field object at its normal game scale, not an extra item to collect.
    // Scale models stand in for immovable exhibits like a wall or doorway.
    function pages(a,v,accent){
        const open=v==='book'||v==='atlas';
        if(open){
            frame(a,-26,-26,53,24,wood);
            for(let d of [-1,1]){
                const x=d<0?-24:1;frame(a,x,-28,23,22,cream,tan);
                a.hl(x+1,-6,22,wheat).vl(x+20,-26,20,lightInk);
                for(let j=0;j<4;j++)a.hl(x+4,-24+4*j,12+j%2*4,j===1?accent:tan);
            }
            a.r(-1,-27,2,22,tan).r(2,-10,3,10,red);
        }else{
            frame(a,-20,-23,41,20,wood);frame(a,-19,-26,39,22,wheat);
            frame(a,-21,-28,39,21,cream);
            for(let j=0;j<4;j++)a.hl(-16,-24+4*j,19+(j*7)%11,j?tan:accent);
            if(v==='pad')frame(a,-9,-30,14,5,glass);
            if(v==='letter'){
                a.r(-19,-26,35,18,snow).line(-18,-25,-2,-14,tan).line(-2,-14,15,-26,tan);
                orb(a,-1,-15,4,ink,red);a.px(-2,-17,cream);
            }
            if(v==='calendar'){
                a.r(-20,-28,37,6,red).r(-17,-21,32,13,snow);
                for(let i=-15;i<14;i+=5)for(let j=-20;j<=-11;j+=4)a.r(i,j,2,2,i===-10?red:ink);
                for(const d of [-13,10])frame(a,d,-32,3,8,glass);
            }
        }
        if(v==='sketch'||v==='atlas'){
            a.r(-17,-24,31,15,wheat);
            for(let j=0;j<21;j++){
                const u=j-13,y=R(-16+3*sin(.52*j)+2*cos(j));
                a.vl(u,y,3,blue).px(u,y,sky);
            }
            for(let j=0;j<4;j++)a.r(-12+7*j,j%2?-19:-13,3,3,red);
        }
        if(v==='stamp'){frame(a,3,-15,20,10,plum);frame(a,6,-21,14,8,tan);orb(a,13,-25,6,ink,red);a.hl(11,-28,4,cream);}
        if(v==='pen'||v==='book'){
            frame(a,21,-15,9,11,blue);a.r(24,-19,4,5,ink).line(25,-17,32,-37,snow)
                .line(24,-17,31,-37,ink).line(25,-24,30,-25,gold);
        }
    }
    const lightInk='#9045336b';
    function stoneObject(a,v,col){
        const raw=shade(col,-.27);
        if(v==='column'){
            frame(a,-21,-10,42,9,raw);frame(a,-16,-27,19,19,col);frame(a,-19,-12,24,6,wheat);
            a.poly([[-15,-26],[-8,-36],[-5,-31],[1,-35],[2,-21]],col).vl(-13,-27,13,cream);
            frame(a,7,-20,17,12,raw);a.hl(8,-16,15,wheat);return;
        }
        if(v==='chips'||v==='dry'||v==='ash'){
            frame(a,-25,-18,50,15,raw);
            for(let i=0;i<12;i++){
                const x=-19+F(36*hash2(16,i)),y=-8-F(11*hash2(i,61));
                a.ell(x,y,5,3,wood).ell(x-1,y-2,4,3,v==='ash'?(i%2?plum:coal):i%2?col:wheat).hl(x-3,y-4,5,cream);
            }
            return;
        }
        if(v==='face'||v==='eye'){
            frame(a,-19,-10,39,7,raw);
            if(v==='eye'){
                a.ell(0,-17,20,8,ink).ell(0,-17,19,7,cream);orb(a,1,-17,8,ink,sea);orb(a,1,-17,5,blue,ink);a.r(-3,-22,3,3,snow);return;
            }
            a.ell(0,-22,14,17,ink).ell(0,-22,13,16,col).ell(1,-25,14,5,raw);
            for(let j of [-1,1])a.ell(6*j,-25,4,2,ink).hl(6*j-2,-25,5,opal).px(6*j,-25,ink);
            a.r(-1,-21,4,6,raw).vl(-2,-23,6,cream).hl(-5,-13,11,wood).hl(-3,-11,7,snow);return;
        }
        if(v==='model'||v==='channel'){
            frame(a,-27,-22,54,19,blue);a.ell(-1,-15,21,7,fern);
            if(v==='channel')a.r(-24,-17,48,4,sky);
            else for(let i=-1;i<2;i++){frame(a,i*12-5,-29,10,15,wheat);a.hl(i*12-7,-28,14,snow);}
            return;
        }
        if(v==='slate'||v==='rubbing')col=v==='slate'?blue:wheat;
        frame(a,-23,-31,46,26,col);frame(a,-26,-8,52,6,raw);a.r(18,-29,4,19,low);
        if(v==='pecks'||v==='rubbing'||v==='tablet'||v==='slate'){
            for(let i=0;i<5;i++){
                const x=-17+i*7;
                a.vl(x,-25,13,ink).line(x-2,-19,x+4,-15,wood).hl(x-2,-22,6,ink).px(x+3,-27,red);
                if(v==='slate')a.line(x+1,-25,x+4,-14,sky);
            }
        }else if(v==='hand'){
            for(const d of [-1,1]){
                const x=d*9;a.r(x-4,-19,10,7,red);
                for(let j=0;j<5;j++)a.vl(x-4+2*j,-22+abs(j-2),7,red);
            }
        }else if(v==='brick'||v==='wall'||v==='stone'){
            for(let j=0;j<3;j++)for(let i=0;i<3;i++){const x=-20+i*13,y=-28+j*7;
                a.r(x,y,13,7,wood).r(x,y,12,6,(j+i)%2?raw:col).hl(x,y,11,cream);}
        }else{
            frame(a,-15,-27,30,20,plum);
            if(v==='door')for(let d of [-1,1]){frame(a,12*d-6,-26,12,19,tan);orb(a,d*9,-16,2,ink,gold);}
            else if(v==='niche')lamp(a,0,-8,gold);
            else a.hl(-12,-16,24,sky).hl(-12,-15,23,opal).r(-4,-13,14,2,glass);
        }
    }
    function workpiece(a,v,col){
        switch(v){
        case 'clock':frame(a,-15,-11,31,8,wood);clock(a,0,-22,14);break;
        case 'compass':case 'zodiac':case 'mirror':{
            frame(a,-22,-12,44,8,wood);
            for(const x of v==='mirror'?[-10,10]:[0]){
                const d=v==='mirror'?10:15;orb(a,x,-22,d+2,ink,wheat);orb(a,x,-22,d,wood,v==='mirror'?sky:blue);
                if(v==='mirror'){a.line(x-6,-20,x+2,-29,cream).line(x-5,-17,x+4,-27,snow);continue;}
                for(let j=0;j<12;j++)a.r(x-1+R(11*cos(j*PI/6)),-22+R(11*sin(j*PI/6)),2,2,sun);
                if(v==='compass')a.poly([[-7,-13],[0,-24],[8,-31],[2,-18]],coral).line(-6,-14,8,-31,snow);
                else{orb(a,x,-22,8,gold,red);orb(a,x,-22,4,wheat,cream);}
            }break;
        }
        case 'tea':case 'pots':case 'jar':case 'bowls':case 'vial':case 'tray':case 'basin':case 'ink':{
            a.ell(0,-10,27,8,ink).ell(0,-11,26,7,wheat);
            if(v==='pots')for(const y of [-10,-4])frame(a,-27,y-3,54,5,wood);
            for(let j=-1;j<=1;j++){
                const x=j*15,h=v==='jar'||v==='pots'?11-j*3:v==='vial'||v==='ink'?9:5;
                if(v==='basin'||v==='tray'){if(j)continue;a.ell(0,-14,21,7,blue).ell(0,-15,19,5,snow).ell(0,-15,16,4,sky);break;}
                const c=v==='tea'?(j?tan:sky):j?(j<0?col:sea):v==='vial'?blue:clay;
                a.ell(x,-10-h,7,h,ink).ell(x,-11-h,6,h-1,c).vl(x-3,-9-h*2,h,hi).hl(x-4,-12,9,gold);
                if(v==='bowls'||v==='tea')a.ell(x,-10-h*2,7,3,cream).ell(x,-10-h*2,5,2,v==='tea'?wood:blue);
                else frame(a,x-4,-14-h*2,9,6,c);
            }
            break;
        }
        case 'flag':a.r(-11,-36,3,31,wood).r(-8,-35,25,14,red).hl(-7,-34,23,gold);frame(a,-20,-8,22,6,tan);break;
        case 'lamp':case 'torch':frame(a,-17,-9,34,6,wood);lamp(a,0,-14,gold);a.r(-2,-23,4,11,sun);break;
        case 'tripod':a.g.save();a.g.scale(.75,.75);tripod(a,0,-5);a.g.restore();break;
        case 'photo':case 'cards':case 'lightbox':case 'dryer':
            if(v==='lightbox')frame(a,-27,-27,54,25,opal);else frame(a,-27,-28,54,23,wood);
            for(const j of [-1,0,1]){
                const x=j*16;frame(a,x-7,-25,14,17,v==='cards'?wheat:cream);
                a.r(x-5,-23,10,12,j===1?blue:plum).ell(x,-19,2,2,cream).poly([[x-5,-12],[x,-18],[x+5,-12]],sky);
                if(v==='dryer')frame(a,x-2,-33,4,10,tan);
            }break;
        case 'slats':case 'crate':case 'plank':case 'trap':case 'seat':case 'strut':case 'rails':case 'rollers':case 'pedals':case 'rudder':
            if(v==='seat'){
                for(let i=0;i<3;i++){const u=i*7-12,y=-11-5*i;frame(a,u,y-18,16,16,tan);frame(a,u,y-4,23,5,wood);
                    a.r(u,y,3,8,tan).r(u+19,y,3,8,tan);}break;
            }
            if(v==='rudder'){frame(a,-19,-25,15,20,wood);frame(a,-19,-25,39,5,tan);a.hl(-16,-13,10,wheat);break;}
            for(let j=-2;j<3;j++)frame(a,-20,-26+4*(j+2),40,5,j%2?tan:wheat);
            for(let d of [-16,12])frame(a,d,-28,5,24,v==='rails'?blue:wood);
            if(v==='trap'||v==='crate')a.line(-13,-23,14,-7,ink).line(-12,-23,15,-7,cream);
            if(v==='rollers'||v==='pedals')for(let d of [-10,10])orb(a,d,-16,7,ink,glass);break;
        case 'weights':case 'scale':case 'bell':case 'pin':
            frame(a,-25,-8,51,5,wood);
            if(v==='scale'){frame(a,-2,-27,5,19,glass);frame(a,-21,-32,42,6,wood);}
            for(let i=-1;i<2;i++){
                const x=i*15;
                orb(a,x,-19+2*i,6-i,ink,gold);a.r(x-5,-19+2*i,11,10-2*i,tan).hl(x-7,-10,15,ink).vl(x-3,-20+2*i,9-2*i,wheat);
                if(v==='bell')orb(a,x,-8,2,ink,cream);
            }break;
        case 'clockwork':case 'abacus':case 'ruler':case 'level':case 'sign':
            frame(a,-24,-27,49,22,v==='sign'?blue:wood);
            for(let j=-21;j<21;j+=5){
                if(v==='abacus'){a.vl(j,-25,17,gold);for(let l=0;l<2+(j+21)%3;l++)a.r(j-1,-10-4*l,4,3,j%2?coral:cream);}
                else if(v==='sign')for(let l=0;l<3;l++)a.hl(j,-23+6*l,4,l?cream:gold);
                else a.vl(j,-25,j%2?9:5,cream);
            }
            if(v==='level'){frame(a,-13,-19,26,9,fern);a.ell(1,-15,4,2,sun);}break;
        case 'radio':case 'panel':case 'phone':case 'audio':
            frame(a,-22,-29,44,25,coal);frame(a,-18,-24,20,9,opal);
            if(v==='radio')a.line(16,-29,24,-44,ink);
            for(let i=0;i<3;i++)a.hl(-19,-13+i*3,20,glass);
            for(let i=0;i<2;i++)orb(a,11,-12-10*i,4,ink,i?gold:coral);
            if(v==='phone')for(let j of [-19,11])frame(a,j,-32,9,8,ink);
            if(v==='audio')for(let j of [-11,11])orb(a,j,-18,8,ink,sky);
            break;
        case 'shoe':case 'shoes':case 'glasses':case 'float':case 'vanes':
            for(const d of [-1,1]){
                const x=11*d;
                if(v==='shoes')a.ell(x,-14,8,11,ink).ell(x,-16,7,10,tan).r(x-5,-15,11,8,wheat).hl(x-6,-20,12,cream);
                else{orb(a,x,-16,10,ink,v==='glasses'?sky:wheat);a.hl(x-5,-21,8,cream);}
            }
            if(v==='glasses')a.hl(-3,-19,7,ink).line(-20,-19,-16,-29,ink).line(20,-19,24,-29,ink);
            if(v==='vanes')a.line(-18,-12,18,-24,wood).line(-11,-25,11,-10,wood);
            break;
        case 'cord':case 'coil':case 'chain':case 'reel':case 'net':case 'hook':case 'straps':case 'key':
            if(v==='net'){net(a,-20,-28,42,21,cream);break;}
            if(v==='key'){orb(a,-14,-15,9,wood,gold);orb(a,-14,-15,5,ink,col);a.r(-7,-17,29,5,gold).r(11,-12,5,6,gold).r(19,-12,3,6,gold);break;}
            roll(a,-7,-10,15,v==='chain'||v==='hook'?glass:wheat);
            if(v==='hook'){orb(a,14,-13,7,ink,sky);orb(a,14,-14,4,ink,col);a.r(8,-22,7,7,col).vl(20,-32,22,cream);}
            else curve(a,-8,-17,26,-11,11,v==='straps'?coral:cream);
            if(v==='reel'){frame(a,-26,-28,6,22,tan);frame(a,7,-28,6,22,tan);}break;
        case 'cuff':case 'mat':case 'visor':case 'shade':case 'sack':case 'reed':case 'grain':case 'basket':case 'bellows':
            for(let i=0;i<3;i++){
                frame(a,-19+i*2,-13-i*5,38,8,[cream,red,wheat][i]);a.hl(-14+i*2,-10-i*5,24,tan);
            }
            if(v==='sack'||v==='basket'||v==='grain'||v==='reed'){
                for(let i=0;i<21;i++)a.r(F(hash2(i,5)*27-11),F(hash2(7,i)*8-28),3,4,i%3?gold:cream);
            }else if(v==='visor')frame(a,-6,-26,27,11,blue);else a.vl(4,-22,16,coral);break;
        case 'loaf':case 'lunch':case 'cradle':case 'case':
            frame(a,-22,-22,45,19,tan);frame(a,-14,-31,29,10,wood);frame(a,-22,-19,45,7,wheat);
            if(v==='lunch'||v==='loaf'){
                for(const x of [-12,2,14])a.ell(x,-21,8,6,wood).ell(x,-22,7,5,wheat).hl(x-1,-25,4,snow);
            }else frame(a,-3,-16,7,6,gold);
            break;
        case 'stem':
            frame(a,-8,-19,16,14,sky);a.vl(0,-32,21,leaf).ell(-5,-26,5,3,fern).ell(6,-31,6,3,leaf);
            orb(a,-1,-35,5,red,coral);a.r(-2,-36,3,3,cream);break;
        default:return false;
        }
        return true;
    }
    function object(a,c,p,x,y,s){
        const v=plan(c,p)?.item;if(!v)return false;
        let ok=true;
        withOrigin(a,x,y,()=>{
            a.ell(1,-4,28,4,dark);
            if(['book','letter','atlas','sketch','pad','calendar','ticket','stamp','pen'].includes(v))pages(a,v,s.cloth);
            else if(['column','chips','dry','ash','wall','hand','slate','rubbing','brick','pecks','tablet','stone','face','niche','waterline','door','eye','model','channel'].includes(v))stoneObject(a,v,s.wall);
            else ok=workpiece(a,v,s.col);
        });return ok;
    }
    // In workshops each completed decision leaves something on the sill.
    // These are reads of the old answer indices. Missing records stay blank.
    const keepsakes={
        4:[['bell','atlas'],['flag','radio']],5:[['reel','face'],['pots','stamp']],
        6:[['radio','sign'],['atlas','radio']],7:[['book','coil'],['stem','crate']],
        8:[['case','weights'],['book','pad']],9:[['case','straps'],['book','bell']],
        10:[['flag','coil'],['basket','float']],11:[['lamp','book'],['float','lamp']],
        12:[['letter','net'],['brick','model']],13:[['letter','ruler'],['case','vial']],
        113:[['stamp','photo'],['lightbox','cards']],14:[['tray','basket'],['loaf','phone']]
    };
    function shelf(a,v,x,y,col){
        withOrigin(a,x,y,()=>{
            if(['book','atlas','pad','letter','stamp'].includes(v))pages(a,v,col);
            else if(['face','brick','model'].includes(v))stoneObject(a,v,wheat);
            else workpiece(a,v,col);
        });
    }
    function workshop(g,c,p,j,t){
        const n=index(c),a=pa(g),f=c.local?.lantern||[],op=f[j*3+2];
        const [b,stone,rim]=palette[n],finished=op===0||op===1;
        // Each alcove has its own material sample even before a decision.
        const id=keepsakes[n][j],m=plan(c,p);
        const left=({4:['cord','ice'],5:['pots','lamp'],6:['compass','radio'],7:['grain','stem'],8:['case','brick'],
            9:['bell','audio'],10:['cord','radio'],11:['photo','reel'],12:['net','tablet'],13:['clock','vial'],
            113:['photo','photo'],14:['loaf','panel']})[n][j];
        frame(a,45,91,101,9,wood);frame(a,335,91,101,9,wood);
        if(left==='ice')crates(a,93,93,sky);else shelf(a,left,96,96,b);
        if(finished)shelf(a,id[op],383,96,rim);
        else{frame(a,357,86,49,6,b);a.r(361,83,42,4,wheat).hl(366,84,30,tan);}
        if(n===4&&!j){
            curve(a,173,18,300,28,17,wood);
            for(const x of [212,260]){
                const v=R(55+2*sin(t*1.24+x));
                a.vl(x,33,v-33,tan).poly([[x,v-13],[x+12,v],[x,v+16],[x-12,v]],ink)
                    .poly([[x,v-12],[x+10,v],[x,v+14],[x-10,v]],x===212?coral:cream).vl(x,v-11,21,wheat);
            }
        }else if(n===113||n===11&&!j){
            curve(a,164,23,312,31,14,wood);
            for(let i=0;i<4;i++){
                const u=184+i*32,v=30+R(12*sin(i*.83));
                frame(a,u,v,21,23,cream);a.r(u+2,v+2,17,17,plum).ell(u+11,v+8,4,4,wheat)
                    .ell(u+10,v+17,7,5,sky).r(u+10,v-5,3,8,tan);
            }
        }else if(n===12&&!j){
            net(a,193,25,96,34,finished&&op===1?gold:snow);
        }else if(n===14&&j){
            frame(a,195,38,90,48,coal);
            for(let h=0;h<3;h++)for(let i=0;i<7;i++)
                orb(a,204+i*12,45+h*13,4,ink,(finished?i<3:i===2&&h===1)?gold:tan);
            curve(a,216,45,264,59,25,coral);curve(a,205,57,241,70,15,opal);
        }
        if(finished)for(const x of [348,422]){lamp(a,x,86,opal);bloom(g,x,78,26,'#82e6c0',.38);}
    }
    function inside(a,c,p,mode,s,k){
        const rec=plan(c,p);if(!rec)return;
        const {trade:m,style:z}=rec;
        const n=index(c),[b,stone,rim,tint]=palette[n],f=rng(p.id+'.'+n);
        const water=n===11&&p.i===14||n===12&&[6,9,10].includes(p.i);
        const below=n===14&&p.i>3;
        const hard=below||mode==='sanctum'||mode==='grotto';
        const home=mode==='home'||mode==='chapel'||z==='palace'||z==='clinic';
        const deck=mode==='ship'||mode==='lookout';
        const tool=mode==='work'||mode==='canvas'||mode==='rail';
        const band=below?'#395462':hard?shade(stone,-.52):b;
        const hi=below?opal:hard?wheat:cream;
        // Skirting and a flush perimeter set into the existing floor.
        for(const d of [-1,1]){
            const u=d<0?19:447;
            a.r(u,104,14,160,band).vl(u+2,104,160,hi).vl(u+11,104,160,hi);
            for(let j=0;j<12;j++){
                const v=110+j*13;
                k.gem(a,u+7,v,4,5,j%2?hi:tint);a.px(u+7,v,band);
            }
            const x=d<0?18:278;
            a.r(x,252,183,13,band).hl(x,254,183,hi).hl(x,262,183,hi);
            for(let j=0;j<12;j++){
                const y=x+8+15*j;
                if(p.i%2)k.gem(a,y,258,6,3,j%2?tint:hi);
                else a.r(y-4,256,9,5,hi).r(y-2,257,5,3,band);
            }
        }
        const {exhibit:[X,Y],supply:[U,V]}=VoyageArt.inside(c,p);
        for(const [x,y,w] of [[X,Y,47],[U,V,42]]){
            a.ell(x+5,y+8,w+8,15,low).ell(x,y+7,w-1,10,dark);
            if(home||deck||mode==='library'||mode==='market'){
                a.r(x-w,y-12,2*w,36,band).r(x-w+3,y-9,2*w-6,29,hi).r(x-w+5,y-7,2*w-10,25,s.cloth);
                for(let i=-w+7;i<w-6;i+=8)k.gem(a,x+i,y+13,3,3,tint);
            }
            if(tool||hard)for(let i=0;i<31;i++){
                const u=x+F(96*f()-48),v=y+F(f()*18)+9;
                a.hl(u,v,F(f()*6)+1,low).px(u,v-1,i%3?tint:hi);
            }
        }
        if(tool){
            for(const s of [-1,1]){
                const u=s<0?151:320;
                a.r(u,99,6,150,shade(b,-.34));
                for(let i=0;i<15;i++)a.r(u+1,101+10*i,4,4,tint);
            }
            if(z==='kiln'||z==='oven'){
                k.arch(a,240,96,41,35,ink);k.arch(a,240,95,39,34,clay);
                k.arch(a,240,95,33,31,plum);k.arch(a,240,95,27,23,red);
                for(let i=0;i<4;i++)frame(a,197+i*22,91,22,10,wheat);
                k.band(a,192,18,96,b,cream);
            }else if(z==='garage'){
                frame(a,179,24,123,71,coal);
                for(let x=187;x<292;x+=14)a.vl(x,34,47,blue);
                for(let j=0;j<4;j++){
                    const x=192+12*j;
                    a.r(x-1,42,4,35,sky).r(x-3,73,8,8,glass);orb(a,x,42,5,ink,steel);orb(a,x,42,3,ink,coal);
                }
                for(let j=0;j<3;j++)roll(a,269,88-j*15,23,'#36394b');
            }else if(z==='lab'){
                frame(a,168,22,145,72,plum);curve(a,171,29,309,26,15,tan);
                for(let j=0;j<4;j++){
                    const u=184+j*31,v=32+R(9*sin(j));
                    frame(a,u,v,27,34,tan);a.r(u+2,v+2,23,26,ink)
                        .ell(u+14,v+11,6,6,sky).ell(u+14,v+23,9,5,blue).r(u+12,v-4,3,6,cream);
                }
            }
        }
        // Keep the centre open for the actor and any existing site feature.
        if(home){
            for(const x of [62,402]){
                frame(a,x-18,83,39,18,band);flower(a,x,85,p.i+x,1,true);
            }
            if(z==='clinic'){
                frame(a,344,48,74,46,cream);orb(a,381,70,17,snow,red);a.ell(386,69,13,13,snow);
            }
        }else if(hard){
            for(const x of [49,431]){
                if(below){
                    frame(a,x-4,18,9,81,coal);for(let j=0;j<6;j++)a.r(x-2,21+13*j,5,8,opal);
                }else if(!water)k.column(a,x,103,86,7,stone,b);
            }
            if(n===8&&p.i===4)for(const u of [105,375]){
                a.g.save();a.g.translate(u,101);a.g.scale(.59,.59);baboon(a,0,stone);a.g.restore();
            }
        }else if(deck){
            for(const x of [84,394]){
                frame(a,x-24,91,48,7,wood);roll(a,x,88,17,wheat);
                if(m==='nets'||m==='buoy')net(a,x-16,28,37,45,cream);
            }
        }else if(mode==='terrace'||mode==='market'){
            for(const x of [67,392]){
                stalks(a,x,87,f);frame(a,x-24,84,49,14,tan);frame(a,x-26,83,53,6,stone);
            }
        }
        if(m==='cane'||m==='dates'||m==='grain')for(let i=0;i<3;i++)stalks(a,342+i*29,93,f,m==='grain');
        if(m==='jerry'||m==='cases'||m==='medic')crates(a,400,95,m==='medic'?cream:b);
        if(m==='tripod'||m==='survey'||m==='camera'&&z!=='lab')tripod(a,400,95,m==='camera');
        if(m==='pots'&&mode!=='market')for(let i=0;i<4;i++)k.amphora(a,341+i*26,97,[gold,b,rim,cream][i],1.4);
        if(m==='ladder'||m==='pipes')for(const x of [56,416]){
            for(let y=18;y<92;y+=11)frame(a,x-12,y,24,4,wood);
            frame(a,x-12,14,4,85,glass);frame(a,x+8,14,4,85,glass);
        }
        if(m==='festoon'||z==='palace')for(const x of [32,288]){
            curve(a,x,13,x+160,13,37,b);
            for(let i=1;i<9;i++){
                const u=i/9;orb(a,x+R(160*u),16+R(148*u*(1-u)),4,ink,i%2?gold:tint);
            }
        }
        if(m==='cage'||m==='lamps'||m==='bell')for(let j=0;j<4;j++)lamp(a,317+31*j,77-9*(j%2),j%2?gold:opal);
        if(m==='rock'||m==='crystal')for(const x of [66,375])for(let j=0;j<3;j++)k.slab(a,x+18*j,96,16,16+F(f()*21),m==='crystal'?sky:stone,j);
        if(m==='books'||z==='bureau'||z==='press'){
            for(let j=0;j<3;j++)frame(a,350+j*5,76-14*j,68,20,j===1?tan:wood);
            for(let j=0;j<3;j++)frame(a,380+j*5,82-14*j,14,7,cream);
        }
        if(m==='signal'||m==='vials'||m==='weights'||z==='scale')shelf(a,rec.item,389,99,b);
        if(m==='wind')for(let i=0;i<2;i++)k.wheel(a,70+i*340,65,23,.2,10);
        if(m==='kite'){
            curve(a,302,22,449,24,14,wood);
            for(let j=0;j<3;j++){
                const x=333+40*j,y=j%2?57:52;
                k.gem(a,x,y,16,23,ink);k.gem(a,x,y,14,21,j%2?cream:coral);a.vl(x,y-19,39,wheat).hl(x-13,y,27,wheat);
                curve(a,x,y+22,x-9,y+41,-5,tan);
            }
        }
    }
    const steel='#96b7ca';
    function light(g,c,p,mode,t){
        if(reduce)t=0;
        const rec=plan(c,p);if(!rec)return;
        const {style:z,trade:m}=rec,n=index(c);
        if(z==='kiln'||z==='oven'){
            const a=pa(g);
            for(let i=-4;i<=4;i++){
                const x=240+i*5,y=R(73-11*sin(t*4+i)-6*sin(t*3+i*2)),h=R(3*sin(5*t+i));
                a.poly([[x-7,91],[x+h,y],[x+6,91]],i%2?coral:gold)
                 .poly([[x-4,91],[x-h,(y+101)/2],[x+4,91]],sun);
            }
            bloom(g,240,94,122,'#ff692a',.64+.08*cos(t*3));
        }else if(z==='lab')bloom(g,240,68,139,'#ff1427',.48);
        if(m==='lamps'||m==='festoon'||m==='bell'||m==='cage')bloom(g,362,66,104,'#ffc05a',.42);
        if(n===14&&p.i>3){
            for(const x of [49,431])bloom(g,x,61,70,'#46e9ec',.3+.04*sin(t*2));
        }
    }
    return {inlay,house,workshop,verge,approach,work,object,inside,light,plan};
})();
