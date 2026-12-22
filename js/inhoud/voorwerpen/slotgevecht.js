// Wat er staat bij het laatste gevecht op de rug van Dobber: instrumenten om lawaai mee te maken, en de bewoners die je hebt gered.
import { HEX, K, TAU, kies, rnd, stuur } from '../../basis.js';
import { G } from '../../staat.js';
import { scene, maakPlaatje } from '../../render.js';
import { tekenMens, ZOOL } from '../../poppetjes/mens.js';
import { gereedschap } from '../../spel/schade.js';
import { ring, stoot, getal, v3 } from '../../spel/effecten.js';
import { E, voegDing } from '../../expeditie/stand.js';
import { BEWONERS, woontHier } from '../bewoners.js';
import { SLOTHULP } from '../slothulp.js';
import { sfx } from '../../geluid.js';

const HERRIE = 5, // zo lang haalt één instrument hem uit zijn concentratie
  WACHT = 13; // en zo lang moet het daarna uitrusten
const INSTRUMENT = {
  trom: { tekst: 'Sla op de grote trom', sfx: 'instTrom', kl: K.KORAAL },
  bel: { tekst: 'Luid de scheepsbel', sfx: 'instBel', kl: K.ZON },
  tuba: { tekst: 'Blaas op de tuba', sfx: 'instTuba', kl: 0xf2c14e },
  pannen: { tekst: 'Mep op de pannen', sfx: 'instPannen', kl: 0xc9d2e3 },
};
const beer = () => G.vijanden.find(v => v.soort === 'brombeerWakker' && !v.dood && !v.weg);
// zolang het lawaai is, is hij kwetsbaar (reactie 'stilte' in inhoud/reacties.js)
function lawaai(tellen) {
  const v = beer();
  if (!v) return;
  v.openT = Math.max(G.tijd, v.openT || 0) + tellen;
  getal(v3(v.pos.x, v.pos.y + 5, v.pos.z), kies(['HERRIE!', 'MIJN OREN!', 'STIL!', 'NEE!']), 'krit');
  ring(v.pos, 6, K.ZON, 0.5);
}
export const SLOTGEVECHT = {
  instrument: {
    plaatjes: {
      inst_trom: ({ g, vorm, deel }) => {
        for (const x of [36, 84]) deel(() => g.rect(x, 98, 8, 16), '#5e3d2a', 4);
        vorm(() => g.arc(64, 62, 42, 0, TAU), HEX.KORAAL);
        vorm(() => g.arc(64, 62, 31, 0, TAU), HEX.CREAM, 5);
        deel(() => g.arc(64, 62, 11, 0, TAU), HEX.ZON, 4);
      },
      inst_bel: ({ g, vorm, deel }) => {
        for (const x of [16, 104]) vorm(() => g.roundRect(x, 18, 9, 96, 2), '#8a5a3c', 6);
        vorm(() => g.roundRect(10, 12, 108, 11, 3), '#8a5a3c', 6);
        vorm(() => {
          g.moveTo(34, 88);
          g.quadraticCurveTo(44, 74, 44, 54);
          g.quadraticCurveTo(44, 30, 64, 30);
          g.quadraticCurveTo(84, 30, 84, 54);
          g.quadraticCurveTo(84, 74, 94, 88);
          g.closePath();
        }, HEX.ZON);
        deel(() => g.arc(64, 94, 8, 0, TAU), '#f2c14e', 4);
      },
      inst_tuba: ({ g, vorm, deel, lijn }) => {
        lijn(
          () => {
            g.moveTo(26, 78);
            g.quadraticCurveTo(26, 108, 56, 108);
            g.quadraticCurveTo(92, 108, 88, 62);
          },
          '#f2c14e',
          15,
        );
        vorm(() => {
          g.moveTo(74, 64);
          g.lineTo(54, 14);
          g.quadraticCurveTo(86, 4, 118, 22);
          g.lineTo(100, 64);
          g.closePath();
        }, HEX.ZON);
        deel(() => g.ellipse(86, 17, 30, 8, 0.12, 0, TAU), '#c98a2a', 4);
        deel(() => g.roundRect(18, 66, 16, 12, 4), HEX.CREAM, 4);
      },
      inst_pannen: ({ g, vorm, deel }) => {
        for (const x of [16, 106]) vorm(() => g.roundRect(x, 20, 8, 94, 2), '#8a5a3c', 6);
        vorm(() => g.roundRect(8, 14, 112, 10, 3), '#8a5a3c', 6);
        for (const [x, r, kl] of [
          [38, 15, '#8d93a6'],
          [66, 19, '#c9d2e3'],
          [94, 12, '#8d93a6'],
        ]) {
          deel(() => g.rect(x - 2.5, 24, 5, 28), '#3a3f4b', 3);
          vorm(() => g.arc(x, 56 + r * 0.6, r, 0, TAU), kl, 6);
        }
      },
    },
    zet(k, i, j, soort) {
      const [x, z] = k.p(i, j),
        s = INSTRUMENT[soort],
        o = { k, na: 0 };
      o.ding = voegDing({
        x,
        z,
        y: k.y,
        plaatje: 'inst_' + soort,
        maat: 3.6,
        scherp: 3,
        r: 3.4,
        bots: 0.8,
        tekst: () => (G.tijd < o.na ? `Nog even wachten (${Math.ceil(o.na - G.tijd)})` : s.tekst),
        als: () => !!beer(),
        doe() {
          if (G.tijd < o.na) return sfx('fout', { vol: 0.4 });
          o.na = G.tijd + WACHT;
          sfx(s.sfx);
          for (const r of [4, 8, 13]) ring(v3(x, k.y, z), r, s.kl, 0.3 + r * 0.05);
          stoot(v3(x, k.y + 2, z), 22, [s.kl, K.CREAM, K.ZON], 6, 7);
          stuur('schud', 0.2);
          lawaai(HERRIE);
        },
      });
      return o;
    },
    werk(o, dt, t) {
      // klaar om te spelen: hij springt van ongeduld
      const klaar = t > o.na && beer();
      o.ding.mesh.position.y = o.k.y + (klaar ? Math.abs(Math.sin(t * 4)) * 0.35 : 0);
      o.ding.mesh.material.color.setHex(klaar ? 0xffffff : 0x9a9ab0);
    },
  },
  // de bewoners langs de rand: ze juichen, en om de beurt helpt er een
  publiek: {
    zet(k, plekken) {
      const wie = Object.keys(BEWONERS).filter(woontHier),
        // wie kan helpen eerst, en van de rest zoveel als er plek is
        rij = [...wie.filter(id => SLOTHULP[id]), ...wie.filter(id => !SLOTHULP[id])].slice(0, plekken.length);
      const mensen = rij.map((id, i) => {
        const pl = maakPlaatje(436, 474, (2.32 * 436) / 256, (2.9 * 474) / 320, 130 + ZOOL),
          [x, z] = k.p(...plekken[i]);
        pl.sp.position.set(x, k.y, z);
        scene.add(pl.sp);
        E.meshes.push(Object.assign(pl.sp, { eigenGeo: false }));
        return { id, pl, x, z, f: rnd(1) };
      });
      return { k, mensen, beurt: 0, na: 0 };
    },
    werk(o, dt, t) {
      if (!o.k.actief) return;
      // elk beeldje één iemand opnieuw tekenen, dat is snel genoeg voor juichen
      const m = o.mensen[(o.beurt = (o.beurt + 1) % o.mensen.length)];
      if (m) {
        const { g } = m.pl;
        g.setTransform(1, 0, 0, 1, 90, 130);
        g.clearRect(-90, -130, 436, 474);
        tekenMens(g, BEWONERS[m.id].look, { loop: -1, adem: (t * 0.7 + m.f) % 1, juich: true, praat: m.roept > t, lw: 6 });
        m.pl.tex.needsUpdate = true;
        m.pl.sp.position.y = o.k.y + Math.abs(Math.sin(t * 5 + m.f * 6)) * 0.3;
      }
      const baas = beer();
      if (!baas) return;
      o.na ||= t + 6;
      if (t < o.na) return;
      o.na = t + rnd(5, 8);
      const kan = o.mensen.filter(x => SLOTHULP[x.id] && x !== o.laatste);
      if (!kan.length) return;
      const h = (o.laatste = kies(kan));
      h.roept = t + 2;
      SLOTHULP[h.id].doe({ ...gereedschap(), baas, lawaai });
      stuur('melding', `${BEWONERS[h.id].naam}: ${SLOTHULP[h.id].roep}`);
      stoot(v3(h.x, o.k.y + 2.4, h.z), 10, [K.ZON, K.CREAM], 3, 5);
      sfx('babbelA', { toon: rnd(-4, 5) });
    },
  },
};
