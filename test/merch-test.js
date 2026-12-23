// Merch (§9): bij het kraampje op het terrein koop je een Koren-shirt van €6. Het
// shirt gaat mee naar huis: het staat in je rugzak en op het eindscherm.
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
  check('de kraam zit in het spel', html.includes('reward:koren-shirt'));
  check('de rugzak kent het shirt', fs.readFileSync(path.resolve(__dirname, '../Spel/rugzak-closeup.js'), 'utf8').includes("reward:koren-shirt"));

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
  ev("game.favors.delete('reward:koren-shirt')");

  // 1. Zonder muntjes staat de prijs in de knop en gebeurt er niets.
  ev("game.festivalCoins = 2"); toon();
  check('de kraam staat op het terrein', labels().includes('Koren-shirt (16 munten) · eerst munten'), labels().slice(0, 120));
  ev("buttons.find(b=>b.label.includes('Koren-shirt')).action()"); toon();
  check('zonder munten geen shirt', ev("game.favors.has('reward:koren-shirt')") === false);
  check('zonder munten niets betaald', ev('game.festivalCoins') === 2);

  // 2. Met muntjes: 16 munten (€8) eraf, shirt erbij.
  ev("game.festivalCoins = 20"); toon();
  check('met munten heet de knop anders', labels().includes('Koop een Koren-shirt bij het kraampje (16 munten)'));
  ev("buttons.find(b=>b.label.includes('Koren-shirt')).action()"); toon();
  check('shirt gekocht', ev("game.favors.has('reward:koren-shirt')") === true);
  check('16 munten betaald', ev('game.festivalCoins') === 4, String(ev('game.festivalCoins')));
  check('maar één keer', labels().includes('Koren-shirt') === false);

  // 3. Het shirt staat in de rugzak.
  const rugzak = String(ev("JSON.stringify(window.bagCloseup.items().map(i=>[i.id,i.label]))"));
  check('de rugzak heeft het shirt', rugzak.includes('koren-shirt'), rugzak.slice(0, 90));

  // 4. En op het eindscherm.
  ev("setScreen('endingFestival'); render()");
  await new Promise(r => setTimeout(r, 450));
  check('eindscherm noemt het shirt', String(ev("currentStory.paragraphs.join(' ')")).includes('regen en diesel'));

  check('geen fouten in de console', fouten.length === 0, fouten.slice(0, 2).join(' | '));
  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
