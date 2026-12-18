// Only the Giza opening enters this group. Input handlers run in game.js
// alongside the existing modal, vehicle and investigation controls.
const GizaWitness=(()=>{
    const world=[GizaVigil,GizaRounds,GizaCloseups,GizaIntrusion,GizaSoundscape,{draw:GizaCasebook.notice}];
    const story=[GizaVigil,GizaRounds,GizaCloseups,GizaIntrusion,GizaCasebook];
    function prepare(m){for(const sys of world)sys.prepare?.(m);}
    function enter(m){for(const sys of world)sys.enter?.(m);}
    function step(dt,I){
        for(const sys of world){
            if(sys===GizaIntrusion)continue; // after pause / map, before player movement
            if(sys.step?.(dt,I)||Dlg.active||Game.fade||Menu.open||GizaVigil.playing())return true;
        }
        return false;
    }
    function draw(g,m,cx,cy){for(const sys of world)sys.draw?.(g,m,cx,cy);}
    function extend(key,choices){for(const sys of story)sys.extend?.(key,choices);}
    function departure(lines){for(const sys of story)sys.departure?.(lines);}
    return {prepare,enter,step,draw,extend,departure};
})();
