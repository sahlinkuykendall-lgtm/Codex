// Chapter III • Streets, public transit and the same walkable surface for routing and collision.
const AlexCity=(()=>{
    const {hypot,abs,floor,round,min,max}=Math;
    const districts=['Qaitbay','Eastern Harbour','Corniche','Shatby','Kom el-Shoqafa','Serapeum','Misr Station','Raml'];
    const places=[
        ['fort','Qaitbay Citadel','Harbour watch','Pharos model','The missing blocks below the little tower have been inked onto a tracing of the seabed.'],
        ['yacht','Theodora pier','Deck watch','Stores ledger','Every delivery has a signature. Every return is signed with the same rubber stamp.'],
        ['launch','Launch office','Dina','Ferry dispatch','The duplicate is clearer than the top sheet. The pencil broke halfway through the time. 17.40, west landing.'],
        ['boat','Dive shed','Captain Yannis','Copper helmet','Y. Kouris, in white paint. Two generations have put the same name there.'],
        ['hotel','Hotel Azur','Night porter','Key rack','An iron key with a blue paper flag. SEA VIEW, it says. Somebody has added STAND ON CHAIR.'],
        ['survey','Marine survey','Dr. Hoda Nasr','Harbour survey','A tiny boat stitched in black thread repairs a tear in the chart.'],
        ['books','Bibliotheca','Manuscripts desk','Greek index','One column lists the plays. Another, on a shorter leaf, lists the cost of getting them out.'],
        ['cafe','Café Thalassa','Café owner','Tawla board','There are two scores on the back. One is in pencil. The other has been carved into the wood.'],
        ['catacombs','Kom el-Shoqafa','Gallery keeper','Funerary jar','A jackal in armour watches a procession. In the folds of his cloak, a chisel mark repeats.'],
        ['market','Fish market','Sabri','Brass scales','A coil of blue line is tied to the pan for weights. Someone has made an adjustment.'],
        ['pillar','Pompey’s Pillar','Gallery guide','Cipher stone','Water along the base. A single reed growing out of it. The disk of the sun at the tip.'],
        ['mosque','Nabi Daniel','Caretaker','Pasted maps','A pencilled question about the Soma. Every generation has redrawn the street above it.'],
        ['train','Misr Station','Station clerk','A linen trunk','A torn label for Cairo. Beneath it, in a child’s careful handwriting, a request that the cat be let out first.'],
        ['depot','Tram depot','Conductor','Wheel flange','The outer edge has worn almost flat. A whole city, measured out in steel.'],
        ['poet','Cavafy House','Curator','Writing desk','The ink has gone dry down one side of the bottle. The floor tilts very gently towards the sea.'],
        ['bus','Delta minibuses','Driver','Ticket rolls','Tanis. The driver has written the stops on the back so passengers can wake each other.']
    ].map(([id,name,who,exhibit,detail],i)=>({id,name,who,exhibit,detail,x:400+i%8*800,y:i<8?618:1528,d:i>>1}));
    const stops=districts.map((name,d)=>({name,x:800+d%4*1600,y:d<4?729:1639,d,id:'tram'+d}));
    const place=id=>places.find(p=>p.id===id)||stops.find(p=>p.id===id);
    const district=(x,y)=>min(3,max(0,floor(x/1600)))+(y>=1140?4:0);
    const nearest=c=>stops.reduce((a,b)=>hypot(a.x-c.x,a.y-c.y)<hypot(b.x-c.x,b.y-c.y)?a:b);
    const boxes=places.map(p=>[p.x-150,p.y-125,300,125]);
    let buckets,grid;
    function blocks(x,y,arr){
        for(const [a,b,w,h] of arr)if(x>a-6&&x<a+w+6&&y>b-3&&y<b+h+3)return true;
        return false;
    }
    function solid(c,x,y){
        if(c.room)return x<25||x>455||y<105||y>265||hypot(x-240,y-146)<16||blocks(x,y,AlexRooms.blocks(c.room));
        if(x<14||x>6386||y<245||y>1926)return true;
        if(!buckets){
            buckets=Array.from({length:100},()=>[]);
            for(const rect of boxes.concat(AlexStreets.blocks)){
                for(let i=max(0,floor((rect[0]-8)/64));i<=min(99,floor((rect[0]+rect[2]+8)/64));i++)buckets[i].push(rect);
            }
        }
        return blocks(x,y,buckets[floor(x/64)]);
    }
    // Flood from each new pin only once. The guide can turn a corner if the player
    // misses a turn or approaches a landmark from the back.
    const W=800,H=244,N=W*H;
    const node=(x,y)=>round(y/8)*W+round(x/8);
    function guide(c){
        const p=c.target(),end=node(p.x,p.y+(p.waypoint||p.id.startsWith('tram')?0:32));
        if(!grid){
            const floorMap=new Uint8Array(N);
            for(let i=0;i<N;i++)floorMap[i]=+!solid({},i%W*8,floor(i/W)*8);
            grid={floorMap,route:new Int32Array(N),queue:new Int32Array(N)};
        }
        const {route,queue,floorMap}=grid;
        if(grid.goal!==end){
            grid.goal=end;route.fill(0);
            let n=1;queue[0]=route[end]=end;
            for(let i=0;i<n;i++){
                const u=queue[i];
                for(const v of [u-1,u+1,u-W,u+W])if(floorMap[v]&&!route[v]){route[v]=u;queue[n++]=v;}
            }
        }
        let k=node(c.x,c.y);
        if(!route[k])k=[k-1,k+1,k-W,k+W,k-W-1,k+W+1,k-W+1,k+W-1].find(i=>route[i]);
        const trail=[];
        if(k)for(let i=1;i<=44&&k!==end;i++){
            k=route[k];if(i%3===0||k===end)trail.push([k%W*8,floor(k/W)*8]);
        }
        return {trail,reachable:!!k};
    }
    function nearby(c){
        if(c.room){
            const p=place(c.room);
            if(hypot(c.x-240,c.y-146)<55)return {kind:'host',label:p.who};
            if(hypot(c.x-85,c.y-177)<52)return {kind:'inspect',label:p.exhibit};
            if(hypot(c.x-396,c.y-177)<51)return {kind:'water',label:'Bread and water'};
            if(abs(c.x-240)<48&&c.y>=237)return {kind:'out',label:'Outside'};
            return null;
        }
        for(const p of places)if(abs(c.x-p.x)<42&&c.y>p.y&&c.y<=p.y+58)return {kind:'door',p,label:p.name};
        for(const p of stops)if(hypot(c.x-p.x,c.y-p.y)<61)return {kind:'tram',p,label:'Board the tram'};
        if(hypot(c.x-2000,c.y-264)<56)return {kind:'quay',label:'Ferry window'};
        return AlexQuarters.near(c);
    }
    return {places,place,stops,nearest,districts,district,solid,nearby,guide,quay:{id:'quay',name:'Ferry window',x:2000,y:264,d:1,waypoint:true}};
})();
