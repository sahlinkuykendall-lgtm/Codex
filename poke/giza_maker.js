// The field dossier. Edit a draft until the player approves the whole file.
// Intro.finish remains the only place that commits appearance to Game.player.
const GizaMaker = (() => {
    const phases = ['gender','creator','name','confirm'];
    const pages = [
        ['Features', ['skin','build','eyeCol','mark','face']],
        ['Hair & hats', ['hair','hairCol','facialHair','head','headCol']],
        ['Outfit', ['top','topCol','bot','botCol','shoes','acc']]
    ];
    const cat = k => CREATOR.find(c => c.key===k);
    const presets = [
        ['Fieldwork', {}],
        ['Cartographer', {skin:7,hair:6,hairCol:1,eyeCol:3,head:0,face:5,mark:1,top:4,topCol:6,bot:2,botCol:2,shoes:2,acc:15}],
        ['Harbour', {skin:12,hair:10,hairCol:4,head:13,headCol:8,top:14,topCol:5,bot:9,botCol:18,shoes:6,acc:13}],
        ['Night watch', {skin:8,hair:14,hairCol:11,eyeCol:4,head:16,mark:2,top:12,topCol:14,bot:1,botCol:10,shoes:1,acc:12}],
        ['Rally driver', {skin:2,hair:13,hairCol:5,eyeCol:8,head:0,face:6,top:12,topCol:7,bot:11,botCol:10,shoes:3,acc:11}],
        ['Archivist', {skin:5,hair:17,hairCol:8,eyeCol:1,head:0,face:1,top:8,topCol:5,bot:4,botCol:1,acc:15}],
        ['Photojournalist', {skin:14,hair:15,hairCol:3,eyeCol:2,head:0,mark:3,top:13,topCol:3,bot:1,botCol:0,acc:3}],
        ['Desert camp', {skin:6,hair:9,hairCol:2,eyeCol:0,head:5,face:3,top:9,topCol:15,bot:4,botCol:0,shoes:4,acc:5}],
        ['After hours', {skin:11,hair:16,hairCol:15,eyeCol:10,head:14,headCol:13,mark:4,top:11,topCol:9,bot:10,botCol:5,shoes:6,acc:8}]
    ];
    const keys=['ABCDEFGHIJ','KLMNOPQRST',"UVWXYZ '-.",'abcdefghij','klmnopqrst','uvwxyz'];
    const {floor,round,min,max,sin,cos,PI} = Math;
    const night='#11162e', jade='#62d8be', amber='#f6b44d', gold='#ffdc89', paper='#fff2cc', dim='#a7bad0';
    const wrap=(i,n)=>(i+n)%n;
    const original={start:Intro.start,key:Intro.key,draw:Intro.draw,update:Intro.update};
    const active = i => phases.includes(i.phase) && !Dlg.active;
    let fieldKit=0, page=0, base=0, preset=0, custom=false, turn=0, typed=false;
    function outfit(i){
        i.choices = {...(i.gender==='f'?CHOICES_F:CHOICES_M), ...presets[preset][1]};
        custom=false;
    }
    function change(i,d) {
        if (i.phase==='gender') {
            if (base===0) {
                i.gender = i.gender==='m'?'f':'m';
                if (!custom) outfit(i);
            } else {
                preset=wrap(preset+d,presets.length);
                outfit(i);
            }
        } else {
            const key=pages[page][1][i.row];
            i.choices[key]=wrap(i.choices[key]+d,cat(key).opts.length);
            custom=true;
        }
        Sfx.tick();
    }
    function switchTab(i,d) {
        page=wrap(page+d,pages.length);i.row=0;Sfx.move();
    }
    function to(i, phase, back=false) {
        i.phase=phase;
        if(phase==='name'){i.kx=0;i.ky=0;typed=!!i.name;}
        if(phase==='confirm') i.confirmSel=0;
        if(back)Sfx.back();else Sfx.ok();
    }
    function write(i,ch) {
        if(i.name.length>=10 || ch===' ' && (!i.name||i.name.endsWith(' '))) return Sfx.bump();
        i.name+=ch;Sfx.tick();
    }
    Intro.start=function(){
        fieldKit=page=base=preset=turn=0;custom=typed=false;
        original.start.call(this);
    };
    Intro.key=function(e){
        if(!active(this))return original.key.call(this,e);
        if(e.ctrlKey||e.metaKey||e.altKey)return false;
        const k=e.key;
        if(this.phase==='name'){
            if(k==='Backspace'){this.name=this.name.slice(0,-1);Sfx.back();return true;}
            if(k.length===1 && (/^[A-Za-z'.-]$/.test(k) || typed&&k===' ')){
                if(!e.repeat)write(this,k);
                typed=true;return true;
            }
        } else if(this.phase==='creator'||this.phase==='gender'){
            if(k==='Tab'&&this.phase==='creator'){if(!e.repeat)switchTab(this,e.shiftKey?-1:1);return true;}
            if(k.toLowerCase()==='t'){if(!e.repeat){turn=wrap(turn+1,4);Sfx.move();}return true;}
            if(k.toLowerCase()==='r'){
                if(!e.repeat){
                    this.choices=randomChoices();
                    if(Math.random()<.65)this.choices.head=0;
                    if(Math.random()<.6)this.choices.facialHair=0;
                    if(Math.random()<.5)this.choices.face=0;
                    custom=true;Sfx.ok();
                }
                return true;
            }
        }
        return false;
    };
    Intro.update=function(dt,I){
        if(!active(this))return original.update.call(this,dt,I);
        this.t+=dt;
        const dx=I.left?-1:I.right?1:0,dy=I.up?-1:I.down?1:0;
        if(I.back) return to(this, ['background','gender','creator','name'][phases.indexOf(this.phase)],true);
        if(this.phase==='gender'){
            if(dy){base=1-base;Sfx.move();}
            if(dx)change(this,dx);
            if(I.ok||I.enter)to(this,'creator');
        } else if(this.phase==='creator'){
            if(I.enter)return to(this,'name');
            if(dy){
                this.row+=dy;
                if(this.row>=pages[page][1].length)switchTab(this,1);
                else if(this.row<0){switchTab(this,-1);this.row=pages[page][1].length-1;}
                else Sfx.move();
            }
            if(dx||I.ok)change(this,dx||1);
        } else if(this.phase==='name'){
            if(dx||dy){
                if(typed){this.ky=6;this.kx=1;typed=false;}
                this.ky=wrap(this.ky+dy,7);
                const n=this.ky===6?2:keys[this.ky].length;
                this.kx=wrap(min(this.kx,n-1)+dx,n);
                Sfx.move();
            }
            if(I.enter&&this.name.trim())return to(this,'confirm');
            if(I.ok){
                if(this.ky<6)write(this,keys[this.ky][this.kx]);
                else if(!this.kx){this.name=this.name.slice(0,-1);Sfx.back();}
                else if(this.name.trim())to(this,'confirm');
                else Sfx.bump();
            }
        } else {
            if(dx && BACKGROUNDS[this.bg].id==='archaeologist') {
                fieldKit=wrap(fieldKit+dx,GizaTrace.kits.length);
                Sfx.tick();
            }
            if(dy){this.confirmSel=wrap(this.confirmSel+dy,4);Sfx.move();}
            if(I.ok||I.enter){
                if(!this.confirmSel){
                    if(BACKGROUNDS[this.bg].id==='archaeologist')this.choices.fieldKit=fieldKit;
                    else delete this.choices.fieldKit;
                    Sfx.ok();this.finish();
                }
                else to(this,['','creator','name','background'][this.confirmSel],true);
            }
        }
    };

    // Keep the controls legible on the closest zoom and on very wide views.
    function label(g,text,x,y,color=paper,align='left',limit=Infinity){
        const w=Txt.width(text);
        if(w<=limit)return Txt.draw(g,text,x,y,{align,col:color});
        const o=align==='center'?limit>>1:align==='right'?limit:0;
        const smooth=g.imageSmoothingEnabled;
        g.imageSmoothingEnabled=true;
        g.drawImage(Txt.make(text,color),x-o,y,limit,14);
        g.imageSmoothingEnabled=smooth;
    }
    function diamond(a,x,y,r,color) {
        a.poly([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],color);
    }
    // A sunburst over the plateau, printed behind the permit photograph.
    let plate;
    function photo(g,x,y,w,h){
        if(!plate||plate.width!==w||plate.height!==h){
            const [c,p]=mk(w,h), a=pa(p);
            const cx=w>>1, cy=round(h*.61), r=round(h*.51);
            a.vgrad(0,0,w,h,'#123657','#509e99');
            for(let j=0;j<34;j++){
                const angle=j*2*PI/34;
                const ray=d=>[cx+round(w*cos(angle+d)),cy+round(w*sin(angle+d))];
                a.poly([[cx,cy],ray(0),ray(.08)],'rgba(124,210,197,.16)');
            }
            a.ell(cx,cy,r,r,'#276773').ell(cx,cy,r-2,r-2,gold).ell(cx,cy,r-3,r-3,'#bb7452');
            a.ell(cx,cy,r-6,r-6,'#f1ae59');
            for(let j=0;j<24;j++){
                const d=j*PI/12;
                diamond(a,cx+round((r-4)*cos(d)),cy+round((r-4)*sin(d)),1,gold);
            }
            for(let i=0;i<8;i++){
                const v=(i*17)%(h>>1),u=(i*41)%w;
                a.hl(u,v,1+i%3,'#94d0bf').px(u+1,v+1,'#94d0bf');
            }
            for(const [u,v,d] of [[0,.87,.30],[.8,.84,.41],[.17,.87,.21]]){
                const mid=round(w*u), bottom=round(h*v), dY=round(h*d);
                a.poly([[mid-dY,bottom],[mid,bottom-dY],[mid+dY,bottom]],'#815354');
                a.poly([[mid-dY,bottom],[mid,bottom-dY],[mid+round(dY*.2),bottom]],'#e1935f');
                a.line(mid-dY,bottom,mid,bottom-dY,'#fcd187');
            }
            a.poly([[0,cy+7],[w,cy+round(h*.19)],[w,h],[0,h]],'#72495b');
            a.poly([[0,h-4],[w,cy+9],[w,h],[0,h]],'#463855');
            plate=c;
        }
        g.drawImage(plate,x,y);
    }
    function preview(g,i,x,y,w,h,t,stacked){
        const a=pa(g), cx=x+(w>>1), bottom=y+h-5;
        const strip=stacked?0:min(round(h*.34),max(46,round(w*.41))), ph=h-strip-9;
        const size=min(stacked?floor(w*.55):w-8,ph);
        const pane=stacked?min(ph,floor(w*.55)):w-8;
        photo(g,x+4,y+4,pane,ph);
        GizaPortraits.draw(g,x+4+((pane-size)>>1),y+4+ph-size,size,'__player__',false,'neutral',t,false,i);
        const start=x+4+pane, room=w-pane-8;
        if(stacked) {
            a.vl(start,y+4,ph,'#bd8852');
            a.vgrad(start+1,y+4,room-1,ph,'#242b47','#0e182d');
        } else {
            a.hl(x+4,bottom-strip,w-8,'#bd8852');
            a.vgrad(x+4,bottom-strip+1,w-8,strip,'#242b47','#0e182d');
        }
        const sheet=i.preview(), scale=stacked?min(3,room/56,(ph-4)/37):min(3,(w-10)/88,(strip-2)/35);
        const dirs=[DIR.down,DIR.right,DIR.up,DIR.left], soles=bottom-3;
        for(const j of [-1,0,1]){
            if(stacked&&j===1)continue;
            const u=stacked?start+round(room*(j<0?.25:.75)):cx+round(j*(w-10)/3), d=dirs[wrap(turn+j+1,4)];
            const running=j===0&&Game.set.motion!==1;
            const sprite=GizaArt.preview(sheet,d,running?'walk':'idle',floor(t*(running?12:4))%12,t%3.72<.12);
            const width=round(44*scale),height=round(40*scale);
            a.ell(u,soles,round(scale*10),max(2,round(scale*2)),'#070c22');
            a.hl(u-7,soles+3,14,'#304962');
            g.drawImage(sprite,u-(width>>1),soles-round(36*scale),width,height);
        }
    }
    function color(key,i){
        if(key==='skin')return SKINS[i][0];
        if(key==='hairCol')return HAIRS[i][0];
        if(key==='eyeCol')return EYE_COLORS[i];
        if(key==='headCol'&&!i)return null;
        if(['headCol','topCol','botCol'].includes(key))return CLOTH[CLOTH_LIST[i-(key==='headCol'?1:0)][1]][1];
        return null;
    }
    function option(g,x,y,w,h,on,k,v,swatch){
        const a=pa(g), mid=y+(h>>1);
        if(on){
            a.r(x,y,w,h-1,'#175767').hl(x,y,w,'#40898b').vl(x,y,h-1,gold);
            for(const s of [-1,1]){
                const u=s<0?x+5:x+w-6;
                a.poly([[u,mid],[u-4*s,mid-4],[u-4*s,mid+4]],gold);
            }
        }else a.hl(x+3,y+h-1,w-6,'#242e4c');
        const lw=min(round(w*.36),Txt.width(k));
        label(g,k,x+13,mid-7,on?paper:dim,'left',lw);
        const space=w-lw-32-(swatch?13:0);
        label(g,v,x+w-13,mid-7,on?gold:paper,'right',space);
        if(swatch){
            const u=x+w-25-min(space,Txt.width(v));
            a.r(u,mid-5,10,10,on?paper:'#697b91').r(u+1,mid-4,8,8,swatch);
        }
    }
    function button(g,x,y,w,h,text,on){
        const a=pa(g);
        if(on){
            a.r(x+1,y,w-2,h-1,'#155c68').hl(x+1,y,w-2,jade).hl(x+1,y+h-2,w-2,'#2b7a82');
            diamond(a,x+7,y+(h>>1),3,gold);
        }
        label(g,text,x+(w>>1),y+(h>>1)-7,on?gold:dim,'center',w-22);
    }
    function baseScreen(g,i,x,y,w,h){
        const cx=x+(w>>1), row=min(31,floor(h*.15)),a=pa(g);
        label(g,'CHOOSE A STARTING LOOK',cx,y+floor(h*.02),gold,'center',w-4);
        const top=y+floor(h*.41), gap=floor((h*.41-16)*.12);
        // A row of actual miniature portraits. Show the neighbours of the
        // highlighted preset so the player can compare before switching.
        const size=min(floor(w/5)-4,top-y-16-gap*2), v=y+16+gap;
        for(let j=-2;j<=2;j++){
            const u=cx-(size>>1)+j*(size+4);
            const subject={gender:i.gender,choices:{...(i.gender==='f'?CHOICES_F:CHOICES_M), ...presets[wrap(preset+j,presets.length)][1]}};
            if(j===0)a.r(u-2,v-2,size+4,size+4,gold);
            a.vgrad(u,v,size,size,'#146772','#e9a662');
            GizaPortraits.draw(g,u,v,size,'__player__',false,'neutral',1,false,j===0?i:subject);
            if(j)a.r(u,v,size,size,'rgba(14,21,48,'+(Math.abs(j)===2?.45:.16)+')');
        }
        option(g,x,top,w,row,base===0,'Gender',i.gender==='m'?'Male':'Female');
        option(g,x,top+row,w,row,base===1,'Preset',custom?'Custom':presets[preset][0]);
        label(g,'Every detail is editable.',cx,top+2*row+floor((y+h-top-row*3-13)/2),jade,'center',w-8);
        button(g,x,y+h-row,w,row,'ENTER   Customise',true);
    }
    function editScreen(g,i,x,y,w,h){
        const a=pa(g), tab=min(24,floor(h*.14)), rows=pages[page][1];
        pages.forEach(([s],j)=>{
            const u=x+floor(j*w/3), v=x+floor((j+1)*w/3);
            if(j===page)a.r(u,y,v-u,tab,'#303b55').hl(u,y+tab-1,v-u,gold);
            label(g,s,u+((v-u)>>1),y+(tab>>1)-7,j===page?gold:dim,'center',v-u-5);
        });
        const keys=i.choices, top=y+tab+3, row=floor((h-tab-24)/rows.length);
        rows.forEach((key,j)=>{
            const v=keys[key], c=cat(key);
            const k=({botCol:'Leg colour',headCol:'Hat colour'})[key]||c.label;
            option(g,x,top+j*row,w,row,j===i.row,k,c.opts[v],color(key,v));
        });
        const k=rows[i.row], n=cat(k).opts.length, v=keys[k], u=y+h-14;
        const show=(['hair','hairCol'].includes(k)&&[4,5,6,11].includes(keys.head))?'Under headwear':
            k==='headCol'&&!keys.head?'No headwear':k==='eyeCol'&&[2,6].includes(keys.face)?'Behind lenses':
            (k==='bot'||k==='botCol')&&[7,8,9,10].includes(keys.top)?'Under robe':'';
        label(g,(v+1)+' / '+n,x+1,u,jade);
        if(show) label(g,show,x+w-1,u,gold,'right',w-60);
        else {
            const space=min(11,floor((w-46)/n)), start=x+w-space*n;
            for(let j=0;j<n;j++){
                const c=color(k,j);
                a.r(start+j*space,u+(c?2:4),space-1,c?9:4,c||(j===v?amber:'#435470'));
                if(j===v)a.hl(start+j*space,u+12,space-1,paper);
            }
        }
    }
    function nameScreen(g,i,x,y,w,h,t){
        const a=pa(g), cx=x+(w>>1), row=floor(h/9), slot=floor(w/10);
        label(g,'YOUR NAME',x+2,y+1,gold);
        label(g,i.name.length+' / 10',x+w-2,y+1,dim,'right');
        const bar=y+row;
        a.r(x,bar,w,row,'#0d1227').hl(x,bar+row-1,w,jade);
        label(g,i.name,cx,bar+(row>>1)-7,paper,'center',w-12);
        if(i.name.length<10&&(Game.set.motion===1||t%1<.65))a.vl(cx+(Txt.width(i.name)>>1)+2,bar+(row>>1)-6,11,gold);
        const top=bar+row+max(2,h-row*9);
        keys.forEach((s,j)=>{
            for(let b=0;b<s.length;b++){
                const u=cx+slot*(b-5), v=top+j*row, on=!typed&&i.ky===j&&i.kx===b;
                if(on)a.r(u,v,slot,row-1,'#137279');
                label(g,s[b]===' '?'_':s[b],u+(slot>>1),v+(row>>1)-7,on?gold:paper,'center');
            }
        });
        button(g,x,top+6*row,w>>1,row,'Delete',!typed&&i.ky===6&&!i.kx);
        button(g,cx,top+6*row,w>>1,row,'Done',typed||i.ky===6&&i.kx===1);
    }
    function confirmScreen(g,i,x,y,w,h){
        const b=BACKGROUNDS[i.bg], cx=x+(w>>1), row=floor(h*.14);
        label(g,i.name.trim(),cx,y+3,gold,'center',w-2);
        label(g,b.name,cx,y+floor(h*.15),paper,'center',w-2);
        const origin=b.origin?(i.egyptian?'  /  Egyptian':'  /  Foreign'):'';
        if(b.id==='archaeologist') {
            const kit=GizaTrace.kits[fieldKit];
            option(g,x,y+floor(h*.275),w,row,true,'Kit',kit.label);
        } else label(g,b.place.split('  ·  ')[0]+origin,cx,y+floor(h*.27),jade,'center',w-2);
        ['Begin chapter '+b.chapter,'Edit appearance','Edit name','Change background'].forEach((s,j)=>
            button(g,x,y+h-row*(4-j),w,row,s,i.confirmSel===j));
    }
    Intro.draw=function(g){
        if(!active(this))return original.draw.call(this,g);
        const t=Game.set.motion===1?1.6:this.t, W=Game.VW,H=Game.VH;
        GizaTitle.back(g,t,W,H);
        const stacked=W/H<1.08;
        const s=stacked?min(1,W/190,H/302):min(1,W/320,H/200);
        const h=min(stacked?438:336,floor(H/s)-6);
        const w=min(stacked?310:min(566,2*h),floor(W/s)-(stacked?6:12));
        const left=stacked?w:max(116,floor(w*.417)), right=stacked?w:w-left-6;
        const top=19, height=stacked?floor(h*.31):h-40, index=phases.indexOf(this.phase);
        g.save();
        g.translate(round((W-w*s)/2),round((H-h*s)/2));g.scale(s,s);
        g.imageSmoothingEnabled=s<1;
        const a=pa(g);
        a.r(0,0,w,17,'rgba(13,18,42,.88)');
        diamond(a,9,8,4,amber);diamond(a,9,8,2,night);
        label(g,['YOUR EXPLORER','APPEARANCE','SIGN YOUR FILE','REVIEW YOUR FILE'][index],19,2,gold);
        if(!stacked)label(g,BACKGROUNDS[this.bg].name,w-63,2,paper,'right',w-211);
        label(g,'0'+(index+1)+' / 04',w-6,2,jade,'right');
        GizaTitle.panel(g,0,top,left,height);
        const px=stacked?0:left+6, py=stacked?top+height+4:top, ph=stacked?h-py-34:height;
        GizaTitle.panel(g,px,py,right,ph);
        preview(g,this,0,top,left,height,t,stacked);
        [baseScreen,editScreen,nameScreen,confirmScreen][index](g,this,px+7,py+7,right-14,ph-14,t);
        const hints=[
            '▲▼ Select   ◄► Change   R Random   T Turn   ESC Back',
            '▲▼ Row   ◄► Change   TAB Page   R Random   T Turn   ENTER Next   ESC Back',
            'Type a name   /   Arrows + SPACE   ENTER Next   ESC Back',
            '▲▼ Choose    ENTER Select    ESC Back'
        ];
        const packing=BACKGROUNDS[this.bg].id==='archaeologist';
        if(packing) hints[3]='◄► Pack kit    K Repack in camp    ENTER Select    ESC Back';
        if(stacked) {
            const rows=[
                ['▲▼ Select   ◄► Change','R Random   T Turn   ESC Back'],
                ['▲▼ Row   ◄► Edit   TAB Page','R Mix   T Turn   ENTER Next   ESC Back'],
                ['Type or use arrows + SPACE','ENTER Next   ESC Back'],
                packing?['◄► Kit   K Repack in camp','▲▼ Choose   ENTER Select']:['▲▼ Choose   ENTER Select','ESC Back']
            ][index];
            a.r(0,h-30,w,30,'rgba(13,18,42,.95)');
            rows.forEach((s,j)=>label(g,s,w>>1,h-28+13*j,j?dim:paper,'center',w-5));
        } else {
            if(w<410)hints[1]='▲▼ Row  ◄► Edit  TAB Page  R Mix  T Turn  ENTER Next  ESC';
            a.r(0,h-17,w,17,'rgba(13,18,42,.95)');
            label(g,hints[index],w>>1,h-15,paper,'center',w-6);
        }
        g.restore();
    };
    return {pages,presets};
})();
