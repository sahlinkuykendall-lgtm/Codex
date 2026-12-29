// Chapter I field activities. Art and feedback run at the same resolution on
// each device. All scoring, XP and quest outcomes stay in the original games.
(() => {
    const {round,ceil,floor,max,min,abs,sin,cos}=Math;
    const ink='#091326',night='#102038',slate='#203953',rim='#44627d',ice='#aecbdb',
        gold='#ffc66b',paper='#fff0cf',mint='#71ebcc',red='#ff8b73',brass='#a4603b';
    const text=(a,s,x,y,c=paper,w=455,align='center')=>GizaArrival.label(a.g,String(s),x,y,c,align,w);
    const box=(a,x,y,w,h,c=night,b=rim)=>a.r(x,y,w,h,b).r(x+1,y+1,w-2,h-2,c)
        .px(x,y,ink).px(x+w-1,y,ink).px(x,y+h-1,ink).px(x+w-1,y+h-1,ink);
    function bar(a,x,y,w,v,c=mint){
        a.r(x,y,w,7,ink).r(x+1,y+1,w-2,5,slate);
        const n=round((w-2)*min(1,max(0,v)));
        if(n)a.r(x+1,y+1,n,5,c).hl(x+1,y+1,n,'#ffffff55');
    }
    function corners(a,x,y,w,h,c){
        for(const i of [0,1])for(const j of [0,1])
            a.r(x+i*(w-6),y+j*(h-2),6,2,c).r(x+i*(w-2),y+j*(h-6),2,6,c);
    }
    function wood(a){
        for(let j=0;j<300;j+=24){
            a.r(0,j,480,24,'#4a2930').hl(0,j,480,'#221827').hl(0,j+1,480,'#82503f');
            for(let i=0;i<22;i++)a.hl(floor(hash2(j,i)*480),j+3+i%20,8+floor(hash2(i,j)*72),i%3?'#543039':'#693939');
        }
    }
    // Twin optical loupes show only the selected glyph. Wear, crumbs and
    // fracture lines remain visible. Do not read the answer key to draw them.
    function stamps(s,a){
        wood(a);
        const sign=s.sel===12,k=sign?s.lastPart||0:s.sel,e=s.els[k],marks=s.marks;
        const name=k<8?'Ring  '+(k+1):k===8?'Emblem':'Digit  '+(k-8);
        const marked=marks[e.el+e.i],n=Object.values(marks).filter(Boolean).length;
        box(a,170,37,140,161,ink,brass);
        for(let i=0;i<2;i++){
            const x=i?327:25,mid=x+64,src=i?s.door:s.ref;
            box(a,x-7,36,142,164,i?'#694035':'#e5c997',gold);
            text(a,i?'DOOR   /   '+(s.opts.clay||'dry').toUpperCase():'REGISTER   /   '+s.opts.num,mid,42,i?paper:night,132);
            if(i)a.r(x,118,128,7,'#a37851').hl(x,119,128,paper).ell(mid,130,64,62,'#452829');
            a.g.drawImage(src,x,61,128,128);
            const u=x+2*e.x-3,v=61+2*e.y-3,w=2*e.w+6,h=2*e.h+6;
            corners(a,u-1,v-1,w+2,h+2,ink);corners(a,u,v,w,h,marked?'#db4933':'#00bcab');
            const cx=i?273:207,cy=111,scale=min(9,floor(53/max(e.w,e.h)));
            const b=e.w*scale,d=e.h*scale;
            a.ell(cx,cy,32,32,brass).ell(cx,cy,31,31,gold).ell(cx,cy,29,29,slate).ell(cx,cy,27,27,ink);
            a.g.drawImage(src,e.x,e.y,e.w,e.h,cx-floor(b/2),cy-floor(d/2),b,d);
            text(a,i?'CLAY':'INK',cx,149,ice);
        }
        text(a,name,240,48,gold);
        text(a,marked?'Flagged':'Compare cuts',240,173,marked?red:mint);
        s.els.forEach((q,i)=>{
            const x=18+i*27,flag=marks[q.el+q.i],on=s.sel===i;
            box(a,x,214,24,24,on?gold:flag?'#923b3e':ink,on?paper:flag?red:rim);
            text(a,i<8?i+1:i===8?'◆':'D'+(i-8),x+12,219,on?ink:paper);
            if(flag)a.r(x+6,210,12,3,red);
        });
        box(a,350,212,112,28,sign?mint:night,sign?paper:mint);
        text(a,'Sign   ·   '+n+' flagged',406,219,sign?ink:mint,104);
        text(a,sign?'SPACE  Submit this report     ↑  Back to inspection':'Only mark changed symbols or digits. Ignore cracks.',240,250);
        return '← →  Inspect      SPACE  '+(sign?'Sign':marked?'Unmark':'Mark')+'      ↓  Sign      ESC  Leave';
    }

    // A pin is shown in green only inside the actual release tolerance.
    function pins(s,a){
        const n=s.pins.length,ready=MINIS.lockpick.binding(s),p=s.pins[s.sel],pitch=min(64,floor(330/n)),
            x0=240-floor(pitch*n/2),y=126,r=round(2*s.band);
        wood(a);
        box(a,36,36,408,201,'#713a32',ink);box(a,39,39,402,192,'#bd7b42',gold);
        box(a,47,46,386,178,'#774737','#fce09d');
        a.r(50,48,380,173,night).r(50,y,380,94,'#234454');
        for(let i=0;i<4;i++){
            const x=i%2?420:60,v=i>1?210:60;
            a.ell(x,v,6,6,ink).ell(x,v-1,5,5,brass).ell(x-1,v-2,4,4,gold).line(x-3,v+1,x+2,v-4,ink);
        }
        a.r(52,y-r,376,2*r,'#ffca5a50').hl(53,y,374,gold);
        s.pins.forEach((q,i)=>{
            const x=round(x0+pitch*(i+.5)),z=q.set?y:y+round(2*(46-q.key-q.p));
            const top=z-25,sel=i===s.sel,match=abs(46-q.key-q.p)<=s.band,
                color=q.set?mint:i===ready&&match?mint:gold;
            box(a,x-17,65,34,153,ink,sel?paper:rim);
            a.r(x-14,y-r,28,2*r,'#77522e').hl(x-16,y,32,gold);
            const d=(top-68)/9;
            for(let j=0;j<9;j++){
                const l=x+(j%2?-7:7);
                a.line(l,round(68+d*j),2*x-l,round(68+d*(j+1)),j%2?rim:ice);
            }
            a.r(x-10,top,20,23,'#496180').r(x-6,top,10,22,'#96acb9').r(x-4,top,3,22,paper)
             .r(x-10,z+2,20,2*q.key-3,q.set?'#358c85':brass).r(x-6,z+2,11,2*q.key-4,color)
             .r(x-4,z+2,3,2*q.key-4,paper).hl(x-10,z+2,20,paper);
            if(sel){
                a.r(x-3,z+q.key*2,6,225-z-q.key*2,ice).vl(x+1,z+q.key*2,225-z-q.key*2,paper)
                 .poly([[x-6,233],[x,226],[x+6,233]],paper);
                a.hl(x-14,z,29,color);
                corners(a,x-21,63,42,157,color);
            }
            a.ell(x,56,5,5,i===ready?mint:q.set?ice:rim);
            if(q.set)a.ell(x,56,3,3,ink);
            if(q.flash>.12)corners(a,x-14,y-7,28,14,paper);
        });
        const txt=s.guide?'SPACE   Set the pin':p.set?'Set. Move to the mint dot.':s.sel!==ready?'Go to the mint dot':
            abs(46-p.key-p.p)<=s.band?'Release now':46-p.key-p.p<0?'Too high':'Hold SPACE';
        bar(a,14,251,94,s.time/s.t0,s.time<6?red:mint);
        text(a,ceil(max(0,s.time))+'s',116,246,paper,32,'left');
        text(a,s.msgT>0&&!s.act?s.msg:txt,299,246,txt==='Release now'?mint:paper,302);
        return '← →  Select     SPACE  Lift  /  Release on gold     ESC  Leave';
    }

    // The sea and obstacles share the simulation's normalized coordinates.
    // The beam shows its real footprint at the waterline in both lamp modes.
    function sea(s,a){
        const w=480,h=220,top=27,dy=round(.62*h),dx=round(s.x*w),
            lx=round(s.launch.x*w),ly=round((.62+s.gap/300)*h),dead=s.launch.dead;
        a.g.save();a.g.beginPath();a.g.rect(0,top,w,h);a.g.clip();a.g.translate(0,top);
        a.r(0,0,w,h,'#09233e');
        const dist=Game.set.motion?0:s.dist;
        for(let i=0;i<295;i++){
            const x=floor(hash2(i,54)*w),y=floor((hash2(i,95)+dist)%1*h);
            a.hl(x,y,i%12+2,i%8?'#153855':'#35607a').hl(x+3,y+1,i%7+2,'#0b2a49');
        }
        if(s.lamp){
            for(let j=3;j>0;j--)a.ell(dx,dy-30,32*j,24*j,'#8ddaa525');
            a.poly([[dx-3,dy],[dx-52,dy-76],[dx+52,dy-76],[dx+3,dy]],'#ffe99832');
        }
        for(const r of s.reefs){
            const x=round((r.x+r.w/2)*w),y=round((r.y+r.h/2)*h),u=round(r.w*w/2),v=round(r.h*h/2);
            const lit=s.lamp&&Math.hypot(x-dx,y-dy)<115;
            a.ell(x,y,u,v,lit?'#75bdb1':'#27566c').ell(x,y,u-3,v-1,lit?'#31828a':'#1c455e');
            for(let i=0;i<18;i++){
                const k=hash2(i,22)*.94;
                a.ell(x+round(cos(i*4.1)*k*u),y+round(sin(i*4.1)*k*v),i%4+2,1,lit?'#68a498':'#32637a');
            }
            for(const [hx,hy] of r.heads){
                const u=round(hx*w),v=round((r.y+hy)*h);
                a.ell(u,v+2,11,5,lit?paper:'#487488').ell(u,v,10,5,ink);
                for(let j=-1;j<2;j++){
                    const b=u+j*5;
                    a.ell(b,v-1+abs(j),4,4,lit?'#b25045':'#854651').hl(b-2,v-5+abs(j),5,lit?gold:'#d88167');
                }
            }
        }
        if(!dead){
            const theta=s.beam??-Math.PI/2,d=s.lamp?.1:.06;
            const ray=(t,v)=>round(w*(.5+(v/h-1.25)/Math.tan(t)));
            for(const edge of [d,d*.68,d*.34])
                a.poly([[ray(theta-edge,0),0],[ray(theta+edge,0),0],[ray(theta+edge,h),h],[ray(theta-edge,h),h]],'#ffdd9540');
            for(const edge of [-d,d])a.line(ray(theta+edge,0),0,ray(theta+edge,h),h,'#ffdc9578');
        }
        function craft(x,y,enemy){
            const dmg=enemy?dead:s.flash>0;
            for(let i=0;i<26;i++){
                const k=floor((i+dist*117)%26),u=x+(i%2?1:-1)*(7+floor(k*.56));
                a.hl(u-2,y+8+k,3+i%4,k<10?ice:'#467897');
            }
            a.ell(x,y+4,13,16,'#050f2466');
            a.poly([[x,y-19],[x+7,y-10],[x+9,y],[x+8,y+15],[x-8,y+15],[x-9,y],[x-7,y-10]],ink)
             .poly([[x,y-17],[x+6,y-9],[x+7,y],[x+6,y+13],[x-6,y+13],[x-7,y],[x-6,y-9]],enemy?red:paper)
             .r(x-5,y-7,11,19,enemy?'#774350':'#875235').r(x-4,y-6,9,13,slate)
             .r(x-3,y-5,7,3,enemy?gold:mint).r(x-4,y,9,6,enemy?'#c96047':'#b08a60')
             .r(x-3,y+12,7,4,ink).hl(x-2,y+13,5,ice);
            if(enemy||s.lamp)a.ell(x,y-12,4,4,'#ffca5166').ell(x,y-12,2,2,paper);
            if(dmg)corners(a,x-13,y-20,27,40,red);
        }
        for(const n of s.nets){
            const x=round(n.x*w),y=round(n.y*h);
            for(let i=-14;i<16;i+=5)a.line(x+i,y-4,x+i+7,y+4,gold).line(x+i,y-4,x+i-7,y+4,brass);
            a.hl(x-20,y+4,40,paper);
        }
        craft(lx,ly,true);
        for(const b of s.bursts){
            const v=b.t/.3;
            a.line(round(b.x*w+(dx-b.x*w)*v),round(ly+(dy-ly)*v),round(b.x*w+(dx-b.x*w)*v),round(ly+(dy-ly)*v)-7,gold);
        }
        const dest=round(s.tx*w);
        a.line(dx,dy-19,dest,dy-36,'#baffe077').poly([[dest,dy-39],[dest-4,dy-34],[dest+4,dy-34]],mint);
        craft(dx,dy,false);
        if(ly>=h-4)a.poly([[lx,h-1],[lx-6,h-8],[lx+6,h-8]],red);
        a.g.restore();
        a.r(0,top,480,22,'#07152bee');
        text(a,'Hull',10,31,ice,45,'left');bar(a,42,35,65,s.hull,s.hull<.4?red:mint);
        text(a,s.inBeam?'Lit!':'Alert',123,31,s.inBeam?red:ice,42,'left');bar(a,163,35,70,s.alarm,red);
        text(a,s.lamp?'Lamp ON':'Lights out',285,31,s.lamp?gold:mint);
        text(a,'Nets   '+s.netsLeft,363,31,ice);
        text(a,dead?'Clear':s.stall>0?'Snared':s.gap<50?'Closing!':ceil(max(0,60-s.T))+'s',435,31,s.gap<50?red:paper);
        text(a,s.msgT>0?s.msg:s.inBeam?'Turn out of the searchlight!':s.gap<60?'Launch closing in. Drop a net.':'Lure them onto the shoals with your light out.',240,252,s.inBeam?red:paper);
        return '← →  Steer     SPACE  Lamp     ↑  Drop net     ESC  Leave';
    }
    function aid(s,a){
        wood(a);
        const find=s.ph==='find',press=s.ph==='press',near=Math.hypot(s.cx-s.wx,s.cy-s.wy)<.06,
            band=s.pr>.52&&s.pr<.8,x=round(24+280*s.wx),y=round(54+176*s.wy);
        box(a,15,41,300,203,'#463339',brass);
        for(let i=0;i<8;i++){
            const y=46+i*24;
            a.r(20,y,290,23,i%2?'#785037':'#80523f').hl(20,y,290,'#a5744d');
            for(let j=0;j<10;j++)a.hl(24+floor(hash2(j,i)*210),y+3+j*2,22+j*5,'#63383170');
            for(const x of [25,304])a.ell(x,y+10,2,2,'#503436').px(x-1,y+9,ice);
        }
        a.ell(163,151,129,57,'#34131e70');
        const skin='#c48558',cloth='#4a75a0';
        for(const j of [-1,1]){
            const v=142+j*14,u=142+j*40;
            a.r(196,v-12,80,25,'#9b7560').r(197,v-11,73,20,'#d5b98c').hl(194,v-10,72,paper)
              .r(271,v-9,17,18,'#5a3532').r(274,v-7,10,13,skin).vl(278,v-8,15,ink);
            a.ell(123,u,14,10,cloth).r(123,u-10,42,21,cloth).r(164,u-8,16,16,skin)
              .ell(182,u,10,8,skin).r(127,u-8,36,3,'#90b7c7');
        }
        a.r(115,110,90,65,cloth).r(115,112,81,50,'#6399be').r(196,110,8,65,'#542e2d')
          .hl(120,141,76,'#305370').ell(87,142,25,24,ink).ell(88,142,23,22,skin)
          .ell(70,142,9,23,paper).ell(106,142,10,18,'#e1d5b9').r(101,137,3,10,'#6e3e36');
        for(const i of [-1,1])a.vl(88,139+i*9,6,ink).vl(84,138+i*9,7,'#824736');
        for(let i=0;i<4;i++)a.r(124+i*20,142,3,3,paper);
        if(find){
            const cx=round(24+s.cx*280),cy=round(54+s.cy*176),c=near?mint:s.wrong?red:paper;
            a.ell(x,y,10,7,'#722637').ell(x-2,y,6,5,'#431e30').r(cx-5,cy,11,1,c).vl(cx,cy-5,11,c);
            corners(a,cx-16,cy-10,33,21,c);
        }else{
            a.r(x-12,y-10,25,21,paper).r(x-7,y-6,15,12,'#dbbf9c');
            if(press)corners(a,x-21,y-16,43,34,band?mint:gold);
            else for(let j=0;j<s.si;j++)a.r(x-20,y-15+6*j,43,5,paper);
        }
        box(a,322,41,143,203,ink,brass);
        text(a,'CAPT. ZAKI',393,53,gold);
        bar(a,336,75,115,s.blood,s.blood<.33?red:mint);
        ['Locate','Pressure','Bind'].forEach((t,i)=>{
            const idx=find?0:press?1:2,yy=99+i*24;
            box(a,335,yy,117,21,idx===i?slate:night,idx===i?gold:rim);
            text(a,(i+1)+'   '+t,345,yy+4,i<=idx?mint:ice,99,'left');
        });
        if(press){
            a.r(335,182,116,15,slate).r(395,182,32,15,'#2d977f');
            const px=335+round(114*s.pr);
            a.r(px-1,179,4,21,paper);bar(a,335,215,116,s.prog);
        }else if(find)text(a,near?'SPACE now':'Aim at the stain',394,193,near?mint:gold,130);
        else s.seq.forEach((k,i)=>{
            const x=343+i%3*36,y=177+floor(i/3)*29;
            box(a,x,y,29,25,i<s.si?'#255d5c':slate,i===s.si?s.wrong?red:gold:rim);
            text(a,['◄','▲','►','▼'][k],x+14,y+5,i<s.si?mint:i===s.si?gold:ice);
        });
        text(a,press?(band?'Steady. Keep the marker in green.':s.pr<.52?'Hold SPACE to raise the marker.':'Release to ease off.'):s.msg,240,252,s.wrong?red:paper);
        return (find?'Arrows  Aim     SPACE  Place pad':press?'SPACE  Hold / release to balance':'Arrows  Tie the highlighted knot')+'     ESC  Leave';
    }
    let group;
    function tour(s,a){
        if(!group)group=['saber','lindqvist','hana','hamid','lena','worker3'].map(id=>personSheet(LOOKS[id]));
        const q=s.qs[min(s.i,5)],t=Game.set.motion?0:s.t;
        a.r(0,25,480,92,'#54a1bc');
        for(let i=0;i<14;i++)a.r(0,46+5*i,480,5,'rgba(255,205,140,'+(i*.048)+')');
        a.ell(382,69,34,34,'#fdea9536').ell(382,69,22,22,paper);
        for(let i=0;i<7;i++){
            const x=round((i*59+t*3)%570)-54;
            a.hl(x,44+i%4*13,49,'#fff2cb99').hl(x+10,43+i%4*13,16,paper);
        }
        for(let i=0;i<55;i++){
            const v=round(10*hash2(i,31));
            a.r(i*10,103-v,12,20,'#ba8267').hl(i*10,103-v,12,gold);
        }
        a.r(0,109,480,33,'#d09758').hl(0,112,480,paper);
        for(let i=0;i<140;i++)a.hl(floor(hash2(i,52)*480),115+i%23,i%9+1,'#af6d43');
        for(let i=0;i<6;i++){
            const x=68+i*18,y=98-i*11,w=225-i*33;
            a.r(x,y,w,13,'#dca463').r(x+floor(w*.7),y,ceil(w*.3),13,'#9b5942')
             .hl(x,y,w,paper).hl(x,y+6,w,'#69373467').hl(x,y+12,w,brass);
            for(let k=5;k<w-10;k+=12)a.vl(x+k,y+1,5,'#aa613950').vl(x+k+6,y+7,5,'#69373444');
        }
        const person=(sheet,x,y,dir)=>{
            a.ell(x,y,13,3,'#55323499');
            a.g.drawImage(GizaArt.preview(sheet,dir,'idle',floor(t*5)%12),x-22,y-36);
        };
        person(Game.player.sheet,111,129,DIR.right);
        group.forEach((sheet,i)=>{
            const x=164+i*40,y=123+7*(i%2),active=i===s.i;
            person(sheet,x,y,active?DIR.left:DIR.down);
            if(active){
                box(a,x-9,y-53,18,17,ink,gold);
                text(a,s.said?s.said==='right'?'✓':'×':'?',x,y-51,s.said==='wrong'?red:paper);
            }
        });
        box(a,11,32,115,24,night);
        text(a,'Crowd',20,37,ice,50,'left');bar(a,64,40,52,s.mood,s.mood<.4?red:mint);
        a.r(0,142,480,130,ink);
        text(a,'QUESTION   '+min(s.i+1,6)+' / 6',18,145,gold,125,'left');
        text(a,s.said?(s.said==='right'?'Applause!':'Look for the green answer.'):'Correct   '+s.right,462,145,s.said==='wrong'?red:mint,290,'right');
        Txt.wrap(q.t,445).forEach((v,i)=>text(a,v,18,162+i*13,paper,444,'left'));
        q.opts.forEach((v,i)=>{
            const y=194+i*25,sel=i===s.sel,correct=s.said&&i===q.right;
            box(a,14,y,452,23,correct?'#195048':s.said&&sel?'#682e30':sel?slate:night,correct?mint:sel?gold:rim);
            text(a,correct?'✓':sel?'►':i+1,29,y+5,correct?mint:sel?gold:ice);
            text(a,v,44,y+5,sel||correct?paper:ice,410,'left');
        });
        return s.said?'SPACE  Continue      ESC  Leave':'↑ ↓  Choose      SPACE  Answer      ESC  Leave';
    }

    const faces={sealcheck:stamps,lockpick:pins,portLock:pins,guide:tour,chase:sea,firstaid:aid};
    const pace=new Set(['lockpick','chase','firstaid','race','tea','sieve','darts','seal','fossil']);
    const tips={
        sealcheck:['← →  Move between the eight signs, emblem and three digits.','SPACE  Toggle a flag on each changed part. Ignore wear.','↓  Review. Sign a genuine seal with no flags. ↑ goes back.'],
        guide:['↑ ↓  Choose an answer for each visitor. SPACE  Reply.','Answers light up in green. SPACE advances early.','Six questions. A happier group leaves a better tip.'],
        lockpick:['← →  Go to the pin with the mint dot.','Hold SPACE. Release when the gap reaches the gold line.','If you lift too high, let go and try again.'],
        portLock:['← →  Select the pin with the mint dot.','Hold SPACE. Release on the gold line.','Q  Park the clock and align the next pin. Tap SPACE to set.'],
        chase:['← →  Steer. The mint pointer shows your new heading.','Avoid coral and searchlights. ↑  Drop a net in their path.','SPACE  Switch off the lamp to lead the launch onto a reef.','Lose the launch or stay ahead for sixty seconds.'],
        firstaid:['Arrows  Aim at the stain. SPACE  Place the pad.','Hold and release SPACE. Keep the slider in green.','Press each highlighted arrow in sequence. Watch the timer.'],
        sieve:['Alternate ← → in rhythm. Watch the tick under the tray.','↑ ↓  Select a find. SPACE  Bag it before time runs out.','Skip the stones. They add nothing to your pay.'],
        fossil:['Hold SPACE and release on green or tap twice per flake.','Hold SPACE and sweep with the arrows to brush off dust.','A glint points you to any missed patches.'],
        darts:['Use arrows to aim. Hold SPACE for fine adjustments.','Release when steady. Inner band triples, outer doubles.','Aim at the bull for 50 or the treble 20 for 60.'],
        tea:['↑ ↓  Lift the spout, then lower it as the glass fills.','Hold SPACE to pour. Stay in the marked band for foam.','Let go when the tea reaches the gold marks.'],
        seal:['Arrows  Select a stone. SPACE  Press it.','Trench A holds a clue. Finish before the hum fades.','A wrong press triggers a dart.'],
        race:['↑ ↓  Change lanes. SPACE  Tap on green for a clean beat.','Rest behind the bay. Avoid obstacles.','Choose at each turn with ↑ ↓ and SPACE. Leaving forfeits.'],
        archivesight:['↑ ↓  Select a ring. ← →  Turn it under the pointer.','SPACE  Test the light. A mint pip means that ring is right.','The darkroom atlas can help decipher the clues.'],
        portPhoto:['Arrows  Centre the gold corners. Hold V for fine movement.','C or SPACE  Shoot when the frame turns green.','Q  Assist. Centre and steady the subject.']
    };
    const retry=s=>s.kind==='tea'||s.kind==='sieve'||s.kind==='sealcheck';
    const native=s=>!!faces[s.kind]||s.kind==='portPhoto'||s.kind==='archivesight'||(area().giza&&!!tips[s.kind])||
        (s.kind==='sieve'&&s.stroke!=null);
    function card(s,a){
        const help=s.pausedField,result=!!s.result;
        const lines=(result?[s.line]:tips[s.kind]).map(t=>Txt.wrap(t,370));
        const h=85+lines.reduce((n,v)=>n+v.length*15+6,0),y=(300-h)>>1;
        a.r(0,0,480,300,'#03091cd0');
        box(a,39,y,402,h,night,gold);
        a.r(42,y+3,396,26,slate).hl(55,y+h-30,370,rim);
        text(a,result?s.big||'FIELD NOTES':Mini.G.title,54,y+9,gold,240,'left');
        text(a,result?'REPORT':help?'PAUSED':'HOW TO PLAY',425,y+9,mint,119,'right');
        let v=y+39;
        for(const paragraph of lines){
            for(const t of paragraph){text(a,t,55,v,paper,370,'left');v+=15;}
            v+=6;
        }
        const hint=help?'P  Resume'+(retry(s)?'       T  Reset attempt':'')+(pace.has(s.kind)?'       Q  '+(s.fieldSlow?'Full speed':'Slow down'):''):
            result?s.endT>.5?'SPACE  Continue':'':'SPACE  Begin         ESC  Not yet';
        text(a,hint,240,y+h-22,mint,378);
    }

    // Keep the simulation and held-action edge frozen while reading.
    // A retry is only offered before settlement on reversible exercises.
    const update=Mini.update,draw=Mini.draw;
    Mini.update=function(dt,I={},K={}){
        const s=this.cur;
        if(!s||!native(s)||s.result)return update.call(this,dt,I,K);
        if(I.phone&&!s.howto){s.pausedField=!s.pausedField;return;}
        if(I.tool&&pace.has(s.kind))s.fieldSlow=!s.fieldSlow;
        if(s.pausedField){
            if(I.back||I.menu)s.pausedField=false;
            else if(I.track&&retry(s)){
                if(s.kind==='sieve'){
                    Object.assign(s,{progress:0,time:25,sel:0,earned:0,bagged:[],pop:[],last:0,shake:0,stroke:10,chain:0,cueT:0});
                    s.items.forEach(f=>f.taken=false);
                }else Object.assign(s,this.G.start(s.opts));
                Object.assign(s,{pausedField:false,t:0,act:false,lock:true});
            }
            return;
        }
        if(s.lock||s.howto)return update.call(this,dt,I,K);
        if(s.fieldSlow&&!s.choosing)dt*=.58;
        if(s.kind==='sealcheck'){
            if(s.sel<12)s.lastPart=s.sel;
            else if(I.up){s.sel=s.lastPart||0;return;}
        }
        update.call(this,dt,I,K);
    };
    let sheet;
    Mini.draw=function(g){
        const s=this.cur;
        if(!s||!native(s))return draw.call(this,g);
        const paint=faces[s.kind];
        if(!paint){
            draw.call(this,g);
            if(!s.pausedField)return;
        }
        const [c,b]=sheet||(sheet=mk(480,300)),a=pa(b);
        b.save();b.imageSmoothingEnabled=false;
        if(paint){
            a.r(0,0,480,300,night);
            const keys=paint(s,a);
            a.r(0,0,480,26,ink).hl(0,26,480,brass).hl(0,272,480,rim).r(0,273,480,27,ink);
            text(a,this.G.title,15,6,gold,200,'left');
            const q=s.kind==='portLock'?(s.guide?'Q  Assisted':'Q  Assist'):pace.has(s.kind)?(s.fieldSlow?'Q  Slow pace':'Q  Slow down'):'';
            text(a,q+'      P  Help',465,6,s.guide||s.fieldSlow?mint:ice,240,'right');
            text(a,keys,240,280,ice);
        }else b.clearRect(0,0,480,300);
        if(s.pausedField||s.howto||s.result)card(s,a);
        b.restore();g.save();g.imageSmoothingEnabled=false;
        g.drawImage(c,0,0,Game.VW,Game.VH);g.restore();
    };
})();
