// Chapter staging. Everything is rendered at the native pixel scale. The
// dialogue or trip owns the clock, input and save. No cut changes the route.
const Director=(()=>{
    const {round:R,floor:F,max,min,abs,sin,cos,PI}=Math;
    const ink='#0a142a',slate='#26344e',blue='#40637d',wood='#562f35',bronze='#965038',
        sand='#e49853',gold='#ffbe58',cream='#fff4c9',mint='#7de5c6',teal='#177e84',
        red='#c8453c',shade='#10152d7c';
    const {label,halo}=GizaArrival;
    const clip=v=>min(1,max(0,v));
    function ease(t,a=0,b=1){const u=clip((t-a)/(b-a));return u*u*(3-2*u);}
    const still=()=>!!Game.set.motion;
    const actor=(g,sheet,x,y,dir,t,walk=false,k=1,carry=false)=>{
        const img=GizaArt.preview(sheet,dir,carry?'carry':walk?'walk':'idle',
            F((walk?18:3.4)*t)%12,!still()&&t%4.6<.11);
        pa(g).ell(x,y,10*k,2*k,shade);
        g.drawImage(img,R(x-22*k),R(y-36*k),R(img.width*k),R(img.height*k));
    };
    const starts=new WeakMap();
    function age(key,t,hold=3.5){
        if(still())return hold;
        if(!starts.has(key))starts.set(key,t);
        return max(0,t-starts.get(key));
    }
    function crate(a,x,y,w=28,h=21){
        a.r(x-1,y-h-1,w+2,h+2,ink).r(x,y-h,w,h,bronze)
            .r(x+3,y-h+2,w-6,h-4,wood).line(x,y-h,x+w-1,y-1,sand)
            .line(x+1,y-h,x+w-2,y-2,bronze).vl(x+1,y-h,h,sand).hl(x,y-h,w,gold);
    }
    function wind(a,x,y,t){
        a.vl(x,y,49,ink).vl(x-1,y,49,sand).ell(x,y-1,2,2,gold);
        for(let j=0;j<29;j++){
            const d=R(2.5*sin(t*4-j*.22))*min(1,j*.08);
            a.vl(x+j+1,y+d,5,red).vl(x+j+1,y+d+5,5,cream).vl(x+j+1,y+d+10,5,slate);
        }
    }
    function water(a,t,y,h,day=true){
        a.r(0,y,480,h,day?'#317993':'#293859').hl(0,y,480,day?'#91d7c8':'#55517e');
        for(let j=0;j<75;j++){
            const u=R((511+j*53-((t*(7+j%17))%511))%511)-23,v=F(j*19.09)%h;
            a.hl(u,y+v,j%21+3,j%3?(day?'#70c6cf88':'#927dab79'):'#14295170');
        }
    }
    function launch(g,c,x,y,t,progress,pier,onFoot){
        const a=pa(g);
        g.save();g.translate(R(x),R(y+sin(t*3)*1.3));
        for(let j=0;j<8;j++)a.hl(-115+j*4+R(7*sin(t+j)),j*2,206-j*12,j%3?shade:'#92f6ed81');
        a.poly([[-100,-31],[63,-30],[103,-43],[90,-24],[69,-6],[44,0],[-78,0],[-97,-13]],ink)
            .poly([[-98,-29],[63,-28],[98,-39],[80,-17],[69,-9],[-83,-9],[-94,-15]],teal)
            .hl(-97,-28,160,cream).hl(-90,-13,160,'#5ecdb2').line(57,-26,98,-37,cream)
            .r(-79,-8,143,5,red).hl(-92,-22,141,gold);
        a.r(-84,-67,133,5,ink).r(-83,-68,131,4,cream).hl(-78,-69,112,gold)
            .r(1,-64,42,36,ink).r(4,-62,36,32,cream).r(7,-59,31,19,slate)
            .r(21,-59,2,19,cream).line(26,-57,34,-45,blue).vl(-73,-63,33,ink).vl(-72,-63,33,gold);
        for(let i=0;i<4;i++){
            const u=-68+i*36;
            a.ell(u,-18,6,8,ink).ell(u,-18,3,4,teal).hl(u-3,-24,6,blue);
        }
        wind(a,8,-112,t);crate(a,48,-30,23,16);
        const board=1-onFoot;
        const foot=R(-30+(1-board)*35);
        if(onFoot<.2)actor(g,c.sheet,-49+31*board,foot,progress<.5?DIR.right:DIR.left,t,pier&&board<1,1);
        a.hl(-97,-28,97,ink).hl(-96,-27,98,cream);
        a.r(9,-54,7,8,wood).hl(8,-56,10,cream).r(32,-86,4,20,ink)
            .line(7,-106,-64,-69,slate).line(7,-106,61,-30,slate);
        for(let j=0;j<3;j++)a.hl(52,-36-j*5,16,wood);
        for(let i=0;i<6;i++)a.hl(-96+i*20,-26,14,'#7dfade6b');
        if(!pier){
            for(let i=0;i<18;i++){
                const f=(t*1.5+i*.39)%1;
                a.hl(-99-R(f*77),R(-6+i%8-7*sin(PI*f)),R(13*(1-f)),cream);
            }
        }
        g.restore();
    }
    function birds(a,t){
        for(let j=0;j<5;j++){
            const u=R(395-j*16-t*6)%545,v=R(20+j%3*5+sin(t+j)*3),k=R(3*sin(t*4+j*.53));
            a.line(u-4,v-k,u,v,ink).line(u,v,u+4,v-k,ink);
        }
    }
    function wheel(a,x,y,r,t){
        a.ell(x,y,r+1,r+1,wood).ell(x,y,r-3,r-3,bronze).ell(x,y,r-5,r-5,'#425261');
        for(let j=0;j<12;j++){
            const u=t*.26+PI*j/6,xx=x+R(r*cos(u)),yy=y+R(r*sin(u));
            a.line(x,y,xx,yy,wood).line(x+1,y-1,xx,yy-1,sand)
                .r(xx-3,yy-3,7,5,wood).hl(xx-2,yy-3,5,gold);
            if(j%2&&xx<x&&yy<y+25)for(let i=0;i<3;i++)a.vl(xx-1+i*2,yy+3+F((i*.2+t*3)%1*19),3,'#b0f2df96');
        }
        a.ell(x,y,7,7,wood).ell(x,y,5,5,gold).ell(x,y,2,2,ink);
    }
    function boatArrival(g,c,t,ch){
        const a=pa(g);
        water(a,t,103,43);
        const arrive=ease(t,0,2.9),x=R(125+100*arrive),yy=R(112+sin(t*2));
        if(ch===11){
            const u=R(380-110*(1-Math.exp(-t*.42)));
            a.poly([[u-60,84],[u+53,84],[u+43,97],[u-44,97]],wood).hl(u-58,85,110,gold)
                .vl(u,13,72,ink).poly([[u-46,9],[u+34,79],[u-21,66]],gold)
                .poly([[u-41,12],[u+25,74],[u-19,58]],cream).poly([[u-31,19],[u+9,65],[u-21,57]],'#2874a8')
                .line(u-46,8,u+42,85,ink).hl(u-39,99,69,mint);
        }
        // A moving deck frames the bend in the river.
        a.r(0,113,480,30,wood).hl(0,113,480,sand);
        for(let j=0;j<6;j++)a.hl(0,116+j*4,480,bronze);
        for(let j=0;j<5;j++)a.r(j*109+21,88,4,28,ink).vl(j*109+21,89,28,sand);
        a.hl(0,88,480,ink).hl(0,89,480,gold);
        wind(a,46,64,t);
        actor(g,c.sheet,x,yy+7,arrive<1?DIR.right:DIR.up,t,arrive<1,1.5);
        if(ch===12){
            for(const i of [307,333])a.r(i,76,4,45,wood).vl(i,76,44,gold);
            a.r(305,75,34,6,wood).r(306,76,32,3,sand).r(302,97,39,5,wood).hl(302,97,39,cream);
            const dx=R(9*sin(t*1.6));
            for(let i=0;i<4;i++)a.ell(360+dx,119-i*2,17-i,4,bronze).hl(349+dx,116-i*2,23,gold);
            actor(g,VoyageLife.make(c.f.ch12_crew==='nour'?'nour':'survey captain'),393,120,DIR.left,t,false,1.5);
        }else{
            const coffee=ch===10&&c.dialog.who==='Colonel Radwan';
            actor(g,VoyageLife.make(coffee?'radwan':'Captain Ramzi'),305,yy+7,DIR.left,t,false,1.5);
            if(coffee){
                a.r(264,101,25,3,wood).vl(276,103,12,ink).r(271,94,11,6,cream).hl(271,94,11,wood);
                for(let j=0;j<6;j++)a.hl(275+R(2*sin(t*2+j)),91-j*2,2,'#ffe0bbb5');
            }
            if(ch===10&&c.dialog.who==='The morning edition'){
                a.r(272,85,18,15,slate).r(273,86,16,13,cream).hl(274,87,14,red);
                for(let i=0;i<4;i++)a.hl(275,90+2*i,11,wood);
            }
        }
        crate(a,18,132,57,35);crate(a,431,135,41,29);
    }
    function train(a,c,t){
        // A sliver of beak appears through the lid on the opposite seat.
        for(let j=0;j<4;j++){
            const u=R(-t*130%165)+j*165;
            a.r(u,71,5,44,wood).hl(u-4,75,13,gold);
        }
        a.r(0,0,480,8,wood).hl(0,7,480,gold).r(0,96,480,47,'#433044').r(0,97,480,9,bronze)
            .hl(0,97,480,gold).r(0,104,480,7,wood);
        for(const x of [0,215,452])a.r(x,0,28,100,wood).r(x+3,0,19,96,bronze).vl(x+3,0,96,gold);
        actor(a.g,c.sheet,92,140,DIR.right,t,false,2.8);
        actor(a.g,VoyageLife.make('bird keeper'),388,140,DIR.left,t,false,2.8);
        const lift=ease(t,.65,1.4),v=R(76-17*lift-sin(t*3)*lift);
        a.r(147,115,189,24,wood).r(144,114,196,8,sand).hl(144,114,196,cream)
            .r(249,79,79,34,ink).r(251,82,75,30,'#c17c49').r(288,82,10,30,sand)
            .hl(251,94,75,wood).r(248,74,80,10,wood).hl(248,75,79,gold)
            .poly([[250,v],[327,75],[327,81],[250,81]],ink);
        if(lift>.52){
            a.ell(279,v+13,10,7,cream).r(273,v+10,3,3,ink)
                .poly([[270,v+10],[272,v+16],[256,v+15]],gold).line(256,v+15,270,v+14,bronze);
        }
        a.poly([[245,v-5],[329,71],[329,77],[245,v+1]],bronze).line(245,v-5,329,71,gold)
            .r(245,81,88,5,bronze).hl(246,81,86,cream).r(299,91,17,17,cream)
            .r(302,95,10,3,teal).hl(302,101,9,slate).hl(302,103,6,slate);
        a.r(165,107,48,5,cream).hl(168,110,41,bronze).r(184,103,18,3,teal);
        for(let s of [-1,1]){
            const x=s<0?4:433;
            a.r(x,62,43,79,ink).r(x+3,65,37,74,teal).vl(x+5,65,71,mint).hl(x+6,80,30,ink)
                .r(x+5,84,32,49,'#154965').hl(x+6,114,30,blue);
        }
        a.r(13,11,197,7,'#dafff01c').r(252,11,189,7,'#dafff01c');
        halo(a.g,287,76,69,'#ffb13a',.36);
    }
    function horse(a,c,t){
        const y=R(68+sin(t*1.7)*3);
        actor(a.g,c.sheet,188,122,DIR.right,t,false,2);
        a.ell(358,118,91,7,shade).r(313,77,10,42,wood).r(387,78,10,41,wood)
            .r(322,75,11,44,bronze).r(397,74,10,45,bronze).hl(319,119,14,ink).hl(394,119,14,ink)
            .ell(358,77,64,25,wood).ell(355,74,63,24,bronze).ell(360,67,39,7,'#b56538')
            .poly([[309,86],[260,y-27],[248,y-30],[271,y-42],[332,58]],wood)
            .poly([[300,83],[258,y-17],[256,y-32],[269,y-39],[321,61]],bronze)
            .poly([[242,y-30],[269,y-37],[272,y-47],[279,y-33],[269,y-14],[238,y+10],[225,y+7],[222,y-4]],wood)
            .poly([[244,y-30],[262,y-32],[266,y-42],[268,y-28],[260,y-18],[235,y+7],[226,y+2],[224,y-3]],bronze)
            .ell(231,y+3,10,6,'#dca47b').ell(227,y+2,2,2,wood).ell(251,y-19,3,3,ink)
            .px(250,y-20,cream).line(232,y-10,245,y+1,gold).line(248,y-23,259,y-12,teal)
            .line(246,y-9,340,72,ink).line(245,y-8,340,73,gold)
            .r(339,52,40,22,ink).r(341,54,36,18,teal).hl(340,69,37,gold)
            .line(419,65,435,87,wood).line(435,87,442+R(5*sin(t*2)),108,wood)
            .line(197,89,215,y+11,slate).line(198,88,215,y+9,cream).ell(218,y+9,5,3,'#d98d58');
        for(let j=0;j<8;j++)a.line(274+j*6,y-29+R(j*2.7),277+j*6,y-16+R(j*2.7),wood);
        a.r(337,51,42,6,'#244641').hl(338,51,39,gold).hl(339,73,41,gold);
        for(let j=0;j<5;j++)a.r(342+8*j,67,4,5,cream).hl(342+8*j,65,4,red);
        a.line(329,87,340,96,wood).line(340,96,351,96,wood).line(351,96,358,79,wood);
        for(let x of [312,321,386,396])a.r(x,113,11,6,wood).hl(x,114,11,cream);
    }
    function foreground(g,c,t,ch){
        const a=pa(g),q=ease(t,.05,2.1);
        if(ch>=10&&ch<=12)return boatArrival(g,c,t,ch);
        if(ch===8)return train(a,c,t);
        if(ch===113)water(a,t,93,47);
        a.r(0,112,480,30,ch===14?slate:'#714149').hl(0,112,480,sand);
        for(let i=0;i<35;i++)a.hl(i*39%480,115+i*29%22,4+i%18,i%3?'#f2bd673c':shade);
        if(ch===9)return horse(a,c,t);
        if(ch===4||ch===6||ch===14){
            const van=ch===4||ch===6&&!['truck','vasse'].includes(c.f.ch5_ride);
            const type=van?'convoy':ch===6&&c.f.ch5_ride==='vasse'?'deal':'supply';
            const x=R(80+q*86);
            g.save();g.translate(x,117);g.scale(.76,.76);GizaMotor.truck(g,0,0,type,q*8,van?ease(t,1.35,2.05):0,van&&t<1.85?c.sheet:null);g.restore();
            if(ch===14){
                for(let i=0;i<3;i++){
                    const u=282+i*76; a.r(u,45,4,75,ink).r(u-10,43,25,9,ink);
                    if(t>.26+i*.46){
                        a.r(u-8,44,21,5,cream).poly([[u-7,51],[u+11,51],[u+35,119],[u-32,119]],'#ffed9b37');
                        halo(g,u,52,62,gold,.55);
                    }
                }
                crate(a,31,130,30,26);
                const kneel=GizaArt.preview(VoyageLife.make('cook'),DIR.left,'low',F(t*5)%12);
                g.drawImage(kneel,369,83,53,48);
                a.r(347,119,38,6,wood).r(349,110,28,10,ink).hl(348,112,32,gold)
                    .r(355,105,8,7,bronze).r(368,104,8,8,bronze)
                    .line(390,111,375,107+R(2*sin(t*5)),sand).line(390,112,375,108+R(2*sin(t*5)),sand);
                halo(g,365,96,49,'#ffc052',.44);
            }else{
                wind(a,384,70,t);crate(a,404,127,39,34);
                if(ch===6){
                    a.r(402,44,51,63,ink).r(404,46,47,60,red).r(408,49,39,24,cream)
                        .r(410,52,35,17,slate).hl(414,55,28,gold).r(416,60,21,3,mint)
                        .line(452,55,463,66,wood).vl(463,66,50,wood).hl(449,115,14,wood);
                    label(g,'FUEL',427,77,cream,'center');
                }
                a.r(337,93,5,25,ink).hl(280,93,99,cream);
                for(let i=0;i<6;i++)a.r(280+i*17,93,8,4,red);
            }
            const step=ease(t,1.9,3.65);
            if(step>0)actor(g,c.sheet,x+step*82,110+step*17,DIR.right,t,step<1,1+step*.36);
            actor(g,VoyageLife.make('guard '+ch),309,121,DIR.left,t,false,1.48);
            return;
        }
        if(ch===5){
            wheel(a,332,76,40,t);
            a.r(326,76,11,43,wood).vl(326,76,40,gold);
            a.r(221,108,68,10,wood).hl(221,108,68,sand);
            actor(g,VoyageLife.make('breakdown mechanic'),395,119,DIR.left,t,false,1.4);
            crate(a,52,123,45,24);a.r(225,93,57,7,bronze).hl(225,93,58,gold).vl(229,100,16,ink).vl(276,100,16,ink)
                .ell(250,87,15,7,teal).ell(250,83,16,5,mint).ell(250,83,14,3,teal);
        }else if(ch===7){
            a.r(325,67,155,47,wood).r(322,62,158,8,sand).hl(322,62,158,gold);
            for(let i=0;i<4;i++)a.r(330+38*i,77,29,33,bronze).r(335+38*i,80,20,28,ink)
                .r(338+38*i,83,14,20,sand).vl(344+38*i,82,20,wood).hl(338+38*i,94,14,wood);
            halo(g,458,92,43,gold,.5);
            actor(g,VoyageLife.make('roof weaver'),386,68,DIR.left,t,false,1.2);
            for(let i=0;i<57;i++){
                const v=R(65+sin(t*3+i*.14)*3);
                a.vl(353+i,v,37,red).vl(353+i,v+4,28,bronze).vl(353+i,v+7,21,teal).vl(353+i,v+37,3,cream);
                if(i%9===0)a.vl(353+i,v+8,19,gold);
            }
            crate(a,307,124,29,26);
        }else if(ch===13){
            a.r(363,32,9,84,wood).vl(363,36,74,sand).line(328,72,389,63,wood)
                .line(328,73,389,64,bronze).line(349,73,321,114,wood).line(362,71,335,114,wood);
            for(let i=0;i<6;i++)a.hl(324+4*i,110-6*i,13,gold);
            for(let j=0;j<18;j++){
                const u=R(366+50*sin(j*13)),v=R(31+17*cos(j*5)+sin(t+j)*2);
                a.ell(u,v,19,12,'#13594e').ell(u,v-4,15,9,'#507046').ell(u+5,v+3,2,3,gold);
            }
            actor(g,VoyageLife.make('Bishoy'),340,71,DIR.right,t,false,1.25);
            a.r(356,44,7,11,ink).r(357,45,5,8,mint).line(350,55,357,51,sand);
            for(let i=0;i<3;i++)a.r(359+i*3,39-i*3,2,3+i*3,cream);
        }else if(ch===113){
            a.r(286,12,194,101,wood).r(298,24,179,64,ink).hl(286,13,194,sand);
            actor(g,VoyageLife.make('freight window'),372,91,DIR.left,t,false,1.6);
            const v=R(7+q*45);
            a.line(401,25,382,v,cream).line(401,25,445,v,cream).r(381,v,71,18,sand);
            label(g,'CLOSED',416,v+3,ink,'center');
            a.r(281,88,199,10,bronze).hl(281,88,199,gold);crate(a,336,129,37,32);
            a.vl(305,24,64,bronze).vl(307,24,64,sand).vl(460,24,64,bronze).hl(308,75,151,bronze)
                .r(313,78,21,9,cream).hl(313,80,21,wood);
            halo(g,336,54,46,'#ffbe58',.28);
        }
        actor(g,c.sheet,108+R(86*q),123,DIR.right,t,q<1,1.56);
    }
    function opening(g,c){
        const a=pa(g),ch=c.ch===13&&c.f.ch13_bypass?113:c.ch,t=age(c.dialog,c.t,4.2);
        a.r(0,0,480,300,ink);
        // The vista and foreground live at different distances from the lens.
        // They settle rather than drifting away during a long reading pause.
        VoyageArt.vista(g,c,-R(36*ease(t,0,5)),0,516,142);
        if(ch!==4&&ch!==14)birds(a,t);
        if(ch===7){
            g.save();g.globalCompositeOperation='multiply';a.r(0,0,480,136,'#ffbbaf');g.restore();
            halo(g,196,50,100,'#ffb850',.44);
        }
        foreground(g,c,t,ch);
        a.r(0,0,480,5,ink).r(0,136,480,48,'#0b1b30').hl(0,136,480,bronze).hl(16,136,448,gold);
        label(g,'CHAPTER '+Voyage.roman[c.ch]+'    /    '+c.def.title.toUpperCase(),18,141,mint);
        const name=Txt.make(c.def.subtitle,cream,Txt.BIG);
        g.drawImage(name,17,152,min(440,name.width),26);
        const i=c.route.length-2;
        if(i>=0)label(g,'From '+Voyage.definition(c,c.route[i]).title,460,141,'#bcd4e5','right',186);
    }
    function ride(g,c){
        const a=pa(g),r=c.ride,t=still()?.5:clip(r.t/r.dur),s=ease(t,.17,.82),p=r.p;
        const waterway=[10,11,12].includes(c.ch)||c.ch===13&&c.f.ch13_bypass;
        const below=c.ch===14&&c.f.descended,travel=R(s*760);
        a.r(0,0,480,300,ink);
        g.save();g.beginPath();g.rect(0,28,480,210);g.clip();
        if(below){
            for(let x=-travel%94-94;x<480;x+=94){
                a.r(x,29,93,181,slate).r(x+6,36,82,158,'#192b4d').hl(x,195,91,teal);
                for(let j=0;j<8;j++)a.hl(x+6,52+j*18,83,ink);
                a.r(x+25,41,44,147,blue).r(x+29,45,36,137,slate);
                for(let i=0;i<6;i++)a.ell(x+47,57+21*i,7,7,ink).ell(x+47,57+21*i,6,6,teal).vl(x+47,50+21*i,16,slate);
                halo(g,x,90,79,'#7dd7ff',.46);
            }
        }else VoyageArt.vista(g,c,-R(74*s),26,554,171);
        const foot=t<.5?1-ease(t,.01,.165):ease(t,.84,.999);
        const x=R(188+99*s),t0=r.dur*t;
        if(waterway){
            const pier=t<.19||t>.82;
            water(a,t0,168,72,c.hour()<18&&c.hour()>6);
            launch(g,c,x,206,t0,t,pier,foot);
            const offset=R(640*(t<.5?-s:1-s));
            a.r(0,223,480,15,wood).hl(0,223,480,sand);
            const dock=t<.5?177+offset:319+offset;
            if(abs(offset)<260){
                a.r(dock-84,206,165,34,wood).hl(dock-84,206,165,cream).hl(dock-84,208,165,sand);
                for(let i=0;i<7;i++)a.vl(dock-81+23*i,210,30,bronze);
                a.r(dock+56,177,11,42,wood).vl(dock+56,177,42,gold).hl(dock+56,190,11,sand);
                if(foot>=.2)actor(g,c.sheet,x-18-31*foot,176+foot*35,t<.5?DIR.right:DIR.left,t0,true,1);
            }
        }else{
            a.r(0,191,480,51,below?'#273356':'#805054').hl(0,191,480,below?mint:sand);
            for(let i=0;i<63;i++){
                const u=(541+67*i-travel%541)%541,v=194+F(i*16.6%43);
                a.hl(u-27,v,6+i%21,i%4?shade:'#ffc25c5b');
            }
            if(c.ch===14){
                actor(g,c.sheet,240,212,DIR.right,t0,true,2);
                halo(g,240,164,127,gold,.2);
            }else{
                for(let j=0;j<4;j++){
                    const u=R(291*j+37-travel%291);
                    a.r(u,130,4,61,ink).vl(u,132,59,bronze).hl(u-8,129,19,ink)
                        .hl(u+1,133,7,cream).hl(u+1,132,7,wood);
                    if(c.hour()>18||c.hour()<6)halo(g,u+3,133,40,gold,.55);
                }
                const door=t<.5?1-ease(t,.14,.225):ease(t,.79,.88);
                GizaMotor.truck(g,x,211,'convoy',s*43,door,foot<=.005?c.sheet:null);
                if(foot>.005)actor(g,c.sheet,x+(t<.5?-47:47)*foot,201+24*foot,DIR.right,t0,true,1.36+.35*foot);
            }
        }
        // A moving foreground element gives the near lane its own speed.
        const mark=R(581-672*s);
        if(mark>-55&&mark<535){
            a.r(mark-7,22,12,235,ink).vl(mark+2,22,231,wood).hl(mark-7,94,12,bronze);
            if(!below)wind(a,mark,42,t0);
            else halo(g,mark,116,68,'#6efeee',.25);
        }
        g.restore();
        label(g,c.def.title.toUpperCase(),14,8,mint,'left',220);
        label(g,c.def.districts[p.d],466,8,cream,'right',215);
        a.hl(0,26,480,bronze).r(0,238,480,3,slate).r(0,238,R(480*t),3,gold);
        const title=Txt.make(p.name,cream,Txt.BIG);
        g.drawImage(title,14,249,min(350,title.width),28);
        label(g,'E   Skip',463,258,mint,'right',90);
    }
    // Once the train or road scene has established the coast, cut from the
    // carriage window to the actual boat on the same clock as the map.
    function alex(g,c){
        const d=c.dialog,w=Game.VW,h=Game.VH,a=pa(g);
        if(d?.who!=='The Eastern Harbour')return AlexCoast.arrival(g,c);
        const t=age(d,c.t),k=min(w/280,h/162),cx=R(1144-27*(1-ease(t,0,3.2)));
        g.save();g.translate(R(w/2)-cx*k,R(h*.47)-166*k);g.scale(k,k);
        AlexCoast.draw(g,c,cx-w/(2*k)-2,cx+w/(2*k)+2);
        g.restore();
        // Foreground dock, mooring and coil. Porters load the opposite quay.
        const Y=R(h*.555);
        a.r(0,Y,w,h-Y,'#613742').hl(0,Y,w,gold);
        for(let i=0;i<12;i++){
            a.hl(0,Y+6+i*7,w,wood).hl(i*79%w,Y+2+i*7,98,'#fcb66154')
                .vl(i*59%w,Y+i*7,6,wood).px(i*59%w+2,Y+3+i*7,gold);
        }
        actor(g,AlexView.cast(42),w*.88-39*ease(t,0,2),Y+6,DIR.left,t,t<2,1.2,true);
        const X=R(w*.11);
        a.ell(X,Y+4,23,5,ink).r(X-13,Y-22,26,23,slate).ell(X,Y-21,18,6,ink)
            .ell(X,Y-23,18,5,blue).hl(X-9,Y-26,18,cream);
        for(let j=0;j<3;j++)a.hl(X-14,Y-13+j*4,29,sand).hl(X-14,Y-12+j*4,29,gold);
        crate(a,w-65,Y+11,49,32);
        for(let j=0;j<3;j++)a.ell(X+56,Y+17-j*3,32,9,wood).ell(X+56,Y+16-j*3,31,8,sand).ell(X+56,Y+16-j*3,25,6,bronze);
        a.line(X+3,Y-6,X+41,Y+16,gold).line(X+3,Y-5,X+41,Y+17,bronze);
        a.r(w-112,Y+13,35,29,teal).r(w-108,Y+16,27,15,wood).hl(w-109,Y+14,29,cream);
        a.poly([[0,0],[13,0],[18,Y],[0,Y]],shade);
    }
    // At the counter, Dina switches between phones and the player moves in
    // to sign. Separate from the live room, which retains every interactable.
    function counter(g,c){
        if(c.dialog?.who!=='Dina'||c.room!=='launch'||Array.isArray(c.dialog.next))return;
        const w=Game.VW,h=Game.VH;
        if(h<226||w<316)return;
        const phone=c.dialog.text.includes('One telephone'),ticket=c.dialog.text.includes('slides a ticket');
        if(!phone&&!ticket)return;
        const a=pa(g),t=age(c.dialog,c.t,2),q=ease(t,0,1.3),k=min(w/480,h/300),v=h;
        g.save();g.beginPath();g.rect(0,0,w,v);g.clip();
        g.translate(R(w*.5)-R(240*k),0);g.scale(k,k);
        a.r(-1500,-50,3480,1300,ink).r(0,5,480,146,wood);
        a.r(0,103,480,117,slate);
        for(let j=0;j<9;j++){
            a.hl(0,106+j*14,480,ink);
            for(let i=0;i<18;i++)a.vl(i*33+j%2*16,106+j*14,14,ink);
        }
        for(let i=0;i<3;i++){
            const x=i*157+8;
            a.r(x,9,150,84,bronze).r(x+4,12,142,76,ink).r(x+6,14,138,71,'#e7b281')
                .r(x+6,45,138,40,'#3c759c').hl(x+6,44,138,cream);
            for(let j=0;j<7;j++)a.hl(x+9+(j*31)%70+R(6*sin(t+j)),50+j*5,27,'#8fcdb6');
            a.vl(x+75,12,74,wood).hl(x+3,36,144,wood);
        }
        a.r(25,77,56,61,ink).r(28,78,50,57,blue).hl(28,79,50,mint);
        for(let j=0;j<2;j++)a.r(31,84+j*22,43,19,slate).r(45,87+j*22,14,7,gold).hl(47,89+j*22,9,wood);
        actor(g,c.sheet,104+q*31,137,DIR.right,t,q<1,2.44);
        actor(g,AlexView.cast('launch'),317,110,DIR.left,t,false,2.48);
        a.r(183,103,310,103,wood).r(181,98,302,22,bronze).hl(181,97,309,gold).hl(181,116,302,sand);
        a.r(194,99,47,15,cream).hl(203,103,21,bronze).hl(203,107,29,blue);
        for(const x of [269,375]){
            const lift=phone&&x===269?q:0,u=x+R(lift*24),y=R(88-lift*35);
            a.r(x-17,91,35,14,ink).r(x-14,93,29,9,slate).ell(x,96,7,4,gold).ell(x,96,4,2,ink);
            for(let i=0;i<28;i++)a.hl(x+R((u-x)*i/27+sin(i*1.6)*2)-12,96-R((96-y)*i/27),3,ink);
            a.r(u-20,y-5,40,5,ink).r(u-20,y-6,40,2,blue).r(u-21,y-4,9,8,ink).r(u+13,y-4,9,8,ink);
        }
        for(let i=0;i<3;i++)a.r(193+96*i,125,88,58,bronze).r(196+96*i,128,82,52,wood)
            .hl(197+96*i,129,81,sand).hl(221+96*i,143,27,ink).hl(220+96*i,141,29,gold);
        for(const x of [73,405]){
            a.vl(x,0,29,ink).r(x-9,28,19,12,ink).r(x-7,29,15,8,cream).hl(x-10,38,21,gold);
            halo(g,x,37,77,'#ffc765',.55);
        }
        a.r(194,9,94,22,wood).r(196,11,90,18,ink);label(g,'LAUNCHES',240,14,cream,'center');
        a.r(400,95,69,16,wood).r(403,93,64,15,cream).hl(406,96,56,teal).hl(406,100,37,bronze);
        if(phone)a.line(297,78,302,70,teal).line(299,78,303,69,mint);
        if(ticket){
            const u=R(306-106*q),y=R(96+4*q);
            a.r(u,y,36,15,wood).r(u,y-1,35,14,gold).r(u+1,y,33,12,cream).hl(u+3,y+3,26,blue);
            for(let i=0;i<5;i++)a.px(u+18,y+i*3,ink);
            a.hl(u+4,y+7,11,red).hl(u+21,y+7,11,red);
        }
        g.restore();
    }
    function tram(g,c,u,d){
        const t=c.trip.t,phase=t<.5?1-ease(t,.05,.43):ease(t,2.25,2.65);
        AlexStreets.tram(g,u,807,d,t<.45||t>2.2);
        if(phase>.015){
            // The front door is centred 64 px ahead of the pantograph.
            const x=u+d*(64+phase*(t<.5?-16:19));
            actor(g,c.sheet,x,801+19*phase,d>0?DIR.right:DIR.left,t,true,.91+phase*.17);
        }
    }
    function taxi(g,c){
        const t=c.trip.t,exit=t>c.trip.duration-.61;
        if(still()||!exit&&t>.61)return;
        const w=Game.VW,h=Game.VH,q=exit?t-c.trip.duration+.61:.61-t;
        const a=pa(g),amount=ease(q,.01,.15),step=ease(q,.13,.54);
        // A curbside insert below the street view, within the ride's original duration.
        g.save();g.beginPath();g.rect(0,25,w,h-54);g.clip();g.globalAlpha*=amount;
        const k=min(2.25,w/226,(h-58)/94);
        a.r(0,0,w,h,shade);
        g.translate(R(w*.54),R(h*.6));g.scale(k,k);
        a.r(-420,1,840,44,slate).hl(-420,1,840,sand).hl(-420,3,840,bronze);
        GizaArrival.cab(g,0,0,0,amount,true);
        if(step>0)actor(g,c.sheet,-23-step*38,2+step*20,exit?DIR.left:DIR.right,q,true,.86+step*.37);
        g.restore();
    }
    function discovery(g){
        // Cut to the physical clues only after the relevant line has been
        // revealed. This insert sits beside the field of view, never on a reply.
        if(!Dlg.active||Dlg.choosing()||Game.VW<364||Game.VH<237)return;
        const wages=Story.cur==='c1a_arr_wages';
        if(!wages&&Story.cur!=='c1a_arr1')return;
        const text=Dlg.pages[Dlg.page].join(' ').slice(0,F(Dlg.shown));
        const keyword=wages?'folded sheet':'boots';
        if(!text.includes(keyword)&&!Dlg.pages.slice(0,Dlg.page).some(page=>page.join(' ').includes(keyword)))return;
        const a=pa(g),t=age(Dlg.pages,Game.time),x=Game.VW-164;
        g.save();g.translate(x,39);
        a.r(2,4,150,100,shade).r(0,0,150,98,ink).r(2,2,146,94,sand).r(3,3,144,92,wood);
        g.beginPath();g.rect(3,3,144,92);g.clip();
        for(let j=0;j<21;j++)a.hl(j*71%140-25,j*29%95,62,'#ffbd7a31');
        for(const y of [25,53,81])a.hl(0,y,149,ink).hl(0,y+1,149,bronze);
        if(wages){
            const v=R((1-ease(t,0,.55))*15);
            a.r(13,7+v,97,85,ink).r(15,5+v,95,84,'#efca87').hl(15,5+v,95,cream)
                .hl(20,14+v,82,bronze).vl(60,6+v,83,'#a96036aa').hl(20,50+v,82,bronze);
            for(let i=0;i<40;i++){
                const x=22+F(i/10)*20,y=19+v+i%10*7;
                a.ell(x,y,2,3,wood).px(x,y-1,sand).hl(x+4,y,9,bronze).hl(x+5,y-2,5,wood);
            }
            a.vl(97,15+v,71,bronze).hl(20,10+v,25,wood);
            a.r(109,42,10,39,'#2c172d').r(108,42,7,38,bronze).vl(109,43,35,gold);
        }else{
            // Leather upper, welt and laces. Abdallah tilts the second sole
            // into direct light, bringing the chalky material out of the tread.
            a.ell(53,81,51,8,shade).poly([[24,13],[63,18],[62,50],[80,62],[82,76],[18,76],[17,51]],ink)
                .poly([[25,15],[61,20],[59,50],[76,62],[79,72],[21,72],[20,51]],'#a35735')
                .poly([[22,20],[44,19],[38,54],[46,69],[20,69],[20,50]],'#643539')
                .r(18,69,62,9,ink).hl(18,68,60,sand).hl(24,16,36,gold);
            for(let i=0;i<6;i++){
                const v=23+6*i;
                a.ell(46,v,2,2,ink).line(47,v,61,v+2,gold).line(46,v+2,61,v,bronze);
            }
            const u=R(85+10*ease(t,0,1.3));
            a.ell(u,32,19,25,ink).r(u-16,29,33,53,ink).ell(u,78,16,9,ink)
                .ell(u,32,16,22,bronze).r(u-13,30,27,51,bronze).ell(u,78,13,6,bronze);
            for(let i=0;i<8;i++){
                const v=18+8*i,span=i<1?9:i>3?11:14;
                a.r(u-span,v,span*2,5,ink).line(u-span,v,u,v+4,wood).line(u,v+4,u+span,v,wood);
                if(i!==2&&i!==5)a.hl(u-span+2,v+5,span*2-4,cream).px(u,v+4,cream);
                a.r(u+2+i%3,v+1,4,2,i%3?cream:sand);
            }
            a.r(39,70,7,3,cream).r(26,74,4,2,cream);
        }
        a.r(118,41,26,38,ink).r(121,43,20,30,gold).r(125,44,11,29,cream)
            .r(116,73,30,8,ink).hl(119,75,23,sand).r(116,36,30,8,ink).hl(118,37,27,gold)
            .line(118,39,128,20,ink).line(128,20,144,39,ink);
        halo(g,125,56,66+sin(t*5)*3,'#ffa63a',.95);
        g.restore();
    }
    // Match the existing curtain time exactly. A cancelled or locked door
    // never produces a frame. No separate timers can trap a reload.
    function leaves(g,reveal,tent,blueDoor){
        const w=Game.VW,h=Game.VH,q=clip(reveal),dx=R(w*.5*(1-q));
        if(dx<2||still())return;
        const a=pa(g),fill=blueDoor?'#224964':wood,lit=blueDoor?'#47849a':bronze;
        for(const side of [1,-1]){
            g.save();g.translate(side===1?0:w,0);g.scale(side,1);
            if(tent){
                const bottom=R(dx*(1-.4*q));
                a.poly([[0,0],[dx,0],[bottom,h],[0,h]],ink)
                    .poly([[0,0],[dx-4,0],[bottom-4,h],[0,h]],'#59404a');
                for(let j=0;j<8;j++){
                    const u=R(dx*j/8),v=R(bottom*j/8);
                    a.poly([[u,0],[u+R(dx*.07),0],[v+R(bottom*.05),h],[v,h]],'#814e40');
                }
                a.line(dx-5,0,bottom-5,h,sand);
            }else{
                a.r(0,0,dx,h,fill);
                for(let j=dx-15;j>0;j-=37)a.vl(j,0,h,ink).vl(j-1,0,h,lit);
                for(const y of [R(h*.19),R(h*.76)]){
                    a.r(0,y,dx,16,ink).r(0,y+2,dx,11,lit).hl(0,y+1,dx,sand);
                    for(let x=dx-16;x>0;x-=37)a.ell(x,y+7,3,3,ink).ell(x,y+6,2,2,gold);
                }
                a.vl(dx-4,0,h,ink).vl(dx-5,0,h,sand);
                a.ell(dx-25,h*.5,15,15,ink).ell(dx-25,h*.5,13,13,bronze)
                    .ell(dx-25,h*.5,11,11,gold).ell(dx-25,h*.5,8,8,ink).ell(dx-25,h*.5,4,4,sand);
            }
            g.restore();
        }
    }
    const campDoors=new WeakMap();
    for(const key of ['goInside','goOutside']){
        const original=Game[key];
        Game[key]=function(...args){
            const prior=this.fade,id=args[0]?.to||this.map?.key||'';
            const res=original.apply(this,args);
            if(this.fade&&this.fade!==prior&&!/SHAFT|TOMB|PIT|SERAPEUM/.test(id)&&!this.map?.up)
                campDoors.set(this.fade,{tent:/TENT|DORM/.test(id)});
            return res;
        };
    }
    const hud=GizaHud.draw;
    GizaHud.draw=function(g){discovery(g);return hud(g);};
    const subject=()=>Game.state==='voyage'?Voyage.currentGame:Game.state==='alex'?Alex.current:Game.state==='cairo'?Cairo.current:null;
    const update=Game.update,draw=Game.draw;
    let entry=null;
    Game.update=function(dt){
        const c=subject(),prior=c?.room,side=c?.inset,trip=c?.trip||c?.ride;
        if(entry&&(entry.c!==c||!c?.shade||still()||this.I.ok||this.I.back||this.I.menu))entry=null;
        const result=update.call(this,dt);
        if(c&&c===subject()&&!trip&&!still()&&c.shade>0&&
            (prior!==c.room||side!==c.inset))entry={c,duration:c.shade};
        return result;
    };
    Game.draw=function(){
        const result=draw.call(this);
        if(still())return result;
        if(this.state==='play'&&this.fade&&campDoors.has(this.fade)){
            const f=this.fade;
            leaves(this.g,f.done?ease(f.t,.22,.5):1-ease(f.t,0,.22),campDoors.get(f).tent,false);
        }else if(entry){
            const c=entry.c;
            if(c===subject()&&c.shade>0&&!c.dialog&&!c.show&&!c.game&&!c.activity&&!c.mode&&!c.trip&&!c.ride&&!c.banner)
                leaves(this.g,ease(1-c.shade/entry.duration),false,c.alex||c.ch>=10);
        }
        return result;
    };
    return {opening,ride,alex,tram,taxi,counter};
})();
