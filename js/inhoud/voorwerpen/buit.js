// Dingen waar buit in zit: kisten, kratten en potten.
import { K, TAU, rnd, stuur } from '../../basis.js';
import { G, S, T } from '../../staat.js';
import { maakItem, verrijk, willekeurigRelikwie } from '../uitrusting.js';
import { laatVallen } from '../../vijanden/buit.js';
import { getal, stoot, v3 } from '../../spel/effecten.js';
import { schadeSpeler } from '../../spel/schade.js';
import { buitPlaatje } from '../../buitplaatjes.js';
import { sfx } from '../../geluid.js';
import { E, geefStof, voegDing } from '../../expeditie/stand.js';
import { HEX } from '../../basis.js';

const INK = HEX.INK;

export const BUIT = {
  kist: {
    plaatjes: {
      // ------ dingen in de wereld: kisten, kruiken, vaten en alles wat je kunt gebruiken, plat getekend net als de poppetjes
      kist: ({ g, vorm, deel }) => {
        vorm(() => g.roundRect(18, 58, 92, 52, 6), '#8a5a3c');
        vorm(() => {
          g.moveTo(16, 62);
          g.quadraticCurveTo(16, 26, 64, 26);
          g.quadraticCurveTo(112, 26, 112, 62);
          g.closePath();
        }, '#a8703f');
        for (const x of [34, 94]) deel(() => g.roundRect(x - 5, 30, 10, 80, 2), '#5e3d2a', 3);
        deel(() => g.roundRect(54, 52, 20, 24, 4), HEX.ZON, 4);
        deel(() => g.arc(64, 62, 4, 0, TAU), INK, 0);
      },
      kistOpen: ({ g, vorm, deel }) => {
        vorm(() => {
          g.moveTo(20, 44);
          g.quadraticCurveTo(22, 6, 64, 8);
          g.quadraticCurveTo(106, 6, 108, 44);
          g.closePath();
        }, '#5e3d2a');
        deel(() => g.ellipse(64, 56, 40, 14, 0, 0, TAU), HEX.ZON, 4);
        for (const [x, y, r] of [
          [48, 50, 7],
          [66, 46, 8],
          [82, 52, 6],
        ])
          deel(() => g.arc(x, y, r, 0, TAU), '#f2c14e', 3);
        vorm(() => g.roundRect(18, 58, 92, 52, 6), '#8a5a3c');
        for (const x of [34, 94]) deel(() => g.roundRect(x - 5, 58, 10, 52, 2), '#5e3d2a', 3);
      },
    },
    zet(k, i, j, hh, z_, bijt) {
      const [x, z] = k.p(i, j),
        d = voegDing({
          x,
          z,
          y: k.y + hh + 0.05,
          plaatje: 'kist',
          maat: 2.3,
          scherp: 2,
          tekst: 'Open de schatkist',
          r: 2.8,
          als: () => !d.op && k.schoon,
          doe: () => {
            d.op = true;
            if (bijt) {
              schadeSpeler(G.speler.stats.maxLeven * 0.15, { vast: true });
              getal(v3(d.x, d.y + 2.2, d.z), 'HAP!', 'krit');
              sfx('bonk');
              stuur('melding', 'Deze kist bijt terug. Hij zat wel voller.');
            }
            d.mesh.material.map = buitPlaatje('kistOpen', undefined, undefined, null, 2);
            sfx('kist');
            stuur('kratOpen');
            stoot(v3(d.x, d.y + 1, d.z), 18, [K.ZON, K.CREAM], 4, 6);
            const [bx, bz] = k.p(i - 0.4, j);
            laatVallen(v3(bx, d.y, bz), {
              goud: Math.round(k.c.m.lvl * rnd(10, 16) * (bijt ? 2.5 : 1)),
              items: [
                ...(Math.random() < 0.3 + 0.1 * T('a_geluk') + (G.speler.stats.effecten.r_klaver ? 0.2 : 0)
                  ? [willekeurigRelikwie(k.c.m.lvl + 1)]
                  : []),
                verrijk(
                  maakItem(
                    k.c.rk(['wapen', 'borst', 'hoofd', 'schouders', 'benen', 'ring', 'handen', 'voeten']),
                    k.c.m.lvl + 1,
                    Math.min(4, Math.random() < 0.25 + 0.15 * T('a_geluk') ? z_ + 1 : z_),
                    S.klasse,
                  ),
                  k.c.W.id,
                  { vloek: k.c.m.gevaar >= 3 ? 0.12 : 0 },
                ),
              ],
            });
            geefStof(k.c.W.stof, 3 + k.c.m.gevaar, d);
          },
        });
    },
  },
  stofKrat: {
    zet(k, i, j, hh = 0) {
      const [x, z] = k.p(i, j),
        d = voegDing({
          x,
          z,
          y: k.y + hh,
          plaatje: 'krat',
          maat: 1.9,
          scherp: 2,
          tekst: 'Breek de krat open',
          r: 2.4,
          als: () => !d.op,
          doe: () => {
            d.op = true;
            d.mesh.visible = false;
            sfx('kist', { toon: -4 });
            stuur('kratOpen');
            stoot(v3(d.x, d.y + 0.7, d.z), 14, [0xb8935f, 0x6b4a32], 5, 5);
            geefStof('steen', 2 + Math.ceil(k.c.m.gevaar / 2), d);
            geefStof('hout', 1 + Math.ceil(k.c.m.gevaar / 2), d);
            if (Math.random() < 0.4) geefStof(k.c.W.stof, 1 + Math.ceil(k.c.m.gevaar / 3), d);
            if (Math.random() < 0.15) geefStof('onderdeel', 1, d);
          },
        });
    },
  },
  pot: {
    plaatjes: {
      kruik: ({ g, vorm, deel }) => {
        vorm(() => {
          g.moveTo(48, 22);
          g.lineTo(80, 22);
          g.lineTo(76, 40);
          g.quadraticCurveTo(108, 60, 98, 96);
          g.quadraticCurveTo(94, 112, 64, 112);
          g.quadraticCurveTo(34, 112, 30, 96);
          g.quadraticCurveTo(20, 60, 52, 40);
          g.closePath();
        }, '#c98a5a');
        deel(() => g.roundRect(42, 14, 44, 12, 5), '#a8703f');
        g.strokeStyle = HEX.CREAM;
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(36, 72);
        g.quadraticCurveTo(64, 82, 92, 72);
        g.stroke();
        deel(() => g.ellipse(44, 58, 5, 9, 0.5, 0, TAU), '#e0b08a', 0);
      },
      vat: ({ g, vorm, deel, lijn }) => {
        lijn(
          () => {
            g.moveTo(70, 24);
            g.quadraticCurveTo(84, 4, 98, 14);
          },
          '#5e3d2a',
          4,
        );
        deel(() => g.arc(100, 14, 6, 0, TAU), HEX.ZON, 3);
        vorm(() => {
          g.moveTo(34, 26);
          g.lineTo(94, 26);
          g.quadraticCurveTo(110, 68, 94, 112);
          g.lineTo(34, 112);
          g.quadraticCurveTo(18, 68, 34, 26);
          g.closePath();
        }, HEX.KORAAL);
        for (const y of [40, 92]) deel(() => g.roundRect(26, y, 76, 9, 3), '#3a3f4b', 3);
        deel(() => g.arc(64, 68, 14, 0, TAU), HEX.CREAM, 3);
        deel(() => g.roundRect(56, 76, 16, 9, 2), HEX.CREAM, 3);
        for (const x of [58, 70]) deel(() => g.arc(x, 66, 3.5, 0, TAU), INK, 0);
      },
    },
    zet(k, i, j, knal, hh = 0) {
      if (!k.vloer(i, j)) {
        i += i < k.w / 2 ? 1 : -1;
      }
      const [x0, z0] = k.p(i, j),
        x = x0 + k.c.rr(-1.2, 1.2),
        z = z0 + k.c.rr(-1.2, 1.2),
        p = { x, z, y: k.y + hh, knal, lont: 0 };
      p.ding = voegDing({
        x,
        z,
        y: k.y + hh,
        plaatje: knal ? 'vat' : 'kruik',
        maat: knal ? 1.9 : 1.6,
        scherp: 2,
        tekst: knal ? 'Til het vat op' : 'Til de pot op',
        r: 1.9,
        als: () => !p.lont && !p.vlucht && !p.rol && !G.speler.draagt,
        doe: () => {
          G.speler.draagt = p;
          sfx('pak');
        },
      });
      p.mesh = p.ding.mesh;
      p.maat = knal ? 1.9 : 1.6;
      E.potten.push(p);
    },
  },
};
