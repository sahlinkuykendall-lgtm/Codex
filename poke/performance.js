// The workers have their own hands, counters and lunch breaks. These are
// painted in the same depth queue as their bodies, with no world entities.
// Only StreetMemory.update advances a relationship. Photos and redraws are
// pure samples of the clock, so opening the field desk cannot skip a meal.
const PerformanceArt=(()=>{
    const {round:R, floor:F, min, max, abs, sin, cos, PI}=Math;
    const tau=2*PI,limit=t=>max(0,min(1,t)),ease=t=>t*t*(3-2*t);
    const step=(t,start,end)=>ease(limit((t-start)/(end-start)));
    const pulse=(t,a,b,c,d)=>step(t,a,b)-step(t,c,d);
    const mixAt=(a,b,f)=>R(a+(b-a)*f);
    const mod=(t,n)=>(t%n+n)%n;
    const ink='#251c34',pine='#944d32',ochre='#d98743',gold='#ffc368',white='#ffefc6',
        blue='#51999f',deep='#315273',shallow='#a9e3dc',wine='#9c3b43',berry='#ef6a53';
    const reduce=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    const quiet=()=>reduce||Game.set.motion===1;
    // The accent is shared by the two aprons, the counter and supply tags.
    const threads=[[wine,berry],['#176870','#48c4b0'],['#584270','#ad83bb'],['#225680','#539dd7'],['#4c6237','#a3bf61']];
    const dye=q=>threads[F((q.seed-(q.runner?1:0))/2)%threads.length];
    const links={
        oven:['My partner saved you the end.','I hear you like it warm.'],
        lamps:['I hear you stopped by for oil.','I know. Mind that little flame.'],
        tools:['The runner mentioned you.','That bearing is quiet now.'],
        letters:['I hear you met my carrier.','You met the one who sorts it all.'],
        fruit:['We saved the sweet ones for you.','Our seller sends regards.'],
        fish:['You found the other half of us.','I hear you know my boss.'],
        tea:['My runner put out another cup.','One more for tea, I hear.'],
        rope:['We spoke of you over the coil.','You met my knot teacher, then.'],
        cases:['The porter said to say hello.','Sent you to the strong one, eh?'],
        ink:['My friend warned you about ink?','They tell me you know the shop.'],
        linen:['I hear you met my helper.','I hear you know the needle hand.'],
        maps:['The runner told me you came.','You know who draws them, then.']
    };
    // A brief overheard exchange in each region, including both routes in
    // chapter XIII. These conversations stay on the street. No quest hints.
    const local={
        archaeologist:['Sand in my bread again.','Try the pocket with a flap.'],
        inspector:['The donkey ate my shopping list.','Good. Fewer errands.'],
        fixer:['Another gull stole my lunch.','Same thief. One pink foot.'],
        journalist:['I count the ships at breakfast.','I count the horns in my sleep.'],
        cairo:['I took the long way here.','All the ways here are long.'],
        alex:['My washing smells of salt.','Mine went over the balcony.'],
        4:['Hear the frogs last night?','So did the baby. All night.'],
        5:['My new cup leans a little.','Turn the low side toward you.'],
        6:['I shook sand out of my watch.','Is it running on desert time?'],
        7:['More dates from the garden?','The soft ones are for us.'],
        8:['The train woke me at five.','Saved you buying a clock.'],
        9:['A balloon went over our roof.','Did they see my clean sheets?'],
        10:['The cups roll with the boat.','I put mine in my shoe.'],
        11:['The boatman brought my hat back.','Very decent of the wind.'],
        12:['The lake looks like glass.','Till the first engine starts.'],
        13:['The hills went pink at dawn.','You should paint them again.'],
        113:['The quay cats slept on my coat.','You left fish in it again.'],
        14:['Any tea left after the truck?','The kettle survived. Just.']
    };
    const meals=[
        ['You pour. I brought the mint.','Two leaves in yours, I know.'],
        ['You kept the bigger half.','Here. Take it, then.'],
        ['A double already?','You taught me that trick.']
    ];
    function talk(q){
        if(q.elapsed>=9&&q.elapsed<13.2&&q.runner===(q.elapsed>=11.1)){
            const lines=local[q.region];
            if(lines)return lines[+q.runner];
        }
        return '';
    }
    // For each actual pair only one worker records a joint event. The serial
    // is the absolute start minute of the encounter, including night shifts.
    // Never count frames, tab switches or a reload during the same exchange.
    const valid=k=>typeof k==='string'&&/^nbr_[a-z0-9]+_[0-9]{1,2}$/.test(k);
    function restore(pairs,data){
        if(!Array.isArray(data))return;
        for(const row of data.slice(-64)){
            if(!Array.isArray(row)||!valid(row[0])||row.length!==5||!row.slice(1).every(Number.isSafeInteger))continue;
            const [id,last,loads,breaks,heard]=row;
            if(abs(last)>1e8||min(loads,breaks)<0||max(loads,breaks)>999||heard<0||heard>3)continue;
            pairs.set(id,{last,loads,breaks,heard});
        }
    }
    const pack=pairs=>Array.from(pairs,([id,h])=>[id,h.last,h.loads,h.breaks,h.heard]).slice(-64);
    function meet(pairs,crew,visits){
        // Both people are generated together. Work with their pair IDs
        // rather than proximity to passers-by or quest characters.
        let active;
        for(const q of crew){
            if(q.occasion==null||!q.runner||!['unload','lunch'].includes(q.state))continue;
            if(!active)active=new Map();
            active.set(q.pair,q);
        }
        if(!active)return;
        for(const q of crew){
            const p=active.get(q.pair);
            if(!p||q.runner||q.occasion!==p.occasion||q.moving||abs(p.x-q.x)>52||abs(p.y-q.y)>3)continue;
            const lunch=q.state==='lunch';
            if(lunch?q.elapsed<2:q.state!=='receive'||q.elapsed<2.25)continue;
            let h=pairs.get(q.pair);
            if(!h){
                h={last:q.occasion-1,loads:0,breaks:0,heard:0};
                pairs.set(q.pair,h);
            }
            if(h.last<q.occasion){
                h.last=q.occasion;
                if(lunch)h.breaks=min(999,h.breaks+1);
                else h.loads=min(999,h.loads+1);
            }
            // Workers can introduce a visitor to the other half of the
            // pair, even if that partner is later met on the road.
            if(visits(q))h.heard|=2;
            if(visits(p))h.heard|=1;
        }
    }
    const introduction=(q,h)=>h&&(h.heard&(q.runner?2:1))?links[q.job]?.[+q.runner]:'';
    const record=(c,q)=>typeof StreetMemory!=='undefined'?StreetMemory.pair(c,q):null;
    function ritual(q,h){
        const seed=q.seed-(q.runner?1:0);
        // Change seats at the board and take turns pouring. Base the next
        // meal on completed deliveries, not on a random choice every frame.
        const turns=(h?.breaks||1)-1;
        const first=({tea:0,oven:1,letters:2,cases:2,fruit:1,tools:2,fish:0})[q.job]??seed%3;
        return {game:(first+(h?.loads||0)+turns)%3,left:(turns+F(seed/4))%2===0};
    }
    function banter(c,q){
        if(q.state!=='lunch'||q.elapsed<18||q.elapsed>=22.2)return '';
        const h=record(c,q),{game,left}=ritual(q,h),second=q.elapsed>=20.1;
        if(q.runner!==(!left!==second))return '';
        return meals[game][+second];
    }
    // Local coordinates. Positive X always points towards the work, and
    // (0,0) is the worker's foot. Keep limbs connected at the wrist and
    // the elbow, even when an eighteen-pixel machine hides the far hand.
    function rod(a,x,y,u,v,w,c){
        const x0=x-w/2|0,y0=y-w/2|0;
        const n=max(1,abs(u-x),abs(v-y));
        for(let j=0;j<=n;j++)a.r(x0+R(j*(u-x)/n),y0+R(j*(v-y)/n),w,w,c);
    }
    function limb(a,x,y,u,v,c){
        rod(a,x,y,u,v,4,ink);rod(a,x,y,u,v,2,c);
    }
    function skin(L){return L.skinCol||SKINS[[2,4,6,8][L.skin||0]]||SKINS[2];}
    function hand(a,L,x,y){
        const [base,shadow]=skin(L);
        a.r(x-2,y-2,4,4,ink).r(x-1,y-1,3,2,shadow).hl(x-1,y-1,2,base).px(x-1,y,base);
    }
    function limbTo(a,L,u,v,x,y,back){
        const cloth=L.top||CLOTH.khaki;
        const elbowX=R((x+u)/2)-1,elbowY=R((y+v)/2)+max(1,4-F(abs(x-u)/5));
        limb(a,u,v,elbowX,elbowY,cloth[back?2:1]);
        limb(a,elbowX,elbowY,x,y,back?skin(L)[1]:skin(L)[0]);
        a.hl(u-1,v-1,2,cloth[0]).hl(elbowX-1,elbowY-1,3,cloth[0]);
        hand(a,L,x,y);
    }
    function stool(a,accent){
        a.ell(-1,0,10,2,'#4128395f').r(-6,-7,3,8,ink).r(1,-7,3,8,ink)
          .vl(-5,-6,6,ochre).vl(2,-6,6,pine).r(-7,-9,13,4,ink)
          .r(-6,-8,11,2,accent).hl(-5,-8,8,gold);
    }
    function shoes(a,x,y,color){
        a.r(x-2,y-2,7,3,ink).hl(x-1,y-2,5,color).hl(x+1,y-2,2,gold);
    }
    function person(g,a,q,face,bend,near,far,look,sit,blink){
        const L=face.look,cloth=L.top||CLOTH.khaki,legs=L.legs||CLOTH.navy;
        const d=dye(q),h=L.tall?2:0,k=R(limit(bend)*2),x=k-1,y=-14-h+R(bend*1.8)+(sit?4:0);
        const arms=(farOrNear,back)=>limbTo(a,L,x+(back?3:-2),y+1,...farOrNear,back);
        if(sit){
            stool(a,d[0]);
            limb(a,-1,-8,6,-7,legs[2]);limb(a,6,-7,8,-2,legs[2]);shoes(a,8,0,pine);
            limb(a,-2,-7,4,-6,legs[1]);limb(a,4,-6,3,-2,legs[1]);shoes(a,3,1,pine);
        }else{
            for(const s of [1,-1]){
                const u=2*s,bottom=s===1?3:-3;
                a.r(u-2,-7,5,7,ink).r(u-1,-7,3,6,legs[s===1?2:1]).hl(u-1,-6,2,legs[0]);
                shoes(a,bottom,s===1?0:1,pine);
            }
        }
        arms(far,true);
        const w=L.wide?5:4;
        a.r(x-w-1,y+1,2*w+2,5,ink).r(-w-1,-9,2*w+2,4,ink)
            .poly([[x-w,y],[x+w,y],[w,-5],[-w,-5]],cloth[1])
            .hl(x-w,y,2*w,cloth[0]).vl(x-w,y+1,4,cloth[2]);
        a.hl(-w,-7,2*w,d[0]).hl(-w,-8,2*w,d[1]).px(w-2,-7,gold);
        if(!sit){
            a.r(0,y+2,5,(-y)-5,d[0]).vl(1,y+2,(-y)-5,d[1]).hl(1,-6,4,gold).px(2,-8,white);
        }
        const watch=look===DIR.down||look===DIR.up?look:-1;
        const s=GizaArt.preview(face,DIR.right,'idle',0,!!blink,watch);
        const headY=y-17+R(bend*.8);
        g.drawImage(s,3,0,38,23-h,x-19,headY-6+h,38,23-h);
        if(q.line&&!quiet()&&q.elapsed%1<.4&&watch<0)a.hl(x+3,headY+14,2,'#853641');
        arms(near,false);
    }
    function shade(a,x,y,w){a.ell(x,y,w,3,'#26162e49');}
    function table(a,q){
        const [lo,hi]=dye(q),metal=['tools','lamps','ink','fish'].includes(q.job);
        const dark=metal?deep:pine,bright=metal?blue:ochre;
        shade(a,16,1,16);
        a.r(5,-11,23,11,ink).r(6,-10,21,9,dark).r(7,-9,18,3,bright)
          .hl(6,-5,20,ink).hl(7,-4,17,bright).r(4,-13,25,4,ink).hl(5,-12,23,metal?shallow:white)
          .hl(6,-11,21,bright).vl(6,-8,7,gold).vl(25,-8,7,bright).hl(10,-7,5,ink).hl(10,-8,4,gold)
          .r(18,-10,6,8,lo).hl(18,-10,6,hi).hl(18,-4,6,hi).px(19,-5,gold).px(22,-5,gold)
          .r(5,0,5,1,ink).r(23,0,5,1,ink);
        // Local paint and carving on the front rail, small enough to leave
        // the production silhouette readable from a few streets away.
        if(['fixer','journalist','alex',4,10,12,113].includes(q.region)){
            a.r(8,-6,10,4,deep);
            for(let i=0;i<2;i++)a.hl(8+i*5,-5,3,shallow).hl(11+i*5,-4,2,blue);
        }else if([5,6,7,11,13].includes(q.region)){
            for(const ix of [10,14])a.line(ix-2,-3,ix,-6,white).line(ix,-6,ix+2,-3,gold).px(ix,-4,lo);
        }else if(q.region===14){
            a.r(7,-6,11,4,ink);
            for(const ix of [9,13,17])a.line(ix-2,-3,ix,-6,ochre).line(ix-1,-3,ix+1,-6,gold);
        }
    }
    function glass(a,x,y,level){
        a.r(x-3,y-6,7,6,ink).hl(x-3,y-6,7,white).r(x-2,y-5,5,4,blue)
          .r(x-2,y-1-level,5,level,'#983d32').hl(x-2,y-1-level,5,ochre)
          .vl(x-2,y-5,3,white).hl(x-2,y-1,4,shallow);
    }
    function kettle(a,x,y){
        a.ell(x-5,y-4,4,3,ink).ell(x-5,y-4,3,2,ochre).ell(x-5,y-4,2,1,ink);
        a.poly([[x+2,y-3],[x+6,y-5],[x+8,y-9],[x+11,y-9],[x+9,y-4],[x+4,y-1]],ink)
          .line(x+4,y-3,x+9,y-8,gold);
        a.ell(x,y-4,6,5,ink).ell(x,y-4,5,4,'#ae5136').ell(x+1,y-5,4,3,ochre)
          .vl(x+2,y-7,4,white).hl(x-4,y-9,9,ink).hl(x-3,y-8,7,gold)
          .r(x-1,y-11,3,2,ink).hl(x,y-11,2,white);
    }
    function steam(a,x,y,t){
        for(let i=0;i<3;i++){
            const u=(i/3+t)%1;
            a.hl(x+R(sin(u*9)*2),y-R(u*9),u>.6?3:2,u>.6?'#fff7e17b':'#fff9eac9');
        }
    }
    function fruit(a,x,y){
        a.ell(x,y,4,4,ink).ell(x,y,3,3,'#bb4d21').ell(x+1,y-1,2,2,'#f79128').hl(x,y-2,2,white)
          .hl(x-2,y-4,3,'#41723e').px(x-3,y-5,'#99b552');
    }
    function lamp(a,x,y,f){
        a.r(x-5,y-12,11,12,ink).r(x-4,y-11,9,9,pine).r(x-3,y-11,7,9,'#884024')
          .vl(x-4,y-11,9,gold).vl(x+4,y-10,8,ochre).hl(x-5,y-2,11,gold)
          .r(x-6,y-14,13,3,ink).hl(x-5,y-13,11,gold).r(x-3,y-16,7,2,ink).hl(x-2,y-15,5,gold);
        if(f>.05){
            a.ell(x,y-7,7+R(6*f),7+R(f*7),'#ffc24d36').ell(x,y-7,6,7,'#fff09c42')
             .r(x-2,y-4-R(f*6),5,2+R(f*6),'#ff9a26').vl(x,y-5-R(f*4),3+R(f*4),white)
             .hl(x-1,y-4,3,white);
        }
    }
    // Each workstation has its own production cycle. A single function
    // paints both the unattended station and the same station in use.
    function workshop(a,q,t,staff){
        table(a,q);
        const cycle={oven:4.2,lamps:5.8,tools:3.2,letters:3.8,fruit:4.5,fish:5,tea:6.5,rope:4,
            ink:4.7,cases:5.4,linen:4.5,maps:6.2}[q.job];
        const f=staff&&!quiet()?mod(t,cycle)/cycle:.08;
        const [lo,hi]=dye(q);
        let u=9,v=-14,other=[10,-15],lean=.15;
        switch(q.job){
        case 'oven': {
            // Press, stretch and fold. The flour leaves the board on release.
            const p=f<.78?mod(3*f/.78,1):0,s=sin(p*PI);
            lean=s*s;u=8+R(6*p*s);v=-18+R(4*s);
            a.ell(21,-15,6,3,ink).ell(21,-15,5,2,'#d68137').hl(19,-16,6,gold)
              .line(20,-17,18,-15,white).line(24,-17,22,-15,white);
            a.ell(11,-14,4+R(3*s),3-R(s),pine).ell(11,-15,3+R(3*s),2-R(s),white)
              .hl(9,-14,4,gold).px(16,-13,white).px(5,-14,white);
            other=[u+3,v-1];
            if(p>.54&&p<.95)for(let k=0;k<4;k++){
                const r=(p-.54)/.41;
                a.hl(11+R((k-1)*r*5),-15-R((6+k)*sin(r*PI)),2,'#fff4d8cf');
            }
            break;
        }
        case 'lamps': {
            // Lift the chimney, turn the wick and wait for a steady flame.
            const turn=pulse(f,.14,.39,.75,.98),lift=pulse(f,.43,.55,.58,.78);
            a.r(5,-16,6,4,ink).hl(6,-15,4,gold).px(8,-16,white);
            lamp(a,17,-13,.31+turn*.57+.08*sin(f*PI*17));
            u=8+R(turn*4);v=-14-R(turn*3+lift*5);lean=turn;
            a.r(10,-18,5,3,ink).hl(10,-17,4,gold).px(10,-18,white);
            other=[12,-20];
            if(lift)a.line(u,v,15,-21,white);
            break;
        }
        case 'tools': {
            // Lift a mallet on a bent arm. The third blow seats the rivet.
            const p=f<.78?mod(f/.26,1):.9,r=pulse(p,.05,.48,.53,.73);
            a.r(8,-17,17,4,ink).hl(9,-16,15,shallow).hl(12,-15,12,blue)
              .r(17,-19,5,4,ink).hl(18,-18,3,white).r(10,-17,5,3,deep).hl(11,-18,3,gold);
            u=9-R(r);v=-18-R(r*4);lean=1-r;
            const x=u+5-R(2*r),y=v-2-R(r*6);
            limb(a,u,v,x,y,ochre);
            a.r(x-4,y-2,9,5,ink).r(x-3,y-1,7,3,deep).hl(x-3,y-1,7,shallow).vl(x+2,y-1,3,white);
            if(p>.70&&p<.88){
                const w=(p-.7)/.18;
                for(const k of [0,1,2])a.line(14+R(w*(5+k*4)),-18-R(w*(10-k*3)),16+R(w*(5+k*4)),-20-R(w*(10-k*3)),k?gold:white);
            }
            break;
        }
        case 'letters': {
            // Pull a single envelope off the stack, stamp and slide it home.
            const press=pulse(f,.12,.28,.33,.46),slide=pulse(f,.45,.81,.92,1);
            u=10+R(7*slide);v=-23+R(6*press+8*slide);lean=press+.74*slide;
            for(let j=0;j<3;j++){
                const y=-15-2*j;
                a.r(16,y-2,11,4,ink).hl(17,y-1,9,white).hl(18,y,7,gold);
            }
            const x=6+R(slide*9);
            a.r(x,-17,12,5,ink).r(x+1,-16,10,3,white).px(x+8,-16,blue);
            if(f>.25&&f<.93)a.r(x+3,-16,3,3,wine).hl(x+4,-16,2,berry);
            const bx=10-R(4*slide),by=-23+R(5*press+5*slide);
            a.r(bx-2,by-5,5,5,ink).r(bx-1,by-4,3,3,berry).r(bx-4,by-1,9,3,ink).hl(bx-3,by,7,wine);
            break;
        }
        case 'fruit': {
            // A short toss to test the weight before the orange joins the pile.
            const p=step(f,.15,.65),high=sin(PI*p);
            u=7+R(6*step(f,.24,.68)-6*step(f,.82,1));v=-15-R(5*sin(PI*step(f,.04,.41))+3*sin(PI*step(f,.56,.91)));
            lean=.8-step(f,.1,.2)*.7+step(f,.64,.85)*.7;
            for(const [x,y] of [[19,-15],[24,-15],[21,-20]])fruit(a,x,y);
            fruit(a,10+R(6*p),-18-R(17*high));
            a.hl(15,-14,13,pine).hl(16,-13,11,gold);
            break;
        }
        case 'fish': {
            // The balance beam settles when the fish meets the counterweight.
            const lower=pulse(f,.06,.30,.72,.92),r=f>.25&&f<.75?sin((f-.25)*34)*max(0,1-(f-.25)*3):0,
                drift=R(2*(1-lower)+2*r),x=9+R(3*lower),y=-23+R(5*lower)-drift;
            a.r(17,-28,3,16,ink).vl(18,-27,14,gold).hl(15,-13,8,pine);
            a.line(12,-26-drift,25,-26+drift,ink).line(11,-27-drift,25,-27+drift,gold)
             .r(17,-29,3,3,ink).px(18,-28,white);
            for(const [cx,dy] of [[12,-drift],[24,drift]]){
                a.line(cx,-26+dy,cx-4,-16+dy,deep).line(cx,-26+dy,cx+4,-16+dy,deep)
                 .hl(cx-5,-16+dy,11,ink).hl(cx-4,-15+dy,9,ochre).hl(cx-2,-14+dy,5,ink);
            }
            a.r(22,-20+drift,5,4,ink).r(23,-19+drift,3,3,pine).hl(23,-19+drift,3,gold);
            a.ell(x,y,5,3,ink).ell(x,y,4,2,blue).hl(x-3,y-1,7,shallow)
             .poly([[x+3,y],[x+7,y-3],[x+7,y+3]],deep).px(x-3,y,white);
            u=x-1;v=y+2;lean=lower;
            break;
        }
        case 'tea': {
            // The brass pot rises above the glass. The stream begins late,
            // narrows to drops, then steam drifts up from the poured glass.
            const high=pulse(f,.05,.35,.57,.82),tilt=pulse(f,.12,.25,.56,.67);
            const x=13+R(2*tilt),y=-13-R(9*high),stream=step(f,.17,.26)-step(f,.58,.66);
            kettle(a,x,y);glass(a,24,-12,1+R(3*pulse(f,.22,.58,.87,1)));
            if(stream>0){
                const by=y-7,len=(-17-by);
                a.line(x+9,by,24,by+R(len*stream),ochre);
                a.line(x+10,by,25,by+R(len*stream),gold);
            }
            steam(a,24,-18,mod(f*3,1));u=x-5;v=y-4;other=[u+3,v+1];lean=.75-.6*high;
            break;
        }
        case 'rope': {
            // A hand crank on a four-spoke reel. Each turn lays another
            // course on the spool while the loose end feeds from the left.
            const turn=step(f,.02,.85)*tau*3,dx=R(5*cos(turn)),dy=R(5*sin(turn));
            a.r(14,-16,10,4,ink).hl(15,-15,8,pine);
            const radius=3+R(3*pulse(f,.07,.84,.88,1));
            a.ell(19,-21,8,8,ink).ell(19,-21,7,7,pine).ell(19,-21,radius,radius,gold);
            for(const r of [-1,1])a.line(19-dx,-21-dy,19+r*dx,-21+r*dy,ink)
                .line(19,-21,19-r*dy,-21+r*dx,ink);
            a.r(18,-22,3,3,deep).px(19,-21,shallow).line(4,-16,18,-21+radius,ochre);
            u=10+R(dx*.8);v=-19+dy;lean=(dx+5)/10;
            rod(a,u,v,19+dx,-21+dy,3,ink);a.line(u,v,19+dx,-21+dy,white);
            break;
        }
        case 'ink': {
            // Lift the platen, tuck in a clean sheet, pull the brass lever
            // down and remove a proof with a fresh red masthead.
            const press=pulse(f,.14,.34,.40,.55),slide=pulse(f,.57,.76,.82,.96);
            a.r(20,-28,5,16,ink).r(21,-27,3,11,deep).vl(21,-27,11,shallow).hl(11,-28,12,ink)
              .r(11,-27,11,3,deep).hl(12,-27,10,shallow).r(13,-25,4,5+R(press*4),ink).vl(14,-24,5+R(press*3),gold);
            const x=9-R(slide*4),y=-16-R(slide*4);
            a.r(x,y,12,5,ink).r(x+1,y+1,10,3,white);
            if(f>.39&&f<.92)a.hl(x+2,y+1,7,wine).hl(x+2,y+3,4,ink);
            const yy=-21+R(press*4);
            a.r(7,yy,15,3,ink).hl(8,yy+1,13,deep).line(15,-24,7,yy,ink);
            u=9-R(slide*2);v=yy+R(slide*4);lean=press+.5*slide;
            break;
        }
        case 'cases': {
            // Fold the lid, click both catches and tug the coloured strap.
            const close=pulse(f,.04,.26,.79,.99),pull=pulse(f,.43,.63,.7,.81);
            const y=-28+R(close*7);
            a.r(8,y,19,-11-y,ink).r(9,y+1,17,-13-y,pine).hl(9,y+1,16,gold)
             .r(9,-20,17,7,ochre).hl(10,-17,15,pine).r(22,y+1,2,-13-y,lo).vl(22,y+1,-13-y,hi);
            if(close<.8)a.r(10,-23,14,3,white).hl(14,-23,6,blue);
            for(const ix of [11,19])a.r(ix,-19,3,4,ink).hl(ix,-18,3,gold).px(ix+1,-17,white);
            a.line(14,-20,11-R(5*pull),-20-R(4*pull),lo).line(15,-20,12-R(5*pull),-20-R(4*pull),hi);
            u=11-R(4*pull);v=y+R(3*(1-close))-R(3*pull);lean=close*(1-.85*pull);
            break;
        }
        case 'linen': {
            // The loose silk follows the needle through the cloth. Draw
            // a row of alternating stitches before advancing the fabric.
            const p=mod(f*3,1),s=pulse(p,.08,.55,.68,.99);
            for(const [j,col] of [lo,blue,berry].entries()){
                a.r(15,-16-3*j,12,4,ink).r(16,-15-3*j,10,2,col).hl(17,-15-3*j,7,white);
            }
            a.r(7,-16,10,13,deep).r(8,-16,8,12,blue).hl(8,-6,8,shallow).hl(8,-5,8,gold);
            for(let i=0;i<1+F(3*f);i++)a.hl(8+3*i,-13,2,white);
            u=9+F(3*f)-R(2*s);v=-16-R(7*s);lean=1-s;
            a.line(u,v,12,-16,white).line(u-1,v+1,u+2,v-3,ink).line(u,v+1,u+3,v-3,shallow);
            break;
        }
        case 'maps': {
            // Trace the canal with dividers. Little weights hold down a
            // curling corner as the map is unrolled from left to right.
            const spread=pulse(f,.04,.24,.80,.97),s=step(f,.25,.76);
            const x=10+R(14*spread);
            a.r(7,-21,x-5,10,ink).r(8,-20,x-7,8,white).vl(8,-20,8,gold);
            if(spread>.7)a.line(10,-18,16,-15,blue).hl(16,-15,5,blue).px(13,-14,wine).px(18,-19,pine);
            a.r(x-1,-21,4,11,ink).r(x,-20,2,9,gold).vl(x,-19,6,white);
            u=8+R(spread*(1+4*s));v=-19-R(5*spread);
            a.line(u,v,u-2,-16,deep).line(u,v,u+4,-16,ink).px(u,-22,white);lean=.8*spread;
            break;
        }
        }
        if(staff)staff(lean,[u,v],other);
    }
    function bread(a,x,y){
        a.ell(x,y,5,3,ink).ell(x,y,4,2,'#d48842').hl(x-3,y-1,6,gold)
          .hl(x-1,y-2,3,white).px(x-2,y,pine).px(x+1,y,pine);
    }
    function token(a,x,y,k){
        a.r(x-2,y-4,5,6,ink).r(x-1,y-3,3,4,white).hl(x-1,y-1,3,pine)
         .px(x,y-3,ink).px(x,y,k?berry:ink);
    }
    function lunch(a,q,history,act){
        const {game,left}=ritual(q,history);
        const f=quiet()?4:q.elapsed,lead=q.runner!==left;
        const mid=R(q.reach/2),atTable=f>=15.2&&f<26.5;
        const r=atTable?game:f<7||f>=26.5?1:0;
        const [lo,hi]=dye(q);
        if(!q.runner){
            shade(a,mid,0,8);
            a.r(mid-5,-6,11,6,ink).r(mid-4,-5,9,4,pine).hl(mid-4,-4,9,gold)
             .r(mid-7,-9,15,4,ink).r(mid-6,-8,13,2,hi).hl(mid-5,-8,10,white)
             .hl(mid-4,-5,9,lo);
            if(r===2){
                a.r(mid-7,-10,15,5,ink).r(mid-6,-9,13,3,'#b77942');
                for(let i=-5;i<=5;i+=2)a.vl(mid+i,-9,3,pine);
            }
        }
        const chattering=q.line||atTable&&f>=18&&f<22;
        let u=7,v=-10,bend=0,pot=null;
        if(r===2){
            // Alternate turns instead of two people throwing the same tile.
            const move=(f-15.2)*.74,turn=F(move),active=lead===(turn%2===0);
            const t=mod(move,1);
            const play=active?pulse(t,.06,.45,.60,.9):0;
            u=7+R(play*5);v=-12+R(2*play);bend=play;
            token(a,mid-2,-10,!active);
            if(!active||t<.48)token(a,u+1,v-1,active);
            else token(a,mid-4,-10,true);
        }else if(r===1){
            const p=mod((f-1.6)+(lead?0:1.5),4.3),bite=pulse(p,.25,1.38,1.9,3),offer=pulse(p,3,3.38,3.7,4.28);
            u=7+R(5*offer);v=-10-R(5*bite);bend=.65*bite+.8*offer;
            if(atTable&&lead)fruit(a,u+1,v-1);
            else bread(a,u+1,v-1);
            if(!q.runner)glass(a,mid,-9,2);
        }else{
            // The server tips the pot and the other waits for the stream
            // to stop before lifting the glass. They trade places next time.
            const phase=mod(f-(atTable?15.2:7),5.4),lift=pulse(phase,.3,1.35,2.45,3.28);
            const sip=pulse(phase,3.27,3.95,4.52,5.35);
            if(lead){
                u=6+R(lift*(mid-15));v=-11-R(6*lift);bend=lift*.6;
                const x=u+4;
                pot={x,y:v};
                if(phase>1.04&&phase<2.8){
                    const len=pulse(phase,1.04,1.35,2.45,2.8);
                    const tip=v-4;
                    a.line(x+5,tip,mid,tip+R((-15-tip)*len),gold);
                    a.line(x+6,tip,mid+1,tip+R((-15-tip)*len),ochre);
                }
            }else{
                u=11-R(5*sip);v=-11-R(4*sip);bend=.44+sin(sip*PI)*.4;
                const x=mixAt(mid,6,sip),y=-9-R(5*sip);
                glass(a,x,y,1+R(3*pulse(phase,1.2,2.5,4,4.7)));
                if(phase>2.5&&phase<3.4)steam(a,x,y-6,phase%1);
            }
        }
        act(bend,[u,v],[chattering?6:7,-10],true);
        if(pot){
            const {x,y}=pot;
            a.ell(x,y,4,4,ink).ell(x,y,3,3,ochre).hl(x-2,y-4,5,gold).px(x,y-5,ink)
              .vl(x+1,y-2,4,white).line(x+3,y,x+6,y-5,ink).line(x+2,y,x+5,y-5,gold);
        }
    }
    // The carrier and the shopkeeper use the *same* exchange clock and
    // therefore grasp the same parcel. Only the keeper paints the parcel.
    function handover(a,q,h,act,bundle,item,t){
        const f=quiet()?1.8:q.elapsed,familiar=h&&h.loads>=3,reach=q.reach;
        const push=step(f,.78,2.18),slip=step(f,3.15,4.31);
        const share=pulse(f,.47,1.47,1.95,2.48),sign=pulse(f,2.25,2.65,3.15,3.91);
        if(q.runner){
            const catchNote=pulse(f,3.12,3.7,4.12,4.59);
            const x=7+R(6*share+5*catchNote),y=-11-R(3*share+2*catchNote);
            act(.86*share+.58*catchNote,[x,y],[x-1,y-2]);return;
        }
        workshop(a,q,0,null);
        const x=mixAt(reach-9,14,push),y=-10-R(2*push+4*sin(push*PI));
        if(f<3.06){
            // A tiny coloured tie becomes the regulars' shared mark.
            bundle(a,x,y,item,t);
            if(familiar){
                const [lo,hi]=dye(q);
                a.r(x+3,y-9,3,10,lo).vl(x+4,y-9,10,hi).hl(x+2,y-9,6,gold);
            }
        }
        const initial=pulse(f,.03,.54,.89,1.51),jot=f>2.45&&f<3.15?R(sin(31*f)):0;
        const handX=6+R(5*share+6*sign),handY=-11-R(5*share+6*initial+3*sign)+jot;
        if(f>=2.36){
            const u=mixAt(14,reach-8,slip),v=-11-R(3*sin(slip*PI));
            bundle(a,u,v,'post',0);
            if(familiar)a.hl(u-4,v-7,8,dye(q)[1]);
            if(f<3.38)a.line(handX-2,handY-5,handX+2,handY+1,ink).px(handX-2,handY-5,gold);
        }
        act(.44*share+sign*.84,[handX,handY],[10,-15]);
    }
    function cargo(g,a,x,y,q,t,bundle){
        const dir=q.dir,side=dir===DIR.left?-1:dir===DIR.right?1:0;
        const [lo,hi]=dye(q);
        if(!side&&!['cases','tools','fruit','fish'].includes(q.job))return false;
        g.save();g.translate(x,y);g.scale(side||1,1);
        const bump=quiet()?0:R(sin(q.cycle*PI/6));
        if(['cases','tools'].includes(q.job)){
            // Two-wheel trolley with a quarter-turn of suspension play.
            const off=quiet()?0:R(sin(q.cycle*.76));
            if(!side)g.translate(dir===DIR.up?-6:-14,dir===DIR.up?-3:4);
            a.ell(14,0,12,2,'#3327385b');
            a.line(5,-11,10,-5,ink).hl(8,-5,15,ink).hl(8,-4,15,pine);
            bundle(a,15,-6+off,q.prop,t);
            a.vl(18,-13+off,7,hi).vl(19,-13+off,7,lo);
            for(const z of [10,20]){
                a.ell(z,-2,3,3,ink).ell(z,-2,2,2,deep).px(z,-2,gold)
                  .px(z+off,-2+(quiet()?0:R(cos(q.cycle*.76))),shallow);
            }
        }else if(q.job==='fruit'||q.job==='fish'){
            // A shoulder yoke bends under the paired baskets.
            a.line(-14,-13,0,-16-bump,ink).line(0,-16-bump,15,-14,ink)
             .line(-14,-14,0,-17-bump,gold).line(0,-17-bump,15,-15,gold);
            for(const sign of [-1,1]){
                const u=sign*13+bump,v=-4+bump*sign;
                a.line(sign*13,-14,u-5,v-4,pine).line(sign*13,-14,u+5,v-4,pine);
                a.r(u-6,v-4,13,5,ink).r(u-5,v-3,11,3,ochre).hl(u-5,v-1,11,pine);
                for(const j of [-3,0,3])a.vl(u+j,v-3,3,gold);
                if(q.job==='fish')a.ell(u,v-5,5,2,deep).hl(u-4,v-6,7,shallow).px(u-3,v-5,white);
                else for(const j of [-3,0,3])a.ell(u+j,v-5-(j?0:2),2,2,j?berry:gold);
            }
        }else if(q.job==='letters'){
            a.line(-4,-14,5,-7,pine).line(-5,-14,4,-7,gold)
              .r(1,-10,11,8,ink).r(2,-9,9,6,pine).hl(2,-9,9,ochre).hl(3,-6,7,gold).px(6,-5,white);
            bundle(a,10,-10+bump,'post',0);
        }else if(q.job==='maps'||q.job==='ink'){
            a.r(5,-14-bump,13,8,ink).r(6,-13-bump,11,6,'#a4663a').vl(7,-13-bump,6,gold);
            for(let j=0;j<3;j++){
                const x=8+3*j,y=-15-j%2-bump;
                a.r(x-2,y-3,4,8,ink).r(x-1,y-2,2,6,white).px(x,y,ochre);
            }
            a.hl(6,-10-bump,11,hi).hl(6,-9-bump,11,lo);
        }else if(q.job==='lamps'){
            a.line(5,-13,10+bump,-17,ink).line(10+bump,-17,13+bump,-13,ink);
            lamp(a,9+bump,-1,.38+.11*sin(t*7));
        }else{
            bundle(a,10,-8-bump,q.prop,t);
            a.vl(15,-14-bump,7,lo).px(15,-12-bump,gold);
        }
        g.restore();return true;
    }
    function station(g,x,y,q){
        g.save();g.translate(x,y);g.scale(q.sign,1);
        workshop(pa(g),q,0,null);g.restore();
    }
    function perform(g,c,x,y,q,face,glance,t,bundle,item){
        if(!['work','unload','receive','lunch'].includes(q.state))return false;
        const h=record(c,q),s=q.sign*(q.runner?-1:1);
        g.save();g.translate(x,y);g.scale(s,1);
        const a=pa(g);
        const act=(tilt,near,far,sit=false)=>person(g,a,q,face,tilt,near,far,glance,sit,!quiet()&&t%4.9<.13);
        if(q.state==='work'&&q.pose==='sip'){
            workshop(a,q,t,null);
            const sip=quiet()?0:pulse(q.drink,.08,.37,.65,.94);
            const u=9-R(sip*3),v=-12-R(5*sip);
            act(.17,[u,v],[9,-13]);
            glass(a,u+2,v+1,2);
        }
        else if(q.state==='work')workshop(a,q,t,act);
        else if(q.state==='lunch')lunch(a,q,h,act);
        else handover(a,q,h,act,bundle,item,t);
        g.restore();return true;
    }
    return {station,perform,cargo,pack,restore,meet,introduction,ritual,talk,banter};
})();
