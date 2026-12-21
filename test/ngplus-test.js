// NG+ uit de bijbel: opnieuw beginnen met skillz en foto, geld en vlaggen weer op nul.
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

  // Een uitgespeelde run met van alles op zak.
  ev("sceneTests.launch('end')");
  ev(`(()=>{
    game.ending = 'Je haalde de kust.';
    game.skills = new Set(['talk','board']);
    game.practice = { talk: 4, board: 3 };
    game.stats = { S: 7, T: 6, O: 5, N: 5, E: 4, D: 4 };
    game.photo = 'Festival';
    game.hasVlinder = true;
    game.cash = 240; game.pot = 900; game.debt = 50; game.week = 9;
    game.contacts = new Set(['Bikkel','Toeter']);
    game.invited = new Set(['Bikkel','Toeter']);
    game.festivalFound = new Set(['Bikkel']);
    game.journey = { stage:'done', delay:0, fines:0, helped:false };
    renderEnd();
  })()`);
  check('het eindscherm biedt NG+', ev("buttons.some(b=>b.label.includes('NG+'))") === true);

  ev("buttons.find(b=>b.label.includes('NG+')).action()");
  check('je begint thuis', ev('game.screen') === 'home', ev('game.screen'));
  check('skillz zijn bewaard', ev("[...game.skills].sort().join(',')") === 'board,talk', ev("[...game.skills].join(',')"));
  check('oefening is bewaard', ev('game.practice.talk') === 4);
  check('aanleg is bewaard', ev('game.stats.S') === 7, 'S ' + ev('game.stats.S'));
  check('de foto is bewaard', ev('game.photo') === 'Festival', ev('game.photo'));
  check('Vlinder bestaat nog', ev('game.hasVlinder') === true);
  check('geld is gereset', ev('game.cash') === 0 && ev('game.pot') === 0, `cash ${ev('game.cash')} pot ${ev('game.pot')}`);
  check('schuld staat terug op de beginschuld', ev('game.debt') === ev('INITIAL_STATE.debt'), `schuld ${ev('game.debt')} van ${ev('INITIAL_STATE.debt')}`);
  check('de week begint opnieuw', ev('game.week') === 1, 'week ' + ev('game.week'));
  check('vlaggen zijn gereset', ev("game.favors.has('onstage')") === false && ev('game.festivalFound.size') === 0);
  check('de ronde staat in de vlaggen', ev("[...game.favors].some(f=>f.startsWith('ngplus:'))") === true, ev('[...game.favors]'));
  check('de tweede ronde telt door', ev("(()=>{ game.screen='end'; renderEnd(); buttons.find(b=>b.label.includes('NG+')).action(); return [...game.favors].find(f=>f.startsWith('ngplus:')); })()") === 'ngplus:3');

  check('geen fouten in de console', fouten.length === 0, fouten.slice(0, 2).join(' | '));
  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
