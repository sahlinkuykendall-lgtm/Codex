// Public street encounters. A door and the people outside it share a taxi
// destination, but only a deliberate button press starts a conversation.
const CairoCorners=(()=>{
    const {abs,hypot,sin,round}=Math;
    const stories=[
        ['gallery','hotel','The boy with two hoops',-1,-1],
        ['samira','garage','Winner stays on',1,-1],
        ['printers','train','The last ramp',1,-1],
        ['masons','workshop','Blue swallow',-1,1],
        ['dock','hospital','The last crossing',1,-1],
        ['museum','lab','Hands in the garden',-1,1],
        ['roof','gate','Fig goes home',1,-1],
        ['church','stalls','The binding song',-1,1]
    ];
    const spots=[],byId=new Map();
    stories.forEach(([start,end,title,one,two])=>{
        for(const id of [start,end]){
            const p=CairoAtlas.places.find(o=>o.id===id),side=id===start?one:two;
            const x=p.x+side*(['hotel','printers','stalls'].includes(id)?94:118);
            const o={id,start,end,title,x,y:p.y+25,side,district:p.district,
                route:{id:'walk-'+id,x,y:p.y+25,name:p.name,street:true}};
            spots.push(o);byId.set(id,o);
        }
    });
    const script=o=>['zamalek','shubra','river','downtown'].includes(o.district)?CairoWest:CairoEast;
    const stage=(c,o)=>c.f['street_'+o.start];
    const pending=(c,o)=>String(stage(c,o)||'').startsWith('+');
    function active(c,id){
        const o=byId.get(id);
        return !!(o&&c.f.stage!=='arrival'&&script(o).active(c,id));
    }
    function fresh(c,o){
        return o.id===o.start?!stage(c,o):pending(c,o);
    }
    function visible(c,id){
        const o=byId.get(id);
        return !!(o&&fresh(c,o)&&active(c,id)&&(id===o.end||c.f.ch2_view||c.f.street_map==='wall'||c.visited['corner_'+id]));
    }
    function nearby(c){
        for(const o of spots){
            if(abs(c.x-o.x)>45||hypot(c.x-o.x,c.y-o.y)>45||!active(c,o.id))continue;
            return {kind:'corner',id:o.id,label:script(o).label(c,o.id)};
        }
        return CairoInk.nearby(c);
    }
    function use(c,id){
        if(!active(c,id))return;
        const o=byId.get(id);
        if(c.streetPin===id){c.streetPin=null;c.pin=null;}
        c.visited['corner_'+id]=true;
        c.streetVisit={o,old:stage(c,o)};
        script(o).use(c,id);
    }
    // Called only on leaving dialogue, never halfway through a decision.
    function settle(c){
        const visit=c.streetVisit;
        if(!visit)return;
        const {o,old}=visit;
        c.streetVisit=null;
        const state=stage(c,o);
        if(!state||state===old)return;
        if(pending(c,o)){
            c.toast('J   Casebook    •    T   Follow this lead');
        }else CairoInk.hint(c,o.start,state);
    }
    function target(c){
        const id=c.streetPin;
        return id&&id===c.pin&&active(c,id)?byId.get(id).route:null;
    }
    function pages(c){
        return c.notes.map(note=>{
            const o=spots.find(o=>o.id===o.start&&o.title===note.title&&pending(c,o));
            if(o&&active(c,o.end))return {...note,track:o.end,street:true};
            return CairoInk.page(c,note);
        });
    }
    function follow(c,page){
        c.pin=page.track;c.taxiPin=null;c.streetPin=page.street?page.track:null;c.show=null;
        c.toast((page.street?'Outside   •   ':'Map pin   •   ')+c.place(page.track).name);
        Sfx.move();
    }
    function bubble(g,x,y,t,bright){
        const a=pa(g),ink='#162039',fill=bright?'#ffda80':'#9cf9dc';
        y-=Game.set.motion?0:round(sin(t*2));
        a.r(x-7,y-5,15,10,ink).r(x-8,y-4,17,8,ink).r(x-5,y+5,5,2,ink).r(x-5,y+7,2,1,ink)
            .r(x-6,y-4,13,8,fill).r(x-7,y-3,15,6,fill).hl(x-4,y-4,9,'#fff3be').hl(x-4,y+4,3,fill).px(x-4,y+5,fill);
        for(const u of [-4,0,4])a.r(x+u-1,y-1,2,2,ink);
    }
    function layers(g,c,cx,cy,hour,list,car,actor,cast){
        for(const o of spots){
            const x=o.x-cx,y=o.y-cy;
            if(x< -50||x>Game.VW+50||y< -10||y>Game.VH+70)continue;
            list.push([y,()=>{
                g.save();
                CairoNeighbors.draw(g,c,o.id,x,y,hour,actor,cast);
                g.restore();
                if(!car&&active(c,o.id)&&(fresh(c,o)||c.streetPin===o.id))
                    bubble(g,x,y-51,c.t,c.streetPin===o.id);
            }]);
        }
        CairoInk.layers(g,c,cx,cy,hour,list,car);
    }
    // Pedestrians skirt outdoor worktables on the way along the pavement.
    function skirt(c,x,y){
        let lift=0;
        for(const p of spots){
            const dx=abs(x-p.x);
            if(dx<72&&abs(y-p.y)<23)lift=Math.max(lift,Math.min(1,(72-dx)/30)*(p.y+25-y));
        }
        for(const m of CairoInk.marks){
            const dx=abs(x-m.x);
            if(dx<72&&abs(y-m.y)<23&&CairoInk.version(c,m))
                lift=Math.max(lift,Math.min(1,(72-dx)/30)*(m.y+25-y));
        }
        return round(lift);
    }
    return {spots,stories,active,nearby,use,settle,pages,target,visible,follow,layers,skirt};
})();
