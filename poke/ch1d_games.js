// Port Said • A reporter's fieldwork. The activity never spends money,
// advances the clock or awards evidence. The calling scene owns the choice
// to go forward, retake a picture, or come back another way.
const PortFrames = (() => {
    const {round,min,max,abs,sin,cos,floor}=Math;
    const W=392,H=180,X=W/2;
    const night='#10192e',dark='#0b1224',ink='#192238',blue='#233751',rim='#56718a';
    const gold='#ffcf7a',mint='#82ecd2',warm='#fff4d7',white='#fcfbf5',red='#ff9275',ice='#b1cbe1';
    const clamp=(n,lo,hi)=>min(hi,max(lo,n));
    const text=(a,s,x,y,col=warm,width=W-16,align='center')=>GizaArrival.label(a.g,s,x,y,col,align,width);
    function box(a,x,y,w,h,fill,edge=rim){
        return a.r(x,y,w,h,edge).r(x+1,y+1,w-2,h-2,fill)
            .px(x,y,dark).px(x+w-1,y,dark).px(x,y+h-1,dark).px(x+w-1,y+h-1,dark);
    }
    function step(I){
        return +(!!(I.right||I.down)) - +(!!(I.left||I.up));
    }
    function win(s,title,line,detail){
        Sfx.ok();
        Mini.finish({ok:true,assisted:!!s.assist,...detail},line,title);
    }
    // Use one native-resolution plate per activity. Keep the controls in
    // screen pixels even at maximum zoom and on a portrait canvas.
    function register(name,title,keys,start,update,art){
        MINIS[name]={
            title,keys:'',start,
            update(s,dt,I,K){
                if(I.tool){s.assist=!s.assist;s.warning='';Sfx.move();}
                update(s,dt,I,K);
            },
            draw(s,g,a,w,h){
                const scale=max(.1,min(1,(w-14)/W,(h-72)/H));
                const dw=round(W*scale),dh=round(H*scale),dx=(w-dw)>>1;
                const dy=(h-dh)>>1;
                if(!s.plate)s.plate=mk(W,H);
                const [image,ctx]=s.plate;
                ctx.save();ctx.fillStyle=night;ctx.fillRect(0,0,W,H);
                let status=art(s,pa(ctx),Game.set.motion?0:s.t);
                ctx.restore();
                a.r(0,0,w,h,dark).r(0,0,w,28,night).hl(0,28,w,'#374663');
                const space=w-Txt.width(title)-42;
                const short=space<76&&dy>56;
                text(a,(name==='portPhoto'?'P Help    ':'')+(s.assist?'Q   Assist on':'Q   Assist'),short?w>>1:w-9,short?32:7,s.assist?mint:gold,short?w:max(1,space),short?'center':'right');
                if(name==='portForms'&&scale<.88&&!s.result){
                    smallForm(s,a,w,h);
                    status='Match the carbon slip.';
                }else{
                    box(a,dx-3,dy-3,dw+6,dh+6,blue,rim);
                    g.drawImage(image,dx,dy,dw,dh);
                }
                if(!s.result){
                    const portrait=dy>66&&w<305;
                    if(scale<.88&&name==='portScales')status='ABC'[s.sel]+(s.sel===s.light?' rises. Too light.':' is level. Try another.');
                    if(scale<.88&&name==='portPhoto'){
                        const [x,y]=offset(s);
                        status=focused(x,y)?'In focus. Press C.':'Pan '+(x>9?'right →  ':x< -9?'left ←  ':'')+(y>7?'down ↓':y< -7?'up ↑':'');
                    }
                    const hints=portrait?Txt.wrap(s.warning||status,w-15):[s.warning||status];
                    const sy=name==='portForms'&&scale<.88?(h>>1)+53:dy+dh+5;
                    hints.forEach((v,i)=>text(a,v,w>>1,sy+14*i,s.warning?red:mint,w-10));
                    text(a,keys+(portrait?'':'    ESC Leave'),w>>1,h-(portrait?33:15),ice,w-12);
                    if(portrait)text(a,'ESC Leave',w>>1,h-16,ice,w-12);
                }
            }
        };
    }
    const cast={};
    function actor(a,id,x,y,dir=DIR.down,frame=0,pose='idle'){
        const sheet=id==='me'?Game.player.sheet:
            (cast[id]||(cast[id]=personSheet(LOOKS[id])));
        a.ell(x+2,y,9,3,'#0d142979');
        const image=GizaArt.preview(sheet,dir,pose,frame);
        a.g.drawImage(image,x-22,y-36);
    }
    function arch(a,x,y,span,high,col,shade){
        a.r(x,y-high,span,high,col).r(x+span-5,y-high,5,high,shade);
        a.r(x-2,y-high-2,span+4,3,col);
        for(let j=y-high+3;j<y-3;j+=7)
            for(let i=x+3;i<x+span-6;i+=5)a.r(i,j,2,3,shade);
    }
    // Views from the Corniche. Sun and moon lay a broken path on the water.
    function canal(a,t,dusk=false,dim=false){
        const sun=dim?297:95,sky=dim?['#14244a','#636387']:dusk?['#705581','#ffb064']:['#60aec6','#ffe5ad'];
        const city=dim?'#222d4c':dusk?'#a96565':'#859dac';
        a.r(-112,-52,W+224,53,sky[0]).vgrad(-112,0,W+224,91,...sky).ell(sun,50,dim?12:22,dim?12:22,dim?'#f2dea2':'#ffe8a7');
        if(dim)a.ell(sun-5,46,11,11,'#343d65');
        for(let j=0;j<11;j++){
            const x=(j*61+19)%W,y=10+(j*137)%46;
            if(dim)a.px(x,y,warm);
            else a.r(x,y,14+j,2,'#fff0c099').hl(x+8,y-1,8,'#fffaf099');
        }
        const shade=dim?'#182544':dusk?'#7e5562':'#72899e';
        for(let i=-6;i<25;i++)arch(a,i*21-6,93,21,7+((i*53+351)%17),city,shade);
        for(const x of [-72,37,56,324,447]){
            a.r(x-7,72,14,16,city).ell(x,72,7,6,city).vl(x,61,7,city);
            a.vl(x+8,52,29,shade).r(x+7,55,3,3,city);
        }
        for(const x of [-41,275,319,354,419]){
            a.r(x,56,3,34,shade).r(x-9,57,44,2,shade);
            a.line(x-9,58,x+1,45,shade).line(x+1,45,x+34,57,shade);
            a.vl(x+20,59,12,shade).r(x+17,70,7,2,shade);
        }
        a.r(-112,H-1,W+224,53,dim?'#0f2544':'#254664').vgrad(-112,91,W+224,89,dim?'#314b6c':dusk?'#c77c6e':'#4698b0',dim?'#0f2544':'#254664');
        for(let i=0;i<230;i++){
            const y=93+(i*73)%136,x=((i*67+round(sin(i+t)*4))%613)-108;
            const glow=abs(x-sun)<21+(i*33)%36;
            a.hl(x,y,3+i%13,glow?(dim?'#f1dcaa9c':'#ffdf9b'):(i%3?'#bbeade55':'#21496077'));
        }
        for(const x of [124,282,355])for(let j=0;j<7;j++)a.hl(x+(j*3)%6,92+j*3,j+1,dim?gold:'#ffeeb5aa');
        if(!dim)for(let i=0;i<3;i++){
            const x=238+i*18,y=40-(i*29)%14,flap=round(sin(t*3+i)*2);
            a.line(x-4,y-2+flap,x,y,shade).line(x,y,x+4,y-2+flap,shade);
        }
    }
    function ship(a,x,y,i){
        const colors=['#a34039','#214970','#11635e','#cb5a32','#677888'];
        const length=100+i*6;
        a.ell(x,y+14,length/2,6,'#16264480');
        a.poly([[x-length/2,y-4],[x+length/2,y-4],[x+length/2-12,y+11],[x-length/2+5,y+11]],colors[i]);
        a.hl(x-length/2,y-4,length,warm).hl(x-length/2+5,y+11,length-17,night);
        a.r(x-30,y-35,18,30,'#fff2ce').r(x-31,y-31,20,4,'#495a69').r(x-24,y-44,7,9,night);
        a.r(x-25,y-45,9,3,'#e36a4c').vl(x-30,y-50,18,night).hl(x-33,y-46,7,night);
        for(let j=0;j<3;j++)a.r(x-28+j*5,y-24,3,6,blue);
        for(let row=0;row<(i===3?1:3);row++){
            for(let k=0;k<3;k++)
                containerAt(a,x-10+k*17,y-12-row*7,16,7,CONT[(row*2+i+k*3)%7],false);
        }
        for(let j=0;j<3;j++)a.hl(x+length/2-6-j*5,y+8+j*4,12+j*5,'#e2eee6');
    }
    function pier(a,y){
        a.r(-112,y,W+224,H+52-y,'#b28a6d').r(-112,y,W+224,3,'#f2c999');
        for(let i=-4;i<18;i++)a.line(i*31,y+3,i*31-16,H+52,'#785a59');
        for(let k=y+12;k<H+52;k+=17)a.hl(-112,k,W+224,'#d9ae83').hl(-112,k+1,W+224,'#886152');
        for(let i=-73;i<W+105;i+=63)a.r(i,y-18,4,19,'#31435b').hl(i,y-18,4,gold);
        a.r(-112,y-16,W+224,2,'#26364a').hl(-112,y-17,W+224,'#ffe4b2').hl(-112,y-6,W+224,'#35405a');
    }
    function van(a,x,y){
        a.ell(x,y+3,68,7,'#050d2499');
        a.poly([[x-57,y],[x-57,y-23],[x-41,y-24],[x-24,y-45],[x+51,y-45],[x+58,y-39],[x+58,y]],'#dddaca');
        a.r(x-20,y-44,73,22,'#f9f3db').hl(x-21,y-46,72,white).r(x+53,y-40,4,38,'#908e96');
        a.poly([[x-35,y-25],[x-21,y-42],[x-10,y-42],[x-10,y-25]],'#29425a');
        a.r(x-7,y-42,14,17,'#385267').r(x-2,y-21,8,2,night);
        a.r(x-56,y-9,114,6,'#8393a4').r(x-58,y-5,117,5,'#2d3852').r(x-57,y-19,6,5,gold);
        a.vl(x+10,y-44,39,'#a0a1ae').vl(x+43,y-40,26,'#a4a5b4').r(x+13,y-25,6,2,blue);
        for(const dx of [-34,34])a.ell(x+dx,y,10,10,dark).ell(x+dx,y,5,5,'#6e7c95').ell(x+dx,y,2,2,ink);
        a.poly([[x-57,y-19],[x-57,y-13],[x-140,y+14],[x-151,y-13]],'#fff9c640');
    }
    function wood(a,base,shade){
        a.r(-112,-52,W+224,H+104,base);
        for(let y=-63;y<H+52;y+=21){
            a.hl(-112,y,W+224,shade).hl(-112,y+1,W+224,'#fffaf435');
            for(let j=0;j<6;j++)a.hl(((j*79+y*11)%410)-10,y+6+j*2,18+(y*3+j*5)%42,'#150c241c');
        }
    }
    function paperwork(a,x,y,ledger){
        wood(a,'#765143','#4b3541');
        a.r(x-109,y-53,228,115,'#25172699');
        if(!ledger){
            a.r(x-106,y-56,210,112,'#b98853').r(x-100,y-52,198,103,'#765143');
            for(let i=0;i<5;i++)a.r(x-97+i*39,y-48,36,95,'#ca9c68');
            // The four threads lead back to Miriam's promise.
            for(let j=0;j<4;j++){
                const xx=x+22+j*18;
                a.vl(xx,y-57,15,'#234634').ell(xx,y-44,3,3,'#234634');
                a.vl(xx+1,y-56,15,'#49a978').ell(xx,y-45,2,2,'#4da474').px(xx-1,y-46,'#98ddb3');
                a.line(xx,y-43,xx-3+j%2*6,y-38,'#234634');
            }
            a.line(x-92,y-45,x+88,y+44,'#855b40').line(x-92,y-44,x+88,y+45,'#855b40');
            a.r(x+14,y-17,79,42,'#eee1bd');
            text(a,'LIFTING',x+53,y-14,ink);text(a,'GEAR',x+53,y-3,ink);
            a.hl(x+18,y+10,71,'#be884f');text(a,'417882',x+53,y+10,ink);
        }
        const n=ledger?2:1;
        for(let i=0;i<n;i++){
            const left=x-97+i*95;
            a.r(left-5,y-52,101,112,night).r(left-2,y-49,95,105,'#b6936b').r(left,y-48,92,101,'#f8e3ac');
            text(a,ledger?(i?'PORT SAID':'PS/94/17'):'12 SEALS',left+46,y-44,ink,85);
            for(let k=0;k<12;k++){
                a.hl(left+8,y-22+6*k,75,'#b7906c');
                a.hl(left+9,y-25+6*k,21+(k*17+i*9)%46,blue);
            }
            a.vl(left+61,y-29,68,'#c37365');
            a.ell(left+65,y+29,10,10,'#b84f43').ell(left+65,y+29,8,8,'#e3bf92').ell(left+65,y+29,5,5,'#b84f43');
        }
    }
    const subjects={
        van:['The white van',92,43],crate:['Crate and list',116,65],
        ledger:['Shipping ledger',113,61],pedestal:['The empty plinth',46,62],
        wedding:['Under the flowers',71,60],tourists:['Family portrait',57,40],
        lighthouse:['The last light',48,65],ship:['Ship log',81,42],port:['The quays',76,48]
    };
    const landmarks={};
    function subject(s,a,t,x,y){
        const kind=s.subject;
        if(kind==='crate'||kind==='ledger')return paperwork(a,x,y,kind==='ledger');
        const nightShot=kind==='van';
        canal(a,t,kind==='lighthouse'||kind==='wedding',nightShot);
        if(nightShot){
            a.r(-112,101,W+224,135,'#27314b').r(-112,103,W+224,3,'#676078');
            for(let i=-2;i<11;i++)a.r(i*47,146,33,3,'#bb915f');
            for(let i=-2;i<8;i++)containerAt(a,i*67,71,66,30,CONT[(i*3+10)%5],i%2);
            a.r(-112,70,W+224,H,'#12275170');
            van(a,x-11,y+18);
            actor(a,'guardman',x+61,y+27,DIR.left);
            actor(a,'guardman',x-49,y+31,DIR.right);
            actor(a,'lena',x+29,y+37,DIR.right);
            a.line(x+35,y+20,x+39,y+14,ink).line(x+36,y+20,x+40,y+14,ink)
             .r(x+37,y+13,4,2,'#c68556').r(x+32,y+11,8,3,'#e8be9f').hl(x+36,y+14,3,gold);
            return;
        }
        if(kind==='ship'){ship(a,x+round(s.shot||s.assist?0:13*sin(t*1.4)),y+15,s.index);return;}
        if(kind==='port'){
            ship(a,x+24,y+29,2);
            a.r(x-143,y+15,122,9,'#293546').r(x-143,y+15,122,2,'#f9bc70');
            for(let i=0;i<4;i++)a.r(x-32-i*32,y+24,4,6,'#333956');
            a.line(x-58,y+14,x-30,y-17,ink).line(x-58,y+13,x-30,y-18,ink);
            a.r(x-61,y+13,11,3,ink).r(x-32,y+13,11,3,ink);
            a.r(x-37,y-25,13,10,'#d55f43').r(x-35,y-23,8,6,blue);
            a.r(x-30,y-22,5,49,ink).r(x-69,y-24,130,3,ink);
            a.line(x-68,y-24,x-28,y-44,ink).line(x-28,y-44,x+60,y-24,ink);
            a.vl(x+19,y-24,23,ink).vl(x+39,y-24,23,ink);
            containerAt(a,x+13,y-3,33,11,CONT[3],false);
            return;
        }
        pier(a,kind==='pedestal'||kind==='lighthouse'?124:107);
        if(kind==='pedestal'||kind==='lighthouse'){
            const tower=kind==='lighthouse';
            if(!landmarks[kind])landmarks[kind]=tower?SPR_L['ps lighthouse'](70,48).c:SPR_L['empty pedestal'](66,26).c;
            const img=landmarks[kind],f=tower ? .58 : 1,w=round(img.width*f),h=round(img.height*f);
            a.g.drawImage(img,x-(w>>1),y-(h>>1),w,h);
            if(tower){
                const xx=x+4,yy=y-(h>>1)+19;
                a.r(xx,yy,2,3,'#cf8159').line(xx+1,yy+1,xx+6,yy-4,'#5b443a')
                 .r(xx+5,yy-6,5,3,white).r(xx+8,yy-4,3,2,warm);
            }
            if(!tower)for(let k=0;k<3;k++){
                const u=x-29+25*k,v=y+46+k%2*4;
                a.ell(u+3,v+9,10,2,'#412a4b66');
                for(const j of [-1,1]){
                    const p=u+j*6;
                    a.line(p-3,v-12,p+2,v+10,'#343542').line(p+2,v-2,p-3,v+10,'#343542');
                }
                a.r(u-8,v-11,12,6,'#25586b').hl(u-8,v-11,12,'#74b3b2');
                a.r(u-7,v-1,15,3,'#25586b').hl(u-7,v-1,15,'#74b3b2');
                if(k===0)a.r(u-8,v+2,4,3,'#b85c37').hl(u-8,v+3,4,'#ffc873');
            }
            return;
        }
        if(kind==='wedding'){
            // Leave the water in sight between the two flowered posts.
            for(const u of [x-57,x+51]){
                a.r(u,y-17,6,53,'#9d5734').r(u+1,y-17,2,51,gold);
                for(let j=0;j<5;j++)a.ell(u+1+(j%2)*4,y-13+j*10,4,6,'#406955').ell(u+2,y-9+j*10,2,2,warm);
            }
            for(let j=0;j<170;j++){
                const xx=x+round(55*cos(Math.PI*j/170)),yy=y-16-round(35*sin(Math.PI*j/170));
                a.r(xx-3,yy-2,7,5,'#9d5734').r(xx-3,yy-3,7,2,gold);
            }
            for(let j=0;j<=18;j++){
                const xx=x+round(55*cos(Math.PI*j/18)),yy=y-16-round(35*sin(Math.PI*j/18));
                a.ell(xx,yy,6,4,'#436e58').ell(xx,yy,3,3,j%2?warm:'#f16c75').px(xx,yy,gold);
            }
            for(const p of [-55,55])a.r(x+p-6,y+31,13,11,'#ba603e').ell(x+p,y+29,12,6,'#538245');
            a.ell(x+11,y+29,21,4,'#e4dacd');
        }
        const couple=kind==='wedding';
        if(couple){
            if(!cast.spouseA)cast.spouseA=personSheet({skin:4,hairStyle:'curls',hairCol:HAIRS[2],top:CLOTH.navy,topKind:'jacket',legs:CLOTH.navy});
            if(!cast.spouseB)cast.spouseB=personSheet({skin:5,head:'hijab',headCol:CLOTH.white,robe:CLOTH.white});
            actor(a,'spouseA',x-11,y+28);actor(a,'spouseB',x+11,y+29);
            a.ell(x+5,y+17,5,3,'#3c8648').ell(x+3,y+16,2,2,'#ec6981').ell(x+8,y+15,2,2,warm);
        }else{
            actor(a,'c1d_pfwoman',x+18,y+27);actor(a,'c1d_pfkid',x,y+31);
            actor(a,'c1d_cafeman',x-19,y+28);
        }
    }
    const negatives={
        van:'A flash of copper at the woman’s wrist. Both men are in the frame.',
        crate:'Twelve seals on the paper. Four green knots under the lid.',
        ledger:'The stamp and the shipping reference are both legible.',
        lighthouse:'The sunset catches the last pane of glass.',
        pedestal:'Three chairs at the foot of an empty monument.',
        wedding:'They turn to look at each other just as you press the shutter.',
        tourists:'Three smiles in the sunlight.',
        port:'The crane holds a single container above the deck.',
        ship:'A clean profile, right down to the waterline.'
    };
    function reticle(a,x,y,u,v,c){
        for(const j of [-1,1])for(const k of [-1,1])
            a.r(x+j*u-(j>0?10:0),y+k*v,12,2,c).r(x+j*u,y+k*v-(k>0?9:0),2,11,c);
    }
    function offset(s){
        const sway=s.subject==='ship'&&!Game.set.motion&&!s.assist?round(13*sin(s.t*1.4)):0;
        return [round(s.dx)+sway,round(s.dy)];
    }
    function focused(x,y){return abs(x)<=9&&abs(y)<=7;}
    register('portPhoto','VIEWFINDER','Arrows Pan    Hold V Fine    C / SPACE Shoot',o=>{
        const kind=({family:'tourists',tower:'lighthouse'})[o.subject]||o.subject;
        const subject=subjects[kind]?kind:'port',index=clamp((o.index||1)-1,0,4);
        const k=Object.keys(subjects).indexOf(subject)+index;
        return {subject,index,dx:(k%2?-1:1)*(36+k%4*6),dy:k%3===2?-18:16};
    },(s,dt,I,K)=>{
        if(s.assist)s.dx=s.dy=0;
        s.fine=!!K.sneak&&!s.assist;
        const amt=dt*(s.fine?33:88),nudge=s.fine?1:4;
        s.flash=max(0,(s.flash||0)-dt);
        if(!s.assist){
            const h=+!!(K.right||I.right)-+!!(K.left||I.left),v=+!!(K.down||I.down)-+!!(K.up||I.up);
            s.dx=clamp(s.dx-h*max(amt,I.left||I.right?nudge:0),-92,92);s.dy=clamp(s.dy-v*max(amt,I.up||I.down?nudge:0),-45,45);
        }
        const [x,y]=offset(s);
        if(!I.ok&&!I.cam)return;
        if(!focused(x,y)){Sfx.back();s.missed=true;s.flash=.28;return;}
        Sfx.tone(240,.05,'square',.035,62);s.shot=[x,y];
        win(s,'IN FOCUS',negatives[s.subject],{subject:s.subject});
    },(s,a,t)=>{
        const [dx,dy]=s.shot||offset(s),[label,rx,ry]=subjects[s.subject],good=focused(dx,dy);
        const y=88,c=good?mint:warm;
        a.g.save();
        const sway=s.subject==='ship'&&!s.shot&&!s.assist?round(13*sin(t*1.4)):0;
        a.g.translate(dx-sway,dy);
        subject(s,a,t,X,y);
        a.g.restore();
        if(!s.shot){
            // The focus meter tracks both axes. Its window is exactly the
            // accepted exposure, even while the ship is moving.
            const edge=s.flash>0?red:good?mint:gold;
            box(a,14,24,63,48,dark,rim);
            a.hl(18,48,55,rim).vl(45,27,42,rim);
            box(a,40,44,11,9,blue,mint);
            const px=45+clamp(round(dx*.5),-26,26),py=48+clamp(round(dy*.5),-19,19);
            a.r(px-1,py-1,3,3,edge);
            if(s.flash>0)reticle(a,X,y,190,67,red);
            reticle(a,X+dx,y+dy,rx,ry,edge);
            reticle(a,X+1,y+1,rx+6,ry+5,dark);
            reticle(a,X,y,rx+6,ry+5,c);
            a.hl(X-5,y,11,dark).vl(X,y-5,11,dark).hl(X-5,y-1,11,c).vl(X-1,y-5,11,c);
        }
        const name=label+(s.subject==='ship'?'   '+(s.index+1)+' / 5':'');
        a.r(0,0,W,16,'#0a1024d4').r(0,164,W,16,'#0a1024d4');
        text(a,name,7,1,warm,183,'left');
        text(a,good?'IN FOCUS':s.fine?'FINE   35 mm':'MF   35 mm',W-7,1,c,155,'right');
        text(a,s.subject==='van'?'1/125    f 2.8    ISO 1600':'1/500    f 5.6    ISO 200',7,165,ice,180,'left');
        text(a,good?'READY':(dx>9?'→ Right   ':dx< -9?'← Left   ':'')+(dy>7?'↓ Down':dy< -7?'↑ Up':''),W-8,165,good?mint:gold,171,'right');
        return good?'Hold the shot. Press C or SPACE.':s.missed?'Try again. Fit the gold corners inside the white frame.':'Pan until the gold corners fit inside the white frame.';
    });

    // The clerk's voucher is a look-up puzzle. Each selection is checked
    // against the torn carbon on the left, and accepted fields stay put.
    const fields=[
        ['Container',['VSSU 471882','VSSU 417882','VSSU 417828'],1,'Read the number in pairs. 41, 78, 82.'],
        ['Declaration',['Temporary export','Private collection','Cultural loan'],2,'The museum will get its pieces back.'],
        ['Clearance',['Diplomatic seal','Customs bond','Open inspection'],0,'Check the circular seal on the carbon.']
    ];
    function smallForm(s,a,w,h){
        const [field,options,index]=fields[s.row];
        const width=min(w-16,282),x=(w-width)>>1,y=(h>>1)-50;
        box(a,x,y,width,99,'#e8d7b2','#917855');
        box(a,x+4,y+4,width-8,38,'#ffe8a1',rim);
        text(a,'CARBON    /    '+field,w>>1,y+8,ink,width-16);
        text(a,options[index],w>>1,y+23,'#812c31',width-12);
        text(a,'Copy request   '+(s.row+1)+' / 3',w>>1,y+47,ink,width-16);
        box(a,x+4,y+65,width-8,28,night,rim);
        text(a,'◄   '+options[s.sel]+'   ►',w>>1,y+72,gold,width-13);
    }
    register('portForms','SHIPPING DESK','← → Change field    SPACE Stamp',
        ()=>({row:0,sel:0}), (s,dt,I)=>{
            const row=fields[s.row];
            if(!row)return;
            if(step(I)){s.sel=(s.sel+step(I)+3)%3;s.warning='';Sfx.move();}
            if(s.assist){s.sel=row[2];s.warning='';}
            if(!I.ok)return;
            if(s.sel!==row[2]){s.warning=row[3];return Sfx.back();}
            s.warning='';s.row++;s.sel=s.assist&&fields[s.row]?fields[s.row][2]:1;Sfx.tone(138,.08,'square',.04,44);
            if(s.row===3)win(s,'FILED','The clerk tears along the perforation and hands you the duplicate.');
        },(s,a)=>{
            wood(a,'#745043','#43343f');
            box(a,11,14,170,154,'#6a747c',dark);
            a.r(17,11,159,153,'#e3d0a6').r(19,9,155,150,'#bad5d7').r(22,8,150,149,'#ffe8a1');
            for(let j=0;j<12;j++)a.ell(27,15+j*12,2,2,'#526977');
            text(a,'CARBON    /    02',101,16,blue,132);
            a.hl(33,32,130,rim).hl(33,33,130,rim);
            text(a,'VSSU 417882',99,40,ink);
            text(a,'Cultural loan',99,58,ink);
            a.hl(35,78,126,rim);
            for(let j=0;j<31;j++)a.r(41+j*4,83,1+j%3,10+(j%3===1?4:0),'#39687c');
            a.ell(98,124,25,25,'#a24642').ell(98,124,23,23,'#ffe8a1').ell(98,124,20,20,'#bb6456').ell(98,124,18,18,'#ffe8a1');
            a.r(38,115,120,18,'#ffe8a1').hl(40,114,116,'#a24642').hl(40,133,116,'#a24642');
            text(a,'Diplomatic seal',98,117,'#852e35');
            box(a,194,13,187,161,ink,dark);
            a.r(198,9,179,160,'#dfbe8a').r(197,7,179,160,'#ffedc4').hl(203,28,166,'#b58c5c');
            text(a,'COPY REQUEST',286,12,ink);
            for(let j=0;j<3;j++){
                const [title,values,answer]=fields[j],active=j===s.row,done=j<s.row,y=33+j*44;
                text(a,title,206,y,'#77452b',137,'left');
                if(done)text(a,'OK',355,y,'#1b684c');
                box(a,204,y+15,165,21,active?blue:'#f0d9ad',active?ink:'#bb9164');
                const n=done?answer:s.sel;
                text(a,done||active?values[n]:'–',286,y+19,active?white:ink,134);
                if(active)for(const sign of [-1,1])text(a,sign===-1?'◄':'►',286+sign*72,y+19,gold);
            }
            return 'Copy the three details from the carbon slip.';
        });

    // A balance compares two masses, no matter which way the scale faces.
    // The low pan always belongs to the heavier one.
    function weight(a,x,y,silver=false){
        const [hi,mid,lo]=silver?['#e9f9ff','#99bace','#516588']:['#ffdd8d','#d7924d','#965134'];
        a.r(x-5,y-25,10,8,ink).r(x-4,y-24,8,6,lo).r(x-3,y-24,6,3,hi);
        a.ell(x,y-25,7,3,ink).ell(x,y-26,6,2,hi);
        a.r(x-12,y-18,24,18,ink).r(x-11,y-17,22,16,lo).r(x-10,y-17,15,16,mid);
        a.r(x-8,y-15,3,13,hi).ell(x,y-17,11,3,hi).ell(x+1,y-17,8,2,mid);
        a.hl(x-11,y-2,22,mid);
    }
    function pan(a,x,y,silver){
        a.line(x-19,y,x,y-43,dark).line(x+19,y,x,y-43,dark);
        a.ell(x,y,24,6,ink).ell(x,y-2,23,5,gold).ell(x,y-2,19,3,'#9b5d39');
        weight(a,x,y-2,silver);
        a.r(x-18,y,36,3,'#de9959').hl(x-18,y,36,warm);
    }
    register('portScales','THE FISH MARKET','← → Swap weight    SPACE Flag fake',
        ()=>({sel:0,light:1+floor(Math.random()*2),tilt:0}),
        (s,dt,I)=>{
            if(step(I)){s.sel=(s.sel+step(I)+3)%3;s.warning='';Sfx.move();}
            if(s.assist){s.sel=s.light;s.warning='';}
            const n=s.sel===s.light?12:0;
            s.tilt+=Game.set.motion?n-s.tilt:(n-s.tilt)*min(1,dt*14);
            if(!I.ok)return;
            if(s.sel!==s.light){s.warning='Level beam. This one weighs exactly 500 g.';return Sfx.back();}
            s.tilt=12;
            win(s,'SHORT MEASURE','Brass dust comes away on your palm. Someone has filed the underside of the weight.');
        },(s,a,t)=>{
            canal(a,t);a.r(0,0,W,H,'#23304f77');
            // The edge of the striped awning and the two timber uprights.
            for(const x of [31,349])a.r(x,0,10,H,'#593c36').r(x+1,0,3,H,'#c6834d');
            for(let x=0;x<W;x+=22){
                const c=x%44?'#a04443':'#ffe2a5';
                a.r(x,0,22,6,c).ell(x+10,6,10,5,c);
            }
            woodCounter(a);
            const v=round(s.tilt);
            a.ell(153,147,109,9,'#22162b77').r(121,130,64,15,night).r(124,132,58,9,'#337275').hl(124,132,58,mint);
            a.poly([[133,132],[153,40],[173,132]],ink).poly([[138,130],[153,47],[168,130]],'#337275');
            a.line(142,128,153,55,mint).r(150,34,6,98,'#254959');
            a.ell(153,35,25,22,ink).ell(153,35,23,20,gold).ell(153,35,21,18,warm);
            for(let j=-2;j<=2;j++)a.r(152+j*6,20+abs(j)*2,2,4,'#955e43');
            a.line(153,42,153+v,23+round(v*.2),'#b74939').ell(153,42,3,3,'#8c4b2f');
            for(let i=0;i<7;i++)a.line(72,61+v+i,234,61-v+i,[ink,gold,warm,'#da9457','#bd7745','#95532e',ink][i]);
            a.ell(153,64,10,10,ink).ell(153,64,8,8,gold).ell(153,64,4,4,'#ac5d33');
            pan(a,72,107+v,true);pan(a,234,107-v,false);
            for(const [x,msg] of [[72,'500 g'],[234,'ABC'[s.sel]+'   /   500 g']]){
                box(a,x-41,136,82,20,night,rim);text(a,msg,x,139,mint,75);
            }
            box(a,279,21,99,144,'#181f35cf',ink);
            for(let j=0;j<3;j++){
                const y=47+j*41;
                if(s.sel===j)box(a,286,y-22,85,40,'#335f63',gold);
                weight(a,310,y+11);
                text(a,'ABC'[j],346,y-10,j===s.sel?gold:white);
            }
            return 'Find the light weight. Its pan will rise.';
        });
    function woodCounter(a){
        a.r(0,124,W,56,'#5b3840').r(0,126,W,18,'#b67e57').r(0,145,W,17,'#a66f4f');
        a.r(0,163,W,17,'#93604a').hl(0,125,W,gold).hl(0,164,W,'#e3a569');
        for(let j=0;j<4;j++){
            const x=19+56*j,y=166+(j%2)*4;
            a.ell(x,y,16,5,'#487286').ell(x,y,15,3,'#97c1cc').ell(x+4,y+2,10,2,'#eee6d7');
            a.poly([[x-14,y],[x-24,y-5],[x-23,y+4]],'#6290a5').px(x+10,y-2,dark);
        }
    }

    // Five grips on the terminal fence. The lamp sweeps continuously.
    // In reduced motion it changes positions only after a successful move.
    const grips=[1,0,1,2,1];
    function beam(s){
        return Game.set.motion?[2,1,0,1,2,0][s.row]:1+1.2*sin(s.t*1.54);
    }
    function lit(s){
        return !s.assist&&abs(s.sel-beam(s))<.42;
    }
    register('portClimb','WIRE AND SHADOW','← → Choose grip    SPACE Climb',
        ()=>({row:0,sel:1,foot:1}),
        (s,dt,I)=>{
            if(step(I)){s.sel=(s.sel+step(I)+3)%3;s.warning='';Sfx.move();}
            if(s.assist){s.sel=grips[s.row];s.warning='';}
            if(s.sel===grips[s.row]&&!lit(s))s.warning='';
            if(!I.ok)return;
            if(s.sel!==grips[s.row]){s.warning='Loose wire. Try the wrapped rail.';return Sfx.back();}
            if(lit(s)){s.warning='Keep still until the beam moves.';return Sfx.back();}
            s.foot=s.sel;s.row++;s.warning='';Sfx.tone(330+s.row*60,.09,'triangle',.05,80);
            if(s.row===grips.length)win(s,'OVER THE WIRE','You drop into the narrow strip of shadow on the far side.');
        },(s,a,t)=>{
            canal(a,t,false,true);
            for(let i=0;i<7;i++)containerAt(a,i*63-7,89,61,38,CONT[(i+1)%6],i%2);
            a.r(0,118,W,62,'#43445b').r(0,0,W,H,'#14244580');
            for(let xx=-144;xx<W;xx+=18){
                a.line(xx,29,xx+133,162,'#7583a567').line(xx,162,xx+133,29,'#a2b0cd66');
            }
            for(const x of [30,96,292,357])a.r(x,23,7,149,'#162136').r(x+1,24,4,146,rim).vl(x+1,24,146,ice);
            a.r(0,27,W,6,'#243552').hl(0,28,W,ice).r(0,157,W,7,'#253553').hl(0,157,W,rim);
            const px=j=>X+54*(j-1),py=i=>144-26*i;
            for(let j=0;j<grips.length;j++){
                const y=py(j);
                for(let k=0;k<3;k++){
                    const x=px(k),bound=grips[j]===k;
                    a.r(x-19,y-2,38,7,night).r(x-18,y-1,36,4,bound?'#aa7248':'#596583');
                    a.hl(x-18,y-1,36,bound?gold:'#96a5c0');
                    if(bound)for(let i=0;i<4;i++)a.r(x-8+i*4,y-3,3,8,j<s.row?mint:gold);
                    else a.r(x-3,y-2,6,6,'#252839').line(x-4,y+1,x-1,y+6,'#a4b3ce');
                }
            }
            const cx=px(beam(s));
            if(!s.assist){
                a.poly([[cx-20,0],[cx+20,0],[cx+27,H],[cx-27,H]],'#f4eb9f62');
                a.poly([[cx-13,0],[cx+13,0],[cx+27,H],[cx-27,H]],'#fff0b64d');
                a.r(cx-9,6,18,6,white).ell(cx,14,12,3,gold);
            }
            if(s.row<5){
                reticle(a,px(s.sel),py(s.row)+1,22,7,lit(s)?red:mint);
                actor(a,'me',px(s.foot),py(s.row)+25,DIR.up,s.row*2,'walk');
            }
            box(a,6,5,70,19,night);text(a,s.row+' / 5',41,8,warm);
            if(s.row<5&&s.sel===grips[s.row])return lit(s)?'Light on the grip. Wait in cover.':'Taped grip in shadow. Climb now.';
            return 'Choose the taped grip and wait for shadow.';
        });

    // The night ferry. A mistake costs a stride, never the lead or the
    // Codex. In step mode the runner can wait at every new obstruction.
    const barriers=[
        [1,2],[0],[1,2],[0,1],[2,0],[1],[0,2]
    ];
    const stepRun=s=>Game.set.motion||s.assist;
    function obstacle(a,x,y,n){
        a.ell(x+1,y,18,4,'#0b0d2599');
        if(n%3===0){
            a.r(x-12,y-21,25,20,dark).r(x-11,y-20,23,18,'#986043');
            a.r(x-10,y-19,20,16,'#c89058').hl(x-11,y-21,24,gold);
            a.line(x-10,y-19,x+10,y-3,'#684833').line(x+10,y-19,x-10,y-3,'#684833');
            for(let i=-1;i<=1;i+=2)a.vl(x+9*i,y-18,16,warm);
        }else if(n%3===1){
            for(const dx of [-12,12])a.ell(x+dx,y-4,4,4,dark).px(x+dx,y-4,ice);
            a.r(x-17,y-17,36,11,'#266a7b').r(x-21,y-19,40,3,'#b7d8c9').r(x-19,y-8,38,2,ink);
            for(const dx of [-12,1,10])a.ell(x+dx,y-20,6,3,'#bad0d7').px(x+dx+2,y-21,night);
        }else{
            for(const dx of [-11,11])a.r(x+dx-2,y-16,4,15,rim).r(x+dx-4,y-3,8,3,ice);
            a.r(x-16,y-21,33,11,'#d54b38').r(x-16,y-20,33,3,'#ff8267');
            for(let q=0;q<4;q++)a.poly([[x-15+q*8,y-11],[x-12+q*8,y-11],[x-9+q*8,y-20],[x-12+q*8,y-20]],warm);
        }
    }
    function ferry(a,x,y){
        a.ell(x,y,67,7,'#cdbda447');
        a.poly([[x-62,y-16],[x+62,y-16],[x+53,y],[x-55,y]],'#183640');
        a.r(x-56,y-24,114,11,'#347460').r(x-58,y-25,118,3,mint);
        a.r(x-22,y-45,42,25,'#e1ddcc').r(x-26,y-47,50,3,'#408979').hl(x-25,y-48,46,mint);
        for(let i=-2;i<=1;i++)a.r(x+i*10,y-42,8,8,'#274461').hl(x+i*10,y-42,7,gold);
        for(const dx of [-44,40])a.ell(x+dx,y-15,6,6,dark).ell(x+dx,y-15,3,3,'#467475');
        a.vl(x,y-60,15,ice).r(x-2,y-62,5,3,red).r(x-11,y-26,13,7,gold);
    }
    register('portChase','THE NIGHT FERRY','↑ ↓ Move    SPACE Start / step',
        ()=>({leg:0,lane:1,visual:1,pace:0,started:false,stuck:false,stumbles:0}),
        (s,dt,I)=>{
            const blocks=barriers[s.leg];
            if(!blocks)return;
            const direction=+(!!I.down)-+(!!I.up);
            if(direction){s.lane=clamp(s.lane+direction,0,2);Sfx.move();}
            if(s.assist)s.lane=[0,1,2].find(i=>!blocks.includes(i));
            s.visual=stepRun(s)?s.lane:s.visual+(s.lane-s.visual)*min(1,dt*24);
            if(!s.started){if(!I.ok)return;s.started=true;}
            if(s.stuck||stepRun(s)){
                if(!I.ok)return;
                s.pace=1;
            }else{
                s.pace+=dt*(.41+.018*s.leg);
                if(s.pace<1)return;
            }
            if(blocks.includes(s.lane)){
                if(!s.stuck)s.stumbles++;
                s.stuck=true;s.warning='Cut to the clear lane and press SPACE.';Sfx.back();return;
            }
            s.stuck=false;s.warning='';s.leg++;s.pace=0;
            Sfx.tone(115+22*s.leg,.09,'triangle',.07,60);
            if(s.leg===barriers.length)win(s,'ABOARD',s.stumbles?
                'A passenger drags you up the ramp. The ferry pulls away.':
                'The last bollard slips past. Both men are still on the quay.',{stumbles:s.stumbles});
        },(s,a,t)=>{
            const leg=min(s.leg,6),blocks=barriers[leg],slip=stepRun(s)||!s.started;
            const travelled=round((s.leg+s.pace)*255);
            const x=s.stuck?125:slip?256:340-round(243*s.pace);
            const y=i=>93+33*i;
            canal(a,t,false,true);
            if(leg>=4)ferry(a,clamp(682-round(travelled*.29),190,409),67);
            if(leg<5){
                const scroll=slip?0:travelled%64;
                for(let j=0;j<8;j++){
                    const xx=j*64-scroll;
                    if(leg>2&&xx>187)continue;
                    containerAt(a,xx,40,63,25,CONT[(j+1)%5],j%2);
                    if(j%3===0&&leg<3)containerAt(a,xx,14,63,25,CONT[(j+3)%5],false);
                }
            }
            a.r(0,64,W,116,'#34425a').hl(0,64,W,'#a0947a').r(0,43,W,23,'#1822425a');
            for(let j=0;j<3;j++){
                a.r(0,y(j)-25,W,32,j%2?'#37485c':'#3b4c63').hl(0,y(j)+7,W,'#23334b');
                for(let k=-1;k<10;k++)a.r(k*54-(slip?0:travelled%54),y(j)+6,22,2,'#caa16a');
            }
            const frame=slip||s.stuck?0:floor(t*17)%12;
            for(let j=0;j<3;j++){
                const yy=y(j),selected=s.lane===j;
                if(selected)a.r(0,yy-24,W,29,'#7298b32b').r(0,yy-24,4,29,gold);
                if(blocks.includes(j))obstacle(a,x,yy-2,j+leg);
                else{
                    for(const dx of [-8,1,10]){
                        a.line(x+dx-3,yy-14,x+dx+2,yy-9,mint).line(x+dx+2,yy-9,x+dx-3,yy-4,mint);
                    }
                }
            }
            actor(a,'guardman',s.stuck?45:25,y(1),DIR.right,frame,'run');
            actor(a,'me',88,round(y(s.visual)),DIR.right,frame,s.stuck?'idle':'run');
            box(a,8,6,162,22,night);text(a,leg<3?'Container yard':leg<5?'Fish sheds':'Ferry ramp',89,10,warm,149);
            box(a,205,6,178,22,night);
            for(let j=0;j<7;j++)a.r(213+j*24,14,18,6,j<s.leg?mint:j===s.leg?gold:rim);
            if(stepRun(s))return 'Step mode. Choose a clear lane, then press SPACE.';
            return s.started?'Follow the open lanes to the ferry.':'Dodge the cargo. Press SPACE when you’re ready.';
        });

    // The story can show the same moment even when the reporter decides
    // to keep the lens cap on. Nothing here starts or resolves an activity.
    let still;
    function draw(g,kind,x,y,w,h,t=0){
        if(!['van','crate'].includes(kind)||w<1||h<1)return;
        if(!still)still=mk(W,H);
        const [image,ctx]=still;
        subject({subject:kind},pa(ctx),Game.set.motion?0:t,X,88);
        const scale=min(W/w,H/h),sw=max(1,round(w*scale)),sh=max(1,round(h*scale));
        g.save();g.imageSmoothingEnabled=false;
        g.drawImage(image,(W-sw)>>1,(H-sh)>>1,sw,sh,round(x),round(y),round(w),round(h));
        g.restore();
    }
    return {draw};
})();
