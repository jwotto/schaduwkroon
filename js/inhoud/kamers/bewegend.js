// Platformkamers waar iets groots beweegt of gebeurt.
import { schadeSpeler } from '../../spel/schade.js';
import { stoot, v3 } from '../../spel/effecten.js';
import { G } from '../../staat.js';
import { sfx } from '../../geluid.js';
import { klem, kies, stuur } from '../../basis.js';
import { TG, U } from '../../expeditie/tegels.js';

export const BEWEGEND = {
  // de schakelkamer: een brug die er alleen ligt zolang er iemand op de drukplaat staat. Botto doet dat voor je
  schakel: {
    kans: 1,
    maak(c) {
      const w = 11,
        h = 7,
        lava = !!c.kl.lava && c.r() < 0.5,
        pj = c.rk([1, 5]);
      return {
        w,
        h,
        rIn: 3,
        rOut: 3,
        uitY: 0,
        soort: 'platform',
        hoek: 0,
        teken: i => (i <= 3 || i >= w - 3 ? '.' : lava ? '^' : ' '),
        bouw(k) {
          const [px, pz] = k.p(2, pj),
            S_ = (k.schakel = { px, pz, aan: 0, vast: false, tot: 0, zei: false }),
            delen = [];
          k.blok(U(2), U(pj), 0.1, 3, 3, c.kl.beweeg, { h: 0.1, punt: false }); // de plaat zelf
          k.post(2, pj, () => {
            if (!S_.zei) {
              S_.zei = true;
              stuur(
                'bottoZeg',
                G.botto?.neer
                  ? 'Ik lig even. Ga zelf op die plaat staan en ren.'
                  : kies([
                      'Ik sta. Ga maar. Ik sta hier prima.',
                      'Plaat ingedrukt. Dit is mijn hele taak nu.',
                      'Loop maar. Ik houd hem vast. Denk ik.',
                    ]),
              );
            }
          });
          const stuk = (TG * (w - 7)) / 5; // vijf stukken die precies tussen de twee oevers passen
          for (let n = 0; n < 5; n++)
            delen.push(
              k.blok(U(4) - 2 + (n + 0.5) * stuk, U(3), 0, stuk, 3.4, c.kl.plat, {
                h: 0.5,
                los: true,
                werk: (b, t) => {
                  if (n === 0) {
                    const sp = G.speler,
                      bo = G.botto,
                      op = (o, r) => o && Math.hypot(o.pos.x - px, o.pos.z - pz) < r && Math.abs(o.pos.y - k.y) < 2.5,
                      [x0, z0] = k.m(0, U(3)),
                      pu = (sp.pos.x - x0) * k.voor[0] + (sp.pos.z - z0) * k.voor[1];
                    if (op(sp, 1.7) || (bo && !bo.neer && op(bo, 2.2))) S_.tot = t + (bo && bo.neer ? 4 : 0.6);
                    if (!S_.vast && pu > U(w - 3) - 1 && Math.abs(sp.pos.y - k.y) < 2.5 && k.binnen(sp.pos.x, sp.pos.z, 0)) {
                      S_.vast = true;
                      if (bo) bo.postPos = null;
                      sfx('questKlaar', { vol: 0.5 });
                    }
                    const wil = S_.vast || t < S_.tot;
                    if (wil && S_.aan === 0) sfx('brugUit');
                    S_.aan = klem(S_.aan + (wil ? 1 : -1) * 0.07, 0, 1);
                  }
                  const zie = S_.aan * 5 > n + 0.5;
                  if (zie !== b.aan) {
                    b.aan = zie;
                    b.mesh.visible = zie;
                  }
                  b.zetLok(0, zie ? 0 : -0.4, 0);
                },
              }),
            );
          for (const b of delen) {
            b.aan = false;
            b.mesh.visible = false;
          }
          if (c.r() < 0.6) k.raap('stof', U(w - 2), U(c.rk([1, 5])), 0.1);
        },
      };
    },
  },
  // een brug die onder je voeten wegvalt: rennen en niet stilstaan. Om de paar tegels ligt een vaste steen om adem te halen
  valbrug: {
    kans: 1,
    maak(c) {
      const w = 12 + c.ri(0, 3),
        h = 9,
        lava = !!c.kl.lava && c.r() < 0.5;
      return {
        w,
        h,
        rIn: 4,
        rOut: 4,
        uitY: 0,
        soort: 'platform',
        hoek: 0,
        teken: i => (i <= 2 || i >= w - 3 ? '.' : lava ? '^' : ' '),
        bouw(k) {
          let u = U(2) + 0.2,
            ww = U(4),
            n = 0;
          const eind = U(w - 3) - 2;
          k.brug = [];
          while (u + 3.5 < eind - 1.7) {
            u += 3.5;
            ww = klem(ww + c.rr(-1.7, 1.7), U(2), U(h - 3));
            n++;
            const [x, z] = k.m(u, ww),
              vast = n % 5 === 0;
            if (vast) {
              k.blok(u, ww, lava ? 0.9 : 0, 3.2, 3.2, c.kl.plat, { h: 0.7, rand: true });
              k.brug.push({ x, z, b: null });
              if (c.r() < 0.5) k.raap('stof', u, ww, (lava ? 0.9 : 0) + 0.1);
              continue;
            }
            const b = k.blok(u, ww, lava ? 0.9 : 0, 3.2, 3.2, c.kl.beweeg, {
              h: 0.5,
              los: true,
              werk: (b, t) => {
                if (!b.valT) {
                  if (G.speler.doos === b) {
                    b.valT = t + 0.5;
                    sfx('barst', { vol: 0.4 });
                  }
                  return;
                }
                const d = t - b.valT;
                if (d < 0)
                  b.zetLok(Math.sin(t * 70) * 0.07, 0, Math.cos(t * 55) * 0.07); // hij trilt even
                else if (d < 0.8) {
                  b.zetLok(0, -d * d * 16, 0);
                  if (d > 0.12) b.aan = false;
                } // en valt
                else if (d < 3.6) b.mesh.visible = false;
                else {
                  b.valT = 0;
                  b.aan = true;
                  b.mesh.visible = true;
                  b.zetLok(0, 0, 0);
                } // na een paar tellen ligt hij er weer
              },
            });
            k.brug.push({ x, z, b });
          }
          if (c.gevaar >= 3)
            for (let a = c.ri(1, 2); a > 0; a--)
              k.vijand(c.rk(c.W.vlieg), w / 2 + c.rr(-2, 2), c.rr(2, 6), { meteen: true, y: k.y + 4 });
        },
      };
    },
  },
  // de achtervolging: een smalle gang waar een rotsblok achter je aan rolt. Spring over de drempels, of duik een nis in en laat hem voorbij
  rolsteen: {
    kans: 1,
    maak(c) {
      const w = 14 + c.ri(0, 3),
        h = 5,
        nis = new Map();
      for (let i = 5; i < w - 4; i += c.ri(3, 4)) nis.set(i, c.r() < 0.5 ? 1 : 3);
      return {
        w,
        h,
        rIn: 2,
        rOut: 2,
        uitY: 0,
        soort: 'platform',
        hoek: 0,
        muurHoog: 6,
        teken: (i, j) => (j === 2 || nis.get(i) === j ? '.' : '#'),
        bouw(k) {
          const snel = 6.6 + 0.25 * Math.min(6, c.gevaar),
            eind = U(w - 3),
            begin = U(1);
          for (let i = 4; i < w - 4; i += 2)
            if (!nis.has(i) && c.r() < 0.75) k.blok(U(i), U(2), 0.05, 1, TG, c.kl.rand, { h: 0.05, punt: false }); // lage richels in de vloer
          for (const [i, j] of nis) if (c.r() < 0.6) k.raap('stof', U(i), U(j), 0.1);
          k.steen = k.blok(begin, U(2), 3.4, 3.4, 3.4, c.kl.muur, {
            h: 3.4,
            los: true,
            werk: (b, t) => {
              b.aan = false;
              const sp = G.speler,
                midden = extra => {
                  b.mesh.position.y = b.y0 - 1.7 + 0.06 + extra;
                };
              if (!b.start) midden(0);
              const [x0, z0] = k.m(0, U(2)),
                [vx, vz] = k.voor,
                pu = (sp.pos.x - x0) * vx + (sp.pos.z - z0) * vz,
                pw = Math.abs(-(sp.pos.x - x0) * vz + (sp.pos.z - z0) * vx);
              if (b.klaar) return;
              if (!b.start) {
                b.mesh.visible = pu > -TG;
                if (pu > U(3) && pu < eind && pw < TG) {
                  b.start = t;
                  sfx('puin', { vol: 0.7 });
                  sfx('rommel');
                }
                return;
              }
              const u = begin + (t - b.start) * snel;
              const rol = (((u - begin) / 3.4) * Math.PI) / 2;
              b.zetLok(u - begin, 0, 0);
              midden(1.7 * (Math.abs(Math.cos(rol)) + Math.abs(Math.sin(rol)) - 1));
              b.mesh.rotation.z = -rol * vx;
              b.mesh.rotation.x = rol * vz;
              b.u = u; // hij kantelt om zijn midden en gaat op zijn punt omhoog, dus nooit door de vloer
              if (((t * 3) | 0) !== b.tik) {
                b.tik = (t * 3) | 0;
                sfx('rommel', { vol: 0.35 });
              }
              if (!b.raakte && Math.abs(pu - u) < 2.1 && pw < 2.3 && sp.pos.y < k.y + 3.2 && !sp.dood) {
                b.raakte = true;
                schadeSpeler(sp.stats.maxLeven * (c.gevaar < 2 ? 0.15 : 0.25), { vast: true });
                sfx('bonk', { toon: -5 });
              }
              if (u >= eind) {
                b.klaar = true;
                b.mesh.visible = false;
                sfx('puin');
                stoot(v3(...[k.m(eind, U(2))[0], k.y + 1.6, k.m(eind, U(2))[1]]), 30, [c.kl.muur, c.kl.rand], 8, 8, 1.3);
              }
            },
          });
          k.steen.mesh.geometry.translate(0, 1.7, 0); // draait om zijn eigen midden
        },
      };
    },
  },
  // een toren waar de lava achter je aan omhoog komt
  // de afdaling: je komt bovenin binnen en springt van tree naar tree omlaag. Beneden liggen stekels of lava
  afdaling: {
    kans: 1,
    maak(c) {
      const n = 4,
        stap = 2.6,
        D = n * stap,
        w = 6 + n * 2,
        h = 9,
        lava = !!c.kl.lava;
      return {
        w,
        h,
        rIn: 4,
        rOut: 4,
        uitY: 0,
        inY: -D,
        soort: 'platform',
        muurHoog: 8,
        hoek: 0,
        teken: i => (lava && i >= 3 && i <= w - 4 ? '^' : '.'),
        bouw(k) {
          k.blok(U(0), U(4), D, TG, TG, c.kl.plat, { h: D, punt: false });
          k.blok(2 * TG, U(4), D, 2 * TG, 3 * TG, c.kl.plat, { h: D, punt: false, rand: true }); // het bordes waar je binnenkomt
          for (let a = 0; a < n; a++) {
            const i = 3.6 + a * 2,
              kant = a % 2 ? 6 : 2,
              hh = D - (a + 0.6) * stap;
            k.routeP(i, hh, kant);
            k.plat(i, kant, hh, 1.6, 1.6, { rand: true, dun: true });
            if (c.r() < 0.4) k.raap('stof', U(i), U(kant), hh + 0.1);
          }
          if (!lava) for (let i = 3; i <= w - 4; i++) for (const j of [2, 4, 6]) if (c.r() < 0.55) k.stekel(i, j, c.r() * 3);
          k.bonus(U(w / 2), U(4), D * 0.5);
          if (c.gevaar >= 2) k.vijand(c.rk(c.W.schut), w - 2, c.rk([2, 6]), { meteen: true });
        },
      };
    },
  },
  // de rit: twee platforms varen naast elkaar over de afgrond. Onderweg staan er balken in de weg: spring eroverheen of stap over naar het andere platform
  rit: {
    kans: 1,
    maak(c) {
      const w = 14,
        h = 9,
        lava = !!c.kl.lava && c.r() < 0.4,
        y = lava ? 0.9 : 0,
        snel = 0.42 + 0.03 * Math.min(4, c.gevaar),
        f = c.r() * 6;
      return {
        w,
        h,
        rIn: 4,
        rOut: 4,
        uitY: 0,
        soort: 'platform',
        hoek: 0,
        teken: i => (i <= 2 || i >= w - 3 ? '.' : lava ? '^' : ' '),
        bouw(k) {
          const mid = U(w / 2 - 0.5),
            amp = ((w - 6) * TG) / 2 - 1.8 - 0.05,
            /* tot vlak voor de oever, niet erdoorheen */ banen = [U(3), U(5)];
          for (const ww of banen)
            k.blok(mid, ww, y, 3.6, 3.6, c.kl.beweeg, {
              h: 0.5,
              los: true,
              werk: (b, t) => b.zetLok(-Math.cos(t * snel + f) * amp, 0, 0),
            });
          [0.3, 0.5, 0.7].forEach((deel, a) => {
            const u = U(3) + (U(w - 4) - U(3)) * deel,
              baan = (a + (f > 3 ? 1 : 0)) % 2;
            k.blok(u, banen[baan], y + 1.05, 0.9, 4, c.kl.muur, { h: 0.75, punt: false });
            k.raap('stof', u, banen[1 - baan], y + 1.6);
          });
          k.bonus(mid, U(4), y + 3.2);
          if (c.gevaar >= 2) k.vijand(c.rk(c.W.schut), w - 2, c.rk([2, 6]), { meteen: true });
        },
      };
    },
  },
  // de draaiende toren: een wenteltrap van losse treden die om een zuil draait. Stap erop als de onderste langskomt en eraf bij de uitgang
  draaitoren: {
    kans: 1,
    maak(c) {
      const n = 8,
        stapH = 1.3,
        w = 9,
        h = 9,
        R = 9.5,
        snel = 0.32 + 0.03 * Math.min(4, c.gevaar);
      return {
        w,
        h,
        rIn: 4,
        rOut: 4,
        uitY: n * stapH,
        soort: 'platform',
        muurHoog: n * stapH + 8,
        hoek: 0,
        bouw(k) {
          k.blok(U(4), U(4), n * stapH + 3, 3, 3, c.kl.muur, { h: n * stapH + 3, punt: false }); // de zuil in het midden
          for (let a = 0; a < n; a++)
            k.blok(U(4), U(4), (a + 1) * stapH, 3.4, 3.4, a % 2 ? c.kl.beweeg : c.kl.plat, {
              h: 0.5,
              los: true,
              werk: (b, t) => {
                const hoek = t * snel - a * ((Math.PI * 2) / n) + Math.PI;
                b.zetLok(Math.cos(hoek) * R, 0, Math.sin(hoek) * R);
              },
            });
          {
            const van = U(4) + R + 1.7 + 0.15,
              tot = TG * (w - 1);
            k.blok((van + tot) / 2, U(4), n * stapH, tot - van, 6.4, c.kl.plat, { h: n * stapH, punt: false, rand: true });
          } // begint net voorbij de treden die langsdraaien
          k.raap('stof', U(4), U(1.6), 2.4);
          k.bonus(U(4), U(6.4), n * stapH * 0.6);
        },
      };
    },
  },
};
