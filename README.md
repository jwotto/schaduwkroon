# Bottopia

Heette eerst De Schaduwkroon (de repo en het adres heten nog zo). Bottopia is de plek waar Botto woont. Een avontuur van Jantje Willie en Botto. Een 3D fantasy-RPG van Studio Wotto, gemaakt met three.js, in de tekenstijl van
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
- **Botto** loopt mee als hulpje en schiet lichtflitsen. Genezen en een schild geven doet hij niet meer (dat wordt later een klasse die je voor hem kiest). Je kunt met hem praten (Enter).

## Besturing

Alle knoppen kun je zelf kiezen bij pauze, onder **Knoppen controller** en **Knoppen toetsenbord**. Kies een actie en
druk op de knop die je wilt; zat die knop al ergens op, dan wisselen de twee van plek. Dit is de standaardindeling.

| | Controller | Toetsenbord en muis |
|---|---|---|
| Lopen, kijken | linkerstick, rechterstick | W A S D, muis |
| Aanval | RT (boog: ingedrukt houden is spannen) | linkermuisknop |
| Tweede aanval (snel schot, zware klap, ijsstraal) | RB | muiswiel indrukken |
| Verdedigen, bij boog en staf ook richten | LT | rechtermuisknop |
| Springen | A | spatie |
| Ontwijken: opzij of achteruit is een zijsprong, vooruit een rol, in de lucht een sprint | X | shift |
| Bukken (tik tijdens rennen: glijden, in de lucht: grondstamp) | B | C |
| Krachten | LB vasthouden en dan A, B, X of Y. Ultieme kracht: LB en RT | Q R F V, ultieme kracht X |
| Geneesdrankje | pijltje omlaag | Z |
| Praten, pakken, gebruiken | Y | E |
| Vijand vastzetten | rechterstick indrukken | T |
| Kaart | View | M |
| Schermen | Start: pauze met tabbladen (LB en RB wisselen) | Tab tas, K vaardigheden, L quests, Esc pauze |
| Botto | zelf een knop geven bij Knoppen | Enter typen, B houding, G markeren |

**Bewegingen:** dubbele sprong, lange sprong (bukken en springen tijdens het rennen), randen met een lichte bies
vastpakken en erop klimmen, van muur naar muur springen (niet twee keer achter elkaar van dezelfde kant) en na een
grondstamp extra hoog springen. Kerkermuren kun je niet op.

**Verdedigen:** klappen van voren vang je op zolang de groene balk (verdediging) het houdt. Druk je precies op tijd,
dan geef je een tegenstoot: geen schade en de vijand is verdoofd.

**Oefenkamer:** via pauze. Alle bewegingen op een rij, met aan het eind een gevecht.

Met een controller helpt het spel een beetje met richten. Hoe sterk (of helemaal uit) stel je in bij pauze.

## Praten met Botto

Praten gaat met typen (Enter); praten met je stem zit er niet meer in. Botto antwoordt altijd met vaste zinnen en een
paar opdrachten (blijf, volg, markeer, dans, waar moet ik heen). Draait het spel via de eigen server van Studio Wotto, dan geeft een taalmodel de antwoorden: Botto speelt dan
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
| `js/invoer.js` | toetsenbord en muis, controller, aanraakscherm; de acties en welke knop erbij hoort (zelf in te stellen) |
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
drie klassen laten aanvallen en verdedigen, de oefenkamer doorlopen (`kerker('oefen')`: balk, rand, schacht, lange sprong,
grondstamp) en het scherm bekijken op laptopformaat. De game moet goed spelen met een controller op de pc en de iPad;
de telefoon en de aanraakknoppen worden niet meer nagekeken.

## Ombouw naar een rogue-lite (bezig)

De game wordt in zes stappen omgebouwd: een stad die je opbouwt, met expedities naar willekeurig opgebouwde kerkers vol
platformstukken. Stap 1 (bewegen, vechten, knoppen, moeilijker, oefenkamer) is klaar. Daarna: 2 de kerkerbouwer met
missies en neergaan, 3 de stad en je eigen poppetje, 4 vaardighedenbomen en Botto's klassen, 5 ambachten, huis en
uitrusting, 6 de andere werelden en bazen. De open wereld van nu verdwijnt in stap 2 en 3.
