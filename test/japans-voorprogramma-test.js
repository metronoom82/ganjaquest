// In het Japans heeft de band een voorprogramma: je kunt het ontmoeten en de demo krijgen,
// en die demo staat daarna in Winamp.
const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const fs = require('fs');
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

  // 1. In het Nederlands bestaat het voorprogramma niet.
  ev("sceneTests.launch('festival'); festivalTerrein = true");
  ev("window.gameI18n?.setLanguage?.('nl',{persist:false}); renderFestival()");
  check('in het Nederlands geen voorprogramma', ev("buttons.some(b=>b.label.includes('voorprogramma'))") === false);

  // 2. In het Japans wel.
  ev("window.gameI18n?.setLanguage?.('ja',{persist:false}); renderFestival()");
  check('taal staat op Japans', ev('window.gameI18n?.language') === 'ja', ev('window.gameI18n?.language'));
  check('in het Japans een voorprogramma', ev("buttons.some(b=>b.label.includes('Ontmoet het voorprogramma'))") === true, ev("buttons.map(b=>b.label).join(' | ')").slice(0, 80));

  // 3. Ontmoeten, en dan de demo.
  ev("buttons.find(b=>b.label.includes('Ontmoet het voorprogramma')).action(); renderFestival()");
  check('ontmoeting onthouden', ev("game.favors.has('voorprogramma-ontmoet')") === true);
  check('nu de vraag om de demo', ev("buttons.some(b=>b.label.includes('demo'))") === true);
  ev("buttons.find(b=>b.label.includes('demo')).action(); renderFestival()");
  check('demo gekregen', ev("game.favors.has('voorprogramma-demo')") === true);
  check('de demo is vrijgespeeld in de audio', ev('window.gameAudio.voorprogrammaUnlocked()') === true);
  const rugzak = String(ev("JSON.stringify((window.bagCloseup?.items()||[]).map(i=>i.id))"));
  check('de cassette zit in je rugzak', rugzak.includes('voorprogramma-tape'), rugzak.slice(0, 80));
  const audioBron = fs.readFileSync(path.resolve(__dirname, '../Spel/game-audio.js'), 'utf8');
  check('de demo wordt bewaard voor de volgende keer', audioBron.includes("ganja-voorprogramma-v1"));

  // 4. Het station staat in Winamp en speelt de dub-demo.
  const audio = audioBron;
  const winamp = fs.readFileSync(path.resolve(__dirname, '../Spel/home-winamp.js'), 'utf8');
  check('Winamp kent het voorprogramma', winamp.includes("t[0]==='voorprogramma'"));
  check('het station speelt de demo', audio.includes("id==='voorprogramma'?'dub'"));
  check('het station is een echt station', ev("window.gameAudio.selectHomeStation('voorprogramma')") === true);

  check('geen fouten in de console', fouten.length === 0, fouten.slice(0, 2).join(' | '));
  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
