// De skilltree van Botto. Hij heeft geen klasse: waar hij de meeste punten in heeft, dat wordt hij (zijn titel en wat hij in zijn hand heeft).
// Hij krijgt een punt per level. Eén blok per tak: id, naam, kort, kl (kleur), teken(k) (wat hij vasthoudt) en vijf talenten.
//
// Een talent heeft dezelfde velden als dat van een klasse (klassen/index.js), en deze momenten voor Botto zelf, met (b, k, n). b is Botto, n is 1 of 2:
//   help(b, k, n)      gaat voor schieten: geef true als hij je helpt
//   werk(b, k, n)      elk beeldje. k = { sp, st, vijanden, tijd, doel, gevecht, mag (mag hij van jou zijn krachten gebruiken?), schade(), genees(), schild(), zeg(zinnen, kans) }
//   schot(b, k, n)     hij gaat schieten: k.aantal, k.knal en k.brand. b.schoten telt mee
//   geraakt(b, k, n)   hij kreeg een klap van k.v (of van niemand)
//   genas(b, k, n)     hij heeft jou net genezen
import { K, HEX, TAU, kies, stuur } from '../basis.js';
import { stoot, getal, ring, flits, zuil, koepel, v3 } from '../spel/effecten.js';
import { gevaar } from '../spel/gevaar.js';
import { sfx } from '../geluid.js';

const vecht = v => !v.dood && !v.weg && !v.def.dier && !v.def.pop && (v.staat === 'jaag' || v.staat === 'aanval');
export const BOTTO_TAKKEN = [
  {
    id: 'tank',
    naam: 'Tank',
    kort: 'Kom maar bij mij',
    kl: '#7ab4ff',
    teken({ g, vul, hx, hy, tv }) {
      vul(() => g.arc(hx + 8, hy + 2, 40, 0, TAU), HEX.BLAUW);
      vul(() => g.arc(hx + 8, hy + 2, 26, 0, TAU), HEX.CREAM, 4);
      vul(() => g.arc(hx + 8, hy + 2, 10, 0, TAU), tv > 0 ? HEX.CREAM : HEX.ZON, 4);
    },
    talenten: [
      {
        id: 'b_lok',
        tak: 0,
        rij: 0,
        naam: 'Kom maar hier',
        icoon: 'roep',
        tekst: 'Botto gaat vooraan staan en lokt monsters naar zich toe.',
        meester: 'Ook de grote komen eraan, en ze blijven langer.',
        // hij gaat vooraan staan: tussen jou en de vijand die het dichtst bij je is
        plek(b, { sp, doel, vijanden }, kiesPlek) {
          b.plekT = 0.5;
          const v = vijanden.filter(vecht).reduce((m, x) => (x.pos.distanceTo(sp.pos) < m.pos.distanceTo(sp.pos) ? x : m), doel);
          return kiesPlek(v.pos.x, v.pos.z, 1.8, 2.8, Math.atan2(sp.pos.x - v.pos.x, sp.pos.z - v.pos.z), 0.35);
        },
        werk(b, { sp, vijanden, tijd, gevecht, zeg, roepBotto }, n) {
          if (!gevecht || b.cd.lok > 0) return;
          const wie = vijanden
            .filter(v => vecht(v) && !v.def.baas && (n > 1 || !(v.def.elite || v.kampioen)))
            .filter(v => v.pos.distanceTo(sp.pos) < 16 || v.pos.distanceTo(b.pos) < 12)
            .slice(0, n > 1 ? 9 : 5);
          b.cd.lok = wie.length > 1 ? 12 : wie.length ? 4 : 0.5; // geen lange pauze voor één ratje, de rest komt vaak nog
          for (const v of wie) {
            v.doelMakker = true;
            v.lokT = tijd + (n > 1 ? 8 : 5);
            stoot(v3(v.pos.x, v.pos.y + 2.2, v.pos.z), 5, K.BLAUW, 2, 3, 0.6);
            getal(v.pos, '!', 'makker');
          }
          if (!wie.length) return;
          ring(b.pos, 7, K.BLAUW, 0.6);
          ring(b.pos, 4, K.CREAM, 0.4);
          flits(v3(b.pos.x, b.pos.y + 1.4, b.pos.z), 2.4, 0x7ab4ff, 0.3);
          sfx('baasBrul', { toon: 12, vol: 0.35 });
          getal(b.pos, kies(['HIER! BIJ MIJ!', 'KOM MAAR OP!', 'IK BEN VAN BLIK!']), 'makker');
          zeg(['Ik hou ze bezig, sla jij maar.', 'Ze zijn van mij. Jij pakt ze van achteren.'], 0.2);
          roepBotto('gelokt');
        },
      },
      {
        id: 'b_lijf',
        tak: 0,
        rij: 1,
        naam: 'Blikken lijf',
        icoon: 'borst',
        tekst: 'Botto kan veel meer hebben.',
        meester: 'Nog meer, en hij staat twee keer zo snel weer op.',
        per: { bottoLeven: (S, n) => (n > 1 ? 1.8 : 1), bottoOpstaan: (S, n) => n - 1 },
      },
      {
        id: 'b_schil',
        tak: 0,
        rij: 2,
        naam: 'Bananenschil',
        icoon: 'banaan',
        tekst: 'Botto gooit een schil voor een vijand. Die gaat onderuit.',
        meester: 'Hij glijdt door en neemt zijn vrienden mee.',
        werk(b, { sp, vijanden, gevecht, duw }, n) {
          if (!gevecht || b.cd.schil > 0) return;
          const v = vijanden.find(x => vecht(x) && !x.def.baas && x.pos.distanceTo(sp.pos) < 9 && !(x.verdoofd > 0));
          if (!v) return;
          b.cd.schil = 9;
          v.verdoofd = 2;
          if (n > 1) duw(v, b.pos, 6); // een harde duw gooit andere monsters om (vijanden/verloop.js)
          stoot(v3(v.pos.x, v.pos.y + 0.6, v.pos.z), 14, [K.ZON, K.CREAM], 5, 4);
          sfx('bonk', { toon: 6 });
          getal(v.pos, 'uitgegleden', 'makker');
        },
      },
      {
        id: 'b_terug',
        tak: 0,
        rij: 3,
        naam: 'Kortsluiting',
        icoon: 'bliksem',
        tekst: 'Wie Botto slaat krijgt een schok.',
        meester: 'De schok slaat over op iedereen die ernaast staat.',
        geraakt(b, { v, st, vijanden, schadeVijand }, n) {
          if (!v || b.cd.schok > 0) return;
          b.cd.schok = 0.6;
          for (const w of n > 1 ? [...vijanden] : [v])
            if (!w.dood && (w === v || w.pos.distanceTo(v.pos) < 4.5)) {
              stuur('bliksem', v3(b.pos.x, b.pos.y + 1.6, b.pos.z), v3(w.pos.x, w.pos.y + 1, w.pos.z));
              schadeVijand(w, st.aanval * 0.7, { vast: true, makker: true });
            }
          sfx('bliksem', { vol: 0.3 });
        },
      },
      {
        id: 'b_koepel',
        tak: 0,
        rij: 4,
        naam: 'Stalen koepel',
        icoon: 'schild',
        tekst: 'Als Botto lokt, krijgen jullie allebei een schild.',
        meester: 'Om hem heen staat dan een koepel die alle schoten tegenhoudt.',
        gelokt(b, { sp, st }, n) {
          sp.schild = Math.max(sp.schild || 0, Math.round(st.maxLeven * 0.12));
          b.schild = Math.round(b.maxHp * 0.3);
          if (n > 1) b.koepelT = 4; // zolang dit loopt houdt hij schoten tegen (koepels in lijf.js)
          ring(b.pos, 5.5, K.CREAM, 0.6);
          koepel(b.pos, 5.5, 0x7ab4ff, 0.8);
          sfx('koepel', { vol: 0.6 });
        },
      },
    ],
  },
  {
    id: 'healer',
    naam: 'Healer',
    kort: 'Ik plak je wel weer',
    kl: '#8fe3b8',
    teken({ g, vul, hx, hy, tv, lw }) {
      for (const [k, w] of [
        [HEX.INK, 8 + 2 * lw * 0.8],
        ['#8a5a3c', 8],
      ]) {
        g.strokeStyle = k;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(hx + 3, hy + 64);
        g.lineTo(hx - 3, hy - 96);
        g.stroke();
      }
      const gx = hx - 4,
        gy = hy - 108;
      if (tv > 0) {
        g.fillStyle = HEX.ZON;
        g.beginPath();
        g.arc(gx, gy, 24 + 12 * Math.sin(tv * Math.PI), 0, TAU);
        g.fill();
      }
      vul(
        () => {
          for (let i = 0; i < 8; i++) {
            const a = (i * TAU) / 8,
              r = i % 2 ? 11 : 19;
            i ? g.lineTo(gx + Math.cos(a) * r, gy + Math.sin(a) * r) : g.moveTo(gx + Math.cos(a) * r, gy + Math.sin(a) * r);
          }
          g.closePath();
        },
        tv > 0 ? HEX.CREAM : HEX.ZON,
        4,
      );
    },
    talenten: [
      {
        id: 'b_pleister',
        tak: 1,
        rij: 0,
        naam: 'Pleister',
        icoon: 'hart',
        tekst: 'Botto geneest je als je gewond bent.',
        meester: 'Hij geneest veel meer en haalt gif weg.',
        help(b, { sp, st, S, genees }) {
          const grens = S.bottoStand === 'genees' ? 0.8 : S.bottoStand === 'vecht' ? 0.42 : 0.64;
          return sp.hp / st.maxLeven < grens && b.cd.genees <= 0 && genees();
        },
        genas(b, { sp }, n) {
          if (n > 1) sp.gifT = 0;
        },
      },
      {
        id: 'b_veld',
        tak: 1,
        rij: 1,
        naam: 'Krachtveld',
        icoon: 'schild',
        tekst: 'Ben je bijna neer, dan zet Botto een schild om je heen.',
        meester: 'Het schild duwt iedereen van je weg.',
        help(b, { sp, st, schild, duw, alleVijandenBij }, n) {
          if (sp.hp / st.maxLeven >= 0.4 || b.cd.schild > 0 || sp.gevecht <= 0 || !schild()) return false;
          if (n > 1) {
            alleVijandenBij(sp.pos.x, sp.pos.z, 7, v => !v.def.baas && duw(v, sp.pos, 3.5));
            ring(sp.pos, 7, K.BLAUW, 0.45);
          }
          return true;
        },
      },
      {
        id: 'b_drank',
        tak: 1,
        rij: 2,
        naam: 'Bananenshake',
        icoon: 'drank',
        tekst: 'Als Botto je geneest krijg je ook kracht terug.',
        meester: 'En je krachten zijn sneller weer klaar.',
        genas(b, { sp }, n) {
          sp.bron = Math.min(100, sp.bron + 30);
          if (n > 1) for (const c in sp.cd) sp.cd[c] = Math.max(0, sp.cd[c] - 2.5);
          getal(sp.pos, 'shake!', 'genees');
        },
      },
      {
        id: 'b_hart',
        tak: 1,
        rij: 3,
        naam: 'Warm hart',
        icoon: 'vuur',
        tekst: 'Dicht bij Botto genees je langzaam, ook in een gevecht.',
        meester: 'Het reikt twee keer zo ver en geneest Botto ook.',
        werk(b, { sp, st, dt }, n) {
          if (b.pos.distanceTo(sp.pos) > (n > 1 ? 14 : 7)) return;
          sp.hp = Math.min(st.maxLeven, sp.hp + st.maxLeven * 0.003 * dt);
          if (n > 1) b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.02 * dt);
          if (sp.hp < st.maxLeven && Math.random() < dt * 2)
            stoot(v3(sp.pos.x, sp.pos.y + 1.6, sp.pos.z), 1, K.KORAAL, 0.6, 1.5, 0.7);
        },
      },
      {
        id: 'b_opwek',
        tak: 1,
        rij: 4,
        naam: 'Tweede schil',
        icoon: 'kroon',
        tekst: 'Ga je neer, dan zet Botto je weer overeind. Eén keer per drie minuten.',
        meester: 'Je staat op met vol leven en een knal.',
        opwekken({ sp, st, makker: b }, n) {
          if (!b || b.neer || b.cd.opwek > 0) return false;
          b.cd.opwek = 180;
          b.tover = 0.001;
          b.toverSoort = 'niets';
          stuur('makkerZeg', 'Nee nee nee. Opstaan jij!');
          setTimeout(() => {
            sp.dood = false;
            sp.hp = st.maxLeven * (n > 1 ? 1 : 0.45);
            if (n > 1) stuur('explosie', sp.pos.clone(), 6, 1.5);
            sp.onkwetsbaar = 2;
            stoot(sp.pos, 30, [K.ZON, K.CREAM], 6, 8);
            zuil(sp.pos, 2, 12, K.ZON, 0.9);
            zuil(sp.pos, 1, 14, K.CREAM, 0.7);
            sfx('opwekken');
          }, 1300);
          return true;
        },
      },
    ],
  },
  {
    id: 'schade',
    naam: 'Schade',
    kort: 'Piew piew piew',
    kl: '#ff9a3c',
    teken({ g, vul, hx, hy, tv }) {
      vul(() => g.roundRect(hx - 20, hy - 50, 46, 70, 12), '#5d6b7a');
      vul(() => g.roundRect(hx - 24, hy - 62, 54, 18, 7), '#8d93a6', 4);
      vul(() => g.roundRect(hx - 20, hy - 8, 46, 12, 4), HEX.KORAAL, 3);
      if (tv > 0) {
        g.fillStyle = HEX.ZON;
        g.beginPath();
        g.arc(hx + 3, hy - 70, 12 + 14 * Math.sin(tv * Math.PI), 0, TAU);
        g.fill();
      }
    },
    talenten: [
      {
        id: 'b_dubbel',
        tak: 2,
        rij: 0,
        naam: 'Dubbelschot',
        icoon: 'waaier',
        tekst: 'Elk derde schot van Botto is dubbel.',
        meester: 'Elk schot is dubbel.',
        schot(b, k, n) {
          if (n > 1 || b.schoten % 3 === 0) k.aantal++;
        },
      },
      {
        id: 'b_knal',
        tak: 2,
        rij: 1,
        naam: 'Knalbanaan',
        icoon: 'bom',
        tekst: 'Elk vierde schot ontploft.',
        meester: 'De knal zet iedereen in brand.',
        schot(b, k, n) {
          if (b.schoten % 4) return;
          k.knal = true;
          k.brand = n > 1;
        },
      },
      {
        id: 'b_merk',
        tak: 2,
        rij: 2,
        naam: 'Jachtmaatje',
        icoon: 'oog',
        tekst: 'Botto wijst een vijand aan. Jij doet daar een vijfde meer schade op.',
        meester: 'Sneuvelt hij, dan springt het teken naar de volgende.',
        werk(b, { doel }) {
          if (!doel || b.cd.merk > 0 || doel.merk > 0) return;
          b.cd.merk = 10;
          doel.merk = 6;
          sfx('markeer', { vol: 0.4 });
        },
        dood({ v, vijanden }, n) {
          if (n < 2 || !(v.merk > 0)) return;
          const w = vijanden
            .filter(x => x !== v && vecht(x))
            .sort((p, q) => p.pos.distanceTo(v.pos) - q.pos.distanceTo(v.pos))[0];
          if (w) w.merk = 6;
        },
      },
      {
        id: 'b_bom',
        tak: 2,
        rij: 3,
        naam: 'Bananenbom',
        icoon: 'banaan',
        tekst: 'Botto gooit af en toe een bom op zijn doelwit.',
        meester: 'Hij gooit er drie.',
        werk(b, { doel, mag, st, vijanden, schade, schadeVijand }, n) {
          if (!doel || !mag || b.cd.bom > 0 || doel.pos.distanceTo(b.pos) >= 26) return;
          b.cd.bom = 11;
          const dmg = st.aanval * 1.1 * schade(),
            { x, y, z } = doel.pos;
          for (let i = 0; i < (n > 1 ? 3 : 1); i++) {
            const h = i * 2.1;
            gevaar({
              van: 'makker',
              vorm: 'cirkel',
              x: x + (i ? Math.cos(h) * 3.5 : 0),
              z: z + (i ? Math.sin(h) * 3.5 : 0),
              y,
              r: 3.4,
              wind: 0.8 + i * 0.25,
              raak: g => {
                stoot(v3(g.x, y + 0.6, g.z), 30, [0xff9a3c, K.ZON, K.CREAM], 9, 8, 1.3);
                sfx('explosie', { vol: 0.5 });
                stuur('schud', 0.2);
                for (const w of [...vijanden])
                  if (!w.dood && !w.weg && Math.hypot(w.pos.x - g.x, w.pos.z - g.z) < 3.6)
                    schadeVijand(w, dmg, { vast: true, makker: true });
              },
            });
          }
          getal(b.pos, 'bom!', 'makker');
        },
      },
      {
        id: 'b_over',
        tak: 2,
        rij: 4,
        naam: 'Overuren',
        icoon: 'flits',
        tekst: 'Na elke vijand die jullie verslaan schiet Botto vier tellen dubbel zo snel.',
        meester: 'En jij rent en vecht dan ook sneller.',
        dood({ v, sp, tijd, makker: botto }, n) {
          if (v.def.pop || v.def.dier || !botto) return;
          if (!(botto.overTot > tijd)) {
            zuil(botto.pos, 0.9, 3.5, 0xff9a3c, 0.4);
            getal(botto.pos, 'overuren!', 'makker');
            sfx('overuren', { vol: 0.5 });
          }
          botto.overTot = tijd + 4;
          if (n > 1) sp.koortsT = Math.max(sp.koortsT || 0, 3);
        },
      },
    ],
  },
];
