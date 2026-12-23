// Festivalmunten (§9): het festival heeft zijn eigen valuta. Bij de poort wissel je
// euro's om (€5 = 10 munten), eten, water, de wedstrijd en het shirt betaal je in
// munten, en wat je overhoudt wissel je terug. Oude saves blijven geldig.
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
  check('het veld bestaat', html.includes('festivalCoins: 0'));
  check('oude saves krijgen het veld erbij', html.includes('d.festivalCoins===undefined'));
  check('munten staan in het verhaalpaneel', html.includes('Munten: ${game.festivalCoins}'));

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
  const toon = () => ev('buttons = []; renderFestival()');
  const labels = () => String(ev("buttons.map(b=>b.label).join(' | ')"));

  ev("sceneTests.launch('festival'); festivalTerrein = true; game.festivalCoins = 0; game.cash = 7");

  // 1. Zonder genoeg contant geen wissel.
  ev("game.cash = 3"); toon();
  check('zonder €5 geen wisselknop', labels().includes('Munten wisselen · eerst €5'), labels().slice(0, 80));
  ev("buttons.find(b=>b.label.includes('Munten wisselen')).action()"); toon();
  check('er is niets gewisseld', ev('game.festivalCoins') === 0 && ev('game.cash') === 3);

  // 2. Wisselen: €5 eraf, 10 munten erbij — en daarna terug ook weer netjes.
  ev("game.cash = 7"); toon();
  ev("buttons.find(b=>b.label.includes('Wissel €5 om')).action()"); toon();
  check('vijf euro eraf', ev('game.cash') === 2, String(ev('game.cash')));
  check('tien munten erbij', ev('game.festivalCoins') === 10, String(ev('game.festivalCoins')));
  check('de terugwissel verschijnt', labels().includes('Wissel 10 muntjes terug voor €5'), labels().slice(0, 80));
  ev("buttons.find(b=>b.label.includes('terug voor €5')).action()"); toon();
  check('teruggewisseld: euro\'s weer terug', ev('game.cash') === 7, String(ev('game.cash')));
  check('en de munten weer weg', ev('game.festivalCoins') === 0);

  // 3. Eten en water gaan in munten, niet in euro's.
  ev("game.cash = 50; game.festivalCoins = 18; game.festivalWorkDone = true");
  ev("game.festivalSupplies.food = false; game.festivalSupplies.water = false");
  ev('festivalTerrein = false'); toon();
  check('eten kost 12 munten', labels().includes('Koop festivaleten (12 munten)'), labels().slice(0, 100));
  check('water kost 6 munten', labels().includes('Koop water (6 munten)'));
  ev("buttons.find(b=>b.label.includes('festivaleten')).action()"); toon();
  check('eten betaald uit de munten', ev('game.festivalCoins') === 6, String(ev('game.festivalCoins')));
  check('contant bleef staan', ev('game.cash') === 50, String(ev('game.cash')));
  ev("buttons.find(b=>b.label.includes('Koop water')).action()"); toon();
  check('water betaald uit de munten', ev('game.festivalCoins') === 0);
  check('de camping is geregeld', ev('game.festivalSupplies.food') === true && ev('game.festivalSupplies.water') === true);

  // 4. Wie zonder munten komt kan opruimen voor munten in plaats van euro's.
  ev("game.festivalCoins = 0; game.festivalWorkDone = false; game.festivalSupplies.food = false"); toon();
  check('opruimen levert munten op', labels().includes('Help opruimen (+10 munten)'), labels().slice(0, 100));
  ev("buttons.find(b=>b.label.includes('Help opruimen')).action()"); toon();
  check('tien munten verdiend', ev('game.festivalCoins') === 10, String(ev('game.festivalCoins')));
  check('geen euro\'s bijgekregen', ev('game.cash') === 50, String(ev('game.cash')));

  // 5. Een oud savebestand zonder het veld blijft geldig.
  await new Promise(r => setTimeout(r, 200));
  const oud = String(ev("(()=>{const d={...saveEnvelope().data}; delete d.festivalCoins; try{const c=validateSave({format:'budmaster-prime',version:1,data:d}); return 'ok:'+c.festivalCoins}catch(e){return 'fout:'+e.message}})()"));
  check('oud savebestand laadt met 0 munten', oud === 'ok:0', oud);

  check('geen fouten in de console', fouten.length === 0, fouten.slice(0, 2).join(' | '));
  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
