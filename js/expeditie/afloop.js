// Het einde van een expeditie: beloning, records en opruimen.

import { DOELEN } from '../inhoud/doelen.js';
import { scene } from '../render.js';
import { klem, stuur } from '../basis.js';
import { ruimExpeditie } from '../wereld/botsing.js';
import { G, S, T, bewaar, krijgStof, krijgXp, geb, krijgItem } from '../staat.js';
import { maakItem, verrijk } from '../inhoud/uitrusting.js';
import { xpQuest } from '../inhoud/niveaus.js';
import { wisVijanden } from '../vijanden/maken.js';
import { zetSpeler, herreken } from '../spel/held.js';
import { wisGevaren } from '../spel/gevaar.js';
import { wisProjectielen } from '../spel/projectielen.js';
import { cameraNu } from '../spel/camera.js';
import { dingWeg } from '../dingen.js';
import { kerkers } from '../oefenkamer.js';
import { sfx } from '../geluid.js';
import { wisMaatjes } from '../maatje.js';
import { WERELDEN } from '../inhoud/werelden.js';
import { BAAS_GEVAAR, nodigVoor } from './missies.js';
import { E, zetE } from './stand.js';

// ------------------------------------------------------------------ afloop
// soort: 'klaar' (missie gehaald), 'terug' (zelf weggegaan: je houdt alles), 'neer' (de helft van wat je vond ben je kwijt)
export function eindeExpeditie(soort) {
  if (!E) return;
  const m = E.m,
    run = S.run,
    W = WERELDEN[m.wereld],
    uit = {
      soort,
      m,
      wens: run.wens,
      cijfers: run.cijfers || '',
      reeks: run.besteReeks || 0,
      buit: { ...run.buit },
      goud: run.goud,
      kwijt: {},
      vrij: null,
      minuten: Math.max(1, Math.round((S.speeltijd - run.begon) / 60)),
    };
  if (soort === 'neer')
    for (const [n, a] of Object.entries(run.buit)) {
      const weg = Math.ceil(a / 2);
      S.voorraad[n] = Math.max(0, (S.voorraad[n] || 0) - weg);
      uit.kwijt[n] = weg;
      uit.buit[n] = a - weg;
    }
  if (soort === 'klaar') {
    S.vrij ||= { 0: 1 };
    {
      const g = Math.round(m.goud * (1 + 0.05 * geb('stadhuis') + 0.1 * T('a_goud') + (G.speler.stats.effecten.goudF || 0)));
      S.goud += g;
      uit.goud += g;
    }
    S.run = null;
    krijgStof(W.stof, m.stof);
    uit.buit[W.stof] = (uit.buit[W.stof] || 0) + m.stof;
    S.run = run;
    uit.item = verrijk(
      maakItem(
        ['wapen', 'borst', 'hoofd', 'schouders', 'benen', 'ring', 'handen', 'voeten'][Math.floor(Math.random() * 8)],
        m.lvl + 2,
        Math.min(4, 1 + Math.floor((m.gevaar + 1) / 2)),
        S.klasse,
      ),
      W.id,
      { setKans: 0.8 },
    );
    DOELEN[m.doel].beloon?.(m, uit);
    if (!krijgItem(uit.item)) uit.item = null;
    S.klaar = (S.klaar || 0) + 1;
    {
      const od = 1 + Math.floor(m.gevaar / 2);
      S.run = null;
      krijgStof('onderdeel', od);
      S.run = run;
      uit.buit.onderdeel = (uit.buit.onderdeel || 0) + od;
    } // onderdelen voor Botto als vaste beloning
    uit.sec = Math.round(S.speeltijd - run.begon);
    S.records ||= {};
    {
      const sl = m.dag ? 'dag_' + m.dag : m.wereld + '_' + m.gevaar + '_' + m.doel;
      if (!S.records[sl] || uit.sec < S.records[sl]) {
        uit.record = S.records[sl] ? 'Nieuw record! Was ' + tijd(S.records[sl]) : 'Eerste tijd op dit bord';
        S.records[sl] = uit.sec;
      } else uit.record = 'Jouw record: ' + tijd(S.records[sl]);
    }
    if (m.dag) S.dagKlaar = m.dag;
    if (!m.dag && m.gevaar >= (S.vrij[m.wereld] || 1)) {
      S.winst ||= {};
      const sl = m.wereld + '_' + m.gevaar,
        n = (S.winst[sl] = (S.winst[sl] || 0) + 1),
        nodig = nodigVoor(m.gevaar);
      if (n >= nodig) {
        S.vrij[m.wereld] = m.gevaar + 1;
        uit.vrij ||=
          `Gevaar ${m.gevaar + 1} in ${W.naam}` +
          (m.gevaar + 1 === BAAS_GEVAAR && !S.vlaggen['baasweg_' + m.wereld] ? '. De baas laat zich zien' : '');
      } else uit.bijna = `Nog ${nodig - n} keer gevaar ${m.gevaar} halen voor gevaar ${m.gevaar + 1}`;
    }
    uit.xp = Math.round(xpQuest(m.lvl) * (0.8 + 0.2 * Math.min(6, m.gevaar)) * klem(1 - 0.2 * (S.level - m.lvl - 1), 0.1, 1)); // wie ver boven het niveau van de missie zit leert er weinig van
  }
  S.missieZaad = (S.missieZaad || 1) + 1;
  S.run = null;
  S.expedities = (S.expedities || 0) + 1;
  const terug = E.terug;
  sluitExpeditie();
  const sp = G.speler;
  zetSpeler(terug.x, terug.z);
  G.botto.pos.set(terug.x + 1.5, sp.pos.y, terug.z + 1.5);
  herreken();
  sp.dood = false;
  sp.hp = sp.stats.maxLeven;
  sp.onkwetsbaar = 2;
  sp.vast = sp.gifT = 0;
  sp.gevecht = 0;
  if (G.botto.neer) {
    G.botto.neer = false;
    G.botto.hp = G.botto.maxHp;
  }
  G.cam.yaw = Math.PI;
  G.cam.pitch = 0.28;
  cameraNu();
  if (uit.xp) krijgXp(uit.xp);
  sfx(soort === 'klaar' ? 'levelOp' : 'teleport');
  stuur('kerkerUit', 'expeditie');
  stuur('expeditieEinde', uit);
  bewaar();
}
export const tijd = s_ => Math.floor(s_ / 60) + ':' + String(s_ % 60).padStart(2, '0');
export function sluitExpeditie() {
  if (!E) return;
  wisVijanden();
  wisMaatjes();
  wisGevaren();
  wisProjectielen();
  G.baas = null;
  G.vastDoel = null;
  if (G.botto) G.botto.postPos = null;
  for (const d of E.dingen) dingWeg(d);
  for (const r of E.rapers) scene.remove(r.mesh);
  G.speler.draagt = null;
  ruimExpeditie(E.meshes.filter(m => m.eigenGeo !== false));
  for (const m of E.meshes) if (m.eigenGeo === false) scene.remove(m);
  zetE(null);
  G.kerker = null;
  G.glad = false;
  delete kerkers.expeditie;
}
