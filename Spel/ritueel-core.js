/* Shared, DOM-free ritual rules. No game state or storage writes. */
(function(root){'use strict';
function evaluateFill(tob,weed,zones,detail=null){const max=Math.max(...zones),min=Math.min(...zones),lumpy=max-min>24&&(zones[0]===0||zones[2]===0);if(tob<38)return{kind:'INBRANDER',label:'Te weinig tabak',points:103};if(tob>76)return{kind:'SLAPPE_JOINT',label:'Overvuld',points:103};if(lumpy)return{kind:'INBRANDER',label:'Ongelijk gevuld',points:103};if(tob>=40&&tob<=72&&weed>=50){const ratio=Math.max(0,1-(Math.abs(tob-50)+Math.abs(weed-50))/100);let even=Math.max(0,1-(max-min)/Math.max(1,max));if(detail){const all=[...detail.tabak,...detail.wiet],mean=all.reduce((a,b)=>a+b,0)/48;even=mean?Math.max(0,1-Math.sqrt(all.reduce((a,b)=>a+(b-mean)**2,0)/48)/mean):0}const perfect=Math.abs(tob-50)<.01&&Math.abs(weed-50)<.01&&even>=.82&&zones.every(v=>v>0);return{kind:'FAT_CONE',label:perfect?'Perfect gevuld':'Goed gevuld — verhouding of verdeling kan beter',points:perfect?250:Math.min(249,Math.round(170+79*ratio*even)),perfect}};return{kind:'DECENT_SPLIFF',label:'Degelijk gevuld',points:162}}
function doseFill(coverage,kind,fillCursor,lastDropCursor,first=false,fineDose=false){const localCapacity=100/24;const requested=fineDose?1:kind==='tabak'?(first?8:5):(first?10:6),other=kind==='tabak'?'wiet':'tabak';const weights=Array.from({length:24},(_,j)=>{const x=166+(j+.5)/24*334;return first?Math.max(0,1-Math.abs(x-fillCursor)/25):Array.from({length:7},(_,k)=>Math.max(0,1-Math.abs(x-(lastDropCursor+(fillCursor-lastDropCursor)*k/6))/25)).reduce((a,b)=>a+b,0)/7});
let remaining=requested,added=0;const deposits=[];
// Distribute only within the cursor stroke. No overflowing heap or remote removal.
for(let pass=0;pass<25&&remaining>1e-8;pass++){const eligible=weights.map((w,j)=>w>0&&coverage[kind][j]<localCapacity-1e-8?w:0),sum=eligible.reduce((a,b)=>a+b,0);if(!sum)break;const batch=remaining;let moved=0;for(let j=0;j<24;j++){if(!eligible[j])continue;const take=Math.min(batch*eligible[j]/sum,localCapacity-coverage[kind][j]),room=Math.max(0,localCapacity-coverage[kind][j]-coverage[other][j]),replaced=Math.min(coverage[other][j],Math.max(0,take-room));coverage[other][j]-=replaced;coverage[kind][j]+=take;moved+=take;deposits.push({x:166+(j+.5)/24*334,amount:take})}remaining-=moved;added+=moved;if(moved<1e-8)break}
return {added,deposits};
}
function summarizeFill(coverage){const tobacco=coverage.tabak.reduce((a,b)=>a+b,0),weed=coverage.wiet.reduce((a,b)=>a+b,0),zones=[0,0,0];for(let j=0;j<24;j++){const x=-100+(j+.5)/24*245,z=x< -20?0:x<65?1:2;zones[z]+=(coverage.tabak[j]+coverage.wiet[j])*.5}return {tobacco,weed,zones};}
function createCoverage(){return {tabak:Array(24).fill(0),wiet:Array(24).fill(0)};}
function createPoints(){return {malen:0,tip:0,vulling:0,rollen:0,afwerking:0};}
function tipScore(error=0){return Math.round(100-Math.min(55,error));}
function grinderFrame(grind){return Math.floor(grind/(Math.PI/4))%8;}
function advanceGrind(grind,delta){const value=grind+Math.abs(delta);return {value,percent:Math.min(100,Math.floor(value/(Math.PI*6)*100)),complete:value>=Math.PI*6};}
function advanceBalance(balance,velocity,elapsed,dt){velocity+=(Math.sin(elapsed/650)*24-balance*.12)*dt;velocity*=Math.pow(.93,dt*60);balance=Math.max(-100,Math.min(100,balance+velocity*dt*8));return {balance,velocity};}
function strokeQuality(balance){return Math.max(0,1-Math.abs(balance)/100);}
function rollingScore(scores){return Math.round(350*scores.reduce((a,b)=>a+b,0)/scores.length);}
function sealZone(x,y){if(x<165||x>515||y>85)return null;return Math.max(0,Math.min(11,Math.floor((x-165)/350*12)));}
function finishScore(points,sealTouches,record){const afwerking=Math.max(40,200-Math.max(0,sealTouches-22)*4),scored={...points,afwerking},total=Object.values(scored).reduce((a,b)=>a+b,0);return {afwerking,total,newRecord:total>record,record:Math.max(record,total)};}
function createSession(record=0){return {stage:'paper',coverage:createCoverage(),selectedMaterial:'tabak',tobPct:0,weedPct:0,fillCursor:320,lastDropCursor:320,cursorInside:true,fillReport:null,tipPlaced:false,grind:0,lastQuadrant:null,fill:[0,0,0],strokes:0,lastDirection:0,balance:0,velocity:0,balanceScores:[],seal:new Set(),sealTouches:0,record,points:createPoints()};}
const NEXT=Object.freeze({paper:'tip',tip:'grind',grind:'fill',fill:'roll',roll:'seal',seal:'close',close:'done'});
function transition(session,value){if(value!==session.stage&&NEXT[session.stage]!==value)throw new Error('Invalid ritual transition: '+session.stage+' -> '+value);session.stage=value;return value;}
function resetSession(session){const record=session.record;Object.assign(session,createSession(record));return session;}
function placeSessionTip(session,error=0){if(session.stage!=='tip')return false;session.tipPlaced=true;session.points.tip=tipScore(error);return true;}
function grindSession(session,delta){if(session.stage!=='grind')return null;const result=advanceGrind(session.grind,delta);session.grind=result.value;if(result.complete)session.points.malen=100;return result;}
function prepareSessionRoll(session){if(session.stage!=='fill'||session.tobPct+session.weedPct<25)return false;session.fillReport=evaluateFill(session.tobPct,session.weedPct,session.fill,session.coverage);session.points.vulling=session.fillReport.points;return true;}
function strokeSession(session,direction){if(session.stage!=='roll'||direction===session.lastDirection)return false;session.lastDirection=direction;session.strokes++;session.balanceScores.push(strokeQuality(session.balance));if(session.strokes>=12)session.points.rollen=rollingScore(session.balanceScores);return true;}
function finishSession(session){if(session.stage!=='close')return null;const scored=finishScore(session.points,session.sealTouches,session.record);session.points.afwerking=scored.afwerking;session.record=scored.record;transition(session,'done');return scored;}
const core=Object.freeze({createSession,resetSession,transition,placeSessionTip,grindSession,prepareSessionRoll,strokeSession,finishSession,createPoints,tipScore,grinderFrame,advanceGrind,advanceBalance,strokeQuality,rollingScore,sealZone,finishScore,evaluateFill,doseFill,summarizeFill,createCoverage,LOCAL_BIN_COUNT:24,LOCAL_CAPACITY:100/24,RECORD_KEY:'ganja-rolrecord-1000-v1',SCORE_MAX:1000});
if(typeof module==='object'&&module.exports)module.exports=core;
if(root)root.ritualCore=core;
})(typeof window!=='undefined'?window:null);
