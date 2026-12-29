// Chapter III • street camera, harbour charts, field journal, and local puzzles.
const AlexView=(()=>{
    const {min,max,round,floor,abs,cos,sin,PI,hypot}=Math;
    const {districts,places,place,stops,district}=AlexCity;
    const ink='#0b1b31',navy='#14324a',blue='#28506a',mint='#77efda',gold='#ffcf76',sky='#add0d9',ivory='#fff4dd';
    const label=(...args)=>GizaArrival.label(...args);
    const clamp=(a,l,h)=>max(l,min(h,a));
    function plate(a,x,y,w,h,b='#597d8d',fill='#0c2036f5'){
        a.r(x+2,y+3,w,h,'#050f203f').r(x,y,w,h,b).r(x+1,y+1,w-2,h-2,fill).hl(x+4,y,min(w-8,34),gold);
    }
    function diamond(a,x,y,r,b){
        a.poly([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],b);
    }
    const people=new Map();
    function cast(id){
        if(people.has(id))return people.get(id);
        const C=CLOTH,n=typeof id==='number'?id:places.findIndex(p=>p.id===id)+12;
        const looks={
            launch:{skin:4,head:'hijab',headCol:C.coral,top:C.lagoon,topKind:'jacket',legs:C.navy,face:'glasses'},
            survey:{skin:2,hairStyle:'bob',hairCol:HAIRS[2],top:C.linen,topKind:'utility',legs:C.indigo,face:'glasses',tall:true},
            boat:{skin:2,head:'cap',headCol:C.navy,top:C.nile,topKind:'vest',legs:C.black,facialHair:'beard',face:'beard',beard:'#d2cebb',wide:true},
            market:{skin:5,head:'skullcap',headCol:C.linen,top:C.date,topKind:'shirt',legs:C.olive,face:'tache',tall:true}
        };
        const palette=[C.nile,C.linen,C.coral,C.navy,C.papyrus,C.lilac,C.ochre,C.olive,C.rose,C.lagoon,C.red];
        const sheet=personSheet(looks[id]||{skin:n%5+1,head:[null,'cap',null,'hijab','skullcap'][n%5],headCol:palette[(n+4)%11],
            hairCol:HAIRS[n%4],hairStyle:n%2?'side':'buzz',topKind:['shirt','jacket','vest','tunic'][n%4],
            top:palette[n%11],legs:n%3?C.navy:C.khaki,face:n%4===1?'glasses':n%6===0?'tache':null,wide:n%7===0});
        people.set(id,sheet);return sheet;
    }
    function actor(g,sheet,x,y,dir,speed=0,cycle=0){
        const c=Alex.current,low=c.low&&c.sheet===sheet;
        const frame=floor(speed?cycle%12:Game.set.motion?0:c.t*4%12);
        const pose=low?(speed?'sneak':'low'):speed===2?'run':speed?'walk':'idle';
        const img=GizaArt.preview(sheet,dir,pose,frame,!Game.set.motion&&c.t%4<.12);
        pa(g).ell(x+1,y,10,3,'#221f3c99');g.drawImage(img,round(x)-22,round(y)-36);
    }
    function player(g,c){actor(g,c.sheet,round(c.x),round(c.y),c.dir,c.speed,c.anim);}
    function tag(g,s,x,y,col=ivory){
        const a=pa(g),w=min(Game.VW-14,Txt.width(s)+16);
        x=round(x-w/2);y=round(y);
        a.r(x,y,w,17,'#0b1d32ec').hl(x+3,y+16,w-6,col);
        label(g,s,x+w/2,y+2,col,'center',w-6);
    }
    function street(g,c){
        const a=pa(g),w=Game.VW,h=Game.VH,[px,py]=CairoMotion.camera(c);
        const l=clamp(px-(w>>1),0,6400-w),t=min(1940-h,py-round(h*.70));
        const r=l+w,b=t+h,hour=c.hour();
        g.save();g.translate(-l,-t);
        if(t<245)AlexCoast.draw(g,c,l,r);
        AlexStreets.draw(g,c,l,t,r,b);
        const sites=places.filter(p=>p.x>=l-205&&p.x<=r+205&&p.y>=t-25&&p.y<b+236);
        for(const p of sites){
            g.save();if(c.y<p.y-111&&abs(c.x-p.x)<164)g.globalAlpha=.43;
            AlexFacades.draw(g,c,p);g.restore();
        }
        const at=max(t,245);
        if(at<b&&(hour<7||hour>=17)){
            const shade=hour<5||hour>=19?'#10264f72':hour<6||hour>=18?'#4c305549':'#f5894428';
            a.r(l,at,w,b-at,shade);
        }
        for(const p of sites)AlexFacades.light(g,c,p);
        const target=c.target();
        if(!c.dialog&&!c.show&&Game.showQuestLines()){
            const {trail}=AlexCity.guide(c);
            for(const [x,y] of trail){
                diamond(a,x,y,3,'#403441ba');diamond(a,x,y,2,c.pin?mint:gold);
            }
        }
        AlexQuarters.draw(g,c,l,t,r,b);player(g,c);AlexStreets.front(g,c,l,t,r,b);
        if(!c.dialog&&!c.show){
            for(const p of sites)if(target.id===p.id||Game.set.names&&abs(c.x-p.x)<210&&c.y>p.y-30){
                const on=p.id===target.id;
                tag(g,p.name,p.x,p.y-72,on?gold:ivory);
                if(on)diamond(a,p.x,p.y-46,5,gold);
            }
            for(const s of stops)if(abs(c.x-s.x)<210&&abs(c.y-s.y)<142)tag(g,'Tram   /   '+s.name,s.x,s.y-66,mint);
            if(target.id==='quay'&&t<290)tag(g,'Ferry window',2000,192,gold);
        }
        g.restore();
    }
    function room(g,c){
        const p=place(c.room),a=pa(g),w=Game.VW,h=Game.VH;
        g.save();
        g.translate(w>=480?(w-480)>>1:clamp((w>>1)-round(c.x),w-480,0),h>=288?(h-288)>>1:clamp(round(h*.59-c.y),h-288,0));
        AlexRooms.draw(g,c);AlexQuarters.room(g,c);
        actor(g,cast(p.id),240,146,DIR.down);
        player(g,c);
        if(!c.dialog&&!c.show){
            tag(g,p.who,240,85,gold);
            const marked=AlexQuarters.tasks(c,p.id).some(t=>!t.out)||AlexQuarters.invite(c,p);
            for(const x of marked?[396]:[85,396]){diamond(a,x,115,5,ink);diamond(a,x,115,3,mint);}
        }
        g.restore();
    }
    function clock(c){
        const pad=i=>String(floor(i)).padStart(2,'0');
        return ['Wed','Thu','Fri','Sat','Sun','Mon','Tue'][floor(c.time/1440)%7]+'  '+pad(c.hour())+':'+pad(c.time%60);
    }
    function hud(g,c){
        const a=pa(g),w=Game.VW,h=Game.VH,p=c.target(),n=c.near;
        const area=c.room?place(c.room).name:districts[district(c.x,c.y)];
        const full=w>=397,lead=c.pin?'To '+p.name:c.goal().title;
        const head=full?34:49;
        plate(a,7,6,w-14,head);
        label(g,lead,16,10,gold,'left',w-(full?126:25));
        label(g,area+'    /    '+clock(c),16,25,sky,'left',w-(full?125:25));
        if(!c.room){
            const dx=p.x-c.x,dy=p.y-c.y,angle=Math.atan2(dy,dx),u=w-26,v=full?23:43;
            const point=(t,d)=>[round(u+d*cos(t)),round(v+d*sin(t))];
            a.ell(u,v,10,10,blue).poly([point(angle,9),point(angle+2.5,7),[u,v],point(angle-2.5,7)],c.pin?mint:gold);
        }
        label(g,c.room?'Inside':p.name,w-42,full?17:39,c.pin?mint:ivory,'right',full?84:w-58);
        const s=c.unsaved?'Storage full    /    Session only':n?'E    '+n.label:c.notice>0?c.message:
            c.room?'E  Interact      ↓  Exit      J  Notes':'M  Map     C  Tram     J  Notes     T  Main lead     Esc  Menu';
        tag(g,s,w/2,h-24,c.unsaved?gold:n?mint:ivory);
    }
    // Use a postcard of the real doorway. No undiscovered side meeting gets
    // its own pin, and the paper map does not change a flag or move the player.
    const cards=new Map();
    function postcard(g,p,x,y,width){
        if(!cards.has(p.id)){
            const [pic,b]=mk(344,236);
            b.translate(172-p.x,224-p.y);
            AlexFacades.draw(b,{time:690,t:4,f:{}},p);
            cards.set(p.id,pic);
        }
        const h=round(width*.69);
        g.drawImage(cards.get(p.id),round(x-width*.5),y-h,width,h);
    }
    function map(g,c,x,y,w,h){
        const a=pa(g),tram=c.show==='tram',n=tram?4:8,all=tram?stops:places;
        const sel=all[c.sel],here=c.room?place(c.room):c;
        const u=x+10,v=y+28,bw=w-20,bh=h-84;
        a.r(u,v,bw,bh,'#1f676f');
        for(let k=0;k<12;k++)a.hl(u+((k*89+5)%(bw-17)),v+3+k%3*3,7+k%8,'#4c99a0');
        const left=u+4,right=u+bw-4,span=right-left;
        const top=v+12,ht=bh-15,rh=floor(ht/2),cw=span/4;
        const Y=row=>top+row*rh+rh-10;
        a.r(left,top,span,ht,'#112c43');
        for(let i=0;i<8;i++){
            const xx=left+round(i%4*cw),yy=top+(i>>2)*rh,on=sel.d===i;
            a.r(xx+1,yy+1,floor(cw)-2,rh-1,on?'#296579':'#234961');
            const cy=Y(i>>2);
            a.hl(xx,cy,round(cw),on?gold:'#86afbd');
            if(rh>=45){
                const dw=min(floor(cw*.45),round((rh-33)*1.48));
                for(let j=0;j<2;j++)postcard(g,places[i*2+j],xx+cw*(j?.75:.25),cy-7,dw);
            }
            if(rh>34)label(g,districts[i],xx+cw/2,yy+3,on?gold:sky,'center',max(8,cw-8));
            if(i<4)a.hl(xx+5,v+9,round(cw)-10,'#74bdbb');
            if(i===district(here.x,here.y)){
                const dot=round(xx+cw*.5);
                if(!tram)a.ell(dot,cy,5,5,ink).ell(dot,cy,3,3,mint);
                else diamond(a,dot+12,cy,3,mint);
            }
        }
        for(const [i,p] of all.entries()){
            const xx=round(left+span*(i%n+.5)/n),yy=Y(floor(i/n));
            const key=tram?p.d===c.target().d:p.id===(c.goal().id==='quay'?'launch':c.goal().id);
            diamond(a,xx,yy,i===c.sel?8:5,i===c.sel?ivory:ink);
            diamond(a,xx,yy,i===c.sel?6:3,key?gold:i===c.sel?mint:sky);
            if(i===c.sel)diamond(a,xx,yy,2,ink);
        }
        label(g,(tram?'Ride to ':sel.name+'   /   ')+districts[sel.d],u,y+h-53,ivory,'left',bw);
        label(g,tram?'Stops near '+places[sel.d*2].name+' and '+places[sel.d*2+1].name:'Lead    '+c.goal().title,u,y+h-37,gold,'left',bw);
        label(g,'Arrows   Select       E   '+(tram?'Ride':'Pin')+'       Esc   Close',u,y+h-19,mint,'left',bw);
    }
    function menu(g,c){
        const a=pa(g),w=min(Game.VW-14,444),h=min(Game.VH-14,250),x=(Game.VW-w)>>1,y=(Game.VH-h)>>1;
        const tab=c.show,items=Alex.rows(c),n=items.length;
        a.r(0,0,Game.VW,Game.VH,'#08132296');plate(a,x,y,w,h);
        const title={map:'Alexandria   /   City map',tram:'Alexandria   /   Tram',journal:'Casebook',press:'Story file',bag:'Field bag',pause:'The Fifth Fare',settings:'Settings'}[tab];
        label(g,title,x+11,y+7,gold,'left',w-113);label(g,c.money+' EGP',x+w-11,y+7,mint,'right',82);
        if(tab==='map'||tab==='tram')return map(g,c,x,y,w,h);
        if(tab==='journal'||tab==='press'){
            const item=items[c.sel],lines=Txt.wrap(item.text||item.body,w-32),cap=max(1,floor((h-93)/15));
            c.pages=Math.ceil(lines.length/cap)||1;c.page=clamp(c.page,0,c.pages-1);
            label(g,(c.sel||tab==='press'?'':'Current   /   ')+item.title,x+13,y+35,ivory,'left',w-26);
            a.hl(x+12,y+52,w-24,blue);
            for(const [i,s] of lines.slice(c.page*cap,c.page*cap+cap).entries())label(g,s,x+14,y+59+i*15,sky,'left',w-27);
            const follow=item.quarter?'    E   Pin':'';
            const swap=c.bg==='journalist'?(tab==='press'?'    Q   Casebook':'    Q   Story file'):'';
            label(g,(c.sel+1)+' / '+n+'    ↑ ↓   Entry'+(c.pages>1?'     ← →   Page':'')+follow+swap+'     Esc   Close',x+12,y+h-21,mint,'left',w-24);
            return;
        }
        const cap=max(1,floor((h-55)/22)),start=clamp(c.sel-floor(cap/2),0,max(0,n-cap));
        for(let i=start;i<min(n,start+cap);i++){
            const on=i===c.sel,yy=y+29+(i-start)*22,d=items[i];
            a.r(x+10,yy,w-20,20,on?'#236573':navy);
            if(on)a.r(x+10,yy,3,20,gold);
            label(g,tab==='settings'?d.label:d,x+19,yy+4,on?ivory:sky,'left',tab==='settings'?w*.5:w-34);
            if(tab==='settings')label(g,d.opts[Game.setIndex(d.key)],x+w-17,yy+4,mint,'right',w*.39);
        }
        label(g,(c.sel+1)+' / '+n+'     ↑ ↓   Select     '+(tab==='settings'?'← →   Change':'Esc   Close'),x+11,y+h-20,mint,'left',w-22);
    }
    function puzzle(g,c){
        const w=Game.VW,h=Game.VH,a=pa(g),s=c.activity,u=w>>1,v=h>>1;
        const stars=s.kind==='stars';
        if(!stars){
            const scale=min(1,(h-56)/159,w/202);
            const top=floor((h-45-scale*159)/2)+20;
            g.save();g.translate(u,top-88*scale);g.scale(scale,scale);g.translate(-2000,0);
            AlexCoast.draw(g,c,2000-u/scale,2000+u/scale);
            for(const [i,[x,y]] of [[1930,126],[2000,230],[2070,126]].entries()){
                const col=i===s.pos?gold:ivory;
                for(const j of [-1,1]){
                    a.hl(x-12,y+10*j,6,col).hl(x+6,y+10*j,6,col);
                    a.vl(x+12*j,y-10,6,col).vl(x+12*j,y+4,6,col);
                }
                if(i===s.pos){diamond(a,x,y-18,7,ink);diamond(a,x,y-18,5,gold);}
            }
            g.restore();
            if(h>=213)label(g,['West crane','Red mooring post','East crane'][s.pos],u,min(h-42,top+161),gold,'center');
        }else{
            const radius=round(min(w*.33,(h-62)*.46));
            a.r(0,0,w,h,'#18334a');
            for(let j=0;j<w;j+=21)a.vl(j,0,h,'#2b4d5f');
            for(let j=0;j<h;j+=21)a.hl(0,j,w,'#2b4d5f');
            const pt=(d,q)=>[round(u+cos(d)*q*radius),round(v+sin(d)*q*radius)];
            for(const [r,col] of [[1,ink],[.96,gold],[.92,'#754542'],[.8,'#ad7848'],[.76,'#854f3a']])a.ell(u,v,round(r*radius),round(r*radius),col);
            for(let i=0;i<32;i++)a.line(...pt(i*PI/16,.83),...pt(i*PI/16,.91),gold);
            for(const [d,q] of [[-.44,.68],[1.9,.58],[3.52,.41]]){
                diamond(a,...pt(d,q),5,mint);
                const [x,y]=pt(d+(s.pos-3)*PI/4,q);
                a.ell(x,y,6,6,ink).ell(x,y,5,5,s.pos===3?mint:navy);
                diamond(a,x,y,3,gold);
            }
            diamond(a,u,v,3,gold);
        }
        tag(g,stars?'Turn the three holes over the green stars':'Dina   /   Find a point that never moves',u,3);
        tag(g,s.hint?(stars?'Watch the green stars. Turn to match.':'Even a crane can swing. Look down.'):stars?'← →   Turn     E   Read      Esc   Back':'← →   Select     E   Check     Esc   Back',u,h-21,mint);
    }
    function tram(g,c){
        const w=Game.VW,h=Game.VH,s=c.trip,a=pa(g);
        const d=s.to.x<s.from.x?-1:1;
        // Follow one carriage at street speed. Cut to the destination at the bell.
        const u=round(s.from.x+d*(118*s.t+10*s.t*s.t));
        g.save();g.translate(-u+(w>>1),round(h*.57)-802);
        const l=u-(w>>1),t=802-round(h*.57);
        AlexStreets.draw(g,c,l,t,l+w,t+h);
        for(const p of places)if(p.y<800&&abs(u-p.x)<w*.5+200)AlexFacades.draw(g,c,p);
        AlexStreets.tram(g,u,807,d,false);
        g.restore();tag(g,s.from.name+'    →    '+s.to.name,w/2,12,gold);
        tag(g,'E   Skip ride',w/2,h-27);
    }
    function draw(g,c){
        const w=Game.VW,h=Game.VH,a=pa(g);
        g.save();g.imageSmoothingEnabled=false;a.r(0,0,w,h,ink);
        if(c.activity){
            const k=c.activity.kind;
            if(k==='neighbourhood')AlexQuarters.render(g,c);
            else if(k==='tomb')AlexTomb.draw(g,c);
            else if(k==='dive')AlexDive.draw(g,c);
            else if(k==='docket')AlexPress.draw(g,c);
            else puzzle(g,c);
            if(c.hold){a.r(0,0,w,h,'#081322b0');tag(g,'Paused     /     P   Resume',w/2,h/2-9,gold);}
        }else if(c.trip)tram(g,c);
        else{
            if(c.film){
                AlexCoast.arrival(g,c);plate(a,9,9,188,23);label(g,'Chapter III    /    Alexandria',18,14,gold,'left',166);
            }else if(c.room)room(g,c);
            else street(g,c);
            if(c.dialog){AlexQuarters.cutaway(g,c);CairoView.dialogue(g,c);}
            else if(c.show)menu(g,c);
            else hud(g,c);
            if(c.shade>0&&!Game.set.motion){g.globalAlpha=c.shade/.2;a.r(0,0,w,h,ink);}
        }
        g.restore();
    }
    return {draw,cast,actor};
})();
