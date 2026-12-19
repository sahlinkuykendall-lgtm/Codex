// Cairo • The eastern shops. A second door is open even when we’ve never
// met its neighbour. The chosen approach and its resolution are saved separately.
const CairoLifeEast=(()=>{
    const stories=[
        // The Corniche
        {
            a:'sails',b:'oars',title:'The wind at knee height',
            extra:c=>c.old.c1d_ships?'The sailmaker counts your five ships. “My niece will know every one.” ':'',
            ask:'“My niece is learning to row. I tell her to look at the pennant. She tells me I’m the only one in the boat tall enough to see it.” A strip of red sailcloth curls round your wrist.',
            early:'“I can get a child the length of the boat with two stools and a broom. The wind is harder to teach.”',
            cloth:['Tie a ribbon to the oarlock.','Knot the ribbon low with the carpenter.','The red tail lifts. The little rower changes sides before her uncle can open his mouth.','“She took me out today. Made me sit in the short seat.”','“A hand’s length ought to do. The carpenter can tie it low enough for her.”','A red streamer trails behind the practice paddle.'],
            kite:['Fold a tiny kite.','Fit a mast to the practice bench.','The carpenter opens the high window. On a length of cotton, your kite points out a draught nobody knew was there.','“Half the street’s on the rowing team. Nobody’s got wet yet.”','“I’ve got a spool of thread somewhere. See if the carpenter can make a mast.”','A row of tiny kites hangs above the practice bench.']
        },{
            a:'nets',b:'birds',title:'One blue thread',
            extra:c=>c.old.c1d_sec_poster?'The net mender recognises the liner on your poster from an old postcard. ':'',
            ask:'A kingfisher keeps taking blue twine from the repair basket. “I want to see where it goes. I can spare half a morning or the bottom of this old net.”',
            early:'“A blue flash? Sit down. Keep watching that branch even when your eyes get bored.”',
            watch:['Take the morning watch.','Watch through the slit facing the reeds.','A bird drops the thread. A second blue flash grabs it. The birder closes one eye. “I owe your friend an apology. There are two thieves.”','Two scraps of blue wool sit on the sill. “One each. I like a quiet life.”','“I’ll cover the basket. The birder has a spare pair of glasses.”','Two blue marks on the tally sheet. Always in pairs now.'],
            screen:['Make a screen from the old net.','Hang the screen over the bright window.','The birder pulls the net across the glare. A whole class can see the perch now. Twenty children hold their breath at once.','“The children down there are keeping a register of my losses. In centimetres.”','“It’ll keep the sun off the glass. Ask the birder to hold the other end.”','An entire class has signed the new screen in little knots of wool.']
        },{
            a:'kitchen',b:'ferry',title:'The last onion',
            ask:'The cook tips the fried onions into a tin. “By the time supper gets across, these go soft. The night crew have called a meeting about it.”',
            early:'“The night crew voted last week. We’ll take our supper in any weather. We were evenly divided on onions.”',
            extra:c=>c.f.street_dock==='bell'?'Three rings from Eid’s landing. Someone adds bowls for the cleaners. ':c.f.street_dock==='flag'?'A child carrying a yellow triangle asks for the tiniest bowl. ':'',
            separate:['Make little paper cones.','Pass out the cones after the bowls.','The dispatcher shakes out the last crisp crumbs. Someone starts making a paper fleet out of the empty cones.','A tiny paper boat sails on the washing-up water. “They sent this one back with a tip.”','You fold a stack of cones. “Leave the tin with the dispatcher. And I want that tin back.”','“I’ve just had a call about the tin. Have you seen it?”'],
            pot:['Bring the crew to the pot.','Find a supper break in the rota.','The dispatcher shifts the break to the change of crews. For ten minutes every seat in the kitchen is full.','“Day crew and night crew finally met. Two of them are related.”','“I can keep the pot warm through a change of shifts. See what the dispatcher says.”','A change of shift and a smell of onions. The dispatcher puts on a clean shirt.']
        },
        // Downtown
        {
            a:'lens',b:'film',title:'Both sides of the camera',
            ask:'“Our apprentice took a portrait of the staff before he moved away. His mother wants one with him in it.” A little silver rectangle glints at the edge of the negative.',
            early:'“There’s usually another picture hiding in the edges. The trouble is knowing who to ask before you print it.”',
            extra:c=>c.f.ch2_credit==='sealed'?'You ask who will keep the negative. “His mother, if he likes the print.” ':c.f.ch2_credit==='byline'?'Hana’s careful spelling comes back to you. You check the boy’s name twice. ':'',
            mirror:['Enlarge the mirror at the edge.','Ask permission to print his reflection.','His reply arrives before the print dries. “Mum, look at my shirt.” A perfect little portrait in a spotless collar.','“His mother’s bought a magnifying glass. Makes everybody look.”','“I see him now! Ask the photographer if he can bring that corner up.”','The apprentice has sent a close-up of his mother looking at him through the glass.'],
            pair:['Put his own portrait beside the group.','Use his first self-portrait.','He sends a picture of himself on the morning he started. The photographer hinges the two prints like a little book.','“His mother stands it open on the piano. Makes room for him at the end of the row.”','“We’ve got a hinge. The photographer has the other picture.”','“She wants another fold. His sister’s joining the shop in September.”']
        },{
            a:'records',b:'sweets',title:'Side B',
            ask:'“There’s a woman selling sweets on the first few seconds of this wedding record. The needle always jumps on the price.” The seller turns up the crackle.',
            early:'“My grandmother could sell you sesame brittle on the other side of a wall. I used to go to sleep listening to her call.”',
            extra:c=>c.f.ch2_wedding?'You know the drummer’s little flourish from the Fahmy wedding. ':'',
            voice:['Learn the tune of her call.','Sing it across the counter.','“Two for a half!” The answer comes from the back room. A very old woman leans out. “I never sang it quite that high.”','The old call now opens every listening party. “We buy the whole tray first.”','The seller winds the record back twice. “Sing it to the confectioner. That’s where I remember it from.”','“Two for a half!” A distant voice adds, “Prices subject to change!”'],
            beat:['Tap out the missing beats.','Try the beat on the tray.','The confectioner finds the same hollow knock under the rim. “That’s our tray on the record.” A second spoon joins in.','A handwritten sleeve credits the drummer and a copper tray.','“Knock on the counter at the sweet shop. That’s the sound you’re after.”','The confectioner uses a padded spoon now. “The neighbours signed a petition.”']
        },{
            a:'lawcopy',b:'atlas',title:'A street of two names',
            ask:'“Every letter for the old bathhouse comes back.” The typist feeds a sheet into the carriage. “Our street got a new name last spring. Nobody told the postman’s map.”',
            early:'“If you see my brother at the typing office, tell him the bathhouse never moved. I drew the turn wrong.”',
            extra:c=>c.old.c1d_letters?'You remember the letters from the balcony in Port Said. The shop that always opens tomorrow. ':c.bg==='archaeologist'&&c.old.c1_last==='custody'?'As you did with Amira, you check that both copies agree. ':'',
            index:['Type both names on a strip.','File the strip under both names.','The seller cuts two little windows in the index. The same lane shows through under either name. The typist’s first letter goes through.','“A reply! I’ve never had a complaint delivered so promptly.”','“The map seller has a filing system. I’d love to know what it is.”','Letters start finding the bathhouse under both names.'],
            walk:['Draw the walk from the corner.','Check the turn at the bakery.','A grease mark on your sketch lands right on the turn. The map seller stamps a round loaf where the alley begins.','The postman’s bicycle leans against the door. Two warm rolls sit on the rack.','“Will you take this to my brother at the map shop? He won’t hear it from me.”','A tiny loaf has made its way onto the next edition of the street map.']
        },
        // The Khan
        {
            a:'brass',b:'inlay',title:'A ceiling full of boats',
            ask:'The lamp maker turns a pierced shade. “My grandson wants his bedtime story up on the ceiling. All I need is a base that turns.”',
            early:'“Careful with the little turntable. It goes round for ages once you start it.”',
            river:['Punch a row of little sails.','Spin the shade on the pearl ring.','The sails go by in a slow procession. A boy lies flat on the tiles and makes a sound like a steamer.','“He’s put a toll on the canal. One kiss at either end.”','The maker cuts a flotilla out of an old shade. “Now we need a current.”','“He’s asked if I can make the river go uphill.”'],
            moon:['Cut out the phases of the moon.','Set a stop at each quarter.','A wooden peg clicks into place. With each click the moon grows. The boy waits at the full moon until his father comes home.','“He’ll let me skip the clouds. I have to do every single moon.”','“Four stops to the month. I’ll leave the gearing to the woodworker.”','A small finger polishes the peg at the full moon.']
        },{
            a:'spice',b:'coffee',title:'An hour before opening',
            ask:'“Every morning the roaster steals my first customer. I’m going to steal her last one.” The spice trader sets out cardamom and a piece of dried orange peel.',
            early:'“My neighbour at the mill thinks we’re rivals. He’s my first customer every morning.”',
            pod:['Crack one green pod.','Ask for two cups with cardamom.','The roaster brings a third cup. The spice trader walks straight past it to the sink. “Who taught her to do the washing up, do you think?”','“My daughter’s put my blend on her board. Spelled my name wrong on purpose.”','“That smell will follow you down the street. Mind you get two cups.”','The roaster serves the cardamom blend in a pair of unmatched cups.'],
            peel:['Curl the orange peel into a flower.','Set the flower on the saucer.','The roaster turns the saucer over. There’s a tiny orange rose painted underneath. “My father used to make these for me.”','A little stack of saucers waits by the mill. “She’s asked me to do the whole set.”','“Take it to the roaster before it dries. Let’s see if she remembers.”','Three orange roses float in a glass of water.']
        },{
            a:'textile',b:'perfume',title:'The colour of rain',
            ask:'“A customer in the perfume house wants the colour of the lane after rain. Tell me which bit she means.” Two samples drip quietly into a basin.',
            early:'“The dyer keeps offering me sky blue. I grew up in an alley so narrow I hardly saw the sky.”',
            stone:['Choose the wet limestone.','Hold the pale silk against the sill.','The perfumer presses a drop into the cloth. The scent of a first shower on hot stone. “That’s the front step of our old house.”','A pale silk awning shades the doorway. Even the print of a small muddy shoe has been copied.','“Hold it to the light at the perfume house. The stone in their window is just this colour.”','“One wet footprint on the step and I’m six years old again.”'],
            leaf:['Choose the dark green awning.','Pull the green silk over the window.','Everything goes bottle green. The perfumer takes down a jar of crushed leaves. “There was a lemon tree leaning over our wall.”','The dyer is trying to raise a lemon tree in an old bucket. “I know. It’ll take years.”','“Half the lane used to be this colour. Show her how it looks in the sun.”','A tiny lemon leaf hangs from the neck of a bottle.']
        },
        // Coptic Cairo
        {
            a:'bindery',b:'paper',title:'In the gutter',
            ask:'“My aunt wrote her recipes so close to the spine we lose the last ingredient every time we open the book.” The binder shows you a cake that ends in half a word.',
            early:'“I keep the thin offcuts for the binder. His family seem to cook an awful lot.”',
            fold:['Fold a wider hinge.','Try the hinge under the missing half.','The page opens flat. “Half a cup of coffee.” The paper maker stares at the line. “We’ve been giving that cake to children at bedtime.”','The binder offers you a slice of cake. “It’s all right. I made the other one.”','“I’ll send the page to my other aunt at the mill. She’ll find paper thin enough.”','The paper maker has put away her cake tin. A small coffee pot stands in its place.'],
            slip:['Trace the hidden words on thin paper.','Hold the tracing up to the light.','A slanting line runs into the next recipe. “Let your sister do the washing up.” The paper maker laughs. “I’m her sister.”','A second hand has added a reply in the margin. “I did it last time.”','“Hold it still. My other aunt at the mill will know whose writing that is.”','A single wet plate dries on the rack. “That was the last one. I swear.”']
        },{
            a:'glass',b:'mosaic',title:'The patch of sun',
            ask:'“Watch the floor. At noon this piece turns the courtyard blue.” The glazier has a box of cut ends for the mosaic artist.',
            early:'“The empty patch at the centre is deliberate. The glass studio is lending me a little sunlight.”',
            extra:c=>c.f.street_masons==='fountain'?'You recognise the blue of the swallow above the drinking fountain. ':c.f.street_masons==='wall'?'A blue swallow in a wall comes to mind. ':'',
            pool:['Sort the blue pieces.','Make a shallow pool of blue.','A moving patch of light completes the pool. The artist slips a single gold fish under the edge of the shade.','“A cat sits there for an hour every day. Hasn’t caught that fish yet.”','“Take the blue. Leave a little gap where the light falls.”','A grey tail flicks back and forth above the gold fish.'],
            sundial:['Keep the long amber slivers.','Mark the edge of the light.','The artist lays a sliver where the amber shadow falls. “Come again tomorrow and I’ll show you where we put lunchtime.”','A boy points at the amber tile. “He thinks he can make the break come early with a mirror.”','“Lay one every hour. The mosaic artist will show you how.”','The artist slips the mirror into a pocket. “He can have it back after lunch.”']
        },{
            a:'candles',b:'music',title:'The shortest solo',
            ask:'“My daughter takes one breath, sees the whole choir watching her and forgets the first note.” The chandler rolls a length of spare wick between two fingers.',
            early:'“You can always tell a soloist. Right before rehearsal she goes missing. Try the candle shop.”',
            extra:c=>c.f.street_church==='folio'?'You think of the raised knots on Lydia’s score. ':c.f.street_church==='choir'?'You know what it feels like to hear the street sing back. ':'',
            wick:['Tie a knot for each beat of the rest.','Count the knots with the soloist.','Her thumb reaches the last knot. One clear note hangs in the room. She tries it again, louder, before the teacher can speak.','“The wick’s gone round her wrist. She’s working on a second verse.”','“Have her run a thumb along this at rehearsal. She can count even with her eyes closed.”','Four small knots disappear under the sleeve of a school uniform.'],
            hum:['Offer to hum the first note with her.','Start softly from the back row.','Halfway through the note you stop. The sound keeps going. She gives you a quick little wave to let you know you can sit down.','“I’m allowed in the back row now. Under strict instructions to keep quiet.”','“Stand right at the back. She’ll hear you even if you can’t see her.”','The girl is teaching a friend to hum a harmony.']
        }
    ];
    // The letters on these objects are personal details, never evidence for
    // the manuscript, the crossing or a private introduction.
    const exhibits={
        sails:['A mended windsock','The red and cream bands are stitched with blue thread. Against the light, the old seams make a map of the repairs.'],
        nets:['Cork floats','Every cork bears the nick of a different knife. Four generations have worked on the same stretch of net.'],
        kitchen:['The copper pot','The cook has worn a hollow in the rim tapping a spoon. You can hear the knock from the landing.'],
        ferry:['The pencilled rota','Someone drew a tiny bowl in the gap between shifts. The point of the pencil went right through the paper.'],
        oars:['The striped paddle','The blue stripe ends half a hand from the tip. On the back, a string of pencil marks records a child’s height.'],
        birds:['Field glasses','A folded slip inside the strap names the two herons on the bank. Both names have been crossed out and swapped.'],
        lens:['A rangefinder','At the right distance the two windows in the finder agree. The man behind the counter has one face again.'],
        records:['A rose label','Under the record label, a second circle of paper peels loose. A little crescent of wedding lace is stuck to the glue.'],
        lawcopy:['The high key','A strip of cardboard props up one foot of the typewriter. Every line has a letter that jumps.'],
        sweets:['The striped box','Each pastry has a little roof of crinkled paper. The smallest one is under the tallest roof.'],
        film:['Prism on velvet','You turn the glass a fraction. A bright stripe slides off the velvet and climbs your cuff.'],
        atlas:['A red thumbprint','On the map, a smudge covers the end of a lane. The same smudge appears in all thirty copies.'],
        brass:['Pierced brass','Inside the lantern, the maker tested three sizes of hole. The smallest star casts the sharpest shadow.'],
        spice:['Saffron dust','The hollow of the mortar has turned the colour of an egg yolk. A few red threads catch on the pestle.'],
        textile:['A bolt of silk','Turn back a fold and the magenta runs almost black. In the selvedge, a tiny embroidered pair of scissors.'],
        perfume:['Rose glass','Each facet of the bottle holds its own little window. There’s a speck of green in the stopper.'],
        inlay:['The star lid','A pale point in the star clicks down under your finger. The box opens on a single curled shaving.'],
        coffee:['A hand grinder','A wedding date is scratched beneath the handle. On the other side somebody has started counting anniversaries.'],
        bindery:['Red leather','The gold leaf on the spine has rubbed away where a thumb pulls the book from the shelf.'],
        glass:['A diamond pane','A line of blue triangles meets a line of gold ones. One seam is just wide enough to tuck in a pressed leaf.'],
        candles:['The taper bundle','A cotton loop holds the candles in pairs. One wick runs the whole length of two tapers.'],
        mosaic:['A handful of tiles','A fleck of gold disappears when you stand directly over the blue tile. Take one step back and there it is.'],
        music:['A pencilled rest','A very small hand has drawn a pair of lungs in the gap between two lines of music.'],
        paper:['The marbled sheet','Fingers dragged a comb through the colour before the sheet went down. A missing tooth left one wide river.']
    };
    // An earlier favour sometimes suggests another way to help. Preserve
    // the choice even if the traveller later changes a different quest.
    const alternatives={
        sails:[c=>c.bg==='fixer'&&c.old.ch1c_zaki_saved,
            'cleat','Try the one-handed knot from Zaki’s boat.','Fit the pennant within her reach.','One pull and the whole pennant comes down the mast to the height of her eyes. She raises it again with her teeth just to show she can.','“She’s teaching me knots now.”','You remember working the lines when Zaki hurt his shoulder. The carpenter can fit a cleat.','A short mast stands on the bench, its halyard covered in practice knots.'],
        kitchen:[c=>c.f.street_dock==='bell',
            'rings','Use the cleaners’ three rings.','Time the last pan to the handbell.','At the third ring the dispatcher leans out of the window. Across the way the cook tips the onions into the pan. They’re still sizzling when the cleaners arrive.','“I hear a bell now and I’m hungry.”','“I can fry a whole pan in the time it takes to dock.”','Three tiny bells have been drawn on the supper rota.'],
        lens:[c=>c.f.street_museum==='album',
            'contact','Try the workshop album trick.','Print the whole contact strip.','The apprentice approves all six frames. At the end he’s stepping out from behind the camera, his chin still tipped up to see the timer.','“She likes the one where he’s telling us where to stand.”','“You mean we might have one of him on the end of the reel?”','A fresh strip hangs from the line. The last square is circled in red.'],
        lawcopy:[c=>c.bg==='archaeologist'&&c.old.c1_exit==='convoy',
            'bus','Ask the Giza crew driver for the stop name.','Check the destination board.','The driver knows a third name. The map seller copies the bus stop into the margin and tries a letter. His brother rings him to say it’s arrived.','“Our postman comes on the very same bus!”','The driver texts a photograph of the old enamel sign. You leave the crew list out of it.','A miniature bus marks the corner on the new map.'],
        textile:[c=>c.f.ch2_view,
            'roofs','Mix the copper colour above Bab Zuweila.','Hold the cloth up to the roofline.','The perfumer opens a tin of cedar. “My father used to mend the pigeon loft just before the rain.” The silk is exactly the colour of the roof.','“Apparently we need to dye the whole loft now.”','You describe the view from the minaret. The dyer dips a length of silk twice.','A pigeon feather is tucked into the cord round the bottle.'],
        glass:[c=>c.f.street_mould,
            'swallow','Trace the wing from Hoda Saber’s swallow.','Credit the original maker under the wing.','One blue wing appears in glass, the other in stone. The artist spells Hoda Saber’s name out in little white chips.','“It’s the only bird in the lane with its own signature.”','The glazier checks the tracing. “I can make half of this. Have them set the other half on the ground.”','At midday a blue wing touches its twin.'],
        candles:[c=>c.f.street_church==='choir',
            'echo','Teach her Lydia’s answering song.','Ask the singers to answer from the street.','“Who holds the thread?” The response comes in through a high window. She tries her solo again with the door open.','“She sings to the street on her way to school. Sometimes it sings back.”','The chandler practises the response until his daughter starts correcting him.','The last note drifts back through an open window.']
    };
    const later=['Another time.',()=>{}];
    function visit(c,kind){
        const s=stories.find(o=>o.a===kind||o.b===kind);
        if(!s)return false;
        const first=kind===s.a,here=c.place('local_'+kind);
        const from=c.place('local_'+s.a),to=c.place('local_'+s.b);
        const f=c.f,key='local_'+s.a,done=key+'_done',choice=f[key];
        const say=(line,options)=>{c.say(here.who,line,options);return true;};
        const memory=kind==='birds'&&f.local_sails_done&&f.local_sails==='kite'?'A red kite is just visible above the practice bench. ':
            kind==='film'&&f.local_lawcopy_done&&f.local_lawcopy==='walk'?'A photograph of the bakery carries a little loaf stamp. ':
            kind==='coffee'&&f.local_brass_done&&f.local_brass==='moon'?'A boy at the door asks for a paper bag. “I need some clouds.” ':
            kind==='music'&&f.local_glass_done&&f.local_glass==='pool'?'Three singers are debating whether the fish in the courtyard ever moves. ':'';
        const paths=Object.entries(s).filter(([,v])=>Array.isArray(v));
        const bonus=alternatives[s.a];
        if(bonus&&(choice===bonus[1]||bonus[0](c)))paths.push([bonus[1],bonus.slice(2)]);
        const selected=paths.find(([id])=>id===choice);
        if(!selected){
            // Coming to the receiving shop first offers a lead, without
            // choosing an outcome or signing the player up for anything.
            if(!first)return say(memory+s.early,[
                ['Ask about '+from.name+'.',()=>{
                    const where='The '+here.who.toLowerCase()+' sent me to '+from.name+'. '+s.early;
                    c.localNote(s.a,s.title,where);
                    say('“Ask the '+from.who.toLowerCase()+'.” You copy the address into your casebook.');
                }],later
            ]);
            const options=paths.map(([id,[offer,action,,,accepted]])=>[offer,()=>{
                f[key]=id;
                c.localNote(s.b,s.title,action);
                say(accepted+'\n\n'+to.name+'   /   '+action);
            }]);
            return say((s.extra?s.extra(c):'')+s.ask,[...options,later]);
        }
        const [,action,result,reply,,after]=selected[1];
        if(f[done])return say(first?reply:memory+after);
        if(first)return say('“Did you get to '+to.name+' yet?”\n\n'+action);
        return say(memory+s.early,[[action,()=>{
            f[done]=true;
            c.note(s.title,result);
            say(result);
        }],later]);
    }
    return {visit,exhibits};
})();
