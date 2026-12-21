// Meet hoeveel Nederlands er nog op het scherm staat in EN-modus.
// Tourt alle scènes via het testmenu en beoordeelt elke tekst op Nederlandse woorden.
const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const file = process.env.GAME_HTML ? path.resolve(process.env.GAME_HTML) : path.resolve(__dirname, '../Spel/Ganjagame-klassiek.html');
const vc = new VirtualConsole(); vc.on('jsdomError', () => {});
const NL = /\b(het|een|je|jij|niet|van|dat|maar|wel|nog|ook|als|dan|voor|naar|met|zijn|hebt|heeft|wordt|word|kunt|kan|moet|weer|bij|uit|aan|er|die|deze|dit|mijn|jouw|ons|onze|hun|omdat|tot|over|door|zich|geen|alleen|nu|hier|daar|weer|iets|niets|goed|slecht|de|en)\b/gi;
function dutchScore(text) {
  const t = String(text).replace(/\s+/g, ' ').trim();
  if (t.length < 12) return 0;
  const hits = (t.match(NL) || []).length;
  const words = t.split(' ').length;
  return words >= 3 && hits / words > 0.18 ? t.length : 0;
}
(async () => {
  const dom = await JSDOM.fromFile(file, { runScripts:'dangerously', resources:'usable', pretendToBeVisual:true, virtualConsole:vc,
    beforeParse(w){ w.HTMLMediaElement.prototype.play=()=>Promise.resolve(); w.HTMLMediaElement.prototype.pause=()=>{}; w.HTMLMediaElement.prototype.load=()=>{};
      Object.defineProperty(w.HTMLMediaElement.prototype,'readyState',{get:()=>4}); try{w.localStorage.clear();}catch(e){} } });
  const w = dom.window; await new Promise(r => setTimeout(r, 2500));
  if (w.gameI18n) { w.gameI18n.setLanguage('en', { persist:false }); await new Promise(r => setTimeout(r, 300)); }
  const click = el => el && el.dispatchEvent(new w.MouseEvent('click', { bubbles:true, cancelable:true, view:w }));
  const sel = w.document.getElementById('testSceneSelect'), play = w.document.getElementById('playTestScene');
  const seen = new Set(); const offenders = [];
  let totalChars = 0, dutchChars = 0;
  const sample = () => {
    const nodes = [...w.document.querySelectorAll('#storyText,#classicChoices,#storyTitle,#sceneTitle,#sceneSubtitle,#classicLog,#briefingCard,p,b,span,button,label')];
    for (const el of nodes) {
      if (el.children.length) continue;
      const t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (!t || seen.has(t)) continue;
      seen.add(t);
      if (/^[\d\s€.,:;—·×%()/+-]+$/.test(t)) continue;
      totalChars += t.length;
      const d = dutchScore(t);
      if (d) { dutchChars += d; offenders.push(t); }
    }
  };
  for (const sc of [...sel.options].map(o => o.value)) {
    sel.value = sc; sel.dispatchEvent(new w.Event('change', { bubbles:true }));
    click(play);
    await new Promise(r => setTimeout(r, 260));
    sample();
    for (let k = 0; k < 10; k++) {
      const next = [...w.document.querySelectorAll('#classicPager [data-next],#classicPager [data-response-next]')].filter(e => !e.closest('[hidden]')).pop();
      const btn = [...w.document.querySelectorAll('#classicChoices button')].filter(e => !e.closest('[hidden]'))[0];
      const t = btn || next; if (!t) break;
      click(t); await new Promise(r => setTimeout(r, 70)); sample();
    }
    const leave = w.document.getElementById('leaveTestScene');
    if (leave && !leave.disabled) click(leave);
  }
  const pct = totalChars ? (100 * dutchChars / totalChars) : 0;
  console.log(`schermteksten beoordeeld: ${seen.size} | ${totalChars} tekens`);
  console.log(`nog Nederlands: ${offenders.length} teksten, ${dutchChars} tekens = ${pct.toFixed(1)}%`);
  require('fs').writeFileSync(path.resolve(__dirname,'dutch-left-en.json'), JSON.stringify({totalChars, dutchChars, offenders}, null, 1));
  console.log('\nduidelijkste resten:');
  offenders.sort((a, b) => b.length - a.length).slice(0, 12).forEach(t => console.log('  ·', t.slice(0, 95)));
  process.exit(0);
})();
