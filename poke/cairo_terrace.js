// Private upper storeys and courtyard walls. Only the public landmarks have
// doors to the street. The same seed fixes the lamps and the owner's laundry.
const CairoTerrace=(()=>{
    const {round,floor,max,min,abs}=Math, cache=new Map();
    const ink='#292138', wine='#5f3042', cedar='#884332', gold='#ffbe68',
        cream='#ffefb6', fern='#2d5d51', jade='#369175', aqua='#87c8b0';
    // Ochre plaster, cut limestone, Nile villas and unfinished fired brick.
    const colors={
        zamalek:[['#f6d7a1','#f5c49c','#ddc99f'],['#177570','#4c7886','#924253']],
        shubra:[['#dc8158','#dd9861','#af604b'],['#276273','#5b5944','#8f3440']],
        station:[['#b77453','#cca075','#d49d7e'],['#344967','#19635e','#814150']],
        dead:[['#deae72','#c69268','#e7bb86'],['#885348','#874334','#406570']],
        river:[['#eccfac','#b4c9bb','#ecbaa0'],['#1d8393','#38649f','#37866a']],
        downtown:[['#ffce96','#ddb393','#eed7ac'],['#384f6b','#166464','#94534b']],
        khan:[['#e7b679','#cf805b','#bb7353'],['#794435','#7c3234','#22645f']],
        coptic:[['#c77851','#f1c485','#da936c'],['#2b6376','#595b7d','#696744']]
    };
    function build(w,h,style,seed){
        const [image,g]=mk(w,h),a=pa(g),[lighting,lg]=mk(w,h),lit=pa(lg);
        const random=rng(style+'/'+hash2(seed,832)), pick=items=>items[floor(random()*items.length)];
        const [walls,trims]=colors[style],wall=pick(walls),trim=pick(trims),
            stone=mix(wall,wine,.28),shadow=mix(wall,ink,.54),edge=mix(wall,cream,.62),
            dark=mix(trim,ink,.48),bright=mix(trim,cream,.36);
        const old=style==='khan'||style==='coptic'||style==='dead',
            classic=style==='zamalek'||style==='downtown',
            modern=style==='station'||style==='river',
            brick=style==='shubra'||style==='coptic'&&random()<.55;
        const foot=h-1, side=4+floor(random()*6),end=w-side-2,mid=end>>1;
        const top=(style==='dead'?39:style==='shubra'?32:27)+floor(random()*5);
        const storeys=max(1,floor((h-top-1)/36)),step=(h-top-11)/storeys;
        const bays=max(2,floor((end-10)/(old?36:modern?42:38))),stride=(end-10)/bays;
        const centers=Array.from({length:bays},(_,i)=>5+round((i+.5)*stride));

        function ledge(x,y,n){
            a.r(x,y,n,4,shadow).hl(x,y,n,ink).hl(x+1,y+1,n-2,edge)
                .hl(x+1,y+2,n-2,stone).hl(x+2,y+4,n-2,'#52303c60');
        }
        function flowers(x,y,r){
            const blossom=pick(['#eb546d','#e77952','#ffe282','#b976d3']);
            a.r(x-r,y-3,r*2,5,wine).hl(x-r,y-3,r*2,gold).hl(x-r,y-2,r*2,'#c46844');
            for(let i=-r+2;i<r;i+=3){
                const t=y-5-floor(random()*4);
                a.ell(x+i,t,3,3,fern).ell(x+i-1,t-1,2,2,'#65984e').hl(x+i-1,t-3,2,'#b3c85a');
                if(random()<.72)a.r(x+i-1,t,2,2,blossom);
            }
        }
        function linen(x,y,n){
            a.vl(x,y-1,17,ink).vl(x+n,y-1,17,ink);
            for(let i=0;i<=n;i++){
                const dy=round(10*i*(n-i)/(n*n)),u=x+i,v=y+dy;
                a.px(u,v,ink);
                if(i%12!==3||i>n-10)continue;
                const cloth=pick(['#da4750',cream,'#62ae98','#d594b2','#7f8ec0','#f3ae4f']);
                const length=6+floor(random()*5);
                a.r(u,v+1,8,length,shade(cloth,-.29)).r(u+1,v+1,5,length-1,cloth)
                    .vl(u+2,v+2,length-3,shade(cloth,.29)).px(u+1,v,gold).px(u+6,v,gold);
            }
        }
        function shutter(x,y,n){
            a.r(x,y,6,n,dark).hl(x,y,5,bright).vl(x,y+1,n-1,trim);
            for(let i=2;i<n-1;i+=3)a.hl(x+1,y+i,4,trim).hl(x+1,y+i+1,4,bright);
        }
        function lamplight(x,y,r,height){
            const paint=random()<.82?'#ffc672':'#ef8454';
            lit.r(x-r,y,2*r+1,height,paint).r(x-r,y+1,3,height-2,'#fff1ab').vl(x,y,height,ink);
            if(height>9)lit.hl(x-r,y+5,2*r+1,ink);
            lit.ell(x,y+(height>>1),r+5,(height>>1)+3,'#ff9d3026');
        }
        function bay(x,base,n,arch,shutters,grille){
            const wide=modern&&stride>35, r=wide?12:8;
            const y=base-n;
            a.r(x-r-1,y,2*r+5,n+3,shadow);
            if(arch){
                a.ell(x,y,r+3,8,edge).ell(x,y,r+1,7,shadow).ell(x,y,r,6,ink).ell(x,y,r-2,4,trim);
                for(let j=-1;j<=1;j++)a.line(x,y,x+j*4,y-5,ink);
                a.r(x-1,y-9,3,4,stone).hl(x-1,y-9,3,edge);
            }else a.r(x-r-2,y-2,2*r+5,2,edge).hl(x-r-2,y-3,2*r+5,shadow);
            a.r(x-r-1,y,2*r+2,n+1,ink).r(x-r+1,y+2,2*r-1,n-4,'#2c3a52')
                .r(x-r+2,y+4,2*r-3,n-6,trim).vl(x-r+2,y+4,n-6,bright)
                .poly([[x-r+3,y+4],[x+2,y+4],[x-r+3,y+10]],bright)
                .vl(x,y+2,n-3,ink).hl(x-r,y+7,2*r,ink);
            const closed=random()<.17;
            if(closed) {
                const c=pick([stone,trim,shadow]);
                a.r(x-r+1,y+2,2*r-1,n-4,c);
                for(let i=3;i<n-3;i+=3)a.hl(x-r+1,y+i,2*r-1,'#2a143b55');
            } else if(random()<(style==='dead'?.22:.52))lamplight(x,y+2,r-1,n-4);
            if(grille){
                for(let i=-r+2;i<r;i+=4){
                    a.vl(x+i,y+3,n-4,ink);
                    lit.vl(x+i,y+3,n-4,ink);
                }
            }
            if(shutters){shutter(x-r-6,y,n);shutter(x+r+1,y,n);}
            a.hl(x-r-3,base,2*r+7,edge).hl(x-r-3,base+1,2*r+7,shadow);
        }
        function lattice(x,y,n){
            // A projecting mashrabiya with angled side panels and small
            // pierced diamonds. The amber light stays behind the timber.
            const u=x-14;
            a.poly([[u,y],[x+18,y+5],[x+21,y+n],[x+8,y+n+5],[x-5,y+n+4]],'#4b1b3b60')
                .r(u,y,29,n,ink).r(u+1,y+1,27,n-2,cedar).r(x-10,y+3,21,n-6,wine)
                .vl(u+2,y+2,n-4,gold).vl(u+23,y+2,n-4,'#ca7341');
            const on=random()<.58;
            for(let j=4;j<n-4;j+=3)for(let i=-9+j%2*2;i<=9;i+=4){
                a.px(x+i,y+j,'#ef9e58').px(x+i+1,y+j,ink);
                if(on)lit.hl(x+i,y+j,2,'#ffbd54');
            }
            for(const i of [-10,0,10])a.vl(x+i,y+3,n-6,ink).vl(x+i+1,y+3,n-6,'#ac5838');
            a.hl(u-1,y-2,31,ink).hl(u-1,y-1,31,'#edab6f').hl(u,y+n-2,29,'#db8550')
                .hl(u-1,y+n,31,ink).r(x-10,y+n+1,4,3,wine).r(x+7,y+n+1,4,3,wine);
        }
        function balcony(x,y,n,plants){
            lg.clearRect(x,y-9,n,12);
            a.r(x+3,y,n,7,'#3519354a').r(x,y-1,n,4,ink).hl(x+1,y,n-2,edge).hl(x+1,y+1,n-2,stone);
            for(let i=x+2;i<x+n;i+=4)a.vl(i,y-8,8,ink).px(i,y-5,bright);
            a.hl(x,y-9,n,ink).hl(x,y-8,n,trim).hl(x,y-6,n,ink);
            if(plants)flowers(x+(n>>1),y-6,min(10,n/2-2));
        }
        function canopy(x,y,r){
            lg.clearRect(x-r,y,2*r,9);
            a.poly([[x-r,y],[x+r,y],[x+r+5,y+12],[x-r+4,y+12]],'#481f384b');
            for(let i=-r;i<r;i+=6){
                const color=(i+r)%12?cream:trim;
                a.r(x+i,y,6,7,color).ell(x+i+2,y+6,3,2,shade(color,-.25));
            }
            a.hl(x-r,y,2*r,ink);
        }
        function airConditioner(x,y){
            a.r(x-6,y-2,16,10,'#4e27396c').r(x-7,y-4,15,9,shadow).r(x-6,y-3,13,6,'#b7b6aa')
                .hl(x-6,y-3,13,cream).ell(x+3,y,2,2,'#354460');
            for(let j=-1;j<=1;j+=2)a.hl(x-5,y+j,5,'#676879');
            a.line(x+7,y,x+11,y+4,wine).vl(x+11,y+4,7,wine);
        }
        function vine(x,y,n){
            for(let i=0;i<n;i++){
                const u=x+round(random()*5)-2,v=y+round(random()*4)-2;
                a.ell(u,v+i*2,3,2,fern).hl(u-2,v+i*2-1,3,'#80ae5e');
                if(random()<.37)a.r(u,v+i*2,2,2,'#ff7695');
            }
        }

        // Projected slab, then the base plinth and the shaded service side.
        a.r(1,top-4,w-2,h-top+4,ink).r(2,top-3,w-4,foot-top+3,wall)
            .r(end,top-3,side,foot-top+3,shadow).vl(end+1,top,foot-top,stone)
            .vl(2,top,foot-top,edge).r(2,foot-7,end-2,7,shadow).hl(2,foot-7,end-2,edge)
            .hl(2,foot-3,end-2,stone);
        if(brick||style==='dead'){
            const k=brick?5:8;
            for(let y=top+4;y<foot-7;y+=k){
                a.hl(3,y,end-4,'#5718342c');
                for(let x=4+(y%2)*7;x<end-5;x+=brick?14:20)
                    a.vl(x,y,k,'#61324529').hl(x+1,y+1,5,random()<.3?'#ffda8e50':'#ffda8e20');
            }
        }
        for(let j=0;j<(end*(h-top))/185;j++)
            a.hl(4+floor(random()*(end-12)),top+floor(random()*(h-top-7)),2+floor(random()*4),random()<.5?'#73354135':'#fff8c84d');

        const shuttered=classic||style==='coptic'||random()<.25;
        const ribbon=modern&&random()<.65, bayStep=pick([0,1]);
        for(let row=0;row<storeys;row++){
            const floorY=foot-8-round(row*step),ceiling=foot-8-round((row+1)*step);
            const arch=old||classic&&row===storeys-1;
            const base=floorY-6, height=max(13,min(26,base-ceiling-(arch?12:8)));
            a.r(2,ceiling,end-2,4,'#7739444a');
            if(!old||style==='coptic')ledge(1,ceiling,w-2);
            if(style==='dead')a.hl(2,ceiling+2,end-2,shadow).hl(2,ceiling+3,end-2,edge);
            for(let i=0;i<centers.length;i++){
                const x=centers[i],front=(i+bayStep)%2===0;
                if(style==='khan'&&row>0&&(front||row===storeys-1)){
                    lattice(x,ceiling+6,floorY-ceiling-12);
                    continue;
                }
                bay(x,base,height,arch,shuttered&&!modern,row===0);
                if(row>0&&!old&&(ribbon||front||random()<.2)){
                    const n=ribbon?stride:32;
                    balcony(round(x-n/2),base+1,round(n),style==='zamalek'||random()<.24);
                }
                if((style==='river'||style==='zamalek')&&row===0&&front)canopy(x,base-height-1,12);
                if(row>0&&brick&&random()<.28){
                    linen(x-14,base-14,28);
                    lg.clearRect(x-14,base-13,28,11);
                }
                if(!old&&stride>=44&&i>0&&random()<.18)
                    airConditioner(x-floor(stride/2),base-13);
            }
            if(classic)for(let i=0;i<=bays;i++){
                const x=round(5+i*stride);
                a.r(x-2,ceiling+4,5,floorY-ceiling-5,stone).r(x-2,ceiling+5,3,floorY-ceiling-6,wall)
                    .vl(x-2,ceiling+5,floorY-ceiling-5,edge).hl(x-3,ceiling+5,7,shadow).hl(x-3,ceiling+4,7,cream);
            }
        }
        if(!old){
            a.vl(end-1,top+1,foot-top-6,wine).vl(end-2,top+1,foot-top-6,stone);
            for(let j=top+10;j<foot-5;j+=24)a.hl(end-3,j,5,edge);
        }

        function tank(x,y){
            a.r(x-7,y-5,3,6,ink).r(x+5,y-5,3,6,ink)
                .ell(x,y-5,11,3,ink).r(x-11,y-20,23,16,ink).r(x-10,y-19,20,15,'#34445c')
                .r(x-8,y-19,6,15,'#61798a').vl(x-7,y-19,14,aqua).ell(x,y-20,11,3,ink)
                .ell(x,y-20,10,2,'#78939b').hl(x-6,y-22,9,cream).hl(x-10,y-15,21,ink).hl(x-10,y-8,21,ink);
            a.line(x+8,y-9,x+14,y-9,ink).vl(x+14,y-9,10,ink);
        }
        function dish(x,y){
            a.r(x-2,y-7,4,8,ink).hl(x-6,y,13,ink);
            a.poly([[x-10,y-12],[x+6,y-21],[x+6,y-13],[x+3,y-8],[x-4,y-6]],ink)
                .poly([[x-8,y-12],[x+5,y-19],[x+5,y-13],[x+2,y-9],[x-4,y-7]],'#9babb0')
                .line(x-9,y-12,x+6,y-21,cream).line(x,y-10,x-6,y-21,wine).r(x-7,y-22,3,3,ink);
        }
        function vault(x,y){
            a.r(x-18,y-11,37,12,shadow).r(x-17,y-10,34,10,wall);
            for(let j=0;j<20;j++){
                const r=round(16*Math.sqrt(1-(j/20)**2)*(1-.4*j/20));
                a.hl(x-r-1,y-12-j,2*r+3,ink).hl(x-r,y-12-j,2*r+1,stone)
                    .hl(x-r+1,y-12-j,round(r*1.25),wall).px(x-round(.65*r),y-12-j,cream);
            }
            a.vl(x,y-37,7,ink).ell(x,y-34,2,2,gold);
            for(let i=-12;i<=12;i+=6)a.r(x+i-1,y-8,3,5,shadow);
            ledge(x-19,y-13,39);
        }
        function terrace(x,y,n){
            for(let i=0;i<=n;i+=8)a.vl(x+i,y-17,17,dark);
            a.r(x-2,y-20,n+4,4,dark).hl(x-2,y-20,n+4,cream).hl(x-2,y-17,n+4,trim);
            for(let i=0;i<n;i+=3)a.hl(x+i,y-19,2,bright);
            flowers(x+10,y-2,9);flowers(x+n-10,y-2,9);
        }
        // High parapets above the more formal avenues, tiled pitches over
        // the older lanes. Rooftop equipment identifies lived-in districts.
        const roof=top-2;
        a.r(1,roof-6,w-2,9,ink).r(2,roof-5,w-5,6,shadow).hl(2,roof-5,w-4,edge);
        const variant=floor(random()*4);
        if(style==='dead'){
            if(variant!==1)vault(round(mid*(variant===0?.66:variant===2?1.32:1)),roof);
            else{
                for(const u of [20,end-20]){
                    a.r(u-12,roof-22,25,22,shadow).r(u-11,roof-21,18,21,wall)
                        .r(u-6,roof-17,6,10,dark).hl(u-6,roof-17,6,edge);
                    ledge(u-14,roof-25,29);
                }
            }
            for(let u=4;u<end-5;u+=11)
                a.r(u,roof-5,7,7,stone).r(u+2,roof-8,3,5,wall).hl(u+2,roof-8,3,cream).vl(u,roof-5,7,edge);
        }else if((style==='downtown'&&variant!==3)||(style==='zamalek'&&variant===2)){
            const z=round(mid*.47);
            a.poly([[mid-z-2,roof],[mid,roof-21],[mid+z+2,roof]],ink)
                .poly([[mid-z,roof],[mid,roof-19],[mid+z,roof]],edge)
                .poly([[mid-z+8,roof],[mid,roof-15],[mid+z-8,roof]],stone);
            a.ell(mid,roof-6,5,5,shadow).ell(mid,roof-6,4,4,edge).ell(mid,roof-6,2,2,trim);
            for(const u of [7,end-7])a.r(u-3,roof-13,7,13,stone).ell(u,roof-14,4,4,wall).hl(u-2,roof-17,5,edge);
        }else if(style==='coptic'&&variant<3||style==='khan'&&variant===1){
            a.poly([[1,roof],[14,roof-16],[end-10,roof-16],[end+3,roof]],wine);
            for(let j=0;j<4;j++){
                const x=14-j*3, y=roof-16+j*4,n=end-24+j*6;
                a.r(x,y,n,3,'#a4493d').hl(x,y,n,'#f8995d');
                for(let i=x+3;i<x+n-4;i+=6)a.vl(i,y,3,'#d16846').vl(i+1,y+1,3,'#7c3640');
            }
        }else if((style==='station'||style==='river')&&variant===3){
            const x=round(end*.31);
            a.r(x-20,roof-18,40,18,shadow).r(x-19,roof-17,34,17,wall);
            for(let i=-16;i<14;i+=5)a.r(x+i,roof-13,3,8,trim).hl(x+i,roof-13,3,edge);
            ledge(x-21,roof-21,42);
            tank(end-20,roof);
        }else if(style==='station'){
            const s=round(end*.26);
            a.r(mid-s,roof-9,2*s,10,stone).r(mid-s+5,roof-14,2*s-10,14,trim)
                .r(mid-s+12,roof-20,2*s-24,17,dark).hl(mid-s+12,roof-20,2*s-24,cream);
            for(let k=-8;k<=8;k+=4)a.vl(mid+k,roof-17,13,bright);
            if(end>142)dish(end-16,roof);
        }else if(style==='zamalek'||style==='river'||style==='downtown'){
            const n=min(80,round(mid/8)*8);
            terrace(14,roof,n);
            if(end>120)dish(end-19,roof);
        }else{
            const left=random()<.5,x=left?22:end-22;
            if(random()<.6)tank(x,roof);else dish(x,roof);
            linen(left?44:9,roof-17,end-53);
            if(style==='shubra')for(const u of [6,end-7])for(let k=0;k<3;k++)a.vl(u+k*2,roof-24+k*2,25-2*k,ink);
        }
        ledge(0,top,w);
        if(variant===0||style==='zamalek'&&variant===1)
            for(const u of [6,13,19])vine(u,top+1,3+floor(random()*8));
        return {image,lighting};
    }
    function draw(g,x,y,w,h,style,seed,hour){
        w=round(w);h=round(h);
        const key=style+'/'+seed+'/'+w+'/'+h;
        let item=cache.get(key);
        if(item)cache.delete(key);
        else{
            item=build(w,h,style,seed);
            if(cache.size>=32)cache.delete(cache.keys().next().value);
        }
        cache.set(key,item);
        const u=round(x)-(w>>1),v=round(y)-h;
        g.drawImage(item.image,u,v);
        const night=min(1,(abs(hour-12.25)-5.45)/1.6);
        if(night>0){
            g.save();
            g.globalAlpha*=night;
            g.drawImage(item.lighting,u,v);
            g.restore();
        }
    }
    return {draw};
})();
