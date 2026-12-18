// ============================================================
// THE CODEX OF GIZA — POKE STYLE: THE CAMP MAP (poke/camp.js)
// Chapter 1's camp, laid out fresh on a tile grid the way a DS town is:
// open walks between yards, a crew shuttle across the concession,
// a rock plateau and palms all round the edge. Everything from the 3D
// chapter is here, and what each thing says still comes from the story
// (poke/map_ch1.js), looked up by its id.
//
//   campLayout()  → { W, H, tile: Uint8Array, things, trees, places, doors, spawn }
//   CampGround    → paints the tiles, crisp: flat colours, hard edges
// ============================================================

const T = { SAND: 0, PATH: 1, ROCK: 2, WATER: 3, DIG: 4, STONE: 5, RAIL: 6, GRAVEL: 7, YARD: 8, FIELD: 9, ROAD: 10, SEA: 11, REEF: 12, BEACH: 13, QUAY: 14, CANAL: 15, PAVE: 16, LOT: 17 };   // (sea, reef, beach and quay: the Red Sea coast, poke/marsa.js; canal, pavement and the terminal's lot: Port Said, poke/portsaid.js)
const SOLID_TILE = { [T.ROCK]: 1, [T.WATER]: 1, [T.SEA]: 1, [T.REEF]: 1, [T.CANAL]: 1 };

function campLayout() {
    // The survey uses two local grids. Keep the numbered dig plots, doors
    // and scatter IDs intact when setting out the distant eastern district.
    const gap = GizaRoad.tiles, east = x => x + gap;
    const booth = GizaRoad.booth(0)/TILE, tomb = GizaRoad.tomb(0)/TILE;
    const W = east(94), H = 70, tile = new Uint8Array(W * H);
    const set = (x, y, t) => { if (x >= 0 && y >= 0 && x < W && y < H) tile[y * W + x] = t; };
    const get = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? T.ROCK : tile[y * W + x];
    const rect = (x, y, w, h, t) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, t); };
    // a straight run of road from point to point, `r` + 1 tiles wide
    const path = (pts, r, t) => {
        for (let k = 0; k + 1 < pts.length; k++) {
            const [ax, ay] = pts[k], [bx, by] = pts[k + 1], n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 2;
            for (let s = 0; s <= n; s++) { const x = ax + (bx - ax) * s / n, y = ay + (by - ay) * s / n; for (let j = 0; j <= r; j++) for (let i = 0; i <= r; i++) set(Math.round(x + i), Math.round(y + j), t); }
        }
    };
    // ---- the edge: a rock plateau all round, a straight escarpment across the dig zone ----
    const R = rng('camp-edge');
    for (let x = 0; x < 94; x++) {
        const top = x > 14 && x < 64 ? 7 : 6 + Math.round(Math.sin(x * 0.3) * 1 + R() * 1.2), bot = 3 + Math.round(R() * 1.5 + Math.sin(x * 0.25));
        rect(x < 64 ? x : east(x), 0, 1, top, T.ROCK); rect(x < 61 ? x : east(x), H - bot, 1, bot, T.ROCK);
    }
    for (let y = 0; y < H; y++) { const l = 3 + Math.round(R() * 1.5 + Math.sin(y * 0.3)), r = 3 + Math.round(R() * 1.5 + Math.cos(y * 0.27)); rect(0, y, l, 1, T.ROCK); rect(W - r, y, r, 1, T.ROCK); }
    // The escarpment folds inward at the outer edge of the wadi. Leave a
    // continuous footpath on the camp side, including behind the shrine.
    for(let y=9;y<64;y++) {
        const bite=Math.round(4*Math.exp(-((y-18)**2)/38)+7*Math.exp(-((y-41)**2)/31)+6*Math.exp(-((y-62)**2)/21));
        rect(W-4-bite,y,bite+4,1,T.ROCK);
    }
    for(let x=4;x<88;x++){
        const bite=Math.round(6*Math.exp(-((x-11)**2)/51)+4*Math.exp(-((x-34)**2)/12)+6*Math.exp(-((x-70)**2)/41));
        rect(x < 61 ? x : east(x),H-4-bite,1,bite+4,T.ROCK);
    }

    // Quarry road. The cliffs stay on the far side of the dig fence.
    // The stepped northern benches open to the south. A second low ridge
    // frames the return road, with ample room between the two for walkers.
    const profile = (points, x) => {
        const i = points.findIndex(([u]) => u > x);
        if (i < 1) return points[i === 0 ? 0 : points.length - 1][1];
        const [u,v] = points[i-1], [a,b] = points[i];
        return Math.round(v + (x-u)*(b-v)/(a-u));
    };
    const north = [[0,7],[.05,23],[.10,31],[.16,31],[.16,24],[.24,21],
        [.30,30],[.36,32],[.42,28],[.49,22],[.57,30],[.60,30],[.60,26],
        [.65,26],[.65,32],[.69,32],[.75,18],[.79,22],[.83,29],[.93,32],[1,8]];
    const south = [[0,5],[.08,10],[.19,7],[.25,13],[.36,6],[.47,11],[.51,10],
        [.61,6],[.69,12],[.76,6],[.82,12],[.96,7],[1,5]];
    for(let i=0;i<gap;i++){
        const roll = Math.round(1.5*(vnoise(i,7,6,39)-.5));
        const a = Math.min(32,profile(north,i/gap)+roll);
        // The old shrine sits in a sheltered gap reached from Tomb Road.
        const fromShrine = Math.abs((61+i) - (49+tomb));
        const b = Math.min(13,profile(south,i/gap)-roll,4+Math.max(0,fromShrine-10)*2);
        rect(64+i,0,1,a,T.ROCK);
        rect(61+i,H-b,1,b,T.ROCK);
    }

    // ---- yards: packed earth in front of the buildings, where camp life happens ----
    rect(3, 25, 20, 8, T.YARD);                                                 // the workers' yard: fire, tables, darts
    rect(30, 27, 15, 5, T.YARD);                                                // the director's camp, in front of the tents
    rect(east(67), 49, 9, 2, T.YARD); rect(50, 49, 6, 2, T.YARD);
    rect(41+booth, 49, 8, 2, T.YARD);
    rect(29, 49, 9, 5, T.YARD); rect(east(63), 23, 7, 4, T.YARD);                    // the guard post, the booth

    rect(37, H - 6, 5, 6, T.SAND);                                              // the road out, south (closed)
    // Shared by collision-free transit, the walking map and the ground painter.
    // Each spine is centred on its two-tile road or single-tile footpath.
    const publicRoads = [
        [13.5,35,40,35],
        [40,38,east(73),38], [40,52,east(73),52],
        [40+booth,38,40+booth,52], [49+tomb,38,49+tomb,52], [49+tomb,52,49+tomb,62],
        [east(65),38,east(65),52], [east(73),24,east(73),38]
    ];
    const routes = [
        [40,9,40,H+1], ...publicRoads, [east(69),24,east(73),24],
        [12.5,19.5,12.5,26.5,14], [13.5,26.5,13.5,47.5,14], [9.5,19.5,12.5,19.5,14],
        [13.5,47.5,40,47.5,14], [40+tomb,62,49+tomb,62,13],
        [32.5,52.5,40,52.5,14], [19.5,47.5,19.5,59,14],
        [east(73),38.5,east(81.5),38.5,14], [east(73.5),12.5,east(73.5),24,14], [east(73.5),12.5,east(77.5),12.5,14],
        [40,26.5,48,26.5,14],
        [33.5,28,40,28,13], [13.5,26.5,20,26.5,13], [8,26.5,13.5,26.5,13],
        [20.5,15.5,40,15.5,12], [40,10.5,50.5,10.5,13], [60.5,31.5,60.5,38,15],
        [49,31.5,60.5,31.5,15], [east(60.5),31.5,east(65),31.5,15],
        [east(65),29,east(65),31.5,15], [east(69),50,east(73),50,13],
        [east(60.5),31.5,east(60.5),38,15]
    ];
    // The main road continues into two restricted areas. Only the
    // stretches between the public junctions carry lane markings.
    publicRoads.push([40,35,40,38], [40,38,40,52]);
    for(const [x,y,u,v,n] of routes){
        const offset=n ? .5 : 1;
        path([[Math.floor(x-offset),Math.floor(y-offset)],[Math.floor(u-offset),Math.floor(v-offset)]],n?0:1,T.PATH);
    }
    // Walking lines connect the ends of the roads to doorsteps. Keep
    // footprints out of the motor pool, dispatch yard and the dig fence.
    const walks = [
        [[33.5,28],[31.3,28.5],[29,29.6],[25,29.3],[21,28.8],[19,28.6]],
        [[20,26.5],[20.2,25.4],[22.3,25.4],[22.5,23.8],[26,23.6]],
        [[20.5,15.5],[20.3,14.1],[20.3,13.2]],
        [[50.5,10.5],[51.3,12.3],[51.7,13.9],[54.5,13.9]],
        [[13.5,47.5],[11.6,48.2],[10.7,49.3],[10.2,50.4]],
        [[19.5,59],[21.2,59.6],[24.5,59.7],[27.2,60.1]],
        [[34,47.5],[32,47.9],[30.8,48.4],[30,48.9]],
        [[29.1,51.6],[27.4,52.7],[24,53.3],[19.5,54]],
        [[77.5,12.5],[79.3,12.1],[80.6,11.7],[82.8,11.6]],
        [[81.5,38.5],[81,37.3],[81.3,36.4]],
        [[73,30.6],[75.5,31.1],[77,32.0],[76.6,34.7],[77.2,37.1],[79,38.5]],
        [[73,52],[75.3,52.9],[76.6,54.4],[76.9,55.8]],
        [[65,52],[64.2,53.5],[64.3,55.8],[65,56.4]],
        [[60.5,31.5],[59.6,28.7],[59.9,26],[62.5,24],[65,23.2],[69,24]],
        [[19.5,47.5],[17.3,46.8],[17.4,46.0]]
    ];
    for(const trail of walks)if(trail[0][0] >= 60.5)for(const point of trail)point[0]=east(point[0]);
    // A well-trodden crossing between the two drinking stops, with a
    // shortcut to the old weigh station and a trail to the quarry floor.
    walks.push(
        [[49+tomb,62],[51.2+tomb,61.9],[52.6+tomb,61.6],[54.9+tomb,61.6],[55.5+tomb,61.1]],
        [[116.6,36.5],[114,36.7],[112.5,38],[111.5,42.6],[113,46.1],[112.4,49],[111,52],[110.4,54],[108.2,55.6]],
        [[97.4,38],[96.3,39.3],[94.2,40.4],[94.8,41.9],[96.4,42.1]],
        [[85.5,38],[84.5,35.9],[82.1,34.2],[78.4,33.6],[76.2,32.1]],
        [[84,52],[84.8,50.8],[86.6,50.3],[88.5,49.4]],
        [[123,62],[125,60.1],[125.2,58.2],[124.8,56.9],[125.6,54.9],[127,52]],
        [[133,38],[135.2,40],[137.7,40.4],[138.1,43],[135.4,46.3],[130.2,49.1],[128.3,52]]
    );
    // ---- the oasis ----
    rect(5, 13, 6, 4, T.WATER); rect(6, 12, 4, 1, T.WATER); rect(6, 17, 4, 1, T.WATER); rect(4, 14, 1, 2, T.WATER); rect(11, 14, 1, 2, T.WATER);
    // ---- trench A: open, walk down into it (planks across) ----
    rect(east(75), 16, 4, 12, T.DIG);
    // ---- bedrock showing through: the fossil pavement, the old quarry floor ----
    rect(51, 39, 5, 3, T.STONE);
    rect(24, 8, 4, 2, T.STONE);
    // ---- the wadi: a dry gravel bed down the south-east ----
    path([[east(89), 45], [east(82), 49], [east(79), 54], [east(81), 58], [east(78), 64]], 1, T.GRAVEL);
    // ---- the supply line: rails in from the west to a halt ----
    for (let x = 3; x < 30; x++) set(x, 44, T.RAIL);
    for (let y = 40; y < 45; y++) set(29, y, T.RAIL);
    for (let x = 29; x < 34; x++) set(x, 40, T.RAIL);

    // ---- things, by the story's ids: [id, tile x, tile y, tiles wide, tiles deep] ----
    const things = [
        // --- the director's camp: two tents facing a yard, the finds table in the middle of it ---
        ['tent_bldg', 30, 24, 7, 3], ['c1m_hanatent', 45, 21, 4, 4], ['d_gearstor', 48, 29, 5, 2], ['d_tarp', 53, 30, 3, 1],
        ['d_equiptbl', 33, 29, 4, 1], ['c1a_finds', 34, 29, 2, 1], ['c1a_hana', 35, 31, 1, 1], ['ow_detector', 36, 30, 1, 1], ['satphone', 50, 23, 1, 1],
        ['c1m_mess', 23, 20, 6, 3], ['c1m_kitchen', 26, 26, 2, 2], ['d_lantern1', 29, 27, 1, 1], ['d_lantern2', 31, 31, 1, 1],
        ['c1a_lena', 33, 27, 1, 1], ['c1a_lenaman1', 29, 26, 1, 1], ['c1a_lenaman2', 38, 26, 1, 1],
        // --- the workers' camp: bunkhouse and office on the north of their yard ---
        ['dorm_bldg', 4, 22, 8, 3], ['foreman_bldg', 15, 22, 7, 3], ['water_barrels', 23, 25, 2, 2], ['d_antenna', 14, 21, 1, 1], ['d_dustbin', 20, 31, 1, 1],
        ['camp_darts', 5, 25, 1, 1], ['camp_radio', 11, 26, 1, 1], ['d_lantern3', 8, 25, 1, 1], ['d_lantern4', 17, 25, 1, 1],
        ['d_cooking', 4, 28, 5, 1], ['c1c_veg1', 3, 30, 2, 1], ['c1c_veg2', 7, 30, 2, 1], ['fl_cooking', 5, 28, 2, 1],
        ['rest_brazier', 16, 30, 1, 1], ['ow_tea', 14, 31, 1, 1], ['camp_dog', 18, 31, 1, 1], ['tariq_talk', 18, 29, 1, 1], ['c1a_saber', 12, 30, 1, 1],
        ['d_crates1', 21, 26, 2, 2], ['fl_crates', 21, 26, 2, 2],
        // --- the dig zone, under the escarpment, behind its fence ---
        ['fl_digshed', 17, 10, 6, 3], ['fl_toolshed', 52, 10, 5, 3], ['c1m_toolrack', 24, 14, 3, 1], ['d_toolbox1', 27, 15, 1, 1], ['fl_spoil', 45, 12, 3, 2], ['ow_spoil', 49, 14, 3, 2],
        ['d_spoil2', 29, 11, 2, 1], ['d_spoil3', 51, 17, 2, 1], ['ow_sieve', 43, 15, 1, 1], ['dig_gate', 37, 18, 5, 1], ['fl_stake_sam', 35, 16, 1, 1],
        ['puzzle_glyph', 33, 6, 1, 1], ['tunnel_mouth', 39, 6, 2, 1], ['c1a_mason', 26, 9, 1, 1], ['c1p_ramp', 44, 8, 6, 1], ['perimeter', 51, 9, 1, 1],
        ['d_stake1', 30, 14, 1, 1], ['d_stake2', 33, 12, 1, 1], ['d_stake3', 42, 12, 1, 1], ['d_worklamp1', 22, 13, 1, 1], ['d_worklamp2', 50, 12, 1, 1], ['d_bould1', 20, 16, 1, 1],
        // --- trench A, Lindqvist's trailer on its west side ---
        ['trench', 75, 16, 4, 12], ['fl_trailer', 64, 19, 5, 3], ['c1a_lindqvist', 67, 23, 1, 1], ['generator', 64, 27, 2, 1], ['fl_fuel_drums', 67, 29, 2, 1], ['sams_gear', 61, 23, 1, 1],
        ['c1m_trenchkit', 82, 18, 2, 2], ['fl_scaffold', 81, 23, 2, 2], ['d_sandbag1', 74, 14, 2, 1], ['d_sandbag2', 78, 14, 2, 1], ['d_sandbag3', 81, 28, 2, 1],
        ['d_rope_coil', 83, 21, 1, 1], ['d_bucket', 71, 25, 1, 1], ['d_worklamp3', 74, 15, 1, 1], ['d_worklamp4', 79, 26, 1, 1],
        // --- the guard post on the road in: the old Ministry post, the booth, Farouk ---
        ['fl_ministry_post', 68, 46, 7, 3], ['c1c_milcrates', 67, 49, 2, 1], ['d_min1', 77, 48, 4, 2], ['d_min2', 77, 51, 3, 2],
        ['fl_guard_booth', 43, 47, 3, 2], ['c1a_farouk', 42, 49, 1, 1], ['c1m_farouk_radio', 41, 49, 1, 1], ['inspector', 51, 48, 3, 2], ['d_truck2', 65, 54, 5, 2],
        // --- the supply line ---
        ['carts', 8, 43, 5, 1], ['c1a_hamid', 17, 45, 1, 1], ['d_truck1', 30, 41, 5, 2],
        // --- further out ---
        ['ow_oasis', 5, 12, 7, 6], ['ow_well', 13, 16, 2, 2], ['d_driftwood', 8, 19, 2, 1],
        ['ow_ruins', 20, 39, 6, 3], ['ow_ruin_note', 22, 43, 1, 1], ['fl_ruins', 19, 42, 1, 1], ['d_ruin1', 19, 38, 3, 1], ['d_ruin2', 26, 38, 1, 3], ['d_ruin3', 19, 43, 1, 1], ['d_ruin4', 25, 42, 2, 1], ['d_claypot', 18, 41, 1, 1], ['d_claypot2', 23, 37, 1, 1],
        ['c1p_cemetery', 21, 56, 7, 3], ['c1p_falsedoor', 24, 55, 1, 1], ['c1p_looterpit', 29, 60, 1, 1],
        ['c1p_maqam', 51, 58, 3, 3], ['c1p_oldwoman', 51, 62, 1, 1], ['ow_shelter', 79, 34, 5, 2], ['c1p_tower', 82, 9, 2, 2], ['ow_lookout', 78, 11, 1, 1], ['d_bould2', 59, 12, 2, 1],
        ['ow_wreck', 8, 50, 3, 2], ['ow_bones', 72, 58, 2, 1], ['c1p_pavement', 51, 39, 5, 3], ['c1a_horses', 30, 49, 3, 1], ['c1a_sayed', 33, 51, 1, 1],
        ['fl_gate_post', 36, 62, 1, 1], ['fl_sand_east', 85, 30, 1, 1], ['fl_stars', 34, 38, 1, 1], ['fl_boulder', 58, 33, 2, 1], ['fl_cactus', 29, 20, 1, 1], ['fl_palm', 27, 31, 1, 1],
        ['d_cact1', 27, 38, 1, 1], ['d_cact2', 49, 44, 1, 1], ['d_cact3', 58, 28, 1, 1], ['d_cact4', 8, 39, 1, 1], ['d_cact5', 29, 54, 1, 1], ['d_cact6', 84, 53, 1, 1], ['d_cact7', 56, 25, 1, 1], ['d_cact8', 21, 18, 1, 1], ['d_cact9', 14, 51, 1, 1],
        ['d_rockpile1', 6, 40, 1, 1], ['d_rockpile2', 75, 60, 1, 1], ['d_rockpile3', 29, 58, 2, 1],
        ['ow_roadblock0', 37, 66, 2, 1], ['ow_roadblock1', 40, 66, 2, 1],
        ['d_palm1', 52, 21, 1, 1], ['d_palm2', 55, 33, 1, 1],
        // --- water and food (every map has a well; jars where people work; dates) ---
        ['c1w_well2', 77, 32, 2, 2], ['c1w_zeer_dig', 41, 15, 1, 1], ['c1w_zeer_trench', 70, 21, 1, 1], ['c1w_zeer_post', 47, 48, 1, 1], ['c1w_sabil', 55, 60, 1, 1],
        ['c1f_datepalm', 12, 18, 1, 1], ['c1f_datepalm2', 28, 41, 1, 1],
    ];
    // the small finds scattered about (sherds, fossils, things half buried)
    const scatter = { ow_sherd: [[28, 12], [48, 18], [84, 32], [11, 40], [35, 58], [55, 14], [21, 20], [82, 47]], c1p_fossil: [[52, 39], [54, 39], [53, 41], [55, 41], [51, 41]],
        ow_cache: [[31, 9], [47, 11], [10, 47], [26, 53], [61, 56], [84, 14], [16, 20], [53, 31], [6, 47], [44, 43], [85, 41], [36, 36], [25, 10], [57, 29], [9, 37], [29, 43]] };
    // trees: the palms of the oasis and along the roads
    const trees = [[3, 11], [12, 12], [3, 17], [7, 10], [9, 20], [4, 20], [15, 14], [2, 24],
        [5, 11], [10, 11], [4, 12], [11, 17], [6, 18], [13, 13],                                                          // more palms round the oasis
        [15, 8], [16, 9], [15, 10], [16, 12], [15, 16], [16, 17], [14, 7], [16, 11], [15, 12], [16, 13], [16, 15],        // a grove from the cliff to the fence: no way round into the dig zone
        [25, 36], [29, 17], [36, 40], [46, 46], [10, 46], [62, 35], [81, 40], [63, 57], [30, 37], [18, 53], [24, 32], [55, 27], [61, 45], [59, 58], [36, 49], [11, 53], [75, 35], [86, 46], [57, 59], [42, 56], [68, 42], [83, 32]];
    // lamps along the roads, on the kerbs
    // lamps: exactly eight tiles apart, always on the same side: the west kerb of the main road,
    // the north kerb of the roads off it (placed where they're listed: nothing nudges them)
    const lamps = [[38, 21], [38, 29], [38, 37], [38, 45], [38, 53],           // the main road
        [30, 33], [22, 33], [14, 33],                                          // west to the workers' camp
        [47, 36], [55, 36], [63, 36],                                          // east, past the fossil pavement, to the trench path
        [47, 50],                                                              // to the guard post
        [12, 42], [20, 46], [38,59], [47,60], [71,36], [71,44], [71,50], [55,50], [63,50], [71,28]];
    // the fence round the dig zone: [x0, x1, y], the gate between the runs
    const fences = [[15, 36, 18], [42, 63, 18]];
    // and north from its east end to the cliff, so the trailer and trench A are outside and there's no way round by the trench
    const fencesV = [[63, 7, 18]];
    // planks across the trench: [x0, x1, y]
    const planks = [[75, 78, 19], [75, 78, 23], [75, 78, 26]];
    const places = [
        ['hub', "THE DIRECTOR'S CAMP", 37, 27, 8], ['worker', "THE WORKERS' CAMP", 12, 27, 9], ['dig', 'THE DIG ZONE', 38, 12, 11], ['oasis', 'THE OASIS', 8, 15, 6],
        ['trench', 'TRENCH A', 75, 22, 7], ['ministry', 'THE MINISTRY POST', 71, 49, 5], ['rail', 'THE SUPPLY LINE', 12, 44, 6], ['sheikh', "THE SHEIKH'S TOMB", 52, 61, 5],
        ['cemetery', "THE WORKERS' CEMETERY", 24, 57, 6], ['ruins', 'THE OLD VILLAGE', 22, 40, 4], ['shelter', 'BEDOUIN SHELTER', 81, 36, 6], ['tower', 'THE WATCHTOWER', 82, 10, 5],
        ['fossils', 'THE FOSSIL PAVEMENT', 53, 40, 3], ['wreck', 'THE WRECK', 9, 51, 4],
        ['market', 'THE CARAVAN YARD', 34, 51, 5], ['wadi', 'THE DRY WADI', 79, 56, 5], ['south', 'SOUTH CHECKPOINT', 44, 50, 5],
    ];
    // the doors: [building id, fraction along its front, the room, (its name), (how far down the footprint it is, if not the front)]
    const doors = [['tent_bldg', 0.5, 'INT_TENT'], ['dorm_bldg', 0.55, 'INT_DORM'], ['foreman_bldg', 0.6, 'INT_FOREMAN'],
        ['fl_guard_booth', 0.77, 'INT_BOOTH', 'Guard Booth'], ['fl_ministry_post', 0.7, 'INT_MINPOST', 'Old Ministry Post'], ['fl_trailer', 0.66, 'INT_TRAILER', 'Site Trailer'],
        ['fl_digshed', 0.5, 'INT_DIGSHED', 'Dig Shed'], ['c1m_mess', 0.5, 'INT_MESS', 'Mess Tent'], ['c1m_hanatent', 0.5, 'INT_HANA', "Hana's Tent", 88], ['c1p_maqam', 0.5, 'INT_MAQAM', "Sheikh's Tomb"]];
    // solid ground nobody can see: behind the grove between the cliff and the fence's west end
    const blocks = [[15, 7, 1, 12]];
    // Match the two joins in the rock boundary. The vertical fence stays
    // at 63. The film store behind it belongs to the western dig.
    function position(rows,index){
        for (const row of rows) {
            const split = row[index+1] < 19 ? 64 : 61;
            if(row[index] >= split) row[index] = east(row[index]);
        }
    }
    position(things,1); position(places,2);
    for(const item of things){
        if (['fl_guard_booth','c1a_farouk','c1m_farouk_radio','c1w_zeer_post'].includes(item[0]))item[1]+=booth;
        if (['c1p_maqam','c1p_oldwoman','c1w_sabil'].includes(item[0]))item[1]+=tomb;
    }
    places.find(p=>p[0]==='south')[2]+=booth;
    places.find(p=>p[0]==='sheikh')[2]+=tomb;
    places.push(
        ['weigh', 'OLD WEIGH STATION', 96, 41, 6],
        ['shade', 'QUARRY SHADE', 116, 36, 6],
        ['arch', 'LIMESTONE ARCH', 156, 36, 6]
    );
    for(const row of Object.values(scatter))position(row,0);
    position(trees,0); position(lamps,0);
    lamps.find(([x,y])=>x===47 && y===60)[0]+=tomb;
    for(const p of planks){p[0]=east(p[0]);p[1]=east(p[1]);}
    return { W, H, tile, get, things, routes, publicRoads, walks, scatter, trees, lamps, fences, fencesV, planks, places, doors, blocks, spawn: [39, 42] };
}

// ============================================================
// THE GROUND, crisp: each tile is flat colour with a few hard-edged details
// ============================================================
const CampGround = {
    CH: 256, chunks: new Map(),
    COL: {
        sand: ['#f2dca2', '#e8cf8e', '#d9bc78'], path: ['#dcb57c', '#c89e62', '#b08650'], rock: ['#d8c29c', '#c2a67c', '#9a7e58', '#735c3e', '#4e3e2a'],
        water: ['#a6e2f8', '#62b4ec', '#4a98dc', '#3a7cc4'], dig: ['#8e6c48', '#76583a', '#5a422a', '#3e2c1c'], stone: ['#e8dcc0', '#d4c4a0', '#b8a47c'], gravel: ['#d2c4a0', '#b8a882', '#98886a'],
    },
    init(L) { this.L = L; this.chunks.clear(); this.pw = L.W * TILE; this.ph = L.H * TILE; },
    t(x, y) { return this.L.get(Math.floor(x / TILE), Math.floor(y / TILE)); },
    paint(cx, cy) {
        const CH = this.CH, [c, g] = mk(CH, CH), A = pa(g), X0 = cx * CH, Y0 = cy * CH, C = this.COL, L = this.L;
        const tx0 = Math.floor(X0 / TILE), ty0 = Math.floor(Y0 / TILE);
        for (let j = -1; j <= CH / TILE; j++) for (let i = -1; i <= CH / TILE; i++) {
            const tx = tx0 + i, ty = ty0 + j, x = tx * TILE - X0, y = ty * TILE - Y0, t = L.get(tx, ty), h = hash2(tx, ty);
            const n = (dx, dy) => L.get(tx + dx, ty + dy);
            if (t === T.SAND || t === T.RAIL || t === T.STONE || t === T.GRAVEL || t === T.PATH || t === T.YARD) {
                // sand everywhere first: two tones in big soft-edged patches, ripples, tufts
                A.r(x, y, TILE, TILE, C.sand[0]);
                if (h < 0.3) { const rx = x + 4 + Math.floor(hash2(tx, ty + 9) * 16), ry = y + 6 + Math.floor(hash2(tx + 3, ty) * 18); A.hl(rx, ry, 3, C.sand[1]); A.hl(rx + 3, ry - 1, 3, C.sand[1]); A.hl(rx + 6, ry, 2, C.sand[1]); }   // a wind ripple
                if (h > 0.45 && h < 0.55) { const rx = x + 8 + Math.floor(hash2(tx + 5, ty) * 14), ry = y + 10 + Math.floor(hash2(tx, ty + 5) * 14); A.px(rx, ry, C.sand[2]); A.px(rx + 2, ry - 1, C.sand[2]); A.px(rx + 4, ry, C.sand[2]); }
                if (h > 0.8) { const rx = x + 6 + Math.floor(hash2(ty, tx) * 18), ry = y + 8 + Math.floor(hash2(ty + 1, tx) * 16); A.px(rx, ry, C.sand[2]); A.px(rx + 3, ry + 2, C.sand[2]); A.px(rx + 1, ry + 1, '#fbeec8'); }        // grit
            }
            if (t === T.YARD) {
                A.r(x, y, TILE, TILE, '#e8c98e');
                for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
                    const nt = n(dx, dy); if (nt === T.YARD || nt === T.PATH) continue;
                    for (let k = 0; k < TILE; k += 2) {
                        const dd = 1 + Math.floor(hash2(tx * 13 + k, ty * 29 + dx + dy * 5) * 2);
                        if (dy === -1) A.r(x + k, y, 2, dd, C.sand[0]); if (dy === 1) A.r(x + k, y + TILE - dd, 2, dd, C.sand[0]);
                        if (dx === -1) A.r(x, y + k, dd, 2, C.sand[0]); if (dx === 1) A.r(x + TILE - dd, y + k, dd, 2, C.sand[0]);
                    }
                }
                if (h < 0.4) { const fx = x + 6 + Math.floor(hash2(tx, ty + 3) * 16), fy = y + 6 + Math.floor(hash2(tx + 4, ty) * 16); A.r(fx, fy, 2, 3, '#d8b478'); A.r(fx + 5, fy + 4, 2, 3, '#d8b478'); }   // footprints
                if (h > 0.85) { A.r(x + 12, y + 14, 3, 2, '#c8a068'); A.hl(x + 12, y + 13, 3, '#f4dca8'); }
            }
            if (t === T.PATH) {
                // packed earth, with a ragged edge where it meets the sand
                A.r(x, y, TILE, TILE, C.path[0]);
                for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
                    if (n(dx, dy) === T.PATH) continue;
                    for (let k = 0; k < TILE; k += 2) {
                        const d = 1 + Math.floor(hash2(tx * 31 + k, ty * 17 + dx + dy * 3) * 3);
                        if (dy === -1) { A.r(x + k, y, 2, d, C.sand[1]); A.r(x + k, y + d, 2, 1, C.path[2]); }
                        if (dy === 1) { A.r(x + k, y + TILE - d, 2, d, C.sand[1]); A.r(x + k, y + TILE - d - 1, 2, 1, C.path[1]); }
                        if (dx === -1) { A.r(x, y + k, d, 2, C.sand[1]); A.r(x + d, y + k, 1, 2, C.path[2]); }
                        if (dx === 1) { A.r(x + TILE - d, y + k, d, 2, C.sand[1]); A.r(x + TILE - d - 1, y + k, 1, 2, C.path[1]); }
                    }
                }
                for (let k = 0; k < 3; k++) { const px = x + 3 + Math.floor(hash2(tx + k, ty * 7) * 26), py = y + 3 + Math.floor(hash2(ty + k, tx * 5) * 26); A.r(px, py, 2, 1, C.path[2]); A.px(px, py - 1, '#f0d4a0'); }   // pebbles
            } else if (t === T.WATER) {
                A.r(x, y, TILE, TILE, C.water[1]);
                for (let k = 2; k < TILE; k += 8) { A.vl(x + k + (ty & 1) * 3, y + 3, 10, C.water[0]); A.vl(x + k + 4, y + 18, 8, C.water[2]); }   // the surface catches the light in streaks
                if (h > 0.5) { A.px(x + 10, y + 12, '#ffffff'); A.px(x + 22, y + 24, '#ffffff'); }
                // a pale sandy rim where it meets the shore, a darker line under the north bank
                if (n(0, -1) !== T.WATER) { A.r(x, y, TILE, 4, C.sand[0]); A.r(x, y + 4, TILE, 3, C.water[3]); }
                if (n(0, 1) !== T.WATER) { A.r(x, y + TILE - 3, TILE, 3, '#f8e8bc'); A.r(x, y + TILE - 5, TILE, 2, C.water[0]); }
                if (n(-1, 0) !== T.WATER) { A.r(x, y, 3, TILE, '#f8e8bc'); A.r(x + 3, y, 2, TILE, C.water[0]); }
                if (n(1, 0) !== T.WATER) { A.r(x + TILE - 3, y, 3, TILE, '#f8e8bc'); A.r(x + TILE - 5, y, 2, TILE, C.water[2]); }
            } else if (t === T.ROCK) {
                // the plateau: a pale top, and a cliff face with ledges wherever open ground lies below
                const below = n(0, 1) !== T.ROCK, faceH = 22;
                A.r(x, y, TILE, TILE, C.rock[0]);
                if (h > 0.6) { A.r(x + 5 + Math.floor(h * 12), y + 8, 7, 3, C.rock[1]); A.hl(x + 5 + Math.floor(h * 12), y + 8, 7, '#ecdcbc'); }   // loose slabs on top
                if (h < 0.25) { A.line(x + 4, y + 20, x + 14, y + 26, C.rock[2]); }
                if (n(0, -1) !== T.ROCK) A.r(x, y, TILE, 2, '#f0e2c4');
                if (n(-1, 0) !== T.ROCK) A.r(x, y, 2, TILE, '#ecdcbc');
                if (n(1, 0) !== T.ROCK) A.r(x + TILE - 3, y, 3, TILE, C.rock[2]);
                if (below) {
                    const fy = y + TILE - faceH;
                    A.r(x, fy - 2, TILE, 2, '#f4e8d0');                                                   // the lip, catching the sun
                    A.r(x, fy, TILE, faceH, C.rock[2]);
                    for (let k = 0; k < faceH; k += 6) { A.r(x, fy + k + 4, TILE, 2, C.rock[3]); A.r(x, fy + k, TILE, 1, C.rock[1]); }   // strata
                    for (let k = 0; k < TILE; k += 8) A.vl(x + k + Math.floor(h * 6), fy + 2, faceH - 6, C.rock[3]);                    // cracks
                    A.r(x, y + TILE - 3, TILE, 3, C.rock[4]);
                }
            } else if (t === T.DIG) {
                // a trench floor: dug earth with clods, and the excavators' string grid pegged across it
                A.r(x, y, TILE, TILE, C.dig[1]);
                for (let k = 0; k < 5; k++) { const cx = x + 3 + Math.floor(hash2(tx * 7 + k, ty * 3) * 25), cy = y + 3 + Math.floor(hash2(ty * 5 + k, tx) * 25); A.r(cx, cy, 3, 2, C.dig[2]); A.hl(cx, cy, 3, '#c8a06c'); }
                if ((tx & 1) === 0) A.vl(x, y, TILE, '#f4ecd8');
                if (ty % 3 === 0) { A.hl(x, y + 16, TILE, '#f4ecd8'); if ((tx & 1) === 0) { A.r(x - 1, y + 15, 3, 3, '#c84830'); A.px(x - 1, y + 15, '#ff9070'); } }
                if (n(0, -1) !== T.DIG) { A.r(x, y, TILE, 12, C.dig[3]); for (let k = 0; k < TILE; k += 4) A.r(x + k, y + 12, 2, 2, C.dig[2]); A.r(x, y, TILE, 2, '#b89868'); }   // the north wall, in shadow
                if (n(-1, 0) !== T.DIG) { A.r(x, y, 5, TILE, C.dig[2]); A.vl(x, y, TILE, '#b89868'); }
                if (n(1, 0) !== T.DIG) { A.r(x + TILE - 4, y, 4, TILE, C.dig[0]); A.vl(x + TILE - 1, y, TILE, '#b89868'); }
                if (n(0, 1) !== T.DIG) { A.r(x, y + TILE - 3, TILE, 3, C.dig[0]); A.hl(x, y + TILE - 1, TILE, '#c8a878'); }
            } else if (t === T.STONE) {
                A.r(x + 1, y + 1, TILE - 2, TILE - 2, C.stone[1]);
                for (const [sx, sy, sw, sh] of [[2, 2, 13, 12], [17, 3, 13, 10], [3, 16, 11, 14], [16, 15, 14, 14]]) { A.r(x + sx, y + sy, sw, sh, h > 0.5 ? C.stone[0] : C.stone[1]); A.hl(x + sx, y + sy, sw, '#fff6e0'); A.hl(x + sx, y + sy + sh - 1, sw, C.stone[2]); }
                if (h > 0.4) { A.ell(x + 9, y + 9, 3, 3, '#c4b088'); A.ell(x + 9, y + 9, 1, 1, C.stone[0]); }         // a nummulite
            } else if (t === T.FIELD) {
                // crops in rows: clover, wheat or onions by the field (a field is a 6×5 patch of tiles), a ridge of earth at its edge
                // (soft on the eye: one flat colour per crop, faint rows every 8 px, a few tufts; no bright-dark stripes)
                const fk = hash2(Math.floor(tx / 6) * 3 + 1, Math.floor(ty / 5) * 7 + 2), P = fk < 0.45 ? ['#66b24a', '#5ca444', '#7ec65e', '#509640'] : fk < 0.75 ? ['#d2ba5e', '#c6ae54', '#e4d07e', '#b29c46'] : ['#5aa24c', '#519646', '#74b862', '#468a3e'];
                A.r(x, y, TILE, TILE, P[0]);
                for (let k = 3; k < TILE; k += 8) A.hl(x, y + k, TILE, P[1]);
                for (let k = 0; k < 6; k++) { const px = x + 2 + Math.floor(hash2(tx * 5 + k, ty) * 27), py = y + 1 + Math.floor(hash2(ty * 5 + k, tx) * 4) * 8; A.px(px, py, P[2]); A.px(px + 1, py + 1, P[3]); A.px(px - 1, py + 1, P[3]); }
                if (n(0, -1) !== T.FIELD) A.r(x, y, TILE, 2, '#a88a60');
                if (n(-1, 0) !== T.FIELD) A.r(x, y, 2, TILE, '#a88a60');
                if ((tx % 6 === 0) && n(-1, 0) === T.FIELD) A.r(x, y, 2, TILE, '#8e7250');                                       // the ridge between two fields
            } else if (t === T.ROAD) {
                // an asphalt road, grey and patched, crumbling to sand at its edges
                A.r(x, y, TILE, TILE, '#77726c');
                for (let k = 0; k < 6; k++) { const px = x + Math.floor(hash2(tx * 3 + k, ty * 11) * 28), py = y + Math.floor(hash2(ty * 3 + k, tx * 11) * 28); A.r(px, py, 3, 2, k & 1 ? '#6a655f' : '#86817a'); }
                if (h > 0.7) { A.r(x + 6, y + 8, 12, 8, '#6a655f'); A.hl(x + 6, y + 8, 12, '#8e8982'); }                     // a patch
                for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
                    if (n(dx, dy) === T.ROAD) continue;
                    if (n(dx, dy) === T.PAVE || n(dx, dy) === T.LOT || n(dx, dy) === T.STONE && L.city) {   // a city street: a stone kerb, not crumbling sand (Port Said)
                        if (dy === -1) { A.r(x, y, TILE, 3, '#c8c2b4'); A.hl(x, y + 3, TILE, '#5e5a54'); } if (dy === 1) { A.r(x, y + TILE - 3, TILE, 3, '#a8a294'); A.hl(x, y + TILE - 4, TILE, '#8a857e'); }
                        if (dx === -1) { A.r(x, y, 3, TILE, '#c8c2b4'); A.vl(x + 3, y, TILE, '#5e5a54'); } if (dx === 1) { A.r(x + TILE - 3, y, 3, TILE, '#a8a294'); A.vl(x + TILE - 4, y, TILE, '#8a857e'); }
                        continue;
                    }
                    for (let k = 0; k < TILE; k += 2) {
                        const d = 1 + Math.floor(hash2(tx * 29 + k, ty * 13 + dx + dy * 7) * 3);
                        if (dy === -1) A.r(x + k, y, 2, d, C.sand[1]); if (dy === 1) A.r(x + k, y + TILE - d, 2, d, C.sand[1]);
                        if (dx === -1) A.r(x, y + k, d, 2, C.sand[1]); if (dx === 1) A.r(x + TILE - d, y + k, d, 2, C.sand[1]);
                    }
                }
                const vert = n(0, -1) === T.ROAD && n(0, 1) === T.ROAD && n(-1, 0) !== T.ROAD, horiz = n(-1, 0) === T.ROAD && n(1, 0) === T.ROAD && n(0, -1) !== T.ROAD;
                if (horiz && (tx & 1)) A.r(x + 4, y + TILE - 1, 14, 2, '#e8e0c8');                                            // the dashed centre line (roads are two tiles wide)
                if (vert && (ty & 1)) A.r(x + TILE - 1, y + 4, 2, 14, '#e8e0c8');
            } else if (t === T.SEA || t === T.REEF) {
                // the Red Sea: deep blue, turquoise over the reef with the coral showing through, foam where it meets the shore
                const wet = q => q === T.SEA || q === T.REEF, shallow = [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([dx, dy]) => !wet(n(dx, dy)));
                if (t === T.SEA) {
                    A.r(x, y, TILE, TILE, shallow ? '#3aa4d4' : '#2e86c8');
                    for (let k = 0; k < 3; k++) { const wx = x + 2 + Math.floor(hash2(tx * 5 + k, ty * 3) * 22), wy = y + 4 + k * 10 + Math.floor(hash2(ty * 5 + k, tx) * 4); A.hl(wx, wy, 5, shallow ? '#62c0e4' : '#4aa0dc'); A.hl(wx + 2, wy - 1, 3, shallow ? '#88d4ec' : '#68b4e4'); }   // little waves
                    if (h > 0.82) { A.px(x + 8 + Math.floor(h * 14), y + 9, '#ffffff'); A.px(x + 20, y + 22, '#d8f0fc'); }
                    if ((n(0, -1) === T.REEF) || (n(-1, 0) === T.REEF)) A.r(x, y, TILE, 2, '#40aed4');
                } else {
                    A.r(x, y, TILE, TILE, '#48c0cc');
                    if (h < 0.5) { const cx = x + 6 + Math.floor(hash2(tx * 7, ty * 11) * 18), cy = y + 6 + Math.floor(hash2(ty * 7, tx * 5) * 18); A.ell(cx, cy, 5, 4, '#3aa6b8'); A.ell(cx - 1, cy - 1, 3, 2, ['#9a9ab8', '#b8a07a', '#a88a98'][Math.floor(h * 6)]); }   // a coral head under the water (muted: it's under the sea)
                    if (h > 0.8) A.hl(x + 6 + Math.floor(h * 14), y + 16, 6, '#7ad8e0');
                    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) if (n(dx, dy) === T.SEA) { if (dy === -1) A.hl(x, y, TILE, '#3aa8cc'); if (dy === 1) A.hl(x, y + TILE - 1, TILE, '#3aa8cc'); if (dx === -1) A.vl(x, y, TILE, '#3aa8cc'); if (dx === 1) A.vl(x + TILE - 1, y, TILE, '#3aa8cc'); }
                }
                for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {                                                   // foam on the beach and the rocks (the quay draws its own edge)
                    const q = n(dx, dy); if (wet(q) || q === T.QUAY) continue;
                    for (let k = 0; k < TILE; k += 2) {
                        const f = 2 + Math.floor(hash2(tx * 17 + k, ty * 23 + dx * 3 + dy * 7) * 3);
                        if (dy === -1) { A.r(x + k, y, 2, f, '#f4fcff'); A.r(x + k, y + f, 2, 2, '#9ee0f0'); } if (dy === 1) { A.r(x + k, y + TILE - f, 2, f, '#f4fcff'); A.r(x + k, y + TILE - f - 2, 2, 2, '#9ee0f0'); }
                        if (dx === -1) { A.r(x, y + k, f, 2, '#f4fcff'); A.r(x + f, y + k, 2, 2, '#9ee0f0'); } if (dx === 1) { A.r(x + TILE - f, y + k, f, 2, '#f4fcff'); A.r(x + TILE - f - 2, y + k, 2, 2, '#9ee0f0'); }
                    }
                }
            } else if (t === T.BEACH) {
                // pale coral sand, shells, darker where the waves have wet it
                A.r(x, y, TILE, TILE, '#f6e6ba');
                for (let k = 0; k < 4; k++) { const px = x + 2 + Math.floor(hash2(tx * 3 + k, ty * 7) * 27), py = y + 2 + Math.floor(hash2(ty * 3 + k, tx * 7) * 27); A.px(px, py, '#e4d09c'); A.px(px + 1, py + 1, '#fff6dc'); }
                if (h > 0.7) { const sx = x + 8 + Math.floor(h * 14), sy = y + 14; A.r(sx, sy, 3, 2, '#fffaf0'); A.px(sx + 1, sy + 1, '#e8a890'); }       // a shell
                if (h < 0.12) { A.r(x + 12, y + 20, 4, 2, '#c8b48c'); A.hl(x + 12, y + 20, 4, '#e8dcc0'); }                                             // a bit of coral washed up
                const wet = q => q === T.SEA || q === T.REEF || q === T.CANAL;
                if (wet(n(1, 0))) A.r(x + TILE - 6, y, 6, TILE, '#e2cc96'); if (wet(n(-1, 0))) A.r(x, y, 6, TILE, '#e2cc96');
                if (wet(n(0, 1))) A.r(x, y + TILE - 6, TILE, 6, '#e2cc96'); if (wet(n(0, -1))) A.r(x, y, TILE, 6, '#e2cc96');
            } else if (t === T.QUAY) {
                // the quay: concrete slabs, joints, a kerb and fenders along the water
                A.r(x, y, TILE, TILE, '#cbc5b6');
                A.hl(x, y, TILE, '#ddd8cc'); A.vl(x, y, TILE, '#ddd8cc'); A.hl(x, y + 16, TILE, '#aea89a'); A.vl(x + ((ty & 1) ? 16 : 0), y, TILE, '#aea89a');
                if (h > 0.6) { A.r(x + 6 + Math.floor(h * 12), y + 6, 4, 3, '#b8b2a4'); }                                                              // a stain
                if (h < 0.1) { A.r(x + 18, y + 20, 6, 2, '#8a5a3a'); }                                                                                  // a bit of rope
                const wet = q => q === T.SEA || q === T.REEF || q === T.CANAL;
                if (wet(n(0, 1))) { A.r(x, y + TILE - 8, TILE, 3, '#eeeae0'); A.r(x, y + TILE - 5, TILE, 5, '#7e786c'); A.hl(x, y + TILE - 1, TILE, '#4e4a42'); if (h > 0.55) { A.ell(x + 16, y + TILE - 3, 4, 3, '#22242a'); A.ell(x + 16, y + TILE - 3, 2, 1, '#4a4c54'); } }   // the edge, a tyre for a fender
                if (wet(n(0, -1))) { A.r(x, y, TILE, 3, '#eeeae0'); A.hl(x, y + 3, TILE, '#9a9488'); }
                if (wet(n(1, 0))) { A.r(x + TILE - 4, y, 4, TILE, '#eeeae0'); A.vl(x + TILE - 1, y, TILE, '#6e685e'); if (h > 0.7) { A.r(x + TILE - 10, y + 10, 5, 6, '#3e4048'); A.hl(x + TILE - 10, y + 10, 5, '#6a6c74'); } }   // a bollard
                if (wet(n(-1, 0))) { A.r(x, y, 4, TILE, '#eeeae0'); A.vl(x, y, TILE, '#6e685e'); }
            } else if (t === T.CANAL) {
                // the Suez Canal and the Mediterranean off Port Said: a deeper, greener blue than the Red Sea, ripples in long rows
                const wet = q => q === T.CANAL || q === T.SEA || q === T.REEF, edge = [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([dx, dy]) => !wet(n(dx, dy)));
                A.r(x, y, TILE, TILE, edge ? '#3a8aa4' : '#2c7290');
                for (let k = 0; k < 3; k++) { const wx = x + 2 + Math.floor(hash2(tx * 5 + k, ty * 3) * 20), wy = y + 5 + k * 10 + Math.floor(hash2(ty * 5 + k, tx) * 3); A.hl(wx, wy, 7, edge ? '#5aa6bc' : '#4690aa'); A.hl(wx + 3, wy - 1, 3, edge ? '#7cbccc' : '#60a4ba'); }
                if (h > 0.86) A.px(x + 9 + Math.floor(h * 12), y + 11, '#d8eef4');
                for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {                                                   // a line of foam on the beach (the quay draws its own edge)
                    const q = n(dx, dy); if (wet(q) || q === T.QUAY) continue;
                    if (dy === -1) { A.r(x, y, TILE, 2, '#e8f6f8'); A.hl(x, y + 2, TILE, '#8cc8d4'); } if (dy === 1) { A.r(x, y + TILE - 2, TILE, 2, '#e8f6f8'); A.hl(x, y + TILE - 3, TILE, '#8cc8d4'); }
                    if (dx === -1) { A.r(x, y, 2, TILE, '#e8f6f8'); A.vl(x + 2, y, TILE, '#8cc8d4'); } if (dx === 1) { A.r(x + TILE - 2, y, 2, TILE, '#e8f6f8'); A.vl(x + TILE - 3, y, TILE, '#8cc8d4'); }
                }
            } else if (t === T.PAVE) {
                // a city pavement: big square flags, grey-gold, a crack here and there
                A.r(x, y, TILE, TILE, '#d6ccb4');
                A.hl(x, y, TILE, '#e6dec8'); A.vl(x, y, TILE, '#e6dec8'); A.hl(x, y + 16, TILE, '#bdb29a'); A.vl(x + 16, y, TILE, '#bdb29a');
                if (h > 0.7) { A.r(x + 3 + Math.floor(h * 8), y + 3, 10, 10, '#cec4aa'); }                                                         // one flag a shade darker
                if (h < 0.08) { A.line(x + 4, y + 22, x + 12, y + 27, '#a89c84'); }                                                                 // a crack
                if (h > 0.46 && h < 0.5) { A.ell(x + 22, y + 8, 2, 1, '#8a8070'); }                                                                 // chewing gum, flattened
            } else if (t === T.LOT) {
                // the container terminal: oil-stained concrete in big slabs, yellow lane lines
                A.r(x, y, TILE, TILE, '#a6a6a2');
                A.hl(x, y, TILE, '#b4b4b0'); A.vl(x, y, TILE, '#b4b4b0'); A.hl(x, y + TILE - 1, TILE, '#929290');
                if (h > 0.72) A.ell(x + 8 + Math.floor(h * 14), y + 18, 6, 3, '#94948e');                                                          // an oil stain
                if (h < 0.1) { A.r(x + 6, y + 12, 3, 2, '#86867f'); }
                if (L.lanes && L.lanes(tx, ty)) A.r(x, y + 15, TILE, 2, '#e0c040');                                                                 // a painted lane
            } else if (t === T.GRAVEL) {
                A.r(x, y, TILE, TILE, C.gravel[0]);
                for (let k = 0; k < 9; k++) { const px = x + Math.floor(hash2(tx * 3 + k, ty) * 28), py = y + Math.floor(hash2(ty * 3 + k, tx) * 28); A.r(px, py, 3, 2, C.gravel[1 + (k & 1)]); A.hl(px, py, 3, '#ece0c4'); }
            } else if (t === T.RAIL) {
                A.r(x, y, TILE, TILE, C.gravel[0]);
                const vert = n(0, -1) === T.RAIL || n(0, 1) === T.RAIL, horiz = n(-1, 0) === T.RAIL || n(1, 0) === T.RAIL;
                if (horiz || !vert) { for (let k = 2; k < TILE; k += 8) { A.r(x + k, y + 7, 4, 18, '#7a4e2c'); A.hl(x + k, y + 7, 4, '#a0703c'); } A.r(x, y + 10, TILE, 2, '#8a96a0'); A.hl(x, y + 10, TILE, '#dfe6ea'); A.r(x, y + 20, TILE, 2, '#8a96a0'); A.hl(x, y + 20, TILE, '#dfe6ea'); }
                if (vert) { for (let k = 2; k < TILE; k += 8) { A.r(x + 7, y + k, 18, 4, '#7a4e2c'); A.hl(x + 7, y + k, 18, '#a0703c'); } A.r(x + 10, y, 2, TILE, '#dfe6ea'); A.r(x + 20, y, 2, TILE, '#dfe6ea'); A.vl(x + 11, y, TILE, '#8a96a0'); A.vl(x + 21, y, TILE, '#8a96a0'); }
            }
        }
        return c;
    },
    get(cx, cy, budget) {
        const k = cx + ',' + cy;
        let c = this.chunks.get(k);
        if (c) return c;
        if (budget && budget.n <= 0) return null;
        if (budget) budget.n--;
        c = this.paint(cx, cy);
        this.chunks.set(k, c);
        return c;
    },
    draw(g, camX, camY, vw, vh) {
        const CH = this.CH, budget = { n: 3 };
        for (let cy = Math.floor(camY / CH); cy <= Math.floor((camY + vh) / CH); cy++) for (let cx = Math.floor(camX / CH); cx <= Math.floor((camX + vw) / CH); cx++) {
            const c = this.get(cx, cy, budget);
            if (c) g.drawImage(c, cx * CH - camX, cy * CH - camY); else { g.fillStyle = this.COL.sand[0]; g.fillRect(cx * CH - camX, cy * CH - camY, CH, CH); }
        }
    },
};
