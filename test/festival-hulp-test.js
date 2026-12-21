// Het maatje dat te hard ging: sprite op het gras, en het hoofddoel (met al je mensen
// naar het optreden) als echte voorwaarde.
const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const { pathToFileURL } = require('url');

const file = path.resolve(__dirname, '../Spel/Ganjagame-klassiek.html');
let fout = 0;
const check = (naam, ok, extra = '') => {
  if (!ok) fout++;
  console.log((ok ? 'OK   ' : 'FOUT ') + naam + (extra ? '  ' + extra : ''));
};

(async () => {
  const vc = new VirtualConsole();
  const fouten = [];
  vc.on('jsdomError', e => { const m = e.message || ''; if (!/Not implemented|drawImage|InvalidStateError|CanvasRenderingContext2D/.test(m)) fouten.push(m.split('\n')[0]); });
  vc.on('error', (...a) => fouten.push(String(a.join(' ')).slice(0, 160)));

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
  const ev = expr => w.eval(expr);
  const d = w.document;

  check('de hulpmodule is geladen', !!ev('window.festivalHulp'), ev('typeof window.festivalHulp'));

  // 1. Net aangekomen: nog niemand gevonden, dus er ligt meteen iemand op het gras.
  ev("sceneTests.launch('festival')");
  ev('window.festivalHulp.sync()');
  const beeld = d.getElementById('festivalHulp');
  check('sprite bestaat op het festival', !!beeld);
  check('niemand gevonden: sprite zichtbaar', beeld.hidden === false);
  check('de sprite is de proloog-sprite', (beeld.getAttribute('src') || '').includes('player-prone'), beeld.getAttribute('src'));

  // 2. Iedereen bij elkaar: het gras is leeg.
  ev("game.festivalFound=new Set(game.invited); window.festivalHulp.sync()");
  check('iedereen gevonden: sprite verborgen', d.getElementById('festivalHulp').hidden === true);

  // 3. Hoofddoel: één iemand zoek is genoeg om niet naar het optreden te mogen.
  const stageVoor = ev('game.festivalStage');
  ev("game.festivalFound.delete('Toeter'); game.festivalSupplies={food:true,water:true,rest:true}; window.festivalHulp.sync(); renderFestival(); buttons.find(b=>b.label==='Naar Mais').action()");
  check('iemand zoek: sprite weer zichtbaar', d.getElementById('festivalHulp').hidden === false);
  check('niet naar het optreden met een lege plek', ev('game.festivalStage') === stageVoor, 'stage ' + ev('game.festivalStage'));

  // 4. Iedereen erbij: dan mag het wel.
  ev("game.festivalFound=new Set(game.invited); renderFestival(); buttons.find(b=>b.label==='Naar Mais').action()");
  check('met iedereen kom je verder', ev('game.festivalStage') > stageVoor, 'stage ' + ev('game.festivalStage'));

  // 5. Buiten het festival bestaat de sprite niet.
  ev("setScreen('hub'); render(); window.festivalHulp.sync()");
  const naHub = d.getElementById('festivalHulp');
  check('buiten het festival is de sprite weg of verborgen', !naHub || naHub.hidden === true);

  check('geen fouten in de console', fouten.length === 0, fouten.slice(0, 2).join(' | '));
  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
