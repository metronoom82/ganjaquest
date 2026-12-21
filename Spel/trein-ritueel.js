/* Train ritual close-up. Presentation only: deliberately no game/save mutations. */
(()=>{'use strict';
const scene=document.querySelector('.scene'),art=document.getElementById('sceneArt');if(!scene||!art)return;
let root=null,frame=null,previousFocus=null,closing=false,locked=[];
const en=()=>window.gameI18n?.language==='en';
const t=(nl)=>window.gameI18n&&window.gameI18n.language!=='nl'?window.gameI18n.translate(nl):nl;
const css=document.createElement('style');css.textContent=`
#trainRitualTarget{position:absolute;z-index:4;border:0;background:transparent;cursor:pointer;color:#eee1bf}
#trainRitualTarget:focus-visible{outline:1px dotted #e6c782}#trainRitualTarget span{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);padding:4px 8px;background:#182019ed;white-space:nowrap;opacity:0;font:14px Georgia}#trainRitualTarget:hover span,#trainRitualTarget:focus-visible span{opacity:1}
#trainRitualTarget[hidden]{display:none!important}
#trainRitualCloseup{position:fixed;inset:0;z-index:18000;background:#10160f;isolation:isolate;opacity:1;transition:opacity 280ms ease-out}
#trainRitualCloseup.leaving{opacity:0;pointer-events:none}
@media(prefers-reduced-motion:reduce){#trainRitualCloseup{transition:none}}
#trainRitualCloseup iframe{border:0;width:100%;height:100%;display:block}
#trainRitualBack{position:absolute;top:12px;left:12px;z-index:2;padding:9px 13px;border:1px solid #827a54;background:#172016e8;color:#eee1bf;font:15px Georgia;cursor:pointer}
`;document.head.append(css);
const target=document.createElement('button');target.id='trainRitualTarget';target.type='button';target.hidden=true;target.innerHTML='<span></span>';scene.append(target);target.addEventListener('pointerdown',e=>e.stopPropagation());target.onclick=e=>{e.preventDefault();e.stopPropagation();open()};
function atTrain(){return game.screen==='journey'&&game.journey?.stage==='carriage'}
function ready(){const panel=document.querySelector('#wieltjePanel');return atTrain()&&window.ritualLocations.canOpen('train-permitted',{game,permittedCarriage:true,dialogueOpen:document.body.classList.contains('wieltje-dialogue')&&panel?.dataset.contentKind!=='choices',modalOpen:!!root})}
function settings(){const mix=window.gameAudio?.status()?.settings;return{muted:!!game.muted,volume:(mix?.master??.75)*(mix?.sfx??.65),language:window.gameI18n?.language||'nl'}}
function close(force=false){if(!root||closing)return;let stage;try{stage=frame.contentDocument.querySelector('main')?.dataset.mechanicStage}catch{}if(force!==true&&stage&&stage!=='paper'&&stage!=='done'&&!window.confirm(t('Deze onvoltooide roll afbreken en terug naar de eigen coupé?')))return;closing=true;const leaving=root,leavingFrame=frame;const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:280;try{leavingFrame.contentWindow.ritualIntegration?.fadeOut(duration/1000)}catch{}leaving.inert=true;leaving.classList.add('leaving');function finish(){try{leavingFrame.contentWindow.ritualIntegration?.stop()}catch{}leaving.remove();for(const [el,value]of locked)el.inert=value;locked=[];root=null;frame=null;closing=false;document.body.classList.remove('train-ritual-open');target.hidden=!atTrain();if(atTrain())previousFocus?.focus?.()}if(duration)setTimeout(finish,duration+20);else finish()}
function open(){if(root||!ready()||document.querySelector('#photoCloseup,#homeComputerCloseup,#moneyCloseup,#homeFlyerCloseup,#bagCloseup'))return false;
previousFocus=document.activeElement;window.gameAudio?.stopVoice?.();root=document.createElement('section');root.id='trainRitualCloseup';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label',t('Het ritueel'));root.addEventListener('keydown',e=>e.stopPropagation());root.addEventListener('click',e=>e.stopPropagation());
frame=document.createElement('iframe');frame.title=t('Het ritueel — rollen, aansteken en rust');frame.src='Ritueel-spriteproef.html?ingame=1&mechanics=1&location=train-permitted';frame.allow='autoplay';
const back=document.createElement('button');back.id='trainRitualBack';back.textContent=t('← Terug naar eigen coupé');back.onclick=close;root.append(frame,back);for(const el of document.querySelectorAll('body>main,#tools')){locked.push([el,el.inert]);el.inert=true}document.body.append(root);document.body.classList.add('train-ritual-open');
frame.onload=()=>{if(!frame)return;try{const doc=frame.contentDocument;doc.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}} ,true);frame.contentWindow.focus()}catch{}};return true}
function tick(){requestAnimationFrame(tick);if(document.hidden)return;const label=t('Deur naar de rookcoupé');target.setAttribute('aria-label',label);target.querySelector('span').textContent=label;target.hidden=!ready()||!!root;if(root){if(!atTrain())close(true);else{const b=root.querySelector('button');b.textContent=t('← Terug naar eigen coupé')}}if(!art.naturalWidth)return;const w=scene.clientWidth,h=scene.clientHeight,z=getComputedStyle(art).objectFit==='contain'?Math.min(w/art.naturalWidth,h/art.naturalHeight):Math.max(w/art.naturalWidth,h/art.naturalHeight),iw=art.naturalWidth*z,ih=art.naturalHeight*z;Object.assign(target.style,{left:((w-iw)/2+iw*.455)+'px',top:((h-ih)/2+ih*.48)+'px',width:(iw*.09)+'px',height:Math.max(34,ih*.15)+'px'})}
document.addEventListener('keydown',e=>{if(!root)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}else if(e.key==='Tab'&&e.target===root.querySelector('button')){e.preventDefault();frame.focus()}else if(!root.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();root.querySelector('button').focus()}},true);
window.trainRitual={open,close,settings};requestAnimationFrame(tick);
})();
