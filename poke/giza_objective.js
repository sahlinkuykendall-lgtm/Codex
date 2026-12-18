// The main investigation belongs to the story, not the order in which side
// tasks arrive. Reconstruct the next lead from the save, including shortcuts.
const GizaObjective = (() => {
    const {abs, round, hypot, PI, atan2} = Math;
    const pin = 'giza_main';
    const locate = (m,id) => m.ents.find(e=>e.id===id && !e.gone);
    function lead(f,room) {
        if (f.ch1_complete) return null;
        if (f.codex) return ['fl_toolshed','Choose a way out','Find store','Return to the store.','The Codex is safe. At the find store you can decide how to leave Giza.'];
        const clue=f.trenchA || f.trenchB_known || f.hana_card;
        if (!f.gate_open) {
            if (f.payroll==='confront_pending' && f.revisit_rais)
                return ['tariq_talk','Return to the Rais','Rais Abdallah','Discuss the shortfall.','You left the cash in the drawer. Ask the Rais about the other options, or reconsider with Lindqvist.'];
            if (f.payroll==='confront_pending')
                return ['c1a_lindqvist','Question Lindqvist','Dr. Lindqvist','Ask about the missing pay.','Find him by the site trailer and ask about the missing wages. You can still return to the Rais to reconsider.'];
            if (!clue && !f.desk_seen && !f.hana_miriam && !f.met_hana) {
                if(f.lena_event==='searching')
                    return ['tent_codex','Check Miriam’s tent','Miriam’s tent','Watch the moving lights.','Someone is searching her tent. Approach the doorway or come back after they leave.','INT_TENT'];
                if(room==='INT_TENT')
                    return ['tent_codex','Inspect Miriam’s desk','Miriam’s tent','Face the desk. Press Space.','Miriam left in a hurry. Check her desk for clues about her last night.','INT_TENT'];
                return ['tent_codex','Search Miriam’s tent','Miriam’s tent','Walk up through the door.','Find out why Miriam disappeared. Enter her tent from the south and examine her desk.','INT_TENT'];
            }
            if (!clue && !f.hana_miriam && !f.met_hana)
                return ['c1a_hana','Ask Hana about Miriam','Hana', f.desk_photo?'Ask about the photograph.':'Find her at the worktable.','Hana was with Miriam on her last night. Ask what happened at the conservation table.'];
            return ['tariq_talk','Ask the Rais about wages','Rais Abdallah','Find him by the fire.','Rais Abdallah has the gate keys. Find him by the workers’ fire and decide how to handle the unpaid wages.'];
        }
        if (f.mag_key)
            return ['fl_toolshed','Open the find store','Find store','Check the seal on the door.','You have the brass key. Examine the sealed door in the dig zone when you’re ready.'];
        if (clue)
            return ['ow_sieve',f.sieve_retry?'Try the sieve again':'Sift the Trench B spoil','Sieve','Use the sieve by the heaps.','Follow the backfill records to the sieve. Decide how to sift the marked heap.'];
        if(room==='INT_DIGSHED')
            return ['digshed_clip','Check the dig records','Dig shed','Inspect the clipboard.','Read Miriam’s last entries on the clipboard.','INT_DIGSHED'];
        return ['trench','Investigate Trench A','Trench A','Look along the trench rim.','Follow Miriam’s survey east to Trench A. The dig shed also holds her records.'];
    }
    // x and y stay in outdoor coordinates for the map. The compass can
    // instead guide the player through a door, a gate, or to a moving NPC.
    function current() {
        const m=Game.map, out=Game.maps.ch1;
        if (!m || !out || !area().giza || !Game.story || Game.arrivalRais) return null;
        const row=lead(Story.s.flags,m.key);
        if (!row) return null;
        const [id,title,label,detail,summary,room]=row;
        const dest=room ? out.doors.find(d=>d.to===room) : locate(out,id);
        if (!dest) return null;
        const x=dest.person?dest.x:id==='trench'?dest.x:dest.x+dest.w/2;
        const y=dest.person?dest.y:room?dest.y+dest.h:id==='trench'?dest.y+dest.d/2:dest.y+dest.d;
        const p=Game.player;
        let nav={x,y,door:!!room}, cue=detail, action='', markY=y-(dest.person?47:room?23:29);
        if(!m.outdoor) {
            const e=m.key===room && locate(m,id), exit=m.exit;
            if(e) {
                nav={x:e.x+e.w/2,y:e.y+e.d};
                markY=e.y-8;
            } else if(exit) {
                nav={x:exit.x+exit.w/2,y:exit.y+4,exit:true};
                cue=m.up?'Climb back up the ladder.':'Walk down to the exit.';
                markY=exit.y-14;
            }
        } else if(id==='ow_sieve'||id==='fl_toolshed') {
            // Aim for the opening until the direct bearing clears the fence.
            const gate=locate(out,'dig_gate');
            if(gate && p.y>gate.y+10) {
                const [west,east]=out.camp.fences, opening=(east[0]-west[1])*TILE;
                const gx=west[1]*TILE+opening/2, gy=gate.y+10;
                const cross=p.x+(x-p.x)*(p.y-gy)/(p.y-y);
                if(abs(cross-gx)>opening/2-14) {
                    nav={x:gx,y:gy,via:true};
                    cue='Go through the dig gate.';
                    markY=gy-14;
                }
            }
        }
        const dx=nav.x-p.x,dy=nav.y-p.y,dist=hypot(dx,dy);
        // Keep the marker above the player's hat when standing at a door.
        if (nav.door && abs(dx)<18 && markY<p.y+6) markY=Math.min(markY,p.y-47);
        const facing=!!(Game.target && Game.target.id===id && (room ? room===m.key : m.outdoor));
        const near=dist<2.6*TILE;
        if (nav.door && !near && Story.s.flags.lena_event!=='searching') {
            if (dy>0) cue='Go around to the front.';
            else if (dy < -6*TILE && abs(dx)>TILE && abs(dx)<-dy)
                cue=dx<0?'Head up the road, then left.':'Head up, then right.';
            else cue='Enter from the south.';
        }
        if (!nav.exit && !nav.door && !nav.via) {
            if(facing) action=dest.person?'Space to talk':'Space to inspect';
            else if(near) action=dest.person?'Face them and press Space.':'Face it and press Space.';
            else if(dest.person && id==='c1a_lindqvist') cue='Find him by the trailer.';
            if(action) cue=action;
        }
        // Suggest a ride only when crossing the plateau. Never replace a
        // nearby interaction or change the actual bearing and story target.
        if(m.outdoor && !action && abs(dx)>70*TILE && !GizaTransit.riding() && !GizaTransit.mounted()) {
            const {stations,nodes}=GizaTransit.network;
            const to=i=>hypot(nodes[i][0]-nav.x,nodes[i][1]-nav.y);
            const stop=stations.reduce((best,_,i)=>to(i)<to(best)?i:best,0);
            cue='Shuttle to '+stations[stop]+' · M';
        }
        const head=['N','NE','E','SE','S','SW','W','NW'][round(4*atan2(dx,-dy)/PI+8)%8];
        const bearing=facing?'Here':dist<TILE?'Nearby':head+'  '+round(dist/TILE)+' m';
        return {title,label,x,y,id,room,nav,markY,detail:cue,summary,bearing,facing,near,action};
    }
    function manual(goal=current()) {
        return !goal || !!(Story.s.track && Story.s.track===Tracker.id);
    }
    function flash() {
        if (manual()) return Tracker.flash();
        Tracker.flashT=3;
        Sfx.move();
    }
    return {current,manual,flash,pin};
})();
