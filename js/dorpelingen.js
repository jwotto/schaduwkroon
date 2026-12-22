// Dorpelingen: wie er in Bottopia woont, hoe ze eruitzien en wat ze zeggen. Plus wat Botto over de stand van het spel moet weten.
import { BEWONERS, woontHier } from './inhoud/bewoners.js';
import { vlotPlek } from './schildpad.js';
import { scene, maakPlaatje } from './render.js';
import { rnd, kies, stuur, op, hoekVerschil } from './basis.js';
import { hoogte } from './wereld/land.js';
import { rondToe } from './wereld/botsing.js';
import { P } from './plekken.js';
import { G, S, bottoRol, boomVan, T } from './staat.js';
import { KLASSEN } from './inhoud/klassen/index.js';
import { tekenMens, ZOOL } from './poppetjes/mens.js';
import { kerkers } from './oefenkamer.js';
import { v3 } from './spel/effecten.js';
import { sfx } from './geluid.js';
import { I, ACTIES, knopNaam } from './invoer.js';

// ------------------------------------------------------------------ dorpelingen

// ------------------------------------------------------------------ praten met dorpelingen
export function praatMet(n) {
  // elke dorpeling zijn eigen stemmetje: klank en toonhoogte volgen uit de naam
  const stemNr = [...n.id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) | 0, 7) >>> 0;
  sfx('babbel' + 'ABCD'[stemNr % 4], { toon: ((stemNr >> 3) % 11) - 5, vol: 0.9 });
  const def = n.def,
    dicht = t => ({ t, f: () => {} });
  if (def.uitleg) return stuur('dialoog', { n, tekst: def.uitleg.tekst, opties: [dicht(def.uitleg.knop)] });
  const opties = (def.gesprek || []).filter(o => !o.als || o.als()).map(o => ({ t: o.t, f: () => stuur(o.stuur, o.met) }));
  if (def.handel) opties.push({ t: 'Winkel', f: () => stuur('winkel', n) });
  if (opties.length) opties[0].hoofd = true;
  opties.push(dicht('Tot ziens'));
  stuur('dialoog', { n, tekst: kies(def.praat), opties });
}

// ------------------------------------------------------------------ dorpelingen in de wereld
// marge om het poppetje heen (links en rechts, boven, onder), zodat een hoge hoed, een vlag of een hooivork nooit wordt afgeknipt
const MX = 90,
  MT = 130,
  MO = 24,
  PW = 256 + 2 * MX,
  PH = 320 + MT + MO;
export const NPC_MARGE = { MX, MT, MO };
const NPC_GROOT = 1; // dorpelingen zijn even groot als jij (met eigen lengte per persoon)
// waar iemand staat: op een vaste plek, of op een vlot dat met het eiland meeschuift
const plekVan = def => {
  if (!def.vlot && !def.plek)
    console.error('Bewoner ' + def.naam + ' heeft geen plek in js/inhoud/bewoners.js en staat nu op het plein');
  if (!def.vlot) return { x: (def.plek || P.dorp)[0], z: (def.plek || P.dorp)[1], y: hoogte(...(def.plek || P.dorp)) };
  const v = vlotPlek(def.vlot);
  return { x: v.x - 5, z: v.z - v.d / 2 + 2.5, y: v.y };
};
op('eilandGroeit', () => {
  for (const n of G.npcs)
    if (n.def.vlot) {
      const { x, y, z } = plekVan(n.def);
      n.x = x;
      n.z = z;
      n.pos.set(x, y, z);
      n.pl.sp.position.copy(n.pos);
    }
});
export function maakNpcs() {
  for (const [id, def] of Object.entries(BEWONERS)) {
    const look = def.look,
      pl = maakPlaatje(PW, PH, (2.32 * (look.lang || 1) * NPC_GROOT * PW) / 256, (2.9 * NPC_GROOT * PH) / 320, ZOOL + MT);
    const { x, z, y } = plekVan(def),
      n = { id, def, look, pl, x, z, pos: v3(x, y, z), tekenT: rnd(0.2), richting: 0 };
    pl.sp.position.copy(n.pos);
    scene.add(pl.sp);
    G.npcs.push(n);
    if (!def.vrij) rondToe(x, z, 0.55, n.pos.y + 2.2);
  }
}
export function werkNpcs(dt) {
  const sp = G.speler;
  let budget = 2;
  for (const n of G.npcs) {
    const d = Math.hypot(n.x - sp.pos.x, n.z - sp.pos.z),
      zicht = d < 120 && woontHier(n.id) && !G.kerker;
    n.pl.sp.visible = zicht;
    n.zichtbaar = zicht;
    if (!zicht) continue;
    // opnieuw tekenen kost tijd: dichtbij vaak (hij ademt en kijkt je aan), verder weg zelden, en hooguit twee dorpelingen per beeldje
    n.tekenT -= dt;
    if ((d > 50 && n.getekend) || (n.tekenT > 0 && !n.vers) || (budget <= 0 && !n.vers)) continue;
    n.tekenT = d < 10 ? 0.14 : d < 22 ? 0.5 : 1.6;
    n.vers = false;
    n.getekend = true;
    budget--;
    // dichtbij wordt een dorpeling twee keer zo scherp getekend, zodat je geen blokjes ziet
    const scherp = d < 9 ? 2 : 1,
      cv = n.pl.cv;
    if (cv.width !== PW * scherp) {
      cv.width = PW * scherp;
      cv.height = PH * scherp;
      n.pl.tex.dispose();
    }
    const g = n.pl.g;
    g.setTransform(scherp, 0, 0, scherp, MX * scherp, MT * scherp);
    g.clearRect(-MX, -MT, PW, PH);
    const naarCam = Math.atan2(G.camPos.x - n.x, G.camPos.z - n.z),
      naarSp = Math.atan2(sp.pos.x - n.x, sp.pos.z - n.z);
    n.richting = d < 9 ? naarSp : n.richting;
    const dh = hoekVerschil(n.richting, naarCam);
    tekenMens(g, n.look, {
      loop: -1,
      adem: (G.tijd * 0.4 + n.x) % 1,
      rug: Math.cos(dh) < -0.2,
      kijk: -Math.sin(dh) * 0.8,
      praat: n.praat > G.tijd,
      juich: G.feest,
      lw: 6,
    });
    n.pl.tex.needsUpdate = true;
  }
}

// ------------------------------------------------------------------ wat Botto (de AI) over de stand van het spel moet weten
export const hint = () =>
  S.run
    ? 'We zitten op expeditie. Doel: ' + S.run.m.doel + '.'
    : 'Het missiebord in Bottopia heeft nieuwe expedities. Of we bouwen iets bij Jaimy.';
export function spelStaat() {
  const sp = G.speler,
    st = sp.stats;
  return {
    besturing: I.soort === 'pad' ? 'Xbox-controller' : I.soort === 'touch' ? 'aanraakscherm' : 'toetsenbord en muis',
    knoppen:
      ACTIES.map(([id, naam]) => [naam, knopNaam(id)])
        .filter(x => x[1])
        .map(x => `${x[0]}: ${x[1]}`)
        .join(', ') +
      (I.soort === 'pad' ? ', Start: pauze met tabbladen Tas Krachten Botto Kaart en de knoppen' : ', Esc: pauze'),
    speler: S.naam || 'Jantje Willie',
    plek: S.run
      ? 'op expeditie: ' + S.run.m.naam
      : G.kerker === 'oefen'
        ? 'de oefenkamer'
        : 'thuis in Bottopia, het eiland op de schildpad',
    klasse: KLASSEN[S.klasse].naam,
    level: S.level,
    leven: Math.round((sp.hp / st.maxLeven) * 100) + '%',
    goud: S.goud,
    schildplaten_terug: S.scherven + ' van 5',
    vaardigheidspunten_over: S.punten,
    geleerde_bewegingen: Object.keys(S.moves || {}),
    grondstoffen: S.voorraad,
    eten: S.eten,
    maaltijd_klaar: S.maaltijd || null,
    gebouwen: S.stad?.gebouwen,
    bewoners_terug: Object.keys(S.stad?.bewoners || {}).map(i => BEWONERS[i]?.naam),
    expedities_gedaan: S.expedities || 0,
    hoogste_gevaar_per_wereld: S.vrij,
    expeditie: S.run
      ? {
          doel: kerkers.expeditie?.doelTekst?.(),
          gevaar: S.run.m.gevaar,
          drankjes_over: S.run.drank,
          zegens: Object.keys(S.run.zegens),
          gevonden: S.run.buit,
        }
      : null,
    botto_zelf: S.botto
      ? {
          level: S.botto.lvl,
          rol: bottoRol()?.naam || 'hulpje (nog niets geleerd)',
          skills: boomVan('botto')
            .filter(t => T(t.id))
            .map(t => t.naam),
          band: S.botto.band?.lvl,
          gedrag: S.botto.gedrag,
          geheugenkaarten: S.botto.geheugen + ' van 12',
        }
      : null,
    vijanden_dichtbij: [
      ...new Set(G.vijanden.filter(v => !v.dood && !v.def.dier && v.pos.distanceTo(sp.pos) < 30).map(v => v.naam || v.def.naam)),
    ].slice(0, 6),
    in_gevecht: sp.gevecht > 0,
  };
}
