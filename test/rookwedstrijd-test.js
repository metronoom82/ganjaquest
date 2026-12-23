// De rookwedstrijd op het festival: €3 inleg, één worp op steady hands, €9 als de
// joint heel blijft. Eén keer per festival, en het geld gaat echt van je contant af.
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
  check('de wedstrijd zit in het festival', html.includes('rookwedstrijd'));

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
  // render() in dit spel is een wrapper die de knoppen niet opnieuw opbouwt;
  // renderFestival() met een lege lijst doet dat wel.
  const toon = () => ev('buttons = []; renderFestival()');

  ev("sceneTests.launch('festival'); festivalTerrein = true");

  // 1. Zonder muntjes geen inleg: de knop zegt wat je nodig hebt en er gebeurt niets.
  ev("game.festivalCoins = 0"); toon();
  check('zonder munten staat de prijs in de knop', ev("buttons.some(b=>b.label.includes('Rookwedstrijd · eerst 6 munten'))") === true,
    ev("buttons.map(b=>b.label).join(' | ')").slice(0, 70));
  ev("buttons.find(b=>b.label.toLowerCase().includes('rookwedstrijd')).action()"); toon();
  check('zonder munten geen worp', ev('game.checkHistory.length') === 0);
  check('zonder muntjes geen vlag', ev("game.favors.has('rookwedstrijd')") === false);
  check('nog steeds te proberen', ev("buttons.some(b=>b.label.includes('Rookwedstrijd'))") === true);

  // 2. Met muntjes: €3 eraf, één worp, en €9 erbij als de handen steady zijn.
  //    (D hoog zetten maakt de worp zeker goed; de kans zelf is een d20.)
  ev("game.festivalCoins = 10; game.stats.D = 40; game.checkHistory.length = 0"); toon();
  check('met munten heet de knop anders', ev("buttons.some(b=>b.label.includes('Doe mee aan de rookwedstrijd (6 munten)'))") === true);
  ev("buttons.find(b=>b.label.includes('Rookwedstrijd')||b.label.includes('rookwedstrijd')).action()");
  check('één worp geregistreerd', ev('game.checkHistory.length') === 1);
  check('de worp gaat over steady hands', String(ev("game.checkHistory[0].stat")) === 'D', String(ev("game.checkHistory[0].stat")));
  check('de worp is gelukt', ev("game.favors.has('rookwedstrijd-gewonnen')") === true);
  check('inleg eraf, prijs erbij: 22 munten', ev('game.festivalCoins') === 22, String(ev('game.festivalCoins')));
  check('de praatregel noemt de wedstrijd', String(ev('game.log')).toLowerCase().includes('rookwedstrijd'),
    String(ev('game.log')).slice(0, 70));

  // 3. Eén keer per festival.
  toon();
  check('de wedstrijd is daarna op', ev("buttons.some(b=>b.label.toLowerCase().includes('rookwedstrijd'))") === false);

  check('geen fouten in de console', fouten.length === 0, fouten.slice(0, 2).join(' | '));
  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
