/* Visible world text only. Never edits rolls, labels in game state, saves or protected object UIs. */
(()=>{'use strict';
const selectors='#trialBriefing,#storyText,#wieltjeBubble,#wieltjePanel,#worldActionCloud,#parkActionCloud,#conductorCloud,#eventActionCloud,#classicChoices,#classicLog,#menuStory';
const protectedUI='#tools,#bagCloseup,#homeComputerCloseup,#pcCloseup,#objectCloseup,#departureBoardCloseup,#moneyCloseup';
function clean(text){return String(text)
.replace(/\bd20\s+\d+\s*\+\s*\d+\s*\+\s*\d+\s*=\s*\d+\s*\/\s*DC\s*\d+\s*:\s*(gelukt|mislukt)\.?/gi,(_,result)=>result.toLowerCase()==='gelukt'?'Dat lukt.':'Dat lukt deze keer niet.')
.replace(/\(DC\s*\d+\s*,\s*(€[^)]+)\)/gi,'($1)')
.replace(/\s*\(DC\s*\d+\)/gi,'')
.replace(/\s*[—–-]\s*leer\s+(?:Bescherming|Koel hoofd|Straatpraat|Inlinegevoel|Overstapinstinct|Scherpe blik|Probleemzien|Doorzetter)/gi,'')
.replace(/Je vragen leveren \+\d+ oefening Straatpraat op\./gi,'Je krijgt een duidelijker beeld.')
.replace(/\+\d+\s+oefening(?:en)?\s+(?:Straatpraat|Inlinegevoel|Overstapinstinct|Scherpe blik|Probleemzien|Koel hoofd|Doorzetter|Bescherming)\s*;?/gi,'')
.replace(/Geleerd:\s*[^.!?\n]+/gi,'Dat gaat je steeds beter af')
.replace(/\+\d+\s+aanleg(?:\s+[\wÀ-ÿ]+)?/gi,'')
.replace(/vertrouwen en oefening op/gi,'vertrouwen op')
.replace(/\s+([,;.])/g,'$1');}
function refresh(){if(typeof game!=='undefined'&&game.screen==='skills')return;for(const root of document.querySelectorAll(selectors)){if(root.closest(protectedUI))continue;for(const b of root.querySelectorAll('button'))if(!b.dataset.originalLabel)b.dataset.originalLabel=b.textContent;const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=walker.nextNode()){if(n.parentElement?.closest(protectedUI))continue;const text=clean(n.data);if(text!==n.data)n.data=text;}}}
let queued=false;const observer=new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;refresh()})});observer.observe(document.querySelector('main'),{childList:true,subtree:true,characterData:true});refresh();
const css=document.createElement('style');css.textContent=`#parkActionCloud,#conductorCloud,#eventActionCloud{border-radius:16px!important;background:#f4e9d1!important}#parkActionCloud:after,#conductorCloud:after,#eventActionCloud:after{content:'';position:absolute;left:var(--tail,50%);bottom:-12px;border-left:10px solid transparent;border-right:4px solid transparent;border-top:12px solid #f4e9d1}#parkActionCloud b,#conductorCloud b,#eventActionCloud b{display:block;margin-bottom:6px}#parkActionCloud button,#conductorCloud button,#eventActionCloud button{border:0!important;background:transparent}`;document.head.append(css);
// These are the player's answers: their tail follows the player, not the clicked NPC.
function followAnswers(){requestAnimationFrame(followAnswers);if(document.hidden)return;const scene=document.querySelector('.scene'),layer=document.getElementById('parkMotion');const live=window.__actorAnchors?.screen===game.screen?window.__actorAnchors.people.Jij:null;const x=live?.x??Number(layer?.dataset.playerX)*scene.clientWidth,head=live?.head??Number(layer?.dataset.playerHead);if(!Number.isFinite(x)||!Number.isFinite(head))return;for(const id of ['parkActionCloud','conductorCloud','eventActionCloud']){const el=document.getElementById(id);if(!el||el.hidden)continue;const left=Math.max(14,Math.min(scene.clientWidth-el.offsetWidth-14,x-el.offsetWidth/2));el.style.left=left+'px';el.style.top=Math.max(48,Math.min(scene.clientHeight-el.offsetHeight-16,head-el.offsetHeight-18))+'px';el.style.setProperty('--tail',Math.max(12,Math.min(el.offsetWidth-20,x-left))+'px');}}requestAnimationFrame(followAnswers);
window.worldPresentation={clean,refresh};
})();
