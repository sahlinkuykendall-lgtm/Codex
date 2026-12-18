// The stationers' cart by the southern gate. Money flows through the same
// ledger as wages. Noura buys a single reproduction of each discovery.
const GizaMarket=(()=>{
    const {round,floor,min,max,hypot,sin,cos,PI}=Math;
    const ink='#18192f',edge='#39223b',wood='#774338',red='#ab3741',orange='#df6540',
        gold='#f5b94f',cream='#ffe4a5',paper='#fff3cf',teal='#126368',mint='#6ed8bc',
        cool='#9fbfd4',shadow='#0b1126',blue='#28334f';
    const foxPhoto='The three wadi foxes';
    const wares=[
        {key:'night_felt',name:'Felt soles',item:'Felt overshoes',price:240,min:180,
            desc:'Halve the noise of walking and running. Hold V to creep.'},
        {key:'night_lens',name:'Field lens',item:'Brass field lens',price:360,min:260,
            desc:'Spot wild tracks, survey clues and surface finds nearby.'},
        {key:'sold_wadi',name:'Fox notes',price:160,found:()=>!!sflag('wadi_record'),
            desc:'Notes from the fox den. Noura leaves out the location.',clue:'“Look how small these paw prints are.”'},
        {key:'sold_fox',name:'Fox portrait',price:210,found:()=>sflag('wadi_photo')||(Story.s.photos||[]).some(p=>p.what===foxPhoto),
            desc:'One print of the three foxes. Keep the original on your phone.',clue:'“You can take a picture with C. If they stay still.”'},
        {key:'sold_plate',name:'Contact print',price:300,found:()=>!!(sflag('night_negative')||sflag('obj_edition')),
            desc:'One copy of your chosen print. Your original stays with you.',clue:'“Some of those old negatives still print beautifully.”'},
    ];
    for(const w of wares)if(w.item)ITEM_INFO[w.item]={key:1,desc:w.desc+' Equipped.'};
    function coins(n){return n.toLocaleString('en')+' EGP';}
    function price(w){return sflag(w.key+'_deal')||w.price;}
    scene('night_trader',{
        speaker:'Noura',
        text:()=>sflag('night_cart')?'“You left a thumbprint on my cleanest lens. Come on then, let’s see what you’ve found.”':
            '“I follow the dig trucks. One week it’s pencils, the next it’s shoes.” Noura unfolds a green cloth over the tailgate. “The children at home collect pictures. If you’ve got any, I pay for copies.”',
        choices:[{text:'Look at the equipment.',onSelect:()=>shop(0)},
            {text:'Offer copies of discoveries.',onSelect:()=>shop(2)},
            {text:'Leave the cart.'}],
    });
    function shop(i){sflag('night_cart',true);Mini.open('stationer',{i},()=>{});}
    scene('night_wager',{
        speaker:'Badri',
        text:'A digger tips two dice out of a battered tobacco tin. “One each. Higher throw wins the stake. A tie costs nothing. We can play for practice, too.”',
        choices:[{text:'Sit down to play.',onSelect:()=>Mini.open('throw',{},()=>{})},{text:'Leave the dice.'}],
    });
    // One state machine for bids and outright purchases. A quote never
    // changes the balance. Space must confirm the actual transfer.
    function move(S,i){
        S.i=(i+wares.length)%wares.length;
        S.message='';S.confirm=false;S.offer=price(wares[S.i]);S.confirmAt=0;
    }
    MINIS.stationer={
        title:'NOURA’S CART',keys:'',
        howto:[['Up/down','Browse gear and prints.'],['Left/right','Adjust an offer.'],['Space','Make your offer. Press again to confirm.']],
        start({i}){const S={};move(S,i);return S;},
        update(S,dt,I){
            if(I.up||I.down){move(S,S.i+(I.up?-1:1));Sfx.move();return;}
            const w=wares[S.i], sale=!!w.found,p=price(w);
            if(sflag(w.key)||sale&&!w.found())return;
            if((I.right||I.left)&&!sale){
                S.offer=max(w.min-60,min(p,S.offer+(I.left?-20:20)));
                S.confirm=false;S.message='';Sfx.tick();return;
            }
            if(!I.ok)return;
            if(!S.confirm){
                if(!sale && S.offer<p){
                    const poor=S.offer<w.min;
                    const agreed=poor?min(p,w.min+20):S.offer;
                    sflag(w.key+'_deal',agreed);S.offer=agreed;
                    S.message=poor?'“You want my children to go hungry? I can do '+coins(agreed)+'.”':
                        '“Fair enough. I’ll hold that price for you.”';
                }else S.message=sale?'Noura gets one copy. You keep the original.':'Noura will fit this for you now.';
                if(!sale&&money()<S.offer){S.message='Need '+coins(S.offer-money())+' more. Bid lower or sell a copy.';Sfx.back();return;}
                S.confirm=true;S.confirmAt=S.t+.24;Sfx.ok();return;
            }
            if(S.t<S.confirmAt)return;
            if(!sale&&money()<S.offer){move(S,S.i);return;}
            sflag(w.key,true);
            storyPay(sale?w.price:-S.offer,sale?'Copy of '+w.name.toLowerCase():w.name);
            if(!sale)pocket(w.item,1,true);
            S.confirm=false;S.message=sale?'Copy sold. You received '+coins(w.price)+'.':w.desc;
            Sfx.ok();
        },
        draw(S,g,A,W,H){board(g,W,H,(a,w,h)=>stock(S,a,w,h));},
    };
    const stakes=[0,10,25,50];
    MINIS.throw={
        title:'BADRI’S DICE',keys:'',
        howto:[['Arrows','Play for free or set a stake.'],['Space','Roll once. Higher die wins. A tie costs nothing.']],
        start(){return {left:3,right:5,roll:0,index:0,reply:''};},
        update(S,dt,I){
            if(S.roll>0){
                const last=S.roll;
                S.roll=max(0,S.roll-dt);
                if(floor(last*10)!==floor(S.roll*10))Sfx.tick();
                if(!S.roll)Sfx.ok();
                return;
            }
            if(I.left||I.right||I.up||I.down){
                S.index=(S.index+((I.left||I.up)?3:1))%4;
                S.reply='';Sfx.move();return;
            }
            if(!I.ok)return;
            const stake=stakes[S.index];
            if(money()<stake){S.reply='Choose a smaller stake or play for free.';Sfx.back();return;}
            S.left=1+floor(Math.random()*6);S.right=1+floor(Math.random()*6);
            const d=Math.sign(S.left-S.right);
            S.roll=Game.set.motion ? .15 : .86;
            S.reply=!d?'A tie. No money changes hands.':
                (d>0?'You win':'Badri wins')+(stake?' '+coins(stake)+'.':' the practice round.');
            // Resolve once on the throw, even when leaving mid-animation.
            if(stake && d)storyPay(d*stake,'Dice with Badri');
            Sfx.tick();
        },
        draw(S,g,A,W,H){board(g,W,H,(a,w,h)=>dice(S,a,w,h));},
    };
    // A compact tabletop uses an integer pixel grid. Scale only when the
    // logical viewport is too small to lay out a full page at native size.
    let tablet;
    function board(g,W,H,paint){
        const w=max(316,min(412,W-10)),h=max(160,min(224,H-28));
        if(!tablet||tablet[0].width!==w||tablet[0].height!==h)tablet=mk(w,h);
        const [c,ctx]=tablet,a=pa(ctx);
        a.r(0,0,w,h,shadow).r(2,2,w-4,h-4,gold).r(3,3,w-6,h-6,wood).r(5,5,w-10,h-10,ink);
        for(let i=8;i<w-8;i+=7)for(const y of [6,h-8])a.hl(i,y,3,'#c88349');
        for(const x of [4,w-5])for(const y of [4,h-5])a.ell(x,y,2,2,wood).px(x,y,cream);
        paint(a,w,h);
        const sc=min(1,W/w,(H-27)/h),sw=round(w*sc),sh=round(h*sc);
        const x=(W-sw)>>1,y=26+((H-sh-26)>>1);
        const A=pa(g);
        A.r(0,0,W,H,'#191932');
        for(let i=0;i<H;i+=7)A.hl(0,i,W,'#1b2240');
        for(let u=5;u<W;u+=19)for(let v=0;v<H;v+=19){
            A.poly([[u,v],[u+4,v+4],[u,v+8],[u-4,v+4]],'#282843').px(u,v+4,'#5d4352');
        }
        g.save();g.imageSmoothingEnabled=false;g.drawImage(c,x,y,sw,sh);g.restore();
    }
    function say(a,s,x,y,col=paper,align='left'){
        Txt.draw(a.g,s,round(x),round(y),{col,align});
    }
    function lines(a,s,x,y,w,n=4,col=cool){
        Txt.wrap(s,w).slice(0,n).forEach((l,i)=>say(a,l,x,y+13*i,col));
    }
    function piece(a,x,y){
        a.ell(x,y+1,5,5,wood).ell(x,y,5,5,gold).ell(x,y,3,3,'#c87629')
         .vl(x,y-2,5,cream).hl(x-1,y+2,3,cream).hl(x-2,y-4,5,paper);
    }
    function headline(a,w,title){
        say(a,title,15,11,cream);
        piece(a,w-23-Txt.width(coins(money())),17);
        say(a,coins(money()),w-14,11,mint,'right');
        a.hl(13,29,w-26,'#5f4862');
    }
    function button(a,x,y,w,s,sel){
        a.r(x,y,w,19,sel?gold:blue).r(x+1,y+1,w-2,17,sel?teal:blue);
        say(a,s,x+w/2,y+3,sel?paper:cool,'center');
    }
    function stock(S,a,w,h){
        headline(a,w,'Night supplies');
        const sw=floor(w*.48),x=sw+11,W=w-x-14,H=h-70;
        const item=wares[S.i],sale=!!item.found,done=sflag(item.key),ok=!done&&(!sale||item.found());
        const spacing=floor((H-15)/5);
        let y=35;
        for(let i=0;i<wares.length;i++){
            const v=wares[i];
            if(i===2){say(a,'SELL COPIES',16,y+1,gold);y+=15;}
            const owned=sflag(v.key),available=!v.found||v.found();
            const val=owned?(v.found?'Sold':'Own'):available?String(price(v)):'—';
            if(i===S.i)a.r(10,y,sw-11,spacing-1,teal).vl(10,y,2+spacing-3,gold);
            else if(i%2===0)a.r(10,y,sw-11,spacing-1,'#212945');
            const cy=y+(spacing>>1)-6;
            say(a,v.name,16,cy,available||i===S.i?paper:cool);
            say(a,val,sw-6,cy,owned||v.found?mint:gold,'right');
            y+=spacing;
        }
        a.vl(sw+4,35,H-1,'#5f4862');
        const artH=h>=210?56:h>=190?43:33;
        a.r(x,35,W,artH,'#2a253c').hl(x,35,W,'#a95a3b').hl(x,34+artH,W,'#9b523a');
        for(let i=4;i<W-1;i+=8)a.vl(x+i,36,artH-2,'#382c40');
        product(a,S.i,x+(W>>1),35+(artH>>1));
        const cost=S.confirm?(sale?'Sell for ':'Pay ')+coins(S.offer)+'?':done?(sale?'Copy sold':'Equipped'):
            !ok?'Find the original':sale?'Pays '+coins(item.price):'Offer  ◄ '+coins(S.offer)+' ►';
        say(a,cost,x,38+artH,ok?gold:mint);
        const msg=S.message||(!ok&&!done?item.clue:item.desc);
        lines(a,msg,x,53+artH,W,floor((h-84-artH)/13));
        if(h>=209 && ok && !sale && !S.confirm && !S.message)
            say(a,'◄ ► Adjust offer',x,h-48,mint);
        const action=!ok?'':S.confirm?'SPACE Confirm':sale?'SPACE Offer copy':S.offer<price(item)?'SPACE Bargain':'SPACE Buy';
        a.hl(14,h-32,w-28,'#5f4862');
        say(a,'▲▼ Select',15,h-24,cool);
        say(a,'ESC Leave',w-15,h-24,cool,'right');
        if(ok)say(a,action,w/2,h-24,cream,'center');
    }
    function pip(a,x,y,k,col,size=2){
        if(k%2)a.ell(x,y,size,size,col);
        const d=size*3+2;
        for(const s of [-1,1]){
            if(k>=2)a.ell(x+s*d,y+s*d,size,size,col);
            if(k>=4)a.ell(x+s*d,y-s*d,size,size,col);
            if(k===6)a.ell(x+s*d,y,size,size,col);
        }
    }
    function die(a,x,y,k,redDie){
        const c=redDie?'#9d3546':'#e3ce9a',f=redDie?'#d65348':paper;
        a.r(x-17,y-14,35,33,shadow).r(x-15,y-15,31,33,c).r(x-16,y-13,33,29,c)
         .r(x-15,y-13,31,26,f).r(x-13,y-15,27,30,f)
         .hl(x-12,y-14,25,redDie?'#ff9675':'#ffffff').vl(x-14,y-12,24,redDie?'#ff9675':'#ffffff');
        pip(a,x,y,k,redDie?paper:edge);
    }
    function dice(S,a,w,h){
        headline(a,w,'High throw wins');
        const mid=w>>1,small=h<192,y=small?round((h-110)/2+32):round(h*.39);
        a.r(13,34,w-26,h-110,'#10303d').r(15,36,w-30,h-114,'#155057');
        for(let i=18;i<w-20;i+=6)a.hl(i,38,3,'#4e9583').hl(i,h-81,3,'#4e9583');
        const rolling=!!S.roll;
        for(const d of [-1,1]){
            const u=mid+d*round(w*.19),anim=rolling&&!Game.set.motion;
            const q=round(S.roll*100),k=anim?(q+(d===1?1:3))%6+1:d===1?S.right:S.left;
            if(small)say(a,d<0?'You':'Badri',d<0?25:w-25,y-2,cream,d<0?'left':'right');
            else say(a,d<0?'You':'Badri',u,42,cream,'center');
            a.ell(u,y+23,24,4,'#092941');
            die(a,u+(anim?round(cos(q*.15)*10):0),y+5-(anim?round(Math.abs(sin(q*.18))*(small?3:9)):0),k,d===1);
        }
        say(a,'vs',mid,y,mint,'center');
        say(a,rolling?'The dice roll…':S.reply||'Choose a stake. Ties cost nothing.',mid,h-73,cream,'center');
        const bw=floor((w-31)/4);
        stakes.forEach((v,i)=>button(a,13+i*(bw+2),h-55,bw,v?coins(v):'Free',S.index===i));
        say(a,'◄ ► Stake',15,h-25,cool);say(a,'SPACE Roll',mid,h-25,cream,'center');say(a,'ESC Leave',w-15,h-25,cool,'right');
    }
    function product(a,i,x,y){
        a.ell(x,y+13,35,4,'#130f28');
        if(i===0){
            for(let k=0;k<2;k++){
                const u=x-19+k*20,v=y-16+k*5;
                a.r(u,v,16,23,shadow).r(u-1,v+16,29,10,ink).r(u+1,v+14,24,8,wood)
                 .r(u+1,v,14,21,'#954531').r(u+3,v+2,9,17,'#bd6c39')
                 .r(u-1,v+1,18,5,gold).hl(u,v+1,15,cream).r(u+1,v+18,26,5,'#bb6530')
                 .hl(u+17,v+17,8,gold).hl(u,v+22,27,cream).hl(u,v+23,27,'#e6b77c');
                for(let j=0;j<3;j++)a.hl(u+9,v+8+j*3,6,cream);
                for(let j=0;j<6;j++)a.px(u+2+j*4,v+24,sandstone);
            }
        }else if(i===1){
            a.line(x+3,y+1,x+31,y+12,shadow);
            for(let j=-3;j<=3;j++)a.line(x+3,y+j+2,x+30,y+12+j,[edge,cream,gold,wood,wood,red,edge][j+3]);
            for(let j=0;j<4;j++)a.line(x+15+j*4,y+4+j*2,x+13+j*4,y+10+j*2,gold);
            a.ell(x-7,y,16,16,shadow).ell(x-7,y-1,15,15,gold).ell(x-7,y-1,13,13,wood)
             .ell(x-7,y-1,12,12,'#20435d').ell(x-8,y-3,10,9,teal).ell(x-10,y-6,6,4,mint)
             .line(x-16,y-5,x-9,y-11,paper).line(x-4,y+8,x+2,y+2,cream).px(x-4,y-7,paper);
        } else {
            a.r(x-29,y-12,49,30,wood).r(x-27,y-14,49,30,cream).r(x-22,y-16,47,29,paper)
             .r(x-19,y-14,41,22,i===4?'#47335b':'#bd8056');
            for(let u=-17;u<=19;u+=5)if(i===4){
                a.r(x+u,y-14,3,2,cream).r(x+u,y+6,3,2,cream);
            }
            if(i===4){
                for(const k of [-11,0,11])a.ell(x+k,y-6,3,3,'#d3bcdd').ell(x+k,y+2,5,3,'#9a92bc');
            }else{
                a.ell(x+13,y-8,5,5,gold);
                a.poly([[x-19,y+6],[x-4,y-10],[x+14,y+7]],wood)
                 .poly([[x-19,y+6],[x-4,y-10],[x-7,y+7]],gold);
                for(let k=0;k<(i===2?2:3);k++){
                    const u=x-11+k*10,v=y+3-(k%2)*3;
                    if(i===2){a.ell(u,v,2,1,edge).px(u-2,v-2,edge).px(u,v-3,edge).px(u+2,v-2,edge);}
                    else a.ell(u,v,4,3,edge).line(u-3,v,u-4,v-6,edge).line(u+3,v,u+4,v-6,edge)
                         .hl(u-2,v+1,5,cream).px(u-1,v,cream).px(u+1,v,cream);
                }
            }
            a.hl(x-17,y+10,23,wood).hl(x+11,y+10,8,red);
        }
    }
    const sandstone='#bc834e';
    function wheel(a,x,y){
        a.ell(x,y,8,8,shadow).ell(x,y,7,7,wood).ell(x,y,5,5,edge);
        for(let j=0;j<8;j++)a.line(x,y,x+round(6*cos(PI*j/4)),y+round(6*sin(PI*j/4)),sandstone);
        a.ell(x,y,2,2,gold).px(x,y,cream);
    }
    function roof(a,x,y,phase){
        a.r(x+3,y+13,74,36,edge).r(x+4,y+15,71,31,'#613836')
         .r(x+10,y+17,59,25,'#3a2434');
        for(let j=0;j<2;j++){
            const z=x+3+j*70;
            a.r(z,y+14,4,30,wood).vl(z,y+15,24,sandstone).r(z-2,y+22,8,10,edge)
             .r(z-1,y+23,6,7,gold).r(z,y+24,4,5,cream)
             .r(z+1,y+25+(sin(phase*6+j*3)>.2?1:0),2,4,paper);
        }
        for(let j=0;j<10;j++){
            const X=x+j*8,dx=round((x+40-X)*.19),even=j%2===0;
            const h=y+18+round(sin(phase*3+j*.7));
            a.poly([[X,y+14],[X+dx,y+3],[X+dx+8,y+3],[X+8,y+14]],even?'#1f9993':'#ecc47c')
             .r(X,y+13,8,h-y-13,even?teal:'#c38141').hl(X,y+12,8,even?mint:paper)
             .poly([[X,h],[X+7,h],[X+3,h+3]],even?teal:orange).px(X+3,h+3,gold);
        }
        a.hl(x+7,y+2,66,edge).hl(x+8,y+3,64,gold);
    }
    function cart(g,fr){
        const a=pa(g),time=Game.set.motion?0:Game.time;
        a.ell(41,54,38,5,'#160f203d');
        roof(a,1,0,time);
        // Rolled maps, polished brass, rows of little ink bottles.
        for(let j=0;j<5;j++){
            const u=14+j*4,v=27+j%3*4;
            a.r(u,v,4,17,wood).r(u,v+1,3,13,cream).hl(u,v,3,paper).hl(u,v+4,3,red);
        }
        g.drawImage(fr,29,17+round(.66*sin(time*2)));
        a.r(3,41,77,12,edge).r(4,42,75,9,wood).hl(4,42,75,gold);
        for(let j=0;j<4;j++){
            const u=52+j*5,v=38-(j%2)*3;
            a.r(u,v,5,6,shadow).r(u+1,v,3,5,j%2?teal:orange).r(u+1,v-2,3,2,gold).px(u+1,v+1,paper);
        }
        a.r(25,42,31,12,'#882f3d').hl(25,42,31,orange).hl(25,53,31,gold);
        for(let j=0;j<4;j++){
            const u=29+j*7;
            a.poly([[u-3,48],[u,45],[u+3,48],[u,51]],cream).px(u,48,teal).vl(u,54,2,sandstone);
        }
        wheel(a,14,52);wheel(a,68,52);
        a.ell(25,38,4,4,gold).ell(25,38,3,3,teal).line(23,38,25,36,mint).line(28,40,33,43,gold);
    }
    function blanket(g,fr){
        const a=pa(g);
        a.ell(25,41,25,5,'#160f203d');
        a.r(2,26,47,17,edge).r(3,27,45,15,orange).r(5,28,41,13,cream).r(7,29,37,11,teal);
        for(let i=0;i<7;i++)for(const v of [26,43])a.hl(5+6*i,v,3,gold);
        g.drawImage(fr,9,0);
        a.ell(13,32,7,3,edge).ell(13,30,6,2,gold).ell(13,30,5,1,wood);
        for(let k=0;k<2;k++){
            const u=21+8*k,v=35-2*k;
            a.r(u-3,v-4,7,7,ink).r(u-3,v-4,6,6,k?paper:orange)
             .px(u-2,v-3,ink).px(u+1,v,ink).px(u,v-2,ink);
        }
        a.r(38,23,6,10,edge).r(39,25,4,6,gold).r(40,26,2,4,paper);
    }
    let lens=[];
    function prepare(m){
        if(!area().giza||!m.outdoor||m.ents.some(e=>e.id==='night_trader'))return;
        function add(id,label,x,y,w,h,paint,look){
            const fr=personSheet(look).frames[DIR.down][0], [c,cg]=mk(w,h);
            paint(cg,fr);
            const e=World.addEnt(m,{id,script:id,label,x:x-(w>>1),y:y-18,w,d:18,
                spr:{c,ox:0,oy:20-h,footShadow:true},light:{x:0,y:-20,r:63,c:'#ffb749'}});
            e.custom=(g,cx,cy)=>{
                g.save();g.translate(round(e.x-cx),round(e.y-cy+20-h));
                paint(g,fr);g.restore();
            };
        }
        add('night_trader','Noura  /  Trade',1135,1600,82,62,cart,{
            skin:2,slim:true,head:'hijab',headCol:['#ffc470','#c34745','#742643'],topKind:'tunic',
            top:['#8fe8c9','#278c82','#295364'],legs:CLOTH.sand,shoe:wood});
        add('night_wager','Badri  /  Dice',1160,1690,52,48,blanket,{
            skin:3,robe:CLOTH.linen,head:'skullcap',headCol:CLOTH.red,face:'tache',shoe:wood});
        lens=m.ents.filter(e=>e.pickup || /^survey_|^wild_/.test(e.id||''));
    }
    function draw(g,m,cx,cy){
        if(!m.outdoor||!area().giza||!sflag('night_lens'))return;
        const A=pa(g),p=Game.player;
        for(const e of lens){
            if(e.gone||Game.taken[e.id]||e===Game.target)continue;
            if(e.id.startsWith('survey_')&&!e.spr.sparkle)continue;
            if(e.id.startsWith('wild_')&&sflag('wadi_record'))continue;
            const x=e.x+(e.w>>1),y=e.y+(e.d>>1);
            if(hypot(x-p.x,y-p.y)>155)continue;
            const u=round(x-cx),v=round(y-cy)-4;
            const d=Game.set.motion?11:round(12+sin(Game.time*4+u*.1)*1.5);
            for(const i of [-1,1])for(const j of [-1,1]){
                const U=u+d*i,V=v+d*j;
                A.line(U,V,U-i*4,V,mint).line(U,V,U,V-j*4,mint).px(U,V,paper);
            }
        }
    }
    return {prepare,draw};
})();
