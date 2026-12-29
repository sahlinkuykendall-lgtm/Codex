// Twenty-four working shopfronts, from Zamalek to the eastern cemetery.
// Keep just the current shop plate. The wall clock, screen, flames and
// other moving objects are separate so the clock stays live after a visit.
const CairoRoomsWest=(()=>{
    const {sin,cos,PI,round,abs,floor}=Math;
    const ink='#1e1c35',coal='#30223a',wine='#8f3548',rose='#e3666b',red='#c84a35',
        copper='#cd7344',wood='#743e36',dark='#4b2c35',bronze='#ad6134',gold='#ffc461',
        sand='#e19e58',cream='#ffe9af',white='#fffbe1',mint='#8be2be',leaf='#98be51',
        jade='#348a67',pine='#1d534a',blue='#266675',sky='#79bed2',violet='#865685';
    // Tone of the plaster, paving, counter and carpet. Repeated materials
    // are cut and lit according to the particular shop and its trade.
    const plans={
        florist:['#88a494','#ceae7e',pine,wine], framer:['#774855','#aa6d4f',dark,blue],
        violin:['#97614a','#b4754d',wine,'#6c2f3c'], radio:['#456573','#af7553',blue,'#34566d'],
        ceramics:['#3a8384','#dd995d',jade,'#b25344'], tea:['#aabd74','#d7b481',red,'#368274'],
        oven:['#ad5940','#c78756',red,'#875344'], wheels:['#50627b','#997b70',blue,'#3e5a65'],
        reels:['#45253c','#7e444d',wine,'#922e40'], buttons:['#916186','#d09574',wine,'#794371'],
        fruit:['#e3a055','#e5bb83',jade,'#b25137'], drums:['#6e4860','#b17d59',red,'#92404b'],
        cases:['#44747b','#a46b4d',wood,'#265465'], canteen:['#558081','#cca075',blue,'#7a5144'],
        watches:['#80614c','#be845b',wine,'#3a626b'], parcels:['#957658','#bb845e',wood,'#935040'],
        news:['#6b7c8a','#9d7e64',pine,'#2a5854'], stamps:['#486172','#af805d',blue,'#346276'],
        clay:['#b5764e','#dca469',copper,'#aa6040'], carver:['#9f8073','#c89876',dark,'#5d6875'],
        school:['#d29469','#cc955f',pine,'#954f3f'], reed:['#918451','#d29c60',jade,'#b76735'],
        seeds:['#718e64','#af9160',pine,'#667540'], fountain:['#448a9b','#c9ad8b',blue,'#256879']
    };
    function diamond(a,x,y,w,h,c){
        a.poly([[x,y-h],[x+w,y],[x,y+h],[x-w,y]],c);
    }
    function frame(a,x,y,w,h,c,edge=bronze){
        a.r(x,y,w,h,ink).r(x+1,y+1,w-2,h-2,edge).hl(x+1,y+1,w-3,gold).vl(x+1,y+2,h-4,sand)
          .r(x+3,y+3,w-6,h-6,dark).r(x+4,y+4,w-8,h-8,c);
    }
    function glint(a,x,y){
        a.hl(x-2,y,5,cream).vl(x,y-3,7,cream).px(x,y,white);
    }
    function shelf(a,x,y,w){
        a.r(x-2,y,w+4,7,dark).r(x-1,y,w+2,4,wood).hl(x-1,y,w+2,gold).hl(x,y+1,w,sand);
        for(let u of [x+3,x+w-8])a.r(u,y+4,6,7,dark).r(u+1,y+4,4,4,bronze);
    }
    function bottle(a,x,y,s,c,lid=gold){
        a.ell(x+2,y,s+1,2,ink+'80').r(x-3,y-s*2-5,7,6,ink).r(x-2,y-s*2-5,5,7,c)
         .r(x-4,y-s*2-7,9,3,dark).hl(x-3,y-s*2-7,7,lid)
         .ell(x,y-s-1,s,s+1,ink).ell(x,y-s-1,s-1,s,c).r(x-s+2,y-2,2*s-3,2,ink)
         .vl(x-s+2,y-s-3,4,cream).hl(x-s+1,y-s+1,2*s-2,shade(c,-.4));
        if(s>6){
            a.hl(x-s+1,y-s+2,2*s-1,lid);
            for(let u=x-s+3;u<=x+s-3;u+=6)diamond(a,u,y-s-2,3,3,lid);
        }
    }
    function pot(a,x,y,s,c=bronze){
        a.ell(x+2,y,s+1,2,ink+'70').poly([[x-s,y-s],[x+s,y-s],[x+s-2,y],[x-s+2,y]],ink)
          .r(x-s+2,y-s,s*2-4,s-1,c).r(x-s,y-s-2,s*2+1,4,dark).hl(x-s,y-s-2,s*2+1,sand)
          .vl(x-s+3,y-s+3,s-5,gold);
    }
    function plant(a,x,y,s,bloom){
        const r=rng(x+y*480);
        for(let i=0;i<11;i++){
            const z=(i-5)*.26,L=(.85+r()*.55)*s,u=round(x+sin(z)*L),v=round(y-cos(z)*L-s*.45);
            const k=round((x+u)*.5),l=round((y+v)*.5);
            a.poly([[x,y],[k-4,l-2],[u,v],[k+5,l+2]],i%3?pine:jade)
             .line(x,y-1,u,v+2,i%3?jade:leaf);
            if(bloom&&i%2)a.ell(u,v,4,3,wine).ell(u-1,v-1,3,2,bloom).hl(u-2,v-3,3,cream).px(u,v,gold);
        }
    }
    function herb(a,x,y,s,bloom){
        plant(a,x,y-7,s,bloom);pot(a,x,y,Math.min(12,round(s*.75)));
    }
    function poster(a,x,y,w,h,c=blue){
        frame(a,x,y,w,h,c);
        a.ell(x+w*.69,y+h*.36,4,4,cream).r(x+4,y+h*.62,w-8,h*.38-4,copper);
        for(const k of [.32,.5]){
            const u=x+w*k,v=y+h*.72;
            a.poly([[u-7,v],[u,v-11],[u+10,v]],gold).poly([[u,v-11],[u+10,v],[u,v]],wood);
        }
        a.hl(x+5,y+h-6,w-10,bronze);
    }
    function city(a,x,y,w,h,night,r){
        a.r(x,y,w,h,night?'#2d355d':'#64b0cd').r(x,y+h*.4,w,h*.6,night?'#725074':'#ffd19a');
        // A single sun or moon only in the central bay.
        if(x<240&&x+w>240)a.ell(x+w*.68,y+h*.31,7,7,night?white:cream);
        for(let u=x;u<x+w-6;u+=8){
            const h0=floor(r()*h*.31+9),v=y+h-h0;
            a.r(u,v,8,h0,night?'#28253e':'#bb7349').hl(u,v,7,copper);
            if(u%3===0)a.ell(u+4,v,4,5,night?coal:wood).vl(u+4,v-11,9,dark);
            for(let k=v+3;k<y+h-5;k+=6)a.r(u+2,k,2,3,r()<.45?cream:dark);
        }
        a.hl(x,y+h-3,w,blue).hl(x,y+h-2,w,mint);
    }
    function windowBay(a,x,w,night,r,green=false){
        frame(a,x,8,w,86,coal,wood);
        city(a,x+6,14,w-12,71,night,r);
        if(green)for(let i=0;i<5;i++)plant(a,x+18+i*(w-36)/4,88,12+floor(r()*8),i%2?rose:null);
        for(let j=1;j<4;j++){
            const u=x+floor(w*j/4);
            a.r(u-2,12,4,76,dark).vl(u-2,12,76,sand);
        }
        a.r(x+4,34,w-8,4,wood).hl(x+4,34,w-8,sand).hl(x+4,81,w-8,dark);
        shelf(a,x-1,88,w+2);
    }
    function paper(a,x,y,w=17,h=12){
        a.r(x+2,y+2,w,h,coal).r(x,y,w,h,cream).r(x,y,w-1,h-1,white);
        for(let i=2;i<h-1;i+=3)a.hl(x+2,y+i,w-4-i%4,'#a98865');
        a.r(x+w-6,y+h-5,4,3,wine);
    }
    function suitcase(a,x,y,w,h,c){
        const u=round(x+w*.5);
        a.r(u-6,y-h-4,13,5,ink).hl(u-4,y-h-4,9,sand).r(u-3,y-h-2,7,2,dark)
          .r(x,y-h,w,h,ink).r(x+1,y-h+1,w-3,h-2,c).hl(x+2,y-h+1,w-4,gold)
          .hl(x,y-h+4,w,dark).hl(x+4,y-2,w-8,shade(c,-.4));
        for(const k of [x+4,x+w-7])a.r(k,y-h,3,h,wood).vl(k,y-h+1,h-2,sand).r(k-1,y-h+4,4,3,gold);
        a.r(u-1,y-h+4,3,3,cream);
    }
    function parcel(a,x,y,w,h,c){
        a.r(x,y-h,w,h,dark).r(x+1,y-h+1,w-3,h-3,c).hl(x+1,y-h+1,w-3,cream)
          .hl(x,y-h+6,w,wine).vl(x+w*.48,y-h,h,wine).r(x+3,y-6,6,4,white);
    }
    function wheel(a,x,y,s){
        a.ell(x,y,s,s,ink).ell(x,y,s-2,s-2,sky).ell(x,y,s-3,s-3,coal);
        for(let i=0;i<10;i++){
            const t=PI*i/5;
            a.line(x,y,x+(s-2)*sin(t),y-(s-2)*cos(t),'#708699');
        }
        a.ell(x,y,3,3,ink).ell(x,y,1,1,gold);
    }
    function bike(a,x,y){
        wheel(a,x-28,y,17);wheel(a,x+28,y,17);
        for(const [u,v,w,z] of [[-28,0,-10,-21],[-10,-21,15,-21],[15,-21,0,0],[0,0,-14,-26],[0,0,-28,0],[28,0,13,-30]]){
            a.line(x+u,y+v+1,x+w,y+z+1,red).line(x+u,y+v,x+w,y+z,gold);
        }
        a.ell(x,y,4,4,ink).ell(x,y,2,2,cream).hl(x+10,y-30,14,sky)
         .r(x-22,y-28,14,4,ink).hl(x-22,y-28,14,cream);
    }
    function violin(a,x,y,c){
        for(let k=0;k<2;k++){
            const s=1-k,z=k?c:ink;
            a.ell(x,y-7,9+s,8+s,z).ell(x,y-22,7+s,6+s,z).r(x-5-s,y-21,11+2*s,14,z)
              .r(x-1-s,y-41,3+2*s,20,z).ell(x,y-43,3+s,4+s,z);
        }
        a.r(x-2,y-31,5,16,dark).vl(x,y-41,37,gold).hl(x-4,y-11,9,cream)
          .r(x-2,y-6,5,6,dark).hl(x-4,y-39,9,dark).hl(x-4,y-42,9,dark)
          .line(x-6,y-11,x-4,y-17,ink).line(x+4,y-11,x+6,y-17,ink)
          .hl(x-6,y-26,5,gold).vl(x-8,y-9,5,sand).hl(x-4,y-1,6,wood);
    }
    function drum(a,x,y,c){
        a.ell(x,y,10,3,dark).r(x-8,y-19,17,19,c).r(x+5,y-19,3,19,wood);
        for(let u=x-8;u<x+6;u+=5)a.line(u,y-16,u+4,y-2,gold).line(u+4,y-2,u+5,y-16,dark);
        a.ell(x,y-18,11,4,ink).ell(x,y-19,10,3,sand).ell(x-1,y-20,8,2,cream).hl(x-9,y,19,gold);
    }
    function radio(a,x,y,c){
        frame(a,x-19,y-22,39,22,c,wood);
        a.ell(x-8,y-11,7,7,ink).ell(x-8,y-11,5,5,dark).ell(x-8,y-11,3,3,coal)
          .r(x+1,y-17,14,6,ink).r(x+2,y-16,12,3,gold).px(x+7,y-15,red);
        for(const u of [x+4,x+12])a.ell(u,y-7,3,3,ink).ell(u-1,y-8,1,1,sand);
    }
    function clock(a,x,y,s,c){
        a.ell(x+1,y+2,s+2,s+2,ink).ell(x,y,s+1,s+1,c).ell(x,y,s-1,s-1,wood)
         .ell(x,y,s-2,s-2,cream);
        for(let i=0;i<12;i++){
            const t=i*PI/6;
            a.px(x+round(sin(t)*(s-3)),y-round(cos(t)*(s-3)),dark);
        }
        if(s<15)a.line(x,y,x+3,y-3,ink).vl(x,y-5,6,wood);
    }
    function bread(a,x,y){
        a.ell(x+1,y+2,9,4,dark).ell(x,y,9,4,sand).ell(x-1,y-1,7,3,cream)
          .hl(x-5,y-1,4,copper).hl(x-1,y+1,4,bronze).px(x+3,y-2,wood);
    }
    function oranges(a,x,y,c){
        a.r(x-17,y-11,35,12,wood).r(x-15,y-9,31,7,ink);
        for(let i=0;i<7;i++){
            const u=x+(i%4)*8-12+(i>=4?3:0),v=y-10-(i>=4?5:0);
            a.ell(u,v,4,4,c).hl(u-2,v-2,3,cream).px(u+1,v-3,pine);
        }
        a.r(x-18,y-6,37,6,wood).hl(x-17,y-6,35,sand).hl(x-16,y-3,32,copper);
    }
    function reel(a,x,y,s){
        a.ell(x,y,s+1,s+1,ink).ell(x,y,s,s,sky).ell(x,y,s-2,s-2,'#606579');
        for(let i=0;i<5;i++)a.ell(x+(s-4)*sin(i*PI*.4),y+(s-4)*cos(i*PI*.4),2,2,ink);
        a.px(x,y,cream);
    }
    function stamp(a,x,y,w,h,c){
        a.r(x,y,w,h,cream).r(x+2,y+2,w-4,h-4,c);
        for(let k=1;k<w;k+=4)a.px(x+k,y,dark).px(x+k,y+h-1,dark);
        for(let k=1;k<h;k+=4)a.px(x,y+k,dark).px(x+w-1,y+k,dark);
        a.ell(x+w*.5,y+h*.43,w*.23,h*.25,cream).hl(x+4,y+h-4,w-8,white);
    }
    function basket(a,x,y){
        a.ell(x,y-7,14,9,dark).r(x-12,y-10,25,10,sand).ell(x,y-11,14,4,cream).ell(x,y-11,12,3,wood);
        for(let j=0;j<3;j++){
            a.hl(x-12,y-7+j*3,25,bronze);
            for(let i=0;i<4;i++)a.hl(x-11+i*6+j%2*3,y-7+j*3,3,cream);
        }
    }
    function teapot(a,x,y,c){
        a.ell(x+11,y-8,5,6,dark).ell(x+11,y-8,4,4,c).ell(x+11,y-8,2,3,wood);
        a.poly([[x-8,y-8],[x-17,y-16],[x-14,y-16],[x-3,y-11],[x,y-5],[x-9,y-3]],c)
          .ell(x,y-8,10,9,ink).ell(x,y-8,9,8,c).r(x-5,y-2,11,2,wood)
          .r(x-5,y-15,11,3,bronze).hl(x-6,y-16,13,gold).ell(x,y-18,2,2,cream)
          .hl(x-6,y-8,14,sand).vl(x-7,y-12,7,white);
    }
    function books(a,x,y,w,r){
        let u=x;
        while(u<x+w-6){
            const h=10+floor(r()*14),sw=3+floor(r()*6);
            a.r(u,y-h,sw,h,[red,wine,blue,jade,sand,violet][floor(r()*6)]).hl(u,y-h+3,sw,cream)
             .hl(u,y-3,sw,bronze).vl(u+sw-1,y-h,h,dark);
            u+=sw;
        }
    }
    function tools(a,x,y,n){
        for(let i=0;i<n;i++){
            const u=x+i*14,v=y+i%2*3;
            a.r(u-2,v-12,4,23,dark).r(u-1,v-13,2,23,sky).r(u-4,v+4,8,14,ink)
             .r(u-3,v+4,5,12,i%2?red:copper).vl(u-2,v+5,9,gold);
            if(i%3===0)a.r(u-7,v-13,14,6,ink).r(u-6,v-13,12,4,sky).hl(u-5,v-13,9,white);
            else a.r(u-3,v-13,6,7,blue).hl(u-2,v-13,4,cream);
        }
    }
    function threads(a,x,y,h){
        for(let i=0;i<6;i++){
            const u=x+16*i;
            a.r(u,y-h,13,h,ink).r(u+1,y-h+2,11,h-4,[rose,gold,jade,blue,copper,violet][i])
             .vl(u+3,y-h+2,h-4,cream+'80').hl(u,y-h,13,gold).hl(u,y-2,13,sand);
            for(let v=y-h+5;v<y-2;v+=4)a.hl(u+1,v,11,ink+'33');
        }
    }
    function kiln(a,x,y,tile){
        a.g.save();
        a.g.beginPath();a.g.rect(x-64,0,129,y);a.g.clip();
        for(let i=0;i<4;i++){
            const d=i*6;
            a.ell(x,y-14,63-d,53-d,[ink,wood,tile?blue:bronze,coal][i])
             .r(x-63+d,y-14,127-2*d,14,[ink,wood,tile?blue:bronze,coal][i]);
        }
        for(let i=-6;i<7;i++){
            const z=PI*i/14;
            a.line(x+sin(z)*45,y-14-cos(z)*35,x+sin(z)*61,y-14-cos(z)*51,wood)
             .line(x+1+sin(z)*46,y-15-cos(z)*35,x+1+sin(z)*61,y-15-cos(z)*51,sand);
        }
        a.r(x-42,y-20,84,20,'#631f26').ell(x,y-21,42,12,'#631f26')
          .r(x-41,y-4,82,6,red).hl(x-38,y-4,77,gold);
        a.g.restore();
        shelf(a,x-69,y,138);
    }
    function chalk(a,x,y,c){
        a.line(x-19,y+12,x-7,y-8,c).line(x-7,y-8,x+6,y+12,c)
          .line(x+6,y+12,x-19,y+12,c).line(x-7,y-8,x+19,y,c)
          .line(x+19,y,x+6,y+12,c).line(x+19,y,x-1,y,c);
    }
    function tapestry(a,x,y,w,h,c){
        a.r(x+2,y+3,w,h,dark).r(x,y,w,h,c).hl(x,y+2,w,gold).hl(x,y+h-4,w,gold);
        for(let u=x+3;u<x+w-1;u+=5)a.vl(u,y+h-1,6,cream);
        for(let j=0;j<3;j++)diamond(a,x+w/2,y+h/2,floor(w*.42)-j*5,floor(h*.4)-j*6,[cream,bronze,pine][j]);
        diamond(a,x+w/2,y+h/2,5,5,gold);
    }
    // The first band behind the shopkeeper stays visible below a compact HUD.
    function centre(a,id,r,night){
        switch(id){
        case 'florist':
        case 'tea':
        case 'seeds':
            windowBay(a,148,184,night,r,true);
            for(let i=0;i<5;i++){
                const x=165+i*37;
                if(id==='tea')teapot(a,x,88,[blue,gold,copper][i%3]);
                else herb(a,x,89,13+floor(r()*6),id==='seeds'?null:[rose,white,gold][i%3]);
            }
            break;
        case 'framer':
            poster(a,193,12,94,75,blue);
            for(let x of [156,292]){
                frame(a,x,23,32,54,wood);
                a.ell(x+16,48,11,19,gold).ell(x+16,48,9,17,wine).ell(x+16,44,5,7,sand)
                  .r(x+10,51,13,9,sand);
            }
            break;
        case 'violin':
            frame(a,155,16,170,76,dark,bronze);
            for(let i=0;i<5;i++){
                const x=176+32*i;
                a.vl(x,19,24,bronze);violin(a,x,84-7*(i%2),[red,copper,sand][i%3]);
                a.line(x+10,32,x+14,80,gold).line(x+8,34,x+12,80,cream);
            }
            break;
        case 'radio':
            frame(a,149,31,182,60,blue,wood);
            for(let x of [178,302]){
                a.ell(x,61,21,21,dark).ell(x,61,19,19,bronze).ell(x,61,17,17,coal)
                  .ell(x,61,14,14,ink).ell(x,61,9,9,blue).ell(x,61,6,6,ink);
                for(let i=-2;i<=2;i++)a.hl(x-17,61+i*5,35,dark+'a0');
            }
            frame(a,205,38,70,36,'#0d3c41',coal);
            for(let i=0;i<9;i++)a.vl(214+i*7,43,26,mint+'30');
            for(let i=0;i<6;i++)a.r(207+i*11,78,8,6,i%2?red:gold).hl(207+i*11,78,8,cream);
            break;
        case 'ceramics':
            frame(a,155,10,170,83,pine,wood);
            for(const x of [184,240,296]){
                a.ell(x,43,23,23,sand).ell(x,43,21,21,cream).ell(x,43,18,18,blue).ell(x,43,16,16,mint)
                  .ell(x,43,7,7,blue);
                for(let i=0;i<8;i++)diamond(a,x+12*cos(i*PI/4),43+12*sin(i*PI/4),3,3,jade);
                bottle(a,x-1,89,10,x===240?sky:copper);
            }
            shelf(a,148,89,184);break;
        case 'oven':
        case 'clay':
            a.r(209,0,62,34,wood).r(215,0,47,34,copper);
            for(let v=5;v<32;v+=9)a.hl(208,v,65,dark);
            kiln(a,240,91,id==='clay');break;
        case 'wheels':
            frame(a,153,15,174,79,coal);
            a.r(160,28,160,4,wood).hl(160,28,160,sand);
            for(let i of [-1,1])a.vl(240+i*23,32,28,sky);
            bike(a,240,69);break;
        case 'reels':
            frame(a,152,13,176,79,ink,coal);
            city(a,160,20,160,64,false,r);
            a.r(160,20,160,64,cream+'42');
            for(let i=0;i<7;i++)a.hl(166,22+i*9,146,coal+'14');
            for(let i=0;i<7;i++)a.hl(166,18+i*11,7,cream);
            break;
        case 'buttons':
            frame(a,155,18,170,71,'#53334e',wine);
            for(let i=0;i<9;i++){
                const x=169+i*18;
                for(let j=0;j<3;j++){
                    const y=34+j*20;
                    a.ell(x,y,8,8,ink).ell(x,y,7,7,[mint,rose,gold,sky,cream][(i+j)%5])
                      .hl(x-3,y-5,6,white).r(x-3,y-1,2,3,wine).r(x+2,y-1,2,3,wine);
                }
            }
            break;
        case 'fruit':
            windowBay(a,155,170,night,r);
            for(let x of [192,240,288])oranges(a,x,88,x===240?leaf:'#f49423');
            for(let i=0;i<10;i++)a.r(155+17*i,8,17,25,i%2?jade:cream).ell(163+17*i,33,8,6,i%2?jade:cream);
            break;
        case 'drums':
            for(let i of [-1,0,1]){
                const x=240+i*57,y=i?60:48;
                a.ell(x,y,26,26,ink).ell(x,y,24,24,bronze).ell(x,y,22,22,cream).ell(x,y,17,17,sand);
                for(let j=0;j<12;j++)a.ell(x+21*sin(j*PI/6),y+21*cos(j*PI/6),1,1,wood);
                diamond(a,x,y,12,14,wine);diamond(a,x,y,8,10,gold);diamond(a,x,y,5,6,pine);
            }
            break;
        case 'cases':
            windowBay(a,157,166,night,r);
            for(let i=0;i<3;i++)suitcase(a,167+i*49,88,46,28,[wine,blue,copper][i]);
            break;
        case 'canteen':
            windowBay(a,146,188,night,r);
            for(let j=0;j<4;j++){
                const x=166+j*47;
                a.vl(x,25,19,ink).r(x-11,41,23,5,ink).r(x-5,37,11,6,bronze).ell(x,46,7,3,gold).hl(x-9,43,19,sand);
            }
            break;
        case 'watches':
            for(let i=0;i<3;i++){
                const x=184+i*56;
                if(i===1){
                    a.r(x-10,58,21,31,dark).r(x-7,58,15,31,coal);
                    clock(a,x,41,26,bronze);
                }else clock(a,x,60,19,blue);
            }
            break;
        case 'parcels':
            frame(a,156,14,168,79,coal,wood);
            for(let i=0;i<8;i++)for(let j=0;j<4;j++){
                const x=161+i*20,y=19+17*j;
                a.r(x,y,19,16,i%3===0?dark:wood).hl(x,y,19,sand).r(x+6,y+3,8,5,cream)
                  .hl(x+8,y+5,4,bronze).hl(x+6,y+10,7,ink).hl(x+7,y+12,6,gold);
            }
            break;
        case 'news':
            frame(a,151,17,178,75,wood);
            for(let i=0;i<5;i++){
                const x=158+i*33,y=27+floor(r()*8);
                paper(a,x,y,28,49);
                a.r(x+2,y+3,24,5,coal).r(x+2,y+11,14,12,i%2?pine:wine)
                  .vl(x+14,y+24,23,cream).px(x+12,y+1,red);
            }
            break;
        case 'stamps':
            frame(a,151,12,178,82,coal);
            for(let j=0;j<4;j++)stamp(a,161+41*j,29,34,50,[blue,wine,jade,violet][j]);
            break;
        case 'carver':
            for(let i=0;i<3;i++){
                const x=184+i*56;
                frame(a,x-25,20,50,73,i===1?'#ac7870':'#bd925d',wood);
                for(let j=0;j<5;j++){
                    diamond(a,x,33+10*j,15-j,6,wood);diamond(a,x,32+10*j,12-j,4,cream);
                }
            }
            break;
        case 'school':
            frame(a,150,17,180,75,'#1e4943',wood);
            chalk(a,195,58,cream);
            for(let i=0;i<4;i++)a.hl(232,37+i*12,65-(i%3)*19,white).hl(243,39+i*12,29,mint);
            a.r(263,83,15,3,cream).r(295,81,14,5,bronze);break;
        case 'reed':
            a.r(152,18,176,6,wood).hl(151,18,178,gold);
            for(let i=0;i<3;i++)tapestry(a,160+55*i,23,50,60-(i%2)*6,[red,jade,wine][i]);
            break;
        case 'fountain':
            for(let i=0;i<3;i++){
                const x=185+i*55;
                a.ell(x,44,26,26,cream).r(x-26,44,53,50,cream).ell(x,44,22,22,blue).r(x-22,44,45,48,blue);
                diamond(a,x,49,16,21,mint);diamond(a,x,49,12,16,jade);
                a.ell(x,54,7,7,wood).ell(x,54,6,6,gold).ell(x,55,3,3,ink);
            }
            a.r(151,77,178,20,blue).r(155,77,170,9,sky).hl(151,86,178,cream).hl(152,95,176,ink);
            break;
        }
    }
    function copperPan(a,x,y){
        a.ell(x,y-5,15,7,ink).r(x-13,y-12,26,9,bronze).r(x-7,y-9,11,6,sand)
         .ell(x,y-12,16,4,ink).ell(x,y-13,14,3,cream).ell(x,y-13,12,2,red)
         .hl(x-19,y-9,5,gold).hl(x+14,y-9,5,gold).vl(x-10,y-10,7,cream);
    }
    function corner(a,id,x,r,night){
        const second=x>240;
        if(id==='framer'||id==='carver'){
            for(let i=0;i<2;i++)poster(a,x-49+i*52,25+9*i,45,49,[jade,blue,wine][i+Number(second)]);
            if(id==='carver')tools(a,x-35,74,5);
            return;
        }
        if(['fountain','clay','tea','seeds','school','florist','canteen','news'].includes(id)&&
            (second||['seeds','tea','school'].includes(id))){
            windowBay(a,x-51,102,night,r,['seeds','tea','florist'].includes(id));
            if(id==='school')books(a,x-40,88,85,r);
            return;
        }
        if(id==='reels'){
            for(let i=0;i<7;i++){
                const u=x-62+i*18;
                a.r(u,7,18,94,wine).r(u+12,7,6,94,dark).vl(u,9,91,rose);
                a.ell(u+7,13,9,17,red).hl(u+2,29,10,sand);
            }
            if(second)poster(a,x-24,30,48,57,wine);
            else{
                a.r(x-23,68,45,21,ink).r(x-20,70,35,14,blue).r(x+17,73,14,7,dark)
                  .r(x+26,70,6,13,ink).vl(x+31,71,11,white).hl(x-13,75,16,gold);
                reel(a,x-13,55,14);reel(a,x+15,55,14);
            }
            return;
        }
        if(id==='reed'&&second){
            for(let j=0;j<2;j++)tapestry(a,x-45+j*46,24,40,64-j*5,j?blue:copper);
            return;
        }
        if(id==='wheels'||id==='violin'&&second){
            frame(a,x-52,19,105,70,'#3d3441',wood);
            if(!second){wheel(a,x-19,58,23);wheel(a,x+22,62,16);}
            else{
                for(let j=0;j<6;j++)a.hl(x-46,30+j*8,92,ink);
                tools(a,x-35,54,6);
            }
            return;
        }
        frame(a,x-55,12,110,81,dark,wood);
        for(let j=0;j<2;j++){
            const y=52+39*j;
            shelf(a,x-52,y,104);
            const colors=[blue,wine,jade,bronze,violet];
            const c=colors[j+Number(second)];
            switch(id){
            case 'radio':
                radio(a,x-23,y,c);radio(a,x+23,y,bronze);break;
            case 'watches':
                for(let i=-1;i<=1;i++)clock(a,x+i*32,y-16,11+(i+2*j+2)%4,i?bronze:blue);
                break;
            case 'ceramics':
            case 'fountain':
            case 'clay':
                for(let i=0;i<4;i++)bottle(a,x-36+24*i,y,7+floor(r()*4),
                    id==='clay'?copper:id==='fountain'?blue:colors[(i+j)%5]);
                break;
            case 'oven':
                for(let i=-1;i<=1;i++){
                    basket(a,x+i*30,y);
                    for(let k=0;k<3;k++)bread(a,x+i*30+(r()-.5)*6,y-14-4*k);
                }
                break;
            case 'buttons':threads(a,x-46,y,25);break;
            case 'fruit':oranges(a,x-23,y-2,j?red:leaf);oranges(a,x+23,y-2,gold);break;
            case 'drums':for(let i=0;i<4;i++)drum(a,x-36+i*24,y,colors[i+j]);break;
            case 'cases':for(let i=0;i<3;i++)suitcase(a,x-47+i*32,y,29,17+floor(r()*8),colors[i+j]);break;
            case 'parcels':for(let i=0;i<3;i++)parcel(a,x-48+i*33,y,29,16+floor(r()*12),i===j?cream:copper);break;
            case 'canteen':
                for(let i of [-1,1])copperPan(a,x+i*21,y);break;
            case 'florist':for(let i=-1;i<=1;i++)herb(a,x+i*32,y,12,i?rose:cream);break;
            case 'reed':
                if(j)for(let i=-1;i<=1;i++)basket(a,x+i*32,y);else threads(a,x-47,y,22);break;
            default:books(a,x-46,y,94,r);
            }
        }
    }
    function carpet(a,x,y,w,h,c,kind){
        a.r(x-2,y-2,w+5,h+5,ink+'65').r(x,y,w,h,c);
        for(let k of [3,7]){
            const t=shade(c,k===3 ? .45 : -.24);
            a.hl(x+k,y+k,w-2*k,t).hl(x+k,y+h-k,w-2*k,t).vl(x+k,y+k,h-2*k,t).vl(x+w-k,y+k,h-2*k,t);
        }
        const u=x+w/2,v=y+h/2;
        if(kind===0){
            diamond(a,u,v,42,32,shade(c,-.22));diamond(a,u,v,39,29,shade(c,.28));
            diamond(a,u,v,35,26,c);diamond(a,u,v,19,20,shade(c,-.19));diamond(a,u,v,15,16,c);
        }else if(kind===1){
            for(let i=0;i<8;i++){
                const t=PI*i/4;
                diamond(a,u+22*cos(t),v+18*sin(t),11,9,shade(c,.18));
                diamond(a,u+22*cos(t),v+18*sin(t),8,6,c);
            }
            diamond(a,u,v,9,8,shade(c,.34));
        }else{
            for(let i=-1;i<=1;i++){
                const r=i?13:18;diamond(a,u+i*33,v,r,r,shade(c,.28));diamond(a,u+i*33,v,r-4,r-4,c);
            }
        }
        for(let j of [x+14,x+w-14])for(let k of [y+13,y+h-13])diamond(a,j,k,5,4,sand);
        for(let j=x+3;j<x+w-1;j+=4){
            a.vl(j,y+h-1,5,j%3?cream:sand).vl(j,y-4,4,sand);
        }
    }
    function paving(a,id,c,r){
        const tile=['florist','tea','fruit','canteen','ceramics','buttons','fountain'].includes(id);
        const flags=['clay','carver','seeds','wheels','school','oven'].includes(id);
        a.r(0,100,480,181,c);
        const h=tile?21:flags?26:14,w=tile?32:flags?54:85;
        for(let v=101;v<274;v+=h){
            const off=tile?0:floor(r()*w);
            for(let u=-off;u<480;u+=w){
                const base=shade(c,(r()-.5)*.12);
                a.r(u,v,w,h,base).hl(u,v,w,shade(base,-.15)).vl(u,v,h,shade(base,-.12));
                if(tile)diamond(a,u,v,3,2,shade(c,-.31));
                else if(!flags)for(let j=0;j<3;j++)a.hl(u+3+r()*42,v+4+r()*8,14+r()*21,cream+'26');
                else a.hl(u+2,v+1,w-4,cream+'38');
            }
        }
        const mat=plans[id][3];
        if(tile||['violin','reels','framer','drums','watches','reed','stamps'].includes(id)){
            const k=Object.keys(plans).indexOf(id);
            carpet(a,158+(k%4)*6,152,164-(k%4)*12,91,mat,k%3);
        }else if(!flags){
            for(let u of [140,328])a.r(u,110,12,150,mat+'63').vl(u+3,110,150,sand);
            carpet(a,175,200,130,47,mat,2);
        }else{
            for(let i=0;i<20;i++){
                const x=51+r()*69,y=198+r()*30;
                a.hl(x,y,r()*4+1,id==='oven'?cream+'ae':wood+'80');
            }
        }
        a.r(0,100,480,13,ink+'29').r(0,100,480,7,ink+'22');
    }
    function desk(a,x,c){
        a.ell(x+5,183,47,7,ink+'4c').r(x-36,155,73,33,ink).r(x-33,161,67,25,wood);
        for(let i of [-1,1]){
            const u=x-14+i*16;
            frame(a,u,162,29,22,c);a.hl(u+11,169,8,dark).hl(u+11,170,7,gold);
        }
        a.r(x-40,139,81,28,ink).r(x-39,140,79,24,copper).r(x-39,141,79,21,shade(c,.15))
          .hl(x-39,140,79,cream).hl(x-39,162,79,gold).hl(x-39,164,79,wood)
          .r(x-24,141,49,20,shade(c,.28)).hl(x-24,159,49,c);
    }
    function exhibit(a,id){
        const x=80,y=157;
        paper(a,100,148,19,11);
        switch(id){
        case 'florist':herb(a,x,y,17,rose);break;
        case 'framer':poster(a,64,124,29,35,wine);break;
        case 'violin':
            violin(a,x,y,copper);a.line(62,115,67,156,cream).line(60,115,65,156,dark);break;
        case 'radio':radio(a,x-1,y,copper);break;
        case 'ceramics':teapot(a,x-5,y,blue);teapot(a,x+27,y,copper);break;
        case 'tea':teapot(a,x,y,mint);break;
        case 'oven':for(let i=0;i<5;i++)bread(a,x+(i%2)*5,y-i*4);break;
        case 'wheels':wheel(a,x-2,142,15);break;
        case 'reels':reel(a,x,145,11);a.line(x,154,95,155,dark).hl(95,156,10,ink);break;
        case 'buttons':
            a.r(63,136,35,23,cream);
            for(let i=0;i<6;i++)a.ell(70+i%3*10,142+floor(i/3)*10,4,4,i?blue:wine).px(70+i%3*10,142+floor(i/3)*10,cream);
            break;
        case 'fruit':
            oranges(a,x,y,copper);a.line(98,155,103,143,gold).line(103,143,108,153,gold);
            break;
        case 'drums':drum(a,x,y,jade);break;
        case 'cases':suitcase(a,60,y,33,22,wood);break;
        case 'canteen':paper(a,64,143,27,12);bread(a,73,149);break;
        case 'watches':clock(a,x,147,10,bronze);a.line(82,137,86,128,gold).line(86,128,94,131,gold);break;
        case 'parcels':parcel(a,64,y,25,20,sand);break;
        case 'news':paper(a,62,132,28,26);a.r(64,134,24,5,ink).r(65,141,11,9,blue);break;
        case 'stamps':a.r(72,143,23,15,jade);stamp(a,61,135,13,16,wine);stamp(a,77,128,11,14,blue);break;
        case 'clay':bottle(a,x,y,11,copper);break;
        case 'carver':
            a.r(61,142,33,16,'#ad7458').r(61,141,33,12,'#eac088');
            for(let i=0;i<5;i++)a.line(80,152,65+6*i,143,bronze);
            a.line(66,133,77,149,blue).line(67,133,78,149,cream).line(62,127,70,138,wood);break;
        case 'school':frame(a,63,137,29,21,pine);a.hl(67,143,13,white).hl(70,149,17,cream).r(96,153,8,3,white);break;
        case 'reed':basket(a,x,y);a.line(70,136,71,148,gold).line(80,129,83,151,gold);break;
        case 'seeds':herb(a,x,y,13);break;
        case 'fountain':teapot(a,x,y,blue);break;
        }
    }
    function refreshments(a,id){
        a.ell(382,156,24,5,ink+'55').ell(382,154,24,5,cream);
        bread(a,374,152);bread(a,387,155);
        bottle(a,409,155,7,id==='tea'?copper:blue);
        a.r(391,148,8,9,ink).r(392,149,6,7,red).hl(391,148,8,cream).vl(393,149,6,white);
    }
    function bake(id,night){
        const [canvas,g]=mk(480,300),a=pa(g),r=rng(id),[wall,floorTone,trim]=plans[id];
        a.r(0,0,480,300,ink);
        paving(a,id,floorTone,r);
        a.r(14,0,452,100,wall);
        if(['carver','oven','clay','fountain'].includes(id)){
            for(let i=0;i<10;i++){
                a.hl(16,i*10,448,wood+'61');
                for(let x=20+(i%2)*17;x<460;x+=34)a.vl(x,i*10,10,wood+'61');
            }
        }else for(let j=0;j<95;j++)a.hl(17+r()*423,10+r()*85,3+r()*12,cream+'13');
        a.r(0,0,480,12,ink).hl(8,11,464,sand).r(0,95,480,9,dark).hl(0,96,480,sand).hl(0,101,480,bronze);
        corner(a,id,82,r,night);corner(a,id,398,r,night);
        centre(a,id,r,night);
        for(let x of [136,344]){
            a.r(x-6,0,13,105,dark).r(x-4,6,9,96,trim).vl(x-4,6,96,sand)
              .r(x-9,0,19,10,wood).hl(x-9,9,19,gold).r(x-9,94,19,10,wood).hl(x-9,94,19,gold);
        }
        if(!night&&id!=='reels'){
            // The slant of the daylight follows the reveal of each bay.
            for(let i=0;i<3;i++){
                const x=28+i*32;
                a.poly([[x,105],[x+28,105],[x+154,251],[x+112,251]],cream+'16');
            }
        }
        for(const x of [0,461]){
            a.r(x,0,19,280,coal).r(x+4,0,11,280,wood).vl(x+5,0,279,bronze);
            for(let v=21;v<265;v+=49)a.r(x+1,v,17,11,dark).hl(x+2,v,15,gold);
        }
        if(id==='reels')a.poly([[112,70],[169,22],[169,85],[112,85]],cream+'37');
        for(let x of [92,388])desk(a,x,trim);
        exhibit(a,id);refreshments(a,id);
        a.r(0,273,480,27,ink);
        for(let x of [0,272]){
            a.r(x,261,208,24,dark).r(x,264,208,6,wood).hl(x,264,208,sand).hl(x,272,208,ink);
            for(let u=x+11;u<x+208;u+=17)diamond(a,u,277,5,4,trim);
            herb(a,x===0?40:440,269,19,r()>.5?gold:rose);
        }
        for(let i=0;i<5;i++)a.r(208,270+i*6,64,5,'#a57556').hl(208,270+i*6,64,sand);
        if(night)a.r(0,0,480,300,'#211e5547');
        for(let x of [37,443]){
            a.vl(x,95,23,ink).r(x-7,113,15,18,ink).r(x-5,115,11,13,gold)
              .r(x-4,117,9,8,cream).r(x-6,111,13,3,wood).vl(x,114,15,bronze)
              .hl(x-6,121,13,bronze).hl(x-7,129,15,sand).ell(x,132,2,2,wood);
            GizaArrival.halo(g,x,120,night?72:39,'#ffb245',night ? .46 : .26);
        }
        return canvas;
    }
    const reflections={
        framer:[167,32,302,65],buttons:[166,30,309,70],stamps:[164,30,316,73],
        violin:[209,49,285,68],drums:[165,48,309,44],ceramics:[169,28,311,28],
        cases:[177,62,303,62],parcels:[171,31,291,65],carver:[172,32,304,72]
    };
    function live(a,id,t,hour){
        if(id==='oven'||id==='clay'){
            for(let i=0;i<12;i++){
                const x=207+i*6,h=Math.max(1,round(7+3*sin(t*4+i)+6*(sin(i*PI/11)+sin(i*2+t*5))));
                a.poly([[x-5,89],[x+2,86-h],[x+6,89]],i%2?gold:'#ff7837').hl(x-3,88,7,cream);
            }
            GizaArrival.halo(a.g,240,80,56,'#ff9738',.28+.08*sin(t*7));
        }else if(id==='radio'){
            for(let i=0;i<55;i++)a.px(213+i,55+round(7*sin(i*.27-t*4)*cos(i*.6+t)),mint);
        }else if(id==='watches'){
            const k=sin(t*3)*8;
            a.line(240,63,240+k,83,gold).ell(240+k,83,4,4,gold);
            for(let x of [184,240,296]){
                const y=x===240?41:60;
                for(let [i,len] of [[hour*PI/6,8],[hour*PI*2,14]]){
                    a.line(x,y,x+sin(i)*len,y-cos(i)*len,ink);
                }
                a.ell(x,y,2,2,red);
            }
        }else if(id==='fountain'){
            for(let x of [185,240,295]){
                a.vl(x-1,55,25,sky).vl(x,55,25,mint).vl(x,55+round((4*t+x)%5)*4,5,white);
                a.hl(x-6,80,14,white).hl(x-4+sin(t*5)*3,82,7,mint);
            }
        }else if(id==='reels'){
            const x=round(174+(t*11)%128);
            a.poly([[x-8,76],[x+9,76],[x+5,80],[x-6,80]],dark)
             .poly([[x,59],[x+1,75],[x+8,75]],white).vl(x-1,58,19,ink);
        }else if(id==='wheels'){
            const u=sin(t*2)*7,v=cos(t*2)*7;
            a.line(240-u,69-v,240+u,69+v,cream).hl(237+u,69+v,6,ink);
        }else if(id==='florist'||id==='seeds'){
            const x=round(235+62*sin(t*.68)),y=round(49+10*cos(t*2.1)+2*sin(t*4));
            const wing=round(1+abs(sin(t*9))*3);
            for(let side of [-1,1]){
                a.line(x,y,x+side*wing,y-3,ink).line(x,y+1,x+side*wing,y-2,gold)
                 .line(x,y+1,x+side*wing,y,cream);
            }
            a.vl(x,y-1,4,coal);
        }else if(id==='reed'){
            for(let i=0;i<3;i++)for(let j=0;j<10;j++){
                const x=163+i*55+j*5,y=87-i%2*6;
                a.line(x,y,x+round(2*sin(t*2+j*.3+i)),y+3,cream);
            }
        }else if(id==='news'){
            // The corner of the evening edition lifts in the window draft.
            const k=round(2+5*abs(sin(t*1.2)));
            a.poly([[90-k,158],[90,158-k],[90,158]],coal)
             .poly([[90-k,158],[90,158-k],[90-k,158-k]],sand);
        }else if(id==='school'){
            for(let i=0;i<8;i++)a.px(273+sin(i+t)*12,85+(i*7+t*4)%13,white+'82');
        }
        if(['tea','oven','fruit','canteen'].includes(id)){
            for(let i=0;i<12;i++)a.px(395+2*cos(t*3+i*.5),147-i,white+'ac');
        }
        if(reflections[id]){
            const [x,y,u,v]=reflections[id];
            if(sin(t*1.4)>.94)glint(a,x,y);
            if(sin(t*1.4)<-.95)glint(a,u,v);
        }
        for(let i=0;i<16;i++){
            const x=38+(i*151)%402+4*sin(i+t*.7),y=230-(i*33+t*5)%126;
            if(sin(i+t)>.1)a.px(x,y,cream+'bf');
        }
    }
    let baked,key;
    function draw(g,id,t=0,hour=12){
        if(!plans[id])return;
        const night=hour<6||hour>=18;
        if(key!==id+night){baked=bake(id,night);key=id+night;}
        g.fillStyle=ink;g.fillRect(-320,-200,1120,700);g.drawImage(baked,0,0);
        CairoDepth.interior(g,baked);
        live(pa(g),id,Game.set.motion?0:t,hour);
    }
    return {draw};
})();
