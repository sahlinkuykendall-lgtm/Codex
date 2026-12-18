// Photography for the Archaeologist's first night. Camera motion never feeds
// into the collision map, inputs or the coordinates stored in a save.
const GizaLens = (() => {
    const { abs, round, sin, cos, exp, min, max, floor } = Math;
    const clip = (a, v, b) => min(b, max(a, v));
    const smooth = x => (x = clip(0, x, 1), x * x * (3 - 2 * x));
    const depth = m => m && /^INT_SHAFT[123]$/.test(m.key) ? Number(m.key.slice(-1)) : 0;
    const systemReduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const reduced = () => systemReduced || Game.set.motion === 1;
    let shot, surface, inspected, climb, effect, flash, lastScene, shadows;

    function enter(old, m) {
        GizaActions.enter();
        shot = inspected = climb = effect = lastScene = flash = null;
        const a = depth(old), b = depth(m);
        if (Game.fade && Game.fade.done && Game.state === 'play' && a !== b && !reduced() && !EndCard.open)
            climb = { t: Game.time, down: b > a };
    }
    function examine(e) { climb = null; inspected = { e, t: Game.time }; GizaActions.examine(e); }
    function travelling(I, keys) {
        if (!climb) return false;
        if (Dlg.active || reduced() || Game.time - climb.t > 1.32 || I.ok || I.back || I.menu || I.map || I.phone ||
            (!Game.fade && (keys.up || keys.left || keys.down || keys.right))) {
            climb = null;
            return false;
        }
        return true;
    }
    function ladder(g) {
        if (!climb) return;
        const t = (Game.time - climb.t) / 1.32;
        if (t < 0 || t > 1) return;
        const w = Game.VW, h = Game.VH;
        g.save();
        // The standard door fade takes us to black. Come out of the dark
        // on the ladder and dissolve through the last few rungs.
        const a = smooth((1 - t) / 0.21);
        if (!surface || surface[0].width !== w || surface[0].height !== h) surface = mk(w, h);
        const [c, s] = surface;
        s.save();
        GizaDescent.draw(s, w, h, t, climb.down);
        s.restore();
        if (t < 0.09) { s.fillStyle = 'rgba(4,5,19,' + (1 - smooth(t / .09)) + ')'; s.fillRect(0, 0, w, h); }
        g.globalAlpha = a;
        g.drawImage(c, 0, 0);
        g.restore();
    }

    function subject(m, p) {
        if (Game.arrivalRais && m.people.includes(Game.arrivalRais)) return Game.arrivalRais;
        const e = inspected && inspected.e;
        if (e && !e.gone && Math.hypot(p.x - e.x, p.y - e.y) < 225) return e;
        if (!Dlg.speaker) return null;
        return m.people.find(q => q.label === Dlg.speaker && !q.gone && Math.hypot(p.x - q.x, p.y - q.y) < 100);
    }

    // Move the frame to the speaker and leave room for replies. Use a short
    // lens for discoveries, then return to the walking view as control resumes.
    function frame(m, cx, cy, w, h) {
        const p = Game.player, t = Game.time;
        const onRoad = m.outdoor && !reduced() && GizaTransit.riding();
        // The seat and the player's feet coincide in the simulation. During
        // boarding the photographed passenger still has to cross the step.
        if (onRoad) {
            const at=GizaTransit.passengerPoint();
            if (at) {
                cx+=round(at.x)-round(p.x);
                cy+=round(at.y)-round(p.y);
            }
        }
        const cut = !shot || w !== shot.w || h !== shot.h ||
            Math.hypot(shot.px - p.x, shot.py - p.y) > 64;
        if (cut) shot = { w, h, px:p.x, py:p.y, baseX:cx, baseY:cy, z:1, x:cx+w/2, y:cy+h/2, t };
        const s = shot, dt = min(.1, max(0, t - s.t)), scene = Dlg.active && Story.cur;
        if (scene !== lastScene) {
            lastScene = scene;
            if(scene==='c1a_trenchA_find')GizaActions.excavate();
            if (['puzzle_glyph_fail','puzzle_glyph_solved','c1a_woke'].includes(scene)) flash = t;
            if (['c1a_sieve_key', 'c1a_trenchA_find','c1a_codex','puzzle_glyph_solved','c1a_shaft_l3','c1a_headlights','c1p_tower_top'].includes(scene))
                effect = { key: scene, t };
            else effect = null;
        }
        if (!Dlg.active && inspected && t - inspected.t > 0.12 && !Mini.cur && !Picture.open) inspected = null;
        const safe = !Menu.open && !WorldMap.open && !Phone.open && !EndCard.open && !Picture.open && !Mini.cur;
        const track = safe && Dlg.active, digging = safe && Detector.dig && m.outdoor;
        // A paused game must not discard the previous shot or finish a move
        // behind the menu. Repeated draws at the same time are idempotent.
        if (!safe && !cut && !reduced()) {
            if(s.release)s.release.t+=dt;
            s.t=t;
            return s;
        }
        if(onRoad){
            if(!s.seated){s.seated=true;s.roadX=cx;s.roadY=cy;}
            // The damped camera follows only distance already driven. This
            // rounds off right-angle turns without aiming ahead of the van.
            const k=1-exp(-dt*18);
            s.roadX=cx+clip(-23,(s.roadX-cx)*(1-k),23);
            s.roadY=cy+clip(-18,(s.roadY-cy)*(1-k),18);
            cx=round(s.roadX);cy=round(s.roadY);
        }else if(s.seated){
            s.seated=false;
            if(!reduced()&&!cut)s.release={t:s.t,z:s.z-1,dx:s.x-cx-w/2,dy:s.y-cy-h/2};
        }
        // Free movement is anchored to the player's resolved position. Only
        // the framing of a stationary conversation or dig gets eased.
        const closeup = (track || digging) && !reduced();
        let z = 1, x = cx + w / 2, y = cy + h / 2;
        if (closeup) {
            const e = track && subject(m, p);
            const [fx, fy] = track ? GizaHud.focalPoint() : [w / 2, h * .47];
            const focus = e && !e.person && e.spr;
            const tx = e ? e.x + (e.w || 0) / 2 : p.x;
            const ty = e ? e.y + (e.d || 0) - (focus ? min(38, e.spr.c.height * .4) : 15) : p.y - 11;
            const weight = e && e.person ? 0.54 : focus ? 0.65 : 0.38;
            const centerX = p.x + clip(-70, tx - p.x, 70) * weight;
            const centerY = p.y - 14 + clip(-60, ty - (p.y - 14), 60) * weight;
            // Keep a conversation on a single lens when narration alternates
            // with speech. Pull in further only for an important find.
            z = digging ? 1.36 : effect ? 1.5 : e?.person || Game.arrivalRais ? 1.47 :
                focus ? 1.33 : Dlg.speaker || Dlg.choices?.length>2 ? 1.34 : 1.14;
            if (track && !effect && s.speaking && e && e===s.subject) z = s.dialogueZoom;
            s.speaking=track;s.subject=e;s.dialogueZoom=z;
            if (Game.set.zoom === 2 || h < 225) z = 1 + (z - 1) * .59;
            x = centerX + (w / 2 - fx) / z;
            y = centerY + (h / 2 - fy) / z;
        }
        // Clamp to the lit part of small rooms and to the plateau boundary.
        const bound = (n, limit, size) => limit < size ? limit / 2 : clip(size / 2, n, limit - size / 2);
        if (closeup) {
            s.release = null;
            // Ease into a conversation from rest, avoiding the initial jump
            // when an NPC speaks on the first frame in a room.
            s.hold=(s.hold||0)+dt;
            const easing=1-exp(-dt*(track?9:11)*smooth(s.hold/.16));
            s.z += (z - s.z) * easing;
            if (abs(s.z - z) < .003) s.z = z;
            s.x += (x - s.x) * easing;
            s.y += (y - s.y) * easing;
        } else {
            s.speaking=false;s.hold=0;
            // Fade out only the shot's offset. Walking during the transition
            // still moves the frame by exactly the distance travelled.
            if (s.z !== 1 && !s.release && safe && !reduced())
                s.release = {t:s.t, z:s.z-1, dx:s.x-s.baseX-w/2, dy:s.y-s.baseY-h/2};
            const r = s.release;
            const weight = r && safe && !reduced() ? 1 - smooth((t-r.t)/.32) : 0;
            s.z = weight ? 1 + r.z*weight : 1;
            s.x = weight ? x + r.dx*weight : x;
            s.y = weight ? y + r.dy*weight : y;
            if (!weight) s.release = null;
        }
        s.baseX = cx; s.baseY = cy;
        const sw = w / s.z, sh = h / s.z;
        s.px = p.x; s.py = p.y; s.t = t;
        let left = bound(s.x, m.pw, sw) - sw / 2, top = bound(s.y, m.ph, sh) - sh / 2;
        if (flash != null && closeup) {
            const age = t - flash, k = 1 - smooth(age / .36);
            top += sin(age * 27) * 1.5 * k;
        }
        const ox = round(bound(left + sw / 2, m.pw, w) - w / 2);
        const oy = round(bound(top + sh / 2, m.ph, h) - h / 2);
        s.cx = ox; s.cy = oy;
        s.u = clip(0, left - ox, w - sw); s.v = clip(0, top - oy, h - sh);
        s.wide = sw; s.high = sh;
        if (s.z !== 1 && (!surface || surface[0].width !== w || surface[0].height !== h)) surface = mk(w, h);
        return s;
    }
    // Fully cover the room swap even if it occurs between display frames.
    // The endpoints are flat, so an exit never flashes the next map.
    function dissolve(f){return smooth(f*1.12);}

    function stage(g) { return shot.z === 1 ? g : surface[1]; }
    function project(x, y) {
        return shot ? [(x - shot.u) * shot.z, (y - shot.v) * shot.z] : [x,y];
    }

    // A separate plane of palm leaves moves faster than objects at ground
    // level. The short edge masks fade before the centre of the playable view.
    function frond(mirror, day) {
        const [c,g] = mk(131, 109), a = pa(g);
        const tones = day ? ['#302837','#234340','#316058','#789b55','#c7b956']
            : ['#0d1127','#101d34','#18314a','#285064','#4e7b7d'];
        if (mirror) { g.translate(c.width, 0); g.scale(-1, 1); }
        const r = rng('camp canopy ' + mirror);
        for (let k = 3; k >= 0; k--) {
            const u = [120,94,62,28][k], v = [3,34,55,92][k];
            let px = -2, py = 2;
            for (let i = 1; i <= 24; i++) {
                const t = i / 24, x = round(u * t - 4), y = round(v * t - sin(t * 3.13) * (u * .19) + k * 4);
                const len = round((5 + 34 * sin(t * 2.69)) * (.69 + r() * .45));
                const end = x + round(len * (.46 + 0.4 * t) - k * 3);
                a.poly([[px,py],[x,y],[end-4,y+len-10],[end,y+len]],tones[0]);
                a.line(x-1,y,end-1,y+len-4,tones[1+k%2]);
                a.line(x-1,y,end-4,y+round(len*.65),tones[2]);
                if (r() < .51) a.line(x,y,end-3,y+round(len*.44),tones[3]);
                if (i % 3) a.px(end-1,y+len-4,tones[4]);
                a.line(px, py, x, y, tones[2]);
                px=x; py=y;
            }
        }
        return c;
    }
    function foreground(g, m, s, t) {
        if (!m.outdoor || Search.near(48)) return;
        const wx = s.cx + s.u + s.wide / 2, wy = s.cy + s.v + s.high / 2;
        const day = Game.light().dark < .4;
        if (!shadows || shadows.day !== day) shadows = { day, pair: [frond(false,day),frond(true,day)] };
        // These canopies project into the corners near their trees only.
        for (const [x,y,reach] of [[1274,1348,173],[280,500,255],[536,996,148],[1390,818,152]]) {
            const d = Math.hypot(x-wx, y-wy);
            if (d > reach) continue;
            const alpha = (1 - smooth((d/reach-.35)/.65)) * (Dlg.active ? .94 : .87);
            const scale = min(1.2, s.w / 490, s.h / 275);
            g.save(); g.globalAlpha = alpha;
            for (let i = 0; i < 2; i++) {
                const wave = reduced() ? 0 : sin(t * 1.75 + i) * 2;
                const dx = clip(-54, (x-wx)*.63, 54);
                const dy = clip(-65, (y-wy)*.6, 35);
                const X = (i ? s.w - 84*scale : -49*scale) + dx + wave;
                g.drawImage(shadows.pair[i],round(X),round(-17*scale + dy + wave*0.6),round(131*scale),round(109*scale));
            }
            g.restore();
        }
    }
    // The courier turns off the road. Light crosses the actual storage
    // yard and the player, fading as the car swings back to face the gate.
    function headlights(g, s, elapsed) {
        const t = reduced() ? 0.64 : min(1, elapsed / 2.7);
        const a = smooth(t / .32) * (1 - .6 * smooth((t - .73) / .27));
        const y = s.h * .80, x = s.w + 15, far = s.w * .04;
        const aim = s.h * (.28 + .32*cos(t*3.6));
        g.save();
        g.globalCompositeOperation = 'screen';
        for (const i of [-1,1]) {
            const cy = y + i*8;
            for (let j=0;j<10;j++) {
                const wide = 12 + j * 3;
                const grad = g.createLinearGradient(far, 0, x, 0);
                grad.addColorStop(0,'rgba(255,222,149,0)');
                grad.addColorStop(.6,'rgba(255,208,125,.043)');
                grad.addColorStop(1,'rgba(255,230,188,.115)');
                g.fillStyle=grad; g.globalAlpha=a;
                g.beginPath();g.moveTo(x,cy-2);g.lineTo(far,aim+i*12-wide);
                g.lineTo(far,aim+i*12+wide);g.lineTo(x,cy+2);g.fill();
            }
        }
        g.restore();
    }
    function finish(g, m) {
        const s = shot;
        if (s.z !== 1) {
            g.drawImage(surface[0], s.u, s.v, s.wide, s.high, 0, 0, s.w, s.h);
            const p = Game.player, [u,v] = project(p.x-s.cx, p.y-s.cy);
            Game.cam = [p.x-u,p.y-v];
        }
        foreground(g, m, s, Game.time);
        if (effect) {
            const elapsed = Game.time - effect.t;
            if (effect.key === 'c1a_headlights') headlights(g,s,elapsed);
            else if (effect.key === 'c1p_tower_top') {
                // The tower ladder dissolves into the uninterrupted panorama.
                // The player can advance the line at any point.
                if(!reduced() && elapsed<1.8)
                    GizaDescent.scaffold(g,s.w,s.h,min(1,elapsed/1.58),1-smooth((elapsed-1.43)/.37));
                else GizaSkyline.draw(g,s.w,s.h,Game.time);
            }
            else {
                // Give the working stroke time to lift the page. No delay is
                // inserted into the choices or the actual story clock.
                const delay=effect.key==='c1a_trenchA_find'&&!reduced() ? .9 : 0;
                if(elapsed>=delay)GizaFinds.draw(g,s.w,s.h,effect.key,elapsed-delay,reduced());
            }
        }
    }
    return { enter, examine, frame, stage, project, finish, travelling, ladder, frond, dissolve };
})();
