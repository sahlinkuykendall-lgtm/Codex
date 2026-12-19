// The player leads. Only displacement accepted by the collision test moves
// the framing. Never anticipate a key, drift at rest, or ease across a cut.
const CairoMotion=(()=>{
    const {min,max,ceil,abs,hypot,round,sign,floor,exp}=Math;
    function reset(c){
        c.stride=null;c.speed=0;c.low=false;
    }
    function stop(c){
        reset(c);c.frame=null;
    }
    function distance(c,dx,dy,dt,speed){
        const v=c.stride;
        const restart=!v||v.room!==c.room||v.x!==c.x||v.y!==c.y;
        const reverse=!restart&&dx*v.dx+dy*v.dy<0;
        const start=restart?speed*.58:reverse?speed*.7:v.speed;
        // Integral of an exponential response. A tap is effective even on
        // the first frame. Switching from a run to a walk brakes in place.
        const tau=reverse ? .022 : speed<start ? .024 : speed>135 ? .056 : .043;
        const k=exp(-dt/tau);
        c.stride={dx,dy,room:c.room,speed:speed+(start-speed)*k};
        return speed*dt+(start-speed)*tau*(1-k);
    }
    function follow(c,x,y){
        const dx=c.x-x,dy=c.y-y,old=c.frame;
        if(Game.set.motion||c.room){c.frame=null;return;}
        const same=old&&old.x===x&&old.y===y;
        function lag(d,carry){
            // Compression is measured in world pixels, independent of the
            // refresh rate. The offset stays put on the axis at rest.
            if(!d)return carry;
            const aim=sign(d)*4;
            return aim+(carry-aim)*exp(-abs(d)/16);
        }
        c.frame={x:c.x,y:c.y,u:lag(dx,same?old.u:0),v:lag(dy,same?old.v:0)};
    }
    function camera(c){
        const f=c.frame;
        return !Game.set.motion&&f&&f.x===c.x&&f.y===c.y?
            [round(c.x-f.u),round(c.y-f.v)]:[round(c.x),round(c.y)];
    }
    // Walk around the last few pixels of a post or a corner. Test the
    // entire sidestep first, so a held key cannot carry us through a wall.
    function corner(c,dx,dy,solid){
        const ux=sign(dx),uy=sign(dy),reach=c.room?4:7;
        for(let d=1;d<=reach;d++)for(const s of [-1,1]){
            const u=uy*s,v=ux*s;
            if(solid(c,c.x+u*d+ux*3,c.y+v*d+uy*3))continue;
            let ok=true;
            for(let i=1;i<=d;i++){
                if(solid(c,c.x+u*i,c.y+v*i)||solid(c,c.x+u*d+ux,c.y+v*d+uy)){ok=false;break;}
            }
            if(ok){
                const q=min(d,abs(dx||dy)*.84);
                if(solid(c,c.x+q*u,c.y+q*v))continue;
                c.x+=q*u;c.y+=q*v;return;
            }
        }
    }
    function move(c,dt,solid){
        const k=Game.keys,dx=Number(!!k.right)-Number(!!k.left),dy=Number(!!k.down)-Number(!!k.up);
        const low=!!k.sneak&&!c.room,run=!low&&(!!k.run!==!!Game.set.run);
        if(!dx&&!dy){reset(c);c.low=low;return;}
        c.low=low;
        const speed=c.room?(run?135:87):low?64:run?172:101;
        const d=distance(c,dx,dy,dt,speed),n=max(1,ceil(d/2.25)),step=d/n/hypot(dx,dy);
        const x=c.x,y=c.y;
        for(let i=0;i<n;i++){
            const a=c.x,b=c.y;
            if(dx&&!solid(c,c.x+dx*step,c.y))c.x+=dx*step;
            if(dy&&!solid(c,c.x,c.y+dy*step))c.y+=dy*step;
            if(c.x===a&&c.y===b&&(!dx||!dy)&&!low)corner(c,dx*step,dy*step,solid);
        }
        const moved=hypot(c.x-x,c.y-y);
        const vertical=dy&&(!dx||abs(c.y-y)>.1);
        c.dir=vertical?(dy>0?DIR.down:DIR.up):(dx>0?DIR.right:DIR.left);
        if(moved<.00001){reset(c);c.low=low;return;}
        c.stride.x=c.x;c.stride.y=c.y;
        c.speed=run?2:1;
        c.anim+=moved/(low?2.9:run?4.4:3.52);
        const stepNo=floor(c.anim/6);
        if(stepNo>c.steps){c.steps=stepNo;CairoSound.foot(c,c.steps);}
        follow(c,x,y);
    }
    return {move,reset,stop,camera};
})();
