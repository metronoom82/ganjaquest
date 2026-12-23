/* Controle op de gegenereerde MIDI: Spel/audio/midi/akemi.mid.
   De noten zelf komen uit tools/stem-naar-midi.py; deze test bewaakt dat het bestand
   bestaat, leesbaar is en de sporen bevat die de rest van de pijplijn verwacht.
   Uitvoer: exit 1 bij een fout, anders een korte regel per spoor. */
'use strict';
const fs = require('fs');
const path = require('path');

const bestand = path.join(__dirname, '..', 'Spel', 'audio', 'midi', 'akemi.mid');
const fouten = [];
const regel = (s) => console.log(s);

if (!fs.existsSync(bestand)) {
  console.error('FOUT: Spel/audio/midi/akemi.mid ontbreekt (draai tools/stem-naar-midi.py)');
  process.exit(1);
}

const data = fs.readFileSync(bestand);
if (data.slice(0, 4).toString('latin1') !== 'MThd') fouten.push('geen MThd-kop');
if (data.readUInt32BE(4) !== 6) fouten.push('headerlengte is geen 6');
const formaat = data.readUInt16BE(8);
const aantalSporen = data.readUInt16BE(10);
const tpq = data.readUInt16BE(12);
if (formaat !== 1) fouten.push(`formaat ${formaat}, verwacht 1`);
if (tpq !== 480) fouten.push(`tikken per kwart ${tpq}, verwacht 480`);

const sporen = [];
let pos = 14;
for (let n = 0; n < aantalSporen; n += 1) {
  if (data.slice(pos, pos + 4).toString('latin1') !== 'MTrk') {
    fouten.push(`spoor ${n} begint niet met MTrk`);
    break;
  }
  const lengte = data.readUInt32BE(pos + 4);
  const blok = data.slice(pos + 8, pos + 8 + lengte);
  pos += 8 + lengte;

  let i = 0;
  let tik = 0;
  let naam = '';
  let kanaal = null;
  let bpm = null;
  let laatsteTik = 0;
  const open = new Map();
  const noten = [];

  while (i < blok.length - 2) {
    let delta = 0;
    while (blok[i] & 0x80) {
      delta = (delta << 7) | (blok[i] & 0x7f);
      i += 1;
    }
    delta = (delta << 7) | blok[i];
    i += 1;
    tik += delta;
    const status = blok[i];

    if (status === 0xff) {
      const meta = blok[i + 1];
      const len = blok[i + 2];
      const inhoud = blok.slice(i + 3, i + 3 + len);
      if (meta === 0x03) naam = inhoud.toString('latin1');
      if (meta === 0x51) bpm = Math.round(60000000 / inhoud.readUIntBE(0, 3) * 100) / 100;
      if (meta === 0x2f) {
        laatsteTik = tik;
        break;
      }
      i += 3 + len;
    } else if ((status & 0xf0) === 0x90 || (status & 0xf0) === 0x80) {
      kanaal = status & 0x0f;
      const noot = blok[i + 1];
      const vel = blok[i + 2];
      i += 3;
      const sleutel = `${kanaal}:${noot}`;
      if ((status & 0xf0) === 0x90 && vel > 0) open.set(sleutel, tik);
      else if (open.has(sleutel)) {
        noten.push({ start: open.get(sleutel), eind: tik, noot });
        open.delete(sleutel);
      }
    } else if ((status & 0xf0) === 0xc0 || (status & 0xf0) === 0xd0) {
      kanaal = status & 0x0f;
      i += 2;
    } else {
      fouten.push(`onverwachte statusbyte ${status} in spoor ${naam || n}`);
      break;
    }
  }

  if (blok.slice(-3).toString('latin1') !== '\xff\x2f\x00') fouten.push(`spoor ${naam || n} niet afgesloten`);
  if (open.size) fouten.push(`spoor ${naam || n} heeft ${open.size} noten zonder noot-off`);
  const teKort = noten.filter((x) => x.eind <= x.start);
  if (teKort.length) fouten.push(`spoor ${naam || n} heeft ${teKort.length} noten met lengte <= 0`);

  sporen.push({ naam, kanaal, bpm, noten, laatsteTik });
}

const perNaam = Object.fromEntries(sporen.map((s) => [s.naam, s]));
for (const nodig of ['drums', 'bas', 'riff', 'zang']) {
  if (!perNaam[nodig]) fouten.push(`spoor "${nodig}" ontbreekt`);
  else if (!perNaam[nodig].noten.length) fouten.push(`spoor "${nodig}" heeft geen noten`);
}
if (perNaam.tempo && Math.abs(perNaam.tempo.bpm - 107.56) > 0.5) {
  fouten.push(`tempo ${perNaam.tempo.bpm} wijkt te veel af van de meting (107,56)`);
}
if (perNaam.drums && perNaam.drums.kanaal !== 9) fouten.push('drums horen op kanaal 10 (index 9)');
if (perNaam.bas && perNaam.bas.kanaal !== 1) fouten.push('bas hoort op kanaal 2 (index 1)');
if (perNaam.riff && perNaam.riff.kanaal !== 2) fouten.push('het riff hoort op kanaal 3 (index 2)');
if (perNaam.zang && perNaam.zang.kanaal !== 3) fouten.push('zang hoort op kanaal 4 (index 3)');

// Het riff moet in drop D op de lage snaar blijven (D2-D4 gemeten uit de tab).
if (perNaam.riff) {
  const noten = perNaam.riff.noten.map((x) => x.noot);
  const laag = Math.min(...noten);
  const hoog = Math.max(...noten);
  if (laag > 38 || hoog > 63) fouten.push(`riffbereik ${laag}-${hoog} valt buiten 38-63 (drop D)`);
  const teLang = perNaam.riff.noten.filter((x) => x.eind - x.start > 60);
  if (teLang.length) fouten.push(`${teLang.length} riffnoten klinken te lang voor palm-mute`);
}

// De zanglijn moet binnen een zingbaar bereik blijven (A2-G5 gemeten).
if (perNaam.zang) {
  const noten = perNaam.zang.noten.map((x) => x.noot);
  const laag = Math.min(...noten);
  const hoog = Math.max(...noten);
  if (laag < 45 || hoog > 84) fouten.push(`zangbereik ${laag}-${hoog} valt buiten 45-84`);
}

for (const s of sporen) {
  regel(`  ${(s.naam || '(naamloos)').padEnd(8)} kanaal ${String(s.kanaal).padStart(4)}  ` +
    `${String(s.noten.length).padStart(4)} noten  laatste tik ${s.laatsteTik}` +
    (s.bpm ? `  tempo ${s.bpm} bpm` : ''));
}

if (fouten.length) {
  console.error('\nFOUTEN:\n - ' + fouten.join('\n - '));
  process.exit(1);
}
console.log(`akemi.mid ok: formaat ${formaat}, ${aantalSporen} sporen, ${tpq} tikken per kwart`);
