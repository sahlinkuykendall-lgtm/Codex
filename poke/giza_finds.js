// Close-ups for four discoveries. Each plate is painted once at pixel scale.
// Coordinates are local to a 384 × 210 composition, with bleed on all sides
// so the camera can fit tall windows, narrow screens and the dialogue box.
const GizaFinds = (() => {
    const { sin, cos, floor, round, min, max, PI } = Math;
    const ink = '#211227', dark = '#402333', glint = '#fff3c5', brass = '#f5bc67';
    const scenes = new Map();
    const clamp = n => min(1, max(0, n));
    const ease = n => clamp(n) ** 2 * (3 - 2 * clamp(n));

    function glow(g, x, y, r, hot, cold) {
        const d = g.createRadialGradient(x,y,0,x,y,r);
        d.addColorStop(0,hot);
        d.addColorStop(1,cold);
        g.fillStyle = d;
        g.fillRect(-128,-84,640,378);
    }
    function path(A, pts, c, dx=0, dy=0) {
        for (let i=1; i<pts.length; i++) {
            const [x,y]=pts[i-1], [u,v]=pts[i];
            A.line(x+dx,y+dy,u+dx,v+dy,c);
        }
    }
    function box(A,x,y,w,h,c) {
        A.hl(x,y,w,c).hl(x,y+h-1,w,c).vl(x,y,h,c).vl(x+w-1,y,h,c);
    }
    // A local canvas makes the ink, stitches, page edges and cracks turn
    // as one, without antialiased joins between strokes.
    function mount(A,w,h,x,y,a,b,c,d,draw) {
        const [sheet,g] = mk(w,h);
        draw(pa(g));
        A.g.save();
        A.g.transform(a,b,c,d,x,y);
        A.g.drawImage(sheet,0,0);
        A.g.restore();
    }
    function grain(A,rnd,x,y,w,h,n,colors,span=2) {
        for (let i=0;i<n;i++) A.hl(x+floor(rnd()*w),y+floor(rnd()*h),
            1+floor(rnd()**3*span),colors[floor(rnd()*colors.length)]);
    }

    function wood(A,rnd) {
        A.r(-128,-84,640,378,ink);
        for(let y=-92;y<290;y+=49) {
            A.vgrad(-128,y,640,46,'#9b5a3c','#4c2731');
            A.hl(-128,y+1,640,'#e2a15d');
            grain(A,rnd,-128,y,640,45,190,['#3c202e66','#39142777','#f7b86533'],135);
            for(const x of [-27,42,348,408]) {
                A.ell(x,y+9,5,4,'#402130').ell(x,y+8,3,3,'#75514e').hl(x-2,y+6,4,'#e39867');
            }
        }
    }
    function earth(A,rnd,linen) {
        A.r(-128,-84,640,378,linen?'#705242':'#be7042');
        grain(A,rnd,-128,-84,640,378,23000,['#4e29335c','#49223541','#f6b36457','#ffdf7f53'],5);
        for(let i=0;i<650;i++) {
            const x=round(rnd()*570)-90, y=round(rnd()*330)-60;
            const s=1+round(rnd()**5*9);
            A.ell(x+3,y+s/2,s+3,max(1,s*.72),'#48213d51');
            A.ell(x,y,s,round(s*.74),'#804338').ell(x-1,y-1,s,round(s*.55),i%2?'#d98d51':'#a76847');
            A.hl(x-s*.58,y-round(s*.5),s,'#ffc974');
        }
        if (linen) {
            A.poly([[14,78],[102,19],[223,-10],[371,59],[329,202],[135,245],[48,177]],'#674241');
            for(let i=0;i<20;i++) {
                const x=37+round(rnd()*30), y=5+i*11;
                const col=i%2?'#d4a674':'#bc8c69';
                A.poly([[x,y+20],[141,y-13],[329,y],[346,y+11],[139,y+19],[x+9,y+33]],col);
                path(A,[[x,y+20],[141,y-13],[329,y]],'#f8d690');
                for (let j=0;j<22;j++) A.line(x+4,y+j+13,x-round(rnd()*31),y+j+19,col);
            }
            grain(A,rnd,42,2,290,216,3000,['#50213232','#fff4af40'],16);
        }
    }
    function scarf(A,rnd) {
        // Cloth caught under the pottery, with gold-thread borders and fringe.
        A.poly([[-22,169],[35,86],[91,-46],[306,-65],[379,67],[340,198],[240,273],[19,265]],'#10273a');
        A.poly([[8,179],[63,35],[90,-13],[252,-16],[333,13],[368,102],[260,243],[87,247]],'#14715f');
        const folds = [
            [[4,172],[70,22],[131,-28],[91,22],[76,70]],
            [[74,69],[136,-5],[224,-26],[140,9],[74,95]],
            [[228,-20],[290,4],[374,94],[312,57],[284,26]],
            [[177,16],[245,8],[309,51],[229,23]],
            [[318,61],[359,96],[328,171],[278,225],[303,153]],
            [[-6,220],[44,128],[125,73],[54,154],[49,214]],
            [[98,240],[163,202],[306,174],[218,234]],
            [[45,233],[68,195],[201,162],[71,223]]
        ];
        for (const [i,f] of folds.entries()) {
            A.poly(f,i%2?'#09514e':'#0b4347');
            path(A,f.slice(0,3),'#3a9370',0,-3);
            path(A,f.slice(0,3),'#78be76',0,-4);
            path(A,f.slice(0,3),'#185f56',0,3);
        }
        for(const [x,y,tilt] of [[-12,173,-1],[259,233,-1]]) {
            mount(A,266,64,x,y,.69,.72*tilt,.71,.69,B=>{
                B.vgrad(0,0,266,24,'#368661','#0f423f');
                B.hl(0,1,266,brass).hl(0,17,266,brass).hl(0,20,266,'#b57746');
                for(let i=0;i<266;i+=12){
                    path(B,[[i,8],[i+6,3],[i+12,8],[i+6,14],[i,8]],'#ebbc69');
                    B.r(i+5,7,3,3,'#a3d689');
                    for(let j=0;j<8;j+=2) B.vl(i+j,23,6+round(24*rnd()),j%4?'#4c9e70':'#064039');
                }
            });
        }
        grain(A,rnd,56,13,278,190,1300,['#0e2a3e24','#d4ffbb28'],9);
    }
    function sherd(A,x,y,k,turn,rim=false) {
        mount(A,89,79,x,y,k*cos(turn),k*sin(turn),-k*sin(turn),k*cos(turn),B=>{
            if(rim) {
                const rim=[[4,19],[26,8],[48,6],[81,6],[72,28],[68,53],[45,50],[39,60],[22,47],[4,19]];
                B.poly(rim.map(([x,y])=>[x+5,y+9]),'#281729ba');
                B.poly(rim.map(([x,y])=>[x+3,y+3]),'#702732');
                B.poly(rim,'#ba5739'); path(B,rim,'#7a2936');
                B.poly([[4,19],[26,8],[48,6],[81,6],[80,17],[42,18],[11,29]],'#e48c55');
                path(B,[[11,30],[42,18],[79,17]],'#7f2c2e');
                B.poly([[17,37],[49,24],[76,22],[74,28],[48,32],[21,41]],'#792432');
                path(B,[[17,37],[49,24],[76,22]],'#ffbd68');
                path(B,rim.slice(0,4),'#ffcf79');
                B.line(9,21,30,12,'#fcc075').line(33,12,65,11,'#ffd477');
                path(B,[[68,52],[53,41],[55,36],[49,31]],'#6d3038');
                return;
            }
            const p=[[4,8],[30,2],[68,6],[75,23],[61,31],[56,45],[42,49],[26,66],[13,40],[15,32],[3,14],[4,8]];
            B.poly(p.map(([u,v])=>[u+11,v+11]),'#251630aa');
            B.poly(p.map(([u,v])=>[u+4,v+6]),'#5e2930');
            B.poly(p,'#bc5838'); path(B,p,'#713033');
            B.poly([[6,9],[30,3],[67,7],[67,14],[27,11],[8,16]],'#eb9551');
            B.poly([[22,28],[52,28],[52,37],[26,61]],'#d57142');
            B.poly([[10,17],[28,13],[70,15],[73,21],[30,19],[12,24]],'#702536');
            B.poly([[14,25],[32,21],[72,23],[67,26],[31,24],[16,28]],'#fabc68');
            path(B,p.slice(0,3),'#ffcf79');
            path(B,[[18,28],[15,39],[27,65]],'#ffab58');
            path(B,[[54,8],[49,15],[50,20],[41,26],[39,33]],'#843135');
            for(let j=0;j<4;j++) path(B,[[25+j*8,17],[29+j*8,15],[33+j*8,17]],'#ffd78a');
        });
    }

    // A small hand-cut alphabet for papyrus, the key tag and the seal die.
    const letters = {
        'Π':'f999999','Ε':'f88e88f','Τ':'f222222','Α':'699f999','Μ':'9ff9999',
        'Ο':'6999996','Υ':'9996222','Ν':'9ddbb99','Σ':'f84248f','Ι':'7222227',
        'Λ':'6669999','Δ':'666999f','Ρ':'e99e888','Γ':'f888888','Κ':'9ac8ca9',
        'Ω':'6999969','Β':'e99e99e','Η':'999f999','Θ':'699f996','Ξ':'f00600f',
        'Ζ':'f11248f','G':'788b997','M':'9ff9999','A':'699f999',
    };
    function stamp(A,x,y,text,col,k=1) {
        for (const char of text) {
            const rows = letters[char];
            if (rows) for (let j=0;j<7;j++) for(let i=0;i<4;i++)
                if (parseInt(rows[j],16) & (8>>i)) A.r(x+i*k,y+j*k,k,k,col);
            x+=5*k;
        }
    }
    function scribe(A,rnd,x,y,width,col) {
        let u=x;
        while(u<x+width-7) {
            const size=4+floor(rnd()*9);
            let q=u;
            for(;q<u+size;q+=3){
                const h=1+floor(rnd()**3*6);
                A.line(q,y+1,q+2,y-h,col).line(q+2,y-h,q+2,y,col);
                if(rnd()<.8) A.hl(q+2,y,3,col);
            }
            u=q+5;
        }
    }
    function tooled(A,x,y,w,h) {
        box(A,x,y,w,h,'#bc7245'); box(A,x+1,y+1,w-2,h-2,ink);
        box(A,x+4,y+4,w-8,h-8,'#bb7548'); box(A,x+5,y+5,w-10,h-10,dark);
        for(const i of [x+8,x+w-9]) for(const j of [y+8,y+h-9])
            A.ell(i,j,4,4,dark).ell(i,j,3,3,'#ca884e').ell(i,j,2,2,dark).px(i,j,brass);
    }
    function codex(A,rnd,open) {
        wood(A,rnd); scarf(A,rnd);
        sherd(A,11,17,.85,.22); sherd(A,76,-43,.67,.3);
        sherd(A,377,73,1.2,2.9,true); sherd(A,351,112,.88,.48);
        sherd(A,22,125,.53,.32); sherd(A,80,241,1,3.57,true);
        sherd(A,342,187,.63,1.04); sherd(A,414,58,.54,.05,true);
        A.ell(202,125,open?172:125,85,'#150f24a8');
        if(open) mount(A,310,182,25,26,1,-.081,.138,.966,B=>opened(B,rnd));
        else mount(A,229,184,93,42,1.03,-.216,.272,.951,B=>bound(B,rnd));
    }
    function bound(A,rnd) {
        const cover=[[8,8],[15,3],[132,3],[142,7],[144,146],[138,151],[11,152],[5,146],[5,14]];
        A.poly(cover.map(([x,y])=>[x+13,y+27]),'#0c0e1fbf');
        A.poly(cover.map(([x,y])=>[x+4,y+19]),ink);
        A.r(10,140,134,25,'#653036').r(20,144,122,17,'#d29a57');
        A.vl(142,15,147,brass).vl(143,12,150,'#865240').vl(144,17,147,dark);
        for(let y=148;y<162;y+=2) {
            A.hl(23,y,112+floor(rnd()*8),y%3?'#824738':'#f1c777');
            A.hl(31+floor(rnd()*20),y,50+floor(rnd()*40),y%3?'#e5ac61':'#9b6543');
        }
        A.r(5,140,18,24,'#723736').r(5,151,6,9,'#9a5132').hl(12,160,6,brass);
        A.poly(cover,ink);
        A.vgrad(9,6,130,141,'#884434','#401f2c');
        A.hgrad(6,12,13,135,'#e49351','#4a2130');
        A.hl(13,4,119,brass).hl(12,5,107,'#ffd984').vl(21,6,141,'#361d30');
        grain(A,rnd,9,7,127,137,3200,['#ffcb6c22','#32172844','#290d241c'],5);
        tooled(A,25,10,108,132);
        for(let j=16;j<140;j+=9) {
            A.ell(18,j,2,3,ink).line(11,j-6,18,j,'#ecb565').line(11,j-5,18,j+1,'#ad6941');
            A.hl(12,j-5,2,glint);
        }
        // Repeated blind tooling from a single six-petal punch.
        for(const y of [39,113]) {
            for(let i=0;i<6;i++) {
                const u=PI*i/3;
                const P=(d,t)=>[78+round(cos(u+t)*d),y+round(sin(u+t)*d)];
                const petal=[P(2,0),P(14,.37),P(20,0),P(14,-.37),P(2,0)];
                path(A,petal,'#be7645',0,1); path(A,petal,'#3b1825');
            }
            A.ell(78,y,4,4,'#2e172a').ell(78,y,3,3,'#c67f48').ell(78,y,2,2,dark);
        }
        // Rolled edge of a long envelope flap, its tapered point and thong.
        const flap=[[141,22],[145,43],[145,121],[138,133],[114,123],[38,92],[32,80],[35,69],[76,51],[128,28],[141,22]];
        A.poly(flap.map(([x,y])=>[x+1,y+5]),'#1a1024b3');
        A.poly(flap,'#743234'); path(A,flap,ink);
        A.poly([[38,72],[136,26],[141,30],[140,52],[47,84]],'#9c4e35');
        grain(A,rnd,85,54,53,54,320,['#f3a5542b','#30172733'],3);
        path(A,flap.slice(3,11),'#efa15b',1,-1);
        for(let x=42;x<135;x+=5) {
            const m=round((x-42)*.427);
            A.hl(x,72-m,3,'#ebb567').hl(x,89+m,3,'#c28250');
        }
        A.r(6,76,141,7,ink).r(6,76,141,4,'#ad5939').hl(8,76,138,'#fcb563');
        for(let x=8;x<143;x+=8) A.hl(x,78,2,'#733236');
        const cord=[[62,78],[75,94],[106,105],[123,127],[156,134],[177,121],[202,125],[218,116]];
        for(let y=7;y>=0;y--) path(A,cord,y>4?'#180e2099':y>2?ink:y?'#b86339':'#f3a358',0,y);
        A.ell(62,80,9,9,ink).ell(61,78,8,8,'#8f4a31').ell(60,76,6,6,'#d88946').ell(60,76,4,4,dark);
        for (let i=-4;i<=4;i+=4) {
            A.line(54+i,84,62+i,70,ink).line(55+i,84,63+i,70,'#ca874a').line(56+i,84,64+i,70,brass);
        }
    }
    function opened(A,rnd) {
        A.r(15,21,291,156,'#180f21bb');
        A.r(4,8,293,162,ink).r(7,10,287,157,'#613036');
        A.vgrad(11,12,137,147,'#995035','#502738');
        grain(A,rnd,12,12,135,147,1750,['#ffcb6c21','#32172844','#290d241c'],5);
        tooled(A,15,18,125,136);
        A.r(70,0,13,27,ink).r(71,1,11,23,'#763732').vl(72,0,23,brass);
        // A loose piece of writing paper peeks out from inside the cover.
        mount(A,134,147,5,32,1,-.19,.12,.97,B=>{
            B.r(7,6,111,119,'#190e1b80');
            B.vgrad(1,1,111,117,'#fffad7','#ceb584');
            B.hl(2,1,109,glint).vl(1,1,118,'#ffffff').hl(1,65,111,'#b99c82').hl(1,66,111,glint);
            for (let i=0;i<7;i++) scribe(B,rnd,11,20+i*10,i===3?47:86,'#583a3b');
            path(B,[[75,100],[82,91],[82,99],[90,90],[87,100],[94,99]],'#563434');
            B.line(72,104,101,100,'#563434');
            B.poly([[2,88],[112,97],[111,118],[1,118]],'#1c142440');
        });
        A.poly([[10,116],[136,129],[135,158],[10,158]],'#713439');
        A.line(10,116,136,129,brass).line(10,119,134,132,'#d17646');
        for(let i=15;i<130;i+=5) A.hl(i,121+round(i*.1),3,'#e29555');
        // Hand-torn edges, strata of leaves, then the cross-laid papyrus.
        A.r(147,13,145,150,'#7b4131').r(151,8,137,151,brass);
        for(let i=0;i<4;i++){
            A.hl(151,152+i*2,134+i,'#996044').vl(281+i*2,13,144,'#a2693e');
            A.hl(171,153+i*2,85,glint);
        }
        A.poly([[150,9],[194,3],[209,5],[253,4],[280,7],[281,46],[278,57],[280,116],[275,148],[228,146],[213,149],[202,147],[151,151]],'#dc9f52');
        A.hgrad(150,8,22,141,'#935537','#f1bd68');
        A.vgrad(170,7,104,139,'#fada87','#dba048');
        A.hl(177,6,95,glint).hl(170,145,101,'#bd763a');
        grain(A,rnd,159,7,108,138,1900,['#8441252e','#ef963b37','#ffedb55e'],12);
        for(let i=0;i<83;i++) A.vl(157+round(rnd()*118),7+round(rnd()*104),24,'#8a4a2824');
        A.vl(244,19,114,'#aa5138').vl(246,19,114,'#d47c3c');
        for(let y=17;y<145;y+=15) A.r(144,y,10,4,dark).hl(144,y+1,10,brass);
        // The narrow register is independent of the Greek list. Some rows
        // bear an additional sign, others are deliberately empty.
        const lines=['ΑΛΕΞΑΝΔΡΟΣ','ΙΣΙΔΩΡΟΣ','ΝΙΚΑΝΩΡ','ΘΕΟΔΩΡΟΣ','ΗΡΩΝ','ΚΛΕΩΝ','ΜΑΡΚΟΣ','ΖΗΝΩΝ','ΠΕΤΡΟΣ','ΓΕΩΡΓΙΟΣ'];
        for(let i=0;i<lines.length;i++) {
            const y=23+i*11, c='#572c27';
            stamp(A,166,y,'ΑΒΓΔΕΖΗΘΙΚ'[i],i%3?'#a03f25':c);
            stamp(A,178,y,lines[i],c);
            if(i===0||i===5) {
                path(A,[[251,y+3],[256,y],[261,y+1],[265,y+4],[254,y+4],[251,y+3]],c);
                A.ell(258,y+2,1,1,c).line(257,y+4,255,y+7,c);
            } else if(i===2||i===8) {
                A.ell(257,y,2,2,c).px(257,y,brass).hl(252,y+3,11,c).vl(257,y+3,6,c);
            } else if(i===7) path(A,[[251,y+6],[255,y+1],[258,y+5],[262,y],[265,y+6]],c);
        }
        grain(A,rnd,160,15,100,120,240,['#f8cd8366','#ffe69f5a'],6);
    }

    function key(A,rnd) {
        earth(A,rnd,false);
        // Worn wooden edge of the sieve crossing the field of spoil.
        mount(A,72,410,17,-89,.96,.32,-.32,.96,B=>{
            B.hgrad(0,0,72,410,dark,'#935238');
            B.hgrad(31,0,29,410,'#f5ae58','#aa5d40');
            B.vl(59,0,410,glint).vl(61,0,410,'#381727');
            for(let i=0;i<60;i++) B.vl(floor(rnd()*60),floor(rnd()*400),72,'#41263c30');
        });
        A.ell(200,137,134,49,'#56202d45');
        // The tag is tied through a metal eyelet with two lengths of twine.
        mount(A,150,95,84,83,.98,.17,-.17,.98,B=>{
            const p=[[5,5],[103,5],[128,25],[128,60],[104,78],[5,78],[5,5]];
            B.poly(p.map(([x,y])=>[x+7,y+7]),'#42163288');
            B.poly(p,'#efbc72'); path(B,p,'#8b4933'); path(B,p.slice(0,2),glint,0,1);
            box(B,10,11,90,62,'#a96a43');
            B.ell(112,41,10,10,dark).ell(112,40,9,9,brass).ell(112,40,6,6,'#723429');
            grain(B,rnd,8,8,92,66,770,['#935a3533','#ffedb657','#50242319'],3);
            stamp(B,20,24,'MAG','#512b30',5);
        });
        const thread=[[185,141],[201,106],[232,80],[252,66],[276,70],[285,94],[268,107],[233,125],[202,136],[185,141]];
        for(let i=4;i>=0;i--) path(A,thread,i>2?dark:i===2?'#b06846':glint,0,i);
        mount(A,253,116,78,7,.94,.322,-.322,.94,B=>{
            const shape=(col,x,y)=>{
                B.r(x+12,y+42,162,16,col).r(x+19,y+52,9,25,col).r(x+35,y+55,15,13,col).r(x+51,y+57,9,23,col);
                B.r(x+18,y+72,18,8,col).r(x+47,y+66,12,9,col);
                for(const j of [7,65,75,140,149,160]) B.r(x+j,y+37,6,26,col);
                B.ell(x+198,y+50,46,43,col);
            };
            shape('#46213499',6,13); shape('#422034',0,6); shape('#724029',0,3); shape('#c5803a',0,0);
            B.vgrad(10,42,164,16,glint,'#b16931').hl(12,45,149,brass).hl(16,56,144,'#80402e');
            B.hl(20,72,12,brass).vl(19,58,20,glint).hl(36,64,12,'#5f3128').vl(52,59,14,brass);
            for(const j of [7,65,75,140,149,160]) {
                B.vgrad(j,37,6,26,'#f0be61','#81462c').r(j+1,40,4,4,glint).vl(j+6,39,23,'#833e2b').hl(j,61,6,brass);
            }
            B.ell(198,48,45,42,glint).ell(198,49,44,41,'#ac652a').ell(198,48,40,38,'#e6a444');
            B.ell(198,51,35,34,'#81422b').ell(198,52,33,33,brass);
            for(let i=0;i<24;i++){
                const a=PI*i/12;
                B.ell(198+round(cos(a)*38),49+round(sin(a)*36),2,2,'#8c472c');
                B.px(197+round(cos(a)*38),48+round(sin(a)*36),glint);
            }
            for(let i=0;i<4;i++) {
                const x=198+round(cos(i*PI/2)*18), y=50+round(sin(i*PI/2)*18);
                B.ell(x,y,14,14,'#ffe192').ell(x,y-2,13,13,'#8a4527');
                B.ell(x,y,11,11,'#4b2530');
                B.g.globalCompositeOperation='destination-out';
                B.ell(x-1,y+2,10,9,ink);
                B.g.globalCompositeOperation='source-over';
                B.ell(x-1,y+2,10,9,'#55203457');
            }
            B.ell(198,50,9,9,dark).ell(198,49,8,8,brass).ell(197,48,5,5,'#5a8772').hl(194,45,5,glint);
            for (const [x,y] of [[21,55],[54,60],[98,52],[130,48],[157,51],[167,38],[183,79],[222,28],[235,57]]) {
                for(let j=0;j<30;j++) B.hl(x+round(rnd()*11)-6,y+floor(rnd()*9)-5,round(rnd()*4),j%3?'#3d7559':'#94ad61');
            }
        });
        for(let i=3;i>=0;i--) path(A,[[190,135],[212,110],[235,94],[249,94],[254,96]],i>1?dark:i?brass:glint,0,i);
        grain(A,rnd,84,100,224,77,280,['#62233526','#ffcb892d'],5);
    }

    function seal(A,rnd) {
        earth(A,rnd,true);
        const x=192,y=101;
        A.ell(x+14,y+20,93,85,'#30193280');
        for(const [r,d,c] of [[91,9,ink],[90,7,'#452635'],[90,3,'#7e4a34'],[90,0,'#ffdc87'],[89,1,'#b57e40'],[86,0,'#386052'],[84,0,'#dea554'],[81,0,'#5c8a69'],[75,1,'#805234'],[74,2,'#f3be65'],[72,0,'#254443'],[69,0,'#916135'],[67,0,'#ce9c52']])
            A.ell(x,y+d,r,r-4,c);
        for(let i=0;i<72;i++){
            const angle=i*PI/36, u=x+round(cos(angle)*79),v=y+round(sin(angle)*75);
            A.ell(u,v,2,2,'#463531').ell(u-1,v-1,1,1,brass);
        }
        for(let i=0;i<1900;i++) {
            const a=rnd()*2*PI,d=85*rnd()**.48;
            const u=round(x+d*cos(a)),v=round(y+d*.945*sin(a));
            const corroded=vnoise(u,v,13,42)>.54;
            A.ell(u,v,corroded?3:1,1,corroded?(i%3?'#0963588e':'#6fb8819c'):i%3?'#fcc7715b':'#8540314d');
        }
        // The engraved ibis has a long recurved bill, a high folded wing
        // and two reed-thin legs. The chisel catches light on the lower lip.
        const ibis=[[139,85],[144,74],[156,63],[166,58],[169,50],[176,47],[185,50],[190,56],[188,75],[195,83],[222,84],[237,95],[251,100],[242,103],[249,108],[229,107],[211,114],[188,109],[179,101],[177,91],[181,66],[176,63],[168,64],[152,71],[141,84]];
        A.poly(ibis,'#203531'); path(A,ibis,glint,1,2); path(A,ibis,ink);
        A.ell(177,55,3,3,brass).px(177,55,dark);
        A.poly([[189,92],[198,86],[220,87],[238,100],[215,96],[200,102]],'#e6a84e');
        for(let i=0;i<4;i++) A.line(193+i*7,93,200+i*7,103,ink);
        for(const x of [195,211]){
            const leg=[[x,104],[x+2,117],[x,124],[x-9,125]];
            path(A,leg,glint,2,1); path(A,leg,ink); path(A,leg,ink,1);
        }
        A.hl(160,127,65,ink).hl(161,128,64,brass);
        stamp(A,154,135,'ΠΕΤΑΜΟΥΝ',glint,2); stamp(A,153,134,'ΠΕΤΑΜΟΥΝ','#152b2b',2);
        grain(A,rnd,142,69,98,60,190,['#55845c49','#ffcf721f'],4);
    }
    function notebook(A,rnd) {
        earth(A,rnd,false);
        mount(A,238,188,67,31,.99,-.126,.145,.957,B=>{
            // Grimy transparent bag. Double zip, crinkled edges and a few
            // strips of reflected sky crossing the ink on the page inside.
            const bag=[[10,4],[221,4],[222,36],[228,57],[225,123],[232,169],[186,180],[27,178],[6,174],[13,153],[6,128],[14,47],[10,4]];
            B.poly(bag.map(([x,y])=>[x+4,y+9]),'#45202b68');
            B.poly(bag,'#bce1e359'); path(B,bag,'#e8d7a1');
            B.r(9,11,215,7,'#9a3435').hl(10,12,213,'#ffa469').hl(10,14,213,'#ff6e49').hl(10,18,213,glint);
            B.r(28,23,187,148,'#794438');
            B.vgrad(25,21,187,147,'#fff3cd','#e9be7b');
            B.vl(42,22,146,'#d48167').hl(25,21,187,glint);
            for(let i=0;i<11;i++) {
                const y=37+i*12;
                B.hl(26,y,185,'#b1a888');
                if(i===0 || (i>4&&i<10)) scribe(B,rnd,48,y-2,i===9?79:149,'#513237');
                B.ell(26,y-3,4,4,'#926a59').hl(30,y-4,2,'#c8a469');
            }
            const c='#463037';
            // Owl, eye, serpent and lion, in the order of Miriam's clue.
            B.ell(57,62,8,13,c).ell(58,62,6,11,'#f6d69b');
            B.ell(57,54,9,7,c).ell(54,54,3,3,glint).ell(60,54,3,3,glint).px(54,54,c).px(60,54,c);
            B.line(48,45,52,50,c).line(65,45,62,50,c).line(54,61,60,70,c).hl(50,76,16,c);
            path(B,[[85,57],[98,49],[104,50],[114,57],[103,63],[90,62],[85,57]],c);
            B.ell(100,56,4,5,c).px(99,54,glint).line(100,63,96,75,c).line(104,63,110,71,c);
            path(B,[[108,71],[114,70],[115,67],[111,67]],c);
            const snake=[[123,73],[135,71],[146,73],[153,69],[149,64],[138,65],[134,61],[141,56],[140,50],[133,48],[125,53]];
            path(B,snake,c);path(B,snake,c,1,1);
            B.ell(131,52,4,3,c).px(130,51,glint);
            B.ell(172,57,7,8,c).ell(170,55,5,4,glint).px(168,55,c);
            path(B,[[165,57],[162,60],[168,60],[170,66],[161,73],[175,73],[185,70],[191,73],[198,72],[193,62],[179,60]],c);
            path(B,[[193,62],[201,60],[198,49],[202,45]],c);
            B.line(178,62,174,70,c).hl(161,75,41,c);
            path(B,[[156,155],[164,146],[163,154],[171,146],[170,154],[175,153]],c);
            B.r(179,153,2,2,c);
            grain(B,rnd,36,25,171,139,420,['#eca76140','#ffeeb542'],7);
            // The smudge in Miriam's notebook is the same white plaster
            // the player can see in the shaft. Broken ridges catch the light.
            for(let r=3;r<16;r+=2) for(let i=0;i<85;i++) {
                if(rnd()<.25) continue;
                const a=i*.071,u=round(cos(a)*r*.76),v=round(sin(a)*r);
                B.px(197+u-round(v*.25),118+v,i%5?'#fffdf1cf':'#fff9e77a');
            }
            grain(B,rnd,175,106,37,32,113,['#ffffebe0','#fffaf5a6']);
            for(const p of [
                [[7,172],[27,116],[44,105],[22,143],[21,165]],
                [[213,21],[193,42],[217,30],[228,90]],
                [[229,169],[160,174],[200,165],[179,131],[211,160]],
                [[11,29],[76,19],[44,31],[17,64]]
            ]) B.poly(p,'#f0ffff73');
            path(B,[[9,142],[16,149],[19,166],[27,176],[56,173]],glint);
            path(B,[[215,52],[206,93],[222,134],[216,164],[189,178]],glint);
        });
    }

    function plate(draw,open) {
        const [c,g] = mk(640,378);
        g.translate(128,84);
        draw(pa(g),rng('Miriam'),open);
        // A slant of warm light across the object, with cooler shadows
        // behind the rim. Keep high contrast at the center for tiny text.
        glow(g,133,44,173,'#ffce6823','#ffad4800');
        const vignette = g.createRadialGradient(192,99,38,192,99,260);
        vignette.addColorStop(0,'#170b2300');
        vignette.addColorStop(.43,'#140f2027');
        vignette.addColorStop(.74,'#18112991');
        vignette.addColorStop(1,'#100c1d');
        g.fillStyle=vignette; g.fillRect(-128,-84,640,378);
        return c;
    }
    const artwork = {
        c1a_codex:[codex,[[177,101],[118,47]]],
        c1a_sieve_key:[key,[[214,103],[256,89],[152,78]]],
        c1a_trenchA_find:[notebook,[[83,42],[248,21]]],
        puzzle_glyph_solved:[seal,[[140,28],[176,54],[251,37]]]
    };
    // A short glint as the lamp moves across the edge, then let the object
    // sit still while the player reads. Locations are on the actual metal,
    // stitching and folds in the plastic, not random points on the image.
    function highlight(g,x,y,t) {
        if(t<=0 || t>=1) return;
        const s=sin(PI*t)**2, r=round(5*s);
        const d=g.createRadialGradient(x,y,0,x,y,23);
        d.addColorStop(0,'#ffe4a7b3');
        d.addColorStop(1,'#ffb95800');
        g.save();
        g.globalCompositeOperation='lighter';
        g.globalAlpha=s;
        g.fillStyle=d;
        g.fillRect(x-23,y-23,46,46);
        pa(g).hl(x-r,y,2*r+1,glint).vl(x,y-r-1,2*r+3,glint);
        g.restore();
    }
    let turned = null;
    function draw(g,w,h,scene,elapsed,reduced) {
        if (!Object.prototype.hasOwnProperty.call(artwork,scene)) return;
        const [paint, glints] = artwork[scene];
        const open = paint===codex && Dlg.page>0 &&
            /open the flap|first page|Tucked inside/i.test(Dlg.pages.slice(0,Dlg.page+1).flat().join(' '));
        if (!open) turned=null;
        else if(turned===null || elapsed<turned) turned=elapsed;
        const show = reduced ? 1 : ease(elapsed/.48);
        const page = open ? reduced ? 1 : ease((elapsed-turned)/.34) : 0;
        // A longer list of replies can appear if Hana has been met. Move
        // the notebook into the free half of the screen as the choices open.
        const free = max(32,h-65);
        const note = paint===notebook;
        const aside = note && Dlg.choosing() && Dlg.choices.length>1 && w>230 ?
            reduced ? 1 : ease(Dlg.ct/.38) : 0;
        const cy=round(free*(note ? .46 : .5)), cx=w*(.5-.24*aside);
        const fit = min(w/(288+42*page),free/(note?226:201));
        const scale = (fit+(min(fit,w/515)-fit)*aside)*(reduced ? 1 : .92+.08*ease(elapsed/1.85));
        const W=round(640*scale),H=round(378*scale),x=round(cx-W/2),y=round(cy-H/2);
        g.save();
        g.imageSmoothingEnabled=false;
        g.globalAlpha=show;
        g.fillStyle='#100c1d'; g.fillRect(0,0,w,h);
        function layer(k,open,alpha) {
            if (!scenes.has(k)) scenes.set(k,plate(paint,open));
            g.globalAlpha=alpha;
            g.drawImage(scenes.get(k),x,y,W,H);
        }
        if (page<1) layer(scene,false,show);
        if (page>0) layer(scene+'Open',true,page*show);
        if(!reduced) {
            if (!open) for (let i=0;i<glints.length;i++) {
                const [u,v] = glints[i];
                highlight(g,round(x+(u+128)*W/640),round(y+(v+84)*H/378),(elapsed-.45-i*.45)/.7);
            }
            // Dust floating in the lamplight, well above the written lines.
            for(let i=0;i<31;i++) {
                const u = ((i*173.13+elapsed*2.2)%w);
                const v = (i*71.39+free*4-(elapsed*3.4)%free)%free;
                g.globalAlpha=show*(.24+.23*sin(i+elapsed*1.5));
                g.fillStyle=i%2?glint:brass;
                g.fillRect(round(u),round(v),i%7===0?2:1,1);
            }
        }
        g.restore();
    }
    return { draw };
})();
