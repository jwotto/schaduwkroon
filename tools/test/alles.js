// De testreeks voor alle onderdelen van Bottopia. Draait in de testbrowser op een vers begonnen spel:
//   const uit = await testAlles();   geeft per test { naam, ok, uitleg }
// Elke test zet zelf klaar wat hij nodig heeft. Een test die een fout gooit telt als mislukt, de rest loopt door.
window.testAlles = async function (alleen) {
  const m = n => import('../../js/' + n + '.js');
  // een onderdeel dat uit meer bestanden bestaat, als één geheel
  const samen = async (...namen) => Object.assign({}, ...(await Promise.all(namen.map(m))));
  const { ZEGENS } = await m('inhoud/zegens');
  const [ex, st_, b, inv, sch, gel, wolk] = await Promise.all(
    ['expeditie/index', 'staat', 'basis', 'invoer', 'schildpad', 'geluid', 'wolk'].map(m),
  );
  const d = await samen(
      'inhoud/uitrusting',
      'inhoud/klassen/index',
      'inhoud/vaardigheden',
      'inhoud/relikwieen',
      'inhoud/sets',
      'inhoud/niveaus',
      'inhoud/spullen',
      'inhoud/runen',
      'inhoud/meubels',
      'inhoud/monsters/kampen',
    ),
    sb = await samen('stadbouw', 'ambachten', 'inhoud/gebouwen', 'inhoud/ambachten'),
    sd = await samen('stad', 'inhoud/bewegingen'),
    // Botto is een onderdeel: staat hij uit (?zonder=botto), dan vallen zijn eigen tests weg en moet de rest net zo goed slagen
    metBotto = !!__spel.G.makker,
    mt = metBotto ? await samen(...['groei', 'gedrag', 'verhaal', 'takken', 'wensen'].map(n => 'botto/' + n)) : {},
    w = await samen('wereld/land', 'wereld/botsing', 'wereld/bouwen');
  const sp_ = await samen('spel/held', 'spel/schade', 'spel/projectielen', 'spel/effecten'),
    vij = await samen('vijanden/maken', 'vijanden/buit');
  const mon = await m('inhoud/monsters/index'),
    bw = await m('inhoud/bewoners');
  const s = __spel,
    G = s.G,
    I = s.I,
    dt = 1 / 60,
    uit = [],
    S = () => s.S,
    sp = () => G.speler;
  const leeg = () => {
    document.getElementById('schermen').innerHTML = '';
    document.getElementById('dialoog').classList.add('verborgen');
    G.pauze = false;
    document.body.classList.remove('menu');
  };
  const los = () => {
    for (const h in I.houd) I.houd[h] = false;
    for (const h in I.druk) I.druk[h] = false;
  };
  const stap = (n, f) => {
    for (let i = 0; i < n; i++) {
      if (f) f(i);
      s.sim(dt, dt);
    }
  };
  const wacht = ms => new Promise(r => setTimeout(r, ms));
  const rijk = () => {
    S().goud = 999999;
    for (const n of ['hout', 'steen', 'zijde', 'ijzer', 'glas', 'schaduwsteen', 'kristal']) S().voorraad[n] = 9999;
  };
  const thuis = () => {
    if (ex.expeditie()) {
      ex.sluitExpeditie();
      S().run = null;
    }
    if (G.kerker) s.uit();
    los();
    leeg();
    s.naar(2, 206);
    sp().dood = false;
    sp().hp = sp().stats.maxLeven;
    s.sim(0.3);
  };
  const oefen = (x = 1960 + 4 * 4 + 2, yaw = Math.PI / 2) => {
    if (G.kerker !== 'oefen') {
      thuis();
      s.kerker('oefen');
      s.sim(0.4);
    }
    los();
    s.naar(x, -38, 10);
    G.cam.yaw = yaw;
    sp().vy = 0;
    sp().rolCd = 0;
    sp().luchtDash = 0;
    sp().hang = null;
    s.sim(0.3, dt);
    sp().rolCd = 0;
  };
  const missie = (wil = {}) => {
    for (let z = 1; z < 200; z++) {
      S().missieZaad = z + (wil.zaad || 0);
      const ms = ex.maakMissies();
      const k = ms.find(
        k =>
          (!wil.doel || k.doel === wil.doel) &&
          (wil.wereld === undefined || k.wereld === wil.wereld) &&
          !k.dag &&
          (wil.eigen === undefined || !!k.eigen === wil.eigen),
      );
      if (k) return k;
    }
    return null;
  };
  const ruimKamer = () => {
    for (let t = 0; t < 60; t++) {
      sp().hp = sp().stats.maxLeven; // deze testspeler loopt dwars door stekels heen
      const E = ex.expeditie(),
        lev = G.vijanden.filter(v => !v.dood && !v.weg),
        k = E.kamers[E.kamerNu];
      if (!lev.length && !(k && k.komt && k.komt.length)) break;
      for (const v of lev) sp_.schadeVijand(v, 1e7, { vast: true });
      s.sim(0.4);
    }
  };
  const loop = wil => {
    const E = ex.expeditie();
    for (const k of E.kamers) {
      s.naar(k.begin[0], k.begin[1], k.y + 0.2);
      sp().hp = sp().stats.maxLeven;
      s.sim(0.4);
      ruimKamer();
      for (const r of [...E.rapers])
        if (k.binnen(r.x, r.z, 0)) {
          sp().hp = sp().stats.maxLeven;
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
          ruimKamer();
          for (let n = 0; n < 90 && E.lift && !E.lift.klaar; n++) {
            ruimKamer();
            s.sim(1);
          }
        }
      s.sim(1.2);
      leeg();
    }
  };
  const T = async (naam, f) => {
    if (alleen && !naam.includes(alleen)) return;
    if (naam.startsWith('Botto') && !metBotto) return;
    window.testNu = naam; // loopt de reeks vast, dan zie je hier waar
    try {
      thuis();
      s.onsterfelijk();
      const r = await f();
      uit.push({
        naam,
        ok: r === true || (Array.isArray(r) && r[0] === true),
        uitleg: Array.isArray(r) ? r[1] : r === true ? '' : String(r),
      });
    } catch (e) {
      uit.push({
        naam,
        ok: false,
        uitleg: 'FOUT ' + e.message + ' ' + ((e.stack || '').split('\n')[1] || '').trim().slice(0, 90),
      });
    }
    try {
      thuis();
    } catch (e) {}
  };
  const alles = (...paren) => {
    const mis = paren.filter(p => !p[1]).map(p => p[0]);
    return [mis.length === 0, mis.length ? 'mis: ' + mis.join(', ') : paren.map(p => p[0]).join(', ')];
  };

  // ------------------------------------------------------------------ bewegen
  await T('bewegen: sprong en dubbele sprong (alleen na leren)', () => {
    S().moves = { dubbel: 1 };
    oefen();
    let m = 0;
    I.druk.spring = true;
    stap(22, () => (m = Math.max(m, sp().pos.y - 10)));
    I.druk.spring = true;
    stap(100, () => (m = Math.max(m, sp().pos.y - 10)));
    const metOefen = m;
    thuis();
    S().moves = {};
    s.naar(2, 206);
    const y0 = sp().pos.y;
    let m2 = 0;
    I.druk.spring = true;
    stap(22, () => (m2 = Math.max(m2, sp().pos.y - y0)));
    I.druk.spring = true;
    stap(100, () => (m2 = Math.max(m2, sp().pos.y - y0)));
    S().moves = { dubbel: 1 };
    s.naar(2, 206);
    s.sim(0.3);
    const y1 = sp().pos.y;
    let m3 = 0;
    I.druk.spring = true;
    stap(22, () => (m3 = Math.max(m3, sp().pos.y - y1)));
    I.druk.spring = true;
    stap(100, () => (m3 = Math.max(m3, sp().pos.y - y1)));
    return alles(
      ['oefenkamer dubbel ' + metOefen.toFixed(1), metOefen > 3.5],
      ['zonder leren enkel ' + m2.toFixed(1), m2 > 1.9 && m2 < 2.4],
      ['na leren dubbel ' + m3.toFixed(1), m3 > 3.5],
    );
  });
  await T('bewegen: rol, zijsprong, luchtsprint', () => {
    oefen();
    I.houd.op = true;
    stap(6);
    let x0 = sp().pos.x;
    I.druk.rol = true;
    stap(26);
    const rol = sp().pos.x - x0,
      soort1 = sp().rolSoort;
    oefen();
    I.houd.rechts = true;
    stap(4);
    const z0 = sp().pos.z;
    I.druk.rol = true;
    stap(16);
    const zij = Math.abs(sp().pos.z - z0),
      soort2 = sp().rolSoort;
    oefen();
    I.houd.op = true;
    I.druk.spring = true;
    stap(15);
    x0 = sp().pos.x;
    I.druk.rol = true;
    stap(13);
    const spr = sp().pos.x - x0,
      soort3 = sp().rolSoort;
    return alles(
      ['rol ' + rol.toFixed(1) + ' m', rol > 6.5 && soort1 === 'rol'],
      ['zijsprong ' + zij.toFixed(1) + ' m', zij > 3.5 && soort2 === 'zij'],
      ['luchtsprint ' + spr.toFixed(1) + ' m', spr > 5.5 && soort3 === 'sprint'],
    );
  });
  await T('bewegen: bukken onder een balk, glijden, lange sprong', () => {
    oefen(1960 + 15 * 4 + 2);
    I.houd.op = true;
    stap(90);
    const staand = sp().pos.x;
    I.houd.buk = true;
    stap(150);
    const gebukt = sp().pos.x;
    oefen();
    I.houd.op = true;
    stap(20);
    I.druk.buk = true;
    stap(4);
    const glijdt = sp().glijT > 0;
    oefen();
    I.houd.op = true;
    stap(20);
    I.houd.buk = true;
    stap(2);
    I.druk.spring = true;
    const x0 = sp().pos.x;
    stap(3);
    I.houd.buk = false;
    let land = null;
    stap(100, () => {
      if (sp().opGrond && land === null && sp().pos.x > x0 + 2) land = sp().pos.x;
    });
    return alles(
      ['staand tegengehouden', staand < 2025],
      ['gebukt eronderdoor', gebukt > 2028],
      ['glijden', glijdt],
      ['lange sprong ' + ((land || 0) - x0).toFixed(1) + ' m', land - x0 > 8],
    );
  });
  await T('bewegen: rand vastpakken en erop klimmen', () => {
    oefen(1960 + 19 * 4 + 1.5);
    I.houd.op = true;
    I.druk.spring = true;
    let hing = false;
    stap(50, () => {
      if (sp().hang) hing = true;
    });
    I.houd.op = false;
    I.druk.spring = true;
    stap(20);
    return alles(['hangt', hing], ['erop (hoogte ' + (sp().pos.y - 10).toFixed(1) + ')', sp().pos.y > 12.8]);
  });
  await T('bewegen: grondstamp en hoge sprong erna', () => {
    oefen();
    I.druk.spring = true;
    stap(15);
    I.druk.spring = true;
    stap(20);
    I.druk.buk = true;
    let stampte = false,
      geland = -1;
    stap(30, i => {
      if (sp().stampt) stampte = true;
      if (sp().opGrond && geland < 0) {
        geland = i;
        I.druk.spring = true;
      }
    });
    let m = 0;
    stap(60, () => (m = Math.max(m, sp().pos.y - 10)));
    return alles(['stampt', stampte], ['sprong erna ' + m.toFixed(1) + ' m', m > 3]);
  });
  await T('bewegen: kerkermuur is niet te beklimmen', () => {
    oefen(1960 + 4 * 4, Math.PI);
    s.naar(1960 + 4 * 4, -60 + 4 + 1.5, 10);
    G.cam.yaw = Math.PI;
    s.sim(0.2);
    I.houd.op = true;
    let my = 0;
    stap(240, i => {
      if (i % 15 === 0) I.druk.spring = true;
      my = Math.max(my, sp().pos.y - 10);
    });
    return alles(
      ['blijft voor de muur (z ' + sp().pos.z.toFixed(1) + ')', sp().pos.z > -56],
      ['niet hoger dan 7 m (' + my.toFixed(1) + ')', my < 7],
    );
  });
  await T('bewegen: klimkamer, toren en schacht te beklimmen (klimbot)', async () => {
    if (!window.klimBot) (0, eval)(await (await fetch('tools/test/klimbot.js')).text());
    await window.klimKlaar;
    S().moves = { dubbel: 1, muur: 1, sprint: 1, stamp: 1 };
    S().vrij = { 0: 3 };
    const tel = {};
    for (let z = 1; z < 60 && Object.values(tel).reduce((a, c) => a + c.n, 0) < 9; z++) {
      S().missieZaad = z;
      for (const mis of ex.maakMissies().slice(0, 3)) {
        ex.startExpeditie(mis);
        const E = ex.expeditie();
        for (const k of E.kamers)
          if (['klim', 'toren'].includes(k.type) && (tel[k.type]?.n || 0) < 3) {
            E.lava.length = 0;
            const r = klimBot(k);
            const o = (tel[k.type] ||= { n: 0, ok: 0 });
            o.n++;
            if (r.gehaald) o.ok++;
          }
        ex.sluitExpeditie();
        S().run = null;
      }
    }
    return [
      Object.values(tel).every(o => o.ok === o.n) && Object.keys(tel).length === 2,
      Object.entries(tel)
        .map(([k, o]) => k + ' ' + o.ok + '/' + o.n)
        .join(', '),
    ];
  });

  await T('bewegen: knipperkamer over te steken (knipperbot)', async () => {
    if (!window.knipperBot)
      (0, eval)(
        (await (await fetch('tools/test/klimbot.js')).text()).replaceAll('../../js/', new URL('js/', location.href).href),
      );
    S().moves = {};
    S().vrij = { 0: 2 };
    let n = 0,
      ok = 0;
    for (let z = 1; z < 80 && n < 3; z++) {
      S().missieZaad = z;
      for (const mis of ex.maakMissies().slice(0, 3)) {
        ex.startExpeditie(mis);
        const k = ex.expeditie().kamers.find(k => k.type === 'knipper');
        if (k && n < 3) {
          n++;
          if ((await knipperBot(k)).gehaald) ok++;
        }
        ex.sluitExpeditie();
        S().run = null;
      }
    }
    return [n === 3 && ok === 3, ok + ' van ' + n + ' gehaald'];
  });
  await T('vechten: de eerste expeditie is te halen voor een gemiddelde speler (vechtbot)', async () => {
    if (!window.vechtBot)
      (0, eval)(
        (await (await fetch('tools/test/vechtbot.js')).text()).replaceAll('../../js/', new URL('js/', location.href).href),
      );
    const naam = S().naam;
    let gehaald = 0;
    const r = [];
    for (const zaad of [3, 9, 15, 21, 27]) {
      const u = await vechtBot({ wereld: 0, gevaar: 1, level: 1, klasse: 'avonturier', zeldzaam: 0, vaardig: 2, zaad });
      if (!u.dood && !u.tijdOp) gehaald++;
      r.push(u.dood ? 'neer' : 'hp ' + u.hpEind + '%');
    }
    S().moves = {};
    return [gehaald >= 3, gehaald + ' van 5 gehaald (' + r.join(', ') + ')'];
  });
  // ------------------------------------------------------------------ vechten en klassen
  await T('vechten: elke klasse valt aan, tweede aanval en verdedigt', () => {
    const r = [];
    for (const kl of ['avonturier', 'jager', 'krijger', 'magier']) {
      S().klasse = kl;
      s.level(20);
      s.uitrusten(1);
      b.stuur('klasse');
      oefen();
      const pop = G.vijanden.filter(v => v.def.pop && !v.dood)[0];
      if (!pop) {
        r.push([kl + ' geen pop', false]);
        continue;
      }
      s.naar(pop.pos.x - 2.6, pop.pos.z, 10);
      G.cam.yaw = Math.PI / 2;
      G.cam.pitch = 0.1;
      sp().bron = 100;
      s.sim(0.3);
      const hp = pop.hp;
      I.houd.vuur = true;
      s.sim(1.2);
      I.houd.vuur = false;
      s.sim(0.5);
      const na1 = pop.hp;
      I.houd.vuur2 = true;
      s.sim(0.9);
      I.houd.vuur2 = false;
      I.houd.speciaal = true;
      s.sim(0.3);
      const bl = sp().blokt;
      I.houd.speciaal = false;
      r.push([kl + ' aanval', na1 < hp], [kl + ' verdedigt', bl]);
      s.sim(5);
    }
    return alles(...r);
  });
  await T('vechten: tegenstoot op het juiste moment, verdediging breekt bij te veel klappen', () => {
    S().klasse = 'avonturier';
    s.level(10);
    oefen();
    sp().onkwetsbaar = 0;
    const v = s.vijand('goblin', 10);
    s.sim(0.1);
    G.cam.yaw = Math.atan2(v.pos.x - sp().pos.x, v.pos.z - sp().pos.z);
    I.houd.speciaal = true;
    s.sim(0.05, dt);
    const hp0 = sp().hp,
      geraakt = sp_.schadeSpeler(50, { van: v });
    const tegen = !geraakt && sp().hp === hp0;
    sp().blokT = 1;
    let n = 0;
    while (sp().wacht > 0 && n < 12) {
      I.houd.speciaal = true;
      s.sim(0.02, dt);
      sp().blokT = 1;
      sp_.schadeSpeler(10, { van: v });
      n++;
    }
    return alles(['tegenstoot zonder schade', tegen], ['breekt na ' + n + ' klappen', sp().wachtBreek > 0 && n >= 2]);
  });
  await T('vechten: vijand vastzetten draait de camera mee', () => {
    S().klasse = 'jager';
    s.level(10);
    oefen();
    const pop = G.vijanden.filter(v => v.def.pop && !v.dood)[0];
    s.naar(pop.pos.x - 6, pop.pos.z + 5, 10);
    G.cam.yaw = Math.atan2(pop.pos.x - sp().pos.x, pop.pos.z - sp().pos.z);
    s.sim(0.3);
    I.druk.vast = true;
    s.sim(0.2);
    const vast = !!G.vastDoel;
    s.naar(pop.pos.x + 6, pop.pos.z + 5, 10);
    s.sim(1.0);
    const doel = Math.atan2(pop.pos.x - sp().pos.x, pop.pos.z - sp().pos.z),
      dif = Math.abs(Math.atan2(Math.sin(G.cam.yaw - doel), Math.cos(G.cam.yaw - doel)));
    G.vastDoel = null;
    return alles(['vastgezet', vast], ['camera volgt (verschil ' + dif.toFixed(2) + ')', dif < 0.3]);
  });
  // geef een klasse (of Botto) een aantal skills: { id: 1 of 2 }
  const leer = o => {
    S().talenten = { ...o };
    b.stuur('stats');
  };
  await T('klassen: wisselen geeft je punten terug, vanaf level 25 houd je beide, Botto houdt altijd de zijne', () => {
    S().klasse = 'jager';
    s.level(10);
    S().klassen = ['jager'];
    S().punten = 1;
    leer({ j_hand: 2, j_kop: 1, b_lok: 1 });
    const kiesKlasse = i => {
      b.stuur('trainer', 'klasse');
      document.querySelectorAll('#schermen .klas')[i].click();
      leeg();
    };
    kiesKlasse(1);
    const terug = S().klasse === 'krijger' && S().punten === 4 && !S().talenten.j_hand && S().talenten.b_lok === 1, // ook als hij uit staat: dan blijft het gewoon bewaard
      v = [0, 1, 2, 3, 4].map(st_.vLevel).join(',');
    leer({ k_staal: 2 });
    s.level(26);
    kiesKlasse(2);
    const houdt = S().klasse === 'magier' && S().talenten.k_staal === 2;
    leer({});
    S().punten = 0;
    return alles(
      ['punten terug, Botto houdt de zijne', terug],
      ['krachten op ' + v, v === '1,4,7,10,12'],
      ['tweede klasse houdt je skills', houdt],
    );
  });
  await T('skilltree: van boven naar beneden, twee stappen, klappers op 15, 22 en 30, titel en kleuren', async () => {
    S().klasse = 'krijger';
    s.level(14);
    S().punten = 30;
    leer({});
    const bm = id => st_.boomVan('krijger').find(t => t.id === id),
      r = [];
    r.push(['tweede skill zit dicht', !st_.kanTalent(bm('k_slag'))]);
    r.push(['eerste kan', st_.kiesTalent(bm('k_staal')) && st_.kiesTalent(bm('k_staal')) && !st_.kiesTalent(bm('k_staal'))]);
    for (const id of ['k_slag', 'k_bloed', 'k_genade']) st_.kiesTalent(bm(id));
    r.push(['klapper dicht op level 14', !st_.kanTalent(bm('k_nagalm'))]);
    r.push(['speelstijl', st_.speelstijl()?.naam === 'Wapenmeester']);
    S().mom = {};
    S().verf = null;
    delete S().aan.borst.tint; // een gevonden stuk met een eigen kleur gaat voor
    b.stuur('uiterlijk');
    r.push(['draagt de kleuren', sp_.uiterlijk().shirt === st_.speelstijl().look.shirt]);
    S().verf = '#123456';
    r.push(['eigen verf gaat voor', sp_.uiterlijk().shirt === '#123456']);
    S().verf = null;
    s.level(15);
    r.push(['klapper open op 15', st_.kiesTalent(bm('k_nagalm')), st_.klapperVanaf('krijger') === 22]);
    const p0 = S().punten;
    st_.wisTalenten();
    r.push(['opnieuw verdelen geeft alles terug', S().punten === p0 + 6]);
    (await m('ui/boom')).boomScherm();
    await wacht(60);
    r.push(['vijftien skills op het scherm', document.querySelectorAll('#schermen .tveld .tn').length === 15]);
    r.push(['uitleg met twee stappen', document.querySelectorAll('#schermen .tstap').length === 2]);
    const veld = document.querySelector('.tveld').getBoundingClientRect();
    r.push([
      'alles past zonder schuiven',
      [...document.querySelectorAll('.tveld .tn, .tveld .tnaam')].every(e => e.getBoundingClientRect().bottom <= veld.bottom + 1),
    ]);
    document.querySelector('#schermen .tn.kan').click();
    r.push(['klikken leert', Object.keys(S().talenten).length === 1]);
    // met een vinger is tikken alleen lezen, en leert pas de knop ernaast
    const tik_ = document.querySelector('#schermen .tn.kan:not(.heeft)'),
      naam_ = tik_.getAttribute('aria-label').split(',')[0];
    tik_.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch' }));
    tik_.click();
    r.push(['tikken leert nog niet', Object.keys(S().talenten).length === 1]);
    r.push(['tikken laat hem lezen', document.querySelector('#schermen .tinfo h2').textContent === naam_]);
    document.querySelector('#schermen .takkoord').click();
    r.push(['akkoord leert', Object.keys(S().talenten).length === 2]);
    leeg();
    leer({});
    S().punten = 0;
    return alles(...r);
  });
  await T('skilltree: ook met de controller is elke uitleg helemaal te lezen', async () => {
    const inv = await m('invoer'),
      mis = [];
    let n = 0;
    leer({});
    const kijk = async naam => {
      inv.I.soort = 'pad';
      document.body.classList.add('pad'); // dan staat de hulpregel erbij, en die neemt ruimte in
      await wacht(150);
      for (let i = 0; i < 3; i++) await new Promise(r => requestAnimationFrame(r));
      const info = document.querySelector('#schermen .tinfo'),
        kaart = info.closest('.kaart');
      if (document.querySelector('#schermen .bladnav')) mis.push(naam + ': de uitleg is in bladen geknipt');
      if (kaart.scrollHeight > kaart.clientHeight + 1) mis.push(naam + ': past niet op het scherm');
      for (const k of document.querySelectorAll('#schermen .tveld .tn')) {
        const voor = JSON.stringify([S().talenten, S().punten]);
        k.focus();
        n++;
        const onder = info.getBoundingClientRect().bottom + 1;
        if (
          info.children.length !== 5 ||
          ![...info.children].every(
            c => c.offsetHeight && c.scrollHeight <= c.clientHeight + 1 && c.getBoundingClientRect().bottom <= onder,
          )
        )
          mis.push(k.dataset.tid + ': uitleg valt weg');
        if (JSON.stringify([S().talenten, S().punten]) !== voor) mis.push(k.dataset.tid + ': erop staan leert hem al');
      }
      leeg();
    };
    for (const kl of ['jager', 'krijger', 'magier']) {
      S().klasse = kl;
      S().punten = 5;
      (await m('ui/boom')).boomScherm();
      await kijk(kl);
    }
    if (metBotto) {
      b.stuur('bottoBoom');
      await kijk('Botto');
    }
    inv.I.soort = 'toetsen';
    document.body.classList.remove('pad');
    S().punten = 0;
    return [!mis.length && n === (metBotto ? 60 : 45), mis.slice(0, 6).join(', ') || n + ' skills gelezen'];
  });
  await T('skilltree: na level 30 word je elk level sterker en kies je sterren', async () => {
    S().klasse = 'magier';
    S().sterren = {};
    leer({});
    s.level(30);
    const a = { ...sp().stats };
    s.level(40);
    const c = sp().stats,
      tegoed = st_.sterrenTegoed();
    b.stuur('sterKeuze');
    const keus = document.querySelectorAll('#schermen .zegen').length;
    document.querySelector('#schermen .zegen').click();
    leeg();
    const over = st_.sterrenTegoed();
    S().sterren = {};
    b.stuur('stats');
    return alles(
      ['schade ' + a.schade.toFixed(2) + ' naar ' + c.schade.toFixed(2), c.schade > a.schade * 1.09],
      ['twee sterren te goed', tegoed === 2],
      ['drie om uit te kiezen', keus === 3],
      ['een gekozen', over === 1],
    );
  });
  await T('skills: alle vijftien van elke klasse en van Botto draaien als meester zonder fouten', async () => {
    const r = [];
    for (const kl of ['jager', 'krijger', 'magier']) {
      const u = await vechtBot({
        wereld: 1,
        gevaar: 3,
        level: 32,
        klasse: kl,
        zeldzaam: 2,
        vaardig: 2,
        zaad: 5,
        skills: metBotto ? [kl, 'botto'] : [kl],
      });
      r.push([kl + ' ' + (u.fout || u.kamers.length + ' kamers'), !u.fout && u.kamers.length > 0]);
    }
    leer({});
    return alles(...r);
  });

  // ------------------------------------------------------------------ knoppen
  await T('knoppen: zelf kiezen, wisselen van plek, indelingen en combinaties', () => {
    inv.zetIndeling('pad', 'nieuw');
    const a = inv.padKnoppen();
    const begin = a.spring === 'b0' && a.buk === 'b1' && a.rol === 'b2' && a.gebruik === 'b3' && a.v1 === 'w+b0';
    inv.zetKnop('pad', 'spring', 'b1');
    const na = inv.padKnoppen();
    const wissel = na.spring === 'b1' && na.buk === 'b0';
    inv.zetIndeling('pad', 'oud');
    const oud = inv.padKnoppen().v1 === 'b4';
    inv.zetIndeling('pad', 'nieuw');
    const naam = inv.knopNaam('v1', 'pad');
    inv.zetKnop('toets', 'drank', 'KeyP');
    const t = inv.toetsen().drank === 'KeyP';
    inv.zetIndeling('toets', 'nieuw');
    return alles(
      ['standaard: A spring, B buk, X ontwijk, Y pak', begin],
      ['wisselen van plek', wissel],
      ['oude indeling', oud],
      ['combinatie heet ' + naam, naam === 'LB + A'],
      ['toetsenbord', t],
    );
  });

  // ------------------------------------------------------------------ expedities
  await T('expedities: zestig kerkers bouwen en opruimen, alle kamersoorten komen voor', () => {
    const soorten = new Set();
    let fout = '';
    S().moves = { dubbel: 1, muur: 1, sprint: 1, stamp: 1 };
    for (let z = 1; z <= 20 && !fout; z++) {
      S().missieZaad = z;
      S().vrij = { 0: 1 + (z % 7), 1: 1 + (z % 5), 2: 2 };
      for (const mis of ex.maakMissies()) {
        try {
          ex.startExpeditie(mis);
          for (const k of ex.expeditie().kamers) {
            soorten.add(k.type);
            s.naar(k.begin[0], k.begin[1], k.y + 0.2);
            s.sim(0.25);
          }
          ex.sluitExpeditie();
          S().run = null;
        } catch (e) {
          fout = e.message;
          try {
            ex.sluitExpeditie();
          } catch (e2) {}
        }
      }
    }
    const moet = ['start', 'arena', 'eilanden', 'klim', 'tunnel', 'knipper', 'toren', 'schacht', 'rust', 'schat', 'eind'],
      mist = moet.filter(x => !soorten.has(x)),
      rest =
        w.kerkerGebieden.filter(g => g.exp).length +
        w.bewegers.filter(x => x.exp).length +
        G.vijanden.filter(v => v.kerkerVan).length;
    return [
      !fout && !mist.length && rest === 0,
      fout ? 'FOUT ' + fout : mist.length ? 'mist ' + mist : 'alle 11 soorten, niets achtergebleven',
    ];
  });
  for (const doel of [
    'kristal',
    'jacht',
    'zegel',
    'red',
    'handlanger',
    'baas',
    'lift',
    ...(metBotto ? ['bewaak'] : []),
    'ontsnap',
    'sleutel',
  ])
    await T('expedities: doel "' + doel + '" is te halen', () => {
      S().vrij = { 0: 4 };
      S().vlaggen.baasweg_0 = false;
      S().vlaggen.handlanger_0 = doel !== 'handlanger';
      S().stad.bewoners = {};
      const mis = missie({ doel, wereld: 0 });
      if (!mis) return 'geen missie gevonden';
      ex.startExpeditie(mis);
      loop();
      const E = ex.expeditie();
      if (doel === 'sleutel' && !E.klaar && E.sleutel) {
        const slot = E.dingen.find(d => /slot/.test(String(d.tekst)));
        s.G.speler.draagt = E.sleutel;
        s.naar(slot.x + 1.5, slot.z, slot.y + 0.2);
        s.sim(0.2);
        if (slot.als()) slot.doe();
      } /* de testlus slaat om zich heen en gooit de sleutel dus weg: hier draagt hij hem netjes naar het slot */
      const klaar = E.klaar,
        bew = Object.keys(S().stad.bewoners).length;
      ex.eindeExpeditie(klaar ? 'klaar' : 'terug');
      leeg();
      return alles(
        ['doel gehaald', klaar],
        ...(doel === 'red' ? [['bewoner erbij', bew === 1]] : []),
        ...(doel === 'handlanger' ? [['plan mislukt, gevaar 5 open', S().vlaggen.handlanger_0 && S().vrij[0] === 5]] : []),
        ...(doel === 'baas' ? [['scherf en nieuwe wereld', S().scherven >= 1 && S().vrij[1] === 1]] : []),
      );
    });
  await T('expedities: het volgende eiland komt pas omhoog als dit gehaald is, en over het hek val je niet', async () => {
    S().vrij = { 0: 1 };
    // geen kamer met een gat in de vloer: daar val je natuurlijk wel in
    const gaten = ({ w, h, teken }) => {
      for (let i = 1; i < w - 1; i++) for (let j = 1; j < h - 1; j++) if (teken?.(i, j) === ' ') return true;
      return false;
    };
    let k = null;
    for (let z = 1; z < 40 && !k; z++) {
      S().missieZaad = z;
      ex.startExpeditie(ex.maakMissies()[0]);
      k = ex
        .expeditie()
        .kamers.find(k => k.soort === 'gevecht' && k.eiland?.dicht && !k.def.open && !k.def.uitY && !gaten(k.def));
      if (!k) ex.sluitExpeditie();
    }
    const E = ex.expeditie(),
      volgende = E.kamers[k.nr + 1];
    s.naar(k.begin[0], k.begin[1], k.y + 0.2);
    // de monsters gaan niet dood: verslaat een sterke Botto ze allemaal, dan gaat de deur open en loop je gewoon naar buiten
    const taai = () => {
      for (const v of G.vijanden) v.hp = v.maxHp = 1e9;
    };
    for (let i = 0; i < 40; i++) {
      s.sim(1 / 30, 1 / 30);
      taai();
    }
    const eerst = !!volgende.groep;
    // tien tellen lang springend tegen de rand aan, alle kanten op
    let eraf = 0;
    for (let h = 0; h < 8; h++) {
      s.naar(...k.midden, k.y + 0.2);
      G.cam.yaw = (h * Math.PI) / 4;
      I.houd.op = true;
      for (let t = 0; t < 30; t++) {
        I.druk.spring = true;
        s.sim(0.1);
        taai();
      }
      if (sp().pos.y < k.y - 0.5 || !k.binnen(sp().pos.x, sp().pos.z, 0)) eraf++;
    }
    I.houd.op = false;
    for (let t = 0; t < 30 && !k.schoon; t++) {
      for (const v of [...G.vijanden]) if (!v.dood) sp_.schadeVijand(v, 1e10, { vast: true });
      s.sim(0.5);
    }
    s.sim(3);
    leeg();
    const daarna = !volgende.groep;
    ex.eindeExpeditie('terug');
    leeg();
    return alles(
      ['eerst nog onder water', eerst],
      ['nooit over het hek (' + eraf + ' keer)', eraf === 0],
      ['daarna boven', daarna],
    );
  });
  await T('expedities: ligt er een terras, balkon, trap of hoge uitgang tegen de rand, dan staat het hek erbovenop', async () => {
    const fout = new Set(),
      gezien = new Set();
    for (let zaad = 1; zaad <= 60; zaad++) {
      if (zaad % 4 === 0) await wacht(20);
      ex.startExpeditie({ wereld: zaad % 5, thema: zaad % 4, gevaar: 4, zaad, doel: 'zegel', kamers: 7, naam: 'Test', lvl: 5 });
      for (const k of ex.expeditie().kamers) {
        const hoog = k.def?.uitY || (k.def?.rechtEind ? 2.9 : 0) || -(k.def?.inY || 0);
        if (!k.eiland?.dicht || !hoog) continue;
        const naam = k.def.vorm ? 'arena ' + (k.def.uitY ? 'terras' : 'balkon') : k.type;
        gezien.add(naam);
        const m = k.hek.geometry.attributes.mid.array; // de voet van elke paal staat in mid, met een 1 erachter
        let palen = 0;
        for (let i = 0; i < m.length; i += 24) if (m[i + 3] && Math.abs(m[i + 1] - 0.12 - k.y - hoog) < 0.01) palen++;
        if (palen < 2) fout.add(naam);
      }
      ex.sluitExpeditie();
      S().run = null;
    }
    return alles(
      ['te laag bij ' + ([...fout].join(', ') || 'niets'), !fout.size],
      ['gezien: ' + [...gezien].join(', '), gezien.size > 3],
    );
  });
  // zoekt een missie waarvan de kerker aan de voorwaarde voldoet, en laat hem openstaan
  // (af en toe wachten: anders ruimt de browser de vorige kerkers niet op en loopt het geheugen vol)
  const zoekKerker = async (mag, vanaf = 1) => {
    for (let zaad = vanaf; zaad < vanaf + 120; zaad++) {
      if (zaad % 4 === 0) await wacht(20);
      ex.startExpeditie({
        wereld: zaad % 5,
        thema: zaad % 4,
        gevaar: 4,
        zaad,
        doel: 'zegel',
        kamers: 7,
        naam: 'Test',
        lvl: 5,
        goud: 1,
        stof: 1,
      });
      const k = ex.expeditie().kamers.find(mag);
      if (k) return Object.assign(k, { zaad });
    }
  };
  await T('expedities: op het kruispunt kies je welk eiland er komt', async () => {
    const { KEUZES } = await import('../../js/inhoud/keuzes.js'),
      gehad = {},
      mis = [];
    for (let zaad = 1, keer = 0; keer < 25 && Object.keys(gehad).length < Object.keys(KEUZES).length; keer++, zaad++) {
      const k = await zoekKerker(x => x.type === 'kruispunt', zaad);
      zaad = k.zaad;
      const E = ex.expeditie(),
        id = E.c.keuzes.find(x => !gehad[x]);
      if (!id) continue;
      s.naar(k.begin[0], k.begin[1], k.y + 0.2);
      s.sim(1.5);
      const w = k.wegwijzers.find(x => x.id === id),
        nr = E.kamers.findIndex(x => x.type === 'keuze'),
        dicht = k.deuren.some(b => b.aan);
      w.ding.doe();
      s.sim(3);
      const n = E.kamers[nr];
      if (!dicht || n.type !== 'keuze_' + id || n.groep || !k.schoon) mis.push(id + ' ' + n.type + ' ' + dicht + ' ' + !!n.groep);
      s.naar(n.begin[0], n.begin[1], n.y + 0.2);
      s.sim(1);
      if (sp().pos.y < n.y - 1) mis.push(id + ' geen vloer');
      gehad[id] = true;
      leeg();
    }
    ex.sluitExpeditie();
    S().run = null;
    return alles(
      ['alle keuzes gehad: ' + Object.keys(gehad), Object.keys(gehad).length === Object.keys(KEUZES).length],
      ['fouten: ' + mis, !mis.length],
    );
  });
  await T('expedities: schotsen zakken weg en komen terug, en de veerboot brengt je naar de overkant', async () => {
    const k = await zoekKerker(x => x.def.vorm === 'schotsen');
    s.naar(...k.midden, k.y + 0.2);
    s.onsterfelijk?.();
    sp().onkwetsbaar = 1e9;
    let laagst = k.schollen.length;
    for (let t = 0; t < 60; t++) {
      s.naar(...k.midden, k.y + 0.2);
      s.sim(0.5);
      laagst = Math.min(laagst, k.schollen.filter(o => o.b.aan).length);
    }
    for (let t = 0; t < 40 && !k.schoon; t++) {
      for (const v of [...G.vijanden]) if (!v.dood) sp_.schadeVijand(v, 1e7, { vast: true });
      s.sim(0.5);
    }
    s.sim(3);
    const terug = k.schollen.every(o => o.b.aan),
      tot = k.schollen.length;
    leeg();
    const v = await zoekKerker(x => x.type === 'veer'),
      boot = w.bewegers.filter(
        b => b.exp && b.werk && b.w === 7 && b.x0 > v.minX && b.x0 < v.maxX && b.z0 > v.minZ && b.z0 < v.maxZ,
      )[0];
    s.sim(0.1);
    boot.werk(boot, G.tijd, 1 / 30); // eerst op zijn plek van nu, dan pas erop
    s.naar(boot.mesh.position.x, boot.mesh.position.z, v.y + 0.2);
    const x0 = sp().pos.clone();
    let ver = 0,
      nat = false;
    for (let t = 0; t < 600; t++) {
      boot.werk(boot, G.tijd, 1 / 30); // dat doet normaal de tekenlus
      s.sim(1 / 30);
      ver = Math.max(ver, sp().pos.distanceTo(x0));
      nat ||= sp().pos.y < v.y - 1;
    }
    ex.sluitExpeditie();
    S().run = null;
    leeg();
    sp().onkwetsbaar = 0;
    return alles(
      ['er zakken er weg (' + laagst + ' van ' + tot + ' over)', laagst < tot && laagst >= tot / 2 - 1],
      ['na het gevecht liggen ze er weer', terug],
      ['de boot vaart ' + ver.toFixed(1) + ' meter en je blijft staan', ver > 6 && !nat],
    );
  });
  await T('verhaal: het laatste gevecht komt na de vijf platen, lawaai maakt hem kwetsbaar, en daarna is er feest', async () => {
    const vl = { ...S().vlaggen };
    S().vrij = { 0: 4, 1: 4, 2: 4, 3: 4, 4: 4 };
    S().vlaggen.einde = false;
    S().vlaggen.baasweg_4 = true;
    S().scherven = 4;
    const vroeg = ex.maakMissies()[0].doel;
    S().scherven = 5;
    const mis = ex.maakMissies()[0];
    ex.startExpeditie(mis);
    const E = ex.expeditie(),
      k = E.kamers.at(-1);
    sp().onkwetsbaar = 1e9;
    s.naar(k.begin[0], k.begin[1], k.y + 0.2);
    s.sim(2.5);
    const v = G.vijanden.find(x => x.soort === 'brombeerWakker'),
      klap = () => {
        const a = v.hp;
        sp_.schadeVijand(v, 100, { vast: true });
        return a - v.hp;
      },
      stil = klap(),
      trom = E.dingen.find(d => typeof d.tekst === 'function' && /trom/.test(d.tekst()));
    trom.doe();
    const hard = klap();
    for (let t = 0; t < 30 && !E.klaar; t++) {
      for (const x of [...G.vijanden]) if (!x.dood) sp_.schadeVijand(x, 1e9, { vast: true });
      s.sim(0.5);
    }
    const klaar = E.klaar;
    ex.eindeExpeditie('klaar');
    leeg();
    const na = ex.maakMissies()[0].doel,
      einde = S().vlaggen.einde;
    S().vlaggen = vl;
    sp().onkwetsbaar = 0;
    return alles(
      ['pas na vijf platen', vroeg !== 'slot' && mis.doel === 'slot'],
      ['stil ' + stil + ', met lawaai ' + hard, stil === 15 && hard === 100],
      ['te winnen', klaar && einde],
      ['maar één keer', na !== 'slot'],
    );
  });
  await T('stad: luchtschip in vijf stappen met de verre reis, en het erfstuk groeit mee', async () => {
    const sc = await import('../../js/schip.js'),
      er = await import('../../js/erfstuk.js');
    rijk();
    S().stad.schip = 0;
    const flessen = st_.som('flessen'),
      zonder = ex.maakMissies().some(m => m.verre);
    sc.bouwSchip();
    const extra = st_.som('flessen') - flessen;
    for (let i = 0; i < 4; i++) sc.bouwSchip();
    const zes = sc.bouwSchip(),
      reis = ex.maakMissies().find(m => m.verre);
    ex.startExpeditie(reis);
    const kan = ex.expeditie().kamers.length > 8;
    ex.sluitExpeditie();
    S().run = null;
    S().stad.gebouwen.smederij = 2;
    S().erfstuk = 0;
    er.smeedErfstuk();
    const it = () => [...S().tas, ...Object.values(S().aan)].filter(x => x?.erfstuk),
      a1 = it()[0].st.aanval;
    er.smeedErfstuk();
    const a2 = it()[0].st.aanval;
    s.level(S().level + 5);
    b.stuur('level', S().level);
    const a3 = it()[0].st.aanval,
      een = it().length === 1;
    leeg();
    S().stad.schip = 0;
    return alles(
      ['vijf stappen, niet meer', !zes && !zonder],
      ['verre reis hangt er en werkt', !!reis && kan],
      ['de kiel geeft een veldfles', extra === 1],
      ['erfstuk ' + [a1, a2, a3], a1 < a2 && a2 < a3 && een],
    );
  });
  await T('uitrusting: genoeg verschillende vormen en kleuren, en allemaal te tekenen', async () => {
    const { tekenMens } = await import('../../js/poppetjes/mens.js'),
      { WAPENS } = await import('../../js/inhoud/wapens.js'),
      { VORMEN } = await import('../../js/inhoud/vormen/index.js'),
      { SCHILDEN } = await import('../../js/inhoud/vormen/kleding.js'),
      { uiterlijk } = sp_,
      vormen = new Set(),
      kleuren = new Set(),
      cv = document.createElement('canvas');
    cv.width = cv.height = 400;
    const g = cv.getContext('2d'),
      klasse = S().klasse,
      aan = { ...S().aan };
    const per = [0, 1, 2, 3, 4].map(() => ({ n: 0, grap: 0, bont: 0, naam: 0 })); // per zeldzaamheid
    for (const kl of ['jager', 'krijger', 'magier']) {
      S().klasse = kl;
      for (let i = 0; i < 700; i++)
        for (const slot of ['wapen', 'hoofd', 'schouders', 'borst', 'handen', 'benen', 'voeten']) {
          const it = d.maakItem(slot, 10, i % 5, kl);
          const p = per[i % 5];
          p.n++;
          if (it.grap) p.grap++;
          if (it.tint) p.bont++;
          if (slot !== 'wapen' && (it.vorm || it.stijl)) p.naam++;
          vormen.add(slot + (it.vorm || it.stijl || '') + (slot === 'wapen' ? kl : ''));
          kleuren.add(it.kl + it.kl2);
          S().aan[slot] = it;
          if (i < 60 && slot === 'voeten')
            for (const rug of [false, true]) tekenMens(g, uiterlijk(), { loop: 0.3, adem: 0.2, rug });
        }
    }
    S().klasse = klasse;
    S().aan = aan;
    b.stuur('uiterlijk');
    return alles(
      [vormen.size + ' vormen', vormen.size >= 400],
      ...['zwaard', 'boog', 'staf'].map(x => ['vijftig vormen voor ' + x, Object.keys(WAPENS[x].vormen).length >= 50]),
      ...Object.entries({ ...VORMEN, schild: SCHILDEN }).map(([x, l]) => [
        'vijftig vormen voor ' + x,
        Object.values(l).filter(v => v.naam).length >= 50,
      ]),
      [kleuren.size + ' kleurstellingen', kleuren.size >= 20],
      ['gewone spullen zijn simpel', !per[0].grap && !per[0].bont && !per[0].naam],
      ['bijzondere spullen zijn nog geen grap', !per[1].grap],
      ['hoe zeldzamer, hoe gekker ' + per.map(p => Math.round((100 * p.grap) / p.n) + '%'), per[2].grap / per[2].n < 0.12],
      ['episch en legendarisch zijn het gekst', per[3].grap / per[3].n > 0.3 && per[4].grap > per[3].grap],
    );
  });
  await T('monsters: ze reageren op hoe je vecht', async () => {
    const { maakVijand } = vij,
      p = sp().pos,
      meet = (soort, ver, o, zet = {}) => {
        const v = maakVijand(soort, p.x, p.z + ver, 1, { y: p.y + 1 });
        v.richting = Math.PI; // kijkt naar jou
        v.staat = 'jaag';
        Object.assign(v, zet);
        const voor = v.hp;
        sp_.schadeVijand(v, 10, { vast: true, ...o });
        const d = voor - v.hp;
        vij.haalWeg(v);
        return d;
      };
    return alles(
      ['schild van voren', meet('deurdrager', 3, {}) === 2],
      ['schild van achteren', meet('deurdrager', 3, {}, { richting: 0 }) === 10],
      ['schild terwijl hij uithaalt', meet('deurdrager', 3, {}, { staat: 'aanval' }) === 10],
      ['kopschot gaat eroverheen', meet('grafwachter', 12, { kop: true }) === 10],
      ['stekels op', meet('stekelrug', 2, {}, { ritme: 5.8 - (G.tijd % 5.8) + 0.1 }) === 4],
      ['stekels plat', meet('stekelrug', 2, {}, { ritme: 5.8 - (G.tijd % 5.8) + 3 }) === 10],
      ['spiegel van ver', meet('spiegelkrab', 15, {}) === 3],
      ['spiegel dichtbij', meet('spiegelkrab', 4, {}) === 10],
      ['vuur', meet('vuurvreter', 6, { vuur: true }) === 4 && meet('vuurvreter', 6, { ijs: true }) === 16],
      ['ijs', meet('ijsbrok', 6, { vuur: true }) === 16 && meet('ijsbrok', 6, { ijs: true }) === 3],
    );
  });
  await T('stad: een pronkstuk kopen kost hout en steen en blijft staan', async () => {
    const pr = await import('../../js/pronk.js'),
      { PRONKSTUKKEN } = await import('../../js/inhoud/pronkstukken.js');
    S().stad.pronk = {};
    S().voorraad.hout = 39;
    const arm = pr.koopPronk('vlaggenmast');
    S().voorraad.hout = 45;
    const kan = pr.koopPronk('vlaggenmast'),
      dubbel = pr.koopPronk('vlaggenmast');
    S().vlaggen.baasweg_0 = false;
    S().voorraad.steen = S().voorraad.hout = 500;
    const dicht = pr.koopPronk('beeld_goblinbaas');
    S().vlaggen.baasweg_0 = true;
    const open = pr.koopPronk('beeld_goblinbaas');
    leeg();
    return alles(
      ['te weinig hout', !arm],
      ['gekocht', kan && !!S().stad.pronk.vlaggenmast],
      ['niet nog een keer', !dubbel],
      ['beeld pas na de baas', !dicht && open],
      ['prijzen kloppen', S().voorraad.steen === 500 - PRONKSTUKKEN.beeld_goblinbaas.prijs.steen],
    );
  });
  await T('expedities: neergaan kost de helft, veilig terug houdt alles, eerst veldflessen dan drankjes uit je tas', () => {
    S().vrij = { 0: 1 };
    S().voorraad.hout = 0;
    ex.startExpeditie(missie({}));
    st_.krijgStof('hout', 10);
    const dr0 = S().run.drank;
    S().tas = S().tas.filter(t => !(t.spul || '').startsWith('drank'));
    S().tas.push({ spul: 'drank1', n: 2 });
    const inTas0 = 2;
    sp().hp = 1;
    let n = 0;
    for (let i = 0; i < 9; i++) {
      sp().drankCd = 0;
      sp().hp = 1;
      I.druk.drank = true;
      s.sim(0.1);
      if (sp().hp > 1) n++;
    }
    ex.eindeExpeditie('neer');
    leeg();
    const naNeer = S().voorraad.hout;
    S().voorraad.hout = 0;
    ex.startExpeditie(missie({}));
    st_.krijgStof('hout', 10);
    ex.eindeExpeditie('terug');
    leeg();
    return alles(
      ['neer: 10 hout wordt ' + naNeer, naNeer === 5],
      ['terug: houdt ' + S().voorraad.hout, S().voorraad.hout === 10],
      ['veldflessen ' + dr0 + ', daarna de ' + inTas0 + ' uit je tas, samen ' + n, n === dr0 + inTas0 && dr0 >= 3],
      ['tas is leeg gedronken', !S().tas.some(t => (t.spul || '').startsWith('drank'))],
    );
  });
  await T('expedities: gevaar vrijspelen (twee keer halen), baas op gevaar 4, kerker van de dag, records', () => {
    S().vrij = { 0: 2 };
    S().winst = {};
    S().vlaggen.baasweg_0 = false;
    S().vlaggen.handlanger_0 = true;
    S().dagKlaar = null;
    S().records = {};
    const win = () => {
      const mis = ex.maakMissies()[0];
      ex.startExpeditie(mis);
      ex.expeditie().klaar = true;
      S().speeltijd += 90;
      ex.eindeExpeditie('klaar');
      leeg();
      return mis;
    };
    win();
    const na1 = S().vrij[0];
    win();
    const na2 = S().vrij[0];
    S().vrij = { 0: 4 };
    const baas = ex.maakMissies()[0].doel;
    S().vrij = { 0: 3 };
    const geenBaas = ex.maakMissies()[0].doel;
    const dag = ex.maakMissies()[3],
      g1 = dag.goud;
    ex.startExpeditie(dag);
    ex.expeditie().klaar = true;
    S().speeltijd += 70;
    ex.eindeExpeditie('klaar');
    leeg();
    const g2 = ex.maakMissies()[3].goud;
    return alles(
      ['na één keer nog gevaar ' + na1, na1 === 2],
      ['na twee keer gevaar ' + na2, na2 === 3],
      ['baas op 4', baas === 'baas' && geenBaas !== 'baas'],
      ['dag: dubbel goud één keer (' + g1 + ' daarna ' + g2 + ')', g1 === g2 * 2],
      ['dag telt niet voor vrijspelen', S().vrij[0] === 3],
      ['record bewaard', Object.keys(S().records).length >= 1],
    );
  });
  await T('expedities: zegens werken, eigenaardigheden gelden', () => {
    S().vrij = { 0: 5 };
    s.level(10);
    ex.startExpeditie(missie({}));
    const s0 = sp().stats.schade,
      l0 = sp().stats.maxLeven;
    ex.neemZegen('schade');
    ex.neemZegen('leven');
    ex.neemZegen('driesprong');
    const st = sp().stats;
    const namen = Object.keys(ZEGENS).length;
    ex.sluitExpeditie();
    S().run = null;
    const mis = missie({ eigen: true });
    let droog = null;
    for (let z = 0; z < 300 && !droog; z += 7) {
      const k = missie({ eigen: true, zaad: z });
      if (k && (k.eigen === 'droog' || k.eigen2 === 'droog')) droog = k;
    }
    let dr = -1;
    if (droog) {
      ex.startExpeditie(droog);
      dr = S().run.drank;
      ex.sluitExpeditie();
      S().run = null;
    }
    return alles(
      ['schade ' + s0.toFixed(2) + ' naar ' + st.schade.toFixed(2), st.schade > s0 * 1.1],
      ['leven omhoog', st.maxLeven > l0 * 1.15],
      ['derde sprong', !!st.effecten.has('driesprong')],
      [namen + ' zegens', namen >= 15],
      ['missie met eigenaardigheid op gevaar 5', !!mis],
      ['droogte geeft 1 drankje', dr === 1 || !droog],
    );
  });
  await T('kerkers: niets verschijnt in een muur of zuil, elk kristal is te pakken', async () => {
    const w = await samen('wereld/land', 'wereld/botsing');
    let kerkers = 0,
      kristal = 0,
      monsters = 0;
    const mis_ = [];
    for (let wd = 0; wd < 5; wd++) {
      S().vrij = { [wd]: 3 };
      for (let z = 1; z <= 3; z++) {
        S().missieZaad = z + wd * 50;
        for (const mis of ex.maakMissies().slice(0, 3)) {
          ex.startExpeditie(mis);
          leeg();
          const E = ex.expeditie();
          kerkers++;
          const waar = (x, z_) => E.kamers.find(k => k.binnen(x, z_, 0))?.type;
          for (const r of E.rapers) {
            const vast = w.zitVast(r.x, r.z, r.y - 0.1, 0.4, 1.2);
            if (r.wat === 'kristal') kristal++;
            if (vast || (r.wat === 'kristal' && w.grond(r.x, r.z, r.y + 1.2, 1.5).y < r.y - 1.5))
              mis_.push(r.wat + ' in ' + waar(r.x, r.z));
          }
          for (const p of E.potten) if (w.zitVast(p.x, p.z, p.y, 0.5, 1)) mis_.push('pot in ' + waar(p.x, p.z));
          for (const k of E.kamers)
            for (const [soort, x, z_, o] of k.wacht) {
              const v = vij.maakVijand(soort, x, z_, 5, { y: (o.y ?? k.y) + 1, kerkerVan: 'expeditie', vloerY: k.y, ...o });
              monsters++;
              if (w.zitVast(v.pos.x, v.pos.z, v.pos.y - (v.def.vlieg || 0), v.def.r * v.schaal * 0.6 - 0.02, 1.4))
                mis_.push(soort + ' in ' + k.type);
            }
          vij.wisVijanden();
          ex.eindeExpeditie('terug');
          leeg();
        }
      }
    }
    return [
      mis_.length === 0,
      `${kerkers} kerkers, ${kristal} kristallen, ${monsters} monsters, vast: ${mis_.slice(0, 6).join(', ') || 'niets'}`,
    ];
  });
  await T('kerkers: golven, cijfer per kamer, reeks, potten en vaten, hartjes, kaartje', () => {
    S().vrij = { 0: 3 };
    let E, k;
    for (let z = 1; z < 60; z++) {
      const mis = missie({ zaad: z * 3 });
      ex.startExpeditie(mis);
      E = ex.expeditie();
      k = E.kamers.find(k => k.soort === 'gevecht' && k.wacht.filter(w => !w[3].meteen).length >= 5);
      if (k && E.potten.some(p => p.knal) && E.potten.some(p => !p.knal)) break;
      ex.sluitExpeditie();
      S().run = null;
      k = null;
    }
    if (!k) return 'geen geschikte kamer';
    s.naar(k.begin[0], k.begin[1], k.y + 0.2);
    s.sim(0.3);
    const meteen = G.vijanden.length;
    s.sim(1.8);
    const eerste = G.vijanden.filter(v => !v.dood).length,
      wachtend = k.komt.length;
    const lev = () => G.vijanden.filter(v => !v.dood && !v.weg);
    while (lev().length > 2) sp_.schadeVijand(lev()[0], 1e7, { vast: true });
    s.sim(2.6);
    const tweede = k.komt.length === 0 && lev().length >= 3,
      tweedeInfo = ' (wacht ' + k.komt.length + ', leeft ' + lev().length + ', laat ' + k.komt.filter(o => o.laat).length + ')';
    const reeks = S().run.reeks;
    const pot = E.potten.find(p => !p.knal),
      n0 = E.potten.length,
      g0 = S().goud + (S().voorraad.hout || 0) + (S().voorraad.steen || 0) + E.rapers.length;
    s.naar(pot.x - 0.9, pot.z, pot.y + 0.2);
    sp().rolCd = 0;
    I.houd.op = true;
    G.cam.yaw = Math.PI / 2;
    I.druk.rol = true;
    s.sim(0.4);
    I.houd.op = false;
    const potWeg = E.potten.length < n0;
    const vat = E.potten.find(p => p.knal);
    const doel = lev()[0];
    if (doel) {
      doel.pos.x = vat.x + 1;
      doel.pos.z = vat.z;
      doel.verdoofd = 4;
    }
    const hp = doel ? doel.hp : 0;
    s.naar(vat.x - 1.1, vat.z, vat.y + 0.2);
    sp().rolCd = 0;
    G.cam.yaw = Math.PI / 2;
    I.houd.op = true;
    I.druk.rol = true;
    s.sim(0.25);
    I.houd.op = false;
    s.naar(vat.x - 12, vat.z, vat.y + 0.2);
    s.sim(1.5);
    const knal = !E.potten.includes(vat) && (!doel || doel.hp < hp);
    ruimKamer();
    s.sim(1.5);
    const cijfer = S().run.cijfers;
    leeg();
    const kaart = typeof s.kerkers.expeditie.tekenKaart === 'function';
    return alles(
      ['eerst een waarschuwing (meteen ' + meteen + ')', meteen < eerste],
      ['eerste golf ' + eerste + ', ' + wachtend + ' wachten', wachtend > 0],
      ['tweede golf komt' + tweedeInfo, tweede],
      ['reeks telt (' + reeks + ')', reeks >= 2],
      ['pot kapot', potWeg],
      ['vat ontploft en raakt', knal],
      ['cijfer ' + cijfer, /[SAB]/.test(cijfer || '')],
      ['kaartje', kaart],
    );
  });

  // ------------------------------------------------------------------ de stad
  await T('stad: bewoners komen in vaste volgorde terug, het eiland groeit, vlotten liggen op hun plek', async () => {
    S().stad.bewoners = {};
    S().stad.gebouwen = {};
    S().gunst = 0;
    S().scherven = 0;
    b.stuur('stats');
    await wacht(600);
    leeg();
    const g0 = sch.groei(),
      y0 = w.hoogte(41, 204);
    b.stuur('bewonerVrij');
    const eerste = Object.keys(S().stad.bewoners)[0];
    b.stuur('bewonerVrij');
    b.stuur('bewonerVrij');
    b.stuur('expeditieEinde', {});
    await wacht(900);
    leeg();
    const g1 = sch.groei(),
      y1 = w.hoogte(41, 204);
    const v = sch.vlotPlek('boerderij'),
      vs = sch.vlotPlek('steiger');
    s.naar(v.x, v.z, v.y + 0.3);
    s.sim(0.5);
    const opVlot = sp().opGrond && Math.abs(sp().pos.y - v.y) < 0.3;
    s.naar(vs.x, vs.z, vs.y + 0.3);
    s.sim(0.5);
    const opVis = sp().opGrond && Math.abs(sp().pos.y - vs.y) < 0.3;
    I.houd.op = true;
    G.cam.yaw = Math.PI / 2;
    s.sim(4);
    I.houd.op = false;
    const nietInZee = sp().pos.x < vs.x + vs.w / 2 + 0.6;
    return alles(
      ['eerste is de smid', eerste === 'smid'],
      ['groei ' + g0 + ' naar ' + g1, g1 === g0 + 1],
      ['land erbij (' + y0.toFixed(1) + ' naar ' + y1.toFixed(1) + ')', y1 > 0 && y1 > y0 + 0.5],
      ['boerderijvlot draagt', opVlot],
      ['visvlot draagt', opVis],
      ['niet de zee in', nietInZee],
    );
  });
  await T('stad: alle gebouwen tot niveau 5, met de juiste eisen en bonussen', async () => {
    rijk();
    S().stad.gebouwen = {};
    S().stad.bewoners = {};
    const zonder = sb.magBouwen('smederij');
    for (const id of bw.VERMIST) S().stad.bewoners[id] = true;
    const s0 = sp().stats.schade;
    const grens0 = sb.bouwGrens('huis');
    for (let r = 0; r < 6; r++)
      for (const id in sb.GEBOUWEN)
        if (st_.geb(id) < 5 && st_.geb(id) < sb.bouwGrens(id) && sd.betaal(sb.bouwKost(id))) sb.bouw(id);
    await wacht(500);
    leeg();
    b.stuur('stats');
    const lv = Object.keys(sb.GEBOUWEN).map(st_.geb);
    const k1 = sb.bouwKost('huis');
    return alles(
      ['smederij pas na de smid', zonder === false],
      ['eerst het stadhuis (grens ' + grens0 + ')', grens0 === 1],
      ['alle ' + lv.length + ' op 5', lv.length === (metBotto ? 12 : 11) && lv.every(x => x === 5)],
      ['oefenveld: schade ' + s0.toFixed(2) + ' naar ' + sp().stats.schade.toFixed(2), sp().stats.schade > s0 * 1.15],
    );
  });
  await T('stad: bewegingen leren kost iets en heeft een level nodig', () => {
    S().moves = {};
    s.level(1);
    S().goud = 0;
    const arm = sd.betaal(sd.MOVES.dubbel.kost);
    rijk();
    const levels = Object.values(sd.MOVES)
      .map(x => x.lvl)
      .join(',');
    return alles(
      ['zonder goud lukt het niet', arm === false],
      ['levels ' + levels, levels === '2,4,6,8,11,14,17'],
      ['zeven bewegingen', Object.keys(sd.MOVES).length === 7],
    );
  });
  await T('stad: Altaar van de Schildpad geeft gunst en laat het eiland groeien', async () => {
    rijk();
    S().gunst = 0;
    S().stad.gebouwen = {};
    S().stad.bewoners = {};
    b.stuur('stats');
    await wacht(500);
    const g0 = sch.groei(),
      l0 = sp().stats.maxLeven,
      k0 = sb.offerKost().goud;
    for (let i = 0; i < 5; i++) {
      sd.betaal(sb.offerKost());
      sb.offer();
    }
    await wacht(600);
    leeg();
    return alles(
      ['gunst 5', sb.gunst() === 5],
      ['leven omhoog', sp().stats.maxLeven > l0],
      ['wordt duurder', sb.offerKost().goud > k0],
      ['eiland groeit', sch.groei() === g0 + 1],
    );
  });

  // ------------------------------------------------------------------ ambachten
  await T('ambachten: zaaien en oogsten, mijn, vissen met aas, koken werkt op de expeditie, smeden', async () => {
    rijk();
    for (const x of ['boer', 'borin', 'wilma', 'smid']) S().stad.bewoners[x] = true;
    S().stad.gebouwen = { stadhuis: 5, boerderij: 2, mijn: 2, steiger: 2, keuken: 2, smederij: 2 };
    S().akkers = [];
    S().aders = {};
    S().eten = {};
    S().ambacht = {};
    S().aasOp = -1;
    b.stuur('bewonerVrij_');
    b.stuur('eilandGroeit');
    sb.bouw('boerderij');
    await wacht(600);
    leeg();
    const ak = G.dingen.filter(x => String(x.id).startsWith('akker'));
    sb.zaai(0, 'tarwe');
    const nogNiet = ak[0].tekst();
    S().expedities = (S().expedities || 0) + 2;
    ak[0].doe(ak[0]);
    const tarwe = sb.eten('tarwe');
    const ad = G.dingen.filter(x => String(x.id).startsWith('ader'));
    const st0 = S().voorraad.steen;
    ad[0].doe(ad[0]);
    const steen = S().voorraad.steen > st0;
    ad[0].doe(ad[0]);
    const leegAder = S().voorraad.steen;
    let worpen = 0;
    while (sb.aas() > 0 && worpen < 60) {
      sb.visVangst(1);
      worpen++;
    }
    const vis = sb.eten('voorn') + sb.eten('snoek') + sb.eten('goudvis') + sb.eten('laars');
    S().eten.tarwe = 9;
    const gekookt = sb.kook('brood');
    S().vrij = { 0: 1 };
    ex.startExpeditie(missie({}));
    const zegen = S().run.zegens.leven;
    ex.sluitExpeditie();
    S().run = null;
    const it = S().aan.wapen;
    it.plus = 0;
    sb.versterk(it);
    sb.versterk(it);
    sb.versterk(it);
    sb.versterk(it);
    return alles(
      ['akkers ' + ak.length, ak.length >= 8],
      ['groeit eerst (' + nogNiet.slice(0, 22) + ')', /nog/.test(nogNiet)],
      ['oogst ' + tarwe + ' tarwe', tarwe >= 3],
      ['ader geeft steen', steen],
      ['lege ader geeft niets', S().voorraad.steen === leegAder],
      ['aas op na ' + worpen, worpen === sb.aasMax()],
      ['vis gevangen ' + vis, vis > 0],
      ['brood gekookt', gekookt],
      ['maaltijd werkt op expeditie', zegen >= 1],
      ['versterken stopt bij de smederij (+' + it.plus + ')', it.plus === sb.versterkMax()],
    );
  });
  await T('ambachten: mijlpalen op niveau 3, 5 en 8', () => {
    S().ambacht = {};
    const voor = sb.perk('vissen', 3);
    for (let i = 0; i < 60; i++) sb.ambXp('vissen', 20);
    leeg();
    const perks = Object.values(sb.PERKS).every(l => l.length === 3 && l.map(x => x[0]).join() === '3,5,8');
    return alles(
      ['eerst niet', voor === false],
      ['na oefenen niveau ' + sb.ambLvl('vissen'), sb.perk('vissen', 8)],
      ['vijf ambachten met elk drie mijlpalen', perks && Object.keys(sb.PERKS).length === 5],
    );
  });

  // ------------------------------------------------------------------ Botto
  await T('Botto: een punt per level zonder iets te kopen, drie takken doen hun werk, rol, band, geheugen, logboek', async () => {
    const B = mt.B();
    Object.assign(B, { lvl: 1, xp: 0, punten: 1, geheugen: 0, log: [], zelfKiezen: false });
    B.band = { lvl: 1, xp: 0 };
    S().stad.gebouwen.werkplaats = 0;
    leer({});
    const sch0 = mt.bottoSchade();
    while (B.lvl < 12) mt.bottoXp(mt.bottoXpNodig(B.lvl));
    leeg();
    const punten = B.punten,
      sch1 = mt.bottoSchade();
    B.zelfKiezen = true;
    const gekozen = mt.bottoKiest().length;
    B.zelfKiezen = false;
    st_.wisBoom('botto');
    const terug = B.punten;
    mt.bandXp(200);
    leeg();
    const band = B.band.lvl,
      g = mt.vindGeheugen();
    leeg();
    s.level(15);
    s.uitrusten(1);
    S().vrij = { 0: 2 };
    const uitk = {};
    for (const [tak, ids] of Object.entries({
      tank: ['b_lok', 'b_lijf', 'b_schil', 'b_terug', 'b_koepel'],
      healer: ['b_pleister', 'b_veld', 'b_drank', 'b_hart', 'b_opwek'],
      schade: ['b_dubbel', 'b_knal', 'b_merk', 'b_bom', 'b_over'],
    })) {
      leer(Object.fromEntries(ids.map(id => [id, 2])));
      ex.startExpeditie(missie({ zaad: 11 }));
      const E = ex.expeditie(),
        k = E.kamers.find(k => k.soort === 'gevecht');
      s.naar(k.begin[0], k.begin[1], k.y + 0.2);
      s.sim(2.2);
      G.makker.neer = false;
      sp().hp = sp().stats.maxLeven * 0.3;
      sp().onkwetsbaar = 99; // de speler staat stil; het gaat hier om wat Botto doet
      const hp0 = sp().hp,
        lijst = [...G.vijanden],
        v0 = lijst.reduce((a, v) => a + v.hp, 0);
      let gelokt = false;
      for (let i = 0; i < 100; i++) {
        s.sim(0.1);
        gelokt ||= G.vijanden.some(v => v.lokT > G.tijd);
      }
      const schade = v0 - lijst.reduce((a, v) => a + Math.max(0, v.hp), 0);
      uitk[tak + ' (' + Math.round(schade) + ' schade)'] =
        mt.bottoRol()?.id === tak && (tak === 'healer' ? sp().hp > hp0 : tak === 'tank' ? gelokt : schade > 0);
      sp().onkwetsbaar = 0;
      ex.eindeExpeditie('terug');
      leeg();
      await wacht(50);
    }
    leer({});
    return alles(
      ['twaalf levels, twaalf punten', punten === 12],
      ['wordt vanzelf sterker', sch1 > sch0 * 1.7],
      ['kiest zelf ' + gekozen, gekozen === 12],
      ['alles terug', terug === 12],
      ['band ' + band, band >= 3],
      ['geheugenkaart', g && B.geheugen === 1],
      ['logboek ' + B.log.length, B.log.length >= 3],
      ...Object.entries(uitk).map(([k, v]) => [k + ' doet zijn werk', v]),
    );
  });
  await T('Botto: gedrag instellen en een wens per expeditie', async () => {
    const B = mt.B();
    B.gedrag = { houding: 'rustig', doel: 'mijn', kracht: 'nooit' };
    S().vrij = { 0: 1 };
    ex.startExpeditie(missie({}));
    const wens = S().run.wens,
      tekst = mt.wensTekst();
    ex.sluitExpeditie();
    S().run = null;
    B.gedrag = { houding: 'aanval', doel: 'mijn', kracht: 'altijd' };
    const keuzes = Object.values(mt.GEDRAG)
      .map(l => l.length)
      .join(',');
    return alles(
      ['wens: ' + tekst.slice(0, 40), !!wens && tekst.length > 8],
      ['gedrag ' + keuzes + ' keuzes', keuzes === '3,4,3'],
    );
  });

  // ------------------------------------------------------------------ uitrusting
  await T('uitrusting: sets met bonus, licht en zwaar, vervloekt, versterken telt mee', () => {
    S().klasse = 'krijger';
    s.level(20);
    S().aan = { wapen: d.maakItem('wapen', 20, 1, 'krijger') };
    b.stuur('stats');
    const st0 = sp().stats;
    for (const slot of ['hoofd', 'schouders', 'borst', 'handen', 'benen', 'voeten'])
      S().aan[slot] = d.verrijk(d.maakItem(slot, 20, 2, 'krijger'), 'berg', { setKans: 1 });
    b.stuur('stats');
    const e = sp().stats.effecten;
    const zes = sp().stats.sets.berg === 6 && e.has('doorn') && sp().stats.schade > 1.19;
    const gew = Object.values(S().aan).some(x => x.gewicht);
    let vl = null;
    for (let i = 0; i < 40 && !vl; i++) {
      const it = d.verrijk(d.maakItem('borst', 20, 2, 'krijger'), 'berg', { vloek: 1 });
      if (it.vloek) vl = it;
    }
    const gewoon = d.maakItem('borst', 20, 2, 'krijger');
    const a0 = sp().stats.aanval;
    S().aan.wapen.plus = 5;
    b.stuur('stats');
    return alles(
      ['zes stukken: doorn en 20% schade', zes],
      ['lichte of zware stukken komen voor', gew],
      ['vervloekt is sterker en heeft een nadeel', !!vl && !!d.VLOEK[vl.vloek] && /Vervloekt/.test(vl.naam)],
      ['+5 op het wapen: aanval ' + a0 + ' naar ' + sp().stats.aanval, sp().stats.aanval > a0],
    );
  });
  await T('uitrusting: alle mantels en amuletten doen iets, zweven en groter worden werken echt', () => {
    s.level(12);
    const mis = [];
    for (const id of Object.keys(d.RELIKWIE)) {
      const r = d.maakRelikwie(id, 12);
      S().aan = { wapen: S().aan.wapen || d.maakItem('wapen', 12, 1, 'krijger'), [r.slot]: r };
      b.stuur('stats');
      if (!d.RELIKWIE[id].per && !d.RELIKWIE[id].tegenstoot && !sp().stats.effecten.has(r.effect)) mis.push(id);
    }
    S().moves = { dubbel: 1 };
    S().aan.mantel = d.maakRelikwie('zweef', 12);
    delete S().aan.amulet;
    b.stuur('stats');
    oefen();
    const val = houd => {
      oefen();
      I.druk.spring = true;
      stap(15);
      I.druk.spring = true;
      stap(22);
      I.houd.spring = houd;
      let t = 0;
      stap(200, () => {
        if (!sp().opGrond) t++;
      });
      I.houd.spring = false;
      return t;
    };
    const los_ = val(false),
      zweef = val(true);
    thuis();
    S().aan.amulet = d.maakRelikwie('reus', 12);
    b.stuur('stats');
    s.sim(0.3);
    const groot = sp_.plaatje.f;
    delete S().aan.amulet;
    delete S().aan.mantel;
    b.stuur('stats');
    s.sim(0.3);
    return alles(
      [Object.keys(d.RELIKWIE).length + ' stukken hebben een effect', mis.length === 0],
      ['zweven duurt langer (' + los_ + ' tegen ' + zweef + ' beeldjes)', zweef > los_ * 1.4],
      ['reus is groter', groot > 1.1 && sp_.plaatje.f === 1],
    );
  });
  await T('uitrusting: runen in vakjes, kleedkamer, verf', () => {
    s.level(20);
    S().klasse = 'krijger';
    const it = d.maakItem('borst', 20, 3, 'krijger'),
      wit = d.maakItem('borst', 20, 0, 'krijger');
    S().tas.push(it);
    st_.trekAan(it);
    b.stuur('stats');
    const s0 = sp().stats.schade;
    it.runen = ['kracht', 'vuur'];
    b.stuur('stats');
    const rune = sp().stats.schade > s0 * 1.05 && sp().stats.effecten.has('brand');
    const it2 = d.verrijk(d.maakItem('borst', 20, 2, 'krijger'), 'woud', { setKans: 1 });
    S().tas.push(it2);
    st_.trekAan(it2);
    const kast = (S().kast.borst || []).length;
    S().mom = { borst: 0 };
    const look = sp_.uiterlijk().shirt;
    S().mom = {};
    S().verf = '#ff5757';
    const verf = sp_.uiterlijk().shirt;
    S().verf = null;
    return alles(
      [
        'zeldzaam stuk heeft ' + d.runeVakken(it) + ' vakjes, gewoon ' + d.runeVakken(wit),
        d.runeVakken(it) === 2 && d.runeVakken(wit) === 0,
      ],
      ['runen werken', rune],
      ['kleedkamer onthoudt ' + kast + ' uiterlijken', kast >= 2],
      ['ander uiterlijk gekozen', look === S().kast.borst[0].kl],
      ['verf', verf === '#ff5757'],
    );
  });
  await T('huis: meubels geven hun bonus', () => {
    S().meubels = {};
    s.level(10);
    b.stuur('stats');
    const l0 = sp().stats.maxLeven,
      sn0 = sp().stats.snelheid;
    S().meubels = { kachel: true, tapijt: true, plank: true };
    S().vlaggen.baasweg_0 = S().vlaggen.baasweg_1 = true;
    b.stuur('stats');
    const st = sp().stats;
    S().meubels = {};
    return alles(
      ['kachel: leven ' + l0 + ' naar ' + st.maxLeven, st.maxLeven > l0],
      ['tapijt: sneller', st.snelheid > sn0],
      ['trofeeënplank: schade ' + st.schade.toFixed(2), st.schade >= 1.05],
      ['acht meubels', Object.keys(d.MEUBELS).length === 8],
    );
  });

  // ------------------------------------------------------------------ poppetje, opslaan, geluid, schermen
  await T('poppetje: ontwerpscherm maakt een eigen uiterlijk met naam', () => {
    let res = null;
    return new Promise(async klaar => {
      const sc = await m('ui/schermen/poppetje');
      sc.ontwerpScherm(o => {
        res = o;
      });
      await wacht(200);
      document.querySelector('#oGok').click();
      document.querySelector('#oNaam').value = 'Test Tor';
      document.querySelector('[aria-label="Huid volgende"]').click();
      await wacht(100);
      document.querySelector('#oKlaar').click();
      await wacht(100);
      leeg();
      klaar(alles(['naam', res && res.naam === 'Test Tor'], ['uiterlijk', res && !!res.look.huid && !!res.look.haarStijl]));
    });
  });
  await T('opslaan: bewaren en laden, meerdere standen naast elkaar', () => {
    const oud = st_.slot,
      naam = S().naam;
    S().goud = 4242;
    st_.bewaar();
    const a = st_.lokaleStand(oud);
    st_.zetLokaleStand('proef_test', { ...a, goud: 7, naam: 'Ander' });
    const lijst = st_.lokaleSlots();
    const b_ = st_.lokaleStand('proef_test');
    try {
      localStorage.removeItem('bottopia-spel-2-proef_test');
    } catch (e) {}
    return alles(
      ['bewaard met tijdstip', a && a.goud === 4242 && a.bewaard > 0],
      ['tweede stand staat ernaast', lijst.includes('proef_test') && b_.goud === 7 && st_.lokaleStand(oud).goud === 4242],
      ['opruimen', !st_.lokaleSlots().includes('proef_test')],
    );
  });
  await T('geluid: elk gebruikt geluid bestaat, elk monster en elke dorpeling heeft een stem', async () => {
    const namen = new Set(gel.SFX_NAMEN);
    const bestanden = performance
      .getEntriesByType('resource')
      .map(r => r.name)
      .filter(n => /\/js\/.*\.js/.test(n));
    const bron = await Promise.all([...new Set(bestanden)].map(async n => (await fetch(n)).text()));
    const gebruikt = new Set();
    for (const t of bron) for (const x of t.matchAll(/sfx\('(\w+)'/g)) gebruikt.add(x[1]);
    const mist = [...gebruikt].filter(n => !namen.has(n) && ![...namen].some(x => x.startsWith(n)));
    const zonder = Object.keys(mon.MONSTERS).filter(k => !mon.MONSTERS[k].pop && !namen.has(mon.MONSTERS[k].stem));
    return alles(
      [gebruikt.size + ' gebruikte geluiden bestaan' + (mist.length ? ' behalve ' + mist.join(',') : ''), mist.length === 0],
      ['monsters zonder stem: ' + (zonder.join(',') || 'geen'), zonder.length === 0],
      ['vier babbelstemmen', ['babbelA', 'babbelB', 'babbelC', 'babbelD'].every(n => namen.has(n))],
    );
  });
  await T('vechten: de grondklap landt altijd op vaste grond, nooit in een afgrond', () => {
    S().klasse = 'krijger';
    s.level(30);
    let n = 0,
      fout = 0,
      gevonden = false;
    for (let z = 1; z < 40 && !gevonden; z++) {
      S().missieZaad = z;
      for (const mis of ex.maakMissies().slice(0, 3)) {
        if (gevonden) break;
        ex.startExpeditie(mis);
        const E = ex.expeditie(),
          k = E.kamers.find(k => k.type === 'eilanden');
        if (k) {
          gevonden = true;
          s.naar(...k.p(1, k.def.rIn < 0 ? 3 : k.def.rIn), k.y + 0.2);
          s.sim(0.3);
          const p0 = sp().pos.clone();
          for (let i = 0; i < 12; i++) {
            s.naar(p0.x, p0.z, p0.y);
            G.cam.yaw = (i / 12) * Math.PI * 2;
            G.cam.pitch = 0.45;
            sp().cd.grondklap = 0;
            sp().kanaal = null;
            sp().bron = 999;
            s.sim(dt, dt);
            I.druk.v3 = true;
            s.sim(dt, dt);
            const kn = sp().kanaal;
            if (kn && kn.soort === 'klap') {
              n++;
              const g = w.grond(kn.naar.x, kn.naar.z, kn.naar.y + 1, 1.5).y;
              if (Math.abs(kn.naar.y - p0.y) > 4 || Math.abs(g - kn.naar.y) > 0.6) fout++;
            }
          }
        }
        sp().kanaal = null;
        ex.sluitExpeditie();
        S().run = null;
      }
    }
    return alles(
      ['eilandenkamer gevonden', gevonden],
      [n + ' sprongen gemeten', n >= 6],
      ['geen landing in de afgrond (' + fout + ' fout)', fout === 0],
    );
  });
  await T('kerker: een dichtvallende deur klemt de speler nooit', () => {
    S().klasse = 'avonturier';
    s.level(1);
    S().vrij = { 0: 2 };
    const TG = 4,
      bo = G.makker,
      inDeur = (k, p, r) =>
        k.deuren.some(
          b =>
            b.aan &&
            p.x > b.minX - r &&
            p.x < b.maxX + r &&
            p.z > b.minZ - r &&
            p.z < b.maxZ + r &&
            p.y < b.maxY &&
            p.y + 1.8 > b.minY,
        ),
      binnen = (k, p) => k.binnen(p.x, p.z, TG);
    let n = 0,
      open_ = 0,
      klem = 0,
      buiten = 0,
      bKlem = 0,
      bBuiten = 0,
      net = 0,
      terug = 0;
    const soorten = new Set();
    for (const z of [1, 7]) {
      S().missieZaad = z;
      for (const mis of ex.maakMissies().slice(0, 3)) {
        ex.startExpeditie(mis);
        s.onsterfelijk();
        S().bottoVolg = true;
        const E = ex.expeditie();
        for (const k of E.kamers) {
          if (!k.def.slot || k.def.rIn < 0) continue;
          n++;
          soorten.add(k.type);
          const D = k.p(0, k.def.rIn),
            [vx, vz] = k.voor,
            stil = n % 2 === 0;
          // lopend door de deuropening naar binnen, Botto loopt achter je; om en om doorlopen of meteen stilstaan als de deur valt
          los();
          s.naar(D[0] - vx * 4.5, D[1] - vz * 4.5, k.y + 0.2);
          bo?.pos.set(D[0] - vx * 8, k.y + 0.2, D[1] - vz * 8);
          G.cam.yaw = k.yaw;
          s.sim(0.2, dt);
          let dicht = false;
          stap(300, () => {
            dicht = k.deuren[0].aan;
            I.houd.op = !(dicht && stil);
            if (dicht) {
              if (inDeur(k, sp().pos, 0.45)) klem++;
              if (bo && inDeur(k, bo.pos, 0.4)) bKlem++;
            }
          });
          los();
          if (!dicht) {
            open_++;
            continue;
          }
          if (!binnen(k, sp().pos)) buiten++;
          if (bo && !binnen(k, bo.pos)) bBuiten++;
          // achteruit lopen: de dichte deur houdt je binnen
          G.cam.yaw = k.yaw + Math.PI;
          s.naar(D[0] + vx * 3.2, D[1] + vz * 3.2, k.y + 0.2);
          I.houd.op = true;
          stap(40);
          los();
          if (!binnen(k, sp().pos) || inDeur(k, sp().pos, 0.45)) terug++;
          // vangnet: sta je toch midden in een dichte deur (ingang of uitgang), dan sta je een tel later vrij in de kamer, Botto ook
          for (const b of k.deuren) {
            const x = (b.minX + b.maxX) / 2,
              z_ = (b.minZ + b.maxZ) / 2;
            s.naar(x, z_, b.minY + 0.2);
            bo?.pos.set(x + 0.3, b.minY + 0.2, z_ + 1);
            stap(2);
            if (inDeur(k, sp().pos, 0.45) || !binnen(k, sp().pos) || (bo && (inDeur(k, bo.pos, 0.4) || !binnen(k, bo.pos))))
              net++;
          }
          s.naar(k.begin[0], k.begin[1], k.y + 0.2);
          s.sim(0.2);
          ruimKamer();
          s.sim(0.5);
          leeg();
        }
        ex.sluitExpeditie();
        S().run = null;
      }
    }
    return alles(
      [n + ' gevechtskamers (' + [...soorten].join(', ') + ')', n >= 6 && soorten.size >= 2],
      ['de deuren vallen dicht (' + open_ + ' bleven open)', open_ === 0],
      ['speler nooit in een deur (' + klem + ' beeldjes klem)', klem === 0],
      ['speler staat binnen (' + buiten + ' buiten)', buiten === 0],
      ['Botto nooit in een deur (' + bKlem + ')', bKlem === 0],
      ['Botto staat binnen (' + bBuiten + ' buiten)', bBuiten === 0],
      ['achteruit kom je er niet meer uit (' + terug + ' fout)', terug === 0],
      ['vangnet duwt je de kamer in (' + net + ' fout)', net === 0],
    );
  });
  await T('poppetjes: geen dorpeling wordt afgeknipt (hoed, vlag of hooivork past altijd op het plaatje)', async () => {
    const dp = await m('dorpelingen'),
      pp = await m('poppetjes/mens'),
      { MX, MT, MO } = dp.NPC_MARGE,
      W = 256 + 2 * MX,
      H = 320 + MT + MO,
      cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const g = cv.getContext('2d', { willReadFrequently: true }),
      fout = [];
    let n = 0;
    for (const [id, def] of Object.entries(bw.BEWONERS))
      for (const rug of [false, true]) {
        g.setTransform(1, 0, 0, 1, MX, MT);
        g.clearRect(-MX, -MT, W, H);
        pp.tekenMens(g, def.look, { loop: -1, adem: 0.2, rug, lw: 6 });
        n++;
        const d = g.getImageData(0, 0, W, H).data,
          vol = (x, y) => d[(y * W + x) * 4 + 3] > 20;
        let raakt = false;
        for (let x = 0; x < W && !raakt; x++) if (vol(x, 0) || vol(x, 1)) raakt = true;
        for (let y = 0; y < H && !raakt; y++) if (vol(0, y) || vol(1, y) || vol(W - 1, y) || vol(W - 2, y)) raakt = true;
        if (raakt) fout.push(id + (rug ? ' (rug)' : ''));
      }
    return alles(
      [n + ' plaatjes getekend', n >= 40],
      ['niets raakt de rand' + (fout.length ? ', behalve ' + fout.join(', ') : ''), fout.length === 0],
    );
  });
  await T('kerker: niets staat in een blok of platform (potten, kisten, kristallen, kampvuren)', () => {
    const in_ = (x, z, y) =>
      [
        [0, 0],
        [0.3, 0],
        [-0.3, 0],
        [0, 0.3],
        [0, -0.3],
      ].some(([dx, dz]) => w.puntVast(x + dx, y + 0.3, z + dz, 99) || w.puntVast(x + dx, y + 0.9, z + dz, 99));
    let n = 0;
    const klem = {};
    S().moves = { dubbel: 1, muur: 1, sprint: 1, stamp: 1 };
    for (let z = 1; z < 7; z++)
      for (const top of [1, 3, 5]) {
        S().vrij = { 0: top, 1: top, 2: top };
        S().missieZaad = z * 5 + top;
        for (const mis of ex.maakMissies().slice(0, 3)) {
          ex.startExpeditie(mis);
          const E = ex.expeditie();
          for (const [soort, o] of [
            ...E.rapers.map(r => [r.wat, r]),
            ...E.potten.map(p => ['pot', p]),
            ...E.dingen.filter(d => d.mesh).map(d => ['ding', d]),
          ]) {
            n++;
            if (in_(o.x, o.z, o.y)) {
              const k = E.kamers.find(k => k.binnen(o.x, o.z, 0)),
                sl = soort + ' in ' + (k ? k.type : '?');
              klem[sl] = (klem[sl] || 0) + 1;
            }
          }
          ex.sluitExpeditie();
          S().run = null;
        }
      }
    S().moves = {};
    S().vrij = { 0: 1 };
    const fout = Object.entries(klem)
      .map(e => e.join(' '))
      .join(', ');
    return alles([n + ' voorwerpen nagekeken', n > 400], ['niets in een blok' + (fout ? ', behalve ' + fout : ''), !fout]);
  });
  await T('vechten: bij elk monster telt een kopschot precies op de kop die je ziet, en eroverheen is mis', async () => {
    const { camera } = await m('render'),
      { raakbeeld } = await m('vijanden/raakbeeld'),
      V3 = sp().pos.constructor,
      mis = [],
      N = 128;
    let n = 0;
    s.kerker('oefen');
    s.naar(1960 + 4.5 * 4, -60 + 3 * 4, 10.2);
    G.cam.yaw = 0;
    G.cam.pitch = 0.15;
    s.sim(0.3);
    const VX = sp().pos.x,
      VZ = sp().pos.z + 14; // recht voor je, op een vlakke vloer zonder iets ertussen
    for (const [soort, def] of Object.entries(mon.MONSTERS)) {
      if (def.dier) continue;
      n++;
      for (const rug of [false, true]) {
        const proef = kies_ => {
          const v = vij.maakVijand(soort, VX, VZ, 1, { y: 11 });
          v.staat = 'rust';
          v.maxHp = v.hp = 1e9;
          v.beeld.rug = rug;
          const { kop, lijf } = raakbeeld(v.beeld),
            punt = kies_(kop, lijf);
          let uit = 'mis';
          if (punt) {
            const [r, o] = [new V3(), new V3()];
            camera.matrixWorld.extractBasis(r, o, new V3());
            const doel = v.sp.position
              .clone()
              .addScaledVector(r, (punt[0] / N - 0.5) * v.b)
              .addScaledVector(o, (245 / 256 - punt[1] / N) * v.h + (punt[2] || 0));
            const pos = camera.position.clone().lerp(doel, 0.4);
            sp_.projectiel({
              pos,
              richting: doel.sub(pos).normalize(),
              snel: 40,
              van: 'speler',
              soort: 'pijl',
              r: 0.3,
              bereik: 30,
              raak: p => {
                uit = p.kop ? 'kop' : 'lijf';
              },
            });
            for (let i = 0; i < 40 && uit === 'mis'; i++) sp_.werkProjectielen(1 / 60);
          } else uit = 'geen kop';
          vij.wisVijanden(x => x === v);
          sp_.wisProjectielen();
          return uit;
        };
        const punten = vlak => [...vlak.keys()].filter(i => vlak[i]).map(i => [i % N, Math.floor(i / N)]);
        // het punt van de kop dat het dichtst bij zijn midden ligt
        const midden = kop => {
          const l = punten(kop),
            mx = l.reduce((a, p) => a + p[0], 0) / l.length,
            my = l.reduce((a, p) => a + p[1], 0) / l.length;
          return l.sort((a, c) => Math.hypot(a[0] - mx, a[1] - my) - Math.hypot(c[0] - mx, c[1] - my))[0];
        };
        // een punt op zijn lijf dat niet vlak bij de kop zit (bij een spin zit de kop onderaan)
        const buik = (kop, lijf) => {
          const k = punten(kop),
            bijKop = ([x, y]) => k.some(p => Math.hypot(p[0] - x, p[1] - y) < 10);
          return punten(lijf)
            .sort((a, c) => Math.abs(a[0] - 64) + Math.abs(a[1] - 85) - Math.abs(c[0] - 64) - Math.abs(c[1] - 85))
            .find(p => !bijKop(p));
        };
        const erover = (kop, lijf) => [64, Math.min(...punten(lijf).map(p => p[1])), 0.4];
        const r = [proef(midden), proef(buik), proef(erover)];
        if (r.join() !== 'kop,lijf,mis') mis.push(`${soort}${rug ? ' van achteren' : ''} (${r.join(', ')})`);
      }
    }
    return alles(
      [n + ' monsters beschoten', n >= 30],
      ['kop, buik en eroverheen' + (mis.length ? ', behalve ' + mis.join(', ') : ''), !mis.length],
    );
  });
  await T('vormen: niets flikkert en niets steekt door elkaar (veertig kerkers en de stad)', async () => {
    if (!window.clipTest)
      await new Promise((ja, nee) => {
        const e = document.createElement('script');
        e.src = 'tools/test/clipping.js';
        e.onload = ja;
        e.onerror = nee;
        document.head.appendChild(e);
      });
    const r = await window.clipTest(40, { muren: true });
    return [
      r.fouten.length === 0,
      r.fouten.length
        ? r.fouten
            .slice(0, 5)
            .map(f => `${f.keer}x ${f.kamer} ${f.wat}: ${f.voorbeeld}`)
            .join(' | ')
        : r.kamers + ' kamers nagekeken',
    ];
  });
  await T('praten: het gezicht staat bij iedereen in het midden van het portret, alleen Mees piept over de rand', async () => {
    const { BEWONERS } = bw,
      mis = [];
    let n = 0;
    for (const def of Object.values(BEWONERS)) {
      b.stuur('dialoog', { n: { def, look: def.look }, tekst: 'x', opties: [{ t: 'x', f() {} }] });
      const c = document.querySelector('#dialoog canvas'),
        px = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      n++;
      let boven = 0;
      while (boven < c.height && ![0.4, 0.5, 0.6].some(f => px[(boven * c.width + Math.round(c.width * f)) * 4 + 3] > 40))
        boven++;
      if (boven < 2) mis.push(def.naam + ' valt boven weg');
      if (!def.piept && boven > c.height * 0.4) mis.push(def.naam + ' zit te laag');
      leeg();
    }
    return [mis.length === 0, mis.join(', ') || n + ' portretten'];
  });
  await T('aanraken: voor alles wat je in het spel doet staat er een knop', async () => {
    const { ACTIES, TOUCHNAAM, I: inv, knopNaam } = await m('invoer'),
      // deze gaan via een knop bovenin, een scherm of een tik op Botto
      anders = ['gebruik', 'wissel', 'zoom', 'kaart', 'tas', 'boom', 'quests', 'praat', 'bottoStand', 'bottoVolg', 'markeer'],
      mis = [];
    let n = 0;
    for (const [id] of ACTIES) {
      if (anders.includes(id)) continue;
      const k = document.querySelector(`#touch .tk[data-knop="${id}"]`);
      n++;
      if (!k) mis.push(id + ' heeft geen knop');
      else if (!k.querySelector('svg')) mis.push(id + ' heeft geen plaatje');
      if (!TOUCHNAAM[id]) mis.push(id + ' heeft geen naam');
    }
    const was = inv.soort;
    inv.soort = 'touch';
    if (knopNaam('buk') !== TOUCHNAAM.buk) mis.push('de uitleg noemt een toets');
    inv.soort = was;
    return [!mis.length && n >= 12, mis.join(', ') || n + ' knoppen'];
  });
  await T('controller: geen knop verspringt als je erop gaat staan, ook het kruisje niet', async () => {
    rijk();
    const sch = await m('ui/scherm'),
      inv = await m('invoer'),
      mis = [];
    let n = 0;
    const schermen = [
      ...sch.TABS.map(t => [t[0], () => sch.naarTab(t[0])]),
      ...[
        'bouwScherm',
        'pronkScherm',
        'schipScherm',
        'erfstukScherm',
        'smeedScherm',
        'marktScherm',
        'keukenScherm',
        'huisScherm',
      ].map(x => [x, () => b.stuur(x)]),
      ...['kleedScherm', 'missiebord', ...(metBotto ? ['bottoScherm', 'bottoBoom'] : []), 'movesScherm'].map(x => [
        x,
        () => b.stuur(x),
      ]),
      ...['klasse', 'talenten'].map(x => ['Meester Do, ' + x, () => b.stuur('trainer', x)]),
    ];
    for (const [naam, doe] of schermen) {
      sch.sluit(true);
      leeg();
      doe();
      inv.I.soort = 'pad';
      document.body.classList.add('pad');
      await wacht(120);
      const knoppen = [...document.querySelectorAll('#schermen button:not(:disabled)')].filter(k => k.offsetParent);
      if (!knoppen.some(k => k.classList.contains('sluit'))) mis.push(naam + ': geen kruisje');
      for (const k of knoppen) {
        if (!k.isConnected || !k.offsetParent) continue;
        document.activeElement?.blur();
        const voor = [k.offsetLeft, k.offsetTop];
        k.focus({ preventScroll: true });
        n++;
        if (k.isConnected && k.offsetParent && Math.abs(k.offsetLeft - voor[0]) + Math.abs(k.offsetTop - voor[1]) > 2)
          mis.push(`${naam}: ${k.getAttribute('aria-label') || k.textContent.slice(0, 20)} verspringt`);
      }
    }
    leeg();
    inv.I.soort = 'toetsen';
    document.body.classList.remove('pad');
    return [!mis.length && n > 60, mis.slice(0, 8).join(', ') || n + ' knoppen'];
  });
  await T('Botto: wat hij zegt staat ook linksonder', async () => {
    leeg();
    b.stuur('makkerZegt', 'Proefzin van Botto.');
    const regel = [...document.querySelectorAll('#chatlog p')].find(p => p.textContent.includes('Proefzin')),
      r = regel?.getBoundingClientRect();
    return alles(['staat er', !!regel], ['links', r?.left < innerWidth * 0.2], ['onder', r?.top > innerHeight * 0.4]);
  });
  // ------------------------------------------------------------------ klaar om samen te spelen (js/samen.js). Er is nog geen verbinding, dit kijkt of de naden er zitten
  await T('samen: hetzelfde recept geeft overal dezelfde kerker, wat je zelf ook kunt', async () => {
    const { maakRecept } = await m('expeditie/plan'),
      foto = () => {
        const E = ex.expeditie();
        return JSON.stringify([
          E.kamers.map(k => [k.type, k.minX, k.minZ, k.y, k.wacht.map(w => [w[0], w[1], w[2]])]),
          E.rapers.map(r => [r.x, r.y, r.z]),
          E.dingen.map(o => [o.x, o.y, o.z]),
        ]);
      },
      anders = [];
    S().vrij = { 0: 5, 1: 5 };
    for (let zaad = 1; zaad <= 6; zaad++) {
      S().missieZaad = zaad;
      const mis = ex.maakMissies()[zaad % 3];
      S().moves = { dubbel: 1, sprint: 1, muur: 1 };
      S().expedities = 9;
      const recept = JSON.parse(JSON.stringify(maakRecept(mis))); // zoals het over een lijn zou gaan
      ex.startExpeditie(mis, recept);
      const gastheer = foto();
      ex.sluitExpeditie();
      S().moves = {};
      S().expedities = 0;
      ex.startExpeditie(recept.m, recept);
      if (foto() !== gastheer) anders.push(zaad);
      ex.sluitExpeditie();
      S().run = null;
      await wacht(20);
    }
    return [!anders.length, anders.length ? 'anders bij zaad ' + anders.join(', ') : '6 kerkers gelijk'];
  });
  await T('samen: monsters zien een tweede speler, en klappen gaan als bericht', async () => {
    const sm = await m('samen'),
      post = [],
      stuur = (wat, data, naar) => post.push({ wat, data: JSON.parse(JSON.stringify(data)), naar });
    try {
      oefen();
      vij.wisVijanden();
      sm.verbind({ gastheer: true, stuur });
      const h = sm.komErbij({ id: 'vriend', naam: 'Vriend' });
      h.pos.set(sp().pos.x + 9, sp().pos.y, sp().pos.z);
      const v = s.vijand('goblin', 5);
      v.pos.set(h.pos.x + 2, h.pos.y, h.pos.z);
      v.staat = 'jaag';
      v.hp = v.maxHp = 1e6;
      v.spelerRaakte = true; // anders kan hij op Botto letten, als die hem beschiet
      G.lok = null;
      const ziet = sm.prooi(v) === h;
      for (let i = 0; i < 12 && !post.length; i++) s.sim(0.5);
      const raak = post.find(p => p.wat === 'raak');
      // en andersom: een gast meldt zijn klap, de gastheer haalt het leven eraf
      const hp = v.hp;
      sm.ontvang('klap', { nr: v.nr, d: 1 }, h);
      const eraf = hp - v.hp;
      sm.verbind({ gastheer: false, stuur });
      const hp2 = v.hp;
      sp_.schadeVijand(v, 5);
      const gemeld = post.at(-1).wat === 'klap' && post.at(-1).data.nr === v.nr && v.hp === hp2;
      st_.pauzeer(true);
      const looptDoor = !G.pauze;
      return alles(
        ['kiest de dichtstbijzijnde', ziet],
        ['klap gaat naar hem: ' + JSON.stringify(raak?.data), raak?.naar === 'vriend' && raak.data.n > 0],
        ['klap van een gast telt', eraf === 1],
        ['te gast: melden, niet zelf afhalen', gemeld],
        ['een menu zet de wereld niet stil', looptDoor],
      );
    } finally {
      sm.gaWeg('vriend');
      sm.verbind({ gastheer: true, stuur() {} });
      vij.wisVijanden();
    }
  });
  await T('poppetjes: de zolen staan op de vloer', async () => {
    const { tekenMens, ZOOL } = await import('../../js/poppetjes/mens.js'),
      { VOETEN } = await import('../../js/inhoud/vormen/kleding.js'),
      cv = document.createElement('canvas'),
      mis = [];
    cv.width = 256;
    cv.height = 340;
    const g = cv.getContext('2d', { willReadFrequently: true });
    for (const schoenVorm of [undefined, ...Object.keys(VOETEN)]) {
      g.clearRect(0, 0, 256, 340);
      tekenMens(g, { ...sp_.uiterlijk(), schoenVorm }, { loop: -1, adem: 0 });
      const px = g.getImageData(0, 0, 256, 340).data;
      let onder = 339;
      while (onder && !Array.from({ length: 256 }, (_, x) => px[(onder * 256 + x) * 4 + 3]).some(a => a > 128)) onder--;
      if (Math.abs(onder + 1 - ZOOL) > 4) mis.push(`${schoenVorm || 'gewone schoen'} ${onder + 1 - ZOOL}`);
    }
    return [!mis.length, mis.join(', ') || 'alle schoenen staan goed'];
  });
  await T('controller: RT en LT bladeren in elk menu met bladen, en geven nooit een aanval', async () => {
    rijk();
    const inv = await m('invoer'),
      echt = Object.getOwnPropertyDescriptor(navigator, 'getGamepads'),
      knop = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
      mis = [];
    Object.defineProperty(navigator, 'getGamepads', {
      configurable: true,
      value: () => [{ connected: true, buttons: knop, axes: [0, 0, 0, 0] }],
    });
    // wachten in beeldjes: op een trage computer duurt een beeldje langer dan een druk op de knop
    const wacht = async ms => {
        await new Promise(r => setTimeout(r, ms));
        for (let i = 0; i < 3; i++) await new Promise(r => requestAnimationFrame(r));
      },
      zet = (i, aan) => (knop[i] = { pressed: aan, value: +aan }),
      druk = async i => {
        zet(i, true);
        await wacht(120);
        zet(i, false);
        await wacht(180);
      },
      blad = () => document.querySelector('#schermen .bladnav b')?.textContent,
      vecht = () => ['vuur', 'vuur2', 'speciaal'].filter(k => inv.I.houd[k] || inv.I.druk[k]);
    let bladen = 0;
    try {
      for (const sc of [
        'bouwScherm',
        'pronkScherm',
        'schipScherm',
        'erfstukScherm',
        'smeedScherm',
        'marktScherm',
        'keukenScherm',
        'huisScherm',
        'kleedScherm',
        'missiebord',
        ...(metBotto ? ['bottoScherm'] : []),
      ]) {
        b.stuur(sc);
        await wacht(500);
        for (let i = 0; i < 12; i++) await wacht(0);
        const voor = blad();
        await druk(7);
        if (voor) {
          bladen++;
          if (blad() === voor) mis.push(sc + ': RT bladert niet');
          await druk(6);
          if (blad() !== voor) mis.push(sc + ': LT gaat niet terug');
        }
        if (vecht().length) mis.push(sc + ': telt als ' + vecht());
        zet(7, true);
        await wacht(80);
        leeg();
        await wacht(80);
        if (vecht().length) mis.push(sc + ': RT nog vast bij het sluiten valt aan');
        zet(7, false);
        await wacht(80);
      }
    } finally {
      if (echt) Object.defineProperty(navigator, 'getGamepads', echt);
      else delete navigator.getGamepads;
      await wacht(60);
      inv.I.soort = 'toetsen';
      leeg();
    }
    return alles(
      [bladen + " menu's met bladen", bladen > 0],
      ['goed' + (mis.length ? ', behalve ' + mis.join(', ') : ''), !mis.length],
    );
  });
  await T('schermen: alle schermen openen zonder fout', async () => {
    rijk();
    for (const id of bw.VERMIST) S().stad.bewoners[id] = true;
    S().stad.gebouwen = Object.fromEntries(Object.keys(sb.GEBOUWEN).map(k => [k, 3]));
    S().meubels = { kast: true };
    const r = [];
    for (const sc of [
      'missiebord',
      'bouwScherm',
      'pronkScherm',
      'schipScherm',
      'erfstukScherm',
      'keukenScherm',
      'smeedScherm',
      'marktScherm',
      'visScherm',
      'movesScherm',
      'stadScherm',
      ...(metBotto ? ['bottoScherm'] : []),
      'huisScherm',
      'kleedScherm',
    ]) {
      leeg();
      b.stuur(sc);
      await wacht(40);
      r.push([sc.replace('Scherm', ''), !!document.querySelector('#schermen h1')]);
    }
    leeg();
    b.stuur('zaaiScherm', 0);
    r.push(['zaai', !!document.querySelector('#schermen h1')]);
    leeg();
    S().vrij = { 0: 1 };
    ex.startExpeditie(missie({}));
    b.stuur('zegenKeuze');
    r.push(['zegen', document.querySelectorAll('#schermen .zegen').length >= 3]);
    leeg();
    ex.eindeExpeditie('terug');
    await wacht(400);
    r.push(['afloop', /THUIS/.test(document.querySelector('#schermen h1')?.textContent || '')]);
    leeg();
    return alles(...r);
  });
  await T('inhoud: elk blok is compleet (inhoud.js zegt wat er mist)', async () => {
    const fouten = await inhoudTest();
    return [fouten.length === 0, fouten.join(' | ') || 'alles compleet'];
  });
  await T('code: geen bestanden die in een kring van elkaar afhangen', async () => {
    const kringen = await codeTest();
    return [kringen.length === 0, kringen.join(' | ') || 'geen kringen'];
  });
  thuis();
  return uit;
};
