// A mark in another street. Only the selected outcome ever exists. The
// casebook points to the right block, never straight to the object.
const CairoInk=(()=>{
    const {abs,min,max,floor,round,hypot,sin,cos,PI}=Math;
    const ink='#2e2137',oak='#8a4633',sienna='#bb653c',gold='#ffbf51',paper='#ffe8ac',
        milk='#fff7d6',reed='#43867c',teal='#164b57',blue='#346da1',red='#be3936',violet='#86529c';
    // start, nearest landmark, east/west distance on the north pavement,
    // title, item, rumor and the two versions of the same corner.
    const routes=[
        ['gallery','gardens',-485,'Two circles','a pair of hoops',
         'A gardener recognized the riverbank in the panorama.',
         ['window','Two iron hoops hang on a rail. A little sign invites the children to race between the spots where the boy appears in Leila’s window. The shorter route has more footprints.'],
         ['family','A small hoop hangs inside a bigger one. A strip of blue cotton joins the two. “For my grandson Atef. Show him how to spin it.” Someone has worn the paint off the bottom already.']],
        ['samira','tomb',370,'Next game','a painted board',
         'A stone cutter brought the game home from Shubra.',
         ['open','A stone offcut does duty as a table. A red piece reserves the seat for the caretaker. Someone has scratched a rule into the edge. “A late player brings the tea.”'],
         ['road','The board folds around two leather handles. Someone copied Hany’s traveling set in marble. A note in chalk reads “Kindly help carry this portable game.”']],
        ['printers','bank',-370,'The long way','a blue arrow',
         'The queue at the exchange has started taking a different route.',
         ['board','Bashir’s blue arrow has made it all the way to the exchange. Follow it with your finger and the queue leaves the hot steps, ducks under two awnings and reaches a level entrance.'],
         ['tickets','A box of pocket maps sits low enough for a seated reader. On the back of each one, a pencil line skirts the exchange steps. The last turn is marked by a cat. The cat is missing.']],
        ['masons','library',370,'Clay wings','a glazed swallow',
         'The tile setters left a sample in Coptic Cairo.',
         ['wall','A blue swallow on a scrap of plaster. On its back Rasha has drawn a diagram of every joint. Under the beak is a tiny clay fingerprint. She has drawn that too.'],
         ['fountain','Water drips from a swallow’s beak into a dish for birds. A second, shallower dish is set into the paving. A trail of small, wet paw prints leads away from it.']],
        ['dock','cafe',-370,'The last pot','a copper kettle',
         'Word of Eid’s crossing has reached a tea stand near El-Fishawy.',
         ['flag','A yellow ribbon on the handle. The pot is cool. A row of little glasses is tucked under a cloth beside it. “For the families coming off the boat. Cold hibiscus, no sugar.”'],
         ['bell','Three little bells hang from the pot. The lad at the stand fills a flask for the night cleaners. “I used to tip that last pot down the drain. They could never get here.”']],
        ['museum','archive',-470,'A sixth finger','a violet rectangle',
         'A clerk at the Ministry has been trying out sun printing.',
         ['show','One hand on a piece of violet paper, six fingers. A second look reveals the pencil between two of them. Underneath, in neat longhand, “Clerk, left hand. Pencil, borrowed.”'],
         ['album','A small album of repairs from the archive. A broken shelf. A soldered hinge. The last page is a portrait of the clerk’s own left hand with a pencil for a sixth finger.']],
        ['roof','wedding',-370,'On the wire','a white wing',
         'Someone in Shubra has been scattering seed on a windowsill.',
         ['ribbon','The baker keeps a race card under the feeder. Someone has put Fig ahead of the white Lada on the route from the gate. Joe has written “TRAFFIC” across the bottom.'],
         ['loft','A little shelter for birds that miss their way home. Iman’s pattern is pinned to the side. A white feather flutters against the narrow entrance. Inside, a sparrow is fast asleep.']],
        ['church','books',375,'The last bar','a strip of music',
         'One of Wassef’s neighbors has been humming the binding song.',
         ['choir','There are two lines of music on the board and a blank space after the second. From an upstairs window a woman sings the missing bar. Someone on the opposite balcony answers.'],
         ['folio','A sample of the raised stitches runs across a strip of cloth. You trace it with a finger. The long stitch at the end is worn smooth from people holding the last note.']]
    ];
    const marks=routes.map(([start,stop,dx,title,thing,rumor,a,b],i)=>{
        const p=CairoAtlas.places.find(o=>o.id===stop);
        return {id:start,stop,title,thing,rumor,i,x:p.x+dx,y:p.y+27,sign:dx<0?'west':'east',a,b};
    });
    const read=(c,m)=>c.f['ink_'+m.id];
    function version(c,m){
        const state=c.f['street_'+m.id];
        return state===m.a[0]?m.a:state===m.b[0]?m.b:null;
    }
    function hint(c,start,state){
        const m=marks.find(m=>m.id===start);
        if(!m||!version(c,m)||read(c,m))return;
        const p=c.place(m.stop);
        c.note(m.title,m.rumor+'\n\nFrom '+p.name+' in '+c.dist(p.district).name+', walk '+m.sign+' along the same pavement. Look for '+m.thing+'.');
        c.toast('Word travels    •    J   '+m.title);
    }
    function page(c,note){
        const m=marks.find(m=>m.title===note.title);
        if(m&&version(c,m)&&!read(c,m))return {...note,track:m.stop};
        if(note.title==='The map above the bed'&&!c.f.street_map)return {...note,track:'roof'};
        return note;
    }
    function nearby(c){
        for(const m of marks)if(abs(c.x-m.x)<41&&hypot(c.x-m.x,c.y-m.y)<41&&version(c,m))
            return {kind:'trace',id:m.id,label:'Look at '+m.thing};
        return null;
    }
    const found=c=>marks.filter(m=>read(c,m));
    function use(c,id){
        const m=marks.find(m=>m.id===id),v=m&&version(c,m);
        if(!v)return;
        if(c.pin===m.stop&&!c.streetPin)c.pin=null;
        const first=!read(c,m);
        if(first){
            c.f['ink_'+id]=v[0];
            c.note(m.title,v[1]);
            const n=found(c).length;
            if(n===2&&!c.f.street_map){
                c.note('The map above the bed',c.f.stage==='roof'?'Joe knows a landlady in Islamic Cairo with drawings like mine. Once I have a room, ask Umm Hassan about her map.':'I have two sketches now. Umm Hassan says I should look at the other side of the map on her roof in Islamic Cairo. Ask her when I have a minute.');
            }
        }
        const next=first&&found(c).length===2&&!c.f.street_map?()=>{
            if(c.f.stage==='roof')return c.say('A message from Youssef','“These are like the drawings in Umm Hassan’s spare room. If she rents it to you, ask her to turn the map over.”');
            c.say('A call from Umm Hassan','“I know that drawing. The woman who had your room used to draw things just like that. Come up when you’re passing. I’ll show you where she kept them.”');
        }:null;
        c.say(m.title,v[1]+(first?'\n\nYou sketch it in the margin.':''),next);
        c.dialog.art=m;
    }
    const tip={
        gallery:'“A picture of the river, two boys, one hoop. Or was it the other way round? Try the framer outside the gallery.”',
        samira:'“They say the game outside Madame Samira’s lasts one roll. I didn’t even last that long.”',
        printers:'“A friend of mine got lost on the way to his train. Speak to Mai outside the print works.”',
        masons:'“Look at the pieces on that stone cutter’s bench. If you can work out what they were, tell me.”',
        dock:'“Look for Eid by the landing. He’s the only man I know who has a longer working day than I do.”',
        museum:'“A camera outside the museum, pointed straight at a wall. Ask the photographer.”',
        roof:'“The man with the pigeons outside your building owes me an apology. Ask him how fast his birds go.”',
        church:'“Follow the music outside the Hanging Church. My mother used to sing that one while she worked.”'
    };
    // These are public directions from other lodgers. No unearned access
    // to the linen lift, the switchboard or the storeroom is exposed.
    const guestbook={
        zamalek:['gallery','A tiny banana leaf. “A couple at the gallery paid a week’s wages for something that grew in the garden. Look at the fibers.”'],
        shubra:['samira','Two drumsticks. “At Madame Samira’s, listen for the fellow tapping the table. He plays weddings. He will ask about the food.”'],
        station:['books','A blue book with no pages. “Wassef keeps empty covers under the counter at Azbakeya. If you read Greek, he could use a second pair of eyes.”'],
        dead:['tomb','Three school bags. “A family lives here. Tell that to whoever keeps marking it vacant.”'],
        river:['dock','A coil of rope. “The landing pays cash for a shift. Wear shoes you can get wet.”'],
        downtown:['lab','A tag hanging upside down. “Ask Hana about the numbers on old labels after you’ve worked on the book together.”'],
        khan:['gate','A worn stone step. “Try the inside stairs at Bab Zuweila. From the top you can see what the rooftops are for.”'],
        coptic:['synagogue','A book cart. “People bring their old books to Ben Ezra. Sometimes the binding and the pages arrive on different days.”']
    };
    function guest(c){
        const d=c.districts[c.col],[id,words]=guestbook[d.id],p=c.place(id);
        c.show=null;
        c.say('From the roof   /   '+d.name,words,[
            ['Mark '+p.name+'.',()=>{c.pin=p.id;c.streetPin=null;c.taxiPin=null;c.toast('Map pin   •   '+p.name);}],
            ['Back to the map.',()=>{c.show='map';}]
        ]);
    }
    function suggest(c){
        const starts=CairoCorners.spots.filter(o=>o.id===o.start&&!c.f['street_'+o.id]);
        const all=starts.length?starts:CairoCorners.spots.filter(o=>o.id===o.end&&String(c.f['street_'+o.start]).startsWith('+'));
        const other=all.filter(o=>o.district!==c.here().id);
        const options=other.length?other:all;
        const o=options.length?options[(c.f.street_ride||0)%options.length]:null;
        c.show=null;
        const back=()=>{c.show='taxi';};
        if(!o)return c.say('Youssef','“Today you tell me something about my city.” He folds the map back along the creases.',back);
        const p=c.place(o.id);
        c.say('Youssef',o.id===o.start?tip[o.id]:'“Didn’t you have someone waiting outside '+p.name+'?”',[
            ['Show me   /   '+p.name,()=>{
                c.pin=p.id;c.streetPin=p.id;c.taxiPin=null;
                c.local=false;c.col=c.districts.indexOf(c.dist(p.district));c.sel=c.places.indexOf(p)%4;
                c.f.street_ride=(c.f.street_ride||0)+1;
                back();
            }],['Choose my own stop.',back]
        ]);
    }
    function option(c){
        if(found(c).length<2)return null;
        return [c.f.street_map?'Look at the sketches.':'Turn the map over.',()=>roof(c)];
    }
    function roof(c){
        function show(who,words,next){
            c.say(who,words,next);c.dialog.art='map';
        }
        const wall=c.f.street_map==='wall';
        if(c.f.street_map)return show('The map above the bed',wall?
            'A new drawing beside yours. Someone has sketched the kitchen tap and written “Let it run a little.” Umm Hassan’s handwriting.':
            'A note under the pin. “Joe has worn out the folds. If you catch him at a stand, ask him where he’d go.”');
        const file=(key,words,note)=>{
            c.f.street_map=key;
            c.note('The map above the bed',note);
            show('Umm Hassan',words+'\n\n'+note);
        };
        const choose=()=>show('Umm Hassan','“I made her a copy of the street plan. Plain paper on the back. She said she wanted to draw her own way home.”\n\n“Here’s a spare. Where should I put your drawings?”',[
            ['Pin them up for the next lodger.',()=>file('wall','A lodger adds a speech bubble to the map. Then another. “Places to stop and talk,” Umm Hassan tells you. “She did that too.”','On the city map, mint bubbles mark street stories. Choose a district and press J for a note from a lodger.')],
            ['Fold them into Joe’s road book.',()=>file('cab','Youssef studies your drawings upside down over a cup of tea. “Leave the next turn to me.”','At the taxi menu, press J to ask Joe for a local lead. You can still choose where to go.')],
            ['Keep working on them.',()=>{}]
        ]);
        const extra=c.bg==='archaeologist'&&c.old.payroll==='paid'?' You remember the envelope Gamal kept.':c.bg==='archaeologist'&&c.old.c1_last==='blind'?' The numbered list at Giza comes to mind.':c.bg==='inspector'?' You think of the hands that held the evidence book open for you.':'';
        show('The reverse of the map','A bent teaspoon. A stair with a dip in it. The thumb of a woman holding a glass. On the back of the last drawing, a note signed Miriam Hale.\n\n“Asked what I owed for the directions. She wanted me to draw her hands while they were still steady.”'+extra,choose);
    }
    function goodbye(c){
        if(c.f.street_map==='wall')return ['Umm Hassan','A photo of your room arrives. There’s a pencil on a string by the map now. “A guest asked how to get to the station. Look what she drew me on her way back.” A little train, in three colors.'];
        if(c.f.street_map==='cab')return ['Youssef','“Look. My first passenger drew the trip home.” In the margin of your map the white Lada has sprouted wings. “Very accurate.”'];
    }
    // A street prop and its notebook sketch share the same design, so a
    // change in the player's version can never reveal the other outcome.
    function sketch(g,m,first,t){
        const a=pa(g);
        switch(m.id){
        case 'gallery':
            for(const [x,y,r] of first?[[-9,2,9],[9,-1,12]]:[[0,0,12],[0,3,7]]){
                a.ell(x,y,r,r,ink).ell(x,y,r-1,r-1,oak).ell(x,y,r-2,r-2,gold).ell(x,y,r-3,r-3,ink).ell(x,y,r-4,r-4,'#e7b570');
                a.hl(x-3,y-r+1,6,milk);
            }
            if(!first)a.r(-2,-13,5,10,blue).r(1,-10,2,11,teal);
            break;
        case 'samira':
            a.r(-19,-12,39,25,ink).r(-18,-11,37,23,oak).r(-16,-9,33,18,paper);
            for(let i=0;i<8;i++){
                const x=i*4-16;
                for(const d of [-1,1])a.poly([[x,d*9],[x+3,d*9],[x+1,d*2]],(i+(d+1)/2)%2?red:teal);
            }
            for(const [x,y,col] of [[-11,7,milk],[-11,3,milk],[9,-6,ink],[5,-5,ink],[13,6,red]])
                a.ell(x,y,2,2,oak).ell(x,y-1,2,2,col);
            if(!first)a.r(-4,-15,10,4,oak).r(-3,-14,8,2,gold).vl(0,-11,23,oak);
            break;
        case 'printers':
            if(first){
                a.r(-19,-11,39,23,ink).r(-18,-10,37,21,milk).r(-17,-9,35,19,blue);
                a.r(-7,-2,21,5,milk).poly([[-13,0],[-4,-7],[-4,7]],milk);
            }else{
                a.r(-17,-7,34,19,oak).r(-14,-10,28,13,ink);
                for(let j=0;j<3;j++){
                    const u=j*9-13,v=j===1?-14:-11;
                    a.r(u,v,10,20,j===1?paper:milk).vl(u,v,16,sienna).hl(u+1,v+6,8,blue).vl(u+2+j,v+7,6,blue).hl(u+3,v+2,4,red);
                }
                a.r(-17,1,34,11,sienna).hl(-17,2,34,gold).r(-8,4,16,5,teal).hl(-5,6,9,milk);
            }
            break;
        case 'masons':
            if(!first){
                a.ell(6,11,14,4,ink).ell(6,10,13,3,sienna).ell(6,10,11,2,'#5acae4');
                a.vl(11,0,10,blue).vl(12,0,10,'#84eedc').px(11,round(t*17)%10,milk);
            }
            a.poly([[-18,4],[-9,2],[-16,-8],[-2,-2],[-8,-15],[0,-12],[6,-4],[10,-5],[14,-2],[10,-1],[4,4],[-4,4]],teal)
                .poly([[-9,-4],[0,1],[-5,-13],[3,-6],[5,1],[-3,3]],blue)
                .line(-3,-10,2,-3,'#77cde5').line(-2,2,5,1,milk).px(10,-3,paper).hl(13,-2,3,gold);
            break;
        case 'dock':
            a.ell(1,-6,9,9,ink).ell(1,-6,7,8,sienna).ell(1,-6,6,6,paper)
                .poly([[-7,8],[-18,-6],[-12,-6],[-4,0]],oak).hl(-18,-6,8,gold)
                .ell(1,4,12,9,ink).ell(1,4,11,8,oak).ell(-1,3,9,7,sienna)
                .r(-5,-6,13,4,ink).hl(-4,-5,10,gold).r(-1,-8,4,3,oak).hl(-6,1,7,gold).hl(-7,2,3,milk).hl(-6,10,14,gold);
            if(first)a.r(7,-13,5,4,gold).line(9,-11,16,-7,gold).line(9,-10,15,-5,gold);
            else for(let u of [-4,1,6])a.vl(u,-14,3,oak).ell(u,-11,2,2,gold).px(u,-9,ink);
            break;
        case 'museum':
            a.r(-15,-12,31,25,ink).r(-14,-11,29,23,first?milk:oak).r(-12,-10,25,21,violet);
            a.ell(0,2,6,5,paper).r(-3,5,7,6,milk).line(-4,2,-9,-2,paper).line(-4,3,-9,-1,paper);
            for(let j=0;j<4;j++)a.r(-5+j*3,[-6,-9,-7,-5][j],2,10,paper);
            a.r(6,-7,2,14,gold).px(6,-8,ink).px(7,-8,ink);
            if(!first)a.vl(-11,-10,21,gold).r(-16,-7,6,2,ink).r(-16,6,6,2,ink);
            break;
        case 'roof':
            a.r(-14,6,30,5,oak).hl(-13,7,28,gold);
            if(!first)a.r(-12,-9,24,16,sienna).poly([[-16,-7],[0,-17],[16,-7]],oak).ell(0,0,6,6,ink).r(-6,1,13,5,ink);
            a.ell(0,1,9,5,teal).ell(6,-4,5,5,teal).ell(6,-5,4,3,'#747e99').px(8,-6,milk).hl(11,-4,4,gold)
                .poly([[-15,3],[-6,-3],[3,1],[-3,5]],milk).line(-9,2,0,1,'#b0d9d5');
            if(first)a.ell(-12,-6,4,4,red).r(-15,-5,2,7,red).r(-11,-5,2,5,red).ell(-12,-6,2,2,gold);
            break;
        case 'church':
            a.r(-19,-10,39,21,oak).r(-18,-9,37,19,milk);
            for(let k=-6;k<=6;k+=3)a.hl(-15,k,31,'#c7a474');
            for(let i=0;i<4;i++){
                const x=i*8-12,y=[5,2,-1,3][i];
                if(first)a.ell(x,y,2,1,ink).vl(x+2,y-7,7,ink);
                else a.line(x-2,y+1,x+3,y-5,red).line(x-1,y+1,x+4,y-5,sienna).px(x+3,y-6,ink);
            }
            break;
        }
    }
    // A rumor can lead to a shop window, a stall or a garden rail.
    // Keep the handmade public works at pavement scale.
    function fixture(g,m,first,t){
        const a=pa(g);
        a.ell(3,0,29,4,'#30203862');
        function leg(x,h){
            a.r(x-2,-h,5,h+1,ink).r(x-1,1-h,3,h-1,oak).vl(x-1,1-h,h-3,gold);
        }
        function table(col){
            leg(-19,17);leg(19,17);
            a.r(-25,-17,51,8,ink).r(-24,-16,49,6,col).hl(-24,-16,49,paper).hl(-22,-12,43,sienna);
        }
        function card(w,h,c){
            a.r(-w,-30-h,2*w+1,2*h+1,ink).r(-w+1,-29-h,2*w-1,2*h-1,oak)
                .r(2-w,-28-h,2*w-3,2*h-3,c).hl(-w+2,-29-h,2*w-3,gold);
        }
        let y=-30;
        switch(m.id){
        case 'gallery':
            for(let u=-30;u<=30;u+=10)a.vl(u,-34,34,teal).vl(u+1,-34,34,ink).ell(u,-35,2,2,teal).px(u,-36,gold);
            a.r(-32,-32,66,4,ink).hl(-31,-31,64,reed).r(-32,-8,66,3,teal);
            a.r(-8,-43,17,7,paper).hl(-6,-41,9,oak).hl(-6,-39,12,oak);
            y=-21;break;
        case 'samira':
            for(const u of [-18,12])a.r(u,-17,10,18,ink).r(u+1,-16,8,16,'#d09566').vl(u+1,-16,15,paper);
            a.r(-25,-20,51,10,ink).r(-24,-19,49,8,sienna).hl(-24,-17,49,gold);
            for(let j=0;j<2;j++){
                const x=-30+j*51;
                a.ell(x+3,-3,8,3,ink).r(x-2,-11,11,9,oak).ell(x+3,-11,7,3,sienna).hl(x-2,-12,10,paper);
            }
            break;
        case 'printers':
            if(first){
                leg(0,40);a.ell(0,0,9,3,ink).hl(-7,-1,14,blue);
                for(const u of [-1,1])a.r(22*u-2,-5,5,5,oak).r(22*u-1,-8,3,5,reed);
            }else{table(teal);a.r(-14,-10,28,5,reed).hl(-13,-9,26,gold);}
            break;
        case 'masons':
            a.r(-22,-44,44,45,ink).r(-21,-43,42,43,'#bc7b53').r(-18,-41,36,39,paper);
            a.ell(0,-42,20,10,ink).ell(0,-42,19,9,sienna).ell(0,-41,16,7,paper);
            for(let j=0;j<5;j++)for(const u of [-20,18])a.r(u,-41+j*8,3,5,blue);
            a.r(-24,-5,48,6,ink).r(-23,-4,46,4,sienna).hl(-23,-4,46,gold);
            if(!first)a.ell(7,-5,14,4,teal).ell(7,-6,12,3,'#88cee2');
            y=-24;break;
        case 'dock':
            table(teal);leg(-23,49);leg(23,49);
            for(let i=-4;i<=4;i++){
                const x=i*6-3;
                a.r(x,-55,6,10,i%2?red:paper).ell(x+2,-45,3,2,i%2?red:paper);
            }
            for(let i=0;i<3;i++)a.r(9+4*i,-21,3,4,paper).r(9+4*i,-20,3,2,red);
            if(!first)for(let j=0;j<6;j++)a.px(-7+round(sin(t*3+j)*1.6),-38-((floor(t*10)+j)%6),milk);
            break;
        case 'museum':
            leg(-20,42);leg(20,42);card(22,16,'#dfa872');
            a.r(-15,-44,7,4,milk).r(9,-20,6,5,milk).r(-9,-11,19,6,paper).hl(-7,-9,14,oak);
            break;
        case 'roof':
            leg(-15,40);leg(15,40);
            a.r(-21,-19,43,6,ink).r(-20,-18,41,4,oak).hl(-21,-19,43,gold);
            if(first)a.poly([[-23,-44],[0,-51],[23,-44]],red).hl(-22,-44,46,gold);
            for(let i=0;i<12;i++)a.px(-12+(i*13)%24,-9+(i*i%10),paper);
            break;
        case 'church':
            a.line(-17,1,-5,-23,ink).line(17,1,5,-23,ink);leg(0,41);
            card(21,12,sienna);
            a.r(-24,-20,49,4,oak).hl(-24,-20,49,paper);
            if(first)for(let i=0;i<2;i++){
                const u=9+i*7,v=-43-i*5-round(2*sin(t*3+i));
                a.ell(u,v,2,1,ink).vl(u+2,v-5,6,ink);
            }
            break;
        }
        g.translate(0,y);sketch(g,m,first,t);
    }
    function layers(g,c,cx,cy,hour,list,car){
        for(const m of marks){
            const x=m.x-cx,y=m.y-cy;
            if(x< -42||x>Game.VW+42||y< -13||y>Game.VH+72)continue;
            const v=version(c,m);
            if(!v)continue;
            list.push([y,()=>{
                const a=pa(g),t=Game.set.motion?0:c.t;
                g.save();g.translate(x,y);
                fixture(g,m,v===m.a,t);
                if(!car&&!read(c,m)){
                    const yy=-35+round(1.6*sin(t*3));
                    a.ell(0,yy,5,5,'#573441aa').hl(-5,yy,11,gold).vl(0,yy-6,13,gold).ell(0,yy,2,2,milk);
                }
                g.restore();
            }]);
        }
    }
    function plate(g,c,top){
        const m=c.dialog.art;
        if(!m||top<50)return;
        const a=pa(g),map=m==='map',w=map?min(293,Game.VW-24):min(165,Game.VW-24),h=min(113,top-12);
        const x=(Game.VW-w)>>1,y=(top-h)>>1;
        g.save();
        a.r(0,0,Game.VW,Game.VH,'#100e225e').r(x+4,y+5,w,h,'#171224a0')
            .r(x-1,y-1,w+2,h+2,ink).r(x,y,w,h,sienna).r(x+1,y+1,w-2,h-2,paper);
        for(let j=0;j<4;j++)a.hl(x+1,y+2+j*2,w-2,j%2?'#f2cf86':paper);
        for(let i=1;i<4;i++)a.vl(x+round(w*i/4),y+1,h-2,'#e4b570').vl(x+round(w*i/4)+1,y+1,h-2,milk);
        a.r(x+7,y+5,7,3,red).r(x+w-14,y+5,7,3,red);
        if(map){
            const rr=rng('umm-map');
            for(let j=0;j<50;j++)a.r(x+7+round(rr()*(w-26)),y+7+round(rr()*(h-20)),round(3+rr()*11),round(2+rr()*4),'#b1844f50');
            for(let j=1;j<h-1;j++){
                const u=x+floor(w/4)+round(6*sin(j*.09));
                a.hl(u-5,y+j,10,'#5fa594').px(u+5,y+j,teal);
            }
            for(const m of found(c)){
                const u=x+round((m.x/CairoAtlas.width)*(w-43))+22,v=y+round(h*(m.y<CairoAtlas.dh ? .28 : .73));
                g.save();g.translate(u,v);
                const s=min(1,h/76);g.scale(s,s);sketch(g,m,version(c,m)===m.a,0);g.restore();
            }
        }else{
            g.translate(x+(w>>1),y+(h>>1));const s=min(3,floor((h-5)/32));g.scale(s,s);
            sketch(g,m,version(c,m)===m.a,0);
        }
        g.restore();
    }

    return {marks,page,hint,nearby,use,layers,plate,suggest,option,goodbye,guest,version};
})();
