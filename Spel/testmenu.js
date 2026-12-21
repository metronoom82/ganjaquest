(()=>{
'use strict';
const tools=document.getElementById('tools');
const ui=document.createElement('section');ui.id='sceneTestMenu';
const scenes=[['intro','Opening · nachtpark'],['beatdown','Gevecht · nachtpark'],['home','Woonkamer · foto kiezen'],['skate','Inlinewedstrijd'],['deal','Bikkel · aanbod'],['hub','Sluisdam · kaart'],['rotgors','Rotgors · straat'],...['skatepark','cafe','youth','metal','soup','street'].map(x=>['spot:'+x,'Ontmoetingsplek · '+x]),['homeMoney','Thuis · geldzaken'],['train','Stadsrit · conducteur'],['train-silent','Stadsrit · zonder gesprek'],['rave','Indoor rave'],['choice','Keuzemoment'],...['prepare','station','carriage','control','transfer','missed','boarding','second'].map(x=>['journey:'+x,'Festivalreis · '+x]),['strand','Zandhoek · de boulevard'],['festival','Festival · vrienden zoeken'],['camping','Festival · rust / camping'],['podium','Festival · naar podium'],['endingFestival','Festivaleinde'],['endingLife','Leven herstellen'],['end','Eindscherm']];
ui.innerHTML='<h3>Testen · sprites & scènes</h3><p id="testModeStatus">Normaal spel. Testen verandert je opgeslagen save niet.</p><label>Scène <select id="testSceneSelect">'+scenes.map(([id,label])=>`<option value="${id}">${label}</option>`).join('')+'</select></label><button id="playTestScene">Speel testscène</button><button id="leaveTestScene" disabled>Terug naar mijn spel</button><details id="autoplayMenu"><summary>Autoplay · rondleiding</summary><div id="autoplayHost"></div></details>';
tools.append(ui);
const css=document.createElement('style');css.textContent=`details#tools{z-index:11000}body.wieltje-dialogue details#tools{display:block!important}#tools[open]{max-height:calc(100dvh - 20px);overflow:auto;width:min(400px,96vw)}#sceneTestMenu{border-top:1px solid #75684a;margin-top:10px;padding-top:6px}#sceneTestMenu h3{margin:4px 0;font-size:14px;color:#e6c782}#sceneTestMenu p{font-size:12px}#sceneTestMenu select{width:100%;padding:8px;background:#202126;color:#f3ead6}#sceneTestMenu button{margin:5px 4px 5px 0}#sceneTestMenu #demoPanel{position:static!important;max-height:none!important;padding:6px!important;margin:0!important;border:0}body main,body.demoRunning main{height:100dvh!important}#sceneTestMenu #demoPanel h2,#sceneTestMenu #demoPanel>p:first-of-type{display:none}#sceneTestMenu #demoPanel .demoControls{display:flex}#sceneTestMenu #demoPanel #demoLog{max-height:100px}#testModeFlag{position:fixed;bottom:5px;left:10px;z-index:40;background:#332b0e;color:#ffe39a;padding:3px 8px;font:12px system-ui;pointer-events:none}`;document.head.append(css);
let checkpoint=null,wasRun=false;const flag=document.createElement('span');flag.id='testModeFlag';flag.hidden=true;flag.textContent='TESTSCÈNE · opslaan geblokkeerd';document.body.append(flag);
function restore(){if(window.demoTour?.state.active)window.demoTour.stop();if(!checkpoint)return;window.explicitDialogue?.cancel();applySave(checkpoint);runStarted=wasRun;checkpoint=null;window.__sceneTestActive=false;flag.hidden=true;document.getElementById('leaveTestScene').disabled=true;document.getElementById('testModeStatus').textContent='Eigen spel hersteld. Opgeslagen save ongewijzigd.';tools.open=false;}
function launch(id){if(window.demoTour?.state.active)window.demoTour.stop();if(!checkpoint){checkpoint=saveEnvelope();wasRun=runStarted;}window.__sceneTestActive=true;window.explicitDialogue?.cancel();const fresh=JSON.parse(JSON.stringify(INITIAL_STATE));for(const k of SET_FIELDS)fresh[k]=new Set(fresh[k]);for(const k of Object.keys(game))delete game[k];Object.assign(game,fresh);game.cash=120;game.photo='Familie';game.city='Sluisdam';game.screen=id;runStarted=true;
 game.journey={stage:'prepare',delay:0,fines:0,ticket1:true,ticket2:true,remaining:8,restNeeded:2,helped:false,routeKnown:false,smoked:false,last:''};
 if(id.startsWith('spot:')){game.screen='spot';game.currentSpot=id.split(':')[1];game.city=['metal','soup','street'].includes(game.currentSpot)?'Rotgors':'Sluisdam';}
 if(id==='rotgors'){game.screen='hub';game.city='Rotgors';}
 if(id==='rave'){game.city='Rotgors';}
 if(id==='train')game.favors.add('city-train-chat');if(id==='train-silent')game.screen='train';
 if(id.startsWith('journey:')){game.screen='journey';game.journey.stage=id.split(':')[1];if(game.journey.stage==='station')game.journey.ticket1=game.journey.ticket2=false;if(game.journey.stage==='boarding')game.journey.ticket2=false;}
 if(['festival','camping','podium','endingFestival'].includes(id)){game.city='Zandhoek';game.journey.stage='done';game.invited=new Set(['Bikkel','Wieltje','Toeter','Lepel','Bandje']);if(id==='camping'||id==='podium'){game.screen='festival';game.festivalFound=new Set(game.invited);game.festivalSupplies={food:true,water:true,rest:id==='podium'};game.festivalRest=id==='podium'?2:0;}if(id==='podium')game.festivalStage=1;}
 if(id==='endingLife')game.ending='Test: leven herstellen';
 render();flag.hidden=false;document.getElementById('leaveTestScene').disabled=false;document.getElementById('testModeStatus').textContent='Tijdelijk testspel · geen autosave. Je kunt deze scène normaal doorspelen.';tools.open=false;
}
document.getElementById('playTestScene').onclick=()=>launch(document.getElementById('testSceneSelect').value);document.getElementById('leaveTestScene').onclick=restore;
const oldPersist=persistGame;persistGame=function(...args){if(window.__sceneTestActive||window.__demoActive){saveStatus('Test/autoplay: opslaan geblokkeerd; eigen save blijft intact.');return false;}return oldPersist(...args)};
// Loading/importing/starting a new run while testing could confuse the restoration checkpoint.
for(const el of tools.querySelectorAll('.savebar button,.savebar input'))el.addEventListener('click',e=>{if(window.__sceneTestActive){e.preventDefault();e.stopImmediatePropagation();saveStatus('Verlaat eerst de test via Terug naar mijn spel.');}},true);
const script=document.createElement('script');script.src='demo-controller.js?v=8';script.onload=()=>{document.head.append(css);const panel=document.getElementById('demoPanel');document.getElementById('autoplayHost').append(panel);if(new URLSearchParams(location.search).has('playthrough')){tools.open=true;document.getElementById('autoplayMenu').open=true;}};document.body.append(script);
window.sceneTests={launch,restore,scenes};
// Direct een scène in: ...html?scene=home (het startscherm wordt dan overgeslagen).
const gevraagd=new URLSearchParams(location.search).get('scene');
if(gevraagd){
  if(!scenes.some(([id])=>id===gevraagd)){console.warn('Onbekende scène in ?scene=:',gevraagd,'— kies uit:',scenes.map(([id])=>id).join(', '));}
  else{
    const start=()=>{try{launch(gevraagd)}catch(err){console.error('Startscène mislukt:',err)}};
    if(document.readyState==='complete')setTimeout(start,300);
    else window.addEventListener('load',()=>setTimeout(start,300),{once:true});
  }
}
})();
