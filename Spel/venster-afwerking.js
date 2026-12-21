/* Read-only close-up presentation. No game-state, save, photo-choice or travel callbacks. */
(()=>{'use strict';if(document.getElementById('vensterAfwerking'))return;const style=document.createElement('style');style.id='vensterAfwerking';style.textContent=`
/* The portrait stays complete; preserve a wooden frame without a browser-like ridge. */
#photoCloseup{padding:64px 32px 24px;gap:clamp(20px,4vw,60px);grid-template-columns:minmax(0,1fr) minmax(230px,300px);overflow:auto}
#photoCloseup .photo-frame{width:auto;height:min(76dvh,650px);max-width:100%;aspect-ratio:3/4;padding:12px;border:8px solid #795735;box-shadow:inset 0 0 0 1px #bd975c66,5px 8px 18px #0006;transform:rotate(-1deg);background:#352e22;min-width:0}
#photoCloseup .photo-frame img{object-fit:contain;background:#28281f}
#photoCloseup .photo-controls{max-height:calc(100dvh - 100px);padding:0 4px 4px;min-width:0}
#photoCloseup .photo-controls h2{font-size:21px;margin:0 0 12px}
#photoCloseup .photo-controls p{font-size:15px;line-height:1.5}
#photoCloseup [data-photo-choice]{position:relative;text-align:left;background:transparent;color:#eadfc5;border:0;border-left:2px solid transparent;padding:9px 12px;margin:4px 0;min-height:40px;outline:none}
#photoCloseup [data-photo-choice]:hover{color:#fff2c7;background:#ead8a70b}
#photoCloseup [data-photo-choice][aria-pressed=true]{color:#fff1bd;border-left-color:#d4bc7d;background:#ead8a712;outline:none;font-weight:bold}
#photoCloseup :is(button,.photo-frame):focus-visible{outline:1px dotted #e6c782;outline-offset:3px}
#photoCloseup .photo-status{color:#c6bea8;font-size:13px!important;margin:14px 0 0}
#photoCloseup .photo-back,#homeFlyerCloseup button{position:fixed!important;top:12px!important;left:14px!important;width:auto!important;margin:0!important;padding:8px 12px!important;background:#101713b8!important;color:#eee1bf!important;border:0!important;box-shadow:none!important;font:14px Georgia!important;z-index:2;cursor:pointer}
#photoCloseup .photo-back:hover,#homeFlyerCloseup button:hover{background:#101713d9!important;color:#fff0ca!important}
#homeFlyerCloseup button:focus-visible{outline:1px dotted #e6c782!important;outline-offset:3px}
/* Keep the actual poster, dates, destination and route, not extra HTML paper borders. */
#homeFlyerCloseup{padding:64px 28px 24px!important;background:#101713f5!important;overflow:auto}
#homeFlyerCloseup>article{display:grid;grid-template-columns:minmax(0,1fr) minmax(230px,300px);align-items:center;gap:0 36px;width:min(100%,1050px)!important;max-height:calc(100dvh - 92px)!important;overflow:auto!important;background:transparent!important;color:#eee1bf!important;padding:0!important;border:0!important;font:16px/1.6 Georgia!important}
#homeFlyerCloseup>article>img{grid-column:1;grid-row:1/span 8;width:100%!important;max-height:calc(100dvh - 100px)!important;object-fit:contain!important;margin:0!important;filter:drop-shadow(3px 5px 8px #0006)}
#homeFlyerCloseup>article>:not(img):not(button){grid-column:2}
#homeFlyerCloseup>article>h2,#homeFlyerCloseup>article>h3{display:none}
#homeFlyerCloseup>article>p{margin:8px 0;align-self:center}
/* Keep the technical read-only explanation accessible, without filling the image. */
#homeFlyerCloseup>article>p:last-of-type{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip-path:inset(50%);white-space:nowrap}
/* Keep original 144×184 inventory artwork and shadow; avoid an exaggerated flash. */
#bagToggle:hover{filter:brightness(1.08) saturate(1.04) drop-shadow(2px 3px 1px #000b)}
#bagToggle:focus-visible{outline:1px dotted #e6c782;outline-offset:2px}
@media(max-width:650px){
 #photoCloseup{padding:58px 16px 20px;grid-template-columns:minmax(0,1fr);gap:18px;align-content:start}
 #photoCloseup .photo-frame{height:min(44dvh,370px);padding:8px;border-width:6px}
 #photoCloseup .photo-controls{width:min(100%,420px);justify-self:center;max-height:none;overflow:visible}
 #photoCloseup .photo-controls h2{font-size:19px;margin-bottom:8px}
 #photoCloseup .photo-options{display:grid;grid-template-columns:1fr 1fr;gap:3px 8px}
 #photoCloseup .photo-status{margin-top:8px}
 #homeFlyerCloseup{align-items:flex-start!important;padding:58px 16px 20px!important}
 #homeFlyerCloseup>article{grid-template-columns:minmax(0,1fr);gap:10px;max-height:none!important;overflow:visible!important}
 #homeFlyerCloseup>article>img{grid-column:1;grid-row:auto;max-height:64dvh!important}
 #homeFlyerCloseup>article>:not(img):not(button){grid-column:1}
}
`;document.head.append(style);})();
