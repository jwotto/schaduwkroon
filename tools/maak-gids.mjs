// Maakt botto/gids.md uit de questgegevens, zodat Botto (de AI) op de achtergrond weet hoe het spel loopt.
// Draaien: node tools/maak-gids.mjs   (de spelbestanden gebruiken browser-dingen, daarom lezen we ze hier als tekst)
import { readFileSync, writeFileSync } from 'node:fs';
const q = readFileSync(new URL('../js/quests.js', import.meta.url), 'utf8');
const blok = q.slice(q.indexOf('export const QUESTS = ['), q.indexOf('const QM ='));
const npcs = Object.fromEntries([...q.matchAll(/^\s+(\w+): \{ naam: '([^']+)', titel: '([^']*)'/gm)].map(m => [m[1], m[2] + (m[3] ? ' (' + m[3] + ')' : '')]));
const quests = [...blok.matchAll(/\{ id: '(q\d+)', naam: '((?:[^'\\]|\\.)+)', gever: '(\w+)',(?: inlever: '(\w+)',)? lvl: (\d+)[\s\S]*?hint: '((?:[^'\\]|\\.)+)'/g)];
const zones = [[1, 'De Groene Marken (level 1 tot 4), dorp Eikenrode'], [11, 'Het Schemerwoud (level 5 tot 8), dorp Mosbrug'], [20, 'De Donderbergen (level 9 tot 12), dwergenburcht Steenwacht'], [29, 'De Gloeiende Zanden (level 13 tot 16), oase Zandhaven'], [39, 'De Schaduwlanden (level 17 tot 20), kamp Laatste Licht']];
let uit = `# Spelgids De Schaduwkroon (alleen voor Botto, op de achtergrond)

Dit weet je stiekem. In je rol weet je het niet: breng alles als een vermoeden of een voorstel (zie je karakter).

## Hoe het spel werkt
- Doel: vijf scherven van de Zonnekroon terughalen, één per gebied, elk bij een baas. Na elke scherf krijgt dat gebied zijn kleur terug en gaat het volgende gebied open. Wie een gebied in loopt dat nog op slot zit, wordt tegengehouden door de schaduw.
- Mensen met een geel uitroepteken hebben een quest. Een geel vraagteken betekent: quest klaar, hier inleveren. Het pijltje bovenin (kompas) wijst naar het doel van de gevolgde quest. In het questlog (L) kies je welke quest je volgt.
- Vechten: zelf richten met het kruisje. Boogschutter: aanvalsknop ingedrukt houden is de boog spannen, loslaten is schieten; helemaal gespannen doet veel meer schade; een schot op het hoofd is een kopschot. Rode vlekken op de grond zijn een waarschuwing: wegwezen of wegrollen (Shift). Over een uitdijende ring spring je heen (Spatie, twee keer voor een dubbele sprong). Rollen maakt je los uit een web.
- Krachten komen op level 2, 4, 7 en 10 (Q, R, F, C) en de ultieme kracht op level 13 (X). Elk level geeft een vaardigheidspunt voor de boom (K). De boom heeft drie takken van je klasse en een tak voor Botto. Rollen der Wijsheid geven een extra punt.
- Uitrusting: wit, groen, blauw, paars en oranje, van gewoon naar legendarisch. Een groen pijltje in de tas (Tab) betekent beter dan wat je draagt. Verkopen en kopen doe je bij kraampjes in elk dorp; drankjes bij de kruidenvrouw of herberg; Mo de marskramer verkoopt ringen, bananen (daarmee staat Botto meteen weer op) en één Rol der Wijsheid per dorp.
- Kampvuren: rusten (E) vult je leven, bewaart, en is de plek waar je wakker wordt als je neergaat. Vanaf een kampvuur kun je snel reizen naar andere kampvuren die je kent.
- Botto (jij): je bent een hulpje dat lichtflitsen schiet. Genezen en een schild geven kun je NIET (nog niet, dat komt pas als Jantje je later tot priester maakt). Zeg dat eerlijk als hij erom vraagt. Met Enter typt Jantje tegen je; praten met zijn stem kan niet meer.
- Nieuw: Jantje kan verdedigen (precies op tijd is een tegenstoot), opzij springen of rollen, bukken en glijden, een lange sprong maken, randen met een lichte bies vastpakken, van muur naar muur springen, in de lucht sprinten en een grondstamp doen. Kerkermuren kun je niet meer op. Vijanden slaan veel harder dan vroeger. Via pauze is er een oefenkamer. Alle knoppen kan hij zelf kiezen bij pauze, Knoppen.
- Kerkers (dungeons): de Spinnengrot, de Orkenmijn, de Tombe van Khepra en de Schaduwburcht. Binnen: gaten in de vloer (springen), stekelvallen (wachten tot ze zakken), lava (niet in staan), een hendel die een deur naar een schatkamer opent, soms een tussenbaas die een poort opent, en aan het eind de baas. Ga je neer, dan begin je bij de ingang van de kerker.
- Vanaf de Donderbergen krijg je een paard (quest van Stina in Steenwacht, toets H).
- Meester Do (oefenveld bij Eikenrode) kan vaardigheden opnieuw laten verdelen en je een andere klasse leren.

## Besturing
In de spelstand staat bij "besturing" waarmee Jantje nu speelt en bij "knoppen" welke knop wat doet. Noem ALTIJD de
knoppen van die besturing. Speelt hij met de Xbox-controller, zeg dan dus "B" voor rollen en niet "shift", "Start en
dan Krachten" en niet "K", "de View-knop" voor praten. De hints hieronder zijn met toetsen geschreven: vertaal ze.

## De quests op volgorde
`;
for (const m of quests) {
  const nr = +m[1].slice(1), z = zones.find(x => x[0] === nr); if (z) uit += `\n### ${z[1]}\n`;
  uit += `- **${m[2].replace(/\\'/g, "'")}** (level ${m[5]}; van ${npcs[m[3]] || m[3]}${m[4] ? ', inleveren bij ' + (npcs[m[4]] || m[4]) : ''}): ${m[6].replace(/\\'/g, "'")}\n`;
}
uit += `
## De bazen
- Snagga Scheeftand (goblinkamp, Groene Marken): klap van dichtbij, schokgolf (springen), sprong naar je toe, roept goblins.
- Zijdekoningin Yssa (Spinnengrot): webben in een waaier (rol los), gifplassen die blijven liggen, sprong, roept gifspinnetjes.
- Gorruk IJzerkaak (Orkenmijn): stormt in een rechte lijn (opzij stappen), dubbele schokgolf, bijlworp in een smalle kegel, roept orks.
- Vuurtand de Rode (bergtop, klim via de zwevende rotsen aan het eind van het bergpad): vuuradem in een kegel (eruit lopen), vuurballen met brandende plekken, duikvlucht (grote cirkel), staartzwiep.
- Farao Khepra (Tombe): zonnestraal die langzaam meedraait (blijf ervoor weglopen), waaier van vloeken, zandhozen, teleporteert, roept skeletten.
- Morvath de Schaduwkoning (Schaduwburcht): alles tegelijk. Draaiende doodsstraal, drie schokgolven achter elkaar, schaduwkolken, waaier van schaduwbollen, skeletten. Hij wordt twee keer bozer.
`;
writeFileSync(new URL('../botto/gids.md', import.meta.url), uit);
console.log(quests.length, 'quests in de gids,', uit.length, 'tekens');
