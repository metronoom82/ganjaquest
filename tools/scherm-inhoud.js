// Dumpt per scène wat het spel er toont: briefing, knoppen en zichtbare labels.
// Handig om twee versies van het spel op inhoud te vergelijken zonder te spelen.
const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const { pathToFileURL } = require('url');

const file = process.env.GAME_HTML ? path.resolve(process.env.GAME_HTML) : path.resolve(__dirname, '../Spel/Ganjagame-klassiek.html');
const scènes = (process.argv[2] || '').split(',').filter(Boolean);

(async () => {
  const vc = new VirtualConsole();
  const dom = await JSDOM.fromFile(file, {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc,
    url: pathToFileURL(file).href,
    beforeParse(w) {
      w.HTMLMediaElement.prototype.play = () => Promise.resolve();
      w.HTMLMediaElement.prototype.pause = () => {};
      w.HTMLMediaElement.prototype.load = () => {};
      Object.defineProperty(w.HTMLMediaElement.prototype, 'readyState', { get: () => 4 });
      w.confirm = () => true;
    }
  });
  const w = dom.window;
  await new Promise(r => setTimeout(r, 2500));
  const alle = [...w.document.getElementById('testSceneSelect').options].map(o => o.value);
  const lijst = scènes.length ? scènes : alle;
  for (const id of lijst) {
    const sel = w.document.getElementById('testSceneSelect');
    sel.value = id;
    sel.dispatchEvent(new w.Event('change', { bubbles: true }));
    w.document.getElementById('playTestScene').dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true, view: w }));
    await new Promise(r => setTimeout(r, 400));
    const zichtbaar = el => { let n = el; while (n && n.nodeType === 1) { if (n.hidden) return false; const s = w.getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden') return false; n = n.parentElement; } return true; };
    const tekst = el => (el.textContent || '').replace(/\s+/g, ' ').trim();
    const briefing = w.document.getElementById('briefingCard');
    const knoppen = [...w.document.querySelectorAll('.scene button,.scene a')].filter(zichtbaar).map(tekst).filter(Boolean);
    const titel = w.document.querySelector('#briefingLabel');
    const art = w.document.getElementById('sceneArt');
    console.log('\n### ' + id + (titel ? ' — ' + tekst(titel) : '') + (art ? '   [beeld: ' + (art.getAttribute('src') || '—').split('/').pop() + ']' : ''));
    if (briefing && zichtbaar(briefing)) console.log('  briefing: ' + tekst(briefing).slice(0, 700));
    const scèneEl = w.document.querySelector('.scene');
    if (scèneEl && zichtbaar(scèneEl)) { const t = tekst(scèneEl).replace(/Situatie & opdracht/, ''); if (t) console.log('  scène: ' + t.slice(0, 600)); }
    if (knoppen.length) console.log('  knoppen: ' + [...new Set(knoppen)].join(' | ').slice(0, 700));
  }
  process.exit(0);
})();
