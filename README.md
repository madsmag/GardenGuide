# Køkkenhaven

En lille webapp til at planlægge køkkenhaven. Tegn dine bede i målestok, markér felter og vælg, hvad der skal plantes hvor og hvornår. Appen regner datoer ud for forspiring, priklning, afhærdning, udplantning og høst og samler dem som ugeopgaver og en årsoversigt.

Appen er rene statiske filer (`index.html`, `style.css`, `app.js`) uden byggetrin og kører direkte fra GitHub Pages.

## Kør lokalt

Åbn `index.html` i en browser, eller start en lille server:

```
python3 -m http.server 8000
```

## Udgiv på GitHub Pages

1. Gå til **Settings → Pages** i repoet.
2. Vælg **Deploy from a branch**, branch `main` og mappen `/ (root)`.
3. Siden ligger så på `https://<brugernavn>.github.io/GardenGuide/`.

## Installér på telefonen

Appen er en PWA: den kan lægges på hjemmeskærmen med eget ikon, åbner uden browserens adresselinje og virker uden net, når den først har været åbnet.

- **iPhone (Safari):** Åbn siden, tryk på Del-knappen og vælg «Føj til hjemmeskærm».
- **Android (Chrome):** Åbn siden, tryk på menuen med de tre prikker og vælg «Installer app» eller «Føj til startskærm».

Installér, før du lægger data ind. På iPhone har hjemmeskærmsappen sin egen lagring, så data fra Safari følger ikke med. Brug i så fald «Hent sikkerhedskopi» og «Gendan fra fil» under Indstillinger. Ændrer du filerne i repoet, så skift versionsnavnet `CACHE` i `sw.js`, hvis en telefon skal hente dem med det samme.

## Flyt bede

Med «Flyt bede» på haveplanen trækker du bedene i den størrelse, de vises i. På små skærme, hvor bedene stilles op i rækker, ændrer du rækkefølgen ved at trække et bed hen, hvor det skal stå. På store skærme flytter du bedene frit i haven.

## Sædskifte

Appen advarer, når samme plantefamilie plantes på de samme felter inden for familiens anbefalede pause (kål 4 år, natskygge, ærteblomst, skærm, løg og rose 3 år, de fleste andre 2 år). Advarslen vises, når du planter, på bedets side, ved den enkelte plantning og som en liste på haveplanen. Knappen «Sædskifte i orden» markerer kun de felter, der er ledige og har gyldigt sædskifte. Pausetallene står i `FAM` øverst i `app.js`.

## Data

Haven gemmes i browserens `localStorage` på den enhed, du bruger. Under **Indstillinger → Data** kan du hente en sikkerhedskopi som en JSON-fil og gendanne den på en anden enhed.

## Todoist

Under **Indstillinger → Todoist** indsætter du dit personlige token (Todoist → Indstillinger → Integrationer → Udvikler). Appen kalder Todoists API direkte fra browseren.

- **Send til Todoist** opretter opgaverne med forfaldsdato i et projekt (standard «Køkkenhave»). Allerede sendte opgaver bliver ikke oprettet igen, og ændrer du en dato, opdateres opgaven.
- **Hent status** markerer opgaver som udført i appen, når de er afkrydset i Todoist.
- Afkrydser du en opgave i appen, lukkes den også i Todoist.

Tokenet gemmes kun i din browser og giver fuld adgang til din Todoist. Behandl det som en adgangskode.

## Plan

- Login og database (fx Supabase), så haven følger med på tværs af enheder, og så flere kan have deres egne haver.
- «Log ind med Todoist» (kræver en lille serverfunktion).

## Flere brugere og deling
Se [SETUP.md](SETUP.md) for at slå login, flere haver og invitationer til (Supabase, gratis).
