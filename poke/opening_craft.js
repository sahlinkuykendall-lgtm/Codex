// THE CODEX OF GIZA • Chapter I
// Four workshops. All measurements below are in native pixels; the origin
// is the footprint (outdoors) or the upper left wall (in a room). Keep the
// layers separate from the original maps and sprite sheets, including the
// spots sampled for collision, window light and stealth.
const OpeningCraft = (() => {
    const {round:R,floor:F,sin,cos,abs,max,min}=Math;
    const elevations=new WeakMap(),floors=new WeakMap(),entries=new WeakSet(),paving=new Map();
    const landmarks=new Set(['fl_toolshed','c1b_mastaba1','c1b_mastaba2','c1b_mastaba3','c1b_mastaba4','c1b_kagemni']);
    const quiet=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ink='#352938',umber='#623e3c',cedar='#a45c40',copper='#db8552',honey='#ffbf68',bone='#ffe3a5',milk='#fff2cf';
    const blue='#22374e',indigo='#304c69',sea='#147685',turq='#4ebabe',foam='#ace9d8',rose='#b33e45',wine='#762945';
    const shade='#24193346',penumbra='#35233720',dust='#ffefb450',glint='#fff6d69a';
    const fabrics=[
        [ink,wine,rose,copper], [blue,indigo,sea,turq],
        ['#1c3642','#305459','#4d8168','#9ec26e'], ['#362537','#5c3650','#9a5355','#e79661']
    ];
    const night=()=>Game.hour>=18.3||Game.hour<5.65;
    const tick=()=>Game.set.motion||quiet?0:Game.time;
    function star(a,x,y,n,c) {
        for(let i=-n;i<=n;i++){const r=n-abs(i);a.hl(x-r,y+i,1+2*r,c);}
    }
    function braid(a,x,y,w,p){
        a.r(x,y,w,6,p[0]).hl(x,y,w,p[3]).hl(x,y+5,w,p[3]);
        for(let u=x+3;u<x+w-3;u+=7){
            star(a,u,y+2,2,p[2]);a.hl(u-1,y+2,3,bone).px(u,y+2,p[3]).px(u+3,y+3,milk);
        }
    }
    function runner(a,x,y,w,h,p){
        const X=x+(w>>1),Y=y+(h>>1);
        a.r(x+1,y+2,w+1,h,shade);
        for(let v=y;v<y+h;v+=2)a.hl(x-2,v,2,bone).hl(x+w,v,2,copper);
        a.r(x,y,w,h,p[0]).r(x+1,y+1,w-2,h-2,p[3]).r(x+2,y+2,w-4,h-4,p[1])
            .r(x+4,y+4,w-8,h-8,p[0]).r(x+5,y+5,w-10,h-10,p[2]);
        for(let v=y+6;v<y+h-5;v+=3)a.hl(x+5,v,w-10,penumbra);
        const n=min((h>>1)-5,10);
        for(let d=-1;d<=1;d++){
            const u=X+d*(n*2+6);
            if(n<2||u-n<x+4||u+n>x+w-5)continue;
            star(a,u,Y,n,p[0]);star(a,u,Y,n-1,d?copper:bone);star(a,u,Y,n-2,p[1]);
            star(a,u,Y,2,d?bone:p[3]);a.px(u,Y,milk);
        }
        for(let u=x+4;u<x+w-3;u+=4)a.px(u,y+3,bone).px(u,y+h-4,honey);
    }
    function leaves(a,x,y,w,n,bloom,rand){
        for(let i=0;i<n;i++){
            const u=R(x+rand()*w),v=y+R(6*rand());
            a.ell(u+1,v+2,4,2,'#243c3e').ell(u,v,3,2,'#376049').hl(u-2,v-2,4,'#91af53')
                .hl(u-3,v-1,2,'#5a883f').px(u+1,v-2,'#bed364');
            if(bloom&&rand()<.55)a.r(u-1,v-1,3,2,bloom).hl(u,v-2,2,'#ffa083').px(u,v-1,milk);
        }
    }
    function trough(a,x,y,w,rand,col=rose){
        a.r(x+2,y+3,w,4,shade).r(x,y,w,6,umber).r(x+1,y,w-3,5,cedar).hl(x+1,y+2,w-3,copper)
            .r(x-1,y,w+2,2,umber).hl(x,y,w,honey);
        leaves(a,x+2,y-7,w-5,F(w*.48),col,rand);
    }
    // Split-cane sunshade with a displaced shadow for each slat.
    function pergola(a,x,y,w,h,p){
        const X=x+w-1,Y=y+h;
        a.r(x+5,y+12,w,h,penumbra);
        for(let u=x;u<=X;u+=4)a.r(u+6,y+13,2,h,shade);
        for(const u of [x,X])a.r(u,Y-1,3,12,ink).vl(u,Y,10,copper).hl(u-1,Y+8,5,umber);
        a.r(x,y,w,h,p[0]).r(x+1,y+1,w-2,h-2,p[1]);
        for(let u=x+2;u<X-1;u+=4)a.r(u,y,3,h,p[2]).vl(u,y, h,p[3]).vl(u+1,y+1,h-2,dust);
        for(const v of [y,Y-3])a.r(x-2,v,w+4,4,p[0]).hl(x-1,v,w+2,p[3]).hl(x,v+1,w,p[2]);
        for(const u of [x,X])a.r(u-1,y-2,3,h+4,p[0]).vl(u,y-2,h+3,p[3]).px(u,Y-2,bone);
    }
    function sail(a,x,y,w,h,p){
        a.r(x+3,y+6,w,h+1,shade);
        for(let i=0;i<w;i++){
            const v=y+R(2*sin(Math.PI*i/w)),u=x+i,k=F(i/6)%2,r=i%6;
            a.vl(u,v,h,k?(r===5?'#c4a47b':milk):r===0?p[3]:r===5?p[1]:p[2])
                .px(u,v,k?bone:p[3]).vl(u,v+h,r===0||r===5?1:3,k?'#e9c99a':p[1]).px(u,v+h+3,p[0]);
        }
    }
    function lantern(a,x,y){
        a.vl(x,y-6,5,ink).r(x-3,y,7,8,ink).r(x-2,y+1,5,5,copper)
            .r(x-1,y+1,2,4,bone).vl(x+1,y+1,5,umber).hl(x-2,y-1,5,honey).px(x,y+8,umber);
    }
    function lineOfLights(a,x,y,w,n,d,glows){
        let last=-1;
        for(let i=0;i<=w;i++){
            const v=y+R(d*sin(Math.PI*i/w));a.px(x+i,v,ink);
            const j=R((i+.5)*(n+1)/w);
            if(j>0&&j<=n&&R(j*w/(n+1))===i&&last!==j){
                last=j; a.vl(x+i,v,3,umber).r(x+i-1,v+2,3,3,[honey,turq,rose,bone][j%4]).px(x+i,v+2,milk);
                glows.push([x+i,v+3]);
            }
        }
    }
    function photos(a,x,y,w){
        a.line(x,y,x+(w>>1),y+3,ink).line(x+(w>>1),y+3,x+w,y,ink);
        for(let j=0;j<F((w-2)/11);j++){
            const X=x+3+j*11,Y=y+R(3-6*abs((X+4-x)/w-.5));
            a.r(X+2,Y+2,9,10,shade).r(X,Y,9,10,milk).r(X+1,Y+1,7,7,j%2?indigo:'#ad7753')
                .hl(X+1,Y+6,7,'#55393e').r(X+4,Y+3,2,4,bone).px(X+2,Y+5,milk)
                .hl(X+4,Y+2,2,ink).vl(X+3,Y-1,3,copper);
            if(j%3===1)a.r(X+1,Y+1,7,7,indigo).hl(X+1,Y+6,7,turq).hl(X+2,Y+5,5,ink)
                .vl(X+4,Y+1,5,milk).hl(X+2,Y+4,3,foam).px(X+3,Y+3,milk);
            if(j%3===2)a.r(X+1,Y+1,7,7,'#ae8a68').hl(X+1,Y+7,7,umber)
                .poly([[X+1,Y+6],[X+4,Y+2],[X+7,Y+6]],bone).px(X+5,Y+5,copper);
        }
    }
    function net(a,x,y,w,h){
        for(let i=0;i<w;i++){
            const v=y+R(5*sin(i*Math.PI/w));
            a.vl(x+i,v,h,'#19344855').px(x+i,v,blue);
            for(let j=1;j<h;j++)if((i+j)%5===0||(i-j)%5===0)a.px(x+i,v+j,j%2?'#a6ccc2':'#48767c');
            if(i%7===0)a.r(x+i-1,v-1,3,4,ink).r(x+i-1,v-1,3,3,i%2?copper:milk).px(x+i-1,v-1,milk);
        }
    }
    function reel(a,x,y){
        a.ell(x+3,y+2,10,4,shade);
        for(let i=0;i<4;i++)a.ell(x,y-i*2,9,4,umber).ell(x-1,y-i*2-1,8,3,'#df9c59').ell(x,y-i*2-1,5,2,cedar);
        a.ell(x,y-7,4,1,ink).hl(x-5,y-10,7,bone).line(x+3,y-5,x+13,y+1,honey);
    }
    function bread(a,x,y,w){
        a.r(x+2,y+3,w,17,shade).r(x,y,w,17,umber).r(x+1,y+1,w-2,14,cedar).hl(x,y,w,honey);
        for(let i=0;i<2;i++)for(let u=x+6;u<x+w-4;u+=10){
            const v=y+4+7*i;
            a.ell(u,v+1,4,3,umber).ell(u,v,4,3,copper).ell(u-1,v-1,3,2,bone).hl(u-2,v-2,3,milk).px(u,v,cedar);
        }
    }
    function lanternRoof(a,x,y,w,h){
        a.r(x+4,y+4,w,h+4,shade).r(x,y,w,h+4,blue).r(x+1,y+1,w-2,h-2,indigo);
        for(let u=x+2;u<x+w-5;u+=7)a.r(u,y+1,5,h-2,'#578695').r(u,y+2,5,F(h*.4),'#94c9c4')
            .line(u,y+6,u+4,y+2,foam).vl(u+5,y+1,h-1,'#89abae');
        a.hl(x,y,w,milk).hl(x,y+h,w,blue).hl(x,y+h+1,w,'#638798');
    }
    function ribs(a,x,y,w,n,p){
        a.r(x,y,w,4,p[0]).hl(x,y,w,p[3]).hl(x,y+1,w,p[2]);
        for(let i=x+2;i<x+w-3;i+=n)a.r(i,y+3,3,3,p[1]).px(i,y+3,bone);
    }
    // Broken plaster, runoff under copings and accumulated dust. The subtle
    // joint lines follow a staggered bond on roofs paved with stone.
    function weather(a,x,y,w,h,rand,joints=false){
        if(joints)for(let j=0;j<h-4;j+=10){
            a.hl(x,y+j,w,'#57364233').hl(x,y+j+1,w,'#fff0cc57');
            for(let i=7+(j%20);i<w-2;i+=23)a.vl(x+i,y+j,min(h-j,10),'#51334032');
        }
        for(let i=0;i<w*h/95;i++){
            const X=x+F(rand()*(w-5)),Y=y+F(rand()*(h-1));
            a.hl(X,Y,1+F(rand()*4),i%2?penumbra:dust);
            if(i%5===0)a.hl(X+2,Y+1,2,glint);
        }
        a.r(x,y,w,3,penumbra).r(x,y,4,h,penumbra).hl(x,y+h-1,w,dust);
    }
    // Giza. The Director's indigo fly and Hana's small red canvas repeat
    // the two rugs. All attachments sit inside their existing guy ropes.
    function plateau(a,id,w,rand,glows){
        const X=w>>1;
        if(id==='tent_bldg'||id==='c1m_mess'){
            const home=id==='tent_bldg',p=fabrics[home?1:3];
            for(const side of [-1,1]){
                // Narrow woven bands rise to the ridge pole, with the same
                // stitch spacing on the lit and shaded planes of the fly.
                for(let i=1;i<X-1;i++){
                    const u=X+i*side,v=R(20+(home?35:36)*i/X);
                    a.vl(u,v-6,6,p[0]).vl(u,v-5,3,side<0?p[2]:p[1]).px(u,v-6,bone)
                        .px(u,v-1,copper).px(u,v-15,'#76363085').px(u,v-16,dust);
                    if(i%6===2)a.px(u,v-4,honey).px(u-side,v-3,bone).px(u+side,v-3,bone);
                    if(i%12===0)a.vl(u,v,4,p[0]).px(u,v+4,honey);
                }
                // A decorative saddle cloth straddles the Director's ridge.
                // Draw each warp thread down the slope, with ochre selvedges,
                // three lozenges and a little fringe on the free end.
                if(home)for(let j=0;j<62;j++){
                    const x=X+side*(j+3);
                    const y=-24+R(j*.32),v=side<0?'#196979':'#284964';
                    a.vl(x,y+3,21,shade).vl(x,y,20,blue).vl(x,y+1,18,side<0?'#bd6845':'#8d4740')
                        .vl(x,y+3,14,v).px(x,y,bone).px(x,y+2,honey).px(x,y+17,honey)
                        .px(x,y+19,umber);
                    const k=abs(j%18-9),r=6-k;
                    if(j<54&&r>=0){
                        a.vl(x,y+10-r,2*r+1,bone);
                        if(r>0)a.vl(x,y+11-r,2*r-1,wine);
                        if(r>2)a.vl(x,y+13-r,2*r-5,copper);
                        if(r>4)a.vl(x,y+15-r,2*r-9,milk);
                    }
                    if(j%4===1)a.px(x,y+5,foam).px(x,y+15,foam);
                    if(j===54||j===57)a.vl(x,y+2,16,honey);
                    if(j>57)for(let k=1;k<20;k+=3)a.px(x,y+k,k%2?milk:copper);
                }
                const u=X+side*(X-8);
                a.r(u-1,51,3,42,umber).vl(u-1,52,38,copper);
                lantern(a,u-side*5,66);glows.push([u-side*5,69]);
            }
            a.r(X-3,13,7,10,umber).r(X-2,14,5,8,copper);star(a,X,17,3,bone);star(a,X,17,1,p[2]);
            if(home){
                for(const u of [21,w-50])lineOfLights(a,u,62,29,3,2,glows);
                for(const u of [24,w-44])a.hl(u,89,22,ink).hl(u,90,22,copper);
                braid(a,82,55,60,p);
            }else{
                lineOfLights(a,13,58,w-26,16,4,glows);
                // One small basket at the end of the serving window.
                bread(a,20,73,22);
                for(let i=0;i<9;i++){
                    const u=128+i*5,v=66+F(rand()*5);
                    a.vl(u,64,8,umber).r(u-1,v+1,3,6,i%3?rose:'#456e41').vl(u-1,v+2,4,i%3?copper:'#a9bd5f');
                }
            }
        }else if(id==='c1m_hanatent'){
            for(let i=0;i<81;i++){
                const v=52+R(10*sin(i*Math.PI/80)),u=24+i;
                a.vl(u,v-7,5,wine).px(u,v-7,bone).px(u,v-3,honey);
                if(i%5===0)a.px(u,v-5,milk);
            }
            a.hl(45,21,38,umber).hl(46,22,36,honey);
            lantern(a,35,62);glows.push([35,65]);
            // A reinforced patch follows the angle of the canvas panel.
            a.poly([[74,29],[85,28],[91,39],[78,41]],'#ad6841')
                .poly([[74,29],[84,29],[89,38],[78,40]],'#f1ad64');
            for(let i=0;i<4;i++)a.px(75+i,30+i*3,bone).px(84+i,29+i*3,umber)
                .px(75+i*3,29,bone).px(79+i*3,39-(i>>1),bone);
        }else if(id==='d_gearstor'){
            photos(a,13,1,63);lineOfLights(a,81,21,70,6,4,glows);
            net(a,91,-11,54,17);reel(a,135,53);
        }else if(id==='dorm_bldg'||id==='fl_digshed'||id==='fl_toolshed'){
            const dorm=id==='dorm_bldg';
            for(let j=0;j<28;j++){
                const u=6+F(rand()*(w-16)),v=-30+F(rand()*17);
                a.hl(u,v,3,penumbra).vl(u,v+1,2+rand()*6,'#69273357').px(u+1,v,copper);
            }
            ribs(a,0,41,w,14,fabrics[1]);
            if(dorm){
                lineOfLights(a,4,43,w-8,18,9,glows);
                trough(a,21,84,28,rand,null);trough(a,219,84,25,rand,rose);
                runner(a,127,-20,28,18,fabrics[0]);
            }else{
                lanternRoof(a,17,-26,54,13);
                a.line(101,0,101,27,ink).line(101,27,129,27,ink).vl(129,27,10,ink);
                for(const u of [47,w-43]){lantern(a,u,56);glows.push([u,59]);}
                if(id==='fl_digshed')reel(a,39,86);
            }
        }else if(id==='foreman_bldg'){
            weather(a,6,-27,211,63,rand,true);
            a.line(81,-7,81,17,umber).hl(81,17,37,umber).vl(118,9,9,umber);
            pergola(a,65,16,44,13,fabrics[3]);trough(a,161,29,44,rand);
            ribs(a,0,41,w,11,fabrics[3]);sail(a,114,46,41,8,fabrics[1]);
            for(const u of [105,164]){lantern(a,u,65);glows.push([u,68]);}
        }else if(id==='fl_ministry_post'){
            weather(a,67,-36,139,76,rand,true);
            pergola(a,18,10,29,16,fabrics[2]);reel(a,151,32);
            ribs(a,61,46,157,8,fabrics[3]);sail(a,133,49,46,8,fabrics[2]);
        }else if(id==='fl_trailer'){
            reel(a,65,23);a.line(47,4,47,17,blue).hl(47,17,11,blue).line(140,18,140,39,blue);
            sail(a,82,42,39,9,fabrics[1]);lantern(a,76,61);glows.push([76,64]);
        }else if(id==='fl_guard_booth'){
            sail(a,10,14,49,8,fabrics[2]);a.hl(30,-7,30,glint);
        }else if(id==='c1p_maqam'){
            braid(a,22,56,52,fabrics[2]);trough(a,23,89,11,rand,null);trough(a,61,89,11,rand,null);
        }
    }
    function steps(a,rand){
        // Set back the darker corner of each course, then pick out spalls
        // along the joint where the pale casing meets the exposed core.
        let bottom=186;
        for(let k=0;k<6;k++){
            const w=R(306-172*k/5),h=28-2*k,l=160-(w>>1),r=l+w,y=bottom-h;
            a.poly([[r-40,y],[r-6,y],[r,bottom],[r-32,bottom]],'#693d3445');
            a.poly([[l+6,y],[l+18,y],[l+13,bottom],[l,bottom]],'#ffffd268');
            a.hl(l+7,y-1,w-14,glint).hl(l+6,y,w-12,'#7f453540').r(l+2,bottom-3,w-4,3,'#59353638');
            for(let j=0;j<w/4;j++){
                const u=l+7+rand()*(w-19),v=y+rand()*(h-4);
                a.hl(u,v,1+rand()*4,'#64413752').px(u+1,v+1,dust);
            }
            bottom=y-9;
        }
    }
    function saqqara(a,id,w,d,rand,glows){
        if(id==='c1b_steppyramid'){steps(a,rand);return;}
        if(/mastaba|kagemni/.test(id)){
            weather(a,9,-16,w-18,d-22,rand,true);
            for(let i=0;i<45;i++){
                const x=w-15-F(rand()*37),y=-16+F(rand()*(d-29)),s=F(rand()*5);
                a.r(x+2,y+2,s+3,s+1,shade).r(x,y,s+3,s+2,'#b2916e').hl(x,y,s+3,'#ffedca');
            }
            return;
        }
        if(id.startsWith('c1b_house')){
            const n=+id.slice(-1),p=fabrics[n%4],X=w-39;
            weather(a,5,-33,w-10,57,rand,true);
            if(n%3===1){trough(a,X-1,16,29,rand);trough(a,18,18,19,rand,null);}
            else if(n%3===2){pergola(a,38,-9,36,20,p);trough(a,83,18,24,rand);}
            else {runner(a,16,-9,37,26,p);trough(a,w-31,16,22,rand,null);}
            ribs(a,0,28,w,9,p);
            if(n%2===0)sail(a,8,58,23,5,p);
            if(n===2||n===5)lineOfLights(a,7,32,w-15,8,6,glows);
        }else if(id==='c1b_office'){
            weather(a,5,-35,214,57,rand,true);
            for(const u of [29,53])a.vl(u,-18,13,'#8c7366').hl(u,-6,18,'#8c7366');
            pergola(a,18,-5,57,15,fabrics[1]);trough(a,78,14,27,rand,null);
            lanternRoof(a,128,-6,47,16);
            ribs(a,0,25,w,10,fabrics[1]);
            a.r(95,65,34,31,shade);
            for(const u of [96,125])a.r(u,62,4,34,umber).r(u,62,3,33,bone).vl(u,62,32,milk).hl(u-1,90,6,cedar);
            sail(a,93,56,39,7,fabrics[1]);
            for(const u of [87,137]){lantern(a,u,69);glows.push([u,72]);}
            for(const u of [7,166])trough(a,u,88,49,rand);
        }else if(id==='c1b_cafe'){
            weather(a,5,-32,w-10,70,rand,true);pergola(a,39,-23,84,40,fabrics[2]);
            trough(a,44,27,37,rand);trough(a,122,31,28,rand,null);
            runner(a,11,-6,22,36,fabrics[0]);lineOfLights(a,6,53,w-12,12,4,glows);
            for(const u of [8,116])sail(a,u,36,36,9,fabrics[2]);
        }else if(id==='c1b_bakery'){
            weather(a,5,-18,w-10,70,rand,true);pergola(a,16,-13,49,23,fabrics[3]);
            bread(a,16,25,42);bread(a,67,25,42);
            a.r(85,-11,28,25,shade).r(81,-14,28,25,umber).r(82,-13,26,20,cedar)
                .ell(94,-5,13,11,copper).ell(91,-8,9,7,'#efae6e').hl(88,-14,9,bone)
                .ell(94,3,7,5,umber).r(87,3,15,6,ink).hl(86,9,18,copper);
            sail(a,8,52,w-16,9,fabrics[0]);lantern(a,51,73);glows.push([51,76]);
        }else if(id==='c1b_garage'){
            weather(a,5,-18,w-10,58,rand);lanternRoof(a,48,-13,40,18);net(a,10,19,56,11);reel(a,96,30);
            a.hl(3,42,w-6,honey);lineOfLights(a,5,52,w-10,6,4,glows);
        }else if(id==='c1b_ghafhut'){
            sail(a,35,27,27,10,fabrics[3]);lantern(a,34,49);glows.push([34,52]);
        }else if(id==='c1b_mosque')minaret(a,126,-43,78,rand);
        else if(id==='c1b_kiosk')sail(a,14,-8,36,5,fabrics[1]);
    }
    function minaret(a,w,top,foot,rand){
        weather(a,6,top+6,w-12,foot-top-10,rand,true);
        const mid=w>>1;
        for(const u of [13,w-41]){
            lanternRoof(a,u,top+48,28,16);ribs(a,u-2,top+64,32,7,fabrics[2]);
        }
        for(let i=0;i<3;i++){
            const y=foot-7-i*5,x=mid-17+i*4;
            a.r(x,y,2*(mid-x),5,'#dec28d').hl(x,y,2*(mid-x),milk).hl(x,y+4,2*(mid-x),'#a97d58');
        }
        star(a,mid,foot-11,5,sea);star(a,mid,foot-11,3,honey);star(a,mid,foot-11,2,indigo);
        braid(a,0,foot-4,w,fabrics[2]);
    }
    function keeper(a,old,rand){
        const top=old?-50:-86,foot=old?100:26;
        for(let v=top+4;v<foot;v++){
            const r=R(10+(v-top)*.045);
            a.hl(33-r,v,2,dust).hl(30+r-4,v,4,'#22345045');
            if(rand()<.25)a.hl(35,v,3,penumbra);
            if((v-top)%(old?22:18)===0)a.hl(32-r,v,r*2,shade).hl(32-r,v+1,r*2,dust);
        }
        ribs(a,old?6:3,foot,old?52:58,7,fabrics[old?1:0]);
        a.hl(17,top+2,31,umber).hl(18,top+3,29,copper);
        if(!old)reel(a,50,56);
    }
    function fishStalls(a,w,glows){
        for(const x of [3,w-8]){
            a.r(x,6,5,89,blue).vl(x,6,88,copper).vl(x+2,9,86,cedar);
            for(const y of [8,35,76])a.r(x-1,y,7,3,ink).hl(x,y,5,bone);
        }
        ribs(a,0,4,w,10,fabrics[1]);
        net(a,13,12,48,13);net(a,w-63,8,47,17);
        // Wooden price racks and a string of silver fish in silhouette.
        for(let i=0;i<6;i++){
            const x=65+i*7,y=13+(i%3)*2;
            a.vl(x,6,y-2,ink).ell(x+1,y+7,2,6,blue).ell(x,y+6,2,5,'#76abb2')
                .vl(x-1,y+3,5,foam).px(x,y+3,ink).line(x,y+10,x-2,y+13,foam).line(x,y+10,x+2,y+13,foam);
        }
        for(const x of [14,w-15]){lantern(a,x,39);glows.push([x,42]);}
        a.r(9,61,w-17,2,'#383643');
        for(let x=12;x<w-10;x+=7)a.vl(x,63,4,penumbra);
    }
    function coast(a,e,rand,glows){
        const {id,w}=e;
        if(id==='c1c_flat'||id.startsWith('c1c_house')){
            const n=id==='c1c_flat'?0:+id.slice(9),t=e.spr.oy+19;
            weather(a,4,t+4,w-8,59,rand,n%2===0);
            const p=fabrics[n%3===0?1:n%3===1?2:3];
            if(n%4===0){
                for(const x of [10,80])a.r(x,t+22,2,29,blue).vl(x,t+23,28,copper).hl(x-2,t+51,6,umber);
                net(a,11,t+26,69,17);reel(a,89,t+48);
            }
            else if(n%4===1){pergola(a,16,t+22,45,19,p);trough(a,61,t+47,21,rand);}
            else if(n%4===2){runner(a,8,t+28,40,25,p);trough(a,55,t+46,21,rand,null);}
            else if(n===3||n===7){
                trough(a,10,t+46,32,rand,null);sail(a,52,t+23,29,10,p);
                a.vl(53,t+36,13,umber).vl(78,t+36,13,umber);
            }else{reel(a,19,t+44);net(a,33,t+23,39,12);}
            ribs(a,1,t+67,w-2,10,p);
            if(!n){
                sail(a,65,55,31,6,p);lineOfLights(a,16,34,90,8,3,glows);
                trough(a,18,87,29,rand,null);
            }
        }else if(id==='c1c_mosque')minaret(a,134,-16,82,rand);
        else if(id==='c1c_cafe'||id==='c1c_truckcafe'){
            const road=id==='c1c_truckcafe',p=fabrics[road?3:1];
            weather(a,5,-6,w-10,55,rand,!road);
            if(road){lanternRoof(a,23,-2,62,21);reel(a,110,26);pergola(a,19,24,42,13,p);}
            else{pergola(a,46,-1,69,29,p);trough(a,9,41,28,rand);net(a,12,12,28,13);}
            lineOfLights(a,5,63,w-10,13,4,glows);ribs(a,0,52,w,11,p);
        }else if(id==='c1c_diveshop'){
            weather(a,5,-9,w-10,58,rand,true);reel(a,115,23);
            // Drying rack, heel straps and hanging fins.
            for(const x of [29,102])a.r(x,7,3,28,blue).vl(x,8,25,turq).hl(x-2,33,7,blue);
            a.r(28,7,78,3,blue).hl(29,7,76,foam);
            for(let i=0;i<6;i++){
                const x=38+10*i,y=10+i%2,p=fabrics[i>>1];
                a.r(x,y,6,6,blue).r(x+1,y+1,4,4,p[3]).r(x-1,y+6,8,15,p[0])
                    .r(x,y+7,6,13,p[2]).vl(x+1,y+7,13,p[3]).vl(x+4,y+7,12,p[1]).hl(x,y+19,6,p[1]);
            }
            ribs(a,0,37,w,12,fabrics[1]);sail(a,55,58,34,7,fabrics[1]);
        }else if(id==='c1c_fishmarket')fishStalls(a,w,glows);
        else if(id==='c1c_coastguard'){
            weather(a,4,-5,120,56,rand,true);lanternRoof(a,33,9,55,19);reel(a,104,40);
            ribs(a,0,53,w,10,fabrics[1]);sail(a,45,59,38,6,fabrics[1]);
        }else if(id==='c1c_villa'||id==='c1c_hotel'){
            const hotel=id==='c1c_hotel';
            weather(a,4,-30,216,55,rand,true);
            if(hotel){pergola(a,65,-25,74,19,fabrics[1]);trough(a,16,12,33,rand);trough(a,174,12,34,rand);}
            else{pergola(a,29,-10,81,16,fabrics[1]);net(a,129,-2,48,11);}
            ribs(a,0,28,w,11,fabrics[1]);
            for(const x of [6,166])lineOfLights(a,x,55,52,4,5,glows);
            if(hotel){
                for(const x of [8,40,72,136,168,200])trough(a,x,56,16,rand,rose);
                sail(a,92,57,40,7,fabrics[1]);
            }
        }else if(id==='c1c_fort'){
            weather(a,20,6,184,69,rand,true);
            for(const x of [29,160]){
                a.r(x+4,24,33,32,shade).r(x,20,33,32,'#9b7456').r(x+2,21,29,29,'#e6c18b').r(x+5,24,23,22,'#916647');
                for(let j=0;j<5;j++)a.hl(x+6,25+4*j,21,'#573d3b').hl(x+6,26+4*j,21,'#ba9065');
            }
            a.hl(18,83,188,'#744933').hl(19,84,187,bone);
            for(const x of [18,201])a.vl(x,5,75,shade).vl(x+1,6,74,dust);
        }else if(id==='c1c_lighthouse')keeper(a,false,rand);
        else if(id==='c1c_kiosk')sail(a,9,13,44,6,fabrics[0]);
    }
    function canal(a,e,rand,glows){
        const {id,w}=e;
        if(id.startsWith('c1d_house')){
            const t=e.spr.oy+21,n=+id.slice(9),p=fabrics[n%4],hasGlass=n%2===0&&n%3!==0;
            weather(a,4,t+4,w-8,59,rand);
            if(hasGlass){trough(a,10,t+41,27,rand);reel(a,w-17,t+45);}
            else if(n%3===1)pergola(a,14,t+20,39,23,p);
            else if(n%3===2)runner(a,11,t+26,42,28,p);
            else lanternRoof(a,17,t+27,36,21);
            ribs(a,1,t+67,w-2,8,p);
            if(n%2===1)lineOfLights(a,4,t+70,56,5,6,glows);
        }else if(id.startsWith('c1d_pfvilla')){
            const n=+id.slice(-1);
            for(let i=0;i<10;i++){
                const x=18-i*2;
                for(let u=x+4+i%2*6;u<w-x;u+=12)a.vl(u,i*5,5,shade).vl(u-1,i*5,3,dust);
            }
            if(n%2)lanternRoof(a,19,12,28,17);
            else lanternRoof(a,99,17,26,15);
            ribs(a,2,50,w-4,8,fabrics[3]);
        }else if(id==='c1d_studio'){
            weather(a,5,-29,118,57,rand);
            photos(a,9,-13,107);trough(a,9,20,27,rand);
            ribs(a,0,31,w,10,fabrics[3]);
            lineOfLights(a,7,66,80,7,3,glows);
        }else if(id==='c1d_agent'){
            weather(a,5,-53,150,57,rand);net(a,44,-48,69,13);
            reel(a,23,-12);trough(a,116,-8,33,rand,null);ribs(a,1,8,w-2,10,fabrics[1]);
        }else if(id==='c1d_store'||id==='c1d_sca'||id==='c1d_customs'){
            const sca=id==='c1d_sca',store=id==='c1d_store',t=sca?-38:store?-56:-34,y=t+100,p=fabrics[sca?2:store?1:3];
            weather(a,5,t+5,w-10,90,rand,true);
            const count=store?3:2;
            for(let i=0;i<count;i++){
                const x=R((i+.5)*w/count)-30;
                lanternRoof(a,x,t+42,59,26);
                ribs(a,x-2,t+71,63,6,p);
                for(const u of [x-5,x+59])a.r(u,t+41,4,36,p[1]).vl(u,t+41,34,p[3]);
            }
            if(sca){
                for(const x of [25,w>>1,w-25]){
                    a.r(x-14,-15,28,7,blue).r(x-15,-10,30,4,sea).hl(x-16,-6,32,bone);
                    for(let u=x-12;u<x+14;u+=5)a.r(u,-14,2,6,foam);
                }
                for(const x of [5,232])trough(a,x,46,47,rand);
            }else if(store)pergola(a,87,-44,98,18,p);
            else{reel(a,16,41);reel(a,34,44);net(a,111,-21,57,13);}
            ribs(a,0,y-3,w,9,p);
        }else if(id==='c1d_station'){
            weather(a,5,-13,w-10,58,rand,true);
            // Keep the three original glazed bays unobstructed. Riveted
            // trusses connect the station clock to the sides of the hall.
            for(const x of [14,192]){
                a.r(x,34,50,4,blue).hl(x,34,50,honey);
                for(let j=0;j<6;j++)a.px(x+4+j*8,36,bone);
            }
            for(const x of [68,147]){
                a.hl(x,-8,42,blue).hl(x,-7,42,honey).hl(x,2,42,indigo);
                for(let u=x;u<x+40;u+=10)a.line(u,1,u+5,-6,blue).line(u+5,-6,u+10,1,blue);
            }
            ribs(a,0,47,w,8,fabrics[1]);
            a.r(109,-37,38,61,shade).r(112,-38,32,62,blue).r(114,-36,28,57,indigo)
                .r(116,-10,24,30,sea).hl(114,-10,28,honey).hl(114,21,28,bone);
            for(let x=118;x<141;x+=5)a.vl(x,-8,26,blue).vl(x+1,-8,26,turq);
            a.ell(128,-23,12,12,copper).ell(128,-23,11,11,blue).ell(128,-23,10,10,bone);
            for(let i=0;i<12;i++)a.px(128+R(9*cos(i*Math.PI/6)),-23+R(9*sin(i*Math.PI/6)),ink);
            ribs(a,109,-41,38,7,fabrics[1]);
        }else if(id==='c1d_hotel'){
            lineOfLights(a,65,-52,161,17,10,glows);ribs(a,0,16,w,9,fabrics[2]);
            for(const x of [7,w-14])a.r(x,23,5,74,shade).vl(x,26,71,glint);
        }else if(id==='c1d_cafe'){
            pergola(a,39,-27,44,19,fabrics[2]);lineOfLights(a,2,28,w-4,13,6,glows);
        }else if(id==='c1d_fishmarket')fishStalls(a,w,glows);
        else if(id==='c1d_mosque')minaret(a,168,-22,78,rand);
        else if(id==='c1d_lighthouse')keeper(a,true,rand);
        else if(id==='c1d_church'){
            for(let y=-28;y<63;y+=5){
                a.hl(31,y,159,penumbra).hl(31,y+1,159,dust);
                for(let x=35;x<188;x+=12)a.vl(x,y,5,penumbra);
            }
            for(const x of [50,141])lanternRoof(a,x,11,29,21);
            ribs(a,30,65,162,9,fabrics[3]);
            for(const x of [92,129]){lantern(a,x,104);glows.push([x,107]);}
        }else if(id==='c1d_barbershop'){
            weather(a,5,-29,54,57,rand,true);lanternRoof(a,13,-14,34,17);sail(a,6,61,48,7,fabrics[0]);
        }else if(id==='c1d_kiosk')sail(a,8,13,46,6,fabrics[1]);
        else if(id==='c1d_gatehut'||id==='c1d_termoffice'){
            ribs(a,6,28,w-12,9,fabrics[1]);
            for(const x of [11,w-12]){lantern(a,x,42);glows.push([x,45]);}
        }
    }
    // Keep only small, visible, immutable overlays. Atmosphere.prop cuts
    // the same opening around a passing character as for the parent sprite.
    function elevation(e){
        const {id,spr,w,d}=e;
        const [c,g]=mk(spr.c.width,spr.c.height),a=pa(g),rand=rng('workshop/'+id),glows=[];
        g.translate(-spr.ox,-spr.oy);
        if(id.startsWith('c1b_'))saqqara(a,id,w,d,rand,glows);
        else if(id.startsWith('c1c_'))coast(a,e,rand,glows);
        else if(id.startsWith('c1d_'))canal(a,e,rand,glows);
        else plateau(a,id,w,rand,glows);
        return {c,glows};
    }
    function halo(a,x,y,r){
        a.ell(x,y,r,r,'#ffaa4419').ell(x,y,R(r*.6),R(r*.6),'#ffb33a36')
            .ell(x,y,2,2,'#ffbf6865').r(x-1,y-1,3,3,honey).px(x,y,milk);
    }
    function facade(g,e,cx,cy){
        if(!entries.has(e)&&!landmarks.has(e.id))return;
        if(!elevations.has(e))elevations.set(e,elevation(e));
        const {c,glows}=elevations.get(e);
        const giza=Game.player.bg==='archaeologist';
        const x=R(e.x-cx),y=R(e.y-cy);
        if(giza)g.drawImage(c,x+e.spr.ox,y+e.spr.oy);
        else Atmosphere.prop(g,c,e,cx,cy);
        if(e.id==='c1d_station'){
            const a=pa(g),u=x+128,v=y-23,h=Game.story?storyHour():Game.hour;
            for(const [angle,l] of [[h*Math.PI/6,5],[h*2*Math.PI,8]])
                a.line(u,v,u+R(l*sin(angle)),v-R(l*cos(angle)),ink);
            a.px(u,v,rose);
        }
        if(!night()||!DepthFX.level()||giza&&GizaNight.offline(Game.map))return;
        const a=pa(g),t=tick();
        for(const [u,v] of glows)halo(a,x+u,y+v,7+R(sin(u+2*t)));
        if(e.id==='c1c_lighthouse')halo(a,x+32,y-101,14+R(4*sin(t*1.8)));
    }
    function threshold(a,d){
        const x=R(d.x+d.w/2),y=R(d.y+8);
        // Dust catches in flagstone joints. No new marker, sign or step.
        const seaTown=Game.player.bg==='fixer',port=Game.player.bg==='journalist';
        const camp=Game.player.bg==='archaeologist';
        if(d.to==='INT_STEPPYR'||d.to==='INT_HANA')return;
        for(let j=0;j<2;j++){
            const v=y+j*5;
            a.r(x-16,v,32,5,shade).hl(x-16,v,32,glint).hl(x-15,v+1,30,dust);
            for(let i=x-12+j*4;i<x+15;i+=10)a.vl(i,v,4,shade);
        }
        if(port||seaTown)a.hl(x-15,y+6,30,'#2352736b');
        if(camp)a.hl(x-15,y+7,30,'#713c2a7c');
    }
    function pavingTile(tile,i){
        const key=tile*16+i;
        if(paving.has(key))return paving.get(key);
        const [c,g]=mk(32,32),a=pa(g),r=rng('streets/'+key);
        if(tile===T.FIELD){
            for(let j=0;j<4;j++){
                const y=j*8;
                a.hl(0,y,32,shade).hl(0,y+1,32,penumbra).hl(0,y+5,32,'#ddee5c38');
                for(let x=2;x<32;x+=5){
                    const v=y+3+R(2*r());
                    if(r()>.15)a.hl(x-2,v,4,'#23583e99').line(x,v,x-2,v-2,'#668b47').line(x,v,x+1,v-3,'#b1be55').px(x+2,v-2,'#e4d46f');
                }
            }
        }else{
            const slab=[T.YARD,T.PAVE,T.QUAY,T.STONE,T.LOT].includes(tile);
            if(slab)for(let j=0;j<2;j++){
                const y=j*16;
                a.hl(0,y,32,'#41394a22').hl(0,y+1,32,'#fffde12a').vl(7+j*16,y,16,'#39273721');
            }
            for(let j=0;j<16;j++){
                const x=F(r()*29),y=F(r()*31);
                a.hl(x,y,1+F(r()*3),j%3?'#39273823':'#fff7db45');
                if(!slab&&j%3===1)a.px(x,y+1,dust);
            }
        }
        paving.set(key,c);return c;
    }
    // Keep a single, bounded sheet around the camera. A stationary view
    // draws the whole pavement once. Verify the visible tiles each frame
    // so a changed road or yard never leaves an old patch behind.
    let streetSheet;
    const paved=new Set([T.FIELD,T.PATH,T.ROAD,T.YARD,T.STONE,T.PAVE,T.QUAY,T.LOT]);
    function street(g,cx,cy){
        const {get}=Game.camp;
        const left=F(cx/32),top=F(cy/32),right=Math.ceil((cx+g.canvas.width)/32),bottom=Math.ceil((cy+g.canvas.height)/32);
        let cache=streetSheet;
        if(!cache||cache.get!==get||left<cache.left||top<cache.top||right>cache.right||bottom>cache.bottom){
            const cols=right-left+8,rows=bottom-top+8;
            const [img,b]=mk(cols*32,rows*32);
            cache=streetSheet={get,left:left-4,top:top-4,right:right+4,bottom:bottom+4,cols,img,b,tiles:new Array(cols*rows)};
        }
        const {img,b,tiles,cols}=cache;
        let l=cols,r=0,topRow=cache.bottom-cache.top,baseRow=0;
        for(let j=top;j<bottom;j++)for(let i=left;i<right;i++){
            const t=get(i,j),u=i-cache.left,v=j-cache.top,index=v*cols+u;
            const covered=paved.has(t);
            if(covered){l=min(l,u);r=max(r,u+1);topRow=min(topRow,v);baseRow=max(baseRow,v+1);}
            if(tiles[index]===t)continue;
            if(paved.has(tiles[index]))b.clearRect(32*u,32*v,32,32);
            if(covered)b.drawImage(pavingTile(t,(i*13+j*7)&7),32*u,32*v);
            tiles[index]=t;
        }
        if(!r)return;
        const w=(r-l)*32,h=(baseRow-topRow)*32;
        g.drawImage(img,l*32,topRow*32,w,h,(cache.left+l)*32-cx,(cache.top+topRow)*32-cy,w,h);
    }
    function ground(g,m,cx,cy){
        if(!m.outdoor){inside(g,m,cx,cy);return;}
        if(Game.player.bg!=='archaeologist')street(g,cx,cy);
        const a=pa(g);
        for(const d of m.doors){
            if(!d.b||d.b.gone)continue;
            if(!entries.has(d.b))entries.add(d.b);
            if(d.x<cx-40||d.x>cx+g.canvas.width||d.y<cy-20||d.y>cy+g.canvas.height)continue;
            threshold(a,{x:d.x-cx,y:d.y-cy,w:d.w,to:d.to});
        }
    }
    // Rooms use the same material families as the building above them.
    // The exit strip and all wall objects keep their existing pixels.
    const frames=[
        [ink,'#67404a','#ab6450','#e5a672',bone],
        ['#1a2438','#2a4355','#3b7082','#75ada7',foam],
        ['#192635','#355457','#517963','#8caf75','#efd99b'],
        ['#272237','#54374f','#94534b','#ca7860','#ffd695']
    ];
    function margin(a,w,h,pad,rand,kind){
        const water=kind==='water',port=kind==='port',rock=kind==='rock';
        a.r(-pad,-pad,w+2*pad,h+2*pad,water?'#101e32':rock?'#15141e':port?'#17192b':'#1f1a2b');
        const tints=water?['#203650','#31617a','#131b32']:port?['#272b43','#363957','#161729']:['#302639','#3f3040','#171424'];
        for(let i=0;i<700;i++){
            const x=F(rand()*(w+2*pad))-pad,y=F(rand()*(h+2*pad))-pad;
            if(x>-10&&x<w+10&&y>-10&&y<h+10)continue;
            if(water){
                const k=3+F(rand()*25);
                a.hl(x,y,k,tints[0]).hl(x+3,y+1,k>>1,tints[1]).hl(x-6,y+4,k>>1,tints[2]);
            }else if(port){
                a.hl(x,y,1+rand()*6,tints[0]).px(x,y+1,tints[1]);
            }else{
                const r=1+F(rand()*3);
                a.ell(x,y+1,r,1,tints[2]).hl(x-r,y-1,r+1,tints[0]).px(x-r,y-1,tints[1]);
            }
        }
        if(port)for(let y=-pad;y<h+pad;y+=17){
            a.hl(-pad,y,w+2*pad,tints[2]).hl(-pad,y+1,w+2*pad,tints[0]);
            for(let x=-pad+abs(y%2)*17;x<w+pad;x+=34)a.vl(x,y,16,tints[2]);
        }
        if(!rock&&!water)for(const s of [-1,1]){
            // Date palm silhouette on the far side of the room cutaway.
            const x=s<0?-41:w+43,y=s<0?34:h-62;
            for(let j=0;j<8;j++){
                const v=j*2*Math.PI/8,dx=R(60*cos(v)),dy=R(52*sin(v));
                for(let i=0;i<18;i++){
                    const u=x+R(i*dx/18),z=y+R(i*dy/18)-R(8*sin(i*.18)),l=R(13*sin(.1+i*.17));
                    a.line(u,z,u+R(l*cos(v+1.3)),z+R(l*sin(v+1.3))+4,'#0e101ecf')
                        .line(u,z,u+R(l*cos(v-1.3)),z+R(l*sin(v-1.3))+4,'#0e101ecf');
                }
                a.line(x,y,x+dx,y+dy,'#121323');
            }
        }
        a.r(-10,-5,w+24,h+21,'#08091285').r(-4,-3,w+10,h+11,'#090916');
        a.g.clearRect(0,0,w,h);
    }
    function beams(a,w,h,p){
        const mid=w>>1;
        for(const u of [0,w-8]){
            a.r(u,0,8,h,p[0]).r(u+1,1,6,h-2,p[1]).vl(u+2,2,h-4,p[3]).vl(u+3,2,h-4,p[2]);
            for(let y=11;y<h-12;y+=17)a.r(u+2,y,4,2,p[0]).px(u+3,y,p[4]);
            for(let y=50;y<h-11;y+=54){
                a.r(u-2,y,12,8,p[0]).r(u-1,y+1,10,5,p[2]).hl(u-1,y+1,10,p[3]).r(u+2,y+2,4,3,p[1]).px(u+3,y+2,p[4]);
            }
        }
        for(const y of [0,h-8]){
            for(const [x,l] of y===0?[[0,w]]:[[0,mid-22],[mid+22,mid-22]]){
                a.r(x,y,l,8,p[0]).r(x+1,y+1,l-2,5,p[1]).hl(x+1,y+1,l-2,p[3]).hl(x+1,y+2,l-2,p[2]);
                for(let i=x+15;i<x+l-5;i+=21)a.r(i,y,3,7,p[0]).vl(i+1,y+1,5,p[2]).px(i+1,y+1,p[4]);
                for(const u of [x+3,x+l-5]){star(a,u,y+3,5,p[0]);star(a,u,y+3,3,p[3]);star(a,u,y+3,2,p[1]);a.px(u,y+3,p[4]);}
            }
        }
        a.vl(mid-22,h-8,8,p[3]).vl(mid+21,h-8,8,p[3]);
        a.r(8,8,w-16,3,penumbra).hl(8,8,w-16,shade);
    }
    function border(a,w,h,p,stone){
        const x0=15,x1=w-16,y0=62,y1=h-16;
        for(const u of [x0,x1]){
            a.vl(u-3,y0,y1-y0,p[1]).r(u-2,y0,5,y1-y0,p[2]).vl(u+3,y0,y1-y0,p[1]);
            for(let y=y0+8;y<y1;y+=10){
                star(a,u,y,2,p[1]);a.px(u,y,p[4]).px(u,y-4,p[3]);
            }
        }
        for(const y of [y0,y1]){
            for(const [x,l] of y===y1?[[x0,(w>>1)-x0-23],[(w>>1)+23,x1-(w>>1)-23]]:[[x0,w-30]]){
                a.hl(x,y-3,l,p[1]).r(x,y-2,l,5,p[2]).hl(x,y+3,l,p[1]);
                for(let i=x+6;i<x+l;i+=10){star(a,i,y,2,p[1]);a.px(i,y,p[4]).px(i-4,y,p[3]);}
            }
            for(const x of [x0,x1]){
                star(a,x,y,6,p[0]);star(a,x,y,5,p[3]);star(a,x,y,4,p[1]);star(a,x,y,2,p[4]);
                if(stone){
                    const s=x===x0?1:-1,t=y===y0?1:-1;
                    a.poly([[x+4*s,y+4*t],[x+27*s,y+4*t],[x+4*s,y+27*t]],p[1]);
                    a.line(x+7*s,y+20*t,x+20*s,y+7*t,p[3]);star(a,x+9*s,y+9*t,2,p[4]);
                }
            }
        }
    }
    function rosette(a,x,y,r,p,offset=0){
        a.ell(x,y,r,r,p[1]).ell(x,y,r-1,r-1,p[4]).ell(x,y,r-3,r-3,p[1]).ell(x,y,r-5,r-5,p[2]);
        for(let j=0;j<8;j++){
            const t=(j+offset)*Math.PI*.25,dx=R((r-7)*cos(t)),dy=R((r-7)*sin(t));
            const k=R(r*.16);
            a.poly([[x,y],[x+R(dx*.5-dy*.23),y+R(dy*.5+dx*.23)],[x+dx,y+dy],[x+R(dx*.5+dy*.23),y+R(dy*.5-dx*.23)]],j%2?p[1]:p[4]);
            a.line(x,y,x+dx,y+dy,j%2?p[3]:p[2]);
            star(a,x+R(.79*dx),y+R(.79*dy),max(1,k>>1),p[3]);
        }
        star(a,x,y,5,p[0]);star(a,x,y,4,p[3]);star(a,x,y,2,p[4]);
    }
    function tileFloor(a,w,h,p,rand,key,style){
        const metal=style==='tin'||style==='steel',plank=style==='planks'||style==='deck',stone=style==='maqam'||style==='villa';
        const chef=key==='INT_BAKERY'||key.startsWith('INT_CAFE');
        const base=metal?'#34526915':chef?'#ba6e3c32':plank?'#793a171a':stone?'#9c6f480e':'#66495511';
        a.r(8,56,w-16,h-64,base);
        const bh=metal?24:plank?9:chef?16:32,bw=plank?72:metal?48:chef?16:32;
        for(let y=56,j=0;y<h-8;y+=bh,j++){
            a.hl(8,y,w-16,'#37253a3f').hl(8,y+1,w-16,'#ffedc542');
            for(let x=plank?8+(j%2)*36:0;x<w-8;x+=bw){
                const end=min(x+bw,w-8),start=max(x,8),len=end-start,H=min(h-8-y,bh);
                if(len<3)continue;
                a.r(start,y,len,H,rand()>.52?'#2713330b':'#fffadf14').vl(start,y,H,'#231b332b');
                if(plank){
                    a.hl(start+2,y+3,rand()*(len-3),penumbra).hl(start+2,y+6,rand()*(len-3),dust).px(start+2,y+3,umber);
                }else if(metal){
                    a.px(start+3,y+3,shade).px(end-3,y+3,shade).px(start+3,y+4,glint).px(end-3,y+4,glint);
                }else if(chef){
                    if((j+F(x/bw))%2===0)a.r(start+1,y+2,len-2,H-3,'#8c474b28');
                    a.r(start,y,2,2,p[2]).px(start,y,p[4]);
                }else if(start>15&&y>60){
                    star(a,start,y,2,stone?p[2]:'#61455355');a.px(start,y,stone?p[4]:dust);
                }
            }
        }
        for(let i=0;i<w*h/340;i++){
            const x=20+F(rand()*(w-45)),y=66+F(rand()*(h-94));
            a.hl(x,y,2+rand()*4,rand()>.5?penumbra:dust);
        }
        border(a,w,h,p,stone);
        for(let i=0;i<7;i++){
            a.r(8,56+i*2,w-16,2,'#30203d'+['42','38','2a','20','16','10','09'][i]);
            a.r(8+i*2,56,2,h-64,'#28162712').r(w-10-i*2,56,2,h-64,'#28162710');
        }
        if(!['INT_MOSQUE1D','INT_MOSQUE1C','INT_MOSQUE','INT_CHURCH1D'].includes(key))
            a.r(8,52,w-16,4,p[1]).hl(8,52,w-16,p[3]).hl(8,55,w-16,p[0]);
    }
    function seaView(a,x,y,w,p,land,rand){
        a.r(x+2,y+3,w,28,shade).r(x,y,w,28,p[0]).r(x+1,y+1,w-2,26,p[2]).r(x+3,y+3,w-6,20,'#91c7cb')
            .r(x+3,y+12,w-6,11,land?'#eac074':'#40899e').hl(x+3,y+12,w-6,milk);
        for(let i=0;i<16;i++)a.hl(x+3+rand()*(w-11),y+14+rand()*8,2+rand()*3,dust);
        a.ell(x+w-13,y+8,3,3,bone);
        if(land){
            for(let j=0;j<3;j++)a.poly([[x+3+j*9,y+16],[x+11+j*9,y+6+j],[x+19+j*9,y+16]],j%2?'#ac7958':'#c28b55');
        }else{
            a.hl(x+9,y+17,15,ink).hl(x+12,y+18,11,blue).vl(x+16,y+6,12,umber)
                .poly([[x+6,y+14],[x+16,y+6],[x+15,y+15]],milk);
        }
        for(const u of [x+1,x+(w>>1),x+w-4])a.r(u,y+1,2,26,p[1]).vl(u,y+2,24,p[3]);
        a.r(x-2,y+24,w+4,5,p[0]).hl(x-1,y+24,w+2,p[4]).hl(x-1,y+25,w+2,p[2]);
        for(const u of [x-6,x+w]){
            a.r(u,y+1,6,22,p[1]);for(let v=y+2;v<y+22;v+=3)a.hl(u+1,v,4,p[3]);
        }
    }
    function shelf(a,x,y,w,p,rand){
        a.r(x+3,y+2,w,4,shade).r(x,y,w,4,p[0]).hl(x,y,w,p[3]).hl(x,y+1,w,p[2]);
        for(let u=x+4;u<x+w-6;u+=7){
            const h=R(rand()*7)+4;
            a.r(u,y-h,5,h,p[0]).r(u+1,y-h+1,3,h-2,[sea,cedar,rose,p[2],p[4]][F(rand()*5)])
                .hl(u,y-h,5,p[3]).hl(u+1,y-h+2,3,milk).hl(u+1,y-3,3,honey);
        }
    }
    // The shafts, sealed galleries and chambers stay dark. Use shallow
    // incision and eroded stone instead of luminous decoration or symbols.
    function gallery(a,w,h,rand){
        for(const x of [9,w-16]){
            for(let v=56;v<h-12;v+=15){
                a.r(x,v,7,14,'#30233358').hl(x,v,7,'#e2bd8e4d').vl(x,v+1,13,'#cca9823a');
                a.hl(x+1,v+10,5,'#24162272');
            }
        }
        for(let i=0;i<100;i++){
            const x=(i%2?w-41:16)+F(rand()*20),v=64+rand()*(h-90);
            a.hl(x,v,1+rand()*5,'#261a2345').hl(x,v-1,2,'#fdd18a40');
        }
    }
    function saqqaraStone(a,key,w,h,rand){
        if(key==='INT_STEPPYR'){
            // The blue faience and timber walkway belong to the shaft in
            // the original room. Leave the chamber and the look point open.
            for(const x of [16,w-96]){
                for(let j=0;j<5;j++)for(let i=0;i<10;i++){
                    const u=x+2+i*8,v=10+j*8;
                    a.hl(u,v,5,foam).vl(u,v,5,turq).px(u+2,v+1,milk).hl(u,v+5,6,blue);
                }
            }
            for(const x of [120,300]){
                for(let y=72;y<204;y+=6){
                    a.r(x,y,28,6,umber).r(x,y,27,5,'#ac7746').hl(x,y,27,bone)
                        .hl(x+4,y+2,6+rand()*15,'#76403285').px(x+2,y+1,ink).px(x+24,y+1,ink);
                }
            }
            for(const x of [148,295]){
                a.r(x,72,5,130,ink).vl(x,72,130,honey).vl(x+1,72,130,copper);
                for(let y=72;y<204;y+=19)a.r(x-1,y,7,5,umber).hl(x-1,y,7,bone).px(x+1,y+1,milk);
            }
            for(let i=0;i<4;i++){
                const x=154+i*8,y=86+i*6;
                a.vl(x,y,110-12*i,'#7883974d').hl(x,y,140-16*i,'#8780925b');
            }
            for(const x of [40,w-40])for(const y of [76,h-50]){
                a.ell(x,y+2,8,3,shade).ell(x,y,6,3,umber).ell(x,y-1,4,2,honey)
                    .r(x-2,y-6,5,5,bone).r(x-1,y-6,3,5,milk).hl(x-3,y-7,7,copper);
                for(let i=0;i<25;i++){
                    const u=x+R(rand()*40-20),v=y+R(rand()*36-18);
                    a.hl(u,v,1+rand()*3,shade).px(u,v-1,glint);
                }
            }
        }else if(key==='INT_SERAPEUM'){
            for(const x of [12,158,318,478,638]){
                const span=x===12?24:x===638?30:36;
                for(const y of [153,252]){
                    a.r(x,y,span,6,umber).hl(x,y,span,bone).hl(x,y+1,span,copper);
                    for(let i=1;i<span;i+=6)a.r(x+i,y+3,3,2,'#c99d6f');
                }
            }
            for(const y of [171,243]){
                a.hl(10,y,w-172,'#987352').hl(10,y+1,w-172,'#ddc28a');
                for(let x=18;x<w-165;x+=16)a.hl(x,y+3,9,'#9c795a').hl(x,y+4,9,'#ecdda8');
            }
        }else if(key==='INT_SER26'){
            // The work stops abruptly here. Wedge sockets remain in the
            // rough chamber. No decoration that might suggest a new find.
            for(const x of [31,w-92])for(let j=0;j<36;j++){
                const u=x+R(rand()*49),v=75+R(rand()*98),s=2+F(rand()*7);
                a.r(u,v,s,3,'#6748367d').hl(u,v,s,'#e0c49e7a').hl(u+2,v+3,s,'#3c272872');
            }
        }
    }
    function seaDeck(a,w,h,wood,rand){
        // Playable at night only, under the game's original torch mask.
        // Keep the wheelhouse, boarding points and all cargo unobscured.
        const c=wood?'#c39862':'#89a8b7',edge=wood?umber:indigo;
        if(wood){
            for(let i=0;i<38;i++){
                const y=F(rand()*48)+4,u=R(w*.58+(rand()-.5)*(y+12));
                a.hl(u,y,1+rand()*12,i%3?foam:'#66a2b6');
            }
            a.r(9,51,w-18,5,umber).hl(10,51,w-20,bone).hl(10,52,w-20,copper);
        }else{
            for(let x=18;x<w-110;x+=22){
                const n=4+rand()*14;
                a.vl(x,22,n,'#98433672').vl(x+1,22,n-3,'#da815775').px(x,21,blue).px(x+1,21,milk);
            }
        }
        for(const x of [8,w-15]){
            a.r(x,56,7,h-62,edge).vl(x+1,56,h-63,c).vl(x+4,56,h-63,ink);
            for(let y=60;y<h-11;y+=14)a.r(x,y,7,4,ink).hl(x,y,7,c).px(x+2,y+1,bone);
        }
        for(const x of [15,(w>>1)+28]){
            a.r(x,h-14,(w>>1)-43,6,edge).hl(x,h-14,(w>>1)-43,c);
        }
        for(let y=62;y<h-23;y+=wood?11:26){
            for(let x=20;x<w-23;x+=wood?63:26){
                a.px(x,y,ink).px(x+1,y,c);
                if(wood)a.hl(x+3,y,4+rand()*24,'#dfab7b58');
                else a.hl(x+3,y,16,penumbra).hl(x+3,y+1,16,dust);
            }
        }
    }
    function campRoom(a,key,w,h,rand){
        // Keep Giza's existing bespoke frame, woven floors and shadow cues.
        // Impressions and fringes lie under all of the original furniture.
        const X=w>>1;
        if(key==='INT_TENT'||key==='INT_HANA'){
            const home=key==='INT_TENT',p=fabrics[home?1:0];
            const left=home?106:80,right=w-left;
            for(const x of [left,right]){
                const side=x<X?-1:1;
                for(let y=home?96:119;y<(home?215:196);y+=4){
                    a.hl(x+(side<0?-5:0),y,6,'#d5945e').hl(x+(side<0?-4:0),y+1,4,'#723841');
                    if(y%12<=4)a.px(x+side*6,y,bone);
                }
            }
            braid(a,17,h-23,55,p);braid(a,w-72,h-23,55,p);
            if(home){
                // The camp director's worn strip of indigo canvas.
                runner(a,136,64,43,20,p);
                a.hl(144,72,23,milk).hl(146,73,22,cedar).hl(147,75,21,bone).vl(161,72,4,umber);
                // The brass corner weights spread the large indigo cloth.
                for(const u of [112,303])for(const v of [100,209]){
                    star(a,u,v,5,ink);star(a,u,v,4,honey);star(a,u,v,3,wine);star(a,u,v,1,bone);
                }
            }else{
                // Lines of fresh repair stitches along the foot of the cot.
                for(let u=258;u<291;u+=3)a.px(u,170,bone).px(u+1,171,copper);
            }
        }else if(key==='INT_MESS'){
            for(const u of [45,309])braid(a,u,182,29,fabrics[0]);
            for(let x=85;x<305;x+=35)a.ell(x,175,6,2,'#57343562').ell(x,174,6,2,'#ffcc8e66');
        }else if(key==='INT_DORM'){
            // A loose border down the long central aisle.
            for(let u=69;u<468;u+=5){
                const n=1+F(rand()*3);
                a.vl(u,168,n,'#8a5137').vl(u+1,168,n,bone);
            }
            for(const x of [74,458])braid(a,x,104,28,fabrics[1]);
        }else if(key==='INT_FOREMAN'||key==='INT_MINPOST'){
            for(const x of [41,w-41])rosette(a,x,h-45,14,frames[1]);
        }else if(key==='INT_INFIRMARY'||key==='INT_TRAILER'){
            for(const x of [18,w-63])braid(a,x,h-23,45,fabrics[1]);
        }else if(key==='INT_DARKROOM'){
            // A short strip of negatives to dry above the enamel trays.
            a.r(252,40,42,6,ink);
            for(let x=254;x<292;x+=7)a.r(x,41,5,4,'#783a42').px(x,40,bone).px(x,45,bone);
        }else if(key==='INT_MAQAM'){
            for(const x of [45,w-45])rosette(a,x,h-39,11,frames[2]);
        }else{
            for(const x of [16,w-62])braid(a,x,h-24,46,fabrics[3]);
        }
        // A pair of sand-scuffed boot marks, kept clear of the exit mat.
        for(let i=0;i<16;i++){
            const x=X+F(rand()*36)-18,y=h-27-F(rand()*18);
            a.hl(x,y,rand()*4+1,'#e3be794d');
        }
    }
    function rooms(a,key,w,h,rand,p){
        const X=w>>1;
        if(key==='INT_INSPECTORATE'){
            // The filing run behind the desk, with brass index pulls.
            for(let i=0;i<5;i++){
                const x=150+i*7;
                a.r(x,25,7,17,blue).r(x+1,26,5,15,i%2?indigo:sea).hl(x+2,28,3,bone).hl(x+2,35,3,honey);
            }
            a.r(146,42,44,4,umber).hl(146,42,44,bone);
            runner(a,155,h-62,106,26,fabrics[1]);
        }else if(key==='INT_BAKERY'){
            seaView(a,25,15,60,frames[0],true,rand);
            shelf(a,214,43,75,frames[0],rand);bread(a,220,16,62);
            a.r(120,43,80,5,shade).hl(124,41,72,copper);
            runner(a,112,143,96,28,fabrics[0]);
            for(let i=0;i<75;i++){
                const x=F(rand()*67)+25,y=126+F(rand()*23);
                a.hl(x,y,1+rand()*3,'#fff7dba0');
            }
        }else if(key.startsWith('INT_HOUSE')&&!key.includes('_1D')){
            const land=!key.startsWith('INT_HOUSE1C');
            const n=+key.slice(land?'INT_HOUSE'.length:'INT_HOUSE1C'.length)||1;
            seaView(a,91,15,57,p,land,rand);
            if(n%2)shelf(a,170,38,64,p,rand);else photos(a,160,21,71);
            if(n%3===0)runner(a,90,h-66,72,26,fabrics[n%4]);
            else rosette(a,68+(n%2)*173,h-59,18,p,n%2*.5);
        }else if(key==='INT_FLAT1C'){
            seaView(a,32,13,48,p,false,rand);net(a,154,16,58,20);shelf(a,263,41,39,p,rand);
            runner(a,102,h-61,116,25,fabrics[1]);
        }else if(key==='INT_DIVESHOP'||key==='INT_FISHMKT'||key==='INT_MARKET1D'){
            if(key!=='INT_MARKET1D')net(a,172,16,63,21);
            for(const x of [62,w-115])a.r(x,h-64,53,17,'#14567537').hl(x,h-64,53,'#d3eace4f');
            runner(a,X-60,h-70,120,28,fabrics[1]);
        }else if(key==='INT_STUDIO'){
            photos(a,108,37,88);
            // Old light stands have left their outlines on the parquet.
            for(const x of [27,121]){
                a.ell(x,108,15,5,'#34273832').ell(x,108,12,4,'#ffe0ad47');
                for(let j=0;j<4;j++)a.hl(x-11+j*6,114,3,'#7043455a');
            }
            runner(a,173,93,100,54,fabrics[3]);
        }else if(['INT_HOTEL','INT_HOTEL1D','INT_SCA1D','INT_STATION1D','INT_CUSTOMS1D','INT_CHURCH1D'].includes(key)){
            for(const x of [X-88,X+88])rosette(a,x,h-58,18,p);
            if(key==='INT_HOTEL'||key==='INT_STATION1D')runner(a,X-45,h-62,90,27,fabrics[key==='INT_HOTEL'?1:3]);
        }else if(key.startsWith('INT_CAFE')||key==='INT_TRUCKCAFE'){
            if(key==='INT_CAFE')shelf(a,91,43,62,p,rand);
            else if(key!=='INT_CAFE1D')shelf(a,w-106,41,67,p,rand);
            for(const x of [X-95,X+95])rosette(a,x,h-48,14,p,.5);
        }else if(key==='INT_GARAGE'||key==='INT_GHAFHUT'||key.includes('KIOSK')){
            if(key==='INT_GARAGE')shelf(a,210,42,72,p,rand);
            runner(a,X-34,h-53,68,20,fabrics[3]);
        }else if(key.startsWith('INT_LIGHTHOUSE')||key==='INT_FORT'||key==='INT_AGENT1D'){
            rosette(a,X,h-68,25,p);
        }else if(key==='INT_FERRY1D'||key==='INT_CONTAINER1D'){
            for(let x=24;x<w-28;x+=48){
                a.hl(x,71,21,penumbra).hl(x,72,21,dust);
                for(let i=0;i<3;i++)a.line(x+i*6,h-24,x+4+i*6,h-30,'#d0a35e74');
            }
        }else if(key.includes('HOUSE')||key.includes('VILLA')){
            const left=rand()<.5;
            rosette(a,left?53:w-53,h-53,16,p,.5);
        }else if(!key.includes('MOSQUE')){
            for(const x of [X-73,X+73])rosette(a,x,h-47,13,p);
        }
    }
    function roomLayer(m){
        const {pw:w,ph:h,key}=m,style=ROOMS[key].style,rand=rng('framing/'+key);
        const bg=Game.player.bg,giza=bg==='archaeologist',coast=bg==='fixer',port=bg==='journalist';
        const pad=giza?0:160;
        const [c,g]=mk(w+pad*2,h+pad*2),a=pa(g);
        g.translate(pad,pad);
        const cabin=['INT_DHOW','INT_SHIP','INT_FERRY1D'].includes(key);
        const kind=cabin?'water':m.dark?'rock':coast?'water':port?'port':'sand';
        const index=key.includes('HOUSE')||key.includes('VILLA')?F(rand()*4):
            key.includes('MOSQUE')?2:coast||key.includes('STATION')||key==='INT_INSPECTORATE'?1:port?3:0;
        const p=frames[index];
        if(!giza)margin(a,w,h,pad,rand,kind);
        if(m.dark&&cabin)seaDeck(a,w,h,style==='deck',rand);
        else if(m.dark){
            gallery(a,w,h,rand);
            if(!giza)saqqaraStone(a,key,w,h,rand);
        }
        else if(giza)campRoom(a,key,w,h,rand);
        else {
            tileFloor(a,w,h,p,rand,key,style);
            rooms(a,key,w,h,rand,p);
            beams(a,w,h,p);
        }
        return {c,pad};
    }
    function inside(g,m,cx,cy){
        if(!ROOMS[m.key])return;
        if(!floors.has(m))floors.set(m,roomLayer(m));
        const {c,pad}=floors.get(m);
        g.drawImage(c,-cx-pad,-cy-pad);
        if(m.dark||m.key==='INT_DARKROOM'||m.key==='INT_CONTAINER1D'||!DepthFX.level())return;
        if(Game.player.bg==='archaeologist'&&GizaNight.offline(m))return;
        const a=pa(g),w=m.pw,h=m.ph,t=tick(),late=night();
        // Tiny caustics on the floor by the doors and two side lamps.
        // Draw before furniture and actors so nothing crosses a face.
        if(late){
            a.r(8-cx,8-cy,w-16,h-16,'#1a255522');
            for(const x of [6,w-7])halo(a,x-cx,55-cy,12+R(sin(t+x)));
        }else{
            const dx=R((Game.hour-12)*4);
            for(let j=0;j<4;j++){
                const x=(w>>1)-18-cx+j*10,y=h-23-cy;
                a.poly([[x,y],[x+7,y],[x+dx+10,y-39],[x+dx-2,y-39]],'#fff9cf14');
            }
            for(let j=0;j<9;j++){
                const x=R((w>>1)-cx+sin(j*7+t*.4)*18+dx*.5),y=R(h-cy-40+cos(t*.6+j*13)*16);
                a.px(x,y,'#fff5c595');
            }
        }
    }
    return {ground,facade};
})();
