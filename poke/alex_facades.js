// Alexandria • the seafront and the old city. Each threshold sits at (0,0).
// Only cache the silhouette currently in use for each address. Clocks, flags
// and moving reflections are separate so a change of save takes effect at once.
const AlexFacades=(()=>{
    const {round,sin,cos,PI,floor}=Math,cache=new Map();
    const cream='#ffeccc';
    const ink='#252442',deep='#18213c',wine='#703d48',wood='#a45c3f',amber='#e9904a',
        gold='#ffcb63',milk='#fff2c6',white='#fffdeb',red='#c53b40',coral='#fc7350',
        sea='#225576',tile='#1b8585',foam='#8ee8cf',spray='#d8f8e5',sky='#61bad1',
        moss='#32725c',leaf='#6d993e',lime='#b4d560',rose='#e0476b',pink='#ff91a1',
        shade='#3a1b463b',cast='#29193758';
    // Shadow, cool half-tone, warm wall, edge.
    const chalk=['#6e6872','#aaa29a','#efe2bd','#fff9da'],
        stone=['#80544f','#b5865e','#e5b875','#ffe3a1'],
        pinkstone=['#853f45','#b35a45','#ee9262','#ffc586'],
        blue=['#27385d','#326488','#52adc4','#a4eeee'],
        teal=['#203553','#1b6b72','#339c91','#95dfbc'],
        terracotta=['#7f3847','#ba5141','#ed7a4d','#ffb467'];
    const both=fn=>{fn(-1);fn(1);};
    function paint(a,id,night,lights,auction){
        const next=rng('Alexandria/'+id);
        const glass=night?amber:sea,glint=night?milk:sky;
        function wall(x,y,w,h,p,brick=false){
            a.r(x,y,w,h,ink).r(x+1,y+1,w-2,h-2,p[2]).vl(x+1,y+2,h-3,p[3])
                .r(x+w-10,y+1,9,h-2,p[1]).r(x+w-3,y+1,2,h-2,p[0]);
            if(brick)for(let j=0;j+8<h;j+=8){
                a.hl(x+2,y+j,w-4,'#772c431f');
                for(let i=(j%16?11:3);i<w-4;i+=18)
                    a.vl(x+i,y+j,8,'#64254330').hl(x+i+1,y+j+1,5,'#ffefae62');
            }
            for(let i=0;i<w*h/290;i++){
                const u=x+3+floor(next()*(w-13)),v=y+3+floor(next()*(h-6));
                a.hl(u,v,2+next()*4,'#86263f24').hl(u,v+1,2,'#fff8cb77');
            }
            a.r(x+1,y+1,w-2,5,shade).r(x+1,y+h-7,w-2,6,p[1]).hl(x+1,y+h-7,w-3,p[3]).hl(x+1,y+h-3,w-3,p[0]);
        }
        function ledge(x,y,w,p){
            a.r(x,y,w,7,ink).r(x+1,y+1,w-2,5,p[1]).hl(x+1,y+1,w-2,p[3])
                .hl(x+1,y+2,w-3,p[2]).hl(x+3,y+4,w-6,p[0]).r(x+4,y+7,w-5,3,shade);
        }
        function arch(x,y,r,h,col,point=false){
            a.r(x-r,y-h,r*2+1,h,col);
            for(let j=0;j<=r;j++){
                const z=j/r,q=round(r*Math.sqrt(1-z*z)*(point?1-.62*z:1));
                a.hl(x-q,y-h-j,q*2+1,col);
            }
        }
        function lamp(x,y){
            a.vl(x,y-9,18,ink).r(x-2,y-6,5,13,ink).r(x-4,y-4,9,9,ink)
                .r(x-3,y-3,7,7,amber).r(x-2,y-3,4,7,gold).r(x-1,y-3,2,6,white)
                .hl(x-2,y-5,4,gold).hl(x-2,y+5,4,wood).px(x,y+8,gold);
            lights.push([x,y]);
        }
        function pot(x,y){
            a.ell(x+3,y,11,3,cast).r(x-6,y-12,13,12,wine).r(x-5,y-10,9,9,wood)
                .r(x-3,y-9,2,7,amber).r(x-8,y-13,17,5,ink).r(x-7,y-12,15,2,amber);
            for(let j=0;j<9;j++){
                const u=x+j*3-12,v=y-18-floor(next()*8);
                a.line(x,y-13,u,v,ink).ell(u,v,3,3,moss).hl(u-2,v-2,4,j%2?leaf:lime)
                    .line(x,y-13,u-1,v+1,j%3?leaf:moss);
            }
        }
        function ivy(x,y,w,h=6,col=rose){
            for(let j=0;j<w;j+=4){
                const u=x+j,v=y+floor(next()*h);
                a.ell(u+1,v+1,6,5,ink).ell(u,v,6,5,moss).ell(u-1,v-2,4,3,leaf)
                    .hl(u-3,v-4,3,lime).px(u,v-2,lime);
                if(next()>.28)a.ell(u,v,3,2,wine).ell(u,v-1,3,2,col).hl(u-2,v-2,3,pink).px(u-1,v-3,white);
            }
        }
        function rail(x,y,w,h=12){
            a.r(x,y,w,3,ink).hl(x+1,y,w-2,cream).hl(x,y+h-2,w,ink);
            for(let i=0;i<w;i+=6)a.r(x+i,y+2,2,h-2,ink).vl(x+i,y+3,h-5,'#78778b');
        }
        function bay(x,y,r=11,h=22,point=false){
            if(typeof Glass!=='undefined') Glass.pane(a.g,x-r+2,y-h+4,r*2-3,h-7,'61bad1 8ee8cf 4a96b2 fff2c6 fffdeb ffcb63',night);
            arch(x+1,y+2,r+3,h,shade,point);
            arch(x,y,r+3,h,cream,point);arch(x,y,r+2,h,wine,point);
            arch(x,y,r+1,h,ink,point);arch(x,y-2,r-1,h-3,glass,point);
            a.r(x-r+2,y-h+4,r*2-3,h-7,glint).r(x-r+3,y-h+4,2,h-7,night?white:foam)
                .r(x+1,y-h+4,r-3,h-8,night?gold:'#4a96b2').hl(x-r,y-h,r*2+1,ink)
                .vl(x,y-h-r+2,h+r-3,ink).hl(x-r,y-7,2*r,ink)
                .hl(x-r-4,y,2*r+9,cream).hl(x-r-4,y+1,2*r+9,wine);
        }
        function panes(x,y,n,w,h){
            if(typeof Glass!=='undefined'&&h>12) Glass.pane(a.g,x,y+4,n*w-2,h-5,'3683a0 61bad1 ffcb63 fff2c6',night);
            a.r(x-2,y-2,n*w+3,h+4,ink);
            for(let j=0;j<n;j++){
                const u=x+j*w;
                a.r(u,y,w-2,h,glass).r(u+1,y+4,w-4,h-5,night?gold:'#3683a0')
                    .poly([[u+1,y+4],[u+w-4,y+4],[u+1,y+h-2]],glint)
                    .vl(u,y+1,h-1,glint).hl(u-1,y+9,w,ink).hl(u-1,y+h-4,w,ink);
            }
            a.hl(x-2,y-2,n*w+3,milk).hl(x-2,y+h+1,n*w+3,ink);
        }
        function steps(w,p=chalk){
            for(let j=0;j<3;j++){
                const l=w+j*4,y=-9+j*3;
                a.r(-l,y,l*2+1,3,p[0]).hl(-l,y,l*2+1,p[3]).hl(-l,y+1,l*2,p[1]);
            }
        }
        function door(p=teal,point=false){
            arch(0,-8,26,42,ink,point);arch(0,-8,25,42,p[3],point);
            arch(0,-8,23,42,p[1],point);arch(0,-8,21,42,ink,point);
            arch(0,-10,18,40,glass,point);
            for(let i=-1;i<=1;i++)a.line(0,-50,i*11,-67+Math.abs(i)*7,ink);
            a.r(-20,-51,41,43,deep).hl(-20,-52,41,p[3]).r(-11,-44,23,35,wine)
                .r(-9,-40,19,30,amber).r(-7,-38,15,27,gold).r(-6,-35,13,21,milk)
                .hl(-7,-24,15,amber).vl(0,-38,26,amber).hl(-8,-14,17,wood)
                .poly([[-6,-13],[6,-13],[15,-8],[-15,-8]],gold);
            both(s=>{
                const x=s*17-3;
                a.r(x,-48,7,39,p[1]).vl(x,-48,39,p[3]).r(x+1,-46,5,21,p[0])
                    .r(x+2,-45,3,18,p[2]).hl(x+2,-20,3,gold);
                lamp(s*32,-36);
            });
            steps(24,p===stone?stone:chalk);
        }
        // Timber service shutters, glazed office doors and recessed arcade gates.
        function shutter(p,roller=false){
            a.r(-25,-61,51,53,ink).r(-23,-60,47,51,p[2]).r(-20,-55,41,47,deep)
                .r(-14,-48,29,40,sea).r(-10,-45,21,36,wood).r(-8,-42,17,34,amber)
                .r(-5,-40,11,29,night?white:milk).hl(-8,-25,17,wood);
            both(d=>{
                const x=d*18-5;
                a.r(x,-58,11,49,p[0]).r(x+1,-57,9,47,p[1]).vl(x+1,-57,47,p[3])
                    .r(x+3,-38,5,14,p[0]).r(x+4,-37,3,11,p[2]).hl(x+3,-20,5,gold);
                lamp(d*31,-32);
            });
            if(roller){
                for(let i=0;i<4;i++)a.r(-22,-60+i*4,45,4,p[0]).hl(-22,-59+i*4,44,p[2]);
            }else{
                a.r(-24,-60,49,11,ink);
                for(let i=-2;i<=2;i++)a.r(i*9-4,-59,8,8,glass).hl(i*9-4,-58,7,glint);
            }
            ledge(-27,-65,55,p);steps(22);
        }
        function glazed(p){
            a.r(-33,-63,67,55,ink).r(-30,-60,61,52,deep)
                .r(-15,-53,31,45,p[0]).r(-11,-46,23,38,wood).r(-9,-43,19,35,gold)
                .r(-7,-41,15,33,milk).vl(0,-41,32,wood).hl(-8,-25,17,amber);
            both(d=>{
                const x=d*22-7;
                a.r(x,-58,15,48,p[1]).r(x+1,-57,13,39,ink);
                panes(x+3,-54,1,12,33);a.r(x+5,-32,5,2,gold);lamp(d*36,-31);
            });
            ledge(-39,-70,79,p);steps(28);
        }
        function arcade(p,point){
            arch(0,-8,27,41,p[1],point);arch(0,-8,25,41,p[3],point);
            arch(0,-8,22,41,ink,point);arch(0,-8,19,39,deep,point);
            arch(0,-8,13,29,p[0],point);arch(0,-8,11,26,wood,point);arch(0,-8,8,23,night?gold:sky,point);
            both(d=>{
                const x=d*18-4;
                a.r(x,-48,9,39,wine).r(x+1,-47,7,37,wood).vl(x+2,-47,37,amber)
                    .r(x,-40,9,3,ink).r(x,-20,9,3,ink).px(x+4,-39,gold).px(x+4,-19,gold);
                lamp(d*31,-36);
            });
            lamp(0,-52);steps(24,p);
        }
        function awning(x,y,w,p){
            a.r(x+3,y+11,w,16,cast).r(x,y,w,19,ink).r(x+1,y+1,w-2,16,p[1]);
            for(let j=0;j<w;j+=14){
                const u=x+j,r=Math.min(14,w-j);
                a.r(u+1,y+1,r-1,13,p[2]).hl(u+1,y+1,r-1,p[3]).hl(u+1,y+13,r-1,p[3])
                    .r(u+2,y+18,r-3,3,ink).r(u+3,y+17,r-5,3,p[1]).hl(u+3,y+19,r-5,gold);
            }
        }
        function clock(x,y,r){
            a.ell(x,y,r+3,r+3,ink).ell(x,y,r+2,r+2,wood).ell(x,y,r+1,r+1,gold)
                .ell(x,y,r,r,ink).ell(x,y,r-1,r-1,milk);
            for(let j=0;j<12;j++){
                const a1=j*PI/6;
                a.line(x+sin(a1)*(r-2),y+cos(a1)*(r-2),x+sin(a1)*(r-4),y+cos(a1)*(r-4),ink);
            }
        }
        function crate(x,y,w=23){
            a.r(x,y-18,w,18,ink).r(x+1,y-17,w-2,16,wood).r(x+2,y-16,w-6,13,amber)
                .hl(x+1,y-17,w-2,milk).line(x+2,y-16,x+w-5,y-3,wood).line(x+w-5,y-16,x+2,y-3,wood)
                .vl(x+4,y-16,14,wine).vl(x+w-6,y-16,14,wine);
        }
        function ring(x,y,r=9){
            a.ell(x,y,r+1,r+1,ink).ell(x,y,r,r,coral)
                .r(x-2,y-r,5,r*2+1,white).r(x-r,y-2,r*2+1,5,white)
                .ell(x,y,r-3,r-3,ink).ell(x,y,r-4,r-4,sea);
        }
        // A short cast shadow, common to all sixteen pavements.
        a.poly([[-150,-96],[139,-94],[160,-68],[160,6],[-138,6]],shade)
            .r(-148,-14,299,17,cast);
        if(id==='fort'){
            wall(-146,-110,293,110,stone,true);
            wall(-91,-146,183,124,stone,true);
            wall(-46,-170,93,148,stone,true);
            function crenel(x,y,n){
                ledge(x-2,y,n*13+4,stone);
                for(let j=0;j<n;j++){
                    const u=x+j*13;
                    a.r(u,y-9,10,10,ink).r(u+1,y-8,8,9,stone[2]).vl(u+7,y-8,9,stone[0])
                        .hl(u+1,y-8,7,cream).r(u+4,y-5,2,5,wine);
                }
            }
            crenel(-45,-169,7);crenel(-90,-143,14);
            a.r(-1,-212,3,40,ink).vl(-1,-212,40,cream);
            both(s=>{
                const x=s*112;
                a.ell(x,-10,38,10,ink).ell(x,-11,37,9,stone[1]);
                wall(x-38,-139,77,131,stone,true);
                a.r(x+8,-138,20,129,shade).r(x+22,-138,15,129,shade)
                    .r(x-32,-136,9,129,'#fff8c63d');
                crenel(x-39,-139,6);
                for(const y of [-104,-51]){
                    ledge(x-38,y+5,77,stone);
                    for(let j=-1;j<=1;j++)a.r(x+j*23-3,y-13,6,14,stone[3]).r(x+j*23-3,y-14,5,13,ink);
                }
                for(let j=0;j<2;j++)bay(s*(24+j*30),-97,6,17,true);
                a.r(s*60-3,-57,6,17,ink).vl(s*60+3,-57,17,cream);
            });
            ledge(-77,-89,155,stone);wall(-43,-82,87,82,stone,true);
            crenel(-45,-83,7);arcade(stone,true);
        }
        if(id==='yacht'){
            // The launch faces the stern of the moored Theodora.
            wall(-151,-128,303,128,stone);
            a.r(-145,-125,291,117,sea).r(-144,-124,289,114,tile);
            for(let j=0;j<100;j++)a.hl(-140+next()*264,-123+next()*112,3+next()*14,j%4?sea:foam);
            a.poly([[-138,-92],[133,-92],[108,-32],[-118,-32]],ink)
                .poly([[-136,-90],[131,-90],[107,-39],[-118,-39]],'#314365')
                .poly([[-130,-75],[119,-75],[104,-49],[-122,-49]],deep)
                .hl(-117,-40,225,coral).hl(-120,-48,230,amber);
            for(let j=-5;j<=5;j++)a.ell(j*20,-60,4,4,milk).ell(j*20,-60,3,3,glass);
            a.poly([[-93,-98],[-64,-150],[43,-150],[90,-98]],ink)
                .poly([[-91,-98],[-63,-149],[42,-149],[88,-98]],chalk[2]);
            a.r(-29,-183,6,33,ink).r(-28,-181,3,31,white).hl(-46,-176,39,ink)
                .line(-73,-146,-25,-181,ink).line(42,-147,-23,-181,ink)
                .ell(9,-156,10,10,ink).ell(9,-156,9,9,chalk[1]).ell(7,-158,7,7,white);
            panes(-55,-141,6,17,16);ledge(-68,-151,121,chalk);
            ledge(-90,-123,172,chalk);panes(-74,-115,9,16,18);
            a.r(-138,-97,272,11,ink).r(-137,-96,270,8,chalk[2]).hl(-136,-96,270,white);
            rail(-132,-110,264);ring(-89,-91);ring(76,-91);
            // The gangway shelter hides the boarding platform from the ferry.
            a.r(-24,-85,49,45,ink).r(-20,-80,41,38,glass).r(-17,-76,35,34,deep)
                .r(-9,-65,19,24,gold).r(-7,-64,15,20,milk);
            awning(-35,-99,70,blue);
            a.r(-9,-63,19,21,milk).hl(-9,-53,19,wood).vl(0,-63,21,wood);
            a.poly([[-23,-42],[23,-42],[44,0],[-44,0]],ink)
                .poly([[-22,-41],[22,-41],[41,-1],[-41,-1]],wood);
            for(let i=0;i<8;i++)a.hl(-22-i*2,-40+i*5,44+i*4,amber);
            for(const x of [-137,82]){
                for(let i=0;i<4;i++)a.r(x+i*16,-26,14,25,ink).r(x+i*16+1,-25,12,23,wood)
                    .hl(x+i*16+2,-24,9,amber).vl(x+i*16+2,-24,20,amber);
                rail(x,-33,63,13);
            }
            crate(92,0);crate(-112,0);ring(68,-17,8);
            both(s=>{
                a.line(s*23,-59,s*44,-17,ink).line(s*23,-58,s*44,-16,white)
                    .vl(s*23,-59,18,ink).vl(s*34,-37,17,ink).vl(s*44,-17,17,ink)
                    .line(s*101,-74,s*129,-9,ink).line(s*99,-74,s*127,-9,cream)
                    .r(s*128-5,-17,11,13,ink).hl(s*128-7,-17,15,gold);
                lamp(s*28,-66);
            });
        }
        if(id==='launch'){
            wall(-149,-105,299,105,chalk,true);ledge(-152,-108,305,teal);
            wall(-61,-140,123,140,teal);ledge(-65,-142,131,chalk);
            wall(-39,-168,79,28,blue);panes(-36,-165,6,12,20);
            ledge(-45,-175,91,teal);a.r(-1,-194,3,19,ink).hl(-13,-190,27,ink).hl(-8,-185,17,ink);
            both(s=>{
                panes(s*106-29,-72,4,15,42);awning(s*106-35,-91,70,terracotta);
                a.r(s*106-34,-31,69,5,ink).hl(s*106-33,-31,67,white);
                ring(s*47,-116);
            });
            wall(-132,-46,47,42,teal);
            a.r(-128,-42,37,32,cream);
            for(let j=0;j<5;j++)a.hl(-125,-34+j*5,25-(j%3)*5,wine).hl(-100,-34+j*5,6,red);
            crate(74,-2);crate(97,-2);crate(90,-20);pot(136,-1);pot(-70,-2);
            clock(0,-108,15);shutter(teal);awning(-42,-85,84,blue);
            a.r(-83,-121,7,13,ink).r(-82,-119,5,8,gold).hl(-81,-119,3,cream)
                .r(76,-121,7,13,ink).r(77,-119,5,8,coral).hl(78,-119,3,cream);
            for(let j=0;j<3;j++)a.hl(-80,-18+j*4,19,wood).hl(-80,-17+j*4,19,amber);
        }
        if(id==='boat'){
            wall(-148,-98,297,98,blue);ledge(-151,-102,302,teal);
            wall(-39,-132,93,131,chalk);
            a.poly([[-51,-129],[6,-164],[66,-129]],ink).poly([[-47,-130],[6,-162],[62,-130]],wood)
                .poly([[-41,-130],[6,-157],[56,-130]],terracotta[2]);
            ledge(-49,-134,112,terracotta);
            a.r(-141,-91,95,79,ink).r(-137,-89,87,76,sea);
            for(let i=0;i<6;i++)a.vl(-131+i*15,-82,67,teal[0]);
            a.r(-118,-143,6,73,ink).r(-117,-142,3,70,gold)
                .line(-115,-142,-73,-173,ink).line(-115,-134,-73,-165,ink)
                .line(-115,-138,-73,-169,amber).line(-112,-114,-73,-166,ink)
                .r(-74,-174,5,10,ink).vl(-71,-165,92,ink).vl(-110,-131,57,ink);
            a.r(-136,-19,85,8,ink).r(-135,-18,83,4,wood).r(-125,-33,6,32,ink).r(-71,-33,6,32,ink)
                .r(-106,-75,45,25,milk);panes(-103,-72,3,13,15);
            a.poly([[-153,-60],[-107,-53],[-46,-55],[-52,-24],[-126,-24]],ink)
                .poly([[-150,-58],[-107,-51],[-48,-53],[-53,-35],[-129,-35]],white)
                .poly([[-130,-36],[-51,-36],[-54,-28],[-125,-28]],coral).hl(-133,-42,81,sea);
            ring(-76,-50,7);panes(65,-77,5,14,21);awning(59,-95,84,teal);
            for(let i=0;i<4;i++)crate(53+23*i,-1);
            crate(100,-19);crate(123,-19);ring(81,-30);
            // Carved anchor over the boatyard entrance.
            a.ell(0,-116,5,5,ink).ell(0,-116,3,3,foam).r(-1,-112,3,24,ink)
                .hl(-9,-108,19,ink).line(0,-88,-14,-99,ink).line(0,-88,14,-99,ink);
            both(s=>a.ell(s*13,-98,2,2,ink));
            shutter(blue,true);awning(-35,-84,70,terracotta);
            // Diving cylinders, regulator and hose.
            for(const x of [54,66]){
                a.ell(x,-30,5,5,ink).r(x-5,-30,11,29,ink).r(x-4,-31,9,28,gold)
                    .vl(x-2,-32,29,white).r(x-4,-27,9,3,sea).r(x-4,-11,9,4,ink)
                    .r(x-2,-38,5,6,ink).hl(x-2,-37,7,coral);
            }
            a.line(54,-37,46,-33,ink).vl(46,-33,24,ink).r(44,-10,5,7,ink);
            a.line(-139,-99,-46,-89,ink);
            for(let j=0;j<5;j++){
                const x=-133+j*18,y=-98+j*2;
                a.poly([[x,y],[x+10,y+1],[x+4,y+11]],[coral,milk,gold][j%3]);
            }
        }
        if(id==='hotel'){
            // The streamlines wrap around the two seaward balconies.
            wall(-138,-149,277,149,chalk);
            for(let j=0;j<3;j++)ledge(-141,-157+7*j,283,j?chalk:pinkstone);
            both(s=>{
                const x=s*93;
                wall(x-56,-134,113,134,pinkstone);
                for(let i=0;i<3;i++){
                    const y=-134+i*43;
                    panes(x-45,y+7,6,15,29);
                    a.r(x-57,y+21,115,16,cast).r(x-53,y+23,107,11,red);
                    rail(x-54,y+20,109,13);ledge(x-59,y+32,119,chalk);
                    if((s===1)===(i===1))ivy(x-38,y+29,36,4);
                }
                a.r(x-56,-12,112,10,chalk[1]);ledge(x-56,-13,112,pinkstone);
                pot(s*54,-1);
            });
            wall(-40,-168,81,166,chalk);wall(-25,-176,51,84,stone);wall(-14,-184,29,100,teal);
            both(s=>{
                a.r(s*31-2,-157,5,62,pinkstone[1]).vl(s*31-2,-157,62,white)
                    .r(s*20-1,-164,3,66,wood).vl(s*20-1,-164,66,white);
            });
            a.r(-11,-181,23,94,wine).r(-9,-179,19,88,'#982e4b');
            const letters=[[5,5,7,5,5],[7,5,5,5,7],[7,2,2,2,2],[7,4,6,4,7],[4,4,4,4,7]];
            letters.forEach((glyph,i)=>glyph.forEach((bits,j)=>{
                for(let k=0;k<3;k++)if(bits&(4>>k))a.r(-4+k*3,-175+i*16+j*3,3,3,night?white:gold);
            }));
            ledge(-52,-94,105,stone);glazed(pinkstone);
            for(let j=0;j<3;j++)ledge(-51-j*4,-68-j*7,103+j*8,j===1?terracotta:stone);
            for(let j=-5;j<=5;j++)a.r(j*9-1,-59,3,3,night?white:gold);
            a.r(-14,-9,29,9,wine).r(-11,-9,23,9,red)
                .vl(-10,-9,9,gold).vl(10,-9,9,gold);
        }
        if(id==='survey'){
            // Instrument housings and the angled radio dish.
            wall(-145,-100,291,100,teal);
            wall(-118,-143,178,61,chalk,true);ledge(-122,-147,186,teal);
            panes(-109,-129,12,13,27);
            for(const x of [-92,-48])a.r(x,-162,34,15,ink).r(x+1,-161,32,14,chalk[1])
                .hl(x+2,-161,30,white).hl(x+4,-158,26,ink).hl(x+4,-155,26,ink).hl(x+4,-152,26,ink);
            a.vl(17,-183,38,ink).vl(20,-161,14,sea).hl(4,-168,27,ink).hl(8,-175,19,ink);
            a.r(98,-142,8,45,ink).r(99,-137,4,40,chalk[1])
                .poly([[65,-129],[118,-171],[119,-159],[115,-144],[98,-128],[79,-126]],ink)
                .poly([[68,-129],[117,-168],[117,-156],[114,-145],[97,-129],[80,-127]],chalk[2])
                .line(66,-129,118,-171,ink).line(67,-128,118,-169,white)
                .line(67,-129,77,-169,ink).line(77,-169,117,-170,ink)
                .line(77,-169,96,-144,sea).ell(77,-169,4,4,ink).ell(76,-170,2,2,gold);
            ledge(-149,-102,299,chalk);
            both(s=>{
                panes(s*96-35,-76,5,14,41);ledge(s*96-39,-34,78,blue);
                for(let i=0;i<3;i++){
                    const x=s*96+i*25-33;
                    a.r(x,-19,17,10,ink).hl(x+1,-14,15,teal[1]).hl(x+1,-11,15,teal[1]);
                }
                pot(s*52,-2);
            });
            wall(-43,-109,87,109,chalk);ledge(-48,-112,97,teal);
            // Compass rose in glazed tiles.
            a.ell(0,-88,14,14,ink).ell(0,-88,13,13,gold).ell(0,-88,12,12,tile)
                .poly([[-3,-91],[2,-100],[3,-90],[12,-88],[3,-85],[-2,-76],[-3,-86],[-12,-88]],white)
                .poly([[-3,-86],[3,-90],[-2,-76]],coral);
            glazed(teal);
            for(let j=0;j<2;j++){
                const x=65+j*37;
                a.r(x,-38,29,19,ink).r(x+1,-37,27,17,blue[1]).r(x+2,-36,25,15,white)
                    .vl(x+13,-35,13,gold).hl(x+4,-28,21,teal[3]).line(x+6,-22,x+21,-33,sky);
            }
        }
        if(id==='books'){
            // The library's inclined sun-disc. Project the seams onto the
            // sloping glass, then lay the carved stone courses beneath it.
            a.r(-151,-35,303,35,sea).r(-150,-31,301,28,tile);
            for(let j=0;j<50;j++)a.hl(-147+next()*273,-27+next()*23,next()*17+2,j%3?sky:foam);
            const slope=x=>-.365*x-100;
            const xOf=(t,v)=>round(144*t-.2*v);
            for(let x=-145;x<=145;x++){
                const n=x/145,h=Math.sqrt(1-n*n),y=round(slope(x));
                a.vl(x,y-round(37*h),round(34*h)+1,ink)
                    .vl(x,y-round(37*h)+1,round(34*h)+3,night?sea:blue[2])
                    .vl(x,y-round(4*h),-y+round(4*h)-20+round(7*h),ink)
                    .vl(x,y-round(4*h)+2,-y+round(4*h)-24+round(7*h),x<95?'#c9afa3':'#af9090');
            }
            for(let j=0;j<=5;j++){
                let prev;
                for(let k=-24;k<=24;k++){
                    const t=k/24,h=Math.sqrt(1-t*t),x=xOf(t,j*h),y=round(slope(x)-(37-6*j)*h);
                    if(prev)a.line(...prev,x,y,j===0?white:j===5?deep:foam);
                    prev=[x,y];
                }
            }
            for(let x=-132;x<140;x+=13){
                const h=Math.sqrt(1-(x/145)**2);
                a.line(x,slope(x)-37*h,x-1,slope(x)-5*h,sea);
            }
            for(let x=-136;x<140;x+=16){
                for(let y=-29;y>=slope(x)+9;y-=13){
                    const j=floor(next()*8);
                    const glyph=[
                        [-4,3,0,-4,4,3],[-4,-2,4,2,4,-4,-4,3],[-4,-4,3,-4,-2,1,0,3],
                        [0,-5,4,-1,0,3,-4,-1,0,-5],[-4,-4,-4,1,3,1,3,-4,0,3],
                        [-4,1,-3,-3,1,-4,3,-2,1,0,-4,1,-1,3],[-4,-4,3,-4,-4,2,3,2],[-4,-4,3,2,3,-4,-4,2]
                    ][j];
                    for(const d of [1,0])for(let i=2;i<glyph.length;i+=2)
                        a.line(x+glyph[i-2]+d,y+glyph[i-1],x+glyph[i]+d,y+glyph[i+1],d?'#fae4c6':'#795867');
                }
            }
            wall(-66,-72,133,62,teal);
            panes(-60,-65,10,12,49);ledge(-72,-73,145,chalk);ledge(-72,-67,145,blue);
            a.r(-24,-60,49,50,ink).r(-20,-59,41,48,sea).r(-11,-50,23,39,deep)
                .r(-7,-42,15,31,gold).r(-5,-37,11,24,white).vl(0,-41,30,amber);
            both(s=>{lamp(s*25,-43);pot(s*55,-9);});
            steps(29);
        }
        if(id==='cafe'){
            wall(-145,-104,291,104,chalk);
            wall(-119,-143,202,54,blue);
            for(let j=0;j<5;j++)bay(-97+j*39,-102,10,18);
            ledge(-124,-147,212,chalk);
            rail(-118,-111,200,13);ledge(-150,-100,301,blue);
            a.ell(111,-117,29,31,ink).ell(111,-117,28,30,blue[1]).ell(106,-117,23,29,blue[2])
                .r(75,-121,72,25,ink).r(76,-120,70,23,chalk[2]);
            bay(111,-100,6,7);
            both(s=>{
                panes(s*96-41,-67,6,14,44);
                awning(s*96-49,-82,98,blue);
                for(let j=0;j<2;j++){
                    const x=s*(65+j*55);
                    a.ell(x+1,-2,24,3,cast);
                    both(d=>{
                        const u=x+d*19;
                        a.r(u-5,-23,11,10,ink).r(u-4,-22,9,7,sky)
                            .r(u-6,-13,13,3,sea).vl(u-5,-10,9,ink).vl(u+4,-10,9,ink);
                    });
                    a.r(x-2,-22,5,21,ink).hl(x-7,-2,15,ink)
                        .ell(x,-18,15,5,ink).ell(x,-20,15,5,sea).ell(x,-21,14,4,milk)
                        .r(x-4,-27,7,7,wine).r(x-3,-26,5,3,white).hl(x+3,-25,3,wine);
                }
            });
            ivy(-138,-98,63,11);ivy(40,-98,102,11);ivy(-119,-145,51,9);
            wall(-43,-99,87,99,chalk);ledge(-47,-104,95,blue);door(blue);
            both(s=>{const x=s*18-5;
                for(let j=0;j<7;j++)a.hl(x,-43+j*3,10,sky);
                ivy(s*37-8,-63,16,8);
            });
            a.ell(12,-88,6,5,wood).ell(12,-88,4,3,cream)
                .r(-12,-95,23,11,sea).r(-10,-94,20,8,sky).hl(-12,-95,23,white)
                .hl(-14,-82,29,sea).hl(-11,-81,23,sea);
        }
        function pillar(x,y,h,p){
            a.r(x-9,y-h,19,h,ink).r(x-8,y-h,17,h,p[1]).r(x-7,y-h,9,h,p[2]).r(x-5,y-h,3,h,p[3]).vl(x+6,y-h,h,p[0]);
            ledge(x-12,y-7,25,p);ledge(x-14,y-h-3,29,p);
        }
        function ruins(){
            wall(-149,-93,299,93,stone,true);
            for(let j=0;j<3;j++)a.r(-142,-86+27*j,286,26,['#c68b5c','#d3a466','#e1b16b'][j]);
            for(let j=0;j<110;j++){
                const u=floor(-135+next()*267),v=floor(-83+next()*76),r=1+floor(next()*5);
                a.ell(u,v,r,2,wood).ell(u-1,v-1,r,2,stone[2]).hl(u-r,v-2,r,cream);
            }
            both(s=>{
                for(let j=0;j<3;j++){
                    const x=s*(54+j*34);
                    wall(x-13,-123,27,46,stone,true);ledge(x-14,-126,29,stone);
                    if(j===1)a.r(x-11,-141,23,16,ink).r(x-10,-140,21,15,stone[1]).r(x-10,-140,14,15,stone[2]);
                }
                rail(s*88-58,-22,117,15);ledge(s*88-58,-7,117,stone);
            });
        }
        if(id==='catacombs'){
            ruins();
            // Half-buried portal and flanking recesses in the cut rock.
            wall(-116,-85,233,73,pinkstone,true);
            wall(-71,-112,143,84,stone,true);ledge(-80,-114,161,stone);
            a.poly([[-76,-114],[0,-150],[76,-114]],ink)
                .poly([[-71,-115],[0,-148],[71,-115]],stone[2])
                .poly([[-57,-118],[0,-144],[57,-118]],stone[0])
                .poly([[-50,-118],[0,-141],[50,-118]],pinkstone[1]);
            both(s=>{
                // Carved sun wings.
                for(let j=0;j<4;j++){
                    const x=s*(7+j*5);
                    a.line(x,-131+j,x+s*11,-122+j,stone[3]).line(x,-130+j,x+s*11,-121+j,stone[0]);
                }
                pillar(s*55,-16,84,stone);ledge(s*94-28,-89,57,stone);
                arch(s*90,-25,13,31,wine);arch(s*90,-25,10,30,ink);
                a.ell(90*s,-42,6,10,wood).ell(90*s-2,-43,4,8,amber).r(90*s-4,-57,9,8,wood).hl(90*s-5,-57,11,gold);
                for(let j=0;j<3;j++)ivy(s*126-12,-88+j*8,24-j*4,8,amber);
                pot(s*131,-6);
            });
            a.ell(0,-128,10,10,wine).ell(0,-129,9,9,amber).ell(-2,-131,6,5,gold);
            arch(0,-12,41,45,ink);arch(0,-12,39,45,stone[1]);arch(0,-12,34,45,stone[3]);
            arch(0,-12,32,45,wine);arch(0,-12,29,45,deep);arch(0,-12,18,33,'#603550');
            // Steps lead down, with a landward railing and a low lamp below.
            for(let j=0;j<8;j++){
                const x=12+j*3,y=-40+4*j;
                a.r(-x,y,x*2+1,4,wine).hl(-x,y,x*2+1,j<4?wood:stone[2]);
            }
            steps(37,stone);lamp(0,-54);lamp(-46,-38);lamp(46,-38);
        }
        if(id==='market'){
            // Two fish halls joined by a shaded auction passage.
            wall(-149,-97,299,97,teal,true);
            both(s=>{
                const x=s*74;
                a.poly([[x-82,-96],[x,-149],[x+82,-96]],ink)
                    .poly([[x-78,-97],[x,-147],[x+78,-97]],blue[1])
                    .poly([[x-68,-101],[x,-141],[x+68,-101]],blue[2]);
                panes(x-23,-120,4,12,20);
                a.r(x-61,-83,122,73,ink).r(x-55,-82,110,71,sea);
                for(let j=0;j<5;j++){
                    const u=x-42+21*j;
                    a.vl(u,-76,25+j%3*6,ink);lamp(u,-61+j%3*6);
                }
                awning(x-77,-95,154,s<0?teal:blue);
                const u=s*85-49;
                a.r(u,-35,98,31,ink).r(u+1,-34,96,29,wood).hl(u,-36,97,amber)
                    .r(u+3,-32,92,13,auction?foam:chalk[1]).hl(u,-18,97,ink);
                for(let j=0;j<7;j++){
                    const q=u+10+j*13;
                    a.r(q-5,-17,3,12,amber);
                    if(auction)a.line(q,-30,q-5,-20,sea).line(q+2,-30,q-3,-20,white)
                        .ell(q,-26,3,4,j%2?chalk[1]:sky).px(q,-28,ink);
                    else a.r(q-6,-32,12,13,wood).r(q-6,-32,9,12,'#c68855').hl(q-5,-31,8,amber).px(q,-30,wine);
                }
            });
            wall(-32,-88,65,81,stone);a.r(-23,-70,47,63,ink).r(-15,-58,31,52,sea)
                .r(-10,-51,21,44,teal[1]).r(-8,-46,17,38,night?amber:sky);
            a.r(-15,-54,31,5,wood).hl(-15,-52,31,gold);
            awning(-28,-82,56,teal);steps(20);
            if(auction){
                // Chalk lot numbers are hung on strings when the boats unload.
                for(const x of [-109,-70,70,109]){
                    a.vl(x,-74,21,ink).r(x-9,-55,18,16,ink).r(x-8,-54,16,14,milk)
                        .r(x-4,-52,3,9,red).r(x+1,-52,4,4,red).hl(x+1,-45,4,ink);
                }
            }else{
                for(const x of [-133,34])a.r(x,-66,99,26,teal[0]).r(x+2,-65,95,23,teal[1])
                    .hl(x+2,-46,95,blue[0]).hl(x+2,-58,95,blue[0]).hl(x+2,-52,95,blue[0]);
                lights.length=0;lamp(-28,-29);lamp(28,-29);
            }
            // Enamel fish on the auction sign.
            a.ell(0,-108,43,23,ink).ell(0,-108,42,22,gold).ell(0,-108,40,20,teal[0])
                .poly([[8,-108],[28,-119],[26,-108],[29,-97]],white)
                .ell(-5,-108,22,11,white).ell(-5,-111,20,7,foam).ell(-17,-110,2,2,ink)
                .line(-12,-100,-12,-115,sea).hl(-6,-108,17,sky);
            ring(-139,-36);crate(123,0);crate(116,-18);crate(-150,-1);
        }
        if(id==='pillar'){
            ruins();
            // Rose granite, Corinthian acanthus, square abacus.
            wall(-35,-76,71,35,pinkstone,true);ledge(-39,-78,79,stone);ledge(-44,-46,89,stone);
            a.r(-16,-186,33,105,ink).r(-15,-186,31,105,'#aa5b50')
                .r(-14,-186,21,105,'#cb7660').r(-13,-186,13,105,'#f79767').r(-10,-186,4,105,'#ffc785')
                .vl(12,-186,105,'#713f46').r(-15,-182,31,9,cast);
            for(let j=0;j<45;j++)a.hl(-12+next()*22,-176+next()*91,1+next()*3,shade);
            ledge(-21,-86,43,pinkstone);ledge(-20,-187,41,pinkstone);
            for(let i=-2;i<=2;i++){
                const x=i*8;
                a.ell(x,-196,6,10,wine).ell(x,-197,5,9,pinkstone[2])
                    .line(x,-186,x+2* i,-203,stone[3]).line(x+2,-186,x+2*i+2,-203,pinkstone[0])
                    .ell(x,-201,4,4,pinkstone[0]).ell(x-1,-202,2,2,stone[3]);
            }
            ledge(-27,-211,55,pinkstone);
            both(s=>{
                // The two sphinxes face the visitor, with their bodies in profile.
                const x=s*70;
                wall(s*88-46,-35,93,19,stone,true);ledge(s*88-48,-37,97,stone);
                a.ell(s*97,-53,34,18,wine).ell(s*96,-54,34,17,pinkstone[1])
                    .ell(s*95,-58,34,13,pinkstone[2]).ell(s*114,-52,16,15,wine)
                    .ell(s*114,-53,15,14,pinkstone[2]).hl(s*115-5,-65,9,stone[3])
                    .ell(x,-59,20,22,wine).ell(x-1,-60,19,21,pinkstone[2]);
                // Folded haunch, heel, haunch line and tail along the plinth.
                a.line(s*98,-42,s*109,-52,wood).line(s*109,-52,s*115,-48,wood)
                    .line(s*104,-46,s*123,-46,stone[3]).line(s*99,-42,s*126,-42,wine)
                    .line(s*98,-39,s*125,-39,pinkstone[2]).line(s*125,-39,s*130,-46,wine)
                    .line(s*130,-46,s*131,-55,wine).line(s*97,-47,s*109,-51,stone[3])
                    .line(s*94,-60,s*100,-68,stone[3]);
                for(const d of [-1,1]){
                    const u=x+d*10;
                    a.r(u-6,-50,13,14,wine).r(u-5,-48,11,11,pinkstone[2])
                        .hl(u-5,-42,11,stone[3]).vl(u-2,-40,4,wood).vl(u+2,-40,4,wood);
                }
                a.poly([[x-21,-56],[x-16,-95],[x-9,-102],[x+10,-102],[x+16,-95],[x+21,-56]],ink)
                    .poly([[x-20,-57],[x-15,-94],[x-9,-101],[x+10,-101],[x+15,-94],[x+20,-57]],pinkstone[1]);
                for(let j=0;j<7;j++)a.hl(x-15-floor(j*.6),-92+j*5,31+j,pinkstone[2]);
                a.ell(x,-80,12,16,wine).ell(x,-81,11,15,pinkstone[2])
                    .r(x-3,-68,7,10,wood).vl(x-2,-68,10,stone[2])
                    .hl(x-9,-82,6,wine).hl(x+4,-82,6,wine)
                    .hl(x-8,-81,4,ink).hl(x+4,-81,4,ink).r(x-1,-82,3,6,stone[3])
                    .hl(x-3,-72,7,wine).hl(x-10,-91,21,wine).hl(x-10,-92,21,gold);
                lamp(s*35,-28);
            });
            // An open gate into the gallery at the foot of the column.
            wall(-28,-43,57,38,stone);ledge(-31,-46,63,stone);
            a.r(-18,-39,37,35,ink).r(-14,-37,29,32,wine).r(-10,-33,21,29,deep)
                .r(-7,-29,15,23,amber).r(-5,-27,11,21,gold);
            steps(20,stone);
        }
        if(id==='mosque'){
            function dome(x,y,r){
                a.ell(x,y,r,r,ink).ell(x,y,r-1,r-1,teal[1]).ell(x-6,y,r-8,r-2,teal[2]);
                for(let j=-3;j<=3;j++){
                    for(let v=0;v<r;v++){
                        const u=round(j/4*Math.sqrt(r*r-v*v));
                        a.px(x+u,y-v,j<0?teal[3]:teal[1]);
                    }
                }
                a.r(x-1,y-r-13,3,14,ink).ell(x,y-r-4,4,4,ink).ell(x,y-r-4,3,3,gold)
                    .ell(x,y-r-11,2,2,gold).vl(x,y-r-19,8,ink).px(x,y-r-19,milk);
            }
            dome(-13,-113,58);
            wall(-150,-95,301,95,chalk,true);ledge(-153,-98,306,teal);
            wall(-91,-124,161,124,chalk);ledge(-96,-127,171,teal);
            wall(95,-161,34,137,stone,true);wall(99,-190,26,38,chalk);
            dome(112,-190,13);
            rail(90,-159,45,13);ledge(88,-148,49,stone);ledge(94,-191,37,teal);
            for(const y of [-165,-116])bay(112,y,5,13,true);
            both(s=>{
                for(let j=0;j<3;j++)bay(s*(65+j*31),-25,9,35,true);
                pot(s*100,-2);
            });
            wall(-49,-115,99,115,teal,true);ledge(-54,-119,109,chalk);
            arch(0,-8,35,61,teal[0],true);arch(0,-8,33,61,gold,true);arch(0,-8,31,61,teal[1],true);
            door(stone,true);
            for(let j=-3;j<=3;j++){
                const x=j*13;
                a.poly([[x,-111],[x+5,-106],[x,-101],[x-5,-106]],cream).ell(x,-106,2,2,tile);
            }
        }
        if(id==='train'){
            wall(-149,-113,299,113,stone,true);
            ledge(-151,-116,303,teal);ledge(-153,-110,307,chalk);
            both(s=>{
                wall(s*125-20,-143,41,143,chalk,true);
                a.poly([[s*125-24,-142],[s*125-11,-164],[s*125+11,-164],[s*125+24,-142]],ink)
                    .poly([[s*125-22,-143],[s*125-10,-163],[s*125+10,-163],[s*125+22,-143]],teal[1])
                    .hl(s*125-11,-164,22,gold).vl(s*125,-177,13,ink).ell(s*125,-171,2,2,gold);
                ledge(s*125-23,-145,47,teal);bay(s*125,-104,8,15,true);
                for(let i=0;i<3;i++)bay(s*(72+26*i),-23,9,46);
                ledge(s*102-46,-88,93,chalk);awning(s*102-49,-76,98,teal);
                pot(s*87,-1);
            });
            wall(-54,-137,109,137,chalk,true);
            a.poly([[-61,-135],[0,-174],[61,-135]],ink)
                .poly([[-58,-136],[0,-172],[58,-136]],teal[1])
                .poly([[-47,-136],[0,-166],[47,-136]],stone[3])
                .poly([[-36,-136],[0,-159],[36,-136]],stone[1]);
            ledge(-61,-138,123,chalk);
            for(const s of [-1,1]){
                bay(s*37,-97,7,16,true);pillar(s*46,-10,69,chalk);
            }
            a.ell(0,-111,23,23,ink).ell(0,-111,22,22,teal[1]);clock(0,-111,17);
            ledge(-59,-87,119,teal);
            arch(0,-8,37,37,ink);arch(0,-9,34,37,stone[2]);arcade(teal,false);
            // The wheeled luggage trolley parked under the west arcade.
            a.r(-139,-11,47,5,ink).r(-139,-35,3,27,ink).hl(-144,-36,9,ink);
            for(const x of [-129,-100])a.ell(x,-4,4,4,ink).ell(x,-4,2,2,sky);
            for(const [x,y,w,p] of [[-135,-12,41,wood],[-133,-26,29,coral],[-118,-40,21,tile]])
                a.r(x+6,y-16,9,4,ink).r(x+8,y-15,5,3,milk).r(x,y-13,w,14,ink)
                    .r(x+1,y-12,w-2,11,p).hl(x+1,y-12,w-2,milk).vl(x+5,y-11,11,gold).vl(x+w-6,y-11,11,gold);
        }
        if(id==='depot'){
            wall(-147,-106,295,106,pinkstone,true);
            both(s=>{
                const x=s*83;
                a.poly([[x-75,-107],[x,-148],[x+75,-107]],ink)
                    .poly([[x-72,-108],[x,-146],[x+72,-108]],wood)
                    .poly([[x-63,-108],[x,-141],[x+63,-108]],pinkstone[2]);
                panes(x-28,-123,5,11,14);ledge(x-73,-111,147,blue);
                // Blue and yellow tram ends in their bays.
                arch(x,-5,47,49,stone[3]);arch(x,-5,44,49,wine);arch(x,-5,40,49,deep);
                a.line(x-16,-75,x+5,-92,sky).line(x+16,-75,x+5,-92,sky)
                    .hl(x-13,-92,36,milk).r(x-33,-73,67,63,ink)
                    .r(x-32,-72,65,55,s===1?gold:blue[1]).r(x-30,-69,61,30,cream)
                    .r(x-30,-75,61,6,ink).hl(x-28,-75,57,milk).r(x-11,-78,23,9,ink)
                    .r(x-9,-76,19,5,amber).hl(x-6,-74,10,milk);
                panes(x-26,-65,3,18,21);
                a.r(x-31,-35,63,4,cream).r(x-31,-21,63,3,ink)
                    .ell(x,-30,7,7,ink).ell(x,-30,5,5,night?gold:sky).ell(x-2,-32,2,2,white)
                    .r(x-27,-13,55,7,ink).hl(x-25,-12,51,blue[1]);
                for(const u of [x-17,x+17])a.r(u-4,-12,9,10,deep).r(u-3,-5,7,5,chalk[1]).hl(u-3,-4,7,ink);
            });
            wall(-38,-116,77,116,chalk);ledge(-42,-119,85,blue);
            a.ell(0,-94,14,14,ink).ell(0,-94,12,12,sea).ell(0,-94,8,8,sky)
                .r(-4,-99,9,10,ink).r(-2,-98,5,5,white).hl(-9,-89,19,gold);
            shutter(blue,true);
            a.r(22,-61,12,24,ink).ell(28,-55,4,4,red).ell(28,-45,4,4,lime)
                .ell(27,-46,2,2,milk);
        }
        if(id==='poet'){
            wall(-142,-153,285,153,chalk,true);
            ledge(-146,-161,293,pinkstone);ledge(-149,-155,299,chalk);
            rail(-132,-176,265,16);
            both(s=>{
                for(let j=0;j<2;j++){
                    const x=s*(61+52*j);
                    for(const y of [-92,-22]){
                        bay(x,y,12,32);
                        for(const q of [x-22,x+14]){
                            a.r(q,y-37,10,37,ink).r(q+1,y-36,8,35,teal[1]);
                            for(let i=0;i<10;i++)a.hl(q+2,y-34+i*3,6,teal[2]);
                        }
                    }
                }
            });
            bay(0,-91,17,35);rail(-138,-105,277,20);ledge(-145,-85,291,stone);
            for(const x of [-133,-95,-44,39,87,128])ivy(x-6,-90,22,6,x<0?coral:rose);
            // Bougainvillea runs up the plaster return.
            a.line(143,-5,140,-149,wood).line(138,-7,128,-144,wine);
            for(let j=0;j<7;j++)ivy(136-j%2*9,-62-14*j,21+j,10);
            ivy(60,-157,81,12);
            door(pinkstone);pot(139,-1);pot(-133,-1);
            a.r(39,-55,22,13,ink).r(40,-54,20,11,cream)
                .hl(43,-52,14,wood).hl(43,-49,9,ink).hl(43,-47,11,ink);
        }
        if(id==='bus'){
            wall(-147,-96,295,96,stone,true);
            wall(-46,-128,93,126,pinkstone);
            both(s=>{
                const x=s*94;
                panes(x-43,-76,6,15,39);awning(x-56,-94,112,terracotta);
                ledge(x-58,-100,117,stone);
            });
            ledge(-50,-132,101,chalk);a.r(-40,-119,81,36,ink).r(-38,-117,77,32,teal[1]);
            for(const y of [-111,-101,-91])a.hl(-34,y,33,foam).hl(4,y,17,white).hl(27,y,8,gold);
            shutter(pinkstone);awning(-42,-78,84,teal);
            // A microbus ready for the eastern road. Luggage stays above the windows.
            a.ell(100,-4,57,5,cast).r(47,-48,96,39,ink).r(48,-47,94,34,chalk[2])
                .r(51,-52,89,7,ink).r(52,-51,87,7,white)
                .r(48,-21,94,4,terracotta[2]).r(49,-16,94,3,red)
                .r(56,-47,84,21,ink).r(59,-45,16,17,sea).line(60,-31,70,-45,glint);
            panes(82,-44,4,14,16);
            for(const x of [66,126])a.ell(x,-9,9,9,ink).ell(x,-9,5,5,chalk[1]).ell(x,-9,3,3,sea);
            a.r(46,-23,6,5,gold).r(139,-26,5,8,red).vl(80,-24,14,ink);
            crate(70,-53,32);crate(103,-53);rail(60,-61,73,9);
            for(let i=0;i<4;i++){
                const x=-126+21*i;
                a.r(x,-34,19,22,ink).r(x+1,-33,17,17,blue[1]).r(x+2,-32,15,7,sky)
                    .hl(x+2,-16,15,white).vl(x+2,-12,11,ink).vl(x+16,-12,11,ink);
            }
            pot(-138,-1);
        }
    }
    // Compose a small emission layer once, for the pass after the street tint.
    // The warm panes are sampled from the finished silhouette. A sign or a
    // shutter in front of a window therefore cuts out the light behind it.
    function emission(id,b,lights){
        const [layer,g]=mk(344,236);
        const mask=b.getImageData(0,0,344,236),v=mask.data;
        for(let i=0;i<v.length;i+=4){
            const r=v[i],green=v[i+1],blue=v[i+2],opaque=v[i+3]===255;
            const pane=r===255&&green===203&&blue===99;
            const transom=r===233&&green===144&&blue===74;
            const screen=r===255&&green===242&&blue===198;
            v[i+3]=opaque?(pane?179:transom?99:screen?101:0):0;
        }
        g.putImageData(mask,0,0);
        g.translate(172,224);
        const a=pa(g);
        for(const [x,y] of lights)
            a.ell(x,y,20,20,'#ffb22b0e').ell(x,y,16,16,'#ffae2917')
                .ell(x,y,12,12,'#ffa32a22').ell(x,y,8,8,'#ffab4526')
                .ell(x,y,5,5,'#fff5bb42').r(x-1,y-3,3,7,white);
        if(id==='depot'){
            for(const x of [-83,83])a.ell(x,-30,10,10,'#ffd88e22').ell(x,-30,5,5,gold)
                .ell(x-1,-31,3,3,white);
        }
        if(id==='launch'||id==='train'){
            const y=id==='launch'?-108:-111,r=id==='launch'?15:17;
            a.ell(0,y,r+7,r+7,'#ffb23116').ell(0,y,r-1,r-1,'#ffe99632');
        }
        if(id!=='catacombs'){
            const y=id==='yacht'?-45:id==='pillar'?-20:-28;
            a.ell(0,y,17,21,'#ffab3117').ell(0,y,11,16,'#ffdc5027')
                .poly([[-7,-10],[7,-10],[16,9],[-16,9]],'#ffc73642');
        }
        return layer;
    }
    function light(g,c,p){
        const layer=cache.get(p.id)?.glow;
        if(!layer||c.y<p.y-111&&Math.abs(c.x-p.x)<164)return;
        g.drawImage(layer,round(p.x)-172,round(p.y)-224);
        if(typeof Glass!=='undefined')Glass.light(g,cache.get(p.id).image,round(p.x)-172,round(p.y)-224);
        const n=AlexLight.strength();
        if(n){
            g.save();g.globalAlpha*=n;
            for(const [x,y] of cache.get(p.id).lights){
                AlexLight.lantern(g,p.x+x,p.y+y,-y,.7);
                pa(g).r(p.x+x-1,p.y+y-3,3,6,'#fff5cd');
            }
            if(p.id!=='catacombs')AlexLight.pool(g,p.x,p.y-17,49,56,'#ff9949',.27);
            g.restore();
        }
    }
    function prepare(c,p){
        const {id}=p,h=c.time/60%24,night=h>=18||h<6;
        const auction=id==='market'&&h>=5&&h<9;
        const previous=cache.get(id);
        if(!previous||previous.night!==night||previous.auction!==auction){
            const [image,b]=mk(344,236),lights=[];
            b.translate(172,224);
            paint(pa(b),id,night,lights,auction);
            cache.set(id,{night,auction,image,lights,glow:night?emission(id,b,lights):null});
        }
        return cache.get(id);
    }
    function ground(g,c,p){
        const env=prepare(c,p),h=c.time/60%24;
        const n=AlexLight.strength(),a=pa(g),{x,y,id}=p;
        AlexLight.cast(g,env.image,x,y,172,224,h,.83);
        g.save();g.globalAlpha*=n;
        AlexLight.pool(g,x,y,195,21,'#241535',.39);
        if(env.night){
            // Broken highlights sample the lit windows of this building,
            // never the player, overlays or the HUD.
            const t=Game.set.motion?0:c.t;
            for(let j=0;j<28;j++){
                const u=round(sin(j*7+x+t*.69)*2),k=round(1.68*j);
                g.globalAlpha=n*(1-j/28)*.45;
                g.drawImage(env.glow,0,220-k*3,344,3,x-172+u,y+k,344,j%3?1:2);
            }
            g.globalAlpha=n;
            if(id!=='catacombs'&&id!=='pillar'){
                AlexLight.pool(g,x,y+13,54,42,'#ffab45',.5);
                a.poly([[x-9,y-1],[x+9,y-1],[x+27,y+51],[x-27,y+51]],'#ffe59438');
                for(let j=0;j<10;j++)a.hl(x-14+(j*17)%19,y+4+j*4,8+(j*7)%13,'#ffef9d58');
            }
        }
        g.restore();
    }
    function draw(g,c,p){
        const {id}=p,{image,night}=prepare(c,p),t=Game.set.motion?0:c.t||0;
        g.save();
        g.translate(round(p.x),round(p.y));
        if(typeof Glass!=='undefined'&&!['yacht','catacombs','pillar','quay'].includes(p.id))Glass.depth(g,image,-172,-224,224);
        g.drawImage(image,-172,-224);
        if(typeof Glass!=='undefined')Glass.windows(g,image,-172,-224,c.x-p.x,t,c.time/60%24,round(p.x));
        const depth=AlexLight.strength();
        if(depth){
            const h=c.time/60%24;
            AlexLight.rim(g,image,-172,-224,night ? .13 : h<8||h>=16 ? .67 : .4);
            g.save();g.globalAlpha*=depth;
            AlexLight.pool(g,0,-23,116,34,'#15142f',night ? .22 : .16);
            g.restore();
        }
        const a=pa(g);
        if(typeof CityCraft!=='undefined')CityCraft.alex(g,p,t,c.time/60%24);
        // Work left in view between visits. Each prop follows a concrete
        // exchange, even after a return from Cairo or loading another save.
        const f=c.f||{};
        if(id==='catacombs'&&f.ch3_scrolls==='report'){
            for(const x of [63,95]){
                a.r(x,-23,31,23,ink).r(x+1,-22,29,21,sea).hl(x+1,-22,29,foam)
                    .r(x+1,-18,29,3,tile).r(x+14,-18,5,5,gold).r(x+10,-11,13,7,milk)
                    .hl(x+13,-8,7,ink).vl(x+3,-21,20,sky);
            }
        }
        if(id==='survey'&&f.ch3_survey_paid){
            for(const [x,y] of [[69,-26],[81,-31],[118,-29]])
                a.ell(x,y,2,2,red).px(x-1,y-1,milk);
        }
        if(id==='bus'&&f.ch3_complete)
            a.r(49,-19,17,13,ink).r(50,-18,15,11,wood).vl(53,-18,11,gold)
                .vl(62,-18,11,gold).r(55,-21,6,3,ink).hl(55,-20,5,milk);
        if(id==='launch'&&f.ch3_dina){
            const carbon=f.ch3_manifest==='carbon';
            a.r(-124,-37,17,24,ink).r(-123,-36,15,22,carbon?foam:milk)
                .hl(-120,-32,9,wood).hl(-120,-28,7,wine).hl(-120,-25,8,wine)
                .px(-115,-35,red).ell(-112,-18,2,2,carbon?sea:coral);
        }
        if(id==='launch'||id==='train'){
            const y=id==='launch'?-108:-111,r=id==='launch'?11:14;
            const hand=(angle,len)=>a.line(0,y,round(sin(angle)*len),y-round(cos(angle)*len),ink);
            hand(floor(c.time)*PI/30,r);hand(c.time*PI/360,r-4);a.ell(0,y,1,1,red);
        }
        if(id==='cafe'&&!Game.set.motion){
            for(const x of [-120,-65,65,120])for(let j=0;j<7;j++){
                const d=(floor(t*8)+j+x*3+360)%13;
                a.hl(x+round(2*sin(d*.7+t)),-28-d,2,d<7?'#fffde295':'#fffde258');
            }
        }
        // A gull from the poet's correspondence. It returns to the shed
        // with the diver's letter, and still has its eye on the washing.
        if(!night&&(f.ch3_poet==='returned'?id==='boat':id==='poet')){
            const x=id==='boat'?97:85,y=id==='boat'?-102:-176,d=sin(t*2.2)>.78?3:0;
            a.vl(x-1,y-5,5,amber).vl(x+2,y-5,5,wood).ell(x,y-6,7,4,ink)
                .ell(x,y-7,6,3,milk).ell(x+5,y-11+d,3,3,ink).ell(x+5,y-11+d,2,2,white)
                .hl(x+8,y-10+d,4,amber).px(x+6,y-12+d,deep)
                .line(x+1,y-7,x-10,y-5,sea).hl(x-5,y-8,7,chalk[1]);
        }
        if(id==='fort')for(let i=0;i<26;i++){
            const y=-210+round(sin(i*.22-t*3)*i/16);
            a.vl(i+2,y,5,red).vl(i+2,y+5,5,white).vl(i+2,y+10,5,ink);
            if(i>=11&&i<=14)a.vl(i+2,y+6,3,amber);
        }
        if(id==='yacht'){
            for(const s of [-1,1])for(let j=0;j<6;j++){
                const x=s*(49+(j*23+floor(t*6))%21),y=-37+(j*7)%18;
                a.hl(x,y,3+round(2*sin(t*2+j)),j%2?foam:sky);
            }
        }
        g.restore();
    }
    return {draw,light,ground};
})();
