// Safiya's table, Tarek's station and the six masons' rescue route.
// All new marks are paint on the existing room and furniture canvases.
const GizaHavens=(()=>{
    const {PI,cos,sin,round,abs,max,min,floor,hypot}=Math;
    const ink='#181832',night='#253154',denim='#35627c',lagoon='#147181',patina='#50b4aa',
        blue='#84d8e1',jade='#91f3cf',cream='#ffefbd',brass='#f5b958',copper='#b76944',
        brick='#9f3944',wine='#632f48',teak='#80473c';
    const id=(m,name)=>m.ents.find(e=>e.id===name);
    const paint=e=>pa(e.spr.c.getContext('2d'));
    function bloom(A,x,y,r,col,opacity){
        const g=A.g,light=g.createRadialGradient(x,y,1,x,y,r);
        light.addColorStop(0,col);light.addColorStop(.47,col+'66');light.addColorStop(1,col+'00');
        g.save();g.globalCompositeOperation='screen';g.globalAlpha=opacity;
        A.r(x-r,y-r,r*2,r*2,light);g.restore();
    }
    function rosette(A,x,y,r,c,h){
        for(let i=-r;i<=r;i++){
            const n=r-abs(i);
            A.hl(x-n,y+i,n*2+1,c);
            if(n>1)A.hl(x-n+2,y+i,n*2-3,h);
        }
    }
    function lamplight(e,x,y,r,c) {
        e.light={x:x-e.x-e.w/2,y:y-e.y-e.d,r,c};
    }
    function brassPin(A,x,y){
        A.r(x-1,y-1,3,3,ink).r(x-1,y-1,2,2,copper).px(x-1,y-1,cream);
    }
    function dispatch(m,A) {
        // A slate for each driver with a wooden peg over their portrait.
        A.r(30,16,75,34,ink).r(31,17,73,31,teak).hl(31,17,73,brass)
            .r(33,19,69,27,'#735146').hl(34,31,67,'#c8854e').hl(33,21,68,ink);
        for(let i=0;i<5;i++){
            const x=35+i*13,y=i%2===0?21:23;
            A.r(x+1,y+1,11,20,wine).r(x,y,11,19,'#dfb377')
             .r(x+1,y+1,9,10,i===3?'#bc8b63':i%2?denim:lagoon)
             .hl(x+2,y+13,7,teak).hl(x+2,y+15,4,teak)
             .r(x+4,y-2,3,5,teak).vl(x+4,y-2,5,brass);
            if(i!==3){
                A.r(x+3,y+4,5,4,i%2?'#d09055':'#ffcb89').hl(x+3,y+4,5,night)
                 .r(x+2,y+8,7,3,i%2?cream:brick).px(x+4,y+6,ink);
            }
            A.r(x+7,y+15,2,2,i%2?brick:patina);
        }
        for(const x of [109,206]){
            // Jewel-tone drapes tied to the frame of the opening.
            for(let j=0;j<44;j++){
                const w=floor(3+abs(j-25)*.36),u=x+(x<160?5-w/2:0);
                A.hl(u,6+j,w+2,ink).hl(u+1,6+j,w,lagoon).hl(u+2,6+j,w*.4,patina)
                 .px(u+w-1,6+j,brass);
            }
            A.r(x,31,10,3,copper).hl(x,31,10,brass).vl(x+3,33,7,cream);
        }
        // The lanterns nearest the opening sit in front of the fabric.
        for(const x of [115,205]){
            A.vl(x,5,17,ink).r(x-4,22,9,16,ink).hl(x-5,22,11,brass)
             .r(x-3,24,7,10,'#ed753a').r(x-2,26,5,7,'#fff3a1').vl(x,26,6,'#fffce1')
             .hl(x-4,35,9,brass).hl(x-3,38,7,copper);
            bloom(A,x,30,20,'#ff8916',.56);
        }
        const rug=paint(m.ents.find(e=>e.spr?.flat));
        for(const sign of [-1,1])for(let i=0;i<4;i++){
            const x=94+sign*(15+8*i);
            for(const y of [18,58])rosette(rug,x,y,3,i%2?brass:teak,i%2?brick:brass);
        }
        for(const e of m.ents)if(e.w===12&&e.d===6){
            const b=paint(e); b.r(1,2,12,7,ink).r(2,2,10,6,lagoon).hl(2,2,10,blue)
                .hl(2,7,10,brass).r(5,4,4,2,brass).px(11,4,jade);
        }
        const chest=paint(m.ents.find(e=>e.w===34));
        chest.r(6,1,22,11,ink).r(7,1,20,9,lagoon).hl(7,2,20,blue).hl(7,8,20,brass);
        for(let u=8;u<27;u+=4)chest.vl(u,10,4,brass);
        for(let u=11;u<27;u+=6)rosette(chest,u,5,2,cream,brick);
        // The folded note peeking from under the second bowl.
        for(const frame of id(m,'safiya_meal').spr.frames){
            const b=pa(frame.getContext('2d'));
            b.r(55,30,12,7,wine).r(54,29,12,7,cream).hl(56,31,8,denim).hl(56,33,5,lagoon)
             .px(63,33,brick).px(64,32,brick);
        }
        for(const x of [40,281]){
            bloom(A,x,95,47,'#ff9d3a',.27);
            // Amber light picks up the glaze of the floor in short streaks.
            for(let j=0;j<16;j++)A.hl(x-6+hash2(x,j)*11,100+hash2(j,9)*44,hash2(3,j)*9,'#ffdd852a');
        }
    }
    function lantern(A,t) {
        for(const x of [115,205]){
            const u=round(2*sin(t*1.7+x));
            A.line(x,38,x+u,44,brass).r(x+u-1,44,3,3,'#f5c377').px(x+u,47,cream);
        }
        for(const x of [20,97,115,205,222,300]){
            const y=x===115||x===205?29:20;
            A.hl(x-1,y,3,sin(t*4+x)>.28?'#ffffe6':'#ffea9a');
        }
        A.px(150,15,sin(t*1.2)>0?cream:blue).px(161,19,sin(t)>.75?cream:'#6475ab');
    }
    function freight(m,A) {
        // Night-shift train board. The lit path follows the passing train.
        for(const x of [91,204]){
            A.r(x,7,23,10,ink).hl(x+1,8,21,denim);
            for(let i=0;i<4;i++)A.r(x+3+i*5,10,3,4,'#56354b');
        }
        // Worn yellow lines divide the incoming and outgoing racks.
        for(const x of [93,226]){
            A.vl(x+1,64,107,'#1e234955');
            for(let v=77;v<174;v+=5)A.px(x,v,'#534652');
            for(let i=0;i<7;i++){
                const u=x+(x<160?-38:9)+4*i;
                A.line(u,78,u+4,74,'#ed9c63a4').line(u+1,78,u+5,74,'#efa65a66');
            }
        }
        for(const e of m.ents){
            if(e.w===64){
                const b=paint(e);
                // Numbered enamel rack labels, a few envelopes held by clips.
                for(let i=0;i<4;i++){
                    const x=4+i*15;
                    b.r(x,2,11,7,ink).hl(x+1,2,9,blue);
                    miniText(b,String(1+i+(e.x>200?4:0)),x+5,3,cream,true);
                }
                for(const [x,y] of [[7,28],[23,44],[38,24],[52,50]]){
                    b.r(x,y,10,6,teak).r(x,y,9,5,cream).line(x,y,x+4,y+2,copper)
                     .line(x+4,y+2,x+8,y,copper).px(x+4,y+2,brick);
                }
            }
            if(e.w===28){
                const b=paint(e);
                b.r(7,1,17,14,'#dccaa7').hl(8,1,15,cream);
                for(let i=0;i<4;i++)b.hl(9,4+2*i,i%2?8:11,denim);
                b.r(4,14,22,2,ink).px(25,19,jade);
            }
        }
        // The booking office seal has mostly worn away in front of the desk.
        const x=156,y=120;
        A.ell(x,y,16,11,'#20254188').ell(x,y,15,10,'#e59953ad')
         .ell(x,y,13,8,'#34425c').ell(x,y,8,6,'#e9955380').ell(x,y,5,4,denim);
        for(const d of [-1,1])for(let i=0;i<4;i++) {
            const u=x+d*19,v=y-5+3*i;
            A.line(u,v,x+d*(29-i*4),v-3,'#1b2446b0')
             .line(u,v-1,x+d*(29-i*4),v-4,'#d9af6a90');
        }
        A.hl(128,120,59,'#26324d96').vl(152,108,24,'#28304b66');
        for(let i=0;i<45;i++) A.hl(133+hash2(14,i)*40,111+hash2(i,26)*16,1+i%3,'#33455a88');
        // A black border and one final paw print in Tarek's register.
        const b=paint(id(m,'tarek_book'));
        b.r(31,19,12,10,ink).r(32,20,10,8,cream).r(35,24,4,2,ink)
         .px(34,23,ink).px(36,22,ink).px(38,22,ink).px(40,23,ink);
        A.r(115,43,90,3,ink).hl(116,43,88,blue);
        A.poly([[117,56],[203,56],[178,104],[93,104]],'#89cfff17');
        for(let j=0;j<12;j++)A.hl(108+hash2(17,j)*68,62+hash2(13,j)*34,8+j%7,'#a4ecfa28');
        for(const x of [53,268])bloom(A,x,58,57,'#209de9',.24);
    }
    function train(A,t){
        const h=(t+9)%17;
        for(let i=0;i<8;i++)A.r((i<4?94:207)+(i%4)*5,10,3,4,
            i===floor(h*8/17)?jade:i<h*8/17?'#58968d':'#dc7548');
        if(h>9)return;
        const g=A.g;
        g.save();g.beginPath();g.rect(117,32,86,16);g.clip();
        const x=round(109+h*25);
        for(let i=0;i<5;i++){
            const u=x-i*23;
            A.r(u-21,36,22,8,ink).hl(u-20,36,19,copper).hl(u-21,42,22,brick);
            for(let j=0;j<4;j++)A.r(u-19+j*5,38,3,2,(j+i)%4?brass:denim);
            if(!i)A.r(u-8,35,7,6,ink).r(u-6,37,4,3,blue).px(u-1,41,cream);
        }
        for(let i=0;i<3;i++)A.vl(131+i*29,32,16,ink).vl(132+i*29,32,16,'#48758a');
        g.restore();
        // Pools of light drift over the tiled floor as carriages pass.
        for(let i=0;i<5;i++){
            const u=x-13-i*23;
            if(u<118||u>202)continue;
            const strength=min(1,(u-118)/11,(202-u)/11);
            g.globalAlpha=strength*.16;
            A.poly([[u-2,57],[u+8,57],[u-8,89],[u-21,89]],'#fed276');
            g.globalAlpha=1;
        }
    }
    function lineBell(m,A){
        // The red rescue line returns to the scaffold from every depth.
        const y=m.ph-62;
        for(const [i,tint] of [[1,ink],[0,brick],[-1,'#ec7845']]){
            A.vl(14+i,61,y-58,tint).hl(15,y+1-i,27,tint);
        }
        for(let j=y-3;j>63;j-=16)A.r(11,j,7,3,ink).hl(12,j,5,brass).px(14,j+1,cream);
        A.ell(14,y,5,5,ink).ell(14,y,4,4,copper).ell(14,y,2,2,night).px(14,y,cream);
        const b=paint(id(m,'depth_alarm'));
        b.r(5,1,11,4,ink).hl(6,2,9,copper).vl(10,5,4,brass);
        b.hl(4,24,13,brass);
    }
    function winding(m,A){
        lineBell(m,A);
        // Slack cable, hoist inspection panel and ring bolts on the timber deck.
        for(const x of [31,95,151,258,358])for(const y of [66,149,196])
            if(x!==151||y!==196)brassPin(A,x,y);
        {
            const x=267;
            A.ell(x,155,21,9,'#25142e60');
            for(let i=0;i<4;i++) {
                A.ell(x,151,19-i*3,8-i*2,ink).ell(x,150,18-i*3,7-i*2,'#e9a351')
                 .hl(x-12+i*3,144+i*2,8-i,'#fff3aa');
            }
            A.ell(x,150,7,3,'#3e263a').line(x+10,156,x+21,163,brass)
                .line(x+21,163,x+31,157,copper).hl(x+26,158,7,brass);
        }
        const box=m.ents.find(e=>e.label==='Survey box');
        lamplight(box,325,171,64,'#c07947');
        const plate=paint(box);
        plate.r(5,21,22,8,teak).r(6,21,20,7,brass);
        miniText(plate,'NO.6',16,22,ink,true);
        // Striped bevel around the opening of the lift.
        A.r(247,131,103,5,ink).hl(247,135,103,copper);
        for(let x=249;x<=342;x+=8)A.line(x,134,x+3,131,brass).line(x+1,134,x+4,131,brass);
        // A lead to the brake and an oil trace in the wood.
        A.line(227,125,240,125,ink).line(240,125,248,117,ink)
         .line(227,124,240,124,copper).line(240,124,248,116,brass);
        for(let i=0;i<19;i++)A.ell(265+hash2(3,i)*46,139+hash2(4,i)*26,2+i%5,1+i%2,'#21182e35');
        const b=paint(m.drum);
        for(const x of [4,82]){
            b.r(x,5,11,8,ink).r(x+1,6,9,5,'#3e5a60').hl(x+1,6,9,blue);
            brassPin(b,x+5,9);
            b.r(x,53,11,13,ink).r(x+1,54,9,10,teak).vl(x+2,54,10,brass);
            for(const y of [56,62])brassPin(b,x+6,y);
        }
        // Twisted rope wraps around the cylinder. The active rope and wheel
        // remain entirely in the gameplay layer.
        b.r(23,7,49,20,ink).r(24,8,47,17,'#49333c');
        for(const x of [24,66]) b.r(x,6,5,22,ink).r(x+1,6,3,20,copper).vl(x+1,7,16,brass);
        for(let i=29;i<65;i+=3)b.line(i,9,i+2,24,copper).line(i+1,9,i+3,23,brass).hl(i+1,13,2,cream);
        for(let i=12;i<82;i+=10)brassPin(b,i,4);
        A.poly([[160,55],[197,55],[131,106],[93,106]],'#a3e0ff26');
        const c=paint(m.cart);
        c.r(10,15,18,3,copper).hl(11,15,16,cream);
        for(const u of [9,27])c.vl(u,3,15,ink).vl(u+1,4,12,copper).hl(u,8,2,cream);
        // Rail wheels gain bright hubs visible as the cart rolls.
        for(const x of [8,30]){
            c.ell(x,33,5,5,'#463649').ell(x,33,4,4,copper).ell(x,33,3,3,night)
             .r(x-1,32,3,3,brass).px(x-1,32,cream);
        }
        bloom(A,210,126,39,'#ea8733',.32);
    }
    const turns=new WeakMap();
    function hoist(A,m,t){
        // A blink from the brake line as the load reaches the sun plate.
        for(let i=0;i<3;i++){
            const q=m.cart.x>=192;
            A.r(232+i*4,122,3,3,ink).px(233+i*4,123,q?jade:i===floor(t*2)%3?cream:copper);
        }
        if(turns.get(m)===m.cart.x)return;
        turns.set(m,m.cart.x);
        const u=m.cart.x/10,c=paint(m.cart);
        for(const x of [8,30]){
            c.ell(x,33,3,3,night).r(x-1,32,3,3,brass).px(x-1,32,cream);
            for(let j=0;j<3;j++){
                const a=u+j*PI*2/3;
                c.px(round(x+cos(a)*3),round(33+sin(a)*3),blue);
            }
        }
    }
    function fractures(A,x,y,side,seed) {
        // Thin bevel on the upper lip of a fracture catches the lamp.
        for(let j=0;j<5;j++){
            const v=round(hash2(j,seed)*9)-3,u=round(hash2(seed,j)*6+3)*side;
            A.line(x,y+1,x+u,y+v+1,'#ffdbad60').line(x,y,x+u,y+v,'#271d3994');
            if(j%2)A.line(x,y,x-2,y-4,'#221a3894');
            x+=u;y+=v;
        }
    }
    function cut(m,A){
        lineBell(m,A);
        for(const [x,y,d] of [[26,80,1],[94,204,1],[134,231,-1],[339,115,-1],[307,241,-1],[267,82,1]]){
            fractures(A,x,y,d,x);
        }
        // One print reaches down from the arch, one reaches up to meet it.
        // One of the older marks was hidden by the face of the jamb.
        A.r(45,19,29,39,ink);
        for(const side of [-1,1]){
            const x=59+side*7,y=37+side*3,col=side===1?cream:brass;
            A.r(x-4,y-5,9,11,col).r(x-3,y+3*side,7,6,col)
             .line(x-side*6,y-side*3,x-side*3,y+side*2,col);
            for(let i=0;i<4;i++){
                const u=x+i*2-3;
                A.line(u,y,u,y-side*(i===1?12:9),col);
            }
        }
        // Iron footing in the bricked-up arch, with the crew's blue mark.
        for(const x of [46,69])A.r(x,59,4,3,lagoon).hl(x,59,4,blue);
        // Broken diagonal strata, fallen ashlar and splintered props.
        const R=rng('fallen-lintel');
        for(const side of [0,1]){
            for(let i=0;i<16;i++){
                const x=(side?231:31)+R()*102,y=130+R()*39,w=5+round(R()*11);
                A.poly([[x-1,y+6],[x+w*.6,y-3],[x+w+5,y-3],[x+w+3,y+7],[x+3,y+10]],'#171b33')
                 .poly([[x,y+4],[x+w*.6,y-4],[x+w+6,y-4],[x+w,y+4]],i%2?'#b69683':'#8c8194')
                 .line(x,y+4,x+w*.6,y-4,'#edba87')
                 .poly([[x,y+5],[x+w,y+4],[x+w+2,y+8],[x+3,y+9]],'#4c4156')
                 .line(x+2,y+4,x+w-1,y+4,'#d4b29b');
            }
            const x=side?286:63,y=164;
            for(let i=0;i<8;i++)A.line(x,y+i,x+48,y-28+i,[ink,brass,copper,copper,teak,teak,wine,ink][i]);
            for(const i of [6,36]){
                A.line(x+i,y-6*i/10,x+i+3,y-6*i/10+6,ink);
                brassPin(A,x+i+2,y-6*i/10+3);
            }
            for(let i=0;i<38;i++){
                const u=(side?228:24)+R()*130,v=(i%2?175:126)+R()*10;
                A.r(u,v,2+R()*4,2,night).hl(u,v,2+R()*2,'#bf9f81');
            }
        }
        // Wet seams in limestone. The upper bands hang above each half
        // of the fall, leaving a break exactly where the player can crawl.
        for(const x of [96,270]) {
            A.r(x-4,124,9,4,ink).hl(x-3,125,7,copper).hl(x-2,124,5,cream)
             .vl(x,128,10,copper).vl(x+1,128,12,brass)
             .r(x-5,137,12,9,ink).r(x-4,138,10,7,teak)
             .r(x-3,138,8,5,'#ffac52').r(x-2,139,6,3,cream)
             .vl(x-1,137,7,copper).vl(x+2,137,7,copper);
            bloom(A,x,140,43,'#ff9838',.65);
        }
        // The broken lips frame the safe gap. Keep the arrows visible.
        for(let y=127;y<181;y+=9)for(const x of [166,213]){
            A.r(x,y,5,5,ink).hl(x+1,y,3,blue).hl(x+1,y+2,3,lagoon).px(x+2,y+2,cream);
        }
        for(const x of [169,212])A.vl(x,126,58,blue).vl(x+1,126,58,lagoon);
        for(let x=173;x<=209;x+=6)for(const y of [120,184])A.line(x,y,x+2,y+2,blue);
        // Fine red rescue cord threaded through iron anchors.
        for(const y of [199,235,263]){
            A.r(217,y-3,8,8,ink).r(218,y-2,6,6,denim).hl(218,y-2,6,blue);
            brassPin(A,221,y);
        }
        // The hands were chalked around an air vent.
        A.ell(340,216,4,5,ink).ell(340,216,2,3,night).hl(338,220,4,brass);
        for(let j=0;j<24;j++) {
            const a=j*PI/12;A.px(340+cos(a)*20,214+sin(a)*14,'#ffe69288');
        }
        bloom(A,340,215,31,'#e78b47',.21);
    }
    function draft(A,t){
        // Cold air over the finger marks. Keep moving beams and their
        // warning cues in the existing guard layer.
        for(const x of [96,270]){
            const u=round(1.4*cos(t*3.4+x));
            A.r(x-2+u,139,5,3,'#fff6bb');
        }
        for(let i=0;i<5;i++){
            const q=(t*.37+.197*i)%1;
            A.px(340+q*(i-2)*6+sin(6*q+i)*3,215-q*22,q<.65?'#ffe6a88f':'#75dddb77');
        }
    }
    // The old piers, mortar, lamp and scroll frieze are mirrored as actual
    // bands of pixels. Capture once so no pool reads from its own reflection.
    const tables=new WeakMap();
    function reflect(m,x,y,w,h) {
        const [c,g]=mk(w,h);
        g.translate(0,h);g.scale(1,-1);
        g.drawImage(m.bg,x,y-h,w,h,0,0,w,h);
        return c;
    }
    function basin(A,x,y,w,h){
        const g=A.g,water=g.createLinearGradient(x,y,x,y+h);
        water.addColorStop(0,'#142b49');water.addColorStop(.35,'#11516b');
        water.addColorStop(.8,'#127888');water.addColorStop(1,'#15495e');
        A.r(x,y,w,h,water);
        for(let i=0;i<w*2;i++){
            const u=x+hash2(i,x)*(w-11),v=y+2+hash2(y,i)*(h-5);
            A.hl(u,v,1+hash2(y,i+3)*7,i%2?'#5ae0d053':'#04284d5a');
        }
        A.r(x,y,4,h,'#0d163d60').r(x+w-4,y,4,h,'#0d163d50');
        bloom(A,x+w*.5,y+h*.69,w*.45,'#00c5a3',.25);
    }
    function surface(A,mirror,x,y,t,source) {
        const g=A.g,w=mirror.width,h=mirror.height;
        g.save();
        for(let j=0;j<h;j+=2) {
            const dx=round(2.2*sin(.23*j+1.8*t+x)+1.5*cos(j*.52+t));
            g.globalAlpha=.43-.38*j/h;
            g.drawImage(mirror,4+dx,j,w-8,2,x+4,y+j,w-8,2);
        }
        g.globalAlpha=1;
        for(let i=0;i<25;i++){
            const u=x+5+hash2(i,7)*(w-21)+sin(t*.67+i+x)*3,v=y+2+hash2(x,i)*(h-6);
            A.hl(u,v,round(5+4*cos(t+i*.63)),i%7?'#63d9df80':'#a3fff7a0');
        }
        for(let i=0;i<9;i++){
            const u=source+sin(i*4.3+t*1.35)*4,v=y+6+i*4;
            A.hl(u-3-i*.4,v,7+i*.5+3*sin(t*1.57+i),i%2?'#ffdc8c84':'#fffcbd94');
        }
        g.restore();
    }
    function ring(A,x,y,phase){
        const width=2+round(phase*10),height=max(1,round(width*.34));
        const color=phase<.45?'#96f8ddcc':'#9be6ed55';
        A.hl(x-width/2,y-height,width,color).hl(x-width/2,y+height,width,color)
          .hl(x-width,y,3,color).hl(x+width-2,y,3,color);
    }
    function lotus(A,x,y,dir){
        for(let i=0;i<5;i++){
            const u=x+dir*(3+i*4),v=y-4+3*sin(i*6+x);
            A.ell(u,v,6,3,night).ell(u,v-1,5,2,lagoon).hl(u-3,v-3,6,patina);
        }
        for(const i of [0,1]){
            const u=x+dir*(5+i*15),v=y-5-i*5;
            A.ell(u,v+2,6,2,lagoon).line(u,v,u+5,v-4,jade).line(u-5,v-4,u,v,jade)
             .r(u-1,v-5,3,5,'#f9dea4').vl(u,v-7,7,'#fff3bd')
             .line(u+2,v,u+3,v-5,cream).line(u-2,v,u-3,v-5,cream)
             .hl(u-3,v,7,jade).px(u,v-1,brass);
        }
    }
    function masons(m,A){
        lineBell(m,A);
        const pools=[];
        for(const x of [12,233]){
            // Gilded capitals and carved papyrus on the four column bases.
            for(const u of [x+30,x+108]){
                A.r(u-16,78,33,7,ink).r(u-14,79,29,4,denim).hl(u-14,79,29,brass)
                 .hl(u-11,82,23,patina);
                for(let j=-2;j<=2;j++){
                    const v=u+5*j;
                    A.line(u,15,v,10,brass).hl(v-1,9,3,jade);
                }
            }
            const lamp=x===12?105:278;
            bloom(A,lamp,74,40,'#ffa84e',.36);
            const mirror=reflect(m,x+5,96,129,56);
            basin(A,x+5,102,129,56);
            pools.push({x:x+5,lamp,mirror});
            // Six carved tokens on the low sill, one for every mason.
            for(let i=0;i<3;i++){
                const u=x+27+42*i;
                A.ell(u,166,7,4,ink).ell(u,165,6,3,brass).ell(u,165,5,2,lagoon)
                 .hl(u-2,165,5,cream).vl(u,163,4,cream);
            }
        }
        tables.set(m,pools);
        // Interlocked terracotta, gold and turquoise in the old processional path.
        for(let j=0;j<5;j++){
            const y=100+j*15;
            rosette(A,192,y,7,ink,brass);
            rosette(A,192,y,4,j%2?lagoon:brick,jade);
            for(const x of [179,205]){
                A.vl(x,y-6,13,'#215a5e').px(x,y,cream);
                rosette(A,x,y,2,brass,teak);
            }
        }
        const b=paint(id(m,'depth_book'));
        b.hl(12,7,27,cream).vl(26,7,12,teak).r(28,18,3,9,brick).px(29,27,cream)
         .hl(19,34,13,ink).hl(19,35,13,brass);
        bloom(A,192,28,32,'#ff8c25',.52);
    }
    function court(A,m,t) {
        for(const {x,lamp,mirror} of tables.get(m)){
            surface(A,mirror,x,102,t,lamp);
            lotus(A,x+(x<100?8:119),155,x<100?1:-1);
            ring(A,x+57,136,(t*.4+x*.15)%1);
            if(sflag('depths_record')){
                for(let i=0;i<3;i++)A.hl(x+21+42*i,165,3,jade);
            }
        }
    }
    function cistern(m,A){
        const pools=[];
        for(const [x,sgn] of [[18,1],[256,-1]]){
            const e=id(m,'archive_pool'+x),c=x+39;
            // Bevel the mouth of the old well and expose the painted water
            // beneath the sprite's rim without changing its hit rectangle.
            // Use a single dry rim even if motion is switched during a visit.
            // The liquid now moves independently of the sprite frame clock.
            e.spr={...e.spr,frames:null};
            {
                const frame=e.spr.c,b=paint(e);
                frame.getContext('2d').clearRect(5,5,68,66);
                for(let j=0;j<6;j++){
                    const k=2+j*12;
                    for(const y of [0,71]){
                        b.r(k,y,11,5,ink).r(k+1,y+1,10,3,denim).hl(k+1,y+1,10,blue)
                         .px(k+5,y+2,brass);
                    }
                    for(const u of [0,73]){
                        b.r(u,k,5,11,ink).r(u+1,k+1,3,10,denim).vl(u+1,k+1,10,blue);
                    }
                }
                for(const u of [3,74])for(const v of [3,72])brassPin(b,u,v);
            }
            // A dark recess and the original high-water courses.
            for(let i=-5;i<=5;i++){
                const phi=i*PI/11;
                const u=c-4+round(33*sin(phi)),v=34-round(28*cos(phi));
                A.line(u,v,u+round(5*sin(phi)),v-round(4*cos(phi)),ink);
            }
            for(const side of [-1,1]){
                const u=c-4+side*27;
                A.r(u-4,34,8,19,ink).r(u-3,35,6,17,denim).vl(u-3,35,17,blue);
                for(let j=37;j<52;j+=5)A.hl(u-2,j,4,brass);
            }
            A.r(c-10,49,14,12,ink).r(c-8,50,10,9,copper).hl(c-9,51,12,brass)
             .r(c-7,55,8,3,ink);
            for(const y of [63,71,78])A.hl(c-19,y,30,'#b7f5e35c');
            for(let i=0;i<4;i++)A.vl(c-6+i*2,58,25,i%2?'#6ae6d79b':'#1a688bc9');
            const mirror=reflect(m,x+5,80,68,66);
            basin(A,x+5,87,68,66);
            pools.push({x:x+5,mirror,sgn});
        }
        tables.set(m,pools);
        // Compass rose on the survey lamp. Its three original cut marks
        // along the base remain readable at close range.
        const wheel=paint(id(m,'archive_wheel'));
        for(let i=0;i<24;i++){
            const a=i*PI/12;
            const x=29+round(24*cos(a)),y=28+round(24*sin(a));
            if(i%3===0)rosette(wheel,x,y,2,brass,ink);
            else wheel.px(x,y,cream);
        }
        for(let n=0;n<8;n++){
            const u=29+round(cos(n*PI/4)*17),v=28+round(sin(n*PI/4)*17);
            wheel.r(u-1,v-1,3,3,lagoon).px(u,v,jade);
        }
        for(const x of [108,233]){
            for(let j=0;j<8;j++){
                const y=67+j*17;
                A.r(x+1,y-6,9,11,denim).vl(x+1,y-6,11,patina);
                rosette(A,x+5,y,4,brass,j%2?brick:lagoon);
            }
            A.vl(x+12,62,132,'#df9c667f');
        }
        // The waterline is inlaid in bronze through the centre of the steps.
        for(let j=0;j<4;j++){
            const y=95+22*j;
            for(const s of [-1,1]){
                A.hl(176+(s<0?-38:12),y,26,'#473850a1').hl(176+(s<0?-38:12),y+1,26,'#ffe597ad');
                A.px(176+s*29,y+4,brass);
            }
            rosette(A,176,y,5,teak,brass);rosette(A,176,y,3,denim,blue);
        }
        for(const x of [103,126,226,249])for(const y of [79,154])brassPin(A,x,y);
        // Notebook with a surveyor's string bookmark.
        const log=id(m,'archive_log'),b=paint(log);
        lamplight(log,53,174,52,'#a58148');
        b.r(8,2,14,17,ink).r(9,3,12,14,cream).vl(10,3,14,copper)
         .r(13,3,2,19,brick).hl(15,6,5,denim).hl(15,9,4,denim).hl(15,13,4,denim);
        bloom(A,53,174,43,'#7ee4e9',.45);
        bloom(A,176,59,60,'#ff9939',.42);
    }
    function school(A,m,t){
        for(const {x,mirror,sgn} of tables.get(m)){
            const p=Game.player;
            surface(A,mirror,x,87,t,x+34);
            const near=t===0?0:max(0,min(1,(88-hypot(p.x-(x+34),p.y-121))/56));
            for(let j=0;j<5;j++){
                const angle=t*.62+j*.32+x;
                const u=x+max(6,min(61,34+round(cos(angle)*16+6*sin(angle*2+j)+near*(j-2)*8)));
                const v=122+round(sin(angle)*13+4*cos(j*3.1)+near*10*sin(j*5));
                const d=sin(angle)>0?-1:1;
                const tint=j%2?'#95dddf':'#ffbb54';
                A.ell(u,v+3,3,1,'#0a163e70').ell(u,v,3,1,tint)
                 .hl(u-1,v-1,3,j%2?jade:cream).px(u+d*2,v,ink)
                 .vl(u-d*4,v-1+round(.6*sin(t*6+j)),3,tint);
            }
            // Tiny cascades and a copper float, visible even with motion off.
            for(let i=0;i<3;i++){
                const u=x+28+i*2;
                A.vl(u,58+(t*14+i*7)%18,4,blue).vl(u,87,4,'#9debe3');
            }
            ring(A,x+31,94,(t*.74+x)%1);
            const u=x+34+22*sgn,v=141+round(sin(t*2+x));
            A.line(u+sgn*12,149,u,v,teak).ell(u,v,5,3,night).ell(u,v-1,4,3,copper)
             .hl(u-3,v-2,6,brass).vl(u,v-6,4,cream).px(u-1,v-2,cream);
            A.hl(u-5,v+2,10,blue);
        }
        if(sflag('archive_solved'))for(let j=0;j<4;j++)A.r(175,94+j*22,3,3,cream);
    }
    const art={
        INT_LANTERN:[dispatch, (a,m,t)=>lantern(a,t)],
        INT_FREIGHT:[freight, (a,m,t)=>train(a,t)],
        INT_HOIST:[winding,hoist],
        INT_CRAWL:[cut,(a,m,t)=>draft(a,t)],
        INT_MASONS:[masons,court],
        INT_CISTERN:[cistern,school]
    };
    function dress(m,A){art[m.key]?.[0](m,A);}
    function animate(g,m,t){art[m.key]?.[1](pa(g),m,t);}
    return {dress,animate};
})();
