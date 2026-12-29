// The working street. People stop at a load or a bench before starting back.
// The field commissions and snapshots below use what is actually on the map.
const VoyageLife=(()=>{
    const {sin,cos,max,min,round,floor,abs,hypot}=Math,cast=new Map(),C=CLOTH;
    const gold='#ffca65',ivory='#fff0ca',ink='#19203b',mint='#87dec1';
    const palette=[C.coral,C.olive,C.lilac,C.nile,C.linen,C.malachite,C.indigo,C.date,C.sand,C.navy,C.ochre,C.faience,C.khaki];
    const leads={
        amira:{skin:3,hairStyle:'bob',hairCol:HAIRS[2],top:C.olive,topKind:'utility',legs:C.khaki,face:'glasses'},
        youssef:{skin:4,head:'cap',headCol:C.date,top:C.linen,legs:C.olive,face:'tache',wide:true},
        miriam:{skin:1,hairStyle:'bob',hairCol:HAIRS[5],top:C.khaki,topKind:'utility',legs:C.navy,face:'glasses',tall:true},
        lena:{skin:1,hairStyle:'side',hairCol:HAIRS[3],top:C.navy,topKind:'jacket',legs:C.black,tall:true},
        nour:{skin:6,hairStyle:'curls',hairCol:HAIRS[0],top:C.lagoon,topKind:'jacket',legs:C.indigo},
        meret:{skin:5,head:'hijab',headCol:C.purple,robe:C.navy,face:'glasses'},
        karim:{skin:4,hairStyle:'buzz',hairCol:HAIRS[0],face:'beard',top:C.black,legs:C.black},
        vasse:{skin:1,hairStyle:'side',hairCol:HAIRS[5],top:C.linen,topKind:'jacket',legs:C.navy,tall:true},
        radwan:{skin:4,head:'cap',headCol:C.black,top:C.indigo,legs:C.black,wide:true,face:'tache'},
        bishoy:{skin:4,head:'skullcap',headCol:C.black,robe:C.black,face:'beard',beard:'#d6ced0'}
    };
    function make(id){
        const key=Object.keys(leads).find(q=>(''+id).toLowerCase().includes(q))||id;
        if(!cast.has(key)){
            const n=typeof key==='number'?key:[...String(key)].reduce((v,i)=>(v*37+i.charCodeAt(0))%17749,11);
            const sheet=personSheet(leads[key]||{skin:1+n%6,head:[null,'cap','hijab',null,'turban','skullcap',null][n%7],
                headCol:palette[(n+3)%13],hairStyle:['side','bob','buzz','curls'][n%4],hairCol:HAIRS[n%4],
                topKind:['utility','vest','tunic','jacket','shirt'][n%5],top:palette[n%13],legs:n%3?C.navy:C.khaki,
                face:n%11===1?'glasses':n%5===0?'tache':null,wide:n%7===1,tall:n%9===3});
            if(cast.size>130)cast.clear();cast.set(key,sheet);
        }
        return cast.get(key);
    }
    function actor(g,c,sheet,x,y,dir,speed=0,cycle=0,low=false){
        const phase=floor(speed?cycle%12:Game.set.motion?0:c.t*4%12);
        const img=GizaArt.preview(sheet,dir,low?(speed?'sneak':'low'):speed===2?'run':speed?'walk':'idle',phase,!Game.set.motion&&c.t%4<.12);
        if(!c.game&&c.ch>=4)DepthFX.cast(g,img,round(x),round(y),22,36,c.ch===14?23:(c.time%1440)/60,!!c.room);
        pa(g).ell(round(x)+1,round(y),10,3,'#20163275');g.drawImage(img,round(x)-22,round(y)-36);
    }
    function player(g,c,x,y){actor(g,c,c.sheet,x,y,c.dir,c.speed,c.anim,c.low);}
    const trades=['Map seller','Letter carrier','Tea vendor','Photo assistant','Porter','Notebook binder','Mender','Ticket collector'];
    const lines=[
        '“I draw the bridges in twice. That’s where people fold the sheet.”',
        '“I can find a person with half an address. The real trouble is getting them to accept the letter.”',
        '“I put a spoon in the glass so the first splash of boiling water hits the metal. See? Still in one piece.”',
        '“A person standing beside a ruin gives you its height. Try getting the ruin to hold still.”',
        '“Put your shoulder against it. Never your fingers. My brother still counts to nine.”',
        '“Thread all the way through the spine. My notebooks get passed down like houses.”',
        '“One bad tooth and the whole thing stops. I save every broken one. Sometimes it fits another wheel.”',
        '“The seats on this side are cooler. There’s a family of five who always leave me an orange.”'
    ];
    const trade=(c,p)=>(p.i+c.ch*3)%8;
    const name=(c,p)=>c.ch===14&&p.i>=4?'Winch crew':trades[trade(c,p)];
    function impression(c){const f=c.f;
        if(c.ending)return ({
            burn:'The radio carries an appeal for photographs. Someone in the queue offers a notebook.',
            reveal:f.ch14_shared?'At the public desk a second chair has been pulled up. The two registers are already open.':'A school has already booked every morning appointment this week.',
            sell:'The collector’s office sends an envelope for each request. The envelopes come back empty.',
            reseal:'A blue work jacket hangs on the back of a chair. Its owner has gone to take the night watch.'
        })[c.ending];
        if(c.ch===14)return 'The radio crackles once. “Leave the second line on the drum. Someone will have to bring the cage back.”';
        if(c.f.ch7_alexander==='announce')return 'The paper with your picture on it has been folded into a hat. A child is wearing it.';
        if(c.f.ch2_press==='publish')return 'Someone has underlined “lifting equipment” in an old newspaper and written a question mark beside it.';
        if(c.f.bc1_side==='vasse')return 'A Foundation invoice is tucked behind the mirror. Your name is on the second page.';
        if(c.f.bc1_side==='gebali')return 'A man in a white shirt nods across the street, then goes back to polishing his windscreen.';
        if(c.f.bc1_side==='ministry')return 'At the next stop someone asks for your permit number. The reply is already written on the form.';
        return 'Inside the timetable, one passenger has written the name of every town in a different hand.';
    }
    function chat(c,p){
        const i=trade(c,p),opts=[];
        if(c.ch!==14){
            if(i===0||i===7)opts.push(['Find a ride.',()=>Voyage.panel(c,'ride')]);
            const todo=c.def.sides.find(q=>!c.done(q.id)&&!c.local.sides[q.id]&&(!q.steps[0].when||q.steps[0].when(c))&&Voyage.isOpen(c,c.place(Voyage.value(q.steps[0].at,c))));
            if(todo){
                const s=todo.steps[0],target=c.place(Voyage.value(s.at,c));
                opts.push(['Has anyone asked for help?',()=>c.say(name(c,p),'“Try '+target.name+'. Ask about '+(s.spot==='exhibit'?Voyage.text(target.exhibit,c):Voyage.text(target.who,c))+'. They’ll know what it’s about.”',[
                    ['Mark the address.',()=>{c.pin=target.id;c.pinLead=null;c.toast(target.name);c.save();}],['Thanks.',()=>{}]
                ])]);
            }
            if(!c.f['shift_'+c.ch+'_'+i]){
                const [verb,game,done]=[
                    ['Restore a crossing on the survey.','trace','The printed route is corrected in pencil.'],
                    ['Put the return address in order.','translate','A woman opens the envelope without taking her hand off her bicycle.'],
                    ['Check the tea weights.','scale','You get the first glass of the afternoon.'],
                    ['Take a picture for a postcard.','photo','They print a hundred. You get the one with a bent corner.'],
                    ['Get a sling across the gap.','rescue','The last box comes down. Inside it, forty pairs of white shoes.'],
                    ['Match the marks on a torn page.','seal','The last page was a recipe. Someone has written “more lemon” across the bottom.'],
                    ['Repair a broken cabinet lock.','locks','The cabinet opens. A smiling boy carries off a football.'],
                    ['Find the route through the alleys.','route','Three people get to work on time. The driver waves to you on the way back.']
                ][i];
                const pay=150+25*i;
                opts.push([verb+'   +'+pay+' EGP',()=>VoyageGames.start(c,[game,verb,p.name,['West gate','second door','above the bakery']],()=>{
                    c.f['shift_'+c.ch+'_'+i]=true;c.money+=pay;c.save();c.say(name(c,p),done+'   +'+pay+' EGP');
                },()=>chat(c,p))]);
            }
        }
        opts.push(['Go on your way.',()=>{}]);
        c.say(name(c,p),c.ch===14||p.i>7?impression(c):lines[i],opts);
    }
    function frame(c){
        if(c.ch===14&&c.f.descended&&c.f.bc3_library)return;
        const p=c.room?c.place(c.room):c.places.reduce((x,y)=>hypot(c.x-x.x,c.y-x.y)<hypot(c.x-y.x,c.y-y.y)?x:y);
        const lane=c.inset&&Crossings.pairOf(c).rooms[Crossings.find(c,p)];
        const key=c.ch+'/'+p.id+!!c.room+(lane?'/lantern':'');
        if(c.gallery.some(r=>r.key===key)){c.toast('Already in the album   /   '+p.name);return;}
        const title=lane?lane.name:c.room?Voyage.text(p.exhibit,c):p.name;
        const note=lane?lane.host+'   /   '+lane.steps[0].label:c.room?Voyage.text(p.detail,c):c.def.districts[p.d]+'   /   '+c.def.title;
        VoyageGames.start(c,['photo',title,note],()=>{
            c.gallery.unshift({key,ch:c.ch,i:p.i,lane:!!lane,inside:!!c.room,title,body:note,time:c.time});
            c.toast('Field album   /   '+title);c.save();
        },()=>{});
    }
    function van(b,x,y,col){
        b.ell(x,y+1,35,6,'#3b1d3966').r(x-30,y-24,59,23,ink).r(x-28,y-23,55,20,ivory).r(x-30,y-13,59,8,col).r(x-26,y-21,50,8,ink);
        for(let j=-25;j<23;j+=10)b.r(x+j,y-20,8,6,'#52809c').hl(x+j,y-20,8,'#9fcbcc');
        b.r(x+18,y-20,8,9,'#355372').r(x+24,y-9,6,3,gold).hl(x-27,y-24,50,ivory);
        for(const v of [-18,17])b.ell(x+v,y-3,5,5,ink).ell(x+v,y-3,2,2,'#899aa0');
        b.r(x-20,y-28,36,4,'#8b5842').hl(x-22,y-29,40,ink).vl(x-11,y-29,5,ink).vl(x+4,y-29,5,ink);
    }
    function people(g,c,cx,cy){
        const b=pa(g),list=[],time=c.t;
        const put=(sheet,x,y,dir,walk,phase,prop)=>list.push([y,()=>{actor(g,c,sheet,x-cx,y-cy,dir,walk,phase);if(prop)prop(x-cx,y-cy);}]);
        for(const p of c.places){
            if(p.x<cx-235||p.x>cx+Game.VW+235||p.y<cy-167||p.y>cy+Game.VH+48)continue;
            const idx=c.ch*67+p.i*5,x=p.x,y=p.y;
            if(p.i%4===0&&c.ch!==14)list.push([y+72,()=>van(b,x-cx,y+72-cy,['#bb5743','#29978f','#c2823e'][c.ch%3])]);
            const underground=c.ch===14&&p.i>=4;
            if(underground&&!c.f.descended||!underground&&c.ch===14&&c.f.descended)continue;
            if(underground&&p.i>6)continue;
            const job=trade(c,p);
            put(make(idx),x+72,y+35,DIR.left,0,0,(u,v)=>{
                b.ell(u-11,v,9,2,'#40313061').r(u-17,v-10,13,11,'#7a4b3d').r(u-16,v-9,11,8,'#c57d46').hl(u-16,v-9,11,gold);
                if(job===2){b.ell(u-11,v-13,4,4,ink).hl(u-14,v-17,7,ivory).px(u-11,v-18,ivory);}
                else b.r(u-14,v-13,6,5,ivory).hl(u-13,v-11,4,ink);
            });
            for(let j=0;j<(p.kind==='market'?4:2);j++){
                const t=(time*(.72+hash2(idx,j)*.41)+j*3.3+idx)%12;
                const walk=t<4||t>=6&&t<10,back=t>=6;
                const q=min(1,(t%6)/4);
                const xx=x-144+(back?1-q:q)*(j%2?101:258),yy=y+83+j*12;
                put(make(idx+1+j),xx,yy,walk?(back?DIR.left:DIR.right):DIR.up,walk?1:0,time*13+j,
                    j%2?(u,v)=>{if(!back)b.r(u-6,v-32,13,5,'#92583b').r(u-4,v-34,8,4,'#f5b14d');}:null);
            }
        }
        if(c.ch!==14){
            for(const y of [679,1750]){
                if(abs(c.y-y)>Game.VH)continue;
                const x=round((time*91+y*8)%4460)-130;
                if(x>cx-60&&x<cx+Game.VW+60)list.push([y+19,()=>van(b,x-cx,y+17-cy,'#97804b')]);
            }
        }
        list.push([c.y,()=>player(g,c,round(c.x-cx),round(c.y-cy))]);
        list.sort((x,y)=>x[0]-y[0]);for(const e of list)e[1]();
    }
    return {name,make,actor,player,chat,frame,people,van};
})();
