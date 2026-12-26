// Voortgangstest: een bot speelt een hele loopbaan zoals een mens (wint niet alles, gebruikt alle winkels en ambachten)
// en houdt bij wanneer er iets nieuws vrijkomt. Zo zie je of het interessant blijft: geen lange stukken zonder iets nieuws,
// geen grondstof die het bouwen blokkeert, geen goud dat zich opstapelt.
window.voortgangTest = async function (aantal = 80, o = {}) {
  const m = n => import('../../js/' + n + '.js');
  const samen = async (...namen) => Object.assign({}, ...(await Promise.all(namen.map(m))));
  const { WERELDEN } = await m('inhoud/werelden');
  const ex = await m('expeditie/index'),
    sb = await samen('stadbouw', 'ambachten', 'inhoud/gebouwen', 'inhoud/ambachten'),
    sd = await samen('stad', 'inhoud/bewegingen'),
    sp_ = await m('spel/schade'),
    mt = __spel.G.makker ? await samen('botto/groei', 'botto/verhaal') : { bottoKiest: () => [], GEHEUGEN: [] },
    st_ = await m('staat'),
    b = await m('basis'),
    d = await m('inhoud/meubels'),
    sc = await m('schip'),
    er = await m('erfstuk'),
    pk = await samen('pronk', 'inhoud/pronkstukken');
  const s = __spel,
    G = s.G,
    kans = o.winkans ?? 0.72,
    nieuw = [],
    lijn = [],
    leeg = () => {
      document.getElementById('schermen').innerHTML = '';
      G.pauze = false;
    };
  let nr = 0;
  const meld = t => nieuw.push([nr, t]);
  b.op('banier', groot => {
    if (/NIVEAU|GROEIT|IS VRIJ|BAND|GEHEUGEN|BOTTO LEVEL|BOTTO IS NU|SCHAT/.test(groot)) meld(groot.toLowerCase());
  });
  b.op('level', L => {
    if (L === 10 || L === 25 || L % 10 === 0) meld('level ' + L);
  });
  s.onsterfelijk();
  const speel = (mis, win) => {
    ex.startExpeditie(mis);
    const E = ex.expeditie();
    const tot = win ? E.kamers.length : Math.max(2, Math.floor(E.kamers.length * (0.3 + Math.random() * 0.5)));
    for (const k of E.kamers.slice(0, tot)) {
      s.naar(k.begin[0], k.begin[1], k.y + 0.2);
      s.sim(0.4);
      for (let t = 0; t < 40; t++) {
        const lev = G.vijanden.filter(v => !v.dood && !v.weg);
        if (!lev.length && !(k.komt && k.komt.length)) break;
        for (const v of lev) sp_.schadeVijand(v, 1e7, { vast: true });
        s.sim(0.4);
      }
      for (const r of [...E.rapers])
        if (k.binnen(r.x, r.z, 0)) {
          s.naar(r.x, r.z, r.y + 0.2);
          s.sim(0.15);
        }
      for (const dg of [...E.dingen])
        if (k.binnen(dg.x, dg.z, 0) && (!dg.als || dg.als())) {
          const tx = typeof dg.tekst === 'function' ? dg.tekst() : dg.tekst;
          if (/portaal|Bottopia|vuur|Rust/i.test(tx)) continue;
          s.naar(dg.x + 1, dg.z, dg.y + 0.2);
          s.sim(0.1);
          dg.doe(dg);
          s.sim(0.4);
          for (let t = 0; t < 30; t++) {
            const lev = G.vijanden.filter(v => !v.dood && !v.weg);
            if (!lev.length) break;
            for (const v of lev) sp_.schadeVijand(v, 1e7, { vast: true });
            s.sim(0.3);
          }
        }
      s.sim(1.2);
      leeg();
      if (s.S.run && Object.keys(s.S.run.zegens).length < 2 && Math.random() < 0.3) ex.neemZegen(ex.kiesZegens()[0]);
    }
    const uit = win && E.klaar ? 'klaar' : Math.random() < 0.7 ? 'neer' : 'terug';
    ex.eindeExpeditie(uit);
    leeg();
    s.sim(2.5);
    leeg();
    return uit;
  };
  const stad = () => {
    const S = s.S;
    let iets = true,
      rondes = 0;
    // ambachten: oogsten en zaaien, aders hakken, vissen, koken
    for (const dg of G.dingen) {
      const id = String(dg.id);
      if (id.startsWith('akker')) {
        const a = S.akkers[+id.slice(5)];
        if (a && (S.expedities || 0) >= a.klaar) dg.doe(dg);
        if (!S.akkers[+id.slice(5)]) {
          const gew = Object.keys(sb.VOEDSEL).filter(g => sb.VOEDSEL[g][2] && st_.geb('boerderij') + 1 >= sb.VOEDSEL[g][3]);
          sb.zaai(+id.slice(5), gew[Math.floor(Math.random() * gew.length)]);
        }
      } else if (id.startsWith('ader')) dg.doe(dg);
    }
    if (st_.geb('steiger')) while (sb.aas() > 0) sb.visVangst(Math.random() < 0.6 ? (Math.random() < 0.3 ? 2 : 1) : 0);
    if (S.stad.bewoners.wilma && !S.maaltijd)
      for (const id of Object.keys(sb.RECEPTEN).reverse()) if (st_.geb('keuken') + 1 >= sb.RECEPTEN[id][3] && sb.kook(id)) break;
    // markt: te veel van iets verkopen, tekort van hout of steen bijkopen als er goud ligt
    if (S.stad.bewoners.mo1) {
      const W = { hout: 3, steen: 3, zijde: 6, ijzer: 8, glas: 11, schaduwsteen: 15, kristal: 40 },
        f = 3 - 0.25 * st_.geb('markt');
      for (const [n, w] of Object.entries(W)) {
        const wil = n === 'kristal' ? 8 : 40,
          ruim = n === 'kristal' ? 6000 : n === 'hout' || n === 'steen' ? 400 : 2500;
        while ((S.voorraad[n] || 0) < wil && S.goud > ruim) {
          S.goud -= Math.round(w * f * 5);
          S.voorraad[n] = (S.voorraad[n] || 0) + 5;
        }
      }
    }
    while (iets && rondes++ < 40) {
      iets = false;
      for (const [id, mv] of Object.entries(sd.MOVES))
        if (!S.moves[id] && S.level >= mv.lvl && sd.betaal(mv.kost)) {
          S.moves[id] = true;
          meld('beweging ' + mv.naam.toLowerCase());
          iets = true;
        }
      let best = null,
        bk = 1e9;
      for (const id in sb.GEBOUWEN) {
        const L = st_.geb(id);
        if (L >= 5 || L >= sb.bouwGrens(id) || !sb.magBouwen(id)) continue;
        const k = sb.bouwKost(id);
        if (sd.kanBetalen(k) && k.goud < bk) {
          bk = k.goud;
          best = id;
        }
      }
      if (best && sd.betaal(sb.bouwKost(best))) {
        sb.bouw(best);
        meld(best + ' ' + st_.geb(best));
        iets = true;
      }
      for (const [id, mb] of Object.entries(d.MEUBELS))
        if (!(S.meubels ||= {})[id] && st_.geb('huis') >= mb.huis && sd.betaal(mb.prijs)) {
          S.meubels[id] = true;
          meld('meubel ' + mb.naam.toLowerCase());
          iets = true;
        }
      for (const [id, p] of Object.entries(pk.PRONKSTUKKEN))
        if (S.expedities > 6 && Math.random() < 0.3 && pk.koopPronk(id)) {
          meld('pronkstuk ' + p.naam.toLowerCase());
          iets = true;
        }
      if (sc.bouwSchip()) {
        meld('luchtschip stap ' + sc.schipStap());
        iets = true;
      }
      if (Math.random() < 0.5 && er.smeedErfstuk()) {
        meld('erfstuk rang ' + er.erfRang());
        iets = true;
      }
      if (st_.geb('stadhuis') >= 2 && sd.betaal(sb.offerKost())) {
        sb.offer();
        if (sb.gunst() % 5 === 0) meld('gunst ' + sb.gunst());
        iets = true;
      }
      for (const slot of ['wapen', 'borst', 'hoofd']) {
        const it = S.aan[slot];
        if (it && (it.plus || 0) < sb.versterkMax() && sd.betaal(sb.versterkKost(it))) {
          sb.versterk(it);
          iets = true;
        }
      }
    }
    for (const naam of mt.bottoKiest()) meld('botto ' + naam.toLowerCase());
    if (S.klasse === 'avonturier') {
      S.klasse = 'krijger';
      meld('klasse gekozen');
      b.stuur('klasse');
    }
    for (const it of [...S.tas])
      if (it.slot && (!S.aan[it.slot] || st_.score(it) > st_.score(S.aan[it.slot]))) {
        if (!S.aan[it.slot] && it.relikwie) meld(it.slot + ' ' + it.naam.toLowerCase());
        st_.trekAan(it);
      }
    S.tas = S.tas.filter(t => !t.slot);
    while (S.punten > 0) {
      const kan = st_.boomVan(S.klasse).filter(st_.kanTalent);
      if (!kan.length) break;
      const t = kan[Math.floor(Math.random() * kan.length)];
      st_.kiesTalent(t);
      meld('skill ' + t.naam.toLowerCase() + (st_.T(t.id) > 1 ? ' meester' : ''));
    }
    while (st_.sterrenTegoed() > 0) {
      S.sterren.hartjes = (S.sterren.hartjes || 0) + 1;
      meld('ster');
    }
  };
  let vrijVoor = JSON.stringify(s.S.vrij);
  for (nr = 1; nr <= aantal; nr++) {
    const ms = ex.maakMissies(),
      keus = nr % 4 === 2 ? 1 : nr % 7 === 5 ? 3 : 0,
      mis = ms[keus],
      win = Math.random() < kans * (keus === 0 ? 1 : 1.15);
    let uit;
    try {
      uit = speel(mis, win);
    } catch (e) {
      lijn.push('FOUT ' + nr + ' ' + e.message + (e.stack || '').split('\n')[1]);
      try {
        ex.sluitExpeditie();
      } catch (e2) {}
      break;
    }
    if (JSON.stringify(s.S.vrij) !== vrijVoor) {
      const voor = JSON.parse(vrijVoor);
      for (const [w, g] of Object.entries(s.S.vrij))
        if (voor[w] === undefined) meld('WERELD ' + WERELDEN[w].naam);
        else if (g !== voor[w]) meld('gevaar ' + g + ' in wereld ' + w);
      vrijVoor = JSON.stringify(s.S.vrij);
    }
    await new Promise(r => setTimeout(r, 450));
    stad();
    await new Promise(r => setTimeout(r, 450));
    leeg();
    if (nr <= 5 || nr % 5 === 0)
      lijn.push(
        `${nr} | w${mis.wereld} g${mis.gevaar} ${mis.doel} ${uit} | L${s.S.level} | goud ${s.S.goud} | ${['hout', 'steen', 'zijde', 'ijzer', 'glas', 'schaduwsteen', 'kristal', 'onderdeel'].map(n => n.slice(0, 3) + (s.S.voorraad[n] || 0)).join(' ')} | bew ${Object.keys(s.S.stad.bewoners).length} geb ${Object.values(s.S.stad.gebouwen).reduce((a, c) => a + c, 0)} | ${mt.B ? 'botto L' + mt.B().lvl : ''}`,
      );
  }
  // hoe interessant: per expeditie het aantal nieuwe dingen, en de langste droogte
  const per = Array(aantal + 1).fill(0);
  for (const [n] of nieuw) per[n]++;
  let droog = 0,
    langst = 0,
    waar = 0;
  for (let i = 1; i <= aantal; i++) {
    if (per[i]) droog = 0;
    else if (++droog > langst) {
      langst = droog;
      waar = i;
    }
  }
  const blok = (a, z) => nieuw.filter(x => x[0] >= a && x[0] <= z).length;
  return {
    lijn,
    nieuwPerBlok: [
      [1, 10],
      [11, 20],
      [21, 30],
      [31, 40],
      [41, 60],
      [61, 80],
    ]
      .filter(x => x[0] <= aantal)
      .map(([a, z]) => `${a}-${z}: ${blok(a, z)}`)
      .join(' · '),
    langsteDroogte: `${langst} expedities zonder iets nieuws (tot en met expeditie ${waar})`,
    mijlpalen: nieuw
      .filter(x => /WERELD|klasse|wordt|level \d+$|mantel|amulet/.test(x[1]))
      .map(x => x[0] + ': ' + x[1])
      .join(' · '),
    laatste: nieuw
      .slice(-6)
      .map(x => x[0] + ': ' + x[1])
      .join(' · '),
    totaal: nieuw.length,
  };
};
