// Een testbot: vecht tegen een groepje vijanden en meet hoe het afloopt. goed = loopt opzij en rolt uit gevaar.
window.botGevecht = function (soort, lvl, n, spelerLvl, goed, zeldzaam = 1, maxSec = 240) {
  const s = __spel, G = s.G, sp = G.speler, I = s.I;
  s.S.level = spelerLvl; s.S.xp = 0; s.uitrusten(zeldzaam); s.naar(-70, 236); G.vijanden.slice().forEach(v => { v.hp = 0; v.dood = true; v.doodT = 9; });
  s.sim(1); sp.hp = sp.stats.maxLeven; sp.dood = false; sp.bron = 100; G.botto.neer = false; G.botto.hp = G.botto.maxHp; for (const k in sp.cd) sp.cd[k] = 0;
  const vs = []; for (let i = 0; i < n; i++) { const v = s.vijand(soort, lvl); v.pos.x += i * 3 - n; v.thuis = [v.pos.x, v.pos.z]; v.staat = 'jaag'; vs.push(v); }
  I.soort = 'pad'; let t = 0, schade = 0, vorig = sp.hp, drankjes = 0, rollen = 0;
  const dt = 1 / 30;
  while (t < maxSec && !sp.dood && vs.some(v => !v.dood)) {
    const doel = G.vijanden.filter(v => !v.dood && !v.def.dier && !v.def.pop).sort((a, b) => a.pos.distanceTo(sp.pos) - b.pos.distanceTo(sp.pos))[0];
    if (doel) { const dx = doel.pos.x - sp.pos.x, dz = doel.pos.z - sp.pos.z, d = Math.hypot(dx, dz); G.cam.yaw = Math.atan2(dx, dz) + 0.06; G.cam.pitch = Math.atan2(2.6 - (doel.pos.y - sp.pos.y) - doel.def.hoog * 0.55, d + 7) ; }
    I.houd.vuur = (t % 1.15) < 1.0;            // spannen en loslaten
    if (goed) {
      I.houd.rechts = Math.floor(t / 2.5) % 2 === 0; I.houd.links = !I.houd.rechts;
      const d = doel ? Math.hypot(doel.pos.x - sp.pos.x, doel.pos.z - sp.pos.z) : 99; I.houd.neer = d < 5 && Math.hypot(sp.pos.x + 70, sp.pos.z - 236) < 14; I.houd.op = d > 20;
      let gevaar = false; for (const g of window.__gevaren()) { if (goed === 2) { g.negeer ??= Math.random() < 0.5; if (g.negeer) continue; } if (g.van === 'vijand' && !g.gedaan && g.t > g.wind * (goed === 2 ? 0.6 : 0.35) && window.__inGevaar(g, sp.pos.x, sp.pos.z, 0.6)) gevaar = true; }
      if (gevaar && sp.rolCd <= 0) { I.druk.rol = true; rollen++; }
      for (const w of window.__golven()) { const dd = Math.hypot(sp.pos.x - w.x, sp.pos.z - w.z); if (w.van === 'vijand' && dd - w.r < 2.2 && dd - w.r > 0 && sp.opGrond && (goed !== 2 || (w.spring ??= Math.random() < 0.6))) I.druk.spring = true; }
      if (Math.floor(t * 30) % 90 === 0) for (const k of ['v1', 'v2', 'v3', 'v4', 'ult']) I.druk[k] = true;
    }
    if (sp.hp < sp.stats.maxLeven * 0.35 && sp.drankCd <= 0 && drankjes < 5) { sp.hp += sp.stats.maxLeven * 0.5; sp.drankCd = 12; drankjes++; }
    s.sim(dt, dt); t += dt;
    if (sp.hp < vorig) schade += vorig - sp.hp; vorig = sp.hp;
  }
  for (const k of ['vuur', 'rechts', 'links', 'neer', 'op']) I.houd[k] = false;
  const uit = { soort, lvl, n, spelerLvl, goed, gewonnen: !sp.dood && !vs.some(v => !v.dood), sec: Math.round(t), schadePct: Math.round(schade / sp.stats.maxLeven * 100), drankjes, rollen, maxLeven: sp.stats.maxLeven, aanval: sp.stats.aanval, vijandHp: vs[0].maxHp };
  G.vijanden.slice().forEach(v => { v.hp = 0; v.dood = true; v.doodT = 9; }); sp.dood = false; sp.hp = sp.stats.maxLeven; s.sim(1);
  return uit;
};
