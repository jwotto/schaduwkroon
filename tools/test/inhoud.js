// Controleert of elk blok in js/inhoud/ compleet is, en of bestanden niet in een kring van elkaar afhangen.
//   await inhoudTest()   lijst met wat er mist, bijvoorbeeld "bewoner stina: hoed 'bolhoed' bestaat niet (HOEDEN in uiterlijk/hoofddeksels.js)"
//   await codeTest()     lijst met kringen, en met bestanden die iets uit de map van een onderdeel halen (dan kan het er niet meer uit)
// Voeg je een nieuw soort blok toe aan js/inhoud/, zet dan hier ook neer waaraan het moet voldoen.
window.inhoudTest = async function () {
  const m = n => import('../../js/' + n + '.js');
  const fouten = [],
    mis = (wie, wat) => fouten.push(wie + ': ' + wat);
  // staat naam in lijst? waar is de plek waar hij hoort
  const in_ = (lijst, naam, wie, veld, waar) => {
    if (naam !== undefined && naam !== null && !(naam in lijst)) mis(wie, `${veld} '${naam}' bestaat niet (${waar})`);
  };
  const velden = (blok, wie, ...namen) => {
    for (const n of namen) if (blok[n] === undefined) mis(wie, n + ' ontbreekt');
  };
  const { BEWONERS } = await m('inhoud/bewoners'),
    { HAARSTIJLEN } = await m('inhoud/uiterlijk/haar'),
    { HELMEN, HOEDEN } = await m('inhoud/uiterlijk/hoofddeksels'),
    { DINGEN } = await m('inhoud/uiterlijk/dingen'),
    { SCHOUDERS } = await m('inhoud/uiterlijk/schouders'),
    { WAPENS } = await m('inhoud/wapens'),
    { SCHILDEN } = await m('inhoud/vormen/kleding'),
    { STIJLEN, TWEEDE } = await m('inhoud/wapenstijlen'),
    { KLASSEN, TALENTEN, BOMEN } = await m('inhoud/klassen/index'),
    { EFFECTEN } = await m('inhoud/effecten'),
    { RELIKWIE } = await m('inhoud/relikwieen'),
    { SETS, GEWICHT, VLOEK } = await m('inhoud/sets'),
    { EIGEN } = await m('inhoud/eigenaardigheden'),
    { VAARDIG } = await m('inhoud/vaardigheden'),
    { KRACHT } = await m('inhoud/krachten'),
    { MONSTERS, TREKJES } = await m('inhoud/monsters/index'),
    { REACTIES } = await m('inhoud/reacties'),
    { AANVALLEN } = await m('inhoud/aanvallen'),
    { ROMMEL, SPUL } = await m('inhoud/spullen'),
    { UNIEK } = await m('inhoud/uitrusting'),
    { WERELDEN, STOF } = await m('inhoud/werelden'),
    { VLOERDINGEN, VLOERGEDRAG } = await m('inhoud/vloerdingen'),
    { BAASARENA } = await m('inhoud/baasarenas'),
    { VOORWERPEN } = await m('inhoud/voorwerpen/index'),
    { RAPERS } = await m('inhoud/rapers'),
    { DOELEN } = await m('inhoud/doelen'),
    { KAMERS, GANGEN } = await m('inhoud/kamers/index'),
    { ZEGENS } = await m('inhoud/zegens'),
    { STERREN } = await m('inhoud/sterren'),
    { MOVES } = await m('inhoud/bewegingen'),
    { GEBOUWEN } = await m('inhoud/gebouwen'),
    { RECEPTEN, VOEDSEL, AMBACHT, PERKS } = await m('inhoud/ambachten'),
    { MEUBELS } = await m('inhoud/meubels'),
    { RUNEN } = await m('inhoud/runen'),
    { PRONKSTUKKEN } = await m('inhoud/pronkstukken'),
    { SFX } = await m('inhoud/geluiden/index'),
    { ICOON } = await m('ui/iconen'),
    { LUCHTEN, ALTIJD } = await m('inhoud/luchten'),
    { KEUZES } = await m('inhoud/keuzes'),
    { SCHIP } = await m('inhoud/luchtschip'),
    { SLOTHULP } = await m('inhoud/slothulp'),
    { VORMEN, RUSTIG } = await m('inhoud/vormen/index'),
    { HEKKEN } = await m('inhoud/hekken'),
    { PLATSTIJL } = await m('wereld/bouwen'),
    { buitSoorten } = await m('buitplaatjes');
  const plaatjes = Object.fromEntries(buitSoorten().map(n => [n, 1]));
  const bron = await alleCode();
  const alles = Object.values(bron).join('\n');
  const luistert = naam => new RegExp(`op\\(\\s*'${naam}'|meldScherm\\(\\s*'${naam}'`).test(alles);

  // ---- mensen
  for (const [id, b] of Object.entries(BEWONERS)) {
    const wie = 'bewoner ' + id,
      l = b.look || {};
    velden(b, wie, 'naam', 'titel', 'look');
    if (!b.plek && !b.vlot) mis(wie, 'plek of vlot ontbreekt');
    if (!b.praat?.length && !b.uitleg) mis(wie, 'praat of uitleg ontbreekt');
    in_(HAARSTIJLEN, l.haarStijl, wie, 'haarStijl', 'HAARSTIJLEN in uiterlijk/haar.js');
    in_(HELMEN, l.helm, wie, 'helm', 'HELMEN in uiterlijk/hoofddeksels.js');
    in_(HOEDEN, l.hoed, wie, 'hoed', 'HOEDEN in uiterlijk/hoofddeksels.js');
    in_(DINGEN, l.ding, wie, 'ding', 'DINGEN in uiterlijk/dingen.js');
    in_(WAPENS, l.wapen, wie, 'wapen', 'WAPENS in wapens.js');
    if (b.handel && !['uitrusting', 'drank', 'curiosa'].includes(b.handel)) mis(wie, `handel '${b.handel}' bestaat niet`);
    for (const g of b.gesprek || [])
      if (!luistert(g.stuur)) mis(wie, `niets luistert naar het bericht '${g.stuur}' van de knop ${g.t}`);
  }
  // ---- klassen, krachten en wapens
  const SPELER = Object.keys(
      alles.match(/(?:moment|roepBotto)\('\w+'/g).reduce((uit, x) => ({ ...uit, [x.split("'")[1]]: 1 }), {}),
    ),
    TELT = new Set([...alles.matchAll(/(?:som|factor|tel|keer)\('(\w+)'/g)].map(x => x[1]));
  // iets wat werkt: een effect, waarden in per die ergens geteld worden, of een moment dat ergens geroepen wordt
  const werking = (blok, wie, mag = []) => {
    in_(EFFECTEN, blok.effect, wie, 'effect', 'EFFECTEN in effecten.js');
    for (const x in blok.per || {}) if (!TELT.has(x)) mis(wie, `per.${x} wordt nergens geteld`);
    for (const x in blok)
      if (typeof blok[x] === 'function' && !mag.includes(x) && !SPELER.includes(x))
        mis(wie, `het moment '${x}' wordt nergens geroepen (${SPELER.join(', ')})`);
  };
  for (const [id, k] of Object.entries(KLASSEN)) {
    const wie = 'klasse ' + id;
    velden(
      k,
      wie,
      'naam',
      'kort',
      'bron',
      'bronKleur',
      'bronHerstel',
      'levenF',
      'pantserF',
      'takken',
      'stijl',
      'verhaal',
      'helm',
    );
    velden(k, wie, 'kleding', 'talenten', 'basis', 'tweede', 'speciaal', 'v', 'ult');
    if (!k.beginner) velden(k, wie, 'look');
    in_(WAPENS, k.wapen, wie, 'wapen', 'WAPENS in wapens.js');
    in_(STIJLEN, k.stijl, wie, 'stijl', 'STIJLEN in wapenstijlen.js');
    if (k.stijl === 'zwaard') in_(TWEEDE, k.tweede, wie, 'tweede', 'TWEEDE in wapenstijlen.js');
    for (const v of [k.basis, k.tweede, k.speciaal, ...(k.v || []), k.ult])
      in_(VAARDIG, v, wie, 'kracht', 'VAARDIG in vaardigheden.js');
    for (const v of [...(k.v || []), ...(k.beginner ? [] : [k.ult])]) in_(KRACHT, v, wie, 'kracht', 'KRACHT in krachten.js');
    if (k.v?.length !== 4) mis(wie, 'v moet vier krachten hebben');
    for (const s of ['hoofd', 'schouders', 'borst', 'handen', 'benen', 'voeten'])
      if (!k.kleding?.[s]) mis(wie, `kleding: naam voor ${s} ontbreekt`);
    for (let pracht = 0; pracht <= 6; pracht++) in_(HELMEN, k.helm?.({ pracht, tier: 0 }), wie, 'helm', 'HELMEN');
  }
  // een boom heeft drie takken van vijf skills, met elk een uitleg voor de eerste stap en voor meester
  for (const [boom, { takken, talenten, beginner }] of Object.entries(BOMEN)) {
    if (beginner) continue;
    const wie = 'boom ' + boom;
    if (takken.length !== 3) mis(wie, 'heeft drie takken nodig');
    takken.forEach((tak, i) => {
      velden(tak, `${wie}, tak ${i}`, 'naam', 'kort', 'kl', ...(boom === 'botto' ? ['id', 'teken'] : ['look']));
      for (let rij = 0; rij < 5; rij++)
        if (talenten.filter(t => t.tak === i && t.rij === rij).length !== 1)
          mis(`${wie}, ${tak.naam}`, `heeft op rij ${rij} niet precies één skill`);
    });
  }
  const aantal = {};
  for (const k of Object.values(KLASSEN)) for (const t of k.talenten || []) aantal[t.id] = (aantal[t.id] || 0) + 1;
  for (const [id, n] of Object.entries(aantal)) if (n > 1) mis('talent ' + id, 'deze id komt twee keer voor');
  for (const [id, t] of Object.entries(TALENTEN)) {
    const wie = 'talent ' + id;
    velden(t, wie, 'tak', 'rij', 'naam', 'tekst', 'meester', 'icoon');
    in_(ICOON, t.icoon, wie, 'icoon', 'ICOON in js/ui/iconen.js');
    werking(t, wie, ['plek']);
    const doet = t.per || t.effect || Object.values(t).some(x => typeof x === 'function');
    if (t.in && !alles.includes(`T('${id}')`)) mis(wie, `zou in ${t.in} moeten werken, maar niemand vraagt T('${id}')`);
    if (!doet && !alles.includes(`T('${id}')`))
      mis(wie, "doet niets: geef het per, een moment, of vraag T('" + id + "') in een kracht");
  }
  for (const [id, v] of Object.entries(VAARDIG)) {
    velden(v, 'kracht ' + id, 'naam', 'icoon', 'tekst');
    in_(ICOON, v.icoon, 'kracht ' + id, 'icoon', 'ICOON in js/ui/iconen.js');
  }
  for (const id in KRACHT) in_(VAARDIG, id, 'kracht ' + id, 'uitleg', 'VAARDIG in vaardigheden.js');
  for (const [id, s] of Object.entries(STIJLEN)) velden(s, 'wapenstijl ' + id, 'zwaai', 'val');
  // ---- monsters
  for (const [id, d] of Object.entries(MONSTERS)) {
    const wie = 'monster ' + id;
    velden(d, wie, 'naam', 'hp', 'r', 'hoog');
    if (!d.tekening && !d.plaatje) mis(wie, 'tekening of plaatje ontbreekt');
    in_(MONSTERS, d.plaatje, wie, 'plaatje', 'een ander monster');
    if (!d.pop) in_(SFX, d.stem, wie, 'stem', 'geluiden/stemmen.js');
    if (d.buit !== 'niets') in_(ROMMEL, d.buit, wie, 'buit', 'ROMMEL in spullen.js');
    for (const t of d.trekjes || []) in_(TREKJES, t, wie, 'trekje', 'TREKJES in monsters/index.js');
    in_(REACTIES, d.reactie, wie, 'reactie', 'REACTIES in reacties.js');
    for (const a of d.aanval || []) {
      in_(AANVALLEN, a.t, wie, 'aanval', 'AANVALLEN in aanvallen.js');
      velden(a, `${wie}, aanval ${a.naam || a.t}`, 'cd', 'bereik', 'wind');
      in_(MONSTERS, a.wat, wie, 'hulp', 'MONSTERS');
    }
  }
  for (const [id, r] of Object.entries(REACTIES)) velden(r, 'reactie ' + id, 'groot', 'klein', 'raak');
  for (const [id, a] of Object.entries(AANVALLEN)) velden(a, 'aanval ' + id, 'begin');
  // ---- werelden en kerkers
  for (const w of WERELDEN) {
    const wie = 'wereld ' + w.id;
    velden(w, wie, 'naam', 'handlanger', 'plan', 'lvl', 'kleur', 'hemel', 'themas', 'zwak', 'schut', 'sterk', 'vlieg');
    in_(STOF, w.stof, wie, 'stof', 'STOF in werelden.js');
    in_(UNIEK, w.baasbuit, wie, 'baasbuit', 'UNIEK in uitrusting.js');
    for (const x of [w.baas, w.handlanger]) in_(BAASARENA, x, wie, 'arena van ' + x, 'BAASARENA in baasarenas.js');
    in_(SETS, w.id, wie, 'set', 'SETS in sets.js');
    for (const x of [w.baas, w.handlanger, w.elite]) in_(MONSTERS, x, wie, 'monster', 'MONSTERS');
    for (const t of [w, ...w.themas]) {
      const wt = t === w ? wie : `thema ${t.naam}`;
      for (const g of ['zwak', 'schut', 'sterk', 'vlieg'])
        for (const x of t[g] || []) in_(MONSTERS, x, wt, 'monster', 'MONSTERS');
      if (t === w) continue;
      velden(t, wt, 'naam', 'decor', 'mech', 'patroon');
      in_(PLATSTIJL, t.platstijl, wt, 'platstijl', 'PLATSTIJL in js/wereld/bouwen.js');
      in_(HEKKEN, t.platstijl, wt, 'platstijl', 'HEKKEN in hekken.js');
      for (const x of t.mech || []) if (x !== 'glad') in_(VLOERDINGEN, x, wt, 'mech', 'VLOERDINGEN in vloerdingen.js');
      for (const x of t.decor || []) in_(plaatjes, x[0], wt, 'decor', 'buitplaatjes.js');
    }
  }
  for (const [id, lijst] of Object.entries({ ...LUCHTEN, altijd: ALTIJD })) {
    if (id !== 'altijd' && !WERELDEN.some(w => w.id === id) && !Object.values(DOELEN).some(d => d.thema?.spul === id))
      mis('lucht ' + id, 'die wereld bestaat niet (WERELDEN in werelden.js)');
    for (const b of lijst) {
      velden(b, 'lucht ' + id, 'plaatje', 'n', 'maat', 'ver', 'hoog', 'snel');
      for (const x of [b.plaatje, b.flap]) in_(plaatjes, x, 'lucht ' + id, 'plaatje', 'LUCHTPLAATJES in luchten.js');
    }
  }
  for (const [id, v] of Object.entries(VLOERDINGEN)) {
    in_(VLOERGEDRAG, v.kind, 'vloerding ' + id, 'kind', 'VLOERGEDRAG in vloerdingen.js');
    in_(plaatjes, v.plaatje, 'vloerding ' + id, 'plaatje', 'buitplaatjes.js');
  }
  for (const [id, a] of Object.entries(BAASARENA)) {
    in_(MONSTERS, id, 'baasarena ' + id, 'baas', 'MONSTERS');
    for (const x of a.dingen?.(17, 17, 8) || [])
      in_(VLOERDINGEN, x[0], 'baasarena ' + id, 'ding', 'VLOERDINGEN in vloerdingen.js');
  }
  for (const [id, v] of Object.entries(VOORWERPEN)) velden(v, 'voorwerp ' + id, 'zet');
  for (const [id, r] of Object.entries(RAPERS)) {
    velden(r, 'raper ' + id, 'pak');
    in_(plaatjes, r.plaatje, 'raper ' + id, 'plaatje', 'buitplaatjes.js');
  }
  for (const [id, d] of Object.entries(DOELEN)) velden(d, 'doel ' + id, 'naam', 'tekst', 'bouw', 'stand');
  for (const [id, x] of Object.entries(KEUZES)) {
    velden(x, 'keuze ' + id, 'naam', 'tekst', 'plaatje', 'kl', 'maak', 'bouw');
    in_(plaatjes, x.plaatje, 'keuze ' + id, 'plaatje', 'buitplaatjes.js');
  }
  for (const [id, k] of Object.entries({ ...KAMERS, ...GANGEN })) velden(k, 'kamer ' + id, 'maak');
  // elk plaatje dat bij naam in een blok staat (plaatje: 'kist') moet getekend kunnen worden
  for (const [pad, t] of Object.entries(bron))
    if (/inhoud\/(voorwerpen\/(?!index)|rapers|doelen)/.test(pad))
      for (const x of t.matchAll(/plaatje: '(\w+)'(?! \+)/g))
        in_(plaatjes, x[1], pad, 'plaatje', 'buitplaatjes.js, of plaatjes bij het voorwerp');
  // ---- vormen van wapens en kleren
  for (const [soort, ids] of Object.entries(RUSTIG)) {
    const blokken = WAPENS[soort]?.vormen || VORMEN[soort] || SCHILDEN;
    for (const id of ids)
      if (!blokken[id]?.naam || blokken[id].grap) mis(`rustige vorm ${soort} ${id}`, 'bestaat niet of is een grap');
  }
  for (const [slot, vormen] of Object.entries(VORMEN))
    for (const [id, v] of Object.entries(vormen)) velden(v, `vorm ${slot} ${id}`, 'teken');
  // ---- uitrusting, stad en Botto
  for (const [id, e] of Object.entries(EFFECTEN)) werking(e, 'effect ' + id);
  for (const [id, x] of Object.entries(SETS)) {
    const wie = 'set ' + id;
    velden(x, wie, 'naam', 'kl', 'kl2');
    in_(HELMEN, x.helm, wie, 'helm', 'HELMEN in uiterlijk/hoofddeksels.js');
    in_(SCHOUDERS, x.schouders, wie, 'schouders', 'SCHOUDERS in uiterlijk/schouders.js');
    if (x.stappen?.length !== 3) mis(wie, 'heeft drie stappen nodig (2, 4 en 6 stukken)');
    for (const stap of x.stappen || []) (velden(stap, wie, 'tekst'), werking(stap, wie));
  }
  for (const [id, r] of Object.entries(RELIKWIE)) {
    velden(r, 'mantel of amulet ' + id, 'plek', 'naam', 'kl', 'tekst');
    if (!['mantel', 'amulet'].includes(r.plek)) mis('mantel of amulet ' + id, `plek '${r.plek}' moet mantel of amulet zijn`);
    werking(r, 'mantel of amulet ' + id);
  }
  for (const [soort, lijst] of Object.entries({
    rune: RUNEN,
    zegen: ZEGENS,
    gewicht: GEWICHT,
    vloek: VLOEK,
    meubel: MEUBELS,
    regel: EIGEN,
  }))
    for (const [id, x] of Object.entries(lijst)) {
      velden(x, soort + ' ' + id, 'tekst', ...(soort === 'vloek' ? [] : ['naam']));
      werking(x, soort + ' ' + id, ['neem']);
    }
  for (const [id, [slot, , , o]] of Object.entries(UNIEK)) {
    in_(EFFECTEN, o.effect, 'uniek ' + id, 'effect', 'EFFECTEN in effecten.js');
    if (slot === 'wapen') for (const w in WAPENS) if (!o.naam[w]) mis('uniek ' + id, `naam voor het wapen ${w} ontbreekt`);
  }
  for (const [id, s] of Object.entries(SPUL)) velden(s, 'spul ' + id, 'naam', 'tekst', 'prijs', 'icoon', 'kl');
  for (const [id, z] of Object.entries(ZEGENS)) in_(ICOON, z.icoon, 'zegen ' + id, 'icoon', 'ICOON in js/ui/iconen.js');
  for (const [id, g] of Object.entries(GEBOUWEN)) {
    in_(BEWONERS, g[1], 'gebouw ' + id, 'bewoner', 'BEWONERS');
    for (const s of g[5]) in_(STOF, s, 'gebouw ' + id, 'grondstof', 'STOF in werelden.js');
  }
  for (const [id, p] of Object.entries(PRONKSTUKKEN)) {
    const wie = 'pronkstuk ' + id;
    velden(p, wie, 'naam', 'tekst', 'plek', 'prijs', 'maat', ...(p.als ? ['eerst'] : []), ...(p.beeld ? [] : ['teken']));
    in_(MONSTERS, p.beeld, wie, 'beeld', 'MONSTERS');
    in_(plaatjes, 'pronk_' + id, wie, 'plaatje', 'pronk.js');
    for (const s in p.prijs) if (s !== 'goud') in_(STOF, s, wie, 'grondstof', 'STOF in werelden.js');
  }
  SCHIP.forEach((x, i) => {
    const wie = 'luchtschip stap ' + (i + 1);
    velden(x, wie, 'naam', 'tekst', 'prijs', 'geeft', 'teken');
    for (const s in x.prijs) if (s !== 'goud') in_(STOF, s, wie, 'grondstof', 'STOF in werelden.js');
    werking(x, wie, ['teken']);
  });
  for (const id in SLOTHULP) in_(BEWONERS, id, 'slothulp ' + id, 'bewoner', 'BEWONERS');
  for (const [id, r] of Object.entries(RECEPTEN)) {
    for (const x in r[1]) in_(VOEDSEL, x, 'recept ' + id, 'eten', 'VOEDSEL in ambachten.js');
    for (const x in r[2]) in_(ZEGENS, x, 'recept ' + id, 'zegen', 'ZEGENS in zegens.js');
  }
  for (const a in AMBACHT) in_(PERKS, a, 'ambacht ' + a, 'extra', 'PERKS in ambachten.js');
  for (const [id, x] of Object.entries(MEUBELS))
    for (const s in x.prijs) if (s !== 'goud') in_(STOF, s, 'meubel ' + id, 'grondstof', 'STOF in werelden.js');
  return fouten;
};

// de tekst van elk bestand dat het spel laadt, vanaf main.js: { 'js/main.js': '...' }
async function alleCode() {
  const uit = {};
  // laag voor laag tegelijk ophalen: een voor een duurt minuten als het spel ondertussen tekent
  for (let laag = ['js/main.js']; laag.length;) {
    const teksten = await Promise.all(laag.map(async pad => (await fetch(pad)).text()));
    laag.forEach((pad, i) => (uit[pad] = teksten[i]));
    laag = [...new Set(laag.flatMap(pad => [...haalt(pad, uit[pad]), ...onderdelen(pad, uit[pad])]))].filter(p => !(p in uit));
  }
  return uit;
}
// de onderdelen die het spel pas laadt als ze aan staan (js/onderdelen.js)
const onderdelen = (pad, t) =>
  [...t.matchAll(/import\('(\.[^']+)'\)/g)].map(x => new URL(x[1], 'http://x/' + pad).pathname.slice(1));
// welke eigen bestanden een bestand binnenhaalt
const haalt = (pad, t) =>
  [...t.matchAll(/^(?:import|export)[^;'"]*?(?:from )?'(\.[^']+)'/gm)].map(x =>
    new URL(x[1], 'http://x/' + pad).pathname.slice(1),
  );

window.codeTest = async function () {
  const bron = await alleCode(),
    stand = {},
    pad = [],
    kringen = [];
  const loop = f => {
    if (stand[f] === 2) return;
    if (stand[f] === 1) return kringen.push([...pad.slice(pad.indexOf(f)), f].join(' > '));
    stand[f] = 1;
    pad.push(f);
    for (const g of haalt(f, bron[f])) loop(g);
    pad.pop();
    stand[f] = 2;
  };
  loop('js/main.js');
  // een onderdeel moet eruit kunnen: niemand buiten zijn map haalt er iets uit
  for (const begin of onderdelen('js/onderdelen.js', bron['js/onderdelen.js'])) {
    loop(begin);
    const map = begin.replace(/[^/]+$/, '');
    for (const f in bron)
      if (!f.startsWith(map))
        for (const g of haalt(f, bron[f])) if (g.startsWith(map)) kringen.push(`${f} gebruikt ${g}, dat hoort bij een onderdeel`);
  }
  return kringen;
};
