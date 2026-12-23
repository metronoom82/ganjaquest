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
  ['festivaleten 8 munten', /festivalCoins -= 8/, '| 8 |'],
  ['water 4 munten', /festivalCoins -= 4/, '| 4 |'],
  ['shirt 12 munten', /festivalCoins -= 12/, '| 12 |'],
  ['rookwedstrijd 6 munten', /\? 0 : 6;/, '| 6 |'],
  ['rookwedstrijd winst 18', /festivalCoins \+= 18/, '| +18 |'],
  ['opruimen +12 munten', /festivalCoins\+=12/, '| +12 |'],
  ['wisselen €5 → 10', /game\.cash -= 5; game\.festivalCoins \+= 10/, '10 munten'],
  ['smokkelen DC 12', /skillCheck\("N", "nerve", 12, "de security bij de poort"\)/, '| 12 |'],
  ['terugpraten DC 13', /skillCheck\("S", "talk", 13, "terug naar binnen"\)/, '| 13 |'],
  ['rookwedstrijd DC 12', /skillCheck\("D", "hands", 12, "de rookwedstrijd"\)/, '| Rookwedstrijd | D | 12 |'],
  ['kleine deal DC 12', /skillCheck\("S","talk",12,"Kleine deal"\)/, '| 12 |'],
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

check('het document noemt de openstaande punten', doc.includes('## 8. Wat er nu scheef staat'));
check('het document zegt dat de balans niet gefixt is', /Aan de balans is \*\*niets veranderd\*\*/.test(doc));

console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
process.exit(fout ? 1 : 0);
