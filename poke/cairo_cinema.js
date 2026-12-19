// Chapter II close-ups. Each shot belongs to a single dialogue object.
// Advancing the conversation can cut it short at any frame. No movement,
// transfer, clock change or decision in the story depends on playback.
const CairoCinema=(()=>{
    const {abs,max,min,sin,cos,floor,round,PI}=Math;
    const ink='#19182f',wine='#89374b',cherry='#c84b42',cedar='#854137',
          oak='#b66240',dark='#462538',brass='#d38b41',gold='#ffd07a',
          cream='#fff0b8',ivory='#fffbe2',jade='#2e847c',cyan='#8aefda',sea='#1c4858';
    const memo=new WeakMap();
    let lena;
    function select(c,d){
        const f=c.f,{who:w,text}=d,has=s=>text.includes(s);
        // An object can be offered across the table without being accepted.
        // Only show a transfer once its speaker has actually described it.
        const shot=(role,item,pass=0,beat='')=>({role,item,pass,beat,room:c.room||'gate'});
        if(d.art)return;
        switch(c.room){
        case 'roof':
            if(w==='Umm Hassan'){
                if(f.stage==='roof')return shot('roof','tea',0,'bags');
                if(has('She dials'))return shot('roof','phone',-1,'joeLeaves');
                if(has('counts your rent'))return shot('roof','money',1);
                if(has('seven glasses'))return shot('roof','tea',1);
                if(has('turns off the radio'))return shot('roof','radio');
            }
            if(w==='El-Fishawy')return shot('roof','phone',0,'hold');
            break;
        case 'cafe':
            if(w==='El-Fishawy'&&c.time>=2520)return shot('library','tea',0,'boy');
            if(w==='Bishoy'&&has('buckles'))return shot('library','tea',0,'vanish');
            break;
        case 'library':
            if(!w&&has('third place'))return shot('library','sheet',0,'chair');
            if(w==='Bishoy'){
                if(has('petrol receipt'))return shot('library','receipt',1);
                if(has('Take this strip'))return shot('library','strip',-1);
                if(has('four messages'))return shot('library','letters');
                if(has('turns over')||has('Miriam rang'))return shot('library','sheet',0,'chair');
                if(has('send that back'))return shot('library','report');
                return shot('library','book');
            }
            if(w==='Hana Mostafa')return shot('lab','report',0,'reader');
            if(w==='The first account')return f.ch2_credit==='sealed'?shot('library','seal'):shot('lab','report');
            break;
        case 'museum':
            if(w==='Amira'){
                if(has('her own coffee'))return shot('museum','coffee',-1);
                if(has('stamped copy'))return shot('museum','seal',-1);
                return shot('museum',f.ch2_garden==='memory'?'coffee':'report');
            }
            break;
        case 'police':
            if(w==='Colonel Radwan'&&has('corridor'))return shot('police','report',0,'phoneCall');
            if(w==='Radwan'||w==='Abdeen')return shot('police','report',0,has('slips outside')?'clerkLeaves':'clerk');
            break;
        case 'gebali':
            if(w==='Hagg Mahmoud'&&has('prayer beads'))return shot('gebali','beads');
            if(w==='Hagg Mahmoud'&&has('a parcel'))return shot('gebali','parcel',-1);
            if(w==='The parcel'&&has('dispatch number'))return shot('gebali','parcel');
            break;
        case 'villa':
            if(d.recording)return shot('villa','recorder');
            if(w==='Conrad Vasse'){
                if(has('Nothing signed')){
                    if(f.ch2_offer==='terms')return shot('villa','report',-1,'lena');
                    if(f.ch2_offer==='number')return shot('villa','card',-1,'lena');
                    return shot('villa','coffee',0,'lena');
                }
                return shot('villa','card',has('swaps')?-1:0,'lena');
            }
            if(w==='The villa')return shot('villa','receipt',has('gives it to you')?-1:0,'lena');
            break;
        case 'train':
            if(w==='The left luggage desk'||w==='The first entry')return shot('train','halves',0,w==='The first entry'?'joined':'');
            if(w==='Station clerk'&&f.ch2_travel==='shift')return shot('train','ticket',-1);
            if(w==='Youssef'&&has('invitation'))return shot('joe',f.ch2_wedding?'card':'phone',0,'farewell');
            break;
        case 'printers':
            if(w==='Printer'&&has('machine stop'))return shot('printers','timecard',-1);
            break;
        case 'archive':
            if(w==='Archive clerk'&&has('seal through'))return shot('archive','seal',-1);
            break;
        case 'tomb':
            if(w==='Caretaker'&&has('stamped copy'))return shot('tomb','seal',1);
            break;
        case 'wedding':
            if(w==='Samah'&&has('green door'))return shot('wedding','card',-1,'party');
            break;
        case null:
            if(!f.ch2_chase||!['chase','library'].includes(f.stage))break;
            if(w==='Bab Zuweila'&&has('stitching'))return shot('ibrahim','bag',-1);
            if(w==='Ibrahim'&&has('sugar packet'))return shot('ibrahim','map',-1,'runHome');
            if(w==='Ibrahim'&&(has('taking the money')||has('counts his advance')))return shot('ibrahim','money',1);
            if(w==='Ibrahim'&&(has('boring bag')||has('wait for him')))return shot('ibrahim','bag',0,'hold');
            break;
        }
    }
    function ease(t,start,end){
        const u=max(0,min(1,(t-start)/(end-start)));
        return u*u*(3-2*u);
    }
    function glow(g,x,y,r,col){
        const p=g.createRadialGradient(x,y,0,x,y,r);
        p.addColorStop(0,col);p.addColorStop(1,col.slice(0,7)+'00');
        g.fillStyle=p;g.fillRect(x-r,y-r,2*r,2*r);
    }
    function brassLamp(a,x,y,t){
        a.vl(x,-100,y+96,ink).vl(x+1,-100,y+94,brass)
         .poly([[x-5,y],[x,y-7],[x+5,y]],dark).hl(x-5,y,11,gold)
         .r(x-4,y+1,9,8,ink).r(x-3,y+1,7,7,'#ed7637').r(x-2,y+1,4,6,cream)
         .vl(x,y+2,5,ivory).vl(x+2,y+1,6,oak).hl(x-4,y+8,9,gold)
         .poly([[x-4,y+9],[x+4,y+9],[x,y+13]],dark).vl(x,y+11,4,brass).px(x,y+14,cream);
        glow(a.g,x,y+4,15+sin(t*2)*.8,'#ffc66983');
    }
    function chair(a){
        a.r(-7,-23,15,23,ink).r(-6,-22,13,22,oak).r(-5,-21,11,20,brass).r(-5,-20,11,20,wine)
         .r(-4,-19,9,19,'#62253d').hl(-4,-22,9,cream);
        for(const s of [-1,1])a.vl(s*6,-25,21,oak).ell(s*6,-25,1,1,gold).px(s*6,-26,ivory);
        a.poly([[-3,-16],[0,-19],[3,-16],[0,-13]],brass).px(0,-16,cream);
    }
    function flowers(a,x,y,t){
        a.ell(x,y,7,2,ink).r(x-4,y-6,9,6,dark).r(x-3,y-6,7,5,oak)
         .hl(x-5,y-7,11,brass).hl(x-3,y-4,7,wine);
        for(let i=0;i<9;i++){
            const u=x+round(7*sin(5*i)+sin(t*.7+i)*.5),v=y-11-i%4*2;
            a.line(x,y-7,u,v,sea).ell(u,v,2,1,i%2?jade:sea).px(u,v-1,'#84be79');
            if(i%3===1)a.ell(u,v-1,1,1,cherry).px(u,v-2,cream);
        }
    }
    function table(a,r){
        const linen=r==='villa'||r==='wedding',civil=['train','police','archive'].includes(r);
        const top=linen?'#efcf9c':civil?'#5e8a83':oak;
        a.r(-23,-8,47,15,ink).r(-22,-7,45,13,dark).r(-20,-5,41,11,cedar)
         .r(-19,-4,39,10,dark).hl(-21,-6,43,brass)
         .poly([[-21,-12],[21,-12],[26,-6],[-26,-6]],ink)
         .poly([[-20,-11],[20,-11],[24,-7],[-24,-7]],top)
         .hl(-25,-7,50,linen?cream:brass).hl(-23,-8,47,'#43193842');
        const accent=civil?jade:linen?wine:sea;
        a.r(-10,-8,21,20,ink).r(-9,-8,19,19,accent).hl(-9,-8,19,linen?cherry:jade);
        for(const u of [-8,8])a.vl(u,-7,16,gold);
        for(let x=-5;x<=5;x+=5)a.poly([[x-2,-3],[x,-5],[x+2,-3],[x,-1]],brass).px(x,-3,cream);
        a.hl(-8,1,17,brass);
    }
    function mug(a,x,y,t,tea=false){
        a.ell(x,y+1,6,1,dark).ell(x,y,5,1,cream).hl(x-3,y,7,oak);
        if(tea){
            a.r(x-2,y-6,5,6,ink).r(x-2,y-6,4,5,'#fea253').r(x-1,y-4,3,4,'#93302f')
             .hl(x-2,y-6,5,ivory).vl(x-2,y-5,3,cream).hl(x-1,y-1,3,brass);
        }else{
            a.r(x+2,y-4,4,3,cream).px(x+4,y-3,dark).r(x-3,y-4,7,5,ink).r(x-2,y-4,5,4,cream)
             .hl(x-3,y-4,7,ivory).hl(x-2,y-4,5,dark).vl(x-2,y-3,3,gold);
        }
        for(let i=0;i<6;i++)a.px(x+round(sin(i*.8-t*2)),y-7-i,i<3?'#fffbd698':'#fffbd642');
    }
    function item(a,kind,x,y,t,joined){
        const g=a.g;
        g.save();g.translate(round(x),round(y));
        switch(kind){
        case 'coffee':case 'tea':
            mug(a,0,2,t,kind==='tea');break;
        case 'phone':
            a.r(-3,-5,7,11,ink).r(-2,-4,5,9,'#48748c').r(-2,-3,5,6,cyan)
             .hl(-1,-2,3,ivory).hl(-1,1,3,jade).px(0,4,cream);break;
        case 'recorder':
            a.r(-6,-3,13,7,ink).r(-5,-2,11,5,'#83929d').hl(-5,-2,11,cream)
             .r(-4,-1,6,3,sea).hl(-3,0,4,cyan).r(3,-1,2,2,cos(t*5)>0?cherry:wine);break;
        case 'money':
            a.r(-5,-3,11,7,ink).r(-4,-2,9,5,'#4b997a').hl(-4,-2,8,cyan)
             .hl(-4,1,9,sea).r(-1,-2,2,5,cream).px(3,-1,cream);break;
        case 'radio':
            a.line(4,-3,7,-11,ink).r(-7,-4,15,9,ink).r(-6,-3,13,7,oak)
             .ell(-2,0,3,3,dark).ell(-2,0,2,2,ink).r(2,-2,4,2,gold).hl(2,1,3,ink);break;
        case 'bag':case 'parcel':{
            const bag=kind==='bag';
            if(bag)a.line(-6,-2,-3,-7,ink).hl(-3,-7,7,ink).line(3,-7,6,-2,ink);
            a.r(-7,-4,15,9,ink).r(-6,-3,13,7,bag?cedar:brass).hl(-6,-3,13,bag?oak:gold)
             .hl(-6,0,13,bag?dark:cream).vl(-2,-3,7,bag?brass:cream).vl(3,-3,7,bag?brass:cream);
            if(bag)a.px(-2,1,cream).px(3,1,cream);else a.ell(0,0,1,1,wine).px(0,-1,cherry);
            break;
        }
        case 'beads':
            for(let i=0;i<15;i++)a.px(round(cos(i*2*PI/15)*6),round(sin(i*2*PI/15)*2),i%2?ink:cream);
            a.hl(5,1,4,gold).vl(8,1,5,wine);break;
        case 'book':
            a.r(-8,-4,17,9,ink).r(-7,-3,15,7,cream).vl(0,-3,7,brass).vl(1,-2,7,wine);
            for(const u of [-6,2])for(const v of [-2,0,2])a.hl(u,v,v===2?3:5,cedar);
            break;
        case 'halves':{
            const u=joined?0:round(5*(1-ease(t,.4,1.7)));
            a.r(-u-9,-3,10,7,dark).r(-u-8,-2,9,5,cream).r(u,-3,10,7,dark).r(u,-2,9,5,gold);
            a.hl(-u-7,-1,6,cedar).hl(-u-6,1,5,cedar).hl(u+1,-1,6,cedar).hl(u+1,1,4,cedar)
             .px(-u,1,ink).px(u,-1,ink);break;
        }
        default:{
            const narrow=kind==='receipt'||kind==='strip'||kind==='ticket',h=narrow?2:4;
            if(kind==='letters')for(const u of [-6,4,-2])a.r(u-5,-5,10,8,dark).r(u-4,-4,8,6,u===4?cream:brass);
            a.r(-6,-h,13,h*2+1,ink).r(-5,-h+1,11,h*2-1,kind==='card'?'#ffcb9f':cream).hl(-5,1-h,10,ivory);
            if(kind==='sheet')break;
            if(kind==='map'){
                a.line(-4,1,-2,-1,sea).hl(-2,-1,4,sea).line(2,-1,3,1,sea).px(4,1,cherry);
            }else if(kind==='card'){
                a.hl(-4,-2,9,wine).hl(-4,2,9,wine).ell(0,0,1,1,cherry).px(0,0,ivory);
            }else{
                a.hl(-4,0,6,cedar).hl(-4,1,3,brass);
                if(h>2)a.hl(-4,-2,8,oak).hl(-4,2,5,cedar);
                if(kind==='seal')a.ell(3,1,2,2,wine).px(3,0,cherry).px(2,1,gold);
                if(kind==='ticket')a.vl(3,-1,3,cherry);
                if(kind==='timecard')for(let i=-2;i<=2;i+=2)a.px(4,i,ink);
            }
            break;
        }}
        g.restore();
    }
    function skin(sheet){
        const l=sheet.look;
        return l.skinCol||SKINS[[2,4,6,8][l.skin||0]]||SKINS[2];
    }
    function actorAt(g,sheet,x,y,dir,t,speaking,pose,walk=0,run=false){
        const still=Game.set.motion;
        x=round(x);y=round(y);
        const blink=!still&&t%3.84<.11;
        let action='idle',frame=still?0:floor(t*4)%12;
        if(walk){
            action=run?'run':'walk';
            frame=floor(walk*.74)%12;
        }else if(pose!==null){
            action='talk';frame=pose;
        }else if(!still){
            const beat=floor(t*8)%19;
            if(speaking&&beat<6){action='talk';frame=beat+1;}
            if(!speaking&&beat>9&&beat<13)action='listen';
        }
        const pic=GizaArt.preview(sheet,dir,action,frame,blink);
        pa(g).ell(x+1,y,9,2,'#20193294');
        g.drawImage(pic,x-22,y-36);
    }
    function extra(g,s,cast,t,age,half){
        const b=s.beat,depth=.83;
        const side=['boy','vanish','clerk','clerkLeaves','party'].includes(b)?-1:1;
        const departure=b==='joeLeaves'||b==='clerkLeaves'||b==='vanish';
        const dist=!departure?0:(b==='vanish'?54:36)*max(0,age-(b==='vanish' ? .2 : .55));
        if(dist>half+12)return;
        let who;
        if(['boy','vanish'].includes(b))who=cast('ibrahim');
        else if(['bags','joeLeaves','party'].includes(b))who=cast('joe');
        else if(['clerk','clerkLeaves'].includes(b))who=cast('archive');
        else if(b==='lena')who=lena||(lena=personSheet(LOOKS.lena));
        else if(b==='reader')who=cast('library');
        if(!who)return;
        const x=round(side*(min(34,half-10)+dist)),y=-4;
        const dir=(dist?side:-side)>0?DIR.right:DIR.left;
        g.save();g.translate(x,y);g.scale(depth,depth);
        actorAt(g,who,0,0,dir,t+2.04,s.room==='villa'&&s.item==='receipt',null,dist,b==='vanish');
        if(b==='vanish')item(pa(g),'bag',-3,-8,t);
        if(b==='boy')mug(pa(g),6,-7,t,true);
        if(b==='bags')item(pa(g),'bag',-5,-3,t);
        g.restore();
    }
    function performance(g,s,c,cast,t,age,half){
        const a=pa(g),beat=s.beat,r=s.room,hand=s.pass;
        const run=beat==='runHome',leave=beat==='farewell'||beat==='phoneCall'||run;
        const step=leave?max(0,age-(run?2.47:1.65))*(run?48:31):0;
        const desk=!['roof','gate'].includes(r),hold=beat==='hold';
        const gesture=hand?ease(age,.26,1.22):0;
        const ix=round(hold?-10:hand*(gesture*2-1)*(desk?6:10));
        const lift=ease(age,.05,.53)*(1-ease(age,1.24,1.92));
        const iy=hand?round(-9-4*lift):-9;
        const grip=s.item==='phone'?3:s.item==='coffee'||s.item==='tea'?4:6;
        if(r==='library'||r==='cafe')chair(a);
        extra(g,s,cast,t,age,half);
        const hands=[];
        for(const side of [-1,1]){
            const guest=side===1,sheet=guest?cast(s.role):c.sheet;
            const walk=guest?step:0;
            if(walk>half+12)continue;
            const sx=walk?1:-side,dir=sx>0?DIR.right:DIR.left;
            const transfer=!!hand&&(age<2.16||(!desk&&side===hand));
            const giver=side===-hand;
            const reach=transfer
                ?ease(age,giver ? .04 : .28,giver ? .6 : .81)*(1-ease(age,giver?1.03:1.54,giver?1.5:2.12)):0;
            const contact=hold&&!guest||transfer&&(giver?age<1.15:age>.6);
            const pose=contact?max(1,round(3*reach)):transfer?round(3*reach):null;
            const x=round(side*(14-2*reach)+walk);
            const speak=guest&&age<3.65&&!['vanish','chair'].includes(beat);
            actorAt(g,sheet,x,0,dir,t+(guest ? .5 : 1.8),speak,pose,walk,run);
            // Match the fingertips to the item's leading/trailing edge.
            // At a desk it can settle on the cloth. On foot it stays held.
            if(contact){
                const p=skin(sheet),wrist=x+sx*(3+pose);
                const vy=-8-2*pose+(sheet.look.kid?2:0)-(sheet.look.tall?2:0);
                const hx=ix+side*grip,hy=iy+1;
                if(abs(hx-wrist)<6){
                    a.line(wrist,vy,hx,hy,p[1]).line(wrist,vy-1,hx,hy-1,p[0]);
                    hands.push([hx,hy,p]);
                }
            }
            if(guest&&beat==='phoneCall'){
                const u=x+(walk?5:-5),v=-15-round(ease(age,.22,.72)*6);
                a.r(u-2,v-3,4,8,ink).r(u-1,v-2,2,5,sea).hl(u-1,v-1,2,cyan)
                 .line(x,-12,u,v+3,skin(sheet)[1]).r(u-1,v+1,2,2,skin(sheet)[0]);
            }
        }
        if(desk){g.save();g.translate(0,2);table(a,r);g.restore();}
        else if(!hand&&!hold){
            a.ell(0,-4,12,3,ink).ell(0,-5,11,3,brass).ell(0,-6,10,2,cedar);
        }
        if(r==='museum')mug(a,17,-7,t+1);
        if(r==='cafe')a.r(7,-9,2,2,cream).r(10,-8,2,2,ivory);
        if(r==='library'&&s.item!=='book')item(a,'book',-16,-6,t);
        if(r==='villa'){
            a.ell(16,-10,5,1,ivory).hl(13,-10,7,brass).vl(16,-14,4,cream)
             .ell(16,-16,3,2,cream).ell(16,-17,2,1,wine).px(14,-17,ivory);
        }
        item(a,s.item,ix,iy,s.item==='halves'?age:t,beat==='joined');
        for(const [x,y,p] of hands)a.r(x-1,y-1,3,2,p[1]).hl(x-1,y-1,2,p[0]);
    }
    function draw(g,c,actor,cast,room,hour,top){
        if(!c.dialog||top<72||c.film||c.trip||c.mode)return false;
        let shot=memo.get(c.dialog);
        if(!shot){
            shot={start:c.t,scene:select(c,c.dialog)};
            memo.set(c.dialog,shot);
        }
        const s=shot.scene;
        if(!s)return false;
        const still=Game.set.motion,w=Game.VW;
        const age=still ? .78 : max(0,c.t-shot.start),t=still?0:c.t;
        const k=max(1,min(6,floor(w/82),floor((top-2)/34)));
        const half=w/(2*k),r=s.room;
        const focus=still?0:round(k*1.6*ease(age,.03,1.45));
        const center=(w>>1)-focus,base=round(top*.5+13*k);
        g.save();
        pa(g).r(0,top,w,Game.VH-top,ink);
        g.beginPath();g.rect(0,0,w,top);g.clip();
        g.imageSmoothingEnabled=false;
        const z=max(w/438,top/108,k*.53);
        g.save();
        g.translate(round(w/2-240*z-focus*.44),0);g.scale(z,z);
        CairoRooms.draw(g,r,t,hour);
        g.restore();
        const a=pa(g);
        a.r(0,0,w,top,'#130f2968');
        const shade=g.createLinearGradient(0,0,0,top);
        shade.addColorStop(0,'#0a0e26a4');shade.addColorStop(.38,'#0e122300');
        shade.addColorStop(.87,'#20122b62');shade.addColorStop(1,'#170f23f0');
        g.fillStyle=shade;g.fillRect(0,0,w,top);
        g.save();g.translate(center,base);g.scale(k,k);
        glow(g,1,-20,29,'#f19d4640');
        if(['roof','museum','wedding','gate'].includes(r)){
            for(const side of [-1,1])flowers(a,round(side*(half-5)),3,t);
        }else if(['cafe','library','villa','gebali','tomb'].includes(r)){
            const x=round(half-7);
            brassLamp(a,-x,-30,t);brassLamp(a,x,-28,t+2);
        }
        performance(g,s,c,cast,t,age,half);
        g.restore();
        const edge=g.createLinearGradient(0,0,w,0);
        edge.addColorStop(0,'#080920b8');edge.addColorStop(.24,'#08092000');
        edge.addColorStop(.76,'#08092000');edge.addColorStop(1,'#080920b8');
        g.fillStyle=edge;g.fillRect(0,0,w,top);
        a.r(0,0,w,3,ink).r(0,top-3,w,3,ink).hl(0,top-4,w,'#eaab5c96');
        g.restore();
        return true;
    }
    return {draw};
})();
