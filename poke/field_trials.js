// Optional practice table at poke.html#trials. No campaign slot is opened or written.
const FieldTrials=(()=>{
    const decks=[
        ['ON THE MOVE',['drive','Desert rally'],['sail','River slalom'],['chase','The red scarf'],['stealth','Night patrol'],['storm','The last shelter']],
        ['EXPEDITION',['dive','Sunken court'],['rescue','The river winch'],['climb','Belay line'],['dig','Wings in the sand'],['photo','Through the lens']],
        ['MECHANISMS',['mosaic','Fill the cistern'],['locks','The brass pins'],['seal','Linked seals'],['stars','Two skies'],['scale','Market weights']],
        ['THE ARCHIVE',['trace','The second copy'],['echo','The singing stones'],['route','Lantern maze'],['translate','Torn papyrus'],['keys','Seven training locks']]
    ];
    const storage='codex_trials_120',ink='#101c34',pale='#fff2cd',mint='#71e2c6',gold='#ffc965',blue='#8cb1ce';
    let shelf=0,row=0,c=null,records={},preview=null,round=1;
    const get=()=>decks[shelf][row+1];
    // The practice lock has its own questions. No solutions to the ending are exposed.
    const sample=[
        ['A shadow falls due west. Where is the light?',['East','North','South'],0,'Light and shadow point opposite ways.'],
        ['Two equal weights hang on one arm. What balances them?',['Half a weight','Two weights','One weight'],1,'The pans are the same distance apart.'],
        ['A seal faces left on the die. Its impression faces…',['Left','Down','Right'],2,'Try pressing a letter into clay.'],
        ['Which trace remains after the lamp goes out?',['A shadow','A footprint','A reflection'],1,'Look down.'],
        ['At the full moon, the bright side faces…',['The sun','The sea','The pole'],0,'The moon reflects sunlight.'],
        ['One water channel feeds two identical branches. Each receives…',['All','None','Half'],2,'Both branches share the flow equally.'],
        ['Water is rising under the lid. Which mark gets wet last?',['The lowest','The highest','The middle'],1,'Water fills from below.']
    ];
    function open(){
        Game.state='trials';
        try{records=JSON.parse(localStorage.getItem(storage)||'{}')||{};}catch(e){records={};}
        const d=Voyage.initial({name:'Nour',bg:'inspector',gender:'f',handoff:{flags:{}}});
        c=Voyage.launch(d,false,false);c.practice=true;c.time=995;c.skill=()=>0;
        c.train=c.pass=()=>{};Game.state='trials';
        prepare();
    }
    function prepare(){
        const [kind,title]=get();
        const stub={...c,game:null};
        const n=kind==='translate'?['The first','footstep','breaks','the silence']:round*137+row*61+shelf*7;
        VoyageGames.start(stub,[kind,title,'Practice   /   No story consequences',n],()=>{},()=>{});
        if(kind==='keys')stub.game.keys=sample;
        preview=stub;
    }
    function begin(){
        const a=c.game=preview.game;
        a.win=()=>{
            if(!a.help){
                const prior=records[a.kind]||{};
                const r=records[a.kind]={time:Math.min(prior.time||Infinity,a.elapsed),count:(prior.count||0)+1,score:Math.max(prior.score||0,a.score)};
                try{localStorage.setItem(storage,JSON.stringify(records));}catch(e){}
                round++;
            }
            prepare();
        };
        a.back=prepare;
    }
    function update(dt,I){
        if(c.game)return VoyageGames.update(c,dt,I);
        const h=+!!I.right-!!I.left,v=+!!I.down-!!I.up;
        if(h||v){shelf=(shelf+h+4)%4;row=(row+v+5)%5;Sfx.tick();prepare();}
        else if(I.ok)begin();
        else if(I.cam){round++;prepare();}
    }
    function draw(g){
        const scale=Math.min(Game.VW/480,Game.VH/300),b=pa(g),label=(...args)=>VoyageView.label(g,...args);
        b.r(0,0,Game.VW,Game.VH,'#071226');
        g.save();g.translate(Math.round((Game.VW-480*scale)/2),Math.round((Game.VH-300*scale)/2));g.scale(scale,scale);
        if(c.game)VoyageGames.view(g,c);
        else{
            b.r(0,0,480,300,'#0a1428').r(0,0,480,38,ink).hl(0,38,480,'#36526a').r(14,9,3,21,gold);
            label('FIELD TRIALS',24,13,gold);label('Practice     /     '+Object.keys(records).length+' of 20',463,13,mint,'right');
            for(let i=0;i<4;i++){
                const x=13+i*114;
                b.r(x,47,112,24,i===shelf?'#234459':ink);
                if(i===shelf)b.hl(x,71,112,gold);
                label(decks[i][0],x+56,53,i===shelf?pale:blue,'center',106);
            }
            for(let i=0;i<5;i++){
                const [id,t]=decks[shelf][i+1],y=84+i*31;
                b.r(14,y,169,28,row===i?'#f4b65c':ink);
                GLYPHS[(i+shelf*5)%8](b,23,y+9,row===i?ink:mint);label(t,38,y+8,row===i?ink:pale,'left',124);
                if(records[id])b.ell(173,y+14,3,3,row===i?ink:mint);
            }
            b.r(193,84,273,106,'#547483');
            g.save();g.beginPath();g.rect(194,85,271,104);g.clip();g.translate(186,54);g.scale(.6,.6);VoyageGames.view(g,preview);g.restore();
            const k=get()[0],r=records[k];
            Txt.wrap(VoyageGames.instructions[k],269).slice(0,4).forEach((l,i)=>label(l,195,199+i*13,pale,'left',269));
            label(r?'Best   '+r.time.toFixed(1)+' s   ·   '+r.count+' cleared'+(r.score?'   ·   '+r.score+'/9':''):'Ready to play',14,248,r?mint:blue);
            label('C    New layout',464,248,blue,'right');
            b.hl(14,268,452,'#38516a');label('Left / Right   Set      Up / Down   Game      E   Play',240,278,gold,'center',454);
        }
        g.restore();
    }
    function pause(){if(c?.game?.phase==='active')c.game.paused=true;}
    return {open,update,draw,pause};
})();
