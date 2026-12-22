// Vlinder op de camping (§9 romantiek): ze is de enige vriend die je niet hoeft te
// zoeken. Eén moment achter de tent, en dat moment komt terug op het eindscherm.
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
  const html = fs.readFileSync(file, 'utf8');
  check('het moment zit in het spel', html.includes('vlinder-moment'));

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
  // render() is in dit spel een wrapper; renderFestival() met lege knoppen bouwt echt op.
  const toon = () => ev('buttons = []; renderFestival()');
  const heeftKnop = () => ev("buttons.some(b=>b.label.includes('Vlinder op achter de tent'))");

  ev("sceneTests.launch('festival')");

  // 1. Zonder Vlinder in je leven bestaat het moment niet.
  ev("game.hasVlinder = false; game.festivalFound.delete('Vlinder')");
  toon();
  check('zonder Vlinder geen knop', heeftKnop() === false);

  // 2. Met Vlinder, maar voordat je haar gevonden hebt, ook niet.
  ev("game.hasVlinder = true; game.festivalFound.delete('Vlinder')");
  toon();
  check('nog niet gevonden: geen knop', heeftKnop() === false);

  // 3. Gevonden: het moment is er, één keer.
  ev("game.festivalFound.add('Vlinder')");
  toon();
  check('na het vinden wel', heeftKnop() === true, ev("buttons.map(b=>b.label).join(' | ')").slice(0, 90));
  check('rust is nog niet geregeld', ev('game.festivalSupplies.rest') === false);
  ev("buttons.find(b=>b.label.includes('Vlinder op achter de tent')).action()");
  check('het moment is onthouden', ev("game.favors.has('vlinder-moment')") === true);
  check('je haalt adem bij haar', ev('game.festivalSupplies.rest') === true);
  check('de praatregel noemt haar', String(ev('game.log')).includes('Vlinder'), String(ev('game.log')).slice(0, 60));
  toon();
  check('maar één keer', heeftKnop() === false);

  // 4. Het moment staat op het eindscherm, en alleen als je het had.
  ev("setScreen('endingFestival'); render()");
  await new Promise(r => setTimeout(r, 450));
  // De passage toont één alinea tegelijk (typemachine); de volledige tekst staat in currentStory.
  const verhaal = String(ev("currentStory.paragraphs.join(' ')"));
  check('eindscherm noemt het moment', verhaal.includes('Ze zei bijna niets'), verhaal.slice(0, 90));
  ev("game.favors.delete('vlinder-moment'); game.screen = 'festival'; render()");
  await new Promise(r => setTimeout(r, 450));
  ev("setScreen('endingFestival'); render()");
  await new Promise(r => setTimeout(r, 450));
  const zonder = String(ev("currentStory.paragraphs.join(' ')"));
  check('zonder moment geen regel', zonder.includes('Ze zei bijna niets') === false, zonder.slice(0, 90));

  check('geen fouten in de console', fouten.length === 0, fouten.slice(0, 2).join(' | '));
  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
