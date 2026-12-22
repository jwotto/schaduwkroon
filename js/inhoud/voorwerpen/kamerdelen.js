// Vaste delen van een kamer: vallen, zuilen, gebarsten muren en de plek waar Botto kan staan.
import { BOTTO_KLASSEN } from '../bottoklassen.js';
import { losBlok } from '../../wereld/bouwen.js';
import { THREE, scene, vorm, doos, cil, kegel } from '../../render.js';
import { K, TAU, stuur, tint } from '../../basis.js';
import { bouw } from '../../wereld/stukken.js';
import { TG, draai } from '../../expeditie/tegels.js';
import { G, S } from '../../staat.js';
import { getal, stoot, v3 } from '../../spel/effecten.js';
import { projectielen } from '../../spel/projectielen.js';
import { schadeSpeler, schadeVijand } from '../../spel/schade.js';
import { MODEL } from '../../dingen.js';
import { sfx } from '../../geluid.js';
import { E, voegDing, zetMesh } from '../../expeditie/stand.js';
import { beuk, raakMonsters } from '../../expeditie/puin.js';

const ZAAGBLAD = vorm([
  [cil(1.3, 1.3, 0.12, 12), 0xc9d2e3],
  [cil(0.3, 0.3, 0.2, 8), 0x4a4f7a],
  ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [
    kegel(0.22, 0.5, 3)
      .rotateZ(-Math.PI / 2)
      .translate(1.45, 0, 0)
      .rotateY((i * TAU) / 8),
    0xc9d2e3,
  ]),
]);

export const KAMERDELEN = {
  stekel: {
    zet(k, i, j, fase) {
      const [x, z] = k.p(i, j);
      bouw(x, z, MODEL.stekelplaat.clone().translate(x, k.y + 0.02, z));
      return { x, z, y: k.y, fase, mesh: zetMesh(MODEL.stekels, x, k.y - 1.4, z) };
    },
    werk(s, dt, t) {
      const sp = G.speler;
      const f = (t + s.fase) % 3,
        uit = f > 2 && f < 2.85;
      s.mesh.position.y = s.y - 1.4 + (uit ? 1.4 : f > 2.85 ? ((3 - f) / 0.15) * 1.4 : f > 1.7 ? ((f - 1.7) / 0.3) * 0.35 : 0);
      if (uit) raakMonsters(s, s.x, s.z, 1.9, s.y, 1.5, 0.14, 1, [0xc9d2e3, K.CREAM]);
      if (
        uit &&
        Math.abs(sp.pos.x - s.x) < 1.8 &&
        Math.abs(sp.pos.z - s.z) < 1.8 &&
        sp.pos.y < s.y + 1.2 &&
        sp.pos.y > s.y - 0.5 &&
        t > (s.raakT || 0)
      ) {
        s.raakT = t + 1;
        schadeSpeler(sp.stats.maxLeven * 0.16 * (BOTTO_KLASSEN[S.botto?.klasse]?.valF || 1), { puur: true });
        sfx('val');
      }
    },
  },
  // een zaagblad dat dwars op de looprichting heen en weer gaat
  zaag: {
    zet(k, i, j, snel, fase) {
      const [x, z] = k.p(i, j),
        [dx, dz] = draai(k.q, 0, 1);
      return { x, z, dx, dz, y: k.y + 1.35, snel, fase, amp: 4.3, mesh: zetMesh(ZAAGBLAD, x, k.y + 1.35, z) };
    },
    werk(z, dt, t) {
      const sp = G.speler;
      const uit_ = Math.sin(t * z.snel + z.fase) * z.amp,
        zx = z.x + z.dx * uit_,
        zz = z.z + z.dz * uit_;
      z.mesh.position.x = zx;
      z.mesh.position.z = zz;
      z.mesh.rotation.y = t * 9;
      raakMonsters(z, zx, zz, 1.5, z.y - 1.35, 3, 0.16, 0.9, [0xc9d2e3, K.KORAAL], true);
      if (
        Math.abs(sp.pos.x - zx) < 1.5 &&
        Math.abs(sp.pos.z - zz) < 1.5 &&
        !sp.buk &&
        sp.pos.y < z.y + 0.3 &&
        sp.pos.y + 1.8 > z.y &&
        sp.onkwetsbaar <= 0 &&
        t > (z.raakT || 0)
      ) {
        z.raakT = t + 0.9;
        schadeSpeler(sp.stats.maxLeven * 0.18, { puur: true });
        sfx('val', { toon: 4 });
        stoot(v3(sp.pos.x, sp.pos.y + 1.2, sp.pos.z), 10, [0xc9d2e3, K.KORAAL], 5, 3);
      }
    },
  },
  lava: {
    zet(k, tot, wacht) {
      const lu = (k.w - 2) * TG,
        lw = (k.h - 2) * TG,
        mesh = new THREE.Mesh(
          new THREE.BoxGeometry(k.q % 2 ? lw : lu, 0.5, k.q % 2 ? lu : lw),
          new THREE.MeshBasicMaterial({ color: k.c.kl.lava || 0xff7a3c }),
        );
      mesh.position.set((k.fr.minX + k.fr.maxX) / 2, k.y - 0.6, (k.fr.minZ + k.fr.maxZ) / 2);
      mesh.visible = false;
      scene.add(mesh);
      E.meshes.push(mesh);
      const l = { k, mesh, y: k.y - 0.6, y0: k.y - 0.6, top: k.y + tot, wacht: !!wacht };
      E.lava.push(l);
      return l;
    },
    werk(l, dt, t) {
      const sp = G.speler;
      if (!l.k.actief || l.wacht) return;
      if (l.startT > G.tijd) {
        if (G.tijd > (l.romT || 0)) {
          l.romT = G.tijd + 0.5;
          stuur('schud', 0.18);
          sfx('bonk', { vol: 0.5 });
        }
        return;
      }
      l.mesh.visible = true;
      const inKamer = E.kamerNu === l.k.nr;
      if (inKamer && l.y < l.top) l.y = Math.min(l.top, l.y + dt * (0.5 + 0.05 * Math.min(6, E.m.gevaar)));
      l.mesh.position.y = l.y + Math.sin(t * 2) * 0.08;
      if (t > (l.monsterT || 0)) {
        l.monsterT = t + 0.5;
        for (const v of l.k.vijanden)
          if (!v.dood && !v.weg && !v.def.vlieg && v.pos.y < l.y + 0.2) {
            schadeVijand(v, v.maxHp * (v.def.baas ? 0.03 : 0.2), { vast: true, dot: true });
            stoot(v3(v.pos.x, l.y + 0.4, v.pos.z), 10, [0xff9a3c, K.ZON], 5, 6);
          }
      }
      if (inKamer && sp.pos.y < l.y + 0.2 && sp.onkwetsbaar <= 0.01 && t > (l.raakT || 0)) {
        l.raakT = t + 0.6;
        schadeSpeler(sp.stats.maxLeven * 0.13, { puur: true, zeker: true });
        sp.vy = 13;
        sp.opGrond = false;
        sfx('lavaSis');
        stoot(v3(sp.pos.x, l.y + 0.4, sp.pos.z), 14, [0xff9a3c, K.ZON], 5, 6);
      }
    },
  },
  zuil: {
    zet(k, i, j) {
      const [x, z] = k.p(i, j),
        b = losBlok(x, k.y, z, 2.7, k.muurHoog - 0.4, 2.7, k.c.kl.muur, { muur: true });
      b.mesh.geometry.dispose();
      b.mesh.geometry = (k.c.zuilGeo ||= {})[k.muurHoog] ||= vorm([
        [doos(2.3, k.muurHoog - 1.6, 2.3, 0, 0.6, 0), k.c.kl.muur],
        [doos(3, 0.6, 3), k.c.kl.rand],
        [doos(3, 0.6, 3, 0, k.muurHoog - 1, 0), k.c.kl.rand],
      ]);
      E.zuilen.push({ b, x, z, y: k.y, hp: 3, k });
    },
  },
  // een losse zuil: dekking tegen schutters, en hij gaat kapot. Wie eronder staat als hij valt, heeft pech
  // een gebarsten stuk muur: sla of schiet erop en het stort in. Erachter ligt iets
  barst: {
    zet(k, i, j) {
      const [x, z] = k.p(i, j),
        lang = k.q % 2 === 0,
        b = losBlok(x, k.y, z, lang ? TG : TG + 0.16, k.muurHoog - 0.12, lang ? TG + 0.16 : TG, tint(k.c.kl.muur, 1.18), {
          muur: true,
        });
      // steekt een handbreed uit de muur, maar zit er niet doorheen
      const o = {
        b,
        x,
        z,
        y: k.y,
        hp: 2,
        k,
        barst: true,
      };
      E.zuilen.push(o);
      return o;
    },
    werk(q, dt, t) {
      const sp = G.speler;
      if (q.weg || t < (q.slagT || 0)) return;
      let raak = sp.zwaai > 0 && Math.hypot(sp.pos.x - q.x, sp.pos.z - q.z) < 5 && Math.abs(sp.pos.y - q.y) < 3; // de speler slaat of schiet op een gebarsten muur
      if (!raak)
        for (const p of projectielen)
          if (
            p.van === 'speler' &&
            Math.abs(p.pos.x - q.x) < 2.6 &&
            Math.abs(p.pos.z - q.z) < 2.6 &&
            p.pos.y > q.y - 0.5 &&
            p.pos.y < q.y + 5
          ) {
            raak = true;
            break;
          }
      if (raak) {
        q.slagT = t + 0.4;
        beuk(q.x, q.z, 0.5, 1);
        if (q.weg) {
          getal(v3(q.x, q.y + 2.5, q.z), 'GEHEIM!', 'krit');
          sfx('geheim');
        }
      }
    },
  },
  // een plek waar Botto op wacht gaat staan als je het vraagt (de drukplaat van de schakelkamer)
  post: {
    zet(k, i, j, na) {
      const [x, z] = k.p(i, j),
        d = voegDing({
          x: x - 2.2 * k.voor[0],
          z: z - 2.2 * k.voor[1],
          y: k.y,
          plaatje: 'bord',
          maat: 2.4,
          scherp: 2,
          tekst: 'Vraag Botto om op de plaat te gaan staan',
          r: 3.2,
          als: () => !G.botto?.postPos && !k.schakel?.vast,
          doe: () => {
            const b = G.botto;
            if (b && !b.neer) b.postPos = v3(x, k.y, z);
            sfx('klik');
            na?.();
          },
        });
    },
  },
};
