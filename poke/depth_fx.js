// Light at native pixel scale. All passes finish before prompts, targets or
// patrol cones. No frame-buffer reads and no state in the campaign save.
const DepthFX=(()=>{
    const {sin,cos,abs,max,min,round,PI}=Math;
    const relief=[null,new WeakMap(),new WeakMap()],silhouettes=new WeakMap();
    function level(){return Game.set.depth===0?0:Game.set.depth===1?1:2;}
    const strength=()=>[0,.50,1][level()];
    const hour=c=>(c.time%1440)/60;
    const late=c=>c.ch===14||hour(c)<5.35||hour(c)>=18.7;
    // Bake a small normal-map shader once per immutable atlas page. A bright
    // ledge catches skylight, the lower lip gets occlusion and blue bounce.
    // Read only the private copy so the source remains usable in Classic.
    function material(src){
        const l=level(),w=src.width,h=src.height;
        if(!l||w<23||h<20||w*h>224000)return src;
        const cache=relief[l];
        if(cache.has(src))return cache.get(src);
        const [sheet,g]=mk(w,h);
        if(!g.getImageData||!g.putImageData)return src;
        g.drawImage(src,0,0);
        const pixels=g.getImageData(0,0,w,h),d=pixels.data,heights=new Uint8Array(w*h);
        for(let i=0,j=0;i<heights.length;i++,j+=4)
            heights[i]=d[j+3]?(d[j]*3+d[j+1]*4+d[j+2])>>3:0;
        const s=l===2?1:.48;
        for(let y=1;y<h-1;y++)for(let x=1,i=y*w+1;x<w-1;x++,i++){
            const j=i*4;
            if(d[j+3]<164||heights[i]<38)continue;
            const dx=heights[i+1]-heights[i-1],dy=heights[i+w]-heights[i-w];
            const light=(dx*.48+dy*.78)/Math.sqrt(18000+dx*dx+dy*dy);
            const k=s*light*min(1,(heights[i]-36)*.012),hot=k>0;
            d[j]+=k*(hot?39:47);d[j+1]+=k*(hot?32:38);d[j+2]+=k*(hot?17:26);
        }
        g.putImageData(pixels,0,0);
        cache.set(src,sheet);return sheet;
    }
    function shadow(src){
        if(silhouettes.has(src))return silhouettes.get(src);
        const [img,g]=mk(src.width,src.height);
        g.drawImage(src,0,0);g.globalCompositeOperation='source-in';
        g.fillStyle='#130e2b';g.fillRect(0,0,img.width,img.height);
        silhouettes.set(src,img);return img;
    }
    function cast(g,src,x,y,ox,oy,hr,inside=false,wall=false){
        const a=strength();if(!a)return;
        if(typeof Sunlight!=='undefined')return Sunlight.cast(g,src,x,y,ox,oy,hr,inside,wall);
        const sun=cos((hr-6)*PI/12),moon=hr<5.35||hr>=18.7;
        const tilt=inside?.29:moon?-.49:sun*(wall?.58:.92);
        const reach=inside?.23:moon?.24:wall?.18+.16*abs(sun):.23+.35*abs(sun);
        g.save();g.globalAlpha*=a*(wall?.24:inside?.31:.34);
        g.translate(x,y);g.transform(1,0,-tilt,-reach,0,0);
        g.drawImage(shadow(src),-ox,-oy);g.restore();
    }
    // Elliptic attenuation with a bright core and a long falloff. Multiply
    // for contact and cloud shade, screen for light reflected from a wall.
    function pool(g,x,y,w,h,col,opacity,mode='screen'){
        if(opacity<=.002||w<1||h<1)return;
        g.save();g.translate(round(x),round(y));g.scale(w,h);
        const light=g.createRadialGradient(0,0,0,0,0,1);
        light.addColorStop(0,col);light.addColorStop(.48,col+'78');light.addColorStop(1,col+'00');
        g.globalCompositeOperation=mode;g.globalAlpha*=opacity;g.fillStyle=light;
        g.fillRect(-1,-1,2,2);g.restore();
    }
    function shade(g,w,h,color,amount){
        g.save();g.globalAlpha*=amount;g.globalCompositeOperation='multiply';
        g.fillStyle=color;g.fillRect(0,0,w,h);g.restore();
    }
    function edges(g,w,h,a){
        g.save();g.globalAlpha*=a;g.globalCompositeOperation='multiply';
        const vignette=g.createRadialGradient(w*.5,h*.49,h*.3,w*.5,h*.49,Math.hypot(w,h)*.54);
        vignette.addColorStop(0,'#18144700');vignette.addColorStop(.66,'#1c164558');
        vignette.addColorStop(1,'#121232');g.fillStyle=vignette;g.fillRect(0,0,w,h);g.restore();
    }
    // Shaft geometry is anchored in world space. Sun and dust stay still
    // when the camera moves. Reduced motion freezes the drifting particles.
    function shaft(g,x,y,width,length,dx,color,alpha,t){
        g.save();g.translate(round(x),round(y));g.transform(1,0,dx/length,1,0,0);
        g.globalCompositeOperation='screen';g.globalAlpha*=alpha;
        const grad=g.createLinearGradient(0,0,0,length);
        grad.addColorStop(0,color+'33');grad.addColorStop(.45,color);grad.addColorStop(1,color+'00');
        g.fillStyle=grad;
        for(const [off,size] of [[0,.58],[.65,.1],[.79,.21]])g.fillRect(off*width,0,size*width,length);
        g.fillStyle=color;g.globalAlpha=min(.62,g.globalAlpha*2.6);
        for(let j=0;j<13;j++){
            const u=round((.4+.38*sin(24*j+t*.45))*width),v=round((.49+.38*cos(3*j+t*.22))*length);
            g.fillRect(u,v,1+j%2,1);
        }
        g.restore();
    }
    function daylight(g,cx,cy,w,h,hr,s,t){
        const side=hr<12,low=min(1,abs(hr-12)/5.6);
        // Long patches of shade crossing warm ground break up broad roads.
        const px=round((cx+w*.5)/670)*670-cx,py=round((cy+h*.5)/483)*483-cy;
        for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
            const x=px+670*i,y=py+483*j+round(90*sin((x+cx)*.006));
            if(x< -320||x>w+320||y< -135||y>h+135)continue;
            pool(g,x,y,310,127,'#353370',s*(.14+.10*low),'multiply');
        }
        pool(g,side?0:w,4,w*.86,h*.95,low>.7?'#ffac54':'#fff6b8',s*(.115+.14*low));
        if(low>.65){
            for(let u=Math.floor((cx-170)/640)*640-cx;u<w+175;u+=640)
                for(let v=Math.floor((cy-180)/512)*512-cy;v<h+185;v+=512)
                    if(u>=-170&&v>=-180)shaft(g,u+(side?-85:85),v-182,82,350,side?170:-170,'#fff29b',s*.09*low,t);
        }
    }
    function camp(g,m,cx,cy,L,giza){
        campLight(g,m,cx,cy,L,giza);
        if(typeof Glass!=='undefined')Glass.scene(g,'start',Game,cx,cy);
        if(typeof Sunlight!=='undefined')Sunlight.scene(g,'start',Game,cx,cy);
        if(typeof Atmosphere!=='undefined')Atmosphere.scene(g,'start',Game,cx,cy);
        if(typeof LivingWorld!=='undefined')LivingWorld.scene(g,'start',Game,cx,cy);
        if(typeof Neighbors!=='undefined')Neighbors.scene(g,'start',Game,cx,cy);
        if(typeof StreetMemory!=='undefined')StreetMemory.draw(g,'start',Game,cx,cy);
        if(typeof Passage!=='undefined')Passage.scene(g,'start',Game,cx,cy);
    }
    function campLight(g,m,cx,cy,L,giza){
        const s=strength();if(!s)return;
        const {VW:w,VH:h,hour:hr}=Game,amount=m.outdoor?L.dark:m.dark?1:.42+L.dark*.4;
        const t=Game.set.motion?0:Game.time,off=giza&&GizaNight.offline(m);
        if(m.outdoor&&amount<.75)daylight(g,cx,cy,w,h,hr,s*(1-amount),t);
        if(!m.outdoor&&!m.dark&&!off&&L.dark<.5&&(typeof LightStudy==='undefined'||LightStudy.windowLight(m)))
            shaft(g,round(m.pw*.58)-cx,12-cy,60,round(m.ph*.84),hr<12?100:-100,'#fff0b5',.18*s,t);
        if(amount>.06){
            shade(g,w,h,m.dark?'#3e8ac4':'#4056a5',s*amount*(giza?.21:.24));
            for(const e of m.ents){
                const li=e.light;if(!li||e.gone||e.nightOnly&&L.dark<=.5)continue;
                if(off&&(m.outdoor?/^(ow_pathlamp|d_worklamp|generator|fl_ministry_post|fl_trailer)/.test(e.id):!e.person))continue;
                const x=e.x+(e.person||!e.w?0:e.w/2)+li.x-cx,y=e.y+(e.person||!e.w?0:e.d)+li.y-cy;
                if(x< -90||x>w+90||y< -100||y>h+90)continue;
                const k=s*amount*(giza?.36:.54);
                const blocked=typeof Sunlight!=='undefined'&&Sunlight.clipStart(g,x,y,63,e);
                pool(g,x,y,27,25,'#ff992f',k);
                pool(g,x,y+22,56,15,'#ffba65',k*.59);
                if(blocked)g.restore();
            }
        }
        edges(g,w,h,s*(giza?.19:.29));
    }
    function facade(g,c,p,img,x,y){
        const s=strength();if(!s)return;
        cast(g,img,x,y,178,201,c.ch===14?23:hour(c),false,true);
        pool(g,x,y-4,171,25,'#21143c',.54*s,'multiply');
    }
    function road(g,c,cx,cy,w,h,seen){
        const s=strength();if(!s)return;
        if(typeof Sunlight!=='undefined'){
            Sunlight.begin('voyage',c,cx,cy);
            if(c.ch!==14)for(const p of c.places){
                const u=p.x-cx,v=p.y+72-cy;
                if(p.i%4===0&&u> -70&&u<w+70&&v> -35&&v<h+32)Sunlight.motor(g,u,v,58,28,c);
            }
        }
        const hr=hour(c),night=late(c),below=c.ch===14&&c.f.descended;
        const amber=hr<7||hr>=17,t=Game.set.motion?0:c.t;
        if(night){
            shade(g,w,h,below?'#3472b0':'#28457e',s*(below?.44:.73));
            pool(g,w*.36,-20,w*.94,h*.87,'#67c3ff',s*(below?.16:.13));
        }else daylight(g,cx,cy,w,h,hr,s,t);
        for(const p of seen){
            const x=p.x-cx,y=p.y-cy;
            if(x< -150||x>w+150||y< -90||y>h+260)continue;
            if(night||amber){
                const power=(night?1:.51)*s,ice=c.ch===14&&p.i>=4;
                const tint=ice?'#42eef1':'#ff9634';
                pool(g,x,y-15,147,111,tint,power*.18);
                pool(g,x,y+3,82,30,ice?'#62ccff':'#ffc063',power*.35);
                // Light through the open threshold picks out individual stones.
                g.save();g.globalCompositeOperation='screen';
                g.fillStyle=ice?'#79f9ff':'#ffba54';
                for(let j=0;j<=43;j++){
                    const dx=13+round(j*.59);
                    g.globalAlpha=power*(1-j/44)*(j%9===1?.54:.28);
                    g.fillRect(x-dx,y-4+j,2*dx,1);
                }
                g.restore();
                for(const side of [-1,1]){
                    const pulse=(.94+.05*sin(t*2.1+side+p.i));
                    pool(g,x+side*30,y-33,36,40,tint,power*.45*pulse);
                    pool(g,x+side*30,y-33,10,11,'#ffe296',power*.48);
                    const lamp=x+side*30;
                    g.save();g.globalAlpha*=power*.23;
                    g.globalCompositeOperation='screen';g.fillStyle=tint;
                    g.beginPath();g.moveTo(lamp-2,y-30);g.lineTo(lamp+2,y-30);
                    g.lineTo(lamp+11,y-3);g.lineTo(lamp-11,y-3);g.fill();g.restore();
                    pool(g,lamp,y-3,14,4,'#ffde88',power*.31);
                }
            }else{
                pool(g,x,y-12,51,23,'#39272f',s*.32,'multiply');
                pool(g,x+(hr<12?-72:72),y-101,120,64,'#ffdc8e',s*.16);
            }
        }
        edges(g,w,h,s*(night?.38:.22));
    }
    function awning(g,x,y,done,c){
        const s=strength();if(!s)return;
        const a=s*(late(c)?.79:.25);
        pool(g,x,y-22,30,30,done?'#69ffd1':'#ffa23c',a);
        pool(g,x,y+3,55,14,done?'#68ffc3':'#ffc058',a*.59);
    }
    function chamber(g,c,p,annex=false,mode=''){
        const s=strength();if(!s)return;
        if(typeof Sunlight!=='undefined')Sunlight.begin('voyage',c,0,0,p,annex);
        const t=Game.set.motion?0:c.t,under=c.ch===14&&p.i>=4||mode==='grotto';
        const water=!annex&&(c.ch===11&&p.id==='deep'||c.ch===12&&['school','chapel','hill'].includes(p.id));
        const red=typeof LightStudy!=='undefined'&&LightStudy.safelight(c,p);
        const dark=late(c)||under||water||red,ice=water||under;
        g.save();g.beginPath();g.rect(10,9,460,262);g.clip();
        shade(g,480,300,ice?'#164786':'#2b295e',s*(dark?annex?.21:.36:.20));
        if(!dark||ice){
            const sign=hour(c)<12?1:-1,shift=ice?30:sign*104;
            shaft(g,196-shift,16,76,215,shift,ice?'#87ffff':'#ffe8a7',s*.215,t);
            pool(g,225,186,124,48,ice?'#51eaea':'#ffe7a7',.18*s);
        }
        if(water){
            g.save();g.globalCompositeOperation='screen';g.globalAlpha*=s*.29;g.fillStyle='#89f6ff';
            for(let j=0;j<7;j++)for(let i=0;i<54;i++){
                const u=16+i*8,v=115+j*20+round(4*sin(i*.59+t+j)+2*sin(i*.26-t));
                if(sin(i*.49+j+t*.66)>.1)g.fillRect(u,v,8,1);
            }
            g.restore();
        }
        if(mode!=='terrace'&&mode!=='ship'){
            const safe=red&&!annex&&p.id==='mine';
            const lamps=annex?[[47,46],[171,36],[309,36],[432,46]]:[[under?76:35,under?53:43],[under?404:445,under?53:43]];
            for(const [x,y] of lamps){
                const a=s*(.94+.04*sin(t*2+x))*(dark?1:.73);
                pool(g,x,y,100,110,safe?'#ff152c':'#ff942b',a*.35);
                pool(g,x,y,32,34,safe?'#ff4048':'#ffba47',a*.48);
            }
        }
        if(annex){
            for(const x of [104,376])pool(g,x,148,109,54,'#ffc16c',s*(dark?.27:.14));
        }else{
            const points=Voyage.points(c);
            for(const [x,y] of [points.exhibit,points.supply])
                pool(g,x,y+6,64,17,'#272048',.43*s,'multiply');
        }
        if(!annex)for(const x of [205,275])pool(g,x,245,43,38,'#ff9e2f',s*.39);
        edges(g,480,280,s*(dark?.37:.32));g.restore();
    }
    return {level,material,cast,camp,facade,road,awning,chamber};
})();
