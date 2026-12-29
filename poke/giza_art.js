// Giza Western Field Survey • Chapter 1-A
// The map, clock, actor sheets and interaction rectangles still belong to the
// game. These render layers are used only while the Archaeologist is in play.
const GizaArt = (() => {
    const silhouettes = new WeakMap(), costumes = new WeakMap(), pools = new Map();
    const ink = '#201c36', brass = '#d5853f', cream = '#fff3b8';
    const clamp = n => Math.min(1, Math.max(0, n));
    const { round, floor, sin, cos } = Math;
    let veil, view;

    // Bronze oil lamps with a glass chimney and an enamel shade. Use the
    // original pole's footprint so passing a lamp never alters a route.
    function pathLamp(spr) {
        const [c, g] = mk(22, 41), a = pa(g);
        a.r(6, 36, 10, 4, ink).r(7, 36, 8, 2, '#bf805b').hl(7, 36, 6, '#ffe4a2');
        a.r(9, 12, 4, 24, ink).vl(10, 13, 22, '#875542');
        for (const y of [17, 30, 34]) a.r(8, y, 6, 3, ink).hl(9, y, 4, brass).px(9, y, cream);
        a.r(6, 6, 10, 11, ink).r(7, 7, 8, 8, '#ff9838').r(8, 8, 5, 6, '#ffdc69');
        a.r(9, 9, 3, 5, '#fff9ca').vl(13, 8, 6, '#af4a24').hl(6, 15, 10, '#a35031');
        a.r(4, 6, 14, 2, ink).r(6, 4, 10, 2, ink).r(8, 3, 6, 2, ink);
        a.r(10, 0, 2, 4, ink).px(10, 1, cream).hl(7, 5, 7, '#3e8287').hl(6, 6, 5, '#94c7b2');
        a.hl(5, 7, 12, '#5c3232').hl(5, 7, 4, brass);
        return { ...spr, c, ox: 5, oy: -8, light: { x: 0, y: -29, r: 74, c: '#ffb353' } };
    }

    function prepare(m) {
        walk = inspecting = partner = null;
        let lamp;
        for (const e of m.ents) {
            if (!e.spr || !e.id) continue;
            if (e.id.startsWith('ow_pathlamp')) {
                if (!lamp) lamp = pathLamp(e.spr);
                e.spr = lamp;
            } else e.spr = GizaBuildings.sprite(e);
            if (e.spr.light) e.light = e.spr.light;
        }
        GizaDetails.dress(m);
        GizaDigArt.dress(m);
        GizaFieldArt.dress(m);
        GizaCampArt.dress(m);
        GizaGround.prepare(m.camp);
    }

    // A hand-painted light edge and darker folds across each reusable frame.
    // Work on a private copy of the selected outfit, never the creator sheet.
    function costume(src, look, dir, blink) {
        let cache = costumes.get(src);
        if (!cache) { cache = []; costumes.set(src, cache); }
        const idx = blink ? 1 : 0;
        if (cache[idx]) return cache[idx];
        const [c, g] = mk(32, 32), a = pa(g);
        g.drawImage(src, 0, 0);
        const d = g.getImageData(0, 0, 32, 32), px = d.data;
        for (let y = 0; y < 32; y++) for (let x = 1; x < 31; x++) {
            const j = (y * 32 + x) * 4;
            if (!px[j + 3]) continue;
            const alpha = j + 3, stride = 32 * 4;
            const top = !px[alpha - stride * 2], left = !px[alpha - 8], right = !px[alpha + 8];
            const edge = !px[alpha - 4] || !px[alpha + 4] || !px[alpha - stride] || !px[alpha + stride];
            const f = edge ? 0 : top || left ? 0.24 : right ? -0.24 : y === 17 || y === 24 ? -0.18 : 0;
            const aim = f > 0 ? [255, 227, 171] : [38, 25, 62];
            for (let k = 0; k < 3; k++) {
                const v = px[j + k];
                px[j + k] = edge ? [41, 27, 48][k] : (v - 100) * 1.09 + 100 + (aim[k] - v) * Math.abs(f);
            }
        }
        g.putImageData(d, 0, 0);
        const y = 10 + (look.kid ? 2 : 0);
        if (look?.eyeCol) creatorFace(a, look, dir, 16, y, blink);
        else if (look && dir !== DIR.up && !['glasses','monocle','shades','kohl'].includes(look.face)) {
            const skin = look.skinCol || SKINS[[2, 4, 6, 8][look.skin || 0]] || SKINS[2];
            for (const side of dir === DIR.down ? [-1, 1] : [dir === DIR.left ? -1 : 1]) {
                const x = 16 + side * 3;
                if (blink) a.px(x, y + 1, skin[0]).hl(x - 1, y + 2, 2, ink);
                else a.hl(x - 1, y + 1, 2, ink).px(x - 1, y + 2, '#77483a').px(x, y + 2, ink).px(x - 1, y + 1, cream);
                a.hl(x + (side < 0 ? -1 : 0), y + 3, 2, mix(skin[0], '#c05745', 0.44));
            }
        }
        if (look && look.head === 'hat') {
            a.hl(11, y - 8, 9, look.headCol?.[0] || '#fff1b0').hl(11, y - 7, 5, look.headCol?.[1] || '#fdd777');
            a.hl(11, y - 4, 11, '#734028').hl(12, y - 3, 9, '#44273a');
            a.hl(7, y - 2, 9, look.headCol?.[0] || '#ffe7a2').hl(8, y - 1, 14, look.headCol?.[2] || '#98532b');
            a.r(18, y - 5, 2, 2, '#239797').px(18, y - 5, '#87f8cf');
        }
        if (look === LOOKS.rais) {
            // The old foreman's embroidered collar and the folds of his galabeya.
            a.hl(13, y - 6, 7, '#fffbda').hl(10, y - 4, 4, '#d9d4cd').hl(15, y - 3, 7, '#fff3c5');
            a.vl(19, 18, 10, '#bbb8ce').vl(12, 22, 6, '#fffaeb');
            if (dir === DIR.down) a.vl(16, 18, 5, '#ae6a3f').px(16, 19, brass).hl(14, 16, 5, '#d4cbcd');
        }
        cache[idx] = c;
        return c;
    }

    // Keep presentation-only state out of saves and action targeting. Sample
    // the distance actually covered after collision resolution, including a
    // slide along one axis, so a blocked character doesn't jog on the spot.
    const motion = new WeakMap(), steps = new WeakMap();
    const systemReduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const reduced = () => systemReduced || Game.set.motion === 1;
    const actorWidth = 44, actorHeight = 40, sole = 36;
    let walk, inspecting, partner;
    function stride(dx, dy, dt) {
        const d = Math.hypot(dx, dy);
        partner = null; inspecting = null;
        if (!(d > 0) || !dt || d > 20) {
            if (walk && walk.moving) {
                walk.moving = false;
                walk.stop = Game.time;
            }
            return;
        }
        const run = d / dt > 122;
        // The sound and sand tracks plant a foot after 9 px and every
        // 26 px thereafter. Both feet pass through neutral on a speed change.
        const cycle = (walk && walk.moving && walk.map === Game.map ? walk.cycle : 4/52) + d/52;
        walk = { map: Game.map, moving: true, run, cycle: cycle % 1, t: Game.time,
            sx: Math.sign(dx), sy: Math.sign(dy), facing: Game.player.dir };
    }
    function examine(e) {
        walk = null;
        partner = e.person ? { who:e, map:Game.map, start:Game.time } : null;
        inspecting = !e.person && !e.noLook ? { map: Game.map, t: Game.time, low: !!(e.pickup || e.spr && e.spr.flat) } : null;
    }
    function makeActor(e) {
        // Relief crews exchange uniforms at a handover. The sheet travels
        // with its owner, even when another guard has taken the post.
        let look = e.person.sheet.look || (e.me ? lookFromChoices(Game.player.choices, Game.player.gender)
            : e.label === 'Rais Abdallah' ? LOOKS.rais : LOOKS[CAST[e.id]]);
        if (!look && e.id === 'c1a_watcher') look = WATCHER_LOOK;
        if (!look && e.label === 'Workman') {
            const index = Game.map.people.filter(q => q.label === 'Workman').indexOf(e);
            look = LOOKS['worker' + (index + 1)];
        }
        return { look: look || {}, timeOffset: e.me ? 1.3 : hash2(round(e.x), round(e.y)) * 9.2, frames: new Map() };
    }

    // The courier, clerks and patrols use different scheduling clocks.
    // Follow the ground they cover, once per position even when both a
    // projected shadow and the body are painted during the same frame.
    function pace(e, carry) {
        let sample = steps.get(e);
        const d = sample && Math.hypot(e.x - sample.x, e.y - sample.y);
        if (!sample || d > 22 || sample.map !== Game.map) {
            sample = {x:e.x, y:e.y, phase:0, map:Game.map};
            steps.set(e, sample);
        } else if (d) {
            sample.phase = (sample.phase + d / (carry ? 24 : 30)) % 1;
            sample.x=e.x; sample.y=e.y;
        }
        return sample.phase;
    }

    function actorFrame(e) {
        const p = e.person, t = Game.time;
        let actor = motion.get(p.sheet);
        if (!actor) { actor = makeActor(e); motion.set(p.sheet, actor); }
        if (e.me) {
            const pose = GizaActions.frame(e, actor.look, costume);
            if (pose) return pose;
        }
        const time = t + actor.timeOffset, still = reduced();
        const other = Dlg.active && (partner?.map === Game.map ? partner.who : Game.arrivalRais);
        const paired = other && !other.gone && (e.me || e === other) &&
            Math.hypot(other.x - Game.player.x, other.y - Game.player.y) < 86;
        const dig = e.me && Detector.dig;
        const lamp = !!(e.light && (e.label === 'Rais Abdallah' || e.id === 'c1p_oldwoman'));
        let sx = [0,-1,1,0][p.dir], sy = [1,0,0,-1][p.dir];
        let action = 'idle', fr = 0, settle = 0;
        const local = walk && walk.map === Game.map && walk.facing === p.dir;
        if (dig) {
            sx = Math.sign(dig.s.x - e.x) || sx || 1;
            sy = 1; action = 'dig';
            // Four scoops per second match the existing sound and sand bursts.
            fr = dig.t < 0.12 || dig.t > 1.2 ? -1 : floor((dig.t * 4 % 1) * 8);
        } else if (e.me && inspecting && inspecting.map === Game.map && Dlg.active) {
            sx = sx || 1; sy = 1;
            const age = t - inspecting.t;
            action = inspecting.low ? 'kneel' : 'look';
            fr = age < 0.18 ? 0 : age < 0.34 ? 1 : 2 + (sin(time * 3.6) > 0.7 ? 1 : 0);
        } else if (paired || !e.me && Dlg.active && Dlg.speaker && e.label === Dlg.speaker &&
            Math.hypot(e.x - Game.player.x, e.y - Game.player.y) < 86) {
            // Only the painted pose turns. The actual facing still selects
            // the same target as soon as the conversation closes.
            if (paired && (still || !e.me || t - (partner?.start || 0) > .06)) {
                const dx = other.x - Game.player.x, dy = other.y - Game.player.y;
                const side = e.me ? 1 : -1;
                if (Math.abs(dx) + Math.abs(dy) > 1) {
                    sx = Math.abs(dx) > Math.abs(dy)*.44 ? side * Math.sign(dx) : 0;
                    sy = Math.abs(dy) > Math.abs(dx)*.44 ? side * Math.sign(dy) : 0;
                }
            }
            const speaking = !!Dlg.speaker && (e.me ? Dlg.speaker === Game.player.name : Dlg.speaker !== Game.player.name);
            const live = Dlg.shown < Dlg.len();
            if (!still && speaking && live) {
                action = 'talk';
                const beat = floor(Dlg.t * 7) % 14;
                fr = beat < 6 ? beat+1 : 0;
            } else if (!still && !speaking && Dlg.t > .42 && Dlg.t < .64) {
                action = 'listen';
            }
        } else if (e.me && !Dlg.active && !Game.fade) {
            const quiet = GizaNight.quiet();
            if (quiet) action = 'low';
            if (local) {
                // The trailing foot comes to rest over three short poses.
                // Neither the collision centre nor the lens drifts on release.
                if (!walk.moving && !still && t-walk.stop < .108)
                    settle = 1 + floor((t-walk.stop)/.036);
                if (walk.moving && t - walk.t < .09 || settle) {
                    sx = walk.sx; sy = walk.sy;
                    action = quiet ? 'sneak' : walk.run ? 'run' : 'walk';
                    fr = still ? floor(walk.cycle*6)*2 : floor(walk.cycle*24)/2;
                }
            }
        } else if (!e.me) {
            action = p.action || (e.walkTo || !Dlg.active && (e.wander?.v || p.stepping) ? 'walk' : 'idle');
            fr = p.pose || 0;
            if (action === 'walk' || action === 'carry' && fr) {
                const cycle = pace(e, action === 'carry');
                fr = still ? floor(cycle*6)*2 : floor(cycle*24)/2;
                if (action === 'carry' && !fr) fr = 12;
            } else if (still && action === 'talk') fr = 0;
        }
        if(!e.me&&!Dlg.active&&action==='idle'&&Game.map.outdoor&&!lamp){
            if(e.id==='night_tech'){
                action='tend';fr=still?0:floor(t*5.2)%12;
            }else if(!still&&!e.ghost&&!/^watch_/.test(e.id)&&GizaWeather.at(e.x,e.y)>.48){
                action='shield';
            }
        }
        const blink = !still && !['run','walk','sneak'].includes(action) && time % 4.2 < .13;
        const breath = !still && (action === 'idle' || action === 'talk') && sin(time*1.96)>.52 ? 1 : 0;
        // A glance changes the painted head, never the NPC's navigation or
        // the target of a flashlight. A worker can look up without dropping a tool.
        const glance=!e.me&&!other&&!lamp&&!e.ghost&&!e.walkTo&&!/^watch_/.test(e.id)&&
            (action==='idle'||action==='carry'&&!fr)&&Math.hypot(e.x-Game.player.x,e.y-Game.player.y)<51&&
            (still||time%6<3.4)?LivingWorld.face(Game.player.x-e.x,Game.player.y-e.y):-1;
        const wind=!still&&Game.map.outdoor?LivingWorld.wind(actor.look,time):0;
        const key = [sx, sy, action, fr, +blink, +lamp, breath, settle,glance,wind].join('/');
        let frame = actor.frames.get(key);
        if (!frame) {
            frame = dressPose(e, actor.look, sx, sy, action, fr, blink, lamp, breath, settle,glance,wind);
            if (actor.frames.size >= 220) actor.frames.delete(actor.frames.keys().next().value);
            actor.frames.set(key, frame);
        }
        return frame;
    }

    // The creator uses the actual in-game sprite, without changing the
    // current player or their animation state. The soles sit at (22,36).
    function preview(sheet, dir = DIR.down, action = 'idle', frame = 0, blink = false, glance=-1,wind=0,diag=0) {
        let actor = motion.get(sheet);
        if (!actor) {
            actor = { look: sheet.look, timeOffset: 1.3, frames: new Map() };
            motion.set(sheet, actor);
        }
        const sx = diag || [0,-1,1,0][dir], sy = [1,0,0,-1][dir];
        const breath = action === 'idle' && frame >= 6 ? 1 : 0;
        const fr = action === 'idle' ? 0 : Math.floor(frame*2) % 24 / 2;
        const key = [sx, sy, action, fr, +blink, 0, breath, 0,glance,wind].join('/');
        if (!actor.frames.has(key)){
            if(actor.frames.size>=220)actor.frames.delete(actor.frames.keys().next().value);
            actor.frames.set(key,dressPose({person:{sheet}},actor.look,sx,sy,action,fr,blink,false,breath,0,glance,wind));
        }
        return actor.frames.get(key);
    }

    // Each pose is drawn in its own local coordinates. The feet touch y=30.
    // The torso turns independently of the head for a three-quarter pose.
    function dressPose(e, L, sx, sy, action, fr, blink, lamp, breath, settle=0, glance=-1,wind=0) {
        const [c, g] = mk(actorWidth, actorHeight), a = pa(g);
        g.translate(actorWidth / 2 - 16, sole - 30);
        const stealth = action === 'sneak' || action === 'low';
        const carry = action === 'carry', run = action === 'run';
        const moving = run || action === 'walk' || action === 'sneak' || carry && fr > 0;
        const side = !sy, diagonal = sx && sy;
        const tending = action==='tend', sip=action==='sip', reach=action==='reach';
        const progress=(1-cos(fr*Math.PI/6))*.5;
        const talk = action === 'talk' && fr > 0, dig = action === 'dig';
        const inspect = action === 'look' || action === 'kneel';
        const dir = sy ? (sy > 0 ? DIR.down : DIR.up) : (sx < 0 ? DIR.left : DIR.right);
        const cloth = L.robe || L.top || CLOTH.khaki, legs = L.legs || CLOTH.brown;
        const skin = L.skinCol || SKINS[[2,4,6,8][L.skin || 0]] || SKINS[2];
        const kid = L.kid ? 2 : 0, top = L.robe ? 'robe' : L.topKind;
        const robe = ['robe','kaftan','kalasiris'].includes(top);
        const skirt = ['kilt','pleat','skirt','wrap'].includes(L.botKind);
        const w = (side ? 4 : 5) + (L.wide ? 1 : L.slim && !side ? -1 : 0);
        const weight = 1 - settle * .25;
        const phase = fr * Math.PI / 6, swing = moving ? sin(phase)*weight : 0;
        const lift = moving ? Math.abs(swing) : 0;
        const scoop = dig && fr >= 0 ? [4,3,2,0,-2,-3,-1,2][floor(fr)%8] : 0;
        const crouch = dig ? (fr < 0 ? 3 : 5) : action === 'kneel' ? Math.min(fr * 3, 5) : 0;
        const height = L.tall && !crouch ? 2 : 0;
        const bob = crouch + (stealth ? 3 : dig && scoop > 2 ? 1 : 0)
            - round(lift * (run ? 2 : stealth ? .46 : 1)) - breath - height;
        const slide = sx * (stealth ? 3 : dig || inspect ? 2 : moving ? round((run ? 2 : 1)*weight) : 0);
        const chest = 16 + slide, shoulder = 17 + bob + kid;
        const hip = 24 + Math.min(bob, 3) + kid, near = sx > 0 ? -1 : 1;
        const src = costume(e.person.sheet.frames[dir][0], L, dir, blink);
        // Pixel strokes for connected, articulated limbs with a full dark silhouette.
        function stroke(x, y, u, v, size, color) {
            const h = size >> 1;
            for (let j = 0; j < size; j++) for (let i = 0; i < size; i++)
                a.line(x+i-h, y+j-h, u+i-h, v+j-h, color);
        }
        function leg(s) {
            const front = s === near, reach = s * swing;
            const flex = moving ? Math.max(0, cos(phase) * s)*weight : 0;
            const hipX = 16 + (side ? 0 : s * (diagonal ? 1 : 2));
            // Keep wide workers measured and a child's foot close to the hip.
            const span = (run ? 6 : L.kid?3:L.tall?5:L.wide?3.6:4.25) * (diagonal ? 0.82 : 1);
            let footX = 16 + round((side ? 0 : diagonal ? 1.6 : 2.5) * s + sx * reach * span);
            let footY = 29 + round(sy * reach * 1.6 - flex * (run ? 3 : 2) - (run ? lift : 0));
            let kneeX = round((hipX + footX) / 2 + sx * flex * (run ? 4 : 2));
            let kneeY = round((hip + footY) / 2) - round(flex * (run ? 2 : 1));
            if (stealth) {
                // Lower the pelvis by bending the knees, and let the rear
                // toe clear the sand without raising the shoulders.
                footX = 16 + round(s*(side ? 1 : 3) + sx*reach*5);
                footY = 29 + round(sy*reach - flex*1.5);
                kneeX = 16 + round(sx*(3+flex*2+reach*2)+(side ? 0 : s*4));
                kneeY = 27 - round(flex*2);
            } else if (crouch) {
                footX = 16 + sx * (front ? -5 : 6); footY = 29;
                kneeX = 16 + sx * (front ? 0 : 5);
                kneeY = front ? 29 : 25;
            }
            const trouser = legs[front ? 1 : 2], bare = ['shorts','rolled','kilt','pleat','wrap'].includes(L.botKind);
            const shoe = L.shoeKind === 'barefoot' ? skin[1] : L.shoe || '#4c3020';
            const toe = footX + sx * (run && reach > 0.3 ? 3 : 2);
            stroke(hipX, hip, kneeX, kneeY, 5, ink);
            stroke(kneeX, kneeY, footX, footY-1, 5, ink);
            stroke(hipX, hip, kneeX, kneeY, 3, trouser);
            stroke(kneeX, kneeY, footX, footY-1, 3, bare ? skin[front ? 0 : 1] : trouser);
            if (L.botKind === 'cargo') a.hl(kneeX-1,kneeY-1,2,legs[2]).px(kneeX-1,kneeY-2,legs[0]);
            if (L.botKind === 'sirwal') a.ell(kneeX, kneeY-1, 2, 2, trouser);
            if (L.eyeCol) {
                if (L.botKind === 'jeans') a.hl(kneeX-1,kneeY-1,3,legs[0]).px(kneeX,kneeY-2,legs[2]);
                if (L.botKind === 'track') a.line(hipX+s,hip,kneeX+s,kneeY,cream).line(kneeX+s,kneeY,footX+s,footY-2,cream);
                if (L.botKind === 'jodhpurs') a.ell(kneeX,kneeY-1,2,1,legs[1]).hl(kneeX-1,kneeY,3,legs[2]);
                if (L.botKind === 'rolled') a.hl(kneeX-1,kneeY-1,3,legs[0]).hl(kneeX-1,kneeY-2,3,legs[2]);
                if (L.botKind === 'shorts') a.hl(kneeX-1,kneeY-1,3,skin[0]);
            }
            const x = Math.min(toe, footX)-1, len = 3 + Math.abs(toe - footX);
            a.r(x-1,footY-1,len+2,3,ink).r(x,footY-1,len,2,shoe);
            if (L.shoeKind === 'sandals' || L.shoeKind === 'barefoot') a.hl(x,footY-1,len,skin[0]).px(footX,footY-1,shoe);
            else if (L.shoeKind === 'riding') a.r(footX-1,footY-3,3,3,shoe);
            if (L.shoeKind === 'sneakers') a.hl(x,footY,len,'#f4eee1');
            else a.hl(x,footY-1,2,shade(shoe,0.24));
            if (L.eyeCol && L.shoeKind === 'boots') a.hl(footX-1,footY-2,3,bare ? skin[1] : shoe);
            if (L.eyeCol && L.shoeKind === 'babouche') a.px(toe+(sx||s)*2,footY-2,shoe);
        }
        leg(-near); leg(near);

        function arm(s) {
            const outside = s === near;
            const up = talk && s === (lamp ? -1 : near) ? [0,1,2,3,3,2,1][floor(fr)%7] : 0;
            const raised = inspect && s === near, tool = dig && s === near;
            const back = run ? 6 : L.kid?5:L.wide?3:4;
            const x = chest + s * (side ? 0 : diagonal && outside ? w - 2 : w+1);
            let ex = x - round(sx*s*swing*back*.56), ey = shoulder + 3;
            let hx = x - round(sx*s*swing*back), hy = shoulder + 6 - round(lift * (run ? 3 : 1));
            if (run) { ex -= sx*2; hx += sx*2; hy -= round(swing*s*-1.5); }
            if (!sx && moving) { ex += s; hx += s; hy += round(s*swing*(run ? 2 : 1)); }
            if (stealth) {
                const reach = -s*swing;
                ex = chest + (sx ? sx*round(-1+reach*3) : s*(w+2));
                ey = shoulder + 3 - round(reach);
                hx = chest + (sx ? sx*round(3+reach*5) : s*(w+3));
                hy = shoulder + 4 - round(reach*3) - (outside ? 1 : 0);
            }
            if(tending||sip||reach){
                const to=sx||s;
                ex=chest+to*(side?2:5);ey=shoulder+4;
                hx=chest+to*(side?5:4);hy=shoulder+4;
                if(outside){
                    hx+=to*round((reach?6:sip?-1:3)*progress);
                    hy-=round((reach?4:sip?8:2)*progress);
                    ey-=round(progress*(sip?2:1));
                }
            }
            if(action==='shield'&&outside){
                const to=sx||s;
                ex=chest+to*8;ey=shoulder-1;
                hx=chest+to*5;hy=shoulder-8;
            }
            if (lamp && s === 1) { ex=22; ey=21+bob; hx=25; hy=17+bob; }
            if (carry && !(lamp && s === 1)) {
                ex = chest + (sx || s) * 3; ey = shoulder + 4;
                hx = 16 + (sx ? sx * 6 : s * 5); hy = 20;
            }
            if (up) {
                const gesture = side && !lamp ? sx : s;
                ex += gesture*2; ey -= 1; hx = ex + gesture*(up+1); hy = ey+3-2*up;
            }
            if (raised) {
                ex = chest + sx*3; ey = shoulder+4;
                hx = chest + sx*(5+fr); hy = shoulder+5-Math.min(7, fr*3);
            }
            if (tool) {
                ex = chest + sx*2; ey = shoulder+3; hx = chest+sx*6; hy = shoulder+2+round(scoop*.6);
            }
            const short = top === 'tee' || top === 'football' || top === 'tank';
            const clothA = cloth[outside ? 1 : 2];
            stroke(x,shoulder,ex,ey,4,ink); stroke(ex,ey,hx,hy,4,ink);
            stroke(x,shoulder,ex,ey,2,top === 'tank' ? skin[0] : clothA);
            stroke(ex,ey,hx,hy,2,short ? skin[1] : clothA);
            if (top !== 'tank') a.hl(x-1,shoulder-1,2,cloth[0]);
            if (L.acc === 'bracelets') a.hl(hx-1,hy-2,2,brass);
            a.r(hx-1,hy-1,2,2,skin[0]).px(hx,hy,skin[1]);
            if (up >= 2) a.px(hx+s,hy-1,skin[0]).px(hx,hy-2,skin[0]);
            if(sip&&outside)a.r(hx-2,hy-4,5,5,ink).r(hx-1,hy-3,3,3,'#b95326').hl(hx-2,hy-4,5,cream).px(hx-1,hy-2,brass);
            if (tool) {
                const u = hx + sx*(6-Math.max(0,scoop)), v = 26+scoop;
                stroke(hx,hy,u,v,3,ink); a.line(hx,hy,u,v,'#f6b460');
                a.poly([[u-3,v-2],[u+3,v-2],[u+sx,v+2]],ink);
                a.hl(u-2,v-2,5,'#94b6cd').hl(u-1,v-1,3,'#e1f2ff').px(u+sx,v,'#ced8de');
            }
            if (raised && fr) {
                const u = hx + sx*2, v = hy-4;
                stroke(hx,hy,u,v,3,ink); a.line(hx,hy,u,v,brass);
                a.ell(u,v,4,4,ink).ell(u,v,3,3,'#eba34a').ell(u,v,2,2,'#448c9a');
                a.hl(u-1,v-1,2,'#ffffff').px(u-1,v,'#b2faff').px(u+1,v+1,'#1c565e');
            }
        }
        arm(-near);
        // The wind catches the trailing end of the neck scarf.
        if (L.acc === 'scarf') {
            const s = -sx || -1, x = chest + s*(w+1), y = shoulder;
            const tip = x + s*(run ? 10 : moving ? 7 : 5), dy = moving ? round(2*swing) : 2+breath+wind*2;
            stroke(x,y,tip,y+dy,4,ink);
            stroke(x,y,tip,y+dy,2,'#ca3e32'); a.line(x,y-1,tip,y+dy-1,'#ff8a51');
        }
        // Preserve the exact selected outfit and the embroidered torso details.
        const tx = chest - w, ty = shoulder - 1, tw = 2*w;
        a.r(tx-1,ty,tw+2,9,ink);
        g.drawImage(src,16-w,16+kid,tw,8,tx,ty,tw,8);
        if (side) a.r(tx+2,ty+1,4,6,cloth[1]);
        if (diagonal) a.vl(tx + (sx > 0 ? 0 : tw-1),ty+1,7,cloth[2]);
        if (top === 'tunic') a.r(tx,ty+7,tw,2,cloth[1]).hl(tx,ty+9,tw,'#ffd774');
        if (skirt || robe) {
            const colors = robe ? cloth : legs;
            const width = w + (moving ? 2 : 1), mx = 16 + (run ? -sx : 0) - round(sx*swing) + (moving?0:wind);
            const bottom = (robe || L.botKind === 'skirt' ? 28 : 26) - round(lift);
            const h = Math.max(1,bottom - ty - 6);
            // Cloth flares below the waist. Follow the moving hem with
            // each embroidered pleat rather than stretching the whole torso.
            for (let j = 0; j <= h; j++) {
                const f = j / h;
                const n = round(w + (width - w) * f), x = round(chest + (mx-chest)*f) - n;
                const y = bottom - h + j;
                a.hl(x-1, y, 2*n+2, ink);
                if (j === h) break;
                a.hl(x, y, 2*n, colors[j === h-1 ? 2 : 1]).px(x+1, y, colors[0]);
                for (let i = 2; i < w*2; i += L.stripes || L.botKind === 'pleat' ? 2 : 5)
                    a.px(x + round(i * n / w), y, colors[2]);
                if (j === h-1 && (['kilt','pleat'].includes(L.botKind) || top === 'kaftan'))
                    a.hl(x, y, 2*n, brass);
                if (L.eyeCol && !robe && L.botKind === 'wrap')
                    a.px(x + Math.floor(f * n * 2), y, legs[0]);
            }
        }
        // A suspended bag trails the torso by a quarter beat.
        if (L.acc === 'satchel') {
            const x = chest + (sx > 0 ? -7 : 1) - round(sx * lift), y = 20 + bob + round(swing) - (stealth ? 3 : 0);
            a.r(x,y,7,6,ink).r(x+1,y+1,5,4,'#994524').r(x+1,y+1,5,2,'#db7b39');
            a.hl(x+1,y+1,4,'#f9b665').r(x+3,y+2,1,2,cream);
        }
        if (L.acc === 'journal') {
            const x = chest + (sx < 0 ? 2 : -7), y = 20 + bob + round(swing) - (stealth ? 3 : 0);
            a.r(x,y,6,7,ink).r(x+1,y+1,4,5,'#a42c3f').hl(x+1,y+1,4,cream);
            a.vl(x+4,y+2,4,'#f6bb65').px(x+2,y+4,brass);
        }
        if (L.acc === 'radio' && side) {
            const x = chest + sx*4;
            a.r(x-1,ty+3,3,4,ink).vl(x,ty+1,2,ink).hl(x-1,ty+4,2,'#98eee4');
        }
        const nod = (talk && fr === 3 || action === 'listen' || tending&&progress>.45 ? 1 : 0) + (dig && scoop > 0 ? 1 : 0);
        const x = chest + sx*((run && settle < 2) || stealth || dig || diagonal ? 1 : 0), y = bob + nod;
        const headDir=glance<0||glance+dir===3?dir:glance;
        const hair=headDir===dir?src:costume(e.person.sheet.frames[headDir][0],L,headDir,blink);
        g.drawImage(hair,0,0,32,17+kid,x-16,y,32,17+kid);
        if (headDir===DIR.up && ['long','waves','braids','pony','bob','cleo','locs'].includes(L.hairStyle) &&
            !(L.eyeCol && ['turban','hijab','keffiyeh','nemes'].includes(L.head))) {
            const pony = L.hairStyle === 'pony', width = pony ? 4 : 13;
            const n = ['bob','cleo'].includes(L.hairStyle) ? 2 : 4;
            for (let j = 0; j < n; j++) {
                const from = pony ? 14 : 10;
                const offset = round((j+1)*0.3*(swing - sx*0.6 + wind));
                g.drawImage(hair, from, 17+kid+j, width, 1, x+from-16+offset, y+17+kid+j, width, 1);
            }
        }
        if (diagonal&&headDir===dir) {
            if (sy > 0) {
                // Turn the features under the brim. Keep the actor's own
                // spectacles, beard and other facial details in this crop.
                // An unscaled copy keeps a one-pixel pupil intact even
                // with tiny lenses on the selected glasses.
                g.drawImage(src,11,10+kid,11,6,x-5+sx,y+10+kid,11,6);
                a.vl(x-sx*5,y+11+kid,3,skin[1]).px(x-sx*5,y+11+kid,skin[0]);
                a.px(x+sx*2,y+13+kid,skin[1]);
            } else {
                a.vl(x+sx*6,y+10+kid,4,skin[1]).vl(x+sx*5,y+12+kid,3,skin[0]);
                a.px(x+sx*6,y+11+kid,ink);
            }
        }
        if (talk && fr%2 && sy >= 0) a.hl(x+sx*4-1,y+14+kid,2,'#83343c');
        arm(near);
        if (lamp) {
            const lx = 25 + round(swing), ly = 19 + bob;
            a.r(lx-1,ly-4,3,3,ink).px(lx,ly-3,brass).r(lx-3,ly-2,7,8,ink);
            a.r(lx-2,ly-1,5,5,'#ff8e17').r(lx-1,ly-1,3,4,'#ffeb72').vl(lx,ly,3,'#ffffff');
            a.hl(lx-2,ly+4,5,brass).hl(lx-1,ly-2,3,cream);
        }
        g.setTransform(1,0,0,1,0,0);
        return c;
    }
    function person(g, e, cx, cy) {
        const frame = actorFrame(e), x = round(e.x - cx) - actorWidth/2, y = round(e.y - cy) - sole;
        if(e.me&&Game.map.outdoor&&!Dlg.active&&!reduced()&&walk?.moving&&walk.run)
            LivingWorld.dust(g,x+22,y+36,walk.cycle*12,walk.sx,walk.sy,Game.time);
        g.drawImage(frame, x, y);
        if(e.id==='night_tech'&&!Dlg.active)
            LivingWorld.hand(pa(g),x+22,y+36,'tools',reduced()?0:Game.time,e.person.dir);
    }

    // Cast the actual silhouette onto the ground, so trunks, foliage and
    // the player's stride are visible in the shadow. Never read back a frame.
    function mask(src) {
        let c = silhouettes.get(src);
        if (!c) {
            const [s, g] = mk(src.width, src.height);
            g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in';
            g.fillStyle = '#281d44'; g.fillRect(0, 0, s.width, s.height);
            c = s; silhouettes.set(src, s);
        }
        return c;
    }
    function shadows(g, vis, cx, cy, m, L) {
        const a = pa(g);
        const outage=m.outdoor && GizaNight.offline(m);
        const directional=typeof Sunlight!=='undefined'&&DepthFX.level()>0;
        if(directional)Sunlight.startShadows(g,vis,cx,cy,m,L);
        const lowSun = m.outdoor && L.dark < 0.6 ? clamp(Math.abs(Game.hour - 12) / 6) : 0;
        const length = m.outdoor ? 0.42 + lowSun * 0.57 : 0.17;
        for (const e of vis) {
            // The mounted rider and the shuttle cast their own ground contact.
            if (e.me && (GizaTransit.riding() || GizaTransit.mounted() || GizaTransit.dismounting())) continue;
            const sp = e.spr;
            if (!e.person && (!sp || e.custom || sp.flat || sp.noShadow || sp.thin)) continue;
            const c = e.person ? actorFrame(e) : sp.c;
            const x = round(e.x - cx + (e.person ? -actorWidth / 2 : sp.ox));
            const y = round(e.y - cy + (e.person ? 0 : sp.oy + c.height - 2));
            const w = c.width, h = c.height, large = w > 69 && w >= e.w - 10;
            if (large) {
                const d = Math.min(34, h * 0.38), l = round(length * d);
                if(!directional)a.poly([[x + 6, y - 1], [x + w - 5, y - d], [x + w - 5 + l, y - d + 8],
                        [x + w - 5 + l, y + l * 0.46], [x + 4 + l, y + l * 0.46]], 'rgba(48,24,63,0.26)');
                a.r(x + 5, y - 2, w - 10, 4, 'rgba(52,24,44,0.26)');
            } else {
                const rx = e.person ? 8 : Math.max(3, Math.min(17, round(w * 0.31)));
                a.ell(x + (w >> 1), y, rx, Math.max(2, round(rx * 0.3)), 'rgba(38,17,42,0.32)');
                if (h < 13) continue;
                if(directional&&!e.person)continue;
                if (!m.outdoor && GizaInteriors.project(g,m,e,mask(c),x,y,e.person?sole:h-1))continue;
                if (m.outdoor && e.person && L.dark > .03 &&
                    GizaAtmosphere.project(g,e,mask(c),x,y,sole,L.dark,outage)) continue;
                if(directional){
                    Sunlight.cast(g,c,x+actorWidth/2,y,actorWidth/2,sole,Game.hour,!m.outdoor);
                    continue;
                }
                g.save();
                const k = Math.min(length, 50 / h);
                g.transform(1, 0, -k, -k * 0.57, x, y);
                g.globalAlpha = e.person ? 0.32 : 0.24;
                g.drawImage(mask(c), 0, e.person ? -sole : -h + 1);
                g.restore();
            }
        }
    }

    // The lanterns share soft, prepainted falloffs. Tint the underlying
    // material first and add a small, brighter halo to the actual flame.
    function pool(g, x, y, rx, ry, color, strength) {
        let c = pools.get(color);
        if (!c) {
            const [image, ctx] = mk(160, 160);
            const grad = ctx.createRadialGradient(80, 80, 0, 80, 80, 80);
            const rgb = 'rgba(' + hex(color).join(',') + ',';
            for (const [d, a] of [[0, 1], [0.23, 0.8], [0.55, 0.32], [0.8, 0.07], [1, 0]]) {
                grad.addColorStop(d, rgb + a + ')');
            }
            ctx.fillStyle = grad; ctx.fillRect(0, 0, 160, 160);
            c = image; pools.set(color, c);
        }
        g.globalAlpha = clamp(strength);
        rx = round(rx); ry = round(ry);
        g.drawImage(c, x - rx, y - ry, rx * 2, ry * 2);
    }

    function sparks(g, x, y, t) {
        const a = pa(g);
        for (let i = 0; i < 16; i++) {
            const age = (t * (0.42 + hash2(i, 5) * 0.51) + hash2(i, 9)) % 1;
            const u = round(x + 12 * age * age + 6 * sin(7 * age + i) + i % 5 - 2);
            const v = y - round(age * (25 + 31 * hash2(i, 7)));
            g.globalAlpha = 1 - age * age;
            a.vl(u, v, age < 0.26 ? 2 : 1, age < 0.32 ? cream : '#ff993a');
        }
    }

    function air(g, w, h, cx, cy, t, night) {
        // Keep airborne sand in world space even when the camera scrolls.
        for (let j = floor(cy / 70) - 1; j <= (cy + h + 10) / 70; j++) {
            for (let i = floor((cx - t * 6) / 70) - 1; i <= (cx + w - t * 6 + 10) / 70; i++) {
                const phase = hash2(i + 25, j) * 6.28, al = sin(phase + t * 1.21);
                if (al < 0) continue;
                const x = round(70 * (i + hash2(i, j)) - cx + t * 6 + sin(t + phase) * 6);
                const y = round(70 * (j + hash2(j, i + 19)) - cy + cos(t * 0.77 + phase) * 5);
                g.globalAlpha = al * 0.5;
                g.fillStyle = night ? '#fff0bf' : '#fffcea';
                g.fillRect(x, y, al > 0.9 ? 2 : 1, 1);
            }
        }
    }

    function vignette(g, w, h, alpha) {
        if (!veil || view !== w + '/' + h) {
            const [image, ctx] = mk(w, h);
            ctx.translate(w / 2, h / 2); ctx.scale(w / 2, h / 2);
            const grad = ctx.createRadialGradient(0, 0, 0.44, 0, 0, 1.42);
            grad.addColorStop(0, 'rgba(14,10,41,0)');
            grad.addColorStop(0.53, 'rgba(14,10,41,0.12)');
            grad.addColorStop(1, 'rgba(14,10,41,0.64)');
            ctx.fillStyle = grad; ctx.fillRect(-1, -1, 2, 2);
            veil = image; view = w + '/' + h;
        }
        g.globalAlpha = alpha; g.drawImage(veil, 0, 0);
    }

    function illuminate(g, m, vis, cx, cy, L) {
        const { VW: w, VH: h, time: t, player: p, tintG: tg } = Game;
        const outage = GizaNight.offline(m);
        const still=Game.set.motion===1;
        if (m.outdoor) GizaAtmosphere.heat(g,m,cx,cy);
        const amount = m.outdoor ? L.dark : m.dark ? 1 : .52 + L.dark*.13;
        g.save();
        if (amount > 0 || (m.outdoor && L.c[2] < 255)) {
            const ambient = m.outdoor ? L.c.map((c, i) => round(c + [9, 19, 54][i] * amount))
                : m.dark ? (m.key.startsWith('INT_SHAFT') ? [78, 101, 135] : [45, 73, 107]) : outage ? [104, 117, 155] :
                  [round(204-52*L.dark),round(194-52*L.dark),round(209-32*L.dark)];
            const lights = [];
            tg.save();
            tg.globalCompositeOperation = 'source-over';
            tg.fillStyle = 'rgb(' + ambient.join(',') + ')'; tg.fillRect(0, 0, w, h);
            tg.globalCompositeOperation = 'lighter';
            if (amount > 0) {
                if (m.outdoor) GizaAtmosphere.headlights?.(tg, m, cx, cy, amount, pool);
                if (!m.outdoor) GizaInteriors.fill(tg,m,cx,cy,L,pool,outage);
                // Reflected moonlight at the spring catches the papyrus and
                // the sides of the limestone bank without tinting the whole map.
                if (m.outdoor && cx < 460 && cy < 680 && cy + h > 285)
                    pool(tg, 265 - cx, 468 - cy, 214, 187, '#20abc9', 0.58 * amount);
                if (m.outdoor && cx<340 && cx+w>180 && cy<550 && cy+h>385)
                    pool(tg,260-cx,435-cy,65,78,'#bfeeff',.53*amount);
                for (const e of m.ents) {
                    const li = e.light;
                    if (!li || e.gone || (e.nightOnly && L.dark <= 0.5)) continue;
                    if (outage && (m.outdoor ? /^(ow_pathlamp|d_worklamp|generator|fl_ministry_post|fl_trailer)/.test(e.id) : !e.person)) continue;
                    const held = e.person && (e.label === 'Rais Abdallah' || e.id === 'c1p_oldwoman');
                    const x = round(e.x + (e.person || !e.w ? 0 : e.w / 2) + (held ? 9 : li.x) - cx);
                    const y = round(e.y + (e.person || !e.w ? 0 : e.d) + (held ? -12 : li.y) - cy);
                    const r = Math.max(held ? 94 : 0, li.r * 1.53), far = Math.max(r, li.far || 0);
                    if (x < -far || x > w + far || y < -far || y > h + far) continue;
                    const fire = e.id === 'rest_brazier';
                    const pulse = !still && (li.flicker || fire) ? 0.96 + 0.04 * sin(t * 11 + x + cx) + 0.02 * cos(t * 16) : 1;
                    const power = amount * pulse;
                    const clipped=typeof Sunlight!=='undefined'&&Sunlight.clipStart(tg,x,y,far,e);
                    if (li.far) pool(tg, x, y, far, far * 0.73, li.c, 0.31 * power);
                    pool(tg, x, y, r, r * 0.86, li.c, power * (fire ? 1 : 0.86));
                    if (m.outdoor && r > 70) pool(tg, x + 2, y + 27, r * 0.76, r * 0.4, li.c, power * 0.34);
                    if(clipped)tg.restore();
                    lights.push({x, y, color: li.c, r, power, fire, lamp: e.id && e.id.startsWith('ow_pathlamp')});
                }
                // The mechanic works by a caged amber pilot light. It
                // goes cold with the engine, even if the mains are still live.
                if (m.outdoor && !sflag('night_blackout') && cx<GizaRoad.east(2176) && cy<976 && cx+w>GizaRoad.east(1984) && cy+h>783){
                    pool(tg,GizaRoad.east(2088)-cx,872-cy,74,59,'#ffa653',.62*amount);
                    pool(tg,GizaRoad.east(2092)-cx,872-cy,24,20,'#ffd680',.82*amount);
                }
                for (const e of vis) {
                    if (e.person) {
                        const x = round(e.x - cx), y = round(e.y - 14 - cy);
                        pool(tg, x, y, e.me ? 48 : 27, e.me ? 56 : 36, '#ffe9de', amount * (e.me ? 0.63 : 0.34));
                        if (e.me && m.dark) {
                            const clipped=typeof Sunlight!=='undefined'&&Sunlight.clipStart(tg,x,y,122);
                            pool(tg, x, y, 122, 97, '#ffdd98', 0.76);
                            if(clipped)tg.restore();
                        }
                    } else if (e.life) {
                        const x = round(e.x - cx), y = round(e.y - 14 - cy);
                        pool(tg, x, y, e.camel ? 56 : 36, e.camel ? 52 : 44, '#ffe4b5', 0.38 * amount);
                    } else if (m.outdoor && e.spr && e.spr.windows) {
                        const sp = e.spr;
                        // Cool skylight along the upper canvas, gold below.
                        const left = round(e.x + sp.ox - cx), top = round(e.y + sp.oy - cy);
                        pool(tg, left + (sp.c.width >> 1), top + 9, sp.c.width * 0.62, 54, '#739cfb', 0.24 * amount);
                        for (const [u, v, r] of e.spr.windows) {
                            const x = round(e.x + u - cx), y = round(e.y + v - cy);
                            pool(tg, x, y, r * 1.62, r * 1.43, '#ffb058', 0.88 * amount);
                            lights.push({x, y, color: '#ff912f', r, power: 0.84 * amount});
                        }
                    }
                }
                if (m.outdoor) for (const d of m.doors) {
                    if (!d.b || d.b.gone) continue;
                    const x = round(d.x + d.w / 2 - cx), y = round(d.y + d.h - cy);
                    if (x < -85 || x > w + 85 || y < -70 || y > h + 80) continue;
                    const clipped=typeof Sunlight!=='undefined'&&Sunlight.clipStart(tg,x,y,98,d.b);
                    pool(tg, x, y - 5, 95, 63, '#ffa446', 0.76 * amount);
                    tg.fillStyle = '#ffd374';
                    for (let i = 0; i < 37; i++) {
                        const dx = 11 + floor(i * 0.65);
                        tg.globalAlpha = amount * 0.54 * (1 - i / 37);
                        tg.fillRect(x - dx, y + i - 5, dx * 2, 1);
                    }
                    if(clipped)tg.restore();
                }
            }
            tg.restore();
            g.globalCompositeOperation = 'multiply'; g.drawImage(Game.tintC, 0, 0);
            g.globalCompositeOperation = 'screen';
            g.globalAlpha = amount; g.fillStyle = m.dark ? '#051423' : '#040817'; g.fillRect(0, 0, w, h);
            if (!m.outdoor) GizaInteriors.bounce(g,m,cx,cy,L,pool,outage);
            for (const {x, y, color, r, power, fire, lamp} of lights) {
                const size = fire ? 49 : Math.min(33, r * 0.43);
                pool(g, x, y, size, size, color, power * (fire ? 0.44 : 0.32));
                pool(g, x, y, size * 0.36, size * 0.36, '#ffd47d', power * 0.35);
                if (fire && !still) sparks(g, x, y, t);
                if (lamp && power > 0.55 && !still && GizaWeather.at(cx+x,cy+y)<.30) {
                    for (let i=0;i<2;i++){
                        const q=t*(i?1.93:2.56)+(x+cx)*.06+(y+cy)*.031+i*2;
                        const u=round(x+sin(q)*(9+i*6)+sin(4*q)*3);
                        const v=round(y-5+cos(q*1.8)*9+sin(q*.46)*5);
                        const span=Math.abs(sin(q*8))>.53?1:0;
                        g.globalAlpha=.86;g.fillStyle=cream;
                        g.fillRect(u-span,v,1+span*2,1);
                        g.fillStyle='#dca069';g.fillRect(u,v+1,1,1);
                    }
                }
            }
            g.globalCompositeOperation = 'source-over';
        }
        if (m.outdoor && !still) air(g, w, h, cx, cy, t, amount > 0.5);
        vignette(g, w, h, 0.21 + 0.58 * amount);
        g.restore();
    }

    return { prepare, shadows, person, illuminate, stride, examine, preview };
})();
