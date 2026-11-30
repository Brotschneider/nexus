# NEXUS – Arbeitsregeln für Claude

- Zuerst `PROJECT.md` lesen: Stack, Sicherheitsmodell, Spieldesign, Phasenstand, offene Aufgaben.
- Nach jeder größeren Phase `PROJECT.md` aktualisieren (Fertig / Offen / Bekannte Probleme).
- Spiellogik gehört auf den Server (SQL-Migrationen in `supabase/migrations/`), nie in den Browser.
- Vor jedem Commit: `npm test` und `npm run build` (Node liegt in der Bash ggf. nicht im PATH: `export PATH="/c/Program Files/nodejs:$PATH"`).
- Supabase-CLI: `npx supabase ...` (lokal installiert). `db:push` spielt Migrationen ein.
