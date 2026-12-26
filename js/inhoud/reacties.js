// Monsters die reageren op hoe jij vecht. Een monster krijgt er een met reactie: 'schild' in zijn blok. Eén blok per reactie:
//   groot, klein        de uitleg die je ziet als je er voor het eerst tegenaan loopt
//   raak(k)             elke treffer: pas k.d aan. k = { v, o, d, tijd, sp, van (plek van wie er slaat), ver (afstand), zeg(tekst), duw, stoot }
//                       o zegt wat voor treffer het is: kop, geladen, zwaar, vuur, brand, ijs, dot, makker (niet door jou)
//   fase(v, tijd)       mag: 1 als hij even weerloos is (of juist heet), anders 0. De tekening van het monster krijgt dit als p.fase
//   immuun              mag: 'bevroren', die toestand krijgt hij dan nooit
// Elke reactie heeft een uitweg voor elke klasse: een zware treffer, het goede moment, verdoven, of van de andere kant komen.
import { K, hoekVerschil } from '../basis.js';
import { sfx } from '../geluid.js';

const versuft = v => v.verdoofd > 0 || v.bevroren > 0;
const zwaar = o => o.zwaar || o.geladen;
// om de zoveel tellen even op en dan weer neer; elk monster in zijn eigen ritme
const golft = (v, tijd, op, neer) => (tijd + (v.ritme ??= Math.random() * 6)) % (op + neer) < op;

export const REACTIES = {
  schild: {
    groot: 'HIJ HEEFT EEN SCHILD',
    klein: 'Raak hem van achteren of terwijl hij uithaalt. Een zware treffer slaat zijn schild opzij.',
    fase: (v, tijd) => (v.openT > tijd || versuft(v) || v.staat === 'aanval' ? 1 : 0),
    raak(k) {
      const { v, o, tijd, van } = k;
      if (o.dot || o.kop || this.fase(v, tijd)) return;
      if (Math.abs(hoekVerschil(v.richting, Math.atan2(van.x - v.pos.x, van.z - v.pos.z))) > 1.2) return;
      v.klapN = (v.klapN || 0) + 1;
      if (zwaar(o) || v.klapN >= 4) {
        v.klapN = 0;
        v.openT = tijd + 3;
        k.d *= 0.7;
        k.zeg('schild opzij!');
        sfx('schildOpen');
        return;
      }
      k.d *= 0.2;
      k.zeg('schild');
      sfx('blok', { vol: 0.5 });
    },
  },
  stekels: {
    groot: 'PAS OP, STEKELS',
    klein: 'Staan zijn stekels overeind, sla dan niet van dichtbij. Wacht tot ze plat liggen, of schiet.',
    fase: (v, tijd) => (v.openT > tijd || versuft(v) || !golft(v, tijd, 2.4, 3.4) ? 1 : 0),
    raak(k) {
      const { v, o, tijd, ver } = k;
      if (o.dot || o.makker || ver > 5 || this.fase(v, tijd)) return;
      if (o.zwaar) {
        v.openT = tijd + 3;
        k.d *= 0.7;
        return k.zeg('stekels plat!');
      }
      k.d *= 0.35;
      k.prik = 0.45; // zoveel keer zijn gewone schade krijg je zelf
      k.zeg('au, stekels');
    },
  },
  spiegel: {
    groot: 'SCHOTEN KETSEN AF',
    klein: 'Van ver raak je alleen zijn spiegel. Kom dichterbij, mik op zijn kop of verdoof hem.',
    fase: v => (versuft(v) ? 1 : 0),
    raak(k) {
      const { v, o, ver, stoot } = k;
      if (o.dot || o.kop || ver < 8 || versuft(v)) return;
      k.d *= o.geladen ? 0.6 : 0.3;
      k.zeg('afgeketst');
      stoot({ x: v.pos.x, y: v.pos.y + 1, z: v.pos.z }, 4, [K.ZON, K.CREAM], 5, 3, 0.6);
      sfx('spiegel', { vol: 0.5 });
    },
  },
  stilte: {
    groot: 'HIJ HOORT JE NIET',
    klein: 'Met zijn oordoppen in voelt hij bijna niets. Maak lawaai met de instrumenten, dan is hij even kwetsbaar.',
    raak(k) {
      if (k.v.openT > k.tijd) return;
      k.d *= 0.15;
      if (!k.o.dot) k.zeg('sssst');
    },
  },
  vuur: {
    groot: 'HIJ EET VUUR',
    klein: 'Vuur maakt hem sneller. IJs doet hem extra pijn, en bevroren is hij gedoofd.',
    fase: (v, tijd) => (v.heetT > tijd ? 1 : 0),
    raak(k) {
      const { v, o, tijd } = k;
      if (o.ijs) {
        k.d *= 1.6;
        v.heetT = 0;
        return k.zeg('sssis!');
      }
      if (!(o.vuur || o.brand) || v.bevroren > 0) return;
      k.d *= 0.35;
      v.heetT = tijd + 3;
      v.sprintT = Math.max(v.sprintT || 0, 0.8);
      k.zeg('lekker warm');
    },
  },
  ijs: {
    groot: 'HIJ IS VAN IJS',
    klein: 'Bevriezen helpt niet. Met vuur smelt hij juist hard.',
    immuun: 'bevroren',
    raak(k) {
      const { o } = k;
      if (o.vuur || o.brand) {
        k.d *= 1.6;
        k.zeg('drup drup');
      } else if (o.ijs) {
        k.d *= 0.3;
        k.zeg('lekker koel');
      }
    },
  },
};
