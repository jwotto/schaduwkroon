# Bottopia, ontwerp

Dit is het levende ontwerpdocument van Bottopia. Het heeft drie delen. Deel 1 zegt wat de game moet zijn, daar houden
we ons aan. Deel 2 zegt wat er al is. Deel 3 zegt wat we gaan aanpassen, in welke volgorde, en wat Jan heeft besloten.
Wat gebouwd is krijgt een vinkje en een datum en schuift naar deel 2. De README beschrijft hoe de code in elkaar zit.

Laatst bijgewerkt op 21 december 2026. Stand: Jan heeft akkoord gegeven op alles, de bouw loopt.

Werkwijze. Voor elke wijziging eerst dit document lezen. Past een idee niet bij deel 1, dan bouwen we het niet of
passen we eerst deel 1 aan met Jan. Na elke stap dit document bijwerken.

# Deel 1. Wat Bottopia moet zijn

## In één zin

Een vrolijke rogue-lite waarin je met je eigen poppetje en Botto op expeditie gaat in kerkers die elke keer anders
zijn, en met wat je meeneemt de stad op de rug van schildpad Dobber weer opbouwt.

## De kern

- **De kerkers zijn de hoofdzaak.** Daar zit het plezier. De stad is de plek waar je uitrust, groeit en ziet wat je
  hebt bereikt.
- **Elke expeditie voelt anders.** Andere kamers, een ander thema, andere monsters, een ander doel.
- **Het is niet te makkelijk.** Je kunt neergaan en dat kost je de helft van wat je vond. Het gevaar loopt zonder
  einde op.
- **Je voelt dat je sterker wordt.** Gewone missies blijven op hun eigen level, belangrijke missies groeien mee.
- **Wat je leert maakt de kerkers lastiger.** Nieuwe bewegingen geven bredere gaten en hogere treden.
- **Er komt steeds iets nieuws vrij.** Nooit meer dan twee expedities zonder iets nieuws, en goud en grondstoffen
  stapelen zich niet op.
- **Meer is niet altijd leuker.** Liever iets bestaands toffer maken dan er iets naast zetten. Niets weghalen.

## Het verhaal en de sfeer

- Echte middeleeuwse fantasy (orks, goblins, trollen, een draak), vrolijk en met een knipoog.
- Bottopia ligt op de rug van de reuzenschildpad Dobber. Buurman Morvath brak vijf platen uit zijn schild. Elke plaat
  die terugkomt laat het eiland groeien.
- Botto is een robot-priester met zijn eigen gezicht. Hij is zijn geheugen kwijt en zoekt het samen met jou uit.
- De stad heeft geen hek, wel een plein met lantaarns en slingers, huizen in een kring en een weitje met
  boerderijdieren.

## Hoe het eruitziet en klinkt

- Platte getekende figuren met een inktrand in een hoekige 3D-wereld, scherp getekend, geen zichtbare pixels.
- Dorpelingen zijn even groot als de speler, monsters anderhalf keer zo groot.
- Buit, hartjes, kristallen en portalen zijn platte plaatjes.
- Menu's en het missiebord in de Wotto-kleuren. In de kerkers en de wereld mogen andere kleuren, als ze erbij passen.
- Geen muziek. Wel bij alles een passend geluidje in Super Nintendo-stijl, ook voor elke dorpeling en elk monster.

## Hoe het speelt

- Gemaakt voor een controller op de pc en de iPad. Toetsenbord en muis werken ook. Telefoon en aanraakknoppen tellen
  niet mee.
- Je richt zelf, in de derde persoon.
- Je kunt niet overal op klimmen. Kerkermuren kun je niet op.
- Deuren klemmen je nooit. Niets staat ooit in een blok of platform.
- Monsters mikken vooruit, zodat rondjes rennen niet veilig is.
- Elke platformkamer is altijd te halen met de bewegingen die je hebt.

## Schermen

- Weinig uitlegtekst. Geen alinea's onder titels, uitleg alleen als klein vak bij aanwijzen.
- Kopen sluit een scherm nooit, en je blijft op dezelfde knop staan.
- Met de controller blijft altijd alles zichtbaar.
- Balken tonen alleen wat je al hebt.

## Hoe we bouwen

- Eerst een plan, bouwen pas na akkoord van Jan.
- Na elke stap is het spel te spelen via de tegel onder Apps. Jan speelt mee terwijl er gebouwd wordt.
- De code blijft clean, modulair en goed georganiseerd.
- Na elke wijziging draaien de testreeks, de voortgangstest, de klimbot en de vechtbot.
- Voortgang wordt bewaard, op meerdere apparaten en in meerdere standen.

# Deel 2. Wat er al is

| Onderdeel | Wat er staat |
|---|---|
| Je poppetje | Naam, huid, twaalf kapsels, gezicht, kleren en bouw zelf kiezen |
| Expedities | Missiebord met drie missies en een kerker van de dag met records |
| Werelden | Vijf (Groene Marken, Schemerwoud, Donderbergen, Gloeiende Zanden, Schaduwlanden), elk met drie thema's en een baas |
| Kamers | Elf soorten. Start, gevecht, eilanden, klimkamer, schacht, tunnel, knipperende platforms, toren met lava, rustplek, schatkamer, eindkamer |
| Doelen | Vijf. Baas, bewoner bevrijden, kristallen zoeken, grote schoonmaak, zegels breken |
| In de kerker | Kaartje, golven, cijfer per gevechtskamer, stijlmeter, hartjes, kampioenen, potten, ontplofvaten, zeventien zegens, vijf eigenaardigheden op hoger gevaar |
| Monsters | Veertig, elk met eigen tekening en stem. Ze mikken vooruit, snijden af en omsingelen vanaf gevaar 2. Bazen met fases |
| Bewegingen | Dubbele sprong, muursprong, luchtsprint, grondstamp, lange sprong, glijden, randen vastpakken |
| Vechten | Avonturier tot level 10, daarna boogschutter, zwaardvechter of magiër. Krachten, verdedigen met tegenstoot, tweede klasse vanaf level 25. Geen hoogste level |
| Botto | Eigen level, skilltree met drie takken (tank, healer, schade), gedrag, wens per expeditie, geheugenkaarten, logboek, praten via de eigen server |
| De stad | Twaalf gebouwen met vijf niveaus, eenentwintig bewoners om te bevrijden, een eiland dat groeit per schildplaat, vlotten voor boerderij en vissen |
| Ambachten | Boeren, mijnen, vissen, koken en smeden, elk met een niveau en mijlpalen |
| Uitrusting | Sets per wereld met eigen uiterlijk, vervloekte stukken, mantels en amuletten, runen, versterken en verven, kleedkamer |
| Je huis | Meubels met een kleine bonus, trofeeën van bazen |
| Vaardigheden | Een boom van boven naar beneden voor jou en een voor Botto |
| Techniek | Spelstanden in de browser en op de eigen server, zelf verversen bij een nieuwe versie, knoppen zelf in te stellen, testreeks met bots |

# Deel 3. Wat we gaan aanpassen

### Vaste regel: niets verschijnt in iets anders (Jan, 21 december 2026)

Jan speelde een missie waarin een kristal op een muur lag en een monster in een pilaar verscheen. Dat mag nooit.

- Niets verschijnt in een muur, zuil, blok of ander ding. Geen monsters, geen kristallen, geen potten, geen buit.
- Alles wat je moet of kunt pakken ligt op een plek waar je bij kunt. Een kristal ligt nooit boven een afgrond.
- De bouwer kijkt dit zelf na, niet de kamer. Als een kamer klaar is loopt `zetVrij` (in `js/expeditie/vrijleggen.js`) alles
  na wat erin ligt en verhuist wat vastzit naar de dichtstbijzijnde vrije plek op dezelfde hoogte. Elk monster dat
  in een kerker verschijnt (ook golven, opgeroepen hulpjes en opstaande skeletten) gaat door `vrijePlek` in
  `js/wereld/botsing.js`.
- Nieuwe dingen die in een kamer komen te liggen moeten door dezelfde controle. Geen eigen plekkeuze zonder.
- De test bouwt kerkers in alle werelden en telt wat er vastzit. Dat getal moet nul zijn.

## Vaste regels van Jan (21 december 2026, tweede ronde)

- **Alles in de wereld is plat getekend.** Kisten, kruiken, vaten, kampvuur, altaar, hendels, de huizen en gebouwen in de stad en de dorpsmeubels zijn 2D-plaatjes in inktstijl, net als de poppetjes en monsters. Vloeren, muren, platforms, hekken en bomen blijven blokken.
- **Je eigen menu's zijn schermvullend** (pauze, tas, krachten, Botto, kaart). Wat je bij iemand of iets in de wereld opent (winkel, markt, smederij, missiebord, een gesprek) blijft een kaart en hoeft niet schermvullend.
- **De ruimte wordt gebruikt.** Een schermvullend menu is opnieuw ingedeeld (kolommen, grote vakken), geen smalle kolom in het midden.
- **Goud staat altijd in beeld**, linksboven onder je balken. In de stad staan daar ook je grondstoffen.
- **In een menu hoef je nooit te scrollen.** Past iets niet, dan wordt het bladeren (LT en RT of de pijlen). Enige uitzondering is de vaardighedenboom; die schuif je met de rechterstick of door te slepen met de muis.
- **Menu's zijn kort.** Weinig tekst, dingen dicht bij elkaar, makkelijk met controller en op de iPad.

### Gebouwd in de tweede ronde (21 december 2026)

- Kisten, kruiken, vaten, kampvuur, altaar, gokkist, koopman, hendel, zegel, kooi en krat zijn platte plaatjes.
- De stad: huizen, de twaalf gebouwen (met een eigen teken en groei per niveau), kramen, put, lantaarns, bloemperken, banken, tonnen, hooi, trog en wegwijzers zijn plat getekend.
- Themadingen in kerkers: paddenstoelen, palmen, sporenbollen, kristallen, ijspegels, bottenstapels, mijnkarren, rolvaten en sneeuwballen zijn plat. De vlekken op de vloer blijven schijven.
- Menu's: je eigen menu's zijn schermvullend, de tas is opnieuw ingedeeld met grote vakken, instellingen staan in twee kolommen. Kaarten bij mensen passen altijd op het scherm. Lange lijsten bladeren met LT en RT of de pijlen. De vaardighedenboom schuif je met de rechterstick of door te slepen.
- Goud staat linksboven in beeld, in de stad met je grondstoffen.

- Vleermuizen slapen aan het plafond en laten los als je dichtbij komt of er een raakt.

- Bomen, struiken, bloemen en rotsen zijn plat getekend. Hekken, de welkomstboog en de vlaggetjes blijven blokken (het zijn lijnen).
- Splitsing: één op de drie missies heeft in plaats van de schatkamer een kamer met twee deuren (schat, bron of heiligdom). Je kiest er één, de andere gaat op slot.
- Nieuwe missie Bewaak Botto: Botto kraakt een kluis in de laatste kamer, jij houdt de monsters weg. Ligt hij neer, dan staat de klok stil.

- Drie nieuwe platformkamers. Afdaling: je komt bovenin binnen en springt van tree naar tree omlaag, met stekels of lava beneden. Rit: twee platforms varen naast elkaar over de afgrond, met balken waar je overheen springt of omheen stapt. Draaiende toren: een wenteltrap van losse treden die om een zuil draait.
- Let op bij het afstellen: de test "eerste expeditie" wisselt per ronde (2 van 5, 4 van 5, geslaagd). De testspeler gaat steeds neer in de laatste kamer op gevaar 1. Dat is toeval in het gevecht, maar de marge is klein.

- Het Botto-scherm is opnieuw ingedeeld: links zijn portret met level, band en de knop naar zijn onderdelen, rechts de vragen en zijn gedrag.

Daarna afgemaakt (21 december 2026, derde ronde). De lijst van de tweede ronde is hiermee leeg.

- **Tunnel en klimkamer opgefrist.** In de tunnel stampt een pers (15% schade per stamp), in de klimkamer schuift de tweede tree heen en weer.
- **Missie Grijp en ren.** In de laatste kamer staat een gouden beeld. Pak je het, dan stijgt de lava en klim je over vier treden naar het portaal.
- **Missie De zware sleutel.** Je sjouwt een sleutel naar het slot. Met de sleutel in je handen kun je niet slaan, wel gooien (verdooft wie je raakt). Valt hij in de afgrond, dan ligt hij weer op zijn plek.
- **Maatje.** In sommige gevechtskamers staat een kooi met een monster. Laat je het vrij, dan vecht het de rest van de expeditie met je mee (mintgroen, `js/maatje.js`). Hooguit één per expeditie.
- **Vaardigheden die iets doen.** Acht procent-vaardigheden vervangen. Arendsoog, Zwakke plek en Vonkenregen: elke zesde treffer is zeker kritiek, per rang één eerder. Vaste hand: een vol schot verdooft. Scherp staal: klappen bouwen op tot vijf keer. Opgekropte woede: Woede van klappen die je krijgt. Heter vuur: elke zesde vuurbal is een reuzenvuurbal. Diepe bron: Mana terug per verslagen vijand.
- **Decor per thema.** Elk van de twintig thema's heeft eigen platte plaatjes langs de muren (fakkels, webben, ijspegels, banieren, cactussen, schedels, riet, wortels). Het decor doet niets en heeft eigen toeval, zodat de kerker zelf niet verschuift.
- **Minder tekst.** De uitleg van alle gebouwen is één korte zin, net als het altaar en de runen in de smederij.
- **Plaatjes voor de camera.** Een stadsplaatje dat pal voor de camera staat (de lantaarn bij de beginplek) verdwijnt even.

### Alle tests gedraaid en de verbeterlijst die daaruit kwam (21 december 2026)

Gedraaid: de testreeks (53 tests), de voortgangstest over tachtig expedities, zestig kerkers met alle negen doelen nalopen (niets in een muur, niets blijft achter), de klim van Grijp en ren, de vechtproef, acht eerste expedities en alle menu's op 1280 bij 720 en 1024 bij 768.

Wat eruit kwam en wat eraan gedaan is:

- **Grijp en ren deed pijn voordat je kon klimmen.** De lava stond na één tel al boven de vloer, terwijl de eerste tree twee tellen lopen is. Nu rommelt de grond eerst tweeënhalve tel. De proefspeler klimt in ruim zes tellen naar boven zonder de lava te raken.
- **Gevaar 3 was te steil.** De proefspeler ging met elke klasse ongeveer de helft van de keren neer. Het extra monster in latere kamers komt nu pas vanaf gevaar 4 en een elite is op gevaar 3 zeldzamer. Daarna tien van de twaalf gehaald.
- **De eerste drie expedities** eindigen nog een stap lichter. De proefspeler haalt er zes van de acht.
- **Botto's wens stond drie keer in beeld** (ballon, chatregel en bij het doel). De chatregel is weg.
- **Het bottenkruis** op platforms in de Beenderkelder was wit op wit en is nu donker.
- Geen fout, wel uitgezocht. Schutters stonden volgens de eerste meting in een muur, maar ze stonden er alleen dicht tegenaan in achthoekige kamers. De ringen die na een expeditie achterbleven verdwijnen vanzelf binnen drie tellen. De menutest meldt een fout bij de expeditie-uitslag omdat hij dat scherm opent zonder expeditie.

- **22 dec 2026, niets flikkert of steekt meer door elkaar.** Jan zag platforms door elkaar heen glitchen en voorwerpen met dubbele buitenkanten. Versiering ligt nu in lagen, zuilen zijn opnieuw opgebouwd, bewegende eilanden rekenen hun ruimte uit, de rit, de draaiende toren, de schakelbrug, de vallende brug, het terras en de afdaling stoppen precies bij de rand, het rotsblok kantelt om zijn midden en de schildplaten van Dobber sluiten op elkaar aan. Regels en controle staan in de README.
- **Portretten.** Bij een gesprek staat elk gezicht in het midden, met de hoed er helemaal op. Alleen Mees piept met opzet net over de rand.

Wat nog kan, maar niet meer op de lijst van Jan staat: de themadingen ook in platformkamers leggen, en de vaardigheden voor lopen en leven (nog steeds procenten) een eigen trekje geven.

## Wat Jan zei (21 december 2026)

- Het is al echt leuk, maar het kan een stuk leuker.
- De kerkers mogen meer verschillende thema's hebben.
- Alles voelt hokkerig.
- Monsters mogen meer met de omgeving doen.
- De platformstukken voelen erg hetzelfde.

Eerdere afspraken die blijven gelden. De kerkers zijn de hoofdzaak. Meer is niet altijd leuker. Niets weghalen.
Bestaande onderdelen hergebruiken en toffer maken. Kerkers groeien mee met wat de speler heeft geleerd. Deuren klemmen
nooit. Elk nieuw ding krijgt een eigen geluid. Controller op pc en iPad.

## Wat ik zag toen ik de hele game naliep

Ik heb de kerkerbouwer, het monstergedrag en de wereldcode gelezen en van elke soort kamer in vijf werelden een
schermafbeelding gemaakt.

### Waarom het hokkerig voelt

1. **Elke kamer is een rechthoekige doos.** Vier rechte muren, een dambordvloer, een deur in het midden van de
   linkerwand en een in de rechterwand. Dat geldt voor alle elf soorten kamers.
2. **De kerker is één rechte lijn naar het oosten.** Kamer, deur, kamer, deur. Geen bocht, geen splitsing, geen gang,
   geen keuze.
3. **Het ritme ligt vast.** Platformkamer en gevechtskamer wisselen strikt om en om, met de rustplek op 55 procent en
   de schat ergens ertussen. Na drie expedities voel je het patroon.
4. **Alles staat op een raster van vier meter.** Zuilen, verhogingen en gaten zijn hele tegels. Niets is rond, schuin
   of scheef.
5. **Gevechtskamers zijn plat.** Soms een balkon voor twee schutters, verder één vlakke vloer.

### Waarom thema's op elkaar lijken

Er zijn vijftien thema's (drie per wereld), maar een thema is nu alleen een kleurenset en een lijstje monsters. De
Spinnengrot heeft geen webben, de IJsgrot is niet glad, de Orkenmijn heeft geen rails, de Tombe heeft geen vallen. Op
de foto's zie je bij elke wereld dezelfde kamer in een andere kleur.

### Waarom monsters los van de kamer staan

- Stekels, zaagbladen en lava raken alleen de speler. Een monster loopt er gewoon doorheen.
- Rode vaten ontploffen alleen als de speler ze aanraakt of beschiet. Monsters doen er niets mee.
- Monsters lopen nooit een afgrond in en je kunt ze er ook niet in slaan.
- Ze springen niet, klimmen niet, zoeken geen dekking en gebruiken geen zuil, balkon of pot.
- Wat ze wel goed doen (sinds gevaar 2). Vooruit mikken, afsnijden en omsingelen. Dat blijft.

### Waarom platformstukken hetzelfde voelen

- Er zijn zeven soorten, maar eilanden en knipperende platforms zijn bijna dezelfde kamer. Vierkante blokken van drie
  bij drie boven een gat, in een rechte lijn naar de overkant.
- Alle platforms zijn vierkant en ongeveer even groot.
- Er zijn maar vier bewegende dingen. Een schuivend platform, een knipperend platform, een zaagblad en stijgende lava.
- Je doet in elke kamer hetzelfde. Springen van blok naar blok. Glijden, de muursprong en de grondstamp komen bijna
  alleen in de tunnel en de schacht voor.
- Botto doet in platformkamers niets.

### Wat me verder opviel

- **Het scherm staat vol in de kerker.** Botto's tekstballon, zijn chatregels, zijn wens en een banier staan tegelijk
  in beeld, en dezelfde zin van Botto staat er soms drie keer.
- **Elke missie eindigt hetzelfde.** Vijf doelen, maar alle vijf komen neer op alles verslaan in de laatste vierkante
  kamer.
- **Zegens zijn vooral procenten.** Zeventien stuks, waarvan de helft een getal verhoogt. De leuke (brand, statisch,
  kaatsbal) hebben niets met de kamer te maken.
- **Onderweg gebeurt niets onverwachts** behalve de schatgoblin en een kampioen.
- **Bazen vechten in dezelfde arena** met vier lavahoeken, wie de baas ook is.

## Het plan

Zeven stappen. Na elke stap is het spel gewoon speelbaar via de tegel onder Apps en draaien alle testen. De volgorde
is gekozen op wat het snelst het meeste verschil maakt.

### Stap 1. De kamer doet mee met het gevecht (gebouwd 21 dec 2026)

Klein om te bouwen, groot om te voelen. Geen nieuwe kamers nodig.

- [x] **Gevaren raken iedereen.** Stekels, zaagbladen en lava doen ook monsters pijn. Lokken wordt een tactiek.
- [x] **Wegslaan.** Een zware klap, grondstamp of tegenstoot duwt monsters echt weg. Tegen een muur geeft extra
  schade, tegen een ander monster vallen ze allebei om, in een afgrond of in de lava zijn ze weg (bazen en elites
  klimmen terug met schade).
- [x] **Monsters kunnen vallen.** Wie op een knipperend platform staat dat verdwijnt, valt.
- [x] **Oppakken en gooien.** Een pot of vat pak je op met de pak-knop en gooi je met de aanvalsknop. Een vat rolt
  door als het de grond raakt.
- [x] **Monsters gebruiken de vaten ook.** Goblins en bandieten rollen een vat jouw kant op of gooien een pot.
- [x] **Breekbaar decor.** Zuilen en kratten gaan kapot na genoeg klappen. Een omvallende zuil doet schade aan wie
  eronder staat.

### Stap 1b. Monsters die je wel raken (wens van Jan, 21 dec 2026)

Jan draait rondjes om de monsters en wordt dan nooit geraakt.

- [x] Een klap draait met je mee tot vlak voor hij valt, op elk gevaar. Op het laatste moment wegrollen, opzij stappen
  of verdedigen werkt nog wel, rondjes rennen niet.
- [x] Monsters mikken op waar je naartoe loopt.
- [x] Een uitval. Het monster stapt bij de klap naar voren, zodat achteruit lopen niet genoeg is.
- [x] Beter de weg vinden. Een routekaart rond de speler (`js/route.js`) wijst elk monster de kortste weg om zuilen,
  muren, gaten en lava heen, ook door een deur en een bocht.
- [x] Aanvallen gaan niet door muren en zuilen. Sta je in dekking, dan mist de klap, de straal of de schokgolf en zie
  je "dekking". Een monster zonder vrij zicht begint niet aan een aanval maar loopt eerst naar een plek waar het je
  ziet. Bommen en gravende monsters komen wel over of onder een muur.

### Stap 1c. Echt slimme monsters en een eindbaas die als eindbaas voelt (wens van Jan, 21 dec 2026)

- [x] **Ontwijken.** Vlugge monsters springen opzij of achteruit als je uithaalt of als er een pijl aankomt. Hoe
  gevaarlijker de missie, hoe vaker. Zware monsters ontwijken niet.
- [x] **Springen.** Wolven, spinnen, goblins en andere lichte monsters springen over een gat of op een platform als
  lopen niet kan, en bespringen je van een afstand.
- [x] **De eindbaas.** Een opkomst, aanvallen die op elkaar volgen (combo's), een rondomslag als je achter hem blijft
  staan, een sprong naar je toe als je wegrent, een gebrul met schokgolf bij elke nieuwe fase en een wanhoopsaanval
  in de laatste fase waarbij de zuilen je dekking zijn.

### Stap 2. Weg met de hokjes

De grootste ombouw. Dit pakt de klacht hokkerig rechtstreeks aan.

- [x] **Kamervormen.** Ronde en achthoekige zalen, L-vormen, een kruis, twee zalen met een nauwe doorgang, een zaal
  met een verhoogd middendeel en trappen, een zaal met een kuil. Afgeschuinde hoeken in plaats van haakse.
- [x] **De route krijgt bochten.** Kamers sluiten ook naar het noorden en zuiden aan, zodat de kerker kronkelt.
- [x] **Gangen, trappen en bruggen tussen kamers.** Niet meer deur aan deur.
- [x] **Hoogte in gevechtskamers.** Trappen, hellingen, balkons waar je zelf op kunt, een verdiept middenstuk.
- [x] **Open kamers.** (plateau en eilandjes, vanaf gevaar 2) Kamers zonder muren waar de rand een afgrond is, met uitzicht op de rest van de kerker.
- [x] **Splitsingen.** Af en toe twee deuren met een bordje. Kort en gevaarlijk, of lang met een schat. Gebouwd als kamer met twee deuren (schat, bron of zegen).
- [x] **Geheime zijkamers** achter een muur met een barst. Gebouwd als een gang met een gebarsten muur (`geheim`):
  sla of schiet erop en er ligt een nis met een kist achter.
- [x] **Vloeren per thema** in plaats van overal een dambord (planken, keien, zand, ijs, tegels met een patroon).
- [x] **Vrijer ritme.** Niet meer strikt om en om. Elke kerker krijgt een opbouw met een rustig begin, een piek, een
  rustplek en een finale.

Hiervoor moet de code op een paar plekken anders. De kamer waar je in staat wordt nu alleen op de x-as bepaald, het
kaartje tekent rechthoeken en de bots lopen naar het oosten. Dat neem ik in deze stap mee.

### Stap 3. Thema's die je voelt

Elk thema krijgt eigen decor, een eigen vloer en één eigen mechaniek die het vechten en het platformen verandert. De
mechaniek raakt altijd ook de monsters. Wereld voor wereld, te beginnen bij de Groene Marken.

| Wereld | Thema | Eigen mechaniek |
|---|---|---|
| Groene Marken | Mosgroeve | Stuiterpaddenstoelen en hoog gras waar kleine monsters zich in verstoppen |
| | Rovershol | Struikeldraad, valluiken en een alarmbel. Luidt een goblin de bel, dan komt er versterking |
| | Oude Kelder | Donker. Je ziet alleen rond fakkels, die jij aansteekt en die imps en vleermuizen doven. Rollende wijnvaten |
| Schemerwoud | Spinnengrot | Webben vertragen jou en niet de spinnen. Eierzakken komen uit als je ze laat liggen. Vuur brandt webben weg |
| | Zwammenkelder | Sporenwolken die je laat ploffen op vijanden, stuiterzwammen als platform |
| | Wortelgangen | Wortels schieten uit de grond en versperren een doorgang, slingerende wortels zijn bewegende bruggen |
| Donderbergen | Orkenmijn | Mijnkarren op rails rijden door de kamer en raken iedereen. Je kunt erop meerijden. Dynamiet met een lont |
| | IJsgrot | Gladde vloer, ijspegels die je losschiet boven een monster, ijs dat breekt nadat je erop stond |
| | Dwergenhal | Stamphamers, tandwielen en lopende banden |
| Gloeiende Zanden | Tombe | Drukplaten met pijlen uit de muur, een rollende steen, schuivende muren |
| | Verzonken Tempel | Water dat stijgt en zakt met een hendel. Het peil bepaalt welke route open is |
| | Glasgrot | Kristallen kaatsen schoten terug (ook de jouwe), een glazen vloer breekt onder een grondstamp |
| Schaduwlanden | Schaduwburcht | Lichtkringen. Buiten het licht zijn schimmen sterker. Kroonluchters schiet je naar beneden |
| | Beenderkelder | Bottenstapels waaruit skeletten blijven opstaan tot je de stapel breekt |
| | Niemandsland | Vuurgeisers op een vast ritme en inslagen met een schaduw vooraf |

Elementen grijpen in elkaar. Vuur steekt webben, gras en vaten aan. IJs maakt water tot een vloer. Bliksem springt
door water. Je zegens Lucifer, Gifbeker en Statisch krijgen zo een tweede nut.

Voorstel voor nieuwe thema's (pas na de vijftien bestaande, en alleen als Jan het wil). Eén buitenthema per wereld,
omdat buiten het hokjesgevoel het sterkst breekt. Boomtoppen, Moeras, Bergpas, Oase, Zwevende Ruïnes.

**Eerste ronde gebouwd (21 dec 2026).** Elk thema heeft nu één of twee eigen dingen op de vloer van gevechtskamers en
gangen (`js/inhoud/vloerdingen.js`) en een eigen vloerpatroon. Alles raakt ook de monsters.

| Thema | Wat er nu ligt | Vloer |
|---|---|---|
| Mosgroeve | Stuiterpaddenstoelen | keien |
| Rovershol | Struikeldraad met pijlen, rollende wijnvaten | planken |
| Oude Kelder | Rollende wijnvaten, drukplaten | grote ruiten |
| Spinnengrot | Webben die jou vertragen en de spinnen niet. Wegslaan kan | keien |
| Zwammenkelder | Sporenzwammen die een gifwolk geven als je ze raakt, stuiterzwammen | effen |
| Wortelgangen | Wortels die vastgrijpen op een ritme, modder | banen |
| Orkenmijn | Mijnkarren die heen en weer rijden, stoomgeisers | planken |
| IJsgrot | Gladde vloer, ijspegels die uiteenspatten tussen de monsters | effen |
| Dwergenhal | Stamphamers op een ritme | kruistegels |
| Tombe | Drukplaten met pijlen | grote ruiten |
| Verzonken Tempel | Ondiep water dat iedereen vertraagt | kruistegels |
| Glasgrot | Kristallen die uiteenspatten als je ze raakt | effen |
| Schaduwburcht | Schaduwvuur op een ritme | kruistegels |
| Beenderkelder | Bottenstapels waar skeletten uit blijven opstaan tot je de stapel breekt | keien |
| Niemandsland | Vuurgeisers | effen |
| **Boomtoppen** (nieuw, buiten) | Stuiterpaddenstoelen, windvlagen die je optillen | planken |
| **Moeras** (nieuw, buiten) | Modder, sporenzwammen | keien |
| **Bergpas** (nieuw, buiten) | Rollende sneeuwballen, windvlagen, gladde vloer | effen |
| **Oase** (nieuw, buiten) | Water, stuiterpalmen | effen |
| **Zwevende Ruïnes** (nieuw, buiten) | Kristallen, schaduwvuur, windvlagen | grote ruiten |

Een buitenthema heeft lage muren en een lichte lucht, je kijkt over de rand de rest van de kerker in.

Nog open voor een tweede ronde. Decor per thema (nu staan er alleen de mechanieken), de dingen in de inktstijl van de
rest van het spel tekenen, het donker van de Oude Kelder, het waterpeil van de Tempel, de alarmbel van het Rovershol,
elementen die in elkaar grijpen (vuur steekt webben aan) en de mechanieken ook in platformkamers.

### Stap 4. Platformstukken die van elkaar verschillen

- [x] **Nieuwe bouwstenen.** Vallende platforms, draaiende balken, slingerhamers, een springplank, wind die je sprong
  verlengt, glijbanen, een kabelbaan, wipplanken, een kanon dat je wegschiet, schakelaars die een brug uitschuiven.
- [x] **Vormen.** Rond, lang en smal, schuin, groot en klein door elkaar. Een route met bochten en hoogte.
- [x] **Nieuwe kamers.** Elke kamer vraagt iets anders van je.
  - Achtervolging. Een rollende steen of een vloedgolf zit achter je aan. **Gebouwd** als de rollende steen (`rolsteen`), met nissen om in te duiken.
  - Afdaling. Naar beneden in plaats van omhoog, met de grondstamp door zwakke vloeren.
  - Rit. Op een mijnkar of vlot, bukken en springen op het goede moment.
  - Schakelkamer. Botto houdt een schakelaar vast terwijl jij oversteekt, of andersom. **Gebouwd** (`schakel`). Vraag het
    bij het bordje, Botto gaat op de plaat staan en de brug schuift uit. Ligt Botto plat, dan ga je zelf op de plaat
    staan en ren je (de brug blijft dan vier tellen liggen).
  - Draaiende toren. De trap draait, de uitgang ook.
  - Brekende brug. Rennen en glijden, niet stilstaan. **Gebouwd** als de vallende brug (`valbrug`).
- [x] **De bestaande zeven opfrissen.** Gedaan (21 dec 2026): eilanden zijn nu groot en klein, breed en smal door
  elkaar, de knipperkamer heeft twee banen waar je tussen zigzagt. Tunnel en klimkamer staan nog open. Oorspronkelijk. Eilanden en knipper krijgen elk een eigen vorm en route zodat ze niet meer op
  elkaar lijken. De tunnel krijgt bochten. De klimkamer krijgt meer dan één route omhoog.
- [x] **Per thema eigen platforms.** Boomstammen, ijsschotsen, mijnkarren, zuilen, kettingen. Gebouwd (21 dec 2026): de bovenkant van elk platform past bij het thema (boomstam, ijsschots, mijnspoor, tegel, botten, stippen, zandribbels). De botsvorm blijft een rechthoek, dus je staat nooit op lucht.
- [x] **Een cijfer voor platformkamers.** S als je niet valt en niet geraakt wordt, net als bij gevechten.
- [x] **Gemengde kamers.** Vechten op eilanden is **gebouwd** (kamervorm `eilandjes`, vanaf gevaar 2). Een gevecht
  terwijl de lava stijgt staat nog open.

Elke nieuwe kamer en bouwsteen gaat door de klimbot, zodat hij altijd te halen is met wat de speler kan.

### Stap 5. Monsters met een eigen trekje in de kamer

Elk soort monster krijgt één ding dat het met de omgeving doet. Geen nieuwe monsters, wel nieuw gedrag.

| Monster | Trekje |
|---|---|
| Goblins, bandieten | Gooien potten, rollen vaten, luiden de bel, trekken een hendel |
| Schutters en magiërs | Zoeken een balkon of dekking achter een zuil, en verhuizen als je dichtbij komt |
| Spinnen | Lopen over muren, zakken aan een draad van het plafond, spannen een web tussen twee zuilen |
| Ratten | Komen uit gaten in de muur en vluchten daar weer in als ze bijna dood zijn |
| Slijm | Splitst in tweeën, dooft vuur, laat een glad spoor achter |
| Wolven, everzwijn | Springen over gaten en op verhogingen. Het zwijn rent door en knalt tegen de muur als je opzij stapt |
| Trol, golem, ork | Breken zuilen, tillen een rotsblok of een kleiner monster op en gooien het |
| Vleermuizen, harpijen | Hangen aan het plafond tot je onder ze door loopt, pakken je op en laten je vallen |
| Skeletten, mummie | Staan op uit een bottenstapel of sarcofaag |
| Imps, schimmen | Doven fakkels, gaan door muren |

Gebouwd (21 dec 2026): ratten, goblinschutters en imps slaan op de vlucht als ze bijna dood zijn en komen terug.
Skeletten, mummies en doodsridders staan één keer weer op, vaker op hoger gevaar. Slijm splitst al, het zwijn knalt
al tegen de muur, zware monsters breken zuilen met hun klap. De rest van de tabel staat nog open.

Daarbij voor allemaal. Monsters volgen je de platformkamer in als ze kunnen springen, en ontwijken een val die ze
zien aankomen op hoger gevaar (op gevaar 1 lopen ze er dom in).

### Stap 6. Meer afwisseling in een expeditie

- [x] **Nieuwe doelen** die anders eindigen dan alles verslaan. Gebouwd (21 dec 2026): **Houd stand**. Je roept een
  lift en overleeft de golven tot hij er is (34 tot 54 tellen). De testspeler haalt het 5 van de 5 keer. De rest van
  de lijst staat open.
  - Ontsnap. Na het doel stort de kerker in en ren je terug.
  - Draag de sleutel. Wie draagt kan niet vechten, Botto of jij.
  - Bewaak Botto terwijl hij iets repareert.
  - Breng de bewoner zelf naar buiten.
- [x] **Ontmoetingen onderweg.** Gebouwd (21 dec 2026): het altaar (een kwart van je leven voor een zegen), de
  gokkist (goud inzetten, drie keer per kist) en de kist die terugbijt. De rondreizende koopman is ook gebouwd (twee geneesdrankjes per kraam, de tweede duurder). Nog open: het
  opgesloten monster dat meevecht.
  Oorspronkelijke lijst. Een rondreizende koopman, een gokkist, een altaar met een ruil (iets erbij, iets
  eraf), een opgesloten monster dat een kamer meevecht, een kist die terugbijt.
- [x] **Zegens die de kamer gebruiken.** Gebouwd: Kort lontje, Zwaartekracht en Hete zolen. Oorspronkelijk idee. Vaten doen dubbel, gevallen monsters laten extra buit vallen, je laat een
  vuurspoor achter bij het glijden.
- [x] **Kampioenen met een eigenschap.** Gloeiende (laat vuur achter), Grijpende (trekt je naar zich toe) en
  Dubbele (valt uiteen in twee). Gebouwd 21 dec 2026.

### Stap 7. Bazen met een eigen arena

Elke baas krijgt de mechaniek van zijn wereld in zijn arena. De goblinbaas tussen de vaten en valluiken, de
spinnenkoningin in een web met eierzakken, de orkbaas met mijnkarren, de farao met zuilen en drukplaten, de lich
met lichtkringen die hij dooft.

Gebouwd (21 dec 2026). Snagga vecht in een rommelhol met kruitvaten, struikeldraad en rollende wijnvaten. Yssa in een
web met sporenbollen en spinnetjes uit de hoeken. Gorruk in een smederij met mijnkarren, hamers en lava. Khepra in
een tempelzaal met een kring van acht zuilen en drukplaten. Morvath in een troonzaal met schaduwvuur en kristallen.
De lichtkringen van de lich zijn niet gebouwd.

### Stap 8. Meteen een klasse

- [x] Bij een nieuw spel kies je na het ontwerpen van je poppetje meteen boogschutter, zwaardvechter of magiër.
- [x] Bestaande spelstanden die nog avonturier zijn krijgen de keuze zodra ze het spel openen.
- [x] De vaardigheden Lenig, Taai en Handig blijven het algemene begin van de boom.

### Stap 9. De stad, de voortgang en de schermen

Beter maken wat er al is, geen nieuwe systemen ernaast.

- [x] De stad naloop. Wat voelt leeg of onduidelijk, wat doen gebouwen zichtbaar als ze een niveau stijgen.
- [x] Voortgang en upgrades naloop met de voortgangstest. Elke upgrade moet je voelen in de kerker.
- [x] Schermen naloop op stijl. Wotto-kleuren, weinig tekst, alles bereikbaar met de controller.

Gebouwd (21 dec 2026):

- [x] Stadscherm met drie tegels en balken voor de ambachten. Het missiebord krijgt geen extra tekst (besluit Jan).
- [x] Vaardighedenboom toont de hele boom, wat nog op slot zit is grijs. Uitlegvak met stand en volgende trap.
- [x] Controller in menu's. Richting vasthouden loopt door, de keuze blijft staan na kopen of leren.
- [x] Per klasse drie slotvaardigheden op rij 5 die het spelen veranderen, en één voor Botto.
- [x] De levelbanier zegt wat het volgende doel is. Om de vijf levels een cadeau van Botto (goud en een stuk uitrusting).
- [x] Uitrusting wordt uitbundiger. Pracht telt zeldzaamheid plus een trap op level 9 en level 17.

Nog te doen:

- [x] Gebouwen in de stad zichtbaar anders per niveau. Nagekeken, dat deed `tekenGebouw` al.
- [x] De saaie procent-vaardigheden nalopen, per klasse meer vaardigheden die iets doen. Acht vervangen op 21 dec 2026, zie de derde ronde.
- [x] Overige schermen nalopen op stijl en controller. Tas en Botto-scherm zijn op stijl nagekeken en in orde. Kleedkamer, bewegingen en klassekeuze op 21 dec 2026 op beide formaten bekeken en in orde. Niet op een echte iPad met controller geprobeerd.
  Kleedkamer en de controller in die schermen zijn nog niet nagelopen.

### Klein onderhoud dat ik meteen mee wil nemen

- [x] Het scherm in de kerker rustiger. Botto zegt een zin één keer, en ballon, chatregels en banier staan niet
  tegelijk in beeld.

## Samen spelen (nog niet gebouwd, de code is er klaar voor)

Wens van Jan, 24 en 26 december 2026: samen online kunnen spelen. Eén speler start een party en is de host, twee anderen doen mee (samen drie), op hetzelfde
netwerk of via internet, zonder poorten open te zetten. Botto mag eruit kunnen.

**Zo wordt de verbinding (voorstel).** WebRTC: de browsers praten rechtstreeks met elkaar. Dat werkt thuis en via internet, ook in Safari op de iPad, en er hoeft
niets open in de router. Alleen om elkaar te vinden is een klein tussenstation nodig: de gastheer krijgt een code van een paar letters, de rest typt die in.
Op sommige netwerken (school, bedrijf) lukt rechtstreeks niet, dan is er een doorgeefserver nodig.

**Wat er al is** (`js/samen.js`): gastheer en gast, de lijst met anderen, monsters die de dichtstbijzijnde speler kiezen en iedereen kunnen raken, berichten voor
klappen, een nummer per monster, kerkers uit een recept, menu's die de wereld niet stilzetten.

**Wat er nog bij moet:**

1. De verbinding zelf, met een scherm Samen spelen (code maken, code typen).
2. De anderen in beeld: hun poppetje, naam en leven, en hun bewegingen vloeiend laten lopen.
3. De stand van de monsters van de gastheer naar de gasten: plek, houding, leven, aanvallen op de grond, schoten, wie er bij komt en wie dood is.
4. Wat een klap achterlaat (brand, gif, bevroren, weggeslagen) van gast naar gastheer.
5. Kamers samen: wanneer de hekken dichtgaan en wie er dan nog buiten staat, kamer schoon, het kruispunt, het doel, en samen naar huis.
6. Neergaan: laten liggen tot een ander je overeind helpt, of terug bij het volgende eiland.
7. Moeilijkheid per aantal spelers. En zonder Botto: de getallen zijn afgesteld met hem erbij, en niemand geneest je dan meer.
8. Later de stad van de gastheer bezoeken.

**Besluiten die Jan nog moet nemen:** alleen expedities samen of ook de stad (voorstel: eerst alleen expedities), houdt iedereen zijn eigen spelstand en buit
(voorstel: ja), en wat er gebeurt als je neergaat (voorstel: een ander helpt je overeind).

## Hoe groot is het

| Stap | Omvang | Risico |
|---|---|---|
| 1. De kamer doet mee | Klein, één sessie | Laag. Moeilijkheid opnieuw afstellen met de vechtbot |
| 2. Weg met de hokjes | Groot, twee tot drie sessies | Middel. Raakt de kerkerbouwer, het kaartje, de deuren en de bots |
| 3. Thema's | Groot, ongeveer één sessie per wereld | Laag per thema, veel werk bij elkaar |
| 4. Platformstukken | Groot, twee sessies | Middel. Alles moet door de klimbot |
| 5. Monstertrekjes | Middel, één tot twee sessies | Middel. Moeilijkheid verschuift |
| 6. Afwisseling | Middel | Laag |
| 7. Bazen | Middel | Laag |

Waar ik op let bij elke stap. De testreeks en de voortgangstest draaien, de klimbot en vechtbot draaien, de iPad
blijft soepel (elke kamer blijft één samengevoegd model), en de controlelijst uit de README.

## Open vragen voor Jan

Allemaal beantwoord op 21 december 2026, zie Besluiten.

1. Is de volgorde goed, of wil je eerst de hokjes weg (stap 2) en daarna pas stap 1?
2. Nieuwe thema's erbij (de vijf buitenthema's), of eerst de vijftien bestaande echt verschillend maken?
3. Mag een monster dat in de afgrond valt meteen dood zijn, of is dat te makkelijk?
4. Mag Botto een rol krijgen in platformkamers (schakelaar vasthouden, jou gooien)?
5. Staan er ideeën tussen die je niet wilt?

## Besluiten

| Datum | Besluit |
|---|---|
| 21 dec 2026 | Jan vraagt om een plan om de kerkers leuker te maken en om dit document bij te houden |
| 21 dec 2026 | Akkoord op het hele plan, de volgorde van de zeven stappen is goed. Alles uitvoeren |
| 21 dec 2026 | De vijf buitenthema's komen erbij (Boomtoppen, Moeras, Bergpas, Oase, Zwevende Ruïnes) |
| 21 dec 2026 | Botto krijgt een rol in platformkamers |
| 21 dec 2026 | Geen van de ideeën valt af |
| 21 dec 2026 | Je kiest meteen aan het begin een van de drie klassen, de avonturier als tussenfase vervalt |
| 21 dec 2026 | Ook de stad, de voortgang en upgrades, en de schermen mogen beter. Beter maken wat er al is, binnen de Wotto-stijl en -kleuren, afwijken mag als het erbij past |
| 21 dec 2026 | Vallen in de afgrond. Gewone monsters zijn weg, elites en bazen klimmen terug met schade. Jan vindt dat een goede toevoeging |
| 21 dec 2026 | Monsteraanvallen moeten beter. Rondjes om een monster rennen mag niet meer werken, monsters denken vooruit en vinden beter de weg |
| 26 dec 2026 | Botto moet eruit kunnen, voor nu blijft hij. De code klaarmaken voor samen spelen, het samen spelen zelf komt later |

## Gebouwd

- **21 dec 2026, stap 1.** Stekels, zaagbladen en lava raken ook monsters. Een zware klap, grondstamp, tegenstoot of
  ontploffing smijt monsters weg, tegen een muur (bonk), tegen elkaar of over een rand. Monsters vallen ook van een
  knipperend platform. Potten en vaten til je op met de pak-knop en gooi je met de aanvalsknop, het spel mikt mee.
  Goblins, bandieten, orks, imps en skeletten schoppen een rood vat jouw kant op. Zuilen in gevechtskamers zijn los
  en breekbaar, een zwijn dat ertegenaan stormt knalt zichzelf verdoofd.
- **21 dec 2026, stap 1b (deels).** Een klap draait met je mee en eindigt met een uitval, elke klap heeft een eigen
  scherpte (de ene lui, de andere raak). Monsters rekenen de bocht mee die je loopt, zetten een sprintje in als je ze
  voor blijft en lopen om een obstakel heen. Gemeten met een bot die dertig tellen rondjes rent om een goblin. Eerst
  nul treffers, nu de helft op gevaar 1, driekwart op gevaar 2 en bijna alles op gevaar 4. De routekaart per kamer
  volgt in stap 2.
- **21 dec 2026, stap 2 (eerste deel).** Kamers hebben eigen vormen (achthoek, rond, lang, kruis, zandloper, podium,
  terras, plateau) met afgeschuinde hoeken. De kerker kronkelt met bochten in alle vier de richtingen en tussen de
  kamers liggen gangen, zuilengangen, trappen omhoog en omlaag en bruggen. Kamers staan in `js/inhoud/kamers/`, de bouwer
  zet ze in kwartslagen neer en controleert dat ze elkaar niet raken (40 kerkers gebouwd, geen overlap). Nog open in
  stap 2 zijn open kamers, splitsingen, geheime zijkamers, vloeren per thema en een vrijer ritme.
- **21 dec 2026, stap 1b af.** Routekaart voor monsters en dekking achter muren en zuilen. Gemeten met een speler die
  achter een zuil staat. Eerst kwam een goblin nooit dichterbij dan 5 meter, nu staat hij er in 2 tellen. Een
  schutter die je niet ziet loopt naar een plek met vrij zicht.
- **21 dec 2026, stap 1c.** Vlugge monsters springen weg na een klap, als je klaarstaat om te slaan of als er een pijl
  aankomt (gemeten: 2 van de 20 klappen op gevaar 1, 6 van de 20 op gevaar 4, daarna iets verhoogd). Wolven, spinnen,
  goblins, bandieten, imps, ratten en slijmen springen over een gat naar je toe en bespringen je vanaf gevaar 2 ook
  zomaar. Een baas brult bij zijn opkomst en bij elke fase (even niet te raken, schokgolf), rijgt klappen aan elkaar,
  slaat rondom als je drie keer snel op hem inhakt, springt naar je toe als je wegrent en gooit in de laatste fase
  een regen van inslagen waar je achter een zuil voor kunt schuilen. De eigen arena per baas komt in stap 7.
- **21 dec 2026, stap 8.** Een nieuw spel begint met de keuze boogschutter, zwaardvechter of magiër, meteen na het
  ontwerpen van je poppetje. Een oude spelstand zonder klasse krijgt de keuze bij het laden en bij Meester Do op elk
  level. De avonturier bestaat alleen nog in oude standen.
- **21 dec 2026, stap 3 (eerste ronde).** Twintig thema's met elk een eigen mechaniek en vloerpatroon, waarvan vijf
  nieuwe buitenthema's. De laatste sprong in de knipperkamer heeft een vaste tussensteen gekregen als hij te ver was.
- **21 dec 2026, stap 4 (begin).** Nieuwe platformkamer de vallende brug. Tegels trillen en vallen een halve tel nadat
  je erop stapt, om de vijf tegels ligt een vaste steen. Een bot zonder geleerde bewegingen haalt hem 5 van de 5 keer.
  Platformkamers geven een cijfer (S zonder vallen of geraakt worden, met goud).
- **21 dec 2026, scherm.** Wat Botto zegt staat alleen nog in zijn ballon, niet ook in de chatregels (behalve als je
  met hem praat), en hij zegt dezelfde zin niet twee keer achter elkaar.
- **21 dec 2026, stap 9 (voortgang).** Tien slotvaardigheden. Boogschutter: kaatspijl, afscheidsgroet, jachtkoorts.
  Zwaardvechter: nagalm, levende muur, bloedbad. Magiër: kettingbrand, ijsscherven, bliksemspoor. Botto: overuren.
  Na elk level zie je hoeveel levels het nog is tot je volgende kracht of tot een cadeau van Botto (elke vijf levels).
- **21 dec 2026, uitrusting.** Hoe hoger het level en de zeldzaamheid van een stuk, hoe meer je ervan ziet. Eerst een
  embleem en een cape, dan stekels op de schouders, een zoom aan de cape en een juweel op de helm, daarna een pluim,
  dubbele schouderstekels en bij een heel stel van de hoogste trap fonkelt het poppetje.
- **21 dec 2026, stap 7.** Elke baas een eigen arena met de mechaniek van zijn wereld (`BAASARENA` in `js/inhoud/baasarenas.js`).
- **21 dec 2026, stap 5 en 6 (begin).** Nieuw bestand `js/trekjes.js`. Vluchtende ratten, ondoden die opstaan,
  kampioenen met een eigenschap.
- **21 dec 2026, stap 4.** Nieuwe platformkamer de rollende steen en de gevechtsvorm eilandjes. Een bot zonder
  geleerde bewegingen blijft de steen 5 van de 5 keer voor.
- **21 dec 2026, vormen (wens van Jan).** Wapens hebben meer vormen. Zwaard: recht, breed, krom, gekarteld. Boog: gewoon,
  recurve, lang. Staf: bol, ster, maan, kristal. Ongeveer één op de veertien stukken is een grap met een eigen naam en
  tekening, zoals het Stokbrood van gisteren, de Bevroren makreel, de Banaan met een touwtje, de Ontstopper, de Emmer
  en de Theemuts. Kleding krijgt soms een grappige naam (Kamerjas, Badslippers, Ovenwanten). De lijsten staan in
  `js/inhoud/uitrusting.js` (`HOEDGRAP`, `KLEDINGGRAP`) en `js/inhoud/wapens.js`, de hoeden in `js/inhoud/uiterlijk/hoofddeksels.js`.
- **21 dec 2026, stap 6.** Altaar en gokkist bij het kampvuur, één op de vijf schatkisten bijt terug en zit voller.
  Drie zegens die de kamer gebruiken. De eindkamer is op gevaar 1 iets lichter gemaakt (een kwart minder leven voor
  de aanvoerder en één helper minder), omdat de vechtbot er 5 van de 8 keer neerging. Nu haalt hij 5 van de 8.
  Kampioenen hebben pas vanaf gevaar 2 een eigenschap.
- **21 dec 2026.** Doel Houd stand (`lift`), de geheime nis achter een gebarsten muur.
- **21 dec 2026.** Eilanden en knipperkamer opgefrist. Spinnen zakken aan een draad van het plafond voor ze aanvallen.
- **21 dec 2026.** De schakelkamer met Botto op de drukplaat.
- **21 dec 2026, niets in iets anders.** In 120 proefkerkers lagen 44 van de 77 kristallen in een muur of boven een
  afgrond (het kristal kreeg een vaste tegel die in ronde, achthoekige en kruisvormige kamers muur is). Schutters op
  een balkon in een ronde kamer stonden in de schuine muur. Na de reparatie: nul kristallen, nul potten en nul van
  de 3114 monsters zitten vast.
- **21 dec 2026, begin van het verhaal (wens van Jan).** Het gewone startscherm blijft zoals het was (blauw met
  stippen). Bij het verhaal aan het begin zag je nog het landschap van de oude game. Daar zwemt nu de schildpad met
  het eiland, de camera draait er langzaam omheen en de verhaalkaart staat onderin zodat je het eiland ziet.
- **22 dec 2026, de code modulair (wens van Jan).** Alle inhoud staat als losse blokken in `js/inhoud/`, de motor is in
  kleine bestanden gesplitst en `inhoudTest()` zegt wat er aan een blok mist. Hoe je iets toevoegt en de werkwijze staan
  in de README. Hersteld onderweg: monsters vergeten niet meer dat jij ze raakte, Botto springt niet meer weg als hij
  geneest, de boog blijft in de hand als je je armen omhoog doet. Het missiebord en de kerkers kiezen doelen en kamers
  nu met `kans` in hun eigen blok.
- **22 dec 2026, klassen en uitrusting modulair (wens van Jan).** Elke klasse is één bestand in `js/inhoud/klassen/`, met zijn
  talenten en wat die doen. Ook sets, mantels, amuletten, runen, zegens, meubels en vloeken doen hun werk in hun eigen blok
  (`js/werking.js` telt het op). Hersteld: de Gouden geluksring en het Wijze hoofddeksel deden niets en werken nu; Loden
  schoenen kies je nog maar één keer, een tweede keer deed niets.
- **22 dec 2026, nieuwe skilltree (idee van Jan).** Geen gewone skills en geen losse procentjes meer. Elke klasse heeft drie
  speelstijlen met elk vijf skills in twee stappen, en de onderste is de klapper (level 15, 22, 30). Krachten al op level 1, 4, 7
  en 10. Botto heeft een eigen boom met tank, healer en schade: een punt per level, niets kopen, geen klasse kiezen, zijn rol
  volgt vanzelf uit waar de punten zitten. Onderdelen bestaan niet meer, schroefjes geven Botto ervaring. Bewegen leer je bij
  Meester Do (drie erbij). Leven groeit mee met je level. Oude spelstanden krijgen alle punten terug.
- **22 dec 2026, getallen terug in de klasse-skills (wens van Jan).** Alleen de algemene skills waren gek, niet de getallen van een
  klasse. Kopschoten doen met Koppensneller anderhalf keer zoveel, en kritiek, bereik, leven, pantser, snelheid en spannen zitten nu
  in de skill waar ze bij passen. Monsters zijn iets mee omhoog gegaan.
- **22 dec 2026, eilanden (idee van Jan).** Het voelde hokkerig: de camera schoof bij elke muur tegen je hoofd aan. Elke kamer is nu een
  eiland met een laag hekje, zuilen zijn ruïnes, en het volgende stuk komt pas uit de diepte omhoog als je dit hebt gehaald. Over het hek
  val je niet. Drie op de tien gevechtskamers hebben vanaf gevaar 2 geen hek. Of dat leuk is wil Jan zelf nog voelen.
- **22 dec 2026, vijf verbeteringen (gekozen door Jan).** Handlangers van Morvath met een plan halverwege elke wereld (vult het gat tussen de
  werelden). Zes monsters die reageren op je speelstijl. Zeventien pronkstukken voor hout en steen, met beelden van wie je versloeg.
  Elke klapper heeft een eigen geluid en een eigen groot effect. De klassen zijn gelijk getrokken: de zwaardvechter houdt minder uit en slaat
  gewoon wat zachter, maar op tijd blokken geeft 30 Woede en vier tellen lang 40% hardere klappen.
- **22 dec 2026, hersteld.** Een gravend monster dat verdoofd raakte liet het spel vastlopen.
- **22 dec 2026, de hekjes zijn plat getekend (wens van Jan)**, net als alles in de wereld. Ook het poortje.
- **22 dec 2026, de buurman heet Koning Brombeer (naam van Jan).** Hij is een echte beer: hij wilde een winterslaap, de stad had elke vrijdag
  een fanfare. In de Schaduwlanden vecht hij in zijn pyjama. Morvath bestaat niet meer.
- **22 dec 2026, vijf nieuwe dingen (gekozen door Jan).** Een levende lucht per wereld. Schotsen, een veer en brekende baasvloeren. Kruispunten met
  vijf soorten eilanden. Een luchtschip en een erfstuk om voor te sparen. En het laatste gevecht op de rug van Dobber: hij is alleen kwetsbaar als
  het lawaai is, dus je bespeelt instrumenten terwijl de bewoners om de beurt helpen.
- **22 dec 2026, minstens vijftig vormen per soort (wens van Jan).** Zwaarden, bogen, staven, harnassen, helmen, schouders, handschoenen, broeken,
  schoenen en schilden, veel met een knipoog, in twintig kleurstellingen. Een eigen kleur gaat voor de kleur van je speelstijl.
  Wens van Jan: je begint simpel. Gewone spullen zijn effen en eenvoudig, bijzondere iets mooier, en pas episch en legendarisch worden echt gek.
- **22 dec 2026, schermen in het midden (wens van Jan).** Ook het verhaal aan het begin en het einde. Vervangt de kaart onderin van 21 december.
- **22 dec 2026, gemeld door Jan tijdens het spelen en opgelost.** De uitleg in de skilltree viel weg met de controller. Het kruisje versprong. Een
  kopschot telde boven het hoofd van de cipier, nu telt bij elk monster precies de getekende kop. De doorkijkcirkel om het poppetje is weg. Voeten staan
  bovenop de vloer. Botto's zinnen staan ook weer altijd linksonder.
- **22 dec 2026, de zwaardvechter blijft zoals hij is (besluit van Jan).** Hij krijgt vanaf ongeveer level 20 minder schade dan de andere twee, en dat mag.
- **24 dec 2026, gemeld door Jan tijdens het spelen en opgelost.** Het hek bleef laag staan bij terrassen, balkons, trappen en hoge uitgangen, nu volgt het de
  rand. De tips stonden voor de monsters en zijn weg. Volledig scherm heeft een eigen knop bovenin. In de skilltree is tikken met een vinger lezen, en leert
  pas de knop Akkoord. De knoppen op de iPad staan verder van de hoek en zijn doorzichtig.
- **26 dec 2026, Botto is een los onderdeel (wens van Jan).** Alles van hem staat in `js/botto/`. Bij pauze zet je hem uit, dan speel je alleen: geen Botto in
  beeld, geen skilltree, geen werkplaats, geen kluis of schakelkamer. Twee klasse-skills die via hem werkten doen dan iets voor jezelf (Geleiding, Levende muur).
- **26 dec 2026, gemeten: zonder Botto is het vanaf gevaar 3 te zwaar.** De vechtbot haalt gevaar 1 en 2 met en zonder hem even goed. Op gevaar 3 haalt hij met
  Botto drie van de zes missies en zonder hem nul. Gaat Botto er voorgoed uit, dan moet er iets tegenover staan. Nog niets aan gedaan, dat kiest Jan.
- **26 dec 2026, de motor is klaar voor samen spelen (wens van Jan).** Alleen de code, er is nog geen verbinding. Zie Samen spelen hierboven.
- **26 dec 2026, hersteld.** Het aantal drankjes stond niet meer op de drankknop. Een regel code was per ongeluk in een opmerking terechtgekomen.
- **Nog open.** Jan kiest nog of eilanden zonder hek leuk zijn.
