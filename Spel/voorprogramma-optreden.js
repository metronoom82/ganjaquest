/* Dreadlock Kitten: het voorprogramma dat op hetzelfde podium speelt als Mais,
   maar met eigen sprite-personages (dreadlock-kitty als zanger, twee gitaren,
   bas, drums en turn-tables). Presentatie alleen: geen spellogica, geen save.
   De band is gebaseerd op de line-up van Dreadlock Pussy (Roermond, 1997-2006). */
(() => {
'use strict';
if (document.getElementById('dkStageWrap')) return;

const SPROUT = {
  stage: 'achtergronden-herstel/koren-finale.webp',
  zanger: 'sprites/dk-zanger.webp',
  gitaar: 'sprites/dk-gitaar.webp',
  gitaar2: 'sprites/dk-gitaar2.webp',
  bas: 'sprites/dk-bas.webp',
  drums: 'sprites/dk-drums.webp',
  dj: 'sprites/dk-dj.webp'
};

/* Waar de band staat: x = over de breedte, voet = onderkant, hoogte = deel van het podium.
   Drums staan achter, de zanger vooraan en iets uit het midden, zoals op de bandfoto. */
const PLEK = [
  { key: 'drums',   x: .420, voet: .715, hoogte: .320, zwaai: 0,     stuiter: 0 },
  { key: 'dj',      x: .125, voet: .855, hoogte: .400, zwaai: .006,  stuiter: 1 },
  { key: 'gitaar',  x: .255, voet: .862, hoogte: .450, zwaai: .012,  stuiter: 1 },
  { key: 'zanger',  x: .550, voet: .878, hoogte: .470, zwaai: .018,  stuiter: 2 },
  { key: 'gitaar2', x: .715, voet: .860, hoogte: .450, zwaai: -.012, stuiter: 1 },
  { key: 'bas',     x: .866, voet: .852, hoogte: .450, zwaai: -.010, stuiter: 1 }
];

const css = document.createElement('style');
css.id = 'dkStageStijl';
css.textContent = `
#dkStageWrap{position:absolute;inset:0;z-index:40;background:#05060a;
 display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.6rem;padding:1rem}
#dkStageWrap[hidden]{display:none!important}
#dkStage{flex:0 1 auto;width:100%;max-width:1100px;max-height:75%;aspect-ratio:16/9;object-fit:contain;
 background:#08090e;border:1px solid #2a2f3d;border-radius:4px;image-rendering:pixelated}
#dkStageBijschrift{max-width:1100px;margin:0;font:italic 13px/1.4 Georgia,serif;color:#cdd6e6;text-align:center}
#dkStageBijschrift b{font-style:normal;letter-spacing:.04em;color:#f0d9a8}
#dkStageKlaar{font:bold 13px Georgia,serif;letter-spacing:.05em;color:#0b0d12;background:#f0d9a8;
 border:0;border-radius:3px;padding:.45rem 1.4rem;cursor:pointer}
#dkStageKlaar:hover{background:#fff0c8}
@media (prefers-reduced-motion: reduce){#dkStageWrap{animation:none}}
`;

let wrap = null, canvas = null, c = null, beelden = {}, loop = 0, laatste = 0;
const rustig = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

function laad() {
  for (const [k, src] of Object.entries(SPROUT)) {
    if (beelden[k]) continue;
    const im = new Image();
    im.decoding = 'async';
    im.fetchPriority = 'low';
    im.src = src;
    beelden[k] = im;
  }
}

function bouw() {
  const scene = document.querySelector('.scene');
  if (!scene || wrap) return !!wrap;
  wrap = document.createElement('div');
  wrap.id = 'dkStageWrap';
  wrap.hidden = true;
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.setAttribute('aria-label', 'Dreadlock Kitten · het voorprogramma speelt op hetzelfde podium');

  canvas = document.createElement('canvas');
  canvas.id = 'dkStage';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Dreadlock Kitten: dreadlock-kitty als zanger, twee gitaristen, bassist, drummer achter het drumstel en een dj achter de turn-tables');
  canvas.dataset.band = 'Dreadlock Kitten';

  const bij = document.createElement('p');
  bij.id = 'dkStageBijschrift';
  bij.innerHTML = '<b>Dreadlock Kitten</b> · 前座 — de zanger is een kat met dreadlocks, ' +
    'daarnaast twee gitaren, bas, drums en turn-tables. Hetzelfde podium als Mais, een andere band.';

  const klaar = document.createElement('button');
  klaar.id = 'dkStageKlaar';
  klaar.type = 'button';
  klaar.textContent = 'Klaar (戻る)';
  klaar.addEventListener('click', sluit);

  canvas.dataset.layers = 'drums,dj,gitaar,zanger,gitaar2,bas';
  wrap.append(canvas, bij, klaar);
  wrap.addEventListener('click', e => { if (e.target === wrap) sluit(); });
  scene.append(wrap);
  /* Capture op window: het spel heeft zelf al Escape-listeners die anders eerder zijn. */
  window.addEventListener('keydown', e => {
    if (!wrap || wrap.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); sluit(); }
  }, true);
  try { c = canvas.getContext('2d'); } catch { c = null; }
  return true;
}

function teken(t) {
  loop = requestAnimationFrame(teken);
  if (!wrap || wrap.hidden || !c) return;
  if (document.hidden || t - laatste < 65) return;
  laatste = t;

  const klaar = PLEK.every(p => beelden[p.key] && beelden[p.key].complete && beelden[p.key].naturalWidth);
  const stage = beelden.stage;
  if (!klaar || !stage.complete || !stage.naturalWidth) return;

  const w = Math.max(2, Math.round(canvas.clientWidth / 2));
  const h = Math.max(2, Math.round(canvas.clientHeight / 2));
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  c.imageSmoothingEnabled = false;
  c.fillStyle = '#08090e';
  c.fillRect(0, 0, w, h);

  const z = Math.min(w / stage.width, h / stage.height);
  const rw = stage.width * z, rh = stage.height * z;
  const ox = (w - rw) / 2, oy = (h - rh) / 2;
  const X = x => ox + rw * x, Y = y => oy + rh * y;

  const stil = rustig.matches;
  const klok = stil ? 0 : t;
  const fase = (klok / 460) * Math.PI * 2;
  const beat = stil ? 0 : (1 + Math.cos(fase)) / 2;

  c.drawImage(stage, ox, oy, rw, rh);

  /* Zelfde lichtinstallatie als bij Mais: smalle, langzaam kruisende bundels, geen stroboscoop. */
  c.save();
  c.globalCompositeOperation = 'screen';
  c.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const sx = X(.23 + i * .077), sy = Y(i % 2 ? .215 : .27);
    const doel = .5 + Math.sin(klok / 2400 + i * .9) * .4;
    for (const [breedte, alfa] of [[13, .018], [6, .035], [2, .10]]) {
      c.strokeStyle = `rgba(${i % 3 ? '173,208,225' : '246,180,92'},${alfa * (.8 + beat * .2)})`;
      c.lineWidth = breedte;
      c.beginPath();
      c.moveTo(sx, sy);
      c.lineTo(X(doel), Y(.86));
      c.stroke();
    }
  }
  c.restore();

  function speler(p) {
    const im = beelden[p.key];
    const dh = rh * p.hoogte;
    const dw = dh * im.width / im.height;
    const hoek = stil ? 0 : Math.sin(fase / 2 + p.x * 6) * p.zwaai;
    const bob = stil ? 0 : Math.round(Math.sin(fase + p.x * 9) * p.stuiter);
    c.save();
    c.translate(Math.round(X(p.x)), Math.round(Y(p.voet)));
    c.rotate(hoek);
    c.drawImage(im, -dw / 2, -dh + bob, dw, dh);
    c.restore();
  }
  for (const p of PLEK) speler(p);

  /* Grondmist, laag bij de vloer; gezichten blijven vrij. */
  const drift = stil ? 0 : klok * .004;
  for (let n = 0; n < 26; n++) {
    const px = ox + (((n * 53 + drift * (n % 2 ? 1 : -1)) % rw) + rw) % rw;
    const py = Y(.79 + (n % 5) * .018) + (stil ? 0 : Math.sin(klok / 1200 + n) * 2);
    c.fillStyle = `rgba(149,167,174,${.025 + (n % 3) * .008})`;
    c.fillRect(Math.round(px), Math.round(py), 18 + (n % 4) * 6, 3 + (n % 3));
  }

  /* Publiek onderaan, net als bij de hoofdact. */
  const sy = stage.height * .89, sh = stage.height - sy;
  c.save();
  c.beginPath();
  c.rect(0, Y(.89), w, rh * .12 + 4);
  c.clip();
  const deining = stil ? 0 : Math.round(Math.sin(fase / 2));
  c.drawImage(stage, 0, sy, stage.width, sh, ox, Y(.89) + deining, rw, rh * .11 + 2);
  c.restore();

  canvas.dataset.motion = stil ? 'still' : 'playing';
  canvas.dataset.geladen = 'true';
}

function open() {
  if (!bouw()) return false;
  laad();
  wrap.hidden = false;
  laatste = 0;
  if (!loop) loop = requestAnimationFrame(teken);
  const klaarKnop = document.getElementById('dkStageKlaar');
  if (klaarKnop && typeof klaarKnop.focus === 'function') klaarKnop.focus();
  return true;
}

function sluit() {
  if (!wrap) return;
  wrap.hidden = true;
  cancelAnimationFrame(loop);
  loop = 0;
}

window.voorprogramma = { open, close: sluit, isOpen: () => !!wrap && !wrap.hidden, podium: SPROUT.stage };

/* Snel kijken tijdens het bouwen: voeg #dk toe aan de url (of ?voorprogramma=1). */
try {
  if (/(?:^|[?#&])(?:dk|voorprogramma)(?:=1)?(?:$|[&#])/.test(location.hash + location.search)) {
    const start = () => { if (!bouw()) { setTimeout(start, 400); return; } open(); };
    setTimeout(start, 500);
  }
} catch { /* geen locatie: geen haast */ }
})();
