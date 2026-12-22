/* Presentational inventory: existing state and callbacks remain authoritative. */
(()=>{'use strict';let root=null,drag=null,ghost=null,focus=null;
const style=document.createElement('style');style.textContent=`
#bagToggle {
  position:absolute;
  left:14px;
  bottom:16px;
  z-index:16;
  color:#e0d2ab;
  font:25px Georgia;
}
#bagToggle:before {
  content:"";
  position:absolute;
  left:13px;
  top:-9px;
  width:18px;
  height:10px;
  border:3px solid #8d8160;
  border-bottom:0;
  border-radius:6px 6px 0 0;
}
#bagToggle:after {
  content:"";
  position:absolute;
  left:6px;
  right:6px;
  bottom:7px;
  height:18px;
  border:2px solid #7e775a;
  border-radius:3px;
}
#bagCloseup {
  position:fixed;
  inset:0;
  z-index:12500;
  display:flex;
  align-items:center;
  justify-content:center;
  color:#eee1bf;
}
#bagCloseup .bag-art {
  position:relative;
  image-rendering:pixelated;
}
#bagSlots {
  position:absolute;
  grid-template-columns:repeat(4,1fr);
  grid-template-rows:repeat(2,1fr);
}
#bagSlots button {
  min-width:0;
  min-height:0;
  background:transparent;
  border:1px solid transparent;
  color:#ecddba;
  display:flex;
  align-items:center;
  justify-content:center;
  flex-direction:column;
  cursor:grab;
  touch-action:none;
  text-shadow:1px 2px #000;
  font:clamp(10px,1.2vw,16px) Georgia;
}
#bagSlots svg {
  width:64%;
  height:60%;
  filter:drop-shadow(3px 5px 1px #0007);
  image-rendering:pixelated;
}
#bagSlots img {
  width:58%;
  height:65%;
  object-fit:cover;
  border:4px solid #e7d7aa;
  transform:rotate(-6deg);
  margin-bottom:7px;
}
#bagCloseup .bag-back {
  position:absolute;
  top:14px;
  left:14px;
  padding:10px 16px;
  background:#172124;
  border:1px solid #897956;
  color:#eee1bf;
}
#bagReadout {
  position:absolute;
  bottom:0;
  left:0;
  right:0;
  min-height:76px;
  padding:12px 22px;
  background:#111a20;
  font:15px/1.5 Georgia;
}
#bagReadout p {
  margin:0;
}
#bagGhost {
  position:fixed;
  z-index:14000;
  pointer-events:none;
  width:75px;
  height:75px;
  display:grid;
  place-items:center;
  background:#182324d9;
  border:1px solid #d0b676;
  color:#f0deb6;
  border-radius:5px;
}
#bagGhost svg,#bagGhost img {
  width:65px;
  height:60px;
  object-fit:contain;
}
#bagNotice {
  position:fixed;
  left:50%;
  bottom:185px;
  transform:translateX(-50%);
  z-index:14001;
  max-width:80vw;
  background:#172027ee;
  color:#efe0bb;
  border:1px solid #9d895c;
  padding:10px 16px;
  pointer-events:none;
}
body.bag-dragging {
  cursor:grabbing!important;
}
body.bag-open #tools {
  visibility:hidden;
}
#bagToggle {
  width:144px;
  height:184px;
  background:transparent url("sprites/rugzak-camo.webp") center/contain no-repeat;
  border:0;
  border-radius:0;
  box-shadow:none;
  image-rendering:pixelated;
  filter:drop-shadow(2px 3px 1px #000b);
}
#bagToggle:before,#bagToggle:after {
  display:none;
}
#bagToggle:hover {
  filter:brightness(1.3) drop-shadow(2px 3px 1px #000b);
}
#bagCloseup {
  background:#0d1519f5;
}
#bagCloseup .bag-art {
  width:min(780px,94vw,calc((100dvh - 46px)*.77));
  aspect-ratio:.77;
  background:none;
  margin-bottom:34px;
  isolation:isolate;
}
#bagCloseup .bag-art:before {
  content:"";
  position:absolute;
  inset:0;
  background:url("sprites/rugzak-camo.webp") center/contain no-repeat;
  z-index:-1;
}
#bagSlots {
  left:8%;
  top:38%;
  gap:8px;
}
#bagSlots>div,#bagSlots>button {
  box-shadow:inset 0 0 0 2px #080d1255;
  border-radius:0;
}
#bagSlots button:hover,#bagSlots button:focus-visible {
  background:#354134dd;
  border:1px solid #d3bb81;
}
#bagSlots button {
  font-size:clamp(10px,1.15vw,15px);
}
#bagCloseup .bag-art:before {
  background-image:url("sprites/rugzak-open-camo.webp");
  opacity:.65;
}
#bagSlots {
  inset:0;
  width:100%;
  height:100%;
  aspect-ratio:auto;
  display:block;
}
#bagSlots>div,#bagSlots>button {
  position:absolute;
  height:auto;
  aspect-ratio:1;
  display:flex;
  align-items:center;
  justify-content:center;
  flex-direction:column;
  background:#142124b0;
  border:1px solid #938c6877;
}
#bagSlots>div,#bagSlots>button {
  width:16%;
  font-size:clamp(9px,1vw,13px);
}
#bagSlots>:nth-child(1) {
  left:24%;
  top:36%;
}
#bagSlots>:nth-child(2) {
  left:42%;
  top:36%;
}
#bagSlots>:nth-child(3) {
  left:60%;
  top:36%;
}
#bagSlots>:nth-child(4) {
  left:24%;
  top:50%;
}
#bagSlots>:nth-child(5) {
  left:42%;
  top:50%;
}
#bagSlots>:nth-child(6) {
  left:60%;
  top:50%;
}
#bagSlots>:nth-child(7) {
  left:24%;
  top:64%;
}
#bagSlots>:nth-child(8) {
  left:42%;
  top:64%;
}
#bagSlots>:nth-child(9) {
  left:60%;
  top:64%;
}
#bagSlots>:nth-child(10) {
  left:24%;
  top:78%;
}
#bagSlots>:nth-child(11) {
  left:42%;
  top:78%;
}
#bagSlots>:nth-child(12) {
  left:60%;
  top:78%;
}
`;document.head.append(style);
const toggle=document.createElement('button');toggle.id='bagToggle';toggle.type='button';toggle.title='Rugzak (I)';toggle.setAttribute('aria-keyshortcuts','i');toggle.setAttribute('aria-label','Open rugzak');toggle.textContent='';(document.querySelector('.scene')||document.body).append(toggle);toggle.onclick=open;
const ticketIcon='<svg viewBox="0 0 80 60" shape-rendering="crispEdges" aria-hidden="true"><path fill="#b99758" d="M3 7h74v46H3z"/><path fill="#ead29a" d="M7 11h66v38H7z"/><path stroke="#7b5731" stroke-width="3" stroke-dasharray="3 3" d="M54 12v36"/><path fill="#805b36" d="M13 19h31v5H13zm0 12h22v4H13zm47-12h7v23h-7z"/></svg>';
function items(){const a=[];if(game.favors?.has('reward:mais-cd')||window.gameAudio?.maisUnlocked()){const en=window.gameI18n?.language==='en';a.push({id:'mais-cd',label:en?'Mais CD':'Mais-cd',description:en?'Mais — Blind. Your reward for finishing the game. Play it in Winamp on the living-room computer.':'Mais — Blind. Je beloning voor het uitspelen. Beluister de cd via Winamp op de woonkamercomputer.',art:'<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="5" y="3" width="54" height="58" rx="2" fill="#333c32" stroke="#b9b69c" stroke-width="2"/><circle cx="32" cy="34" r="22" fill="#bfc5ba" stroke="#727f81" stroke-width="2"/><path d="M32 12L40 30L53 28M11 40L28 38L34 56" fill="none" stroke="#86a395" stroke-width="3"/><circle cx="32" cy="34" r="6" fill="#263328" stroke="#d5d3b9"/><rect x="7" y="4" width="50" height="12" fill="#1b291e"/><text x="32" y="13" text-anchor="middle" fill="#e5d983" font-family="monospace" font-size="10">MAIS</text></svg>'})}if(game.favors?.has('voorprogramma-demo')){const en=window.gameI18n?.language==='en';a.push({id:'voorprogramma-tape',label:en?'Tape · 前座':'Cassette · 前座',description:en?'The support act handed you this tape at the festival. It plays in the Winamp at home.':'Deze cassette kreeg je van het voorprogramma op het festival. Hij speelt in de Winamp thuis.',art:'<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="4" y="13" width="56" height="38" rx="3" fill="#2a2d36" stroke="#b9b69c" stroke-width="2"/><rect x="11" y="20" width="42" height="20" rx="2" fill="#d8cfae"/><circle cx="23" cy="30" r="6" fill="#3b3f4a" stroke="#9aa0a8"/><circle cx="41" cy="30" r="6" fill="#3b3f4a" stroke="#9aa0a8"/><path d="M29 30h6" stroke="#9aa0a8" stroke-width="2"/><rect x="18" y="43" width="28" height="4" fill="#7c6a4a"/></svg>'})}if(game.favors?.has('reward:koren-shirt')){const en=window.gameI18n?.language==='en';a.push({id:'koren-shirt',label:en?'Koren shirt':'Koren-shirt',description:en?'Bought at the merch stall and worn all the way home. It still smells like rain and diesel.':'Bij het kraampje gekocht en de hele terugweg gedragen. Het ruikt nog naar regen en diesel.',art:'<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M22 7h20l13 9-7 10-6-4v35H28V22l-6 4-7-10z" fill="#463a5e" stroke="#cbbd8e" stroke-width="2"/><path d="M26 7h12v6c0 4-12 4-12 0z" fill="#2c2540"/><path d="M32 34v10m-4-6h8" stroke="#e5d983" stroke-width="2"/><text x="32" y="52" text-anchor="middle" fill="#e5d983" font-family="monospace" font-size="8">KOREN</text></svg>'})}if(game.photo)a.push({id:'photo',label:'Foto',description:'Je gekozen herinnering. Dubbelklik om te bekijken; geen extra aanlegbonus.',art:'<img src="sprites/photo-'+({Familie:'family',Festival:'festival',Vriendin:'vriendin',Inline:'inline',Skate:'inline'}[game.photo.split(' ')[0]]||'family')+'.webp" alt="">'});for(const [id,label,color]of [['food','Festivaleten','#c79b5f'],['water','Water','#81aeb5']])if(game.festivalSupplies[id])a.push({id,label,description:label+' is al geregeld voor het festival. Dit is je bestaande voorraadstatus; bekijken geeft geen extra effect.',art:'<svg viewBox="0 0 64 64" shape-rendering="crispEdges"><path fill="'+color+'" d="'+(id==='water'?'M26 5h12v8h4v8h4v36H18V21h4v-8h4z':'M8 27h48v27H8zM14 17h36v10H14z')+'"/><path fill="#e0d1a4" d="M22 29h20v15H22z"/></svg>'});if(game.journey?.ticket1||game.journey?.ticket2||[...game.favors].some(x=>x.startsWith('machine-ticket:')))a.push({id:'ticket',label:'Treinkaartje',description:'Sleep naar de conducteur of treindeur. Alleen geldig voor je bestaande traject.',art:ticketIcon});return a;}
function notice(t){let n=document.getElementById('bagNotice');if(!n){n=document.createElement('p');n.id='bagNotice';n.setAttribute('role','status');document.body.append(n)}n.textContent=t;clearTimeout(notice.timer);notice.timer=setTimeout(()=>n.remove(),3500)}
function close(){if(!root)return;root.remove();root=null;document.body.classList.remove('bag-open');focus?.focus?.()}
function open(){if(root||drag||document.querySelector('#moneyCloseup,#photoCloseup,#pcCloseup,#objectCloseup,#departureBoardCloseup,#homeComputerCloseup'))return;focus=document.activeElement;root=document.createElement('section');root.id='bagCloseup';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Rugzak');root.innerHTML='<div class="bag-art"><div id="bagSlots"></div></div><button class="bag-back">← Terug</button><footer id="bagReadout"><p>Rugzak</p><p id="bagHint" aria-live="polite"></p></footer>';document.body.append(root);document.body.classList.add('bag-open');root.querySelector('.bag-back').onclick=close;const list=items();root.querySelector('#bagHint').textContent=list.length?'Klik om te bekijken. Sleep een voorwerp naar een doel in de wereld.':'Je rugzak is nog leeg.';for(let i=0;i<12;i++){const item=list[i],cell=document.createElement(item?'button':'div');if(item){cell.type='button';cell.dataset.bagItem=item.id;cell.setAttribute('aria-label',item.label);cell.innerHTML=item.art+'<span>'+item.label+'</span>';cell.onclick=()=>{if(root)root.querySelector('#bagHint').textContent=item.description};cell.ondblclick=()=>{if(item.id!=='ticket'){close();use(item.id,null)}};cell.onpointerdown=e=>start(e,item);cell.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(item.id==='photo'){close();use(item.id,null)}else root.querySelector('#bagHint').textContent=item.description}}}root.querySelector('#bagSlots').append(cell)}root.querySelector('.bag-back').focus()}
function start(e,item){if(e.button!==0)return;drag={item,x:e.clientX,y:e.clientY,moved:false};document.addEventListener('pointermove',move,true);document.addEventListener('pointerup',end,true);document.addEventListener('pointercancel',cancel,true)}
function move(e){if(!drag)return;if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;if(!drag.moved){drag.moved=true;close();document.body.classList.add('bag-dragging');ghost=document.createElement('div');ghost.id='bagGhost';ghost.innerHTML=drag.item.art;document.body.append(ghost)}e.preventDefault();ghost.style.left=(e.clientX-37)+'px';ghost.style.top=(e.clientY-37)+'px'}
function clean(){document.removeEventListener('pointermove',move,true);document.removeEventListener('pointerup',end,true);document.removeEventListener('pointercancel',cancel,true);ghost?.remove();ghost=null;document.body.classList.remove('bag-dragging');drag=null}
function cancel(){clean()}
function end(e){if(!drag)return;const d=drag,target=document.elementFromPoint(e.clientX,e.clientY);clean();if(!d.moved)return;e.preventDefault();e.stopImmediatePropagation();use(d.item.id,target)}
function use(id,target){if(!items().some(i=>i.id===id)){notice('Dat voorwerp heb je niet meer bij je.');return false}if(id==='photo'){close();window.photoCloseup?.open({selected:game.photo,readonly:true});return true}if(['water','food'].includes(id)){notice(items().find(i=>i.id===id).description);return true}const conductor=target?.closest('#trainDialogueperson'),door=target?.closest('[data-world-target="train-door"],[data-world-target="door"],#trainDialoguedoor');if(id==='ticket'&&conductor&&!conductor.hidden){conductor.click();const choice=[...document.querySelectorAll('#conductorCloud button')].find(b=>/kaartje.*zien|Controle afronden en aankomen/i.test(b.dataset.originalLabel||b.textContent));if(choice){choice.click();return true}}
if(id==='ticket'&&door){const b=buttons.find(b=>/^Stap in met geldig kaartje/.test(b.label))||(window.worldClick?.context()==='cityStation'&&game.favors.has('machine-ticket:'+game.city)?buttons.find(b=>/^Trein (naar|terug naar)/.test(b.label)):null);if(b){runStarted=true;b.action();render();persistGame();return true}}
notice(id==='photo'?'Die foto houd je liever zelf.':'Hier kun je dat kaartje nu niet gebruiken.');return false}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(root||drag)){e.preventDefault();e.stopImmediatePropagation();clean();close()}else if(e.key.toLowerCase()==='i'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){e.preventDefault();e.stopImmediatePropagation();root?close():open()}else if(root&&e.key==='Tab'){const a=[...root.querySelectorAll('button')],i=a.indexOf(document.activeElement);e.preventDefault();a[(i+(e.shiftKey?-1:1)+a.length)%a.length]?.focus()}},true);
window.bagCloseup={open,close,items,use};
})();
