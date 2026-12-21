// Tours every scene via the built-in test menu, in each language, capturing errors.
const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const LANG = process.env.LANG_TEST || 'nl';
const file = process.env.GAME_HTML ? path.resolve(process.env.GAME_HTML) : path.resolve(__dirname, '../Spel/Ganjagame-klassiek.html');
const errors = [];
const vc = new VirtualConsole();
// Canvas bestaat in jsdom niet (0 bij 0), dus drawImage-fouten zeggen niets over het spel.
vc.on('jsdomError', e => { const m = e.message || ''; if (/Not implemented|drawImage|InvalidStateError|CanvasRenderingContext2D/.test(m)) return; errors.push('jsdomError: ' + m.split('\n')[0].slice(0, 150)); });
vc.on('error', (...a) => errors.push('console.error: ' + String(a.join(' ')).slice(0, 150)));
(async () => {
  const dom = await JSDOM.fromFile(file, { runScripts:'dangerously', resources:'usable', pretendToBeVisual:true, virtualConsole:vc,
    beforeParse(w) {
      w.HTMLMediaElement.prototype.play = () => Promise.resolve();
      w.HTMLMediaElement.prototype.pause = () => {};
      w.HTMLMediaElement.prototype.load = () => {};
      Object.defineProperty(w.HTMLMediaElement.prototype, 'readyState', { get: () => 4 });
      w.addEventListener('error', e => errors.push('onerror: ' + (e.message || e.error) + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno));
      w.addEventListener('unhandledrejection', e => errors.push('reject: ' + (e.reason && (e.reason.message || e.reason))));
      try { w.localStorage.setItem('ganjagame-menu-v1', JSON.stringify({ language: LANG })); } catch (e) {}
    } });
  const w = dom.window;
  await new Promise(r => setTimeout(r, 2500));
  if (LANG !== 'nl' && w.gameI18n) { w.gameI18n.setLanguage(LANG, { persist: false }); await new Promise(r => setTimeout(r, 400)); }
  const click = el => el && el.dispatchEvent(new w.MouseEvent('click', { bubbles:true, cancelable:true, view:w }));
  const vis = el => { let n = el; while (n && n.nodeType === 1) { if (n.hidden) return false; const s = w.getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden') return false; n = n.parentElement; } return true; };

  const sel = w.document.getElementById('testSceneSelect');
  const play = w.document.getElementById('playTestScene');
  if (!sel || !play) { console.log('test menu not found'); process.exit(1); }
  const scenes = [...sel.options].map(o => o.value);
  const perScene = {};

  for (const sc of scenes) {
    const before = errors.length;
    sel.value = sc; sel.dispatchEvent(new w.Event('change', { bubbles: true }));
    click(play);
    await new Promise(r => setTimeout(r, 350));
    // walk a few choices/pages inside the scene
    for (let k = 0; k < 6; k++) {
      const next = [...w.document.querySelectorAll('#classicPager [data-next],#classicPager [data-response-next]')].filter(vis).pop();
      const btn = [...w.document.querySelectorAll('#classicChoices button, #wieltjePanel button, #classicPager button')].filter(vis)[0];
      const t = btn || next; if (!t) break;
      click(t);
      await new Promise(r => setTimeout(r, 90));
    }
    const gained = errors.slice(before).filter(e => !/drawImage.*width or height of 0/.test(e));
    perScene[sc] = [...new Set(gained)];
    // reset
    const leave = w.document.getElementById('leaveTestScene');
    if (leave && !leave.disabled) click(leave);
    await new Promise(r => setTimeout(r, 60));
  }
  console.log('language:', LANG, '| scenes toured:', scenes.length);
  const noisy = Object.entries(perScene).filter(([, v]) => v.length);
  console.log('\n=== scenes with errors (' + noisy.length + '/' + scenes.length + ') ===');
  noisy.forEach(([s, v]) => { console.log(' ' + s + ':'); v.slice(0, 3).forEach(e => console.log('    - ' + e)); });
  const all = [...new Set(Object.values(perScene).flat())].filter(e => !/drawImage.*width or height of 0/.test(e));
  console.log('\nunique non-layout errors:', all.length);
  all.slice(0, 20).forEach(e => console.log('  * ' + e));
  if (w.gameI18n) {
    require('fs').writeFileSync(path.resolve(__dirname, 'unmatched-' + LANG + '.json'), JSON.stringify({ unmatched: w.gameI18n.unmatched, errors: all }, null, 1));
    const un = w.gameI18n.unmatched;
    console.log('\nuntranslated strings captured (' + un.length + '):');
    un.slice(0, 40).forEach(s => console.log('   · ' + s.replace(/\s+/g,' ').slice(0, 90)));
  }
  process.exit(0);
})();
