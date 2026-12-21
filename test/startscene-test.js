// Controleert de directe sprong: ...html?scene=home moet zonder startscherm in de woonkamer landen.
const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const { pathToFileURL } = require('url');

const html = path.resolve(__dirname, '../Spel/Ganjagame-klassiek.html');
let fout = 0;
const check = (naam, ok, extra = '') => {
  if (!ok) fout++;
  console.log((ok ? 'OK   ' : 'FOUT ') + naam + (extra ? '  ' + extra : ''));
};

async function laad(query) {
  const errors = [];
  const vc = new VirtualConsole();
  // canvas is in jsdom een lege implementatie; drawImage-fouten zeggen niets over het spel.
  const ruis = m => /Not implemented|drawImage|InvalidStateError|CanvasRenderingContext2D/.test(m);
  vc.on('jsdomError', e => { const m = e.message || ''; if (!ruis(m)) errors.push('jsdomError: ' + m.split('\n')[0].slice(0, 160)); });
  vc.on('error', (...a) => errors.push('console.error: ' + String(a.join(' ')).slice(0, 160)));
  vc.on('warn', (...a) => errors.push('console.warn: ' + String(a.join(' ')).slice(0, 160)));
  const dom = await JSDOM.fromFile(html, {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc,
    url: pathToFileURL(html).href + (query || ''),
    beforeParse(w) {
      w.HTMLMediaElement.prototype.play = () => Promise.resolve();
      w.HTMLMediaElement.prototype.pause = () => {};
      w.HTMLMediaElement.prototype.load = () => {};
      Object.defineProperty(w.HTMLMediaElement.prototype, 'readyState', { get: () => 4 });
      w.addEventListener('error', e => { const m = String(e.message || e.error); if (!ruis(m)) errors.push('onerror: ' + m + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno); });
      try { w.localStorage.setItem('ganjagame-menu-v1', JSON.stringify({ language: 'nl' })); } catch (e) {}
    }
  });
  await new Promise(r => setTimeout(r, 3000));
  return { w: dom.window, errors };
}

(async () => {
  // 1. Met ?scene=home: startscherm overslaan, direct de woonkamer in.
  const { w, errors } = await laad('?scene=home');
  const d = w.document;
  check('startscherm niet getoond', !d.getElementById('gameTitleScreen'));
  const foto = d.getElementById('roomPhotoPrint');
  const kaart = d.getElementById('briefingCard');
  check('kamerfoto staat in beeld', !!foto && !foto.hidden);
  check('briefingkaart van de woonkamer aanwezig', !!kaart, kaart ? '→ ' + (kaart.textContent || '').trim().slice(0, 60).replace(/\s+/g, ' ') : '');
  check('geen ander scherm actief', !d.querySelector('#photoCloseup,#homeFlyerCloseup'));
  check('testmodus actief (save blijft ongemoeid)', w.__sceneTestActive === true);
  check('geen fouten bij het laden', errors.length === 0, errors.slice(0, 2).join(' | '));

  // 2. Onbekende scène: geen crash, wel een waarschuwing.
  const tweede = await laad('?scene=bestaatniet');
  const waarschuwing = tweede.errors.find(e => /Onbekende scène/.test(e));
  check('onbekende scène waarschuwt netjes', !!waarschuwing);
  check('onbekende scène crasht niet', !tweede.errors.some(e => /jsdomError|onerror/.test(e)));

  // 3. Zonder parameter moet het startscherm er gewoon staan.
  const derde = await laad('');
  check('zonder parameter wel startscherm', !!derde.w.document.getElementById('gameTitleScreen'));
  check('zonder parameter geen testmodus', derde.w.__sceneTestActive !== true);

  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
