// The final night at Giza. Extra evidence changes who meets you at the
// road. The four offers and their paired final decisions remain intact.
const GizaDeparture=(()=>{
    const {round,min,max,floor,sin,PI,ceil}=Math;
    const {halo,label,tarmac,Cairo}=GizaArrival;
    const ink='#0b1126',paper='#ffefca',gold='#fac477',mint='#79e6d1';
    const F=()=>Story.s.flags;
    const cover=()=>GizaMemory.cover();
    const meet=f=>f.trace_copy&&(f.trace_print||f.memory_correction||f.incident_example||f.archive_solved);
    function choices(c){
        const f=F();
        if(f.archive_solved)c[0]={text:'Take the old cistern passage to the quarry road.',nextScene:'c1a_exit_quiet'};
        if(f.bluff_detained)c[1]={text:'Call the Ministry. Ask Amira to meet the escort.',nextScene:'c1a_exit_legal'};
        if(f.night_blackout||f.bluff_left>0)c[2]={text:'Go to meet the car. Challenge the driver about the fare.',nextScene:'c1a_exit_deal'};
        if(meet(f)&&!f.road_call)c.push({text:'Hold the car. Try the number on the gate copy.',nextScene:'road_exchange'});
        return c;
    }
    const reply=f=>({
        cargo:'“A parcel? Bring me a weight. I can find the day’s freight by the kilo.”',
        proxy:'“Someone signing for her? I can check relief drivers. Those books stay here.”',
        person:'“You want a passenger list? All I can find under Hale is a booking. I can ask at the depot.”'
    }[f.trace_guess]||'“The last driver on duty kept the other half of every booking. I still see him on Thursdays.”');
    // A confidential conversation. Naming the witness is never the default.
    scene('road_exchange',{speaker:'Night dispatcher',
        text:()=> 'A man answers on the first ring. You describe the two identical signatures. He goes quiet. Behind him, the sound of a rubber stamp hitting wood.\n\n'+
            reply(F())+'\n\n“I can leave what I find at the Cairo depot. Give me a name to put on the envelope.”',
        choices:[
            {text:'“Just write WESTERN SURVEY. I’ll collect it.”',onSelect:()=>call('desk'),nextScene:'c1a_headlights'},
            {text:'Give your own name. Ask him to call you directly.',onSelect:()=>call('direct'),nextScene:'c1a_headlights'},
            {text:'Hang up. Leave the dispatcher out of it.',onSelect:()=>call('closed'),nextScene:'c1a_headlights'}
        ]
    });
    function call(type){
        const f=F();if(f.road_call)return;
        f.road_call=type;
        if(type!=='closed'){
            f.road_lead=({person:'passengers',proxy:'drivers',cargo:'freight'})[f.trace_guess]||'stubs';
            storyNote('The night desk',type==='desk'?'At the Cairo depot, ask for the Western Survey envelope.':'The night dispatcher has my name. He promised to ring me when he has the records.');
        }
    }
    function wait(){
        const f=F();
        if(f.road_call)return 'The driver checks his watch. Your name is still there on the placard.'+
            (f.road_call==='desk'?' A plain envelope will be waiting at the Cairo depot.':f.road_call==='direct'?' Your phone lights up. “Number confirmed.”':' The line goes dead.');
        return '';
    }
    function before(kind){
        const f=F();
        switch(kind){
            case 'quiet':
                if(f.archive_solved)return 'The last stone in the cistern has a handhold on the other side. You lower the book in its scarf and follow Miriam’s arrows beneath the parked cars. Above your head a man asks which way you went.\n\n';
                break;
            case 'legal':
                if(f.bluff_detained)return 'Security has called ahead. Two uniforms at the road post take down your name. You ask them to write it again, this time as witnesses to your call.\n\n';
                break;
            case 'deal':
                if(f.night_blackout||f.bluff_left>0)return (f.night_blackout?'In the dark you stop beside the car.':'With the feed down, you stop beside the car.')+' “How many fares did you charge for Dr. Hale?” The driver kills the headlights. “My company counts seats, Doctor. It’s your people who write down names.”\n\n';
                break;
            case 'convoy':
                if(cover())return 'The gate guard asks who authorised this run. Adel steps forward. “I did.” Six hands go up behind him. The guard hands back his pencil.\n\n';
                break;
        }
        return '';
    }
    // Save the resolved version before showing any animation. A skip or
    // closing the window halfway through cannot replay the payout.
    function record(f,lines){
        const k=f.c1_exit;
        const path=f.road_path=k==='quiet'&&f.archive_solved?'tunnel':
            k==='legal'&&f.bluff_detained?'escort':
            k==='deal'&&(f.night_blackout||f.bluff_left>0)?'dark':
            k==='convoy'&&cover()?'pledge':k;
        const route={
            tunnel:'A passage under the parked cars kept you out of the gate book.',
            escort:'The patrol follows Amira’s car. The checkpoint has your name and hers.',
            dark:'The driver admitted that his company charges by the seat.',
            pledge:'Adel and six others vouched for the driver at the gate.'
        }[path];
        if(route)lines.push(route);
        if(f.road_lead){
            const name=({passengers:'passenger enquiries',drivers:'driver rota',freight:'freight weights',stubs:'booking stubs'})[f.road_lead];
            lines.push((f.road_call==='desk'?'Cairo depot, Western Survey envelope. ':'The dispatcher has your number. ')+
                'He is checking the '+name+'.');
        }
        if(f.archive_solved)lines.push('The 1926 waybill shows a crate travelling on a passenger fare.');
        if(f.bluff_detained&&path!=='escort')lines.push('The road post has a description of you.');
        if(f.bluff_help)lines.push('Someone on the crew put their name against yours at a security post.');
    }
    const titles={quiet:'QUARRY ROAD',deal:'THE FOUNDATION',legal:'THE MINISTRY',convoy:'THE WITNESSES',
        tunnel:'THE OLD PASSAGE',escort:'THE ROAD POST',dark:'LIGHTS OUT',pledge:'THE LAST SHIFT'};
    const sceneLine={
        quiet:['Lorry driver','“In you get. You can tell me where we’re going after you’ve eaten.”'],
        tunnel:['Quarry road','You hear the engine above you. A strip of moonlight opens at the end of the passage.'],
        legal:['Dr. Amira Sayed','“Here. Put the book between us. I’ll keep the light on.”'],
        escort:['Dr. Amira Sayed','“That’s our escort in the mirror. Write down the number before they turn.”'],
        deal:['Foundation driver','“Mr. Vasse asked if the book would be travelling with us.”'],
        dark:['Foundation driver','“Five fares. Would you have charged less for a seat you couldn’t sell?”'],
        convoy:['Gamal','“Leave that place empty. We’ve a long way to go and the book’s had a hard night.”'],
        pledge:['Adel','“Take my seat, Doctor. I can stand till Cairo.”']
    };
    function start(card){
        const r=F().c1_handoff;
        card.film={path:r.road_path,kind:r.c1_exit,last:r.c1_last,t:0,shot:0,paused:false};
    }
    function update(card,dt,I){
        const film=card.film;
        if(I.back||I.menu){card.film=null;return;}
        if(I.phone)film.paused=!film.paused;
        const old=film.t;
        if(!film.paused)film.t+=dt;
        if(old<.15&&film.t>=.15&&Sfx.on&&Game.set.volume){
            Sfx.tone(film.shot?98:130,.62,'triangle',.04,53);
            Sfx.tone(film.shot?196:195,1.7,'sine',.03,film.shot?220:196);
        }
        if(I.ok||film.t>=(film.shot?7:5.6)){
            if(film.shot)card.film=null;
            else Object.assign(film,{t:0,shot:1,paused:false});
        }
    }
    function passage(g,w,h,t){
        const a=pa(g),mid=w>>1,y=h-16;
        GizaSkyline.draw(g,w,h,t);
        // Lay the masonry around a continuous arch. Keep the centre open.
        g.save();g.beginPath();g.rect(0,0,w,h);
        g.moveTo(mid-78,y);g.arc(mid,y,78,PI,PI*2);g.lineTo(mid+78,h);g.lineTo(mid-78,h);
        g.closePath();g.clip('evenodd');
        a.r(0,0,w,h,'#211d2d');
        for(let j=0;j<ceil(h/19);j++){
            for(let i=-1;i<ceil(w/52);i++){
                const u=i*52+26*(j%2),v=j*19;
                a.r(u,v,50,17,hash2(i,j)>.5?'#503641':'#423241')
                 .hl(u+1,v+1,47,'#76514b').hl(u+3,v+4,round(17*hash2(j,i)),'#926050');
            }
        }
        g.restore();
        a.r(0,y-4,w,33,'#2d2331');
        for(let j=0;j<7;j++)a.line(mid-31+j*10,y-4,mid-70+j*23,h,'#8e6055');
        for(let i=0;i<15;i++){
            const theta=i*PI/14, sn=sin(theta),cs=Math.cos(theta);
            g.save();g.translate(mid+round(cs*87),y-round(sn*94));g.rotate(-theta);
            a.r(-12,-12,46,24,ink).r(-10,-11,43,21,i%2?'#724741':'#593c40').vl(-10,-10,20,sand);
            g.restore();
        }
        a.r(0,0,w,max(0,y-109),'#211b2b88');
        halo(g,mid+13,y-21,95,'#ffc063',.4);
        figure(g,Game.player.sheet,mid-30+round(10*t),y+3,DIR.right,t,true);
    }
    const sand='#d69963';
    const escort=personSheet(LOOKS.guardman),helper=personSheet(LOOKS.worker1);
    function figure(g,sheet,x,y,dir,t,walk){
        if(!sheet)return;
        const art=GizaArt.preview(sheet,dir,walk?'walk':'idle',floor(t*(walk?13:5))%12);
        pa(g).ell(x,y,19,3,'#140e20a3');
        g.drawImage(art,x-44,y-72,88,80);
    }
    function first(g,w,h,t,film){
        const {kind,path}=film;
        if(path==='tunnel')return passage(g,w,h,t);
        const a=pa(g),mid=w>>1,y=h-28;
        GizaSkyline.draw(g,w,h,t);tarmac(g,w,h,0);
        if(path==='dark')a.r(0,0,w,h,'#0d0d2fc0');
        const x=mid+24, door=kind==='convoy'?min(1,t*3):0;
        GizaMotor.truck(g,x,y,kind,0,door);
        const walk=t<2;
        if(kind==='convoy')figure(g,helper,mid+55,y+9,DIR.left,t,false);
        if(path==='escort'){
            a.r(mid-134,y-56,9,57,ink).r(mid-139,y-64,18,12,'#d5513a');
            halo(g,mid-130,y-61,26,'#ff7749',.77+.13*sin(t*5));
            figure(g,escort,mid-100,y+8,DIR.right,t,false);
        }
        figure(g,Game.player.sheet,mid-80+round(min(2,t)*31),y+10,DIR.right,t,walk);
    }
    function road(g,w,h,t,film){
        const a=pa(g),y=h-24;
        Cairo(g,w,h,t);tarmac(g,w,h,t*118);
        for(let i=0;i<3;i++){
            const x=round((i*230+800-t*96)%690)-80;
            a.r(x,y-109,3,100,ink).r(x,y-111,27,3,ink).hl(x+16,y-108,11,paper);
            halo(g,x+20,y-106,39,gold,.72);
        }
        if(film.path==='escort')halo(g,-4,y-22,90,'#798afa',.57+.19*sin(4*t));
        const x=round(w*.38+t*8+max(0,t-5)**2*10);
        GizaMotor.truck(g,x,y,film.kind,t*8,0,Game.player.sheet);
        for(let i=0;i<7;i++)a.hl((w*10+i*87-floor(t*173))%w,h-11+(i%3)*4,52,'#efbe7f44');
    }
    function draw(g,card){
        const z=card.film,second=z.shot===1;
        const [who,text]=second?['Cairo   /   '+(z.last==='signal'?'On the radio':'Before sunrise'),C1A_LAST[z.last]]:sceneLine[z.path];
        const t=Game.set.motion===1?2.1:z.t;
        GizaMotor.frame(g,second?'THE ROAD TO CAIRO':titles[z.path],who,text,z.t,second?7:5.6,
            (ctx,w,h)=>(second?road:first)(ctx,w,h,t,z),(z.paused?'P Resume':'P Pause')+'   ENTER Next   ESC Skip');
    }
    return {choices,before,wait,record,start,update,draw};
})();
