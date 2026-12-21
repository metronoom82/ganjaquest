/* Het maatje dat te hard ging, ligt op het gras. Zelfde sprite als de speler na de klap
   in de proloog — precies de grap. Presentatie alleen: geen spellogica, geen save. */
(() => {
'use strict';
if (document.getElementById('festivalHulp')) return;

const css = document.createElement('style');
css.id = 'festivalHulpStijl';
css.textContent = `
#festivalHulp{position:absolute;z-index:2;left:27.5%;top:60%;width:12.5%;max-width:150px;
 pointer-events:none;filter:drop-shadow(0 3px 4px #000a);animation:festivalHulpWiegel 3.6s ease-in-out infinite}
#festivalHulpZzz{position:absolute;z-index:2;left:34%;top:53%;pointer-events:none;
 font:bold 15px Georgia,serif;color:#f3e2b4;text-shadow:0 1px 3px #000;animation:festivalHulpZzz 3.6s ease-in-out infinite}
@keyframes festivalHulpWiegel{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg) translateY(-2px)}}
@keyframes festivalHulpZzz{0%{opacity:.15;transform:translateY(2px)}45%{opacity:.85}100%{opacity:.15;transform:translateY(-7px)}}
@media (prefers-reduced-motion: reduce){#festivalHulp,#festivalHulpZzz{animation:none}}
[hidden]#festivalHulp,[hidden]#festivalHulpZzz{display:none!important}
`;
document.head.append(css);

const knop = () => {
  // Bij verstoring van de DOM nooit stuklopen: dit is decor.
  try { return typeof game !== 'undefined' ? game : null; } catch { return null; }
};

function hoortTeZien() {
  const g = knop();
  if (!g || g.screen !== 'festival') return false;
  if (!g.invited || !g.festivalFound) return false;
  const vrienden = ['Bikkel', 'Wieltje', 'Toeter', 'Lepel', 'Bandje'];
  if (g.hasVlinder) vrienden.push('Vlinder');
  const uitgenodigd = vrienden.filter(n => g.invited.has(n));
  return uitgenodigd.some(n => !g.festivalFound.has(n));
}

let laatste = null;
function sync() {
  const scene = document.querySelector('.scene');
  if (!scene) return;
  const nodig = hoortTeZien();

  let beeld = document.getElementById('festivalHulp');
  let zzz = document.getElementById('festivalHulpZzz');

  if (nodig && !beeld) {
    beeld = document.createElement('img');
    beeld.id = 'festivalHulp';
    beeld.src = 'sprites/player-prone.webp';
    beeld.alt = '';
    beeld.setAttribute('aria-hidden', 'true');
    zzz = document.createElement('span');
    zzz.id = 'festivalHulpZzz';
    zzz.textContent = '…';
    zzz.setAttribute('aria-hidden', 'true');
    scene.append(beeld, zzz);
  }
  if (beeld) beeld.hidden = !nodig;
  if (zzz) zzz.hidden = !nodig;
  if (laatste !== nodig) laatste = nodig;
}

window.festivalHulp = { sync };
if (typeof setInterval === 'function') setInterval(sync, 350);
})();
