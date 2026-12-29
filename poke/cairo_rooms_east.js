// Cairo • Rooms along the river and the old streets. The illustrated wall
// occupies the first 104 pixels. Only the two worktables take floor space.
const CairoRoomsEast=(()=>{
    const {sin,cos,round,floor,PI,abs}=Math;
    const ink='#1e1e35',shadow='#24133255',aubergine='#392438',oak='#794034',
        cedar='#ac6041',copper='#db8e4e',brass='#f6bd62',lemon='#ffe894',cream='#fff2d3',
        damask='#972f46',coral='#ee6b57',sea='#257281',night='#223657',mint='#78d8b8',sky='#94e8ee';
    // Plaster, tile glaze, material of the floor and mat.
    const places={
        sails:['#ca8e52',sea,0,1],nets:['#276a70','#af4835',0,0],
        kitchen:['#ce8051','#256456',1,0],ferry:['#c59c70','#9a3547',2,2],
        oars:['#bd8b5e','#315872',0,0],birds:['#71704b','#a84e39',0,3],
        lens:['#44777c','#86394a',2,0],records:['#953b49','#415178',0,3],
        lawcopy:['#718478','#594865',0,1],sweets:['#efa679','#358678',1,2],
        film:['#5b2d40','#702d38',3,0],atlas:['#6e8a8f','#995338',0,2],
        brass:['#753349','#0f636a',2,1],spice:['#c26538','#912c44',0,3],
        textile:['#b36059','#59355c',2,1],perfume:['#77466a','#287f84',1,3],
        inlay:['#c48153','#384d61',0,2],coffee:['#956042','#723045',2,3],
        bindery:['#785244','#26615c',0,1],glass:['#61445d','#374c7b',3,0],
        candles:['#633747','#8c3844',2,3],mosaic:['#d0945e','#1a7771',1,2],
        music:['#795d66','#924041',0,1],paper:['#548882','#45668a',1,0]
    };
    function gem(a,x,y,w,h,c){
        a.poly([[x-w,y],[x,y-h],[x+w,y],[x,y+h]],c);
    }
    function rim(a,x,y,w,h,col,trim=copper){
        a.r(x+3,y+4,w,h,shadow).r(x,y,w,h,ink).r(x+1,y+1,w-2,h-2,oak)
         .hl(x+1,y+1,w-2,trim).vl(x+1,y+1,h-2,trim)
         .r(x+3,y+3,w-6,h-6,col).hl(x+3,y+h-3,w-6,trim);
    }
    function halo(a,x,y,r,col){
        for(const d of [1,.68,.4])a.ell(x,y,round(d*r),round(d*r),col+'16');
    }
    function wood(a,x,y,w,h){
        a.r(x,y,w,h,ink).r(x+1,y+1,w-2,h-2,oak).hl(x+1,y+1,w-2,copper)
         .vl(x+1,y+1,h-2,cedar).hl(x+1,y+h-2,w-2,aubergine);
    }
    function paper(a,x,y,w,h){
        a.r(x+1,y+2,w,h,aubergine).r(x,y,w,h,'#cb8650').r(x,y,w-1,h-1,cream);
        for(let i=3;i<h-3;i+=3)a.hl(x+2,y+i,w-5-i%4,'#997266');
        a.r(x+w-6,y+h-5,3,3,damask);
    }
    function ornament(a,x,y,k,col){
        for(const dx of [-1,1]){
            gem(a,x+dx*k,y,k,round(k*.48),col);
            gem(a,x,y+dx*k,round(k*.48),k,col);
        }
        gem(a,x,y,k,k,brass);gem(a,x,y,k-2,k-2,ink);gem(a,x,y,2,2,cream);
    }
    function paving(a,R,id,glaze,floorType,mat){
        const color=['#b27951','#cfa372','#a7866e','#635064'][floorType];
        const h=floorType?24:15,w=floorType?42:79;
        a.r(0,98,480,202,shade(color,-.18));
        for(let j=0;j<12;j++)for(let i=-1;i<12;i++){
            const u=i*w+(j%2&&!floorType?w>>1:0),v=98+j*h;
            a.r(u,v,w-1,h-1,shade(color,R()*.08-.04)).hl(u,v,w-1,'#fff1bf24');
            if(!floorType)a.hl(u+6+R()*19,v+3+R()*9,25+R()*18,'#60274125');
            else if(floorType===1)gem(a,u,v,4,3,glaze);
        }
        a.r(0,100,480,10,shadow).r(0,100,480,4,shadow);
        for(const x of [0,441]){
            a.r(x,105,39,164,shadow);
            for(let i=0;i<8;i++)gem(a,x===0?26:454,114+i*20,5,3,copper);
        }
        if(mat===1){
            a.r(163,128,154,129,shadow);
            for(let i=161;i<=311;i+=4)a.vl(i,120,136,brass);
            for(const [n,k] of [[0,ink],[1,glaze],[4,'#d49057'],[6,glaze],[9,shade(glaze,-.24)],[12,glaze]])a.r(160+n,124+n,153-n*2,127-n*2,k);
            for(let x=177;x<=297;x+=20)for(const y of [130,244])gem(a,x,y,6,3,brass);
            for(const [r,col] of [[45,shade(glaze,-.22)],[41,copper],[38,glaze],[34,shade(glaze,-.22)]])gem(a,236,188,r,round(.83*r),col);
            ornament(a,236,188,13,copper);
        }else if(mat){
            const x=240,y=190;
            for(const [r,col] of [[71,shadow],[69,glaze],[66,copper],[63,glaze],[52,brass],[50,shade(glaze,-.13)]])
                a.ell(x,y,r,round(r*.65),col);
            for(let j=0;j<20;j++){
                const t=j*PI/10;
                gem(a,x+cos(t)*58,y+sin(t)*37,4,2,brass);
            }
            if(mat===2){
                for(let j=0;j<8;j++){
                    const t=j*PI/4,u=j%2?30:44;
                    a.poly([[x,y],[x+12*cos(t-.6),y+8*sin(t-.6)],[x+u*cos(t),y+u*.66*sin(t)]],copper)
                     .poly([[x,y],[x+12*cos(t+.6),y+8*sin(t+.6)],[x+u*cos(t),y+u*.66*sin(t)]],lemon);
                }
                a.ell(x,y,6,4,ink).ell(x,y,4,2,brass);
            }else ornament(a,x,y,17,copper);
        }
        if(id==='glass'||id==='music'){
            for(let i=0;i<4;i++)for(let k=0;k<3;k++){
                const x=84+i*100+k*11,y=112+i%2*9;
                a.poly([[x,y],[x+11,y],[x-12,y+68],[x-28,y+68]],['#ff9e7561','#7eecf270','#e7acff59'][k]);
            }
        }
    }
    function shelving(a,x,y,w,h,layers,render){
        rim(a,x,y,w,h,aubergine);
        const d=floor((h-6)/layers);
        for(let j=0;j<layers;j++){
            const v=y+3+(j+1)*d;
            a.r(x+4,v-d+4,w-8,d-5,shade(oak,-.49));
            render(j,x+4,v-3,w-8);
            wood(a,x-1,v-2,w+2,5);
        }
    }
    function bottle(a,x,y,h,r,color){
        const z=y-h;
        a.ell(x+2,y,r+2,2,shadow).r(x-2,z,5,8,ink).r(x-1,z+1,3,7,color)
         .ell(x,z+8,r,5,ink).r(x-r,z+9,2*r+1,h-9,ink)
         .ell(x,z+8,r-1,4,color).r(x-r+1,z+8,2*r-1,h-9,color)
         .vl(x-r+2,z+8,h-11,cream).hl(x-r+1,y-2,r+1,brass)
         .hl(x-3,z+2,7,brass).hl(x-2,z,5,lemon);
        if(h>=17)a.r(x-r+2,y-8,2*r-3,4,lemon).px(x,y-6,damask);
    }
    function books(a,x,y,n,R){
        for(let i=0;i<n;i++){
            const ht=12+floor(R()*8),col=[sea,'#c26536',damask,'#516173',oak][floor(R()*5)];
            a.r(x,y-ht,6,ht,ink).r(x+1,y-ht+1,5,ht-1,col)
             .hl(x+1,y-ht+3,5,copper).hl(x+1,y-4,5,copper).vl(x+1,y-ht+1,ht-2,'#ffe6944a');
            x+=6;
        }
    }
    function plant(a,x,y,R,jar){
        a.ell(x+3,y,13,4,shadow).r(x-7,y-15,15,15,ink).r(x-6,y-14,12,13,jar)
         .hl(x-7,y-6,14,copper).r(x-10,y-17,21,5,ink).r(x-9,y-16,19,3,copper);
        for(let j=0;j<15;j++){
            const q=(j-7)*.2,s=9+R()*16,u=x+sin(q)*s,v=y-15-cos(q)*s;
            a.poly([[x,y-14],[u-4,v+4],[u,v-5],[u+4,v+3]],['#134045','#23675f','#418458'][j%3]).line(x,y-15,u,v,'#80b96e');
            if(j%4===0)a.ell(u,v,2,2,coral).px(u,v-1,lemon);
        }
    }
    function boat(a,x,y,dir,scale,col){
        const pt=(u,v)=>[x+u*scale*dir,y+v*scale];
        a.poly([pt(-21,-5),pt(24,-6),pt(14,0),pt(-14,0)],ink)
         .line(...pt(-16,-3),...pt(17,-4),col)
         .line(...pt(-14,-10),...pt(15,-44),ink).line(...pt(0,-6),...pt(0,-27),oak)
         .poly([pt(-12,-11),pt(15,-43),pt(9,-9)],col)
         .poly([pt(8,-10),pt(15,-43),pt(10,-9)],copper);
    }
    function water(a,night,R){
        a.vgrad(6,4,468,64,night?'#29295a':'#3d95b3',night?'#d6726b':'#ffce88');
        a.ell(299,28,12,12,night?cream:lemon);
        for(let i=14;i<456;i+=12){
            const h=9+floor(R()*18),col=night?'#312e50':'#a76359';
            a.r(i,66-h,13,h,col).hl(i,66-h,12,night?'#705175':brass);
            for(let j=1;j<h-6;j+=6)a.r(i+4,68-h+j,3,3,night?brass:oak);
        }
        for(const x of [65,154,392]){
            a.ell(x,49,12,12,night?'#2e345b':sea).r(x-13,49,27,18,night?'#2e345b':sea)
             .r(x-19,24,5,43,aubergine).r(x-20,22,7,3,copper).vl(x-17,12,10,ink);
        }
        a.vgrad(8,66,464,34,night?'#323665':sea,night?'#37577a':'#46939a');
        for(let i=0;i<80;i++)a.hl(10+floor(R()*448),67+floor(R()*28),3+floor(R()*10),cream+'53');
        for(const x of [32,179,342,441])wood(a,x,0,8,100);
        wood(a,18,91,443,10);
    }
    function coil(a,x,y,r){
        for(let j=0;j<r;j+=3)a.ell(x,y,r-j,r-j,oak).ell(x,y,r-j-1,r-j-1,brass);
        a.ell(x,y,round(r*.35),round(r*.35),ink).hl(x-2,y-r+2,5,cream);
    }
    function fish(a,x,y,col){
        a.poly([[x-9,y],[x-16,y-5],[x-16,y+6]],ink).poly([[x-11,y],[x-15,y-3],[x-15,y+4]],coral)
         .ell(x,y,11,5,ink).ell(x,y,10,4,col).hl(x-6,y+2,12,cream).px(x+6,y-1,ink);
    }
    function heron(a,x,y,dir){
        for(const j of [-4,2])a.line(x+j,y-16,x+j-1,y,copper).hl(x+j-2,y,4,ink);
        const u=x+9*dir;
        a.ell(x,y-16,13,6,ink).ell(x,y-17,12,5,cream).ell(x-3*dir,y-17,8,3,'#9cabc6')
         .r(u-2,y-31,5,15,ink).r(u-1,y-31,3,15,cream).ell(u,y-31,5,4,ink)
         .ell(u,y-31,4,3,cream).line(u+5*dir,y-31,u+16*dir,y-30,copper).px(u+2*dir,y-32,ink);
    }
    function river(a,id,night,R){
        water(a,night,R);
        switch(id){
        case 'sails':
            boat(a,246,79,1,1.53,cream);boat(a,317,76,-1,.55,lemon);
            for(const x of [62,117,401]){
                a.poly([[x-14,7],[x+23,7],[x-14,83]],ink).poly([[x-13,7],[x+21,7],[x-13,79]],cream)
                 .line(x-9,9,x-9,68,copper);
                coil(a,x+17,78,12);
            }
            break;
        case 'nets':
            boat(a,286,79,-1,.84,lemon);
            for(const x of [53,123,358]){
                for(let k=0;k<12;k++){
                    a.line(x+k*4,18,x+48-k*4,74,'#2e394c').line(x+k*4+1,18,x+49-k*4,74,'#edd58d');
                }
                for(let j=0;j<7;j++){
                    a.ell(x+8*j,18,4,4,damask).ell(x+8*j,17,3,2,coral);
                    fish(a,x+8*j,75+j%2*7,j%2?sky:mint);
                }
            }
            break;
        case 'kitchen':
            rim(a,53,9,164,88,'#32656a');
            rim(a,318,9,107,88,'#32656a');
            for(let i=0;i<7;i++){
                const x=i<4?81+35*i:339+31*(i-4);
                a.r(x-1,19,3,32,aubergine).r(x-1,20,1,25,brass)
                 .ell(x,47,13,13,ink).ell(x,46,12,12,copper).ell(x,46,9,9,oak).hl(x-5,36,11,cream);
                a.r(x-13,78,26,14,ink).r(x-12,79,23,12,'#799092').r(x-9,80,4,10,cream)
                 .hl(x-15,77,31,ink).hl(x-12,76,24,cream).r(x-3,73,6,3,ink);
            }
            wood(a,45,91,181,9);wood(a,312,91,119,9);
            break;
        case 'ferry':
            boat(a,121,83,1,.91,cream);
            rim(a,190,7,143,63,night?'#193345':'#27615e');
            for(let i=0;i<5;i++){
                a.ell(208,19+i*10,2,2,i===1?coral:mint).hl(216,19+i*10,46+i%3*14,cream);
                for(let j=0;j<4;j++)a.r(299+j*6,17+i*10,3,4,brass);
            }
            a.ell(384,50,24,24,ink).ell(384,50,22,22,coral).ell(384,50,12,12,ink).ell(384,50,11,11,'#1c4460');
            for(const j of [-1,1])a.r(379,45+j*17,10,10,cream).r(379+j*17,45,10,10,cream);
            break;
        case 'oars':
            for(const start of [50,210,358]){
                rim(a,start,4,82,90,'#533538');
                for(let j=0;j<4;j++){
                    const x=start+11+j*19,col=j%2?sea:coral;
                    a.r(x-2,15,5,72,ink).r(x-1,16,3,67,copper)
                     .poly([[x-6,13],[x+7,13],[x+7,34],[x,46],[x-6,34]],ink)
                     .r(x-5,14,11,21,brass).r(x-5,17,11,6,col).hl(x-5,25,11,col).hl(x-4,14,9,cream);
                }
                wood(a,start-4,63,90,7);
            }
            break;
        case 'birds':
            for(let x=35;x<455;x+=4){
                const h=8+R()*29;
                if(x>179&&x<342&&R()>.25)continue;
                a.line(x,94,x+3,94-h,'#305641').r(x+2,89-h,3,9,'#9c773d').vl(x+2,89-h,3,lemon);
            }
            heron(a,218,89,1);heron(a,289,76,-1);
            break;
        }
    }
    function camera(a,x,y){
        a.r(x-15,y-17,31,18,ink).r(x-13,y-20,8,4,ink).r(x+8,y-20,4,4,ink)
         .r(x-14,y-16,29,5,'#c6bdb4').r(x-14,y-10,29,8,'#4f4860').hl(x-14,y-16,29,cream)
         .r(x-12,y-15,5,3,night).ell(x+2,y-8,8,8,ink).ell(x+2,y-8,7,7,'#9fb3af')
         .ell(x+2,y-8,6,6,ink).ell(x+2,y-8,4,4,sea).ell(x+1,y-9,2,2,sky).px(x+11,y-14,coral);
    }
    function disc(a,x,y,r,col){
        a.ell(x,y,r,r,ink).ell(x,y,r-1,r-1,'#383449').ell(x,y,r-3,r-3,ink)
         .ell(x,y,round(r*.35),round(r*.35),col).px(x,y,ink);
        for(const d of [-1,1])a.line(x+d*3,y-d*(r-4),x+d*(r-5),y-d*3,'#70637c');
    }
    function typewriter(a,x,y){
        a.r(x-15,y-17,31,13,ink).r(x-13,y-15,27,11,sea)
         .r(x-17,y-7,35,8,ink).r(x-16,y-6,33,5,'#4f5263').hl(x-15,y-1,31,oak);
        paper(a,x-10,y-28,21,13);
        a.r(x-18,y-17,37,4,ink).hl(x-17,y-17,35,'#94a0ae').r(x-8,y-11,16,3,ink).hl(x-6,y-10,13,brass);
        for(let j=0;j<2;j++)for(let i=0;i<10;i++)a.hl(x-15+3*i+j,y-6+j*3,2,cream);
    }
    function bakeTray(a,x,y,c){
        a.r(x-19,y-12,39,14,ink).r(x-18,y-11,37,12,copper)
         .r(x-17,y-10,35,9,oak).hl(x-18,y,37,brass);
        for(let i=0;i<5;i++)for(let j=0;j<2;j++){
            const l=x-14+i*7,u=y-10+j*5;
            a.ell(l,u,3,2,c).hl(l-1,u-1,3,cream).px(l+1,u,'#597028');
        }
    }
    function photo(a,x,y,w,h,col,negative=false){
        const c=negative?coral:cream;
        a.r(x+1,y+2,w,h,shadow).r(x,y,w,h,c).r(x+2,y+2,w-4,h-6,col)
         .r(x+3,y+h*.6,round(w*.7),h*.22,ink).r(x+w*.6,y+h*.4,w*.22,h*.4,ink)
         .ell(x+w*.7,y+h*.4,round(w*.105),round(w*.105),ink)
         .hl(x+3,y+h*.7,w-8,negative?damask:copper).ell(x+w*.25,y+h*.31,2,2,c);
    }
    function map(a,x,y,w,h){
        a.r(x,y,w,h,cream).r(x+1,y+1,w-2,h-2,'#e5bc83');
        for(let i=3;i<h-3;i+=4){
            a.hl(x+3,y+i,w-7,'#73444448');
            if(i%3)a.r(x+w*.23,y+i,w*.23,3,'#a3655865');
        }
        for(let j=0;j<h-1;j++){
            const u=x+w*(.55+.09*sin(j*7/h)+.035*sin(j*17/h)),v=y+j;
            a.hl(u,v,w/14+2,sea).hl(u,v,2,sky);
        }
        for(let i=4;i<w-4;i+=6)a.vl(x+i,y+2,h-4,'#8040334f');
        a.ell(x+w*.44,y+h*.46,3,3,damask).px(x+w*.44,y+h*.46,lemon);
        if(w>75){
            a.r(x+6,y+6,37,14,cream).hl(x+10,y+10,21,oak).hl(x+10,y+14,28,cedar);
            ornament(a,x+w-18,y+h-18,6,ink);
        }
    }
    function press(a,x,y){
        wood(a,x-24,y-45,7,46);wood(a,x+18,y-45,7,46);
        wood(a,x-30,y-48,61,9);
        a.r(x-3,y-54,7,36,ink).vl(x-2,y-53,33,brass).r(x-25,y-57,50,4,ink)
         .hl(x-25,y-56,50,copper).ell(x+24,y-55,4,4,brass).r(x-11,y-15,23,9,cream)
         .hl(x-11,y-12,23,cedar).hl(x-11,y-9,23,cedar);
        wood(a,x-16,y-23,33,8);wood(a,x-27,y-6,55,7);
    }
    function downtown(a,id,R){
        switch(id){
        case 'lens':
            for(const x of [36,300])shelving(a,x,11,144,84,3,(_,l,v)=>{
                for(let j=0;j<3;j++)camera(a,l+22+j*45,v);
            });
            rim(a,186,10,108,83,'#8ca39c');
            for(let i=0;i<7;i++)a.ell(240,51,37-i*5,37-i*5,[ink,cream,ink,'#486b71',sea,night,ink][i]);
            a.ell(227,40,5,5,mint).ell(250,62,3,3,sky);
            break;
        case 'records':
            for(let j=0;j<9;j++){
                const x=61+44*j,c=[sea,coral,'#8b5783',brass][j%4];
                rim(a,x-20,12,40,42,c);
                disc(a,x,33,15,j===4?coral:brass);
            }
            wood(a,40,55,400,43);
            for(let j=0;j<12;j++){
                const x=46+33*j;rim(a,x,59,30,34,ink);
                for(let i=0;i<7;i++)a.r(x+4+i*3,64+R()*6,2,21,[sea,cream,damask,copper,oak][floor(R()*5)]);
            }
            break;
        case 'lawcopy':
            for(const x of [42,309])for(let i=0;i<3;i++)for(let j=0;j<4;j++){
                const left=x+i*43,v=15+j*20;
                rim(a,left,v,43,20,cedar);
                a.r(left+12,v+5,19,6,cream).hl(left+15,v+8,11,oak).hl(left+17,v+13,9,ink);
            }
            rim(a,178,10,124,84,'#416d63');
            for(let j=0;j<4;j++){
                paper(a,186+j*27,23+R()*6,21,24);a.ell(196+j*27,24,2,2,coral);
            }
            typewriter(a,230,89);paper(a,262,76,30,13);
            break;
        case 'sweets':
            shelving(a,50,0,380,97,3,(i,x,y)=>{
                for(let j=0;j<8;j++){
                    const u=x+23+j*46;
                    if(i===0)bottle(a,u,y,21,8,[mint,coral,brass][j%3]);
                    else bakeTray(a,u,y,[brass,'#c68950',coral,cream][(i+j)%4]);
                }
            });
            for(let i=0;i<22;i++){
                const col=i%2?cream:damask;
                a.r(42+18*i,0,18,12,col).ell(50+18*i,12,9,6,col);
            }
            break;
        case 'film':
            for(const x of [45,107,356,418]){
                a.r(x,3,17,94,ink);
                for(let j=0;j<6;j++)a.r(x+4,4+j*15,9,12,damask).r(x+1,6+j*15,1,3,coral).r(x+15,6+j*15,1,3,coral);
            }
            for(let j=0;j<2;j++){
                const v=16+j*36;a.hl(25,v,430,ink);
                for(let i=0;i<9;i++){
                    const x=54+i*42+R()*8;
                    photo(a,x,v,25,29,damask,true);
                    a.r(x+10,v-4,4,8,copper).vl(x+10,v-4,5,lemon);
                }
            }
            break;
        case 'atlas':
            for(let i=0;i<3;i++){
                const x=41+141*i;
                rim(a,x,7,120,88,ink);map(a,x+5,12,110,78);
                for(const dx of [-2,116])wood(a,x+dx,4,8,93);
            }
            break;
        }
    }
    function lamp(a,x,y,col,k=1){
        const w=k*6;
        a.vl(x,0,y-w-7,ink);
        gem(a,x,y-w,w+3,w+4,ink);gem(a,x,y-w,w,w+1,brass);
        gem(a,x,y+w,w+3,w+5,ink);gem(a,x,y+w,w,w+2,copper);
        a.r(x-w-1,y-w,2*w+3,2*w+1,ink).r(x-w,y-w+1,2*w+1,2*w-1,col)
         .r(x-2,y-w+1,5,2*w-1,lemon).vl(x-1,y-w+2,2*w-4,cream)
         .vl(x-w+2,y-w+1,2*w-2,oak).vl(x+w-2,y-w+1,2*w-2,oak);
        for(let i=-w+3;i<w;i+=4)a.hl(x-w,i+y,2*w,oak).px(x,i+y,lemon);
        halo(a,x,y,k*19,col);
    }
    function spice(a,x,y,col){
        a.ell(x,y-8,17,8,ink).ell(x,y-10,16,6,cedar)
         .poly([[x-15,y-10],[x,y-27],[x+16,y-10]],col)
         .ell(x,y-10,15,4,col).line(x-12,y-13,x,y-26,cream)
         .hl(x-12,y-4,24,brass).hl(x-10,y-2,20,ink);
    }
    function ribbon(a,x,y,w,h,col){
        a.r(x+1,y+2,w,h,ink).r(x,y,w,h,col).vl(x+2,y,w>7?h:0,brass)
         .vl(x+w-3,y,h,copper).hl(x,y+h-2,w,brass);
        for(let j=6;j<h-4;j+=11)gem(a,x+w/2,y+j,4,4,'#ffda938a');
        for(let i=1;i<w;i+=3)a.vl(x+i,y+h,3,brass);
    }
    function box(a,x,y){
        rim(a,x-18,y-18,36,19,aubergine,brass);
        a.hl(x-15,y-13,30,copper);
        for(const dx of [-10,10])gem(a,x+dx,y-8,3,3,cream);
        ornament(a,x,y-9,4,cream);
    }
    function grinder(a,x,y){
        rim(a,x-11,y-14,23,15,cedar);
        a.r(x-2,y-9,5,3,brass).ell(x,y-15,12,3,ink)
         .ell(x,y-18,10,4,copper).hl(x-8,y-20,9,lemon)
         .r(x-1,y-28,3,9,ink).hl(x-11,y-28,14,ink).ell(x-11,y-29,3,3,oak);
    }
    function souk(a,id,R){
        switch(id){
        case 'brass':
            rim(a,49,3,382,98,aubergine);
            for(let i=0;i<11;i++)lamp(a,66+i*35,i%2?42:62,[coral,brass,sky][i%3],i%2?1:2);
            break;
        case 'spice':
            shelving(a,48,6,384,91,2,(j,x,y)=>{
                for(let i=0;i<10;i++)spice(a,x+19+i*37,y,
                    ['#853642',brass,'#cb482c','#a59445','#789352',coral][(i+j*2)%6]);
            });
            break;
        case 'textile':
            wood(a,40,8,400,10);
            for(let i=0;i<11;i++){
                const x=52+i*35,h=51+floor(R()*24);
                ribbon(a,x,12,29,h,['#76395d',damask,sea,'#cb7039','#447d73'][i%5]);
                ornament(a,x+14,17+h/2,6,cream);
            }
            break;
        case 'perfume':
            for(const x of [43,189,335]){
                const y=x===189?6:16;
                a.ell(x+50,y+45,50,45,ink).ell(x+50,y+45,47,42,brass);
                shelving(a,x,y+17,101,79-y,2,(i,l,v)=>{
                    for(let j=0;j<5;j++)bottle(a,l+10+j*18,v,16+floor(8*R()),5+j%3,[coral,mint,sky,damask,brass][(i+j)%5]);
                });
            }
            break;
        case 'inlay':
            for(let i=0;i<5;i++){
                const x=46+i*79;
                rim(a,x,7,72,90,aubergine);
                for(let j=0;j<3;j++)for(let k=0;k<2;k++)ornament(a,x+22+28*k,25+j*27,6,j===1?cream:sea);
                for(const s of [-1,1])gem(a,x+36+s*14,52,3,3,brass);
            }
            break;
        case 'coffee':
            for(const x of [41,308])shelving(a,x,10,131,84,2,(_,u,v)=>{
                for(let i=0;i<4;i++)grinder(a,u+16+i*30,v);
            });
            rim(a,177,5,126,93,aubergine);
            a.r(204,38,74,50,ink).r(205,40,70,44,cedar).r(211,42,14,42,copper)
             .ell(240,62,27,27,ink).ell(240,62,24,24,copper).ell(240,62,17,17,aubergine)
             .poly([[222,11],[259,11],[248,35],[232,35]],copper).hl(221,11,39,brass);
            for(let i=0;i<19;i++)a.ell(231+floor(R()*17),68+floor(R()*7),2,1,cedar);
            break;
        }
    }
    function cane(a,x,y,h,col,flame=false){
        a.r(x-3,y-h,7,h,ink).r(x-2,y-h+1,5,h-1,col)
         .vl(x-2,y-h+2,h-2,cream).hl(x-2,y-3,5,copper).vl(x,y-h-2,2,ink);
        if(flame){
            a.ell(x,y-h-4,2,4,brass).ell(x,y-h-3,1,2,cream);halo(a,x,y-h-4,11,copper);
        }
    }
    function pane(a,x,y,w,h,c1,c2){
        rim(a,x-w/2,y-h/2,w,h,night);
        const ww=(w-8)/4,hh=(h-9)/4;
        for(let j=0;j<4;j++)for(let k=0;k<4;k++){
            const u=x+ww*(j-1.5),v=y+hh*(k-1.5);
            gem(a,u,v,ww*.49,hh*.48,(k+j)%2?c1:c2);
        }
        ornament(a,x,y,round(w*.18),cream);
    }
    function score(a,x,y,w,h){
        a.r(x,y,w,h,cream).r(x+(w>>1),y,1,h,copper);
        for(let j=0;j<3;j++)a.hl(x+2,y+3+j*3,w-4,'#8b7471');
        for(let j=0;j<4;j++){
            const u=x+4+j*7,v=y+4+(3*j)%5;
            a.ell(u,v,1,1,ink).vl(u+1,v-4,4,ink);
        }
    }
    function marble(a,x,y,w,h,col){
        for(let i=0;i<w;i++){
            const m=round(h*.26+sin(i*.47)*2+sin(i*.26)*1.5);
            a.vl(x+i,y,h,col).vl(x+i,y+m,h*.38,cream).vl(x+i,y+m+2,2,brass)
             .vl(x+i,y+m+4,1,oak).vl(x+i,y+h-4,4,sky);
        }
    }
    function coptic(a,id,R){
        switch(id){
        case 'bindery':
            for(const x of [44,310])shelving(a,x,4,126,94,3,(i,l,v)=>books(a,l,v,19,R));
            rim(a,178,5,124,92,aubergine);press(a,240,88);
            break;
        case 'glass':
            for(let i=0;i<5;i++){
                const x=82+i*79,c=[sea,coral,'#5270b6',mint,'#b9596a'][i];
                a.ell(x,47,38,38,ink).ell(x,47,36,36,copper).ell(x,47,33,33,night);
                ornament(a,x,26,7,brass);pane(a,x,67,74,66,c,i%2?sky:brass);
            }
            break;
        case 'candles':
            rim(a,31,4,419,92,aubergine);
            for(let j=0;j<2;j++){
                const y=89-j*40;
                for(let x=56;x<432;x+=12)cane(a,x,y,15+floor(R()*15),j%2?copper:lemon,x%36===8);
                wood(a,40,y,400,8);
            }
            break;
        case 'mosaic':
            rim(a,58,4,364,94,'#e4b467');
            for(let i=0;i<88;i++)for(let j=0;j<21;j++){
                const x=65+i*4,y=10+j*4;
                const z=cos((x-240)/17)+cos((y-51)/13);
                const col=z>1.24?damask:z>.9?cream:z>.6?brass:z>.1?sea:z>-.8?night:mint;
                a.r(x,y,3,3,col);
            }
            break;
        case 'music':
            for(const x of [55,305])pane(a,x+60,51,120,88,sea,'#ba4c59');
            rim(a,179,4,123,95,aubergine);
            for(let j=0;j<17;j++){
                const h=54-round(33*abs(sin(j*PI/16)));
                const x=190+6*j;
                a.r(x,75-h,5,h,copper).vl(x+1,75-h,h,lemon).hl(x,69,5,oak)
                 .r(x,80,5,10,cream).r(x+3,80,3,j%3?5:0,ink);
            }
            break;
        case 'paper':
            for(let j=0;j<2;j++){
                const y=14+j*39;
                a.hl(28,y,425,ink);
                for(let i=0;i<8;i++){
                    const x=41+50*i;
                    a.r(x+2,y+2,45,36,shadow);
                    marble(a,x,y,45,35,[sea,coral,brass,damask][(i+j)%4]);
                    for(const u of [x+5,x+36])wood(a,u,y-4,4,9);
                }
            }
            break;
        }
    }
    function display(a,id,R){
        const x=92,y=168;
        a.ell(x+3,y+2,24,4,shadow);
        switch(id){
        case 'sails':
            a.r(69,134,3,35,ink).vl(70,134,32,copper).ell(70,134,3,3,brass)
             .poly([[71,136],[114,146],[114,153],[71,156]],ink);
            for(let i=0;i<5;i++){
                const l=72+i*8;
                a.poly([[l,137+i*2],[l+8,139+i*2],[l+8,154-i*.6],[l,155-i*.6]],i%2?cream:coral);
            }
            coil(a,x,162,7);
            break;
        case 'nets':
            for(let i=0;i<8;i++){
                const u=70+i*6;
                a.line(u,151,112-i*6,169,ink).line(u,152,112-i*6,171,cream)
                 .ell(u,151,3,3,ink).ell(u,151,2,2,i%2?coral:lemon);
            }
            break;
        case 'kitchen':
            a.ell(x,y-3,15,4,ink).r(x-16,y-21,33,19,ink).r(x-15,y-20,31,18,cedar)
             .r(x-10,y-19,5,17,copper).ell(x,y-20,16,5,ink).ell(x,y-20,14,4,brass)
             .ell(x,y-22,5,3,oak).hl(x-3,y-24,6,cream);
            for(const d of [-1,1])a.hl(x+d*19-3,y-17,8,ink).hl(x+d*19-3,y-16,8,copper);
            break;
        case 'ferry':
            paper(a,72,147,33,23);
            a.line(102,169,115,153,ink).line(101,169,114,153,brass).px(115,152,damask);
            break;
        case 'oars':
            a.line(62,152,119,167,ink).line(62,153,119,168,lemon).line(62,154,119,169,oak)
             .poly([[58,144],[78,149],[87,160],[78,164],[57,161]],ink)
             .poly([[59,145],[77,150],[86,160],[77,163],[58,160]],brass)
             .line(68,148,65,161,night).line(69,148,66,161,sea).line(72,149,69,161,sea);
            break;
        case 'birds':
            for(const u of [82,102]){
                a.r(u-7,148,15,17,ink).r(u-5,143,11,6,ink).hl(u-4,144,9,brass).r(u-6,149,13,10,sea)
                 .ell(u,163,8,7,ink).ell(u,163,6,5,night).ell(u-1,161,3,2,sky);
            }
            a.r(88,151,8,6,ink).hl(88,151,8,copper);
            break;
        case 'lens':camera(a,x,y);break;
        case 'records':disc(a,x,157,14,coral);break;
        case 'lawcopy':typewriter(a,x,y);break;
        case 'sweets':
            for(let i=0;i<13;i++)a.r(72+3*i,139,3,23,i%2?cream:damask);
            bakeTray(a,x,y,brass);break;
        case 'film':
            a.r(69,155,47,16,damask).hl(69,169,47,coral)
             .poly([[x,134],[x+17,161],[x-17,161]],ink)
             .poly([[x,136],[x+15,160],[x-15,160]],sky)
             .poly([[x,136],[x+6,160],[x-14,160]],'#7f8bbb').line(x,136,x-14,160,cream);
            break;
        case 'atlas':map(a,70,146,44,24);break;
        case 'brass':
            a.ell(x,169,13,3,ink).ell(x,168,12,2,brass);
            a.g.save();a.g.beginPath();a.g.rect(72,130,40,44);a.g.clip();lamp(a,x,151,coral);a.g.restore();
            break;
        case 'spice':
            a.ell(x,y-7,15,7,ink).ell(x,y-9,14,7,night).hl(x-8,y-3,17,copper)
             .ell(x,y-12,15,5,brass).ell(x,y-12,12,3,coral);
            for(let j=0;j<5;j++)a.line(x+j,y-12,x+10+j,y-31,j===1?cream:oak);
            break;
        case 'textile':
            for(let i=0;i<3;i++){
                const v=161-i*7;
                a.r(73+i,v,40,10,ink).r(74+i,v+1,38,8,[sea,copper,'#c73571'][i]).hl(74+i,v+1,38,brass)
                 .hl(76+i,v+6,13,lemon);
            }break;
        case 'perfume':
            bottle(a,x,y,32,12,'#ee7f99');gem(a,x,157,8,10,damask);gem(a,x-2,156,4,7,coral);
            a.ell(x,136,5,3,brass).hl(x-3,134,6,cream);
            break;
        case 'inlay':box(a,x,y);break;
        case 'coffee':grinder(a,x,y);break;
        case 'bindery':
            rim(a,75,144,34,26,damask,brass);a.r(78,145,5,22,brass).vl(80,146,20,lemon);
            ornament(a,96,157,5,cream);break;
        case 'glass':pane(a,x,153,37,34,sea,brass);break;
        case 'candles':
            for(let j=0;j<5;j++)cane(a,78+j*7,169,24+floor(R()*8),j%2?brass:cream);
            a.r(73,156,38,6,damask).hl(73,156,38,coral);gem(a,x,159,6,5,brass);break;
        case 'mosaic':
            rim(a,72,143,40,27,night,lemon);
            for(let i=0;i<8;i++)for(let j=0;j<5;j++)a.r(76+4*i,147+4*j,3,3,(i+j)%2?brass:sky);
            break;
        case 'music':rim(a,72,147,38,21,damask);score(a,76,150,31,15);break;
        case 'paper':marble(a,72,146,40,21,sea);break;
        }
    }

    // Objects sit on the near wall. Leave the threshold clear.
    function ledge(a,id,R,col){
        for(const x of [42,438])plant(a,x,269,R,col);
        for(const x of [176,304]){
            const tone=x<240?brass:sky;
            a.ell(x+2,269,19,4,shadow);
            switch(id){
            case 'sails':case 'nets':case 'oars':
                coil(a,x-6,254,14);coil(a,x+9,260,9);break;
            case 'ferry':case 'birds':case 'mosaic':
                plant(a,x,269,R,col);break;
            case 'records':
                disc(a,x,252,16,tone);wood(a,x-17,260,34,9);break;
            case 'atlas':case 'lawcopy':case 'bindery':case 'paper':
                books(a,x-18,266,6,R);wood(a,x-19,262,38,7);break;
            case 'lens':case 'film':
                photo(a,x-12,237,24,31,col,id==='film');break;
            case 'sweets':
                bakeTray(a,x,267,tone===sky?coral:lemon);break;
            case 'spice':case 'coffee':
                spice(a,x,268,id==='coffee'?aubergine:x<240?coral:lemon);break;
            case 'inlay':box(a,x,268);break;
            case 'glass':pane(a,x,251,36,34,tone,sea);break;
            case 'textile':
                for(let i=-1;i<=1;i++)ribbon(a,x+i*11-5,239,10,28,[coral,sea,damask][i+1]);
                break;
            case 'music':case 'brass':case 'candles':
                for(let i=-1;i<=1;i++)cane(a,x+10*i,266,19-6*i,lemon,true);
                wood(a,x-17,265,34,5);break;
            default:
                bottle(a,x-6,268,33,9,id==='kitchen'?copper:sea);
                bottle(a,x+8,269,21,7,id==='perfume'?damask:oak);
            }
        }
    }
    function worktop(a,x,col){
        a.poly([[x-41,163],[x+40,163],[x+52,192],[x-30,192]],'#21152f44');
        a.ell(x+3,185,44,6,shadow);
        for(const l of [x-36,x+30])wood(a,l,171,7,17);
        wood(a,x-41,144,82,37);
        a.r(x-39,146,78,26,cedar).hl(x-39,146,78,brass).hl(x-39,171,78,brass);
        for(const d of [-1,1]){
            a.r(x+d*31-3,147,7,24,col).vl(x+d*31,147,24,copper);
            a.r(x+d*17-16,174,33,4,col).hl(x+d*17-2,174,5,lemon);
        }
    }
    function serve(a,col){
        a.ell(376,166,17,5,aubergine).ell(376,165,16,5,cream);
        for(const x of [369,380]){
            a.ell(x,162,8,5,cedar).ell(x,160,8,4,brass).hl(x-5,158,7,lemon)
             .px(x-2,161,copper).px(x+3,159,copper).px(x+4,162,cedar);
        }
        bottle(a,401,164,26,8,col);a.hl(396,138,11,cream).hl(395,136,12,oak);
        a.r(388,160,8,10,ink).r(389,161,6,8,sea).r(389,165,6,4,sky)
         .hl(388,160,8,cream).vl(390,161,7,cream);
    }
    function bake(id,dark){
        const [cv,g]=mk(480,300),a=pa(g),R=rng('studio/'+id);
        const [wall,glaze,material,mat]=places[id];
        a.r(0,0,480,300,ink);
        paving(a,R,id,glaze,material,mat);
        a.r(0,0,480,103,wall).r(0,65,480,38,shade(wall,-.12));
        for(let x=23;x<462;x+=24)gem(a,x,69,8,4,'#ffbe773f');
        wood(a,10,95,459,10);
        if(['sails','nets','kitchen','ferry','oars','birds'].includes(id))river(a,id,dark,R);
        else if(['lens','records','lawcopy','sweets','film','atlas'].includes(id))downtown(a,id,R);
        else if(['brass','spice','textile','perfume','inlay','coffee'].includes(id))souk(a,id,R);
        else coptic(a,id,R);
        wood(a,5,0,470,8);
        for(const x of [9,451]){
            wood(a,x,0,20,270);a.r(x+4,9,11,249,glaze).vl(x+5,10,247,copper);
            for(let i=23;i<261;i+=34){
                gem(a,x+9,i,5,7,brass);gem(a,x+9,i,3,5,ink);
            }
        }
        if(id!=='brass')for(const x of [40,440])lamp(a,x,66,id==='film'?coral:brass);
        if(id==='film')a.r(0,0,480,264,'#8c163a79');
        for(const x of [0,274]){
            wood(a,x,261,206,21);
            for(let j=10;j<203;j+=17)gem(a,x+j,270,5,4,copper);
        }
        a.r(0,282,480,18,ink);
        for(let i=0;i<6;i++)a.r(206,264+6*i,68,6,oak).hl(206,264+6*i,68,copper);
        ledge(a,id,R,glaze);
        if(!dark&&['lens','sails','oars','nets','birds','kitchen','ferry'].includes(id)){
            for(const x of [148,178,342,372]){
                const d=x<240?1:-1;
                a.poly([[x,105],[x+18,105],[x+d*47+18,227],[x+d*47,227]],'#fff2b814');
            }
        }
        for(const x of [92,388])halo(a,x,160,54,dark?brass:copper);
        for(const x of [92,388])worktop(a,x,glaze);
        display(a,id,R);serve(a,glaze);
        if(dark)a.r(0,0,480,300,'#15144748');
        for(const x of [40,440]){
            halo(a,x,81,66,id==='film'?coral:brass);
            for(let i=0;i<3;i++)a.r(x<100?0:480-13*(i+1),0,13*(i+1),300,'#14132f24');
        }
        return cv;
    }
    let plate,current;
    function draw(g,id,t=0,hour=12){
        if(!places[id])return;
        const dark=hour<6||hour>=18,key=id+dark;
        if(key!==current){plate=bake(id,dark);current=key;}
        const a=pa(g);
        a.r(-320,-200,1120,700,ink);g.drawImage(plate,0,0);
        CairoDepth.interior(g,plate);
        if(Game.set.motion)t=0;
        if(['sails','nets','birds','ferry'].includes(id)){
            for(let i=0;i<9;i++)a.hl(195+i*15+4*sin(t+i),69+i*7%20,round(4+sin(t*3+i)*3),cream+'8e');
        }
        if(id==='coffee'||id==='kitchen'){
            const x=id==='kitchen'?92:240,y=id==='kitchen'?147:13;
            for(let i=0;i<12;i++)for(const d of [-5,6])a.px(x+d+3*sin(i*.37+t*3),y-i,cream+'aa');
        }
        if(id==='film'){
            const z=round(3*sin(t*.9));
            for(let i=0;i<4;i++)a.line(95,154,128+z,139+i*5,[coral,brass,mint,sky][i]);
        }
        if(id==='candles')for(let x=44;x<432;x+=36)halo(a,x,53,round(14+3*sin(5*t+x)),brass);
        if(id==='records'){
            const phi=t*3;for(const d of [-1,1])a.ell(round(237+d*9*cos(phi)),round(33+d*9*sin(phi)),1,1,sky);
        }
        if(id==='birds'){
            const x=216+round(sin(t)*20),y=23+round(cos(t)*4),k=round(sin(4*t)*2);
            a.line(x-5,y-k,x,y+2,ink).line(x,y+2,x+5,y-k,ink);
        }
        // A small specular flash catches each display from the street window.
        const glint=sin(2*t+id.length);
        if(glint>.80){
            const radius=round(1+(glint-.80)*10);
            a.hl(82-radius,151,radius*2+1,cream).vl(82,151-radius,radius*2+1,cream);
        }
        for(let j=0;j<15;j++){
            const u=46+(j*41%387)+4*sin(j+t*.68),v=222-(j*31+t*4)%131;
            if(cos(j+t)>.36)a.px(u,v,lemon+'8d');
        }
    }
    return {draw};
})();
