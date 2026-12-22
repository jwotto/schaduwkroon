// Bottopia: de stad waar je woont. Wie er woont, wat je er kunt leren en bouwen.
import { stuur, op, kies } from './basis.js';
import { P } from './plekken.js';
import { G, S, bewaar, stof } from './staat.js';
import { BEWONERS, woontHier, volgendeBewoner } from './inhoud/bewoners.js';
import { ding } from './dingen.js';
import { sfx } from './geluid.js';

const D = P.dorp;
// bewegingen die je bij Meester Do leert
export const MOVES = {
  dubbel: ['Dubbele sprong', 'In de lucht nog een keer springen.', 2, { goud: 30, hout: 6 }],
  muur: ['Muursprong', 'Van muur naar muur omhoog springen. Opent schachten in de kerkers.', 4, { goud: 90, hout: 12, steen: 8 }],
  sprint: ['Luchtsprint', 'Ontwijken in de lucht geeft een sprint vooruit.', 6, { goud: 160, zijde: 12 }],
  stamp: [
    'Grondstamp',
    'Bukken in de lucht: je slaat in als een komeet. Meteen daarna springen gaat extra hoog.',
    8,
    { goud: 240, ijzer: 15 },
  ],
};
export const kanBetalen = k => Object.entries(k).every(([n, a]) => (n === 'goud' ? S.goud >= a : stof(n) >= a));
export function betaal(k) {
  if (!kanBetalen(k)) return false;
  for (const [n, a] of Object.entries(k)) {
    if (n === 'goud') S.goud -= a;
    else S.voorraad[n] -= a;
  }
  return true;
}

// een nieuw spel heeft nog geen stad
export function stadVoor() {
  S.stad ||= { gebouwen: {}, bewoners: {} };
  S.stad.bewoners ||= {};
}
export function richtStadIn() {
  ding({
    id: 'missiebord',
    x: D[0] + 3.2,
    z: D[1] + 1.6,
    plaatje: 'bord',
    maat: 3.6,
    scherp: 2,
    tekst: 'Bekijk het missiebord',
    r: 3.4,
    bots: 0.8,
    als: () => !G.kerker,
    doe: () => stuur('missiebord'),
  });
}
// een bewoner bevrijd in een expeditie: de volgende op de lijst komt in de stad wonen
op('bewonerVrij', () => {
  const id = volgendeBewoner();
  if (!id) {
    S.goud += 150;
    return stuur('banier', 'IEDEREEN IS THUIS', 'De gevangene was een goblin. Hij gaf je 150 goud om te zwijgen.', 5);
  }
  S.stad.bewoners[id] = true;
  S.nieuwBewoner = id;
  const { naam, vrij } = BEWONERS[id];
  stuur('banier', naam.toUpperCase() + ' IS VRIJ', vrij, 5.5);
  sfx('levelOp');
  bewaar();
});
export const aantalBewoners = () => Object.keys(BEWONERS).filter(woontHier).length;
op('stadsrand', () =>
  stuur(
    'bottoZegt',
    kies([
      'Niet het water in. Ik roest, en de schildpad houdt niet van gespetter.',
      'Verder is het alleen maar zee. Voor de rest hebben we het missiebord.',
      'Zwemmen? Ik ben van blik. Ik blijf hier.',
      'De schildpad zwemt voor ons. Wij hoeven dat niet te doen.',
    ]),
  ),
);
