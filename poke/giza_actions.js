// Small actions at the player's feet. These frames share the normal 44 × 40
// silhouette (sole at 22,36) so the actor and their shadow stay registered.
// No animation owns a movement key, dialogue callback or saved position.
const GizaActions = (() => {
    const {min,max,round,floor,sin,cos,PI,abs} = Math;
    const ink='#281c32', gold='#f5b45e', cream='#fff0bb', brass='#bd6c33';
    const clamp=n=>max(0,min(1,n));
    const ease=n=>{n=clamp(n);return n*n*(3-2*n);};
    const mixAt=(x,y,t)=>round(x+(y-x)*t);
    const systemReduced=typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const reduced=()=>systemReduced||Game.set.motion===1;
    const cache=new WeakMap();
    let focus,working,excavation;
    function enter(){ focus=working=excavation=null; }
    function examine(e) {
        enter();
        if(e.noLook||e.person)return;
        const id=e.id||'';
        const kind=id==='rest_brazier'?'warm':id==='tent_cot'?'rest':
            id==='tent_photos'?'photo':
            id==='vigil_seam'?'shade':id==='trespass_desk'?'duck':
            /^trespass_(press|locker|hook)$/.test(id)?'reach':
            /desk|tent_journal|ledger|manifest|notes|clipboard|depth_book|corkboard|docket/.test(id)?'paper':
            e.pickup==='Painted sherd'?'sherd':e.pickup||e.spr?.flat?'low':'glass';
        focus={kind,t:Game.time,sign:side(e),x:Game.player.x,y:Game.player.y};
    }
    function side(e) {
        const dx=e.x+(e.w||0)/2-Game.player.x;
        if(abs(dx)>3)return Math.sign(dx);
        return Game.player.dir===DIR.left?-1:1;
    }
    function work(kind,e,progress) {
        const sign=kind==='winch'?(Game.player.x>268?-1:1):side(e);
        working={kind,sign,progress,t:Game.time};
    }
    function winch(A,p) {
        if(working?.kind!=='winch'||working.t!==Game.time)return;
        const x=round(p.x)+working.sign*9,y=round(p.y)-13-(p.sheet.look?.tall?1:0);
        // A line leads from the brass wheel to the rotating grip.
        A.line(268,79,x,y,ink).line(269,79,x+1,y,gold).line(270,79,x+2,y,brass);
    }
    function excavate(){excavation=Game.time;}
    function crawling() {
        const p=Game.player;
        return Game.map.key==='INT_CRAWL'&&p.x>166&&p.x<218&&p.y>136&&p.y<192;
    }

    function frame(e,L,costume) {
        const t=Game.time, p=e.person;
        let kind,age,sign;
        if(crawling()){
            kind='crawl';sign=p.dir;
            // Phase is a function of travel, so stopping mid-stroke or
            // releasing sneak while under the roof plants the limbs in place.
            age=(p.dir===DIR.left||p.dir===DIR.right?p.x:p.y)/27;
        } else if(Game.map.key==='INT_FOREMAN'&&GizaIntrusion.busy()&&!GizaIntrusion.hidden()) {
            // Space applies pressure. Letting go relaxes the hand, exactly
            // as the press logic stops counting exposure and pin progress.
            kind=Game.keys.act?'turn':'ready';
            sign=focus?.sign||side({x:413});
            age=t;
        } else if(Detector.dig && Game.map.outdoor) {
            kind='dig';age=Detector.dig.t;sign=side(Detector.dig.s);
        } else if (working&&working.t===t) {
            ({kind,sign}=working);age=working.progress;
        } else if (Dlg.active && Story.cur==='c1a_trenchA_find' && excavation!=null && t-excavation<1.3) {
            kind='dig';age=t-excavation;sign=focus?.sign||1;
        } else if (Dlg.active&&focus&&p.x===focus.x&&p.y===focus.y) {
            ({kind,sign}=focus);age=t-focus.t;
            if (Story.cur==='trespass_read') kind='paper';
            else if (Story.cur==='trespass_stopped') return null;
        } else {
            if(!Dlg.active&&!Game.fade&&!Picture.open)focus=null;
            return null;
        }
        // Planted hands and feet use the actual movement of the cart/winch.
        // Reducing motion holds the representative pose throughout each action.
        const seated=kind==='warm'||kind==='rest';
        const still=reduced(), active=kind==='push'||kind==='winch'||kind==='crawl';
        if(still)age=kind==='dig' ? .5 : active ? 0 : 1.25;
        const n=active?24:kind==='dig'?32:16;
        const tick=floor(max(0,active?age%1:age>2?2+(age-2)%4:age)*n);
        const blink=seated&&Story.cur==='c1a_rested'&&age<1.35 || (!still&&!active&&age>1.2&&age%3.5<.13);
        const key=[kind,sign,tick,+blink].join(':');
        let c=cache.get(p.sheet);
        if(!c){c=new Map();cache.set(p.sheet,c);}
        if(!c.has(key)){
            if(c.size>=192)c.delete(c.keys().next().value);
            const dir=kind==='crawl'?DIR.up:sign<0?DIR.left:DIR.right;
            const src=costume(p.sheet.frames[dir][0],L,dir,blink);
            c.set(key,kind==='crawl'?crawl(src,L,sign,tick/n):pose(src,L,kind,sign,tick/n));
        }
        return c.get(key);
    }

    // Above the collapsed course the view looks straight down on a crawling
    // player. Opposite hand and knee advance together. Use the actual headwear
    // and back from the upward-facing sheet, with a little weight transfer.
    function crawl(src,L,dir,t) {
        const [c,g]=mk(44,40),a=pa(g),swing=sin(t*PI*2);
        const x=22+round(swing),shirt=L.top,legs=L.robe||L.legs,skin=L.skinCol;
        const forearm=['tee','tank','football'].includes(L.topKind)?skin:shirt;
        const ankle=['shorts','rolled','pleat','kilt','wrap'].includes(L.botKind)?skin:legs;
        g.translate(22,21);g.rotate([PI,-PI/2,PI/2,0][dir]);g.translate(-22,-21);
        a.ell(22,22,12,14,'#170f24aa');
        for(const d of [-1,1]){
            const step=swing*d,handX=x+d*10,handY=12+round(6*step);
            const kneeX=x+d*(6+round(2*step)),kneeY=30-round(step*3);
            const elbowX=x+d*11,elbowY=21+round(3*step);
            const bootX=x+d*4,bootY=35-round(step*2);
            function joint(x,y,u,v,b,h){
                for(const [r,col] of [[3,ink],[2,b],[1,h]]) {
                    const offset=r===1?-1:0;
                    for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)
                        a.line(x+i,y+j+offset,u+i,v+j+offset,col);
                }
            }
            joint(x+d*3,24,kneeX,kneeY,legs[1],legs[0]);
            joint(kneeX,kneeY,bootX,bootY-1,ankle[1],ankle[0]);
            a.r(bootX-3,bootY-2,6,5,ink).r(bootX-2,bootY-1,4,3,L.shoe||skin[1]);
            joint(x+d*3,20,elbowX,elbowY,shirt[1],shirt[0]);
            joint(elbowX,elbowY,handX,handY,forearm[1],forearm[0]);
            a.r(handX-3,handY-3,6,6,ink).r(handX-2,handY-2,4,4,skin[1]).hl(handX-2,handY-2,4,skin[0]);
            if(L.acc==='bracelets')a.hl(handX-2,handY+2,4,gold);
        }
        g.drawImage(src,7,14,18,11,x-9,17,18,11);
        g.drawImage(src,3,0,26,17,x-13,3+round(cos(t*PI*2)),26,17);
        return c;
    }

    function pose(src,L,kind,s,t) {
        const [c,g]=mk(44,40),a=pa(g);
        const seated=kind==='warm'||kind==='rest', page=kind==='paper'||kind==='photo';
        const dig=kind==='dig', kneel=dig||kind==='low'||kind==='sherd'||kind==='duck';
        const feeling=kind==='reach'||kind==='turn'||kind==='ready', shading=kind==='shade';
        const push=kind==='push', turn=kind==='winch', cycle=(push||turn);
        const cloth=L.robe||L.top||CLOTH.khaki, legs=L.legs||CLOTH.brown;
        const skin=L.skinCol||SKINS[2], shoe=L.shoeKind==='barefoot'?skin[1]:L.shoe||'#69422e';
        const skirt=L.robe||['kaftan','kalasiris'].includes(L.topKind);
        const hem=skirt||['pleat','skirt','kilt','wrap'].includes(L.botKind);
        const bare=['shorts','kilt','pleat','wrap','rolled'].includes(L.botKind);
        const w=L.wide?5:L.slim?3:4;
        const fixed=kind==='turn'||kind==='ready';
        const bend=cycle||fixed?1:ease(t/(dig ? .19 : .39));
        const arc=2*PI*(dig?t*4:cycle?t:t*.5);
        const beat=sin(arc),lift=cos(arc);
        const reach=fixed?1:ease((t-.15)/.33),raise=ease((t-.52)/.38);
        const scoop=dig?(.5+.5*lift)*bend:0;
        const breathe=t>=1&&beat>.6?1:0;
        const level=round((kneel?5:seated?3:0)*bend);
        const hipX=22-round(s*bend*(seated?3:push?2:1)),hipY=29+level;
        const lean=seated?-1:push?5:turn?2:dig?3+2*scoop:kneel?4-raise:page?3-raise:2;
        const chestX=22+s*round(lean*bend), chestY=23+level-(L.tall?1:0)+
            (dig?round(scoop):cycle?round(beat*.8): -breathe);
        const skullX=chestX+s*(seated?0:1),skullY=chestY-17+round(kneel?scoop:page?raise:0);
        const handSide=skullX+s*8;
        function rod(x,y,u,v,n,col){
            const h=n>>1;
            for(let i=0;i<n;i++)for(let j=0;j<n;j++)a.line(x+i-h,y+j-h,u+i-h,v+j-h,col);
        }
        function bendLimb(x,y,u,v,px,py,n,start,end){
            rod(x,y,u,v,n+2,ink);rod(u,v,px,py,n+2,ink);
            rod(x,y,u,v,n,start);rod(u,v,px,py,n,end);
        }
        if(seated) {
            // The chair by the coals, or the little folding canvas seat by the cot.
            const back=hipX-s*6;
            for(const d of [-6,6])a.r(hipX+d-1,31,3,6,ink).vl(hipX+d,32,4,'#895143');
            a.r(hipX-9,30,19,4,ink).r(hipX-8,31,17,2,'#9f5543').hl(hipX-8,31,17,gold);
            if(kind==='warm'){
                rod(back,30,back-s*3,19,5,ink);rod(back,30,back-s*3,19,3,'#558b81');
                a.hl(back-s*3-1,18,3,'#d8f3c3').r(hipX-8,30,17,2,'#70aa91');
            }
        }
        // The working knee touches ground during excavation. At the chair the
        // thigh takes the body's weight and the far foot tucks under the seat.
        for(const d of [1,-1]){
            const front=d===-1,hx=hipX+d*s;
            const tx=push?d*beat*5:kneel?(front?-6:7):seated?(front?9:3):d*2;
            const fx=22+s*round(tx*bend),fy=35+(front?1:0)-(push?round(2*max(0,d*lift)):0);
            const kx=push?round((hx+fx)/2)+s*(1+round(1.7*max(0,d*lift))):
                mixAt(hx,22+s*(seated?(front?5:4):kneel?(front?1:6):d*2),bend);
            const ky=mixAt(32,seated?30:kneel?(front?35:30):32,bend);
            const color=front?legs[1]:legs[2];
            bendLimb(hx,hipY,kx,ky,fx,fy-2,3,color,bare?skin[1]:color);
            a.hl(kx-1,ky-1,2,bare?skin[0]:legs[0]);
            if(L.botKind==='cargo')a.hl(kx-1,ky,2,legs[2]);
            const u=fx+(s<0?-3:-1);
            a.r(u-1,fy-2,7,4,ink).r(u,fy-1,5,2,shoe).hl(u,fy-1,2,shade(shoe,.3));
            if(L.shoeKind==='sandals')a.hl(u,fy-1,4,skin[0]).px(fx,fy-1,shoe);
            if(L.shoeKind==='sneakers')a.hl(u,fy,5,cream);
            if(L.shoeKind==='riding')a.r(fx-1,fy-3,3,3,shoe);
        }
        function arm(far,hx,hy){
            const x=chestX+s*(far?2:-2), y=chestY+1;
            const u=round((x+hx)/2)-s*(push?0:1),v=round((y+hy)/2)+(push?1:3);
            const bareArm=['tee','tank','football'].includes(L.topKind);
            const hue=cloth[far?2:1];
            bendLimb(x,y,u,v,hx,hy,2,L.topKind==='tank'?skin[0]:hue,bareArm?skin[1]:hue);
            a.hl(x-1,y-1,2,L.topKind==='tank'?skin[0]:cloth[0]);
            if(L.acc==='bracelets')a.hl(hx-s-1,hy+1,2,gold);
            a.r(hx-1,hy-1,3,3,ink).r(hx-1,hy-1,2,2,skin[0]).px(hx,hy,skin[1]);
        }
        let hx=handSide,hy=chestY+3,farX=chestX+s*5,farY=chestY+5;
        if(dig){
            hx=chestX+s*(5+round(2*(1-scoop)));
            hy=chestY+round(-2+5*scoop);
            farX=22+s*7;farY=32;
        } else if(seated){
            const warm=kind==='warm' ? .5+.5*beat : 0;
            hx=hipX+s*(9+round(3*warm));hy=chestY+4-round(5*warm);
            farX=hx+s*2;farY=hy-2;
        } else if(feeling){
            const twist=kind==='turn'?round(1.5*sin(t*PI*3)):0;
            hx=chestX+s*round(3+(kind==='ready'?3:8)*reach);
            hy=chestY+6-round((kind==='ready'?2:fixed?10:7)*reach)+twist;
            farX=chestX+s*round(4+reach*5);
            farY=chestY+5-round(reach*3);
        } else if(shading){
            // Cupped hands against the window, raised just past the brim.
            hx=skullX+s*round(2+reach*7);hy=chestY+5-round(11*reach);
            farX=hx+s*2; farY=hy+3;
        } else if(push){
            hx=32;hy=26;farX=31;farY=21;
        } else if(turn){
            const u=chestX+s*7, v=23-(L.tall?1:0);
            hx=u+s*round(4*lift);hy=v+round(4*beat);
            farX=u-s*round(4*lift);farY=v-round(4*beat);
            a.ell(u,v,6,6,ink).ell(u,v,5,5,gold).ell(u,v,3,3,'#5f3940')
             .line(hx,hy,farX,farY,gold).r(u-1,v-1,3,3,brass).px(u,v,cream);
        } else {
            const pick=kind==='sherd';
            const level=kneel?35:page?24:25;
            hx=chestX+s*round(3+7*reach-(page?5:pick?3:2)*raise);
            hy=mixAt(chestY+6,level,reach)-round((page?3:pick?11:8)*raise)+(t>1?round(beat):0);
            if(page){farX=hx+s*7;farY=hy-1;}
            else if(kind==='glass'||kind==='low') {
                // Bring the rim level with the eye, not the top of the hat.
                hy=mixAt(mixAt(chestY+6,level,reach),skullY+15,raise);
                hx=chestX+s*round(3+reach*7+raise);
            }
        }
        arm(true,farX,farY);
        if(L.acc==='scarf'||L.acc==='wrap') {
            const tip=chestX-s*12;
            rod(chestX,chestY,tip,chestY+round(2+beat),4,ink);
            rod(chestX,chestY,tip,chestY+round(2+beat),2,'#d14b32');
        }
        // Source each row from the actual selected shirt, including its trim,
        // top and accessory. The shoulders lead the hips during a push.
        for(let j=0;j<9;j++) {
            const x=mixAt(chestX,hipX,j/9),y=chestY-1+j;
            a.hl(x-w-1,y,2*w+2,ink).hl(x-w,y,2*w,cloth[1]);
            g.drawImage(src,16-w,16+min(j,7),2*w,1,x-w,y,2*w,1);
        }
        if(hem){
            const col=skirt?cloth:legs;
            for(let j=0;j<4;j++){
                const x=hipX+s*round(bend*j*.6);
                a.hl(x-w-2,hipY-1+j,2*w+4,ink).hl(x-w-1,hipY-1+j,2*w+2,j===3?col[2]:col[1]);
                if(L.stripes||L.botKind==='pleat')for(let k=-w;k<w;k+=3)a.px(x+k,hipY-1+j,col[2]);
            }
        }
        if(['satchel','backpack','journal'].includes(L.acc)){
            const pack=L.acc==='backpack', x=chestX-s*(pack?6:5),y=chestY+(pack?0:3);
            a.r(x-3,y,6,pack?9:6,ink).r(x-2,y+1,4,pack?7:4,pack?'#757345':'#b95937')
             .hl(x-2,y+1,4,gold).hl(x-2,y+3,4,ink).px(x,y+3,cream);
        }
        g.drawImage(src,0,0,32,17,skullX-16,skullY,32,17);
        if(dig) {
            // Four planted trowel strokes per second, aligned with Detector's impacts.
            const tx=hx+s*5,ty=round(26+scoop*10);
            rod(hx,hy,tx,ty,3,ink);
            a.line(hx,hy,tx,ty,gold).poly([[tx-3,ty-3],[tx+3,ty-3],[tx+s,ty+2]],ink)
             .hl(tx-2,ty-3,5,'#9cbbce').hl(tx-1,ty-2,3,'#daf3ec').px(tx,ty-1,cream);
            if(scoop<.42&&beat>0)a.hl(tx-1,ty-4,3,'#ba7c45').px(tx+s,ty-5,gold);
            if(beat>0&&t>.24) {
                const drift=(t*4)%1;
                for(let i=0;i<4;i++){
                    const x=22+s*round(10+i+drift*(8+i)),y=round(36-drift*(33+i*4)+drift*drift*56);
                    a.hl(x,y,2,i%2?cream:brass);
                }
            }
        } else if(page && reach>.4){
            const x=hx+(s<0?-9:0),y=hy-8;
            a.r(x-1,y-1,11,11,ink).r(x,y,9,9,cream).hl(x,y,9,'#fffcdf');
            if(kind==='photo'){
                a.r(x+1,y+1,7,6,'#42677c').r(x+2,y+3,2,4,'#d7a66f').r(x+5,y+2,2,5,'#ffdd9b');
            } else {
                for(let i=0;i<3;i++)a.hl(x+1,y+2+i*2,5-i,'#875343');
                a.r(x+6,y+5,2,3,'#b73530').px(x+6,y+5,gold);
                if(raise>.9)a.hl(x+1,y+2+2*(floor(t*2)%3),3,'#2d494e');
            }
        } else if(kind==='sherd' && raise>.25) {
            a.poly([[hx-3,hy-5],[hx+4,hy-6],[hx+3,hy-2],[hx,hy+1]],ink)
             .hl(hx-2,hy-5,5,'#dd8444').hl(hx-1,hy-4,4,'#ffe495').hl(hx,hy-3,2,'#228b9b');
        } else if((kind==='glass'||kind==='low')&&reach>.34){
            const u=hx+s*2,v=hy-4;
            rod(hx,hy,u,v,3,ink);a.line(hx,hy,u,v,brass);
            a.ell(u,v,5,5,ink).ell(u,v,4,4,gold).ell(u,v,3,3,'#1d5b72').ell(u+1,v+1,2,2,'#35868a')
             .hl(u-2,v-2,2,'#fff').px(u-2,v-1,'#aff8ee').px(u+2,v+1,'#aae0e2');
        }
        arm(false,hx,hy);
        if((feeling||shading)&&reach>.65){
            const fingers=shading?3:2;
            a.vl(hx+s,hy-fingers,fingers+1,ink).vl(hx,hy-fingers,fingers,skin[0]);
            if(kind==='turn'){
                // Keep the tip steady while the wrist rocks under the lip.
                a.line(hx+s,hy,hx+s*4,14,ink).line(hx,hy-1,hx+s*3,14,'#b5ccd2')
                 .hl(hx+s*3,14,2,cream);
            }
        }
        return c;
    }
    return {enter,examine,frame,work,winch,excavate,crawling};
})();
