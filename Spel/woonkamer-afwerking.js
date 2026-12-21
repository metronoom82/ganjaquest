/* Approved living-room polish. Presentation only; no game/save mutations. */
(()=>{'use strict';if(document.getElementById('woonkamerAfwerking'))return;const css=document.createElement('style');css.id='woonkamerAfwerking';css.textContent=`
/* Only when the room photograph is displayed, not other scene cards. */
.scene:has(#roomPhotoPrint:not([hidden])) #briefingCard{border:1px solid #8e94636b;box-shadow:0 5px 16px #0005;padding:15px 23px 17px;background:#14211aeb}
.scene:has(#roomPhotoPrint:not([hidden])) #briefingLabel{border-bottom-color:#7d845533;margin-bottom:10px;padding-bottom:7px}
/* Keep the accessible name and keyboard focus, but no visible mouse label/box. */
body .scene [data-world-target="photo"],body .scene [data-world-target="photo"]:hover,body .scene [data-world-target="photo-info"],body .scene [data-world-target="photo-info"]:hover{border-color:transparent!important;background:transparent!important;outline:none!important}
body .scene [data-world-target="photo"]>span,body .scene [data-world-target="photo-info"]>span{display:none!important}
body .scene [data-world-target="photo"]:focus-visible,body .scene [data-world-target="photo-info"]:focus-visible{outline:1px dotted #e6c782!important;outline-offset:2px}
body .scene:has([data-world-target="photo"]:hover,[data-world-target="photo-info"]:hover) #roomPhotoPrint{filter:brightness(1.09) saturate(1.06)}
/* Preserve the youth computer and all embedded DOS/GANJA/Winamp behaviour. */
#homeComputerCloseup:not([data-location="youth"]){overflow:hidden}
#homeComputerCloseup:not([data-location="youth"]) .home-pc-art{flex-shrink:0;width:max(100vw,calc(100dvh * 1376 / 768));max-width:none}
#homeComputerCloseup:not([data-location="youth"]) .home-pc-back{background:#101713b8;border:0;padding:8px 12px;box-shadow:none;text-shadow:0 1px 2px #000}
#homeComputerCloseup:not([data-location="youth"]) .home-pc-back:hover{background:#101713d9;color:#fff0ca}
#homeComputerCloseup:not([data-location="youth"]) .home-pc-back:focus-visible{outline:1px dotted #e6c782;outline-offset:2px}
#homeComputerCloseup:not([data-location="youth"]) .home-pc-hint{left:14px;right:auto;bottom:12px;max-width:calc(100% - 28px);padding:6px 10px;margin:0;background:#101713bd;border:0;font-size:13px}
`;document.head.append(css);})();
