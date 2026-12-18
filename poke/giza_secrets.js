// The walking survey, Giza only. Everything persistent lives in the usual save.
// Each field sheet gives a bearing, then a new interaction at a real landmark.
// The three rubbings, in any order, reveal a fourth drawing on their backs.
const GizaSecrets = (() => {
    const reserve = 'Sealed water pouch';
    ITEM_INFO[reserve] = { desc: 'A spare half litre from the blue tap. Select it to drink.' };
    ITEM_USE[reserve] = () => { if (hasItem(reserve)) { dropItem(reserve); drink(55, 'The last of the reserve'); } };

    const sheets = {
        water: {
            title: 'The blue cup', start: [38.2, 40.1], end: [7.6, 18.9], color: '#13717a',
            holder: 'Blue envelope', label: 'Blue tap', place: 'OASIS', bearing: 'South bank',
            hint: 'Blue paper on the main road', target: 'Blue tap south of the oasis',
            clue: 'Find the blue tap on the south bank of the oasis, past the workers’ camp.',
            intro: 'A blue envelope pinned with a stone. A field exercise signed M. Hale.\n\n"First day? Find the water. On my first day I measured the well to the centimetre and still had to ask a boy of nine how to get a drink."',
            early: 'A crooked blue pipe. Sand has packed itself around the joints. A little enamel sign reads "Walking Survey 1. Start on the main road, just north of the rail halt."',
            reveal: 'The drawing shows a hinge. You lift the cap and find two sealed pouches of water and a spare washer. A pencilled note curls round the pipe.\n\n"I was TEN, Dr Hale. And if you turn the tap any harder you owe us a new one.  — Saber"\n\nWater seeps out of a split washer. You could fix it now or mark the spot for the crew and take the reserve.',
            choices: [
                ['share', 'Fit the washer. Leave the reserve.', 'Water arcs into the drain. You drink until your teeth ache. Under the tap, a chain much longer than it needs to be holds a small blue cup. A child could reach it.', () => {
                    drink(100); refill(); rel('workmen', 8, true); rel('saber', 6, true); skillXP('desert', 20);
                }],
                ['carry', 'Take both pouches. Flag the leak.', 'You tie a bright strip of cloth above the leak and tuck the pouches into your bag. Enough for two long drinks on the road.', () => {
                    pocket(reserve, 2); skillXP('desert', 10);
                }],
            ],
        },
        plate: {
            title: 'Behind the camera', start: [16.5, 43.2], end: [11.7, 51.2], color: '#904027',
            holder: 'Red envelope', label: 'Tripod foot', place: 'WRECK', bearing: 'East wheel',
            hint: 'Red paper by Hamid’s rails', target: 'East of the 1926 truck',
            clue: 'Look for a little brass tripod foot just east of the wrecked truck in the southwest.',
            intro: 'A red survey envelope, pinned down with a rail spike. Two train tickets inside, punched on the same day in 1926. One passenger was charged half fare.\n\n"Before you count the faces in a picture, ask who had to stand behind the camera.  — M. Hale"',
            early: 'A brass point sticks up beside the wheel. The initials S.F. and a tiny drawing of a railway cart are scratched into the rim. There’s a red envelope by the line near Hamid.',
            reveal: () => 'The tripod foot unscrews. Inside is a copy of a letter from 1926.\n\n"Dear Mother, I got forty men to stand still. Then my little brother walked straight across the plate. I told them all to stand still again. I wish you could have heard the language. Your Salma."\n\nUnder it, Miriam has copied out a receipt. Salma Fahmy, photographer. Two rail fares, one child.' +
                (sflag('rais_photo') ? ' The Rais’s grandfather must have stood through both takes.' : ''),
            choices: [
                ['crew', 'Send the story to the crew first.', 'A voice note comes back. Forty men, give or take a few, all talking at once.', () => {
                    rel('workmen', 8, true); rel('abdallah', 5, true);
                    storyMessage('Rais Abdallah', 'My grandfather used to say, "Stand still or Salma will have us do it all again." I thought Salma was his schoolteacher.');
                }],
                ['museum', 'File her credit with the museum.', 'The museum replies with a proof of the new caption. "Western Field crew, 1926. Photograph by Salma Fahmy." For the first time, the woman behind the camera has a line of her own.', () => {
                    rep('ministry', 6, true); skillXP('photography', 25);
                }],
            ],
        },
        light: {
            title: 'The silent bell', start: [42.2, 36.7], end: [80.5 + GizaRoad.tiles, 10.1], color: '#594983',
            holder: 'Violet envelope', label: 'Bell wire', place: 'TOWER', bearing: 'West leg',
            hint: 'Violet paper on the east road', target: 'Wire west of the watchtower',
            clue: 'Follow the east road, turn north up the west side of Trench A and check the wire just west of the watchtower.',
            intro: 'A violet survey envelope. A sketch of the old watchtower and a note in a careful hand.\n\n"Find the bell pull. One tug meant tea, two meant a visitor. Three meant come running."\n\nTwo numbers are stamped below the drawing. Gate booth and conservation tent.',
            early: 'Wire snakes out of the sand and disappears under a board. A violet arrow points back down the trench road. There’s a matching envelope at the east turn off the main road.',
            reveal: () => 'A dotted line on the map leads you to a loose board. You lift it. The old bell is still here. New wire runs from it towards the road, spliced to a battery and a tiny green light.\n\nSomeone has just cut the wire. Bright copper, no sand on it yet. You take a photograph.' +
                (sflag('saw_shaft_car') ? ' You remember the dark car you saw from the tower.' : '') + ' Who gets the photograph?',
            choices: [
                ['farouk', 'Warn Farouk at the gate booth.', 'The gate booth calls back. Farouk keeps his voice low. "Whoever did that had a clear view of my chair. I think I’ll sit somewhere else tonight."', () => {
                    rel('farouk', 10); skillXP('investigation', 15);
                }],
                ['hana', 'Send it quietly to Hana.', 'A reply from the conservation tent. Hana recognised the cut before she noticed the wire.', () => {
                    rel('hana', 10); skillXP('stealth', 20);
                    storyMessage('Hana', 'See the two little ridges on the copper? My missing cutters have a nick in the blade. I’m changing the lock on my case.');
                }],
            ],
        },
        lamp: {
            title: 'A place at the table', end: [17.25, 39.6], color: '#933a28',
            label: 'Lamp stone', place: 'OLD VILLAGE', bearing: 'West wall',
            target: 'Lamp stone west of the ruins',
            clue: 'Look for the lamp cut into a stone on the west side of the old village, north of the rails.',
            early: 'Three shallow cuts on a stone. A cup, a camera and a bell. Someone’s been here with paper and a very soft pencil.',
            reveal: () => 'The lamp on your drawing fits the cuts in the stone. Just below it you find a tobacco tin. Inside, a drawing of the camp table. One chair is empty.\n\n"On my first night here I ate alone. Somebody carried a chair out to my tent the next morning and made me carry it all the way back to the fire. I never ate alone again.  — M."\n\n' +
                (sflag('route_water') === 'share' ? 'You recognise the blue cup sketched beside the empty place.' : 'Someone has left a pencil in the tin.') +
                (sflag('route_plate') === 'crew' ? ' You can almost hear the men laughing on that recording.' : '') +
                (sflag('route_light') === 'hana' ? ' Hana’s name is here, written small under the chair.' : ' The guard’s stick leans against the table.'),
            choices: [
                ['leave', 'Add directions to the fire. Leave the sketch.', 'You trace the path to the fire, put the pencil back and close the tin. The next person will know where to sit.', () => {
                    rel('workmen', 10); rep('keepers', 4, true);
                }],
                ['carry', 'Take the sketch to give back to Miriam.', 'On the back you find a path sketched in charcoal. It skirts the checkpoint at the last bend. You fold the paper along the old creases. There’s a question you want to ask her. Who carried the chair?', () => {
                    pocket("Miriam's charcoal sketch"); skillXP('investigation', 25);
                }],
            ],
        },
    };
    ITEM_INFO["Miriam's charcoal sketch"] = { key: 1, desc: 'The camp table with one empty chair. On the back Miriam drew a footpath around the checkpoint.' };
    const keys = Object.keys(sheets), routes = keys.filter(k => sheets[k].start);
    const owns = k => !!sflag('sheet_' + k), result = k => sflag('route_' + k);
    const hasMap = () => routes.some(owns);
    function progress() {
        const found = routes.filter(owns).length + keys.filter(result).length;
        const k = keys.find(q => owns(q) && !result(q));
        return { found, total: routes.length + keys.length, hint: k ? sheets[k].target :
            sheets[routes.find(q => !owns(q))]?.hint || 'All four routes walked' };
    }
    function read(k) {
        if (!owns(k)) {
            sflag('sheet_' + k, true);
            task('survey_' + k, sheets[k].clue);
            storyNote(sheets[k].title, sheets[k].clue + ' Reopen the sketch in FIELD MAPS.');
        }
        const art = (g, A) => drawMap(g, A, k);
        art.W = 296; art.H = 166;
        Picture.show(art);
    }
    function atlas() {
        const pages = keys.filter(owns);
        if (!pages.length) return;
        if (pages.length === 1) return read(pages[0]);
        Dlg.open('System', 'Miriam’s walking survey. Which sheet?', i => {
            if (pages[i]) read(pages[i]);
        }, pages.map(k => sheets[k].title + (result(k) ? ' (done)' : '')).concat('Put them away.'));
    }
    function finish(k, choice) {
        if (!owns(k) || result(k)) return;
        const [value, , response, effect] = choice;
        sflag('route_' + k, value);
        taskDone('survey_' + k);
        if (k === 'light') {
            const photos = Story.s.photos || (Story.s.photos = []);
            photos.unshift({ what: 'The cut bell wire', t: clockStr(), where: 'WATCHTOWER' });
            if (photos.length > 30) photos.pop();
        }
        effect();
        const complete = !owns('lamp') && routes.every(result);
        const detail = response + (k === 'lamp' ? '' : '\n\nYou find a little brass stamp fixed underneath. You take a rubbing on the back of your map.' +
            (complete ? ' You line up the three rubbings. A lamp appears, and a fourth map.' : ' The lines run off the edge. Under them, a cup, a camera and a bell. Three sheets in all.'));
        storyNote(sheets[k].title, response);
        Dlg.open('System', detail, complete ? () => read('lamp') : null);
    }
    for (const k of keys) {
        const q = sheets[k], id = 'survey_' + k;
        AREAS.archaeologist.sideIds.add(id);
        AREAS.archaeologist.sideQuests.push({ name: q.title, done: () => !!result(k) });
        TASK_TARGETS[id] = () => id;
        if (q.start) scene(id + '_start', {
            speaker: 'System', text: () => owns(k) ? 'You recognise the colour of the envelope. You’ve already copied the drawing.' : q.intro,
            choices: [{ text: () => owns(k) ? 'Unfold your map.' : 'Copy the map into your journal.', onSelect: () => read(k) }, { text: 'Leave it.' }],
        });
        scene(id, {
            speaker: 'System',
            text: () => {
                if (!owns(k)) return q.early;
                if (!result(k)) return _val(q.reveal);
                if (k === 'water' && result(k) === 'share') return 'The blue cup hangs from its chain. The tap still works.';
                if (k === 'water') return 'A strip of bright cloth stirs above the leak. The maintenance crew will see it from the well.';
                if (k === 'plate') return 'You turn the little brass point between your fingers. S.F. Salma Fahmy.';
                if (k === 'light') return 'The green light is out. You still have the photograph of the cut wire on your phone.';
                return result(k) === 'leave' ? 'The way to the fire is marked on the drawing in the tin.' : 'The tin is empty. The sketch is safe in your bag.';
            },
            get choices() {
                const c = [];
                if (owns(k) && !result(k)) {
                    for (const choice of q.choices) c.push({ text: choice[1], onSelect: () => finish(k, choice) });
                }
                if (k === 'water' && result(k) === 'share') c.push({ text: 'Drink and refill the canteen.', onSelect: () => {
                    drink(100, 'Cold water' + refill());
                } });
                if (owns(k)) c.push({ text: 'Check the map again.', onSelect: () => read(k) });
                c.push({ text: 'Step away.' });
                return c;
            },
        });
    }

    // A drawn landmark on the right of each sheet. All four share the same ink,
    // sunset and hatched limestone. The locator on the left uses the real tiles.
    function sketch(A, k) {
        const ink = '#453132', shade = '#975541', gold = '#ffda83', light = '#ffedc3', teal = '#236b71';
        const R = rng('walk-' + k);
        A.r(0, 0, 106, 67, ink).r(1, 1, 104, 65, '#cf8052').r(1, 11, 104, 35, '#ed9e5a').r(1, 24, 104, 25, '#fbc66b');
        const x = k === 'light' ? 34 : 73;
        A.ell(x, 25, 14, 14, light);
        for (let i = 0; i < 16; i++) A.hl(2 + R() * 82, 6 + R() * 30, 3 + R() * 17, 'rgba(255,241,186,.43)');
        for (let i = 0; i < 23; i++) A.r(1 + i * 4.5, 36 - R() * 6, 5, 19, '#b26544');
        for (let j = 0; j < 20; j++) {
            A.line(24 - j, 16 + j, 24 + j, 16 + j, '#935038').line(24 - j, 16 + j, 24 - j / 5, 16 + j, '#e58b48');
            A.line(43 - j * .7, 24 + j * .7, 43 + j * .7, 24 + j * .7, '#935038');
        }
        A.r(1, 38, 104, 28, gold);
        for (let i = 0; i < 90; i++) A.hl(2 + R() * 97, 38 + R() * 27, 1 + R() * 6, 'rgba(138,71,41,.28)');
        if (k === 'water') {
            A.ell(51, 49, 47, 9, shade).ell(51, 48, 46, 8, teal).ell(48, 46, 41, 6, '#61b8ac');
            for (let i = 0; i < 28; i++) A.hl(14 + R() * 66, 43 + R() * 9, 2 + R() * 8, i % 3 ? light : teal);
            for (const [x,y] of [[18,22],[29,14],[88,20]]) {
                for (let j=y; j<44; j++) {
                    const a = x + 3 * Math.sin(j / 7);
                    A.hl(a, j, 4, ink).px(a + 1, j, j % 3 ? shade : gold);
                }
                for (let i=-1;i<=1;i+=2) for (let j=0;j<4;j++) {
                    for (let s=0;s<13;s++) {
                        const h = y + j * 2 - Math.sin(s * .23) * 5 + .19 * (j - 1) * s;
                        A.vl(x + 1 + i * s, h, 1 + (s % 3), j % 2 ? ink : teal);
                    }
                }
            }
            A.r(56, 47, 5, 13, ink).r(57,47,2,12,teal).r(45,46,16,5,ink).r(45,49,4,5,ink).hl(47,47,12,light);
            A.r(50,42,4,4,ink).r(47,40,10,3,ink).r(49,54,2,2,teal);
        } else if (k === 'plate') {
            A.ell(51, 54, 45, 4, shade);
            A.r(11, 31, 42, 18, ink).r(12, 32, 39, 9, shade);
            for (let i=0;i<3;i++) A.hl(13,32+i*3,35,'#dd9552');
            for (let i=15;i<53;i+=16) A.vl(i,31,13,ink);
            A.r(51, 21, 23, 29, ink).r(49, 20, 27, 3, ink).r(54, 24, 16, 11, teal).r(55, 24, 4, 11, gold).vl(66,24,10,light);
            A.r(54, 37, 16, 9, shade).hl(55,37,14,gold).hl(56,39,4,ink);
            A.r(73, 33, 17, 16, ink).r(73, 35, 14, 7, shade).hl(73,34,14,gold).r(89,37,2,5,light);
            for (let i=76;i<86;i+=3) A.vl(i,36,6,ink);
            for (const x of [24,76]) A.ell(x,49,9,9,ink).ell(x,49,6,6,shade).ell(x,49,4,4,ink).ell(x,49,2,2,gold);
        } else if (k === 'light') {
            for (let i=0;i<3;i++) {
                A.line(62+i,27,54+i,56,ink).line(80+i,27,87+i,56,ink);
                A.line(61,28+i,85,42+i,ink).line(83,28+i,58,42+i,ink);
                A.line(58,42+i,87,55+i,ink).line(86,42+i,56,55+i,ink);
            }
            A.r(54, 25, 37, 4, ink).r(60, 9, 25, 16, ink).r(62, 11, 21, 7, teal).r(64,11,7,7,gold).r(58,7,29,3,ink).hl(63,20,19,shade);
            A.vl(67,29,27,ink).vl(71,29,27,ink);
            for(let i=31;i<57;i+=3) A.hl(67,i,5,light);
            A.line(8, 47, 29, 51, ink).line(29,51,55,53,ink).r(7,42,2,16,ink);
        } else {
            for(let i=0;i<5;i++) for(let j=0;j<(i===0?6:i===1?4:2);j++) {
                const x=5+j*15+(i%2)*4, y=51-i*8;
                A.r(x,y,15,8,ink).r(x,y,14,7,shade).r(x,y,14,2,light).vl(x+1,y+2,5,gold);
            }
            A.ell(55, 51, 18, 4, ink).r(42,46,25,5,ink).r(45,30,19,16,ink);
            A.ell(54,36,7,12,gold).ell(54,41,5,6,light).r(41,24,26,6,ink).r(46,21,16,3,ink);
            A.line(48,21,54,14,ink).line(54,14,60,21,ink).hl(42,26,23,gold).hl(44,48,21,gold);
        }
    }
    function drawMap(g, A, k) {
        const q = sheets[k], L = Game.camp, ink = '#472e26', red = '#b32619', pen = '#8c623b';
        const R = rng('walking-map');
        A.r(0,0,296,166,ink).r(1,1,294,164,'#bd854b').r(3,3,290,160,'#f5d99a').hl(3,3,289,'#fff2cd');
        for(let j=0;j<700;j++) A.hl(5+R()*283,5+R()*155,1+R()*3,'rgba(155,88,41,.14)');
        A.r(8,7,280,14,q.color);
        Txt.draw(g, 'GIZA   /   ' + q.title.toUpperCase(), 13,9,{col:'#fff5dc'});
        miniText(A, 'M. HALE   0' + (keys.indexOf(k)+1), 231,11,'#fff7d0');
        // One scale drawing for the whole road and a closer field sketch
        // around the find. Project the player and markers on both sheets.
        const east=x=>x+GizaRoad.tiles;
        function panel(top,h,scale,left,north,detail) {
            const X=x=>10+Math.floor((x-left)*scale), Y=y=>top+Math.floor((y-north)*scale);
            A.r(9,top-1,158,h+2,ink).r(10,top,156,h,'#ffe6ae');
            g.save();g.beginPath();g.rect(10,top,156,h);g.clip();
            for(let x=Math.floor(left);x<Math.min(L.W,left+156/scale);x++)
                for(let y=Math.floor(north);y<Math.min(L.H,north+h/scale);y++) {
                    const t=L.get(x,y), u=X(x), v=Y(y), w=Math.max(1,X(x+1)-u), d=Math.max(1,Y(y+1)-v);
                    if(t===T.ROCK) {
                        A.r(u,v,w,d,'#d8b57b').px(u,v,'#c79961');
                        if(y+1<L.H && L.get(x,y+1)!==T.ROCK) A.hl(u,v+d-1,w,pen);
                    } else if(t===T.WATER) A.r(u,v,w,d,'#57a9ae');
                    else if(t===T.PATH || t===T.RAIL || t===T.ROAD) A.r(u,v,w,d,t===T.PATH?'#bf8a54':pen);
                    else if(t===T.DIG || t===T.YARD) A.r(u,v,w,d,'#e4bf82');
                    else if(R()<.06) A.px(u,v,'#dcbb80');
                }
            for(const [id,x,y,w,d] of L.things) {
                if(!['tent_bldg','fl_toolshed','fl_digshed','c1m_hanatent','fl_trailer','dorm_bldg','foreman_bldg','fl_ministry_post','ow_ruins','ow_wreck','c1p_tower','fl_guard_booth','trench','ow_shelter'].includes(id)) continue;
                const width=Math.max(1,X(x+w)-X(x)),height=Math.max(1,Y(y+d)-Y(y));
                A.r(X(x),Y(y),width,height,pen).hl(X(x),Y(y),width,ink);
                if(width>2 && height>2) A.r(X(x)+1,Y(y)+1,width-2,height-2,'#f5cd89');
            }
            const labels=detail?[['OASIS',9,8],['DIG',39,10],['TOWER',east(82),4],['CAMP',12,27],['TENT',33,21],['RAIL',9,40],['RUINS',23,35],['WRECK',10,55],['TRENCH A',east(75),21]]
                :[['CAMP',25,16],['EAST ROAD',110,39],['POST',east(78),58]];
            for(const [label,x,y] of labels) {
                if(Y(y)<top+1 || Y(y)>top+h-6 || X(x)<11+label.length*2 || X(x)>165-label.length*2) continue;
                miniText(A,label,X(x),Y(y),label===q.place?red:ink,true);
            }
            const mark=(pos,col,crossed)=>{
                const x=X(pos[0]),y=Y(pos[1]);
                A.ell(x,y,5,5,'#fff4c6');
                if(crossed) for(let i=0;i<2;i++) A.line(x-3+i,y-3,x+3+i,y+3,col).line(x-3+i,y+3,x+3+i,y-3,col);
                else A.ell(x,y,4,4,col).ell(x,y,2,2,'#fff4c6');
            };
            if(q.start) mark(q.start,q.color,false);
            mark(q.end,red,true);
            if(Game.map.outdoor) {
                const x=X(Game.player.x/TILE), y=Y(Game.player.y/TILE);
                A.ell(x,y,2,2,'#fff4c6').ell(x,y,1,1,'#153790');
            }
            g.restore();
        }
        panel(25,53,156/L.W,0,0,false);
        panel(81,60,2,Math.min(L.W-78,Math.max(0,q.end[0]-39)),Math.min(L.H-30,Math.max(0,q.end[1]-15)),true);
        A.line(84,36,88,27,ink).line(88,27,92,36,ink).vl(88,28,12,ink);
        miniText(A,'N',95,30,ink);
        g.save(); g.translate(178,25); sketch(A,k); g.restore();
        miniText(A,q.place,231,100,q.color,true);
        Txt.draw(g,q.bearing,231,110,{col:ink,align:'center'});
        Txt.draw(g,q.label,231,124,{col:ink,align:'center'});
        A.hl(9,145,277,pen);
        miniText(A,Game.map.outdoor?'YOU':'INDOORS',20,151,'#153790');
        if(Game.map.outdoor) A.ell(13,153,2,2,'#153790');
        if(q.start) {
            A.ell(57,153,3,3,q.color).ell(57,153,1,1,'#f5d99a');
            miniText(A,'SHEET',66,151,q.color);
        }
        miniText(A,'X  FIND',112,151,red);
        miniText(A,result(k)?'WALK COMPLETE':'NORTH IS UP',228,151,ink,true);
    }

    function marker(k, first) {
        const [c, g] = mk(30,22), A = pa(g), edge = '#432728', gold='#efb861', pale='#fff0c3';
        const q = sheets[k], color=q.color;
        A.ell(16,17,12,3,'rgba(75,35,19,.47)');
        if(first) {
            A.r(5,5,20,13,edge).r(6,6,18,11,color).r(7,7,16,9,pale);
            A.line(7,8,15,13,color).line(15,13,23,8,color).line(7,16,12,11,color).line(18,11,23,16,color);
            A.ell(15,12,2,2,color).px(15,11,gold);
            A.r(6,5,18,2,color).r(8,4,7,1,pale);
        } else if(k==='water') {
            A.r(17,5,6,13,edge).r(18,6,4,11,color).vl(18,7,9,pale);
            A.r(6,6,16,5,edge).r(6,10,5,4,edge).hl(7,7,13,gold).hl(8,8,10,pale);
            A.r(10,3,8,3,edge).r(11,3,6,2,color).r(5,14,8,4,edge).r(6,14,6,3,'#34b8dc').hl(6,14,6,pale);
        } else if(k==='plate') {
            A.ell(15,15,8,3,edge).ell(15,14,7,2,gold).r(11,6,8,9,edge).r(12,7,6,7,'#b8682f');
            A.vl(13,7,7,pale).ell(15,6,5,2,edge).ell(15,6,4,1,gold).hl(14,6,3,edge);
        } else if(k==='light') {
            A.line(3,14,9,16,edge).line(9,16,26,12,edge).r(9,15,14,2,edge);
            A.r(10,8,9,7,edge).r(11,8,7,6,gold).r(8,13,13,2,edge).hl(10,13,9,pale);
            A.r(12,6,5,3,edge).r(13,7,3,2,gold).vl(12,9,3,pale);
        } else {
            A.ell(15,14,10,5,edge).ell(15,12,10,5,'#c48754').ell(15,11,9,4,pale);
            A.r(11,11,9,3,color).r(14,8,3,3,gold).r(15,7,2,3,color).hl(13,14,5,edge);
        }
        const shine={big:true};
        return { c, ox:-15, oy:-18, flat:true, get sparkle() {
            return (first ? !owns(k) : owns(k) && !result(k)) ? shine : null;
        } };
    }
    function prepare(map) {
        for(const k of keys) {
            const q=sheets[k];
            function place(pos, first) {
                const id='survey_'+k+(first?'_start':'');
                World.addEnt(map, { x:Math.round(pos[0]*TILE), y:Math.round(pos[1]*TILE), w:0, d:0,
                    id, script:id, label:first?q.holder:q.label, spr:marker(k, first) });
            }
            if(q.start) place(q.start,true);
            place(q.end,false);
        }
    }
    return { prepare, progress, hasMap, atlas };
})();
