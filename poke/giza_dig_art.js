// Surface excavations on the Giza map. Coordinates are local to each surveyed
// footprint, including the section bridges, so moving a site moves its art.
// Paint once on camp creation. Gameplay, hit boxes and scripts live elsewhere.
const GizaDigArt = (() => {
    const ink='#302137', soot='#503143', clay='#924932', rust='#b95835',
        red='#de4530', flame='#ff8744', gold='#ffba4b', sun='#fff3b4',
        wood='#824434', pine='#bd6c3b', oak='#eea659', bone='#fff1cb',
        night='#223248', sea='#216074', jade='#30988e', mint='#9bd9c5',
        tin='#99a7b1', steel='#54627a', shade='rgba(64,28,48,.26)';
    const limestone=[['#67403a','#a26d49','#d89c61','#efbd7c','#ffe2a1'],
        ['#613d3c','#946043','#c9915b','#dfa969','#ffdb94'],
        ['#713f33','#af724c','#e6ac6f','#f8ce89','#fff1b8']];
    const {round,min,max,floor,sin,cos,PI}=Math;
    function paint(e,x,y,w,h,fn){
        const [c,g]=mk(w,h);
        g.translate(-x,-y);
        // The ambient shadow renderer estimates size from canvas bounds.
        // These overhangs and irregular fragments need a fitted contact shadow.
        const id=e.id||'';
        const custom=/^(d_bould|ow_lookout|d_ruin|ow_ruin_note|d_claypot|c1p_falsedoor|c1a_mason|c1p_ramp|c1m_|fl_scaffold|d_sandbag|d_bucket|d_toolbox|d_stake|fl_stake|ow_sieve|puzzle_glyph|.*spoil)/.test(id);
        if(custom){
            const A=pa(g);
            if(id==='c1p_ramp')A.poly([[0,7],[e.w,26],[e.w+6,37],[4,18]],shade);
            else if(id==='d_ruin2')A.r(4,5,20,e.d,shade);
            else if(id==='fl_scaffold'){
                for(const u of [0,58])A.poly([[u-3,57],[u+3,57],[u+21,65],[u+12,65]],shade);
                A.r(0,59,66,5,shade);
            }else{
                const narrow=id.startsWith('d_bould')||id.startsWith('d_stake')||id==='fl_stake_sam';
                const rx=narrow?15:id==='c1m_toolrack'?35:id==='c1m_trenchkit'?25:e.w/2;
                A.ell(e.w/2+4,e.d-1,rx,4,shade);
            }
        }
        fn(pa(g),rng('dig-'+(e.id||e.y)));
        g.resetTransform();
        return {...(e.spr||{flat:true}),c,ox:x,oy:y,...(custom?{noShadow:true}:{})};
    }
    function stone(A,R,x,y,w,h,pal=limestone){
        const [edge,dark,face,top,light]=pal[floor(R()*pal.length)];
        const lip=max(2,floor(h*.36)),chip=R()<.3?2:1;
        A.r(x+1,y,w-2,h,edge).r(x,y+chip,w,h-chip-1,edge)
            .r(x+1,y+1,w-2,h-2,dark).r(x+1,y+1,w-4,h-3,face)
            .r(x+1,y+1,w-2,lip,top).hl(x+2,y+lip,w-5,light)
            .vl(x+1,y+lip,h-lip-3,top).hl(x+2,y+1,w/2,light);
        for(let i=0;i<w/5;i++){
            const u=x+2+floor(R()*(w-5)),v=y+2+floor(R()*(h-4));
            A.hl(u,v,R()<.5?2:1,v<=y+lip?face:dark);
            if(R()<.5)A.px(u,v+1,light);
        }
        if(w>11&&R()<.35)A.line(x+w-5,y+1,x+w-7,y+lip,dark).vl(x+w-7,y+lip,2,dark);
    }
    function flecks(A,R,x,y,w,h,n,hi,lo){
        for(let i=0;i<n;i++){
            const u=floor(x+w*R()),v=floor(y+h*R()),s=R()<.8?1:2;
            A.hl(u,v,s,lo);
            if(R()<.65)A.hl(u-1,v-1,s,hi);
        }
    }
    function chip(A,x,y,w){
        A.hl(x-w,y,w*2+1,'#a66443').hl(x-w,y-1,w*2,'#d49b5d')
            .hl(x-w+1,y-2,w,'#ffe0a1');
    }
    function board(A,x,y,w,h){
        A.r(x,y,w,h,ink).r(x+1,y+1,w-2,h-2,wood).r(x+1,y+1,w-3,h-3,pine)
            .hl(x+1,y+1,w-2,oak).hl(x+3,y+2,w*.3,gold).hl(x+w*.5,y+h-3,w*.4,wood);
        for(const u of [x+2,x+w-4])A.px(u,y+2,ink).px(u,y+1,bone);
    }
    function striped(A,x,y,w){
        A.r(x,y,w,6,ink).r(x+1,y+1,w-2,4,gold);
        for(let u=x+3;u<x+w-4;u+=8)for(let j=0;j<4;j++)A.hl(u+2-j,y+1+j,3,ink);
        A.hl(x+1,y+1,w-2,'rgba(255,240,180,.38)');
    }
    function bar(A,x,y,u,v){
        const dx= Math.abs(v-y)>Math.abs(u-x)?1:0,dy=1-dx;
        for(const [k,c] of [[-1,ink],[1,night],[0,tin]])A.line(x+k*dx,y+k*dy,u+k*dx,v+k*dy,c);
    }
    function cord(A,x,y,u,v,drop,col){
        for(let i=x;i<u;i++){
            const t=(i-x)/(u-x),j=round(y+(v-y)*t+4*drop*t*(1-t));
            A.px(i,j+1,soot).px(i,j,i%6?col:bone);
        }
    }
    function label(A,x,y,s,w=16){
        A.r(x-w/2,y,w,10,ink).r(x-w/2+1,y+1,w-2,8,sea)
            .hl(x-w/2+1,y+1,w-2,mint);
        miniText(A,s,x,y+3,sun,true);
    }
    function stake(A,x,y,redTip){
        A.r(x-2,y-29,5,29,ink).r(x-1,y-28,3,27,redTip?red:pine)
            .vl(x-1,y-28,27,redTip?flame:oak).r(x-1,y-24,3,3,bone)
            .r(x-2,y-30,5,2,gold).hl(x-2,y-14,5,sun).hl(x-2,y-12,5,wood);
        if(redTip)A.poly([[x+2,y-28],[x+10,y-29],[x+18,y-26],[x+14,y-24],[x+16,y-20],[x+8,y-22],[x+2,y-21]],clay)
            .r(x+2,y-28,7,6,red).r(x+9,y-27,4,5,red).hl(x+2,y-28,7,flame).vl(x+4,y-27,5,bone);
    }

    // Trench A. The irregular hardpan is cut back in benches. Exposed
    // courses emerge through the silt below a plumb line and survey cords.
    function trench(e){
        const {w,d}=e;
        return paint(e,-18,-30,w+36,d+48,(A,R)=>{
            A.r(0,0,w,d,'#814333').r(7,7,w-14,d-14,'#5b3034').r(13,24,w-26,d-38,'#452939')
                .r(19,33,w-38,d-50,'#733b35');
            for(let j=37;j<d-24;j+=3){
                const z=round(3*sin(j*.07));
                A.r(25+z,j,w-49-2*z,3,'#945039').r(37-z,j,w-67+z,3,'#a65d3c');
                if(R()<.45)A.hl(40+R()*40,j,7+R()*13,'#c17948');
            }
            flecks(A,R,20,32,w-40,d-54,820,'#da8a55','#6c3730');
            // Broken in-situ walls in several squares. Buried edges, no
            // false passages or extra interaction markers on the pit floor.
            for(const [x,y,l,s] of [[36,54,4,1],[38,150,3,1],[64,189,2,-1],[46,269,3,-1],[69,347,2,-1]]){
                for(let i=0;i<l;i++){
                    const u=x+i*14,v=y+(i===l-1?3:0);
                    A.r(u+2,v+7,15,7,shade);stone(A,R,u,v,15,11);
                }
                for(let i=1;i<4;i++)stone(A,R,x+round(R()*2),y+i*9*s,13,10);
                flecks(A,R,x-3,y+7,14*l,7,24,'#e9b06d','#9b5836');
            }
            // Banded section face, dust shelves and fallen stones.
            const strata=['#ffc478','#c87341','#ac5935','#884032','#703839','#5c2d33','#442639'];
            for(let j=0;j<36;j++){
                const k=j<4?0:j<10?1:j<13?2:j<18?3:j<23?4:j<29?5:6;
                A.hl(0,j,w,strata[k]);
                for(let x=0;x<w;x+=7)A.hl(x,j,7,strata[min(6,k+Number(sin(x*.15+j*.13)>.75))]);
            }
            flecks(A,R,2,0,w-5,32,95,'#dd8e52','#6f3734');
            for(const side of [0,1]){
                const mirror=x=>side?w-1-x:x;
                for(let j=1;j<d;j++){
                    const off=round(2*sin(j*.08)+sin(j*.28)+R()*2);
                    for(const [k,col] of [[-4,'#f7c87f'],[-2,'#ffe4a0'],[0,'#cb7944'],[3,'#a45736'],[7,'#793937'],[11,'#552d36'],[14,'#392335']]){
                        const x=k+off;
                        A.hl(mirror(side?x+4:x),j,5,col);
                    }
                    if(R()<.14)chip(A,mirror(round(R()*19-6)),j,1+floor(R()*3));
                }
                for(let j=24;j<d-56;j+=64){
                    const a=mirror(9),b=mirror(17);
                    A.r(a-3,j,7,61,ink).r(a-2,j+1,5,59,wood).vl(a-2,j+1,59,oak).vl(a-1,j+1,59,pine);
                    for(let k=0;k<2;k++)bar(A,a,j+k*32,b,j+15+k*32);
                    for(const v of [j,j+31,j+60])board(A,min(a,b)-6,v,18,5);
                }
                for(let j=8;j<d-8;j+=64){
                    const x=mirror(0);
                    if(j+64<d)A.vl(x,j,64,soot).vl(x-1,j,64,sun);
                    A.r(x-2,j-11,5,14,ink).r(x-1,j-10,3,12,pine)
                        .r(x-1,j-10,3,4,red).hl(x-1,j-6,3,bone).hl(x-2,j-2,5,gold);
                }
            }
            for(let i=0;i<4;i++)board(A,8+i*29,1,31,6);
            for(let j=0;j<35;j++){
                const x=round(R()*(w-1));
                chip(A,x,d-1-floor(R()*12),1+floor(R()*3));
            }
            for(const u of [8,w-16])board(A,u,d-22,8,20);
            A.hl(0,d-2,w,'#f9bd6d').hl(0,d-1,w,'#f9d889');
            for(const x of [23,w-24])A.r(x-2,-4,6,35,ink).r(x-1,-3,4,32,wood).vl(x,-3,32,oak);
            for(const x of [25,38])A.r(x,-3,3,61,ink).vl(x+1,-3,60,gold);
            for(let y=0;y<56;y+=6)A.r(27,y,12,2,wood).hl(27,y,12,sun);
            for(let j=66;j<d-18;j+=96){
                cord(A,0,j,w,j,4,'#eca75b');
                label(A,15,j-8,'A'+(1+(j-66)/96));
            }
            A.vl(w/2,7,d-16,'rgba(255,224,157,.68)');
            for(let j=9;j<d-10;j+=8)A.hl(w/2-1,j,3,bone);
            stake(A,5,3,true);label(A,6,-15,'A');
        });
    }
    function bridge(e){
        const w=e.w;
        return paint(e,-9,-19,w+18,49,(A,R)=>{
            A.r(6,13,w-12,14,shade).r(-4,-1,w+8,23,ink);
            for(let i=-3;i<w+2;i+=8){
                const y=R()<.7?0:1;
                A.r(i,y,7,20,wood).r(i,y,6,17,R()<.5?pine:'#ce8446')
                    .vl(i,y,17,oak).hl(i,y,7,sun).hl(i,16,7,oak)
                    .vl(i+2,y+floor(3*R()),9+4*R(),wood).px(i+3,2,soot).px(i+3,14,ink);
            }
            for(const y of [-11,12])for(const x of [0,w/2,w]){
                if(x<w)cord(A,x,y,x+w/2,y,4,gold);
                A.r(x-2,y-4,6,15,ink).r(x-1,y-3,4,12,wood).vl(x-1,y-3,12,oak)
                    .r(x-1,y-4,4,2,sun).hl(x-2,y,6,gold).hl(x-2,y+2,6,oak);
            }
        });
    }
    function scaffold(e){
        return paint(e,-18,-79,101,146,(A,R)=>{
            for(const x of [7,56]){
                bar(A,x,-45,x,49);
                bar(A,x,-44,x-5,-21);
                bar(A,x,20,x-5,43);
            }
            for(const y of [-28,6,41]){
                bar(A,4,y,57,y+30);bar(A,57,y,4,y+30);
                A.r(28,y+13,6,5,ink).r(29,y+14,4,3,gold);
            }
            for(const x of [2,60]){
                A.r(x-2,-49,5,110,ink).r(x-1,-48,3,107,steel)
                    .vl(x-1,-48,107,bone).r(x-5,57,11,6,ink).r(x-4,58,9,2,tin);
                for(let y=-43;y<57;y+=15)A.r(x-3,y,7,4,ink).hl(x-2,y+1,5,gold);
            }
            // Lower cross brace and stacked film crates behind the live ladder.
            for(const y of [-27,6,39]){
                for(let j=0;j<3;j++)board(A,-6,y+j*3,76,4);
                striped(A,-6,y+8,76);
            }
            for(let i=0;i<3;i++){
                const x=6+(i%2)*14+(i===0?6:0),y=i?27:16;
                A.r(x,y,14,13,ink).r(x+1,y+1,12,10,sea).hl(x+1,y+1,12,mint)
                    .r(x+5,y+4,6,4,bone).hl(x+6,y+5,4,soot).r(x+2,y+2,2,9,jade);
            }
            // Striped canvas awning, cleated guy line and hand winch.
            A.poly([[-7,-51],[4,-63],[58,-63],[71,-51],[71,-46],[-7,-46]],ink);
            for(let i=0;i<7;i++){
                const u=-6+11*i,v=4+8*i,c=i%2?sea:jade;
                A.poly([[u,-51],[v,-62],[v+8,-62],[u+11,-51]],c)
                    .line(u,-52,v,-62,mint).r(u,-51,11,6,c).hl(u,-51,11,mint)
                    .hl(u,-46,10,gold).hl(u,-45,10,ink);
            }
            bar(A,-10,-37,19,-37);bar(A,-9,-36,3,-27);
            A.vl(-10,-33,43,ink).vl(-9,-33,43,gold)
                .ell(-10,-36,5,5,ink).ell(-10,-36,4,4,pine).ell(-10,-36,2,2,sun)
                .ell(-10,10,4,4,ink).ell(-10,10,3,3,oak).px(-10,10,ink)
                .vl(-10,14,5,ink).hl(-13,18,4,ink).vl(-13,16,2,ink);
            cord(A,1,-39,60,-39,5,oak);
            for(let i=0;i<5;i++){
                const x=9+i*10,y=-38+round(sin(i*.78)*3);
                A.poly([[x,y],[x+8,y],[x+4,y+8]],i%2?red:gold).hl(x,y,7,sun);
            }
            label(A,31,-49,'A',15);
        });
    }
    function fence(A,x,y,w){
        A.r(x,y-19,w,19,'rgba(50,49,69,.17)');
        for(let u=0;u<w;u++){
            for(let v=0;v<18;v++){
                if((u+v)%7===0)A.px(x+u,y-v,steel);
                if((u-v)%7===0)A.px(x+u,y-v,'#73606a');
            }
        }
        for(const v of [y-20,y-1])A.r(x,v,w,3,ink).hl(x,v,w,tin);
        A.hl(x,y-25,w,soot);
        for(let u=x+7;u<x+w;u+=16)A.line(u-1,y-26,u+1,y-24,ink).line(u+1,y-26,u-1,y-24,steel);
        for(let u=x;u<=x+w;u+=32)post(A,u,y);
    }
    function post(A,u,y){
        A.r(u-2,y-28,5,31,night).r(u-1,y-27,3,29,steel).vl(u-1,y-27,29,tin)
            .r(u-3,y-27,7,3,ink).hl(u-2,y-27,5,bone).r(u-1,y-19,3,3,red)
            .r(u-1,y-16,3,2,sun).r(u-3,y,7,3,night).hl(u-2,y,5,tin);
    }
    function gate(e,locked){
        const w=e.w,c=w/2;
        return paint(e,-68,-36,w+122,72,A=>{
            // The actual gap is a tile wider than the gate footprint,
            // between the endpoints of the two runs of chain-link.
            for(const x of [-32,w]){
                A.r(x-5,-32,11,48,ink).r(x-4,-30,9,44,sea).r(x-4,-30,3,43,jade)
                    .vl(x-4,-29,43,mint).r(x-6,-32,13,4,ink).hl(x-5,-31,11,bone)
                    .r(x-6,9,13,10,ink).r(x-5,10,11,6,steel).hl(x-5,10,11,tin);
                for(let y=-26;y<8;y+=11)A.r(x-4,y,9,5,red).hl(x-4,y,9,flame).hl(x-4,y+5,9,bone);
            }
            if(locked){
                fence(A,-25,13,w+18);
                bar(A,-24,-6,c-16,12);bar(A,c-16,12,w-7,-6);
                for(let x=-20;x<w-8;x+=24)A.r(x,3,11,4,red).hl(x,3,11,bone);
                cord(A,-27,-6,w-4,-6,7,tin);
                A.ell(c-16,-2,5,6,ink).ell(c-16,-2,3,4,bone).ell(c-16,-2,2,3,steel)
                    .r(c-23,-1,15,12, ink).r(c-22,0,13,9,gold).hl(c-22,0,13,sun)
                    .r(c-17,2,3,3,ink).vl(c-16,4,3,ink);
            }else{
                for(const x of [-29,w-7]){
                    A.r(x,-8,4,24,night).vl(x+1,-8,24,tin);
                    striped(A,x-2,-9,8);
                }
            }
            // Enamel sign to the left of the checkpoint.
            A.r(-64,-20,52,24,ink).r(-63,-19,50,21,'#a03229').r(-62,-18,48,19,red)
                .hl(-62,-18,48,flame).hl(-62,-6,48,clay);
            miniText(A,'ACTIVE',-38,-16,bone,true);
            miniText(A,'EXCAVATION',-38,-10,bone,true);
            A.hl(-55,-3,34,sun); striped(A,-64,2,52);
        });
    }
    function spoil(e){
        const {w,d}=e,[peak,y0]=e.spr.top,high=d-y0;
        return paint(e,-9,-12,w+18,d+20,(A,R)=>{
            // Cast-off limestone in small successive barrow loads. Each
            // ridge has a sun face, a loose slip line and a stony toe.
            for(let j=0;j<high;j++){
                const t=j/high,r=round(3*sin(t*16)+R()*3);
                const l=round(peak*(1-t))-7+r,u=round(peak+(w-peak)*t)+8-r;
                const y=y0+j,k=round(peak-1-9*t+sin(t*14)*4+2*R());
                A.hl(l-2,y,u-l+4,clay).hl(l,y,u-l,'#ac5b34').hl(l,y,k-l+6,'#d28643')
                    .hl(l,y,k-l,'#e89e51').hl(l,y,3,'#f5c06b');
                if(j<3)A.hl(l,y,u-l,'#ffd789');
                if(k-l>6&&R()<.6)A.hl(l+R()*(k-l-4),y,2+R()*3,'#ffcb74');
                if(u-k>6&&R()<.8)A.hl(k+R()*(u-k-3),y,3,'#854330');
            }
            for(let i=0;i<7;i++){
                const x=i*(w/7),y=d-3-floor(R()*6),s=6+floor(R()*6);
                A.ell(x+6,y,s,6,'#a86238').ell(x+5,y-2,s-1,5,'#d28b4c').ell(x+2,y-4,s-5,3,'#efad58');
                for(let j=0;j<7;j++)chip(A,x+R()*15,d-floor(R()*12),1+floor(R()*3));
            }
            for(let i=0;i<w;i++){
                const t=R(),u=peak*(1-t)+w*t*R(),v=y0+t*(high-6);
                if(i%11===0)chip(A,u,v,2);else A.hl(u,v,1+R()*2,u<peak?'#ae683d':'#7c4037');
            }
            for(let i=0;i<20;i++)chip(A,R()*w,d+R()*6,1+floor(R()*2));
            if(e.id==='fl_spoil'){
                A.r(15,d-34,5,34,ink).r(16,d-33,3,32,bone);
                for(let j=d-32;j<d;j+=8)A.r(16,j,3,4,red);
                label(A,17,d-32,'II');
            }
        });
    }
    function bag(A,x,y,alt){
        A.r(x,y+2,26,7,soot).r(x+2,y,22,10,soot).r(x+1,y+2,24,6,'#a56a41')
            .r(x+2,y+1,22,6,alt?'#de9e51':'#ebba75').hl(x+3,y+1,18,'#ffdf8a')
            .hl(x+6,y+2,6,sun).vl(x+4,y+5,3,clay).vl(x+20,y+4,3,clay)
            .hl(x+1,y+6,22,'#b97945').hl(x+7,y+7,9,wood).px(x+3,y+3,bone);
    }
    function cart(A){
        bar(A,21,58,60,42); bar(A,21,54,60,38);
        A.r(56,36,6,4,wood).r(56,40,6,4,wood);
        for(const x of [38,43])bar(A,x,51,x+3,62);
        A.poly([[5,34],[52,34],[43,54],[15,54]],ink)
            .poly([[7,35],[50,35],[41,52],[17,52]],sea)
            .poly([[9,36],[39,36],[32,49],[17,49]],jade)
            .line(16,37,21,50,mint).line(40,36,35,49,steel);
        for(let i=0;i<7;i++)A.ell(13+i*5,34-i%3*2,6,6,clay).ell(12+i*5,33-i%3*2,5,5,oak);
        A.r(5,34,47,4,night).hl(6,34,45,mint).hl(7,35,43,jade);
        bar(A,14,56,30,48);
        A.ell(14,55,9,9,ink).ell(14,55,6,6,steel).ell(14,55,4,4,tin)
            .ell(14,55,3,3,ink).ell(14,55,1,1,gold);
    }
    function bucket(A,x,y){
        A.line(x-8,y-13,x-3,y-22,ink).line(x+8,y-13,x+3,y-22,ink)
            .r(x-3,y-23,7,3,ink).r(x-8,y-14,17,12,ink).r(x-7,y-13,15,10,steel)
            .r(x-6,y-13,6,10,tin).vl(x-5,y-11,9,bone)
            .ell(x,y-2,8,2,soot).ell(x,y-3,7,1,tin).ell(x,y-14,9,4,ink)
            .ell(x,y-14,8,3,bone).ell(x,y-14,7,2,night).hl(x-4,y-9,10,rust);
    }
    function rack(A){
        for(const x of [19,75])A.r(x,-6,5,37,ink).r(x+1,-5,3,35,wood).vl(x+1,-5,34,oak);
        board(A,14,-4,69,8);board(A,17,19,63,6);
        for(let i=0;i<5;i++){
            const x=25+i*11;
            A.r(x,-8,4,38,ink).r(x+1,-7,2,35,pine).vl(x+1,-7,34,oak).r(x+1,1,2,3,red);
            if(i<2){
                A.r(x-2,-12,8,6,ink).r(x,-10,4,2,bone).r(x-3,19,10,9,ink)
                    .r(x-2,20,8,7,steel).r(x-1,20,3,7,tin)
                    .r(x-1,26,6,3,ink).hl(x,27,4,tin).vl(x,21,5,bone);
            }else{
                A.line(x-5,-3,x-3,-7,ink).r(x-4,-9,12,4,night)
                    .hl(x-3,-8,10,tin).hl(x-2,-9,6,bone).vl(x+6,-7,3,steel);
            }
        }
        label(A,71,10,'7',11);
    }
    function sieve(A,R){
        for(const x of [2,26]){
            bar(A,x+2,10,x-1,31);bar(A,x+2,9,x+6,25);
        }
        A.r(-1,1,36,15,ink).r(1,2,32,12,steel);
        for(let i=1;i<32;i+=3)A.vl(i,2,13,night);
        for(let j=3;j<15;j+=3)A.hl(1,j,32,tin);
        flecks(A,R,4,4,23,8,24,oak,clay);
        board(A,-2,-2,38,5);board(A,-2,12,38,6);
        for(const x of [-2,32])A.r(x,1,4,15,wood).vl(x+1,1,15,oak);
        for(let j=0;j<14;j++)chip(A,6+R()*18,25+R()*6,1+floor(2*R()));
    }
    function prop(e){
        return paint(e,-9,-16,e.w+18,e.d+20,(A,R)=>{
            const id=e.id;
            if(id==='ow_sieve')sieve(A,R);
            else if(id==='c1m_trenchkit')cart(A);
            else if(id==='c1m_toolrack')rack(A);
            else if(id==='d_bucket')bucket(A,16,31);
            else if(id==='d_toolbox1'){
                A.r(11,10,10,6,ink).r(13,12,6,3,oak).r(3,14,26,17,ink)
                    .r(4,15,24,14,clay).r(5,15,19,12,red).hl(5,15,22,flame)
                    .r(4,19,24,2,ink).hl(5,27,22,flame);
                for(const x of [8,21])A.r(x,17,4,7,ink).r(x+1,18,2,5,gold).hl(x+1,18,2,bone);
            }else if(id.startsWith('d_sandbag')){
                for(let j=0;j<3;j++)for(let i=0;i<(j%2?2:3);i++)bag(A,-4+i*24+12*(j%2)+floor(R()*3),8+j*7,(i+j)%2);
            }else if(id==='d_rope_coil'){
                for(let i=0;i<4;i++)for(let k=0;k<2;k++){
                    for(let j=0;j<80;j++){
                        const u=PI*j/40;
                        A.px(round(18+(12-i*3)*cos(u)),round(22+(8-2*i)*sin(u))+1-k,k===0?wood:j%5===1?sun:oak);
                    }
                }
                cord(A,18,19,33,29,4,gold);
            }else{
                stake(A,15,31,id==='fl_stake_sam');
                label(A,15,13,id==='fl_stake_sam'?'C':id.slice(-1),12);
            }
        });
    }
    // Weathered sun-dried mud brick and limestone. Recessed door panels
    // and outward-sloping walls distinguish the mastabas from the village.
    const mud=[['#6d3531','#985136','#bd7144','#d6874e','#ebae66'],
        ['#633437','#8b4735','#ad5e3c','#c67545','#de944e']];
    function inscription(A,x,y,n,c){
        for(let j=0;j<n;j++,y+=6){
            if(j%3===0)A.hl(x,y,5,c).px(x+1,y+1,c).vl(x+2,y+2,3,c).hl(x,y+3,5,c);
            if(j%3===1)A.vl(x+1,y,4,c).hl(x,y+3,5,c).vl(x+3,y+1,3,c);
            if(j%3===2)A.hl(x+1,y,3,c).vl(x,y+1,2,c).px(x+2,y+2,c).vl(x+4,y+1,2,c).hl(x+1,y+3,3,c);
        }
    }
    function row(A,R,x,y,w,h,pal){
        let end=x+w;
        while(x<end){
            const len=min(end-x,11+floor(R()*9)),k=end-x-len<8?end-x:len;
            stone(A,R,x,y,k+1,h,pal);x+=k;
        }
    }
    function rubble(A,R,x,y,w){
        for(let i=0;i<w/4;i++){
            const u=x+floor(R()*w),v=y+floor(R()*9)-3;
            chip(A,u,v,1+floor(R()*3));
        }
        flecks(A,R,x,y-1,w,13,w/2,'#ffe3a6','#bd7747');
    }
    function mastaba(A,R,x,y,w,h){
        A.ell(x+w/2+5,y-2,w/2+5,6,shade);
        for(let j=0;j<h;j++){
            const u=x+(h-j-1)*2,v=y-9*(h-j);
            row(A,R,u,v,w-4*(h-j-1),10);
            A.r(x+w-4-(h-j-1)*2,v+1,4,9,shade);
        }
        const v=y-9*h-8,u=x+2*h;
        // Corbelled slab cap and the remnants of a recessed offering niche.
        A.poly([[u-1,v+8],[u+7,v-2],[x+w-2*h-4,v-2],[x+w-2*h+2,v+8]],'#ae7347');
        row(A,R,u+5,v-4,w-4*h-8,7);
        row(A,R,u-2,v,w-4*h+4,9);
        A.hl(u,v+7,w-4*h,sun);
        const cx=x+(w>>1);
        A.r(cx-9,y-19,19,19,clay).r(cx-8,y-18,17,18,'#f7c478')
            .r(cx-6,y-15,13,15,'#814337').r(cx-4,y-13,9,13,soot)
            .r(cx-2,y-11,6,11,'#9a5340').vl(cx,y-9,9,wood)
            .hl(cx-8,y-18,17,sun).hl(cx-5,y-14,11,oak).hl(cx-3,y-12,7,gold);
        for(const u of [cx-15,cx+11])inscription(A,u,y-15,2,clay);
        rubble(A,R,x-1,y,w+2);
        if(R()<.6)stone(A,R,x+w-10,y-4,13,9);
    }
    function column(A,R,x,y,h){
        stone(A,R,x-12,y-7,25,9);
        for(let j=0;j<h;j++){
            const v=y-14-j*9;
            A.ell(x,v+6,9,3,clay).r(x-9,v-1,19,8,soot).r(x-8,v-2,17,9,'#ab643b')
                .r(x-7,v-1,11,9,'#e6af66').r(x-5,v-2,4,10,'#ffda90').ell(x,v-2,9,2,'#fff4bc')
                .ell(x,v-2,8,1,'#d39555').hl(x-5,v+5,2,'#c37944');
        }
        if(h>2)A.r(x-8,y-11-(h-1)*9,17,2,sea).hl(x-7,y-9-(h-1)*9,15,red);
        rubble(A,R,x-16,y,32);
    }
    function village(A,R){
        for(const [x,y,w,h] of [[6,16,51,3],[81,22,38,2],[124,27,52,4],[8,59,82,2],[126,71,51,1]]){
            for(let j=0;j<h;j++)row(A,R,x+j*3,y-j*9-9,w-j*7,10,j===0?limestone:mud);
            if(h>=2)stone(A,R,x+3,y-h*9-6,15,7,mud);
            rubble(A,R,x-3,y,w+5);
        }
        for(let j=0;j<4;j++)stone(A,R,8,12+j*9,13,13,mud);
        for(let j=0;j<3;j++)stone(A,R,158,23+j*10,14,14,mud);
        column(A,R,61,28,2);column(A,R,124,42,4);column(A,R,170,79,1);
        stone(A,R,70,72,23,11);stone(A,R,88,78,14,12);
    }
    function site(m,e){
        const tomb=e.id==='c1p_cemetery';
        // These are open, walkable sites. Low foundations sit beneath the
        // player. The near row retains the original site's foreground sort.
        const paving=paint(e,-12,-36,e.w+24,e.d+48,(A,R)=>{
            for(let i=0;i<102;i++){
                const x=floor(R()*e.w),y=floor(R()*e.d);
                A.hl(x,y,4+R()*7,'#deb075').hl(x+1,y+1,4+R()*6,'#ffe0a1');
            }
            for(let i=0;i<12;i++)rubble(A,R,floor(R()*(e.w-18)),floor(R()*e.d),21);
            if(tomb){
                mastaba(A,R,2,26,62,3);mastaba(A,R,152,31,67,4);
                for(let j=0;j<5;j++){
                    stone(A,R,77,6+j*9,11,12);stone(A,R,133,6+j*9,11,12);
                }
                row(A,R,77,48,22,10);row(A,R,124,48,20,10);
                stone(A,R,108,11,12,8);stone(A,R,99,24,14,10);
                row(A,R,8,59,42,11);
            }else village(A,R);
        });
        paving.flat=true;
        m.ents.push({x:e.x,y:e.y,w:0,d:0,sortY:-1e9+e.y,spr:paving,gizaDecor:true});
        e.spr=paint(e,-8,43,e.w+18,68,(A,R)=>{
            if(tomb){
                mastaba(A,R,37,88,56,3);mastaba(A,R,128,92,49,2);
                row(A,R,183,79,36,11);rubble(A,R,180,90,39);
            }else{
                row(A,R,11,81,38,11);rubble(A,R,12,94,39);
                row(A,R,119,84,32,11);rubble(A,R,117,95,34);
            }
        });
        e.spr.noShadow=true;
    }
    function ruin(e){
        return paint(e,-12,-32,e.w+24,e.d+44,(A,R)=>{
            const id=e.id;
            if(id==='c1p_falsedoor'){
                stone(A,R,-8,22,48,10);
                A.r(-3,-19,38,45,clay).r(-2,-18,36,43,'#ffdc90')
                    .r(5,-15,22,39,'#a55a38').r(6,-13,20,37,'#efac55')
                    .r(8,-9,16,32,soot).r(10,-8,12,30,'#ca8153')
                    .r(12,0,8,23,wood).r(13,2,6,21,'#61353b').vl(16,2,21,clay)
                    .r(9,-8,14,5,'#734237').hl(10,-8,12,oak).hl(10,-3,12,sun);
                for(const x of [-1,28])inscription(A,x,-13,6,clay);
                stone(A,R,-7,-28,46,11);
                for(let x=0;x<33;x+=4)A.r(x,-20,2,3,x%8?sea:red);
                A.hl(-4,-22,39,clay).hl(-4,-16,39,soot);
                rubble(A,R,-3,31,38);
            }else if(id==='ow_ruin_note'||id==='c1a_mason'){
                const mark=id==='c1a_mason';
                stone(A,R,-4,mark?4:11,41,21+(mark?7:0));
                A.hl(-1,18,33,red);
                if(mark){
                    A.ell(10,24,9,5,clay).ell(10,24,8,4,'#edb873');
                    for(let x=4;x<18;x+=5)inscription(A,x,22,1,clay);
                    A.line(20,23,25,19,soot).line(25,19,30,23,soot).vl(21,23,6,soot)
                        .vl(29,23,6,soot).hl(21,28,8,soot).ell(25,25,2,1,bone).px(25,25,ink);
                }else for(let x=0;x<31;x+=7)inscription(A,x,22,1,wood);
                rubble(A,R,-4,31,40);
            }else if(id.startsWith('d_claypot')){
                A.ell(14,24,10,8,clay).ell(13,24,8,7,rust).ell(10,22,4,6,flame)
                    .hl(5,25,18,soot).hl(6,27,16,oak).ell(14,17,9,4,wood)
                    .ell(14,16,9,4,oak).ell(14,16,7,3,ink)
                    .poly([[18,17],[22,16],[17,23],[21,25],[15,28]],soot)
                    .poly([[26,24],[31,28],[24,31]],clay).line(26,24,30,27,flame);
            }else if(e.d>e.w){
                for(let j=0;j<e.d;j+=12){
                    stone(A,R,1,j,17,14);
                    if(j<44||j>72)stone(A,R,3,j-7,12,12);
                }
                rubble(A,R,-4,e.d,24);
            }else{
                row(A,R,0,19,e.w,13);
                if(id!=='fl_ruins')row(A,R,2,10,e.w-9,10);
                if(e.w>48)row(A,R,12,2,21,10);
                rubble(A,R,-1,31,e.w+2);
            }
        });
    }
    function seal(e){
        return paint(e,-19,-35,70,70,(A,R)=>{
            // Four movable sockets sit around the amber boss. The glyphs
            // themselves are shown close up, in their current puzzle order.
            for(let i=0;i<3;i++)row(A,R,-12,19-15*i,57,16);
            stone(A,R,-8,-27,48,13);
            for(const [r,c] of [[26,ink],[25,wood],[23,oak],[21,sun],[19,'#da994f'],[17,wood],[16,sea],[13,ink],[11,gold],[10,wood],[9,clay],[7,rust],[5,flame]])
                A.ell(16,3,r,r,c);
            A.ell(13,0,4,4,gold).ell(12,-1,2,2,sun).px(18,6,sun);
            for(let j=0;j<24;j++){
                const t=j*PI/12,x=16+round(cos(t)*20),y=3+round(sin(t)*20);
                if(j%6===0)A.ell(x,y,6,6,ink).ell(x,y,5,5,gold).ell(x,y,4,4,sea)
                    .ell(x,y,2,2,j%12?jade:rust).px(x-1,y-1,bone);
                else A.line(x,y,x+round(cos(t)*2),y+round(sin(t)*2),wood);
            }
            for(let j=0;j<7;j++)A.line(-10+j,30,2+j,2,[ink,oak,pine,wood,pine,wood,ink][j]);
            A.r(-5,17,9,5,ink).hl(-4,18,7,tin).px(-1,20,sun);
            rubble(A,R,-10,28,53);
        });
    }
    function fossil(A,x,y,r){
        A.ell(x,y,r+1,r,ink).ell(x,y,r,r-1,'#c8874b').ell(x,y-1,r,r-1,bone);
        for(let i=0;i<78;i++){
            const t=i*.19,u=x+round(cos(t)*r*.011*i),v=y-1+round(sin(t)*r*.01*i);
            A.px(u,v,wood);
        }
        A.hl(x-3,y-5,4,sun);
    }
    function pavement(e){
        return paint(e,-14,-44,e.w+28,e.d+56,(A,R)=>{
            // Jagged bedrock seams, partly buried in orange drift sand.
            for(let j=-1;j<4;j++)for(let i=0;i<5;i++){
                if(j<0&&(i===0||i===4))continue;
                const x=i*33-3,y=j*26-5,w=30+floor(R()*7),h=23+floor(R()*6);
                const shape=[[x+6,y],[x+w-6,y-4],[x+w,y+6],[x+w-3,y+h-3],
                    [x+17,y+h+1],[x+2,y+h-4],[x-2,y+9]];
                for(const [k,c] of [[4,'#905738'],[3,'#bd8651'],[1,'#ffe3a6'],[0,R()<.4?'#efc389':'#f6d199']])
                    A.poly(shape.map(([u,v])=>[u,v+k]),c);
                A.line(x+6,y,x+w-6,y-4,bone).line(x-2,y+9,x+6,y,bone)
                    .line(x+17,y+h,x+21,y+h-6,'#bb8049').line(x+20,y+h-5,x+25,y+h-8,'#c9935a');
                flecks(A,R,x+4,y+3,w-10,h-6,15,bone,'#cd9558');
                if(R()<.4)A.ell(x+6,y+6,3,2,'#ce9558').ell(x+6,y+6,2,1,'#ffe5af').px(x+6,y+6,wood);
            }
            for(let j=0;j<4;j++)rubble(A,R,-3+floor(R()*130),floor(R()*100),25);
        });
    }
    function geology(e){
        if(e.id==='c1p_pavement')return pavement(e);
        if(e.id==='c1p_ramp')return paint(e,-6,-31,e.w+14,70,(A,R)=>{
            for(let j=0;j<e.w;j++){
                const y=round(j*22/e.w)-19;
                A.vl(j,y,29,'#d48848').vl(j,y+6,15,'#de9954');
                for(const v of [y+9,y+17])A.vl(j,v,2,wood).px(j,v+2,sun);
                flecks(A,R,j,y+3,1,16,1,oak,'#964f35');
            }
            for(let i=0;i<14;i++){
                const x=i*14,y=round(x*22/e.w)-19;
                stone(A,R,x,y-6,15,10,mud);
                stone(A,R,x,y+20,15,11,mud);
                if(i===0||i===1||i===7)stone(A,R,x,y+12,15,10,mud);
                if(i%3===1)rubble(A,R,x,y+30,19);
            }
        });
        if(e.id.startsWith('c1p_fossil'))return paint(e,7,13,19,20,A=>fossil(A,16,24,7));
        return paint(e,-14,-12,e.w+28,53,(A,R)=>{
            if(e.id==='c1p_looterpit'){
                for(const [r,c] of [[24,'#d38543'],[21,'#b05831'],[18,wood],[16,'#532e35'],[13,ink],[10,'#160f21']])
                    A.ell(16,16+floor((23-r)/5),r,floor(.6*r),c);
                for(let i=0;i<31;i++){
                    const a=R()*2*PI;
                    chip(A,16+round(cos(a)*23),17+round(sin(a)*15),1+floor(R()*3));
                }
                bar(A,21,6,36,-5);
                A.r(19,4,8,6,ink).r(20,5,6,4,steel).hl(20,5,4,bone).line(10,10,16,6,pine);
            }else if(e.id==='ow_lookout'){
                for(let i=0;i<5;i++)stone(A,R,2+i*2,24-i*7,28-i*4,8);
            }else if(e.id==='perimeter'){
                stone(A,R,-4,7,21,16);stone(A,R,17,20,19,11);rubble(A,R,-5,30,36);
            }else{
                const x=floor(e.w/2);
                A.poly([[x-17,20],[x-10,7],[x+4,4],[x+14,10],[x+18,24],[x+12,32],[x-10,31]],soot)
                    .poly([[x-16,20],[x-9,8],[x+4,5],[x+13,11],[x+16,24],[x+11,30],[x-9,30]],'#a5633e')
                    .poly([[x-16,20],[x-9,8],[x+4,5],[x+11,15],[x+4,26],[x-6,27]],'#da9e60')
                    .poly([[x-16,20],[x-9,8],[x+4,5],[x+2,13],[x-8,19]],'#f7cf8e')
                    .line(x-9,8,x+4,5,bone).line(x-4,17,x+2,20,wood).line(x+2,20,x+1,24,wood);
                rubble(A,R,x-17,30,36);
            }
        });
    }
    function dress(m){
        const trenchA=m.ents.find(e=>e.id==='trench');
        for(const e of m.ents){
            const id=e.id||'';
            if(id==='trench'){e.spr=trench(e); e.sortY=-1e9+e.y;}
            else if(!id&&trenchA&&e.x===trenchA.x&&e.w===trenchA.w&&e.d===18&&e.spr?.flat)e.spr=bridge(e);
            else if(id==='fl_scaffold')e.spr=scaffold(e);
            else if(id==='puzzle_glyph')e.spr=seal(e);
            else if(id==='ow_ruins'||id==='c1p_cemetery')site(m,e);
            else if(/^(c1p_falsedoor|d_claypot2?|ow_ruin_note|d_ruin[1234]|c1a_mason|fl_ruins)$/.test(id)){
                e.spr=ruin(e);if(e.sortY==null)e.sortY=-1e9+e.y;
            }else if(/^(perimeter|ow_lookout|d_bould[12]|c1p_looterpit|c1p_pavement|c1p_fossil[0-4]|c1p_ramp)$/.test(id)){
                e.spr=geology(e);if(e.sortY==null)e.sortY=-1e9+e.y;
            }
            else if(/^(fl_spoil|ow_spoil|d_spoil[23])$/.test(id))e.spr=spoil(e);
            else if(/^(ow_sieve|c1m_trenchkit|c1m_toolrack|d_bucket|d_toolbox1|d_sandbag[123]|d_rope_coil|d_stake[123]|fl_stake_sam)$/.test(id))e.spr=prop(e);
            else if(id==='dig_gate'){
                e.sprLocked=gate(e,true);
                e.spr=gate(e,false);
            }
        }
    }
    return {dress};
})();
