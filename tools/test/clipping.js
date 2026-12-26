// Zoekt vormen die door elkaar heen steken of flikkeren. Draait in de testbrowser op een begonnen spel:
//   const uit = await clipTest(60);   bouwt 60 expedities en geeft { kamers, fouten: [{ kamer, wat, keer, voorbeeld }] }. Het goede antwoord is nul fouten.
// Gekeken wordt naar wat er getekend wordt, niet naar de botsdozen:
//   flikkert   twee vlakken met een andere kleur liggen op precies dezelfde hoogte over elkaar heen (de videokaart kiest dan elk beeldje een andere)
//   schuift    een bewegend blok gaat door een ander blok, een muur of de vloer heen
//   steekt     twee stilstaande platforms steken door elkaar heen
window.clipTest = async function (aantal = 60, opties = {}) {
  const ex = await import('../../js/expeditie/index.js'),
    w = await import('../../js/wereld/botsing.js'),
    dg = await import('../../js/dingen.js'),
    s = __spel,
    G = s.G,
    S = s.S;
  const GELIJK = 0.004,
    fouten = new Map();
  let kamers = 0;
  const soorten = {};
  const meld = (kamer, wat, vb) => {
    const sl = kamer + ' | ' + wat,
      f = fouten.get(sl);
    if (f) f.keer++;
    else fouten.set(sl, { kamer, wat, keer: 1, voorbeeld: vb });
  };
  // alle dozen uit een getekende vorm halen (de inktrand telt niet mee: die heeft een duwrichting rn)
  const dozenVan = mesh => {
    const g = mesh.geometry,
      p = g.attributes.position?.array,
      rn = g.attributes.rn?.array,
      kl = g.attributes.color?.array,
      uit = [];
    if (!p || !kl || g.index) return uit;
    for (let i = 0; i + 36 <= p.length / 3;) {
      if (rn && (rn[i * 3] || rn[i * 3 + 1] || rn[i * 3 + 2])) {
        i += 3;
        continue;
      }
      const a = [1e9, 1e9, 1e9],
        b = [-1e9, -1e9, -1e9];
      for (let v = i; v < i + 36; v++)
        for (let as = 0; as < 3; as++) {
          const x = p[v * 3 + as];
          if (x < a[as]) a[as] = x;
          if (x > b[as]) b[as] = x;
        }
      let doos = true;
      const hoeken = new Set();
      for (let v = i; v < i + 36 && doos; v++) {
        let h = 0;
        for (let as = 0; as < 3; as++) {
          const x = p[v * 3 + as];
          if (Math.abs(x - a[as]) < 1e-3) continue;
          if (Math.abs(x - b[as]) < 1e-3) h |= 1 << as;
          else {
            doos = false;
            break;
          }
        }
        hoeken.add(h);
      }
      if (doos && hoeken.size === 8) {
        const kleur = [];
        for (let v = 0; v < 6; v++) {
          const o = (i + v * 6) * 3;
          kleur.push([kl[o], kl[o + 1], kl[o + 2]].map(x => x.toFixed(2)).join());
        }
        uit.push({ a, b, kleur, mesh, i });
        i += 36;
      } else i += 3;
    }
    return uit;
  };
  const maat = d => d.b.map((x, as) => (x - d.a[as]).toFixed(1)).join('x');
  const plek = (d, dx = 0, dy = 0, dz = 0) => ({
    ...d,
    a: [d.a[0] + dx, d.a[1] + dy, d.a[2] + dz],
    b: [d.b[0] + dx, d.b[1] + dy, d.b[2] + dz],
  });
  const diep = (p, q) => Math.min(...[0, 1, 2].map(as => Math.min(p.b[as], q.b[as]) - Math.max(p.a[as], q.a[as])));
  const VLAK = [
    [0, 1],
    [0, 0],
    [1, 1],
    [1, 0],
    [2, 1],
    [2, 0],
  ]; // volgorde van de vlakken in een doos: +x -x +y -y +z -z
  // liggen er twee vlakken van p en q op elkaar, en kun je dat zien?
  const flikker = (p, q, buren) => {
    for (let f = 0; f < 6; f++) {
      const [as, bov] = VLAK[f];
      if (f === 3) continue;
      const kp = bov ? p.b[as] : p.a[as],
        kq = bov ? q.b[as] : q.a[as];
      if (Math.abs(kp - kq) > GELIJK || p.kleur[f] === q.kleur[f]) continue;
      const o = [0, 1, 2].filter(x => x !== as),
        lo = o.map(x => Math.max(p.a[x], q.a[x])),
        hi = o.map(x => Math.min(p.b[x], q.b[x]));
      if (hi[0] - lo[0] < 0.03 || hi[1] - lo[1] < 0.03) continue;
      for (const u of [0.1, 0.5, 0.9])
        for (const v of [0.1, 0.5, 0.9]) {
          const pt = [0, 0, 0];
          pt[as] = kp + (bov ? 0.03 : -0.03);
          pt[o[0]] = lo[0] + (hi[0] - lo[0]) * u;
          pt[o[1]] = lo[1] + (hi[1] - lo[1]) * v;
          if (!buren.some(d => [0, 1, 2].every(x => pt[x] > d.a[x] + 1e-4 && pt[x] < d.b[x] - 1e-4)))
            return (
              ['x', 'y', 'z'][as] + (bov ? '+' : '-') + ' ' + (hi[0] - lo[0]).toFixed(2) + ' bij ' + (hi[1] - lo[1]).toFixed(2)
            );
        }
    }
    return null;
  };
  const isDecor = d => Math.min(...d.b.map((x, as) => x - d.a[as])) < 0.2; // plakjes en biesjes: alleen op flikkeren nakijken

  // losse modellen: vlakken die op elkaar liggen binnen één vorm
  if (dg.MODEL)
    for (const [naam, geo] of Object.entries(dg.MODEL)) {
      const l = dozenVan({ geometry: geo });
      for (let i = 0; i < l.length; i++)
        for (let j = i + 1; j < l.length; j++) {
          const f = flikker(l[i], l[j], l);
          if (f) meld('model ' + naam, 'flikkert', maat(l[i]) + ' en ' + maat(l[j]) + ' ' + f);
        }
    }

  const moves = { ...S.moves },
    W = (await import('../../js/inhoud/werelden.js')).WERELDEN,
    { toonTot } = await import('../../js/expeditie/opkomst.js'),
    DOEL = [
      'kristal',
      'jacht',
      'zegel',
      'red',
      'lift',
      ...(__spel.G.makker ? ['bewaak'] : []),
      'ontsnap',
      'sleutel',
      'handlanger',
      'baas',
    ];
  for (let n = 0; n < aantal; n++) {
    const wereld = n % 5,
      gevaar = 1 + ((n * 3) % 7);
    S.moves = n % 2 ? { dubbel: 1, sprint: 1, muur: 1, stamp: 1 } : {};
    const m = {
      wereld,
      gevaar,
      doel: DOEL[n % DOEL.length],
      zaad: (opties.zaad || 1000) + n * 77,
      thema: n % 4,
      kamers: 9,
      n: 3,
      naam: 'Test',
      lvl: 5,
      goud: 1,
      stof: 1,
    };
    if (m.doel === 'jacht') m.soort = 'rat';
    ex.startExpeditie(m);
    G.speler.onkwetsbaar = 1e9;
    const E = ex.expeditie();
    toonTot(E.kamers.length - 1, true); // alle eilanden boven, anders meet je niets
    await new Promise(r => setTimeout(r, 0));
    for (const k of E.kamers) {
      kamers++;
      soorten[k.type] = (soorten[k.type] || 0) + 1;
    }
    const los = w.bewegers.filter(b => b.exp && b.mesh),
      losse = new Set(los.map(b => b.mesh)),
      vast = [];
    s.scene.updateMatrixWorld(true);
    s.scene.traverse(o => {
      if (!o.isMesh || !o.material?.vertexColors || losse.has(o) || o.userData.lok || o.geometry.attributes.position.count > 4e6)
        return;
      const e = o.matrixWorld.elements;
      if (Math.abs(e[0] - 1) > 1e-3 || Math.abs(e[5] - 1) > 1e-3 || Math.abs(e[10] - 1) > 1e-3) return;
      for (const d of dozenVan(o)) {
        const q = plek(d, e[12], e[13], e[14]);
        if (q.a[0] > 700 && q.b[1] > -30) vast.push(q);
      }
    });
    // rooster om snel de buren te vinden
    const R = 8,
      vakken = new Map(),
      sl = (i, j) => i * 1e5 + j,
      elk = (d, f) => {
        for (let i = Math.floor((d.a[0] - 0.1) / R); i <= Math.floor((d.b[0] + 0.1) / R); i++)
          for (let j = Math.floor((d.a[2] - 0.1) / R); j <= Math.floor((d.b[2] + 0.1) / R); j++) f(sl(i, j));
      };
    vast.forEach((d, nr) => {
      d.nr = nr;
      elk(d, k => {
        let l = vakken.get(k);
        if (!l) vakken.set(k, (l = []));
        l.push(d);
      });
    });
    const buren = d => {
      const u = new Set();
      elk(d, k => {
        for (const q of vakken.get(k) || []) if (diep(d, q) > -0.05) u.add(q);
      });
      return [...u];
    };
    const kamer = d => {
      const x = (d.a[0] + d.b[0]) / 2,
        z = (d.a[2] + d.b[2]) / 2,
        k = E.kamers.find(k => x >= k.minX && x <= k.maxX && z >= k.minZ && z <= k.maxZ);
      return k ? k.type + (k.def.vorm ? ':' + k.def.vorm : '') : '?';
    };
    const waar = d => `(exp ${n}, ${['x', 'y', 'z'].map((x, as) => ((d.a[as] + d.b[as]) / 2).toFixed(1)).join(' ')})`;
    for (const d of vast) {
      const bu = buren(d);
      for (const q of bu) {
        if (q.nr <= d.nr) continue;
        const f = flikker(d, q, bu);
        if (f) meld(kamer(d), 'flikkert', maat(d) + ' en ' + maat(q) + ' ' + f + ' ' + waar(d));
        else if (!isDecor(d) && !isDecor(q) && (d.mesh === q.mesh || opties.muren) && diep(d, q) > 0.1)
          meld(kamer(d), 'steekt', maat(d) + ' en ' + maat(q) + ' ' + diep(d, q).toFixed(2) + ' ' + waar(d));
      }
    }
    // bewegende blokken een tijdje volgen, tegen de rest en tegen elkaar
    const eigen = los.map(b => dozenVan(b.mesh)),
      gezien = new Set();
    // elke deur die open kan vallen staat ook in de weg als hij dicht is, maar beweegt niet: alleen nakijken op flikkeren
    for (let t = 0; t < (opties.tijd || 40); t += 0.12) {
      for (const b of los) if (b.werk) b.werk(b, 5000 + t, 0.12);
      const nu = [];
      los.forEach((b, i) => {
        if (!b.mesh.visible && b.werk) return;
        const r = b.mesh.rotation;
        if (r.x || r.y || r.z) return;
        const p = b.mesh.position;
        for (const d of eigen[i]) {
          const q = plek(d, p.x, p.y, p.z);
          q.los = i;
          q.werk = !!b.werk;
          nu.push(q);
        }
      });
      const cellen = new Map();
      for (const d of nu)
        elk(d, k => {
          let l = cellen.get(k);
          if (!l) cellen.set(k, (l = []));
          l.push(d);
        });
      for (const d of nu) {
        if (!d.werk && t > 0) continue;
        const bu = buren(d),
          mee = new Set();
        elk(d, k => {
          for (const q of cellen.get(k) || []) if (q !== d && diep(d, q) > -0.05) mee.add(q);
        });
        for (const q of [...bu, ...mee]) {
          const id = n + ':' + d.los + ':' + (q.los ?? 'v' + q.nr);
          if (gezien.has(id)) continue;
          const zelf = q.los === d.los;
          if (zelf && t > 0) continue;
          const f = flikker(d, q, [...bu, ...mee, d]);
          if (f) {
            gezien.add(id);
            meld(kamer(d), 'flikkert (los)', maat(d) + ' en ' + maat(q) + ' ' + f + ' ' + waar(d));
          } else if (!zelf && d.werk && !isDecor(d) && !isDecor(q) && diep(d, q) > 0.02) {
            gezien.add(id);
            meld(kamer(d), 'schuift', maat(d) + ' door ' + maat(q) + ' ' + diep(d, q).toFixed(2) + ' ' + waar(d));
          }
        }
      }
    }
    ex.sluitExpeditie();
    S.run = null;
    if (G.kerker) s.uit();
  }
  // de stad: wat daar vast staat en drijft (rechte vormen; de scheve platen van het schild vallen erbuiten)
  {
    s.scene.updateMatrixWorld(true);
    const l = [],
      losse = new Set(w.bewegers.map(b => b.mesh));
    s.scene.traverse(o => {
      if (!o.isMesh || !o.geometry.attributes.color || !o.visible) return;
      const e = o.matrixWorld.elements;
      if (e[12] > 700 || Math.abs(e[0] - 1) > 1e-3 || Math.abs(e[10] - 1) > 1e-3) return;
      for (const d of dozenVan(o)) {
        const q = plek(d, e[12], e[13], e[14]);
        if (q.a[0] < 700) l.push({ ...q, los: losse.has(o) });
      }
    });
    for (let i = 0; i < l.length; i++)
      for (let j = i + 1; j < l.length; j++) {
        if (diep(l[i], l[j]) < -0.05) continue;
        const f = flikker(l[i], l[j], l);
        if (f)
          meld(
            'stad',
            'flikkert',
            maat(l[i]) + ' en ' + maat(l[j]) + ' ' + f + ' bij ' + l[i].a.map(x => x.toFixed(0)).join(' '),
          );
        else if (l[i].los && l[j].los && diep(l[i], l[j]) > 0.02) meld('stad', 'steekt', maat(l[i]) + ' en ' + maat(l[j]));
      }
    soorten.stad = l.length;
  }
  S.moves = moves;
  return { kamers, soorten, fouten: [...fouten.values()].sort((a, b) => b.keer - a.keer) };
};
