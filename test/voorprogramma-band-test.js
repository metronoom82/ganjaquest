// Het voorprogramma Dreadlock Kitten speelt op hetzelfde podium als Mais, maar met
// eigen sprite-personages: een dreadlock-kitty als zanger, twee gitaren, bas, drums
// en turn-tables (de line-up van Dreadlock Pussy). Alleen in het Japans te zien.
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
  // 1. De band heeft eigen sprites; de zanger is de kitty, niet de maïskolf.
  const sprites = ['dk-zanger', 'dk-gitaar', 'dk-gitaar2', 'dk-bas', 'dk-drums', 'dk-dj'];
  for (const naam of sprites) {
    const pad = path.join(spel, 'sprites', naam + '.webp');
    const bestaat = fs.existsSync(pad);
    check(`sprite ${naam}.webp`, bestaat && fs.statSync(pad).size > 4000, bestaat ? fs.statSync(pad).size + 'B' : 'mist');
  }
  const bron = fs.readFileSync(path.join(spel, 'voorprogramma-optreden.js'), 'utf8');
  check('zes eigen personages in de opstelling', (bron.match(/key: '/g) || []).length === 6);
  check('de zanger is de dreadlock-kitty', bron.includes("zanger: 'sprites/dk-zanger.webp'"));
  check('geen koren-sprites in de voorprogramma-band', !/sprites\/koren-/.test(bron));
  check('hetzelfde podium als Mais', bron.includes("stage: 'achtergronden-herstel/koren-finale.webp'"));
  check('twee gitaren, bas, drums en turn-tables',
    ['gitaar', 'gitaar2', 'bas', 'drums', 'dj'].every(k => bron.includes(`key: '${k}'`)));

  // 2. De module hangt in het spel.
  const html = fs.readFileSync(file, 'utf8');
  check('module ingeladen', html.includes('voorprogramma-optreden.js?v=1'));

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

  check('voorprogramma heeft een API', ev("!!(window.voorprogramma && window.voorprogramma.open && window.voorprogramma.close)"));

  // 3. In het Nederlands is er geen voorprogramma.
  ev("sceneTests.launch('festival'); festivalTerrein = true");
  ev("window.gameI18n?.setLanguage?.('nl',{persist:false}); renderFestival()");
  check('in het Nederlands geen Dreadlock Kitten', ev("buttons.some(b=>b.label.includes('Dreadlock Kitten'))") === false);

  // 4. In het Japans: ontmoeten, dan kijken.
  ev("window.gameI18n?.setLanguage?.('ja',{persist:false}); renderFestival()");
  check('na ontmoeten een kijk-knop', ev("buttons.some(b=>b.label.includes('Ontmoet het voorprogramma'))") === true);
  ev("buttons.find(b=>b.label.includes('Ontmoet het voorprogramma')).action(); renderFestival()");
  check('bandnaam in het verhaal', String(ev("game.log")).includes('Dreadlock Kitten'), String(ev('game.log')).slice(0, 60));
  check('kijk-knop verschijnt', ev("buttons.some(b=>b.label.includes('Kijk hoe Dreadlock Kitten speelt'))") === true,
    ev("buttons.map(b=>b.label).join(' | ')").slice(0, 90));

  // 5. De knop opent het podium met de band.
  ev("buttons.find(b=>b.label.includes('Kijk hoe Dreadlock Kitten speelt')).action()");
  check('voorprogramma-gezien onthouden', ev("game.favors.has('voorprogramma-gezien')") === true);
  check('het podium is open', ev('window.voorprogramma.isOpen()') === true);
  check('het doek staat in het spel', ev("document.getElementById('dkStageWrap').hidden") === false);
  check('de band staat op het doek', ev("document.getElementById('dkStage').dataset.band") === 'Dreadlock Kitten');
  check('het doek toont alle zes lagen', ev("document.getElementById('dkStage').dataset.layers") === 'drums,dj,gitaar,zanger,gitaar2,bas',
    String(ev("document.getElementById('dkStage').dataset.layers")));
  check('de demo blijft te vragen', ev("buttons.some(b=>b.label.includes('demo'))") === true);

  // 6. Sluiten kan met de knop en met Escape.
  ev("document.getElementById('dkStageKlaar').click()");
  check('klaar-knop sluit het doek', ev('window.voorprogramma.isOpen()') === false);
  ev("buttons.find(b=>b.label.includes('Kijk hoe Dreadlock Kitten speelt')).action()");
  check('opnieuw te openen', ev('window.voorprogramma.isOpen()') === true);
  // In jsdom slikt het startscherm alle keydowns; de Escape-route staat daarom in de bron.
  const escapeBron = fs.readFileSync(path.join(spel, 'voorprogramma-optreden.js'), 'utf8');
  check('Escape sluit het doek (capture op window)',
    /addEventListener\('keydown'[\s\S]{0,300}?Escape[\s\S]{0,160}?sluit\(\)/.test(escapeBron));
  ev('window.voorprogramma.close()');
  check('sluiten kan ook via de API', ev('window.voorprogramma.isOpen()') === false);

  // 7. De enige achterdeur is een hack in de pc, en alleen devs weten ervan.
  const dosBron = fs.readFileSync(path.join(spel, 'home-dos.js'), 'utf8');
  check('de pc kent het verborgen commando DK', /\['DK','DREADLOCK','KITTEN'\]\.includes\(command\)/.test(dosBron));
  check('DK opent het voorprogramma', /DK[\s\S]{0,400}window\.voorprogramma\?\.open/.test(dosBron));
  check('DK staat niet in HELP', !/HELP'\)\{print\(root,[^)]*DK/.test(dosBron) && !/WINAMP  RADIO  GANJA[^']*DK/.test(dosBron));
  check('DK staat niet in de bestandslijst', !/dirs=\{[^}]*DK\.EXE/.test(dosBron));
  check('geen url-truc meer', !/location\.hash/.test(bron));

  ev("sceneTests.launch('home')");
  await new Promise(r => setTimeout(r, 300));
  ev('window.homeComputer.open()');
  await new Promise(r => setTimeout(r, 300));
  check('de pc gaat open', ev("!!document.getElementById('homeDosInput')") === true);
  ev("(function(){var f=document.getElementById('homeDosForm'),i=document.getElementById('homeDosInput');i.value='DK';f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));})()");
  await new Promise(r => setTimeout(r, 700));
  check('DK zet de band op het podium', ev('window.voorprogramma.isOpen()') === true);

  check('geen fouten in de console', fouten.length === 0, fouten.slice(0, 2).join(' | '));
  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
