// Getimede events (§4): de klok telt momenten (elk bezoek = een half dagdeel) en er
// staat een kleine agenda met momenten die maar één keer bestaan. Ben je op de juiste
// plek op het juiste moment, dan kun je meedoen; anders is het voorbij.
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
  check('de klok bestaat', html.includes('clockSlots: 0') && html.includes('function klok()'));
  check('oude saves krijgen de klok erbij', html.includes('d.clockSlots===undefined'));
  check('de agenda bestaat', html.includes('const AGENDA=['));
  check('drie momenten in de agenda', (html.match(/id:'[a-z-]+', week:/g) || []).length === 3);
  // De klok loopt door over de weken heen, dus een vaste dag in de agenda zou na een
  // paar weken nooit meer vallen. Het event hangt aan week + moment.
  check('de agenda hangt aan het moment, niet aan de dag', /id:'[a-z-]+', week:\d+, dag:/.test(html) === false);
  check('de hub noemt geen weekdagen meer', html.includes('dagen[e.dag-1]') === false);
  check('elk bezoek telt mee', html.includes('function useSpot(s)') && (html.match(/game\.visited\.add\(s\.id\);/g) || []).length === 1);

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
  const toonSpot = () => ev('buttons = []; renderSpot()');
  const labels = () => String(ev("buttons.map(b=>b.label).join(' | ')"));

  // 1. De klok loopt: elk bezoek aan een plek is een half dagdeel.
  ev("sceneTests.launch('spot:metal'); game.clockSlots = 0");
  check('de klok staat op nul', ev('game.clockSlots') === 0);
  check('klok rekent in dag en moment', String(ev("klok().dag + ' ' + klok().moment")) === '1 ochtend',
    String(ev("klok().dag + ' ' + klok().moment")));
  ev("useSpot({id:'metal'})");
  check('bezoek telt als moment', ev('game.clockSlots') === 1);
  check('tweede keer op dezelfde plek telt niet dubbel', ev("useSpot({id:'metal'})") === false);
  check('klok staat nu op middag', ev('klok().moment') === 'middag');

  // 2. Het event van week 2, dag 4, avond in de metalclub: niet nu, wel op het juiste moment.
  ev("sceneTests.launch('spot:metal'); game.week = 2; game.clockSlots = 11; game.favors.delete('event:kelder-sessie')");
  check('klok staat op dag 4 avond', String(ev("klok().dag + ' ' + klok().moment")) === '4 avond',
    String(ev("klok().dag + ' ' + klok().moment")));
  toonSpot();
  check('het event staat klaar', labels().includes('Doe mee: De kelder af'), labels().slice(0, 90));

  // Hetzelfde event valt ook op een andere dag, als het maar avond is: de klok drijft,
  // het moment niet.
  ev("sceneTests.launch('spot:metal'); game.week = 2; game.clockSlots = 2; game.favors.delete('event:kelder-sessie')");
  check('klok staat op dag 1 avond', ev('klok().moment') === 'avond' && ev('klok().dag') === 1);
  toonSpot();
  check('op een andere dag telt het ook', labels().includes('Doe mee: De kelder af'), labels().slice(0, 90));

  ev("sceneTests.launch('spot:metal'); game.week = 2; game.clockSlots = 11; game.favors.delete('event:kelder-sessie')");
  ev("game.week = 3");
  toonSpot();
  check('een week later is het voorbij', labels().includes('De kelder af') === false);

  ev("game.week = 2; game.clockSlots = 0");
  toonSpot();
  check('in de ochtend geen event', labels().includes('De kelder af') === false);
  ev("game.clockSlots = 11");

  // 3. Meedoen levert het moment (en een tientje) op, één keer.
  ev("game.week = 2; game.cash = 20");
  toonSpot();
  ev("buttons.find(b=>b.label.includes('De kelder af')).action()");
  check('het moment is onthouden', ev("game.favors.has('event:kelder-sessie')") === true);
  check('het tientje is binnen', ev('game.cash') === 35, String(ev('game.cash')));
  check('de praatregel vertelt wat je zag', String(ev('game.log')).includes('kelder'), String(ev('game.log')).slice(0, 60));
  toonSpot();
  check('maar één keer', labels().includes('De kelder af') === false);

  // 4. Op de verkeerde plek gebeurt er niets.
  ev("sceneTests.launch('spot:cafe'); game.week = 2; game.clockSlots = 11; game.favors.delete('event:kelder-sessie')");
  toonSpot();
  check('niet in de metalclub: geen event', labels().includes('De kelder af') === false);

  // 5. De agenda van deze week is te zien in de hub (op het doek, dus via de bron).
  check('de hub noemt de agenda', html.includes('Op de agenda:'));
  check('de hub toont de klok', html.includes('dag ${klok().dag}'));

  check('geen fouten in de console', fouten.length === 0, fouten.slice(0, 2).join(' | '));
  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
