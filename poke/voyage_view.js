// The paper atlas is for choosing a destination. The compass gives a bearing,
// never an itinerary through the scenery. The same pixel scale fits every room.
const VoyageView=(()=>{
    const {min,max,abs,round,floor,ceil,cos,sin,hypot}=Math;
    const night='#0a1528',ink='#10253a',gold='#ffcf77',pale='#fff5d8',mint='#84e6cd',blue='#9cbfcb',edge='#426178',red='#ef956d';
    const label=(g,s,x,y,col=pale,align='left',maxW=450)=>GizaArrival.label(g,String(s??''),x,y,col,align,maxW);
    const centre=(g,s,y,col=pale,maxW=432)=>label(g,s,240,y,col,'center',maxW);
    const tm=t=>String(floor(t/60)%24).padStart(2,'0')+':'+String(floor(t)%60).padStart(2,'0');
    const clamp=(a,l,h)=>min(max(a,l),h);
    function plate(a,x,y,w,h,line=edge,inside='#0d1c31f7'){
        a.r(x+2,y+3,w,h,'#080e208a').r(x,y,w,h,line).r(x+1,y+1,w-2,h-2,inside).hl(x+2,y,min(23,w-4),gold);
    }
    function gem(a,x,y,r,col){
        a.poly([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],night).poly([[x,y-r+2],[x+r-2,y],[x,y+r-2],[x-r+2,y]],col);
    }
    function tab(g,a,s,x,y,col,w,street,canMove=true,underline=col){
        const width=min(Txt.width(s)+12,w||206,Game.VW-8);
        x=clamp(round(x-width/2),4,Game.VW-width-4);y=round(y);
        if(street){
            // The objective can grow to two lines. Keep the same margin for
            // both heights so a new objective doesn't make the sign jump.
            const top=60,bottom=street.bottom-17;
            if(bottom<top||y>bottom+18)return;
            const fits=v=>v>=top&&v<=bottom&&!street.blocked.some(r=>
                x<r.x+r.w+3&&x+width+3>r.x&&v<r.y+r.h+3&&v+20>r.y);
            y=clamp(y,top,bottom);
            if(!fits(y)){
                if(!canMove)return;
                // Allow a greeting to take priority without painting over it.
                const other=street.blocked.flatMap(r=>[r.y-20,r.y+r.h+3])
                    .filter(v=>abs(v-y)<=46&&fits(v)).sort((u,v)=>abs(u-y)-abs(v-y));
                if(!other.length)return;
                y=other[0];
            }
            street.blocked.push({x,y,w:width,h:17});
        }
        a.r(x,y,width,17,'#071a30ed').hl(x+4,y+16,width-8,underline);
        label(g,s,x+width/2,y+2,col,'center',width-9);
        return y;
    }
    function outdoors(g,c){
        const a=pa(g),w=Game.VW,h=Game.VH,[px,py]=CairoMotion.camera(c);
        const x=round(clamp(px-w/2,0,4200-w)),y=round(clamp(py-h*.55,0,2240-h));
        VoyageArt.ground(g,c,x,y,w,h);
        if(typeof Passage!=='undefined')Passage.ground(g,c,x,y);
        const target=c.target();
        const seen=c.places.filter(p=>p.x>x-180&&p.x<x+w+180&&p.y>y-30&&p.y<y+h+270).sort((u,v)=>u.y-v.y);
        for(const p of seen){
            g.save();
            if(c.y<p.y-110&&abs(c.x-p.x)<156)g.globalAlpha=.4;
            VoyageArt.building(g,c,p,x,y);
            g.restore();
        }
        VoyageArt.atmosphere(g,c,x,y,w,h);
        DepthFX.road(g,c,x,y,w,h,seen);
        VoyageFinds.show(g,c,x,y);
        const awning=LanternArt.street(g,c,x,y);
        VoyageLife.people(g,c,x,y);
        if(typeof Glass!=='undefined')Glass.scene(g,'voyage',c,x,y);
        if(typeof Sunlight!=='undefined')Sunlight.scene(g,'voyage',c,x,y);
        if(typeof Atmosphere!=='undefined')Atmosphere.scene(g,'voyage',c,x,y);
        if(typeof LivingWorld!=='undefined')LivingWorld.scene(g,'voyage',c,x,y);
        if(typeof Neighbors!=='undefined')Neighbors.scene(g,'voyage',c,x,y);
        const reply=typeof StreetMemory!=='undefined'&&StreetMemory.draw(g,'voyage',c,x,y);
        if(typeof Passage!=='undefined')Passage.scene(g,'voyage',c,x,y);
        const street={bottom:h-(c.unsaved||c.notice>0?53:30),
            blocked:[{x:round(c.x-x)-14,y:round(c.y-y)-36,w:28,h:40}]};
        if(reply)street.blocked.push(reply);
        for(const p of seen){
            const u=p.x-x,v=p.y-y,open=Voyage.canRide(c,p);
            if(u<0||u>=w||v<42||v>h+80)continue;
            let sign;
            if((Game.set.names||target===p)&&v<h+45&&abs(c.y-p.y-14)<175){
                sign=tab(g,a,p.name,u,v-67,!open?red:target===p?gold:pale,180,street);
            }
            // Keep the lock or goal diamond clear of a raised or pinned name.
            const mark=max(sign==null?68:sign+27,v-(open?40:10));
            if((!open||target===p)&&mark+8<street.bottom&&!street.blocked.some(r=>
                u+7>r.x&&u-7<r.x+r.w&&mark+8>r.y&&mark-8<r.y+r.h)){
                if(!open)a.r(u-6,mark-3,12,9,night).r(u-5,mark-2,10,7,red).r(u-3,mark-8,6,5,red).r(u-2,mark-6,4,4,night);
                else gem(a,u,mark+(Game.set.motion?0:round(2*sin(c.t*3))),6,gold);
                street.blocked.push({x:u-7,y:mark-8,w:14,h:16});
            }
            if(p.i%4===0&&v<h-72&&c.ch!==14&&Game.set.names)tab(g,a,'Ride',u,v+78,mint,60,street,false);
        }
        if(awning)tab(g,a,awning.name,awning.x,awning.y,awning.color,168,street,true,awning.edge);
        if(c.ch===14&&c.f.descended){
            const light=g.createRadialGradient(c.x-x,c.y-y,48,c.x-x,c.y-y,270);
            light.addColorStop(0,'#060b1b00');light.addColorStop(1,'#05091a68');
            g.fillStyle=light;g.fillRect(0,0,w,h);
        }
    }
    function interior(g,c,p){
        if(c.inset)return LanternArt.room(g,c,p);
        const a=pa(g),pts=Voyage.points(c),[u,v]=pts.person,who=Voyage.text(p.who,c);
        const mode=VoyageArt.room(g,c,p);
        DepthFX.chamber(g,c,p,false,mode);
        const person=()=>VoyageLife.actor(g,c,VoyageLife.make(who),u,v,c.y<v-8?DIR.up:c.x<u-32?DIR.left:c.x>u+32?DIR.right:DIR.down);
        if(c.y<v)VoyageLife.player(g,c,c.x,c.y);person();
        if(c.y>=v)VoyageLife.player(g,c,c.x,c.y);
        if(typeof Glass!=='undefined')Glass.scene(g,'voyage',c,0,0);
        if(typeof Sunlight!=='undefined')Sunlight.scene(g,'voyage',c,0,0);
        if(typeof Atmosphere!=='undefined')Atmosphere.scene(g,'voyage',c,0,0);
        if(typeof LivingWorld!=='undefined')LivingWorld.scene(g,'voyage',c,0,0);
        if(typeof Neighbors!=='undefined')Neighbors.scene(g,'voyage',c,0,0);
        if(typeof StreetMemory!=='undefined')StreetMemory.draw(g,'voyage',c,0,0);
        if(typeof Passage!=='undefined')Passage.scene(g,'voyage',c,0,0);
        if(c.dialog||c.show)return;
        const target=c.target();
        for(const [field,name] of [['person',who],['exhibit',Voyage.text(p.exhibit,c)],['supply','Water']]){
            const [x,y]=pts[field],leads=field==='supply'?[]:Voyage.leads(c,p,field);
            const lead=target===p&&leads.some(l=>c.pinLead?l.q?.id===c.pinLead:l.main||!l.new);
            if(lead||Game.set.names)tab(g,a,name,x,y-56,lead?gold:field==='supply'?mint:pale,137);
            if(lead)gem(a,x,y-34,5,gold);
            else if(leads.some(l=>l.new))gem(a,x,y-34,4,mint);
        }
        label(g,'▼',240,266,gold,'center');
    }
    function hud(g,c,inside){
        const a=pa(g),w=inside?480:Game.VW,h=inside?300:Game.VH;
        const target=c.target(),now=c.goal(),room=c.place(c.room),p=room||c.places.reduce((u,v)=>hypot(c.x-u.x,c.y-u.y)<hypot(c.x-v.x,c.y-v.y)?u:v);
        const where=c.inset?Crossings.pairOf(c).rooms[Crossings.find(c,p)].name:room?p.name:c.def.districts[p.d];
        let todo=now?.title||(c.booked?'Esc   Continue the journey':c.ending?'Revisit the people you met':'Esc   Travel ledger');
        if(c.pin){
            const lead=Voyage.leads(c,null,null,true).find(t=>Voyage.value(t.step.at,c)===c.pin&&(!c.pinLead||t.q?.id===c.pinLead));
            todo=c.pinLead==='@lantern'?'Look left of '+target.name+' for the striped awning.':lead?Voyage.text(lead.step.goal,c):'Find '+target?.name;
        }
        if(c.inset){
            const j=Crossings.find(c,p),s=Crossings.pairOf(c).rooms[j];
            const need=s.steps.slice(0,2).filter((t,i)=>!Crossings.solved(c,j*3+i));
            todo=need.length?'Inspect '+need.map(t=>t.label).join(' and '):!Crossings.solved(c,j*3+2)?'Speak with '+s.host:'Exit at the bottom of the room.';
        }
        const location=Voyage.roman[c.ch]+'   /   '+where;
        const maxW=min(w-14,268),rows=Txt.wrap(todo,maxW-19),line1=location+'    '+tm(c.time);
        const width=min(maxW,max(170,Txt.width(line1)+19,...rows.map(s=>Txt.width(s)+19)));
        const boxH=24+13*min(rows.length,2);
        a.r(6,6,width,boxH,'#08162def').r(6,6,2,boxH,gold).hl(8,5,width-2,edge);
        label(g,location,15,10,mint,'left',width-60);label(g,tm(c.time),width-2,10,gold,'right',40);
        label(g,rows[0],15,25,pale,'left',width-15);
        if(rows.length>1)label(g,rows.slice(1).join(' '),15,38,pale,'left',width-15);
        if(target&&!room){
            const dx=target.x-c.x,dy=target.y+20-c.y,d=hypot(dx,dy),u=w-32,v=31;
            if(w>width+71){
                a.ell(u,v,24,24,night).ell(u,v,21,21,edge).ell(u,v,20,20,ink);
                for(let i=0;i<16;i++)a.ell(u+round(17*cos(i*Math.PI/8)),v+round(17*sin(i*Math.PI/8)),i%4?0:1,i%4?0:1,i%4?blue:pale);
                if(d>38){
                    const x=dx/d,y=dy/d;
                    a.poly([[u+x*15,v+y*15],[u-x*8+y*7,v-y*8-x*7],[u-x*3,v-y*3],[u-x*8-y*7,v-y*8+x*7]],gold);
                }else gem(a,u,v,7,mint);
            }
            const name=target.name+'    '+(d<42?'Here':ceil(d/12)+' m');
            const bw=min(w*.49,Txt.width(name)+15);
            a.r(w-bw-6,h-26,bw,19,'#0b1830f2');
            label(g,name,w-13,h-23,gold,'right',bw-11);
        }
        const near=c.near,help=near?'E   '+near.name+(near.kind==='exhibit'?'     B   Loupe':''):room?'J   Journal    M   Map    B   Desk':'M   Map & ride    J   Journal    B   Desk';
        const ww=min(room?w-15:w*.46,Txt.width(help)+18);
        a.r(6,h-26,ww,19,'#07192dee').r(6,h-26,2,19,mint);
        label(g,help,14,h-23,near?mint:pale,'left',ww-13);
        if(c.unsaved||c.notice>0){
            const msg=c.unsaved?'Storage full. Keep the game open.':c.message;
            tab(g,a,msg,w>>1,h-49,c.unsaved?red:mint,w-14);
        }
    }
    function talk(g,c){
        const a=pa(g),d=c.dialog,lines=d.pages[d.page],last=d.page===d.pages.length-1;
        const options=last&&Array.isArray(d.next)?d.next:null;
        const n=options?.length||0,start=clamp(d.sel-1,0,max(0,n-4));
        const h=max(77,48+lines.length*14)+min(4,n)*25;
        const y=293-h;
        GizaPortraits.inset(g,c,13,y-3,462);
        plate(a,9,y,462,h,'#79929a','#0b1e33fa');
        a.r(10,y+1,460,20,'#17384c');
        label(g,d.who,22,y+4,gold,'left',267);
        const topic=d.opts.title||'';
        label(g,topic,457,y+4,mint,'right',167);
        lines.forEach((s,i)=>label(g,s,24,y+26+i*14,pale,'left',431));
        if(options)for(let j=start;j<min(n,start+4);j++){
            const v=y+h-min(n,4)*25-18+(j-start)*25,active=j===d.sel;
            a.r(20,v,438,22,active?'#205365':'#132d45');
            if(active){a.r(20,v,2,22,gold);gem(a,31,v+11,5,gold);}
            label(g,options[j][0],active?42:32,v+5,active?pale:blue,'left',active?407:416);
        }
        const help=options?'↑ ↓   Choose     E   Confirm':last?'E   Continue':'E   Next page';
        label(g,(d.page>0?'←   Back     ':'')+help,22,277,mint,'left',283);
        label(g,n>4?(d.sel+1)+' / '+n:(d.page+1)+' / '+d.pages.length,458,277,blue,'right');
        if(!d.opts.mandatory)label(g,'Esc   Leave',395,277,blue,'right',86);
    }
    function opening(g,c){Director.opening(g,c);}
    function atlas(g,c){
        const a=pa(g),sel=c.places[c.sel],u=17,v=39,w=446,h=155;
        VoyageArt.map(g,c,u,v,w,h);
        for(const p of c.places){
            const x=u+round(w*p.x/4200),y=v+round(h*p.y/2240),selected=p===sel;
            const done=c.local.seen.includes(p.id),open=Voyage.canRide(c,p),target=c.target()===p;
            if(selected)a.ell(x,y,11,11,gold);
            a.ell(x,y,selected?9:7,selected?9:7,selected?night:ink);
            const col=!open?red:target?gold:done?mint:pale;
            label(g,p.i+1,x,y-6,col,'center',14);
            if(target)gem(a,x,y-14,5,gold);
            if(Crossings.info(c,p))LanternArt.lamp(a,x+13,y-3);
        }
        const pos=c.place(c.room)||c;
        gem(a,u+round(w*pos.x/4200)-7,v+round(h*pos.y/2240)+7,6,mint);
        label(g, (sel.i+1)+'   '+sel.name,18,204,gold,'left',270);
        label(g,c.def.districts[sel.d],460,204,mint,'right',154);
        const open=Voyage.canRide(c,sel);
        label(g,open?(c.local.seen.includes(sel.id)?'Visited':'Unvisited')+'   /   '+Voyage.text(sel.who,c):'Closed   /   '+Voyage.text(sel.locked||'No access at this time.',c),18,223,open?blue:red,'left',440);
        const lane=Crossings.info(c,sel);
        if(lane)label(g,'Lantern   /   '+lane,18,239,gold,'left',430);
        else if(Crossings.open(c))label(g,'Lanterns mark side doors to the left of the entrance.',18,239,blue,'left',440);
        const m=c.target();
        if(m)label(g,'◆   '+m.name+'      /      '+(c.pin?'Pinned address':'Current lead'),18,255,pale,'left',430);
        label(g,c.show==='ride'?'Arrows   Select       E   Travel       Esc   Close':'Arrows   Select     E   Pin     C   Travel     T   Main     M   Close',18,278,mint,'left',444);
    }
    function panel(g,c){
        const a=pa(g),k=c.show;
        const name={pause:'Field desk',map:'Region map',ride:'Local transport',ledger:'Travel ledger',skills:'Skills',bag:'Field bag',journal:'Casebook',album:'Field album',settings:'Settings',history:'Past journeys'}[k];
        a.r(0,0,480,300,night).r(0,0,480,32,'#12334b').hl(0,32,480,gold);
        label(g,name,17,10,gold);label(g,Voyage.roman[c.ch]+'   /   '+c.def.title,462,10,pale,'right',270);
        if(k==='map'||k==='ride')return atlas(g,c);
        const rows=Voyage.rows(c),reading=['journal','album'].includes(k),aside=reading||k==='pause',x=aside?204:462;
        const first=clamp(c.sel-5,0,max(rows.length-10,0));
        if(!rows.length)centre(g,k==='album'?'Press C on foot to make your first field photograph.':'No entries yet.',147,blue);
        rows.slice(first,first+10).forEach(([name,desc],j)=>{
            const v=43+j*22,on=first+j===c.sel,u=aside?14:21;
            a.r(u,v,x-u,20,on?'#21546a':'#13273e');
            if(on)a.r(u,v,2,20,gold);
            label(g,name,u+8,v+4,on?pale:blue,'left',reading?x-u-16:aside?x-u-29:263);
            if(!reading&&desc)label(g,desc,x-7,v+4,mint,'right',aside?19:145);
        });
        if(rows.length>10)a.r(x+2,43,2,218,edge).r(x+2,43+floor(218*first/rows.length),2,floor(2180/rows.length),gold);
        if(k==='pause'){
            VoyageArt.vista(g,c,217,43,249,80);
            label(g,c.name+'    /    '+c.bg,219,130,gold,'left',239);
            label(g,tm(c.time)+'   ·   '+c.money.toLocaleString('en')+' EGP',220,149,pale,'left',234);
            const desc=c.goal()?.title||c.def.subtitle;
            Txt.wrap(desc,234).slice(0,3).forEach((s,i)=>label(g,s,219,175+i*13,mint));
            label(g,c.local.seen.length+' / 16 places   ·   '+Object.keys(c.local.finds).length+' / 4 finds',219,226,blue,'left',234);
            label(g,c.unsaved?'Storage unavailable':'Saved after each decision',219,246,c.unsaved?red:blue,'left',232);
        }else if(reading&&rows.length){
            const [title,desc,ref]=rows[c.sel],photo=k==='album';
            label(g,title,220,47,gold,'left',240);
            if(photo){
                const d={ch:ref.ch,t:0,time:ref.time,def:Voyage.definition(c,ref.ch),f:c.f};
                d.places=d.def.places.map(([id,name,kind],i)=>{const [x,y]=VoyageArt.layout(d.ch,i);return {id,name,kind,i,x,y};});
                const p=d.places[ref.i];d.room=p.id;
                g.save();g.beginPath();g.rect(218,71,246,116);g.clip();g.translate(218,71);
                if(ref.inside){g.scale(.52,.52);if(ref.lane)LanternArt.photo(g,d,p,ref);else VoyageArt.room(g,d,p);}
                else {VoyageArt.vista(g,d,0,0,246,116);g.scale(.7,.7);VoyageArt.building(g,d,p,p.x-176,p.y-158);}
                g.restore();
            }
            const body=Txt.wrap(desc,233),page=photo?4:12;
            c.pages=max(1,ceil(body.length/page));
            body.slice(page*c.page,page*(c.page+1)).forEach((s,i)=>label(g,s,221,(photo?194:74)+i*14,pale,'left',236));
            if(c.pages>1)label(g,(c.page+1)+' / '+c.pages,458,248,mint,'right');
            if(!photo&&ref)label(g,'E    Pin address',220,249,mint);
        }
        a.hl(16,268,448,edge);
        label(g,reading?'↑ ↓  Browse    ← →  Page    Esc  Close':'↑ ↓  Select     E  Confirm     Esc  Close',17,278,mint,'left',378);
        if(rows.length)label(g,(c.sel+1)+' / '+rows.length,463,278,blue,'right');
    }
    function ride(g,c){Director.ride(g,c);}
    function draw(g,c){
        const W=Game.VW,H=Game.VH,a=pa(g);
        g.save();g.imageSmoothingEnabled=false;a.r(0,0,W,H,night);
        if(!c.room&&!c.banner&&!c.credits&&!c.show&&!c.game&&!c.ride){
            outdoors(g,c);if(!c.dialog)hud(g,c,false);
        }
        const s=min(W/480,H/300),x=round((W-480*s)/2),y=round((H-300*s)/2);
        g.translate(x,y);g.scale(s,s);
        if(c.banner)opening(g,c);
        else if(c.credits)VoyageEnding.draw(g,c);
        else if(c.game)VoyageGames.view(g,c);
        else if(c.show)panel(g,c);
        else if(c.ride)ride(g,c);
        else if(c.room){
            interior(g,c,c.place(c.room));if(!c.dialog)hud(g,c,true);
        }
        if(c.dialog)talk(g,c);
        if(c.shade>0&&!Game.set.motion&&!c.dialog){g.globalAlpha=min(1,c.shade*4);a.r(0,0,480,300,night);}
        g.restore();
    }
    return {draw,tm,plate,gem,label,centre};
})();
