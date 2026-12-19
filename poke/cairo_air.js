// Cairo sky and wind. The clock moves through a front even during a taxi
// journey or an appointment. Looking up the weather never advances the game.
const CairoAir=(()=>{
    const {abs,min,max,round,floor,sin,cos}=Math;
    const clamp=x=>max(0,min(1,x));
    const ease=q=>{q=clamp(q);return q*q*(3-2*q);};
    const bell=(x,width)=>ease(1-abs(x)/width);
    const mod=(x,n)=>x-floor(x/n)*n;
    function sample(c){
        const x=c.trip?.x??(c.room&&c.place?c.place(c.room)?.x:c.x)??0;
        const time=c.time, h=mod(time,1440)/60;
        const dawn=bell(h-6.12,1.53),dusk=bell(h-17.97,1.67);
        const daylight=ease((h-4.9)/2)*ease((19.6-h)/2);
        // Wind carries sand from the western bank across Cairo. On Thursday
        // the first front reaches the western edge at 07:36, the east at 07:44.
        const local=time-x/1600,day=floor(local/1440),minute=mod(local,1440);
        const morning=day===1?456:day===2?583:510+floor(hash2(day,5)*102);
        const afternoon=day===1?936:835+floor(hash2(day,8)*174);
        const peak=minute<700?morning:afternoon;
        const dt=minute-peak;
        const scene=day===1||day===2&&peak===morning||hash2(peak,day)>.62;
        const warning=scene?ease((dt+24)/9)*(1-ease((dt+11)/8)):0;
        const storm=scene?ease((dt+13)/9)*(1-ease((dt-2)/14)):0;
        const wind=clamp(.13+.13*daylight+.09*sin(local*.13)+.064*sin(local*.37)+warning*.41+storm*.85);
        return {daylight,dawn,dusk,golden:dawn+dusk,blue:bell(h-5.2,.88)+bell(h-18.97,.96),
            storm,wind,warning,front:day*1440+peak};
    }
    function update(c){
        if(c.room||c.trip||c.mode||c.dialog||c.show||c.film||c.notice>0||c.unsaved||Game.set.notices===0)return;
        const sky=sample(c);
        if(c.airNotice===sky.front||sky.warning<.45&&sky.storm<.42)return;
        c.airNotice=sky.front;
        c.toast(sky.storm>.44?'Sand is blowing across the streets.':'A dry wind rises. Dust is coming in from the west.');
    }

    // Small reusable light masks. A dark building keeps its texture even on
    // the sunward side, and silhouettes stay legible in the eye of a gust.
    const masks=new Map();
    function mask(name,paint){
        if(masks.has(name))return masks.get(name);
        const [image,g]=mk(300,184);
        g.save();g.scale(300,184);
        paint(g);g.restore();masks.set(name,image);
        return image;
    }
    function stops(grad,colors){
        for(const [i,c] of colors)grad.addColorStop(i,c);
        return grad;
    }
    function sunlight(rises){
        return mask(rises?'sunrise':'sunset',g=>{
            if(rises){g.translate(1,0);g.scale(-1,1);}
            const warm=rises?'#ffce83':'#ff9953';
            const fill=stops(g.createLinearGradient(.05,-.05,.6,.9),[
                [0,'#fff2ad81'],[.24,warm+'54'],[.60,'#ff805720'],[1,'#47286221']
            ]);
            g.fillStyle=fill;g.fillRect(0,0,1,1);
            // Soft shafts above the roofline.
            for(const [x,w,fade] of [[-.17,.057,.35],[.003,.114,.58],[.155,.035,.43],[.26,.14,.3],[.45,.037,.2]]){
                g.save();g.transform(1,0,.58+x*.38,1,x,0);
                g.globalAlpha=fade*.22;
                g.fillStyle=stops(g.createLinearGradient(0,0,0,.85),[[0,'#fff7b395'],[.45,'#ffd06945'],[1,'#ffb14100']]);
                for(let i=0;i<4;i++){
                    const edge=(i-1.5)*.08*w;
                    g.fillRect(edge,0,w-2*edge,1);
                }
                g.restore();
            }
        });
    }
    function twilight(){
        return mask('blue',g=>{
            g.fillStyle=stops(g.createLinearGradient(0,0,.18,1),[
                [0,'#fd788b41'],[.32,'#905fbe25'],[.68,'#243b8c14'],[1,'#163c6d4f']
            ]);
            g.fillRect(0,0,1,1);
        });
    }
    function veil(){
        return mask('dust',g=>{
            g.fillStyle=stops(g.createRadialGradient(.5,.56,.08,.5,.56,.66),[
                [0,'#efaf5728'],[.37,'#de934250'],[.8,'#e7994b9b'],[1,'#ecba71c2']
            ]);
            g.fillRect(0,0,1,1);
        });
    }
    // Discrete horizontal bands keep the silhouettes in the same graphic
    // language as the pavement. This strip is periodic in both directions.
    const sandBands=[];
    function plumes(a,x,y,w,h){
        if(!sandBands.length){
            const random=rng('sand over the Nile');
            for(let j=0;j<36;j++){
                const u=random()*540,v=random()*332,rx=33+random()*87,ry=6+random()*16;
                const hue=j%3?'#ffe4a72a':'#9b592323';
                for(let i=-floor(ry);i<=ry;i+=3){
                    const width=rx*(1-(i/ry)**2)*(.63+.37*random());
                    sandBands.push({u:u-width-i*2.8+7*sin(i*.4),v:v+i,width:round(width*2),hue});
                }
            }
        }
        for(const band of sandBands){
            const left=mod(band.u+x+band.width,540)-band.width,top=mod(band.v+y+3,332)-3;
            for(let u=left;u<w;u+=540)for(let v=top;v<h;v+=332)
                a.r(round(u),round(v),band.width,3,band.hue);
        }
    }
    function wind(g,cx,cy,t,w,h,sky){
        const a=pa(g),storm=sky.storm,warning=sky.warning;
        if(storm>.015||warning>.04){
            g.globalAlpha=(.57+.12*sin(t*1.4))*storm+.24*warning;
            plumes(a,t*118-cx,cos(t*.4)*6-cy,w,h);
        }
        const amount=min(2.2,w*h/144000);
        // Keep each pass at a fixed speed, fading in faster grit as the gust
        // builds instead of jumping the whole particle field to a new phase.
        for(let layer=0;layer<2;layer++){
            const high=layer===1;
            const alpha=high?(.59*storm+.24*warning):.09+.36*sky.wind+.11*sky.golden;
            if(alpha<.01)continue;
            const n=round(amount*(high?95:42)),span=w+80;
            g.globalAlpha=alpha;
            for(let i=0;i<n;i++){
                const j=high?i+117:i,speed=high?138+hash2(j,1)*94:8+hash2(j,2)*31;
                const xx=mod(hash2(j,16)*span+t*speed-cx,span)-40;
                const yy=mod(hash2(j,47)*(h+20)+sin(t*.8+j)*5-t*(high?7:1.6)-cy,h+20)-10;
                const col=j%7===0?'#864826':j%3?'#ffcd7f':'#fff5ca';
                a.hl(xx,yy,high?4+j%9:1+j%3,col);
                if(high&&i%5===0)a.hl(xx+13,yy-1,3,col);
                if(i%11===0){
                    const k=sin(t*4+i);
                    a.hl(xx,yy-1,4,high?'#d39343':'#c5853d').hl(xx+2,yy+(k>0?-2:0),3,'#ffc273');
                }
            }
        }
    }
    function draw(g,c,cx,cy,hour,car){
        const w=Game.VW,h=Game.VH,sky=sample(c),t=Game.set.motion?0:c.t;
        const paint=(image,alpha)=>{
            g.globalAlpha=clamp(alpha);g.drawImage(image,0,0,w,h);
        };
        if(sky.golden<.01&&sky.blue<.01&&sky.daylight<.01&&!sky.storm&&!sky.warning)return;
        g.save();
        if(sky.golden>.01)paint(sunlight(sky.dawn>0),sky.golden*(1-.72*sky.storm));
        if(sky.blue>.01)paint(twilight(),sky.blue);
        if(sky.storm||sky.warning)paint(veil(),sky.storm+.24*sky.warning);
        if(!Game.set.motion&&sky.daylight>.08)wind(g,cx,cy,t,w,h,sky);
        g.restore();
    }
    return {sample,update,draw};
})();
