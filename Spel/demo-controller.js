(()=>{
'use strict';
const d={active:false,paused:false,speed:1,token:0,steps:0,x:0,y:0,checkpoint:null,finished:[],spots:new Set(),history:[],phase:'Gereed'};
const box=document.createElement('section');box.id='demoPanel';
box.innerHTML='<h2>Kijkdemo · alle locaties & eindes</h2><p>Een gesimuleerde cursor klikt de echte spelknoppen aan. De echte spelacties bepalen geld en worpen; ook de nieuwe gesprekken worden aangeklikt. Na de eerste run worden gemarkeerde checkpoints hernomen voor alternatieve eindes. Je normale save wordt niet gewijzigd.</p><div class="demoControls"><button id="demoStart">Start volledige rondleiding</button><button id="demoPause" disabled>Pauze</button><label>Snelheid <select id="demoSpeed"><option value="0.5">0,5× · rustig</option><option value="1" selected>1×</option><option value="2">2×</option><option value="4">4×</option><option value="8">8×</option><option value="16">16×</option><option value="32">32×</option><option value="64">64×</option><option value="128">128×</option></select></label><button id="demoStop" disabled>Stop / herstel beginsituatie</button></div><strong id="demoPhase">Gereed</strong><p id="demoExplain" aria-live="polite">Klik op Start. De demo kan tientallen minuten duren; pas de snelheid aan of pauzeer om te lezen.</p><p id="demoCoverage">Locaties 0/6 · eindes 0/4</p><details><summary>Stappenlog</summary><ol id="demoLog"></ol></details>';
document.body.append(box);
const cursor=document.createElement('div');cursor.id='demoCursor';cursor.setAttribute('aria-hidden','true');cursor.innerHTML='<svg width="30" height="38" viewBox="0 0 30 38"><path d="M3 2L4 29L11 23L17 35L23 32L17 21L27 20Z" fill="#ffcf48" stroke="#100f16" stroke-width="2"/></svg>';document.body.append(cursor);
const halo=document.createElement('div');halo.id='demoHalo';document.body.append(halo);
const $=id=>document.getElementById(id);
const style=document.createElement('style');style.textContent=`
#demoPanel{margin:16px 0;padding:16px;background:#171d2b;color:#f4efd8;border:1px solid #647393;font:14px/1.6 system-ui}.demoRunning #demoPanel{position:fixed;bottom:0;left:0;right:0;margin:0;max-height:29vh;overflow:auto;z-index:9000;box-shadow:0 -6px 28px #000b}.demoRunning #demoPanel>p:first-of-type{display:none}.demoRunning main{width:100%;height:71dvh;padding-bottom:0}.demoRunning #dialogue{max-height:36dvh}.demoRunning .scene{min-height:25dvh}.demoRunning #demoLog{max-height:100px}#demoPanel h2{margin:0;color:#ffcf48;font-size:20px}#demoPanel p{margin:8px 0}.demoControls{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0;align-items:center}#demoPanel button,#demoPanel select{padding:10px;font:inherit;color:#f4efd8;background:#252e42;border:1px solid #647393;min-height:42px}#demoPanel button:disabled{opacity:.5}#demoPhase{color:#5be0ff}#demoLog{max-height:220px;overflow:auto;padding-left:24px}#demoCursor{position:fixed;left:0;top:0;pointer-events:none;z-index:10000;display:none;filter:drop-shadow(0 0 5px #fff8)}#demoHalo{position:fixed;pointer-events:none;z-index:9999;border:3px solid #ffcf48;border-radius:50%;width:44px;height:44px;display:none;box-shadow:0 0 18px #ffcf4899}.demoRunning .savebar{opacity:.5}.demoRunning canvas{outline:2px solid #ffcf48}#demoExplain{border-left:3px solid #ffcf48;padding-left:10px}
`;document.head.append(style);
let initial=null,initialRun=false;
 const layout=document.createElement('style');layout.textContent=`#demoPanel{position:fixed;left:0;right:0;bottom:0;z-index:9000;margin:0;padding:8px 16px;max-height:210px;overflow:auto;background:#101824f5}body main,.demoRunning main{height:calc(100dvh - 210px)!important}#demoPanel h2{font-size:16px}#demoPanel p{font-size:12px;margin:4px 0}.demoControls{margin:6px 0;gap:8px}#demoPanel button,#demoPanel select{padding:5px 8px;min-height:30px;font-size:12px}.demoRunning #wieltjePanel{flex-basis:170px}#demoLog{max-height:80px}@media(max-width:600px){#demoPanel{max-height:230px}body main,.demoRunning main{height:calc(100dvh - 230px)!important}.demoRunning #wieltjePanel{flex-basis:155px}}`;document.head.append(layout);
function note(text){$('demoExplain').textContent=text;d.history.push(text);const li=document.createElement('li');li.textContent=`${++d.steps}. ${text}`;$('demoLog').append(li);if($('demoLog').children.length>600)$('demoLog').firstElementChild.remove();$('demoLog').scrollTop=$('demoLog').scrollHeight;}
function phase(text){d.phase=text;$('demoPhase').textContent=text;}
function coverage(){ $('demoCoverage').textContent=`Locaties ${d.spots.size}/6 · eindes ${d.finished.length}/4${d.finished.length?' — '+d.finished.join(' / '):''}`; }
function check(token){if(token!==d.token||!d.active)throw new Error('DEMO_STOP');}
async function wait(ms,token){let left=ms;let last=performance.now();while(left>0){await new Promise(r=>setTimeout(r,25));check(token);let now=performance.now();if(!d.paused)left-=(now-last)*d.speed;last=now;}}
function isMobile(){return !!$('classicChoices') || getComputedStyle($('mobileReader')).display!=='none';}
function buttonElement(label){if(!isMobile())return null;return [...($('classicChoices')||$('mobileReader')).querySelectorAll('button')].find(el=>(el.dataset.originalLabel||el.textContent).replace(/^\d+\.\s*/,'')===label);}
function viewRect(el){
 if(!el)throw new Error('Demodoel ontbreekt; bediening gestopt zonder extra betaling.');
 const r=el.getBoundingClientRect();let x=r.left,y=r.top,w=r.width,h=r.height,owner=el.ownerDocument.defaultView;
 while(owner&&owner!==window){const frame=owner.frameElement;if(!frame)break;const fr=frame.getBoundingClientRect(),sx=fr.width/(frame.offsetWidth||fr.width),sy=fr.height/(frame.offsetHeight||fr.height);x=fr.left+(x+frame.clientLeft)*sx;y=fr.top+(y+frame.clientTop)*sy;w*=sx;h*=sy;owner=frame.ownerDocument.defaultView;}
 return{left:x,top:y,width:w,height:h,bottom:y+h};
}
async function pointTo(target,token){
 const el=target.el||canvas;const view=viewRect(el);
 if(view.top<0||view.bottom>innerHeight-20){el.scrollIntoView({block:'center',behavior:'instant'});}
 const r=viewRect(el);
 const x=target.el?r.left+r.width/2:r.left+canvas.clientLeft+(target.b.x+target.b.w/2)*canvas.clientWidth/W;
 const y=target.el?r.top+r.height/2:r.top+canvas.clientTop+(target.b.y+target.b.h/2)*canvas.clientHeight/H;
 const sx=d.x||Math.max(10,x-200),sy=d.y||Math.max(10,y-120);let progress=0,last=performance.now();cursor.style.display='block';
 while(progress<1){await new Promise(r=>setTimeout(r,16));check(token);const now=performance.now();if(!d.paused)progress=Math.min(1,progress+(now-last)*d.speed/650);last=now;const f=progress*progress*(3-2*progress);d.x=sx+(x-sx)*f;d.y=sy+(y-sy)*f;cursor.style.transform=`translate(${d.x}px,${d.y}px)`;}
 return{x,y};
}
async function press(el,token){
 check(token);await pointTo({el},token);await wait(200,token);check(token);
 const r=viewRect(el);halo.style.left=(r.left+r.width/2-22)+'px';halo.style.top=(r.top+r.height/2-22)+'px';halo.style.display='block';
 el.click();
 // Legacy sprite actions have a real-time completion gate, independent of demo speed.
 for(let n=0;n<150&&document.querySelector('#classicChoices button:disabled');n++){await new Promise(r=>setTimeout(r,25));check(token);}
 await wait(350,token);halo.style.display='none';
}
async function readToChoice(token){if($('openingRitualCloseup'))return;
 for(let n=0;n<180;n++){
  check(token);
  const panel=$('wieltjePanel');
  if(panel&&!panel.hidden){
   const next=panel.querySelector('[data-trial="next"]');
   if(next){note('Lezen: '+($('wieltjeBubble').hidden?panel.querySelector('p')?.textContent:$('wieltjeBubble').textContent));await wait(1600,token);await press(next,token);continue;}
   const opening=document.querySelector('#wieltjePanel [data-trial="direct"],#wieltjeBubble [data-trial="direct"]');if(opening){await press(opening,token);continue;}
   // Topic menus have no engine action: choose one without adding checks or effects.
   const topic=document.querySelector('#wieltjePanel [data-trial="topic0"],#wieltjePanel [data-trial="festival"],#wieltjePanel [data-trial="doubt"],#wieltjeBubble [data-trial="festival"],#wieltjeBubble [data-trial="doubt"]');
   if(topic&&!panel.querySelector('[data-trial="work"]')){await press(topic,token);continue;}
   return;
  }
  const next=document.querySelector('#classicPager [data-next],#classicPager [data-response-next]');
  if(next){note('Lezen: '+$('storyText').textContent);await wait(1600,token);await press(next,token);continue;}
  return;
 }
 throw Error('Lezer bleef te lang in dezelfde presentatie.');
}
async function click(prefix,explanation,token){
 check(token);render();
 if(game.favors.has('first-job-moment')&&prefix!=='Verder de stad in')await click('Verder de stad in','Ons eerste loon: reizen kost een deel van het spaargeld.',token);
 await readToChoice(token);
 const b=buttons.find(b=>b.label.startsWith(prefix));if(!b)throw new Error(`Verwachte knop ontbreekt: ${prefix} (${game.screen}/${game.journey?.stage||''})`);
 note(explanation||`Kies: ${b.label}`);await wait(1500,token);

 if(window.eventWorldClick?.ready()){
  let target=window.eventWorldClick.targetFor(b.label);
  if(!target){await new Promise(r=>requestAnimationFrame(r));target=window.eventWorldClick.targetFor(b.label);}
  if(!target)throw Error('Feestdoel ontbreekt: '+b.label);
  await press(target,token);
  const choice=Array.from(document.querySelectorAll('#eventActionCloud button')).find(el=>(el.dataset.originalLabel||el.textContent)===b.label);
  if(choice&&document.querySelector('#eventActionCloud')?.hidden===false)await press(choice,token);await readToChoice(token);await wait(500,token);return;
 }

 if(window.trainDialogueClick?.ready()){
  const id='action'+buttons.indexOf(b);await press(window.trainDialogueClick.targetFor(id),token);
  if(!document.getElementById('conductorCloud').hidden)await press(document.querySelector('#conductorCloud [data-train-choice="'+id+'"]'),token);
  await readToChoice(token);await wait(500,token);return;
 }

 if(game.screen==='spot'&&['skatepark','cafe','youth','metal','soup','street'].includes(game.currentSpot)&&document.getElementById('parkActionPerson')&&!document.getElementById('parkActionPerson').hidden){
  const id=['work','deal','talk','practice','leave'][buttons.indexOf(b)],target=id==='practice'?'Practice':id==='leave'?'Exit':'Person';
  await press($('parkAction'+target),token);
  if(!document.getElementById('parkActionCloud').hidden)await press(document.querySelector('#parkActionCloud [data-action-choice="'+id+'"]'),token);
  if(id==='practice'&&game.currentSpot==='youth'&&document.getElementById('pcCloseup'))await press(document.getElementById('pcRun'),token);
  await readToChoice(token);await wait(500,token);return;
 }
 if(/^(Trein (naar|terug)|Doorgaand kaartje|Alleen eerste traject|Koop tweede kaartje)/.test(b.label)&&window.ticketMachineGame){
  if(window.worldClick?.context()==='map'){await press(document.querySelector('[data-world-target=station]'),token);if(!document.getElementById('worldActionCloud').hidden)await press(document.querySelector('#worldActionCloud button'),token);}
  const machine=document.querySelector('[data-world-target=machine]');
  if(machine)await press(machine,token);else {const native=buttonElement(b.label);if(native)await press(native,token);else throw Error('Automaat openen ontbreekt');}
  let machineFrame=null,doc=null,ready=false,elapsed=0;
  while(elapsed<12000){check(token);machineFrame=document.querySelector('#objectCloseup iframe');try{doc=machineFrame?.contentDocument;ready=!!doc&&!!machineFrame.contentWindow.ticketMachineTrial}catch{}if(ready)break;await new Promise(r=>setTimeout(r,25));if(!d.paused)elapsed+=25;}
  check(token);if(!ready)throw Error('Kaartjesautomaat kon niet laden. Stop/herstel blijft beschikbaar; er is niet automatisch betaald.');

  const desired=b.label.startsWith('Alleen')?'Eerste traject':b.label.startsWith('Doorgaand')?'Doorgaand':null;
  const route=[...doc.querySelectorAll('[data-route]')].find(e=>!desired||e.dataset.route===desired);if(route)await press(route,token);
  if(!doc.getElementById('pay').disabled)await press(doc.getElementById('pay'),token);
  if(!doc.getElementById('slot').disabled)await press(doc.getElementById('slot'),token);
  await press(doc.getElementById('closeObject'),token);
  const door=document.querySelector('[data-world-target=train-door]');if(door){await press(door,token);const option=[...document.querySelectorAll('#worldActionCloud button')].find(e=>/geldig kaartje/.test(e.dataset.originalLabel||e.textContent)||(e.dataset.originalLabel||e.textContent)===b.label);if(!option)throw Error('Instapactie ontbreekt');await press(option,token);}else{const next=buttonElement(b.label);if(next)await press(next,token);}
  await readToChoice(token);return;
 }
 if(document.body.classList.contains('world-click-ui')){
  let target=window.worldClick.targetFor(b.label);if(!target)throw Error('Werelddoel ontbreekt: '+b.label);
  if(window.worldClick.context()==='photo'&&target.dataset.worldTarget==='photo'){for(let i=0;i<4&&target.dataset.photoLabel!==b.label;i++)await press(target,token);if(target.dataset.photoLabel!==b.label)throw Error('Foto niet gevonden via lijstje');await press(document.querySelector('[data-world-target=door]'),token);await readToChoice(token);return;}
  const oldScreen=game.screen,oldStage=game.journey?.stage,oldContext=worldClick.context();await press(target,token);
  if(game.screen!==oldScreen||game.journey?.stage!==oldStage||worldClick.context()!==oldContext){await readToChoice(token);return;}
  if(document.getElementById('departureBoardCloseup')){await press(document.getElementById('departureBoardRead'),token);await press(document.querySelector('#departureBoardCloseup .board-back'),token);await readToChoice(token);return;}
  if(document.getElementById('moneyCloseup')){const id=b.label.startsWith('Stop')?'pot':/huur|Huur/.test(b.label)?'rent':'debt';await press(document.querySelector('[data-money-prop="'+id+'"]'),token);const action=[...document.querySelectorAll('[data-money-action]')].find(e=>e.dataset.moneyAction===b.label);if(!action)throw Error('Geldactie ontbreekt');await press(action,token);await press(document.querySelector('#moneyCloseup .money-back'),token);await readToChoice(token);return;}
  if(document.getElementById('photoCloseup')){const choice=[...document.querySelectorAll('[data-photo-choice]')].find(e=>e.dataset.photoChoice===b.label);if(!choice)throw Error('Fotokeuze ontbreekt');await press(choice,token);await press(document.querySelector('#photoCloseup .photo-back'),token);await press(document.querySelector('[data-world-target=door]'),token);await press(document.querySelector('#worldActionCloud button'),token);await readToChoice(token);return;}
  if(window.worldClick.context()==='map'&&b.label.startsWith('Trein')){
   await press(document.querySelector('#worldActionCloud button'),token);
   await press(window.worldClick.targetFor(b.label),token);
  }
  const option=Array.from(document.querySelectorAll('#worldActionCloud button')).find(el=>(el.dataset.originalLabel||el.textContent)===b.label);
  if(!option)throw Error('Wereldactie ontbreekt: '+b.label);
  await press(option,token);
  if(window.worldClick.context()==='photo'){await press(document.querySelector('[data-world-target=door]'),token);}
  await readToChoice(token);await wait(500,token);return;
 }
 let el;
 if($('wieltjePanel')&&!$('wieltjePanel').hidden){
  const index=buttons.indexOf(b),id=game.screen==='spot'?['work','deal','talk','practice','leave'][index]:'action'+index;
  el=$('wieltjePanel').querySelector('[data-trial="'+id+'"]');
 }else el=buttonElement(b.label);
 if(!el)throw Error('Zichtbare dialoogknop ontbreekt: '+b.label);
 await press(el,token);await readToChoice(token);await wait(500,token);
}

async function playCurrentOpening(token){
 const delay=ms=>new Promise(r=>setTimeout(r,ms));
 async function until(test,ms=16000){const end=performance.now()+ms;while(performance.now()<end){check(token);if(test())return;await delay(30)}throw Error('Nieuwe opening reageerde niet binnen de verwachte tijd.');}
 let w,doc,c;await until(()=>{try{const outer=$('openingRitualCloseup')?.querySelector('iframe'),inner=outer?.contentDocument?.getElementById('opening');w=inner?.contentWindow;doc=inner?.contentDocument;c=doc?.getElementById('rolling');return !!w?.ritualMechanicsBridge&&!!c&&!!doc.getElementById('paperPack')}catch{return false}});
 note('Nieuwe opening: vloeitje, tip, handmatig malen, vullen, rollen en drie trekjes. De echte ritueelbediening bepaalt de score.');
 const key=(name,shift=false)=>{c.dispatchEvent(new w.KeyboardEvent('keydown',{key:name,bubbles:true,shiftKey:shift}));c.dispatchEvent(new w.KeyboardEvent('keyup',{key:name,bubbles:true,shiftKey:shift}))};
 const hover=f=>{const r=c.getBoundingClientRect();c.dispatchEvent(new w.PointerEvent('pointermove',{clientX:r.x+r.width*(166+f*334)/560,clientY:r.y+r.height*.5,bubbles:true}))};
 await press(doc.getElementById('paperPack'),token);key('t');for(let i=0;i<13;i++)key(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][i%4]);
 for(let j=0;j<24;j++){hover((j+.5)/24);for(let k=0;k<3;k++)key('z')}
 for(let k=0;k<2;k++)for(let j=0;j<25;j++){hover(j/24);key('x',true)}
 key('Enter');for(let i=0;i<12;i++)key(i%2?'ArrowDown':'ArrowUp');for(let i=0;i<10;i++)key('ArrowRight');key('ArrowDown');
 if(doc.querySelector('main').dataset.mechanicStage!=='done')throw Error('Automatisch rollen is niet voltooid; geen verhaalovergang geforceerd.');
 const wheel=doc.getElementById('lighterWheel'),gas=doc.getElementById('lighterGas');wheel.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));gas.dispatchEvent(new w.KeyboardEvent('keydown',{key:' ',bubbles:true}));await delay(3100);check(token);gas.dispatchEvent(new w.KeyboardEvent('keyup',{key:' ',bubbles:true}));
 for(let draw=0;draw<3;draw++){while(d.paused){check(token);await delay(50)}await press(c,token);await delay(7000);check(token)}
 await until(()=>!$('openingRitualCloseup'),16000);if(game.screen!=='beatdown')throw Error('Opening eindigde niet bij de bestaande confrontatie.');
}

async function checkpoint(envelope,label,token){
 phase('Checkpoint hernemen');note(label+' — dit is een vertakking vanaf eerder gespeelde voortgang, geen nieuw verdiend geld.');await wait(4500,token);window.explicitDialogue?.cancel();applySave(envelope);await wait(2000,token);
}
async function restoreFresh(token){
 window.explicitDialogue?.cancel();const fresh=JSON.parse(JSON.stringify(INITIAL_STATE));for(const k of SET_FIELDS)fresh[k]=new Set(fresh[k]);
 for(const k of Object.keys(game))delete game[k];Object.assign(game,fresh);runStarted=false;render();await wait(1000,token);
}
async function visit(id,mode,token){const loc=spots.find(s=>s.id===id);await click(loc.name,`Bezoek ${loc.name} in ${loc.city}.`,token);d.spots.add(id);coverage();
 if(mode==='exercise'){const prefixes={skatepark:'Oefen een inline',cafe:'Repareer',youth:'Los de computer',metal:'Zoek aanwijzingen',soup:'Help in de keuken',street:'Bewaar'};await click(prefixes[id],`Oefen hier een utility-skill. De worp is niet vooraf vastgezet.`,token);}
 else await click('Neem een klusje',`Werk voor inkomen en vertrouwen. Huur en reizen worden gewoon betaald.`,token);
}
async function ride(token){await click('Trein',`Koop een stadskaartje (€15) en reis naar de andere stad.`,token);await click('Aankomst',`Rond de rit af en bekijk de locaties in ${game.city}.`,token);}
async function rave(token){
 await click('Bezoek de buitenrave','Bezoek het intieme loodsfeest in Rotgors.',token);const before=saveEnvelope();
 await click('Praat met Hakkie','Rave-vertakking: Hakkie & Beukie vertellen over de confrontatie.',token);
 await checkpoint(before,'We keren terug vóór de ravekeuze om de geluidsman te tonen',token);
 await click('Ga naar de geluidsman','Rave-vertakking: ontmoet Sub; dit onthult niet hetzelfde verhaal.',token);
 await checkpoint(before,'We keren terug vóór de ravekeuze voor de Lepel-route die we verder spelen',token);
 await click('Luister naar Lepel','Lepel en Stekker worden contacten; de onthulling wordt onthouden.',token);
 await click('Blijf in Rotgors','We blijven in de stad om de overige locaties te bezoeken.',token);
}
async function earn(token){
 let w=0;
 while(totalMoney()<1000){if(++w>25)throw Error('Veiligheidsstop: spaardoel niet bereikt.');phase(`Locaties en sparen · werkweek ${w}`);
  for(const id of ['skatepark','cafe','youth'])await visit(id,w===3?'exercise':'work',token);
  if(w===1){await click('Thuis:','Ook thuis is een locatie: we betalen de huur alvast.',token);await click('Betaal €15 huur','Vooraf betaalde huur wordt aan het einde van deze week niet dubbel afgeschreven.',token);await click('Terug naar de week',null,token);}
  await ride(token);if(w===1)await rave(token);
  for(const id of ['metal','soup','street'])await visit(id,w===3?'exercise':'work',token);
  await ride(token);await click('Week',`Sluit de week af: huur afrekenen en de locaties worden opnieuw beschikbaar.`,token);
 }
 await click('Maak je keuze','Het spaardoel is echt verdiend. Hier splitsen we straks de vier eindroutes.',token);d.checkpoint=saveEnvelope();
}
async function festival(kind,token){
 phase(kind==='debt'?'Eindroute: schuld en tegenslagen':kind==='solo'?'Eindroute: geen vrienden zoeken':'Eindroute: samen bij Mais');
 await click('Kies het festival','Koop het festivalbewijs; de treinreis is een afzonderlijke uitgave.',token);
 await click('Bekijk de reisroute','We bekijken het overstapstation vooraf. Dit helpt, maar voorkomt geen bewust genomen vertraging.',token);
 await click('Vertrek','Naar station Sluisdam.',token);
 if(kind==='debt'){
  await click('Zonder kaartje','Risicoroute: zonder kaartje instappen; de controle heeft vaste gevolgen.',token);
  await click('Probeer stiekem','De rookkeuze leidt tot een klacht, schuld en extra herstel. Geen ontwijkinstructies.',token);
 } else {
  await click('Doorgaand','Koop een geldig kaartje voor beide trajecten (€24).',token);
  await click(kind==='group'?'Help met':'Rust uit',kind==='group'?'Help met een tas: de hulp wordt onthouden.':'Deze route richten we op onszelf; we zoeken straks geen vrienden.',token);
 }
 await click('Laat je','Controle door Stempel. Een ongeldig kaartje wordt niet geldig door een gesprek.',token);
 if(kind==='debt')await click('Help een reiziger','We helpen tijdens de krappe overstap. Daardoor missen we bewust de aansluiting.',token);
 await click('Ga naar','Loop naar het juiste vertrekperron.',token);
 if(game.journey.stage==='missed')await click('Neem de volgende','Aansluiting gemist: 30 minuten later verder. Geen game over.',token);
 await click(kind==='debt'?'Stap zonder':'Stap in met',kind==='debt'?'Ook het tweede traject zonder kaartje: opnieuw ritprijs en boete bij controle.':'Het doorgaande kaartje is ook op dit traject geldig.',token);
 await click('Controle afronden','Aankomst in Zandhoek; reisgevolgen gaan mee naar het festival.',token);
 async function findAvailable(){while(true){render();const b=buttons.find(b=>b.label.startsWith('Zoek '));if(!b)break;await click(b.label,'Zoek een uitgenodigde vriend. Niet-uitgenodigde contacten verschijnen niet.',token);}}
 if(kind!=='solo')await findAvailable();
 if(!game.festivalSupplies.food)await click('Koop festivaleten','Regel eten voordat we naar de band gaan.',token);
 if(!game.festivalSupplies.water)await click('Koop water','Regel drinkwater.',token);
 while(!game.festivalSupplies.rest)await click('Rust (','Neem de nodige rust; tegenslagen kunnen een extra rustmoment vereisen.',token);
 await click('Naar Mais','Eerste tocht naar het podium. Bij vertraging kan Bikkel hier pas opduiken.',token);
 if(kind!=='solo')await findAvailable();
 await click('Naar Mais','Nu naar de eindband: gevonden vrienden en schuld bepalen het slot.',token);
 await click('Blijf bij de band','Bekijk de daadwerkelijke eindtekst van deze route.',token);
 const expected=kind==='debt'?'schuld':kind==='solo'?'ontbreken':'Samen';if(!game.ending.includes(expected))throw Error('Onverwacht einde: '+game.ending);
 d.finished.push(kind==='debt'?'hoge schuld':kind==='solo'?'zonder groep':'met vrienden');coverage();note('Einde: '+game.ending);await wait(9500,token);
}
function controls(active){$('demoStart').disabled=active;$('demoPause').disabled=!active;$('demoStop').disabled=!active;document.body.classList.toggle('demoRunning',active);document.querySelectorAll('.savebar button,.savebar input').forEach(el=>el.disabled=active);}
function restoreInitial(){window.explicitDialogue?.cancel();if(initial){applySave(initial);runStarted=initialRun;}}
// De tour zelf gebruikt de vriendin-foto om ook Vlinder op het festival te tonen.
async function runTour(){
 if(d.active)return;
 initial=saveEnvelope();initialRun=runStarted;d.active=true;d.paused=false;d.steps=0;d.finished=[];d.spots.clear();d.history=[];$('demoLog').replaceChildren();d.token++;const token=d.token;window.__demoActive=true;controls(true);window.scrollTo({top:0,behavior:'instant'});coverage();$('demoPause').textContent='Pauze';
 try{
  phase('Intro · aggressive inline');await restoreFresh(token);
  await click('Begin de nacht','Start van het verhaal: aggressive inline skaten, geen skateboarden.',token);if($('openingRitualCloseup'))await playCurrentOpening(token);
  await click('Bescherm jezelf','We ontsnappen aan de confrontatie en leren Bescherming.',token);
  await click('Familie','We kiezen Familie; Vlinders uitbreiding blijft uitgesteld.',token);
  await click('Vooruit','Eerste inline-trick: een eenvoudige keuze.',token);await click('Een 180','Tweede trick: een draai op inlines.',token);await click('Een soul grind','Derde trick: een soul grind. De echte skillcheck bepaalt de score.',token);
  await click('Vraag wie','Bikkel brengt ons in contact met Wieltje.',token);
  await earn(token);
  phase('Eindroute: leven herstellen');await click('Probeer je leven','Besteed het verdiende geld aan schuld en huur in plaats van het festival.',token);d.finished.push('leven herstellen');coverage();note('Einde leven herstellen: '+game.ending);await wait(9500,token);
  await checkpoint(d.checkpoint,'Hernemen van het verdiende keuzemoment voor het groepseinde',token);await festival('group',token);
  await checkpoint(d.checkpoint,'Hetzelfde keuzemoment, maar nu zoeken we niemand op het festival',token);await festival('solo',token);
  await checkpoint(d.checkpoint,'Hetzelfde keuzemoment voor de route met boetes en gemiste aansluiting',token);await festival('debt',token);
  phase('Rondleiding voltooid');note('Alle 6 hoofdlocaties, thuis, de rave, de reis en alle 4 huidige eindvarianten zijn getoond. Dit zijn niet alle mogelijke actievolgordes. Stop herstelt de beginsituatie; je lokale save is niet aangepast.');
  d.paused=true;$('demoPause').disabled=true;$('demoStart').disabled=false;cursor.style.display='none';
 }catch(e){if(e.message!=='DEMO_STOP'){phase('Demo gepauzeerd door fout');note(e.message+' Je lokale save is veilig. Gebruik Stop om de beginsituatie te herstellen.');d.paused=true;}}
}
$('demoStart').addEventListener('click',()=>{if(d.active){stop();}runTour();});
$('demoPause').addEventListener('click',()=>{d.paused=!d.paused;$('demoPause').textContent=d.paused?'Hervatten':'Pauze';});
$('demoSpeed').addEventListener('change',()=>{d.speed=Math.max(.5,Math.min(128,Number($('demoSpeed').value)||1))});
function stop(){d.token++;if(initial)restoreInitial();d.active=false;d.paused=false;window.__demoActive=false;controls(false);$('demoPause').textContent='Pauze';cursor.style.display=halo.style.display='none';phase('Gestopt · beginsituatie hersteld');saveStatus('Demo gestopt; je lokale save is niet gewijzigd.');}
$('demoStop').addEventListener('click',stop);
// Handmatige klikken/toetsen tijdens de tour blokkeren, behalve de demobediening.
document.addEventListener('click',event=>{if(d.active&&event.isTrusted&&!box.contains(event.target)&&!event.target.closest('#tools')){event.preventDefault();event.stopImmediatePropagation();}},true);
document.addEventListener('keydown',event=>{if(d.active&&!box.contains(event.target)&&!event.target.closest('#tools')){event.preventDefault();event.stopImmediatePropagation();}},true);
window.demoTour={state:d,start:runTour,stop,coverage:()=>({spots:[...d.spots],endings:[...d.finished]})};
})();

