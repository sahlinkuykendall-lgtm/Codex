// A street remembers encounters, independently of the story. A worker must
// be present with a clear view to learn something. Secondhand accounts only
// travel when two people meet. There are no calls into story setters here.
const StreetMemory=(()=>{
    const {min,max,abs,hypot,round:R,floor}=Math;
    const records=new WeakMap();
    const subjects={
        oven:['Take the loaf with the split.','You came back for the crust.','The oven still needs an hour.'],
        fish:['Watch your step. Loose scales.','I saved you the dry side.','The gulls ate before I did.'],
        ink:['Sorry about the ink.','My hands are clean this time.','Here, take the dry corner.'],
        letters:['This bag weighs more each day.','Still walking my route?','One last door, then tea.'],
        rope:['A loose end earns its keep.','Still holding together, see?','Mind that coil by my shoes.'],
        tools:['Hear that? Loose bearing.','Quiet now. I fixed it.','I found the missing washer.'],
        fruit:['Try one from the shady side.','The little ones are sweeter.','Take one for the road.'],
        tea:['How do you take your tea?','I remembered the mint.','I keep one glass for myself.'],
        cases:['Heavy end towards me, please.','Travelling light again?','This one rattles when I walk.'],
        linen:['Blue thread, or green?','I kept a little of each.','Light like this shows the weave.'],
        maps:['Keep the creases off the ink.','Still finding your own way?','I could draw this in my sleep.'],
        lamps:['Cover the wick with your hand.','There you are. Mind the flame.','It burns till the oil runs out.']
    };
    const reports={
        low:['Why are you creeping about?', 'I saw someone crouch down.', 'Word is someone was sneaking.'],
        stone:['Careful with those stones!', 'A stone went past me here.', 'They heard stones on the road.'],
        alarm:['What was that shouting?', 'I heard the watch call out.', 'They say the watch was up.'],
        car:['That car again.', 'I saw a car following you.', 'Someone mentioned a tail.'],
        case:['Good catch with that strap.', 'I saw you help with the case.', 'They say you lent a hand.'],
        ripple:['You splashed my shoes!', 'I got soaked on that corner.', 'The road is still slick.'],
        sprint:['Gently! My hands are full.', 'You nearly ran into me.', 'They say you run everywhere.']
    };
    const context=()=>Game.state==='play'&&Game.story&&Game.map?Game:StageInput.ctx();
    const kind=c=>c===Game?'start':c.ch?'voyage':c.alex?'alex':'cairo';
    const player=c=>c===Game?Game.player:c;
    const street=c=>c===Game?c.map?.outdoor:!c.room&&!(c.ch===14&&c.f?.descended);
    const identity=c=>c===Game?c.story:c;
    const chapter=c=>c===Game?1:c.ch||(c.alex?3:2);
    const zone=c=>chapter(c)+(c.ch===13&&c.f?.ch13_bypass?'b':'');
    const slot=(c,area)=>Game.SAVE+'_street_'+area;
    const clock=c=>c===Game?c.story.clock:c.time;
    const profile=c=>player(c).bg+'/'+player(c).name;
    const index=c=>chapter(c)>=4?'road':chapter(c);
    const reportable=k=>Object.prototype.hasOwnProperty.call(reports,k);
    function init(c,fresh=false){
        const tag=profile(c),key=slot(c,index(c));
        const e={key,tag,rows:new Map(),pairs:new Map(),time:0,zone:zone(c),last:{},cool:{},reply:null,scan:0,linger:0,near:null};
        if(!fresh){
            try{
                const d=JSON.parse(localStorage.getItem(key));
                if(d?.tag===tag&&d.version===1&&Number.isFinite(d.clock)&&d.clock<=clock(c)+.01&&Array.isArray(d.rows)){
                    for(const a of d.rows.slice(0,100)){
                        if(!Array.isArray(a)||typeof a[0]!=='string'||!Number.isInteger(a[1]))continue;
                        const r={visits:min(99,max(0,a[1])),seen:-99,away:true};
                        if(reportable(a[2])&&[0,1,2].includes(a[3])&&a[4]>0&&a[4]<=180&&clock(c)-d.clock<150){
                            r.news={what:a[2],hop:a[3],when:-10,until:a[4],told:false};
                        }
                        e.rows.set(a[0],r);
                    }
                    if(typeof PerformanceArt!=='undefined')PerformanceArt.restore(e.pairs,d.pairs);
                }
            }catch(e){/* The game can run without persistent web storage. */}
        }
        records.set(identity(c),e);return e;
    }
    function book(c){
        const b=records.get(identity(c));
        if(!b||b.key!==slot(c,index(c))||b.tag!==profile(c))return init(c);
        return b;
    }
    function save(n){
        const c=context();if(!c||n!==chapter(c))return;
        const b=records.get(identity(c));if(!b||b.key!==slot(c,index(c)))return;
        const rows=[];
        for(const [id,r] of b.rows){
            const q=r.news?.until>b.time?r.news:null;
            if(r.visits||q)rows.push([id,r.visits,q?.what,q?.hop,q?min(180,Math.ceil(q.until-b.time)):0]);
        }
        try{
            // This key is optional, bounded and disposable. Never risk the
            // chapter's save for memory of a greeting.
            const pairs=typeof PerformanceArt!=='undefined'?PerformanceArt.pack(b.pairs):[];
            if(rows.length||pairs.length)localStorage.setItem(b.key,JSON.stringify({version:1,clock:clock(c),tag:b.tag,rows:rows.slice(-100),pairs}));
            else localStorage.removeItem(b.key);
        }catch(e){/* Memory in this session remains available. */}
    }
    const id=(c,p)=>zone(c)+'/'+p.id;
    function row(b,c,p){
        const k=id(c,p);
        if(!b.rows.has(k))b.rows.set(k,{visits:0,away:true,seen:-100});
        return b.rows.get(k);
    }
    function open(c,p,q){
        const x=q.x-p.x,y=q.y-p.y,d=hypot(x,y);
        if(!Number.isFinite(d))return false;
        const count=Math.ceil(d/6);
        for(let i=1;i<count;i++){
            const u=p.x+x*i/count,v=p.y+y*i/count;
            if(c===Game?World.blocked(Game.map,u-1,v-2,2,2):c.ch?Voyage.solid(c,u,v):c.alex?AlexCity.solid(c,u,v):Cairo.solid(c,u,v))return false;
        }
        return true;
    }
    function sees(c,p,q,r,noise=false){
        const x=q.x-p.x,y=q.y-p.y,d=hypot(x,y);
        if(d>r||!open(c,p,q))return false;
        if(noise||d<38)return true;
        return [y,-x,x,-y][p.dir]>=d*.16;
    }
    function hear(b,c,crew,what,origin=player(c)){
        if(!reportable(what)||b.cool[what]>b.time)return;
        const loud=what==='alarm'||what==='stone';
        const reach=loud?115:what==='low'?76:what==='sprint'||what==='ripple'?30:93;
        let first;
        for(const q of crew){
            if(!sees(c,q,origin,reach,loud))continue;
            const who=row(b,c,q);
            who.news={what,hop:0,when:b.time,until:b.time+155,told:false};
            if(!first||distance(origin,q)<distance(origin,first))first=q;
        }
        if(first){
            b.cool[what]=b.time+42;
            if(!b.reply)b.echo={id:id(c,first),text:reports[what][0],until:b.time+3.5};
        }
    }
    const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y);
    function share(b,c,crew){
        for(const p of crew){
            const r=b.rows.get(id(c,p)),n=r?.news;
            if(!n||n.until<=b.time||n.hop>=2||b.time-n.when<6)continue;
            for(const q of crew){
                if(q===p||abs(q.x-p.x)>48||abs(q.y-p.y)>48||distance(p,q)>48)continue;
                if(q.moving&&p.moving||!open(c,p,q))continue;
                const to=row(b,c,q),old=to.news;
                if(old&&old.until>b.time&&(old.what===n.what||old.until>=n.until))continue;
                to.news={what:n.what,hop:n.hop+1,when:b.time,until:n.until,told:false};
                // Two relays at most. Exchanging a rumour never refreshes it.
                if(distance(player(c),q)<120&&!b.reply&&!(b.echo?.until>b.time))
                    b.echo={id:id(c,q),text:reports[n.what][2],until:b.time+3};
            }
        }
    }
    function welcome(b,c,q,r){
        const news=r.news,conditions=Passage.sky(c),lines=subjects[q.job]||['Good day.','There you are again.','Take care out there.'];
        if(news?.until>b.time&&!news.told){
            news.told=true;
            return reports[news.what][news.hop?2:1];
        }
        if(r.visits>0&&r.away)return lines[1];
        if(!r.visits&&typeof PerformanceArt!=='undefined'){
            const introduction=PerformanceArt.introduction(q,b.pairs.get(q.pair));
            if(introduction)return introduction;
        }
        if(r.visits%3===1&&conditions.rain>.45)return 'Room for two under the awning.';
        if(r.visits%3===1&&conditions.sand>.45)return 'Keep your back to the wind.';
        if(q.state==='lunch')return r.visits?'Sit down. You know the place.':'You caught us at lunch.';
        if(q.state==='home')return 'I am off the clock. Tomorrow?';
        if(q.state==='commute')return 'Walk with me. I start soon.';
        return lines[r.visits===0?0:r.visits%2?2:1];
    }
    function greet(b,c,q){
        const r=row(b,c,q);
        if(b.reply?.until>b.time&&b.reply.id===id(c,q)&&b.reply.until-b.time>2.15)return;
        const text=welcome(b,c,q,r);
        r.away=false;r.seen=b.time;r.visits=min(99,r.visits+1);
        b.reply={id:id(c,q),text,role:q.role,until:b.time+4.1};
        b.echo=null;
    }
    const active=(b,slot)=>b&&b[slot]?.until>b.time;
    function addressed(c){
        const b=records.get(identity(c));return !!active(b,'reply');
    }
    function speaks(c,q){
        const b=records.get(identity(c));return !!(active(b,'reply')&&b.reply.id===id(c,q));
    }
    function pair(c,q){
        const b=records.get(identity(c));
        return b?.key===slot(c,index(c))&&b.tag===profile(c)?b.pairs.get(q.pair):null;
    }
    function line(k,c,q){
        const b=records.get(identity(c));
        return active(b,'echo')&&b.echo.id===id(c,q)?b.echo.text:'';
    }
    function update(c,dt,input){
        const b=book(c);
        if(!street(c)||b.zone!==zone(c)){
            b.near=b.echo=b.reply=null;b.linger=0;b.last={};b.zone=zone(c);
            if(!street(c))return;
        }
        const flags=c===Game?c.story.flags:c.f;
        const events={alarm:!!flags?.night_alert,stone:!!flags?.night_throw,case:['lift','rope'].includes(flags?.incident_rail),
            car:!!(c.watch?.spotted&&c.watch?.started)};
        const pending=Object.keys(events).filter(k=>events[k]&&!b.last[k]&&b.last[k]!==undefined);
        b.last=events;
        if(!StageInput.onFoot()){
            if(pending.includes('case')&&c===Game&&Dlg.active)hear(b,c,Neighbors.people('start',c),'case');
            b.near=b.reply=b.echo=null;b.linger=0;return;
        }
        const fade=min(.16,max(0,dt));
        b.time+=fade;b.scan-=fade;
        if(!active(b,'reply'))b.reply=null;
        const me=player(c),crew=Neighbors.people(kind(c),c);
        if(input||pending.length||b.scan<=0){
            b.scan=.24;
            let nearest=null,best=72;
            for(const q of crew){
                const d=distance(me,q),r=b.rows.get(id(c,q));
                if(r&&d>113)r.away=true;
                if(d<best&&open(c,q,me)){best=d;nearest=q;}
            }
            if(nearest&&b.near!==id(c,nearest)){
                const r=b.rows.get(id(c,nearest));
                if(r?.away&&r.visits&&b.time-r.seen>12&&!active(b,'echo')&&!b.reply){
                    b.echo={id:id(c,nearest),text:subjects[nearest.job]?.[1]||'Back again?',until:b.time+3.25};
                    r.seen=b.time;
                }
            }
            b.near=nearest?id(c,nearest):null;
            if(input){
                if(nearest)greet(b,c,nearest);
                else Expeditions.notify('Move closer to a street worker to greet them.');
            }
            if(typeof PerformanceArt!=='undefined')PerformanceArt.meet(b.pairs,crew,q=>b.rows.get(id(c,q))?.visits||0);
            if(!input&&nearest&&!b.reply&&distance(me,nearest)<26&&
                (me.speed===2||c===Game&&Game.keys.run&&me.frame)){
                hear(b,c,crew,Passage.sky(c).wet>.65?'ripple':'sprint');
            }
            for(const event of pending)hear(b,c,crew,event);
            share(b,c,crew);
        }
        if((Game.keys.sneak||c.low)&&b.near){
            b.linger+=fade;
            if(b.linger>=1.1){hear(b,c,crew,'low');b.linger=0;}
        }else b.linger=0;
    }
    function draw(g,k,c,cx,cy){
        if(!street(c)||!StageInput.onFoot())return;
        const b=records.get(identity(c));if(!b||!b.near&&!b.reply)return;
        const talk=active(b,'reply'),target=talk?b.reply.id:b.near;
        const crew=Neighbors.people(k,c),q=crew.find(p=>id(c,p)===target);
        if(!q)return;
        const p=player(c),d=distance(p,q);
        if(d>105||!open(c,p,q))return;
        const door=c===Game&&Game.set.names&&Game.map.doors.some(d=>abs(p.x-d.x-d.w/2)<40&&p.y>d.y&&p.y<d.y+d.h+34);
        if(door&&!talk)return;
        if(!talk&&(!Game.set.names||d>51||crew.some(q=>distance(q,p)<134&&(q.line||typeof PerformanceArt!=='undefined'&&PerformanceArt.banter(c,q)))||active(b,'echo')||c.near||c.watch||c.notice>0||
            (c===Game?Game.target||Game.hintT<3||Game.keys.sneak:c.low||c.speed)))return;
        const w=Game.VW,h=Game.VH,a=pa(g),x=R(q.x-cx),y=R(q.y-cy);
        if(x<8||x>w-8||y<38||y>h-22)return;
        const text=talk?b.reply.text:(StageInput.pad?'LB + X   ':'G   ')+q.role;
        const width=min(w-24,Txt.width(text)+20,282),high=talk?34:17;
        const px=R(p.x-cx),py=R(p.y-cy);
        let l=max(12,min(w-width-12,R(x-width/2)));
        // Replies sit below both pairs of feet, even when the player approaches
        // from the south. Reserve the top objective and bottom controls first.
        const top=60,bottom=h-high-(c===Game||c.notice>0||c.unsaved?56:c.alex?28:36);
        const above=min(y,py)-high-44,below=max(y,py);
        let v=max(top,min(bottom,below+12));
        if(above>=top&&(!talk||v<below+4))v=min(bottom,above);
        else if(v<below+4){
            // A close zoom or the edge of the map can leave no vertical gap.
            // Try the open side, then give the player's silhouette priority.
            const left=min(x,px)-22-width,right=max(x,px)+22;
            if(left>=12||right+width<=w-12){
                l=left>=12?left:right;
                v=max(top,min(bottom,y-32));
            }else if(below+4<=h-high-28)v=below+4;
            else if(py+4<=bottom)v=bottom;
            else v=max(4,py-high-44);
        }
        const edge=talk?'#f8c978':'#94ddce';
        a.r(l+2,v+2,width,high,'#12152271').r(l,v,width,high,'#122336f2').hl(l+1,v,width-2,edge);
        const point=max(l+6,min(x,l+width-6));
        const tail=v+high<y-37;
        if(tail)a.poly([[point-4,v+high],[point+4,v+high],[point,v+high+4]],'#122336');
        if(talk)GizaArrival.label(g,q.role,l+9,v+3,edge,'left',width-15);
        GizaArrival.label(g,text,l+width/2,v+(talk?17:2),talk?'#fff4d9':edge,'center',width-13);
        return {x:l,y:v,w:width+2,h:high+(tail?5:2)};
    }
    const step=Game.update;
    Game.update=function(dt){
        const greet=!!Game.I.greet,old=context();
        const result=step.call(this,dt),c=context();
        if(c&&typeof Neighbors!=='undefined'&&c===old)update(c,dt,greet);
        return result;
    };
    return {draw,line,speaks,addressed,save,pair,fresh:()=>init(Game,true)};
})();
