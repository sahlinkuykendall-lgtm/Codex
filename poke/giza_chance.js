// The night school. A different pair of people are at work each game.
// Names, numbers and who got the records travel with the departure save.
// No countdown, compulsory scene, map pin or missing-quest entry.
const GizaChance = (() => {
    const {round,abs,sin,floor,hypot}=Math;
    const ink='#211d36',nut='#824237',gold='#ffbc52',pearl='#ffefcc',blue='#3cbcb6',slate='#4c7583',red='#da513b';
    const contacts=['camera','ink','type'];
    const visitors=[
        ['camera','Sawsan',1480,1310,{skin:4,top:CLOTH.coral,topKind:'jacket',legs:CLOTH.navy,head:'hijab',headCol:CLOTH.malachite,face:'glasses'},'Hold that print by the edges.'],
        ['ink','Halim',414,638,{skin:6,robe:CLOTH.faience,head:'skullcap',headCol:CLOTH.linen,face:'beard'},'It still smells of ink.'],
        ['type','Madiha',1020,1712,{skin:3,robe:CLOTH.date,head:'hijab',headCol:CLOTH.sand},'One letter short.'],
        ['mail','Wagdy',GizaRoad.tomb(1490),1910,{skin:5,top:CLOTH.lagoon,topKind:'jacket',legs:CLOTH.brown,head:'cap',headCol:CLOTH.ochre,face:'tache'},'Last post for Cairo.']
    ];
    const known=k=>sflag('school_'+k);
    const signed=()=>contacts.filter(k=>known(k)==='trust').length;
    const copies=()=>contacts.filter(k=>known(k)==='copy').length;
    // Higher trust or an investigator with independent corroboration can
    // arrange a pickup even on a night when the courier planned to stay home.
    const invited=()=>signed()>=2||(signed()>=1&&sflag('case_count')>=2);
    const due=()=>Story.s.clock>=clockAt(0,15);
    let cast=[],camp;
    function drawLot(){
        const f=Story.s.flags;
        if(!contacts.includes(f.school_away))f.school_away=contacts[floor(Math.random()*contacts.length)];
        if(typeof f.school_extra!=='boolean')f.school_extra=Math.random()<.2;
    }
    function sync(){
        const f=Story.s.flags;
        const mail=due()&&(f.school_extra||invited()||f.school_note);
        for(const {id,who,prop} of cast){
            const absent=!!f.ch1_complete||(id==='mail'?!mail:f.school_away===id);
            who.gone=prop.gone=absent;
        }
    }
    function enter(m) {
        if(m!==camp)return;
        drawLot();sync();
    }
    function step() {
        if(Game.map!==camp||sflag('ch1_complete'))return;
        if(!sflag('school_note')&&!known('mail')&&invited()){
            sflag('school_note',true);
            storyMessage('Night school',due()?'Wagdy has a yellow cap and a canvas bag. He’s at the bend on Tomb Road, west of the shrine.':'We found a courier for the school. After 00:15 look for a yellow cap on Tomb Road, west of the shrine.');
        }
        sync();
    }
    function prepare(m){
        camp=m;cast=[];
        for(const [id,label,x,y,outfit,line] of visitors){
            const key='school_'+id;
            LOOKS[key]={...outfit,shoe:'#4c2a32'};CAST[key]=key;
            const who=World.addEnt(m,{x,y,w:0,d:0,sortY:y,script:key,label,id:key,ghost:true,gone:true,
                person:{sheet:personSheet(LOOKS[key]),dir:DIR.down,frame:0,action:'carry'},
                light:{x:18,y:-10,r:45,c:'#ffd282'}});
            m.people.push(who);
            const [c]=mk(88,64);
            const prop=World.addEnt(m,{x,y,w:0,d:0,sortY:y+1,gone:true,spr:{c,ox:-40,oy:-59,noShadow:true},
                custom(g,cx,cy){
                    g.save();g.translate(x-cx,y-cy);
                    work(pa(g),id,Game.set.motion?0:Game.time);
                    g.restore();
                }});
            cast.push({id,who,prop,line});
        }
    }
    function work(a,id,t){
        const done=known(id),beat=round(sin(t*3)*1.7);
        a.ell(24,1,18,4,'#261b3455');
        if(id==='camera'){
            for(const x of [12,21,30]) a.line(21,-20,x,1,ink).line(22,-20,x+1,0,gold).hl(x-1,1,4,ink);
            a.r(11,-32,20,13,ink).r(12,-31,18,10,nut).r(16,-35,9,4,ink)
             .r(23,-29,11,7,ink).r(25,-28,7,5,slate).vl(32,-28,5,blue).hl(12,-31,11,gold);
            for(let u=14;u<23;u+=3)a.vl(u,-30,9,ink);
            if(!done)a.r(18,-21,8,7+beat,pearl).r(19,-20,6,4+beat,slate);
            else a.r(12,-31,14,12,'#762a44').hl(13,-31,12,red);
        }else if(id==='ink'){
            a.ell(23,-3,17,6,ink).ell(23,-5,16,6,nut).ell(23,-7,15,5,gold).ell(23,-7,14,4,slate)
             .hl(14+beat,-7,12,blue).hl(29-beat,-6,5,pearl);
            if(!done)a.r(18,-14+beat,10,8,pearl).hl(20,-12+beat,6,ink).hl(20,-10+beat,4,ink);
            else a.r(33,-13,7,12,pearl).hl(33,-9,7,red);
        }else if(id==='type'){
            a.r(11,-15,30,16,ink).r(12,-14,28,12,nut).hl(13,-14,26,gold)
             .r(14,-20,22,11,ink).r(15,-19,20,7,slate).r(18,-26,17,10,pearl).hl(21,-23,9,ink);
            for(let i=0;i<6;i++)a.hl(15+3*i,-13,2,pearl);
            a.r(14,-18,22,2,ink).hl(21+(done?0:beat),-16,6,red);
        }else{
            a.r(12,-15,22,15,ink).r(13,-14,20,12,nut).r(14,-11,18,2,gold)
             .r(19,-18,9,4,ink).r(21,-17,5,2,gold).r(21,-10,4,5,ink).px(22,-8,gold);
            if(!done)a.r(11,-23+beat,15,10,pearl).line(11,-23+beat,18,-18+beat,nut).line(18,-18+beat,25,-23+beat,nut);
        }
        a.r(33,-9,6,10,ink).r(34,-7,4,6,gold).r(35,-7,2,5,pearl);
    }
    // One line on approach. Never cover the objective, talk prompts or map.
    function caption(g,cx,cy) {
        if(Game.map!==camp||!Game.set.notices||Dlg.active||Game.fade||Menu.open||WorldMap.open||Mini.cur||
            Detector.dig||GizaTransit.riding()||Game.target||GizaWeather.storm()>.45)return;
        const p=Game.player;
        for(const {who,id,line} of cast){
            if(who.gone||known(id))continue;
            const d=hypot(p.x-who.x,p.y-who.y);
            if(d>139){who.spokeAt=null;continue;}
            if(d>116||d<31)continue;
            if(who.spokeAt==null)who.spokeAt=Game.time;
            if(Game.time-who.spokeAt>3.5)continue;
            const x=round(who.x-cx),y=round(who.y-cy)-56,w=Txt.width(line)+13;
            if(y<56||y>Game.VH-42||w>Game.VW-14)continue;
            const l=Math.max(6,Math.min(Game.VW-w-6,x-(w>>1)));
            const a=pa(g);
            a.r(l,y,w,18,ink).hl(l+2,y,w-4,gold).poly([[x-3,y+17],[x+4,y+17],[x,y+22]],ink);
            Txt.draw(g,line,l+6,y+3,{col:pearl});
            return;
        }
    }
    function save(id,option,text,item,desc){
        if(known(id)||sflag('ch1_complete'))return;
        sflag('school_'+id,option);
        storyNote(['Last exposure','The ink bath','The last letter','First post'][visitors.findIndex(v=>v[0]===id)],text);
        if(item)pocket(item);
        if(option==='trust')rel('abdallah',3,true);
        if(option==='copy'){skillXP('investigation',6);storyNotice('Evidence added. J opens the casebook.');}
        Dlg.open('System',desc||text);
    }
    function contact(id,opening,trust,copy){
        const label=visitors.find(v=>v[0]===id)[1];
        for(const [,,item,desc] of [trust,copy])if(item)ITEM_INFO[item]={desc:desc};
        scene('school_'+id,{speaker:label,
            text:()=>known(id)?(known(id)==='trust'?trust:copy)[4]:opening,
            get choices(){
                if(known(id))return [];
                return [trust,copy].map((a,i)=>({text:a[0],onSelect:()=>save(id,i?'copy':'trust',a[1],a[2],a[3])})).concat({text:'Leave it for now.'});
            }});
    }
    contact('camera','“I teach the night crew to read. Tonight we were going to take a class picture.” Sawsan pulls a photograph from the camera. “Those men behind us are checking badges. Can you crop them out before I put this up?”',
        ['Trim the edge and hand the print back.','A class of nine under the fossil awning. Sawsan can put the picture up without showing a single badge.',null,
         'She clips the picture above her students’ work. “Look at that. He wrote his own name on the first try.”','“The first word most of them ask for is overtime.”'],
        ['Keep the border as evidence.','Two men were writing down badge numbers during class. I kept the strip of film. Sawsan took down the class list.','Contact strip',
         'A sliver of film shows two men copying badge numbers under the fossil awning. Sawsan quietly takes down the class list.','“I need to tell them who has the picture.”']);
    contact('ink','Halim eases two wet sheets apart in an enamel dish. “Attendance on one side. Overtime on the other. They used the same carbon paper.” He holds out a dry sleeve. “Which side do we save?”',
        ['Save the writing exercises.','Halim salvaged the class exercises. A porter has written “I was here” across the last page.',null,
         'Halim lays the page on a warm stone. A line comes clear in a porter’s careful script. “I was here.”','“A week ago he could only sign with his thumb.”'],
        ['Lift a copy of the overtime column.','A fresh carbon leaves nine lines of overtime in the sleeve. The handwriting on the reverse bleeds away.','Wet carbon',
         'The transfer leaves nine overtime entries on the sleeve. The handwriting on the reverse bleeds away.','“I can give them clean paper. That’s all I can give them.”']);
    contact('type','Madiha tries the same key three times. “The last letter of our petition. A teacher, a room and light for the night shift.” She offers you the pen. “Should I put down the pupils’ names or just mine?”',
        ['Let Madiha sign for the class.','Madiha signed the night school petition herself. The names of the students stayed in her pocket.',null,
         'One signature, in purple ink. She folds the list of pupils and slips it into her pocket.','“When I learned to write I signed everything. Even my shoes.”'],
        ['Ask for signatures from willing pupils.','Four students volunteered to sign for the school. Their work numbers match the unpaid shift.','Petition copy',
         'Four students sign for the extra lessons and give you a copy bearing their work numbers.','“Some of them went back to put Doctor in front of my name.”']);
    scene('school_mail',{speaker:'Wagdy',
        text:()=>known('mail')?'The bag is buckled. Wagdy is counting stamps.':invited()?
            '“The night school sent me.” Wagdy has room in his bag for one flat envelope. “The teachers have a petition for the education office. You can enclose a note if you like.”':
            '“Last post for Cairo. Write it now or carry it yourself.” He puts an envelope and a pencil on the wall.',
        get choices(){
            if(known('mail'))return [];
            const c=[];
            if(invited())c.push({text:'Sponsor the lessons. Keep the names private.',onSelect:()=>save('mail','school','Wagdy carried a request for evening lessons to Cairo. I signed as acting director. No names left the camp.')});
            if(copies()>0||sflag('case_count')>=2)c.push({text:'Mail a second copy of my notes to myself.',onSelect:()=>save('mail','record','A sealed copy of my notes is on its way to Cairo. Wagdy gave me the registered mail stub.','Postal receipt')});
            if(hasItem('Rubbing of five spirals'))c.push({text:'Send the fossil print to the class.',onSelect:()=>save('mail','spirals','The class will use copies of the five spirals for their first science lesson. The original stays in my journal.')});
            c.push({text:'Write a postcard to the night crew.',onSelect:()=>save('mail','card','“You taught me more in one night than I learned in school.” A postcard for the crew, to come back with a Cairo postmark.')});
            c.push({text:'I need a minute.'});return c;
        }});
    ITEM_INFO['Postal receipt']={desc:'Registered post to Cairo. A second copy of the record is out of camp.'};
    function departure(lines){
        const line={
            school:'A photograph reaches you from Giza. A new blackboard, and nine people writing the date.',
            record:'There is a knock at your door in Cairo. The duplicate arrived before you did.',
            spirals:'The first page of the school’s new exercise book carries your drawing of five stone shells.',
            card:'At roll call, the Rais reads out the postcard twice.'
        }[known('mail')];
        if(line)lines.push(line);
        else if(signed()===2)lines.push('The night class meets by the fossil lamps. The attendance sheet stays blank.');
        else if(copies()===2)lines.push('Two school records travel with you. The teachers have moved tomorrow’s lesson off site.');
    }
    return {prepare,enter,step,caption,departure};
})();
