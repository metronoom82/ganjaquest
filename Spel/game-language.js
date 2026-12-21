/* Offline presentation localization. Canonical action labels and save values stay Dutch. */
(()=>{'use strict';
if(window.gameI18n)return;
let dict=window.gameEnglishDraft||{};const memory=new WeakMap(),attributes=new WeakMap(),unmatched=new Set(),samples=new Map();
let language='nl';
try{language=(['nl','en','ja'].includes(JSON.parse(localStorage.getItem('ganjagame-menu-v1')||'{}').language)?JSON.parse(localStorage.getItem('ganjagame-menu-v1')||'{}').language:'nl')}catch{}
try{if(parent!==window&&parent.gameI18n)language=parent.gameI18n.language}catch{}
const machine=/Kaartjesautomaat-proef/.test(location.pathname)||window.frameElement?.dataset.game==='1';
const selector=machine||/Ritueel-spriteproef/.test(location.pathname)?'body':'#gameTitleScreen,#briefingCard,#choiceMenuDock,#classicPager,#storyBubble,#storyText,#storyTitle,#sceneTitle,#sceneSubtitle,#classicLog,#classicChoices,#wieltjeBubble,#wieltjePanel,#worldActionCloud,#worldClickStatus,#eventActionCloud,#parkActionCloud,#conductorCloud,#homeComputerCloseup,#homeComputerBoot,#pcCloseup,#moneyCloseup,#bagCloseup,#bagNotice,#photoCloseup,#homeFlyerCloseup,#departureBoardCloseup,#tools,#soundButton,.world-target,.train-dialogue-target,#testModeFlag,.event-target,.park-action-target,.park-hint,#sceneHint';
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
// One pass over the ORIGINAL Dutch text: translated text is never recursively translated.
// Boundaries stop a short UI word from matching inside an unrelated word.
let keys=Object.keys(dict).filter(k=>k.trim().length>=2&&k!==dict[k]).sort((a,b)=>b.length-a.length);
let chunks=new RegExp(keys.map(k=>(/^[\p{L}\p{N}]/u.test(k)?'(?<![\\p{L}\\p{N}])':'')+escape(k)+(/[\p{L}\p{N}]$/u.test(k)?'(?![\\p{L}\\p{N}])':'')).join('|'),'gu');
function selectDictionary(){dict=language==='ja'?(window.gameJapaneseDraft||{}):(window.gameEnglishDraft||{});keys=Object.keys(dict).filter(k=>k.trim().length>=2&&k!==dict[k]&&(language!=='ja'||k.length<=64)).sort((a,b)=>b.length-a.length);if(language==='ja')keys=keys.slice(0,500);chunks=new RegExp(keys.map(k=>(/^[\p{L}\p{N}]/u.test(k)?'(?<![\\p{L}\\p{N}])':'')+escape(k)+(/[\p{L}\p{N}]$/u.test(k)?'(?![\\p{L}\\p{N}])':'')).join('|'),'gu')}
selectDictionary();
let expanded=language==='ja';
function scope(){return expanded?'body':selector}
function translate(value){
 const original=String(value);if(language==='nl')return original;
 const text=original.replace(/\s+/g,' ');if(language==='ja'){const formatted=window.gameJapaneseFormat?.(text);if(formatted!==null&&formatted!==undefined)return formatted;}
 if(Object.prototype.hasOwnProperty.call(dict,text))return dict[text];
 const trimmed=text.trim();
 if(Object.prototype.hasOwnProperty.call(dict,trimmed))return text.slice(0,text.indexOf(trimmed))+dict[trimmed]+text.slice(text.indexOf(trimmed)+trimmed.length);
 let matched=0;
 const out=text.replace(chunks,key=>{matched+=key.length;return dict[key]});
 // Half vertaalde lappen lezen slechter dan gewoon Nederlands: als een lange alinea
 // maar voor een klein deel matcht, laat hem staan en meld hem als gat.
 if(text.length>60&&matched/text.length<0.6)return text;
 // Samengestelde regels ("Week 1 · Sluisdam") vallen buiten de hele-regel-trefwoorden;
 // vertaal dan segment voor segment zodat opgebouwde UI-teksten wel meelopen.
 if(out===text&&/·/.test(text)){const parts=text.split('·'),conv=parts.map(part=>{const t=part.trim();if(!t)return part;if(Object.prototype.hasOwnProperty.call(dict,t))return part.replace(t,()=>dict[t]);return part.replace(chunks,k=>dict[k])}),joined=conv.join('·');if(joined!==text)return joined;}
 // Keuzeregels krijgen een nummer voor het label ("1. Bescherm jezelf");
 // het woordenboek kent alleen het label zelf. Haal dat nummer eraf en probeer opnieuw.
 if(out===text){const numbered=text.trim().match(/^(\d{1,2})\.\s+(.+)$/);if(numbered){const rest=numbered[2].trim();if(Object.prototype.hasOwnProperty.call(dict,rest))return numbered[1]+'. '+dict[rest];}}
 if(out===text&&/[a-zA-ZÀ-ž]{3}/.test(text)&&unmatched.size<2000)unmatched.add(text);
 return out;
}
function visit(root){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];let node;
 while(node=walker.nextNode())nodes.push(node);
 for(const node of nodes){
  if(node.parentElement?.closest('script,style,input,textarea,[contenteditable],svg'))continue;
  const old=memory.get(node);let source=old&&node.nodeValue===old.output?old.source:node.nodeValue;
  // Apply the established world-text cleanup BEFORE translating, regardless of observer order.
  // Object/computer interfaces deliberately retain their actual stats and amounts.
  if(language!=='nl'&&window.worldPresentation&&!(typeof game!=='undefined'&&game.screen==='skills')&&!node.parentElement?.closest('#tools,#bagCloseup,#homeComputerCloseup,#pcCloseup,#objectCloseup,#departureBoardCloseup,#moneyCloseup'))source=worldPresentation.clean(source);
  const output=translate(source);
  if(language!=='nl'&&source.trim())samples.set(source,output);
  if(output!==node.nodeValue){
   const button=node.parentElement?.closest('button');
   if(button&&!button.dataset.originalLabel)button.dataset.originalLabel=button.dataset.worldAction||button.textContent;
   node.nodeValue=output;
  }
  memory.set(node,{source,output});
 }
 for(const el of [root,...root.querySelectorAll('[aria-label],[title],[alt],[placeholder]')]){
  let saved=attributes.get(el);if(!saved){saved={};attributes.set(el,saved)}
  for(const name of ['aria-label','title','alt','placeholder']){
   if(!el.hasAttribute(name))continue;
   const current=el.getAttribute(name),old=saved[name],source=old&&current===old.output?old.source:current,output=translate(source);
   if(current!==output)el.setAttribute(name,output);
   saved[name]={source,output};
  }
 }
}
let observer;
function refresh(){
 if(!document.body)return;
 observer?.disconnect();document.querySelectorAll(scope()).forEach(visit);document.documentElement.lang=language;
 observer?.observe(document.body,{childList:true,subtree:true,characterData:true});
}
function setLanguage(value,{persist=true,notify=true}={}){
 language=['nl','en','ja'].includes(value)?value:'nl';if(language==='ja')expanded=true;selectDictionary();
 if(persist)try{const p=JSON.parse(localStorage.getItem('ganjagame-menu-v1')||'{}');p.language=language;localStorage.setItem('ganjagame-menu-v1',JSON.stringify(p))}catch{}
 refresh();for(const frame of document.querySelectorAll('#objectCloseup iframe'))try{frame.contentWindow.gameI18n?.setLanguage(language,{persist:false,notify:false})}catch{}
 if(notify)window.dispatchEvent(new CustomEvent('game-language-change',{detail:{language}}));
}
// Native dialog return values remain untouched; only the displayed prompt is localized.
for(const name of ['alert','confirm','prompt']){const native=window[name].bind(window);window[name]=(message,...args)=>native(translate(message),...args)}
window.gameI18n={translate,setLanguage,refresh,get language(){return language},get samples(){return [...samples].map(([source,output])=>({source,output}))},get unmatched(){return [...unmatched]},status:'translation-in-review'};
// No listener on parent: that would retain removed machine iframe windows when unload is blocked.
function start(){observer=new MutationObserver(records=>{
 if(records.some(r=>{const el=r.target.nodeType===3?r.target.parentElement:r.target;return el?.closest?.(scope())||[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches?.(scope())||n.querySelector?.(scope())))}))refresh();
});refresh();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
