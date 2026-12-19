// The Codex of Giza. The hill above the dig, just after sunset.
// The panorama and cut-metal lettering are cached separately from the actors.
const GizaTitle = (() => {
    const { sin, cos, round, floor, max, min, PI } = Math;
    const ink='#10112c', night='#11162e', gold='#ffdc89', amber='#f6b44d', ivory='#fff2cc', mint='#62d8be';
    const motion = t => Game.set.motion === 1 ? 1.6 : t;
    const label=(g,s,x,y,col=ivory,align='left',font)=>Txt.draw(g,s,x,y,{col,align,font});
    let plate, word;
    function gem(a,x,y,r,c) {
        a.poly([[x-r,y],[x,y-r],[x+r,y],[x,y+r]],c);
    }
    function panel(g,x,y,w,h,active=false) {
        const a=pa(g);
        function cut(dx,dy,d,c) {
            const u=x+d+dx,v=y+d+dy,b=w-d*2,l=h-d*2;
            a.r(u+3,v,b-6,l,c).r(u,v+3,b,l-6,c).r(u+1,v+1,b-2,l-2,c);
        }
        cut(0,2,0,'#090d21'); cut(0,0,0,active ? gold:'#7e6a5a');
        cut(0,0,1,active ? '#0c525f':'#111730');
        a.hl(x+4,y+2,w-8,active?'#328587':'#283451').hl(x+4,y+h-3,w-8,active?'#0a3548':'#0b1129');
        for(const u of [x+2,x+w-3]) for(const v of [y+2,y+h-3]) a.px(u,v,active?ivory:amber);
    }
    function haze(g,x,y,r,c,f) {
        const gr=g.createRadialGradient(x,y,0,x,y,r);
        gr.addColorStop(0,c);gr.addColorStop(1,c+'00');
        g.save();g.globalAlpha=f;g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
    }
    function wash(g,x,y,u,v,colors) {
        const grad=g.createLinearGradient(x,y,u,v);
        for(const [stop,col] of colors) grad.addColorStop(stop,col);
        return grad;
    }
    function pyramid(a,x,y,h,top,R) {
        const k=top?1:.68;
        for(let i=0;i<h+4;i++){
            const p=i/h, l=round(x-i*1.12), r=round(x+i*1.33), center=round(x+i*.19);
            const cap=top&&p<.14, course=i%3===0;
            a.hl(l,y+i,center-l,cap?'#544263':course?'#373251':'#302848');
            a.hl(center,y+i,r-center,cap?'#fff2bd':course?'#ffbf72':'#e49360');
            for(let j=l;j<r;){
                let d=min(r-j,2+floor(R()*8));
                const lit=j>center;
                if(R()<.55) {
                    a.g.globalAlpha= k*(.09+R()*.36);
                    a.hl(j,y+i,d,lit?(R()>.7?'#ffefac':'#9b4e48'):(R()>.71?'#bd7c74':'#171737'));
                    a.g.globalAlpha=1;
                }
                if(course&&R()<.6)a.px(j,y+i,lit?'#b1614a':'#453959');
                j+=d;
            }
            if(i<h-6) a.hl(r-1,y+i,2,'#ffdb85');
            if(i%4===0) a.hl(l-1,y+i,2,'#84607a');
        }
        const g=a.g;
        a.poly([[x,y],[x-h*1.12,y+h+3],[x+h*1.33,y+h+3]],wash(g,0,y,0,y+h,[[0,'#ad515200'],[.59,'#ad515200'],[1,'#bb606147']]));
    }
    function palm(a,x,y,h,R,col) {
        const z=x+round(h*(R()-.5)*.3),v=y-h;
        a.poly([[x-h*.044,y],[z-2,v],[z+2,v],[x+h*.04,y]],col);
        for(let i=-6;i<=6;i++){
            const u=z+(i<0?-1:1)*h*(.1+.35*R()),b=v+(.05+.39*R())*h,yoff=.12+.23*R();
            let p=z,q=v;
            for(let j=1;j<=11;j++){
                const f=j/11,dy=4*f*(1-f),xx=z+(u-z)*f,yy=v+(b-v)*f-h*yoff*dy;
                const d=dy*(.07+.08*R());
                a.line(p,q,xx,yy,col).line(xx,yy,xx+(u-z)*.13*dy,yy+h*d,col);
                if(h>28)a.poly([[p,q],[xx,yy],[xx+(u-z)*.11*dy,yy+h*d],[p,q+h*d*.8]],col);
                p=xx;q=yy;
            }
        }
    }
    function panorama(w,h) {
        const [c,g]=mk(w,h), a=pa(g), R=rng('western-plateau');
        const narrow=w<h*1.18, s=min(h/300,w/370), x=round(w*(narrow?.61:.745)), y=round(h*(narrow?.59:.47));
        const r=round(56*s), hz=round(y+r*.96), foot=round(y+r*1.95);
        a.r(0,0,w,h,wash(g,0,0,0,hz,[[0,'#0d1634'],[.25,'#173960'],[.42,'#367b8e'],[.62,'#977595'],[.8,'#ef836b'],[.96,'#ffbd67'],[1,'#f5974e']]));
        haze(g,x,y,r*3.5,'#ff9966',.86);
        for(let i=0;i<w*h/270;i++){
            const u=floor(R()*w),v=floor(R()*hz*.73);
            g.globalAlpha=(1-v/hz)*R();
            a.px(u,v,'#e0ffff');
        }
        g.globalAlpha=1;
        // Sunset against the gold limestone edge. Broken arcs set behind the disk.
        for(let j=0;j<3;j++) for(let i=0;i<800;i++){
            const f=i*PI/400, rr=r+4+j*3;
            if(j!==2||i%9<2)a.px(round(x+cos(f)*rr),round(y+sin(f)*rr),'#ffc47377');
        }
        a.ell(x,y,r,r,wash(g,0,y-r,0,y+r,[[0,'#fffbd6'],[.4,'#ffe892'],[1,'#ff9b62']]));
        for(let i=0;i<80;i++){
            const u=round(R()*w), v=round(hz*(.24+R()*.71)),d=round(R()*90*s);
            const tint=v>y-r*.6?'#f49a75':'#9684a3';
            g.globalAlpha=.16+R()*.4;
            a.hl(u,v,d,tint).hl(u+d*.32,v-1,d*.45,tint).hl(u+d*.7,v+2,d*.4,tint);
            if(i%3===0)a.hl(u-6,v+2,d*.9,'#ffbd80');
        }
        g.globalAlpha=1;
        const ridge=(v,amp,tone,light,j)=>{
            for(let i=0;i<w;i++){
                const zz=(i-x)/s;
                const b=v+round(s*(amp*(sin(j+zz*.028)+.4*cos(zz*.062+j))+hash2(i>>2,j)*1.4));
                a.vl(i,b,h-b,tone).px(i,b,light);
            }
        };
        ridge(hz-13*s,6,'#9f5360','#db775b',3);
        const peak=round(103*s),px=x-round(21*s);
        pyramid(a,px-round(128*s),hz-round(48*s),round(51*s),false,R);
        pyramid(a,px+round(91*s),hz-round(66*s),round(68*s),false,R);
        pyramid(a,px,hz-peak,peak,true,R);
        ridge(hz-4*s,3,'#75405c','#ba645e',5);
        // Village roofs, balcony lights and the silhouettes of the grove.
        for(let i=0;i<w*.14;i++){
            const u=floor(w*R()),v=hz+round(s*R()*21),b=round((3+R()*13)*s);
            if(i%3===0) palm(a,u,v,round(s*(6+R()*12)),R,'#513355');
            else {
                a.r(u,v-b,9,b+3,'#5f3654').hl(u,v-b,10,'#ec8c60');
                if(R()>.44) a.hl(u+2,v-b+2,2,'#ffd271');
            }
        }
        ridge(hz+12*s,5,'#442947','#bd6056',1);
        ridge(hz+18*s,4,'#2f2341','#77435a',8);
        // The snaking line of the road to the dig.
        for(let j=0;j<74*s;j++){
            const d=j/s, u=round(x-(57+sin(d*.13)*31+d)*s);
            const z=round(1+d*s*.19);
            a.hl(u-z,hz+22*s+j,z*2,j%5?'#ac5653':'#ef8b60');
            for(let i=0;i<8;i++)a.hl(w*R(),hz+22*s+j,1+R()*9,'#63375499');
        }
        for(let j=0;j<11;j++){
            const u=x+round((R()-.6)*w*.8), v=hz+round(s*(20+R()*15));
            haze(g,u,v,9*s,'#ff7816',.57);a.hl(u,v,2,ivory);
        }
        for(let i=0;i<4;i++) palm(a,w-4-i*13*s,foot,round(s*(i?35+R()*40:104)),R,'#211b36');
        // A layered rock shelf leaves a clear silhouette for the traveller.
        for(let i=0;i<w;i++){
            const d=(i-x)/s;
            const v=foot+round(s*(d<-47?min(68,-d*.56-13):max(0,-d*.14-2))+hash2(i>>3,8)*3);
            a.vl(i,v,h-v,'#12132c').vl(i,v,1+hash2(i>>3,1)*3,'#46283f').px(i,v,'#b95c4a');
            if(i%7===0) a.hl(i,v+7+R()*15,R()*14,'#2a2035');
        }
        // Space for the lettering across changing aspect ratios.
        if(narrow) a.r(0,0,w,h,wash(g,0,0,0,h,[[0,'#0a1229be'],[.34,'#10163065'],[.51,'#10163000'],[.7,'#10132c00'],[.95,'#0b0c20ef']]));
        else {
            a.r(0,0,w,h,wash(g,0,0,w,0,[[0,'#0b1029fc'],[.28,'#10132ded'],[.43,'#141333ca'],[.61,'#15142e00']]));
            palm(a,6,h,round(h*.91),R,'#090f24');
            palm(a,24,h,round(h*.55),R,'#0e1127');
        }
        a.r(0,h*.81,w,h,wash(g,0,h*.81,0,h,[[0,'#0d102800'],[1,'#090e24ec']]));
        return {c,w,h,x,y,r,hz,foot,s,narrow};
    }
    function traveller(g,x,y,s,t) {
        g.save();g.translate(x,y);g.scale(s,s);
        const a=pa(g), low='#15132a', dark='#2b1d34', edge='#dc7150';
        a.poly([[-11,0],[-8,-21],[-7,-36],[7,-36],[8,-19],[13,0],[6,0],[0,-18],[-6,0]],low);
        a.r(-16,-1,10,3,low).r(7,-1,9,3,low);
        a.poly([[-7,-44],[4,-46],[10,-43],[14,-25],[9,-22],[12,-16],[-10,-19],[-13,-15],[-17,-18],[-11,-39]],low);
        a.vl(-8,-45,6,edge).r(-8,-53,13,10,low).px(-9,-50,edge);
        a.poly([[-9,-55],[-5,-62],[4,-61],[9,-54]],low);
        a.ell(-1,-54,16,2,low).hl(-11,-56,12,edge).hl(-5,-62,7,'#ffbc69');
        a.r(-7,-58,12,2,'#6c3640').r(-8,-44,13,3,'#b94838').hl(-8,-44,11,'#ff8953');
        for(let i=0;i<37;i++){
            const d=i/37,u=5+i,v=-44+round(sin(t*4-d*7)*d*3-d*5-sin(d*5)*3);
            a.vl(u,v,4-d*2,'#78243e').px(u,v,'#f46441');
        }
        a.poly([[1,-42],[9,-41],[13,-24],[4,-21],[-1,-26]],dark).hl(2,-40,6,'#955146');
        a.line(-5,-41,-11,-30,edge).line(-11,-30,-15,-19,'#faaf61');
        a.line(-5,-40,5,-23,'#885049').line(-6,-40,4,-23,'#4e2b38');
        a.line(-10,-20,-11,-3,'#8d4242');
        const u=-16+round(1.2*sin(t*1.8));
        a.line(-15,-16,u-2,-13,dark).line(-15,-16,u+2,-13,dark).r(u-3,-13,7,9,low);
        haze(g,u,-9,26,'#ff680e',.46+.06*sin(t*9));
        a.r(u-2,-12,5,6,amber).r(u-1,-11,3,4,'#fffacf').hl(u-3,-5,7,'#9f4734');
        g.restore();
    }
    function back(g,t,W=Game.VW,H=Game.VH,hero=false) {
        if(!plate||plate.w!==W||plate.h!==H) plate=panorama(W,H);
        const {c,x,y,r,s,foot,narrow}=plate, a=pa(g);
        t=motion(t);g.drawImage(c,0,0);
        for(let i=0;i<W/12;i++){
            const u=floor(W*hash2(i,44)),v=floor(H*.25*hash2(i,7)),q=sin(t*1.3+i*23);
            g.globalAlpha=.23+.19*q;
            a.px(u,v,ivory);
            if(q>.97)a.hl(u-1,v,3,ivory).vl(u,v-1,3,ivory);
        }
        g.globalAlpha=1;
        for(let i=0;i<7;i++){
            const f=sin(t*5+i)*2, u=x-r*1.42+((t*9+i*19)%(W+75))-45, v=y-r*1.1+24*sin(i*2)+sin(t+i)*2;
            a.line(u-4,v+f,u,v+1,ink).line(u,v+1,u+3,v+f,ink);
        }
        if(hero&&!narrow) traveller(g,x+round(r*.69),foot, s,t);
        for(let j=0;j<40;j++){
            const u=x+((t*(9+j%7)+hash2(j,19)*W)%W)-W*.64, v=H*(.51+.47*hash2(j,71))+.9*cos(t*3+j);
            g.globalAlpha=.3+.27*sin(j+t*2);
            a.hl(u,v,j%6===0?2:1,gold);
        }
        g.globalAlpha=1;
    }
    // Roman inscription capitals. A one-bit mask lets the edge catch light
    // at exactly one pixel on every device, including machines without fonts.
    function lettering(){
        const [m,g]=mk(210,117),a=pa(g),f='#ffffff';
        const widths={C:32,O:35,D:35,E:30,X:35,G:36,I:18,Z:32,A:37,T:32,H:36,F:29};
        const poly=(...pts)=>a.poly(pts,f);
        function glyph(ch) {
            const stem=x=>poly([x-5,0],[x+13,0],[x+13,2],[x+8,4],[x+8,32],[x+13,34],[x+13,36],[x-5,36],[x-5,34],[x,32],[x,4],[x-5,2]);
            const bar=y=>poly([9,y],[27,y],[27,y+11],[25,y+11],[22,y+4],[9,y+4]);
            if('OCG'.includes(ch)){
                for(let y=0;y<36;y++){
                    const i=y+.5, hw=round(17.5*Math.sqrt(max(0,1-((i-18)/18)**2)));
                    const cut=round(9.5*Math.sqrt(max(0,1-((i-18)/15)**2)));
                    a.hl(18-hw,y,hw-cut,f);
                    if(ch==='O'||y<6||y>29)a.hl(18+cut,y,hw-cut,f);
                }
                if(ch!=='O') poly([24,1],[32,0],[32,12],[30,12],[26,5]);
                if(ch==='G') poly([21,19],[37,19],[37,21],[34,23],[34,33],[24,36],[22,33],[27,31],[27,23],[21,21]);
                if(ch==='C') poly([25,31],[31,25],[33,25],[30,34],[20,36],[22,33]);
            }
            if(ch==='I'||ch==='H')stem(5);
            if(ch==='H'){stem(23);a.r(11,15,14,4,f);}
            if(ch==='T'){stem(12);bar(0);poly([0,0],[32,0],[32,11],[30,11],[27,4],[5,4],[2,11],[0,11]);}
            if(ch==='E'||ch==='F'){
                stem(5);bar(0);
                poly([12,16],[20,16],[22,12],[24,12],[24,24],[22,24],[20,19],[12,19]);
                if(ch==='E')poly([9,32],[24,32],[28,25],[30,25],[28,36],[9,36]);
            }
            if(ch==='D'){
                stem(5);
                for(let j=0;j<36;j++){
                    const d=(j-17.5),hw=round(17*Math.sqrt(max(0,1-(d/18)**2))),cut=round(9*Math.sqrt(max(0,1-(d/15)**2)));
                    a.hl(j<3||j>32?10:18+cut,j,j<3||j>32?8+hw:hw-cut,f);
                }
            }
            if(ch==='X'){
                poly([0,0],[18,0],[18,2],[14,3],[31,33],[35,34],[35,36],[16,36],[16,34],[21,33],[4,3],[0,2]);
                poly([21,0],[35,0],[35,2],[31,3],[10,33],[15,34],[15,36],[0,36],[0,34],[5,33],[26,3],[21,2]);
            }
            if(ch==='Z')poly([3,0],[32,0],[32,2],[10,32],[25,32],[30,24],[32,24],[30,36],[0,36],[0,34],[22,4],[7,4],[3,12],[1,12]);
            if(ch==='A'){
                poly([0,36],[0,34],[4,33],[17,-1],[20,-1],[34,33],[37,34],[37,36],[19,36],[19,34],[24,33],[16,10],[8,33],[13,34],[13,36]);
                a.r(10,22,14,4,f);
            }
        }
        const draw=(text,y,k,pad)=>{
            let x=(210-k*([...text].reduce((n,ch)=>n+widths[ch],0)+(text.length-1)*pad))/2;
            for(const ch of text){
                g.save();g.translate(round(x),y);g.scale(k,k);glyph(ch);g.restore();x+=(widths[ch]+pad)*k;
            }
        };
        draw('THE',1,.30,11);draw('CODEX',17,1.07,3);draw('OF',60,.28,10);draw('GIZA',76,1.1,6);
        const data=g.getImageData(0,0,210,117),pixels=data.data;
        for(let i=3;i<pixels.length;i+=4)pixels[i]=pixels[i]>118?255:0;
        g.putImageData(data,0,0);
        const [cv,cg]=mk(220,127),b=pa(cg);
        function metal(col){
            g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,210,117);g.globalCompositeOperation='source-over';
        }
        metal('#090d22');
        for(let j=-1;j<=5;j++)for(let i=-2;i<=2;i++)cg.drawImage(m,i+5,j+5);
        metal('#86412b');cg.drawImage(m,6,8);cg.drawImage(m,6,7);
        metal('#e88932');cg.drawImage(m,5,6);
        const grad=g.createLinearGradient(0,0,0,117);
        [[0,gold],[.14,ivory],[.22,'#fff8dd'],[.34,'#ffdb89'],[.35,'#f2ac4a'],[.48,'#ffe08a'],[.65,'#fff4c4'],[.84,'#ffdb83'],[.85,'#efa540'],[1,'#ffdf81']].forEach(([s,c])=>grad.addColorStop(s,c));
        metal(grad);cg.drawImage(m,5,5);
        for(let i=3;i<pixels.length;i+=4)if(pixels[i]){
            const x=(i>>2)%210+5,y=floor((i>>2)/210)+5;
            if(!pixels[i-840])b.px(x,y,'#fffdea');
            else if(!pixels[i+4])b.px(x,y,'#bf712f');
            else if(!pixels[i-4])b.px(x,y,'#fff1ae');
        }
        for(const side of [-1,1]){
            const u=d=>110+d*side;
            const band=(r,y,l,col)=>b.hl(min(u(r),u(r+l)),y,l,col);
            band(19,70,65,'#af693e');band(19,69,44,gold);
            gem(b,u(17),70,3,mint);gem(b,u(85),70,2,amber);
            for(let i=0;i<8;i++){
                const v=19+i*6,y=9-round(i*.5);
                b.poly([[u(v),y],[u(v+6),y-1],[u(v+10),y+1],[u(v+2),y+6]],i%2?'#228489':'#176878');
                b.line(u(v),y,u(v+5),y-1,gold).line(u(v+2),y+6,u(v+7),y+1,'#6ccfb1');
            }
            b.line(u(18),8,u(68),3,'#fbb95e');
            gem(b,u(71),3,2,ivory);
        }
        return cv;
    }
    function icon(a,type,x,y,on) {
        const c=on?gold:'#9eb3c0',d=on?'#18747b':'#203652';
        if(type==='SETTINGS'){
            for(let i=0;i<8;i++)a.r(x+round(5*cos(i*PI/4))-1,y+round(5*sin(i*PI/4))-1,3,3,c);
            a.ell(x,y,5,5,c).ell(x,y,3,3,d).px(x,y,ivory);
        } else if(type==='NEW GAME'){
            a.poly([[x-8,y+5],[x-1,y-6],[x+8,y+5]],c)
              .poly([[x-1,y-5],[x+2,y+5],[x+7,y+5]],'#a97447').hl(x-8,y+5,17,c);
            a.ell(x+5,y-4,2,2,on?ivory:amber);
        }else{
            a.r(x-6,y-5,13,10,c).r(x-4,y-4,9,8,d).hl(x-2,y-2,6,c).hl(x-2,y,4,c).vl(x-7,y-6,12,c).vl(x+7,y-6,12,c);
        }
    }
    const update=Title.update;
    Title.update=function(dt,I){
        this.sel=min(this.sel,this.items().length-1);
        update.call(this,dt,I);
        if(Menu.open&&Menu.fromTitle)Menu.sub=0;
    };
    Title.draw=function(g) {
        const w=Game.VW,h=Game.VH,t=motion(this.t),a=pa(g);
        g.save();g.imageSmoothingEnabled=false;back(g,t,w,h,true);
        if(!word)word=lettering();
        const items=this.items(),n=items.length, tall=plate.narrow;
        const scale=min((tall?w*.91:w*.48)/220,h*(tall?.36:.48)/127,2.2);
        const x=round(w*(tall?.5:.264)),y=round(h*(tall?.047:.08)),lw=round(220*scale),lh=round(127*scale);
        g.drawImage(word,x-(lw>>1),y,lw,lh);
        const glow=sin(t*1.9);
        if(glow>.62){
            const xx=x+round(74*scale),yy=y+round(22*scale);
            g.globalAlpha=(glow-.62)*2.6;
            a.hl(xx-3,yy,7,ivory).vl(xx,yy-4,9,ivory);g.globalAlpha=1;
        }
        const footer=h>184&&!tall;
        const rh=min(32,floor((h-y-lh-(footer?25:7))/n),max(21,round(29*scale)));
        const bw=round(min(w-14,max(min(w*.43,150),122),max(131,scale*165)));
        const left=x-(bw>>1),by=round((h-(footer?21:4)-rh*n+y+lh)/2+(tall?h*.115:0));
        const top=min(by,h-(footer||tall?23:5)-rh*n);
        for(let i=0;i<n;i++) {
            const on=this.sel===i,v=top+rh*i,mid=v+(rh>>1)-1;
            panel(g,left,v,bw,rh-3,on);
            if(on) for(const s of [-1,1]){
                const u=x+s*((bw>>1)+6+round(1.4*sin(t*3)));
                gem(a,u,mid,4,gold);gem(a,u,mid,2,'#105063');
            }
            icon(a,items[i],left+17,mid,on);
            label(g,items[i],x+7,mid-6,on?ivory:'#b3c3ce','center');
        }
        if(footer)fit(g,'↑ ↓  Choose    ENTER  Select',x,h-19,min(w-12,2*x-9),'#afbccb','center');
        if(!tall)fit(g,w>=330?'POKE-STYLE BUILD  P0.86':'P0.86',w-9,h-19,w*.39,'#9da7bc','right');
        else fit(g,'P0.86',w>>1,h-16,w-10,'#a6aebe','center');
        g.restore();
    };
    // Four prologue paintings. Work from a common width and preserve
    // the silhouettes even when the view is very wide.
    function flight(g,t,w,h) {
        const a=pa(g), sky=round(h*.71), R=rng('harbour');
        a.r(0,0,w,h,wash(g,0,0,0,sky,[[0,'#111735'],[.36,'#4b2d54'],[.74,'#b94948'],[1,'#fea04b']]));
        const x=round(w*.34),b=sky-17;
        haze(g,x,b-38,138,'#ff6b25',.95);
        for(let i=0;i<150;i++)a.hl(R()*w,R()*sky,3+R()*21,'#f89e5a29');
        for(let i=0;i<13;i++){
            const r=14+i*2,u=x+i*9+sin(i+t*.29)*13,v=b-66-i*6;
            a.ell(u,v,r,round(r*.54),'#23192e55');
        }
        for(let i=0;i<37;i++){
            const u=x-58+i*3,ph=i*1.41+t*5,k=round((2+sin(ph))*11+R()*22);
            for(let j=0;j<k;j++){
                const f=j/k;
                a.hl(u+5*f*sin(j*.2+ph)+11*f*f,b-42-j,1+(1-f)*8,f>.72?'#dc4724':f>.41?'#ff8620':'#fff396');
            }
        }
        for(let i=0;i<86;i++){
            const u=floor(R()*w),v=sky-4-R()*24;
            a.r(u,v,8+R()*24,sky-v,'#40203a').hl(u,v,13,'#bd5443').r(u+4,v+3,2,3,amber);
        }
        // Portico, towers and the harbour light.
        a.poly([[x-119,sky],[x-70,b],[x+70,b],[x+118,sky]],ink);
        for(let j=0;j<9;j++){
            const u=x-55+13*j;
            a.r(u,b-40,8,40,'#25152c').vl(u+7,b-40,40,'#fb792d').r(u-2,b-40,12,4,ink).r(u-1,b-4,10,4,ink);
        }
        a.r(x-64,b-44,129,6,'#351932').hl(x-64,b-44,129,amber);
        a.poly([[x-66,b-44],[x,b-62],[x+64,b-44]],'#29162e');
        a.hl(x-68,b,136,amber).hl(x-75,b+5,144,'#834046');
        const u=w*.86;
        a.r(u-10,sky-36,21,36,ink).r(u-7,sky-58,15,24,ink).r(u-4,sky-68,9,11,ink);
        a.hl(u-9,sky-57,18,amber).hl(u-12,sky-36,25,amber);
        haze(g,u,sky-68,23,'#ff8a11',.9);a.r(u-2,sky-70,4,5,ivory);
        a.r(0,sky,w,h-sky,wash(g,0,sky,0,h,[[0,'#893e47'],[.38,'#483152'],[1,night]]));
        for(let i=0;i<400;i++){
            const v=R()*(h-sky),z=R()*w;
            a.hl(z,sky+v,1+R()*20,Math.abs(z-x)<10+R()*112-v*.6?'#ff95559e':'#c8626444');
        }
        for(let j=0;j<100;j++){
            const f=(R()+t*.26)%1;
            a.px(x-70+R()*136+f*26,b-29-f*118,j%2?gold:'#ff7c41');
        }
        // Four passengers in the boat and a boatman standing at the tiller.
        const z=w*.69-(t*6)%(w*.48),v=round(h*.89+sin(t*2));
        a.poly([[z-72,v-8],[z-41,v-1],[z+42,v-1],[z+67,v-7],[z+49,v+10],[z-54,v+10]],'#100e24');
        a.hl(z-55,v-2,108,'#fa8742').hl(z-61,v+1,115,'#713345');
        for(let j=0;j<5;j++){
            let u=z-39+j*20,r=j===4?24:14+(j%3);
            a.ell(u,v-r,4,5,ink).ell(u,v-8,6,r-8,ink).hl(u-4,v-r-4,5,'#d06c49');
        }
        a.line(z+42,v-18,z+69,v+15,ink);
        haze(g,z-56,v-13,17,'#ff7712',.95);a.r(z-57,v-16,3,6,ivory);
    }
    function route(g,t,w,h) {
        const a=pa(g),R=rng('ledger'),cx=round(w*.51),k=h/221;
        a.r(0,0,w,h,wash(g,0,0,w,h,[[0,'#83473b'],[.35,'#ffdb88'],[.67,'#d19754'],[1,'#80423b']]));
        for(let i=0;i<3600;i++)a.hl(R()*w,R()*h,R()*6+1,R()>.5?'#ffe6a53d':'#7b3d2924');
        for(let i=0;i<120;i++){
            const u=R()*w,v=R()*h;
            if(Math.abs(u-cx)>w*.28)a.line(u-6,v,u,v-5,'#763e3444').line(u,v-5,u+7,v,'#763e3444');
        }
        const q=j=>cx+round(14*cos(j*.05)+7*sin(j*.097)-15);
        for(let j=30;j<h;j++){
            const u=q(j/k),b=j<68*k?round((68*k-j)*1.4):0;
            a.hl(u-6-b,j,13+2*b,b?'#899554':'#9f8545').hl(u-3,j,7,'#297b88').hl(u-2,j,3,'#76b7a2');
        }
        for(let j=-2;j<=2;j++)a.line(q(68),68*k,q(38)+j*16,38*k,'#297b88');
        for(let j=0;j<w;j++){
            const v=round(k*(38+sin(j*.07)*2));
            a.vl(j,0,v,'#206075').vl(j,v-6,6,'#438c8e').px(j,v,ivory);
        }
        for(let i=0;i<7;i++){
            const [dx,dy,name]=[[-37,41,'Alexandria'],[32,58,'Tanis'],[-10,99,'Hawara'],[5,121,'Hermopolis'],[5,152,'Thebes'],[-5,186,'Philae'],[4,76,'Giza']][i];
            if(i>t*1.4 && Game.set.motion!==1 && !Dlg.page)continue;
            const x=q(dy)+dx,y=round(dy*k),left=dx<0;
            gem(a,x,y,6,ink);gem(a,x,y,4,i===6?'#ff4c2c':gold);a.px(x,y,ink);
            label(g,name,x+(left?-10:9),y-7,'#482035',left?'right':'left');
        }
        const u=w*.18,v=h*.67;
        for(let i=0;i<90;i++)a.px(u+round(cos(i*PI/45)*22),v+round(sin(i*PI/45)*22),'#965732');
        for(let i=0;i<8;i++){
            const f=i*PI/4,z=i%2?11:25;
            a.poly([[u-4*sin(f),v+4*cos(f)],[u+z*cos(f),v+z*sin(f)],[u,v]],'#7e3931');
        }
        label(g,'N',u,v-39,'#6d3430','center');
    }
    function shaft(g,t,w,h){
        const a=pa(g),R=rng('island'), cx=w>>1,x=cx+52, v=h-43;
        a.r(0,0,w,h,'#0e142c');
        for(let i=0;i<120;i++){
            const u=round(R()*w),y=round(R()*v);
            a.r(u,y,19+R()*49,5+R()*18,R()>.4?'#201f36':'#2b263c').hl(u,y,22,'#392d3f');
        }
        for(let i=0;i<4;i++){
            const u=w*[.07,.22,.76,.9][i];
            for(let j=-1;j<v/21;j++)a.r(u,j*21,38,20,'#392e43').r(u,j*21,10,20,'#544154').r(u+29,j*21,9,20,'#221d35').hl(u,j*21+1,28,'#73515a');
        }
        a.poly([[cx-78,0],[cx-43,0],[cx+56,v],[cx-120,v]],'#53d7ee32');
        for(let i=0;i<v;i+=9)a.hl(cx-56,i,18,'#a97053');
        a.vl(cx-56,0,v,'#c38b57').vl(cx-38,0,v,'#c38b57');
        a.r(0,v,w,43,'#123451');
        for(let i=0;i<120;i++)a.hl((R()*w+t*6)%w,v+R()*40,R()*19,i%2?'#265775':'#348591');
        a.ell(cx,v+1,115,12,'#271d30').r(cx-98,v-9,196,10,'#453347');
        a.r(x-27,v-77,54,68,'#100f23').ell(x,v-77,27,23,'#100f23');
        const M=SCENES[2],sh=M.sh||(M.sh=personSheet(LOOKS.miriam));
        a.poly([[cx-32,v-64],[x+20,v-56],[x+20,v-6],[cx-32,v-58]],'#ffc75725');
        haze(g,x,v-36,84,'#ff8822',.52+.05*sin(t*4));
        a.ell(x,v-31,14,19,'#9f4d31').ell(x-3,v-31,10,17,'#dd904e').ell(x-8,v-36,4,9,'#ffca6a').r(x-9,v-55,18,10,'#f8b45f').hl(x-9,v-55,18,ivory);
        a.r(x-24,v-16,48,7,'#71383a').hl(x-24,v-16,48,gold);
        a.poly([[x-33,v-13],[x+3,v-14],[x-8,v-5],[x-32,v-8]],'#a95438').hl(x-30,v-14,34,gold);
        bigSprite(g,sh.frames[2][0],cx-97,v-101,3);
        haze(g,cx-38,v-62,21,'#fff5aa',.7);a.r(cx-40,v-65,5,5,ivory);
        for(let i=0;i<45;i++)a.px(cx-87+R()*169,((R()*v+t*4)%v),'#fff6bf8a');
    }
    function road(g,t,w,h,taxi=false){
        GizaSkyline.draw(g,w,h,t);
        const a=pa(g),x=round(taxi ? w*.42+max(0,t-1)*32 : w*.64+max(0,105-t*28)),v=h-22;
        a.ell(x,v+10,62,6,'#0a1021');
        a.r(x-51,v-11,101,20,'#0f1323').poly([[x-37,v-10],[x-18,v-28],[x+41,v-28],[x+48,v-10]],ink);
        a.poly([[x-33,v-12],[x-17,v-26],[x-10,v-26],[x-10,v-12]],'#546982').r(x-7,v-25,21,13,'#405570').r(x+17,v-25,23,13,'#30405b');
        a.hl(x-18,v-29,59,'#e5a876').hl(x-51,v-11,99,'#596489').hl(x-45,v+4,96,'#31334e');
        a.r(x-52,v-7,7,5,'#63607a').r(x+46,v-9,5,5,'#9e4147').r(x+50,v-14,5,18,ink);
        if(taxi){
            a.r(x-50,v-10,99,17,'#e4d8bf').hl(x-50,v-11,99,ivory).r(x-50,v-4,99,3,ink);
            for(let i=0;i<12;i++)a.r(x-48+i*8,v-4,4,3,'#9a845d');
            a.r(x-1,v-34,17,6,amber).hl(x-1,v-34,17,ivory).r(x+47,v-9,5,4,ivory);
            haze(g,x+50,v-8,22,'#ffc758',.7);
        }
        for(const j of [-31,30])a.ell(x+j,v+8,10,10,'#060918').ell(x+j,v+8,6,6,'#40405f').ell(x+j,v+8,3,3,ink);
    }
    const origins=[
        ['Giza','Field director','Miriam vanished four nights ago. Her team has gone eleven days without pay. Tonight you take over the dig.','Direct excavations. The Ministry trusts you.'],
        ['Saqqara','Antiquities inspector','You logged Miriam’s book into evidence. By morning somebody has scratched out the entry. Your boss wants the case closed.','Read Arabic records and call on the Ministry.'],
        ['Marsa Tarfa','Red Sea smuggler','One last job will clear your debt to Bassem. A package, a ship offshore and a promise to keep it sealed.','Pick locks, dive and bargain with smugglers.'],
        ['Port Said','Investigative reporter','Miriam’s last email gave you a container number. A Vasse shipment sails tonight. Your editor has given you one week.','Photographs count as evidence.']
    ];
    function fit(g,s,x,y,w,col=ivory,align='left'){
        const cw=Txt.width(s);
        if(cw<=w) return label(g,s,x,y,col,align);
        g.drawImage(Txt.make(s,col),align==='center'?x-(w>>1):align==='right'?x-w:x,y,w,14);
    }
    function choose(g,I,w,h,t){
        const a=pa(g), B=BACKGROUNDS[I.bg], [city,job,hook,ability]=origins[I.bg];
        const narrow=w<h*1.22, eg=B.origin&&I.egyptian;
        const width=min(568,w-14),x=(w-width)>>1,by=round((h-min(h,narrow?520:336))*.5),top=by+32;
        const last=h-by-24,lw=narrow?width:144,rx=narrow?x:x+lw+6,rw=narrow?width:width-lw-6;
        const stats=last-(narrow?112:69),ph=stats-top-5,dy=floor((narrow?124:ph)/4),ty=narrow?top+127:top;
        back(g,t,w,h);a.r(0,0,w,h,'#10142ae3');
        label(g,'CHOOSE YOUR STORY',x+3,by+10,gold);
        const preview=B.id==='journalist';
        fit(g,'CHAPTER  '+B.chapter+(preview?'   /   PREVIEW ONLY':''),w-x-1,by+10,width-127,preview?amber:mint,'right');
        BACKGROUNDS.forEach((bg,i)=>{
            const on=i===I.bg,y=top+dy*i,u=x+19,v=y+(dy>>1)-2;
            panel(g,x,y,lw,dy-3,on);
            a.ell(u,v,11,11,on?gold:'#a08a65').ell(u,v,10,10,on?ivory:'#d0bc92');
            BG_EMBLEM[bg.id](a,u-10,v-10);
            const name=bg.name.replace('THE ','');
            fit(g,name,u+17,v-(narrow||dy<35?6:12),narrow?lw*.47:lw-41,on?ivory:'#ced4dc');
            if(narrow)fit(g,origins[i][0],x+lw-8,v-6,lw*.29,on?mint:'#8da0b7','right');
            else if(dy>=35) label(g,origins[i][0],u+17,v+1,on?mint:'#95a3b9');
        });
        panel(g,rx,ty,rw,stats-ty-4);
        const lines=Txt.wrap(hook,rw-20),pHeight=stats-ty-4,hp=pHeight-28-12*lines.length;
        if(hp>12){
            g.save();g.beginPath();g.rect(rx+4,ty+4,rw-8,hp);g.clip();
            if(!I.bg){
                const hh=max(hp+73,204);
                g.translate(rx+4,ty+4);
                g.scale(1,hp/(hh-70));
                GizaSkyline.draw(g,rw-8,hh,t);
            }else{
                const sh=max(hp,79);
                BG_SCENE[B.id](a,rx+4,ty+4-round((sh-hp)*.5),rw-8,sh,t);
            }
            g.restore();
            a.hl(rx+4,ty+hp+4,rw-8,'#9c7c54');
        }
        const yy=ty+max(0,hp)+8;
        fit(g,job.toUpperCase(),rx+9,yy,rw-18,amber);
        lines.forEach((s,i)=>label(g,s,rx+9,yy+14+i*12,ivory));
        panel(g,x,stats,width,last-stats);
        const data=[['SKILLS',eg?B.skillsEg:B.skills],['GEAR',eg?B.gearEg:B.gear],['EDGE',ability]];
        let v=stats+8;
        for(const [kind,value] of data){
            label(g,kind,x+9,v,mint);
            const text=narrow?Txt.wrap(value,width-61):[value];
            for(const ln of text){fit(g,ln,x+51,v,width-60);v+=12;}
            v+=narrow?0:6;
        }
        const help=preview?'Ends at the shipping agent in Port Said.   ENTER Preview   ESC Back':
            B.origin ? '↑ ↓ Story   ← → '+(eg?'Egyptian':'Foreign')+'   ENTER Select   ESC Back' : '↑ ↓  Story      ENTER  Select      ESC  Back';
        fit(g,help,w>>1,last+5,width,'#e1ddc9','center');
    }
    function intro(g,I){
        const W=Game.VW,H=Game.VH,t=motion(I.t),narrow=W<H*1.22;
        g.save();g.imageSmoothingEnabled=false;
        if(I.phase==='background'){
            const k=min(1,W/(narrow?245:397),H/(narrow?456:244));
            g.scale(k,k);choose(g,I,Math.ceil(W/k),Math.ceil(H/k),t);
        }else{
            const a=pa(g),s=SCENES[I.i],pad=min(15,round(W*.035)),y=H-64;
            const ww=max(365,W),hh=max(187,y);
            g.save();g.beginPath();g.rect(0,0,W,y);g.clip();
            if(ww>W||hh>y)g.scale(W/ww,y/hh);
            [flight,route,shaft,road][I.i](g,t,ww,hh);g.restore();
            a.r(0,0,W,21,'#10132df7').hl(0,20,W,'#96704e');
            const skip=W>170?'ESC  Skip':'ESC';
            fit(g,s.cap,pad,4,W-pad*2-Txt.width(skip)-6,gold);
            label(g,skip,W-pad,4,'#ced4da','right');
            a.r(0,y,W,H-y,night).hl(0,y,W,'#bf8949');
            for(let i=0;i<4;i++)gem(a,round(W/2)-16+11*i,y,4,I.i===i?mint:'#96704e');
            if(Dlg.active){
                let left=floor(Dlg.shown);
                Dlg.pages[Dlg.page].forEach((ln,i)=>{
                    const part=ln.slice(0,max(0,left));left-=ln.length;
                    if(part)fit(g,part,pad,y+9+13*i,W-pad*2,ivory);
                });
                if(I.i||Dlg.page)fit(g,'← Back',pad,H-16,W*.32,'#b6cdda');
                const action=Dlg.shown>=Dlg.len()?'Next':'Show all';
                fit(g,(W>=300?'ENTER / SPACE  ':'ENTER  ')+action,W-pad,H-16,W*.60,mint,'right');
            }
        }
        g.restore();
    }
    return {back,panel,intro,road};
})();
