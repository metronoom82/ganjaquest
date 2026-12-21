const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const vc = new VirtualConsole(); const errs=[];
vc.on('jsdomError', e => { const m=e.message||''; if(!/Not implemented/.test(m)) errs.push(m.slice(0,160)); });
const file = path.resolve(__dirname, '../Spel/Ganjagame-klassiek.html');
(async () => {
  const dom = await JSDOM.fromFile(file, { runScripts:'dangerously', resources:'usable', pretendToBeVisual:true, virtualConsole:vc,
    beforeParse(w){ w.HTMLMediaElement.prototype.play=()=>Promise.resolve(); w.HTMLMediaElement.prototype.pause=()=>{}; w.HTMLMediaElement.prototype.load=()=>{};
      Object.defineProperty(w.HTMLMediaElement.prototype,'readyState',{get:()=>4}); try{w.localStorage.clear();}catch(e){} } });
  const w = dom.window; await new Promise(r=>setTimeout(r,3000));
  console.log('keys(window.game):', Object.keys(w.game||{}).slice(0,40).join(','));
  console.log('gameStartMenu:', typeof w.gameStartMenu, w.gameStartMenu && Object.keys(w.gameStartMenu).slice(0,20).join(','));
  console.log('ingameShell:', typeof w.ingameShell);
  console.log('body class:', w.document.body.className);
  const sp = [...w.document.querySelectorAll('button')].find(b=>(b.textContent||'').trim()==='Spelen');
  console.log('\nclicking Spelen...');
  sp.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true,view:w}));
  await new Promise(r=>setTimeout(r,1500));
  console.log('after: keys(game):', Object.keys(w.game||{}).slice(0,40).join(','));
  console.log('body class:', w.document.body.className);
  const vis = el => { let n=el; while(n&&n.nodeType===1){ if(n.hidden)return false; const s=w.getComputedStyle(n); if(s.display==='none'||s.visibility==='hidden')return false; n=n.parentElement;} return true; };
  console.log('visible buttons after:', [...w.document.querySelectorAll('button')].filter(vis).map(b=>((b.closest('[id]')||{}).id||'?')+'::'+(b.textContent||'').replace(/\s+/g,' ').trim().slice(0,30)).join(' | '));
  console.log('errors:', [...new Set(errs)].slice(0,4));
  console.log('text tail:', w.document.body.textContent.replace(/\s+/g,' ').slice(-400));
  process.exit(0);
})();
