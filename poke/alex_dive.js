// Chapter III • Beneath the Pharos. The plate is side-on, in world pixels.
// Only a surfaced disk counts. Site photographs and coins survive a recall.
const AlexDive=(()=>{
    const {round,floor,ceil,max,min,abs,cos,sin,hypot,atan2,PI}=Math;
    const clamp=(x,a,b)=>max(a,min(x,b)), label=(...args)=>GizaArrival.label(...args);
    const ink='#0a172c',steel='#253d57',foam='#d7fff0',gold='#ffd17e',mint='#83f9da',pink='#ff9784';
    const W=2250,H=942,FULL=145;
    const marks={
        boat:[165,117,'Return to the launch'],
        low:[1080,723,'Pass under the Pharos blocks'],
        high:[1080,210,'Follow the statue line'],
        disk:[2000,725,'Find the shrine of Isis']
    };
    const rocks=[[972,311,216,308],[345,633,148,310],[1410,735,159,210],[1815,799,370,145]];
    const sites=[[243,754,'Royal quay'],[1080,282,'Twin colossi'],[1745,696,'Sphinx avenue']];
    const coins=[[266,308],[103,812],[470,612],[715,239],[755,772],[1144,648],[1398,418],[1770,199],[2097,375],[2176,766]];
    // Sonar plots loose finds and reserve cylinders only for this descent.
    const tanks=[[655,705],[1568,274]],range=435;
    function echo(c,d){
        d.pulse={x:d.x,y:d.y,start:d.t};
        let count=0;
        coins.forEach((p,i)=>{
            if(!c.f.ch3_coins?.includes(i)&&close(d,p,range)){d.found[i]=true;count++;}
        });
        tanks.forEach((p,i)=>{
            if(!d.used[i]&&close(d,p,range)){d.supply[i]=true;count++;}
        });
        notify(d,count?count+(count===1?' contact':' contacts')+'   /   M   Check the chart':'No contacts nearby');
        d.flash=1.55;Sfx.tick();
    }
    const inside=(x,y,[u,v,w,h],p)=>x>=u-p&&x<=u+w+p&&y>=v-p&&y<=v+h+p;
    const clear=(x,y)=>!rocks.some(b=>inside(x,y,b,9));
    const close=(d,[x,y],r)=>hypot(x-d.x,y-d.y)<=r;
    function start(c){
        const radio=c.f.ch3_manifest==='radio',scan=c.old.flags.ch2_reader==='foundation'&&c.f.ch3_azur!=='patrol';
        const hour=c.time/60%24,short=c.f.ch3_dive_boat==='sabri';
        const capacity=FULL+(c.f.ch3_lamp==='keepers'?32:0),slack=c.f.ch3_lamp==='chart'||!!c.bag['Harbour soundings'];
        c.activity={kind:'dive',x:short?88:165,y:short?176:117,face:1,stroke:0,capacity,air:capacity,alert:0,t:0,
            radio,scan,night:hour<5||hour>=19,tide:slack?3:hour>=5&&hour<12?5:13,assist:false,brief:true,goal:radio?'disk':'low',
            found:[],supply:[],used:[],quiet:3,dark:false,disk:false,chart:false,warning:0,flash:0,safe:c.f.ch3_azur==='patrol'?12:0};
    }
    // A turn back from the wrong side of the blocks can require two bends.
    // Use the visible corners so the compass never points into solid rock.
    function sight([x,y],[u,v]){
        for(const [p,q,w,h] of rocks){
            const dx=u-x||1e-9,dy=v-y||1e-9;
            const a=(p-9-x)/dx,b=(p+w+9-x)/dx,c=(q-9-y)/dy,e=(q+h+9-y)/dy;
            if(max(0,min(a,b),min(c,e))<=min(1,max(a,b),max(c,e)))return false;
        }
        return true;
    }
    const bends=rocks.flatMap(([x,y,w,h])=>[[x-28,y-28],[x+w+28,y-28],
        [x-28,y+h+28],[x+w+28,y+h+28]]).filter(([,y])=>y<H-61);
    const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
    const edges=bends.map(a=>bends.map(b=>sight(a,b)?distance(a,b):Infinity));
    function course(d){
        const from=[d.x,d.y],goal=marks[d.goal];
        if(sight(from,goal))return [goal];
        const costs=bends.map(b=>sight(from,b)?distance(from,b):Infinity);
        const prev=[],seen=[];
        let best=Infinity,via=-1;
        for(let i=0;i<bends.length;i++){
            let u=-1,dist=best;
            for(let j=0;j<bends.length;j++){
                if(!seen[j]&&costs[j]<dist){dist=costs[j];u=j;}
            }
            if(u<0)break;
            seen[u]=true;
            const total=dist+distance(bends[u],goal);
            if(total<best&&sight(bends[u],goal)){best=total;via=u;}
            for(let v=0;v<bends.length;v++){
                const cost=dist+edges[u][v];
                if(cost<costs[v]){costs[v]=cost;prev[v]=u;}
            }
        }
        const path=[goal];
        for(let i=via;i>=0;i=prev[i])path.unshift(bends[i]);
        return path;
    }
    function notify(d,text){d.message=text;d.flash=2.8;}
    function divers(d){
        const t=d.t;
        const team=[
            [653+93*sin(t*.63),407+46*sin(t*.39),1.58+.91*sin(t*.83)],
            [1460+97*sin(t*.55),447+47*sin(t*.52),1.66+sin(t*.82)]
        ];
        if(!d.radio)team.push([1800+42*sin(t*.66),502+28*sin(t),1.95+.78*sin(t*.7)]);
        if(d.radio&&d.disk)team.push([1310+50*cos(t),630+42*sin(t*.72),2.85+.72*cos(t)]);
        if(d.scan)team.push([807+58*sin(t*.67),103+19*cos(t*.7),1.8+1.1*sin(t*.68)]);
        return team;
    }
    // The same clipped rays form the searchlight and the detection area.
    const reach=188,spread=.32;
    function length(x,y,dx,dy){
        let end=reach;
        for(const [u,v,w,h] of rocks){
            const a=(u-x)/(dx||1e-9),b=(u+w-x)/(dx||1e-9);
            const c=(v-y)/(dy||1e-9),e=(v+h-y)/(dy||1e-9);
            const near=max(min(a,b),min(c,e)),far=min(max(a,b),max(c,e));
            if(near>=0&&near<=far)end=min(end,near);
        }
        return end;
    }
    function lit(d,[x,y,a]){
        const dx=d.x-x,dy=d.y-y,r=hypot(dx,dy);
        if(r>reach||dx*cos(a)+dy*sin(a)<r*cos(spread))return false;
        return r===0||r<=length(x,y,dx/r,dy/r);
    }
    function update(c,dt,I){
        const d=c.activity;
        if(I.menu||I.back)return c.resolve({left:true});
        if(d.brief){
            if(I.tool){d.assist=!d.assist;Sfx.move();}
            if(I.ok){d.brief=false;Sfx.tone(174,.55,'sine',.05,85);}
            return;
        }
        if(I.map||d.chart&&I.ok){d.chart=!d.chart;Sfx.move();return;}
        if(d.chart){
            if(I.tool){d.assist=!d.assist;Sfx.move();}
            return;
        }
        const k=Game.keys,dx=+!!k.right-+!!k.left,dy=+!!k.down-+!!k.up;
        if(I.cam)echo(c,d);
        const steps=max(1,ceil(dt*60)),delta=dt/steps;
        for(let i=0;i<steps;i++){
            d.t+=delta;d.safe=max(0,d.safe-delta);d.flash=max(0,d.flash-delta);
            // A short lights-out glide lets a careful diver slip through a sweep.
            // Release V to recharge. The lamp stays on after depletion until released.
            if(!k.sneak)d.spent=false;
            d.dark=!!k.sneak&&!d.spent&&d.quiet>0;
            d.quiet=clamp(d.quiet+(d.dark?-delta:k.sneak?0:delta*.55),0,3);
            if(!d.quiet)d.spent=true;
            if(dx||dy){
                const speed=d.dark?72:k.run?143:96,r=delta*speed/hypot(dx,dy);
                const current=d.tide*delta*sin(d.y*.018+d.t*.58);
                const x=clamp(d.x+dx*r+current,38,W-38),y=clamp(d.y+dy*r-current*.33,87,H-61);
                if(clear(x,d.y))d.x=x;
                if(clear(d.x,y))d.y=y;
                if(dx)d.face=dx;
                d.stroke+=delta*(k.run?13:9);
            }
            d.exposed=!d.dark&&!d.safe&&divers(d).some(p=>lit(d,p));
            d.alert=clamp(d.alert+(d.exposed?1.45:-1.17)*delta,0,1);
            if(d.alert>=1){
                d.air-=d.assist?0:9;d.alert=0;d.safe=3.5;
                notify(d,d.assist?'A diver caught sight of you.':'Spotted   /   9 seconds of air lost');
                Sfx.tone(214,.38,'triangle',.07,76);
            }
            if(!d.assist)d.air-=delta;
            if(d.air<=0)return c.resolve({failed:true});
        }
        if(d.air<30&&!d.warning){d.warning=1;notify(d,'Low air   /   Shift to kick faster');Sfx.bump();}
        if(d.air<15&&d.warning===1){d.warning=2;notify(d,'15 seconds   /   The crew is on standby.');Sfx.tone(350,.56,'triangle',.07,164);}
        if(d.goal==='disk'&&!d.ping&&close(d,marks.disk,136)){
            d.ping=true;Sfx.tone(659,.76,'sine',.07,652);Sfx.tone(988,.6,'sine',.034,983);
        }
        if(d.goal==='low'||d.goal==='high'){
            const [x,y]=marks[d.goal];
            if(abs(d.x-x)<70&&abs(d.y-y)<115){
                d.goal=d.disk?'boat':'disk';
                notify(d,d.disk?'The launch is west of the statues.':'The patrol is behind you. Head east.');
                Sfx.ok();
            }
        }
        if(I.ok&&close(d,marks[d.goal],46)){
            if(d.goal==='boat')return c.resolve({won:true});
            if(d.goal==='disk'){
                d.disk=true;d.goal=d.radio?'high':'boat';d.face=-1;
                notify(d,d.radio?'Disk secured   /   Follow the statues.':'Disk secured   /   Back to the launch.');
                Sfx.get();return;
            }
        }
        if(I.ok&&!d.assist)for(const [i,p] of tanks.entries()){
            if(d.used[i]||!close(d,p,40))continue;
            const gain=min(30,d.capacity-d.air);
            if(gain<1){notify(d,'Cylinder already full');return;}
            d.used[i]=true;d.air+=gain;d.warning=d.air<30?1:0;
            notify(d,'Reserve connected   /   +'+floor(gain)+' s');Sfx.get();return;
        }
        const f=c.f;
        for(let i=0;i<coins.length;i++)if(close(d,coins[i],20)&&!f.ch3_coins?.includes(i)){
            (f.ch3_coins||(f.ch3_coins=[])).push(i);
            c.bag['Pharos coin']=f.ch3_coins.length;
            notify(d,'Pharos coin   /   '+f.ch3_coins.length+' of 10');Sfx.ok();
        }
        if(I.ok)for(const [x,y,name] of sites){
            if(!close(d,[x,y],42)||f.ch3_survey_sites?.includes(name))continue;
            (f.ch3_survey_sites||(f.ch3_survey_sites=[])).push(name);
            notify(d,'Survey   /   '+name+'    '+f.ch3_survey_sites.length+' of 3');Sfx.ok();
        }
    }
    // Only the stone, planting and distant submerged city are baked in.
    let plate;
    function backdrop(){
        const [cv,g]=mk(W,H),a=pa(g),R=rng('At the foot of Pharos');
        const grad=g.createLinearGradient(0,0,0,H);
        ['#7fe4ce','#219ca9','#18698e','#15446b','#142954','#101738'].forEach((s,i)=>grad.addColorStop(i/5,s));
        a.r(0,0,W,H,grad);
        for(let i=0;i<740;i++){
            const x=R()*W,y=R()**3*135;
            a.hl(x,y,7+R()*40,y<26?'#d3ffe4a3':'#bbfbe734');
        }
        function pillar(x,y,h,w,lit=false){
            const hi=lit?'#7dbfac':'#9de6cf35',mid=lit?'#4a7379':'#23476474',lo=lit?'#263e58':'#122b4e3a';
            a.r(x,y,w,h,mid).r(x+w*.66,y,w*.34,h,lo).vl(x,y,h,hi);
            for(let u=4;u<w*.66;u+=6)a.vl(x+u,y,h,hi).vl(x+u+1,y,h,lo);
            for(let z=y+15;z<y+h;z+=31)a.hl(x,z,w,lo);
            for(const z of [y,y+h-9])a.r(x-5,z,w+10,8,lo).r(x-5,z,w+8,5,mid).hl(x-5,z,w+10,hi);
        }
        for(let i=0;i<5;i++){
            const y=308+i*132;
            for(let x=-10;x<W;x+=119+round(10*R())){
                const u=y-round(55+R()*135);
                const ruin=R();
                if(ruin>.76){
                    a.r(x,u,121,26,'#153b5840').hl(x,u,121,'#a6ffdd28');
                    a.poly([[x,u],[x+60,u-25],[x+121,u]],'#12395b45');
                }
                for(let j=0;j<2;j++){
                    const z=ruin>.76?u+8:u+round(R()*(y-u)*.85);
                    if(ruin>.24)pillar(x+j*58,z,y-z,18+round(R()*14));
                    else a.ell(x+j*73,y+50,130,round(69+R()*112),'#12315539');
                }
                a.ell(x+66,y+50,115,40+round(R()*58),'#11264654');
            }
        }
        a.r(0,0,W,H,'#14486b23');
        for(let i=0;i<47;i++){
            const x=floor(R()*(W+530)),w=5+R()*100;
            a.poly([[x,0],[x+w,0],[x-315+w*1.4,H],[x-323,H]],i%3?'#bdffcc0c':'#e7ffce13');
        }
        // Skipper's line and keel.
        a.vl(165,22,117,'#fce9a8').vl(166,22,117,steel);
        for(let y=58;y<=133;y+=13)a.r(163,y,5,5,ink).r(164,y,3,3,gold);
        a.poly([[65,8],[275,8],[230,53],[99,53]],ink);
        a.poly([[77,14],[266,14],[227,46],[101,46]],'#733c46');
        a.r(72,10,210,7,gold).r(84,17,170,5,'#e07048').hl(80,12,191,foam);
        a.r(79,30,10,30,steel).r(68,57,24,4,ink);
        for(let i=0;i<185;i++){
            const x=R()*W,y=870+R()*92;
            a.ell(x,y,45,22,'#1b3250').hl(x-18,y-22,34,'#2b5365');
        }
        function kelp(x,y,big=false){
            for(let i=-4;i<=4;i++){
                const h=round((big?49:17)*(.3+R())),u=x+round(i*(big?7:4));
                const color=i%2?'#167271':'#245363';
                a.poly([[x,y],[u-3,y-h*.7],[u+2,y-h],[u+3,y-h*.62],[x+3,y]],color);
                a.line(x,y,u+2,y-h,'#51af8a');
            }
        }
        function coral(x,y,n=4){
            const branch=(x,y,h,t,n)=>{
                const u=x+round(h*sin(t)),v=y-round(h*cos(t));
                a.line(x,y,u,v,'#8e4359').line(x+1,y,u+1,v,'#ea8074');
                if(n>0){branch(u,v,h*.75,t+.3+R()*.6,n-1);branch(u,v,h*.82,t-.55,n-1);}
                else a.r(u,v,2,2,'#faba88');
            };
            branch(x,y,11,0,n);
        }
        function block(x,y,w,h){
            a.r(x,y,w,h,ink).r(x+1,y+1,w-3,h-4,'#436075').r(x+3,y+5,w-8,h-9,'#304665')
                .r(x+1,y+1,w-2,5,'#59918d').hl(x+1,y+1,w-2,'#94cfb4').vl(x+1,y+1,h-4,'#6b979b');
            for(let i=0;i<w*.25;i++){
                const u=x+3+R()*(w-14),v=y+5+R()*(h-12);
                a.r(u,v,2+R()*9,1+R()*2,R()>.5?'#78af972d':'#101d3635');
            }
            if(w>41){
                const u=x+round(w*.64);
                a.line(u,y,u-6,y+10,'#192c4c').line(u-6,y+10,u+1,y+15,'#192c4c').vl(u+1,y+15,4,'#192c4c');
            }
        }
        for(const [x,y,w,h] of rocks){
            for(let z=y,row=0;z<y+h;z+=43,row++){
                const count=w>200?row%2?3:2:row%2?2:1;
                for(let i=0;i<count;i++){
                    const l=round(w*i/count),r=round(w*(i+1)/count);
                    block(x+l,z,r-l,min(43,y+h-z));
                }
            }
            for(let i=0;i<8;i++)kelp(x+floor(R()*w),y);
            coral(x+18,y);coral(x+w-20,y);
        }
        // Twin Ptolemaic statues, with wet basalt faces and lapis stripes.
        function royal(x,y){
            a.poly([[x-29,y],[x-26,y-76],[x-12,y-93],[x+13,y-93],[x+28,y-76],[x+30,y]],'#17324d');
            a.r(x-23,y-75,41,75,'#416377').r(x-15,y-72,20,72,'#547e80');
            for(let i=0;i<4;i++)a.hl(x-15,y-58+i*4,30,i%2?steel:'#b4bc88');
            a.r(x-20,y-44,38,5,'#cfad70').r(x-4,y-45,7,41,'#876b5b');
            a.vl(x-21,y-69,68,'#7bb5a7').vl(x+14,y-56,54,steel);
            face(x,y-90);
        }
        function face(x,y){
            a.poly([[x-25,y+27],[x-22,y-16],[x-13,y-25],[x+14,y-25],[x+22,y-16],[x+25,y+27],[x+14,y+24],[x,y+9],[x-15,y+24]],'#14314a');
            for(let i=-14;i<22;i+=6)a.hl(x-20,y+i,41,'#a9a573').hl(x-20,y+i+1,40,'#846a5d');
            a.r(x-12,y-18,25,26,'#7c8675').r(x-9,y+7,19,8,'#718179').r(x-11,y-16,17,24,'#b8b48b');
            a.hl(x-11,y-17,20,'#e7d899').r(x-15,y-22,31,5,'#bf965f').r(x-2,y-26,5,9,'#eaca7b');
            for(const u of [x-10,x+2])a.hl(u,y-9,9,steel).r(u+1,y-6,6,2,ink).px(u+2,y-6,mint);
            a.vl(x-1,y-5,7,'#ede0b3').hl(x-1,y+2,5,'#536376').hl(x-4,y+6,10,'#573f4e');
            a.r(x-3,y+12,8,17,'#2b505d').vl(x-3,y+13,15,'#afa06c');
        }
        royal(1010,310);royal(1150,310);
        // A carved lighthouse above the drowned entrance. Broken fronds
        // cling to its west side and point into the low passage.
        a.r(1040,354,80,173,'#1b314c').r(1044,358,72,165,'#315068');
        const stone='#8eae9d',bronze='#a58b65';
        for(const u of [1043,1111])for(let i=0;i<12;i++)a.r(u,359+i*14,6,10,i%2?stone:bronze);
        a.poly([[1058,498],[1066,439],[1094,439],[1103,498]],stone)
            .r(1070,407,20,32,stone).r(1075,389,10,18,stone)
            .r(1062,437,36,5,bronze).r(1067,405,26,4,bronze)
            .r(1054,496,52,6,bronze).r(1074,476,12,20,steel);
        for(let i=0;i<3;i++)a.r(1078,414+16*i,4,7,steel);
        a.poly([[1080,369],[1073,383],[1080,388],[1087,383]],gold);
        for(const u of [1059,1097])a.hl(u,381,6,gold);
        for(let i=0;i<47;i++){
            const x=970+round(R()*219),y=619;
            const size=4+round(R()*30);
            a.vl(x,y,size,'#2b6566').vl(x+1,y,size-3,'#339589');
            for(let j=4;j<size;j+=5)a.ell(x+(j%2?-2:3),y+j,2,1,'#47a899');
        }
        for(const x of [122,302,683,1265,1584,2044])pillar(x,564+floor(90*R()),242,33,true);
        for(const x of [179,1685]){
            const y=x<300?812:762;
            a.ell(x,y-15,72,24,'#375568').r(x+9,y-45,38,48,'#53767b').r(x+18,y-12,62,12,'#768f83')
                .r(x-62,y-19,47,18,'#597783').hl(x+22,y-12,49,'#bcd7a7');
            face(x+30,y-53);block(x-64,y,142,25);
        }
        // Isis, sheltered behind a lintel and a winged bronze sun.
        const x=2000;
        a.r(x-118,565,236,234,'#10213a').r(x-87,591,174,207,'#183450');
        for(const u of [x-136,x-104,x+81,x+113])pillar(u,579,220,23,true);
        block(x-148,548,296,38);block(x-159,538,318,17);
        for(let i=0;i<20;i++)GLYPHS[i%7](a,x-132+i*13,565,'#8fc4a8');
        for(let j=0;j<4;j++)block(x-55-j*14,746+j*14,110+j*28,15);
        for(const s of [-1,1]){
            for(let j=0;j<12;j++){
                const u=x+s*(85-j*5),v=620+j*7;
                a.poly([[x,652],[u,v],[u-s*6,v+12],[x,680]],j%3?'#407578':'#b58454');
                a.line(x,661,u,v,j%3?'#92b994':'#f4cd7e');
            }
            a.line(x+s*5,635,x+s*17,621,gold).vl(x+s*17,603,18,gold);
        }
        a.ell(x,614,14,14,'#913e34').ell(x-1,612,11,11,'#ee9450').ell(x-3,608,6,5,gold);
        a.r(x-16,648,33,63,'#36526a').r(x-9,651,19,53,'#547877');
        face(x,660);wingedSun(g,x,565,40);
        for(let i=0;i<90;i++){
            const x=floor(R()*W),y=871+floor(R()*57);
            if(i%4)kelp(x,y,true);else coral(x,y);
            a.ell(x,y,17+floor(R()*20),6,'#10213a');
        }
        return cv;
    }
    function swim(a,x,y,s,phase,player=false){
        const g=a.g;
        g.save();g.translate(round(x),round(y));g.scale(s,1);
        const trim=player?'#ffb24e':'#da5e64',suit=player?'#2d4460':'#203149';
        const leg=(u,front)=>{
            const v=round(6*sin(phase+u))+u-3;
            a.line(-7,0,-21,v,ink).line(-7,1,-21,v+1,ink).line(-7,2,-21,v+2,suit)
                .line(-7,3,-21,v+3,ink);
            a.poly([[-19,v],[-31,v*1.6-3],[-35,v*1.6+4],[-20,v+4]],ink);
            a.poly([[-21,v+1],[-31,v*1.6-1],[-33,v*1.6+2],[-21,v+3]],front?trim:'#42788c');
        };
        leg(3,false);leg(0,true);
        a.r(-13,-6,22,12,ink).r(-9,-4,16,8,suit).r(-10,-2,4,7,trim)
            .ell(11,-4,8,9,ink).ell(11,-5,6,7,suit).r(12,-9,10,9,ink).r(13,-8,8,6,player?'#69dddf':'#ef9190')
            .hl(14,-8,6,foam).vl(18,-7,3,foam).hl(7,-8,6,trim)
            .r(15,-1,6,4,ink).r(16,0,3,2,'#8abac7')
            .r(-15,-11,21,8,ink).r(-13,-10,17,6,player?'#ecd6ae':'#688799').hl(-11,-10,13,foam)
            .r(-10,-10,2,6,steel).r(-2,-10,2,6,steel).r(4,-9,4,3,trim)
            .line(1,-5,6,6,ink).line(6,6,17,1,ink)
            .r(-1,0,7,6,ink).r(3,4,13,4,ink).r(5,5,9,2,suit).r(11,5,3,2,trim);
        if(player)a.r(15,4,8,5,ink).r(21,4,2,4,foam);
        g.restore();
    }
    function bubbles(a,x,y,t,n){
        for(let i=0;i<n;i++){
            const age=(i/n+t*.45)%1,v=y-age*105,u=x+sin(i*14+age*6)*9-12*age;
            if(v<26)continue;
            if(i%3===1)a.ell(u,v,2,2,'#bbfaec77').ell(u,v,1,1,'#1d6185').px(u-1,v-1,foam);
            else a.px(u,v,'#e0ffffb0');
        }
    }
    function signal(a,x,y,col,r=4){
        x=round(x);y=round(y);
        a.poly([[x-r-2,y],[x,y-r-2],[x+r+2,y],[x,y+r+2]],ink)
            .poly([[x-r,y],[x,y-r],[x+r,y],[x,y+r]],col);
    }
    function light(a,x,y,angle,danger){
        const pts=[[x,y]];
        for(let i=0;i<=20;i++){
            const q=angle+spread*(i/10-1),dx=cos(q),dy=sin(q),r=length(x,y,dx,dy);
            pts.push([x+r*dx,y+r*dy]);
        }
        a.poly(pts,danger?'#ff776894':'#ff975961');
        for(const [u,v] of [pts[1],pts[21]])a.line(x,y,u,v,danger?'#ff7967':'#ffd89694');
        a.r(x-2,y-2,5,5,'#ffedad');
        GizaArrival.halo(a.g,x,y,32,'#ff804e',.51);
    }
    // Bands of refracted light cross the upper water. The lower ruins
    // keep their edges even when the player's lamp is extinguished.
    function shafts(a,d,t,l,u,w,h){
        const n=AlexLight.strength();if(!n)return;
        const g=a.g;
        g.save();g.globalAlpha*=n;
        const filter=g.createLinearGradient(0,75,0,H);
        filter.addColorStop(0,'#a3ffee11');
        filter.addColorStop(.45,'#082f5a37');
        filter.addColorStop(1,'#060f357e');
        g.fillStyle=filter;g.fillRect(l,u,w,h);
        if(!d.night&&u<687){
            for(let i=floor((l-140)/211);i<=ceil((l+w+294)/211);i++){
                const x=i*211+round(42*sin(i*7)),z=578+round(102*cos(i*4));
                const dx=round(-.33*z+sin(i*4+t*.39)*12);
                const shine=g.createLinearGradient(0,52,0,z);
                shine.addColorStop(0,'#c4ffee42');shine.addColorStop(.57,'#b1f4e31e');shine.addColorStop(1,'#ffffff00');
                g.fillStyle=shine;
                for(const [off,span] of [[0,7],[13,28],[64,4],[73,10]]){
                    g.beginPath();g.moveTo(x+off,0);g.lineTo(x+off+span,0);
                    g.lineTo(x+off+span*2+dx,z);g.lineTo(x+off+dx,z);g.fill();
                }
            }
        }
        if(!d.dark){
            const distanceToRock=length(d.x,d.y,d.face,0);
            const q=min(110,distanceToRock);
            AlexLight.pool(g,d.x+d.face*q*.72,d.y+6,86,36,'#66e7dc',.23);
            if(q<110)AlexLight.pool(g,d.x+d.face*q,d.y,24,29,'#96fff3',.36);
        }
        g.restore();
    }
    function sea(a,c,d,w,h){
        const g=a.g,t=Game.set.motion?0:d.t;
        const l=round(clamp(d.x-w/2,0,W-w)),u=round(clamp(d.y-h/2,0,H-h));
        g.save();g.translate(-l,-u);
        const near=(x,y,p=80)=>x>=l-p&&x<l+w+p&&y>=u-p&&y<u+h+p;
        if(!plate)plate=backdrop();
        g.drawImage(plate,0,0);
        // Bands of sun beneath the tide, and a gentle depth falloff.
        if(u<280){
            for(let i=0;i<65;i++){
                const x=(i*371.3)%W,y=36+(i*119)%214;
                if(!near(x,y))continue;
                const v=y+sin(i+t*.7)*5;
                for(let j=-6;j<=6;j++){
                    const z=v+sin(j*.6+i+t*.4)*2;
                    a.hl(x+j*4,z,5,'#d6ffe638');
                    if(j%4===0)a.hl(x+j*4,z+4,5,'#e5ffe621');
                }
            }
        }
        if(d.night)a.r(l,u,w,h,'#08163761');
        shafts(a,d,t,l,u,w,h);
        // A few jellies drift alongside the ruins. Their glow distinguishes
        // them from the warm coins and the patrol's cone.
        for(const [x,y,k] of [[309,183,2],[362,146,0],[720,728,1],[851,680,3],[1620,226,5],[2171,462,4]]){
            if(!near(x,y,135))continue;
            const v=round(y+sin(.6*t+k)*13),z=round(x+10*cos(t*.38+k)),r=round(9+sin(t*1.6+k)*2);
            GizaArrival.halo(g,z,v,36,'#89e3ff',.46);
            for(let j=0;j<4;j++)for(let m=0;m<17+j*3;m++){
                a.px(z-6+j*4+2*sin(m*.36+t*1.53+j),v+m,'#c7edfe96');
            }
            for(let m=0;m<7;m++){
                const q=round(r*Math.sqrt(1-(m/7)**2));
                a.hl(z-q,v-m,q*2,m>=5?'#b2f3f7':'#79dcecba');
            }
            a.hl(z-r,v,2*r,foam).hl(z-3,v-4,4,foam);
        }
        // Silt gives away the direction of the cross-current.
        for(let i=0;i<140;i++){
            const y=u+(i*123.41+h-(t*2%h))%h;
            const x=l+((i*343.27+w-1.72*d.tide*cos(y*.018+t*.58))%w);
            a.hl(x,y,i%13?1:5,i%3?'#aafbed77':'#e7ffdf45');
        }
        for(let i=0;i<12;i++){
            const s=i%2?1:-1,y=125+i*63,x=((48+s*i*321+t*(14+i%4*3)*s)%(W+190)+W+190)%(W+190)-95;
            if(!near(x,y,112))continue;
            for(let j=0;j<7;j++){
                const p=x+s*(j%4)*27+sin(j*56+t*.7)*7,v=y+j*5+sin(j*8+t*1.4)*6;
                if(!clear(p,v))continue;
                const col=i%3?'#1c425fbf':'#93dccaad';
                a.ell(p,v,5,2,col).poly([[p-3*s,v],[p-9*s,v+3],[p-9*s,v-3]],col).hl(p-2,v-2,5,'#deffe455');
            }
        }
        for(const [i,[x,y]] of tanks.entries()){
            if(!near(x,y))continue;
            const live=!d.used[i],col=live?mint:'#46687d';
            if(live){GizaArrival.halo(g,x,y,43,mint,.33);bubbles(a,x+4,y-21,t,4);}
            a.vl(x,y+6,60,'#537388').ell(x,y+12,15,4,ink).r(x-11,y+8,23,4,steel);
            for(const u of [x-5,x+4]){
                a.r(u-1,y-19,3,8,ink).hl(u-3,y-18,7,col).r(u-5,y-12,10,24,ink)
                 .ell(u,y-11,5,5,ink).ell(u,y-10,4,4,col).r(u-4,y-11,8,20,col)
                 .r(u-3,y-12,2,17,live?foam:steel).r(u+2,y-11,2,20,'#2c7680')
                 .r(u-4,y-6,8,4,live?gold:steel).r(u-4,y+3,8,3,steel);
            }
            if(live)signal(a,x,y-28,mint);
        }
        if(d.pulse&&d.t-d.pulse.start<1.1){
            const {x,y,start}=d.pulse,r=Game.set.motion?range:(d.t-start)*range;
            if(!Game.set.motion)for(let i=0;i<256;i++){
                const q=i*PI/128;
                a.line(x+cos(q)*r,y+sin(q)*r,x+cos(q+.022)*r,y+sin(q+.022)*r,'#99ffe5a0');
            }
            coins.forEach(([u,v],i)=>{
                if(d.found[i]&&near(u,v)&&!c.f.ch3_coins?.includes(i))signal(a,u,v-14,gold);
            });
        }
        for(let i=0;i<sites.length;i++){
            const [x,y,name]=sites[i];
            if(!near(x,y))continue;
            const done=c.f.ch3_survey_sites?.includes(name);
            a.vl(x,y+5,16,'#7ba09a').r(x-8,y-6,17,13,ink).r(x-6,y-4,13,9,done?'#2d7570':'#70d2f2')
                .ell(x,y,3,3,ink).px(x-1,y-1,foam);
            if(!done)GizaArrival.halo(g,x,y,22,'#68f9ff',.33);
        }
        coins.forEach(([x,y],i)=>{
            if(!near(x,y)||c.f.ch3_coins?.includes(i))return;
            const q=round(2+2*abs(cos(t*2+i)));
            GizaArrival.halo(g,x,y,23,'#ffc761',.48);
            a.ell(x,y,q+1,6,'#57333c').ell(x,y,q,5,gold).ell(x,y,q-1,4,'#bf6a3d').vl(x,y-2,5,gold).px(x-1,y-4,foam);
            if(sin(t*4+i)>.36)a.hl(x-6,y-6,6,foam).vl(x-3,y-9,7,foam);
        });
        if(!d.disk&&near(marks.disk[0],marks.disk[1])){
            const [x,y]=marks.disk;
            GizaArrival.halo(g,x,y,75,'#ffbe62',.68);
            a.ell(x,y,14,14,ink).ell(x,y,12,12,gold).ell(x,y,10,10,'#a45f43').ell(x,y,8,8,'#dc8a4a');
            for(let i=0;i<3;i++){
                const p=x-6*sin(i*PI*2/3),q=y-6*cos(i*PI*2/3);
                a.ell(p,q,2,2,ink).px(p,q,foam);
            }
            a.hl(x-18,y-7,13,foam).vl(x-12,y-13,13,foam);
        }
        for(const [x,y,q] of divers(d)){
            if(!near(x,y,228))continue;
            const s=cos(q)>0?1:-1;
            swim(a,x-s*17,y-5,s,t*5);
            light(a,x,y,q,!d.dark&&lit(d,[x,y,q]));
            bubbles(a,x,y-10,t,5);
        }
        const x=round(d.x),y=round(d.y),s=d.face;
        if(!d.dark&&(d.night||y>385)){
            const amount=d.night ? .5 : min(.42,(y-385)*.001);
            GizaArrival.halo(g,x+s*50,y,166,'#a9e7da',amount*.44,.76);
        }
        // A short blue torch contrasts with the Theodora's warm lamps.
        const far=x+s*(AlexLight.strength()?min(112,length(x,y,s,0)):112);
        if(!d.dark&&abs(far-x)>20)a.poly([[x+s*20,y+5],[far,y-16],[far,y+38]],'#a2ffdf29');
        if(!d.dark)GizaArrival.halo(g,x,y,62,'#a5f4d8',.18);
        swim(a,x,y,s,Game.set.motion?0:d.stroke+sin(t*3)*.45,true);
        if(!d.dark)bubbles(a,x+s*18,y,t,7);
        if(d.dark||d.quiet<3){
            a.r(x-18,y+16,36,5,ink).r(x-17,y+17,round(34*d.quiet/3),3,d.dark?mint:gold);
        }
        if(d.alert>.03){
            a.r(x-18,y-24,36,5,ink).r(x-17,y-23,round(34*d.alert),3,pink);
        }
        const m=marks[d.goal];
        if(near(m[0],m[1],0)){
            const v=m[1]-30+round(sin(3*t)*2);
            signal(a,m[0],v,mint,6);signal(a,m[0],v,gold,1);
        }
        g.restore();
        if(!close(d,m,53)&&!d.brief&&!d.chart){
            const [gx,gy]=course(d)[0];
            const px=x-l,py=y-u,ang=atan2(gy-d.y,gx-d.x);
            const point=(r,da=0)=>[px+r*cos(ang+da),py+r*sin(ang+da)];
            for(const r of [47,43]){
                const side=r-11;
                a.poly([point(r),point(side,.185),point(side+3),point(side,-.185)],r===47?ink:mint);
            }
        }
    }
    function border(a,x,y,w,h){
        a.r(x,y,w,h,'#427489').r(x+1,y+1,w-2,h-2,'#0b1b31f5').hl(x+9,y,w-18,gold);
    }
    function brief(a,d,w,h){
        const bw=min(w-12,394),bh=177,x=(w-bw)>>1,y=(h-bh)>>1;
        border(a,x,y,bw,bh);signal(a,x+15,y+15,gold,5);
        const small=w<335;
        const ln=(s,v,col=foam)=>label(a.g,s,x+14,y+v,col,'left',bw-28);
        label(a.g,'EASTERN HARBOUR    /    The dive',x+28,y+8,gold,'left',bw-43);
        a.hl(x+12,y+29,bw-24,'#426477');
        if(small){
            ln(d.radio?'Get the disk at Isis.':'Swim under the blocks to Isis.',36);
            ln(d.radio?'Return by the statues.':'Bring the disk to the launch.',51);
            ln('Orange light costs air. V   Glide unseen',68,pink);
            ln('Arrows   Swim    Shift   Fast',90);
            ln('E   Take    M   Chart    Esc   Leave',105);
        }else{
            ln(d.radio?'The radio cleared your first pass at Isis.':'The yacht team got here first. Go under the blocks.',36);
            ln(d.radio?'Use the statue line to get back to the launch.':'Find the disk at Isis and return to the launch.',51);
            ln('Orange beams cost air. Hold V to glide unseen for 3 s.',68,pink);
            ln('Arrows or WASD   Swim      Shift   Kick faster',90);
            ln('E   Take or scan      M   Chart      Esc   Surface',105);
        }
        ln(small?'C   Ping for coins and air':'C   Sonar plots coins and spare air on your chart',120,gold);
        ln(d.assist?'Q   Assisted dive   /   Unlimited air':'Q   Unlimited air'+(d.capacity>FULL?'   •   Reserve +32 s':'')+(d.tide===3?'   •   Slack water':''),135,mint);
        a.r(x+10,y+151,bw-20,20,'#204c58');
        label(a.g,'ENTER    Dive',w>>1,y+153,gold,'center',bw-27);
    }
    function chart(a,c,d,w,h){
        const bw=min(w-10,480),bh=min(h-8,244),x=(w-bw)>>1,y=(h-bh)>>1;
        border(a,x,y,bw,bh);
        const lx=x+12,ly=y+33,dx=(bw-24)/W,dy=(bh-76)/H;
        const X=u=>round(lx+dx*u),Y=v=>round(ly+dy*v);
        a.r(lx,ly,bw-24,bh-76,'#143952');
        for(let i=0;i<8;i++)a.vl(X(i*W/8),ly,bh-76,'#21536a');
        for(let i=0;i<5;i++)a.hl(lx,Y(i*H/5),bw-24,'#21536a');
        for(const [u,v,p,q] of rocks)a.r(X(u),Y(v),p*dx,q*dy,'#638790').hl(X(u),Y(v),p*dx,'#a1c7b6');
        for(const [u,v,name] of sites)if(!c.f.ch3_survey_sites?.includes(name))a.r(X(u)-2,Y(v)-2,5,5,'#7dd7ff');
        tanks.forEach(([u,v],i)=>{
            if(!d.supply[i]||d.used[i])return;
            a.r(X(u)-4,Y(v)-4,9,9,ink).r(X(u)-1,Y(v)-3,3,7,foam).r(X(u)-3,Y(v)-1,7,3,foam);
        });
        coins.forEach(([u,v],i)=>{
            if(d.found[i]&&!c.f.ch3_coins?.includes(i))a.ell(X(u),Y(v),2,2,gold);
        });
        for(const key of ['boat','disk',d.goal]){
            const [u,v]=marks[key];
            if(key==='disk'&&d.disk)continue;
            if(key===d.goal)signal(a,X(u),Y(v),mint,5);
            else a.ell(X(u),Y(v),3,3,gold);
        }
        if(Game.showQuestLines(true)){
            let previous=[d.x,d.y];
            for(const point of course(d)){
                const n=ceil(distance(previous,point)*dx/6);
                for(let i=1;i<n;i++){
                    const u=previous[0]+(point[0]-previous[0])*i/n;
                    const v=previous[1]+(point[1]-previous[1])*i/n;
                    a.r(X(u),Y(v),2,2,'#c1e6d7');
                }
                previous=point;
            }
        }
        a.ell(X(d.x),Y(d.y),4,4,ink).ell(X(d.x),Y(d.y),3,3,foam);
        label(a.g,'PHAROS    /    '+marks[d.goal][2],lx,y+9,gold,'left',bw-25);
        label(a.g,'White   You    Mint   Goal    Blue   Sites    +   Air',lx,y+bh-40,foam,'left',bw-24);
        label(a.g,d.assist?'M   Resume     Q   Use air tank':'M   Resume     Q   Unlimited air',lx,y+bh-23,mint,'left',bw-24);
    }
    function hud(a,c,d,w,h){
        const g=a.g,air=ceil(d.air),col=air<=30?pink:mint,half=w>>1;
        a.r(0,0,w,24,'#08182ae6').hl(0,24,w,'#589690');
        const title=w<323?({low:'Under the blocks',high:'Statue line',disk:'Isis shrine',boat:'The launch'})[d.goal]:marks[d.goal][2];
        label(g,title,9,5,foam,'left',max(38,w-135));
        label(g,d.assist?'Assist':'Air  '+air,w-65,5,col,'right',56);
        a.r(w-59,9,50,6,steel).r(w-59,9,ceil(d.air/d.capacity*50),6,col);
        let tip='';
        if(close(d,marks[d.goal],46)){
            if(d.goal==='disk')tip='E   Take the bronze star disk';
            if(d.goal==='boat')tip='E   Surface with the disk';
        }
        for(const [x,y,name] of sites)if(!tip&&close(d,[x,y],42)&&!c.f.ch3_survey_sites?.includes(name))tip='E   Photograph   /   '+name;
        if(!tip&&!d.assist&&tanks.some((p,i)=>!d.used[i]&&close(d,p,40)))tip='E   Connect spare air   /   up to 30 s';
        if(!tip&&d.exposed)tip=d.quiet>.2&&!d.spent?'In a beam   /   Hold V or swim clear':'Swim clear of the beam';
        if(!tip&&d.spent)tip='Release V to recharge';
        if(!tip&&d.dark)tip='Lights out   /   '+max(1,ceil(d.quiet))+' s';
        if(!tip&&d.flash>0)tip=d.message;
        if(tip){
            const bw=min(w-10,Txt.width(tip)+25);
            border(a,half-(bw>>1),h-33,bw,26);
            label(g,tip,half,h-27,d.exposed?pink:mint,'center',bw-16);
        }else{
            const info=w<346?'C Ping   M Map   V Glide':'C   Sonar    M   Chart    V   Glide';
            const width=min(w-115,Txt.width(info)+16);
            a.r(5,h-24,width,20,'#08182adb').r(w-98,h-24,93,20,'#08182adb');
            label(g,info,12,h-21,mint,'left',width-12);
            label(g,'Coins   '+(c.f.ch3_coins?.length||0)+' / 10',w-51,h-21,gold,'center',83);
        }
    }
    function draw(g,c){
        const d=c.activity,a=pa(g);
        g.save();
        const scale=min(1,Game.VW/310,Game.VH/207);
        if(scale<1)g.scale(scale,scale);
        a.r(0,0,ceil(Game.VW/scale),ceil(Game.VH/scale),ink);
        sea(a,c,d,ceil(Game.VW/scale),ceil(Game.VH/scale));
        g.restore();
        g.save();
        const ui=min(1,Game.VW/238,Game.VH/185);
        if(ui<1)g.scale(ui,ui);
        const w=ceil(Game.VW/ui),h=ceil(Game.VH/ui);
        if(d.brief)brief(a,d,w,h);
        else if(d.chart)chart(a,c,d,w,h);
        else hud(a,c,d,w,h);
        g.restore();
    }
    return {start,update,draw};
})();
