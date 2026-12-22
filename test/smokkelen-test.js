// Smokkelen en security (§9): je eigen wiet langs de poort krijgen. Lukt het, dan is de
// rookwedstrijd gratis. Word je gepakt, dan sta je buiten de hekken met €3 minder — en is
// er precies één weg terug, die altijd ergens uitkomt.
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
  check('het smokkelen zit in het spel', html.includes('smokkel-binnen') && html.includes('smokkel-gepakt'));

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
  const toon = () => ev('buttons = []; renderFestival()');
  const labels = () => String(ev("buttons.map(b=>b.label).join(' | ')"));

  ev("sceneTests.launch('festival'); festivalTerrein = true");
  ev("game.festivalStage = 0; game.cash = 10; game.stats.N = 40; game.stats.S = 40");
  ev("['smokkel-binnen','smokkel-gepakt','smokkel-terug','rookwedstrijd','rookwedstrijd-gewonnen'].forEach(f=>game.favors.delete(f))");
  toon();

  // 1. De poging staat bij de poort.
  check('poging staat klaar', labels().includes('langs de security'), labels().slice(0, 80));

  // 2. Gelukt: niets betaald, en de rookwedstrijd kost daarna niets meer.
  ev("buttons.find(b=>b.label.includes('langs de security')).action()");
  check('gelukt onthouden', ev("game.favors.has('smokkel-binnen')") === true);
  check('gelukt kost niets', ev('game.cash') === 10, String(ev('game.cash')));
  toon();
  check('rookwedstrijd met eigen wiet', labels().includes('eigen wiet'), labels().slice(0, 120));
  check('geen nieuwe poging meer', labels().includes('langs de security') === false);

  // 3. Gepaakt: eruit, €3 lichter, en alleen de weg terug.
  ev("['smokkel-binnen','smokkel-terug'].forEach(f=>game.favors.delete(f))");
  ev("game.cash = 10; window.skillCheck = () => false");
  toon();
  ev("buttons.find(b=>b.label.includes('langs de security')).action()");
  check('gepakt onthouden', ev("game.favors.has('smokkel-gepakt')") === true);
  check('boete van €3', ev('game.cash') === 7, String(ev('game.cash')));
  ev("window.skillCheck = () => false");
  toon();
  check('buiten de hekken is er één knop', ev('buttons.length') === 1, labels());
  check('die knop is de weg terug', labels().includes('Praat je terug bij de security'), labels());
  check('geen vrienden zoeken zolang je buiten staat', labels().includes('Zoek Bikkel') === false);
  check('geen Naar Mais zolang je buiten staat', labels().includes('Naar Mais') === false);

  // 4. De weg terug komt er altijd, ook als praten mislukt.
  ev("buttons.find(b=>b.label.includes('Praat je terug')).action()");
  check('terug onthouden', ev("game.favors.has('smokkel-terug')") === true);
  toon();
  check('daarna weer het gewone festival', labels().includes('Naar Mais'), labels().slice(0, 80));
  check('het zakje is weg: geen eigen wiet', labels().includes('eigen wiet') === false);

  check('geen fouten in de console', fouten.length === 0, fouten.slice(0, 2).join(' | '));
  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
