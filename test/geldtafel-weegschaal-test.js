// De geldtafel en de weegschaal deden hetzelfde: allebei lieten ze cash, pot en schuld
// zien en allebei gingen ze over de €1.000. Nu heeft elk één taak. De tafel is het
// boekhouden (geld verplaatsen, huur, schuld); de weegschaal is de keuze, en die staat
// als voorwerp op de tafel: je pakt hem pas als je genoeg hebt.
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
  check('de tafel heet de geldtafel', html.includes('header("De geldtafel"'));
  check('de oude dubbeling is weg', html.includes('op zak en') === false);
  check('de weegschaal staat op de tafel', html.includes('Zet je geld op de weegschaal'));
  check('de hub noemt de tafel', html.includes('Thuis: de geldtafel'));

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
  const tafel = () => ev('buttons = []; renderHomeMoney()');
  const labels = () => String(ev("buttons.map(b=>b.label).join(' | ')"));

  // 1. De tafel doet het boekhouden: pot, huur, schuld — en verder niets over de keuze.
  ev("sceneTests.launch('homeMoney'); game.city = 'Sluisdam'; game.cash = 120; game.pot = 0; game.debt = 50");
  tafel();
  check('geld in de pot', labels().includes('Stop €50 in de spaarpot'));
  check('huur betalen', labels().includes('Betaal €15 huur'), labels().slice(0, 120));
  check('schuld aflossen', labels().includes('Los schuld af'));

  // 2. Zolang je niet genoeg hebt, zegt de weegschaal hoeveel er nog mist — en hij weegt niet.
  check('de weegschaal zegt wat er mist', labels().includes('De weegschaal · nog €880 te gaan'), labels());
  ev("buttons.find(b=>b.label.includes('De weegschaal')).action()");
  check('zonder €1.000 geen keuze', ev('game.screen') === 'homeMoney', String(ev('game.screen')));

  // 3. Met genoeg geld opent de weegschaal vanaf de tafel.
  ev("game.cash = 1200; game.pot = 0");
  tafel();
  check('de weegschaal is nu te pakken', labels().includes('Zet je geld op de weegschaal'), labels());
  ev("buttons.find(b=>b.label.includes('Zet je geld op de weegschaal')).action()");
  check('je staat bij de weegschaal', ev('game.screen') === 'choice', String(ev('game.screen')));

  // 4. De weegschaal somt niet nog eens alle balansen op: hij weegt.
  ev('buttons = []; renderChoice(); render()');
  await new Promise(r => setTimeout(r, 400));
  const verhaal = String(ev("currentStory.paragraphs.join(' ')"));
  check('links staat het festival', verhaal.includes('Links: het festival'), verhaal.slice(0, 70));
  check('rechts staat je leven', verhaal.includes('Rechts: je leven'));
  check('de weegschaal noemt het verschil', verhaal.includes('Op de weegschaal: €1.200'), verhaal.slice(0, 160));
  check('en zegt dat het kan', verhaal.includes('Genoeg voor allebei'));
  check('geen tweede balansenlijst', verhaal.includes('in de spaarpot') === false);

  // 5. En je kunt terug naar de tafel.
  check('terug naar de tafel', labels().includes('Laat het nog even liggen'), labels().slice(0, 110));
  ev("buttons.find(b=>b.label.includes('Laat het nog even liggen')).action()");
  check('je staat weer bij de tafel', ev('game.screen') === 'homeMoney', String(ev('game.screen')));

  // 6. Te weinig voor het leven: de weegschaal zegt hoeveel.
  ev("game.cash = 1000; game.pot = 0; game.debt = 1200; game.screen = 'choice'; buttons = []; renderChoice(); render()");
  await new Promise(r => setTimeout(r, 400));
  const krap = String(ev("currentStory.paragraphs.join(' ')"));
  check('de weegschaal rekent het tekort uit', /te weinig voor je leven/.test(krap), krap.slice(0, 160));

  check('geen fouten in de console', fouten.length === 0, fouten.slice(0, 2).join(' | '));
  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
