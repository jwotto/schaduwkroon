// Wat er tijdens een expeditie elk beeldje gebeurt: kamers wakker maken, deuren, golven, vallen en wat je opraapt.

import { kiesKamer } from './keuze.js';
import { toonTot, werkOpkomst } from './opkomst.js';
import { MONSTERS } from '../inhoud/monsters/index.js';
import { K, stuur, op } from '../basis.js';
import { G, S, som } from '../staat.js';
import { stoot, getal, v3 } from '../spel/effecten.js';
import { werkers } from '../dingen.js';
import { TG } from './tegels.js';
import { sfx } from '../geluid.js';
import { themaWerk } from './thema.js';
import { WERELDEN } from '../inhoud/werelden.js';
import { VOORWERPEN } from '../inhoud/voorwerpen/index.js';
import { DOELEN } from '../inhoud/doelen.js';
import { legRaper, werkRapers } from './rapen.js';
import { E, geefStof, roep, sluitVrij, meld } from './stand.js';
import { raakMonsters, werkPuin } from './puin.js';

export const onderDoel = []; // functies die een regel onder het doel zetten (de wens van Botto), of niets
export function doelTekst() {
  if (!E) return '';
  if (E.klaar) return 'Doel gehaald, zoek het portaal';
  return [DOELEN[E.m.doel].stand(), ...onderDoel.map(f => f())].filter(Boolean).join('\n');
}
op('spelerPijn', () => {
  if (E && E.kamers[E.kamerNu]) E.kamers[E.kamerNu].pijn = true;
  if (S.run) {
    if (S.run.reeks >= 5) stuur('melding', 'Reeks van ' + S.run.reeks + ' voorbij');
    S.run.reeks = 0;
  }
});
op('gedood', (soort, v) => {
  if (!E || v.kerkerVan !== 'expeditie') return;
  const m = E.m,
    W = WERELDEN[m.wereld],
    run = S.run;
  // de stijlmeter: elke vijand zonder zelf geraakt te worden telt op. Hoe langer de reeks, hoe meer buit
  if (!v.hulpje && !v.def.pop) {
    run.reeks = (run.reeks || 0) + 1;
    run.besteReeks = Math.max(run.besteReeks || 0, run.reeks);
    if (run.reeks % 5 === 0) {
      getal(v3(G.speler.pos.x, G.speler.pos.y + 2.6, G.speler.pos.z), 'REEKS ' + run.reeks + '!', 'krit');
      sfx('reeks', { toon: Math.min(12, run.reeks / 5) });
    }
  }
  const reeksF = 1 + Math.min(1, (run.reeks || 0) * 0.05);
  // af en toe een hartje: weinig, maar net genoeg om een krap gevecht spannend te houden
  if (!v.hulpje && Math.random() < (v.kampioen || v.def.elite ? 1 : 0.06))
    legRaper('hart', v.pos.x, v.pos.y - (v.def.vlieg || 0) + 0.1, v.pos.z);
  if (!v.hulpje && Math.random() < (v.def.baas ? 1 : v.def.elite ? 0.5 : v.kampioen ? 0.35 : 0.012)) stuur('runeGevonden', v.pos);
  if (v.kampioen) sfx('kampioen');
  if ((v.kampioen || v.def.elite) && Math.random() < 0.3) geefStof('kristal', 1, { x: v.pos.x, y: v.pos.y, z: v.pos.z });
  if (v.kampioen && !v.eind) {
    const g_ = Math.round(m.lvl * 14 * reeksF);
    S.goud += g_;
    run.goud += g_;
    getal(v3(v.pos.x, v.pos.y + 2, v.pos.z), '+' + g_ + ' goud', 'genees');
  }
  if (!v.hulpje && Math.random() / reeksF < (v.def.baas || v.def.elite ? 1 : 0.4))
    geefStof(
      Math.random() < 0.3 ? (Math.random() < 0.5 ? 'steen' : 'hout') : W.stof,
      v.def.baas ? 10 + m.gevaar * 3 : v.def.elite ? 4 : 1 + (Math.random() < 0.3 ? 1 : 0),
      { x: v.pos.x, y: v.pos.y, z: v.pos.z },
    );
  const doel = DOELEN[m.doel],
    eindK = E.kamers[E.kamers.length - 1];
  doel.gedood?.(soort, v);
  if (v.eind && !eindK.vijanden.some(w => w.eind && !w.dood && !w.weg)) doel.eindDood?.();
});

// een platformkamer krijgt ook een cijfer: S als je de overkant haalt zonder te vallen of geraakt te worden
function beoordeelOverkant(vorige, nr) {
  if (vorige && vorige.soort === 'platform' && nr > vorige.nr && !vorige.beoordeeld) {
    vorige.beoordeeld = true;
    const cijfer = vorige.pijn ? 'B' : 'S';
    S.run.cijfers = (S.run.cijfers || '') + cijfer;
    if (cijfer === 'S') {
      const bonus = Math.round(E.m.lvl * 8 * (1 + som('vondstgoud')));
      S.goud += bonus;
      S.run.goud += bonus;
      stuur('banier', 'OVERKANT: S', 'Niet gevallen en niet geraakt! +' + bonus + ' goud', 2.6);
      sfx('levelOp', { toon: 5, vol: 0.5 });
    }
  }
}
// een nieuwe kamer wordt wakker: vijanden verschijnen, de deuren gaan dicht
function maakWakker(k) {
  const t = G.tijd;
  k.actief = true;
  k.komt = [];
  k.t0 = t;
  // de helft komt meteen (na een korte waarschuwing op de grond), de rest als de eerste groep is uitgedund. Bazen en schutters op een verhoging staan er direct
  const lijst = k.wacht.splice(0),
    nu = lijst.filter(w => w[3].eind || w[3].meteen || MONSTERS[w[0]].baas),
    rest = lijst.filter(w => !nu.includes(w)),
    eerst = Math.ceil(rest.length * (rest.length > 3 ? 0.55 : 1));
  for (const w of nu) roep(k, ...w);
  rest.forEach((w, i) => {
    const laat = i >= eerst;
    k.komt.push({ w, t: laat ? -1 : G.tijd + 0.9 + i * 0.12, laat });
    if (!laat) meld(w[1], w[2], k.y);
  });
  if (k.def.slot && (k.vijanden.length || k.komt.length || k.open)) {
    for (const b of k.deuren) b.zet(true);
    sluitVrij(k, true);
    sfx('deur', { toon: -4 });
    stuur('melding', k.open ? 'Kies waar je heen gaat' : k.soort === 'eind' ? 'Geen weg terug' : 'Het hek valt dicht');
  }
  if (k.soort === 'eind') {
    const b = k.vijanden.find(v => v.def.baas);
    if (b) {
      G.baas = b;
      sfx('baasBrul');
    }
  }
  stuur('kamer', k);
}
// de vijanden van een wakkere kamer komen in twee golven
function werkGolf(k) {
  const t = G.tijd;
  const levend = k.vijanden.filter(v => !v.dood && !v.weg && !v.eind).length;
  const tweedeGolf = levend <= 2 && !k.komt.some(x => !x.laat) && k.vijanden.some(v => !v.eind); // de hele tweede groep komt tegelijk, zodra de eerste is uitgedund
  for (let i = k.komt.length - 1; i >= 0; i--) {
    const o = k.komt[i];
    if (o.laat && tweedeGolf) {
      o.laat = false;
      o.t = t + 1.0 + Math.random() * 0.4;
      meld(o.w[1], o.w[2], k.y);
      if (!k.golfGemeld) {
        k.golfGemeld = true;
        stuur('melding', 'Er komen er nog meer');
        sfx('golf');
      }
    } else if (!o.laat && t >= o.t) {
      roep(k, ...o.w);
      k.komt.splice(i, 1);
    }
  }
}
// alles verslagen: een cijfer met goud erbij, de deuren gaan open
function maakSchoon(k) {
  const t = G.tijd,
    sp = G.speler;
  k.schoon = true;
  stuur('kamerSchoon', k);
  if (k.soort === 'gevecht' && k.t0) {
    const duur = t - k.t0,
      cijfer = !k.pijn ? 'S' : duur < 22 + 3 * k.vijanden.length ? 'A' : 'B',
      bonus = Math.round(E.m.lvl * { S: 12, A: 5, B: 2 }[cijfer] * (1 + som('vondstgoud')));
    S.goud += bonus;
    S.run.goud += bonus;
    S.run.cijfers = (S.run.cijfers || '') + cijfer;
    stuur(
      'banier',
      'KAMER SCHOON: ' + cijfer,
      (cijfer === 'S' ? 'Niet één keer geraakt! ' : cijfer === 'A' ? 'Vlot gedaan. ' : 'Gehaald. ') + '+' + bonus + ' goud',
      2.6,
    );
    sfx('kamer' + cijfer);
    if (cijfer === 'S') stoot(v3(sp.pos.x, sp.pos.y + 1, sp.pos.z), 30, [K.ZON, K.CREAM, K.BUBBLEGUM], 7, 9);
  }
  for (const b of k.deuren) {
    b.zet(false);
    stoot(v3(b.mesh.position.x, b.mesh.position.y + 2, b.mesh.position.z), 12, K.CREAM, 4, 4);
  }
  if (k.deuren.length) {
    sfx('deur');
    stuur('melding', E.kamers[k.nr + 1]?.groep ? 'Er komt een nieuw eiland omhoog' : 'De weg is vrij');
  }
  if (
    k.soort === 'gevecht' &&
    !E.c.regel('geenZegens') &&
    E.kamers.filter(x => x.soort === 'gevecht' && x.schoon).length % 2 === 0
  )
    setTimeout(() => {
      if (E && !G.speler.dood) stuur('zegenKeuze');
    }, 900);
  if (k.soort === 'eind') DOELEN[E.m.doel].schoon?.(k);
  toonTot(k.nr);
}

// in welke kamer staat dit punt? -1 is nergens. De deurtegels horen er niet bij: je bent pas binnen als je met je hele lijf voorbij de deur bent,
// anders valt die om je heen dicht en zit je klem
const kamerVan = p => E.kamers.findIndex(k => k.binnen(p.x, p.z, k.soort === 'gang' ? TG * 0.4 : 1.25 * TG) && p.y > k.y - 3);
// ------------------------------------------------------------------ elke beeldje
werkers.push(dt => {
  if (!E || G.kerker !== 'expeditie') return;
  const sp = G.speler,
    t = G.tijd;
  // in welke kamer sta je? Een nieuwe kamer wordt wakker: vijanden verschijnen, de deuren gaan dicht tot ze verslagen zijn
  const nr = kamerVan(sp.pos);
  if (nr >= 0 && nr !== E.kamerNu) {
    beoordeelOverkant(E.kamers[E.kamerNu], nr);
    E.kamerNu = nr;
    kiesKamer(nr); // sta je er al zonder te kiezen (kan alleen in een test), dan komt de eerste
    const k = E.kamers[nr];
    if (!k.actief) maakWakker(k);
    toonTot(nr);
  }
  // wie met je meespeelt maakt ook kamers wakker
  for (const h of G.anderen) {
    const n = kamerVan(h.pos);
    if (n < 0) continue;
    kiesKamer(n);
    if (!E.kamers[n].actief) maakWakker(E.kamers[n]);
  }
  for (const k of E.kamers) if (k.actief && k.komt?.length) werkGolf(k);
  for (const k of E.kamers)
    if (
      k.actief &&
      !k.schoon &&
      !(k.komt && k.komt.length) &&
      !k.vijanden.some(v => !v.dood && !v.weg) &&
      (!k.open || k.open()) &&
      (k.soort !== 'eind' || !DOELEN[E.m.doel].magOpen || DOELEN[E.m.doel].magOpen())
    ) {
      maakSchoon(k);
    }
  for (const k of E.kamers) if (k.actief && !k.schoon && k.deuren.length && k.deuren[0].aan) sluitVrij(k);
  themaWerk(E, dt, t, { raakMonsters, roep });
  for (const [soort, o] of E.werkers) VOORWERPEN[soort].werk(o, dt, t);
  werkPuin(dt, t);
  werkRapers(t);
  werkOpkomst(t);
});

// talenten en sterren kunnen iets laten vallen
op('hart', pos => E && legRaper('hart', pos.x, pos.y + 0.1, pos.z));
op('goudregen', v => {
  if (!E) return;
  for (let i = 0; i < 6; i++) legRaper('goud', v.pos.x + Math.cos(i) * 1.4, v.pos.y + 0.1, v.pos.z + Math.sin(i) * 1.4);
  sfx('munt', { toon: 4 });
});
