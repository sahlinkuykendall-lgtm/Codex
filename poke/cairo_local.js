// Chapter II • Six local addresses in each district. Keep the landmark list
// separate so story references, private invitations and older pins stay valid.
const CairoLocal=(()=>{
    const {abs,round,min,max}=Math;
    const sites=[
        // Zamalek
        [0,6,'florist','Lotus florist','Florist'],
        [2,0,'framer','Gilding studio','Frame maker'],
        [16,6,'violin','Violin repair','Luthier'],
        [19,1,'radio','Radio workshop','Radio engineer'],
        [48,0,'ceramics','Pottery studio','Potter'],
        [50,0,'tea','Garden tea room','Tea blender'],
        // Shubra
        [21,0,'oven','Bread oven','Baker'],
        [22,4,'wheels','Bicycle repair','Bike mechanic'],
        [23,5,'reels','Neighbourhood cinema','Projectionist'],
        [52,0,'buttons','Button shop','Haberdasher'],
        [54,6,'fruit','Juice bar','Juice seller'],
        [55,6,'drums','Drum workshop','Drum maker'],
        // Ramses
        [8,6,'cases','Luggage repair','Leatherworker'],
        [11,2,'canteen','Railway canteen','Cook'],
        [26,6,'watches','Station clocks','Clockmaker'],
        [56,6,'parcels','Parcel counter','Parcel clerk'],
        [57,5,'news','Newsroom','Copy editor'],
        [59,6,'stamps','Stamp dealer','Collector'],
        // City of the Dead
        [12,0,'clay','Water jar workshop','Kiln keeper'],
        [29,3,'carver','Letter cutters','Letter cutter'],
        [31,5,'school','Evening classroom','Teacher'],
        [44,0,'reed','Mat weavers','Weaver'],
        [61,6,'seeds','Courtyard nursery','Gardener'],
        [63,3,'fountain','Water house','Caretaker'],
        // Nile Corniche
        [66,0,'sails','Sail loft','Sailmaker'],
        [80,0,'nets','Net menders','Fisher'],
        [81,1,'kitchen','River kitchen','Cook'],
        [83,1,'ferry','Ferry office','Dispatcher'],
        [98,2,'oars','Oar workshop','Carpenter'],
        [112,6,'birds','Bird hide','Birder'],
        // Downtown
        [69,1,'lens','Camera shop','Camera repairer'],
        [71,5,'records','Record shop','Record seller'],
        [86,6,'lawcopy','Typing office','Typist'],
        [117,1,'sweets','Confectioner','Confectioner'],
        [118,4,'film','Darkroom','Photographer'],
        [119,6,'atlas','Map shop','Map seller'],
        // Islamic Cairo
        [88,4,'brass','Lampsmith','Lamp maker'],
        [89,4,'spice','Spice mill','Spice trader'],
        [91,6,'textile','Silk workshop','Dyer'],
        [120,0,'perfume','Perfume house','Perfumer'],
        [121,6,'inlay','Inlay studio','Woodworker'],
        [123,5,'coffee','Coffee roaster','Roaster'],
        // Coptic Cairo
        [79,8,'bindery','Bookbindery','Binder'],
        [92,4,'glass','Stained glass studio','Glazier'],
        [93,5,'candles','Candle maker','Chandler'],
        [94,5,'mosaic','Mosaic studio','Mosaic artist'],
        [124,6,'music','Choir school','Choir teacher'],
        [127,2,'paper','Paper mill','Paper maker'],
    ];
    // These are actual, already solid terrace units. The doors share the
    // building footprint. Taxis use the nearest cross street in the grid.
    const all=sites.map(([block,slot,kind,name,who],index)=>{
        const b=CairoAtlas.blocks[block],unit=CairoBlocks.objects(b)[slot];
        const {x,y,w,h}=unit;
        const curb=b.y===0?576:b.y===4032?4032:b.y+(y-b.y>288?576:0);
        return {id:'local_'+kind,kind,name,who,index,x,y,w,h,curb,district:b.district};
    });
    const byId=new Map(all.map(p=>[p.id,p]));
    const selected=(c,i=c.sel)=>c.local?all[c.col*6+i]:c.places[c.col*4+i];
    const script=p=>p.index<24?CairoLifeWest:CairoLifeEast;
    function exhibit(id){
        const p=byId.get(id);
        return p?script(p).exhibits[p.kind]:CairoExhibits[id];
    }
    function drawRoom(g,p,t,hour){
        (p.index<24?CairoRoomsWest:CairoRoomsEast).draw(g,p.kind,t,hour);
    }
    function nearby(c){
        for(const p of all)if(abs(c.x-p.x)<32&&c.y>=p.y&&c.y<p.y+49)
            return {kind:'door',label:p.name,id:p.id};
        return null;
    }
    function layers(g,c,cx,cy,hour,list,car,target){
        const a=pa(g);
        for(const p of all){
            const x=p.x-cx,y=p.y-cy;
            if(x< -115||x>Game.VW+115||y< -9||y>Game.VH+98)continue;
            list.push([y+.1,()=>{
                g.save();
                if(c.y<p.y&&c.y>p.y-p.h-6&&abs(c.x-p.x)<p.w/2+10)g.globalAlpha=.34;
                CairoStorefront.draw(g,p,x,y,Game.set.motion?0:c.t,hour,c);
                g.restore();
                if(car)return;
                const selected=p===target;
                if(selected){
                    const u=x-24;
                    a.poly([[u-6,y-59],[u+6,y-59],[u,y-51]],'#132030')
                     .poly([[u-4,y-58],[u+4,y-58],[u,y-53]],'#ffda84');
                }
                if(y>=122&&(selected||Game.set.names&&abs(c.x-p.x)<123&&c.y>p.y&&c.y<p.y+142)){
                    const w=min(Txt.width(p.name)+16,Game.VW-16),u=round(max(w/2+4,min(Game.VW-w/2-4,x)));
                    const v=max(c.watch?74:48,y-89),col=selected?'#ffdb80':'#98ebd4';
                    a.r(u-(w>>1),v,w,18,'#0b2034ed').hl(u-(w>>1)+3,v+17,w-6,col);
                    GizaArrival.label(g,p.name,u,v+2,col,'center',w-8);
                }
            }]);
        }
    }
    return {all,byId,selected,script,exhibit,drawRoom,nearby,layers};
})();
