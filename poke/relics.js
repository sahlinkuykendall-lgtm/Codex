// Pocket illustrations. Made from pixels at the inspection scale so lowering
// the loupe reveals the engraving rather than a smoothed copy of the icon.
const Relics=(()=>{
    const {round:R,sin,cos,PI}=Math,cache=new Map();
    const ink='#241a25',wood='#783f29',leather='#ab6130',dark='#5b3129',cream='#ffedb6',paper='#f1cd91',gold='#e3a341',
        glint='#fff3b5',brass='#b27239',jade='#2b988e',teal='#18535e',pale='#8af2d2',blk='#142332';
    function kind(s){
        for(const [type,re] of [
            ['print',/photo|negative|film|print|image|exposure|plate|portrait|picture/i],['camera',/camera|binocular|radio|recorder/i],
            ['journal',/codex|journal|notebook|ledger|book|diary|register|bible/i],['flask',/water|canteen|jar|bottle|tea|oil|glass|vial|flask|ink/i],
            ['key',/key|lock|pick|pin|hook/i],['stone',/fossil|sherd|bone|fragment|stone|clay|tile|limestone|shard|pottery|shell/i],
            ['seal',/medal|compass|coin|watch|disk|disc|bracelet|token|badge|seal|ring|star/i],
            ['paper',/appointment|pass|ticket|copy|letter|paper|card|note|manifest|permit|trace|receipt|report|slip|map|list|telegram|invitation|papyrus|sheet|page|file|certificate|label|transcript/i]
        ])if(re.test(s))return type;
        return 'parcel';
    }
    function plate(name,back=false){
        const key=name+back;if(cache.has(key))return cache.get(key);
        const [sheet,g]=mk(122,122),a=pa(g);
        const n=[...name].reduce((sum,c)=>sum*13%1033+c.charCodeAt(0),0),rand=rng(n||42);
        const type=kind(name),dye=[jade,'#84323a','#276087','#a9642f'][n%4];
        function box(x,y,w,h,c,line=ink){
            a.r(x,y,w,h,line).r(x+1,y+1,w-2,h-2,c).hl(x+2,y+1,w-4,'#ffe3a25b').vl(x+1,y+2,h-3,'#ffecb564').hl(x+2,y+h-2,w-4,'#42233469');
        }
        function ring(x,y,r,c){a.ell(x,y,r,r,ink).ell(x,y,r-2,r-2,c).hl(x-(r>>2),y-r+2,r>>1,glint);}
        function sun(x,y,r){
            for(let i=0;i<12;i++){
                const t=i*PI/6,u=R(r*cos(t)),v=R(r*sin(t));
                a.line(x+u,y+v,x+R(u*.71),y+R(v*.71),gold);
            }
            ring(x,y,R(r*.61),gold);
            a.ell(x,y,R(r*.41),R(r*.41),teal).ell(x-1,y-1,R(r*.23),R(r*.23),jade).r(x-2,y-2,3,2,glint);
        }
        function strokes(x,y,w,h,col){
            for(let j=0;j<h;j++){
                const width=R(w*(j===h-1?.55:.93+.05*rand()));
                for(let k=0;k<width;k+=2){
                    if(rand()<.18)continue;
                    a.hl(x+k,y+j*7,2,col).vl(x+k+1,y+j*7-R(rand()*2),2,col);
                }
            }
        }
        if(type==='seal'){
            for(let i=4;i>=0;i--)ring(61,60+i,44,i?brass:gold);
            ring(61,60,39,back?brass:teal);
            for(let i=0;i<60;i++){
                const t=i*PI/30,u=R(cos(t)*35),v=R(sin(t)*35);
                a.line(61+u,60+v,61+R(u*(i%5?.95:.85)),60+R(v*(i%5?.95:.85)),i%5?cream:gold);
            }
            ring(61,60,29,back?gold:blk);
            if(!back){
                sun(61,60,25);
                if(/watch|compass/i.test(name))a.poly([[61,61],[76,43],[64,63]],'#ff9374').line(61,60,48,58,glint);
            }else{
                for(let i=0;i<3;i++){a.hl(42,48+i*11,38,brass);strokes(46,46+i*11,30,1,wood);}
            }
            box(55,11,13,7,gold);
        }else if(type==='flask'){
            box(49,23,24,25,brass);box(47,10,28,17,wood);
            for(let i=50;i<73;i+=4)a.vl(i,12,12,brass);
            box(44,27,34,8,gold);
            for(let i=0;i<3;i++)a.ell(61,74-i,37-i,39-i,[ink,teal,jade][i]);
            a.ell(58,67,28,32,'#48b6a5').ell(54,66,21,29,'#79c5a1');
            a.poly([[30,48],[42,37],[94,96],[83,107]],wood).line(38,41,92,99,gold);
            box(48,60,24,18,leather,gold);if(!back)sun(60,69,12);
            a.line(36,62,40,51,glint).vl(35,65,10,glint);
        }else if(type==='camera'){
            box(27,33,70,23,wood);box(43,22,34,19,blk);box(50,25,21,12,teal);
            box(11,39,100,63,ink);box(14,42,94,55,leather);
            for(let i=17;i<103;i+=5)a.vl(i,45,50,wood);
            box(12,39,98,10,brass);box(15,94,92,7,gold);box(21,31,16,9,gold);
            if(!back){
                ring(61,70,33,gold);ring(61,70,29,ink);ring(61,70,23,brass);ring(61,70,20,teal);
                a.ell(61,70,13,13,blk).ell(55,62,6,4,pale).r(64,77,4,2,cream);
            }else{box(28,52,65,38,wood);box(41,58,38,25,ink);ring(60,69,10,teal);}
        }else if(type==='key'){
            ring(60,33,23,brass);ring(60,32,21,gold);ring(60,32,13,teal);sun(60,32,11);
            box(54,53,13,57,gold);box(50,53,21,8,brass);box(50,64,21,5,cream);
            box(61,87,22,19,brass);a.r(65,90,14,8,gold).r(69,98,5,8,ink).vl(56,70,35,glint);
            if(back){a.vl(61,71,35,wood).vl(63,71,35,brass);}
        }else if(type==='stone'){
            const shape=[[19,38],[42,16],[76,13],[103,32],[112,57],[99,91],[64,111],[28,99],[12,65]];
            for(let i=3;i>=0;i--)a.poly(shape.map(([x,y])=>[x,y+i]),i===0?'#d99c63':i===3?ink:wood);
            a.line(20,38,42,16,cream).line(43,16,76,13,cream);
            for(let i=0;i<220;i++)a.hl(27+R(rand()*66),32+R(rand()*54),1+R(rand()*2),i%2?'#ae704a':'#eeb57e');
            if(!back&&/fossil|bone|shell/i.test(name)){
                let u=59,v=60;
                for(let j=0;j<225;j++){
                    const t=j*.082,r=j*.15,x=R(59+cos(t)*r),y=R(60+sin(t)*r);
                    a.line(u,v+2,x,y+2,dark).line(u,v,x,y,glint);
                    if(j%6===0)a.line(x,y,R(x+4*cos(t)),R(y+4*sin(t)),wood);
                    u=x;v=y;
                }
            }else if(!back){
                for(let i=0;i<5;i++)a.line(23,39+i,99,62+i,teal).line(25,56+i,95,78+i,teal);
                for(let i=0;i<6;i++)a.ell(31+i*11,50+i*3,3,3,cream);
            }else a.line(42,16,61,61,wood).line(61,61,37,86,wood).line(61,61,98,91,wood);
        }else if(type==='journal'){
            box(25,14,77,98,wood);box(26,12,76,97,paper);
            for(let j=0;j<3;j++)a.hl(34,105+j,65,j%2?cream:brass);
            box(20,9,80,95,back?wood:dye);box(21,10,12,93,dark);
            for(let y=14;y<100;y+=16)box(21,y,13,6,gold);
            for(const x of [35,96])a.vl(x,13,87,gold);
            for(const y of [14,98])a.hl(35,y,62,gold);
            if(!back){sun(65,54,23);a.hl(47,83,36,gold).hl(51,86,28,gold);}
            else box(45,28,42,52,leather);
            a.poly([[71,103],[81,103],[81,117],[76,113],[71,117]],'#ae3032');
        }else if(type==='paper'||type==='print'){
            box(21,11,81,101,cream);box(19,8,81,100,paper);
            if(!back&&type==='print'){
                a.vgrad(24,13,71,77,'#685246','#ffd58c').ell(76,32,8,8,cream);
                for(let i=0;i<2;i++)a.poly([[24+i*29,74],[47+i*20,39+i*10],[79+i*8,74]],dark);
                a.r(24,74,71,16,wood);
                for(let i=0;i<53;i++)a.hl(25+R(rand()*65),75+R(rand()*13),3,brass);
            }else if(back){
                a.line(21,10,59,56,brass).line(59,56,98,10,brass).line(21,105,55,54,brass).line(65,54,98,105,brass);
                ring(60,54,13,'#972f31');a.ell(58,51,6,5,'#b34b35');
            }else{
                a.hl(27,17,65,brass).hl(27,19,65,brass);strokes(28,29,64,6,wood);
                a.hl(30,76,32,brass).hl(30,81,24,brass);
                ring(77,86,13,'#a4322d');a.ell(77,86,9,9,'#c84e35');sun(77,86,8);
            }
        }else{
            box(14,26,94,72,wood);box(14,22,94,70,leather);
            a.r(18,26,85,62,'#bc834c');box(14,46,94,11,wood);box(52,22,14,70,dark);
            if(!back){box(45,40,29,25,cream);sun(60,51,12);}
            for(const u of [17,99])for(const v of [26,82])box(u,v,6,6,gold);
        }
        if(cache.size>52)cache.clear();cache.set(key,sheet);return sheet;
    }
    return {plate,kind};
})();
