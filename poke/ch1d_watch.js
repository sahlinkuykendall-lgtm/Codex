// A torch can only see what its painted cone can reach. Both use the same
// collision grid as the player, with the nearest wall stopping each ray.
const PortWatch=(()=>{
    let t=0,seen=0,cool=0;
    const start=()=>sflag('c1d_entry')==='fence'?[56*TILE,41*TILE]:[41*TILE,41*TILE];
    function reset(){t=seen=0;cool=1.4;}
    function watching(){
        return Game.map.outdoor&&sflag('c1d_entry')&&!sflag('c1d_watch')&&PortReport.inYard();
    }
    function lights(){
        return [
            [41*TILE,45.5*TILE,Math.PI/2+1.4*Math.sin(t*.64),147,.39],
            [44.25*TILE,53.8*TILE,-.5+1.02*Math.sin(t*.7),134,.38],
            [55.82*TILE,47*TILE,Math.PI/2+1.2*Math.sin(t*.64),164,.34],
            [50.5*TILE,54.6*TILE,Math.PI+.72*Math.sin(t*.63),156,.36]
        ];
    }
    function ray(x,y,a,r){
        const dx=Math.cos(a),dy=Math.sin(a);
        for(let i=3;i<r;i+=4)if(World.blocked(Game.map,x+dx*i,y+dy*i,1,1))return i-2;
        return r;
    }
    function hit([x,y,a,r,half]){
        const dx=Game.player.x-x,dy=Game.player.y-4-y,d=Math.hypot(dx,dy);
        if(d>r)return false;
        const angle=Math.atan2(dy,dx);
        return Math.cos(angle-a)>=Math.cos(half)&&ray(x,y,angle,r)>=d;
    }
    function step(dt){
        if(!watching()||Dlg.active)return;
        t+=dt;cool=Math.max(0,cool-dt);
        const amount=Game.keys.sneak ? .5 : 1,rate=sflag('c1d_entry')==='vest' ? .52 : .82;
        const lit=!cool&&!sflag('c1d_escort')&&lights().some(hit);
        seen=Math.max(0,seen+dt*(lit?amount*rate:-.48));
        if(seen<1)return;
        reset();sflag('c1d_alerts',(sflag('c1d_alerts')||0)+1);
        [Game.player.x,Game.player.y]=start();Game.player.dir=DIR.down;
        startDialogue('c1d_light_alert');
    }
    scene('c1d_light_alert',{
        speaker:'Night shift',
        text:'A whistle. The night crew closes around you and steers you back into the shadows. “When the light moves, you move. Stay behind the steel.”',
        choices:[{text:'Try the crossing again.'},{text:'Walk under cover of the crew.',onSelect:()=>{
            sflag('c1d_escort',true);Toast.show('The crew shields you from the lamps. Find row 14.',5);
        }}]
    });
    function hud(g){
        if(Dlg.active||Mini.cur||Phone.open||WorldMap.open||Menu.open||EndCard.open)return;
        const w=Game.VW,h=Game.VH,a=pa(g),id=Tracker.id;
        const label=(txt,x,y,col,wide,align='left')=>GizaArrival.label(g,txt,x,y,col,align,wide);
        const titles={
            c1d_claire:'Ring Claire   /   P   Contacts',c1d_magdy:'Meet Magdy on the platform',
            c1d_hotel:'Check in at the waterfront hotel',c1d_studio:'Talk to Magdy at his studio',
            c1d_agent:'Get the papers at the agency',c1d_coffee:'Meet Kern at the café',
            c1d_yard:'Meet the night shift at the gate',
            c1d_row:PortReport.inYard()?'Find row 14   /   V   Sneak':'Return to the terminal',
            c1d_crate:sflag('c1d_book')?'Leave the stacks':Game.map.key==='INT_CONTAINER1D'?'Check the thirteenth case':'Go back to row 14',
            c1d_deck:'Find Magdy on the ferry',
            c1d_leave:Game.outdoorPos()[0]>=70*TILE?'Take the ferry back':'Choose a departure at the station'
        };
        const active=Story.s.tasks.find(q=>q.id===id&&!q.done);
        let goal=titles[id]||(active?Txt.wrap(active.text,215)[0]:'Explore Port Said');
        if(Game.map.outdoor&&Game.player.x>=70*TILE&&id!=='c1d_sq_press')goal='Cross back on the free ferry';
        if(Game.map.outdoor&&PortReport.inYard()&&!['c1d_row','c1d_crate'].includes(id))goal='Return through the south gate';
        const title=Game.map.outdoor?(Game.nearPlace()?.name||'PORT SAID'):Game.map.name;
        const width=Math.min(w-12,Math.max(174,Math.min(246,Txt.width(goal)+22)));
        a.r(6,6,width,36,'#081728eb').r(6,6,2,36,'#ffcd77').hl(12,41,width-8,'#4e6b80');
        label(title,14,8,'#8ddad1',width-60);
        label(clockStr(),width,8,'#ffdf99',43,'right');
        label(goal,14,24,'#fff3d8',width-12);
        const help=Game.target?'E   '+Game.target.label:Game.hintT<15?'WASD   Move    E   Talk    P   Phone':'M   Map    P   Story    Esc   Tasks';
        const ww=Math.min(w-138,Txt.width(help)+16);
        if(ww>90){
            a.r(6,h-25,ww,18,'#081728e8').r(6,h-25,2,18,'#7ecec9');
            label(help,13,h-23,'#fff3d8',ww-10);
        }
    }
    function notices(g,dt){
        if(Dlg.active||Phone.open||WorldMap.open||Picture.open||EndCard.open||Game.fade)return;
        const toast=Toast.text&&Toast.t<=Toast.dur;
        if(!toast&&!Notice.lines.length)return;
        // The current task is always visible. Give one receipt or reaction the spare space.
        Notice.lines=Notice.lines.filter(l=>!l.text.startsWith('New task.')&&(!toast||l.text!==Toast.text));
        const line=toast?Toast:Notice.lines[0];
        if(!line)return;
        const maxW=Math.min(225,Game.VW-32),rows=Txt.wrap(line.text,maxW);
        const w=Math.max(...rows.map(r=>Txt.width(r)))+16,h=rows.length*12+8;
        const x=Game.VW-w-6,y=x>255?6:46;
        const time=toast?Toast.dur:Math.min(6,2.3+line.text.length*.052);
        g.save();
        g.globalAlpha=Math.min(1,Math.max(0,(time-line.t)*3));
        pa(g).r(x,y,w,h,'#0c1e2cef').r(x+w-2,y,2,h,toast?'#ffce7d':'#6acac3');
        rows.forEach((r,i)=>Txt.draw(g,r,x+7,y+3+i*12,{col:toast?'#ffdfa1':'#dbede9'}));
        g.restore();
        line.t+=dt;
        if(!toast&&line.t>time)Notice.lines.shift();
    }
    // The inspection and the unlisted case linger until the reader advances.
    function sceneFrame(g){
        if(!Dlg.active)return false;
        const van=['c1d_inspection','c1d_voice'].includes(Story.cur);
        if(!van&&!['c1d_note','c1d_alarm'].includes(Story.cur))return false;
        const w=Game.VW,h=Game.VH;
        const a=pa(g),height=Math.min(180,h-(Dlg.choosing()?126:96),Math.floor((w-18)/1.98));
        if(height<62)return false;
        const width=Math.min(w-18,Math.floor(height*2.18)),x=(w-width)>>1,y=Math.max(7,(h-height-(Dlg.choosing()?120:80))>>1);
        a.r(0,0,w,h,'#040b1dcf').r(x-3,y-3,width+6,height+6,'#07111b').r(x-1,y-1,width+2,height+2,'#eecc90');
        PortFrames.draw(g,van?'van':'crate',x,y,width,height,Game.time);
        if(van&&sflag('c1d_watch')==='hide'){
            const d=Math.round(width*.16);
            for(const u of [x,x+width-d]){
                a.r(u,y,d,height,'#151b28ef').vl(u+4,y,height,'#4e4548').vl(u+d-3,y,height,'#424255');
                for(let j=9;j<height;j+=32)a.r(u+8,y+j,4,3,'#62616a');
            }
        }
        return true;
    }
    function draw(g,cx,cy){
        if(sceneFrame(g))return;
        if(Game.map.outdoor)PortStreet.draw(g,cx,cy);
        if(!Game.map.outdoor||!sflag('c1d_entry')||!PortReport.inYard()||sflag('c1d_crossing'))return;
        const a=pa(g);
        if(watching()&&!sflag('c1d_escort')){
            lights().forEach(([x,y,angle,r,half],j)=>{
                const u=Math.round(x-cx),v=Math.round(y-cy);
                if(u< -r||u>Game.VW+r||v< -r||v>Game.VH+r)return;
                const points=[[u,v]];
                for(let i=-20;i<=20;i++){
                    const alpha=angle+half*i/20,d=ray(x,y,alpha,r);
                    points.push([Math.round(u+d*Math.cos(alpha)),Math.round(v+d*Math.sin(alpha))]);
                }
                a.poly(points,j<2?'#ffdc793f':'#f9f6bb50');
                if(j>=2){
                    const sheet=guard||(guard=personSheet(LOOKS.c1d_gateguard));
                    const fr=sheet.frames[Math.abs(Math.cos(angle))>.7?(Math.cos(angle)>0?DIR.right:DIR.left):(Math.sin(angle)>0?DIR.down:DIR.up)][0];
                    g.drawImage(fr,u-Math.round(fr.width/2),v-fr.height+3);
                }else{
                    // A short lamp arm extends from the carrier into its lane.
                    const end=(j===0?42:44)*TILE-cx;
                    a.r(Math.min(u,end),v-4,Math.abs(end-u)+1,5,'#302638').hl(Math.min(u,end),v-3,Math.abs(end-u),'#f8b63f');
                }
                a.ell(u,v-2,6,5,'#fdef9a45').ell(u,v-2,3,3,'#fff5bd').r(u-1,v-3,3,2,'#ffffff');
            });
            if(seen>0){
                const x=(Game.VW>>1)-42,y=Game.VH-38;
                a.r(x,y,84,21,'#0d152ae8').r(x+4,y+15,76,3,'#463535').r(x+4,y+15,Math.floor(seen*76),3,'#ffbc67');
                Txt.draw(g,'IN THE LIGHT',x+42,y+1,{align:'center',col:'#ffde92'});
            }
        }
        for(let j=0;j<15;j++){
            const x=([28,33,38,48,53][j%5])*TILE-cx,y=(45+4*Math.floor(j/5))*TILE-cy-22;
            if(x< -58||x>Game.VW+58||y< -24||y>Game.VH)continue;
            const tag=j===13?'14   VSSU 417882':String(j+1).padStart(2,'0'),w=Txt.width(tag)+10;
            const nearPlayer=Math.abs(x-(Game.player.x-cx))<w/2+9&&Math.abs(y-(Game.player.y-cy-20))<19;
            const top=nearPlayer?y-22:y;
            a.r(x-(w>>1),top,w,15,'#132033').hl(x-(w>>1),top,w,j===13?'#ecc977':'#8c9caf');
            Txt.draw(g,tag,x,top+1,{align:'center',col:j===13?'#f9dc8d':'#d9e1d4'});
        }
    }
    let guard;
    return {start,reset,step,draw,hud,notices};
})();
