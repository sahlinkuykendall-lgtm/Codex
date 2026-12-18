// The underside of ordinary things. Only the original click target or a small,
// walkable prop is used. Never replace a scene, pickup, field kit or map.
const GizaCloseups=(()=>{
    const {round,min,max}=Math;
    const dark='#10182a',ink='#241d32',hide='#633939',red='#b83f32',rust='#9b5735',
          brass='#c58b50',gold='#ffcf74',ivory='#fff0cd',paper='#e8c994',blue='#255074',
          slaty='#304961',frost='#b3d4e3',jade='#78e1c4',sea='#176265';
    const get=id=>sflag('detail_'+id);
    const set=(id,v=true)=>sflag('detail_'+id,v);
    const bound=new WeakMap();
    // Each inspection has two views. In the trailer, opening the seal or
    // taking the envelope to Peter is a decision. Escape makes no decision.
    const plates={
        TENT:['Work Table','stub','The shallow drawer','Pull the brass ring','slip',
            'A plan held down with four potsherds. Beneath the table, a drawer no deeper than a pencil. Somebody has looped a blue ribbon through the ring.',
            'A yellow inventory slip wrapped around a little brass ibis. Two empty boxes. One says DIRECTOR, the other WITNESS. Miriam kept a blank one.'],
        HANA:[[190,140],'lake','A photograph by the tea','Turn the print over','photo',
            'Miriam and Hana on a landing stage, their feet in the Nile. Miriam’s hat is almost out of the picture.',
            '“For Hana. When the museum asks who found the ibis, make them put your name first. M.” The ink runs where someone set down a wet glass.'],
        DORM:[null,'rug','The loose corner','Lift the rug','rug',
            'A corner of the tea rug lifts with every footstep. Something hard taps against the boards.',
            'A biscuit tin full of coins. “Emergency fares. Take yours. No names.” The newest coin has a star scratched into it.'],
        MESS:[null,'bowl','A pencilled tally','Unfold the bill','bill',
            'The cook has pinned a grocer’s bill under a string of peppers. The totals on the front are in red.',
            '“If they ask for a receipt, charge me for the extra bowl.” Below it, eleven little strokes. One supper for each night the wages were late.'],
        FOREMAN:['Printer','print','The printer tray','Tilt toward the lamp','slip',
            'A reprint of a Foundation transfer slip. Someone put the page through the printer twice. I can feel the type with my thumb.',
            'The box for DIRECTOR PRESENT is already checked. The director’s signature line is empty. The check mark has the same faint stripes as the heading.'],
        TRAILER:['Ministry Letters','mail','Private correspondence','Break the seal','mail',
            'The oldest letter is six weeks old. “P. Lindqvist. Personal.” The seal will tear if I open it. I could take it to Peter unopened.',
            '“Peter, the yellow copy goes home with the witness. It cannot stay in your office. If the man who signed last spring asks again, give him my number.”'],
        MINPOST:[[250,60],'rule','A cabinet of circulars','Free the stuck page','law',
            'A laminated card has slid between the hanging files and the drawer. The number at the top matches a stack of old inventory books.',
            '“Draw a line through the box of any absent signatory before the copies are separated.” A blue slash cuts across the example.'],
        BOOTH:[[192,60],'hood','Farouk’s reading lamp','Turn the switch','lamp',
            'A switch on the base. Somebody has scratched a row of little arrows in the paint.',
            'With the bulb out I can see the arrows glow. They point down to the calendar. Farouk keeps something there.'],
        WORKSHOP:[[49,122],'dial','The test lamp','Turn the switch','lamp',
            'Mounir’s battery lamp has a little dial. Black paint around the bulb keeps the glare out of the cat’s eyes.',
            'The scale on the dial glows green. In the dark somebody has drawn two cat ears above the needle.'],
        DIGSHED:['Sieves','mesh','A stack of sieves','Separate the frames','mesh',
            'The crew stack the fine screens inside the coarse ones. The lowest frame is stuck fast with dried mud.',
            'A strip of cloth protects the fine mesh. “B spoil. Second pass. Keep anything brass.” The strip smells of machine oil.'],
        INFIRMARY:[[32,68],'quilt','The bed at the window','Turn back the sheet','quilt',
            'The sheet on the empty cot is a fine white cotton. A brown seam runs down one side, too thick for a hem.',
            'Old flour sacks, bleached and sewn together. The mender has embroidered a tiny name for each person who washed one.'],
        DARKROOM:[[26,133],'test','The rejected prints','Lift the top print','test',
            'A paper sleeve of contact prints, marked TOO DARK. A pale curve repeats at the edge of every frame.',
            'The pale blur is a fingertip. In the last shot the photographer has handed the camera to somebody else. Two women sit on a landing stage.'],
        LANTERN:[[228,64],'letters','The night box','Read the address','mail',
            'A wooden box of stamped envelopes. Each one has been addressed in a different hand.',
            '“To the driver who waited.” Some have a date. Some have a place. Safiya keeps all the ones without either.'],
        FREIGHT:[[235,61],'return','The last pigeonhole','Slide out a card','bill',
            'The brass label says UNCLAIMED. A thin card has curled around the partition.',
            '“Pair of black shoes. Left behind by the man who ran for the train.” In smaller writing, “He made it.”'],
        MAQAM:[null,'name','The stone by the door','Trace the worn letters','name',
            'The toe of every boot that crossed the threshold has polished the middle of this stone. Someone cut letters into the edge.',
            '“I came here to pray for a son. I came back with my daughter. She learned to write her name on this stone.” Below it, three tries at the same name.']
    };
    const spots={DORM:[156,238,24,17,'Loose rug corner'],MESS:[176,50,24,8,'Kitchen bill'],MAQAM:[62,154,18,12,'Worn stone']};
    let viewing,reverse=false,age=0;
    function ground(m,k){
        const [x,y,w,d,label]=spots[k],id='detail_'+plates[k][1];
        const [c,g]=mk(w,d+(k==='MESS'?26:0));
        const spr={c,flat:true,noShadow:true,ox:0,oy:d-c.height};
        const e={x,y,w,d,label,id,sortY:-1e8,spr};
        m.ents.push(e);
        return e;
    }
    function refresh(state){
        const {e,k,row,original,light}=state, id=row[1],seen=get(id);
        if(!e.spr)return;
        const g=e.spr.c.getContext('2d'),a=pa(g),{width:w,height:h}=e.spr.c;
        g.clearRect(0,0,w,h);g.drawImage(original,0,0);
        if(k==='DORM'){
            a.poly([[0,16],[23,0],[23,16]],hide).line(0,16,23,0,gold);
            a.poly([[1,15],[21,1],[11,0]],rust).line(1,14,11,0,ivory);
            if(seen)a.ell(17,11,5,4,ink).ell(17,10,4,3,brass).hl(16,9,3,gold);
        }else if(k==='MESS'){
            a.r(4,3,15,19,hide).r(4,2,14,18,paper).r(5,3,12,3,red).r(10,1,2,3,gold);
            for(let j=0;j<5;j++)a.hl(6,8+2*j,6+j%3,blue);
            if(seen)a.r(4,20,14,7,ivory).hl(6,22,10,red);
        }else if(k==='MAQAM'){
            a.r(0,1,18,11,'#9b6c51').r(1,1,16,10,'#cfa677').hl(0,0,18,paper);
            for(let i=2;i<16;i+=3)a.vl(i,3,3+i%4,seen?ivory:rust);
        }else if(row[4]==='lamp'){
            e.light=seen?null:light;
            if(seen)a.r(1,6,9,9,slaty).hl(2,6,6,blue).hl(2,14,6,ink).px(5,11,jade);
        }else if(k==='TENT'){
            a.r(12,h-10,38,7,hide).hl(13,h-10,36,brass).ell(31,h-7,2,2,gold).px(31,h-7,ink);
            if(seen)a.r(13,h-11,35,4,ink).r(18,h-11,20,4,gold);
            a.vl(32,h-7,6,blue).vl(33,h-6,4,'#4dbbc4');
        }else if(k==='TRAILER'){
            a.r(6,5,14,6,ivory).line(6,5,12,9,brass).line(19,5,12,9,brass);
            if(get('privacy')==='sealed')a.r(6,5,14,6,'#c7a77e').hl(6,6,14,paper);
            else if(seen)a.r(8,1,10,7,paper).hl(9,3,7,blue).px(17,10,red);
            else a.ell(13,9,2,2,red);
        }else if(k==='HANA'){
            a.r(2,9,10,9,ivory).r(3,10,8,6,seen?paper:sea).hl(4,12,6,seen?blue:jade);
        }else if(k==='FOREMAN'&&seen)a.r(3,2,12,9,gold).hl(5,6,8,red);
        else if(k==='MINPOST'&&seen)a.r(7,h-12,11,8,ivory).hl(8,h-10,9,blue);
    }
    function enter(m){
        const k=m.key.slice(4),row=plates[k];
        if(!row||m.outdoor||bound.has(m))return;
        const target=row[0],e=spots[k]?ground(m,k):m.ents.find(q=>typeof target==='string'?
            q.label===target:q.x===target[0]&&q.y===target[1]&&q.spr);
        if(!e||e.surveyObject||e.pickup||scriptFor(e)||e.picture)return;
        if(!e.label)e.label=row[2];
        if(!e.say)e.say=['System',row[5]];
        const [original,g]=mk(e.spr.c.width,e.spr.c.height);
        g.drawImage(e.spr.c,0,0);
        const state={e,k,row,original,light:e.light};
        bound.set(m,state);refresh(state);
    }
    function examine(e){
        const state=bound.get(Game.map);
        if(!state||e!==state.e||scriptFor(e))return false;
        viewing=state;
        const {row}=state;
        age=0;
        reverse=!!(get(row[1])&&['lamp','mail'].includes(row[4]));
        if(e.say[1]!==row[5])Game.note(e.label,e.say[1],e.id);
        Object.assign(Menu,{open:true,fromTitle:false,page:'closeup',sel:0,saved:0,profile:false});
        return true;
    }
    function close(){Menu.open=false;Menu.page='main';viewing=null;Sfx.back();}
    function update(dt,I){
        if(!viewing||I.back||I.menu)return close();
        age+=dt;
        if(age<.1)return;
        const {row,k}=viewing,id=row[1],mail=k==='TRAILER',lamp=row[4]==='lamp';
        if(mail&&get('privacy')==='sealed'){if(I.ok)close();return;}
        if(mail&&I.cam&&!get(id)){
            set('privacy','sealed');refresh(viewing);
            Game.note('Still sealed','I took the oldest envelope to give to Peter. It has been waiting six weeks.','detail_sealed');
            age=0;Sfx.save();return;
        }
        if(!I.ok)return;
        if(mail&&reverse)return close();
        age=0;reverse=!reverse;
        if(reverse&&!get(id)){
            if(mail)set('privacy','opened');
            const entry='detail_'+id+'_read';
            if(!sflag(entry)){
                sflag(entry,true);Game.note(row[2],row[6],entry);skillXP('investigation',3);
            }
            set(id);Sfx.save();
        }else if(lamp){set(id,reverse);Sfx.tick();}
        else Sfx.move();
        refresh(viewing);
    }

    // A sealed letter gets a different answer and a different page in the
    // journal. The missing pay and Peter’s required conversations stay intact.
    const add=(a,text,nextScene)=>a.splice(max(a.length-1,0),0,{text,nextScene});
    function extend(key,choices){
        if(sflag('ch1_complete'))return;
        if(key==='c1a_lindqvist'&&get('privacy')&&!get('peter')){
            if(get('privacy')==='sealed')add(choices,'Hand Peter his unopened letter.','detail_sealed');
            else add(choices,'“Who wanted that yellow copy last spring?”','detail_open');
        }
        if(key==='c1a_hana'&&get('lake')&&!get('photo_talk'))
            add(choices,'“Whose name went on the ibis?”','detail_lake');
    }
    scene('detail_sealed',{speaker:'Dr. Lindqvist',
        text:'“You brought it all the way out here?” He eases the flap open with his thumbnail. “My sister. She used to do our accounts. She says to give the witness the yellow copy.” He folds the letter. “She’s asked twice now.”',
        choices:[{text:'“Then let them keep it.”',onSelect:()=>{
            c1aMetLq();set('peter','help');rel('lindqvist',4,true);
            Game.note('A letter returned','Peter read out his sister’s instruction to give the witness their copy. She kept asking until he heard it.','detail_sealed');
        }}]});
    scene('detail_open',{speaker:'Dr. Lindqvist',
        text:'Peter turns his cup round on the saucer. “That letter was from my sister. How did you get it?” He studies your face and stops turning the cup. “I see.”',
        choices:[{text:'“I broke the seal.”',onSelect:()=>{c1aMetLq();set('peter','open');rel('lindqvist',-4,true);}}]});
    scene('detail_lake',{speaker:'Hana',
        text:'“Mine. For about ten minutes.” She laughs. “They put the label on upside down. Miriam took the whole case apart to fix it. Haven’t seen her so angry since.”',
        choices:[{text:'“I’m glad you kept the picture.”',onSelect:()=>{c1aMetHana();set('photo_talk');rel('hana',3,true);}}]});
    function departure(lines){
        if(get('peter'))lines.push(get('peter')==='help'?'Peter read his sister’s letter. A witness should keep the yellow copy.':'Peter knows you read his private mail.');
    }
    // The surveyor's viewing tray. Its square recess leaves the entire right
    // page for the readable transcription, including in the small zoom mode.
    function paperFace(a,id,back){
        const form=id==='stub'||id==='print';
        const col=id==='stub'?gold:ivory;
        a.r(15,10,104,117,ink).r(13,8,104,117,brass).r(13,8,103,115,col)
          .hl(14,8,102,'#fff6db').vl(20,10,111,brass).hl(24,25,87,rust);
        for(let i=0;i<12;i++)a.ell(16,14+i*9,1,1,hide);
        miniText(a,form?'FIELD INVENTORY':id==='bowl'?'NIGHT KITCHEN':id==='lake'?'TO HANA':id==='rule'?'MINISTRY  /  09':id==='return'?'LOST PROPERTY':'PERSONAL',26,15,ink);
        for(let i=0;i<(form?5:id==='lake'?6:12);i++){
            const y=31+i*7;
            a.hl(26,y,round(34+hash2(i,13)*43),i%4?blue:rust).hl(24,y+3,86,'#af732930');
            if(i%4)a.hl(28,y+1,round(24+hash2(i,91)*30),slaty+'a0');
        }
        if(form){
            miniText(a,'PRESENT',27,69,ink);a.r(61,66,10,10,hide).r(62,67,8,8,col);
            if(id==='print'&&back)a.line(62,70,65,74,red).line(65,74,70,66,red);
            for(let j=0;j<2;j++){
                const y=81+20*j;
                a.r(24,y,85,17,blue).r(25,y+1,83,15,col);
                miniText(a,j?'WITNESS':'DIRECTOR',28,y+2,blue);
            }
            if(id==='stub'){
                // Miriam's brass ibis covers the print without obscuring either empty box.
                a.ell(75,43,22,10,hide).ell(74,41,21,9,brass).ell(71,39,15,6,paper)
                  .line(88,41,95,24,hide).line(87,41,94,24,paper).ell(95,24,5,5,hide)
                  .ell(95,23,4,4,paper).px(96,22,ink).line(98,23,108,28,hide)
                  .line(108,28,110,35,hide).line(68,48,62,60,hide).line(74,48,69,60,hide)
                  .hl(57,60,22,hide).line(48,40,92,38,blue).line(48,39,92,37,sea);
            }
        }else if(id==='rule'&&back){
            a.r(29,68,73,29,blue).r(30,69,71,27,col);
            miniText(a,'DIRECTOR',33,72,blue);
            a.line(32,94,99,70,blue).line(33,94,100,70,blue);
        }else if(id==='lake'){
            a.ell(84,92,22,21,'#a865333d').ell(84,92,20,19,ivory).ell(84,92,17,16,'#a8653333');
            for(const [x,y,u,v] of [[30,96,42,76],[42,76,40,92],[40,92,56,74],[56,74,53,94],[53,94,64,89],[26,99,70,95]])
                a.line(x,y,u,v,blue).line(x+1,y,u+1,v,blue);
        }else if(id==='bowl'){
            a.r(23,48,87,51,paper).r(23,50,87,46,ivory);
            if(back){
                miniText(a,'ONE EXTRA',66,58,sea,true);
                for(let i=0;i<11;i++){const x=32+i*6+4*(i/5|0);a.line(x,77,x+2,68,blue);}
                a.line(31,68,58,77,blue).line(64,68,92,77,blue);
            }else{
                miniText(a,'BEANS      26',32,57,red);
                miniText(a,'FLOUR      35',32,69,red);
                miniText(a,'LENTILS    34',32,81,red);
            }
        }else if(id==='return'&&back){
            a.r(22,41,87,69,paper).hl(22,46,87,hide);
            for(let x of [32,66])a.ell(x+14,88,14,5,hide).r(x,65,14,23,slaty).ell(x+13,82,14,8,slaty)
                .hl(x+4,67,8,frost).hl(x+7,73,8,frost).hl(x+9,77,8,frost).hl(x+3,86,23,ink);
            miniText(a,'HE MADE IT',65,98,blue,true);
        }else a.ell(91,97,15,15,red).ell(91,97,13,13,col).ell(91,97,10,10,red).ell(91,97,8,8,col).hl(81,98,21,red);
    }
    function object(a,row,back){
        const id=row[1],art=row[4];
        if((art==='photo'&&!back)||(art==='test'&&back)){
            a.r(5,11,121,111,ink).r(4,9,121,111,ivory).r(9,14,111,90,blue);
            for(let i=0;i<8;i++)a.r(9,14+i*6,111,6,['#443b68','#745179','#ad6b73','#d67a61','#eb9458','#ffb156','#ffd383','#ffe5b3'][i]);
            a.ell(93,42,12,12,ivory).poly([[9,61],[35,29],[60,60],[72,49],[97,65],[9,65]],slaty)
              .poly([[35,29],[35,58],[60,60]],rust).r(9,61,111,43,sea);
            for(let i=0;i<57;i++)a.hl(10+hash2(i,4)*99,62+hash2(i,2)*40,2+i%9,i%4?jade:gold);
            a.r(9,76,86,9,hide).hl(9,76,86,gold).r(12,85,5,19,ink).r(84,85,5,19,ink);
            for(const x of [31,54]){
                a.r(x,70,6,23,slaty).r(x+9,70,6,21,slaty).r(x,53,15,22,x===31?paper:red)
                  .ell(x+7,47,10,11,x===31?brass:'#df8792').ell(x+7,48,7,8,x===31?paper:rust)
                  .px(x+4,48,ink).px(x+10,48,ink).hl(x+6,52,4,hide);
            }
            a.hl(19,40,39,hide).r(28,32,19,8,brass).hl(28,37,19,hide);
            miniText(a,'THE NILE',64,109,hide,true);
        }else if(art==='mail'&&(!back||id==='letters')){
            a.r(11,33,111,77,ink).r(9,29,111,77,paper).r(12,32,105,71,ivory);
            if(!back){
                a.poly([[9,29],[120,29],[64,78]],brass).poly([[9,29],[120,29],[64,74]],paper);
                a.line(11,104,52,66,brass).line(118,104,76,66,brass);
                a.ell(64,70,12,12,hide).ell(64,68,12,12,red).ell(64,68,9,9,brass).ell(64,68,8,8,red);
                miniText(a,'M',64,66,ivory,true);
            }else{
                a.r(91,35,21,24,blue).ell(101,46,7,7,jade);
                miniText(a,'TO THE DRIVER',23,68,blue);miniText(a,'WHO WAITED',23,77,blue);
            }
        }else if(art==='lamp'){
            a.ell(64,107,41,10,ink).r(55,75,18,28,brass).r(30,99,68,12,slaty).hl(30,99,68,frost)
              .r(43,43,43,37,ink).r(46,46,37,31,back?blue:gold).ell(64,60,10,14,back?slaty:ivory)
              .poly([[46,21],[82,21],[96,48],[32,48]],sea).hl(33,48,63,gold).hl(46,21,36,jade)
              .r(39,78,51,7,brass).vl(46,49,29,hide).vl(82,49,29,hide);
            if(back){
                if(id==='hood')miniText(a,'> > >',64,59,jade,true);
                else a.line(51,60,51,52,jade).line(51,52,57,58,jade).line(57,58,71,58,jade)
                    .line(71,58,77,52,jade).line(77,52,77,60,jade).line(64,69,71,60,jade).hl(54,70,20,jade);
            }
        }else if(['quilt','rug','mesh','name'].includes(art)){
            const mesh=art==='mesh',stone=art==='name',quilt=art==='quilt';
            a.r(9,9,111,111,ink).r(12,12,105,105,brass).r(14,14,101,101,stone?paper:mesh?slaty:quilt?ivory:red);
            if(stone){
                for(let j=0;j<3;j++)miniText(a,['N DA','N A D','NADA'][j],64,40+j*21,back?hide:brass,true);
            }else for(let y=18;y<113;y+=6){
                a.hl(14,y,101,mesh?frost:brass);
                if(mesh)a.vl(y,14,101,frost);
                else for(let j=16;j<113;j+=12)a.ell(j+(y%12),y,2,2,quilt?blue:gold);
            }
            if(back&&!stone){
                if(id==='rug'){
                    a.ell(63,70,42,34,ink).ell(63,66,42,34,blue).ell(63,66,39,31,slaty);
                    for(let j=0;j<12;j++)a.ell(41+15*(j%4),47+16*(j>>2),9,8,hide).ell(41+15*(j%4),45+16*(j>>2),9,7,gold);
                }else{a.r(18,53,93,22,paper);miniText(a,mesh?'B / KEEP BRASS':'LAUNDRY',64,61,ink,true);}
            }
        }else if((art==='test'||id==='stub'||id==='rule')&&!back){
            a.r(6,18,117,98,ink).r(9,21,111,83,hide).r(12,24,105,78,dark);
            for(let i=0;i<4;i++)a.r(17+3*i,28+5*i,86,52,i%2?paper:brass).r(20+3*i,31+5*i,80,46,art==='test'?slaty:ivory);
            a.r(6,81,117,36,hide).hl(7,81,115,brass).hl(7,83,115,gold).ell(64,98,12,10,brass).ell(64,98,9,7,hide);
            if(id==='stub')a.r(61,97,7,27,blue).vl(62,98,26,jade);
        }else paperFace(a,id,back);
    }
    let tray;
    function panel(g){
        if(!viewing)return;
        const W=398,H=228;
        if(!tray)tray=mk(W,H);
        const [c,ctx]=tray,a=pa(ctx),{row,k}=viewing;
        const mail=k==='TRAILER',lamp=row[4]==='lamp',sealed=mail&&get('privacy')==='sealed';
        const text=(s,x,y,col=ivory,align='left')=>Txt.draw(ctx,s,x,y,{col,align});
        a.r(0,0,W,H,brass).r(1,1,W-2,H-2,dark).r(3,3,W-6,24,'#21364b').hl(12,28,W-24,slaty)
          .r(13,40,132,136,brass).r(14,41,130,134,ink).r(15,42,128,132,'#442e32');
        for(let i=0;i<32;i++)a.hl(15,43+4*i,128,i%2?'#4f3332':'#583737');
        text(row[2],14,9,gold);
        text('FIELD NOTES',W-12,9,jade,'right');
        ctx.save();ctx.translate(14,42);object(a,row,reverse);ctx.restore();
        const seen=!!get(row[1]+'_read');
        text(sealed?'SEALED':lamp?reverse?'OFF':'ON':reverse?'DETAIL':'FIRST LOOK',162,42,jade);
        a.hl(162,58,220,slaty);
        const body=sealed?get('peter')?'Peter has his letter. The cup he left behind has gone cold.':'I took the oldest envelope. I can give it to Peter myself.':row[reverse?6:5];
        Txt.wrap(body,219).forEach((l,i)=>text(l,162,66+13*i));
        if(mail&&!sealed&&!reverse)text('C    Take it to Peter sealed',162,174,jade);
        else if(seen&&!lamp)text('In my journal',162,174,frost);
        a.hl(12,196,W-24,slaty);
        const action=sealed||(mail&&reverse)?'Close':lamp?reverse?'Turn on':'Turn off':reverse?'Look again':row[3];
        text('SPACE    '+action,14,205,gold);text('ESC   Back',W-12,205,frost,'right');
        const s=min(1,Game.VW/W,Game.VH/H),w=round(s*W),h=round(s*H);
        g.save();g.fillStyle='#060e20c0';g.fillRect(0,0,Game.VW,Game.VH);
        g.imageSmoothingEnabled=s<1;
        g.drawImage(c,(Game.VW-w)>>1,(Game.VH-h)>>1,w,h);g.restore();
    }
    return {enter,examine,update,extend,departure,panel};
})();

