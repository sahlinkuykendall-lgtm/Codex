// Workshops under the striped awnings. The camera, floor plan and the two
// bench hitboxes are shared by the live room and its photograph.
const LanternArt=(()=>{
    const {sin,cos,PI,round:R,floor:F,abs}=Math;
    const ink='#241c36',wine='#632d41',plum='#412942',gold='#ffba48',cream='#fff0b3',mint='#84ecce',cedar='#a85937',wood='#773a37',tile='#e89651',shade='#25093559',lit='#fffcca52',paper='#ffe391',leaf='#519858',dark='#265452';
    const colors={wheel:['#277682','#14435c'],radio:['#385f9b','#242e55'],loom:['#b43750','#762440'],press:['#247868','#124155'],tea:['#bd4635','#752637'],garden:['#548143','#22494a'],kiln:['#a54a67','#602d55']};
    const cache=new Map();
    function lamp(a,x,y,color=gold){
        a.ell(x,y,8,9,'#ffaf4725').r(x-4,y-5,9,11,ink).r(x-2,y-7,5,2,ink).r(x-3,y-4,7,8,color).r(x-1,y-3,2,6,'#ffffc4').hl(x-4,y+4,9,ink).px(x,y+6,ink);
    }
    function street(g,c,x,y){
        if(!Crossings.open(c))return;
        const a=pa(g);
        Crossings.pairOf(c).rooms.forEach((room,j)=>{
            const p=c.places[room.i],u=p.x-x-83,v=p.y-y+36;
            if(u< -60||u>Game.VW+60||v< -12||v>Game.VH+75)return;
            const done=Crossings.solved(c,j*3+2),[hi,lo]=colors[room.prop];
            a.ell(u,v,34,6,shade).r(u-25,v-33,51,35,ink).r(u-23,v-32,47,33,lo).r(u-15,v-31,31,32,ink);
            for(const sign of [-1,1]){
                const x=u+sign*21;
                a.r(x-2,v-38,5,40,wood).vl(x-1,v-37,37,tile).r(x-3,v-9,7,10,ink).r(x-2,v-8,5,7,hi);
            }
            a.r(u-13,v-3,27,6,hi).hl(u-13,v,27,paper);
            for(let i=0;i<8;i++){
                const b=u-28+7*i;
                a.r(b,v-49,7,14,i%2?cream:hi).r(b,v-36,7,4,i%2?tile:lo).ell(b+3,v-32,3,2,i%2?tile:lo);
            }
            a.hl(u-29,v-50,58,ink).hl(u-28,v-48,56,lit).vl(u,v-35,12,ink);
            lamp(a,u,v-22,done?mint:gold);
            if(DepthFX.level()===2)Atmosphere.streamer(g,u-24,v-49,-1,Game.set.motion?0:c.t,hi);
            DepthFX.awning(g,u,v,done,c);
            if(abs(c.y-(v+y))<55&&abs(c.x-(u+x))<83&&!c.dialog&&Game.set.names){
                const w=Math.min(168,Txt.width(room.name)+20);
                a.r(u-w/2,v-73,w,17,'#102238f3').hl(u-w/2,v-57,w,done?mint:gold);
                VoyageView.label(g,room.name,u,v-70,cream,'center',w-10);
            }
        });
    }
    function plant(a,x,y,k){
        a.ell(x,y,13,4,shade).r(x-7,y-13,14,12,wood).r(x-6,y-12,8,10,cedar).r(x-9,y-14,18,4,tile);
        for(let i=-3;i<=3;i++){
            const u=x+i*4,v=y-21-((k+Math.abs(i)*3)%8);
            a.line(x,y-11,u,v,dark).ell(u,v,4,5,i%2?leaf:dark).hl(u-2,v-3,4,'#b1cc66');
        }
    }
    function rug(a,x,y,w,h,hi,lo){
        a.r(x-4,y+2,w+8,h,shade).r(x,y,w,h,lo).r(x+4,y+3,w-8,h-6,hi);
        for(let j=0;j<w;j+=4)a.r(x+j,y-2,2,3,paper).r(x+j,y+h,2,3,paper);
        for(let j=6;j<w-5;j+=5)a.r(x+j,y+3,2,2,cream).r(x+j,y+h-5,2,2,cream);
        for(let v=y+14;v<y+h-6;v+=16)for(let u=x+16;u<x+w-6;u+=25){
            a.poly([[u-10,v],[u,v-7],[u+10,v],[u,v+7]],lo).poly([[u-6,v],[u,v-4],[u+6,v],[u,v+4]],paper).r(u-2,v-1,4,3,hi);
        }
    }
    function base(c,p,r,night){
        const id=Crossings.code(c)+'/'+r.i+'/'+night;
        if(cache.has(id))return cache.get(id);
        const [b,g]=mk(480,300),a=pa(g),random=rng(id),[hi,lo]=colors[r.prop];
        const oak=r.prop==='radio'||r.prop==='wheel',tone=oak?'#86503c':'#bd7551';
        a.r(0,0,480,300,ink);
        for(let j=0;j<14;j++)for(let i=0;i<22;i++){
            const x=i*24-(j%2)*12,y=93+j*14;
            a.r(x,y,24,14,oak?'#583039':'#944d45').r(x,y,23,13,tone);
            if(random()<.45)a.r(x,y,23,13,random()<.5?'#ffd37829':'#12142b26');
            a.hl(x,y,23,'#ffd98354').hl(x+3,y+3+F(random()*7),F(random()*12),'#ffefbc32');
        }
        const top=r.i%3===0?'#dc8955':r.i%3===1?'#e4ac6a':'#be6851';
        a.r(0,0,480,108,top).r(0,80,480,24,lo).r(0,83,480,16,hi).r(0,102,480,6,ink).r(0,108,480,10,shade);
        for(let x=1;x<480;x+=9)a.r(x,85,7,13,lo).r(x+1,86,5,7,hi).r(x+2,91,3,3,gold);
        for(const x of [15,152,314,452]){
            a.r(x,0,15,111,wood).r(x+2,0,8,109,tile).r(x-4,87,23,19,ink).r(x-3,87,21,15,lo).hl(x-3,90,21,gold);
            a.r(x-10,21,35,8,ink).r(x-8,22,31,4,hi);
        }
        // A continuous landscape behind the three bays.
        g.save();g.beginPath();
        for(const x of [46,180,325]){
            const u=x===180?240:x+55,h=x===180?58:49;
            g.moveTo(u-h,89);g.lineTo(u-h,62);g.quadraticCurveTo(u-h,22,u,16);
            g.quadraticCurveTo(u+h,22,u+h,62);g.lineTo(u+h,89);g.closePath();
        }
        g.lineWidth=8;g.strokeStyle=ink;g.stroke();g.lineWidth=4;g.strokeStyle=cream;g.stroke();g.clip();
        VoyageArt.vista(g,c,0,-22,480,142);
        if(night)a.r(0,0,480,90,'#141940ad');
        for(let u=25;u<477;u+=17)a.r(u,71,4,20,wood).vl(u,72,19,tile);
        a.r(0,71,480,4,ink).hl(0,71,480,tile);g.restore();
        for(const [u,w] of [[101,113],[240,133],[380,113]]){
            a.r(u-w/2,89,w,6,wood).hl(u-w/2,89,w,cream);
            for(const q of [-1,1]){
                const x=u+F(w*.4)*q;
                a.poly([[x-q*28,12],[x+q*11,12],[x+q*11,91],[x-q*7,91],[x+q*1,55]],lo);
                a.line(x-q*22,15,x+q*4,55,hi).r(x-4,54,11,3,paper);
            }
        }
        a.r(0,0,480,13,ink).r(0,3,480,6,wood).hl(0,8,480,tile);
        for(let j=0;j<29;j++)a.r(j*17,10,16,6,j%2?lo:hi).r(j*17,16,16,2,cream);
        for(const u of [47,171,309,432])a.vl(u,12,u===171||u===309?22:31,ink);
        for(const u of [24,455]){
            a.r(u-20,113,35,157,shade);
            for(let j=0;j<4;j++)plant(a,u,132+j*42,j+3);
        }
        rug(a,177,126,126,130,hi,lo);
        const points=Crossings.points(c,p);
        for(const key of ['exhibit','supply']){
            const [u,v]=points[key];
            rug(a,u-53,v-25,106,49,lo,hi);
            a.ell(u,v+10,48,11,shade).r(u-39,v-15,78,31,ink).r(u-37,v+1,74,13,wood)
             .r(u-39,v-21,78,21,cedar).hl(u-38,v-21,76,cream).r(u-38,v-2,76,4,tile);
            for(let j=0;j<3;j++)a.r(u-33+j*23,v+4,20,8,lo).r(u-25+j*23,v+5,5,2,gold);
            for(let j=0;j<4;j++)a.hl(u-37,v-17+4*j,74,'#3f163751');
        }
        for(const sign of [-1,1]){
            const u=sign<0?0:282;
            a.r(u,261,198,39,ink).r(u,263,198,5,tile).r(u,268,198,21,lo).hl(u,266,198,gold);
            for(let j=2;j<198;j+=15)a.r(u+j,270,12,17,hi).hl(u+j,270,12,cream);
        }
        a.r(202,259,76,27,wood);
        for(let j=0;j<4;j++)a.r(202,260+j*6,76,4,tile).hl(203,260+j*6,74,cream);
        if(night)a.r(0,0,480,300,'#170f4287');
        else a.poly([[107,94],[152,94],[257,267],[179,267]],'#ffe47925').poly([[249,94],[283,94],[432,267],[382,267]],'#ffeb7d26');
        if(cache.size>=10)cache.delete(cache.keys().next().value);
        cache.set(id,b);return b;
    }
    function bench(a,r,u,v,t,done){
        const [hi,lo]=colors[r.prop];
        a.ell(u,v-6,30,7,shade);
        if(r.prop==='kiln'){
            a.ell(u,v-29,23,22,ink).ell(u,v-29,21,20,tile).r(u-24,v-29,49,22,wood).r(u-13,v-48,26,6,cedar)
             .ell(u,v-21,14,12,ink).r(u-14,v-21,29,11,ink);
            for(let j=-2;j<=2;j++)a.ell(u+4*j,v-16,3,5+F(3*cos(t*6+j)),j%2?gold:'#ee5928');
        }else if(r.prop==='garden'){
            for(const j of [-1,0,1])plant(a,u+21*j,v-8-abs(j)*3,j+8);
            for(let i=0;i<4;i++)a.px(u-10+i*9,v-25+R(4*cos(i+t)),cream);
        }else if(r.prop==='press'||r.prop==='loom'){
            a.r(u-22,v-45,45,36,ink).r(u-18,v-41,37,29,lo);
            for(let j=0;j<15;j++)a.vl(u-16+j*2,v-39,28,j%3?paper:hi);
            const v1=v-26+R(7*sin(t*3));
            a.r(u-24,v1,49,5,wood).hl(u-22,v1,45,tile).r(u-20,v-14,40,5,hi).r(u-7,v-11,17,2,cream);
            if(r.prop==='press')a.r(u-2,v-54,5,16,ink).r(u-12,v-51,24,3,gold);
        }else if(r.prop==='tea'){
            a.ell(u,v-10,28,7,ink).ell(u,v-12,26,5,gold).ell(u,v-24,12,13,wood).ell(u+13,v-25,8,8,ink).ell(u+13,v-25,5,5,cedar).ell(u,v-24,11,10,tile)
             .poly([[u-8,v-19],[u-19,v-35],[u-10,v-31]],gold).r(u-9,v-36,19,4,ink).r(u-2,v-40,5,5,ink);
            for(let k=0;k<13;k++)a.r(u-17+sin(t*4+k*.4)*2,v-36-k,2,1,'#ffffdea4');
            for(const k of [-1,1])a.r(u+k*19-3,v-18,7,8,cream).r(u+k*19-2,v-16,5,5,wine);
        }else if(r.prop==='radio'){
            a.r(u-28,v-37,56,29,ink).r(u-26,v-35,52,24,wood).r(u-21,v-31,42,9,cream).line(u-18,v-34,u-26,v-55,ink);
            for(let k=0;k<18;k++)a.vl(u-18+k*2,v-31,k%3?3:6,wood);
            a.vl(u+R(15*cos(t*2)),v-31,9,'#cf2233').ell(u+17,v-16,4,4,ink).ell(u+17,v-16,2,2,gold);
            for(let k=0;k<9;k++)a.vl(u-21+3*k,v-20,7,ink);
        }else{
            a.r(u-17,v-32,35,22,wood).ell(u,v-32,21,21,ink).ell(u,v-32,19,19,gold).ell(u,v-32,17,17,lo);
            for(let k=0;k<6;k++)a.line(u,v-32,u+R(17*cos(k*PI/3+t)),v-32+R(17*sin(k*PI/3+t)),tile);
            a.ell(u,v-32,5,5,ink).ell(u,v-32,3,3,cream);
        }
        if(done)a.r(u+20,v-18,10,8,mint).hl(u+22,v-15,6,dark);
    }
    function scene(g,c,p,album=false){
        const j=Crossings.find(c,p),r=Crossings.pairOf(c).rooms[j],night=(c.time%1440<360||c.time%1440>=1100),a=pa(g);
        const s=Game.set.motion?0:c.t,done=k=>!album&&Crossings.solved(c,3*j+k);
        g.drawImage(DepthFX.material(base(c,p,r,night)),0,0);
        if(typeof VoyageCraft!=="undefined")VoyageCraft.workshop(g,c,p,j,s);
        for(const x of [47,171,309,432]){
            const y=x===171||x===309?36:46;
            a.ell(x,y,18,19,'#ffbe4015').ell(x,y,12,13,'#ffd45530');lamp(a,x,y);
        }
        DepthFX.chamber(g,c,p,true);
        const {person:[x,y],exhibit:[u,v],supply:[w,h]}=Crossings.points(c,p);
        const player=()=>{if(!album)VoyageLife.player(g,c,c.x,c.y);};
        const layers=[[y,()=>VoyageLife.actor(g,c,VoyageLife.make(r.host),x,y,album?DIR.down:c.y<y-16?DIR.up:c.x<x-30?DIR.left:c.x>x+30?DIR.right:DIR.down)],
            [v+13,()=>bench(a,r,u,v,done(0)?0:s,done(0))],
            [h+13,()=>{
                a.r(w-29,h-21,36,14,wood).r(w-28,h-25,36,16,cream).r(w-13,h-24,1,14,tile);
                for(let i=0;i<5;i++)a.hl(w-26,h-23+i*3,10,wood).hl(w-9,h-23+i*3,13,cedar);
                a.r(w+13,h-20,10,10,ink).r(w+14,h-22,8,2,mint).line(w+17,h-20,w+25,h-40,ink).line(w+17,h-22,w+29,h-46,paper);
                if(done(1))a.ell(w-4,h-13,4,3,wine).px(w-5,h-14,gold);
            }]];
        if(!album)layers.push([c.y,player]);
        layers.sort((a,b)=>a[0]-b[0]);for(const l of layers)l[1]();
        if(!album){
            if(typeof Glass!=='undefined')Glass.scene(g,'voyage',c,0,0);
            if(typeof Sunlight!=='undefined')Sunlight.scene(g,'voyage',c,0,0);
            if(typeof Atmosphere!=='undefined')Atmosphere.scene(g,'voyage',c,0,0);
            if(typeof LivingWorld!=='undefined')LivingWorld.scene(g,'voyage',c,0,0);
            if(typeof Neighbors!=='undefined')Neighbors.scene(g,'voyage',c,0,0);
            if(typeof StreetMemory!=='undefined')StreetMemory.draw(g,'voyage',c,0,0);
            if(typeof Passage!=='undefined')Passage.scene(g,'voyage',c,0,0);
        }
        if(album||c.dialog||c.show)return;
        for(const [i,xx,yy] of [[0,u,v-73],[1,w,h-61],[2,x,y-59]]){
            const ready=i!==2||done(0)&&done(1),text=r.steps[i].label;
            if(!Game.set.names&&(done(i)||!ready))continue;
            const width=Math.min(135,Txt.width(text)+16);
            a.r(xx-width/2,yy,width,16,'#10223af1').hl(xx-width/2,yy+15,width,done(i)?mint:ready?gold:'#929dbb');
            VoyageView.label(g,text,xx,yy+2,done(i)?mint:ready?cream:'#c1cde2','center',width-7);
        }
        a.r(197,267,86,16,'#10223af5').hl(197,267,86,gold);
        VoyageView.label(g,'▼   Outside',240,269,cream,'center');
    }
    return {street,lamp,room:scene,photo:(g,d,p)=>scene(g,d,p,true)};
})();
