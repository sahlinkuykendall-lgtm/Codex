// The digging equipment, camp blocks and people retain their old scale.
// Distances between districts are measured in whole 32-pixel survey tiles.
const GizaRoad=(()=>{
    const tiles=115,offset=tiles*32;
    const east=x=>x+offset,booth=x=>x+44*32,tomb=x=>x+83*32;
    const layout=69;

    // A save records the outdoor doorstep, even for a player indoors.
    // Relocate the old footprints first, then use Game.load's walkability
    // check. The enclosed dig and film store are still on the west side.
    function oldX(x,y){
        if(y>=1792 && y<2076 && x>=1424 && x<1840)return tomb(x);
        if(y>=1470 && y<=1712 && x>=1250 && x<1580)return booth(x);
        if(x>=(y<608?2048:1952))return east(x);
        return x;
    }
    function migrate(data) {
        if(data.gizaLayout>=layout)return;
        data.x=oldX(data.x,data.y);
        const f=data.story?.flags,horse=f?.mare_post,stone=f?.night_stone;
        if(Array.isArray(horse))horse[0]=oldX(...horse);
        if(stone){
            stone.x=oldX(stone.x,stone.y);
            stone.fromX=oldX(stone.fromX,stone.fromY);
        }
        data.gizaLayout=layout;
    }

    const edge='#202038',wood='#654042',light='#ffd278',steel='#b7d8c7',ivory='#fff1c6';
    function prop(m,x,y,c,lamp){
        const w=c.width,h=c.height;
        World.addEnt(m,{x,y,w:0,d:0,sortY:y,noLook:true,
            spr:{c,ox:-(w>>1),oy:3-h,noShadow:true},
            light:lamp?{x:0,y:-h+10,r:lamp,c:'#ffd391'}:null});
    }
    // Enamel fingers beside the real junctions. Do not put a sign or its
    // interaction target in a traffic lane or on the footpath.
    function directions(m,x,y,entries){
        const w=Math.max(...entries.map(([s])=>Txt.width(s)))+29,h=29+18*entries.length;
        const [c,g]=mk(w,h),a=pa(g),mid=w>>1;
        a.ell(mid,h-3,19,3,'#38263e5c').r(mid-3,6,7,h-8,edge).r(mid-1,7,3,h-10,wood)
            .hl(mid-1,h-12,3,light).r(mid-7,h-6,15,4,edge).hl(mid-5,h-6,11,steel);
        entries.forEach(([text,dir],i)=>{
            const ty=7+18*i, left=dir==='left',arrow=left?9:w-10;
            a.r(0,ty,w,18,edge).r(2,ty+2,w-4,14,i?'#7c4335':'#125966')
                .hl(2,ty+1,w-4,i?light:steel).px(left?w-5:4,ty+8,light);
            const z=ty+9,s=left?-1:1;
            if(dir==='down'||dir==='up'){
                const dy=dir==='down'?1:-1;
                a.vl(arrow,z-4,9,light).line(arrow-4,z,arrow,z+4*dy,light).line(arrow+4,z,arrow,z+4*dy,light);
            }else a.hl(arrow-4,z,9,light).line(arrow,z-4,arrow+4*s,z,light).line(arrow,z+4,arrow+4*s,z,light);
            Txt.draw(g,text,left?18:9,ty+3,{col:ivory});
        });
        a.r(mid-8,1,17,6,edge).hl(mid-6,2,13,steel).r(mid-5,5,11,2,light);
        prop(m,x,y,c,64);
    }
    function prepare(m){
        directions(m,2028,1171,[['CAMP','left'],['TRENCH A','right']]);
        directions(m,2600,1167,[['TRENCH A','right'],['SOUTH POST','down']]);
        directions(m,4140,1167,[['TRENCH A','right'],['TOMB','down']]);
        directions(m,5650,1167,[['SITE','up'],['CAMP','left']]);
        directions(m,1576,1616,[['CAMP','left'],['SOUTH POST','right']]);
        directions(m,2912,1618,[['CAMP','left'],['MINISTRY','right']]);
        directions(m,4315,1616,[['MINISTRY','right'],['TOMB','down']]);
        directions(m,5666,1616,[['TRENCH A','up'],['CAMP','left']]);
        // Short amber beacons, well below eye level. Vary the bank so
        // the next pool of light is visible on both sides of a crossing.
        const [c,g]=mk(22,30),a=pa(g);
        a.ell(11,27,11,2,'#38263e5c').r(6,24,11,4,edge).hl(7,24,8,light)
            .r(8,7,7,18,edge).r(10,9,3,14,wood).hl(10,16,3,ivory).hl(10,17,3,light)
            .r(6,4,11,9,edge).r(8,4,7,7,'#ff9845').r(9,4,5,5,'#fff7c6')
            .hl(7,2,9,edge).hl(5,3,13,edge).hl(6,3,10,steel);
        for(const x of [2220,2828,3070,3510,3930,4590,4800,5220,5460])prop(m,x,1170,c,61);
        for(const x of [2325,2602,3295,3660,3930,4510,4785,5200,5430])prop(m,x,1265,c,58);
        for(const x of [1950,2240,3060,3460,3790,4620,4940,5310])prop(m,x,1618,c,60);
        for(const x of [1780,2100,2340,2940,3250,3650,3990,4470,4740,5240,5500])prop(m,x,1710,c,60);
    }
    return {tiles,offset,east,booth,tomb,layout,migrate,prepare};
})();
