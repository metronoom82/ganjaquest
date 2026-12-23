// Twee modi (§2): vrijspelen kent geen deadline, hardcore eindigt in week 9 als je
// het festival dan niet gehaald hebt. De keuze staat op het introscherm en blijft
// bewaard in de save (oude saves krijgen 'vrij').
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
  check('de modus bestaat', html.includes('mode: "vrij"'));
  check('oude saves krijgen vrijspelen', html.includes("d.mode===undefined"));
  check('alleen twee modi toegestaan', html.includes("['vrij','hardcore'].includes(d.mode)"));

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
  const toonIntro = () => ev('buttons = []; renderIntro()');
  const labels = () => String(ev("buttons.map(b=>b.label).join(' | ')"));

  // 1. Standaard vrijspelen; de knop wisselt en zegt wat het betekent.
  ev("game.mode = 'vrij'"); toonIntro();
  check('standaard vrijspelen', labels().includes('Speelmodus: vrijspelen'), labels().slice(0, 100));
  ev("buttons.find(b=>b.label.includes('Speelmodus')).action()");
  check('wisselen zet hardcore', ev("game.mode") === 'hardcore', String(ev('game.mode')));
  toonIntro();
  check('de knop vertelt de deadline', labels().includes('week 6 is de laatste'), labels().slice(0, 100));
  ev("buttons.find(b=>b.label.includes('Speelmodus')).action()");
  check('terug naar vrijspelen', ev("game.mode") === 'vrij');

  // 2. Hardcore: week 6 voorbij betekent einde.
  ev("game.mode = 'hardcore'; game.week = 6; game.favors.delete('na-festival'); game.cash = 100; game.rentPaidWeek = 0");
  ev("endWeek()");
  check('na week 6 is de run voorbij', ev("game.screen") === 'endingLife', String(ev('game.screen')));
  // En de huur is in hardcore €20 in plaats van €15: dezelfde week, minder over.
  check('hardcore-huur is €20', ev("game.mode='hardcore'; huur()") === 20, String(ev("huur()")));
  check('gewone huur is €15', ev("game.mode='vrij'; huur()") === 15, String(ev("huur()")));
  ev("game.mode='hardcore'; game.cash = 100; game.rentPaidWeek = 0; payRent()");
  check('betalen kost €20', ev('game.cash') === 80, String(ev('game.cash')));
  check('het einde noemt de deadline', String(ev('game.ending')).includes('deadline'), String(ev('game.ending')).slice(0, 70));

  // 3. Vrijspelen: geen einde, je gaat gewoon door.
  ev("game.mode = 'vrij'; game.week = 9; game.cash = 100; game.rentPaidWeek = 0; game.screen = 'hub'");
  ev("endWeek()");
  check('vrijspelen loopt door', ev("game.screen") === 'hub', String(ev('game.screen')));
  check('de week telt wel gewoon', ev('game.week') === 10, String(ev('game.week')));

  // 4. Wie het festival al gehaald heeft, loopt in hardcore niet tegen de deadline aan.
  ev("game.mode = 'hardcore'; game.week = 9; game.favors.add('na-festival'); game.cash = 100; game.rentPaidWeek = 0; game.screen = 'hub'");
  ev("endWeek()");
  check('na het festival geen deadline-einde', ev("game.screen") === 'hub', String(ev('game.screen')));

  // 5. Oude save zonder modus.
  const oud = String(ev("(()=>{const d={...saveEnvelope().data}; delete d.mode; try{return 'ok:'+validateSave({format:'budmaster-prime',version:1,data:d}).mode}catch(e){return 'fout:'+e.message}})()"));
  check('oud savebestand wordt vrijspelen', oud === 'ok:vrij', oud);

  check('geen fouten in de console', fouten.length === 0, fouten.slice(0, 2).join(' | '));
  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
