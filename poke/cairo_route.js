// A compact reverse search from the selected entrance. Cache the last few
// goals, then remove redundant turns while keeping clear of actual walls.
const CairoRoute=(()=>{
    const {min,max,abs,floor,ceil,hypot,round}=Math,A=CairoAtlas;
    const cell=16,W=A.width/cell,H=A.height/cell,N=W*H;
    const index=(x,y)=>floor(y/cell)*W+floor(x/cell);
    const point=k=>[(k%W+.5)*cell,(floor(k/W)+.5)*cell];
    const paths=new Map(),fields=new Map(),queue=new Int32Array(N);
    let base;
    function raster(){
        const data=new Int16Array(N);
        data.fill(-1,0,W);data.fill(-1,N-W,N);
        for(let j=0;j<H;j++)data[j*W]=data[j*W+W-1]=-1;
        for(const [x,y,w,h] of A.obstacles()){
            const a=max(0,ceil((x-5)/cell-.5)),b=min(W,floor((x+w+5)/cell-.5)+1);
            const low=max(0,ceil((y-5)/cell-.5)),high=min(H-1,floor((y+h+5)/cell-.5));
            for(let row=low;row<=high;row++)data.fill(-1,row*W+a,row*W+b);
        }
        return data;
    }
    function reachable(x,y,field){
        const origin=index(x,y);
        if(field[origin]>0)return origin;
        let best=-1,dist=Infinity;
        for(let r=1;r<=7;r++){
            for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++){
                if(abs(u)!==r&&abs(v)!==r)continue;
                const k=origin+u+v*W;
                if(!(field[k]>0))continue;
                const [xx,yy]=point(k),d=(xx-x)**2+(yy-y)**2;
                if(d<dist&&clear(x,y,xx,yy)){dist=d;best=k;}
            }
            if(best>=0)break;
        }
        return best;
    }
    function field(p){
        if(fields.has(p.id))return fields.get(p.id);
        if(!base)base=raster();
        const m=base.slice(),goal=index(p.x,p.y+22);
        let a=0,b=0;
        m[goal]=1;queue[b++]=goal;
        while(a<b){
            const k=queue[a++],n=m[k]+1;
            if(!m[k-1]){m[k-1]=n;queue[b++]=k-1;}
            if(!m[k+1]){m[k+1]=n;queue[b++]=k+1;}
            if(!m[k-W]){m[k-W]=n;queue[b++]=k-W;}
            if(!m[k+W]){m[k+W]=n;queue[b++]=k+W;}
        }
        if(fields.size>=4)fields.delete(fields.keys().next().value);
        fields.set(p.id,m);
        return m;
    }
    function clear(x,y,u,v){
        const dx=u-x,dy=v-y,x0=min(x,u),x1=max(x,u),y0=min(y,v),y1=max(y,v);
        const rects=A.obstacles();
        for(let i=0;i<rects.length;i++){
            const b=rects[i],l=b[0],t=b[1],r=l+b[2],d=t+b[3];
            if(l>x1||t>y1||r<=x0||d<=y0)continue;
            if(!dx||!dy)return false;
            const near=max((dx>0?l-x:r-x)/dx,(dy>0?t-y:d-y)/dy);
            const far=min((dx>0?r-x:l-x)/dx,(dy>0?d-y:t-y)/dy);
            if(near<=far)return false;
        }
        return true;
    }
    function line(c,p){
        const x=c.x,y=c.y,ex=p.x,ey=p.y+22;
        const old=paths.get(p.id);
        if(old){
            if(x===old[0][0]&&y===old[0][1])return old;
            if(abs(x-old[0][0])+abs(y-old[0][1])<46){
                const [u,v]=old[1];
                if(old.length>2&&hypot(x-u,y-v)<32&&clear(x,y,...old[2]))old.splice(1,1);
                if(clear(x,y,...old[1])&&hypot(x-old.anchor[0],y-old.anchor[1])<96){
                    old[0]=[x,y];return old;
                }
            }
        }
        const points=[[x,y]],end=[ex,ey];
        if(!clear(x,y,ex,ey)){
            const m=field(p);
            let k=reachable(x,y,m),prev=0;
            const corners=[];
            if(k>=0)corners.push(point(k));
            while(k>=0&&m[k]>1){
                const n=m[k]-1;
                const delta=prev&&m[k+prev]===n?prev:m[k-1]===n?-1:m[k+1]===n?1:m[k-W]===n?-W:W;
                if(prev&&prev!==delta)corners.push(point(k));
                k+=delta;prev=delta;
            }
            if(k>=0)corners.push(point(k));
            // Keep the furthest corner visible from each successive waypoint.
            for(let i=0;i<corners.length;){
                const a=points[points.length-1];
                if(clear(...a,...end))break;
                let j=corners.length-1;
                while(j>i&&!clear(...a,...corners[j]))j--;
                points.push(corners[j]);i=j+1;
            }
        }
        points.push(end);points.anchor=[x,y];paths.set(p.id,points);
        return points;
    }
    const length=points=>points.slice(1).reduce((d,p,i)=>d+hypot(p[0]-points[i][0],p[1]-points[i][1]),0);
    function nearest(c){
        // Only compute a route if the straight-line lower bound can win.
        let rank,distance=Infinity;
        const estimate=p=>hypot(p.x-c.x,p.y+22-c.y);
        for(const s of A.stops.slice().sort((p,q)=>estimate(p)-estimate(q))){
            if(estimate(s)>distance)break;
            const cost=length(line(c,s));
            if(cost<distance){distance=cost;rank=s;}
        }
        return rank;
    }
    function target(c){return A.stops.find(p=>p.id===c.taxiPin)||CairoCorners.target(c)||c.target();}
    function trail(g,c,cx,cy){
        if(c.dialog||c.show||Game.set.streetGuide===1)return;
        const a=pa(g),p=target(c),route=line(c,p),color=p.taxi?'#8df4ec':'#ffe497';
        // A few brass studs show just the next turn. Never move the camera.
        let used=0,step=37;
        for(let i=1;i<route.length&&used<160;i++){
            const [x,y]=route[i-1],dx=route[i][0]-x,dy=route[i][1]-y,d=hypot(dx,dy);
            while(step<used+d-9&&step<160){
                const u=round(x-cx+(step-used)*dx/d),v=round(y-cy+(step-used)*dy/d);
                a.ell(u,v,3,2,'#342c38a0').hl(u-2,v,5,color).hl(u-1,v-1,3,color);
                step+=23;
            }
            used+=d;
            step=max(step,used+4);
        }
    }
    return {field,line,length,clear,nearest,target,trail};
})();
