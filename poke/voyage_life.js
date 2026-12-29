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
    function actor(g,c,sheet,x,y,dir,speed=0,cycle=0,low=false,task='',watch=false){
        const img=LivingWorld.pose(c,sheet,x,y,dir,speed,cycle,low,0,task,watch);
        if(!c.game&&speed===2&&sheet===c.sheet&&!c.room&&!c.ride&&[4,5,6,7,8,9,13].includes(c.ch))
            LivingWorld.dust(g,x,y,cycle,[0,-1,1,0][dir],[1,0,0,-1][dir],c.t);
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
    // Erase only the part of the shuttle over the walking sprite. Compositing
    // the whole vehicle first keeps the paint, windows and shadow in register.
    let vanLayer,vanMask;
    function cutawayVan(b,x,y,col,dx,dy){
        if(!vanLayer){
            vanLayer=pa(mk(72,40)[1]);
            const [mask,z]=mk(56,56),fade=z.createRadialGradient(28,28,0,28,28,28);
            fade.addColorStop(0,'#000000f8');
            fade.addColorStop(.6,'#000000ed');
            fade.addColorStop(1,'#00000000');
            z.fillStyle=fade;z.fillRect(0,0,56,56);vanMask=mask;
        }
        const g=vanLayer.g;
        g.clearRect(0,0,72,40);
        van(vanLayer,36,31,col);
        g.save();g.globalCompositeOperation='destination-out';
        // The centre of the mask follows the player's torso, 15 px above the feet.
        g.drawImage(vanMask,36+round(dx)-20,31+round(dy)-15-28,40,56);
        g.restore();
        b.g.drawImage(g.canvas,x-36,y-31);
    }
    // The return leg is empty after a delivery. The visitor waits at the
    // counter, looks up, then turns with a receipt. No points along these
    // routes participate in collision or the player's interaction test.
    const cargo=['ledger','post','tea','print','case','ledger','tools','post'];
    const exchanges=[
        ['Which bank?','The one with the palms.'],['No house number?','Ask for the blue gate.'],
        ['Another glass?','Leave the mint in.'],['Hold it straight.','The horizon is crooked.'],
        ['On three.','Mind the corner.'],['Who stitched this?','My sister. By hand.'],
        ['Still sticking?','A little oil.'],['Two together?','By the window, please.']
    ];
    function stall(a,u,v,job,time,done,rest,under){
        const clock=round(sin(time*2));
        a.ell(u-14,v,13,3,'#40313061').r(u-24,v-12,19,13,ink).r(u-23,v-11,17,10,'#955133').hl(u-23,v-11,17,gold)
          .hl(u-23,v-6,17,'#73392d').vl(u-20,v-10,10,'#e7a659').vl(u-9,v-10,10,'#e7a659');
        if(under||job===6){
            a.r(u-23,v-16,16,6,ink).r(u-22,v-15,14,4,'#8b6354').hl(u-22,v-15,14,gold);
            if(!done)a.line(u-15,v-14,u-12,v-20+clock,'#8fc9d9').hl(u-14,v-21+clock,6,ivory);
        }else if(job===2||rest){
            a.ell(u-16,v-16,6,5,ink).ell(u-16,v-17,5,4,'#d16d39').hl(u-19,v-21,7,ivory)
             .r(u-17,v-23,3,2,gold).line(u-20,v-17,u-24,v-21,ink).hl(u-18,v-19,4,gold);
            for(let i=0;i<3;i++){
                const d=(i*3+5*time)%10;
                a.hl(u-20+round(sin(d+time)),v-23-round(d),2,'#fffbe58e');
            }
            a.r(u-10,v-17,4,6,ink).r(u-9,v-16,2,4,'#da602d').hl(u-10,v-17,4,ivory);
        }else if(job===3){
            a.r(u-21,v-21,14,10,ink).hl(u-21,v-20,14,'#788dad').r(u-19,v-24,6,3,ink)
             .ell(u-15,v-16,4,4,ivory).ell(u-15,v-16,3,3,ink).ell(u-15,v-16,2,2,'#25688b').px(u-16,v-17,ivory);
        }else if(job===4){
            a.r(u-21,v-21,13,10,ink).r(u-20,v-20,11,8,'#b06c48').hl(u-20,v-20,11,gold).vl(u-16,v-20,9,ivory).vl(u-14,v-20,9,ivory);
        }else{
            for(let j=0;j<3;j++)a.r(u-23+j,v-12-j*3,13,4,ink).hl(u-22+j,v-11-j*3,10,ivory)
                .hl(u-22+j,v-12-j*3,11,['#5584a3','#a6493d',mint][j]);
            if(job===5)a.line(u-9,v-13,u-6,v-25+clock,ivory).vl(u-6,v-26+clock,3,gold);
        }
        if(done)a.r(u-22,v-9,9,7,ink).r(u-21,v-8,7,5,mint).line(u-20,v-6,u-18,v-4,ink).line(u-18,v-4,u-15,v-7,ink);
    }
    function people(g,c,cx,cy){
        const b=pa(g),list=[],still=Game.set.motion===1,time=still?0:c.t,hour=(c.time%1440)/60;
        const shuttle=(x,y,col,depth=y)=>list.push([depth,()=>{
            const dx=c.x-x,dy=c.y-y;
            if(depth>c.y&&abs(dx)<55&&dy> -41)cutawayVan(b,x-cx,y-cy,col,dx,dy);
            else van(b,x-cx,y-cy,col);
        }]);
        const put=(sheet,x,y,dir,walk,phase,prop,task='',watch=false)=>{
            const gap=hypot(c.x-x,c.y-y),fade=gap<20;
            list.push([fade?c.y-1:y,()=>{
                if(fade){g.save();g.globalAlpha*=.28+gap*.034;}
                actor(g,c,sheet,round(x-cx),round(y-cy),dir,walk,phase,false,task,watch&&gap<50?{x:c.x-x,y:c.y-y}:false);
                if(prop)prop(round(x-cx),round(y-cy));
                if(fade)g.restore();
            }]);
        };
        let exchange=null;
        for(const p of c.places){
            if(p.x<cx-235||p.x>cx+Game.VW+235||p.y<cy-174||p.y>cy+Game.VH+50)continue;
            const idx=c.ch*67+p.i*5,x=p.x,y=p.y;
            if(p.i%4===0&&c.ch!==14)shuttle(x,y+72,['#bb5743','#29978f','#c2823e'][c.ch%3]);
            const underground=c.ch===14&&p.i>=4;
            if(underground&&!c.f.descended||!underground&&c.ch===14&&c.f.descended)continue;
            if(underground&&p.i>6)continue;
            const job=trade(c,p),done=c.f['shift_'+c.ch+'_'+job],night=hour<5||hour>=21;
            const shift=(time+idx*7.32)%21;
            const visiting=!underground&&!night&&shift>=6&&shift<12;
            const rest=!visiting&&!underground&&(night||hour>=12&&hour<14||shift>17);
            const chatting=visiting&&shift>7&&shift<11&&!still;
            const task=chatting&&shift<9?'talk':rest?'sip':job===2?'sip':done?'':'tend';
            put(make(idx),x+72,y+35,visiting?DIR.right:DIR.left,0,0,(u,v)=>{
                stall(b,u,v,job,time,done,rest,underground);
                if(!rest&&!visiting&&!done&&job!==2&&shift%8<5)LivingWorld.hand(b,u,v,underground?'tools':cargo[job],time,DIR.left);
            },task,!visiting);
            if(underground)continue;
            if(!night){
                const f=min(1,shift/6,(18-shift)/6);
                const q=max(0,f),s=q*q*(3-2*q),u=x+177-73*s,v=y+116-81*s;
                const inbound=shift<12,walk=!still&&shift<18&&!visiting;
                const carried=inbound&&!done?(job===2?'case':cargo[job]):'post';
                const walkingTo=walk?(inbound?DIR.left:DIR.right):visiting?DIR.left:DIR.right;
                put(make(idx+1),u,v,walkingTo,walk?1:0,31*s,(X,Y)=>{
                    if(!visiting||shift<7||shift>11)LivingWorld.hand(b,X,Y,carried,time,walkingTo);
                },chatting&&shift>=9?'talk':'');
                if(chatting&&abs(c.x-x-88)<99&&abs(c.y-y-35)<83){
                    const response=shift>=9;
                    exchange=[x+(response?104:72)-cx,y+35-cy,exchanges[job][+response]];
                }
            }
            const count=night?(p.i%3===0?1:0):(p.kind==='market'?3:1);
            for(let j=0;j<count;j++){
                const length=j%2?100:265,pace=night?27:32+hash2(idx,j)*16;
                const duration=length/pace,span=duration+2.8,t=(time+j*3.3+idx)%(2*span);
                const back=t>=span,dist=min(length,(t%span)*pace),walk=!still&&dist<length;
                const xx=x-145+(back?length-dist:dist),yy=y+102+j*17;
                const dir=walk?(back?DIR.left:DIR.right):DIR.up;
                put(make(idx+2+j),xx,yy,dir,walk?1:0,dist/(3+j*.2),j===1&&!back?(u,v)=>LivingWorld.hand(b,u,v,'case',time,dir):null);
            }
        }
        if(c.ch!==14){
            for(const y of [679,1750]){
                if(abs(c.y-y)>Game.VH)continue;
                const x=round((time*91+y*8)%4460)-130;
                if(x>cx-60&&x<cx+Game.VW+60&&typeof Passage!=='undefined'){g.save();g.translate(-cx,-cy);Passage.wheels(g,c,y,x,y+17,1,false);g.restore();}
                if(x>cx-60&&x<cx+Game.VW+60)shuttle(x,y+17,'#97804b',y+19);
            }
        }
        if(typeof Neighbors!=='undefined')Neighbors.layer(g,'voyage',c,cx,cy,list);
        list.push([c.y,()=>player(g,c,round(c.x-cx),round(c.y-cy))]);
        list.sort((x,y)=>x[0]-y[0]);for(const e of list)e[1]();
        if(exchange)LivingWorld.remark(g,c,...exchange);
    }
    return {name,make,actor,player,chat,frame,people,van};
})();
