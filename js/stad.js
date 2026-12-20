// Bottopia: de stad waar je woont. Wie er woont, wat je er kunt leren en bouwen.
import { K, stuur, op, kies } from './basis.js';
import { P } from './plekken.js';
import { G, S, bewaar, stof } from './staat.js';
import { NPCS, zetPraatHaak } from './dorpelingen.js';
import { ding, MODEL } from './dingen.js';
import { vlotPlek } from './schildpad.js';
import { sfx } from './geluid.js';

const D = P.dorp, bij = (dx, dz) => [D[0] + dx, D[1] + dz];
// de bewoners die je kunt bevrijden, in deze volgorde. [id, plek in de stad, wat het oplevert]
export const BEWONERS = [
  ['smid', bij(9.5, 10.5), 'De smederij gaat open: uitrusting kopen en verkopen.'], ['oma', bij(-10.5, 8.5), 'De kruidenkraam gaat open.'], ['boer', bij(-25, 52), 'De boerderij komt weer tot leven.'],
  ['mo1', bij(12.5, -4), 'Mo zet zijn kraam neer: ringen, rollen en bananen.'], ['wilma', bij(-13, -7), 'De keuken van de herberg gaat open.'], ['borin', bij(-24, -17), 'Borin opent de mijn.'], ['pimpel', bij(19, -10), 'De bibliotheek gaat open.'],
  ['kai', [P.oefenveld[0] + 5, P.oefenveld[1] + 9], 'Kai helpt Meester Do op het oefenveld.'], ['zafira', bij(1, 26), 'Zafira bouwt een arena.'], ['finn', bij(-5, 25), 'Finn maakt pijlen en praatjes.'], ['stina', bij(25, 14), 'Stina zorgt voor de dieren.'],
  ['abel', bij(-25, 12), 'Abel graaft de halve stad op.'], ['layla', bij(-16, 15), 'Layla ruikt naar kruiden.'], ['daan', bij(2, -26), 'Daan houdt de wacht. Soort van.'], ['otto', bij(-8, -24), 'Oude Otto mompelt wijsheden.'], ['bard', bij(0, 9), 'Bard Bas zingt. Helaas.'],
  ['brom', bij(-9, -5), 'Brouwer Brom brouwt.'], ['mirte', bij(27, -4), 'Mirte kent elk bos.'], ['hilde', bij(10, -24), 'Thane Hilde vindt Bottopia "knus".'], ['noor', bij(-27, -4), 'Noor zoekt haar karavaan.'], ['vera', bij(8, 12), 'Kapitein Vera neemt het missiebord over.'],
];
const THUIS = new Set(['jaimy', 'trainer', 'wachter', 'burgemeester', 'pien']);
// bewegingen die je bij Meester Do leert
export const MOVES = {
  dubbel: ['Dubbele sprong', 'In de lucht nog een keer springen.', 2, { goud: 30, hout: 6 }], muur: ['Muursprong', 'Van muur naar muur omhoog springen. Opent schachten in de kerkers.', 4, { goud: 90, hout: 12, steen: 8 }],
  sprint: ['Luchtsprint', 'Ontwijken in de lucht geeft een sprint vooruit.', 6, { goud: 160, zijde: 12 }], stamp: ['Grondstamp', 'Bukken in de lucht: je slaat in als een komeet. Meteen daarna springen gaat extra hoog.', 8, { goud: 240, ijzer: 15 }],
};
export const kanBetalen = k => Object.entries(k).every(([n, a]) => n === 'goud' ? S.goud >= a : stof(n) >= a);
export function betaal(k) { if (!kanBetalen(k)) return false; for (const [n, a] of Object.entries(k)) { if (n === 'goud') S.goud -= a; else S.voorraad[n] -= a; } return true; }

// voor de dorpelingen worden gemaakt: wie is er, en waar staat hij
export function stadVoor() {
  S.stad ||= { gebouwen: {}, bewoners: {} }; S.stad.bewoners ||= {};
  const plek = Object.fromEntries(BEWONERS.map(b => [b[0], b[1]]));
  for (const [id, def] of Object.entries(NPCS)) {
    if (THUIS.has(id)) continue;
    def.p = plek[id]; def.als = () => !!S.stad.bewoners[id];
  }
  // iedereen een eigen lijf, kop en iets in de hand
  const UITERLIJK = { jaimy: { ding: 'hamer', breed: 1.12, wangen: true }, trainer: { neus: 1.3, lang: 1.08, breed: 0.9 }, wachter: { buik: 1.15, breed: 1.2, neus: 1.4, ding: 'vlag', dingKleur: '#0061e0' }, burgemeester: { hoed: 'hoge', hoedKleur: '#fff069', buik: 1.25, bril: true },
    pien: { lang: 0.72, breed: 0.85, hoed: 'bloem', wangen: true, ding: 'kip' }, smid: { ding: 'hamer', buik: 1.2, lang: 1.1 }, oma: { bril: true, ding: 'mand', lang: 0.84, breed: 1.1, wangen: true }, boer: { hoed: 'strohoed', ding: 'hooivork', lang: 1.12, breed: 0.92, neus: 1.3 },
    mo1: { hoed: 'tulband', hoedKleur: '#ff5757', ding: 'zak', breed: 1.1 }, wilma: { hoed: 'koksmuts', ding: 'pollepel', buik: 1.3, breed: 1.25, wangen: true }, borin: { lang: 0.74, breed: 1.4, ding: 'houweel', neus: 1.6, hoed: 'muts', hoedKleur: '#0061e0' }, pimpel: { bril: true, ding: 'boek', lang: 1.14, breed: 0.8, neus: 1.2 },
    kai: { lang: 1.05, breed: 0.85, hoed: 'muts', hoedKleur: '#38c789' }, zafira: { lang: 1.15, breed: 1.05, ding: 'vlag', dingKleur: '#ff5757' }, finn: { lang: 0.95, breed: 0.82, hoed: 'bloem', hoedKleur: '#fff069', neus: 1.2 }, stina: { hoed: 'strohoed', ding: 'bezem', wangen: true }, abel: { bril: true, ding: 'houweel', hoed: 'strohoed', lang: 0.92 },
    layla: { hoed: 'tulband', hoedKleur: '#f9b3d5', ding: 'mand', lang: 1.04 }, daan: { lang: 1.2, breed: 1.15, neus: 1.2 }, otto: { lang: 0.86, breed: 1.05, bril: true, ding: 'boek', dingKleur: '#ff5757', neus: 1.5 }, bard: { ding: 'luit', hoed: 'muts', hoedKleur: '#f9b3d5', lang: 1.06, breed: 0.85 },
    brom: { lang: 0.76, breed: 1.45, buik: 1.3, hoed: 'koksmuts', neus: 1.5, wangen: true }, mirte: { lang: 1.1, breed: 0.88, hoed: 'bloem', hoedKleur: '#38c789' }, hilde: { lang: 0.8, breed: 1.35, hoed: 'hoge', hoedKleur: '#0061e0', neus: 1.3 }, noor: { hoed: 'tulband', hoedKleur: '#fff069', ding: 'zak', lang: 1.08 }, vera: { lang: 1.14, breed: 1.05, ding: 'vlag', dingKleur: '#fff069' } };
  for (const [id, u] of Object.entries(UITERLIJK)) if (NPCS[id]) NPCS[id].look = { ...NPCS[id].look, ...u };
  { const v = vlotPlek('boerderij'); NPCS.boer.p = [v.x - 5, v.z - v.d / 2 + 2.5]; NPCS.boer.y = v.y; }   // Boer Teun staat op zijn vlot
  NPCS.wachter.p = bij(7.5, 10); NPCS.trainer.praat = ['Benen los, hoofd erbij. Wat wil je leren?', 'Een goede sprong begint in je hoofd. En eindigt hopelijk niet op je hoofd.'];
  NPCS.jaimy.praat = ['Welkom in Bottopia. Of wat ervan over is. Breng me hout en steen, dan bouwen we het weer op.', 'Botto, niet aan de blaasbalg zitten.'];
  NPCS.burgemeester.praat = ['Bottopia was ooit de mooiste stad van Aldoria. Nu hebben we vooral een put.', 'Elke bewoner die je terugbrengt is er een. Ik hou de telling bij.'];
  NPCS.wachter.praat = ['Het missiebord hangt hier. Ik lees ze niet, ik hang ze alleen op.', 'Als je neergaat, sleept Botto je terug. Ik help met kijken.'];
  NPCS.pien.praat = ['Botto woonde hier vroeger! Hij weet het alleen niet meer.', 'Kun jij al een salto? Ik wel. Bijna.', 'De monsters hebben mijn pop niet. Die heb ik zelf verstopt.'];
}
export function richtStadIn() {
  ding({ id: 'missiebord', x: D[0] + 5, z: D[1] + 9, model: MODEL.bord, tekst: 'Bekijk het missiebord', r: 3.4, schaal: 1.6, bots: 0.8, als: () => !G.kerker, doe: () => stuur('missiebord') });
  zetPraatHaak(n => {
    const def = n.def, opties = [];
    if (n.id === 'trainer') { opties.push({ t: 'Bewegingen leren', f: () => stuur('movesScherm'), hoofd: true });
      if (S.klasse === 'avonturier') opties.push({ t: S.level >= 10 ? 'Een klasse kiezen' : 'Klasse kiezen (vanaf level 10)', f: () => S.level >= 10 ? stuur('trainer', 'klasse') : stuur('melding', 'Kom terug als je level 10 bent') });
      else opties.push({ t: 'Andere klasse', f: () => stuur('trainer', 'klasse') });
      opties.push({ t: 'Vaardigheden opnieuw verdelen', f: () => stuur('trainer', 'talenten') }, { t: 'Oefenkamer', f: () => stuur('oefen') }); }
    else if (n.id === 'wachter') opties.push({ t: 'Missiebord', f: () => stuur('missiebord'), hoofd: true });
    else if (n.id === 'burgemeester') opties.push({ t: 'Hoe staat de stad ervoor?', f: () => stuur('stadScherm'), hoofd: true });
    else if (n.id === 'jaimy') opties.push({ t: 'Bouwen', f: () => stuur('bouwScherm'), hoofd: true });
    else if (n.id === 'smid') opties.push({ t: 'Versterken', f: () => stuur('smeedScherm'), hoofd: true }, { t: 'Winkel', f: () => stuur('winkel', n) });
    else if (n.id === 'wilma') opties.push({ t: 'Koken', f: () => stuur('keukenScherm'), hoofd: true });
    else if (n.id === 'mo1') opties.push({ t: 'Markt', f: () => stuur('marktScherm'), hoofd: true }, { t: 'Winkel', f: () => stuur('winkel', n) });
    else if (n.id === 'boer') return stuur('dialoog', { n, tekst: 'De akkers liggen hier op het vlot. Zeewater is slecht voor wortels, dus niet te hard stampen. Zaai iets, ga op expeditie, en als je terugkomt is het gegroeid. Zo werkt boeren. Meestal.', opties: [{ t: 'Duidelijk', f: () => {} }] }), true;
    else if (n.id === 'borin') return stuur('dialoog', { n, tekst: 'De aders bij de mijn zitten na elke expeditie weer vol. Vraag niet hoe. Dwergengeheim.', opties: [{ t: 'Oké', f: () => {} }] }), true;
    else return false;
    opties.push({ t: 'Tot ziens', f: () => {} });
    stuur('dialoog', { n, tekst: kies(def.praat), opties }); return true;
  });
}
// een bewoner bevrijd in een expeditie: de volgende op de lijst komt in de stad wonen
op('bewonerVrij', () => {
  const volgende = BEWONERS.find(b => !S.stad.bewoners[b[0]]); if (!volgende) { S.goud += 150; return stuur('banier', 'IEDEREEN IS THUIS', 'De gevangene was een goblin. Hij gaf je 150 goud om te zwijgen.', 5); }
  S.stad.bewoners[volgende[0]] = true; S.nieuwBewoner = volgende[0]; const def = NPCS[volgende[0]];
  stuur('banier', def.naam.toUpperCase() + ' IS VRIJ', volgende[2], 5.5); sfx('levelOp'); bewaar();
});
export const aantalBewoners = () => 5 + Object.keys(S.stad.bewoners).length;
// Boer Teun staat op zijn vlot en schuift mee als het eiland groeit
op('eilandGroeit', () => { const v = vlotPlek('boerderij'), n = G.npcs.find(x => x.id === 'boer'); NPCS.boer.p = [v.x - 5, v.z - v.d / 2 + 2.5]; if (n) { n.x = v.x - 5; n.z = v.z - v.d / 2 + 2.5; n.pos.set(n.x, v.y, n.z); n.pl.sp.position.copy(n.pos); } });
op('stadsrand', () => stuur('bottoZegt', kies(['Niet het water in. Ik roest, en de schildpad houdt niet van gespetter.', 'Verder is het alleen maar zee. Voor de rest hebben we het missiebord.', 'Zwemmen? Ik ben van blik. Ik blijf hier.', 'De schildpad zwemt voor ons. Wij hoeven dat niet te doen.'])));
