// The surface holds impressions, including where a rider dismounted. They
// are transient scenery. Story footprints and sand caches stay independent.
const GizaAtmosphere=(()=>{
    const {floor,round,abs,min,max,sin,cos,hypot}=Math;
    const marks=[], berms=[], lights=[], vents=[], vehicles=[], beams=[];
    const unit=k=>max(0,min(1,k));
    const still=()=>Game.set.motion===1;
    const grit='#54283b', sun='#fff4bc';
    let camp, previous, side, time, refresh, glass;
    function prepare(m){
        camp=m;marks.length=berms.length=lights.length=vents.length=vehicles.length=beams.length=0;
        previous=null;time=0;refresh=0;side=1;
        for(const e of m.ents){
            if(e.route)vehicles.push({r:e.route,x:e.route.x,y:e.route.y,prints:[],travel:0,drive:0});
            if(e.light && !e.person && !e.route && e.light.r>=40){
                lights.push({e,mains:/^(ow_pathlamp|d_worklamp|fl_ministry_post|fl_trailer)/.test(e.id)});
            }
            if(e.id==='generator')vents.push({x:e.x+47,y:e.y-10,engine:true});
            if(e.id==='rest_brazier')vents.push({x:e.x+16,y:e.y-5});
            if(/^(tent_bldg|c1m_mess|dorm_bldg|foreman_bldg|d_gearstor|fl_digshed|fl_toolshed|fl_trailer|fl_ministry_post|fl_guard_booth|d_truck[12]|ow_shelter)$/.test(e.id)){
                for(const sign of [-1,1]){
                    const x=e.x+(sign===1?e.w:0), y=e.y+e.d;
                    berms.push({e,x,y,sign,depth:.14+hash2(x,y)*.2,shape:berm(x,y)});
                }
            }
        }
    }
    // Keep a short, independent trail for each vehicle. Boarding a shuttle
    // halfway across camp can move it instantly and must never draw a line
    // across that distance. Only loose road surfaces take an impression.
    function tyres(v,dt){
        const r=v.r, dx=r.x-v.x, dy=r.y-v.y, d=hypot(dx,dy);
        const target=r.wait>0?0:1;
        v.drive+= (target-v.drive)*min(1,dt*7);
        if(d>48||(dx!==0&&dy!==0)){v.x=r.x;v.y=r.y;return;}
        if(d<9)return;
        const u=dx/d,w=dy/d;
        for(let k=9;k<=d;k+=9){
            v.x+=9*u;v.y+=9*w;v.travel+=9;
            const x=v.x-16*u,y=v.y-16*w-3;
            const type=camp.camp.get(floor(x/TILE),floor(y/TILE));
            if(type!==T.PATH&&type!==T.GRAVEL&&type!==T.YARD&&type!==T.SAND)continue;
            v.prints.push({x,y,u,v:w,t:time,dist:v.travel,wear:0});
            if(v.prints.length>64)v.prints.shift();
        }
    }
    // Banks accumulate along the lee wall. Keep the drift on the ground
    // behind doors, under shadows and away from the interactive entrance.
    function berm(x,y){
        const [c,g]=mk(63,20),a=pa(g),R=rng('windward '+x+' '+y);
        for(let j=0;j<3;j++){
            const u=3+round(R()*16),v=8+j*3,s=28+round(R()*16);
            a.poly([[u,v],[u+10,v-6],[u+s,v+1],[u+14,v+3]],'#c9814c')
             .poly([[u,v],[u+10,v-6],[u+s,v+1],[u+9,v]],'#f1bd78')
             .line(u+9,v-6,u+s-2,v,'#ffe09a')
             .hl(u+4,v+1,9,'#e5a062').hl(u+s-4,v+3,7,'#e8995c');
            for(let i=0;i<8;i++)a.px(u+R()*s,v+R()*5,i%2?'#b7794b':'#ffe49d');
        }
        return c;
    }
    function step(dt){
        if(!camp)return;
        time+=dt;
        if(Game.map!==camp)previous=null;
        else for(const vehicle of vehicles)tyres(vehicle,dt);
        // Sample the front at the ground, even after the walker has left.
        // Use the same world-space shelter model that slows the player.
        refresh+=dt;
        if(refresh>=.16){
            const dir=GizaWeather.direction();
            if(Game.map===camp){
                for(const b of berms){
                    const wind=GizaWeather.at(b.x+b.sign*65,b.y+25);
                    b.depth=unit(b.depth+refresh*wind*(b.sign===dir?.09:-.045));
                }
                for(const p of marks)p.wear+=refresh*GizaWeather.at(p.x,p.y)*11;
                for(const v of vehicles)for(const p of v.prints)p.wear+=refresh*GizaWeather.at(p.x,p.y)*5;
            }
            refresh=0;
        }
        while(marks.length && time-marks[0].t>46)marks.shift();
        for(const v of vehicles)while(v.prints.length && time-v.prints[0].t>12)v.prints.shift();
        if(Game.map!==camp)return;
        if(GizaTransit.riding()){previous=null;return;}
        const p=Game.player, mode=GizaTransit.mounted()?1:0;
        if(!previous||previous.mode!==mode||hypot(p.x-previous.x,p.y-previous.y)>20){
            previous={x:p.x,y:p.y,mode,next:9};return;
        }
        const dx=p.x-previous.x,dy=p.y-previous.y,d=hypot(dx,dy);
        previous.x=p.x;previous.y=p.y;
        // Match the distance clock for the footfall sound and animation.
        // Integrate the actual path so turning never cuts across the corner.
        if(d<.01){previous.next=9;return;}
        previous.next-=d;
        if(previous.next>0)return;
        const u=dx/d,v=dy/d,x=p.x+u*previous.next,y=p.y+v*previous.next;
        previous.next+=mode?43:26;
        side=-side;
        const type=camp.camp.get(floor(x/TILE),floor(y/TILE));
        if(type!==T.SAND&&type!==T.GRAVEL&&type!==T.PATH&&type!==T.YARD)return;
        marks.push({x,y,u,v,side,mode,t:time,wear:0,soft:type===T.SAND||type===T.PATH});
        if(marks.length>128)marks.shift();
    }
    function impression(a,p,x,y,age){
        const {u,v,side,mode}=p;
        x+=round(v*side*3);y-=round(u*side*3);
        if(mode===1){
            for(const k of [-4,3]){
                const X=x+round(k*u),Y=y+round(k*v);
                a.ell(X,Y,2,1,grit).hl(X-1,Y+2,3,sun).px(X-round(u),Y-round(v),'#efb373');
            }
        }else{
            // Preserve the toe after the raised lip and heel have blown in.
            const alpha=a.g.globalAlpha;
            a.line(x,y,x+round(u*2),y+round(v*2),grit)
             .line(x+round(v),y-round(u),x+round(u+v),y+round(v-u),grit)
             .px(x-round(u*2),y-round(v*2),grit);
            a.g.globalAlpha=alpha*unit(1-(age+p.wear)/12);
            a.hl(x-1,y+2,2,sun).px(x-round(2*u)-1,y-round(2*v)+1,'#edb773');
        }
        if(age<.46&&!still()){
            const t=age/.46,wind=GizaWeather.at(p.x,p.y);
            const dx=round(t*(5+wind*15)*GizaWeather.direction()-u*t*4);
            a.g.globalAlpha=(1-t)*(mode?.35:GizaNight.quiet()?.09:.24);
            a.ell(x+dx,y-round(t*6),2+floor(t*5)+mode,1+floor(t*2),sun)
             .px(x+dx+5,y-round(t*8),sun).hl(x+dx-6,y-round(t*4),2,'#fff9db');
        }
    }
    function ground(g,m,cx,cy){
        if(camp!==m)return;
        const a=pa(g);
        g.save();
        for(const b of berms){
            const x=b.x-cx,y=b.y-cy;
            if(b.e.gone||x<-58||x>Game.VW+58||y<-12||y>Game.VH+20)continue;
            g.save();g.translate(x,y);g.scale(b.sign,1);
            const w=round(30+b.depth*32),h=round(10+b.depth*10);
            g.globalAlpha=.48+b.depth*.45;
            g.drawImage(b.shape,-10,-h+7,w,h);g.restore();
        }
        for(const car of vehicles)for(const p of car.prints){
            const x=round(p.x-cx), y=round(p.y-cy);
            if(x< -15||y< -15||x>Game.VW+15||y>Game.VH+15)continue;
            const fade=unit(1-(time-p.t+p.wear)/12)*unit(2-(car.travel-p.dist)/280);
            if(fade<=0)continue;
            const {u,v}=p,axle=u?5:11;
            for(const k of [-axle,axle]){
                const X=x+v*k,Y=y-u*k;
                g.globalAlpha=fade*.25;
                a.line(X,Y,X+u*8,Y+v*8,grit)
                 .line(X+v,Y-u,X+v+u*3,Y-u+v*3,'#73373a');
                g.globalAlpha=fade*.2;
                a.line(X-v,Y+u,X-v+u*4,Y+u+v*4,sun);
                const rise=(time-p.t)*2.2;
                if(!still()&&rise<1){
                    // Travel with the breeze once thrown clear of the wheel.
                    const gust=GizaWeather.direction()*rise*9;
                    const size=2+round(5*rise);
                    g.globalAlpha=.25*(1-rise);
                    a.ell(X+round(gust+rise*v*k*.5),Y-round(rise*(6+u*k)),size,1+round(rise*3),'#ffd995');
                }
            }
        }
        for(const p of marks){
            const x=round(p.x-cx),y=round(p.y-cy),age=time-p.t;
            if(x<-25||x>Game.VW+25||y<-25||y>Game.VH+25)continue;
            const depth=1-(age+p.wear)/(p.soft?46:19);
            if(depth<=0)continue;
            g.globalAlpha=depth*(p.soft?.64:.41);
            impression(a,p,x,y,age);
        }
        g.restore();
        aimLights(cx,cy);
    }
    // Blend nearby sources instead of selecting the closest one. A
    // walker crossing between lamps never flips their shadow in one frame.
    function project(g,e,mask,x,y,sole,night,outage){
        let u=0,v=0,strength=0;
        for(const l of lights){
            const lamp=l.e;
            if(lamp.gone||!lamp.light||outage&&l.mains)continue;
            const dx=e.x-lamp.x-lamp.w*.5-lamp.light.x,dy=e.y-lamp.y-lamp.d;
            const r=min(lamp.light.r*1.36,120);
            if(abs(dx)>r||abs(dy)>r)continue;
            const d=hypot(dx,dy),w=unit(1-d/r)**2;
            u+=w*dx;v+=w*dy;strength+=w;
        }
        for(const b of beams){
            const dx=e.x-b.x,dy=e.y-b.y;
            const reach=dx*b.u+dy*b.v;
            if(reach<0||reach>b.range)continue;
            const cross=abs(dx*b.v-dy*b.u);
            const w=.54*b.power*unit(1-reach/b.range)*unit(1-cross/(16+reach*.27));
            u+=w*(dx+24*b.u);v+=w*(dy+24*b.v);strength+=w;
        }
        if(strength<.001)return false;
        const f=night*unit(strength*4),scale=f*1.65/max(strength*50,hypot(u,v));
        const sx=.42*(1-f)+u*scale,sy=.24*(1-f)+v*scale*.58;
        g.save();g.transform(1,0,-sx,-sy,x,y);
        g.globalAlpha=.32+f*.11;
        g.drawImage(mask,0,-sole);g.restore();
        return true;
    }
    // A bright line in the water breaks into lateral strips as wind picks up.
    function reflection(g,cx,cy,night){
        const x=260-cx,y=435-cy;
        if(x<-100||y<-125||x>Game.VW+100||y>Game.VH+65||night<.06)return;
        const a=pa(g),wind=GizaWeather.at(260,435),t=still()?0:Game.time*1.6;
        g.save();
        g.globalCompositeOperation='screen';
        for(let i=0;i<26;i++){
            const j=i-12,w=round(Math.sqrt(169-j*j));
            const u=x+round((sin(i*1.73+t)+.75*cos(i*.91-t))*(1+i*.086+wind*4));
            g.globalAlpha=night*(.72+.18*cos(i*3+t))*(1-.85*wind);
            a.hl(u-w,y+j,w*2+1,i>19?'#ffdeaf':'#fff9dd');
            if(i%3===2)a.hl(u-w-7,y+j,5,'#a5defa');
            g.globalAlpha*=.16;
            a.hl(u-w-9,y+j,w*2+21,'#97dafa');
        }
        for(let i=0;i<60;i++){
            const q=t+hash2(i,7)*6.28,w=round(hash2(i,3)*11);
            const u=x+round((hash2(i,4)-.5)*(52+i*.75)+4*cos(q));
            const v=y-23+round(hash2(i,2)*126+sin(q));
            g.globalAlpha=night*(.26+.2*cos(q))*(1-.6*wind);
            a.hl(u-w,v,2*w+1,'#bdeaff');
            if(i%3===0)a.hl(u-2,v,4,'#fffed5');
        }
        g.restore();
    }
    // A tiny double buffer displaces only the air above the hot pipe or
    // the coals. No pixel readback and no distortion of the interface.
    function heat(g,m,cx,cy){
        if(still()||m!==camp)return;
        const t=Game.time;
        for(const h of vents){
            const x=h.x-cx,y=h.y-cy;
            if(x<-17||x>=Game.VW+17||y<0||y>Game.VH+45||h.engine&&sflag('night_blackout'))continue;
            if(!glass)glass=mk(36,44);
            const [tile,ctx]=glass;
            ctx.clearRect(0,0,36,44);
            ctx.drawImage(g.canvas,x-18,y-44,36,44,0,0,36,44);
            g.save();
            for(let i=0;i<20;i++){
                const q=t*5-i*.43;
                const u=round(sin(q)*1.4+sin(t*2+i*.91));
                if(!u)continue;
                const w=(h.engine?4:9)+floor((20-i)*.28);
                g.globalAlpha=.42*sin(i*.153);
                g.drawImage(tile,18-w,2*i,w*2,2,x-w+u,y-44+i*2,w*2,2);
            }
            g.restore();
        }
    }
    // One pair of dipped beams, not a detection cone. The ground, walkers
    // and roadside clutter all receive the same light before the night tint.
    // Paint a soft lamp once. Keeping the falloff off the game canvas also
    // keeps the cost independent of how many grains of sand the light hits.
    let dipped;
    function lens(){
        if(dipped)return dipped;
        const [c,g]=mk(144,72);
        for(let x=0;x<144;x+=2){
            const f=x/144,w=5+30*f;
            const stripe=g.createLinearGradient(0,36-w,0,36+w);
            stripe.addColorStop(0,'#ffbc5700');
            stripe.addColorStop(.28,'#ffce7866');
            stripe.addColorStop(.50,'#fff4bf');
            stripe.addColorStop(.72,'#ffce7866');
            stripe.addColorStop(1,'#ffbc5700');
            g.fillStyle=stripe;
            g.globalAlpha=(1-f*f)*(1-.48*f);
            g.fillRect(x,0,2,72);
        }
        return dipped=c;
    }
    function aimLights(cx,cy){
        beams.length=0;
        for(const car of vehicles){
            const r=car.r;
            if(r.e.gone || abs(r.x-cx-Game.VW/2)>Game.VW/2+190 ||
               abs(r.y-cy-Game.VH/2)>Game.VH/2+190)continue;
            const v=r.vertical||0,u=v?0:r.sign;
            const x=round(r.x)+28*u, y=round(r.y)-(v<0?36:v>0?10:13);
            const dust=GizaWeather.at(x,y), drive=car.drive;
            let range=(v?104:142)*(.61+.39*drive)*(1-.49*dust);
            // A parked shuttle at the end of a lane may face the fence.
            for(let d=10;d<range;d+=8){
                if(World.blocked(camp,x+d*u-2,y+d*v-2,4,4)){
                    range=min(range,d+14); break;
                }
            }
            beams.push({x,y,u,v,range,drive,power:(.52+.41*drive)*(1-.25*dust)});
        }
    }
    function headlights(g,m,cx,cy,night,pool){
        if(m!==camp||!beams.length)return;
        g.save();
        for(const b of beams){
            const {u,v,power,drive}=b,x=b.x-cx,y=b.y-cy;
            const reach=round(b.range);
            g.save();
            g.transform(u,v,-v,u,x,y);
            // Mirror the verge-side lens. The second lamp sits farther
            // back in the side view and the two pools converge in the dirt.
            for(const k of [-1,1]){
                g.save();
                g.translate(0,v?k*11:u*3+k*4);
                g.transform(1,k*(v?.047:.015)+(u?.038*u:0),0,v?1.12:.75,0,0);
                g.globalAlpha=night*power*(v?.76:.53);
                g.drawImage(lens(),0,-36,reach,72);
                g.restore();
            }
            g.restore();
            if(v<=0)for(const k of (v?[-11,11]:[0])){
                const X=x-56*u+k,Y=y+(v?24:0);
                pool(g,X,Y,17,10,'#ff471b',night*(.78-.34*drive));
                pool(g,X-6*u,Y+9,22,8,'#f52f16',night*(.36-.17*drive));
            }
        }
        g.restore();
    }
    return {prepare,step,ground,project,reflection,heat,headlights};
})();
