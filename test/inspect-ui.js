const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const vc = new VirtualConsole();
vc.on('jsdomError', () => {});
const file = path.resolve(__dirname, '../Spel/Ganjagame-klassiek.html');
(async () => {
  const dom = await JSDOM.fromFile(file, { runScripts:'dangerously', resources:'usable', pretendToBeVisual:true, virtualConsole:vc,
    beforeParse(w){ w.HTMLMediaElement.prototype.play=()=>Promise.resolve(); w.HTMLMediaElement.prototype.pause=()=>{}; w.HTMLMediaElement.prototype.load=()=>{};
      Object.defineProperty(w.HTMLMediaElement.prototype,'readyState',{get:()=>4}); try{w.localStorage.clear();}catch(e){} } });
  const w = dom.window;
  await new Promise(r => setTimeout(r, 3000));
  const vis = el => { let n = el; while (n && n.nodeType === 1) { if (n.hidden) return false; const s = w.getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden') return false; n = n.parentElement; } return true; };
  console.log('game global?', typeof w.game, '| window keys with game:', Object.getOwnPropertyNames(w).filter(k=>/game|state|save/i.test(k)).join(','));
  const all = [...w.document.querySelectorAll('button')];
  console.log('total buttons:', all.length, '| visible:', all.filter(vis).length);
  console.log('\n--- VISIBLE BUTTONS ---');
  all.filter(vis).forEach(b => console.log(' ', (b.closest('[id]')||{}).id || '(no id parent)', '::', (b.textContent||'').replace(/\s+/g,' ').trim().slice(0,50)));
  console.log('\n--- HIDDEN (first 15) ---');
  all.filter(b=>!vis(b)).slice(0,15).forEach(b => console.log(' ', (b.closest('[id]')||{}).id || '?', '::', (b.textContent||'').replace(/\s+/g,' ').trim().slice(0,40)));
  console.log('\n--- top-level sections ---');
  [...w.document.body.children].forEach(c => console.log(' ', c.tagName, c.id||c.className, vis(c)?'VISIBLE':'hidden'));
  process.exit(0);
})();
