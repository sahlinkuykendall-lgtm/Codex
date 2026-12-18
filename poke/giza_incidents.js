// One piece of cargo on tonight's run. No timers to restart on entering the
// map, no callbacks after a rest. The story clock puts the trolley, the
// transfer and the disposal of the passenger copies in their proper places.
const GizaIncidents = (() => {
    const {min,max,round,sin,floor,hypot}=Math;
    const ink='#251e36', planks='#895038', trim='#d28246', gold='#ffbc58',
        white='#fff2cb', sea='#174886', blue='#2c9ad6', ice='#8ae8f5',
        flame='#fa6238', shade='#28183872';
    const locations=[
        {key:'rail',x:824,y:1464,from:clockAt(20,50),to:clockAt(21,50),label:'Slipping case'},
        {key:'fare',x:GizaRoad.booth(1440),y:1625,from:clockAt(22,10),to:clockAt(23,35),label:'Southbound luggage'},
        {key:'fire',x:623,y:1041,from:clockAt(0,50),to:clockAt(2,20),label:'Ticket copies'},
        {key:'ash',x:623,y:1041,from:clockAt(2,20),to:Infinity,label:'Cold embers'}
    ];
    const flag=k=>sflag('incident_'+k);
    const helped=()=>['rope','lift'].includes(flag('rail'));
    const clear=()=>flag('fare')==='item';
    const glass=()=>sflag('memory_tale')==='glass'||sflag('memory_correction');
    const clock=()=>Story.s.clock;
    let camp,nahla,kamel,prop,site,phase;
    function prepare(m) {
        camp=m;site=null;
        function actor(id,label,look){
            LOOKS[id]=look;CAST[id]=id;
            const e=World.addEnt(m,{x:0,y:0,w:0,d:0,id,script:'incident_freight',label,ghost:true,gone:true,
                person:{sheet:personSheet(look),dir:DIR.right,frame:0}});
            m.people.push(e);
            return e;
        }
        nahla=actor('incident_nahla','Nahla',{skin:4,top:CLOTH.malachite,topKind:'jacket',legs:CLOTH.navy,head:'hijab',headCol:CLOTH.ochre,face:'glasses'});
        kamel=actor('incident_kamel','Kamel',{skin:6,top:CLOTH.sand,topKind:'tunic',legs:CLOTH.indigo,head:'cap',headCol:CLOTH.red,face:'tache'});
        const [c]=mk(112,78);
        prop=World.addEnt(m,{id:'incident_load',x:0,y:0,w:0,d:0,script:'incident_freight',gone:true,
            spr:{c,ox:-56,oy:-66,noShadow:true},light:{x:0,y:-14,r:77,c:'#ffce73'},
            custom(g,cx,cy){
                g.save();g.translate(round(prop.x-cx),round(prop.y-cy));
                const t=Game.set.motion?0:Game.time;
                if(site.key==='rail'||site.key==='fare')trolley(g,t);
                else brazier(pa(g),t);
                g.restore();
            }});
    }
    function sync(){
        const now=clock(), at=!sflag('ch1_complete')&&locations.find(s=>now>=s.from&&now<s.to);
        if(site!==at){
            site=at;prop.gone=!site;nahla.gone=!site||site.key==='ash';kamel.gone=!site||site.key!=='fare';
            if(!site)return;
            nahla.called=kamel.called=null;
            prop.label=site.label;
        }
        if(!site)return;
        const {key,x,y,from,to}=site,fire=key==='fire',ash=key==='ash',rail=key==='rail';
        // A short run-in and run-out. Coordinates are recomputed on a clock
        // jump, so even loading mid-delivery never leaves a duplicate case.
        const start=max(0,1-(now-from)/1.6),end=max(0,1-(to-now)/1.6);
        const push=(rail||key==='fare')&&!Game.set.motion;
        const offset=push?round(102*(end*end-start*start)):0;
        phase=push&&(start>0||end>0)?'rolling':'still';
        prop.x=x+offset;prop.y=prop.sortY=y;
        prop.light.r=ash?28:fire?82:74;
        prop.light.c=ash?'#f8b75b':fire?'#ff8d37':'#ffce73';
        if(ash)return;
        const walking=phase==='rolling',t=Game.set.motion?0:Game.time;
        const m=floor(t*3)%9;
        function place(actor,dx,dy,dir,action,pose){
            actor.x=prop.x+dx;actor.y=actor.sortY=y+dy;
            Object.assign(actor.person,{dir,action,pose});
        }
        place(nahla,fire?-18:-32,-1,DIR.right,walking?'walk':rail&&!helped()?'kneel':key==='fare'&&m<5?'talk':'look',
            walking?floor(Math.abs(offset)/4)%12:1+round((sin(t*3)+1)));
        if(key==='fare')place(kamel,30,-1,walking?DIR.right:DIR.left,walking?'walk':m<5?'look':'talk',
            walking?floor(Math.abs(offset)/4)%12:1+round((sin(t*4)+1)));
    }
    function enter(m){if(m===camp)sync();}
    function step(){enter(Game.map);}

    function trolley(g,t){
        const a=pa(g),rails=site.key==='rail',loose=rails&&!helped(),wheel=phase==='rolling'?prop.x/6:0;
        a.ell(-1,0,26,5,shade).r(-21,-12,40,5,ink).hl(-20,-11,38,gold).hl(-19,-10,37,planks)
         .line(-26,-16,-20,-10,ink).hl(-30,-16,5,ink).hl(-30,-17,5,trim);
        for(const x of [-13,12]){
            a.ell(x,-5,6,6,ink).ell(x,-5,4,4,trim).ell(x,-5,3,3,planks);
            const u=round(3*sin(wheel)),v=round(3*Math.cos(wheel));
            a.line(x-u,-5-v,x+u,-5+v,gold).px(x,-5,white);
        }
        // Distinctive double brass clasps, painted stripe and fracture mark
        // on one corner of the same blue instrument case at both encounters.
        g.save();g.translate(loose?5:0,-11);
        if(loose)g.rotate(.22+.035*sin(t*3));
        a.r(-16,-18,32,18,ink).r(-15,-17,30,15,sea).r(-14,-16,28,11,blue)
         .hl(-14,-16,27,ice).hl(-15,-12,30,ink).hl(-15,-11,30,sea)
         .r(-4,-20,9,3,ink).hl(-3,-19,7,gold).r(-1,-17,3,15,white)
         .line(10,-7,13,-3,ice).px(11,-5,sea);
        for(const x of [-11,8])a.r(x,-17,4,15,ink).r(x+1,-16,2,13,trim).r(x,-12,4,4,gold).hl(x+1,-11,2,white);
        if(flag('rail')==='rope')a.line(-14,-16,14,-3,white).line(14,-16,-14,-3,gold);
        if(!rails||flag('rail')==='tag'){
            const yy=-11+round(sin(t*2));
            a.r(3,yy,8,10,ink).r(4,yy+1,6,8,white).hl(5,yy+3,4,flame).hl(5,yy+5,3,planks);
            if(clear())a.hl(5,yy+7,4,sea);
        }
        g.restore();
        a.r(-23,-23,8,11,ink).r(-22,-21,6,7,gold).r(-21,-20,4,5,white).hl(-22,-24,6,planks);
        if(!rails){
            const dx=round(sin(t*3));
            a.r(18+dx,-19,9,12,ink).r(19+dx,-18,7,10,white).hl(20+dx,-16,5,planks)
             .hl(20+dx,-14,4,planks).hl(20+dx,-11,5,clear()?sea:flame);
        }
    }
    function brazier(a,t){
        const cold=site.key==='ash';
        a.ell(0,1,18,4,shade).r(-9,-8,3,9,ink).r(6,-8,3,9,ink)
         .poly([[-13,-13],[13,-13],[8,-4],[-8,-4]],ink)
         .poly([[-11,-12],[11,-12],[7,-6],[-7,-6]],planks)
         .hl(-10,-11,21,trim).hl(-7,-7,14,trim)
         .ell(0,-13,13,5,ink).ell(0,-13,11,4,cold?'#746576':flame);
        if(cold){
            for(let n=-8;n<=8;n+=4)a.hl(n,-14+round(sin(n)),3,'#302837');
            if(!flag('fire'))a.r(3,-17,5,5,white).hl(4,-15,4,blue);
        }else{
            for(let n=-2;n<=2;n++){
                const x=n*4,h=round(10+6*sin(5*t+n*8)),dx=round(3*sin(t*6+n));
                a.poly([[x-4,-13],[x+dx,-15-h],[x+4,-13]],flame)
                 .poly([[x-3,-13],[x+dx,-12-h],[x+2,-13]],gold).ell(x,-13,2,2,white);
                const u=(t*1.4+n*.21+4)%1;
                a.px(x+round(u*5),round(-23-14*u),u<.45?white:gold);
            }
            if(!flag('fire')){
                const k=(t*.46)%1,x=round(-14+14*k),y=round(-17-10*sin(k*Math.PI)+6*k);
                a.r(x,y,6,5,white).hl(x+1,y+1,4,blue);
            }
        }
        a.r(15,-6,14,6,planks).hl(15,-6,14,gold);
        if(!cold&&flag('fire')!=='burn')a.r(17,-10,10,4,white).hl(17,-8,10,blue);
        if(flag('fire')==='burn')a.hl(16,-7,11,ink);
    }

    const remarks={
        rail:['Nahla','Hold that strap!'],
        fare:['Kamel','Who gets the ticket, then?'],
        fire:['Nahla','One copy for the fire.']
    };
    // A line overheard in passing, only when the normal talk prompt is out
    // of range and the objective and ground-level interface are clear.
    function draw(g,m,cx,cy){
        if(m!==camp||!site||!remarks[site.key]||flag(site.key)||!Game.set.notices||
            Game.target||Dlg.active||Mini.cur||Game.fade||Detector.dig||WorldMap.open||Menu.open||
            GizaTransit.riding()||GizaWeather.storm()>.4||phase==='rolling')return;
        const [name,words]=remarks[site.key],e=name==='Kamel'?kamel:nahla;
        const d=hypot(e.x-Game.player.x,e.y-Game.player.y);
        if(d>142){e.called=null;return;}
        if(d<43||d>127)return;
        if(e.called==null)e.called=Game.time;
        if(Game.time-e.called>2.8)return;
        const x=round(e.x-cx),y=round(e.y-cy)-57,w=Txt.width(words)+12;
        if(y<55||y>Game.VH-45||x<15||x>Game.VW-15||w>Game.VW-18)return;
        const l=max(7,min(Game.VW-w-7,x-(w>>1)));
        pa(g).r(l,y,w,18,ink).hl(l+2,y,w-4,gold).poly([[x-3,y+17],[x+4,y+17],[x,y+21]],ink);
        Txt.draw(g,words,l+6,y+3,{col:white});
    }

    const leave={text:'Let them get on with it.'};
    function choose(key,id,text,reply,note){
        return {text,onSelect(){
            if(flag(key)||sflag('ch1_complete'))return;
            sflag('incident_'+key,id);
            if(key==='fare'||(key==='fire'&&id!=='burn')){
                if(!flag('example'))skillXP('investigation',8);
                sflag('incident_example',true);
            }
            if(id==='photo')skillXP('photography',6);
            if(id==='item'||id==='burn')rel('abdallah',3,true);
            storyNote({rail:'The broken strap',fare:'One ticket for a box',fire:'The duplicate'}[key],note);
            const speaker=key==='rail'||(key==='fire'&&id!=='fragment')?'Nahla':'System';
            Dlg.open(speaker,reply);
        }};
    }
    function railChoices(){
        const directions=' The blue instrument case is due at the south booth between 22:10 and 23:35.';
        const options=[choose('rail','lift','Lift it while she fixes the strap.',
            '“Got it. Meet me at the south booth at ten past ten if you want a laugh. You should hear what the drivers call this thing.”',
            'I helped Nahla get the lenses back on the cart.'+directions),
            choose('rail','tag','Check the delivery tag.',
            '“B seventeen. Lens kit. It’s under my name till Kamel takes it. South booth, ten past ten.” She catches the case on her knee.',
            'Nahla is responsible for case B17.'+directions)];
        if(GizaTrace.has('rope'))options.unshift(choose('rail','rope','Lash the case down with rope.',
            '“A proper knot! Here, take the spare tag. I’ll see you by the south booth at ten past ten.”',
            'Nahla gave me a duplicate freight tag, B17, for securing the lenses.'+directions));
        return options.concat(leave);
    }
    function fareChoices(){
        const warning=' Nahla burns the duplicates by the workers’ fire from 00:50 to 02:20.';
        const options=[choose('fare','watch','Watch Kamel write it out.',
            'He writes “Nahla” on the ticket and ties it to the handle. She stays behind. “I burn the spare copies by the workers’ fire after midnight,” she tells you.',
            'Nahla’s name went on a seat ticket for the case. She stayed at camp.'+warning)];
        if(flag('rail')||sflag('trace_copy')||glass())options.unshift(choose('fare','item',
            flag('rail')==='rope'?'Use the spare B17 tag as the passenger.':sflag('trace_copy')?'Show him the tracing. Insist on a case number.':
            glass()?'“Like an upside-down glass. Just mark the seat.”':'Ask Nahla for the case number instead.',
            '“B seventeen,” Kamel reads aloud. He crosses out Nahla’s name on both copies. “Hope it knows where to get off.” Nahla will be at the workers’ fire after midnight.',
            'Kamel issued a seat to B17. The paperwork puts no worker on the bus.'+warning));
        if(GizaTrace.has('camera'))options.push(choose('fare','photo','Photograph the ticket and its passenger.',
            'The first frame shows her name. The second shows the ticket tied to the case. “I burn the spares after midnight,” Nahla says. “You’ll be keeping those?”',
            'I have two photographs linking Nahla’s name to the blue case.'+warning));
        return options.concat(leave);
    }
    function fireChoices(){
        const options=[choose('fire','burn',clear()?'Let the duplicate burn.':'Feed the whole slip into the fire.',
            clear()?'“B seventeen. I kept hearing him call it out like a station.”':'“Thank you. Last time they took a day off my pay for going to Cairo. I’d been here all night.”',
            clear()?'The duplicate for B17 burned. The original names only the case.':'I destroyed the duplicate that would have put Nahla on a bus to Cairo.')];
        if(!clear()&&(helped()||flag('example')||sflag('trace_copy')||glass()))options.push(choose('fire','cut','Save the fare and burn the name.',
            '“Here. Tear along the fold. You can still see the number.” She gives you the lower half. The upper one curls to black.',
            'A punched seat ticket and a freight number on the same slip. Nahla’s name stayed in the fire.'));
        options.push(choose('fire','keep','Ask to keep the duplicate.',
            clear()?'“No names on it. Take it.”':'“I’ll let you have it if you write down what went on that bus.” She waits to see you put the words on paper.',
            clear()?'The duplicate names B17 as a passenger. I kept the slip.':'I have a duplicate in Nahla’s name. I wrote beside it that the blue case travelled in her place.'));
        return options.concat(leave);
    }
    function line(){
        if(!site)return 'Twin wheel marks fade into the road. The delivery has moved on.';
        switch(site.key){
            case 'rail':return flag('rail')?'“South booth, ten past ten. Kamel will take the case to Cairo.”':
                'A blue case slides off a handcart. Nahla catches the handle. Something clinks inside. “The last time a lens broke it cost me a month.”';
            case 'fare':return flag('fare')?'One ticket tied to a handle. Nahla stays here to clear the duplicates after midnight.':
                (helped()?'Nahla waves you over. ':'')+'Kamel taps the only blank on his ticket. “Passenger name?”\n\n“It’s a box of lenses.”\n\n“It gets a seat. Give me a name.”'+
                (sflag('trace_copy')?' You recognise the same little box on the slip bearing Miriam’s signature.':'');
            case 'fire':return flag('fire')?'Nahla shuts the little tin. “That’s the last of them.”':
                'Nahla feeds duplicate tickets into a brazier. She holds up a blue one. “The lenses got a seat all the way to Cairo.” '+
                (clear()?'B17 is written over a crossed-out name.':'She points at her own name. “I wonder if I enjoyed the journey.”');
            default:return flag('fire')?'The tray is empty and the coals are cold.':
                'Cold paper ash. A corner of blue paper sticks out under the grate. The wind has packed sand around the rim. It would take a shovel to lever it up.';
        }
    }
    scene('incident_freight',{speaker:()=>!site||site.key==='ash'?'System':site.key==='fare'?'Kamel':'Nahla',
        text:line,
        get choices(){
            if(!site||sflag('ch1_complete')||flag(site.key))return [];
            if(site.key==='rail')return railChoices();
            if(site.key==='fare')return fareChoices();
            if(flag('fire'))return [];
            if(site.key==='fire')return fireChoices();
            if(!GizaTrace.has('shovel'))return [];
            return [choose('fire','fragment','Lift the grate with the shovel.',
                'A corner survives. A seat number, the word “lenses” and the outline of a ticket punch. The passenger name is gone.',
                'In the ashes I found a seat ticket for a box of lenses. Tonight’s trip, four nights after Miriam left.'),{text:'Leave the tray alone.'}];
        }});
    function departure(lines){
        if(clear())lines.push('In Cairo a driver calls for passenger B17. A porter lifts a blue case off the seat.');
        else if(flag('fare')==='photo')lines.push('Two photographs put a case where the passenger list puts Nahla. Her name is still legible in the first frame.');
        else if(flag('fire')==='cut'||flag('fire')==='burn')lines.push('Nahla signs the morning sheet. No one asks her how she got back from Cairo.');
        else if(flag('example'))lines.push('A box of lenses travelled on a passenger ticket. One possible explanation for an extra fare.');
    }
    return {prepare,enter,step,draw,departure};
})();
