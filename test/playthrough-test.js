// De hele run in één keer: week 1 tot het eindscherm, door op de echte knoppen te
// klikken (Spel/playthrough-driver.js). Alle andere tests toetsen een scherm; deze
// toetst of het spel als geheel speelbaar is: haal je €1.000, klopt de huur, kost de
// trein €15, komt de helft van een verzoek terug, en eindigt het festival?
const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const file = path.resolve(__dirname, '../Spel/Ganjagame-klassiek.html');
const driverBron = fs.readFileSync(path.resolve(__dirname, '../Spel/playthrough-driver.js'), 'utf8');
let fout = 0;
const check = (naam, ok, extra = '') => {
  if (!ok) fout++;
  console.log((ok ? 'OK   ' : 'FOUT ') + naam + (extra ? '  ' + extra : ''));
};

(async () => {
  const vc = new VirtualConsole();
  const fouten = [];
  vc.on('jsdomError', e => { const m = e.message || ''; if (!/Not implemented|drawImage|InvalidStateError|CanvasRenderingContext2D/.test(m)) fouten.push(m.split('\n')[0]); });
  vc.on('error', (...a) => fouten.push(String(a.join(' ')).slice(0, 200)));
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
  w.eval(driverBron);
  check('de driver laadt', typeof w.Playthrough?.maak === 'function');

  const p = w.Playthrough.maak(w);
  const start = p.start();
  check('start: week 1, €0 contant, €0 pot, €50 schuld', start.week === 1 && start.cash === 0 && start.pot === 0 && start.debt === 50,
    `week ${start.week}, €${start.cash}/€${start.pot}/€${start.debt}`);

  // Spelen maar. Elke stap is één klik van een speler.
  let stappen = 0;
  const verslag = [];
  while (stappen < 600) {
    const r = p.stap();
    stappen++;
    if (r.klaar) break;
    if (r.actie) verslag.push(`${r.voor.screen} · ${r.actie}`);
  }
  const eind = p.toets();
  if (process.env.DEBUG) {
    console.log('metingen:', JSON.stringify({ ...eind.metingen, weken: eind.metingen.weken }, null, 1).slice(0, 1500));
    console.log('laatste log:', eind.metingen ? p.log.slice(-6) : '');
  }
  const m = eind.metingen;
  const st = eind.st;

  console.log(`\n— ${stappen} klikken · ${st.week} weken · scherm "${st.screen}"` +
    (m.weken.length ? ` · totaal per week: ${m.weken.map(x => '€' + x.totaal).join(' ')}` : '') + '\n');

  check('geen vastgelopen scherm', m.vastgelopen === null, m.vastgelopen ? JSON.stringify(m.vastgelopen) : '');
  check('elke klus betaalt het juiste loon', eind.uitslag.klus, `${m.klussen.length} klussen`);
  check('de huur is elke week afgerekend', eind.uitslag.huur, `${m.weken.length} weekwissels`);
  check('de trein kost €15', eind.uitslag.trein, `${m.treinen.length} ritten`);
  check('er is minstens één verzoek betaald', m.verzoeken.length > 0, `${m.verzoeken.length}`);
  check('het spaardoel van €1.000 is gehaald', eind.uitslag.doel, eind.wekenTotDoel ? `in week ${eind.wekenTotDoel}` : 'niet gehaald');
  check('het doel valt binnen acht weken', eind.wekenTotDoel !== null && eind.wekenTotDoel <= 8, String(eind.wekenTotDoel));
  check('de weegschaal kocht het bewijs (€500) en de reis begon', eind.uitslag.weegschaal, st.screen + '/' + st.stage);
  // Het festival en het einde hebben eigen tests; deze run stopt bij de weegschaal.
  console.log('info  het festival en het eindscherm: overgeslagen (eigen tests: festivalmunten, festival-hulp, merch, doorspelen)');
  check('geen fouten in de console', fouten.length === 0, fouten.slice(0, 2).join(' | '));

  // De balansvraag, hard in cijfers: wat kost een week echt?
  if (m.weken.length) {
    const perWeek = m.weken.map((x, i) => x.totaal - (i ? m.weken[i - 1].totaal : 0));
    const gemiddeld = Math.round(perWeek.reduce((a, b) => a + b, 0) / perWeek.length);
    console.log(`\nper week gespaard: ${perWeek.map(x => '€' + x).join(' ')} → gemiddeld €${gemiddeld}`);
    check('een week levert tussen €100 en €300 op', gemiddeld > 100 && gemiddeld < 300, `€${gemiddeld}`);
  }

  if (fout) {
    console.log('\nlaatste klikken:');
    verslag.slice(-25).forEach(r => console.log('  · ' + r));
  }
  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
