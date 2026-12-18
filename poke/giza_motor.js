// A stop is a presentation of an already safe dismount. Nobody in the
// cutaway owns a hit box, a story choice or a seat on the moving route.
const GizaMotor = (() => {
    const {round,min,max,floor,cos,sin,PI}=Math;
    const {label,halo,tarmac}=GizaArrival;
    const ink='#11142a', paper='#fff3cf', sand='#dfb373', mint='#75e2cb', gold='#fec368';
    const clamp=x=>max(0,min(1,x));
    const ease=v=>{const x=clamp(v);return x*x*(3-2*x)};
    const reduced=()=>Game.set.motion===1;
    const crew=[
        personSheet({skin:3,head:'cap',headCol:CLOTH.ochre,top:CLOTH.lagoon,topKind:'jacket',legs:CLOTH.navy,face:'tache',shoe:'#5f403e'}),
        personSheet({skin:4,head:'turban',headCol:CLOTH.linen,top:CLOTH.terracotta,topKind:'jacket',legs:CLOTH.grey,face:'beard',shoe:'#372639'})
    ];
    const stops=[
        ['Did they save us any supper?', 'Two plates. One spoon.'],
        ['Whose bag is under that seat?', 'Leave it. The fare’s been paid.'],
        ['Where do I take the lamps?', 'Keep the steps into A lit.'],
        ['Did the clerk sign for it?', 'He signed for the empty box.'],
        ['Is Farouk still on duty?', 'He’s making tea. We’ve got time.'],
        ['You hear that bell?', 'That’s the wire in the wind.'],
        ['Those brushes going back?', 'Clean ones only. Mind the tips.'],
        ['Another run to the trench?', 'Last one. Then it’s your turn.']
    ];
    function dialogue(i,n){
        const f=Story.s.flags;
        if(n%2===1){
            if(i===1 && f.trace_copy)return ['She signed in the same spot twice?', 'Even the blot’s in the same spot.'];
            if(i===0 && f.payroll && f.payroll!=='delayed')return ['Did you count yours?', 'Twice. I can finally pay the grocer.'];
            if(i===2 && f.archive_solved)return ['They charged a seat for a crate?', 'Better than carrying it on my lap.'];
            if(f.night_blackout)return ['Where’s the light gone?', 'I’ve got matches. Stay close.'];
            if(f.trace_print)return ['You’ve got lime on the mat again.', 'I’ll shake it out. Go on ahead.'];
            return [['I left my tea on the roof.','I know. It came in my window.'],['One more trip before the break?', 'Only if you’re doing the lifting.'],['How’s your little one?', 'Asleep. She waited up till ten.']][(i+floor(n/2))%3];
        }
        return stops[i];
    }
    const driver=personSheet({...LOOKS.hamid,skin:3,headCol:CLOTH.navy});
    function occupant(g,sheet,x,y,width,height){
        // Show the face and collar through the glass, behind the sill.
        const img=GizaArt.preview(sheet||driver,DIR.right);
        g.drawImage(img,9,4,26,25,x,y,width,height);
        pa(g).hl(x,y+height-1,width,'#9bbbd344');
    }
    let movie;
    const duration=6.4;
    function clear(){movie=null;}
    function stop(r,aboard){
        const i=r.id==='shuttle'?r.destination:r.x===r.a?6:7;
        const k='stop_seen_'+i,n=sflag(k)||0;
        const lines=dialogue(i,aboard?n:(r.rounds||0));
        if(aboard){
            sflag(k,n+1);
            movie={t:0,i,lines,name:i<6?GizaTransit.network.stations[i]:r.names[i-6]};
            r.layover=null;
        }else{
            r.rounds=(r.rounds||0)+1;
            r.layover={length:r.wait,lines};
        }
    }
    function update(dt,I){
        if(!movie)return false;
        if(I.back||I.ok||I.menu||I.left||I.right||I.up||I.down){clear();return true;}
        const s=movie,t=s.t;s.t+=dt;
        if(Sfx.on && Game.set.volume){
            for(const [at,hz,to,sec] of [[.03,101,42,.28],[.29,410,120,.13],[.78,95,51,.15],[1.17,98,58,.12],[5.35,91,52,.1],[5.78,96,47,.15],[6.02,208,51,.15]])
                if(t<at&&s.t>=at)Sfx.tone(hz,sec,'triangle',.07,to);
        }
        if(s.t>=duration)clear();
        return true;
    }
    // Shared ground track for the close-up and the small figures at an
    // unattended stop. Each worker clears the step before the next arrives.
    function pose(i,t){
        const out=clamp((t-.38-.43*i)/.9),back=clamp((t-4.68-.42*(1-i))/.85);
        const phase=out-back, side=i?1:-1;
        const x=side*round(39*ease((phase-.21)/.79));
        const y=round(-10+22*ease(phase*2.4)+5*phase);
        const dir=phase===1?(i?DIR.left:DIR.right):phase<.29?(back?DIR.up:DIR.down):
            (side*(back?-1:1)>0?DIR.right:DIR.left);
        const idle=phase>=1;
        return {x,y,visible:phase>.045,img:phase>.045?GizaArt.preview(crew[i],dir,idle?'idle':'walk',
            idle?floor(t*5+i*3)%12:floor((out+back)*17),idle&&sin(t*6+i)>.98):null};
    }
    function people(g,x,y,t,scale){
        for(const i of [0,1]){
            const p=pose(i,t);
            if(!p.visible)continue;
            const u=x+round(p.x*scale/2),v=y+round(p.y*scale/2);
            pa(g).ell(u,v,9*scale,2*scale,'#10102687');
            g.drawImage(p.img,u-22*scale,v-36*scale,44*scale,40*scale);
        }
    }
    function street(g,r){
        const s=r.layover;
        if(!s||r.wait<=0)return;
        // The crew climb back in at their normal pace, then wait inside.
        const t=s.length-r.wait;
        if(t<0||t>duration)return;
        const x=r.vertical?15:-6,y=4,a=pa(g);
        if(t>.3&&t<6){
            a.r(x-5,-24,11,23,ink).r(x-4,-23,9,19,'#8c5142').hl(x-4,-23,9,gold).hl(x-5,-3,11,'#f6d270');
            halo(g,x,y,22,gold,.42,.22);
        }
        people(g,x,y,reduced()?(t>.4&&t<5.8?2:0):t,1);
    }
    function caption(g,r,cx,cy){
        if(!r.layover || !r.wait || Dlg.active || movie || Math.hypot(r.x-Game.player.x,r.y-Game.player.y)>124)return;
        const t=r.layover.length-r.wait;
        if(t<1.15||t>5.35)return;
        const s=r.layover.lines[t<3.25?0:1], w=Txt.width(s)+14;
        const x=round(max(3,min(Game.VW-w-3,r.x-cx-w/2))),y=round(r.y-cy-65);
        if(y<42||y>Game.VH-30)return;
        pa(g).r(x,y,w,18,'#10162bef').hl(x+1,y,w-2,t<3.25?mint:gold);
        Txt.draw(g,s,x+7,y+3,{col:paper});
    }
    function wheel(a,x,y,t){
        a.ell(x,y,16,16,ink).ell(x,y,13,13,'#242136').ell(x,y,10,10,'#747388')
            .ell(x,y,8,8,'#c5bcae').ell(x,y,6,6,'#514656').ell(x,y,3,3,'#c8a78e');
        for(let j=0;j<6;j++){
            const k=j*PI/3+t;
            a.r(x+round(7*cos(k))-1,y+round(7*sin(k))-1,2,2,ink);
        }
    }
    // Painted in profile. A sliding door reveals the lit steps, then moves
    // back over them. The same vehicles carry the player in the last shot.
    function truck(g,x,y,kind,t,door=0,passenger=null){
        const van=kind==='convoy', car=kind==='deal'||kind==='legal';
        const paint=van?'#177c89':kind==='deal'?'#21243a':car?'#c4bbb2':'#b64b2d',
              light=van?'#41beb4':kind==='deal'?'#535571':car?'#fff3ce':'#ec9050',
              dark=van?'#113b54':kind==='deal'?'#111126':car?'#756074':'#6b2a2b';
        const a=pa(g);
        g.save();g.translate(round(x),round(y));
        a.ell(0,1,111,7,'#0b1020ae');
        a.poly([[91,-30],[245,-12],[216,10],[98,-24]],'#ffda7633');
        halo(g,147,-1,95,'#ffca74',.6,.12);
        a.r(-99,-39,205,26,ink).r(-97,-36,201,19,paint).hl(-96,-36,188,light)
            .r(-96,-23,200,6,dark).hl(-96,-19,201,'#a57e75');
        if(car){
            a.poly([[-98,-35],[-86,-40],[-54,-65],[21,-65],[61,-41],[99,-36],[99,-29],[-98,-29]],paint);
            a.poly([[-80,-40],[-53,-62],[20,-62],[54,-40]],ink);
            a.poly([[-73,-41],[-50,-59],[17,-59],[47,-41]],'#3b506c');
            a.hl(-56,-65,76,light).vl(-12,-62,22,ink).vl(-9,-62,22,dark);
            occupant(g,driver,1,-60,26,20);
            if(passenger)occupant(g,passenger,-53,-60,26,20);
            for(const m of [-47,11])a.line(m-6,-43,m+7,-56,'#7e91a6').line(m-3,-43,m+10,-56,'#697a93');
        }else{
            a.poly([[19,-34],[19,-78],[58,-78],[81,-43],[101,-39],[104,-27],[23,-27]],ink)
             .poly([[21,-31],[21,-76],[56,-76],[79,-41],[102,-37],[103,-28],[21,-28]],paint)
             .poly([[27,-42],[27,-71],[54,-71],[73,-42]],ink).poly([[30,-45],[30,-68],[52,-68],[68,-45]],'#365670');
            a.hl(21,-76,36,light).hl(21,-74,37,light).vl(25,-68,48,dark).vl(72,-41,21,dark)
                .line(54,-70,71,-44,'#afdbdb').hl(29,-38,11,gold).r(70,-54,10,8,ink).hl(72,-53,8,light);
            // Driver at the wheel.
            occupant(g,driver,30,-68,27,25);
            a.line(52,-47,60,-49,'#cc8e61').line(58,-51,65,-46,ink);
            if(!van&&passenger)occupant(g,passenger,27,-62,19,19);
            if(van){
                a.r(-99,-83,124,52,ink).r(-97,-80,119,43,'#d2ac8b').r(-97,-79,119,40,paper)
                    .r(-98,-43,122,16,paint).hl(-98,-42,124,light);
                for(const u of [-92,-63,-34,-5]){
                    a.r(u,-71,27,27,ink).r(u+2,-69,23,21,'#2e405c').r(u+2,-69,23,4,'#ae764b');
                    a.line(u+4,-58,u+11,-65,'#708897').line(u+4,-54,u+15,-65,'#748ea177');
                }
                if(passenger){
                    occupant(g,passenger,-62,-67,25,20);
                    occupant(g,crew[0],-90,-67,24,20);
                    occupant(g,crew[1],-4,-67,24,20);
                }
                a.r(-92,-87,102,5,ink).r(-86,-96,41,11,'#663b36').r(-85,-95,39,7,'#c76c42')
                    .hl(-85,-95,39,gold).vl(-78,-95,9,ink).vl(-55,-95,9,ink);
                a.r(-40,-94,29,9,'#614353').r(-39,-93,27,6,'#908876').vl(-27,-93,9,ink);
                a.hl(-95,-80,115,'#fffefd').hl(-96,-77,114,'#ffc767');
            }else{
                for(const [u,v,w,h] of [[-95,-61,43,28],[-50,-56,36,22],[-12,-68,31,38],[-75,-78,41,17]]){
                    a.r(u,v,w,h,ink).r(u+2,v+2,w-4,h-4,'#a96141').hl(u+2,v+2,w-4,gold)
                      .line(u+2,v+h-3,u+w-4,v+3,'#e5ae67').vl(u+5,v+2,h-4,'#583441');
                }
                a.r(-99,-45,119,12,'#6e3731').hl(-98,-45,117,'#f5ab60');
                for(let u=-94;u<22;u+=18)a.vl(u,-44,11,ink);
            }
        }
        a.hl(-96,-32,192,light).hl(-96,-30,192,dark).r(-101,-34,7,10,'#c44a40').hl(-101,-33,7,'#ffb273')
            .r(92,-35,13,8,paper).hl(92,-34,13,'#fff').r(98,-24,10,6,'#908999')
            .r(-104,-23,12,6,'#978b85').r(77,-23,16,6,ink).hl(78,-22,14,gold);
        for(const u of [-65,66])wheel(a,u,-14,t);
        halo(g,98,-30,35,'#ffcb6c',.79);halo(g,-100,-29,22,'#ff5732',.66);
        if(door>0){
            const span=round(40*door);
            a.r(16-span,-73,span,62,ink).r(18-span,-71,max(0,span-3),48,'#a65b33');
            if(span>6){
                a.r(18-span,-71,span-4,6,'#ffe198').r(18-span,-63,span-4,8,'#cd8242')
                  .r(18-span,-32,span-4,13,'#673c39').hl(18-span,-24,span-4,sand).hl(17-span,-15,span-3,gold)
                  .vl(14-span,-71,54,light);
                halo(g,3,-46,49,'#ffc056',.59*door);halo(g,-3,2,65,'#ffb448',.84*door,.22);
            }
        }
        g.restore();
    }
    // Cinematic plates use a common coordinate system at every game zoom.
    function frame(g,title,who,text,t,length,draw,help='SPACE / ESC   Skip'){
        const w=Game.VW,h=Game.VH,mid=w>>1,a=pa(g);
        const lines=Txt.wrap(text,w-16),base=h-24-13*max(1,lines.length),head=20;
        const scale=min(w/320,(base-head)/140),vw=round(w/scale),vh=round((base-head)/scale);
        g.save();g.imageSmoothingEnabled=false;a.r(0,0,w,h,ink);
        g.save();g.translate(0,head);g.scale(w/vw,(base-head)/vh);
        g.beginPath();g.rect(0,0,vw,vh);g.clip();draw(g,vw,vh);g.restore();
        const size=Txt.width(help);
        label(g,title,9,4,gold,'left',w-26-size);
        label(g,help,w-9,4,'#b7c6d3','right',size);
        a.hl(0,head-1,w,'#906952').hl(0,base,w,'#77554a');
        if(!reduced())a.hl(0,base,round(w*clamp(t/length)),gold);
        label(g,who,mid,base+4,mint,'center',w-10);
        lines.forEach((s,i)=>label(g,s,mid,base+18+13*i,paper,'center',w-12));
        g.restore();
    }
    function draw(g){
        const {i,t,lines,name}=movie, van=i<6, j=t<3.55?0:1;
        const tm=reduced()?t<.4?0:t<5.8?2:6.3:t;
        const open=ease((tm-.08)/.48)*(1-ease((tm-5.86)/.39));
        frame(g,(van?'SHUTTLE':'SUPPLY')+'   /   '+name.toUpperCase(),t<.94?name:j?'Ibrahim   ·   Porter':'Salih   ·   Mechanic',t<.94?'':lines[j],t,duration,(g,w,h)=>{
            const x=w>>1,y=h-31,a=pa(g);
            GizaSkyline.draw(g,w,h+6,tm);
            tarmac(g,w,h,0);
            const u=x-136;
            a.r(u-1,y-99,5,99,ink).r(u-15,y-93,47,18,ink).r(u-13,y-91,43,14,van?'#126771':'#94472c');
            label(g,van?'0'+(i+1):'CART',u+8,y-90,paper,'center',38);
            a.r(u-5,y-102,12,5,ink).hl(u-4,y-101,10,paper);
            halo(g,u+1,y-100,32,gold,.86);
            truck(g,x+6,y,van?'convoy':'quiet',0,open);
            people(g,x+2,y,tm,2);
            if(tm>1.8&&tm<4.7){
                const tx=x+2+(j?39:-39),ty=y-55;
                a.poly([[tx-4,ty],[tx+4,ty],[tx,ty+4]],mint);
            }
        });
    }
    return {clear,stop,update,street,caption,frame,truck,draw,active:()=>!!movie};
})();
