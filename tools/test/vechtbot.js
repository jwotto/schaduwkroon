// Een testbot die een hele expeditie vecht (alle gevechtskamers en de eindkamer, platformstukken slaat hij over) en meet hoe zwaar het is.
// vaardig: 0 = ontwijkt nooit, 2 = ontwijkt de helft, 1 = ontwijkt alles wat hij ziet aankomen
window.vechtBot = async function (o) {
  const ex = await import('../../js/expeditie/index.js'),
    s = __spel,
    G = s.G,
    I = s.I,
    uit = { ...o, kamers: [] };
  const { wereld = 0, gevaar = 1, level = 1, klasse = 'avonturier', zeldzaam = 0, vaardig = 2, doel = null } = o;
  document.getElementById('schermen').innerHTML = '';
  G.pauze = false;
  s.S.klasse = klasse;
  s.level(level);
  s.uitrusten(zeldzaam);
  // skills: true deelt zoveel punten uit als je op dit level hebt (tak voor tak), een lijst bomen die helemaal vol zijn, of { skill: 1 of 2 }
  const st = await import('../../js/staat.js');
  s.S.talenten = {};
  s.S.sterren = {};
  if (Array.isArray(o.skills)) for (const boom of o.skills) for (const t of st.boomVan(boom)) s.S.talenten[t.id] = 2;
  else if (o.skills && typeof o.skills === 'object') Object.assign(s.S.talenten, o.skills);
  else if (o.skills) {
    s.S.botto = { ...s.S.botto, lvl: level, punten: level };
    s.S.punten = level;
    for (const boom of s.G.makker ? [klasse, 'botto'] : [klasse]) {
      const tak0 = (o.zaad || 0) % 3;
      for (let i = 0; i < 30; i++) {
        const kan = st
          .boomVan(boom)
          .filter(st.kanTalent)
          .sort((a, b) => ((a.tak - tak0 + 3) % 3) - ((b.tak - tak0 + 3) % 3) || st.T(a.id) - st.T(b.id));
        if (!kan.length) break;
        st.kiesTalent(kan[0]);
      }
    }
  }
  s.uitrusten(zeldzaam);
  s.S.moves = { dubbel: 1, muur: 1, sprint: 1, stamp: 1 };
  s.S.vrij = {};
  for (let w = 0; w <= wereld; w++) s.S.vrij[w] = w === wereld ? gevaar : 5;
  for (let w = 0; w < 5; w++) {
    s.S.vlaggen['baasweg_' + w] = doel !== 'baas' && doel !== 'handlanger';
    s.S.vlaggen['handlanger_' + w] = doel !== 'handlanger';
  }
  s.S.scherven = doel === 'slot' ? 5 : 0;
  s.S.vlaggen.einde = false;
  let m = null;
  for (let z = 1; z < 60 && !m; z++) {
    s.S.missieZaad = z + (o.zaad || 0);
    const k = ex.maakMissies()[0];
    if (k.wereld === wereld && (!doel || k.doel === doel) && !k.eigen) m = k;
  }
  if (!m) return { ...o, fout: 'geen missie gevonden' };
  ex.startExpeditie(m);
  const E = ex.expeditie(),
    sp = G.speler;
  sp.onkwetsbaar = 0;
  I.soort = 'pad';
  const dt = 1 / 30,
    melee = klasse === 'avonturier' || klasse === 'krijger';
  uit.missie = `w${wereld} g${gevaar} L${m.lvl} ${m.doel}`;
  uit.leven = sp.stats.maxLeven;
  uit.aanval = sp.stats.aanval;
  let drank = 0,
    rollen = 0;
  for (const k of E.kamers.filter(k => k.soort === 'gevecht' || k.soort === 'eind' || k.soort === 'rust')) {
    if (k.soort === 'rust') {
      sp.hp = Math.min(sp.stats.maxLeven, sp.hp + sp.stats.maxLeven * 0.6);
      s.S.run.drank = Math.max(s.S.run.drank, 2);
      uit.kamers.push('kampvuur');
      continue;
    } // bij het kampvuur rust hij uit, zoals een speler zou doen
    for (const h in I.houd) I.houd[h] = false;
    s.naar(k.begin[0], k.begin[1], k.y + 0.2);
    s.sim(0.4, dt);
    const hp0 = sp.hp;
    let t = 0;
    while (
      t < (doel === 'slot' ? 240 : 100) &&
      !sp.dood &&
      !(k.schoon && !G.vijanden.some(v => !v.dood && !v.weg) && !(k.soort === 'eind' && m.doel === 'sleutel' && !E.klaar))
    ) {
      const lev = G.vijanden
          .filter(v => !v.dood && !v.weg && !v.def.pop)
          .sort((a, b) => a.pos.distanceTo(sp.pos) - b.pos.distanceTo(sp.pos)),
        v = lev[0];
      if (!v) {
        if (k.soort === 'eind' && m.doel === 'sleutel' && E.sleutel && !E.klaar) {
          G.speler.draagt = E.sleutel;
          const z = E.dingen.find(d => /slot/.test(String(d.tekst)));
          s.naar(z.x + 1.5, z.z, k.y + 0.2);
          if (z.als()) z.doe(z);
        }
        if (k.soort === 'eind' && (m.doel === 'zegel' || m.doel === 'lift' || m.doel === 'bewaak' || m.doel === 'ontsnap')) {
          const z = E.dingen.find(d => k.binnen(d.x, d.z, 0) && /zegel|lift|kluis|beeld/.test(String(d.tekst)) && !d.op);
          if (z) {
            s.naar(z.x - 1.5, z.z, k.y + 0.2);
            z.doe(z);
          }
        }
        s.sim(0.2, dt);
        t += 0.2;
        continue;
      }
      // het laatste gevecht: is hij doof, dan loopt een speler naar een instrument. De bot is daar na een paar tellen
      if (doel === 'slot' && !(v.openT > G.tijd) && t > (uit.instT || 3)) {
        const inst = E.dingen.find(
          d => typeof d.tekst === 'function' && d.plaatje?.startsWith('inst_') && !/wachten/.test(d.tekst()),
        );
        inst?.doe();
        uit.instT = t + 4;
      }
      const dx = v.pos.x - sp.pos.x,
        dz = v.pos.z - sp.pos.z,
        d = Math.hypot(dx, dz);
      G.cam.yaw = Math.atan2(dx, dz);
      G.cam.pitch = Math.atan2(2.6 - (v.pos.y - sp.pos.y) - v.def.hoog * 0.55, d + 7);
      I.houd.rechts = Math.floor(t / 2.2) % 2 === 0;
      I.houd.links = !I.houd.rechts;
      if (melee) {
        I.houd.op = d > 2.4;
        I.houd.neer = false;
        I.houd.vuur = d < 4.2;
        I.houd.vuur2 = d >= 4.2 || (klasse === 'krijger' && Math.floor(t * 2) % 3 === 0);
      } else {
        // op afstand: tussen 8 en 14 meter blijven, en bij een muur niet achteruit maar opzij naar het midden van de kamer
        const mx = k.midden[0] - sp.pos.x,
          mz = k.midden[1] - sp.pos.z,
          bijMuur = Math.abs(mx) > (k.maxX - k.minX) / 2 - 7 || Math.abs(mz) > (k.maxZ - k.minZ) / 2 - 7;
        I.houd.neer = d < 8 && !bijMuur;
        I.houd.op = d > 15;
        if (bijMuur && d < 10) {
          const zij = mx * Math.cos(G.cam.yaw) - mz * Math.sin(G.cam.yaw);
          I.houd.rechts = zij < 0;
          I.houd.links = !I.houd.rechts;
          I.houd.op = false;
        } // de kant op die naar het midden leidt
        I.houd.vuur = klasse === 'jager' ? t % 0.9 < 0.75 : true;
        I.houd.vuur2 = klasse === 'magier' ? d < 14 && Math.floor(t) % 3 === 0 : d < 6;
      }
      let gevaar_ = false;
      for (const g of window.__gevaren()) {
        if (g.van !== 'vijand' || g.gedaan) continue;
        if (vaardig === 2) {
          g.negeer ??= Math.random() < 0.5;
          if (g.negeer) continue;
        }
        if (vaardig && g.t > g.wind * (vaardig === 2 ? 0.6 : 0.35) && window.__inGevaar(g, sp.pos.x, sp.pos.z, 0.6))
          gevaar_ = true;
      }
      if (gevaar_ && sp.rolCd <= 0) {
        I.druk.rol = true;
        rollen++;
      }
      if (vaardig)
        for (const w of window.__golven()) {
          const dd = Math.hypot(sp.pos.x - w.x, sp.pos.z - w.z);
          if (
            w.van === 'vijand' &&
            dd - w.r < 2.2 &&
            dd - w.r > 0 &&
            sp.opGrond &&
            (vaardig !== 2 || (w.spring ??= Math.random() < 0.6))
          )
            I.druk.spring = true;
        }
      if (Math.floor(t * 30) % 75 === 0) for (const kn of ['v1', 'v2', 'v3', 'v4', 'ult']) I.druk[kn] = true;
      if (sp.hp < sp.stats.maxLeven * 0.35 && s.S.run.drank > 0 && sp.drankCd <= 0) {
        I.druk.drank = true;
        drank++;
      }
      if (document.getElementById('schermen').children.length) {
        const z = document.querySelector('#schermen .zegen');
        if (z) z.click();
        else document.getElementById('schermen').innerHTML = '';
        G.pauze = false;
      }
      s.sim(dt, dt);
      t += dt;
    }
    uit.kamers.push(`${k.type}${k.vijanden.length} ${Math.round(t)}s ${Math.round(((hp0 - sp.hp) / sp.stats.maxLeven) * 100)}%`);
    if (sp.dood) {
      uit.dood = k.type + ' (kamer ' + k.nr + ' van ' + (E.kamers.length - 1) + ')';
      break;
    }
    if (t >= (doel === 'slot' ? 240 : 100)) {
      uit.tijdOp = k.type;
      break;
    }
  }
  for (const h in I.houd) I.houd[h] = false;
  uit.drankjes = drank;
  uit.rollen = rollen;
  uit.hpEind = Math.round((sp.hp / sp.stats.maxLeven) * 100);
  sp.dood = false;
  ex.sluitExpeditie();
  s.S.run = null;
  s.naar(2, 206);
  document.getElementById('schermen').innerHTML = '';
  G.pauze = false;
  s.sim(0.5);
  return uit;
};
