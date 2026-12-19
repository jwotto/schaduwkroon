# De Schaduwkroon

Een avontuur van Jantje Willie en Botto. Een 3D fantasy-RPG van Studio Wotto, gemaakt met three.js, in de tekenstijl van
[Botto werkt zich omhoog](https://github.com/jwotto/banaan-klimt): platte getekende figuren met een inktrand in een
hoekige 3D-wereld.

De Schaduwkoning Morvath heeft de Zonnekroon in vijf scherven geslagen. Sindsdien is het koninkrijk Aldoria grauw en
trekken goblins, orks en ondoden rond. Jantje Willie en zijn robotmaat Botto vallen op een dag zomaar uit de lucht,
midden in het dorp Eikenrode. Ze hebben geen idee hoe deze wereld werkt, en zoeken het samen uit.

## Spelen

**▶ https://jwotto.github.io/schaduwkroon/** (in de browser, op laptop, tablet en telefoon)

Het spel bewaart zelf je voortgang (in de browser, per apparaat). Reken op ruim twee uur tot de eindbaas, langer als je
alles wilt vinden.

- **Vijf gebieden**, elk met een dorp, winkels, een baas en een scherf: de Groene Marken, het Schemerwoud, de
  Donderbergen, de Gloeiende Zanden en de Schaduwlanden. Een gebied krijgt zijn kleur terug als je de scherf hebt.
- **47 quests**: monsters verslaan, dingen zoeken, een runenpuzzel, een klimroute op tijd, een arena, raadsels van de
  Sfinx, klimmen naar een drakennest en over een luchtbrug.
- **Vier kerkers** met vallen, lava, hendels, schatkamers en een baas: de Spinnengrot, de Orkenmijn, de Tombe van Khepra
  en de Schaduwburcht.
- **Drie klassen**: boogschutter (boog spannen en zelf richten, kopschoten), zwaardvechter (hakken, blokken, stormen) en
  magiër (vuurballen, ijs, bliksem). Wisselen kan bij Meester Do.
- **Vaardighedenboom**: drie takken per klasse plus een tak voor Botto. Elk level een punt, Rollen der Wijsheid geven
  extra punten.
- **Uitrusting** in wit, groen, blauw, paars en oranje, met eigen krachten op de bijzondere stukken. Wat je draagt zie
  je aan Jantje.
- **Botto** loopt mee, schiet lichtflitsen, geneest en geeft een schild. Je kunt met hem praten (Enter).

## Besturing

| | Toetsenbord en muis | Controller | Aanraakscherm |
|---|---|---|---|
| Lopen | W A S D | linkerstick | links slepen |
| Kijken en richten | muis (klik in het spel pakt de muis, Esc laat hem los) | rechterstick | rechts slepen |
| Aanvallen | linkermuisknop (boog: ingedrukt houden is spannen) | RT | grote gele knop |
| Richten, blokken, ijsstraal | rechtermuisknop | LT | knop met het oog |
| Springen (twee keer kan) | spatie | A | groene knop |
| Koprol | shift | B | roze knop |
| Krachten | Q R F C, ultieme kracht X | LB, RB, Y, pijltje rechts, pijltje omhoog | rij knoppen |
| Geneesdrankje | Z | pijltje omlaag | rode knop |
| Praten, pakken, gebruiken | E | X | tik op de melding |
| Paard | H | linkerstick indrukken | |
| Botto | T vasthouden en praten (Chrome), Enter typen, B stand, V volgen of wachten, G markeren | View-knop vasthouden en praten, rechterstick indrukken: markeren, pijltje links: stand | praatknop bovenin |
| Schermen | Tab tas, K vaardigheden, L quests, M kaart, Esc pauze | Start: pauze met tabbladen (LB en RB wisselen), A kiezen, B terug | knoppen bovenin |

Met een controller of op een aanraakscherm helpt het spel een beetje met richten. Hoe sterk (of helemaal uit) stel je in
bij Instellingen, net als of Botto hardop terugpraat.

## Praten met Botto

Botto antwoordt altijd met vaste zinnen en een paar opdrachten (genees, schild, blijf, volg, markeer, dans, waar moet ik
heen). Draait het spel via de eigen server van Studio Wotto, dan geeft een taalmodel de antwoorden: Botto speelt dan
dat hij de wereld ook niet kent, terwijl hij op de achtergrond de spelgids (`botto/gids.md`) en de stand van het spel
heeft. Het adres van die server kun je invullen bij Instellingen. De server zelf staat niet in deze repo.

## Hoe het in elkaar zit

Geen bouwstap: `index.html` laadt de modules uit `js/` rechtstreeks (three.js 0.170 van jsdelivr).

| Bestand | Wat |
|---|---|
| `index.html`, `stijl.css` | de pagina en alle opmaak (huisstijl: crème kaarten, inktranden, harde schaduw) |
| `js/basis.js` | kleuren, rekenhulpjes, vaste toevalsgetallen, ruis en een berichtenbus (`op`, `stuur`) |
| `js/render.js` | renderer, het ene materiaal met inktrand, vlakschaduw in de vertexkleuren, stippelen in plaats van doorzichtig |
| `js/plekken.js` | de kaart als getallen: gebieden, plekken, wegen, vlaktes |
| `js/wereld.js` | hoogtekaart, land in stukken, bomen en rotsen, botsingen, platforms, kerkers uit een plattegrond van letters |
| `js/kaart.js` | dorpen, kampen, klimladders, schatkisten, de vier kerkers, dingen die je kunt gebruiken |
| `js/poppetjes.js` | mensen tekenen (Jantje Willie met zijn uitrusting, dorpelingen) en Botto |
| `js/monsters.js` | alle 40 vijanden als tekenfuncties |
| `js/data.js` | klassen, krachten, de vaardighedenboom, voorwerpen, vijanden en waar ze rondlopen |
| `js/staat.js` | de spelstand en bewaren in `localStorage` |
| `js/invoer.js` | toetsenbord en muis, controller, aanraakscherm |
| `js/spel.js` | de speler, de camera, richten, projectielen, gevaar op de grond, schade |
| `js/vijanden.js` | hoe vijanden denken en aanvallen, bazen met fases, buit |
| `js/botto.js` | Botto: meelopen, vechten, genezen, praten |
| `js/quests.js` | dorpelingen, alle quests, de quest-motor, puzzel, race en arena |
| `js/ui.js` | balken, kaartje, tas, vaardighedenboom, kaart, winkels, instellingen |
| `js/geluid.js` | alle geluidjes, gemaakt met synths (geen muziek, zet zelf iets op) |
| `js/main.js` | opstarten, de spellus, neergaan en opstaan |
| `botto/` | wie Botto in het spel is en de spelgids voor het taalmodel (`node tools/maak-gids.mjs` maakt de gids opnieuw) |
| `tools/` | voorbeeldpagina's (monsters, poppetjes, geluid) en testscripts |

- **Licht houden:** geen lampen of schaduwberekening. Het land wordt in stukken van 48 meter gebouwd als je in de buurt
  komt en lost in de verte in stippels op. De scherpte regelt zichzelf als een apparaat het niet bijhoudt.
- **Figuren** zijn platte plaatjes die naar de camera kijken. Jantje Willie en Botto worden elk beeld opnieuw getekend,
  vijanden één keer per stand (lopen, aanvallen, pijn, voor- en achterkant).
- **Vechten:** het kruisje bepaalt waar een pijl heen gaat. Vijanden waarschuwen op de grond (cirkel, lijn, kegel,
  ring) voordat ze raken.
- **Verstomd land:** elk gebied heeft een grijswaarde in de shader die naar nul schuift als de scherf terug is.

## Verversen bij een update

`versie.txt` krijgt bij elke commit een nieuw nummer (een `pre-commit`-haakje in `.git/hooks`, dat staat niet in de repo:
na een verse clone opnieuw aanmaken, zie de inhoud hieronder). De game kijkt elke 45 seconden naar dat bestand. Is het
veranderd, dan bewaart hij en laadt hij zichzelf opnieuw, zodra je niet in een gevecht, kerker of gesprek zit.

```sh
#!/bin/sh
date +%Y%m%d-%H%M%S > versie.txt
git add versie.txt
```

## Testen

`window.__spel` heeft haakjes: `naar(x, z)`, `plek('mosbrug')`, `level(n)`, `uitrusten(zeldzaamheid)`, `quest('q5')`
(quest afmaken), `totQuest(20)`, `kerker('tombe')`, `vijand('ork', 10)`, `sim(seconden)` (het spel snel vooruit zonder
tekenen) en `onsterfelijk()`.

- `tools/test/speel.py` start het spel in de testbrowser en voert stappen uit (klikken, JavaScript, schermafbeelding).
- `tools/test/bot.js` is een testbot die gevechten naspeelt (stilstaand, goed ontwijkend of half), om de moeilijkheid
  af te stellen.

Voor een wijziging klaar is: alle 47 quests achter elkaar laten afronden (`quest` in een lus), een kerker doorlopen, de
drie klassen een gevecht laten doen, en het scherm bekijken op laptopformaat. De game hoeft alleen op de pc te werken
(muis en toetsenbord of controller); telefoon en tablet worden niet meer nagekeken.
