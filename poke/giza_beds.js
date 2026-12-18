// Pharaoh's lentils. Draw the cut faces below the five removable finds.
// The dark sockets are part of the bed, so an old save needs no new art flags.
const GizaBeds = (() => {
    const {floor,round,sin,cos,PI}=Math;
    const ink='#272137', wine='#623840',clay='#984939',copper='#bd6b3f',
        buff='#da9858', gold='#ffc864', pearl='#fff5d3',cream='#ffe3a2',
        sea='#1a4759',green='#207375',teal='#30a093',mint='#88d2b5',
        navy='#213546',iron='#637187',red='#ec5531',shadow='#35163152';
    function draw(x,y,w,h,paint,flat=true) {
        const [c,g]=mk(w,h);g.translate(-x,-y);
        paint(pa(g));return {c,ox:x,oy:y,noShadow:true,flat};
    }
    function stratum(A,R,points,d,color) {
        const layer=(k,c)=>A.poly(points.map(([x,y])=>[x,y+k]),c);
        layer(d+3,shadow);layer(d+1,wine);layer(d,clay);
        layer(round(.7*d),'#ae6645');layer(round(.56*d),'#8c4939');
        layer(round(.43*d),'#cb8451');layer(2,'#f2bb72');layer(0,color);
        for(let j=0;j<points.length;j++){
            const [x,y]=points[j],[u,v]=points[(j+1)%points.length];
            if (x>u) {
                A.line(x,y,u,v,cream).line(x,y+1,u,v+1,'#f4c086');
                for(let i=1;i<x-u;i+=3+floor(R()*9)){
                    const dy=y+round((v-y)*i/(x-u));
                    A.vl(x-i,dy+2,floor(R()*d),'#673b3863').px(x-i-1,dy+2,cream);
                }
            } else A.line(x,y,u,v,'#865041');
        }
    }
    function shell(A,x,y,r,tilt=0) {
        const ry=round(r*.76);
        A.ell(x+1,y+3,r+1,ry,ink).ell(x,y+1,r+1,ry+1,wine)
            .ell(x,y,r,ry,'#be7641').ell(x,y-1,r,ry,'#ffcc79').ell(x-1,y-2,r-2,ry-1,pearl);
        let last;
        for(let n=0;n<=132;n++){
            const a=n*.106+tilt,f=.48+(r-1)*n/132;
            const u=x+round(cos(a)*f),v=y-1+round(sin(a)*f*.74);
            if(n%4===0&&n>37)A.line(u,v,u-round(cos(a)*2),v-round(sin(a)*1.4),'#dd995c');
            if(last)A.line(last[0],last[1]+1,u,v+1,'#ea9955').line(...last,u,v,wine);
            last=[u,v];
        }
        A.hl(x-4,y-ry-1,6,'#ffffed').px(x-r,y-3,pearl);
    }
    function flag(A,x,y,i) {
        A.ell(x+2,y,5,2,shadow).r(x-1,y-23,3,24,ink).vl(x,y-22,21,cream);
        A.r(x+1,y-22,11,11,ink).r(x+1,y-21,10,9,red).hl(x+1,y-21,10,gold);
        const digits=[[2,6,2,2,7],[7,1,7,4,7],[7,1,7,1,7],[5,5,7,1,1],[7,4,7,1,7]];
        A.r(x+1,y-20,10,8,'#b03228');
        digits[i-1].forEach((row,j)=>{
            for(let k=0;k<3;k++)if(row&(4>>k))A.px(x+5+k,y-19+j,pearl);
        });
    }
    function bed(e,finds){
        return draw(-38,-36,e.w+90,e.d+82,A=>{
            const R=rng('quarry-bed');
            const rim=[[-11,6],[10,-11],[44,-14],[61,-9],[79,-17],[115,-19],[135,-12],[151,-13],[187,7],[182,33],[194,57],[167,88],[126,94],[82,96],[31,91],[5,97],[-19,87],[-30,61],[-15,40],[-24,24]];
            stratum(A,R,rim,11,'#c68859');
            stratum(A,R,[[4,3],[14,-9],[39,-13],[76,0],[70,22],[53,33],[7,24]],9,'#f3ce91');
            stratum(A,R,[[74,0],[81,-14],[109,-18],[134,-11],[155,-9],[171,6],[150,22],[121,29],[92,20]],10,'#eac183');
            stratum(A,R,[[-19,29],[2,23],[34,30],[43,44],[25,67],[-8,63],[-22,52]],9,'#ecc28c');
            stratum(A,R,[[43,44],[72,22],[100,29],[124,35],[108,56],[63,66]],7,'#f1dda5');
            stratum(A,R,[[120,37],[172,15],[182,43],[169,62],[153,71],[113,56]],12,'#eab47c');
            stratum(A,R,[[-19,76],[10,59],[36,62],[49,83],[25,95],[-4,90]],7,'#f0cf8f');
            stratum(A,R,[[43,68],[106,53],[121,71],[105,88],[65,97],[45,89]],10,'#e9b47e');
            stratum(A,R,[[111,62],[134,58],[161,60],[178,78],[152,96],[120,90]],8,'#f0ca8d');
            for(let n=0;n<190;n++){
                const x=round(R()*183)-10,y=round(R()*84)+1;
                if(n%15===0)A.ell(x,y,3,1,'#af644d').hl(x-2,y,4,cream);
                else A.hl(x,y,n%4?1:3,n%2?'#a859406e':'#fff6caa6');
            }
            // Broken cross-sections of shells run through the seam.
            for (const [x,y,r] of [[17,10,6],[69,47,5],[116,54,5],[145,15,4],[150,45,7],[5,45,4],[47,75,5],[94,7,4]]){
                A.ell(x,y,r+1,r-1,'#c18353').ell(x,y,r,r-2,'#fbe4ae').ell(x+1,y,r-2,r-3,'#c68d60')
                    .hl(x,y,3,cream).px(x,y-1,pearl).px(x-r,y-2,pearl);
                for(let k=0;k<4;k++)A.hl(x+floor(R()*15)-7,y+r+floor(R()*3),2,'#af774f');
            }
            // Open fissures with little offsets where different beds meet.
            for(const [x,y,k] of [[82,27,-1],[143,32,1],[25,54,1],[59,49,-1],[123,87,1],[8,10,1]]){
                A.line(x,y,x+6*k,y-10,clay).line(x+6*k,y-10,x+5*k,y-16,clay)
                 .line(x+5*k,y-9,x+12*k,y-8,copper).line(x+1,y,x+1+6*k,y-8,cream);
            }
            for(const find of finds){
                const x=find.x-e.x+16,y=find.y-e.y+18;
                for(const [r,c] of [[17,'#ffe1a2'],[16,clay],[14,wine],[11,ink],[9,'#48323a']])
                    A.ell(x,y,r,round(r*.7),c);
                A.hl(x-6,y+6,9,copper).px(x+6,y+3,gold);
            }
            for(let i=0;i<57;i++){
                const x=round(R()*215)-26,y=(i%2?103:-18)+round(R()*10);
                A.ell(x+1,y+1,2,1,'#ab6345').hl(x-2,y,4,i%3?cream:buff);
            }
            // A folded measuring rule, hand broom and dry sieve.
            A.r(56,109,48,6,wine);
            for(let k=0;k<8;k++)A.r(56+k*6,109,6,4,k%2?pearl:navy).vl(56+k*6,109,1,red);
            A.ell(168,110,15,4,shadow).r(155,107,21,4,wine).hl(156,107,19,buff)
                .r(173,105,6,7,iron).hl(173,105,6,pearl).r(179,104,8,9,clay);
            for(let i=0;i<4;i++)A.hl(179,104+2*i,7+i%3,gold);
            for(const [x,y] of [[-20,8],[186,10],[-22,99],[184,96]]){
                A.ell(x,y,5,2,shadow).r(x-2,y-16,5,18,ink);
                for(let k=0;k<4;k++)A.r(x-1,y-15+k*4,3,4,k%2?pearl:red);
            }
        });
    }
    function canopy(A) {
        A.ell(6,2,55,8,shadow);
        for (const x of [-38,38]) A.r(x-2,-61,5,62,ink).r(x-1,-61,2,60,buff).vl(x-1,-58,43,cream).r(x-3,-5,7,5,navy);
        A.poly([[-48,-45],[-34,-62],[-6,-69],[24,-63],[46,-48],[44,-39],[-47,-39]],ink);
        A.poly([[-46,-45],[-33,-61],[-6,-67],[24,-62],[44,-46],[42,-40],[-45,-40]],green);
        for (let j=0;j<7;j++){
            const x=-45+j*13,u=-33+j*8,y=-60-Math.min(j,6-j)*2;
            A.poly([[u,y],[u+8,y],[x+12,-45],[x,-45]],j%2?teal:green)
             .line(u,y,x,-45,mint).r(x,-45,12,6,sea).hl(x,-45,12,mint).hl(x+1,-40,10,teal);
        }
        A.r(-31,-46,62,17,ink).r(-30,-45,60,15,copper).r(-29,-44,58,13,navy);
        A.g.drawImage(Txt.make('FOSSILS',cream),-23,-43,46,11);
        A.px(-27,-38,pearl).px(26,-38,pearl);
        A.r(-33,-19,64,16,wine).r(-32,-20,62,13,buff).hl(-32,-20,62,cream).r(-31,-7,61,4,clay);
        for(const x of [-30,24])A.r(x,-5,5,7,ink).vl(x+1,-5,6,buff);
        // Specimen drawer and five separate felt-lined bays.
        A.r(-29,-19,58,13,ink).hl(-28,-7,55,gold);
        for(let j=0;j<5;j++)A.r(-27+j*11,-18,10,10,sea).hl(-26+j*11,-9,8,mint);
        A.vl(31,-39,9,navy).r(26,-32,11,12,ink).r(27,-31,9,9,gold).r(29,-30,5,8,pearl);
        A.r(-51,-11,15,11,wine).r(-50,-10,13,9,clay).hl(-51,-11,15,gold);
        for(let j=0;j<3;j++)A.line(-48+j*4,-12,-52+j*7,-23,ink).line(-47+j*4,-12,-51+j*7,-22,cream);
    }
    function dress(m){
        const base=m.ents.find(e=>e.id==='c1p_pavement');
        const finds=m.ents.filter(e=>e.pickup==='Fossil');
        base.spr=bed(base,finds);
        base.sortY=-1e9+base.y-100;
        for(const e of finds) {
            const i=Number(e.id.slice(-1));
            e.label='Fossil '+(i+1);
            e.spr=draw(-9,-18,54,52,A=>{
                const x=16,y=18;
                A.ell(x,y,15,10,'#ad5d38').ell(x,y-1,13,10,'#df8c44');
                shell(A,x,y,11-i%2,i*1.23);
                flag(A,x+10,y-6,i+1);
            });
            e.spr.sparkle={x:.43,y:.5};
        }
        const x=base.x-102, y=base.y+34;
        const spr=draw(-58,-72,122,84,canopy,false);
        spr.ox+=34;spr.oy+=16;spr.solid=[1,0,66,16];
        World.addEnt(m,{id:'bed_tray',x,y,w:68,d:16,label:'Specimen tray',script:'bed_tray',spr,
            light:{x:31,y:-26,r:68,c:'#ffbf73'},
            custom(g,cx,cy){
                const ox=x+34-cx,oy=y+16-cy;
                g.drawImage(spr.c,ox-58,oy-72);
                const A=pa(g);
                for (const f of finds) if(f.gone){
                    const k=Number(f.id.slice(-1));
                    A.ell(ox-22+k*11,oy-13,4,3,gold).ell(ox-22+k*11,oy-14,3,2,pearl).px(ox-22+k*11,oy-14,copper);
                }
            }});
        const tripod=draw(-23,-70,54,79,A=>{
            A.ell(4,2,20,4,shadow);
            for(const dx of [-14,0,14])A.line(0,-31,dx,0,ink).line(1,-31,dx+1,0,cream).r(dx-2,-2,5,4,navy);
            A.r(-2,-52,5,26,navy).vl(0,-51,22,mint).r(-6,-32,12,5,ink).r(-5,-31,10,2,red)
             .r(-15,-62,24,15,ink).r(-14,-61,22,12,iron).r(-13,-60,18,10,gold).r(-12,-59,16,8,pearl)
             .r(6,-60,4,7,sea).r(-16,-50,28,3,navy).vl(-15,-59,7,cream);
        },false);
        World.addEnt(m,{id:'bed_lamp',x:base.x+202,y:base.y+30,w:0,d:0,spr:tripod,light:{x:-60,y:0,r:104,c:'#ffe6ae'}});
        base.light={x:-33,y:-40,r:83,c:'#ffdd97'};
        // The two lights share the work pool. Keep the battery lamp itself bright.
        World.addEnt(m,{x:base.x+198,y:base.y-24,w:0,d:0,light:{x:0,y:0,r:25,c:'#ffdc95'}});
    }
    const count=()=>[0,1,2,3,4].filter(i=>Game.taken['c1p_fossil'+i]).length;
    scene('bed_tray',{speaker:'Field register',
        text:()=>count()===5?'Five numbered casts. On the back of the last card, in Miriam’s hand, “When they ask how old the pyramids are, ask them how old the stone is.”':
            'Fossil pavement  ·  '+count()+' of 5 recorded.\n\n“Find the five numbered flags. Face a spiral and press Space. Free the rim first, then brush the shell. Leave a cast in the tray.”\n\nHana has tied the pencil down with string.',
        get choices(){
            const list=[];
            if(count()===5&&!sflag('bed_rubbing'))list.push({text:'Make a rubbing of the five casts.',onSelect:()=>{
                sflag('bed_rubbing',true);storyNote('A sea under the sand','In Miriam’s margin, five tiny spirals. Five witnesses to the sea that was here long before the first person laid stone on stone.');
                pocket('Rubbing of five spirals');
            }});
            if(count()<5&&!Story.s.tasks.some(t=>t.id==='fossils'))list.push({text:'Sign out the brushes.',onSelect:()=>task('fossils','Free the five spiral fossils beside the numbered flags.')});
            list.push({text:'Put the register back.'});return list;
        }});
    ITEM_INFO['Rubbing of five spirals']={desc:'A charcoal impression of all five nummulites from the fossil station.'};
    return {dress};
})();
