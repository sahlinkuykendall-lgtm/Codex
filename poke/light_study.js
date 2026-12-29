// Shaped light on the ground and walls. All coordinates are in game pixels.
// This pass only receives the renderer’s shadow geometry. Never feed it into
// guard vision, visibility of clues, darkness checks or the character clock.
const LightStudy=(()=>{
    const {min,max,round:R,floor:F,abs,hypot,cos,sin}=Math;
    const colours={
        archaeologist:['#ff973c','#373366'],inspector:['#ffb554','#264574'],fixer:['#74eadf','#263566'],
        journalist:['#ef9b5e','#193253'],cairo:['#ffad55','#452653'],alex:['#ffb779','#1a3559'],
        4:['#ffde83','#244952'],5:['#ff943f','#402f60'],6:['#ffb068','#342457'],7:['#ffb342','#165060'],
        8:['#ffcc71','#3b3253'],9:['#ffa753','#3a2352'],10:['#ff9e4a','#1e446c'],11:['#ffb877','#22396d'],
        12:['#ffc266','#143260'],13:['#ff9142','#34234b'],113:['#ffb763','#2c3953'],14:['#57dfda','#19163c']
    };
    const bulbs=new Map();
    const reduce=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Bake one soft lobe per pigment. Only the transform and the masks change.
    function lobe(g,x,y,w,h,colour,power,op='screen'){
        if(power<.005||w<1||h<1)return;
        let img=bulbs.get(colour);
        if(!img){
            const [q,b]=mk(160,160),z=b.createRadialGradient(80,80,1,80,80,80);
            z.addColorStop(0,colour);z.addColorStop(.38,colour+'92');z.addColorStop(.76,colour+'2a');z.addColorStop(1,colour+'00');
            b.fillStyle=z;b.fillRect(0,0,160,160);img=q;bulbs.set(colour,img);
        }
        g.save();g.globalAlpha*=power;g.globalCompositeOperation=op;
        g.drawImage(img,R(x-w),R(y-h),R(2*w),R(2*h));g.restore();
    }
    // Widen the outer edge of a wall's silhouette with distance from the
    // footing. Project the same mask twice, with no per-frame blur or readback.
    function softness(g,img,ox,oy,dx,dy,gain){
        if(DepthFX.level()!==2||oy<20||gain<.12)return;
        const scatter=min(.105,6/oy)*(.58+.64*abs(dx));
        for(const d of [-1,1]){
            g.save();g.globalAlpha*=gain*.24;
            g.transform(1,0,-dx+scatter*d,-dy-.43*scatter,0,0);
            g.drawImage(img,0,0,img.width,oy,-ox,-oy,img.width,oy);g.restore();
        }
    }
    function second(g,s,img,x,y,ox,oy,inside,world,test){
        if(!s||DepthFX.level()!==2||img.width>66||oy>57||oy<20||(!inside&&s.sky.day>.88))return;
        const X=x+(world?0:s.cx),Y=y+(world?0:s.cy);
        let best=null,dark=0;
        for(const lamp of s.lights){
            const u=X-lamp.x,v=Y-lamp.y,d=hypot(u,v);
            if(d<13||d>lamp.r*.91||!test(s.shapes,X,Y,lamp))continue;
            const brightness=(1-d/lamp.r)*(s.room?.75:1-s.sky.day);
            if(brightness>dark){best=[u/d,v/d];dark=brightness;}
        }
        if(!best||dark<.09)return;
        // Contact umbra stays under the heels as the source moves. The far
        // projection is softer than the main silhouette.
        const reach=.42+.50*(1-dark);
        g.save();g.globalAlpha*=dark*.28;
        g.transform(1,0,-best[0]*reach,-best[1]*reach*.59,0,0);
        g.drawImage(img,0,0,img.width,oy,-ox,-oy,img.width,oy);g.restore();
    }
    function register(g,s,colour,shadow,occlude){
        if(!s.lights.length)return;
        const sun=s.sky,room=s.room,power=room?.58+.34*(1-sun.day):1-sun.day;
        if(power<.06)return;
        const sx=s.cx,sy=s.cy,m=s.c===Game?s.c.map:null;
        let painted=0;
        for(const lamp of s.lights){
            const x=lamp.x-sx,y=lamp.y-sy,r=min(132,lamp.r);
            if(x< -r||x>s.width+r||y< -r||y>s.height+r)continue;
            if(painted++>=12)break;
            const clipped=occlude(g,s.shapes,lamp.x,lamp.y,r,lamp.id,sx,sy);
            lobe(g,x,y+4,r*.86,r*.48,colour,power*.27);
            lobe(g,x,y+7,r*.4,r*.12,'#ffdc94',power*.155);
            if(clipped)g.restore();
            if(!room||m?.dark)continue;
            // The nearest edge of a cabinet casts a tapering wedge, not a
            // hard oval underneath it. Feather the end with a linear falloff.
            for(const q of s.shapes){
                if(q.id===lamp.id&&q.id||q.r-q.l>131||q.b-q.t>74||q.r-q.l<20)continue;
                const u=(q.l+q.r)/2,l=(q.t+q.b)/2,dx=u-lamp.x,dy=l-lamp.y,d=hypot(dx,dy);
                if(d<26||d>r*1.42)continue;
                const v=dy<0?q.t:q.b,ax=q.l-sx,bx=q.r-sx,h=v-sy;
                const reach=R(17+23*d/r),a=dx/d*reach,b=dy/d*reach*.7;
                const z=g.createLinearGradient(u-sx,h,u-sx+a,h+b);
                z.addColorStop(0,shadow+'80');z.addColorStop(1,shadow+'00');
                g.save();g.globalCompositeOperation='multiply';g.globalAlpha*=power*.62;
                g.fillStyle=z;g.beginPath();g.moveTo(ax,h);g.lineTo(bx,h);g.lineTo(bx+a+7,h+b);
                g.lineTo(ax+a-7,h+b);g.closePath();g.fill();g.restore();
            }
        }
    }
    function throughSlats(g,s,mode,t,tone,occlude){
        const m=s.c===Game?s.c.map:null,w=m?.pw||480,h=m?.ph||280;
        const c=s.c,sun=s.sky;
        if(sun.direct<.03||w<142||h<122||mode==='grotto'||mode==='sanctum')return;
        const x=R(w*.5-sun.x*w*.27),y=m?R(max(29,min(91,h*.28))):95;
        const len=min(h-y-24,140),width=R(min(80,w*.17)),dx=R(sun.dx*len*.73);
        if(len<20||x<s.cx-200||x>s.cx+s.width+200||y>s.cy+s.height||y+len<s.cy)return;
        const cut=occlude(g,s.shapes,x,y,245,null,s.cx,s.cy);
        g.save();g.translate(x-s.cx,y-s.cy);g.transform(1,0,dx/len,1,0,0);
        g.globalCompositeOperation='screen';g.globalAlpha*=sun.direct*(.30+.13*sun.low);
        const glow=g.createLinearGradient(0,0,0,len);
        glow.addColorStop(0,'#fff4c3');glow.addColorStop(.5,tone+'b5');glow.addColorStop(1,tone+'00');
        g.fillStyle=glow;
        // Vertical lattice in town houses, horizontal slots on the road.
        if(!c.ch||mode==='home'||mode==='library'){
            for(let j=0;j<6;j++){
                const u=R(width*(j/6-.5)),wide=R(width*.119);
                g.fillRect(u,1,wide,len*.38);g.fillRect(u,len*.38+6,wide,len*.55);
            }
        }else{
            for(let i=0;i<8;i++){
                const u=F(width*.48),v=F(len*i/8);
                g.fillRect(-u,v,u-2,8);g.fillRect(2,v,u-2,8);
            }
        }
        if(!reduce&&!Game.set.motion&&DepthFX.level()===2){
            g.fillStyle='#fff6ba';g.globalAlpha=min(1,g.globalAlpha*1.75);
            for(let i=0;i<12;i++){
                const u=R(width*(hash2(i,14)-.5)+3*sin(i+t)),v=F(len*((hash2(i,40)+t*.051)%1));
                g.fillRect(u,v,i%4?1:2,1);
            }
        }
        g.restore();if(cut)g.restore();
    }
    function safelight(c,p){
        if(c===Game)return c.map?.key==='INT_DARKROOM';
        if(c.ch===13&&c.f?.ch13_bypass)return ['mine','bind'].includes(p?.id||c.room);
        return ['local_film','local_reels'].includes(c.room);
    }
    function belowGround(s){
        const c=s.c;
        if(s.kind==='alex')return c.room==='catacombs'||c.room==='pillar';
        if(s.kind==='cairo')return false;
        if(s.kind==='start')return !!c.map?.dark;
        return c.ch===14||c.ch===11&&c.room==='deep'||
            c.ch===12&&['school','chapel','hill'].includes(c.room)||
            c.ch===13&&c.room==='mine'&&!c.f?.ch13_bypass;
    }
    const windowLight=m=>!m.dark&&!['INT_DARKROOM','INT_CONTAINER1D','INT_FERRY1D','INT_FORT','INT_VILLA'].includes(m.key);
    function shutters(s){
        const c=s.c;
        if(!s.room||s.annex||belowGround(s)||safelight(c))return '';
        if(s.kind==='cairo')return CairoDepth.hasShutters(c.room)?'home':'';
        if(s.kind==='alex')return ['fort','launch','boat','yacht','market'].includes(c.room)?'':'home';
        if(s.kind==='start')return windowLight(c.map)?'home':'';
        const p=c.places?.find(q=>q.id===c.room);
        if(!p)return '';
        const mode=VoyageArt.roomType(p,c.ch);
        return ['home','library','work','rail','chapel','lookout'].includes(mode)?mode:'';
    }
    function finish(g,s,occlude){
        const c=s.c,m=c===Game?Game.map:null;
        if(!m&&!c?.places&&!s.room||m&&area().giza&&GizaNight.offline(m))return;
        const code=m?Game.player.bg:c.ch===13&&c.f?.ch13_bypass?113:c.ch||s.kind;
        const [warm,cool]=s.room&&safelight(c)?['#fb3821','#210b2d']:colours[code]||colours[4],t=reduce||Game.set.motion?0:m?Game.time:c.t||0;
        const sun=s.sky,w=s.width,h=s.height;
        g.save();g.beginPath();
        if(s.room)g.rect(9-s.cx,8-s.cy,(m?m.pw:480)-18,(m?m.ph:280)-18);
        else g.rect(0,0,w,h);
        g.clip();
        if(s.room){
            const type=shutters(s);
            if(type)throughSlats(g,s,type,t,warm,occlude);
        }
        register(g,s,warm,cool,occlude);
        if(!s.room&&sun.direct>.025&&c.ch!==14){
            // Only rim the up-sun side of a visible entrance. The falloff
            // stays attached to that wall when the camera crosses a tile.
            for(const d of s.doors){
                const x=d.x-s.cx,y=d.y-s.cy,wide=m?44:82;
                if(x< -wide||x>w+wide||y< -30||y>h+130)continue;
                const right=sun.x*wide;
                lobe(g,x+right,y-39,wide*.8,68,cool,.19*sun.direct,'multiply');
                lobe(g,x-right,y-69,wide,72,warm,(.12+.23*sun.low)*sun.direct);
                lobe(g,x,y,wide*.74,12,cool,.25*sun.direct,'multiply');
            }
        }
        if(!s.room&&c.ch!==14){
            const light=sun.gold+.18*sun.direct;
            lobe(g,w*(.5-sun.x*.49),6,w*.64,h*.88,warm,light*.25);
            lobe(g,w*(.5+sun.x*.43),h*.8,w*.8,h*.78,cool,.13+.09*sun.low,'multiply');
        }
        g.restore();
    }
    return {softness,second,finish,belowGround,shutters,windowLight,safelight};
})();
