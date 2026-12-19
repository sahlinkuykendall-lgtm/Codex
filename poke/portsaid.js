// ============================================================
// THE CODEX OF GIZA — POKE STYLE: PORT SAID (poke/portsaid.js)
// Chapter 1-D, the Journalist's opening (story/regions/ch01_opening_journalist.md),
// on the same tile grid as the others and about the same size.
// North, the Mediterranean, a beach and the Corniche; east, the Suez Canal,
// with the waterfront promenade on this bank and a strip of Port Fouad on
// the other (the free ferry crosses); the old town between, streets of
// wooden-balconied houses, the Canal Authority's green domes, the old
// lighthouse; south, the container terminal behind its fence; west, the
// railway station (the end of the line) and the reeds of Lake Manzala.
//   portSaidLayout() → the same shape campLayout() returns
// ============================================================

function portSaidLayout() {
    const W = 80, H = 58, tile = new Uint8Array(W * H);
    const set = (x, y, t) => { if (x >= 0 && y >= 0 && x < W && y < H) tile[y * W + x] = t; };
    const get = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? (y < 0 || (x >= 62 && x <= 69) ? T.CANAL : x < 0 ? T.WATER : T.PAVE) : tile[y * W + x];
    const rect = (x, y, w, h, t) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, t); };
    const R = rng('portsaid-edge');
    // ---- Lake Manzala on the west: reeds and shallow water, a ragged shore ----
    for (let y = 5; y < H; y++) { const l = 2 + Math.round(R() * 1.4 + Math.sin(y * 0.35) * 1.1); rect(0, y, l, 1, T.WATER); }
    const shore = y => { let x = 0; while (tile[y * W + x] === T.WATER) x++; return x; };   // (the first dry tile: the lake boat is pulled up there)
    // ---- the sea along the top, the beach, the Corniche ----
    rect(0, 0, W, 3, T.CANAL);
    rect(0, 3, 58, 2, T.BEACH);
    rect(0, 5, 58, 2, T.ROAD);
    // ---- the canal down the east, the breakwater at its mouth, the promenade along this bank ----
    rect(62, 0, 8, H, T.CANAL);
    rect(58, 0, 4, 3, T.QUAY);
    rect(58, 3, 4, 34, T.QUAY);
    // ---- Port Fouad, across the water: pavement, its own quay ----
    rect(70, 3, 10, H - 3, T.PAVE); rect(70, 3, 2, H - 3, T.QUAY);
    // ---- the old town: pavements, and the streets between the blocks ----
    rect(15, 7, 43, 30, T.PAVE);
    for (const y of [13, 21, 29]) rect(13, y, 45, 2, T.ROAD);
    for (const x of [22, 34, 46]) rect(x, 5, 2, 34, T.ROAD);
    rect(13, 5, 2, H - 5, T.ROAD);                                   // the road along the west of town, down past the terminal
    rect(13, 37, 45, 2, T.ROAD);                                      // the road along the terminal fence, to the gate
    // ---- the squares: by the church, round the lighthouse, before the Canal Authority ----
    rect(15, 11, 7, 2, T.STONE); rect(28, 7, 6, 6, T.STONE); rect(48, 11, 10, 2, T.STONE);
    // ---- the container terminal behind its fence; its quay on the canal ----
    rect(24, 39, 38, H - 39, T.LOT);
    // ---- the station at the end of the line, its platform, the tracks going south ----
    rect(4, 14, 9, 7, T.PAVE); rect(5, 18, 7, 1, T.STONE);
    for (let y = 19; y < H; y++) set(9, y, T.RAIL);
    rect(9, 21, 4, 2, T.ROAD);                                        // the station road (it crosses the tracks)
    // ---- Port Fouad's square, by the ferry ----
    rect(72, 22, 8, 8, T.STONE);

    // ---- things: [id, tile x, tile y, tiles wide, tiles deep] ----
    const things = [
        // --- the north row: the church, the lighthouse square, the old department store, the Canal Authority ---
        ['c1d_church', 15, 7, 6, 4], ['c1d_house1', 24, 8, 4, 3], ['c1d_lighthouse', 30, 7, 2, 4], ['c1d_store', 36, 7, 9, 4], ['c1d_sca', 48, 7, 9, 4],
        // --- the second row: houses, the shipping agent, Magdy's studio, the hotel ---
        ['c1d_house2', 15, 16, 4, 3], ['c1d_house3', 19, 16, 3, 3], ['c1d_agent', 24, 16, 5, 3], ['c1d_house4', 29, 16, 5, 3],
        ['c1d_studio', 36, 16, 4, 3], ['c1d_house5', 40, 16, 6, 3], ['c1d_hotel', 48, 15, 9, 4],
        // --- the third row: the mosque, the barber's, houses, the waterfront café ---
        ['c1d_mosque', 15, 23, 6, 4], ['c1d_house6', 24, 24, 4, 3], ['c1d_barbershop', 28, 24, 2, 3], ['c1d_house7', 30, 24, 4, 3],
        ['c1d_house8', 36, 24, 5, 3], ['c1d_house9', 41, 24, 5, 3], ['c1d_cafe', 48, 24, 5, 3], ['c1d_terrace', 53, 26, 4, 1],
        // --- the fourth row: the fish market, houses, the kiosk and the tap, the old customs house ---
        ['c1d_fishmarket', 15, 31, 6, 3], ['c1d_grill', 16, 35, 2, 1], ['c1d_jars_fm', 20, 35, 1, 1],
        ['c1d_house10', 24, 32, 4, 3], ['c1d_house11', 29, 32, 5, 3], ['c1d_house12', 36, 32, 4, 3], ['c1d_kiosk', 41, 33, 2, 2], ['c1d_tap', 44, 34, 1, 1], ['c1d_jars_sq', 45, 34, 1, 1],
        ['c1d_customs', 48, 31, 8, 4], ['c1d_fulcart', 25, 36, 2, 1],
        // --- the waterfront: the empty pedestal, benches, the ferry landing, the ferry ---
        ['c1d_pedestal', 59, 0, 2, 2], ['c1d_bench1', 58, 9, 1, 1], ['c1d_bench2', 58, 31, 1, 1], ['c1d_jars_q', 61, 20, 1, 1],
        ['c1d_ferryw', 58, 26, 2, 2], ['c1d_ferry1', 62, 25, 4, 2], ['c1d_bollards', 61, 12, 1, 1], ['c1d_lifebelt', 61, 34, 1, 1],
        // --- Port Fouad: the ferry landing, villas under their tiled roofs, the square ---
        ['c1d_ferrye', 70, 26, 2, 2], ['c1d_pfvilla1', 73, 5, 5, 3], ['c1d_pfvilla2', 73, 12, 5, 3], ['c1d_pfvilla3', 73, 33, 5, 3], ['c1d_pfvilla4', 73, 40, 5, 3], ['c1d_pfvilla5', 73, 48, 5, 3],
        ['c1d_pffountain', 75, 25, 2, 2], ['c1d_pfjars', 72, 21, 1, 1], ['c1d_pfcart', 77, 29, 2, 1],
        // --- the container terminal: the gate, the guard hut, the office, the stacks, the carriers, the cranes, a ship alongside ---
        ['c1d_gate', 40, 39, 2, 1], ['c1d_gatehut', 42, 40, 2, 2], ['c1d_termoffice', 25, 40, 4, 2],
        ['c1d_stack1', 26, 43, 4, 2], ['c1d_stack2', 31, 43, 4, 2], ['c1d_stack3', 36, 43, 4, 2], ['c1d_stack4', 46, 43, 4, 2], ['c1d_stack5', 51, 43, 4, 2],
        ['c1d_stack6', 26, 47, 4, 2], ['c1d_stack7', 31, 47, 4, 2], ['c1d_stack8', 36, 47, 4, 2], ['c1d_stack9', 46, 47, 4, 2], ['c1d_stack10', 51, 47, 4, 2],
        ['c1d_stack11', 26, 51, 4, 2], ['c1d_stack12', 31, 51, 4, 2], ['c1d_stack13', 36, 51, 4, 2], ['c1d_stack14', 46, 51, 4, 2], ['c1d_stack15', 51, 51, 4, 2],
        ['c1d_straddle1', 42, 45, 2, 2], ['c1d_straddle2', 42, 52, 2, 2], ['c1d_crane1', 58, 42, 3, 3], ['c1d_crane2', 58, 50, 3, 3], ['c1d_ship', 62, 40, 4, 16],
        // --- the station ---
        ['c1d_station', 4, 14, 8, 3], ['c1d_buffer', 9, 19, 1, 1], ['c1d_lakeboat', shore(40), 40, 1, 1],
        // --- the people (beat 1; the rest come in their beats) ---
        ['c1d_magdy', 6, 19, 1, 1], ['c1d_porter', 11, 19, 1, 1], ['c1d_barber', 29, 28, 1, 1], ['c1d_fishseller', 19, 34, 1, 1], ['c1d_pilot', 59, 10, 1, 1],
        ['c1d_shipboy', 60, 32, 1, 1], ['c1d_simsim', 54, 28, 1, 1], ['c1d_lhcare', 32, 11, 1, 1], ['c1d_gateguard', 39, 36, 1, 1], ['c1d_ferryman', 60, 28, 1, 1],
        ['c1d_teaseller', 58, 24, 1, 1], ['c1d_kioskman', 42, 36, 1, 1], ['c1d_tapwoman', 44, 36, 1, 1], ['c1d_cop', 35, 22, 1, 1], ['c1d_balconywoman', 42, 20, 1, 1],
        ['c1d_pfwoman', 74, 30, 1, 1], ['c1d_pfkid', 78, 23, 1, 1], ['c1d_lakefisher', 4, 37, 1, 1], ['c1d_priest', 19, 12, 1, 1],
    ];
    const scatter = {};
    const trees = [[58, 5], [61, 7], [58, 14], [61, 17], [58, 22], [61, 30], [58, 35], [16, 11], [20, 11], [28, 11], [33, 7], [48, 12], [57, 12],
        [72, 8], [72, 16], [72, 30], [72, 37], [72, 45], [72, 52], [79, 22], [79, 29], [5, 13], [11, 13], [17, 40], [20, 44], [16, 50], [21, 54]];
    const lamps = [[21, 12], [33, 12], [45, 12], [24, 20], [45, 20], [24, 28], [45, 28], [24, 36], [45, 36], [57, 20], [57, 28], [61, 4], [61, 24], [58, 18],
        [72, 18], [72, 34], [72, 50], [12, 17], [36, 39], [54, 39]];
    const places = [
        ['town', 'PORT SAID', 34, 22, 10], ['waterfront', 'THE WATERFRONT', 59, 18, 5], ['canal', 'THE SUEZ CANAL', 65, 28, 3], ['pedestal', 'THE EMPTY PEDESTAL', 60, 2, 3],
        ['portfouad', 'PORT FOUAD', 75, 26, 6], ['terminal', 'THE CONTAINER TERMINAL', 40, 48, 9], ['station', 'THE RAILWAY STATION', 8, 18, 4], ['lake', 'LAKE MANZALA', 3, 36, 3],
        ['corniche', 'THE CORNICHE', 30, 5, 3], ['sca', 'THE CANAL AUTHORITY', 52, 11, 3], ['fishmarket', 'THE FISH MARKET', 18, 34, 3], ['lighthouse', 'THE OLD LIGHTHOUSE', 31, 11, 2],
    ];
    const doors = [['c1d_hotel', 'spr', 'INT_HOTEL1D', 'The Hotel'], ['c1d_studio', 'spr', 'INT_STUDIO', "Magdy's Studio"]];
    doors.push(...c1dRoomDoors());
    const fences = [[24, 40, 39], [42, 62, 39]], fencesV = [[24, 39, H]];
    const lush = (tx, ty) => tx < 12;
    const lanes = (tx, ty) => tx > 24 && tx < 58 && (ty === 42 || ty === 46 || ty === 50 || ty === 54);
    return { W, H, tile, get, things, scatter, trees, lamps, fences, fencesV, planks: [], places, doors, spawn: [8, 18], lush, lanes, city: true };
}
