const { JSDOM, VirtualConsole } = require('jsdom');
const path=require('path');
const vc=new VirtualConsole();
vc.on('jsdomError',e=>{const m=e.message||'';if(/Not implemented/.test(m))return;console.log('### ERROR:',m);if(e.detail&&e.detail.stack)console.log(String(e.detail.stack).split('\n').slice(0,8).join('\n'));});
const file=path.resolve(__dirname,'../Spel/Ganjagame-klassiek.html');
function fakeCtx(){const n=()=>{};const b={measureText:()=>({width:10}),createLinearGradient:()=>({addColorStop:n}),createRadialGradient:()=>({addColorStop:n}),getImageData:()=>({data:[]}),createPattern:()=>({}),createImageData:()=>({data:[]})};return new Proxy(b,{get:(t,k)=>k in t?t[k]:n,set:(t,k,v)=>(t[k]=v,true)});}
(async()=>{
const dom=await JSDOM.fromFile(file,{runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,virtualConsole:vc,
 beforeParse(w){
  w.HTMLCanvasElement.prototype.getContext=function(){const c=fakeCtx();c.canvas=this;return c;};
  w.HTMLMediaElement.prototype.play=()=>Promise.resolve();w.HTMLMediaElement.prototype.pause=()=>{};w.HTMLMediaElement.prototype.load=()=>{};
  try{w.localStorage.clear();}catch(e){}
 }});
await new Promise(r=>setTimeout(r,3000));
// find all canvases and their contexts
const cs=[...dom.window.document.querySelectorAll('canvas')];
console.log('canvases:',cs.length, cs.map(c=>c.id||c.className||'(anon)').join(', '));
await new Promise(r=>setTimeout(r,3000));
process.exit(0);})();
