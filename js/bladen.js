// Menu's zijn schermvullend en je hoeft er nooit in te scrollen. Past een lijst niet op het scherm, dan wordt het bladeren:
// de lijst toont zoveel als er past, met eronder pijlen en een teller. Met de controller blader je met LT en RT.
// Een scherm wijst zijn lijst aan met class "blad"; doet het dat niet, dan kiest dit bestand zelf de langste lijst.
// Enige uitzondering is de vaardighedenboom (.vkaart): die schuif je met de rechterstick of door te slepen.
import { sfx } from './geluid.js';

const stand = new Map(); // per scherm en lijst: op welk blad sta je
let nu = null; // { kaart, naam, kijker, gepland }

const past = k => k.scrollHeight <= k.clientHeight + 1;
const dingen = b => [...b.children].filter(c => !c.classList.contains('bladnav'));
// het scherm groter of kleiner tekenen: de kaart blijft precies schermvullend
const schaal = (k, z) => {
  if (z === 1) {
    k.style.zoom = '';
    k.style.removeProperty('--z');
  } else {
    k.style.zoom = z.toFixed(3);
    k.style.setProperty('--z', z.toFixed(3));
  }
};
// geen lijst aangewezen: neem het vak met de meeste dingen erin
function zoekLijst(kaart) {
  let best = null,
    n = 3;
  for (const e of kaart.querySelectorAll('div, ul')) {
    if (!e.offsetParent || e.closest('.tabbalk, .padvoet, .info, .vkaart, .bladnav, .geenblad') || e.matches('.rij, .knoppen'))
      continue;
    const c = [...e.children].filter(x => x.offsetParent).length;
    if (c > n) {
      n = c;
      best = e;
    }
  }
  return best;
}
// naar = { sleutel, p }: ga naar dit blad (je bladert zelf). Zonder naar blijft het blad staan waar je gekozen knop op zit
function werk(naar) {
  if (!nu || !nu.kaart.isConnected) return;
  const { kaart, naam } = nu;
  nu.gepland = false;
  nu.kijker.disconnect();
  const focus = document.activeElement;
  schaal(kaart, 1);
  kaart.querySelectorAll('.bladweg').forEach(e => e.classList.remove('bladweg'));
  kaart.querySelectorAll('.bladnav').forEach(e => e.remove());
  if (!past(kaart)) {
    let lijsten = [...kaart.querySelectorAll('.blad')];
    if (!lijsten.length) {
      const l = zoekLijst(kaart);
      if (l) lijsten = [l];
    }
    const alle = lijsten.map(dingen);
    alle.forEach(l => l.forEach(e => e.classList.add('bladweg')));
    lijsten.forEach((lijst, li) => {
      const l = alle[li],
        sleutel = naam + ':' + li;
      if (!l.length) return;
      const nav = document.createElement('div');
      nav.className = 'bladnav';
      nav.innerHTML =
        '<button class="knop klein" data-d="-1" aria-label="Vorige">‹</button><kbd class="padhint">LT</kbd><b></b><kbd class="padhint">RT</kbd><button class="knop klein" data-d="1" aria-label="Volgende">›</button>';
      lijst.after(nav);
      // vanaf een beginpunt zoveel tonen als er past (altijd minstens één)
      const vul = van => {
        l.forEach(e => e.classList.add('bladweg'));
        let i = van;
        for (; i < l.length; i++) {
          l[i].classList.remove('bladweg');
          if (i > van && !past(kaart)) {
            l[i].classList.add('bladweg');
            break;
          }
        }
        return i;
      };
      const begin = [0];
      for (let s = vul(0); s < l.length; s = vul(s)) begin.push(s);
      if (begin.length === 1) {
        nav.remove();
        vul(0);
        return;
      }
      const fi = l.findIndex(e => e === focus || e.contains(focus));
      let p =
        naar?.sleutel === sleutel
          ? naar.p
          : fi >= 0
            ? begin.findLastIndex(b => b <= fi)
            : Math.min(stand.get(sleutel) || 0, begin.length - 1);
      p = Math.max(0, p);
      stand.set(sleutel, p);
      vul(begin[p]);
      nav.querySelector('b').textContent = p + 1 + ' / ' + begin.length;
      nav.querySelectorAll('button').forEach(
        b =>
          (b.onclick = () => {
            const naar_ = { sleutel, p: (p + +b.dataset.d + begin.length) % begin.length };
            sfx('klik', { vol: 0.4 });
            const terug = b.dataset.d;
            werk(naar_);
            kaart.querySelectorAll('.bladnav')[0] &&
              [...kaart.querySelectorAll('.bladnav button')]
                .find(x => x.dataset.d === terug && x.closest('.bladnav').previousElementSibling === lijst)
                ?.focus();
          }),
      );
    });
    // laatste vangnet: past het dan nog niet, dan wordt het hele scherm iets kleiner getekend
    if (!past(kaart)) schaal(kaart, Math.max(0.55, (kaart.clientHeight / kaart.scrollHeight) * 0.98));
  } else if (kaart.classList.contains('schermvullend') && !kaart.querySelector('.vkaart, canvas.groot, .geengroei')) {
    // een klein menu op een groot scherm wordt groter getekend, zodat het het scherm vult en makkelijk te raken is
    const k = [...kaart.children].filter(c => c.offsetParent && !c.matches('.sluit')),
      voet = k.find(c => c.matches('.padvoet')),
      rest = k.filter(c => c !== voet);
    if (rest.length) {
      const st = getComputedStyle(kaart),
        ruimteH = kaart.clientHeight - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom),
        ruimteB = kaart.clientWidth - 32;
      const h =
          rest.at(-1).getBoundingClientRect().bottom - rest[0].getBoundingClientRect().top + (voet ? voet.offsetHeight + 8 : 0),
        b = Math.max(...rest.map(c => c.getBoundingClientRect().width));
      let z = Math.min(1.5, (ruimteH * 0.94) / h, ruimteB / b);
      if (z > 1.06) {
        schaal(kaart, z);
        while (!past(kaart) && z > 1.02) {
          z -= 0.06;
          schaal(kaart, Math.max(1, z));
        }
        if (!past(kaart)) schaal(kaart, 1);
      }
    }
  }
  nu.kijker.observe(kaart, { childList: true, subtree: true });
}
const plan = () => {
  if (nu && !nu.gepland) {
    nu.gepland = true;
    requestAnimationFrame(() => werk());
  }
};
// een scherm aanmelden: vanaf nu past het altijd, ook als de inhoud verandert of het venster van maat wisselt
export function bladen(kaart, naam) {
  if (nu) nu.kijker.disconnect();
  nu = { kaart, naam, gepland: false, kijker: new MutationObserver(plan) };
  nu.kijker.observe(kaart, { childList: true, subtree: true });
  plan();
  kaart.querySelectorAll('.vkaart').forEach(sleep);
}
// bladeren met de controller: het blad van de lijst waar je in staat, anders de eerste lijst
export function blader(d) {
  if (!nu || !nu.kaart.isConnected) return false;
  const navs = [...nu.kaart.querySelectorAll('.bladnav')];
  if (!navs.length) return false;
  const f = document.activeElement,
    nav = navs.find(n => n.previousElementSibling?.contains(f)) || navs[0],
    lijst = nav.previousElementSibling;
  nav.querySelector(`button[data-d="${d}"]`).click();
  const eerste = dingen(lijst).find(e => !e.classList.contains('bladweg'));
  (eerste?.matches('button') ? eerste : eerste?.querySelector('button:not(:disabled)'))?.focus();
  return true;
}
addEventListener('resize', plan);
// de vaardighedenboom verschuif je door te slepen met de muis of je vinger
function sleep(v) {
  if (v.dataset.sleep) return;
  v.dataset.sleep = 1;
  let beet = null;
  v.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') return;
    beet = { x: e.clientX, y: e.clientY, l: v.scrollLeft, t: v.scrollTop, ver: false };
  });
  addEventListener('pointermove', e => {
    if (!beet || !v.isConnected) return;
    const dx = e.clientX - beet.x,
      dy = e.clientY - beet.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) {
      beet.ver = true;
      v.classList.add('sleept');
    }
    if (beet.ver) {
      v.scrollLeft = beet.l - dx;
      v.scrollTop = beet.t - dy;
    }
  });
  addEventListener('pointerup', () => {
    if (beet?.ver) {
      const stop = e => {
        e.stopPropagation();
        e.preventDefault();
      };
      v.addEventListener('click', stop, { capture: true, once: true });
      setTimeout(() => v.removeEventListener('click', stop, { capture: true }), 50);
    }
    beet = null;
    v.classList.remove('sleept');
  });
}
