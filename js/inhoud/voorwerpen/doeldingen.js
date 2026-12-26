// Dingen die bij een missiedoel horen (inhoud/doelen.js): de kooi, het zegel, de sleutel, het beeld, de kluis en de lift.
import { K, TAU, kies, stuur } from '../../basis.js';
import { botst } from '../../wereld/botsing.js';
import { G, S } from '../../staat.js';
import { schadeVijand } from '../../spel/schade.js';
import { stoot, v3 } from '../../spel/effecten.js';
import { buitPlaatje } from '../../buitplaatjes.js';
import { sfx } from '../../geluid.js';
import { E, klaarDoel, roep, voegDing } from '../../expeditie/stand.js';
import { potWeg } from '../../expeditie/puin.js';
import { HEX } from '../../basis.js';

const INK = HEX.INK;
// doel Houd stand: elke paar tellen een golf, tot de lift er is. Daarna druipen de monsters af.
// E.lift = { k, tot, t, golf, x, z }, en voor een doel dat er iets bij doet (Botto met zijn kluis):
//   wacht()      de klok staat stil zolang dit een tekst geeft (die komt in beeld)
//   nieuw(v)     er komt een monster bij;  open()  de tijd is om
export function werkLift(dt) {
  const L = E.lift;
  if (!L || L.klaar || G.speler.dood) return;
  const k = L.k,
    c = E.c,
    vorige = Math.ceil(L.tot - L.t),
    plat = L.wacht?.();
  if (!plat) L.t += dt;
  if (plat && G.tijd > (L.roepT || 0)) {
    L.roepT = G.tijd + 6;
    stuur('melding', plat);
    sfx('fout', { vol: 0.5 });
  }
  if (Math.ceil(L.tot - L.t) !== vorige) {
    stuur('missieTel');
    if (L.tot - L.t < 5.5) sfx('tik', { vol: 0.5 });
  }
  if (L.t >= L.golf * 6.5 && L.t < L.tot - 3) {
    L.golf++;
    const [mx, mz] = k.midden,
      leeft = k.vijanden.filter(v => !v.dood && !v.weg).length;
    for (let a = Math.max(0, Math.min(2 + Math.ceil(E.m.gevaar / 2), 9 + E.m.gevaar - leeft)); a > 0; a--) {
      let x,
        z,
        n = 0;
      do {
        const h_ = Math.random() * TAU,
          r_ = 5 + Math.random() * 6;
        x = mx + Math.cos(h_) * r_;
        z = mz + Math.sin(h_) * r_;
      } while (n++ < 12 && (!k.binnen(x, z) || botst(x, z, k.y + 0.5) || Math.hypot(x - G.speler.pos.x, z - G.speler.pos.z) < 5));
      if (n <= 12) {
        const v = roep(k, Math.random() < 0.7 ? c.rk(c.W.zwak) : c.rk(c.W.schut), x, z);
        if (v) L.nieuw?.(v);
      }
    }
    sfx('alarm', { vol: 0.4 });
  }
  if (L.t >= L.tot) {
    L.klaar = true;
    sfx('lift');
    L.open?.();
    stuur('schud', 0.3);
    stoot(v3(L.x, k.y + 2, L.z), 40, [K.ZON, K.CREAM], 8, 10);
    for (const v of k.vijanden)
      if (!v.dood && !v.weg && !v.def.baas) {
        stoot(v3(v.pos.x, v.pos.y + 1, v.pos.z), 10, [0x9a6bff, K.CREAM], 4, 4);
        schadeVijand(v, v.maxHp * 10, { vast: true });
      } // wie er nog staat slaat op de vlucht (en laat zijn spullen vallen)
    klaarDoel();
  }
}

export const DOELDINGEN = {
  kooi: {
    zet(k, i, j) {
      const [x, z] = k.p(i, j);
      const d = voegDing({
        x,
        z,
        y: k.y,
        plaatje: 'kooi',
        maat: 3.6,
        scherp: 2,
        tekst: 'Maak de kooi open',
        r: 3.2,
        als: () => !d.op && k.schoon,
        doe: () => {
          d.op = true;
          d.mesh.visible = false;
          sfx('ontgrendel');
          stoot(v3(x, k.y + 1.5, z), 30, [K.ZON, K.CREAM, K.MINT], 6, 8);
          stuur('bewonerVrij', k.c.m);
          klaarDoel();
        },
      });
    },
  },
  zegel: {
    plaatjes: {
      zegel: ({ g, vorm, deel, veel }) => {
        vorm(() => g.roundRect(22, 92, 84, 20, 6), '#2f2b45');
        vorm(
          veel([
            [64, 8],
            [90, 44],
            [76, 92],
            [52, 92],
            [38, 44],
          ]),
          '#9a6bff',
        );
        deel(
          veel([
            [64, 8],
            [90, 44],
            [64, 52],
          ]),
          '#c4a8ff',
          3,
        );
        deel(() => g.arc(64, 60, 8, 0, TAU), HEX.ZON, 4);
      },
    },
    zet(k, i, j) {
      const [x, z] = k.p(i, j);
      const d = voegDing({
        x,
        z,
        y: k.y,
        plaatje: 'zegel',
        maat: 2.8,
        scherp: 2,
        tekst: 'Breek het zegel',
        r: 3,
        als: () => !d.op && !k.vijanden.some(v => !v.dood && !v.weg),
        doe: () => {
          d.op = true;
          d.mesh.visible = false;
          E.zegels++;
          sfx('explosie', { vol: 0.5 });
          stoot(v3(x, k.y + 1.5, z), 26, [0x9a6bff, K.CREAM], 6, 8);
          stuur('schud', 0.3);
          if (E.zegels >= 3) klaarDoel();
          else {
            const [mx, mz] = k.p((k.w - 1) / 2, (k.h - 1) / 2);
            for (let a = 2 + k.c.m.gevaar; a > 0; a--) {
              const h_ = Math.random() * TAU,
                r_ = 3 + Math.random() * 4;
              roep(
                k,
                Math.random() < 0.7 ? k.c.rk(k.c.W.zwak) : k.c.rk(k.c.W.schut),
                mx + Math.cos(h_) * r_,
                mz + Math.sin(h_) * r_,
              );
            }
            stuur('missieTel');
          }
        },
      });
    },
  },
  // het gouden beeld van Grijp en ren: wie het pakt zet de lava in gang en moet naar het portaal bovenin klimmen
  // de zware sleutel: je draagt hem als een pot, maar hij breekt niet. Valt hij in de afgrond, dan ligt hij weer waar hij lag
  sleutel: {
    plaatjes: {
      sleutel: ({ g, vorm, deel }) => {
        vorm(() => {
          g.arc(64, 34, 22, 0, TAU);
        }, HEX.ZON);
        deel(() => g.arc(64, 34, 9, 0, TAU), '#fffefb', 5);
        vorm(() => g.roundRect(57, 52, 14, 62, 4), HEX.ZON);
        for (const y of [84, 100]) vorm(() => g.roundRect(69, y, 20, 10, 3), HEX.ZON);
      },
    },
    zet(k, i, j) {
      const [x, z] = k.p(i, j),
        p = { x, z, y: k.y, sleutel: true, lont: 0, thuis: [x, k.y, z], maat: 2.1 };
      p.ding = voegDing({
        x,
        z,
        y: k.y,
        plaatje: 'sleutel',
        maat: 2.1,
        scherp: 3,
        tekst: 'Til de sleutel op',
        r: 2.2,
        als: () => !p.vlucht && !G.speler.draagt,
        doe: () => {
          G.speler.draagt = p;
          E.sleutelVast = true;
          sfx('pak');
        },
      });
      p.mesh = p.ding.mesh;
      E.potten.push(p);
      E.sleutel = p;
    },
  },
  slot: {
    plaatjes: {
      slot: ({ g, vorm, deel }) => {
        vorm(() => g.roundRect(22, 14, 84, 104, 10), '#6d7397');
        deel(() => g.roundRect(34, 26, 60, 80, 8), '#4a4f7a', 4);
        deel(() => g.arc(64, 56, 12, 0, TAU), INK, 0);
        deel(
          () => {
            g.moveTo(58, 60);
            g.lineTo(70, 60);
            g.lineTo(74, 90);
            g.lineTo(54, 90);
            g.closePath();
          },
          INK,
          0,
        );
        for (const [x, y] of [
          [32, 24],
          [96, 24],
          [32, 108],
          [96, 108],
        ])
          deel(() => g.arc(x, y, 4, 0, TAU), HEX.ZON, 3);
      },
      slotOpen: ({ g, vorm, deel }) => {
        vorm(() => g.roundRect(22, 14, 84, 104, 10), '#6d7397');
        deel(() => g.roundRect(34, 26, 60, 80, 8), HEX.MINT, 4);
        deel(() => g.arc(64, 56, 12, 0, TAU), HEX.ZON, 4);
        deel(() => g.roundRect(60, 60, 8, 34, 3), HEX.ZON, 4);
      },
    },
    zet(k, i, j) {
      const [x, z] = k.p(i, j),
        d = voegDing({
          x,
          z,
          y: k.y,
          plaatje: 'slot',
          maat: 3.4,
          scherp: 3,
          tekst: 'Steek de sleutel in het slot',
          r: 3.2,
          als: () => !d.op && G.speler.draagt === E.sleutel,
          doe: () => {
            d.op = true;
            potWeg(E.sleutel);
            d.mesh.material.map = buitPlaatje('slotOpen', undefined, undefined, false, 3);
            sfx('ontgrendel');
            stoot(v3(x, k.y + 1.5, z), 30, [K.ZON, K.CREAM], 6, 8);
            klaarDoel();
          },
        });
    },
  },
  idool: {
    plaatjes: {
      idool: ({ g, vorm, deel, veel }) => {
        vorm(() => g.roundRect(30, 96, 68, 18, 5), '#8d93a6');
        vorm(() => g.roundRect(44, 54, 40, 44, 12), HEX.ZON);
        vorm(() => g.arc(64, 36, 22, 0, TAU), HEX.ZON);
        for (const x of [56, 72]) deel(() => g.arc(x, 34, 4, 0, TAU), INK, 0);
        deel(() => g.roundRect(56, 44, 16, 5, 2), INK, 0);
        deel(
          veel([
            [48, 18],
            [56, 4],
            [64, 16],
            [72, 4],
            [80, 18],
          ]),
          HEX.KORAAL,
          4,
        );
        for (const [x, s] of [
          [36, -1],
          [92, 1],
        ])
          deel(() => g.roundRect(x - 6, 60, 12, 26, 5), HEX.ZON, 5);
        deel(() => g.arc(64, 74, 6, 0, TAU), HEX.KORAAL, 3);
      },
    },
    zet(k, i, j) {
      const [x, z] = k.p(i, j),
        d = voegDing({
          x,
          z,
          y: k.y,
          plaatje: 'idool',
          maat: 2.2,
          scherp: 3,
          tekst: 'Grijp het gouden beeld',
          r: 2.8,
          als: () => !d.op,
          doe: () => {
            d.op = true;
            d.mesh.visible = false;
            for (const l of E.lava)
              if (l.k === k) {
                l.wacht = false;
                l.startT = G.tijd + 2.5;
              }
            E.klaar = true;
            E.gegrepen = true;
            /* de grond rommelt eerst even: genoeg tijd om bij de eerste tree te komen */ if (E.uitgang)
              E.uitgang.mesh.visible = true;
            sfx('buit');
            sfx('alarm');
            stuur('schud', 0.35);
            stoot(v3(x, k.y + 1.2, z), 30, [K.ZON, K.CREAM], 7, 8);
            stuur('banier', 'RENNEN!', 'De kamer loopt vol. Klim naar het portaal bovenin.', 3.5);
            stuur(
              'makkerZeg',
              kies([
                'Dat beeld stond op een knop. Natuurlijk stond het op een knop.',
                'Rennen! Ik bedoel klimmen! Allebei!',
                'Volgende keer lezen we eerst het bordje.',
              ]),
            );
            stuur('missieTel');
            S.goud += Math.round(k.c.m.lvl * 25);
          },
        });
    },
  },
  // de lift: een hendel. Wie hem overhaalt moet standhouden tot de lift er is (werkLift)
  lift: {
    plaatjes: {
      hendel: ({ g, vorm, deel, lijn }) => {
        lijn(
          () => {
            g.moveTo(64, 92);
            g.lineTo(88, 34);
          },
          '#8d93a6',
          7,
        );
        deel(() => g.arc(90, 28, 13, 0, TAU), HEX.KORAAL, 5);
        vorm(() => g.roundRect(26, 86, 76, 26, 8), '#5d688a');
        deel(() => g.roundRect(48, 82, 32, 12, 5), '#3a3f4b', 4);
      },
    },
    zet(k, i, j) {
      const [x, z] = k.p(i, j),
        d = voegDing({
          x,
          z,
          y: k.y,
          plaatje: 'hendel',
          maat: 1.9,
          scherp: 2,
          tekst: 'Roep de lift',
          r: 3,
          als: () => !d.op,
          doe: () => {
            d.op = true;
            E.lift = { k, tot: 30 + 4 * Math.min(6, k.c.m.gevaar), t: 0, golf: 0, x, z };
            sfx('hendel');
            sfx('alarm');
            stuur('banier', 'HOUD STAND', 'De lift komt eraan. Dat hoort iedereen.', 3);
            stuur('missieTel');
          },
        });
      return d;
    },
    werk: (d, dt) => werkLift(dt),
  },
};
