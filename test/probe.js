const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('[jsdomError] ' + (e.message || e)));
const file = process.env.GAME_HTML ? path.resolve(process.env.GAME_HTML) : path.resolve(__dirname, '../Spel/Ganjagame-klassiek.html');
function fakeCtx(){const n=()=>{};const b={measureText:()=>({width:10}),createLinearGradient:()=>({addColorStop:n}),createRadialGradient:()=>({addColorStop:n}),getImageData:()=>({data:[]}),createPattern:()=>({}),createImageData:()=>({data:[]})};return new Proxy(b,{get:(t,k)=>k in t?t[k]:n,set:(t,k,v)=>(t[k]=v,true)});}
(async () => {
  const dom = await JSDOM.fromFile(file, { runScripts:'dangerously', resources:'usable', pretendToBeVisual:true, virtualConsole:vc,
    beforeParse(window){
      window.HTMLCanvasElement.prototype.getContext=function(){const c=fakeCtx();c.canvas=this;return c;};
      window.HTMLMediaElement.prototype.play=()=>Promise.resolve();
      window.HTMLMediaElement.prototype.pause=()=>{};
      window.HTMLMediaElement.prototype.load=()=>{};
      window.addEventListener('error',e=>errors.push('[onerror] '+(e.message||e.error)+' @'+(e.filename||'').split('/').pop()+':'+e.lineno));
      window.addEventListener('unhandledrejection',e=>errors.push('[reject] '+(e.reason&&e.reason.message)));
      try{window.localStorage.clear();}catch(e){}
    }});
  await new Promise(r=>setTimeout(r,4000));
  const w=dom.window;
  const fresh = new JSDOM('').window;
  const added = Object.getOwnPropertyNames(w).filter(k=>!(k in fresh));
  console.log('errors:', errors.length);
  [...new Set(errors)].slice(0,25).forEach(e=>console.log('  ',e));
  console.log('\ncustom globals (', added.length, '):');
  console.log('  ', added.filter(k=>!k.startsWith('_')).slice(0,80).join(', '));
  const body=w.document.body;
  console.log('\nbody id:', body.id, '| children:', body.children.length, '| html length:', body.innerHTML.length);
  console.log('visible text (400):', (body.textContent||'').replace(/\s+/g,' ').trim().slice(0,400));
  process.exit(0);
})();
