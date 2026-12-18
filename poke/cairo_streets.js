// Cairo • street furniture, traffic and the Nile. All dimensions are in world pixels.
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

    // Limestone, mosaic inlay, and the orchard walls that mark district boundaries.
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
    function pavement(a,d,r) {
        const [base,trim]=palette[d.id], small=d.id==='khan'||d.id==='dead';
        const h=small?9:13, w=small?18:26;
        a.r(0,0,960,704,shade(base,-.10));
        const tones=[-.045,-.015,0,.012,.03,.05,.075].map(n=>shade(base,n));
        for(let y=0;y<704;y+=h) {
            for(let x=-((y/h)%2)*w/2;x<960;x+=w) {
                const col=tones[Math.floor(r()*tones.length)];
                a.r(x,y,w-1,h-1,col);
                if(r()<.72) a.hl(x+1,y,Math.floor(w*r()),'#fff2b52c');
                if(r()<.54) a.r(x+r()*w,y+1+r()*(h-2),1+r()*4,1,'#6e394320');
                if(r()<.08) a.line(x,y,x+4,y+2,'#7546352c').px(x+4,y+3,'#fff0bf66');
            }
        }
        // Shaded walkways and contrasting stone kerbs.
        for(const y of [56,277,426,620,673]) {
            a.r(0,y,960,5,'#83604e65').r(0,y+1,960,2,'#ffe49d96');
            for(let x=0;x<960;x+=14) a.r(x,y+1,5,3,trim+'ad');
        }
        for(const x of [18,416,538,937]) {
            a.r(x,0,5,704,'#83604e62').r(x+1,0,2,704,'#ffe49d84');
            for(let y=0;y<704;y+=10) a.r(x+1,y,3,4,trim+'ad');
        }
        for(const x of [204,742]) star(a,x,649,42,trim);
        // Scattered palm leaflets and grit, sparse enough to preserve the path.
        for(let k=0;k<220;k++) {
            const x=r()*960,y=r()*704;
            for(let j=0;j<3;j++) {
                const u=x+r()*26,v=y+r()*11;
                a.hl(u,v,2+r()*5,'#63333043').hl(u,v-1,1+r()*3,k%4?'#f9de9cb0':'#99834e');
            }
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
    function road(a,d,r) {
        const asphalt=d.id==='dead'?'#866c61':'#62606a';
        a.r(426,0,108,704,'#4b3741').r(428,0,104,704,'#bf9a76')
            .r(434,0,92,704,'#453a48').r(437,0,86,704,asphalt);
        a.r(0,291,960,122,'#4b3741').r(0,293,960,118,'#ad7f5b')
            .r(0,299,960,106,'#453a48').r(0,302,960,100,asphalt);
        a.r(434,284,92,136,asphalt);
        for(const x of [426,526]) for(let y=0;y<704;y+=16) {
            if (y>=284 && y<416) continue;
            a.r(x,y,8,15,y%32?'#e6bd87':'#524653').vl(x,y,15,y%32?'#ffe2ab':'#7d6260');
        }
        for(let x=0;x<960;x+=20) {
            if (x>=430&&x<520) continue;
            for(const y of [292,405]) a.r(x,y,19,7,x%40?'#e6bd87':'#524653').hl(x,y,19,x%40?'#ffe2ab':'#7d6260');
        }
        for(const x of [445,468,489,512]) a.r(x,0,4,273,'#261d331b').r(x,431,4,273,'#261d331b');
        for(const y of [312,331,361,381]) a.r(0,y,960,6,'#261d3321');
        for(let x=0;x<960;x+=40) if(x<380||x>550) a.r(x,351,21,2,'#d1b588').hl(x,353,22,'#824b43');
        for(let y=0;y<704;y+=32) if(y<245||y>430) a.r(479,y,2,16,'#e2c696');
        for(let j=0;j<8;j++) {
            for(const x of [390,545]) a.r(x,305+12*j,23,6,'#c9b7a1');
            for(const y of [266,418]) a.r(441+j*10,y,5,17,'#c9b7a1');
        }
        for(let i=0;i<3000;i++) {
            const horizontal=r()<.6, x=horizontal?r()*960:437+r()*86, y=horizontal?302+r()*100:r()*704;
            a.hl(x,y,1+r()*6,r()<.5?'#e2b28732':'#22152f36');
        }
        for(const x of [84,362,580,866]) for(const y of [303,395]) {
            a.r(x,y,16,5,'#393140');
            for(let j=1;j<16;j+=3) a.vl(x+j,y,4,'#8e7c70');
        }
        for(const y of [151,515]) for(const x of [456,505]){
            a.ell(x,y,10,6,'#3c3543').ell(x,y,9,5,'#797175').ell(x,y,7,4,'#504453');
            for(let i=-5;i<6;i+=3) a.vl(x+i,y-2,5,'#78666a');
        }
    }

    // Paper garlands hang from the roof poles over the market and the wedding hall.
    function garland(a,x,y,w) {
        const colors=['#d24334','#efb548','#268079','#ffe3ad','#b44969'];
        for(let i=0;i<w;i++) {
            const h=y+Math.round(Math.sin(i*Math.PI/w)*17);
            a.px(x+i,h,'#552e36');
            if(i%11===4){
                const col=colors[Math.floor(i/11)%colors.length];
                a.poly([[x+i-4,h+1],[x+i+4,h+1],[x+i,h+10]],col).hl(x+i-3,h+1,7,shade(col,.3));
            }
        }
        for (const u of [x,x+w]) a.r(u-1,y-6,3,39,iron).vl(u-1,y-5,37,brass)
            .ell(u,y-7,2,2,brass).hl(u-1,y+33,7,shadow);
    }

    function streetLamps(d) {
        const xs=d.x===0?[54,362,734]:d.x===960?[219,596,898]:[80,364,598,882];
        const lamps=[];
        for(const x of xs) for(const y of [283,612]) lamps.push([x,y]);
        return lamps;
    }
    function district(g,d) {
        stamp(g,d.id,d.x,d.y,960,704,(a,p)=>{
            const r=rng(d.id), trim=palette[d.id][1];
            pavement(a,d,r);
            road(a,d,r);
            for(const [x,y] of streetLamps(d)) lamp(a,x,y);
            const xs=d.x===0?[46,366,729]:d.x===960?[198,561,906]:[72,388,575,882];
            for (let i=0;i<xs.length;i++) {
                const x=xs[i], color=['#bf3752','#e6912f','#ee6440','#9b3e70'][i];
                if(d.id!=='dead') {
                    for(const y of [202,537]) {
                        if(d.id==='zamalek' || (d.id==='downtown' || d.id==='coptic' || d.id==='shubra') && (i+y)%2===0)
                            tree(p,x,y,i%3,d.id==='zamalek'||d.id==='shubra');
                        else palm(p,x,y,(i+y)%3);
                    }
                } else {
                    for(const y of [173,503]) {
                        a.ell(x+9,y+17,37,9,shadow);
                        for(let j=0;j<16;j++) {
                            const u=x+r()*40-20,v=y+r()*22;
                            a.r(u,v-5,13,7,'#89563c').r(u,v-7,12,6,'#c38755').hl(u,v-7,11,'#f5b575');
                        }
                    }
                }
                for(const y of [209,548]) planter(a,x-23,y,46,x+y,color);
            }
            for(const x of [330,563]) {
                bench(a,x,42);
                planter(a,x-35,690,70,x,trim);
            }
            // The edges of each quarter have a continuous band of bougainvillea.
            const strip=d.x===960?208:43, end=d.x===0?714:906;
            for(let x=strip;x<end;x+=114) {
                if(Math.abs(x-480)<120) continue;
                if(d.id!=='dead'&&Math.abs(x-320)>60&&Math.abs(x-545)>60) planter(a,x,24,53,x,trim);
            }
            if(d.id==='khan'||d.id==='shubra') {
                garland(a,386,105,188);
                garland(a,386,467,188);
            }
            for(const x of [389,565]) for(const y of [594,278]) {
                a.ell(x,y,8,2,shadow).r(x-3,y-11,6,11,ink).r(x-2,y-11,3,10,iron).hl(x-3,y-10,6,brass);
            }
        });
    }
    // The east and west quays. The pair of bridges match the walkable road edges.
    function canal(g) {
        stamp(g,'canal',766,0,376,1408,a=>{
            const r=rng('Corniche');
            for(let x=0;x<376;x++) {
                const d=Math.min(x,375-x);
                a.vl(x,0,1408,mix('#164054','#318984',Math.min(1,d/110)));
            }
            for(let i=0;i<5700;i++) {
                const x=r()*376,y=r()*1408;
                a.hl(x,y,r()*17,r()<.48?'#8accc538':'#1226532b');
                if(i%7===0) a.hl(x+3,y+2,3+r()*8,'#bae9c933');
            }
            for(const x of [0,350]) {
                a.r(x,0,23,1408,ink).r(x+1,0,20,1408,'#977255').r(x+4,0,14,1408,'#e7bf90');
                for(let y=0;y<1408;y+=16) {
                    a.hl(x,y,22,'#664636').hl(x+1,y+1,20,'#fff0ba');
                    a.r(x+10,y-6,5,7,iron).hl(x+10,y-6,5,brass);
                }
                a.vl(x+11,0,1408,iron);
                if(x) a.r(x+23,0,3,1408,'#b58868');
                for(let y=0;y<1408;y+=88) {
                    if(Math.abs(y%704-352)<96) continue;
                    a.r(x+6,y-6,12,13,ink).r(x+7,y-5,10,10,'#bd8763').r(x+8,y-5,8,6,'#f6dba5');
                }
            }
            for(const y of [352,1056]) {
                for(let j=0;j<5;j++) a.r(23,y+48+7*j,327,7,['#111929c7','#101938a0','#0b143875','#0c20384c','#0d1c2c26'][j]);
            }
        });
    }
    function felucca(g,x,y,dir,n) {
        g.save(); g.translate(Math.round(x),Math.round(y)); g.scale(dir,1);
        stamp(g,'sail'+n,-62,-97,126,137,a=>{
            const trim=['#ae4938','#2a8993','#cf8136'][n];
            a.ell(64,98,52,7,'#11244499');
            for(let i=0;i<20;i++) {
                const u=15+Math.sin(i*3)*6+i*3;
                a.hl(u,104+i,94-4*i,i%3?'#ffc29141':'#edd3a25a');
            }
            a.poly([[10,85],[108,83],[119,78],[109,93],[98,98],[24,98]],ink)
              .poly([[13,86],[109,84],[115,82],[107,91],[26,94]],'#f2dca5')
              .hl(27,94,73,trim).hl(29,95,69,'#ecac5c');
            a.vl(66,22,65,'#452c34').vl(67,22,65,'#d49152')
              .line(14,86,90,6,ink).line(91,7,115,82,'#c19666');
            a.poly([[20,78],[88,8],[85,45],[94,77],[69,71],[43,73]],'#dbab71')
              .poly([[23,76],[86,12],[79,42],[84,68],[57,65]],'#fff1c3')
              .poly([[25,76],[71,33],[65,61]],'#fff8e5')
              .line(19,75,90,6,'#775142').line(19,74,90,5,'#f4bd77')
              .poly([[89,6],[70,7],[74,4],[69,3],[90,3]],trim);
            a.r(37,78,24,7,'#805531').r(35,75,28,4,trim).hl(36,75,26,'#ffcc79');
            a.r(92,77,6,8,'#2d4658').r(93,73,4,5,'#bd7150').hl(92,73,6,'#fff3bc');
            for(let i=30;i<100;i+=10) a.r(i,87,6,3,trim).hl(i+1,87,4,'#ffa848');
            for(let i=0;i<13;i++) {
                a.hl(8+hash2(i,n)*29,98+hash2(i,3)*5,3+hash2(i,1)*9,'#9accc4');
                a.hl(85+hash2(i,3)*29,93+hash2(i,n)*7,2+hash2(i,1)*7,'#b6dfce');
            }
        });
        g.restore();
    }
    function bridge(g,y) {
        stamp(g,'bridge',743,y-107,418,178,a=>{
            a.r(46,156,327,12,ink).r(47,158,325,7,'#794f45').hl(47,158,325,'#bb8252');
            a.r(22,55,377,104,'#62606a');
            const r=rng('bridge grit');
            for(const yy of [67,86,116,136]) a.r(46,yy,327,6,'#261d3321');
            for(let i=0;i<650;i++) a.hl(46+r()*320,55+r()*103,r()*7,r()<.5?'#e2b28732':'#22152f36');
            for(let x=57;x<368;x+=40) a.r(x,106,21,2,'#dfbe8e');
            for(const j of [54,159]) {
                a.r(21,j-5,376,7,ink).r(21,j-4,376,4,'#b28762').hl(21,j-4,376,'#ffe5a3');
                for(let x=25;x<395;x+=7) a.vl(x,j-14,9,ink);
                a.r(21,j-16,376,2,iron).hl(21,j-16,376,'#d0aa72');
                for(const x of [36,122,209,296,382]) {
                    a.r(x-6,j-19,13,19,ink).r(x-5,j-17,11,15,'#b98759').hl(x-6,j-19,13,'#f9cc87')
                        .r(x-3,j-14,6,10,'#785146');
                    if(j===54) lamp(a,x,j-2);
                }
            }
        });
    }
    function river(g,cy,t,hour) {
        canal(g);
        const a=pa(g);
        for(let i=0;i<900;i++) {
            const y=hash2(i,42)*1408;
            if(y<cy-3||y>cy+Game.VH+2) continue;
            const x=791+hash2(i,28)*305, n=Math.sin(i*.02+t*1.4);
            a.hl(x+4*n,y+Math.sin(i+t),3+7*(1+n),i%5?'#7cd0cdad':'#ffe9adba');
            if(i%4===0) a.hl(x+2*n,y+2,5,'#95dcd685');
        }
        for(let i=0;i<3;i++) {
            const y=(t*8+i*537)%1580-40;
            if(y>cy-40 && y<cy+Game.VH+100) felucca(g,i===1?1027:865,y+Math.sin(t*2),i===1?-1:1,i);
        }
        for(const y of [352,1056]) if(y>cy-100&&y<cy+Game.VH+120) bridge(g,y);
    }

    function clock(t) {
        return Game.set && Game.set.motion===1 ? 18 : t;
    }
    function traffic(cx,cy,t,paint) {
        for(const y of [352,1056]) {
            if(y<cy-60||y>cy+Game.VH+80) continue;
            for(let i=0;i<15;i++) {
                const dir=i%2?-1:1;
                const x=((dir*62*t+i*273+y*7)%4096+4096)%4096-128;
                if(x<cx-90||x>cx+Game.VW+90) continue;
                paint(x,y+(dir<0?-21:10),i%5,dir);
            }
        }
    }
    function draw(g,cx,cy,t,hour,districts,places) {
        t=clock(t);
        g.save(); g.translate(-Math.round(cx), -Math.round(cy));
        for(const d of districts) {
            if(d.x>cx+Game.VW||d.x+960<cx||d.y>cy+Game.VH||d.y+704<cy) continue;
            district(g,d);
        }
        if(cx<1150&&cx+Game.VW>740) river(g,cy,t,hour);
        traffic(cx,cy,t,(x,y,k,dir)=>vehicle(g,x,y,k,dir));
        g.restore();
    }
    function glow(g,x,y,r,ratio,color) {
        g.save();
        g.translate(Math.round(x),Math.round(y)); g.scale(1,ratio);
        const grad=g.createRadialGradient(0,0,0,0,0,r);
        grad.addColorStop(0,color+'c0'); grad.addColorStop(.42,color+'60'); grad.addColorStop(1,color+'00');
        g.fillStyle=grad; g.fillRect(-r,-r,r*2,r*2);
        g.restore();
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
        for(const d of districts) for(const [u,v] of streetLamps(d)) litLamp(d.x+u,d.y+v);
        for(const y of [352,1056]) for(const x of [779,865,952,1039,1125]) litLamp(x,y-55);
        for(const p of places) {
            if(!visible(p.x,p.y)) continue;
            glow(g,p.x,p.y-4,69,.58,'#ef853d');
            glow(g,p.x,p.y-17,33,1,'#9d4e1e');
            if(p.id!=='gate' && p.id!=='shrine' && p.id!=='tomb') {
                for(const side of [-1,1]) glow(g,p.x+71*side,p.y-40,42,1,'#a05e2a');
            }
        }
        for(const d of districts) {
            if(d.id!=='khan'&&d.id!=='shubra') continue;
            for(const v of [105,467]) for(let i=4;i<188;i+=33) {
                const x=d.x+386+i, y=d.y+v+Math.sin(i*Math.PI/188)*17+5;
                if(!visible(x,y)) continue;
                glow(g,x,y,16,1,'#ff8739');
                glow(g,x,y,4,1,'#fff79a');
            }
        }
        traffic(cx,cy,t,(x,y,k,dir)=>{
            glow(g,x+dir*47,y-8,39,.38,'#fcbc64');
            glow(g,x-dir*31,y-13,10,.7,'#f13523');
        });
        if(cx<1142&&cx+Game.VW>765) {
            const a=pa(g);
            for(const y of [352,1056]) for(const x of [865,952,1039]) {
                if(!visible(x,y+100)) continue;
                for(let j=0;j<37;j++) {
                    const u=x+Math.sin(t*1.4+j)*7+hash2(x,j)*14-12;
                    a.hl(u,y+65+j*2,1+hash2(y,j)*14,j%3?'#fd852d86':'#f8cf8ace');
                }
            }
        }
        g.restore();
    }
    function taxi(g,x,y,dir=1) { vehicle(g,x,y,0,dir); }
    return {draw,light,taxi};
})();
