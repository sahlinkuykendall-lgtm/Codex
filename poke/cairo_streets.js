// Cairo • paving, crossings, signals and road traffic. All dimensions are in world pixels.
const CairoStreets = (() => {
    const ink = '#292238', iron = '#374252', brass = '#db9853', shadow = '#301d4342';
    const cache = new Map();
    function stamp(g, key, x, y, w, h, paint) {
        let c = cache.get(key);
        if (!c) {
            const [tile, p] = mk(w, h);
            paint(pa(p), p);
            cache.set(key, c = tile);
        }
        g.drawImage(c, Math.round(x), Math.round(y));
    }

    // Vintage saloons and a shared microbus. Each vehicle is anchored at its tyres.
    function vehicle(g, x, y, kind, dir) {
        const van = kind === 3, taxi = kind === 0;
        const paint = ['#eae2cc', '#b84a32', '#408085', '#e6dcc4', '#4c6072'][kind];
        const low = shade(paint, -.34), lit = shade(paint, .45);
        g.save();
        g.translate(Math.round(x), Math.round(y)); g.scale(dir, 1);
        stamp(g, 'car'+kind, -44, -42, 88, 51, a => {
            a.ell(43, 41, 37, 5, shadow).ell(44, 41, 31, 3, '#201625a0');
            a.poly(van ? [[10,37],[10,11],[15,7],[63,7],[68,10],[76,26],[76,37]]
                : [[12,37],[12,23],[23,21],[29,12],[34,11],[55,11],[64,21],[76,23],[77,37]], ink);
            if (van) {
                a.r(11,12,56,15,paint).r(15,8,48,5,lit).hl(16,11,49,low);
                for (let i=13; i<65; i+=13) {
                    a.r(i,14,12,10,ink).r(i+1,15,10,6,'#416177').hl(i+1,15,9,'#a4c9c6');
                    a.r(i+3,18,3,5,'#303043').r(i+7,17,2,3,'#98725e').hl(i+1,23,10,'#6f8894');
                }
                a.poly([[67,13],[73,25],[67,24]],'#73929c');
            } else {
                a.poly([[22,23],[30,13],[54,12],[64,23]],paint);
                a.r(31,12,24,3,lit).hl(30,15,27,low);
                a.poly([[26,23],[31,16],[55,16],[61,23]],ink);
                a.poly([[28,22],[32,17],[54,17],[59,22]],'#416177');
                a.hl(31,17,22,'#9db8bc').line(36,17,31,21,'#708f9e').line(52,17,48,20,'#87a6ad');
                a.vl(41,16,7,ink).vl(42,16,6,paint).line(54,16,58,22,low);
                a.r(48,19,4,3,'#322636').r(49,20,3,2,'#a97852').hl(49,18,3,ink);
                if (taxi) a.r(37,7,12,5,ink).r(38,8,10,3,'#ffc653').r(40,9,6,1,ink);
            }
            a.r(13,24,62,12,paint).hl(14,23,60,lit).r(13,33,62,3,low).hl(13,35,62,ink);
            a.hl(14,25,60,lit).r(63,24,11,2,lit);
            if (taxi) {
                for(let i=16;i<71;i+=4) a.r(i,27,2,1,ink).r(i+2,28,2,1,ink);
            } else a.r(13,27,61,van?4:1,van?'#248297':low);
            for(const i of (van?[47,61]:[28,42,59])) a.vl(i,24,10,low).hl(i+2,25,3,iron);
            a.r(59,21,5,3,ink).hl(60,21,3,lit).r(12,27,4,5,'#973427').hl(12,27,4,'#ff794b');
            a.r(71,26,5,4,ink).r(72,27,4,2,'#fff2b1');
            a.r(11,33,7,2,'#adb0ab').r(71,33,7,2,'#adb0ab').hl(12,32,5,'#f4dfbf').hl(72,32,5,'#f4dfbf');
            for (const i of [23,65]) {
                a.ell(i,36,7,6,ink).ell(i,36,5,5,'#413746').ell(i,36,3,3,'#bbb6aa').ell(i,36,2,2,'#646171').hl(i-2,34,4,'#fff1d0').px(i,36,lit);
            }
        });
        g.restore();
    }
    function palm(g, x, y, n) {
        stamp(g, 'palm'+n, x-55, y-104, 135, 120, a => {
            const r=rng('date'+n), h=27+n*4, c=52+n*2;
            a.ell(87,109,40,6,shadow).ell(57,104,15,4,shadow).ell(55,103,8,2,'#2c203b70');
            for(let j=0;j<13;j++) a.line(85,108,86+Math.cos(j)*42,108+Math.sin(j)*11,shadow);
            for (let i=102;i>=h;i-=4) {
                const u=51+Math.round((c-55)*(102-i)/(102-h)+Math.sin(i*.05)*2);
                a.r(u,i,8,5,'#412938').r(u+1,i,5,4,'#986039').r(u+1,i,2,3,'#e0a963').r(u+2,i+2,3,1,'#b08045').hl(u+5,i,3,'#704332');
            }
            // Arcing spines with paired, tapering pinnae.
            for(const [dx,dy,sag,col,hi] of [[-24,-9,14,'#406448','#97ad56'],[20,-8,16,'#34513e','#879c4b'],[-4,-14,10,'#4b814f','#b6c96a'],
                [44,9,18,'#205145','#6e9c50'],[-46,9,17,'#2b6551','#afc261'],[35,22,20,'#204237','#779945'],[-33,26,22,'#245442','#91ae4b'],
                [8,31,18,'#29503c','#759245'],[-19,16,17,'#457a44','#c4cb62'],[28,4,13,'#3c7545','#a5ba57']]) {
                for(let i=1;i<=31;i++){
                    const f=i/31, u0=c+dx*f,v0=h+dy*f-sag*4*f*(1-f);
                    a.ell(u0,v0+3,Math.max(1,5-(i>>3)),Math.max(1,5-(i>>3)),'#254233');
                }
                for(let i=1;i<=31;i++){
                    const p=i/31, xx=c+dx*p, yy=h+dy*p-sag*4*p*(1-p);
                    const len=(1-p*.74)*(8+r()*7), u=xx+Math.sign(dx)*(len*.52+r()*3);
                    a.line(xx,yy,u,yy+len,'#223a37').line(xx,yy,u-1,yy+len-2,col).line(xx+1,yy,u,yy+len-2,col);
                    if(i%3) a.line(xx,yy,u,yy+len*.44,hi);
                    a.hl(xx-1,yy-1,3,i%5?hi:'#cad879');
                }
            }
            for(let k=0;k<11;k++) a.r(c-7+r()*16,h+3+r()*8,2,3,k%3?'#9b4f2c':'#efac48');
        });
    }

    function tree(g,x,y,seed,flowers) {
        stamp(g,'tree'+seed+flowers,x-55,y-99,133,115,a=>{
            const r=rng('tree'+seed);
            a.ell(81,101,47,11,shadow).ell(58,100,17,5,shadow)
              .poly([[49,99],[52,84],[50,53],[36,34],[44,32],[54,49],[68,39],[67,45],[58,60],[61,99]],'#402c32')
              .r(53,54,5,44,'#77432e').vl(54,74,19,'#d4924d').line(55,68,41,43,'#b76333')
              .line(58,66,66,45,'#693638');
            for(let i=0;i<80;i++) {
                const theta=r()*6.28, h=r()**.5;
                const u=55+36*h*Math.cos(theta),v=38+24*h*Math.sin(theta);
                a.ell(u,v+2,12,10,'#203e38').ell(u,v,12,10,'#36553c');
            }
            for(let k=0;k<31;k++){
                const u=20+r()*68, v=19+42*(1-k/31)+Math.abs(u-50)*.18;
                const col=flowers && r()<.34;
                const palette=col ? ['#693854','#a75983','#dc7396','#fda982'] : ['#24433a','#3d7147','#61954b','#b2bd58'];
                a.ell(u,v,11,8,palette[0]).ell(u-1,v-2,10,7,palette[1]).ell(u-3,v-5,6,4,palette[2]);
                for(let j=0;j<26;j++) {
                    const f=r()*18;
                    a.r(u-11+f,v-10+r()*10+f*.18,1+r()*4,1+r()*3,palette[Math.floor(r()*3)+1]);
                }
            }
        });
    }

    // Limestone pavers and mosaic inlays, tinted for each district.
    const palette = {
        zamalek:['#cead90','#39887e'], shubra:['#d09d72','#b5503a'],
        station:['#c7a38d','#4b8291'], dead:['#dba976','#976343'],
        river:['#dabc96','#338592'], downtown:['#d4ae92','#60798e'],
        khan:['#d19d71','#2a847c'], coptic:['#d9b48b','#ae4d3c']
    };
    function star(a,x,y,size,col) {
        for (const k of [1,.72,.47,.25]) {
            const R=size*k, points=[];
            for(let i=0;i<16;i++) {
                const f=i*Math.PI/8, l=(i%2?.59:1)*R;
                points.push([x+Math.cos(f)*l,y+Math.sin(f)*l*.55]);
            }
            a.poly(points,k===1?'#886049':k===.72?'#ffdd98':k===.47?col:'#ffc678');
        }
    }
    function planter(a,x,y,w,seed,trim) {
        const r=rng('flowers'+seed);
        a.ell(x+w/2+5,y+1,w/2+5,6,shadow).r(x,y-12,w,13,'#694442').r(x+1,y-11,w-3,10,'#ab6949');
        for(let i=3;i<w-6;i+=8) a.r(x+i,y-6,7,4,'#de9156').hl(x+i,y-6,6,'#f8c476');
        a.r(x-1,y-13,w+2,6,'#7e4536').r(x-1,y-12,w+1,3,'#ffdb96').r(x+2,y-15,w-4,5,'#295144');
        for(let j=0;j<w*1.3;j++) {
            const u=x+2+r()*(w-4),v=y-11-r()*7;
            a.ell(u,v,3,3,'#315537').ell(u-1,v-1,3,2,j%3?'#528349':'#78943d')
                .hl(u-2,v-3,3,'#aac254');
            if(r()>.68) a.r(u,v-4,3,3,trim).hl(u,v-4,2,'#ffd480').px(u+2,v-3,'#ffebb7');
        }
    }
    function lamp(a,x,y) {
        a.ell(x+7,y,15,3,shadow).r(x-5,y-4,11,5,ink).r(x-3,y-10,7,7,iron)
            .r(x-1,y-45,3,39,ink).vl(x-1,y-44,37,'#576272').vl(x-2,y-10,5,brass)
            .r(x-3,y-38,7,2,brass).r(x-4,y-40,9,2,ink)
            .r(x-5,y-51,11,11,ink).r(x-4,y-50,9,9,'#efaf5a').r(x-3,y-49,7,7,'#ffedb4')
            .vl(x,y-50,9,'#885237').r(x-7,y-52,15,2,ink)
            .poly([[x-6,y-52],[x,y-57],[x+6,y-52]],iron).r(x-1,y-59,3,4,brass).hl(x-5,y-53,7,brass);
    }
    function bench(a,x,y) {
        a.ell(x+7,y,25,5,shadow);
        for(const i of [-17,15]) a.r(x+i,y-18,3,19,ink).hl(x+i-1,y,5,iron);
        for(const j of [-18,-14,-10,-7,-4]) a.r(x-21,y+j,42,3,'#804334').hl(x-20,y+j,40,'#dfa15b');
        a.hl(x-20,y-1,40,ink);
    }
    // Reusable stone tiles keep the full-size map off the heap. The trim and
    // paver size change with the quarter, with inlays at the crossing corners.
    function ground(g,cx,cy,districts) {
        const {dw,dh}=CairoAtlas, w=Game.VW, h=Game.VH;
        for (const d of districts) {
            if(d.x>cx+w || d.y>cy+h || d.x+dw<cx || d.y+dh<cy)continue;
            const ox=d.x+Math.max(0,Math.floor((cx-d.x)/280))*280;
            const oy=d.y+Math.max(0,Math.floor((cy-d.y)/288))*288;
            for(let y=oy;y<Math.min(cy+h,d.y+dh);y+=288)
                for(let x=ox;x<Math.min(cx+w,d.x+dw);x+=280) {
                    stamp(g,'ground'+d.id,x,y,280,288,a=>{
                        const [base]=palette[d.id], r=rng('avenue'+d.id);
                        const small=d.id==='khan'||d.id==='dead', ph=small?9:12,pw=small?14:20;
                        const colors=[-.045,-.018,0,.023,.044,.07].map(t=>shade(base,t));
                        a.r(0,0,280,288,shade(base,-.105));
                        for(let j=0;j<288;j+=ph)for(let i=j/ph%2?-pw/2:0;i<280;i+=pw){
                            a.r(i,j,pw-1,ph-1,colors[Math.floor(r()*6)]);
                            if(r()<.7)a.hl(i+1,j,r()*(pw-2),'#ffeab731');
                            if(r()<.5)a.hl(i+2+r()*(pw-6),j+r()*(ph-1),r()*4,'#4c28312b');
                            if(r()<.064)a.line(i,j,i+3,j+3,'#643c2c32');
                        }
                    });
                }
        }
    }
    // The road texture is longitudinal. Rectangles and point arrays are
    // transposed for north-south carriageways, never rotated or resampled.
    function lane(g,x,y,len,v,artery){
        const key='road'+len+v+artery;
        stamp(g,key,x-(v?54:0),y-(v?0:54),v?108:len,v?len:108,a=>{
            const r=rng(key), paint=artery?'#605e6b':'#786969';
            const rect=(u,z,l,w,c)=>v?a.r(z,u,w,l,c):a.r(u,z,l,w,c);
            const poly=(p,c)=>a.poly(v?p.map(([i,j])=>[j,i]):p,c);
            rect(0,0,len,108,'#4b3843');
            rect(0,8,len,92,'#493a46');
            rect(0,11,len,86,paint);
            for(const z of [17,36,65,84])rect(0,z,len,5,'#20142f18');
            for(let n=0;n<len*1.4;n++)rect(r()*len,11+r()*85,r()*5+1,1,r()<.4?'#f7ce9742':'#23192d3b');
            for(let i=0;i<len;i+=15){
                for(const z of [1,100]){
                    const light=i%30===0;
                    rect(i,z,Math.min(14,len-i),7,light?'#d5ac7c':'#4e4656');
                    rect(i,z,Math.min(14,len-i),1,light?'#ffe0ad':'#807778');
                }
            }
            for(let i=106;i<len-101;i+=36){
                rect(i,53,18,2,artery?'#ebc385':'#c7afa1');
                rect(i,55,18,1,'#603d3659');
                if(artery)for(const z of [12,95])rect(i,z,34,1,'#d6b785');
            }
            for(const side of [-1,1]){
                const z=side<0?10:93;
                for(let i=142;i<len-96;i+=224){
                    rect(i,z,15,5,'#393040');
                    for(let j=1;j<15;j+=3)rect(i+j,z,1,4,'#9a8279');
                }
                if(artery){
                    const m=side<0?141:len-141, y=54+side*(v?-22:22);
                    poly([[m+10*side,y],[m+side,y-6],[m+side,y+6]],'#d0b591');
                    rect(m-(side>0?14:2),y-2,16,4,'#d0b591');
                }
            }
            const z=artery?73:35,mid=Math.round(len*.38);
            const mx=v?z:mid,my=v?mid:z;
            a.ell(mx,my,10,6,'#453541').ell(mx,my,9,5,'#837575').ell(mx,my,7,4,'#564d53');
            for(let n=-4;n<=5;n+=3)a.vl(mx+n,my-3,7,'#827475');
        });
    }
    function junction(g,x,y,main,bank) {
        // A T junction has only one east-west arm at the river quay.
        stamp(g,'junction'+main+bank,x-98,y-98,196,196,a=>{
            const col=main?'#605e6b':'#786969';
            const base=bank===-1?52:43,end=bank===1?144:153;
            a.r(base,43,end-base,110,col);
            const r=rng('junction'+bank);
            for(let i=0;i<125;i++)a.hl(base+r()*(end-base-4),43+r()*109,1+r()*4,'#29263a2b');
            for(let j=0;j<8;j++){
                const q=56+11*j;
                for(const u of [-1,1]){
                    const b=u<0?17:161;
                    if(bank!==u)a.r(b,q,18,6,'#d2baa0').hl(b,q,18,'#e3d4bc');
                    a.r(q,b,6,18,'#d2baa0').hl(q,b,6,'#eee2c8');
                }
            }
            a.r(58,187,35,3,'#d7c3a8').r(103,6,35,3,'#d7c3a8');
            if(bank!==-1)a.r(6,103,3,35,'#d7c3a8');
            if(bank!==1)a.r(187,58,3,35,'#d7c3a8');
            if(!main){
                for(let i=0;i<4;i++)for(const u of [-1,1]){
                    if(bank===u)continue;
                    const px=98+u*52,py=98-u*(8+i*10);
                    a.poly([[px,py],[px+5*u,py-3],[px+5*u,py+3]],'#e4c69e');
                }
            }
        });
    }
    const visible=(cx,cy,x,y,pad=98)=>x>=cx-pad&&y>=cy-pad&&x<=cx+Game.VW+pad&&y<=cy+Game.VH+pad;
    function roads(g,cx,cy){
        const {xs,ys,left,right,bridges}=CairoAtlas;
        const w=Game.VW,h=Game.VH;
        for(const x of xs){
            if(x<cx-55||x>cx+w+55)continue;
            for(const y of ys)if(y<cy+h&&y+576>cy)lane(g,x,y,576,true,x%1680===0||x===2760||x===3960);
        }
        for(const y of ys){
            if(y<cy-100||y>cy+h+100)continue;
            const main=bridges.includes(y);
            for(let i=1;i<xs.length;i++){
                const l=xs[i-1],r=xs[i];
                if(r<cx||l>cx+w)continue;
                if(l<left&&r>right){
                    if(main){lane(g,l,y,left-l,false,main);lane(g,right,y,r-right,false,main);}
                }else lane(g,l,y,r-l,false,main);
            }
            for(const x of xs)if(visible(cx,cy,x,y)){
                const bank=main?0:x===2760?1:x===3960?-1:0;
                junction(g,x,y,main,bank);
                for(const u of [-1,1])for(const v of [-1,1]){
                    const i=x+u*73,j=y+v*73;
                    if(u===bank||i<0||j<0||i>CairoAtlas.width||j>CairoAtlas.height)continue;
                    if(!main&&(x/840+y/576)%2)continue;
                    const d=CairoAtlas.districtAt(i,j);
                    stamp(g,'inlay'+d.id,i-15,j-9,31,19,a=>star(a,15,9,14,palette[d.id][1]));
                }
            }
        }
    }
    // Southbound windscreens catch the sky. Vans on the return trip have
    // split rear windows, a painted luggage rack and double brake lights.
    function vertical(g,x,y,kind,dir){
        const van=kind===3, taxi=kind===0, back=dir<0;
        const col=['#eae2cc','#b84a32','#408085','#e6dcc4','#4c6072'][kind];
        const shade1=shade(col,-.35), hi=shade(col,.36);
        stamp(g,'motor'+kind+dir,x-24,y-30,48,64,a=>{
            a.ell(25,33,22,26,'#24172d68').ell(24,46,21,14,'#20152e77');
            const roof=van?4:10,hood=van?32:30;
            for(const i of [8,35]){
                a.r(i,13,5,12,ink).r(i,45,5,13,ink).vl(i+1,49,7,'#46394d');
            }
            a.r(7,roof+6,34,48-roof,ink).r(10,roof+2,28,49-roof,col)
             .r(8,roof+9,32,42-roof,shade1).hl(10,51,28,ink);
            if(!van){
                a.r(10,5,28,9,ink).r(11,6,26,6,col).hl(12,6,24,hi)
                    .poly([[10,15],[13,10],[35,10],[38,15]],'#294052').hl(14,11,20,'#7096a7');
            }
            const top=van?2:15;
            a.r(10,top,28,hood-top,ink).r(11,top+1,26,hood-top-1,col)
             .hl(12,top+1,24,hi).vl(11,top+2,hood-top-3,hi).vl(36,top+1,hood-top-1,shade1)
             .r(9,hood-1,30,13,ink).r(10,hood,28,9,'#446475')
             .hl(11,hood,25,'#afd2d3').line(18,hood+1,12,hood+7,'#7b9ca1').hl(11,hood+9,26,'#182638');
            if(!back)a.r(26,hood+3,6,6,ink).r(27,hood+4,4,4,'#c78964').hl(27,hood+4,4,ink);
            else a.vl(23,hood,10,ink).hl(14,hood+6,21,'#567889');
            for(const i of [3,39])a.r(i,hood+2,6,4,ink).hl(i+1,hood+2,4,hi);
            a.r(9,41,30,10,col).hl(10,41,28,hi).r(9,47,30,5,shade1).r(8,51,32,3,ink).hl(10,51,28,'#b0af9d');
            if(back&&van)a.vl(23,40,11,ink).hl(13,45,5,ink).hl(30,45,5,ink);
            if(!back)a.r(17,47,14,4,ink).hl(19,48,10,'#7c827f');
            a.r(20,51,8,3,'#ffdfaa').hl(21,52,5,'#74606a');
            for(const i of [10,32])a.r(i,47,6,4,ink).r(i+1,47,4,3,back?'#ff5832':'#fff5c3').hl(i+1,47,4,back?'#ffc271':'#fff4e5');
            if(taxi)a.r(18,19,12,6,ink).r(19,20,10,4,'#ffb94d').hl(20,22,8,ink);
            if(van)for(let i=13;i<36;i+=5)a.vl(i,5,24,'#9f9686').vl(i+1,5,24,hi);
        });
    }
    // Phase-lock each pair of approaching vehicles to the green lights.
    // Hermite interpolation keeps wheel speed continuous where short streets
    // meet long ones. The river span has no intersection in its middle.
    const period=9;
    const clock=t=>Game.set.motion===1?18:t;
    function hiding(x,y){
        const trip=Game.state==='cairo'&&Cairo.current?.trip;
        return trip&&Math.hypot(trip.x-x,trip.y-y)<118;
    }
    function traffic(cx,cy,t,paint){
        const {xs,ys,bridges}=CairoAtlas;
        function along(nodes,cross,v,index){
            const edge=v?Game.VH:Game.VW, origin=v?cy:cx;
            for(let i=0;i<nodes.length-1;i++){
                const l=nodes[i],r=nodes[i+1],len=r-l;
                if(r<origin-96||l>origin+edge+96)continue;
                const m0=(len+(i?l-nodes[i-1]:len))*.5;
                const m1=(len+(i+2<nodes.length?nodes[i+2]-r:len))*.5;
                for(const dir of [-1,1])for(let k=0;k<2;k++){
                    const phase=(v?4.5:0)+1.3+k*1.8+.36*(hash2(index,4*k+dir)-.5);
                    const turn=(t-phase)/period, cycle=Math.floor(turn);
                    const seed=hash2(index*17+dir*3+k,(cycle-i*dir)%97+97);
                    if(seed<.19)continue;
                    const p=dir===1?turn-cycle:1-(turn-cycle);
                    const pos=l+len*p+p*(1-p)*((m0-len)*(1-p)-(m1-len)*p);
                    if(pos<origin-94||pos>origin+edge+94)continue;
                    const x=v?cross-dir*22:Math.round(pos), y=v?Math.round(pos):cross+dir*22+12;
                    if(hiding(x,y))continue;
                    paint(x,y,Math.floor((seed-.19)*5/.81),dir,v);
                }
            }
        }
        for(const y of bridges)if(y>=cy-72&&y<=cy+Game.VH+72)along(xs,y,false,y);
        for(const x of xs)if(x>0&&x<CairoAtlas.width&&x>=cx-75&&x<=cx+Game.VW+75)along(ys,x,true,x);
    }
    const bulbs=['#ff6147','#ffcb5a','#51e6b3'];
    function activeBulb(t,v){
        const p=(t+(v?4.5:0))%period;
        return p<3.75?2:p<4.5?1:0;
    }
    function eachSignal(cx,cy,t,paint){
        for(const x of CairoAtlas.xs)for(const y of CairoAtlas.bridges){
            if(!visible(cx,cy,x,y,110))continue;
            for(const d of [-1,1]){
                if(x===2760&&d===1||x===3960&&d===-1)continue;
                paint(x+d*59,y-d*59,activeBulb(t,false));
                paint(x+d*59,y+d*59,activeBulb(t,true));
            }
        }
    }
    function signal(a,x,y,lit){
        a.ell(x+7,y,11,3,shadow).r(x-4,y-3,9,4,ink).r(x-1,y-25,3,23,ink).vl(x,y-25,22,'#bea87d')
         .r(x-4,y-41,9,19,ink).vl(x-4,y-40,17,brass).hl(x-4,y-41,8,'#ffe4af').hl(x-6,y-42,12,ink);
        for(let i=0;i<3;i++)a.ell(x,y-37+6*i,2,2,i===lit?bulbs[i]:'#53404a');
    }
    function cone(a,x,y){
        a.ell(x+4,y,9,2,shadow).r(x-6,y-3,12,4,ink)
         .poly([[x-4,y-3],[x-1,y-13],[x+1,y-13],[x+4,y-3]],'#ef6134').hl(x-2,y-7,5,'#fff2cf').hl(x-4,y-3,9,brass);
    }
    function localTraffic(g,cx,cy){
        const a=pa(g);
        for(const b of CairoAtlas.blocks){
            if(b.y===0||CairoAtlas.bridges.includes(b.y))continue;
            const west=b.x+172,east=b.x+b.w-166;
            if(visible(cx,cy,west,b.y,106)&&!hiding(west,b.y)){
                if(b.i%11===0){
                    vehicle(g,west,b.y-12,3,-1);
                    for(const i of [-60,-41,49,70])cone(a,west+i,b.y-7);
                    for(let i=-26;i<42;i+=19)a.r(west+i,b.y-8,16,7,'#593733').r(west+i,b.y-8,14,3,'#de925b');
                }else vehicle(g,west,b.y-14,1+b.i%4,-1);
            }
            if(visible(cx,cy,east,b.y,106)&&!hiding(east,b.y)&&b.i%3!==0)vehicle(g,east,b.y+41,(b.i+2)%5,1);
        }
    }
    function eachLight(cx,cy,paint){
        for(const b of CairoAtlas.blocks){
            if(b.x>cx+Game.VW+80 || b.y>cy+Game.VH+80 || b.x+b.w<cx-80 || b.y+b.h<cy-80)continue;
            const count=b.w===540?2:3;
            for(let i=0;i<count;i++){
                const u=b.x+Math.round((i+.5)*b.w/count)+(i===0?-18:i===count-1?18:0);
                for(const y of [b.y+58,b.y+b.h-58]){
                    // Leave room for the district plate and the taxi-rank sign.
                    const dx=u%CairoAtlas.dw-1680,dy=y%CairoAtlas.dh-1152;
                    if(Math.abs(dx)<150&&Math.abs(dy)<60&&dx*dy>0)continue;
                    if(visible(cx,cy,u,y,78))paint(u,y);
                }
            }
            for(const x of [b.x+58,b.x+b.w-58])for(const y of [b.y+155,b.y+421])
                if(visible(cx,cy,x,y,78))paint(x,y);
        }
    }
    function plaza(g,cx,cy,t,districts) {
        const a=pa(g);
        eachLight(cx,cy,(x,y)=>stamp(g,'curbLamp',x-10,y-61,34,67,p=>lamp(p,10,61)));
        eachSignal(cx,cy,t,(x,y,lit)=>stamp(g,'signal'+lit,x-8,y-44,28,50,p=>signal(p,8,44,lit)));
        for(const d of districts){
            const x=d.x+1680-130,y=d.y+1152-62;
            if(!visible(cx,cy,x,y,108))continue;
            const name=d.name.toUpperCase(),trim=palette[d.id][1],w=Txt.width(name)+14;
            for(const i of [-16,16])a.r(x+i,y-33,4,33,ink).vl(x+i+1,y-32,31,brass);
            const u=x-(w>>1);
            a.r(u-2,y-51,w+4,21,ink).r(u-1,y-50,w+2,19,'#ffdeb2').r(u,y-49,w,17,shade(trim,-.42));
            Txt.draw(g,name,x,y-47,{col:'#fff7dc',align:'center'});
        }
    }
    function draw(g,cx,cy,t,hour,districts,places){
        t=clock(t);
        g.save();g.translate(-Math.round(cx),-Math.round(cy));
        ground(g,cx,cy,districts);
        roads(g,cx,cy);
        if(cx+Game.VW>=CairoAtlas.left-80&&cx<=CairoAtlas.right+80)
            CairoNile.draw(g,cx,cy,t,hour);
        localTraffic(g,cx,cy);
        traffic(cx,cy,t,(x,y,k,dir,v)=>(v?vertical:vehicle)(g,x,y,k,dir));
        plaza(g,cx,cy,t,districts);
        g.restore();
    }
    function glow(g,x,y,r,ratio,color) {
        const h=Math.ceil(r*ratio);
        stamp(g,'glow'+color+r+':'+ratio,x-r,y-h,r*2,h*2,(_,p)=>{
            p.translate(r,h);p.scale(1,ratio);
            const grad=p.createRadialGradient(0,0,0,0,0,r);
            grad.addColorStop(0,color+'c0'); grad.addColorStop(.42,color+'60'); grad.addColorStop(1,color+'00');
            p.fillStyle=grad;p.fillRect(-r,-r,r*2,r*2);
        });
    }
    function light(g,cx,cy,t,hour,districts,places) {
        const clamp=q=>Math.min(1,Math.max(0,q));
        const night=clamp((Math.abs(hour-12.25)-5.45)/1.6);
        const dusk=clamp(1-Math.abs(Math.abs(hour-12.25)-5.85)/1.4);
        if(!night&&!dusk) return;
        t=clock(t);
        g.save();
        function tint(color,amount) {
            g.fillStyle=color; g.globalAlpha=amount; g.fillRect(0,0,Game.VW,Game.VH);
        }
        g.globalCompositeOperation='multiply';
        tint('#ff9765',dusk*.36); tint('#6677af',night*.81);
        if(!night){g.restore();return;}
        g.globalCompositeOperation='source-over';
        tint('#1a1f50',night*.12);
        g.translate(-Math.round(cx),-Math.round(cy));
        g.globalCompositeOperation='lighter';
        g.globalAlpha=.84*night;
        function visible(x,y) {
            return x>cx-100&&x<cx+Game.VW+100&&y>cy-80&&y<cy+Game.VH+100;
        }
        function litLamp(x,y) {
            if(!visible(x,y)) return;
            glow(g,x,y,65,.52,'#ef8733');
            glow(g,x,y-45,24,1,'#ff942c');
            glow(g,x,y-45,9,1,'#fff498');
        }
        eachLight(cx,cy,litLamp);
        eachSignal(cx,cy,t,(x,y,lit)=>glow(g,x,y-37+6*lit,8,1,bulbs[lit]));
        if(cx+Game.VW>=CairoAtlas.left-80&&cx<=CairoAtlas.right+80)
            CairoNile.light(g,cx,cy,t,hour);
        for(const p of places) {
            if(!visible(p.x,p.y)) continue;
            glow(g,p.x,p.y-4,69,.58,'#ef853d');
            glow(g,p.x,p.y-17,33,1,'#9d4e1e');
            if(p.id!=='gate' && p.id!=='shrine' && p.id!=='tomb') {
                for(const side of [-1,1]) glow(g,p.x+71*side,p.y-40,42,1,'#a05e2a');
            }
        }
        traffic(cx,cy,t,(x,y,k,dir,v)=>{
            if(v){
                for(const d of [-11,11]){
                    glow(g,x+d,y+dir*37,26,.98,'#fcbc64');
                    glow(g,x+d,y-dir*13,10,.7,'#f13523');
                }
            }else{
                glow(g,x+dir*47,y-8,39,.38,'#fcbc64');
                glow(g,x-dir*31,y-13,10,.7,'#f13523');
            }
        });
        g.restore();
    }
    function taxi(g,x,y,dir=1){vehicle(g,x,y,0,dir);}
    return {draw,light,taxi,vehicle,vertical,palm,tree,planter,bench,lamp};
})();
