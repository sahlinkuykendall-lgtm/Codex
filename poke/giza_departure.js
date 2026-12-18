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
    // The last face at the gate comes from the frozen departure record.
    // No NPC moves in the playable camp and the quarry stays a secret.
    const reduced=()=>Game.set.motion===1 || (typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches);
    function goodbye(f){
        if(f.c1_exit==='quiet')return null;
        const turn=f.rounds_promise==='post'&&!f.rounds_repair;
        const id=turn||f.vigil_help||f.rounds_repair?'rounds_fikri':
            f.store_witness==='Hana'||f.slip_filed||f.hana_q==='done'||f.lena_log==='hana'?'hana':
            f.store_witness==='Abdallah'||f.mina==='done'?'rais':
            f.vigil_guard||f.farouk_plate||f.met_farouk?'farouk':
            f.payroll==='paid'||f.payroll==='confronted'?'worker2':null;
        if(!id||!LOOKS[id])return null;
        return {id,turn,sheet:personSheet(LOOKS[id])};
    }
    function gate(g,x,y,t,film){
        const a=pa(g),visitor=film.visitor;
        // A lit guard post and the edge of the striped gate.
        a.r(x-31,y-97,8,98,ink).vl(x-30,y-97,92,'#946650')
          .r(x-36,y-104,18,10,ink).r(x-34,y-102,14,6,'#e69447')
          .r(x-32,y-101,10,4,paper).r(x-37,y-95,20,3,'#372f43')
          .r(x-61,y-28,42,8,ink).hl(x-60,y-27,40,'#e0c094');
        for(let u=x-58;u<x-20;u+=12)a.r(u,y-26,6,5,'#ab5743');
        halo(g,x-27,y-99,43,gold,.67);
        halo(g,x-7,y,58,'#ed974f',.32,.18);
        if(!visitor)return;
        const away=visitor.turn && t>1.9;
        figure(g,visitor.sheet,x,y,away?DIR.up:DIR.right,t,false);
        if(!away&&(visitor.id==='hana'||visitor.id==='farouk')){
            // Hana holds the field notebook. Farouk keeps his register.
            a.r(x+4,y-30,15,16,ink).r(x+5,y-29,13,14,visitor.id==='hana'?'#207471':'#98523d')
             .hl(x+6,y-29,11,paper).vl(x+7,y-28,12,'#1a3344')
             .hl(x+10,y-26,5,gold).r(x+4,y-21,6,4,'#d68d61');
        }
    }
    function ridge(g,x,y,t,film){
        if(!film.beacon)return;
        const strength=reduced() ? .85 : max(0,1-Math.abs(t-1.7)*2.4,1-Math.abs(t-3.2)*2.4);
        if(!strength)return;
        halo(g,x,y,24,'#40ccff',strength);
        pa(g).r(x-1,y-1,3,3,'#d5ffff');
    }
    function start(card){
        const r=F().c1_handoff;
        card.film={path:r.road_path,kind:r.c1_exit,last:r.c1_last,visitor:goodbye(r),beacon:r.night_lantern==='trust',t:0,shot:0,paused:false};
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
    // The Ministry sends Amira in her own Hyundai. On the private route
    // she passes the keys to the director before putting the receipt away.
    const amira=personSheet({skin:1,slim:true,hairCol:['#49343c','#261e28'],hairStyle:'bun',
        topKind:'jacket',top:['#51a9a4','#276679','#19415a'],acc:'ankh',legs:CLOTH.grey,shoe:ink});
    function vehicle(g,x,y,film,travel,door,aboard){
        const legal=film.kind==='legal',swap=legal&&aboard&&film.last==='custody';
        GizaMotor.truck(g,x,y,film.kind,travel,door,aboard?(swap?amira:Game.player.sheet):null);
        if(!legal)return;
        const a=pa(g),u=round(x)+1,v=round(y)-60;
        a.r(u,v,26,20,'#3b506c');
        g.drawImage(GizaArt.preview(swap?Game.player.sheet:amira,DIR.right),9,4,26,25,u,v,26,20);
        a.hl(u,v+19,26,'#9bbbd344').line(u+4,v+17,u+17,v+4,'#7e91a6').line(u+7,v+17,u+20,v+4,'#697a93');
    }
    function first(g,w,h,t,film){
        const {kind,path}=film;
        if(path==='tunnel'){
            passage(g,w,h,t);
            ridge(g,(w>>1)+35,h-53,t,film);
            return;
        }
        const a=pa(g),mid=w>>1,y=h-28;
        GizaSkyline.draw(g,w,h,t);tarmac(g,w,h,0);
        if(path==='dark')a.r(0,0,w,h,'#0d0d2fc0');
        const x=mid+24, door=kind==='convoy'?min(1,t*3):0;
        vehicle(g,x,y,film,0,door,false);
        const walk=t<2;
        ridge(g,mid+109,y-87,t,film);
        if(kind!=='quiet')gate(g,mid-112,y+4,t,film);
        if(kind==='convoy')figure(g,helper,mid+55,y+9,DIR.left,t,false);
        if(path==='escort'){
            const post=mid+(film.visitor?137:-130);
            a.r(post-4,y-56,9,57,ink).r(post-9,y-64,18,12,'#d5513a');
            halo(g,post,y-61,26,'#ff7749',.77+.13*sin(t*5));
            figure(g,escort,film.visitor?mid+106:mid-100,y+8,film.visitor?DIR.left:DIR.right,t,false);
        }
        const glance=film.visitor&&t>2.3&&t<3.85;
        figure(g,Game.player.sheet,mid-80+round(min(2,t)*31),y+10,glance?DIR.left:DIR.right,t,walk);
    }
    // A short, silent insert at the end of the existing road shot.
    // The scarf is the same one wrapped around the Codex at the store.
    function memento(w,h,film){
        const [c,g]=mk(w,h),a=pa(g),k=film.last,mid=w>>1,y=h>>1;
        g.translate(mid,y);
        a.vgrad(-mid,-y,w,h,'#141a2e','#462b33');
        for(let x=-mid;x<mid+1;x+=18){
            a.vl(x,-y,2*y,'#151326').vl(x+2,-y,2*y,'#67414455');
            for(let i=-y;i<y;i+=9)a.vl(x+7,i,3,'#86554944');
        }
        // Seat piping and a brass strap buckle.
        a.r(-mid,-y,w,14,ink).hl(-mid,13-y,w,'#935849').hl(-mid,14-y,w,'#573643');
        for(let i=-mid;i<mid;i+=7)a.hl(i,9-y,4,'#9c674c');
        a.r(-122,-y,26,h,'#171a30').vl(-120,-y,h,'#664e4d').vl(-99,-y,h,'#664e4d');
        a.r(-127,-43,36,28,ink).r(-125,-41,32,24,'#be8141').hl(-124,-41,30,paper).r(-121,-37,24,16,'#302434')
            .r(-122,-29,26,4,gold).hl(-120,-29,22,paper);
        halo(g,-65,-29,136,'#e59557',.32);
        // The page block, then the cloth folded over its corners.
        a.r(-96,-46,198,115,ink).r(-93,-45,190,107,'#844536').r(-90,43,184,13,'#d69c60');
        for(let i=44;i<55;i+=3)a.hl(-89,i,178,'#ffe3a3');
        a.r(-96,-52,194,98,ink).r(-94,-50,190,94,'#103e3b').hl(-88,-50,176,'#7bce92');
        for(let j=0;j<12;j++){
            const x=-94+j*15;
            a.poly([[x,-49],[x+9,-49],[x+15,43],[x+2,43]],j%2?'#267867':'#1d6056');
            a.line(x+6,-46,x+12,40,'#4e9680');
        }
        a.poly([[93,-51],[109,-45],[99,25],[123,61],[96,63],[73,22]],'#1c564e')
          .line(102,-44,85,20,'#3ca178').line(85,21,110,60,'#368870');
        for(let i=0;i<22;i+=4)a.line(93+i,57,97+i,67,'#d1a560');
        a.ell(-1,44,91,10,'#090d1e7a');
        if(k==='signal'||k==='blind'){
            // The radio carrying Amira’s warning, or the driver's own phone.
            if(k==='signal'){
                a.r(-81,-32,162,72,ink).r(-78,-30,156,65,'#646170').r(-76,-28,152,59,'#27283d')
                 .hl(-75,-27,150,'#ba9b7e').r(-62,-19,124,28,ink).r(-60,-17,120,24,'#974522');
                a.vgrad(-58,-16,116,21,'#ffc263','#ec7934');
                for(let i=-53;i<=54;i+=4)a.vl(i,-14,i%16===-5||i%16===11?9:5,'#733630');
                a.r(23,-16,2,19,paper);
                for(let i=0;i<4;i++)a.hl(-39,13+i*4,78,'#0e1120').hl(-39,14+i*4,78,'#474251');
                for(const x of [-59,59])a.ell(x,20,11,11,ink).ell(x,19,9,9,'#a27b65').ell(x,19,7,7,'#373344').line(x,19,x+3,13,paper);
                label(g,'CAIRO',-46,-7,ink);
            }else{
                a.r(-31,-51,65,106,ink).r(-29,-49,61,102,'#9c8e80').r(-28,-48,59,100,'#121829')
                 .vgrad(-25,-39,53,81,'#234965','#17213b').hl(-7,-44,16,'#6d6b73').hl(-5,47,13,'#848999')
                 .ell(1,21,9,9,'#be4038').hl(-3,19,9,paper).r(-4,20,3,3,paper).r(4,20,3,3,paper);
                label(g,'CALL',1,-33,mint,'center');
                for(let i=-8;i<=8;i++){const v=2+floor(hash2(i,17)*8);a.vl(1+i*2,-7-v,2*v,mint);}
            }
        }else{
            const blue='#293f60',red='#973934';
            a.r(-67,-44,143,100,'#080e20ad').r(-71,-47,142,97,'#e7b270')
             .r(-71,-48,142,95,paper).vgrad(-70,-47,140,92,'#fff2c6','#eac68e');
            for(let i=-64;i<=64;i+=7)a.hl(i,-43,4,'#c48d57');
            const title={ghost:'QUARRY    /    CAIRO',file:'MINISTRY',custody:'PRIVATE COPY',advance:'VASSE FOUNDATION',receipt:'FARE RECEIPT',roster:'NEXT SHIFT'}[k];
            label(g,title,0,-38,blue,'center',125);
            a.hl(-63,-23,126,'#b88453').hl(-63,-21,126,'#dfa468');
            for(let i=-6;i<40;i+=12)a.hl(-62,i,124,'#cba575');
            if(k==='ghost'){
                label(g,'Passenger',-60,0,blue);
                // Three pen loops and the stalk form the driver's signature.
                for(const r of [21,14,6])for(let j=0;j<128;j++)
                    a.px(32+round(r*Math.cos(j*PI/64)),10+round(16*sin(j*PI/64)),blue);
                a.line(31,-6,29,-11,blue).line(29,-11,24,-12,blue);
            }else if(k==='roster'){
                a.vl(-10,-20,58,'#bf905f').vl(26,-20,58,'#bf905f');
                for(let i=0;i<4;i++)for(const x of [-58,-6,30])for(let n=0;n<3;n++)
                    a.hl(x,-12+i*12+n*2,6+floor(hash2(n+i,x)*21),blue);
                a.r(-62,11,124,9,'#c55c3144').line(46,17,49,20,red).line(49,20,55,12,red);
            }else{
                const note={file:'CASE NUMBER',custody:'Custody',advance:'5,000 EGP',receipt:'CAIRO'}[k];
                label(g,note,-59,-17,blue);
                for(let j=0;j<14;j++)a.line(-52+j*4,18+round(sin(j*3)*6),-48+j*4,17+round(sin(j*3+2)*7),blue);
                a.line(-55,26,9,16,blue);
                if(k==='custody')a.vl(-1,-47,93,'#b8765755').vl(0,-47,93,paper).hl(-70,0,140,'#b8765755').hl(-70,1,140,paper);
                else{
                    a.r(17,4,43,22,red).r(19,6,39,18,'#ecc795').hl(23,9,31,red).hl(23,20,31,red);
                    label(g,k==='advance'?'PAID':k==='file'?'FILED':'FARE',38,9,red,'center',32);
                }
            }
        }
        halo(g,-28,-31,120,'#ffca7a',.12);
        return c;
    }
    function road(g,w,h,t,film){
        const detail=reduced()?(film.t>=4?1:0):min(1,max(0,(film.t-3.86)/.42));
        if(detail){
            if(!film.insert||film.insert.width!==w||film.insert.height!==h)film.insert=memento(w,h,film);
            if(detail===1){g.drawImage(film.insert,0,0);return;}
        }
        const a=pa(g),y=h-24;
        Cairo(g,w,h,t);tarmac(g,w,h,t*118);
        for(let i=0;i<3;i++){
            const x=round((i*230+800-t*96)%690)-80;
            a.r(x,y-109,3,100,ink).r(x,y-111,27,3,ink).hl(x+16,y-108,11,paper);
            halo(g,x+20,y-106,39,gold,.72);
        }
        if(film.path==='escort')halo(g,-4,y-22,90,'#798afa',.57+.19*sin(4*t));
        const x=round(w*.38+t*8+max(0,t-5)**2*10);
        vehicle(g,x,y,film,t*8,0,true);
        for(let i=0;i<7;i++)a.hl((w*10+i*87-floor(t*173))%w,h-11+(i%3)*4,52,'#efbe7f44');
        if(detail){g.save();g.globalAlpha=detail;g.drawImage(film.insert,0,0);g.restore();}
    }
    function draw(g,card){
        const z=card.film,second=z.shot===1;
        const [who,text]=second?['Cairo   /   '+(z.last==='signal'?'On the radio':'Before sunrise'),C1A_LAST[z.last]]:sceneLine[z.path];
        const t=reduced()?2.6:z.t;
        GizaMotor.frame(g,second?'THE ROAD TO CAIRO':titles[z.path],who,text,z.t,second?7:5.6,
            (ctx,w,h)=>(second?road:first)(ctx,w,h,t,z),(z.paused?'P Resume':'P Pause')+'   ENTER Next   ESC Skip');
    }
    // Keep the stock EndCard input, scroll index and return-to-camp flow.
    // Rows wrap at the actual font width, including the storage warning.
    function card(g,c){
        const scale=min(1,Game.VW/340,Game.VH/218);
        const w=floor(Game.VW/scale),h=floor(Game.VH/scale),mid=w>>1;
        const bw=min(w-16,516),x=mid-(bw>>1),end=x+bw;
        const a=pa(g),head=h>258?60:41;
        g.save();g.scale(scale,scale);
        Cairo(g,w,head+17,.6);
        a.r(0,head,w,h-head,ink).hl(0,head,w,'#f7bc70');
        const shade=g.createLinearGradient(x,0,end,0);
        shade.addColorStop(0,'#10152af7');shade.addColorStop(.48,'#10152acc');shade.addColorStop(.88,'#10152a00');
        a.r(0,0,w,head,shade);
        label(g,c.title,x+8,(head>>1)-14,gold,'left',bw-50);
        label(g,c.sub,x+8,(head>>1)+2,paper,'left',bw-40);
        const rows=[];
        c.lines.forEach((line,index)=>Txt.wrap(line,bw-46).forEach((s,i)=>rows.push([s,!i,!index])));
        const next=Txt.wrap(c.next,bw-26),foot=h-42-next.length*13;
        const fit=max(1,floor((foot-head-16)/13)),limit=max(0,rows.length-fit);
        c.maxScroll=limit;c.scroll=min(c.scroll,limit);
        const top=head+6,bottom=foot-3;
        a.r(x,top,bw,bottom-top,'#19233a').hl(x,top,bw,'#384565').hl(x,bottom,bw,'#39455b');
        for(let i=0;i<fit;i++){
            const row=rows[i+c.scroll];
            if(!row)break;
            const [s,first,lead]=row,y=top+4+i*13;
            if(first)a.poly([[x+8,y+6],[x+11,y+3],[x+14,y+6],[x+11,y+9]],lead?gold:'#56b6ad');
            label(g,s,x+20,y,lead?gold:'#ece9d7','left',bw-42);
        }
        if(limit){
            const rail=bottom-top-24,len=max(6,round(rail*fit/rows.length)),u=end-9;
            a.vl(u,top+12,rail,'#435372').r(u-1,top+12+round((rail-len)*c.scroll/limit),3,len,gold);
            for(const up of [true,false]){
                const y=up?top+5:bottom-5,d=up?4:-4,live=up?c.scroll>0:c.scroll<limit;
                a.poly([[u,y],[u-4,y+d],[u+4,y+d]],live?gold:'#445773');
            }
        }
        next.forEach((s,i)=>label(g,s,x+8,foot+4+i*13,i===next.length-1?mint:paper,'left',bw-14));
        const col=floor((bw+4)/3),y=h-31;
        ['KEEP EXPLORING','C   •   CAIRO','RETURN TO TITLE'].forEach((s,i)=>{
            const on=c.sel===[0,2,1][i],u=x+i*col,l=col-4;
            a.r(u,y,l,23,on?'#edaf63':i===1?'#154554':'#21304a').hl(u,y,l,on?paper:i===1?mint:'#465375');
            label(g,s,u+(l>>1),y+5,on?ink:'#c0cce0','center',l-10);
        });
        if(c.t<.42&&!reduced()){
            g.globalAlpha=1-c.t/.42;a.r(0,0,w,h,ink);
        }
        g.restore();
    }
    return {choices,before,wait,record,start,update,draw,card};
})();
