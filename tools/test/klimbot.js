// Een testbot die platformkamers echt beklimt: hij loopt van routepunt naar routepunt, springt, pakt randen en klimt erop.
// Geeft per kamer terug of hij de uitgang haalde en hoe lang dat duurde.
// eerst await klimKlaar: dan weet de bot waar vloer ligt
let grond_ = null;
window.klimKlaar = import(new URL('js/wereld/botsing.js', document.baseURI).href).then(w => {
  grond_ = w.grond;
});
window.klimBot = function (k, maxSec = 45) {
  const s = __spel,
    G = s.G,
    I = s.I,
    sp = G.speler,
    dt = 1 / 60;
  for (const h in I.houd) I.houd[h] = false;
  s.naar(...k.p(1.2, k.def.rIn), k.y + 0.2);
  s.sim(0.3, dt);
  const doel = [...(k.route || []), k.uitPunt];
  let nr = 0,
    t = 0,
    vast = 0,
    vorigeX = 0,
    vorigeZ = 0;
  while (t < maxSec && nr < doel.length) {
    const [dx_, dy_, dz_] = doel[nr],
      dx = dx_ - sp.pos.x,
      dz = dz_ - sp.pos.z,
      d = Math.hypot(dx, dz);
    if (d < 1.6 && Math.abs(sp.pos.y - dy_) < 0.6 && sp.opGrond) {
      nr++;
      continue;
    }
    G.cam.yaw = Math.atan2(dx, dz);
    I.houd.op = true;
    const hoger = dy_ > sp.pos.y + 0.5;
    if (sp.hang)
      I.druk.spring = true; // aan een rand: erop klimmen
    else if (sp.opGrond && ((hoger && d < 7.5) || vast > 0.25))
      I.druk.spring = true; // afzetten vlak voor een hogere trede, of als hij vastloopt
    else if (
      sp.opGrond &&
      d > 1.6 &&
      grond_ &&
      dy_ > sp.pos.y - 1 &&
      grond_(sp.pos.x + (dx / d) * 0.7, sp.pos.z + (dz / d) * 0.7, sp.pos.y + 0.3, 0.6).y < sp.pos.y - 1
    )
      I.druk.spring = true; // een gat voor zijn voeten: eroverheen
    else if (!sp.opGrond && sp.vy < 1 && sp.sprongen < 2 && hoger)
      I.druk.spring = true; // tweede sprong op het hoogste punt (als hij die heeft)
    else if (!sp.opGrond && sp.muurT > 0 && sp.vy < 0) I.druk.spring = true; // muursprong
    s.sim(dt, dt);
    t += dt;
    if (Math.hypot(sp.pos.x - vorigeX, sp.pos.z - vorigeZ) < 0.02 && sp.opGrond) vast += dt;
    else vast = 0;
    vorigeX = sp.pos.x;
    vorigeZ = sp.pos.z;
  }
  for (const h in I.houd) I.houd[h] = false;
  return {
    gehaald: nr >= doel.length,
    sec: Math.round(t),
    bij: nr + ' van ' + doel.length,
    hoogte: +(sp.pos.y - k.y).toFixed(1),
  };
};
// Knipperplatforms: de bot wacht tot het volgende platform er net staat en springt dan. De platforms draaien hier mee op de speltijd.
window.knipperBot = async function (k, maxSec = 60) {
  const w = await import('../../js/wereld/botsing.js'),
    s = __spel,
    G = s.G,
    I = s.I,
    sp = G.speler,
    dt = 1 / 60;
  for (const h in I.houd) I.houd[h] = false;
  s.naar(...k.p(2, 4), k.y + 0.2);
  s.sim(0.3, dt);
  const doel = [...k.knip, { x: k.p(k.w - 3, 4)[0], z: k.p(k.w - 3, 4)[1], b: null }];
  let nr = 0,
    t = 0,
    vallen = 0,
    vorigY = sp.pos.y;
  const tik = () => {
    for (const b of w.bewegers) if (b.werk) b.werk(b, G.tijd, dt);
    for (const d of doel)
      if (d.b) {
        if (d.b.aan && !d.b.was_) d.b.sinds_ = t;
        d.b.was_ = d.b.aan;
      }
    s.sim(dt, dt);
    t += dt;
    if (sp.pos.y > vorigY + 5 || (Math.hypot(sp.pos.x - sp.veilig.x, sp.pos.z - sp.veilig.z) < 0.01 && sp.pos.y - vorigY > 2))
      vallen++;
    vorigY = sp.pos.y;
  };
  while (t < maxSec && nr < doel.length) {
    const d = doel[nr],
      dx = d.x - sp.pos.x,
      dz = d.z - sp.pos.z,
      af = Math.hypot(dx, dz);
    if (af < 1.3 && sp.opGrond) {
      nr++;
      I.houd.op = false;
      continue;
    }
    G.cam.yaw = Math.atan2(dx, dz);
    // staat hij stil op een platform: wachten tot het doel er is en er nog even blijft
    if (
      sp.opGrond &&
      d.b &&
      !(d.b.aan && d.b.mesh.visible && t - (d.b.sinds_ ?? -9) < 0.5 && !(sp.doos && sp.doos.los && !sp.doos.mesh.visible))
    ) {
      // alleen springen naar een platform dat er net staat
      I.houd.op = false;
      tik();
      continue;
    }
    I.houd.op = true;
    if (
      sp.opGrond &&
      af > 2.2 &&
      (af < 5.3 || w.grond(sp.pos.x + (dx / af) * 0.7, sp.pos.z + (dz / af) * 0.7, sp.pos.y + 0.3, 0.6).y < sp.pos.y - 1)
    )
      I.druk.spring = true; // afzetten op de rand, niet midden op het platform
    tik();
    if (sp.pos.y < k.y - 6) {
      I.houd.op = false;
      for (let i = 0; i < 40; i++) tik();
      nr = Math.max(0, nr - 1);
      vallen++;
    }
  }
  for (const h in I.houd) I.houd[h] = false;
  return { gehaald: nr >= doel.length, sec: Math.round(t), vallen };
};
