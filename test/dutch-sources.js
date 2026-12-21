// Verzamelt de bronteksten die de vertaler in EN-modus onvertaald laat.
// Dit is de gezaghebbende lijst: staat hij leeg, dan is er geen Nederlands gat meer.
const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const { looksDutch } = require('./dutch-words');
const file = process.env.GAME_HTML ? path.resolve(process.env.GAME_HTML) : path.resolve(__dirname, '../Spel/Ganjagame-klassiek.html');
const vc = new VirtualConsole(); vc.on('jsdomError', () => {});
(async () => {
  const dom = await JSDOM.fromFile(file, { runScripts:'dangerously', resources:'usable', pretendToBeVisual:true, virtualConsole:vc,
    beforeParse(w){ w.HTMLMediaElement.prototype.play=()=>Promise.resolve(); w.HTMLMediaElement.prototype.pause=()=>{}; w.HTMLMediaElement.prototype.load=()=>{};
      Object.defineProperty(w.HTMLMediaElement.prototype,'readyState',{get:()=>4}); try{w.localStorage.clear();}catch(e){} } });
  const w = dom.window; await new Promise(r => setTimeout(r, 2500));
  if (!w.gameI18n) { console.error('geen gameI18n'); process.exit(1); }
  w.gameI18n.setLanguage(process.env.GAME_LANG||'en', { persist:false });
  const gaps = new Map();
  const orig = w.gameI18n.translate.bind(w.gameI18n);
  w.gameI18n.translate = t => {
    const out = orig(t);
    // Ook half vertaalde tekst telt: daar blijft Nederlands in staan.
    if (typeof t === 'string' && looksDutch(out)) {
      const key = t.replace(/\s+/g,' ').trim() + (out === t ? '' : '  ¶ ' + out.replace(/\s+/g,' ').trim());
      gaps.set(key, (gaps.get(key)||0)+1);
    }
    return out;
  };
  const click = el => el && el.dispatchEvent(new w.MouseEvent('click', { bubbles:true, cancelable:true, view:w }));
  const sel = w.document.getElementById('testSceneSelect'), play = w.document.getElementById('playTestScene');
  for (const sc of [...sel.options].map(o => o.value)) {
    sel.value = sc; sel.dispatchEvent(new w.Event('change', { bubbles:true }));
    click(play); await new Promise(r => setTimeout(r, 260));
    for (let k = 0; k < 12; k++) {
      const next = [...w.document.querySelectorAll('#classicPager [data-next],#classicPager [data-response-next]')].filter(e => !e.closest('[hidden]')).pop();
      const btn = [...w.document.querySelectorAll('#classicChoices button')].filter(e => !e.closest('[hidden]'))[0];
      const t = btn || next; if (!t) break;
      click(t); await new Promise(r => setTimeout(r, 70));
    }
    const leave = w.document.getElementById('leaveTestScene');
    if (leave && !leave.disabled) click(leave);
  }
  const list = [...gaps.entries()].sort((a,b)=>b[0].length-a[0].length);
  require('fs').writeFileSync(path.resolve(__dirname,'dutch-sources-'+(process.env.GAME_LANG||'en')+'.json'), JSON.stringify(list, null, 1));
  console.log('onvertaalde bronteksten:', list.length);
  list.slice(0, 40).forEach(([t,n]) => console.log('  ·', (n>1?`(${n}x) `:'')+t.slice(0,110)));
  process.exit(0);
})();
