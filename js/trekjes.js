// Trekjes: wat een soort monster extra doet, los van zijn aanvallen. Ook de eigenschappen van kampioenen.
// vijanden.js roept trekje(v, dt) elke tel aan voor een levend monster en trekjeDood(v) als het sterft.
import { K, rnd, kies } from './basis.js';
import { botst, zichtlijn } from './wereld.js';
import { G, S } from './staat.js';
import { gevaar, inGevaar, schadeSpeler, stoot, getal, v3, ring } from './spel.js';
import { maakVijand } from './vijanden.js';
import { vijandSchade } from './data.js';
import { sfx } from './geluid.js';

const gevaarNu = () => S.run?.m?.gevaar || 1;
// kampioenen in een kerker krijgen één eigenschap die je moet lezen
const EIGENSCHAP = {
  vuur: { naam: 'Gloeiende', kleur: 0xff7a3c }, // laat brandende plekken achter waar hij loopt
  magneet: { naam: 'Grijpende', kleur: 0x9a6bff }, // trekt je naar zich toe
  tweeling: { naam: 'Dubbele', kleur: 0x7fd6b0 }, // valt uiteen in twee kleinere
};
const OPSTAAN = new Set(['skelet', 'mummie', 'doodsridder']); // staan één keer weer op
const SPIN = new Set(['spin', 'gifspin']); // zakken aan een draad van het plafond
const HANGT = new Set(['vleermuis']); // hangen aan het plafond tot je eronderdoor loopt of ze raakt
const BANG = new Set(['rat', 'goblinboog', 'imp']); // slaan op de vlucht als ze bijna dood zijn

export function trekje(v, dt) {
  const sp = G.speler,
    def = v.def;
  if (v.kampioen && v.kerkerVan === 'expeditie' && v.eig === undefined) {
    v.eig = def.baas || gevaarNu() < 2 ? null : kies(Object.keys(EIGENSCHAP));
    if (v.eig && v.naam) v.naam = EIGENSCHAP[v.eig].naam + ' ' + v.naam.charAt(0).toLowerCase() + v.naam.slice(1);
  }
  // spinnen in een kerker komen van boven: ze zakken aan een draad en kunnen dan nog niets
  if (v.zakT === undefined) {
    v.zakT =
      SPIN.has(v.soort) && v.kerkerVan === 'expeditie' && !v.def.baas && !v.eind && G.tijd - (S.run?.t0 || 0) >= 0
        ? 0.9 + Math.random() * 0.4
        : 0;
    if (v.zakT) {
      v.t = -v.zakT;
      v.zakX = v.pos.x;
      v.zakZ = v.pos.z;
      sfx('draad', { vol: 0.3 });
    }
  }
  // vleermuizen in een kerker slapen aan het plafond: kom je dichtbij of raak je er een, dan laat hij los
  if (v.hangt === undefined) {
    v.hangt = HANGT.has(v.soort) && v.kerkerVan === 'expeditie' && !v.kampioen && !v.hulpje && Math.random() < 0.6;
    if (v.hangt) {
      v.zakX = v.pos.x;
      v.zakZ = v.pos.z;
    }
  }
  if (v.hangt) {
    const d = Math.hypot(sp.pos.x - v.pos.x, sp.pos.z - v.pos.z);
    if (d < 5.5 || v.hp < v.maxHp) {
      v.hangt = false;
      v.zakT = 0.4;
      v.t = -0.4;
      sfx('piep', { vol: 0.5, toon: 4 });
      getal(v3(v.pos.x, v.pos.y + 3, v.pos.z), 'wakker!', 'mis');
    } else {
      v.zakT = 0.42;
      v.t = -0.5;
      v.pos.x = v.zakX;
      v.pos.z = v.zakZ;
      return;
    }
  }
  if (v.zakT > 0) {
    v.zakT = Math.max(0, v.zakT - dt);
    if (v.zakT > 0 && Math.random() < 0.3)
      stoot(v3(v.pos.x, v.pos.y + v.zakT * v.zakT * 9 + 2.5, v.pos.z), 1, K.CREAM, 0.5, 0.5, 0.4);
    if (v.zakT > 0) {
      v.pos.x = v.zakX;
      v.pos.z = v.zakZ;
      return;
    }
  }
  if (v.staat === 'rust' && v.vluchtte && v.kerkerVan) {
    v.staat = 'jaag';
    v.t = 0;
  } // uitgevlucht: hij komt terug
  if (v.staat !== 'jaag' && v.staat !== 'aanval') return;
  if (BANG.has(v.soort) && !v.vluchtte && !v.kampioen && v.hp < v.maxHp * 0.35 && v.staat === 'jaag') {
    v.vluchtte = true;
    v.staat = 'vlucht';
    v.t = 2.2;
    getal(v3(v.pos.x, v.pos.y + (v.zichtH || 1.5) + 0.4, v.pos.z), 'vlucht!', 'mis');
    sfx('piep', { vol: 0.5 });
    return;
  }
  if (!v.eig) return;
  const e = EIGENSCHAP[v.eig];
  v.eigT = (v.eigT || 0) - dt;
  if (v.eig === 'vuur' && v.eigT <= 0) {
    v.eigT = 1.1;
    const lvl = v.lvl,
      y = v.pos.y - (def.vlieg || 0);
    gevaar({
      van: 'vijand',
      vorm: 'cirkel',
      x: v.pos.x,
      z: v.pos.z,
      y,
      y0: y,
      r: 1.9,
      wind: 0.5,
      blijf: 3.5,
      plas: 'vuur',
      tik: g => {
        if (inGevaar(g, sp.pos.x, sp.pos.z) && Math.abs(sp.pos.y - g.rand.position.y) < 2.5)
          schadeSpeler(vijandSchade(lvl) * 0.25, { lvl, dot: true });
      },
    });
  }
  if (v.eig === 'magneet') {
    const dx = v.pos.x - sp.pos.x,
      dz = v.pos.z - sp.pos.z,
      d = Math.hypot(dx, dz);
    if (
      d > 4.5 &&
      d < 15 &&
      Math.abs(v.pos.y - sp.pos.y) < 4 &&
      !sp.dood &&
      sp.rolT <= 0 &&
      zichtlijn(v.pos.x, v.pos.y + 1.2, v.pos.z, sp.pos.x, sp.pos.y + 1.2, sp.pos.z)
    ) {
      const kracht = (2.2 + 0.25 * gevaarNu()) * dt,
        nx = sp.pos.x + (dx / d) * kracht,
        nz = sp.pos.z + (dz / d) * kracht;
      if (!botst(nx, nz, sp.pos.y)) {
        sp.pos.x = nx;
        sp.pos.z = nz;
      }
      if (v.eigT <= 0) {
        v.eigT = 0.35;
        stoot(v3(sp.pos.x + dx * 0.3, sp.pos.y + 1.2, sp.pos.z + dz * 0.3), 3, e.kleur, 3, 2, 0.6);
        if (!v.trekGeluid || G.tijd > v.trekGeluid) {
          v.trekGeluid = G.tijd + 2.5;
          sfx('zuig', { vol: 0.35 });
        }
      }
    }
  }
}

export function trekjeDood(v) {
  if (v.hulpje && !v.herrees) return;
  if (v.eig === 'tweeling') {
    ring(v3(v.pos.x, v.pos.y + 0.2, v.pos.z), 3, EIGENSCHAP.tweeling.kleur, 0.4);
    for (let i = 0; i < 2; i++) {
      const w = maakVijand(v.soort, v.pos.x + rnd(-1.5, 1.5), v.pos.z + rnd(-1.5, 1.5), v.lvl, {
        hulpje: true,
        y: v.pos.y + 1,
        kerkerVan: v.kerkerVan,
        kamer: v.kamer,
        schaal: 0.85,
      });
      w.staat = 'jaag';
    }
    sfx('plof', { vol: 0.6 });
  }
  // ondoden staan één keer weer op, vaker op hoger gevaar. Sla de botten uit elkaar (een klap op de plek) en het blijft liggen
  if (OPSTAAN.has(v.soort) && !v.herrees && !v.kampioen && v.kerkerVan === 'expeditie' && Math.random() < 0.1 * gevaarNu()) {
    const x = v.pos.x,
      y = v.pos.y,
      z = v.pos.z,
      soort = v.soort,
      lvl = v.lvl,
      kamer = v.kamer,
      run = S.run,
      t0 = G.tijd;
    const wacht = () => {
      if (S.run !== run || !G.kerker) return;
      if (G.tijd - t0 < 3) {
        if (Math.random() < 0.3) stoot(v3(x, y + 0.3, z), 2, [0xdcdce6, K.CREAM], 2, 2, 0.5);
        setTimeout(wacht, 250);
        return;
      }
      const w = maakVijand(soort, x, z, lvl, { hulpje: true, y: y + 0.5, kerkerVan: 'expeditie', kamer, hpF: 0.45 });
      w.herrees = true;
      w.staat = 'jaag';
      stoot(v3(x, y + 1, z), 14, [0xdcdce6, K.CREAM], 5, 5);
      sfx('botten', { vol: 0.6, toon: -3 });
      getal(v3(x, y + 2.4, z), 'staat op!', 'mis');
    };
    setTimeout(wacht, 250);
  }
}
