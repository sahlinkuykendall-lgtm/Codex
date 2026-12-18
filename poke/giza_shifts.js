// The duty slate is in the world, just east of the workers' fire. What
// the crew does and what the slate says use exactly the same story clock.
// No actor coordinates go into saves. Resting or changing a posting sends
// each person on foot to the first station of the new round.
const GizaShifts = (() => {
    const {round,floor,sin}=Math;
    const roster=[
        [20*60+30,'Roll call','roll','Younes checks the radio. Hassan collects the pay envelopes.'],
        [21*60+15,'First sitting','supper','Saber serves the fire crew. Adel keeps a plate for the late shift.'],
        [22*60,'First watch','work','Hana numbers the finds. Younes runs messages from the radio.'],
        [23*60+45,'Handover','change','Return tools to the fire. Sign the new watch in with Hassan.'],
        [24*60+15,'Second watch','night','Farouk takes the checkpoint. Hamid checks the rail joint.'],
        [25*60+30,'Late sitting','supper','The second shift eats. Take the last hot tray to the pump.'],
        [26*60,'Packing','pack','Hana wraps the finds. The foreman checks the packing list.'],
        [28*60,'First light','dawn','Draw water, feed the horses and count the tools back in.']
    ];
    function current(){
        const minutes=(Story.s.clock+720)%1440+720; // noon to the following noon
        for(let i=roster.length-1;i>=0;i--)if(minutes>=roster[i][0])return roster[i];
        return roster[0];
    }

    const ink='#201c33',hide='#73422f',copper='#b96734',gold='#ffbd58',mint='#70e3c3',ivory='#fff0ba',red='#ff8055';
    function board(a,t){
        const f=Story.s.flags,paid=c1aHelped(),hold=f.payroll==='delayed',review=f.payroll==='confront_pending';
        const col=paid?mint:hold?red:gold;
        a.ell(2,1,39,4,'#38183960');
        for(const x of [-29,26])a.r(x,-41,5,42,ink).r(x+1,-37,2,37,copper).r(x+1,-7,3,6,hide).hl(x,-4,5,ink);
        a.r(-33,-41,67,33,ink).r(-32,-40,65,31,hide).r(-31,-39,63,29,copper).r(-30,-38,61,27,ink)
         .r(-29,-37,59,25,'#19363f').hl(-29,-37,59,'#528475')
         .hl(-35,-42,71,ink).r(-34,-44,69,3,ink).hl(-33,-43,67,ivory).hl(-33,-42,67,copper)
         .r(-33,-11,67,3,ink).hl(-32,-11,65,gold).hl(-9,-12,6,mint).hl(-1,-12,7,ivory);
        const time=clockStr(current()[0]);
        Txt.draw(a.g,time,-5,-36,{align:'center',col:ivory});
        for(let i=0;i<4;i++)a.r(-26+12*i,-22,10,8,ink).r(-25+12*i,-21,8,6,i?col:ivory).hl(-24+12*i,-19,6,hide);
        if(paid) for(let i=0;i<4;i++)a.line(-24+i*12,-18,-22+i*12,-16,ink).line(-22+i*12,-16,-20+i*12,-20,ink);
        // A pinned paper with a moving corner, and an oil lamp for the watch.
        const b=round(sin(t*3));
        a.r(15,-36,14,16,ink).r(16,-35,12,14,ivory).px(21,-35,red).hl(18,-31,8,copper).hl(18,-29,5,hide).hl(18,-27,7,hide)
         .hl(16+b,-22,11,gold).hl(16+b,-23,11,ivory).vl(30,-41,12,ink).r(29,-36,10,3,ink).r(30,-33,8,9,ink)
         .r(31,-33,6,7,gold).r(32,-32,4,5,ivory).hl(32,-31,2,'#fff').hl(29,-25,10,ink);
        if(review)a.vl(-27,-22,8,red);
    }
    function marker(a,t){
        const h=round(sin(t*2));
        a.ell(1,0,8,2,'#29172c66').r(-2,-25,5,25,ink).r(-1,-24,2,23,copper).r(-5,-4,11,3,ink)
         .hl(-5,-4,10,gold).hl(-4,-1,8,hide).r(-7,-20,15,6,ink).hl(-6,-19,11,ivory).hl(-6,-16,12,copper)
         .line(-3,-21,-1,-23,gold).line(-1,-23,1,-21,gold)
         .r(-6,-34,13,13,ink).r(-5,-33,11,10,'#168877').r(-4,-33,9,9,mint).r(-3,-32,7,7,'#eaffdf')
         .hl(-7,-35,15,ink).hl(-5,-36,11,gold).hl(-3,-37,7,ink).hl(-7,-23,15,ink).hl(-4,-22,9,copper)
         .vl(1,-32,8,ink).px(-2,-32,'#fff').hl(-7,-35,14,mint).hl(-2,-38,4,ink)
         .line(2,-17,10,-15+h,ink).line(3,-16,9,-14+h,mint);
    }
    function rest(a,t){
        a.ell(0,0,42,4,'#32294166');
        for(const x of [-33,30])a.r(x,-45,4,45,ink).vl(x+1,-43,42,gold).vl(x+2,-44,39,copper);
        a.poly([[-40,-44],[1,-56],[40,-44],[40,-33],[-40,-33]],ink)
         .poly([[-38,-43],[1,-54],[38,-43],[38,-34],[-38,-34]],'#26717a')
         .line(-38,-43,1,-54,ivory).line(1,-54,38,-43,mint).hl(-38,-41,77,mint).hl(-37,-36,75,ivory);
        for(let j=-35;j<38;j+=10)a.ell(j,-34,5,3,ink).ell(j,-35,4,3,j%20===5||j%20===-15?ivory:'#4caf9a');
        a.r(-29,-14,58,14,ink).r(-28,-13,56,11,hide).r(-28,-13,56,4,copper).hl(-28,-13,56,ivory)
         .r(-11,-13,22,11,'#166763').hl(-11,-12,22,mint).hl(-11,-4,22,ivory).hl(-27,-8,15,copper).hl(12,-8,15,copper);
        for(let x=-7;x<=7;x+=7)a.ell(x,-8,2,2,ivory).px(x,-8,copper);
        for(const x of [-23,-15]){
            a.r(x,-24,6,12,ink).r(x+1,-23,4,9,'#5da5cf').hl(x+1,-23,3,ivory).r(x+2,-26,3,3,ink)
             .vl(x+1,-21,3,'#c5efff').hl(x+1,-16,4,mint);
        }
        a.ell(17,-15,9,3,ink).r(10,-22,15,8,ink).r(11,-21,13,7,'#587086').hl(11,-15,13,'#a3bad6')
         .ell(17,-22,9,2,ivory).ell(17,-22,7,1,copper).r(14,-24,6,2,gold);
        for(let i=0;i<3;i++){
            const age=floor((t*5+3*i)%8);
            a.vl(12+i*4+round(sin(age)), -24-age,2,'#fff1bcaa');
        }
        for(let i=0;i<3;i++)a.ell(-6+5*i,-15,4,2,ink).ell(-6+5*i,-16,3,2,gold).hl(-8+5*i,-17,5,ivory);
    }

    // The slate and service tent use only their rear posts for collision.
    // Keep the road clear. Lamp markers are soft, like other path lamps.
    function prop(m,id,label,x,y,w,d,W,H,draw,light){
        const [c]=mk(W,H);
        const e=World.addEnt(m,{id,label,x:x-w/2,y:y-d,w,d,sortY:y,spr:{c,ox:(w-W)/2,oy:d-H+4},light,
            custom(g,cx,cy){
                g.save();g.translate(round(x-cx),round(y-cy));
                draw(pa(g),Game.set.motion?0:Game.time);g.restore();
            }});
        return e;
    }
    function prepare(m){
        const slate=prop(m,'shift_slate','Shift board',702,958,64,7,84,54,board,{x:33,y:-30,r:48,c:'#ffc56b',flicker:true});
        slate.script='shift_slate';
        World.addSolid(m,slate.x,slate.y,64,7,slate);
        const markers=[1068,930,813,684].map((y,i)=>prop(m,'shift_light_'+i,null,GizaRoad.east(2376),y,10,4,30,44,marker,
            {x:0,y:-27,r:75,c:'#76ffe3',flicker:true}));
        const tent=prop(m,'shift_rest','Crew canteen',GizaRoad.east(2185),868,70,12,90,64,rest,
            {x:0,y:-32,r:69,c:'#ffca79',flicker:true});
        tent.script='shift_rest';
        World.addSolid(m,tent.x,tent.y,70,12,tent);
        const look={skin:3,head:'bandana',headCol:CLOTH.sand,top:CLOTH.nile,legs:CLOTH.ochre,face:'tache'};
        const hand=World.addEnt(m,{id:'shift_porter',label:'Canteen porter',script:'shift_rest',x:GizaRoad.east(2130),y:873,
            w:0,d:0,sortY:873,ghost:true,person:{sheet:personSheet(look),dir:DIR.right,frame:0}});
        m.people.push(hand);
        m.shift={tent,markers,hand};
        sync(m);
    }
    function sync(m){
        if(!m?.shift)return;
        const {tent,markers,hand}=m.shift, order=c1aHelped()?sflag('shift_post'):null;
        for(const e of markers)e.gone=order!=='lamps';
        if(tent.gone!==(order!=='rest')){
            tent.gone=hand.gone=order!=='rest';
            World.setSolid(m,tent,!tent.gone);
        }
    }

    function post(value){
        if(!c1aHelped()||sflag('ch1_complete')||!Game.map.outdoor||Game.map!==Game.maps.ch1)return;
        sflag('shift_post',value);sync(Game.map);
        const note=value==='lamps'?'The crew marked the east road to Trench A with green oil lamps. They’ll burn through a power cut.':
            'The crew set up a canteen south of Lindqvist’s trailer. The porter has water and a covered dish.';
        storyNote('The night roster',note+' I can change the posting at the board by the fire.');
        storyNotice(value==='lamps'?'Green lamps lit along Trench A.':'Canteen open south of the trailer.');
    }
    function status(){
        const f=Story.s.flags,paid=c1aHelped(),row=current(),next=roster[roster.indexOf(row)+1];
        const job=f.shift_post==='rest'?'Porter on canteen duty south of the trailer.':f.shift_post==='lamps'?'Green lamps on the Trench A road.':'One porter free for a posting.';
        const note=paid?(f.payroll==='confronted'?'Peter signed for all forty. ':'Forty envelopes collected. ')+job:
            f.payroll==='delayed'?'Someone has put a red line through the list of volunteers for Trench A. “After payday.”':
            f.payroll==='confront_pending'?'“Waiting for Dr. Lindqvist.” A chalk hand points east.':
            'Eleven marks beside each name. A clipped note reads “Pay the men before asking for volunteers.”';
        return clockStr(row[0])+'   '+row[1]+(next?'     /     Next at '+clockStr(next[0]):'')+'\n'+row[3]+'\n\n'+note;
    }
    scene('shift_slate',{speaker:'System',text:status,get choices(){
        const list=[];
        if(c1aHelped()&&!sflag('ch1_complete')){
            if(sflag('shift_post')!=='lamps')list.push({text:'Send the porter to light the Trench A road.',onSelect:()=>post('lamps')});
            if(sflag('shift_post')!=='rest')list.push({text:'Send the porter to run a canteen by the trailer.',onSelect:()=>post('rest')});
        }
        list.push({text:'Read the notes in the margin.',nextScene:'shift_margin'},{text:'Put the chalk down.'});
        return list;
    }});
    scene('shift_margin',{speaker:'System',text:()=>{
        const f=Story.s.flags;
        const rail=f.hamid==='fixed'?'Pin replaced. Hamid has the skips running again.':'Rail crew waiting on a coupling pin. Ask Uncle Hamid.';
        const food=f.hamid_fee==='crew'?'Supper paid for the whole shift. Thank you, Doctor.':
            f.night_truce==='reported'?'Sign for every bowl. No exceptions.':f.night_truce==='shared'?'Half for the pump, half for the porter. Save the doctor a place.':'Keep two plates back for the late sitting.';
        return rail+'\n'+food+'\n\nIn another hand, a rule for the relief crew. “Count the men when you take over. Count them again before the bus leaves.”';
    },choices:[{text:'Turn the slate over.',nextScene:'shift_slate'},{text:'Leave.'}]});
    scene('shift_rest',{speaker:'Canteen porter',text:()=>sflag('shift_plate')?
        '“I’ve still got water, Doctor. Help yourself.”':
        'The porter lifts the lid of an enamel pot. “Dalia said you’d forget to eat if we let you. Lentils and rice, and the onions are in the little tin.”',
        get choices(){
            const c=[];
            if(c1aHelped()&&sflag('shift_post')==='rest'){
                if(!sflag('shift_plate'))c.push({text:'Take a bowl and a glass of water.',onSelect:()=>{
                    if(sflag('shift_plate'))return;
                    sflag('shift_plate',true);eat(50);drink(35,'Lentils and cool water.');
                }});
                c.push({text:'Drink some cool water.',onSelect:()=>drink(35,'Cool water.')});
            }
            c.push({text:'Thank the porter.'});return c;
        }});
    // The low tray sits just beyond the rug. A shared meal has two bowls,
    // a reported dispute leaves a sign-in sheet. No new solid or prompt.
    function fire(vis,x,y,t,serving){
        const f=Story.s.flags;
        vis.push({x,y,sortY:y,custom(g,cx,cy){
            g.save();g.translate(round(x-cx),round(y-cy));
            const a=pa(g);
            a.ell(2,1,25,3,'#31162666').r(-22,-6,45,6,ink).r(-20,-5,41,4,hide)
             .r(-22,-8,45,4,ink).hl(-21,-7,43,gold).hl(-21,-6,43,copper);
            if(f.night_truce==='reported'){
                a.r(-18,-15,15,10,ink).r(-17,-14,13,9,ivory).hl(-15,-12,8,hide).hl(-15,-10,6,hide)
                 .line(-9,-8,-1,-16,ink).line(-8,-8,0,-16,red);
            }else if(c1aHelped()){
                a.r(-19,-14,15,9,ink).r(-18,-13,13,7,ivory).hl(-18,-8,13,copper)
                 .hl(-16,-11,9,'#318889').r(-13,-13,3,7,'#6bb795').px(-12,-10,mint);
            }else{
                a.poly([[-20,-11],[-16,-6],[-9,-6],[-5,-11]],ink)
                 .poly([[-19,-11],[-16,-7],[-9,-7],[-6,-11]],ivory)
                 .poly([[-16,-11],[-11,-16],[-9,-11]],ivory).hl(-16,-10,8,gold);
            }
            const split=f.night_truce==='shared';
            for(const u of split?[2,14]:[8]){
                const r=split?5:8;
                a.ell(u,-8,r,3,ink).ell(u,-9,r-1,3,mint).hl(u-r+1,-10,2*r-1,ivory);
                if(serving||split||!f.night_truce){
                    a.ell(u,-11,r-2,2,'#af452a').hl(u-r+3,-12,2*r-5,gold).px(u,-11,'#76c15b');
                    if(serving&&!Game.set.motion)a.vl(u+round(sin(t*4)),-14-floor((t*6+u)%6),3,'#fff7daab');
                }
            }
            g.restore();
        }});
    }
    return {prepare,sync,current,fire};
})();
