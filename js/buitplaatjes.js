// Platte plaatjes voor buit op de grond: een munt, elk soort uitrusting en elk soort spul. Getekend met inktrand en effen vlakken.
import { THREE } from './render.js';
import { HEX } from './basis.js';

const TAU = Math.PI * 2, INK = HEX.INK, cache = new Map();
// elke tekening krijgt (g, kl, kl2) op een vlak van 128 bij 128 en gebruikt vorm() en lijn()
function maak(soort, kl, kl2, gloed, scherp = 1) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128 * scherp; const g = cv.getContext('2d'); g.scale(scherp, scherp); g.lineJoin = g.lineCap = 'round';
  // een dichte vorm: eerst een gekleurde gloed (zeldzaamheid), dan de inktrand, dan de vulling
  const vorm = (pad, kleur, dik = 7) => { if (gloed) { g.beginPath(); pad(); g.strokeStyle = gloed; g.lineWidth = dik + 12; g.stroke(); } g.beginPath(); pad(); g.strokeStyle = INK; g.lineWidth = dik; g.stroke(); g.fillStyle = kleur; g.fill(); };
  const deel = (pad, kleur, dik = 4) => { g.beginPath(); pad(); g.fillStyle = kleur; g.fill(); if (dik) { g.strokeStyle = INK; g.lineWidth = dik; g.stroke(); } };   // een detail bovenop, zonder gloed
  const lijn = (pad, kleur, dik = 8) => { if (gloed) { g.beginPath(); pad(); g.strokeStyle = gloed; g.lineWidth = dik + 16; g.stroke(); } g.beginPath(); pad(); g.strokeStyle = INK; g.lineWidth = dik + 7; g.stroke(); g.beginPath(); pad(); g.strokeStyle = kleur; g.lineWidth = dik; g.stroke(); };
  const veel = pts => () => { pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  const om = (hoek, f) => { g.save(); g.translate(64, 64); g.rotate(hoek); g.translate(-64, -64); f(); g.restore(); };
  TEKEN[soort]({ g, vorm, deel, lijn, veel, om, kl, kl2 });
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; return tex;
}
const TEKEN = {
  munt: ({ g, vorm, deel }) => { vorm(() => g.arc(64, 64, 36, 0, TAU), HEX.ZON); deel(() => g.arc(64, 64, 24, 0, TAU), '#f2c14e', 4); deel(() => g.roundRect(58, 50, 12, 28, 4), HEX.ZON, 3); },
  zwaard: ({ g, vorm, deel, veel, om, kl, kl2 }) => om(Math.PI / 4, () => { vorm(veel([[56, 78], [56, 22], [64, 8], [72, 22], [72, 78]]), kl); deel(() => g.roundRect(42, 76, 44, 11, 4), kl2); deel(() => g.roundRect(58, 86, 12, 24, 4), '#8a5a3c'); deel(() => g.arc(64, 114, 7, 0, TAU), kl2, 3); }),
  boog: ({ g, lijn, om, kl }) => om(-Math.PI / 4, () => { lijn(() => { g.moveTo(40, 14); g.quadraticCurveTo(104, 64, 40, 114); }, kl, 9); g.beginPath(); g.moveTo(40, 14); g.lineTo(40, 114); g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke(); }),
  staf: ({ g, lijn, deel, om, kl, kl2 }) => om(Math.PI / 5, () => { lijn(() => { g.moveTo(64, 116); g.lineTo(64, 40); }, '#8a5a3c', 8); deel(() => g.arc(64, 28, 17, 0, TAU), kl2 || kl, 6); deel(() => g.arc(58, 22, 5, 0, TAU), HEX.CREAM, 0); }),
  hoofd: ({ g, vorm, deel, kl, kl2 }) => { vorm(() => { g.moveTo(24, 84); g.quadraticCurveTo(22, 22, 64, 22); g.quadraticCurveTo(106, 22, 104, 84); g.closePath(); }, kl); deel(() => g.roundRect(18, 80, 92, 14, 6), kl2); deel(() => g.roundRect(58, 50, 12, 44, 4), kl2); deel(() => g.arc(64, 22, 7, 0, TAU), kl2, 3); },
  schouders: ({ g, vorm, deel, kl, kl2 }) => { for (const s of [-1, 1]) { vorm(() => g.ellipse(64 + s * 26, 62, 26, 22, s * 0.3, 0, TAU), kl); deel(() => g.ellipse(64 + s * 30, 56, 12, 9, s * 0.3, 0, TAU), kl2, 3); } },
  borst: ({ g, vorm, deel, veel, kl, kl2 }) => { vorm(veel([[30, 22], [50, 30], [78, 30], [98, 22], [108, 46], [92, 56], [94, 106], [34, 106], [36, 56], [20, 46]]), kl); deel(() => g.roundRect(36, 78, 56, 10, 3), kl2, 3); deel(() => g.arc(64, 52, 9, 0, TAU), kl2, 3); },
  handen: ({ g, vorm, deel, kl, kl2 }) => { vorm(() => { g.roundRect(38, 30, 46, 58, 14); g.moveTo(84, 62); g.quadraticCurveTo(110, 52, 104, 76); g.quadraticCurveTo(96, 86, 84, 80); }, kl); deel(() => g.roundRect(36, 84, 50, 20, 6), kl2); for (const x of [52, 64, 76]) { g.beginPath(); g.moveTo(x - 2, 34); g.lineTo(x - 2, 54); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); } },
  benen: ({ g, vorm, deel, veel, kl, kl2 }) => { vorm(veel([[32, 20], [96, 20], [100, 108], [72, 108], [64, 56], [56, 108], [28, 108]]), kl); deel(() => g.roundRect(30, 18, 68, 13, 4), kl2); },
  voeten: ({ g, vorm, deel, veel, kl, kl2 }) => { vorm(veel([[40, 16], [74, 16], [74, 70], [106, 84], [108, 104], [36, 104], [38, 60]]), kl); deel(() => g.roundRect(34, 98, 76, 10, 4), INK, 0); deel(() => g.roundRect(36, 14, 42, 14, 5), kl2); },
  ring: ({ g, lijn, deel, kl, kl2 }) => { lijn(() => g.arc(64, 74, 28, 0, TAU), HEX.ZON, 9); deel(veelhoekje(g, 64, 36, 15), kl2 && kl2 !== kl ? kl2 : HEX.BUBBLEGUM, 5); },
  mantel: ({ g, vorm, deel, kl, kl2 }) => { vorm(() => { g.moveTo(44, 18); g.lineTo(84, 18); g.quadraticCurveTo(112, 70, 104, 110); g.quadraticCurveTo(84, 98, 64, 110); g.quadraticCurveTo(44, 98, 24, 110); g.quadraticCurveTo(16, 70, 44, 18); }, kl); deel(() => g.roundRect(42, 14, 44, 12, 5), kl2 || HEX.ZON); },
  ster: ({ g, vorm, kl }) => vorm(() => { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 20 : 44; i ? g.lineTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r) : g.moveTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r); } g.closePath(); }, kl || HEX.ZON),
  xp: ({ g, vorm, deel }) => { const ster = (r1, r2) => () => { for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4, r = i % 2 ? r2 : r1; i ? g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r) : g.moveTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.closePath(); }; vorm(ster(46, 17), '#7ad7ff'); deel(ster(22, 8), HEX.CREAM, 0); },   // een bolletje ervaring
  hart: ({ g, vorm, deel }) => { vorm(() => { g.moveTo(64, 108); g.bezierCurveTo(8, 70, 18, 22, 46, 22); g.bezierCurveTo(56, 22, 62, 30, 64, 38); g.bezierCurveTo(66, 30, 72, 22, 82, 22); g.bezierCurveTo(110, 22, 120, 70, 64, 108); g.closePath(); }, HEX.KORAAL); deel(() => g.ellipse(44, 44, 9, 6, -0.6, 0, TAU), HEX.CREAM, 0); },
  kristal: ({ g, vorm, deel, veel }) => { vorm(veel([[64, 10], [94, 48], [80, 112], [48, 112], [34, 48]]), '#f9b3d5'); deel(veel([[64, 10], [94, 48], [64, 58]]), '#fbd0e4', 3); deel(veel([[64, 58], [80, 112], [48, 112]]), '#e08ab8', 3); },
  krat: ({ g, vorm, deel }) => { vorm(() => g.roundRect(26, 34, 76, 68, 6), '#b8935f'); deel(() => g.roundRect(22, 28, 84, 16, 5), '#8a6f4d'); for (const x of [50, 78]) { g.beginPath(); g.moveTo(x, 46); g.lineTo(x, 100); g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke(); } },
  // een portaal: een paarse ring met een gouden kolk erin
  portaal: ({ g, vorm, deel }) => { vorm(() => g.ellipse(64, 62, 50, 56, 0, 0, TAU), '#9a6bff', 5); deel(() => g.ellipse(64, 62, 38, 44, 0, 0, TAU), HEX.ZON, 4); g.strokeStyle = HEX.CREAM; g.lineWidth = 5; g.beginPath(); for (let a = 0; a < 9; a += 0.2) { const r = 4 + a * 3.4, x = 64 + Math.cos(a) * r, y = 62 + Math.sin(a) * r * 1.15; a ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); },
  rommel: ({ g, vorm, deel }) => { vorm(() => { g.moveTo(48, 34); g.quadraticCurveTo(14, 70, 30, 104); g.quadraticCurveTo(64, 116, 98, 104); g.quadraticCurveTo(114, 70, 80, 34); g.closePath(); }, '#d9cfae'); deel(() => g.roundRect(44, 22, 40, 14, 6), '#b8935f'); },
  drank: ({ g, vorm, deel, kl }) => { vorm(() => { g.roundRect(52, 14, 24, 30, 4); g.moveTo(98, 78); g.arc(64, 78, 34, 0, TAU); }, HEX.CREAM); deel(() => g.arc(64, 82, 25, 0, TAU), kl, 0); deel(() => g.roundRect(48, 10, 32, 10, 4), '#8a5a3c', 4); deel(() => g.arc(54, 72, 6, 0, TAU), HEX.CREAM, 0); },
  fles: ({ g, vorm, deel, veel, kl }) => { vorm(() => { g.roundRect(54, 12, 20, 34, 4); veel([[54, 44], [74, 44], [102, 104], [26, 104]])(); }, HEX.CREAM); deel(veel([[48, 68], [80, 68], [94, 98], [34, 98]]), kl, 0); deel(() => g.roundRect(50, 8, 28, 10, 4), '#8a5a3c', 4); },
  banaan: ({ g, vorm }) => vorm(() => { g.moveTo(24, 40); g.quadraticCurveTo(40, 104, 104, 92); g.quadraticCurveTo(110, 84, 102, 80); g.quadraticCurveTo(58, 80, 40, 32); g.closePath(); }, HEX.ZON),
  rol: ({ g, vorm, deel, kl }) => { vorm(() => g.roundRect(30, 30, 68, 68, 6), HEX.CREAM); deel(() => g.roundRect(22, 22, 84, 16, 8), kl || HEX.BUBBLEGUM); deel(() => g.roundRect(22, 90, 84, 16, 8), kl || HEX.BUBBLEGUM); for (const y of [52, 64, 76]) { g.beginPath(); g.moveTo(42, y); g.lineTo(86, y); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); } },
};
// een geslepen steentje (ruit) voor op de ring
function veelhoekje(g, x, y, r) { return () => { g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath(); }; }

// het plaatje voor een stuk buit; wordt één keer getekend en daarna hergebruikt
export function buitPlaatje(soort, kl = '#c9d2e3', kl2 = '#8d93a6', gloed = null, scherp = 1) {
  if (!TEKEN[soort]) soort = 'rommel';
  const sleutel = soort + kl + kl2 + gloed + scherp; let tex = cache.get(sleutel);
  if (!tex) cache.set(sleutel, tex = maak(soort, kl, kl2, gloed, scherp));
  return tex;
}
export const BUIT_SOORTEN = Object.keys(TEKEN);
// een los plat plaatje in de wereld (voor dingen die je opraapt en voor portalen), met de voet op y
export function plaatjeIn(scene, soort, x, y, z, maat, scherp = 1) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: buitPlaatje(soort, undefined, undefined, null, scherp), alphaTest: 0.4 })); sp.scale.setScalar(maat); sp.center.set(0.5, 0.06); sp.position.set(x, y, z); scene.add(sp); return sp;
}
