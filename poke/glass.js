// Rooms behind glass, stone returns and the second, broken image on the water.
// Geometry is collected from the art itself. Only immutable art is sampled.
// No scene capture, readback of the player's screen, or encounter random draws.
const Glass=(()=>{
    const {round:R,floor:F,min,max,abs,sin,cos}=Math;
    const strength=()=>[0,.55,1][DepthFX.level()];
    const still=()=>!!Game.set.motion;
    const night=h=>h<5.6||h>=18.3;
    const ink='#19223b';
    const plans=new WeakMap(), masonry=new WeakMap(), colors=new Map();
    function palette(p){
        if(!colors.has(p))colors.set(p,new Set(p.split(' ').map(v=>parseInt(v.replace('#',''),16))));
        return colors.get(p);
    }
    // Capture the exact transformed reveal, including transom bars. Only glass
    // colours left in the finished sprite remain visible through the mask.
    function pane(g,x,y,w,h,paint,lit=false){
        if(w<5||h<5||!g.getTransform)return;
        const s=g.canvas,m=g.getTransform();
        if(!s||m.b!==0||m.c!==0)return;
        const l=R(m.e+x*m.a),r=R(m.e+(x+w)*m.a);
        let plan=plans.get(s);
        if(!plan){plan={openings:[]};plans.set(s,plan);}
        plan.openings.push({x:min(l,r),y:R(m.f+y*m.d),w:abs(l-r),h:R(h*m.d),paint:palette(paint),lit});
    }
    function prepare(s,q){
        const top=max(0,min(...q.openings.map(d=>d.y))),left=max(0,min(...q.openings.map(d=>d.x)));
        const w=min(s.width,max(...q.openings.map(d=>d.x+d.w)))-left;
        const h=min(s.height,max(...q.openings.map(d=>d.y+d.h)))-top;
        if(w<=0||h<=0)return null;
        const [mask,mg]=mk(w,h),[room,z]=mk(w,h);
        const bits=s.getContext('2d').getImageData(left,top,w,h),b=bits.data;
        const out=mg.createImageData(w,h),v=out.data;
        let live=0;
        for(const d of q.openings){
            const x=d.x-left,y=d.y-top;
            let n=0;
            for(let j=max(0,y);j<min(h,y+d.h);j++){
                for(let i=max(0,x);i<min(w,x+d.w);i++){
                    const k=(j*w+i)*4;
                    if(b[k+3]===255&&d.paint.has((b[k]<<16)+(b[k+1]<<8)+b[k+2])){
                        v[k+3]=255;n++;
                    }
                }
            }
            if(n>d.w*d.h*.21){d.live=true;live++;}
        }
        if(!live)return null;
        mg.putImageData(out,0,0);
        return {left,top,w,h,mask,room,z};
    }
    // A continuous strip across a shopfront. Change parallax only at pixel
    // boundaries. An angled view reveals the side wall inside each window.
    function interior(a,d,x,y,u,t,index,k,late,afterHours){
        const {w,h}=d,seed=(d.x*13+d.y*71+index*11+k)%1097;
        const end=y+h,r=x+w,occupied=d.lit||seed%4!==0;
        const warm=late?occupied:d.lit||seed%5===1;
        const rear=warm?'#af5d41':late?'#112344':'#255172';
        const floor=warm?'#f7ae57':late?'#224765':'#357a91';
        const lit=warm?'#fff0ab':late?'#4d80a0':'#a1e6db';
        const wood=warm?'#6d3340':'#20314c', rim=warm?'#e98b4f':'#4f8998';
        // Silhouette of a deeper room, lit from a high window.
        const sx=x+R(w*.5)+u,base=end-max(2,R(h*.22));
        a.r(x,y,w,h,rear).r(x,y+R(h*.3),w,R(h*.7),floor)
            .r(x,y,w,2,wood).r(x+1,y+2,w-2,1,rim);
        const width=min(17,max(2,R(w*.5))),rise=max(3,R(h*.53));
        a.r(sx-(width>>1),base-rise,width,rise,lit).vl(sx,base-rise, rise,rim);
        const shelf=seed%2?x+1:r-5;
        if(w>=10&&h>=12){
            a.r(shelf,y+3,4,h-4,wood);
            for(let j=y+4;j<base-2;j+=5)a.r(shelf+1,j,2,3,rim).px(shelf+2,j,lit);
        }
        // A reading lamp, rolled maps or an earthenware jar.
        const v=seed%2?x+w-4:x+2;
        const ceiling=y+max(2,F(h*.19));
        if(seed%3===0&&h>9)a.vl(v,y,ceiling-y,ink).r(v-1,ceiling,3,2,wood).hl(v-2,ceiling+2,5,lit).px(v,ceiling+3,'#fff3bd');
        else if(seed%3===1&&w>8)a.r(v-1,base-3,3,3,wood).hl(v-1,base-4,3,rim).px(v,base-5,wood);
        if(w>28&&h>13){
            // A shopfront can span several panes. Stock is drawn behind the
            // original mullions, a few pixels further back than the counter.
            for(let j=x+4+u;j<r-3;j+=11){
                if(abs(j-sx)<11)continue;
                const small=(j-x+seed)%3;
                a.r(j-2,base-4-small,5,5+small,wood).hl(j-1,base-5-small,3,ink)
                    .vl(j-1,base-4-small,3,rim);
                const v=base-9-(seed%4);
                a.hl(j-5,v,11,wood).r(j-3,v-4,3,4,rim).r(j,v-3,4,3,ink).hl(j-3,v-5,3,lit);
            }
        }
        if(occupied&&(seed%4===1||w>31)&&h>11&&!afterHours){
            const k=R(sin(t*.72+seed)*max(1,w*.14)),xx=sx+k,hh=min(17,R(h*.68));
            const head=base-hh+2;
            a.r(xx-2,head,5,5,ink).hl(xx-1,head-1,3,ink).r(xx-1,head+4,3,2,ink)
                .r(xx-3,head+6,7,max(1,base-head-5),wood).hl(xx-3,head+6,6,ink)
                .px(xx+(k>0?2:-2),head+2,rim);
            if(h>19){
                const j=R(2.8*(sin(t*1.86+seed)+1));
                a.line(xx+2,base-3,xx+4,base-2,ink).line(xx+4,base-2,xx+6,base-3-j,ink)
                    .px(xx+6,base-4-j,rim);
            }
        }else if(w>8&&h>8){
            for(let j=0;j<3;j++)a.r(sx-3+j*2,base-2-(seed+j)%3,2,2+(seed+j)%3,j===0?wood:j===1?rim:ink);
        }
        a.r(x,base,w,end-base,wood).hl(x,base,w,rim);
        const side=u<0?x:r-1;
        a.vl(side,y,h,'#232140a8').vl(x,y,h,'#f3d09440');
        // Paired louvres close at different hours. The door stays usable.
        if(afterHours&&seed%5===2&&!d.lit){
            a.r(x,y,w,h,'#263552').vl(x+(w>>1),y,h,ink);
            for(let j=y+2;j<end;j+=3){
                a.hl(x+1,j,(w>>1)-1,'#446176').hl(x+(w>>1)+1,j,(w>>1)-1,'#36506a');
            }
        }else{
            a.r(x,y,w,h,warm?'#ffcd5132':'#4aa5d029');
            a.hl(x,y+1,w,warm?'#ffd6794a':'#84eae763');
            if(w>7)for(let j=2;j<min(h-1,10);j++)a.hl(x+max(0,min(w-3,w-5-u-(j>>1))),y+j,3,'#e9fffb37');
        }
    }
    function windows(g,s,x,y,offset,t,h,seed=0){
        const q=plans.get(s),amount=strength();
        if(!amount||!q||!q.openings.length)return;
        if(q.art===undefined)q.art=prepare(s,q);
        if(!q.art)return;
        const {left,top,w,h:height,room,mask,z}=q.art;
        const tilt=still()?0:max(-3,min(3,R(offset*.017)));
        const moment=still()?0:F(t*5),late=night(h),closed=h>=22||h<5.2;
        const key=[tilt,moment,late,closed,seed].join('/');
        if(q.key!==key){
            q.key=key;
            z.clearRect(0,0,w,height);
            const a=pa(z);
            for(let j=0;j<q.openings.length;j++){
                const d=q.openings[j];if(!d.live)continue;
                z.save();z.beginPath();z.rect(d.x-left,d.y-top,d.w,d.h);z.clip();
                interior(a,d,d.x-left,d.y-top,tilt,moment/5,j,seed,late,closed);
                z.restore();
            }
            z.save();z.globalCompositeOperation='destination-in';z.drawImage(mask,0,0);z.restore();
        }
        g.save();g.globalAlpha*=amount*.96;g.drawImage(room,R(x)+left,R(y)+top);g.restore();
    }
    function light(g,s,x,y){
        const q=plans.get(s)?.art;
        if(!q||!strength())return;
        g.save();g.globalAlpha*=strength()*.64;
        g.drawImage(q.room,R(x)+q.left,R(y)+q.top);g.restore();
    }
    // Trace broad stonework only. Masts, laundry and awnings keep their thin
    // profiles. A raised parapet and shaded return meet at the same corner.
    function project(sprite,base){
        const w=sprite.width,h=min(base,sprite.height);
        if(w<78||h<58)return null;
        const pixels=sprite.getContext('2d').getImageData(0,0,w,h).data;
        const on=(u,v)=>pixels[(v*w+u)*4+3]>239;
        const top=new Int16Array(w).fill(-1),edges=new Int16Array(h).fill(-1);
        for(let y=0;y<h-16;y++){
            for(let x=1;x<w-1;){
                if(!on(x,y)||!on(x,y+7)||!on(x,y+14)){x++;continue;}
                const l=x++;
                while(x<w&&on(x,y)&&on(x,y+7)&&on(x,y+14))x++;
                if(x-l<32)continue;
                for(let i=l;i<x;i++)if(top[i]===-1)top[i]=y;
                edges[y]=x-1;
            }
        }
        const depth=12,[art,z]=mk(w+depth+2,h+depth);
        const a=pa(z);
        const tone=(x,y,k)=>{
            const i=(w*max(0,min(h-1,y))+max(0,min(w-1,x)))*4;
            const r=pixels[i],b=pixels[i+2],j=pixels[i+1];
            if(r+j+b<165)return k?'#dcaf7f':'#64445a';
            if(k)return 'rgb('+R(105+r*.53)+','+R(91+j*.56)+','+R(71+b*.62)+')';
            return 'rgb('+R(21+r*.48)+','+R(21+j*.44)+','+R(42+b*.45)+')';
        };
        let found=false;
        for(let i=0;i<h-16;){
            const u=edges[i],start=i++;
            if(u<0)continue;
            while(i<h-16&&abs(edges[i]-u)<5)i++;
            if(i-start<13)continue;
            found=true;
            const y1=start+depth,y2=min(h+depth-3,i+depth+12);
            const wall=tone(u-12,start+11,false);
            a.poly([[u-3,y1],[u+depth,y1-depth],[u+depth,y2-depth],[u-3,y2]],wall)
                .line(u+depth,y1-depth,u+depth,y2-depth,ink)
                .vl(u+depth-1,y1-depth+1,y2-y1-2,'#1f20378e');
            for(let j=y1+6;j<y2-7;j+=33){
                a.line(u-2,j+2,u+depth,j-depth,'#251c3b91').line(u-2,j+3,u+depth,j-depth+1,'#fff1c531');
                if(j+22<y2)a.vl(u+5,j,9,'#171d36a4').vl(u+6,j-1,9,'#171d36a4');
            }
        }
        for(let j=0;j<w;){
            const v=top[j],l=j++;if(v<0)continue;
            while(j<w&&abs(top[j]-v)<3)j++;
            if(j-l<25)continue;
            found=true;
            const wall=tone(l+10,v+7,true);
            a.poly([[l,v+depth+1],[l+depth,v],[j+depth-1,v],[j-1,v+depth+1]],wall)
                .hl(l+depth,v,j-l,ink).hl(l+depth,v+1,j-l,'#fff7c8')
                .hl(l+6,v+6,j-l,'#78395464').hl(l+5,v+7,j-l,'#fff6b49c')
                .line(l,v+depth,l+depth,v,ink).line(j-1,v+depth,j+depth-1,v,ink);
        }
        // For the small opening-town sprites this relief is attached after
        // the cloth/foliage pass. Punch out the full face, including cutouts.
        z.globalCompositeOperation='destination-out';z.drawImage(sprite,0,depth);
        return found?art:null;
    }
    function depth(g,sprite,x,y,base){
        const power=strength();if(!power)return;
        if(!masonry.has(sprite))masonry.set(sprite,project(sprite,base));
        const art=masonry.get(sprite);if(!art)return;
        g.save();g.globalAlpha*=power;g.drawImage(art,R(x),R(y)-12);g.restore();
    }
    function start(g,e,cx,cy){
        const sp=e.spr;
        if(!sp||!strength()||sp.flat||sp.frames)return;
        const s=sp.c;
        const x=R(e.x+sp.ox-cx),y=R(e.y+sp.oy-cy);
        if(!plans.has(s)&&sp.windows?.length&&['tent_bldg','dorm_bldg','foreman_bldg','fl_trailer'].includes(e.id)){
            for(const [u,v,w] of sp.windows){
                const cloth=e.id==='tent_bldg',width=cloth?26:w-9;
                pane(s.getContext('2d'),u-sp.ox-(width>>1),v-sp.oy-(cloth?7:8),width,cloth?14:16,
                    'ff9b42 ffcf73 ffbb50 ffe889 ec7441 fff4a1 ffbe50 ffc568 ffd064 ffc764',true);
            }
        }
        if(!plans.has(s))return;
        const px=Game.player.x-cx,py=Game.player.y-cy;
        if(px>=x-15&&px<x+s.width+19&&py>=y-15&&py<y+s.height-2)return;
        if(!area().giza)depth(g,s,x,y,s.height);
        windows(g,s,x,y,px-x-s.width*.5,Game.time,Game.hour,F(e.x));
    }
    // Flip a real hull, bridge, tree or other sprite into ripples. Displace
    // consecutive strips independently, then feather into the moving water.
    function ripple(g,image,x,y,line,length,time,opacity=.6,scale=1.65){
        const weight=strength()*opacity*g.globalAlpha;
        if(!weight||!image)return;
        const t=still()?0:time,w=image.width;
        const d=min(length,F((line-1)/scale));
        if(d<1)return;
        g.save();
        for(let j=0;j<d;j+=2){
            const phase=t*1.45+j*.81+x*.013,swirl=cos(.31*j-t*.65);
            const u=R((.6+j*.13)*sin(phase)+(.67+j*.085)*swirl);
            const row=R(line-scale*(j+1));
            g.globalAlpha=weight*(.75+.25*cos(j*2.38+t))*(1-j/d);
            if(row>0&&row<image.height)g.drawImage(image,0,max(0,row-2),w,3,R(x)+u,R(y)+j,w,(j%8===6)?1:2);
        }
        g.restore();
    }
    function glints(a,x,y,t,k,count,col){
        for(let j=0;j<count;j++){
            const u=t*1.77+k*.013+j*1.57,d=R(j*2.5);
            const v=R((1.5+j*.38)*cos(u)+1.7*sin(.31*j+t));
            const l=R(2+j*.32+sin(u*2.3)*1.65);
            if(sin(.67*u)>-.67)a.hl(x+v-(l>>1),y+d,l,col);
        }
    }
    // A hull or pier does not wet a dry cliff. These shadows are painted
    // before the bridge deck, rails, local workers and launch passengers.
    function piers(g,c,l,r,bridges){
        if(!strength())return;
        const t=still()?0:c.t,a=pa(g),late=night(c.time/60%24);
        for(const x of bridges){
            if(x<l-109||x>r+109)continue;
            for(const s of [-1,1]){
                const edge=x+52*s;
                g.save();g.globalAlpha*=strength();
                for(let j=0;j<59;j++){
                    const u=R(14+3*sin(j*.29+t)+6*sin(j*.91-t*1.25));
                    const v=1114+j*2;
                    a.r(s<0?edge-u:edge,v,u,2,'#0d244c52');
                    if(j%5===0)a.hl(edge+s*(u+2)-3,v,6,'#e0ffee66');
                    if(j%14===0){
                        const length=19+R(4*cos(j+t));
                        a.hl(s<0?edge-length:edge,v,length,'#0b254898').hl(edge+s*length-2,v,6,'#d2e2c099');
                    }
                }
                if(late)glints(a,edge+s*4,1117,t,edge,14,'#ffcf7dbc');
                g.restore();
            }
        }
    }
    function hull(g,image,x,y,waterline,t,limit){
        if(!strength())return;
        const d=min(limit,F(waterline*.58));if(d<2)return;
        ripple(g,image,x,y,waterline,d,t,.86,1.54);
        g.save();g.globalAlpha*=strength();const a=pa(g);
        const mid=x+(image.width>>1);
        for(const side of [-1,1]){
            for(let j=0;j<5&&j*3<limit;j++){
                const f=side*(R(image.width*.29)+j*3+R(sin(t*1.9+j*.6)*3));
                a.hl(mid+f-6,y+j*3,8+(j%3),'#d3fff395');
                if(j<4)a.hl(mid+f-8,y+j*3+1,9,'#08607eac');
            }
        }
        g.restore();
    }
    function pool(g,m,vis,cx,cy){
        const intensity=strength();
        if(!intensity||!m.camp?.get)return;
        const isWater=(i,j)=>{
            const tile=m.camp.get(i,j);return tile===T.WATER||tile===T.SEA||tile===T.CANAL;
        };
        const right=F((cx+Game.VW)/32),bottom=F((cy+Game.VH)/32);
        let wet=false;
        g.save();g.translate(-cx,-cy);g.beginPath();
        for(let j=F(cy/32);j<=bottom;j++)for(let i=F(cx/32);i<=right;i++){
            if(!isWater(i,j))continue;
            const l=i;
            while(i<right&&isWater(i+1,j))i++;
            const t=isWater(l,j-1)?0:4;
            const gap=isWater(l,j+1)?0:3;
            g.rect(l*32+(!isWater(l-1,j)?4:0),j*32+t,(i-l+1)*32-(!isWater(l-1,j)?4:0)-(!isWater(i+1,j)?4:0),32-gap-t);
            wet=true;
        }
        if(wet){
            g.clip();
            const t=still()?0:Game.time;
            const person=(p,x,y)=>{
                const img=p.sheet?.frames?.[p.dir]?.[p.frame||0];
                if(img)ripple(g,img,x-16,y,30,24,t,.61,1.24);
            };
            for(const e of vis){
                if(e.person){person(e.person,e.x,e.y);continue;}
                const s=e.spr;if(!s||s.flat||s.thin||s.noShadow)continue;
                const img=s.frames?s.frames[F(Game.time*s.fps)%s.frames.length]:s.c;
                const u=R(e.x+s.ox),v=R(e.y+s.oy+img.height)-2;
                if(v>cy+Game.VH||v<cy-109||img.height<8)continue;
                ripple(g,img,u,v,img.height-2,82,t,.77,1.41);
            }
            const p=Game.player;
            if(!area().giza||!GizaIntrusion.hidden())person(p,p.x,p.y);
        }
        g.restore();
    }
    // Very shallow water on the promenade and landing stones catches the
    // traveller. Keep it beneath the feet and off labels and solid scenery.
    function scene(g,kind,c,cx,cy){
        if(!strength()||c===Game||c.room||c.ride||c.trip||c.film)return;
        const walk=kind==='alex'&&c.y>=247&&c.y<295;
        const quay=kind==='voyage'&&![6,13,14].includes(c.ch)&&c.y>=1242&&c.y<1264;
        if(!walk&&!quay)return;
        const wet=typeof Passage==='undefined'?0:Passage.sky(c).wet;
        if(wet<.35&&c.y>(walk?254:1247))return;
        const x=R(c.x-cx),y=R(c.y-cy),t=still()?0:c.t;
        const d=walk?min(22,301-c.y):min(16,1268-c.y);
        const img=GizaArt.preview(c.sheet,c.dir||0,c.speed?'walk':'idle',F((c.anim||0)*8)%12);
        g.save();g.globalAlpha*=strength()*(.54+.46*wet);
        const a=pa(g);
        for(let j=0;j<8;j++){
            const q=R(sin(t+j*1.56)*4),l=R(10+15*abs(cos(.63*j)));
            a.hl(x+q-(l>>1),y+3+F(j*(d-3)/8),l,j%2?'#17527034':'#ccffff55');
        }
        g.restore();
        ripple(g,img,x-22,y+1,36,d,t,.18+.15*wet,1.45);
    }
    return {scene,start,pane,windows,light,depth,pool,ripple,hull,piers};
})();
