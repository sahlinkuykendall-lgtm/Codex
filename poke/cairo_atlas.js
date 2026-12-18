// Outdoor geometry in world pixels. Shared by streets, routing, collisions and saves.
const CairoAtlas=(()=>{
    const {floor,min,max,round,abs,hypot}=Math;
    const dw=3360,dh=2304,width=dw*4,height=dh*2,left=2824,right=3896;
    const xs=[0,840,1680,2220,2760,3960,4500,5040,5880,6720,7560,8400,9240,10080,10920,11760,12600,13440];
    const ys=Array.from({length:9},(_,i)=>i*576),bridges=[1152,3456];
    const districts=['Zamalek','Shubra','Ramses','City of the Dead','Nile Corniche','Downtown','Islamic Cairo','Coptic Cairo']
        .map((name,i)=>({id:['zamalek','shubra','station','dead','river','downtown','khan','coptic'][i],name,x:i%4*dw,y:(i>>2)*dh}));
    const sites=[
        ['villa','Vasse villa','Reception'],['archive','Ministry archives','Archive clerk'],['hotel','Nile Hotel','Porter'],['gallery','Art gallery','Guide'],
        ['garage','Fahmy garage','Mechanic'],['wedding','Fahmy wedding','Samah Fahmy'],['samira','Samira’s café','Madame Samira'],['tailor','Dress shop','Tailor'],
        ['books','Azbakeya books','Mr. Wassef'],['train','Ramses Station','Station clerk'],['nabil','Law office','Nabil Shawky'],['printers','Print works','Printer'],
        ['tomb','Caretaker’s house','Caretaker'],['shrine','Keeper shrine','Key keeper'],['workshop','Restoration yard','Restorer'],['masons','Stone yard','Stone carver'],
        ['dock','Felucca landing','Boatman'],['hospital','Riverside hospital','Dr. Sherif'],['club','Rowing club','Omar Radwan'],['gardens','Riverside gardens','Photographer'],
        ['museum','Egyptian Museum','Manuscripts desk'],['police','Abdeen HQ','Duty officer'],['lab','Conservation lab','Hana Mostafa'],['bank','Exchange','Teller'],
        ['roof','Umm Hassan’s roof','Umm Hassan'],['cafe','Café El-Fishawy','Tea seller'],['gebali','Gebali house','Courtyard'],['gate','Bab Zuweila','Minaret keeper'],
        ['library','St. Mercurius','Father Bishoy'],['church','Hanging Church','Organist'],['synagogue','Ben Ezra','Librarian'],['stalls','Book market','Bookseller']
    ];
    const places=sites.map(([id,name,who],i)=>{
        const d=districts[i>>2],off=([[1100,2490],[870,2260]][(i>>2)%4]||[1100,2260])[i%2];
        return {id,name,who,x:d.x+off,y:d.y+(i&2?1728:576)-110,district:d.id};
    });
    const districtAt=(x,y)=>districts[min(1,max(0,floor(y/dh)))*4+min(3,max(0,floor(x/dw)))];
    const stops=districts.map(d=>({id:'taxi-'+d.id,name:'Taxi rank',taxi:true,x:d.x+1776,y:d.y+1220,district:d.id}));
    const blocks=[];
    for(let j=0;j<8;j++)for(let k=0;k<xs.length-1;k++){
        if(xs[k]===2760)continue;
        const x=xs[k],y=ys[j],w=xs[k+1]-x,h=576,i=blocks.length;
        const place=places.find(p=>p.x>=x&&p.x<x+w&&p.y>=y&&p.y<y+h)||null;
        blocks.push({x,y,w,h,i,id:'block'+i,district:districtAt(x,y).id,place});
    }
    // The walking guide and collision resolver use the same rectangles.
    // Bucket into 96px squares so walking never scans an entire district.
    const boxes=[],grid=[],stride=width/96;
    function add(x,y,w,h){
        const rect=[x,y,w,h];boxes.push(rect);
        for(let j=floor(y/96);j<=floor((y+h)/96);j++)for(let k=floor(x/96);k<=floor((x+w)/96);k++)
            { const n=j*stride+k; if(!grid[n])grid[n]=[]; grid[n].push(rect); }
    }
    function obstacles(){
        if(boxes.length)return boxes;
        let bank=0;
        for(const v of bridges){add(left,bank,right-left+1,v-54-bank);bank=v+55;}
        add(left,bank,right-left+1,height-bank);
        for(const p of places)add(p.x-114,p.y-104,228,105);
        for(const p of stops)add(p.x-36,p.y-21,72,22);
        for(const b of blocks)for(const r of CairoBlocks.solids(b))add(...r);
        return boxes;
    }
    function solid(x,y){
        if(!(x>=10&&x<width-10&&y>=18&&y<height-10))return true;
        if(!boxes.length)obstacles();
        const cell=grid[floor(y/96)*stride+floor(x/96)];
        if(!cell)return false;
        for(let i=0;i<cell.length;i++){
            const b=cell[i];
            if(x>=b[0]&&x<b[0]+b[2]&&y>=b[1]&&y<b[1]+b[3])return true;
        }
        return false;
    }
    // P0.80 did not have a city layout number. Keep rooms untouched. Restore
    // an old doorway or taxi exactly, otherwise use the corresponding block.
    function migrate(c){
        if(c.layout===81)return;
        c.layout=81;
        if(c.room)return;
        const col=min(3,max(0,floor(c.x/960))),row=min(1,max(0,floor(c.y/704)));
        const i=row*4+col,d=districts[i],u=c.x-col*960,v=c.y-row*704;
        const oldX=[[196,616],[340,740]][col]||[243,717];
        for(let k=0;k<4;k++){
            const dx=u-oldX[k%2],dy=v-(k>=2?570:240);
            if(abs(dx)<56&&dy>=0&&dy<75){
                c.go(places[4*i+k].id);return;
            }
        }
        const x=d.x+round(u*dw/960),y=d.y+round(v*dh/704);
        const station=stops[i];
        if(hypot(u-480,v-380)<80){c.x=station.x;c.y=station.y+20;return;}
        if(!solid(x,y)){c.x=x;c.y=y;return;}
        // A former square may now be inside a wall or in the river.
        const xSafe=col===0?min(left-64,x):col===1?max(right+64,x):x;
        c.x=min(d.x+dw-24,max(d.x+24,xSafe));
        c.y=d.y+(v<180?576:v>523?1728:1152)-70;
        if(solid(c.x,c.y)){c.x=station.x;c.y=station.y+20;}
    }
    return {width,height,dw,dh,left,right,xs,ys,bridges,districts,places,districtAt,stops,blocks,obstacles,solid,migrate};
})();
