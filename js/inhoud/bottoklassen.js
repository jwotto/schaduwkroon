// De klassen van Botto. Eén blok per klasse, alles wat hem anders maakt staat hier:
//   naam, tekst, icoon   voor het scherm van Botto; zijn wapen wordt getekend door teken(k) (k: hand hx en hy, vul, g, tv = hoe ver hij aan het toveren is)
//   schade, leven        keer zoveel als gewoon (weg = 1);  pijn: hoeveel van een klap hij voelt;  neerT: zoveel tellen ligt hij
//   stof                 zoveel meer grondstoffen;  valF: hoe hard vallen jou raken
//   knalSchot            elk zoveelste schot ontploft
//   plek(b, doel, kies)  een eigen plek in een gevecht
//   help(b, k)           jou helpen gaat voor schieten: geef true als hij iets doet
//   kracht(b, k)         elk beeldje in een gevecht
//     k = { doel, gevecht, mag (mag hij van jou zijn grote kracht gebruiken?), schade() (hoeveel keer schade), genees(), schild(), zeg(zinnen, kans) }

import { schadeVijand } from '../spel/schade.js';
import { gevaar } from '../spel/gevaar.js';
import { sfx } from '../geluid.js';
import { K, kies, TAU, HEX, stuur } from '../basis.js';
import { stoot, v3, getal, ring, flits } from '../spel/effecten.js';
import { G, S } from '../staat.js';
export const BOTTO_KLASSEN = {
  wachter: {
    naam: 'Wachter',
    tekst: 'De tank. Gaat vooraan staan, lokt vijanden naar zich toe en kan veel hebben.',
    icoon: 'schild',
    leven: 2.2,
    pijn: 0.35,
    neerT: 6,
    // hij gaat vooraan staan: tussen jou en de vijand die het dichtst bij je is
    plek(b, doel, kiesPlek) {
      const sp = G.speler;
      b.plekT = 0.5;
      let dichtst = doel,
        dd = 1e9;
      for (const v of G.vijanden) {
        if (v.dood || v.weg || v.def.dier || v.def.pop || (v.staat !== 'jaag' && v.staat !== 'aanval')) continue;
        const a = v.pos.distanceTo(sp.pos);
        if (a < dd) {
          dd = a;
          dichtst = v;
        }
      }
      return kiesPlek(
        dichtst.pos.x,
        dichtst.pos.z,
        1.8,
        2.8,
        Math.atan2(sp.pos.x - dichtst.pos.x, sp.pos.z - dichtst.pos.z),
        0.35,
      );
    },
    // lokt om de paar tellen alle vijanden in de buurt naar zich toe. Ze blijven zes tellen op hem gericht, ook als jij ze raakt
    kracht(b, { gevecht, zeg }) {
      const sp = G.speler;
      if (!gevecht || b.cd.lok > 0) return;
      b.cd.lok = 6;
      let n = 0;
      for (const v of G.vijanden)
        if (
          !v.dood &&
          !v.weg &&
          !v.def.baas &&
          !v.def.dier &&
          !v.def.pop &&
          (v.staat === 'jaag' || v.staat === 'aanval') &&
          (v.pos.distanceTo(sp.pos) < 16 || v.pos.distanceTo(b.pos) < 12) &&
          n < 6
        ) {
          v.doelBotto = true;
          v.lokT = G.tijd + 6;
          n++;
          stoot(v3(v.pos.x, v.pos.y + 2.2, v.pos.z), 5, K.BLAUW, 2, 3, 0.6);
          getal(v.pos, '!', 'botto');
        }
      if (n) {
        ring(b.pos, 7, K.BLAUW, 0.6);
        ring(b.pos, 4, K.CREAM, 0.4);
        flits(v3(b.pos.x, b.pos.y + 1.4, b.pos.z), 2.4, 0x7ab4ff, 0.3);
        sfx('baasBrul', { toon: 12, vol: 0.35 });
        getal(b.pos, kies(['HIER! BIJ MIJ!', 'KOM MAAR OP!', 'IK BEN VAN BLIK!']), 'botto');
        zeg(['Ik hou ze bezig, sla jij maar.', 'Ze zijn van mij. Jij pakt ze van achteren.'], 0.2);
      }
    },
    teken({ g, vul, hx, hy, tv }) {
      vul(() => g.arc(hx + 8, hy + 2, 40, 0, TAU), HEX.BLAUW);
      vul(() => g.arc(hx + 8, hy + 2, 26, 0, TAU), HEX.CREAM, 4);
      vul(() => g.arc(hx + 8, hy + 2, 10, 0, TAU), tv > 0 ? HEX.CREAM : HEX.ZON, 4);
    },
  },
  kanonnier: {
    naam: 'Kanonnier',
    tekst: 'De schade. Schiet veel harder en elk vierde schot ontploft.',
    icoon: 'vuur',
    schade: 1.6,
    knalSchot: 4,
    teken({ g, vul, hx, hy, tv }) {
      vul(() => g.roundRect(hx - 20, hy - 50, 46, 70, 12), '#5d6b7a');
      vul(() => g.roundRect(hx - 24, hy - 62, 54, 18, 7), '#8d93a6', 4);
      vul(() => g.roundRect(hx - 20, hy - 8, 46, 12, 4), HEX.KORAAL, 3);
      if (tv > 0) {
        g.fillStyle = HEX.ZON;
        g.beginPath();
        g.arc(hx + 3, hy - 70, 12 + 14 * Math.sin(tv * Math.PI), 0, TAU);
        g.fill();
      }
    },
  },
  knutselaar: {
    naam: 'Knutselaar',
    tekst: 'De handige. Gooit bommen, vindt meer grondstoffen en maakt vallen half zo pijnlijk.',
    icoon: 'tandwiel',
    stof: 0.25,
    valF: 0.5,
    // gooit een bom op zijn doelwit
    kracht(b, { doel, mag, schade }) {
      const sp = G.speler;
      if (!doel || !mag || b.cd.bom > 0 || doel.pos.distanceTo(b.pos) >= 26) return;
      b.cd.bom = 11;
      const bx = doel.pos.x,
        bz = doel.pos.z,
        bdmg = sp.stats.aanval * 1.1 * schade();
      gevaar({
        van: 'botto',
        vorm: 'cirkel',
        x: bx,
        z: bz,
        y: doel.pos.y,
        r: 3.4,
        wind: 0.8,
        raak: g => {
          stoot(v3(g.x, doel.pos.y + 0.6, g.z), 30, [0xff9a3c, K.ZON, K.CREAM], 9, 8, 1.3);
          sfx('explosie', { vol: 0.5 });
          stuur('schud', 0.2);
          for (const w of G.vijanden)
            if (!w.dood && !w.weg && Math.hypot(w.pos.x - g.x, w.pos.z - g.z) < 3.6)
              schadeVijand(w, bdmg, { vast: true, botto: true });
        },
      });
      getal(b.pos, 'bom!', 'botto');
    },
    teken({ g, vul, hx, hy, tv, lw }) {
      for (const [k, w] of [
        [HEX.INK, 12 + 2 * lw * 0.8],
        ['#8d93a6', 12],
      ]) {
        g.strokeStyle = k;
        g.lineWidth = w;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(hx + 2, hy + 30);
        g.lineTo(hx - 2, hy - 62);
        g.stroke();
      }
      vul(
        () => {
          g.arc(hx - 3, hy - 78, 22, Math.PI * 1.75, Math.PI * 1.25);
          g.lineTo(hx - 3, hy - 76);
          g.closePath();
        },
        tv > 0 ? HEX.ZON : '#8d93a6',
      );
    },
  },
  priester: {
    naam: 'Priester',
    tekst: 'De genezer. Geneest je en geeft een schild. Schiet zachter.',
    icoon: 'hart',
    schade: 0.7,
    help(b, { schild, genees }) {
      const sp = G.speler,
        f = sp.hp / sp.stats.maxLeven,
        grens = S.bottoStand === 'genees' ? 0.8 : S.bottoStand === 'vecht' ? 0.42 : 0.64;
      if (f < 0.36 && b.cd.schild <= 0 && sp.gevecht > 0) return schild();
      if (f < grens && b.cd.genees <= 0) return genees();
      return false;
    },
    teken({ g, vul, hx, hy, tv, lw }) {
      for (const [k, w] of [
        [HEX.INK, 8 + 2 * lw * 0.8],
        ['#8a5a3c', 8],
      ]) {
        g.strokeStyle = k;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(hx + 3, hy + 64);
        g.lineTo(hx - 3, hy - 96);
        g.stroke();
      }
      const gx = hx - 4,
        gy = hy - 108;
      if (tv > 0) {
        g.fillStyle = HEX.ZON;
        g.beginPath();
        g.arc(gx, gy, 24 + 12 * Math.sin(tv * Math.PI), 0, TAU);
        g.fill();
      }
      vul(
        () => {
          for (let i = 0; i < 8; i++) {
            const a = (i * TAU) / 8,
              r = i % 2 ? 11 : 19;
            i ? g.lineTo(gx + Math.cos(a) * r, gy + Math.sin(a) * r) : g.moveTo(gx + Math.cos(a) * r, gy + Math.sin(a) * r);
          }
          g.closePath();
        },
        tv > 0 ? HEX.CREAM : HEX.ZON,
        4,
      );
    },
  },
};
