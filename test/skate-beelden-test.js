// De drie skateplekken hadden alle drie hetzelfde beeld (deal.webp). Nu heeft elk
// zijn eigen illustratie: de inlinewedstrijd, het skatepark van Wieltje en de nacht
// in de tweede stad.
const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const file = path.resolve(__dirname, '../Spel/Ganjagame-klassiek.html');
const beelden = path.resolve(__dirname, '../Spel/achtergronden-herstel');
let fout = 0;
const check = (naam, ok, extra = '') => {
  if (!ok) fout++;
  console.log((ok ? 'OK   ' : 'FOUT ') + naam + (extra ? '  ' + extra : ''));
};

(async () => {
  // 1. De bestanden staan er, op dezelfde maat als de rest.
  for (const naam of ['skate-contest', 'skate-nacht', 'skate-vrij']) {
    const pad = path.join(beelden, naam + '.webp');
    const bestaat = fs.existsSync(pad);
    check(`${naam}.webp`, bestaat && fs.statSync(pad).size > 100000, bestaat ? Math.round(fs.statSync(pad).size / 1024) + ' kB' : 'mist');
  }

  const html = fs.readFileSync(file, 'utf8');
  check('de wedstrijd heeft het wedstrijdbeeld', /skate: EMBEDDED_ART\.skateContest/.test(html));
  check('het skatepark heeft het vrije park', /skatepark: EMBEDDED_ART\.skateVrij/.test(html));
  check('de tweede stad heeft de nacht', /contestStreet: EMBEDDED_ART\.skateNacht/.test(html));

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
  const beeld = () => String(ev("document.getElementById('sceneArt').getAttribute('src')||''"));

  // 2. Het beeld wisselt echt per scherm.
  ev("sceneTests.launch('skate'); render()");
  await new Promise(r => setTimeout(r, 350));
  check('de wedstrijd toont het wedstrijdbeeld', beeld().includes('skate-contest'), beeld());

  ev("sceneTests.launch('spot:skatepark'); render()");
  await new Promise(r => setTimeout(r, 350));
  check('het park toont het vrije park', beeld().includes('skate-vrij'), beeld());

  // De hub van Rotgors tekent de plattegrond over het beeld heen; daar toetsen we de
  // art-sleutel zelf, niet de zichtbare laag.
  check('de tweede stad heeft de nacht in de art', String(ev('ART.contestStreet')).includes('skate-nacht'), String(ev('ART.contestStreet')));

  // 3. Er is geen scherm meer dat stiekem op het deal-beeld terugvalt.
  check('geen enkel skate-beeld wijst nog naar deal.webp', /skate: EMBEDDED_ART\.scene2|skatepark: EMBEDDED_ART\.scene2/.test(html) === false);

  check('geen fouten in de console', fouten.length === 0, fouten.slice(0, 2).join(' | '));
  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
