/* Het Schrift: het diegetische notitieboek uit de bijbel (§8). Geen mechanic, geen
   save-veld — een scherm waar je ziet wat je leerde, waar je was en hoe je worpen
   afliepen. Openen met J of via de knop in de hub. */
(() => {
'use strict';
if (document.getElementById('schriftWrap')) return;

const STATNAMEN = { S: 'Sociaal', T: 'Timing', O: 'Oplettendheid', N: 'Nuchter', E: 'Energy', D: 'Bescherming' };
const DAGEN = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];
let wrap = null, vorige = null;

const css = document.createElement('style');
css.id = 'schriftStijl';
css.textContent = `
#schriftWrap{position:absolute;inset:0;z-index:45;display:flex;align-items:center;justify-content:center;
 padding:1.2rem;background:#05060ad9}
#schriftWrap[hidden]{display:none!important}
#schriftBlad{width:min(680px,100%);max-height:100%;overflow:auto;background:#efe6cf;color:#241f16;
 border-radius:3px;box-shadow:0 12px 40px #000a;padding:1.1rem 1.3rem 1.3rem;font-family:Georgia,serif;
 background-image:repeating-linear-gradient(#efe6cf,#efe6cf 27px,#cdbf9f 28px)}
#schriftBlad h2{margin:.1rem 0 .5rem;font-size:1.05rem;letter-spacing:.06em;text-transform:uppercase;
 border-bottom:2px solid #8d7c58;padding-bottom:.35rem}
#schriftBlad .regel{margin:.45rem 0;font-size:.92rem;line-height:1.5}
#schriftBlad .stat{display:inline-block;min-width:9.2rem;margin:.15rem .6rem .15rem 0}
#schriftBlad .streep{color:#6b5a3a;letter-spacing:.12em}
#schriftBlad ul{margin:.3rem 0 .6rem;padding-left:1.1rem}
#schriftBlad li{margin:.18rem 0;font-size:.88rem}
#schriftBlad .goed{color:#2f6b34}
#schriftBlad .mis{color:#8a2f2f}
#schriftKlaar{font:bold 13px Georgia,serif;margin-top:.6rem;background:#241f16;color:#efe6cf;border:0;
 border-radius:3px;padding:.45rem 1.2rem;cursor:pointer}
#schriftKlaar:hover{background:#3b3325}
`;
document.head.append(css);

function klokTekst() {
  try {
    if (typeof klok === 'function') {
      const k = klok();
      return `week ${k.week} · ${DAGEN[k.dag - 1] || 'dag ' + k.dag} ${k.moment}`;
    }
  } catch { /* geen klok: geen ramp */ }
  return '';
}

function inhoud() {
  const g = typeof game !== 'undefined' ? game : null;
  if (!g) return '<p class="regel">Er is nog niets om op te schrijven.</p>';
  const stats = Object.entries(STATNAMEN).map(([k, naam]) => {
    const oefening = g.statPractice?.[k] || 0;
    const strepen = '|'.repeat(Math.max(0, Math.min(6, oefening)));
    return `<span class="stat">${naam} <b>${g.stats?.[k] ?? '?'}</b> <span class="streep">${strepen || '·'}</span></span>`;
  }).join('');

  const checks = (g.checkHistory || []).slice(-8).reverse().map(c => {
    const uitslag = c.success ? `gelukt (${c.total} / ${c.dc})` : `mislukt (${c.total} / ${c.dc})`;
    return `<li class="${c.success ? 'goed' : 'mis'}">${c.label} — ${uitslag}</li>`;
  }).join('');

  let plekken = '';
  try {
    if (typeof spots !== 'undefined' && g.visited) {
      const hier = spots.filter(s => s.city === g.city && g.visited.has(s.id)).map(s => s.name);
      plekken = hier.length ? `Deze week gezien: ${hier.join(', ')}.` : 'Deze week nog niets bezocht.';
    }
  } catch { /* geen spots: overslaan */ }

  const modus = g.mode === 'hardcore' ? 'Hardcore: week 6 is de laatste, huur €20.' : 'Vrijspelen.';
  return `
    <div class="regel">${klokTekst()} · ${g.city || ''} · ${modus}</div>
    <div class="regel">${stats}</div>
    <div class="regel">${plekken}</div>
    <ul>${checks || '<li>Nog geen worpen opgeschreven.</li>'}</ul>`;
}

function bouw() {
  const scene = document.querySelector('.scene');
  if (!scene || wrap) return !!wrap;
  wrap = document.createElement('div');
  wrap.id = 'schriftWrap';
  wrap.hidden = true;
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.setAttribute('aria-label', 'Het Schrift');

  const blad = document.createElement('div');
  blad.id = 'schriftBlad';
  blad.innerHTML = '<h2>Het Schrift</h2><div id="schriftInhoud"></div>';
  const klaar = document.createElement('button');
  klaar.id = 'schriftKlaar';
  klaar.type = 'button';
  klaar.textContent = 'Terug';
  klaar.addEventListener('click', sluit);
  blad.append(klaar);
  wrap.append(blad);
  wrap.addEventListener('click', e => { if (e.target === wrap) sluit(); });
  scene.append(wrap);

  window.addEventListener('keydown', e => {
    if (!wrap || wrap.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); sluit(); }
  }, true);
  return true;
}

function open() {
  if (!bouw()) return false;
  if (wrap.hidden) vorige = document.activeElement;
  wrap.hidden = false;
  document.getElementById('schriftInhoud').innerHTML = inhoud();
  document.getElementById('schriftKlaar')?.focus?.();
  return true;
}

function sluit() {
  if (!wrap) return;
  wrap.hidden = true;
  if (vorige && typeof vorige.focus === 'function') vorige.focus();
  vorige = null;
}

window.addEventListener('keydown', e => {
  if (wrap && !wrap.hidden) return;
  if (e.key.toLowerCase() !== 'j' || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '')) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  open();
}, true);

window.schrift = { open, close: sluit, isOpen: () => !!wrap && !wrap.hidden, inhoud };
})();
