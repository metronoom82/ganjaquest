/* Offline presentation localization. Canonical action labels and save values stay Dutch. */
(()=>{'use strict';
if(window.gameI18n)return;
let dict=window.gameEnglishDraft||{};const memory=new WeakMap(),attributes=new WeakMap(),unmatched=new Set(),samples=new Map();
let language='nl';
try{language=(['nl','en','ja','ar'].includes(JSON.parse(localStorage.getItem('ganjagame-menu-v1')||'{}').language)?JSON.parse(localStorage.getItem('ganjagame-menu-v1')||'{}').language:'nl')}catch{}
try{if(parent!==window&&parent.gameI18n)language=parent.gameI18n.language}catch{}
const machine=/Kaartjesautomaat-proef/.test(location.pathname)||window.frameElement?.dataset.game==='1';
const selector=machine||/Ritueel-spriteproef/.test(location.pathname)?'body':'#gameTitleScreen,#briefingCard,#choiceMenuDock,#classicPager,#storyBubble,#storyText,#storyTitle,#sceneTitle,#sceneSubtitle,#classicLog,#classicChoices,#wieltjeBubble,#wieltjePanel,#worldActionCloud,#worldClickStatus,#eventActionCloud,#parkActionCloud,#conductorCloud,#homeComputerCloseup,#homeComputerBoot,#pcCloseup,#moneyCloseup,#bagCloseup,#bagNotice,#photoCloseup,#homeFlyerCloseup,#departureBoardCloseup,#tools,#soundButton,.world-target,.train-dialogue-target,#testModeFlag,.event-target,.park-action-target,.park-hint,#sceneHint';
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
// One pass over the ORIGINAL Dutch text: translated text is never recursively translated.
// Boundaries stop a short UI word from matching inside an unrelated word.
let keys=Object.keys(dict).filter(k=>k.trim().length>=2&&k!==dict[k]).sort((a,b)=>b.length-a.length);
let chunks=new RegExp(keys.map(k=>(/^[\p{L}\p{N}]/u.test(k)?'(?<![\\p{L}\\p{N}])':'')+escape(k)+(/[\p{L}\p{N}]$/u.test(k)?'(?![\\p{L}\\p{N}])':'')).join('|'),'gu');
const DICTS={en:()=>window.gameEnglishDraft||{},ja:()=>window.gameJapaneseDraft||{},ar:()=>window.gameArabicDraft||{}};
// Vroeger gebruikte het Japans alleen regels tot 64 tekens en de eerste 500
// trefwoorden. Daardoor bleven 305 lange alinea's en ruim 2.000 regels ongebruikt.
function selectDictionary(){dict=language==='nl'?{}:(DICTS[language]||DICTS.en)();keys=Object.keys(dict).filter(k=>k.trim().length>=2&&k!==dict[k]).sort((a,b)=>b.length-a.length);chunks=new RegExp(keys.map(k=>(/^[\p{L}\p{N}]/u.test(k)?'(?<![\\p{L}\\p{N}])':'')+escape(k)+(/[\p{L}\p{N}]$/u.test(k)?'(?![\\p{L}\\p{N}])':'')).join('|'),'gu')}
selectDictionary();
// Arabisch leest rechts naar links: tekst en keuzeknoppen spiegelen mee.
if(typeof document!=='undefined'&&document.head){
 const rtl=document.createElement('style');rtl.id='rtlStyle';
 rtl.textContent='html[dir="rtl"] #storyText,html[dir="rtl"] #classicLog,html[dir="rtl"] #storyTitle,'+
  'html[dir="rtl"] #sceneTitle,html[dir="rtl"] #sceneSubtitle,html[dir="rtl"] #briefingCard,'+
  'html[dir="rtl"] .choice,html[dir="rtl"] .settings-card,html[dir="rtl"] #classicChoices button,'+
  'html[dir="rtl"] #classicPager p{text-align:right}';
 document.head.append(rtl);
}
let expanded=language==='ja'||language==='ar';
function scope(){return expanded?'body':selector}
function chunkOut(text){let m=0;const out=text.replace(chunks,key=>{m+=key.length;return dict[key]});return {out,matched:m};}
function translateCore(text, depth){
 const exact=Object.prototype.hasOwnProperty.call(dict,text)?dict[text]:null;
 if(exact!==null)return {out:exact,matched:text.length};
 if(language==='ja'){const f=window.gameJapaneseFormat?.(text);if(f!==null&&f!==undefined)return {out:f,matched:text.length};}
 if(language==='ar'){const f=window.gameArabicFormat?.(text);if(f!==null&&f!==undefined)return {out:f,matched:text.length};}
 const trimmed=text.trim();
 if(trimmed!==text&&Object.prototype.hasOwnProperty.call(dict,trimmed)){
  const i=text.indexOf(trimmed);
  return {out:text.slice(0,i)+dict[trimmed]+text.slice(i+trimmed.length),matched:trimmed.length};
 }
 const whole=chunkOut(text);
 if(whole.out!==text&&whole.matched/text.length>=0.6)return whole;
 // Opgebouwde UI-regels ("Week 1 · Sluisdam") zijn losse segmenten; als de hele regel
 // maar half matcht, vertaal dan segment voor segment.
 if(text.indexOf('·')!==-1&&depth<2){
  const parts=text.split('·');let changed=0;
  const conv=parts.map(part=>{const ws=/^\s*/.exec(part)[0],we=/\s*$/.exec(part)[0],core=part.trim();
   if(!core)return part;const r=translateCore(core,depth+1);if(r.out!==core)changed++;return ws+r.out+we;});
  if(changed>=Math.ceil(parts.length/2))return {out:conv.join('·'),matched:text.length};
 }
 if(whole.out!==text)return whole;
 // Keuzeregels krijgen een nummer voor het label ("1. Bescherm jezelf");
 // het woordenboek kent alleen het label zelf.
 const numbered=text.trim().match(/^(\d{1,2})\.\s+(.+)$/);
 if(numbered){const rest=numbered[2].trim();
  if(Object.prototype.hasOwnProperty.call(dict,rest))return {out:numbered[1]+'. '+dict[rest],matched:text.length};
  if(language==='ar'){const f=window.gameArabicFormat?.(numbered[1]+'. '+rest);if(f)return {out:f,matched:text.length};}}
 return {out:text,matched:0};
}
// Voor Japans en Arabisch is achtergebleven Latijnse tekst het signaal dat er nog
// Nederlands staat. Eigennamen tellen niet mee.
const NAMES=/^(Bikkel|Wieltje|Toeter|Lepel|Bandje|Duit|Mais|Graai|Stekker|Hakkie|Beukie|Vlinder|Stempel|Sluisdam|Rotgors|Zandhoek|Wisselburg|Ganja|Quest|Trick|run|DOS|rave|skate|Skate|inline|Inline|Rave|mais|rave)$/;
function latinLeft(s){return (String(s).match(/[A-Za-zÀ-ž]{3,}/g)||[]).filter(w=>!NAMES.test(w)).length;}
function translate(value){
 const original=String(value);if(language==='nl')return original;
 const text=original.replace(/\s+/g,' ');
 let r=translateCore(text,0);
 // Een lange lap die maar voor een klein deel matcht: probeer het per zin. Lukt dat,
 // dan is de lap als geheel vertaald; anders blijft hij Nederlands (beter dan mengtaal).
 // Een lange lap die maar half matcht, of waarin in het Japans/Arabisch nog
 // Latijnse woorden staan: probeer het per zin en houd het beste resultaat.
 const shouldSplit=text.length>60&&(r.out===text||r.matched/text.length<0.6||(language!=='en'&&latinLeft(r.out)>0));
 if(shouldSplit){
  const parts=text.split(/(?<=[.!?])\s+/);
  if(parts.length>1){
   const conv=parts.map(p=>translateCore(p,1).out);
   const done=conv.filter((p,i)=>p!==parts[i]).length;
   const cand=conv.join(' ');
   if(language==='en'){if(done>=Math.ceil(parts.length/2))return cand;}
   else if(latinLeft(cand)<latinLeft(r.out))r={out:cand,matched:text.length};
  }
 }
 if(text.length>60&&(r.out===text||r.matched/text.length<0.6))return text;
 if(r.out===text&&/[a-zA-ZÀ-ž]{3}/.test(text)&&unmatched.size<2000)unmatched.add(text);
 return r.out;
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
 observer?.disconnect();document.querySelectorAll(scope()).forEach(visit);document.documentElement.lang=language;document.documentElement.dir=language==='ar'?'rtl':'ltr';
 observer?.observe(document.body,{childList:true,subtree:true,characterData:true});
}
function setLanguage(value,{persist=true,notify=true}={}){
 language=['nl','en','ja','ar'].includes(value)?value:'nl';if(language==='ja')expanded=true;selectDictionary();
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
