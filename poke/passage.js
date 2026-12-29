// Weather, impressions, and the focal plane are presentation only. The dig's
// existing story wind owns shelter, discovery timing and walking speed.
const Passage=(()=>{
    const {round:R,floor:F,ceil,min,max,sin,cos,hypot,abs}=Math;
    const clamp=x=>min(1,max(0,x)),wrap=(x,n)=>((x%n)+n)%n;
    const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
    const level=()=>[0,.52,1][DepthFX.level()];
    const outside=c=>c===Game?!!c.map?.outdoor:!c.room&&!(c.ch===14&&c.f?.descended);
    const isGiza=c=>c===Game&&c.player.bg==='archaeologist';
    const atSea=c=>c===Game?c.player.bg==='journalist':!c.ch||c.ch===4;
    const actor=c=>c===Game?c.player:c;
    const id=c=>c===Game?c.map:c;
    const local=c=>c===Game?(c.story?.clock??700):c.time||0;
    const frames=new WeakMap();
    function frame(c){
        const key=id(c);
        let v=frames.get(key);
        if(!v||v.ch!==c.ch||c===Game&&v.owner!==c.story){
            v={age:0,owner:c.story,ch:c.ch,trail:[],wetFeet:0,last:null,spacing:0,side:-1,cars:new Map(),rut:[],screen:null};
            frames.set(key,v);
        }
        return v;
    }
    function sky(c){
        const sea=atSea(c),m=Game.set.weather||0,night=(c===Game?c.hour:local(c)/60)%24;
        const seed=c===Game?({archaeologist:5,inspector:3,fixer:1,journalist:6}[c.player.bg]||1):c.ch|| (c===Alex.current?9:2);
        const t=Game.set.motion?0:frame(c).age;
        // Front, wet road, then an interval of clear sky. Each district has
        // its own phase. Only a walking clock can advance a shower.
        const z=wrap(t+seed*27+F(local(c)/1440)*11,203);
        const wave=(a,b,l)=>ease((z-a)/l)*ease((b-z)/l);
        const natural=m===0,front=m===2;
        const dig=isGiza(c);
        const wind=dig&&outside(c)?GizaWeather.storm():0;
        let cover=front?.9:natural?wave(20,122,28)*.82:0;
        let force=front?.91:natural?wave(38,93,16)*(.76+sin(t*.27)*.09):0;
        if(dig){force=max(wind,front?.76:0);cover=max(wind*.9,front?.75:0);}
        const dark=night<5.6||night>18.7||c.ch===14;
        if(c.ch===14)force=cover=0;
        const wet=sea?(front?1:natural?wave(39,153,24):0):0;
        return {t,rain:sea?force:0,sand:sea?0:force,wet,cover,dark,gust:sin(.34*t+seed)*.36+.64,wind};
    }
    function fade(c){
        const w=sky(c);
        if(typeof Sunlight!=='undefined')Sunlight.tone(c,outside(c)?w.cover:0);
    }
    function valid(c,x,y){
        if(c===Game){
            const v=c.map.camp?.get(F(x/32),F(y/32));
            return !SOLID_TILE[v]&&v!==T.RAIL;
        }
        if(c.ch)return y>222&&!(y>1100&&y<1250);
        if(c===Alex.current)return y>251&&abs(y-798)>29;
        return x<CairoAtlas.left||x>CairoAtlas.right||CairoAtlas.bridges.some(b=>abs(y-b)<45);
    }
    function clay(c,x,y){
        if(c===Game){
            const k=c.map.camp?.get(F(x/32),F(y/32));
            return [T.SAND,T.PATH,T.DIG,T.GRAVEL,T.YARD,T.BEACH,T.FIELD].includes(k);
        }
        return !!c.ch&&valid(c,x,y)&&![14].includes(c.ch);
    }
    function step(c,dt){
        const v=frame(c);
        if(!outside(c)||!level()||dt<=0||Game.fade||!StageInput.onFoot()){
            v.last=null;return;
        }
        v.age+=min(.16,dt);
        const s=sky(c),p=actor(c);
        // Giza already lays hoof, shoe and tyre prints in the dig's simulation.
        if(isGiza(c))return;
        const pen=v.last;
        v.last={x:p.x,y:p.y};
        if(!pen)return;
        for(const f of v.trail)f.wear+=dt*(1+3*s.rain+5*s.sand);
        while(v.trail.length&&v.trail[0].wear>=v.trail[0].life)v.trail.shift();
        const dx=p.x-pen.x,dy=p.y-pen.y,d=hypot(dx,dy);
        if(d<.02)return;
        if(d>26){v.spacing=0;v.wetFeet=0;return;}
        const u=dx/d,j=dy/d;
        v.spacing+=d;
        while(v.spacing>=10){
            v.spacing-=10;
            const x=p.x-u*v.spacing,y=p.y-j*v.spacing;
            const dry=clay(c,x,y),mud=valid(c,x,y)&&s.wet>.18;
            if(mud)v.wetFeet=7;
            if(!dry&&v.wetFeet===0)continue;
            const side=v.side*2.2;
            v.trail.push({x:R(x-j*side),y:R(y+u*side),u,j,wear:0,born:v.age,life:dry?31:8,mud,
                opacity:dry?.5:.36*v.wetFeet/7});
            v.side=-v.side;
            if(v.wetFeet)v.wetFeet--;
            if(v.trail.length>47)v.trail.shift();
        }
    }
    function ring(a,x,y,f){
        const n=R(2+f*6);
        a.hl(x-n,y,3,'#d8f9ff98').hl(x+n-3,y,3,'#e1f3ff88')
           .hl(x-2,y-1,n-1,'#c4eafa68').hl(x-n+2,y+1,n,'#32436073');
    }
    function pool(g,a,x,y,w,t,light,k){
        const r=R((17+18*k)*w.wet);
        if(r<6)return;
        const tint=light?'#fec77a':'#90ddff';
        const X=x+R(k*r-6),z=t*.75+k*44;
        a.ell(x,y,r,3,'#293d605e').ell(x-6,y-1,r-6,3,'#82c3d458')
         .ell(X,y+3,r*.55,2,'#43598071').hl(x-r+5,y+2,r+3,'#d2eaf975').hl(x+2,y-3,r-3,'#273f5b53');
        for(let j=-3;j<=3;j++){
            const u=X-5+R(3*sin(z*2+j*3));
            a.hl(u,y+j,3+F(k*5+2*sin(j+z)),tint+(j%2?'98':'6b'));
        }
        const f=wrap(z*1.6,1);
        if(w.rain>.05&&f<.73)ring(a,x-6,y,f);
    }
    function ground(g,c,cx,cy,world=false){
        const strength=level();
        if(!c||!strength||!outside(c))return;
        const v=frame(c),s=sky(c),a=pa(g),w=Game.VW,h=Game.VH;
        v.screen={x:cx,y:cy,world};
        g.save();
        if(!world)g.translate(-cx,-cy);
        if(s.wet>.05||s.sand>.06){
            // Ground marks precede all actors. No water across thresholds,
            // cliffs or the Mediterranean skyline.
            const rain=s.wet>.05;
            g.globalAlpha=strength*(rain?s.wet:s.sand);
            for(let i=F(cx/116)-1;i<=ceil((cx+w)/116);i++)
                for(let j=F(cy/73)-1;j<=ceil((cy+h)/73);j++){
                    const n=hash2(i,j);
                    if(n<.4)continue;
                    const x=i*116+R(hash2(j,173-i)*101),y=j*73+R(hash2(i+23,j)*62);
                    if(!valid(c,x,y)||x<cx-55||x>cx+w+55||y<cy-10||y>cy+h+10)continue;
                    if(rain)pool(g,a,x,y,s,s.t,s.dark&&n>.68,n);
                    else if(clay(c,x,y)&&!isGiza(c)){
                        const u=R(n*23+3*sin(s.t+23*n));
                        a.ell(x,y,u,2,'#d5984a6a').hl(x-u+4,y-1,u,'#ffdfa77b')
                         .hl(x+3,y+2,u+4,'#84433247').hl(x-u-2,y+4,9,'#ffda92a0');
                    }
                }
        }
        // Tyres retain a short, directionally accurate track. Do not join a
        // car to its previous appearance after it leaves the viewport.
        while(v.rut.length&&v.age-v.rut[0].at>9)v.rut.shift();
        for(const m of v.rut){
            if(abs(m.x-cx-w/2)>w/2+18||abs(m.y-cy-h/2)>h/2+18)continue;
            g.globalAlpha=strength*(1-(v.age-m.at)/9)*(.1+.32*m.wet);
            for(const d of [-1,1])a.r(m.x+(m.ver?10*d:-4),m.y+(m.ver?-4:-3+3*d),m.ver?2:9,m.ver?9:1,'#182339');
        }
        for(const m of v.trail){
            const {x,y,u,j}=m;
            if(x<cx-10||x>cx+w+10||y<cy-10||y>cy+h+10)continue;
            g.globalAlpha=strength*m.opacity*clamp((m.life-m.wear)/7);
            a.r(x,y,2,2,m.mud?'#243859':'#6d3828').r(x+R(2.5*u),y+R(2.5*j),2,2,m.mud?'#11243f':'#704229')
              .hl(x+R(u),y+2+R(j),2,m.mud?'#cbf1ff':'#ffdd92');
            const d=v.age-m.born;
            if(!Game.set.motion&&d<.32){
                g.globalAlpha=strength*(1-d/.32)*.8;
                if(m.mud)ring(a,x,y,d*3.1);
                for(let i=0;i<4;i++){
                    const q=d*(21+i*9);
                    a.px(x+R(q*(-u+(i%2?1:-1)*.47)),y-R(9*sin(d*9)*hash2(i,x)+q*j*.45),m.mud?'#caf2ff':'#ffe1a5');
                }
            }
        }
        g.restore();
    }
    function wheels(g,c,q,x,y,dir,ver){
        const strength=level();if(!c||!strength||Game.set.motion||c.trip||!outside(c))return;
        const v=frame(c),s=sky(c),last=v.cars.get(q);
        if(v.cars.size>120)v.cars.clear();
        x=R(x);y=R(y);
        if(!last){v.cars.set(q,{x,y,at:v.age});return;}
        const dx=x-last.x,dy=y-last.y,dist=hypot(dx,dy);
        if(dist>36||v.age-last.at>1){Object.assign(last,{x,y,at:v.age});return;}
        if(dist>=7){
            for(let j=0;j<dist;j+=8)v.rut.push({x:R(x-dx*j/dist),y:R(y-dy*j/dist),at:v.age,ver,wet:s.wet});
            if(v.rut.length>300)v.rut.splice(0,v.rut.length-300);
            Object.assign(last,{x,y,at:v.age});
        }
        if(s.wet<.08||!(q.speed>6||q.v>8||dist>1))return;
        const a=pa(g);
        g.save();g.globalAlpha*=s.wet*strength;
        for(let i=0;i<10;i++){
            const f=wrap(i*.18+s.t*3,1);
            const u=ver?(i%2?11:-11)*(1+.6*f):-dir*(21+f*23);
            const b=ver?-dir*(18+f*13):2+f*3;
            a.hl(x+R(u),y+R(b-4*sin(f*3.14)*hash2(i,3)),1+i%3,'#bfebfc9c');
        }
        g.restore();
    }
    // Tint the air ahead of the rain; drips, wind and puddles are independent
    // of camera position. Water falling off a lintel starts at the same point
    // for the whole length of the drop.
    function shower(g,c,cx,cy,w,h,S,q){
        const a=pa(g),t=S.t,s=S.rain;
        if(s<.01)return;
        const lean=.17+.19*S.gust;
        g.globalAlpha=q*s;
        for(let i=0;i<min(240,ceil(w*h/1040));i++){
            const d=hash2(i,123),z=t*(119+103*d),y=R(wrap(hash2(12,i)*h+z-cy,h+18))-9;
            const x=R(wrap(hash2(i,43)*w-z*.18+9*S.gust-cx,w+12));
            const len=R(3+d*5);
            a.line(x,y,x-R(lean*len),y+len,d>.8?'#c8ebff87':'#bbddf94b');
        }
        // Dripping eaves provide a slower second rhythm on a wet street.
        const houses=c===Game?c.map.doors:c.places;
        for(const p of houses||[]){
            const X=R(p.x-cx+(c===Game?p.w/2:0)),Y=R(p.y-cy+(c===Game?p.h:0));
            if(X< -60||X>w+60||Y<0||Y>h+65||!valid(c,p.x,p.y+5))continue;
            for(const j of [-1,1]){
                const x=X+j*(c===Game?16:25),f=wrap(t*1.9+hash2(p.x,j+p.y),1);
                if(f<.7)a.vl(x,Y-35+R(68*f*f),2+F(f*6),'#b0eaffab');
                else ring(a,x,Y+2,(f-.7)*3.3);
            }
        }
        for(let i=0;i<35;i++){
            const u=F(wrap(hash2(i,884)*w-cx,w)),v=F(wrap(hash2(i,664)*h-cy,h)),f=wrap(t*1.9+i*.29,1);
            if(f>.32||!valid(c,u+cx,v+cy))continue;
            if(hypot(actor(c).x-(u+cx),actor(c).y-15-(v+cy))<26)continue;
            // Limit impacts to open ground.
            const covered=c===Game?c.map.ents.some(e=>!e.gone&&e.w>5&&u+cx>=e.x&&u+cx<=e.x+e.w&&v+cy>=e.y-27&&v+cy<=e.y+e.d):
                (c.places||[]).some(p=>abs(p.x-u-cx)<114&&v+cy>p.y-175&&v+cy<p.y);
            if(!covered)ring(a,u,v,f*3);
        }
    }
    function grit(g,c,cx,cy,w,h,S,q){
        const strength=S.sand*(isGiza(c)&&S.wind>.05?.32:1);
        if(strength<.01)return;
        const a=pa(g),t=S.t;
        const side=isGiza(c)&&GizaWeather.direction()<0?-1:1;
        g.globalAlpha=q*strength;
        // Translucent ribbons split into finer grains as they lift.
        for(let i=0;i<8;i++){
            const f=hash2(i,92),n=137+66*f;
            const u=wrap(t*n+hash2(41,i)*w-side*cx,w+183)-91;
            const x=R(side>0?u:w-u);
            const y=R(wrap(hash2(557,i)*h-cy+14*cos(u/82+i),h+85)-32);
            const b=R(8*sin(u*.018+i));
            a.poly([[x-side*102,y+6],[x-side*33,y-b],[x+side*43,y+2],[x+side*72,y-4],[x+side*11,y+6],[x-side*21,y-b+3]],S.dark?'#efb78522':'#ffefbd3b');
            for(let j=0;j<6;j++){
                const v=R(80*sin(t*1.5+j*8.7+i)),l=2+F(6*hash2(i*31,j));
                a.hl(x+v,y+R(8*cos(t*.61+j)-b*(v<0?.72:.3)),l,'#ffe7b474');
            }
        }
    }
    let focusPlate;
    // A gentle two-pixel defocus restricted to the distant edges of a
    // conversation. Never read back pixels, rescale the game camera or touch
    // the text, portraits, markers and choices drawn after the world.
    function focus(g,c,cx,cy){
        if(DepthFX.level()!==2||Game.set.motion||!(c===Game?Dlg.active:c.dialog)||!g.canvas)return;
        const w=g.canvas.width,h=g.canvas.height;
        if(w<300||h<180||w>1600||h>1200)return;
        const p=actor(c),x=p.x-cx,y=p.y-cy-17;
        if(!Number.isFinite(x+y))return;
        const matrix=g.getTransform?.(),X=matrix?matrix.a*x+matrix.e:x,Y=matrix?matrix.d*y+matrix.f:y;
        if(X<0||X>w||Y<0||Y>h)return;
        const sw=ceil(w/2),sh=ceil(h/2);
        if(!focusPlate||focusPlate[0].width!==sw||focusPlate[0].height!==sh)focusPlate=mk(sw,sh);
        const [out,b]=focusPlate;
        b.clearRect(0,0,sw,sh);b.drawImage(g.canvas,0,0,sw,sh);
        const r=min(w*.34,h*.48),R=r+min(w,h)*.42;
        b.globalCompositeOperation='destination-in';
        const grad=b.createRadialGradient(X/2,Y/2,r/2,X/2,Y/2,R/2);
        grad.addColorStop(0,'#00000000');grad.addColorStop(1,'#000000ae');
        b.fillStyle=grad;b.fillRect(0,0,sw,sh);b.globalCompositeOperation='source-over';
        g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
        g.drawImage(out,0,0,sw*2,sh*2);
        const edge=g.createRadialGradient(X,Y,r,X,Y,R*1.1);
        edge.addColorStop(0,'#11233900');edge.addColorStop(1,'#0d132971');
        g.fillStyle=edge;g.fillRect(0,0,w,h);g.restore();
    }
    function scene(g,kind,c,cx,cy){
        const q=level();if(!q)return;
        if(outside(c)){
            const s=sky(c),w=Game.VW,h=Game.VH;
            if(s.cover>.005||s.rain>.01||s.sand>.01){
                g.save();
                const sea=atSea(c);
                const grad=g.createLinearGradient(0,0,w*.19,h);
                grad.addColorStop(0,sea?s.dark?'#182c50':'#314a77':s.dark?'#6d4759':'#ee9d50');
                grad.addColorStop(.8,sea?'#39699a43':'#ffe2a34b');
                grad.addColorStop(1,'#ffefad0b');
                g.globalAlpha=q*s.cover*(sea?.41:.32);g.fillStyle=grad;g.fillRect(0,0,w,h);
                if(!Game.set.motion){
                    if(sea)shower(g,c,cx,cy,w,h,s,q);else grit(g,c,cx,cy,w,h,s,q);
                }
                g.restore();
            }
        }
        focus(g,c,cx,cy);
    }
    function active(){return Game.state==='play'&&Game.map?Game:StageInput.ctx();}
    const update=Game.update,draw=Game.draw;
    Game.update=function(dt){
        const result=update.call(this,dt),c=active();
        if(c)step(c,dt);
        return result;
    };
    Game.draw=function(){
        const c=active();
        if(c)fade(c);
        return draw.call(this);
    };
    return {scene,wheels,ground,step,fade,sky,focus};
})();
