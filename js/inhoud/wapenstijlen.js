// Vechten met een wapen: één blok per stijl (welke klasse welke stijl heeft staat bij die klasse in klassen/).
//   val(b)  elk beeldje. b = { dt, vuur, vuur2, bezig, snel }: welke knoppen je vasthoudt, of er een kracht loopt, en je loopsnelheid (b.snel *= 0.8 maakt trager).
//           sp.vuurCd en sp.vuur2Cd tellen vanzelf af; sp.zwaai = 0.001 start de zwaai van het wapen, sp.schietT houdt het poppetje naar voren gericht.
//   zwaai   hoe snel de zwaai van het wapen gaat

import { KLASSEN } from './klassen/index.js';
import { ring, v3, stoot, streep } from '../spel/effecten.js';
import { hoekVerschil, K, stuur } from '../basis.js';
import { schadeVijand, alleVijandenBij, duw, vuurplas } from '../spel/schade.js';
import { projectiel } from '../spel/projectielen.js';
import { mik, mond, schietRicht, tmp } from '../spel/richten.js';
import { sfx } from '../geluid.js';
import { pijl, schietPijl, A } from './krachten.js';
import { haast } from '../spel/held.js';
import { G, T, S, som, factor } from '../staat.js';
// de tweede aanval bij de stijl zwaard, gekozen met tweede in de klasse. na: pas als je gewone klap klaar is
// Scherp staal: een gloeiend zwaard reikt verder
const reik = () => (G.speler.gloeit > G.tijd ? 1.35 : 1) + som('reik');
export const TWEEDE = {
  slinger: {
    val() {
      const sp = G.speler,
        cam = G.cam;
      sp.vuur2Cd = 0.7 / haast();
      sp.schietT = 0.5;
      sp.richting = cam.yaw;
      mik();
      projectiel({
        pos: mond,
        richting: schietRicht,
        snel: 55,
        van: 'speler',
        soort: 'steen',
        r: 0.28,
        bereik: 55,
        spoor: 0x8d93a6,
        raak: (p, v) => schadeVijand(v, A() * 0.75, { kop: p.kop }),
      });
      sfx('pijl', { toon: -5, vol: 0.6 });
    },
  },
  zwareklap: {
    na: true,
    val() {
      const sp = G.speler,
        cam = G.cam;
      // zware klap: traag, breed en hard
      sp.vuur2Cd = 1.05 / haast();
      sp.vuurCd = 0.6 / haast();
      sp.combo = 0;
      sp.zwaai = 0.001;
      sp.schietT = 0.7;
      sp.richting = cam.yaw;
      let raak = 0;
      alleVijandenBij(sp.pos.x, sp.pos.z, 4.3 * reik(), v => {
        if (
          Math.abs(v.pos.y - sp.pos.y) < 3.5 &&
          Math.abs(hoekVerschil(cam.yaw, Math.atan2(v.pos.x - sp.pos.x, v.pos.z - sp.pos.z))) < 1.4
        ) {
          schadeVijand(v, A() * 1.9, { zwaar: true });
          raak++;
          if (!v.def.baas) {
            duw(v, sp.pos, 4);
            v.verdoofd = Math.max(v.verdoofd || 0, 0.3);
          }
        }
      });
      sfx(raak ? 'zwaardRaak' : 'zwaard', { toon: -7 });
      ring(sp.pos, 4.3, K.CREAM, 0.3);
      if (raak) stuur('schud', 0.2);
    },
  },
};
export const STIJLEN = {
  boog: {
    zwaai: 2.6,
    val(b) {
      const sp = G.speler,
        { dt, vuur, vuur2, bezig } = b;
      if (vuur2 && sp.vuur2Cd <= 0 && sp.span === 0 && sp.bron >= 7) {
        sp.vuur2Cd = 0.36 / haast();
        sp.bron -= 7;
        pijl(0.5, { snel: 78 });
        sfx('pijl', { toon: 4, vol: 0.7 });
        sp.schietT = 0.5;
      } // snel schot
      if (vuur && sp.vuurCd <= 0) {
        if (sp.span === 0) sfx('boogSpan', { vol: 0.5 });
        if (sp.spanKlaar) {
          sp.spanKlaar = false; // een gespannen schot cadeau
          sp.span = 1;
          sfx('klik', { vol: 0.5, toon: 6 });
        }
        sp.span = Math.min(1, sp.span + (dt * haast() * factor('span') * (sp.richt ? 1.2 : 1)) / 0.82);
        b.snel *= 0.8;
        sp.schietT = 0.4;
      } else if (sp.span > 0) {
        if (sp.rolT <= 0 && !bezig) schietPijl(sp.span);
        sp.span = 0;
        sp.vuurCd = 0.22;
      }
    },
  },
  zwaard: {
    zwaai: 3.4,
    val({ vuur, vuur2 }) {
      const sp = G.speler,
        cam = G.cam;
      const tweede = TWEEDE[KLASSEN[S.klasse].tweede] || TWEEDE.zwareklap;
      if (vuur2 && sp.vuur2Cd <= 0 && !sp.blokt && (!tweede.na || sp.vuurCd <= 0)) tweede.val();
      else if (vuur && sp.vuurCd <= 0 && !sp.blokt) {
        sp.combo = (sp.combo % 3) + 1;
        const zwaar = sp.combo === 3;
        sp.vuurCd = (zwaar ? 0.62 : 0.46) / haast();
        sp.zwaai = 0.001;
        sp.schietT = 0.6;
        sp.richting = cam.yaw;
        const bereik = 3.7 * reik(),
          f = zwaar ? 1.6 : 0.84;
        let raak = 0;
        alleVijandenBij(sp.pos.x, sp.pos.z, bereik, v => {
          if (
            Math.abs(v.pos.y - sp.pos.y) < 3.5 &&
            Math.abs(hoekVerschil(cam.yaw, Math.atan2(v.pos.x - sp.pos.x, v.pos.z - sp.pos.z))) < 1.15
          ) {
            schadeVijand(v, A() * f, { zwaar });
            raak++;
            if (zwaar && !v.def.baas) duw(v, sp.pos, 3);
          }
        });
        sfx(raak ? 'zwaardRaak' : 'zwaard', { toon: zwaar ? -4 : 0 });
        if (zwaar && raak) stuur('schud', 0.15);
        if (zwaar && T('k_nagalm')) {
          const golf = (pos, h, terug) =>
            projectiel({
              pos,
              richting: v3(Math.sin(h), 0, Math.cos(h)),
              snel: 30,
              van: 'speler',
              soort: 'licht',
              r: 1.1,
              groot: 1,
              bereik: 17,
              door: true,
              spoor: K.ZON,
              raak: (p, v) => schadeVijand(v, A() * 0.55),
              eind: p => terug && golf(p.pos, h + Math.PI, false),
            });
          golf(v3(sp.pos.x, sp.pos.y + 1.1, sp.pos.z), cam.yaw, T('k_nagalm') > 1);
          ring(sp.pos, 5, K.ZON, 0.45);
          for (const s of [-0.35, 0, 0.35]) {
            const h = cam.yaw + s,
              v = l => v3(sp.pos.x + Math.sin(h) * l, sp.pos.y + 0.5, sp.pos.z + Math.cos(h) * l);
            streep(v(1.5), v(s ? 7 : 11), s ? 0.4 : 0.8, s ? K.CREAM : K.ZON, 0.4);
          }
          stuur('schud', 0.2);
          sfx('nagalm', { vol: 0.7 });
        }
      }
    },
  },
  staf: {
    zwaai: 2.6,
    val(b) {
      const sp = G.speler,
        { dt, vuur, vuur2 } = b;
      if (vuur2 && sp.bron > 2) {
        sp.richt = true;
        sp.straal = true;
        sp.bron -= 14 * dt;
        sp.schietT = 0.3;
        b.snel *= 0.7;
        sp.straalT = (sp.straalT || 0) + dt;
        if (sp.straalT >= 0.2) {
          sp.straalT = 0;
          const v = G.richt.vijand;
          if (v && v.pos.distanceTo(sp.pos) < 26) {
            schadeVijand(v, A() * 0.34, { ijs: true });
            v.traag = 1.2;
            v.traagF = 0.5;
            stoot(tmp.set(v.pos.x, v.pos.y + 1, v.pos.z), 2, 0x9fd8ff, 2, 2, 0.6);
          }
        }
      } else {
        sp.straal = false;
        if (vuur && sp.vuurCd <= 0) {
          sp.vuurCd = 0.55 / haast();
          sp.zwaai = 0.001;
          sp.schietT = 0.6;
          // Heter vuur: elke vijfde is een reuzenvuurbal. Fenixvuur: na een kritieke ook
          const reus = !!T('m_vuur') && (sp.vuurN = ((sp.vuurN || 0) + 1) % 5) === 0,
            f = (reus ? 2 : 1) * (sp.fenix ? 2 : 1);
          sp.fenix = false;
          if (reus) sfx('reuzenvuurbal');
          mik();
          projectiel({
            pos: mond,
            richting: schietRicht,
            snel: 40,
            van: 'speler',
            soort: 'vuur',
            r: f > 1 ? 0.7 : 0.45,
            spoor: 0xff9a3c,
            bereik: 60,
            raak: (p, v) => schadeVijand(v, A() * f, { vuur: true }),
            eind: p => {
              const r = T('m_groot') ? 4.6 : 2.3;
              stoot(p.pos, 10, [0xff9a3c, K.ZON], 5, 4);
              alleVijandenBij(p.pos.x, p.pos.z, r, v => {
                if (!p.geraakt.has(v)) schadeVijand(v, A() * 0.5 * f, { vuur: true });
                if (T('m_groot') > 1 && !v.def.baas) duw(v, p.pos, 2.2);
              });
              if (reus && T('m_vuur') > 1) vuurplas(p.pos.x, p.pos.z, { r: 2.8, wind: 0.05, blijf: 3.5, y: p.pos.y });
              sfx('vuurbal', { vol: 0.4 });
            },
          });
          sfx('tover', { vol: 0.6 });
        }
      }
    },
  },
};
