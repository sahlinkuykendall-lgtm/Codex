// Giza field kit. The map, inventory, pause menus, and other openings keep their own UI.
// Read the existing conversation and tracker state without changing input or pagination.
const GizaHud = (() => {
    const ink = '#101b31', slate = '#213953', ivory = '#fff1cb', brass = '#cb9053',
        gold = '#f6ca77', turquoise = '#59dfd2', panel = 'rgba(13,28,47,.94)';
    let messageBottom = 0;
    const systemReduced = typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const still = () => systemReduced || Game.set.motion === 1;
    const fade = n => still() ? 1 : Math.max(0,Math.min(1,n));
    function diamond(A, x, y, color) {
        A.hl(x - 2, y, 5, color).r(x - 1, y - 1, 3, 3, color).vl(x, y - 2, 5, color);
    }
    // Stepped brass corners, matte inset. Separate scan lines avoid dark seams at low opacity.
    function plate(A, x, y, w, h, rim = brass, fill = panel) {
        A.r(x + 3, y + h, w - 6, 2, 'rgba(7,15,34,.38)');
        A.hl(x + 3, y, w - 6, rim).hl(x + 3, y + h - 1, w - 6, rim);
        A.r(x + 1, y + 3, w - 2, h - 6, fill).vl(x, y + 3, h - 6, rim).vl(x + w - 1, y + 3, h - 6, rim);
        for (const i of [1, 2]) for (const b of [y + i, y + h - 1 - i]) {
            A.hl(x + 4 - i, b, w - 8 + 2 * i, fill).px(x + 3 - i, b, rim).px(x + w - 4 + i, b, rim);
        }
        A.hl(x + 3, y, Math.min(8, w - 6), gold).hl(x + w - 9, y + h - 1, 6, gold);
    }
    function mountains(A, x, y) {
        A.ell(x + 13, y + 3, 3, 3, '#f7864d');
        for (const [dx, h] of [[15, 6], [7, 9]]) {
            A.poly([[x + dx - h, y + 11], [x + dx, y + 11 - h], [x + dx + h, y + 11]], ink);
            A.poly([[x + dx - h + 1, y + 11], [x + dx, y + 12 - h], [x + dx + 2, y + 11]], gold);
            A.poly([[x + dx + 2, y + 11], [x + dx, y + 12 - h], [x + dx + h - 1, y + 11]], '#a16a43');
        }
        A.hl(x, y + 12, 22, turquoise).hl(x + 3, y + 14, 12, '#439492');
    }
    function place(g, A, x, y, name) {
        const w = Txt.width(name) + 42;
        plate(A, x, y, w, 24);
        mountains(A, x + 6, y + 4);
        Txt.draw(g, name, x + 33, y + 6, {col: ivory});
        return w;
    }
    function vitals(g, A, x, y) {
        const n = needs(), text = clockStr(), bx = x + 25 + Txt.width(text);
        plate(A, x, y, bx - x + 62, 26);
        const h = storyHour(), cx = x + 11, cy = y + 13;
        if (h >= 19 || h < 5.5) {
            A.ell(cx, cy, 4, 4, gold).ell(cx + 2, cy - 2, 3, 3, ink).px(cx + 4, cy - 4, ivory);
        } else {
            A.ell(cx, cy, 3, 3, gold);
            for (const d of [-5, 5]) A.px(cx + d, cy, gold).px(cx, cy + d, gold);
        }
        Txt.draw(g, text, x + 19, y + 7, {col: ivory});
        A.vl(bx, y + 5, 16, '#53617a');
        const bar = (dy, val, color, glint) => {
            const left = bx + 17, row = y + dy;
            const f = Math.max(0, Math.min(38, Math.round(38 * val / 100)));
            const low = val <= 20;
            A.r(left, row, 38, 4, low ? '#703443' : '#46516a');
            A.r(left, row, f, 4, low ? '#f06250' : color).hl(left, row, f, glint);
            for (let i = 10; i < 38; i += 10) A.vl(left + i - 1, row, 4, ink);
            if (low && (still() || (Game.time * 3 | 0) % 2)) A.vl(left + 40, row - 1, 3, '#fb9c71').px(left + 40, row + 3, '#fb9c71');
        };
        const k = bx + 9;
        A.ell(k, y + 9, 3, 2, turquoise).r(k - 1, y + 5, 3, 3, turquoise).px(k, y + 4, turquoise).vl(k - 1, y + 7, 2, ivory);
        A.ell(k, y + 18, 4, 3, '#cb784a').ell(k, y + 17, 4, 2, gold);
        for (const i of [-1, 2]) A.line(k + i, y + 15, k + i - 1, y + 17, '#af6340');
        bar(6, n.water, '#33bcbb', '#93fae7');
        bar(16, n.food, '#e89b47', '#ffe399');
    }

    // Keep the back wall available for the player to look at. The field
    // compass and the full description are still one press of T away.
    function roomVitals(g,a,y){
        const label=clockStr(),w=Txt.width(label)+54,x=5;
        plate(a,x,y,w,17,'#897565');
        Txt.draw(g,label,x+6,y+3,{col:ivory});
        const n=needs();
        for(const [index,v,col] of [[0,n.water,turquoise],[1,n.food,gold]]){
            const bx=x+w-30, row=y+4+index*6;
            a.r(bx,row,24,3,slate).r(bx,row,Math.max(0,Math.min(24,Math.round(.24*v))),3,v<=20?'#fc8062':col);
            if(index)a.ell(bx-6,row+1,3,2,gold).hl(bx-7,row,3,ivory);
            else a.ell(bx-6,row+1,2,2,turquoise).vl(bx-6,row-2,3,turquoise);
            for(const dx of [8,16])a.vl(bx+dx,row,3,ink);
        }
    }
    function roomGoal(q,top,wideVitals=false){
        const stacked=Game.VW<(wideVitals?254:225);
        const maxW=Game.VW-(stacked?10:Txt.width(clockStr())+(wideVitals?107:70));
        const label=q.facing&&!Game.set.names?q.detail:q.title;
        const title=Txt.width(label)+27<=maxW?label:Txt.width(q.label)+27<=maxW?q.label:'Goal';
        // Outside the target room the pin points to a way out. Name it
        // so the distance cannot be mistaken for the distance to the clue.
        const exit=q.nav.exit?(Game.map.up?'Ladder':'Exit'):'';
        const detail=q.facing?'':exit?exit+'  '+q.bearing:q.bearing;
        const sign=detail&&Txt.width(title)+Txt.width(detail)+42<=maxW?detail:exit&&Txt.width(title)+Txt.width(exit)+42<=maxW?exit:'';
        const key=Txt.width(title)+Txt.width(sign)+54<=maxW;
        const width=Txt.width(title)+25+(sign?Txt.width(sign)+10:0)+(key?17:0);
        return {x:Game.VW-5-width,y:top+(stacked?(wideVitals?29:19):0),width,height:17,title,sign,key,strip:true};
    }

    // A fixed compass rose. The gold half of the needle always points at the tracked task.
    const letters = [
        ['1001','1101','1111','1011','1001'], ['111','100','110','100','111'],
        ['111','100','111','001','111'], ['10001','10001','10101','10101','01010'],
    ];
    function compass(g, A, t, main) {
        const x = Game.VW - 29, y = Game.VH - 30, p = Game.player;
        const dx = t && t.x - p.x, dy = t && t.y - p.y;
        const a = Math.atan2(dx, -dy), d = Math.hypot(dx, dy);
        const near = t && !t.exit && d < (t.sweep ? 3 : 1.5) * TILE;
        if (t && Game.VW>212 && (!Detector.on || Game.VW>280)) {
            const head = ['N','NE','E','SE','S','SW','W','NW'][Math.round(4 * a / Math.PI + 8) % 8];
            const label = main ? 'T Guide' : t.exit ? 'Door' : near ? (t.sweep ? (Detector.on ? 'Sweep' : 'Q  Sweep') : 'Here') : head + '  ' + Math.round(d / TILE) + ' m';
            const len = Txt.width(label);
            plate(A, x - 38 - len, y - 8, len + 13, 18);
            Txt.draw(g, label, x - 32 - len, y - 5, {col: near ? turquoise : ivory});
        }
        A.ell(x, y + 1, 22, 22, ink).ell(x, y, 21, 21, brass).ell(x, y - 1, 20, 20, gold);
        A.ell(x, y, 19, 19, ink).ell(x, y, 12, 12, '#52637a').ell(x, y, 11, 11, slate);
        for (let i = 1; i < 16; i++) {
            if (i % 4 === 0) continue;
            const ang = i * Math.PI / 8;
            const dot = r => [x + Math.round(Math.sin(ang) * r), y - Math.round(Math.cos(ang) * r)];
            A.line(...dot(i % 2 ? 17 : 14), ...dot(18), i % 2 ? brass : gold);
        }
        letters.forEach((rows, dir) => {
            const lx = x + [-2, 14, -1, -18][dir], ly = y + [-18, -2, 14, -2][dir];
            rows.forEach((s, j) => { for (let i = 0; i < s.length; i++) if (s[i] === '1') A.px(lx + i, ly + j, dir ? ivory : turquoise); });
        });
        if (!t) return diamond(A, x, y, brass);
        const ux = Math.sin(a), uy = -Math.cos(a);
        if (near) {
            A.ell(x, y, 4, 4, turquoise).ell(x, y, 2, 2, ink).px(x, y, ivory);
        } else {
            const pt = (f, r) => [Math.round(x + ux * f - uy * r), Math.round(y + uy * f + ux * r)];
            A.poly([pt(-9,0), pt(0,4), pt(0,-4)], '#54999d');
            A.poly([pt(12,0), pt(0,4), pt(0,-4)], '#fa9745');
            A.poly([pt(12,0), pt(0,0), pt(0,-4)], '#ffe8a1');
            A.ell(x, y, 2, 2, ink).px(x, y, ivory);
        }

        if (Tracker.flashT > 0 && (still() || Tracker.flashT > 0.8 || (Tracker.flashT * 4 | 0) % 2)) {
            const [px,py] = GizaLens.project(p.x-Game.cam[0],p.y-Game.cam[1]-20);
            const r = Math.min(30, Math.max(10, py - (goalBox && px>goalBox.x-49 ? goalBox.y+goalBox.height+24 : 24))) + (still() ? 0 : Math.sin(Game.time * 8) * 2);
            const arrow = (front, side) => [Math.round(px + ux * (r + front) - uy * side), Math.round(py + uy * (r + front) + ux * side)];
            for (const i of [0, 2]) A.poly([arrow(20-i, 0), arrow(i, 11-i), arrow(5+i, 0), arrow(i, -11+i)], i ? gold : ink);
            A.poly([arrow(18,0), arrow(7,0), arrow(2,-9)], ivory);
        }
    }

    function hints(g, A, available) {
        if (available<80) return;
        const keys = available<210 ? (available<129 ? [['M','Map'],['Space','Talk']] : [['WASD','Move'],['M','Map'],['Space','Talk / look']]) : [[available<288?'WASD':'WASD / arrows','Move'],['Shift','Run'],['V','Sneak'],['Space',available<258?'Look/talk':'Look / talk'],['M','Map'],['Esc','Menu']];
        const split = keys.reduce((sum,[k,l]) => sum + Txt.width(k) + Txt.width(l) + 22, 0) > available;
        const rows = [[]], widths = [0];
        for (const [k, l] of keys) {
            const n = Txt.width(k) + 8, len = n + 4 + Txt.width(l);
            let i = rows.length - 1;
            if (widths[i] && (widths[i] + len + 10 > available - 10 || (split && !i && k === 'Space'))) {
                rows.push([]); widths.push(0); i++;
            }
            const x = widths[i] ? widths[i] + 10 : 0;
            rows[i].push({k, l, x, n}); widths[i] = x + len;
        }
        const w = Math.max(...widths), h = rows.length * 17 + 5, y = Game.VH - 7 - h;
        plate(A, 7, y, w + 11, h, '#587286');
        rows.forEach((row, i) => {
            for (const {k, l, x, n} of row) {
                const left = 12 + x, top = y + 4 + i * 17;
                A.r(left, top + 1, n, 12, '#295560').r(left + 1, top, n - 2, 14, '#295560').hl(left + 1, top, n - 2, '#50928f');
                Txt.draw(g, k, left + 4, top + 1, {col: turquoise});
                Txt.draw(g, l, left + 4 + n, top + 1, {col: ivory});
            }
        });
    }
    // The engine finds targets before laying out the compass and objective.
    // Defer the label until this frame's geometry is known, especially when
    // leaving a room. An interaction takes priority over a nearby doorway.
    const tags=[];
    let labels=[];
    function tag(g,label,cx,cy) { tags.push({label,cx,cy}); }
    function drawTag(g,A,tag,top,search,slim){
        if(!tag || GizaIntrusion.busy() || GizaTransit.riding() || GizaTransit.mounted()) return;
        const {label,cx,cy}=tag, door=label.startsWith('▲ ');
        if(search && (Search.seeing || Search.sus>.02 || Game.target?.id==='vigil_seam'))return;
        const key=door?'▲':'Space', kw=Txt.width(key)+8;
        let text=door?label.slice(2):label;
        if(Txt.width(text)+kw+21>Game.VW){
            while(text.length && Txt.width(text+'…')+kw+21>Game.VW)text=text.slice(0,-1);
            text+='…';
        }
        const w=Txt.width(text)+kw+17;
        const x=Math.max(2,Math.min(Game.VW-w-2,Math.round(cx-w/2)));
        let y=Math.max(top,Math.round(cy)-22);
        if(x<128)y=Math.max(top+(slim?20:29),y);
        if(goalBox && x+w>=goalBox.x)y=Math.max(y,goalBox.y+goalBox.height+3);
        const pin=Math.min(x+w-6,Math.max(x+6,Math.round(cx)));
        const color=door?gold:turquoise;
        plate(A,x,y,w,19,door?'#c2905f':'#4a938d',ink);
        A.r(x+3,y+3,kw,13,door?'#553c30':'#1a4b54').hl(x+3,y+15,kw,door?brass:'#317578');
        Txt.draw(g,key,x+7,y+4,{col:color});
        Txt.draw(g,text,x+kw+9,y+4,{col:ivory});
        A.poly([[pin-4,y+19],[pin+4,y+19],[pin,y+23]],color);
        labels.push({x,y,w});
    }

    // Line readings are attached to scenes, not page numbers. Text wraps
    // differently at each zoom and for longer player names.
    const readings = {
        c1a_arr_late: 'angry', c1a_arr_wages: 'tense', c1a_woke: 'tense',
        c1a_hana_key: 'warm', c1a_hana_done: 'warm', c1a_hana_amulet: 'surprised',
        c1a_mina: 'sad', c1a_mina_thanks: 'warm', c1a_rais_photo: 'sad',
        c1a_pay_paid: 'warm', c1a_pay_delay: 'sad', c1a_pay: 'tense',
        c1a_lq_mother: 'surprised', c1a_lq_paid: 'tense', c1a_lq_wages: 'tense',
        c1a_lq_wages2: 'tense', c1a_lq_key: 'tense', c1a_lq_confront: 'tense',
        c1a_saber: 'warm', c1a_saber_know: 'warm', c1a_saber_told: 'tense',
        c1a_hamid: 'angry', c1a_hamid_tool: 'surprised', c1a_hamid_fixed: 'warm',
        c1a_farouk_tea: 'warm', c1a_farouk_car: 'tense', c1a_rais_miriam: 'sad',
        c1a_lena_confront: 'tense', c1a_lena_book: 'tense', c1a_watcher_talk: 'tense',
        c1a_call_amira: 'surprised', c1a_call_amira2: 'tense', c1a_exit_legal: 'tense'
    };
    function reading(line, reply) {
        if (/get out of my camp|pay the men with it|where did the money|stop touching/i.test(line)) return 'angry';
        if (/welcome|ahlan|kindly|thank you|goodnight|smiles?|grins?|sit, ya|help you|masa' el-kheir/i.test(line)) return 'warm';
        if (/scared|police|stranger|torch|listen to me|four days|car on the east|before anybody|wages|disappeared|warn|trouble|broke in/i.test(line)) return 'tense';
        if (/did not leave|went missing|boots by|not sleep|sorry|last week|died/i.test(line)) return 'sad';
        if (/where did you|what makes you|stares?|surprise|!/i.test(line)) return 'surprised';
        return (!reply && readings[Story.cur]) || 'neutral';
    }

    // Keep the typewriter's original count. Rejoining a line adds a space
    // that was never included in Dlg.len(), so map that space back to its
    // source boundary instead of changing the dialogue engine's timing.
    function readingAt(layout) {
        let n = Math.floor(Dlg.shown);
        for (const end of layout.breaks) if (n >= end) n++;
        const text = layout.text.slice(0, n);
        const speaking = layout.unquoted || ((layout.earlier + (text.match(/"/g) || []).length) & 1);
        return { n, talking: !!speaking && n < layout.text.length && !/[.,!:?…]$/.test(text), mood: reading(text, false) };
    }
    // Sizes for the lower speaker card and the raised response panel. The
    // camera reads the same layout, leaving the cast visible beside replies.
    const size = 80, card = size + 8, margin = 6;
    let current;
    function layout() {
        const W = Game.VW, H = Game.VH, page = Dlg.pages[Dlg.page];
        if (current && current.page === page && current.W === W && current.H === H) return current;
        // A few scripted paragraphs switch voices inside one scene.
        const playerLine = Story.cur === 'c1a_watcher_talk' && /^"(Routine, at |Who in Cairo)/.test(page[0]);
        const raisLine = Story.cur === 'c1a_lq_paid' && /^The Rais hands/.test(page[0]);
        const speaker = playerLine ? '__player__' : raisLine ? 'Rais Abdallah' : Dlg.speaker;
        const portrait = speaker && W >= 284 && typeof GizaPortraits !== 'undefined' && GizaPortraits.has(speaker);
        const w = W - margin*2, text = page.join(' ');
        const lines = Txt.wrap(text, w - (portrait ? card + 23 : 26));
        const breaks = [];
        for (let i = 1, offset = 0; i < page.length; i++) {
            offset += page[i-1].length;
            breaks.push(offset++);
        }
        const earlier = Dlg.pages.slice(0, Dlg.page).join(' ').split('"').length - 1;
        const unquoted = !Dlg.pages.some(part => part.some(s => s.includes('"')));
        const h = portrait ? Math.max(card, 28 + lines.length*12) : 18 + Math.max(Dlg.LINES, lines.length)*13;
        const y = H - h - margin, top = !portrait && speaker ? y - 14 : y;
        const out = current = {W,H,w,h,y,top,page,text,lines,breaks,earlier,unquoted,portrait,speaker};
        if (!Dlg.choices || Dlg.page < Dlg.pages.length-1) return out;
        const bottom = top - 5, room = bottom - 6;
        const player = portrait && Dlg.choices.length > 1 && room >= card;
        const space = W - 2*margin - (player ? card : 0);
        const maxW = Math.min(space-27, Math.round(W * (player ? .41 : .6)));
        const rows = Dlg.choices.map(s => Txt.wrap(s, maxW));
        const widths = rows.map(row => Math.max(...row.map(s => Txt.width(s))));
        const name = PC.name, labelW = Txt.width(name) + 34;
        const width = Math.min(space, Math.max(...widths.map(w => w+27), player ? Math.max(136,labelW) : 60));
        const x = W - margin - width - (player ? card : 0);
        const head = player ? 22 : 5, heights = rows.map(r => 12*r.length+(room < 100 ? 4 : 5));
        out.choice = {rows, heights, width, x, player, bottom, room, head, name};
        return out;
    }
    function focalPoint() {
        const {top,W,choice} = layout();
        // Compose the last page once. The replies appear in the empty
        // space beside the speaker without a second pan at the last word.
        if (choice) {
            const left=GizaMemory.witness() && top>=105 && W>=345 && choice.x>=157 ? 70 : 0;
            return [Math.round(left+(choice.x-left)*.51), Math.round(top*.5)];
        }
        return [Math.round(W*.48), Math.round(top*.5)];
    }

    // Framed miniature, under a turquoise arch with inlaid gold stars.
    // The warm counter-light and crossed ridges repeat the arrival skyline.
    const backdrops = [];
    function backdrop(player) {
        const i = player ? 1 : 0;
        if (backdrops[i]) return backdrops[i];
        const [canvas,g] = mk(size,size), A = pa(g);
        const a = player ? '#223661' : '#10435c', b = player ? '#c77963' : '#27a09d';
        A.r(0,0,size,size,ink);
        for (let y=0; y<size; y++) A.hl(0,y,size,mix(a,b,Math.min(1,y/60)));
        for (let j=0; j<38; j++) A.px(Math.floor(hash2(j,47)*size),Math.floor(hash2(j,81)*44),j%4 ? '#b9d7d1' : ivory);
        A.ell(40,43,35,35,player?'#c07860':'#268484').ell(40,43,34,34,player?'#a45650':'#217679');
        A.ell(40,43,32,32,player?'#ef9962':'#d49c4b').ell(40,43,31,31,player?'#dd7555':'#c88948');
        for (let j=0; j<13; j++) {
            const x = Math.round(40+37*Math.cos(j*Math.PI/12)), y = Math.round(43-37*Math.sin(j*Math.PI/12));
            A.px(x,y,gold);
        }
        for (const [x,y,w] of [[3,33,9],[0,37,17],[64,42,15],[68,46,12]]) A.hl(x,y,w,player?'#feb479':'#81ddd0');
        A.poly([[0,69],[0,55],[12,47],[20,59],[50,68],[65,55],[80,49],[80,79],[0,79]],'#204464');
        A.poly([[0,79],[0,60],[12,63],[30,74],[66,66],[80,59],[80,80]],'#132742');
        for (const x of [7,72]) {
            diamond(A,x,17,gold); A.px(x,17,ivory);
            A.px(x,13,gold).px(x,21,gold);
        }
        return backdrops[i] = canvas;
    }
    function portrait(g, A, x, y, speaker, talking, mood, player) {
        g.drawImage(backdrop(player), x, y);
        GizaPortraits.draw(g, x, y, size, speaker, talking, mood, still()?1:Game.time, player);
        A.hl(x-1,y-1,82,brass).hl(x-1,y+80,82,brass);
        for (const u of [x-1,x+80]) A.vl(u,y,80,brass);
        // Square corner inlays on the four corners of each miniature.
        for (const [u,s] of [[x,1],[x+79,-1]]) for (const [v,k] of [[y,1],[y+79,-1]]) {
            A.line(u+s*6,v-k,u-s,v+k*6,ink).line(u+s*5,v-k,u-s,v+k*5,gold);
            for(let i=0;i<5;i++) A.line(u-s,v+i*k,u+(3-i)*s,v+i*k,ink);
            A.px(u+s,v+k,turquoise);
        }
    }

    function heading(g,A,x,y,w,name,player,position) {
        const color = player ? turquoise : gold;
        GLYPHS[player ? 0 : 7](A,x+8,y+6,color);
        Txt.draw(g,name,x+21,y+5,{col:ivory});
        let end=x+w-9;
        if (!player && Dlg.pages.length > 1 && Dlg.pages.length*8 < w - Txt.width(name) - 46) {
            for (let i=Dlg.pages.length-1;i>=0;i--,end-=8) {
                if (i===Dlg.page) diamond(A,end,y+11,color);
                else A.r(end-1,y+10,3,3,i<Dlg.page?brass:'#526578');
            }
        }
        const start=x+Txt.width(name)+29;
        if (position && end-start > Txt.width(position)) {
            Txt.draw(g,position,end,y+5,{align:'right',col:turquoise});
            end -= Txt.width(position)+7;
        }
        if (end-start > 9) {
            A.hl(start,y+11,end-start-3,'#496174').hl(start,y+11,4,brass);
            A.px(end-4,y+10,brass).px(end-4,y+12,brass);
        }
    }
    // Hassan shows how the bus crew saved a seat. Wait for the line about
    // the glass before revealing it, even when the page breaks differently.
    function teaInsert(g,A,box) {
        if(Story.cur!=='memory_glass' && Story.cur!=='memory_catch')return;
        if(box.top<148 || box.W<345 || (Dlg.choosing() && box.choice.rows.length>1))return;
        const read=Dlg.pages.slice(0,Dlg.page).flat().join(' ')+' '+box.text.slice(0,Math.floor(Dlg.shown));
        if(!read.includes('upside down'))return;
        const t=still()?1:Game.time;
        g.save();
        g.translate(box.W-160,10);
        plate(A,0,0,153,93,brass,ink);
        for(let j=0;j<85;j++)A.hl(4,4+j,145,mix('#20233d','#ba5e40',j/86));
        for(let j=0;j<28;j++) {
            const x=7+Math.floor(hash2(j,3)*136),y=8+Math.floor(hash2(j,17)*52);
            A.ell(x,y,j%3,1,j%3?'#f69d5c32':'#ffb056ad');
        }
        A.ell(77,68,68,19,'#382136').ell(76,64,68,19,'#794344')
            .ell(76,61,68,19,'#ffbc60').ell(76,60,67,18,'#613440')
            .ell(76,60,64,17,'#dd7f42').ell(76,60,60,15,'#9e4e32');
        for(let j=0;j<40;j++){
            const x=76+Math.round(Math.cos(j*Math.PI/20)*62),y=60+Math.round(Math.sin(j*Math.PI/20)*16);
            A.hl(x-1,y,2,j<20?ivory:gold);
        }
        for(const [x,y] of [[52,50],[94,50],[29,61],[120,61]]){
            for(let j=0;j<16;j++){
                const v=(j+Math.floor(t*11))%16,u=x+Math.round(2*Math.sin(v*.48+t*3+x));
                A.hl(u,y-30-v,v<5?2:1,v<11?'#fcecc884':'#f5ddcc55');
            }
            A.ell(x,y,14,4,'#4c222c').ell(x,y-1,13,4,'#e7ad6d').ell(x,y-2,11,3,'#91523c')
                .poly([[x-12,y-26],[x+12,y-26],[x+8,y],[x-8,y]],ink)
                .poly([[x-11,y-26],[x+11,y-26],[x+7,y-1],[x-7,y-1]],'#c27851')
                .poly([[x-9,y-20],[x+9,y-20],[x+6,y-3],[x-6,y-3]],'#6d1926')
                .ell(x,y-26,11,3,'#ffda87').ell(x,y-26,10,2,'#8e4d43')
                .ell(x,y-20,9,2,'#ee6322').ell(x,y-20,7,1,'#8e2113')
                .line(x-9,y-24,x-7,y-7,'#ffdc8c').line(x+8,y-18,x+5,y-5,'#ff8034')
                .hl(x-5,y-4,10,'#d44d1f').hl(x-6,y-27,8,ivory);
        }
        // Upside-down fifth tumbler in the foreground with cold sky in the facets.
        A.ell(76,69,19,5,'#562635')
            .poly([[67,38],[85,38],[90,67],[62,67]],'#342942')
            .poly([[68,39],[84,39],[89,67],[63,67]],'#7594a4')
            .poly([[70,41],[81,41],[84,66],[67,66]],'#496376')
            .poly([[69,42],[74,42],[69,64],[65,64]],'#8fdfdf')
            .ell(76,67,14,4,'#c2fbf9').ell(76,66,12,3,'#375969')
            .ell(76,39,9,3,'#b1ece7').ell(76,38,7,2,'#507888')
            .hl(71,38,8,ivory).hl(70,67,9,'#8fe0d3')
            .line(69,42,66,60,'#fcfbdb').line(83,45,86,62,'#aad8ca');
        for(const [x,y] of [[65,55],[83,38]]) A.hl(x-2,y,5,ivory).vl(x,y-2,5,ivory);
        g.restore();
    }
    // Hold the second actor in the shot across a change of speaker. The
    // smaller, unlit frame belongs to the listener, never a second subtitle.
    function listener(g,A,box) {
        const cast=GizaMemory.witness();
        if(!cast || box.top<105 || box.W<345) return;
        if(Dlg.choosing() && box.choice.x<157) return;
        const [name,mood]=cast, x=7, y=box.top-81;
        plate(A,x,y,63,76,brass,ink);
        g.save();
        g.imageSmoothingEnabled=false;
        g.drawImage(backdrop(false),x+3,y+3,57,57);
        GizaPortraits.draw(g,x+3,y+3,57,name,false,mood,still()?1:Game.time);
        g.restore();
        A.r(x+3,y+3,57,57,'rgba(18,36,56,.19)').hl(x+3,y+60,57,brass);
        Txt.draw(g,name,x+31,y+62,{col:gold,align:'center'});
        const end=x+31;
        for(const u of [end-6,end,end+6]) diamond(A,u,y-6,ivory);
    }
    function dialogue(g, A) {
        const box = layout(), {w,h,y,speaker,top} = box, x=margin;
        teaInsert(g,A,box);
        listener(g,A,box);
        const leftTime=GizaMemory.clock();
        const name = speaker === '__player__' ? PC.name : speaker;
        const read = readingAt(box), textX = x+(box.portrait ? card+9 : 13);
        const body = box.portrait ? y+22 : y+1;
        const left = box.portrait ? x+card : x+1, right = x+w-1;
        plate(A, x, y, w, h, ink, ink);
        if (box.portrait) {
            plate(A,x+1,y+1,w-2,h-2,gold,ink);
            portrait(g,A,x+4,y+4,speaker,read.talking,GizaMemory.bearing(speaker,read.mood),false);
            heading(g,A,left,y,right-left,name,false,leftTime===null?'':'Silence in '+Math.ceil(leftTime)+' s');
        } else if (speaker) {
            plate(A, x+7, y-14, Txt.width(name)+29, 18, gold, ink);
            GLYPHS[7](A,x+14,y-10,turquoise);
            Txt.draw(g,name,x+25,y-11,{col:ivory});
        }
        const height = y+h-1-body;
        plate(A,left,body,right-left,height,gold,'#f8eccd');
        if(leftTime!==null) {
            const len=right-left-6, t=Math.round(len*leftTime/10);
            A.r(left+3,body-3,len,2,slate).r(left+3,body-3,t,2,leftTime>3?turquoise:'#ffa872');
        }
        A.hl(left+3,body+2,right-left-6,'#fffadb').hl(left+3,y+h-3,right-left-6,'#dfbf8a');
        if (!box.portrait) for (const at of [left+5,right-6]) {
            A.vl(at,body+10,height-20,'#dfb974');
            for (const row of [body+6,y+h-8]) diamond(A,at,row,'#bb854b');
        }
        let n = read.n;
        const dy = box.portrait ? 12 : 13;
        const first = body + (box.portrait ? Math.min(9,Math.floor((height-box.lines.length*dy)/2)-1) : 6);
        for (const [i,line] of box.lines.entries()) {
            Txt.draw(g,line.slice(0,Math.max(0,n)),textX,first+i*dy,{col:ink});
            n -= line.length + 1;
        }
        messageBottom = top-4;
        if (Dlg.choosing()) choices(g,A,box.choice);
        else if (Dlg.shown >= Dlg.len()) {
            const mx = x+w-12, my = y+h-9 + (still()?0:Math.round(Math.sin(Dlg.t * 6)));
            A.poly([[mx-4,my],[mx+5,my],[mx,my+5]], '#12696a');
        }
    }
    // Long response lists scroll around the current choice. The selected
    // answer drives the player's expression without changing the selection.
    function choices(g,A,c) {
        const {rows,heights,x,width,player,bottom,room,head,name} = c;
        const focus = Dlg.csel;
        let first=0, last=rows.length-1, needed=head+5+heights.reduce((a,b)=>a+b,0);
        while (needed>room && last>first) {
            if (last-focus>focus-first) needed-=heights[last--];
            else needed-=heights[first++];
        }
        const height=Math.max(player ? card : 0,needed), y=bottom-height;
        messageBottom=y-4;
        const edge = player ? turquoise : gold;
        plate(A,x,y,width+(player?card:0),height,ink,ink);
        plate(A,x+1,y+1,width+(player?card:0)-2,height-2,edge,ink);
        if (player) {
            portrait(g,A,x+width+4,y+4+((height-card)>>1),'__player__',false,reading(Dlg.choices[focus],true),true);
            const position = first || last < rows.length-1 ? (focus+1)+'/'+rows.length : '';
            heading(g,A,x,y,width,name,true,position);
        }
        let yy = y+head+2+Math.floor((height-needed)/2);
        for (let i=first;i<=last;i++) {
            const selected = i===focus;
            if (selected) {
                A.r(x+5,yy-2,width-9,heights[i]-1,'#205660');
                A.vl(x+4,yy-2,heights[i]-1,edge).px(x+5,yy-2,edge);
                A.poly([[x+9,yy+1],[x+15,yy+6],[x+9,yy+11]], gold);
            }
            rows[i].forEach((s,j)=>Txt.draw(g,s,x+19,yy+j*12,{col:selected?'#fff8d9':'#c7dbdd'}));
            yy += heights[i];
        }
        if (first) A.poly([[x+width-13,y+6],[x+width-6,y+6],[x+width-10,y+3]], gold);
        if (last<rows.length-1) A.poly([[x+width-13,bottom-6],[x+width-6,bottom-6],[x+width-10,bottom-3]], gold);
    }

    // Keep the upper right for one actionable lead. A pin on the actual
    // doorway / person uses the same projection as name tags and dialogue.
    let goalBox = null;
    function goalLayout(q,top) {
        if(!q || Game.set.objective===2) return null;
        if(!Game.map.outdoor && Tracker.flashT<=0)return roomGoal(q,top);
        const w=Game.VW, compact=Game.set.objective===1 || Game.VH<212 || Game.map.depths;
        const stacked=w<299, width=Math.min(187,w-(stacked?14:139));
        const y=top+(stacked?29:0), x=w-width-7;
        const title=Txt.wrap(q.title,width-16);
        const lines=compact && !q.facing && !(q.near && Game.VH>=212) ? [] : Txt.wrap(q.detail,width-16);
        const height=22+12*(title.length+lines.length);
        return {x,y,width,height,title,lines};
    }
    function pin(A,x,y,lit) {
        for(let r=6;r>=0;r--) {
            const n=6-r;
            A.hl(x-n,y-r,2*n+1,ink).hl(x-n,y+r,2*n+1,ink);
        }
        const face=lit?turquoise:gold;
        A.poly([[x,y-5],[x+5,y],[x,y+5],[x-5,y]],face)
            .line(x-4,y,x,y-4,ivory).line(x+4,y,x,y+4,lit?'#269490':'#be7338');
        diamond(A,x,y,ink);A.px(x,y,face);
    }
    function drawGoal(g,A,q,box) {
        const {x,y,width,height,title,lines}=box;
        const rim=q.facing ? turquoise : brass;
        const [u,v]=GizaLens.project(q.nav.x-Game.cam[0],q.markY-Game.cam[1]);
        const px=Math.round(u),py=Math.round(v+(still()?0:1.5*Math.sin(Game.time*3)));
        if(!q.facing && !(q.nav.door&&labels.length) && !labels.some(l=>px>l.x-7&&px<l.x+l.w+7&&py>l.y-10&&py<l.y+30) && px>=8 && px<Game.VW-8 && py>10 && py<Game.VH-25 &&
            !(px>=x-6 && py<y+height+6) && !(px<128 && py<40)) {
            pin(A,px,py,q.near);
            A.poly([[px-3,py+7],[px+4,py+7],[px,py+11]],ink).hl(px-1,py+8,3,q.near?turquoise:gold);
        }
        if(box.strip){
            plate(A,x,y,width,height,rim);
            if(!q.facing&&!q.near&&Game.map.outdoor) {
                const a=Math.atan2(q.nav.y-Game.player.y,q.nav.x-Game.player.x);
                const pt=(f,r)=>[x+10+Math.round(Math.cos(a)*f-Math.sin(a)*r),y+8+Math.round(Math.sin(a)*f+Math.cos(a)*r)];
                A.ell(x+10,y+8,7,7,slate).poly([pt(6,0),pt(-4,4),pt(-2,0),pt(-4,-4)],gold)
                    .line(x+10,y+8,...pt(5,0),ivory);
            } else pin(A,x+10,y+8,q.facing);
            Txt.draw(g,title,x+20,y+3,{col:ivory});
            let right=x+width-6;
            if(box.key){
                A.r(right-10,y+3,11,11,slate).hl(right-10,y+13,11,brass);
                Txt.draw(g,'T',right-5,y+3,{align:'center',col:gold});
                right-=16;
            }
            if(box.sign)Txt.draw(g,box.sign,right,y+3,{align:'right',col:turquoise});
            return;
        }
        plate(A,x,y,width,height,rim);
        A.r(x+3,y+2,width-6,14,'#253c51').hl(x+4,y+16,width-8,'#435267');
        pin(A,x+11,y+9,q.facing);
        const head=Txt.width(q.bearing)+Txt.width('MAIN GOAL')+36<=width?'MAIN GOAL':'GOAL';
        if(width>=Txt.width(head)+Txt.width(q.bearing)+33)
            Txt.draw(g,head,x+21,y+3,{col:gold});
        Txt.draw(g,q.bearing,x+width-8,y+3,{col:turquoise,align:'right'});
        let ty=y+18;
        for(const l of title){Txt.draw(g,l,x+8,ty,{col:ivory});ty+=12;}
        for(const l of lines){Txt.draw(g,l,x+8,ty,{col:q.facing?turquoise:'#bed0da'});ty+=12;}
    }
    // Keep a new lead legible for a few seconds, then leave a single
    // line with the live bearing. T always restores the guide. Only the
    // goal or room changing restarts the timer, never the measured distance.
    let lead, started=0, lastNoticeAt=0;
    function draw(g) {
        const targetTag=tags[0];
        tags.length=0;labels=[];
        const indoors=!Game.map.outdoor, search=Search.near(48);
        const A=pa(g), top=search?33:indoors?3:7;
        messageBottom=Game.VH-56;
        const ride=GizaTransit.riding(), focus=search||GizaIntrusion.busy()||GizaVigil.tailing();
        const q=Dlg.active||ride?null:GizaObjective.current();
        const recall=Tracker.flashT>0;
        const key=q&&Game.map.key+'|'+q.title;
        if(q && (key!==lead || Game.hintT<started)){lead=key;started=Game.hintT;}
        if(!Game.story || Game.arrivalRais)lead=null;
        const age=Game.hintT-started;
        const manual=GizaObjective.manual(q);
        const narrow=Game.VW<305 || Game.VH<212;
        const reduced=!recall && (focus||indoors||narrow||Game.set.objective===1||
            (age>7 && (!q||!q.near||q.facing&&targetTag)));
        const vit=needs(), low=vit.food<=20||vit.water<=20;
        const slim=!low && !recall && (indoors||ride||focus||narrow||age>7);
        const visible=q && Game.set.objective!==2 && (!focus||recall);
        goalBox=visible?(reduced?roomGoal(q,top,!slim):goalLayout(q,top)):null;
        if(Dlg.active) {
            if(Game.arrivalRais && !indoors && !Dlg.choosing())
                place(g,A,Game.VW-Txt.width(area().name)-49,7,area().name);
            dialogue(g,A);
            return;
        }
        if(slim)roomVitals(g,A,top);else vitals(g,A,7,top);
        if(ride){GizaTransit.progress(g);return;}
        if(!focus && Banner.text && Banner.t<3.4) {
            const w=Txt.width(Banner.text)+42;
            let y=top+(slim?20:29);
            if(goalBox && w+12>goalBox.x)y=Math.max(y,goalBox.y+goalBox.height+4);
            if(y+24<Game.VH/2-22 && w<=Game.VW-14) {
                g.save();g.globalAlpha=fade(Math.min(Banner.t/.24,(3.4-Banner.t)/.44));
                place(g,A,7,y,Banner.text);g.restore();
            }
        }
        drawTag(g,A,targetTag,top,search,slim);
        if(goalBox)drawGoal(g,A,q,goalBox);
        Detector.drawHud(g);
        const target=(!q||manual)?Tracker.target():q.nav;
        const guide=target && (recall||manual||Detector.on||(!reduced && !indoors && visible));
        if(target && guide && (!focus||recall) && (!Detector.on||Game.VW>=213)){
            g.save();
            if(!recall&&!manual&&!Detector.on&&!q?.near)g.globalAlpha=fade((7-age)/.55);
            compass(g,A,target,!!q&&!manual&&!!goalBox);g.restore();
        }
        if(!indoors && !focus && Game.hintT<14 && !Detector.on && !Game.arrivalRais){
            g.save();g.globalAlpha=fade((14-Game.hintT)/.6);
            hints(g,A,Game.VW-(guide?121:14));g.restore();
        }
    }

    // Keep the toast and story queue in their original order. During a
    // decision, timed pursuit or lock attempt wait for a free reading slot.
    function notices(g,dt) {
        const elapsed=Game.time-lastNoticeAt;
        lastNoticeAt=Game.time;
        dt=elapsed>0?Math.min(.1,elapsed):dt;
        const toast=Toast.text && Toast.t<=Toast.dur;
        if(!toast&&!Notice.lines.length)return;
        const seen=new Set(toast?[Toast.text]:[]);
        Notice.lines=Notice.lines.filter(line=>{
            if(seen.has(line.text))return false;
            seen.add(line.text);return true;
        });
        const search=Search.near(48);
        if(search && Toast.text==='Torchlight behind the canvas of Miriam’s tent.')Toast.t=Toast.dur+1;
        if(Dlg.active||Game.fade||GizaIntrusion.busy()||search||GizaVigil.tailing())return;
        const line=toast?Toast:Notice.lines[0];
        if(!line)return;
        const A=pa(g), note=line.text;
        let y=goalBox ? goalBox.y+goalBox.height+4 : 7;
        const left=Banner.t<3.4 && Banner.text?Math.max(128,Txt.width(Banner.text)+57):128;
        const width=Math.min(235,Game.VW-44,Math.max(104,Game.VW-left-34));
        const lines=Txt.wrap(note,width);
        const h=lines.length*12+7, w=Math.max(...lines.map(s=>Txt.width(s)))+26;
        const x=Game.VW-w-7;
        if(x<left)y=Math.max(y,Banner.t<3.4?63:37);
        if(labels.some(l=>l.x+l.w>=x && l.y<y+h && l.y+24>=y))return;
        if(y+h>messageBottom)return;
        const time=toast?Toast.dur:Math.min(9,Math.max(3.6,1.35+note.length*.064));
        g.save();g.globalAlpha=fade((time-line.t)/.38);
        plate(A,x,y,w,h,'#56768a');
        diamond(A,x+9,y+9,toast?turquoise:gold);
        lines.forEach((l,i)=>Txt.draw(g,l,x+17,y+3+i*12,{col:ivory}));
        g.restore();
        line.t+=dt;
        if(!toast && line.t>=time)Notice.lines.shift();
    }
    return {draw, tag, notices, focalPoint};
})();
