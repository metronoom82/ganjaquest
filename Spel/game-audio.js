/* Ganjagame audio v1. Presentation only; no gameplay mutations except existing mute control.
   Original numerical scene scores + supplied MIDI arrangement with approved formant voice.
   No MT-32 emulator, ROM, external service or sound library required. */
(()=>{'use strict';
if(window.gameAudio)return;
const files={citymap:'citymap',dub:'dub',skate:'skate',main:'main',home:'home',sluisdam:'sluisdam',rotgors:'rotgors',travel:'travel',danger:'danger',rave:'rave',festival:'festival',koren:'koren-blind'};
const homeStations=['alternatief','hiphop','dnb'];let maisUnlocked=false;
try{maisUnlocked=localStorage.getItem('ganja-mais-unlocked-v1')==='1'}catch{}
let voorprogrammaUnlocked=false;
try{voorprogrammaUnlocked=localStorage.getItem('ganja-voorprogramma-v1')==='1'}catch{}
function rememberMais(g){if(!g||window.__demoActive||window.__sceneTestActive)return;const earned=g.favors?.has('reward:mais-cd')||g.favors?.has('onstage');if(earned){g.favors?.add('reward:mais-cd');if(!maisUnlocked){maisUnlocked=true;try{localStorage.setItem('ganja-mais-unlocked-v1','1')}catch{}}}else if(maisUnlocked)g.favors?.add('reward:mais-cd');}

let homeStation='alternatief';try{const v=localStorage.getItem('ganjagame-radio-v1');if(homeStations.includes(v)||(v==='mais'&&maisUnlocked))homeStation=v}catch{}
files.home=homeStation==='mais'?'koren-blind':homeStation==='voorprogramma'?'dub':'woonkamer-'+homeStation;

const trackTrim={"travel": 1.0399, "home": 1.0121, "rotgors": 0.8312, "woonkamer-hiphop": 0.9332, "skate": 0.8632, "main": 0.9211, "danger": 1.0452, "rave": 0.6854, "koren-blind": 0.7212, "woonkamer-dnb": 0.7879, "festival": 0.9835, "woonkamer-alternatief": 1.08, "citymap": 1.08, "sluisdam": 0.8477, "dub": 0.836};
const defaults={master:.75,music:.62,sfx:.65,ambience:.22,ui:.28};let settings={...defaults};
try{const saved=JSON.parse(localStorage.getItem('ganjagame-audio-v1')||'{}');for(const k in defaults)if(Number.isFinite(saved[k]))settings[k]=Math.max(0,Math.min(1,saved[k]))}catch{}
let externalHold=false;
let ctx=null,buses={},slots=[],active=null,route='',unlocked=false,previous=null,ambience=null,errors=[],switches=0,plays=0,lastSfx=0,lastCue='',cueAt=0;
function state(){return typeof game==='object'?game:null}
function allowed(){return !!(ctx&&unlocked&&!externalHold&&!document.hidden&&!state()?.muted)}
function ramp(node,value,time=.08){node.gain.cancelScheduledValues(ctx.currentTime);node.gain.setTargetAtTime(value,ctx.currentTime,.02+time/3)}
function init(){if(ctx)return true;try{
ctx=new(window.AudioContext||window.webkitAudioContext)();buses.master=ctx.createGain();const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-3;limiter.knee.value=3;limiter.ratio.value=12;limiter.attack.value=.004;limiter.release.value=.15;buses.master.connect(limiter);limiter.connect(ctx.destination);
for(const key of ['music','sfx','ambience','ui']){buses[key]=ctx.createGain();if(key==='ui'||key==='sfx'){const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=key==='ui'?3200:7000;buses[key].connect(filter);filter.connect(buses.master)}else buses[key].connect(buses.master)}
for(let i=0;i<2;i++){const el=new Audio();el.preload='none';el.loop=true;const source=ctx.createMediaElementSource(el),gain=ctx.createGain();gain.gain.value=0;source.connect(gain);gain.connect(buses.music);el.addEventListener('error',()=>{errors.push('Muziekbestand niet beschikbaar: '+el.dataset.key);status.textContent='Muziekbestand ontbreekt; de game blijft speelbaar.'});slots.push({el,gain,token:0,timer:0})}
apply();return true}catch(e){errors.push(e.message);status.textContent='Audio niet beschikbaar in deze browser.';return false}}
function apply(){if(!ctx)return;ramp(buses.master,allowed()?settings.master:0);for(const k of ['music','sfx','ambience','ui'])ramp(buses[k],settings[k]);}
async function unlock(){if(!init())return;try{await ctx.resume();unlocked=ctx.state==='running';sync()}catch(e){errors.push(e.message)}}
function musicKey(g){if(g.screen==='skills')return route||'home';if(g.screen==='endingFestival'||g.screen==='end'&&g.city==='Zandhoek')return 'koren';if(['home','homeMoney','choice','endingLife'].includes(g.screen))return 'home';if(g.screen==='intro')return 'main';if(g.screen==='hub')return 'citymap';if(g.screen==='beatdown')return 'danger';if(g.screen==='skate')return 'skate';if(g.screen==='spot'&&g.currentSpot==='cafe')return 'dub';if(g.screen==='rave')return 'rave';if(['journey','train'].includes(g.screen))return 'travel';if(g.screen==='festival')return 'festival';return g.city==='Rotgors'?'rotgors':'sluisdam'}
function playSlot(s){if(!allowed()||s.el.error)return;plays++;s.el.play().catch(e=>{if(e.name==='AbortError')return;errors.push(e.message);status.textContent='Klik op Geluid aan om audio te starten.'})}
function transition(key){if(!ctx||!allowed())return;if(active?.el.dataset.key===key){if(active.el.paused)playSlot(active);return}
const old=active,next=slots.find(s=>s!==old)||slots[0];clearTimeout(next.timer);next.token++;next.el.pause();next.gain.gain.cancelScheduledValues(ctx.currentTime);next.gain.gain.value=0;next.el.dataset.key=key;next.el.src='audio/music/'+files[key]+'.mp3';active=next;switches++;playSlot(next);ramp(next.gain,trackTrim[files[key]]||1,.75);
if(old){clearTimeout(old.timer);ramp(old.gain,0,.75);const token=++old.token;old.timer=setTimeout(()=>{if(token===old.token&&old!==active)old.el.pause()},1000)}}
function tone(freq=440,d=.06,type='sine',bus='ui',amp=.08,delay=0){if(!allowed())return;const osc=ctx.createOscillator(),gain=ctx.createGain(),at=ctx.currentTime+delay;osc.type=type;osc.frequency.value=freq;gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(amp,at+.006);gain.gain.exponentialRampToValueAtTime(.0001,at+d);osc.connect(gain);gain.connect(buses[bus]);osc.start(at);osc.stop(at+d+.01);osc.onended=()=>{osc.disconnect();gain.disconnect()}}
function noise(d,amp,cutoff=1500,bus='sfx',delay=0){if(!allowed())return;const n=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*d),ctx.sampleRate),a=n.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.exp(-i/a.length*7);const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();filter.type='lowpass';filter.frequency.value=cutoff;source.buffer=n;gain.gain.value=amp;source.connect(filter);filter.connect(gain);gain.connect(buses[bus]);source.start(ctx.currentTime+delay);source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()}}
function sfx(name){if(!allowed())return;const now=performance.now();if(name===lastCue&&now-cueAt<160)return;lastCue=name;cueAt=now;lastSfx++;
if(name==='success'||name==='discovery'||name==='victory'){[62,65,69,74].forEach((n,i)=>tone(440*2**((n-69)/12),.16,'sine','sfx',.10,i*.085))}
else if(name==='fail'||name==='damage'){noise(.13,.16,700);tone(100,.14,'triangle','sfx',.10);tone(73,.18,'triangle','sfx',.08,.08)}
else if(name==='punch'){noise(.028,.43,4200);noise(.085,.31,1600);tone(54,.22,'sine','sfx',.29);tone(108,.075,'triangle','sfx',.14);noise(.19,.16,480,'sfx',.018);noise(.045,.10,2100,'sfx',.055)}
else if(name==='takeoff'){noise(.11,.12,1700);tone(160,.045,'triangle','sfx',.045)}
else if(name==='landing'){noise(.10,.19,780);tone(78,.10,'sine','sfx',.12);noise(.24,.07,1200,'sfx',.035)}
else if(name==='air'){noise(.18,.065,2200)}
else if(name==='grind'){[0,.045,.09,.135,.18,.225,.27,.315].forEach((t,i)=>{noise(.06,.08,1900+i*130,'sfx',t);tone(460+i%3*160,.04,'sawtooth','sfx',.012,t)})}
else if(name==='pcboot'){noise(.5,.055,850);tone(155,.38,'triangle','sfx',.025);tone(940,.11,'square','sfx',.025,.20);noise(.07,.07,1700,'sfx',.38);noise(.06,.05,1300,'sfx',.53)}
else if(name==='bag'){[0,.035,.07,.105,.14].forEach(t=>noise(.045,.10,1800,'sfx',t));tone(160,.055,'triangle','sfx',.035,.17)}
else if(name==='door'){tone(95,.22,'sawtooth','sfx',.022);tone(123,.18,'triangle','sfx',.045,.05);noise(.09,.16,450,'sfx',.22)}
else if(name==='board'){noise(.035,.07,1800);noise(.035,.05,1200,'sfx',.06)}
else if(name==='paper'){noise(.16,.09,2400);noise(.09,.06,3200,'sfx',.09)}
else if(name==='skate'){noise(.42,.09,950);[0,.13,.26].forEach(t=>noise(.035,.07,650,'sfx',t))}
else if(name==='boarding'){noise(.35,.10,2200);tone(180,.22,'triangle','sfx',.035);noise(.10,.13,500,'sfx',.32)}
else if(name==='ticket'){tone(1400,.045,'sine','sfx',.05);noise(.25,.09,1800,'sfx',.07);[.08,.12,.16,.20,.24].forEach(t=>tone(120,.025,'square','sfx',.016,t))}
else if(name==='coin'){tone(1600,.09,'sine','sfx',.055);tone(2347,.07,'sine','sfx',.035,.035);tone(3100,.035,'sine','sfx',.018,.075)}
else if(name==='computer'){noise(.018,.06,2400);tone(880,.035,'square','sfx',.018);tone(1320,.04,'square','sfx',.015,.045)}
else if(name==='lighter'){noise(.022,.24,5400);tone(1750,.018,'square','sfx',.028,.028);noise(.34,.075,850,'sfx',.055);tone(118,.30,'sine','sfx',.030,.10)}
else if(name==='smoke'){noise(.5,.05,620,'sfx');tone(96,.42,'sine','sfx',.035,.04);noise(.22,.035,1400,'sfx',.30)}
else tone(620,.035,'sine','ui',.045)}
// Nonlinguistic character voices: original formant synthesis, never real speech or a voice clone.
let voiceNodes=new Set(),voiceCount=0,lastVoice='';
function stopVoice(){for(const n of voiceNodes){try{n.stop()}catch{}try{n.disconnect()}catch{}}voiceNodes.clear();}
function babble(name,text){stopVoice();if(!allowed()||!name||name==='Jij'||name==='You')return false;
let hash=0;for(const c of name)hash=(hash*31+c.charCodeAt(0))>>>0;
const base=92+hash%100,count=Math.max(3,Math.min(14,Math.ceil(text.length/7))),vowels=[[620,1150],[360,1800],[430,950],[290,2250],[740,1400]];voiceCount++;lastVoice=name;
for(let i=0;i<count;i++){const at=ctx.currentTime+i*.105+(i%4===3?.035:0),d=.065+(hash+i*7)%4*.009,osc=ctx.createOscillator(),env=ctx.createGain();osc.type='sawtooth';osc.frequency.setValueAtTime(base*(1+Math.sin(i*2.1+hash)*.13),at);osc.frequency.exponentialRampToValueAtTime(base*(.86+(i%3)*.07),at+d);env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(.045,at+.009);env.gain.exponentialRampToValueAtTime(.0001,at+d);env.connect(buses.sfx);const filters=vowels[(hash+i*3)%vowels.length].map(f=>{const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=f*(.9+hash%5*.045);filter.Q.value=5;osc.connect(filter);filter.connect(env);return filter});voiceNodes.add(osc);osc.start(at);osc.stop(at+d+.01);osc.onended=()=>{voiceNodes.delete(osc);osc.disconnect();filters.forEach(f=>f.disconnect());env.disconnect()};}
return true;}
let voiceSignature='';function followVoice(){const explicit=document.getElementById('wieltjeBubble'),classic=document.getElementById('storyBubble');let name='',text='';if(!document.hidden&&!document.body.classList.contains('title-screen-open')&&!document.getElementById('tools')?.open){if(explicit&&!explicit.hidden&&!explicit.classList.contains('answer-cloud')&&explicit.getClientRects().length){name=explicit.dataset.speaker||'';text=explicit.querySelector('p')?.textContent||'';}else if(classic&&!classic.hidden&&classic.classList.contains('spoken')&&classic.getClientRects().length){name=document.getElementById('bubbleSpeaker')?.textContent||'';text=document.getElementById('storyText')?.textContent||'';}}
if(['Jij','You','Vertelling','Narration','Laatste gebeurtenis','Latest event'].includes(name))name='';const signature=name&&text?name+'|'+text:'';if(signature!==voiceSignature){voiceSignature=signature;stopVoice();if(signature)babble(name,text);}if(!allowed())stopVoice();}setInterval(followVoice,90);
function ambientKey(g){if(g.screen==='festival'||g.screen==='endingFestival'||g.screen==='end'&&g.city==='Zandhoek')return 'crowd';if(g.screen==='journey'){if(['station','transfer','missed','boarding'].includes(g.journey?.stage))return 'station';if(g.journey?.stage==='prepare')return '';return 'train'}if(g.screen==='train')return 'train';if(g.screen==='intro'||g.screen==='hub')return 'wind';return ''}
function setAmbient(key){if(!ctx)return;if(ambience?.key===key)return;
if(ambience){const old=ambience;ramp(old.gain,0,.35);setTimeout(()=>{try{old.source.stop()}catch{}old.source.disconnect();old.filter.disconnect();old.gain.disconnect()},600);ambience=null}if(!key)return;
const seconds=8,buffer=ctx.createBuffer(1,ctx.sampleRate*seconds,ctx.sampleRate),a=buffer.getChannelData(0);let smooth=0;
for(let i=0;i<a.length;i++){const t=i/ctx.sampleRate;smooth=.94*smooth+.06*(Math.random()*2-1);let w=smooth;
if(key==='train')w*=.45+.55*Math.pow(Math.sin(t*Math.PI*3),8);
else if(key==='crowd')w*=.5+.2*Math.sin(t*Math.PI*.5)+.15*Math.sin(t*Math.PI*1.25);
else if(key==='station')w=w*.6+.012*Math.sin(t*2*Math.PI*100);
const edge=Math.min(1,t/.25,(seconds-t)/.25);a[i]=w*edge}
const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();source.buffer=buffer;source.loop=true;filter.type=key==='crowd'||key==='station'?'bandpass':'lowpass';filter.frequency.value=key==='train'?700:key==='crowd'?850:key==='station'?550:350;filter.Q.value=.55;gain.gain.value=0;source.connect(filter);filter.connect(gain);gain.connect(buses.ambience);source.start();ramp(gain,key==='crowd'?.17:key==='station'?.16:.20,.5);ambience={key,source,filter,gain}}
function leitmotif(id){const phrases={skatepark:[62,69,65,74],cafe:[65,64,62,69],youth:[62,65,72,69],metal:[50,51,57,50],soup:[65,69,67,62],street:[62,61,65,69]};(phrases[id]||[]).forEach((n,i)=>tone(440*2**((n-69)/12),.12,'triangle','sfx',.045,i*.13))}
function snapshot(g){return {ticket:!!g.journey?.ticket1+2*!!g.journey?.ticket2,screen:g.screen,spot:g.currentSpot,cash:g.cash,skills:g.skills?.size,found:g.festivalFound?.size,ending:g.ending,damage:g.beatdown,log:g.log}}
function sync(){const g=state();if(!g)return;rememberMais(g);const key=musicKey(g);route=key;apply();if(ctx){if(allowed()){transition(key);setAmbient(ambientKey(g))}else for(const s of slots)s.el.pause()}
const next=snapshot(g);if(previous&&allowed()){
if(next.ticket>previous.ticket)sfx('ticket');
else if(next.screen==='spot'&&(previous.screen!=='spot'||next.spot!==previous.spot))leitmotif(next.spot);
else if(next.found>previous.found||next.skills>previous.skills)sfx('discovery');
else if(next.ending&&!previous.ending)sfx(g.debt>=150?'fail':'victory');
else if(next.damage>previous.damage&&previous.screen!=='beatdown')sfx('damage');
else if(next.cash!==previous.cash)sfx('coin');
else if(next.screen!==previous.screen){if(next.screen==='home'||previous.screen==='home')sfx('door');else if(next.screen==='train'||next.screen==='journey')sfx('boarding');else if(next.screen==='skate')sfx('skate');}
else if(next.log!==previous.log&&/gelukt|opgelost|succes/i.test(next.log||''))sfx('success');
else if(next.log!==previous.log&&/mislukt|faalt|misser/i.test(next.log||''))sfx('fail');
}previous=next;
status.textContent=errors.length?'Audio: controleer ontbrekende bestanden of browserblokkade.':g.muted?'Geluid uit · schakel in met de bestaande geluidknop.':!unlocked?'Klik of druk op een toets om audio te starten.':'Muziek: '+key+' · '+(document.hidden?'gepauzeerd':'actief');}
// Mixer settings are separate from gameplay saves.
const panel=document.createElement('details');panel.id='audioMixer';panel.style.cssText='padding:8px;border-top:1px solid #665638;font:13px system-ui';panel.innerHTML='<summary>Audio · volumes en credits</summary>';const status=document.createElement('p');status.setAttribute('role','status');panel.append(status);
for(const[k,label]of Object.entries({master:'Totaal',music:'Muziek',sfx:'Effecten',ambience:'Omgeving',ui:'Bediening'})){const row=document.createElement('label');row.style.cssText='display:flex;gap:10px;align-items:center;margin:6px 0';row.textContent=label;const input=document.createElement('input');input.type='range';input.min=0;input.max=100;input.value=Math.round(settings[k]*100);input.setAttribute('aria-label',label+' volume');input.oninput=()=>{settings[k]=Number(input.value)/100;try{localStorage.setItem('ganjagame-audio-v1',JSON.stringify(settings))}catch{}apply()};row.append(input);panel.append(row)}
const credits=document.createElement('p');credits.textContent='Originele numeriek gesynthetiseerde spelmuziek. Mais: Blind (Korn), aangeleverd MIDI-arrangement: Nincam; drums/bewerking NeoSoleil. Zangpartij vervangen door niet-talige synthstem. Geen MT-32-emulatie of imitatie van een echte zangstem. Gebruiker bevestigt dat de MIDI-cover legaal gebruikt mag worden.';panel.append(credits);document.querySelector('#tools')?.append(panel);
const originalRender=render;render=function(...args){const result=originalRender.apply(this,args);sync();return result};
document.addEventListener('pointerdown',unlock,{capture:true});document.addEventListener('keydown',e=>{if(!e.repeat)unlock()},{capture:true});
document.addEventListener('click',e=>{const el=e.target.closest('button,summary');if(!el||el.disabled||e.detail>1)return;
if(el.closest('#gameTitleScreen')){sfx('ui');return;}
if(el.closest('#bagToggle,#bagCloseup')){sfx('bag');return;}
if(el.closest('#pcCloseup,#homeComputerCloseup,#homeComputerIcon')){sfx('computer');return;}
const target=el.dataset.worldTarget;
if(target==='photo'||target==='photo-info'||target==='flyer'){sfx('paper');return;}
if(target==='departure-board'||target==='station-board-prop'){sfx('board');return;}
if(target==='machine'){sfx('computer');return;}
if(target==='train-door'){sfx('boarding');return;}
// Navigation/transaction effects are emitted only after the existing game callback succeeds.
if(el.closest('#tools,#classicPager,#classicChoices,#worldActionCloud,#parkActionCloud,#conductorCloud,#eventActionCloud')||el.classList.contains('event-target'))sfx('ui');
},true);
// Observe object opening, not a guess from a label. Existing object interfaces remain untouched.
let pcWasOpen=false;function syncObjectSound(){const open=!!document.querySelector('#homeComputerCloseup,#pcCloseup');if(open&&!pcWasOpen)sfx('pcboot');pcWasOpen=open;}
new MutationObserver(syncObjectSound).observe(document.body,{childList:true,subtree:true});
// Emit transaction audio only after the existing bridge accepts the transaction.
const bridge=window.ticketMachineBridge;if(bridge){for(const method of ['pay','take']){const original=bridge[method];bridge[method]=function(...args){const result=original.apply(this,args);if(method==='pay'&&result&&!result.error){sfx('coin');setTimeout(()=>{if(document.querySelector('#objectCloseup'))sfx('ticket')},180)}else if(method==='take'&&result)sfx('paper');return result;};}}
// Same-origin machine buttons have their own document; observe without changing that interface.
const wiredFrames=new WeakSet();function wireMachine(){const frame=document.querySelector('#objectCloseup iframe');if(!frame||wiredFrames.has(frame))return;wiredFrames.add(frame);const wire=()=>{try{const doc=frame.contentDocument;if(!doc||doc.__gameSoundWired)return;doc.__gameSoundWired=true;doc.addEventListener('pointerdown',unlock,true);doc.addEventListener('click',e=>{if(e.target.closest('button'))sfx('computer')},true)}catch{}};frame.addEventListener('load',wire);wire();}
new MutationObserver(wireMachine).observe(document.body,{childList:true,subtree:true});
document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden){stopVoice();apply();for(const s of slots)s.el.pause();ctx.suspend().catch(()=>{})}else if(unlocked){ctx.resume().then(sync).catch(()=>{})}});
window.addEventListener('pagehide',()=>{stopVoice();for(const s of slots)s.el.pause();ctx?.suspend().catch(()=>{})});
const korenTempo=[[0.0, 0.0, 0.638298], [82.1808675, 128.75, 0.681818], [103.9990435, 160.75, 0.6], [114.7990435, 178.75, 0.681818], [136.6172195, 210.75, 0.6], [166.6172195, 260.75, 0.674157], [188.1902435, 292.75, 0.666667], [209.5235875, 324.75, 0.638298], [231.2257195, 358.75, 0.545455]];
function musicBeat(){const time=active?.el.currentTime||0;for(let i=korenTempo.length-1;i>=0;i--){const[s,b,spb]=korenTempo[i];if(time>=s)return b+(time-s)/spb}return 0}
function selectHomeStation(id){if(!homeStations.includes(id)&&!(id==='mais'&&maisUnlocked)&&!(id==='voorprogramma'&&voorprogrammaUnlocked))return false;if(homeStation===id)return true;homeStation=id;files.home=id==='mais'?'koren-blind':id==='voorprogramma'?'dub':'woonkamer-'+id;try{localStorage.setItem('ganjagame-radio-v1',id)}catch{}if(active?.el.dataset.key==='home')active.el.dataset.key='';sync();return true}
window.gameAudio={maisUnlocked:()=>maisUnlocked,voorprogrammaUnlocked:()=>voorprogrammaUnlocked,unlockVoorprogramma:()=>{if(voorprogrammaUnlocked)return true;voorprogrammaUnlocked=true;try{localStorage.setItem('ganja-voorprogramma-v1','1')}catch{}return true},computerTransport:action=>{if(action==='play'){externalHold=false;unlock()}else{externalHold=true;sync();if(action==='stop'&&active)active.el.currentTime=0}},computerVolume:value=>{settings.music=Math.max(0,Math.min(1,value));try{localStorage.setItem('ganjagame-audio-v1',JSON.stringify(settings))}catch{}apply();const input=document.querySelectorAll('#audioMixer input[type=range]')[1];if(input)input.value=Math.round(settings.music*100)},holdForComputer:value=>{externalHold=!!value;sync()},homeStation:()=>homeStation,selectHomeStation,sync,unlock,sfx,babble,stopVoice,tone:(freq,d,type)=>tone(freq,d,type,'ui',.035),status:()=>({route,unlocked,ambience:ambience?.key||null,trackGain:active?.gain.gain.value||0,context:ctx?.state||'not-created',switches,plays,sfxCount:lastSfx,lastCue,voiceCount,lastVoice,voiceNodes:voiceNodes.size,errors:[...errors],settings:{...settings},active:active?.el.dataset.key||null,time:active?.el.currentTime||0,playing:!!active&&!active.el.paused,slots:slots.map(s=>({key:s.el.dataset.key,paused:s.el.paused,volume:s.gain.gain.value}))}),transport:()=>({beat:musicBeat(),key:active?.el.dataset.key,time:active?.el.currentTime||0,playing:allowed()&&!!active&&!active.el.paused})};sync();
})();
