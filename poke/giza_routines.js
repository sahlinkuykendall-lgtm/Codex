// The night shift. Each short round starts at the actor's original mark.
// The actual person walks, so prompts, camera and quest tracking still agree.
// Timers and hand props belong to this visit, never to the story save.
const GizaRoutines = (() => {
    const states = new WeakMap();
    const { sin, cos, PI, round, floor } = Math;
    const ink = '#2d1e30', iron = '#587087', steel = '#c0e2e7', paper = '#fff2c3', gold = '#ffcc62',
        wood = '#904532', brass = '#d38737', mint = '#47d9b9', smoke = 'rgba(255,249,220,.72)';

    // dx, dy, facing (0 = front), action, time at the station in seconds.
    // Keep door landings, pickups, the kettle and the travelling cast clear.
    const rounds = {
        tariq_talk:     [[0,0,-1,'roll',4.7], [19,16,-1,'direct',3.6]],
        c1a_saber:      [[0,0,1,'pour',4.8], [19,23,1,'serve',3.2]],
        c1a_hana:       [[0,0,-1,'clean',5.6], [-13,-39,1,'catalogue',3.8]],
        c1a_lindqvist:  [[0,0,1,'invoice',3.7], [34,-16,1,'check',4.3]],
        c1a_hamid:      [[0,0,-1,'pin',4.2], [14,-29,1,'rail',5.1]],
        c1a_sayed:      [[0,0,-1,'bridle',4.6], [-31,-32,-1,'hay',3.4]],
        c1a_farouk:     [[0,0,-1,'booth',3.5], [26,6,1,'patrol',5.3]],
        c1a_watcher:    [[0,0,-1,'log',4.3], [5,20,-1,'watch',3.8]],
        c1p_oldwoman:   [[0,0,0,'wick',6.2], [0,0,0,'vigil',3.1]],
        crew1:          [[0,0,1,'break',5.7], [-10,-20,1,'tools',4.3]],
        crew2:          [[0,0,-1,'tools',3.4], [18,10,-1,'break',5.2]],
        crew3:          [[0,0,1,'break',3.2], [22,10,-1,'load',5.4]],
    };

    // Keys are activity names from the board. Positions are offsets from
    // the same map anchors used by the journal and objective compass.
    // A job that needs the regular watch can reuse its usual short round.
    const messages=[[0,0,-1,'slips',6.2],[-53,-70,-1,'slips',.8],[-99,-117,-1,'radio',5.4],[-53,-70,1,'slips',.5]];
    const envelopes=[[0,0,-1,'envelope',5.4],[60,-5,1,'envelope',1.1],[85,-36,1,'sign',5.1],[60,-5,-1,'envelope',1.2]];
    const supper=[[0,0,1,'pour',4.6],[31,-24,1,'meal',2.4],[39,-4,1,'tray',4.8]];
    const handover=[[0,0,1,'book',3.7],[47,-43,1,'radio',4.1],[72,-11,1,'book',6.7]];
    const freight=[[0,0,-1,'pin',4.2],[-46,-14,-1,'rail',3.8],[-90,-35,-1,'pin',6.2]];
    const lists={
        tariq_talk:{
            change:handover,pack:handover,
            supper:[[0,0,-1,'glass',6.2],[15,7,-1,'meal',8.2]],
            night:[[0,0,-1,'book',5.5],[32,-17,1,'radio',5.4]],
            dawn:[[7,-20,-1,'book',6.5],[47,-43,1,'check',6.2]]},
        c1a_saber:{
            supper,change:[[0,0,1,'pour',6],[24,15,1,'serve',4],[-27,-7,-1,'book',4.3]],
            night:[[-47,-3,-1,'glass',4.2],[0,0,1,'pour',6.2],[19,23,1,'serve',4.1]],
            dawn:[[-31,-13,-1,'water',3.4],[0,0,1,'pour',6.7],[20,18,1,'tray',3.8]]},
        c1a_hana:{
            supper:[[0,0,-1,'glass',5.1],[-30,-40,-1,'clean',8.3]],
            change:[[-26,-38,1,'book',6.5],[22,-38,-1,'radio',5.5]],
            night:[[18,-39,-1,'clean',8.7],[-30,-39,-1,'catalogue',6.8]],
            pack:[[-48,-39,1,'clean',5.8],[14,-38,-1,'book',4.6],[0,0,-1,'sack',4.3]],
            dawn:[[-39,-36,-1,'book',6.7],[10,-37,-1,'clean',5.9]]},
        c1a_lindqvist:{
            supper:[[0,0,-1,'glass',6.1],[34,-16,1,'check',4.3]],
            change:[[20,-35,1,'radio',5.1],[57,-18,1,'book',7.1]],
            night:[[34,-16,1,'radio',5.1],[61,18,1,'check',4.8]],
            pack:[[0,0,1,'book',4.9],[34,12,1,'sack',3.7]],
            dawn:[[5,-21,-1,'invoice',4.3],[67,-16,1,'radio',4.9]]},
        c1a_farouk:{
            supper:[[0,0,-1,'glass',5.4],[24,-13,1,'booth',5]],
            change:[[0,0,-1,'radio',5.7],[40,-17,1,'book',5.8]],
            night:[[0,0,-1,'radio',3.4],[39,-8,1,'patrol',2.9],[82,6,1,'book',6]],
            pack:[[0,0,-1,'booth',5.2],[54,4,1,'patrol',5.4]],
            dawn:[[0,0,-1,'radio',4.6],[36,4,-1,'glass',7.2]]},
        c1a_hamid:{work:freight,night:freight,pack:freight,
            change:[[0,0,-1,'radio',4.4],[-39,-27,-1,'rail',6.2]],
            supper:[[0,0,-1,'meal',8.2],[-36,-3,-1,'glass',5.9]]},
        c1a_sayed:{
            supper:[[-22,-46,-1,'water',6.9],[0,-26,-1,'glass',6]],
            night:[[-27,-41,-1,'feed',7.5],[0,-14,-1,'book',5.5]],
            dawn:[[-47,-45,-1,'water',7.6],[0,-28,-1,'bridle',5.4]]},
        crew1:{roll:messages,work:messages,pack:messages,
            supper:[[-25,-25,-1,'tray',4],[-2,-8,1,'meal',6.2]],
            change:[[-7,-18,1,'slips',4.7],[33,-36,1,'book',5.1]],
            night:[[0,0,1,'glass',6.3],[14,-35,1,'slips',5.4]]},
        crew2:{roll:envelopes,change:envelopes,dawn:envelopes,
            supper:[[0,0,-1,'meal',9.3],[4,-27,-1,'glass',5.1]],
            work:[[0,0,-1,'envelope',6.2],[28,-1,-1,'tools',4.5]],
            pack:[[2,-18,-1,'envelope',4.3],[46,2,1,'sign',5.1]]},
        crew3:{roll:[[0,0,1,'coil',6.4],[26,16,-1,'load',3.4]],
            supper:[[-21,8,1,'meal',6.9],[17,8,-1,'glass',7.4]],
            change:[[0,0,-1,'book',3.4],[38,14,-1,'coil',6.7]],
            night:[[0,0,-1,'coil',6.7],[39,17,-1,'load',5.5]],
            pack:[[-23,12,-1,'coil',5.4],[48,13,-1,'load',5.6]]},
        shift_porter:{supper:[[0,0,1,'meal',4.5],[0,-24,1,'water',5.7]]},
    };
    rounds.shift_porter=[[0,0,1,'kettle',4.5],[0,-24,1,'meal',5.7]];
    function plan(key){
        const period=GizaShifts.current()[2];
        // Dressing a hand really takes Adel off heavy work for the night.
        if(key==='crew3'&&sflag('night_adel')&&period!=='supper')return relief;
        return lists[key]?.[period]||rounds[key];
    }
    const relief=[[0,0,1,'wrap',6.3],[26,16,-1,'radio',4.2]];
    function duty(job) {
        const f = Story.s.flags, h = storyHour();
        const late = h < 5, dawn = h >= 3 && h < 7, day = h >= 7 && h < 18;
        const paid = f.payroll === 'paid' || f.payroll === 'confronted', search = f.lena_event === 'searching';
        switch (job) {
            case 'slips': return f.night_invite==='closed'?'radio':'book';
            case 'coil': return 'rope';
            case 'envelope':return paid?'pay':'boat';
            case 'sign':return paid?'receipt':'book';
            case 'roll': return paid ? 'pay' : 'book';
            case 'direct': return search ? 'torch' : dawn ? 'book' : 'talk';
            case 'pour': return f.saber === 'poured' ? 'tray' : 'kettle';
            case 'serve': return f.hamid_fee === 'crew' && !f.crew_meal ? 'meal' : f.saber_cover === 'ledger' ? 'book' : 'tray';
            case 'clean': return f.hana_q === 'done' ? 'pot' : 'sherd';
            case 'catalogue': return search || late && !dawn ? 'torch' : 'book';
            case 'invoice': return search || f.payroll === 'confront_pending' ? 'radio' : 'book';
            case 'check': return !paid && !day ? 'radio' : 'book';
            case 'pin': case 'rail':
                if (search && f.lena_hamid_left > 0) return 'winch';
                if (f.hamid === 'fixed') return job === 'pin' ? 'signal' : 'winch';
                return job === 'rail' && dawn ? 'dig' : 'hammer';
            case 'bridle': return f.mina === 'done' ? 'receipt' : 'rope';
            case 'hay': return f.race || dawn ? 'water' : 'feed';
            case 'booth': return f.farouk_favor === 'tea' ? 'glass' : f.farouk_bribed ? 'radio' : 'book';
            case 'patrol': return day ? 'talk' : f.farouk_bribed && search ? 'radio' : 'torch';
            case 'log': return f.c1a_watcher_log ? 'radio' : 'book';
            case 'watch': return search || f.c1a_watcher_photo ? 'radio' : 'smoke';
            case 'wick': return f.codex ? 'rest' : 'trim';
            case 'vigil': return 'rest';
            case 'break': return f.hamid_fee === 'crew' || dawn ? 'meal' : 'glass';
            case 'load': return paid ? 'sack' : late ? 'glass' : 'talk';
            case 'tools': return paid ? 'hammer' : late ? 'meal' : 'talk';
        }
    }

    // Stay put for anyone approaching to talk. A blocked route always
    // gives way to the player, and retries from here on the next round.
    function step(e, m, dt) {
        let s = states.get(e);
        if (!s) {
            let key = e.id;
            if (e.label === 'Workman') key = 'crew' + (1 + m.people.filter(a => a.label === e.label).indexOf(e));
            const path = rounds[key];
            if (!path || e.lenaEvent || e.walkTo || e.ghost&&key!=='shift_porter') return false;
            const route=plan(key);
            s = { key,x: e.x, y: e.y, path:route, at: 0, t: hash2(e.x,e.y) * route[0][4] * .7, stride: 0, stop: false };
            states.set(e,s);
        }
        if (Dlg.active || Game.fade) return true;
        const p = e.person, player = Game.player;
        const route=plan(s.key);
        if(route!==s.path){
            s.path=route;s.at=0;s.t=0;s.stop=false;
        }
        const chat=GizaSocial.exchange(e);
        if(chat){
            const other=chat.other;
            p.dir=other.x<e.x?DIR.left:DIR.right;
            p.frame=0;p.action=chat.speaker?'talk':'';
            p.pose=chat.speaker?1+floor(Game.time*6)%6:0;
            s.tool='';s.walking=false;
            return true;
        }
        const [dx,dy,side,job,dur] = s.path[s.at];
        const vx = s.x+dx-e.x, vy = s.y+dy-e.y, d = Math.hypot(vx,vy);
        p.frame = p.pose = 0;
        // They can keep working beside you, even if you stand here
        // through the whole shift. Postpone the walk, never the job.
        if (Game.target === e || Math.hypot(player.x-e.x,player.y-e.y) < 33) s.stop = true;
        if (d > .01 && !s.stop) {
            const ds = Math.min(d,dt * (e.id === 'c1a_saber' ? 27 : 20));
            const x = e.x + vx*ds/d, y = e.y + vy*ds/d;
            const busy = q => q !== e && !q.gone && !q.ghost && Math.abs(q.x-x)<16 && Math.abs(q.y-y)<12;
            if (!World.blocked(m,x-6,y-8,12,8) && !busy(player) && !m.people.some(busy)) {
                e.x = x; e.y = e.sortY = y; s.stride += ds;
                p.dir = Math.abs(vx) >= Math.abs(vy) ? (vx < 0 ? DIR.left : DIR.right) : (vy < 0 ? DIR.up : DIR.down);
                s.tool = e.id === 'c1a_saber' ? (s.at ? 'tray' : 'kettle') :
                    e.id === 'c1a_sayed' ? (s.at ? duty('hay') : 'rope') :
                    job === 'load' && duty(job) === 'sack' ? 'sack' : '';
                p.action = s.tool ? 'carry' : 'walk';
                p.pose = floor(s.stride * .5) % 12 + (s.tool ? 1 : 0);
                s.walking = true;
                return true;
            }
            s.stop = true;
        }
        s.walking = false;
        s.tool = duty(job)||job;
        if(s.stop&&d>20)s.tool=s.key==='crew3'&&sflag('night_adel')?'wrap':'';
        if(s.key==='crew3'&&sflag('night_adel')&&s.tool==='load')s.tool='wrap';
        p.dir = side < 0 ? DIR.left : side > 0 ? DIR.right : DIR.down;
        s.t += dt;
        p.action = !s.tool ? '' : s.tool === 'talk' ? 'talk' : s.tool === 'dig' ? 'dig' : s.tool === 'rest' ? '' : 'carry';
        if (p.action === 'talk') p.pose = s.t % 2 < 1.1 ? 1 + floor(s.t * 5.5 % 6) : 0;
        if (p.action === 'dig') p.pose = floor(s.t * 11) % 8;
        const early = storyHour() < 3;
        if (s.t >= dur * (early && job === 'break' ? 1.6 : 1)) {
            s.t = 0; s.at = (s.at + 1) % s.path.length; s.stop = false;
        }
        return true;
    }

    function steam(a,x,y,t) {
        for (let j=0; j<3; j++) {
            const h = (t*6 + 3*j)%9;
            a.vl(x+round(sin(h*1.2+t)),y-floor(h),2,smoke);
        }
    }
    function glass(a,x,y,level=3) {
        a.r(x,y,5,6,ink).r(x+1,y+1,3,4,steel).r(x+1,y+5-level,3,level,'#b94723')
            .px(x+1,y+3,gold).hl(x,y,5,paper).px(x+1,y+1,'#fff');
    }

    function tea(a,t,tool,walking) {
        if (tool === 'tray' || tool === 'meal') {
            a.r(4,-11,16,3,ink).hl(4,-11,16,gold).hl(5,-10,14,brass);
            if (tool === 'meal') {
                a.ell(12,-13,6,3,ink).ell(12,-14,5,2,'#eb9640').ell(12,-13,4,1,wood)
                    .r(7,-14,10,3,mint).hl(8,-12,8,iron).hl(7,-14,10,paper);
                steam(a,13,-17,t);
            } else {
                glass(a,6,-17); glass(a,13,-17);
                steam(a,15,-18,t+.6); steam(a,8,-18,t);
            }
            return;
        }
        if (tool === 'glass') {
            const lift = round(Math.max(0,-cos(t*2))*5);
            a.line(5,-10,6,-11-lift,wood);
            glass(a,5,-14-lift); steam(a,7,-15-lift,t);
            return;
        }
        const pouring = !walking && t>.65 && t<3.6;
        const b = pouring ? -1 : 0;
        a.r(5,-12,5,2,ink).r(7,-14+b,8,8,ink).r(8,-13+b,6,6,brass)
            .hl(8,-13+b,6,paper).r(9,-12+b,2,4,gold).hl(8,-8+b,6,wood)
            .hl(8,-15+b,5,ink).px(10,-16+b,ink).hl(9,-14+b,4,gold);
        a.line(13,-10+b,17,pouring?-12:-14,ink).line(14,-9+b,18,pouring?-11:-13,ink)
            .line(14,-10+b,18,pouring?-12:-14,gold);
        if (walking) return;
        a.ell(19,1,5,1,'rgba(61,30,42,.43)').hl(15,0,9,ink).hl(15,-1,9,gold);
        glass(a,17,-7,Math.min(3,floor(t*.95)));
        if (pouring) {
            a.vl(19,-12,6,wood).vl(20,-11,5,gold).px(19,-12+floor(t*19)%6,paper);
            if (t>2.4) a.hl(18,-8,3,paper).px(18+floor(t*8)%3,-9,paper);
        }
        steam(a,11,-16+b,t);
    }

    function papers(a,t,job) {
        const money = job === 'pay', x = 6, y = -15, col = money ? '#8fdb92' : paper;
        a.r(x,y,11,12,ink).r(x+1,y+1,9,10,wood).r(x+1,y+1,8,9,col)
            .hl(x+3,y,4,iron).hl(x+3,y+1,4,steel);
        for(let i=0;i<3;i++) a.hl(x+2,y+3+i*2,4+i,iron);
        if(money) {
            const b=round(sin(t*4)*2);
            a.r(10+b,-11,10,6,ink).r(11+b,-10,8,4,mint).r(14+b,-10,2,4,iron)
                .hl(12+b,-9,2,paper).px(17+b,-8,paper);
        } else if(job==='receipt') {
            a.line(9,-8,11,-6,'#12706d').line(11,-6,15,-10,'#12706d').r(13,-7,2,2,'#c22d39');
        } else {
            const u = 9+floor(t*8%5), v = -12+floor(t*1.6)%3*2;
            a.line(u,v,u+5,v-6,ink).line(u+1,v,u+6,v-6,ink)
                .line(u+1,v-1,u+5,v-5,gold).px(u+5,v-5,'#ef5641');
        }
    }

    function metal(a,t,tool) {
        if(tool==='signal') {
            const y = -8-round(sin(t*4)*2);
            a.line(6,-10,10,y-4,ink).ell(10,y,8,7,'rgba(97,250,157,.19)')
                .r(7,y-4,7,9,ink).r(8,y-3,5,7,brass).r(8,y-2,5,5,'#38da82')
                .r(9,y-2,2,4,'#f3ffe1').hl(7,y-4,7,paper);
            return;
        }
        if(tool==='winch') {
            a.r(9,-9,3,9,ink).hl(6,-1,10,iron).ell(11,-10,6,6,ink).ell(11,-10,5,5,steel).ell(11,-10,4,4,iron);
            for(let j=0;j<3;j++) {
                const r=t*5+j*PI*2/3;
                a.line(11,-10,11+round(4*cos(r)),-10+round(4*sin(r)),gold);
            }
            a.ell(11,-10,1,1,ink);
            return;
        }
        a.r(8,-5,10,5,ink).r(9,-5,8,3,iron).hl(9,-5,8,steel).r(11,-7,3,3,ink).hl(11,-7,3,steel);
        const f = t*1.23%1, r= -1.23 + 1.51*Math.pow(Math.min(1,f/.72),3);
        const x=6+round(7*cos(r)), y=-10+round(7*sin(r));
        a.line(6,-10,x,y,ink).line(6,-11,x,y-1,gold)
            .r(x-2,y-3,5,6,ink).r(x-1,y-2,3,4,iron).hl(x-1,y-2,3,paper).hl(x-1,y+1,3,steel);
        if(f>.72) for(let i=0;i<4;i++) {
            const n=(f-.72)*4;
            a.px(13+round((3+i*2)*n),-7-round((10-i*3)*n-3*n*n),i%2?gold:'#fffde0');
        }
    }

    function conserve(a,t,pot) {
        // Small sandbag under a fresh join. The gold rim reappears when
        // Hana has enough sherds to assemble a full profile.
        a.ell(13,-2,8,2,ink).ell(13,-3,7,2,'#cf9772').hl(8,-2,9,paper);
        if (pot) {
            a.ell(14,-7,5,5,ink).ell(14,-7,4,4,wood).r(11,-14,7,4,ink)
                .r(12,-13,5,4,'#c25a32').hl(11,-14,7,gold).r(11,-10,3,6,brass)
                .r(10,-9,9,3,ink).hl(10,-8,9,mint).px(13,-9,paper).px(16,-7,paper);
        } else {
            a.poly([[7,-5],[11,-11],[15,-6],[13,-4]],ink)
                .poly([[8,-5],[11,-9],[14,-6],[13,-5]],brass).hl(10,-7,3,mint)
                .line(14,-5,19,-8,ink).line(15,-5,20,-8,gold);
        }
        const x=13+round(3*sin(t*6)), y=pot ? -10 : -7;
        a.line(5,-11,x,y-1,ink).line(5,-12,x,y-2,gold).r(x-1,y-2,3,2,iron).hl(x-1,y,3,paper);
        if(sin(t*6)>.4) a.px(x+2,y-3,paper).px(x+4,y-5,gold);
    }

    function stable(a,t,tool) {
        if (tool === 'rope') {
            const x = 10+round(sin(t*3));
            for(let i=0;i<2;i++) a.ell(x+i,-7,5,6,ink).ell(x+i,-7,4,5,brass).ell(x+i,-7,3,4,ink)
                .ell(x+i,-7,2,3,'#ba8761');
            a.hl(x-2,-12,5,gold).r(x+2,-13,2,5,wood).vl(x+2,-12,3,mint).line(x+4,-10,x+6,-3,ink);
        } else if (tool === 'water') {
            a.line(6,-10,11,-13,ink).line(11,-13,16,-8,ink)
                .r(6,-9,11,9,ink).r(7,-8,9,7,iron).r(8,-8,2,7,steel)
                .hl(6,-9,11,paper).hl(7,-8,9,'#3fadc7').hl(10+round(sin(t*6)*2),-8,3,paper);
        } else if (tool === 'sack') {
            a.ell(10,-7,6,6,ink).ell(10,-7,5,5,'#cf9456').r(8,-14,5,3,wood).hl(8,-11,5,ink)
                .r(6,-9,2,6,gold).hl(7,-7,8,wood).hl(6,-6,9,paper);
        } else {
            for(let i=0;i<7;i++) {
                const x = i*2+round(sin(t*3)), y = -19+i%3;
                a.line(10,-5,x+3,y,ink).line(11,-5,x+4,y,i%2?'#b3be62':gold).vl(x+4,y,3,paper);
            }
            a.r(7,-11,7,3,ink).hl(7,-10,7,'#d94a39');
        }
    }

    function watch(a,t,tool) {
        if (tool === 'torch') {
            const y = round(4*sin(t*1.9));
            a.poly([[12,-11],[51,-4+y],[51,4+y],[12,-9]],'rgba(255,233,131,.19)')
                .ell(51,y,11,4,'rgba(255,237,142,.29)').ell(51,y,7,2,'rgba(255,255,209,.39)')
                .r(6,-12,8,5,ink).r(10,-13,4,7,ink).hl(7,-11,4,iron).vl(12,-12,5,gold).vl(13,-12,5,paper);
        } else if (tool === 'radio') {
            a.r(6,-16,7,9,ink).vl(11,-21,6,ink).vl(10,-20,4,steel).r(7,-14,5,5,iron)
                .hl(7,-14,5,mint).hl(7,-12,4,ink).hl(7,-10,4,ink).px(7,-15,sin(t*9)>0?'#ff7145':paper);
        } else if (tool==='smoke') {
            a.hl(3,-16,6,ink).hl(4,-17,5,paper).r(8,-17,2,2,'#e7482d').px(9,-17,gold);
            steam(a,9,-18,t);
        } else if (tool==='trim') {
            a.line(-5,-10,-12,-6,ink).line(-5,-11,-12,-7,gold).r(-16,-6,8,4,ink)
                .hl(-15,-5,6,brass).hl(-14,-4,4,gold).vl(-12,-8,3,ink);
        }
        if ((tool==='trim' && t>1) || (tool==='rest' && sflag('lamp_diary')==='quiet')) {
            a.ell(-12,-9,6,6,'rgba(255,204,92,.18)').vl(-12,-11+round(sin(t*7)),4,'#fb8b2c')
                .r(-13,-9,2,2,paper).hl(-15,-6,6,gold);
            if(tool==='rest') a.r(-16,-5,8,3,wood).hl(-14,-4,4,gold);
        }
    }

    function props(g,e,cx,cy) {
        const s = states.get(e);
        if (!s || e.walkTo || !s.tool || (Dlg.active && (Game.target === e || e.label === Dlg.speaker || e.id && Game.talkId === e.id))) return;
        const t = s.walking ? s.stride/20 : s.t, job = s.tool;
        g.save();
        g.translate(round(e.x-cx),round(e.y-cy));
        if (e.person.dir === DIR.left) g.scale(-1,1);
        const a = pa(g);
        switch (job) {
            case 'boat': {
                const tip=round(2*sin(t*2.4));
                if(t<1.5)a.r(5,-15,13,9,ink).r(6,-14,11,7,paper).line(6,-14,11,-10,brass).line(11,-10,16,-14,brass);
                else a.poly([[5,-10],[8,-6],[16,-6],[20,-11],[5,-11]],ink)
                    .poly([[5,-11],[9,-7],[16,-7],[19,-11]],paper)
                    .poly([[9,-11],[13+tip,-16],[17,-11]],ink)
                    .poly([[10,-11],[13+tip,-15],[16,-11]],paper).hl(10,-10,7,gold);
                break;
            }
            case 'wrap': a.r(4,-12,7,6,ink).r(5,-11,5,4,paper).vl(7,-11,4,steel).hl(6,-9,3,'#bb5948');break;
            case 'tray': case 'kettle': case 'glass': case 'meal': tea(a,t,job,s.walking); break;
            case 'book': case 'pay': case 'receipt': papers(a,t,job); break;
            case 'hammer': case 'signal': case 'winch': metal(a,t,job); break;
            case 'pot': case 'sherd': conserve(a,t,job==='pot'); break;
            case 'feed': case 'water': case 'rope': case 'sack': stable(a,t,job); break;
            case 'radio': case 'torch': case 'smoke': case 'trim': case 'rest': watch(a,t,job); break;
        }
        g.restore();
    }
    return { step, props, activity:e=>states.get(e) };
})();
