// Cairo • Cutaways. The architecture and its light are baked once.
// Only the steam, reflections, birds and other small details move.
const CairoRooms=(()=>{
    const {sin,cos,abs,round,floor,PI}=Math;
    const ink='#19192c',dark='#36263a',wood='#774039',cedar='#a85c40',
          brass='#d49049',gold='#ffd37b',ivory='#fff1c3',wine='#93384a',
          reef='#247171',jade='#4aa88c',sky='#97e6c4';
    function glow(g,x,y,r,c){
        const v=g.createRadialGradient(x,y,0,x,y,r);
        v.addColorStop(0,c);v.addColorStop(1,c.slice(0,7)+'00');
        g.fillStyle=v;g.fillRect(x-r,y-r,2*r,2*r);
    }
    function jewel(a,x,y,w,h,c){
        a.poly([[x,y-h],[x+w,y],[x,y+h],[x-w,y]],c);
    }
    function lantern(a,x,y,size=1){
        const k=size*3;
        a.vl(x,0,y-k,dark).px(x,y-k-6,brass).px(x,y-k-3,brass);
        jewel(a,x,y,k+3,k+8,ink);
        jewel(a,x,y,k+2,k+7,brass);
        a.r(x-k-2,y-k,2*k+5,2*k+1,dark).r(x-k-1,y-k+1,2*k+3,2*k-1,'#f89732')
         .r(x-k+1,y-k+1,2*k-1,2*k-1,ivory).vl(x-1,y-k,2*k+1,'#e2832c')
         .hl(x-k-2,y-k-1,2*k+5,gold).hl(x-k-2,y+k+1,2*k+5,gold)
         .vl(x,y+k+5,4,ink).px(x,y+k+8,gold);
        glow(a.g,x,y,26*size,'#ff9c355c');
        glow(a.g,x,y,8*size,'#ffcc5a8a');
    }
    function pot(a,x,y,r=7,flowers=false){
        const R=rng(x+y);
        a.ell(x+3,y,r+4,3,ink+'55').ell(x,y-3,r-2,4,dark)
         .r(x-r+1,y-r-4,2*r-1,r+3,wood).r(x-r+2,y-r-3,r,r+2,cedar)
         .vl(x-r+3,y-r-1,r-2,brass).r(x-r,y-r-5,r*2+1,4,dark)
         .hl(x-r,y-r-4,r*2+1,brass).hl(x-r+1,y-r-3,r+1,gold);
        y-=r+4;
        for(let i=0;i<17;i++){
            const t=(i-8)*.21,h=r*(1+R()*1.6),dx=round(sin(t)*h),dy=round(cos(t)*h),m=round(y-dy*.6-r*.45);
            a.poly([[x,y],[x+dx*.45-3,m],[x+dx,y-dy],[x+dx*.6+3,m+1]],['#132939','#154244',reef,'#416543'][i%4])
             .line(x,y,x+dx*.5,m,i%3?jade:'#8aa453').line(x+dx*.5,m,x+dx,y-dy,i%3?reef:'#b9b963');
            if(flowers&&i%3===1)a.ell(x+dx,y-dy,2,2,wine).hl(x+dx-1,y-dy-2,3,'#ff9c8a').px(x+dx,y-dy,gold);
        }
    }
    function arch(a,x,b,w,h,c){
        const r=w>>1;
        a.ell(x,b-h+r,r,r,c).r(x-r,b-h+r,w+1,h-r,c);
    }
    function frame(a,x,y,w,h,c){
        a.r(x-2,y-2,w+4,h+5,ink).r(x-1,y-1,w+2,h+2,brass)
         .hl(x-1,y-1,w+2,gold).r(x,y,w,h,wood).r(x+2,y+2,w-4,h-4,c);
    }
    function chair(a,x,y,c=wine){
        a.ell(x,y,13,4,ink+'60').r(x-10,y-29,21,18,ink)
         .r(x-9,y-28,19,14,wood).r(x-7,y-26,15,11,c).hl(x-8,y-28,17,brass);
        jewel(a,x,y-20,4,4,brass);jewel(a,x,y-20,2,2,c);
        for(let k of [-9,9])a.r(x+k-1,y-30,3,30,dark).vl(x+k-1,y-28,24,cedar).hl(x+k-1,y-30,3,gold);
        a.r(x-11,y-14,23,9,ink).r(x-10,y-13,21,6,c).hl(x-9,y-13,19,brass).hl(x-10,y-7,21,wood);
    }
    function table(a,x,y,w,d=18,c=cedar){
        const l=x-w/2|0,h=y-d-12;
        a.ell(x+3,y-2,w/2+5,6,ink+'66');
        for(let dx of [l+4,l+w-9]){
            a.r(dx,h+6,5,d+6,ink).r(dx+1,h+10,2,d+1,wood).vl(dx+1,y-8,5,brass).hl(dx,y-4,5,cedar);
        }
        a.r(l-1,h-1,w+2,d+8,ink).r(l,h,w,d+5,wood).r(l,h,w,d,c)
         .hl(l,h,w,gold).hl(l,h+d,w,brass).hl(l,h+d+4,w,dark);
        return h;
    }
    function sheet(a,x,y,w=13,h=11){
        a.r(x+1,y+1,w,h,dark).r(x,y,w,h,'#d7af78').r(x,y,w-2,h-1,ivory);
        for(let k=2;k<h-2;k+=2)a.hl(x+2,y+k,w-5-(k%3),'#a58165');
        a.r(x+w-5,y+h-4,2,2,wine);
    }
    function tea(a,x,y){
        a.ell(x+1,y+1,5,2,wood).ell(x,y,5,1,ivory).r(x-2,y-6,5,6,dark)
         .r(x-2,y-5,4,4,'#bf4226').hl(x-2,y-6,5,gold).vl(x-2,y-5,4,ivory).px(x+1,y-2,brass);
    }
    // West display, east display, architectural scheme and central feature.
    const plans={
        villa:['dinner','dinner','salon','portrait'],
        archive:['files','map','office','phones'],
        hotel:['laundry','case','office','linen'],
        gallery:['bust','bust','salon','portrait'],
        garage:['wheel','case','yard','iron'],
        wedding:['dinner','tea','garden','flowers'],
        samira:['tawla','tea','home','mirror'],
        tailor:['cloth','cloth','home','jackets'],
        books:['books','books','yard','shelves'],
        train:['case','case','station','clock'],
        nabil:['phone','files','office','shelves'],
        printers:['paper','books','office','shelves'],
        tomb:['urn','bust','stone','portal'],
        shrine:['flowers','urn','stone','portal'],
        workshop:['wheel','urn','yard','iron'],
        masons:['bust','case','yard','portal'],
        dock:['rope','case','water','boat'],
        hospital:['files','phone','office','clock'],
        club:['tea','dinner','water','flowers'],
        gardens:['flowers','tea','garden','flowers'],
        museum:['coffee','bust','garden','portal'],
        police:['phone','files','office','portrait'],
        lab:['paper','map','office','linen'],
        bank:['files','phone','salon','clock'],
        roof:['bed','tea','roof','pigeons'],
        cafe:['tea','books','salon','mirror'],
        gebali:['parcel','urn','home','portrait'],
        gate:['map','rope','rampart','towers'],
        library:['books','paper','library','shelves'],
        church:['books','flowers','library','cross'],
        synagogue:['paper','books','stone','portal'],
        stalls:['cloth','urn','yard','awnings']
    };
    function blocks(){return [[52,145,80,42],[348,145,80,42]]}
    function skyline(a,R,night,river){
        const c=night?['#151733','#434688','#c28493','#6a5b84','#37365c','#222944']
                    :['#467dab','#ff9c73','#ffe494','#cf795b','#aa5553','#653c50'];
        a.vgrad(0,0,480,57,c[0],c[1]).vgrad(0,57,480,36,c[1],c[2]);
        for(let i=0;i<90;i++){
            if(night)a.px(R()*480,R()*52,ivory+'89');
            else a.hl(R()*480,R()*40+12,R()*72,ivory+'31');
        }
        glow(a.g,323,39,56,night?'#b4d2ff6c':'#ffff8289');
        a.ell(323,39,night?7:14,night?7:14,ivory);
        for(let j=0;j<3;j++){
            const color=c[3+j],base=(river?59:71)+j*11;
            for(let x=-10;x<480;){
                const w=10+floor(R()*19),y=base-3-floor(R()*14);
                a.r(x,y,w,98-y,color).hl(x-1,y,w+2,dark+'50').r(x+3,y-4,5,5,color);
                if(R()>.7)a.vl(x+4,y-9,10,color).hl(x+1,y-7,8,color);
                if(R()>.8)a.ell(x+9,y,9,9,color).vl(x+9,y-14,10,color);
                if(R()>.73){
                    const m=x+w-6,top=y-16-floor(R()*14);
                    a.r(m-2,top,5,y-top,color).r(m-3,top+12,7,y-top-11,color)
                     .r(m-4,top+6,9,2,color).ell(m,top,2,3,color).vl(m,top-9,10,color).px(m,top-9,gold);
                }
                for(let u=3;u<w-3;u+=5)for(let v=y+3;v<95;v+=6)
                    a.r(x+u,v,2,3,night&&R()>.53?gold:ink+'66');
                x+=w;
            }
        }
        if(river){
            a.vgrad(0,71,480,32,night?'#506487':'#559b97','#163950');
            for(let i=0;i<350;i++){
                const x=R()*480;
                a.hl(x,71+R()*28,2+R()*11,abs(x-323)<30?gold+'a0':ivory+'54');
            }
            for(let x of [74,360]){
                a.vl(x,35,51,ink).poly([[x+1,36],[x+24,77],[x+2,73]],ivory)
                 .poly([[x-2,46],[x-11,76],[x-2,76]],'#e2a269')
                 .poly([[x-15,79],[x+28,78],[x+22,84],[x-9,84]],dark);
                a.hl(x-11,85,32,ivory+'ad');
            }
        }
    }
    function stone(a,x,y,w,h,c,scale=24){
        a.r(x,y,w,h,dark);
        const R=rng(x+y);
        for(let v=0;v<h;v+=9)for(let u=v%2?-scale/2:0;u<w;u+=scale){
            const left=Math.max(0,u),n=Math.min(u+scale-1,w)-left;
            a.r(x+left,y+v,n,8,c).hl(x+left,y+v,n,ivory+'4a')
             .r(x+left,y+v,n,8,R()>.5?ink+'16':gold+'0d');
        }
    }
    function rug(a,x,y,w,h,c,d){
        a.r(x-2,y+2,w+4,h+2,ink+'65');
        for(let u=1;u<w;u+=3)a.vl(x+u,y-3,h+6,ivory+'98');
        for(let [p,z] of [[0,dark],[1,brass],[2,c],[4,d],[11,c],[12,brass],[13,c]])
            a.r(x+p,y+p,w-p*2,h-p*2,z);
        for(let u=8;u<w;u+=10)for(let v of [7,h-8])jewel(a,x+u,y+v,4,3,u%20===8?brass:c);
        for(let u=8;u<h;u+=10)for(let v of [7,w-8])jewel(a,x+v,y+u,3,4,brass);
        for(let i=-1;i<=1;i++){
            let cx=x+w/2+i*floor(w*.29),cy=y+h/2,sz=i===0?32:18;
            for(let [k,z] of [[0,d],[2,brass],[4,c],[8,d],[12,brass],[14,c]])jewel(a,cx,cy,sz-k,(sz-k)*.88,z);
            for(let k of [-1,1])for(let l of [-1,1])
                jewel(a,cx+sz*k*.68,cy+sz*l*.62,4,4,brass);
        }
    }
    function pavement(a,R,style,id){
        const teal=style==='office'||style==='garden'||style==='station';
        const deck=style==='water',out=/roof|rampart|yard/.test(style);
        const c=teal?'#779488':deck?'#9b5c43':out?'#be8154':style==='library'?'#805039':'#b47a59';
        const w=deck?66:out?33:21,h=deck?9:out?16:14;
        a.r(12,94,456,186,ink);
        for(let y=97,j=0;y<282;y+=h,j++)for(let x=12-(j%2?w>>1:0);x<468;x+=w){
            a.r(x,y,w-1,h-1,c).r(x,y,w-1,h-1,j%2===(floor((x+80)/w)%2)?ink+'0d':ivory+'11')
             .hl(x,y,w-1,ivory+'44').vl(x,y,h-1,ivory+'30')
             .r(x+w-1,y,1,h-1,c).hl(x,y+h-1,w,c)
             .vl(x+w-1,y,h,ink+'68').hl(x,y+h-1,w,ink+'68');
            if(!out&&!deck){
                jewel(a,x,y,3,3,ink+'9a');a.px(x,y,brass);
            }
            if(deck)a.hl(x+4,y+2+R()*6,18+R()*36,wood);
        }
        for(let i=0;i<1800;i++)a.hl(12+R()*456,96+R()*180,R()*5,R()>.5?ink+'12':ivory+'1e');
        for(let x of [27,443])a.r(x,94,10,178,dark).r(x+1,94,8,178,teal?reef:wood).vl(x+2,94,178,brass);
        for(let x=30;x<460;x+=10)for(let y of [108,258])
            a.r(x,y,10,5,teal?reef:wood).hl(x,y,10,brass).hl(x+3,y+2,4,ivory+'89');
        if(/home|library|salon|stone/.test(style)||id==='roof'){
            const dyes={
                villa:['#256370','#25344b'],cafe:['#982f39','#0e525a'],roof:['#256370','#25344b'],
                library:['#794346','#354b47'],gebali:['#994c31','#651d32'],tailor:['#563452','#202746'],
                church:['#662336','#251d39'],synagogue:['#335367','#22324a'],bank:['#244446','#202539']
            };
            rug(a,145,121,190,117,...(dyes[id]||['#90353d','#49253a']));
        }
        if(style==='office'||style==='station'){
            a.r(173,100,134,181,ink+'50').r(175,100,130,181,id==='train'?wine:reef);
            for(let x of [178,297]){
                a.r(x,100,5,181,ink+'80').vl(x+2,100,181,brass);
                for(let y=110;y<276;y+=14)jewel(a,x+2,y,4,5,brass);
            }
        }
        for(let i=0;i<8;i++){
            a.r(12,97+i*3,456,3,ink+['78','68','55','40','35','22','18','0a'][i]);
            a.r(12+i*5,95,5,183,ink+'26').r(463-i*5,95,5,183,ink+'26');
        }
    }
    function shelves(a,x,y,w,h,R){
        frame(a,x,y,w,h,dark);
        for(let v=y+h-6;v>y+12;v-=16){
            for(let u=x+3;u<x+w-5;){
                const n=2+floor(R()*4),k=7+floor(R()*7);
                a.r(u,v-k,n,k,[cedar,wine,reef,'#526384',brass,wood,'#775066'][floor(R()*7)])
                 .hl(u,v-k+2,n,gold+'92').vl(u,v-k,k,ivory+'35').hl(u,v-3,n,ink+'61');
                u+=n+1;
            }
            a.r(x+1,v,w-2,3,wood).hl(x+1,v,w-2,brass);
        }
    }
    function windowBay(a,x,mirror,office){
        for(let [s,c] of [[0,ink],[2,brass],[4,wood],[6,gold],[7,dark],[9,mirror?'#497288':office?'#92ceca':'#ffa555']])
            arch(a,x,88-s,52-2*s,78-2*s,c);
        if(mirror){
            a.poly([[x-16,54],[x+7,28],[x+13,33],[x-16,66]],sky+'76')
             .poly([[x+16,41],[x+16,55],[x-6,78],[x-16,78]],ivory+'42');
            for(let i=0;i<5;i++)a.r(x-16+i*7,72-i*3,6,6,dark+'72');
        }else{
            for(let i=-3;i<=3;i++){
                const h=52-i*i*1.25;
                a.vl(x+i*5,79-h,h,dark);
                if(!office)for(let j=78-floor(h)+4;j<77;j+=7)
                    jewel(a,x+i*5,j,3,3,wood);
            }
            for(let y of [43,56,71])a.r(x-17,y,35,2,wood);
            a.r(x-1,28,3,51,dark);
            glow(a.g,x,50,48,office?'#dcffec45':'#ffae446e');
        }
        a.r(x-29,84,59,6,dark).hl(x-29,84,59,brass).hl(x-24,86,49,cedar);
        jewel(a,x,11,4,5,gold);
    }
    function wall(a,R,style,feature,id){
        const office=style==='office',lib=style==='library';
        a.vgrad(10,0,460,96,office?'#344054':'#472036',office?'#a8c1ad':'#c67644');
        if(style==='stone')stone(a,10,0,460,98,'#ad7852');
        a.r(10,73,460,25,dark).hl(10,73,460,gold).r(10,76,460,19,office?reef:wood);
        for(let x=22;x<460;x+=12)jewel(a,x,85,5,7,ink+'60');
        a.r(10,96,460,4,ink).hl(10,96,460,brass);
        for(let x of [23,146,332,455]){
            a.r(x-7,0,15,99,dark).r(x-5,0,10,94,wood).vl(x-4,0,96,brass).vl(x,0,96,cedar);
            for(let y of [6,81,90])a.r(x-10,y,21,7,dark).hl(x-10,y,21,brass).hl(x-9,y+2,19,cedar);
        }
        for(let x of [84,396]){
            if(lib||feature==='shelves')shelves(a,x-49,14,98,78,R);
            else if(feature==='jackets'||feature==='linen'||feature==='phones'){
                frame(a,x-50,18,100,70,ink);
                for(let i=0;i<3;i++){
                    let u=x-43+i*30;
                    if(feature==='jackets'){
                        a.r(u,27,25,28,'#29436f').r(u+4,28,17,36,'#30598a')
                         .vl(u+12,28,35,gold).r(u+1,48,4,5,brass).r(u+16,33,4,4,ivory);
                        jewel(a,u+12,31,6,7,ink);
                    }else for(let j=0;j<5;j++){
                        let v=26+j*11;
                        if(feature==='linen')a.r(u,v,26,9,j%2?'#afc5cc':ivory).hl(u,v,24,'#ffffff').hl(u,v+7,26,'#587384');
                        else{
                            for(let k=0;k<5;k++)a.ell(u+k*5,v,1,1,R()>.5?brass:reef);
                            a.line(u,v,u+8,v+11,['#ba4852',jade,gold][i]);
                        }
                    }
                }
            }else{
                windowBay(a,x-25,feature==='mirror',office);
                windowBay(a,x+25,false,office);
            }
        }
        if(feature==='mirror'){
            for(let i of [-1,0,1])windowBay(a,240+i*52,true,false);
        }else if(feature==='portrait'){
            frame(a,183,14,114,58,dark);
            a.vgrad(188,19,104,48,'#377884','#ffb158').ell(263,36,9,9,ivory)
             .poly([[190,59],[209,29],[238,59]],brass).poly([[209,29],[230,59],[254,59]],wood)
             .poly([[220,59],[245,38],[270,59]],'#7b4441').r(188,58,104,9,reef);
            for(let j=0;j<45;j++)a.hl(189+R()*95,59+R()*7,R()*9,gold+'80');
            a.vl(271,41,22,ink).poly([[270,42],[259,58],[270,55]],ivory).hl(260,61,19,dark);
        }else{
            for(let x of [183,297])windowBay(a,x,false,office);
            if(feature==='clock')clock(a);
            else if(feature==='portal'){
                arch(a,240,96,48,84,ink);arch(a,240,96,42,79,wood);
                for(let i=-3;i<=3;i++)a.vl(240+i*5,27,69,dark);
                for(let y of [36,67,83])a.hl(220,y,40,brass);
                for(let x of [234,246])a.ell(x,55,2,3,gold);
            }else if(feature==='cross'){
                arch(a,240,85,44,69,dark);
                a.r(237,25,7,47,gold).r(223,39,35,7,gold);
            }else windowBay(a,240,false,office);
        }
        a.r(0,0,480,7,ink).hl(0,6,480,brass);
        for(let x=20;x<464;x+=9)jewel(a,x,7,4,4,brass);
        for(let x of [141,339])lantern(a,x,48,2);
        if(id==='villa'||id==='cafe'||id==='gebali'){
            for(let i=-2;i<=2;i++)lantern(a,240+i*18,29-abs(i)*7,i?1:2);
        }
        for(let x of [41,439])pot(a,x,104,11,true);
        for(let x of [88,398]){
            a.poly([[x-19,100],[x+20,100],[x+84,238],[x+20,238]],'#ffdb7924');
            for(let i=-3;i<=3;i++)a.line(x+i*5,100,x+45+i*7,211,'#ffdc7738');
        }
    }
    function clock(a){
        a.vl(240,0,46,dark);
        for(let [r,c] of [[21,ink],[19,brass],[17,dark],[15,ivory]])a.ell(240,46,r,r,c);
        for(let k=0;k<12;k++)a.r(239+13*sin(PI*k/6),45+13*cos(PI*k/6),2,2,dark);

    }
    function garden(a,R,night,id){
        a.vgrad(0,0,480,98,night?'#131f3a':'#669fbf',night?'#603e56':'#ffe3ae');
        for(let i=0;i<220;i++)a.ell(R()*480,32+R()*51,5+R()*17,12,[reef,'#254254','#467049','#74944d'][i%4]);
        if(id==='museum'){
            a.r(55,25,370,71,'#c77059').r(51,23,378,5,ivory);
            for(let i=0;i<9;i++){
                let x=80+i*40;
                arch(a,x,86,27,48,'#ffbe80');arch(a,x,86,21,45,dark);a.vl(x,44,42,brass);
            }
            a.r(191,14,98,81,'#e58e65').r(187,9,106,6,ivory).poly([[185,9],[240,-6],[295,9]],brass);
            arch(a,240,94,66,76,ivory);arch(a,240,94,54,71,'#613543');arch(a,240,94,46,66,'#235261');
            for(let x of [198,273])a.r(x,22,10,68,ivory).vl(x+7,24,64,brass);
            for(let i=0;i<4;i++)a.r(206-i*7,84+i*4,68+i*14,4,'#c69364').hl(206-i*7,84+i*4,68+i*14,ivory);
        }
        for(let x of [35,135,345,445]){
            a.r(x,14,9,81,wood);
            for(let j=0;j<12;j++){
                const dx=(j-6)*11,dy=R()*31;
                a.poly([[x+4,22],[x+dx*.7,dy-8],[x+dx,dy+22],[x+dx*.6,dy+6]],['#194545',reef,'#549451'][j%3])
                 .line(x,22,x+dx*.7,dy-7,'#95ab4c');
            }
        }
        for(let i=0;i<390;i++){
            const x=R()*480,y=78+R()*18;
            if(abs(x-240)<48)continue;
            a.ell(x,y,7,6,['#174342','#326743','#759541'][i%3]).ell(x-1,y-3,2,2,i%3===1?'#e46d73':gold);
        }
        for(let x of [0,294])stone(a,x,95,186,9,'#b97b4f');
        for(let x of [180,300])pot(a,x,108,9,true);
    }
    function terrace(a,R,style,feature,id,night){
        skyline(a,R,night,style==='water');
        if(style==='rampart'){
            for(let x of [76,404]){
                stone(a,x-36,0,72,99,'#bb744d');
                for(let i of [7,29,78,88])a.r(x-39,i,78,6,dark).r(x-39,i,78,4,cedar).hl(x-39,i,78,gold);
                for(let i of [-20,0,20]){
                    arch(a,x+i,74,16,33,brass);arch(a,x+i,74,12,31,ink);
                    a.vl(x+i,48,26,wood).hl(x+i-6,57,13,wood);
                }
                for(let j=-33;j<=33;j+=6)jewel(a,x+j,20,4,5,dark);
                lantern(a,x,44,1);
            }
        }
        if(style==='station'){
            for(let x=-70;x<480;x+=155){
                a.r(x,38,152,55,'#214559').r(x,42,152,5,brass).r(x,67,152,14,reef).r(x,81,152,5,brass);
                for(let j=0;j<6;j++)a.r(x+6+j*23,48,21,17,ink).r(x+7+j*23,49,19,14,j%2?'#87bdb4':'#ffe59a')
                     .vl(x+16+j*23,49,14,dark);
            }
            for(let x of [36,163,317,444]){
                a.r(x-5,0,11,98,ink).r(x-3,0,5,98,reef).vl(x-2,0,98,jade);
                for(let s of [-1,1])for(let k=0;k<3;k++)a.line(x,50+k,x+s*52,10+k,ink);
            }
            a.r(0,0,480,13,ink).hl(0,10,480,brass);
            clock(a);
        }
        if(style==='water'){
            a.r(0,94,480,7,wood).hl(0,94,480,brass);
            for(let x=20;x<480;x+=55){
                a.r(x,77,8,25,dark).hl(x,77,8,gold).vl(x+1,78,22,cedar);
                a.line(x+8,81,x+29,90,ivory).line(x+29,90,x+55,81,ivory);
            }
        }else{
            stone(a,12,84,456,18,style==='station'?'#606778':'#a96547');
            a.r(12,81,456,4,brass).hl(12,81,456,ivory);
        }
        if(style==='roof'){
            // A dovecote and a line of washing, above the sleeping platform.
            frame(a,39,34,83,63,cedar);
            for(let j=0;j<3;j++)for(let i=0;i<4;i++){
                arch(a,51+i*19,51+j*19,12,12,dark);
                a.r(43+i*19,51+j*19,16,3,wood).hl(43+i*19,51+j*19,16,gold);
            }
            a.poly([[27,34],[80,14],[134,34]],wood).hl(28,34,105,brass);
            a.line(117,17,211,36,dark).line(211,36,271,30,dark);
            for(let i=0;i<5;i++){
                const x=130+i*27,y=20+Math.min(i,3)*5;
                a.r(x,y,21,22,[ivory,reef,wine,'#dbc48d',jade][i])
                 .hl(x,y+18,21,brass).vl(x+4,y,22,dark+'66').vl(x+2,y-4,6,wood).vl(x+17,y-2,6,wood);
            }
        }
        if(style==='yard'){
            for(let x=0;x<480;x+=16){
                let c=x%32?ivory:feature==='awnings'?wine:reef;
                a.ell(x+8,21,8,9,c).r(x,0,16,21,c).hl(x,12,16,ink+'55');
            }
            if(feature==='shelves')for(let x of [40,340])shelves(a,x,34,97,65,R);
            if(feature==='portal'||feature==='iron'){
                for(let x of [20,358]){
                    frame(a,x,31,102,68,wood);
                    for(let j=0;j<7;j++){
                        const u=x+12+13*j;
                        a.r(u,44,3,40-j*2,'#9ea3a3').hl(u-4,41,11,ink).vl(u,56,7,dark);
                    }
                }
            }
        }
        if(style==='roof'||style==='yard')for(let x of [31,449])lantern(a,x,56,2);
        if(style!=='rampart')for(let x of [151,328])pot(a,x,103,8,true);
    }
    function crates(a,x,y){
        for(let i=0;i<3;i++){
            let l=x-35+(i===2?16:i*34),b=y-25-(i===2?23:0);
            frame(a,l,b,30,22,cedar);
            for(let v of [5,10,15])a.hl(l+2,b+v,25,wood);
            a.line(l+3,b+18,l+26,b+2,brass).r(l+6,b+6,11,8,ivory).hl(l+8,b+9,7,wine);
        }
    }
    function books(a,x,y){
        for(let i=0;i<4;i++){
            let u=x+i%3-9,v=y-i*4;
            a.r(u-1,v-1,20,5,dark).r(u,v,18,3,ivory).r(u,v,5,3,[wine,reef,wood,'#644967'][i]).hl(u,v,18,brass);
        }
        a.r(x-9,y-17,18,6,wine).hl(x-6,y-15,11,brass);
    }
    function map(a,x,y){
        frame(a,x-22,y-15,44,31,'#e7c17c');
        a.poly([[x-4,y-13],[x+4,y-13],[x-4,y],[x+7,y+13],[x+1,y+13],[x-9,y]],reef);
        for(let i=0;i<3;i++)a.hl(x+4,y-10+i*4,9+i*2,wood).hl(x-18,y+3+i*3,9-i*2,wood);
        for(let i=0;i<10;i++)a.px(x-11+i*3,y-8+i*2,wine);
        a.r(x-12,y-10,4,4,wine).r(x+12,y+7,4,4,wine);
    }
    function prop(a,id,type,x,R){
        const left=x-40;
        a.ell(x+6,184,44,9,ink+'60');
        if(type==='bed'){
            a.r(left,132,80,53,dark).r(left+2,133,76,46,cedar)
             .r(left+5,137,70,38,'#c6955d').r(left+5,137,70,34,ivory)
             .r(left+21,136,55,44,reef).r(left+27,136,5,44,jade)
             .r(left+4,138,13,30,'#eed3a0').r(left+5,138,10,26,'#fff5d9');
            for(let i=0;i<4;i++)jewel(a,x+11,142+i*10,11,4,i%2?gold:sky);
            map(a,x,113);return;
        }
        if(type==='case'){
            if(id!=='train')crates(a,x,184);
            else for(let i=0;i<3;i++){
                let u=x-36+(i===2?10:i*36),v=i===2?134:157;
                frame(a,u,v,33,24,[cedar,reef,wine][i]);
                a.r(u+7,v,3,24,dark).r(u+24,v,3,24,dark).r(u+12,v-5,10,5,ink).r(u+14,v-3,6,3,brass)
                 .r(u+14,v+7,7,5,ivory);
            }
            return;
        }
        if(type==='wheel'||type==='rope'){
            crates(a,x-4,173);
            for(let i=0;i<2;i++)for(let j=16;j>=7;j--){
                a.ell(x-19+i*34,170,j,j,type==='wheel'?(j%4?ink:'#475562'):j%2?brass:wood);
            }
            for(let i of [-19,15])a.ell(x+i,170,6,6,dark).ell(x+i,170,4,4,type==='wheel'?'#828589':wood);
            return;
        }
        if(type==='flowers'){
            for(let i of [-1,0,1])pot(a,x+i*24,178+abs(i)*6,i?11:16,true);
            return;
        }
        const sitting=/tea|coffee|dinner|books|paper|tawla/.test(type);
        if(sitting)for(let i of [-1,1])chair(a,x+i*21,151,id==='library'?reef:wine);
        const v=table(a,x,185,76,28,type==='dinner'?'#e5b674':cedar);
        if(type==='dinner'){
            a.r(x-8,v,16,28,wine);
            for(let i of [-1,1])for(let j of [7,21]){
                a.ell(x+i*20,v+j,9,5,wood).ell(x+i*20,v+j-1,8,4,ivory)
                 .ell(x+i*20,v+j-1,5,2,brass).vl(x+i*32,v+j-5,9,ivory);
            }
            for(let i of [-5,5]){
                a.r(x+i-1,v-4,3,22,ivory).ell(x+i,v-7,1,3,gold);
                glow(a.g,x+i,v-7,19,'#ffbb4080');
            }
        }else if(type==='coffee'||type==='tea'){
            a.ell(x,v+14,27,10,wood).ell(x,v+13,26,10,brass).ell(x,v+13,23,8,dark);
            for(let i of [-1,1])tea(a,x+i*16,v+14);
            if(type==='tea'){
                for(let i of [-1,1])tea(a,x+i*7,v+20);
                tea(a,x,v+10);
                a.r(x+25,v+7,6,4,ivory).r(x+27,v+12,4,3,ivory);
            }
        }else if(type==='map')map(a,x,v+10);
        else if(type==='paper'||type==='books'||type==='files'){
            books(a,x-23,v+14);
            sheet(a,x-11,v+3,20,18);sheet(a,x+10,v+4,15,16);
            a.line(x+22,v+21,x+29,v+9,ink);
            if(type==='files'||type==='books')books(a,x+23,v+8);
        }else if(type==='urn'||type==='bust'){
            for(let j of [-1,0,1]){
                let u=x+j*23,b=v+16;
                a.ell(u,b,11,4,wood).r(u-8,b-6,17,7,dark).hl(u-8,b-6,17,gold);
                if(type==='bust'){
                    a.ell(u,b-10,10,6,brass).r(u-4,b-22,9,12,brass).ell(u,b-25,7,11,brass)
                     .r(u-8,b-34,16,5,ivory).r(u-7,b-29,3,15,ivory).hl(u-3,b-24,6,wood).px(u,b-22,ivory);
                }else{
                    a.ell(u,b-17,10,12,j?reef:wood).r(u-4,b-35,9,13,j?reef:wood)
                     .hl(u-5,b-35,11,gold).hl(u-9,b-20,19,brass).hl(u-9,b-17,19,brass).vl(u-6,b-23,9,ivory+'88');
                }
            }
        }else if(type==='tawla'){
            frame(a,x-28,v,56,27,'#d49d67');
            a.r(x-1,v,3,26,dark);
            for(let s of [-1,1])for(let i=0;i<6;i++){
                let u=x+s*(4+i*4);
                a.poly([[u-2,v+2],[u+2,v+2],[u,v+12]],i%2?wine:dark)
                 .poly([[u-2,v+25],[u+2,v+25],[u,v+15]],i%2?dark:wine);
                if(i%3===0)for(let k=0;k<3;k++)a.ell(u,v+4+4*k+(i?10:0),2,1,s<0?ivory:ink);
            }
        }else if(type==='phone'){
            sheet(a,x+10,v+2,18,20);
            a.r(x-26,v,30,20,ink).r(x-25,v+1,28,16,'#354560').r(x-30,v-3,38,5,ink)
             .r(x-30,v,7,6,dark).r(x+1,v,7,6,dark).ell(x-11,v+9,7,6,ivory).ell(x-11,v+9,4,4,dark);
            for(let i=0;i<7;i++)a.ell(x-32,v+5+i*2,2,1,ink);
        }else if(type==='parcel'){
            frame(a,x-18,v-4,36,24,'#da9755');
            a.r(x-1,v-4,3,24,ivory).r(x-18,v+8,36,2,ivory).ell(x,v+8,4,3,wine);
            for(let j=0;j<22;j++)a.ell(x+26+6*sin(j*.3),v+12+8*cos(j*.3),1,1,j%2?dark:brass);
        }else{
            for(let i=0;i<3;i++)for(let j=0;j<5;j++){
                const u=x-34+i*24,b=v+12-j*5;
                a.r(u,b,21,6,dark).r(u+1,b,19,5,type==='laundry'?ivory:[wine,reef,brass][(i+j)%3])
                 .hl(u+1,b,18,gold).vl(u+5,b,5,dark+'30');
            }
        }
        if((id==='cafe'&&x===92)||(id==='library'&&x===388))chair(a,x,188,id==='cafe'?wine:reef);
        if(id==='library'&&x===388)a.r(x-6,v+8,12,8,ivory);
    }
    function accents(a,id,night){
        if(['cafe','samira','wedding','stalls'].includes(id)){
            // The cord dips between hooks. Alternate glass and paper.
            for(let i=0;i<=22;i++){
                let x=20+i*20,y=4+round(sin(i*PI/11)**2*15);
                if(i)a.line(x-20,4+round(sin((i-1)*PI/11)**2*15),x,y,dark);
                if(i%2){
                    const c=[gold,'#ff8f73',sky][i%3];
                    a.vl(x,y,5,ink).ell(x,y+6,2,3,c).px(x,y+5,ivory);
                    glow(a.g,x,y+6,14,c+'67');
                }else if(id==='wedding'||id==='stalls'){
                    a.poly([[x-6,y+1],[x+7,y+1],[x,y+14]],i%4?wine:gold);
                }
            }
        }
        if(['police','museum','archive'].includes(id)){
            for(let x of [158,322]){
                a.vl(x,37,65,brass).ell(x,36,2,2,gold).hl(x-4,100,9,dark);
                for(let i=0;i<3;i++)a.r(x+1,41+i*5,21,5,[wine,ivory,ink][i]);
                a.r(x+10,47,3,3,brass);
            }
        }
        if(['villa','gebali','tomb','shrine'].includes(id)){
            for(let x of [20,419]){
                let u=x===20?x:x+41,s=x===20?1:-1;
                a.poly([[u,5],[u+s*43,5],[u+s*35,37],[u+s*14,63],[u+s*27,97],[u,97]],dark);
                for(let j=0;j<4;j++){
                    a.poly([[u+s*j*10,5],[u+s*(j+1)*10,5],[u+s*(j+1)*3,63],[u+s*(j+1)*5,95],[u+s*j*5,95],[u+s*j*3,63]],
                           id==='villa'?['#1c4850',reef][j%2]:['#65243f',wine][j%2]);
                    a.line(u+s*j*10,5,u+s*j*3,63,'#ffb06766');
                }
                a.line(u,57,u+s*14,57,brass).line(u,58,u+s*14,58,gold).vl(u+s*14,58,11,brass);
                jewel(a,u+s*14,70,3,4,gold);
            }
        }
        if(['lab','hospital'].includes(id)){
            for(let x of [158,322]){
                a.r(x-12,65,25,30,'#e3ded2').r(x-10,67,21,24,'#457a7e');
                for(let j=0;j<4;j++)a.line(x-7,72+j*4,x+7,72+j*4,sky);
                a.vl(x-2,70,17,ink).hl(x-6,81,9,ivory);
            }
        }
        if(id==='gate'||id==='roof'||id==='dock'){
            // Weathered plaster and bands of warm light across the open roofs.
            for(let x of [50,429]){
                a.r(x-7,76,15,26,dark).r(x-5,79,11,19,wood)
                 .r(x-5,80,11,9,night?gold:'#ca9c67').vl(x,80,9,wood).hl(x-7,76,15,brass);
                jewel(a,x,75,9,4,dark);
                if(night)glow(a.g,x,85,40,'#ffac43c0');
            }
        }
    }
    function bake(id,night){
        const [c,g]=mk(480,300),a=pa(g),R=rng('room:'+id);
        const [west,east,style,feature]=plans[id],outside=/roof|rampart|station|yard|water|garden/.test(style);
        a.r(0,0,480,300,ink);
        pavement(a,R,style,id);
        if(style==='garden')garden(a,R,night,id);
        else if(outside)terrace(a,R,style,feature,id,night);
        else wall(a,R,style,feature,id);
        for(let x of [0,461]){
            let y=outside?97:0;
            a.r(x,y,19,280-y,ink).r(x+4,y,11,280-y,wood).vl(x+5,y,280-y,brass);
            for(let k=y;k<278;k+=32)a.r(x+2,k,15,7,dark).hl(x+2,k,15,brass);
        }
        accents(a,id,night);
        prop(a,id,west,92,R);prop(a,id,east,388,R);
        a.r(0,274,480,26,ink);
        for(let x of [0,272]){
            a.r(x,261,208,21,dark).r(x,264,208,4,wood).hl(x,263,208,brass).hl(x,270,208,wood);
            for(let i=5;i<205;i+=10)jewel(a,x+i,276,4,3,cedar);
        }
        for(let x of [38,442,195,285])pot(a,x,271,x===38||x===442?12:7,true);
        for(let i=0;i<5;i++)a.r(208,270+i*6,64,5,'#996149').hl(208,270+i*6,64,brass);
        if(night)a.r(0,0,480,300,outside?'#1e216353':'#25154922');
        for(let x of [37,443]){
            glow(g,x,137,72,'#ffbd4527');
            glow(g,x,242,58,'#ffa53844');
        }
        const vignette=g.createRadialGradient(240,137,136,240,137,296);
        vignette.addColorStop(0,'#100c2700');vignette.addColorStop(1,'#100c27a3');
        g.fillStyle=vignette;g.fillRect(0,0,480,300);
        return c;
    }
    let cache,key;
    function draw(g,id,t=0,hour=12){
        if(!plans[id])return;
        const night=hour<6||hour>=18;
        if(key!==id+night){cache=bake(id,night);key=id+night}
        g.fillStyle=ink;g.fillRect(-320,-200,1120,700);g.drawImage(cache,0,0);
        CairoDepth.interior(g,cache);
        const a=pa(g);
        if(plans[id][3]==='clock'){
            const h=hour*PI/6,m=hour*2*PI;
            a.line(240,46,240+round(8*sin(h)),46-round(8*cos(h)),dark)
             .line(240,46,240+round(12*sin(m)),46-round(12*cos(m)),dark).ell(240,46,1,1,wine);
        }
        if(plans[id][2]==='water'){
            for(let i=0;i<28;i++){
                let x=20+(i*67)%437+round(4*sin(i+t)),y=73+(i*7)%19;
                a.hl(x,y,3+round(2*sin(i+2*t)),ivory+'86');
            }
        }
        for(let i=0;i<23;i++){
            const x=34+(i*137.3)%405+sin(i+t*.6)*6,y=239-(i*17+t*5)%158;
            if(sin(i+t*1.1)>.1)a.px(x,y,i%3?ivory+'75':gold);
        }
        for(let [k,x] of [[0,92],[1,388]]){
            const p=plans[id][k];
            if(!/tea|coffee|laundry/.test(p))continue;
            for(let s of [-1,1])for(let i=0;i<14;i++)a.px(x+16*s+sin(i*.45+t*3)*2,150-i,ivory+'89');
        }
        if(['roof','gate','dock'].includes(id)){
            for(let i=0;i<5;i++){
                const x=(t*16+i*32)%520-18,y=19+i*4+sin(i+t)*3,h=sin(i+t*6)*3;
                a.line(x-4,y-h,x,y,ink).line(x,y,x+4,y-h,ink);
            }
        }
        if(id==='roof'){
            for(let i=0;i<4;i++){
                const x=52+i*18,y=i===2?79:51;
                a.ell(x,y-2,4,2,'#aeaec1').ell(x+3,y-5+round(sin(t*2+i)),2,2,ivory).px(x-2,y-3,ink);
            }
        }
    }
    return {draw,blocks};
})();

// Read-only observations. Looking never commits a conversation or sets a flag.
const CairoExhibits={
    villa:['The place setting','Under the china, a little card tells the waiter which guest takes sugar. Whoever wrote it has beautiful handwriting.'],
    archive:['The index','One page lists all the different ways a clerk might spell a single family name. A pencilled hand adds three more.'],
    hotel:['Folded linen','The top towel smells of hot cotton. Every hem carries a tiny stitched number, visible only when the towel is folded this way.'],
    gallery:['Three casts','The label gives the sculptor’s dates. The fingerprints inside each hollow base belong to whoever made the mould.'],
    garage:['Spare wheels','The mechanic has marked the punctures in chalk. One tyre has picked up a screw, a tack and the broken tooth of a zip.'],
    wedding:['The family table','Someone has put a dinner roll on each plate. There’s a neat bite out of every one within reach of a child.'],
    samira:['Tawla board','One black piece is a coat button. The wood beneath it is worn pale from a thousand opening moves.'],
    tailor:['The good cloth','A strip cut from each bolt is pinned to the back of the receipt. You can feel the difference between two identical blues.'],
    books:['Secondhand atlas','A child has drawn a bridge across the Nile in green ink. The bridge is there now.'],
    train:['Travel cases','A blue case has a ribbon on the handle. So does the next one. Someone on the platform is calling for a blue case with a ribbon.'],
    nabil:['The office telephone','The dial sticks at seven. A small card under the receiver says to give it a moment.'],
    printers:['Proof sheets','A wedding invitation has gone through the press twice. The flowers look lovely. The groom has two mothers.'],
    tomb:['Water jars','The clay is cool and damp to the touch. Beside the jars, somebody has left a clean cup upside down.'],
    shrine:['Fresh stems','The petals are still wet. A sliver of folded cardboard keeps the pot steady on the old floor.'],
    workshop:['Wheels','Two narrow wheels wait for a cart. The spokes still bear the greasy thumbprints of the apprentice who took them apart.'],
    masons:['Practice heads','Three attempts at the same face. By the last one, the stone has started to look amused.'],
    dock:['Mooring lines','A sailor has worked a short length of red cotton into the rope. It marks exactly where to tie up at low water.'],
    hospital:['The visitors’ book','A page of careful signatures ends in a little drawing of a cat. The next visitor has given it whiskers.'],
    club:['Tea by the river','A scorekeeper has been counting races in sugar cubes. The boat in lane two is having an excellent afternoon.'],
    gardens:['The nursery pots','Each cutting has a date on a wooden stick. The oldest plant here came from a balcony in Shubra.'],
    museum:['Two coffees','One is dark enough to catch the whole museum façade in its surface. A little skin of milk has formed on the other.'],
    police:['Desk telephone','Someone has scratched a list of extensions into the desk. A dozen layers of varnish have sealed them in.'],
    lab:['Condition report','The printed form leaves one line for damage. A conservator has glued on a second sheet that unfolds like an accordion.'],
    bank:['Withdrawal slips','A blotter holds the faint impressions of numbers written on the forms above it. You can just make out the loops of a zero.'],
    roof:['Map above the bed','The paper has gone soft at the folds. Each time a street changes its name, Umm Hassan writes the new one beside the old.'],
    cafe:['Tea service','Five glasses. The little saucer nearest the alley is the only one without a spoon.'],
    gebali:['Prayer beads','One bead is lighter than the others. A curl of old thread is still caught in the hole.'],
    gate:['The gate survey','A mason drew the view from up here on the reverse. You can match the line of domes by holding the paper up to the sky.'],
    library:['The lending ledger','One title comes back every year on the same date. A different member of the same family signs it out again.'],
    church:['Worn hymnbook','At the edge of one page the paper is almost clear. A hundred thumbs have held the same place.'],
    synagogue:['A copyist’s exercise','The last line of script is very small. The copyist seems to have realised halfway through that the page was running out.'],
    stalls:['Cloth samples','A careful hand has sewn the price into each selvedge. There’s a second price on the other side.']
};
