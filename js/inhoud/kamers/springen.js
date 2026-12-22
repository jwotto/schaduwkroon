// Platformkamers waar je zelf je weg zoekt: springen, klimmen, bukken en op tijd zijn.
import { kan } from '../../spel/held.js';
import { schadeSpeler } from '../../spel/schade.js';
import { stoot, v3 } from '../../spel/effecten.js';
import { G } from '../../staat.js';
import { sfx } from '../../geluid.js';
import { klem } from '../../basis.js';
import { TG, U } from '../../expeditie/tegels.js';

// Bouwt de eilanden van een eilandenkamer. Een bewegend eiland krijgt het stuk waarin het heen en weer kan zonder een ander eiland, een oever
// (u0 en u1) of een muur (w0 en w1) te raken. Past dat in de lengte niet, dan gaat het in de breedte.
function zetEilanden(k, eil, u0, u1, w0, w1) {
  const LUCHT = 0.35,
    reik = (e, langs) => {
      // [laagste, hoogste] plek van het midden
      const m = langs ? e.u : e.ww,
        half = (langs ? e.lu : e.lw) / 2 + LUCHT;
      let lo = Math.max(m - e.beweeg.amp, Math.min(m, (langs ? u0 : w0) + half)),
        hi = Math.min(m + e.beweeg.amp, Math.max(m, (langs ? u1 : w1) - half));
      for (const a of eil) {
        if (a === e) continue;
        const dwars = langs
          ? Math.abs(a.ww - e.ww) - (a.lw + e.lw) / 2 - (a.dw || 0)
          : Math.abs(a.u - e.u) - (a.lu + e.lu) / 2 - (a.du || 0);
        if (dwars > LUCHT || a.y - a.h > e.y + LUCHT || e.y - e.h > a.y + LUCHT) continue;
        const am = langs ? a.u : a.ww,
          ah = half + (langs ? a.lu : a.lw) / 2 + ((langs ? a.du : a.dw) || 0);
        if (am < m) lo = Math.max(lo, Math.min(m, am + ah));
        else hi = Math.min(hi, Math.max(m, am - ah));
      }
      return [lo, hi];
    };
  for (const e of eil) {
    e.du = e.dw = 0;
  }
  for (const e of eil)
    if (e.beweeg) {
      let langs = !e.beweeg.as,
        [lo, hi] = reik(e, langs);
      if (hi - lo < 2.4) {
        const [l2, h2] = reik(e, !langs);
        if (h2 - l2 > hi - lo) {
          langs = !langs;
          lo = l2;
          hi = h2;
        }
      }
      const m = langs ? e.u : e.ww;
      e.langs = langs;
      e.mid = (lo + hi) / 2 - m;
      e.uit = (hi - lo) / 2;
      e[langs ? 'du' : 'dw'] = Math.max(hi - m, m - lo);
    }
  for (const e of eil)
    k.blok(
      e.u,
      e.ww,
      e.y,
      e.lu,
      e.lw,
      e.beweeg ? k.kl.beweeg : e.kleur,
      e.beweeg
        ? {
            h: e.h,
            los: true,
            werk: (b, t) => {
              const s = e.mid + Math.sin(t * e.beweeg.snel + e.beweeg.f) * e.uit;
              b.zetLok(e.langs ? s : 0, 0, e.langs ? 0 : s);
            },
          }
        : { h: e.h, rand: e.rand },
    );
}

export const SPRINGEN = {
  eilanden: {
    kans: 2,
    maak(c) {
      const w = 11 + c.ri(0, 3),
        h = 9,
        lava = !!c.kl.lava && c.r() < 0.4;
      return {
        w,
        h,
        rIn: 4,
        rOut: 4,
        uitY: 0,
        soort: 'platform',
        hoek: 0,
        teken: (i, j) => (i <= 2 || i >= w - 3 ? '.' : lava ? '^' : ' '),
        bouw(k) {
          let u = U(2) + 2,
            ww = U(4),
            y = lava ? 0.9 : 0;
          const eind = U(w - 3) - 2,
            wMin = U(1.5),
            wMax = U(h - 2.5),
            lang = kan('dubbel') && c.gevaar >= 2,
            ver = kan('sprint') && kan('dubbel'); // wat je hebt geleerd maakt de kamers lastiger: bredere gaten met de dubbele sprong, nog bredere met de luchtsprint
          k.pad = [{ p: k.m(U(2) + 2, U(4)), y: 0, s: 4, vast: true }];
          const eil = []; // eerst alles uitzetten, dan pas bouwen: zo weet elk bewegend eiland hoeveel ruimte het heeft
          for (let n = 0; n < 12; n++) {
            const licht = !kan('dubbel'),
              sprintGat = ver && n > 0 && c.r() < 0.3,
              stap = sprintGat ? c.rr(14, 15.5) : c.rr(lang ? 6.2 : 5.2, lang ? 9 : licht ? 6.1 : 6.8);
            if (u + stap > eind - 2.5) break; // zonder dubbele sprong blijven de gaten klein en de treden laag
            u += stap;
            ww = klem(ww + c.rr(licht ? -3 : -4.5, licht ? 3 : 4.5), wMin, wMax);
            y = klem(y + (sprintGat ? c.rr(-0.6, 0.2) : c.rr(-0.9, licht ? 0.7 : lang ? 2.2 : 1.3)), lava ? 0.9 : -0.5, 4.5);
            const s = c.rr(2.8, 3.8),
              soort = c.r(),
              beweegt = soort < 0.28 && n > 0 && !sprintGat;
            k.pad.push({ p: k.m(u, ww), y, s, vast: !beweegt, sprint: sprintGat });
            if (beweegt) {
              const as = c.r() < 0.5,
                amp = c.rr(1.8, 3),
                snel = c.rr(0.8, 1.4),
                f = c.r() * 6;
              eil.push({ u, ww, y, lu: s, lw: s, h: 0.7, beweeg: { as, amp, snel, f } });
            } else {
              const breed = sprintGat ? s + 0.8 : s * c.rk([0.8, 1, 1, 1.5, 2.1]);
              eil.push({
                u,
                ww,
                y,
                lu: sprintGat ? s + 0.8 : s,
                lw: breed,
                h: breed > s * 1.4 ? 1.1 : 0.7,
                kleur: sprintGat ? c.kl.rand : c.kl.plat,
                rand: sprintGat || soort > 0.7,
              });
            }
            if (c.r() < 0.22) k.raap('stof', u, ww, y + 0.1);
          }
          zetEilanden(k, eil, U(2) + 2, eind, TG, U(h - 1) - 2);
          // een zijpad met iets moois: verder springen dan nodig
          if (c.r() < 0.7) {
            const bu = (U(2) + 2 + eind) / 2,
              bw = c.r() < 0.5 ? wMin - 1 : wMax + 1,
              by = c.rr(2.2, 3.6),
              vrij =
                [0, 1.5, -1.5, 3, -3, 4.5, -4.5, 6, -6]
                  .map(d => bu + d)
                  .find(
                    x =>
                      x > U(3) &&
                      x < eind - 2 &&
                      !eil.some(e => Math.abs(e.u - x) < e.lu / 2 + 1.7 + e.du && Math.abs(e.ww - bw) < e.lw / 2 + 1.7 + e.dw),
                  ) ?? null; // niet boven of door een ander eiland heen
            if (vrij !== null) {
              k.blok(vrij, bw, by, 3, 3, c.kl.rand, { h: 0.7, rand: true });
              k.bonus(vrij, bw, by + 0.1);
            }
          }
          if (c.gevaar >= 3)
            for (let n = c.ri(1, 2); n > 0; n--)
              k.vijand(c.rk(c.W.vlieg), w / 2 + c.rr(-2, 2), c.rr(2, 6), { meteen: true, y: k.y + 4 });
        },
      };
    },
  },
  klim: {
    kans: 1,
    maak(c) {
      const n = 3 + (c.gevaar >= 2 ? 1 : 0),
        stapH = kan('dubbel') ? 3.7 : 2.75,
        w = 5 + n * 2,
        h = 9; // met de dubbele sprong zijn de treden hoger: springen, nog eens springen, vastpakken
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
          for (let a = 0; a < n; a++) {
            const kant = a % 2 ? 6 : 2,
              hh = (a + 1) * stapH;
            k.routeP(2.5 + a * 2, hh, kant);
            if (a === 1 && n > 2) {
              const f = c.r() * 6;
              k.blok(U(2.5 + a * 2), U(kant), hh, 7, 8, c.kl.beweeg, {
                h: 0.7,
                los: true,
                rand: true,
                werk: (b, t) => b.zetLok(0, 0, Math.sin(t * 0.9 + f) * 1.9),
              });
            } /* de tweede tree schuift heen en weer */ else k.plat(2.5 + a * 2, kant, hh, 2, 3, { rand: true });
            if (a === 1 && c.gevaar >= 2) k.vijand(c.rk(c.W.schut), 2.5 + a * 2, kant, { meteen: true, y: k.y + hh + 0.5 });
            if (c.r() < 0.3) k.raap('stof', U(2.5 + a * 2), U(kant), hh + 0.1);
          }
          k.plat(w - 2.5, 4, n * stapH, 2, 3, { rand: true });
          if (c.r() < 0.6) {
            k.plat(2, 4, n * stapH + 1.4, 1, 1, { rand: true, kleur: c.kl.rand, dun: true });
            k.bonus(U(2), U(4), n * stapH + 1.5);
          }
          for (let a = c.ri(0, c.gevaar); a > 0; a--) k.vijand(c.rk(c.W.zwak), c.ri(2, w - 3), c.r() < 0.5 ? 1 : 7);
        },
      };
    },
  },
  schacht: {
    kans: () => (kan('muur') ? 2 : 0),
    maak(c) {
      return {
        w: 8,
        h: 7,
        rIn: 3,
        rOut: 3,
        uitY: 9,
        soort: 'platform',
        muurHoog: 17,
        hoek: 0,
        bouw(k) {
          // een korte, hoge schacht vlak voor de uitgang: van muur naar muur omhoog en bovenaan zo de richel op
          const u = U(4.4),
            ww = U(3);
          k.blok(u, ww - 2.3, 13, 6.4, 1.4, c.kl.muur, { h: 13, punt: false });
          k.blok(u, ww + 2.3, 13, 6.4, 1.4, c.kl.muur, { h: 13, punt: false });
          k.blok(U(6.1) - 0.1, ww, 9, 3.4, 6.4, c.kl.plat, { h: 9, punt: false, rand: true }); // de richel sluit de schacht aan de achterkant af
          k.routeP(6.1, 9, 3);
          if (c.r() < 0.5) k.bonus(u, ww - 2.3, 13.1);
        },
      };
    },
  },
  tunnel: {
    kans: 2,
    maak(c) {
      const w = 12 + c.ri(0, 3),
        stukken = [];
      for (let i = 3; i < w - 3; i += 2) stukken.push([i, c.rk(['balk', 'stekel', 'zaag', 'lava', 'pers', 'zaag', 'pers'])]);
      const lavaKol = new Set(stukken.filter(s => s[1] === 'lava').map(s => s[0]));
      return {
        w,
        h: 5,
        rIn: 2,
        rOut: 2,
        uitY: 0,
        soort: 'platform',
        muurHoog: 6,
        hoek: 0,
        teken: i => (lavaKol.has(i) ? '^' : '.'),
        bouw(k) {
          for (const [i, wat] of stukken) {
            if (wat === 'balk') k.blok(U(i), U(2), 4.6, 2.6, 12, c.kl.rand, { h: 3.45, punt: false, muur: true });
            else if (wat === 'pers') {
              const f = c.r() * 6,
                snel = c.rr(1.5, 2.2); // een blok dat uit het plafond komt stampen: wacht tot hij omhoog gaat en ren eronderdoor
              k.blok(U(i), U(2), 6, 2.6, 12, c.kl.beweeg, {
                h: 3.2,
                los: true,
                werk: (b, t) => {
                  const s = Math.sin(t * snel + f),
                    omlaag = Math.max(0, s) ** 3;
                  b.zetLok(0, -omlaag * 2.75, 0);
                  {
                    const sp = G.speler;
                    if (
                      omlaag > 0.55 &&
                      !b.raakT &&
                      k.actief &&
                      sp.pos.x > b.minX - 0.3 &&
                      sp.pos.x < b.maxX + 0.3 &&
                      sp.pos.z > b.minZ - 0.3 &&
                      sp.pos.z < b.maxZ + 0.3 &&
                      Math.abs(sp.pos.y - k.y) < 2
                    ) {
                      b.raakT = 1;
                      schadeSpeler(sp.stats.maxLeven * 0.15, { vast: true });
                      stoot(v3(sp.pos.x, sp.pos.y + 1.6, sp.pos.z), 10, c.kl.beweeg, 4, 4);
                    } else if (omlaag < 0.3) b.raakT = 0;
                  }
                  if (omlaag > 0.95 && !b.plofT) {
                    b.plofT = 1;
                    if (k.actief && !k.schoon) sfx('bonk', { vol: 0.25 });
                  } else if (omlaag < 0.5) b.plofT = 0;
                },
              });
            } else if (wat === 'stekel') for (const j of [1, 2, 3]) k.stekel(i, j, c.r() * 3);
            else if (wat === 'zaag') k.zaag(i, 2, c.rr(1.4, 2.4), c.r() * 6);
          }
          if (c.gevaar >= 2) for (let a = c.ri(1, 2); a > 0; a--) k.vijand(c.rk(c.W.zwak), w - 2, c.ri(1, 3));
          if (c.r() < 0.5) k.raap('stof', U(w - 2), U(1), 0.1);
        },
      };
    },
  },
  // platforms die om de beurt verschijnen en verdwijnen: wachten, kijken, rennen
  knipper: {
    kans: m => (m.gevaar >= 2 ? 2 : 1),
    maak(c) {
      const w = 11 + c.ri(0, 2),
        h = 9;
      return {
        w,
        h,
        rIn: 4,
        rOut: 4,
        uitY: 0,
        soort: 'platform',
        hoek: 0,
        teken: i => (i <= 2 || i >= w - 3 ? '.' : ' '),
        bouw(k) {
          let u = U(2) + 2,
            ww = U(4),
            n = 0;
          const eind = U(w - 3) - 2,
            tempo = c.rr(0.34, 0.46) * (1 + 0.12 * ['dubbel', 'sprint', 'muur'].filter(kan).length);
          k.knip = [];
          const baan = [U(4) - c.rr(1.9, 2.5), U(4) + c.rr(1.9, 2.5)];
          if (c.r() < 0.5) baan.reverse();
          while (u + 5 < eind - 1.5) {
            u += c.rr(3.3, 4.1);
            ww = baan[n % 2];
            const groep = n++ % 2,
              vast = n % 3 === 0,
              [x, z] = k.m(u, ww);
            if (vast) {
              k.blok(u, ww, 0, 3.2, 3.2, c.kl.plat, { h: 0.7, rand: true });
              k.knip.push({ x, z, b: null });
              if (c.r() < 0.3) k.raap('stof', u, ww, 0.1);
            } else
              k.knip.push({
                x,
                z,
                b: k.blok(u, ww, 0, 3.4, 3.4, c.kl.beweeg, {
                  h: 0.5,
                  los: true,
                  werk: (b, t) => {
                    const f = (t * tempo + groep * 0.5) % 1,
                      aan = f < 0.62;
                    b.aan = aan;
                    b.mesh.visible = aan && (f < 0.5 || Math.floor(t * 14) % 2 === 0);
                  },
                }),
              });
          }
          const over = eind - u - 1.7;
          if (over > 2.6) {
            const tu = u + 1.7 + over / 2,
              ts = Math.min(2.6, over - 0.8),
              [x, z] = k.m(tu, ww);
            k.blok(tu, ww, 0, ts, ts, c.kl.plat, { h: 0.7, rand: true });
            k.knip.push({ x, z, b: null });
          } // de laatste sprong naar de overkant is nooit verder dan de rest
          if (c.r() < 0.6) {
            const bu = (U(2) + 2 + eind) / 2,
              bw = c.r() < 0.5 ? U(1) : U(h - 2);
            k.blok(bu, bw, 2.4, 2.6, 2.6, c.kl.rand, { h: 0.7, rand: true });
            k.bonus(bu, bw, 2.5);
          }
        },
      };
    },
  },
  toren: {
    kans: m => (m.gevaar >= 2 && kan('dubbel') ? 2 : 0),
    maak(c) {
      const n = 5,
        stapH = 2.7,
        w = 9,
        h = 9;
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
          const plekken = [
            [2, 2],
            [5, 1.5],
            [6.5, 4.5],
            [5, 6.7],
            [2.5, 6.5],
          ]; // een wenteltrap langs de muren
          plekken.forEach(([i, j], a) => {
            k.routeP(i, (a + 1) * stapH, j);
            k.plat(i, j, (a + 1) * stapH, 1.5, 1.5, { rand: true, dun: false });
            if (a === 2 && c.r() < 0.5) k.raap('stof', U(i), U(j), (a + 1) * stapH + 0.1);
          });
          k.blok(U(4.5), U(4.5), n * stapH, 14, 5, c.kl.plat, { h: 0.8, punt: false, rand: true }); // de brug naar de uitgang, bovenin
          k.routeP(4.5, n * stapH, 4.5);
          k.blok(29.5, 19.25, n * stapH, 5, 6.5, c.kl.plat, { h: 0.8, punt: false, rand: true }); // sluit aan op de brug en ligt breed voor de deur
          k.lava(n * stapH - 1.3);
        },
      };
    },
  },
};
