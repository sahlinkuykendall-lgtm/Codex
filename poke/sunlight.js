// A local light field for the 2D renderer. All coordinates here refer to
// the ground plane. These occluders have no connection to guard vision,
// collision resolution, route selection, clocks or save data.
const Sunlight=(()=>{
    const {min,max,abs,sin,cos,hypot,PI,round:R}=Math;
    const clamp=v=>min(1,max(0,v));
    const scale=()=>[0,.50,1][DepthFX.level()];
    const hour=c=>c===Game?c.hour:c.ch===14?23:(c.time%1440)/60;
    let field,cover=0;
    function tone(c,clouds){
        cover=clamp(Number(clouds)||0);
        field=null;
    }
    // The shadow falls east in the morning, west at dusk. Near the zenith
    // only a small footprint remains. The overhead sky still lights shade.
    function sky(h){
        const a=(h-6.15)*PI/12.3,x=cos(a),y=sin(a);
        const day=clamp((y+.16)*2.5),low=1-clamp(y);
        return {day,low,x,dx:x*(.44+.77*low),dy:.20+.36*low,
            direct:day*(1-.78*cover),gold:day*low*(1-.63*cover)};
    }
    function begin(kind,c,cx=0,cy=0,address,annex=c.inset){
        const start=c===Game,room=start?!c.map.outdoor:!!c.room;
        const width=room&&!start?480:Game.VW,height=room&&!start?300:Game.VH;
        const s=field={kind,c,cx,cy,room,annex,width,height,shapes:[],lights:[],doors:[],sky:sky(hour(c))};
        if(!scale())return s;
        const wall=(x,y,w,d,id)=>{
            if(x-cx>width+170||x+w-cx< -170||y-cy>height+170||y+d-cy< -170||w<8||d<6)return;
            s.shapes.push({l:x,t:y,r:x+w,b:y+d,id});
        };
        const door=(x,y,w,id,cold=false)=>{
            if(x<cx-94||x>cx+width+94||y<cy-92||y>cy+height+48)return;
            s.doors.push({x:R(x),y:R(y),w,id,cold});
            if(s.sky.day<1)s.lights.push({x,y:y+3,r:92,id});
        };
        if(start){
            const m=c.map,off=area().giza&&GizaNight.offline(m);
            for(const e of m.ents){
                if(e.gone||e.x-cx>width+200||e.y-cy>height+200||e.x+e.w-cx< -200||e.y+e.d-cy< -200)continue;
                const sp=e.spr,li=e.light;
                if(li&&(!off||(!room?!/^(ow_pathlamp|d_worklamp|generator|fl_ministry_post|fl_trailer)/.test(e.id):e.person)))
                    s.lights.push({x:e.x+(e.w||0)*.5+li.x,y:e.y+(e.d||0),r:min(160,li.r*1.48),id:e});
                if(!sp||sp.flat||sp.thin||sp.noShadow||e.person||e.custom||e.w<20||e.d<10)continue;
                if(!room&&(e.w<36||sp.c.height<35))continue;
                const w=min(e.w-2,sp.c.width-4),d=min(e.d,sp.c.height-2);
                wall(e.x+sp.ox+(sp.c.width-w)*.5,e.y+sp.oy+sp.c.height-d-2,w,d,e);
            }
            if(!room&&!off)for(const d of m.doors)if(d.b&&!d.b.gone)door(d.x+d.w/2,d.y+d.h-4,min(14,d.w*.38),d.b);
        }else if(room){
            // Album stills carry only the photographed address, with no
            // live traveller. Never ask a chapter to initialise its cache.
            const p=address||c.places?.find(q=>q.id===c.room);
            const blocks=kind==='alex'?AlexRooms.blocks(c.room):kind==='cairo'?CairoRooms.blocks(c.room):
                !p?[]:annex?Crossings.points(c,p).boxes:VoyageArt.furniture(c,p);
            for(const b of blocks||[])wall(...b);
        }else if(kind==='cairo'){
            for(const b of CairoAtlas.obstacles())if(b[2]<640&&b[3]>=14)wall(...b);
            for(const p of c.places)if(!['gate','tomb','shrine','dock','gardens'].includes(p.id))door(p.x,p.y+2,12,p);
            for(const p of CairoLocal.all)door(p.x,p.y+1,8,p);
        }else if(kind==='alex'){
            for(const b of AlexStreets.blocks)if(b[2]>=24&&b[3]>=14)wall(...b);
            for(const p of AlexCity.places){
                wall(p.x-150,p.y-125,300,125,p);
                if(!['catacombs','pillar','yacht','boat','quay'].includes(p.id))door(p.x,p.y+1,11,p);
            }
        }else{
            for(const b of c.blocks||[])if(b[2]>=25&&b[3]>=14)wall(...b);
            for(const p of c.places){
                if(p.kind!=='outdoor'&&p.kind!=='river'&&!(c.ch===4&&c.f.ch4_flood&&['well','pump'].includes(p.id)))
                    door(p.x,p.y+1,11,p,c.ch===14&&p.i>=4);
            }
        }
        if(room){
            const px=start?c.map.pw/2:240,py=start?c.map.ph-9:263;
            if(!(start?c.map.dark:c.ch===14))s.lights.push({x:px,y:py,r:143});
            if(!start)for(const x of [41,439])s.lights.push({x,y:85,r:176});
        }
        return s;
    }
    // The light's convex shadow behind the facing edges of a solid. The
    // extrusion runs well beyond the source radius. Intersect successive
    // complements so even overlapping silhouettes cannot leak light.
    function occlude(g,list,x,y,r,id,tx=0,ty=0){
        let saved=false;
        function cut(a,b,u,v){
            const t=1+2*r/max(.1,a===u?abs(a-x):abs(b-y));
            if(!saved){g.save();saved=true;}
            g.beginPath();g.rect(x-tx-r-2,y-ty-r-2,2*r+4,2*r+4);
            g.moveTo(a-tx,b-ty);g.lineTo(u-tx,v-ty);
            g.lineTo(x+(u-x)*t-tx,y+(v-y)*t-ty);
            g.lineTo(x+(a-x)*t-tx,y+(b-y)*t-ty);
            g.closePath();g.clip('evenodd');
        }
        for(const q of list){
            if((id&&id===q.id)||x<q.l-r||x>q.r+r||y<q.t-r||y>q.b+r)continue;
            if(x<q.l-.01)cut(q.l,q.t,q.l,q.b);
            else if(x>q.r+.01)cut(q.r,q.b,q.r,q.t);
            if(y<q.t-.01)cut(q.r,q.t,q.l,q.t);
            else if(y>q.b+.01)cut(q.l,q.b,q.r,q.b);
        }
        return saved;
    }
    function clipStart(g,x,y,r,id){
        const s=field;
        return !!(s&&s.kind==='start'&&scale()&&occlude(g,s.shapes,x+s.cx,y+s.cy,r,id,s.cx,s.cy));
    }
    function clipWorld(g,x,y,r,id){
        return !!(field&&scale()&&occlude(g,field.shapes,x,y,r,id));
    }
    function visible(list,x,y,light){
        const u=light.x-x,v=light.y-y;
        for(const b of list){
            if(b.id&&b.id===light.id)continue;
            if(light.x>=b.l&&light.x<=b.r&&light.y>=b.t&&light.y<=b.b)continue;
            if(!u&&(x<b.l||x>b.r)||!v&&(y<b.t||y>b.b))continue;
            const x1=u?(b.l-x)/u:-1,x2=u?(b.r-x)/u:2;
            const y1=v?(b.t-y)/v:-1,y2=v?(b.b-y)/v:2;
            if(max(0,min(x1,x2),min(y1,y2))<min(1,max(x1,x2),max(y1,y2)))return false;
        }
        return true;
    }
    // Several lights blend continuously as somebody walks between them.
    function ray(h,x,y,indoor=false,world=false){
        const s=field,b=sky(h),a=indoor?.15:b.direct;
        let dx=a*b.dx,dy=b.dy*a+.21*(1-a),gain=.17+a*.23;
        if(s&&(indoor||b.day<1)){
            x+=world?0:s.cx;y+=world?0:s.cy;
            let u=0,v=0,w=0;
            for(const l of s.lights){
                const i=x-l.x,j=y-l.y,r=l.r;
                if(abs(i)>=r||abs(j)>=r)continue;
                const d=hypot(i,j);
                if(d>=r||d<2||!visible(s.shapes,x,y,l))continue;
                const f=(1-d/r)**2;
                u+=f*i/max(24,d);v+=f*j/max(24,d);w+=f;
            }
            if(w){
                const k=clamp(5*w)*(indoor?.74:1-b.day);
                dx+=u/w*k*1.3;dy+=v/w*k*.52;
                gain+=k*.23;
            }
        }
        return {dx,dy,gain};
    }
    // Silhouette cutouts have the lifetime of their sprites, never a
    // canvas readback. The narrow lit edge follows the sun across the day.
    const masks=new WeakMap();
    function mask(image,lit){
        let m=masks.get(image);
        if(!m){m={};masks.set(image,m);}
        const k=lit?'hot':'shade';
        if(!m[k]){
            const [tile,g]=mk(image.width,image.height);
            g.drawImage(image,0,0);g.globalCompositeOperation='source-in';
            g.fillStyle=lit?'#ffdfa1':'#191941';g.fillRect(0,0,tile.width,tile.height);
            m[k]=tile;
        }
        return m[k];
    }
    function cast(g,img,x,y,ox,oy,h,inside,wall=false,world=false){
        const n=scale();if(!n)return;
        const b=sky(h),q=ray(h,x,y,inside,world);
        const reach=max(.35,.68-max(0,oy-120)*.0014),alpha=n*(wall?.15+b.direct*.23:q.gain);
        const dx=wall?b.dx*b.direct*reach:q.dx,dy=wall?(b.dy*b.direct+.19*(1-b.direct))*reach:q.dy;
        const tile=mask(img,false);
        g.save();g.imageSmoothingEnabled=false;g.translate(R(x),R(y));
        if(typeof LightStudy!=='undefined'){
            if(wall||img.width>66)LightStudy.softness(g,tile,ox,oy,dx,dy,alpha);
            else LightStudy.second(g,field,tile,x,y,ox,oy,inside,world,visible);
        }
        g.save();g.globalAlpha*=alpha;
        g.transform(1,0,-dx,-dy,0,0);
        g.drawImage(tile,0,0,img.width,oy,-ox,-oy,img.width,oy);
        g.restore();
        if(!wall&&!inside&&b.direct>.05&&oy<=58&&img.width<50){
            g.globalAlpha*=n*(.26+.39*b.low)*b.direct;
            g.drawImage(mask(img,true),-ox-Math.sign(dx),-oy-1);
        }
        g.restore();
    }
    function motor(g,x,y,w,h,c,vertical=false){
        if(!scale())return;
        const b=sky(hour(c)),vx=R(h*b.dx*.93),vy=R(h*b.dy);
        if(b.direct<.01)return;
        g.save();g.translate(R(x),R(y));g.globalAlpha*=scale()*b.direct*.42;
        const l=R(w*.5),d=vertical?18:4,r=R(l*.68);
        const shape=[[-l,-d],[l,-d],[l,d],[r+vx,vy+d],[-r+vx,vy+d],[-l,d]];
        if(vx>0)shape.splice(2,0,[r+vx,vy-d]);
        if(vx<0)shape.push([-r+vx,vy-d]);
        pa(g).poly(shape,'#191737');g.restore();
    }
    function startShadows(g,vis,cx,cy,m,L){
        if(!scale())return;
        begin('start',Game,cx,cy);
        for(const e of vis){
            if(e.person)continue;
            if(e.custom){
                if(['cart','shuttle','gate_cab'].includes(e.id)){
                    const v=!e.light?.x;
                    motor(g,e.x+e.w/2-cx,e.y+e.d-cy-4,v?33:60,v?31:35,Game,v);
                }
                continue;
            }
            const sp=e.spr;
            if(!sp||sp.flat||sp.thin||sp.noShadow)continue;
            const img=sp.frames?sp.frames[Math.floor(Game.time*sp.fps)%sp.frames.length]:sp.c;
            if(img.height<12||img.width>520||img.height>400)continue;
            const x=e.x+sp.ox-cx,y=e.y+sp.oy+img.height-2-cy;
            cast(g,img,x+R(img.width/2),y,R(img.width/2),img.height-2,Game.hour,!m.outdoor,img.width>72);
        }
    }
    function lamp(x,y,r=139){
        if(field)field.lights.push({x,y,r});
    }
    // Project the opening in the front wall onto the pavement. A person
    // standing between the lamp and the step splits its beam.
    function threshold(g,s,d){
        const k=1-s.sky.day*.90;
        if(k<.11)return;
        const x=d.x-s.cx,y=d.y-s.cy,w=d.w,t=Game.set.motion?0:s.c===Game?Game.time:s.c.t;
        const p=s.c===Game?Game.player:s.c,ox=p.x-d.x,oy=p.y-d.y;
        const reach=R((d.cold?70:54)*w/11),line=d.cold?'#6beafa':'#ffc56a';
        const cut=occlude(g,s.shapes,d.x,d.y,reach+23,d.id,s.cx,s.cy);
        g.save();g.translate(x,y);g.globalCompositeOperation='screen';
        const bright=g.globalAlpha*k*(1+.025*sin(t*2+d.x));
        g.fillStyle=line;
        for(let j=0;j<reach;j+=2){
            const n=j/reach,l=w+R(n*w*1.73);
            const person=oy>j&&oy<j+32&&abs(ox)<l+6;
            const shade=person||oy>1&&oy<=j&&abs(ox)<w+oy*.29;
            const mid=person?R(ox):R(ox*(j+18)/max(18,oy+18)),half=person?7:R(7*(j+18)/max(18,oy+18));
            g.globalAlpha=bright*(.49+((j+d.x)%9<2?.21:0))*(1-n)**1.46;
            if(!shade)g.fillRect(-l,j,2*l,2);
            else{
                g.fillRect(-l,j,min(2*l,max(0,l+mid-half)),2);
                g.fillRect(l,j,-min(2*l,max(0,l-mid-half)),2);
                if(person){
                    g.globalAlpha*=.3;
                    g.fillRect(max(-l,mid-half),j,max(0,min(l,mid+half)-max(-l,mid-half)),2);
                }
            }
        }
        g.globalAlpha=bright*.88;g.fillStyle=d.cold?'#caffff':'#ffeb96';
        g.fillRect(-w,-1,w*2,2);
        g.restore();if(cut)g.restore();
    }
    function bounce(g,x,y,w,h,col,a){
        if(a<.006)return;
        g.save();g.translate(R(x),R(y));g.scale(w,h);
        const glow=g.createRadialGradient(0,0,0,0,0,1);
        glow.addColorStop(0,col);glow.addColorStop(.56,col+'5e');glow.addColorStop(1,col+'00');
        g.globalAlpha*=a;g.globalCompositeOperation='screen';
        g.fillStyle=glow;g.fillRect(-1,-1,2,2);g.restore();
    }
    function interior(g,s){
        const c=s.c,start=c===Game;
        const w=start?c.map.pw:480,h=start?c.map.ph:s.kind==='alex'?288:s.kind==='cairo'?296:280;
        const cold=typeof LightStudy!=='undefined'?LightStudy.belowGround(s):
            start?c.map.dark:c.ch===14||c.ch===12&&['school','chapel','hill'].includes(c.room);
        const red=typeof LightStudy!=='undefined'&&LightStudy.safelight(c);
        const x=R(w/2),y=h-11,light=red?0:s.sky.day,teal=red?'#ff4227':cold?'#78eadc':light>.43?'#ffdc83':'#ffa549';
        if(start&&area().giza&&GizaNight.offline(c.map))return;
        g.save();g.translate(-s.cx,-s.cy);
        g.beginPath();g.rect(8,6,w-16,h-15);g.clip();
        const k=occlude(g,s.shapes,x,y,149,null);
        const a=pa(g),lean=(cold||red?0:s.sky.x)*28;
        const brightness=g.globalAlpha*(cold?.16:.29+light*.28);
        g.globalCompositeOperation='screen';
        for(let j=0;j<120;j+=2){
            const v=j/120,l=16+R(v*26),shift=R(lean*v);
            g.globalAlpha=brightness*(1-v)**1.75;
            a.r(x+shift-l,y-j,l*2,2,teal);
        }
        g.globalAlpha=1;
        bounce(g,x,y-5,76,58,teal,brightness*.58);
        if(k)g.restore();
        g.restore();
    }
    function scene(g,kind,c,cx,cy){
        const a=scale();if(!a)return;
        const s=field&&field.c===c&&field.cx===cx&&field.cy===cy&&field.kind===kind&&field.room===(c===Game?!c.map.outdoor:!!c.room)?field:begin(kind,c,cx,cy);
        g.save();g.globalAlpha*=a;
        if(typeof LightStudy!=='undefined')LightStudy.finish(g,s,occlude);
        if(s.room)interior(g,s);
        else{
            const {width:w,height:h,sky:b}=s;
            const low=kind==='alex'?max(0,245-cy):kind==='voyage'?max(0,216-cy):0;
            g.beginPath();g.rect(0,low,w,max(0,h-low));g.clip();
            if(kind!=='voyage'||c.ch!==14){
                g.save();g.globalCompositeOperation='multiply';
                const distance=g.createLinearGradient(0,0,0,h);
                distance.addColorStop(0,'#5671be');distance.addColorStop(.38,'#ecd7ff');
                distance.addColorStop(.66,'#fff9ef');distance.addColorStop(1,'#624e97');
                g.fillStyle=distance;g.globalAlpha*=.18+b.gold*.15;
                g.fillRect(0,0,w,h);g.restore();
                if(b.day>.01){
                    // Two broad warm and cool sources keep the scene readable
                    // around the character even on the side opposite the sun.
                    bounce(g,w*(.5-b.x*.55),-26,w*.88,h*1.22,b.low>.58?'#ff7a24':'#fff1ac',.13*b.direct+.30*b.gold);
                    bounce(g,w*(.5+b.x*.52),h*.88,w*.60,h*.67,'#637ccc',.08*b.direct+.07*b.gold);
                }
            }
            for(const d of s.doors)threshold(g,s,d);
        }
        g.restore();
    }
    return {scene,tone,sky,ray,begin,cast,motor,lamp,clipWorld,clipStart,startShadows};
})();
