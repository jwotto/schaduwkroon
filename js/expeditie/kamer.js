// Eén kamer neerzetten: vloer en muren, de hulpjes waarmee een kamer zichzelf inricht (k.plat, k.blok, k.pot, ...), de deuren en wat er los bij komt.
import { inGroep } from './opkomst.js';
import { maakPoort } from '../wereld/hekbouw.js';
import { scene, vorm, prisma } from '../render.js';
import { platform, blok, losBlok } from '../wereld/bouwen.js';
import { bouw, bouwLos } from '../wereld/stukken.js';
import { bouwKerker } from '../wereld/plattegrond.js';
import { grond, vrijePlek, vanger } from '../wereld/botsing.js';
import { S } from '../staat.js';
import { TG, U, plattegrond, draaiKaart, schuineTegels, draai } from './tegels.js';
import { sfx } from '../geluid.js';
import { themaBouw } from './thema.js';
import { maakMaatje, maatjeSoort, laatVrij } from '../maatje.js';
import { zettersVoor } from '../inhoud/voorwerpen/index.js';
import { legRaper } from './rapen.js';
import { zetVrij } from './vrijleggen.js';
import { E, voegDing } from './stand.js';

// k: de kamer in aanbouw. Alles wat bouw(k) in inhoud/kamers mag gebruiken staat hierin
function maakKamer(c, { soort, def, fr, y: yIn }, nr, kristal) {
  const { w, h } = def,
    Y0 = yIn + (def.inY || 0),
    MH = (def.muurHoog || 7) - (def.inY || 0),
    q = fr.q,
    // elke kamer is een eiland met een hekje eromheen, behalve als hij zijn muren nodig heeft (muren: true). Verderop zijn er ook zonder hek
    eiland = def.muren ? null : { dicht: !zonderHek(c, def, nr) },
    half = new Map();
  if (eiland?.dicht)
    for (const [i, j, si, sj] of schuineTegels(def)) {
      const [x, z] = fr.m(U(i), U(j));
      half.set(Math.floor((x - fr.minX) / TG) + ',' + Math.floor((z - fr.minZ) / TG), draai(q, si, sj));
    }

  const { zetHek } = bouwKerker({
    x: fr.minX,
    z: fr.minZ,
    y: Y0,
    kaart: draaiKaart(plattegrond(def), q),
    kleuren: c.kl,
    lucht: c.kl.lucht,
    naam: c.m.naam,
    muurHoog: MH,
    eiland,
    half,
  });
  const schuin = new Set(schuineTegels(def).map(([i, j]) => i + ',' + j));
  const k = {
    nr,
    kl: c.kl,
    soort: def.soort,
    type: soort,
    def,
    fr,
    q,
    y: Y0,
    w,
    h,
    vijanden: [],
    wacht: [],
    actief: false,
    schoon: !def.slot,
    deuren: [],
    wilKristal: kristal, // hier moet nog een kristal komen te liggen
    c,
    eiland,
    zetHek,
    opRand: [], // blokken die op de vloer staan (geen lage richels): ligt er een tegen de rand, dan staat het hek erbovenop
    muurHoog: eiland ? Math.min(MH, 4.6) : MH, // hoe hoog zuilen zijn: op een eiland zijn het ruïnes waar je overheen kijkt
    minX: fr.minX,
    maxX: fr.maxX,
    minZ: fr.minZ,
    maxZ: fr.maxZ,
    // van de maten van de kamer naar de wereld: m(u, w) in meters, p(i, j) het midden van een tegel
    m: fr.m,
    p: (i, j) => fr.m(U(i), U(j)),
    // sta je (met je hele lijf) in deze kamer? De deurtegels horen er niet bij
    binnen(x, z, marge = 1.25 * TG) {
      return x > fr.minX + marge && x < fr.maxX - marge && z > fr.minZ + marge && z < fr.maxZ - marge;
    },
    vloer: (i, j) => !schuin.has(Math.round(i) + ',' + Math.round(j)),
    // een blok van tegel tot tegel, bovenkant op hoogte hh
    plat(i, j, hh, bi = 1, bj = 1, o = {}) {
      return k.blok(U(i), U(j), hh, bi * TG * (o.dun ? 0.6 : 1), bj * TG * (o.dun ? 0.6 : 1), o.kleur || c.kl.plat, {
        h: o.dun ? 0.7 : hh,
        punt: !!o.dun,
        rand: o.rand,
      });
    },
    // een platform op (u, w) meter, bovenkant op hh, lu lang (in de looprichting) en lw breed. Beweegt het (los), dan verplaatst zetLok het in de maten van de kamer
    blok(u, ww, hh, lu, lw, kleur, o = {}) {
      if (!o.muur && o.stijl === undefined && (kleur === c.kl.plat || kleur === c.kl.beweeg))
        o = { ...o, stijl: c.kl.platstijl || 'tegel' }; // elk thema zijn eigen platforms
      const [x, z] = fr.m(u, ww),
        b = platform(x, Y0 + hh, z, q % 2 ? lw : lu, q % 2 ? lu : lw, kleur, o);
      if (!o.los && !o.muur && hh > 0.2 && hh - b.h < 0.1) k.opRand.push({ ...b, top: hh });
      if (o.los)
        b.zetLok = (du, dy, dw) => {
          const [dx, dz] = draai(q, du, dw);
          b.zetPos(b.x0 + dx, b.y0 + dy, b.z0 + dz);
        };
      return b;
    },
    // een trap van één tegel diep: drie treden omhoog in de looprichting (ri = 1) of ertegenin (ri = -1), bj tegels breed
    trap(i, j, ri, hh, bj = 1) {
      for (let s_ = 0; s_ < 3; s_++) {
        const t_ = (hh * (s_ + 1)) / 4;
        k.blok(i * TG + ((ri > 0 ? s_ + 0.5 : 2 - s_ + 0.5) * TG) / 3, U(j), t_, TG / 3, bj * TG, c.kl.rand, {
          h: t_,
          punt: false,
        });
      }
    },
    vijand(soort_, i, j, o = {}) {
      const [x, z] = k.p(i, j);
      k.wacht.push([soort_, x, z, o]);
    },
    // wat je opraapt ligt nooit in een blok of platform: zit er iets op die plek, dan komt het erbovenop te liggen. (u, w) in meters, hh boven de vloer
    raap(wat, u, ww, hh) {
      const [x, z] = fr.m(u, ww);
      k.raapW(wat, x, z, Y0 + hh);
    },
    raapW(wat, x, z, yy) {
      legRaper(wat, x, yy, z);
    }, // of de plek vrij is wordt nagekeken als de hele kamer staat (zetVrij)
    bonus(u, ww, hh) {
      if (k.wilKristal) {
        k.wilKristal = false;
        k.raap('kristal', u, ww, hh);
      } else
        k.raap(
          c.r() < 0.14 && (S.botto?.geheugen || 0) < 12 && !E.geheugen
            ? (E.geheugen = 'geheugen')
            : c.r() < 0.25
              ? 'schroef'
              : c.r() < 0.5
                ? 'goud'
                : 'stof',
          u,
          ww,
          hh,
        );
    },
    // een punt op de route voor de klimbot: tegel (i, j) op hoogte hh
    routeP(i, hh, j) {
      const [x, z] = k.p(i, j);
      (k.route ||= []).push([x, Y0 + hh, z]);
    },
    // vijand, raap en plat hierboven, en alles uit VOORWERPEN: k.pot(i, j), k.kist(i, j, ...)
    ...zettersVoor(() => k),
  };
  k.voor = draai(q, 1, 0);
  k.yaw = Math.atan2(k.voor[0], k.voor[1]); // de looprichting van de kamer in de wereld
  k.midden = k.p((w - 1) / 2, (h - 1) / 2);
  k.begin = k.p(def.rIn < 0 ? 4 : 2, def.rIn < 0 ? def.rOut : def.rIn); // het midden van de kamer, en waar je staat als je net binnen bent
  return k;
}
// eilanden zonder hek: pas als je het spel kent (gevaar 2), en alleen waar gevochten wordt. Zelf eraf vallen kost leven, een monster eraf duwen is winst
const zonderHek = (c, def, nr) => def.soort === 'gevecht' && c.gevaar >= 2 && nr > 1 && (c.m.zaad * 7 + nr * 13) % 10 < 3;
function schuineHoeken(k) {
  const { c, def, fr, q, y: Y0, muurHoog: MH, eiland } = k;
  if (eiland && !eiland.dicht) return;
  // afgeschuinde hoeken: een halve muur over de schuine lijn (te zien als één schuin vlak, te voelen als een trapje van smalle blokken)
  for (const [i, j, si, sj] of schuineTegels(def)) {
    const pt = (a, b) => fr.m((i + 0.5 + a * 0.5) * TG, (j + 0.5 + b * 0.5) * TG);
    if (!eiland)
      bouw(
        ...k.p(i, j),
        vorm([
          [
            prisma([pt(si, sj), pt(-si, sj), pt(si, -sj)], Y0 - 0.2, Y0 + MH),
            (t, mm, n) => (n.y > 0.5 ? c.kl.rand : c.kl.muur),
            1.5,
          ],
        ]),
      );
    for (let s_ = 0; s_ < 5; s_++) {
      const lang = ((5 - s_) / 5) * TG,
        [x, z] = fr.m((i + 0.5) * TG + si * (TG / 2 - lang / 2), (j + 0.5) * TG + sj * (TG / 2 - ((s_ + 0.5) * TG) / 5));
      blok(x, z, q % 2 ? TG / 5 : lang, q % 2 ? lang : TG / 5, Y0 - 1, Y0 + (eiland ? 14 : MH), {
        muur: true,
        hek: !!eiland,
      });
    }
  }
}
// soms staat er een kooi met een monster dat wil meevechten
function maatjeInKooi(k) {
  const { c, w, h, nr } = k,
    m = c.m;
  if (!(k.soort === 'gevecht' && !E.maatje && (nr * 5 + m.naam.length + m.gevaar) % 7 === 0)) return;
  const [cx, cz] = k.p((w - 1) / 2 - 1.2, (h - 1) / 2 + 1.2),
    p = vrijePlek(cx, cz, k.y, 1.3, 1.8, 7),
    soort = maatjeSoort(c.W.zwak, nr + m.naam.length);
  if (p && soort && Math.abs(grond(p[0], p[1], k.y + 1, 1.5).y - k.y) < 0.3) {
    const v = (E.maatje = maakMaatje(soort, p[0], p[1], m.lvl, { y: k.y + 1 }));
    const d = voegDing({
      x: p[0],
      z: p[1],
      y: k.y,
      plaatje: 'kooi',
      maat: 3.2,
      scherp: 2,
      tekst: 'Laat hem vrij',
      r: 3.2,
      als: () => !d.op,
      doe: () => {
        d.op = true;
        d.mesh.visible = false;
        sfx('ontgrendel');
        laatVrij(v);
      },
    });
  }
}
function deurenEnDrempel(k) {
  const { c, def, q, w, h, y: Y0 } = k;
  // deuren: dicht zolang er in een gevechtskamer nog iemand leeft. Elke deur weet welke kant de kamer in is
  const deurIn = def.rIn >= 0 ? [0, def.rIn, 1, 0] : null,
    deurUit =
      def.uit === 'rechts'
        ? [def.cOut, h - 1, 0, -1]
        : def.uit === 'links'
          ? [def.cOut, 0, 0, 1]
          : def.rOut >= 0
            ? [w - 1, def.rOut, -1, 0]
            : null;
  if (def.slot)
    for (const d of [deurIn, deurUit]) {
      if (!d) continue;
      const [x, z] = k.p(d[0], d[1]),
        b = losBlok(x, Y0 + (d === deurUit ? def.uitY || 0 : 0), z, TG, 6.5, TG, c.kl.rand, { muur: true, hek: true });
      [b.inX, b.inZ] = draai(q, d[2], d[3]);
      b.mesh.geometry.dispose();
      Object.assign(b.mesh, maakPoort(c.kl, TG, !!b.inZ)); // plat getekend
      // zonder hek kun je er anders zo omheen springen
      if (k.eiland && !k.eiland.dicht) {
        const as = b.inX ? 'Z' : 'X';
        b['min' + as] -= TG;
        b['max' + as] += TG;
      }
      b.zet(false);
      k.deuren.push(b);
    }
  // ligt de uitgang hoger, dan staat er een drempel in de deuropening
  if (def.uitY > 0 && deurUit) {
    const [x, z] = k.p(deurUit[0], deurUit[1]);
    k.opRand.push({ ...platform(x, Y0 + def.uitY, z, TG, TG, c.kl.vloer[0], { h: def.uitY + 1.2, punt: false }), top: def.uitY });
    k.drempel = [Math.floor((x - k.minX) / TG), Math.floor((z - k.minZ) / TG)];
  }
  if (deurUit) {
    const [x, z] = k.p(deurUit[0] - deurUit[2] * 1.5, deurUit[1] - deurUit[3] * 1.5);
    k.uitPunt = [x, Y0 + (def.uitY || 0), z];
  } // net voorbij de uitgang (voor de testbots)
}
// het hekje, als alles staat: het volgt de hoogte van wat er tegen de rand ligt
function hekErom(k) {
  if (!k.zetHek) return;
  const { hek, vast } = k.zetHek(k.opRand, k.drempel);
  k.hek = hek;
  if (vast) bouw(...k.midden, vast);
  if (!hek) return;
  scene.add(hek);
  vanger?.push(hek);
}
export function bouwKamer(c, deel, nr, kristal) {
  inGroep(() => zetKamer(c, deel, nr, kristal));
}
function zetKamer(c, deel, nr, kristal) {
  const k = maakKamer(c, deel, nr, kristal),
    { def, w } = k;
  schuineHoeken(k);
  const r0 = E.rapers.length,
    p0 = E.potten.length,
    d0 = E.dingen.length;
  def.bouw(k);
  themaBouw(E, k, c);
  maatjeInKooi(k);
  if (k.wilKristal) {
    k.wilKristal = false;
    k.raap('kristal', (w - 3 + 0.5) * TG, 1.5 * TG, 0.1);
  }
  zetVrij(k, E.rapers.slice(r0), E.potten.slice(p0), E.dingen.slice(d0));
  deurenEnDrempel(k);
  hekErom(k);
  bouwLos();
  E.kamers[nr] = k;
  return k;
}
