// Een testbot die platformkamers echt beklimt: hij loopt van routepunt naar routepunt, springt, pakt randen en klimt erop.
// Geeft per kamer terug of hij de uitgang haalde en hoe lang dat duurde.
window.klimBot = function (k, maxSec = 45) {
  const s = __spel, G = s.G, I = s.I, sp = G.speler, dt = 1 / 60;
  for (const h in I.houd) I.houd[h] = false; s.naar(k.cx(1.2), k.cz(k.def.rIn), k.y + 0.2); s.sim(0.3, dt);
  const doel = [...(k.route || []), [k.cx(k.w - 1) + 2, k.y + k.def.uitY, k.cz(k.def.rOut)]]; let nr = 0, t = 0, vast = 0, vorigeX = 0, vorigeZ = 0;
  while (t < maxSec && nr < doel.length) {
    const [dx_, dy_, dz_] = doel[nr], dx = dx_ - sp.pos.x, dz = dz_ - sp.pos.z, d = Math.hypot(dx, dz);
    if (d < 1.6 && Math.abs(sp.pos.y - dy_) < 0.6 && sp.opGrond) { nr++; continue; }
    G.cam.yaw = Math.atan2(dx, dz); I.houd.op = true;
    const hoger = dy_ > sp.pos.y + 0.5;
    if (sp.hang) I.druk.spring = true;                                    // aan een rand: erop klimmen
    else if (sp.opGrond && (hoger && d < 7.5 || vast > 0.25)) I.druk.spring = true;   // afzetten vlak voor een hogere trede, of als hij vastloopt
    else if (!sp.opGrond && sp.vy < 1 && sp.sprongen < 2 && hoger) I.druk.spring = true;   // tweede sprong op het hoogste punt (als hij die heeft)
    else if (!sp.opGrond && sp.muurT > 0 && sp.vy < 0) I.druk.spring = true;            // muursprong
    s.sim(dt, dt); t += dt;
    if (Math.hypot(sp.pos.x - vorigeX, sp.pos.z - vorigeZ) < 0.02 && sp.opGrond) vast += dt; else vast = 0; vorigeX = sp.pos.x; vorigeZ = sp.pos.z;
  }
  for (const h in I.houd) I.houd[h] = false;
  return { gehaald: nr >= doel.length, sec: Math.round(t), bij: nr + ' van ' + doel.length, hoogte: +(sp.pos.y - k.y).toFixed(1) };
};
