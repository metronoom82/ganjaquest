/* Viewport presentation only. All props keep their shared image coordinates. */
(()=>{'use strict';
const main=document.querySelector('main'),bg=document.getElementById('bg');if(!main||!bg)return;
const style=document.createElement('style');style.id='ritualViewportStyle';style.textContent=`
html,body{width:100%;height:100%;margin:0;overflow:hidden;background:#101911}
body>main{position:fixed!important;max-width:none!important;margin:0!important;overflow:hidden!important}
body>main>#bg{width:100%;height:auto;display:block}
body>footer{position:fixed!important;left:0;right:0;bottom:0;width:100%;max-width:none!important;min-height:0!important;margin:0!important;padding:6px 18px!important;z-index:100;background:transparent!important;text-shadow:0 1px 2px #000,0 0 5px #000,1px 1px 3px #000;font-size:13px;line-height:1.35;max-height:27vh;overflow:auto}
body>footer p{margin:2px 0}body>footer #mechanicBar{padding:2px 0;font-size:13px;line-height:1.35}
`;document.head.append(style);
function fit(){if(!bg.naturalWidth||!bg.naturalHeight)return;const vw=innerWidth,vh=innerHeight,ratio=bg.naturalWidth/bg.naturalHeight;const w=Math.max(vw,vh*ratio),h=w/ratio;Object.assign(main.style,{width:w+'px',height:h+'px',left:(vw-w)/2+'px',top:(vh-h)/2+'px'});main.dataset.viewportFit='cover'}
bg.addEventListener('load',fit);window.addEventListener('resize',fit);fit();
})();
