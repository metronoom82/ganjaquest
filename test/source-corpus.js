// Verzamelt alle bronteksten die de vertaler tijdens een tour te zien krijgt.
// Dat is de lijst die een taal moet dekken.
const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const file = path.resolve(__dirname, '../Spel/Ganjagame-klassiek.html');
const vc = new VirtualConsole(); vc.on('jsdomError', () => {});
(async () => {
  const dom = await JSDOM.fromFile(file, { runScripts:'dangerously', resources:'usable', pretendToBeVisual:true, virtualConsole:vc,
    beforeParse(w){ w.HTMLMediaElement.prototype.play=()=>Promise.resolve(); w.HTMLMediaElement.prototype.pause=()=>{}; w.HTMLMediaElement.prototype.load=()=>{};
      Object.defineProperty(w.HTMLMediaElement.prototype,'readyState',{get:()=>4}); try{w.localStorage.clear();}catch(e){} } });
  const w = dom.window; await new Promise(r=>setTimeout(r,2500));
  w.gameI18n.setLanguage('en',{persist:false});
  const seen = new Map();
  const orig = w.gameI18n.translate.bind(w.gameI18n);
  w.gameI18n.translate = t => { if (typeof t==='string' && t.trim().length>1) { const k=t.replace(/\s+/g,' ').trim(); seen.set(k,(seen.get(k)||0)+1); } return orig(t); };
  const click = el => el && el.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true,view:w}));
  const sel = w.document.getElementById('testSceneSelect'), play = w.document.getElementById('playTestScene');
  for (const sc of [...sel.options].map(o=>o.value)) {
    sel.value=sc; sel.dispatchEvent(new w.Event('change',{bubbles:true})); click(play);
    await new Promise(r=>setTimeout(r,260));
    for (let k=0;k<10;k++){
      const next=[...w.document.querySelectorAll('#classicPager [data-next],#classicPager [data-response-next]')].filter(e=>!e.closest('[hidden]')).pop();
      const btn=[...w.document.querySelectorAll('#classicChoices button')].filter(e=>!e.closest('[hidden]'))[0];
      const t=btn||next; if(!t)break; click(t); await new Promise(r=>setTimeout(r,70));
    }
    const leave=w.document.getElementById('leaveTestScene'); if(leave&&!leave.disabled)click(leave);
  }
  const list=[...seen.entries()].sort((a,b)=>b[1]-a[1]||a[0].length-b[0].length);
  require('fs').writeFileSync(path.resolve(__dirname,'source-corpus.json'), JSON.stringify(list,null,1));
  // De module zelf houdt elke vertaling bij in samples (bron -> uitvoer).
  const extra = (w.gameI18n.samples||[]).map(x=>x.source).filter(t=>typeof t==='string'&&t.trim().length>1);
  for (const t of extra) { const k=t.replace(/\s+/g,' ').trim(); seen.set(k,(seen.get(k)||0)+1); }
  const all=[...seen.entries()].sort((a,b)=>b[1]-a[1]||a[0].length-b[0].length);
  require('fs').writeFileSync(path.resolve(__dirname,'source-corpus.json'), JSON.stringify(all,null,1));
  console.log('bronteksten in de tour:', all.length, '| tekens:', all.reduce((a,[t])=>a+t.length,0));
  console.log('uniek zonder cijfers/variabelen:', list.filter(([t])=>!/\d/.test(t)).length);
  process.exit(0);
})();
