// Giza camp activities. Mini owns input locks and results, while
// giza_games.js handles timing and supplies the live cues used below.
(() => {
    const {abs,min,max,round,floor,sin,cos,PI,hypot}=Math, TAU=2*PI;
    const ink='#0b1025', navy='#131b36', line='#485778', muted='#b6c6d9', ivory='#fff4d6',
        gold='#f6ba61', light='#ffdf96', teal='#65e1c7', red='#ff906c', brass='#b9793e';
    const clamp=x=>min(1,max(0,x)), reduced=()=>Game.set.motion===1;
    function text(A,s,x,y,c=ivory,align='left',maxWidth=1000){
        if(!s)return;
        const b=Txt.make(String(s),c),w=min(b.width,maxWidth);
        A.g.drawImage(b,round(x-(align==='right'?w:align==='center'?w/2:0)),round(y),w,b.height);
    }
    function gem(A,x,y,r,c){
        for(let j=-r;j<=r;j++)A.hl(x-r+abs(j),y+j,2*(r-abs(j))+1,c);
    }
    function panel(A,x,y,w,h,edge=line,face=navy){
        A.r(x+3,y+4,w-2,h-2,'#060b1bad').r(x+1,y+1,w-2,h-2,face)
            .hl(x+3,y,w-6,edge).hl(x+3,y+h-1,w-6,edge)
            .vl(x,y+3,h-6,edge).vl(x+w-1,y+3,h-6,edge);
        for(const j of [y+2,y+h-3])for(const i of [x+2,x+w-3])gem(A,i,j,1,edge);
    }
    function focus(A,x,y,r,color){
        for(const i of [-1,1])for(const j of [-1,1]){
            const u=x+i*r,v=y+j*r;
            A.hl(u-(i>0?5:0),v,6,color).vl(u,v-(j>0?5:0),6,color);
            A.px(u-i,v-j,ink);
        }
    }
    function glow(A,x,y,r,c,intensity){
        const g=A.g,grad=g.createRadialGradient(x,y,0,x,y,r);
        grad.addColorStop(0,c);grad.addColorStop(1,c+'00');
        g.save();g.globalAlpha=intensity;g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
    }
    function bar(A,x,y,w,v,color=teal,a,b){
        A.r(x-1,y-1,w+2,9,ink).r(x,y,w,7,'#364366').r(x,y,round(w*clamp(v)),7,color);
        A.hl(x,y,round(w*clamp(v)),'#ffffff83').hl(x,y+6,w,'#02091851');
        if(a!=null){
            const start=round(w*a),end=round(w*b);
            A.r(x+start,y,end-start,7,'#f7bc4d56');
            for(const p of [start,end])A.vl(x+p-1,y-2,11,ink).vl(x+p,y-2,11,light);
        }
    }
    function lamp(A,x,y,t){
        const fire=reduced()?0:round(sin(8*t)*.8);
        A.vl(x,y-40,21,'#211727').r(x-4,y-21,9,6,ink);
        A.poly([[x-10,y-9],[x,y-19],[x+11,y-9]],'#743831');
        A.line(x-8,y-10,x,y-18,gold).r(x-9,y-10,19,19,ink).r(x-7,y-9,15,16,'#bb572a');
        A.r(x-5,y-8,10,14,gold).r(x-2,y-6+fire,5,12,ivory);
        for(const i of [-6,6])A.vl(x+i,y-9,15,'#75302d');
        A.hl(x-8,y-10,17,gold).hl(x-7,y+8,15,brass);
        glow(A,x,y,52,'#ff973f',.36+.04*fire);
    }
    // Static material layers are generated once per activity and viewport.
    let cache,board,bed;
    function material(A,w,h,stone){
        const key=w+'/'+h+'/'+stone;
        if(cache&&cache.key===key){A.g.drawImage(cache.c,0,0);return;}
        const [c,g]=mk(w,h),p=pa(g),r=rng('Giza workshop '+key);
        p.r(0,0,w,h,ink);
        for(let y=0;y<h;y+=stone?39:29){
            for(let x=-floor(r()*50);x<w;){
                const W=stone?70+floor(r()*39):w+90,H=stone?38:28;
                const col=stone?['#4b4348','#54474b','#60504d']:['#503139','#4b2b30','#67383a'];
                p.r(x,y,W-1,H,col[floor(r()*3)]).hl(x,y+1,W-1,stone?'#8a7060':'#aa6344')
                    .hl(x,y+H-2,W-1,'#291e2e').vl(x,y,H,'#231c30');
                for(let k=0;k<W*.45;k++){
                    const a=x+floor(r()*W),b=y+2+floor(r()*(H-4));
                    p.hl(a,b,1+floor(r()*(stone?5:38)),r()>.5?'#efa06b25':'#14081842');
                }
                if(stone){
                    const u=x+floor(W*r());
                    p.line(u,y,u+6,y+7,'#352839').line(u+6,y+7,u+4,y+11,'#352839');
                }else{
                    const a=floor(r()*w);
                    for(let j=3;j>0;j--)p.ell(a,y+13,j*5,j,j%2?'#29182c6b':'#9e61483e');
                }
                x+=W;
            }
        }
        const v=g.createRadialGradient(w/2,h/2,8,w/2,h/2,hypot(w,h)*.55);
        v.addColorStop(0,'#ffc87922');v.addColorStop(1,'#040923d5');
        g.fillStyle=v;g.fillRect(0,0,w,h);
        cache={c,key};A.g.drawImage(c,0,0);
    }
    function sky(A,w,h,t,cam=0){
        const stops=['#111633','#1f2d53','#434365','#955870','#f29961'];
        for(let y=0;y<h;y+=2){
            const q=y/h*3.99,i=floor(q);
            A.r(0,y,w,2,mix(stops[i],stops[i+1],q-i));
        }
        for(let k=0;k<85;k++){
            const x=floor(hash2(k,13)*w),y=floor(hash2(k,41)*h*.7);
            A.px(x,y,(k+floor(t*.8))%6?'#848bb6':'#fff5cf');
        }
        const x=round(w*.78),y=max(48,round(h*.38));
        glow(A,x,y,38,'#ffedd1',.25);A.ell(x,y,11,11,'#ffe5ad').ell(x-3,y-3,10,10,'#3b4061');
        for(let k=0;k<4;k++){
            const H=round(h*[.29,.46,.25,.36][k]);
            const mid=round(((w*.32*k-cam*.075+3*w)%(w+120)+(w+120))%(w+120))-56;
            for(let j=0;j<H;j++){
                const d=round(j*1.25),u=round(j*.39);
                A.hl(mid-d,h-H+j,d+u+1,j%3?'#292846':'#322d49');
                A.hl(mid+u,h-H+j,d-u+1,j%3?'#744559':'#935863');
                if(j%4===0)A.px(mid+d,h-H+j,'#f3ac72');
            }
        }
        for(let k=0;k<w/13+4;k++){
            const x=k*13-25-round(cam*.21%13),y=h-4-floor(hash2(k+floor(cam*.21/13),57)*8);
            A.r(x,y,14,h-y,'#1d1d3b').hl(x,y,14,'#a96552');
            if(k%3)A.r(x+5,y+3,2,2,k%2?gold:'#da7751');
        }
    }
    // Labels are separate from the art. A short dialogue and a narrow
    // picture each get as much space as the rendered lettering needs.
    const info={
        seal:['Choose a stone','Press','Order matters. A wrong stone fires a dart and shifts the stones.',[
            ['Arrows','Select the stone above, below or to either side.'],
            ['Space','Press it. Finish all four before the hum fades.'],
            ['Clue','Miriam’s page in Trench A holds the sequence.']]],
        sieve:['← → Shake    ↑ ↓ Choose','Bag','Sift the spoil heap and bag finds before your 25 seconds run out.',[
            ['Left / right','Alternate when the tick crosses green. Q slows play.'],
            ['Up / down','Choose an exposed find.'],
            ['Space','Bag it. Stones are worth nothing.']]],
        darts:['Aim','Hold steady · Release throw','Beat the Rais’s chalk mark in three throws.',[
            ['Arrows','Aim. Hold Space for finer adjustments.'],
            ['Space','Release when steady. The dart hits the crosshair.'],
            ['Score','Outer band doubles, inner band triples. Bull scores 50, its ring 25.']]],
        tea:['Kettle height','Hold to pour','Fill the glass between the gold marks and give it a head of foam.',[
            ['Up / down','Lift the spout first. Lower it as the glass fills.'],
            ['Space','Hold to pour. Let go between the marks.'],
            ['Foam','Stay between the height marks to build foam without splashing.']]],
        race:['Change lane','Time the stride','Reach the gate first. You get one try. Leaving after the start counts as losing.',[
            ['Up / down','Dodge hazards. Change lanes to pass the bay.'],
            ['Space','Press on green. Two misses break her stride.'],
            ['Breath','Rest or follow the bay. Four clean beats restore breath.'],
            ['Choices','At three turns use Up or Down, then Space.']]]
    };
    function card(A,S,w,h){
        const start=S.howto,meta=info[S.kind],W=min(392,w-14),x=(w-W)>>1;
        const body=Txt.wrap(start?meta[2]:S.line,W-32);
        const rows=start?meta[3].map(([key,value])=>[key,Txt.wrap(value,W-106)]):[];
        const total=body.length+rows.reduce((n,r)=>n+r[1].length,0);
        const lh=min(13,floor((h-57-rows.length*4)/max(1,total))),H=53+total*lh+rows.length*4,y=start?(h-H)>>1:h-H-7;
        A.r(0,0,w,h,start?'#020716ad':'#0406153a');panel(A,x,y,W,H,gold);
        A.r(x+4,y+4,W-8,16,'#222e4b');
        gem(A,x+15,y+12,4,gold);gem(A,x+15,y+12,2,ink);
        text(A,start?Mini.G.title:S.big||'FIELD NOTES',x+25,y+6,light,'left',W-(start?116:36));
        if(start)text(A,'HOW TO PLAY',x+W-13,y+6,teal,'right');
        let v=y+24;
        for(const s of body){text(A,s,x+14,v);v+=lh;}
        for(const [key,lines] of rows){
            v+=4;text(A,key,x+14,v,gold);
            for(const s of lines){text(A,s,x+91,v,muted);v+=lh;}
        }
        A.hl(x+12,y+H-21,W-24,line);
        if(start||S.endT>.5)text(A,start?'SPACE  Start          ESC  Not yet':'SPACE  Continue',w>>1,y+H-17,teal,'center');
    }
    function heading(A,S,w,h,right){
        A.r(0,0,w,21,ink).hl(0,21,w,brass).hl(0,h-20,w,line).r(0,h-19,w,19,ink);
        gem(A,12,11,5,gold);gem(A,12,11,3,navy);gem(A,12,11,1,teal);
        text(A,Mini.G.title,24,5,light);
        text(A,right,w-11,5,teal,'right',max(28,w-Txt.width(Mini.G.title)-46));
        const [key,act]=info[S.kind],arrow=['race','tea'].includes(S.kind)?'↑↓  ':'Arrows  ';
        const parts=[[S.choosing?'↑↓  Choose':S.kind==='sieve'?key:arrow+key,muted],['SPACE  '+(S.choosing?'Select':act),ivory],['P  Help    Q  '+(S.fieldSlow?'Slow ✓':'Slow')+'    ESC  '+(S.kind==='race'?'Pull up':'Leave'),muted]];
        const gap=w<390?8:19,scale=min(1,(w-14-gap*2)/parts.reduce((n,p)=>n+Txt.width(p[0])+2,0));
        const sizes=parts.map(p=>floor((Txt.width(p[0])+2)*scale));
        let x=round((w-sizes.reduce((n,v)=>n+v,0)-gap*2)/2);
        parts.forEach(([s,c],i)=>{text(A,s,x,h-16,c,'left',sizes[i]);x+=sizes[i]+gap;});
    }

    function dartFace(){
        if(board)return board;
        const [c,g]=mk(212,212),A=pa(g),R=DART_RINGS;
        g.translate(106,106);
        for(const [r,color]of [[105,ink],[104,brass],[103,light],[102,'#362937'],[100,'#1b1c30'],[87,brass]])A.ell(0,0,r,r,color);
        for(let y=-86;y<=86;y++)for(let x=-86;x<=86;x++){
            const d=hypot(x,y);if(d>DART_R)continue;
            const f=((Math.atan2(x,-y)/TAU+1+1/40)%1)*20,k=floor(f),even=!(k%2);
            const band=d>=R.d0||d>=R.t0&&d<=R.t1;
            const c=d<=R.bull?'#ec5038':d<=R.outer?'#239a81':band?(even?'#d34b44':'#178579'):even?'#292636':'#f2d6a6';
            const wire=d>R.outer&&(abs(f-round(f))*d<1.14||[R.t0,R.t1,R.d0].some(r=>abs(d-r)<.38));
            A.px(x,y,wire?'#b48869':c);
            const v=hash2(x+142,y+187);
            if(v<.17||v>.91)A.px(x,y,v<.17?'#130d2028':'#ffebbb24');
        }
        for(let i=0;i<20;i++){
            const a=i*TAU/20;
            text(A,DART_ORDER[i],round(sin(a)*94),round(-cos(a)*94)-6,ivory,'center');
            A.px(round(sin(a+.16)*100),round(-cos(a+.16)*100),gold);
        }
        return board=c;
    }
    function darts(A,S,w,h){
        material(A,w,h,false);
        const g=A.g,cy=(h>>1)+1,scale=min(1,(h-46)/212,(w-96)/212);
        const cx=round(w*.46),edge=cx+round(106*scale),bx=edge+6,bw=min(w-bx-8,114);
        if(cx-106*scale>48)lamp(A,round((cx-106*scale)/2),cy-36,S.t);
        g.save();g.translate(cx,cy);g.scale(scale,scale);
        A.ell(3,6,108,106,'#0c081a88');g.drawImage(dartFace(),-106,-106);
        function dart(x,y){
            x=round(x);y=round(y);
            A.line(x+1,y+2,x+10,y+13,'#130d2280').line(x,y,x+9,y+10,ink).line(x+1,y,x+9,y+9,ivory)
                .poly([[x+6,y+6],[x+11,y+8],[x+14,y+13],[x+9,y+12]],'#e65441').line(x+8,y+7,x+12,y+10,gold);
        }
        for(const d of S.darts)dart(d.x,d.y);
        if(S.fly){const q=1-S.fly.t/.22;dart(S.fly.x+q*60,S.fly.y+q*90);}
        else if(!S.result&&!S.howto){
            const amp=S.amp==null?19:S.amp,[u,v]=MINIS.darts.sway({...S,amp});
            const x=round(S.ax+u),y=round(S.ay+v),color=S.steady>1.7?red:S.steady>=.85?teal:ivory;
            for(let k=0;k<round(amp)*7;k++){
                const t=TAU*k/(round(amp)*7),X=round(S.ax+cos(t)*round(amp)),Y=round(S.ay+sin(t)*round(amp));
                A.px(X+1,Y+1,ink).px(X,Y,'#80d9ff');
            }
            for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){
                A.line(x+2*i+1,y+2*j+1,x+7*i+1,y+7*j+1,ink).line(x+2*i,y+2*j,x+7*i,y+7*j,color);
            }
            A.px(x,y,color);
        }
        g.restore();
        const y=cy-58,mid=bx+(bw>>1);
        panel(A,bx,y,bw,116,brass,'#18222e');
        text(A,'SCORE',mid,y+8,teal,'center',bw-9);
        const img=Txt.make(String(S.score),ivory,Txt.BIG);
        g.drawImage(img,mid-(img.width>>1),y+19);A.hl(bx+6,y+48,bw-12,line);
        text(A,'THE RAIS',mid,y+53,muted,'center',bw-9);text(A,S.best,mid,y+66,gold,'center');
        for(let j=0;j<3;j++){
            const x=mid+(j-1)*floor(bw/4);
            if(j<S.darts.length)text(A,String(S.darts[j].v),x,y+88,light,'center');
            else A.line(x-3,y+102,x+3,y+86,ivory).r(x,y+85,5,6,'#e95548').px(x+1,y+86,light);
        }
        const length=bw-18,X=bx+9,Y=y+107;
        A.r(X,Y,length,3,line).r(X+round(length*.34),Y,round(length*.34),3,teal)
            .r(X+round(length*.68),Y,length-round(length*.68),3,red);
        gem(A,X+round(length*clamp(S.steady/2.5)),Y+1,3,ivory);
        if(S.holding){
            if(S.steady>1.7)return 'SHAKING';
            if(S.steady<.85)return 'STEADYING';
            // Same sample as the release handler, before the next tick.
            const [u,v]=MINIS.darts.sway(S),[points,zone]=dartScore(S.ax+u,S.ay+v);
            return zone+(String(points)===zone?'':'  ·  '+points)+'    RELEASE';
        }
        return S.pop&&S.pop.t<1.2?S.pop.s:S.darts.length===2?'1 DART LEFT':(3-S.darts.length)+' DARTS LEFT';
    }
    function relief(A,kind,x,y){
        const c='#3b2632',b='#855137',p='#f9d081';
        const g=A.g;g.save();g.translate(x,y);
        if(kind==='owl'){
            A.ell(0,3,6,6,c).ell(0,2,4,5,b).ell(0,-4,7,5,c);
            for(const i of [-1,1]){
                A.line(i*6,-4,i*7,-10,c).line(i*5,-7,i*7,-10,c)
                    .ell(i*3,-4,2,2,p).px(i*3,-4,c).line(i*5,1,i*7,7,c)
                    .vl(i*2,7,4,c).hl(i*2-1,10,4,c);
                for(let j=1;j<=5;j+=2)A.hl(i*2-1,j,2,p);
            }
            A.px(0,-2,p).px(0,-1,p);
        }else if(kind==='eye'){
            A.poly([[-11,-3],[-4,-6],[3,-6],[11,-1],[4,2],[-4,2]],c)
                .poly([[-8,-3],[-4,-5],[2,-5],[8,-1],[3,0],[-4,0]],p).ell(0,-3,3,3,c).px(1,-4,light)
                .line(-10,-7,4,-8,c).line(4,-8,10,-5,c).line(-3,1,-7,7,c).line(-4,1,-8,7,c)
                .line(0,2,2,7,c).line(2,7,7,8,c).line(7,8,9,5,c).hl(6,5,4,c);
        }else if(kind==='serpent'){
            A.ell(-5,-3,4,6,c).ell(-7,-7,4,2,c).px(-9,-7,p).line(-6,-4,-3,-1,b).line(-6,-1,-4,1,p);
            for(let j=0;j<16;j++){
                const u=j-5,v=round(4+sin(j*.59)*2);
                A.vl(u,v,j<13?3:2,c);
                if(j%3===1)A.px(u,v,b);
            }
        }else{
            A.ell(1,0,7,4,c).ell(-6,-3,4,5,c).r(-10,-5,5,4,b).r(-11,-3,4,2,c).px(-9,-4,light)
                .r(-7,1,3,6,c).hl(-10,7,6,c).r(5,1,3,6,c).hl(2,7,6,c).r(0,1,1,6,c)
                .line(6,-1,10,0,c).vl(10,-6,7,c).ell(9,-6,1,2,c).line(-4,-5,-5,-8,c);
        }
        g.restore();
    }
    function seal(A,S,w,h){
        material(A,w,h,true);
        const footer=S.noteT>0||sflag('trenchA')?20:0;
        const x=w>>1,y=((h-footer)>>1)+1,sz=min(1,(h-47-footer)/213,(w-12)/246),g=A.g;
        const live=S.awake,core=live?gold:brass,pulse=reduced()?0:sin(S.t*6);
        g.save();g.translate(x,y);g.scale(sz,sz);
        for(const k of [-1,1]){
            A.r(k*126-6,-112,13,224,'#32212a').r(k*126-5,-112,10,224,'#633730').vl(k*126-4,-112,224,'#a15b36');
            for(let j=0;j<9;j++)A.r(k*126-2,j*24-96,4,2,ink);
            if(w>358)lamp(A,k*157,-22,S.t);
        }
        const ring=(r,c)=>A.ell(0,0,r,r,c);
        ring(84,'#261d2a');ring(82,'#8c5a45');ring(80,'#372737');ring(73,brass);
        ring(71,'#e4bc80');ring(69,'#89553c');ring(67,'#222137');ring(63,'#aa7145');ring(60,'#403345');ring(51,ink);
        ring(49,'#da9860');ring(47,'#715044');ring(45,'#302439');
        for(let i=0;i<96;i++){
            const t=i/96*TAU,u=sin(t),v=-cos(t);
            A.line(round(u*74),round(v*74),round(u*79),round(v*79),i%4?'#68474a':gold);
            if(i%4===0){
                const a=round(u*56),b=round(v*56),on=live&&i/96<S.energy;
                gem(A,a,b,4,ink);gem(A,a,b,3,on?gold:'#866055');A.px(a-1,b-1,on?ivory:'#b99774');
                A.line(round(u*29),round(v*29),round(u*42),round(v*42),'#5d4240');
                gem(A,round(u*41),round(v*41),2,live?brass:'#806353');
            }
        }
        if(live)glow(A,0,0,62,'#ff9935',.58+pulse*.1);
        ring(29,ink);ring(27,gold);ring(26,'#793327');ring(24,core);ring(21,live?'#ffbd43':'#9f592e');
        A.ell(-4,-5,15,14,live?'#ffe887':'#d38c43').ell(-10,-12,4,2,ivory);
        A.ell(0,-6,6,8,'#583128').ell(0,-6,3,5,core).r(-2,1,5,16,'#583128').r(-10,1,21,4,'#583128');
        for(let i=0;i<4;i++){
            const a=round(sin(i*PI/2)*83),b=round(-cos(i*PI/2)*83);
            const f=S.flash.find(q=>q.i===i),lit=live&&SEAL_ORDER.indexOf(S.pos[i])<S.input;
            const c=f?(f.ok?light:red):lit?gold:'#e9d0a1';
            A.ell(a,b+2,20,20,ink).ell(a,b,19,19,'#704135').ell(a,b,18,18,i===S.sel?teal:brass)
                .ell(a,b,16,16,ink).ell(a,b,15,15,'#83563c').ell(a,b-1,14,14,c);
            relief(A,S.pos[i],a,b-1);
            if(i===S.sel)focus(A,a,b,21,teal);
        }
        text(A,'ΠΕΤΑΜΟΥΝ',66,-97,'#efd0a6','center');
        if(S.dart){
            const d=round(min(1,S.dart/.2)*166)-118;
            A.r(d,41,22,2,light).poly([[d+22,38],[d+30,42],[d+22,46]],ivory).r(d,39,6,6,'#b52f36');
        }
        g.restore();
        if(S.noteT>0||sflag('trenchA')){
            const msg=S.noteT>0?S.note:'Miriam’s page · owl, eye, serpent, lion';
            const L=min(w-12,Txt.width(msg)+20);
            panel(A,(w-L)>>1,h-41,L,18,brass);
            text(A,msg,x,h-38,ivory,'center',L-14);
        }
        const glyph=S.pos[S.sel].toUpperCase();
        return S.dart?'DART':live?glyph+'   ·   '+S.input+' / 4   ·   '+Math.ceil(S.energy*10)+'s':glyph+'   ·   ASLEEP';
    }
    function rim(A,x,y,w,h){
        A.r(x-11,y-9,w+22,h+24,'#190f23a8').r(x-10,y-10,w+20,h+20,'#241529').r(x-9,y-9,w+18,h+18,'#865034')
            .hl(x-8,y-8,w+16,'#efae62').hl(x-8,y+h+7,w+16,'#442433').vl(x-8,y-7,h+14,'#df9556').vl(x+w+7,y-7,h+14,'#563331');
        for(const v of [y-6,y+h+2])for(let i=0;i<w;i+=11){
            A.hl(x+i,v+round(hash2(i,v)*3),4+floor(hash2(v,i)*7),i%2?'#a7663f':'#623428');
        }
        for(const i of [x-5,x+w+4])for(const j of [y-5,y+h+4]){
            A.r(i-4,j-4,9,9,'#402336').r(i-3,j-3,7,7,brass).hl(i-3,j-3,7,light).ell(i,j,2,2,ink).r(i-1,j-1,2,2,gold);
        }
    }
    function sieve(A,S,w,h){
        material(A,w,h,false);
        const W=min(w-50,336),H=min(h-102,166),x=((w-W)>>1)+(reduced()?0:round(sin(S.t*60)*S.shake*4)),y=((h-H)>>1)-12;
        for(const l of [-1,1]){
            const u=l===1?x+W:x-21;
            A.r(u,y+(H>>1)-18,21,36,ink).r(u+2,y+(H>>1)-16,17,32,'#c47940').r(u+5,y+(H>>1)-11,11,22,ink);
        }
        rim(A,x,y,W,H);
        const key=W+'/'+H+'/'+S.progress;
        if(!bed||bed.key!==key){
            const [c,g]=mk(W,H),a=pa(g),r=rng('Giza spoil');
            a.r(0,0,W,H,'#261d29');
            for(let j=0;j<H;j+=5)a.hl(0,j,W,'#716573').hl(0,j+1,W,'#392f3c');
            for(let i=0;i<W;i+=5)a.vl(i,0,H,'#7b7880').vl(i+1,0,H,'#443c43');
            const soil=1-S.progress;
            for(let j=0;j<H;j++)for(let i=0;i<W;i++){
                const d=hypot((i-W/2)/W,(j-H/2)/H),q=hash2(floor(i/6),floor(j/5)),v=r();
                if(v*.43+q*.22+d*.56>soil)continue;
                a.px(i,j,v>.62?'#935234':q>.88?'#b66737':v<.16?'#f1b864':'#d08a4a');
            }
            for(let k=0;k<round(100*soil);k++){
                const u=floor(r()*W),v=floor(r()*H);
                a.ell(u,v,2,1,'#663634').hl(u-1,v-1,3,light);
            }
            a.r(0,0,W,4,'#120d1f68').r(0,4,4,H,'#120d1f44');
            bed={key,c};
        }
        A.g.drawImage(bed.c,x,y);
        const live=MINIS.sieve.live(S),on=live[S.sel];
        const item=f=>{
            const u=x+round(f.x*W),v=y+round(f.y*H);
            A.ell(u+1,v+4,12,5,'#150d21ac');
            if(f===on){glow(A,u,v,20,'#ffefb2',.51);focus(A,u,v,14,ivory);}
            A.g.drawImage(sieveIconBig(f.kind),u-16,v-12);
            if(f.kind==='key')A.hl(u-3,v-1,14,light).hl(u-8,v-4,5,light).px(u+10,v+2,gold);
        };
        for(const f of live)if(f!==on)item(f);
        if(on)item(on);
        for(const p of S.pop)if(p.t<1)text(A,p.s,x+round(p.f.x*W),y+p.f.y*H-17-p.t*14,light,'center');
        const B=(w-W)>>1,V=y+H+17;
        panel(A,B-6,V,W+12,26,brass);
        text(A,'SIFTED',B+3,V+7,muted);
        const span=round(W*.26);
        bar(A,B+51,V+10,span,S.progress);
        if(S.progress<1){
            const x=B+51,v=V+4,p=x+round(span*min(1,S.stroke/.75));
            A.hl(x,v,span,line).r(x+round(.12/.75*span),v-1,round(.46/.75*span),2,teal);
            if(S.last)A.vl(p,v-3,6,ivory);
            for(let i=0;i<4;i++)A.r(x+i*6,V+20,5,2,i<S.chain?gold:line);
        }
        text(A,on?(on.def?on.def.name:'A stone'):'Shake the mesh',B+W-4,V+7,on?light:ivory,'right',floor(W*.72)-64);
        const cue=S.cueT>0?S.cue:S.progress>=1?'Mesh clear':!S.last?'Shake left or right':(S.chain>1&&S.stroke<=.58?'In rhythm   ':'')+(S.last<0?'Right →':'← Left');
        return cue+'    ·    '+max(0,Math.ceil(S.time))+'s    ·    '+S.earned+' EGP';
    }
    function tea(A,S,w,h){
        const g=A.g,t=S.t,cx=round(w*.45),base=h-52,H=min(75,round(h*.285)),level=round(H*min(1,S.level)),foam=round(S.foam*10*min(1,S.level*3));
        sky(A,w,base-7,t);
        for(let j=base-7;j<h;j+=11){
            A.r(0,j,w,11,'#633237').hl(0,j,w,brass).hl(0,j+10,w,'#361d2f');
            for(let i=0;i<32;i++)A.hl(floor(hash2(i,j)*w),j+i%8+1,17,'#db7a4a45');
        }
        const tray=min(113,cx-20);
        A.ell(cx,base+6,tray+2,18,ink).ell(cx,base+4,tray,17,brass).ell(cx,base+2,tray,16,light)
            .ell(cx,base+2,tray-4,14,'#934830').ell(cx,base+2,tray-7,12,'#dda352').ell(cx,base+1,tray-13,10,'#ab6937');
        for(let k=0;k<62;k++){
            const a=k/62*TAU;
            gem(A,round(cx+(tray-10)*cos(a)),round(base+2+11*sin(a)),1,k%2?light:brass);
        }
        for(const u of [-61,-40]){
            A.r(cx+u-7,base-24,14,24,ink).r(cx+u-6,base-23,12,22,'#aecbca').r(cx+u-5,base-20,10,18,'#a04424')
                .r(cx+u-5,base-20,10,3,'#ffdc89').vl(cx+u-4,base-17,12,ivory).hl(cx+u-6,base-6,12,gold);
        }
        for(let i=0;i<9;i++){
            const x=cx+46+i*3,y=base-5-(i%4)*3;
            A.line(cx+41,base,x,y,'#38634c').ell(x,y,5,3,'#30624c').ell(x+1,y-2,4,2,i%2?'#82b955':'#53a36e').px(x-1,y-3,'#c4db77');
        }
        if(w>=368)lamp(A,27,base-24,t);
        const glass=base-H;
        A.ell(cx,base+2,16,3,ink);
        for(let j=0;j<=H;j++){
            const u=10+round(j/H*5),y=base-j;
            const col=j<4?'#adcdd4':j<level?j<level*.38?'#762528':j<level*.72?'#b44c22':'#ea8325':j<level+foam?'#ffefa2':'#effafc24';
            A.hl(cx-u,y,u*2,col).px(cx-u,y,'#f3eee0').px(cx+u,y,'#729fae').px(cx-u+2,y,j<level?'#f5a343':'#b7d8de');
        }
        A.hl(cx-16,glass,33,light).hl(cx-10,base-4,21,ivory);
        for(let j=0;j<7;j++)gem(A,cx-9+j*3,base-11,1,gold);
        for(const f of [.78,.94])for(const k of [-1,1])A.r(cx+18*k-(k<0?7:0),base-round(H*f),7,2,light);
        A.line(cx+7,base-15,cx+17,glass-9,'#517e4a').ell(cx+16,glass-8,4,4,'#5fc177').ell(cx+20,glass-12,5,3,'#b6d65e');
        for(let i=0;i<9&&level>10;i++)A.px(cx-7+i*2,base-6-floor((i*7+t*16)%(level-6)),'#ffbb61');
        const ky=glass-14-round(S.h*max(8,glass-69)),kx=cx-61;
        g.save();g.translate(kx,ky);
        const metal=['#75422c','#b56734','#ea9f48','#ffd989','#fff2b2'];
        A.ell(-23,-3,14,16,ink).ell(-23,-3,12,14,brass).ell(-23,-3,9,11,'#292343');
        A.poly([[-kx,-ky],[-kx+52,-ky],[-30,-23],[-36,-8],[-kx,-38]],'#1b293e')
            .poly([[-kx+4,-ky],[-kx+44,-ky],[-31,-23],[-37,-12],[-kx,-43]],'#304a67')
            .line(-kx+43,-ky,-32,-23,'#65839b')
            .poly([[-56,-19],[-42,-33],[-29,-22],[-35,-10]],'#45627b')
            .line(-47,-16,-35,-26,'#db984e').line(-45,-15,-34,-24,light)
            .r(-43,-21,12,13,'#75412e').r(-41,-19,10,9,'#d98f55');
        for(let j=-18;j<=-9;j+=3)A.hl(-37,j,8,light);
        A.ell(0,0,23,17,ink);
        for(let j=-15;j<16;j++){
            const u=round(22*Math.sqrt(1-j*j/264));
            for(let i=-u;i<=u;i++)A.px(i,j,metal[round(clamp(.81-.7*abs(i/u+.26)-j*.014+.13*sin(i*.6))*4)]);
        }
        for(const j of [-11,7,10])A.hl(-17,j,35,j===7?light:'#804226');
        for(let j=-16;j<=16;j+=4)gem(A,j,3,1,'#734029');
        A.r(-15,-17,31,4,'#78412e').hl(-14,-17,29,light).ell(0,-18,10,3,brass).ell(0,-22,4,3,gold);
        const sy=S.pouring?4:-9;
        A.poly([[16,-7],[30,-3],[43,sy-4],[49,sy-5],[46,sy+1],[32,sy+5],[18,8]],'#b56a37');
        A.line(17,-7,30,-3,light).line(30,-3,47,sy-5,light).hl(43,sy-5,7,ivory);g.restore();
        if(S.pouring){
            const top=base-max(4,level+foam),from=ky+sy;
            for(let y=from;y<=top;y++){
                const k=(y-from)/max(1,top-from),x=cx-15+round(15*Math.sqrt(k));
                A.hl(x-1,y,3,'#d06c24').px(x-1,y,(y+floor(t*57))%4?gold:light);
            }
            for(const d of S.drops)A.r(cx+d.x,base-level+d.y,2,2,gold);
        }
        const X=cx+36,Y=max(27,glass-33),B=min(137,w-X-6),limit=S.limit||.85;
        panel(A,X,Y,B,63,brass);
        for(const [j,key,v,a,b]of [[0,'GLASS',S.level,.78,.94],[1,'FOAM',S.foam,.5,1],[2,'HEIGHT',S.h,.45,limit]]){
            text(A,key,X+7,Y+8+j*17,muted);bar(A,X+55,Y+11+j*17,B-65,v,j===2&&S.h>limit?red:j===0?S.level>=.78?teal:gold:teal,a,b);
        }
        if(S.topUp>0)return 'TOP UP  ·  '+Math.ceil(S.topUp)+'s';
        if(!S.pouring)return 'AIM BETWEEN THE MARKS';
        if(S.level>=.78)return 'RELEASE NOW';
        if(S.h>limit)return 'SPLASH  ·  LOWER THE SPOUT';
        return S.h<.45?'RAISE THE KETTLE':S.foam>=.5?'FOAM READY':'FOAM IS RISING';
    }

    function race(A,S,w,h){
        const y=h-99,cam=S.me-w*.38,cx=w>>1;
        sky(A,w,y,S.t,cam);
        A.r(0,y,w,h-y,'#753e37');
        for(let i=0;i<3;i++){
            const fy=y+15*i+2;
            A.r(0,fy,w,15,i%2?'#cf8954':'#e0a365').hl(0,fy,w,'#915344');
            for(let k=0;k<64;k++)A.hl(round(((k*47-cam)%w+w)%w),fy+3+(k*7+i)%11,1+k%5,k%2?'#f0bd79':'#b7774e');
            for(let k=round(-cam%24);k<w;k+=24)A.hl(k,fy,11,'#ffda87');
        }
        for(const d of [0,RACE_LEN*.5,RACE_LEN]){
            const x=round(d-cam);
            if(x<-50||x>w+50)continue;
            if(d===RACE_LEN*.5)A.r(x-10,y-15,19,14,'#9c7862').hl(x-10,y-15,19,ivory).r(x+5,y-9,15,9,'#785953');
            else{
                A.r(x-2,y-41,4,89,'#4e282a').r(x-33,y-41,4,43,'#5e3432').r(x-33,y-41,36,8,brass);
                for(let k=0;k<6;k++)A.r(x-33+6*k,y-41,6,7,k%2?ivory:ink);
                for(let k=0;k<5;k++)A.r(x+5+k*6,y-10,5,10,k%2?'#623648':'#355775').ell(x+7+k*6,y-13,2,3,'#d18b52');
            }
        }
        // Lane-specific warning pennants move with carts and the dog.
        const items=[];
        for(const o of S.obs)if(!o.hit&&o.d-S.me>22&&o.d-S.me<133){
            const u=round(o.d-cam),v=y+round(o.y*15)+14;
            const danger=round(o.y)===round(S.laneT);
            A.r(u-9,v,19,2,ink).hl(u-8,v,17,danger?red:light);
            if(danger){
                A.poly([[u-5,v-24],[u+5,v-24],[u,v-17]],ink);
                A.poly([[u-3,v-23],[u+3,v-23],[u,v-19]],red);
            }
        }
        for(const o of S.obs)if(o.d>cam-48&&o.d<cam+w+48)
            items.push([o.y,()=>raceObstacle(A,o.kind,round(o.d-cam),y+14+round(o.y*15),S.t,o.ph)]);
        function mount(d,lane,me){
            const x=round(d-cam)-15,Y=y+14+round(lane*15),f=d/6;
            const body=me?'#eae1c8':'#b96535',shade=me?'#938794':'#723731',mane=me?'#504353':'#361f31';
            A.ell(x,Y,18,3,'#4923356b');
            const bob=round(1.5*abs(cos(f)));
            for(let i=0;i<4;i++){
                const X=x+(i<2?-8:7)+(i%2)*3,q=f+i*2.4,v=Y-round(max(0,sin(q))*5);
                A.line(X,Y-11,X+round(cos(q)*3),v-4,shade).line(X+round(cos(q)*3),v-4,X+round(cos(q)*6),v,mane);
                A.hl(X+round(cos(q)*6)-1,v,3,ink);
            }
            const u=Y-13-bob;
            A.poly([[x-10,u-3],[x-21,u-5],[x-26,u+4],[x-17,u],[x-11,u+2]],mane);
            A.ell(x,u,12,6,shade).ell(x,u-2,12,5,body)
                .poly([[x+4,u],[x+10,u-12],[x+14,u-11],[x+11,u+3]],body)
                .line(x+5,u-6,x+10,u-13,mane).ell(x+13,u-11,4,3,body)
                .line(x+12,u-14,x+10,u-16,body).r(x+14,u-10,5,3,shade).px(x+14,u-12,ink).line(x+15,u-8,x+5,u-9,ink);
            A.r(x-7,u-6,11,6,me?'#167073':'#7f3242').hl(x-6,u-2,10,gold);
            if(me){
                const p=GizaArt.preview(Game.player.sheet,DIR.right);
                A.g.drawImage(p,6,2,32,26,x-12,u-22,20,17);
            }else{
                A.r(x-5,u-15,7,10,ink).ell(x,u-17,3,3,'#b37046').r(x-4,u-21,8,4,ivory);
            }
            A.line(x-1,u-5,x+3,u-2,ink).r(x+2,u-2,3,5,mane).hl(x+2,u+3,4,gold);
            for(let j=0;j<7;j++)A.r(x-11-((j*11+round(d*.7))%22),Y-(j%3)*2,3,1,me&&S.stumble?'#ffdf88':'#f7c6869a');
        }
        items.push([S.bayLaneY+.01,()=>mount(S.bay,S.bayLaneY,false)],[S.lane+.02,()=>mount(S.me,S.lane,true)]);
        items.sort((a,b)=>a[0]-b[0]).forEach(it=>it[1]());
        const length=w-42;
        A.r(21,28,length,3,ink);
        for(const f of [0,.5,.8,1])A.vl(21+round(f*length),26,7,gold);
        gem(A,21+round(length*clamp(S.bay/RACE_LEN)),28,3,'#e37d55');
        gem(A,21+round(length*clamp(S.me/RACE_LEN)),31,3,ivory);
        const cy=h-38,rad=round(7+22*(1-S.phase));
        if(!S.choosing){
            const beat=S.stumble>0?red:S.pressed?line:S.saddle===2?teal:S.saddle?light:gold;
            text(A,'BREATH',10,cy-5);bar(A,62,cy-2,min(90,cx-97),S.stam/100,S.stam>35?teal:red);
            A.ell(cx,cy,10,10,beat).ell(cx,cy,7,7,ink).r(cx-2,cy-4,5,6,light).r(cx-3,cy+1,7,3,'#b28153');
            if(S.stumble<=0)for(let k=0;k<28;k++){
                const a=TAU*k/28;
                A.r(cx+round(cos(a)*rad),cy+round(sin(a)*rad*.66),2,2,S.pressed?'#998f9f':S.saddle?beat:ivory);
            }
            const trail=S.bayLane===round(S.lane)&&S.bay-S.me>8&&S.bay-S.me<(S.draft?95:60);
            text(A,S.boxed?'PASS  ↑↓':S.judgeT>0?S.judge:trail?'SLIPSTREAM':'',cx+34,cy-6,S.boxed||S.judge==='MISS'&&S.judgeT>0?red:light);
            if(S.chain>0)for(let k=0;k<4;k++)gem(A,w-42+k*9,cy,3,k<((S.chain-1)%4)+1?teal:line);
        }
        if(S.sayT>0&&S.say){A.r(0,37,w,16,'#101632c9');text(A,S.say,cx,39,light,'center',w-10);}
        if(S.choosing){
            const m=RACE_MOMENTS[S.m],W=min(w-14,396),x=(w-W)>>1;
            const rows=m.opts.map((o,i)=>Txt.wrap(S.m===1&&i===0
                ? (S.chain>=2&&S.stam>=18&&S.stumble<=0?'Cut inside. Her stride is steady.':'Cut inside. Her footing is poor.')
                : o[0],W-40)),head=Txt.wrap(m.text,W-24);
            const H=21+head.length*12+rows.reduce((n,r)=>n+r.length*12+6,0);
            let v=(h-H)>>1;
            panel(A,x,v,W,H,brass);
            v+=8;for(const ln of head){text(A,ln,x+12,v,light);v+=12;}
            v+=6;rows.forEach((r,i)=>{
                if(i===S.csel){
                    A.r(x+7,v-2,W-14,r.length*12+4,'#145d63');gem(A,x+15,v+4,3,gold);
                }
                for(const s of r){text(A,s,x+24,v,i===S.csel?ivory:muted);v+=12;}
                v+=6;
            });
        }
        return S.choosing?'CHOOSE YOUR PACE':'QUARRY ROAD    '+round(100*clamp(S.me/RACE_LEN))+'%';
    }
    const paint={darts,seal,tea,sieve,race},original=Mini.draw;
    Mini.draw=function(g){
        const S=this.cur;
        if(!S||(!area().giza&&S.kind!=='sieve')||!Object.prototype.hasOwnProperty.call(paint,S.kind))return original.call(this,g);
        const w=max(Game.VW,310),h=max(Game.VH,202),small=w!==Game.VW||h!==Game.VH;
        const a=pa(small?mk(w,h)[1]:g);
        a.g.save();
        const status=paint[S.kind](a,S,w,h);
        heading(a,S,w,h,status);
        if(S.howto||S.result)card(a,S,w,h);
        a.g.restore();
        if(small)g.drawImage(a.g.canvas,0,0,Game.VW,Game.VH);
    };
})();
