// Free movement in the Giza opening. Position and facing remain authoritative.
// Never carry velocity into a new room, a choice, a save or an idle frame.
const GizaMovement = (() => {
    const {abs,min,max,hypot,ceil} = Math;
    let push;
    function clear(){push=null;}
    function travel(p,vx,vy,dt,speed){
        const prev=push;
        const start=!prev || prev.map!==Game.map || prev.x!==p.x || prev.y!==p.y ||
            Game.time-prev.time>dt+.00001;
        const turn=!start && vx*prev.vx+vy*prev.vy<0;
        if(start || turn || prev.speed!==speed){
            const initial=speed<=66 ? speed : start ? speed*.6 : turn ? speed*.72 : min(prev.speed,speed);
            push={map:Game.map,initial,speed,elapsed:0,rise:turn ? .064 : speed>120 ? .13 : .09};
        }
        const a=push;
        a.time=Game.time;a.vx=vx;a.vy=vy;
        // Integrate ease-out rather than sampling the end of the frame.
        // Identical distances at 30, 60 and 120 Hz, including a tap.
        const left=max(0,1-a.elapsed/a.rise);
        a.elapsed+=dt;
        const next=max(0,1-a.elapsed/a.rise);
        return speed*dt-(speed-a.initial)*a.rise*(left**3-next**3)/3;
    }
    function walk(p,vx,vy,dt,speed){
        const x=p.x,y=p.y,d=travel(p,vx,vy,dt,speed);
        // Resolve each axis separately and the same way on long frames.
        // Check for a gap along the unblocked axis again after each step.
        const n=max(1,ceil(d/2.6)),unit=d/(hypot(vx,vy)*n);
        const dx=vx*unit,dy=vy*unit;
        for(let i=0;i<n;i++){
            if(dx&&!Game.solidAt(p.x+dx,p.y))p.x+=dx;
            if(dy&&!Game.solidAt(p.x,p.y+dy))p.y+=dy;
        }
        push.x=p.x;push.y=p.y;
        const ax=abs(p.x-x),ay=abs(p.y-y);
        if(!ax&&!ay){clear();return 0;}
        if(vx&&vy){
            if(!ax)p.dir=vy>0?DIR.down:DIR.up;
            if(!ay)p.dir=vx>0?DIR.right:DIR.left;
        }
        return hypot(ax,ay);
    }
    return {clear,walk};
})();
