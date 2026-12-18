// Giza fieldwork. Inspect a real prop in place, move between its details and
// act on one. A view is transient. Ownership and changes live in the save.
const GizaObjects=(()=>{
    const rooms={}, outside={}, placed=new WeakSet();
    const get=k=>sflag('obj_'+k), set=(k,v=true)=>sflag('obj_'+k,v);
    const value=v=>typeof v==='function'?v():v;
    const dark=()=>!!sflag('night_blackout');
    const page=(name,art,text,verb,use)=>({name,art,text,verb,use});
    const bind=(where,key,title,pages,initial=0)=>{
        const d={title,pages,initial};
        if(where==='camp')outside[key]=d;
        else { const id='INT_'+where; if(!rooms[id]) rooms[id]=[]; rooms[id].push([key,d]); }
    };
    const plate='Glass negative', print='Contact print', thread='Copper silk', letter='Letter for Quft';
    const slip='Tuesday ticket', staff='Survey mirror', gauze='Clean dressing', chalk='Red survey chalk';
    for(const [name,desc] of [
        [plate,'A landscape on glass. Try the old tripod in Miriam’s tent.'],
        [print,'Still curled at both ends. The equipment table has a press.'],
        [thread,'An odd length of copper-coloured silk. Someone repairs shirts with this.'],
        [letter,'Stamped for Quft. Farouk collects post in the guard booth.'],
        [slip,'Half an old visitor ticket. The old Ministry desk holds the book.'],
        [staff,'A brass sight with a folding mirror. Clip it to the three red survey stakes.'],
        [gauze,'Hana left this for the night shift. Use it at her first-aid shelf if hurt.'],
        [chalk,'The same shade used to write numbers on the tool rack.']
    ])ITEM_INFO[name]={desc,key:1};
    function take(flag,item,after){
        if(get(flag))return 'You already took it.';
        set(flag);pocket(item,1,true); Sfx.get(); return after;
    }
    function note(flag,label,text,skill='investigation',xp=10){
        if(!get(flag)){set(flag);skillXP(skill,xp);storyNote(label,text);}
        return text;
    }
    const tab=(name,art,text)=>page(name,art,text);
    const done=(flag,label)=>()=>get(flag)?'':label;
    const darkroom=()=>get('edition')?'The clean glass has gone back into its sleeve.':hasItem(print)?'Hana’s print is curling. Try the outdoor equipment table.':
        get('focused')?'A focused negative. Hana keeps a little contact printer on her workbench.':
        hasItem(plate)?'The negative fits this empty plate holder.':'The plate holder is empty. Miriam packed glass between her clothes.';
    bind('TENT','Her Trunk','M. HALE   /   STEAMER TRUNK',[
        page('Top tray','case',()=>get('lined')?'A pair of spare spectacles, a ticket home and an empty groove in the felt.':'The tray stops halfway. A silk thread runs under the lining to a second catch.',done('lined','Pull the hidden catch'),()=>{
            set('lined');return 'The whole tray lifts away. A sleeve of black paper lies flat underneath. Try the lining.';
        }),
        page('Lining','glass',()=>get('plate')?'The empty sleeve reads “Use the plate camera as a viewer.”':get('lined')?'Light shows through a scratch in the sleeve. A square of glass, wrapped twice.':'The corners are sewn down. Look for a loose thread on the top tray.',
            ()=>get('lined')&&!get('plate')?'Take the glass negative':'',()=>take('plate',plate,'A glass negative. On its sleeve, “Use the tripod as a viewer.”')),
        page('Sewing kit','sew',()=>get('thread')?'Four needles and an empty bobbin.':'Copper silk on a bone spool. The same stitches close the seams of a football shirt in the dorm.',done('thread','Unwind a length'),()=>take('thread',thread,'Enough for one repair. Look in the dormitory locker.'))
    ]);
    const focus=['Near','Middle','Far'].map((name,i)=>page(name,'lens',()=>!hasItem(plate)||get('focused')?darkroom():
        ['The tripod legs are sharp. The people blur into one stripe.','Faces! There is a chalkboard behind the group.','The pyramid is sharp. The figures in front dissolve.'][i],
        ()=>!get('focused')&&hasItem(plate)?'Lock focus':'',()=>{
            if(i!==1)return 'All you get is a smear of hats. Turn the focusing wheel again.';
            set('focused');skillXP('photography',15);return 'The image snaps into place. There’s a fifth figure behind the board. Try Hana’s printing frame.';
        }));
    bind('TENT','Camera','MIRIAM’S PLATE CAMERA',focus);
    bind('TENT','Her Tea','THE SECOND GLASS',[
        page('Saucer','cup',()=>get('ring')?'The line on the saucer points to the clean glass.':'One glass half full. One clean, upside down. A brown line runs off the edge of the saucer.',done('ring','Turn the saucer'),()=>{set('ring');return 'Two halves of a ring fit. The clean glass stood here before somebody washed it.';}),
        page('Clean glass','cup',()=>get('ring')?'There’s a message on the underside of the saucer.':'The glass lifts away without a sound.',done('glass','Check the underside'),()=>{
            if(!get('ring'))return 'A broken circle. Try turning the saucer first.';
            return note('glass','A message in tea','Miriam scratched a note through the dried sugar. “If I leave you waiting, look in the lining.”');
        })
    ]);
    bind('HANA','Conservation Table','HANA’S WORKBENCH',[
        page('Printing frame','glass',()=>get('printed')?darkroom():get('focused')?'A hinged frame, a sheet of paper and a hand lamp. Her instructions fit on a matchbox.':'“Focus in the director’s tent before printing.” The glass in this frame is clear.',
            ()=>get('focused')&&hasItem(plate)?'Make a contact print':'',()=>{
                dropItem(plate);set('printed');pocket(print,1,true);Sfx.get();return 'Five figures. The paper curls over the caption. Try the press on the equipment table outside.';
            }),
        page('Magnifier','lens',()=>get('printed')?'A face partly hidden by the board. The caption is still easier to read under a press.':'A sherd in strips of tape sits beneath the lens. There’s a thumbprint in the clay.',done('thumb','Trace the whorls'),()=>note('thumb','The last turn','The potter pressed a thumb into the wet rim before lifting it off the wheel. Hana left the print clear of glue.','excavation'))
    ]);
    bind('camp','d_equiptbl','FIELD PRESS',[
        page('Lower plate','photo',()=>get('flat')?'Five people. Four names. A pencilled arrow points at the woman holding the slate.':
            hasItem(print)?'The springs are still good. Slip Hana’s curling print under the glass.':'A press for flattening contact prints. Someone’s taped a spare key to the lid. It fits only the press.',
            ()=>hasItem(print)&&!get('flat')?'Lower both clamps':'',()=>{
                set('flat');return '“Last in, first out. Our photographer got into her own picture.” Choose the crop or the full frame.';
            }),
        ...['Crop','Full frame'].map((n,i)=>page(n,'photo',()=>get('edition')?get('edition')==='wide'?'The whole crew looks out of the frame. Five sets of initials.':'A private copy of the slate. No faces.':
            !get('flat')?'The lower plate is still empty.':i?'Their initials are on the back. File the whole group with Hana at the lab.':'Keep the slate and date in your journal. The crew stay out of the picture.',
            ()=>get('flat')&&!get('edition')?i?'File at the lab':'Keep a detail':'',()=>{
                set('edition',i?'wide':'crop');dropItem(print);
                if(i)rel('hana',5,true);else rel('workmen',5,true);
                return note('press','The fifth photographer',i?'Hana files all five sets of initials, including the woman who set the timer.':'I copied the slate. The workmen took the portrait home with them.','photography',20);
            }))
    ]);
    bind('HANA','Photos','PHOTOGRAPHS ON CANVAS',[
        tab('Luxor','photo','Hana up to her knees in a flooded tomb. Someone has drawn a little boat on the water.'),
        tab('Childhood','photo','A little girl with a huge trowel. One sandal is on the wrong foot.'),
        page('Reverse','note','“First day on a real site.” A line in a different hand has been rubbed out.',done('photo','Tilt toward the light'),()=>note('photo','Hana’s first day','“It’s her third day. The first two she was the only one who turned up.” Signed M.','photography'))
    ]);
    bind('HANA','Chemicals','THE RED TIN',[
        page('First aid','tin',()=>get('gauze')?'The lower compartment is marked “Dressings”.':'Beside the labelled bottles, one sealed packet marked “Night shift. Take one.”',done('gauze','Take the packet'),()=>take('gauze',gauze,'A sealed dressing. Come back to this shelf to use it.')),
        page('Dressings','tin',()=>sflag('injured')?(get('gauze')&&!hasItem(gauze)?'The tin is empty. Ask Hana for help, or rest for a while.':'You’re hurt. The tin has a clean packet for the night shift.'):'No need to open a dressing yet.',
            ()=>hasItem(gauze)&&sflag('injured')?'Use the dressing':'',()=>{dropItem(gauze);healInjury('fresh dressing');return 'You can put your weight on both feet again.';})
    ]);
    bind('DORM',e=>e.x===14&&e.y===ROOM.WALL+2,'THE COMMON LOCKER',[
        page('Number 10','shirt',()=>get('hem')?'The pocket is closed with copper thread.':'A red football shirt on a hook. The pocket has split. An old repair uses the copper silk in the director’s sewing kit.',
            ()=>hasItem(thread)&&!get('hem')?'Mend the pocket':'',()=>{
                dropItem(thread);set('hem');rel('workmen',5,true);return 'A sleeping man opens one eye. “Do you take in trousers?” There’s something in the pocket.';
            }),
        page('Pocket','shirt',()=>get('returned')?'A stub of pencil.':'A folded team sheet. Five tiny crosses beside number ten.',done('returned','Unfold the team sheet'),()=>{
            if(!get('hem'))return 'It slips through the seam before you can open it. The pocket needs mending.';
            return note('returned','Five across','A note on the back reads “Five across. The river. Four letters. Leave the last one for me.” Try the mess tent.');
        })
    ]);
    bind('DORM',e=>e.label==='Cot'&&e.say?.[1].includes('Quft'),'A LETTER UNDER A PILLOW',[
        page('Envelope','letter',()=>get('post')?'An envelope-shaped dent in the pillow.':'Under a letter from Quft, a sealed reply. “Going past the booth? Please put this in the post.”',done('post','Carry it to Farouk'),()=>take('post',letter,'A stamped reply. The post goes out from the calendar in Farouk’s booth.')),
        page('Private page','note',()=>get('read')?'The page is folded back along the wrong crease.':'A few words show above the pillow. “Don’t tell your father.” The letter is signed on the other side.',
            done('read','Read it in private'),()=>{
                set('read');rel('workmen',-4,true);return note('quft','A letter from Quft','“Don’t tell your father. He’s getting the radio he wanted.” Somebody saw you unfold the page.','investigation',12);
            })
    ]);
    bind('BOOTH','Calendar','FAROUK’S CALENDAR',[
        page('Mail clip','letter',()=>get('mailed')?'A faint square where the stamp rested. The letter has gone.':'A bulldog clip full of outgoing mail. A reply from a dormitory cot would fit here.',()=>hasItem(letter)?'Post the reply':'',()=>{
            dropItem(letter);set('mailed');rel('workmen',6,true);return 'Farouk’s post bag bulges. The next truck will take the reply to Quft.';
        }),
        page('October','note','Last year’s calendar. Behind October there’s something blue, torn clean across.',done('ticket','Pull out the stub'),()=>take('ticket',slip,'Half a Tuesday ticket. Ministry post, 1998. There’s an edge missing.'))
    ]);
    bind('MINPOST','Ministry Desk','TICKET OFFICE   /   1998',[
        page('Drawer','case',()=>get('match')?'The last admission was free. Two children, one adult.':'The desk drawer sticks on a Ministry ticket book. Its last stub is torn. Farouk saves old dates in his booth.',
            ()=>hasItem(slip)&&!get('match')?'Match the torn edges':'',()=>{
                set('match');dropItem(slip);return 'Both halves line up. The serial number is 316. Try the filing cabinet.';
            }),
        tab('Receipt','note',()=>get('match')?'316. Nobody charged the adult. In the margin, “Took the long way round so they could see the boats.”':'The receipt is too faint to read without its other half.')
    ]);
    bind('MINPOST','Filing Cabinet','VISITORS   /   TOP DRAWER',[
        tab('314','case','A report in triplicate on the Sphinx’s neck. The last page is a fierce argument over the price of staples.'),
        tab('315','letter','A complaint from a tour guide. The guard took two children through the gate for free.'),
        page('316','photo',()=>get('match')?'The number matches. The children are standing on a crate to see over the wall.':'A fading picture of two children. The adult who brought them is cut off.',()=>get('match')&&!get('portrait')?'Lift the paper mount':'',()=>{
            rel('farouk',6,true);return note('portrait','A free Tuesday','Behind the mount, Farouk in uniform, twenty years younger. The photograph is signed “To our big brother, on his first day.”');
        })
    ]);
    const channels=[
        ['88.4','Umm Kulthum in concert. A man close to the microphone keeps trying to clap at exactly the right moment.'],
        ['91.7','Static. A voice counts the buses, stops at seventeen, then asks for the lad with the tea tray.'],
        ['97.2','Football. Al Ahly are down a goal. The dormitory has a television but the sound is gone.'],
        ['104.6','A child on the midnight request show. “For my big brother. He works nights so he never hears these.”']
    ];
    bind('BOOTH','Radio and Thermos','BATTERY RADIO',channels.map(([name,line],i)=>page(name+' FM','radio',line,
        ()=>get('station')===name?'':'Leave it tuned here',()=>{
            set('station',name);Sfx.tone(240+i*90,.24,'sine',.055,360+i*100);
            if(i===1)return note('dispatch','A voice in the static','Somebody on dispatch wants to compare the shift list with a boy carrying tea. Look for Younes by the fire.');
            return i===2?'The commentator’s voice carries through the booth window. Try the dorm television.':'The dial settles at '+name+'. The music drifts out into the dark.';
        })),()=>Math.max(0,channels.findIndex(c=>get('station')===c[0])));
    bind('DORM','Television','COMMON ROOM   /   TV',[
        page('Football','tv',()=>dark()?'The screen is black. The power is out.':get('goal')?'A scratched tape. They rewind the equaliser every night.':'A silent replay. Someone’s marked 97.2 next to the aerial. The radio in the booth is still on.',
            ()=>!dark()&&get('station')==='97.2'&&!get('goal')?'Time the replay to the radio':'',()=>{
                set('goal');rel('workmen',4,true);Sfx.get();return 'The ball hits the net. A man under a blanket shouts “I told you!”';
            }),
        tab('Tuning','tv',()=>dark()?'No power.':'Snow on every channel except the video input. Two cassettes beside it. Both labelled “the good half”.')
    ]);
    bind('MESS','Trestle Table','AL-AHRAM   /   FIVE ACROSS',['S','E','A'].map((v,i)=>page('N I L '+v,'paper',
        ()=>get('word')?'The last box now reads E. The next shift has already started the sudoku.':'Four letters. “A river on the move.” Somebody has pencilled in N I L and left you one blank.',
        done('word','Pencil in '+v),()=>{
            if(i!==1)return 'Two down has to end in E. You rub the letter out with the heel of your hand.';
            set('word');rel('workmen',get('returned')?6:2,true);return get('returned')?'Number ten grins. “Took you long enough.”':'A perfect fit. Someone’s been waiting a whole shift for that.';
        })));
    bind('MAQAM','The Tomb','RIBBONS ON THE RAIL',['Safe return','Health','Forgiveness'].map((v,i)=>page(v,'silk',
        ()=>get('wish')?'Your ribbon is still here. The knot has tightened in the heat. Your wish was for '+get('wish').toLowerCase()+'.':
            ['A blue strip for someone far away. A second knot to bring them home.','A piece of old green scrubs. The frayed ends almost touch the floor.','White cotton. The loose end is tied to another ribbon.'][i],
        done('wish','Tie a wish here'),()=>{
            set('wish',v);storyNote('A ribbon on the rail','I left a wish for '+v.toLowerCase()+' at the tomb.');return 'The cloth catches the air from the doorway. For a moment all the ribbons move together.';
        })));
    bind('DIGSHED','Tool Rack','THE TOOL RACK',[
        page('No. 12','case',()=>get('mirror')?'A clean rectangle on the dusty board.':'A folding survey mirror on a leather strap. “Check all three red stakes. Start at the west trench.”',done('mirror','Borrow the mirror'),()=>take('mirror',staff,'Fit this over the survey stakes in the dig zone. A new sight line at each one.')),
        page('No. 13','case','Someone’s painted over the last tool number. You can see the old paint through the new.',()=>hasItem(chalk)&&!get('number')?'Rub with chalk':'',()=>{
            dropItem(chalk);return note('number','Number thirteen','Under the paint, “Borrowed to dig a goal post hole. Back in five minutes.” Dated last season.','excavation');
        })
    ]);
    bind('camp','d_toolbox1','TOOL BOX',[
        page('Top drawer','case',()=>get('chalk')?'A narrow streak of red dust.':'A stick of red chalk with the tool shed inventory number on it.',done('chalk','Take the chalk'),()=>take('chalk',chalk,'Use it for a rubbing on the tool rack inside the dig shed.')),
        tab('Bottom drawer','note','A running tally of borrowed tools. Beside number 13 someone has drawn a little football.')
    ]);
    for(let j=0;j<3;j++){
        const k='stake'+j;
        bind('camp','d_stake'+(j+1),'SURVEY STAKE   /   '+(j+1),['West','North','East'].map((v,i)=>page(v,'lens',
            ()=>get(k)?'A good bearing. '+(get('survey')?'All three lines cross at the tarped supplies.':'Try the other red stakes.'):
                !hasItem(staff)?'There’s a brass clip for a folding mirror. Look on the rack in the dig shed.':
                j===i?'The two red sight marks line up over a corner of blue canvas.':'The red sight marks are drifting apart. Turn the mirror.',
            ()=>!get(k)&&hasItem(staff)?'Mark this bearing':'',()=>{
                if(j!==i)return 'The marks have to line up. Try another direction.';
                set(k);skillXP('excavation',8);
                if([0,1,2].every(i=>get('stake'+i)))return note('survey','Three survey bearings','Three lines meet at the tarped supplies east of the director’s tent. Look under the blue corner.','excavation');
                return 'One line on the map in your notebook. Find the other stakes along the trench line.';
            })));
    }
    bind('camp','d_tarp','TARPED SUPPLIES',[
        tab('Canvas','case','A patched cover over packing crates. Chalk marks on the buckles match three survey stakes up by the trenches.'),
        page('Blue corner','case',()=>get('bonus')?'An empty tin and a signed receipt.':get('survey')?'In the exact spot the lines cross, a training prize. “For the next person who can still use a mirror.”':'There are twenty identical boxes here. You need a precise bearing.',
            ()=>get('survey')&&!get('bonus')?'Sign for 200 EGP':'',()=>{set('bonus');storyPay(200,'Survey prize');return 'A real banknote and a dried lemon. You leave the lemon. +200 EGP.';})
    ]);
    bind('LANTERN','Dispatch board','NIGHT DISPATCH',[
        tab('Late bus','note','The seventeenth seat is left empty on two successive lists. Ask Safiya about the pencil mark.'),
        page('Old card','photo','The wooden peg on this card is polished smooth.',done('pin','Look under the clip'),()=>note('pin','The first night driver','A girl in a school uniform sits behind the wheel. On the back, “Mama let me steer the last ten feet.”'))
    ]);
    bind('FREIGHT','Passenger ledger','FREIGHT LEDGER',[
        tab('Passenger','note','For fourteen years the same passenger rode without a ticket. The last entry is a paw print in a black frame.'),
        page('Endpaper','letter','The endpaper bulges. The glue has given up on one corner.',done('paw','Lift the page'),()=>note('paw','One more passenger','“Tell the drivers to stop leaving a bowl out. It makes it worse.” Below it, a second hand. “I can’t.”'))
    ]);

    function install(e,d){
        if(!e||e.pickup||e.picture||e.person||scriptFor(e))return;
        e.surveyObject=d;
        if(!e.label)e.label='Common locker';
        if(!e.say)e.say=['System',d.title];
    }
    function prepare(m){
        if(placed.has(m))return;
        placed.add(m);
        for(const e of m.ents)if(outside[e.id])install(e,outside[e.id]);
        m.objectDetails=m.ents.filter(e=>e.surveyObject);
    }
    function enter(m){
        if(m.outdoor||placed.has(m))return;
        placed.add(m);
        for(const [match,d] of rooms[m.key]||[])
            install(m.ents.find(e=>typeof match==='function'?match(e):e.label===match),d);
        m.objectDetails=m.ents.filter(e=>e.surveyObject);
    }

    // Share Picture's pause and input handling without altering map paintings.
    const originalDraw=Picture.draw, originalUpdate=Picture.update;
    const inspect=()=>{};
    let opened;
    function examine(e){
        if(!e.surveyObject||scriptFor(e))return false;
        const obj=e.surveyObject;
        if(e.say?.[1]&&e.say[1]!==obj.title)Game.note(e.label,e.say[1],e.id);
        opened={obj,i:value(obj.initial),message:'',entity:e};
        Picture.show(inspect,()=>{opened=null;});
        return true;
    }
    Picture.update=function(dt,I){
        if(this.art!==inspect||!opened)return originalUpdate.call(this,dt,I);
        this.t+=dt;
        if(I.back||I.menu){
            this.open=false;this.art=null;this.then=null;opened=null;Sfx.back();return;
        }
        const s=opened,p=s.obj.pages;
        if(I.left||I.up||I.right||I.down){
            s.i=(s.i+(I.left||I.up?-1:1)+p.length)%p.length;s.message='';Sfx.move();
        } else if(I.ok&&this.t>.12){
            const a=p[s.i];
            if(s.message){s.message='';Sfx.tick();}
            else if(value(a.verb)){s.message=a.use();Sfx.ok();}
            else if(p.length>1){s.i=(s.i+1)%p.length;Sfx.move();}
        }
    };
    // 144 x 104 hand-painted details. The visible dial, drawer, sight or
    // photograph follows the player's position, including on return visits.
    const paper='#fff0bf',gold='#ffbc56',sea='#79e8cf',ink='#231a32',rust='#c46140',blue='#206077';
    function art(a,k,i,t){
        const R=(x,y,w,h,c)=>a.r(x,y,w,h,c),E=(x,y,w,h,c)=>a.ell(x,y,w,h,c);
        const L=(...v)=>a.line(...v),P=(c,...v)=>a.poly(v,c),T=(s,x,y,c=ink)=>miniText(a,s,x,y,c,true);
        const edge=(x,y,w,h,c,hue)=>{
            R(x-1,y-1,w+2,h+2,ink);R(x,y,w,h,c);R(x,y,w,1,hue);R(x,y,1,h,hue);
        };
        const dial=(x,y,r)=>{
            E(x,y,r+1,r+1,ink);E(x,y,r,r,'#967154');E(x,y-1,r-1,r-1,gold);
            E(x,y-1,r-2,r-2,'#925140');L(x,y-1,x+Math.round((i-1)*r*.5),y-r+2,paper);
        };
        const drawing=(x,y,w,h)=>{
            a.vgrad(x,y,w,h,'#477e96','#f5b572');E(x+w-17,y+11,6,6,paper);
            const v=y+h*.69,u=x+w*.4;
            R(x,v,w,h*.32,'#c37951');
            P('#8d5455',[x,v],[u,y+3],[x+w*.82,v]);P('#ffcc80',[x,v],[u,y+3],[u+5,v]);
            R(x,v,w,2,'#efae5c');
            const entity=opened.entity.label;
            const count=entity==='Filing Cabinet'?(get('portrait')?3:2):['Photos','Dispatch board'].includes(entity)?1:5;
            for(let j=0;j<count;j++){
                const xx=Math.round(x+8+(j+.5)*(w-16)/count),yy=Math.round(v-3)+j%2*2;
                E(xx,yy,4,5,ink);E(xx+1,yy+1,3,4,'#cc8253');R(xx-4,yy-5,8,2,paper);
                R(xx-5,yy+5,11,11,[blue,rust,ink,'#408878','#744571'][j]);R(xx-4,yy+5,4,8,'#ffffff38');
            }
            if(count===5){edge(x+24,v+4,28,11,'#1b414d',gold);T('5',x+38,v+7,paper);}
        };
        E(73,87,58,9,'#0b091e99');
        if(k==='radio'||k==='tv'){
            const radio=k==='radio';
            if(radio){edge(27,7,90,28,'#753942',gold);R(33,13,78,15,ink);L(108,28,139,1,paper);}
            else {L(70,23,34,0,'#7893aa');L(70,23,103,1,'#7893aa');}
            edge(9,19,126,69,'#834135','#f9b85b');edge(13,23,118,60,'#c77e49','#ffcc69');
            if(radio){
                edge(18,29,108,20,'#133249',gold);
                for(let x=22;x<124;x+=3)R(x,31,1,x%2?4:7,sea);
                channels.forEach(([s],j)=>T(s,34+j*25,40,paper));
                R(33+i*25,28,2,12,'#ff4135');
                for(let y=55;y<79;y+=3)R(20,y,59,2,ink);
                dial(93,66,10);dial(116,66,9);
            }else{
                edge(18,28,86,49,ink,paper);
                if(!dark()){
                    R(20,30,82,45,i?'#32465a':'#318163');
                    if(i)for(let j=0;j<150;j++)R(21+hash2(j,t*10|0)*77,31+hash2(j,8)*41,3,1,'#a6cddf');
                    else{
                        R(22,31,77,11,ink);T(get('goal')?'1   -   1':'0   -   1',60,34,paper);
                        R(83,47,2,20,paper);R(83,47,15,2,paper);
                        for(let j=0;j<4;j++){
                            let x=25+j*14;R(x,49+j%2*9,6,9,j%2?paper:'#ef4134');R(x+1,45+j%2*9,4,4,ink);
                        }
                        E(get('goal')?92:74,62,3,3,paper);
                    }
                }
                dial(116,40,9);dial(116,62,9);
            }
        }else if(k==='lens'){
            E(72,53,49,49,ink);E(72,53,47,47,gold);E(72,53,45,45,blue);E(72,53,42,42,ink);
            E(72,53,40,40,'#4b91a1');
            drawing(40,30,64,46);
            if(i!==1)for(let x=41;x<104;x+=4)R(x,30,3,46,'#74869794');
            const shift=opened.entity.id?.startsWith('d_stake')?i+1-Number(opened.entity.id.slice(-1)):i-1;
            R(71,15,2,31,'#e13336');R(71+shift*9,58,2,27,'#e13336');
            R(36,52,29,1,paper);R(79,52,30,1,paper);
            for(let x=41;x<100;x+=6)R(x,50,1,5,paper);
        }else if(k==='photo'||k==='glass'){
            edge(23,11,99,83,k==='glass'?'#324359':'#eac28b',paper);
            drawing(29,17,87,61);
            if(k==='glass')R(29,17,87,61,'#16315acf');
            for(const x of [20,107])for(const y of [8,84])R(x,y,18,11,'#ead4aa8f');
            if(opened.entity.id==='d_equiptbl'&&i===1){R(29,17,87,42,ink);R(29,58,22,20,ink);R(83,58,33,20,ink);}
            T(k==='glass'?'PLATE  04':opened.entity.label==='Filing Cabinet'?'TUESDAY  1998':opened.entity.label==='Dispatch board'?'FIRST DRIVE':opened.entity.label==='Photos'?i===0?'LUXOR':'MY FIRST DAY':'WEST  FIELD',72,82,k==='glass'?sea:ink);
        }else if(k==='case'||k==='tin'){
            const c=k==='tin'?'#ae3941':'#3a6667',y=38+i*4+(opened.entity.label==='Her Trunk'&&get('lined')?6:0);
            edge(23,10,98,36,c,gold);edge(28,15,88,27,ink,'#acc09a');
            edge(17,38,110,44,'#783b35',gold);edge(14,y,116,39,'#703e34',gold);
            R(18,y+4,108,31,ink);
            for(let j=0;j<4;j++){
                const x=24+j*25;
                edge(x,y+7,22,27,j===i?gold:'#cc9362',paper);
                for(let z=0;z<5;z++)R(x+3,y+11+z*4,10+hash2(j,z)*7,1,'#87443d');
            }
            edge(14,y+30,116,19,c,'#b6d0aa');
            for(const x of [21,116]){R(x,y+31,7,18,'#60373a');R(x+3,y+31,2,17,gold);}
            edge(56,y+33,32,11,gold,paper);R(60,y+36,24,5,ink);
            if(k==='tin'){R(65,17,10,19,paper);R(60,22,20,9,paper);}
            else T(opened.obj.title.split(' ')[0],72,22,paper);
        }else if(k==='cup'){
            E(71,64,54,24,'#823f39');E(71,62,54,24,gold);E(71,62,51,21,'#c06b42');
            E(71,62,38,14,'#e9bf75');E(71,62,34,11,'#c89053');
            for(const x of [49,94]){
                E(x,63,13,5,paper);
                P('#749699',[x-16,24],[x+16,24],[x+12,62],[x-12,62]);R(x-12,27,24,34,'#b1dcd0');
                if(x===49){R(x-11,43,22,18,'#90402e');E(x,43,11,3,'#c36424');}
                E(x,24,16,5,paper);E(x,24,14,3,blue);R(x+8,30,2,27,paper);
            }
            if(get('ring'))T('M H',73,78,ink);
        }else if(k==='shirt'||k==='silk'||k==='sew'){
            R(9,12,126,4,'#755041');R(9,12,126,1,gold);
            if(k==='shirt'){
                P(ink,[22,31],[56,16],[88,16],[123,31],[114,55],[101,52],[101,92],[44,92],[44,52],[30,55]);
                P('#c73439',[24,32],[56,17],[87,17],[121,32],[113,52],[99,49],[99,89],[46,89],[46,49],[31,52]);
                E(72,18,12,6,paper);E(72,16,10,5,ink);R(56,41,6,27,paper);
                R(68,41,19,27,paper);R(73,46,9,17,'#a93237');R(98,39,2,49,'#782e3b');
                for(let j=0;j<6;j++)R(48+j*4,75,2,1,get('hem')?gold:ink);
            }else for(let j=0;j<5;j++){
                const x=24+j*22,v=74+Math.round(Math.cos(j+t)*5);
                const c=[blue,'#369272',paper,rust,'#bd7334'][j];
                P(c,[x,12],[x+12,12],[x+14,v],[x+8,v-5],[x+5,v],[x-3,v]);
                R(x+1,16,3,v-22,'#fff4c947');E(x+6,14,8,3,c);
                if((get('wish')?['Safe return','Health','Forgiveness'].indexOf(get('wish')):i)===j||k==='sew')for(let z=0;z<5;z++)R(x-2,29+z*3,18,1,gold);
            }
        }else{
            edge(27,10,89,82,'#ddbb81',paper);R(31,12,80,76,'#fae0aa');
            if(k==='paper'){
                T('AL-AHRAM',72,17,ink);R(34,25,74,2,ink);
                for(let j=0;j<7;j++)for(let z=0;z<5;z++){
                    let x=36+j*10,y=31+z*10;
                    edge(x,y,9,9,z===2?'#ffbd50':hash2(j,z)<.2?ink:paper,ink);
                    if(z===2&&j<4)T(j===3?(get('word')?'E':'SEA'[i]):'NIL'[j],x+4,y+2,ink);
                }
            }else{
                T(i?'MEMORANDUM':'QUFT',72,18,rust);
                for(let j=0;j<10;j++)R(37,29+j*5,37+hash2(j,7)*30,1,'#835541');
                if(k==='letter'){
                    edge(15,46,111,44,'#cca36d',paper);
                    P('#ffe9af',[15,46],[126,46],[73,77]);E(71,70,8,8,'#952738');E(71,70,5,5,'#c74d37');
                }else {E(89,70,12,12,rust);E(89,70,10,10,'#fae0aa');T('316',89,68,rust);}
            }
        }
    }
    Picture.draw=function(g){
        if(!this.open||this.art!==inspect||!opened)return originalDraw.call(this,g);
        const s=opened,d=s.obj,p=d.pages[s.i],t=Game.set.motion===1?0:this.t;
        const W=Game.VW,H=Game.VH,stack=W/H<1.05;
        const f=Math.min(1,W/(stack?200:320),H/(stack?304:200)),w=Math.min(500,Math.floor(W/f)-12);
        const h=Math.min(stack?360:258,Math.floor(H/f)-12),a=pa(g),c=w>>1;
        g.save();a.r(0,0,W,H,'rgba(8,9,25,.78)');
        g.translate((W-w*f)>>1,(H-h*f)>>1);g.scale(f,f);g.imageSmoothingEnabled=f<1;
        const label=(str,x,y,col=paper,align='left')=>Txt.draw(g,str,x,y,{col,align});
        GizaTitle.panel(g,0,0,w,h);
        label(stack?'FIELD NOTES':d.title,10,7,gold);
        label((s.i+1)+' / '+d.pages.length,w-11,7,sea,'right');
        a.hl(7,23,w-14,'#526078');
        const pane=stack?w-16:Math.min(212,Math.floor(w*.46)),ph=stack?Math.floor(h*.38):h-56;
        a.vgrad(8,30,pane,ph,'#48324a','#754841');
        for(let y=35;y<ph+30;y+=12)a.hl(8,y,pane,'#1d142932').hl(8,y+1,pane,'#ffdda116');
        const k=Math.min(pane/144,ph/104);
        g.save();g.translate(8+Math.round((pane-144*k)/2),30+Math.round((ph-104*k)/2));g.scale(k,k);
        art(a,p.art,s.i,t);g.restore();
        const x=stack?11:pane+17,y=stack?ph+35:34,r=w-x-10;
        label('◄  '+p.name+'  ►',x+(r>>1),y,sea,'center');
        const text=s.message||value(p.text);
        const lines=Txt.wrap(text,r-3),step=Math.min(13,Math.floor((h-64-y)/lines.length));
        lines.forEach((l,j)=>label(l,x+1,y+20+j*step,paper));
        const action=s.message?'Continue':value(p.verb)||'Next detail';
        a.r(x,h-46,r,20,'#175666').hl(x,h-46,r,sea);
        if(Txt.width(action)>r-4)g.drawImage(Txt.make(action,gold),x+2,h-43,r-4,14);
        else label(action,x+(r>>1),h-43,gold,'center');
        label(stack?'◄► Move   SPACE Use   ESC':'◄ ►   Inspect     SPACE   Use     ESC   Put down',c,h-19,'#c4cad4','center');
        g.restore();
    };
    function draw(g,m,cx,cy){
        if(!placed.has(m)||Picture.open||Dlg.active)return;
        const a=pa(g),p=Game.player;
        for(const e of m.objectDetails||[]){
            const x=e.x+(e.w>>1),y=e.y+2;
            if(Math.hypot(x-p.x,y-p.y)>100)continue;
            const u=Math.round(x-cx),v=Math.round(y-cy)-8;
            if(Game.target===e||Game.set.motion!==1&&Math.cos(Game.time*2+x)>.95){
                a.hl(u-2,v,5,gold).vl(u,v-2,5,gold).px(u,v,paper);
            }
        }
    }
    return {prepare,enter,examine,draw,step(){}};
})();
