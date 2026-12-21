// Woorden die alleen in het Nederlands voorkomen. Woorden die ook Engels zijn
// (door, die, is, was, of, in, to) staan er bewust niet in, anders slaat de
// meting aan op Engelse tekst.
const DUTCH = new Set(('het een je jij niet van dat maar wel nog ook zijn hebt heeft wordt word ' +
  'kunt kan moet weer bij uit aan er deze dit mijn jouw ons onze hun omdat tot over zich geen ' +
  'alleen nu hier daar iets niets goed slecht de en naar voor met zonder tussen tegen tijdens ' +
  'omdat terwijl wanneer hoeveel waarom welke wie wij ze zij zou kon ging gaat doen deed maken ' +
  'worden hebben hadden waren was? altijd nooit soms steeds even snel laat vroeg geld tijd ' +
  'nacht stad trein kaartje deur dag uur minuten wiet').split(' ')
  .filter(w => w && w !== 'was?'));
const words = t => String(t).toLowerCase().match(/[a-zà-ž]+/g) || [];
function dutchHits(text) {
  return words(text).filter(w => DUTCH.has(w)).length;
}
// Nederlands als er minstens twee typisch Nederlandse woorden in staan.
function looksDutch(text) {
  const t = String(text).replace(/\s+/g, ' ').trim();
  if (t.length < 8) return false;
  return dutchHits(t) >= 2;
}
module.exports = { looksDutch, dutchHits };
