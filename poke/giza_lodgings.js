// Cloth, food and the little traces left behind by each shift. Only flat art
// lives on the floor layer. Furniture keeps its original footprint and depth.
const GizaLodgings=(()=>{
    const ink='#281f38', wood='#623639', brass='#ecaa56', cream='#ffe9ae',
        rust='#c25839', red='#9e3d37', night='#21334d', blue='#285066',
        green='#227577', mint='#83d3c5', chalk='#fff9dc', linen='#edc790';
    const {round,abs,sin,cos,floor}=Math, rooms=new WeakMap();
    function gem(a,x,y,w,h,c){
        for(let j=-h;j<=h;j++){
            const r=round(w*(1-abs(j)/h));
            a.hl(x-r,y+j,2*r+1,c);
        }
    }
    // Handwoven mats with a tied edge, reciprocal diamonds and flecks of warp.
    function weave(a,x,y,w,h,field,edge,thread,accent,ornaments=true){
        const cy=y+(h>>1);
        a.r(x+2,y+3,w,h,ink+'42');
        for(let j=1;j<h;j+=3)for(const u of [x-4,x+w])
            a.hl(u,y+j+1,4,wood).hl(u,y+j,4,j%2?thread:linen);
        for(const [i,c] of [[0,ink],[1,thread],[2,edge],[6,thread],[7,edge],[8,field]])
            a.r(x+i,y+i,w-i*2,h-i*2,c);
        for(let k=6;k<w-4;k+=10)for(const off of [4,h-5]){
            gem(a,x+k,y+off,3,1,accent);
            a.px(x+k,y+off,cream).hl(x+k+4,y+off,2,thread);
        }
        for(const u of [x+4,x+w-5]){
            for(let j=10;j<h-7;j+=8)gem(a,u,y+j,1,2,thread);
        }
        if(ornaments){
            const n=Math.max(1,floor((w-16)/38)),step=(w-16)/n;
            const r=Math.min(17,floor(step*.46)),s=Math.min(13,(h>>1)-9);
            for(let k=0;k<n;k++){
                const u=x+8+round(step*(k+.5));
                for(const [i,c] of [[0,edge],[2,thread],[3,accent],[6,edge],[8,field]])
                    if(s>=i+1)gem(a,u,cy,r-i,s-i,c);
                a.vl(u,cy-3,7,thread).hl(u-3,cy,7,thread).px(u,cy,cream);
                if(k)for(const j of [-1,1])gem(a,u-round(step/2),cy+j*(s-3),3,2,thread);
            }
        }
        for(let j=3;j<h-2;j+=3)a.hl(x+1,y+j,w-2,'#381d332c');
        const R=rng('weave'+x+y);
        for(let i=0;i<w*h/48;i++)a.hl(x+2+R()*(w-6),y+R()*h,1+R()*4,'#ffc48738');
    }
    function folds(a,x,y,w,h,c){
        a.r(x,y,w,h,c);
        for(let i=0;i<w-3;i+=8){
            const p=x+i;
            a.poly([[p,y],[p+3,y+h],[p+7,y]],'#ffdca02a')
                .poly([[p,y+h],[p+3,y+2],[p+4,y+h]],'#44243a4a');
        }
        a.hl(x,y+h-1,w,wood).hl(x,y+h-3,w,brass);
    }
    // Raising the flap reveals the same sky as the yard. Store the views on
    // the room, so changing the hour does not require repainting the tent.
    function vista(s,a,x,y,w,h,edge,variant){
        const pixels=[];
        for(const dark of [false,true]){
            const [c,g]=mk(w,h),b=pa(g),horizon=h-8,R=rng('hills'+variant);
            b.vgrad(0,0,w,h,dark?'#192348':'#70bfce',dark?'#b38085':'#fff1b1');
            if(dark)for(let i=0;i<w/3;i++)b.px(R()*w,R()*(h-10),i%4?'#a5dbea':cream);
            const mx=round(w*.67);
            if(variant!=='west'){
                b.ell(mx,6,4,4,dark?'#b2e6ed30':'#ffedd575').ell(mx,6,3,3,chalk);
                if(dark)b.ell(mx-1,5,2,2,'#34446b');
            }
            for(const [u,z] of [[.67,9],[.38,14],[.15,6]]){
                const k=round(w*u);
                b.poly([[k-z-4,horizon],[k,horizon-z],[k+z+1,horizon]],dark?'#29355a':'#c17647')
                    .poly([[k,horizon-z],[k+4,horizon],[k+z+1,horizon]],dark?'#182640':'#f3b95c')
                    .line(k-z-3,horizon,k,horizon-z,dark?'#5f7199':cream);
            }
            b.r(0,horizon-1,w,9,dark?'#283b50':'#dfa266');
            for(let i=0;i<w;i+=6){
                const top=horizon+round(R()*4);
                b.hl(i,top+2,6,dark?'#716073':'#c68449')
                    .poly([[i,top+1],[i+3,top-3],[i+7,top+1]],dark?'#141d39':'#986250');
                if(R()<.7)b.hl(i+3,top,2,dark?'#ffd56e':wood);
            }
            const k=variant==='west'?w-10:9,f=dark?'#191d35':'#345456';
            b.line(k,h,k+2,h-14,f).line(k+1,h,k+3,h-14,f);
            for(const [dx,dy] of [[-9,3],[-7,-1],[-3,-5],[3,-4],[7,0],[9,4]]){
                const u=k+2+dx,v=h-14+dy;
                b.line(k+2,h-14,u,v,f).line(u,v,u,v+3,f);
            }
            if(dark)s.stars.push([x+w-13,y+5],[x+13,y+3]);
            pixels.push(c);
        }
        s.views.push({x,y,pixels});
        a.r(x-4,y-3,w+8,h+7,ink).r(x-3,y-2,w+6,h+4,wood)
            .hl(x-3,y-2,w+6,brass).hl(x-2,y+h+1,w+4,linen);
        for(const direction of [-1,1]){
            const u=direction<0?x-9:x+w+1;
            folds(a,u,y-2,8,h+5,edge);
            a.r(u-1,y+14,10,4,wood).hl(u-1,y+15,10,brass).hl(u+1,y+15,3,cream)
                .vl(u+4,y+17,5,brass).r(u+3,y+21,3,3,cream);
        }
    }
    function pennants(a,x,y,w,c){
        const n=floor(w/11);
        let u=x,v=y;
        for(let i=0;i<n;i++){
            const next=x+round((i+1)*w/n),drop=y+round(sin((i+1)/n*Math.PI)*5);
            a.line(u,v,next,drop,wood).line(u,v-1,next,drop-1,brass);
            const center=(u+next)>>1;
            a.poly([[u+1,v],[next-1,drop],[center,v+8]],i%2?c:red)
                .hl(center-1,v+2,3,cream).px(center,v+4,brass);
            u=next;v=drop;
        }
    }
    function blanket(a,x,y,w,h,c){
        folds(a,x,y,w,h,c);
        for(let i=3;i<w-3;i+=6)gem(a,x+i,y+5,2,2,cream);
        a.hl(x,y+1,w,brass).hl(x,y+9,w,cream);
    }
    function paper(a,x,y,w,h){
        a.r(x+1,y+1,w,h,wood+'88').r(x,y,w,h,linen).hl(x,y,w,cream);
        for(let j=3;j<h-1;j+=3)a.hl(x+2,y+j,w-5,wood+'88');
        a.r(x+w-2,y,2,2,chalk);
    }
    function sprite(m,id){
        const sp=m.ents.find(e=>e.id===id||e.script===id||e.label===id)?.spr;
        if(sp)return pa(sp.c.getContext('2d'));
    }
    function seam(a,x,y,w,h,col){
        a.r(x,y,w,h,col).hl(x,y,w,wood).vl(x,y,h,wood);
        for(let i=3;i<w;i+=5)a.hl(x+i,y+2,3,linen).hl(x+i,y+h-2,3,linen);
        for(let i=6;i<h-2;i+=5)a.vl(x+2,y+i,3,linen).vl(x+w-2,y+i,3,linen);
    }
    function braid(a,x,y,n,c){
        a.r(x,y,8,n,ink).r(x+1,y,6,n,c);
        for(let i=5;i<n-4;i+=13){
            gem(a,x+4,y+i,3,4,brass);
            gem(a,x+4,y+i,1,2,red);
        }
    }
    // Outer strips of the awning are gathered over the seam, weighted by
    // lengths of patterned braid. Their folds run toward the tie-backs.
    function drape(a,x,y,h,d,c){
        const mid=y+round(h*.57),end=y+h;
        a.poly([[x,y],[x+20*d,y],[x+5*d,mid],[x+19*d,end],[x,end]],ink+'72');
        a.poly([[x,y],[x+17*d,y],[x+4*d,mid],[x+16*d,end],[x,end]],c);
        for(const j of [2,7,12]){
            a.line(x+j*d,y,x+2*d,mid,shade(c,.3)).line(x+(j+1)*d,y,x+3*d,mid,shade(c,-.3))
                .line(x+3*d,mid,x+j*d,end-2,shade(c,.28));
        }
        a.line(x+16*d,y,x+3*d,mid,brass).line(x+3*d,mid,x+15*d,end-1,brass)
            .hl(x+(d<0?-7:0),mid-1,8,cream).hl(x+(d<0?-7:0),mid,8,brass)
            .vl(x+6*d,mid,11,brass).r(x+6*d-1,mid+10,3,5,cream);
    }
    // Brass lanterns hang from the seam in front of the raised flaps.
    function hangingLamp(a,x){
        a.r(x-6,9,13,28,'#a57050').vl(x-5,9,26,'#e0a464').vl(x+5,9,26,wood);
        a.vl(x,4,10,ink).px(x,8,cream).ell(x,14,3,3,ink).ell(x,14,2,2,brass)
            .poly([[x-8,20],[x,13],[x+8,20]],ink).poly([[x-6,19],[x,14],[x+6,19]],brass)
            .r(x-7,19,15,13,ink).r(x-6,20,13,11,brass).r(x-5,21,11,9,'#fff499')
            .r(x-2,21,5,9,chalk).vl(x-3,21,9,wood).vl(x+3,21,9,wood)
            .hl(x-7,18,15,cream).hl(x-6,32,13,brass).hl(x-4,33,9,wood)
            .r(x-1,34,3,4,ink).px(x,35,cream);
    }
    function miriam(s,m,a){
        // Heavy burgundy canvas, brass ties, a window framing the director's desk.
        a.r(14,8,388,39,'#963c3530');
        vista(s,a,136,13,96,30,red,'director');
        hangingLamp(a,252);
        for(const x of [16,393])braid(a,x,56,218,red);
        drape(a,394,117,73,-1,'#9a3537');
        drape(a,18,144,49,1,'#9a3537');
        // Adjustable brass reading light clamped at the end of the desk.
        a.ell(248,64,26,16,'#ffb33418').ell(247,65,13,10,'#ffdd7c19')
            .line(244,60,257,49,ink).line(244,61,257,50,brass)
            .line(257,49,244,39,ink).line(257,50,244,40,brass)
            .ell(257,49,3,3,ink).ell(257,49,2,2,brass).px(257,49,cream)
            .poly([[244,37],[249,41],[244,48],[236,42]],ink)
            .poly([[244,38],[248,41],[244,46],[238,42]],green)
            .line(237,42,244,47,brass).line(238,43,243,47,chalk);
        for(const x of [28,383]){
            a.hl(x,52,8,brass).vl(x+2,52,18,'#59314669');
        }
        // Layer the original woven medallion over a larger indigo ground cloth.
        weave(a,106,94,204,122,blue,night,brass,rust,false);
        for(const y of [106,204]){
            for(let x=121;x<305;x+=16){
                gem(a,x,y,5,3,night);gem(a,x,y,3,2,brass);a.px(x,y,red);
            }
        }
        for(const x of [129,286]){
            for(let y=126;y<=186;y+=20){
                gem(a,x,y,11,8,night);gem(a,x,y,8,6,red);gem(a,x,y,6,4,brass);gem(a,x,y,4,2,blue);
            }
        }
        // Working places are worn, with paper accumulated by the book crate.
        weave(a,25,185,74,60,'#974534','#562d3a','#dd9e5a',blue);
        weave(a,347,66,43,55,'#984333','#542938',brass,green,false);
        paper(a,46,129,12,14);paper(a,49,132,14,12);
        a.vl(51,131,11,rust).hl(54,136,9,blue);
        const books=sprite(m,'tent_journal');
        books.r(17,4,6,13,ink).r(18,5,4,12,'#2f71b2').hl(18,6,4,cream).hl(18,14,4,brass)
            .vl(20,15,5,red);
        // The saucer holds the four screws. The invitation is under the tea.
        const desk=sprite(m,'tent_codex');
        desk.ell(33,13,6,4,wood).ell(33,12,6,4,chalk).ell(33,12,5,3,'#c4cab9');
        for(const [u,v] of [[30,11],[34,10],[32,13],[35,13]])desk.hl(u,v,2,ink);
        desk.hl(7,6,12,'#89b6ce66').hl(8,7,5,'#b5e5df40');
        const tea=sprite(m,'Her Tea');
        tea.r(10,13,10,4,linen).hl(10,13,10,cream).hl(11,15,6,red).px(18,15,wood);
        const cot=sprite(m,'tent_cot');
        blanket(cot,3,35,24,12,'#913835');
        const camera=sprite(m,'Camera');
        camera.r(1,11,6,10,night).hl(2,12,4,blue).vl(3,12,7,'#48839a').px(12,6,mint);
        // Powder caught between the worn heels. Keep the doorway clear.
        a.ell(255,255,16,4,'#4e2f344c').hl(240,256,10,brass+'70');
        for(let i=0;i<24;i++)a.px(237+hash2(i,9)*40,252+hash2(i,4)*7,i%2?wood+'85':cream+'80');
    }
    function hana(s,m,a){
        // Repaired awning and a clean green work mat.
        seam(a,17,16,17,24,'#8f603f');
        seam(a,230,12,24,28,'#8a7c62');
        seam(a,167,12,15,28,'#cb8e4d');
        vista(s,a,103,13,44,30,green,'west');
        hangingLamp(a,160);
        weave(a,18,63,98,40,green,blue,linen,rust);
        weave(a,251,111,48,66,'#954a44',wood,linen,blue,false);
        weave(a,80,117,160,80,green,night,linen,rust,false);
        braid(a,10,55,146,green);braid(a,302,55,146,green);
        drape(a,21,111,40,1,green);
        drape(a,301,78,37,-1,green);
        // Magnification lamp with a hinged arm and a lens over the sherd.
        const table=sprite(m,'Conservation Table');
        table.line(46,12,53,3,ink).line(47,12,54,3,cream).hl(37,2,17,ink).hl(37,3,17,brass)
            .ell(53,3,2,2,ink).px(53,3,cream).ell(36,5,6,5,ink).ell(36,5,5,4,green)
            .ell(36,5,4,3,'#90dcdb').hl(33,4,3,chalk).hl(37,6,2,chalk);
        const cot=sprite(m,'Cot');
        blanket(cot,3,32,24,12,green);
        cot.r(7,8,15,9,'#9c6d53').r(8,7,14,9,chalk).hl(8,14,14,'#cfd8d0').vl(15,8,7,'#9fbabd')
            .line(12,7,15,10,blue).line(18,7,15,10,blue);
        // A diagram of her joins and a place to mount the restored ibis.
        a.r(189,54,43,3,blue).r(190,48,41,7,wood).hl(190,48,41,brass);
        for(const x of [193,202,211,220])a.hl(x,51,6,linen);
        for(const x of [19,290]){
            a.vl(x,6,10,wood).hl(x-2,15,5,brass).r(x-1,16,3,6,red).hl(x-1,18,3,cream);
        }
        const shelf=sprite(m,'Chemicals');
        shelf.r(19,23,15,9,red).r(25,24,3,7,chalk).r(23,26,7,3,chalk);
    }
    function dorm(s,m,a){
        // The old Al Ahly poster sat behind a solid bunk. Pin it where it
        // can be read from the accessible gap next to the east locker.
        const poster=m.ents.find(e=>e.label==='Poster');
        if(poster){
            poster.x=478;
            a.g.drawImage(m.bg,32,8,35,39,476,8,35,39);
        }
        vista(s,a,39,13,32,29,red,'west');
        vista(s,a,112,14,47,27,green,'yard');
        vista(s,a,414,14,47,27,blue,'west');
        pennants(a,185,5,74,green);
        // One wide aisle links the bunks, with separate places for tea and TV.
        weave(a,65,119,407,49,'#914433',night,'#da975a',green);
        weave(a,375,196,146,82,blue,night,'#c28855',red,false);
        weave(a,51,182,132,77,'#9e4433',wood,'#d49b5c',blue,false);
        for(const x of [393,499])for(let i=0;i<3;i++)gem(a,x,218+i*19,5,4,'#608893');
        for(const x of [77,143,209,275,341]){
            const c=x===209?green:wood;
            a.r(x-6,61,20,14,ink+'45').r(x,54,2,3,c);
        }
        // A late shift leaves its work shoes under the cot. Each nightstand
        // has room for a mug, reading lamp or the old pocket radio.
        for(const x of [48,179,311,378])for(const u of [x,x+7]){
            a.ell(u,108,4,4,ink+'77').r(u-2,102,5,8,wood).hl(u-2,104,5,'#ba7951').hl(u-2,105,5,ink)
                .r(u-1,102,3,2,ink).hl(u-2,109,5,'#b4754c');
        }
        for(const e of m.ents)if(e.w===12&&e.y===64){
            const p=pa(e.spr.c.getContext('2d'));
            if(e.x===74||e.x===272){
                p.r(4,1,6,7,ink).r(5,2,4,5,brass).r(6,2,2,4,chalk).hl(3,1,8,wood).hl(3,8,8,wood);
                a.ell(e.x+6,61,16,8,'#ffad402a');
            }else if(e.x===206){
                p.r(1,1,12,7,ink).r(2,2,10,5,blue).hl(3,3,5,brass).hl(3,5,5,brass).px(10,4,chalk);
            }else p.r(3,3,6,5,cream).r(4,3,4,2,wood).vl(9,5,2,brass);
        }
        const colors=[green,blue,night,red,blue,wood];
        for(const e of m.ents)if(e.w===28&&e.d===44){
            const k=(e.x-40)/66,c=colors[k],p=pa(e.spr.c.getContext('2d'));
            p.hl(3,29,24,c).hl(3,30,24,linen).hl(3,37,24,linen).hl(3,38,24,c);
            for(let j=0;j<4;j++)gem(p,6+j*6,34,2,2,linen);
            if(k===0)p.r(4,41,22,4,green).hl(4,42,22,mint);
            if(k===1)p.vl(6,11,8,brass).r(3,18,7,4,ink).r(4,18,5,3,blue).px(6,19,cream);
            if(k===2)p.r(6,39,18,8,red).hl(6,39,18,cream).hl(6,45,18,cream);
            if(k===3)paper(p,15,10,11,9);
            if(k===5){
                p.r(8,34,14,14,red).r(4,34,5,6,red).r(21,34,5,6,red)
                    .hl(11,34,8,cream).hl(9,46,11,cream);
                miniText(p,'10',15,38,cream,true);
            }
        }
        s.tv=m.ents.find(e=>e.label==='Television')?.spr;
        s.chalk=sprite(m,'dorm_graffiti');
        s.pillow=sprite(m,'dorm_awake');
    }
    function mess(s,m,a){
        const ox='#bf4931';
        // Two wide openings face the camp. The pan rails and lanterns remain
        // on the center partition and the two upright supports.
        vista(s,a,78,13,54,31,red,'west');
        vista(s,a,252,13,54,31,red,'canteen');
        for(const x of [16,359])braid(a,x,54,151,blue);
        pennants(a,11,6,122,green);
        pennants(a,247,6,123,green);
        for(const x of [60,324])hangingLamp(a,x);
        drape(a,30,81,89,1,red);
        drape(a,352,81,89,-1,red);
        // Dried peppers and a braid of garlic on the post between the pans.
        for(const [x,c] of [[188,red],[197,cream]]){
            a.vl(x,9,29,wood);
            for(let j=0;j<5;j++){
                const d=j%2?2:-2,y=14+j*5;
                a.line(x,y-3,x+d,y,green).ell(x+d,y+1,3,3,wood).ell(x+d,y,2,3,c)
                    .px(x+d-1,y-1,chalk);
                if(c===red)a.line(x+d,y+2,x+2*d,y+5,red);
            }
        }
        // Braided reed mat crossed by dark indigo borders.
        a.r(45,79,292,99,wood+'63').r(44,77,292,99,'#cf9656');
        for(let j=0;j<98;j+=3){
            a.hl(44,77+j,292,'#9c633d');
            for(let k=0;k<292;k+=8)a.hl(44+k+j%2*3,78+j,4,linen);
        }
        for(const u of [44,62,314,332]){
            a.r(u,77,4,99,blue).vl(u+1,77,99,brass);
            for(let y=81;y<172;y+=7)a.px(u+2,y,chalk);
        }
        for(const u of [51,321])for(let y=82;y<174;y+=12){
            gem(a,u+4,y,5,4,wood);gem(a,u+4,y,4,3,ox);gem(a,u+4,y,2,1,linen);
        }
        for(const y of [78,172])a.r(44,y,292,3,wood).hl(45,y+1,290,brass);
        a.r(65,98,249,32,ink+'35').r(69,125,244,11,ink+'50');
        // Woven runner, folded napkins, a stack of flatbreads, two hot bowls
        // supplied by GizaSocial at x 152 and 225, and the old crossword.
        const table=sprite(m,'Trestle Table');
        table.r(2,2,238,15,'#a45732').r(2,4,238,12,'#d88b49')
            .hl(1,2,238,brass).hl(3,16,236,wood);
        for(let u=7;u<178;u+=32){
            table.r(u,2,22,17,ox).hl(u,2,22,cream).hl(u,16,22,cream)
                .vl(u+3,3,14,brass).vl(u+18,3,14,brass).hl(u,18,22,wood);
            for(let i=0;i<22;i+=4)table.hl(u+i,19,2,linen);
            if(u===71||u===135)continue;
            const x=u+9,y=10;
            table.ell(x,y+2,8,5,wood).ell(x,y,7,5,chalk).ell(x,y,6,4,green)
                .ell(x,y,5,3,'#8e3827').hl(x-2,y-1,5,brass).px(x+2,y,mint);
            if(u<80)table.ell(x-1,y,2,2,chalk).px(x-1,y,brass);
            table.vl(u+20,7,6,chalk).r(u+19,6,3,3,linen);
        }
        for(const u of [34,64,98,129,167,233]){
            table.r(u,6,5,8,wood).r(u,6,4,7,mint).hl(u,6,4,chalk)
                .r(u+1,8,3,5,'#a64720').hl(u+1,8,3,brass).px(u+1,9,cream);
        }
        table.ell(115,11,10,5,ink).ell(115,10,10,5,blue);
        for(const [x,y] of [[111,10],[119,11],[115,8],[116,6]]){
            table.ell(x,y+1,5,3,wood).ell(x,y,5,3,brass).hl(x-2,y-2,5,cream)
                .px(x-1,y,wood).px(x+2,y+1,rust);
        }
        paper(table,194,3,18,13);paper(table,213,3,18,13);
        table.hl(196,5,14,ink).r(197,8,6,5,blue);
        for(let x=215;x<228;x+=2)for(let y=6;y<14;y+=2){
            if(hash2(x,y)<.38)table.r(x,y,2,2,night);
        }
        for(const b of m.ents.filter(e=>e.w===240&&e.d===8)){
            const p=pa(b.spr.c.getContext('2d'));
            p.hl(3,2,235,brass).hl(4,5,234,'#8c432c').hl(3,6,235,'#ce804c');
            for(const x of [8,116,226])p.r(x,1,5,10,wood).vl(x+1,1,8,brass).px(x+3,4,cream);
        }
    }
    function panelling(a,m){
        // Low contrast ridges of folded canvas, sewn under foot.
        const R=rng('canvas-'+m.key),{pw:w,ph:h}=m;
        for(let i=0;i<46;i++){
            const x=20+floor(R()*(w-45)), y=63+floor(R()*(h-85));
            const end=Math.min(w-14,x+6+floor(R()*23)),b=y+(R()<.5?-3:3);
            a.line(x,y,end,b,'#60363930').line(x,y+1,end,b+1,'#ffedb03d');
        }
        for(const side of [-1,1]){
            const x=side===1?9:w-10,upper=side===1?23:w-24;
            a.poly([[x,57],[x+side*40,57],[x+side*8,111]],ink+'30');
            a.poly([[x,h-12],[x+side*47,h-12],[x,h-62]],ink+'20');
            for(const u of [64,h-36]){
                a.ell(upper,u+2,4,2,wood+'70').ell(upper,u,3,2,brass)
                    .ell(upper,u,2,1,ink).px(upper-1,u-2,cream);
            }
        }
    }
    // Correctly paced mini football match on the silent CRT. Draw into the
    // source sprite only on a TV frame, so the walking layer can occlude it.
    function match(s,t){
        const frame=floor(t*7)%52;
        if(s.tvFrame===frame)return;
        s.tvFrame=frame;
        const p=pa(s.tv.c.getContext('2d'));
        const f=frame/52*Math.PI*2,x=12-round(6*cos(f)),y=14+round(4*sin(f*2));
        p.r(3,7,18,14,'#4b995f').r(4,8,4,12,'#5baa5c').r(12,8,4,12,'#5baa5c')
            .vl(12,8,12,mint).ell(12,14,3,3,mint).ell(12,14,2,2,'#509556')
            .vl(3,11,6,cream).vl(20,11,6,cream);
        for(const [u,v,c] of [[x-2,y-1,red],[x+2,y+1,chalk],[7,17,red],[16,10,cream]]){
            p.r(u,v-1,2,3,ink).r(u,v-1,2,2,c);
        }
        p.px(x,y,chalk).hl(3,7+(frame%14),18,'#bedfd029');
    }
    function dormLife(s,t){
        if(s.tv)match(s,t);
        const paid=['paid','confronted'].includes(sflag('payroll'));
        if(s.chalk&&paid!==s.paid){
            const p=s.chalk;
            if(paid){
                p.r(1,22,8,30,'#a46040').r(2,24,6,22,'#cc9c7360')
                    .px(3,32,cream).px(6,32,cream).hl(3,36,4,chalk).px(2,35,chalk).px(7,35,chalk);
            }
            if(!paid && s.paid){
                p.r(1,22,8,30,'#a46040');
                for(const y of [24,34]){
                    for(let u=2;u<=8;u+=2)p.vl(u,y,6,cream);
                    p.line(1,y+6,8,y,cream);
                }
                p.vl(2,44,6,cream);
            }
            s.paid=paid;
        }
        // The end of the blanket rises and falls with Gamal's breathing.
        const breath=sin(t*1.7)>.14;
        if(s.pillow&&s.breath!==breath){
            s.pillow.r(4,21,22,4,'#5372a9').hl(4,breath?22:23,22,cream);
            s.breath=breath;
        }
    }
    function wisp(a,x,y,t){
        for(let k=0;k<3;k++){
            const f=(t*.42+k/3)%1,u=x+round(2*sin(f*8+k)),v=y-round(f*15);
            a.vl(u,v,3,k===1?'#fff8e885':'#ffe8b974').px(u+1,v-1,'#fffaf29a');
        }
    }
    function dress(m,a){
        const s={views:[],stars:[]};rooms.set(m,s);
        if(m.key!=='INT_DORM')panelling(a,m);
        if(m.key==='INT_TENT')miriam(s,m,a);
        if(m.key==='INT_HANA')hana(s,m,a);
        if(m.key==='INT_DORM'){
            dorm(s,m,a);
            if(s.tv)s.tv.frames=null;
        }
        if(m.key==='INT_MESS')mess(s,m,a);
    }
    function animate(g,m,t){
        const s=rooms.get(m),a=pa(g),light=Game.light().dark;
        for(const v of s.views){
            if(light<1)g.drawImage(v.pixels[0],v.x,v.y);
            if(light>0){
                g.globalAlpha=light;
                g.drawImage(v.pixels[1],v.x,v.y);
                g.globalAlpha=1;
            }
        }
        if(light>.75)for(const [x,y] of s.stars)if(sin(t*1.4+x)>.6)a.px(x,y,chalk);
        if(m.key==='INT_DORM')dormLife(s,t);
        if(m.key==='INT_MESS')wisp(a,336,33,t);
        if(m.key==='INT_HANA'&&sflag('hana_q')==='done'){
            // The three pieces of the ibis are together on her display stand.
            a.ell(211,46,12,6,wood).ell(211,45,11,6,'#e9ae63').ell(210,45,5,2,blue)
                .vl(215,41,5,blue).hl(215,41,4,blue).px(217,41,cream).line(219,41,221,44,ink)
                .vl(211,47,3,wood).line(205,40,209,49,linen).line(214,48,216,44,linen);
        }
        if(m.key==='INT_TENT'&&['vigil_route','lena_missed','lena_overheard','lena_photos','met_lena','lena_knocked'].some(k=>sflag(k))){
            // A fifth screw has fallen into a new fold by the desk.
            a.line(244,83,253,88,wood).line(245,86,253,89,linen)
                .hl(248,86,4,ink).vl(248,85,3,ink).px(248,85,chalk);
        }
    }
    return {dress,animate};
})();
