const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const vc = new VirtualConsole(); vc.on('jsdomError', () => {});
(async () => {
  const dom = await JSDOM.fromFile('/home/user/ganjaquest/Spel/Ganjagame-klassiek.html',
    { runScripts:'dangerously', resources:'usable', pretendToBeVisual:true, virtualConsole:vc,
      beforeParse(w){ w.HTMLMediaElement.prototype.play=()=>Promise.resolve(); w.HTMLMediaElement.prototype.pause=()=>{}; w.HTMLMediaElement.prototype.load=()=>{};
        Object.defineProperty(w.HTMLMediaElement.prototype,'readyState',{get:()=>4}); } });
  const w = dom.window; await new Promise(r=>setTimeout(r,2500));
  const read = () => [...w.document.querySelectorAll('#gameTitleScreen *')].filter(e=>!e.children.length && e.textContent.trim()).map(e=>e.textContent.trim().slice(0,60));
  console.log('titelkaart in NL:', JSON.stringify(read()));
  w.gameI18n.setLanguage('en',{persist:false}); await new Promise(r=>setTimeout(r,400));
  console.log('titelkaart in EN:', JSON.stringify(read()));
  process.exit(0);
})();
