// Automated playthrough: drives the real choice buttons and reports errors.
const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const errors = []; const cerr = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => { const m = e.message || ''; if (/Not implemented/.test(m)) return; errors.push('[jsdomError] ' + m + (e.detail && e.detail.stack ? ' :: ' + String(e.detail.stack).split('\n').slice(1,3).join(' ') : '')); });
vc.on('error', (...a) => cerr.push(String(a.join(' ')).slice(0, 200)));
const file = path.resolve(__dirname, '../Spel/Ganjagame-klassiek.html');
const MAX = Number(process.env.CLICKS || 900);
const SEED = Number(process.env.SEED || 1);
let seed = SEED; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;

(async () => {
  const dom = await JSDOM.fromFile(file, { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      w.HTMLMediaElement.prototype.play = () => Promise.resolve();
      w.HTMLMediaElement.prototype.pause = () => {};
      w.HTMLMediaElement.prototype.load = () => {};
      Object.defineProperty(w.HTMLMediaElement.prototype, 'readyState', { get: () => 4 });
      w.addEventListener('error', e => errors.push('[onerror] ' + (e.message || e.error) + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno));
      w.addEventListener('unhandledrejection', e => errors.push('[reject] ' + (e.reason && (e.reason.message || e.reason))));
      try { w.localStorage.clear(); } catch (e) {}
    } });
  const w = dom.window;
  await new Promise(r => setTimeout(r, 3000));

  const vis = el => { let n = el; while (n && n.nodeType === 1) { if (n.hidden) return false; const s = w.getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden') return false; n = n.parentElement; } return true; };
  const SKIP = /^(\d+\.\s*)?(Geluid|Mute|Instellingen|Sluiten|×|✕|i$)/i;
  const choices = () => [...w.document.querySelectorAll('button,[role=button],.park-action-target,.world-target')]
      .filter(b => vis(b) && !SKIP.test(labelOf(b)) && !b.closest('#tools') && !b.hidden)
      .filter(b => !/^(bagToggle)$/.test(b.id));
  const pagerNext = () => [...w.document.querySelectorAll('#classicPager [data-next], #classicPager [data-response-next]')].filter(vis).pop();
  const labelOf = b => (b.dataset.originalLabel || b.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 46);
  const clicks = new Map(); const screens = new Map(); const stuck = [];
  let screen = '-'; let sinceScreen = 0;

  for (let i = 0; i < MAX; i++) {
    const cur = String(w.game && w.game.screen || '?');
    if (cur !== screen) { screen = cur; sinceScreen = 0; } else sinceScreen++;
    screens.set(cur, (screens.get(cur) || 0) + 1);
    let target = null, kind = 'choice';
    const cs = choices().filter(b => !/^(\d+\.\s*)?(Geluid|Mute)/i.test(labelOf(b)));
    if (cs.length) {
      // explore: least-clicked label in this screen first, small random tiebreak
      cs.sort((a, b) => ((clicks.get(cur + '|' + labelOf(a)) || 0) - (clicks.get(cur + '|' + labelOf(b)) || 0)) || (rnd() - .5));
      target = cs[0];
    } else {
      const n = pagerNext(); if (n) { target = n; kind = 'pager'; }
    }
    if (!target) {
      stuck.push(cur + ' :: ' + [...w.document.querySelectorAll('#classicChoices button')].map(labelOf).join(' / ').slice(0, 120));
      break;
    }
    const key = cur + '|' + labelOf(target);
    clicks.set(key, (clicks.get(key) || 0) + 1);
    try { target.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true, view: w })); }
    catch (e) { errors.push('[throw] ' + key + ' :: ' + e.message); }
    await new Promise(r => setTimeout(r, kind === 'pager' ? 25 : 40));
    if (sinceScreen > 220) { stuck.push('no progress at ' + cur); break; }
  }
  const t = w.document.body.textContent.replace(/\s+/g, ' ');
  console.log('clicks:', clicks.size, 'unique actions | screens visited:', screens.size);
  console.log('\nscreens:', [...screens.entries()].map(([k, v]) => k + '(' + v + ')').join(' '));
  console.log('\n=== errors (' + new Set(errors).size + ') ===');
  [...new Set(errors)].slice(0, 30).forEach(e => console.log(' -', e));
  console.log('\n=== console.error (' + new Set(cerr).size + ') ===');
  [...new Set(cerr)].slice(0, 12).forEach(e => console.log(' -', e));
  console.log('\n=== stuck ===');
  stuck.slice(0, 5).forEach(s => console.log(' -', s));
  console.log('\nstate:', JSON.stringify({ screen: w.game.screen, cash: w.game.cash, week: w.game.week, spot: w.game.currentSpot }).slice(0, 300));
  console.log('text:', t.slice(-350));
  process.exit(0);
})();
