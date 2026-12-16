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

## Data

Haven gemmes i browserens `localStorage` på den enhed, du bruger. Under **Indstillinger → Data** kan du hente en sikkerhedskopi som en JSON-fil og gendanne den på en anden enhed.

## Todoist

Under **Indstillinger → Todoist** indsætter du dit personlige token (Todoist → Indstillinger → Integrationer → Udvikler). Appen kalder Todoists API direkte fra browseren.

- **Send til Todoist** opretter opgaverne med forfaldsdato i et projekt (standard «Køkkenhave»). Allerede sendte opgaver bliver ikke oprettet igen, og ændrer du en dato, opdateres opgaven.
- **Hent status** markerer opgaver som udført i appen, når de er afkrydset i Todoist.
- Afkrydser du en opgave i appen, lukkes den også i Todoist.

Tokenet gemmes kun i din browser og giver fuld adgang til din Todoist. Behandl det som en adgangskode.

## Plan

- Sædskifte-advarsler, når en plantefamilie står samme sted to år i træk.
- Login og database (fx Supabase), så haven følger med på tværs af enheder, og så flere kan have deres egne haver.
- «Log ind med Todoist» (kræver en lille serverfunktion).
