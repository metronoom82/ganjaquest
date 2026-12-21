/* Presentation only: speech in balloons, information on a scene card, choices below. */
(()=>{'use strict';
const main=document.querySelector('main'),scene=document.querySelector('.scene'),info=document.getElementById('menuStory');if(!main||!scene||!info)return;
const card=document.createElement('aside');card.id='briefingCard';card.hidden=true;
const label=document.createElement('h2');label.id='briefingLabel';const trial=document.createElement('div');trial.id='trialBriefing';card.append(label,info,trial);scene.append(card);
const dock=document.createElement('section');dock.id='choiceMenuDock';dock.hidden=true;dock.setAttribute('aria-label','Keuzemenu');const heading=document.createElement('h2');heading.textContent='Maak een keuze';dock.append(heading);main.append(dock);
const css=document.createElement('style');css.textContent=`
#briefingCard{position:absolute;z-index:14;left:50%;top:clamp(65px,10%,105px);transform:translateX(-50%);width:min(650px,calc(100% - 40px));max-height:calc(100% - 95px);overflow:auto;box-sizing:border-box;padding:19px 25px 21px;color:#f0e5ca;background:#14211aF2;border:2px solid #8e9463;box-shadow:inset 0 0 0 3px #23372a,0 8px 25px #0008;border-radius:2px;pointer-events:none}
#briefingCard[hidden],#choiceMenuDock[hidden]{display:none!important}
#briefingLabel{font:bold 11px/1.4 'Courier New',monospace;color:#d1cc91;letter-spacing:.13em;margin:0 0 13px;padding-bottom:9px;border-bottom:1px solid #7d845555}
body.speech-ui #briefingCard #menuStory{display:block;overflow:visible;color:inherit;max-height:none;font-size:17px;line-height:1.55}
body.speech-ui #briefingCard #menuStory[hidden]{display:none!important}
body.speech-ui #briefingCard #storyText,#trialBriefing{font:17px/1.55 Georgia,serif;color:inherit;max-height:none}
#briefingCard p{margin:0 0 11px}#briefingCard p:last-child{margin-bottom:0}
body.wieltje-dialogue #briefingCard #menuStory{display:none!important}
#choiceMenuDock{flex:0 0 auto;max-height:35dvh;overflow:auto;background:#10191a;border-top:2px solid #8c8e60;padding:12px max(20px,calc((100vw - 1060px)/2));box-sizing:border-box;color:#f0e2c3;z-index:20}
#choiceMenuDock>h2{font:11px/1.4 system-ui;text-transform:uppercase;letter-spacing:.12em;color:#c5c997;margin:0 0 8px}
#choiceMenuDock #worldActionCloud,#choiceMenuDock #parkActionCloud,#choiceMenuDock #conductorCloud,#choiceMenuDock #eventActionCloud{position:static!important;left:auto!important;top:auto!important;transform:none!important;width:100%!important;max-width:none!important;max-height:none!important;padding:0!important;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;color:#f0e2c3!important}
#choiceMenuDock aside:after{display:none!important}#choiceMenuDock aside>b{display:none!important}
#choiceMenuDock button{color:#f0dfb2!important;background:#233429!important;border:1px solid #677354!important;border-radius:2px!important;padding:10px 15px!important;font:17px/1.4 Georgia,serif!important;text-align:left!important;margin:3px 7px 3px 0!important;min-height:42px}
#choiceMenuDock button:hover,#choiceMenuDock button:focus-visible{background:#3a4a30!important;color:#fff4cf!important}
body.has-docked-choices #dialogue,body.has-docked-choices #wieltjePanel{display:none!important}
#wieltjePanel .trial-options{display:flex!important;flex-direction:column;gap:4px;max-height:none!important}
#wieltjePanel .trial-options button,#classicChoices button{padding:9px 12px!important;border-left:2px solid #7b8a5e!important;background:#1d2c2266!important;text-decoration:none!important}
body.speech-ui #storyTitle{font:11px/1.4 system-ui;letter-spacing:.1em;text-transform:uppercase;color:#c9c88c}
@media(max-height:550px){#briefingCard{top:48px;max-height:calc(100% - 56px);padding:10px 18px;width:min(650px,calc(100% - 28px))}#briefingLabel{margin-bottom:6px;padding-bottom:5px}#trialBriefing,body.speech-ui #briefingCard #storyText{font-size:14px;line-height:1.4}#choiceMenuDock{max-height:35dvh;padding:6px 16px}#choiceMenuDock button{font-size:15px!important;min-height:34px;padding:6px 10px!important}}

/* Skatepark interface proef: alleen presentatie, geen acties of hitboxmaten wijzigen. */
body.interface-skate #briefingCard{width:min(430px,calc(100% - 32px));padding:12px 16px;top:58px;border-width:1px;box-shadow:0 3px 12px #0004}
body.interface-skate #briefingLabel{font-size:10px;margin-bottom:7px;padding-bottom:5px}
body.interface-skate #trialBriefing,body.interface-skate.speech-ui #briefingCard #storyText{font-size:15px;line-height:1.45}
body.interface-skate #briefingCard p{margin-bottom:7px}

body.interface-skate.ingame-shell.speech-ui main>#wieltjePanel[data-content-kind="choices"]{left:50%!important;right:auto!important;bottom:16px!important;transform:translateX(-50%)!important;width:min(360px,calc(100% - 32px))!important;height:auto!important;max-height:32dvh!important;padding:7px 10px!important;border:1px solid #8e946355!important;border-radius:4px!important;background:#142019f5!important;box-shadow:0 5px 18px #0004!important}

body.interface-skate #wieltjePanel,body.interface-skate #choiceMenuDock{background:linear-gradient(180deg,#19251f,#111b17);border-top:1px solid #8e9463;box-shadow:0 -6px 22px #0003}
body.interface-skate #wieltjePanel[data-content-kind="choices"]{flex:0 1 auto;max-height:34dvh;padding-top:14px;padding-bottom:14px}
body.interface-skate #wieltjePanel h2,body.interface-skate #choiceMenuDock>h2{font:10px/1.4 system-ui;letter-spacing:.16em;color:#bcc39b;margin-bottom:9px}
body.interface-skate #wieltjePanel .trial-options{gap:0}
body.interface-skate #wieltjePanel .trial-options button,body.interface-skate #choiceMenuDock button{position:relative;border:0!important;border-left:2px solid transparent!important;border-radius:0!important;background:transparent!important;color:#eee6d0!important;padding:6px 10px!important;margin:0!important;min-height:32px;font:15px/1.35 Georgia,serif!important;text-decoration:none!important;transition:background .12s,color .12s}
body.interface-skate #wieltjePanel .trial-options button:hover,body.interface-skate #choiceMenuDock button:hover{background:#c6cda010!important;border-left-color:#bbc58a!important;color:#fff6df!important}
body.interface-skate #wieltjePanel button:focus-visible,body.interface-skate #choiceMenuDock button:focus-visible{outline:2px solid #c4cc94!important;outline-offset:-2px}
body.interface-skate .park-action-target,body.interface-skate .park-action-target:hover{background:transparent!important;border:0!important;outline:none;box-shadow:none!important}
body.interface-skate .park-action-target:focus-visible{outline:2px solid #d9d6a2!important;outline-offset:3px}
body.interface-skate .park-action-target small{border:0;background:#17231ff0;color:#eee6d0;padding:5px 9px;border-radius:3px;font:12px/1.4 system-ui;box-shadow:0 2px 8px #0004}
body.interface-skate #wieltjeBubble{border:1px solid #817452;border-radius:10px;box-shadow:0 4px 14px #0004}
body.interface-skate #wieltjePanel[data-content-kind="speech"]{flex:0 0 50px;padding-top:4px;padding-bottom:4px;background:transparent;border-top:0;box-shadow:none}
body.interface-skate #wieltjePanel[data-content-kind="speech"] h2{display:none}
body.interface-skate #wieltjePanel[data-content-kind="speech"] button{margin-left:auto;font:13px/1.4 Georgia,serif;color:#e3ddc6;background:#17231fe8;padding:7px 13px;border:1px solid #8e946355;border-radius:3px;text-decoration:none}
@media(max-height:550px){body.interface-skate #wieltjePanel .trial-options button,body.interface-skate #choiceMenuDock button{font-size:15px!important;min-height:34px;padding:6px 12px!important}}
@media(prefers-reduced-motion:reduce){body.interface-skate button{transition:none!important}}
/* Invisible scene hotspots across every location, not only the skatepark. */
body .park-action-target,body .park-action-target:hover{background:transparent!important;border:0!important;outline:none;box-shadow:none!important}
body .park-action-target:focus-visible{outline:2px solid #d9d6a2!important;outline-offset:3px}
body .park-action-target small{border:0;background:#17231ff0;color:#eee6d0;padding:5px 9px;border-radius:3px;font:12px/1.4 system-ui;box-shadow:0 2px 8px #0004}
/* Sound already has controls in the title settings and pause menu. */
body.ingame-shell #enableGameSound{display:none!important}
/* Keep navigation chrome out of spoken scenes; Escape still opens the menu. */
body:has(#wieltjePanel[data-content-kind="speech"]:not([hidden])) #tools:not([open])>summary,
body:has(#storyBubble:not([hidden])) #tools:not([open])>summary,
body:has(#wieltjePanel[data-content-kind="speech"]:not([hidden])) #enableGameSound,
body:has(#storyBubble:not([hidden])) #enableGameSound{display:none!important}
/* Reading advances through scene click or keyboard, not a visible web button. */
#wieltjePanel [data-trial="next"],#classicPager [data-next],#classicPager [data-response-next]{display:none!important}
body.ingame-shell.speech-ui main>#wieltjePanel:has([data-trial="next"]):not(:has(.trial-options)){display:none!important}
body.ingame-shell #classicPager{display:none!important}
body.ingame-shell.speech-ui main>#dialogue:has(#classicPager [data-next]){display:none!important}
`;document.head.append(css);
const ids=['worldActionCloud','parkActionCloud','conductorCloud','eventActionCloud'];
function sync(){
 const skate=game.screen==='skate'||(game.screen==='spot'&&game.currentSpot==='skatepark');
 if(document.body.classList.contains('interface-skate')!==skate)document.body.classList.toggle('interface-skate',skate);
 const panel=document.getElementById('wieltjePanel'),explicit=document.body.classList.contains('wieltje-dialogue');
 const information=explicit&&panel?.dataset.contentKind==='information';
 const paragraph=information?panel.querySelector(':scope > p'):null;
 if(paragraph){if(window.worldPresentation)paragraph.textContent=worldPresentation.clean(paragraph.textContent);trial.replaceChildren(paragraph);}else if(!information&&trial.firstChild)trial.replaceChildren();
 const visible=information||(!explicit&&!info.hidden&&!!info.textContent.trim());
 if(card.hidden===visible)card.hidden=!visible;
 const text=game.screen==='intro'?'Voor je begint':'Situatie & opdracht';
 if(label.dataset.source!==text){label.dataset.source=text;label.textContent=text;}
 let choices=false;
 for(const id of ids){const cloud=document.getElementById(id);if(!cloud)continue;if(cloud.parentNode!==dock)dock.append(cloud);if(!cloud.hidden&&cloud.childElementCount)choices=true;}
 if(dock.hidden===choices)dock.hidden=!choices;document.body.classList.toggle('has-docked-choices',choices);
}
let last=0;function frame(t){requestAnimationFrame(frame);if(document.hidden||t-last<60)return;last=t;sync()}requestAnimationFrame(frame);
const observer=new MutationObserver(()=>sync());observer.observe(main,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','data-content-kind']});
window.adventurePanels={refresh:sync};sync();
})();
