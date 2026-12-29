// The long road south: the wet plain, salt and chalk, the river, granite and the second shift.
// All drawings are in whole game pixels. Walkable shapes and doors use the engine's geometry.
const VoyageArt=(()=>{
    const {abs,sin,cos,floor:F,round:R,min,max,hypot,PI}=Math;
    const ink='#252139',dark='#111b31',navy='#193954',blue='#27789a',jade='#19716f',mint='#80dbc5',
        aqua='#b2f5e1',teal='#259794',cream='#ffe8ae',ivory='#fff7d8',paper='#ffc581',
        ochre='#ce7e47',clay='#9e5137',wine='#6c3440',plum='#4b2c41',wood='#693845',cedar='#974f36',
        brass='#bf7b34',gold='#ffbd47',butter='#fff08a',scarlet='#be3843',tomato='#ed6645',
        green='#215446',sprout='#529048',pea='#aacb58',lime='#ebed91',berry='#d94364',rose='#ff98a1',
        shadow='#391c4c40',umbra='#271a415e',glow='#fff0aa75',dry='#81362845';
    // Ground, track, dressed stone, paint, canvas, water, sky, facing hills, planting.
    const palette={
        4:['#aabe68','#dbc28a','#e8b56f','#1b736f','#ba4943','#4ea8a2','#96ddd1','#658973','#74ad42'],
        5:['#d5ae63','#f4d292','#e99b5f','#185c83','#bd4736','#2898af','#92d4e3','#c27d4c','#629247'],
        6:['#e6ae65','#f4c87c','#dc8c4e','#354379','#b94235','#47b8b5','#6bbce0','#af6652','#78884c'],
        7:['#d2ba7b','#edd396','#d89a64','#237e90','#b94337','#55cbbf','#a1d9ed','#bf8361','#56944c'],
        8:['#adad61','#e9c186','#f0c694','#284969','#4e9880','#417da1','#f4cb9c','#a57258','#658847'],
        9:['#d3ad74','#efce9e','#edb774','#914038','#286389','#2b8dba','#7ab7df','#cb8357','#6d9e53'],
        10:['#abb377','#e4ba75','#f4c487','#277874','#a93041','#26789f','#eeae8c','#b97458','#46844e'],
        11:['#e2aa6a','#f5cb89','#fff1bb','#177e93','#b63855','#187fa8','#75d1dc','#aa685b','#58965e'],
        12:['#d69153','#efb572','#de8346','#2c7297','#d9553d','#196798','#63b6d6','#b85c43','#769450'],
        13:['#b17c65','#d9a171','#c88b6b','#753845','#28a18f','#287f9e','#7192cf','#925758','#477345'],
        14:['#6b5263','#907171','#ad7d62','#223652','#ce8538','#21607b','#333361','#514061','#35584a']
    };
    function pigments(ch){
        const [soil,road,stone,paint,cloth,water,sky,cliff,leaf]=palette[ch];
        return {soil,road,stone,paint,cloth,water,sky,cliff,leaf,ch};
    }
    const hour=c=>((c.time??720)/60%24+24)%24;
    const night=c=>c.ch===14||hour(c)<5.35||hour(c)>=18.7;
    const timer=c=>Game.set.motion?0:(c.t||0);
    const arc=(x,y,r,t)=>[R(x+r*cos(t)),R(y+r*sin(t))];
    function mirror(fn){fn(-1);fn(1);}
    function gem(a,x,y,w,h,col){a.poly([[x,y-h],[x+w,y],[x,y+h],[x-w,y]],col);}
    function trim(a,x,y,w,h,col,line=ink){
        a.r(x,y,w,h,line).r(x+1,y+1,w-2,h-2,col).hl(x+1,y+1,w-2,glow).vl(x+1,y+2,h-4,'#fff9c351')
            .hl(x+1,y+h-2,w-2,umbra).vl(x+w-2,y+2,h-4,shadow);
    }
    function ring(a,x,y,r,b,s){a.ell(x,y,r,r,b).ell(x,y,r-2,r-2,s);}
    function arch(a,x,y,r,h,col,tip=false){
        a.r(x-r,y-h,r*2+1,h,col);
        for(let i=0;i<=r;i++){
            const t=i/r,k=R(r*Math.sqrt(1-t*t)*(tip?1-t*.65:1));a.hl(x-k,y-h-i,2*k+1,col);
        }
    }
    function lantern(a,x,y=0){
        a.vl(x,y-12,23,ink).r(x-2,y-8,5,16,ink).r(x-4,y-6,9,12,ink).r(x-3,y-5,7,10,tomato)
            .r(x-2,y-4,5,8,gold).r(x-1,y-3,3,6,ivory).hl(x-3,y-7,5,gold).hl(x-2,y+6,5,ochre).px(x,y+9,gold);
    }
    // Restrained, stepped firelight. Every radius is quantized to a single pixel.
    function halo(a,x,y,k=1,col='#ffad43'){
        for(const [r,alpha] of [[28,'0c'],[20,'10'],[13,'22'],[8,'36'],[5,'52']])
            a.ell(x,y,R(r*k),R(r*k*.86),col+alpha);
    }
    function bars(a,x,y,w,h,col=navy){
        a.r(x,y,w,h,ink).r(x+1,y+1,w-2,h-2,col).hl(x+1,y+1,w-2,glow);
        for(let u=x+4;u<x+w-4;u+=5)a.vl(u,y+1,h-2,ink).vl(u+1,y+2,h-4,glow);
    }
    function brick(a,x,y,w,h,col,seed,sz=18){
        const r=rng(seed),bh=F(sz*.45);
        for(let v=0;v<h-1;v+=bh){
            a.hl(x,y+v,w,col+'38');
            for(let u=R((v%2===1?.32:.81)*sz);u<w;u+=sz){
                a.vl(x+u,y+v,min(bh,h-v),col+'47').hl(x+u+1,y+v+1,min(2+F(r()*8),w-u-1),'#fff5b54a');
                if(r()>.7)a.r(x+u+1,y+v+1,min(sz-1,w-u-1),min(bh-1,h-v-1),r()>.55?col+'14':'#ffedb61a');
            }
        }
    }
    function band(a,x,y,w,b=clay,k=gold){
        a.r(x,y,w,9,b).hl(x,y,w,ink).hl(x,y+1,w,k).hl(x,y+7,w,k).hl(x,y+8,w,ink);
        for(let u=x+5;u<x+w-4;u+=10){gem(a,u,y+4,4,3,k);a.hl(u-1,y+4,2,b);}
    }
    function canopy(a,x,y,w,col,high=16){
        const n=R(w/14),k=w/n;
        a.poly([[x+7,y],[x+w-7,y],[x+w,y+high+1],[x,y+high+1]],ink);
        for(let i=0;i<n;i++){
            const u=x+R(k*i),z=x+R(k*(i+1)),l=R(7+(w-14)*i/n),h=R(7+(w-14)*(i+1)/n);
            const strip=i%3===1?ivory:col;
            a.poly([[x+l,y+1],[x+h,y+1],[z-1,y+high],[u+1,y+high]],strip);
            a.r(u,y+high,z-u,5,ink).r(u+1,y+high,z-u-1,4,shade(strip,-.25)).hl(u,y+high,z-u,glow);
            a.hl(u+3,y+high+5,z-u-6,ink).hl(u+3,y+high+4,z-u-6,shade(strip,-.25));
        }
        a.hl(x+6,y+1,w-12,glow);
    }
    function wheel(a,x,y,r,t,spokes=10){
        ring(a,x,y,r+3,ink,cedar);ring(a,x,y,r,ochre,'#543438');
        for(let j=0;j<spokes;j++){
            const v=t+j*2*PI/spokes,[u,z]=arc(x,y,r,v);
            a.line(x,y,u,z,ink).line(x-1,y,u-1,z,paper);
            a.r(u-3,z-3,7,6,ink).r(u-2,z-2,5,4,cedar).hl(u-2,z-2,4,gold).hl(u-2,z,5,brass);
        }
        ring(a,x,y,5,ink,gold);a.r(x-1,y-1,3,3,wine);
    }
    function amphora(a,x,y,col=ochre,k=1){
        a.g.save();a.g.translate(x,y);a.g.scale(k,k);
        a.ell(2,0,8,2,umbra).ell(0,-9,6,8,ink).r(-4,-19,9,19,ink).ell(0,-9,5,7,col)
            .r(-3,-17,7,14,col).r(-5,-19,11,4,ink).r(-4,-18,9,2,paper)
            .r(2,-14,2,10,shadow).vl(-3,-12,8,glow).r(-3,-11,2,3,cream).hl(-5,-8,11,clay);
        a.g.restore();
    }
    function crate(a,x,y,w=19,h=15){
        trim(a,x,y-h,w,h,cedar);
        for(let i=3;i<h-1;i+=4)a.hl(x+1,y-h+i,w-2,umbra);
        a.line(x+1,y-2,x+w-3,y-h+2,paper).line(x+2,y-2,x+w-2,y-h+2,ochre)
            .hl(x+1,y-h+1,w-2,paper).vl(x+1,y-h+1,h-2,brass).vl(x+w-3,y-h+2,h-4,ochre);
    }
    function foliage(a,x,y,n,k,flowers=false){
        const r=rng(x*93+y+n);
        for(let i=0;i<n;i++){
            const u=x+R((r()-.5)*k),z=y-R(r()*n*.8),j=3+F(r()*5);
            a.ell(u,z,j,j-1,green).ell(u-1,z-2,j-1,max(1,j-3),sprout).hl(u-2,z-j+1,j-2,pea);
            if(flowers&&r()>.5)a.ell(u,z,3,2,wine).ell(u,z-1,3,2,berry).hl(u-1,z-3,3,rose).px(u-2,z-2,ivory);
        }
    }
    function planter(a,x,y,col=clay,flowers=true){
        a.ell(x+2,y,11,3,umbra).r(x-6,y-9,13,9,ink).r(x-5,y-8,11,7,col)
            .r(x-4,y-7,2,6,glow).r(x+3,y-7,2,6,shadow).r(x-8,y-13,17,5,ink).r(x-7,y-12,15,2,paper);
        foliage(a,x,y-15,14,13,flowers);
    }
    // Road geometry belongs to the painter and collision map together. A reserved
    // forecourt at every door keeps the last few yards free of scenery.
    const W=4200,H=2240,edge=216,channel=[1110,1240];
    const grid=ch=>[430+F(hash2(ch,12)*125),1400+F(hash2(ch,13)*135),2100,2600+F(hash2(ch,21)*145),3620+F(hash2(ch,31)*175)];
    function layout(ch,i){
        const district=i>>2,k=i%4,east=district%2,south=district>1,r=rng('station'+ch+'.'+district);
        const cols=grid(ch),group=east?3:0;
        const n=(k+F(r()*4))%4,j=(r()>.5?n:3-n),left=j%2===0;
        const u=cols[group+(left?0:1)]+(r()>.5?1:-1)*(75+F(hash2(i+37,ch)*136));
        const v=(south?1538:476)+(j>1?(south?470:422):0)+F((hash2(ch*12,i)-.5)*108);
        return [R(u/4)*4,R(v/4)*4];
    }
    function inside(c,p){
        const f=(p.i+c.ch*7)%5;
        return {person:[[240,146],[228,137],[261,149],[222,164],[246,159]][f],
            exhibit:[[88,165],[101,144],[100,187],[85,145],[112,154]][f],
            supply:[[392,165],[371,187],[383,147],[383,163],[396,180]][f]};
    }
    function furniture(c,p){
        const {exhibit:[u,v],supply:[x,y]}=inside(c,p);
        return [[u-41,v-16,82,32],[x-36,y-16,72,32]];
    }
    const cliffs=ch=>[6,13,14].includes(ch);
    const bluebank=ch=>[6,13,14].includes(ch)?'#403645':pigments(ch).water;
    const terrain=new WeakMap();
    function plan(c){
        const ch=c.ch,region=landscape(c);
        if(terrain.get(c)?.ch===ch&&terrain.get(c).p.ch===region)return terrain.get(c);
        const d={ch,p:pigments(region),roads:[],props:[],blocks:[],cache:new Map(),buildings:new Map(),rooms:new Map(),ribbons:[],bridges:grid(ch)};
        const {roads,props,blocks,bridges}=d;
        const r=rng('road.'+ch);
        function road(x1,y1,x2,y2,radius){roads.push([min(x1,x2)-radius,min(y1,y2)-radius,abs(x1-x2)+radius*2,abs(y1-y2)+radius*2]);}
        for(const y of [679,1750])road(12,y,W-12,y,48);
        for(const x of bridges)road(x,edge+24,x,H-52,x===2100?42:32);
        // Water and ravines can only be crossed on the built decks.
        let prev=0;
        for(const x of bridges){blocks.push([prev,channel[0],x-prev-42,130]);prev=x+42;}
        blocks.push([prev,channel[0],W-prev,130]);
        const reserves=[];
        for(const p of c.places){
            const {x,y}=p;
            const bx=bridges.reduce((a,b)=>abs(a-x)<abs(b-x)?a:b),by=y>1170?1750:679;
            const right=bx>x;
            blocks.push([x-123,y-116,246,116]);
            reserves.push([x-173,y-150,346,277]);
            road(x,y+19,x,y+68,23);road(x,y+68,bx,y+68,28);
            // Cross streets also reach the main road from the closer side of each square.
            const lane=x+(right?-199:199);
            if(lane>56&&lane<W-56){road(lane,by,lane,y+68,19);road(x,y+68,lane,y+68,19);}
        }
        function busy(x,y,rx,ry,bs){return bs.some(([u,v,w,h])=>x+rx>u&&x-rx<u+w&&y+ry>v&&y-ry<v+h);}
        const plant=[4,5,7,8,9,10,11].includes(ch);
        const pool=({
            4:['papyrus','palm','tree','pigeon','beds','beds','stall','fruit','cart','bale','cane','cane','well'],
            5:['pottery','beds','well','bones','palm','orchard','tree','wheel','palm','cane','cart','ruin'],
            6:['stone','stone','stone','ruin','black','lime','lime','lime','crystal','camp','bale','cart','well','palm'],
            7:['palm','palm','pottery','well','salt','salt','dovecote','ruin','tree','orchard','stall','fruit'],
            8:['cane','cane','palm','tree','ibis','stall','pots','ruin','beds','field','palm','cart','fruit','well'],
            9:['sphinx','sphinx','stall','palm','palm','pots','obelisk','cart','ruin','field','tree','well','fruit','cane'],
            10:['cart','cane','palm','palm','ruin','beds','stall','fruit','ibis','stone','stone','pottery','well','cane'],
            11:['stone','tree','stone','palm','palm','stall','fruit','obelisk','dovecote','pots','pottery','well'],
            12:['stone','stone','papyrus','palm','ruin','obelisk','cart','bale','pots','camp','camp','stone','well'],
            13:['granite','tree','granite','camp','orchard','crystal','ruin','tree','orchard','granite','cart','well','fruit'],
            14:['ruin','stone','obelisk','flood','bale','cart','ruin','pots','ruin','stone','stone','camp','well']
        })[region];
        for(let i=0;i<1420;i++){
            const x=80+F(r()*(W-160)),y=249+F(r()*(H-295));
            if(y>=1076&&y<=1288)continue;
            let k=pool[F(r()*pool.length)];
            if(ch===6){
                if(y<1040&&x>2100&&i%2)k='black';
                if(y>1280&&x<1900&&i%2)k='lime';
            }
            const wide=['beds','field','orchard','cane','camp','stall','lime','black','granite','bones','wheel','ruin'].includes(k);
            const rx=wide?52:k==='palm'||k==='obelisk'?13:29,ry=wide?28:12;
            if(busy(x,y,rx+14,ry+14,roads)||busy(x,y,rx+30,ry+40,reserves)||busy(x,y,rx+49,ry+48,blocks))continue;
            props.push({x,y,k,rx,ry,i});blocks.push([x-rx,y-ry,2*rx,2*ry]);
            if(props.length>=(plant?148:120))break;
        }
        props.sort((a,b)=>a.y-b.y);
        terrain.set(c,d);
        return d;
    }
    const blocks=c=>plan(c).blocks;
    function map(g,c,x,y,w,h){
        const d=plan(c),p=d.p,a=pa(g),sx=n=>R(n*w/W),sy=n=>R(n*h/H);
        g.save();g.translate(R(x),R(y));
        a.r(0,0,w,h,mix(p.soil,navy,.69)).r(0,0,w,sy(edge),mix(p.cliff,dark,.43));
        for(const {x:u,y:v,k,rx,ry} of d.props)
            a.ell(sx(u),sy(v),max(1,sx(rx)),max(1,sy(ry)),['tree','palm','orchard','beds','cane'].includes(k)?'#437b67':'#10193445');
        for(const [u,v,b,k] of d.roads)
            a.r(max(0,sx(u)),max(0,sy(v)),min(w-sx(u),max(2,sx(b))),min(h-sy(v),max(2,sy(k))),'#9a8b72');
        a.r(0,sy(1110),w,sy(130),bluebank(d.p.ch));
        for(const u of d.bridges)a.r(sx(u)-3,sy(1090),6,sy(165),paper);
        for(const q of c.places)trim(a,sx(q.x)-7,sy(q.y)-9,15,10,'#a38163');
        g.restore();
    }

    function frond(a,x,y,f,h,k,high=false){
        const arr=[];
        for(let i=0;i<=9;i++){
            const t=i/9;arr.push([R(x+f*t),R(y-h*t*(2-t)+k*t*t)]);
        }
        for(let i=1;i<arr.length;i++){
            const [u,v]=arr[i],[u0,v0]=arr[i-1],n=i<7?9:10-i;
            const z=Math.sign(f);
            a.line(u0,v0,u,v,green).line(u0,v0+2,u,v+2,green)
                .line(u0,v0+1,u,v+1,high?pea:sprout)
                .line(u,v+1,u+z*4,v+n,green).line(u-z,v+1,u+z*3,v+n-2,high?sprout:'#377246')
                .line(u0,v0,u,v-1,high?lime:pea);
        }
    }
    function palm(a,x,y,k=1){
        const g=a.g;g.save();g.translate(x,y);g.scale(k,k);
        a.ell(8,0,18,5,shadow).ell(0,0,9,4,umbra);
        for(let i=0;i<11;i++){
            const u=R(7*sin(i*.36)),v=-6*i;
            a.r(u-6,v-8,11,9,ink).r(u-5,v-7,9,7,cedar).r(u-5,v-7,5,6,ochre)
                .line(u-4,v-6,u,v-3,brass).line(u-5,v-2,u,v-4,paper);
        }
        for(const j of [-1,1]){
            frond(a,-3,-66,j*23,-2,25);frond(a,-3,-66,j*41,10,18);
            a.ell(-3+j*6,-61,5,9,wine).ell(-4+j*6,-64,4,5,clay).hl(-5+j*6,-66,3,gold);
            frond(a,-3,-66,j*40,23,13,true);frond(a,-3,-66,j*22,32,12,true);
        }
        frond(a,-3,-66,-4,36,5,true);frond(a,-3,-66,6,-6,17);
        g.restore();
    }
    function stalks(a,x,y,k,r){
        for(let i=0;i<k;i++){
            const h=11+F(r()*16),s=(i%2?1:-1),u=x+F(r()*k*2)-k;
            a.line(u,y,u+s*6,y-h,green).line(u,y-1,u+s*6-1,y-h,pea)
                .line(u,y,u-s*3,y-h+7,sprout);
            if(i%3===0)a.r(u+s*6-1,y-h-4,3,7,cedar).vl(u+s*6-1,y-h-4,5,gold);
        }
    }
    function slab(a,x,y,w,h,col,seed){
        const m=rng(seed),step=3+F(m()*5);
        a.poly([[x,y],[x-w,y-h*.25],[x-w*.65,y-h],[x+w*.42,y-h-step],[x+w,y-h*.34],[x+w*.73,y]],ink)
            .poly([[x,y-1],[x-w+1,y-h*.25],[x-w*.65+1,y-h+1],[x+w*.42,y-h-step+1],[x+w-1,y-h*.34],[x+w*.73,y-1]],shade(col,-.4))
            .poly([[x-w+1,y-h*.25],[x-w*.65+1,y-h+1],[x+w*.42,y-h-step+1],[x+w*.19,y-3]],col)
            .poly([[x-w+1,y-h*.25],[x-w*.65+1,y-h+1],[x+w*.42,y-h-step+1],[x+1,y-h*.75],[x-w*.42,y-h*.7]],shade(col,.45))
            .line(x-w*.42,y-h*.7,x+w*.36,y-h-step+2,glow);
    }
    function glyphs(a,x,y,n,col,k=12,seed=0){
        const rand=rng(seed);
        for(let i=0;i<n;i++){
            const u=x+i*k,w=k-4;
            switch(F(rand()*7)){
                case 0:a.r(u+1,y+1,w-1,4,col).hl(u,y,w-2,col).hl(u,y+6,w,col);break;
                case 1:a.line(u,y+5,u+3,y+1,col).line(u+3,y+1,u+w,y+5,col).hl(u,y+6,w,col);break;
                case 2:a.hl(u,y+3,w,col).vl(u+2,y,7,col).vl(u+4,y+1,6,col);break;
                case 3:a.ell(u+3,y+2,2,2,col).vl(u+3,y+3,5,col).hl(u,y+5,7,col);break;
                case 4:for(let j=0;j<3;j++)a.vl(u+j*3,y+1,6,col);break;
                case 5:a.ell(u+3,y+4,3,2,col).r(u+1,y,2,5,col).hl(u,y,3,col).line(u+4,y+3,u+w,y+1,col);break;
                case 6:a.line(u,y+5,u+2,y+3,col).line(u+2,y+3,u+5,y+5,col).line(u+5,y+5,u+w,y+2,col).hl(u,y+7,w,col);break;
            }
        }
    }
    function wing(a,x,y,k=1,b=jade){
        const g=a.g;g.save();g.translate(x,y);g.scale(k,k);
        mirror(s=>{
            g.save();g.scale(s,1);
            a.poly([[3,4],[10,-5],[25,-6],[52,-11],[46,-3],[28,4],[11,6]],ink)
                .poly([[6,2],[12,-4],[26,-4],[49,-9],[46,-5],[23,1],[13,3]],b);
            for(let j=0;j<9;j++){
                const u=10+j*4,v=-2-F(j*j/18);
                a.line(u,v,u+4,v+4,j%2?paper:gold).line(u,v+2,u+2,v+5,j%2?blue:jade);
            }
            a.line(8,-2,22,-5,paper).line(22,-5,48,-10,paper);
            g.restore();
        });
        ring(a,0,0,8,ink,gold);a.ell(0,0,5,5,tomato).ell(-1,-1,4,4,scarlet).hl(-3,-4,4,paper);
        g.restore();
    }
    function column(a,x,y,h,r,col,p=jade,plain=false){
        const low=shade(col,-.41),high=shade(col,.42),D=2*r;
        trim(a,x-r-4,y-7,D+9,7,low);trim(a,x-r-2,y-10,D+5,5,col);
        a.r(x-r,y-h+8,D+1,h-18,ink).r(x-r+1,y-h+9,D-1,h-19,col)
            .r(x+F(r*.44),y-h+9,F(r*.55),h-19,low).r(x-r+2,y-h+9,F(r*.4),h-19,high)
            .r(x-r+1,y-h+9,D-1,8,shadow);
        for(let t=y-h+18;t<y-13;t+=17){
            a.hl(x-r+1,t,D-1,dry).hl(x-r+2,t+1,r,glow);
            if(!plain&&r>7&&t<y-19)glyphs(a,x-4,t+4,1,dry,10,t);
        }
        a.poly([[x-r-5,y-h+1],[x+r+6,y-h+1],[x+r,y-h+14],[x-r,y-h+14]],ink)
            .poly([[x-r-3,y-h+2],[x+r+4,y-h+2],[x+r-1,y-h+12],[x-r+1,y-h+12]],plain?col:p);
        for(let i=-r+2;i<r;i+=4)a.line(x+i,y-h+10,x+i*1.2,y-h+5,high);
        trim(a,x-r-6,y-h,D+13,5,col);
        a.hl(x-r+1,y-h+11,D-1,plain?high:gold);
    }
    function obelisk(a,x,y,h,col,wide=0){
        const w=F(h/15)+wide;
        trim(a,x-w-7,y-7,w*2+15,8,shade(col,-.28));
        trim(a,x-w-4,y-11,w*2+9,6,col);
        a.poly([[x-w-1,y-10],[x-w+2,y-h+7],[x,y-h],[x+w-2,y-h+7],[x+w+1,y-10]],ink)
            .poly([[x-w,y-11],[x-w+3,y-h+8],[x,y-h+2],[x+w-3,y-h+8],[x+w,y-11]],col)
            .poly([[x+w-4,y-11],[x+w-6,y-h+8],[x+w-3,y-h+8],[x+w,y-11]],shade(col,-.36))
            .line(x-w+1,y-11,x-w+3,y-h+9,cream)
            .poly([[x-w+3,y-h+7],[x,y-h+2],[x+w-3,y-h+7]],gold);
        for(let j=y-23;j>y-h+12;j-=10)glyphs(a,x-5,j,1,shade(col,-.33),9,j);
    }
    // A compact seated colossus, carved into the temple front at Abu Simbel.
    function king(a,x,y,k,col,headdress=false){
        const g=a.g;g.save();g.translate(x,y);g.scale(k,k);
        const hi=shade(col,.42),mid=shade(col,-.2),lo=shade(col,-.45);
        trim(a,-23,-9,47,9,lo);a.hl(-21,-7,42,hi);
        trim(a,-17,-45,35,35,mid);
        mirror(s=>{
            const u=s*10;
            a.r(u-6,-43,13,34,ink).r(u-5,-42,11,32,col).vl(u-4,-37,25,hi).r(u+3,-41,3,30,lo)
                .r(u-7,-13,15,6,ink).r(u-6,-12,13,4,col).hl(u-5,-12,8,hi);
            for(let j=0;j<4;j++)a.vl(u-3+j*2,-10,2,dry);
        });
        a.poly([[-12,-40],[-16,-67],[0,-73],[16,-67],[12,-40]],ink)
            .poly([[-11,-40],[-15,-66],[0,-72],[15,-66],[11,-40]],mid)
            .poly([[-10,-41],[-14,-66],[5,-70],[10,-41]],col)
            .poly([[-12,-46],[12,-46],[14,-35],[-14,-35]],lo)
            .poly([[-12,-45],[11,-45],[13,-37],[-12,-37]],hi).hl(-10,-42,20,mid);
        for(const s of [-1,1]){
            const u=s*15;
            a.r(u-4,-65,9,25,ink).ell(u,-64,4,5,ink).r(u-3,-65,7,24,mid)
                .ell(u,-64,3,4,col).r(u-3,-63,4,20,col).vl(u-3,-64,18,hi)
                .ell(u,-40,5,6,ink).ell(u,-40,4,5,col).hl(u-2,-43,4,hi);
        }
        a.poly([[-15,-58],[-11,-88],[0,-96],[11,-88],[15,-58],[0,-65]],lo);
        mirror(s=>{for(let i=0;i<6;i++)a.hl(s*10-3,-78+i*3,7,headdress?gold:mid);});
        a.ell(0,-76,10,15,mid).ell(-2,-76,8,13,col).vl(-7,-81,8,hi)
            .hl(-8,-78,6,lo).hl(2,-78,6,lo).hl(-7,-76,4,ink).hl(3,-76,4,ink)
            .vl(-1,-76,7,hi).vl(1,-75,5,lo).hl(-3,-69,6,lo)
            .r(-2,-65,5,9,lo).vl(-1,-64,7,hi).hl(-12,-84,25,ink).hl(-11,-83,22,headdress?gold:hi)
            .r(-1,-90,3,9,headdress?tomato:hi);
        g.restore();
    }
    function animal(a,x,y,type,k,col){
        const g=a.g;g.save();g.translate(x,y);g.scale(k,k);
        const lo=shade(col,-.48),mid=shade(col,-.25),hi=shade(col,.44);
        trim(a,-24,-6,49,7,mid);
        if(type==='ibis'){
            a.vl(-2,-22,18,lo).vl(5,-19,14,lo).ell(0,-23,15,8,ink).ell(-1,-24,12,7,col)
                .ell(3,-23,9,6,mid).r(-12,-37,6,15,lo).r(-11,-36,3,12,hi).ell(-9,-39,5,4,ink)
                .px(-11,-40,gold).line(-13,-40,-23,-36,ink).line(-23,-36,-26,-31,lo);
        }else if(type==='baboon'){
            a.ell(0,-22,16,18,lo).ell(0,-25,14,16,col).ell(-3,-29,12,10,hi);
            for(let s of [-1,1]){
                a.ell(s*11,-15,8,10,lo).ell(s*11-1,-16,6,8,col)
                    .r(s*7-4,-30,8,24,lo).r(s*7-3,-29,5,22,mid).vl(s*7-3,-24,15,hi);
            }
            a.ell(0,-41,14,15,lo).ell(-1,-43,12,12,col).ell(0,-39,9,11,mid)
                .ell(0,-34,6,8,lo).r(-4,-39,8,10,mid).hl(-3,-34,6,hi)
                .hl(-6,-42,5,ink).hl(2,-42,5,ink).hl(-8,-50,12,hi);
        }else{
            a.ell(0,-18,17,13,lo).ell(-2,-19,15,11,col).r(-9,-35,19,24,mid);
            for(const s of [-1,1])a.ell(s*10,-12,6,8,lo).r(s*10-4,-20,9,13,col)
                .r(s*10-5,-10,11,6,mid).hl(s*10-4,-9,7,hi);
            a.poly([[-15,-26],[-10,-44],[0,-49],[10,-44],[15,-26],[0,-30]],lo)
                .ell(0,-37,8,10,col).hl(-6,-38,5,lo).hl(2,-38,5,lo).vl(0,-38,5,hi)
                .hl(-3,-31,6,lo).hl(-10,-44,20,hi);
            if(type==='ram')mirror(s=>{ring(a,s*8,-36,6,mid,lo);a.ell(s*8,-36,2,2,hi);});
        }
        g.restore();
    }
    function pigeon(a,x,y,h,col){
        const v=shade(col,-.35);
        a.poly([[x-24,y],[x-18,y-h],[x+17,y-h],[x+24,y]],ink)
            .poly([[x-23,y-1],[x-17,y-h+1],[x+16,y-h+1],[x+23,y-1]],col)
            .poly([[x+9,y-1],[x+8,y-h+1],[x+16,y-h+1],[x+23,y-1]],v);
        trim(a,x-19,y-h,39,7,col);
        for(let j=0;j<(h-20)/12;j++)for(let i=-1;i<=1;i++){
            const u=x+i*10+(j%2)*5-3,z=y-h+13+j*12;
            a.ell(u,z,3,3,ink).hl(u-3,z+4,6,cream).hl(u-4,z+5,9,wine);
            if((i+3*j)%5===0)a.ell(u,z+3,3,2,'#959baa').r(u-2,z-1,3,3,ivory).px(u-3,z,gold);
        }
    }
    function sail(a,x,y,k,cloth=ivory,dir=1){
        const g=a.g;g.save();g.translate(R(x),R(y));g.scale(k*dir,k);
        a.line(-4,0,-4,-52,wine).line(-4,-48,23,-71,clay)
            .poly([[-3,-49],[21,-68],[16,-32],[5,-16],[-31,-13]],cloth)
            .poly([[-3,-49],[21,-68],[8,-32],[-12,-19],[-31,-13]],'#fff6cc')
            .line(19,-63,6,-34,'#d6ae73').line(6,-34,-27,-15,'#e8c578').line(-4,-49,-35,-6,wine)
            .line(22,-70,27,-8,plum).r(21,-70,8,4,tomato)
            .poly([[-40,-10],[36,-10],[28,0],[-28,0]],ink)
            .poly([[-37,-9],[34,-9],[28,-3],[-29,-3]],clay)
            .hl(-38,-9,73,paper).hl(-32,-5,61,jade).r(-15,-13,24,5,navy)
            .hl(-16,-14,26,gold).hl(-22,2,40,'#fff0b8ba').hl(-9,4,28,'#fff0b876');
        g.restore();
    }
    function peaks(a,x,y,w,h,ch,r,col,lit){
        let pts=[[x,y]],shards=[];
        for(let u=0;u<w;){
            const tall=[6,13,12,8].includes(ch),z=F((.3+r()*.7)*h),n=tall?F(25+r()*47):F(55+r()*96);
            pts.push([x+u,y-F(h*.2)],[x+u+n*.38,y-z],[x+u+n*.65,y-z*(tall?.9:.99)],[x+u+n,y-F(h*.12)]);
            shards.push([[x+u,y-F(h*.2)],[x+u+n*.38,y-z],[x+u+n*.26,y-z*.55],[x+u+n*.58,y-h*.11]]);
            u+=n;
        }
        pts.push([x+w+80,y]);a.poly(pts,col);
        if(lit)for(const s of shards)a.poly(s,lit);
    }
    function pyramid(a,x,y,h,col,lit){
        a.poly([[x-h*1.27,y],[x,y-h],[x+h*1.32,y]],col)
            .poly([[x-h*1.27,y],[x,y-h],[x-h*.11,y]],lit);
        for(let k=4;k<h;k+=4)a.hl(x-k*1.27,y-h+k,k*1.15,shadow);
        a.line(x-h*1.27,y,x,y-h,glow);
    }
    function village(a,x,y,w,col,p,r,domes=false){
        for(let i=0;i<w;i+=12){
            const u=x+i,h=F(10+r()*22),v=y-h,b=11+F(r()*15);
            if(domes&&i%3===0)a.ell(u+7,v,7,7,col).vl(u+7,v-11,4,col);
            a.r(u,v,b,h,col).hl(u-1,v,b+2,glow).r(u+b-5,v+1,5,h-1,shadow);
            for(let k=3;k<b-4;k+=5)a.r(u+k,v+4,2,4,r()>.75?p:umbra);
            if(h>22)a.r(u+3,v+13,5,12,umbra).hl(u,v+10,b,p);
        }
    }
    function miniatureTemple(a,x,y,k,col){
        const g=a.g;g.save();g.translate(R(x),R(y));g.scale(k,k);
        for(let j=-2;j<=2;j++)column(a,j*11,0,31,3,col,jade,true);
        for(let s of [-1,1]){
            const u=s*39;
            a.poly([[u-16,0],[u-12,-48],[u+12,-48],[u+16,0]],col)
                .poly([[u+10,0],[u+7,-47],[u+12,-47],[u+16,0]],shadow);
            trim(a,u-14,-49,29,4,col);a.vl(u-6,-36,30,shadow).vl(u+2,-36,30,shadow);
        }
        trim(a,-25,-37,50,8,col);a.hl(-22,-35,44,cream);
        g.restore();
    }
    function miniPalm(a,x,y,h,col){
        a.r(x,y-h,2,h,col);
        for(const s of [-1,1])for(let j=0;j<3;j++){
            const u=x+s*(14-j*4),v=y-h+j*6-8;
            a.poly([[x,y-h+2],[(u+x)/2,v-3],[u+s*3,v+2],[(u+x)/2,v],[x,y-h+3]],col);
        }
    }
    const cards=new Map();
    function card(ch){
        if(cards.has(ch))return cards.get(ch);
        const [b,g]=mk(432,132),a=pa(g),r=rng('postcard'+ch),p=pigments(ch);
        const warm=ch===9||ch===10||ch===8||ch===13,moon=ch===14||ch===4||ch===6;
        const top=moon?'#171e43':warm?'#5f6bb0':'#3185b5',base=moon?(ch===14?'#945058':'#6974ac'):warm?'#ffb477':'#a8e2e6';
        for(let i=0;i<20;i++)a.r(0,4*i,432,4,mix(top,base,i/19));
        const sx=[0,0,0,0,286,114,169,264,307,281,143,96,285,202,318][ch];
        for(let i=0;i<90;i++){
            const x=F(r()*432),y=F(r()*56),k=F(r()*9);
            if(moon)a.r(x,y,k===1?2:1,1,k>4?'#eeeeef9e':'#ffde9966');
            else a.hl(x,y,3+k,'#ffe7c855');
        }
        for(let i=0;i<17;i++){
            const x=F(r()*432),y=F(6+r()*46),col=moon?'#9eb2e629':warm?'#ffb38295':'#fffed3a0';
            for(let j=0;j<4;j++)a.hl(x+F(r()*17),y+j*2,9+F(r()*34),col);
        }
        halo(a,sx,33,2,moon?'#a6d9ff':'#ffbb68');a.ell(sx,33,16,16,moon?'#ecedcd':'#fff1ad');
        if(ch===14)a.ell(sx+6,30,15,15,'#4c3750');
        if(moon)for(let j=0;j<9;j++){
            const x=R(r()*428),y=R(r()*40);a.hl(x-1,y,3,cream).vl(x,y-1,3,cream).px(x,y,ivory);
        }
        const ridge=moon?'#343355':warm?'#975968':mix(p.cliff,plum,.28);
        peaks(a,0,87,432,[6,13].includes(ch)?68:39,ch,r,mix(ridge,base,.43),mix(ridge,base,.65));
        peaks(a,0,89,432,ch===13?60:26,ch,r,ridge,mix(ridge,base,.35));
        const river=![6,13,14].includes(ch),stone=p.stone;
        a.r(0,82,432,50,river?mix(p.water,top,moon?.7:.13):p.soil);
        if(river){
            for(let j=0;j<200;j++){
                const x=F(r()*432),y=82+F(r()*49);
                a.hl(x,y,1+F(r()*22),j%2?'#a5ffea40':'#00294f35');
            }
            for(let j=0;j<27;j++)a.hl(sx+F((r()-.55)*35),84+j,3+F(r()*21),moon?'#d2cff485':'#fff19b99');
        }
        switch(ch){
        case 4:
            a.r(0,76,244,12,'#304852');village(a,0,85,190,'#715464',gold,r);
            pigeon(a,72,87,66,'#bb8262');pigeon(a,112,87,48,'#c88f72');
            for(let i=0;i<7;i++)miniPalm(a,132+i*13,81,26+F(r()*20),ink);
            obelisk(a,370,89,68,'#ab7472',1);sail(a,222,105,.65,'#dab287');
            break;
        case 5:
            pyramid(a,315,83,54,'#8e5440','#c87f40');village(a,112,84,142,'#cb8451',blue,r);
            for(let i=0;i<8;i++)miniPalm(a,185+i*14,84,24+F(r()*21),green);
            a.r(0,83,98,27,'#955132').r(0,84,95,6,stone);wheel(a,94,72,32,.2,14);sail(a,260,104,.45);
            break;
        case 6:
            a.poly([[0,99],[135,85],[297,73],[432,82],[432,132],[0,132]],'#d7794e')
                .poly([[0,94],[120,82],[210,106],[432,78],[432,132],[0,132]],'#eda064')
                .poly([[0,94],[120,82],[53,97],[79,132],[0,132]],'#a55758');
            for(let i=0;i<4;i++)chalk(a,[54,138,288,344][i],[108,90,90,108][i],[.95,.36,.49,1.25][i]);
            break;
        case 7:
            for(let i=0;i<3;i++)village(a,63+i*29,84-i*17,173-i*49,['#b46942','#c98559','#d19e6e'][i],jade,r);
            for(let i=0;i<12;i++)miniPalm(a,46+i*15,84,23+F(r()*17),green);
            miniatureTemple(a,338,85,.67,'#e3b371');break;
        case 8:
            a.r(260,79,172,20,'#a15f4e');miniatureTemple(a,344,85,1,stone);
            animal(a,300,101,'baboon',.8,'#b67553');animal(a,387,101,'baboon',.8,'#b67553');
            for(let i=0;i<13;i++)miniPalm(a,40+i*15,84,21+F(r()*16),green);
            sail(a,208,99,.68);break;
        case 9:
            miniatureTemple(a,155,84,1.15,stone);obelisk(a,97,86,79,'#c8834f');
            obelisk(a,215,86,75,'#d99350');sail(a,329,102,.9,ivory,-1);
            for(let i=0;i<3;i++)balloon(a,41+i*114,24+i%2*11,[.8,.42,.32][i],i);break;
        case 10:
            village(a,0,81,110,'#ab5943',jade,r);miniatureTemple(a,316,83,.72,stone);sail(a,113,91,.61);
            sail(a,203,106,1.28);sail(a,362,99,.42,ivory,-1);break;
        case 11:
            for(let j=0;j<6;j++)slab(a,j*69+36,87,43,14,'#9b5954',j);
            village(a,39,82,129,cream,blue,r,true);miniatureTemple(a,293,80,.94,stone);sail(a,177,107,.81);
            break;
        case 12:
            a.poly([[0,16],[77,22],[115,13],[188,20],[227,50],[241,92],[0,95]],'#c17b4d')
                .poly([[39,32],[194,31],[210,92],[37,92]],stone)
                .r(112,63,22,28,ink).r(104,54,37,9,clay);
            for(const u of [63,95,151,182])king(a,u,94,.61,'#e99d5b');
            miniatureTemple(a,348,83,.65,stone);sail(a,287,109,.48);break;
        case 13:
            a.poly([[0,18],[49,38],[97,88],[242,93],[372,38],[432,14],[432,132],[0,132]],'#855162')
                .poly([[0,72],[60,87],[215,104],[345,68],[432,66],[432,94],[238,126],[0,112]],'#ac655b');
            village(a,120,91,159,'#d7996c',cream,r);trim(a,194,30,22,51,stone);a.r(200,39,9,17,ink).ell(205,37,5,5,ink);
            a.ell(205,29,10,8,clay).vl(205,12,11,ink).hl(202,15,7,ink);
            trim(a,97,76,215,21,stone);arch(a,175,97,6,7,ink);
            for(let i=0;i<16;i++)foliage(a,96+i*15,102,12,19);
            break;
        case 14:
            pyramid(a,305,82,44,'#302440','#865553');pyramid(a,142,86,77,'#251e39','#a66757');
            a.poly([[0,103],[260,77],[432,98],[432,132],[0,132]],'#34304e')
                .poly([[0,96],[260,106],[432,88],[432,132],[0,132]],'#231d38');
            for(let i=0;i<7;i++){
                const u=50+50*i;
                a.poly([[u,75],[u-25,105],[u+13,105]],'#ffda794f').vl(u,71,35,ink).r(u-3,72,7,4,ivory);
                halo(a,u,75,.74);
            }
            break;
        }
        if(river){
            a.poly([[0,91],[65,103],[135,123],[254,132],[432,103],[432,132],[0,132]],moon?'#141f33':ch===12?'#a95836':'#254940');
            for(let i=0;i<6;i++){
                const x=R(i*22);stalks(a,x,115+i*5,10,r);stalks(a,432-x,117+i*5,10,r);
            }
        }
        if([7,10,11,5].includes(ch))palm(a,406,124,1.24);
        if([4,8,9].includes(ch))palm(a,13,126,1.15);
        for(let i=0;i<4;i++){
            const u=304+F(r()*58),v=12+F(r()*19);
            a.line(u-4,v-1,u,v+1,navy).line(u,v+1,u+3,v-2,navy);
        }
        cards.set(ch,b);return b;
    }
    function vista(g,c,x,y,w,h){
        g.drawImage(card(landscape(c)),R(x),R(y),R(w),R(h));
    }
    function balloon(a,x,y,k,i){
        const g=a.g,col=[tomato,blue,berry][i%3];g.save();g.translate(x,y);g.scale(k,k);
        a.r(-3,13,6,4,wine).line(-2,13,-6,1,ink).line(2,13,6,1,ink)
            .ell(0,-3,10,12,ink).ell(0,-3,9,11,col).ell(0,-3,6,11,cream).ell(0,-3,3,11,col)
            .r(-4,7,8,3,wine).hl(-4,8,8,gold);
        g.restore();
    }
    function chalk(a,x,y,k){
        const g=a.g;g.save();g.translate(x,y);g.scale(k,k);
        a.poly([[-19,0],[-8,-20],[-10,-35],[-30,-45],[-24,-52],[12,-61],[28,-56],[35,-44],[9,-37],[8,-20],[17,0]],'#9f87a0')
            .poly([[-19,0],[-8,-21],[-10,-35],[-30,-45],[-24,-52],[12,-61],[20,-56],[30,-46],[2,-37],[-1,-21],[5,-2]],'#f0d8c5')
            .poly([[-30,-45],[-24,-52],[12,-61],[28,-56],[8,-48]],ivory)
            .poly([[-11,-36],[23,-43],[9,-37],[8,-20],[-1,-21],[1,-28]],'#775c77');
        g.restore();
    }
    function cached(cache,key,w,h,paint){
        let sheet=cache.get(key);
        if(!sheet){
            const [s,g]=mk(w,h);paint(pa(g));cache.set(key,s);sheet=s;
        }
        return sheet;
    }
    function field(a,x,y,p,what,r){
        const col=what==='cane'?'#73a043':what==='field'?'#d69b3e':what==='orchard'?'#66904b':'#98b954';
        a.r(x-50,y-27,100,54,'#775337').r(x-49,y-26,98,51,'#957042').r(x-48,y-24,96,47,shade(col,-.23));
        for(let j=0;j<4;j++){
            const v=y-24+j*12;
            a.r(x-47,v,94,9,col).hl(x-47,v,94,'#c7dc725e');
            for(let i=0;i<28;i++){
                const u=x-44+F(r()*87),z=v+F(r()*7);
                if(what==='cane')a.vl(u,z-16,18,green).line(u,z-4,u+4,z-17,sprout).line(u,z-7,u-4,z-21,pea);
                else a.line(u,z+1,u+1,z-2,pea).hl(u-2,z-2,2,what==='field'?butter:lime);
            }
        }
        if(what==='orchard')for(let i=0;i<6;i++)tree(a,x-33+(i%3)*33,y-7+F(i/3)*24,i,.55,true);
        a.hl(x-50,y+23,99,green).r(x-50,y+24,99,4,p.water).hl(x-46,y+25,55,aqua);
    }
    function tree(a,x,y,t,k=1,fruit=false){
        const g=a.g,r=rng(t*135);g.save();g.translate(x,y);g.scale(k,k);
        a.ell(2,0,25,6,shadow).r(-4,-46,10,47,ink).r(-3,-40,7,39,clay)
            .vl(-3,-24,23,ochre).line(0,-11,17,-34,wood).line(-1,-19,-19,-39,clay);
        for(let i=0;i<12;i++){
            const u=F(r()*30)-15,v=-26-F(r()*30)-R((15-abs(u))*.8),s=9+F(r()*7);
            a.ell(u,v,s,s,green).ell(u-2,v-4,s-3,s-3,sprout).hl(u-5,v-s,5,pea);
            for(let j=0;j<5;j++)a.hl(u-4+F(r()*12),v-9+F(r()*6),3,pea);
            if(fruit||i%4===0)a.ell(u,v,3,2,fruit?clay:green).r(u-1,v-2,4,3,fruit?gold:pea).px(u,v-2,butter);
        }
        g.restore();
    }
    function fruitStand(a,x,y,p,v){
        a.r(x-35,y-52,4,53,wood).r(x+32,y-52,4,53,wood);
        trim(a,x-39,y-23,78,23,cedar);band(a,x-38,y-11,76,p.paint,cream);
        for(let i=0;i<3;i++){
            const u=x-24+i*24;
            a.ell(u,y-22,13,6,ink).ell(u,y-23,12,5,brass);
            for(let j=0;j<8;j++){
                const z=y-23-F(j/4)*5,w=u-8+j%4*5;
                a.ell(w,z,3,3,ink).ell(w,z-1,3,3,[gold,tomato,sprout,rose][(v+i)%4]).hl(w-1,z-3,2,cream);
            }
        }
        canopy(a,x-44,y-64,88,p.cloth);
    }
    function flood(a,x,y){
        a.r(x-2,y-54,5,54,ink).vl(x-1,y-48,47,cream)
            .line(x,y-22,x-14,y,ink).line(x,y-22,x+14,y,ink);
        for(let j=0;j<2;j++)for(let i=0;i<2;i++){
            const u=x-15+i*15,v=y-70+j*10;
            trim(a,u,v,15,11,navy);a.r(u+2,v+2,10,6,ivory).hl(u+3,v+2,8,gold);
        }
    }
    function propSprite(a,k,p,i){
        const b=p.stone,r=rng('prop.'+i);
        a.g.translate(69,122);
        if(!['field','orchard','beds','cane'].includes(k))a.ell(7,4,k==='palm'?13:28,8,shadow);
        switch(k){
        case 'beds':case 'field':case 'orchard':case 'cane':field(a,0,0,p,k,r);break;
        case 'palm':palm(a,0,5,.78+i*.09);break;
        case 'tree':tree(a,0,0,i,1);break;
        case 'obelisk':obelisk(a,0,3,73+i*11,b,3);break;
        case 'ibis':case 'sphinx':animal(a,0,6,k,1.2,b);break;
        case 'papyrus':a.ell(0,1,28,11,'#286855').ell(0,0,24,10,p.water);stalks(a,0,4,23,r);break;
        case 'pigeon':case 'dovecote':pigeon(a,0,6,76+i*5,b);break;
        case 'pottery':case 'pots':
            crate(a,-24,5,26);amphora(a,5,7,p.paint,2);amphora(a,-11,-9,b);amphora(a,20,9,clay,1.3);break;
        case 'cart':
            trim(a,-29,-24,58,25,cedar);a.r(-27,-22,53,7,brass);
            for(let i=0;i<5;i++)a.r(-23+i*9,-13,6,11,ochre).vl(-20+i*9,-13,11,paper);
            crate(a,-23,-19,18);crate(a,-4,-17,19);wheel(a,-19,2,7,.1,6);wheel(a,18,2,7,.1,6);break;
        case 'well':
            a.ell(0,-2,29,10,wood).r(-28,-13,56,11,clay).ell(0,-13,28,10,brass).ell(0,-15,27,8,paper).ell(0,-15,21,5,navy)
                .hl(-10,-13,19,mint).r(-24,-41,4,36,wood).r(20,-41,4,36,wood).r(-27,-44,54,5,wood).hl(-26,-43,46,cream);
            ring(a,2,-40,7,ink,paper);a.vl(4,-40,24,ink);amphora(a,19,5);break;
        case 'stall':case 'fruit':fruitStand(a,0,7,p,i);break;
        case 'granite':case 'stone':case 'black':
            for(let j=0;j<5;j++)slab(a,-19+F(r()*38),j*6-12,10+F(r()*18),12+F(r()*(k==='stone'?12:42)),
                k==='black'?'#675260':k==='granite'?'#af5a50':shade(b,-.28),i*8+j);
            break;
        case 'lime':chalk(a,-16,3,.81+i*.07);chalk(a,22,14,.44);break;
        case 'crystal':case 'salt':
            for(let j=0;j<5;j++){
                const x=j*10-20,y=F(r()*12),h=F(r()*26)+16;
                a.poly([[x-9,y],[x-7,y-h],[x-2,y-h-6],[x+8,y-h],[x+9,y]],k==='salt'?'#9fd1e5':'#7fa09e')
                    .poly([[x-9,y],[x-7,y-h],[x-2,y-h-6],[x,y]],ivory).line(x-2,y-h-6,x+8,y-h,cream);
            }break;
        case 'camp':
            a.poly([[-51,15],[-22,-39],[23,-39],[51,15]],ink).poly([[-49,13],[-21,-38],[23,-38],[48,13]],p.cloth)
                .poly([[-48,13],[-21,-38],[10,13]],cream).poly([[-43,13],[-20,-29],[1,13]],plum)
                .hl(-19,-38,42,cream).line(5,-37,32,14,cream);
            crate(a,28,21);amphora(a,-41,16);break;
        case 'bones':
            for(let j=0;j<26;j++)a.ell(j*4-50,R(sin(j*.18)*6),3,3,'#945630').ell(j*4-50,R(sin(j*.18)*6)-2,2,2,cream);
            for(let j=0;j<8;j++){
                const u=j*7-31,h=F(sin(j*.37)*16)+6;
                a.r(u,-h,3,h+4,ivory).line(u+1,-h,u+7,-h-4,cream).line(u+7,-h-4,u+10,-h-4,ivory);
            }break;
        case 'wheel':
            trim(a,-50,-1,103,18,'#804536');a.r(-49,1,101,12,p.water).hl(-39,7,71,mint);
            for(let j of [-33,31])trim(a,j,-44,8,56,b);
            a.r(-36,-34,76,7,wood);break;
        case 'ruin':
            trim(a,-45,-2,88,18,shade(b,-.3));column(a,-26,4,57,9,b,p.paint);column(a,4,4,37,8,b,p.paint);
            slab(a,27,11,21,16,b,i);break;
        case 'bale':
            crate(a,-26,0,25,24);crate(a,-3,4,27,26);crate(a,-12,-20);crate(a,5,12);break;
        case 'flood':flood(a,0,6);break;
        }
    }
    function terrainTile(a,p,variant){
        const r=rng(p.ch+'.'+variant),dryland=[6,12,13,14].includes(p.ch);
        a.r(0,0,208,192,p.soil);
        // Rough furrows or wind-carved ridges. Avoid checkerboard noise.
        for(let j=0;j<16;j++){
            const x=F(r()*160)+24,y=F(r()*170)+12;
            if(dryland){
                a.poly([[x-23,y+3],[x+5,y-9],[x+18,y-6],[x+3,y-6]],'#6e284b1c')
                    .line(x-23,y+3,x+5,y-9,'#ffe3af42');
            }else a.ell(x,y,21,7,'#6a903b21').ell(x+8,y+3,9,5,'#d8ee8b1b');
        }
        for(let j=0;j<188;j++){
            const x=F(r()*208),y=F(r()*192);
            if(j%7||dryland)a.hl(x,y,2+F(4*r()),j%2?'#461e352f':'#fff6cd40');
            else{
                const v=p.ch===4?'#285a366f':'#5a603e6d';
                a.line(x,y,x-2,y-2,v).line(x+1,y,x+2,y-4,v).vl(x,y-4,4,'#ddeca757');
                if(r()>.64)a.r(x+1,y-4,2,2,j%3?'#fbe8a4':'#ea7956');
            }
        }
    }
    function paving(a,p,variant){
        const r=rng(p.ch*381+variant),color=mix(p.road,ivory,.12);
        a.r(0,0,384,160,p.road);
        for(let j=0;j<220;j++){
            const u=F(r()*384),v=F(r()*160);
            if(j%7===0)a.ell(u,v,14,5,'#ffd98f1c');
            else a.r(u,v,F(2+r()*6),1+(j%8===0),j%2?'#63204417':color);
        }
    }
    function surface(g,c,d,l,t,r,b){
        const a=pa(g),p=d.p;
        a.r(l,t,r-l,b-t,p.soil);
        for(let y=F(t/192);y<=F(b/192);y++)for(let x=F(l/208);x<=F(r/208);x++){
            const k=(x+y*3)&3;
            g.drawImage(cached(d.cache,'ground'+k,208,192,A=>terrainTile(A,p,k)),x*208,y*192);
        }
        const visible=d.roads.filter(([x,y,w,h])=>x<r+12&&y<b+12&&x+w>l-12&&y+h>t-12);
        if(!visible.length)return;
        if(typeof VoyageCraft!=='undefined')VoyageCraft.verge(a,c,d,l,t,r,b,visible);
        for(const [x,y,w,h] of visible){
            a.r(x-6,y-6,w+12,h+12,'#6b3e2e38').r(x-3,y-3,w+6,h+6,'#ffe9af5a');
            const vertical=w<h;
            for(let i=F(max(vertical?t-y:l-x,0)/32);i<=F(min(vertical?b-y:r-x,vertical?h:w)/32);i++){
                const off=F(hash2(i,x+y)*8);
                if(vertical)a.r(x-4-off,y+i*32,10,7,'#7b412c40').r(x+w,y+i*32+off,8,4,glow);
                else a.r(x+i*32,y-5-off,6,9,glow).r(x+i*32+off,y+h,8,7,'#7b412c40');
            }
        }
        const road=cached(d.cache,'road',384,160,A=>paving(A,p,0));
        for(const [x,y,w,h] of visible){
            const u=max(x,l),v=max(y,t),right=min(x+w,r),base=min(y+h,b);
            if(right<=u||base<=v)continue;
            for(let yy=F(v/160)*160;yy<base;yy+=160)for(let xx=F(u/384)*384;xx<right;xx+=384){
                const q=max(xx,u),z=max(yy,v),ww=min(xx+384,right)-q,hh=min(yy+160,base)-z;
                g.drawImage(road,q-xx,z-yy,ww,hh,q,z,ww,hh);
            }
        }
        for(const y of [679,1750]){
            if(y<t-60||y>b+60)continue;
            for(let x=F(l/56)*56;x<r;x+=56){
                if(d.bridges.some(z=>abs(x-z)<62))continue;
                for(const dy of [-1,1]){
                    a.hl(x,y+dy*39,49,'#78432f36').hl(x,y+dy*39+1,39,glow)
                        .hl(x,y+dy*13,39,'#92644332').hl(x-8,y+dy*14,26,'#efb57632');
                }
            }
        }
        for(const p of c.places){
            if(p.x>r+175||p.x<l-175||p.y<t-106||p.y>b+32)continue;
            const x=p.x,y=p.y;
            a.ell(x,y+2,152,41,'#68443525').ell(x,y+1,151,38,d.p.road)
                .r(x-43,y+3,86,37,d.p.road);
            for(let j=0;j<8;j++)a.hl(x-57,y+6+j*4,114,j%2?'#582c4426':glow);
            if(p.i%4===0&&c.ch!==14){
                a.ell(x,y+68,36,17,umbra).ell(x,y+67,34,15,paper).ell(x,y+67,30,13,d.p.paint)
                    .ell(x,y+67,25,11,d.p.road);
                for(let j=0;j<8;j++)gem(a,x+R(29*cos(PI*j/4)),y+67+R(13*sin(PI*j/4)),3,2,cream);
            }
        }
    }
    function bank(g,c,d,l,t,r,b){
        const p=d.p,a=pa(g),ch=p.ch,k=timer(c),dryland=cliffs(ch),y=1110;
        if(t>1300||b<1045)return;
        const width=r-l;
        a.r(l,y-8,width,154,'#824b42').r(l,y-5,width,148,'#dc9b68').hl(l,y-6,width,cream)
            .r(l,y,width,130,bluebank(ch)).r(l,y,width,11,umbra).r(l,y+11,width,11,shadow)
            .r(l,y+116,width,14,'#abffe01f').hl(l,y+130,width,'#fff5dc');
        for(let i=F(l/110);i<=F(r/110);i++){
            const x=i*110;
            for(let j=0;j<12;j++)a.hl(x+j*9,y+135,7,'#d3bf8080');
            if(dryland){
                for(let j=0;j<5;j++){
                    const u=x+j*23,v=y+4+F(hash2(i,j)*34);
                    a.r(u,y,22,v-y,shade(p.cliff,j%2?-.26:-.12)).r(u+1,y,4,v-y,shadow)
                        .hl(u,y+1,20,cream).hl(u,v,24,'#141e39');
                    if(j%2)a.r(u,v+3,18,3,'#e8905c38');
                }
                a.poly([[x,y+130],[x+37,y+112],[x+91,y+127],[x+110,y+107],[x+110,y+132]],p.cliff)
                    .line(x,y+130,x+37,y+112,cream);
            }else{
                for(let j=0;j<27;j++){
                    const u=x+F(hash2(i,j)*105),v=y+6+F(hash2(i*3,j+49)*115);
                    a.hl(u,v,6+F(8*sin(i+j*.23+k*.92)+8),j%3===0?'#04395b36':j%7?'#c6f4e335':'#d5f9df9c');
                }
                if(i%3===0&&d.bridges.every(v=>abs(v-(x+28))>88)){
                    a.ell(x+28,y+4,39,11,mix(p.water,green,.58));stalks(a,x+28,y+4,23,rng(i+77));
                }
                if(i%6===1&&[4,5,7,8].includes(ch))for(let j=0;j<11;j++){
                    const u=x+R(hash2(i,j)*61),v=y+94+F(hash2(j,i)*27);
                    a.ell(u,v,6,3,green).hl(u-4,v-2,5,sprout);if(j%4===2)a.ell(u,v-3,3,3,rose).px(u,v-5,cream);
                }
            }
        }
        if(!dryland){
            if(typeof Glass!=='undefined')Glass.piers(g,c,l,r,d.bridges);
            Atmosphere.shore(g,c,l,r,true);
            for(let i=0;i<6;i++){
                const x=R((i*784+k*(i%2?15:-17)+9400)%4704)-220;
                if(x<l-96||x>r+96)continue;
                const y=1190+(i%2?26:-18)+R(sin(k*1.8+i));
                if(typeof Glass!=='undefined'&&DepthFX.level()){
                    if(i%2===1&&ch!==4){
                        const canvas=cached(d.cache,'riverSail'+i,100,91,b=>sail(b,50,83,.87+i*.035,p.cloth,1));
                        Glass.hull(g,canvas,x-50,y,83,k,1238-y);
                    }else{
                        const canvas=cached(d.cache,'riverSkiff',90,23,b=>{
                            b.ell(45,14,35,8,ink).ell(45,11,32,7,ochre).ell(45,10,28,5,plum)
                                .r(27,5,4,10,cream).r(56,5,4,10,paper).line(31,2,58,26,paper);
                            crate(b,38,13,13,9);
                        });
                        Glass.hull(g,canvas,x-45,y+4,21,k,1234-y);
                    }
                }
                if(i%2===1&&ch!==4)sail(a,x,y,.87+i*.035,p.cloth,1);
                else{
                    a.ell(x,y,40,6,'#18537376').ell(x,y-3,35,8,ink).ell(x,y-6,32,7,ochre)
                        .ell(x,y-7,28,5,plum).r(x-18,y-12,4,10,cream).r(x+11,y-12,4,10,paper)
                        .line(x-14,y-15,x+13,y+9,paper).hl(x+19,y+2,21,aqua);
                    crate(a,x-7,y-4,13,9);
                }
            }
        }
        for(const x of d.bridges){
            if(x>r+66||x<l-72)continue;
            const stone=ch===9||ch===13||ch===14,col=stone?p.stone:'#c27b40';
            a.r(x-47,y-5,111,150,shadow).r(x-49,y-4,98,139,ink);
            for(let v=y-3;v<y+134;v+=9){
                a.r(x-43,v,86,9,shade(col,-.38)).r(x-42,v,84,8,col).hl(x-41,v,80,glow);
                for(const s of [-1,1])a.r(x+s*35,v+3,2,2,wine).hl(x+s*35,v+5,2,glow);
                if(stone)a.vl(x+(v%2?22:-22),v,8,dry);
            }
            for(const s of [-1,1]){
                const u=x+s*46;
                trim(a,u-3,y-9,7,146,col);
                for(let v=y-9;v<y+139;v+=28){
                    trim(a,u-5,v-7,11,16,shade(col,-.27));
                    trim(a,u-6,v-8,13,8,col);
                    if(v===y-9||v===y+131){lantern(a,u,v-17);if(night(c))halo(a,u,v-17);}
                }
            }
        }
    }
    // Sky beyond the north lookout, animated water or cliffs under its rail.
    function north(g,c,d,l,t,r,b){
        if(t>260)return;
        const a=pa(g),p=d.p,ch=p.ch,hourNow=hour(c),dusk=hourNow<7||hourNow>17,late=night(c);
        const strip=cached(d.cache,'ridge'+[late,dusk].join(''),1180,217,A=>{
            const sky=late?'#182448':dusk?'#9e627b':p.sky,background=late?'#3c3a5a':dusk?'#eb9769':mix(sky,ivory,.6);
            for(let j=0;j<24;j++)A.r(0,j*8,1180,8,mix(sky,background,j/23));
            const r=rng(ch*422);
            for(let i=0;i<200;i++)A.hl(F(r()*1180),F(r()*98),late?1:F(r()*17),late?'#acaac2':'#fffcee68');
            A.ell(670,61,22,22,late?ivory:butter);halo(A,670,61,2.6,late?'#d3ddfe':'#ffd968');
            peaks(A,0,145,1180,ch===13?107:68,ch,r,mix(p.cliff,background,.52),mix(p.cliff,background,.7));
            peaks(A,0,151,1180,ch===13?91:56,ch,r,late?'#322c4c':p.cliff,mix(p.cliff,background,.25));
            A.r(0,147,1180,68,cliffs(ch)?p.soil:p.water);
            if(ch===14){
                for(let j=0;j<3;j++)pyramid(A,219+j*260,149,141-j*31,'#221d32','#87635b');
            }else if(ch===6)for(let j=0;j<9;j++)chalk(A,84+j*132,148,.45+r()*1.12);
            else if(ch===13){village(A,174,155,191,p.stone,ivory,r,true);for(let j=0;j<14;j++)slab(A,421+j*49,172,36,24+r()*18,p.cliff,j);}
            else{
                village(A,40,147,217,p.stone,p.paint,r,ch===11);village(A,770,147,155,p.stone,p.paint,r,ch===7);
                for(let i=0;i<19;i++)miniPalm(A,250+i*20,147,19+F(r()*24),green);
                if([4,5,7].includes(ch))for(let j=0;j<3;j++)pigeon(A,576+j*52,147,52+j*9,p.stone);
                else miniatureTemple(A,590,150,1.23,p.stone);
                for(let j=0;j<394;j++)A.hl(F(r()*1180),148+F(r()*56),F(r()*23),'#acf4ff46');
            }
            if(late)A.r(0,99,1180,116,'#11254268');
        });
        for(let j=F(l/1180);j<=F(r/1180);j++)g.drawImage(strip,j*1180,0);
        if(!cliffs(ch)){
            for(let j=F(l/1180);j<=F(r/1180);j++)Atmosphere.mirror(g,strip,j*1180,timer(c));
            Atmosphere.shore(g,c,l,r,false);
            for(let j=0;j<8;j++){
                const u=R((j*582+timer(c)*13)%4656)-85;
                if(u>l-69&&u<r+63)sail(a,u,192+R(sin(timer(c)+j)),.72,p.cloth);
            }
        }
        if(ch===9)for(let j=0;j<4;j++){
            const u=R((j*1267+timer(c)*5)%5068);
            if(u>l-29&&u<r+29)balloon(a,u,85+R(17*sin(timer(c)*.24+j)),1.5,j);
        }
        a.r(l,202,r-l,14,shade(p.stone,-.42)).r(l,208,r-l,6,p.stone).hl(l,208,r-l,cream).hl(l,216,r-l,ink);
        for(let x=F(l/67)*67;x<=r+5;x+=67){
            trim(a,x,194,11,24,p.stone);trim(a,x-1,193,13,6,p.stone);
            if(x%5===0){lantern(a,x+5,184);if(late)halo(a,x+5,184);}
        }
    }
    function ground(g,c,cx,cy,w,h){
        const d=plan(c),p=d.p,l=R(cx),t=R(cy),r=l+w,b=t+h,a=pa(g);
        g.save();g.translate(-l,-t);
        if(c.ch===14&&c.f?.descended){
            deepGround(g,c,d,l,t,r,b);
            g.restore();return;
        }
        surface(g,c,d,l,t,r,b);bank(g,c,d,l,t,r,b);north(g,c,d,l,t,r,b);
        for(const {x,y,k,i} of d.props){
            if(x<l-83||x>r+80||y<t-54||y>b+131)continue;
            const img=cached(d.cache,k+(i%3),140,169,A=>propSprite(A,k,p,i%3));
            g.save();if(c.y<y&&c.y>y-127&&abs(c.x-x)<56)g.globalAlpha=.46;
            if(typeof Sunlight!=='undefined'&&DepthFX.level()&&c.ch!==14)Sunlight.cast(g,img,x,y,69,122,hour(c),false,false,true);
            if(DepthFX.level()===2&&(k==='palm'||k==='tree'||k==='cane'||k==='papyrus')){
                const wave=timer(c)*1.87+x*.077+y*.012;
                // Slice only the canopy. The root never leaves its footing.
                for(let j=0;j<122;j+=6){
                    const u=1-j/122;
                    const n=R(u*u*(4.9*sin(wave+u)+1.8*sin(wave*2-u*3)));
                    const len=min(6,122-j);
                    g.drawImage(img,0,j,140,len,x-69+n,y-122+j,140,len);
                }
                g.drawImage(img,0,122,140,47,x-69,y,140,47);
            }else g.drawImage(img,x-69,y-122);
            if(k==='wheel')wheel(a,x,y-27,28,timer(c)*.34,12);
            if(DepthFX.level()===2&&k==='camp')Atmosphere.streamer(g,x-21,y-38,1,timer(c),p.paint);
            if(k==='flood'){
                a.poly([[x-11,y-51],[x+11,y-51],[x+43,y+26],[x-43,y+26]],'#ffd2842a');halo(a,x,y-51);
            }
            g.restore();
        }
        if(b>2199||l<34||r>4166){
            for(let u=F(l/39)*39;u<r+50;u+=39)slab(a,u,2238,23,10+(u%7),p.cliff,u);
            for(let y=F(t/38)*38;y<b+30;y+=38)for(let x of [1,4199]){
                if(y>221&&(x<l+34||x>r-34)&&x>l-30&&x<r+30)slab(a,x,y,22,26,p.cliff,y);
            }
        }
        g.restore();
    }
    // Building kit. Doors are always at (0,0) even on the excavated and floating sites.
    function face(a,x,y,w,h,col,stones=false,style=0){
        const low=shade(col,-.24),lighter=shade(col,.38),r=rng(x*y+w+style);
        a.r(x,y,w,h,ink).r(x+1,y+1,w-2,h-2,col)
            .r(x+w-12,y+1,11,h-2,low).r(x+w-4,y+1,3,h-2,shade(col,-.4))
            .hl(x+1,y+1,w-2,lighter).vl(x+1,y+2,h-3,lighter);
        if(stones)brick(a,x+2,y+2,w-4,h-4,wine,x*y+w,style%2?16:21);
        for(let j=0;j<w*h/360;j++){
            const u=x+2+F(r()*(w-12)),v=y+3+F(r()*(h-6));
            a.hl(u,v,F(r()*6)+1,'#641f321b').hl(u-1,v+1,2,'#fff9cf55');
        }
        a.r(x+1,y+h-7,w-2,6,low).hl(x+1,y+h-7,w-2,lighter).hl(x+2,y+h-3,w-4,'#54193266');
    }
    function cornice(a,x,y,w,col){
        a.r(x+6,y+5,w-5,6,shadow);trim(a,x,y,w,7,col);
        a.hl(x+1,y+1,w-3,cream).hl(x+3,y+4,w-6,dry);
    }
    function windowBay(a,x,y,col,lit,s='arch',r=12,h=22){
        if(typeof Glass!=='undefined')Glass.pane(a.g,x-r+3,y-h+1,2*r-5,h-4,'ffbd47 56a6be fff7d8 b2f5e1 89d2d1 78a8b2 5287a4 ffde97 cfb187 cf984c',lit);
        const pointed=s==='arab',glass=lit?gold:'#56a6be',reflection=lit?ivory:aqua;
        const draw=(k,u,v,b)=>{
            if(s==='square'||s==='shutters')a.r(x-k+u,y-v-h-r,2*k+1,h+r,b);
            else arch(a,x+u,y-v,k,h,b,pointed);
        };
        draw(r+3,3,-4,umbra);draw(r+3,0,0,ivory);draw(r+2,0,0,col);draw(r,0,0,ink);
        draw(r-2,0,2,lit?'#e16d3d':navy);
        a.r(x-r+3,y-h+1,2*r-5,h-4,glass).vl(x-r+3,y-h+2,h-6,reflection)
            .poly([[x-r+4,y-h+2],[x+r-4,y-h+2],[x-r+4,y-6]],reflection+'8e')
            .r(x+1,y-h+2,r-4,h-5,'#47305942')
            .vl(x,y-h-r+1,h+r-2,ink).hl(x-r,y-h,r*2,ink).hl(x-r,y-8,r*2,ink);
        trim(a,x-r-5,y-1,2*r+11,4,cream);
        if(s==='shutters')mirror(d=>{
            const u=x+d*(r+5)-4;
            trim(a,u,y-h-r,8,h+r,col);
            for(let v=y-h-r+4;v<y-3;v+=4)a.hl(u+1,v,6,glow);
        });
    }
    function portal(a,col,style='arch',r=17){
        const round=style==='arch'||style==='point';
        a.r(-r-11,-7,r*2+24,8,ink).r(-r-10,-6,r*2+22,5,shade(col,-.32))
            .hl(-r-9,-6,r*2+20,cream);
        if(round){
            arch(a,0,-4,r+6,28,ivory,style==='point');
            arch(a,0,-4,r+4,28,col,style==='point');
            arch(a,0,-4,r+1,28,ink,style==='point');
            for(let i=0;i<7;i++){
                const [u,v]=arc(0,-32,r+4,(7+i)*PI/6.5-PI*.035);
                a.r(u-1,v-1,3,3,glow);
            }
        }else{
            trim(a,-r-8,-56,r*2+16,52,col);a.r(-r-1,-50,r*2+2,46,ink);
            cornice(a,-r-10,-60,r*2+20,col);
        }
        a.r(-r,-35,2*r,31,dark).r(-r+1,-36,4,31,wood).r(-r+1,-36,1,31,ochre)
            .r(r-5,-36,5,31,cedar).vl(r-5,-35,28,cream)
            .hl(-r+4,-6,2*r-9,shade(col,-.55)).hl(-r+6,-9,2*r-12,shade(col,-.6))
            .r(-r+4,-12,2*r-9,2,'#132a3d');
        if(style==='rock')a.r(-r+4,-19,2*r-9,5,navy).hl(-r+6,-18,2*r-12,teal);
        a.r(-27,-3,54,7,ink).r(-26,-3,52,6,'#daad7b').hl(-26,-3,52,ivory)
            .hl(-25,0,50,'#965640').r(-30,3,60,4,wood).r(-29,3,58,3,col).hl(-29,3,58,glow);
        a.r(-9,-3,18,10,col).vl(-7,-2,8,gold).vl(6,-2,8,gold);
    }
    function pennant(a,x,y,w,col,dip=7){
        for(let i=0;i<w;i++){
            const v=R(sin(i/w*PI)*dip)+y;
            a.px(x+i,v,ink);
            if(i%13===0&&i<w-6)a.poly([[x+i,v+1],[x+i+8,v+1],[x+i+3,v+10]],i%3===1?gold:i%3===2?ivory:col);
        }
    }
    function tileDome(a,x,y,r,col){
        a.ell(x,y,r,r,ink).ell(x,y,r-1,r-1,shade(col,-.35)).ell(x-3,y-2,r-4,r-3,col)
            .vl(x,y-r-11,14,ink).ell(x,y-r-11,2,2,brass).hl(x-r+7,y-r+9,6,glow);
        for(let i=-r+6;i<r-4;i+=7)a.line(x+i,y-1,x+R(i*.4),y-r+4,glow);
        trim(a,x-r-2,y-2,r*2+5,7,col);
    }
    function stripedRoll(a,x,y,w,h,col){
        trim(a,x,y,w,h,col);
        for(let i=1;i<w-1;i+=6){
            a.vl(x+i,y+1,h-2,i%3===0?cream:glow).vl(x+i+2,y+2,h-3,dry);
        }
        a.r(x+1,y+1,w-2,5,shade(col,-.21)).hl(x+2,y+3,w-4,glow).hl(x+2,y+h-7,w-4,glow);
    }
    function mast(a,x,y,h,col){
        a.r(x,y-h,3,h,ink).vl(x+1,y-h+1,h-2,paper).ell(x+1,y-h-3,3,3,brass)
            .poly([[x+3,y-h],[x+21,y-h+4],[x+31,y-h+2],[x+26,y-h+10],[x+31,y-h+15],[x+17,y-h+17],[x+3,y-h+14]],col)
            .line(x+4,y-h+1,x+25,y-h+5,glow).hl(x+4,y-h+7,13,gold);
    }
    function domeShrine(a,h,wall,col,lit,v){
        const alt=v%2;
        mirror(s=>{
            const x=82*s;
            if(alt)tileDome(a,x,-76,27,shade(col,.14));
            else{
                face(a,x-19,-129,38,95,wall,true);
                tileDome(a,x,-128,18,col);windowBay(a,x,-86,col,lit,'arab',7,15);
                cornice(a,x-24,-117,48,wall);
                band(a,x-18,-78,36,col);
            }
            face(a,x-40,-78,80,78,wall,true,v);
            cornice(a,x-44,-79,88,wall);windowBay(a,x,-21,col,lit,'arab',14,21);
            planter(a,x+s*25,-1,col);
        });
        tileDome(a,0,-112,42,col);
        face(a,-51,-106,102,107,wall,true);cornice(a,-55,-111,110,wall);band(a,-50,-96,100,col);
        portal(a,col,'point',18);
        for(const x of [-38,38]){column(a,x,1,78,6,wall,col);lantern(a,x,-43);}
        gem(a,0,-70,14,13,col);gem(a,0,-70,9,9,gold);gem(a,0,-70,6,6,col);
    }
    function temple(a,p,wall,col,v){
        const large=p.kind==='temple'||p.id==='gate'||p.id==='cache',id=p.id;
        const wide=large||p.kind==='palace',height=large?132:103;
        if(id==='cache'){
            for(let j=0;j<3;j++){
                const y=-142+j*46;
                face(a,-89-j*15,y,178+j*30,47,wall,true);
                a.r(-85-j*15,y+8,170+j*30,30,shade(wall,-.42));
                for(let n=-4-j;n<=4+j;n++)column(a,n*17,y+43,38,4,wall,col,true);
                cornice(a,-95-j*15,y,190+j*30,wall);
            }
            a.poly([[-33,-3],[-13,-92],[13,-92],[33,-3]],ochre);
            for(let j=0;j<18;j++)a.hl(-13-j,-92+j*5,26+j*2,cream);
        }else{
            face(a,-81,-height+32,162,height-32,wall,true);
            a.r(-68,-height+47,136,height-52,shade(wall,-.52));
            for(let s of [-1,1]){
                const u=s*86,h=height,w=36;
                if(wide){
                    a.poly([[u-w,0],[u-w+8,-h],[u+w-8,-h],[u+w,0]],ink)
                        .poly([[u-w+1,-1],[u-w+9,-h+1],[u+w-9,-h+1],[u+w-1,-1]],wall)
                        .poly([[u+w-8,-1],[u+w-14,-h+1],[u+w-9,-h+1],[u+w-1,-1]],shade(wall,-.31))
                        .line(u-w+2,-3,u-w+9,-h+2,cream);
                    brick(a,u-27,-h+6,54,h-9,wine,v+u,19);cornice(a,u-34,-h-2,68,wall);
                    band(a,u-29,-h+11,58,col,cream);
                    for(let j=0;j<5;j++)glyphs(a,u-23,-h+30+j*13,4,shade(wall,-.38),12,j);
                    if(id==='memnon'||id==='simbel'||id==='abu')king(a,u,-2,1.14,wall);
                    else if(v%3===1||id==='karnak')obelisk(a,u,-1,h-29,shade(wall,-.15),5);
                    else if(v%3===2)king(a,u,-1,.81,wall);
                    else{column(a,u-14,0,h-31,6,wall,col);column(a,u+14,0,h-31,6,wall,col);}
                }else{
                    face(a,u-34,-81,68,81,wall,true);cornice(a,u-37,-84,74,wall);
                    a.r(u-28,-71,56,65,shade(wall,-.58));
                    for(let j=-1;j<=1;j++)column(a,u+j*21,1,74,7,wall,col);
                }
                column(a,s*43,2,height-40,9,wall,col);
            }
            cornice(a,-62,-height+30,124,wall);
        }
        portal(a,col,'square',18);wing(a,0,-69,.83,col);
        if(large&&id!=='cache'){glyphs(a,-31,-87,6,wine,11,v);band(a,-43,-100,86,col);}
        for(let s of [-1,1]){
            const x=57*s;
            if(id==='simbel'||id==='abu'||/Abu Simbel/.test(p.name))king(a,s*43,1,.95,wall);
            else animal(a,x,4,/baboon|hermopolis/i.test(p.name)?'baboon':id==='karnak'?'ram':v%5===2?'ibis':'sphinx',.84,wall);
            lantern(a,s*29,-32);
        }
    }
    function ruin(a,p,wall,col,v,ch){
        const id=p.id,royal=id==='memnon',primate=/baboon|hermopolis|thoth/i.test(p.name);
        for(let u=-104;u<=105;u+=27)slab(a,u,-32,27,22+F(hash2(u,v)*29),shade(wall,-.24),u);
        if(royal||primate){
            for(const s of [-1,1]){
                const x=s*77;
                face(a,x-39,-32,78,31,wall,true);
                for(let j=0;j<2;j++)glyphs(a,x-31,-26+j*10,6,wood,10,s*j);
                if(royal)king(a,x,-28,1.48,shade(wall,-.16));else animal(a,x,-24,'baboon',2.16,wall);
            }
        }else{
            for(let j=0;j<5;j++){
                const x=j*48-96,h=34+F(hash2(ch+v,j+5)*74);
                column(a,x,-30,h,10,wall,col);
                if(j%2)slab(a,x,-h-30,17,6,wall,x);
            }
            if(id==='needle'||/obelisk/i.test(p.name)){
                obelisk(a,-78,0,143,shade(wall,-.2),6);
                const g=a.g;g.save();g.translate(111,-20);g.rotate(-1.26);obelisk(a,0,0,87,wall,6);g.restore();
            }else{
                for(let s of [-1,1]){
                    face(a,s*80-40,-43,78,44,wall,true);
                    if(ch===8)animal(a,s*79,-39,'baboon',1.11,wall);
                    else if(v%2===0)slab(a,s*87,-28,25,39,shade(wall,-.16),s+2);
                    else{planter(a,s*91,1);amphora(a,s*69,-1);}
                }
            }
        }
        a.r(-34,-53,69,53,shade(wall,-.43));
        portal(a,col,'rock',17);
        for(let s of [-1,1])lantern(a,s*27,-29);
    }
    function chamber(a,p,wall,col,v,ch){
        const seed=rng(p.id+v),underground=p.kind==='cave',desert=ch===6,red=ch===13;
        const rock=shade(wall,-.28);
        if(/pyramid|Hawara/i.test(p.name))pyramid(a,0,-8,139,shade(wall,-.42),wall);
        else for(let i=0;i<7;i++){
            const x=i*32-96,y=-30-F(seed()*17),h=41+F(seed()*46);
            slab(a,x,y,25+F(seed()*17),h,i%2?rock:shade(wall,-.11),i);
        }
        face(a,-68,-84,136,84,wall,true,v);
        mirror(s=>{
            for(let j=0;j<3;j++)slab(a,s*(81+j*7),-17+j*8,35-j*3,89-j*26,j===1?rock:wall,s*5+j);
            if(!underground)column(a,s*46,-1,87,9,shade(wall,.12),col);
            else if(desert)chalk(a,s*77,2,.8);
            else{
                a.r(s*39-4,-92,8,93,cedar).vl(s*39-4,-91,89,cream)
                    .line(s*39,-54,s*14,-79,clay).line(s*39,-53,s*14,-78,paper);
                if(red)gem(a,s*79,-42,6,14,mint);
                crate(a,s*56-13,-1,23,18);
            }
            lantern(a,s*29,-31);
        });
        if(underground){
            trim(a,-66,-95,132,14,cedar);
            for(let j=-2;j<=2;j++)a.r(j*23-2,-92,5,6,ink).hl(j*23-1,-91,3,cream);
            wheel(a,0,-88,11,.3,7);
        }else{
            cornice(a,-72,-89,144,wall);wing(a,0,-72,.95,col);
        }
        portal(a,col,'rock',18);
        if(red||ch===8||ch===14)for(let j of [-1,1])glyphs(a,j*77-23,-20,4,shade(wall,-.6),11,j);
    }
    function boatFront(a,t,p,col,v,ch){
        const ship=p.kind==='boat',h=ship?70:54,high=ship?80:55;
        a.r(-124,-98,248,98,ink).r(-123,-97,246,95,t.water);
        for(let i=0;i<79;i++)a.hl(-123+F(hash2(i,v)*231),-97+F(hash2(v,i+12)*93),11,'#befef259');
        if(ship){
            a.poly([[-123,-45],[123,-45],[99,-9],[-98,-9]],ink)
                .poly([[-120,-42],[120,-42],[98,-12],[-97,-12]],wine)
                .hl(-116,-38,230,cream).hl(-109,-25,218,tomato).hl(-101,-14,202,'#ffe0ae');
            for(let j=-5;j<=5;j++)ring(a,j*18,-29,5,brass,navy);
            for(let s of [-1,1]){
                const u=s*84;
                a.r(u-2,-151,4,114,wood).vl(u-2,-150,116,cream)
                    .poly([[u+4,-145],[u+32,-85],[u+1,-83]],cream)
                    .poly([[u-2,-145],[u-41,-88],[u-3,-84]],ivory).line(u-3,-146,u-42,-87,clay);
                mast(a,u,-142,15,t.cloth);
            }
            face(a,-94,-105,188,h,ivory);cornice(a,-100,-106,200,col);
            for(let s of [-1,1])for(let j=0;j<3;j++)windowBay(a,s*(33+j*22),-54,col,v%2,'square',8,14);
            band(a,-94,-49,188,col,cream);pennant(a,-81,-137,161,t.cloth,25);
        }else{
            for(let s of [-1,1]){
                const u=s*90;
                sail(a,u,-30,.85,t.cloth,-s);
                a.r(u-26,-26,54,14,wood).r(u-24,-25,50,8,ochre).hl(u-23,-24,48,paper);
                for(let k=-1;k<=1;k++)a.r(u+19*k-2,-16,6,11,cedar).vl(u+19*k-1,-16,10,paper);
            }
            face(a,-67,-84,134,68,t.stone,true);cornice(a,-71,-88,142,col);
            for(const s of [-1,1]){windowBay(a,s*46,-32,col,false,'square',11,20);crate(a,s*61-12,-7);}
            mast(a,0,-84,45,t.cloth);
        }
        face(a,-32,-high+3,64,high-7,ship?col:t.stone);
        portal(a,col,'square',15);
        for(const s of [-1,1]){
            ring(a,s*75,-20,9,ink,tomato);ring(a,s*75,-20,6,ivory,navy);lantern(a,s*26,-28);
        }
    }
    function walledGarden(a,p,wall,col,v){
        const r=rng(p.id);
        for(let i=0;i<7;i++){
            const u=i*31-96;
            if(i%3)palm(a,u,-30,.91+r()*.25);
            else tree(a,u,-24,i,1.12,true);
        }
        face(a,-122,-44,244,44,wall,true,v);cornice(a,-126,-47,252,wall);
        for(const s of [-1,1]){
            foliage(a,s*74,-50,19,74,true);
            for(let j=0;j<3;j++)planter(a,s*(49+j*28),0,j%2?col:clay,j!==1);
            trim(a,s*31-7,-65,14,66,col);lantern(a,s*31,-71);
        }
        cornice(a,-40,-70,80,col);portal(a,col,'point');
        pennant(a,-107,-90,214,col,17);
    }
    function tower(a,p,wall,col,v,ch,lit){
        if(ch===4||/pigeon/i.test(p.name)){
            for(let j=-2;j<=2;j++)pigeon(a,j*46,-3,99+(j%2===0?0:27),shade(wall,j*.07));
            face(a,-32,-69,64,66,wall);cornice(a,-37,-72,74,col);
        }else{
            face(a,-119,-64,238,64,wall,true);cornice(a,-124,-67,248,wall);
            for(let s of [-1,1]){
                windowBay(a,s*85,-16,col,lit,'shutters');mast(a,s*95,-60,47,col);
            }
            face(a,-42,-128,84,128,wall,true,v);cornice(a,-47,-132,94,wall);
            band(a,-41,-80,82,col);
            trim(a,-53,-136,106,34,col);trim(a,-46,-132,92,26,lit?gold:blue);
            for(let j=0;j<7;j++)a.r(-42+13*j,-129,7,19,lit?ivory:mint).vl(-43+13*j,-131,23,ink);
            cornice(a,-58,-141,116,wall);cornice(a,-56,-106,112,col);
            a.vl(-19,-165,26,ink).vl(-21,-164,25,ink).hl(-29,-159,18,ink).px(-20,-165,tomato);
            ring(a,14,-146,11,ink,cream);a.vl(14,-149,10,wine).hl(11,-149,7,wine);
        }
        portal(a,col,'arch',15);
        for(let s of [-1,1]){lantern(a,s*28,-37);amphora(a,s*68,0,col);}
    }
    function civic(a,p,wall,col,lit,v,paint){
        const palace=p.kind==='palace',archive=p.kind==='archive',hotel=p.kind==='hotel';
        const h=palace?144:archive?110:132;
        face(a,-120,-h+24,240,h-24,wall,archive||palace,v);
        for(const s of [-1,1]){
            const x=s*84;
            face(a,x-38,-h+8,76,h-8,wall,archive,v);
            cornice(a,x-42,-h+4,84,wall);
            if(palace)tileDome(a,x,-h+10,24,col);
            if(hotel)canopy(a,x-37,-62,74,col);
            for(let j of [-1,1]){
                windowBay(a,x+j*15,-16,col,lit,hotel?'square':'arch',9,20);
                windowBay(a,x+j*15,-68,col,lit,archive?'square':'point',9,archive?13:21);
            }
            if(!hotel)band(a,x-37,-63,74,col);
            else{
                bars(a,x-34,-82,68,10,wine);foliage(a,x,-74,8,46,true);
            }
            planter(a,x+s*24,-1,col);
        }
        face(a,-52,-h,104,h,wall,true,v);
        if(archive||palace){
            a.poly([[-64,-h+4],[0,-h-31],[64,-h+4]],ink).poly([[-60,-h+2],[0,-h-29],[60,-h+2]],wall)
                .poly([[-43,-h-1],[0,-h-21],[43,-h-1]],col).hl(-40,-h+1,80,gold);
            wing(a,0,-h-5,.54,paint);
            for(const s of [-1,1])column(a,s*40,0,h-8,8,wall,col);
        }
        cornice(a,-57,-h+2,114,wall);
        if(!palace&&!archive){canopy(a,-36,-80,72,col);mast(a,0,-h,35,col);}
        else band(a,-31,-h+16,62,col);
        if(!archive)for(const x of [-20,0,20])windowBay(a,x,-85,col,lit,'arch',6,12);
        else ring(a,0,-73,12,col,cream);
        portal(a,col,archive?'square':'arch',17);
        for(const s of [-1,1])lantern(a,s*31,-34);
    }
    function van(a,x,y,col){
        a.ell(x+2,y,36,6,umbra).r(x-23,y-40,47,35,ink).r(x-27,y-36,55,26,ink)
            .r(x-24,y-37,49,28,ivory).r(x-27,y-24,54,14,col)
            .r(x-22,y-34,44,15,ink).r(x-21,y-33,42,12,blue)
            .poly([[x-18,y-33],[x-4,y-33],[x-14,y-21],[x-21,y-21]],mint).vl(x,y-34,15,ink)
            .hl(x-27,y-16,54,cream).r(x-25,y-8,50,4,navy).hl(x-22,y-8,43,paper)
            .r(x-9,y-14,18,5,ink).hl(x-7,y-12,13,cream);
        for(let s of [-1,1])a.r(x+s*18-4,y-6,9,7,ink).r(x+s*18-3,y-14,7,4,butter)
            .r(x+s*26-2,y-29,5,7,ink);
    }
    function station(a,p,wall,col,v,lit,ch){
        const rail=/rail|station|train/i.test(p.name),bus=ch!==9&&!rail;
        face(a,-122,-69,244,69,wall,true);
        if(rail){
            for(let j=-4;j<=4;j++)windowBay(a,j*24,-15,col,lit,'square',9,22);
            cornice(a,-125,-77,250,col);
        }else{
            for(const s of [-1,1]){
                const u=s*81;
                a.r(u-37,-61,74,54,plum);bars(a,u-30,-57,60,14,navy);
                for(const x of [-32,32])column(a,u+x,1,65,5,wall,col,true);
            }
            canopy(a,-127,-83,254,col,15);
            if(bus)van(a,80,-2,scarlet);
            else{wheel(a,84,-17,15,.2,8);a.r(60,-35,53,7,cedar).hl(61,-35,52,cream);canopy(a,59,-49,52,navy,9);}
            crate(a,-89,-3,34,26);crate(a,-115,-2);crate(a,-81,-27);amphora(a,-50,-3,col);
        }
        face(a,-41,-116,82,116,wall,true);
        cornice(a,-47,-118,94,col);band(a,-40,-71,80,col);
        ring(a,0,-90,17,ink,brass);ring(a,0,-87,14,ink,ivory);
        for(let i=0;i<12;i++){const [u,z]=arc(0,-87,10,PI*i/6);a.r(u-1,z-1,2,2,ink);}
        a.vl(0,-97,11,wine).line(0,-87,6,-82,ink);mast(a,-25,-115,31,col);
        portal(a,col,'square');
        for(const s of [-1,1])lantern(a,s*33,-29);
        if(rail){a.r(-38,-122,13,8,wood).r(25,-122,13,8,wood);}
    }
    function camp(a,p,col,cloth,v,ch){
        const canvas=v%2?cream:'#f2d39b';
        const elevated=/balloon/i.test(p.name);
        if(elevated){
            const u=56;
            for(const f of [-1,1])a.line(u+f*14,-62,u+f*43,-127,ink);
            balloon(a,u,-122,4.12,1);
        }
        if(ch===14){flood(a,-99,-33);flood(a,98,-44);}
        for(const s of [-1,1]){
            const u=s*101;
            trim(a,u-3,-86,6,85,wood);
            a.line(u,-83,u+s*28,-2,ink).line(u,-83,u-s*32,-3,cream);
            mast(a,u,-80,25,col);
        }
        a.poly([[-99,0],[-83,-77],[0,-112],[83,-77],[99,0]],ink)
            .poly([[-97,-3],[-81,-75],[0,-110],[81,-75],[97,-3]],shade(canvas,-.24))
            .poly([[-88,-63],[0,-110],[88,-63],[92,-31],[-91,-31]],canvas)
            .poly([[0,-99],[-65,-3],[65,-3]],shade(canvas,-.43))
            .poly([[-52,-3],[0,-91],[52,-3]],canvas)
            .poly([[0,-80],[-44,-2],[44,-2]],ink)
            .poly([[0,-72],[-34,-1],[34,-1]],plum)
            .line(-96,-51,-2,-107,ivory).line(-96,-49,-3,-105,glow)
            .line(0,-93,52,-7,cream).line(-92,-31,-32,-31,cloth).line(92,-31,32,-31,cloth);
        stripedRoll(a,-18,-3,36,11,col);
        for(const x of [-53,53])lantern(a,x,-48);
        crate(a,-111,-4,32,23);crate(a,-90,-2,22,17);amphora(a,-93,-26,col);
        crate(a,84,-5,27,21);amphora(a,71,-1);amphora(a,94,-22,col);
        if(p.id==='blind')stalks(a,-68,3,23,rng(88));
        if(ch===14)for(let i=0;i<3;i++)lantern(a,76+i*12,-34);
    }
    function workshop(a,p,wall,col,lit,v,cloth,ch){
        const pump=/wheel|pump|mill/i.test(p.name);
        face(a,-120,-87,240,87,wall,true,v);
        for(const s of [-1,1]){
            const u=s*78;
            trim(a,u-33,-77,66,65,col);a.r(u-29,-71,58,66,plum);
            bars(a,u-28,-68,56,18,lit?gold:blue);
            for(let j=0;j<4;j++)a.r(u-28+j*15,-45,7,23,wine);
            a.r(u-29,-26,58,5,brass).hl(u-29,-26,58,cream);
            trim(a,u-34,-19,68,19,cedar);
        }
        if(/potter|kiln/i.test(p.name)){
            for(let j=0;j<5;j++)amphora(a,-107+j*15,-22,j%2?blue:ochre,1.1);
        }else{crate(a,-103,-17,27,17);crate(a,-79,-18);amphora(a,-91,-33,cloth);}
        a.r(-112,-129,25,42,ink).r(-111,-127,23,40,clay);brick(a,-108,-126,19,37,wine,v,14);cornice(a,-115,-132,31,ochre);
        for(let j=0;j<3;j++)a.poly([[-120+j*80,-83],[-50+j*80,-113],[-43+j*80,-113],[-43+j*80,-85]],navy)
            .r(-57+j*80,-104,12,14,lit?butter:mint).hl(-109+j*80,-88,66,ivory);
        cornice(a,-126,-90,252,col);
        face(a,-36,-80,72,80,wall,true);portal(a,col,'square',18);
        if(pump){
            a.r(43,-16,78,15,blue).hl(54,-8,64,aqua).r(48,-41,68,5,wood).hl(49,-41,65,cream);
            for(const u of [48,109])trim(a,u,-55,5,54,cedar);
        }else{
            for(let j=0;j<3;j++)wheel(a,60+j*20,-35,7+j,.3,7);
            crate(a,93,-1);amphora(a,58,-1,col);
        }
        for(const s of [-1,1])lantern(a,s*31,-39);
    }
    function courtyard(a,p,wall,col,lit,v,cloth,ch){
        const stacked=p.kind==='town'||v%4===0;
        const nubia=ch===11||ch===12;
        const adobe=ch===6||ch===7;
        const high=stacked?128:108;
        const claywall=adobe?shade(wall,-.1):wall;
        const houseRoof=nubia?col:wall;
        for(let s of [-1,1]){
            const x=s*77,h=s===1&&v%2?high-28:high;
            if(nubia)tileDome(a,x,-h,31,s===1?cloth:col);
            face(a,x-43,-h,86,h,claywall,adobe||v%3===0);
            if(adobe){
                for(let j=0;j<6;j++)a.r(x-39+j*14,-h-7,8,8,claywall).hl(x-39+j*14,-h-7,8,cream);
            }
            cornice(a,x-47,-h-2,94,houseRoof);
            if(stacked){
                for(let j of [-1,1])windowBay(a,x+j*19,-69,col,lit,'shutters',8,12);
                a.r(x-41,-62,82,10,shadow);bars(a,x-39,-71,79,12,col);cornice(a,x-42,-60,84,col);
                if(v%2===0)foliage(a,x,-67,11,54,true);
            }else band(a,x-41,-h+13,82,col);
            if(nubia){
                for(let j=0;j<4;j++)gem(a,x-29+j*19,-14,8,10,j%2?col:cloth);
            }
            windowBay(a,x,-23,col,lit,adobe?'square':nubia?'arab':'shutters',13,18);
            if(s===-1||v%3)planter(a,x+24*s,-1,cloth);else amphora(a,x+24*s,-1,col,1.5);
        }
        face(a,-42,-high+13,84,high-13,wall,adobe);cornice(a,-46,-high+8,92,col);
        if(stacked)windowBay(a,0,-75,col,lit,'arch',13,16);else band(a,-39,-86,78,col);
        if(v%3===0||p.id==='gate'){
            face(a,-27,-high-12,54,22,col);
            for(let j=0;j<4;j++)a.r(-20+j*11,-high-9,7,12,cream);
            mast(a,0,-high-6,39,cloth);
        }
        portal(a,col,nubia?'point':'arch',17);
        if(!adobe)canopy(a,-38,-70,76,v%2?cloth:col,10);
        for(let s of [-1,1])lantern(a,s*32,-40);
        if(!nubia&&!adobe&&(v%2===1||p.id==='gate'))pennant(a,-109,-high+5,215,col,23);
        if(p.id==='gate'&&ch===4){
            for(const s of [-1,1])obelisk(a,s*105,0,85,'#bf7151',3);
        }
    }
    function marketplace(a,p,wall,col,lit,v,cloth){
        face(a,-119,-86,238,86,wall,true);cornice(a,-124,-89,248,wall);
        for(let s of [-1,1]){
            const u=s*76;
            bars(a,u-34,-74,68,51,plum);
            fruitStand(a,u,0,{paint:col,cloth:s===1?cloth:col},v%3);
            if(s===1)crate(a,100,3,21,15);else planter(a,-112,-2,cloth);
        }
        face(a,-34,-111,68,110,wall);cornice(a,-39,-114,78,wall);
        band(a,-31,-94,62,col);portal(a,col,'arch');canopy(a,-35,-77,70,cloth);
        for(let s of [-1,1])lantern(a,s*30,-30);
        pennant(a,-118,-90,236,cloth,18);
    }
    // Field landmarks painted at local scale. These correspond to places in the
    // journal, including the rooms that can only be reached by survey launch.
    function sakia(a,x,y,r,t){
        // A rim with empty space between the spokes. Raised pots spill water
        // over the left side and empty back into the feeder channel.
        for(let j=0;j<32;j++){
            const v=t+j*PI/16;
            for(let k=-3;k<=3;k++)a.line(...arc(x,y,r+k,v),...arc(x,y,r+k,v+PI/16),
                abs(k)===3?ink:k===2?gold:k===-2?ochre:cedar);
            if(j%2)continue;
            const [u,z]=arc(x,y,r,v);
            a.line(x,y,u,z,ink).line(x-1,y,u-1,z,brass).line(x,y-1,u,z-1,paper);
            trim(a,u-3,z-3,8,9,cedar);a.hl(u-3,z-3,7,gold).hl(u-2,z+2,6,brass);
            if(sin(v)>0||cos(v)>0)a.hl(u-2,z-2,6,mint);
            if(sin(v)<-.2&&cos(v)<-.55){
                const drip=F((t*55+j*9)%39);
                a.vl(u-3,z+4,9,mint).vl(u-4,z+4,4,aqua).vl(u-2,z+drip+9,3,aqua);
            }
        }
        ring(a,x,y,10,ink,brass);ring(a,x,y,7,cedar,gold);ring(a,x,y,4,wood,ink);
    }
    function oasis(a,p,wall,col){
        const mill=p.id==='wheel';
        for(let j=-2;j<=2;j++){
            const u=j*48;
            if(j%2)palm(a,u,-37,j===-1?1.33:1.12);
            else tree(a,u,-24,j+3,1.16,true);
        }
        face(a,-120,-62,240,48,wall,true,1);
        for(const s of [-1,1]){
            const u=s*74;
            a.ell(u,-19,57,26,ink).ell(u,-20,56,25,shade(wall,-.26)).ell(u,-23,56,23,wall)
                .ell(u,-23,48,19,ivory).ell(u,-22,47,18,blue).ell(u,-19,43,15,teal).ell(u,-18,30,10,mint);
            for(let i=0;i<26;i++){
                const v=i*PI/13;
                a.line(u+R(cos(v)*49),-23+R(sin(v)*19),u+R(cos(v)*56),-23+R(sin(v)*23),dry);
            }
            for(let j=0;j<12;j++){
                const x=u+F(hash2(j,s)*54)-27,y=-31+F(hash2(s,j)*20);
                a.hl(x,y,10,aqua).hl(x-4,y+2,4,glow);
            }
            stalks(a,s*106,-1,10,rng(s+6));amphora(a,s*37,-12,col);
        }
        face(a,-32,-74,64,74,wall,true);
        cornice(a,-37,-80,74,col);portal(a,col,'point',15);
        for(const s of [-1,1])lantern(a,s*25,-31);
        if(mill){
            for(const u of [54,104])trim(a,u-4,-110,9,78,wood);
            trim(a,42,-76,74,9,cedar);
        }else pennant(a,-94,-88,188,clay);
    }
    function bones(a,x,y,k){
        const g=a.g;g.save();g.translate(x,y);g.scale(k,k);
        for(let i=0;i<18;i++){
            const x=i*10,y=F(i*i/14);
            if(i>2&&i<13){
                const z=F(22*sin((13-i)*.27)+3);
                const hull=[[x,y],[x-6,y-8],[x-7,y-z],[x,y-z-6],[x-4,y-z],[x-3,y-10],[x+3,y]];
                a.poly(hull.map(([u,v])=>[u,v+1]),shade(ochre,-.25)).poly(hull,ivory);
            }
            trim(a,x,y,10,7,paper);a.r(x+2,y-3,6,7,ivory).hl(x+3,y-3,5,cream);
        }
        a.poly([[0,-6],[-16,-6],[-42,11],[-4,11],[2,7]],ivory)
            .poly([[-3,5],[-42,11],[0,11]],ochre).ell(-12,0,4,3,wood).hl(-15,1,4,clay);
        g.restore();
    }
    function crocodile(a,x,y,k){
        const g=a.g;g.save();g.translate(x,y);g.scale(k,k);
        a.ell(0,1,62,5,shadow);
        for(let j=0;j<2;j++){
            const tint=j?'#517450':ink,v=2-j;
            a.poly([[-64,-7+v],[-39,-9+v],[-34,-15+v],[-20,-13+v],[-11,-17+v],[18,-15+v],
                [49,-8+v],[66,-10+v],[49,-5+v],[21,-4+v],[-13,-1+v],[-62,-3+v]],tint);
        }
        for(let i=-10;i<38;i+=5){
            const y=F((i+10)**2*.003);
            a.r(i,-18+y,3,3,ink).hl(i,-18+y,2,pea).r(i,-15+y,4,3,green).hl(i+1,-15+y,3,pea)
                .hl(i+1,-11+y,3,green).hl(i-1,-8+y,3,pea);
        }
        for(let x of [-14,19])a.poly([[x,-10],[x-6,-6],[x-5,0],[x-13,1],[x-6,3],[x+1,1],[x+4,-5]],green).hl(x-6,-5,3,sprout);
        a.ell(-33,-13,4,3,ink).hl(-35,-13,4,gold).px(-33,-13,ink).hl(-62,-6,30,ink).hl(-62,-8,4,ink);
        for(let i=-59;i<-35;i+=4)a.vl(i,-6,2,ivory);
        g.restore();
    }
    function sphinx(a,wall,col){
        // En face, the front paws form a corridor down to the survey door.
        const tint=shade(wall,.26),warm=shade(wall,-.19);
        pyramid(a,-35,-53,101,warm,tint);
        for(let s of [-1,1]){
            const x=75*s;
            face(a,x-43,-62,86,64,warm,true);
            flood(a,s*110,-60);a.poly([[s*101,-96],[s*38,-129],[s*61,-63]],'#fffba747');
            a.ell(x,-13,31,15,warm).ell(x,-16,31,15,wall);
            for(let j=-1;j<=1;j++)a.ell(x+17*j,-8,9,7,tint).vl(x+17*j+8,-12,8,warm);
        }
        a.poly([[-78,-47],[-61,-110],[-44,-155],[-21,-172],[23,-172],[46,-155],[61,-110],[78,-47]],ink)
            .poly([[-75,-49],[-59,-110],[-43,-155],[-21,-170],[22,-170],[45,-154],[59,-110],[75,-49]],warm)
            .poly([[-74,-49],[-55,-110],[-43,-153],[-20,-168],[21,-168],[45,-153],[59,-110],[65,-49]],wall);
        for(let s of [-1,1]){
            for(let j=0;j<11;j++){
                const y=-130+7*j;
                a.line(s*28,y,s*(47+j*2),y+3,dry).line(s*29,y-1,s*(48+j*2),y+2,glow);
            }
            a.ell(s*40,-105,7,15,warm).ell(s*39,-107,6,11,tint).ell(s*37,-105,4,10,warm);
        }
        a.poly([[-37,-135],[-12,-147],[31,-137],[37,-117],[25,-82],[12,-70],[-16,-70],[-29,-83]],warm)
            .poly([[-36,-135],[-12,-147],[28,-136],[32,-115],[22,-83],[8,-73],[-16,-72],[-26,-84]],tint);
        for(const s of [-1,1]){
            const x=s*16;
            a.line(x-s*9,-121,x+s*13,-124,warm).line(x-s*8,-122,x+s*12,-125,warm)
                .ell(x,-116,10,4,warm).ell(x,-115,8,3,wall).hl(x-8,-116,16,wood).hl(x-7,-112,14,ivory);
        }
        a.poly([[-5,-117],[5,-118],[9,-102],[4,-96],[-9,-96]],wall)
            .poly([[-10,-100],[6,-104],[9,-99],[3,-96],[-9,-97]],warm).hl(-6,-101,9,cream)
            .hl(-13,-88,26,wood).hl(-10,-86,20,wall).hl(-9,-84,18,cream);
        face(a,-38,-59,76,59,wall,true);portal(a,col,'rock');cornice(a,-44,-64,88,tint);
        for(let s of [-1,1])lantern(a,s*31,-28);
    }
    function drowned(ch,p){
        return ch===11&&p.id==='deep'||ch===12&&['school','chapel','hill'].includes(p.id);
    }
    function diveSite(a,p,wall,col,v,ch){
        for(let j=0;j<11;j++){
            const u=j*21-105;
            slab(a,u,-32,23,31+F(hash2(j+5,v)*55),shade(wall,-.07),u);
        }
        a.ell(0,-21,135,31,ink).ell(0,-22,134,30,blue).ell(-3,-18,126,24,teal);
        for(let j=0;j<55;j++){
            const x=F(hash2(j,v)*209)-108,y=-35+F(hash2(v,j)*35);
            a.hl(x,y,6+F(hash2(x,y)*14),j%2?mint:'#12425072');
        }
        for(let j=0;j<9;j++)trim(a,-33,-47+j*6,67,7,cedar);
        for(const s of [-1,1]){
            const u=s*110;
            trim(a,u-4,-86,8,78,wood);mast(a,u,-72,37,tomato);lantern(a,u,-60);
            ring(a,u,-43,12,ink,tomato);ring(a,u,-43,8,ivory,teal);
            a.line(u,-63,0,-90,ink).line(u,-62,0,-89,gold);
            stalks(a,u+9*s,-16,9,rng(34));
            if(ch===11||p.id==='chapel')column(a,s*68,-25,90,13,wall,col);
            else{
                face(a,s*66-23,-86,46,63,wall,true);
                arch(a,s*66,-22,15,24,navy);
            }
        }
        face(a,-41,-92,82,61,wall,true);cornice(a,-47,-94,94,col);
        arch(a,0,-30,24,25,ink);arch(a,0,-30,21,24,navy);arch(a,0,-30,18,19,blue);
        for(let j=0;j<4;j++)a.hl(-19,-39+j*3,38,j%2?mint:teal);
        a.r(-30,-44,8,37,wood).r(22,-44,8,37,wood);
        for(let s of [-1,1])lantern(a,s*27,-47);
        gem(a,0,-79,7,7,gold);gem(a,0,-79,5,5,blue);
    }
    function submergedWall(a,p,s){
        const {v,wall,col}=s,school=p.id==='school';
        const base=school?'#539e9d':'#336c8d',r=rng('dive'+v);
        a.r(13,9,455,90,'#113953');
        for(let j=0;j<74;j++){
            const x=F(r()*452)+15,y=F(r()*82)+12;
            a.hl(x,y,3+F(4*r()),'#55fff353');
        }
        for(let j=0;j<7;j++){
            const x=49+j*63;
            if(school){
                face(a,x-31,20,62,78,base,true,v+j);
                bars(a,x-19,27,38,49,navy);a.r(x-19,60,38,17,'#0f5b6291');
            }else{
                column(a,x,97,83,11,base,mint);
                for(let k=0;k<2;k++)glyphs(a,x-7,42+14*k,1,cream,15,v+j);
            }
            stalks(a,x-10,98,11,r);
        }
        cornice(a,13,9,455,base);
        if(school){
            trim(a,179,30,122,57,wood);trim(a,182,33,116,51,green);
            for(let j=0;j<4;j++)glyphs(a,191,37+10*j,10,mint,10,j);
        }else if(p.id==='deep'){
            for(let j=0;j<4;j++){ring(a,145+j*61,54,19,brass,mint);ring(a,145+j*61,54,15,paper,teal);}
        }else{
            face(a,184,15,111,80,base,true);wing(a,240,40,.83,teal);glyphs(a,202,70,6,aqua);
        }
        a.hl(13,99,456,mint);
    }
    function bubbles(a,x,y,t,h){
        for(let j=0;j<12;j++){
            const v=F((t*15+j*7)%h),u=x+F(88*sin(j*42)+5*cos(t+j));
            if(j%3)a.px(u,y-v,aqua);
            else a.ell(u,y-v,2,2,'#99fffbc4').ell(u,y-v,1,1,teal).px(u-1,y-v-1,ivory);
        }
    }

    // The river detour has the same chapter number but different scenery and quays.
    const landscape=c=>c.ch===13&&c.f?.ch13_bypass?11:c.ch;
    function style(c,p){
        const q=pigments(landscape(c)),v=(p.i*7+c.ch*5)%23;
        const swatch=[q.paint,q.cloth,jade,'#345986',wine,'#386d54',clay];
        const col=swatch[v%7],cloth=swatch[(v+3)%7],wall=shade(q.stone,[.08,-.04,.24,.00,.14][v%5]);
        return {v,col,wall,cloth};
    }
    function facade(a,p,t,theme,lit){
        const {v,col,wall,cloth}=theme,ch=t.ch;
        a.g.translate(178,201);
        a.poly([[-119,-11],[118,-92],[153,-66],[153,8],[125,15],[-95,15]],shadow)
            .r(-119,-12,247,21,shadow).hl(-120,1,244,ink);
        if(ch===14&&p.i>=4)return deepFacade(a,p,wall);
        if(ch===14){
            if(p.i===1)return sphinx(a,wall,col);
            if(p.i===2){camp(a,p,col,cloth,v,ch);van(a,-77,0,jade);return;}
            if(p.i===3){
                for(let k of [-1,1]){
                    trim(a,k*84-7,-165,14,154,navy);
                    a.line(k*84,-160,0,-84,ink).line(k*84,-158,0,-82,cream);
                }
                trim(a,-95,-174,190,11,ochre);
                for(let k=-3;k<=3;k++)a.vl(k*12,-163,73,ink);
                workshop(a,p,wall,col,lit,v,cloth,ch);return;
            }
            flood(a,-75,-82);flood(a,75,-82);station(a,p,wall,col,v,lit,ch);return;
        }
        if(drowned(ch,p))return diveSite(a,p,wall,col,v,ch);
        if(p.id==='spring'||p.id==='wheel')return oasis(a,p,wall,col);
        if(ch===6&&p.id==='mushroom'){
            chalk(a,-69,-10,1.66);chalk(a,64,-14,2.94);
            for(let j=0;j<7;j++)slab(a,j*31-90,-7,22,26+F(hash2(j,v)*16),ivory,j);
            face(a,-31,-55,62,55,wall,true);portal(a,col,'rock');canopy(a,-38,-68,76,cloth,11);
            mast(a,-68,-10,73,tomato);crate(a,-97,1,26,19);flood(a,99,-21);
            for(let s of [-1,1])lantern(a,s*28,-21);return;
        }
        if(ch===5&&p.id==='hawara')pyramid(a,0,-74,116,cedar,ochre);
        if(ch===5&&p.id==='camp'){
            camp(a,p,col,cloth,v,ch);bones(a,-85,-10,.57);return;
        }
        if(ch===10&&p.id==='kom'){
            civic(a,p,wall,col,lit,v,t.paint);
            for(let s of [-1,1]){
                a.g.save();a.g.translate(76*s,-7);a.g.scale(s,1);
                trim(a,-40,-7,80,12,wood);crocodile(a,0,-8,.64);a.g.restore();
            }
            return;
        }
        if(ch===13&&p.id==='end')return station(a,p,wall,col,v,lit,ch);
        if(ch===13&&p.id==='summit'){
            peaks(a,-143,-20,234,148,13,rng(191),'#824459','#e99173');
            for(let j=0;j<10;j++)trim(a,-88+j*4,-j*6-6,176-j*8,8,shade(wall,-j*.02));
            domeShrine(a,112,wall,col,lit,v);return;
        }
        if(ch===12&&p.id==='cliff'){temple(a,{...p,id:'simbel'},wall,col,v);return;}
        if(/Deir el-Bahari/.test(p.name))temple(a,p,wall,col,v);
        else switch(p.kind){
        case 'temple':case 'palace':temple(a,p,wall,col,v);break;
        case 'cave':case 'tomb':chamber(a,p,wall,col,v,ch);break;
        case 'ruin':ruin(a,p,wall,col,v,ch);break;
        case 'boat':case 'port':boatFront(a,t,p,col,v,ch);break;
        case 'camp':camp(a,p,col,cloth,v,ch);break;
        case 'garden':walledGarden(a,p,wall,col,v);break;
        case 'tower':tower(a,p,wall,col,v,ch,lit);break;
        case 'shrine':domeShrine(a,126,wall,col,lit,v);break;
        case 'market':marketplace(a,p,wall,col,lit,v,cloth);break;
        case 'archive':case 'hotel':civic(a,p,wall,col,lit,v,t.paint);break;
        case 'station':station(a,p,wall,col,v,lit,ch);break;
        case 'workshop':workshop(a,p,wall,col,lit,v,cloth,ch);break;
        default:courtyard(a,p,wall,col,lit,v,cloth,ch);
        }
    }
    // The artist receives drawing primitives and local geometry only.
    const kit={face,cornice,windowBay,portal,canopy,band,arch,lantern,wing,slab,brick,glyphs,crate,planter,column,trim,amphora,ring,gem,mast,wheel,foliage,sail,king,obelisk,tablet:scroll};
    function building(g,c,p,cx,cy){
        const d=plan(c),t=timer(c),x=R(p.x-cx),y=R(p.y-cy),lit=night(c),a=pa(g);
        let entry=d.buildings.get(p.id);
        if(!entry||entry.lit!==lit){
            const [img,f]=mk(356,229),colours=style(c,p);
            const front=()=>facade(pa(f),p,d.p,colours,lit);
            if(typeof VoyageCraft==='undefined')front();
            else VoyageCraft.house(f,c,p,lit,colours,kit,front);
            entry={img,lit};d.buildings.set(p.id,entry);
        }
        g.save();

        if(typeof VoyageCraft!=='undefined')VoyageCraft.approach(g,c,p,x,y);
        DepthFX.facade(g,c,p,entry.img,x,y);
        if(typeof Glass!=='undefined'&&['workshop','market','station','archive','hotel','tower','house','shrine','garden'].includes(p.kind)
            &&c.ch!==14&&!drowned(c.ch,p))Glass.depth(g,entry.img,x-178,y-201,201);
        g.drawImage(DepthFX.material(entry.img),x-178,y-201);
        if(typeof Glass!=='undefined') Glass.windows(g,entry.img,x-178,y-201,c.x-p.x,t,hour(c),R(p.x));
        if(typeof VoyageCraft!=='undefined')VoyageCraft.work(g,c,p,x,y,t,lit);
        if(c.ch===5&&p.id==='wheel')sakia(a,x+78,y-69,42,-t*.36);
        if(c.ch===14&&p.i===3)wheel(a,x,y-144,18,-t*.37,8);
        if(drowned(c.ch,p))bubbles(a,x,y-4,t,24);
        if(c.ch===14&&p.i>=4){
            if([4,5,12].includes(p.i))wheel(a,x,y-94,25,t*.32,10);
            if(p.i===7||p.i===13){
                for(let s of [-1,1])halo(a,x+33*s,y-55,1.26+.1*sin(t),'#4ce9f4');
            }
        }else if(p.kind==='workshop'&&c.ch!==14){
            if(/pump|wheel|mill/i.test(p.name))wheel(a,x+82,y-37,30,t*.49,12);
            for(let j=0;j<3;j++){
                const u=(t*.4+j/3)%1;
                a.ell(x-99+R(sin(t+j)*5+8*u),y-134-R(u*39),3+F(u*9),5+F(u*4),'#eee2ce52');
            }
        }
        if(p.kind==='tower'&&c.ch===4){
            for(let i=0;i<3;i++){
                const u=x+R(sin(t*.37+i*.84)*100),v=y-125-R(12*sin(t*.97+i));
                const k=R(4*cos(t*7+i));a.line(u-6,v+k,u,v,ivory).line(u,v,u+6,v+k,ivory);
            }
        }
        if(c.ch===4&&c.f?.ch4_flood&&['pump','well'].includes(p.id)){
            for(let j=0;j<16;j++)a.ell(x-106+14*j,y-4,19,9,'#287f9faf').hl(x-117+14*j,y-6+R(2*cos(t+j)),12,aqua);
            a.line(x-50,y-15,x+57,y-6,scarlet).line(x-50,y-13,x+57,y-4,tomato);
        }
        g.restore();
    }
    function atmosphere(g,c,cx,cy,w,h){
        const d=plan(c),a=pa(g),t=timer(c),hr=hour(c);
        const late=night(c),amber=hr<7||hr>=17;
        const top=max(0,216-cy);
        if(late||amber){
            if(c.ch!==14||!c.f?.descended)a.r(0,top,w,h-top,late?'#0c255562':'#fa6d382d');
            for(const p of c.places){
                const x=R(p.x-cx),y=R(p.y-cy);
                if(x< -140||x>w+135||y< -46||y>h+165)continue;
                if(late&&typeof Glass!=='undefined'&&!(c.y<p.y-110&&abs(c.x-p.x)<156)){
                    const entry=d.buildings.get(p.id);
                    if(entry)Glass.light(g,entry.img,x-178,y-201);
                }
                a.ell(x,y+1,43,13,'#ffbc572f').ell(x,y+1,29,8,'#ffbc5733');
                for(const s of [-1,1]){const u=x+s*30;halo(a,u,y-33,1.04+.06*sin(t*2+s));a.r(u-1,y-35,3,5,ivory);}
            }
        }
        if(c.ch===6||landscape(c)===13||c.ch===14){
            for(let i=0;i<21;i++){
                const x=R((hash2(i,2)*w+t*(5+i%12)-cx*.78+w*9)%w),y=R((hash2(12,i)*h+t*(3+i%3)-cy*.54+h*12)%h);
                a.hl(x,y,1+(i%3),'#fff3b798');
            }
        }else if(c.ch===4||c.ch===7||landscape(c)===11){
            for(let i=0;i<8;i++){
                const x=R(((i*137+t*22-cx+w*21)%w)+5*sin(i+t)),y=R((i*37+t*5-cy+h*24)%h+6*sin(i+t*.95));
                if(late){a.ell(x,y,4,4,'#e4f68833').r(x,y,2,2,butter);}
                else if(i%3===0){const v=1+R(2*abs(sin(t*10)));a.vl(x,y,4,green).hl(x-v,y,2*v+1,ivory).hl(x-v,y+2,2*v+1,paper);}
            }
        }
    }
    // INSIDE
    // Interiors. Only the two work surfaces take up playable floor. Outriggers,
    // displays and fixed seating sit behind the skirting board at the back.
    function textile(a,x,y,w,h,col,trimCol,symbol){
        a.r(x-2,y-2,w+4,h+6,shadow);
        for(let j=2;j<w-2;j+=5)a.vl(x+j,y-3,h+6,j%2?cream:trimCol);
        trim(a,x,y,w,h,col);
        a.r(x+4,y+4,w-8,h-8,trimCol).r(x+6,y+6,w-12,h-12,col)
            .r(x+11,y+11,w-22,h-22,trimCol).r(x+12,y+12,w-24,h-24,shade(col,-.14));
        for(let j=10;j<w-6;j+=9){gem(a,x+j,y+9,3,2,cream);gem(a,x+j,y+h-8,3,2,cream);}
        for(let j=16;j<h-12;j+=10){gem(a,x+9,y+j,2,3,cream);gem(a,x+w-9,y+j,2,3,cream);}
        if(h>38&&w>43){
            const u=x+(w>>1),v=y+(h>>1),r=F(min(w-21,h-18)*.48);
            gem(a,u,v,r,r-3,trimCol);gem(a,u,v,r-6,r-7,col);
            if(symbol%3===0)gem(a,u,v,r-11,r-11,trimCol);
            else if(symbol%3===1)ring(a,u,v,max(r-13,6),trimCol,col);
            else{gem(a,u,v,r-6,6,cream);gem(a,u,v,5,r-7,cream);}
            for(const s of [-1,1])for(const t of [-1,1])gem(a,u+s*(w*.5-24),v+t*(h*.5-21),6,5,s*t===1?gold:trimCol);
        }
    }
    function rugRunner(a,x,y,w,h,col,t){
        a.r(x-3,y+4,w+7,h,shadow);trim(a,x,y,w,h,col);
        for(let s=0;s<2;s++)a.r(x+4+s*(w-13),y+1,5,h-2,cream).vl(x+6+s*(w-13),y+1,h-2,col);
        for(let v=y+11;v<y+h;v+=14)for(let s=0;s<2;s++)gem(a,x+15+s*(w-30),v,4,3,t);
    }
    function pile(a,x,y,k,r){
        for(let i=0;i<k;i++){
            const w=13+F(r()*10),col=[cream,blue,wine,scarlet,teal,paper][F(r()*6)];
            a.r(x-F(w/2),y-4,w,4,ink).r(x-F(w/2)+1,y-3,w-2,2,col).hl(x-F(w/2)+2,y-3,w-8,glow);
            y-=4;
        }
    }
    function library(a,x,y,w,h,mode,seed){
        const r=rng('shelves.'+seed);
        a.r(x+5,y+4,w,h,shadow);trim(a,x,y,w,h,cedar);
        const rows=max(1,F(h/22)),height=F((h-5)/rows);
        for(let z=0;z<rows;z++){
            const v=y+4+z*height,H=height-4;
            a.r(x+5,v,w-10,H,plum).hl(x+4,v+H,w-8,paper).hl(x+3,v+H+2,w-8,wine);
            let u=x+7;
            while(u<x+w-12){
                const k=2+F(r()*5),size=max(5,H-1-F(r()*6)),col=[scarlet,paper,jade,ochre,cream,teal,blue,berry,'#765344'][F(r()*9)];
                if((mode==='jars'||mode==='stacks')&&u+14<=x+w-6){
                    if(mode==='jars'||r()>.65){
                        amphora(a,u+6,v+H-1,r()>.3?ochre:paper,.8);
                        if(r()>.55)a.r(u+3,v+H-8,5,4,ivory).hl(u+4,v+H-6,3,clay);
                    }else{
                        for(let i=0;i<2;i++)for(let j=0;j<2;j++)
                            ring(a,u+j*6+2,v+H-i*6-5,3,cream,clay);
                        a.hl(u,v+H-2,12,cream);
                    }
                    u+=15;
                }else if(r()>.77&&u+23<x+w-12){
                    pile(a,u+11,v+H,3,r);u+=23;
                }else{
                    const b=v+H-size;
                    a.r(u,b,k,size,col).hl(u,b+3,k,cream).hl(u,b+size-3,k,dry).vl(u,b,size,shadow);
                    u+=k+1;
                }
            }
            for(let j=1;j<w/76;j++)a.r(x+j*76,v-1,5,H+3,wood).vl(x+1+j*76,v-1,H+3,ochre);
        }
        cornice(a,x-3,y-2,w+6,cedar);
    }
    function bench(a,x,y,w,col,trimCol,seed){
        trim(a,x,y-29,w,31,wood);
        a.r(x+4,y-26,w-8,15,col).r(x+3,y-17,w-6,12,trimCol)
            .hl(x+3,y-15,w-6,cream).hl(x+3,y-8,w-6,dry);
        for(let j=14;j<w-6;j+=19){
            const p=(j+seed)%3===0?col:(j+seed)%2===0?trimCol:berry;
            trim(a,x+j-10,y-27,19,14,p);gem(a,x+j-1,y-20,5,5,cream);gem(a,x+j-1,y-20,3,2,p);
        }
        a.r(x,y-24,6,24,cedar).r(x+w-6,y-24,6,24,cedar).hl(x,y,w,ink);
    }
    function shippingChart(a,x,y,w,h,v){
        trim(a,x-4,y-4,w+8,h+8,wood);trim(a,x,y,w,h,cream);
        const r=rng(v*5);
        let u=x+R(w*.48);
        for(let j=1;j<h-1;j++){
            const t=j/h,n=R(sin(t*8+v)*w*.15+sin(t*13+v)*4);
            u=x+F(w*.45)+n;
            a.hl(u,y+j,4,teal).hl(u+4,y+j,3,'#689765');
            if(j%9===0){
                a.r(u-2,y+j,5,2,scarlet).hl(u+9,y+j,4+F(r()*10),clay)
                    .hl(u+9,y+j+2,2+F(r()*5),brass);
            }
        }
        a.hl(x+4,y+5,w*.18,wood).hl(x+4,y+7,w*.12,clay);
        const cx=x+13,cy=y+h-12;
        ring(a,cx,cy,7,brass,cream);gem(a,cx,cy,2,8,scarlet);gem(a,cx,cy,8,2,navy);
    }
    function hanging(a,x,y,k=1){
        a.vl(x,3,y-14,ink).vl(x+1,3,y-14,brass);
        const g=a.g;g.save();g.translate(x,y);g.scale(k,k);
        gem(a,0,0,11,20,ink);gem(a,0,0,9,18,gold);
        a.r(-8,-10,17,21,wood).r(-7,-9,15,19,tomato).r(-5,-8,11,17,gold).r(-2,-8,5,17,ivory);
        for(let s of [-1,1])a.vl(s*5,-8,17,cedar).hl(-9,s*10,19,brass).hl(-9,s*10+1,19,cream);
        a.vl(0,16,9,ink).ell(0,24,2,2,gold);g.restore();
    }
    function vistaWindow(a,x,y,w,h,ch,k,shutter=false){
        const g=a.g;
        trim(a,x-7,y-5,w+14,h+11,wood);trim(a,x-4,y-3,w+8,h+6,ochre);
        g.drawImage(card(ch),F(k*65%240),0,165,132,x,y,w,h);
        a.r(x+F(w/2)-2,y-1,4,h+3,wood).hl(x,y+R(.35*h),w,wood)
            .vl(x+F(w/2)-1,y, h,glow).hl(x,y+R(.35*h)+1,w,glow);
        if(shutter){
            for(let u of [x-21,x+w+7]){
                trim(a,u,y-2,14,h+7,jade);
                for(let i=0;i<h;i+=5)a.hl(u+2,y+1+i,10,glow);
            }
        }
        cornice(a,x-8,y+h,w+16,cream);
    }
    function curtain(a,x,y,w,h,col){
        for(const s of [-1,1]){
            const u=x+(s<0?0:w),z=u-s*23;
            a.poly([[u,y],[z,y],[u-s*10,y+h*.62],[u-s*16,y+h],[u,y+h]],shade(col,-.34))
                .poly([[u-2*s,y],[z+5*s,y],[u-6*s,y+h*.62],[u-11*s,y+h],[u-2*s,y+h]],col)
                .line(u-6*s,y,u-4*s,y+h-2,glow)
                .hl(s<0?u:u-12,y+h*.62,13,gold);
        }
        a.r(x-4,y-3,w+8,4,wood).hl(x-4,y-2,w+8,cream).ell(x-6,y-1,3,3,brass).ell(x+w+6,y-1,3,3,brass);
    }
    function scrollRack(a,x,y,w,h,stone,col,v){
        face(a,x,y,w,h,stone,true);
        trim(a,x+4,y+5,w-8,h-10,shade(stone,.12));
        band(a,x+7,y+9,w-14,col,paper);
        for(let i=0;i<h-30;i+=10)glyphs(a,x+12,y+21+i,F((w-18)/11),i%20===0?shade(stone,-.42):clay,11,v+i);
    }
    function casting(a,x,y,f){
        const g=a.g,k=shade(f,-.36);
        a.r(x-31,y-6,62,6,wood).hl(x-31,y-6,62,cream).r(x-26,y-12,52,7,navy);
        if(f===teal)animal(a,x,y-12,'ibis',1,paper);
        else if(f===brass)animal(a,x,y-12,'baboon',1.13,ochre);
        else king(a,x,y-12,.64,paper,true);
        for(let s of [-1,1])a.vl(x+s*29,y-73,62,k).vl(x+s*28,y-70,56,glow);
        a.hl(x-34,y-74,69,k).hl(x-33,y-73,66,cream).line(x-23,y-35,x-1,y-67,'#e3fdfe70');
    }
    function roomType(p,ch){
        if(ch===13&&p.id==='end')return 'rail';
        if(ch===14&&p.i===2)return 'canvas';
        if(ch===6&&p.id==='mushroom')return 'canvas';
        if(drowned(ch,p))return 'grotto';
        switch(p.kind){
        case 'temple':case 'ruin':case 'tomb':return 'sanctum';
        case 'cave':return 'grotto';
        case 'archive':case 'palace':return 'library';
        case 'market':return 'market';
        case 'boat':case 'port':return 'ship';
        case 'camp':return 'canvas';
        case 'station':return 'rail';
        case 'shrine':return 'chapel';
        case 'garden':return 'terrace';
        case 'workshop':return 'work';
        case 'tower':return 'lookout';
        default:return 'home';
        }
    }
    function wallPaint(a,c,p,mode,s){
        const {wall,col,cloth,v}=s,ch=landscape(c),alt=v%2;
        const stone=shade(wall,-.12),woodwork=shade(wall,-.5);
        if(ch===14&&p.i>=4)return deepWall(a,c,p,s);
        if(drowned(ch,p))return submergedWall(a,p,s);
        const pale=mode==='home'?shade(wall,.15):wall;
        face(a,9,6,462,91,pale,['sanctum','library','grotto','chapel','tower','work'].includes(mode),v);
        a.r(11,77,458,20,shade(col,-.18)).hl(11,78,458,paper).hl(11,81,458,brass);
        cornice(a,13,7,454,col);band(a,16,17,448,col,shade(wall,.36));
        switch(mode){
        case 'home':
            for(const side of [0,1]){
                const u=72+335*side;
                if(side===alt){
                    textile(a,u-36,30,72,50,cloth,cream,v);bench(a,u-46,96,92,col,cloth,side+v);
                }else{
                    library(a,u-46,27,94,66,ch===7||ch===11?'jars':'volumes',v+side);
                }
            }
            for(let s of [-1,1]){
                const x=240+s*82;
                vistaWindow(a,x-29,31,58,40,ch,4+s*3,true);
                planter(a,x+40*s,98,cloth);
            }
            curtain(a,188,19,104,75,cloth);
            if(p.kind==='hotel'){
                a.r(208,35,64,47,wood).r(211,37,58,43,cedar);
                for(let i=0;i<8;i++){
                    const u=216+i%4*14,v=42+F(i/4)*18;
                    ring(a,u,v,3,gold,wood);a.vl(u,v+2,8,cream).hl(u,v+8,4,gold);
                }
                bench(a,210,98,60,col,cream,3);
            }else{
                textile(a,209,25,62,64,col,cream,v);bench(a,203,97,74,col,cloth,v);
            }
            break;
        case 'terrace':
            a.g.drawImage(card(ch),19,14,442,82);a.r(18,72,444,26,wood);
            for(let j=0;j<7;j++){
                const u=34+F(j*68.5);
                if(j%2===0)column(a,u,98,87,10,wall,col);
                else{tree(a,u,91,j,.93,true);amphora(a,u+24,95,col);}
            }
            pennant(a,32,21,415,cloth);
            for(let s of [-1,1])foliage(a,240+s*124,96,39,168,true);
            break;
        case 'market':
            for(let j=0;j<4;j++){
                const u=71+j*111;
                library(a,u-48,22,96,72,j%2?'jars':'stacks',j+v);
                if((j+v)%2)fruitStand(a,u,99,{paint:col,cloth:j===1?cloth:col},j);
                else{stripedRoll(a,u-21,26,42,58,cloth);amphora(a,u-22,98,brass,1.48);crate(a,u+13,98,28,24);}
            }
            canopy(a,13,9,453,col,15);
            break;
        case 'sanctum':case 'chapel':{
            const shrine=mode==='chapel';
            for(let i=0;i<6;i++){
                const u=i*72+25;
                scrollRack(a,u,18,70,80,stone,col,v+u);
                if(shrine)textile(a,u+8,27,54,49,i%2?cloth:col,cream,v+i);
            }
            for(let x of [38,142,338,442])column(a,x,101,94,12,wall,col);
            for(const side of [-1,1]){
                const u=240+154*side;
                if(shrine)planter(a,u,94,cloth);
                else if(ch===8)animal(a,u,97,'baboon',1.34,stone);
                else if(ch===12&&/Simbel/.test(p.name))king(a,u,95,.82,stone);
                else animal(a,u,97,alt?'ibis':'sphinx',1.29,ivory);
                amphora(a,240+108*side,98,shade(col,.24),1.28);
            }
            a.r(170,18,140,80,navy);band(a,169,20,142,cloth);
            if(shrine){vistaWindow(a,190,38,100,43,ch,v);curtain(a,178,31,124,63,cloth);}
            else{
                wing(a,240,42,1.17,teal);
                for(let j=0;j<3;j++)glyphs(a,187,54+j*12,10,paper,11,v+j);
                trim(a,182,89,116,9,stone);
            }
            break;
        }
        case 'grotto':
            a.r(12,10,456,87,'#202135');
            for(let j=0;j<8;j++){
                const u=j*61+24;
                slab(a,u,95,43,61+F(hash2(j,v+8)*22),woodwork,v+j);
                if(j%3===0)slab(a,u,94,39,29,stone,v+3*j);
            }
            for(const s of [-1,1]){
                const u=240+s*121;
                trim(a,u-7,16,14,83,cedar);
                a.line(u,52,u+s*39,15,wood).line(u+1,54,u+s*40,16,ochre);
                wheel(a,u-s*41,37,23,.56,9);
                trim(a,u+s*43-16,63,32,33,wall);
                lantern(a,u+s*43,53);amphora(a,u+22*s,97,clay,1.2);
            }
            trim(a,12,9,456,10,cedar);scrollRack(a,196,22,88,71,stone,col,v);
            a.r(207,76,66,20,blue).hl(210,79,43,aqua).hl(240,85,24,mint);
            break;
        case 'library':
            for(let j=0;j<5;j++){
                const x=22+87*j;
                if(j!==2)library(a,x,16,87,80,ch===10&&p.id==='kom'?'jars':alt?'volumes':'stacks',j+v);
                else if(alt)shippingChart(a,x+4,19,79,61,v);
                else casting(a,x+45,96,ch===8?brass:ch===10?teal:gold);
            }
            for(const s of [-1,1]){pile(a,240+s*53,97,5,rng(v));amphora(a,240+s*81,98,brass);}
            break;
        case 'work':
            a.r(18,14,443,77,shade(wood,-.36));
            for(let x=23;x<455;x+=15)a.vl(x,15,67,'#99725b');
            for(let j=0;j<5;j++){
                const u=48+j*23;
                a.r(u-2,35,4,27,ochre).r(u-6,32,12,6,j%2?cream:navy).hl(u-5,32,9,ivory);
            }
            if(/potter|mill|clay|kiln/i.test(p.name)){
                library(a,31,15,107,80,'jars',v);library(a,345,15,102,80,'jars',v+1);
                arch(a,240,94,46,28,shade(wall,-.08));arch(a,240,94,37,26,wine);arch(a,240,94,34,22,clay);
                for(let j=0;j<6;j++)a.ell(213+j*10,89,7,10+F(hash2(j,v)*17),j%2?tomato:gold);
            }else{
                trim(a,34,66,106,27,cedar);bars(a,37,70,99,21,col);
                library(a,339,19,110,77,'jars',v);
                for(let u of [167,309])trim(a,u,12,8,84,brass);
                a.r(182,21,117,6,wood).hl(184,21,113,gold);
                for(let j=0;j<3;j++)wheel(a,199+j*40,j===1?63:42,j===1?26:17,.32,9);
                crate(a,164,95,38,24);crate(a,282,94,29,23);
            }
            break;
        case 'ship':case 'lookout':
            a.r(12,8,456,86,navy);
            a.g.drawImage(card(ch),0,18,432,114,30,17,420,61);
            for(let j=0;j<8;j++)a.r(26+j*60,12,7,71,col).vl(28+j*60,12,68,cream);
            a.r(18,76,445,19,shade(col,-.24)).hl(18,77,445,cream).hl(18,82,445,brass);
            if(mode==='ship'){
                wheel(a,240,62,32,v*.4,12);
                for(const s of [-1,1]){
                    ring(a,240+s*164,65,20,ink,tomato);ring(a,240+s*164,65,15,ivory,navy);
                    crate(a,240+s*116-15,97,28,20);
                }
            }else{
                if(c.ch===4)for(let j=0;j<7;j++)pigeon(a,80+j*53,79,50+j%3*7,wall);
                a.r(238,60,5,38,ink).line(239,65,215,96,ink).line(240,65,264,96,ink)
                    .poly([[206,68],[279,36],[283,49],[209,75]],navy).line(207,69,277,39,cream);
                ring(a,282,42,9,ink,brass);ring(a,282,42,6,paper,blue);
            }
            break;
        case 'rail':
            bars(a,30,26,112,49,navy);bars(a,343,26,112,49,navy);
            for(let x of [34,340])bench(a,x,99,106,col,cloth,2);
            shippingChart(a,163,24,59,63,v);
            trim(a,227,21,80,70,ink);ring(a,266,40,18,brass,cream);a.vl(266,29,12,ink).line(266,40,274,46,ink);
            for(let i=0;i<4;i++)a.hl(233,62+i*7,49,gold).hl(286,62+i*7,16,tomato);
            crate(a,151,99,27,21);crate(a,306,99,22,28);break;
        case 'canvas':
            a.g.drawImage(card(ch),0,17,432,115,11,12,458,84);
            for(let j=0;j<2;j++){
                const x=j*458+11,s=j?-1:1;
                a.poly([[x,9],[x+s*230,9],[x+117*s,95],[x,95]],shade(wall,.15));
                for(let k=0;k<5;k++)a.line(x+38*s*k,13,x+17*s*k,94,ochre);
                stripedRoll(a,j?373:41,19,34,48,col);
                trim(a,j?336:139,12,7,87,wood);crate(a,x+62*s-15,97,31,26);amphora(a,x+84*s,96,cloth);
            }
            pennant(a,151,22,186,col,11);break;
        }
    }
    function bread(a,x,y){
        for(let j=0;j<4;j++){
            const u=x-9+j*5,v=y-(j%2)*3;
            a.ell(u,v,5,4,wine).ell(u,v-1,5,3,ochre).hl(u-4,v-3,7,cream).hl(u-2,v-1,5,gold);
        }
    }
    function table(a,x,y,w,base,col){
        a.ell(x+4,y+11,R(w*.57),13,shadow);
        trim(a,x-(w>>1)+2,y-7,w-4,24,base);
        a.hl(x-(w>>1)+6,y+8,w-12,glow).hl(x-(w>>1)+6,y+9,w-12,dry)
            .r(x-(w>>1)+6,y+10,w-12,6,shade(base,-.37));
        trim(a,x-(w>>1)-1,y-22,w+2,26,col);
        a.hl(x-(w>>1)+2,y-1,w-4,shade(col,-.21));
    }
    function waterTable(a,x,y,col,wall,v){
        table(a,x,y,72,clay,wall);
        a.r(x-28,y-19,31,25,col).vl(x-24,y-18,23,gold).vl(x-1,y-18,24,gold);
        amphora(a,x+12,y-11,col,1.57);
        a.ell(x+12,y-39,6,2,navy).hl(x+8,y-39,7,mint);
        a.ell(x+23,y-4,9,5,wood).ell(x+23,y-5,8,4,ivory).ell(x+23,y-6,7,3,blue).hl(x+18,y-6,7,aqua);
        a.ell(x-13,y-6,16,7,wood).ell(x-13,y-7,15,6,paper);bread(a,x-12,y-9);
        a.ell(x-22,y-17,4,4,tomato).ell(x-14,y-18,4,4,gold).hl(x-16,y-21,3,butter);
    }
    function scroll(a,x,y,w,h){
        trim(a,x,y,w,h,ivory);
        for(let i=0;i<h-7;i+=4)a.hl(x+4,y+4+i,w-9-(i%3)*3,clay);
        for(let n of [y,y+h-2])trim(a,x-2,n,w+4,4,paper);
        a.ell(x+w-6,y+h-6,3,3,scarlet).px(x+w-6,y+h-7,rose);
    }
    function exhibit(a,x,y,c,p,mode,s){
        const {v,col,wall,cloth}=s;
        const desc=typeof p.exhibit==='string'?p.exhibit.toLowerCase():'';
        table(a,x,y,82,col,mode==='library'?paper:wall);
        a.r(x-36,y-20,72,25,shade(col,-.25)).hl(x-34,y-18,68,cream).hl(x-34,y+1,68,cream);
        if(typeof VoyageCraft!=='undefined'&&VoyageCraft.object(a,c,p,x,y,s))return;
        if(/key|seal|stamp|token|case|box/.test(desc)){
            trim(a,x-20,y-35,40,25,cedar);trim(a,x-15,y-31,30,18,plum);
            trim(a,x-22,y-17,44,13,ochre);trim(a,x-19,y-16,38,9,wine);
            ring(a,x-9,y-14,4,cream,gold);a.hl(x-7,y-14,17,cream).vl(x+8,y-13,4,cream).vl(x+4,y-13,3,gold);
        }else if(/clock|time|wheel|lens|disk|dial/.test(desc)){
            trim(a,x-16,y-11,32,7,wood);ring(a,x,y-21,15,ink,brass);ring(a,x,y-21,12,gold,cream);
            a.vl(x,y-30,10,ink).line(x,y-21,x+6,y-18,scarlet);
        }else if(/ledger|paper|receipt|register|record|letter|chart|book|print|map|sheet|carbon|ticket|log/.test(desc)||mode==='library'||mode==='rail'){
            scroll(a,x-27,y-27,30,22);pile(a,x+16,y-8,4,rng(v));a.vl(x+1,y-24,10,ink).line(x-2,y-17,x+12,y-36,gold);
        }else if(mode==='sanctum'||mode==='grotto'||/stone|wall|idol|rubbing|cliff|pillar|stela/i.test(desc)){
            scrollRack(a,x-16,y-42,32,37,wall,col,v);amphora(a,x+23,y-7);
            a.hl(x-31,y-10,13,paper).vl(x-25,y-24,14,brass);
        }else if(mode==='work'||/lift|rope|wire|hook|gear|lock|lever|line|pump|bar|plate/.test(desc)){
            wheel(a,x-9,y-19,13,.2,8);wheel(a,x+16,y-12,7,.3,6);a.r(x+18,y-28,5,11,ink).r(x+17,y-30,8,5,tomato);
        }else if(mode==='market'||mode==='terrace'||/bottle|jug|glass|bowl|cup|kiln|plate|jar/.test(desc)){
            amphora(a,x-11,y-9,cream,1.45);amphora(a,x+11,y-13,cloth);bread(a,x+12,y-5);
        }else{
            a.r(x-16,y-22,33,16,ink).r(x-15,y-20,31,14,ochre).hl(x-12,y-18,25,cream);
            trim(a,x-19,y-27,24,17,ivory);a.r(x-16,y-24,18,11,teal).ell(x-11,y-21,2,2,butter).hl(x-15,y-15,14,cream);
            pile(a,x+15,y-7,3,rng(v));a.r(x-24,y-12,5,6,ink).line(x-22,y-10,x-28,y-24,gold);
        }
    }
    function flooring(a,c,p,mode,s){
        const {wall,col,v,cloth}=s,ch=landscape(c),deep=ch===14&&p.i>=4;
        const plank=['ship','lookout','home','library','work'].includes(mode)&&!deep;
        const hard=['sanctum','grotto','chapel'].includes(mode)||deep;
        const stone=deep?'#695569':hard?shade(wall,-.34):plank?mix('#a66445',wall,.32):shade(wall,-.09);
        a.r(0,0,480,300,dark);trim(a,7,8,466,275,wood);a.r(13,91,454,187,stone);
        const r=rng(ch*171+p.i),size=plank?12:24;
        for(let j=0;j<175;j+=size){
            const w=plank?83:hard?47:32,shift=plank?F(r()*.85*w):j%(size*2)?w>>1:0;
            for(let x=18-shift;x<466;x+=w){
                const u=max(18,x),y=91+j,width=min(x+w,463)-u;
                a.r(u,y,width,size,r()>.5?'#feddaf0a':'#411e390c')
                    .vl(u,y,size,'#2d172f33').hl(u,y,width,'#38112e33').hl(u+1,y+1,width-2,'#ffdfb32f');
                if(plank)a.hl(u+3,y+4,width*.63,'#48244915');
                if(!hard&&!plank&&width>18&&j%48===0&&x%64===18)gem(a,u+16,y+11,5,4,dry);
            }
        }
        const furnished=typeof VoyageCraft!=='undefined'&&VoyageCraft.inlay(a,c,p,mode,s);
        if(!furnished&&hard){
            const mid=deep?gold:shade(col,-.28);
            for(let k=0;k<28;k++){
                const t=k*2*PI/28;
                gem(a,240+R(cos(t)*74),179+R(sin(t)*46),6,4,k%2===0?mid:'#ffc78b87');
            }
            a.ell(240,179,59,38,shadow).ell(240,179,56,36,stone).ell(240,179,52,33,mid).ell(240,179,50,31,stone);
            for(let i=0;i<8;i++){
                const t=PI*i/4;
                const pt=(u,k)=>[240+R(cos(u)*k),179+R(sin(u)*k*.62)];
                a.poly([pt(t,42),pt(t+.4,13),pt(t,0),pt(t-.4,13)],i%2===0?mid:glow);
            }
            gem(a,240,179,13,9,mid);gem(a,240,179,7,4,gold);
        }else if(!furnished&&['rail','market','library','home','chapel'].includes(mode)){
            textile(a,v%2?164:174,v%2?115:128,v%2?152:132,v%2?122:97,col,v%3===1?gold:paper,v);
        }else if(!furnished&&(mode==='ship'||mode==='canvas'))rugRunner(a,191,99,98,152,col,cream);
        else if(!furnished&&mode==='terrace'){
            a.ell(240,175,93,54,shadow).ell(240,175,86,47,wall).ell(240,175,75,42,col).ell(240,175,67,38,cream);
            for(let j=0;j<12;j++)gem(a,240+R(79*cos(j*PI/6)),175+R(44*sin(j*PI/6)),7,5,gold);
        }
        // Diagonal light through the high opening and the wall shadow.
        if(!hard&&!night(c)&&(typeof LightStudy==='undefined'||!LightStudy.safelight(c,p)))for(let j=0;j<3;j++){
            const x=34+j*29;a.poly([[x,95],[x+24,95],[x+121,250],[x+96,250]],'#ffebaa24');
        }
        a.r(14,96,453,10,shadow).r(450,96,19,173,shadow);
        for(let x of [7,462]){
            trim(a,x,8,11,265,col);
            for(let y=31;y<258;y+=38)trim(a,x-2,y,15,9,wall);
        }
        mirror(d=>{
            const x=d===-1?8:271;
            trim(a,x,268,201,22,col);a.hl(x+2,270,197,cream).hl(x+2,276,197,shadow).r(x+1,279,199,10,'#0c142b88');
            const step=d===-1?199:270;
            trim(a,step,259,11,29,shade(wall,-.21));
            trim(a,step-2,258,15,7,wall);lantern(a,step+5,247);
        });
        a.r(210,264,60,21,wood);
        for(let i=0;i<4;i++)a.r(211,265+i*5,58,4,shade(wall,-i*.12)).hl(211,265+i*5,58,cream);
    }
    // The other XIII has a different room at the same address.
    const surveyRoom=(c,p)=>c.ch===13&&c.f?.ch13_bypass&&p.id==='mine';
    function surveyLight(a,x,y){
        const g=a.g;
        g.save();
        g.beginPath();g.rect(10,9,460,260);g.clip();
        // Blackout lining behind the print rack, a cable and two film strips.
        a.r(45,26,112,69,ink).r(47,28,108,65,'#321428')
            .hl(47,32,108,cedar).vl(x,32,23,wood).vl(x+1,32,23,brass);
        for(const u of [54,134]){
            a.r(u,38,15,52,dark).r(u+5,31,4,9,brass);
            for(let j=0;j<4;j++)a.r(u+3,40+j*12,9,10,j%2?wine:cedar);
            for(let j=0;j<12;j++)a.px(u+1,39+j*4,paper).px(u+13,39+j*4,paper);
        }
        // Expose the room for red light. Leave the steps and HUD at full contrast.
        g.globalCompositeOperation='multiply';
        a.r(10,9,460,260,'#ab395d');
        g.globalCompositeOperation='screen';
        function spill(u,v,rx,ry,tint){
            g.save();g.translate(u,v);g.scale(rx,ry);
            const light=g.createRadialGradient(0,0,0,0,0,1);
            light.addColorStop(0,tint);light.addColorStop(1,tint.slice(0,7)+'00');
            g.fillStyle=light;g.fillRect(-1,-1,2,2);g.restore();
        }
        spill(226,70,195,129,'#cb184450');
        spill(382,170,79,53,'#96517953');
        spill(x,69,108,106,'#ff1026af');
        spill(x,y-13,76,36,'#ff203984');
        spill(x,y+33,66,15,'#ed072a67');
        spill(240,261,86,44,'#ff65375a');
        a.poly([[x-17,68],[x+17,68],[x+42,y-13],[x-42,y-13]],'#ff152431');
        g.restore();
        // Hooded safelight over the lightbox. All lighting lives in the cached
        // room image, behind the characters and markers and steady at all times.
        a.r(x-7,48,15,9,dark).hl(x-5,50,11,brass)
            .poly([[x-9,53],[x+9,53],[x+22,62],[x-22,62]],ink)
            .r(x-22,61,45,4,dark).hl(x-20,62,41,cedar)
            .r(x-18,65,37,6,'#ff1824').r(x-16,66,33,3,'#ff7960').hl(x-13,67,27,'#fff4c4')
            .hl(x-26,y-27,52,'#ff8870').hl(x-26,y-4,52,'#ff574b');
        halo(a,x,68,.85,'#ff1521');
        for(const u of [x-16,x,x+16]){
            a.hl(u-6,y-24,12,rose).vl(u-6,y-24,15,tomato).vl(u+6,y-24,15,tomato)
                .hl(u-6,y-9,12,rose).ell(u,y-19,2,2,'#ffe9b2')
                .poly([[u-5,y-12],[u,y-17],[u+5,y-12]],'#ff8a74');
        }
    }
    function roomImage(a,c,p,s,mode){
        flooring(a,c,p,mode,s);
        wallPaint(a,c,p,mode,s);
        if(c.ch===5&&p.id==='camp'){
            trim(a,152,77,181,22,cedar);band(a,155,84,175,s.col);
            for(const u of [183,226,275,315])a.r(u,66,3,12,wood);
            bones(a,192,64,.74);
        }
        if(c.ch===6&&p.id==='mushroom'){chalk(a,244,98,1.22);crate(a,252,101,32,22);}
        if(c.ch===10&&p.id==='kom'){
            trim(a,159,80,163,19,s.col);band(a,162,84,157,teal);
            crocodile(a,240,79,1.21);
        }
        if(p.id==='spring'){
            a.ell(240,93,77,17,wood).ell(240,91,76,16,s.wall).ell(240,91,69,13,teal).ell(240,92,61,10,mint);
            for(let j=0;j<14;j++)a.hl(190+R(hash2(j,2)*78),84+R(hash2(j,1)*14),12,aqua);
        }
        if(typeof VoyageCraft!=='undefined')VoyageCraft.inside(a,c,p,mode,s,kit);
        const {exhibit:[u,v],supply:[x,y]}=inside(c,p);
        exhibit(a,u,v,c,p,mode,s);waterTable(a,x,y,s.col,s.wall,s.v);
        if(surveyRoom(c,p))return surveyLight(a,u,v);
        const shadows=mode==='grotto'||c.ch===14&&p.i>=4;
        if(shadows)a.r(10,8,461,262,'#0c184731');
        if(!shadows&&mode!=='terrace'&&mode!=='ship'){
            hanging(a,34,43,.85);hanging(a,444,43,.85);
        }
        if(mode==='grotto'||mode==='sanctum'||mode==='library'||mode==='chapel'){
            for(let i=0;i<8;i++){
                const u=R(37+hash2(p.i,i)*400),v=R(106+hash2(i,p.i)*141);
                a.hl(u,v,3,dry).hl(u+1,v+1,3,glow);
            }
        }
    }
    function room(g,c,p){
        const d=plan(c),s=style(c,p),mode=roomType(p,landscape(c)),t=timer(c),a=pa(g);
        const state=p.id+'.'+night(c);
        if(d.rooms.size>5&&!d.rooms.has(state))d.rooms.clear();
        const sheet=cached(d.rooms,state,480,300,A=>roomImage(A,c,p,s,mode));
        g.drawImage(DepthFX.material(sheet),0,0);
        if(surveyRoom(c,p))return mode;
        if(p.id==='wheel'&&c.ch===5)sakia(a,240,54,39,-t*.36);
        if(drowned(c.ch,p)){
            a.r(12,11,456,259,'#0b71ae4c');
            for(let j=0;j<8;j++){
                const x=36+j*54+R(9*sin(t+j));
                a.poly([[x,16],[x+18,16],[x-15,92],[x-50,92]],'#81e5fa1a');
            }
            bubbles(a,118,99,t,81);bubbles(a,355,100,t+.7,82);
        }
        const lit=mode==='grotto'||c.ch===14&&p.i>=4;
        for(let s of [-1,1]){
            const u=240+s*(lit?164:205),v=lit?53:43;
            if(mode!=='terrace'&&mode!=='ship')halo(a,u,v,1.2+sin(t*2.3+u)*.07);
            halo(a,240+s*35,247,.88);
        }
        if(lit||mode==='sanctum'||mode==='library')for(let j=0;j<16;j++){
            const x=R(20+(hash2(p.i+1,j)*438+t*(j%3+1))%438),y=R(16+(hash2(j+5,p.i)*174+t*3)%198);
            a.px(x,y,j%3?glow:gold);
        }
        if(!(c.ch===14&&p.i>=4)&&mode==='work'&&!/potter|mill|clay|kiln/i.test(p.name))wheel(a,240,63,26,-t*.26,10);
        if(c.ch!==14&&(mode==='lookout'||mode==='ship'))a.hl(140+F(sin(t*.5)*20),64,32,'#fffceaae');
        if(typeof VoyageCraft!=='undefined')VoyageCraft.light(g,c,p,mode,t);
        return mode;
    }
    // After the cage drops, the three other quadrants become the shaft, the cedar
    // stacks and the upper sill. Both old and new fabric show through the excavation.
    function deepGround(g,c,d,l,t,r,b){
        const a=pa(g),tm=timer(c),steel='#53627b',stone='#736075',lit='#50bfb5';
        const stamp=cached(d.cache,'cavern cobbles',256,192,A=>{
            A.r(0,0,256,192,'#302c43');const rand=rng(7741);
            for(let v=0;v<192;v+=24)for(let u=0;u<256;u+=64){
                const x=u+(v%48===0?0:28);
                const tone=['#3a354a','#443b50','#40374e','#3a344c'][F(rand()*4)];
                for(let xx of [x,x-256]){
                    A.r(xx,v,63,23,tone).hl(xx,v,62,'#665365').vl(xx,v,23,'#5a485d')
                        .hl(xx+4,v+21,52,'#30253c');
                }
                if(rand()>.71)A.line(x+8,v,x+19,v+11,'#221e38').line(x+19,v+11,x+15,v+15,'#221e38');
            }
            for(let j=0;j<50;j++)A.hl(F(rand()*254),F(rand()*192),F(rand()*4)+1,j%3?'#201f36':'#93736a');
        });
        for(let y=F(t/192);y<=F(b/192);y++)for(let x=F(l/256);x<=F(r/256);x++)g.drawImage(stamp,x*256,y*192);
        // One ochre trolley line for each quadrant, joined on the river crossings.
        const vis=d.roads.filter(([x,y,w,h])=>x<r+12&&y<b+12&&x+w>l-12&&y+h>t-12);
        for(let [x,y,w,h] of vis)a.r(x-4,y-4,w+8,h+8,ink).r(x-2,y-2,w+4,h+4,brass);
        for(let [x,y,w,h] of vis){
            a.r(x,y,w,h,'#725563');
            for(let i=max(0,F((t-y)/20));i<min(h/20+1,(b-y)/20);i++){
                const u=y+i*20;
                if(u<=y+h-3)a.hl(x,u,w,shadow).hl(x,u+1,w,'#ac806c');
            }
        }
        for(let y of [679,1750]){
            if(y<t-64||y>b+64)continue;
            for(let x=F(l/23)*23;x<r;x+=23)a.r(x,y-24,9,48,wood).vl(x,y-24,48,ochre);
            for(let u of [-16,16])a.r(l,y+u,r-l,4,ink).hl(l,y+u,r-l,'#dcad7d').hl(l,y+u+2,r-l,steel);
        }
        if(t<1239&&b>1088){
            a.r(l,1100,r-l,158,ink).r(l,1103,r-l,146,steel).r(l,1107,r-l,138,navy).r(l,1121,r-l,110,'#163750');
            for(let j=F(l/90);j<r/90;j++){
                const x=90*j;
                for(let k=0;k<23;k++){
                    const xx=x+F(hash2(k,j)*90),yy=1115+F(hash2(j,k+527)*120);
                    a.hl(xx,yy,F(8+5*sin(k+j+tm)),k%3?'#215871':'#30788a');
                }
                a.r(x,1094,34,16,ink).r(x+1,1094,32,14,stone).hl(x,1095,33,paper)
                    .r(x+1,1104,32,3,'#302b47');
            }
            for(const u of d.bridges){
                if(u<l-70||u>r+70)continue;
                a.r(u-47,1098,94,159,dark).r(u-42,1096,84,162,stone);
                for(let i=0;i<10;i++){
                    const v=1097+i*16;
                    trim(a,u-41,v,82,16,steel);a.hl(u-39,v+1,78,'#9ea9b4');
                    for(let x of [-33,-25,25,33])a.r(u+x-2,v+5,4,4,navy).hl(u+x-2,v+4,4,'#ffdf9a77');
                }
                for(let x of [u-45,u+45]){trim(a,x-4,1091,8,171,brass);for(let v of [1098,1242]){lantern(a,x,v);halo(a,x,v,.91);}}
            }
        }
        if(t<218){
            a.r(l,0,r-l,216,dark);
            for(let x=F(l/108)*108;x<=r;x+=108){
                face(a,x,35,108,181,stone,true);column(a,x+54,216,157,15,stone,navy);lantern(a,x+54,167);halo(a,x+54,167,1.6);
            }
        }
        for(let o of d.props){
            const {x,y,k,rx,ry}=o;
            if(x<l-66||x>r+66||y<t-51||y>b+144)continue;
            const vault=x<2100&&y>1200;
            const key=vault?'cedar':o.i%7===3?'winch':'slab';
            g.save();
            if(c.y<y&&c.y>y-95&&abs(c.x-x)<61)g.globalAlpha=.47;
            a.ell(x+3,y,rx+6,ry+3,umbra);
            if(vault&&o.i%3!==0){
                const high=ry>21?82:62;
                g.drawImage(cached(d.cache,'shelving'+rx,rx*2+24,high+14,A=>{
                    library(A,9,5,rx*2+4,high,'stacks',rx);
                }),x-rx-10,y-high);
                if(o.i%2===0)amphora(a,x+rx-6,y+4,cream);
            }else if(k==='flood'||key==='winch'){
                trim(a,x-24,y-55,48,56,steel);wheel(a,x,y-32,19,tm*.4,7);
                a.r(x-18,y-8,35,5,navy).r(x-15,y-7,14,3,lit);
            }else if(k==='obelisk'||o.i%4===1){
                column(a,x,y,77,12,stone,navy);lantern(a,x,y-42);halo(a,x,y-42,1.09);
            }else{
                for(let i=0;i<3;i++)slab(a,x+(i-1)*R(rx*.46),y-5+i*4,R(rx*.56),15+F(hash2(i,o.i)*29),i%2?steel:stone,o.i+i);
            }
            g.restore();
        }
        for(const p of c.places){
            if(p.x<l-172||p.x>r+172||p.y<t-120||p.y>b+69)continue;
            const {x,y}=p;
            a.ell(x,y,137,59,'#483c55').ell(x,y,128,52,'#bf8351').ell(x,y,125,50,'#63495a');
            for(let j=0;j<9;j++)a.hl(x-49,y+7+j*5,98,'#a67663').hl(x-49,y+8+j*5,98,umbra);
            a.poly([[x-16,y+2],[x+17,y+2],[x+49,y+52],[x-52,y+52]],'#e498502f');
        }
    }
    function deepFacade(a,p,wall){
        const v=p.i,st=v<8?'#847183':v<12?'#bb7960':'#716883',light=shade(st,.38);
        face(a,-121,-103,242,103,st,true);
        cornice(a,-125,-107,250,light);
        if(v===4||v===5||v===12){
            // Cage and pump galleries.
            for(let s of [-1,1]){
                const u=s*87;
                trim(a,u-31,-115,62,111,navy);
                bars(a,u-24,-106,48,88,'#47536a');
                for(let j=0;j<3;j++)trim(a,u-28,-92+j*31,56,6,st);
                for(let x of [u-16,u-6,u+6,u+16])a.vl(x,-145,126,'#a88258');
                wheel(a,u,-128,21,s*.8,8);
                trim(a,u-18,-29,36,22,cedar);a.r(u-11,-23,21,8,ink).r(u-9,-21,12,4,mint);
                column(a,s*48,0,130,9,st,brass);
            }
            trim(a,-111,-156,222,9,st);cornice(a,-109,-158,218,light);
            trim(a,-43,-129,86,122,navy);
            for(let i=0;i<3;i++)a.line(-36,-118+i*19,33,-85+i*19,'#644d61').line(-36,-85+i*19,33,-118+i*19,light);
            wheel(a,0,-94,25,.2,10);
        }else if(v===7||v===13){
            for(let s of [-1,1]){
                trim(a,s*81-39,-145,78,144,st);
                cornice(a,s*81-41,-145,82,light);
                scrollRack(a,s*81-33,-134,66,103,light,navy,v);
                column(a,s*110,1,138,7,st,teal);column(a,s*52,1,138,7,st,teal);
                animal(a,s*81,-3,v===7?'sphinx':'ibis',1.1,wall);
            }
            trim(a,-48,-142,96,133,navy);wing(a,0,-125,.91,gold);
            if(v===7)for(let i=0;i<7;i++){
                const [u,z]=arc(0,-60,35,PI+i*PI/6);
                ring(a,u,z,8,brass,ink);gem(a,u,z,4,6,i===3?gold:mint);
            }else{
                ring(a,0,-90,26,brass,teal);gem(a,0,-90,11,18,ivory);gem(a,0,-90,7,13,blue);
            }
        }else if(v===6){
            a.r(-123,-57,246,55,navy);
            for(let j=0;j<38;j++)a.hl(F(hash2(j,2)*223)-112,-8-F(hash2(2,j)*44),11,teal);
            for(let s of [-1,1]){
                for(let i=0;i<3;i++)slab(a,(45+i*26)*s,-21,25,43+F(hash2(i,v)*31),st,i+s);
                column(a,s*91,-10,116,14,st,navy);
                animal(a,s*54,-11,'ibis',.9,paper);
            }
        }else{
            for(let s of [-1,1]){
                const u=s*82;
                library(a,u-40,-123,80,119,v===9?'jars':'stacks',v+s*3);
                column(a,s*42,0,128,9,st,gold);
                if(v===11)king(a,u,-4,.86,wall);
                else{
                    amphora(a,u+17*s,-1,paper,1.6);
                    crate(a,u-17*s-11,-2,25,18);pile(a,u-17*s,-19,5,rng(v));
                }
            }
            face(a,-41,-123,82,121,st,true);
            cornice(a,-125,-130,250,st);band(a,-40,-110,80,navy);
            for(let k=0;k<3;k++)glyphs(a,-25,-96+k*10,5,cream,10,v+k);
            wing(a,0,-138,.99,jade);
        }
        portal(a,v===13?teal:brass,'rock',18);
        for(let s of [-1,1]){lantern(a,s*31,-39);halo(a,s*31,-39,.9);}
    }
    function deepWall(a,c,p,s){
        const v=p.i,st=v<8?'#786681':v<12?'#b07059':'#84778e',cool='#348787';
        face(a,12,8,454,91,st,true);
        a.r(17,12,446,80,dark);
        if(v===7||v===13){
            for(let i=0;i<7;i++){
                const u=60+i*60;
                scrollRack(a,u-27,15,54,78,st,navy,i*4);
                if(v===7){
                    ring(a,u,52,16,brass,ink);ring(a,u,52,13,gold,navy);
                    if(i%3===0)gem(a,u,52,5,8,mint);
                    if(i%3===1)glyphs(a,u-5,49,1,butter,10,i+3);
                    if(i%3===2)a.ell(u,52,5,5,tomato).hl(u-4,51,9,cream);
                }else{arch(a,u,91,13,34,navy);a.r(u-10,53,20,39,teal).vl(u-4,54,37,mint);}
            }
            if(v===13)a.r(22,87,437,10,blue).hl(30,89,394,mint);
        }else if(v>=8&&v<=11){
            for(let j=0;j<5;j++)library(a,21+88*j,14,88,81,'stacks',j+v*6);
            for(let s of [-1,1]){
                column(a,240+133*s,99,84,8,st,brass);
                amphora(a,240+74*s,97,ochre,1.25);
            }
            if(v===8){
                trim(a,184,21,112,74,navy);wing(a,240,43,.88);glyphs(a,209,62,6,cream,11,83);
                glyphs(a,208,73,6,gold,11,77);
            }else if(v===9||v===10){
                table(a,240,85,103,cedar,ochre);
                for(let i=0;i<3;i++)scroll(a,197+i*29,47,25,31);
            }else king(a,240,96,.89,st);
        }else{
            a.r(13,66,454,32,navy);
            for(let j=0;j<33;j++)a.hl(22+F(hash2(j,v)*411),70+F(hash2(v,j)*22),21,cool);
            for(let s of [-1,1]){
                const x=240+120*s;
                trim(a,x-31,13,62,72,st);bars(a,x-22,19,44,47,cool);
                if(v===6)column(a,x,91,77,9,st);
                else wheel(a,x,43,22,.34,10);
                trim(a,x-25,64,50,19,navy);a.r(x-17,71,17,4,mint).r(x+10,71,8,4,tomato);
                crate(a,240+187*s-12,93,25,29);
            }
            if(v===15)shippingChart(a,188,18,104,69,v);
            else scrollRack(a,201,13,78,83,st,teal,v);
        }
        for(let s of [-1,1]){const u=240+s*164;column(a,u,99,92,10,st,navy);lantern(a,u,52);}
        cornice(a,11,6,458,st);
    }

    return {layout,blocks,inside,furniture,map,vista,ground,building,room,atmosphere,roomType};
})();
