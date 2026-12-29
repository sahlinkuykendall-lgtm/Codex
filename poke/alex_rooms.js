// Alexandria • rooms and terraces. The two worktops share the same reach
// as the street interactions. All scenery behind them stops at the skirting.
const AlexRooms=(()=>{
    const {round,floor,sin,cos,PI}=Math;
    const ink='#151c30',navy='#213653',sea='#16677c',ice='#81dbe0',jade='#238579',
        ivory='#fff3cc',sand='#dfa464',brass='#ba723b',gold='#ffd06c',white='#fffef1',
        plum='#472d43',wine='#932f48',red='#e15b41',oak='#70413c',cedar='#aa5d3b';
    // Floor, inlay, wall, trim. Each palette is indexed by the public place id.
    const plan={
        fort:['#d6a879','#94604b','#d99b5f','#865241'],
        yacht:['#845547','#d9b578','#283955','#19233c'],
        launch:['#7e9d95','#316574','#e1b473','#285464'],
        boat:['#a56d49','#673c37','#315764','#53353a'],
        hotel:['#deb487','#784048','#872f4b','#48233a'],
        survey:['#8baea7','#215867','#b4c6b8','#206175'],
        books:['#c69b6c','#5e4d41','#e6d1ae','#824530'],
        cafe:['#d5b396','#365a77','#ffda98','#226783'],
        catacombs:['#75555b','#482942','#9b6960','#593649'],
        market:['#87958f','#425664','#b37c51','#5b423c'],
        pillar:['#bb8151','#694130','#cd8e53','#7a4937'],
        mosque:['#679b8f','#174658','#91b6a7','#146374'],
        train:['#bea388','#415259','#d8a367','#2c4848'],
        depot:['#967b67','#484355','#8e624a','#42323c'],
        poet:['#925345','#60343c','#577577','#633438'],
        bus:['#bda787','#9b4b32','#e2b676','#944231']
    };
    const blocks=()=>[[43,145,84,37],[354,145,84,37]];
    function gem(a,x,y,w,h,c){
        a.poly([[x,y-h],[x+w,y],[x,y+h],[x-w,y]],c);
    }
    function bloom(a,x,y,r,c){
        const g=a.g,v=g.createRadialGradient(x,y,1,x,y,r);
        v.addColorStop(0,c);v.addColorStop(1,c.slice(0,7)+'00');
        g.fillStyle=v;g.fillRect(x-r,y-r,2*r,2*r);
    }
    function edge(a,x,y,w,h,c,d=ink){
        a.r(x-1,y-1,w+2,h+3,d).r(x,y,w,h,c).hl(x,y,w,ivory+'88')
            .vl(x,y,h,ivory+'56').vl(x+w-1,y,h,d+'94').hl(x,y+h-1,w,d+'75');
    }
    function arch(a,x,y,w,h,c){
        const r=w>>1;
        if(2*r>h){
            for(let i=0;i<h;i++){
                const n=round(r*Math.sqrt(1-((i-r)/r)**2));
                a.hl(x-n,y-h+i,2*n+1,c);
            }
            return;
        }
        a.ell(x,y-h+r,r,r,c).r(x-r,y-h+r,w+1,h-r,c);
    }
    function lamp(a,x,y){
        a.vl(x,0,y-12,ink).vl(x+1,0,y-12,brass);
        gem(a,x,y,9,16,ink);gem(a,x,y,8,14,sand);
        a.r(x-7,y-7,15,15,oak).r(x-6,y-6,13,13,'#f89639')
         .r(x-4,y-6,9,12,ivory).r(x-1,y-4,3,9,white);
        for(let s of [-1,1])a.vl(x+s*3,y-6,13,brass);
        for(let k of [-8,7])a.hl(x-8,y+k,17,gold).hl(x-8,y+k+1,oak);
        a.hl(x-2,y+14,5,ink).vl(x,y+15,4,brass);
        bloom(a,x,y,40,'#ffb04482');bloom(a,x,y,12,'#fff27c75');
    }
    function planter(a,x,y,flowers){
        const r=rng(x);
        a.ell(x+2,y,13,3,ink+'64').r(x-7,y-12,15,12,oak).r(x-6,y-12,9,11,cedar)
            .r(x-9,y-14,19,4,ink).r(x-8,y-14,17,3,brass).hl(x-8,y-14,14,gold);
        for(let i=0;i<17;i++){
            const s=i%2?1:-1,u=x+s*(7+r()*11),v=y-19-r()*17;
            a.poly([[x,y-14],[u-5,v+3],[u,v-6],[u+5,v+3]],['#12404a','#246456','#519054'][i%3])
             .line(x,y-14,u,v,'#9bb650');
            if(flowers&&i%4===1)a.ell(u,v,3,2,wine).r(u-2,v-2,4,3,'#f98080').px(u,v-2,white);
        }
    }
    function dial(a,x,y,r){
        for(const [q,c] of [[r+4,ink],[r+3,brass],[r+2,gold],[r+1,oak],[r,ivory]])a.ell(x,y,q,q,c);
        for(let i=0;i<12;i++){
            const t=i*PI/6;
            a.line(x+(r-1)*sin(t),y+(r-1)*cos(t),x+(r-4)*sin(t),y+(r-4)*cos(t),oak);
        }
    }
    function ring(a,x,y,r,c=red){
        for(let i=0;i<8;i++){
            const d=i*PI/4;
            a.line(x,y,x+r*sin(d),y+r*cos(d),plum);
        }
        // Draw the outline first so the following segment does not
        // stamp its black edge through its neighbour.
        for(let k of [3,2])for(let i=0;i<144;i++){
            const d=i*PI/72,u=x+r*cos(d),v=y+r*sin(d);
            const tone=c===red&&i%36<9?ivory:c;
            a.ell(u,v,k,k,k===3?ink:tone);
        }
        for(let i=0;i<34;i++){
            const d=PI*(1+i/64);
            a.px(x+(r+1)*cos(d),y+(r+1)*sin(d),ivory+'7a');
        }
        a.ell(x,y,4,4,ink).ell(x,y,3,3,sand).ell(x,y,1,1,oak);
    }
    function paper(a,x,y,w=20,h=14){
        a.r(x+1,y+1,w,h,oak).r(x,y,w,h,'#dcc192').r(x,y,w-2,h-1,ivory);
        for(let k=3;k<h-2;k+=2)a.hl(x+2,y+k,w-6-k%3,'#aa8260');
        a.r(x+w-6,y+h-5,3,3,wine);
    }
    function chart(a,x,y,w,h){
        edge(a,x,y,w,h,'#659b9d',oak);
        a.poly([[x,y],[x+w*.5,y],[x+w*.28,y+h*.33],[x+w*.52,y+h*.49],[x+w*.23,y+h*.71],[x+w*.4,y+h],[x,y+h]],'#e9ce8f')
         .poly([[x+w,y+h*.32],[x+w*.81,y+h*.57],[x+w*.71,y+h*.52],[x+w*.66,y+h],[x+w,y+h]],'#e9ce8f');
        for(let k=1;k<6;k++)a.vl(x+w*k/6,y,h,ink+'31').hl(x,y+h*k/6,w,ink+'31');
        for(let i=0;i<7;i++)a.ell(x+w*(.28+i*.084),y+h*(.8-.51*i/6),1,1,wine);
        gem(a,x+.8*w,y+h*.19,2,h*.12,ivory);gem(a,x+.8*w,y+h*.19,h*.12,2,ivory);
        a.px(x+.8*w,y+h*.19,ink);
    }
    function shelf(a,x,w,keys=false){
        const R=rng(x);
        edge(a,x,15,w,84,oak);
        for(const y of [40,66,92]){
            a.r(x+4,y-21,w-8,22,ink);
            for(let u=x+6;u<x+w-10;){
                const h=10+floor(R()*10),c=[cedar,'#417b81',wine,'#87735b',navy,brass][floor(R()*6)];
                if(keys){
                    a.r(u+3,y-18,6,3,sand).px(u+5,y-17,ink);
                    if(R()>.31)a.ell(u+6,y-11,2,2,brass).px(u+6,y-11,ink).vl(u+6,y-9,6,gold).hl(u+6,y-5,3,sand);
                    u+=14;
                }else{
                    a.r(u,y-h,4,h,c).hl(u,y-h+2,4,sand).hl(u,y-3,4,gold+'96').vl(u,y-h,h,ivory+'47');
                    u+=5+floor(R()*2);
                }
            }
            a.hl(x+2,y,w-4,brass).hl(x+3,y+1,w-6,cedar);
        }
        edge(a,x-2,13,w+4,4,cedar);
    }
    function stone(a,x,y,w,h,c){
        const R=rng(x+y);
        a.r(x,y,w,h,shade(c,-.43));
        for(let i=0;i<h;i+=12)for(let u=i%24?-16:0;u<w;u+=33){
            const start=Math.max(0,u),len=Math.min(w,u+32)-start;
            a.r(x+start,y+i,len,11,shade(c,R()*.17-.1)).hl(x+start,y+i,len,ivory+'59')
             .hl(x+start+4,y+i+8,len*.55,oak+'2b');
        }
    }
    function pillar(a,x,c){
        a.r(x-12,7,26,96,ink).r(x-11,7,22,96,c).r(x+6,7,6,96,ink+'68');
        for(let k=-9;k<6;k+=4)a.vl(x+k,9,88,ivory+'82').vl(x+k+2,9,88,ink+'4b');
        for(const [y,w,h] of [[87,27,6],[94,33,9],[8,31,6],[14,26,4]]){
            edge(a,x-(w>>1),y,w,h,c,plum);
        }
    }
    // Recess the sea and the city's roofline behind the window openings.
    function bay(a,light){
        const R=rng(177),night=light===2;
        const [sky,sun,town,water]=[['#549dca','#ffe3a6','#8e8a91','#258fa1'],
            ['#8f76a8','#ffb572','#985667','#86577b'],['#112242','#385985','#202e4b','#124567']][light];
        a.vgrad(0,0,480,61,sky,sun).vgrad(0,59,480,44,water,night?'#1e2d50':'#225777');
        for(let i=0;i<72;i++){
            const x=floor(R()*480),y=R()*39;
            if(night)a.px(x,y,white+'b4');else a.hl(x,y,14+R()*40,white+'4a');
        }
        a.ell(295,light===1?39:29,night?8:13,night?8:13,ivory);
        bloom(a,295,34,36,night?'#a3effb44':'#fff1be99');
        for(let x=0;x<480;){
            const w=5+floor(R()*12),h=3+R()*15;
            a.r(x,60-h,w,h+1,town).r(x+w*.3,57-h,w*.4,4,town).hl(x,60-h,w,ivory+'6b');
            if(R()>.7)a.ell(x+4,60-h,4,4,town).vl(x+4,51-h,8,town);
            for(let u=2;u<w-1;u+=4)for(let v=3;v<h;v+=4)a.px(x+u,60-h+v,night&&R()>.48?gold:navy);
            x+=w+1;
        }
        for(let k=0;k<190;k++){
            const x=floor(R()*480);
            a.hl(x,61+R()*39,3+R()*8,x>275&&x<303?gold+'b0':white+'58');
        }
        for(let x of [74,162,266,389]){
            const y=x%3?83:71;
            a.vl(x,y-25,26,navy).poly([[x-2,y-24],[x-15,y-6],[x-2,y-5]],ivory)
             .poly([[x+1,y-19],[x+11,y-5],[x+1,y-6]],sand)
             .poly([[x-16,y-3],[x+15,y-3],[x+11,y+1],[x-9,y+1]],ink).hl(x-12,y+1,22,ice);
        }
    }
    function floorArt(a,id,R){
        const [base,trim]=plan[id],deck=['boat','yacht','poet'].includes(id);
        const stonework=['catacombs','pillar','fort'].includes(id);
        const w=deck?84:stonework?43:24,h=deck?10:16;
        a.r(0,96,480,184,shade(base,-.21));
        for(let j=0;j<11+(deck?8:0);j++)for(let x=j%2&&w>24?-w/2:0;x<480;x+=w){
            const y=97+j*h;
            a.r(x,y,w-1,h-1,shade(base,R()*.07-.03)).hl(x,y,w-1,ivory+'34').vl(x,y,h-1,ivory+'21');
            if(deck)a.hl(x+6,y+3,w*.61,plum+'31').px(x+3,y+4,oak);
            else if(!stonework&&j%2&&x%48===0)gem(a,x,y,3,2,trim+'9c');
        }
        for(let k=0;k<150;k++)a.hl(R()*480,100+R()*173,3+R()*8,k%2?ivory+'1a':ink+'0d');
        for(let x of [27,445])a.r(x,97,8,177,trim).vl(x+2,98,173,sand).vl(x+6,98,173,oak);
        for(let y of [110,252])a.r(27,y,426,6,trim).hl(27,y+2,426,sand);
        if(['hotel','poet','mosque','cafe'].includes(id)){
            const c=id==='mosque'||id==='cafe'?sea:wine,d=id==='hotel'?plum:navy;
            const w=id==='mosque'?364:178,x=240-w/2;
            a.r(x+4,136,w,111,ink+'64');
            for(let i=x;i<x+w;i+=3)a.vl(i,128,122,sand);
            for(let [i,z] of [[0,d],[2,brass],[3,c],[5,d],[11,sand],[12,c]])
                a.r(x+i,132+i,w-2*i,114-2*i,z);
            for(let u=x+9;u<x+w-6;u+=10)for(let v of [140,238])gem(a,u,v,4,3,brass);
            for(let i=0;i<(w>200?5:3);i++){
                const u=240+(i-(w>200?2:1))*floor(w*.28*(w>200 ? .62 : 1));
                for(const [r,z] of [[27,d],[25,sand],[24,c],[21,d],[15,c],[9,brass],[7,d]])gem(a,u,189,r,r*1.5,z);
            }
        }
        if(['fort','survey','yacht','books'].includes(id)){
            for(const [r,z] of [[60,trim],[58,base],[56,trim],[51,base]])a.ell(240,197,r,r*.68,z);
            for(let j=0;j<8;j++){
                const angle=PI/4*j,r=j%2?31:48;
                const at=(t,l)=>[240+sin(t)*l,197+cos(t)*.68*l];
                for(let k of [-1,1])a.poly([at(0,0),at(angle,r),at(angle+k*.57,12)],k>0?trim:sand);
            }
            a.ell(240,197,6,4,trim).ell(240,197,3,2,gold);
        }
        a.hl(0,96,480,navy);
        for(let i=0;i<21;i++)a.hl(0,101+i,480,ink+(96-i*4).toString(16));
    }
    function frame(a,x,y,w,h,trim,view){
        edge(a,x-5,y-5,w+10,h+10,trim);
        a.g.drawImage(view,x,y,w,h,x,y,w,h);
        a.hl(x,y,w,oak).vl(x,y,h,oak).hl(x,y+h,w,ivory).vl(x+w,y,h,ivory);
        a.r(x+w/2-2,y,4,h,trim).vl(x+w/2-2,y,h,sand).hl(x,y+h/3,w,trim)
         .poly([[x,y],[x+w*.34,y],[x+w*.63,y+h],[x+w*.33,y+h]],white+'2c');
        edge(a,x-8,y+h+2,w+16,5,trim);
    }
    function drapes(a,x,w,c){
        for(let s of [-1,1]){
            const u=x+s*w/2;
            for(let i=0;i<3;i++){
                const w=26-i*5,t=u+s*i;
                a.poly([[t-s*w,10],[t+s*7,10],[t+s*6,93],[t-s*w*.72,93],
                        [t-s*w*.33,63],[t-s*w*.7,45]],shade(c,(i-1)*.24));
            }
            a.r(u-10,60,20,4,brass).hl(u-10,60,19,gold).vl(u-s*9,60,16,gold);
            gem(a,u-s*9,75,3,5,sand);
        }
        a.r(x-w/2-9,7,w+18,6,oak).hl(x-w/2-9,7,w+18,gold);
    }
    function cases(a,x,y){
        for(const [i,c] of [sea,cedar,'#815141'].entries()){
            const u=x+i*5,w=37-i*6,b=y-i*10;
            a.r(u+w/2-4,b-12,8,4,ink);
            edge(a,u,b-9,w,10,c);
            for(let k of [4,w-6])a.r(u+k,b-9,2,10,oak).r(u+k,b-6,2,2,gold);
            a.hl(u+6,b-5,w-11,ink+'62').r(u+9,b-7,5,4,sand);
        }
    }
    function jar(a,x,y,w,c){
        a.ell(x+1,y,w+2,3,ink+'76');
        for(let i of [-1,1])a.ell(x+w*i,y-w*2,4,5,ink).ell(x+w*i,y-w*2,3,4,brass).ell(x+w*i,y-w*2,2,3,oak);
        a.ell(x,y-w*1.4,w,w*1.4,plum).ell(x-1,y-w*1.4,w-1,w*1.4-1,c)
            .r(x-w+3,y-w*3,2*w-6,w,cedar).vl(x-4,y-w*3,8,sand)
            .ell(x-3,y-w*1.5,w*.4,w,ivory+'4a')
            .hl(x-w,y-w*2,2*w+1,oak).hl(x-w,y-w*2+1,2*w+1,sand)
            .hl(x-w,y-w,2*w+1,oak).hl(x-w,y-w+1,2*w+1,sand);
        gem(a,x,y-w*1.5,3,4,navy);
        edge(a,x-w+2,y-w*3-2,2*w-3,3,brass);
    }
    function lighthouse(a,x,y){
        for(const [v,w,h] of [[0,28,4],[4,19,17],[21,13,11],[32,10,5]]){
            edge(a,x-w/2,y-v-h,w,h,'#ebbf76',oak);
            a.r(x+w/6,y-v-h,w/3,h,brass);
            if(h>7)for(let j=0;j<2;j++)a.r(x-4,y-v-h+2+j*5,2,3,plum);
        }
        a.r(x-7,y-38,15,3,oak).ell(x,y-40,4,4,red).r(x-2,y-46,4,8,gold).r(x-1,y-43,2,4,white);
        bloom(a,x,y-43,14,'#ffc25bb2');
    }
    function trainSide(a,bus,night){
        // Tram in the repair shed, or an intercity microbus under the canopy.
        const x=bus?123:58,w=480-2*x,b=94,h=bus?54:65,c=bus?ivory:'#d79b33';
        for(let u of [x+33,x+w-35]){
            a.ell(u,b-2,12,12,ink).ell(u,b-2,8,8,'#555360').ell(u,b-2,6,6,sand).ell(u,b-2,3,3,plum);
        }
        if(!bus){
            a.line(203,1,225,17,ink).line(269,1,248,17,ink).r(x-5,b-h-7,w+10,8,ink);
            edge(a,x+5,b-h-12,w-10,10,'#6e6964');
        }
        edge(a,x,b-h,w,h,c);
        const n=bus?5:9;
        for(let j=0;j<n;j++){
            const u=x+11+j*38;
            edge(a,u,b-h+6,32,24,night?'#bf8d46':'#397381');
            a.r(u+1,b-h+7,30,17,night?'#eec475':'#6bb0bb')
             .poly([[u+1,b-h+6],[u+11,b-h+6],[u+24,b-h+29],[u+14,b-h+29]],ivory+'59')
             .r(u+11,b-h+22,14,8,navy).hl(u+1,b-h+14,30,navy);
        }
        for(const [y,h,col] of [[b-18,8,bus?red:navy],[b-9,3,bus?oak:sand],[b-2,5,ink]])a.r(x,y,w,h,col);
        if(bus){
            a.poly([[x+w-31,b-h],[x+w,b-h],[x+w+16,b-26],[x+w-31,b-26]],ivory)
             .poly([[x+w-27,b-h+5],[x+w-3,b-h+5],[x+w+8,b-29],[x+w-27,b-29]],sea);
            edge(a,x+w-31,b-26,49,26,ivory);
            a.r(x+w+11,b-21,7,5,gold).r(x+w+12,b-7,9,6,ink);
            for(let i=0;i<4;i++)a.vl(x+45+i*38,b-22,21,oak+'78');
            a.r(x+29,b-h-6,138,6,ink).hl(x+29,b-h-5,138,brass);
            for(let i=0;i<4;i++)edge(a,x+32+i*33,b-h-17,28,12,[cedar,wine,jade,navy][i]);
        }else{
            for(const u of [x+46,x+w-88]){
                edge(a,u,b-h+1,43,h-3,oak);
                for(let i=0;i<2;i++){
                    edge(a,u+3+i*20,b-h+3,17,h-10,brass);
                    edge(a,u+5+i*20,b-h+6,13,30,navy);
                }
            }
            for(let k of [18,24,30])a.hl(224,b-k,32,plum);
        }
    }
    function bench(a,x,y,w,c){
        for(const u of [x+4,x+w-9])a.r(u,y-23,5,24,ink).hl(u,y-23,5,sand);
        for(let i=0;i<3;i++)edge(a,x,y-22+i*5,w,4,c);
        edge(a,x-2,y-9,w+4,6,c);
    }
    function frieze(a,x,y,w){
        // Solar disk and a fan of individually inlaid feathers.
        for(const s of [-1,1]){
            const v=x+s*w;
            for(let i=0;i<10;i++){
                const u=x+s*(10+i*(w-17)/10),h=21-i;
                a.poly([[u,y-4],[u+s*11,y-6],[u+s*3,y+h],[u-s*4,y+h]],ink)
                 .poly([[u,y-3],[u+s*10,y-6],[u+s*2,y+h-1],[u-s*3,y+h-1]],i%2?jade:sea)
                 .line(u,y+1,u-s,y+h-1,sand);
            }
            a.poly([[x,y],[v,y-10],[v-s*9,y-1],[x,y+9]],plum)
             .poly([[x,y+1],[v-s*2,y-9],[v-s*10,y-2],[x,y+7]],brass)
             .line(x,y,v-s*2,y-10,gold);
        }
        a.ell(x,y+4,13,13,ink).ell(x,y+4,12,12,gold).ell(x,y+4,10,10,wine)
            .ell(x-1,y+3,9,9,red).ell(x-4,y,4,3,sand);
    }
    function stage(a,id,light){
        const g=a.g,[view,h]=mk(480,104),night=light===2;
        bay(pa(h),light);
        const [,,wall,trim]=plan[id];
        const pillars=(xs,c)=>xs.forEach(x=>pillar(a,x,c));
        const sources={lanterns:[],windows:[]};
        const frames=(xs,w,y=22,b=79)=>xs.forEach(x=>{
            frame(a,x-w/2,y,w,b-y,trim,view);
            sources.windows.push([x,w-12,b]);
        });
        const lamps=(xs,y=49)=>xs.forEach(x=>{
            lamp(a,x,y);sources.lanterns.push([x,y]);
        });
        a.r(0,0,480,104,wall).r(0,78,480,26,trim);
        for(let x=20;x<460;x+=23)a.vl(x,79,25,ivory+'42').vl(x+1,79,25,ink+'61');
        a.hl(0,78,480,ivory).r(0,98,480,6,ink).hl(0,98,480,brass);
        switch(id){
        case 'fort':
            g.drawImage(view,0,0);
            stone(a,0,77,480,24,wall);
            for(let x=0;x<480;x+=50){
                stone(a,x,65,28,12,wall);
                edge(a,x-1,61,30,4,sand);
            }
            for(let x of [0,373]){
                stone(a,x,0,107,104,wall);
                arch(a,x+53,79,24,56,trim);arch(a,x+54,76,15,50,ink);
                a.r(x+50,35,7,38,night?sea:ice);
            }
            pillars([117,363],wall);lamps([151,329],35);break;
        case 'yacht':
            for(let x of [71,155,240,325,409]){
                for(let [r,c] of [[39,ink],[37,sand],[34,brass],[32,ink]])a.ell(x,51,r,r,c);
                for(let i=0;i<12;i++)a.ell(x+35*sin(PI*i/6),51+35*cos(PI*i/6),1,1,ivory);
                for(let i=-30;i<=30;i++){
                    const w=round(Math.sqrt(900-i*i));
                    g.drawImage(view,x-w,51+i,w*2+1,1,x-w,51+i,w*2+1,1);
                }
                a.hl(x-29,50,59,trim).vl(x,21,61,trim);
            }
            a.r(17,93,446,4,sand).hl(17,93,446,ivory);
            ring(a,240,51,22);break;
        case 'boat':
            g.drawImage(view,0,0);
            for(let x of [0,339]){
                a.r(x,0,141,104,wall);
                for(let u=x;u<x+140;u+=16)a.vl(u,0,104,ink).vl(u+1,0,104,ice+'44');
                edge(a,x,82,141,19,oak);
                ring(a,x+70,47,24);
                for(let i=0;i<7;i++)a.line(x+4,12+i*9,x+94,86,ivory+'77').line(x+8+i*11,12,x+5,92,sand+'64');
            }
            for(let x of [142,338])edge(a,x-6,4,12,98,cedar);
            a.r(147,92,185,10,oak).hl(147,92,185,sand);
            for(let i=0;i<5;i++){
                const x=165+33*i,y=17+sin(i*.74)*10;
                a.poly([[x-9,y],[x+9,y],[x,y+16]],[ivory,red,sea][i%3]);
                if(i)a.line(x-33,17+sin((i-1)*.74)*10,x,y,ink);
            }break;
        case 'launch':
            frames([240],164,17,86);
            edge(a,27,18,102,69,trim);
            chart(a,34,24,88,55);
            edge(a,349,18,102,69,oak);
            for(let x of [355,384,414])for(let y of [22,51]){
                paper(a,x,y,24,25);
                a.ell(x+12,y+1,1,1,red);
            }
            lamps([143,337],49);dial(a,240,49,12);break;
        case 'survey':
            frames([65,415],60);
            edge(a,132,12,216,82,trim);chart(a,141,18,198,70);
            for(const x of [163,282,290,303])a.ell(x,61+sin(x)*9,3,3,wine).px(x-1,60+sin(x)*9,white);
            for(let y of [28,54])paper(a,313,y,20,22);
            lamps([112,368],61);break;
        case 'hotel':
            for(let x=25;x<466;x+=17){
                a.vl(x,8,72,brass+'4f');
                for(let y of [23,43,63])gem(a,x,y,3,7,brass+'45');
            }
            shelf(a,31,105,true);shelf(a,344,105,true);
            for(let i=0;i<7;i++){
                const w=94-i*8;
                a.r(240-w,12+i*5,w*2,84-i*5,i%2?trim:brass).hl(240-w,12+i*5,w*2,gold);
            }
            dial(a,240,53,24);
            for(const s of [-1,1])for(let k=0;k<3;k++){
                const w=43-k*7;
                a.hl(240+s*(32+w/2)-w/2,53+k*4,w,gold);
            }
            lamps([155,325],54);break;
        case 'books':
            shelf(a,29,129);shelf(a,322,129);frames([240],134,17,84);
            a.poly([[153,96],[174,8],[182,8],[161,96]],trim).poly([[288,96],[307,8],[315,8],[296,96]],trim);
            for(let k=0;k<7;k++)a.line(168,80,237+k*10,18,white+'44');
            lamps([189,291],37);break;
        case 'cafe':
            frames([93,240,387],102,16,85);
            for(let x of [93,240,387])drapes(a,x,106,sea);
            for(let x of [37,323])bench(a,x,101,120,wine);
            lamps([165,315],52);break;
        case 'catacombs':
        case 'pillar':{
            const pillarRoom=id==='pillar';
            stone(a,0,0,480,104,wall);
            for(let x of [79,240,401]){
                const w=x===240?113:78;
                for(let i=0;i<4;i++)arch(a,x,103,w-i*8,94-i*5,[trim,sand,oak,ink][i]);
                if(x===240){
                    for(let i=0;i<6;i++)a.r(199,101-i*6,83,6,shade(trim,-i*.15)).hl(199,101-i*6,83,shade(brass,-i*.14));
                    if(pillarRoom)frieze(a,240,33,75);
                }else if(pillarRoom){
                    for(let k of [-1,0,1])jar(a,x+k*15,99,k?6:9,cedar);
                    for(let k of [-1,0,1])a.r(x+k*14-5,51,10,14,oak).hl(x+k*14-5,51,10,sand);
                }else{
                    // Carved funerary mask and the striped stone lappets.
                    a.ell(x,62,17,21,trim).ell(x-1,61,15,20,sand);
                    for(let s of [-1,1]){
                        const u=s<0?x-22:x+10;
                        a.r(u,51,13,42,sea);
                        for(let i=0;i<7;i++)a.r(u,52+6*i,12,3,brass);
                        a.hl(x+s*5-3,62,6,ink).hl(x+s*5-3,60,6,oak).px(x+s*5,63,ink);
                    }
                    a.ell(x,49,18,9,sea).hl(x-15,52,30,gold).hl(x-4,72,8,wine);
                    gem(a,x,50,4,7,gold);
                    edge(a,x-25,93,50,7,trim);
                }
            }
            pillars([147,333],wall);lamps([173,307],62);
            break;
        }
        case 'market':
            g.drawImage(view,0,0);
            for(const x of [30,163,317,450])edge(a,x-5,0,10,103,oak);
            for(let u=0;u<480;u+=24){
                const c=u%48?jade:ivory;
                a.r(u,0,24,22,c).ell(u+12,21,12,8,c).hl(u,19,24,oak);
            }
            for(let x of [35,337]){
                for(let y=0;y<3;y++){
                    const u=x+15*(y%2),b=90-y*15;
                    edge(a,u,b,92,14,cedar);
                    for(let k=0;k<7;k++){
                        const v=u+6+k*13;
                        a.ell(v,b-4,7,4,k%3?ice:'#ea9b85').hl(v-5,b-5,9,white).px(v-3,b-4,ink);
                    }
                    a.hl(u,b+6,92,oak).hl(u,b+7,92,sand);
                }
            }
            lamps([191,289],52);break;
        case 'mosque':
            for(let x=23;x<465;x+=14)for(let y=9;y<82;y+=16)gem(a,x,y,5,6,jade+'74');
            for(let x of [86,240,394]){
                const w=x===240?117:89;
                for(let i=0;i<4;i++){
                    const r=w/2-i*4,c=[trim,ivory,brass,sea][i];
                    a.poly([[x-r,101],[x-r,58],[x-r*.66,36],[x,8+i*5],[x+r*.66,36],[x+r,58],[x+r,101]],c);
                }
                for(let k=-2;k<3;k++){
                    const u=x+k*11;
                    arch(a,u,95,8,53-k*k*3,jade);
                    for(let j=0;j<3;j++)gem(a,u,63+j*12,3,5,k%2?gold:ice);
                }
            }
            pillars([161,319],sand);lamps([119,361],55);break;
        case 'poet':
            frames([239],102,21,85);drapes(a,239,112,wine);shelf(a,339,100);
            edge(a,58,12,71,78,brass);edge(a,63,17,61,68,oak);
            a.ell(93,46,22,25,'#d1a066').ell(93,40,12,15,ivory)
             .ell(93,32,13,7,ink).r(81,31,3,14,ink).r(103,31,3,14,ink)
             .poly([[68,83],[72,61],[93,52],[114,61],[119,83]],ink)
             .poly([[85,54],[101,54],[93,74]],ivory);
            for(let u of [88,98])a.ell(u,43,5,4,ink).ell(u,43,4,3,sand).px(u,42,ink);
            a.hl(90,49,6,oak);lamps([151,307],48);break;
        case 'train':
            frames([82,398],88,17,79);
            for(let x of [156,324]){
                edge(a,x-28,29,56,48,navy);
                for(let j=0;j<5;j++)a.hl(x-20,35+j*8,24,ivory).hl(x+11,35+j*8,9,gold);
            }
            pillars([35,445],sand);
            arch(a,240,101,98,94,trim);arch(a,240,101,91,90,brass);arch(a,240,101,84,85,navy);
            dial(a,240,52,27);
            for(let x of [60,385])cases(a,x,102);
            lamps([116,364],44);break;
        case 'depot':
        case 'bus':
            if(id==='bus')g.drawImage(view,0,0);
            else{
                a.r(0,0,480,101,navy);
                for(let i=0;i<12;i++)a.vl(35+i*36,0,90,ink);
                for(let x of [20,420])ring(a,x+19,57,17,cedar);
            }
            trainSide(a,id==='bus',night);
            for(let u of [45,435])edge(a,u-6,0,12,105,trim);
            for(let u of [58,364])bench(a,u,102,58,cedar);
            lamps([99,381],39);break;
        }
        a.r(0,103,480,3,ink+'82');
        if(id!=='fort'&&id!=='market'){
            edge(a,0,0,480,7,trim);
            a.hl(0,6,480,brass);
        }
        // The open terraces and the round lights of the yacht do not
        // use the rectangular frame helper above.
        if(id==='yacht')for(const x of [71,155,240,325,409])sources.windows.push([x,53,79]);
        if(id==='mosque')for(const x of [86,240,394])sources.windows.push([x,64,88]);
        if(['fort','boat','market'].includes(id))sources.windows.push([240,id==='fort'?216:144,85]);
        return sources;
    }
    function table(a,x,id,fabric){
        const l=x-41,stonework=['pillar','catacombs','fort'].includes(id),
            reading=['poet','books','hotel','mosque','yacht','cafe'].includes(id),
            maritime=['survey','boat','launch','depot','market'].includes(id);
        const c=reading?'#b37049':maritime?'#b58053':'#b78255',trim=plan[id][3];
        a.ell(x+4,180,47,6,ink+'4c').r(l+5,158,79,25,ink+'64');
        if(stonework){
            edge(a,l+3,152,76,30,'#a06e4c');
            edge(a,l,177,82,5,'#c69063');
            for(const u of [l+6,l+69])edge(a,u,152,6,24,sand);
            edge(a,l-1,143,84,22,'#e3bd85');
            a.r(l,162,83,3,brass).hl(l,162,83,ivory);
        }else{
            for(let u of [l+3,l+71]){
                edge(a,u,159,8,23,oak);a.r(u,178,8,2,brass).hl(u,178,8,gold);
            }
            edge(a,l+1,157,79,17,reading?oak:trim);
            if(reading){
                for(const u of [l+7,l+43]){
                    edge(a,u,165,32,6,cedar,plum);
                    a.r(u+13,167,6,2,gold);
                }
            }else{
                a.hl(l+3,170,74,sand+'97');
                for(const u of [l+5,l+72])a.ell(u,167,1,1,sand);
            }
            edge(a,l,143,82,21,c);
            a.r(l+1,161,80,3,oak).hl(l,161,82,gold);
            if(maritime)for(let i=0;i<3;i++)a.hl(l+2,145+i*6,78,oak+'76');
        }
        if(fabric){
            const c=trim===wine?sea:trim;
            a.r(x-28,143,56,29,c).hl(x-28,143,56,ivory).r(x-28,161,56,11,ink+'3d')
             .hl(x-28,162,56,ivory+'88').hl(x-28,169,56,sand);
            for(let i=x-25;i<x+28;i+=6){
                a.r(i,172,2,3,sand);gem(a,i,166,2,2,gold);
            }
        }
    }
    function provisions(a,x,id){
        const c=['mosque','cafe','books','hotel','yacht','survey'].includes(id)?ice:cedar;
        a.ell(x+8,154,25,5,plum+'59').ell(x+17,143,7,8,plum).ell(x+17,143,6,7,c).ell(x+17,143,4,5,oak)
         .ell(x+10,145,10,10,plum).ell(x+10,145,9,9,c).r(x+5,130,10,9,c).r(x+4,128,12,4,plum)
         .hl(x+4,128,11,ivory).vl(x+6,132,10,ivory).ell(x+7,144,3,5,ivory+'88')
         .r(x+1,145,19,4,sea).hl(x+1,146,19,sand).vl(x+4,143,5,white);
        for(const u of [x+23,x+31]){
            a.r(u,146,6,9,ink).r(u+1,147,4,7,'#92d9dd').hl(u,146,6,white).vl(u+1,148,4,ivory);
        }
        a.ell(x-15,153,17,6,oak).ell(x-15,151,17,6,plum).ell(x-15,150,16,6,ivory).ell(x-15,150,14,5,sea);
        for(let i=0;i<3;i++){
            const u=x-22+i*7,y=i===1?146:150;
            a.ell(u,y,7,4,brass).ell(u-1,y-1,6,3,gold).hl(u-4,y-3,6,ivory).px(u-2,y,sand).px(u+1,y-2,brass);
        }
    }
    function inspect(a,id){
        const x=85;
        switch(id){
        case 'fort':
            chart(a,55,145,61,14);
            lighthouse(a,x,155);break;
        case 'yacht':case 'books':
            edge(a,58,139,54,20,id==='books'?wine:navy);
            paper(a,60,138,25,19);
            paper(a,85,138,25,18);
            a.r(89,146,2,14,red);
            if(id==='yacht')a.r(112,150,10,4,ink).ell(117,148,3,5,oak).hl(113,150,8,gold);
            break;
        case 'launch':
            paper(a,74,138,23,20);
            for(let u of [61,108]){
                const c=u===61?red:sea;
                edge(a,u-9,141,18,12,c);
                edge(a,u-10,136,20,4,c);
                a.r(u-11,137,4,7,plum).r(u+8,137,4,7,plum)
                 .ell(u,147,4,4,ivory).ell(u,147,2,2,ink).px(u,147,brass);
                for(let i=0;i<10;i++)a.px(u-11+i%2,144+i,ink);
            }
            a.line(77,156,91,141,brass).line(94,138,98,134,brass);
            break;
        case 'boat':
            a.ell(x,153,21,5,ink).ell(x,152,19,4,brass).ell(x,136,16,16,ink)
             .ell(x,136,15,15,cedar).ell(x-3,132,11,11,brass).ell(x-5,125,6,2,gold);
            for(let u of [x-18,x+13])edge(a,u,131,6,11,brass);
            a.ell(x,137,11,11,oak).ell(x,137,10,10,sand).ell(x,137,8,8,ink).ell(x-1,135,6,5,sea);
            for(let i=-1;i<=1;i++)a.vl(x+i*4,131,13,brass).hl(x-6,137+i*4,13,brass);
            a.r(79,150,12,3,ivory);break;
        case 'hotel':
            edge(a,57,122,56,33,oak);
            for(let u of [64,78,92,106]){
                a.r(u-4,126,8,4,sand).r(u-1,133,3,3,brass).ell(u,138,4,4,gold).ell(u,138,2,2,oak)
                 .r(u-1,141,2,11,sand).hl(u,150,4,gold).hl(u,147,4,gold);
            }
            a.r(80,142,8,6,ice).hl(81,143,5,navy);break;
        case 'survey':
            chart(a,53,135,62,22);
            a.poly([[89,148],[102,148],[98,151],[92,151]],ink).vl(94,141,7,ink).line(94,141,99,147,ink);
            break;
        case 'cafe':
            edge(a,56,135,58,23,oak);
            for(let l of [58,87]){
                a.r(l,136,25,21,sand);
                for(let i=0;i<5;i++)for(const d of [0,1]){
                    const u=l+i*5,v=d?157:136;
                    a.poly([[u,v],[u+5,v],[u+2,v+(d?-9:9)]],(i+d)%2?cedar:plum);
                }
                for(let i=0;i<3;i++)a.ell(l+2,139+i*4,2,2,ivory).ell(l+18,155-i*4,2,2,ink);
            }
            a.r(76,145,4,4,white).px(77,146,ink);break;
        case 'catacombs':
            jar(a,x,155,12,brass);
            a.poly([[80,135],[91,135],[89,130],[87,131],[85,126],[84,132],[80,133]],navy)
             .r(85,134,5,6,navy).px(87,133,gold);
            break;
        case 'market':
            edge(a,73,151,24,4,oak);
            edge(a,83,119,4,32,brass);
            a.ell(85,117,4,4,oak).ell(85,117,3,3,gold);
            edge(a,58,120,54,3,brass);
            for(let u of [61,109]){
                for(let d of [-1,1])a.line(u,123,u+d*10,142,ink);
                a.ell(u,143,12,4,plum).ell(u,142,11,3,brass).hl(u-9,141,18,gold);
            }
            a.ell(60,140,8,3,ice).px(55,139,ink).r(106,136,6,6,ink).r(108,133,2,3,ink);
            for(let j=0;j<3;j++)a.hl(101,138+j*2,14,ice);
            break;
        case 'pillar':
            edge(a,63,119,44,36,brass);edge(a,66,121,38,31,'#dbaf77');
            a.ell(x,128,5,5,oak).ell(x,128,4,4,red).vl(x,133,13,plum)
             .line(78,136,85,142,oak).line(90,134,85,139,oak);
            for(let u=69;u<99;u+=6)a.line(u,148,u+3,145,sea).line(u+3,145,u+6,148,sea);
            break;
        case 'mosque':
            for(let i=0;i<3;i++){
                const u=53+i*20,y=137+i*2;
                edge(a,u,y,23,17,ivory);
                a.line(u+3,y+10,u+18,y+4,cedar).line(u+8,y+4,u+13,y+14,sea).hl(u+2,y+12,15,oak);
            }
            break;
        case 'train':cases(a,66,155);break;
        case 'depot':
            ring(a,85,137,16,'#7a797d');
            a.ell(85,137,7,7,ink).ell(85,137,6,6,'#6c7682').ell(85,137,3,3,ink);
            a.hl(73,154,24,sand);break;
        case 'poet':
            paper(a,64,135,31,21);
            edge(a,97,143,9,10,ink);a.r(99,140,5,3,navy).vl(99,146,3,ice)
                .poly([[100,145],[108,127],[119,119],[115,131]],ivory)
                .line(101,144,115,125,sand);
            break;
        case 'bus':
            for(let i=0;i<3;i++){
                const u=66+i*17,y=135+(i%2)*3;
                a.r(u-8,y,17,12,oak).r(u-7,y,15,11,i%2?ice:sand).ell(u,y,8,4,plum).ell(u,y-1,7,3,ivory)
                    .ell(u,y-1,3,2,oak).r(u-5,y+11,11,10,i%2?ice:ivory);
                for(let j=0;j<3;j++)a.hl(u-3,y+13+2*j,7,brass);
            }break;
        }
    }
    function stack(a,x,y){
        for(let i=0;i<5;i++){
            const u=x+(i%3)*2,v=y-i*5,c=[navy,wine,sea,plum,cedar][i];
            a.r(u,v-5,24,6,ink).r(u,v-5,23,5,c).r(u+2,v-4,20,3,ivory).hl(u+2,v-3,20,sand);
        }
    }
    function keg(a,x,y){
        a.ell(x,y,13,4,ink+'96').r(x-11,y-23,23,23,oak).r(x-10,y-23,16,22,cedar);
        for(let k=-8;k<10;k+=5)a.vl(x+k,y-24,22,oak).vl(x+k+1,y-24,22,brass);
        for(let k of [4,17])a.r(x-12,y-k-2,25,4,ink).r(x-11,y-k-2,23,3,navy).hl(x-10,y-k-2,17,'#a5a394');
        a.ell(x,y-24,12,4,ink).ell(x,y-24,11,3,brass).hl(x-7,y-23,16,oak).px(x-3,y-25,ivory);
    }
    function tank(a,x,y,c){
        a.ell(x,y,9,3,ink+'85').r(x-7,y-36,14,36,ink).ell(x,y-35,7,6,ink)
            .r(x-6,y-35,12,33,c).ell(x,y-35,6,5,c).r(x+2,y-38,4,36,ink+'51')
            .r(x-4,y-37,2,34,white+'85').r(x-2,y-43,4,5,navy).r(x-4,y-44,8,2,sand);
        for(let k of [6,24])a.r(x-7,y-k,14,4,navy).hl(x-6,y-k,10,'#a1b7b7');
    }
    function flame(a,x,y){
        a.ell(x+2,y,11,3,ink+'a3').r(x-8,y-6,17,6,plum).r(x-5,y-18,11,13,oak)
            .vl(x-3,y-18,14,sand).hl(x-6,y-12,13,brass).hl(x-7,y-5,15,brass)
            .poly([[x-13,y-27],[x+14,y-27],[x+6,y-17],[x-5,y-17]],ink)
            .hl(x-13,y-26,27,brass).hl(x-8,y-21,17,brass)
            .poly([[x-9,y-27],[x-11,y-42],[x-4,y-38],[x+2,y-52],[x+5,y-35],[x+10,y-40],[x+8,y-27]],red)
            .poly([[x-7,y-27],[x-6,y-38],[x-2,y-33],[x+3,y-44],[x+5,y-27]],gold)
            .ell(x,y-30,4,5,ivory);
        bloom(a,x,y-33,40,'#ff9b4778');bloom(a,x,y-33,14,'#ffc04269');
    }
    function sofa(a,x,y,w,c){
        edge(a,x,y-24,w,15,oak);
        for(let j=0;j<3;j++){
            const u=x+2+j*floor(w/3);
            edge(a,u,y-23,floor(w/3)-3,14,c);
            a.px(u+6,y-16,brass).px(u+13,y-16,brass);
        }
        edge(a,x,y-11,w,9,c);
        for(let u of [x-3,x+w-4]){
            edge(a,u,y-17,8,18,oak);edge(a,u-1,y-19,10,10,brass);
        }
    }
    function vase(a,x,y){
        a.ell(x+1,y,10,3,ink+'84');
        for(let i=-2;i<=2;i++){
            const s=x+i*6,v=y-27-(i%2)*5;
            a.line(x,y-10,s,v,jade).ell(s,v,5,4,wine).ell(s,v-2,4,3,'#ff7482').px(s-1,v-3,white);
        }
        a.ell(x,y-7,9,8,navy).ell(x-1,y-8,7,7,sea).r(x-5,y-18,10,10,sea)
            .hl(x-6,y-18,12,sand).hl(x-7,y-8,15,ivory).vl(x-3,y-16,8,ice);
    }
    function sphinx(a,x,y,s){
        const c='#dea169';
        a.ell(x,y,23,4,ink+'81').ell(x-s*9,y-9,11,9,plum).ell(x-s*9,y-10,10,7,c)
         .r(x-10,y-14,20,13,plum).r(x-8,y-14,17,11,c)
         .r(x+s*10-9,y-6,19,6,oak).r(x+s*10-8,y-6,17,4,c)
         .ell(x+s*9,y-22,10,11,plum).ell(x+s*9,y-22,9,10,brass)
         .ell(x+s*13,y-21,6,8,c).hl(x+s*15-1,y-23,4,plum)
         .hl(x+s*14-1,y-17,4,oak).hl(x+s*9-7,y-28,15,ivory)
         .r(x+s*6-3,y-22,6,14,brass).vl(x+s*6-3,y-21,13,sand)
         .hl(x-16,y-15,13,ivory);
        for(let j=0;j<4;j++)a.hl(x+s*6-2,y-21+j*3,4,oak);
        a.ell(x+s*9,y-30,7,4,sea).hl(x+s*9-7,y-28,15,sand)
         .r(x+s*5-3,y-29,6,10,sea).line(x+s*4,y-28,x+s*4,y-19,ice);
        for(let i=0;i<3;i++)a.hl(x+s*5-3,y-26+i*3,6,brass);
    }
    function anchors(a,id){
        // The far corners hold the tools people have been using on this shift.
        switch(id){
        case 'fort':
            for(let k of [0,1]){
                const u=74+k*332;
                keg(a,u,103);
                for(let j=0;j<3;j++)for(let i=0;i<3-j;i++){
                    const x=u+19-58*k+j*5+i*10,y=99-8*j;
                    a.ell(x,y,5,5,ink).ell(x-1,y-1,4,4,navy).hl(x-2,y-4,3,'#8292a0');
                }
            }break;
        case 'yacht':
            sofa(a,65,103,78,wine);sofa(a,337,103,78,wine);
            for(let x of [164,316])vase(a,x,105);
            break;
        case 'launch':
            for(let x of [67,351]){
                edge(a,x,79,62,25,sea);
                for(let i=0;i<3;i++){
                    edge(a,x+2,81+i*7,58,5,navy);
                    a.r(x+23,82+i*7,14,2,ivory);
                }
                paper(a,x+9,74,16,7);
                stack(a,x+32,78);
            }
            break;
        case 'boat':
            for(let x of [67,368]){
                keg(a,x,103);
                tank(a,x+22,104,gold);tank(a,x+38,104,ice);
            }
            break;
        case 'hotel':
            vase(a,132,103);vase(a,348,103);
            for(let x of [61,366]){
                a.r(x,95,50,7,oak).hl(x,95,50,sand);
                for(let u of [x+5,x+44])a.ell(u,103,3,3,ink).r(u-1,55,3,40,brass).vl(u,54,40,gold);
                a.r(x+4,53,42,3,brass).hl(x+4,53,42,gold);
                cases(a,x+5,94);
            }
            break;
        case 'survey':
            tank(a,59,102,ice);tank(a,77,102,gold);
            for(let u of [370,396]){
                edge(a,u,87,24,16,navy);a.hl(u+1,92,22,sand).r(u+9,90,6,5,brass);
                a.r(u+6,83,12,4,ink).hl(u+8,85,8,'#aeb6a9');
            }
            break;
        case 'books':
            for(let x of [80,350]){
                edge(a,x-3,92,56,8,brass);
                stack(a,x,91);stack(a,x+27,91);
                for(let u of [x+2,x+48])a.ell(u,101,4,4,ink).ell(u,101,2,2,sand);
            }
            break;
        case 'cafe':
            for(let x of [123,357]){
                a.r(x-2,86,4,16,ink).ell(x,101,9,2,oak).ell(x,89,21,7,oak).ell(x,87,21,6,ivory);
                for(let u of [x-10,x+9])a.ell(u,87,5,2,sand).r(u-3,80,6,7,plum).r(u-2,80,4,5,cedar).hl(u-2,80,4,gold);
                vase(a,x,83);
            }
            break;
        case 'catacombs':case 'pillar':
            for(let x of [146,334])flame(a,x,106);
            if(id==='pillar')for(let x of [64,416])sphinx(a,x,108,x<240?1:-1);
            break;
        case 'market':
            for(let x of [131,349])keg(a,x,104);break;
        case 'mosque':
            for(let x of [74,364]){
                a.poly([[x,100],[x+39,80],[x+42,83],[x+6,103]],oak).poly([[x+39,100],[x,80],[x-3,83],[x+35,103]],oak);
                paper(a,x,81,19,12);paper(a,x+20,81,19,12);
            }break;
        case 'train':
            for(let x of [103,325])bench(a,x,102,52,oak);
            break;
        case 'poet':
            sofa(a,54,105,87,wine);
            vase(a,153,105);stack(a,365,104);stack(a,397,104);break;
        case 'bus':cases(a,118,104);cases(a,331,104);break;
        }
    }
    function cat(a,x,y,t){
        const v=y-(sin(t*2)>.3?1:0);
        a.ell(x+1,y,12,3,ink+'88').ell(x,v-4,10,5,oak).ell(x-1,v-5,9,4,'#cc8045')
            .poly([[x-9,y-5],[x-11,y-14],[x-6,y-10],[x-2,y-13],[x-2,y-5]],sand)
            .ell(x-6,y-6,5,4,'#f5ac59').hl(x-10,y-7,3,plum).hl(x-5,y-7,3,plum)
            .hl(x-7,y-5,2,oak).ell(x-5,y-2,5,1,ivory).hl(x-1,y-3,10,sand);
        for(let i=0;i<3;i++)a.vl(x+i*3,v-9+i%2,3,oak);
    }
    function foreground(a,id){
        // Low parapets and seats are outside the walkable part of the floor.
        for(let i=0;i<2;i++){
            const x=i?340:77;
            switch(id){
            case 'yacht':case 'fort':case 'boat':
                keg(a,x+8,280);keg(a,x+32,282);
                if(id==='boat')tank(a,x+55,282,ice);
                else ring(a,x+20,268,11,red);
                break;
            case 'hotel':case 'cafe':
                sofa(a,x-8,280,80,id==='cafe'?sea:wine);
                break;
            case 'books':case 'poet':
                edge(a,x-8,267,75,16,oak);
                stack(a,x-6,267);stack(a,x+24,267);
                break;
            case 'catacombs':case 'pillar':
                sphinx(a,x+30,277,i?-1:1);
                break;
            case 'market':
                edge(a,x-8,263,63,21,oak);
                for(let k=0;k<5;k++){
                    const u=x+k*11;
                    a.ell(u,263,5,10,'#7aa4ae').hl(u-4,267,9,ice).px(u+2,267,ink)
                     .poly([[u-3,255],[u-5,248],[u+1,251],[u+5,248],[u+3,256]],sea);
                }
                a.r(x-7,268,60,15,cedar).hl(x-7,269,60,sand).hl(x-7,276,60,oak);
                break;
            case 'train':case 'bus':
                bench(a,x-8,281,78,oak);break;
            case 'depot':
                ring(a,x+4,265,14,navy);ring(a,x+31,267,14,navy);
                break;
            case 'survey':case 'launch':
                edge(a,x-9,261,76,23,navy);
                for(let k=0;k<6;k++){
                    const u=x-4+11*k;
                    a.r(u,264,10,16,[sea,cedar,oak,jade][(k+i)%4]).r(u+2,266,6,5,ivory);
                }
                break;
            }
        }
        if(id==='mosque')for(let x of [75,405])vase(a,x,277);
        if(id==='boat'||id==='cafe'||id==='market'){
            for(let x of [26,454])for(let j=0;j<5;j++){
                const v=122+j*22;
                a.hl(x-2,v,5,jade).hl(x-3,v+1,6,'#277452').vl(x,v+1,12,'#204645');
            }
        }
    }
    function wear(a,id,R){
        if(id==='depot'){
            for(let y of [193,228]){
                a.r(24,y-3,432,8,ink+'4e').r(24,y,432,4,'#4f4943')
                 .hl(24,y,432,'#d9c496').hl(24,y+2,432,'#726c64');
                for(let x=42;x<438;x+=32)a.hl(x,y+4,6,ink+'85').hl(x,y-1,6,ink+'85');
            }
        }
        if(id==='catacombs'||id==='pillar'){
            // The worn inlay deliberately echoes the three gallery cuts.
            const c=ink+'56',d=sand+'7a';
            for(const [r,z] of [[61,c],[60,d],[58,c],[55,d],[54,c],[46,d],[45,c],[43,plan[id][0]+'cb']])
                a.ell(240,196,r,r*.7,z);
            for(let i=0;i<24;i++){
                const t=i*PI/12;
                gem(a,240+49*sin(t),196+34*cos(t),3,2,brass);
            }
            for(let k=1;k>=0;k--){
                const z=k?d:c;
                a.ell(240,181+k,8,6,z).vl(240,188+k,18,z)
                    .line(231,191+k,240,202+k,z).line(248,193+k,240,199+k,z);
                for(let i=216;i<264;i+=12)a.line(i,210+k,i+6,205+k,z).line(i+6,205+k,i+12,210+k,z);
            }
        }
        if(['fort','pillar','catacombs','market'].includes(id)){
            for(let j=0;j<10;j++){
                const x=(j%2?308:43)+floor(R()*126),y=floor(127+R()*116);
                for(let k=0;k<7;k++){
                    const u=x+floor(R()*26),v=y+floor(R()*12);
                    a.hl(u,v,3+R()*6,ink+'46').hl(u,v-1,2+R()*4,ivory+'59');
                }
                if(j%2)a.line(x,y,x+12,y+4,ink+'42').line(x+12,y+4,x+8,y+10,ink+'4a');
            }
        }
        if(['boat','market','launch'].includes(id)){
            for(let i=0;i<11;i++){
                const x=50+floor(R()*370),y=126+floor(R()*116);
                a.ell(x,y,14,3,sea+'36').ell(x+8,y+3,10,3,sea+'36')
                 .hl(x-10,y-1,12,white+'84').hl(x+11,y+4,6,white+'96');
            }
        }
    }
    // These impressions are applied after the plate, so revisiting a room
    // can show what the player handed over without mutating the chapter.
    function traces(a,c,t){
        const f=c.f||{};
        switch(c.room){
        case 'hotel':cat(a,383,271,t);break;
        case 'launch':
            if(c.old?.chapter1?.c1_exit==='convoy')paper(a,54,153,16,10);
            if(f.ch3_manifest==='carbon')a.r(116,148,9,9,'#66a6cd').hl(116,150,9,ivory);
            if(f.ch3_disk_reader){
                a.r(124,86,18,16,ink).r(126,88,14,13,brass);
                for(let i=0;i<4;i++)a.vl(127+i*4,90,11,gold);
                a.r(120,82,12,15,sea).hl(120,84,12,ice).r(126,87,5,16,jade);
            }
            break;
        case 'survey':
            if(f.ch3_call)paper(a,147,29,21,26);
            for(let i=0;i<Math.min(f.ch3_survey_sites?.length||0,3);i++){
                const x=207+23*i,y=[63,57,48][i];
                a.ell(x,y,4,4,navy).ell(x,y,3,3,jade).px(x-1,y-1,white);
            }
            break;
        case 'boat':if(f.ch3_poet==='returned')paper(a,109,140,12,16);break;
        case 'yacht':if(f.ch3_records)a.r(51,146,13,11,'#6a9fbc').hl(53,150,8,ice);
            break;
        case 'cafe':stack(a,52,276);break;
        case 'catacombs':case 'pillar':
            for(const x of [146,334]){
                a.ell(x+sin(t*6),75,3,6+round(2*sin(t*10+x)),ivory);
                if(sin(t*8+x)>.5)a.px(x+3,52+cos(t*5)*3,gold);
            }
            break;
        }
    }
    // The walls and props are layered. Lay the projected windows and
    // table shadows on the floor before painting any of the furniture.
    function roomLight(a,id,light,below,{lanterns,windows},n){
        const g=a.g,night=light===2||below,warm=light===1;
        const bounce=night?'#89cafb':warm?'#ffb250':'#ffe891';
        const dim=below?'#0a0a32a3':night?'#10144789':warm?'#33284f59':'#16234d4c';
        const source=night?'#b1e7ff':warm?'#ffcc72':'#fffaba';
        g.save();g.globalAlpha*=n;
        a.r(0,103,480,168,dim);
        // Windows and clock faces are sources, not patches of floor.
        g.globalAlpha*=.46;
        a.r(0,0,480,103,dim);
        g.globalAlpha=n;
        const sea=['launch','market','boat','yacht','books','fort'].includes(id);
        const slope=light===1 ? .57 : .32;
        g.save();g.beginPath();g.rect(17,0,446,266);g.clip();
        for(const [x,w,base] of windows){
            AlexLight.pool(g,x,base-23,w*.7,68,bounce,night ? .18 : .24);
            // Each pane lights an individual trapezoid. Gaps are cast by
            // the frame mullions and the horizontal stay.
            const span=w*(id==='yacht' ? .91 : .77),l=x-span/2;
            const dx=round(135*slope),deep=night?179:warm?247:220;
            const pane=span/2;
            for(let i=0;i<2;i++){
                const d=l+pane*i;
                const u=round(d)+2,v=round(d+pane)-2;
                const shift=round((deep-base)*slope);
                a.poly([[u,base-17],[v,base-17],[v+shift+9,deep],[u+shift-1,deep]],source+(night?'18':'23'));
                const beam=(y,z,col)=>{
                    const dy=round((y-base)*slope),dz=round((z-base)*slope);
                    a.poly([[u+dy,y],[v+dy,y],[v+dz,z],[u+dz,z]],col);
                };
                beam(126,146,source+(night?'1c':'44'));
                beam(151,deep-14,source+(night?'23':'4a'));
                a.line(u+round((151-base)*slope),151,u+round((deep-base-14)*slope),deep-14,source+'61');
            }
            AlexLight.pool(g,x+dx*.66,169,w*.76,68,bounce,night ? .13 : .29);
            if(sea)for(let i=0;i<26;i++){
                const y=113+(i*31)%87;
                const u=x+round((y-base)*slope+sin(i*64)*span*.48);
                a.hl(u,y,2+i*11%9,source+(night?'24':'45'));
            }
            if(id==='mosque'){
                for(let j=0;j<4;j++)for(let i=-2;i<=2;i++)
                    gem(a,x+36+i*11+j*8,141+j*21,4,7,(i%2?gold:ice)+'8d');
            }
        }
        const seam=g.createLinearGradient(0,103,0,131);
        seam.addColorStop(0,'#080b2773');seam.addColorStop(1,'#12133800');
        g.fillStyle=seam;g.fillRect(0,103,480,28);
        for(const [x,y] of lanterns){
            AlexLight.pool(g,x,y,night?75:55,60,'#ff812e',night ? .35 : .22);
            AlexLight.pool(g,x,y,18,20,'#ffdb62',.48);
            AlexLight.pool(g,x,124,77,26,'#ffab52',night ? .38 : .19);
            a.r(x-4,y-5,9,11,gold+'a7').r(x-1,y-6,3,13,ivory);
            a.poly([[x-6,y+7],[x+6,y+7],[x+37,128],[x-38,128]],'#ffbf5220');
            for(let i=0;i<12;i++)a.hl(x-13+i*17%19,111+3*i,4+i*7%9,'#ffd18739');
        }
        if(below){
            for(const x of [146,334]){
                AlexLight.pool(g,x,81,77,74,'#ff722c',.43);
                AlexLight.pool(g,x,91,36,31,'#ffd14c',.39);
                AlexLight.pool(g,x,150,89,30,'#f07831',.31);
            }
            AlexLight.pool(g,240,213,126,85,'#365e9f',.24);
        }else if(id==='hotel'||id==='depot'||id==='bus'){
            // Skylights above the hotel lobby and the station concourse.
            for(const x of [93,386]){
                AlexLight.pool(g,x,128,106,92,bounce,.24);
                if(!night)for(let i=0;i<3;i++){
                    const u=x+i*16-25;
                    a.poly([[u,0],[u+12,0],[u+97,239],[u+81,239]],source+'20');
                }
            }
        }
        for(const x of [85,396]){
            const s=night?(x===85?-19:19):warm?32:17;
            a.poly([[x-40,179],[x+40,179],[x+40+s,203],[x-40+s,203]],'#0b10386a');
            AlexLight.pool(g,x,184,66,15,'#130f2e',.68);
            a.r(x-40,185,80,5,'#0e0c2a68');
        }
        // Cool reflected light at the threshold helps the stairs read as
        // a separate plane even when the exit prompt is hidden.
        a.poly([[190,269],[290,269],[307,215],[171,215]],(night?'#7ebafa':'#ffdf81')+'23');
        AlexLight.pool(g,240,257,91,59,night?'#7ab4ff':'#ffbc52',.33);
        g.restore();
        g.restore();
    }
    function bake(id,light){
        const [canvas,g]=mk(480,288),a=pa(g),R=rng(id);
        const [base,trim,,edgeColor]=plan[id];
        const underground=id==='catacombs'||id==='pillar';
        const floral=['hotel','cafe','poet','mosque','books'].includes(id);
        const cargo=['bus','train','boat','market','depot','launch'].includes(id);
        const day=light!==2&&!underground;
        const sun=light===1?'#ffb047':'#fff9b9';
        a.r(0,0,480,288,ink);
        floorArt(a,id,R);wear(a,id,R);
        const sources=stage(a,id,light),n=AlexLight.strength();
        if(typeof CityCraft!=='undefined')CityCraft.alexRoom(a,id,light);
        if(n)roomLight(a,id,light,underground,sources,n);
        if(day&&n!==1){
            g.save();g.globalAlpha*=1-n;
            for(const x of [46,178,352]){
                const u=x+66,s=light===1?72:46;
                a.poly([[x,104],[u,104],[u+s,248],[x+s,248]],sun+'24')
                 .poly([[x,104],[x+13,104],[x+s+13,248],[x+s,248]],sun+'1a')
                 .poly([[u-4,104],[u+1,104],[u+s+1,248],[u+s-4,248]],sun+'1a');
            }
            g.restore();
        }
        for(let x of [0,459]){
            edge(a,x+1,0,19,273,edgeColor);
            for(let y=0;y<263;y+=37){
                edge(a,x,y,21,8,trim);
                a.hl(x+1,y+1,19,sand).hl(x+1,y+4,19,brass);
            }
            a.r(x===0?21:447,104,12,160,ink+'53');
        }
        if(underground||id==='fort')for(let x of [38,442])jar(a,x,112,8,cedar);
        else for(let x of [38,442])planter(a,x,111,floral);
        anchors(a,id);
        table(a,85,id,floral);inspect(a,id);
        table(a,396,id,id!=='market'&&id!=='depot');provisions(a,396,id);
        a.r(0,270,480,18,ink);
        for(let x of [0,275]){
            edge(a,x,265,205,21,edgeColor);
            a.r(x,265,205,7,trim).hl(x,265,205,ivory).hl(x,270,205,brass);
            for(let u=12;u<205;u+=18)gem(a,x+u,278,5,3,sand);
        }
        for(let i=0;i<4;i++)a.r(206,268+i*5,68,5,base).hl(206,268+i*5,68,ivory+'b3').hl(206,272+i*5,68,ink+'94');
        for(let x of [38,442,191,289]){
            if(underground)jar(a,x,272,9,brass);
            else if(cargo&&(x===38||x===442))cases(a,x-17,274);
            else planter(a,x,272,floral);
        }
        foreground(a,id);
        if(!day)a.r(0,0,480,288,underground?'#23152e25':'#15145438');
        else if(light===1)a.r(0,0,480,288,'#f36c4b1c');
        for(const x of [85,396])bloom(a,x,148,82,day?'#ffc46b25':'#ffb15c5d');
        if(!day){
            if(!underground){
                // Reflected lamp light stops short of the blue evening view.
                for(let x of [66,414])bloom(a,x,76,57,'#ffad362b');
            }
            bloom(a,240,119,112,'#ffbb5752');
            bloom(a,240,271,86,'#6687d451');
        }
        const v=g.createRadialGradient(240,144,126,240,144,280);
        v.addColorStop(0,'#160f2800');v.addColorStop(1,'#100a2c9f');
        g.fillStyle=v;g.fillRect(0,0,480,288);
        return canvas;
    }
    const clocks={hotel:[240,53,24],launch:[240,49,12],train:[240,52,27]};
    let key,plate;
    function draw(g,c){
        const id=c.room,h=c.time/60%24;
        if(!plan[id])return;
        const light=h<5.5||h>=19?2:h<7||h>=17?1:0;
        const k=id+light+'_'+AlexLight.strength();
        if(key!==k){plate=bake(id,light);key=k;}
        g.drawImage(plate,0,0);
        const a=pa(g),t=Game.set.motion?0:c.t;
        if(typeof CityCraft!=='undefined')CityCraft.alexAir(g,c,t);
        traces(a,c,t);
        if(clocks[id]){
            const [x,y,r]=clocks[id];
            for(const [d,l] of [[PI*h/6,r*.57],[PI*h*2,r*.84]]){
                a.line(x,y,x+round(l*sin(d)),y-round(l*cos(d)),ink);
            }
            a.ell(x,y,1,1,wine);
        }
        const n=AlexLight.strength();
        if(n){
            g.save();g.globalAlpha*=n;
            const below=id==='catacombs'||id==='pillar';
            if(below){
                for(const x of [146,334]){
                    AlexLight.pool(g,x,76,33+sin(t*4+x)*3,44,'#ff9233',.38+.04*sin(t*6));
                    for(let j=0;j<5;j++)a.px(x+5*sin(t+j),(76-(j*7+t*12)%32),gold);
                }
            }
            for(let j=0;j<48;j++){
                const u=55+j*71%359+7*sin(t*.54+j),y=234-(j*43+t*4)%162;
                const f=cos(j*1.72+t*.87);
                if(f>.25)a.hl(u,y,f>.9?2:1,below?'#ffb7759f':'#fff9d987');
            }
            g.restore();
        }
        if(Game.set.motion)return;
        if(id==='launch'&&c.f?.stage==='delta'&&c.f.ch3_manifest==='radio'&&!c.f.ch3_relief&&sin(t*5)>0){
            a.r(111,144,2,2,gold);
        }
        if(id==='market'&&h>=5&&h<9){
            const drop=(t*44)%35;
            a.vl(103,145+drop,2,ice);
        }
        if(['fort','market','boat'].includes(id)){
            for(let i=0;i<17;i++){
                const x=161+i*19%145+round(4*sin(i+t)),y=68+i%5;
                if(sin(t+i)>.2)a.hl(x,y,3+sin(t+i*2)*2,ivory+'96');
            }
        }
        for(let j=0;j<14;j++){
            const x=42+(j*114)%375+sin(j+t*.8)*7,y=239-(j*47+t*6)%152;
            if(sin(j+t*.85)>.26)a.px(x,y,ivory+'99');
        }
    }
    return {draw,blocks};
})();
