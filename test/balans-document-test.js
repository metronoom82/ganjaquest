// docs/BALANS.md is de inventarisatie van alle bedragen, kansen en deadlines. Deze
// test controleert dat de getallen in het document nog bij de code passen, zodat de
// balanslijst niet losraakt van het spel.
const fs = require('fs');
const path = require('path');

const spel = fs.readFileSync(path.resolve(__dirname, '../Spel/Ganjagame-klassiek.html'), 'utf8');
const doc = fs.readFileSync(path.resolve(__dirname, '../docs/BALANS.md'), 'utf8');
let fout = 0;
const check = (naam, ok, extra = '') => {
  if (!ok) fout++;
  console.log((ok ? 'OK   ' : 'FOUT ') + naam + (extra ? '  ' + extra : ''));
};
// Elk paar: staat het in de code, en staat hetzelfde getal in het document?
const paren = [
  ['spaardoel €1.000', /totalMoney\(\) >= 1000/, '€1.000'],
  ['festivalbewijs €500', /Math\.min\(game\.cash, 500\)/, '**€500**'],
  ['schuld start €50', /debt: 50/, '**€50**'],
  ['huur €15', /if\(game\.cash<huur\(\)\)/, '**€15 per week**'],
  ['stadsrit €15', /game\.city = game\.city === "Sluisdam"/, '**€15**'],
  ['muntprijzen', /const MUNT = \{ eten: 12, water: 6, shirt: 16, inleg: 6, winst: 18, opruimen: 10 \};/, '| eten | 12 |'],
  ['festivaleten 12 munten', /festivalCoins -= prijs/, '| 12 | €6 |'],
  ['water 6 munten', /MUNT\.water/, '| 6 | €3 |'],
  ['shirt 16 munten', /MUNT\.shirt/, '| 16 | €8 |'],
  ['rookwedstrijd 6 munten', /MUNT\.inleg/, '| 6 | €3 |'],
  ['rookwedstrijd winst 18', /MUNT\.winst/, '| +18 | €9 |'],
  ['opruimen +10 munten', /MUNT\.opruimen/, '| +10 | €5 |'],
  ['wisselen €5 → 10', /game\.cash -= WISSEL\.euro; game\.festivalCoins \+= WISSEL\.munten/, '10 munten'],
  ['smokkelen DC 12', /skillCheck\("N", "nerve", 12, "de security bij de poort"\)/, '| 12 |'],
  ['terugpraten DC 13', /skillCheck\("S", "talk", 13, "terug naar binnen"\)/, '| 13 |'],
  ['rookwedstrijd DC 12', /skillCheck\("D", "hands", 12, "de rookwedstrijd"\)/, '| Rookwedstrijd | D | 12 |'],
  ['kleine deal DC 12', /skillCheck\("S","talk",12,"Kleine deal"\)/, '| 12 |'],
  ['kleine deal €60 of niets', /game\.cash\+=dealOK\?60:0/, '**€60** bij succes, **€0** bij mislukken'],
  ['trick-ladder tot DC 22', /\["Een soul grind", 5, 22\]/, '8 · 10 · 14 · 18 · 22'],
  ['smokkelboete €8', /const SMOKKEL_BOETE = 8/, '**€8**'],
  ['verzoek komt half terug', /leent:\$\{naam\}:\$\{terug\}/, 'helft komt terug**'],
  ['kluslonen 36–48', /pay: 36/, '36 · 38 · 40 · 42 · 44 · 48'],
  ['hardcore deadline week 6', /const HARDCORE_DEADLINE = 6/, '**week 6**'],
  ['hardcore-huur €20', /game\.mode==='hardcore' \? 20 : 15/, 'hardcore **€20**'],
  ['agenda week 2 avond', /id:'kelder-sessie', week:2, moment:'avond'/, 'week 2, avond'],
  ['agenda week 3 avond', /id:'soep-om-twaalf', week:3, moment:'avond'/, 'week 3, avond'],
  ['agenda week 4 avond', /id:'park-na-achten', week:4, moment:'avond'/, 'week 4, avond'],
];

check('het document bestaat', doc.length > 2000, `${doc.length} tekens`);
for (const [naam, codeRe, docNaald] of paren) {
  check(`${naam}: in de code`, codeRe.test(spel));
  check(`${naam}: in het document`, doc.includes(docNaald), docNaald);
}

check('het document noemt de zeven punten', doc.includes('## 8. De zeven scheef-punten'));
const gefixt = (doc.match(/~~\*\*/g) || []).length;
check('alle zeven punten zijn afgevinkt', gefixt === 7, `${gefixt}/7`);
check('het document zegt dat de balans herrekend is', /die later is nu geweest/.test(doc));

console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
process.exit(fout ? 1 : 0);
