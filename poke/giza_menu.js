// The field book. Drawn in the same pixel grid as the game. Title settings
// use the same pages, without reading a player, map or story that may not exist.
const GizaMenu = (() => {
    const { max, min, round, floor, ceil, sin, cos, PI } = Math;
    const ink='#0a0c21', navy='#141b37', slate='#223050', line='#3a4766',
        dusk='#344967', teal='#125960', aqua='#71ddca', gold='#efb656',
        gleam='#ffdf8f', amber='#ae6731', paper='#f9ecc4', cream='#fff7dc',
        muted='#adbfd3', pen='#442939', brown='#855038', red='#ff8c65';
    const compact = () => Game.VW < 349;
    const controls = [
        ['B', 'Field desk and evidence'], ['H', 'Keyboard and controller'], ['L', 'Read dialogue in large type'], ['R', 'Save on foot or switch journeys at title'],
        ['WASD / arrows', 'Walk'], ['Shift', 'Run or walk'], ['Hold V', 'Sneak'], ['F', 'Toss a pebble ahead'], ['Space / Enter / Z', 'Look, talk, select'],
        ['Esc / Tab', 'Pause or go back'], ['X', 'Go back'], ['M', 'Map, then Egypt'],
        ['T', 'Show direction'], ['P', 'Phone'], ['C', 'Take a photo'], ['Q', 'Metal detector'],
        ['Walk to a door', 'Enter or leave'], ['J', 'Giza casebook'], ['K', 'Field kit']
    ];
    const help = {
        textSpeed:'Set how quickly dialogue appears. Press Space to reveal a whole page.',
        time:'Story clock follows events. Moving clock takes 12 minutes per day. Dawn to Night hold the light steady.',
        run:'Run by default. Hold Shift to walk instead.',
        zoom:'Far shows more terrain. Near brings people and details closer.',
        volume:'Adjust footsteps, dialogue ticks and sound effects.',
        music:'Change the volume of the music in camp, indoors and on the title screen.',
        names:'Show the name of a nearby person or object you face.',
        notices:'Show a short message when someone remembers your choice.',
        objective:'Full folds into a bearing as you walk. Press T for details. M still marks your destination.',
        weather:'Local follows the region. Storm brings rain or blowing sand. The Giza story wind always stays on.',
        depth:'Set shadows, surface detail and reflected light. Classic keeps the original scenery.',
        motion:'Reduce camera movement and discovery animations at Giza.',
        controls:'View movement, interaction and exploration keys.'
    };
    function fit(s,w) {
        s=String(s||'');
        if (Txt.width(s)<=w) return s;
        let hi=s.length, lo=0;
        while(lo<hi) {
            const n=ceil((lo+hi)/2);
            if(Txt.width(s.slice(0,n)+'…')>w) hi=n-1;
            else lo=n;
        }
        return lo ? s.slice(0,lo).trimEnd()+'…' : '';
    }
    function write(A,s,x,y,color=paper,align='left',width=Infinity) {
        s=String(s||'');
        if (width!==Infinity) s=fit(s,width);
        Txt.draw(A.g,s,round(x),round(y),{col:color,align});
    }
    function wrap(s,w) {
        const out=[];
        for(let line of Txt.wrap(s,w)) {
            while (line.length>1 && Txt.width(line)>w) {
                let i=1;
                while(i<line.length && Txt.width(line.slice(0,i+1))<=w) i++;
                out.push(line.slice(0,i)); line=line.slice(i);
            }
            out.push(line);
        }
        return out;
    }
    function paragraph(A,s,x,y,w,n,color=paper) {
        const lines=wrap(s,w);
        lines.slice(0,n).forEach((ln,i)=>write(A,i===n-1 && lines.length>n ? ln+'…' : ln,x,y+i*13,color,'left',w));
    }
    function rect(A,x,y,w,h,col) {
        A.hl(x,y,w,col).hl(x,y+h-1,w,col).vl(x,y,h,col).vl(x+w-1,y,h,col);
    }
    function diamond(A,x,y,r,col) {
        for(let i=-r;i<=r;i++) A.hl(x-r+Math.abs(i),y+i,2*(r-Math.abs(i))+1,col);
    }
    function bevel(A,x,y,w,h,edge,face) {
        A.r(x+2,y,w-4,h,edge).r(x,y+2,w,h-4,edge).r(x+1,y+1,w-2,h-2,edge);
        A.r(x+2,y+1,w-4,h-2,face).r(x+1,y+2,w-2,h-4,face);
    }
    function compass(A,x,y,r) {
        A.ell(x,y,r+1,r+1,ink).ell(x,y,r,r,gold).ell(x,y,r-1,r-1,navy);
        const k=r-3;
        for(let i=0;i<8;i++) {
            const a=i*PI/4, u=round(k*cos(a)), v=round(k*sin(a));
            A.px(x+u,y+v,gleam);
        }
        A.poly([[x-2,y-1],[x+round(k*.7),y-k],[x+2,y+1]],red);
        A.poly([[x-2,y-1],[x-round(k*.7),y+k],[x+2,y+1]],paper);
        A.px(x,y,gleam);
    }

    // Icons sit in a 14-pixel square, including a two-tone brass edge.
    function icon(A,id,x,y) {
        const p=(u,v,w,h,c)=>A.r(x+u,y+v,w,h,c);
        switch(id) {
        case 'MAP':
            p(1,2,12,10,paper); p(5,1,4,12,'#cf9657');p(4,2,1,9,gleam);
            A.line(x+2,y+5,x+11,y+8,teal).line(x+10,y+8,x+11,y+6,teal);
            p(8,3,3,3,'#d64e33');p(2,9,2,2,'#64905c'); break;
        case 'FIELD MAPS':
            p(1,3,11,9,paper);p(3,1,10,9,gold);p(4,2,8,7,paper);
            A.line(x+5,y+7,x+9,y+4,teal);diamond(A,x+10,y+5,2,'#ca4932');break;
        case 'TASKS':
            p(2,2,10,11,gold);p(3,3,8,9,cream);p(5,1,4,3,brown);
            for(let i=0;i<=1;i++) A.line(x+4,y+7+i,x+6,y+9+i,teal).line(x+6,y+9+i,x+10,y+5+i,teal);
            break;
        case 'CASEBOOK':
            p(1,6,7,7,paper);p(6,1,7,7,gleam);
            A.line(x+3,y+8,x+10,y+3,red).ell(x+3,y+8,2,2,'#c94e37').ell(x+10,y+3,2,2,'#c94e37');
            p(2,7,1,1,cream);p(9,2,1,1,cream);break;
        case 'JOURNAL':
        case 'SAVE':
            p(2,1,10,12,amber);p(3,1,9,10,id==='SAVE'?'#249989':'#be5537');p(3,11,9,2,paper);
            p(4,1,1,10,gold);p(7,2,4,1,gleam);p(8,10,2,4,'#bb4937');
            if(id==='SAVE') {p(8,3,1,5,cream);diamond(A,x+8,y+7,2,cream);}
            else {p(7,5,4,1,brown);p(7,7,3,1,brown);}
            break;
        case 'BAG':
            p(4,1,6,4,amber);p(5,2,4,3,navy);p(1,5,12,8,'#9d4e36');p(2,4,10,5,'#ef9951');
            p(1,6,1,6,gold);p(2,4,9,1,gleam);p(3,9,8,1,brown);p(6,7,3,4,gold);p(7,8,1,1,ink);
            break;
        case 'SETTINGS':
            for(let i=0;i<8;i++) p(6+round(5*sin(i*PI/4)),6+round(5*cos(i*PI/4)),3,3,muted);
            A.ell(x+7,y+7,5,5,'#d7e2ec').ell(x+7,y+7,3,3,navy).ell(x+7,y+7,1,1,aqua);break;
        case 'TITLE SCREEN':
            A.ell(x+10,y+4,3,3,gold).poly([[x,y+12],[x+6,y+3],[x+14,y+12]],paper);
            A.poly([[x+6,y+3],[x+8,y+12],[x+14,y+12]],amber);p(1,12,13,1,gold);break;
        case 'CLOSE':
            p(6,6,7,3,aqua);A.poly([[x+2,y+7],[x+8,y+1],[x+8,y+13]],aqua);p(11,3,2,5,aqua);break;
        case 'star':
            diamond(A,x+7,y+7,5,gold);diamond(A,x+7,y+7,3,amber);p(6,4,2,4,gleam);break;
        case 'done':
            for(let i=0;i<2;i++) A.line(x+2,y+6+i,x+5,y+9+i,aqua).line(x+5,y+9+i,x+12,y+2+i,aqua);break;
        default: compass(A,x+7,y+7,6);
        }
    }
    function cursor(A,x,y,w,h) {
        bevel(A,x,y,w,h,'#41847d','#16545e');
        A.hl(x+3,y,w-7,'#64b6a5').vl(x+1,y+2,h-4,gold).vl(x+2,y+1,h-2,gleam);
        diamond(A,x+4,y+(h>>1),2,gold);
    }
    function windowed(n,pos,h,spacing) {
        const count=max(1,min(n,floor(h/spacing))), first=max(0,min(n-count,pos-(count>>1)));
        return {first,count};
    }
    function scrollbar(A,x,y,h,pos,n,rows) {
        if(rows>=n) return;
        const thumb=max(5,round(h*rows/n));
        A.vl(x,y,h,line).r(x-1,y+round((h-thumb)*pos/(n-rows)),3,thumb,gold);
    }
    function bar(A,x,y,w,value,c) {
        A.r(x,y,w,5,ink).r(x+1,y+1,w-2,3,'#363552');
        const q=round((w-2)*max(0,min(100,value))/100);
        A.r(x+1,y+1,q,3,c).hl(x+1,y+1,q,'#ffffff55');
        for(let i=1;i<5;i++) A.vl(x+floor(w*i/5),y+1,3,ink);
    }

    // A little layered desert landscape printed behind the player portrait
    // and used as the framing device for the settings illustrations.
    function landscape(A,x,y,w,h,day) {
        if(h<13) return;
        A.vgrad(x,y,w,h,day?'#bc6044':'#182447',day?'#ffde84':'#a96a66');
        const sun=x+round(.73*w),sy=y+round(h*.32),r=round(min(h,w)*.15);
        A.ell(sun,sy,r,r,day?'#ffefb3':'#ffe1ac');
        if(!day) {
            A.ell(sun-2,sy-1,max(1,r-2),max(1,r-1),'#453958');
            for(let i=0;i<14;i++) A.px(x+round(hash2(11,i)*(w-1)),y+round(hash2(22,i)*h*.45),i%3?muted:gleam);
        }
        for(let i=0;i<4;i++) A.hl(x+w*.08+i*w*.12,y+h*.36+i*2,max(3,w*.16),day?'#ffd07d':'#b67473');
        for(const [u,H] of [[.27,.48],[.54,.32],[.76,.22]]) {
            const base=y+h-3,c=x+round(w*u),q=round(min(h*H,w*.24));
            A.poly([[c-q,base],[c,base-q],[c+q,base]],day?'#c67644':'#775468');
            A.poly([[c,base-q],[c+q,base],[c+2,base]],day?'#883f37':'#3a3751');
            for(let i=4;i<q;i+=4) A.hl(c-i+1,base-q+i,i,day?'#dc914b':'#96666b');
        }
        A.poly([[x,y+h-6],[x+w*.51,y+h-3],[x+w,y+h-10],[x+w,y+h],[x,y+h]],day?'#794235':'#24223b');
    }
    function portrait(A,x,y,size) {
        bevel(A,x-3,y-3,size+6,size+6,amber,ink);
        landscape(A,x,y,size,size,Game.hour>6 && Game.hour<18);
        GizaPortraits.draw(A.g,x,y,size,'__player__',false,'neutral',Game.set.motion?0:Game.time);
        rect(A,x-1,y-1,size+2,size+2,gold);
        for(const u of [x-1,x+size]) for(const v of [y-1,y+size]) diamond(A,u,v,2,gleam);
    }
    // A single spread for the Giza pause screen. The main lead gets
    // its own page from the notebook. The clock and money remain visible.
    function fieldPage(A,x,y,w,h,goal,info,nd) {
        const tall=h>=198, p=Game.player, size=tall?54:43, top=size+12;
        const xx=x+size+17, tw=w-size-21;
        A.vgrad(x,y,w,top,'#203553','#233049');
        const right=x+w-1, ground=y+top-2;
        const day=Game.hour>=6 && Game.hour<18;
        const sun=right-19,sky=y+13;
        // Night sky, stars and the steep edge of the plateau on the ID.
        for(let i=0;i<19;i++) {
            const u=right-2-round(hash2(i,9)*w*.27);
            A.px(u,y+3+round(hash2(i,11)*top*.51),'#678498');
        }
        A.ell(sun,sky,6,6,day?'#bb8455':'#cbb18c');
        if(!day)A.ell(sun-3,sky-2,5,5,'#213451');
        for(const [dist,r] of [[42,14],[18,21]]) {
            const u=right-dist;
            A.poly([[u-r,ground],[u,ground-r],[right,ground]],'#121e33')
                .poly([[u-r,ground],[u,ground-r],[u+1,ground]],'#475973');
            for(let i=1;i<r;i+=4)A.hl(u-i,ground-r+i,i,'#5c6880');
        }
        A.hl(x,y,w,line).hl(x,ground+1,w,line);
        portrait(A,x+6,y+6,size);
        write(A,bgOf(p.bg).title(p.name||'—'),xx,y+5,cream,'left',tw-22);
        write(A,Game.placeName().replace(/^THE /,''),xx,y+19,muted,'left',tw-1);
        write(A,money().toLocaleString('en')+' EGP',xx,y+33,gleam,'left',tw-20);
        if(tall)write(A,sflag('injured')?'Injured':'Archaeologist',xx,y+47,sflag('injured')?red:aqua,'left',tw-42);
        const bottom=y+h;
        y+=top+4;
        const half=floor((w-12)/2);
        for(const [i,v,c,k] of [[0,nd.water,'#63c7f5','Water'],[1,nd.food,'#efa34e','Food']]) {
            const u=x+i*(half+12);
            write(A,k,u,y,paper);
            write(A,round(v)+'%',u+half,y,v<=20?red:c,'right');
            bar(A,u,y+14,half,v,v<=20?red:c);
        }
        y+=22;
        if(tall){
            write(A,'Finds '+Game.findCount(),x,y,muted);
            write(A,'Places '+Object.keys(Game.seen).length+'/'+Game.maps.ch1.places.length,x+w,y,muted,'right');
            y+=17;
        }
        const title=wrap(goal.title,w-20), detail=wrap(goal.detail,w-20);
        const lines=title.length+detail.length;
        const room=bottom-y, extra=info?(room>=85?35:19):0;
        const showDetail=room-extra>=28+13*lines;
        const height=min(room-extra,28+13*(showDetail?lines:title.length));
        bevel(A,x,y,w,height,'#d39647','#f0daa4');
        A.hl(x+3,y+2,w-6,'#ffedc0').hl(x+8,y+19,w-16,'#c79359');
        diamond(A,x+11,y+11,4,brown);diamond(A,x+11,y+11,2,gold);
        write(A,'Main goal',x+21,y+5,brown);
        write(A,goal.bearing,x+w-9,y+5,teal,'right',w-92);
        paragraph(A,goal.title,x+10,y+22,w-20,max(1,floor((height-22)/13)),pen);
        if(showDetail)paragraph(A,goal.detail,x+10,y+22+title.length*13,w-20,detail.length,brown);
        y+=height+4;
        if(!info||bottom-y<14)return;
        icon(A,'star',x,y);
        write(A,'Discoveries',x+19,y+1,gleam);
        write(A,info.found+' / '+info.total,x+w,y+1,gold,'right');
        if(bottom-y>=28)paragraph(A,info.hint||'All discoveries logged.',x,y+16,w,floor((bottom-y-15)/13),aqua);
    }
    function stats(A,x,y,w,h) {
        const p=Game.player, bg=bgOf(p.bg), injuries=sflag('injured');
        const nd=needs(), info=area().giza && typeof GizaSecrets!=='undefined' && GizaSecrets.progress();
        const goal=area().giza && GizaObjective.current();
        if(goal && w>=164 && h>=163)return fieldPage(A,x,y,w,h,goal,info,nd);
        const short=h<152, big=h>=172 && w>=207 && (!goal||h>=204);
        const size=min(short?38:big?64:45,max(38,round(w*.29)));
        const b=size+17, tx=x+b, tw=w-b-3;
        portrait(A,x+5,y+6,size);
        write(A,bg.title(p.name||'—'),tx,y+2,cream,'left',tw);
        write(A,Game.placeName().replace(/^THE /,''),tx,y+17,muted,'left',tw);
        write(A,money().toLocaleString('en')+' EGP',tx,y+32,gold,'left',tw);
        if(size>=54) write(A,injuries?'Injured':bg.name.replace(/^THE /,''),tx,y+47,injuries?red:aqua,'left',tw);
        y+=size+13; h-=size+13;
        const half=floor((w-9)/2);
        for(const [i,v,c,k] of [[0,nd.water,'#63c7f5','Water'],[1,nd.food,'#efa34e','Food']]) {
            const X=x+i*(half+9);
            write(A,k,X,y,paper);
            write(A,round(v)+'%',X+half,y,v<=20?red:c,'right');
            bar(A,X,y+15,half,v,v<=20?red:c);
        }
        y+=25; h-=25;
        const finds='Finds '+Game.findCount(), places='Places '+Object.keys(Game.seen).length+'/'+Game.maps.ch1.places.length;
        if(!info || !short && (!goal||h>=92)){
            write(A,finds,x,y,muted);write(A,places,x+w,y,muted,'right');
            y+=17; h-=17;
        }
        if (h<15) return;
        A.hl(x,y,w,line);
        if(goal) {
            icon(A,'TASKS',x,y+4);
            write(A,'Main goal',x+19,y+5,gleam);
            write(A,goal.bearing,x+w,y+5,aqua,'right');
            const lines=wrap(goal.title,w);
            paragraph(A,goal.title,x,y+21,w,max(1,floor((h-19)/13)),cream);
            let used=25+13*lines.length;
            if(h-used>=53){
                write(A,goal.detail,x,y+used-3,muted,'left',w);
                used+=13;
            }
            y+=used;h-=used;
            if (h<18) return;
            A.hl(x,y,w,line);
        }
        if (info) {
            icon(A,'star',x,y+4);
            write(A,'Discoveries',x+19,y+5,gleam);
            write(A,info.found+' / '+info.total,x+w,y+5,gold,'right');
            const hint=info.hint||'All discoveries logged.';
            const used=25+wrap(hint,w).length*13;
            if (h>=34) paragraph(A,hint,x,y+21,w,floor((h-21)/13),aqua);
            if(goal || h-used<34) return;
            y+=used;h-=used;
            A.hl(x,y,w,line);
        }
        {
            const active=Story.s.tasks.find(t=>t.id===Tracker.id);
            icon(A,'TASKS',x,y+4);
            write(A,'Current task',x+19,y+5,gleam);
            if (h>=34) paragraph(A,active?active.text:'No task selected.',x,y+21,w,floor((h-21)/13),muted);
        }
    }
    const labels={'CASEBOOK':'Casebook','MAP':'Map','TASKS':'Tasks','JOURNAL':'Journal','BAG':'Bag','SAVE':'Save game',
        'SETTINGS':'Settings','CLOSE':'Resume','TITLE SCREEN':'Title screen','FIELD MAPS':'Field maps'};
    function main(A,m,x,y,w,h) {
        const menu=m.MAIN, narrow=compact();
        if(narrow && m.profile) {stats(A,x,y,w,h);return;}
        if(!narrow) {
            const side=floor(w*.54);
            stats(A,x,y,side-9,h);
            A.vl(x+side,y,h,line);
            x+=side+9; w-=side+9;
        }
        const counts={TASKS:Story.s.tasks.filter(t=>!t.done).length+(area().giza && GizaObjective.current()?1:0),JOURNAL:Game.journal.length,BAG:Game.bagList().length};
        if(area().giza)counts.CASEBOOK='J';
        const step=min(30,max(16,floor(h/menu.length)));
        const {first,count}=windowed(menu.length,m.sel,h,step);
        if(count<menu.length){scrollbar(A,x+w-1,y,h,first,menu.length,count);w-=5;}
        for(let i=first;i<first+count;i++) {
            const k=menu[i],u=y+floor((h-count*step)/2)+(i-first)*step,on=i===m.sel;
            const Y=u+(step>>1);
            if(on) cursor(A,x,u,w,step-1);
            else if(i>first && i!==m.sel+1 && step>=21) A.hl(x+5,u,w-10,'#2a3854');
            icon(A,k,x+10,Y-7);
            write(A,labels[k],x+31,Y-6,on?cream:paper,'left',w-52);
            if(area().giza && (k==='MAP'||k==='CASEBOOK') && w>=114) {
                bevel(A,x+w-24,Y-7,17,14,on?'#63bbae':line,on?'#103d4b':slate);
                write(A,k==='MAP'?'M':'J',x+w-15,Y-6,on?cream:aqua,'center');
            } else if(k in counts) write(A,String(counts[k]),x+w-9,Y-6,on?gleam:muted,'right');
            else if(on) diamond(A,x+w-11,Y,2,gleam);
        }
    }

    // Settings are also accessible before a new game. A miniature scene
    // previews the current option without needing a world or a saved game.
    let walker;
    function preview(A,x,y,w,h,key,value) {
        bevel(A,x-1,y-1,w+2,h+2,gold,ink);
        const day=key==='time' && value<4 ? value!==3 : Game.hour>6 && Game.hour<18;
        landscape(A,x,y,w,h,key==='depth'?false:day);
        const cx=x+(w>>1), cy=y+(h>>1);
        const time=Game.set.motion ? 0 : Game.time;
        if (key==='volume' || key==='music') {
            for(let i=-5;i<=5;i++){
                const v=min(h-12,round(4+value*(3+sin(i*.84+time*4)*2)));
                A.r(cx+i*6-2,cy-v/2,5,v,navy).r(cx+i*6-1,cy-v/2+1,3,v-2,i%2?aqua:gleam);
            }
        } else if (key==='textSpeed' || key==='notices') {
            const caption=key==='textSpeed'?'The Codex of Giza':value?'Hana remembers.':'Notices off';
            const n=key==='notices'||value===3||Game.set.motion?caption.length:floor(time%4*[6,12,26][value]);
            bevel(A,cx-59,cy-11,118,22,gold,navy);
            write(A,caption.slice(0,n),cx,cy-6,paper,'center',111);
        } else if (key==='controls') {
            for(const [label,u,v] of [['W',0,-1],['A',-1,0],['S',0,0],['D',1,0]]) {
                bevel(A,cx+u*19-8,cy+v*17,17,16,gleam,navy);
                write(A,label,cx+u*19,cy+v*17+2,cream,'center');
            }
        } else if (key==='run' || key==='zoom' || key==='names') {
            if(!walker) walker=personSheet(lookFromChoices(CHOICES_M,'m'));
            const frame=key==='run'?[1,0,2,0][floor(time*(value?10:5))%4]:0;
            const image=walker.frames[key==='run'?DIR.right:DIR.down][frame];
            const size=min(h-4,key==='zoom'?[35,24,50][value]:32);
            A.g.drawImage(image,cx-(size>>1),y+h-size-2,size,size);
            if(key==='names' && value && h>48) {
                bevel(A,cx-22,y+3,44,15,gleam,navy);write(A,'Guide',cx,y+4,cream,'center');
            }
        } else if(key==='objective') {
            if(value!==2) {
                const k=min(w-8,134), X=cx-floor(k/2), Y=cy-(value?9:15);
                bevel(A,X,Y,k,value?18:30,gold,navy);
                diamond(A,X+10,Y+9,4,gold);
                write(A,'Search the tent',X+18,Y+3,paper,'left',k-20);
                if(!value) write(A,'Walk up to enter.',X+9,Y+15,aqua,'left',k-15);
            }
        } else if(key==='depth') {
            const Y=y+h-7, l=value*8;
            A.r(x,Y-1,w,8,'#282240').hl(x,Y-1,w,'#704757');
            for(let i=0;i<14;i++)A.hl(x+floor(w*i/14),Y+2+i%4,3+i%5,'#59465e');
            if(value)A.poly([[cx-3,Y],[cx+4,Y],[cx+l+7,Y+5],[cx+l-5,Y+5]],'#25193888');
            A.r(cx-2,Y-17,4,18,navy).r(cx-6,Y-22,13,13,navy).r(cx-4,Y-20,9,9,gold).r(cx-1,Y-20,3,9,cream);
            A.r(cx-7,Y-23,15,2,navy).r(cx-5,Y-1,10,2,navy);
            A.g.save();A.g.beginPath();A.g.rect(x,y,w,h);A.g.clip();
            DepthFX.awning(A.g,cx,Y+5,false,{time:1260});
            A.g.restore();
        } else if(key==='weather') {
            const wet=value===2||!value&&sin(time*.6)>0;
            if(wet) A.r(x,y,w,h,'#1a274976');
            for(let i=0;i<4;i++) {
                const u=cx-27+i*16,v=y+12+(i%2?5:0);
                A.ell(u,v,18,7,wet?'#556080':'#e5c9a1').ell(u,v-3,12,6,wet?'#747d98':cream);
            }
            if(wet)for(let i=0;i<17;i++){
                const u=cx-34+(i*29)%70,v=y+25+floor((time*40+i*13)%(h-29));
                A.line(u,v,u-2,v+3,'#bce5ef');
            }
        } else if(key==='motion') {
            const dx=value?0:round(5*sin(time*1.9));
            for(const i of [-1,1]) for (const j of [-1,1]) {
                const u=cx+i*30+dx,v=cy+j*13;
                A.hl(u-(i>0?9:0),v,10,cream).vl(u,v-(j>0?7:0),8,cream);
            }
            diamond(A,cx+dx,cy,3,cream);
        } else drawWatch(A.g,cx,cy,min(18,(h>>1)-5));
    }
    function settings(A,m,x,y,w,h) {
        const list=m.SETTINGS, row=list[m.sub], detail=row || {key:'controls',label:'Controls'};
        const split=w>=351, left=split?floor(w*.56):w;
        const cap=h-(split?0:min(45,max(30,round(h*.23))));
        const step=max(15,min(26,floor(cap/(list.length+1))));
        const {count,first}=windowed(list.length+1,m.sub,cap,step);
        const right=x+left-(count<=list.length?7:0);
        const short={textSpeed:'Dialogue',time:'Time',run:'Run',zoom:'Zoom',volume:'Sound',
            music:'Music',names:'Names',notices:'Notices',objective:'Main goal',motion:'Motion',weather:'Weather',depth:'Lighting'};
        for(let i=first;i<first+count;i++){
            const r=list[i], top=y+(i-first)*step, on=i===m.sub, ty=top+(step>>1)-6;
            const v=r?r.opts[Game.setIndex(r.key)||0]:'Open';
            if(on) cursor(A,x,top,right-x,step-1);
            else if(i%2===0) A.r(x+1,top,right-x-2,step-1,'#1b2745');
            const label=r?(left<207?short[r.key]:r.label):'Controls';
            const available=right-x-35-Txt.width(v);
            write(A,label,x+10,ty,on?cream:paper,'left',available);
            write(A,v,right-11,ty,on?gleam:aqua,'right');
            if(on) {
                const u=right-15-Txt.width(v), k=ty+6;
                if(r) A.poly([[u,k-4],[u-4,k],[u,k+4]],gold);
                A.poly([[right-8,k-4],[right-4,k],[right-8,k+4]],gold);
            }
        }
        scrollbar(A,x+left-2,y,cap,first,list.length+1,count);
        const hint=help[detail.key];
        if(split) {
            const X=x+left+18,W=w-left-18;
            A.vl(x+left+8,y,h,line);
            const note=wrap(hint,W), height=min(79,h-50-note.length*13);
            let Y=y;
            if(height>=36) {preview(A,X+1,Y+1,W-2,height,detail.key,row?Game.setIndex(row.key)||0:0);Y+=height+10;}
            write(A,detail.label,X,Y,gleam,'left',W);
            if(row){
                const n=row.opts.length,k=floor((W+3)/n);
                for(let i=0;i<n;i++) A.r(X+i*k,Y+18,k-3,4,i===(Game.setIndex(row.key)||0)?aqua:dusk);
            }
            Y+=row?31:19;
            paragraph(A,hint,X,Y,W,max(1,floor((y+h-Y)/13)),muted);
        } else {
            A.hl(x,y+cap+1,w,line);
            const concise={time:'Story follows events. Moving cycles in 12 minutes.', motion:'Reduce camera moves in Giza.',depth:'Set shadows and reflected light.',weather:'Set local skies, calm or a passing front.',
                textSpeed:'Change dialogue speed.',names:'Show nearby names.',notices:'Show choice notices.',
                volume:'Adjust sound effects.',music:'Adjust the soundtrack.',run:'Hold Shift to reverse this.',zoom:'See more or get closer.',
                objective:'Guide to the next goal at Giza.', controls:'View the keys.'};
            paragraph(A,concise[detail.key],x,y+cap+5,w,max(1,floor((h-cap-3)/13)),muted);
        }
    }
    function keys(A,m,x,y,w,h) {
        const step=min(23,max(16,floor(h/controls.length)));
        const {first,count}=windowed(controls.length,m.control,h,step);
        const rw=w-(count<controls.length?6:0);
        scrollbar(A,x+w-1,y,h,first,controls.length,count);
        for(let i=first;i<first+count;i++){
            const pos=y+(i-first)*step, ty=pos+(step>>1)-6;
            if(i===m.control) cursor(A,x,pos,rw,step-1);
            else if(i%2===0) A.r(x+1,pos,rw-2,step-1,'#1b2745');
            const [command,action]=controls[i], tiny=rw<224;
            const label=tiny?['Arrows','Shift','V','F','Space','Esc','X','M','T','P','C','Q','Door','J','K'][i]:command;
            write(A,label,x+10,ty,gleam);
            write(A,action,x+rw-8,ty,paper,'right',rw-24-Txt.width(label));
        }
    }
    function tracking(id) {
        if (area().giza && !GizaObjective.manual()) return id===GizaObjective.pin;
        return id===Tracker.id;
    }
    function listIcon(page,row) {
        if(page==='tasks') return row[3]?'done':tracking(row[2])?'compass':'TASKS';
        if(page==='journal') return 'JOURNAL';
        if(!row[2]) return 'compass';
        return row[0].startsWith('★')?'star':'BAG';
    }
    function records(A,m,x,y,w,h) {
        const list=m.rows(), page=m.page, task=page==='tasks', bag=page==='bag';
        m.leaves=1;
        if(!list.length) {
            const lines={tasks:'No tasks yet. Talk to people to find your next lead.',
                journal:'Inspect objects and talk to people to fill your journal.',bag:'Your bag is empty.'};
            icon(A,page.toUpperCase(),x+(w>>1)-7,y+10);
            const txt=wrap(lines[page],w-20);
            txt.forEach((ln,i)=>write(A,ln,x+w/2,y+33+i*13,muted,'center',w-14));
            return;
        }
        m.sub=min(m.sub,list.length-1);
        const single=w<295, lw=single?w:floor(.405*w);
        const row=list[m.sub], cap=single?min(66,floor(h*.32)):h;
        const step=min(23,max(16,floor(cap/min(list.length,9))));
        const {first,count}=windowed(list.length,m.sub,cap,step);
        const inner=lw-(count<list.length?7:0);
        for(let i=first;i<first+count;i++) {
            const pos=y+(i-first)*step, yy=pos+(step>>1), r=list[i], on=i===m.sub;
            if(on) cursor(A,x,pos,inner,step-1);
            else if(i%2===0) A.r(x+1,pos,inner-2,step-1,'#1b2745');
            icon(A,listIcon(page,r),x+9,yy-7);
            write(A,r[0].replace(/^★ /,''),x+28,yy-6,on?cream:task&&r[3]?muted:paper,'left',inner-33);
        }
        scrollbar(A,x+lw-2,y,cap,first,list.length,count);
        let X=x+(single?0:lw+8), Y=y+(single?cap+5:0);
        let W=w-(X-x), H=h-(Y-y);
        bevel(A,X,Y,W,H,'#d99247','#eed8a7');
        A.hl(X+3,Y+2,W-6,'#ffefc7').vl(X+2,Y+4,H-9,'#fff3cc');
        A.hl(X+4,Y+H-3,W-8,'#c9a06b').vl(X+W-3,Y+3,H-6,'#cfa56b');
        const active=task && tracking(row[2]);
        const title=task ? row[3]?'Completed':active?'Tracking':'Open task':row[0].replace(/^★ /,'');
        const head=wrap(title,W-24);
        const titleRows=task?1:min(2,head.length);
        for(let i=0;i<titleRows;i++) write(A,head[i],X+10,Y+6+i*12,task&&active?teal:brown,'left',W-20);
        const top=Y+12*titleRows+10, floorY=Y+H-8;
        A.hl(X+8,top,W-16,'#c69157');
        const desc=wrap(row[1]||'No notes yet.',W-20);
        const lines=max(1,floor((floorY-top-3)/13));
        m.leaves=ceil(desc.length/lines); m.leaf=min(m.leaf,m.leaves-1);
        const show=desc.slice(m.leaf*lines,(m.leaf+1)*lines);
        show.forEach((s,i)=>write(A,s,X+10,top+4+13*i,pen,'left',W-19));
        const room=Y+H-(top+4+show.length*13);
        if(bag && m.sub===0 && room>=39) {
            const r=min(31,round((room-12)/2));
            drawWatch(A.g,X+(W>>1),Y+H-(room>>1),r);
        } else if(room>=29 && m.leaf===m.leaves-1) {
            const u=X+(W>>1),v=Y+H-15;
            A.hl(u-26,v,19,'#a76c3e').hl(u+8,v,19,'#a76c3e');
            diamond(A,u,v,4,brown);diamond(A,u,v,2,gold);
        }
    }
    function emblem(A,x,y) {
        for(const s of [-1,1]) {
            for(let i=0;i<4;i++) {
                const d=17-i*3;
                A.line(x+s*4,y-2+i*2,x+s*d,y-5+i*3,i%2?aqua:gold);
                A.line(x+s*4,y-1+i*2,x+s*d,y-4+i*3,i%2?'#287b7c':amber);
            }
        }
        A.ell(x,y,6,6,ink).ell(x,y,5,5,gold).ell(x,y,4,4,'#cc5c33').ell(x-1,y-1,3,3,'#f6993d');
        A.hl(x-2,y-3,3,gleam);
    }
    function header(A,m,x,y,w) {
        const names={main:'Field book',tasks:'Tasks',journal:'Field journal',bag:'Bag',settings:'Settings',controls:'Controls'};
        const title=names[m.page];
        const mark=w>=234;
        const left=x+(mark?48:12);
        if(mark) emblem(A,x+24,y+15);
        write(A,title.toUpperCase(),left,y+9,gleam);
        const side=x+w-13;
        const room=side-left-Txt.width(title.toUpperCase())-9;
        if(m.page==='settings' || m.page==='controls') {
            write(A,m.page==='settings'?'OPTIONS':'KEYBOARD',side,y+9,muted,'right',room);
        } else if(m.page==='main') {
            const t=Game.clockText();
            const time=room<Txt.width(t)+21?t.slice(0,5):t;
            write(A,time,side,y+9,cream,'right',room);
            if(room>Txt.width(time)+19) drawWatch(A.g,side-Txt.width(time)-14,y+16,6);
            if(sflag('injured') && room>Txt.width(time)+90)
                write(A,'Injured',side-Txt.width(time)-35,y+9,red,'right');
        } else {
            const n=m.rows().length;
            write(A,(n?m.sub+1:0)+' / '+n,side,y+9,aqua,'right',room);
            if(m.page==='bag' && room>=126) {
                write(A,clockStr(),side-61,y+9,cream,'right');
                drawWatch(A.g,side-108,y+16,6);
            }
        }
    }
    function footer(A,m,x,y,w) {
        if(m.saved>0) {
            if(m.page==='bag'){
                write(A,m.itemNote,x+w/2,y+1,aqua,'center',w-14);
                return;
            }
            const ok=m.page==='tasks'||!m.failed;
            const note=m.page==='tasks'?'Tracking task':ok?'Game saved':'Could not save';
            icon(A,ok?'done':'CLOSE',x+9,y);
            write(A,note,x+27,y+1,ok?aqua:red);
            if(w>272)write(A,m.page==='tasks'?'T points the way':ok?'Continue from the title':'Storage unavailable',x+w-10,y+1,muted,'right');
            return;
        }
        const narrow=w<285;
        const hints=[];
        if(!narrow) hints.push(['▲▼','Select']);
        if(m.page==='main') {
            if(compact()) hints.push(['◄►',m.profile?'Menu':'Profile']);
            if(w>=240 && !compact()) hints.push(['SPACE','Open']);
            if(w>272)hints.push(['B','Desk']);
        } else if(m.page==='settings') {
            hints.push(m.sub===m.SETTINGS.length?['SPACE','Controls']:['◄►','Change']);
        } else if(m.page!=='controls') {
            const row=m.rows()[m.sub];
            if(m.leaves>1) hints.push(['◄►',String(m.leaf+1)+'/'+m.leaves]);
            if(row && m.page==='tasks' && !row[3]) hints.push([narrow?'Z':'SPACE','Track']);
            if(row && m.page==='bag' && row[2] && ITEM_USE[row[2]]) hints.push([narrow?'Z':'SPACE','Use']);
        }
        hints.push(['ESC',m.page==='main'?'Resume':'Back']);
        const length=([a,b])=>Txt.width(a)+Txt.width(b)+13;
        const total=()=>hints.reduce((n,p)=>n+length(p),0);
        if(hints.length>2 && total()+hints.length*6>w-12) hints[hints.length-1][1]='';
        while(hints.length>2 && total()+hints.length*6>w-12) hints.shift();
        if(total()+8>w-12) hints[hints.length-1][1]='';
        const gap=min(26,max(4,floor((w-22-total())/(hints.length-1||1))));
        let X=x+floor((w-total()-gap*(hints.length-1))/2);
        for(const [k,name] of hints) {
            const kw=Txt.width(k)+8;
            bevel(A,X,y,kw,15,line,slate);
            write(A,k,X+kw/2,y+1,gleam,'center');
            write(A,name,X+kw+5,y+1,muted);
            X+=length([k,name])+gap;
        }
    }
    function book(A,m,W,H) {
        const w=min(488,W-(W>=375?24:10)), h=min(286,H-(H>=238?24:10));
        const x=floor((W-w)/2), y=floor((H-h)/2);
        bevel(A,x+2,y+4,w,h,'#090b1bac','#090b1bac');
        bevel(A,x,y,w,h,ink,amber);
        bevel(A,x+2,y+2,w-4,h-4,gold,navy);
        A.hl(x+5,y+2,w-10,gleam).vl(x+2,y+5,h-10,gleam);
        A.r(x+4,y+4,w-8,23,'#172943').hl(x+4,y+27,w-8,line);
        A.hl(x+5,y+28,w-10,ink).hl(x+5,y+h-28,w-10,line);
        for(const u of [x+3,x+w-4]) for(const v of [y+3,y+h-4]) {
            diamond(A,u,v,3,amber);diamond(A,u,v,2,gleam);A.px(u,v,teal);
        }
        header(A,m,x,y,w);
        const contents=m.page==='main'?main:m.page==='settings'?settings:m.page==='controls'?keys:records;
        contents(A,m,x+11,y+34,w-22,h-67);
        footer(A,m,x,y+h-22,w);
    }
    let small;
    function draw(g,m) {
        if(m.page==='closeup')return GizaCloseups.panel(g);
        if(m.page==='trace')return GizaTrace.draw(g);
        if(m.page==='casebook')return GizaCasebook.draw(g);
        const w=Game.VW,h=Game.VH;
        g.save();
        g.imageSmoothingEnabled=false;
        g.fillStyle='#070c20b5';g.fillRect(0,0,w,h);
        // An unusually small logical viewport can occur on a portrait phone
        // at Near zoom. Keep rows and navigation available at every size.
        if(w<203 || h<207) {
            const W=max(203,w),H=max(207,h);
            if(!small || small[0].width!==W || small[0].height!==H) small=mk(W,H);
            small[1].clearRect(0,0,W,H);
            book(pa(small[1]),m,W,H);
            g.drawImage(small[0],0,0,w,h);
        } else book(pa(g),m,w,h);
        g.restore();
    }
    return {draw,compact,controls};
})();
