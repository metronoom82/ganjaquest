// De worpen (§5) en de stat-cap. Het laatste scheve punt uit docs/BALANS.md: de
// zwaarste DC was 20 terwijl een volleerde speler +17 haalt — die worp was dus 90%.
// De ladder loopt nu tot DC 22, zodat ook een doorgewinterde speler moet rollen.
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
  const ladder = [...html.matchAll(/\["[^"]+", \d, (\d+)\]/g)].map(m => Number(m[1]));
  check('vijf tricks met oplopende DC', ladder.length === 5 && ladder.every((dc, i) => i === 0 || dc > ladder[i - 1]), ladder.join('·'));
  check('de zwaarste trick is DC 22', ladder[4] === 22, String(ladder[4]));
  check('stijgen in stappen van twee tot vier', String(ladder) === '8,10,14,18,22', String(ladder));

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

  // 1. De aanleg stopt bij 15, de skillbonus komt er daarna bij (+2): nooit meer dan +17.
  ev("game.stats.T = 99; game.skills.add('board')");
  ev("skillCheck('T','board',99,'test')");
  check('aanleg stopt bij 15', ev('game.checkHistory.at(-1).base') === 15, String(ev('game.checkHistory.at(-1).base')));
  check('de skill geeft +2', ev('game.checkHistory.at(-1).perk') === 2);
  check('het maximum is +17', ev('game.checkHistory.at(-1).base + game.checkHistory.at(-1).perk') === 17);

  // 2. De zwaarste worp (DC 22) lukt een volleerde speler in ±80% van de gevallen, en
  //    is dus geen automatisme meer.
  // Let op: skillCheck oefent ook, dus de aanleg zou tijdens het meten groeien.
  const meet = (dc) => {
    let ok = 0;
    const stat = ev('game.stats.T'), skill = ev("game.skills.has('board')");
    const zet = () => ev(`game.stats.T = ${stat}; game.practice.board = 0; ${skill ? "game.skills.add('board')" : "game.skills.delete('board')"}`);
    for (let i = 0; i < 800; i++) {
      // Ook de skill en de oefenteller terugzetten, anders leert de meting zichzelf aan.
      zet();
      if (ev(`skillCheck('T','board',${dc},'test')`)) ok++;
    }
    ev(`game.stats.T = ${stat}`);
    return ok / 800;
  };
  const hoog = meet(22);
  check('DC 22 met +17 lukt ±80%', hoog > 0.74 && hoog < 0.86, hoog.toFixed(3));
  const laag = meet(8);
  check('DC 8 met +17 lukt bijna altijd', laag > 0.95, laag.toFixed(3));

  // 3. Voor een beginner is de ladder een echte keuze: DC 8 is te doen, DC 22 niet.
  ev("game.stats.T = 5; game.skills.delete('board')");
  const beginnerHoog = meet(22);
  check('DC 22 met +5 lukt zelden', beginnerHoog < 0.28, beginnerHoog.toFixed(3));
  const beginnerLaag = meet(8);
  check('DC 8 met +5 lukt bijna altijd', beginnerLaag > 0.85, beginnerLaag.toFixed(3));

  // 4. De skate-scène gebruikt dezelfde ladder (bron, want de tricks zijn knoppen).
  check('de trick-run leest de DC uit de trick', html.includes("skillCheck(\"T\",\"board\",t[2],t[0])"));

  check('geen fouten in de console', fouten.length === 0, fouten.slice(0, 2).join(' | '));
  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
