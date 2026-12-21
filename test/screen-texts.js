// Verzamelt alle unieke schermteksten in één taal (standaard Nederlands).
const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const file = process.env.GAME_HTML ? path.resolve(process.env.GAME_HTML) : path.resolve(__dirname, '../Spel/Ganjagame-klassiek.html');
const vc = new VirtualConsole(); vc.on('jsdomError', () => {});
(async () => {
  const dom = await JSDOM.fromFile(file, { runScripts:'dangerously', resources:'usable', pretendToBeVisual:true, virtualConsole:vc,
    beforeParse(w){ w.HTMLMediaElement.prototype.play=()=>Promise.resolve(); w.HTMLMediaElement.prototype.pause=()=>{}; w.HTMLMediaElement.prototype.load=()=>{};
      Object.defineProperty(w.HTMLMediaElement.prototype,'readyState',{get:()=>4}); try{w.localStorage.clear();}catch(e){} } });
  const w = dom.window; await new Promise(r => setTimeout(r, 2500));
  const lang = process.env.GAME_LANG || 'nl';
  if (w.gameI18n && lang !== 'nl') { w.gameI18n.setLanguage(lang, { persist:false }); await new Promise(r=>setTimeout(r,300)); }
  const click = el => el && el.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true,view:w}));
  const sel = w.document.getElementById('testSceneSelect'), play = w.document.getElementById('playTestScene');
  const seen = new Map();
  const sample = () => {
    for (const el of w.document.querySelectorAll('#storyText,#classicChoices,#storyTitle,#sceneTitle,#sceneSubtitle,#classicLog,#briefingCard,p,b,span,button,label')) {
      if (el.children.length) continue;
      const t = (el.textContent||'').replace(/\s+/g,' ').trim();
      if (!t || /^[\d\s€.,:;—·×%()/+-]+$/.test(t)) continue;
      seen.set(t, (seen.get(t)||0)+1);
    }
  };
  for (const sc of [...sel.options].map(o=>o.value)) {
    sel.value = sc; sel.dispatchEvent(new w.Event('change',{bubbles:true})); click(play);
    await new Promise(r=>setTimeout(r,260)); sample();
    for (let k=0;k<10;k++){
      const next=[...w.document.querySelectorAll('#classicPager [data-next],#classicPager [data-response-next]')].filter(e=>!e.closest('[hidden]')).pop();
      const btn=[...w.document.querySelectorAll('#classicChoices button')].filter(e=>!e.closest('[hidden]'))[0];
      const t=btn||next; if(!t)break; click(t); await new Promise(r=>setTimeout(r,70)); sample();
    }
    const leave=w.document.getElementById('leaveTestScene'); if(leave&&!leave.disabled)click(leave);
  }
  const list = [...seen.entries()].sort((a,b)=>b[1]-a[1]||a[0].length-b[0].length);
  require('fs').writeFileSync(path.resolve(__dirname,`screen-texts-${lang}.json`), JSON.stringify(list,null,1));
  const chars = list.reduce((a,[t])=>a+t.length,0);
  console.log(`${lang}: ${list.length} unieke teksten, ${chars} tekens`);
  const len = list.map(([t])=>t.length);
  const buckets = [[0,15],[16,30],[31,60],[61,120],[121,9999]];
  buckets.forEach(([a,b])=>console.log(`  ${a}-${b} tekens: ${len.filter(x=>x>=a&&x<=b).length}`));
  process.exit(0);
})();
