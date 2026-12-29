// Pharaoh's lentils. A separate Giza activity uses Mini's normal input
// lock, leave handling, result callback and the existing five field finds.
(() => {
    const {abs,min,max,round,floor,cos,sin,hypot,PI,atan2}=Math, TAU=PI*2;
    const K=MINIS.fossil, oldStart=K.start,oldUpdate=K.update,oldDraw=Mini.draw;
    const ink='#0a0e20',navy='#111c33',edge='#42546d',gold='#f6bc68',warm='#ffd991',
        paper='#fff5db',muted='#b5c5d9',mint='#68e5c4',red='#ff9470';
    const R=57,D=R*2+4,O=D/2, centres=[PI*1.16,PI*1.83,PI*.495];
    const reduced=()=>Game.set.motion===1;
    const zeroToOne=n=>max(0,min(1,n));
    const fixed=new WeakMap();
    function seam(S,i=S.at) {
        const a=centres[i]+S.rotation;
        return [round(cos(a)*53),round(sin(a)*S.ry*.92)];
    }
    function spray(S,x,y,count,strong=false) {
        const r=rng('chips'+S.t);
        for(let j=0;j<count;j++){
            const a=r()*TAU,v=(strong?98:52)*(.24+r()*.7);
            S.dust.push({x,y,vx:v*cos(a),vy:v*sin(a)-27,age:0,r:strong?1+floor(r()*3):1});
        }
    }
    // Exposed patches stay clear. The final dusting completes once the
    // whorls are legible, without requiring the last isolated grains.
    function sweep(S){
        const x=round(S.x),y=round(S.y),before=S.left;
        for(let j=max(0,y+O-16);j<min(D,y+O+17);j++){
            for(let i=max(0,x+O-20);i<min(D,x+O+21);i++){
                const k=j*D+i;
                if(!S.sand[k])continue;
                const u=i-O-x,v=j-O-y;
                if(u*u/400+v*v/256>1+hash2(i,j)*.1)continue;
                S.sand[k]=0;S.left--;
            }
        }
        if(S.left===before)return;
        S.clean=min(1,(S.total-S.left)/S.goal);
        if(S.brushTone<=0){
            Sfx.tone(620+S.clean*280,.046,'triangle',.023,180);
            spray(S,x,y,4);S.brushTone=.09;
        }
        if(S.clean===1){
            S.phase='lift';
            Sfx.get();
            Mini.finish({ok:true,cracks:S.cracks},S.cracks?'A fine fracture crosses the whorls. The shell came out intact.':
                'The last veil of dust lifts. The chambers curl around a centre smaller than a grain of sand.',S.cracks?'RECOVERED':'PERFECT SPECIMEN');
        }
    }
    K.start=function(opts){
        if(!area().giza)return oldStart.call(this,opts);
        const n=min(5,1+Object.keys(Game.taken||{}).filter(k=>k.startsWith('c1p_fossil')).length);
        const sand=new Uint8Array(D*D),ry=[43,49,41,46,51][n-1];let total=0;
        for(let j=0;j<D;j++)for(let i=0;i<D;i++){
            if(hypot((i-O)/R,(j-O)/ry)<=1){sand[i+D*j]=1;total++;}
        }
        return {fieldFossil:true,n,ry,rotation:(n-1)*.29,phase:'chip',at:0,loose:[0,0,0],
            charge:0,hit:0,strain:0,cracks:0,marks:[],dust:[],message:'',timer:0,
            x:0,y:0,brushTone:0,sand,total,left:total,goal:Math.ceil(total*.84),clean:0};
    };
    function tell(S,msg){S.message=msg;S.timer=1.5;}
    function strike(S){
        const [x,y]=seam(S),q=S.charge,i=S.at;
        S.prev=i;S.hit=.23;S.charge=0;
        if(q<.19){
            S.loose[i]+=.5;
            Sfx.tone(377,.09,'triangle',.055,130);spray(S,x,y,6);
            if(S.loose[i]<1){tell(S,'One more light tap');return;}
        }else{
            S.loose[i]=1;
            if(q>.84){
                S.strain++;
                if(S.strain>1){S.cracks++;S.marks.push(i);tell(S,'Crack! Ease up.');}
                else tell(S,'Too hard. Ease up.');
            }
        }
        if(q<=.84)tell(S,'Flake released');
        Sfx.tone(165,.12,'triangle',.11,63);spray(S,x,y,19,true);
        if(S.loose.every(n=>n===1)){
            S.phase='brush';S.timer=0;Sfx.ok();
        }else{
            do S.at=(S.at+1)%3;while(S.loose[S.at]===1);
        }
    }
    K.update=function(S,dt,I,keys,pressed,released){
        if(!S.fieldFossil)return oldUpdate.call(this,S,dt,I,keys,pressed,released);
        S.hit-=dt;S.timer-=dt;S.brushTone-=dt;
        for(const d of S.dust){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=174*dt;d.age+=dt;}
        S.dust=S.dust.filter(d=>d.age<.38);
        if(S.phase==='chip'){
            if(keys.act)S.charge=min(1,S.charge+dt*.72);
            // A very quick press can arrive and be released in the same tick.
            if(released||(!keys.act&&I.ok))strike(S);
            return;
        }
        const dx=+(keys.right||I.right||false)-+(keys.left||I.left||false);
        const dy=+(keys.down||I.down||false)-+(keys.up||I.up||false);
        const step=dt*(keys.act?81:107)/max(1,hypot(dx,dy));
        S.x=max(-R,min(R,S.x+dx*step));S.y=max(-S.ry,min(S.ry,S.y+dy*step));
        // Keep the bristles over the specimen at the corners.
        const radius=hypot(S.x/R,S.y/S.ry);
        if(radius>1){S.x/=radius;S.y/=radius;}
        if(keys.act||I.ok)sweep(S);
    };

    function label(A,s,x,y,col=paper,align='left',limit=1000){
        if(!s)return;
        const img=Txt.make(String(s),col),w=min(limit,img.width);
        A.g.drawImage(img,round(x-(align==='right'?w:align==='center'?w/2:0)),round(y),w,img.height);
    }
    function gem(A,x,y,r,c){
        x=round(x);y=round(y);
        for(let i=-r;i<=r;i++)A.hl(x-r+abs(i),y+i,(r-abs(i))*2+1,c);
    }
    function panel(A,x,y,w,h,band=edge,face=navy){
        A.r(x+1,y+1,w-2,h-2,face).hl(x+3,y,w-6,band).hl(x+3,y+h-1,w-6,band)
          .vl(x,y+3,h-6,band).vl(x+w-1,y+3,h-6,band);
        for(const i of [x+2,x+w-3])for(const j of [y+2,y+h-3])gem(A,i,j,1,band);
    }

    // One connected specimen. Each chamber has a radial boundary, a
    // raised wall on the next turn of the spiral and its own mineral stain.
    function textures(S){
        if(fixed.has(S))return fixed.get(S);
        const [rock,g]=mk(232,160),A=pa(g),[shell,b]=mk(D,D),B=pa(b);
        const [veil,q]=mk(D,D),C=pa(q),[mask,mg]=mk(D,D),r=rng('nummulite '+S.n);
        const layers=[mk(232,160),mk(232,160),mk(232,160)],chips=layers.map(v=>pa(v[1]));
        const chalk=['#644034','#89583f','#a7754a','#c99863','#deb679','#efd39a','#ffecb9'];
        const stone=['#492d32','#744331','#965c3e','#b87a51','#ce9260','#e2ad75','#ffd996'];
        const nacre=['#743b28','#a65332','#cd7841','#e3a14d','#ffc96c','#ffdf95','#fff0c0','#fffcdb'];
        for(let y=-77;y<75;y++)for(let x=-109;x<109;x++){
            const u=x+116,v=y+80,theta=atan2(y,x);
            const dist=hypot(x/106,y/72)+.026*sin(theta*8+1)+.035*sin(theta*5)+.02*cos(theta*15)+r()*.014;
            if(dist>=1.01)continue;
            const grain=sin(x*.21+y*.15)+sin(y*.34+x*.19)+sin(x*.12+y*.65);
            const m=r()-.5,shade=grain*.33+m*1.25-.01*y-.003*x;
            const layer=round(3+shade);
            A.px(u,v,stone[dist>.98?0:dist>.93?y>0?1:5:min(6,max(2,layer))]);
            const dx=x/R,dy=y/S.ry,a=atan2(dy,dx),d=hypot(dx,dy);
            if(d>1.28)continue;
            const t=(a-S.rotation+TAU*2+.36+sin(d*11)*.04+sin(d*21)*.04+r()*.03)%TAU;
            const k=min(2,floor(t/(TAU/3))),edge=t%(TAU/3);
            const rim=1.15+sin(a*13)*.03+cos(a*8)*.06+m*.06;
            if(d<rim){
                A.px(u,v,d>1.1?'#59382c':'#43292a');
                const open=.22+sin(a*7)*.045+cos(a*3)*.05;
                if(d>open&&edge>.017){
                    const band=round(4.25+shade*.86);
                    const c=edge<.06||d<open+.035?1:edge>2.04||d>rim-.05?5:min(6,max(2,band));
                    chips[k].px(u,v,chalk[c]);
                }
            }
            if(d>1)continue;
            const j=x+O,i=y+O,angle=a+S.rotation;
            const radius=d+.003*cos(19*a)+.002*sin(31*a);
            const turn=radius*(4.9+.18*S.n)+angle/TAU+1;
            const ring=turn-floor(turn),rib=abs(sin(angle*round(4+d*22)+radius*12));
            let index=ring<.076?1:ring<.19?2:ring>.90?7:rib<.19?3:rib<.32?6:round(5+shade*.85);
            if(d>.935)index=d>.99?0:d>.96?y<0?7:4:2;
            if(d<.055)index=d<.031?7:1;
            B.px(j,i,nacre[min(7,max(0,index))]);
            if(m>-.43&&d<.97)C.px(j,i,chalk[max(1,min(5,round(2.25+shade)))]);
        }
        // Each limestone flake has its own contour, hairline fractures and tool marks.
        for(let i=0;i<3;i++){
            const [x,y]=seam(S,i),a=centres[i]+S.rotation,u=116+x,v=80+y;
            const l=chips[i];l.g.save();l.g.globalCompositeOperation='source-atop';
            for(const sign of [-1,1]){
                let px=u,py=v;
                for(let j=1;j<=6;j++){
                    const xx=round(u-cos(a)*j*5+sign*sin(a)*j*2+(r()-.5)*6);
                    const yy=round(v-sin(a)*j*4-sign*cos(a)*j*3+(r()-.5)*6);
                    l.line(px,py+1,xx,yy+1,'#f4cd86').line(px,py,xx,yy,'#785141');px=xx;py=yy;
                }
            }
            l.g.restore();
        }
        const t={rock,shell,veil,mask,mg,layers:layers.map(v=>v[0]),dirty:-1};
        fixed.set(S,t);return t;
    }
    function chipTool(A,x,y,power){
        const g=A.g;g.save();g.translate(x,y);
        A.ell(8,4,11,3,'#1a142750');
        A.poly([[0,1],[1,-8],[17,-35],[27,-29],[7,1]],ink)
            .poly([[2,0],[4,-8],[13,-22],[19,-18],[7,-2]],'#75909e')
            .line(3,-2,14,-21,paper).line(6,-2,17,-20,'#384f6a')
            .poly([[10,-19],[18,-34],[26,-29],[17,-15]],'#923c2b')
            .line(11,-20,18,-32,'#fb9a46').line(15,-20,21,-30,'#b75529');
        for(let i=0;i<2;i++)A.line(10+i*7,-20-i*12,18+i*7,-15-i*12,gold);
        g.translate(24-round(power*13),-35-round(power*15));
        A.poly([[-8,1],[3,-6],[39,4],[36,10]],ink).line(1,-4,37,5,'#d18b4e').line(1,-2,37,7,'#884025');
        A.poly([[-11,-7],[10,-11],[17,1],[-5,9]],ink)
            .poly([[-9,-6],[9,-9],[15,0],[-5,7]],'#7e9396').line(-9,-6,8,-9,paper)
            .line(10,-6,14,-1,'#d6deda').line(-7,4,13,-2,'#516478');
        g.restore();
    }
    function brush(A,x,y,swing){
        const g=A.g;g.save();g.translate(x+round(swing*4),y);
        A.ell(4,3,16,4,'#1c112c55');
        A.poly([[-6,2],[8,-29],[45,-51],[50,-47],[21,-19],[9,8]],ink)
            .poly([[10,-29],[44,-50],[49,-46],[18,-20]],'#a3502f')
            .line(12,-29,44,-49,'#ffc46b').line(16,-27,47,-48,'#d08342');
        for(let i=-10;i<=10;i++){
            const f=round(i*.62);
            A.line(7+f,-21+round(i*.42),i-3,3+round(i*.39)-abs(i%3),i%4?i<4?'#f3c275':'#cd8441':'#906032');
        }
        A.poly([[0,-22],[6,-31],[24,-20],[18,-11]],'#455968')
            .line(4,-30,22,-19,paper).line(3,-28,21,-17,'#96b5b6').line(1,-24,19,-13,gold);
        g.restore();
    }

    function specimen(A,S,T){
        const g=A.g;
        g.drawImage(T.shell,-O,-O);
        for(const k of S.marks){
            const [x,y]=seam(S,k);
            A.line(x,y,round(x*.72),round(y*.7),'#52293a').line(round(x*.72),round(y*.7),round(x*.59)+3,round(y*.49),'#52293a');
        }
    }
    function face(A,S,x,y,scale){
        const T=textures(S),g=A.g;
        const lift=S.phase==='lift',anim=reduced()?1:zeroToOne((S.endT||0)*1.9);
        g.save();g.translate(round(x),round(y));g.scale(scale,scale);
        if(!lift){
            A.ell(2,6,109,75,'#03081586');g.drawImage(T.rock,-116,-80);
            specimen(A,S,T);
            if(T.dirty!==S.left){
                // Erase spans, rather than redrawing the slab for every stroke.
                if(T.dirty<0)T.mg.drawImage(T.veil,0,0);
                for(let j=0;j<D;j++){
                    let i=0;
                    while(i<D){
                        if(S.sand[j*D+i]){i++;continue;}
                        const start=i;
                        while(i<D&&!S.sand[j*D+i])i++;
                        T.mg.clearRect(start,j,i-start,1);
                    }
                }
                T.dirty=S.left;
            }
            g.drawImage(T.mask,-O,-O);
            for(let k=0;k<3;k++)if(S.loose[k]!==1)g.drawImage(T.layers[k],-116,-80);
            if(!reduced()&&S.hit>0&&S.loose[S.prev]===1){
                const [u,v]=seam(S,S.prev),k=1-S.hit/.23;
                g.save();g.globalAlpha=1-k;
                g.drawImage(T.layers[S.prev],round(-116+u*k*.44),round(-80+v*k*.45-9*sin(PI*k)));
                g.restore();
            }
            for(const b of S.dust)A.r(b.x,b.y,b.r,b.r,b.r<3?paper:gold);
            if(S.phase==='chip'){
                for(let k=0;k<3;k++)if(S.loose[k]<1){
                    const [u,v]=seam(S,k);
                    gem(A,u,v,5,ink);gem(A,u,v,4,k===S.at?mint:gold);gem(A,u,v,2,ink);
                }
                const [u,v]=seam(S),r=reduced()?10:10+round(sin(S.t*5));
                for(let j=0;j<8;j++){
                    const a=PI*j/4;
                    A.r(round(u+cos(a)*r),round(v+sin(a)*r),2,2,paper);
                }
                chipTool(A,u,v,S.charge);
            }else if(!S.howto){
                if(S.clean>.56){
                    // Leave a moving glint on the largest remaining patch.
                    let bx=0,by=0,best=0;
                    for(let j=10;j<D-10;j+=9)for(let i=10;i<D-10;i+=9){
                        let n=0;
                        for(let u=-9;u<=9;u+=3)for(let v=-9;v<=9;v+=3)n+=S.sand[(j+v)*D+i+u];
                        if(n>best){best=n;bx=i-O;by=j-O;}
                    }
                    const size=reduced()?3:round(3+sin(S.t*6));
                    gem(A,bx,by,size+1,ink);
                    A.hl(bx-size,by,size*2+1,mint).vl(bx,by-size,size*2+1,mint);
                }
                for(let i=0;i<40;i++){
                    const a=TAU*i/40,xx=round(S.x+20*cos(a)),yy=round(S.y+16*sin(a));
                    A.px(xx+1,yy+1,ink).px(xx,yy,mint);
                }
                brush(A,round(S.x),round(S.y),S.act&&!reduced()?sin(S.t*28):0);
            }
        }else{
            // A dark velvet cradle takes the place of the excavation bed.
            for(let i=0;i<72;i++){
                const a=TAU*i/72,u=round(cos(a)*86),v=round(sin(a)*67);
                if(i%3===0)gem(A,u,v,i%6===0?2:1,i%6===0?gold:'#805239');
                if(i%9===0)A.line(u,v,round(cos(a)*96),round(sin(a)*74),'#9e7554');
            }
            const z=1+.18*anim;
            g.scale(z,z);A.ell(1,5,58,S.ry+1,'#010619c0');specimen(A,S,T);
            for(let j=0;j<5;j++){
                const a=S.t*.34+j*TAU/5,xx=round(cos(a)*58),yy=round(sin(a)*S.ry);
                const R=reduced()?1:1+round((1+sin(S.t*3+j))*1.5);
                A.hl(xx-R,yy,2*R+1,paper).vl(xx,yy-R,2*R+1,paper);
            }
        }
        g.restore();
    }
    function dial(A,S,x,y,w){
        const ch=S.phase==='chip',v=ch?S.charge:S.clean;
        const above=ch&&v>.84,good=ch&&v>=.19&&v<=.84;
        A.r(x,y,w,12,ink).r(x+2,y+2,w-4,8,'#384965');
        if(ch){
            const a=round((w-4)*.19),b=round((w-4)*.84);
            A.r(x+2+a,y+2,b-a,8,'#167164').r(x+2+b,y+2,w-4-b,8,'#923b36')
                .hl(x+2+a,y+2,b-a,mint).hl(x+2+b,y+2,w-4-b,red);
        }
        const col=above?red:good||!ch?mint:paper,n=round((w-4)*v);
        A.r(x+2,y+4,n,4,col).vl(x+2+n,y,12,paper);
        gem(A,x+2+n,y-2,2,paper);
    }
    function details(A,S,x,y,w,h){
        const ch=S.phase==='chip',win=S.phase==='lift',cx=x+(w>>1),W=w-20;
        panel(A,x,y,w,h,win?gold:edge);
        const top=y+8,bottom=y+h-25;
        label(A,win?'RECOVERED':ch?'01   ·   CHISEL':'02   ·   BRUSH',cx,top,gold,'center',W);
        A.hl(x+9,top+17,w-18,edge);
        if(win){
            label(A,'Nummulite',cx,top+24,paper,'center',W);
            label(A,'45 million years',cx,top+39,muted,'center',W);
            if(h>=165){
                const fact=['Once a tiny sea creature, now part of the pyramid stone.',
                    'Each curved line marks a new chamber of the shell.',
                    'Workers called these little stone coins Pharaoh’s lentils.',
                    'Limestone here was once the floor of a warm sea.',
                    'Five shells, all from a sea older than the desert.'][S.n-1];
                const lines=Txt.wrap(fact,W);
                if(lines.length*12<h-92)lines.forEach((s,i)=>label(A,s,cx,top+59+i*12,muted,'center',W));
            }
            A.hl(x+9,bottom-6,w-18,edge);
            label(A,S.cracks?'Cracks   '+S.cracks:'Perfect shell',cx,bottom,mint,'center',W);return;
        }
        const released=S.loose.filter(v=>v===1).length;
        label(A,ch?'Stone flakes':'Dust cleared',cx,top+24,muted,'center',W);
        if(ch){
            for(let i=0;i<3;i++){
                const u=cx+(i-1)*23;
                gem(A,u,top+47,7,ink);gem(A,u,top+47,5,i<released?mint:gold);
                if(i>=released)gem(A,u,top+47,3,navy);
            }
        }else label(A,round(S.clean*100)+'%',cx,top+41,mint,'center');
        const Y=top+66+max(0,round((h-166)*.3));
        dial(A,S,x+10,Y,W);
        const act=ch?(S.charge>.84?'Overloaded':S.charge>=.19?'Release now':S.charge>0?'Hold…':'Hold SPACE'):
            S.act?'Sweep the dust':'Hold SPACE';
        label(A,act,cx,Y+16,S.charge>.84?red:mint,'center',W);
        const lines=ch?['Release in green','or tap twice.']:S.clean>.56?['Sweep over','the glint.']:['Move the brush','with the arrows.'];
        if(Y+53<bottom-4)lines.forEach((s,i)=>label(A,s,cx,Y+33+i*12,muted,'center',W));
        A.hl(x+9,bottom-5,w-18,edge);
        const condition=S.cracks?'Cracks   '+S.cracks:S.strain?'Fragile':'Intact';
        label(A,condition,cx,bottom,S.strain?red:paper,'center',W);
    }
    function draw(g,S,w,h){
        const A=pa(g),win=S.phase==='lift',exit=S.result&&S.result.left;
        const side=min(165,max(110,round(w*.33))),room=w-side-23,Y=28,H=h-59;
        A.r(0,0,w,h,ink).hl(0,21,w,'#976141');
        gem(A,13,11,5,gold);gem(A,13,11,3,ink);gem(A,13,11,1,mint);
        label(A,'FOSSIL PAVEMENT',25,5,warm);label(A,'SPECIMEN   '+S.n+' / 5',w-10,5,muted,'right');
        panel(A,7,Y,room,H,'#a4774d',win?'#102535':'#192638');
        for(let i=0;i<room-20;i+=6){
            const tall=i%30===0;
            A.vl(18+i,Y+4,tall?5:2,tall?'#b98b58':'#6b625a');
            A.vl(18+i,Y+H-(tall?8:5),tall?5:2,tall?'#b98b58':'#6b625a');
        }
        const scale=min((room-8)/230,(H-13)/160);
        g.save();g.beginPath();g.rect(9,Y+2,room-4,H-4);g.clip();
        face(A,S,7+room/2,Y+H/2,scale);
        g.restore();
        details(A,S,w-side-8,Y,side,H);
        const normal=S.phase==='chip'?'SPACE  Release in green or tap twice':S.clean>.56?'Arrows + SPACE  Sweep the glint':'Arrows + SPACE  Brush the shell';
        const instruction=win?'SPACE   Pack specimen':S.timer>0?S.message:normal;
        const c=S.timer>0&&S.strain?red:win?mint:paper;
        if(win)label(A,instruction,w>>1,h-21,c,'center');
        else{
            label(A,instruction,11,h-21,c,'left',w-165);
            label(A,'P Help   Q '+(S.fieldSlow?'Slow ✓':'Slow')+'   ESC Leave',w-10,h-21,S.fieldSlow?mint:muted,'right',144);
        }
        if(!S.howto&&!exit)return;
        A.r(0,0,w,h,'#03071bc4');
        const W=min(356,w-22),x=(w-W)>>1,L=exit?82:145,y=(h-L)>>1;
        panel(A,x,y,W,L,gold);
        label(A,exit?'LEFT IN PLACE':'PHARAOH’S LENTILS',w>>1,y+9,gold,'center');
        A.hl(x+12,y+27,W-24,edge);
        if(exit){
            label(A,'You can return to this fossil.',w>>1,y+35,paper,'center');
            label(A,'SPACE   Continue',w>>1,y+58,mint,'center');return;
        }
        label(A,'Free the shell from limestone. Take your time.',w>>1,y+35,paper,'center',W-24);
        label(A,'1   CHIP',x+13,y+56,gold);
        label(A,'Hold Space. Release in the green',x+82,y+56,paper,'left',W-92);
        label(A,'or tap twice for a gentle strike.',x+82,y+69,muted,'left',W-92);
        label(A,'2   BRUSH',x+13,y+88,gold);
        label(A,'Hold Space and sweep the dust',x+82,y+88,paper,'left',W-92);
        label(A,'with the arrows or WASD.',x+82,y+101,muted,'left',W-92);
        A.hl(x+12,y+118,W-24,edge);
        label(A,'SPACE  Begin       ESC  Not yet',w>>1,y+124,mint,'center');
    }
    Mini.draw=function(g){
        const S=this.cur;
        if(!S||!S.fieldFossil)return oldDraw.call(this,g);
        const w=max(308,Game.VW),h=max(205,Game.VH);
        if(w===Game.VW&&h===Game.VH){draw(g,S,w,h);return;}
        const [c,b]=mk(w,h);draw(b,S,w,h);g.drawImage(c,0,0,Game.VW,Game.VH);
    };
})();
