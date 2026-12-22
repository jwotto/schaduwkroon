// Aanvallen: kiezen, waarschuwen en toeslaan. Welke aanvallen een monster heeft staat in inhoud/monsters.

import { THREE, scene } from '../render.js';
import { K, TAU, klem, lerp, rnd, naarHoek, stuur } from '../basis.js';
import { grond, botstMuur, zichtlijn } from '../wereld.js';
import { G } from '../staat.js';
import { projectiel } from '../spel/projectielen.js';
import { gevaar, golf, inGevaar } from '../spel/gevaar.js';
import { schadeSpeler } from '../spel/schade.js';
import { stoot, getal, v3, ring } from '../spel/effecten.js';
import { sfx } from '../geluid.js';
import { maakVijand } from './maken.js';
import { zetOp } from './lopen.js';
import { doelVan, naarDoel, schadeVan, raakIn, voorspel, leeft, slimheidVan } from './denken.js';
import { monsterStem } from './stem.js';

export function begin(v, a) {
  if (Math.random() < 0.35) monsterStem(v, 0.3, 2); // af en toe een kreet bij een aanval
  const doel = doelVan(v),
    sp = doel.pos,
    eigenY = v.pos.y - (v.def.vlieg || 0);
  // slim mikken: een deel van de aanvallen (een op de acht op gevaar 1, de helft vanaf gevaar 5, bazen en kampioenen vaker) komt neer waar je naartoe loopt, niet waar je nu staat.
  // Rondjes om een monster rennen is dus niet meer veilig; stilstaan of omkeren op het goede moment wel.
  const slim = !G.domAI && doel === G.speler && Math.random() < (v.def.baas ? 0.6 : slimheidVan(v) * 0.6); // hoe gevaarlijker de missie, hoe vaker
  const mik = t => {
    if (!slim) return sp;
    const [lx, lz] = voorspel(t, 0.85);
    return { x: sp.x + lx, y: sp.y, z: sp.z + lz };
  };
  const naar = t => {
      const m = mik(t);
      return Math.atan2(m.x - v.pos.x, m.z - v.pos.z);
    },
    h = naar(a.wind * 0.7);
  v.staat = 'aanval';
  v.aanval = { a, t: 0, klaar: a.wind + 0.45 };
  v.richting = h;
  v.cd[a.t + (a.naam || '')] = a.cd * 0.78 * rnd(0.85, 1.15) * (v.fase ? 0.8 : 1);
  v.gevaren = [];
  const G_ = o => {
    const g = gevaar({ van: 'vijand', y0: eigenY, ...o });
    v.gevaren.push(g);
    return g;
  };
  const plas = (g, soort) => {
    if (!a.plas) return {};
    return {
      blijf: a.plas,
      plas: soort,
      tik: gg => {
        if (inGevaar(gg, G.speler.pos.x, G.speler.pos.z) && Math.abs(G.speler.pos.y - gg.rand.position.y) < 2.5)
          schadeSpeler(schadeVan(v, a) * 0.22, { lvl: v.lvl, ver: true });
      },
    };
  };
  const plasSoort =
    { gifplas: 'gif', vuurbal: 'vuur', hellevuur: 'vuur', schaduwkolk: 'schaduw' }[a.naam] ||
    (v.soort === 'slijm' ? 'gif' : 'vuur');
  switch (a.t) {
    case 'mep': {
      const af = a.rond ? 0 : a.r * 0.55;
      G_({
        vorm: 'cirkel',
        x: v.pos.x + Math.sin(h) * af,
        z: v.pos.z + Math.cos(h) * af,
        y: eigenY,
        r: a.r,
        wind: a.wind,
        raak: g => {
          if (!leeft(v)) return;
          raakIn(g, v, a);
          sfx('zwaard', { vol: 0.4, toon: -6 });
          ring(v3(g.x, g.rand.position.y, g.z), a.r, K.KORAAL, 0.3, 0.05);
          if (a.r > 3) {
            stuur('schud', 0.15);
            stuur('beuk', g.x, g.z, a.r, 2);
          }
        },
      });
      break;
    }
    case 'sprong': {
      const A = v.aanval;
      A.van = v.pos.clone();
      const m = mik(a.wind + 0.3);
      A.naar = v3(m.x, grond(m.x, m.z, sp.y + 1, 2).y + (v.def.vlieg || 0), m.z);
      A.klaar = a.wind + 0.3 + 0.45;
      G_({
        vorm: 'cirkel',
        x: m.x,
        z: m.z,
        y: sp.y,
        r: a.r,
        wind: a.wind + 0.3,
        ...plas(null, plasSoort),
        raak: g => {
          if (v.dood || v.weg) return;
          raakIn(g, v, a);
          stoot(v.pos, 8, K.CREAM, 5, 2);
          sfx('land');
        },
      });
      break;
    }
    case 'storm': {
      v.aanval.klaar = a.wind + 0.45 + 0.6;
      v.aanval.geraakt = false;
      G_({ vorm: 'lijn', x: v.pos.x, z: v.pos.z, y: eigenY, richting: h, lang: a.lang, breed: a.breed, wind: a.wind });
      sfx('lading', { vol: 0.4 });
      break;
    }
    case 'schot':
      v.aanval.klaar = a.wind + 0.4;
      break;
    case 'bom': {
      const m = mik(a.wind + a.vlucht),
        x = m.x + rnd(-1, 1),
        z = m.z + rnd(-1, 1);
      v.aanval.klaar = a.wind + 0.4;
      G_({
        vorm: 'cirkel',
        x,
        z,
        y: sp.y,
        r: a.r,
        wind: a.wind + a.vlucht,
        ...plas(null, plasSoort),
        raak: g => {
          raakIn(g, v, a);
          stoot(v3(g.x, g.rand.position.y + 0.5, g.z), 16, a.naam === 'rotsblok' ? [0x8d93a6, K.CREAM] : [0xff9a3c, K.ZON], 6, 5);
          sfx('explosie', { vol: 0.5 });
        },
      });
      v.aanval.bom = { x, z, y: sp.y };
      break;
    }
    case 'cirkel': {
      const m = mik(a.wind);
      for (let i = 0; i < a.n; i++) {
        const ang = rnd(TAU),
          d = i ? rnd(2.5, v.def.baas ? 10 : 6.5) : 0,
          x = m.x + Math.cos(ang) * d,
          z = m.z + Math.sin(ang) * d;
        G_({
          vorm: 'cirkel',
          x,
          z,
          y: sp.y,
          r: a.r,
          wind: a.wind + i * 0.2,
          ...plas(null, plasSoort),
          raak: g => {
            raakIn(g, v, a);
            stoot(
              v3(g.x, g.rand.position.y + 0.4, g.z),
              10,
              { gif: 0x6fd13f, schaduw: 0x9a6bff, vuur: 0xff9a3c }[plasSoort] || K.ZON,
              4,
              6,
            );
            sfx(a.naam === 'bliksem' ? 'bliksem' : 'vuurbal', { vol: 0.35 });
          },
        });
      }
      v.aanval.klaar = a.wind + 0.5;
      break;
    }
    case 'golf':
      G_({ vorm: 'cirkel', x: v.pos.x, z: v.pos.z, y: eigenY, r: 3, wind: a.wind });
      sfx('lading', { vol: 0.5 });
      v.aanval.klaar = a.wind + 0.5 + ((a.n || 1) - 1) * 0.7;
      break;
    case 'kegel': {
      const g = G_({
        vorm: 'kegel',
        x: v.pos.x,
        z: v.pos.z,
        y: eigenY,
        richting: h,
        hoek: a.hoek,
        lang: a.lang,
        wind: a.wind,
        blijf: a.duur,
        plas: plasSoort === 'vuur' ? 'vuur' : plasSoort,
        volg: v,
        tik: gg => {
          if (!leeft(v)) {
            gg.weg = true;
            return;
          }
          raakIn(gg, v, a);
        },
      });
      v.aanval.kegel = g;
      v.aanval.klaar = a.wind + a.duur + 0.4;
      sfx('lading', { vol: 0.5 });
      break;
    }
    case 'graaf': {
      v.onder = true;
      v.sp.visible = false;
      v.schaduw.visible = false;
      v.aanval.klaar = a.wind + 0.6;
      stoot(v.pos, 10, 0xe8b84a, 4, 4);
      const x = sp.x,
        z = sp.z;
      v.aanval.naar = [x, z, grond(x, z, sp.y + 1, 2).y];
      G_({
        vorm: 'cirkel',
        x,
        z,
        y: sp.y,
        r: a.r,
        wind: a.wind,
        raak: g => {
          if (v.dood || v.weg) return;
          v.pos.set(x, v.aanval.naar[2], z);
          v.onder = false;
          v.sp.visible = v.schaduw.visible = true;
          raakIn(g, v, a);
          stoot(v.pos, 18, [0xe8b84a, K.CREAM], 6, 7);
          sfx('explosie', { vol: 0.4, toon: 5 });
        },
      });
      break;
    }
    case 'roep':
    case 'teleport':
    case 'genees':
      v.aanval.klaar = a.wind + 0.4;
      if (a.t === 'roep') sfx('roep', { vol: 0.6 });
      break;
  }
}
function vuur(v, a) {
  // het moment van de klap (na de aanloop)
  const doel = doelVan(v),
    sp = doel.pos,
    hoogY = v.pos.y + v.def.hoog * v.schaal * 0.6;
  switch (a.t) {
    case 'schot': {
      const n = a.n || 1,
        snel = a.snel,
        van = v3(v.pos.x, hoogY, v.pos.z),
        d = van.distanceTo(sp),
        sl_ = slimheidVan(v),
        vooruit = (d / snel) * (G.domAI ? 0.55 : 0.55 + 0.45 * sl_ + rnd(-0.25, 0.25) * (1.2 - sl_));
      const [lx, lz] = doel === G.speler ? voorspel(vooruit, 1, G.domAI ? 0 : sl_) : [0, 0],
        naar = v3(sp.x + lx, sp.y + 1.2, sp.z + lz)
          .sub(van)
          .normalize();
      for (let i = 0; i < n; i++) {
        const r = naar.clone().applyAxisAngle(THREE.Object3D.DEFAULT_UP, (i - (n - 1) / 2) * (a.spreid || 0));
        projectiel({
          pos: van,
          richting: r,
          snel,
          van: 'vijand',
          soort: a.soort || 'steen',
          r: 0.42,
          bereik: 45,
          spoor: a.soort === 'vuur' ? 0xff9a3c : null,
          raak: () => {
            const raak = schadeSpeler(schadeVan(v, a), { van: v, lvl: v.lvl, ver: true });
            if (raak) {
              const s = G.speler;
              if (a.soort === 'web' || a.vast) {
                s.vast = a.vast || 1.6;
                getal(s.pos, 'vast!', 'mis');
              }
              if (a.soort === 'gif') {
                s.gifT = 4;
                s.gifDps = schadeVan(v, a) * 0.15;
              }
            }
          },
        });
      }
      sfx(a.soort === 'veer' || a.soort === 'steen' ? 'pijl' : 'tover', { vol: 0.4, toon: -5 });
      break;
    }
    case 'golf':
      for (let k = 0; k < (a.n || 1); k++)
        setTimeout(() => {
          if (v.dood || v.weg) return;
          sfx('schokgolf', { vol: 0.6 });
          stuur('schud', 0.2);
          golf(v.pos.x, v.pos.z, v.pos.y - (v.def.vlieg || 0), {
            max: a.max,
            raak: (w, oud) => {
              const s = G.speler,
                d = Math.hypot(s.pos.x - w.x, s.pos.z - w.z);
              if (
                d > oud &&
                d <= w.r &&
                (!G.kerker || zichtlijn(w.x, w.y + 1.2, w.z, s.pos.x, s.pos.y + 1.2, s.pos.z)) &&
                s.pos.y - grond(s.pos.x, s.pos.z, s.pos.y + 0.3, 0.5).y < 0.75 &&
                Math.abs(s.pos.y - w.y) < 4
              )
                schadeSpeler(schadeVan(v, a), { van: v, lvl: v.lvl, ver: true });
            },
          });
        }, k * 700);
      break;
    case 'roep': {
      let n = 0;
      for (const w of G.vijanden) if (w.baasVan === v && !w.dood) n++;
      for (let i = 0; i < a.n && n + i < 6; i++) {
        const ang = rnd(TAU),
          x = v.pos.x + Math.cos(ang) * 4,
          z = v.pos.z + Math.sin(ang) * 4;
        const w = maakVijand(a.wat, x, z, Math.max(1, v.lvl - 1), {
          baasVan: v,
          hulpje: true,
          hpF: 0.5,
          y: v.pos.y + 2,
          kerkerVan: v.kerkerVan,
        });
        w.staat = 'jaag';
        stoot(w.pos, 10, 0x9a6bff, 4, 5);
      }
      break;
    }
    case 'teleport': {
      stoot(v.pos, 12, 0x9a6bff, 4, 5);
      const ang = v.def.afstand ? rnd(TAU) : Math.atan2(sp.x - v.pos.x, sp.z - v.pos.z) + rnd(-0.6, 0.6),
        d = v.def.afstand ? v.def.afstand * 0.8 : 2.6; // dichtbij-vechters duiken achter je op
      const x = sp.x + Math.sin(ang) * d,
        z = sp.z + Math.cos(ang) * d,
        g = grond(x, z, sp.y + 1.5, 2).y;
      if (g > -40 && Math.abs(g - sp.y) < 4 && !botstMuur(x, z, g, v.def.r)) {
        v.pos.set(x, g + (v.def.vlieg || 0), z);
        stoot(v.pos, 12, 0x9a6bff, 4, 5);
        sfx('teleport', { vol: 0.5 });
      }
      break;
    }
    case 'genees': {
      let best = null;
      for (const w of G.vijanden)
        if (
          !w.dood &&
          w !== v &&
          w.hp < w.maxHp &&
          w.pos.distanceTo(v.pos) < 18 &&
          (!best || w.hp / w.maxHp < best.hp / best.maxHp)
        )
          best = w;
      best ||= v;
      best.hp = Math.min(best.maxHp, best.hp + best.maxHp * a.f);
      stoot(v3(best.pos.x, best.pos.y + 1.5, best.pos.z), 12, K.MINT, 3, 5);
      getal(best.pos, 'geneest', 'genees');
      sfx('genees', { vol: 0.4 });
      break;
    }
  }
}
export function werkAanval(v, dt) {
  const A = v.aanval,
    a = A.a;
  A.t += dt;
  // een klap volgt je nog even terwijl het monster uithaalt en staat daarna vast: om hem heen rennen helpt dus niet, op het goede moment wegrollen of verdedigen wel.
  // Hoe gevaarlijker de missie, hoe langer hij volgt.
  if (!G.domAI && a.t === 'mep' && v.gevaren?.[0] && !v.gevaren[0].weg && A.t < a.wind) {
    // de klap draait met je mee (naar waar je heen loopt) tot het laatste stuk van de uithaal; daarna ligt de richting vast en stapt het monster naar voren (de uitval).
    // Rondjes rennen of achteruit lopen helpt dus niet; op het laatste moment wegrollen, opzij springen of verdedigen wel
    const g = v.gevaren[0],
      af = a.rond ? 0 : a.r * 0.55,
      sl = (A.sl ??= v.def.baas ? 0.8 : klem(slimheidVan(v) * rnd(0.3, 1.4), 0, 1)),
      volg = 0.15 + 0.7 * sl,
      d_ = doelVan(v),
      rest = a.wind - A.t;
    if (A.t < a.wind * volg) {
      const [lx, lz] = d_ === G.speler ? voorspel(rest, sl, sl) : [0, 0],
        tx = d_.pos.x + lx,
        tz = d_.pos.z + lz;
      v.richting = naarHoek(v.richting, Math.atan2(tx - v.pos.x, tz - v.pos.z), dt * (0.4 + 5.5 * sl ** 1.5));
    } else if (v.def.snel && !v.def.baas && Math.hypot(d_.pos.x - v.pos.x, d_.pos.z - v.pos.z) > a.r * 0.6) {
      const s_ = (Math.max(0, 1.9 * sl - 0.5) / (a.wind * (1 - volg))) * dt;
      zetOp(v, v.pos.x + Math.sin(v.richting) * s_, v.pos.z + Math.cos(v.richting) * s_);
    }
    g.x = v.pos.x + Math.sin(v.richting) * af;
    g.z = v.pos.z + Math.cos(v.richting) * af;
    for (const m of [g.rand, g.vul])
      if (m) {
        m.position.x = g.x;
        m.position.z = g.z;
      }
  }
  if (!A.gevuurd && A.t >= a.wind) {
    A.gevuurd = true;
    vuur(v, a);
  }
  if (a.t === 'sprong' && A.t > a.wind) {
    const u = Math.min(1, (A.t - a.wind) / 0.3);
    v.pos.lerpVectors(A.van, A.naar, u);
    v.pos.y += Math.sin(u * Math.PI) * 3;
  }
  if (a.t === 'storm' && A.t > a.wind && A.t < a.wind + 0.45) {
    const s = (a.lang / 0.45) * dt;
    if (!zetOp(v, v.pos.x + Math.sin(v.richting) * s, v.pos.z + Math.cos(v.richting) * s)) {
      if (
        A.t < a.wind + 0.38 &&
        G.kerker &&
        botstMuur(
          v.pos.x + Math.sin(v.richting) * (s + 0.6),
          v.pos.z + Math.cos(v.richting) * (s + 0.6),
          v.pos.y,
          v.def.r * v.schaal * 0.6,
        )
      ) {
        stuur('beuk', v.pos.x + Math.sin(v.richting) * 1.5, v.pos.z + Math.cos(v.richting) * 1.5, 2.2, 2);
        if (!v.def.baas) {
          sfx('bonk', { toon: -3 });
          getal(v3(v.pos.x, v.pos.y + v.zichtH + 0.5, v.pos.z), 'BONK', 'krit');
          v.verdoofd = 1.4;
          stuur('schud', 0.12);
        }
      }
      A.t = a.wind + 0.45;
    }
    const sp = G.speler;
    if (
      !A.geraakt &&
      Math.hypot(sp.pos.x - v.pos.x, sp.pos.z - v.pos.z) < a.breed / 2 + 0.6 &&
      Math.abs(sp.pos.y - v.pos.y) < 3
    ) {
      A.geraakt = schadeSpeler(schadeVan(v, a), { van: v, lvl: v.lvl });
    }
    stoot(v.pos, 1, K.CREAM, 2, 1, 0.7);
  }
  if (a.t === 'bom' && A.bom && A.t > a.wind) {
    // het ding dat door de lucht vliegt
    const u = (A.t - a.wind) / a.vlucht;
    if (u < 1) {
      if (!A.mesh) {
        A.mesh = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.5, 0),
          new THREE.MeshBasicMaterial({ color: a.naam === 'rotsblok' ? 0x8d93a6 : 0xff9a3c }),
        );
        scene.add(A.mesh);
        A.van = v3(v.pos.x, v.pos.y + v.def.hoog * 0.8, v.pos.z);
        bommen.push(A);
        A.a2 = a;
        A.t0 = G.tijd;
      }
    }
  }
  if (a.t === 'kegel' && A.kegel && a.draai && A.t > a.wind) {
    A.kegel.richting = naarHoek(A.kegel.richting, naarDoel(v), a.draai * dt);
    v.richting = A.kegel.richting;
  }
  if (a.t === 'kegel' && A.t > a.wind && A.t < a.wind + a.duur) {
    const kl = { gif: 0x6fd13f, schaduw: 0x9a6bff }[A.kegel.plas] || 0xff9a3c,
      d = rnd(2, a.lang),
      h = A.kegel.richting + rnd(-a.hoek, a.hoek);
    stoot(v3(v.pos.x + Math.sin(h) * d, v.pos.y + 1.2 - (v.def.vlieg || 0), v.pos.z + Math.cos(h) * d), 2, [kl, K.ZON], 2, 3);
  }
  if (A.t >= A.klaar) {
    v.staat = 'jaag';
    v.aanval = null;
    v.t = 0;
    // een baas rijgt klappen aan elkaar: na een mep volgt soms meteen de volgende, vaker naarmate hij bozer is
    if (
      v.def.baas &&
      !G.domAI &&
      a.t === 'mep' &&
      !a.rond &&
      Math.random() < 0.3 + 0.2 * v.fase &&
      (v.combo = (v.combo || 0) + 1) <= 1 + v.fase
    ) {
      v.t = 0.36;
      v.cd['mep' + (a.naam || '')] = 0;
    } else v.combo = 0;
  }
}
const bommen = [];
export function werkBommen() {
  for (let i = bommen.length - 1; i >= 0; i--) {
    const A = bommen[i],
      u = (G.tijd - A.t0) / A.a2.vlucht;
    if (u >= 1) {
      scene.remove(A.mesh);
      A.mesh.geometry.dispose();
      bommen.splice(i, 1);
      continue;
    }
    A.mesh.position.set(
      lerp(A.van.x, A.bom.x, u),
      lerp(A.van.y, A.bom.y, u) + Math.sin(u * Math.PI) * 7,
      lerp(A.van.z, A.bom.z, u),
    );
    A.mesh.rotation.x += 0.2;
  }
}
