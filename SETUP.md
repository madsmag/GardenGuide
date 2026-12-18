# Flere brugere og deling (Supabase)

Uden opsætning her virker Køkkenhaven som før: haven ligger i browseren på én enhed.
Når du udfylder `config.js`, kan man **logge ind med e-mail og kode**, have **flere haver** og **invitere andre** (kan ændre / kun se).
Det koster ikke noget på Supabase' gratis plan.

## 1. Opret projektet
1. Opret en konto på [supabase.com](https://supabase.com) og et nyt projekt (vælg region i EU).
2. Åbn **SQL Editor** → **New query**, indsæt hele indholdet af `supabase/schema.sql` og tryk **Run**.
   (Det opretter tabeller, adgangsregler og invitationsfunktioner.)

## 2. Login med kode
1. **Authentication → Providers → Email**: slå *Email* til. Slå gerne *Confirm email* til.
2. **Authentication → Emails → SMTP Settings**: Supabase' indbyggede mailafsender sender kun til teammedlemmer i dit eget projekt og max 2 mails i timen. For at andre kan logge ind skal du tilknytte en gratis mailtjeneste (fx [Brevo](https://www.brevo.com) eller [Resend](https://resend.com)) og indtaste dens SMTP-oplysninger her.
3. **Authentication → Emails → Templates**: i skabelonerne *Magic Link* og *Confirm signup* skal teksten indeholde koden, fx:
   ```
   <h2>Din kode til Køkkenhaven</h2>
   <p>Skriv denne kode i appen: <b>{{ .Token }}</b></p>
   ```
   (Skabeloner kan kun redigeres, når egen SMTP er sat op.)
4. **Authentication → URL Configuration**: sæt *Site URL* til adressen på din GitHub Pages-side, fx `https://madsmag.github.io/GardenGuide/`, og tilføj samme adresse under *Redirect URLs*.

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
- Virker det ikke at modtage koden: tjek spam og at SMTP er sat op (se punkt 2).
