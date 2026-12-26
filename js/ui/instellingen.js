// Pauze en instellingen.

import { stuur } from '../basis.js';
import { G, S, bewaar, instel, bewaarInstel } from '../staat.js';
import { pad, ACTIES, TOETS_ACTIES, PAD_INDELING, zetKnop, zetIndeling, knopNaam, vangKnop, stopVang, vangt } from '../invoer.js';
import { heeftServer, zoekServer } from '../server.js';
import { ONDERDELEN, staatAan, zetOnderdeel } from '../onderdelen.js';
import { sfx, zetVolume } from '../geluid.js';
import { svg } from './iconen.js';
import { toon, sluit, kaartEl, meldScherm } from './scherm.js';

const serverTekst = ok => (ok ? 'verbonden' : 'niet verbonden, je standen staan alleen op dit apparaat');
export function instelScherm(terug) {
  const k = kaartEl();
  k.innerHTML = `<h1>${terug ? 'INSTELLINGEN' : 'PAUZE'}</h1><div class="tabs"><button class="knop aan" data-tab="a">Spel</button><button class="knop" data-tab="c">Knoppen controller</button><button class="knop" data-tab="b">Knoppen toetsenbord</button></div>
  <div data-paneel="a">
    <label class="schakel"><span>Geluidjes</span><input type="range" id="iGeluid" min="0" max="1" step="0.05" value="${instel.geluid ?? 0.8}"></label>
    <label class="schakel"><span>Muisgevoeligheid</span><input type="range" id="iGevoel" min="0.3" max="2.5" step="0.1" value="${instel.gevoel ?? 1}"></label>
    <label class="schakel"><span>Controller: rondkijken</span><input type="range" id="iPad" min="0.4" max="2.5" step="0.1" value="${instel.padGevoel ?? 1}"></label>
    <label class="schakel"><span>Tekstgrootte</span><input type="range" id="iTekst" min="0.8" max="1.5" step="0.05" value="${instel.tekst ?? 1}"></label>
    <label class="schakel"><span>Richthulp <small>trekt je schot naar een vijand vlak bij het kruisje. Helemaal links is uit</small></span><input type="range" id="iHulp" min="0" max="2" step="0.1" value="${instel.hulp ?? 1}"></label>
    <div class="schakel"><span>Spelstand <small>${window.__wolk ? window.__wolk() : ''}</small></span></div>
    <label class="schakel"><span>Controller trilt</span><input type="checkbox" id="iTril" ${instel.tril !== false ? 'checked' : ''}></label>
    <label class="schakel"><span>Betere spullen meteen aantrekken <small>wat je opraapt en beter is dan wat je draagt, gaat vanzelf aan</small></span><input type="checkbox" id="iAuto" ${instel.autoAan !== false ? 'checked' : ''}></label>
    <label class="schakel"><span>Omhoog en omlaag omdraaien</span><input type="checkbox" id="iOmY" ${instel.omY ? 'checked' : ''}></label>
    <label class="schakel"><span>Muis vastzetten in het spel <small>uit: rondkijken met de rechtermuisknop ingedrukt</small></span><input type="checkbox" id="iVast" ${instel.muisVast !== false ? 'checked' : ''}></label>
    ${Object.entries(ONDERDELEN)
      .map(
        ([id, o]) =>
          `<label class="schakel"><span>${o.naam} <small>${o.uitleg}. Het spel laadt even opnieuw</small></span><input type="checkbox" data-onderdeel="${id}" ${staatAan(id) ? 'checked' : ''}></label>`,
      )
      .join('')}
    <label class="schakel"><span>Server thuis <small id="iServerTekst">${serverTekst(heeftServer())}</small></span><input type="text" id="iUrl" placeholder="adres van de server" value="${instel.bottoUrl || ''}"></label>
    <div class="rij" style="margin-top:0.8rem;flex-wrap:nowrap"><button class="knop twee icoonknop" id="iVol" title="Volledig scherm" aria-label="Volledig scherm">${svg('vol')}</button>${terug ? '' : `<button class="knop twee" id="iOefen">${G.kerker === 'oefen' ? 'Uit de oefenkamer' : 'Oefenkamer'}</button><button class="knop twee" id="iStop">Stoppen</button>`}<button class="knop" id="iKlaar" data-eerst>${terug ? 'Terug' : 'Verder spelen'}</button></div>
  </div>
  <div data-paneel="c" class="verborgen"></div><div data-paneel="b" class="verborgen"></div>`;
  toon('instel', k, { vast: !!terug, geenTabs: !!terug });
  k.querySelectorAll('[data-tab]').forEach(
    b =>
      (b.onclick = () => {
        k.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('aan', x === b));
        k.querySelectorAll('[data-paneel]').forEach(p => p.classList.toggle('verborgen', p.dataset.paneel !== b.dataset.tab));
      }),
  );
  // knoppen zelf kiezen: kies een actie en druk daarna op de knop die je wilt. Zat die knop al ergens op, dan wisselen ze van plek
  const knopPaneel = soort => {
    const p = k.querySelector(`[data-paneel="${soort === 'pad' ? 'c' : 'b'}"]`),
      lijst = soort === 'pad' ? ACTIES : TOETS_ACTIES;
    p.innerHTML = `<p class="knopuitleg">${soort === 'pad' ? (pad.actief ? 'Controller gevonden. ' : 'Geen controller gevonden. Sluit er een aan en druk op een knop. ') + 'Kies een actie en druk daarna op de knop die je wilt. Voor een combinatie houd je de krachtenknop vast en druk je de tweede knop. Start annuleert. Lopen (linkerstick), kijken (rechterstick) en pauze (Start) staan vast.' : 'Kies een actie en druk daarna op de toets of muisknop die je wilt. Esc annuleert. De pijltjes lopen altijd mee en Esc is altijd pauze.'}</p>
      <div class="rij indeling">${
        soort === 'pad'
          ? Object.entries(PAD_INDELING)
              .map(([id, d]) => `<button class="knop twee" data-indeling="${id}">${d.naam}</button>`)
              .join('')
          : '<button class="knop twee" data-indeling="nieuw">Terug naar standaard</button>'
      }</div>
      <div class="bindlijst">${lijst.map(([id, naam]) => `<button class="bind" data-actie="${id}"><span>${naam}</span><kbd>${knopNaam(id, soort) || 'geen'}</kbd></button>`).join('')}</div>`;
    p.querySelectorAll('[data-indeling]').forEach(
      b =>
        (b.onclick = () => {
          zetIndeling(soort, b.dataset.indeling);
          sfx('klik');
          knopPaneel(soort);
          p.querySelector('[data-indeling]')?.focus();
        }),
    );
    p.querySelectorAll('.bind').forEach(
      b =>
        (b.onclick = () => {
          if (vangt()) return;
          b.classList.add('vangt');
          b.querySelector('kbd').textContent = 'druk…';
          sfx('klik');
          vangKnop(soort, b.dataset.actie, knop => {
            if (knop && !(soort === 'pad' && knop === 'b9')) {
              zetKnop(soort, b.dataset.actie, knop);
              sfx('ontgrendel', { vol: 0.5 });
            }
            const actie = b.dataset.actie;
            knopPaneel(soort);
            p.querySelector(`[data-actie="${actie}"]`)?.focus();
          });
        }),
    );
  };
  knopPaneel('pad');
  knopPaneel('toets');
  const pas = () => {
    instel.geluid = +k.querySelector('#iGeluid').value;
    instel.gevoel = +k.querySelector('#iGevoel').value;
    instel.padGevoel = +k.querySelector('#iPad').value;
    instel.omY = k.querySelector('#iOmY').checked;
    instel.hulp = +k.querySelector('#iHulp').value;
    instel.tekst = +k.querySelector('#iTekst').value;
    instel.tril = k.querySelector('#iTril').checked;
    instel.autoAan = k.querySelector('#iAuto').checked;
    instel.padOmY = instel.omY;
    instel.muisVast = k.querySelector('#iVast').checked;
    instel.bottoUrl = k.querySelector('#iUrl').value.trim();
    pasInstelToe();
    bewaarInstel();
  };
  k.querySelectorAll('input').forEach(i => (i.oninput = pas));
  // een onderdeel aan of uit: bewaren en meteen verder waar je was. Midden in een expeditie kan dat niet
  k.querySelectorAll('[data-onderdeel]').forEach(
    i =>
      (i.oninput = () => {
        if (S?.run) {
          i.checked = !i.checked;
          return stuur('melding', 'Dat kan pas als je thuis bent');
        }
        zetOnderdeel(i.dataset.onderdeel, i.checked);
        if (G.modus === 'spel') {
          bewaar();
          sessionStorage.setItem('schaduwkroon-verder', '1');
        }
        location.reload();
      }),
  );
  k.querySelector('#iUrl').onchange = () => {
    pas();
    zoekServer().then(ok => {
      const t = k.querySelector('#iServerTekst');
      if (t) t.textContent = serverTekst(ok);
    });
  };
  k.querySelector('#iVol').onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  };
  k.querySelector('#iKlaar').onclick = () => {
    stopVang();
    if (terug) terug();
    else sluit();
  };
  {
    const oe = k.querySelector('#iOefen');
    if (oe)
      oe.onclick = () => {
        sluit();
        stuur('oefen');
      };
  }
  const stop = k.querySelector('#iStop');
  if (stop)
    stop.onclick = () => {
      bewaar();
      location.reload();
    };
}
export function pasInstelToe() {
  document.documentElement.style.setProperty('--tekst', instel.tekst ?? 1);
  zetVolume({ geluid: instel.geluid ?? 0.8 });
  window.__gevoel = instel.gevoel ?? 1;
  window.__omY = !!instel.omY;
}

meldScherm('instel', () => instelScherm());
