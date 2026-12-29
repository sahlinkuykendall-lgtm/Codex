// Alexandria • painted stone, the Corniche gardens and the two electric tram lines.
// Props, occlusion and the collision list share anchors. Nothing here owns a story flag.
// Source silhouettes are cached by sprite. These masks are local to the
// art, so moving the camera never moves a shadow across the paving.
const AlexLight=(()=>{
    const masks=new WeakMap();
    const strength=()=>typeof DepthFX==='undefined'?0:[0,.5,1][DepthFX.level()]||0;
    function mask(image,lit=false){
        if(!masks.has(image))masks.set(image,[]);
        const m=masks.get(image),k=lit?1:0;
        if(!m[k]){
            const [tile,g]=mk(image.width,image.height);
            g.drawImage(image,0,0);g.globalCompositeOperation='source-in';
            g.fillStyle=lit?'#ffffcf':'#171433';g.fillRect(0,0,image.width,image.height);
            if(lit){
                g.globalCompositeOperation='destination-out';
                g.drawImage(image,1,1);
            }
            m[k]=tile;
        }
        return m[k];
    }
    function direction(h){
        return -Math.sin(h*Math.PI/12);
    }
    function cast(g,image,x,y,anchor,base,h,scale=1,inside=false){
        const n=strength();if(!n)return;
        if(typeof Sunlight!=='undefined'){
            if(inside&&Alex.current)Sunlight.begin('alex',Alex.current);
            Sunlight.cast(g,image,x,y,anchor,base,h,inside,base>160,true);
            return;
        }
        const night=h<6||h>=18,dir=inside?Math.max(-.55,Math.min(.55,(x-240)/225)):direction(h);
        const dx=inside?dir:night ? .18 : -dir*.69;
        const dy=inside ? .42 : night ? .35 : .26+Math.abs(dir)*.26;
        const tile=mask(image);
        g.save();g.translate(Math.round(x),Math.round(y));
        g.transform(1,0,-dx*scale,-dy*scale,0,0);
        g.globalAlpha*=n*(inside ? .39 : night ? .32 : .34);
        g.drawImage(tile,0,0,tile.width,base,-anchor,-base,tile.width,base);
        g.restore();
    }
    function rim(g,image,x,y,alpha){
        const n=strength();if(!n)return;
        g.save();g.globalAlpha*=n*alpha;
        g.drawImage(mask(image,true),Math.round(x),Math.round(y));g.restore();
    }
    function pool(g,x,y,r,height,col,a){
        // The footprint is clipped to a source-local ellipse, independent of
        // screen size. No readback or page-wide composite pass is required.
        g.save();g.translate(Math.round(x),Math.round(y));g.scale(1,height/r);
        const glow=g.createRadialGradient(0,0,0,0,0,r);
        glow.addColorStop(0,col);glow.addColorStop(.46,col+'8f');glow.addColorStop(1,col+'00');
        g.globalAlpha*=a;g.fillStyle=glow;g.fillRect(-r,-r,r*2,r*2);
        g.restore();
    }
    function lantern(g,x,y,h,r=1){
        const a=pa(g);
        const clipped=typeof Sunlight!=='undefined'&&Sunlight.clipWorld(g,x,y,Math.max(92,h+45));
        pool(g,x,y,43*r,39*r,'#ff9739',.28);
        pool(g,x,y,16*r,16*r,'#ffd358',.48);
        pool(g,x,y+h,67*r,25*r,'#ffb955',.33);
        a.poly([[x-3,y+2],[x+3,y+2],[x+26*r,y+h],[x-25*r,y+h]],'#ffbf4730')
            .ell(x,y+h,18*r,4*r,'#ffce7545').hl(x-5,y+h,12,'#ffea957b');
        if(clipped)g.restore();
    }
    return {cast,rim,pool,strength,lantern};
})();
const AlexStreets=(()=>{
    const {floor,round,min,max,abs,sin,cos,sqrt}=Math;
    const ink='#29253a',sea='#18667a',brass='#e5a959',chalk='#ffedc1',shadow='#311e4548';
    const art=new Map(),blocks=[],props=[],gardens=[],routes=[];
    function stamp(g,key,x,y,w,h,paint){
        let tile=art.get(key);
        if(!tile){
            const [surface,p]=mk(w,h);
            paint(pa(p),p);art.set(key,tile=surface);
        }
        g.drawImage(tile,round(x),round(y));
    }
    // Little border mosaics at changes of grade. The central walkways stay clear.
    function compass(a,x,y,r,col){
        for(const [f,tint] of [[1,'#975d45'],[.93,chalk],[.82,col],[.74,'#edc996']]){
            a.ell(x,y,round(r*f),round(r*f*.51),tint);
        }
        for(let i=0;i<8;i++){
            const z=i*Math.PI/4,k=r*(i%2?.46:.69),u=r*.16;
            const tip=[x+k*cos(z),y+.51*k*sin(z)];
            for(const d of [-1,1])a.poly([[x,y],tip,[x+u*cos(z+d*.75),y+.51*u*sin(z+d*.75)]],d>0?col:'#b37c53');
        }
        a.ell(x,y,3,2,chalk);
    }
    function tile(g,x,y,i){
        stamp(g,'stone'+i,x,y,200,140,a=>{
            const base=['#e1c8a3','#d5b899','#e7c698','#dfb693','#dbbc99'][i];
            const r=rng('steps'+i),cols=[-.025,-.01,0,.022,.05].map(f=>shade(base,f));
            a.r(0,0,200,140,shade(base,-.095));
            for(let v=0;v<140;v+=14)for(let u=v%28?0:-10;u<200;u+=20){
                a.r(u,v,19,13,cols[floor(r()*5)]).hl(u+1,v,5+13*r(),'#fff2c33a');
                if(r()<.55)a.hl(u+2+r()*12,v+3+r()*9,1+3*r(),'#56233823');
                if(r()<.07)a.line(u,v,u+2,v+2,'#72422b2e');
            }
        });
    }
    function carpet(g,x,y,c){
        stamp(g,'border'+c,x,y,200,12,a=>{
            a.r(0,0,200,12,'#99614b').r(0,1,200,9,chalk).r(0,2,200,7,c);
            for(let j=0;j<200;j+=20){
                a.poly([[j+1,5],[j+5,2],[j+9,5],[j+5,9]],'#f8cf82');
                a.hl(j+10,5,10,chalk).px(j+5,5,c);
            }
        });
    }
    // Flowering borders give way to broken stone and brick in the working courts.
    function rim(a,r,w,h,k){
        if(k===3){
            for(let j=0;j<h-17;j+=9)for(let x=j%2?9:18;x<w-26;x+=18){
                a.r(x,j+8,17,8,r()<.5?'#c58e67':'#cf946a').hl(x,j+8,16,'#dda57d');
            }
            for(const s of [10,w-16])for(let j=8;j<h-14;j+=12)
                a.r(s,j,6,11,'#ae6347').hl(s,j,6,'#e5ab68').r(s+1,j+2,3,2,'#90574c');
        }else if(k===2){
            for(let j=0;j<6;j++){
                const y=11+r()*(h-42),x=j%2?w-28:14;
                for(let t=0;t<5;t++){
                    const u=x+r()*8,v=y+r()*16;
                    a.ell(u,v+2,4,3,'#a77b53').ell(u-1,v,4,3,'#cb9664').hl(u-3,v-2,5,'#ffe296');
                }
            }
            for(let x=15;x<w-25;x+=16)a.r(x,9,15,6,'#ca9151').hl(x,8,15,'#fff1b1');
        }else{
            for(let j=0;j<2;j++){
                for(let t=0;t<27;t++){
                    const x=(j?w-24:15)+r()*7,y=12+(t/27)*(h-18);
                    a.ell(x,y+3,8,5,'#42593d').ell(x,y,7,4,'#52814d')
                     .ell(x-2,y-2,4,3,'#82ad49').hl(x-3,y-4,4,'#bfd25a');
                    const col=k?'#e4547e':'#ffa738';
                    if(r()<.7)a.r(x+r()*3,y-4,4,3,col).hl(x,y-4,3,chalk);
                }
            }
            for(let x=29;x<w-25;x+=16)a.r(x,9,14,6,'#81a54e').hl(x,8,14,'#bdd36d');
        }
    }
    function garden(g,x,y,w,h,kind){
        stamp(g,[w,h,kind].join('/'),x-w/2,y-h/2,w,h+7,a=>{
            const r=rng(kind+w),base=['#98aa65','#76a073','#e8be87','#bb8163'][kind];
            const border=(m,col)=>a.r(8,m,w-16,h-2*m,col).r(m,8,w-2*m,h-16,col).r(m+2,m+2,w-2*m-4,h-2*m-4,col);
            a.r(8,7,w-16,h,shadow).r(3,10,w-5,h-9,shadow);
            border(0,'#8b654e');border(1,'#ffe5a4');border(4,'#9a6d47');border(5,base);
            for(let i=0;i<w*h/135;i++){
                const u=10+r()*(w-21),v=10+r()*(h-21);
                if(kind<2)a.line(u,v,u-2,v-2,'#334d4546').vl(u,v-3,4,'#394c3649').hl(u-1,v-3,3,'#fbff9480');
                else a.hl(u,v,1+r()*6,'#723c4036').hl(u,v-1,r()*6,'#ffefbf5f');
            }
            rim(a,r,w,h,kind);
            if(kind<2)for(let i=0;i<16;i++){
                const u=18+r()*(w-36),v=12+r()*(h-24);
                a.r(u,v,2,2,i%2?chalk:'#e78757').px(u-2,v+2,'#f9d155');
            }
        });
    }
    function tracks(g,x,y){
        stamp(g,'track',x,y-61,200,128,a=>{
            const r=rng('ballast');
            a.r(0,0,200,128,'#785d57').r(0,1,200,125,'#d7ad7e').r(0,3,200,121,'#685453')
             .r(0,7,200,114,'#71696b').r(0,47,200,33,'#59545e').hl(0,121,200,chalk);
            for(let i=0;i<140;i++)a.hl(r()*200,8+r()*111,1+r()*4,i%2?'#33213b30':'#ffedc720');
            for(let i=0;i<200;i+=20){
                a.r(i+1,57,4,16,'#4e4249').vl(i+2,57,16,'#88726a');
                a.hl(i,9,19,'#f1deab').hl(i,116,19,'#efce94');
            }
            for(const j of [46,78])for(let i=0;i<200;i+=50)a.hl(i,j,21,'#dbc79e');
            for(const j of [56,69])a.r(0,j,200,4,'#393747').r(0,j,200,2,'#8b8b8a').hl(0,j,200,'#d1c8b3');
        });
    }
    function threshold(g,x,y,i){
        const k=['stone','deck','deck','deck','carpet','tile','stone','tile',
            'stone','tile','stone','carpet','tile','tile','carpet','tile'][i];
        const colors={tile:sea,carpet:'#ae433c',stone:'#ae7648',deck:'#845645'};
        stamp(g,'step'+k,x-160,y-8,330,53,a=>{
            const r=rng(k),col=colors[k];
            for(let j=0;j<2;j++){
                const u=12+j*5,v=j*7;
                a.r(u,0,320-2*u,23-v,'#8b644f').r(u,0,320-2*u,21-v,'#cd9867').hl(u,19-v,320-2*u,chalk);
                for(let i=u+7;i<304;i+=16)a.vl(i,13-v,6,'#93644d');
            }
            const deck=k==='deck';
            a.r(105,3,110,35,'#562c3f40').r(107,1,106,34,col).r(110,1,100,32,'#ffe4aa');
            a.r(112,1,96,30,deck?'#9a674a':k==='carpet'?col:'#e1b87b');
            if(deck){
                for(let u=113;u<206;u+=7){
                    a.r(u,3,6,29,r()<.5?'#be8555':'#cb9259').vl(u,4,25,'#ecbb79').px(u+3,28,ink);
                }
                return;
            }
            for(const u of [115,199])for(let j=4;j<28;j+=7)
                a.poly([[u,j],[u+3,j-3],[u+6,j],[u+3,j+3]],k==='carpet'?brass:col);
            for(const j of [12,20,28])a.hl(126,j,68,'#fff3b969');
        });
    }
    function pavement(g,L,T,R,B){
        const a=pa(g);
        for(let x=max(0,floor(L/200)*200);x<min(6400,R);x+=200){
            for(let y=245+140*max(0,floor((T-245)/140));y<B;y+=140){
                tile(g,x,y,y<385?0:1+((x/1600|0)+(y>1200?2:0))%4);
            }
            if(T<375)carpet(g,x,351,sea);
            if(B>1180&&T<1220)carpet(g,x,1191,'#994d41');
            if(B>1870)carpet(g,x,1870,sea);
        }
        for(let x=800;x<6400;x+=800){
            if(x<L-60||x>R+60)continue;
            for(const d of [-1,1]){
                const i=x+d*44;
                a.r(i,364,4,1520,'#97705b').r(i,364,2,1520,'#ffdeb0').vl(i+2,364,1520,'#bc8762');
            }
        }
        for(const [x,y,w,h,k] of gardens)
            if(x+w/2>L&&x-w/2<R&&y+h/2+8>T&&y-h/2<B)garden(g,x,y,w,h,k);
        for(const y of [800,1710]){
            if(y-70>B||y+74<T)continue;
            for(let x=max(0,floor(L/200)*200);x<min(6400,R);x+=200)tracks(g,x,y);
            for(let x=400;x<6400;x+=400){
                if(x<L-95||x>R+95)continue;
                const u=x%800?x:x+30;
                for(let i=-1;i<=1;i+=2)for(let j=0;j<4;j++)
                    a.r(u-14,y+i*(22+8*j)-2,28,5,'#e2d3b2').hl(u-14,y+i*(22+8*j)-2,28,'#fff3cf');
                if(!((x-800)%1600))a.r(x-112,y-59,178,4,'#e1ae49').hl(x-112,y-60,178,'#fff5af');
            }
        }
        for(let x=400;x<6400;x+=800){
            if(x<L-169||x>R+169)continue;
            for(const y of [618,1528])if(y+39>T&&y-10<B)
                threshold(g,x,y,(x-400)/800+(y===618?0:8));
            for(const y of [672,1050,1582,1819]){
                if(y+26>T&&y-26<B)compass(a,x,y,y===1050?43:23,y>1200?'#a55a3d':sea);
            }
        }
        if(B>1903)for(let x=128*floor(L/128);x<R;x+=128)stamp(g,'rail',x,1904,128,36,a=>{
            a.r(0,22,128,14,'#805848').r(0,21,128,3,'#f8ce8f').r(0,26,128,3,'#cd9361');
            for(let j=0;j<128;j+=8)a.r(j,8,3,14,ink).vl(j+1,8,13,'#996757');
            a.r(0,7,128,3,ink).hl(0,7,128,brass).r(58,4,12,21,'#916448')
             .r(58,5,8,19,'#e8b774').r(56,2,16,4,'#af7451').hl(56,2,16,chalk);
        });
    }

    // Anchors are also used by the tram's visibility checks and the route planner.
    const sizes={
        luggage:[48,17],shade:[42,14],rack:[58,18],mast:[10,9],
        palm:[18,10],tree:[20,10],lamp:[10,7],bench:[45,12],box:[57,15],
        fruit:[74,25],fish:[74,25],print:[74,25],tea:[74,25],basin:[111,49],
        column:[44,24],crates:[70,24],clock:[18,10],stop:[91,16],dinghy:[116,26]
    };
    function prop(k,x,y,v=0){
        const [w,h]=sizes[k];
        blocks.push([x-(w>>1),y-h+3,w,h]);props.push({k,x,y,v});
    }
    function corner(x,y,type,v){
        prop(type,x,y,v);prop(v%3?'lamp':'palm',x+83,y+12,v%4);
        prop(v%2?'box':'bench',x-(type==='basin'||type==='dinghy'?100:83),y+16,v%3);
    }
    const greens=['palm','tree','tree','palm','tree','palm','tree','palm'];
    const kiosk=['tea','print','fish','crates','tea','print','box','fruit',
                 'column','fish','column','tea','print','crates','print','fruit'];
    for(let i=0;i<8;i++){
        const x=i*800,n=i%4;
        const edge=['palm','tree','lamp','tree'];
        prop(edge[n],x+132,347,n);prop('bench',x+189,341);
        prop(i%2?'palm':'lamp',x+673,344,n);prop(i%2?'box':'bench',x+(i===3?603:560),340,n);
        if(n!==3)prop('lamp',x+331,344);
        if(i===2||i===3)prop(i===2?'crates':'dinghy',x+503,347);
        for(let j=0;j<=1;j++){
            const v=i+8*j,y=618+910*j;
            // Side courts surround each landmark. Neither jamb crowds the door.
            for(const d of [-1,1]){
                const u=x+400+d*268;
                gardens.push([u,y-97,142,176,(n+j+(d>0?1:0))%4]);
                prop(d>0?'palm':greens[v%8],u+d*25,y-146,v%4);
                const seat=['bench','shade','rack','rack','shade','bench','shade','shade',
                    'bench','rack','bench','shade','luggage','luggage','shade','luggage'];
                prop(d<0?kiosk[v]:seat[v],u,y-47,v%3);
                if(d>0)prop(v%2?'tree':'box',u+15,y-99,v%3);
            }
            prop('lamp',x+222,y+10);prop('lamp',x+578,y+10);
            prop(['box','bench','rack','rack','box','bench','bench','box','box','rack','box','box','bench','bench','box','luggage'][v],x+296,y+31,v%3);
            prop(['box','rack','bench','box','box','box','box','bench','bench','bench','box','box','box','luggage','box','bench'][v],x+503,y+31,v%3);
            if(i%2)prop('tree',x+707,y+89,v%4);
            else prop(v===12?'clock':'palm',x+510,y+92,v%4);
            prop(v%3?'lamp':'tree',x+106,y+88,v%4);
            prop('mast',x+265,y+101);
            if(v%2)prop(v%3?'bench':'box',x+193,y+84,v%3);
            else prop([2,10,12,14].includes(v)?'luggage':'bench',x+616,y+85);
            if(!((i+1)%2))prop('lamp',x+502,y+102);
            if(!n||n===2)prop('stop',x+744,y+86,j);
        }
        // A row of outdoor rooms between the old town and the harbour.
        const plans=[
            ['column','column','palm','basin'],['fish','crates','fish','dinghy'],
            ['column','basin','column','column'],['tree','tea','print','tree'],
            ['tree','clock','fruit','tea'],['crates','dinghy','crates','print'],
            ['basin','palm','print','tree'],['fruit','tree','tree','basin']
        ][i];
        for(let d=0;d<2;d++){
            const u=x+205+d*390;
            gardens.push([u,1056,284,244,[2,3,2,0,1,3,1,0][i]]);
            for(let row=0;row<2;row++){
                const k=plans[row*2+d],v=n+d+row;
                corner(u+(row?24:-23),1003+row*137,k,v);
                if(['fish','fruit','tea','print'].includes(k))
                    routes.push([u-80,u+86,1032+row*132,10+i*3+v,'stall']);
            }
        }
        prop('lamp',x+116,1297);prop(i%2?'palm':'lamp',x+663,1297,n);
        prop(i%2?'box':'bench',x+223,1295,n);prop(i%2?'bench':'box',x+547,1295,n);
        prop('lamp',x+88,933);prop('lamp',x+722,933);
        prop('bench',x+290,935);prop('box',x+512,936,n);
        for(let j=0;j<4;j++){
            const u=x+113+j*191;
            prop(j%3?greens[(i+j)%8]:'lamp',u,1872,(n+j)%4);
            prop(j%2?'box':'bench',u+(j===1?47:62),1870,n);
        }
        // Open lines along the quay, past the premises, through the gardens and down to the tram.
        for(const [j,y] of [293,673,883,1239,1584,1802].entries()){
            const start=x+56+((i*97+j*53)%192);
            routes.push([start,x+531+(i*41+j*73)%211,y,j+6*i,j?'walk':'view']);
        }
    }
    props.sort((a,b)=>a.y-b.y);

    // Umbrellas shade coils of printed paper, ice trays and tea glasses.
    function market(a,x,y,k){
        const paint={fruit:'#c74049',fish:'#1a7399',print:'#208074',tea:'#ba5c3d'}[k];
        a.ell(x+10,y-3,51,10,shadow).ell(x+10,y-9,36,20,shadow)
         .r(x-2,y-58,4,54,ink).vl(x-1,y-53,45,brass);
        for(let m=0;m<7;m++){
            const u=x-42+m*12;
            const depth=round(8-abs(3-m)*1.8),col=m%2?chalk:paint;
            a.poly([[u-1,y-39],[x,y-64],[u+14,y-39]],ink)
             .poly([[u,y-39],[x,y-63],[u+12,y-39]],col)
             .ell(u+6,y-40,6,depth,ink).ell(u+6,y-41,6,depth,shade(col,-.25))
             .r(u,y-43,12,3,col).hl(u,y-44,12,shade(col,.35));
        }
        a.ell(x,y-64,3,2,ink).hl(x-2,y-65,3,brass);
        for(const u of [-31,27])a.r(x+u,y-12,4,13,ink).vl(x+u+1,y-10,8,brass);
        a.r(x-36,y-20,72,17,ink).r(x-35,y-19,70,15,'#76463a')
         .r(x-34,y-10,68,5,'#b97547').hl(x-34,y-10,68,brass).r(x-34,y-19,68,7,'#eed7a4');
        for(let j=0;j<3;j++){
            const u=x-32+22*j;
            a.vl(u-1,y-19,14,'#6b3f38').hl(u,y-12,20,'#f7bd74');
            if(k==='fish'){
                for(let i=0;i<3;i++){
                    const v=y-21+3*i;
                    a.ell(u+11,v,7,2,'#2e6176').r(u+2,v-1,3,3,'#63878a')
                     .hl(u+6,v,11,'#72c8be').hl(u+7,v-1,8,'#bff6eb').px(u+15,v,ink);
                }
            }else if(k==='fruit'){
                for(let i=0;i<10;i++){
                    const v=y-24+floor(i/3)*3,t=u+4+6*(i%3)+(i%2)*2;
                    a.ell(t,v,3,3,'#863646').ell(t,v-1,3,2,['#ef8a29','#d63740','#79a438'][j]).hl(t-2,v-2,3,'#ffda6a');
                }
            }else if(k==='print'){
                for(let i=0;i<3;i++)a.r(u+i,y-22-i*2,15,10,ink)
                    .r(u+1+i,y-21-i*2,13,8,[chalk,'#3f85a0','#c86048'][j]);
                a.hl(u+5,y-24,10,'#efd085').hl(u+5,y-22,7,'#773f49');
            }else if(j===1){
                a.ell(u+17,y-22,4,5,ink).ell(u+17,y-22,3,4,chalk)
                 .poly([[u+7,y-19],[u-1,y-28],[u+8,y-24]],ink).ell(u+10,y-21,7,6,ink)
                 .ell(u+10,y-21,6,5,'#c67b46').hl(u+4,y-23,8,'#ffdc7d').hl(u+5,y-27,10,brass).r(u+8,y-30,4,3,ink);
            }else for(let i=0;i<3;i++)a.r(u+7*i,y-23,5,7,ink).r(u+7*i+1,y-22,3,5,'#ae6238').hl(u+7*i,y-23,5,chalk);
        }
    }
    function dinghy(a,x,y){
        for(const i of [-38,31])a.r(x+i,y-19,6,20,ink).vl(x+i+1,y-18,14,brass);
        a.ell(x+8,y-1,59,8,shadow);
        a.poly([[x-58,y-26],[x+58,y-29],[x+46,y-5],[x-40,y-4]],ink)
         .poly([[x-55,y-26],[x+56,y-27],[x+45,y-8],[x-40,y-7]],'#c74b35')
         .ell(x,y-27,58,9,ink).ell(x,y-26,57,9,chalk).ell(x,y-27,53,7,sea)
         .ell(x,y-25,46,4,'#325674').hl(x-45,y-14,91,'#ffba63').hl(x-46,y-16,93,chalk);
        for(let j=-32;j<=32;j+=16)a.r(x+j,y-32,4,11,'#ad743e').vl(x+j,y-32,11,'#feb967');
        a.line(x-39,y-45,x+26,y-9,ink).line(x-40,y-45,x+25,y-9,brass)
         .line(x-33,y-40,x-23,y-35,chalk).ell(x+29,y-9,6,4,'#734535').hl(x+24,y-10,9,brass);
    }
    function basin(a,x,y){
        a.ell(x+5,y-15,61,22,shadow);
        for(const [r,d,col] of [[56,-20,'#784448'],[55,-24,'#b77045'],[54,-29,'#ffdfa2'],[49,-29,'#925a48'],[46,-28,sea],[44,-26,'#429ba6']])
            a.ell(x,y+d,r,floor(r*.36),col);
        a.ell(x,y-25,26,6,'#77d3c6').ell(x,y-24,14,4,'#714b43').ell(x,y-26,13,4,'#ffcd89')
         .r(x-5,y-65,11,39,'#644348').r(x-4,y-64,7,37,'#cc7f42').r(x-4,y-66,3,39,'#ffe688');
        for(const [v,w] of [[-48,26],[-64,14]]){
            a.ell(x,y+v+4,w-3,6,'#a35538').ell(x,y+v+2,w-1,6,'#d89653')
             .ell(x,y+v,w,6,chalk).ell(x,y+v-1,w-3,4,sea).ell(x,y+v,w-5,3,'#64bcb7');
        }
    }
    function fountain(a,x,y,t){
        for(const d of [-1,1]){
            const u=x+d*21;
            a.r(u-2,y-49,4,24,'#81d2c5bc').vl(u,y-47,16,'#c4ffed');
            for(let k=0;k<9;k++){
                const p=(k*.25+t*1.4)%1,q=(k*.115+t*.89)%1;
                a.r(u+k%4-1,y-47+p*20,1,2,'#d5ffee')
                 .r(x+q*24*d,y-66-13*sin(q*3.14)+q*17,2,3,'#d9fff3');
            }
            a.hl(u-7,y-23,13,'#bbecc6').hl(u-4,y-25+sin(t*5),8,'#fffbe4');
        }
    }
    function pillar(a,x,y,v){
        const h=[87,50,27,66][v%4];
        a.ell(x+14,y-4,32,9,shadow);
        for(const [j,u,w] of [[0,-20,40],[7,-17,34],[13,-13,26]]){
            a.r(x+u,y-9-j,w,8,'#804650').r(x+u+1,y-8-j,w-8,6,'#d38955').hl(x+u,y-9-j,w,chalk);
        }
        a.r(x-10,y-19-h,20,h,'#85594b').r(x-9,y-18-h,13,h-1,'#dda96e');
        for(let j=-8;j<6;j+=4)a.vl(x+j,y-17-h,h-2,'#ffd794').vl(x+j+2,y-17-h,h-3,'#bd8055');
        a.ell(x,y-20-h,v%2?10:15,4,'#815442').ell(x,y-21-h,v%2?9:14,4,'#ffdb94');
        if(v%2===0)a.r(x-16,y-h-30,32,7,'#8a5d48').r(x-15,y-h-30,24,6,'#d99f60').hl(x-15,y-h-30,30,chalk);
    }
    function crates(a,x,y){
        a.ell(x+7,y,38,6,shadow);
        for(const [u,v] of [[-34,-24],[-3,-24],[-15,-43]]){
            const i=x+u,j=y+v;
            a.r(i,j,30,24,ink).r(i+1,j+1,28,22,'#804832').r(i+1,j,28,5,'#ffcd86');
            for(let k=6;k<22;k+=4)a.r(i+1,j+k,28,3,'#c37c47');
            a.r(i+3,j+5,3,18,brass).r(i+22,j+5,4,18,brass).line(i+5,j+5,i+23,j+22,chalk)
             .line(i+5,j+6,i+23,j+23,brass).r(i+9,j+8,10,6,chalk).hl(i+10,j+9,7,'#da6250').hl(i+10,j+11,6,ink);
        }
    }
    function luggage(a,x,y,v){
        a.ell(x+1,y,27,5,shadow).r(x-24,y-7,48,5,ink).r(x-26,y-28,3,24,ink)
         .r(x-30,y-28,9,2,brass).hl(x-22,y-7,44,'#f4ad65');
        for(const i of [-16,15])a.ell(x+i,y-2,4,4,ink).ell(x+i,y-2,2,2,'#b4b2a5');
        for(const [u,t,w,col] of [[-21,-21,29,'#ae623c'],[8,-28,11,'#3a909c'],[-15,-35,22,'#b5494b']]){
            const i=u+x,j=y+t;
            a.r(i+5,j-4,w-10,5,ink).r(i+6,j-3,w-12,4,brass).r(i,j,w,-t-(t===-35?21:7),ink)
             .r(i+1,j+1,w-2,-t-(t===-35?23:9),col).hl(i+1,j+1,w-2,'#f7ac71').vl(i+3,j+1,12,brass)
             .vl(i+w-4,j+1,12,'#7c4539').r(i+5,j+4,5,3,chalk);
        }
    }
    function rack(a,x,y){
        a.ell(x+4,y-2,34,6,shadow).r(x-28,y-20,56,19,ink).r(x-27,y-19,54,17,'#894736');
        for(let i=0;i<3;i++)a.r(x-27,y-19+i*6,54,5,'#bc7247').hl(x-26,y-19+i*6,53,'#e49b5f');
        for(let s=0;s<4;s++)a.r(x-26+s*16,y-20,3,19,ink).vl(x-25+s*16,y-20,19,'#6b544c');
        for(let j=0;j<4;j++)a.ell(x-12,y-22-j*3,14,3,'#654031').ell(x-12,y-23-j*3,13,3,'#da9850')
            .hl(x-18,y-26-j*3,13,chalk).ell(x-12,y-23-j*3,6,2,'#72402a');
        for(let k=0;k<2;k++)a.ell(x+10+k*10,y-25,7,8,ink).ell(x+10+k*10,y-25,6,7,k?'#dc5241':chalk)
            .hl(x+7+k*10,y-30,4,'#ffef99').r(x+7+k*10,y-26,8,3,'#51818c');
    }
    function shadeTable(a,x,y,v){
        a.ell(x+8,y-3,30,9,shadow);
        for(const d of [-1,1])a.r(x+d*19-5,y-18,11,12,ink).r(x+d*19-4,y-17,9,10,'#3f8997')
            .r(x+d*19-5,y-8,2,8,ink).r(x+d*19+4,y-8,2,8,ink).hl(x+d*19-4,y-10,9,chalk);
        a.r(x-2,y-42,4,40,ink).vl(x-1,y-38,30,brass).ell(x,y-12,16,6,ink).ell(x,y-14,16,5,'#55889a')
         .ell(x,y-15,15,4,chalk).r(x+5,y-21,5,6,'#a04732').hl(x+5,y-22,5,'#dd822c');
        const col=['#267a98','#dc5743','#b98241'][v];
        for(let i=0;i<6;i++){
            const u=x+i*10-30;
            a.poly([[x,y-50],[u,y-35],[u+11,y-35]],i%2?chalk:col)
             .ell(u+5,y-35,5,3,ink).ell(u+5,y-36,5,3,i%2?chalk:col);
        }
        a.ell(x,y-49,3,2,ink).hl(x-2,y-50,5,brass);
    }
    function mast(a,x,y){
        a.ell(x+4,y,10,3,shadow).r(x-4,y-7,9,8,ink).r(x-2,y-74,5,68,ink)
         .vl(x-1,y-73,66,'#627b85').vl(x,y-74,66,'#39536a').r(x-3,y-70,7,3,brass)
         .r(x-4,y-11,9,5,sea).hl(x-3,y-11,7,brass).r(x-18,y-69,37,3,ink)
         .line(x-17,y-66,x,y-52,ink).line(x+17,y-66,x,y-52,ink);
        for(const i of [-13,13])a.r(x+i-2,y-73,5,4,ink).hl(x+i-1,y-72,3,chalk);
    }
    function stop(a,x,y,v){
        const paint=v?'#bb5c3f':sea;
        a.ell(x+6,y-4,52,8,shadow).r(x-44,y-45,88,36,ink).r(x-42,y-43,84,32,'#478693')
         .r(x-40,y-42,80,17,'#78b3ac').line(x-41,y-26,x-22,y-41,'#c4dcbd').line(x-36,y-26,x-17,y-41,'#ffe5bd')
         .r(x+18,y-42,18,22,chalk).r(x+20,y-40,14,4,paint);
        for(let i=0;i<5;i++)a.hl(x+20,y-34+i*3,i%2?9:12,'#bf8067');
        for(let i=-44;i<=44;i+=22)a.r(x+i-2,y-45,4,46,ink).vl(x+i-1,y-43,42,'#6096a0');
        a.r(x-50,y-55,100,12,ink).r(x-49,y-54,98,8,paint).hl(x-49,y-54,98,'#95d2cd')
         .r(x-47,y-60,94,6,'#325168').hl(x-46,y-60,92,chalk).hl(x-47,y-47,94,'#ffc45a')
         .r(x-38,y-10,75,7,ink).r(x-37,y-10,73,4,'#ae5942').hl(x-38,y-11,75,'#ffb66b');
        a.r(x+40,y-70,15,16,ink).r(x+41,y-69,13,14,'#197ab7').r(x+43,y-67,9,3,chalk).r(x+46,y-66,3,9,chalk);
    }
    function object(g,o,t,time){
        const {k,x,y,v}=o,A=CairoStreets;
        if(k==='tree')return A.tree(g,x,y,v,v%2);
        if(k==='palm')return A.palm(g,x,y,v);
        stamp(g,k+v,x-74,y-128,154,143,a=>{
            const u=74,h=128;
            if(k==='luggage')luggage(a,u,h,v);
            else if(k==='shade')shadeTable(a,u,h,v);
            else if(k==='mast')mast(a,u,h);
            else if(k==='rack')rack(a,u,h);
            else if(k==='box')A.planter(a,u-28,h,56,v,['#fe7384','#ffba23','#da3e69','#fbecb2'][v]);
            else if(k==='bench')A.bench(a,u,h);
            else if(k==='lamp'||k==='clock'){
                A.lamp(a,u,h);
                if(k==='clock'){
                    a.r(u-2,h-81,5,76,ink).vl(u-1,h-80,73,brass);
                    for(const [r,q] of [[18,ink],[16,brass],[14,sea],[12,chalk]])a.ell(u,h-70,r,r,q);
                    for(let j=0;j<12;j++)a.r(u+sin(j*.524)*10,h-70+cos(j*.524)*10,2,2,ink);
                }
            }else if(k==='crates')crates(a,u,h);
            else if(k==='basin')basin(a,u,h);
            else if(k==='column')pillar(a,u,h,v);
            else if(k==='dinghy')dinghy(a,u,h);
            else if(k==='stop')stop(a,u,h,v);
            else market(a,u,h,k);
        });
        const a=pa(g);
        if(typeof CityCraft!=='undefined')CityCraft.kiosk(g,o,time);
        if(k==='basin')fountain(a,x,y,t);
        if(['fish','tea','print','fruit'].includes(k)&&(time%1440<300||time%1440>=(k==='fish'?900:1260))){
            // Folded canvas and the brass clasp close the tray, leaving
            // walkable streets, doors and story counters completely alone.
            a.r(x-36,y-28,72,24,ink).r(x-35,y-27,70,21,'#65405d').hl(x-34,y-27,68,brass);
            for(let j=0;j<4;j++)a.hl(x-35,y-23+j*5,70,'#392d4b').hl(x-33,y-22+j*5,48,'#934f5a');
            a.r(x-4,y-17,8,8,ink).r(x-3,y-16,6,6,brass).hl(x-2,y-16,4,chalk).vl(x,y-14,3,ink);
        }else if(k==='tea')for(let j=0;j<7;j++){
            const v=(j*1.5+9*t)%13;
            a.r(x-10+sin(v*.5+t)*1.6,y-31-v,2,2,'#ffffe8ab');
        }
        if(k==='clock'){
            for(const n of [60,720]){
                const h=time*Math.PI*2/n,r=n===60?9:5;
                a.line(x,y-70,x+r*sin(h),y-70-r*cos(h),ink);
            }
        }

    }

    // Low-floor electric cars with a sprung pantograph, double folding doors and brass handrails.
    function tram(g,x,y,dir=1,open=false){
        g.save();g.translate(round(x),round(y));g.scale(dir,1);
        stamp(g,'tram'+!!open,-94,-86,188,96,a=>{
            const cream='#ffe096',blue='#1363a2',navy='#263d6c',trim='#ffc339';
            a.ell(93,86,85,6,'#20122e6d').r(18,75,150,9,ink).r(66,78,58,6,'#444254');
            for(const j of [32,46,140,154]){
                a.ell(j,81,7,6,ink).ell(j,81,4,4,'#837e7e').ell(j,81,2,2,'#343244').hl(j-2,78,5,'#bab7ad');
            }
            for(const j of [-1,1]){
                a.line(92,29,92+j*19,17,ink).line(92+j*19,17,92,6,ink)
                 .line(92,28,92+j*17,17,'#805147').line(92+j*17,17,92,7,'#805147');
            }
            a.r(76,4,32,3,ink).hl(76,4,31,'#886159').r(77,25,31,5,ink).r(77,25,31,2,'#b39b81');
            for(let i=0;i<4;i++)a.r(37+i*33,28,11,5,ink).hl(38+i*33,27,9,'#ffdfad');
            a.r(12,35,164,43,ink).r(16,31,156,49,ink)
             .r(18,32,152,46,blue).r(13,36,162,31,blue)
             .r(14,40,160,20,cream).r(14,60,160,4,trim)
             .hl(14,60,160,chalk).hl(14,65,160,navy).r(15,73,158,4,navy)
             .r(16,32,156,7,'#9d7d68').r(19,31,150,4,'#dfc8aa').hl(19,31,150,chalk).hl(16,37,155,ink);
            for(let j=0;j<8;j++){
                const u=41+j*13;
                a.r(u,42,12,16,ink).r(u+1,43,10,14,'#285070').r(u+1,43,10,6,'#62a5b1')
                 .line(u+2,49,u+7,43,'#99c8c0').hl(u,46,11,'#34384c');
                if(j!==3){
                    const v=j%3;
                    a.r(u+3,49+v,6,6,ink).r(u+4,50+v,5,4,'#dc9661').hl(u+3,49+v,6,ink)
                     .r(u+2,54+v,8,3-v,['#a34146','#ebba65','#238575'][v]);
                }
                a.hl(u+1,71,10,'#4a82b8').vl(u+12,66,6,navy).hl(u+1,58,9,'#fff5d6');
            }
            for(const u of [20,148]){
                a.r(u,39,20,40,ink).r(u+2,41,16,35,'#25394d').hl(u+2,72,16,'#bb8d59').hl(u+2,75,16,brass)
                 .r(u+3,41,2,31,brass).r(u+15,41,2,31,brass);
                if(!open)for(let j=0;j<2;j++){
                    const v=u+1+j*9;
                    a.r(v,40,8,36,blue).r(v,40,8,20,cream).r(v+1,42,6,16,ink)
                     .r(v+2,43,4,14,'#356682').r(v,60,8,4,trim).hl(v,60,8,chalk)
                     .vl(v+4,66,6,'#498dc2');
                }
            }
            a.r(168,42,6,15,ink).r(169,43,4,9,'#478ca0').hl(169,44,4,'#aed3c6')
             .r(14,42,5,16,ink).r(15,43,3,13,'#448399').r(169,67,6,4,chalk).r(13,68,5,4,'#ef6139')
             .r(8,74,11,4,ink).r(168,74,12,4,ink).hl(169,74,10,brass)
             .r(87,66,13,6,navy).hl(89,68,9,chalk).hl(91,70,5,brass);
        });
        g.restore();
    }
    // A stalled lane does not stop the other lanes. Each vehicle leaves space for
    // the car ahead *and* for a person stepping into the lane, even off a crossing.
    const fleets=new WeakMap();
    function build(c){
        const lanes=[];
        for(let row=0;row<2;row++)for(const side of [-1,0,1]){
            const dir=side||1-2*row,step=side?800:1600;
            const cars=Array.from({length:6400/step},(_,i)=>{
                const x=(i+.5)*step+(side?side*(85+(i*83+row*91)%255):row*535);
                return {x,v:!side&&!row?0:94,wait:side||row?0:4.8,
                    kind:[1,4,0,2,3][(i+row*7+side+2)%5]};
            });
            lanes.push({row,dir,side,y:800+910*row+side*39+6,cars});
        }
        const w={lanes,prev:c.t};fleets.set(c,w);return w;
    }
    function traffic(c){
        const w=fleets.get(c)||build(c),dt=Game.set.motion?0:min(.1,max(0,c.t-w.prev));w.prev=c.t;
        if(!dt)return w.lanes;
        for(const {cars,y,dir,side} of w.lanes){
            const span=side?37:86,fast=side?120:144,acc=side?104:82;
            for(let i=0;i<cars.length;i++){
                const q=cars[i];
                if(q.wait>0){q.wait=max(0,q.wait-dt);continue;}
                const next=cars[(i+dir+cars.length)%cars.length];
                let gap=(6400+(next.x-q.x)*dir)%6400-2*span-12;
                const player=(c.x-q.x)*dir;
                if(player>span-5&&abs(c.y-y+6)<23)gap=min(gap,player-span-9);
                const toStop=((800-q.x)*dir+6400)%1600;
                if(!side&&toStop>.01)gap=min(gap,toStop);
                q.v=min(q.v+acc*dt,fast,sqrt(2*acc*max(0,gap)));
                const d=max(0,min(gap,q.v*dt));
                q.x=(q.x+dir*d+6400)%6400;
                if(!side&&toStop>.01&&abs(toStop-d)<.01){q.v=0;q.wait=4.8;}
            }
        }
        return w.lanes;
    }
    function vehicles(g,c,L,T,R,B,night){
        const a=pa(g);
        for(const {side,y,dir,cars} of traffic(c)){
            if(c.trip&&!side)continue;
            if(y+8<T||y-90>B)continue;
            for(const q of cars){
                const x=round(q.x);
                if(x<L-126||x>R+126)continue;
                // A passenger joins the line on arrival. Walking is confined to
                // the platform side of the crossing, clear of both traffic lanes.
                if(!side&&q.wait>0&&c.time/60%24>5){
                    const turn=1-min(1,q.wait/4);
                    const u=x+25+round(turn*62),base=y-89,v=base+detour(c,q,u,base,22);
                    c.actor(g,c.cast(72+dir),u,v,DIR.right,turn>0&&!Game.set.motion?1:0,turn*17);
                }
                const n=AlexLight.strength();
                if(n){
                    if(typeof Sunlight!=='undefined')Sunlight.motor(g,x,y,side?72:170,side?32:63,c);
                    g.save();g.globalAlpha*=n;
                    a.ell(x+5,y+2,side?35:91,side?7:11,'#20153760');
                    if(night){
                        AlexLight.pool(g,x+dir*(side?66:118),y,62,13,'#ffe98c',.4);
                        AlexLight.pool(g,x-dir*(side?29:78),y,22,9,'#ff5828',.48);
                        if(!side)for(let i=-70;i<72;i+=18)a.r(x+i,y+4,14,3,'#6de8ec4c');
                    }
                    g.restore();
                }
                if(side){
                    if(typeof Passage!=='undefined')Passage.wheels(g,c,q,x,y,dir,false);
                    CairoStreets.vehicle(g,x,y,q.kind,dir);
                    if(q.v<30)a.r(x-30*dir-1,y-15,4,4,'#ff5230');
                }else tram(g,x,y,dir,q.wait>0.4&&q.wait<4.58);
                if(night){
                    const u=x+dir*(side?31:80);
                    a.poly([[u,y-15],[u+45*dir,y-10],[u+41*dir,y+4],[u,y-11]],'#ffe99737')
                     .ell(u,y-15,7,6,'#ffcf6240').ell(u,y-15,3,2,'#fffcd7');
                }
            }
        }
    }

    // Commit to one side until the pedestrian has gone by. A smooth lateral
    // detour starts two body lengths out. Reversing the player's direction
    // therefore won't make two walkers swap sides on consecutive frames.
    const passes=new WeakMap();
    function detour(c,key,x,y,radius=27,axis=0){
        let memory=passes.get(c);
        if(!memory)passes.set(c,memory=new Map());
        const dx=(axis?c.y-y:c.x-x),dy=(axis?c.x-x:c.y-y);
        const along=abs(dx),across=abs(dy);
        if(across>radius+9||along>=78){memory.delete(key);return 0;}
        const side=memory.get(key)||(dy<=0?1:-1);
        memory.set(key,side);
        const s=max(0,min(1,(78-along)/54));
        return round(s*s*(3-2*s)*side*max(0,radius-across));
    }
    function anglers(g,c,a,t,hour,L,R){
        if(hour<4||hour>21)return;
        for(const [i,base] of [275,1350,2361,3033,3424,4326,5154,5762].entries()){
            if(base<L-95||base>R+66)continue;
            const x=base+detour(c,'line'+i,base,256,23,1);
            const ang=t*.75+i*2,beat=(t+7.8*i)%22,nib=sin(ang)>.88?1:0;
            // The line goes taut, arcs clear of the harbour rail, and
            // drops the catch into this angler's own blue pail.
            const pull=max(0,min(1,(beat-15)*.75,(20-beat)*.82));
            const cast=round(24*pull),u=x+35-cast,v=197+nib*6-round(19*pull);
            const fish=beat>=15&&beat<18.3;
            const land=fish?(beat-15)/3.3:beat>=18.3?max(0,(20-beat)/1.7):0;
            const fx=round(x+55-71*land),fy=round(216+30*land-(fish?40:34)*sin(Math.PI*land));
            c.actor(g,c.cast(81+i),x,256,DIR.up,0,0,pull?'reach':'');
            a.ell(x-15,255,6,3,shadow).r(x-20,247,9,8,ink)
             .r(x-19,247,7,7,sea).hl(x-20,246,9,chalk).hl(x-19,252,6,'#82bdd0')
             .line(x+6,245,u,v,ink).line(x+5,244,u,v-1,'#e3ac66')
             .line(u,v,fx,fy,'#f6fff798').r(fx-1,fy-5+nib*3,3,5,'#ef4c36').hl(fx-1,fy-5+nib*3,3,chalk);
            if(fish){
                const flap=round(2*sin(beat*13));
                a.ell(fx,fy+3,4,2,ink).ell(fx,fy+2,4,2,'#73bfc9').r(fx-3,fy+2,1,1,ink)
                   .poly([[fx+3,fy+2],[fx+7,fy+flap],[fx+6,fy+5+flap]],'#8ad4db').hl(fx-2,fy+1,5,chalk);
            }else if(land<.05)a.hl(fx-6,217,14,'#ffe5b781');
            if(beat>18.3)a.hl(x-19,247,7,'#bef4e7').px(x-17,247,ink);
        }
    }
    function porter(g,c,x,y,t,seed){
        const period=19,phase=(t+1.7+seed*3.1)%period,forward=phase<period/2;
        const dir=forward?1:-1,q=min(1,(phase%(period/2))/8),u=x+round((forward?q:1-q)*242);
        const moving=q<1&&!Game.set.motion;
        y+=detour(c,'porter'+seed,u-9*dir,y);
        c.actor(g,c.cast(92+seed),u,y,dir<0?DIR.left:DIR.right,moving?1:0,q*62);
        const a=pa(g),i=u-18*dir;
        a.line(u-5*dir,y-10,i+4*dir,y-7,ink).ell(i,y,10,2,shadow)
         .r(i-8,y-12,16,12,ink).r(i-7,y-11,14,10,seed%2?'#af5538':'#367e8b')
         .r(i-4,y-11,2,10,brass).vl(i+4,y-11,10,brass).hl(i-4,y-12,7,chalk);
        for(const s of [-5,5])a.ell(i+s,y,2,2,ink);
    }
    function wires(g,L,T,R,B,night){
        const a=pa(g);
        for(const y of [724,1634]){
            if(y<T-6||y>B+86)continue;
            a.hl(L,y,R-L,'#3430439e');
            for(let x=265;x<6400;x+=800)if(x+48>L&&x-36<R){
                a.line(x-11,y-75,x+40,y,'#35293f99').line(x+12,y-75,x+40,y,'#35293f83')
                 .r(x+37,y-2,6,4,ink).hl(x+37,y-2,6,brass);
            }
        }
        if(T>1280||B<1230)return;
        for(let x=116;x<6400;x+=1600){
            if(x+547<L||x>R)continue;
            stamp(g,'lanterns'+night,x,1236,548,48,a=>{
                const arc=i=>round(3+sin(i*Math.PI/547)*22);
                for(let k=0;k<547;k+=12)a.line(k,arc(k),min(k+12,547),arc(min(k+12,547)),'#433340a8');
                for(let k=18;k<544;k+=32){
                    const y=arc(k);
                    if(night)a.ell(k,y+6,10,10,'#ffc06029');
                    a.r(k-2,y+1,4,3,ink).ell(k,y+7,4,5,'#8a4342')
                     .ell(k,y+6,3,4,night?'#ffde78':k%64>20?'#e3583c':'#38a3a9')
                     .vl(k-1,y+4,4,night?'#fff8b1':'#f7d073').hl(k-2,y+11,5,brass);
                }
            });
        }
    }
    function promenade(g,c,t,hour,L,T,R,B,queue){
        const a=pa(g);
        if(T<268)anglers(g,c,a,t,hour,L,R);
        if(hour>4&&hour<23){
            for(const [j,[x,y]] of [[1858,696],[3370,1611],[4320,1609],[5930,1608],[1070,1256]].entries()){
                if(y<T-8||y>B+40||x>R+37||x+280<L)continue;
                queue.push([y,()=>porter(g,c,x,y,t,j)]);
            }
        }
        for(const route of routes){
            const [from,to,base,n,type]=route;
            if(base<T-43||base>B+76||from>R+50||to<L-56)continue;
            const stall=type==='stall',view=type==='view',pair=n%4===2&&!stall;
            if((hour>=22||hour<5)&&(stall||n%3))continue;
            const speed=stall?28:26+n%18,duration=(to-from)/speed,period=duration+3.4;
            const leg=(t+n*5.047)%(period*2),away=leg<period,m=leg%period,walk=m<duration;
            const dir=away?1:-1,dist=round(min(m,duration)*speed);
            const x=away?from+dist:to-dist;
            if(x<L-35||x>R+35)continue;
            const y=base+detour(c,route,x-(pair?10:0),base+(pair?4:0),pair?32:27);
            const pose=walk?(away?DIR.right:DIR.left):view||stall?DIR.up:DIR.down;
            queue.push([y,()=>{
                const cast=(j,u,v,d)=>c.actor(g,c.cast(41+(n*5+j)%29),u,v,d,walk&&!Game.set.motion?1:0,dist/3.6+j);
                cast(0,x,y,pose);
                if(pair){
                    cast(1,x-21,y+8,walk?pose:DIR.right);
                }else if(view&&walk){
                    a.r(x-7*dir-6,y-15,11,10,ink).r(x-7*dir-5,y-14,9,8,'#cc713c').hl(x-7*dir-5,y-13,9,brass);
                }
            }]);
        }
        // Vendors at their trays and passengers just to the right of the shelter.
        for(const o of props){
            if(o.x<L-50||o.x>R+50||o.y<T-40||o.y>B+20)continue;
            if(o.k==='luggage'&&hour>5&&hour<22){
                const y=o.y+detour(c,o,o.x-33,o.y,22);
                queue.push([y,()=>c.actor(g,c.cast(56+o.v),o.x-33,y,DIR.right)]);
            }else if(o.k==='stop'){
                if(hour<5)continue;
                const a=o.x+23+detour(c,o,o.x+23,o.y+13,20,1);
                const b=o.x-22+detour(c,'s'+o.x+'/'+o.y,o.x-22,o.y+18,20,1);
                queue.push([o.y+13,()=>c.actor(g,c.cast(45+o.v),a,o.y+13,DIR.down)]);
                if(hour<20)queue.push([o.y+18,()=>c.actor(g,c.cast(68+o.v),b,o.y+18,DIR.right)]);
            }else if(['tea','fish','print','fruit'].includes(o.k)&&hour>=5&&hour<(o.k==='fish'?15:21)){
                const y=o.y-8+detour(c,o,o.x+46,o.y-8,22);
                queue.push([y,()=>{
                    const x=o.x+46,packing=(t+o.v*2.5)%12<7,duty=o.k==='tea'?'sip':'tend';
                    c.actor(g,c.cast(48+o.v),x,y,DIR.left,0,0,packing?duty:'');
                    if(packing&&o.k!=='tea')LivingWorld.hand(a,x,y,o.k,t,DIR.left);
                }]);
            }
        }
    }
    function visible(o,L,T,R,B){return o.x>L-85&&o.x<R+85&&o.y>T-16&&o.y<B+129;}
    function occludes(o,c){return c.y<o.y&&c.y>o.y-118&&abs(c.x-o.x)<77;}
    // Keep all cast shadows under the moving queues, including props
    // whose base is just beyond the north or east edge of the screen.
    const silhouettes=new Map();
    function silhouette(o){
        const key=o.k+o.v;
        if(!silhouettes.has(key)){
            const [plate,g]=mk(154,143);
            object(g,{...o,x:74,y:128},0,0);
            silhouettes.set(key,plate);
        }
        return silhouettes.get(key);
    }
    function pavingLight(g,c,L,T,R,B,hour,night){
        if(typeof Sunlight!=='undefined')Sunlight.begin('alex',c,L,T);
        const n=AlexLight.strength(),a=pa(g);
        if(!n)return;
        const edge=max(245,T),evening=hour>=16.75||hour<7.4;
        g.save();g.globalAlpha*=n;
        if(edge<B){
            a.r(L,edge,R-L,B-edge,night?'#10134e69':evening?'#b151431d':'#ffbf5a10');
            if(T<325){
                const shadow=night?'#090f3363':'#40325945';
                a.r(L,245,R-L,3,shadow).r(L,248,R-L,5,'#28184219');
                for(let i=floor((L-130)/96);i<=(R+52)/96;i++){
                    const x=i*96+80,d=night?1:hour>=12?-1:1;
                    a.poly([[x-7,245],[x+7,245],[x+7+17*d,258],[x-7+17*d,258]],shadow);
                    if(x<1904||x>=2096)for(let j=0;j<12;j++){
                        const u=x+17*d+j*8,v=258-round(4*sin(j*.262));
                        a.hl(u,v,9,shadow);
                    }
                }
            }
        }
        g.restore();
        for(const p of AlexCity.places)if(p.x>L-310&&p.x<R+310&&p.y>T-126&&p.y<B+20){
            const fade=c.y<p.y-111&&abs(c.x-p.x)<164;
            if(!fade)AlexFacades.ground(g,c,p);
        }
        for(const o of props){
            if(o.x<L-170||o.x>R+170||o.y<T-85||o.y>B+8)continue;
            AlexLight.cast(g,silhouette(o),o.x,o.y,74,128,hour);
            if(night&&o.k==='lamp'){
                if(typeof Sunlight!=='undefined')Sunlight.lamp(o.x,o.y);
                const clipped=typeof Sunlight!=='undefined'&&Sunlight.clipWorld(g,o.x,o.y,88);
                g.save();g.globalAlpha*=n;
                AlexLight.pool(g,o.x,o.y,88,49,'#f0843d',.44);
                g.restore();
                if(clipped)g.restore();
            }
        }
    }
    function draw(g,c,L,T,R,B){
        const t=Game.set.motion?0:c.t,hour=c.time/60%24,night=hour>=18||hour<6;
        pavement(g,L,T,R,B);
        if(typeof CityCraft!=='undefined')CityCraft.paving(g,AlexCity.places,L,T,true);
        pavingLight(g,c,L,T,R,B,hour,night);
        if(night){
            const a=pa(g);
            g.save();g.globalAlpha*=1-.83*AlexLight.strength();
            for(const o of props)if(visible(o,L,T,R,B)&&o.k==='lamp'){
                for(let r=53;r>0;r-=10)a.ell(o.x,o.y-5,r,round(r*.54),'#ffe49b20');
            }
            g.restore();
        }
        wires(g,L,T,R,B,night);
        if(typeof Passage!=='undefined')Passage.ground(g,c,L,T,true);
        vehicles(g,c,L,T,R,B,night);
        const queue=[];
        for(const o of props)if(visible(o,L,T,R,B))queue.push([o.y,()=>object(g,o,t,c.time)]);
        promenade(g,c,t,hour,L,T,R,B,queue);
        if(typeof Neighbors!=='undefined')Neighbors.layer(g,'alex',c,L,T,queue);
        queue.sort((a,b)=>a[0]-b[0]);
        for(const [,paint] of queue)paint();
    }
    function front(g,c,L,T,R,B){
        const t=Game.set.motion?0:c.t,hour=c.time/60%24;
        const night=hour>=18||hour<6;
        if(night){
            const a=pa(g);
            for(const {x,y,k} of props)if(k==='lamp'&&x>L-50&&x<R+50&&y>T-50&&y<B+66){
                const n=AlexLight.strength();
                if(n){
                    g.save();g.globalAlpha*=n;AlexLight.lantern(g,x,y-45,45);
                    a.r(x-1,y-39,3,37,'#2e1e3567').vl(x-1,y-39,36,'#ffbc6d99');
                    g.restore();
                }
                a.ell(x,y-45,14,14,'#ffc95120').ell(x,y-45,8,8,'#ffc95144').r(x-2,y-49,5,8,'#fffea3');
            }
        }
        // Only the part covered by the player is redrawn, so the rest of the
        // object never changes colour at dusk or jumps in front of pedestrians.
        let clipped=false;
        for(const o of props)if(occludes(o,c)){
            if(!clipped){
                g.save();g.beginPath();g.rect(round(c.x)-13,round(c.y)-32,26,34);g.clip();
                g.globalAlpha*=night ? .32 : .48;clipped=true;
            }
            object(g,o,t,c.time);
        }
        if(clipped)g.restore();
    }
    return {draw,blocks,front,tram};
})();
