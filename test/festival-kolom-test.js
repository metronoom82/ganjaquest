// Het festival heeft twee kanten gekregen: bij je mensen op de camping en op het
// terrein (poort, kraampjes, podium). Deze test bewaakt dat de kolom knoppen in de
// ergste situatie binnen het scherm blijft — 960×540, knoppen vanaf y=118.
const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const file = path.resolve(__dirname, '../Spel/Ganjagame-klassiek.html');
const HOOGTE = 540;
let fout = 0;
const check = (naam, ok, extra = '') => {
  if (!ok) fout++;
  console.log((ok ? 'OK   ' : 'FOUT ') + naam + (extra ? '  ' + extra : ''));
};

(async () => {
  const html = fs.readFileSync(file, 'utf8');
  check('de twee kanten bestaan', html.includes('festivalTerrein'));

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

  // De zwaarste situatie: iedereen uitgenodigd, Vlinder in je leven, backstage geregeld,
  // geld genoeg, Japans (dus ook het voorprogramma), en nog niets gevonden.
  ev(`sceneTests.launch('festival');
      game.invited = new Set(['Bikkel','Wieltje','Toeter','Lepel','Bandje','Vlinder']);
      game.festivalFound = new Set(); game.hasVlinder = true; game.cash = 20;
      game.favors.add('backstage-route'); game.favors.add('backstage-joint');
      window.gameI18n?.setLanguage?.('ja',{persist:false});`);

  const toon = () => ev('buttons = []; renderFestival()');
  const onderkant = () => Number(ev("buttons.length ? Math.max(...buttons.map(b=>b.y+b.h)) : 0"));
  const labels = () => String(ev("buttons.map(b=>b.label).join(' | ')"));

  ev('festivalTerrein = false'); toon();
  check('campingzijde past op het scherm', onderkant() <= HOOGTE, `onderkant ${onderkant()}`);
  check('campingzijde heeft de zoekrijen', labels().includes('Zoek Bikkel'));
  check('campingzijde heeft de poort niet', labels().includes('security') === false);
  check('naar het terrein vanaf de camping', labels().includes('Het terrein op'));
  check('Naar Mais staat er ook', labels().includes('Naar Mais'));

  ev("buttons.find(b=>b.label.includes('Het terrein op')).action()");
  check('de knop zet je op het terrein', ev('festivalTerrein') === true);
  toon();
  check('terreinzijde past op het scherm', onderkant() <= HOOGTE, `onderkant ${onderkant()}`);
  check('terreinzijde heeft de poort', labels().includes('security'));
  check('terreinzijde heeft de wedstrijd', labels().toLowerCase().includes('rookwedstrijd'));
  check('terreinzijde heeft de band', labels().includes('voorprogramma'));
  check('terreinzijde heeft geen zoekrijen', labels().includes('Zoek Bikkel') === false);
  check('Naar Mais staat er ook hier', labels().includes('Naar Mais'));

  ev("buttons.find(b=>b.label.includes('Terug naar je mensen')).action()");
  check('terug naar de camping', ev('festivalTerrein') === false);
  toon();
  check('weer de zoekrijen', labels().includes('Zoek Bikkel'));

  // Ook de drukste campingzijde (niemand gevonden, hulp en Vlinder allebei) blijft kloppen.
  const aantal = Number(ev('buttons.length'));
  check('campingzijde blijft overzichtelijk', aantal <= 12, `${aantal} knoppen`);

  check('geen fouten in de console', fouten.length === 0, fouten.slice(0, 2).join(' | '));
  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
