// Save/load integrity: roundtrip plus malformed-input hardening.
const { JSDOM, VirtualConsole, requestInterceptor } = require('jsdom');
const path = require('path');
const fs = require('fs');
const vc = new VirtualConsole(); vc.on('jsdomError', () => {});
const file = process.env.GAME_HTML ? path.resolve(process.env.GAME_HTML) : path.resolve(__dirname, '../Spel/Ganjagame-klassiek.html');
const spelmap = path.dirname(file);
// localStorage bestaat niet op een file://-oorsprong, en juist die opslag willen we testen.
// Daarom staat de pagina op een nep-http-adres en worden de bestanden van schijf gelezen.
const BASIS = 'http://ganja.test/';
const TYPES = { '.js':'application/javascript', '.css':'text/css', '.html':'text/html', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.mp3':'audio/mpeg', '.json':'application/json' };
const vanSchijf = requestInterceptor(request => {
  if (!request.url.startsWith(BASIS)) return undefined;
  const relatief = decodeURIComponent(new URL(request.url).pathname).replace(/^\/+/, '');
  const doel = path.join(spelmap, relatief);
  if (!doel.startsWith(spelmap) || !fs.existsSync(doel)) return new Response('', { status: 404 });
  return new Response(fs.readFileSync(doel), { headers: { 'Content-Type': TYPES[path.extname(doel).toLowerCase()] || 'application/octet-stream' } });
});
(async () => {
  const dom = await JSDOM.fromFile(file, { runScripts:'dangerously', pretendToBeVisual:true, virtualConsole:vc,
    url: BASIS + path.basename(file), resources: { interceptors: [vanSchijf] },
    beforeParse(w){ w.HTMLMediaElement.prototype.play=()=>Promise.resolve(); w.HTMLMediaElement.prototype.pause=()=>{}; w.HTMLMediaElement.prototype.load=()=>{};
      Object.defineProperty(w.HTMLMediaElement.prototype,'readyState',{get:()=>4}); w.confirm=()=>true; } });
  const w = dom.window; await new Promise(r=>setTimeout(r,2500));
  const ev = expr => w.eval(expr);
  const results = [];
  const T = (name, fn) => { try { results.push([fn() ? 'PASS' : 'FAIL', name]); } catch (e) { results.push(['THROW', name + ' :: ' + e.message]); } };

  T('saveEnvelope has format/version', () => { const e = ev('saveEnvelope()'); return e.format === 'budmaster-prime' && e.version === 1; });
  T('own save validates', () => { const e = ev('saveEnvelope()'); ev(`validateSave(${JSON.stringify(e)})`); return true; });
  T('roundtrip keeps cash/week', () => { const e = ev('saveEnvelope()'); ev(`applySave(${JSON.stringify(e)})`); const e2 = ev('saveEnvelope()'); return e2.data.cash === e.data.cash && e2.data.week === e.data.week; });
  T('rejects version 2', () => { const e = ev('saveEnvelope()'); e.version = 2; let threw = false; try { ev(`validateSave(${JSON.stringify(e)})`); } catch (_) { threw = true; } return threw; });
  T('rejects wrong format', () => { const e = ev('saveEnvelope()'); e.format = 'other'; let threw = false; try { ev(`validateSave(${JSON.stringify(e)})`); } catch (_) { threw = true; } return threw; });
  T('rejects __proto__ pollution', () => { const e = ev('saveEnvelope()'); e.data.__proto__tw = 1; const js = JSON.stringify(e).replace('"data":{', '"data":{"__proto__":{"polluted":1},'); let threw = false; try { ev(`validateSave(${js})`); } catch (_) { threw = true; } return threw && !({}).polluted; });
  T('rejects negative cash', () => { const e = ev('saveEnvelope()'); e.data.cash = -5; let threw = false; try { ev(`validateSave(${JSON.stringify(e)})`); } catch (_) { threw = true; } return threw; });
  T('rejects unknown screen', () => { const e = ev('saveEnvelope()'); e.data.screen = 'hacked'; let threw = false; try { ev(`validateSave(${JSON.stringify(e)})`); } catch (_) { threw = true; } return threw; });
  T('rejects null body', () => { let threw = false; try { ev('validateSave(null)'); } catch (_) { threw = true; } return threw; });
  T('rejects string payload', () => { let threw = false; try { ev('validateSave("x")'); } catch (_) { threw = true; } return threw; });
  T('localStorage save is valid', () => {
    ev('persistGame(true)'); const raw = w.localStorage.getItem('budmaster-prime-save-v1');
    if (!raw) return false; ev(`validateSave(${raw})`); return true; });
  T('save size under 200KB import cap', () => { const e = ev('saveEnvelope()'); return JSON.stringify(e).length < 200000; });

  results.forEach(([s, n]) => console.log(s.padEnd(5), n));
  console.log('\nsummary:', results.filter(r => r[0] === 'PASS').length + '/' + results.length, 'passed');
  process.exit(0);
})();
