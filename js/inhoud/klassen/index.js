// De klassen. Een nieuwe klasse is één bestand zoals jager.js, en hier één regel erbij in KLASSEN.
//   naam, kort        voor het keuzescherm;  look: hoe het poppetje daar getekend wordt;  verhaal: 'een boog die' (past in "met ... je nog nooit hebt vastgehad")
//   wapen, stijl      WAPENS in wapens.js, en hoe je ermee vecht: STIJLEN in wapenstijlen.js
//   basis, tweede, speciaal, v, ult   de krachten op de knoppen, namen uit vaardigheden.js; v zijn er vier. vLevels en ultLevel: vanaf welk level (mogen weg)
//   bron, bronKleur   hoe je kracht heet (Focus, Woede, Mana);  bronHerstel: erbij per tel;  bronBegin: waar hij op begint (gewoon 100)
//                     bronRaak en bronPijn: erbij als je raakt of geraakt wordt;  bronRust: eraf per tel buiten een gevecht
//   levenF, pantserF  keer het gewone leven en pantser
//   blok              hoe je verdedigt, zie BLOK hieronder. Weg = gewoon
//   koker, schild     pijlen op je rug, een schild in je hand
//   helm(h)           welke helm je draagt (uiterlijk/hoofddeksels.js), h = { pracht 0..6, tier 0..4 };  kleding: hoe je spullen heten
//   takken, talenten  de drie takken van zijn vaardighedenboom, en de talenten
//
// Een talent is één blok: id (begint met een eigen letter), tak 0..2, rij (rij r kan pas als je er in rij r-1 een hebt), max, naam, tekst, icoon (ui/iconen.js), en wat het doet:
//   per               telt vanzelf op, per rang: leven, pantser, snelheid, schade, zekerKrit, sprong, glijden, valpijn, stof, goud, xp, flessen, geluk ...
//   een moment        een functie (k, n), n = hoeveel rangen je hebt. k geeft wat je nodig hebt, ook sp (de speler) en st (zijn waarden):
//     klap(k)         jouw klap gaat raken: k.d is de schade (k.d *= 1.2), k.v het monster, k.o hoe (kop, geladen, dot)
//     raak(k)         de klap was raak;  dood(k): het monster is verslagen (k.ontplof(v, { f, kleur }) laat het ontploffen)
//     geslagen(k)     jij krijgt een klap, nog voor je verdediging;  pijn(k): hij deed echt pijn (k.d hoeveel, k.bijnaDood: onder de 30%)
//     blok(k)         k.laat (hoeveel er doorheen komt) en k.kost;  tegenstoot(k): precies op tijd, k.f is hoe hard;  kogel(k): een schot tegen je schild
//     ontwijk(k)      k.soort (rol, zij, sprint) en k.cd;  ontweken(k): daarna
//     glijden(k), stamp(k), gevallen(k)   je glijdt, je grondstamp raakt de grond, een monster viel in de afgrond
//   in                het talent verandert één kracht of je gewone aanval: dan staat het dáár, met T('id'). Zet hier het bestand neer
//   alleenKlasse      true: werkt niet als je met een tweede klasse speelt
import { AVONTURIER } from './avonturier.js';
import { JAGER } from './jager.js';
import { KRIJGER } from './krijger.js';
import { MAGIER } from './magier.js';
import { ALGEMEEN, BOTTO_TAK } from './algemeen.js';

export const KLASSEN = { avonturier: AVONTURIER, jager: JAGER, krijger: KRIJGER, magier: MAGIER };
// zo verdedigt iedereen: hoeveel er doorheen komt, wat het kost, hoe hard je tegenstoot is, hoe snel je loopt, en of je inzoomt
const BLOK = { laat: 0.42, kost: 34, terug: 1.3, loop: 0.6, zoomt: true };
for (const kl of Object.values(KLASSEN)) kl.blok = { ...BLOK, ...kl.blok };

// de hele boom per klasse, en elk talent op naam (met de klasse waar het bij hoort)
export const BOOM = Object.fromEntries(
  Object.entries(KLASSEN).map(([id, kl]) => [id, [...kl.talenten, ...BOTTO_TAK, ...ALGEMEEN]]),
);
export const TALENTEN = {};
for (const [id, kl] of Object.entries(KLASSEN)) for (const t of kl.talenten) TALENTEN[t.id] = { ...t, klasse: id };
for (const t of [...BOTTO_TAK, ...ALGEMEEN]) TALENTEN[t.id] = t;
