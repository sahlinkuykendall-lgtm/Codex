// Background performers at Giza. Only the draw queue sees them. The camel
// beside the Bedouin shelter keeps its original position and conversation.
const GizaLife = (() => {
    const { round, floor, sin, cos, abs, PI, max, min } = Math, TAU = PI * 2;
    const ink = '#352234', plum = '#522f39', gold = '#ffbf56', linen = '#fff6cf';
    const frames = new Map();
    // Reuse a bounded set of poses, including the matching cast shadows.
    function sprite(key, frame, left, w, h, anchor, draw) {
        const id = key + frame + (left ? 'L' : 'R');
        if (frames.has(id)) return frames.get(id);
        const [c, g] = mk(w, h);
        if (left) { g.translate(w, 0); g.scale(-1, 1); }
        draw(pa(g));
        if (left) g.setTransform(1, 0, 0, 1, 0, 0);
        outline(c, ink);
        const spr = { c, ox: left ? anchor - w : -anchor, oy: 2 - h };
        frames.set(id, spr);
        return spr;
    }

    // One-humped dromedary. The hind hocks point backwards. A walking
    // camel moves the legs on one side together, just out of phase.
    function camel(kind, step, left) {
        return sprite(kind, step, left, 68, 59, 31, A => {
            const walking = kind === 'walk', roaming = walking || kind === 'halt', seated = kind === 'rest';
            const phase = TAU * step / (walking ? 24 : 96);
            const f = step / 96, clip = a => max(0, min(1, a));
            const down = seated ? 1 : roaming ? 0 : min(clip((f - .14) * 10), clip((.85 - f) * 10));
            const bend = down * down * (3 - 2 * down);
            const bob = round(walking ? sin(phase * 2) : cos(phase * 3) * .65);
            const y = 29 + round(15 * bend) + bob;
            const sun = '#ffdfa0', hide = '#dda062', shade = '#b4643c', dark = '#864333';
            // Far feet and knees, then the legs nearest the viewer.
            for (const far of [true, false]) for (const front of [false, true]) {
                const a = phase + (far ? PI : 0) + (front ? .48 : 0);
                const stride = walking ? sin(a) : 0;
                const lift = walking ? round(max(0, cos(a)) * 4) : 0;
                const x = (front ? 40 : 15) + (far ? 2 : -1);
                const foot = x + round(6 * stride) + (front ? -1 : 2);
                const knee = x + round((front ? 1 : -1) * (2 + 4 * bend) + stride * 3);
                const limb = far ? dark : shade, edge = far ? shade : hide;
                const k = round(42 + bend * 10 + bob * .5) - lift;
                const b = 55 - lift - (far ? 2 : 0), toe = round(foot + bend * (front ? -6 : 4));
                A.poly([[x - 4,y-1],[x+5,y-1],[knee+2,k],[knee-2,k+1]], limb);
                A.poly([[x-3,y+3],[x+2,y+5],[knee+1,k],[knee-2,k]], edge);
                A.ell(knee, k, 2, 2, limb).hl(knee-1,k-1,2,edge);
                A.poly([[knee-2,k],[knee+2,k],[toe+1,b],[toe-2,b]], limb);
                A.line(knee-1,k+1,toe-1,b,edge);
                A.r(toe-1,b-1,5,2,dark).hl(toe-2,b,7,plum).hl(toe+1,b-1,2,hide);
                if (bend > .55) {
                    const r = round(6 * bend);
                    A.ell(knee,k-1, r, 2, limb).hl(knee-r+1,k-2,r+1,edge);
                }
            }

            // Tail and barrel, a ridge of coarse hair on the hump.
            const swish = round(sin(phase * (walking ? 1 : 5)) * 2);
            A.line(13,y-6,8,y,shade).line(8,y,6+swish,y+6,dark);
            A.ell(6+swish,y+7,1,2,plum).vl(5+swish,y+7,4,dark);
            A.ell(27,y,18,9,shade).ell(27,y-2,18,8,hide);
            A.ell(15,y+1,6,7,hide).ell(40,y,6,8,hide);
            A.poly([[12,y-4],[17,y-11],[21,y-15],[26,y-17],[30,y-16],[35,y-10],[43,y-6]],hide);
            A.poly([[10,y],[11,y-6],[16,y-8],[12,y-4]],sun);
            A.line(17,y-10,22,y-15,sun).hl(23,y-16,5,sun).hl(25,y-17,2,shade);
            A.hl(12,y-2,3,'#edb775').px(13,y,sun).hl(13,y+4,4,'#edb775');
            A.line(35,y+7,36,y+3,shade).hl(21,y+7,13,dark);

            // The cheek and bridle follow the head, while the base of the
            // neck stays anchored to the moving shoulder.
            const nod = walking ? sin(phase-.2) : sin(phase*4);
            const u = 54 + round(nod * 1.45);
            const v = y - 18 + round((seated ? 2 : 1) * nod + 3 * bend);
            A.poly([[37,y+3],[42,y-4],[46,y-7],[u-4,v],[u+4,v+2],[u-1,v+13],[48,y+3],[42,y+7]],shade);
            A.poly([[39,y+3],[44,y-5],[u-4,v-1],[u+3,v],[u-3,v+13],[46,y+2],[40,y+5]],hide);
            A.line(42,y-4,u-4,v-1,sun).line(42,y-3,u-4,v+2,'#f2bc78');
            A.line(46,y-3,49,y-6,shade).hl(44,y-1,2,shade);
            // Ropes, reins and blanket are visibly different on the three animals.
            const red = roaming ? '#9f5724' : '#ac2733', trim = roaming ? '#99253a' : '#105358';
            const fringe = roaming ? '#ff7261' : '#26c4b1';
            if (!seated) {
                A.poly([[15,y-6],[18,y-12],[34,y-12],[39,y-6],[38,y+3],[16,y+3]],red);
                A.r(17,y-8,20,10,trim).hl(17,y+1,20,gold).hl(18,y-8,18,linen);
                A.hl(18,y-6,18,fringe).hl(18,y-1,18,fringe);
                for (let i=0; i<4; i++) {
                    const q=19+i*5;
                    A.ell(q,y-4,1,1,gold).px(q,y-4,linen);
                    const swing = round(sin(phase*(walking?2:6)+i/3));
                    A.line(q,y+3,q+swing,y+5+i%2,red).px(q,y+3,gold).px(q+swing,y+5+i%2,fringe);
                }
                A.r(16,y-13,21,4,dark).hl(17,y-13,19,gold).hl(17,y-10,19,plum);
                A.r(17,y-15,3,4,shade).r(34,y-16,3,5,dark).hl(33,y-16,5,gold);
                A.line(34,y-10,39,y-4,plum).line(39,y-4,42,y-4,red);
                A.line(42,y-4,u+5,v+4,dark).line(41,y-4,u+4,v+4,gold);
                A.vl(17,y-7,8,shade).vl(18,y-6,6,gold);
            }
            A.line(41,y-5,46,y+1,trim).line(42,y-6,47,y,red);
            A.r(43,y+1,4,3,gold).hl(43,y+4,4,dark).px(44,y+2,linen);
            // Ears, eye, moving lower jaw, red noseband and cheek tassel.
            const ear = sin(phase * 5) > .84 ? -2 : 0;
            A.line(u-1,v-2,u-4+ear,v-6,hide).line(u,v-2,u-3+ear,v-6,shade);
            A.ell(u+1,v,5,4,hide).r(u+3,v,7,4,hide);
            A.hl(u-2,v-3,5,sun).hl(u+4,v+1,5,sun);
            A.hl(u+3,v+3,6,plum).hl(u+2,v+4,7,shade);
            if (!walking && step % 8 < 4) A.hl(u+3,v+5,5,hide);
            A.hl(u+1,v-2,3,dark).hl(u+1,v-1,2,ink);
            if (step % 24 !== 3) A.px(u+1,v,ink).px(u+2,v,linen);
            A.px(u+9,v+1,dark).line(u-3,v-2,u+1,v+3,red);
            A.hl(u+1,v+3,5,red).vl(u+6,v,4,red).px(u+6,v+1,gold);
            A.r(u-1,v+2,2,2,gold).vl(u,v+4,3,fringe);
            A.px(u+swish,v+7,red).line(u,v+6,u+swish,v+7,red);
        });
    }

    const crew = {
        crate: { skin: 2, head: 'turban', face: 'tache', top: CLOTH.faience, legs: CLOTH.brown },
        rail: { task: 'crate', skin: 3, head: 'bandana', headCol: CLOTH.red, top: CLOTH.linen, legs: CLOTH.nile },
        stores: { task: 'crate', skin: 1, head: 'cap', headCol: CLOTH.sand, top: CLOTH.olive, legs: CLOTH.black },
        water: { skin: 3, head: 'skullcap', headCol: CLOTH.linen, top: CLOTH.ochre, legs: CLOTH.indigo },
        well: { task: 'water', skin: 2, head: 'turban', headCol: CLOTH.sand, top: CLOTH.nile, legs: CLOTH.brown },
        pick: { skin: 2, head: 'cap', headCol: CLOTH.ochre, top: CLOTH.nile, legs: CLOTH.sand },
        tea: { skin: 2, head: 'turban', headCol: CLOTH.linen, face: 'beard', top: CLOTH.red, legs: CLOTH.brown },
        kitchen: { task: 'tea', skin: 3, head: 'skullcap', headCol: CLOTH.ochre, top: CLOTH.terracotta, legs: CLOTH.olive },
        lamp: { skin: 3, head: 'turban', headCol: CLOTH.sand, top: CLOTH.faience, legs: CLOTH.black },
    };
    const heads = {};
    function worker(name, frame, left, duty='') {
        return sprite(name+duty, frame, left, 49, 44, 18, A => {
            const job=duty||crew[name].task||name;
            const { top, legs, skin } = crew[name], [tan, shade] = SKINS[[2,4,6,8][skin]];
            const carry = job === 'water' || job === 'crate' || job==='empty', seated = job === 'tea' || job==='soup';
            const phase = TAU * frame / (carry ? 12 : 36), moving = carry && frame < 12;
            const turning = carry && frame >= 15 && frame <= 18;
            const q = moving ? sin(phase) : 0;
            const swing = job === 'pick' ? max(0,min(1,(frame-7)/7,(34-frame)/14)) : 0;
            const down = swing*swing, bent = round(4*down);
            const y = 24 + bent + (seated ? 4 : 0) + (moving ? round(cos(phase*2)) : round(.6*sin(phase)));
            const x = 18 + bent;
            // Heels lift as the load passes over the supporting foot.
            for (const side of [-1,1]) {
                const X=18+side*(moving ? round(q*4) : 3);
                const foot=40-(moving ? round(max(0,cos(phase)*side)*3) : 0);
                A.poly([[14,y+5],[21,y+5],[X+2,foot],[X-2,foot]],legs[side>0?1:2]);
                A.line(16,y+6,X-2,foot-1,legs[side>0?0:1]);
                A.hl(X-2,foot,6,ink).hl(X-1,foot-1,4,plum);
            }
            if (seated) {
                A.r(10,35,13,6,'#915132').hl(10,35,13,gold).hl(11,40,11,plum);
                A.r(17,33,10,4,legs[0]).r(24,34,4,6,legs[1]).hl(23,40,7,ink);
            }
            A.r(x-5,y,10,10,top[1]).vl(x-5,y+1,8,top[0]).vl(x+4,y+1,8,top[2]);
            A.hl(x-5,y+8,10,plum).px(x+2,y+8,gold).hl(x-4,y,9,top[0]);
            const view = turning ? DIR.down : DIR.right, head = name+view;
            if (!heads[head]) heads[head] = personFrame(crew[name],view,0);
            A.g.drawImage(heads[head],0,0,32,18,x-16,y-16,32,18);
            // Match the glints and blink of the main cast.
            for (const s of (turning ? [-1,1] : [1])) {
                const eye=x+3*s;
                if (frame===(carry ? 16 : 18)) A.hl(eye-1,y-5,2,tan).hl(eye-1,y-4,2,ink);
                else A.px(eye-1,y-5,linen).vl(eye,y-5,2,ink);
            }
            if (!turning) A.px(x+5,y-4,'#efac6c').hl(x+2,y-3,2,'#d98253');
            A.hl(x-4,y+2,3,top[0]).px(x-4,y+7,top[2]);
            if (job==='empty') {
                const dx=round(q*4);
                for(const side of [-1,1]){
                    const u=x-1+side*dx,v=y+8;
                    A.line(x+side,y+1,u,v,top[2]).line(x+side+1,y+1,u+1,v,top[0]).r(u,v,3,3,tan);
                }
            } else if (job==='crate' && turning) {
                A.r(x-6,y+1,13,9,'#be743e').hl(x-6,y+1,13,gold).hl(x-6,y+9,13,plum);
                A.hl(x-6,y+5,13,plum).line(x-4,y+8,x+4,y+2,linen);
                for (const side of [-1,1]) {
                    A.r(x+side*7-1,y+2,3,4,top[1]).r(x+side*6-1,y+6,3,3,tan);
                }
            } else if (job==='crate') {
                A.r(x+4,y-1,13,10,'#925034').r(x+5,y,11,7,'#be743e');
                A.hl(x+4,y,13,gold).hl(x+4,y+4,13,plum).hl(x+4,y+8,13,plum);
                A.line(x+5,y+7,x+15,y,linen).vl(x+15,y,8,gold);
                A.px(x+5,y+1,plum).hl(x+10,y-2,3,'#468879');
                A.r(x-2,y+2,5,4,top[0]).r(x+2,y+4,7,3,tan).hl(x+2,y+6,7,shade);
                A.px(x+8,y+3,tan);
            } else if (job==='water') {
                const u=round(q*2);
                A.r(x-3,y+2,5,5,top[0]).line(x,y+2,x+3,y-2,tan);
                A.r(x-14,y-1,29,2,'#9b572a').hl(x-14,y-1,29,gold);
                for (const s of [-1,1]) {
                    const dx=x+12*s+u, Y=y+9+round(q*s);
                    A.line(x+12*s,y,dx-3,Y,plum).line(x+12*s,y,dx+3,Y,plum);
                    A.r(dx-3,Y-1,7,6,'#427082').hl(dx-3,Y-1,7,'#a7f0e4').vl(dx-2,Y,4,'#78b7c7');
                    A.hl(dx-2,Y+5,5,'#172e53').hl(dx-3,Y+3,7,'#c09060');
                }
                A.r(x+2,y-2,3,3,tan);
            } else if(job==='soup'){
                const lift=round(8*max(0,min(1,(frame-7)/6,(24-frame)/6)));
                A.r(x-1,y+1,4,6,top[0]).r(x+3,y+3,11,6,ink).hl(x+4,y+5,9,linen).hl(x+4,y+6,9,'#50b7bf')
                 .hl(x+5,y+7,7,'#267388').hl(x+4,y+4,9,'#ed9441').px(x+7,y+4,'#629232')
                 .line(x+1,y+6,x+6,y+4-lift,tan).line(x+1,y+5,x+6,y+3-lift,shade)
                 .line(x+4,y+3-lift,x+8,y+2-lift,linen).hl(x+6,y+1-lift,3,gold);
                if(frame%11<8)A.px(x+11,y+2-frame%11,linen);
            } else if (seated) {
                const lift=round(max(0,min(1,(frame-9)/5,(24-frame)/6))*6);
                A.r(x-2,y+2,4,5,top[0]).line(x+1,y+5,x+8,y+5-lift,tan).line(x+1,y+6,x+8,y+6-lift,shade);
                A.r(x+7,y+1-lift,4,5,'#653936').hl(x+7,y+1-lift,4,linen).hl(x+7,y+3-lift,4,gold);
                if (frame%12<10) A.px(x+9,y-lift-frame%12,linen);
            } else if (job==='lamp') {
                const u=round(sin(phase*2));
                A.r(x-1,y+2,6,3,top[0]).r(x+4,y+2,6,2,tan);
                A.vl(x+10,y-1,17,plum).hl(x+8,y-1,9,plum).vl(x+16,y,3,ink);
                A.r(x+13+u,y+3,7,8,'#c9522c').r(x+14+u,y+4,5,6,gold).r(x+15+u,y+5,3,4,linen);
                A.hl(x+12+u,y+3,9,plum).hl(x+12+u,y+10,9,plum);
            } else {
                // Pickaxe travels in an arc. The head contacts sand just as
                // the torso leans forward, scattering a short spray of grit.
                const angle=-1.44+2.04*down;
                const ux=cos(angle),uy=sin(angle), hx=x+8, hy=y+2;
                const bx=round(hx+14*ux), by=round(hy+14*uy);
                A.line(round(hx-6*ux),round(hy-6*uy),bx,by,'#a4552c');
                A.line(round(hx-6*ux)+1,round(hy-6*uy),bx+1,by,gold);
                A.line(bx+round(4*uy),by-round(4*ux),bx-round(5*uy),by+round(5*ux),'#a8d4da');
                A.line(bx+round(4*uy)-1,by-round(4*ux),bx-round(4*uy)-1,by+round(4*ux),'#536388');
                const wristX=round(hx-5*ux), wristY=round(hy-5*uy);
                A.line(x+2,y+2,hx,hy,shade).line(x+2,y+3,hx,hy+1,tan);
                A.r(x-2,y+2,5,4,top[0]).line(x+1,y+5,wristX,wristY,shade).line(x+1,y+4,wristX,wristY-1,tan);
                A.r(wristX-1,wristY-1,3,3,tan);
                A.r(hx-1,hy-1,3,3,tan);
                if (frame>=14&&frame<22) {
                    const age=frame-14;
                    for (let i=0;i<8;i++) A.px(37+round(sin(i*7)*age),39-round((4+i%3)*sin(PI*age/8)),i%2?gold:shade);
                }
            }
        });
    }

    // Walk a short round trip, stop to unload, turn and come back. Derive
    // the gait from actual distance travelled so delayed frames cannot
    // leave an actor moonwalking or advancing past the end of its lane.
    const lanes = [
        ['crate',1008,1154,1460,27,2.0],
        ['water',282,390,951,22,1.1],
        ['rail',428,550,1348,25,7.2],
        ['well',825,965,1050,24,5.9],
        ['stores',1515,1662,1012,28,4.1],
        ['walk',3970,4250,1145,18,1.4],
        ['walk',GizaRoad.east(2450),GizaRoad.east(2630),1297,19,2.8],
    ];
    // At a break, finish this trip first. A carrier unloading at the far
    // end starts back empty-handed. Phase only advances during free play.
    const rounds=new WeakMap();
    function carrier(m,job,seconds,cycle,pause,offset){
        let clocks=rounds.get(m);
        if(!clocks){clocks={};rounds.set(m,clocks);}
        const clock=clocks[job]||(clocks[job]={last:Game.time,elapsed:offset});
        const dt=min(.1,Game.time-clock.last);
        clock.last=Game.time;
        const mid=GizaShifts.current()[2],food=mid==='supper';
        const hold=food || mid==='change' || (job==='rail' && sflag('hamid')!=='fixed') ||
            ((job==='crate'||job==='stores')&&sflag('payroll')==='delayed');
        const home=cycle-pause*.55;
        if(!Dlg.active&&!Game.fade&&dt>0){
            if(hold&&clock.elapsed>=home)clock.elapsed=home;
            else clock.elapsed=(clock.elapsed+dt)%cycle;
        }
        const seated=hold&&clock.elapsed>=home;
        const full=clock.elapsed<seconds+pause*.4||clock.elapsed>=cycle-pause*.45;
        const duty=seated?(food?'soup':'tea'):!full&&(crew[job].task||job)==='crate'?'empty':'';
        return [clock.elapsed,duty,seated];
    }
    function populate(vis, m, cx, cy, w, h, t) {
        if (!m.outdoor) return;
        const visible = (x,y) => x>cx-45 && x<cx+w+45 && y>cy-3 && y<cy+h+60;
        const add = (x,y,spr,isCamel=false) => {
            const p=Game.player;
            // Keep non-interactive performers behind a passing player.
            const adjacent = abs(p.x-x) < (isCamel ? 40 : 23) && p.y<y && p.y>y-spr.c.height;
            vis.push({x,y,sortY:adjacent ? p.y-1 : y, spr, life:true, camel:isCamel});
        };
        for (const [job,x0,x1,y,speed,delay] of lanes) {
            const camelWalk = job==='walk';
            const duration=(x1-x0)/speed, pause=camelWalk ? 2.9 : 1.65;
            const total=2*(duration+pause);
            const [cycle,duty,seated]=camelWalk?[(t+delay)%total]:carrier(m,job,duration,total,pause,delay);
            if (x1<cx-45 || x0>cx+w+45 || y<cy-3 || y>cy+h+60) continue;
            const back=cycle>=duration+pause;
            const elapsed=cycle-(back ? duration+pause : 0), d=min(elapsed,duration)*speed;
            const x=round(back ? x1-d : x0+d);
            if (!visible(x,y)) continue;
            const left=elapsed>duration+pause*.58 ? !back : back;
            if (camelWalk) {
                const steed = elapsed < duration
                    ? camel('walk',floor(d/25*24)%24,left)
                    : camel('halt',floor((elapsed-duration)*6),left);
                add(x,y,steed,true);
            } else {
                const frame=elapsed<duration ? floor(d/14*12)%12 : 12+floor((elapsed-duration)*5);
                add(x,y,seated?worker(job,floor((t+delay)*6)%36,false,duty):worker(job,frame,left,duty));
            }
        }
        if (visible(1707,1439)) add(1707,1439,camel('gate',floor(t*6)%96,true),true);
        if (visible(GizaRoad.east(2712),1152)) {
            const i=vis.findIndex(e=>e.label==='Camel' && e.x===GizaRoad.east(2712));
            if (i>=0) vis[i]={ ...vis[i], spr:camel('rest',floor(t*6)%96,false), life:true, camel:true };
        }
        const pose = (job,x,y,left,rate,offset) => {
            if (visible(x,y)) add(x,y,worker(job,floor(t*rate+offset)%36,left));
        };
        const serving=GizaShifts.current()[2]==='supper' || (sflag('hamid_fee')==='crew'&&!sflag('crew_meal'));
        if(visible(710,1020))add(710,1020,worker('tea',floor(t*5)%36,true,serving?'soup':''));
        if(visible(309,915))add(309,915,worker('kitchen',floor(t*6+13)%36,false,serving?'soup':''));
        if(visible(555,943))GizaShifts.fire(vis,555,943,t,serving);

        // The Rais promises two men and a lamp only once payroll is settled.
        if (cx+w>GizaRoad.east(2368) && cy+h>650 && cx<GizaRoad.east(2558) && cy<750 && c1aHelped() && !sflag('trenchA')) {
            pose('pick',GizaRoad.east(2447),715,false,15,0);
            pose('lamp',GizaRoad.east(2499),711,true,8,4);
        }
    }
    return { populate };
})();
