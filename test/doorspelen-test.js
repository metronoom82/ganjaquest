// De beloning uit de bijbel: na het einde bestaat de wereld nog en speel je door.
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

  ev("sceneTests.launch('end')");
  ev("game.ending='Je haalde de kust.'; game.journey={stage:'done',delay:0,fines:0,helped:false}; game.invited=new Set(['Bikkel','Toeter']); renderEnd()");
  check('het eindscherm heeft een doorspeelknop', ev("buttons.some(b=>b.label.includes('doorspelen'))") === true, ev("buttons.map(b=>b.label).join(' | ')"));
  check('en nog steeds opnieuw beginnen', ev("buttons.some(b=>b.label.includes('Begin opnieuw'))") === true);

  ev("buttons.find(b=>b.label.includes('doorspelen')).action(); render()");
  check('je speelt verder', ev('game.screen') === 'hub', ev('game.screen'));
  check('je bent weer thuis', ev('game.city') === 'Sluisdam', ev('game.city'));
  check('de zomer is onthouden', ev("game.favors.has('na-festival')") === true);
  check('je uitnodigingen blijven staan', ev("game.invited.has('Bikkel')") === true);
  // De hub tekent zijn tekst op canvas, dus die lezen we uit de bron in plaats van de DOM.
  const bron = require('fs').readFileSync(file, 'utf8');
  check('de hub noemt de zomer', bron.includes('De zomer is voorbij. De stad is er nog, en jij ook.'));
  check('met onstage een eigen regel', bron.includes('Je hebt op dat podium gestaan; dat neemt niemand meer weg.'));
  check('de wereld blijft heel bij doorspelen', !/function renderEnd\(\)[\s\S]{0,1200}location\.reload/.test(bron));

  check('geen fouten in de console', fouten.length === 0, fouten.slice(0, 2).join(' | '));
  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
