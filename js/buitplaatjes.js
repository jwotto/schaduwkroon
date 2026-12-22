// Platte plaatjes voor buit op de grond: een munt, elk soort uitrusting en elk soort spul. Getekend met inktrand en effen vlakken.
import { THREE } from './render.js';
import { HEX } from './basis.js';

const TAU = Math.PI * 2,
  INK = HEX.INK,
  cache = new Map();
// elke tekening krijgt (g, kl, kl2) op een vlak van 128 bij 128 en gebruikt vorm() en lijn()
function maak(soort, kl, kl2, gloed, scherp = 1) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128 * scherp;
  const g = cv.getContext('2d');
  g.scale(scherp, scherp);
  g.lineJoin = g.lineCap = 'round';
  // een dichte vorm: eerst een gekleurde gloed (zeldzaamheid), dan de inktrand, dan de vulling
  const vorm = (pad, kleur, dik = 7) => {
    if (gloed) {
      g.beginPath();
      pad();
      g.strokeStyle = gloed;
      g.lineWidth = dik + 12;
      g.stroke();
    }
    g.beginPath();
    pad();
    g.strokeStyle = INK;
    g.lineWidth = dik;
    g.stroke();
    g.fillStyle = kleur;
    g.fill();
  };
  const deel = (pad, kleur, dik = 4) => {
    g.beginPath();
    pad();
    g.fillStyle = kleur;
    g.fill();
    if (dik) {
      g.strokeStyle = INK;
      g.lineWidth = dik;
      g.stroke();
    }
  }; // een detail bovenop, zonder gloed
  const lijn = (pad, kleur, dik = 8) => {
    if (gloed) {
      g.beginPath();
      pad();
      g.strokeStyle = gloed;
      g.lineWidth = dik + 16;
      g.stroke();
    }
    g.beginPath();
    pad();
    g.strokeStyle = INK;
    g.lineWidth = dik + 7;
    g.stroke();
    g.beginPath();
    pad();
    g.strokeStyle = kleur;
    g.lineWidth = dik;
    g.stroke();
  };
  const veel = pts => () => {
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  };
  const om = (hoek, f) => {
    g.save();
    g.translate(64, 64);
    g.rotate(hoek);
    g.translate(-64, -64);
    f();
    g.restore();
  };
  TEKEN[soort]({ g, vorm, deel, lijn, veel, om, kl, kl2 });
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  return tex;
}
const TEKEN = {
  munt: ({ g, vorm, deel }) => {
    vorm(() => g.arc(64, 64, 36, 0, TAU), HEX.ZON);
    deel(() => g.arc(64, 64, 24, 0, TAU), '#f2c14e', 4);
    deel(() => g.roundRect(58, 50, 12, 28, 4), HEX.ZON, 3);
  },
  zwaard: ({ g, vorm, deel, veel, om, kl, kl2 }) =>
    om(Math.PI / 4, () => {
      vorm(
        veel([
          [56, 78],
          [56, 22],
          [64, 8],
          [72, 22],
          [72, 78],
        ]),
        kl,
      );
      deel(() => g.roundRect(42, 76, 44, 11, 4), kl2);
      deel(() => g.roundRect(58, 86, 12, 24, 4), '#8a5a3c');
      deel(() => g.arc(64, 114, 7, 0, TAU), kl2, 3);
    }),
  boog: ({ g, lijn, om, kl }) =>
    om(-Math.PI / 4, () => {
      lijn(
        () => {
          g.moveTo(40, 14);
          g.quadraticCurveTo(104, 64, 40, 114);
        },
        kl,
        9,
      );
      g.beginPath();
      g.moveTo(40, 14);
      g.lineTo(40, 114);
      g.strokeStyle = INK;
      g.lineWidth = 3.5;
      g.stroke();
    }),
  staf: ({ g, lijn, deel, om, kl, kl2 }) =>
    om(Math.PI / 5, () => {
      lijn(
        () => {
          g.moveTo(64, 116);
          g.lineTo(64, 40);
        },
        '#8a5a3c',
        8,
      );
      deel(() => g.arc(64, 28, 17, 0, TAU), kl2 || kl, 6);
      deel(() => g.arc(58, 22, 5, 0, TAU), HEX.CREAM, 0);
    }),
  hoofd: ({ g, vorm, deel, kl, kl2 }) => {
    vorm(() => {
      g.moveTo(24, 84);
      g.quadraticCurveTo(22, 22, 64, 22);
      g.quadraticCurveTo(106, 22, 104, 84);
      g.closePath();
    }, kl);
    deel(() => g.roundRect(18, 80, 92, 14, 6), kl2);
    deel(() => g.roundRect(58, 50, 12, 44, 4), kl2);
    deel(() => g.arc(64, 22, 7, 0, TAU), kl2, 3);
  },
  schouders: ({ g, vorm, deel, kl, kl2 }) => {
    for (const s of [-1, 1]) {
      vorm(() => g.ellipse(64 + s * 26, 62, 26, 22, s * 0.3, 0, TAU), kl);
      deel(() => g.ellipse(64 + s * 30, 56, 12, 9, s * 0.3, 0, TAU), kl2, 3);
    }
  },
  borst: ({ g, vorm, deel, veel, kl, kl2 }) => {
    vorm(
      veel([
        [30, 22],
        [50, 30],
        [78, 30],
        [98, 22],
        [108, 46],
        [92, 56],
        [94, 106],
        [34, 106],
        [36, 56],
        [20, 46],
      ]),
      kl,
    );
    deel(() => g.roundRect(36, 78, 56, 10, 3), kl2, 3);
    deel(() => g.arc(64, 52, 9, 0, TAU), kl2, 3);
  },
  handen: ({ g, vorm, deel, kl, kl2 }) => {
    vorm(() => {
      g.roundRect(38, 30, 46, 58, 14);
      g.moveTo(84, 62);
      g.quadraticCurveTo(110, 52, 104, 76);
      g.quadraticCurveTo(96, 86, 84, 80);
    }, kl);
    deel(() => g.roundRect(36, 84, 50, 20, 6), kl2);
    for (const x of [52, 64, 76]) {
      g.beginPath();
      g.moveTo(x - 2, 34);
      g.lineTo(x - 2, 54);
      g.strokeStyle = INK;
      g.lineWidth = 3;
      g.stroke();
    }
  },
  benen: ({ g, vorm, deel, veel, kl, kl2 }) => {
    vorm(
      veel([
        [32, 20],
        [96, 20],
        [100, 108],
        [72, 108],
        [64, 56],
        [56, 108],
        [28, 108],
      ]),
      kl,
    );
    deel(() => g.roundRect(30, 18, 68, 13, 4), kl2);
  },
  voeten: ({ g, vorm, deel, veel, kl, kl2 }) => {
    vorm(
      veel([
        [40, 16],
        [74, 16],
        [74, 70],
        [106, 84],
        [108, 104],
        [36, 104],
        [38, 60],
      ]),
      kl,
    );
    deel(() => g.roundRect(34, 98, 76, 10, 4), INK, 0);
    deel(() => g.roundRect(36, 14, 42, 14, 5), kl2);
  },
  ring: ({ g, lijn, deel, kl, kl2 }) => {
    lijn(() => g.arc(64, 74, 28, 0, TAU), HEX.ZON, 9);
    deel(veelhoekje(g, 64, 36, 15), kl2 && kl2 !== kl ? kl2 : HEX.BUBBLEGUM, 5);
  },
  mantel: ({ g, vorm, deel, kl, kl2 }) => {
    vorm(() => {
      g.moveTo(44, 18);
      g.lineTo(84, 18);
      g.quadraticCurveTo(112, 70, 104, 110);
      g.quadraticCurveTo(84, 98, 64, 110);
      g.quadraticCurveTo(44, 98, 24, 110);
      g.quadraticCurveTo(16, 70, 44, 18);
    }, kl);
    deel(() => g.roundRect(42, 14, 44, 12, 5), kl2 || HEX.ZON);
  },
  ster: ({ g, vorm, kl }) =>
    vorm(() => {
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5,
          r = i % 2 ? 20 : 44;
        i ? g.lineTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r) : g.moveTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r);
      }
      g.closePath();
    }, kl || HEX.ZON),
  xp: ({ g, vorm, deel }) => {
    const ster = (r1, r2) => () => {
      for (let i = 0; i < 8; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 4,
          r = i % 2 ? r2 : r1;
        i ? g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r) : g.moveTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
      }
      g.closePath();
    };
    vorm(ster(46, 17), '#7ad7ff');
    deel(ster(22, 8), HEX.CREAM, 0);
  }, // een bolletje ervaring
  hart: ({ g, vorm, deel }) => {
    vorm(() => {
      g.moveTo(64, 108);
      g.bezierCurveTo(8, 70, 18, 22, 46, 22);
      g.bezierCurveTo(56, 22, 62, 30, 64, 38);
      g.bezierCurveTo(66, 30, 72, 22, 82, 22);
      g.bezierCurveTo(110, 22, 120, 70, 64, 108);
      g.closePath();
    }, HEX.KORAAL);
    deel(() => g.ellipse(44, 44, 9, 6, -0.6, 0, TAU), HEX.CREAM, 0);
  },
  kristal: ({ g, vorm, deel, veel }) => {
    vorm(
      veel([
        [64, 10],
        [94, 48],
        [80, 112],
        [48, 112],
        [34, 48],
      ]),
      '#f9b3d5',
    );
    deel(
      veel([
        [64, 10],
        [94, 48],
        [64, 58],
      ]),
      '#fbd0e4',
      3,
    );
    deel(
      veel([
        [64, 58],
        [80, 112],
        [48, 112],
      ]),
      '#e08ab8',
      3,
    );
  },
  krat: ({ g, vorm, deel }) => {
    vorm(() => g.roundRect(26, 34, 76, 68, 6), '#b8935f');
    deel(() => g.roundRect(22, 28, 84, 16, 5), '#8a6f4d');
    for (const x of [50, 78]) {
      g.beginPath();
      g.moveTo(x, 46);
      g.lineTo(x, 100);
      g.strokeStyle = INK;
      g.lineWidth = 3.5;
      g.stroke();
    }
  },
  // ------ dingen in de wereld: kisten, kruiken, vaten en alles wat je kunt gebruiken, plat getekend net als de poppetjes
  kist: ({ g, vorm, deel }) => {
    vorm(() => g.roundRect(18, 58, 92, 52, 6), '#8a5a3c');
    vorm(() => {
      g.moveTo(16, 62);
      g.quadraticCurveTo(16, 26, 64, 26);
      g.quadraticCurveTo(112, 26, 112, 62);
      g.closePath();
    }, '#a8703f');
    for (const x of [34, 94]) deel(() => g.roundRect(x - 5, 30, 10, 80, 2), '#5e3d2a', 3);
    deel(() => g.roundRect(54, 52, 20, 24, 4), HEX.ZON, 4);
    deel(() => g.arc(64, 62, 4, 0, TAU), INK, 0);
  },
  kistOpen: ({ g, vorm, deel }) => {
    vorm(() => {
      g.moveTo(20, 44);
      g.quadraticCurveTo(22, 6, 64, 8);
      g.quadraticCurveTo(106, 6, 108, 44);
      g.closePath();
    }, '#5e3d2a');
    deel(() => g.ellipse(64, 56, 40, 14, 0, 0, TAU), HEX.ZON, 4);
    for (const [x, y, r] of [
      [48, 50, 7],
      [66, 46, 8],
      [82, 52, 6],
    ])
      deel(() => g.arc(x, y, r, 0, TAU), '#f2c14e', 3);
    vorm(() => g.roundRect(18, 58, 92, 52, 6), '#8a5a3c');
    for (const x of [34, 94]) deel(() => g.roundRect(x - 5, 58, 10, 52, 2), '#5e3d2a', 3);
  },
  kruik: ({ g, vorm, deel }) => {
    vorm(() => {
      g.moveTo(48, 22);
      g.lineTo(80, 22);
      g.lineTo(76, 40);
      g.quadraticCurveTo(108, 60, 98, 96);
      g.quadraticCurveTo(94, 112, 64, 112);
      g.quadraticCurveTo(34, 112, 30, 96);
      g.quadraticCurveTo(20, 60, 52, 40);
      g.closePath();
    }, '#c98a5a');
    deel(() => g.roundRect(42, 14, 44, 12, 5), '#a8703f');
    g.strokeStyle = HEX.CREAM;
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(36, 72);
    g.quadraticCurveTo(64, 82, 92, 72);
    g.stroke();
    deel(() => g.ellipse(44, 58, 5, 9, 0.5, 0, TAU), '#e0b08a', 0);
  },
  vat: ({ g, vorm, deel, lijn }) => {
    lijn(
      () => {
        g.moveTo(70, 24);
        g.quadraticCurveTo(84, 4, 98, 14);
      },
      '#5e3d2a',
      4,
    );
    deel(() => g.arc(100, 14, 6, 0, TAU), HEX.ZON, 3);
    vorm(() => {
      g.moveTo(34, 26);
      g.lineTo(94, 26);
      g.quadraticCurveTo(110, 68, 94, 112);
      g.lineTo(34, 112);
      g.quadraticCurveTo(18, 68, 34, 26);
      g.closePath();
    }, HEX.KORAAL);
    for (const y of [40, 92]) deel(() => g.roundRect(26, y, 76, 9, 3), '#3a3f4b', 3);
    deel(() => g.arc(64, 68, 14, 0, TAU), HEX.CREAM, 3);
    deel(() => g.roundRect(56, 76, 16, 9, 2), HEX.CREAM, 3);
    for (const x of [58, 70]) deel(() => g.arc(x, 66, 3.5, 0, TAU), INK, 0);
  },
  vuur: ({ g, vorm, deel, om }) => {
    om(0.35, () => deel(() => g.roundRect(20, 92, 88, 14, 6), '#8a5a3c', 5));
    om(-0.35, () => deel(() => g.roundRect(20, 92, 88, 14, 6), '#5e3d2a', 5));
    vorm(() => {
      g.moveTo(64, 10);
      g.quadraticCurveTo(100, 50, 92, 82);
      g.quadraticCurveTo(84, 104, 64, 104);
      g.quadraticCurveTo(44, 104, 36, 82);
      g.quadraticCurveTo(30, 60, 48, 44);
      g.quadraticCurveTo(52, 60, 60, 56);
      g.quadraticCurveTo(54, 32, 64, 10);
    }, '#ff9a3c');
    deel(
      () => {
        g.moveTo(64, 50);
        g.quadraticCurveTo(82, 74, 76, 90);
        g.quadraticCurveTo(64, 102, 52, 90);
        g.quadraticCurveTo(48, 74, 64, 50);
      },
      HEX.ZON,
      0,
    );
  },
  hendel: ({ g, vorm, deel, lijn }) => {
    lijn(
      () => {
        g.moveTo(64, 92);
        g.lineTo(88, 34);
      },
      '#8d93a6',
      7,
    );
    deel(() => g.arc(90, 28, 13, 0, TAU), HEX.KORAAL, 5);
    vorm(() => g.roundRect(26, 86, 76, 26, 8), '#5d688a');
    deel(() => g.roundRect(48, 82, 32, 12, 5), '#3a3f4b', 4);
  },
  altaar: ({ g, vorm, deel, veel }) => {
    vorm(() => g.roundRect(30, 66, 68, 46, 4), '#8d93a6');
    vorm(() => g.roundRect(18, 52, 92, 18, 6), '#9a6bff');
    deel(
      veel([
        [64, 10],
        [80, 30],
        [64, 50],
        [48, 30],
      ]),
      HEX.ZON,
      5,
    );
    deel(
      veel([
        [64, 10],
        [80, 30],
        [64, 30],
      ]),
      HEX.CREAM,
      0,
    );
    g.strokeStyle = INK;
    g.lineWidth = 3.5;
    for (const x of [48, 80]) {
      g.beginPath();
      g.moveTo(x, 74);
      g.lineTo(x, 106);
      g.stroke();
    }
  },
  gokkist: ({ g, vorm, deel, om }) => {
    vorm(() => g.roundRect(18, 62, 92, 48, 6), '#9a6bff');
    deel(() => g.roundRect(14, 54, 100, 14, 5), HEX.ZON, 5);
    deel(() => g.roundRect(54, 76, 20, 18, 4), HEX.ZON, 4);
    om(-0.25, () => {
      deel(() => g.roundRect(30, 22, 30, 30, 6), HEX.CREAM, 5);
      for (const [x, y] of [
        [38, 30],
        [52, 44],
        [45, 37],
      ])
        deel(() => g.arc(x, y, 3, 0, TAU), INK, 0);
    });
    om(0.3, () => {
      deel(() => g.roundRect(70, 26, 28, 28, 6), HEX.CREAM, 5);
      for (const [x, y] of [
        [78, 34],
        [90, 46],
      ])
        deel(() => g.arc(x, y, 3, 0, TAU), INK, 0);
    });
  },
  kraam: ({ g, vorm, deel, veel }) => {
    for (const x of [22, 100]) deel(() => g.roundRect(x, 34, 6, 76, 2), '#5e3d2a', 3);
    vorm(() => g.roundRect(14, 74, 100, 38, 4), '#b8935f');
    vorm(
      veel([
        [8, 40],
        [20, 12],
        [108, 12],
        [120, 40],
      ]),
      HEX.KORAAL,
    );
    for (const x of [36, 64, 92])
      deel(
        veel([
          [x - 9, 40],
          [x - 6, 12],
          [x + 6, 12],
          [x + 9, 40],
        ]),
        HEX.CREAM,
        0,
      );
    for (const [x, k_] of [
      [40, HEX.KORAAL],
      [64, '#38c789'],
      [88, '#0061e0'],
    ]) {
      deel(() => g.roundRect(x - 4, 50, 8, 10, 2), HEX.CREAM, 3);
      deel(() => g.arc(x, 66, 9, 0, TAU), k_, 4);
    }
  },
  bord: ({ g, vorm, deel }) => {
    deel(() => g.roundRect(59, 50, 10, 62, 3), '#5e3d2a', 5);
    vorm(() => g.roundRect(16, 14, 96, 46, 6), '#d9b98a');
    g.strokeStyle = INK;
    g.lineWidth = 4;
    for (const y of [28, 38, 48]) {
      g.beginPath();
      g.moveTo(30, y);
      g.lineTo(y === 48 ? 76 : 98, y);
      g.stroke();
    }
  },
  zegel: ({ g, vorm, deel, veel }) => {
    vorm(() => g.roundRect(22, 92, 84, 20, 6), '#2f2b45');
    vorm(
      veel([
        [64, 8],
        [90, 44],
        [76, 92],
        [52, 92],
        [38, 44],
      ]),
      '#9a6bff',
    );
    deel(
      veel([
        [64, 8],
        [90, 44],
        [64, 52],
      ]),
      '#c4a8ff',
      3,
    );
    deel(() => g.arc(64, 60, 8, 0, TAU), HEX.ZON, 4);
  },
  // ------ de deuren van een splitsing: kl is de kleur van wat erachter zit
  deur: ({ g, vorm, deel, kl }) => {
    vorm(() => {
      g.moveTo(22, 114);
      g.lineTo(22, 50);
      g.quadraticCurveTo(22, 8, 64, 8);
      g.quadraticCurveTo(106, 8, 106, 50);
      g.lineTo(106, 114);
      g.closePath();
    }, '#8d93a6');
    vorm(
      () => {
        g.moveTo(34, 114);
        g.lineTo(34, 52);
        g.quadraticCurveTo(34, 22, 64, 22);
        g.quadraticCurveTo(94, 22, 94, 52);
        g.lineTo(94, 114);
        g.closePath();
      },
      '#8a5a3c',
      5,
    );
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(64, 22);
    g.lineTo(64, 114);
    g.stroke();
    for (const y of [50, 92]) deel(() => g.roundRect(34, y, 60, 7, 2), '#3a3f4b', 3);
    deel(() => g.arc(64, 70, 13, 0, TAU), kl, 5);
    deel(() => g.arc(64, 70, 4, 0, TAU), INK, 0);
  },
  deurOpen: ({ g, vorm, deel, kl }) => {
    vorm(() => {
      g.moveTo(22, 114);
      g.lineTo(22, 50);
      g.quadraticCurveTo(22, 8, 64, 8);
      g.quadraticCurveTo(106, 8, 106, 50);
      g.lineTo(106, 114);
      g.closePath();
    }, '#8d93a6');
    vorm(
      () => {
        g.moveTo(34, 114);
        g.lineTo(34, 52);
        g.quadraticCurveTo(34, 22, 64, 22);
        g.quadraticCurveTo(94, 22, 94, 52);
        g.lineTo(94, 114);
        g.closePath();
      },
      INK,
      5,
    );
    deel(
      () => {
        g.moveTo(44, 114);
        g.lineTo(52, 60);
        g.quadraticCurveTo(64, 44, 76, 60);
        g.lineTo(84, 114);
        g.closePath();
      },
      kl,
      0,
    );
  },
  deurDicht: ({ g, vorm, deel, om }) => {
    vorm(() => {
      g.moveTo(22, 114);
      g.lineTo(22, 50);
      g.quadraticCurveTo(22, 8, 64, 8);
      g.quadraticCurveTo(106, 8, 106, 50);
      g.lineTo(106, 114);
      g.closePath();
    }, '#8d93a6');
    vorm(
      () => {
        g.moveTo(34, 114);
        g.lineTo(34, 52);
        g.quadraticCurveTo(34, 22, 64, 22);
        g.quadraticCurveTo(94, 22, 94, 52);
        g.lineTo(94, 114);
        g.closePath();
      },
      '#5e3d2a',
      5,
    );
    om(0.5, () => deel(() => g.roundRect(22, 58, 84, 12, 3), '#b8935f', 4));
    om(-0.5, () => deel(() => g.roundRect(22, 58, 84, 12, 3), '#d9b98a', 4));
  },
  // decor per thema: staat langs de muur, doet niets, maakt de kamer van dat thema
  decor_fakkel: ({ g, vorm, deel }) => {
    vorm(() => g.roundRect(58, 56, 12, 60, 4), '#8a5a3c');
    vorm(() => g.roundRect(50, 48, 28, 14, 4), '#4a4f7a');
    vorm(() => {
      g.moveTo(64, 6);
      g.quadraticCurveTo(90, 34, 76, 50);
      g.lineTo(52, 50);
      g.quadraticCurveTo(38, 34, 64, 6);
    }, HEX.KORAAL);
    deel(
      () => {
        g.moveTo(64, 24);
        g.quadraticCurveTo(76, 40, 68, 48);
        g.lineTo(60, 48);
        g.quadraticCurveTo(52, 40, 64, 24);
      },
      HEX.ZON,
      0,
    );
  },
  decor_web: ({ g, lijn }) => {
    g.globalAlpha = 0.9;
    for (const [x, y] of [
      [120, 8],
      [120, 60],
      [120, 118],
      [64, 118],
      [10, 118],
    ])
      lijn(
        () => {
          g.moveTo(8, 8);
          g.lineTo(x, y);
        },
        '#fffefb',
        3,
      );
    for (const r of [34, 62, 92]) lijn(() => g.arc(8, 8, r, 0, Math.PI / 2), '#fffefb', 3);
    g.globalAlpha = 1;
  },
  decor_pegel: ({ g, vorm, deel, kl }) => {
    for (const [x, b, l] of [
      [30, 22, 70],
      [62, 30, 104],
      [96, 20, 58],
    ]) {
      vorm(
        () => {
          g.moveTo(x - b / 2, 8);
          g.lineTo(x + b / 2, 8);
          g.lineTo(x, 8 + l);
          g.closePath();
        },
        kl || '#bfe0ff',
        5,
      );
      deel(
        () => {
          g.moveTo(x - b / 5, 14);
          g.lineTo(x, 14);
          g.lineTo(x - 2, 8 + l * 0.6);
          g.closePath();
        },
        '#fffefb',
        0,
      );
    }
  },
  decor_schedel: ({ g, vorm, deel }) => {
    vorm(() => g.roundRect(20, 96, 88, 18, 8), '#b9b9c6');
    vorm(() => {
      g.arc(64, 62, 34, Math.PI, 0);
      g.lineTo(98, 84);
      g.lineTo(84, 84);
      g.lineTo(84, 100);
      g.lineTo(44, 100);
      g.lineTo(44, 84);
      g.lineTo(30, 84);
      g.closePath();
    }, '#f0f0f5');
    for (const x of [50, 78]) deel(() => g.arc(x, 64, 9, 0, TAU), INK, 0);
    deel(
      () => {
        g.moveTo(64, 74);
        g.lineTo(69, 84);
        g.lineTo(59, 84);
        g.closePath();
      },
      INK,
      0,
    );
  },
  decor_cactus: ({ g, vorm, deel, lijn }) => {
    vorm(() => g.roundRect(50, 20, 28, 96, 14), '#4fae5a');
    vorm(() => {
      g.roundRect(22, 50, 16, 34, 8);
      g.rect(30, 70, 24, 14);
    }, '#4fae5a');
    vorm(() => {
      g.roundRect(90, 36, 16, 36, 8);
      g.rect(74, 58, 24, 14);
    }, '#4fae5a');
    deel(() => g.arc(64, 20, 8, 0, TAU), HEX.BUBBLEGUM, 4);
    for (const y of [44, 66, 88])
      lijn(
        () => {
          g.moveTo(60, y);
          g.lineTo(68, y);
        },
        '#fffefb',
        3,
      );
  },
  decor_riet: ({ g, vorm, lijn }) => {
    for (const [x, t, k_] of [
      [34, 30, -6],
      [56, 12, 2],
      [78, 26, 6],
      [98, 44, 10],
    ]) {
      lijn(
        () => {
          g.moveTo(x, 116);
          g.quadraticCurveTo(x + k_, 70, x + k_, t + 22);
        },
        '#5f7a4a',
        5,
      );
      vorm(() => g.roundRect(x + k_ - 7, t, 14, 30, 7), '#8a5a3c', 5);
    }
  },
  decor_banier: ({ g, vorm, deel, kl }) => {
    vorm(() => g.roundRect(30, 8, 68, 10, 4), '#8a5a3c');
    vorm(() => {
      g.moveTo(36, 18);
      g.lineTo(92, 18);
      g.lineTo(92, 104);
      g.lineTo(64, 86);
      g.lineTo(36, 104);
      g.closePath();
    }, kl || HEX.KORAAL);
    deel(() => g.arc(64, 48, 13, 0, TAU), HEX.ZON, 4);
  },
  decor_kratten: ({ g, vorm, deel }) => {
    for (const [x, y, s] of [
      [14, 62, 52],
      [62, 70, 46],
      [40, 20, 44],
    ]) {
      vorm(() => g.roundRect(x, y, s, s, 5), '#b8935f');
      deel(
        () => {
          g.moveTo(x + 6, y + 6);
          g.lineTo(x + s - 6, y + s - 6);
          g.moveTo(x + s - 6, y + 6);
          g.lineTo(x + 6, y + s - 6);
        },
        'rgba(0,0,0,0)',
        4,
      );
    }
  },
  decor_zuil: ({ g, vorm, deel, kl }) => {
    vorm(() => g.roundRect(26, 100, 76, 16, 5), kl || '#b9b9c6');
    vorm(() => {
      g.moveTo(40, 100);
      g.lineTo(40, 40);
      g.lineTo(54, 52);
      g.lineTo(66, 30);
      g.lineTo(78, 46);
      g.lineTo(88, 36);
      g.lineTo(88, 100);
      g.closePath();
    }, kl || '#dcdce6');
    for (const x of [52, 64, 76])
      deel(
        () => {
          g.moveTo(x, 60);
          g.lineTo(x, 96);
        },
        INK,
        3,
      );
  },
  decor_urn: ({ g, vorm, deel, kl }) => {
    vorm(() => {
      g.moveTo(48, 20);
      g.lineTo(80, 20);
      g.lineTo(76, 36);
      g.quadraticCurveTo(104, 60, 84, 112);
      g.lineTo(44, 112);
      g.quadraticCurveTo(24, 60, 52, 36);
      g.closePath();
    }, kl || HEX.ZON);
    deel(() => g.rect(36, 62, 56, 8), '#0061e0', 3);
    deel(() => g.rect(40, 82, 48, 6), HEX.KORAAL, 3);
  },
  decor_wortel: ({ g, lijn }) => {
    lijn(
      () => {
        g.moveTo(20, 8);
        g.quadraticCurveTo(30, 60, 12, 116);
      },
      '#6b4a2e',
      12,
    );
    lijn(
      () => {
        g.moveTo(64, 8);
        g.quadraticCurveTo(84, 50, 60, 84);
        g.quadraticCurveTo(48, 100, 66, 116);
      },
      '#6b4a2e',
      14,
    );
    lijn(
      () => {
        g.moveTo(104, 8);
        g.quadraticCurveTo(92, 44, 112, 96);
      },
      '#6b4a2e',
      10,
    );
  },
  decor_ketting: ({ g, vorm, deel }) => {
    for (let a = 0; a < 5; a++) vorm(() => g.ellipse(64 + (a % 2 ? 4 : -4), 14 + a * 19, 9, 13, 0, 0, TAU), '#8d93a6', 5);
    vorm(() => g.roundRect(46, 100, 36, 20, 6), '#4a4f7a');
    deel(() => g.arc(64, 110, 4, 0, TAU), HEX.ZON, 0);
  },
  sleutel: ({ g, vorm, deel }) => {
    vorm(() => {
      g.arc(64, 34, 22, 0, TAU);
    }, HEX.ZON);
    deel(() => g.arc(64, 34, 9, 0, TAU), '#fffefb', 5);
    vorm(() => g.roundRect(57, 52, 14, 62, 4), HEX.ZON);
    for (const y of [84, 100]) vorm(() => g.roundRect(69, y, 20, 10, 3), HEX.ZON);
  },
  slot: ({ g, vorm, deel }) => {
    vorm(() => g.roundRect(22, 14, 84, 104, 10), '#6d7397');
    deel(() => g.roundRect(34, 26, 60, 80, 8), '#4a4f7a', 4);
    deel(() => g.arc(64, 56, 12, 0, TAU), INK, 0);
    deel(
      () => {
        g.moveTo(58, 60);
        g.lineTo(70, 60);
        g.lineTo(74, 90);
        g.lineTo(54, 90);
        g.closePath();
      },
      INK,
      0,
    );
    for (const [x, y] of [
      [32, 24],
      [96, 24],
      [32, 108],
      [96, 108],
    ])
      deel(() => g.arc(x, y, 4, 0, TAU), HEX.ZON, 3);
  },
  slotOpen: ({ g, vorm, deel }) => {
    vorm(() => g.roundRect(22, 14, 84, 104, 10), '#6d7397');
    deel(() => g.roundRect(34, 26, 60, 80, 8), HEX.MINT, 4);
    deel(() => g.arc(64, 56, 12, 0, TAU), HEX.ZON, 4);
    deel(() => g.roundRect(60, 60, 8, 34, 3), HEX.ZON, 4);
  },
  idool: ({ g, vorm, deel, veel }) => {
    vorm(() => g.roundRect(30, 96, 68, 18, 5), '#8d93a6');
    vorm(() => g.roundRect(44, 54, 40, 44, 12), HEX.ZON);
    vorm(() => g.arc(64, 36, 22, 0, TAU), HEX.ZON);
    for (const x of [56, 72]) deel(() => g.arc(x, 34, 4, 0, TAU), INK, 0);
    deel(() => g.roundRect(56, 44, 16, 5, 2), INK, 0);
    deel(
      veel([
        [48, 18],
        [56, 4],
        [64, 16],
        [72, 4],
        [80, 18],
      ]),
      HEX.KORAAL,
      4,
    );
    for (const [x, s] of [
      [36, -1],
      [92, 1],
    ])
      deel(() => g.roundRect(x - 6, 60, 12, 26, 5), HEX.ZON, 5);
    deel(() => g.arc(64, 74, 6, 0, TAU), HEX.KORAAL, 3);
  },
  kluis: ({ g, vorm, deel }) => {
    vorm(() => g.roundRect(14, 14, 100, 92, 8), '#5d688a');
    for (const x of [26, 94]) deel(() => g.roundRect(x - 5, 104, 14, 10, 2), '#3a3f4b', 4);
    deel(() => g.roundRect(26, 26, 76, 68, 5), '#8d93a6', 4);
    deel(() => g.arc(64, 60, 18, 0, TAU), HEX.CREAM, 5);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.4;
      g.strokeStyle = INK;
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(64, 60);
      g.lineTo(64 + Math.cos(a) * 18, 60 + Math.sin(a) * 18);
      g.stroke();
    }
    deel(() => g.arc(64, 60, 5, 0, TAU), HEX.ZON, 3);
    deel(() => g.roundRect(92, 40, 6, 40, 2), HEX.ZON, 3);
  },
  kluisOpen: ({ g, vorm, deel }) => {
    vorm(() => g.roundRect(14, 14, 100, 92, 8), '#5d688a');
    for (const x of [26, 94]) deel(() => g.roundRect(x - 5, 104, 14, 10, 2), '#3a3f4b', 4);
    deel(() => g.roundRect(26, 26, 76, 68, 5), INK, 4);
    for (const [x, y, r] of [
      [48, 84, 9],
      [66, 80, 11],
      [84, 86, 8],
      [58, 70, 7],
    ])
      deel(() => g.arc(x, y, r, 0, TAU), HEX.ZON, 4);
    deel(() => g.roundRect(4, 22, 22, 76, 4), '#8d93a6', 5);
  },
  // ------ groen in de wereld: kl is de kleur van het blad of de bloem
  groen_boom: ({ g, vorm, deel, kl }) => {
    vorm(() => g.roundRect(56, 70, 16, 44, 4), '#8a5a3c', 4);
    vorm(
      () => {
        g.arc(60, 48, 38, 0, TAU);
        g.moveTo(108, 34);
        g.arc(88, 34, 20, 0, TAU);
      },
      kl,
      4,
    );
    g.globalAlpha = 0.35;
    deel(() => g.arc(48, 36, 14, 0, TAU), HEX.CREAM, 0);
    g.globalAlpha = 1;
    g.strokeStyle = INK;
    g.lineWidth = 2.5;
    g.globalAlpha = 0.4;
    g.beginPath();
    g.arc(66, 58, 18, 0.3, 1.6);
    g.stroke();
    g.globalAlpha = 1;
  },
  groen_bloesem: ({ g, vorm, deel, kl }) => {
    vorm(() => g.roundRect(57, 68, 14, 46, 4), '#8a5a3c', 4);
    vorm(() => g.ellipse(64, 46, 44, 36, 0, 0, TAU), kl, 4);
    for (const [x, y, r] of [
      [44, 38, 5],
      [70, 28, 6],
      [84, 52, 5],
      [56, 60, 4],
      [34, 54, 3],
    ])
      deel(() => g.arc(x, y, r, 0, TAU), HEX.CREAM, 0);
  },
  groen_struik: ({ g, vorm, deel, kl }) => {
    vorm(
      () => {
        g.arc(40, 88, 28, 0, TAU);
        g.moveTo(98, 70);
        g.arc(68, 70, 30, 0, TAU);
        g.moveTo(120, 92);
        g.arc(96, 92, 24, 0, TAU);
      },
      kl,
      5,
    );
    deel(() => g.roundRect(14, 92, 104, 22, 10), kl, 0);
    g.globalAlpha = 0.3;
    deel(() => g.arc(60, 60, 10, 0, TAU), HEX.CREAM, 0);
    g.globalAlpha = 1;
  },
  groen_bloem: ({ g, vorm, deel, kl }) => {
    g.strokeStyle = INK;
    g.lineWidth = 12;
    g.beginPath();
    g.moveTo(64, 116);
    g.lineTo(64, 60);
    g.stroke();
    g.strokeStyle = '#279a64';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(64, 116);
    g.lineTo(64, 60);
    g.stroke();
    vorm(
      () => {
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * TAU;
          g.moveTo(64 + Math.cos(a) * 20 + 16, 46 + Math.sin(a) * 20);
          g.arc(64 + Math.cos(a) * 20, 46 + Math.sin(a) * 20, 16, 0, TAU);
        }
      },
      kl,
      8,
    );
    deel(() => g.arc(64, 46, 12, 0, TAU), HEX.ZON, 6);
  },
  groen_rots: ({ g, vorm, deel, veel, kl }) => {
    vorm(
      veel([
        [10, 112],
        [20, 66],
        [48, 40],
        [84, 46],
        [112, 78],
        [118, 112],
      ]),
      kl,
      5,
    );
    g.globalAlpha = 0.3;
    deel(
      veel([
        [48, 40],
        [84, 46],
        [70, 70],
        [40, 66],
      ]),
      HEX.CREAM,
      0,
    );
    g.globalAlpha = 1;
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.globalAlpha = 0.5;
    g.beginPath();
    g.moveTo(70, 70);
    g.lineTo(84, 110);
    g.stroke();
    g.globalAlpha = 1;
  },
  // ------ de dingen van een kerkerthema: kl is de kleur van het thema
  stuiterzwam: ({ g, vorm, deel, kl, kl2 }) => {
    vorm(() => g.roundRect(50, 60, 28, 52, 10), kl2);
    vorm(() => {
      g.moveTo(10, 66);
      g.quadraticCurveTo(14, 14, 64, 14);
      g.quadraticCurveTo(114, 14, 118, 66);
      g.quadraticCurveTo(64, 78, 10, 66);
    }, kl);
    for (const [x, y, r] of [
      [40, 40, 8],
      [70, 30, 6],
      [92, 48, 7],
      [60, 54, 4],
    ])
      deel(() => g.arc(x, y, r, 0, TAU), HEX.CREAM, 3);
  },
  stuiterpalm: ({ g, vorm, deel, veel, kl, kl2 }) => {
    vorm(() => g.roundRect(54, 56, 20, 56, 6), kl2);
    for (const y of [70, 84, 98]) {
      g.strokeStyle = INK;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(56, y);
      g.lineTo(72, y - 4);
      g.stroke();
    }
    for (const [a, b] of [
      [8, 70],
      [120, 70],
      [20, 30],
      [108, 30],
    ])
      vorm(() => {
        g.moveTo(64, 56);
        g.quadraticCurveTo((64 + a) / 2, b - 34, a, b);
        g.quadraticCurveTo((64 + a) / 2, b - 6, 64, 56);
      }, kl);
    vorm(() => g.ellipse(64, 50, 22, 12, 0, 0, TAU), kl);
  },
  sporenbol: ({ g, vorm, deel, kl }) => {
    vorm(() => g.roundRect(56, 80, 16, 32, 6), HEX.CREAM);
    vorm(() => g.arc(64, 58, 34, 0, TAU), kl);
    for (const [x, y, r] of [
      [50, 46, 7],
      [76, 52, 9],
      [60, 72, 6],
      [82, 74, 4],
    ])
      deel(() => g.arc(x, y, r, 0, TAU), '#2f6b4f', 3);
  },
  spits: ({ g, vorm, deel, veel, kl }) => {
    vorm(
      veel([
        [30, 112],
        [22, 70],
        [40, 50],
        [50, 112],
      ]),
      kl,
    );
    vorm(
      veel([
        [78, 112],
        [86, 58],
        [100, 44],
        [108, 80],
        [100, 112],
      ]),
      kl,
    );
    vorm(
      veel([
        [44, 112],
        [38, 40],
        [62, 6],
        [84, 44],
        [80, 112],
      ]),
      kl,
    );
    deel(
      veel([
        [62, 6],
        [84, 44],
        [62, 52],
      ]),
      HEX.CREAM,
      0,
    );
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(62, 8);
    g.lineTo(62, 110);
    g.stroke();
  },
  bottenstapel: ({ g, vorm, deel, om, kl }) => {
    const bot = (x, y, l) => {
      vorm(() => g.roundRect(x, y, l, 9, 4), kl, 5);
      for (const bx of [x, x + l]) for (const by of [y - 2, y + 11]) deel(() => g.arc(bx, by, 6, 0, TAU), kl, 3.5);
    };
    om(0.25, () => bot(24, 94, 70));
    om(-0.3, () => bot(30, 88, 64));
    bot(20, 102, 84);
    vorm(() => g.roundRect(42, 40, 44, 42, 16), kl);
    deel(() => g.roundRect(52, 76, 24, 12, 3), kl, 4);
    for (const x of [54, 74]) deel(() => g.arc(x, 60, 6, 0, TAU), INK, 0);
  },
  mijnkar: ({ g, vorm, deel, veel, kl }) => {
    for (const [x, k_] of [
      [40, HEX.ZON],
      [62, '#c9d2e3'],
      [84, HEX.ZON],
    ])
      deel(
        veel([
          [x - 12, 50],
          [x, 32],
          [x + 12, 50],
        ]),
        k_,
        4,
      );
    vorm(
      veel([
        [12, 46],
        [116, 46],
        [102, 96],
        [26, 96],
      ]),
      kl,
    );
    deel(() => g.roundRect(8, 42, 112, 10, 4), '#3a3f4b', 4);
    for (const x of [38, 90]) {
      deel(() => g.arc(x, 100, 12, 0, TAU), '#3a3f4b', 4);
      deel(() => g.arc(x, 100, 4, 0, TAU), '#c9d2e3', 0);
    }
  },
  rolvat: ({ g, vorm, deel, kl }) => {
    vorm(() => g.arc(64, 64, 52, 0, TAU), kl);
    deel(() => g.arc(64, 64, 38, 0, TAU), '#a8703f', 4);
    g.strokeStyle = INK;
    g.lineWidth = 3;
    for (const a of [0, 1, 2]) {
      g.beginPath();
      g.moveTo(64 + Math.cos(a * 1.05) * 38, 64 + Math.sin(a * 1.05) * 38);
      g.lineTo(64 - Math.cos(a * 1.05) * 38, 64 - Math.sin(a * 1.05) * 38);
      g.stroke();
    }
    deel(() => g.arc(64, 64, 7, 0, TAU), '#5e3d2a', 3);
  },
  sneeuwbal: ({ g, vorm, deel }) => {
    vorm(() => g.arc(64, 64, 52, 0, TAU), HEX.CREAM);
    for (const [x, y, r] of [
      [44, 46, 9],
      [80, 82, 12],
      [84, 40, 5],
    ])
      deel(() => g.arc(x, y, r, 0, TAU), '#dbe9f7', 0);
    g.strokeStyle = '#b9cfe6';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(64, 64, 40, 0.3, 1.5);
    g.stroke();
  },
  // een portaal: een paarse ring met een gouden kolk erin
  portaal: ({ g, vorm, deel }) => {
    vorm(() => g.ellipse(64, 62, 50, 56, 0, 0, TAU), '#9a6bff', 5);
    deel(() => g.ellipse(64, 62, 38, 44, 0, 0, TAU), HEX.ZON, 4);
    g.strokeStyle = HEX.CREAM;
    g.lineWidth = 5;
    g.beginPath();
    for (let a = 0; a < 9; a += 0.2) {
      const r = 4 + a * 3.4,
        x = 64 + Math.cos(a) * r,
        y = 62 + Math.sin(a) * r * 1.15;
      a ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke();
  },
  rommel: ({ g, vorm, deel }) => {
    vorm(() => {
      g.moveTo(48, 34);
      g.quadraticCurveTo(14, 70, 30, 104);
      g.quadraticCurveTo(64, 116, 98, 104);
      g.quadraticCurveTo(114, 70, 80, 34);
      g.closePath();
    }, '#d9cfae');
    deel(() => g.roundRect(44, 22, 40, 14, 6), '#b8935f');
  },
  drank: ({ g, vorm, deel, kl }) => {
    vorm(() => {
      g.roundRect(52, 14, 24, 30, 4);
      g.moveTo(98, 78);
      g.arc(64, 78, 34, 0, TAU);
    }, HEX.CREAM);
    deel(() => g.arc(64, 82, 25, 0, TAU), kl, 0);
    deel(() => g.roundRect(48, 10, 32, 10, 4), '#8a5a3c', 4);
    deel(() => g.arc(54, 72, 6, 0, TAU), HEX.CREAM, 0);
  },
  fles: ({ g, vorm, deel, veel, kl }) => {
    vorm(() => {
      g.roundRect(54, 12, 20, 34, 4);
      veel([
        [54, 44],
        [74, 44],
        [102, 104],
        [26, 104],
      ])();
    }, HEX.CREAM);
    deel(
      veel([
        [48, 68],
        [80, 68],
        [94, 98],
        [34, 98],
      ]),
      kl,
      0,
    );
    deel(() => g.roundRect(50, 8, 28, 10, 4), '#8a5a3c', 4);
  },
  banaan: ({ g, vorm }) =>
    vorm(() => {
      g.moveTo(24, 40);
      g.quadraticCurveTo(40, 104, 104, 92);
      g.quadraticCurveTo(110, 84, 102, 80);
      g.quadraticCurveTo(58, 80, 40, 32);
      g.closePath();
    }, HEX.ZON),
  rol: ({ g, vorm, deel, kl }) => {
    vorm(() => g.roundRect(30, 30, 68, 68, 6), HEX.CREAM);
    deel(() => g.roundRect(22, 22, 84, 16, 8), kl || HEX.BUBBLEGUM);
    deel(() => g.roundRect(22, 90, 84, 16, 8), kl || HEX.BUBBLEGUM);
    for (const y of [52, 64, 76]) {
      g.beginPath();
      g.moveTo(42, y);
      g.lineTo(86, y);
      g.strokeStyle = INK;
      g.lineWidth = 3;
      g.stroke();
    }
  },
};
// een geslepen steentje (ruit) voor op de ring
function veelhoekje(g, x, y, r) {
  return () => {
    g.moveTo(x, y - r);
    g.lineTo(x + r, y);
    g.lineTo(x, y + r);
    g.lineTo(x - r, y);
    g.closePath();
  };
}

// het plaatje voor een stuk buit; wordt één keer getekend en daarna hergebruikt
export function buitPlaatje(soort, kl = '#c9d2e3', kl2 = '#8d93a6', gloed = null, scherp = 1) {
  if (!TEKEN[soort]) soort = 'rommel';
  const sleutel = soort + kl + kl2 + gloed + scherp;
  let tex = cache.get(sleutel);
  if (!tex) cache.set(sleutel, (tex = maak(soort, kl, kl2, gloed, scherp)));
  return tex;
}
export const BUIT_SOORTEN = Object.keys(TEKEN);
// andere modules (de stad) mogen tekeningen bijzetten; die tellen niet mee als buit
export function tekenErbij(o) {
  Object.assign(TEKEN, o);
}
// een los plat plaatje in de wereld (voor dingen die je opraapt en voor portalen), met de voet op y
export function plaatjeIn(scene, soort, x, y, z, maat, scherp = 1, kl, kl2) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: buitPlaatje(soort, kl, kl2, null, scherp), alphaTest: 0.4 }));
  sp.scale.setScalar(maat);
  sp.center.set(0.5, 0.06);
  sp.position.set(x, y, z);
  scene.add(sp);
  return sp;
}
