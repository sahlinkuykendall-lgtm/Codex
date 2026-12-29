// Chapter III • The Eastern Harbour. The train window, the quay and Dina's
// sightline share the same skyline, anchored vessels and time of day.
const AlexCoast=(()=>{
    const {min,max,floor,round,ceil,sin,cos,abs}=Math;
    const ink='#14253c',brass='#e6ab4e',cream='#fff3bd',lamp='#ffdb80';
    const day={
        sky:['#2783bc','#63c4e6','#caefee','#fff2ce'],sun:'#fffbe4',glow:'#fff8bf',cloud:['#a9e0ec','#fffdeb'],
        sea:['#79c8d3','#328ebe','#146b9b','#158c9b','#22b3ae'],wave:'#a3f6eb',spark:'#ffffde',
        mist:'#8ab6c3',towers:['#f2d29c','#f8e2b0','#fff0ca','#e5ad87'],wall:'#b6816b',shade:'#69728c',dark:'#415775',
        top:'#fff6d5',paint:'#e7eadb',iron:'#436384',steel:'#83a9ba',glass:'#b4e5e1',trim:'#b64f37'
    };
    const dusk={
        sky:['#474280','#b57190','#ff9462','#ffd78a'],sun:'#fff6b6',glow:'#ffce61',cloud:['#c06577','#ffc27a'],
        sea:['#f9b479','#c2716e','#8c5e87','#675d8b','#425379'],wave:'#f4a584',spark:'#ffe997',
        mist:'#bb6f71',towers:['#ec9e63','#ffba69','#f8ae77','#da8064'],wall:'#ad5960',shade:'#834967',dark:'#49395f',
        top:'#ffe0a4',paint:'#d59378',iron:'#674068',steel:'#9f6371',glass:'#ffb073',trim:'#e76039'
    };
    const night={
        sky:['#080d24','#17254b','#38487e','#a97194'],sun:'#fff7ca',glow:'#8ccffa',cloud:['#3a4773','#61698e'],
        sea:['#465d8a','#264c79','#173360','#112750','#143559'],wave:'#447da5',spark:'#cdf6f5',
        mist:'#394775',towers:['#3e5587','#344979','#504a7e','#415081'],wall:'#283661',shade:'#202c4e',dark:'#141d41',
        top:'#94b9ce',paint:'#506b91',iron:'#192349',steel:'#405881',glass:'#ffd582',trim:'#943c44'
    };
    function light(c){
        const h=c.time/60%24;
        return h>=19||h<5.5?night:h>=16.75||h<7.4?dusk:day;
    }
    const chunk=320,cache=new Map();
    let palette;
    function tile(p,key,w,h,paint){
        if(palette!==p){cache.clear();palette=p;}
        if(!cache.has(key)||cache.get(key).width!==w||cache.get(key).height!==h){
            const [image,g]=mk(w,h);
            paint(pa(g));cache.set(key,image);
        }
        return cache.get(key);
    }
    function bands(a,y,ends,w,colors){
        let i=0;
        for(const next of ends){
            for(let j=y;j<next;j+=2)a.r(0,j,w,min(2,next-j),mix(colors[i],colors[i+1],(j-y)/(next-y)));
            i++;y=next;
        }
    }
    function sky(g,p,left,right,x,t){
        const a=pa(g),w=right-left;
        const strip=tile(p,'sky',2,260,b=>{
            bands(b,0,[77,114,151],2,p.sky);
            bands(b,151,[162,184,207,259],2,p.sea);
        });
        a.r(left,-500,w,486,p.sky[0]);
        g.drawImage(strip,0,0,2,249,left,-15,w,249);
        if(p===night){
            for(let j=floor(left/19);j<=right/19;j++){
                const u=j*19+hash2(j,12)*18,v=hash2(j,24)*109-9;
                a.px(u,v,p.sun);
                if(hash2(j,73)>.82)a.hl(u-1,v,3,'#d2f5ffa0').vl(u,v-1,3,'#e4eeff7c');
                a.px(u-9,90-v,'#9db2f4');
            }
        }
        const y=p===day?82:p===night?92:113,r=p===night?10:p===day?13:17;
        for(const [s,k] of [[5.8,'08'],[4.4,'0b'],[3.6,'0c'],[3,'10'],[2.5,'12'],[2.1,'17'],[1.72,'1b'],[1.4,'20'],[1.18,'38']])
            a.ell(x,y,round(r*s),round(r*s),p.glow+k);
        a.ell(x,y,r,r,p.sun);
        if(p===night)a.ell(x-2,y+5,3,2,'#e2dabc').ell(x+6,y-2,2,3,'#e9e3ce').px(x-3,y-5,'#c9cbd9');
        else a.hl(x-29,y+8,43,p.sun+'85').hl(x+6,y+3,29,p.sun+'aa');
        const drift=round(left*.73+t*1.3);
        for(let i=floor((left-drift-185)/chunk);i<=(right-drift+80)/chunk;i++){
            const cloud=tile(p,'cloud'+((i%10+10)%10),chunk+180,140,b=>{
                const R=rng('air'+((i%10+10)%10));
                for(let k=0;k<5;k++){
                    const u=90+floor(R()*chunk),v=floor(R()*98)+1;
                    if(k>=2){
                        for(let m=0;m<5;m++)b.hl(u+R()*60-30,v+R()*6,8+R()*30,p.cloud[1]+'9a');
                        continue;
                    }
                    const bank=[];
                    for(let m=0;m<8;m++)bank.push([u+m*11-39,floor(2+R()*8+sin(m*.45)*10*(m%3===1?1.5:.6))]);
                    for(let z=0;z<2;z++)for(const [q,d] of bank)b.ell(q,v+z*3,d+4,d,z?p.cloud[0]:p.cloud[1]);
                    b.r(u-45,v-3,89,9,p.cloud[0]).hl(u-64,v+4,134,p.cloud[0]).hl(u-45,v+7,53,p.cloud[1]+'cf');
                    for(let m=0;m<6;m++)b.hl(u+R()*73-45,v-R()*8,R()*26+3,p.cloud[1]+'68');
                }
            });
            g.drawImage(cloud,i*chunk-90+drift,0);
        }
    }
    // Heights change over the long curve. Keep some of the horizon clear
    // behind the anchorage and the west breakwater.
    function heights(x){
        return min(1,max(0,(abs(x-817)-236)/460))*min(1,max(0,(abs(x-4360)-80)/560))*
            (.52+.18*sin(x*.007)+.3*sin(.0024*x)**2)*
            (.11+.89*min(1,max(0,(abs(x-2000)-108)/180)));
    }
    function skyline(p,i){
        return tile(p,'quay'+i,chunk,158,a=>{
            const left=i*chunk;
            for(let j=i-1;j<=i;j++){
                const R=rng('harbour'+j),o=(j-i)*chunk;
                for(let u=o;u<o+chunk;u+=8){
                    const h=round((8+R()*25)*heights(left+u));
                    if(h>2)a.r(u,137-h,10,h,p.mist).r(u+2,134-h,6,4,p.mist);
                }
            }
            for(let j=i-1;j<=i;j++){
                const R=rng('Corniche'+j),o=(j-i)*chunk;
                for(let u=o;u<o+chunk-5;){
                    const w=min(o+chunk-u,10+floor(R()*18)),k=heights(left+u);
                    const h=round((12+R()*31)*k),top=141-h,face=p.towers[floor(R()*4)];
                    if(k>.15){
                        a.r(u,top,w,h,p.shade).r(u,top,w*.74,h,face).hl(u-1,top,w+1,p.top)
                            .r(u+2,top-3,w*.5,3,p.wall).hl(u+2,top-3,w*.5,p.top);
                        const tower=R();
                        if(tower>.88){
                            a.ell(u+6,top-3,4,5,p.shade).ell(u+5,top-4,3,4,p.steel)
                                .vl(u+6,top-11,6,p.iron).px(u+6,top-11,lamp);
                        }else if(tower<.09&&k>.28){
                            a.r(u+1,top-12,4,13,p.shade).r(u+1,top-12,2,13,face)
                                .vl(u+3,top-19,9,p.shade).r(u,top-10,6,2,p.dark).hl(u,top-11,6,p.glass)
                                .hl(u,top-5,6,p.dark).px(u+3,top-21,lamp);
                        }
                        for(let y=top+2;y<140;y+=5){
                            for(let x=u+1;x<u+w-2;x+=4)a.r(x,y,2,2,R()<.27&&p!==day?lamp:p.dark+'bd');
                            if(w>19&&tower<.6)a.hl(u,y+3,w,p.wall+'c0').hl(u+1,y+2,w*.62,p.top);
                        }
                        a.r(u,139,w,3,p.dark).hl(u,139,w,p.wall).hl(u,143,w,p.dark+'75');
                        for(let n=0;n<6;n++)a.hl(u+R()*w,143+R()*11,w*R(),n===0&&p!==day?lamp+'c9':face+'66');
                    }
                    u+=w;
                }
            }
            // Air between the boats and the houses softens the furthest roofs.
            a.g.globalCompositeOperation='source-atop';
            a.r(0,0,chunk,158,p.mist+(p===day?'56':'38'));
            a.g.globalCompositeOperation='source-over';
        });
    }
    function shimmering(a,p,x,left,right,t){
        for(let i=floor((left-30)/18);i<=ceil(right/18);i++){
            for(let j=0;j<8;j++){
                const u=i*18+hash2(i,j)*24,v=138+j*12+hash2(i,j+12)*12;
                const f=i*2.41+j*1.3+t*1.9;
                const n=round((4+hash2(i,j+40)*11)*(1+.35*cos(f)));
                a.hl(u+3*sin(f),v,n,(j+i)%3?p.wave+'64':ink+'34');
                if(sin(f*1.36)>.83)a.hl(u+7,v+2,2+pulse(f),p.spark+'cf');
            }
        }
        for(let i=0;i<87;i++){
            const f=sin(i*2.3-t*2.8),y=139+i;
            const u=x+(hash2(i,1)-.5)*(22+.36*i)+f*i*.083;
            const n=round(5+14*hash2(i,42)+f*4);
            a.hl(u-n*.5,y,n,p.spark+(i%3&&f<.6?'7a':'e6')).hl(u+14+f*21,y,3+4*f,p.glow+'a3');
        }
    }
    function pulse(f){return floor((1+sin(f))*2);}
    function fort(p){
        return tile(p,'citadel',330,96,a=>{
            const R=rng('West harbour');
            for(let j=0;j<170;j++){
                const u=R()*323,v=76+floor(R()*9);
                a.r(u,v,7,5,p.dark).r(u+1,v,4,3,p.shade).hl(u,v,4,p.paint);
            }
            for(let j=0;j<17;j++){
                const x=58+j*12,y=68+round(abs(j-7)*.9);
                a.r(x,y,12,82-y,p.wall).r(x,y,9,81-y,p.paint).hl(x,y,12,p.top).r(x+5,y+4,2,4,p.iron);
            }
            a.r(93,33,113,47,p.dark).r(93,33,88,46,p.towers[1]).r(181,33,24,46,p.wall);
            for(let u=93;u<204;u+=7)a.r(u,29,4,5,u>180?p.wall:p.towers[1]).hl(u,29,4,p.top);
            for(let v=37;v<=65;v+=12)for(let u=96;u<201;u+=9){
                a.r(u,v,2,5,p.dark).hl(u,v+5,4,p.top);
                if(p!==day&&R()<.45)a.vl(u,v+1,3,lamp);
            }
            for(const x of [96,198,175]){
                a.r(x-7,24,15,54,p.shade).r(x-6,24,13,54,p.wall).r(x-6,25,8,51,p.towers[0]).vl(x-5,24,50,p.top)
                    .r(x-9,21,19,9,p.wall).r(x-8,21,12,8,p.towers[1]).hl(x-9,30,19,p.dark).hl(x-6,31,11,p.top);
                for(let i=-8;i<=8;i+=4)a.r(x+i,18,3,4,p.towers[1]).hl(x+i,18,3,p.top);
                for(let i=-6;i<8;i+=4)a.vl(x+i,23,4,p.dark);
                for(let y=35;y<=68;y+=13)a.vl(x-2,y,4,p.dark).hl(x-3,y+4,4,p.top).vl(x+4,y+1,3,p.dark);
            }
            a.r(124,22,25,12,p.towers[0]).r(141,22,8,12,p.wall).hl(122,21,29,p.top).vl(134,3,20,p.iron)
                .r(135,4,13,3,'#c84334').r(135,7,13,2,cream).r(135,9,13,2,ink);
            a.r(76,68,155,15,p.towers[2]).hl(76,67,155,p.top).r(199,68,32,15,p.wall);
            for(let j=0;j<20;j++)a.r(77+j*8,65,5,3,p.towers[2]).hl(77+j*8,65,5,p.top).vl(78+j*8,72,4,p.dark);
            a.ell(137,75,5,6,p.shade).r(132,75,11,8,p.shade).r(135,75,6,8,p.dark);
            for(let i=0;i<80;i++)a.hl(R()*260,88+R()*7,R()*24,p.glass+'9e');
            for(let j=0;j<75;j++){
                const x=104+floor(R()*64),y=35+floor(R()*30);
                if((x-96)%9>2)a.hl(x,y,2+R()*4,p.wall+'66');
            }
            for(const u of [109,125,149,163]){
                a.r(u,55,5,9,p.wall).ell(u+2,55,2,3,p.wall).r(u+1,55,3,8,p.shade)
                    .ell(u+2,55,1,2,p.shade).hl(u-1,64,7,p.top).vl(u+1,56,6,p===day?p.dark:lamp);
            }
            if(p!==day)for(const u of [94,136,175,197]){
                a.poly([[u-15,38],[u+15,38],[u+4,67],[u-4,67]],lamp+'18')
                    .poly([[u-19,72],[u+19,72],[u+3,83],[u-3,83]],lamp+'2d').hl(u-2,82,5,cream);
                for(let j=0;j<4;j++)a.hl(u-4+R()*5,87+j*2,R()*7+2,lamp+'b5');
            }
        });
    }
    function yacht(p){
        return tile(p,'Theodora',210,88,a=>{
            const light=p!==day?lamp:p.glass;
            // Open stern, forward observation deck, split radar mast.
            a.vl(92,1,27,ink).vl(93,1,27,p.steel).r(88,6,13,2,p.top).px(92,0,lamp)
                .line(50,52,92,7,p.iron).line(93,3,167,56,p.iron).r(93,3,11,2,p.trim)
                .poly([[72,35],[78,16],[96,16],[105,35]],ink)
                .poly([[76,33],[81,16],[90,16],[96,33]],p.paint).hl(76,15,23,p.top);
            for(const u of [67,108])a.r(u-1,21,3,11,p.steel).ell(u,21,5,5,p.steel).ell(u-1,20,4,4,p.paint).hl(u-3,17,4,p.top);
            for(let j=0;j<3;j++){
                const x=56-17*j,y=28+12*j,w=69+31*j;
                a.poly([[x-5,y],[x+w,y],[x+w+10,y+13],[x-1,y+13]],ink)
                    .poly([[x,y+1],[x+w-1,y+1],[x+w+7,y+12],[x+2,y+12]],p.paint)
                    .poly([[x+5,y+2],[x+w-5,y+2],[x+w+1,y+9],[x+6,y+9]],ink)
                    .hl(x-8,y,w+10,p.top).hl(x-6,y+1,w+8,p.top);
                for(let u=x+9;u<=x+w-9;u+=11){
                    a.hl(u,y+4,8,light).hl(u+1,y+5,7,p.steel).vl(u-2,y+2,7,p.iron);
                    if(p!==night)a.line(u+4,y+8,u,y+3,p.steel);
                    else if(u%3)a.r(u,y+5,8,2,'#db8f50');
                }
                a.hl(x-3,y+10,w,p.steel);
            }
            a.poly([[4,60],[132,60],[207,51],[184,78],[160,86],[25,86],[11,77]],ink)
                .poly([[9,62],[137,62],[203,53],[195,62],[17,68]],p.paint)
                .poly([[20,68],[196,61],[182,77],[30,80]],p.iron)
                .line(131,60,207,51,p.top).hl(6,60,126,p.top).hl(7,61,110,p.top)
                .line(25,69,192,62,brass).hl(26,84,132,brass);
            for(const u of [31,50,61,72,83,94,105,116,127,138,149,160]){
                const y=76-floor(u/26);
                a.ell(u,y,3,2,ink).hl(u-1,y-1,3,p.steel).hl(u-1,y,3,light);
            }
            for(let u=149;u<195;u+=9)a.vl(u,52-floor((u-149)/8),6,p.iron);
            a.line(146,52,197,46,p.top).line(176,66,179,70,brass).line(179,70,183,65,brass)
                .r(3,67,14,3,p.steel).hl(3,67,14,p.top).r(0,77,24,3,p.steel).hl(0,77,22,p.paint)
                .vl(10,42,18,ink).r(1,42,9,3,p.trim).r(1,45,9,2,p.top).r(1,47,9,2,ink);
        });
    }
    function boat(p,k){
        const sail=k<3;
        return tile(p,'launch'+k,80,sail?71:43,a=>{
            const y=sail?61:33,trim=[p.trim,p.iron,'#228983',p.trim,'#447f7c',brass][k];
            if(sail){
                a.vl(38,5,y-4,ink).vl(39,5,y-4,p.steel).line(9,y,38,4,p.iron)
                    .line(39,2,72,y-1,p.iron).hl(38,2,11,trim)
                    .poly([[37,4],[36,56],[10,52]],p.steel)
                    .poly([[36,8],[31,49],[13,51]],p.paint).line(35,9,13,51,p.top)
                    .poly([[41,7],[70,53],[42,55]],p.paint)
                    .poly([[41,6],[63,48],[42,50]],k===1?brass:p.top)
                    .poly([[45,22],[56,43],[45,44]],k===1?p.paint:trim);
            }else{
                a.r(20,18,39,14,ink).r(21,20,33,12,p.paint).hl(17,17,42,trim).hl(17,16,43,p.top)
                    .vl(40,2,18,ink).hl(36,6,9,p.top).line(40,7,67,31,p.iron).r(41,2,7,3,trim)
                    .ell(15,29,6,4,trim).r(62,26,6,4,brass);
                for(let u=24;u<50;u+=7)a.r(u,21,5,7,p.iron).hl(u,21,4,p.glass);
                if(k===5)a.line(9,29,8,6,ink).line(8,6,31,17,p.iron).line(2,12,19,6,p.iron);
            }
            a.poly([[3,y-5],[25,y-2],[60,y-2],[77,y-7],[69,y+5],[62,y+9],[15,y+9]],ink)
                .poly([[7,y-3],[34,y],[59,y],[75,y-5],[65,y+5],[15,y+6]],trim)
                .hl(13,y,49,p.top).line(61,y,75,y-5,p.top).hl(19,y+6,44,p.paint)
                .r(22,y-5,14,4,p.iron).hl(22,y-5,11,p.top);
            for(let u=21;u<60;u+=17)a.ell(u,y+2,2,3,ink).px(u,y,p.paint);
        });
    }
    // Reflect the real silhouettes in broken ribbons under their waterline.
    function vessel(g,p,image,x,y,t){
        const a=pa(g),w=image.width,h=image.height,d=min(26,round(w/6));
        x=round(x-w/2);y+=round(sin(t*1.8+x)*.88);
        a.ell(x+(w>>1),y-1,(w>>1)-3,3,ink+'8b');
        g.save();
        for(let i=0;i<d;i+=2){
            g.globalAlpha=.56*(1-i/d);
            const dx=round((1+i*.54)*sin(t*2.2+i*1.77));
            g.drawImage(image,0,h-5-i*2,w,4,x+dx,y+i,w,2);
        }
        g.restore();
        const n=AlexLight.strength();
        if(n){
            g.save();g.globalAlpha*=n;
            for(let j=0;j<min(h-4,36);j+=2){
                const dx=round((2+j*.28)*cos(t*1.58+j*2.3));
                g.globalAlpha=n*.38*(1-j/36);
                g.drawImage(image,0,h-3-j,w,2,x+dx,y+j,w,1);
            }
            g.globalAlpha=n;
            if(p!==day){
                // Warm passenger lights under the blue hull, broken by wake.
                for(let j=0;j<round(w/29);j++){
                    const u=x+15+j*25;
                    AlexLight.pool(g,u,y+3,17,13,p.glow,.27);
                    for(let k=0;k<14;k++){
                        const f=t*1.73+j*2+k*2.27;
                        if(cos(f)>-.26)a.hl(u+(2+k*.56)*sin(f),y+2*k,3+5*hash2(j,k),lamp+'8e');
                    }
                }
            }
            g.restore();
        }
        g.drawImage(image,x,y-h);
        if(n)AlexLight.rim(g,image,x,y-h,p===night ? .26 : .57);
        for(let u=x;u<x+w;u+=19)a.hl(u,y+sin(u+t),5,p.wave+'a2');
    }
    function crane(a,p,x,y,t,swing){
        const d=swing?1:-1,distance=swing?34+round(13*sin(t*.7)):37+round(9*sin(t*.9+1)),u=x+d*distance;
        const rust=p===night?p.steel:p===day?'#b55b3b':'#933c3e';
        const gold=p===night?'#946150':brass;
        for(const s of [-1,1]){
            a.line(x+s*13,y-1,x+s*3,y-24,ink).line(x+s*11,y-1,x+s*2,y-24,rust)
                .r(x+s*13-4,y-4,9,5,ink).hl(x+s*13-4,y-4,9,gold);
        }
        a.r(x-7,y-35,15,16,ink).r(x-6,y-34,11,11,rust).r(x-9,y-32,20,7,gold)
            .r(x+1,y-31,8,5,p.iron).hl(x+1,y-30,8,p.glass).hl(x-10,y-33,22,p.top)
            .r(x-2,y-53,4,19,p.dark).vl(x-1,y-54,17,gold).r(x-2,y-55,4,2,lamp)
            .line(x,y-52,u,y-48,ink).line(x,y-52,x-d*20,y-33,p.iron)
            .line(x-d*21,y-31,u,y-47,ink).line(x-d*21,y-32,u,y-48,gold)
            .line(x-d*21,y-29,u,y-44,rust).r(x-21*d-4,y-32,9,7,p.dark)
            .hl(x-21*d-4,y-32,9,gold);
        for(let i=0;i<9;i++){
            const q=x+(i-.5)*d*distance/9;
            a.vl(q,y-41-i*.88,4,gold);
        }
        if(DepthFX.level()===2)Atmosphere.streamer(a.g,x,y-54,d,t,p===night?'#a74341':'#d84d3c');
        const len=swing?25+round(8*cos(t*.9)):17;
        a.vl(u,y-46,len,p.dark).r(u-2,y-46+len,5,5,ink).r(u-1,y-46+len,3,2,gold);
        if(swing)a.r(u-7,y-41+len,15,10,p.dark).r(u-6,y-40+len,12,7,rust).hl(u-6,y-41+len,12,p.top);
    }
    function port(a,p,t){
        for(let j=0;j<6;j++){
            const x=1870+j*45;
            a.r(x,148,45,11,p.shade).hl(x,148,45,p.top).hl(x,150,45,p.wall)
                .r(x+3,152,7,6,p.dark).r(x+39,152,6,6,p.dark).hl(x+1,160,29,p.dark+'93');
            if(j===0||j===5)for(let n=0;n<3;n++){
                const u=x+11*n,v=139-4*(n%2);
                a.r(u,v,13,148-v,p.shade).r(u,v,10,147-v,n===0?p.trim:p.steel).hl(u,v,10,p.top);
            }
        }
        crane(a,p,1930,149,t,false);
        crane(a,p,2070,149,t,true);
    }
    function seabirds(a,p,l,r,t){
        for(let j=0;j<9;j++){
            const u=(135+j*733+26*t)%6800-200;
            if(u<l-72||u>r+12)continue;
            for(let k=0;k<3;k++){
                const x=round(u+k*17+8*sin(t+j)),y=round(88+24*cos(.38*t+j)+11*k+9*sin(t+k));
                const tip=round(sin(t*5+7*k)*2.2-1);
                for(const d of [-1,1]){
                    a.line(x,y,x+3*d,y+tip,p.dark).line(x+3*d,y+tip,x+5*d,y+tip+1,p.dark);
                    a.line(x,y-1,x+2*d,y-1+tip,p.top);
                }
                a.hl(x-1,y,4,p.top);
            }
        }
    }
    function rail(a,p,l,r){
        // The survey mark at 2000 is the only red bollard on the pier.
        const b=p.dark;
        a.r(l,230,r-l,15,b).r(l,231,r-l,7,p.paint).hl(l,231,r-l,p.top).hl(l,236,r-l,p.wall)
            .hl(l,239,r-l,p.shade).hl(l,243,r-l,p.wall);
        for(let i=floor((l-120)/96);i<=ceil((r+12)/96);i++){
            const x=i*96+80;
            for(let j=0;j<4;j++)a.vl(x+j*24,232,6,p.steel).vl(x+j*24+1,232,5,p.top);
            if(x<1904||x>=2096){
                for(let j=0;j<12;j++){
                    const v=k=>round(220+8*sin(k*.262));
                    a.line(x+j*8,v(j),x+(j+1)*8,v(j+1),b).hl(x+j*8,v(j)-1,4,p.steel);
                }
            }
            const special=x===2000,color=special?'#b53332':p.iron;
            a.r(x-10,238,22,6,ink).r(x-9,237,20,5,p.steel).hl(x-8,237,18,p.top)
                .r(x-6,220,13,20,ink).r(x-5,220,11,18,color).vl(x-4,221,17,special?'#ff9174':p.steel)
                .r(x-8,217,17,6,ink).r(x-7,217,15,4,color).hl(x-6,217,13,special?cream:p.top)
                .hl(x-6,234,12,brass).hl(x-6,235,12,ink);
            if(special)a.r(x-7,225,15,5,ink).r(x-6,225,13,4,brass).hl(x-5,225,11,cream).vl(x-4,226,3,cream);
        }
    }
    const launches=[[65,163,4],[244,192,1],[670,183,5],[857,161,2],[984,201,4],[1494,164,1],[1680,210,3],
        [1816,175,4],[2193,180,5],[2394,162,1],[2478,188,5],[2789,202,3],[2920,178,4],[3346,200,0],
        [3502,172,1],[3692,189,2],[3827,166,1],[4166,185,0],[4393,177,5],[4692,201,3],[4870,170,0],[4956,187,2],
        [5233,162,2],[5471,195,0],[5608,205,4],[5786,175,5],[5944,209,3],[6195,186,2],[6309,196,0]];
    // The distant skyline is reflected a few rows at a time. The near
    // surface has a wider ripple length and deeper, cooler troughs.
    function waterDepth(g,p,l,r,t,sun){
        const n=AlexLight.strength();
        if(!n)return;
        const a=pa(g),moon=p===night,evening=p===dusk;
        const skyTint=moon?'#839ee7':evening?'#ffb25d':'#fff7d0';
        const surf=moon?'#a4d4ff':evening?'#ffe785':'#d9ffeb';
        g.save();g.globalAlpha*=n;
        const haze=g.createLinearGradient(0,79,0,160);
        haze.addColorStop(0,skyTint+'00');
        haze.addColorStop(.74,skyTint+(moon?'40':'76'));
        haze.addColorStop(1,skyTint+'00');
        g.fillStyle=haze;g.fillRect(l,79,r-l,81);
        const seaShade=g.createLinearGradient(0,142,0,232);
        seaShade.addColorStop(0,'#15395800');
        seaShade.addColorStop(.75,moon?'#030a2e86':evening?'#24184b70':'#07487564');
        seaShade.addColorStop(1,'#10103697');
        g.fillStyle=seaShade;g.fillRect(l,142,r-l,90);
        for(let i=floor((l-12)/chunk);i<ceil((r+12)/chunk);i++){
            const image=skyline(p,i);
            for(let j=0;j<15;j++){
                const y=143+j*2,dx=round((1+j*.41)*sin(j*7.25+t*.98));
                g.globalAlpha=n*.41*(1-j/15);
                g.drawImage(image,0,139-3*j,chunk,3,i*chunk+dx,y,chunk,j%3?2:1);
            }
        }
        g.globalAlpha=n;
        const y=moon?92:evening?113:82;
        AlexLight.pool(g,sun,y,114,89,p.glow,moon ? .27 : .47);
        AlexLight.pool(g,sun,142,181,14,p.glow,moon ? .24 : .38);
        AlexLight.pool(g,sun,173,72,69,p.glow,moon ? .15 : .31);
        // Broken coloured light below windows on the opposite shore.
        for(let i=floor((l-30)/22);i<ceil((r+30)/22);i++){
            const x=i*22+round(17*hash2(i,16));
            if(heights(x)<.17)continue;
            const color=moon&&i%2?lamp:surf;
            const size=round(12+31*hash2(i,19));
            for(let j=0;j<size;j+=2){
                const u=x+round((3+j*.18)*sin(j*1.96+t*1.4+i))+hash2(j,i)*3;
                const len=round((1-j/size)*7+2);
                if(hash2(i,j+4)>.32)a.hl(u,144+j,len,color+(moon?'6e':'4c'));
            }
        }
        // Specular crests widen towards the rail. Their position, including
        // at reduced motion, is anchored to the sea rather than the camera.
        for(let i=floor((l-49)/32);i<ceil((r+38)/32);i++){
            for(let j=0;j<6;j++){
                const u=i*32+hash2(i,j+47)*28,v=156+j*13+hash2(i,j+76)*8;
                const f=sin(t*.83+i*.48+j*4.7);
                const x=round(u+f*(4+j)),y=round(v);
                const width=round(8+j*3+6*hash2(i,j+6));
                a.hl(x,y,width,'#140f374b').hl(x+4,y-1,width-5,p.wave+'81');
                if(f>.18)a.hl(x+1,y-2,3+j,surf+'a2').hl(x+width+1,y,3,surf+'9f');
            }
        }
        for(let i=0;i<42;i++){
            const f=t*.97+i*6.8,k=hash2(i,84),y=round(149+k*80);
            const x=round(sun+(hash2(i,61)-.5)*(62+k*91)+sin(f)*k*12);
            if(sin(f)>.4){
                a.hl(x-5,y,11,surf+'ba').hl(x-2,y-1,4,surf).vl(x,y-2,5,surf+'ba');
                if(i%3===0)AlexLight.pool(g,x,y,12,7,surf,.32);
            }
        }
        g.restore();
    }
    function waterline(g,p,l,r,t,sun){
        sky(g,p,l,r,sun,t);
        for(let i=floor(l/chunk);i<r/chunk;i++)g.drawImage(skyline(p,i),i*chunk,0);
        waterDepth(g,p,l,r,t,sun);
        shimmering(pa(g),p,sun,l,r,t);
    }
    function theodora(g,p,c,x,y,t){
        vessel(g,p,yacht(p),x,y,t);
        const a=pa(g),copy=c.old?.flags?.ch2_reader==='foundation';
        const v=y+round(sin(t*1.8+x-105)*.88)-28;
        // A silhouette on the open deck. The team is still taking soundings
        // unless Cairo gave them the full photographic copy.
        a.r(x-87,v-7,5,7,ink).r(x-86,v-10,4,4,'#e9ad75')
            .r(x-86,v-12,4,2,ink).vl(x-83,v-11,5,ink);
        if(copy){
            const u=v-12+round(1.2*sin(t));
            a.line(x-84,v-4,x-89,u+4,ink).r(x-94,u,5,6,p.top)
                .r(x-93,u+1,3,4,brass).hl(x-93,u+1,3,p.paint);
            for(let j=0;j<4;j++){
                const q=x-109+j*39,h=y+10+round(1.3*sin(t+j));
                a.ell(q,h,3,2,p.trim).hl(q-2,h-1,5,cream).hl(q-2,h+3,5,ink+'a8');
            }
        }else{
            const h=v+18+round(11*sin(t*1.2));
            a.line(x-87,v-3,x-92,v-6,ink).line(x-92,v-6,x-108,v,ink)
                .vl(x-108,v,h-v,p.iron).r(x-109,h,3,4,ink);
        }
        if(!copy){
            const q=round(x-120+3*cos(t));
            a.vl(q,y+7,6,p.iron).r(q-17,y+3,23,4,p.trim).hl(q-16,y+3,21,p.top)
                .r(q-15,y-2,4,6,p.dark).r(q-7,y-6,5,9,p.iron).r(q-19,y+6,27,2,ink);
            for(let i=0;i<4;i++)a.hl(q+sin(i+t*2)*3,y+10+i*2,4,p.glass);
        }else{
            a.r(x-57,y-34,11,6,lamp).hl(x-56,y-31,9,cream).vl(x-51,y-34,6,ink);
        }
        const on=sin(t*3)>0;
        if(p!==day){
            for(let i=0;i<13;i++){
                const u=x-72+12*i,v=round(y+2+4*abs(sin(t*1.3+i*1.7)));
                a.hl(u,v,8,lamp+'ad').hl(u+2,v+2,3,brass+'9e');
                if(i%3===1)a.hl(u-4,v+7,11,lamp+'8a');
            }
        }
        a.ell(x-13,y-87,1,1,on?'#ff5340':p.trim);
        if(on)a.px(x-13,y-87,cream);
    }
    // A fishing launch crossing the bay, the eastern bridge and the domed
    // rooftops in the middle distance give each reach its own silhouette.
    function crossing(a,p,l,r,t){
        for(let i=0;i<4;i++){
            const x=round((i*1343+18*t)%4196)+2290,y=149+(i%2)*5;
            if(x<l-27||x>r+58)continue;
            const paint=[p.trim,p.steel,brass,p.steel][i];
            for(let j=0;j<5;j++)a.hl(x-51+j*6+4*cos(t*4+j),y+round(3*cos(t+j)),19,p.wave+'b4');
            a.poly([[x-20,y-6],[x+12,y-6],[x+21,y-9],[x+13,y],[x-16,y]],p.dark)
                .hl(x-18,y-5,32,paint).hl(x-17,y-4,31,paint).r(x-4,y-14,13,8,p.paint)
                .hl(x-6,y-14,15,p.top).r(x-2,y-12,9,4,p.iron).vl(x+2,y-12,4,p.paint)
                .vl(x-8,y-20,14,p.dark).hl(x-13,y-19,5,p.trim)
                .line(x-17,y-6,x-8,y-16,p.iron).hl(x-18,y+1,34,p.wave+'b8').hl(x-4,y+2,19,paint+'ad');
            if(p!==day)a.hl(x+4,y-12,3,lamp).hl(x+1,y+4,4,lamp+'aa');
        }
    }
    function bridge(p){
        return tile(p,'arches',384,97,a=>{
            a.r(0,65,384,5,p.iron).hl(0,65,384,p.top);
            for(let j=0;j<8;j++){
                const x=j*48;
                a.r(x+1,68,3,11,p.dark).r(x,76,6,4,p.dark).hl(x,75,6,p.paint)
                    .line(x+2,76,x+12,70,p.iron).line(x+45,76,x+36,70,p.iron)
                    .hl(x,70,13,p.steel).hl(x+35,70,13,p.steel);
                for(let k=0;k<4;k++)a.vl(x+12*k,59,6,p.dark).hl(x+12*k,59,2,p===day?p.paint:lamp);
            }
            for(const x of [41,61,323,343]){
                a.r(x-8,32,17,48,p.dark).r(x-6,33,11,45,p.wall).r(x-6,33,6,43,p.towers[1])
                    .r(x-8,42,17,3,p.dark).hl(x-8,42,17,p.top).hl(x-8,59,17,p.glass)
                    .poly([[x-10,33],[x,11],[x+10,33]],p.dark)
                    .poly([[x-9,32],[x,11],[x+4,32]],p.trim).line(x,11,x-9,32,p.paint)
                    .vl(x,7,6,p.iron).px(x,6,lamp);
                for(const y of [35,48,62])a.r(x-3,y,5,6,p.dark).vl(x-2,y+1,3,p===day?p.iron:lamp);
                for(let j=0;j<4;j++)a.hl(x+j*3-9,81+j*3,11,p.towers[1]+'8e');
            }
            return a;
        });
    }
    function waterfront(p){
        return tile(p,'dome',206,102,a=>{
            for(let j=0;j<3;j++){
                const x=58+j*45,y=j===1?46:62,r=j===1?25:16;
                a.ell(x,y,r,r,p.iron).ell(x-4,y,r-4,r-1,p.steel).r(x-r,y,r*2,86-y,p.towers[1])
                    .r(x-r,y,r*2,3,p.dark).hl(x-r,y,r*2,p.paint)
                    .vl(x,y-r-8,9,p.dark).px(x,y-r-9,lamp);
                for(let i=-2;i<=2;i++){
                    const q=x+round(i*r*.31);
                    a.line(x,y-r,q,y-6,p.iron+'a8').vl(q,y-6,5,p.iron+'89');
                    a.line(x-1,y-r,q-1,y-7,p.top+'9b');
                }
                for(let i=x-r+3;i<x+r-3;i+=6)a.r(i,y+7,3,7,p.iron).vl(i+1,y+7,4,p===day?p.iron:lamp);
                a.hl(x-r,y+14,2*r,p.top).hl(x-r,y+15,2*r,p.wall);
                if(j===1){
                    a.ell(x,74,7,8,p.wall).ell(x,74,5,6,p.dark).r(x-5,74,11,5,p.dark);
                    for(let u=x-18;u<x+21;u+=36)a.r(u,65,3,13,p.wall).vl(u,65,13,p.top);
                }
            }
            for(const x of [30,176]){
                a.r(x-5,32,11,52,p.dark).r(x-4,32,6,52,p.towers[1])
                    .r(x-3,13,7,20,p.wall).r(x-3,14,3,18,p.paint).vl(x,5,16,p.iron).px(x,4,brass);
                for(let j=0;j<3;j++)a.r(x-6,20+j*15,13,4,p.iron).hl(x-6,20+j*15,13,p.glass).hl(x-4,25+j*15,6,p.wall);
            }
            a.r(10,78,186,9,p.iron).hl(9,77,188,p.top).hl(14,87,182,p.dark);
            for(let j=0;j<17;j++){
                const x=j*11+14;
                a.hl(x,81,4,p.glass).hl(x,88+j%4,9,p.wall+'ab').hl(x+4,95-j%3,6,p.glass+'8b');
            }
        });
    }
    function draw(g,c,left,right){
        const p=light(c),t=Game.set.motion?0:c.t,l=floor(left),r=ceil(right);
        const a=pa(g),sun=round(l+(r-l)*(.59+.08*sin(l/480)));
        waterline(g,p,l,r,t,sun);
        if(typeof Glass!=='undefined'&&DepthFX.level()){
            if(l<590&&r>232)Glass.ripple(g,fort(p),238,152,88,57,t,.76,1.51);
            if(l<5744&&r>5360)Glass.ripple(g,bridge(p),5360,151,80,57,t,.82,1.35);
            if(l<3206&&r>3000)Glass.ripple(g,waterfront(p),3000,159,99,57,t,.76,1.68);
        }
        Atmosphere.traffic(g,c,l,r,t,sun);
        if(l<590&&r>232)g.drawImage(fort(p),238,64);
        if(l<5744&&r>5360)g.drawImage(bridge(p),5360,71);
        if(l<3206&&r>3000)g.drawImage(waterfront(p),3000,60);
        crossing(a,p,l,r,t);
        if(l<2165&&r>1846)port(a,p,t);
        if(l<1310&&r>1040)theodora(g,p,c,1200,184,t);
        for(const [x,y,k] of launches)if(x>l-49&&x<r+49)vessel(g,p,boat(p,k),x+2*cos(t*.5+x),y,t);
        seabirds(a,p,l,r,t);
        if(AlexLight.strength()){
            g.save();g.globalAlpha*=AlexLight.strength();
            a.r(l,222,r-l,9,'#0c26414f').r(l,227,r-l,4,'#07192a64');
            for(let i=floor((l-100)/96);i<=(r+11)/96;i++){
                const x=i*96+80;
                for(let j=0;j<11;j++)a.hl(x-8+sin(t+j*1.8)*j*.74,228-j,17-j,'#16233c8f');
            }
            g.restore();
        }
        rail(a,p,l,r);
    }
    function windowFrame(g,p,w,h,sill,t){
        const a=pa(g);
        // Fast foreground wires and fence through closed glass.
        for(let x=round(-t*52%148);x<w;x+=148){
            a.r(x,sill-20,5,29,p.dark).vl(x+1,sill-19,23,p.steel).hl(x-1,sill-20,7,p.steel);
        }
        a.r(0,sill-16,w,2,p.dark).hl(0,sill-17,w,p.steel).hl(0,sill-7,w,p.dark);
        g.drawImage(tile(p,'window',w,h,b=>woodwork(b,p,w,h,sill)),0,0);
    }
    function woodwork(a,p,w,h,sill){
        const wood='#582e2b',mahogany='#8d4230',rim='#382438';
        for(const [x,q] of [[w*.23,12],[w*.27,44],[w*.88,18]]){
            a.poly([[x,5],[x+q,5],[x+q-sill*.55,sill],[x-sill*.55,sill]],'#fffbd417');
        }
        a.r(0,sill,w,h-sill,'#201b2c').r(0,sill+5,w,28,wood).r(0,sill+7,w,7,mahogany)
            .hl(0,sill+5,w,brass).hl(0,sill+6,w,cream).hl(0,sill+10,w,'#e68543')
            .hl(0,sill+14,w,ink).hl(0,sill+20,w,brass);
        a.r(0,0,w,12,rim).hl(0,7,w,brass).hl(0,8,w,'#f9b561').hl(0,12,w,ink);
        for(let i=0;i<2;i++){
            const x=i?w-1:0,d=i?-1:1;
            const column=(u,v,n,k,col)=>a.r(x+d*u-(i?n-1:0),v,n,k,col);
            column(0,0,16,sill+20,ink);column(0,0,10,sill+20,wood);
            column(7,0,2,sill+18,mahogany);column(10,7,2,sill+1,brass);
            column(13,10,2,sill-7,rim);
            for(let v=0;v<14;v++){
                const n=15-round(Math.sqrt(196-(v-14)**2));
                column(14,12+v,n,1,ink);column(14,sill-1-v,n,1,ink);
            }
            // Gathered blue curtains with gilt hems and a twisted cord.
            for(let y=0;y<sill+18;y++){
                const width=round((i?22:15)*(1-.67*sin(y/sill*2.6))+(i?14:9));
                column(0,y,width,1,'#121e32');column(width-5,y,4,1,'#27606d');
                column(width-6,y,1,1,p.steel);column(2,y,width*.4,1,'#173848');
                column(width-2,y,1,1,brass);
            }
            const sy=round(sill*.65);
            column(0,sy,22,7,wood);column(0,sy+1,22,4,brass);column(3,sy+1,16,1,cream);
            a.ell(x+19*d,sy+3,4,4,wood).ell(x+19*d,sy+2,3,3,brass).px(x+18*d,sy+1,cream)
                .line(x+18*d,sy+5,x+23*d,sy+15,brass).ell(x+23*d,sy+17,2,3,brass);
        }
    }
    function passenger(g,p,w,h,sill,t){
        const a=pa(g),rubber='#191f2f',grey='#3b4053',tan='#a97754';
        for(let u=round((-t*62)%83);u<w;u+=83){
            a.r(u,sill-12,6,15,p.dark).vl(u,sill-12,12,p.paint).r(u+1,sill-10,4,3,brass);
        }
        a.r(0,sill-6,w,3,p.iron).hl(0,sill-6,w,p.top)
            .r(0,sill,w,h-sill,rubber).r(0,sill+8,w,25,grey).r(0,sill+15,w,12,tan)
            .hl(0,sill+16,w,brass).hl(0,sill+17,w,rubber).hl(0,sill+24,w,ink)
            .r(0,0,w,14,rubber).r(0,0,w,9,tan).hl(0,9,w,grey)
            .r(0,0,10,sill,rubber).vl(9,0,sill,p.iron)
            .poly([[w-60,0],[w,0],[w,sill+1],[w-14,sill]],rubber)
            .poly([[w-49,0],[w,0],[w,sill],[w-8,sill]],tan)
            .line(w-60,0,w-14,sill,grey)
            .poly([[w*.15,14],[w*.24,14],[w*.24-sill*.48,sill],[w*.15-sill*.48,sill]],'#f3f6ff23');
        // The side mirror catches a stretch of empty road behind the car.
        const x=w-53,y=sill-34;
        a.r(x+20,y+9,22,15,rubber).ell(x,y,30,16,ink).ell(x,y-1,28,14,grey)
            .ell(x,y-2,26,12,p.sky[1]).ell(x,y+3,24,7,p.sea[2])
            .poly([[x-18,y+8],[x+3,y],[x+12,y],[x+20,y+6],[x+12,y+9],[x-9,y+10]],grey)
            .line(x-9,y+8,x+6,y,p.paint).hl(x-14,y-8,14,p.cloud[1]).hl(x+4,y+2,3,p.top)
            .hl(x+1,y+6,5,p.top).hl(x+15,y+13,9,p.glass);
    }
    function windowScene(g,c,w,h){
        const p=light(c),t=Game.set.motion?0:c.t;
        const sill=round(h*.615),chooser=Array.isArray(c.dialog?.next)&&c.dialog.next.length>=4;
        const horizon=round(h*(chooser ? .29 : .342)),dy=horizon-137;
        // A gentle 34 px drift leaves the two story landmarks on screen
        // however long the player takes to read the opening.
        const left=round(742-w*.5+34*(1-Math.exp(-t*.14)));
        g.save();
        g.translate(-left,dy);
        waterline(g,p,left,left+w,t,left+round(w*.534));
        const a=pa(g);
        a.r(left,233,w,h,p.sea[4]);
        g.drawImage(fort(p),round(760-w*.282)-144,64);
        theodora(g,p,c,round(770+w*.281),172,t);
        if(w>366)vessel(g,p,boat(p,2),round(754-w*.12+6*sin(t*.31)),200,t);
        seabirds(a,p,left,left+w,t+26);
        g.restore();
        if(c.old?.flags?.ch2_travel==='car')passenger(g,p,w,h,sill,t);
        else windowFrame(g,p,w,h,sill,t);
    }
    // Scale the whole window together on short screens. This keeps the
    // flag and mast separated and avoids fractional strokes on the rigging.
    let compact;
    function arrival(g,c){
        const w=Game.VW,h=Game.VH,scale=min(1,h/272,w/402);
        if(scale===1)return windowScene(g,c,w,h);
        const bw=ceil(w/scale),bh=ceil(h/scale);
        if(!compact||compact[0].width!==bw||compact[0].height!==bh)compact=mk(bw,bh);
        windowScene(compact[1],c,bw,bh);
        g.drawImage(compact[0],0,0,w,h);
    }
    return {draw,arrival};
})();
