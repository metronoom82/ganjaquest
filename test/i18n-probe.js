const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const vc = new VirtualConsole(); vc.on('jsdomError', () => {});
(async () => {
  const dom = await JSDOM.fromFile(path.resolve(__dirname, '../Spel/Ganjagame-klassiek.html'),
    { runScripts:'dangerously', resources:'usable', pretendToBeVisual:true, virtualConsole:vc,
      beforeParse(w){ w.HTMLMediaElement.prototype.play=()=>Promise.resolve(); w.HTMLMediaElement.prototype.pause=()=>{}; w.HTMLMediaElement.prototype.load=()=>{};
        Object.defineProperty(w.HTMLMediaElement.prototype,'readyState',{get:()=>4}); } });
  const w = dom.window; await new Promise(r=>setTimeout(r,2500));
  for (const lang of ['en','ja']) {
    w.gameI18n.setLanguage(lang, { persist:false });
    const t = s => w.gameI18n.translate(s);
    console.log('\n---', lang, '---');
    ['Week 1 · Sluisdam','1. Skatepark · contact','0,5× · rustig','Keuzes','Gereed','Het festivalbewijs',
     'Ontmoetingsplek · cafe','Totaal volume','Muziek volume','Spelen','Instellingen'].forEach(s => {
      const out = t(s); console.log((out === s ? 'SAME  ' : 'TRANS ') + JSON.stringify(s) + ' -> ' + JSON.stringify(out));
    });
  }
  process.exit(0);
})();
