// Cairo's public life is tied to the pavement and the hours of the district.
// Fixed paths and the chapter clock keep the same groups on a street when
// the camera turns back. No crowd member is a solid, an objective or a clue.
const CairoCrowds=(()=>{
    const {min,max,round,floor,abs,sin,cos,PI}=Math;
    const ink='#2b1e37',tea='#9c4633',cream='#fff0bd',gold='#ffc653',blue='#2c537b',
        mint='#66d3c4',red='#df5346',grass='#749447',wood='#ab603b',shade='#291b3559';
    const clamp=u=>min(1,max(0,u));
    const between=(v,a,b)=>clamp(min(v-a,b-v)*4);
    const districts={
        // Early starts around the station and churches. The Khan keeps
        // its evening tea trade well after the stalls close.
        zamalek: [8,7,22,'flowers'], shubra:[10,6,23,'basket'],
        station: [12,5,24,'case'],   dead:  [5,6,19,'jug'],
        river:   [9,6,22,'basket'],  downtown:[12,7,21,'file'],
        khan:    [12,8,24,'tray'],   coptic:[9,6,18,'books']
    };
    const publicDoors={
        gallery:'file',hotel:'case',garage:'jug',samira:'tray',tailor:'basket',
        books:'books',train:'case',printers:'file',workshop:'jug',masons:'jug',
        hospital:'flowers',club:'jug',museum:'file',bank:'file',cafe:'tray',
        library:'books',church:'flowers',synagogue:'books',stalls:'books'
    };
    const children=[];
    function child(i){
        const n=i%4,C=CLOTH;
        if(!children[n])children[n]=personSheet({
            kid:true,skin:n?2:3,top:[C.ochre,C.lagoon,C.red,C.lilac][n],
            topKind:n%2?'football':'tee',legs:C.navy,botKind:n%2?'shorts':'jeans',
            head:n%2?'cap':null,headCol:n===1?C.red:C.ochre,
            hairStyle:n===2?'pigtails':'curls',hairCol:HAIRS[2],shoe:C.white
        });
        return children[n];
    }
    function parcel(a,x,y,dir,kind,t){
        const side=dir===DIR.left?-1:1;
        x+=side*8;
        if(dir===DIR.up)y-=2;
        switch(kind){
        case 'case':{
            // A rolling case follows the passenger's hand.
            x-=side*21;
            a.line(x,y-11,x+side*5,y-15,ink).r(x-6,y-11,13,11,ink).r(x-5,y-10,11,8,wood)
                .hl(x-4,y-10,9,gold).vl(x-3,y-9,7,tea).vl(x+3,y-9,7,tea)
                .r(x-2,y-8,4,3,cream).r(x-4,y,2,2,ink).r(x+3,y,2,2,ink);
            break;
        }
        case 'basket':case 'flowers':
            a.ell(x,y-10,6,6,ink).ell(x,y-10,5,5,gold).ell(x,y-9,4,4,tea)
                .r(x-7,y-11,15,6,ink).r(x-6,y-10,13,4,wood).hl(x-6,y-9,13,gold);
            if(kind==='flowers'){
                for(let i=-1;i<=1;i++){
                    const u=x+i*4,v=y-19+abs(i)*3;
                    a.line(x,y-12,u,v,grass).ell(u,v,3,2,ink).ell(u,v,2,2,i?red:cream).px(u,v,gold);
                }
            }else for(let i=-1;i<=1;i++)a.ell(x+3*i,y-11,2,2,i===0?red:grass).px(x+3*i,y-12,gold);
            break;
        case 'tray':
            a.hl(x-7,y-11,15,ink).hl(x-8,y-12,17,gold);
            for(const dx of [-3,2])a.r(x+dx-2,y-17,5,5,ink).r(x+dx-1,y-16,3,4,red).hl(x+dx-2,y-17,5,cream);
            a.px(x-3+round(sin(t*3)),y-19-floor(t*4)%5,'#fff1d68c');
            break;
        case 'books':case 'file':
            a.r(x-7,y-15,13,9,ink).r(x-6,y-14,11,7,kind==='books'?blue:wood)
                .hl(x-5,y-14,10,cream).hl(x-4,y-11,4,gold);
            if(kind==='books')a.hl(x-6,y-10,11,cream).hl(x-6,y-11,11,red);
            break;
        case 'linen':
            a.r(x-7,y-16,14,11,ink).r(x-6,y-15,12,4,mint).hl(x-6,y-14,12,cream)
                .r(x-6,y-10,12,4,red).hl(x-6,y-8,12,gold).vl(x+3,y-15,9,cream);
            break;
        case 'copper':case 'jug':
            a.r(x-1,y-16,4,5,ink).hl(x-1,y-15,4,mint).r(x-3,y-13,8,9,ink)
                .r(x-2,y-12,6,7,kind==='jug'?blue:wood)
                .hl(x-2,y-11,6,kind==='jug'?mint:gold).vl(x-1,y-10,3,cream);
            break;
        case 'pinwheel':{
            a.vl(x,y-17,10,wood);
            for(let i=0;i<4;i++){
                const r=t*3.3+i*1.571;
                a.line(x,y-17,x+round(cos(r)*4),y-17+round(sin(r)*4),ink)
                    .ell(x+round(cos(r)*3),y-17+round(sin(r)*3),1,1,i%2?gold:red);
            }
            a.px(x,y-17,cream);break;
        }
        }
    }
    const plans=new WeakMap();
    function plan(b){
        let items=plans.get(b);
        if(items)return items;
        items=[];
        for(const o of CairoBlocks.objects(b)){
            if(o.kind==='stall'){
                // Walk up an actual clear aisle to the merchandise. A flower
                // box, seat or parked van can shorten an aisle in this layout.
                let distance=0;
                for(let j=11;j<=105;j+=3){
                    if([-7,0,7].some(dx=>CairoAtlas.solid(o.x-11+dx,o.y+j)))break;
                    distance=j-11;
                }
                if(distance>29)items.push({o,distance});
            }else if(o.kind==='shade'||(o.kind==='bench'&&o.seed%3===0))
                items.push({o});
        }
        plans.set(b,items);
        return items;
    }
    // Around one block continuously. On north pavements leave clearance
    // for boarding passengers, and on south pavements for outdoor trades.
    function pavement(c,b,distance,inset,back){
        const l=b.x+inset,r=b.x+b.w-inset,u=b.y+inset,v=b.y+b.h-inset;
        const w=r-l,h=v-u,length=2*(w+h);
        let s=((distance%length)+length)%length;
        let x,y,dir;
        if(s<w){
            x=l+s;y=u;dir=back?DIR.left:DIR.right;
            if(b.y%1152&&b.w===840)y+=8*clamp(min(s,w-s)/18);
            if(b.x%3360===1680&&b.y%2304===1152&&s<110)
                y+=max(0,b.y+97-y)*clamp((110-s)/36);
        }else if(s<w+h){
            x=r;y=u+s-w;dir=back?DIR.up:DIR.down;
        }else if(s<2*w+h){
            x=r-(s-w-h);y=v;dir=back?DIR.right:DIR.left;
        }else{
            x=l;y=v-(s-2*w-h);dir=back?DIR.down:DIR.up;
        }
        if(b.x%3360===1680&&b.y%2304===1152&&x===l&&y<u+23)
            y+=max(0,b.y+97-y);
        if(y>v-40){
            const k=clamp((y-v+40)/40);
            // Skirt the workbench as a short curve, including the turn.
            const dy=CairoCorners.skirt(c,x,v);
            y+=k*(dy+CairoEvents.skirt(c,x,v+dy));
        }
        return {x,y,dir};
    }
    function layers(g,c,b,cx,cy,hour,list,actor,cast){
        const still=Game.set.motion===1,t=still?0:c.t,clock=still?{t:0}:c;
        const storm=CairoAir.sample(c).storm;
        const [density,open,close,load]=districts[b.district];
        const day=between(hour,open,close),rush=max(between(hour,7,9.5),between(hour,16,19));
        const sunday=b.district==='khan'&&floor(c.time/1440)%7===4;
        const busy=day*(sunday ? .6 : 1),seed=b.i*31;
        const w=Game.VW,h=Game.VH,a=pa(g);
        function figure(px,py,id,dir,mode,stride,prop,opacity,gesture=0){
            const x=round(px)-cx,y=round(py)-cy;
            if(opacity<=.02||x< -26||x>w+26||y< -8||y>h+44)return;
            // Incidental figures never take focus from the player.
            if(!c.trip)opacity*=.32+.68*clamp((abs(c.x-px)+abs(c.y-py)-9)/17);
            list.push([y,()=>{
                const fade=opacity<.995;
                if(fade){g.save();g.globalAlpha*=opacity;}
                const kid=mode==='child',talk=mode==='talk',sitting=mode==='sit';
                const sheet=kid?child(id):cast(id%23);
                const frame=still?0:(floor(stride)%12+12)%12;
                const bob=mode==='walk'&&!still?round(abs(sin(frame*.524))):0;
                if(kid||talk||sitting){
                    const pic=GizaArt.preview(sheet,dir,kid?'walk':'talk',kid?frame:gesture, !still&&(t+id*.3)%4.6<.13);
                    if(kid){
                        a.ell(x,y,7,2,shade);g.drawImage(pic,x-17,y-28,34,31);
                    }else if(sitting){
                        // Use the actual bench seat. Bend the lower legs over
                        // the edge instead of burying a standing sprite.
                        g.drawImage(pic,0,0,44,30,x-22,y-33,44,30);
                        for(const s of [-1,1])a.r(x+s*4-2,y-8,5,8,ink)
                            .r(x+s*4-1,y-8,3,5,'#4b4966').hl(x+s*4-2,y-1,5,cream);
                    }else{
                        a.ell(x,y,10,3,shade);g.drawImage(pic,x-22,y-36);
                    }
                }else actor(g,clock,sheet,x,y,dir,mode==='walk'?1:0,frame,id*.31);
                if(prop)parcel(a,x,y-bob,dir,prop,t);
                if(storm>.42&&!kid&&!sitting&&dir!==DIR.up){
                    const side=dir===DIR.left?-1:1;
                    a.r(x-6,y-21,13,3,'#ba7852').hl(x-5,y-21,11,cream)
                        .line(x+5*side,y-17,x+8*side,y-22,ink).r(x+7*side-1,y-23,3,4,gold);
                }
                if(fade)g.restore();
            }]);
        }
        // Stagger shifts instead of clearing the street on the hour. Each
        // lane moves at one speed to keep its groups from overtaking.
        const headcount=2+(density-2)*busy+(b.district==='station'||b.district==='downtown'?rush*2:0);
        const wardrobe=floor(hash2(b.i,206)*23);
        for(let j=0;j<density+2;j++){
            const n=seed+j,alpha=clamp(headcount-j)*(1-storm*(j<2 ? .15 : 1));
            if(alpha<=.04)continue;
            const back=j%2===1,inset=back?76:90,sign=back?-1:1;
            const len=2*(b.w+b.h-4*inset),pace=back?42:34;
            const seats=floor((density+3)/2);
            // The two friends pause, face each other and catch up with
            // the flow. Their distance is continuous across both turns.
            const friends=j===3&&b.i%4!==1;
            const beat=(t+seed*.73)%18,stopped=friends&&beat<3.2;
            const elapsed=friends?t-beat+max(0,beat-3.2)*18/14.8:t;
            const d=len*(hash2(b.i,back?22:21)+(j>>1)/seats)+sign*elapsed*pace;
            const p=pavement(c,b,d,inset,back);
            const family=j===2||(j===5&&b.i%2===0);
            const carry=j%3===0?load:null;
            const q=hash2(n,6);
            const id=(wardrobe+j*7)%23;
            if(friends){
                const tail=pavement(c,b,d-sign*29,inset,back);
                const dx=tail.x-p.x,dy=tail.y-p.y,side=abs(dx)>abs(dy);
                const toward=side?(dx<0?DIR.left:DIR.right):(dy<0?DIR.up:DIR.down);
                const away=side?(dx<0?DIR.right:DIR.left):(dy<0?DIR.down:DIR.up);
                const gesture=1+round(1.5*(1+sin(t*7)));
                figure(p.x,p.y,id,stopped?toward:p.dir,stopped?'talk':'walk',
                    elapsed*pace/3.4,null,alpha,beat<1.5?gesture:0);
                figure(tail.x,tail.y,id+11,stopped?away:tail.dir,stopped?'talk':'walk',
                    elapsed*pace/3.7,null,alpha,beat>1.5?gesture:0);
            }else figure(p.x,p.y,id,p.dir,'walk',t*pace/3.4,carry,alpha);
            if(family){
                const lag=22+3*sin(t*1.6+q*9);
                const tail=pavement(c,b,d-sign*lag,inset,back);
                figure(tail.x,tail.y,n,tail.dir,'child',t*pace/2.6,n%3?'pinwheel':null,alpha*between(hour,7,21)*(1-storm));
            }
        }
        // At crossings the second clock belongs to the traffic signal.
        // One pedestrian walks the zebra, waits, then returns on the next
        // green. The signal itself is held in reduced motion mode.
        const cross=b.y+b.h;
        if((cross===1152||cross===3456)&&[840,4500,7560,10920].includes(b.x)){
            const phase=CairoTraffic.phase(c,b.x,cross,false);
            const trip=CairoTraffic.turns(c,b.x,cross);
            const reverse=(trip+b.i)%2===1;
            const travel=clamp((phase-.36)/4.49);
            const x=b.x+(reverse?-1:1)*(travel*174-87);
            const walk=travel>0&&travel<1,dir=reverse?DIR.left:DIR.right;
            const wait=reverse?DIR.right:DIR.left;
            // Wait on the pavement and look back after the light changes.
            figure(x,cross-72,seed+23,walk||phase<6?dir:wait,walk?'walk':'idle',
                travel*50,'file',(1-storm*.78)*(.4+.6*busy));
        }
        if(busy<.01)return;
        // Customers disappear into the door, then return with their purchases.
        const p=b.place,goods=p&&publicDoors[p.id];
        if(goods){
            const side=(CairoCorners.spots.find(o=>o.id===p.id)?.side||1)*-1;
            const cycle=15+seed%7,v=(t+hash2(seed,11)*cycle)%cycle;
            const outside=min(v,cycle-v);
            if(outside<5){
                const walk=clamp((4.9-outside)/4.3),leaving=v>5;
                const step=clamp(walk*6),distance=clamp((walk-1/6)*1.2);
                const x=p.x+side*distance*137,y=p.y+3+step*22;
                const dir=walk<1/6?(leaving?DIR.down:DIR.up):(side*(leaving?1:-1)>0?DIR.right:DIR.left);
                const opacity=busy*clamp(walk*8);
                figure(x,y,seed+17,dir,walk<1?'walk':'idle',walk*45,
                    leaving||v<.25?goods:null,opacity);
            }
        }
        // Local life is attached to the same plan the artist and collision
        // grid use. A market on its rest day has no customers at its shutters.
        for(const {o,distance} of plan(b)){
            const n=o.seed;
            if(o.x<cx-48||o.x>cx+w+48||o.y>cy+h+50||o.y<cy-125)continue;
            const shelter=busy*(1-storm*.38),outside=busy*(1-storm);
            if(o.kind==='stall'){
                if(sunday||hour<6||hour>=(b.district==='coptic'?18:23))continue;
                const seconds=distance/30,cycle=2*seconds+5;
                const v=(t+n*.13)%cycle,walk=min(v,cycle-v,seconds);
                const y=o.y+11+distance-walk*30;
                const mode=walk===seconds?'talk':'walk';
                // Unstaffed stalls attract browsers. Only occupied stalls
                // can hand something across the counter.
                const away=v>seconds+5,staffed=n%3!==0;
                const prop=o.type==='papers'?'books':o.type==='linen'||o.type==='copper'?o.type:'basket';
                figure(o.x-11,y,n,away?DIR.down:DIR.up,mode,walk*9,staffed&&v>=seconds+2.28?prop:null,
                    outside*clamp(min(v,cycle-v)*1.7),round(1+sin(t*4)));
                if(staffed&&!still&&outside>.8&&v>seconds+1.4&&v<seconds+2.28){
                    const q=(v-seconds-1.4)/.88;
                    const x=round(o.x+6-q*9)-cx,j=round(o.y-20+q*19-9*sin(q*PI))-cy;
                    const color=prop==='books'?cream:prop==='copper'?gold:prop==='linen'?mint:red;
                    list.push([j+42,()=>a.ell(x,j,3,3,ink).ell(x,j,2,2,color).px(x-1,j-1,gold)]);
                }
            }else if(o.kind==='shade'){
                for(const d of [-1,1]){
                    const wave=(t+n+d*2.6)%5<2.2?round(2+sin(t*3)):0;
                    figure(o.x+d*26,o.y+1,n+d*3,d>0?DIR.left:DIR.right,'sit',0,null,shelter,wave);
                }
            }else if(o.kind==='bench'){
                figure(o.x,o.y+4,n,DIR.down,'sit',0,'books',outside,0);
            }
        }
    }
    return {layers};
})();
