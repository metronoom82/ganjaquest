// Proef: doet de inert-vergrendeling en het toetsvangnet wat ze moeten doen?
const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const vc = new VirtualConsole();
const fouten = [];
vc.on('jsdomError', e => fouten.push(e.message || String(e)));

function fakeCtx() {
  const noop = () => {};
  const base = { canvas: null, measureText: () => ({ width: 10 }),
    createLinearGradient: () => ({ addColorStop: noop }), createRadialGradient: () => ({ addColorStop: noop }),
    getImageData: () => ({ data: [] }), createPattern: () => ({}), createImageData: () => ({ data: [] }),
    filter: 'none' };
  return new Proxy(base, { get: (t, k) => (k in t ? t[k] : noop), set: (t, k, v) => (t[k] = v, true) });
}

(async () => {
  const dom = await JSDOM.fromFile(path.resolve('Spel/Ganjagame-klassiek.html'), {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) { w.HTMLCanvasElement.prototype.getContext = function () { const c = fakeCtx(); c.canvas = this; return c; }; },
  });
  const { window } = dom;
  await new Promise(r => window.addEventListener('load', r, { once: true }));
  await new Promise(r => setTimeout(r, 1500));

  const main = window.document.querySelector('body>main');
  const foto = window.photoCloseup;
  const uitslag = [];
  const check = (naam, ok) => uitslag.push(`${ok ? 'OK  ' : 'FOUT'} ${naam}`);

  const voor = main ? main.inert : null;
  check('main bestaat', !!main);
  console.log('       (main.inert bij aanvang:', voor, '— het startscherm vergrendelt de laag erachter)');

  foto.open({ options: [{ label: 'Familie' }, { label: 'Festival' }], selected: 'Familie' });
  await new Promise(r => setTimeout(r, 100));
  check('dialoog open', !!window.document.getElementById('photoCloseup'));
  check('main inert tijdens dialoog', main.inert === true);

  // 'i' mag de rugzak niet openen zolang de foto-dialoog open is
  window.document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'i', bubbles: true }));
  await new Promise(r => setTimeout(r, 100));
  check('i opent rugzak NIET tijdens foto-dialoog', !window.document.getElementById('bagCloseup'));

  foto.close();
  await new Promise(r => setTimeout(r, 100));
  check('dialoog dicht', !window.document.getElementById('photoCloseup'));
  check('main.inert terug op de waarde van vóór openen', main.inert === voor);

  const bagToggle = window.document.getElementById('bagToggle');
  check('rugzak-knop heeft aria-keyshortcuts', bagToggle?.getAttribute('aria-keyshortcuts') === 'i');

  console.log(uitslag.join('\n'));
  console.log(fouten.length ? `\njsdom-fouten (${fouten.length}):\n` + fouten.slice(0, 5).join('\n') : '\ngeen jsdom-fouten');
  process.exit(uitslag.some(r => r.startsWith('FOUT')) ? 1 : 0);
})();
