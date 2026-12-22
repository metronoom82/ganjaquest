// Van achter het doek naar de cd: onstage is de voorwaarde, en de cd is de beloning
// die in je rugzak en in Winamp opduikt.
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

  // 1. De podiumknop verschijnt pas na de joint backstage.
  ev("sceneTests.launch('festival')");
  const zonder = ev("(()=>{ festivalTerrein = true; buttons = []; renderFestival(); return buttons.some(b=>b.label.includes('podium op')); })()");
  check('zonder backstage geen podiumknop', zonder === false);
  ev("game.favors.add('backstage-joint'); festivalTerrein = true; buttons = []; renderFestival()");
  check('met backstage wel een podiumknop', ev("buttons.some(b=>b.label.includes('podium op'))") === true);

  // 2. Het podium op levert de cd op.
  ev("buttons.find(b=>b.label.includes('podium op')).action()");
  check('je bent onstage geweest', ev("game.favors.has('onstage')") === true);
  check('de cd is van jou', ev("game.favors.has('reward:mais-cd')") === true);

  // 3. De cd hangt aan onstage, niet aan zomaar het einde halen.
  //    rememberMais() draait binnen sync() en slaat testmodus over, dus we toetsen de
  //    regel zelf: alleen een eindscherm zonder onstage mag de cd niet opleveren.
  const audio = fs.readFileSync(path.resolve(__dirname, '../Spel/game-audio.js'), 'utf8');
  check('de cd-regel hangt aan onstage', /const earned=g\.favors\?\.has\('reward:mais-cd'\)\|\|g\.favors\?\.has\('onstage'\)/.test(audio));
  check('het eindscherm alleen is geen voorwaarde meer', !/g\.screen==='end'&&!!g\.ending/.test(audio));
  check('rememberMais bewaart de cd buiten de testmodus', /ganja-mais-unlocked-v1/.test(audio));

  // 4. Winamp en de rugzak kennen de cd (regressiewacht op de koppeling).
  const winamp = fs.readFileSync(path.resolve(__dirname, '../Spel/home-winamp.js'), 'utf8');
  const rugzak = fs.readFileSync(path.resolve(__dirname, '../Spel/rugzak-closeup.js'), 'utf8');
  check('Winamp kent de cd', winamp.includes('reward:mais-cd'));
  check('de rugzak kent de cd', rugzak.includes('reward:mais-cd'));
  check('het nummer is het podiumnummer', fs.readFileSync(path.resolve(__dirname, '../Spel/game-audio.js'), 'utf8').includes("koren:'koren-blind'"));

  check('geen fouten in de console', fouten.length === 0, fouten.slice(0, 2).join(' | '));
  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
