// Headless smoke test: load the game in a DOM and capture runtime errors.
const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');

const errors = [];
const warnings = [];
const logs = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('[jsdomError] ' + (e.message || e) + (e.stack ? '\n' + String(e.stack).split('\n').slice(0,4).join('\n') : '')));
vc.on('error', (...a) => logs.push('[console.error] ' + a.join(' ')));
vc.on('warn', (...a) => warnings.push('[console.warn] ' + a.join(' ')));
vc.on('log', (...a) => logs.push('[console.log] ' + a.join(' ')));

const file = path.resolve(__dirname, '../Spel/Ganjagame-klassiek.html');

// Fake 2D canvas context so canvas code runs instead of throwing "not implemented".
function fakeCtx() {
  const noop = () => {};
  const base = {
    canvas: null, fillStyle: '', strokeStyle: '', lineWidth: 1, font: '', globalAlpha: 1,
    measureText: () => ({ width: 10 }), createLinearGradient: () => ({ addColorStop: noop }),
    createRadialGradient: () => ({ addColorStop: noop }), getImageData: () => ({ data: [] }),
    putImageData: noop, createPattern: () => ({}), drawImage: noop, setTransform: noop,
    save: noop, restore: noop, beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop,
    arc: noop, arcTo: noop, rect: noop, fill: noop, stroke: noop, fillRect: noop,
    strokeRect: noop, clearRect: noop, translate: noop, scale: noop, rotate: noop,
    fillText: noop, strokeText: noop, clip: noop, quadraticCurveTo: noop, bezierCurveTo: noop,
    ellipse: noop, createImageData: () => ({ data: [] }), roundRect: noop, filter: 'none',
  };
  return new Proxy(base, { get: (t, k) => (k in t ? t[k] : noop), set: (t, k, v) => (t[k] = v, true) });
}

(async () => {
  const dom = await JSDOM.fromFile(file, {
    runScripts: 'dangerously',
    resources: 'usable',
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(window) {
      window.HTMLCanvasElement.prototype.getContext = function () { const c = fakeCtx(); c.canvas = this; return c; };
      window.HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
      window.HTMLMediaElement.prototype.pause = function () {};
      window.HTMLMediaElement.prototype.load = function () {};
      Object.defineProperty(window.HTMLMediaElement.prototype, 'duration', { get: () => 30 });
      Object.defineProperty(window.HTMLMediaElement.prototype, 'readyState', { get: () => 4 });
      window.fetch = window.fetch || (() => Promise.resolve({ ok: true, json: () => Promise.resolve({}), text: () => Promise.resolve('') }));
      window.addEventListener('error', e => errors.push('[window.onerror] ' + (e.message || e.error) + (e.filename ? ' @ ' + String(e.filename).split('/').pop() + ':' + e.lineno : '')));
      window.addEventListener('unhandledrejection', e => errors.push('[unhandledrejection] ' + (e.reason && (e.reason.message || e.reason))));
      try { window.localStorage.clear(); } catch (e) {}
    },
  });

  await new Promise(r => setTimeout(r, 4000));

  const w = dom.window;
  // Probe the globals the game is expected to expose.
  const expected = ['startGame','startGanjaQuest','gameAudio','GQAudio','state','showScreen'];
  console.log('=== runtime errors (' + errors.length + ') ===');
  [...new Set(errors)].forEach(e => console.log(e));
  console.log('\n=== console.error (' + logs.filter(l=>l.startsWith('[console.error]')).length + ') ===');
  [...new Set(logs.filter(l => l.startsWith('[console.error]')))].slice(0, 20).forEach(l => console.log(l));
  console.log('\n=== console.warn (deduped, first 12) ===');
  [...new Set(warnings)].slice(0, 12).forEach(l => console.log(l));
  console.log('\n=== globals ===');
  console.log('scripts in document:', w.document.querySelectorAll('script[src]').length);
  console.log('screens:', w.document.querySelectorAll('[id]').length, 'elements with id');
  process.exit(0);
})();
