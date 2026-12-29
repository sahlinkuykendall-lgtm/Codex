// Chapter II • Life inside the street grid. The layout and its collision
// rectangles are generated together, once per block, independently of visits.
const CairoBlocks=(()=>{
    const {sin,cos,round,floor,max,min,abs,PI}=Math;
    const ink='#281f35',shadow='#301c3d50',dark='#422b38',ochre='#d28850',cream='#ffedb4',copper='#ab6039';
    const plans=new WeakMap(),props=new Map();
    const districts={
        zamalek:['#17766b','garden','coffee','orchard','gardens'],
        shubra:['#b74338','produce','linen','fruit','yard'],
        station:['#42617e','luggage','papers','produce','yard'],
        dead:['#9a5041','stone','court','stone','stone'],
        river:['#2f8690','coffee','garden','orchard','coffee'],
        downtown:['#30657c','papers','coffee','coffee','yard'],
        khan:['#bb403f','linen','fruit','copper','produce'],
        coptic:['#98485c','court','papers','fruit','orchard']
    };
    function plan(b){
        if(plans.has(b))return plans.get(b);
        const objects=[],solids=[],palette=districts[b.district],r=rng('block/'+b.i+'/'+b.district);
        const add=(kind,x,y,w,h,sw=0,depth=0,type='')=>{
            x=round(x)+b.x;y=round(y)+b.y;
            const seed=floor(r()*65535);
            objects.push({kind,x,y,w,h,seed,type});
            if(sw&&depth)solids.push([x-(sw>>1),y-depth,sw,depth]);
        };
        const choose=()=>palette[1+floor(r()*4)];
        function tree(x,y,palm=false){
            const isDate=palm||b.district==='dead'||(r()<.4&&b.district!=='zamalek');
            add(isDate?'palm':'tree',x,y,106,100,14,13,r()<.52);
        }
        function seat(x,y){
            add('bench',x,y,48,20,43,14);
        }
        function border(x,y,w){add('flowers',x,y,w,28,w,16);}
        // An alley between residential groups leads into the public court.
        function terrace(l,u,base,tall){
            const width=u-l,k=width>454?3:width>237?2:1;
            let x=l;
            for(let j=0;j<k;j++){
                const next=j+1===k?u:l+floor((j+1)*width/k)+floor(r()*17)-8;
                const w=next-x;
                const ht=(tall?162:111)+floor(r()*(tall?47:38));
                add('flat',x+floor(w/2),base,w,ht,w,Math.round(ht*.55));
                x=next;
            }
        }
        function kiosk(kind,x,y){
            if(kind==='yard'){
                add('auto',x-30,y,80,40,66,19);
                add('box',x+38,y+4,52,42,46,20);
            }else if(kind==='luggage'){
                add('box',x-33,y,52,42,46,20);add('box',x+26,y-6,52,42,46,20);
            }else if(kind==='coffee'){
                add('shade',x,y,92,78,74,23);
            }else if(kind==='stone'){
                add('tomb',x,y,106,74,97,36);
            }else{
                add('stall',x,y,103,80,91,28,kind);
            }
        }
        function square(L,R,use){
            const w=R-L,x=floor((L+R)/2),side=round(w*.31);
            if(['garden','gardens','court','orchard'].includes(use)){
                const lawn=use!=='court';
                if(lawn)add('grass',x,466,w,198);
                if(use==='garden'||use==='gardens'){
                    add('water',x,402,122,96,111,50);
                    for(const d of [-1,1]){
                        tree(x+d*side,351);
                        border(x+d*side,452,68);
                    }
                }else{
                    const mid=use==='orchard';
                    for(const d of [-1,1]){
                        tree(x+d*side,361,!mid);
                        if(mid)tree(x+d*(side-23),443);
                        else border(x+d*side,448,66);
                    }
                    if(mid)seat(x,451);
                    else add('mosaic',x,402,102,62);
                }
                if(w>440)for(const d of [-1,1])seat(x+144*d,389);
                return;
            }
            const long=w>470;
            if(long&&r()<.5){
                terrace(L+7,R-7,398,false);
                for(const d of [-1,1]){tree(x+d*(side+40),446);seat(x+124*d,452);}
                add('mosaic',x,469,90,49);
                return;
            }
            if(long) {
                const left=r()<.5,l=left?L+12:R-318;
                terrace(l,l+306,414,true);
                border(l+52,455,76);tree(l+260,450);
                square(left?l+322:L,left?R:l-17,use);
                return;
            }
            if(r()<.23&&use!=='stone'){
                terrace(L+4,R-4,438,false);
                tree(L+40,464);border(R-65,472,87);
                return;
            }
            if(use==='stone'){
                for(const d of [-1,1])kiosk(use,x+d*side,363);
                tree(x,407,true);
                add('tomb',x-87,465,106,74,97,36);
                border(x+78,446,69);
            }else{
                const flip=r()<.5?-1:1;
                kiosk(use,x-63*flip,364);
                kiosk(use==='coffee'?'coffee':choose(),x+67*flip,367);
                if(r()<.6)tree(x+side*flip,455);
                else border(x+side*flip,455,65);
                seat(x-side*flip,458);
                if(use==='linen'||use==='produce'||use==='fruit'||use==='copper')add('flags',x,373,232,135);
            }
        }
        const narrow=b.w===540,left=102,right=b.w-left;
        const taxi=(b.x%3360===1680&&b.y%2304===1152);
        const high=(b.district==='downtown'||b.district==='station'||b.district==='khan');
        if(taxi){
            // The taxi pole and the route out to the kerb stay visible.
            if(narrow)terrace(253,right,226,false);
            else terrace(257,right,229,high);
            tree(187,236);
        }else if(!narrow&&r()<.7){
            const gap=48+floor(r()*40),cut=round(b.w/2-45+r()*90);
            terrace(left,cut-floor(gap/2),219,high||r()<.35);
            terrace(cut+floor(gap/2),right,214+floor(r()*18),high||r()<.35);
            if(r()<.5)add('mosaic',cut,211,56,28);
        }else if(!narrow&&r()<.5){
            const flip=r()<.5;
            terrace(flip?left:left+160,flip?right-160:right,216,true);
            const x=flip?right-80:left+80;
            tree(x,193);border(x,236,102);
        }else{
            terrace(left,right,217+floor(r()*15),high||r()<.44);
        }
        if(b.place){
            const x=b.place.x-b.x;
            // The landmark occupies its own plaza, with an uninterrupted
            // approach to the door from any direction along the pavement.
            for(const d of [-1,1])add('inlay',x+d*120,473,15,210);
            if(!narrow){
                if(x<b.w/2)square(x+152,right,choose());
                else square(left,x-152,choose());
            }
        }else{
            square(left,right,choose());
        }
        const value={objects,solids,trim:palette[0]};
        plans.set(b,value);return value;
    }
    function disk(a,x,y,w,h,body,trim){
        a.ell(x,y,w,h,ink).ell(x,y-2,w-2,h-1,trim).ell(x,y-3,w-6,h-4,body);
    }
    function mosaic(a,x,y,r){
        for(let i=0;i<4;i++){
            const col=['#813e3975','#ffdb91b9','#436460a1','#fff3aaa9'][i],radius=r*(1-.21*i);
            const points=[];
            for(let j=0;j<16;j++){
                const t=PI*j/8,d=radius*(j%2?.58:1);
                points.push([x+cos(t)*d,y+sin(t)*d*.55]);
            }
            a.poly(points,col);
        }
    }
    function fountain(a,x,y){
        a.ell(x+8,y-21,58,27,shadow);
        disk(a,x,y-22,57,24,'#197c8b','#eed0a2');
        a.ell(x,y-26,49,18,'#2f929a').ell(x,y-23,47,15,'#4abbb0').ell(x,y-25,36,11,'#2ca0a4');
        for(const d of [-1,1])for(let i=0;i<28;i++){
            const f=i/27;
            a.r(x+round(12+f*24)*d,y-46+20*f*f,2,2,i%2?'#94e4d2':'#e5fcde');
        }
        disk(a,x,y-26,18,8,'#bf6e49',cream);
        a.r(x-6,y-46,13,16,'#98583c').r(x-5,y-47,6,17,'#ebb77d').vl(x-4,y-47,17,cream);
        disk(a,x,y-48,23,9,'#4dc5bc',cream);
        a.r(x-2,y-69,5,19,copper).vl(x-1,y-69,19,cream);
        disk(a,x,y-66,10,5,'#75d0bb',cream);
        a.r(x-1,y-86,3,16,'#bdebd8').ell(x,y-86,3,2,'#a7dfde');
    }
    function crate(a,x,y,k){
        a.r(x-11,y-18,23,19,ink).r(x-10,y-17,21,17,'#9f4939').r(x-9,y-15,18,12,ochre);
        a.line(x-9,y-4,x+9,y-15,'#733e34').line(x-8,y-2,x+9,y-13,'#d6a366');
        a.hl(x-9,y-17,19,cream).hl(x-9,y-3,19,'#e49554').vl(x+8,y-15,12,'#ab4b3c');
        if(k%3)a.r(x-6,y-13,7,6,'#ffffc3').hl(x-4,y-11,4,copper).hl(x-5,y-9,4,copper);
    }
    function shadeTable(a,x,y,col){
        a.ell(x+6,y-4,43,10,shadow);
        for(const d of [-1,1]){
            const u=x+26*d;
            a.r(u-7,y-21,15,22,dark).r(u-6,y-18,13,7,ochre).hl(u-6,y-20,13,cream)
                .r(u-4,y-6,9,8,'#bc8b64').hl(u-6,y-10,13,cream);
        }
        a.r(x-2,y-17,5,15,ink).r(x-1,y-66,3,59,copper).vl(x-1,y-66,58,cream);
        disk(a,x,y-13,19,7,'#cb8152',cream);
        for(const d of [-1,1])a.r(x+d*8-2,y-23,5,6,dark).r(x+d*8-1,y-23,3,5,'#ad4531').hl(x+d*8-2,y-24,5,cream);
        a.poly([[x-42,y-40],[x,y-72],[x+42,y-40]],ink);
        for(let i=0;i<8;i++){
            const u=x-40+i*10,v=y-40+4-abs(i-3.5);
            const hue=i%2?cream:col;
            a.poly([[x,y-70],[u,v-2],[u+10,v-2]],hue).ell(u+5,v-2,5,4,dark).ell(u+5,v-3,5,4,hue);
        }
        a.ell(x,y-71,2,3,ochre).hl(x-1,y-73,3,cream);
    }
    function stall(a,x,y,use,seed,col){
        const r=rng('stall'+seed);
        a.ell(x+6,y-2,48,8,shadow).r(x-42,y-66,85,60,dark).r(x-39,y-62,79,53,'#59323d');
        for(const d of [-1,1])a.r(x+42*d-3,y-66,6,67,ink).vl(x+42*d-2,y-66,64,ochre);
        a.r(x-40,y-22,81,19,ink).r(x-39,y-20,78,16,col);
        for(let i=0;i<10;i++){
            const u=x-40+i*8;
            a.vl(u,y-20,15,'#673e42').hl(u,y-19,7,'#edb267');
            if(i%2)a.poly([[u,y-15],[u+4,y-10],[u+8,y-15]],'#fbce79');
        }
        if(use==='fruit'||use==='produce'){
            for(let i=0;i<5;i++){
                const u=x-38+i*15;
                a.r(u,y-33,15,14,ink).r(u+1,y-30,13,10,ochre).hl(u+1,y-22,13,cream);
                const fruit=['#9cc358','#ed622f','#efa839','#bf3640','#8cad4f'][(i+seed)%5];
                for(let j=0;j<14;j++){
                    const xx=u+1+r()*12,yy=y-30+r()*4-(j%3)*4;
                    a.ell(xx,yy,2,2,'#79394a').ell(xx,yy-1,2,2,fruit).hl(xx-1,yy-2,2,cream);
                }
            }
        }else if(use==='copper'){
            for(let i=0;i<7;i++){
                const u=x-33+11*i, v=y-27-i%3;
                a.vl(u,y-54,13,'#d19d63').ell(u,y-41,4,5,'#cc7d3a').hl(u-3,y-43,5,cream);
                a.ell(u,v,5,6,ink).ell(u,v-1,4,5,ochre).r(u-1,v-10,3,5,ochre).hl(u-2,v-10,5,cream)
                    .vl(u-2,v-4,5,cream);
            }
        }else if(use==='papers'){
            for(let i=0;i<5;i++){
                const u=x-37+15*i;
                for(let j=0;j<3;j++){
                    const yy=y-50+j*10;
                    a.r(u,yy,13,10,cream).r(u+2,yy+2,6,5,j%2?ochre:col).hl(u+2,yy+8,10,copper);
                }
            }
        }else {
            for(let j=0;j<5;j++){
                const u=x-35+14*j;
                a.r(u,y-58,12,40,[col,'#edb660','#3c7771','#c7533c','#78568a'][j]).vl(u+1,y-56,33,'#ffffa776')
                    .hl(u,y-25,11,cream).hl(u,y-22,11,cream).poly([[u+2,y-35],[u+6,y-41],[u+10,y-35],[u+6,y-29]],cream);
            }
        }
        a.r(x-46,y-73,93,11,ink).hl(x-43,y-72,87,cream);
        for(let i=0;i<10;i++){
            const u=x-45+i*9,hue=i%2?col:'#f4c986';
            a.r(u,y-71,9,17,hue).hl(u,y-70,9,'#ffe8b1').hl(u,y-57,9,'#53213a5b')
                .ell(u+4,y-51,5,5,dark).ell(u+4,y-53,5,5,hue);
        }
    }
    function mausoleum(a,x,y,k){
        a.r(x-49,y-15,98,15,ink).r(x-47,y-13,94,11,'#a86643')
            .r(x-49,y-18,98,8,'#e39961').hl(x-49,y-18,98,cream)
            .r(x-43,y-37,86,21,copper).r(x-43,y-46,86,18,ochre).hl(x-43,y-46,86,cream);
        for(let i=-36;i<=36;i+=12)a.r(x+i-3,y-27,7,9,'#824943').ell(x+i,y-27,3,3,'#824943')
            .hl(x+i-2,y-30,5,'#6f3d3b').hl(x+i-2,y-18,5,cream);
        for(const d of [-1,1]){
            const u=x+38*d;
            a.r(u-4,y-61,9,42,dark).r(u-3,y-61,7,42,ochre).vl(u-3,y-61,37,'#ffbe77')
                .r(u-6,y-55,13,4,copper).hl(u-6,y-55,13,cream).ell(u,y-62,5,6,copper).ell(u-1,y-63,4,5,ochre);
        }
        // The stone yards carve different crest shapes above the sandstone frieze.
        if(k%3===0){
            for(let j=0;j<22;j++){
                const r=round(20*(1-(j/22)**1.4));
                a.hl(x-r-1,y-45-j,2*r+3,dark).hl(x-r,y-45-j,2*r+1,copper).hl(x-r+1,y-45-j,r+3,ochre);
                for(let i=-2;i<=2;i++)a.px(x+round((i+.22*abs(j%6-3))*r/3),y-45-j,cream);
            }
            a.vl(x,y-71,5,ink).ell(x,y-69,2,2,'#f7bb5d');
        }else if(k%3===1){
            for(let j=-24;j<=24;j+=12)
                a.r(x+j-4,y-52,8,6,copper).r(x+j-2,y-55,4,5,ochre).hl(x+j-2,y-55,4,cream);
        }
        a.hl(x-31,y-46,63,cream).hl(x-31,y-35,63,copper).hl(x-31,y-34,63,cream);
        for(let u=x-23;u<x+30;u+=12){
            a.line(u-5,y-40,u,y-44,copper).line(u,y-44,u+5,y-40,copper)
                .line(u-5,y-40,u,y-36,cream).line(u,y-36,u+5,y-40,cream)
                .ell(u,y-40,2,2,dark).px(u,y-41,cream);
        }
    }
    function lawn(a,x,y,w,h,k){
        const l=x-(w>>1),r=rng(k);
        a.r(l,y-h,w,h,'#754733').r(l+1,y-h+1,w-2,h-4,'#f2c37d').r(l+4,y-h+4,w-8,h-9,'#5d784c')
            .r(l+5,y-h+7,w-10,h-13,'#809d53');
        for(let j=0;j<w;j++){
            const u=l+7+r()*(w-20),v=y-6-r()*(h-15);
            a.hl(u,v,3,'#6d8b42').px(u+1,v-1,'#abd063');
            if(j%9===0)a.r(u+2,v-1,2,2,j%2?'#ffdf80':'#ec9d76');
        }
        a.r(l+3,y-99,w-6,31,'#d5bc79').r(x-18,y-h+4,36,h-8,'#d5bc79');
        for(let j=0;j<6;j++)for(const s of [-1,1]){
            const u=x+s*20,v=y-6-j*29;
            if(j!==3)a.vl(u,v-24,23,'#417142').vl(u-s,v-24,23,'#f1db9b');
        }
        for(const v of [y-100,y-68])for(let j=l+5;j<l+w-19;j+=15){
            if(abs(x-j)>33)a.hl(j,v,14,'#417142').hl(j,v+(v===y-100?1:-1),14,'#f1db9b');
        }
    }
    function sprite(a,o,x,y){
        const k=o.seed%6,colour=['#ad4151','#157569','#354e7d','#c7552f','#6c4964','#c5843d'][k];
        switch(o.kind){
            case 'water':return fountain(a,x,y);
            case 'box':
                crate(a,x-11,y,k);crate(a,x+12,y,k+1);crate(a,x+(k%2?9:-9),y-17,k+2);return;
            case 'shade':return shadeTable(a,x,y,colour);
            case 'stall':return stall(a,x,y,o.type,k,colour);
            case 'tomb':return mausoleum(a,x,y,k);
            case 'grass':return lawn(a,x,y,o.w,o.h,k);
            case 'flowers':return CairoStreets.planter(a,x-(o.w>>1),y,o.w,k,colour);
        }
    }
    // These details sit on the existing footprint of the wall or stall.
    // Keep them out of the shared sprite so adjacent windows can vary.
    function windowBox(a,x,y,seed){
        const col=['#ef7057','#d34b61','#d87399','#eea338'][seed%4];
        a.ell(x+3,y,11,3,shadow).r(x-5,y-9,11,9,dark).r(x-4,y-7,9,6,'#bd5938')
            .vl(x-3,y-7,5,ochre).r(x-7,y-10,15,4,dark).hl(x-6,y-9,12,cream);
        for(let i=-2;i<=2;i++){
            const u=x+3*i,v=y-16+abs(i)*2;
            a.ell(u,v,4,4,'#1d3d37').ell(u-1,v-1,3,3,'#49744c').hl(u-2,v-3,3,'#86a34e');
            if((i+seed)%2)a.r(u-1,v-4,3,3,col).px(u,v-4,'#ffc676');
        }
    }
    function tabby(a,x,y,t,k){
        const face=k%2?1:-1,fur=k%3?'#ce7238':'#546174';
        a.ell(x+1,y,10,2,shadow).ell(x,y-4,7,5,dark).ell(x,y-4,6,4,fur);
        const u=x+face*4,v=y-8-round(Math.max(0,sin(t*1.8+k)));
        a.r(u-4,v-3,9,7,dark).r(u-3,v-3,7,6,fur).vl(u-4,v-5,3,dark).vl(u+4,v-5,3,dark)
            .hl(u-2,v+2,5,cream).px(u-2,v,ink).px(u+2,v,ink);
        for(let i=0;i<7;i++)a.r(x-face*(6+i),y-2-round(3*sin(t*2+k)*i/6),2,2,i%3?fur:dark);
    }
    function tending(a,x,y,t,k){
        const lean=round(2*sin(t*1.4+k));
        const bob=round(abs(2*cos(t*1.4+k)));
        const u=x+lean,v=y-37+bob,skin=k%3?'#c57b4e':'#a4583c';
        a.ell(u,v+10,8,6,ink).r(u-7,v+8,15,6,k%2?'#418998':'#c78035')
            .ell(u,v,7,7,ink).ell(u,v,6,6,skin).r(u-6,v-5,13,3,k%2?cream:ink)
            .hl(u-4,v-6,9,k%2?'#dea36a':'#48303a').vl(u-3,v+1,2,ink).vl(u+2,v+1,2,ink)
            .hl(u-2,v+5,4,ink);
        const hand=x+round(10*sin(t*1.7+k));
        a.line(u+6,y-27,hand,y-24,cream).ell(hand,y-24,2,2,skin);
    }
    function draw(g,o,x,y,t,hour,style,trim){
        const a=pa(g),k=o.seed,w=o.w,h=o.h,l=x-(w>>1);
        switch(o.kind){
            case 'flat':
                a.poly([[l,y-9],[l+w-2,y-25],[l+w+29,y+7],[l+w-8,y+13],[l+8,y+9]],shadow)
                    .r(l,y,w,5,'#1c112f52');
                CairoTerrace.draw(g,x,y,w,h,style,k,hour,t);
                if(k%5!==0)windowBox(a,l+11,y,k);
                if(k%4===1)windowBox(a,l+w-12,y,k+1);
                if(k%5===1)tabby(a,l+31,y,t,k);
                return;
            case 'palm':return CairoStreets.palm(g,x,y,k%3);
            case 'tree':return CairoStreets.tree(g,x,y,k%3,o.type);
            case 'bench':
                CairoStreets.bench(a,x,y);
                if(k%5===0)tabby(a,x+5,y-6,t,k);
                return;
            case 'auto':return CairoStreets.vehicle(g,x,y,k%4+1,k%2?1:-1);
            case 'mosaic':return mosaic(a,x,y-floor(h/2),w/2);
            case 'inlay':
                a.vl(x,y-h,164,trim+'7a').vl(x+3,y-h,164,'#ffde9088');
                for(let j=0;j<4;j++)mosaic(a,x,y-h+j*49,9);
                return;
            case 'flags':{
                for(const d of [-1,1])a.r(x+115*d,y-120,3,120,dark).vl(x+115*d,y-120,100,ochre);
                for(let i=0;i<16;i++){
                    const u=l+2+14*i,v=y-119+round(sin(PI*i/16)*30);
                    a.line(u,v,u+14,y-119+round(sin(PI*(i+1)/16)*30),dark);
                    a.poly([[u,v],[u+11,v+2],[u+7+round(sin(t*2+i*.5)),v+15]],['#cb4c45','#277a7d','#ffce64'][i%3]);
                }
                return;
            }
        }
        // Decorative objects have few variations. Bound the shared cache so
        // exploring every district never costs a city-sized canvas.
        const id=o.kind+'/'+o.type+'/'+w+'/'+k%6;
        let pic=props.get(id);
        if(!pic){
            const [s,p]=mk(w+20,h+16);
            sprite(pa(p),o,(w>>1)+10,h+1);
            if(props.size>=96)props.delete(props.keys().next().value);
            props.set(id,pic=s);
        }
        CairoDepth.wall(g,pic,l-10,y-h-1,h+1,'prop');
        if(o.kind==='stall'){
            // The week starts on Wednesday. These are decorative market
            // stalls only, so a quiet street never cancels an appointment.
            const sunday=style==='khan'&&floor(Cairo.current?.time/1440)%7===4;
            if(sunday||hour<6||hour>=(style==='coptic'?18:23)){
                a.r(x-39,y-46,79,43,ink).r(x-37,y-46,75,40,'#68413f');
                for(let u=x-37;u<x+35;u+=7)a.vl(u,y-46,40,'#492936').vl(u+1,y-45,39,'#a66246');
                for(const v of [-40,-13])a.r(x-38,y+v,77,4,dark).hl(x-37,y+v,75,ochre);
                a.vl(x,y-46,40,ink).r(x-7,y-26,15,4,ink).r(x-2,y-24,5,6,ochre).hl(x-2,y-24,5,cream);
                return;
            }
            if(k%3!==0)tending(a,x+7,y,t,k);
            for(const u of [x-37,x+37]){
                a.vl(u,y-47,6,ink).r(u-3,y-42,7,9,dark).r(u-2,y-41,5,6,ochre).vl(u-1,y-41,5,cream);
                if(hour>17.5||hour<6.2)GizaArrival.halo(g,u,y-38,33,'#ffae58',.65);
            }
        }
        if(o.kind==='water'){
            for(let i=0;i<17;i++){
                const f=(t*1.25+i*.43)%1;
                a.hl(x+(i%2?1:-1)*(18+22*f),y-25+cos(i+f*PI)*8,2+f*4,'#b1ffedcc');
                if(i<8)a.px(x+(i%2?1:-1)*12*f,y-83+f*f*22-3*sin(f*PI),cream);
            }
        }
    }
    function layers(g,b,cx,cy,t,hour,px,py,layers){
        const {objects,trim}=plan(b);
        if(Game.set.motion)t=0;
        const reach=CairoDepth.reach(g);
        for(const o of objects){
            const x=o.x-cx,y=o.y-cy;
            if(x< -o.w/2-38-reach||x>Game.VW+o.w/2+16+reach||y< -20-reach||y>Game.VH+o.h+4)continue;
            if(o.kind==='grass'||o.kind==='mosaic'||o.kind==='inlay'){
                draw(g,o,x,y,t,hour,b.district,trim);continue;
            }
            layers.push([y,()=>{
                const fade=o.h>=38&&py<o.y&&py>o.y-o.h-6&&abs(o.x-px)<o.w/2+10;
                if(fade){g.save();g.globalAlpha=.34;}
                draw(g,o,x,y,t,hour,b.district,trim);
                if(fade)g.restore();
            }]);
        }
    }
    return {solids:b=>plan(b).solids,objects:b=>plan(b).objects,layers};
})();
