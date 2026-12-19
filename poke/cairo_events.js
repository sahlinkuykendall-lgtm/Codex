// Cairo • incidental street life. These people wait for neither the objective
// nor the camera. Only decisions are saved, never an unfinished animation.
const CairoEvents=(()=>{
    const {abs,min,max,round,floor,hypot,sin,cos}=Math;
    // The north pavements leave one clear strip at the kerb. The last
    // number is the half-width that passing pedestrians should skirt.
    const sites=[
        ['oranges',8120,2797,6,23,49,'The fruit scales'],
        ['procession',5372,493,14,24,83],
        ['cab',11424,2797,6,23,69,'The stalled taxi'],
        ['chalk',5330,2797,7,21,47,'The chalk line'],
        ['envelope',1445,1645,7,24,42,'The exchange'],
        ['kite',1420,2797,6,19,44],
        ['heights',10708,493,7,19,47],
        ['trunks',8680,493,4,24,49,'The baggage cart']
    ].map(([id,x,y,lo,hi,r,label],i)=>({id,x,y,lo,hi,r,label,i}));
    const visits=new WeakMap();
    function scheduled(c,p){
        const day=floor(c.time/1440),hour=c.time/60%24;
        if(c.f.stage==='arrival'||c.f.stage==='chase')return false;
        if(p.id==='envelope'&&!c.f.ch2_ibrahim)return false;
        if(p.id==='oranges'&&day%7===4)return false;
        const late=p.id==='procession'&&c.f.ch2_wedding&&hour<1;
        // Different days, routes and shifts produce different coincidences.
        const u=day*83+p.i*17+(c.old.c1_last||'').length*13;
        if(!late&&(hour<p.lo+hash2(u,31)*1.25||hour>p.hi-hash2(u,28)*.9))return false;
        if(p.id==='cab'&&c.f.event_cab)return false;
        if(p.id==='envelope'&&c.f.event_envelope)return false;
        const squall=CairoAir.sample(c).storm;
        if(squall>.52&&!['cab','trunks'].includes(p.id))return false;
        // Most independent scenes take a break during a shift. The scales
        // and the porter stay available to someone following the paper trail.
        return late||p.id==='oranges'||p.id==='trunks'||hash2(u,floor(hour*.5)+97)>.16;
    }
    function active(c,p){
        const v=visits.get(c);
        return v&&v.p===p&&abs(c.x-p.x)<v.w&&abs(c.y-p.y)<v.h?v.open:scheduled(c,p);
    }
    function update(c,dt){
        if(c.room||c.trip||c.film||c.mode||c.f.stage==='arrival'){
            visits.delete(c);return;
        }
        const prev=visits.get(c);
        if(prev&&abs(c.x-prev.p.x)<prev.w&&abs(c.y-prev.p.y)<prev.h){
            // Don't take an encounter away while the player is deciding.
            // A large time skip is a different visit, even at the same spot.
            if(abs(prev.time-c.time)<2&&prev.stage===c.f.stage){
                prev.time=c.time;
                if(!c.dialog&&!c.show)prev.t+=dt;
                return;
            }
        }
        visits.delete(c);
        for(const p of sites){
            const w=min(483,Game.VW*.5+133),h=min(307,Game.VH*.5+90);
            if(abs(c.x-p.x)<w&&abs(c.y-p.y)<h){
                visits.set(c,{p,w,h,stage:c.f.stage,t:0,time:c.time,open:scheduled(c,p)});
                break;
            }
        }
    }
    function skirt(c,x,y){
        for(const p of sites){
            const dx=abs(p.x-x);
            if(dx<p.r+28&&abs(p.y-y)<29&&active(c,p))
                return round(max(0,p.y+29-y)*min(1,(p.r+28-dx)/26));
        }
        return 0;
    }
    function nearby(c){
        if(c.room||c.trip||c.film||c.mode||c.f.stage==='chase')return null;
        for(const p of sites){
            if(!p.label||abs(c.x-p.x)>63||!active(c,p))continue;
            const x=p.id==='cab'?p.x+16:p.x;
            if(hypot(c.x-x,c.y-p.y)<48)return {kind:'event',id:p.id,label:p.label};
        }
        return null;
    }
    function use(c,id){
        if(nearby(c)?.id!==id)return;
        const f=c.f,h=c.old,giza=c.bg==='archaeologist';
        const say=(who,line)=>c.say(who,line);
        const ask=(who,line,rows)=>c.say(who,line,[...rows,['Keep walking.',()=>{}]]);
        const decide=(answer,who,line)=>{
            if(f['event_'+id])return;
            f['event_'+id]=answer;
            say(who,line);
        };
        if(id==='oranges'){
            if(f.event_oranges)return say('Fruit seller',f.event_trunks==='tare'?
                '“My cousin at the station says the baggage queue is shorter now.” He drops an orange into a bag. “And the line here is twice as long.”':f.event_oranges==='mark'?
                'A little pyramid of weights sits beside the price card. “The porter at Ramses heard about my sign. Wants me to paint one for his scales.”':
                'The woman finishes tying two sets of blue thread around two identical baskets. “One for each pan. Now try it with the little oranges.”');
            const worker=giza&&['paid','confronted','delayed'].includes(h.payroll);
            ask('An uneven bargain','“You’ve charged me for your basket.” The woman lifts it off the scales. The pointer swings past zero. The seller squints at the beam. “Then I owe half the street an orange.”',[
                ['Balance it with a second basket.',()=>decide('pair','Fruit seller','You hang an empty basket on the other side. He puts three more oranges in her bag. “Do you know anyone else with a balance?” She points up the road. “The baggage men at Ramses.”')],
                ...(worker||c.bg==='inspector'||f.street_printers?[['Mark the empty weight on a card.',()=>decide('mark','Fruit seller',(worker?'Eleven days’ pay at Giza taught you a thing or two about leaving the figures out where people can see them. ':'')+'She holds the card while you write. He hangs it from the beam. “Do another for my cousin, would you? He weighs trunks outside Ramses Station.”')]]:[])
            ]);
        }else if(id==='trunks'){
            if(f.event_trunks)return say('Ramses porter',f.event_trunks==='tare'?'He checks the empty cart first. The new chalk mark is grubby with fingerprints.':'A family unloads its cases one at a time. The porter hums a tune for every bag.');
            const exact=f.event_oranges==='mark';
            ask('Ramses porter','A woman has three suitcases and enough money for two. The porter is about to send her back to the ticket window. One of the wheels on his cart hangs over the edge of the scales.',[
                ...(f.event_oranges?[[exact?'Show him the fruit seller’s figures.':'Try the fruit seller’s trick.',()=>decide('tare','Ramses porter',(exact?'You show him where to write the empty weight.':'You park a second empty cart on the other side.')+' He blinks. “My apologies, madam. You nearly paid to take my cart to Aswan.” He marks the balance in chalk.')]]:[]),
                ['Lift the cases off the cart.',()=>decide('lift','Ramses porter','One at a time they come in under the allowance. The woman pats his arm. “You should have seen what I left at home.”')]
            ]);
        }else if(id==='cab'){
            if(f.event_cab)return say('A stranded driver','The bonnet is down. The driver leans in to check the gauge. “Give us another minute.”');
            const pushed=f.ch2_fare==='push';
            ask('A stranded driver','A rag tied to the mirror flaps in the breeze. “The radiator again. I promised this gentleman I’d get him to the wedding hall in Shubra before the band.” An old man in a pressed blue suit checks his watch.',[
                ...(f.ch2_engine||pushed?[[f.ch2_engine?'Call the Fahmy garage.':'Ring Joe’s dispatcher.',()=>decide('relay','The old man',(f.ch2_engine?'The mechanic at the garage puts you through to the nearest driver.':'You tell the dispatcher about the Lada you pushed for Joe. He laughs and sends a second car.')+' “Tell them to look for the blue suit,” the old man says. “And tell the band to play it twice.”')]]:[]),
                ['Flag a passing driver for him.',()=>decide('lift','The old man','A driver leans out of the window. “Shubra? Get in, Uncle.” The old man puts a tiny red flower in his lapel. “Now they’ll know who to look for.”')]
            ]);
        }else if(id==='chalk'){
            if(f.event_chalk)return say('A side street at Abdeen',f.event_chalk==='carbon'?'The drinks seller has pinned two slips to his cart, side by side. The officer is helping him spell the street name.':'A fresh chalk line runs round the cart. The man who drew it is drinking a glass of tamarind juice.');
            const record=c.bg==='inspector'||giza&&h.c1_exit==='legal'&&h.c1_last==='file'||f.event_trunks==='tare';
            ask('A side street at Abdeen','An officer kneels at the wheel of a drinks cart. “I said behind the line.” The vendor lifts a wet rag. Two chalk lines run under the wheel. Neither man has noticed the second.',[
                ['Point out both lines.',()=>decide('line','Drinks seller','They wash the old marks away together. The officer redraws the boundary around the cart. “Where you’ve been all morning suits me.”')],
                ...(record?[['Compare the dates on the notices.',()=>decide('carbon','Duty officer','The officer checks his book. “They changed the loading bay on Monday.” He gives the vendor a carbon of the new order. “One copy for your cart and one for the next shift.”')]]:[])
            ]);
        }else if(id==='envelope'){
            if(f.event_envelope)return say('Youssef','He folds the last envelope and tucks it away. “If you see Samah, you never saw me.”');
            const receipt=giza&&h.c1_exit==='deal'&&h.c1_last==='receipt';
            ask('Across from the Nile Hotel','You recognize Joe by the way he counts on his knuckles. A man in a charcoal suit slides a thick envelope across the bench. Joe weighs it in his palm.',[
                ['Wait to see what comes out.',()=>decide('cards','Youssef','Place cards. One for every driver covering the wedding fares. “Make sure they put the men on the list,” Joe tells him. “Last time we all ate standing up.”')],
                ...(receipt||f.event_cab?[[receipt?'Ask who signs for the drivers.':'Ask about the man in the blue suit.',()=>decide('seats','Youssef',(receipt?'You remember a driver asking to photograph his own signature. Joe turns the envelope over. A seating plan.':'“Blue suit? First row.” He tips a stack of place cards into your hands.')+' “We’ve got two drivers eating out of their cars. Give me that pencil.” He finds two more places beside the band.')]]:[])
            ]);
        }
    }
    const ink='#211e34',gum='#f8bf59',coral='#d54a3d',rose='#f88885',cream='#fff3cb',sky='#79d9f8',
        vine='#236353',mint='#8decce',plum='#7a2c51',wood='#893c31',ochre='#d88746',shade='#2e203942';
    const C=CLOTH;
    const people={
        hawker:{skin:4,head:'turban',headCol:C.linen,top:C.malachite,topKind:'vest',legs:C.sand,face:'tache'},
        customer:{skin:2,head:'hijab',headCol:C.rose,robe:C.date},
        chauffeur:{skin:3,head:'cap',headCol:C.red,top:C.nile,topKind:'shirt',legs:C.navy,face:'tache'},
        uncle:{skin:2,hairCol:'#b5ac9f',hairStyle:'side',top:C.indigo,topKind:'jacket',legs:C.indigo,face:'glasses'},
        suit:{skin:1,hairCol:'#44333a',hairStyle:'side',top:C.black,topKind:'jacket',legs:C.black,tall:true},
        drummer:{skin:2,head:'fez',headCol:C.red,top:C.linen,topKind:'vest',legs:C.navy,face:'tache'},
        boy:{skin:2,hairStyle:'curls',hairCol:'#443535',kid:true,top:C.malachite,topKind:'tee',legs:C.sand},
        girl:{skin:3,hairStyle:'bun',hairCol:'#362535',kid:true,top:C.coral,topKind:'tunic',legs:C.date},
        seller:{skin:3,head:'skullcap',headCol:C.white,top:C.ochre,topKind:'vest',legs:C.olive},
        porter:{skin:3,head:'cap',headCol:C.navy,top:C.coral,topKind:'utility',legs:C.navy,face:'tache'}
    };
    const sheets=new Map();
    function sprite(key,cast){
        if(!people[key])return cast(key);
        if(!sheets.has(key))sheets.set(key,personSheet(people[key]));
        return sheets.get(key);
    }
    function valise(a,x,y,col){
        a.r(x-4,y-14,8,4,ink).hl(x-3,y-13,6,gum).r(x-10,y-12,21,13,ink).r(x-9,y-11,19,11,col)
            .hl(x-9,y-11,19,gum).hl(x-9,y-2,19,wood);
        for(const i of [-6,5])a.vl(x+i,y-10,10,ink).vl(x+i+1,y-10,9,ochre).r(x+i,y-7,2,2,cream);
    }
    function card(a,x,y){
        a.r(x-6,y-4,13,9,ink).r(x-5,y-3,11,7,cream).hl(x-4,y-2,7,wood).hl(x-4,y,9,wood).hl(x-4,y+2,6,wood);
    }
    function wheel(a,x,y){
        a.ell(x,y,5,5,ink).ell(x,y,3,3,wood).ell(x,y,2,2,gum).px(x,y,ink);
    }
    function rail(a,x,y,w,col){
        a.r(x,y,w,7,ink).r(x+1,y+1,w-2,5,col).hl(x+1,y+1,w-2,gum);
    }
    function paint(g,c,p,actor,cast,t,elapsed,night){
        const a=pa(g),f=c.f,done=f['event_'+p.id],r=DIR.right,l=DIR.left;
        const beat=round(1.5+1.5*sin(t*4)),slow=round(1.5+1.5*cos(t*2));
        function person(id,x,y,dir,walk=false,speaks=false){
            const sheet=sprite(id,cast);
            if(!speaks||walk)actor(g,{t},sheet,x,y,dir,walk?1:0,t*12,abs(x)%4);
            else{
                a.ell(x+1,y,10,3,shade);
                g.drawImage(GizaArt.preview(sheet,dir,'talk',x<0?beat:slow,t%4<.15),x-22,y-36);
            }
        }
        if(p.id==='oranges'){
            person('hawker',-22,-5,r,false,true);
            person('customer',23,1,l,false,true);
            a.ell(0,1,44,5,shade);
            rail(a,-19,-9,38,wood);wheel(a,-13,-2);wheel(a,13,-2);
            a.r(-2,-30,4,22,ink).vl(-1,-29,21,gum);
            const lift=done?0:beat-1;
            a.line(-13,-25-lift,13,-25+lift,ink).line(-13,-26-lift,13,-26+lift,gum).ell(0,-27,3,3,ink).ell(0,-27,2,2,gum);
            for(const d of [-1,1]){
                const x=d*12,y=-14+d*lift;
                for(const k of [-1,1])a.line(x,y-11,x+k*6,y,wood);
                a.ell(x,y,7,3,wood).hl(x-6,y-1,13,done==='pair'?sky:gum);
                if(d>0)for(let i=0;i<3;i++){
                    const u=x-3+i*3,v=y-3-i%2*3;
                    a.ell(u,v,2,2,'#f38120').hl(u-1,v-1,2,cream).px(u,v-3,vine);
                }
            }
            a.r(-45,-10,19,11,wood).r(-44,-9,17,9,ochre).hl(-44,-4,17,wood);
            for(let k=0;k<8;k++)a.ell(-42+k*2,-11-(k%3)*2,2,2,'#f97b22').px(-42+k*2,-12-(k%3)*2,gum);
            if(done==='mark')card(a,2,-14);
        }else if(p.id==='cab'){
            CairoStreets.vehicle(g,-21,14,0,1);
            if(!done){
                a.poly([[-2,-7],[16,-25],[19,-23],[3,-5]],ink).line(0,-8,16,-24,cream).vl(9,-16,11,ink);
                for(let j=0;j<4;j++){
                    const q=(t*.59+j/4)%1;
                    g.globalAlpha=1-q;
                    a.ell(1+round(sin(t*2+j)*3+q*6),-9-round(q*34),1+floor(q*5),1+floor(q*5),'#e0effbba');
                }
                g.globalAlpha=1;
                person('uncle',49,-3,l);valise(a,57,7,plum);
            }
            person('chauffeur',24,12,l,false,!done);
            if(done)a.r(14,-2,4,3,rose);
            a.r(-65,4,14,5,ink).r(-64,3,12,5,coral).r(-63,2,10,2,cream).hl(-61,0,6,ink);
        }else if(p.id==='chalk'){
            for(const k of [0,1]){
                if(done==='line'&&k===1)continue;
                const y=3+k*5;
                a.line(-43,y,29,y+1-k*6,'#fff2cebd').line(-43,y+1,29,y+2-k*6,'#f7d69a99');
            }
            person('seller',-18,-6,r,false,true);
            person('police',21,2,l,false,true);
            rail(a,-16,-10,27,vine);wheel(a,-8,-3);wheel(a,7,-3);
            a.r(-7,-26,12,16,ink).r(-6,-25,10,14,sky).r(-5,-21,8,9,wood).hl(-5,-22,8,coral).vl(-4,-23,10,cream)
                .r(-8,-28,14,3,ink).hl(-7,-27,12,gum).r(-3,-30,4,3,gum).hl(5,-15,5,ink);
            if(done==='carbon'){card(a,-10,-12);card(a,4,-12);}
            else if(done==='line')a.r(12,-15,5,6,cream).r(13,-14,3,4,wood);
            else card(a,13,-10-slow);
        }else if(p.id==='envelope'){
            a.ell(1,0,35,4,shade);
            for(const x of [-26,26])a.r(x,-12,4,14,ink);
            rail(a,-29,-15,60,wood);rail(a,-29,-7,60,ochre);
            person('joe',-16,3,r,false,true);
            person('suit',16,3,l,false,true);
            const x=done?-9:round(9-18*min(1,max(0,(elapsed-1)*.65)));
            a.r(x-7,-16,15,10,ink).r(x-6,-15,13,8,done?cream:gum).line(x-6,-15,x,-10,wood).line(x,-10,x+6,-15,wood).r(x-1,-12,3,3,coral);
            if(done)for(let i=0;i<3;i++)card(a,1+i*5,-6+i*2);
        }else if(p.id==='kite'){
            const wind=sin(t*1.8),x=round(-17+wind*16),y=round(-78+7*sin(t*2.6));
            person('girl',13,0,l);person('boy',-7,4,l);
            a.line(7,-10,0,-37,cream).line(0,-37,x,y+7,cream);
            for(const d of [-1,1])a.poly([[x,y-12],[x+d*10,y-2],[x,y+11]],d===1?gum:coral);
            a.vl(x,y-11,23,wood).hl(x-9,y-2,19,cream);
            for(let i=0;i<4;i++){
                const u=round(x-i*4+3*sin(t*1.7+i)),v=y+11+i*5;
                a.hl(u-2,v,5,i%2?cream:coral).px(u,v+1,wood);
            }
        }else if(p.id==='heights'){
            const home=f.ch2_tomb==='home';
            a.r(-7,-42,15,42,ink).r(-6,-41,13,40,home?gum:ochre).vl(-5,-41,40,cream);
            for(let i=0;i<5;i++)a.hl(-5,-37+i*7,10,ink).hl(-4,-36+i*7,7,cream);
            person('customer',-17,0,r,false,true);person('girl',13,1,l);
            const x=30+round(sin(t*1.1)*5);
            a.ell(x,1,9,2,shade).ell(x,-4,6,4,wood).ell(x-5,-8,4,4,ochre)
                .vl(x-8,-13,5,wood).vl(x-3,-13,5,wood).px(x-7,-8,ink).px(x-4,-8,ink).hl(x-6,-6,3,cream)
                .line(x+4,-6,x+8+beat,-10,wood).line(x+5,-6,x+8+beat,-9,wood);
            if(home)a.hl(-6,-5,12,coral);
        }else if(p.id==='trunks'){
            person('porter',-25,-6,r,false,true);person('customer',24,0,l,false,true);
            a.ell(0,1,29,4,shade);
            rail(a,-19,-9,37,wood);wheel(a,-14,-2);wheel(a,13,-2);
            valise(a,-7,-10,plum);valise(a,8,-8,vine);valise(a,done==='lift'?37:1,done==='lift'?2:-21,ochre);
            if(done==='tare')a.hl(-18,-6,29,cream).r(-1,-8,3,5,cream);

        }else{
            // A zaffa gathering in front of the hall. The brass goes inside
            // when the player booked the first dance there.
            const brass=f.ch2_band!=='dance';
            const step=min(1,elapsed*.22),slide=round(-25+step*26);
            const moving=step<1&&!Game.set.motion;
            g.save();g.translate(slide,0);
            person('customer',-29,-8,r,moving);
            person('seller',24,-8,r,moving);
            for(let i=-1;i<=1;i+=2)a.vl(i*25,-55,40,wood).vl(i*25+1,-55,40,gum);
            for(let i=-24;i<25;i++){
                const y=-55+round(7*(1-i*i/576));
                a.px(i,y,wood);
                if(i%6===0)a.vl(i,y,6,rose).ell(i,y+5,2,2,i%12?gum:cream);
            }
            person('girl',-47,6,r,moving);person('drummer',1,4,r,moving,true);
            a.ell(9,-6,8,7,wood).ell(10,-7,7,7,gum).ell(11,-7,6,6,cream)
                .line(1,-12,9,-9-beat*2,wood).line(2,-12,10,-9-beat*2,ink);
            if(brass){
                person('porter',42,2,r,moving,true);
                a.hl(47,-17,13,gum).hl(47,-16,13,ochre).poly([[54,-17],[63,-22],[63,-12]],gum).vl(63,-22,11,wood);
            }
            if(f.event_cab){
                person('uncle',-15,7,r,moving);
                if(f.event_cab==='lift')a.ell(-10,-7,2,2,coral).px(-10,-7,gum);
            }
            if(f.event_envelope==='seats'){
                card(a,28,-20);
                for(const u of [16,33]){
                    a.r(u,-5,14,4,wood).hl(u,-5,14,gum).vl(u+1,-5,9,wood).vl(u+11,-5,9,wood);
                }
            }
            for(let j=0;j<15;j++){
                const q=(t*.47+hash2(j,8))%1,x=round(hash2(j,2)*89-41+5*sin(q*6+j));
                a.r(x,-65+round(59*q),2,2,[gum,rose,cream,sky][j%4]);
            }
            g.restore();
        }
        if(night){
            const x=p.id==='cab'?-55:-35;
            a.r(x-3,-11,7,10,ink).r(x-2,-10,5,7,gum).r(x-1,-9,3,4,cream).hl(x-2,-13,5,ink);
            GizaArrival.halo(g,x,-7,29,'#ffc46f',.53);
        }
    }
    function layers(g,c,cx,cy,hour,list,car,actor,cast){
        for(const p of sites){
            const x=p.x-cx,y=p.y-cy;
            if(x< -94||x>Game.VW+94||y< -21||y>Game.VH+110||!active(c,p))continue;
            const v=visits.get(c),age=Game.set.motion?7:v&&v.p===p?v.t:4.6;
            const t=Game.set.motion?0:c.t+p.i*3;
            list.push([y,()=>{
                g.save();g.translate(x,y);
                paint(g,c,p,actor,cast,t,age,hour<6||hour>18.5);
                if(!car&&p.label&&!c.f['event_'+p.id]){
                    const j=-46+round(1.4*sin(t*2));
                    aSpeech(pa(g),j,t);
                }
                g.restore();
            }]);
        }
    }
    function aSpeech(a,y,t){
        a.r(-7,y-4,15,9,ink).r(-6,y-3,13,7,cream).hl(-5,y+5,4,ink).px(-5,y+6,ink).px(-4,y+4,cream);
        for(const x of [-4,0,4])a.r(x-1,y-1-(floor(t*3)%4===x/4+1?1:0),2,2,wood);
    }

    return {sites,update,active,nearby,use,layers,skirt};
})();
