// Optional investigation at the gate. The player carries the whole bag and
// keeps one pair of tools ready. The selected pair and discoveries survive
// saves. Moving a sheet of paper or rotating a cast never advances the clock.
const GizaTrace=(()=>{
    const {round,min,max,floor}=Math;
    const kits=[
        {name:'Documents',label:'Macro camera + UV',tools:['camera','uv']},
        {name:'Survey',label:'Compass + lamp',tools:['compass','lamp']},
        {name:'Excavation',label:'Rope + shovel',tools:['rope','shovel']},
        {name:'Inspection',label:'Picks + binoculars',tools:['picks','glasses']}
    ];
    const tools={
        camera:['Macro camera','Frame the signature on a slip. Photograph a passing load.'],
        uv:['UV light','Bring out faint ink under a thumbprint. Check a contact sheet.'],
        compass:['Compass','Take a bearing from a survey mark. Check a sight line.'],
        lamp:['Hand lamp','Show the raised edges of a sole or light up an old marker.'],
        rope:['Survey rope','Secure a heavy load or lower a line to a hidden room.'],
        shovel:['Folding shovel','Lift loose sand off a track. Lift a grate from the ash.'],
        picks:['Lock picks','Open a service panel or work an old latch.'],
        glasses:['Binoculars','Get a wider view while looking out for a patrol.']
    };
    function equipped(){
        const i=sflag('trace_kit')??Game.player.choices?.fieldKit;
        return Number.isInteger(i)&&kits[i]?i:0;
    }
    const has=id=>kits[equipped()].tools.includes(id);
    const night='#0f182b',border='#354359',sky='#a2bed0',deep='#164f56',teal='#71dfc7',
        brass='#d89547',gold='#ffd27b',cream='#fff0cd',terra='#b74632',leather='#643538',
        ink='#231c31',paper='#e6c284',sand='#bd824c',navy='#27507a';
    const wrap=(v,n)=>(v+n)%n;
    function label(a,s,x,y,c=cream,align='left',limit=380){
        const t=Txt.make(s,c), w=min(limit,t.width);
        a.g.drawImage(t,round(x-(align==='center'?w/2:align==='right'?w:0)),round(y),w,14);
    }
    function lines(a,s,x,y,w,c=sky){
        Txt.wrap(s,w).forEach((l,j)=>label(a,l,x,y+j*14,c,'left',w));
    }
    function prepare(m){
        // The writing stand sits west of the through road, clear of the cab,
        // shuttle and the foreman's opening walk. Its lamp survives an outage.
        const [c,g]=mk(60,57),a=pa(g);
        a.ell(29,50,26,5,'#24172c83').r(8,28,44,23,ink).r(10,30,40,20,leather)
            .r(11,34,38,13,brass).r(12,35,36,11,deep).r(6,18,48,14,ink)
            .r(7,19,46,10,sand).hl(8,19,44,paper).hl(7,30,46,brass);
        label(a,'LOG',30,34,cream,'center',27);
        for(const x of [10,47])a.vl(x,31,22,ink).vl(x+1,31,20,sand);
        a.r(11,20,25,10,leather).r(12,20,23,9,cream).vl(23,20,9,sand);
        for(let i=0;i<3;i++)a.hl(14,21+2*i,7,navy).hl(25,21+2*i,6-i,navy);
        a.line(35,28,42,19,ink).line(35,26,42,17,gold).r(40,20,11,4,ink)
            .r(41,8,9,12,leather).r(42,10,7,9,gold).r(44,10,3,9,cream)
            .r(40,7,11,3,ink).r(43,5,5,2,brass).hl(42,7,7,paper).hl(41,20,9,brass);
        World.addEnt(m,{id:'trace_log',x:1164,y:1335,w:42,d:13,label:'Gate register',script:'trace_log',
            spr:{c,ox:-9,oy:-38,solid:[1,2,40,10]},light:{x:16,y:-35,r:88,c:'#ffd292',flicker:true}});
        const [b,p]=mk(55,36),A=pa(p);
        A.ell(25,18,23,11,'#71483970').ell(24,16,22,11,sand).ell(24,15,22,10,paper);
        for(const x of [13,29]) {
            const y=x===13?10:14;
            A.ell(x,y+4,4,6,leather).ell(x,y+3,3,5,sand).r(x-3,y+10,6,4,leather)
                .hl(x-2,y+14,5,cream).line(x-2,y+10,x+2,y+13,sand);
        }
        A.hl(6,23,14,cream).hl(25,26,8,cream).r(35,20,13,3,ink).hl(36,21,11,cream);
        for(let i=0;i<3;i++)A.hl(36+i*4,21,2,ink);
        A.r(41,5,2,15,ink).r(42,5,10,7,terra).hl(42,5,10,gold).hl(44,8,4,cream);
        World.addEnt(m,{id:'trace_tread',x:1160,y:1388,w:36,d:14,label:'Hardened plaster',script:'trace_tread',
            spr:{c:b,flat:true,noShadow:true,ox:-6,oy:-8}});
    }
    let page='',pos=0,dx=0,dy=0,attempts=0,angle=0,dust=0;
    const guesses=[
        ['person','Miriam got on the bus.'],
        ['proxy','Someone else used her name.'],
        ['cargo','She saved a seat for a parcel.']
    ];
    function open(view){
        Object.assign(Menu,{open:true,fromTitle:false,page:'trace',sel:0,saved:0,profile:false});
        attempts=0;page=view;pos=0;
        if(view==='kit')pos=equipped();
        if(view==='paper'){
            if(!sflag('trace_carbon')){
                sflag('trace_carbon',true);
                Game.note('Signed for a seat','Four nights ago. The gate copy of a shuttle booking carries Miriam’s signature. I can look at both pages again with K.','trace_carbon');
            }
            dx=sflag('trace_copy')?0:has('camera')?2:4;
            dy=sflag('trace_copy')?0:-2;
        }
        if(view==='tread'){
            angle=sflag('trace_print')?0:2;
            dust=sflag('trace_print')?0:has('shovel')?1:3;
        }
        if(view==='guess')pos=max(0,guesses.findIndex(row=>row[0]===sflag('trace_guess')));
        Sfx.move();
    }
    const report=()=>open('kit');
    function exit(){Menu.open=false;Menu.page='main';Sfx.back();}
    scene('trace_log',{speaker:'Gate register',
        text:()=>sflag('trace_copy')?'I slip the gate copy back over the register. The two signatures meet at the dot.':
            'Four nights ago. Miriam signed out a crate of lamps. The same blue initials on a shuttle booking, tucked under the elastic. A phone number in the margin, marked NIGHT DESK. The clerk left a little viewer in the drawer.',
        choices:[{text:'Compare the two signatures.',onSelect:()=>open('paper')},
            {text:'Review my theory.',when:()=>!!sflag('trace_copy'),onSelect:()=>open('guess')},
            {text:'Open my field kit.  [K]',onSelect:report},{text:'Close the register.'}]});
    scene('trace_tread',{speaker:'A heel in the plaster',
        text:'Someone set down a wet bucket and stepped into the spill. A red flag marks the edge. Next to it, a damaged cast with a pencil line for north.',
        choices:[{text:'Examine the cast.',onSelect:()=>open('tread')},{text:'Open my field kit.  [K]',onSelect:report},{text:'Leave it alone.'}]});
    function discover(key,title,body){
        if(sflag(key))return false;
        sflag(key,true);Game.note(title,body,key);skillXP('investigation',6);Sfx.save();return true;
    }
    function update(dt,I){
        if(I.back||I.menu||I.kit)return exit();
        const h=I.right?1:I.left?-1:0,v=I.down?1:I.up?-1:0;
        if(page==='kit'){
            if(v){pos=wrap(pos+v,kits.length);Sfx.move();}
            if((I.cam||h)&&sflag('trace_carbon'))return open('paper');
            if(I.ok){sflag('trace_kit',pos);Sfx.ok();}
        } else if(page==='guess'){
            if(v||h){pos=wrap(pos+(v||h),guesses.length);Sfx.move();}
            if(I.ok){
                const old=sflag('trace_guess'),[key,text]=guesses[pos];
                if(old&&old!==key)sflag('trace_revised',true);
                sflag('trace_guess',key);Game.note('A working theory',text+' This is only a theory. I can revise it from the booking copy in my field kit.','trace_guess');
                Menu.open=false;Menu.page='main';Sfx.save();Toast.show('Theory filed in journal');
            }
        } else if(page==='paper'){
            if(I.cam){
                if(!discover('trace_ridge','Ink on a thumb','A thumb smudged the carbon while the ink was wet. The paper kept the ridges. I can’t identify the hand.'))Sfx.tick();
                return;
            }
            if(sflag('trace_copy')){
                if(I.ok)open('guess');
                return;
            }
            if(v||h){dx=max(-5,min(5,dx+h));dy=max(-3,min(3,dy+v));Sfx.tick();}
            if(!I.ok)return;
            if(dx||dy){attempts++;Sfx.bump();return;}
            discover('trace_copy','Two identical slips','Even the ink skips and the dot match. Someone traced the signature from the lamp register. Who put it on a booking? The porters have a fire west of the gate.');
        } else if(page==='tread'){
            if(sflag('trace_print')){if(I.ok)exit();return;}
            if(dust){if(I.ok){dust--;Sfx.tick();}return;}
            if(v||h){angle=wrap(angle+(h||v),4);Sfx.tick();}
            if(I.ok){
                if(angle){attempts++;Sfx.bump();return;}
                discover('trace_print','The palm heel','The impression shows a palm leaf like the one on the porters’ shoes. There is no name or date. I could ask by the workers’ fire.');
            }
        }
    }

    // The hand tools share a 46 x 46 plate. Keep the silhouettes readable
    // on the smallest supported backing canvas.
    function icon(a,id,x,y){
        const g=a.g;g.save();g.translate(x,y);
        a.ell(23,38,19,4,'#071124');
        if(id==='camera'){
            a.r(3,12,40,23,ink).r(4,13,38,20,navy).r(4,13,38,5,sky).r(6,10,7,3,gold)
                .r(16,8,17,6,sky).r(19,9,9,4,night).r(5,18,7,14,border)
                .ell(25,25,12,12,ink).ell(25,24,10,10,brass).ell(25,24,8,8,night)
                .ell(25,24,6,6,deep).ell(26,23,4,4,navy).ell(28,21,2,2,teal);
        } else if(id==='uv'||id==='lamp'){
            const c=id==='uv'?'#cba1fc':gold;
            a.r(6,18,23,13,night).r(6,18,23,9,navy).hl(8,19,22,sky)
                .r(17,16,6,3,terra).r(27,14,10,20,ink).r(28,15,8,16,sky)
                .ell(36,24,7,11,night).ell(36,23,6,9,c).ell(36,23,3,7,cream);
            for(let i=0;i<3;i++)a.vl(8+3*i,21,8,ink);
        } else if(id==='compass'){
            a.ell(23,6,5,5,brass).ell(23,6,3,3,border).ell(23,24,18,18,ink)
                .ell(23,23,17,17,brass).ell(23,23,15,15,cream).ell(23,23,13,13,deep);
            for(let j=0;j<16;j++)a.px(23+round(12*Math.cos(j*.393)),23+round(12*Math.sin(j*.393)),gold);
            a.poly([[26,26],[32,13],[20,20]],'#fb6741').poly([[26,26],[15,33],[20,20]],cream).ell(23,23,2,2,gold);
        } else if(id==='rope'){
            for(let n=0;n<5;n++)a.ell(18+2*n,17+3*n,15,10,ink).ell(18+2*n,17+3*n,14,9,brass)
                .ell(18+2*n,16+3*n,13,8,gold).ell(18+2*n,17+3*n,11,6,night);
            a.r(17,8,8,30,leather).r(18,8,5,29,terra).vl(19,9,26,gold);
        } else if(id==='shovel'){
            for(let j=0;j<4;j++)a.line(13+j,30,33+j,10,j===1?gold:brass);
            a.poly([[4,42],[7,27],[14,22],[25,32],[18,39]],sky)
                .poly([[4,42],[20,27],[25,32],[18,39]],navy).line(6,40,19,27,cream)
                .line(29,4,42,16,teal).line(29,5,41,16,teal).line(29,4,31,14,sky).line(31,14,42,16,sky);
        } else if(id==='glasses'){
            a.r(9,17,27,12,sky).r(16,19,13,8,night).r(19,22,7,3,brass);
            for(const x of [12,34])a.r(x-6,8,12,6,ink).r(x-7,13,14,18,navy)
                .ell(x,29,10,11,ink).ell(x,28,9,9,sky).ell(x,28,7,7,night)
                .ell(x,27,5,5,deep).ell(x+2,25,2,2,teal);
        } else for(let j=0;j<3;j++){
            const x=9+j*12;
            a.r(x,24,6,14,brass).r(x+1,26,4,10,leather).r(x+2,8+j*2,2,16,sky)
             .line(x+2,8+j*2,x+7-j*3,4,cream).hl(x+1,24,5,gold);
        }
        g.restore();
    }
    function pack(a){
        for(let j=0;j<kits.length;j++){
            const k=kits[j],y=37+j*37;
            a.r(11,y,142,35,j===pos?deep:'#192941').vl(11,y,35,j===pos?teal:border);
            label(a,k.name,19,y+3,j===pos?cream:sky);
            label(a,k.label,19,y+18,j===pos?teal:sky,'left',128);
            if(j===equipped())a.ell(142,y+9,4,4,gold).ell(142,y+9,2,2,night);
        }
        const k=kits[pos];
        k.tools.forEach((id,i)=>{
            const y=37+i*74;
            a.r(159,y,228,72,'#192941').r(165,y+10,51,51,border);
            icon(a,id,167,y+12);
            label(a,tools[id][0],224,y+6,gold,'left',156);
            lines(a,tools[id][1],224,y+22,156);
        });
        label(a,'A pair at hand. The rest stays in my bag.',199,190,cream,'center');
        label(a,sflag('trace_carbon')?'◄►   Review the booking copy':'I saw a lamp beside the gate register.',199,206,teal,'center');
    }
    // A transfer line faithfully repeats two tiny skips, even the dot under
    // the H. Two independently written names would not line up this way.
    function sign(a,x,y,tint){
        const strokes=[
            [[0,28],[12,6],[8,25],[24,4],[21,29],[27,23]],
            [[40,35],[47,4],[50,0],[51,2],[50,7],[43,18],[34,22],[37,19],[62,13]],
            [[69,3],[59,31],[68,24],[77,15],[79,20],[72,23],[69,29],[73,30],[80,17],[78,28],[81,30],[89,20],[100,4],[98,2],[94,5],[86,27],[87,29],[93,26],[103,21],[106,17],[103,16],[98,19],[96,26],[98,29],[112,24]],
            [[13,35],[85,33]],[[90,33],[118,31]]
        ];
        for(const trace of strokes)for(let k=1;k<trace.length;k++){
            const [u,v]=trace[k-1],[w,h]=trace[k];
            a.line(x+u,y+v,x+w,y+h,tint).line(x+u,y+v+1,x+w,y+h+1,tint);
        }
        a.ell(x+31,y+28,2,2,tint).ell(x+56,y+26,1,1,tint).ell(x+115,y+25,1,1,tint);
    }
    function thumb(a,x,y,col){
        for(let j=0;j<7;j++){
            for(let i=0;i<65;i++){
                if(i>21&&i<27&&j<4)continue;
                const t=i*.092+j*.2;
                a.px(x+round((14-j*2)*Math.cos(t)+4*Math.sin(t)),y+round((18-j*2)*Math.sin(t)),col);
            }
        }
    }
    function paperDesk(a){
        const solved=sflag('trace_copy'),ridge=sflag('trace_ridge'),aligned=dx===0&&dy===0;
        const uv=has('uv');
        a.r(12,36,374,128,leather).r(13,35,372,125,'#edd4a1').hl(13,35,372,cream)
            .vl(25,36,124,brass).vl(27,36,124,sand);
        for(let i=0;i<9;i++)a.hl(14,48+i*13,370,'#c2976699');
        label(a,'LAMP REGISTER',37,40,navy);
        label(a,'SHUTTLE BOOKING',373,40,terra,'right');
        label(a,'Four nights ago',37,56,leather);
        label(a,'Gate copy',373,56,leather,'right');
        for(const x of [30,235]){
            a.r(x,69,143,31,'#fae9c4').hl(x,95,143,sand);
            a.g.save();a.g.translate(x+12,70);a.g.scale(.82,.7);sign(a,0,0,x===30?navy:terra);a.g.restore();
        }
        thumb(a,349,90,ridge?deep:'#9f583955');
        a.r(82,100,235,63,night).r(84,102,231,59,uv?'#29214f':'#223141');
        for(let i=0;i<=14;i++)a.vl(88+i*16,103,57,'#d6c9bc19');
        for(let i=0;i<=4;i++)a.hl(85,106+i*12,229,'#d6c9bc19');
        for(let i=0;i<=37;i++)a.vl(88+i*6,155,1+(i%5?2:5),sky);
        sign(a,141,112,teal);
        sign(a,141+dx*6,112+dy*4,aligned?cream:'#ff9064');
        if(uv&&ridge)thumb(a,280+dx*4,126,'#cf9aff');
        label(a,solved?'TRACED':aligned?'MATCH':uv?'UV ON':'LIGHT',107,105,aligned?teal:sky,'center',40);
        if(!solved){
            const aim=(dx>0?'Left ':dx<0?'Right ':'')+(dy>0?'Up':dy<0?'Down':'');
            label(a,aligned?'The skips match. Check the dot under the H.':
                attempts?'Move the red copy   '+aim:'Slide the red signature over the blue one.',199,171,gold,'center');
            label(a,ridge?'A wet thumb touched the ink. No way to name it.':'C    Examine the smudge on the right.',199,195,teal,'center');
        }else{
            label(a,'Even the dot and two skips match. A tracing.',199,168,gold,'center');
            label(a,'A porter at the fire might know who held the book.',199,186,cream,'center');
            label(a,ridge?'Ink ridges filed in the casebook.':'C    Examine the thumbprint.',199,204,teal,'center');
        }
    }
    function heel(a,x,y,c,fill){
        a.ell(x,y-9,23,20,c).r(x-23,y-9,47,40,c).ell(x,y+30,23,8,c)
            .ell(x,y-9,20,17,fill).r(x-20,y-9,41,40,fill).ell(x,y+29,20,6,fill)
            .r(x-1,y-15,3,41,c);
        for(let n=0;n<5;n++)for(const s of [-1,1]){
            const u=x+s*(n===0?11:16),v=y-9+n*9;
            a.line(x,v,u,v-10,c).line(x,v+1,u,v-9,c);
        }
        a.hl(x-15,y+32,5,fill);
    }
    function cast(a){
        const light=has('lamp'),solved=sflag('trace_print');
        a.r(12,34,184,124,leather).r(13,35,182,122,paper).r(202,34,184,124,deep).r(203,35,182,122,'#213952');
        label(a,'CAST',104,40,ink,'center');label(a,'PORTERS’ SOLES',294,40,gold,'center');
        const g=a.g;
        g.save();g.translate(104,106);g.rotate(angle*Math.PI/2);
        a.ell(0,0,45,45,sand).ell(0,-1,45,44,cream);
        heel(a,0,-4,light?ink:leather,light?paper:sand);
        a.line(-7,-38,7,-38,terra).line(0,-42,0,-33,terra);
        g.restore();
        if(dust){
            const R=rng('heel');
            for(let i=0;i<dust*85;i++){
                const t=R()*6.28,r=R()*37,x=102+round(r*Math.cos(t)),y=106+round(r*Math.sin(t));
                a.ell(x,y,3+round(R()*7),3,i%3===0?paper:i%3===1?sand:brass);
            }
        }
        heel(a,294,102,teal,night);
        a.line(287,68,301,68,gold).line(294,64,294,73,gold);
        for(let i=0;i<17;i++)a.hl(358,66+i*5,i%4?5:10,sky);
        label(a,solved?'A palm frond. The same nick at the heel.':dust?
            has('shovel')?'Slide the shovel under the last drift.':'Brush away the loose sand.   '+dust+' passes left':
            attempts?'The red pencil mark belongs at the top.':'Turn the cast to match the sample on the right.',199,171,gold,'center');
        label(a,solved?'Whose shoe? I could ask by the workers’ fire.':light?'Lamp on   /   Raking light shows the ridges.':'The survey crew marked north in pencil.',199,195,teal,'center');
    }
    function theory(a){
        a.r(14,38,370,47,paper);
        label(a,'My working theory',199,44,leather,'center');
        label(a,'What travelled under her name?',199,62,ink,'center');
        guesses.forEach(([key,text],j)=>{
            const y=92+30*j;
            a.r(14,y,370,28,pos===j?deep:'#1d3045').vl(14,y,28,pos===j?teal:border);
            label(a,'0'+(j+1),24,y+7,pos===j?teal:sky);
            label(a,text,51,y+7,pos===j?cream:sky);
            if(sflag('trace_guess')===key)a.ell(367,y+13,5,5,gold).ell(367,y+13,3,3,night);
        });
        label(a,'K   Reopen the copy to revise this later.',199,193,teal,'center');
    }
    const W=398,H=249;
    let panel;
    function draw(g){
        if(!panel)panel=mk(W,H);
        const [c,ctx]=panel,a=pa(ctx);
        a.r(0,0,W,H,brass).r(1,1,W-2,H-2,night).r(2,2,W-4,25,'#1f304b').hl(8,27,W-16,border)
            .poly([[11,13],[16,8],[21,13],[16,18]],gold).r(15,12,3,3,navy);
        const header={kit:'FIELD KIT',paper:'GATE REGISTER',tread:'HEEL IMPRESSION',guess:'PERSONAL NOTES'}[page];
        label(a,header,28,8,gold);
        label(a,page==='kit'?'READY   /   '+kits[equipped()].name.toUpperCase():'WESTERN FIELD SURVEY',W-12,8,teal,'right',192);
        let help;
        if(page==='kit'){pack(a);help='▲▼  Choose    SPACE  Equip';}
        if(page==='paper'){paperDesk(a);help=sflag('trace_copy')?'SPACE  Record a theory':'Arrows  Slide     SPACE  Check';}
        if(page==='tread'){cast(a);help=sflag('trace_print')?'SPACE  Close':dust?'SPACE  Clear sand':'◄►  Turn    SPACE  Compare';}
        if(page==='guess'){theory(a);help='▲▼  Choose    SPACE  File';}
        a.hl(10,223,W-20,border);
        label(a,help,14,230,gold);label(a,'ESC  Close',W-13,230,sky,'right');
        const s=min(Game.VW/W,Game.VH/H,1);
        const w=round(W*s),h=round(H*s);
        g.save();g.fillStyle='#081124bf';g.fillRect(0,0,Game.VW,Game.VH);
        g.imageSmoothingEnabled=s<1;
        g.drawImage(c,(Game.VW-w)>>1,(Game.VH-h)>>1,w,h);g.restore();
    }
    return {prepare,report,update,draw,has,kits};
})();
