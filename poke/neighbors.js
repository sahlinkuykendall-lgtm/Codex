// Street trades. A route belongs to the neighborhood, never to a story entity.
// Coordinates are world pixels. Schedule time is in minutes on the local clock.
const Neighbors=(()=>{
    const {round:R,floor:F,ceil:C,min,max,abs,sin,hypot}=Math;
    const mod=(x,m)=>(x%m+m)%m,clamp=(x)=>min(1,max(0,x)),pt=(x,y)=>({x,y});
    const quiet=()=>Game.set.motion===1;
    const table={
        oven:['Baker','Bread carrier','bread','Tea for the oven crew?','Make mine strong.','Keep the cloth over them.','These are still warm.'],
        fish:['Fishmonger','Dock porter','fish','Have you eaten yet?','Saving room for mullet.','How was the catch?','Big ones at the bottom.'],
        ink:['Printer','Paper carrier','print','I still have ink on my hands.','Use the other half.','Leave a copy for me.','It needs another minute to dry.'],
        letters:['Postal clerk','Letter carrier','post','Any news from home?','A card from my sister.','There is no number here.','Second floor, above the tailor.'],
        rope:['Rigger','Rope maker','coil','Did you fix that chair?','Tied it to another chair.','The old line snapped.','Try the double braid.'],
        tools:['Fitter','Parts porter','tools','You missed a spot.','That grease is permanent.','Both bearings?','And the missing washer.'],
        fruit:['Fruit seller','Orchard hand','fruit','Another orange?','One for the walk home.','I can smell those from here.','Picked them before sunrise.'],
        tea:['Tea brewer','Tea runner','spice','For once, you pour.','Two sugars as usual?','The mint goes in last.','I kept it in water.'],
        cases:['Luggage clerk','Porter','case','Sit here in the shade.','My feet are grateful.','Who owns the brown one?','See the ribbon on the handle?'],
        linen:['Seamstress','Cloth porter','linen','I had to mend my own pocket.','You kept the buttons then?','Have you got the blue?','The last of the roll.'],
        maps:['Survey assistant','Map runner','ledger','How far is it to the well?','A glass and a half.','Mind the fold.','I rolled this one.'],
        lamps:['Lamp tender','Oil carrier','lamp','The kettle is still hot.','Save me a little.','Did you trim the wick?','Fresh oil for the night.']
    };
    // Each entry names a workplace, its supplier and a staff doorway. Only
    // public streets are used. A secured office never serves as a shortcut.
    const starts={
        archaeologist:[
            ['oven','MESS','DORM','INFIRMARY',16,9,-52,-40],['lamps','DARKROOM','MESS','DORM',19.75,9,48,22],
            ['tools','DIGSHED','DORM','INFIRMARY',.25,9,-46,4],
            ['tea','INFIRMARY','MESS','DORM',22,9,-34,70]
        ],
        inspector:[
            ['oven','BAKERY','CAFE','HOUSE2',4.5,10,-48],['tools','GARAGE','HOUSE5','HOUSE6',8,10,-45],
            ['tea','CAFE','BAKERY','HOUSE1',13,10,-38],['letters','INSPECTORATE','HOUSE1','HOUSE3',6,9,-61],
            ['fruit','KIOSK','HOUSE7','HOUSE6',10,9,40]
        ],
        fixer:[
            ['fish','FISHMKT','DIVESHOP','HOUSE1C10',5,9,-48,-35],['tea','CAFE1C','KIOSK1C','HOUSE1C2',6.5,10,-52,-41],
            ['rope','DIVESHOP','FISHMKT','HOUSE1C9',13,10,51,48],['cases','HOTEL','HOUSE1C5','HOUSE1C4',8,11,55],
            ['lamps','KIOSK1C','CAFE1C','HOUSE1C3',16,10,39,44]
        ],
        journalist:[
            ['ink','STUDIO','AGENT1D','HOUSE4_1D',5,9,-53],['cases','STATION1D','HOUSE2_1D','HOUSE3_1D',5.5,11,52],
            ['fish','MARKET1D','HOUSE10_1D','HOUSE7_1D',4.75,9,-55],['linen','HOTEL1D','HOUSE9_1D','HOUSE5_1D',9,10,-50],
            ['tea','CAFE1D','HOUSE9_1D','HOUSE8_1D',14,11,-59,-41],['lamps','STORE1D','HOUSE1_1D','HOUSE5_1D',16,10,46]
        ]
    };
    const capital=[
        ['fruit','gallery','florist',7],['ink','archive','framer',8],['tea','hotel','tea',15],
        ['oven','samira','oven',5],['tools','garage','wheels',8],['linen','tailor','buttons',12],
        ['cases','train','cases',5],['ink','printers','news',7],['letters','books','parcels',14],
        ['tools','masons','carver',6],['maps','workshop','clay',9],['lamps','shrine','school',16],
        ['rope','dock','sails',6],['fish','club','nets',8],['tea','hospital','kitchen',13],
        ['maps','museum','lens',8],['letters','lab','lawcopy',6],['oven','bank','sweets',11],
        ['lamps','gate','brass',15],['tea','cafe','coffee',13],['linen','gebali','textile',7],
        ['ink','stalls','paper',7],['letters','library','bindery',9],['lamps','church','candles',13],
        ['oven','roof','spice',3.5],['maps','dock','ferry',17],['linen','hotel','ceramics',4],
        ['lamps','printers','watches',18],['cases','train','stamps',16],['tea','garage','fruit',18]
    ];
    const coast=[
        ['rope','boat','fort',5],['letters','launch','hotel',6],['ink','books','survey',8],['tea','cafe','hotel',13],
        ['fish','market','catacombs',5.5],['linen','mosque','pillar',8],['cases','train','depot',6],['tools','depot','train',14],
        ['oven','bus','poet',7],['lamps','survey','books',16]
    ];
    // A work surface in each district, facing the edge of the pavement.
    // The frontage is already busy with a ride pad, a gate and its host.
    // Keep the transfer and the two seats away from all three.
    const caravan={
        4:[['maps',-137,33],['tools',-164,56],['fish',179,37],['letters',-151,20]],
        5:[['fruit',169,26],['ink',-149,46],['maps',-169,19],['rope',-134,56]],
        6:[['cases',-142,66],['fruit',-180,24],['tools',-156,35],['lamps',184,32]],
        7:[['linen',183,30],['tea',-139,62],['oven',165,21],['tools',-179,41]],
        8:[['letters',-174,18],['fruit',-149,62],['tea',-132,33],['maps',175,34]],
        9:[['rope',-151,52],['cases',181,26],['tools',-130,20],['lamps',-143,45]],
        10:[['rope',165,19],['ink',-132,36],['oven',-163,62],['maps',182,41]],
        11:[['linen',-132,58],['fruit',-151,24],['cases',180,32],['tools',-179,46]],
        12:[['maps',-171,41],['rope',183,35],['fish',166,23],['lamps',-143,53]],
        13:[['tea',-142,22],['ink',-154,44],null,['cases',181,32]],
        113:[['tea',173,32],['ink',-131,59],['letters',-150,17],['rope',-169,49]],
        14:[['tools',-131,44]]
    };
    const code=(kind,c)=>kind==='start'?Game.player.bg:kind==='voyage'?c.ch===13&&c.f.ch13_bypass?113:c.ch:kind;
    const noStreet=(kind,c)=>!c||kind==='start'&&(!Game.map?.outdoor||!Game.story)||c.room||kind==='voyage'&&(c.ch===14&&c.f.descended||!c.places);
    const withOffset=(p,x,y)=>pt(p.x+x,p.y+y);
    function assignments(kind,c,n){
        const rows=[];
        function add(job,shop,supplier,home,h,d,shift,dy=24,pickup=-Math.sign(shift)*41){
            if(!shop||!supplier||!home)return;
            rows.push({job,shop:withOffset(shop,shift,dy),supply:withOffset(supplier,pickup,17),
                home:withOffset(home,0,13),loft:withOffset(supplier,0,14),from:R(h*60),span:R(d*60),index:rows.length,
                facing:kind==='voyage'?Math.sign(shift):1});
        }
        if(kind==='start'){
            const lookup=id=>Game.map.doors.find(p=>p.to==='INT_'+id);
            // Some suppliers serve two overlapping shifts. The extra offset
            // keeps a waiting courier out of the way of the other counter.
            for(const [job,a,b,h,start,len,x,rack] of starts[n]||[])add(job,lookup(a),lookup(b),lookup(h),start,len,x,24,rack);
        }else if(kind==='cairo'){
            for(const [job,work,goods,start] of capital){
                const a=CairoAtlas.places.find(p=>work===p.id),b=CairoLocal.all.find(p=>p.kind===goods);
                const block=CairoAtlas.blocks.find(k=>k.place===a);
                const flats=CairoBlocks.objects(block).filter(o=>o.kind==='flat');
                const h=flats.find(o=>!CairoLocal.all.some(q=>q.x===o.x&&q.y===o.y))||flats[0];
                // Use a local stockroom when the named shop is across a busy
                // carriageway. The path graph never includes a traffic lane.
                const inBlock=b.x>block.x&&b.x<block.x+block.w&&b.y>block.y&&b.y<block.y+block.h;
                const depot=inBlock?b:flats[flats.length-1];
                add(job,a,depot,h,start,10,-67);
            }
            for(const n of [0,2,5,6]){
                const a=CairoAtlas.stops[n],block=CairoAtlas.blocks.find(b=>a.x>b.x&&a.x<b.x+b.w&&a.y>b.y&&a.y<b.y+b.h);
                const flats=CairoBlocks.objects(block).filter(o=>o.kind==='flat');
                add(n===2?'cases':n===5?'letters':'tea',a,flats[0],flats[flats.length-1],21+n/3,9,110,44);
            }
        }else if(kind==='alex'){
            for(const [job,id,from,start] of coast){
                const a=AlexCity.place(id),b=AlexCity.place(from);
                // Upper rooms above the frontages. Workers stay on the pavement side of the tram.
                add(job,a,b,withOffset(a,113,0),start,10,-95,33);
            }
        }else if(kind==='voyage'){
            const open=['house','town','camp','workshop','archive','station','market','hotel','port','boat','garden'];
            for(const [i,row] of (caravan[n]||[]).entries()){
                if(!row)continue;
                const [job,dx,dy]=row;
                const set=c.places.slice(i*4,i*4+4),p=set.filter(q=>open.includes(q.kind));
                if(!p.length)continue;
                const a=p[0],b=p[1]||withOffset(a,228,0),h=p[2]||withOffset(a,118,0);
                add(job,a,b,h,[5.5,7.25,10,15][i],n===14?16:11,dx,dy,41);
            }
        }
        return rows;
    }
    // A conservative raster of the same walking geometry as the player.
    // A cell is open only when the actor's feet fit at every point in it.
    const step=10;
    function streets(kind,c){
        const start=kind==='start',port=kind==='alex',city=kind==='cairo';
        const width=start?Game.map.pw:port?6400:city?CairoAtlas.width:4200;
        const height=start?Game.map.ph:port?1940:city?CairoAtlas.height:2240;
        const W=C(width/step),H=C(height/step),bits=new Uint8Array(W*H);
        function rect(x,y,w,h,pad=0){
            const l=max(0,C((x-12-pad)/step)),r=min(W-1,F((x+w+12+pad)/step));
            const t=max(0,C((y-9-pad)/step)),b=min(H-1,F((y+h+9+pad)/step));
            if(r<l)return;
            for(let j=t;j<=b;j++)bits.fill(1,j*W+l,j*W+r+1);
        }
        if(start){
            for(const s of new Set(Object.values(Game.map.grid).flat()))rect(s.x,s.y,s.w,s.h);
            for(const e of Game.map.people)if(e.id&&!e.gone&&!e.wander)rect(e.x-6,e.y-6,12,12);
        }else if(port){
            for(const p of AlexCity.places)rect(p.x-150,p.y-125,300,125);
            for(const b of AlexStreets.blocks)rect(...b);
            for(const y of [759,1669])rect(0,y,width,107);
        }else if(city){
            for(const b of CairoAtlas.obstacles())rect(...b);
            for(const x of CairoAtlas.xs)rect(x-37,0,74,height);
            for(const y of CairoAtlas.ys)rect(0,y-37,width,74);
        }else{
            for(const b of c.blocks)rect(...b);
            if(c.ch===14){rect(2100,0,2100,height);rect(0,1110,width,height);}
            for(const p of c.places){
                rect(p.x-90,p.y+24,15,16);rect(p.x+43,p.y+24,47,16);
                if(p.i%4===0)rect(p.x-32,p.y+50,64,26);
            }
        }
        const margin=start?9:port?15:city?14:25;
        rect(0,0,width,start?0:city?20:port?245:216);
        rect(0,height-(start?0:port?14:city?11:32),width,32);
        rect(0,0,margin,height);rect(width-margin,0,margin,height);
        const X=i=>i%W*step,Y=i=>F(i/W)*step;
        function point(p){
            const u=R(p.x/step),v=R(p.y/step);
            for(let n=0;n<12;n++)for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){
                if(abs(i)!==n&&abs(j)!==n||u+i<=0||u+i>=W||v+j<=0||v+j>=H)continue;
                const k=u+i+(v+j)*W;
                if(!bits[k])return k;
            }
            return -1;
        }
        // Pull the corners taut without cutting across any occupied cell.
        function clear(a,b){
            const x=X(a)/step,y=Y(a)/step,dx=X(b)/step-x,dy=Y(b)/step-y,m=max(abs(dx),abs(dy))*4;
            for(let i=1;i<m;i++)if(bits[R(x+dx*i/m)+W*R(y+dy*i/m)])return false;
            return true;
        }
        function route(a,b){
            if(a<0||b<0||a===b)return null;
            let path;
            if(clear(a,b))path=[a,b];
            else{
                const endX=X(b)/step,endY=Y(b)/step,queue=[],best=new Map([[a,0]]),history=new Map();
                function push(k,value){
                    const dx=abs(k%W-endX),dy=abs(F(k/W)-endY);
                    const item=[k,value,value+1.08*(max(dx,dy)+.414*min(dx,dy))];
                    let i=queue.length;
                    while(i&&queue[(i-1)>>1][2]>item[2]){queue[i]=queue[(i-1)>>1];i=(i-1)>>1;}
                    queue[i]=item;
                }
                function pop(){
                    const item=queue[0],tail=queue.pop(),n=queue.length;
                    if(n){
                        let i=0;
                        while(i*2+1<n){
                            let j=i*2+1;if(j+1<n&&queue[j+1][2]<queue[j][2])j++;
                            if(queue[j][2]>=tail[2])break;
                            queue[i]=queue[j];i=j;
                        }
                        queue[i]=tail;
                    }
                    return item;
                }
                push(a,0);
                const dirs=[1,-1,W,-W];
                for(let budget=20000;queue.length&&budget--;){
                    const [p,cost]=pop();
                    if(p===b)break;
                    if(best.get(p)!==cost)continue;
                    for(const d of dirs){
                        if(bits[p+d])continue;
                        for(const off of d===1||d===-1?[0,W,-W]:[0]){
                            const q=p+d+off,v=cost+(off?1.414:1);
                            if(bits[p+off]||bits[q]||v>=(best.get(q)??Infinity))continue;
                            best.set(q,v);history.set(q,p);push(q,v);
                        }
                    }
                }
                if(!history.has(b))return null;
                const rev=[b];while(rev[rev.length-1]!==a)rev.push(history.get(rev[rev.length-1]));
                path=[a];let i=rev.length-1;
                while(i>0){
                    let j=0;while(j<i-1&&!clear(rev[i],rev[j]))j++;
                    path.push(rev[j]);i=j;
                }
            }
            let length=0;
            const vertices=path.map((p,i)=>{
                if(i)length+=hypot(X(p)-X(path[i-1]),Y(p)-Y(path[i-1]));
                return {x:X(p),y:Y(p),dist:length};
            });
            return {vertices,length};
        }
        function delivery(a,b,stands){
            // A pair does not walk through its own workbench to exchange a
            // package. This is temporary padding in the civilian route map.
            // Player collision, scene entrances and guard sightlines stay put.
            const claimed=[];
            for(const [w,sign] of stands){
                for(let i=-1;i<=2;i++)for(let j=-1;j<=1;j++){
                    const k=w+i*sign+j*W;
                    if(k!==a&&k!==b&&!bits[k]){claimed.push(k);bits[k]=1;}
                }
            }
            const path=route(a,b);
            for(const k of claimed)bits[k]=0;
            return path||route(a,b);
        }
        return {point,route,delivery,X,Y};
    }
    // Two distinct people share a shift. The shop worker walks out from a
    // staff door, their partner starts upstairs at the supplier. They meet
    // to check a load, break for food together and leave by their own doors.
    const layouts=new Map(),frames=new WeakMap(),sites=new WeakMap();
    const walkRate=79;
    function plan(kind,c){
        const n=code(kind,c),key=kind==='start'?Game.map:n,cache=kind==='start'?sites:layouts;
        if(cache.has(key))return cache.get(key);
        const map=streets(kind,c),list=[],rows=assignments(kind,c,n);
        const stands=rows.map(v=>[map.point(v.shop),v.facing]).filter(v=>v[0]>=0);
        for(const v of rows){
            const {point,X,Y,route}=map,w=point(v.shop),door=point(v.home),depot=point(v.supply);
            if(w<0||door<0||depot<0)continue;
            const A=pt(X(w),Y(w));
            const B=[40,-40,30,-30,50,-50].map(d=>point(withOffset(A,d*v.facing,0))).find(k=>k>=0&&Y(k)===A.y&&abs(X(k)-A.x)>=30);
            if(B==null)continue;
            const sign=Math.sign(X(B)-A.x),toWork=route(door,w),supply=map.delivery(depot,B,stands),handOff=route(w,B);
            if(!toWork||!supply||!handOff||handOff.length>55)continue;
            const loft=route(point(v.loft),depot);
            // Reserve a pair of pavement seats on the same side of the street.
            let benchL,benchR;
            const chairs=kind==='voyage'
                ?[[sign*45,27],[0,32],[sign*62,0],[0,60]]
                :[[-sign*42,34],[0,30],[-sign*68,0],[0,56],[sign*38,35],[-sign*51,62],[sign*60,54]];
            // The promenade's mooring posts stand just west of every shop.
            if(kind==='alex')chairs.unshift([0,36]);
            for(const [dx,dy] of chairs){
                const L=point(withOffset(A,dx,dy)),P=point(withOffset(A,dx+sign*30,dy));
                if(L<0||P<0||Y(L)!==Y(P)||X(P)-X(L)!==sign*30)continue;
                const l=route(w,L),r=route(B,P);
                if(l&&r&&l.length<130&&r.length<130){benchL=l;benchR=r;break;}
            }
            const hash=((kind==='start'?['archaeologist','inspector','fixer','journalist'].indexOf(n)+30:kind==='cairo'?2:kind==='alex'?3:n)*67+v.index*2)+6400;
            list.push({...v,id:'nbr_'+n+'_'+v.index,seed:hash,n,toWork,supply,loft,benchL,benchR,sign,store:A,hatch:pt(X(B),Y(B))});
        }
        cache.set(key,list);
        return list;
    }
    function walk(route,ratio){
        const v=route.vertices,t=clamp(ratio)*route.length;
        let i=1;
        while(i<v.length-1&&t>v[i].dist)i++;
        const a=v[i-1],b=v[i],dx=b.x-a.x,dy=b.y-a.y,f=(t-a.dist)/(b.dist-a.dist);
        return {x:a.x+dx*f,y:a.y+dy*f,dist:t,dir:LivingWorld.face(dx,dy)};
    }
    function shift(pair,m,out){
        const {job,from,span,id,seed,toWork,supply,store,hatch,loft,benchL,benchR,sign}=pair;
        const u=mod(m-from,1440);
        if(u>=span)return;
        const a=toWork.length/walkRate,stairs=loft?min(a,loft.length/walkRate):0,journey=supply.length/(walkRate+seed%10),off=span-a;
        const rest=span*.49+(seed%7-3)*4,restEnd=rest+29;
        const day=F((m-from)/1440);
        let occasion=null,elapsedMeet=0;
        const [worker,runner,item,L0,L1,Q0,Q1]=table[job];
        const left=sign===1?DIR.right:DIR.left,right=sign===1?DIR.left:DIR.right;
        function draw(i,p,state,prop,pose,line='',stage=0){
            const moving=p.dist!=null;
            const alpha=clamp(3*(i?min(u-a+stairs,off+stairs-u):min(u,span-u)));
            if(!alpha)return;
            const q={id:id+(i?'_run':'_shop'),role:i?runner:worker,job,seed:seed+i,x:p.x,y:p.y,alpha,
                pair:id,runner:!!i,region:pair.n,occasion,elapsed:elapsedMeet,
                desk:i||u<a||u>off||state==='lunch'&&!benchL?null:store,reach:abs(store.x-hatch.x),
                moving,cycle:moving?p.dist/3:0,dir:p.dir??(i?right:left),state,prop,pose,line,stage,sign};
            if(state==='work'&&pose==='sip')q.drink=mod(u+seed,16)/1.75;
            if(state==='lunch'){
                q.reach=benchL&&benchR?30:q.reach;
                if(!line&&typeof PerformanceArt!=='undefined')q.line=PerformanceArt.talk(q);
            }
            out.push(q);
        }
        function travel(i,path,time,duration,back,state,prop){
            const pos=walk(path,back?1-time/duration:time/duration);
            if(back)pos.dir=3-pos.dir;
            draw(i,pos,state,prop,'','',clamp(min(time,duration-time)*3));
        }
        if(u<a){
            if(stairs&&u>=a-stairs)travel(1,loft,u-a+stairs,stairs,false,'commute','');
            return travel(0,toWork,u,a,false,'commute','');
        }
        if(u>off){
            if(stairs&&u<=off+stairs)travel(1,loft,u-off,stairs,true,'home','');
            return travel(0,toWork,u-off,a,true,'home','');
        }
        const onBreak=u>=rest&&u<restEnd;
        if(onBreak){
            occasion=day*1440+F(rest);elapsedMeet=u-rest;
            for(const i of [0,1]){
                const path=i?benchR:benchL,dt=u-rest,remaining=restEnd-u,minWalk=path?path.length/walkRate:0;
                if(path&&dt<minWalk){travel(i,path,dt,minWalk,false,'join','');continue;}
                if(path&&remaining<minWalk){travel(i,path,minWalk-remaining,minWalk,true,'return','');continue;}
                const p=path?path.vertices[path.vertices.length-1]:i?hatch:store;
                const ask=dt>3&&dt<4.65,reply=dt>=4.65&&dt<6.3,line=i?(reply?L1:''):(ask?L0:'');
                const sip=(dt+i*3.75)%6<2.25;
                draw(i,{x:p.x,y:p.y},'lunch',line||sip?'':'bread',line?'talk':sip?'sip':'tend',line);
            }
            return;
        }
        const before=u<rest,start=before?a:restEnd,end=before?rest:off;
        const whole=end-start,elapsed=u-start;
        // Begin and finish at the supplier except at lunch, when the courier
        // walks to the counter. Divide the shift into complete return trips.
        const cycles=max(0,F((whole-journey-3)/(2*journey+9.25))),each=(whole-journey)/(cycles||1);
        const endStop=before&&elapsed>=whole-journey||!before&&elapsed<journey;
        let receiving=false,say='',resting=false,load=false;
        if(endStop){
            travel(1,supply,before?elapsed-whole+journey:elapsed,journey,!before,before?'meal':'collect','');
        }else if(cycles){
            const t=mod(elapsed-(before?0:journey),each),stay=4.7;
            if(t<journey){
                travel(1,supply,t,journey,false,'carry',item);
            }else if(t<journey+stay){
                const v=t-journey;
                occasion=day*1440+R(u-v);elapsedMeet=v;
                receiving=true;
                say=v<1.6?Q0:'';
                const reply=v>1.65&&v<3.3?Q1:'';
                load=v>=2;
                draw(1,hatch,'unload',!load?item:v>=3.4?'post':'',reply?'talk':v<1.5?'tend':'reach',reply,v);
            }else if(t<2*journey+stay){
                travel(1,supply,t-journey-stay,journey,true,'receipt','post');
            }else{
                const p=supply.vertices[0],holding=t>each-1;
                draw(1,{x:p.x,y:p.y,dir:holding?walk(supply,0).dir:DIR.up},'collect',holding?item:'',holding?'carry':'tend');
            }
        }
        resting=!receiving&&(u+seed)%16<1.75;
        draw(0,store,receiving?'receive':'work',say||resting?'':receiving?(load?item:'ledger'):item,
            say?'talk':resting?'sip':receiving?'reach':'tend',say,load?1:0);
    }
    // IV–XIV advance story time only on player movement. Keep the street
    // moving while watching from a standstill without touching that clock.
    const clocks=new WeakMap();
    function minutes(kind,c){
        if(kind==='start')return Game.story.clock;
        if(kind!=='voyage'||quiet())return c.time;
        const t=c.t||0,last=clocks.get(c);
        if(!last||last.ch!==c.ch||t<last.t||c.time<last.time||c.time-last.time>.4||t-last.t>1){
            clocks.set(c,{ch:c.ch,t,time:c.time,local:c.time});return c.time;
        }
        if(t!==last.t||last.time!==c.time){
            const free=!(c.game||c.show||c.dialog||c.ride||c.banner||c.film||c.credits||c.shade);
            const passage=free?max(0,t-last.t)*.5:0;
            last.local=max(c.time,last.local+passage);last.time=c.time;last.t=t;
        }
        return last.local;
    }
    function people(kind,c){
        if(noStreet(kind,c))return [];
        const now=minutes(kind,c),key=kind==='start'?Game.map:c,id=code(kind,c);
        const saved=frames.get(key);
        if(saved&&saved.now===now&&saved.id===id)return saved.out;
        const out=[];
        for(const p of plan(kind,c))shift(p,now,out);
        frames.set(key,{now,id,out});
        return out;
    }
    const ink='#211731',rim='#f2bf74',paper='#ffedbd',wood='#924b2b',glaze='#92d7da';
    function bundle(a,x,y,item,phase){
        const hop=R(sin(phase*3));
        if(item==='lamp'){
            a.r(x-4,y-9,9,11,ink).r(x-3,y-8,7,9,'#b46b2c').r(x-2,y-7,5,6,'#fc9945').vl(x,y-5+hop,4,paper)
              .hl(x-3,y-10,7,rim).hl(x-1,y-11,3,ink).hl(x-3,y,7,rim);
        }else if(item==='linen'){
            for(let i=0;i<3;i++)a.r(x-7,y-i*3-3,15,5,ink).r(x-6,y-i*3-2,13,3,['#d45c42','#5089ab',glaze][i]).hl(x-5,y-i*3-2,8,paper);
            a.vl(x+2,y-8,10,wood);
        }else if(item==='post'||item==='print'||item==='ledger'){
            a.r(x-6,y-8,13,10,ink).r(x-5,y-7,11,8,paper).hl(x-4,y-5,7,wood).hl(x-4,y-3,5,wood)
                .r(x+1,y-3,3,3,'#b5383f').hl(x+2,y-3,2,rim);
        }else if(item==='coil'){
            for(let i=0;i<3;i++)a.ell(x,y-1-i*3,7,3,ink).ell(x,y-1-i*3,6,2,rim).hl(x-4,y-i*3,8,wood);
            a.ell(x,y-7,3,1,wood).line(x+4,y-8,x+7+hop,y+1,wood);
        }else{
            a.r(x-9,y-6,19,8,ink).r(x-8,y-5,17,6,wood).hl(x-8,y-5,17,rim).hl(x-6,y-2,12,'#582c31');
            for(const j of [-7,6])a.r(x+j,y-5,2,6,rim);
            if(item==='case'||item==='tools'){
                a.hl(x-7,y-7,15,ink).r(x-3,y-10,7,4,ink).hl(x-1,y-9,3,rim).r(x-1,y-5,3,3,paper);
            }else if(item==='fish'){
                a.ell(x-1,y-7,6,2,'#31526c').hl(x-6,y-8,9,glaze).hl(x-1+hop,y-8,4,paper).px(x-5,y-7,ink)
                  .poly([[x+2,y-7],[x+7,y-10],[x+7,y-5]],'#489793');
            }else for(let i=-1;i<=1;i++){
                const u=x+i*5,v=y-7+(i?0:-2),color=item==='bread'?'#cd8143':item==='fruit'?['#e49033','#cf5237','#f5b043'][i+1]:'#5d974c';
                a.ell(u,v,3,2,ink).ell(u,v,2,2,color).hl(u-1,v-1,2,paper);
                if(item==='fruit')a.hl(u,v-3,2,'#53874d');
            }
        }
    }
    function counter(g,a,x,y,q,t){
        if(typeof PerformanceArt!=='undefined')return PerformanceArt.station(g,x,y,q);
        const {job,sign}=q,side=x+sign*11;
        a.ell(side,y,13,3,'#2117315a').r(side-9,y-10,19,11,ink).r(side-8,y-9,17,8,'#b26437')
          .hl(side-8,y-5,17,wood).vl(side-7,y-9,8,rim).vl(side+6,y-9,8,rim).hl(side-10,y-10,21,paper);
        if(job==='tea'){
            a.ell(side,y-15,6,6,ink).ell(side,y-15,5,5,'#df8052').hl(side-3,y-18,6,rim)
             .vl(side+2,y-16,4,paper).r(side-1,y-21,3,2,rim).line(side+3,y-14,side+7,y-18,rim);
            for(let i=0;i<3;i++)a.hl(side+6+R(sin(t*2+i)),y-18-R((4*t+i*4)%12),2,'#fff6d999');
        }else if(job==='lamps'){
            bundle(a,side,y-12,'lamp',t);
            a.ell(side,y-17,10,10,'#ffc85d28').ell(side,y-17,6,6,'#ffac543c');
        }else if(['letters','maps','ink'].includes(job)){
            for(let i=0;i<3;i++)a.r(side-6+i,y-13-i*2,13,3,ink).hl(side-5+i,y-12-i*2,11,paper);
            a.hl(side-4,y-18,12,glaze).vl(side+2,y-18,5,'#d96c41');
        }else bundle(a,side,y-12,table[job][2],t);
    }
    function umbrella(g,a,x,y,q,w){
        const colors=['#206781','#ac4349','#396950','#474885'],top=['#58b4c5','#e76853','#689b67','#8773bb'];
        const col=q.seed%4,u=x+2,v=y-35;
        g.save();g.globalAlpha*=clamp((w.rain-.25)*3);
        a.vl(u+5,v,20,ink).vl(u+6,v,19,paper).r(u-1,v-10,2,3,ink)
          .poly([[u-17,v+1],[u-13,v-6],[u-5,v-9],[u+6,v-9],[u+14,v-5],[u+17,v+2]],ink)
          .poly([[u-15,v],[u-12,v-5],[u-4,v-8],[u+5,v-8],[u+13,v-4],[u+16,v]],colors[col])
          .poly([[u-6,v],[u-3,v-7],[u+4,v-8],[u+6,v]],top[col]).hl(u-8,v-6,5,paper);
        for(let i=-1;i<=1;i++)a.hl(u+i*11-5,v+1,10,rim).px(u+i*11+5,v+2,ink);
        g.restore();
    }
    function draw(g,c,kind,q,x,y,hour,w){
        const me=kind==='start'?Game.player:c,p=kind==='start'?Game.time:c.t;
        const t=quiet()?0:p+q.seed*.13,delta=hypot(q.x-me.x,q.y-me.y),a=pa(g);
        const carry=q.moving&&q.state==='carry',shelter=w.sand>.45&&!q.moving&&!q.line&&q.state==='work';
        const speaking=!q.moving&&typeof StreetMemory!=='undefined'&&StreetMemory.speaks(c,q);
        const gesture=speaking?'talk':shelter?'shield':q.moving?carry?'carry':'walk':q.pose;
        const dir=speaking?LivingWorld.face(me.x-q.x,me.y-q.y):q.dir;
        const frame=quiet()?0:q.moving?F(q.cycle)%12:gesture==='talk'?1+F(t*5)%6:F(t*4)%12;
        const glance=!speaking&&delta<66&&!q.line&&!q.moving&&q.state==='work'&&t%6.1<1.4?LivingWorld.face(me.x-q.x,me.y-q.y):-1;
        const face=VoyageLife.make(q.seed);
        const sprite=GizaArt.preview(face,dir,gesture,frame,!quiet()&&t%4.6<.125,glance,quiet()?0:LivingWorld.wind(face.look,t));
        g.save();
        // Never cover a player, a witness, or a person giving a prompt.
        let alpha=.23+.77*clamp((delta-9)/15);
        if(kind==='start')for(const other of Game.map.people){
            if(!other.gone&&abs(q.x-other.x)<25&&abs(q.y-other.y)<25)
                alpha=min(alpha,.16+.84*clamp((hypot(q.x-other.x,q.y-other.y)-8)/14));
        }
        if(q.alpha!=null)alpha*=q.alpha;
        g.globalAlpha*=alpha;
        if(q.state==='lunch'){g.save();g.translate(x,y);g.scale(1,.87);g.translate(-x,-y);}
        DepthFX.cast(g,sprite,x,y,22,36,hour);
        if(q.state==='lunch')g.restore();
        a.ell(x,y,9,3,'#2416326a');
        const work=q.state==='work'||q.state==='receive';
        const performed=!shelter&&typeof PerformanceArt!=='undefined'&&
            PerformanceArt.perform(g,c,x,y,q,face,speaking?dir:glance,t,bundle,table[q.job][2]);
        if(performed){
            if(w.rain>.25&&q.state!=='unload'&&delta>21)umbrella(g,a,x,y,q,w);
            g.restore();return;
        }
        if(work)counter(g,a,x,y,q,t);
        if(w.dark&&q.prop==='lamp')a.ell(x,y-14,24,18,'#ffbe5c20').ell(x,y-14,16,11,'#ffc76c36');
        const loaded=carry&&typeof PerformanceArt!=='undefined';
        if(q.prop&&dir===DIR.up){
            if(!loaded||!PerformanceArt.cargo(g,a,x,y,q,t,bundle))bundle(a,x+6,y-9,q.prop,t);
        }
        g.drawImage(sprite,x-22,y-36);
        if(!speaking&&q.state==='unload'){
            // A carrier slides the package towards the desk. Once it has
            // changed hands, the signed slip travels back in the other direction.
            const receipt=q.stage>=3.1;
            if(q.stage<2.34||receipt){
                const k=quiet()?(receipt?0:1):clamp(receipt?(4.13-q.stage)/1.03:(q.stage-1.34));
                const f=k*k*(3-2*k),dx=R(9+(q.reach-20)*f);
                bundle(a,x-q.sign*dx,y-9-R(f*4+sin(f*Math.PI)*3),receipt?'post':table[q.job][2],t);
            }
        }else if(!speaking&&!shelter&&q.prop&&dir!==DIR.up){
            if(work){
                if(['tools','print','ledger','post','coil'].includes(q.prop))LivingWorld.hand(a,x,y,q.prop,t,dir);
                else if(q.pose==='tend'&&frame<7)a.hl(x+q.sign*10,y-20-R(sin(frame*.5)*2),3,paper);
            }else if(q.state==='lunch')LivingWorld.hand(a,x,y,q.prop,t,dir);
            else if(!loaded||!PerformanceArt.cargo(g,a,x,y,q,t,bundle)){
                const offset=dir===DIR.down?0:dir===DIR.left?-9:9;
                bundle(a,x+offset,y-8-(q.moving?R(sin(q.cycle)) :0),q.prop,t);
            }
        }
        if(w.rain>.25&&q.state!=='unload'&&!carry&&delta>21)umbrella(g,a,x,y,q,w);
        g.restore();
    }
    // Use each renderer's own depth order. The opening's queue is a list of
    // entities. Cairo sorts in screen coordinates, the two others in world space.
    function layer(g,kind,c,cx,cy,queue){
        if(noStreet(kind,c))return;
        const hour=kind==='start'?Game.hour:c.time/60%24;
        let weather;
        function queueAt(p,fn){
            const u=R(p.x-cx),v=R(p.y-cy);
            if(u< -32||v< -10||u>Game.VW+32||v>Game.VH+55)return;
            const x=kind==='alex'?R(p.x):u,y=kind==='alex'?R(p.y):v;
            const paint=()=>fn(x,y);
            if(kind==='start')queue.push({x:p.x,y:p.y,sortY:p.y,custom:paint});
            else queue.push([kind==='cairo'?v:p.y,paint]);
        }
        for(const q of people(kind,c)){
            // Goods stay put while both workers go for their meal.
            if(q.desk&&(q.moving||q.state==='lunch'))queueAt(q.desk,(x,y)=>{
                const p=kind==='start'?Game.player:c;
                g.save();g.globalAlpha*=.24+.76*clamp((hypot(p.x-q.desk.x,p.y-q.desk.y)-12)/17);
                counter(g,pa(g),x,y,q,quiet()?0:kind==='start'?Game.time:c.t);
                g.restore();
            });
            queueAt(q,(x,y)=>{
                if(!weather)weather=typeof Passage==='undefined'?{}:Passage.sky(c);
                draw(g,c,kind,q,x,y,hour,weather);
            });
        }
    }
    // A single, low-key exchange when standing close. The remark never opens
    // a conversation or spends a minute of story time.
    function scene(g,kind,c,cx,cy){
        if(typeof StreetMemory!=='undefined'&&StreetMemory.addressed(c))return;
        if(noStreet(kind,c)||quiet()||!Game.set.names||!Game.set.notices)return;
        const start=kind==='start',me=start?Game.player:c;
        if(start?(Dlg.active||Game.target||Game.arrivalRais||Game.fade||Mini.cur||Menu.open||Game.player.anim||Game.hintT<2):
           (c.dialog||c.near||c.show||c.trip||c.game||c.ride||c.watch||c.notice>0||c.speed||c.film||c.banner||c.credits||c.low))return;
        if(start&&Game.map.doors.some(d=>abs(me.x-d.x-d.w/2)<40&&me.y>d.y&&me.y<d.y+d.h+34))return;
        let pick=null;
        for(const q of people(kind,c)){
            const dx=me.x-q.x,dy=me.y-q.y,d=hypot(dx,dy),x=R(q.x-cx),y=R(q.y-cy)-59;
            if(d>133||d<20||x<16||x>Game.VW-16||y<58||y>Game.VH-74)continue;
            const memory=typeof StreetMemory==='undefined'?'':StreetMemory.line(kind,c,q);
            const text=memory||q.line||(typeof PerformanceArt!=='undefined'&&PerformanceArt.banter(c,q));
            if(!text||pick&&((pick.memory&&!memory)||(!!pick.memory===!!memory&&pick.d<d)))continue;
            pick={x,y,d,text,memory};
        }
        if(!pick)return;
        const {x,y,text}=pick,a=pa(g),width=min(Txt.width(text)+16,Game.VW-20,283);
        const left=R(max(10,min(Game.VW-width-10,x-width/2))),end=max(left+6,min(left+width-6,x));
        a.r(left,y,width,18,'#101c2eed').hl(left+2,y,width-4,'#cb985e')
          .poly([[end-4,y+18],[end+4,y+18],[end,y+22]],ink);
        GizaArrival.label(g,text,left+width/2,y+3,paper,'center',width-12);
    }
    return {people,scene,layer,plan};
})();
