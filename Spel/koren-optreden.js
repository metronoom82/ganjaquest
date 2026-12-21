/* Independent Mais actors and photo-inspired pixel stage; presentation only. */
(()=>{'use strict';const scene=document.querySelector('.scene'),art=document.getElementById('sceneArt');if(!scene||!art)return;
const css=document.createElement('style');css.textContent='#korenStage{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;image-rendering:pixelated}#korenStage[hidden]{display:none}';document.head.append(css);
const canvas=document.createElement('canvas');canvas.id='korenStage';canvas.hidden=true;canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Mais live: maïskolf-zanger met aparte drummer achter het drumstel,gitarist,bassist en kruisende spots');scene.append(canvas);const c=canvas.getContext('2d');
const paths={stage:'achtergronden-herstel/koren-finale.webp',singer:'sprites/koren-zanger.webp',body:'sprites/koren-drummer-body.webp',left:'sprites/koren-drummer-arm-links.webp',right:'sprites/koren-drummer-arm-rechts.webp',kit:'sprites/koren-drumstel.webp',guitar:'sprites/koren-gitarist.webp',bass:'sprites/koren-bassist.webp'},images={};for(const[k,src]of Object.entries(paths)){const im=new Image();im.fetchPriority='low';im.decoding='async';afterSceneArt(['festival','endingFestival','end'],()=>{im.src=src});images[k]=im}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');let last=0;
function draw(t){requestAnimationFrame(draw);if(document.hidden||t-last<65)return;last=t;const on=(game.screen==='endingFestival'||(game.screen==='end'&&game.city==='Zandhoek'))&&!!artImages.podium&&art.src===artImages.podium.src,ready=Object.values(images).every(i=>i.complete&&i.naturalWidth);canvas.hidden=!(on&&ready);if(!on||!ready)return;
const w=Math.round(scene.clientWidth/2),h=Math.round(scene.clientHeight/2);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}c.imageSmoothingEnabled=false;c.fillStyle='#08090e';c.fillRect(0,0,w,h);const stage=images.stage,z=Math.min(w/stage.width,h/stage.height),rw=stage.width*z,rh=stage.height*z,ox=(w-rw)/2,oy=(h-rh)/2,still=reduced.matches,clock=still?0:t,transport=window.gameAudio?.transport?.(),phase=(!still&&transport?.playing&&transport.key==='koren'?transport.beat:clock/480)*Math.PI*2,beat=still?0:(1+Math.cos(phase))/2;
const X=x=>ox+rw*x,Y=y=>oy+rh*y;
c.drawImage(stage,ox,oy,rw,rh);
// Slow narrow crossing beams, no strobe. Source fixtures follow the photo-inspired rig.
c.save();c.globalCompositeOperation='screen';c.lineCap='round';for(let i=0;i<8;i++){const sx=X(.23+i*.077),sy=Y(i%2?.215:.27),target=.5+Math.sin(clock/2400+i*.9)*.4,ex=X(target),ey=Y(.86);for(const[width,alpha]of [[13,.018],[6,.035],[2,.10]]){c.strokeStyle=`rgba(${i%3?'173,208,225':'246,180,92'},${alpha*(.8+beat*.2)})`;c.lineWidth=width;c.beginPath();c.moveTo(sx,sy);c.lineTo(ex,ey);c.stroke()}}c.restore();
function actor(key,x,foot,height,angle=0,bob=0){const im=images[key],dh=rh*height,dw=dh*im.width/im.height;c.save();c.translate(Math.round(X(x)),Math.round(Y(foot)));c.rotate(angle);c.drawImage(im,-dw/2,-dh+bob,dw,dh);c.restore()}
// Drummer is behind the stationary kit. The original drawn arm pixels rotate at shoulders.
const df=.638,dh=rh*.32,dw=dh*images.body.width/images.body.height,dx=X(.50)-dw/2,dy=Y(df)-dh;
c.drawImage(images.body,dx,dy,dw,dh);
for(const[key,px,sign]of [['left',.36,-1],['right',.64,1]]){const a=still?0:sign*(.16+Math.max(0,Math.sin(phase+(sign<0?0:Math.PI)))*.68),pivotX=dx+dw*px,pivotY=dy+dh*.40;c.save();c.translate(pivotX,pivotY);c.rotate(a);c.drawImage(images[key],dx-pivotX,dy-pivotY,dw,dh);c.restore()}
actor('kit',.50,.654,.205);
// Bass-drum light catches the shared beat; kit itself never bounces with the singer.
if(!still){c.fillStyle=`rgba(239,182,88,${beat*.055})`;c.fillRect(X(.48),Y(.575),rw*.035,rh*.038)}
actor('guitar',.245,.855,.49,still?0:Math.sin(phase/2)*.012,still?0:Math.round(Math.sin(phase)*1));
actor('bass',.79,.85,.49,still?0:-Math.sin(phase/2+.6)*.012,still?0:Math.round(Math.sin(phase+.7)*1));
actor('singer',.59,.865,.545,still?0:Math.sin(phase/2)*.018,still?0:Math.round(-beat*2));
// Ground-hugging pixel smoke; clear faces and no additional painted limbs.
for(let n=0;n<28;n++){const drift=still?0:clock*.004,px=ox+((n*47+drift*(n%2?1:-1))%rw+rw)%rw,py=Y(.77+(n%5)*.018)+(still?0:Math.sin(clock/1200+n)*2);c.fillStyle=`rgba(149,167,174,${.025+(n%3)*.008})`;c.fillRect(Math.round(px),Math.round(py),18+n%4*6,3+n%3)}
const sy=stage.height*.89,sh=stage.height-sy;c.save();c.beginPath();c.rect(0,Y(.89),w,rh*.12+4);c.clip();const crowdBob=still?0:Math.round(Math.sin(phase/2));c.drawImage(stage,0,sy,stage.width,sh,ox,Y(.89)+crowdBob,rw,rh*.11+2);c.restore();
canvas.dataset.loaded='true';canvas.dataset.motion=still?'still':'playing';canvas.dataset.stageFoot=String(Y(.865));canvas.dataset.closeup='true';canvas.dataset.layers='singer,drummer-body,drummer-left,drummer-right,kit,guitar,bass';canvas.dataset.kitStatic='true';
}requestAnimationFrame(draw);
})();
