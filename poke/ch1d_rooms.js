// Port Said, Chapter I-D. Street doors, canal views and rooms.
// The hotel, room 41 and the photo studio already have their own story furniture.
// The two vehicles get a return point when boarding, never a door on the water.
function c1dRoomDoors() {
    const door = (id, key, name, at = 'spr') => ['c1d_' + id, at, 'INT_' + key + '1D', name];
    return [
        door('agent','AGENT','Shipping agent'),
        door('cafe','CAFE','Waterfront café'),
        door('station','STATION','Station ticket hall'),
        door('church','CHURCH','The church',111/192),
        door('mosque','MOSQUE','The mosque'),
        door('lighthouse','LIGHTHOUSE','The old lighthouse'),
        door('barbershop','BARBER','Barbershop'),
        door('store','STORE','Department store'),
        door('customs','CUSTOMS','Old customs house'),
        door('kiosk','KIOSK','Kiosk'),
        door('fishmarket','MARKET','Fish market'),
        door('sca','SCA','Canal Authority'),
        door('gatehut','GATEHUT','Guard hut'),
        door('termoffice','TERM','Yard office'),
        ...Array.from({length:12},(_,i)=>door('house'+(i+1),'HOUSE'+(i+1)+'_',i===5?'Wedding reception':'Gallery house')),
        ...Array.from({length:5},(_,i)=>door('pfvilla'+(i+1),'VILLA'+(i+1)+'_','Port Fouad villa'))
    ];
}

(()=>{
    const ink='#1d2234', wood='#704133', pine='#144a54', linen='#fff1cf',
        brass='#d09349', amber='#ffe58d', rust='#bc4c37', cobalt='#304574',
        rose='#a34053', turquoise='#4fc5be', moss='#568660', tan='#cb9771';
    const walls = [
        ['#e0b682','#87583d','#54302d'], ['#c9dbc0','#48817b','#224756'],
        ['#e8b6a1','#a6554d','#69303b'], ['#ccd0cc','#50698a','#27364f'],
        ['#bab3a6','#796660','#433741'], ['#f1d698','#538157','#223e41']
    ];
    const leaves=['#9acd63','#5f9b4d','#267269'];
    const light = (a,x,y,w,h) => a.poly([[x,y],[x+w,y],[x+w-h/2,y+h],[x-h/2,y+h]],'#ffed9b23');
    const inspect = (label,text) => ({label,say:['System',text]});
    function diamond(a,x,y,w,h,c){
        a.poly([[x-w,y],[x,y-h],[x+w,y],[x,y+h]],c);
    }
    function wainscot({A:a,pw:w,W:h},i){
        const [base,trim,shade]=walls[i];
        a.r(7,0,w-14,h,base).r(7,0,w-14,7,shade).r(7,3,w-14,3,trim)
         .hl(7,4,w-14,brass).hl(7,7,w-14,'#4420333b')
         .r(7,h-15,w-14,15,shade).r(7,h-16,w-14,2,trim).hl(7,h-16,w-14,linen);
        for(let u=10;u<w-16;u+=24) a.r(u,h-13,Math.min(22,w-10-u),10,trim).hl(u,h-3,20,'#fadd9240');
        a.r(7,h,w-14,6,'#4f282932').r(7,h,w-14,2,'#26172839');
        for(const x of [8,w-16])a.r(x,6,8,h-6,shade).r(x+1,6,5,h-6,trim).vl(x+1,6,h-6,'#ffefcf52');
    }
    // The view on individual panes deliberately changes. High sun, evening and the
    // yellow quay lights at night share the same railing and waterline.
    function windowView({A:a,W},x,w,variant=0,night=false) {
        const dusk = variant%3===2;
        const trim = night?'#637898':wood;
        a.r(x-4,8,w+8,40,trim).r(x-2,9,w+4,37,linen)
         .r(x,11,w,34,night?'#283052':dusk?'#ee956e':'#81c9dc')
         .r(x,22,w,10,night?'#47476d':dusk?'#ffcc7d':'#dbefde')
         .ell(x+13,20,6,6,night?'#c9dded':'#fff4ae');
        for(let i=0;i<w-6;i+=7){
            const h=3+(i*11+variant)%7;
            a.r(x+i,31-h,7,h,night?'#181d37':dusk?'#a16166':'#829aa7');
            a.px(x+i+2,33-h,night?amber:linen).px(x+i+5,33-h,'#453853');
        }
        a.r(x,31,w,13,night?'#17344e':'#257899').hl(x,31,w,night?'#44709b':'#bce5de');
        for(let i=0;i<w-5;i+=3)a.hl(x+i,32+(i*7)%11,3+(i&1),night?i%2?'#346585':'#efac55':'#82cfcc');
        if(variant>=10){
            for(let j=0;j<w-15;j+=16){
                const u=x+j,h=19+(j+variant)%7;
                a.r(u,h,15,43-h,[tan,'#cf8b61','#f7ce94'][j%3]).hl(u,h,15,wood);
                for(const k of [u+2,u+9])a.r(k,h+3,4,7,pine).vl(k+2,h+4,6,linen);
                a.hl(u,h+12,15,wood).hl(u,h+9,15,pine);
                for(let k=1;k<=13;k+=3)a.vl(u+k,h+9,3,pine);
            }
        }else if(w>=72&&variant%3===1){
            const u=x+(w>>1);
            a.vl(u,12,23,wood).poly([[u-1,13],[u-18,31],[u-1,31]],linen)
             .poly([[u+2,18],[u+13,31],[u+2,31]],amber)
             .poly([[u-20,34],[u+17,34],[u+13,38],[u-15,38]],wood).hl(u-19,34,35,rust);
        }else if(w>=72){
            const u=x+(w>>1)-22;
            a.poly([[u,32],[u+46,32],[u+39,38],[u+4,38]],ink).hl(u+4,37,36,rust)
             .r(u+3,23,9,9,linen).r(u+5,20,2,3,ink).hl(u+4,25,7,cobalt).vl(u+37,23,9,ink);
            for(let i=0;i<4;i++)a.r(u+13+i*7,28,6,4,[rust,brass,pine,rose][i]).hl(u+13+i*7,28,6,linen);
            a.r(u+19,24,7,4,rose).r(u+27,24,6,4,moss);
        }
        const n=Math.ceil(w/34);
        for(let j=1;j<n;j++)a.r(x+(w*j/n|0),10,2,35,trim).vl(x+(w*j/n|0),11,34,linen);
        a.hl(x,17,w,trim).hl(x,18,w,linen).r(x-5,45,w+10,3,trim).hl(x-5,45,w+10,linen);
        if(!night)for(let i=0;i<n;i++)light(a,x+i*w/n,W,w/n-3,Math.min(x*2-16,44));
    }
    function carpet(a,x,y,w,h,i=0) {
        const edge=[pine,'#663550','#394567','#864241','#77552f'][i%5];
        const cloth=['#248283','#b2555a','#5378a0','#c16d42','#c18837'][i%5];
        const u=x+(w>>1), v=y+(h>>1);
        for(let j=2;j<w-2;j+=3)a.vl(x+j,y-2,h+4,tan);
        a.r(x,y,w,h,edge).r(x+2,y+2,w-4,h-4,brass).r(x+3,y+3,w-6,h-6,edge)
         .r(x+7,y+7,w-14,h-14,cloth);
        for(let j=6;j<w-6;j+=8)for(const k of [y+5,y+h-5])diamond(a,x+j,k,2,2,linen);
        for(const dir of [-1,1]) {
            diamond(a,u+dir*(w>>2),v,10,8,edge);
            diamond(a,u+dir*(w>>2),v,5,4,amber);
            diamond(a,u+dir*(w>>2),v,2,2,cloth);
        }
        const r=Math.min(18,(h>>1)-9);
        diamond(a,u,v,r+1,r,brass);diamond(a,u,v,r-1,r-2,edge);
        diamond(a,u,v,r-6,r-7,cloth);diamond(a,u,v,4,3,linen);
    }
    function sconce(a,x){
        a.ell(x,24,13,16,'#ffda702d').ell(x,24,8,11,'#fff19550')
         .vl(x,3,13,ink).r(x-2,13,5,3,brass).r(x-5,16,11,2,wood)
         .r(x-4,18,9,11,brass).r(x-3,18,7,10,amber).r(x-2,19,3,8,linen)
         .r(x-4,28,9,2,wood).vl(x,30,3,brass);
    }
    function sprite(w,d,up,draw){
        const st=stage(w,d,up);
        draw(st.A,st.x,1);
        return fit(st,{solid:[0,0,w,d]});
    }
    function bench(color=wood){
        return sprite(58,13,14,(a,x,y)=>{
            a.r(x,y,58,13,wood).r(x+2,y+2,54,10,color).hl(x,y,58,tan)
             .r(x,y+13,58,8,color).hl(x,y+13,58,'#ffffff75').r(x,y+21,58,3,wood);
            for(const u of [x+1,x+53])a.r(u,y+10,4,17,wood).hl(u,y+10,4,brass);
            for(let u=x+7;u<x+53;u+=11)a.px(u,y+6,brass);
        });
    }
    function flower(a,x,y,c){
        for(let i=0;i<7;i++){
            const u=x+i*3-9,v=y-9-(i*5)%7;
            a.line(x,y,u,v,moss).ell(u,v+2,3,2,leaves[i%3]).ell(u,v,2,2,c).px(u-1,v-1,linen).px(u,v,amber);
        }
    }
    function pot(c=rose){
        return sprite(24,10,21,(a,x,y)=>{
            flower(a,x+12,y+17,c);
            a.poly([[x+4,y+18],[x+20,y+18],[x+17,y+30],[x+7,y+30]],wood)
             .r(x+4,y+17,16,3,rust).hl(x+4,y+17,16,tan).r(x+7,y+20,9,8,rust).hl(x+7,y+23,9,amber);
        });
    }
    function hamper(type=0){
        return sprite(46,22,14,(a,x,y)=>{
            a.r(x+2,y+11,42,24,wood).r(x,y+8,46,16,brass).r(x+2,y+9,42,13,wood);
            for(let i=0;i<15;i++){
                const u=x+6+i%5*8,v=y+7+Math.floor(i/5)*5+(i%3);
                a.ell(u,v,4,4,[['#dc762b','#ffd249','#df572c'],leaves,['#ce91a0','#833b44',rust]][type][i%3])
                 .hl(u-2,v-2,2,linen).hl(u+1,v-3,2,moss);
            }
            for(let j=0;j<3;j++)a.r(x+1,y+21+j*5,44,4,'#a86437').hl(x+1,y+21+j*5,44,tan);
            for(const u of [x+3,x+39])a.r(u,y+20,4,16,brass).px(u+2,y+22,ink).px(u+2,y+33,ink);
        });
    }
    function card(a,x,y,w=18,h=12){
        a.r(x,y,w,h,wood).r(x+1,y+1,w-2,h-2,linen).r(x+3,y+3,w-6,2,cobalt);
        for(let j=6;j<h-2;j+=3)a.hl(x+3,y+j,w-7,tan);
        a.r(x+w-7,y+h-5,4,3,rust);
    }
    function chest(extra=false){
        return sprite(46,24,20,(a,x,y)=>{
            a.r(x,y,46,44,wood).r(x+2,y+1,42,17,tan).r(x+2,y+20,42,22,'#a06741');
            for(let j=0;j<3;j++)a.hl(x+2,y+22+j*7,42,'#734735').hl(x+2,y+23+j*7,42,'#bd754a');
            a.hl(x,y,46,linen).hl(x,y+18,46,amber);
            for(const u of [x+4,x+38])a.r(u,y,4,44,extra?pine:ink).vl(u,y+1,16,'#98adb2').px(u+2,y+22,brass);
            if(!extra)card(a,x+11,y+4,22,12);
            else {
                a.r(x+11,y+6,19,4,wood).hl(x+10,y+6,17,ink).r(x+26,y+5,4,5,linen).hl(x+12,y+11,16,linen);
                for(let i=0;i<4;i++)a.vl(x+14+5*i,y+18,5,pine).r(x+13+5*i,y+21,3,2,'#73ce71');
            }
            a.r(x+11,y+26,10,9,linen).vl(x+14,y+28,5,ink).vl(x+18,y+28,5,ink)
             .r(x+29,y+30,5,7,rust).hl(x+29,y+30,5,amber);
        });
    }
    function chart(a,x,y){
        a.r(x-3,y-3,78,37,wood).r(x-2,y-2,76,35,brass).r(x,y,72,31,'#99cbd1')
         .poly([[x,y+7],[x+72,y+7],[x+72,y+31],[x,y+31]],'#f3d294')
         .poly([[x+31,y+4],[x+41,y+5],[x+47,y+20],[x+62,y+31],[x+48,y+31]],'#699fbd')
         .line(x+36,y+6,x+45,y+26,rose).line(x+45,y+26,x+53,y+30,rose);
        for(let i=0;i<4;i++)a.r(x+34+i*3,y+6+i*6,4,3,linen).hl(x+12+i*3,y+7+i*6,18,wood);
        a.vl(x+61,y+10,8,ink).hl(x+57,y+14,9,ink);diamond(a,x+61,y+14,2,4,rose);
    }
    // Room-scoped helpers keep story IDs attached to their actual entrances.
    function room(key,name,tw,th,style,palette,draw){
        ROOMS['INT_'+key+'1D']={name,tw,th,style,build(ctx){
            const {map,A:a,put,pw,ph}=ctx, m=pw>>1;
            if(palette!==null)wainscot(ctx,palette);
            const actor=(x,y,id,label,look,script)=>{
                const e=personAt(map,x,y,id,label,look,0);
                if(script)e.script=script;
                return e;
            };
            const mention=(x,y,sprite,label,text)=>put(x,y,sprite,null,inspect(label,text));
            const use=(x,y,sprite,id,label)=>put(x,y,sprite,id,{label,script:id});
            const view=(x,w,v,night)=>windowView(ctx,x,w,v,night);
            const mat=(cy,w,h,i=0)=>carpet(a,m-(w>>1),cy-(h>>1),w,h,i);
            draw({...ctx,m,a,actor,mention,use,view,mat});
        }};
    }
    LOOKS.c1d_clerk={skinCol:SKINS[5],top:CLOTH.linen,topKind:'shirt',legs:CLOTH.indigo,hairStyle:'short',hairCol:HAIRS[1],face:'glasses'};
    LOOKS.c1d_dieter={skinCol:SKINS[1],top:CLOTH.indigo,topKind:'jacket',legs:CLOTH.grey,hairStyle:'short',hairCol:HAIRS[7],face:'glasses',tall:true};

    // Maritime & General. The upstairs office is reached through the public
    // office, so the return point is a strip of clear floor below its stair.
    scene('c1d_upstairs',{
        speaker:'System',
        text:()=>sflag('c1d_hook')?'The corner suite. A brass plate reads D. KERN. His visiting card fits exactly in the empty space below it.':
            'A frosted glass door. “Upstairs is for our clients,” the clerk says. “You can leave anything for them with me.”',
        get choices(){
            return sflag('c1d_hook')?[
                {text:'Take the stairs to the corner office.',onSelect:()=>{
                    const stair=Game.map.ents.find(e=>e.id==='c1d_upstairs');
                    c1dStairs('INT_DIETER1D',[stair.x+20,stair.y+38]);
                }},
                {text:'Stay downstairs.'}
            ]:[{text:'Step away.'}];
        }
    });
    room('AGENT','MARITIME & GENERAL',12,8,'planks',1,({a,map,m,ph,pw,put,wall,actor,view,mat,use,mention})=>{
        chart(a,m-36,12);view(37,67,1);view(pw-104,67,2);
        for(const u of [m-58,m+58])sconce(a,u);
        mat(165,136,76,0);
        actor(m,91,'c1d_clerk','Shipping clerk','c1d_clerk','c1d_clerk');
        put(m-39,96,FURN.bigDesk(),null,{label:'Shipping papers',script:'c1d_clerk'});
        put(21,62,FURN.cabinet(true));put(47,62,FURN.cabinet(false));
        mention(78,64,FURN.printer(),'Carbon copies','The printer makes a pink copy for dispatch and a blue one for the port. The pink tray is empty.');
        use(pw-72,85,FURN1D.stairs(),'c1d_upstairs','Corner office');
        mention(20,ph-80,bench('#396a7a'),'The waiting list','A list of names under a bent clip. Three beside yours have little ships drawn next to them. The last one is sinking.');
        actor(91,ph-70,'c1d_translate','French officer',{skinCol:SKINS[4],top:CLOTH.linen,topKind:'jacket',legs:CLOTH.indigo,head:'cap',headCol:CLOTH.indigo,face:'tache',tache:'#805837'},'c1d_translate');
        put(pw-51,ph-56,FURN.plant());put(pw-89,ph-72,FURN.cooler(),null,{label:'Water',script:'c1d_basin'});
        put(22,115,FURN.fan());
    });
    room('DIETER','D. KERN  /  LOGISTICS',11,7,'planks',3,({a,m,pw,ph,put,wall,use,mention,view,mat})=>{
        view(m-65,130,2);
        sconce(a,m-85);sconce(a,m+85);
        WALLART.clock(a,51,24);
        mat(153,154,76,2);
        mention(m-39,84,FURN.bigDesk(),'Appointment book','Two inks. Blue is for ships. Red is for people. The only name in red on the entire page has been pressed so hard into the paper you can read it three pages down. Yours.');
        put(m-7,73,FURN.chair(true));
        put(24,61,FURN.shelf());
        use(pw-53,66,FURN.safe(),'c1d_ledger','Office safe');
        mention(24,ph-70,FURN1D.sofa([tan,'#975944',wood]),'Leather case','A flat case on the cushions. Nothing valuable inside. A small cut in the lining where a pen leaked, and a row of spare nibs.');
        put(pw-70,ph-76,FURN.teaTable());put(pw-37,ph-80,pot(linen));
    });
    room('CAFE','WATERFRONT CAFÉ',13,8,'villa',5,({a,pw,m,ph,view,mat,put,actor,mention})=>{
        for(const x of [38,m-50,pw-119])view(x,x===m-50?100:81,0);
        for(const x of [m-70,m+70])sconce(a,x);
        mat(152,124,74,3);
        const man=actor(m,98,'c1d_dieter','Dieter Kern','c1d_dieter','c1d_dieter');
        // This room can be visited before, during and after the appointment.
        // Visibility follows the appointment, even when a room is cached.
        const absent=()=>!sflag('c1d_papers')||!!sflag('c1d_hook');
        Object.defineProperty(man,'gone',{get:absent});
        const table=mention(m-13,103,FURN.teaTable(),'Table by the window','A little brass table, two tiny cups and an excellent view of every person coming into the café.');
        Object.defineProperty(table,'script',{get:()=>absent()?null:'c1d_dieter'});
        put(m-7,82,FURN.chair(true));
        actor(pw-82,96,'c1d_cafeman','Waiter','c1d_cafeman','c1d_cafe');
        put(pw-130,103,FURN1D.deskTall(105),null,{label:'Food and drinks',script:'c1d_cafe'});
        put(pw-46,66,FURN1D.coffee());
        put(26,67,FURN.tv());put(61,72,FURN.fan());
        for(const x of [68,pw-75]) {
            put(x-14,ph-83,FURN.teaTable(),null,{label:'Tea and coffee',script:'c1d_cafe'});
            put(x-34,ph-78,FURN.stool());put(x+19,ph-78,FURN.stool());
            put(x-10,ph-50,pot(amber));
        }
        mention(45,116,bench('#bc6650'),'Domino players','Men have kept score along the back of the bench with a key. One long uninterrupted line goes straight off the end.');
    });

    room('STATION','PORT SAID  /  TICKETS',13,8,'maqam',3,({a,m,pw,ph,put,wall,actor,mention})=>{
        for(const q of [m-112,m+28]){
            a.r(q,10,84,32,ink).hl(q,10,84,brass);
            for(let j=0;j<5;j++)for(let i=0;i<14;i++)
                a.r(q+i*5+6,14+j*5,i%3===2?2:4,3,i===5||i===10?'#516174':(i+j)%4?amber:brass);
        }
        for(const x of [42,pw-42])sconce(a,x);
        a.ell(m,24,19,19,ink).ell(m,24,17,17,brass).ell(m,24,15,15,linen);
        for(let i=0;i<12;i++)a.ell(m+Math.round(Math.cos(i*Math.PI/6)*12),24+Math.round(Math.sin(i*Math.PI/6)*12),1,1,ink);
        a.vl(m,12,13,ink).line(m,24,m-7,19,ink);
        a.ell(m,24,2,2,rust);
        actor(m,84,'c1d_train','Ticket clerk',{...LOOKS.c1d_deskman,skinCol:SKINS[7],head:'cap',headCol:CLOTH.indigo},'c1d_train');
        put(m-50,91,FURN1D.deskTall(100),null,{label:'Tickets to Cairo',script:'c1d_train'});
        for(let i=0;i<2;i++){
            const x=i?pw-98:40;
            put(x,82,bench(pine));
            mention(x,ph-99,bench(pine),'Waiting room',i?'A thermos, still warm. Someone has tucked the paper ticket under it so the wind will leave it alone.':'A boy has drawn a train on the seat with a piece of chalk. Every window has a face in it.');
            put(x+18,ph-50,FURN.trunk());
        }
        for(let j=0;j<6;j++)for(const d of [-1,1])diamond(a,m+43*d,ph-40-j*16,4,3,cobalt);
    });
    room('CONTAINER','VSSU 417882',10,8,'planks',null,({a,m,pw,ph,put,wall,mention,use})=>{
        a.r(6,0,pw-12,56,'#26354c').r(8,5,pw-16,45,'#465e77');
        for(let x=15;x<pw-10;x+=15)a.r(x,5,6,45,'#374258').vl(x+6,5,45,'#718393');
        a.r(8,56,pw-16,ph-77,'#10163488').r(8,53,pw-16,5,ink);
        a.r(m-56,8,112,34,'#111f30').r(m-55,9,110,32,'#35546b')
         .hl(m-55,9,110,'#92c0c7').r(m-46,12,92,2,brass);
        Txt.draw(a.g,'VSSU 417882',m,20,{align:'center',col:linen});
        for(const d of [-1,1]){
            const x=m+104*d;
            a.ell(x,24,26,21,'#efa75524').ell(x,24,17,15,'#ffdb6a4c').r(x-11,20,22,9,ink)
             .r(x-10,21,20,6,'#ef9635').r(x-8,22,16,3,amber);
            light(a,x-15,57,42,58);
            for(let k=0;k<2;k++)for(let j=0;j<3;j++){
                const xx=d<0?16+k*50:pw-62-k*50,y=70+j*55;
                mention(xx,y,chest(),'Loan case '+(1+j+k*3+(d>0?6:0)),[
                    'Foam cut to fit a row of little blue figures. The seal matches the shipping list.',
                    'A padded tray for a limestone fragment. The number is written twice, once on the case and once on the felt.',
                    'The signed condition report is tucked under the straps. A tiny drawing marks an existing chip on the rim.',
                    'A red wax seal. Someone pressed a thumb into it while it was still warm.',
                    'A strip of humidity paper under a clear plastic window. The squares have all stayed blue.',
                    'A manifest in French. Each item has its dimensions in centimetres and a carefully drawn outline.'
                ][j+k*3]);
            }
        }
        for(const x of [m-60,m+58])a.r(x,57,2,ph-79,'#897969').vl(x+2,57,ph-79,'#4f4349');
        a.poly([[m-16,ph-21],[m+16,ph-21],[m+56,97],[m-44,97]],'#fbe48726');
        use(m-23,96,chest(true),'c1d_crate','Case without a label');
    });
    room('FERRY','THE CANAL FERRY',12,7,'steel',null,({a,m,ph,pw,put,mention,actor})=>{
        a.r(0,0,pw,56,'#17223d').r(0,25,pw,31,'#19486a').ell(65,10,6,6,'#fff1af');
        for(let i=0;i<pw-7;i+=7){
            const h=3+(i*13)%14;
            a.r(i,26-h,7,h,'#0f172e').px(i+1,28-h,brass).px(i+4,28-h,amber)
             .hl(i,27+i%18,4,'#4b7c92').hl(i+1,26+i%9,2,brass);
        }
        for(const u of [m-113,m+16]){
            a.r(u,20,98,9,ink).r(u+8,13,24,10,linen).r(u+10,15,20,3,cobalt);
            for(let i=0;i<6;i++)a.r(u+34+i*10,15,9,7,[rust,pine,brass][i%3]);
        }
        for(let i=4;i<pw;i+=28)a.r(i,28,3,32,linen).vl(i+3,29,31,cobalt);
        a.r(0,28,pw,3,linen).hl(0,30,pw,tan).hl(0,44,pw,linen);
        for(const x of [56,pw-56]){
            a.ell(x,39,13,13,rust).ell(x,39,8,8,'#17223d');
            for(const d of [-1,1])a.r(x-2,37+10*d,5,5,linen).r(x-2+10*d,37,5,5,linen);
            put(x-28,77,bench('#3d687c'));put(x-28,ph-68,bench('#3d687c'));
        }
        put(pw-75,115,FURN1D.coffee(),null,{label:'Tea on the ferry',script:'c1d_tea'});
        mention(50,116,FURN.trunk(),'Luggage','Three suitcases tied together with washing line. A brass bell on the knot.');
        const rider=actor(92,90,'c1d_passenger','Passenger',{...LOOKS.c1d_pfwoman,headCol:CLOTH.ochre});
        rider.say=['Passenger','She makes room for you on the bench without looking round.'];
        actor(m,96,'c1d_deck','Magdy Hanna','c1d_magdy','c1d_deck');
        a.r(m-20,ph-20,40,20,ink).hl(m-20,ph-20,40,brass);
        a.poly([[m-7,ph-14],[m+7,ph-14],[m,ph-5]],amber);
    });

    // Anchors in the inherited rooms and the guest room's rest action.
    // Preserve bill payment, room keys, desk dialogues, the camera gear and stairs.
    function furnish(id,fn) {
        const room=ROOMS[id],build=room.build;
        room.build=ctx=>{
            build(ctx);
            fn(ctx);
        };
    }
    furnish('INT_ROOM1D',ctx=>{
        const {A:a,map,pw,ph,put}=ctx,m=pw>>1;
        const bed=map.ents.find(e=>e.label==='The Bed');
        bed.id=bed.script='c1d_bed';
        wainscot(ctx,3);windowView(ctx,m-61,122,1);
        for(const x of [m-86,m+86])sconce(a,x);
        WALLART.clock(a,38,24);
        put(63,66,FURN.lamp());put(66,ph-56,pot(linen));
        card(a,pw-60,19,31,16);
    });
    furnish('INT_HOTEL1D',ctx=>{
        const {A:a,pw,ph,put}=ctx,m=pw>>1;
        wainscot(ctx,0);windowView(ctx,pw-120,96,0);
        for(const x of [122,pw-143])sconce(a,x);
        WALLART.photos(a,40,14);
        a.ell(m-4,27,17,17,wood).ell(m-4,27,15,15,brass).ell(m-4,27,13,13,linen);
        a.vl(m-4,16,11,ink).line(m-4,27,m+4,31,ink).ell(m-4,27,2,2,wood);
        put(pw-42,ph-66,pot(rose));put(pw-110,ph-67,bench(pine));
        put(111,ph-67,FURN.teaTable());
    });
    furnish('INT_STUDIO',ctx=>{
        const {A:a,pw,ph,put}=ctx;
        wainscot(ctx,2);
        WALLART.photos(a,136,12);
        sconce(a,122);sconce(a,pw-22);
        chart(a,212,14);
        carpet(a,21,ph-100,105,58,1);
        put(34,ph-68,bench('#864058'));
        put(115,ph-50,pot(linen));
    });
    function arch(a,x,y,w,h,c){
        const r=w>>1;
        a.ell(x,y+r,r,r,c).r(x-r,y+r,w+1,h-r,c);
    }
    function tracery(a,x,y,red){
        a.ell(x,y,19,19,ink).ell(x,y,18,18,brass).ell(x,y,17,17,cobalt);
        for(let j=0;j<8;j++){
            const u=Math.round(11*Math.cos(j*Math.PI/4)),v=Math.round(11*Math.sin(j*Math.PI/4));
            a.ell(x+u,y+v,4,4,ink).ell(x+u,y+v,3,3,j%2?red:turquoise)
             .px(x+u-1,y+v-1,linen).line(x,y,x+u*.7,y+v*.7,brass);
        }
        a.ell(x,y,6,6,ink).ell(x,y,5,5,red).ell(x,y,3,3,amber);
    }
    room('CHURCH','THE CHURCH',12,8,'maqam',0,({a,m,pw,ph,mention,wall,mat,put})=>{
        tracery(a,m,28,rose);
        for(const d of [-1,1]){
            for(const offset of [67,132]){
                const x=m+d*offset;
                arch(a,x,8,22,37,wood);arch(a,x,10,18,34,cobalt);
                for(let j=-1;j<=1;j++)for(let k=0;k<4;k++)
                    diamond(a,x+j*5,17+7*k+Math.abs(j)*4,3,4,(k+j)%2?rust:turquoise);
                light(a,x-9,57,18,Math.min(79,x*2-34));
            }
            sconce(a,m+d*96);
            put(m+d*90-12,68,pot(linen));
            for(let j=0;j<3;j++)put(m+d*87-29,111+j*40,bench('#915842'));
        }
        wall(m-24,48,null,inspect('The rose window','A circle of sea glass. The deep greens come from old bottles, the pale blues from a liner’s broken saloon windows.'));
        mat(160,66,142,1);
        mention(m-16,76,sprite(32,13,24,(a,x,y)=>{
            a.r(x+2,y+16,28,21,wood).hl(x,y+14,32,brass).r(x,y+15,32,3,tan);
            for(let j=0;j<5;j++){
                const u=x+4+6*j,v=y+5+(j*5)%7;
                a.r(u-1,v,3,y+15-v,linen).ell(u,v-3,1,2,amber).px(u,v-3,linen);
            }
            a.r(x+15,y+20,2,14,brass).hl(x+11,y+24,10,brass);
        }),'Candles','A thin taper for each crew member still at sea. One has burned down to the socket and a fresh wick is waiting beside it.');
    });
    room('MOSQUE','THE PRAYER HALL',12,8,'maqam',1,({a,m,ph,pw,wall,put,mention})=>{
        for(let k=-2;k<=2;k++){
            const x=m+k*65;
            arch(a,x,3,46,53,wood);arch(a,x,5,42,49,brass);arch(a,x,7,36,48,pine);
            if(k)tracery(a,x,29,moss);
            else {arch(a,x,11,24,44,'#102e3b');sconce(a,x);}
            for(let i=0;i<2;i++){
                const y=94+i*63;
                a.r(x-26,y-19,52,51,pine).r(x-24,y-17,48,47,'#398476');
                arch(a,x,y-16,32,41,pine);arch(a,x,y-13,26,38,'#39716c');
                diamond(a,x,y+9,7,9,brass);diamond(a,x,y+9,4,5,linen);
            }
        }
        wall(m-24,48,null,inspect('The mihrab','The niche faces Mecca. Across the courtyard someone has lined up a row of tiny shoes beside a pair of enormous work boots.'));
        mention(20,ph-55,FURN.shelf(),'A small library','The same schoolboy’s name in five books. Each year his handwriting gets a little less shaky.');
        put(pw-52,ph-49,pot(linen));
    });

    room('LIGHTHOUSE','THE OLD LIGHTHOUSE',9,7,'maqam',4,({a,m,pw,ph,wall,use,view,mention,put})=>{
        view(m-48,96,2);
        for(const x of [31,pw-31])sconce(a,x);
        for(let r=62;r>=47;r-=5)a.ell(m,135,r,r*.74|0,r%2?tan:'#a79274');
        a.ell(m,135,45,33,'#ccbda1');
        for(let i=0;i<16;i++){
            const q=i*Math.PI/8;
            a.line(m+44*Math.cos(q),135+33*Math.sin(q),m+62*Math.cos(q),135+46*Math.sin(q),wood);
        }
        use(m-28,94,sprite(56,25,49,(a,x,y)=>{
            a.r(x+24,y,8,72,ink).vl(x+26,y,72,'#718481');
            for(let j=0;j<11;j++){
                const u=x+25+Math.round(17*Math.sin(j*.58)),v=y+66-j*6;
                a.r(Math.min(x+24,u-7),v,18+Math.abs(x+25-u),5,'#4e6167')
                 .hl(Math.min(x+24,u-7),v,18+Math.abs(x+25-u),linen)
                 .vl(u,v-14,14,ink).ell(u,v-14,2,1,brass);
                if(j)a.line(u,v-14,x+25+Math.round(17*Math.sin((j-1)*.58)),v-8,brass);
            }
        }),'c1d_lighttop','Spiral staircase');
        mention(24,67,FURN.cabinet(true),'Maintenance record','In the last column a single word is written with care. Extinguished. Under it the keeper has continued noting the weather for another thirty years.');
        put(pw-60,ph-75,FURN.jerrycans());put(pw-45,73,FURN.lamp());
    });
    room('SCA','CANAL AUTHORITY',13,8,'villa',1,({a,m,pw,ph,view,wall,mat,put,mention})=>{
        chart(a,m-36,13);view(41,87,0);view(pw-128,87,1);
        for(const x of [m-59,m+59])sconce(a,x);
        mat(146,122,120,0);
        wall(m-41,82,null,inspect('The transit chart','A red pencil follows a ship all the way to Suez. Every time it stops the clerk notes the minute in a small paper square.'));
        for(const x of [34,pw-92]) {
            put(x,68,bench(pine));put(x+18,ph-60,pot(rose));
        }
        mention(m-39,148,FURN.bigDesk(),'Pilotage register','Two lists for each transit. People who went aboard. People who came back. A thumbprint beside the last name is still wet.');
        for(const x of [85,pw-85]){
            put(x-11,129,sprite(22,12,53,(a,x,y)=>{
                a.r(x+3,y,16,65,'#d7bd83').r(x+6,y+2,9,62,linen).vl(x+9,y+7,50,tan);
                for(const v of [y,y+58])a.r(x,v,22,6,brass).hl(x,v,22,amber).hl(x,v+5,22,wood);
            }));
        }
    });

    room('BARBER','THE BARBERSHOP',9,7,'villa',2,({a,m,pw,ph,view,wall,put,mention})=>{
        for(let x=44;x<=pw-36;x+=50){
            a.r(x-20,7,40,38,wood).r(x-18,9,36,34,brass).r(x-16,11,32,30,'#94bdc8');
            a.poly([[x-14,37],[x+5,12],[x+12,12],[x-6,37]],'#dbefec').line(x+1,39,x+14,21,linen);
            a.r(x-19,42,38,3,wood).hl(x-19,42,38,linen);
            for(let i=0;i<4;i++)a.r(x-13+i*6,36,4,6,[rose,pine,moss,linen][i]).hl(x-12+i*6,34,2,brass);
        }
        for(const x of [m-51,m+50]){
            put(x-14,97,sprite(28,18,24,(a,x,y)=>{
                a.r(x+11,y+25,6,11,'#859eaa').ell(x+14,y+37,13,4,'#4f6670').ell(x+14,y+36,10,2,'#bfd7d7')
                 .r(x+3,y+5,22,23,wood).r(x+4,y+6,20,20,rose).r(x+7,y,14,7,rust)
                 .r(x+2,y+18,24,10,'#d75750').hl(x+2,y+18,24,'#f29666').r(x,y+13,3,10,brass).r(x+25,y+13,3,10,brass);
            }),null,x<m?{label:'Call the barber in',id:'c1d_barber'}:inspect('Leather chair','The old treadle still works. You can see a strip of the sea in the mirror as the chair rises.'));
        }
        put(19,ph-64,bench(rose));
        mention(pw-55,ph-65,FURN.washstand(),'Cut-throat razor','A shaving brush stands on its bristles like a little palm tree. The razor bears an engraving of a steamer with four funnels.');
    });
    room('MARKET','FISH MARKET',12,8,'concrete',3,({a,pw,m,ph,put,view,mention})=>{
        view(m-90,180,0);
        for(const x of [m-133,m+133])sconce(a,x);
        for(let j=0;j<2;j++)for(let i=0;i<2;i++){
            const x=i?pw-122:32,y=80+j*83;
            put(x,y,sprite(90,26,15,(a,x,y)=>{
                a.r(x,y+3,90,35,wood).r(x+1,y+4,88,24,linen).r(x+1,y+5,88,22,'#b8d8e1')
                 .r(x+1,y+29,88,8,tan).hl(x,y+28,90,linen);
                for(let k=0;k<4;k++){
                    const u=x+11+22*k,v=y+14;
                    a.ell(u,v,5,10,'#387290').ell(u-1,v,3,9,'#80aabc').vl(u-2,v-5,10,linen)
                     .ell(u-2,v-6,1,1,ink).poly([[u,v+6],[u-5,v+12],[u+5,v+12]],'#287287');
                    if((i+j+k)%2)a.hl(u-1,v-3,5,rose);
                }
                card(a,x+70,y,16,9);
            }),null,i||j?inspect('Morning catch',[
                'The gills are still bright pink.',
                'A line of little silver fish, all the same length as the knife beside them.',
                'A slip of paper names the boat that brought this mullet in.',
                'The ice has melted down to slivers. Salt water drips into the bucket below.'
            ][j*2+i]):{label:'Ask the fish seller',id:'c1d_fishseller'});
        }
        mention(m-16,81,sprite(32,13,25,(a,x,y)=>{
            a.r(x+1,y+31,30,6,wood).r(x+14,y+3,4,31,brass).r(x+2,y+6,28,2,brass);
            for(const u of [x+6,x+26]){
                a.line(u,y+8,u-5,y+20,wood).line(u,y+8,u+5,y+20,wood).ell(u,y+21,6,2,brass).hl(u-5,y+20,10,linen);
            }
        }),'Brass scales','The fish seller keeps a set of numbered weights under the counter. A child is arranging them in order of height.');
    });
    room('KIOSK','THE KIOSK',7,6,'planks',0,({a,pw,ph,m,put})=>{
        for(let i=0;i<3;i++)for(let j=0;j<18;j++){
            const x=24+j*10,y=10+i*11;
            a.r(x,y,8,10,[rust,pine,brass,rose,cobalt][(j+i*3)%5]).hl(x+2,y+5,4,linen).hl(x,y,8,tan);
        }
        put(m-44,74,FURN1D.deskTall(88),null,{label:'Snacks and drinks',script:'c1d_kiosk'});
        put(22,116,hamper());put(pw-53,101,FURN.cooler(),null,{label:'Drinks',script:'c1d_kiosk'});
    });


    function boards(a,x){
        arch(a,x,6,38,47,wood);arch(a,x,9,32,43,'#9bc6c9');
        for(let i=0;i<4;i++){
            const u=x-19,v=14+i*9,d=i%2?6:-4;
            a.poly([[u,v],[u+38,v+d],[u+38,v+d+7],[u,v+7]],'#855039')
             .line(u,v,u+38,v+d,tan).px(u+2,v+4,ink).px(u+35,v+d+3,ink);
        }
    }
    function dusty({a,m,pw,ph}){
        for(let j=-1;j<=1;j++)boards(a,m+j*92);
        for(const x of [m-109,m-17,m+75])for(let j=0;j<3;j++)light(a,x+j*12,56,5,Math.min(x+10,110));
        for(let i=0;i<96;i++){
            const u=19+Math.floor(hash2(i,41)*(pw-38)),v=65+Math.floor(hash2(i,52)*(ph-96));
            a.px(u,v,i%3?'#fff0c597':'#7252406b');
        }
    }
    room('CUSTOMS','OLD CUSTOMS HOUSE',12,8,'maqam',4,ctx=>{
        const {a,m,pw,ph,put,use,mention}=ctx;
        dusty(ctx);
        mention(m-39,101,FURN.bigDesk(),'Last declaration','Forty years of declarations under glass. The last one is for twelve canaries. Eleven, after an amendment.');
        put(27,66,FURN.cabinet());put(53,66,FURN.cabinet(true));
        put(pw-67,71,chest());put(pw-107,ph-75,bench(wood));
        put(36,ph-70,FURN.bookCrate());
        use(34,123,sprite(33,14,14,(a,x,y)=>{
            a.r(x,y+7,33,20,wood).r(x+2,y+2,29,18,tan).r(x+4,y+4,25,13,ink)
             .r(x+5,y+6,10,9,linen).hl(x+6,y+7,8,wood).hl(x+6,y+9,6,wood)
             .ell(x+22,y+10,4,4,brass).ell(x+22,y+9,3,3,amber).px(x+23,y+9,brass)
             .hl(x,y+21,33,'#a15f39').r(x+14,y+23,6,2,brass);
        }),'c1d_medal','Dusty drawer');
    });
    room('STORE','DEPARTMENT STORE  /  ATTIC',12,8,'planks',4,ctx=>{
        const {a,m,pw,ph,put,use,mention}=ctx;
        dusty(ctx);
        for(let i=0;i<2;i++){
            const u=i?pw-51:37;
            a.r(u,0,14,56,wood).vl(u+1,1,55,tan)
             .poly([[u,46],[u,33],[u+(i?-41:49),0],[u+(i?-55:64),0]],wood);
        }
        put(21,78,chest());put(70,69,chest());put(24,ph-81,FURN.trunk());
        put(m-12,74,FURN.foldChair());
        mention(m-26,ph-104,FURN1D.sofa([tan,'#9b7259','#775345']),'Shop window settee','A bit of red tissue still clings to the feet. A price in a currency nobody has used here in years.');
        use(pw-115,77,sprite(72,28,48,(a,x,y)=>{
            for(const u of [x+8,x+57])a.r(u,y+58,7,18,wood).vl(u+1,y+60,16,brass);
            a.r(x,y+9,72,49,'#3d6367').ell(x+35,y+56,35,9,'#365155').r(x+9,y+10,32,48,'#578081')
             .r(x+12,y+7,5,52,'#7ea197').ell(x+35,y+9,35,9,'#9ab9ab').ell(x+35,y+9,31,7,'#476e71')
             .ell(x+35,y+7,10,3,ink).ell(x+35,y+6,9,2,tan);
            for(const v of [22,47])for(let j=0;j<70;j++){
                const dy=Math.floor(4*Math.sin(j*Math.PI/69));
                a.vl(x+j,y+v+dy,4,ink).px(x+j,y+v+dy,tan);
            }
            a.r(x+4,y+56,24,6,tan).r(x+5,y+56,22,4,linen).vl(x+11,y+56,4,rust);
        }),'c1d_poster','Water tank');
        put(pw-56,ph-73,FURN1D.stairs());
    });

    function monitor(a,x,y,n){
        a.r(x,y,39,21,ink).r(x+2,y+2,35,17,'#618793').hl(x+2,y+2,35,'#97a8a9');
        for(let i=0;i<3;i++)a.r(x+3+11*i,y+8+i%2*4,10,6,'#354d61').hl(x+3+11*i,y+8+i%2*4,10,turquoise);
        a.r(x+3+(n*7)%21,y+15,9,3,linen).px(x+33,y+4,rust);
    }
    room('GATEHUT','THE GUARD HUT',9,7,'steel',3,({a,m,pw,ph,put,view,wall,mention})=>{
        for(let i=0;i<4;i++)monitor(a,m-40+i%2*41,8+(i>>1)*23,i);
        view(26,49,2,true);view(pw-75,49,1,true);
        wall(m-40,80,null,inspect('Four monitors','The road stays empty on the fourth screen. The clock in the corner is going backwards. Somebody has rewound a recording.'));
        mention(m-40,106,FURN.bigDesk(),'Vehicle log','White, white, blue, white. It takes three columns to describe the vans. The time of arrival is down to the minute.');
        put(19,68,FURN1D.coffee());put(pw-43,91,FURN.fan());put(22,ph-60,bench(cobalt));
    });
    room('TERM','YARD OFFICE',11,7,'steel',3,({a,m,pw,ph,put,wall,mention})=>{
        WALLART.clock(a,44,22);
        WALLART.cork(a,pw-101,10);
        a.r(m-83,10,125,37,pine).r(m-81,12,121,33,linen);
        for(let j=0;j<4;j++)for(let i=0;i<8;i++){
            const x=m-76+i*14,y=16+j*7;
            a.r(x,y,12,5,i+j===3?rust:'#8d999e').hl(x+2,y+2,5,linen);
        }
        wall(m-83,125,null,inspect('Yard plan','The pencilled arrows show the straddle carriers turning at the end of every lane. The man who drew them pressed so hard that he left grooves.'));
        put(23,68,FURN.locker(PAL.blue));put(41,68,FURN.locker(PAL.metal));
        put(pw-62,64,FURN.printer());
        mention(m-38,112,FURN.desk(76,true),'Dispatch desk','The screen shows a map full of tiny moving dots. A sticky note on the keyboard asks the next shift to buy milk.');
        put(27,ph-59,FURN1D.sofa(['#649083','#446a71',pine]));
    });

    // One personal object in each home, with a detail that belongs to its street.
    const homes=[
        ['The canary','The paper on the tray is opened to the shipping forecast. Someone has underlined every mention of wind.','bird',5],
        ['Gallery chairs','The cushions are sewn from old flour sacks. Someone repairs them every year with a different colour of thread.','seats',0],
        ['Flat for rent','Two brass keys on a ribbon. A ticket from a ship that sailed before the paint on the shutters turned pink.','empty',2],
        ['The tailor','Three hundred buttons in a jar, twenty-seven tiny drawers and one shirt still pinned together down the front.','cloth',1],
        ['The rope basket','A little brass bell on a cord tells the man downstairs when to look up. It rings twice for bread.','basket',3],
        ['Wedding reception','Every light on the balcony has a white flower tied beneath it. A strip of masking tape marks the best place for a photograph.','wedding',2],
        ['The fruit shop','The shop sign repeats the slogan in two languages. Someone has added a third version, very carefully, in the wax on an orange.','fruit',0],
        ['The leaf shutters','A carpenter has pencilled instructions on the back of the shutter. In Italian, neatly crossed out, and then again in French.','carving',3],
        ['A glass gallery','One pane still opens onto the balcony next door. There is a saucer holding half a lemon on the sill.','glass',2],
        ['Cat in the sun','The warmest seat in the house is taken. The second best has a saucer of water and a single fish bone.','cat',5],
        ['The free port','A row of sealed perfume testers. The labels are in francs, pounds and one price in American cigarettes.','perfume',1],
        ['The dentist','A plaster set of perfect teeth. A second, much smaller set with one missing at the front.','dentist',3],
        ['Garden villa','A plant catalogue with a dozen names circled. The oldest seeds are tucked inside a faded ferry timetable.','garden',1],
        ['The second name','Two brass nameplates side by side. The iron nails on the newer one are already rusting.','plates',0],
        ['Shaded veranda','An olive oil tin full of geraniums. A dog has slept against it so often that one side is perfectly smooth.','flowers',2],
        ['A wet cat','Four wet paw prints cross the seat before disappearing onto the stair rail. The cushion on the other end is dry.','cat',3],
        ['Villa for sale','An estate agent has been folding the same leaflet into smaller and smaller squares. The telephone number is one digit short.','empty',5]
    ];
    function cage(){
        return sprite(32,13,41,(a,x,y)=>{
            a.vl(x+16,y,40,wood).ell(x+16,y+16,13,12,brass).ell(x+16,y+16,11,10,pine)
             .r(x+3,y+16,27,18,brass).r(x+5,y+16,23,16,pine)
             .r(x+12,y+34,8,15,wood).r(x+4,y+49,24,4,wood).hl(x+3,y+33,27,amber);
            for(let i=0;i<6;i++)a.vl(x+6+i*4,y+11,21,brass);
            a.hl(x+6,y+26,20,wood).ell(x+15,y+22,5,4,'#ffda48').ell(x+18,y+18,3,3,amber)
             .px(x+19,y+17,ink).hl(x+21,y+19,3,rust).hl(x+9,y+23,6,amber);
        });
    }
    function cat(){
        return sprite(46,16,14,(a,x,y)=>{
            a.r(x+1,y+7,44,17,wood).r(x+2,y+8,42,13,rose).hl(x+2,y+9,42,linen);
            for(const u of [x+3,x+39])a.r(u,y+23,4,7,wood);
            a.ell(x+21,y+12,12,6,'#d58639').ell(x+30,y+9,6,6,'#f3b759')
             .poly([[x+25,y+6],[x+25,y],[x+30,y+6]],'#da8639')
             .poly([[x+30,y+6],[x+35,y],[x+35,y+6]],'#da8639')
             .hl(x+27,y+9,3,wood).hl(x+32,y+9,3,wood).px(x+31,y+11,wood)
             .hl(x+17,y+15,12,linen).r(x+10,y+17,12,2,'#a55730').r(x+21,y+18,4,3,linen);
        });
    }
    function reception({a,m,pw,ph,put,view,mat,actor,mention}){
        view(50,70,2);view(pw-120,70,2);
        for(let j=0;j<3;j++){
            const x=22+j*115;
            for(let i=0;i<115;i++){
                const y=5+Math.round(11*Math.sin(i*Math.PI/115));
                a.px(x+i,y,wood);
                if(i%11===5)a.ell(x+i,y+3,4,4,'#fff8d078').ell(x+i,y+3,2,2,amber).px(x+i,y+2,linen);
            }
        }
        for(const d of [-1,1]){
            const x=m+d*42;
            a.r(x-2,21,4,66,linen).hl(x-2,21,4,brass);
            for(let j=0;j<5;j++)flower(a,x,40+j*11,j%2?linen:rose);
            put(x-12,87,pot(rose));
            for(let k=0;k<2;k++){
                put(m+d*124-13,119+65*k,FURN.teaTable());
                put(m+d*124-33,124+65*k,FURN.stool());
                put(m+d*124+20,124+65*k,FURN.stool());
            }
        }
        for(let x=m-28;x<=m+28;x+=11)flower(a,x,39,linen);
        mat(166,112,92,1);
        actor(m-11,91,'c1d_wedding','Wedding party',{skinCol:SKINS[4],robe:CLOTH.linen,head:'hijab',headCol:CLOTH.linen,slim:true},'c1d_wedding');
        actor(m+11,91,'c1d_groom','Wedding party',{skinCol:SKINS[6],top:CLOTH.navy,topKind:'jacket',legs:CLOTH.navy,hairCol:HAIRS[1],hairStyle:'short',face:'beard'},'c1d_wedding');
        mention(29,70,FURN.tripod(),'Photographer’s mark',homes[5][1]);
        put(pw-71,75,pot(linen));
    }
    homes.forEach(([title,line,type,color],i)=>{
        const villa=i>=12,key=villa?'VILLA'+(i-11)+'_':'HOUSE'+(i+1)+'_';
        const tw=type==='wedding'?12:villa?11:9+i%3;
        room(key,title.toUpperCase(),tw,tw===12||villa?8:7,i%3===1?'villa':'planks',color,ctx=>{
            const {a,m,pw,ph,put,wall,mention,view,mat}=ctx;
            if(type==='wedding')return reception(ctx);
            const mirror=i%2===0;
            const left=mirror?30:pw-78,right=mirror?pw-82:25;
            if(type==='glass'||type==='garden')view(36,pw-72,i);
            else{
                view(m-53,106,i);
                sconce(a,m-70);sconce(a,m+70);
                if(i%3===0)WALLART.clock(a,right+28,21);
                if(i%3===1)WALLART.photos(a,right+6,13);
                if(i%3===2)WALLART.shelfWall(a,right,18);
            }
            if(type==='empty'){
                card(a,left+11,10,24,28);
                wall(left+9,28,null,inspect(title,line));
                put(right,64,FURN.trunk());
                put(left,ph-80,FURN.foldChair());
                put(left+26,ph-80,FURN.foldChair());
                return;
            }
            const center=ph-102;
            mat(center,i%3===2?121:95,62,(i+1)%5);
            const featured=()=>{
                switch(type){
                case 'bird':return cage();
                case 'seats':return bench('#568875');
                case 'basket':return hamper(1);
                case 'cat':return cat();
                case 'fruit':return hamper();
                case 'garden':case 'flowers':return pot(type==='garden'?rose:rust);
                case 'plates':return FURN.desk(52,false);
                case 'carving':return FURN.trunk();
                case 'perfume':return FURN.shelf();
                case 'glass':return FURN.teaTable();
                case 'cloth':return FURN.cabinet(true);
                case 'dentist':return FURN.washstand();
                }
            };
            mention(left,76,featured(),title,line);
            if(type==='fruit'){
                put(left+51,78,hamper(1));put(left,ph-82,hamper(2));
                put(right,ph-75,FURN1D.deskTall(58));put(right+16,73,hamper());
                return;
            }
            if(type==='basket'||type==='cloth')WALLART.laundry(a,left-5,9,64);
            if(type==='perfume'||type==='dentist')put(left,ph-70,FURN.fan());
            else put(left,ph-69,i%3===0?FURN.shelf():pot(i%2?rose:amber));
            if(type==='plates')for(const v of [14,24])a.r(left+6,v,33,7,wood).r(left+7,v,31,5,brass).hl(left+10,v+2,20,wood);
            if(type==='flowers'||type==='garden'){
                for(let j=0;j<3;j++)put(m-51+j*38,68,pot([rose,linen,amber][j]));
            }
            if(type==='dentist'){
                put(m-7,center,FURN.chair(true));put(m+21,center,FURN.lamp());
                put(right,66,FURN.cabinet(false));put(right,ph-73,bench(pine));
            }else{
                const fabric=[[tan,'#aa5741',wood],['#76b5a2','#458078',pine],['#dbc08d','#a37761',wood]][i%3];
                put(right,65,FURN1D.sofa(fabric));
                put(right+12,114,FURN.teaTable());
                put(right+6,ph-59,i%2?FURN1D.coffee():FURN.stool());
                if(villa)put(m-30,ph-61,bench(pine));
            }
        });
    });

})();
