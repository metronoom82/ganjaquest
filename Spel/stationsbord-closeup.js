/* Information only. The transfer read button retains its existing one-minute cost. */
(()=>{'use strict';let root=null,focus=null,origin='';
const css=document.createElement('style');css.textContent=`
#departureBoardCloseup {
  position:fixed;
  inset:0;
  z-index:12500;
  background:#10191e;
  display:flex;
  align-items:center;
  justify-content:center;
  color:#e5dcb2;
}
#departureBoardCloseup .board-art {
  position:relative;
  width:min(100vw,calc((100dvh - 90px)*1376/768));
  aspect-ratio:1376/768;
  margin-bottom:90px;
  background:url("sprites/stationsbord-enkel.webp") center/100% 100% no-repeat;
  image-rendering:pixelated;
}
#departureBoardTitle {
  position:absolute;
  height:5.4%;
  display:flex;
  align-items:center;
  font:bold clamp(11px,1.6vw,23px) monospace;
  color:#ece1ba;
  background:#101728;
}
#departureBoardContent {
  position:absolute;
  overflow:auto;
  font:clamp(11px,1.45vw,21px)/1.5 monospace;
}
#departureBoardStation {
  font-size:.85em;
  color:#c4bd9d;
  margin:0 0 1em;
}
#departureBoardContent table {
  width:100%;
  border-collapse:collapse;
  text-align:left;
}
#departureBoardContent th {
  font-weight:normal;
  color:#bcb38c;
  font-size:.75em;
  padding:0 8px 12px;
}
#departureBoardContent td {
  background:linear-gradient(#171f30 48%,#090e18 49%,#252c3b 51%,#171f30 53%);
  padding:12px 8px;
  border-top:5px solid #0c1220;
  border-right:2px solid #0c1220;
  vertical-align:top;
}
#departureBoardContent td:first-child {
  font-size:.75em;
  width:20%;
}
#departureBoardContent td:last-child {
  width:18%;
}
#departureBoardContent .board-via {
  display:block;
  font-size:.7em;
  color:#bcb99d;
}
#departureBoardContent .board-note {
  font-size:.7em;
  color:#c0baa1;
  margin-top:1.5em;
}
#departureBoardCloseup .board-back {
  position:absolute;
  left:14px;
  top:14px;
  padding:10px 16px;
  background:#152029;
  color:#ecdfb8;
  border:1px solid #9c8d69;
}
#departureBoardFooter {
  position:absolute;
  bottom:0;
  left:0;
  right:0;
  min-height:90px;
  padding:10px 22px;
  background:#111a22;
  font:15px/1.5 Georgia;
}
#departureBoardFooter p {
  margin:0;
}
#departureBoardRead {
  margin-top:5px;
  padding:7px 12px;
  background:#283540;
  color:#eddfb8;
  border:1px solid #9c8d69;
}
body.board-open #tools {
  visibility:hidden;
}
.world-target[data-world-target="departure-board"].station-board-prop {
  padding:3px!important;
  border:3px solid #7a8581;
  background:#111d30;
  box-shadow:2px 3px 0 #071018;
  color:#ded5ad;
  font:bold clamp(8px,1vw,15px)/1.3 monospace;
  text-shadow:none;
  white-space:normal;
  overflow:visible;
}
.station-board-prop:before,.station-board-prop:after {
  content:"";
  position:absolute;
  bottom:100%;
  height:28px;
  width:3px;
  background:#7a8581;
  left:12%;
}
.station-board-prop:after {
  left:auto;
  right:12%;
}
.station-board-prop .mini-board-line {
  display:block;
  border-top:1px solid #71745a;
  padding:2px;
  font-size:.8em;
}
#departureBoardTitle,#departureBoardTitleRight {
  position:absolute;
  left:15%;
  top:16.3%;
  width:32%;
  height:6%;
  margin:0;
  display:flex;
  align-items:center;
  justify-content:center;
  background:transparent;
  color:#e9dfb5;
  font:bold clamp(9px,1.5vw,22px) Arial,sans-serif;
  white-space:nowrap;
}
#departureBoardTitleRight {
  left:61%;
}
#departureBoardContent,.board-content-right {
  position:absolute;
  left:5.8%;
  top:22%;
  width:42.2%;
  height:68.6%;
  background:#171e34;
  padding:0;
  overflow:hidden;
  font:clamp(6px,.86vw,13px)/1.15 Arial,sans-serif;
  color:#e1d7ac;
}
.board-content-right {
  left:52%;
}
#departureBoardStation {
  display:none;
}
#departureBoardCloseup table {
  width:100%;
  height:100%;
  border-collapse:collapse;
  table-layout:fixed;
  text-align:left;
}
#departureBoardCloseup thead {
  height:6%;
}
#departureBoardCloseup th {
  font-weight:normal;
  color:#d0c59c;
  padding:2px 3px;
  font-size:1em;
  white-space:nowrap;
}
#departureBoardCloseup td {
  padding:2px 3px;
  background:linear-gradient(#23283b 47%,#111728 48%,#0c111e 51%,#282d40 54%,#202639 56%);
  border-top:2px solid #0c1222;
  border-right:1px solid #76735c70;
  vertical-align:middle;
  font-weight:bold;
  font-size:1em;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
#departureBoardCloseup th:nth-child(1),#departureBoardCloseup td:nth-child(1) {
  font-size:1em;
}
#departureBoardCloseup .board-note {
  display:none;
}
.board-clock {
  position:absolute;
  height:3.8%;
  display:flex;
  align-items:center;
  justify-content:center;
  color:#292a27;
  font:bold clamp(9px,1.3vw,19px) monospace;
}
.board-clock.right {
  left:52.8%;
}
#departureBoardCloseup .board-art {
  background-image:url("sprites/stationsbord-enkel.webp");
}
#departureBoardTitleRight,.board-content-right,.board-clock.right {
  display:none;
}
#departureBoardContent {
  font-size:clamp(9px,1.15vw,17px);
}
#departureBoardContent {
  background:#192035;
}
#departureBoardCloseup th:nth-child(1),#departureBoardCloseup td:nth-child(1) {
  width:13%;
}
#departureBoardCloseup th:nth-child(2),#departureBoardCloseup td:nth-child(2) {
  width:24%;
}
#departureBoardCloseup th:nth-child(3),#departureBoardCloseup td:nth-child(3) {
  width:9%;
}
#departureBoardCloseup th:nth-child(4),#departureBoardCloseup td:nth-child(4) {
  width:15%;
}
#departureBoardCloseup th:nth-child(5),#departureBoardCloseup td:nth-child(5) {
  width:17%;
}
#departureBoardCloseup th:nth-child(6),#departureBoardCloseup td:nth-child(6) {
  width:22%;
}
#departureBoardCloseup th,#departureBoardCloseup td {
  vertical-align:middle!important;
  text-align:center!important;
  white-space:normal!important;
  text-overflow:clip!important;
  overflow:visible!important;
  padding:4px 6px!important;
}
#departureBoardCloseup .board-cell-label {
  display:flex;
  width:100%;
  min-height:2.2em;
  align-items:center;
  justify-content:center;
  text-align:center;
  white-space:normal;
  overflow-wrap:break-word;
  line-height:1.2;
}
#departureBoardCloseup th {
  height:2.4em;
}
#departureBoardContent {
  left:10%;
  right:10%;
  width:auto;
  top:24%;
  height:63%;
  margin:0;
  padding:0;
}
#departureBoardTitle {
  left:10%;
  right:10%;
  width:auto;
  top:16%;
  margin:0;
  text-align:center;
  justify-content:center;
}
.board-clock {
  left:12%;
  top:16.6%;
  width:12%;
}
`;document.head.append(css);
function location(){return game.screen==='journey'?game.journey?.stage:window.worldClick?.context()==='cityStation'?'cityStation':null}
function close(){if(!root)return;root.remove();root=null;document.body.classList.remove('board-open');focus?.focus?.()}
function rows(){const where=location(),j=game.journey;if(where==='cityStation')return [['Volgende',game.city==='Sluisdam'?'Rotgors':'Sluisdam','Stadsverbinding','—']];if(where==='station')return [['Eerste rit','Wisselburg','Overstappen voor Zandhoek','—'],['Aansluiting','Zandhoek','Via Wisselburg','—']];if(where==='transfer')return [[`${j.remaining} min`,j.boardRead?'Zandhoek':'Aansluiting',j.boardRead?'Festivalverbinding · vertrekperron':'Lees het bord om je vertrekperron te vinden.',j.boardRead?'5':'—']];if(where==='missed')return [['Volgende','Zandhoek','Volgende trein: 30 minuten later','—']];return [['Volgende','Zandhoek','Tweede traject · festival','—']]}
function draw(){const station=location()==='cityStation'?game.city:location()==='station'?'Sluisdam':'Wisselburg';root.querySelector('#departureBoardStation').textContent=station+' · reisinformatie';const bodies=root.querySelectorAll('tbody');for(let panel=0;panel<2;panel++){const tbody=bodies[panel];tbody.replaceChildren();const list=panel===0?rows():[];for(let i=0;i<9;i++){const tr=document.createElement('tr'),entry=list[i];if(!entry)tr.setAttribute('aria-hidden','true');let values=entry?[entry[0],entry[1],entry[3],location()==='cityStation'?'Stadsrit':'Trein',location()==='station'&&i===1?'Wisselburg':'—',entry[2]]:['','','','','',''];for(const text of values){const td=document.createElement('td');const label=document.createElement('span');label.className='board-cell-label';label.textContent=text||' ';td.append(label);if(text)td.title=text;tr.append(td)}tbody.append(tr)}}const action=buttons.find(b=>b.label.startsWith('Lees vertrekbord'));const read=root.querySelector('#departureBoardRead');read.hidden=!action;read.textContent=action?.label||'';read.onclick=()=>{if(origin!==location())return close();const b=buttons.find(b=>b.label.startsWith('Lees vertrekbord'));if(!b)return;runStarted=true;b.action();render();persistGame();if(root)draw()};root.querySelector('#departureBoardHint').textContent=location()==='transfer'&&!game.journey.boardRead?'Het vertrekbord lezen kost hier de bestaande 1 minuut.':'Alleen reisinformatie. Route kiezen en betalen doe je bij de automaat; instappen via de treindeur.'}
function open(){if(root||!['cityStation','station','boarding','transfer','missed'].includes(location()))return;origin=location();focus=document.activeElement;root=document.createElement('section');root.id='departureBoardCloseup';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Vertrek van de treinen');root.innerHTML='<div class="board-art"><h2 id="departureBoardTitle">Vertrek van de treinen</h2><div id="departureBoardContent"><p id="departureBoardStation"></p><table><thead><tr><th>tijd</th><th>naar</th><th>spoor</th><th>treinsoort</th><th>via</th><th>opmerkingen</th></tr></thead><tbody></tbody></table><p class="board-note">Alleen de verbindingen uit jouw reis worden getoond. — = niet vermeld.</p></div></div><button class="board-back">← Terug naar perron</button><footer id="departureBoardFooter"><p id="departureBoardHint" aria-live="polite"></p><button id="departureBoardRead" hidden></button></footer>';const art=root.querySelector('.board-art'),rightTitle=document.createElement('h2');rightTitle.id='departureBoardTitleRight';rightTitle.textContent='Vertrek van de treinen';art.append(rightTitle);const right=document.createElement('div');right.className='board-content-right';right.append(root.querySelector('table').cloneNode(true));art.append(right);for(const side of ['', ' right']){const clock=document.createElement('div');clock.className='board-clock'+side;clock.textContent='— —';clock.setAttribute('aria-label','Geen vaste kloktijd in deze reis');art.append(clock)}document.body.append(root);document.body.classList.add('board-open');root.querySelector('.board-back').onclick=close;draw();root.querySelector('.board-back').focus()}
// BEGIN PACKAGED BOARD LAYOUT
let savedLayout={"version":1,"scene":"stationsbord","canvas":{"width":1376,"height":768},"nodes":{"title":{"x":10,"y":16,"w":80,"h":6,"font":22,"text":"Vertrek van de treinen","align":"center"},"clock":{"x":12,"y":16.6,"w":12,"h":3.8,"font":19,"text":"— —","align":"center"},"table":{"x":10,"y":24,"w":80,"h":63,"font":16}},"columns":[{"label":"tijd","x":0,"y":0,"w":13,"h":100,"align":"center"},{"label":"naar","x":13,"y":0,"w":24,"h":100,"align":"center"},{"label":"spoor","x":37,"y":0,"w":9,"h":100,"align":"center"},{"label":"treinsoort","x":46,"y":0,"w":15,"h":100,"align":"center"},{"label":"via","x":61,"y":0,"w":17,"h":100,"align":"center"},{"label":"opmerkingen","x":78,"y":0,"w":22,"h":100,"align":"center"}],"texts":{"head:0":{"x":10.0,"y":24.0,"w":10.4,"h":5.04,"font":16,"align":"center"},"data:0":{"x":9.903967449168121,"y":27.491380597608753,"w":10.4,"h":6.4399999999999995,"font":16,"align":"center"},"head:1":{"x":20.4,"y":24.0,"w":19.2,"h":5.04,"font":16,"align":"center"},"data:1":{"x":20.400006594434455,"y":27.577417634414576,"w":19.2,"h":6.4399999999999995,"font":16,"align":"center"},"head:2":{"x":39.6,"y":24.0,"w":7.199999999999999,"h":5.04,"font":16,"align":"center"},"data:2":{"x":39.55197932829442,"y":27.663450732877603,"w":7.199999999999999,"h":6.4399999999999995,"font":16,"align":"center"},"head:3":{"x":46.800000000000004,"y":24.0,"w":12.0,"h":5.04,"font":16,"align":"center"},"data:3":{"x":46.65594238117291,"y":27.491380597608753,"w":12.0,"h":6.4399999999999995,"font":16,"align":"center"},"head:4":{"x":58.8,"y":24.0,"w":13.600000000000001,"h":5.04,"font":16,"align":"center"},"data:4":{"x":58.8,"y":27.319314400682703,"w":13.600000000000001,"h":6.4399999999999995,"font":16,"align":"center"},"head:5":{"x":72.4,"y":24.0,"w":17.6,"h":5.04,"font":16,"align":"center"},"data:5":{"x":72.4,"y":29.04,"w":17.6,"h":6.4399999999999995,"font":16,"align":"center"}}};
// END PACKAGED BOARD LAYOUT
function applyLayout(){if(!root||!savedLayout)return;const l=savedLayout,art=root.querySelector('.board-art'),scale=art.clientWidth/1376;for(const[key,selector]of [['title','#departureBoardTitle'],['clock','.board-clock:not(.right)'],['table','#departureBoardContent']]){const n=l.nodes[key],el=root.querySelector(selector);if(!n||!el)continue;for(const [prop,value]of Object.entries({left:n.x+'%',top:n.y+'%',width:n.w+'%',height:n.h+'%',right:'auto',margin:'0',padding:'0',fontSize:(n.font||16)*scale+'px'}))el.style.setProperty(prop.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),value,'important');if(n.align)el.style.setProperty('justify-content',{left:'flex-start',center:'center',right:'flex-end'}[n.align]||'center','important')}
const table=root.querySelector('#departureBoardContent table');table.style.cssText='display:block;position:relative;width:100%;height:100%';for(const el of table.querySelectorAll('thead,tbody,tr'))el.style.display='contents';for(let ci=0;ci<l.columns.length;ci++){const c=l.columns[ci],align=c.align||'center',cells=[table.querySelectorAll('th')[ci],...Array.from(table.querySelectorAll('tbody tr')).map(tr=>tr.children[ci])];cells.forEach((cell,i)=>{if(!cell)return;const top=c.y+(i===0?0:8+(i-1)*92/9)*c.h/100,h=(i===0?8:92/9)*c.h/100;for(const [p,v]of Object.entries({position:'absolute',display:'flex',left:c.x+'%',top:top+'%',width:c.w+'%',height:h+'%',alignItems:'center',justifyContent:{left:'flex-start',center:'center',right:'flex-end'}[align],textAlign:align,fontSize:(c.font||l.nodes.table.font||16)*scale+'px',boxSizing:'border-box',padding:'3px'}))cell.style.setProperty(p.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),v,'important');const label=cell.querySelector('.board-cell-label');if(label){label.style.justifyContent={left:'flex-start',center:'center',right:'flex-end'}[align];label.style.textAlign=align}})}}
const gridLayout=applyLayout;applyLayout=function(){gridLayout();if(!root||!savedLayout?.texts)return;const l=savedLayout,art=root.querySelector('.board-art'),aw=art.clientWidth,ah=art.clientHeight,t=l.nodes.table,table=root.querySelector('#departureBoardContent table');for(let i=0;i<6;i++){const c=l.columns[i];for(const kind of ['head','data']){const n=l.texts[kind+':'+i];if(!n)continue;const cells=kind==='head'?[table.querySelectorAll('th')[i]]:Array.from(table.querySelectorAll('tbody tr')).map(tr=>tr.children[i]);for(const cell of cells){let label=cell.querySelector('.board-cell-label');if(!label){label=document.createElement('span');label.className='board-cell-label';label.textContent=cell.textContent;cell.replaceChildren(label)}const baseX=t.x+c.x/100*t.w,baseY=t.y+(c.y+(kind==='head'?0:8)*c.h/100)/100*t.h;Object.assign(label.style,{position:'absolute',left:(n.x-baseX)/100*aw+'px',top:(n.y-baseY)/100*ah+'px',width:n.w/100*aw+'px',height:n.h/100*ah+'px',minHeight:'0',display:'flex',alignItems:'center',justifyContent:{left:'flex-start',center:'center',right:'flex-end'}[n.align||'center'],textAlign:n.align||'center',fontSize:(n.font||16)*aw/1376+'px',lineHeight:'1.2',padding:'3px',boxSizing:'border-box'});}}}};
const originalDraw=draw;draw=function(){originalDraw();applyLayout()};
function locationProtocolIsFile(){return window.location.protocol==='file:'}
const originalOpen=open;open=function(){originalOpen();if(!root||locationProtocolIsFile())return;fetch('overlay-layouts/stationsbord.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(l=>{if(l?.version===1&&l.scene==='stationsbord'&&l.columns?.length===6){savedLayout=l;applyLayout()}}).catch(()=>{})};
window.addEventListener('resize',()=>applyLayout());

document.addEventListener('keydown',e=>{if(!root)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}else if(e.key==='Tab'){const a=[...root.querySelectorAll('button:not([hidden])')],i=a.indexOf(document.activeElement);e.preventDefault();a[(i+(e.shiftKey?-1:1)+a.length)%a.length]?.focus()}},true);
const before=render;render=function(...args){const r=before(...args);if(root&&origin!==location())close();return r};window.departureBoard={open,close};
})();
