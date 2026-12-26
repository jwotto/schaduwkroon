// De klassen. Een nieuwe klasse is één bestand zoals jager.js, en hier één regel erbij in KLASSEN.
//   naam, kort        voor het keuzescherm;  look: hoe het poppetje daar getekend wordt;  verhaal: 'een boog die' (past in "met ... je nog nooit hebt vastgehad")
//   wapen, stijl      WAPENS in wapens.js, en hoe je ermee vecht: STIJLEN in wapenstijlen.js
//   basis, tweede, speciaal, v, ult   de krachten op de knoppen, namen uit vaardigheden.js; v zijn er vier. vLevels en ultLevel: vanaf welk level (mogen weg)
//   bron, bronKleur   hoe je kracht heet (Focus, Woede, Mana);  bronHerstel: erbij per tel;  bronBegin: waar hij op begint (gewoon 100)
//                     bronRaak en bronPijn: erbij als je raakt of geraakt wordt;  bronRust: eraf per tel buiten een gevecht
//                     bronTegen: erbij na een tegenstoot. Je slaat dan ook vier tellen harder (sp.wraakT)
//   levenF, pantserF  keer het gewone leven en pantser
//   blok              hoe je verdedigt, zie BLOK hieronder. Weg = gewoon
//   koker, schild     pijlen op je rug, een schild in je hand
//   helm(h)           welke helm je draagt (uiterlijk/hoofddeksels.js), h = { pracht 0..6, tier 0..4 };  kleding: hoe je spullen heten
//   takken            drie speelstijlen, elk { naam, kort, kl (kleur in de boom), look }. Heb je drie skills in een tak, dan draagt je poppetje de kleuren van look
//   talenten          de skills, vijf per tak. Elke skill leer je in twee stappen, eerst tekst en daarna meester
//
// Een talent is één blok: id (begint met een eigen letter), tak 0..2, rij 0..4 (4 is de klapper), naam, icoon (ui/iconen.js), tekst en meester, en wat het doet:
//   een moment        een functie (k, n), n = 1 (geleerd) of 2 (meester). k geeft wat je nodig hebt, ook sp (de speler), st (zijn waarden) en tijd:
//     klap(k)         jouw klap gaat raken: k.d is de schade (k.d *= 1.2), k.krit, k.v het monster, k.o hoe (kop, geladen, zwaar, vuur, dot)
//     raak(k)         de klap was raak;  dood(k): het monster is verslagen (k.ontplof(v, { f, kleur }) laat het ontploffen)
//     brandt, gifTik  een vijand brandt of is vergiftigd, elke halve tel (k.e);  bonk(k): een vijand vliegt tegen een muur
//     geslagen(k)     jij krijgt een klap, nog voor je verdediging;  pijn(k): hij deed echt pijn (k.d hoeveel, k.bijnaDood: onder de 30%)
//     opwekken(k)     je bent neer en ligt al op de grond. Geef true als jij de speler weer overeind zet
//     afzet(k)        je springt van de grond: zet k.f om extra hoog te gaan (keer de gewone sprong)
//     neer(k)         je gaat neer. Geef true en je blijft staan (k.eenKeer('naam') is één keer per expeditie waar)
//     blok(k)         k.laat (hoeveel er doorheen komt) en k.kost;  tegenstoot(k): precies op tijd, k.f is hoe hard;  kogel(k): een schot tegen je schild
//     ontwijk(k)      k.soort (rol, zij, sprint) en k.cd;  ontweken(k): daarna;  rolt(k): elk beeldje van de rol;  muursprong(k)
//     kracht(k)       je gebruikt een kracht: k.naam en k.kost
//     glijden(k), stamp(k), gevallen(k)   je glijdt, je grondstamp raakt de grond, een monster viel in de afgrond;  elk(k): elk beeldje, k.dt
//   per               telt vanzelf op, per rang: leven, pantser, snelheid, schade, krit, haast, sprong ... of een functie (S, n) die de waarde geeft
//   in                het talent verandert één kracht of je gewone aanval: dan staat het dáár, met T('id'). Zet hier het bestand neer
// Deze momenten en per werken precies zo bij zegens, sterren, runen, sets, mantels en effecten.
import { AVONTURIER } from './avonturier.js';
import { JAGER } from './jager.js';
import { KRIJGER } from './krijger.js';
import { MAGIER } from './magier.js';

export const KLASSEN = { avonturier: AVONTURIER, jager: JAGER, krijger: KRIJGER, magier: MAGIER };
// zo verdedigt iedereen: hoeveel er doorheen komt, wat het kost, hoe hard je tegenstoot is, hoe snel je loopt, en of je inzoomt
const BLOK = { laat: 0.42, kost: 34, terug: 1.3, loop: 0.6, zoomt: true };
for (const kl of Object.values(KLASSEN)) kl.blok = { ...BLOK, ...kl.blok };

// elke skill op naam, met de boom waar hij in staat: een klasse, of de boom van een onderdeel (Botto). Een skill heeft altijd twee stappen
export const BOMEN = {};
export const TALENTEN = {};
// een boom aanmelden: { takken, talenten, pot }. pot alleen als de punten niet van jou zijn (staat.js, potVan)
export function meldBoom(naam, boom) {
  BOMEN[naam] = boom;
  for (const t of boom.talenten) TALENTEN[t.id] = Object.assign(t, { boom: naam, max: 2 });
}
for (const naam in KLASSEN) meldBoom(naam, KLASSEN[naam]);
