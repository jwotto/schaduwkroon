// Invoer: toetsenbord en muis (muis vast in het scherm), controller en aanraakscherm, samengebracht in één stand.
import { klem } from './basis.js';
import { instel } from './staat.js';

// houd = knoppen die je ingedrukt houdt, druk = één keer indrukken (wordt door het spel opgehaald met nam())
export const I = { x: 0, z: 0, kijkX: 0, kijkY: 0, houd: {}, druk: {}, soort: 'toetsen', muisVast: false, hulp: 0 };
export const nam = k => { const v = I.druk[k]; I.druk[k] = false; return !!v; };
const zet = (k, aan) => { if (aan && !I.houd[k]) I.druk[k] = true; I.houd[k] = aan; };
export const tik = k => { I.druk[k] = true; };

// ------------------------------------------------------------------ toetsenbord en muis
const TOETS = {
  KeyW: 'op', ArrowUp: 'op', KeyS: 'neer', ArrowDown: 'neer', KeyA: 'links', ArrowLeft: 'links', KeyD: 'rechts', ArrowRight: 'rechts',
  Space: 'spring', ShiftLeft: 'rol', ShiftRight: 'rol', KeyE: 'gebruik', KeyQ: 'v1', Digit1: 'v1', KeyR: 'v2', Digit2: 'v2', KeyF: 'v3', Digit3: 'v3',
  KeyC: 'v4', Digit4: 'v4', KeyX: 'ult', Digit5: 'ult', KeyZ: 'drank', Digit6: 'drank', KeyH: 'paard', KeyB: 'bottoStand', KeyV: 'bottoVolg',
  Tab: 'tas', KeyI: 'tas', KeyL: 'quests', KeyJ: 'quests', KeyM: 'kaart', KeyK: 'boom', KeyN: 'boom', Enter: 'praat', KeyT: 'stem', Escape: 'menu', KeyG: 'markeer',
};
let typt = () => false, kanvas = null, magVast = () => false;
export function initInvoer(canvas, o) {
  kanvas = canvas; typt = o.typt; magVast = o.magVast;
  addEventListener('keydown', e => {
    if (typt()) return;
    const k = TOETS[e.code]; if (!k) return;
    if (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    if (!e.repeat) { zet(k, true); I.soort = 'toetsen'; }
  });
  addEventListener('keyup', e => { const k = TOETS[e.code]; if (k) zet(k, false); });
  addEventListener('blur', () => { for (const k in I.houd) I.houd[k] = false; });
  canvas.addEventListener('mousedown', e => {
    if (!magVast()) return;
    I.soort = 'toetsen';
    if (!I.muisVast && instel.muisVast !== false) { vraagVast(); if (document.pointerLockElement !== canvas) { /* eerste klik pakt alleen de muis */ } }
    if (I.muisVast || instel.muisVast === false) zet(e.button === 2 ? 'speciaal' : e.button === 0 ? 'vuur' : 'x', true);
    else if (e.button === 0) sleep = { x: e.clientX, y: e.clientY };
  });
  addEventListener('mouseup', e => { zet(e.button === 2 ? 'speciaal' : e.button === 0 ? 'vuur' : 'x', false); sleep = null; });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  let sleep = null;
  addEventListener('mousemove', e => {
    // pak je de muis er weer bij, dan komt de aanwijzer terug (en in een menu laat het spel hem los)
    if (I.soort === 'pad' && Math.abs(e.movementX) + Math.abs(e.movementY) > 6) { I.soort = 'toetsen'; if (document.body.classList.contains('menu') && document.pointerLockElement) document.exitPointerLock(); }
    if (I.muisVast) { I.kijkX += e.movementX; I.kijkY += e.movementY; }
    else if (instel.muisVast === false && (e.buttons & 2)) { I.kijkX += e.movementX; I.kijkY += e.movementY; }
  });
  canvas.addEventListener('wheel', e => { I.wiel = (I.wiel || 0) + Math.sign(e.deltaY); }, { passive: true });
  document.addEventListener('pointerlockchange', () => { const was = I.muisVast; I.muisVast = document.pointerLockElement === canvas; if (was && !I.muisVast) { for (const k of ['vuur', 'speciaal']) I.houd[k] = false; if (o.losgelaten) o.losgelaten(); } });
  addEventListener('gamepadconnected', () => { I.soort = 'pad'; if (o.padGevonden) o.padGevonden(); });
  initTouch(canvas);
}
export function vraagVast() { if (I.soort === 'pad') return;   // met de controller hoeft de muis niet vast (dan komt de melding van de browser ook niet)
  if (kanvas && instel.muisVast !== false && document.pointerLockElement !== kanvas) { try { const p = kanvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch {} } }
export function laatLos() { if (I.soort === 'pad') return;   // met de controller blijft de muis zoals hij is: geen aanwijzer, geen melding van de browser
  if (document.pointerLockElement) document.exitPointerLock(); }

// ------------------------------------------------------------------ controller
const padVorig = {};
const PAD = { 0: 'spring', 1: 'rol', 2: 'gebruik', 3: 'v3', 4: 'v1', 5: 'v2', 6: 'speciaal', 7: 'vuur', 8: 'stem', 9: 'menu', 10: 'paard', 11: 'markeer', 16: 'stem', 17: 'stem', 12: 'ult', 13: 'drank', 14: 'bottoStand', 15: 'v4' };
const dood = (v, d = 0.16) => Math.abs(v) < d ? 0 : (v - Math.sign(v) * d) / (1 - d);
export const pad = { x: 0, z: 0, actief: false, menu: {} };
function leesPad(dt) {
  const p = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(g => g && g.connected && g.buttons.length >= 10);
  pad.actief = !!p; pad.x = pad.z = 0; if (!p) return;
  const lx = dood(p.axes[0] || 0), lz = dood(p.axes[1] || 0), rx = dood(p.axes[2] || 0), ry = dood(p.axes[3] || 0);
  let gebruikt = lx || lz || rx || ry;
  pad.x = lx; pad.z = -lz;
  const gev = (instel.padGevoel || 1) * 900 * dt;
  I.kijkX += rx * Math.abs(rx) * gev * 1.7; I.kijkY += ry * Math.abs(ry) * gev * 1.1 * (instel.padOmY ? -1 : 1);
  p.buttons.forEach((b, i) => {
    const aan = b.pressed || b.value > 0.45, naam = PAD[i];
    if (aan !== !!padVorig[i]) { gebruikt = true; if (naam) zet(naam, aan); if (aan) pad.menu[i] = true; }
    padVorig[i] = aan;
  });
  if (gebruikt) I.soort = 'pad';
}

// de controller laten trillen (Xbox en andere controllers die dat kunnen)
export function tril(sterk = 0.5, ms = 120) {
  if (I.soort !== 'pad' || instel.tril === false) return;
  const p = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(g => g && g.connected && g.vibrationActuator);
  try { p?.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: sterk, weakMagnitude: Math.min(1, sterk * 1.4) }); } catch {}
}
// ------------------------------------------------------------------ aanraakscherm
const touch = { stick: null, kijk: null, x: 0, z: 0 };
export const heeftTouch = matchMedia('(pointer:coarse)').matches;
function initTouch(canvas) {
  const stickEl = document.getElementById('stick'), knopEl = document.getElementById('stickKnop');
  const eigen = e => e.target === canvas;
  canvas.addEventListener('touchstart', e => {
    I.soort = 'touch';
    for (const t of e.changedTouches) {
      if (t.clientX < innerWidth * 0.42 && !touch.stick) { touch.stick = { id: t.identifier, x: t.clientX, y: t.clientY }; if (stickEl) { stickEl.style.left = t.clientX + 'px'; stickEl.style.top = t.clientY + 'px'; stickEl.classList.remove('verborgen'); } }
      else if (!touch.kijk) touch.kijk = { id: t.identifier, x: t.clientX, y: t.clientY };
    }
    e.preventDefault();
  }, { passive: false });
  const beweeg = e => {
    for (const t of e.changedTouches) {
      if (touch.stick && t.identifier === touch.stick.id) {
        const dx = t.clientX - touch.stick.x, dy = t.clientY - touch.stick.y, l = Math.hypot(dx, dy), m = 52, f = l > m ? m / l : 1;
        touch.x = dx * f / m; touch.z = -dy * f / m; if (knopEl) knopEl.style.transform = `translate(${dx * f}px, ${dy * f}px)`;
      } else if (touch.kijk && t.identifier === touch.kijk.id) { I.kijkX += (t.clientX - touch.kijk.x) * 2.4; I.kijkY += (t.clientY - touch.kijk.y) * 2.0; touch.kijk.x = t.clientX; touch.kijk.y = t.clientY; }
      else if (knopKijk[t.identifier]) { const k = knopKijk[t.identifier]; I.kijkX += (t.clientX - k.x) * 2.4; I.kijkY += (t.clientY - k.y) * 2.0; k.x = t.clientX; k.y = t.clientY; }
    }
  };
  const eind = e => {
    for (const t of e.changedTouches) {
      if (touch.stick && t.identifier === touch.stick.id) { touch.stick = null; touch.x = touch.z = 0; if (stickEl) stickEl.classList.add('verborgen'); if (knopEl) knopEl.style.transform = ''; }
      if (touch.kijk && t.identifier === touch.kijk.id) touch.kijk = null;
      if (knopKijk[t.identifier]) { zet(knopKijk[t.identifier].naam, false); knopKijk[t.identifier].el.classList.remove('in'); delete knopKijk[t.identifier]; }
    }
  };
  addEventListener('touchmove', beweeg, { passive: true }); addEventListener('touchend', eind); addEventListener('touchcancel', eind);
  // knoppen op het scherm: ingedrukt houden werkt, en slepen vanaf een knop is rondkijken (richten terwijl je schiet)
  const knopKijk = {};
  for (const el of document.querySelectorAll('[data-knop]')) {
    el.addEventListener('touchstart', e => { I.soort = 'touch'; const t = e.changedTouches[0]; knopKijk[t.identifier] = { naam: el.dataset.knop, el, x: t.clientX, y: t.clientY }; zet(el.dataset.knop, true); el.classList.add('in'); e.preventDefault(); e.stopPropagation(); }, { passive: false });
    el.addEventListener('mousedown', e => { zet(el.dataset.knop, true); e.stopPropagation(); });
    el.addEventListener('mouseup', () => zet(el.dataset.knop, false));
  }
}

// elke beeldje: assen samenvoegen
export function leesInvoer(dt) {
  leesPad(dt);
  const h = I.houd;
  let x = (h.rechts ? 1 : 0) - (h.links ? 1 : 0), z = (h.op ? 1 : 0) - (h.neer ? 1 : 0);
  if (x && z) { x *= 0.7071; z *= 0.7071; }
  x += pad.x + touch.x; z += pad.z + touch.z;
  const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; }
  I.x = x; I.z = z;
  I.hulp = (I.soort === 'toetsen' ? 0.035 : 0.16) * (instel.hulp ?? 1);   // richthulp: bijna niets met de muis, flink met controller en aanraken
}
export function wisKijk() { I.kijkX = I.kijkY = 0; I.wiel = 0; }
