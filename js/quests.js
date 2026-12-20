// Dorpelingen en quests: wie waar staat, wat ze zeggen, wat je moet doen en wat je ervoor krijgt. Plus de quest-motor.
import { THREE, scene, MAT, maakPlaatje } from './render.js';
import { K, TAU, klem, rnd, kies, zaad, stuur, op, hoekVerschil } from './basis.js';
import { hoogte, steilheid, grijs, grond, rondToe } from './wereld.js';
import { P, ZONES } from './plekken.js';
import { G, S, krijgXp, inTas, stats, bewaar } from './staat.js';
import { maakItem, maakUniek, xpQuest, SPUL, KLASSEN, VIJAND } from './data.js';
import { tekenMens, JAIMY, HUID, HAAR } from './poppetjes.js';
import { ding, dingWeg, werkers, MODEL, kampvuren } from './kaart.js';
import { plek, maakVijand } from './vijanden.js';
import { stoot, v3, genees } from './spel.js';
import { sfx } from './geluid.js';
import { I, ACTIES, knopNaam } from './invoer.js';

const bij = (p, dx = 0, dz = 0) => [p[0] + dx, p[1] + dz];
// ------------------------------------------------------------------ dorpelingen
export const NPCS = {
  jaimy: { naam: 'Jaimy', titel: 'Meestersmid', p: bij(P.dorp, 6, -9), look: { ...JAIMY, schort: '#3a3550' }, praat: ['Ik smeed, jij redt de wereld. Eerlijke verdeling, toch?', 'Botto, niet aan de blaasbalg zitten.'] },
  trainer: { naam: 'Meester Do', titel: 'Wapenmeester', p: bij(P.oefenveld, -5, 4), handel: 'trainer', look: { huid: HUID.tint, haar: HAAR.grijs, haarStijl: 'staart', baard: 'kort', shirt: '#7a3b2e', broek: '#3a3550', helm: 'band', helmKleur: '#ff5757' }, praat: ['Wil je een ander wapen leren? Of je vaardigheden opnieuw verdelen? Dat kan bij mij.'] },
  wachter: { naam: 'Wachter Wout', titel: 'Poortwachter', p: bij(P.dorp, 4, -38), look: { huid: HUID.licht, haar: HAAR.bruin, haarStijl: 'kort', snor: true, snorKleur: '#6b4a32', shirt: '#8d93a6', broek: '#4a4f7a', helm: 'helm', helmKleur: '#8d93a6', helmKleur2: '#ff5757', wapen: 'zwaard', schild: '#0061e0' }, praat: ['Ik hou de poort in de gaten. En de poort mij.'] },
  burgemeester: { naam: 'Berta Bolster', titel: 'Burgemeester', p: bij(P.dorp, -6, -11), look: { huid: HUID.licht, haar: HAAR.rood, haarStijl: 'knot', shirt: '#7a4fc4', shirt2: '#fff069', broek: '#5b3797', cape: '#ff5757', breed: 1.15 }, praat: ['Eikenrode is klein, maar we hebben wel een put. En nu ook een held.'] },
  oma: { naam: 'Oma Griet', titel: 'Kruidenvrouw', p: bij(P.dorp, -10.5, 8.5), handel: 'drank', look: { huid: HUID.licht, haar: HAAR.wit, haarStijl: 'knot', ogen: 'lach', shirt: '#f9b3d5', schort: '#fffefb', broek: '#7a4fc4', lang: 0.9 }, praat: ['Een drankje op zijn tijd houdt de wolven van het lijf.'] },
  smid: { naam: 'Barend', titel: 'Wapens en pantser', p: bij(P.dorp, 9.5, 10.5), handel: 'uitrusting', look: { huid: HUID.tint, haarStijl: 'kaal', baard: 'lang', baardKleur: HAAR.rood, shirt: '#8a5a3c', schort: '#3a3550', breed: 1.25 }, praat: ['Alles wat ik verkoop is scherp. Behalve de helmen.'] },
  mo1: { naam: 'Mo', titel: 'Marskramer', p: bij(P.dorp, 12.5, -4), handel: 'curiosa', look: { huid: HUID.donker, haar: HAAR.zwart, haarStijl: 'kort', ogen: 'lach', shirt: '#e8b84a', shirt2: '#ff5757', broek: '#0061e0', helm: 'veer', helmKleur: '#ff5757', helmKleur2: '#fff069', cape: '#0061e0' }, praat: ['Ringen, rollen, bananen voor je robot. Mo heeft alles.'] },
  pien: { naam: 'Pien', titel: '', p: bij(P.dorp, -4, 13), look: { huid: HUID.licht, haar: HAAR.blond, haarStijl: 'lang', ogen: 'lach', shirt: '#ff5757', broek: '#0061e0', lang: 0.72 }, praat: ['Is die robot echt? Mag ik hem aaien?'] },
  boer: { naam: 'Boer Teun', titel: '', p: bij(P.boerderij, 3, -3), look: { huid: HUID.tint, haar: HAAR.blond, haarStijl: 'kort', shirt: '#38c789', broek: '#8a5a3c', helm: 'veer', helmKleur: '#e8c66a', helmKleur2: '#ff5757', breed: 1.1 }, praat: ['Kippen. Altijd weer die kippen.'] },
  mirte: { naam: 'Mirte', titel: 'Woudloper', p: bij(P.mosbrug, 3, -5), look: { huid: HUID.tint, haar: HAAR.rood, haarStijl: 'staart', shirt: '#2f6b4f', shirt2: '#e8c66a', broek: '#5e3d2a', helm: 'kap', helmKleur: '#2f6b4f', cape: '#2f6b4f', wapen: 'boog', koker: '#8a5a3c' }, praat: ['Het woud fluistert. Meestal over spinnen.'] },
  pimpel: { naam: 'Professor Pimpel', titel: 'Geleerde', p: bij(P.mosbrug, -6, 3), look: { huid: HUID.licht, haar: HAAR.wit, haarStijl: 'kort', baard: 'lang', baardKleur: HAAR.wit, shirt: '#0061e0', shirt2: '#fff069', broek: '#0061e0', helm: 'punthoed', helmKleur: '#0061e0', helmKleur2: '#fff069' }, praat: ['Fascinerend! Gevaarlijk, maar fascinerend.'] },
  wilma: { naam: 'Waardin Wilma', titel: 'Herberg De Natte Mosbal', p: bij(P.mosbrug, 3.5, 14), handel: 'drank', look: { huid: HUID.licht, haar: HAAR.bruin, haarStijl: 'knot', ogen: 'lach', shirt: '#ff5757', schort: '#fffefb', broek: '#5e3d2a', breed: 1.2 }, praat: ['Soep van de dag is paddenstoel. Gisteren ook.'] },
  finn: { naam: 'Finn', titel: 'Pijlenmaker', p: bij(P.mosbrug, 14.5, 3), handel: 'uitrusting', look: { huid: HUID.licht, haar: HAAR.blond, haarStijl: 'kort', shirt: '#8a5a3c', broek: '#2f6b4f', schort: '#5e3d2a' }, praat: ['Een pijl is zo recht als de boom waar hij vandaan komt.'] },
  mo2: { naam: 'Mo', titel: 'Marskramer', p: bij(P.mosbrug, 9, 12), handel: 'curiosa', kopie: 'mo1', praat: ['Jij hier ook? Ik ben een kortere weg gegaan.'] },
  bard: { naam: 'Bard Bas', titel: '', p: bij(P.mosbrug, -3, 9), als: () => Q.af('q15') || Q.staat('q15')?.d[0] >= 1, look: { huid: HUID.licht, haar: HAAR.bruin, haarStijl: 'lang', ogen: 'lach', snor: true, shirt: '#ff5757', shirt2: '#fff069', broek: '#0061e0', helm: 'veer', helmKleur: '#7a4fc4', helmKleur2: '#fff069' }, praat: ['Ik schrijf een lied over jullie. Het rijmt nog niet.'] },
  hilde: { naam: 'Thane Hilde', titel: 'Vrouwe van Steenwacht', p: bij(P.steenwacht, 2, -6), look: { huid: HUID.tint, haar: HAAR.rood, haarStijl: 'lang', shirt: '#8d93a6', shirt2: '#fff069', broek: '#4a4f7a', schouder: '#c9d2e3', schouderStijl: 'stekel', helm: 'vleugel', helmKleur: '#c9d2e3', cape: '#0061e0', lang: 0.85, breed: 1.25 }, praat: ['Een dwerg vergeet nooit. Vooral geen orks.'] },
  brom: { naam: 'Brouwer Brom', titel: 'Drank en soep', p: bij(P.steenwacht, 0, 15.5), handel: 'drank', look: { huid: HUID.tint, haarStijl: 'kaal', baard: 'lang', baardKleur: HAAR.bruin, shirt: '#e8b84a', schort: '#fffefb', lang: 0.85, breed: 1.3 }, praat: ['Mijn bier is zo sterk dat het zelf de trap op loopt.'] },
  borin: { naam: 'Borin', titel: 'Runensmid', p: bij(P.steenwacht, 15, 2.5), handel: 'uitrusting', look: { huid: HUID.tint, haar: HAAR.zwart, haarStijl: 'kort', baard: 'lang', baardKleur: HAAR.zwart, shirt: '#4a4f7a', schort: '#3a3550', lang: 0.85, breed: 1.3 }, praat: ['Staal moet je slaan tot het luistert.'] },
  stina: { naam: 'Stina', titel: 'Stalmeester', p: bij(P.steenwacht, -16, 2), look: { huid: HUID.licht, haar: HAAR.blond, haarStijl: 'staart', shirt: '#8a5a3c', broek: '#5e3d2a', lang: 0.88, breed: 1.1 }, praat: ['Een goed paard is het halve werk. De andere helft is erop blijven zitten.'] },
  gijs: { naam: 'Gijs', titel: 'Geitenhoeder', p: bij(P.steenwacht, -5, 12), look: { huid: HUID.licht, haar: HAAR.grijs, haarStijl: 'kort', baard: 'kort', baardKleur: HAAR.grijs, shirt: '#d9c08a', broek: '#8a5a3c', helm: 'leer', helmKleur: '#8a5a3c', lang: 0.85 }, praat: ['Mijn geiten zijn slimmer dan orks. Dat is geen compliment voor de geiten.'] },
  kai: { naam: 'Kai', titel: 'Klimmer', p: bij(P.klimroute, 3, 3), look: { huid: HUID.donker, haar: HAAR.zwart, haarStijl: 'kort', ogen: 'lach', shirt: '#38c789', broek: '#0061e0', helm: 'band', helmKleur: '#fff069' }, praat: ['Niet naar beneden kijken. Of juist wel, mooi uitzicht.'] },
  mo3: { naam: 'Mo', titel: 'Marskramer', p: bij(P.steenwacht, -15.5, -3.5), handel: 'curiosa', kopie: 'mo1', praat: ['Bergop met een handkar. Vraag maar niet hoe.'] },
  noor: { naam: 'Noor', titel: 'Karavaanleider', p: bij(P.zandhaven, 4, -5), look: { huid: HUID.donker, haar: HAAR.zwart, haarStijl: 'lang', shirt: '#0061e0', shirt2: '#fff069', broek: '#e8b84a', helm: 'kap', helmKleur: '#fffefb', cape: '#fffefb' }, praat: ['In de woestijn is schaduw goud waard. Alleen niet die van Morvath.'] },
  abel: { naam: 'Abel', titel: 'Archeoloog', p: bij(P.zandhaven, -5, -9), look: { huid: HUID.licht, haar: HAAR.bruin, haarStijl: 'kort', snor: true, snorKleur: '#6b4a32', shirt: '#d9c08a', broek: '#8a5a3c', helm: 'veer', helmKleur: '#b07a48', helmKleur2: '#fffefb' }, praat: ['Niet aanraken! O, je raakt het al aan.'] },
  wim: { naam: 'Wim', titel: 'Waterdrager', p: bij(P.zandhaven, 9, -11), look: { huid: HUID.tint, haar: HAAR.zwart, haarStijl: 'kort', shirt: '#7ad7ff', broek: '#fffefb', breed: 1.1 }, praat: ['Water is leven. En het is op.'] },
  rashid: { naam: 'Rashid', titel: 'Wapenhandelaar', p: bij(P.zandhaven, -4, 8), handel: 'uitrusting', look: { huid: HUID.donker, haar: HAAR.zwart, haarStijl: 'kort', baard: 'kort', baardKleur: HAAR.zwart, shirt: '#ff5757', shirt2: '#fff069', broek: '#fffefb', helm: 'band', helmKleur: '#fff069' }, praat: ['Speciale prijs, alleen voor jou. En voor iedereen na jou.'] },
  layla: { naam: 'Layla', titel: 'Kruiden en dranken', p: bij(P.zandhaven, 3.5, 10), handel: 'drank', look: { huid: HUID.donker, haar: HAAR.zwart, haarStijl: 'lang', ogen: 'lach', shirt: '#b98bff', shirt2: '#fff069', broek: '#7a4fc4' }, praat: ['Dit drankje smaakt naar zand. Alles smaakt hier naar zand.'] },
  mo4: { naam: 'Mo', titel: 'Marskramer', p: bij(P.zandhaven, 7.5, 3), handel: 'curiosa', kopie: 'mo1', praat: ['Hier is het warm. Daarom verkoop ik ook wanten. Niemand koopt ze.'] },
  zafira: { naam: 'Zafira', titel: 'Arenameester', p: bij(P.arena, 0, 17.5), look: { huid: HUID.donker, haar: HAAR.rood, haarStijl: 'staart', ogen: 'boos', shirt: '#ff5757', broek: '#3a3550', schouder: '#fff069', schouderStijl: 'stekel', breed: 1.2 }, praat: ['De arena wacht. Het zand heeft dorst.'] },
  sfinx: { naam: 'De Sfinx', titel: 'Oeroud en eigenwijs', p: bij(P.sfinx, -4.5, 3.5), look: { huid: '#e6b877', haarStijl: 'kaal', ogen: 'boos', shirt: '#e6b877', broek: '#d9a55f', helm: 'kroon', helmKleur: '#0061e0', helmKleur2: '#fff069', breed: 1.3, lang: 1.1 }, praat: ['Ik zit hier al drieduizend jaar. Ik heb geen haast.'] },
  vera: { naam: 'Kapitein Vera', titel: 'Leider van het verzet', p: bij(P.laatstelicht, 3, -4), look: { huid: HUID.licht, haar: HAAR.wit, haarStijl: 'kort', shirt: '#0061e0', shirt2: '#fff069', broek: '#4a4f7a', schouder: '#c9d2e3', schouderStijl: 'rand', cape: '#ff5757', wapen: 'zwaard', schild: '#fff069' }, praat: ['Zolang dit vuur brandt, is Aldoria niet verloren.'] },
  otto: { naam: 'Oude Otto', titel: 'Monnik', p: bij(P.laatstelicht, -5, -3), look: { huid: HUID.licht, haarStijl: 'kaal', baard: 'lang', baardKleur: HAAR.wit, ogen: 'lach', shirt: '#b07a48', broek: '#8a5a3c', helm: 'kap', helmKleur: '#8a5a3c' }, praat: ['Ik bid voor jullie. En ik duim. Je weet maar nooit.'] },
  daan: { naam: 'Daan', titel: 'Overgelopen doodsridder', p: bij(P.laatstelicht, -3, 5), look: { huid: HUID.grijs, haar: HAAR.zwart, haarStijl: 'kort', ogen: 'boos', shirt: '#3a3550', shirt2: '#9a6bff', broek: '#2a2440', schouder: '#5a5470', schouderStijl: 'stekel', wapen: 'zwaard' }, praat: ['Ik heb aan de verkeerde kant gestaan. Het eten was daar ook slechter.'] },
  kor: { naam: 'Kor', titel: 'Kwartiermeester', p: bij(P.laatstelicht, -3, 8.5), handel: 'alles', look: { huid: HUID.tint, haar: HAAR.bruin, haarStijl: 'kort', snor: true, snorKleur: '#6b4a32', shirt: '#8d93a6', broek: '#4a4f7a', schort: '#3a3550' }, praat: ['Laatste winkel voor het einde van de wereld.'] },
};

// ------------------------------------------------------------------ quests
// doel: dood (wat, n) | item (naam, van, kans, n) | raap (id, n, plek, straal, model) | praat (npc) | ga (plek, r) | gebruik (id, n) | vlag (vlag)
const d = { dood: (wat, n, tekst, waar) => ({ t: 'dood', wat: [].concat(wat), n, tekst, waar }), item: (naam, van, n, kans, waar) => ({ t: 'item', naam, van: [].concat(van), n, kans, tekst: naam, waar }),
  raap: (id, n, tekst, plek_, straal, model, vast) => ({ t: 'raap', id, n, tekst, waar: plek_, straal, model, vast }), praat: (npc, tekst) => ({ t: 'praat', npc, n: 1, tekst, waar: NPCS[npc].p }),
  ga: (plek_, r, tekst) => ({ t: 'ga', waar: plek_, r, n: 1, tekst }), gebruik: (id, n, tekst, waar) => ({ t: 'gebruik', id, n, tekst, waar }), vlag: (vlag, tekst, waar) => ({ t: 'vlag', vlag, n: 1, tekst, waar }) };
export const QUESTS = [
  // ---------------- De Groene Marken
  { id: 'q1', naam: 'Een held ontwaakt', gever: 'jaimy', inlever: 'trainer', lvl: 1, tekst: 'Jullie vielen zomaar uit de lucht! Precies zoals de oude profetie zegt. Twee vreemdelingen, een met een snor en een van blik. Ik ben Jaimy, de smid. Luister. De Schaduwkoning Morvath heeft de Zonnekroon gebroken en de vijf scherven aan zijn handlangers gegeven. Sindsdien is het land grauw. Jullie moeten ze terughalen. Ga eerst langs Meester Do op het oefenveld, net buiten de oostpoort. Die leert je hoe alles hier werkt.',
    klaar: 'Zo, dus jij gaat de wereld redden. Dan gaan we eerst kijken of je iets kunt raken.', hint: 'Meester Do staat op het oefenveld, net buiten de oostpoort van Eikenrode.', doel: [d.praat('trainer', 'Praat met Meester Do')], geef: { spul: [['drank1', 2]] } },
  { id: 'q2', naam: 'Eerst oefenen', gever: 'trainer', lvl: 1, na: ['q1'], tekst: 'Zie je die stropoppen? Houd je aanvalsknop ingedrukt, richt met het kruisje en laat los. Mik op het hoofd, dat doet het meeste pijn. Rollen doe je met shift. Sla er vier aan flarden.',
    bezig: 'Die poppen slaan niet terug. Nog niet.', klaar: 'Niet slecht! Hier, handschoenen. Tegen de blaren.', hint: 'Schiet vier oefenpoppen kapot op het oefenveld. Mik op het hoofd.', doel: [d.dood('oefenpop', 4, 'Oefenpoppen verslagen', P.oefenveld)], geef: { item: ['handen', 1] } },
  { id: 'q3', naam: 'Wolven aan de poort', gever: 'wachter', lvl: 1, na: ['q2'], tekst: 'Sinds het land grauw is, komen de wolven tot aan de poort. Gisteren at er een mijn boterham op. Ik stond erbij. Jaag er acht weg, ten noorden van het dorp.',
    bezig: 'Ze zitten in het veld ten noorden van de poort.', klaar: 'Eindelijk kan ik weer rustig lunchen. Kies maar iets uit.', hint: 'De wolven lopen in het veld recht ten noorden van Eikenrode. Rol weg als de grond rood kleurt.', doel: [d.dood('wolf', 8, 'Wolven verslagen', P.wolvenveld)], geef: { keuze: ['voeten', 'benen'] } },
  { id: 'q4', naam: 'Zwijnenstoofpot', gever: 'oma', lvl: 1, na: ['q2'], tekst: 'Helden moeten eten. Breng me vijf zwijnenhazen van de everzwijnen in het oosten en zes bosjes veldkruid uit de bloemenwei in het westen. Dan maak ik stoofpot. En drankjes.',
    bezig: 'Zwijnen in het oosten, kruid in het westen.', klaar: 'Ruik eens! Nee, niet aankomen. Hier, neem deze drankjes mee.', hint: 'Everzwijnen lopen ten oosten van het dorp. Het veldkruid staat in de bloemenwei in het westen.', doel: [d.item('Zwijnenhaas', 'everzwijn', 5, 0.7, P.zwijnenbos), d.raap('kruid', 6, 'Veldkruid geplukt', P.bloemenwei, 22, 'kruid')], geef: { spul: [['drank1', 4]], item: ['ring', 1] } },
  { id: 'q5', naam: 'Kippen los!', gever: 'boer', lvl: 2, na: ['q2'], tekst: 'De goblins hebben mijn hek gesloopt en nu lopen mijn kippen overal. Vang er zes. Vangen, hè. Niet schieten!',
    bezig: 'Tok tok. Ze zitten rond de boerderij.', klaar: 'Mijn meisjes! Hier, mijn oude strohoed. Staat je vast beter dan mij.', hint: 'De ontsnapte kippen scharrelen rond de boerderij ten zuiden van het dorp. Loop ernaartoe en pak ze op.', doel: [d.raap('kip', 6, 'Kippen gevangen', P.boerderij, 26, 'kip')], geef: { uniek: ['imkerhoed'] } },
  { id: 'q6', naam: 'De rovers van de molen', gever: 'burgemeester', lvl: 2, na: ['q3'], tekst: 'Struikrovers hebben de oude molen bezet en ons graan gestolen. Geen graan, geen brood, geen blije burgers. Verjaag zes rovers en haal vier zakken graan terug.',
    bezig: 'De molen staat ten noordwesten van het dorp.', klaar: 'Brood voor iedereen! Je mag iets uitkiezen uit de dorpskist.', hint: 'De molen staat ten noordwesten van Eikenrode. Pas op voor de rookbommen van de rovers.', doel: [d.dood('bandiet', 6, 'Struikrovers verslagen', P.molen), d.raap('graan', 4, 'Graanzakken teruggehaald', P.molen, 11, 'zak')], geef: { keuze: ['borst', 'schouders'], goud: 20 } },
  { id: 'q7', naam: 'Piens pop', gever: 'pien', lvl: 2, na: ['q2'], tekst: 'Een goblin heeft mijn pop Lotje gepakt! Hij is ermee de oude wachttoren op geklommen, helemaal bovenin. Kun jij klimmen? Je robot kan toch ook klimmen?',
    bezig: 'Lotje zit bovenin de wachttoren, in het oosten.', klaar: 'LOTJE! Dank je wel! Mijn opa zei dat ik je deze mocht geven. Er zitten veren in.', hint: 'Klim via de houten plankjes rond de wachttoren ten oosten van het dorp. Bovenop staat een kistje.', doel: [d.gebruik('popkist', 1, 'Lotje gevonden', P.wachttoren)], geef: { uniek: ['springlaarzen'] } },
  { id: 'q8', naam: 'Runen van de Ouden', gever: 'jaimy', lvl: 3, na: ['q3'], tekst: 'Ten noordwesten staat een kring van runestenen. De Ouden gebruikten die om te zien wat verborgen is. Raak er een aan, kijk welke stenen oplichten en doe ze na. Dan laten ze ons zien waar de eerste scherf is.',
    bezig: 'De stenen lichten op in een volgorde. Doe die precies na.', klaar: 'De stenen wezen naar het goblinkamp op de heuvel in het noordoosten. Snagga Scheeftand dus. Neem deze rol, je zult het nodig hebben.', hint: 'Bij de runestenen: raak een steen aan, kijk goed welke oplichten en raak ze daarna in dezelfde volgorde aan.', doel: [d.vlag('runen', 'Raadsel van de runestenen opgelost', P.runestenen)], geef: { rol: 1 } },
  { id: 'q9', naam: 'Goblins!', gever: 'wachter', lvl: 3, na: ['q3'], tekst: 'Er zitten goblins op de weg naar het noordoosten. Ze gooien met alles wat los zit. Ruim er tien op, dan durft de bakker weer langs.',
    bezig: 'Tien goblins. Ze zitten langs de weg naar de heuvel.', klaar: 'Tien minder. Kies maar wat uit.', hint: 'De goblins zitten langs de weg naar het noordoosten, onder aan de heuvel met het goblinkamp. De schutters kun je het best eerst pakken.', doel: [d.dood(['goblin', 'goblinboog'], 10, 'Goblins verslagen', P.goblinveld)], geef: { keuze: ['hoofd', 'handen'] } },
  { id: 'q10', naam: 'Snagga Scheeftand', gever: 'jaimy', lvl: 4, na: ['q8', 'q9'], baas: true, tekst: 'Snagga Scheeftand heeft de Scherf van de Dageraad. Hij zit in zijn kamp op de heuvel in het noordoosten. Hij is groot, hij stinkt en hij roept hulp als het misgaat. Blijf bewegen, en spring over zijn schokgolf heen.',
    bezig: 'Het kamp ligt op de heuvel in het noordoosten.', klaar: 'De eerste scherf! Kijk om je heen, Jantje. De kleur komt terug in de Marken. De volgende scherf ligt in het Schemerwoud, in het westen.', hint: 'Snagga zit in het goblinkamp op de heuvel in het noordoosten. Rood op de grond is wegwezen, en over de ring spring je heen.', doel: [d.vlag('baas_goblinbaas', 'Snagga Scheeftand verslagen', P.goblinkamp)], geef: { uniek: ['snaggaboog'], scherf: 1, goud: 40 } },
  // ---------------- Het Schemerwoud
  { id: 'q11', naam: 'Naar Mosbrug', gever: 'jaimy', inlever: 'mirte', lvl: 4, na: ['q10'], tekst: 'De weg naar het westen is weer open. Volg hem naar Mosbrug, een dorpje diep in het Schemerwoud. Vraag daar naar Mirte, de woudloper. Zij weet wat er in dat bos rondkruipt.',
    klaar: 'Dus jullie zijn de twee waar iedereen over praat. Een boogschutter en een... broodrooster? Welkom in Mosbrug.', hint: 'Volg de weg vanaf Eikenrode naar het westen tot in Mosbrug.', doel: [d.praat('mirte', 'Praat met Mirte in Mosbrug')], geef: { spul: [['drank1', 3]] } },
  { id: 'q12', naam: 'Acht poten te veel', gever: 'mirte', lvl: 5, na: ['q11'], tekst: 'De spinnen worden elke dag brutaler. Vorige week hing er een in mijn waslijn. Ruim er tien op in het bos ten noorden van het dorp. Pas op voor hun web, daar zit je even in vast.',
    bezig: 'Het spinnenbos ligt ten noordwesten van Mosbrug.', klaar: 'Mijn waslijn dankt je.', hint: 'Het spinnenbos ligt ten noordwesten van Mosbrug. Zit je vast in een web, rol dan los met shift.', doel: [d.dood(['spin', 'gifspin'], 10, 'Spinnen verslagen', P.spinnenbos)], geef: { keuze: ['benen', 'schouders', 'handen'] } },
  { id: 'q13', naam: 'Zijde voor de pijlenmaker', gever: 'finn', lvl: 5, na: ['q11'], tekst: 'Spinnenzijde is het sterkste draad dat er is. Breng me zes kluwens, dan maak ik er iets moois van. Voor jou.',
    bezig: 'Zes kluwens zijde. De grote woudspinnen hebben het.', klaar: 'Prachtig spul. Geef me een tel... Klaar. Probeer deze maar.', hint: 'De grote woudspinnen in het spinnenbos laten zijde vallen.', doel: [d.item('Kluwen spinnenzijde', 'spin', 6, 0.75, P.spinnenbos)], geef: { item: ['wapen', 2] } },
  { id: 'q14', naam: 'Het gloeiende elixer', gever: 'pimpel', lvl: 5, na: ['q11'], tekst: 'In het zwammenbos groeien gloeizwammen. Alleen bovenop de reuzenzwammen, natuurlijk, want de natuur houdt niet van makkelijk. De roze zwammen veren. Breng me er zeven!',
    bezig: 'De gloeizwammen staan op de hoeden van de reuzenzwammen.', klaar: 'Ze gloeien! Kijk dan! Ahum. Dank je. Hier, voor de moeite.', hint: 'In het zwammenbos ten westen van Mosbrug: spring op een roze zwam, die lanceert je naar de hoge zwammen.', doel: [d.raap('gloeizwam', 7, 'Gloeizwammen geplukt', P.zwammenbos, 20, 'zwam', 'zwammen')], geef: { spul: [['drank2', 3], ['snelsap', 1]], goud: 30 } },
  { id: 'q15', naam: 'De verdwenen bard', gever: 'wilma', lvl: 6, na: ['q12'], tekst: 'Bard Bas ging het bos in voor inspiratie. Dat was dinsdag. Zijn luit hangt hier nog. Ze zeggen dat de spinnen hem hebben ingepakt, ergens in het noordwesten. Haal hem eruit, dan krijgt hij van mij op zijn donder.',
    bezig: 'Zoek de grote cocon in het noordwesten van het woud.', klaar: 'Bas! Jij uilskuiken! ... Dank je, held. Deze ring was van mijn moeder.', hint: 'In het uiterste noordwesten van het woud hangt een grote witte cocon. Maak hem open, maar reken op bezoek.', doel: [d.gebruik('cocon', 1, 'Bard Bas bevrijd', P.cocon), d.praat('wilma', 'Vertel het aan Waardin Wilma')], geef: { item: ['ring', 2] } },
  { id: 'q16', naam: 'Ogen in het donker', gever: 'mirte', lvl: 6, na: ['q12'], tekst: 'De schemerwolven jagen in roedels. Hun leider heet Nachtklauw, een beest zo groot als een pony. Versla acht wolven en reken af met Nachtklauw. Hij zit diep in het wolvenbos, in het zuiden.',
    bezig: 'Het wolvenbos ligt ten zuiden van Mosbrug.', klaar: 'Nachtklauw is dood? Dan slaap ik vannacht voor het eerst in weken. Deze kap is voor jou.', hint: 'Het wolvenbos ligt ten zuiden van Mosbrug. Nachtklauw is de grote wolf aan de zuidkant.', doel: [d.dood('schemerwolf', 8, 'Schemerwolven verslagen', P.wolvenbos), d.vlag('nachtklauw', 'Nachtklauw verslagen', bij(P.wolvenbos, 8, -18))], geef: { uniek: ['wolvenkap'] } },
  { id: 'q17', naam: 'De heksenkring', gever: 'pimpel', lvl: 6, na: ['q14'], tekst: 'In het moeras brouwen heksen iets dat de bomen kwaad maakt. Wetenschappelijk heel interessant. Gooi hun drie ketels om en verjaag vier heksen. In die volgorde, of andersom.',
    bezig: 'Het moeras ligt ten zuidoosten van Mosbrug.', klaar: 'Geen ketels, geen brouwsel, geen boze bomen. Hopelijk. Kies maar iets.', hint: 'Het moeras ligt ten zuidoosten van Mosbrug. Blijf uit de groene plassen van de heksen.', doel: [d.dood('heks', 4, 'Moerasheksen verslagen', P.moeras), d.gebruik('ketel', 3, 'Ketels omgegooid', P.moeras)], geef: { keuze: ['hoofd', 'borst', 'voeten'] } },
  { id: 'q18', naam: 'De Oude Eik', gever: 'mirte', lvl: 7, na: ['q16'], tekst: 'De Oude Eik is het hart van het woud. De enten eromheen zijn dol geworden. Versla er vijf en klim dan helemaal naar de kruin. Daar ligt het Eikenhart. Raak het aan, dan komt het woud een beetje tot rust.',
    bezig: 'De Oude Eik staat in het zuidwesten. Je kunt hem niet missen.', klaar: 'Ik voelde het tot hier. Het woud ademt weer. De Ouden lieten deze rol achter voor wie de kruin haalt.', hint: 'Bij de Oude Eik in het zuidwesten: de zwammen aan de stam vormen een wenteltrap naar boven.', doel: [d.dood('boomgeest', 5, 'Boosaardige enten verslagen', P.entenbos), d.gebruik('eikenhart', 1, 'Eikenhart aangeraakt', P.oudeboom)], geef: { rol: 1, goud: 40 } },
  { id: 'q19', naam: 'De Spinnengrot', gever: 'mirte', lvl: 7, na: ['q12', 'q16'], baas: true, tekst: 'De Scherf van het Woud ligt in de Spinnengrot, helemaal in het westen. Daar woont Zijdekoningin Yssa. Het is een echte grot, met gangen, vallen en gaten in de vloer. Zoek de hendel, dan gaat er een deur open. En neem drankjes mee.',
    bezig: 'De ingang van de grot ligt aan het eind van de westelijke weg.', klaar: 'Jullie leven nog! En de scherf! Zie je de bladeren? Groen. Echt groen. De weg naar de Donderbergen ligt in het zuiden. Sterkte daar, het is er steil.', hint: 'De Spinnengrot ligt in het westen van het woud. Binnen: spring over de gaten, wacht tot de stekels zakken, en blijf uit de gifplassen van Yssa.', doel: [d.vlag('baas_spinnenkoningin', 'Zijdekoningin Yssa verslagen', P.spinnengrot)], geef: { uniek: ['gifboog'], scherf: 2, goud: 70 } },
  // ---------------- De Donderbergen
  { id: 'q20', naam: 'De weg omhoog', gever: 'mirte', inlever: 'hilde', lvl: 8, na: ['q19'], tekst: 'In de Donderbergen ligt Steenwacht, de burcht van de dwergen. Thane Hilde vecht daar al maanden tegen de orks. Volg de weg naar het zuiden en dan omhoog.',
    klaar: 'Een mens en een blikken priester. Tja. We nemen wat we krijgen kunnen. Welkom in Steenwacht.', hint: 'Volg vanaf Mosbrug de weg naar het zuiden. Hij klimt de bergen in tot Steenwacht.', doel: [d.praat('hilde', 'Praat met Thane Hilde in Steenwacht')], geef: { spul: [['drank2', 2]] } },
  { id: 'q21', naam: 'Orks op de helling', gever: 'hilde', lvl: 9, na: ['q20'], tekst: 'De orks van Gorruk IJzerkaak hebben een kamp gebouwd, vlak onder onze muren. De brutaliteit! Sla er tien neer. De sjamanen genezen de rest, dus die eerst.',
    bezig: 'Het orkenkamp ligt ten oosten van de burcht.', klaar: 'Tien! Dat is een goed begin. Kies iets uit de wapenkamer.', hint: 'Het orkenkamp ligt net ten oosten van Steenwacht. Pak eerst de sjamanen, die genezen de anderen.', doel: [d.dood(['ork', 'orksjamaan'], 10, 'Orks verslagen', P.orkenkamp)], geef: { keuze: ['borst', 'benen', 'schouders'] } },
  { id: 'q22', naam: 'Gestolen bier', gever: 'brom', lvl: 9, na: ['q20'], tekst: 'Die groene dieven hebben vijf vaten van mijn beste bier meegenomen. Vijf! Orks proeven het verschil niet eens. Haal ze terug uit het kamp.',
    bezig: 'Vijf vaten. Ze staan in het orkenkamp.', klaar: 'Mijn kindjes! Hier, drankjes van het huis. En een flesje vuurolie.', hint: 'De biervaten staan tussen de tenten in het orkenkamp ten oosten van Steenwacht.', doel: [d.raap('biervat', 5, 'Biervaten teruggehaald', P.orkenkamp, 11, 'vat')], geef: { spul: [['drank2', 4], ['vuurolie', 1]] } },
  { id: 'q23', naam: 'Een paard, een paard', gever: 'stina', lvl: 9, na: ['q20'], tekst: 'Jij loopt alles? Te voet? Ik heb een paard voor je, maar het zadel moet gevuld met harpijveren, anders rijdt het niet lekker. Zes stuks. De harpijen zitten op de rotsen in het oosten.',
    bezig: 'Zes harpijveren. De harpijen vliegen bij de rotsen ten oosten van hier.', klaar: 'Dit is Haver. Hij is lief, snel en bang voor orks, dus hij gooit je eraf als er gevochten wordt. Druk op H om op te stappen.', hint: 'Harpijen vliegen bij de rotsen ten oosten van Steenwacht. Ze duiken op je af, schiet ze uit de lucht.', doel: [d.item('Harpijveer', 'harpij', 6, 0.8, P.harpijnest)], geef: { paard: true } },
  { id: 'q24', naam: 'Kais klimroute', gever: 'kai', lvl: 9, na: ['q20'], tekst: 'Ik heb een route uitgezet langs de rotswand. Tien ringen, binnen vijftig tellen. Niemand heeft het gehaald. Nou ja, ik. Pak de vlag als je durft.',
    bezig: 'Pak de vlag en ga door alle ringen binnen de tijd.', klaar: 'Gehaald? Echt? Oké, respect. Deze ring is van jou.', hint: 'Pak de vlag naast Kai en spring van platform naar platform door alle ringen. Dubbel springen helpt.', doel: [d.vlag('race', 'Klimroute gehaald binnen de tijd', P.klimroute)], geef: { uniek: ['ruiterring'], goud: 50 } },
  { id: 'q25', naam: 'Hart van steen', gever: 'borin', lvl: 10, na: ['q21'], tekst: 'In een steengolem zit een hart van zuiver erts. Breng me er vier en ik smeed een wapen waar orks van dromen. Slecht dromen.',
    bezig: 'Vier golemharten. Ze lopen rond in het westen.', klaar: 'Kijk dat erts glimmen. Even wachten... Zo. Voorzichtig, hij is scherp.', hint: 'De steengolems lopen ten zuidwesten van Steenwacht. Spring over hun schokgolf en blijf uit de buurt van hun rotsblokken.', doel: [d.item('Golemhart', 'steengolem', 4, 0.8, P.golemveld)], geef: { item: ['wapen', 3], goud: 40 } },
  { id: 'q26', naam: 'De trol van de Trollenrots', gever: 'gijs', lvl: 10, na: ['q21'], tekst: 'Er zit een trol op de rots in het westen. Hij eet mijn geiten. Hij heeft Greta opgegeten. Greta was mijn lievelingsgeit. Wreek Greta.',
    bezig: 'De Trollenrots ligt ten westen van de burcht. Je moet erop klimmen.', klaar: 'Voor Greta. Dank je. Neem dit, het lag in zijn hol.', hint: 'De Trollenrots ligt ten westen van Steenwacht. Klim via de losse rotsblokken naar boven. De trol gooit met stenen.', doel: [d.dood('trol', 1, 'De bergtrol verslagen', P.trollenrots)], geef: { keuzeZ: 2, keuze: ['hoofd', 'handen', 'ring'], goud: 60 } },
  { id: 'q27', naam: 'De Orkenmijn', gever: 'hilde', lvl: 10, na: ['q21'], baas: true, tekst: 'Gorruk IJzerkaak zit in onze oude mijn, in het zuiden. Hij draagt de Drakenhoorn. Zonder die hoorn komt niemand langs de bergtop. Pas op voor de lava en zoek de hendel. En sla hem een keer extra, namens mij.',
    bezig: 'De mijn ligt ten zuiden van de burcht.', klaar: 'De Drakenhoorn! En IJzerkaak is er geweest? Vannacht drinken we. Morgen de draak.', hint: 'De Orkenmijn ligt ten zuiden van Steenwacht. Spring over de lava of neem de brug met stekels. Gorruk stormt in een rechte lijn, ga opzij.', doel: [d.vlag('baas_orkbaas', 'Gorruk IJzerkaak verslagen', P.mijn)], geef: { rol: 1, goud: 90, keuzeZ: 2, keuze: ['schouders', 'voeten'] } },
  { id: 'q28', naam: 'Vuurtand', gever: 'hilde', lvl: 11, na: ['q27'], baas: true, tekst: 'Op de hoogste top slaapt Vuurtand de Rode, op een berg goud en op de Scherf van de Storm. Blaas op de hoorn en hij wordt wakker. Klim via de zwevende rotsen aan het eind van het bergpad. Blijf uit zijn vuur, en als hij duikt, ren.',
    bezig: 'Volg het pad omhoog en klim over de zwevende rotsen naar de top.', klaar: 'Een drakendoder! In mijn burcht! De derde scherf is van jou. De pas naar de Gloeiende Zanden ligt in het oosten. Neem Haver mee, het is een eind.', hint: 'Vanaf de weg ten oosten van Steenwacht loopt een pad omhoog. Aan het eind zweven rotsen naar de top. Bij de draak: nooit in de rode kegel blijven staan.', doel: [d.vlag('baas_draak', 'Vuurtand de Rode verslagen', P.top)], geef: { uniek: ['drakenschubben'], scherf: 3, goud: 120 } },
  // ---------------- De Gloeiende Zanden
  { id: 'q29', naam: 'Door de pas', gever: 'hilde', inlever: 'noor', lvl: 12, na: ['q28'], tekst: 'Voorbij de oostelijke pas ligt Zandhaven, een oase met een markt. Zoek Noor, de karavaanleider. Zij kent elke duin.',
    klaar: 'Reizigers uit de bergen? Jullie zien eruit alsof jullie water nodig hebben. En een bad.', hint: 'Volg de weg vanaf Steenwacht naar het oosten, door de pas, tot de oase Zandhaven.', doel: [d.praat('noor', 'Praat met Noor in Zandhaven')], geef: { spul: [['drank2', 3]] } },
  { id: 'q30', naam: 'Schorpioenen in je schoenen', gever: 'noor', lvl: 13, na: ['q29'], tekst: 'De schorpioenen zijn zo groot geworden als kamelen. Mijn kamelen vinden dat niet leuk. Ruim er tien op in de duinen ten noordoosten.',
    bezig: 'De schorpioenduinen liggen ten noordoosten van de oase.', klaar: 'De kamelen bedanken je. Op hun manier. Spugend.', hint: 'De schorpioenen zitten in de duinen ten noordoosten van Zandhaven. Hun steek is giftig.', doel: [d.dood('schorpioen', 10, 'Zandschorpioenen verslagen', P.schorpioenduin)], geef: { keuze: ['borst', 'handen', 'voeten'] } },
  { id: 'q31', naam: 'De verloren karavaan', gever: 'noor', lvl: 13, na: ['q29'], tekst: 'Een zandstorm heeft mijn laatste karavaan uit elkaar geslagen. Zes kisten handelswaar liggen ergens in de duinen ten zuidoosten. Vind ze voordat de schorpioenen ze opeten.',
    bezig: 'Zes kisten, in de duinen ten zuidoosten.', klaar: 'Alle zes! Je krijgt een deel van de winst. En iets uit de lading.', hint: 'De kisten liggen verspreid in de duinen ten zuidoosten van Zandhaven. Met je paard (H) gaat het zoeken sneller.', doel: [d.raap('krat', 6, 'Kisten teruggevonden', P.karavaan, 34, 'krat')], geef: { goud: 150, keuze: ['schouders', 'ring'] } },
  { id: 'q32', naam: 'Water voor Zandhaven', gever: 'wim', lvl: 13, na: ['q29'], tekst: 'De bron droogt op. Vroeger hielden vier obelisken het water in de grond, maar hun licht is gedoofd. Raak ze aan, dan gaan ze weer aan. Er liggen wel doden omheen begraven. Die worden daar wakker van.',
    bezig: 'Vier obelisken, verspreid door de woestijn. Kijk op je kaart.', klaar: 'Hoor je dat? De bron borrelt! Drink zoveel je wilt. En neem deze mee.', hint: 'De vier obelisken staan verspreid door de woestijn, kijk op de kaart (M). Bij elke obelisk komen skeletten uit de grond.', doel: [d.gebruik('obelisk', 4, 'Obelisken ontstoken', P.obelisk1)], geef: { spul: [['drank3', 3], ['steenhuid', 1]], goud: 60 } },
  { id: 'q33', naam: 'Botten en zwachtels', gever: 'abel', lvl: 14, na: ['q29'], tekst: 'Ik wilde de ruïnes opgraven. De ruïnes groeven terug. Skeletten, mummies, het hele gezelschap. Ruim acht skeletten en vijf mummies op, dan kan ik verder met mijn kwastje.',
    bezig: 'De ruïnes liggen ten oosten van de oase.', klaar: 'Wetenschappelijk gezien waren die al dood. Dus het telt niet. Kies iets uit mijn vondsten.', hint: 'De ruïnes liggen ten oosten van Zandhaven. Mummies zijn traag maar slaan hard, en hun zwachtels houden je vast.', doel: [d.dood('skelet', 8, 'Skeletkrijgers verslagen', P.ruines), d.dood('mummie', 5, 'Mummies verslagen', P.ruines)], geef: { keuze: ['hoofd', 'benen', 'handen'] } },
  { id: 'q34', naam: 'Het raadsel van de Sfinx', gever: 'abel', inlever: 'sfinx', lvl: 14, na: ['q33'], tekst: 'In het zuidoosten zit de Sfinx. Ze weet alles over de tombe van Khepra, maar ze vertelt het alleen aan wie haar raadsels oplost. Ik had er nul goed. Probeer jij het eens.',
    klaar: 'Drie goed. Het is lang geleden dat iemand dat lukte. Luister goed. De zonnestraal van de farao draait langzaam met je mee. Blijf er dus voor uit lopen, dan haalt hij je nooit in. En neem deze rol.', hint: 'De Sfinx zit in het zuidoosten van de woestijn. Denk rustig na over haar raadsels. Een fout antwoord maakt mummies wakker.', doel: [d.vlag('sfinx', 'Drie raadsels opgelost', P.sfinx)], geef: { rol: 1 } },
  { id: 'q35', naam: 'Kampioen van de arena', gever: 'zafira', lvl: 14, na: ['q30'], tekst: 'Jij wilt een scherf van de farao halen? Bewijs eerst dat je kunt vechten. Vier rondes in mijn arena. Sla op de gong als je klaar bent. Of als je moe bent van het leven.',
    bezig: 'Sla op de gong in het midden van de arena.', klaar: 'KAMPIOEN! Het publiek gaat uit zijn dak. Nou ja, ik. Deze zijn van de vorige kampioen. Hij heeft ze niet meer nodig.', hint: 'Sla op de gong in de arena ten zuiden van Zandhaven. Vier rondes, de laatste is een trol. Drink tussendoor.', doel: [d.vlag('arena', 'Vier rondes overleefd', P.arena)], geef: { uniek: ['arenagordel'], goud: 150 } },
  { id: 'q36', naam: 'Wormenjacht', gever: 'noor', lvl: 15, na: ['q30'], tekst: 'In het zuiden zitten zandwormen. Je ziet ze niet tot de grond onder je rood kleurt. Dan moet je daar niet meer staan. Versla er vier.',
    bezig: 'Het wormenveld ligt in het zuiden.', klaar: 'Vier wormen! Je bent gek. Ik mag dat wel.', hint: 'De zandwormen zitten in het zuiden van de woestijn. Blijf lopen: ze komen omhoog waar je net stond.', doel: [d.dood('zandworm', 4, 'Zandwormen verslagen', P.wormveld)], geef: { keuzeZ: 2, keuze: ['wapen', 'borst'], goud: 80 } },
  { id: 'q37', naam: 'De geest in de tempel', gever: 'layla', lvl: 15, na: ['q30'], tekst: 'In de oude tempel in het oosten zweven djinns. Ze bewaken een lamp. Geen wenslamp, helaas, maar ik kan er wel een heel goed drankje mee maken. Versla vijf djinns en breng me de lamp.',
    bezig: 'De tempel staat helemaal in het oosten.', klaar: 'De lamp! Ik wens... nee, hij doet het echt niet. Jammer. Hier, zoals beloofd.', hint: 'De tempel staat in het uiterste oosten van de woestijn. Djinns teleporteren, dus draai je vaak om.', doel: [d.dood('djinn', 5, 'Djinns verslagen', P.tempel), d.gebruik('lamp', 1, 'De lamp gevonden', P.tempel)], geef: { spul: [['drank3', 4], ['vuurolie', 2]], item: ['ring', 3] } },
  { id: 'q38', naam: 'De Tombe van Khepra', gever: 'noor', lvl: 15, na: ['q30', 'q33'], baas: true, tekst: 'De Scherf van de Zon ligt bij Farao Khepra, in zijn tombe naast de grote piramide. Hij is al duizend jaar dood en daar is hij chagrijnig van. De tombe zit vol vallen. Kijk waar je loopt.',
    bezig: 'De ingang van de tombe ligt naast de piramide, in het oosten.', klaar: 'De vierde scherf. Nog één. Die ligt bij Morvath zelf, in de Schaduwlanden, ten noorden van de bergen. Daar gaat niemand vrijwillig heen. Behalve jullie dus.', hint: 'De ingang van de tombe ligt naast de piramide in het oosten. In de gang met stekels: wacht, kijk, ren. Bij de farao: blijf voor de draaiende zonnestraal uit lopen.', doel: [d.vlag('baas_farao', 'Farao Khepra verslagen', P.piramide)], geef: { uniek: ['zonnering'], scherf: 4, goud: 160 } },
  // ---------------- De Schaduwlanden
  { id: 'q39', naam: 'Laatste Licht', gever: 'noor', inlever: 'vera', lvl: 16, na: ['q38'], tekst: 'Ten noorden van de Donderbergen liggen de Schaduwlanden. Aan de rand houdt Kapitein Vera stand met het laatste kamp, Laatste Licht. Neem de weg door de bergen en dan naar het noorden. Reis snel via een kampvuur.',
    klaar: 'Vier scherven. Dan zijn de verhalen waar. Welkom bij het laatste kampvuur van Aldoria.', hint: 'Laatste Licht ligt ten noorden van de Donderbergen. Vanaf de weg tussen Steenwacht en de woestijn gaat een weg naar het noorden.', doel: [d.praat('vera', 'Praat met Kapitein Vera in Laatste Licht')], geef: { spul: [['drank3', 3]] } },
  { id: 'q40', naam: 'De doden rusten niet', gever: 'vera', lvl: 17, na: ['q39'], tekst: 'Morvath wekt onze eigen doden op het oude kerkhof. Elke nacht meer. Stuur er twaalf terug hun graf in. De magiërs eerst, die roepen er steeds nieuwe bij.',
    bezig: 'Het kerkhof ligt ten oosten van het kamp.', klaar: 'Mogen ze nu echt rusten. Kies iets uit, je hebt het nodig.', hint: 'Het kerkhof ligt ten oosten van Laatste Licht. Schakel eerst de beendermagiërs uit.', doel: [d.dood(['skelet', 'botmagier'], 12, 'Ondoden verslagen', P.kerkhof)], geef: { keuzeZ: 2, keuze: ['borst', 'benen', 'schouders'] } },
  { id: 'q41', naam: 'IJzeren schimmen', gever: 'daan', lvl: 17, na: ['q39'], tekst: 'Ik was een van hen. Een doodsridder. Elke ridder draagt een zegel dat hem aan Morvath bindt. Breng me er vijf, dan kan ik uitzoeken hoe je zijn poort openkrijgt. En sla er acht neer. Het zijn geen vrienden meer.',
    bezig: 'De wachtpost ligt in het oosten.', klaar: 'Vijf zegels. Ik voel ze trekken. Maar nu trekken ze niet meer aan mij. Dank je.', hint: 'De doodsridders staan bij de wachtpost ten oosten van Laatste Licht. Ze stormen recht op je af, stap opzij.', doel: [d.dood('doodsridder', 8, 'Doodsridders verslagen', P.wachtpost), d.item('Ridderzegel', 'doodsridder', 5, 0.7, P.wachtpost)], geef: { keuzeZ: 2, keuze: ['hoofd', 'handen', 'voeten'] } },
  { id: 'q42', naam: 'Duivels gespuis', gever: 'otto', lvl: 17, na: ['q39'], tekst: 'Vuurduiveltjes! Ze steken mijn baard in brand. Twee keer al. Verjaag er tien, in het zuidwesten. Ik bid ondertussen voor je. Van een afstand.',
    bezig: 'De duiveltjes vliegen in het veld ten zuidwesten.', klaar: 'Mijn baard is je eeuwig dankbaar. Neem deze drankjes.', hint: 'De vuurduiveltjes vliegen ten zuidwesten van het kamp. Klein en snel: gewoon vaak schieten.', doel: [d.dood('imp', 10, 'Vuurduiveltjes verslagen', P.impveld)], geef: { spul: [['drank3', 4], ['steenhuid', 2]] } },
  { id: 'q43', naam: 'De drie zegels', gever: 'vera', lvl: 18, na: ['q40'], tekst: 'De Schaduwburcht wordt beschermd door drie zegelstenen. Zolang die staan, komt niemand binnen. Breek ze alle drie. Elk zegel heeft bewakers, en bij het zuidoostelijke staat iets groots.',
    bezig: 'Drie zegelstenen. Versla de bewakers en breek de steen.', klaar: 'Ik zag de bliksem boven de burcht. Het schild is weg. Deze rol heb ik al die tijd bewaard voor dit moment.', hint: 'De drie zegelstenen staan op de kaart. Je kunt een zegel pas breken als de bewakers verslagen zijn. Bij het zuidoostelijke zegel staat een demon.', doel: [d.gebruik('zegel', 3, 'Zegelstenen gebroken', P.zegel1)], geef: { rol: 1, goud: 120 } },
  { id: 'q44', naam: 'Gefluister', gever: 'otto', lvl: 18, na: ['q42'], tekst: 'In het noorden dwalen zielen die Morvath gevangen houdt. De schimmen bewaken ze. Versla acht schimmen en bevrijd vijf zielen. Je hoeft ze alleen maar aan te raken.',
    bezig: 'Het schimmenveld ligt in het uiterste noorden.', klaar: 'Ik voelde ze gaan. Licht en vrij. Kies iets, mijn kind.', hint: 'Het schimmenveld ligt in het noorden van de Schaduwlanden. Schimmen duiken achter je op, blijf rollen.', doel: [d.dood('schim', 8, 'Schimmen verslagen', P.schimmenveld), d.raap('ziel', 5, 'Zielen bevrijd', P.schimmenveld, 20, 'ziel')], geef: { keuzeZ: 3, keuze: ['ring', 'schouders'] } },
  { id: 'q45', naam: 'De luchtbrug', gever: 'daan', lvl: 18, na: ['q43', 'q41'], tekst: 'De burcht staat op een rots waar geen pad naartoe leidt. Maar nu het schild weg is, zweven de brokstukken weer. Een luchtbrug, zo je wilt. Spring van rots naar rots tot aan de poort. De paarse bewegen.',
    bezig: 'De luchtbrug begint ten noorden van het kamp.', klaar: 'Je staat voor de poort. Verder dan ik ooit ben gekomen als levend mens. Hier, mijn oude mantel.', hint: 'De luchtbrug begint ten noordoosten van Laatste Licht. Spring van rots naar rots. Val je, dan begin je gewoon opnieuw. De paarse rotsen bewegen.', doel: [d.ga(bij(P.burcht, 0, 4), 9, 'Bereik de poort van de Schaduwburcht')], inleverOveral: true, geef: { uniek: ['schaduwmantel'] } },
  { id: 'q46', naam: 'De Schaduwkoning', gever: 'vera', lvl: 19, na: ['q45'], baas: true, inleverOveral: true, tekst: 'Dit is het. Morvath zit op zijn troon, diep in de burcht, met de laatste scherf in zijn kroon. Hij zal alles gebruiken wat je onderweg hebt gezien. Jij hebt vier scherven, een robot en meer moed dan verstand. Dat moet genoeg zijn.',
    bezig: 'Ga de Schaduwburcht binnen en versla Morvath.', klaar: 'De vijfde scherf. De schaduw trekt weg. Jantje, kijk... de zon.', hint: 'Morvath zit diep in de Schaduwburcht. Hij gebruikt alles tegelijk: stralen, golven, kolken en skeletten. Blijf bewegen, spring over de ringen, en ruim de skeletten op voor ze je insluiten.', doel: [d.vlag('baas_lich', 'Morvath de Schaduwkoning verslagen', P.burcht)], geef: { uniek: ['kroonboog'], scherf: 5, goud: 300 } },
  { id: 'q47', naam: 'De Zonnekroon', gever: 'vera', inlever: 'jaimy', lvl: 19, na: ['q46'], tekst: 'Breng de scherven naar Jaimy in Eikenrode. Hij is de enige die de Zonnekroon opnieuw kan smeden. Ga. Heel Aldoria wacht op jullie.',
    klaar: 'Vijf scherven. Geef maar hier. Even hameren... Zo. De Zonnekroon is heel. Jantje Willie, Botto, jullie hebben Aldoria gered. Vanavond is het feest!', hint: 'Reis via een kampvuur terug naar Eikenrode en praat met Jaimy.', doel: [d.praat('jaimy', 'Breng de scherven naar Jaimy')], geef: { goud: 500, einde: true } },
];
const QM = Object.fromEntries(QUESTS.map(q => [q.id, q]));
const RAADSELS = [
  ['Ik heb een hals maar geen hoofd, een buik maar geen benen. Wat ben ik?', ['Een fles', 'Een slang', 'Een trol'], 0],
  ['Hoe meer je ervan wegneemt, hoe groter het wordt. Wat is het?', ['Een schat', 'Een gat', 'Een draak'], 1],
  ['Ik vlieg zonder vleugels en tref zonder handen. Een boog is mijn vriend. Wat ben ik?', ['Een harpij', 'De wind', 'Een pijl'], 2],
  ['Wat loopt zonder benen en fluistert zonder mond, in elke woestijn?', ['Het zand', 'Een mummie', 'Een kameel'], 0],
];

// ------------------------------------------------------------------ de motor
const rapers = {};   // quest-id + doel -> lijst dingen
export const Q = {
  staat: id => S.quests[id], actief: id => S.quests[id]?.st === 'bezig' || S.quests[id]?.st === 'klaar', bezig: id => S.quests[id]?.st === 'bezig', af: id => S.quests[id]?.st === 'af', def: id => QM[id],
  kan(q) { if (S.v >= 2) return false; return !S.quests[q.id] && (q.na || []).every(n => Q.af(n)) && S.level >= q.lvl - 3; },
  lijst: () => QUESTS.filter(q => Q.actief(q.id)),
  gevolgd() { const l = Q.lijst(); return l.find(q => q.id === S.volg) || l[0] || null; },
  // waar moet je heen voor de gevolgde quest?
  doelPlek() {
    if (S.v >= 2) return null;
    const q = Q.gevolgd();
    if (!q) { const n = volgendeGever(); return n ? { p: NPCS[n.gever].p, tekst: 'Praat met ' + NPCS[n.gever].naam } : null; }
    const s = S.quests[q.id];
    if (s.st === 'klaar') return { p: NPCS[q.inlever || q.gever].p, tekst: 'Terug naar ' + NPCS[q.inlever || q.gever].naam };
    const i = q.doel.findIndex((dd, k) => s.d[k] < dd.n), dd = q.doel[i];
    let p = dd.waar;
    if (dd.t === 'gebruik' || dd.t === 'raap') { let best = 1e9; for (const o of G.dingen) if ((o.quest === q.id + ':' + i) && (!o.als || o.als())) { const a = Math.hypot(o.x - G.speler.pos.x, o.z - G.speler.pos.z); if (a < best) { best = a; p = [o.x, o.z]; } } }
    return { p, tekst: dd.tekst };
  },
  // waar moet je zijn voor élke lopende quest? (voor het kaartje en de grote kaart)
  doelen() {
    if (S.v >= 2) return [];
    const volg = Q.gevolgd(), lijst = Q.lijst(); return [volg, ...lijst.filter(x => x !== volg)].filter(Boolean).map((q, nr) => {
      const s = S.quests[q.id]; if (s.st === 'klaar') return { q, nr: nr + 1, p: NPCS[q.inlever || q.gever].p, tekst: 'Terug naar ' + NPCS[q.inlever || q.gever].naam, klaar: true, volg: q === volg };
      const i = q.doel.findIndex((dd, k) => s.d[k] < dd.n), dd = q.doel[i]; if (!dd) return null; let p = dd.waar;
      if (dd.t === 'gebruik' || dd.t === 'raap') { let best = 1e9; for (const o of G.dingen) if (o.quest === q.id + ':' + i && (!o.als || o.als())) { const a = Math.hypot(o.x - G.speler.pos.x, o.z - G.speler.pos.z); if (a < best) { best = a; p = [o.x, o.z]; } } }
      return p ? { q, nr: nr + 1, p, tekst: dd.tekst, volg: q === volg } : null; }).filter(Boolean);
  },
  hint() { if (S.v >= 2) return S.run ? 'We zitten op expeditie. Doel: ' + (S.run.m.doel) + '.' : 'Het missiebord in Bottopia heeft nieuwe expedities. Of we bouwen iets bij Jaimy.'; const q = Q.gevolgd(); if (q && S.quests[q.id].st === 'klaar') return `We zijn klaar met "${q.naam}". Terug naar ${NPCS[q.inlever || q.gever].naam}!`; if (q) return q.hint; const n = volgendeGever(); return n ? `${NPCS[n.gever].naam} heeft iets voor ons. Kijk op je kompas.` : null; },
  neem(q) {
    S.quests[q.id] = { st: 'bezig', d: q.doel.map(() => 0) };
    const g = q.geef || {};
    if (g.keuze) S.quests[q.id].keuze = g.keuze.map(slot => maakItem(slot, q.lvl + 1, g.keuzeZ ?? (Math.random() < 0.35 ? 2 : 1), S.klasse));
    if (!S.volg || !Q.actief(S.volg)) S.volg = q.id; else if (q.baas) S.volg = q.id;
    sfx('questNieuw'); stuur('quest', q, 'nieuw'); zetRapers(q); Q.check(q); bewaar();
  },
  tel(id, i, n = 1) {
    const s = S.quests[id], q = QM[id]; if (!s || s.st !== 'bezig' || s.d[i] >= q.doel[i].n) return;
    s.d[i] = Math.min(q.doel[i].n, s.d[i] + n); stuur('questTel', q, i); Q.check(q);
  },
  check(q) {
    const s = S.quests[q.id]; if (!s || s.st !== 'bezig') return;
    q.doel.forEach((dd, i) => { if (dd.t === 'vlag' && S.vlaggen[dd.vlag]) s.d[i] = 1; });
    if (q.doel.every((dd, i) => s.d[i] >= dd.n)) { s.st = 'klaar'; sfx('questKlaar'); stuur('quest', q, 'klaar'); ruimRapers(q); if (q.inleverOveral) setTimeout(() => Q.lever(q), 1200); }
  },
  // een quest laten vallen: hij verdwijnt uit je lijst en je kunt hem later opnieuw aannemen (je begint dan weer op nul)
  laatVallen(q) {
    if (!Q.actief(q.id)) return; ruimRapers(q);
    q.doel.forEach((dd, i) => { if (dd.t !== 'gebruik') return; for (const k of Object.keys(S.vlaggen)) if (k.startsWith('g_' + dd.id)) delete S.vlaggen[k]; for (const o of G.dingen) if (o.quest === q.id + ':' + i && o.mesh) o.mesh.visible = true; });
    delete S.quests[q.id]; if (S.volg === q.id) S.volg = null; sfx('dicht'); stuur('melding', `${q.naam} laten vallen`); bewaar();
  },
  lever(q, keuzeNr) {
    const s = S.quests[q.id], g = q.geef || {}; if (!s || s.st !== 'klaar') return;
    s.st = 'af'; const gekregen = [];
    const geef = it => { if (!inTas(it)) { S.goud += it.prijs || 5; stuur('melding', 'Tas vol, je krijgt goud in de plaats'); } gekregen.push(it); };
    krijgXp(xpQuest(q.lvl) * 1.15 * (q.baas ? 2.2 : 1) * (g.xp || 1));
    if (g.goud) S.goud += g.goud; else S.goud += Math.round(6 + q.lvl * 4);
    for (const [naam, n] of g.spul || []) { inTas({ spul: naam, n }); gekregen.push({ naam: n + 'x ' + SPUL[naam].naam, z: 1 }); }
    for (const u of g.uniek || []) geef(maakUniek(u, S.klasse));
    if (g.item) geef(maakItem(g.item[0], q.lvl + 1, g.item[1], S.klasse));
    if (s.keuze) geef(s.keuze[keuzeNr ?? 0]);
    if (g.rol) { S.punten += g.rol; gekregen.push({ naam: 'Rol der Wijsheid (+1 vaardigheidspunt)', z: 3 }); }
    if (g.paard) { S.paard = true; gekregen.push({ naam: 'Je paard Haver (druk op H)', z: 3 }); }
    delete s.keuze;
    sfx('questKlaar', { toon: 4 }); stuur('quest', q, 'af', gekregen);
    if (g.scherf) { S.scherven = g.scherf; zetGrijs(); setTimeout(() => { sfx('kleur'); stuur('scherf', g.scherf); }, 900); }
    if (g.einde) setTimeout(() => stuur('einde'), 1500);
    if (S.volg === q.id) S.volg = null;
    bewaar();
  },
};
const volgendeGever = () => QUESTS.find(q => Q.kan(q));
export function zetGrijs() { for (let i = 0; i < 5; i++) grijs[i] = i < S.scherven ? 0 : 1; }
// dingen om op te rapen voor een quest neerzetten
function zetRapers(q) {
  q.doel.forEach((dd, i) => {
    if (dd.t !== 'raap' || !Q.bezig(q.id)) return; const sleutel = q.id + ':' + i; if (rapers[sleutel]) return;
    const r = zaad(q.id.charCodeAt(1) * 31 + i * 7 + q.id.length), lijst = rapers[sleutel] = [], al = S.quests[q.id].d[i], nodig = dd.n - al + 2;
    for (let k = 0; k < nodig; k++) {
      let x = dd.waar[0], z = dd.waar[1], y;
      if (dd.vast === 'zwammen') { const tops = P.zwammenbos.toppen, c = P.zwammenbos, pos = [[7, 3], [-14, 4], [18, -3], [2, 19], [7, 3], [-14, 4], [18, -3], [2, 19], [0, 0]][k % 9], off = k >= 4 ? 1.3 : -0.8; x = c[0] + pos[0] + off; z = c[1] + pos[1] + (k % 2 ? 0.9 : -0.9); y = [tops[1], tops[3], tops[5], tops[7], tops[1], tops[3], tops[5], tops[7], tops[0]][k % 9]; }
      else for (let p = 0; p < 12; p++) { const a = r() * TAU, rr = (0.25 + 0.75 * Math.sqrt(r())) * dd.straal; x = dd.waar[0] + Math.cos(a) * rr; z = dd.waar[1] + Math.sin(a) * rr; if (hoogte(x, z) > 1 && steilheid(x, z) < 0.7) break; }
      const o = ding({ id: 'raap_' + sleutel + '_' + k, x, z, y, model: MODEL[dd.model], rot: r() * 6, tekst: { kip: 'Vang de kip', ziel: 'Bevrijd de ziel' }[dd.model] || 'Pak op', r: 2.6, quest: sleutel,
        doe: oo => { Q.tel(q.id, i); sfx(dd.model === 'kip' ? 'npc' : 'buit', { toon: 5 }); stoot(v3(oo.pos.x, oo.pos.y + 0.8, oo.pos.z), 8, K.ZON, 3, 4); dingWeg(oo); } });
      o.stuiter = dd.model === 'kip' || dd.model === 'ziel'; lijst.push(o);
    }
  });
}
function ruimRapers(q) { q.doel.forEach((dd, i) => { const l = rapers[q.id + ':' + i]; if (l) { for (const o of l) if (!o.weg) dingWeg(o); delete rapers[q.id + ':' + i]; } }); }

op('gedood', (soort, v) => {
  if (v.vlagBijDood) { S.vlaggen[v.vlagBijDood] = true; }
  for (const q of Q.lijst()) { q.doel.forEach((dd, i) => {
    if (dd.t === 'dood' && dd.wat.includes(soort)) Q.tel(q.id, i);
    if (dd.t === 'item' && dd.van.includes(soort) && Math.random() < dd.kans && S.quests[q.id].d[i] < dd.n) { Q.tel(q.id, i); stuur('melding', `${dd.naam} ${S.quests[q.id].d[i]}/${dd.n}`); }
  }); Q.check(q); }
});
op('vlag', () => { for (const q of Q.lijst()) Q.check(q); });
op('gebruikt', id => { for (const q of Q.lijst()) q.doel.forEach((dd, i) => { if (dd.t === 'gebruik' && dd.id === id) Q.tel(q.id, i); }); });

// ------------------------------------------------------------------ praten met dorpelingen
import { kerkers } from './kaart.js';
let praatHaak = null; export const zetPraatHaak = f => { praatHaak = f; };
export function praatMet(n) {
  // elke dorpeling zijn eigen stemmetje: klank en toonhoogte volgen uit de naam
  const stemNr = [...n.id].reduce((a, ch) => a * 31 + ch.charCodeAt(0) | 0, 7) >>> 0; sfx('babbel' + 'ABCD'[stemNr % 4], { toon: (stemNr >> 3) % 11 - 5, vol: 0.9 });
  if (praatHaak && praatHaak(n)) return;
  const def = n.def;
  // een doel "praat met"
  for (const q of Q.lijst()) q.doel.forEach((dd, i) => { if (dd.t === 'praat' && dd.npc === n.id) Q.tel(q.id, i); });
  const inlever = QUESTS.find(q => S.quests[q.id]?.st === 'klaar' && (q.inlever || q.gever) === n.id);
  if (inlever) return stuur('dialoog', { n, tekst: inlever.klaar, quest: inlever, soort: 'inlever', keuze: S.quests[inlever.id].keuze, opties: [{ t: 'Inleveren', f: k => { Q.lever(inlever, k); praatNa(n); }, hoofd: true }] });
  const nieuw = QUESTS.find(q => q.gever === n.id && Q.kan(q));
  if (nieuw) return stuur('dialoog', { n, tekst: nieuw.tekst, quest: nieuw, soort: 'nieuw', opties: [{ t: 'Aannemen', f: () => { Q.neem(nieuw); if (nieuw.id === 'q34') { /* de sfinx wacht */ } }, hoofd: true }, { t: 'Later', f: () => {} }] });
  if (n.id === 'sfinx' && Q.bezig('q34')) return raadsel(n, 0);
  const bezig = QUESTS.find(q => Q.bezig(q.id) && (q.gever === n.id || q.inlever === n.id) && q.bezig);
  const opties = [];
  if (def.handel === 'trainer') opties.push({ t: 'Opnieuw verdelen', f: () => stuur('trainer', 'talenten') }, { t: 'Andere klasse', f: () => stuur('trainer', 'klasse') });
  else if (def.handel) opties.push({ t: 'Winkel', f: () => stuur('winkel', n), hoofd: true });
  opties.push({ t: 'Tot ziens', f: () => {} });
  stuur('dialoog', { n, tekst: bezig ? bezig.bezig : kies(def.praat), opties });
}
function praatNa(n) { setTimeout(() => { if (QUESTS.some(q => q.gever === n.id && Q.kan(q))) praatMet(n); }, 500); }
function raadsel(n, nr) {
  if (nr >= 3) { S.vlaggen.sfinx = true; stuur('vlag', 'sfinx'); sfx('questKlaar'); return praatMet(n); }
  const [vraag, antw, goed] = RAADSELS[(S.level + nr) % RAADSELS.length];
  stuur('dialoog', { n, tekst: (nr ? 'Goed. Volgende. ' : 'Drie raadsels. Drie keer goed, of mijn mummies komen kijken. ') + vraag, opties: antw.map((a, i) => ({ t: a, f: () => { if (i === goed) raadsel(n, nr + 1); else { sfx('fout'); stuur('melding', 'Fout! De mummies worden wakker'); for (let k = 0; k < 2; k++) { const v = maakVijand('mummie', n.x + rnd(-6, 6), n.z + 8 + rnd(0, 4), 14); v.staat = 'jaag'; } } } })) });
}

// ------------------------------------------------------------------ dorpelingen in de wereld
const NPC_GROOT = 1.4;   // dorpelingen zijn flink groter dan vroeger
export function maakNpcs() {
  for (const [id, def] of Object.entries(NPCS)) {
    const look = def.kopie ? NPCS[def.kopie].look : def.look, pl = maakPlaatje(128, 160, 2.32 * (look.lang || 1) * NPC_GROOT, 2.9 * NPC_GROOT, 150);
    const [x, z] = def.p, n = { id, def, look, pl, x, z, pos: v3(x, hoogte(x, z), z), tekenT: rnd(0.2), richting: 0, teken: '' };
    pl.sp.position.copy(n.pos); scene.add(pl.sp); G.npcs.push(n);
    if (!def.als) rondToe(x, z, 0.55, n.pos.y + 2.2);
    n.merk = new THREE.Sprite(new THREE.SpriteMaterial({ map: merkTex('!'), alphaTest: 0.4 })); n.merk.scale.set(2.1, 2.1, 1); n.merk.visible = false; scene.add(n.merk);
  }
}
// het uitroepteken of vraagteken boven iemands hoofd
const merken = {};
function merkTex(t) {
  if (merken[t]) return merken[t];
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d');
  g.font = '700 120px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 22; g.strokeStyle = '#1a1a2e'; g.strokeText(t, 64, 70); g.fillStyle = '#fff069'; g.fillText(t, 64, 70);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; return merken[t] = tex;
}
let npcT = 0;
export function werkNpcs(dt) {
  const sp = G.speler; npcT -= dt; const merk = npcT <= 0; if (merk) npcT = 0.5;
  for (const n of G.npcs) {
    const d = Math.hypot(n.x - sp.pos.x, n.z - sp.pos.z), zicht = d < 120 && (!n.def.als || n.def.als()) && !G.kerker;
    n.pl.sp.visible = zicht; n.zichtbaar = zicht; n.merk.visible = zicht && !!n.teken; if (!zicht) continue;
    if (n.teken) { n.merk.material.map = merkTex(n.teken); n.merk.position.set(n.x, n.pos.y + 3.8 * NPC_GROOT * (n.look.lang || 1) + Math.sin(G.tijd * 3 + n.x) * 0.15, n.z); }
    if (merk) { n.teken = QUESTS.some(q => S.quests[q.id]?.st === 'klaar' && (q.inlever || q.gever) === n.id) ? '?' : QUESTS.some(q => q.gever === n.id && Q.kan(q)) ? '!' : ''; }
    n.tekenT -= dt; if (d > 50 || n.tekenT > 0 && !n.vers) continue;
    n.tekenT = 0.14; n.vers = false;
    const g = n.pl.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 128, 160); g.scale(0.5, 0.5);
    const naarCam = Math.atan2(G.camPos.x - n.x, G.camPos.z - n.z), naarSp = Math.atan2(sp.pos.x - n.x, sp.pos.z - n.z);
    n.richting = d < 9 ? naarSp : n.richting; const dh = hoekVerschil(n.richting, naarCam);
    tekenMens(g, n.look, { loop: -1, adem: (G.tijd * 0.4 + n.x) % 1, rug: Math.cos(dh) < -0.2, kijk: -Math.sin(dh) * 0.8, praat: n.praat > G.tijd, juich: G.feest, lw: 6 });
    n.pl.tex.needsUpdate = true;
  }
}

// ------------------------------------------------------------------ bijzondere plekken bij quests (puzzel, race, arena en losse dingen)
export function richtQuestsIn() {
  for (const q of QUESTS) if (Q.bezig(q.id)) zetRapers(q);
  const gebruik = (qid, i, id, x, z, model, tekst, o = {}) => ding({ id: 'q_' + id + x, x, z, model: MODEL[model], tekst, r: 3, quest: qid + ':' + i, als: () => Q.bezig(qid) && S.quests[qid].d[i] < QM[qid].doel[i].n && !S.vlaggen['g_' + id + x] && (!o.als || o.als()), y: o.y,
    doe: dd => { if (o.vrij && G.vijanden.some(v => !v.dood && !v.def.dier && Math.hypot(v.pos.x - x, v.pos.z - z) < 13)) return stuur('melding', 'Versla eerst de bewakers'); S.vlaggen['g_' + id + x] = true; stuur('gebruikt', id); sfx(o.sfx || 'ontgrendel'); stoot(v3(x, dd.pos.y + 1.5, z), 20, o.kleur || [K.ZON, K.CREAM], 5, 7); if (o.na) o.na(dd); if (o.weg) dd.mesh.visible = false; } });
  // Piens pop bovenop de wachttoren
  gebruik('q7', 0, 'popkist', P.wachttoren[0], P.wachttoren[1], 'pop', 'Pak Lotje', { y: hoogte(...P.wachttoren) + 9.6, weg: true });
  // de cocon van de bard
  gebruik('q15', 0, 'cocon', P.cocon[0], P.cocon[1], 'cocon', 'Snijd de cocon open', { weg: true, na: () => { stuur('bottoZegt', 'Er zit iemand in! En er komt bezoek...'); for (let k = 0; k < 4; k++) { const v = maakVijand(k % 2 ? 'gifspin' : 'spin', P.cocon[0] + rnd(-8, 8), P.cocon[1] + rnd(-8, 8), 6); v.staat = 'jaag'; } } });
  for (const [dx, dz] of [[-6, 4], [5, -5], [9, 7]]) gebruik('q17', 1, 'ketel', P.moeras[0] + dx, P.moeras[1] + dz, 'ketel', 'Gooi de ketel om', { kleur: [0x6fd13f, K.CREAM], weg: true });
  gebruik('q18', 1, 'eikenhart', P.oudeboomTop[0], P.oudeboomTop[2], 'hart', 'Raak het Eikenhart aan', { y: P.oudeboomTop[1], kleur: [K.MINT, K.CREAM] });
  for (const k of ['obelisk1', 'obelisk2', 'obelisk3', 'obelisk4']) gebruik('q32', 0, 'obelisk', P[k][0], P[k][1], 'obelisk', 'Ontsteek de obelisk', { kleur: [K.ZON, 0x7ad7ff], sfx: 'kristal', na: () => { for (let n = 0; n < 3; n++) { const v = maakVijand('skelet', P[k][0] + rnd(-6, 6), P[k][1] + rnd(-6, 6), 14); v.staat = 'jaag'; } } });
  gebruik('q37', 1, 'lamp', P.tempel[0], P.tempel[1], 'lamp', 'Pak de lamp', { weg: true });
  for (const k of ['zegel1', 'zegel2', 'zegel3']) gebruik('q43', 0, 'zegel', P[k][0], P[k][1], 'zegel', 'Breek de zegelsteen', { vrij: true, kleur: [0x9a6bff, K.CREAM], sfx: 'explosie', weg: true });
  for (const k of ['obelisk1', 'obelisk2', 'obelisk3', 'obelisk4']) rondToe(P[k][0], P[k][1], 0.9, hoogte(P[k][0], P[k][1]) + 6);
  // obelisken en zegels blijven staan als decor, ook als de quest niet loopt
  for (const o of G.dingen) if (/^q_(obelisk|zegel|eikenhart)/.test(o.id)) o.blijft = true;
  // Nachtklauw en de bazen in de buitenlucht
  plek('schemerwolf', P.wolvenbos[0] + 8, P.wolvenbos[1] - 18, 7, { uit: () => !Q.bezig('q16') || S.vlaggen.nachtklauw, extra: { schaal: 1.55, hpF: 4.5, naam: 'Nachtklauw', vlagBijDood: 'nachtklauw', elite: true } });
  plek('goblinbaas', P.goblinkamp[0], P.goblinkamp[1], 5, { uit: () => S.vlaggen.baas_goblinbaas });
  plek('draak', P.top[0], P.top[1], 12, { uit: () => S.vlaggen.baas_draak || !Q.actief('q28'), extra: { extraBuit: ['drakenboog'] } });

  // ---- runestenen: doe de volgorde na
  { const [cx, cz] = P.runestenen, kleuren = [K.KORAAL, K.BLAUW, K.MINT, K.ZON, K.BUBBLEGUM], tonen = [0, 2, 4, 7, 9], stenen = [];
    const R = { reeks: [], stap: 0, ronde: 0, toon: -1, t: 0, fase: 'rust' }; P.testRunen = R;
    const flits = i => { const s = stenen[i]; s.flitsT = 0.5; sfx('steen', { toon: tonen[i] }); stoot(v3(s.x, s.pos.y + 2.6, s.z), 8, kleuren[i], 2, 4); };
    const nieuweRonde = () => { R.reeks = Array.from({ length: 3 + R.ronde }, () => Math.floor(Math.random() * 5)); R.fase = 'toon'; R.toon = -1; R.t = 0.9; R.stap = 0; };
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5, x = cx + Math.sin(a) * 8, z = cz + Math.cos(a) * 8;
      stenen.push(ding({ id: 'rune' + i, x, z, model: MODEL.runesteen(kleuren[i]), bots: 0.8, botsHoog: 3, rot: a + Math.PI, tekst: 'Raak de runesteen aan', r: 3, als: () => Q.bezig('q8') && !S.vlaggen.runen && R.fase !== 'toon',
        doe: () => { if (R.fase === 'rust') { R.ronde = 0; nieuweRonde(); stuur('bottoZegt', 'Kijk goed welke stenen oplichten. Ik onthoud het ook. Denk ik.'); return; }
          flits(i);
          if (R.reeks[R.stap] === i) { R.stap++; if (R.stap >= R.reeks.length) { R.ronde++; if (R.ronde >= 3) { S.vlaggen.runen = true; R.fase = 'rust'; stuur('vlag', 'runen'); sfx('kristal'); for (const s of stenen) stoot(v3(s.x, s.pos.y + 2, s.z), 16, [K.ZON, K.CREAM], 4, 8); } else { stuur('melding', 'Goed! Nu een langere reeks'); nieuweRonde(); R.t = 1.6; } } }
          else { sfx('fout'); stuur('melding', 'Fout. Kijk nog een keer'); R.fase = 'toon'; R.toon = -1; R.t = 1.2; R.stap = 0; } } })); }
    werkers.push(dt => { for (const s of stenen) if (s.flitsT > 0) { s.flitsT -= dt; s.mesh.scale.setScalar(1 + Math.max(0, s.flitsT) * 0.5); }
      if (R.fase !== 'toon') return; R.t -= dt; if (R.t > 0) return; R.toon++; if (R.toon >= R.reeks.length) { R.fase = 'invoer'; stuur('melding', 'Nu jij'); return; } flits(R.reeks[R.toon]); R.t = 0.75; }); }

  // ---- de klimroute van Kai: door alle ringen binnen de tijd
  { const pts = P.klimPunten, ringen = pts.map(([x, y, z]) => { const m = new THREE.Mesh(MODEL.ring, MAT); m.geometry = MODEL.ring; m.material = ringMat; m.position.set(x, y + 2.2, z); m.rotation.y = Math.PI / 2; m.visible = false; scene.add(m); return m; });
    const Rc = { aan: false, nr: 0, t: 0 }; P.testRace = Rc;
    ding({ id: 'racevlag', x: P.klimroute[0] + 1, z: P.klimroute[1], model: MODEL.bord, tekst: 'Pak de vlag: start de klimroute', r: 3, als: () => Q.bezig('q24') && !S.vlaggen.race && !Rc.aan, doe: () => { Rc.aan = true; Rc.nr = 0; Rc.t = 50; ringen.forEach(m => m.visible = true); sfx('bel'); stuur('melding', 'Start! Door alle ringen'); } });
    werkers.push(dt => { if (!Rc.aan) return; Rc.t -= dt; stuur('klok', Math.ceil(Rc.t), `Ring ${Rc.nr}/${ringen.length}`); const sp = G.speler, m = ringen[Rc.nr];
      for (const [i, r] of ringen.entries()) { r.rotation.z += dt * 2; r.scale.setScalar(i === Rc.nr ? 1.25 : 0.8); }
      if (m && sp.pos.distanceTo(m.position) < 3) { m.visible = false; Rc.nr++; sfx('steen', { toon: Rc.nr }); if (Rc.nr >= ringen.length) { Rc.aan = false; S.vlaggen.race = true; stuur('vlag', 'race'); stuur('klok', null); sfx('kristal'); } }
      if (Rc.t <= 0) { Rc.aan = false; ringen.forEach(r => r.visible = false); stuur('klok', null); stuur('melding', 'Te laat! Pak de vlag opnieuw'); sfx('fout'); } }); }

  // ---- de arena: vier rondes
  { const [cx, cz] = P.arena, golven = [[['skelet', 4]], [['schorpioen', 3], ['skelet', 2]], [['mummie', 2], ['djinn', 2]], [['trol', 1], ['skelet', 2]]], Ar = { aan: false, ronde: 0, wacht: 0, levend: [] }; P.testArena = Ar;
    ding({ id: 'gong', x: cx, z: cz, model: MODEL.gong, bots: 1.3, botsHoog: 3, tekst: 'Sla op de gong', r: 3.2, als: () => Q.bezig('q35') && !S.vlaggen.arena && !Ar.aan, doe: () => { Ar.aan = true; Ar.ronde = 0; Ar.wacht = 1.5; Ar.levend = []; sfx('bel'); } });
    werkers.push(dt => { if (!Ar.aan) return; const sp = G.speler;
      if (sp.dood || Math.hypot(sp.pos.x - cx, sp.pos.z - cz) > 26) { Ar.aan = false; for (const v of Ar.levend) if (!v.dood && !v.weg) v.hp = 0, stuur('vijandDood', v, {}); stuur('klok', null); stuur('melding', 'De arena wacht op een nieuwe poging'); return; }
      Ar.levend = Ar.levend.filter(v => !v.dood && !v.weg); stuur('klok', Ar.ronde || 1, `Ronde ${Math.max(1, Ar.ronde)} van 4`);
      if (Ar.levend.length) return; Ar.wacht -= dt; if (Ar.wacht > 0) return;
      if (Ar.ronde >= golven.length) { Ar.aan = false; S.vlaggen.arena = true; stuur('vlag', 'arena'); stuur('klok', null); sfx('levelOp'); return; }
      for (const [soort, n] of golven[Ar.ronde]) for (let k = 0; k < n; k++) { const a = rnd(TAU), v = maakVijand(soort, cx + Math.sin(a) * 11, cz + Math.cos(a) * 11, 14 + (soort === 'trol' ? 1 : 0), { hulpje: soort !== 'trol' }); v.staat = 'jaag'; v.thuis = [cx, cz]; Ar.levend.push(v); stoot(v.pos, 10, 0xe8b84a, 4, 5); }
      Ar.ronde++; Ar.wacht = 2.5; sfx('bel', { toon: Ar.ronde * 2 }); stuur('melding', Ar.ronde === 4 ? 'Laatste ronde!' : 'Ronde ' + Ar.ronde); }); }
  // ---- op een plek aankomen
  werkers.push(() => { for (const q of Q.lijst()) q.doel.forEach((dd, i) => { if (dd.t === 'ga' && Q.bezig(q.id) && Math.hypot(G.speler.pos.x - dd.waar[0], G.speler.pos.z - dd.waar[1]) < dd.r && !G.kerker) Q.tel(q.id, i); }); });
  // dingen die een beetje bewegen
  werkers.push(dt => { for (const o of G.dingen) if (o.stuiter && o.mesh) { o.mesh.position.y = o.pos.y + Math.abs(Math.sin(G.tijd * 3 + o.x)) * 0.35; o.mesh.rotation.y += dt; } });
}
const ringMat = new THREE.MeshBasicMaterial({ color: K.ZON });
// wat Botto (de AI) over de stand van het spel moet weten
export function spelStaat() {
  const sp = G.speler, st = sp.stats, zone = G.kerker ? null : ZONES[Math.min(4, zoneNr())];
  return {
    besturing: I.soort === 'pad' ? 'Xbox-controller' : I.soort === 'touch' ? 'aanraakscherm' : 'toetsenbord en muis',
    knoppen: ACTIES.map(([id, naam]) => [naam, knopNaam(id)]).filter(x => x[1]).map(x => `${x[0]}: ${x[1]}`).join(', ') + (I.soort === 'pad' ? ', Start: pauze met tabbladen Tas Krachten Quests Kaart en de knoppen' : ', Esc: pauze'),
    speler: S.naam || 'Jantje Willie', plek: S.run ? 'op expeditie: ' + S.run.m.naam : G.kerker === 'oefen' ? 'de oefenkamer' : S.v >= 2 ? 'thuis in Bottopia, het eiland op de schildpad' : zone.naam,
    klasse: KLASSEN[S.klasse].naam, level: S.level, leven: Math.round(sp.hp / st.maxLeven * 100) + '%', goud: S.goud, scherven: S.scherven + ' van 5', vaardigheidspunten_over: S.punten,
    geleerde_bewegingen: Object.keys(S.moves || {}), grondstoffen: S.voorraad, eten: S.eten, maaltijd_klaar: S.maaltijd || null, gebouwen: S.stad?.gebouwen, bewoners_terug: Object.keys(S.stad?.bewoners || {}).map(i => NPCS[i]?.naam),
    expedities_gedaan: S.expedities || 0, hoogste_gevaar_per_wereld: S.vrij,
    expeditie: S.run ? { doel: kerkers.expeditie?.doelTekst?.(), gevaar: S.run.m.gevaar, drankjes_over: S.run.drank, zegens: Object.keys(S.run.zegens), gevonden: S.run.buit } : null,
    botto_zelf: S.botto ? { level: S.botto.lvl, klasse: S.botto.klasse || 'hulpje (nog geen klasse)', band: S.botto.band?.lvl, gedrag: S.botto.gedrag, geheugenkaarten: S.botto.geheugen + ' van 12' } : null,
    vijanden_dichtbij: [...new Set(G.vijanden.filter(v => !v.dood && !v.def.dier && v.pos.distanceTo(sp.pos) < 30).map(v => v.naam || v.def.naam))].slice(0, 6),
    in_gevecht: sp.gevecht > 0,
  };
}
import { zoneOp } from './wereld.js';
const zoneNr = () => zoneOp(G.speler.pos.x, G.speler.pos.z);
