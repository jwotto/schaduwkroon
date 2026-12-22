// Botto: je robotmaat. Hij loopt mee, schiet lichtflitsen, geneest, geeft een schild, en je kunt met hem praten.
import { THREE, scene, camera, maakPlaatje, schaduwGeo, schaduwMat } from './render.js';
import { K, TAU, lerp, rnd, kies, hoekVerschil, naarHoek, stuur, op } from './basis.js';
import { grond, botstMuur } from './wereld/botsing.js';
import { G, S, T, uitTas, instel } from './staat.js';
import { B, deel, bottoSchade } from './maat.js';
import { projectiel } from './spel/projectielen.js';
import { schadeVijand, genees } from './spel/schade.js';
import { stoot, getal, v3, ring } from './spel/effecten.js';
import { gevaar } from './spel/gevaar.js';
import { tekenBotto } from './poppetjes/botto.js';
import { sfx } from './geluid.js';
import { I } from './invoer.js';

const pl = maakPlaatje(448, 448, 2.75, 2.75, 229.6 * 1.75);
const schaduw = new THREE.Mesh(schaduwGeo, schaduwMat);
schaduw.scale.setScalar(0.6);
export function maakBotto() {
  const sp = G.speler;
  const b = (G.botto = {
    pos: sp.pos.clone().add(v3(1.8, 0, 1.2)),
    richting: 0,
    hp: 1,
    maxHp: 1,
    neer: false,
    neerT: 0,
    loop: 0,
    loopt: false,
    tover: 0,
    cd: { genees: 3, schild: 0, flits: 6, merk: 4, schot: 1, opwek: 0 },
    dans: 0,
    praatT: 0,
    pijnT: 0,
    wijs: 0,
  });
  b.maxHp = b.hp = Math.round(sp.stats.maxLeven * 0.6);
  scene.add(pl.sp, schaduw);
  return b;
}
const gevechtsDoel = () => {
  const sp = G.speler;
  let best = null,
    bd = 26;
  if (G.bottoDoel && !G.bottoDoel.dood && !G.bottoDoel.weg) return G.bottoDoel;
  const gd = B().gedrag,
    mijn =
      G.laatsteDoel &&
      !G.laatsteDoel.dood &&
      !G.laatsteDoel.weg &&
      !G.laatsteDoel.def.pop &&
      G.laatsteDoel.pos.distanceTo(sp.pos) < 30
        ? G.laatsteDoel
        : null;
  if (gd.houding === 'rustig') return mijn;
  if (gd.houding !== 'bescherm' && gd.doel === 'mijn' && mijn) return mijn;
  if (gd.houding !== 'bescherm' && gd.doel !== 'mijn') {
    let kz = null,
      sc = -1e9;
    for (const v of G.vijanden) {
      if (
        v.dood ||
        v.weg ||
        v.onder ||
        v.def.pop ||
        v.def.dier ||
        !(v.staat === 'jaag' || v.staat === 'aanval') ||
        v.pos.distanceTo(sp.pos) > 28
      )
        continue;
      const s_ = gd.doel === 'zwak' ? -v.hp : gd.doel === 'sterk' ? v.maxHp : (v.def.afstand ? 1e6 : 0) - v.hp;
      if (s_ > sc) {
        sc = s_;
        kz = v;
      }
    }
    if (kz) return kz;
    if (mijn) return mijn;
  }
  for (const v of G.vijanden)
    if (!v.dood && !v.onder && (v.staat === 'jaag' || v.staat === 'aanval')) {
      const d = v.pos.distanceTo(sp.pos);
      if (d < bd) {
        bd = d;
        best = v;
      }
    }
  return best;
};
export function bottoGenees(nu) {
  const b = G.botto,
    sp = G.speler;
  if (b.neer || sp.dood) return false;
  if (b.cd.genees > 0 && !nu) return false;
  b.cd.genees = S.bottoStand === 'genees' ? 5 : 7;
  b.tover = 0.001;
  b.toverSoort = 'genees';
  return true;
}
export function bottoSchild() {
  const b = G.botto,
    sp = G.speler;
  if (b.neer || b.cd.schild > 0) return false;
  b.cd.schild = 28;
  b.tover = 0.001;
  b.toverSoort = 'schild';
  return true;
}
export function bottoMerk(v) {
  if (!v || v.dood) return false;
  v.merk = 8;
  G.bottoDoel = v;
  sfx('markeer');
  stoot(v3(v.pos.x, v.pos.y + v.def.hoog, v.pos.z), 10, K.ZON, 3, 4);
  return true;
}
op('bottoPijn', n => {
  const b = G.botto;
  if (!b || b.neer) return;
  b.hp -= n * (B().klasse === 'wachter' ? 0.35 : 0.6);
  b.pijnT = 0.3;
  if (b.hp <= 0) {
    b.hp = 0;
    b.neer = true;
    b.neerT = B().klasse === 'wachter' ? 6 : 14;
    zeg(kies(LIJN.neer));
    sfx('spelerDood', { vol: 0.4, toon: 7 });
  }
});
export function bottoOpstaan() {
  const b = G.botto;
  b.neer = false;
  b.hp = b.maxHp;
  stoot(v3(b.pos.x, b.pos.y + 1, b.pos.z), 14, K.ZON, 3, 5);
}

export function werkBotto(dt) {
  const b = G.botto,
    sp = G.speler;
  if (!b) return;
  for (const k in b.cd) b.cd[k] -= dt;
  b.pijnT -= dt;
  b.dans -= dt;
  b.praatT -= dt;
  b.wijs -= dt;
  const BS = B();
  b.maxHp = Math.round(sp.stats.maxLeven * 0.6 * (1 + 0.25 * deel('pantser')) * (BS.klasse === 'wachter' ? 2.2 : 1));
  const doel = b.neer ? null : gevechtsDoel(),
    gevecht = (!!doel && !doel.def.pop) || (sp.gevecht > 0 && !!doel);
  if (b.neer) {
    b.neerT -= dt * (sp.stats.effecten.r_hanger ? 2 : 1);
    if ((b.neerT <= 0 && !gevecht) || b.neerT < -20) {
      bottoOpstaan();
      zeg(kies(LIJN.opstaan));
    }
  } else {
    if (!gevecht && b.hp < b.maxHp) b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.1 * dt);
    // Botto kiest zelf een plek in de buurt: hij loopt niet aan je zij, maar blijft wel bij je
    const ver = Math.hypot(b.pos.x - sp.pos.x, b.pos.z - sp.pos.z);
    const vrij = (x, z) => {
      const gy = grond(x, z, sp.pos.y + 2, 3).y;
      return gy > -40 && Math.abs(gy - sp.pos.y) < 5 && !botstMuur(x, z, gy, 0.4) && (G.kerker || gy > -0.5);
    };
    // staat een plek in je schootsveld (recht voor de camera, tot 14 meter)?
    const inBeeld = (x, z) => {
      const dx = x - sp.pos.x,
        dz = z - sp.pos.z,
        langs = dx * Math.sin(G.cam.yaw) + dz * Math.cos(G.cam.yaw),
        dwars = Math.abs(dx * Math.cos(G.cam.yaw) - dz * Math.sin(G.cam.yaw));
      return langs > -0.5 && langs < 14 && dwars < 1.6 + langs * 0.22;
    };
    const kiesPlek = (cx, cz, r0, r1, hoek, spreid) => {
      let nood = null;
      for (let i = 0; i < 12; i++) {
        const a = hoek + rnd(-spreid, spreid),
          r = rnd(r0, r1),
          x = cx + Math.sin(a) * r,
          z = cz + Math.cos(a) * r;
        if (!vrij(x, z)) continue;
        if (!inBeeld(x, z)) return [x, z];
        nood ||= [x, z];
      }
      return nood || [sp.pos.x - Math.sin(G.cam.yaw) * 2, sp.pos.z - Math.cos(G.cam.yaw) * 2];
    };
    b.plekT = (b.plekT || 0) - dt;
    b.plek ||= [b.pos.x, b.pos.z];
    if (sp.loopt && !doel) b.plekT = Math.min(b.plekT, 0.5);
    // sta je te richten of te vechten en staat hij (of zijn plek) voor je neus, dan gaat hij opzij
    const mikt = sp.schietT > 0 || sp.span > 0 || sp.richt || !!doel;
    if (mikt && S.bottoVolg && (inBeeld(b.plek[0], b.plek[1]) || inBeeld(b.pos.x, b.pos.z)) && !(b.opzijT > G.tijd)) {
      b.opzijT = G.tijd + 0.8;
      b.kant = b.kant || 1;
      const zijkant = G.cam.yaw + (b.kant * Math.PI) / 2;
      b.plek = kiesPlek(sp.pos.x, sp.pos.z, 3.5, 6, zijkant, 0.7);
      b.plekT = 2.5;
    }
    const plekVer = Math.hypot(b.plek[0] - sp.pos.x, b.plek[1] - sp.pos.z);
    if (b.postPos)
      b.plek = [b.postPos.x, b.postPos.z]; // hij staat ergens op wacht (een drukplaat in een kerker)
    else if (!S.bottoVolg && b.blijfPos) b.plek = [b.blijfPos.x, b.blijfPos.z];
    else if (doel && B().klasse === 'wachter') {
      // de wachter gaat vooraan staan: tussen jou en de vijand die het dichtst bij je is
      if (b.plekT <= 0) {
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
        b.plek = kiesPlek(
          dichtst.pos.x,
          dichtst.pos.z,
          1.8,
          2.8,
          Math.atan2(sp.pos.x - dichtst.pos.x, sp.pos.z - dichtst.pos.z),
          0.35,
        );
      }
    } else if (doel) {
      // in een gevecht: een eigen plek, schuin naast de vijand, niet er bovenop
      if (b.plekT <= 0 || plekVer > 16 || (Math.hypot(b.pos.x - doel.pos.x, b.pos.z - doel.pos.z) < 4.5 && b.plekT < 1.2)) {
        b.plekT = rnd(1.8, 3.2);
        const h =
          Math.atan2(sp.pos.x - doel.pos.x, sp.pos.z - doel.pos.z) + (b.kant ||= Math.random() < 0.5 ? 1 : -1) * rnd(0.6, 1.2);
        b.plek = kiesPlek(doel.pos.x, doel.pos.z, 7, 10, h, 0.25);
        if (Math.random() < 0.3) b.kant *= -1;
      }
    } else if (sp.loopt) {
      // onderweg: hij loopt mee naar waar je heen gaat, schuin voor of naast je, met wat ruimte
      if (b.plekT <= 0 || plekVer > 9) {
        b.plekT = 0.6;
        b.zij = b.zij && Math.random() < 0.9 ? b.zij : (Math.random() < 0.5 ? -1 : 1) * rnd(0.6, 1.1);
        const vl = Math.hypot(sp.vx || 0, sp.vz || 0) || 1,
          ux = (sp.vx || 0) / vl,
          uz = (sp.vz || 0) / vl,
          vx = sp.pos.x + ux * 7 - uz * b.zij * 4,
          vz = sp.pos.z + uz * 7 + ux * b.zij * 4;
        b.plek = vrij(vx, vz) ? [vx, vz] : [sp.pos.x + ux * 3, sp.pos.z + uz * 3];
      }
    } else if (plekVer > 5.5 || b.plekT <= 0) {
      // je staat stil: hij komt in de buurt staan en scharrelt af en toe wat rond
      b.plekT = rnd(4, 9);
      b.plek = kiesPlek(sp.pos.x, sp.pos.z, 2.5, 4.5, rnd(TAU), Math.PI);
    }
    const [tx, tz] = b.plek,
      d = Math.hypot(tx - b.pos.x, tz - b.pos.z);
    const flits = () => {
      const [x, z] = kiesPlek(sp.pos.x, sp.pos.z, 2, 4, G.cam.yaw + Math.PI, 1.2);
      stoot(v3(b.pos.x, b.pos.y + 1, b.pos.z), 10, K.ZON, 3, 4);
      b.pos.set(x, sp.pos.y, z);
      b.plek = [x, z];
      b.vastT = 0;
      stoot(v3(x, sp.pos.y + 1, z), 10, K.ZON, 3, 4);
    };
    if (S.bottoVolg && !b.postPos && (ver > 30 || Math.abs(b.pos.y - sp.pos.y) > 9)) flits();
    b.loopt = false;
    if (d > 0.9 && b.tover <= 0 && b.dans <= 0) {
      const snel = ver > 12 ? 16 : ver > 6 || doel ? 11.5 : sp.loopt ? 9.5 : 6,
        s = Math.min(d, snel * dt),
        ux = (tx - b.pos.x) / d,
        uz = (tz - b.pos.z) / d,
        x0 = b.pos.x,
        z0 = b.pos.z;
      // recht erop af, lukt dat niet dan schuin erlangs of per as (zo blijft hij niet achter een muur of rand hangen)
      for (const [ax, az] of [
        [ux, uz],
        [ux * 0.5 - uz * 0.87, uz * 0.5 + ux * 0.87],
        [ux * 0.5 + uz * 0.87, uz * 0.5 - ux * 0.87],
        [-uz, ux],
        [uz, -ux],
      ]) {
        const nx = x0 + ax * s,
          nz = z0 + az * s;
        if (vrij(nx, nz)) {
          b.pos.x = nx;
          b.pos.z = nz;
          break;
        }
      }
      const bewoog = Math.hypot(b.pos.x - x0, b.pos.z - z0);
      b.vastT = bewoog < s * 0.3 ? (b.vastT || 0) + dt : Math.max(0, (b.vastT || 0) - dt * 2);
      if (b.vastT > 0.5) {
        b.plekT = 0;
        if (b.vastT > 1.4 && S.bottoVolg) {
          if (ver > 9) flits();
          else {
            b.plek = [b.pos.x, b.pos.z];
            b.vastT = 0;
          }
        }
      } // zit hij vast: nieuwe plek, en anders even flitsen
      if (bewoog > 0.001) {
        b.richting = naarHoek(b.richting, Math.atan2(b.pos.x - x0, b.pos.z - z0), dt * 10);
        b.loopt = true;
        b.loop = (b.loop + (dt * 2.4 * snel) / 8.5) % 1;
      }
    } else if (doel) b.richting = naarHoek(b.richting, Math.atan2(doel.pos.x - b.pos.x, doel.pos.z - b.pos.z), dt * 8);
    else {
      b.kijkT = (b.kijkT || 0) - dt;
      if (b.kijkT <= 0) {
        b.kijkT = rnd(2, 5);
        b.kijkNaar = Math.random() < 0.6 ? null : rnd(TAU);
      }
      b.richting = naarHoek(b.richting, b.kijkNaar ?? Math.atan2(sp.pos.x - b.pos.x, sp.pos.z - b.pos.z), dt * 3);
    }
    const g = grond(b.pos.x, b.pos.z, Math.max(b.pos.y, sp.pos.y) + 1.5, 3).y;
    b.pos.y = g < -40 ? sp.pos.y : lerp(b.pos.y, g, Math.min(1, dt * 12));
    // toveren (genezen of schild)
    if (b.tover > 0) {
      b.tover += dt / 0.8;
      if (b.tover >= 0.6 && !b.gedaan) {
        b.gedaan = true;
        if (b.toverSoort === 'genees') {
          genees(sp.stats.maxLeven * 0.16 * (1 + 0.1 * T('b_genees')));
          sfx('genees', { vol: 0.6 });
          stoot(v3(sp.pos.x, sp.pos.y + 1.2, sp.pos.z), 20, [K.ZON, K.CREAM, K.MINT], 2.5, 7);
          ring(sp.pos, 3.2, K.MINT, 0.5);
          ring(b.pos, 2.2, K.ZON, 0.4);
          flits(v3(b.pos.x, b.pos.y + 3.2, b.pos.z), 1.1, K.ZON, 0.25);
        } else {
          sp.schild = Math.round(sp.stats.maxLeven * 0.22 * (1 + 0.25 * T('b_schild')));
          sfx('schild', { vol: 0.6 });
          stoot(v3(sp.pos.x, sp.pos.y + 1.2, sp.pos.z), 20, [K.BLAUW, K.CREAM], 3, 3);
          ring(sp.pos, 2.6, K.BLAUW, 0.5);
          flits(v3(sp.pos.x, sp.pos.y + 1.2, sp.pos.z), 2.2, 0x7ab4ff, 0.3);
          getal(sp.pos, 'schild', 'genees');
        }
      }
      if (b.tover >= 1) {
        b.tover = 0;
        b.gedaan = false;
      }
    } else if (!sp.dood) {
      const f = sp.hp / sp.stats.maxLeven,
        grens = S.bottoStand === 'genees' ? 0.8 : S.bottoStand === 'vecht' ? 0.42 : 0.64;
      const priester = BS.klasse === 'priester',
        krachtMag =
          BS.gedrag.kracht === 'altijd' ||
          (BS.gedrag.kracht === 'baas' &&
            (G.baas || G.vijanden.filter(v => !v.dood && (v.staat === 'jaag' || v.staat === 'aanval')).length >= 3)); // Botto begint als hulpje: genezen en beschermen kan hij pas als je hem later priester maakt
      if (priester && f < 0.36 && b.cd.schild <= 0 && sp.gevecht > 0) {
        bottoSchild();
        zegSoms(LIJN.schild, 0.5);
      } else if (priester && f < grens && b.cd.genees <= 0) {
        bottoGenees();
        zegSoms(LIJN.genees, 0.25);
      } else if (doel && b.cd.schot <= 0 && doel.pos.distanceTo(b.pos) < 30) {
        b.cd.schot =
          ((G.tijd < (b.overTot || 0) ? 0.5 : 1) * (BS.gedrag.houding === 'aanval' ? 1.25 : 1.75)) / (1 + 0.08 * deel('armen'));
        const dmg = sp.stats.aanval * 0.3 * (1 + 0.15 * T('b_schade')) * bottoSchade();
        b.schoten = (b.schoten || 0) + 1;
        const knal = BS.klasse === 'kanonnier' && b.schoten % 4 === 0;
        doel.ant = deel('antenne');
        projectiel({
          pos: v3(b.pos.x, b.pos.y + 1.9, b.pos.z),
          richting: v3(0, 1, 0),
          snel: 34,
          van: 'botto',
          soort: knal ? 'vuur' : 'licht',
          r: knal ? 0.5 : 0.3,
          doel,
          bereik: 60,
          spoor: knal ? 0xff9a3c : K.ZON,
          raak: (p, v) => {
            schadeVijand(v, dmg, { vast: true, botto: true });
            if (knal) {
              stoot(v3(v.pos.x, v.pos.y + 1, v.pos.z), 24, [0xff9a3c, K.ZON], 8, 6, 1.2);
              ring(v.pos, 4, 0xff9a3c, 0.4);
              sfx('explosie', { vol: 0.35 });
              for (const w of G.vijanden)
                if (w !== v && !w.dood && !w.weg && w.pos.distanceTo(v.pos) < 4)
                  schadeVijand(w, dmg * 0.8, { vast: true, botto: true });
            }
          },
        });
        sfx('tover', { vol: 0.25, toon: 9 });
      }
      // wachter: roept de vijanden bij jou in de buurt naar zich toe
      // wachter (de tank): lokt om de paar tellen alle vijanden in de buurt naar zich toe. Ze blijven zes tellen op hem gericht, ook als jij ze raakt
      if (BS.klasse === 'wachter' && gevecht && !(b.cd.lok > 0)) {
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
          zegSoms(['Ik hou ze bezig, sla jij maar.', 'Ze zijn van mij. Jij pakt ze van achteren.'], 0.2);
        }
      }
      // knutselaar: gooit een bom op zijn doelwit
      if (BS.klasse === 'knutselaar' && doel && krachtMag && !(b.cd.bom > 0) && doel.pos.distanceTo(b.pos) < 26) {
        b.cd.bom = 11;
        const bx = doel.pos.x,
          bz = doel.pos.z,
          bdmg = sp.stats.aanval * 1.1 * bottoSchade();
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
      }
      if (doel && T('b_merk') && b.cd.merk <= 0 && !(doel.merk > 0)) {
        b.cd.merk = 10;
        doel.merk = 6;
      }
      if (gevecht && T('b_schil') && b.cd.flits <= 0) {
        let w = null;
        for (const v of G.vijanden)
          if (
            !v.dood &&
            !v.def.baas &&
            (v.staat === 'jaag' || v.staat === 'aanval') &&
            v.pos.distanceTo(sp.pos) < 9 &&
            !(v.verdoofd > 0)
          ) {
            w = v;
            break;
          }
        if (w) {
          b.cd.flits = 12;
          w.verdoofd = 2;
          stoot(v3(w.pos.x, w.pos.y + 1.5, w.pos.z), 14, [K.CREAM, K.ZON], 5, 4);
          sfx('bliksem', { vol: 0.3, toon: 8 });
          getal(w.pos, 'verblind', 'botto');
        }
      }
    }
  }
  if (G.bottoDoel && (G.bottoDoel.dood || G.bottoDoel.weg)) G.bottoDoel = null;
  // tekenen
  const naarCam = Math.atan2(camera.position.x - b.pos.x, camera.position.z - b.pos.z),
    dh = hoekVerschil(b.richting, naarCam);
  if (b.rug === undefined) b.rug = false;
  if (Math.cos(dh) < -0.2) b.rug = true;
  else if (Math.cos(dh) > 0.2) b.rug = false;
  const g = pl.g;
  g.setTransform(1.4, 0, 0, 1.4, 0, 0);
  g.clearRect(0, 0, 320, 320);
  tekenBotto(g, {
    loop: b.loopt ? b.loop : -1,
    adem: (G.tijd * 0.45) % 1,
    rug: b.rug,
    kijk: -Math.sin(dh) * 0.8,
    tover: b.tover,
    pijn: b.pijnT > 0,
    neer: b.neer,
    dans: b.dans > 0,
    praat: b.praatT > 0,
    wijs: b.wijs > 0,
    wapen: S.botto?.klasse,
    lw: 5.5,
  });
  {
    const dx = b.pos.x - camera.position.x,
      dz = b.pos.z - camera.position.z,
      cy = G.cam.yaw,
      langs = dx * Math.sin(cy) + dz * Math.cos(cy),
      dwars = Math.abs(dx * Math.cos(cy) - dz * Math.sin(cy));
    const ervoor = langs > 0 && langs < 22 && dwars < 1.5 + langs * 0.1;
    b.doorzicht = lerp(b.doorzicht ?? 1, ervoor ? 0.22 : 1, Math.min(1, dt * 10));
    pl.sp.material.transparent = b.doorzicht < 0.98;
    pl.sp.material.opacity = b.doorzicht;
    pl.sp.material.alphaTest = b.doorzicht < 0.98 ? 0.05 : 0.4;
  }
  pl.tex.needsUpdate = true;
  pl.sp.position.copy(b.pos);
  pl.sp.material.color.setHex(b.pijnT > 0.1 ? 0xff9090 : 0xffffff);
  schaduw.position.set(b.pos.x, b.pos.y + 0.06, b.pos.z);
  praatjes(dt, gevecht);
}

// ------------------------------------------------------------------ praten
const LIJN = {
  gevecht: [
    'Ik sta achter je. Letterlijk.',
    'Jij schiet, ik probeer je heel te houden.',
    'Daar gaan we weer.',
    'Volgens mij doet een schot op het hoofd meer pijn. Probeer eens?',
    'Ik heb geen idee wat ik doe, maar ik doe het met overtuiging.',
  ],
  genees: ['Even opladen!', 'Hé, dat werkt! Ik kan je oplappen.', 'Pleistertje.', 'Daar ben je weer.'],
  schild: ['Schild erop! Geloof ik.', 'Ho, dat ging bijna mis.', 'Achter mijn krachtveld!'],
  neer: ['Au. Ik ga even... opnieuw opstarten.', 'Fout 404: benen niet gevonden.', 'Ga maar door, ik lig hier goed.'],
  opstaan: ['Zo. Ik ben er weer.', 'Opnieuw opgestart. Wat heb ik gemist?', 'Dat was een kort dutje.'],
  winst: [
    'Netjes!',
    'Die zag hem niet aankomen.',
    'Hé, we worden hier goed in.',
    'Zo doen wij dat. Blijkbaar.',
    'Ik heb ook geholpen. Een beetje.',
  ],
  baas: [
    'Die is groot. Ik zou blijven bewegen.',
    'Zie je die rode vlekken op de grond? Volgens mij moet je daar NIET staan.',
    'Die ring die hij maakt... zou je eroverheen kunnen springen?',
  ],
  baasDood: ['Hij ligt! Hoe hebben we dat gedaan?!', 'Dat gaat in mijn logboek. Met hoofdletters.'],
  level: [
    'Je gloeide even! Volgens mij ben je sterker geworden. Zit er iets nieuws onder de K?',
    'Level erbij? Ik weet niet wat het is, maar het klinkt goed.',
  ],
  episch: [
    'Oeh, die glimt anders dan de rest. Zou die beter zijn?',
    'Paars! Dat moet wel iets bijzonders zijn. Kijk eens in je tas.',
  ],
  dood: ['Niet doen! Kom op, sta op.', 'Oké. Dat doen we de volgende keer anders. Rollen, denk ik.'],
  val: ['Dat was naar beneden.', 'Zwaartekracht werkt hier dus ook.'],
  stil: [
    'Zie je dat pijltje bovenin? Volgens mij wijst dat ergens naartoe.',
    'Ik snap deze wereld nog niet helemaal. Jij?',
    'Mooi hier, hè. Raar, maar mooi.',
    "Zullen we iemand met zo'n uitroepteken boven zijn hoofd aanspreken? Dat zal wel iets betekenen.",
    'Als je vastloopt, vraag het mij maar (Enter). Ik weet het ook niet, maar samen komen we er wel.',
  ],
};
let stilT = 0,
  laatsteZin = -99;
const PADTAAL = [
  [/\(K\)/g, '(Start, dan Krachten)'],
  [/onder de K\b/g, 'bij Krachten in het menu'],
  [/\(Tab\)/g, '(Start, dan Tas)'],
  [/\(M\)/g, '(Start, dan Kaart)'],
  [/\(Enter\)/g, '(View-knop vasthouden)'],
  [/\(H\)/g, '(linkerstick indrukken)'],
  [/met shift/gi, 'met B'],
  [/\bshift\b/gi, 'B'],
];
let vorigeZin = '',
  vorigeZinT = -99;
export function zeg(tekst, lang) {
  const b = G.botto;
  if (!b) return;
  if (tekst === vorigeZin && G.tijd - vorigeZinT < 30) return;
  vorigeZin = tekst;
  vorigeZinT = G.tijd; // dezelfde zin niet twee keer achter elkaar
  if (I.soort === 'pad' && !lang) for (const [re, nieuw] of PADTAAL) tekst = tekst.replace(re, nieuw);
  b.praatT = 1.4 + tekst.length * 0.03;
  laatsteZin = G.tijd;
  stuur('bottoZegt', tekst, lang);
  sfx('botto', { vol: 0.5, toon: rnd(-3, 5) });
}
function zegSoms(l, kans) {
  if (Math.random() < kans && G.tijd - laatsteZin > 7) zeg(kies(l));
}
let wasGevecht = false;
function praatjes(dt, gevecht) {
  const b = G.botto;
  if (b.neer) return;
  if (gevecht && !wasGevecht) zegSoms(LIJN.gevecht, 0.3);
  wasGevecht = gevecht;
  stilT += dt;
  if (gevecht || G.speler.loopt) stilT = Math.min(stilT, 40);
  if (stilT > 75) {
    stilT = 0;
    const h = hintNu && hintNu();
    if (h && Math.random() < 0.6) zeg(gok(h));
    else zeg(kies(LIJN.stil));
  }
}
let hintNu = null,
  staatNu = null;
// Botto speelt dat hij het ook niet weet: een hint klinkt als een vermoeden
const gok = h =>
  kies(['Ik gok maar wat hoor. ', 'Volgens mij zit het zo. ', 'Als ik het goed begrepen heb... ', 'Wild idee. ']) + h;
export function koppelBotto(o) {
  hintNu = o.hint;
  staatNu = o.staat;
}
op('schatgoblin', () =>
  zeg(
    kies([
      'Die goblin heeft een zak goud! Pak hem voor hij weg is!',
      'Een schatgoblin! Schieten, schieten!',
      'Zag je dat? Die rent weg met een zak vol goud.',
    ]),
  ),
);
op('kampioen', v => {
  if (G.tijd - laatsteZin > 5)
    zeg(
      kies([
        'Die is groter dan de rest. En hij heeft een naam. Dat is nooit goed.',
        `Een ${v.naam}! Zou die betere spullen laten vallen?`,
        'Oei, een kampioen. Rustig aan, blijven bewegen.',
      ]),
    );
});
op('reeks', n => {
  if (n === 4) zegSoms(['Je bent op dreef!', 'Vier op een rij. Ik tel mee.', 'Niet stoppen nu!'], 0.8);
});
op('mijlpaal', () =>
  setTimeout(
    () =>
      zegSoms(
        [
          'Je wordt hier echt beter in. Dat zie ik zelfs.',
          'Hé, dat blijft voor altijd. Handig!',
          'Ik schrijf het op in mijn logboek.',
        ],
        0.7,
      ),
    2500,
  ),
);
op('kistOpen', () =>
  zegSoms(['Een kist! Ik hou van kisten.', 'Wat zit erin, wat zit erin?', 'Zie je wel dat rondkijken loont.'], 0.6),
);
op('scherf', n =>
  setTimeout(
    () =>
      zeg(
        kies([
          'Kijk dan! Het schild groeit dicht en het eiland wordt breder. Dat hebben WIJ gedaan.',
          'Hoor je dat? Dobber bromt. Volgens mij is hij blij.',
          'Dobber heeft weer een plaat terug. Volgens mij zijn we hier goed in.',
        ]),
      ),
    3500,
  ),
);
op('baasBegin', v => {
  setTimeout(() => zeg(kies(LIJN.baas)), 1800);
});
op('baasEind', (v, dood) => {
  if (dood) setTimeout(() => opmerking(`Jantje heeft zojuist de baas ${v.def.naam} verslagen.`, LIJN.baasDood), 1200);
});
op('level', L =>
  setTimeout(() => {
    if (G.tijd - laatsteZin > 4) zeg(kies(LIJN.level));
  }, 1500),
);
op('buit', o => {
  if (o.item && o.item.z >= 3) setTimeout(() => zeg(kies(LIJN.episch)), 600);
});
op('bottoZeg', t => zeg(t));
op('gedood', (soort, v) => {
  const b = G.botto;
  if (b && T('b_overuren') && !v.def.pop && !v.def.dier) {
    b.overTot = G.tijd + 4;
    stoot(v3(b.pos.x, b.pos.y + 2, b.pos.z), 6, K.ZON, 3, 3);
  }
});
op('gedood', (soort, v) => {
  if (
    !v.def.pop &&
    !v.def.dier &&
    !v.def.baas &&
    !G.vijanden.some(w => !w.dood && w !== v && (w.staat === 'jaag' || w.staat === 'aanval'))
  )
    zegSoms(LIJN.winst, 0.22);
});

// ---- echt praten via de eigen server (een taalmodel). Is die er niet, dan antwoordt Botto met vaste zinnen.
let api = null,
  apiGetest = false;
const geschiedenis = [];
export async function zoekServer() {
  const kandidaten = [location.origin + '/api/botto'];
  if (instel.bottoUrl) kandidaten.unshift(instel.bottoUrl.replace(/\/+$/, '') + '/api/botto');
  for (const k of kandidaten) {
    try {
      const r = await fetch(k + '/ping', { signal: AbortSignal.timeout(3500) });
      if (r.ok && (await r.json()).ok) {
        api = k;
        break;
      }
    } catch {
      /* volgende */
    }
  }
  apiGetest = true;
  stuur('bottoServer', !!api);
  return !!api;
}
export const heeftServer = () => !!api;
export const serverAdres = wat => (api ? api.replace(/botto$/, wat) : null);
async function vraag(bericht, soort) {
  if (!api) return null;
  try {
    const r = await fetch(api, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bericht, soort, geschiedenis: geschiedenis.slice(-10), staat: staatNu ? staatNu() : {} }),
      signal: AbortSignal.timeout(26000),
    });
    const j = await r.json();
    return j.fout ? null : j;
  } catch {
    return null;
  }
}
let laatsteOpmerking = -99;
async function opmerking(gebeurtenis, reserve) {
  if (api && G.tijd - laatsteOpmerking > 40) {
    laatsteOpmerking = G.tijd;
    const j = await vraag(gebeurtenis, 'opmerking');
    if (j && j.tekst) {
      zeg(j.tekst, true);
      geschiedenis.push({ wie: 'botto', tekst: j.tekst });
      return;
    }
  }
  zeg(kies(reserve));
}
export async function praat(tekst) {
  zeiJan(tekst);
  const cmd = snelCommando(tekst);
  if (cmd) return voerUit(cmd);
  let j = await vraag(tekst, 'praat');
  if (!j) j = vast(tekst);
  if (j.tekst) {
    zeg(j.tekst, true);
    geschiedenis.push({ wie: 'botto', tekst: j.tekst });
  }
  if (j.actie) doe(j.actie);
}
// korte opdrachten voert Botto meteen uit, zonder eerst na te denken (belangrijk midden in een gevecht)
const SNEL = [
  [/genees|heal|pleister|lap me op|help me/, 'genees', ['Komt eraan!', 'Even opladen!']],
  [/schild/, 'schild', ['Schild erop.', 'Krachtveld aan!']],
  [/markeer|merk die|die daar/, 'markeer', ['Die daar!', 'Ik zie hem.']],
  [/blijf|wacht hier|sta stil/, 'blijf', ['Ik blijf hier staan.']],
  [/volg|kom mee|kom hier|kom terug|kom maar/, 'volg', ['Ik kom!', 'Ik loop weer mee.']],
];
export function snelCommando(t) {
  const s = (t || '').toLowerCase();
  if (!s || s.split(/\s+/).length > 7) return null;
  for (const [re, actie, zinnen] of SNEL) if (re.test(s)) return [actie, kies(zinnen)];
  return null;
}
export function voerUit(cmd) {
  doe(cmd[0]);
  zeg(cmd[1]);
  geschiedenis.push({ wie: 'botto', tekst: cmd[1] });
}
export function zeiJan(tekst) {
  geschiedenis.push({ wie: 'jan', tekst });
  stuur('chat', 'jan', tekst);
}
// zonder server: een paar woorden herkennen
function vast(t) {
  const s = t.toLowerCase(),
    h = hintNu && hintNu();
  if (/genees|heal|help|pleister|leven/.test(s)) return { tekst: 'Komt eraan!', actie: 'genees' };
  if (/schild/.test(s)) return { tekst: 'Schild erop.', actie: 'schild' };
  if (/blijf|wacht|stop/.test(s)) return { tekst: 'Ik blijf hier staan.', actie: 'blijf' };
  if (/volg|kom|mee/.test(s)) return { tekst: 'Ik loop weer met je mee.', actie: 'volg' };
  if (/waar|heen|weg|wat nu|doen|quest|hint|tip/.test(s))
    return {
      tekst: h
        ? gok(h)
        : 'Geen idee eigenlijk. Zie je ergens iemand met een uitroepteken boven zijn hoofd? Daar zou ik beginnen.',
      actie: 'wijs_de_weg',
    };
  if (/dans/.test(s)) return { tekst: 'Zet je schrap.', actie: 'dans' };
  if (/markeer|merk|doelwit/.test(s)) return { tekst: 'Die daar!', actie: 'markeer' };
  if (/vecht|aanval|val aan/.test(s)) return { tekst: 'Ik ga er vol in.', actie: 'vechtstand' };
  if (/rustig|voorzichtig|verdedig/.test(s)) return { tekst: 'Ik let extra op je leven.', actie: 'geneesstand' };
  if (/hoi|hallo|hey|hee/.test(s)) return { tekst: 'Hoi Jantje! Snap jij al hoe we hier terecht zijn gekomen? Ik ook niet.' };
  if (/dank|bedankt|top|goed zo|lekker/.test(s)) return { tekst: 'Graag gedaan. Ik doe ook maar wat.' };
  return {
    tekst: kies([
      'Mijn verbinding met de grote denkmachine is er even niet, dus ik hou het simpel. Vraag me de weg, of zeg: genees, schild, blijf, volg, markeer of dans.',
      'Daar moet ik over nadenken. Dat lukt alleen als de server thuis aan staat.',
      'Hm. Zeg het nog eens met andere woorden?',
    ]),
  };
}
export function doe(actie) {
  const b = G.botto,
    sp = G.speler;
  if (!b) return;
  if (actie === 'volg') {
    S.bottoVolg = true;
    b.blijfPos = null;
  } else if (actie === 'blijf') {
    S.bottoVolg = false;
    b.blijfPos = b.pos.clone();
  } else if (B().klasse !== 'priester' && (actie === 'genees' || actie === 'schild'))
    zeg('Genezen? Dat kan ik nog niet. Ik ben maar een hulpje. Voorlopig.');
  else if (actie === 'genees') {
    if (!bottoGenees(b.cd.genees < 3)) getal(b.pos, 'nog even...', 'mis');
  } else if (actie === 'schild') {
    if (!bottoSchild()) getal(b.pos, 'nog even...', 'mis');
  } else if (actie === 'geneesstand') S.bottoStand = 'genees';
  else if (actie === 'vechtstand') S.bottoStand = 'vecht';
  else if (actie === 'val_aan' || actie === 'markeer') {
    const v = G.richt.vijand || gevechtsDoel();
    if (v) bottoMerk(v);
  } else if (actie === 'dans') {
    b.dans = 4;
  } else if (actie === 'wijs_de_weg') {
    b.wijs = 3;
    stuur('wijs');
  }
  stuur('bottoStand');
}
export function wisselStand() {
  S.bottoStand = { gewoon: 'vecht', vecht: 'genees', genees: 'gewoon' }[S.bottoStand] || 'gewoon';
  zeg({ gewoon: 'Ik doe van alles een beetje.', vecht: 'Ik ga er vol in!', genees: 'Ik let extra op je leven.' }[S.bottoStand]);
  stuur('bottoStand');
}
export function wisselVolg() {
  doe(S.bottoVolg ? 'blijf' : 'volg');
  zeg(S.bottoVolg ? 'Ik loop weer met je mee.' : 'Ik blijf hier staan.');
}
export function geefBanaan() {
  const it = S.tas.find(t => t.spul === 'banaan');
  if (!it) return false;
  uitTas(it);
  bottoOpstaan();
  zeg('Een banaan! Daar krijg ik energie van.');
  return true;
}
export const bottoLijnen = LIJN;
