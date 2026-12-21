// Het weekverzoek uit de bijbel (§8c): één cast-lid per week vraagt om geld,
// betalen groeit vertrouwen en kan een contact opleveren, weigeren kost vertrouwen.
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
  // Vaste dobbelsteen: de eerste uit de pool is Wieltje, €12.
  ev('Math.random = () => 0');

  ev("sceneTests.launch('hub')");
  const startCash = ev('game.cash');
  check('hub geladen', ev("game.screen") === 'hub', 'week ' + ev('game.week'));

  // 1. Een week afsluiten levert een verzoek op. Via de knop, zoals het spel het doet:
  //    de klikhandler voert de actie uit en tekent daarna opnieuw.
  const weekknop = ev('buttons.find(b=>/^Week/.test(b.label))?.label');
  check('de knop om de week af te sluiten bestaat', /^Week/.test(String(weekknop)), String(weekknop));
  ev('buttons.find(b=>/^Week/.test(b.label)).action(); render()');
  const verzoek = ev("[...game.favors].find(f=>f.startsWith('verzoek:'))");
  check('de week eindigt met een verzoek', typeof verzoek === 'string', String(verzoek));
  check('het verzoek komt uit de vaste pool', verzoek === 'verzoek:Wieltje:12', String(verzoek));
  check('de huur is van het geld af', ev('game.cash') === startCash - 15, 'cash ' + ev('game.cash'));
  const knoppen = ev('buttons.map(b=>b.label)');
  check('betalen en weigeren staan klaar', knoppen.some(l => l.startsWith('Betaal')) && knoppen.includes('Weiger'), knoppen.join(' | '));

  // 2. Betalen: geld eraf, vertrouwen erop, contact verdiend.
  const voorBetaling = ev('game.cash');
  ev("buttons.find(b=>b.label.startsWith('Betaal')).action()");
  check('betalen kost het gevraagde bedrag', ev('game.cash') === voorBetaling - 12, 'cash ' + ev('game.cash'));
  check('het verzoek is afgehandeld', ev("[...game.favors].some(f=>f.startsWith('verzoek:'))") === false);
  check('vertrouwen staat op 2', ev("game.rapport['Wieltje']") === 2, 'rapport ' + ev("game.rapport['Wieltje']"));
  check('Wieltje is nu een contact', ev("game.contacts.has('Wieltje')") === true);

  // 3. Weigeren: vertrouwen zakt, er gaat geen geld weg.
  ev("game.favors.add('verzoek:Duit:40'); game.rapport['Duit']=2; setScreen('hub'); render()");
  const voorWeiger = ev('game.cash');
  ev("buttons.find(b=>b.label==='Weiger').action()");
  check('weigeren kost geen geld', ev('game.cash') === voorWeiger);
  check('weigeren kost vertrouwen', ev("game.rapport['Duit']") === 1, 'rapport ' + ev("game.rapport['Duit']"));

  // 4. Betaal je met te weinig contant geld, dan blijft het verzoek staan.
  ev("game.cash=5; game.favors.add('verzoek:Toeter:25'); setScreen('hub'); render()");
  ev("buttons.find(b=>b.label.startsWith('Betaal')).action()");
  check('te weinig geld: het verzoek blijft', ev("[...game.favors].some(f=>f.startsWith('verzoek:Toeter'))") === true);
  check('te weinig geld: niets afgeschreven', ev('game.cash') === 5);

  check('geen fouten in de console', fouten.length === 0, fouten.slice(0, 2).join(' | '));
  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
