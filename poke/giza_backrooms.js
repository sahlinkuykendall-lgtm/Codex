// Private rooms of the night shift. Their doors open through dialogue.
// The shell, collision, furniture sorting and return mat use the usual room builder.
(() => {
    const ink='#201933', gold='#f5b453', sun='#fff4ad', rust='#ad4434', blue='#144f63', ice='#75f7ee';
    LOOKS.safiya={skin:2, top:['#ed8660','#bb423d','#752d45'],topKind:'tunic',legs:CLOTH.sand,
        head:'hijab',headCol:['#6bd6be','#268986','#185465'],shoe:'#643842',slim:true};
    LOOKS.tarek={skin:1,top:['#71a8ce','#396692','#254870'],topKind:'jacket',legs:CLOTH.grey,
        hairCol:HAIRS[0],hairStyle:'buzz',face:'glasses',shoe:'#282735'};
    Object.assign(CAST,{c1a_safiya:'safiya',c1a_tarek:'tarek'});

    function host(m,id,name) {
        const x=160, y=91;
        m.people.push(World.addEnt(m,{x,y,w:0,d:0,id,script:id,label:name,
            person:{sheet:personSheet(LOOKS[CAST[id]]),dir:DIR.down,frame:0},sortY:y}));
    }
    const inspect = (label, text) => ({label, say:['System',text]});
    function glow(m,x,y,r,c) {
        m.ents.push({x,y,w:0,d:0,sortY:0,light:{x:0,y:0,r,c}});
        // Bake broader pools along the canvas and the neon tubes just once.
        const g=m.bg.getContext('2d'), wash=g.createRadialGradient(x,y,1,x,y,r);
        wash.addColorStop(0,c+'96'); wash.addColorStop(1,c+'00');
        g.save(); g.globalCompositeOperation='screen'; g.fillStyle=wash; g.fillRect(x-r,y-r,2*r,2*r); g.restore();
    }
    function windowView(A) {
        A.r(114,6,92,46,ink).r(117,8,86,41,'#263e70').r(117,22,86,27,'#475189').r(117,32,86,17,'#b0768f');
        for(let i=0;i<23;i++)A.px(119+hash2(i,45)*80,9+hash2(i,7)*15,sun);
        A.ell(181,19,7,7,sun).ell(178,17,6,6,'#263e70');
        for(const [x,y] of [[163,26],[140,20],[192,31]]) {
            const h=40-y;
            A.poly([[x-h,40],[x,y],[x+h,40]],'#272948').poly([[x,y],[x+5,40],[x+h,40]],'#6c5176');
        }
        A.r(117,40,86,8,ink);
        for(let i=0;i<30;i++)A.hl(118+hash2(i,23)*82,39+hash2(i,4)*6,i%3?1:2,i%2?gold:ice);
        A.hl(114,49,92,'#d78651').r(113,50,94,3,'#693947');
    }
    function lamp(A,x,y) {
        A.vl(x,0,y-8,ink).r(x-2,y-10,5,3,gold).r(x-4,y-7,9,14,ink);
        A.r(x-3,y-6,7,11,'#fd833a').r(x-2,y-4,5,8,sun).r(x-1,y-3,3,6,'#fffde2');
        A.hl(x-5,y-7,11,gold).hl(x-5,y+5,11,gold).hl(x-3,y+7,7,rust).vl(x,y+8,4,gold);
        for(const dx of [-2,2]) A.vl(x+dx,y-5,9,'#d26c34');
    }
    function backdrop(A,m,tent) {
        const R=rng(m.key);
        A.r(0,0,320,192,ink);
        for(let j=0;j<9;j++)for(let i=0;i<14;i++) {
            const x=8+i*24,y=56+j*16;
            A.r(x,y,23,15,tent?(R()<.5?'#b3664c':'#b86b51'):(R()<.5?'#456078':'#405870'))
                .hl(x,y,23,tent?'#e5925d':'#5b7991').px(x+1,y+2,'#ffc98c55');
            A.hl(x+R()*12,y+3+R()*11,1+R()*8,'#38213929');
        }
        A.r(0,0,320,55,tent?'#6c2738':'#29415c');
        if(tent) {
            for(let i=0;i<320;i+=16)A.r(i,0,12,53,'#a53e39').r(i+2,0,5,53,'#ca5a36').vl(i+9,0,53,gold);
            for(let i=0;i<320;i+=8) A.r(i,45,8,10,blue).hl(i+1,46,6,gold).hl(i+2,48,4,sun).vl(i+4,49,4,gold);
        } else {
            for(let x=4;x<320;x+=20)A.vl(x,0,52,ink).vl(x+1,0,52,'#476380');
            A.r(0,43,320,10,blue).hl(1,43,320,ice).hl(1,53,320,ink);
        }
        windowView(A);
        if(tent) {
            for(let x=0;x<320;x++) {
                const y=Math.floor(Math.sin(Math.PI*(x%80)/80)*10+2);
                A.vl(x,0,y,'#452137').vl(x,y,2,gold).px(x,y+3,rust);
                if(x%5===0)A.vl(x,y+3,4,gold);
            }
            for(const x of [20,97,115,205,222,300]) {
                const y=x===115||x===205?30:20;
                lamp(A,x,y);glow(m,x,y,34,'#ffae39');
            }
        } else {
            for(const x of [16,231]) {
                A.r(x,4,73,6,ink).r(x+2,5,69,3,ice).hl(x+2,6,69,'#fffbe0');
                A.vl(x+2,10,27,ice).vl(x+70,10,27,ice);
                glow(m,x+37,10,77,'#46e7ff');
            }
            WALLART.clock(A,102,26); WALLART.clock(A,217,26);
            for(let i=0;i<3;i++)A.vl(131+i*29,8,41,ink).vl(132+i*29,8,41,'#48758a');
            for(const x of [92,225])for(let y=63;y<179;y+=12)A.vl(x,y,8,'#e19e5c').vl(x+1,y,8,'#fdd170');
        }
    }
    function meal() {
        const st=stage(70,22,20),{A,x}=st,y=st.y-7;
        A.r(x,y,70,21,'#c78c59').r(x,y+20,70,5,'#713748').hl(x,y+20,70,gold);
        for(let i=2;i<68;i+=8) A.r(x+i,y+21,5,2,rust).hl(x+i+1,y+23,3,sun);
        for(const i of [3,61])A.r(x+i,y+25,5,4,'#714239');
        for(const i of [15,52]) {
            A.ell(x+i,y+11,12,6,blue).ell(x+i,y+10,11,5,sun).ell(x+i,y+10,9,4,rust);
            for(let j=0;j<19;j++)A.hl(x+i-7+hash2(j,i)*13,y+8+hash2(i,j)*5,2,j%4?'#fcba53':'#77b361');
        }
        A.ell(x+34,y+11,7,3,ink).r(x+30,y-1,9,12,blue).hl(x+30,y+3,9,gold).r(x+31,y-4,7,3,ink)
            .line(x+30,y+8,x+24,y,blue).vl(x+33,y,8,ice);
        A.ell(x+37,y+16,4,4,ink).ell(x+37,y+15,4,4,rust).ell(x+37,y+14,3,2,sun).vl(x+37,y+12,3,ink);
        for(const i of [7,59])A.r(x+i,y+1,5,6,'#ad3936').hl(x+i,y+1,5,sun).vl(x+i+1,y+2,3,gold);
        const spr=fit(st,{solid:[0,1,70,21]});
        // The cup beside the second bowl is still hot.
        spr.frames=Array.from({length:12},(_,f)=>{
            const [c,g]=mk(spr.c.width,spr.c.height),a=pa(g);
            g.drawImage(spr.c,0,0);
            for(let j=1;j<12;j++) {
                const u=Math.round(Math.sin(f*Math.PI/6+j*.62)*1.4);
                a.hl(x+61+u,y+1-j,2,'rgba(255,244,209,'+(12-j)*.049+')');
                a.px(x+34-u,y-3-j,'rgba(255,244,209,'+(12-j)*.064+')');
            }
            return c;
        });
        spr.fps=5;
        return spr;
    }
    function pigeonholes() {
        const st=stage(64,13,45),{A,x}=st,y=st.y-44;
        A.r(x,y,64,57,ink).hl(x,y,64,'#92bbbd');
        for(let i=0;i<4;i++)for(let j=0;j<5;j++) {
            const u=x+2+i*15,v=y+3+j*10;
            A.r(u,v,14,9,'#31475d').hl(u,v+8,14,'#8db3c4');
            for(let s=0;s<1+hash2(i,j)*4;s++)A.hl(u+1,v+7-s*2,9+hash2(s,j)*4,(s+j+i)%3?'#fff1c3':'#f7a159');
            if((i+j)%3===1) A.r(u+6,v+5,3,4,rust);
        }
        return fit(st,{solid:[0,0,64,13]});
    }
    function passengerDesk() {
        const st=stage(72,24,24),{A,x}=st,y=st.y-10;
        A.r(x,y,72,33,ink).r(x+1,y,70,21,'#987355').hl(x,y,72,gold).r(x+2,y+23,68,8,'#3a5260');
        for(let i=5;i<62;i+=22)A.r(x+i,y+24,18,6,blue).hl(x+i+5,y+25,8,ice);
        A.r(x+6,y+5,40,15,'#773b37').r(x+8,y+3,36,15,'#fff1c3').vl(x+26,y+3,15,'#957951');
        for(let j=0;j<4;j++) for(const i of [10,28])A.hl(x+i,y+6+j*3,13,j===2?rust:blue);
        A.r(x+50,y+2,17,12,ink).r(x+53,y-7,11,11,'#8adbff').hl(x+55,y-5,7,blue).hl(x+55,y-3,5,blue);
        for(let j=0;j<3;j++)for(let i=0;i<5;i++)A.hl(x+52+i*3,y+7+j*2,2,ice);
        return fit(st,{solid:[0,0,72,24]});
    }
    ROOMS.INT_LANTERN = {name:'THE LANTERN TENT', tw:10, th:6, style:'tent', build({map,A,put,wall}) {
        backdrop(A,map,true);
        put(67,78,FURN.rug(186,76,PAL.red));
        WALLART.cork(A,31,17);
        // Embroidered dispatch pennants, dyed to match the stations.
        for(let i=0;i<3;i++) {
            const x=235+14*i,y=16+(i%2)*4;
            A.r(x,y,11,22,ink).r(x+1,y+1,9,20,i===1?rust:blue).hl(x+2,y+2,7,sun);
            A.poly([[x+2,y+10],[x+5,y+5],[x+8,y+10],[x+5,y+15]],gold);
            A.px(x+5,y+10,sun).hl(x+2,y+17,7,gold);
            for(let u=1;u<10;u+=2)A.vl(x+u,y+21,3,sun);
        }
        for(const x of [37,279]) {
            A.ell(x,97,24,10,'#fac46250').ell(x,96,17,7,'#ffea9d65');
            A.ell(x,96,10,4,'#fff3bb60');
        }
        wall(31,72,'safiya_board',inspect('Dispatch board','A card for every driver, held by a wooden peg. One card is so old the photograph has faded away. The peg is polished smooth from being moved every morning.'));
        put(228,64,FURN.trunk()); put(279,60,FURN.plant()); put(13,62,FURN.plant());
        put(49,104,meal(),'safiya_meal',inspect('Midnight supper','Two bowls of lentils. The skin on one has set. Under the other, in a child’s careful handwriting, a note reads, "Mama, wake me when you get home. I finished the puzzle."'));
        put(28,114,FURN.stool());put(73,141,FURN.stool());put(214,117,FURN.teaTable());
        put(253,121,FURN.stool());put(277,136,FURN.bookCrate());put(24,153,FURN.boots());
        for (const x of [36,276]) put(x,89,FURN.lamp());
        host(map,'c1a_safiya','Safiya');
    }};
    ROOMS.INT_FREIGHT = {name:'FREIGHT OFFICE', tw:10, th:6, style:'concrete', build({map,A,put}) {
        backdrop(A,map,false);
        put(21,61,pigeonholes(),'tarek_wires',inspect('Telegram rack','The pigeonholes bear the names of towns long since dropped from the timetable. A telegram sticks out of the very last slot. "TRAIN CANCELLED. WALKED THE REST. MOTHER AND BABY BOTH WELL."'));
        put(235,61,pigeonholes());put(100,61,FURN.stool());put(202,61,FURN.coldBin());
        put(204,113,passengerDesk(),'tarek_book',inspect('Passenger ledger','One passenger travelled on the freight line for fourteen years without a ticket. The entry for his last trip has a paw print in the margin and a black line around the page.'));
        // Incoming parcels waiting for the clerk, twine and numbered seals.
        for(let i=0;i<2;i++) {
            const st=stage(32,13,10), {A,x}=st, y=st.y-9;
            A.r(x,y,32,21,'#9b553a').r(x,y,32,13,'#df9957').hl(x,y,32,'#ffdda1')
                .r(x+8,y,2,21,sun).r(x+23,y,2,21,sun).hl(x,y+5,32,sun)
                .r(x+12,y+2,9,9,'#ffebbc').hl(x+13,y+4,7,ink).hl(x+13,y+7,5,ink)
                .ell(x+24,y+6,2,2,rust).px(x+24,y+5,gold);
            put(206+i*36,150,fit(st,{solid:[0,0,32,13]}));
        }
        // Light from the barred window reaches across the tiled floor.
        for(let j=0;j<3;j++) {
            const x=116+29*j;
            A.poly([[x,56],[x+24,56],[x+2,99],[x-22,99]],'#8be9fe1e');
        }
        put(279,148,FURN.fan());put(100,121,FURN.chair(false));
        put(21,119,FURN.cabinet(true));put(52,119,FURN.printer());put(21,149,FURN.bookCrate());
        host(map,'c1a_tarek','Tarek');
    }};
})();
