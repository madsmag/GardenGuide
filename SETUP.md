# Flere brugere og deling (Supabase)

> Status: projektet «Koekkenhaven» er oprettet, databasen er sat op, og `config.js` peger på det. Det eneste, der mangler, er punkt 2 (*Confirm email* fra).

Uden opsætning her virker Køkkenhaven som før: haven ligger i browseren på én enhed.
Når du udfylder `config.js`, kan man **logge ind med e-mail og kode**, have **flere haver** og **invitere andre** (kan ændre / kun se).
Det koster ikke noget på Supabase' gratis plan.

## 1. Opret projektet
1. Opret en konto på [supabase.com](https://supabase.com) og et nyt projekt (vælg region i EU).
2. Åbn **SQL Editor** → **New query**, indsæt hele indholdet af `supabase/schema.sql` og tryk **Run**.
   (Det opretter tabeller, adgangsregler og invitationsfunktioner.)

## 2. Login med e-mail og kode (ingen mails)
1. **Authentication → Providers → Email**: slå *Email* til og **slå *Confirm email* fra**. Så oprettes brugere med det samme, og Supabase sender ingen mails. Der skal ikke sættes SMTP op.
2. **Authentication → URL Configuration**: sæt *Site URL* til adressen på din GitHub Pages-side, fx `https://madsmag.github.io/GardenGuide/`.

Man opretter sig i appen med en e-mail og en selvvalgt kode (mindst 6 tegn). Husk, at en glemt kode ikke kan nulstilles via mail. Du kan i stedet slette brugeren i Supabase under *Authentication → Users*, så personen kan oprette sig igen og blive inviteret på ny. E-mailen bliver ikke tjekket, men adgang til en have kræver stadig et invitationslink.

## 3. Sæt nøglerne i appen
**Project Settings → API**: kopiér *Project URL* og den offentlige nøgle (*anon* / *publishable key*). Indsæt i `config.js`:
```js
window.KH_CONFIG={supabaseUrl:"https://xxxx.supabase.co",supabaseKey:"sb_publishable_..."};
```
Commit og push. Nøglen er offentlig ment; det er adgangsreglerne (RLS) i databasen, der beskytter data. Brug **aldrig** `service_role`-nøglen.

## 4. Brug
- Første gang: log ind → *Opret have* (eller *Opret med haven fra denne enhed* for at tage din nuværende lokale have med).
- **Indstillinger → Deling**: vælg *Kan ændre* eller *Kun se* → *Opret invitationslink* → send linket. Modtageren logger ind med sin mail og er med. Du kan ændre rolle, fjerne personer og trække links tilbage.
- Skift have øverst til højre. Alle kan have flere haver.
- Todoist-token gemmes stadig kun i din egen browser og deles aldrig.

## Begrænsninger
- Ændringer fra andre dukker op live. Er du offline, kan du se den sidst hentede have, men ikke ændre.
- Får du «kræver mailbekræftelse», er *Confirm email* ikke slået fra (punkt 2).
