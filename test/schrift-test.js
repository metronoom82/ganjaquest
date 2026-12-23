// Het Schrift (§8): het notitieboek waarin je ziet wat je leerde, waar je was en hoe
// je worpen afliepen. Openen met J of via de knop in de hub. Geen mechanic, geen save.
const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const file = path.resolve(__dirname, '../Spel/Ganjagame-klassiek.html');
const spel = path.resolve(__dirname, '../Spel');
let fout = 0;
const check = (naam, ok, extra = '') => {
  if (!ok) fout++;
  console.log((ok ? 'OK   ' : 'FOUT ') + naam + (extra ? '  ' + extra : ''));
};

(async () => {
  const html = fs.readFileSync(file, 'utf8');
  check('het schrift hangt in het spel', html.includes('schrift-closeup.js?v=1'));
  check('er is een knop in de hub', html.includes('Sla je schrift open (J)'));
  const bron = fs.readFileSync(path.join(spel, 'schrift-closeup.js'), 'utf8');
  check('de J-toets opent het', /key\.toLowerCase\(\) !== 'j'/.test(bron));
  check('het schrift leest de checkgeschiedenis', bron.includes('checkHistory'));
  check('het schrift schrijft niets op in de save', !/favors\.add|localStorage/.test(bron));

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
  const tekst = () => String(ev("(document.getElementById('schriftInhoud')||{}).textContent||''"));

  check('het schrift heeft een API', ev("!!(window.schrift && window.schrift.open && window.schrift.close)"));

  // 1. Openen, met een echte worp erin.
  ev("sceneTests.launch('festival'); festivalTerrein = true; game.week = 3; game.clockSlots = 7; game.checkHistory.length = 0; game.festivalCoins = 20; game.stats.D = 40");
  ev("buttons = []; renderFestival(); buttons.find(b=>b.label.toLowerCase().includes('rookwedstrijd')).action()");
  check('er is een worp om op te schrijven', ev('game.checkHistory.length') === 1);
  ev('window.schrift.open()');
  check('het schrift staat open', ev('window.schrift.isOpen()') === true);
  check('de worp staat erin', tekst().includes('rookwedstrijd'), tekst().slice(0, 90));
  check('met de uitslag erbij', /gelukt|mislukt/.test(tekst()));
  check('je aanleg staat erin', tekst().includes('Bescherming'), tekst().slice(0, 120));
  check('de week en het moment staan erin', /week 3/.test(tekst()), tekst().slice(0, 70));

  // 2. Sluiten met de knop en met Escape.
  ev("document.getElementById('schriftKlaar').click()");
  check('de knop sluit het schrift', ev('window.schrift.isOpen()') === false);
  ev('window.schrift.open()');
  check('opnieuw te openen', ev('window.schrift.isOpen()') === true);
  const escapeBron = bron;
  check('Escape sluit het (capture op window)', /addEventListener\('keydown'[\s\S]{0,300}?Escape[\s\S]{0,140}?sluit\(\)/.test(escapeBron));
  ev('window.schrift.close()');
  check('sluiten kan ook via de API', ev('window.schrift.isOpen()') === false);

  // 3. Ook zonder geschiedenis opent het zonder fouten.
  ev("game.checkHistory.length = 0; window.schrift.open()");
  check('leeg schrift zegt dat het leeg is', tekst().includes('Nog geen worpen'), tekst().slice(0, 90));
  ev('window.schrift.close()');

  check('geen fouten in de console', fouten.length === 0, fouten.slice(0, 2).join(' | '));
  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
