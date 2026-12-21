/* Presentation shell only: no new save fields or gameplay callbacks. */
(()=>{'use strict';
const main=document.querySelector('main'),scene=document.querySelector('.scene'),tools=document.getElementById('tools');
if(!main||!scene||!tools)return;
document.body.classList.add('ingame-shell');
const testing=!window.__DIALOGUE_PRODUCTION||/kijkdemo/i.test(location.pathname)||new URLSearchParams(location.search).has('test')||new URLSearchParams(location.search).has('playthrough');
document.body.classList.toggle('ingame-testing',testing);
// Keep the menu in the game's own coordinate space, including letterboxed windows.
main.append(tools);
for(const id of ['startWieltjeTrial','startDuitTrial']){const b=document.getElementById(id);if(b){(document.getElementById('sceneTestMenu')||tools).append(b);b.style.cssText='position:static;display:inline-block;margin:6px 4px';}}
const summary=tools.querySelector('summary');summary.textContent='☰';summary.title='Spelmenu (Escape)';summary.setAttribute('aria-label','Spelmenu');
const resume=document.createElement('button');resume.id='resumeGame';resume.type='button';resume.textContent='Verder spelen';tools.insertBefore(resume,tools.querySelector('.savebar'));resume.onclick=()=>{tools.open=false;summary.focus()};
const heading=document.createElement('h2');heading.id='pauseTitle';heading.textContent='Spelmenu';tools.insertBefore(heading,resume);
for(const label of ['Tekst herlezen','Laatste gebeurtenis']){const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.readerAction=label;b.onclick=()=>{const original=[...document.querySelectorAll('#classicPager button')].find(el=>(el.dataset.originalLabel||el.textContent)===label);if(original){tools.open=false;original.click()}};tools.querySelector('.savebar').append(b);}
// Remove the old crop toggle: illustration proportions remain untouched, with no crop.
for(const b of tools.querySelectorAll('.savebar button'))if(b.getAttribute('onclick')?.includes('objectFit'))b.remove();
const help=document.getElementById('controlHelp');if(help)help.textContent='Escape: spelmenu · I: rugzak · K: computer · M: geluid · Klik in het beeld om gesprekken te vervolgen.';
// A discoverable, user-initiated sound opt-in; never override an explicit mute.
const enableSound=document.createElement('button');enableSound.id='enableGameSound';enableSound.type='button';enableSound.textContent='♪ Geluid aan';enableSound.setAttribute('aria-label','Geluid aanzetten');scene.append(enableSound);enableSound.onclick=()=>{if(game.muted)toggleMute();};
function syncSoundPrompt(){enableSound.hidden=!game.muted;}
const beforeShellRender=render;render=function(...args){const result=beforeShellRender.apply(this,args);syncSoundPrompt();return result;};syncSoundPrompt();
let previousFocus=null;
function syncMenu(){const open=tools.open;for(const b of tools.querySelectorAll('[data-reader-action]'))b.disabled=document.body.classList.contains('wieltje-dialogue')||![...document.querySelectorAll('#classicPager button')].some(el=>(el.dataset.originalLabel||el.textContent)===b.dataset.readerAction);scene.inert=open;for(const id of ['dialogue','wieltjePanel','choiceMenuDock']){const e=document.getElementById(id);if(e)e.inert=open;}tools.setAttribute('aria-label','Spelmenu');summary.setAttribute('aria-expanded',String(open));document.body.classList.toggle('ingame-menu-open',open);if(open){previousFocus=document.activeElement;resume.focus()}else if(previousFocus?.isConnected){previousFocus.focus();previousFocus=null}}
tools.addEventListener('toggle',syncMenu);
const modalSelector='#bagCloseup,#moneyCloseup,#photoCloseup,#pcCloseup,#objectCloseup,#departureBoardCloseup,#homeComputerCloseup,#homeFlyerCloseup';
window.addEventListener('keydown',e=>{
 if(document.body.classList.contains('title-screen-open'))return;
 if(e.key==='Escape'){
  // The inner object's own Escape handler must get first refusal.
  if(!tools.open&&document.querySelector(modalSelector))return;
  if(!tools.open&&[...document.querySelectorAll('#worldActionCloud,#parkActionCloud,#conductorCloud,#eventActionCloud')].some(el=>!el.hidden&&el.getClientRects().length))return;
  e.preventDefault();e.stopImmediatePropagation();tools.open=!tools.open;return;
 }
 if(!tools.open)return;
 if(e.key==='Tab'){const focusable=[...tools.querySelectorAll('summary,button,input,select,a[href]')].filter(el=>!el.disabled&&el.getClientRects().length);const i=focusable.indexOf(document.activeElement);e.preventDefault();focusable[(i+(e.shiftKey?-1:1)+focusable.length)%focusable.length]?.focus();return;}
 const editing=/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
 if(!editing&&!['Enter',' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation()}
 else if(!e.target.closest?.('#tools')){e.preventDefault();e.stopImmediatePropagation()}
},true);
// Starting a new game is a real user gesture; unsupported/denied fullscreen is harmless.
main.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&/^\s*(?:\d+\.\s*)?Begin de nacht/.test(b.dataset.originalLabel||b.textContent)&&!document.fullscreenElement){document.documentElement.requestFullscreen?.().catch(()=>{});}},true);
const style=document.createElement('style');style.id='ingameShellStyle';style.textContent=`
html:has(body.ingame-shell),body.ingame-shell{overflow:hidden!important;background:#050608}
body.ingame-shell{display:grid;place-items:center;min-height:100dvh}
body.ingame-shell main{position:relative!important;flex:none!important;width:100vw!important;height:100dvh!important;min-height:0!important;overflow:hidden!important;isolation:isolate}
body.ingame-shell.speech-ui main>.scene{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;min-height:0!important}
body.ingame-shell #sceneArt{object-fit:cover!important}
body.ingame-shell .scene-label,body.ingame-shell #classicLog,body.ingame-shell .park-hint{display:none!important}
body.ingame-shell #enableGameSound{position:absolute;right:64px;top:12px;z-index:30;border:1px solid #ad95636b;border-radius:8px;padding:8px 12px;background:#10131ad9;color:#f3ead6;font:13px system-ui;cursor:pointer}
body.ingame-shell #enableGameSound[hidden]{display:none!important}
body.ingame-shell #bagToggle{top:auto!important;left:clamp(24px,3vw,48px)!important;bottom:clamp(24px,4vh,44px)!important;right:auto!important}
body.ingame-shell.speech-ui main>#dialogue,body.ingame-shell.speech-ui main>#wieltjePanel{position:absolute!important;left:50%!important;right:auto!important;top:auto!important;bottom:16px!important;transform:translateX(-50%)!important;width:min(660px,calc(100% - 40px))!important;height:auto!important;min-height:0!important;max-height:38%!important;flex:none!important;overflow:auto!important;padding:12px 18px!important;background:#10131aeb!important;border:1px solid #ad95636b!important;border-radius:12px!important;box-shadow:0 4px 24px #0006!important;z-index:18}
body.ingame-shell #dialogue #classicChoices{max-height:26vh;overflow:auto}
body.ingame-shell #worldClickStatus{display:none!important}
body.ingame-shell #storyTitle,body.ingame-shell #wieltjePanel>h2{display:none!important}
body.ingame-shell #wieltjePanel>p{display:none!important}
body.ingame-shell #wieltjePanel:has(>[data-trial=next])>p{display:block!important}
body.ingame-shell #wieltjePanel:not(:has(button)){display:none!important}
body.ingame-shell #wieltjePanel:has(>[data-trial=next]):not(:has(>p)){left:auto!important;right:18px!important;transform:none!important;width:auto!important;padding:3px 14px!important;background:#10131ac9!important}
body.ingame-shell #wieltjePanel [data-trial=next]{font-size:14px;min-height:32px}
body.ingame-shell #classicPager:not(:has([data-next])){display:none!important}
body.ingame-shell.world-click-ui #dialogue:not(:has(#classicPager [data-next])){display:none!important}
body.ingame-shell #tools{display:block!important;position:absolute!important;top:12px!important;right:12px!important;z-index:11000!important;font:14px/1.5 system-ui}
body.ingame-shell #tools>summary{border-radius:8px;padding:7px 12px;background:#10131aa6;list-style:none}
body.ingame-shell #tools>summary::after{content:''}
body.ingame-shell #tools:not([open])>:not(summary){display:none!important}
body.ingame-shell #tools[open]{top:50%!important;left:50%!important;right:auto!important;transform:translate(-50%,-50%);width:min(470px,calc(100% - 36px))!important;max-width:none;max-height:calc(100% - 36px)!important;overflow:auto;background:#11171bf7;border:1px solid #af996a;border-radius:14px;padding:22px;box-shadow:0 0 0 200vmax #030609b8}
body.ingame-shell #tools[open]>summary{position:absolute;right:10px;top:10px;font-size:14px}
body.ingame-shell #pauseTitle{font:24px Georgia;margin:0 0 18px;color:#ead9b6}
body.ingame-shell #resumeGame{width:100%;margin-bottom:14px;background:#394738;border:1px solid #aabc8e;color:#f3ead6;border-radius:6px;padding:11px;cursor:pointer}
body.ingame-shell #tools .savebar{display:grid;grid-template-columns:1fr 1fr;gap:8px}
body.ingame-shell #tools .savebar button{border-radius:6px;font-size:13px}
body.ingame-shell:not(.ingame-testing) #sceneTestMenu,body.ingame-shell:not(.ingame-testing) #testModeFlag,body.ingame-shell:not(.ingame-testing) #startWieltjeTrial,body.ingame-shell:not(.ingame-testing) #startDuitTrial{display:none!important}
@media(max-height:500px){body.ingame-shell.speech-ui main>#dialogue,body.ingame-shell.speech-ui main>#wieltjePanel{bottom:8px!important;padding:7px 12px!important;max-height:44%!important}}
/* Keep the established narrow portrait layout until the separate mobile pass. */
@media(max-width:600px) and (orientation:portrait){
body.ingame-shell main{width:100vw!important;height:100dvh!important}
body.ingame-shell.speech-ui main>.scene{inset:0 0 175px!important;height:calc(100% - 175px)!important}
body.ingame-shell.speech-ui main>#dialogue,body.ingame-shell.speech-ui main>#wieltjePanel{left:0!important;right:0!important;bottom:0!important;transform:none!important;width:100%!important;height:175px!important;max-height:175px!important;border-radius:0!important}
body.ingame-shell #wieltjePanel:has(>[data-trial=next]):not(:has(>p)){left:0!important;right:0!important;transform:none!important;width:100%!important}
}
`;document.head.append(style);
// Other modules append styles asynchronously: this sheet has explicit scoped precedence.
window.ingameShell={menu:open=>{tools.open=!!open},testing};
})();
