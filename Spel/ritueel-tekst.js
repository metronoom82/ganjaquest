/* Mechanic UI translation; independent of game state. */
(function(root){'use strict';
const pairs=[
['Klik op het pakje om te beginnen. Rol op je gemak; dit verandert geen spelwaarden.','Click the packet to begin. Take your time; this does not change any game values.'],
['1 · Vloeitje neerleggen','1 · Lay down a paper'],['2 · Tip plaatsen','2 · Place the tip'],['3 · Zelf malen','3 · Grind by hand'],['4 · Vullen en verdelen','4 · Fill and distribute'],['5 · Vormen en rollen','5 · Shape and roll'],['6 · Plakrand afwerken','6 · Seal the edge'],['7 · Dichtdrukken','7 · Press closed'],['Roll voltooid','Roll complete'],
['Mechanicaproef: klik op het pakje. Geen tijdsdruk; nog geen invloed op het hoofdspel.','Mechanics preview: click the packet. No time pressure or effects on the main game.'],
['Voeg eerst vulling toe. Kies tabak of wiet en doseer op het vloeitje.','Add some filling first. Select tobacco or weed and dose onto the paper.'],
['Sleep afwisselend omhoog en omlaag. Corrigeer links/rechts om de bewegende meter rond het midden te houden. Pijltjes werken ook.','Drag alternately up and down. Correct left/right to keep the moving meter near the centre. Arrow keys also work.'],
['Sleep met de linkerknop van links naar rechts langs de bovenrand. Bedek de rand; ga er niet onnodig vaak overheen.','Hold the left mouse button and drag along the upper edge from left to right. Cover the edge without going over it unnecessarily.'],
['Sleep de losse tip naar het linker uiteinde van het vloeitje. Toetsenbord: T om te plaatsen.','Drag the loose tip to the left end of the paper. Keyboard: T to place it.'],
['Maak drie volledige cirkels over de grinder. Toetsenbord: herhaal ↑ → ↓ ←.','Make three full circles over the grinder. Keyboard: repeat ↑ → ↓ ←.'],
['Leg de tip op het linker uiteinde van het vloeitje.','Place the tip at the left end of the paper.'],
['Kies tabak of wiet en houd links boven het vloeitje ingedrukt om te doseren. Verplaats de muis om te verdelen. X = tabak, Z = wiet; pijltjes verplaatsen; Enter = klaar.','Select tobacco or weed and hold the left mouse button over the paper to dose. Move the mouse to distribute. X = tobacco, Z = weed; arrows move; Enter = done.'],
['Per plek past een beperkte hoeveelheid. Beweeg de cursor over de hele lengte. Een ander ingrediënt vervangt alleen de vulling op die plek. Shift = fijn doseren.','Each spot has limited capacity. Move the cursor along the full length. A different ingredient replaces filling only at that spot. Shift = fine dosing.'],
['Dichtdrukken: maak één neerwaartse strijkbeweging over de joint. Toetsenbord: ↓.','Press closed: make one downward stroke over the joint. Keyboard: ↓.'],['Druk ↓ om de naad dicht te strijken.','Press ↓ to smooth the seam closed.'],
['Tabak [X]','Tobacco [X]'],['Wiet [Z]','Weed [Z]'],['Vulling klaar','Filling done'],['Tip — sleep naar het linker uiteinde','Tip — drag to the left end'],['Grinder — maak cirkels of gebruik de pijltjes','Grinder — make circles or use the arrow keys'],
['Goed gevuld — verhouding of verdeling kan beter','Well filled — ratio or distribution could improve'],['Perfect gevuld','Perfectly filled'],['Te weinig tabak','Too little tobacco'],['Ongelijk gevuld','Unevenly filled'],['Overvuld','Overfilled'],['Degelijk gevuld','Decently filled']];
const exact=Object.fromEntries(pairs);
function english(text){if(exact[text])return exact[text];return text
.replace(/^Malen: /,'Grinding: ')
.replace(/^Rollen (\d+)\/12 — houd de balansmeter rond het midden\.$/,'Rolling $1/12 — keep the balance meter near the centre.')
.replace(/^Deze plek zit vol met (tabak|wiet)\. Beweeg de cursor verder over de lengte van het vloeitje\.$/,(_,k)=>'This spot is full of '+(k==='tabak'?'tobacco':'weed')+'. Move the cursor further along the paper.')
.replace(/^Vulmeters — tabak /,'Filling — tobacco ').replace(/% · wiet /g,'% · weed ').replace(/% · totaal /g,'% · total ')
.replace(/^Persoonlijk record: /,'Personal best: ')
.replace(/ — nieuw persoonlijk record!/g,' — new personal best!').replace(/\. Steek aan met muiswiel en linkerklik\./g,'. Light it using the mouse wheel and left click.')
.replace(/^Malen /,'Grinding ').replace(/ · Vulling /g,' · Filling ').replace(/ · Rollen /g,' · Rolling ').replace(/ · Afwerking /g,' · Finishing ')
.replace(/Goed gevuld — verhouding of verdeling kan beter/g,exact['Goed gevuld — verhouding of verdeling kan beter']).replace(/Perfect gevuld/g,exact['Perfect gevuld']).replace(/Te weinig tabak/g,exact['Te weinig tabak']).replace(/Ongelijk gevuld/g,exact['Ongelijk gevuld']).replace(/Overvuld/g,exact['Overvuld']).replace(/Degelijk gevuld/g,exact['Degelijk gevuld']);}
const api=Object.freeze({translate:(text,language)=>language==='ja'?(window.gameI18n?.translate(text)||text):language==='en'?english(text):text});if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.ritualText=api;
})(typeof window!=='undefined'?window:null);
