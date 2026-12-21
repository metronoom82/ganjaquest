const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const errs = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => { const m = e.message || ''; if (!/Not implemented/.test(m)) errs.push(m.split('\n')[0].slice(0, 140)); });
vc.on('error', (...a) => errs.push('console.error: ' + String(a.join(' ')).slice(0, 140)));
(async () => {
  const dom = await JSDOM.fromFile(path.resolve(__dirname, 'ritual-frame.html'),
    { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  await new Promise(r => setTimeout(r, 2500));
  const frame = w.document.getElementById('f');
  const iw = frame.contentWindow;
  console.log('ritual iframe loaded:', !!iw, '| body chars:', iw && iw.document.body ? iw.document.body.innerHTML.length : 0);
  console.log('host cue stub present:', typeof w.gameAudio.sfx === 'function');
  console.log('errors:', errs.length);
  [...new Set(errs)].slice(0, 6).forEach(e => console.log('  -', e));
  process.exit(0);
})();
