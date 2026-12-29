// Shops occupy the lower floor of existing terraces. Their lantern sits on
// the door jamb. Its colour stays the same in daylight and after the lamps come on.
const CairoStorefront=(()=>{
    const {min,max,abs,sin,round,floor,PI,cos}=Math;
    const ink='#241d33',navy='#252d43',wood='#69313a',cedar='#af5937',sand='#e4a461',
        brass='#d38b43',gold='#ffca6b',cream='#fff0b3',paper='#fff6d3',sky='#82d4dd',
        teal='#20898b',jade='#58c090',lime='#cee677',red='#ed5a43',rose='#ff8e91',
        plum='#aa6fbe',mint='#86ffec',metal='#b0c8ce';
    // Cornice, paint, goods on the far side of the doorway. The crest and
    // the object in the display case are cut to match each trade.
    const signs={
        florist:['silk','#9875aa','flowers'],framer:['gilt','#23745f','frames'],
        violin:['arch','#9e3930','strings'],radio:['rail','#29789b','gears'],
        ceramics:['tile','#137e93','pottery'],tea:['drape','#53864f','herbs'],
        oven:['arch','#b6522d','bread'],wheels:['rail','#2d6d87','gears'],
        reels:['lights','#98394b','frames'],buttons:['silk','#bb4668','cloth'],
        fruit:['drape','#de7032','fruit'],drums:['tile','#9b4c36','drums'],
        cases:['gilt','#934836','cases'],canteen:['drape','#36827a','plates'],
        watches:['lights','#2f5572','gears'],parcels:['rail','#99473b','cases'],
        news:['gilt','#3c6e8b','papers'],stamps:['arch','#773966','frames'],
        clay:['arch','#ab4c30','pottery'],carver:['tile','#836350','slabs'],
        school:['gilt','#32766c','books'],reed:['silk','#c2653b','mats'],
        seeds:['drape','#4b824e','herbs'],fountain:['tile','#237395','pottery'],
        sails:['silk','#3868a0','rolls'],nets:['arch','#347869','rope'],
        kitchen:['drape','#af413d','fruit'],ferry:['rail','#247da0','papers'],
        oars:['gilt','#a45732','rope'],birds:['drape','#558748','herbs'],
        lens:['lights','#285977','frames'],records:['rail','#b14664','discs'],
        lawcopy:['gilt','#476560','papers'],sweets:['silk','#ba4b59','sweets'],
        film:['lights','#a13a35','films'],atlas:['arch','#26797c','rolls'],
        brass:['gilt','#845134','lamps'],spice:['drape','#bc472b','spices'],
        textile:['silk','#79569f','cloth'],perfume:['arch','#178581','glass'],
        inlay:['tile','#805537','slabs'],coffee:['gilt','#9d4032','beans'],
        bindery:['arch','#994357','books'],glass:['tile','#235995','panes'],
        candles:['gilt','#98512b','candles'],mosaic:['tile','#168473','tiles'],
        music:['lights','#83457c','strings'],paper:['rail','#377962','rolls']
    };
    const cache=new Map();
    function jewel(a,x,y,r,k){
        for(let j=-r;j<=r;j++)a.hl(x-r+abs(j),y+j,r*2-abs(j)*2+1,k);
    }
    function petal(a,x,y,k){
        a.vl(x,y-3,7,k).hl(x-3,y,7,k).r(x-2,y-2,5,5,k).r(x-1,y-1,3,3,gold).px(x,y,cream);
    }
    function frame(a,x,y,w,h,k=brass){
        a.r(x,y,w,h,ink).r(x+1,y+1,w-2,h-2,k).hl(x+1,y+1,w-2,cream)
         .vl(x+1,y+1,h-2,gold).r(x+2,y+2,w-4,h-4,navy);
    }
    function pot(a,x,y,r,k){
        a.r(x-r+1,y-2,r*2-1,3,wood).ell(x,y-r-1,r,r,k)
            .r(x-2,y-r*2-3,5,4,k).hl(x-3,y-r*2-3,7,gold).hl(x-r,y-r-2,r*2+1,cream)
            .vl(x-r+1,y-r,2,sand).hl(x-r+1,y-1,r*2-1,k);
    }
    function wheel(a,x,y,r,k){
        a.ell(x,y,r,r,k).ell(x,y,r-1,r-1,navy).px(x,y,gold);
    }
    function cuppa(a,x,y,k){
        a.ell(x+5,y-3,3,3,k).ell(x+5,y-3,1,1,ink)
         .r(x-5,y-6,10,5,k).r(x-4,y-1,8,2,k).hl(x-5,y-6,10,paper)
         .hl(x-7,y+1,14,gold).hl(x-4,y+2,9,brass).vl(x-3,y-5,3,cream);
    }
    function standingBook(a,x,y,w,h,k){
        a.r(x,y-h,w,h,k).hl(x,y-h,w,shade(k,.46)).vl(x,y-h,h,shade(k,-.3))
            .hl(x+1,y-h+2,w-1,gold).hl(x+1,y-3,w-1,sand);
    }
    function sheet(a,x,y){
        a.r(x,y,10,12,paper).hl(x+1,y+2,7,cedar).hl(x+1,y+4,5,brass)
         .hl(x+1,y+6,8,cedar).hl(x+1,y+8,6,brass).px(x+7,y+9,red);
    }
    function suitcase(a,x,y,w,k){
        a.r(x-2,y-9,5,3,brass).r(x-1,y-8,3,2,ink).r(x-w,y-7,2*w+1,8,k)
         .hl(x-w,y-7,2*w+1,gold).hl(x-w,y-4,2*w+1,wood).r(x-1,y-5,3,2,gold);
        for(let d of [-1,1])a.vl(x+d*(w-2),y-6,6,cream);
    }
    function record(a,x,y,r){
        a.ell(x,y,r,r,ink).ell(x,y,r-1,r-1,'#556280').ell(x,y,r-2,r-2,navy)
         .ell(x,y,2,2,red).px(x,y,cream).hl(x-2,y-r+1,3,sky);
    }
    function note(a,x,y){
        a.ell(x-4,y+4,3,2,gold).ell(x+4,y+2,3,2,gold)
         .r(x-3,y-5,2,10,cream).r(x+5,y-6,2,9,cream)
         .line(x-3,y-5,x+6,y-7,gold).line(x-3,y-4,x+6,y-6,gold);
    }
    function candle(a,x,y,h){
        a.r(x-1,y-h,3,h,cream).vl(x+1,y-h,h,sand).vl(x,y-h-3,3,wood)
         .ell(x,y-h-3,1,2,gold).px(x,y-h-4,paper);
    }
    function emblem(a,id,x,y){
        switch(id){
        case 'florist':
            a.line(x-5,y,x,y+5,jade).line(x+6,y,x,y+5,jade).vl(x,y-3,10,jade)
             .hl(x-2,y+4,5,gold);
            petal(a,x-5,y-1,rose);petal(a,x+5,y-1,cream);petal(a,x,y-4,red);break;
        case 'framer':
            frame(a,x-8,y-6,17,13);
            frame(a,x-5,y-3,11,7);
            for(let d of [-1,1])jewel(a,x+d*6,y,1,cream);break;
        case 'violin':
            a.ell(x-2,y+3,4,3,brass).ell(x-2,y-2,3,2,sand).r(x-3,y-7,3,12,gold)
             .hl(x-3,y+1,3,wood).px(x-4,y-6,gold).px(x,y-7,gold)
             .line(x+4,y+6,x+6,y-7,cream).line(x+6,y+6,x+6,y-6,brass);break;
        case 'radio':
            a.line(x-5,y-4,x+4,y-7,paper).r(x-8,y-4,17,10,brass).r(x-7,y-3,15,8,gold)
             .ell(x-3,y+1,3,3,navy).ell(x-3,y+1,1,1,sky).r(x+2,y-2,5,3,ink)
             .px(x+5,y-1,rose).r(x+2,y+2,2,2,wood).r(x+5,y+2,2,2,wood);break;
        case 'ceramics':
            a.ell(x+4,y,4,4,gold).ell(x+4,y,2,2,navy);
            pot(a,x-1,y+6,5,sky);jewel(a,x-1,y+1,2,teal);break;
        case 'tea':
            cuppa(a,x,y+4,cream);a.line(x-3,y-4,x-1,y-6,jade).line(x+1,y-4,x+3,y-6,mint);break;
        case 'oven':
            a.ell(x,y+2,8,4,brass).ell(x-1,y+1,7,3,gold);
            for(let i=-5;i<=3;i+=4)a.line(x+i,y-2,x+i+2,y+1,cedar);
            a.vl(x-2,y-6,2,cream).vl(x+2,y-5,2,cream);break;
        case 'wheels':
            for(let d of [-1,1])wheel(a,x+5*d,y+3,3,cream);
            a.line(x-5,y+3,x-2,y-2,gold).line(x+5,y+3,x+3,y-4,red)
             .hl(x-5,y+3,6,gold).hl(x-3,y-2,7,gold).hl(x-4,y-4,4,cream)
             .line(x-2,y-3,x,y+3,gold).line(x+4,y-2,x,y+3,gold).hl(x+3,y-4,4,cream);break;
        case 'reels':
            a.ell(x,y,7,7,metal).ell(x,y,6,6,cream).hl(x+3,y+6,6,metal).px(x,y,ink);
            for(let j=0;j<5;j++)a.ell(x+round(4*sin(j*2*PI/5)),y-round(4*cos(j*2*PI/5)),1,1,navy);
            break;
        case 'buttons':
            a.ell(x,y,7,7,rose).ell(x,y,5,5,wood).ell(x,y,4,4,gold);
            for(let i of [-2,1])for(let j of [-2,1])a.r(x+i,y+j,2,2,ink);break;
        case 'fruit':
            a.ell(x,y+1,6,5,red).ell(x-1,y+1,5,5,gold).hl(x-4,y-2,3,paper)
             .line(x-1,y-4,x+1,y-6,jade).ell(x+4,y-5,3,1,lime);break;
        case 'drums':
            a.r(x-6,y-3,13,8,red).hl(x-6,y+5,13,gold).ell(x,y-3,6,3,brass).ell(x,y-4,6,2,cream);
            for(let i=-6;i<5;i+=4)a.line(x+i,y,x+i+2,y+4,cream).line(x+i+2,y+4,x+i+4,y,gold);
            break;
        case 'cases':suitcase(a,x,y+5,7,cedar);break;
        case 'canteen':
            a.ell(x,y,5,5,cream).ell(x,y,3,3,sky).vl(x+7,y-5,12,gold)
             .ell(x+7,y-4,1,2,gold).vl(x-7,y-2,9,gold).hl(x-8,y-2,3,gold);
            for(let i=-8;i<=-6;i+=2)a.vl(x+i,y-6,4,gold);
            break;
        case 'watches':
            a.ell(x,y,7,7,brass).ell(x,y,6,6,cream).vl(x,y-5,6,navy)
             .line(x,y,x+4,y+2,navy).px(x,y,red).px(x-5,y,cedar).px(x,y+5,cedar);break;
        case 'parcels':
            a.r(x-6,y-5,13,11,sand).hl(x-6,y-5,13,gold).vl(x,y-5,11,cream)
             .hl(x-6,y,13,cream).r(x+2,y-4,3,3,red).px(x+3,y-3,paper);break;
        case 'news':
            a.r(x-7,y-6,15,12,metal).r(x-7,y-6,13,11,paper).hl(x-6,y-5,11,wood)
             .hl(x-6,y-4,11,red).r(x-6,y-2,5,5,teal).hl(x-6,y+3,11,cedar);
            for(let i=-2;i<3;i+=2)a.hl(x,y+i,5,navy);
            break;
        case 'stamps':
            a.r(x-6,y-6,13,13,paper).r(x-5,y-5,11,11,teal);
            for(let i=-5;i<=5;i+=2)for(let d of [-6,6])a.px(x+i,y+d,ink).px(x+d,y+i,ink);
            a.poly([[x-4,y+3],[x,y-3],[x+5,y+3]],gold).px(x+3,y-4,cream);break;
        case 'clay':
            pot(a,x,y+6,5,cedar);
            a.hl(x-4,y+1,9,sand).vl(x-3,y-1,4,gold);break;
        case 'carver':
            a.line(x-5,y+5,x+4,y-5,brass).line(x-4,y+6,x+5,y-4,gold)
             .line(x-1,y-6,x+6,y+1,metal).line(x,y-7,x+7,y,cream)
             .line(x-7,y-5,x+4,y+6,cream).hl(x+1,y+6,6,metal);break;
        case 'school':
            a.r(x-8,y-6,17,12,brass).r(x-7,y-5,15,10,'#23554c').r(x-6,y-2,4,2,cream)
             .vl(x-5,y-3,4,cream).hl(x,y-2,5,cream).hl(x,y,5,cream).hl(x-1,y+4,5,paper);break;
        case 'reed':
            for(let j=0;j<4;j++)a.r(x-7+j*4,y-6,3,12,j%2?gold:brass);
            for(let j=0;j<4;j++)for(let i=0;i<3;i++)
                a.r(x-7+i*5,y-5+j*3,5,2,(i+j)%2?cream:cedar);
            break;
        case 'seeds':
            a.ell(x-4,y-3,4,2,jade).ell(x+4,y-4,3,2,lime)
             .line(x-5,y-4,x,y+1,lime).line(x+4,y-4,x,y,jade).vl(x,y,5,jade)
             .ell(x,y+5,7,1,brass);break;
        case 'fountain':
            a.ell(x,y+4,7,1,sky).vl(x,y-5,10,mint).hl(x-4,y,9,teal);
            for(let d of [-1,1])a.line(x,y-2,x+4*d,y-5,sky).line(x+4*d,y-5,x+7*d,y-1,mint);
            break;
        case 'sails':
            a.vl(x,y-7,11,brass).poly([[x-1,y-6],[x-7,y+2],[x-1,y+2]],cream)
             .poly([[x+1,y-4],[x+1,y+2],[x+6,y+2]],sky).hl(x-8,y+3,16,gold)
             .hl(x-6,y+4,12,brass).hl(x-4,y+5,8,cedar).hl(x-8,y+6,17,teal);break;
        case 'nets':
            a.ell(x-2,y,6,4,sky).px(x-5,y-1,ink).hl(x-3,y-2,4,cream)
             .poly([[x+2,y],[x+8,y-5],[x+8,y+5]],teal).hl(x-4,y+3,3,gold);break;
        case 'kitchen':
            a.r(x-6,y-2,13,7,sky).hl(x-8,y-1,17,metal).hl(x-5,y+5,11,teal)
             .hl(x-7,y-3,15,paper).r(x-1,y-5,3,2,gold).vl(x-4,y,4,paper);break;
        case 'ferry':
            a.r(x-5,y-4,11,6,cream).hl(x-6,y-5,13,red).vl(x,y-7,3,paper)
             .hl(x-7,y+2,15,brass).hl(x-6,y+3,13,red).hl(x-5,y+4,11,cedar).hl(x-8,y+6,17,sky);
            for(let i=-4;i<=4;i+=3)a.r(x+i,y-3,2,3,navy);
            break;
        case 'oars':
            for(let d of [-1,1])a.line(x+7*d,y+6,x-6*d,y-5,gold)
                .line(x+6*d,y+6,x-6*d,y-4,brass).poly([[x-2*d,y-6],[x-7*d,y-7],[x-7*d,y-2],[x-4*d,y-1]],cream);
            break;
        case 'birds':
            a.ell(x,y+1,5,3,cream).ell(x+4,y-3,2,2,paper).hl(x+6,y-3,3,gold).px(x+4,y-4,ink)
             .line(x-4,y,x-8,y-3,cream).ell(x-2,y+1,3,2,teal).vl(x,y+4,3,gold);break;
        case 'lens':
            a.r(x-8,y-4,17,10,metal).r(x-4,y-6,7,2,cream).r(x-7,y-1,15,5,teal)
             .ell(x,y+1,4,4,ink).ell(x,y+1,3,3,sky).ell(x,y+1,2,2,navy).px(x-1,y,paper)
             .r(x+5,y-3,2,2,paper);break;
        case 'records':record(a,x,y,7);break;
        case 'lawcopy':
            sheet(a,x-5,y-7);a.r(x-8,y-1,17,7,teal).hl(x-7,y+5,15,sky);
            for(let j=0;j<2;j++)for(let i=-6;i<=6;i+=3)a.hl(x+i,y+j*2,2,cream);
            break;
        case 'sweets':
            a.ell(x,y,4,4,rose).hl(x-2,y-2,3,paper);
            for(let d of [-1,1])a.poly([[x+4*d,y],[x+8*d,y-4],[x+8*d,y+4]],gold);
            break;
        case 'film':
            a.r(x-7,y-6,15,13,metal).r(x-7,y-4,15,9,navy);
            for(let i=-6;i<7;i+=3)a.px(x+i,y-6,ink).px(x+i,y+6,ink);
            a.r(x-6,y-3,7,7,red).r(x+2,y-3,5,7,sky)
             .poly([[x-6,y+3],[x-4,y-1],[x+1,y+3]],gold);break;
        case 'atlas':
            a.ell(x,y,7,7,sky).ell(x,y,6,6,teal).hl(x-6,y,13,sky).vl(x,y-6,13,sky)
             .poly([[x-5,y-3],[x,y-5],[x+3,y-2],[x,y+1],[x-1,y+4],[x-5,y]],lime);break;
        case 'brass':
            a.vl(x,y-7,3,cream).hl(x-4,y-4,9,brass).r(x-4,y-3,9,7,gold)
             .vl(x,y-2,7,cream).hl(x-5,y+4,11,brass).hl(x-2,y+5,5,gold).px(x,y+6,paper);break;
        case 'spice':
            a.ell(x,y+2,7,3,brass).poly([[x-6,y+2],[x+1,y-6],[x+7,y+2]],red)
             .line(x-4,y,x,y-5,gold).hl(x-7,y+2,15,cream).hl(x-4,y+5,9,brass);break;
        case 'textile':
            a.r(x-5,y-6,11,13,rose).hl(x-7,y-6,15,cream).hl(x-7,y+6,15,gold);
            for(let j=-4;j<=3;j+=3)a.line(x-4,y+j,x+4,y+j+2,wood);
            a.line(x+4,y+4,x+8,y-4,paper);break;
        case 'perfume':
            a.r(x-4,y-6,9,3,gold).r(x-2,y-4,5,4,brass).ell(x,y+2,6,4,sky)
             .r(x-4,y+1,9,4,teal).hl(x-1,y+3,4,cream).px(x-3,y,paper);break;
        case 'inlay':
            a.r(x-7,y-5,15,11,brass).r(x-6,y-4,13,9,wood);jewel(a,x,y,5,paper);
            jewel(a,x,y,3,teal);jewel(a,x,y,1,cream);break;
        case 'coffee':
            a.ell(x,y,6,5,gold).ell(x,y,5,4,cedar)
             .line(x+4,y-4,x,y,cream).line(x,y,x-3,y+1,cream).line(x-3,y+1,x-4,y+4,cream);break;
        case 'bindery':
            a.r(x-8,y-5,8,10,paper).r(x+1,y-5,8,10,cream)
             .hl(x-8,y+5,17,gold).hl(x-5,y+6,11,brass);
            for(let i=-3;i<=2;i+=2)a.hl(x-7,y+i,5,brass).hl(x+2,y+i,5,brass);
            break;
        case 'glass':
            jewel(a,x,y,7,sky);jewel(a,x,y,5,teal);jewel(a,x,y,3,rose);
            a.vl(x,y-6,13,navy).hl(x-6,y,13,navy).px(x,y,cream);break;
        case 'candles':
            candle(a,x-5,y+5,6);candle(a,x,y+5,9);candle(a,x+5,y+5,5);
            a.hl(x-7,y+5,15,brass);break;
        case 'mosaic':
            for(let i=0;i<8;i++)jewel(a,x+round(5*cos(i*PI/4)),y+round(5*sin(i*PI/4)),2,i%2?sky:rose);
            jewel(a,x,y,2,gold);break;
        case 'music':note(a,x,y);break;
        case 'paper':
            sheet(a,x-7,y-5);a.line(x,y+6,x+7,y-6,cream)
             .poly([[x+1,y+1],[x+2,y-5],[x+8,y-7],[x+6,y-1]],sky);break;
        }
    }
    function branch(a,x,y,flowers){
        a.ell(x,y,5,2,'#31604b').r(x-3,y,7,6,cedar).hl(x-4,y,9,gold).vl(x-2,y+1,4,sand);
        for(let i=-1;i<=1;i++){
            const u=x+i*5,h=y-9+3*abs(i);
            a.line(x,y-1,u,h,jade).ell(u-1,h+2,2,3,'#62a555').hl(u-2,h,3,lime);
            if(flowers)petal(a,u,h-1,i===0?gold:i<0?rose:red);
            else a.ell(u+1,h-1,2,3,jade).px(u,h-3,lime);
        }
    }
    function display(a,type,x,y,w){
        const colors=[rose,sky,gold,jade,plum,cream];
        // y is the top of the sill. Wares never protrude onto the walk.
        switch(type){
        case 'flowers':case 'herbs':
            branch(a,x,y-7,type==='flowers');return;
        case 'films':
            a.hl(x-10,y-18,21,metal);
            for(let i=0;i<3;i++){
                const u=x-9+i*7,v=y-16+i%2*3;
                a.r(u,v,6,10,cream).r(u+1,v+1,4,6,i%2?teal:wood)
                    .hl(u+2,v-2,2,i?red:sky).px(u+2,v+2,sand).hl(u+1,v+5,4,brass);
            }
            break;
        case 'frames':
            for(let i=0;i<2;i++){
                const u=x-9+i*7,v=y-17+i*6;
                frame(a,u,v,12,12);
                a.r(u+2,v+2,8,7,i?teal:sky).ell(u+6,v+4,1,1,gold)
                 .poly([[u+2,v+9],[u+4,v+5],[u+10,v+9]],i?jade:cedar);
            }
            return;
        case 'gears':case 'discs':case 'rope':
            for(let i=0;i<3;i++){
                const u=x+(i===0?0:i===1?-5:5),v=y-(i===0?14:5);
                if(type==='discs')record(a,u,v,4);
                else if(type==='gears'){
                    wheel(a,u,v,4,metal);a.hl(u-3,v,7,brass).vl(u,v-3,7,brass).px(u,v,cream);
                }else{wheel(a,u,v,4,sand);wheel(a,u,v,2,cream);}
            }
            break;
        case 'cases':
            suitcase(a,x+1,y-9,6,teal);suitcase(a,x-1,y-1,8,cedar);break;
        case 'slabs':case 'papers':case 'cloth':
            for(let i=0;i<5;i++){
                const k=type==='slabs'?(i%2?sand:metal):type==='papers'?paper:colors[i],
                    l=x-8+((i*7)%3),v=y-i*3-3;
                a.r(l,v,15-i,3,shade(k,-.24)).hl(l,v,14-i,k).px(l,v+1,cream)
                 .vl(l+4,v,3,type==='papers'?red:brass);
            }
            break;
        case 'strings':
            for(let i=-1;i<=1;i++)a.vl(x+5*i,y-19,19,brass)
                .ell(x+5*i,y-6,3,4,gold).ell(x+5*i,y-10,2,2,cedar)
                .vl(x+5*i,y-15,12,cream).px(x+5*i,y-6,wood);
            break;
        case 'mats':case 'rolls':case 'books':{
            const n=min(8,floor((w-2)/4));
            for(let i=0;i<n;i++){
                const k=type==='books'?colors[i%6]:type==='mats'?(i%2?sand:brass):paper;
                standingBook(a,x-2*n+i*4,y,4,10+(i*5)%9,k);
            }
            break;
        }
        case 'candles':
            for(let i=-2;i<=2;i++)candle(a,x+i*4,y,11-i*i+(i===1?2:0));
            break;
        case 'lamps':
            for(let i=-1;i<=1;i++){
                const u=x+6*i,v=y-8-5*abs(i);
                a.vl(u,y-19,abs(v-y-1),gold).r(u-2,v-3,5,6,brass).vl(u,v-2,4,cream);
                jewel(a,u,v+3,1,sand);
            }
            break;
        case 'pottery':case 'glass':
            pot(a,x-3,y-1,5,type==='glass'?plum:cedar);
            pot(a,x+5,y-1,4,type==='glass'?rose:teal);break;
        case 'panes':
            for(let i=0;i<3;i++){
                const u=x-7+7*i,v=y-14-(i%2)*3;
                a.ell(u,v,3,3,gold).r(u-3,v,7,y-v,gold).r(u-2,v,5,y-v-1,teal)
                    .vl(u,v,y-v-1,ink).hl(u-2,v+7,5,ink);
                jewel(a,u,v+4,2,i?sky:rose);
            }
            break;
        case 'drums':
            for(let i=0;i<2;i++){
                const u=x+5-10*i,v=y-15+i*5;
                a.r(u-4,v,9,y-v,i?teal:cedar).hl(u-4,y-1,9,gold).ell(u,v,4,2,cream)
                    .line(u-4,v+2,u,y-2,gold).line(u,y-2,u+4,v+2,gold);
            }
            break;
        case 'tiles':
            for(let i=0;i<2;i++){
                const u=x-9+i*9,v=y-12-(i?4:0);
                a.r(u,v,8,y-v,i?teal:wood).hl(u,v,8,cream).hl(u,y-2,8,gold);
                jewel(a,u+3,v+5,3,i?gold:sky);
            }
            break;
        case 'plates':
            for(let i=0;i<4;i++)a.ell(x,y-i*2-2,9,2,sky).hl(x-8,y-i*2-2,17,paper);
            cuppa(a,x-2,y-11,gold);
            break;
        case 'beans':
            a.r(x-10,y-6,20,6,wood).hl(x-10,y-6,20,gold);
            for(let i=0;i<6;i++)a.ell(x-8+i*3,y-3,1,1,sand);
            cuppa(a,x,y-9,paper);a.vl(x-2,y-19,3,metal).vl(x+2,y-18,2,cream);
            break;
        case 'spices':
            for(let d of [-1,1]){
                const u=x+d*5;
                a.r(u-4,y-6,9,6,cedar).hl(u-4,y-5,9,sand)
                 .poly([[u-5,y-6],[u+1,y-(d>0?11:15)],[u+5,y-6]],d>0?red:gold);
            }
            break;
        case 'fruit':case 'bread':case 'sweets':
            for(let i=0;i<3;i++){
                const v=y-2-i*5;
                for(let j=0;j<3-i;j++){
                    const u=x-(2-i)*3+6*j,k=type==='bread'?sand:type==='sweets'?colors[2*i+j]:[red,gold,lime][i];
                    a.ell(u,v-1,type==='bread'?4:2,2,k).hl(u-1,v-3,2,cream);
                }
            }
            a.hl(x-10,y,21,brass);
            break;
        }
    }
    function awning(a,b,style,k,light,dark){
        const sheet=style==='silk'||style==='drape';
        a.r(-b,-52,b*2+1,14,ink).r(-b+1,-51,b*2-1,11,dark).hl(-b+2,-51,b*2-3,cream);
        if(sheet){
            const point=style==='drape',n=max(7,floor(b/7)),span=2*b/n;
            for(let i=0;i<n;i++){
                const u=-b+round(i*span),v=-b+round((i+1)*span),mid=(u+v)>>1;
                const left=round(u*.9),right=round(v*.9),body=i%2?mix(k,light,.37):k;
                a.poly([[left,-50],[right,-50],[v,-41],[u,-41]],body)
                    .line(left,-50,u,-41,light).line(right-1,-49,v-1,-41,dark);
                if(point){
                    a.poly([[u,-41],[v,-41],[mid,-34]],dark).line(u,-41,mid,-35,gold)
                        .line(v,-41,mid,-35,brass).r(mid-1,-35,3,2,ink).px(mid,-34,gold);
                }else{
                    a.r(u+1,-41,v-u-1,4,dark).hl(u+1,-41,v-u-1,light)
                        .hl(u+2,-37,v-u-3,cream).hl(u+3,-36,v-u-5,ink);
                }
            }
        }else{
            a.r(-b+3,-49,b*2-5,9,k).hl(-b+2,-49,b*2-3,light).hl(-b+1,-39,b*2-1,brass)
                .hl(-b+2,-40,b*2-3,cream);
            for(const d of [-1,1]){
                const u=d<0?-b+6:13;
                a.r(u,-48,b-18,8,dark).hl(u,-48,b-18,ink);
                if(style==='rail'){
                    a.hl(u+1,-46,b-20,light).hl(u+1,-43,b-20,sky);
                    for(let i=u+3;i<u+b-19;i+=10)a.r(i,-47,3,6,k);
                }else if(style==='gilt'||style==='arch'){
                    a.hl(u+2,-45,b-22,gold).hl(u+4,-43,b-26,k);
                    jewel(a,u+((b-18)>>1),-45,4,k);jewel(a,u+((b-18)>>1),-45,2,gold);
                }else{
                    for(let i=u+3;i<u+b-19;i+=6){
                        if(style==='lights')a.r(i-1,-46,3,3,brass).hl(i-1,-46,3,cream).px(i,-45,paper);
                        else{jewel(a,i,-45,3,k);jewel(a,i,-45,1,cream);}
                    }
                }
            }
            if(style==='lights'||style==='gilt'){
                a.r(-b+6,-56,b*2-11,4,ink).r(-b+8,-55,b*2-15,3,k).hl(-b+8,-55,b*2-15,light);
            }
        }
    }
    function bake(id,b,night){
        const [image,g]=mk(2*b+1,67),a=pa(g);
        g.translate(b,66);
        const [style,k,stock]=signs[id],dark=shade(k,-.41),light=shade(k,.34);
        const arch=style==='arch'||style==='tile',window=night?'#a35a3a':'#355160',glass=night?'#693943':'#253047';
        // Recessed side cases, with a base rail following the original sill.
        a.r(-b+2,-47,2*b-3,48,ink).r(-b+3,-46,2*b-5,44,dark)
            .hl(-b+3,-2,2*b-5,brass).r(-b+4,-39,2*b-7,34,k);
        for(const d of [-1,1]){
            const ww=b-24,x=d<0?-b+7:18,u=x+floor(ww/2);
            a.r(x-2,-38,ww+4,36,light).r(x-1,-37,ww+3,36,ink)
             .r(x,-36,ww,33,glass).r(x+1,-35,ww-2,16,window)
             .r(x+1,-18,ww-2,5,mix(glass,window,.5)).hl(x,-3,ww,dark);
            if(arch){
                a.r(x,-38,ww,8,dark).ell(u,-30,(ww>>1)-1,7,window);
                for(let i=-1;i<=1;i++)a.line(u,-29,u+6*i,-36,ink);
                a.hl(x,-29,ww,brass).hl(x,-28,ww,ink);
            }else{
                a.hl(x,-31,ww,night?gold:light);
                for(let i=5;i<ww;i+=9)a.vl(x+i,-36,6,ink);
                a.hl(x,-30,ww,ink);
            }
            if(d<0){
                // One featured piece on a velvet plinth, with stock across the door.
                a.r(u-8,-12,17,3,dark).hl(u-8,-12,17,gold).hl(u-6,-10,13,k);
                if(ww>=38)for(let s of [-1,1]){
                    const v=u+s*((ww>>1)-10);
                    a.vl(v,-28,7,brass);
                    jewel(a,v,-21,2,gold);jewel(a,v,-21,1,cream);
                }
                emblem(a,id,u,-19);
            }else display(a,stock,u,-10,ww);
            a.vl(x+1,-29,19,night?gold:'#86e6ee8c').line(x+3,-23,x+9,-29,'#e8ffff66')
             .line(x+3,-27,x+5,-29,'#ffffff70').vl(x+ww-2,-29,19,'#211d3470');
            if(ww>31)for(let i of [x+6,x+ww-7])a.vl(i,-30,21,dark);
            a.r(x-2,-9,ww+4,7,ink).r(x-1,-8,ww+2,5,dark).hl(x-1,-9,ww+2,cream)
             .hl(x,-7,ww,light).hl(x+1,-5,ww-2,k);
            const jamb=d*(b-5);
            a.vl(jamb,-37,33,light).r(jamb-2,-39,5,4,brass).hl(jamb-1,-38,3,gold)
             .r(jamb-2,-6,5,5,ink).r(jamb-2,-6,5,3,dark).hl(jamb-2,-6,5,light);
        }
        // Keep the door open a crack. A warm shaft falls within the doorstep.
        a.r(-14,-39,29,39,ink).r(-13,-37,27,35,brass)
         .r(-11,-36,23,33,wood).r(-10,-34,21,32,ink)
         .r(-8,-31,17,28,'#9e4f38').r(-7,-29,12,24,night?'#ffa242':'#d98b50')
         .r(-6,-27,6,22,night?cream:gold).hl(-7,-21,13,cedar).hl(-7,-11,13,brass)
         .r(-3,-28,4,16,cedar).r(-6,-17,3,6,red)
         .r(0,-33,10,32,ink).r(1,-32,8,29,dark).r(2,-31,6,17,k)
         .vl(2,-31,17,light).hl(2,-31,6,light).r(2,-11,6,7,k).hl(2,-11,6,light)
         .r(1,-14,3,2,gold).px(1,-14,cream).hl(-9,-34,19,brass);
        if(arch){
            a.ell(0,-34,11,7,brass).ell(0,-34,10,6,ink).r(-9,-34,19,6,ink).ell(0,-32,7,5,sky);
            for(let d of [-1,0,1])a.line(0,-28,6*d,-35,wood);
            a.hl(-9,-28,19,brass);
        }
        a.r(-15,-4,31,5,ink).hl(-14,-4,29,cream).hl(-14,-3,29,sand).hl(-13,0,27,cedar)
         .hl(-12,-1,25,brass).hl(-7,-1,8,gold).hl(-6,-3,5,paper);
        awning(a,b-1,style,k,light,dark);
        // The enamel shield can be read from across the road.
        if(arch||style==='gilt'||style==='silk'){
            a.ell(0,-53,14,12,ink).ell(0,-53,13,11,brass)
             .ell(0,-54,12,10,gold).ell(0,-53,11,9,navy);
        }else{
            frame(a,-14,-64,29,22);a.hl(-10,-43,21,gold);
            for(let d of [-1,1])for(let i of [-1,1])a.px(11*d,-53+8*i,gold);
        }
        emblem(a,id,0,-53);
        a.vl(13,-36,9,ink).hl(10,-31,7,ink).r(9,-30,9,12,ink).r(10,-29,7,9,teal);
        jewel(a,13,-25,4,mint);jewel(a,13,-25,2,paper);
        a.hl(10,-30,7,gold).hl(10,-19,7,brass).r(12,-18,3,2,ink).px(13,-17,gold);
        return image;
    }
    function draw(g,p,x,y,t,hour,c){
        const id=p.kind,design=signs[id];
        if(!design)return;
        const b=min(75,floor(p.w/2)-12),night=hour>=18||hour<6;
        const key=id+'/'+b+'/'+night;
        let image=cache.get(key);
        if(!image){
            image=bake(id,b,night);
            cache.set(key,image);
        }
        x=round(x);y=round(y);
        g.drawImage(image,x-b,y-66);
        if(typeof CityCraft!=="undefined")CityCraft.shop(g,p,x,y,b,design[1],t,hour);
        const a=pa(g),u=x+13,v=y-25;
        const tick=Game.set.motion?0:t;
        a.ell(u,v,6,7,'#79ffdc24');
        if(night){
            const glow=round(sin(2*tick+b));
            a.ell(u,v,10+glow,11+glow,'#77ffe838').ell(u,v,6,7,'#77ffec56')
             .ell(x-4,y-4,11,4,'#ffb74452').ell(x-3,y-15,8,14,'#ffcb694a');
        }
        if(design[0]==='lights'){
            const n=Math.ceil((b-23)/6),lamp=floor(tick*4)%n;
            for(let i of [-b+10,16])a.r(x+i+lamp*6-1,y-46,3,3,paper);
        }
    }
    return {draw};
})();
