// Disposable audio graphs for the expedition, with no device required.
const path = require('path');
const { pathToFileURL } = require('url');
let pw;
try { pw = require('playwright'); }
catch (e) { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium } = pw;
const BIN = process.env.CHROMIUM || (require('fs').existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
const HTML = process.env.POKE_HTML || path.resolve(__dirname, '../../poke.html');

(async () => {
    const browser=await chromium.launch({executablePath:BIN});
    try{
        const p=await browser.newPage({viewport:{width:960,height:600}}),errors=[];
        p.on('pageerror',e=>errors.push(e.message));
        await p.goto(pathToFileURL(HTML).href);
        await p.waitForFunction(()=>window.POKE_READY);
        const passed=await p.evaluate(()=>{
            const verify=(v,k)=>{if(!v)throw Error(k);};
            const source=[],buffers=[],pans=[],filters=[],delays=[];
            const param=()=>({value:0,setTargetAtTime(x){this.value=x;}});
            const node=extra=>Object.assign({links:[],connect(other){this.links.push(other);},disconnect(){this.links=[];}},extra);
            const context={currentTime:0,destination:node(),createGain:()=>node({gain:param()}),
                createDelay:()=>{const s=node({delayTime:param()});delays.push(s);return s;},
                createStereoPanner:()=>{const s=node({pan:param()});pans.push(s);return s;},
                createBiquadFilter:()=>{const s=node({frequency:param(),Q:param()});filters.push(s);return s;},
                createBufferSource:()=>node({playbackRate:param(),start(){source.push(this);},stop(){this.stopped=true;}}),
                createBuffer:(_,length)=>{const a=new Float32Array(length);buffers.push(a);return {getChannelData:()=>a};}};
            const tick=(t=.1)=>{context.currentTime+=t;Atmosphere.frame(context);};
            const on=Sfx.on,vol=Game.set.volume,slot=Game.SAVE;
            let id=slot+'_spatial_check';
            while(['','_cairo','_alex','_road'].some(k=>localStorage.getItem(id+k)))id+='_';
            Game.SAVE=id;Sfx.on=true;Game.set.volume=1;
            // Some offscreen Chromium hosts report a permanently hidden page.
            // Exercise both the visible and hidden paths, then restore the host.
            const visibility=Object.getOwnPropertyDescriptor(document,'hidden');
            Object.defineProperty(document,'hidden',{configurable:true,value:false});
            let regions=0;
            try{
                for(const n of [4,5,6,7,8,9,10,11,12,13,113,14]){
                    const d=Voyage.initial({name:'Amira',bg:'journalist',gender:'f',handoff:{flags:{}}});
                    d.ch=n===113?13:n;d.f.ch13_bypass=n===113;d.time=620;
                    const c=Voyage.launch(d,false,false);
                    c.go(c.places[0].id);
                    const count=source.length;tick();tick(.15);tick(.7);
                    verify(source.length>count,n+' silent');
                    verify(Music.target()===Atmosphere.roadMusic(c)&&TUNES[Music.target()],n+' missing track');
                    if(n===4){
                        const v=pans[pans.length-1].pan,cut=filters[filters.length-1].frequency;
                        const hz=cut.value;verify(v.value>.05,'right channel');
                        c.x+=153;tick();verify(v.value<0&&cut.value<hz,'panner and distance');
                        c.room=c.places[0].id;c.x=240;c.y=223;tick();tick(.25);
                        verify(filters[filters.length-1].frequency.value<800,'external door filter');
                        verify(delays.length===2&&delays[0].delayTime.value<delays[1].delayTime.value,'room reflections');
                        c.notes.push({title:'note',body:'discovery'});tick();verify(Atmosphere.score()<.40,'discovery mix');
                        c.game={kind:'stealth'};tick();verify(Atmosphere.mix('drum')>1&&Music.target()==='shaft','danger mix');
                        c.game=null;
                        Game.set.volume=0;tick();verify(source.every(v=>v.stopped),'mute');
                        Game.set.volume=1;
                    }
                    c.steps++;c.speed=1;c.x+=4;const prior=source.length;tick();
                    verify(source.length>prior,n+' missing footfall');regions++;
                    c.room=c.places[0].id;c.x=240;c.y=226;tick();tick(.9);
                    c.show='settings';tick();
                    verify(source.every(v=>v.stopped),'panel leaked a sound');
                }
                Voyage.currentGame.show=null;tick();tick(.91);
                const last=source[source.length-1];verify(!last.stopped,'resume from menu');
                Object.defineProperty(document,'hidden',{configurable:true,value:true});tick();
                verify(last.stopped,'hidden tab leaked a sound');
                verify(regions===12&&buffers.length>=15,'region coverage');
                for(const clip of buffers)verify(clip.some(v=>Math.abs(v)>.003)&&clip.every(Number.isFinite),'bad sample');
                return {regions,sounds:source.length,clips:buffers.length,delays:delays.length};
            }finally{
                if(visibility)Object.defineProperty(document,'hidden',visibility);else delete document.hidden;
                Atmosphere.suspend();Sfx.on=on;Game.set.volume=vol;
                for(const k of ['','_cairo','_alex','_road'])localStorage.removeItem(id+k);
                Game.SAVE=slot;
            }
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log('Spatial audio passed',passed);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
