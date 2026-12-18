// The surface holds impressions, including where a rider dismounted. They
// are transient scenery. Story footprints and sand caches stay independent.
const GizaAtmosphere=(()=>{
    const {floor,round,abs,min,max,sin,cos,hypot}=Math;
    const marks=[], berms=[], lights=[], vents=[];
    const unit=k=>max(0,min(1,k));
    const still=()=>Game.set.motion===1;
    const grit='#54283b', sun='#fff4bc';
    let camp, previous, side, time, refresh, glass;
    function prepare(m){
        camp=m;marks.length=berms.length=lights.length=vents.length=0;
        previous=null;time=0;refresh=0;side=1;
        for(const e of m.ents){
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
            }
            refresh=0;
        }
        while(marks.length && time-marks[0].t>46)marks.shift();
        if(Game.map!==camp)return;
        const p=Game.player, mode=GizaTransit.riding()?2:GizaTransit.mounted()?1:0;
        if(!previous||previous.mode!==mode||hypot(p.x-previous.x,p.y-previous.y)>48){
            previous={x:p.x,y:p.y,mode};return;
        }
        const dx=p.x-previous.x,dy=p.y-previous.y,d=hypot(dx,dy);
        const interval=mode===2?8:mode===1?16:11;
        if(d<interval)return;
        const u=dx/d,v=dy/d;
        for(let dist=interval;dist<=d;dist+=interval){
            previous.x+=interval*u;previous.y+=interval*v;
            const x=previous.x-5*u,y=previous.y-5*v;
            const type=camp.camp.get(floor(x/TILE),floor(y/TILE));
            if(type!==T.SAND&&type!==T.GRAVEL&&type!==T.PATH&&type!==T.YARD)continue;
            side=-side;
            marks.push({x,y,u,v,side,mode,t:time,wear:0,soft:type===T.SAND||type===T.PATH});
            if(marks.length>128)marks.shift();
        }
    }
    function impression(a,p,x,y,age){
        const {u,v,side,mode}=p;
        if(mode===2){
            const axle=abs(v)>.5?10:4;
            for(const k of [-axle,axle]){
                const X=round(x+v*k),Y=round(y-u*k);
                a.line(X,Y,X+round(u*7),Y+round(v*7),grit)
                 .line(X+round(v),Y+round(u),X+round(v+u*2),Y+round(u+v*2),'#ac6743');
            }
            return;
        }
        x+=round(v*side*3);y-=round(u*side*3);
        if(mode===1){
            for(const k of [-4,3]){
                const X=x+round(k*u),Y=y+round(k*v);
                a.ell(X,Y,2,1,grit).hl(X-1,Y+2,3,sun).px(X-round(u),Y-round(v),'#efb373');
            }
        }else{
            a.line(x,y,x+round(u*2),y+round(v*2),grit)
             .line(x+round(v),y-round(u),x+round(u+v),y+round(v-u),grit)
             .px(x-round(u*2),y-round(v*2),grit).hl(x-1,y+2,2,sun);
        }
        if(age<.46&&!still()){
            const t=age/.46,dx=round(t*9*GizaWeather.direction());
            a.g.globalAlpha=(1-t)*.34;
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
        for(const p of marks){
            const x=round(p.x-cx),y=round(p.y-cy),age=time-p.t;
            if(x<-25||x>Game.VW+25||y<-25||y>Game.VH+25)continue;
            const depth=1-(age+p.wear)/(p.soft?46:19);
            if(depth<=0)continue;
            g.globalAlpha=depth*(p.mode===2?.29:p.soft?.64:.41);
            impression(a,p,x,y,age);
        }
        g.restore();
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
    return {prepare,step,ground,project,reflection,heat};
})();
