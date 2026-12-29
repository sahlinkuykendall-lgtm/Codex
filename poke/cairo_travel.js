// Joe follows the streets. A pickup at the rank, or the closest avenue when
// phoned, connects to a curb in front of the selected address.
const CairoTravel=(()=>{
    const {min,max,abs,hypot,round,sign}=Math;
    const A=CairoAtlas;
    const length=path=>path.slice(1).reduce((n,p,i)=>n+abs(p[0]-path[i][0])+abs(p[1]-path[i][1]),0);
    const duration=path=>max(3.1,min(13,1.9+length(path)/620));
    const closest=(values,value)=>values.reduce((a,b)=>abs(a-value)<=abs(b-value)?a:b);
    const columns=A.xs.slice(1,-1),rows=A.ys.slice(1,-1);
    function path(c,p){
        const x=max(60,min(A.width-60,c.x)),y=max(60,min(A.height-60,c.y));
        const ex=p.x,ey=p.curb??(p.y+110);
        const x0=closest(columns,x),y0=closest(x>A.left&&x<A.right?A.bridges:rows,y);
        const vertical=abs(x-x0)<abs(y-y0);
        const start=vertical?[x0,y]:[x,y0],end=[ex,ey];
        const crossing=(start[0]<A.left&&ex>A.right)||(start[0]>A.right&&ex<A.left);
        const paths=[];
        if(start[1]===ey&&!crossing)paths.push([start,end]);
        if(!crossing){
            for(const u of (vertical?[x0]:columns.filter(v=>(v<A.left)===(ex<A.left))))
                paths.push([start,[u,start[1]],[u,ey],end]);
        }else{
            const bank=start[0]<A.left?2760:3960;
            for(const v of A.bridges){
                const u=vertical?x0:bank;
                const to=closest(columns,ex);
                paths.push([start,[u,start[1]],[u,v],[to,v],[to,ey],end]);
            }
        }
        const route=paths.reduce((a,b)=>length(a)<=length(b)?a:b);
        return route.filter(([x,y],i)=>!i||x!==route[i-1][0]||y!==route[i-1][1]);
    }
    function start(c,p){
        const points=path(c,p),dist=length(points);
        return {points,dist,minutes:4+round(dist/430),t:0,duration:duration(points),from:c.here().name,to:p.name,
            x:points[0][0],y:points[0][1]};
    }
    function position(trip){
        // Smooth start and stop, and short curved turns through junctions.
        const {points:p,dist}=trip,f=min(1,trip.t/trip.duration),ramp=.13;
        const ease=u=>u<ramp?u*u/(2*ramp):u-ramp/2;
        const q=f<.5?ease(f)/(1-ramp):1-ease(1-f)/(1-ramp);
        function sample(distance){
            let remaining=max(0,min(dist,distance));
            for(let i=1;i<p.length;i++){
                const [a,b]=p[i-1],dx=p[i][0]-a,dy=p[i][1]-b,seg=abs(dx)+abs(dy);
                if(remaining<=seg)return [a+remaining*sign(dx),b+remaining*sign(dy)];
                remaining-=seg;
            }
            return p[p.length-1];
        }
        const s=q*dist,at=sample(s),front=sample(s+27),rear=sample(s-27);
        const dx=front[0]-rear[0],dy=front[1]-rear[1],v=abs(dy)>abs(dx),dir=sign(v?dy:dx)||1;
        const mag=hypot(dx,dy)||1;
        trip.x=round((at[0]*2+front[0]+rear[0])/4-18*dy/mag);
        trip.y=round((at[1]*2+front[1]+rear[1])/4+18*dx/mag);
        return {x:trip.x,y:trip.y,vertical:v,dir,q};
    }
    function draw(g,c,hour,paint){
        const w=Game.VW,h=Game.VH,trip=c.trip,pose=position(trip);
        const zoom=Math.min(2,Math.max(1,960/w));
        const vw=round(w*zoom),vh=round(h*zoom);
        // Paint the wider view directly. Copying a full offscreen canvas
        // every frame stalls the ride in software-rendered browsers.
        g.save();
        try{
            g.imageSmoothingEnabled=false;g.scale(w/vw,h/vh);
            Game.VW=vw;Game.VH=vh;
            paint(g,c,hour,pose);
        }finally{Game.VW=w;Game.VH=h;g.restore();}
        Director.taxi(g,c);
        const a=pa(g),text=GizaArrival.label;
        a.r(0,0,w,25,'#091328f5').hl(0,24,w,'#886345').r(0,h-26,w,26,'#091328f5');
        text(g,trip.from+'    →    '+trip.to,12,6,'#ffd389','left',w-103);
        text(g,trip.minutes+' min',w-12,6,'#9be5d1','right',77);
        a.r(0,h-27,w,3,'#425571').r(0,h-27,round(w*pose.q),3,'#ffd389');
        text(g,CairoAtlas.districtAt(pose.x,pose.y).name,12,h-19,'#fff1d0','left',w-144);
        text(g,'ENTER   Arrive',w-12,h-19,'#9be5d1','right');
    }
    return {start,path,duration,position,draw};
})();
