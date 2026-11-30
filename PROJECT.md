# NEXUS – Projektstand

Multiplayer-Fantasy-Pet-RPG im Browser (PC + Handy). Kreaturen sammeln, trainieren, entwickeln, Teams bauen und rundenbasiert gegen Freunde kämpfen.

> Diese Datei ist das Gedächtnis des Projekts. Nach jeder Phase aktualisieren.

---

## 1. Technik-Stack (alles kostenlos)

| Bereich | Wahl | Warum |
|---|---|---|
| Frontend | **React 19 + TypeScript + Vite 8** | Schnell, riesiges Ökosystem, statischer Build läuft auf jedem Gratis-Hoster |
| Styling/Animation | **Tailwind CSS 4**, **Motion** (`motion/react`), `tailwind-merge` | Eigenes Design-System ohne Ballast, flüssige Übergänge |
| Zustand | **Zustand** | Winzig, ohne Boilerplate |
| Backend, DB, Login | **Supabase (Free Plan)**: Postgres, Auth, Realtime | Echte Datenbank mit Row Level Security; Spiellogik läuft als Postgres-Funktionen **auf dem Server**. Firebase scheidet aus, weil Cloud Functions dort den kostenpflichtigen Blaze-Tarif brauchen |
| Multiplayer | **Supabase Realtime** + Server-Funktionen | Live-Updates für Kämpfe/Matchmaking (Free: 200 gleichzeitige Verbindungen, 2 Mio. Nachrichten/Monat) |
| Hosting | **GitHub Pages** | Gratis, kein weiteres Konto, Deployment automatisch per GitHub Actions bei jedem Push (Repo dafür öffentlich) |
| Tests | **Node Test Runner + PGlite** | Die echten Migrationen laufen in einem Postgres im Speicher – Sicherheit und Spiellogik werden ohne Cloud getestet |
| E2E | **playwright-core + lokaler Edge** | `npm run smoke` spielt Registrierung, Truhen, Sammlung usw. im echten Browser gegen das echte Backend durch (kein Browser-Download) |

**Free-Tier-Grenzen (Supabase):** 500 MB DB, 50.000 aktive Nutzer/Monat, 5 GB Traffic, 2 aktive Projekte. Projekte pausieren nach 7 Tagen ohne Zugriff → der Workflow `keepalive.yml` pingt alle 3 Tage.

## 2. Live-Umgebung

| | |
|---|---|
| Spiel | https://brotschneider.github.io/nexus/ |
| Repo | https://github.com/Brotschneider/nexus (öffentlich, Branch `main`) |
| Supabase | Projekt `sgsutbddsviuvceatjhg` („Brotschneider's Project“ in der Organisation „nexus“, eu-north-1, Free Plan) |
| Repo-Variablen | `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (öffentlich by design) |
| Lokal | `.env.local` (gitignored) mit denselben zwei Werten |

Die Supabase-CLI ist per Access Token (Name „nexus“) angemeldet und mit dem Projekt verknüpft (`supabase/.temp`, gitignored).

## 3. Architektur

```
src/
  lib/          Supabase-Client, API-Wrapper (rpc), Typen, Formatierung
  state/        Zustand-Stores: session, catalog (Spieldaten), pets (Pets/Truhen/Kodex), toast, celebrate
  game/         elements.ts (Elemente/Seltenheiten), stats.ts (Werte-Formel, Spiegel der SQL-Funktion)
  game/art/     Handgezeichnete SVG-Kreaturen (kit.tsx + je Element eine Datei, all.ts registriert alle)
  components/   ui/ (Design-System), layout/ (AppShell, Navigation), game/ (PetCard, Badges, ChestArt)
  features/     auth, home, profile, collection, chests, system
supabase/
  migrations/   SQL-Migrationen = Schema + gesamte Spiellogik (Quelle der Wahrheit)
  config.toml   Auth-Einstellungen
tests/db/       PGlite-Tests für RLS und Spiellogik
scripts/smoke.ts  E2E-Test im echten Browser gegen das echte Backend
dev/art.html    Entwickler-Galerie aller Kreaturen in 3 Stufen (localhost:5173/dev/art.html, nicht im Build)
.github/workflows/  deploy.yml (Test + Build + Pages), keepalive.yml
```

### Sicherheitsmodell (gilt für jede Phase)
- Der Browser darf **nur lesen** (RLS filtert auf erlaubte Zeilen). Keine INSERT/UPDATE/DELETE-Rechte auf Spieltabellen.
- **Jede Änderung** (Münzen, XP, Truhen, Kämpfe, Quests, Rangliste) läuft über `SECURITY DEFINER`-Funktionen in `public`, die `auth.uid()` prüfen und alle Eingaben validieren.
- Interne Helfer liegen im Schema `nexus_private` (über die API nicht erreichbar, kein EXECUTE für Clients).
- Jede Währungsänderung landet im `currency_ledger` (Audit-Trail). Kontostände können nicht negativ werden (CHECK + Prüfung).
- Öffentlich lesbar (für eingeloggte Spieler): Profile, Pets, Teams, Kodex-Fortschritt. Privat: Wallet, Ledger, Truhen, Truhen-Historie, Login-Streak.
- Fehlermeldungen der Server-Funktionen sind spielerfreundlich formuliert und werden direkt angezeigt.

### Spieldesign (Entscheidungen)
- **Elemente:** zwei Dreiecke – Ember > Grove > Tide > Ember und Lumen > Umbra > Storm > Lumen. Angriff auf das unterlegene Element ×1,5, auf das überlegene ×0,67. Jedes Element hat genau eine Stärke und eine Schwäche.
- **Seltenheiten:** Common 1,00 · Uncommon 1,06 · Rare 1,13 · Epic 1,21 · Legendary 1,30 · Mythic 1,40 (Werte-Multiplikator). Rahmen/Glow je Seltenheit, Mythic animiert.
- **24 Kreaturen** (4 je Element; 5 C, 5 U, 5 R, 4 E, 3 L, 2 M). Starter: Cindrel (Ember), Bubbloo (Tide), Mossling (Grove).
- **Pets:** Werte HP/ATK/DEF/SPD, 3 Fähigkeiten (Basis ohne Cooldown, Skill, Ultimate ab Evolutionsstufe 2), 3 Stufen mit eigenen Namen und Grafiken, Levelgrenzen 20/35/50.
- **Werte-Formel:** `basis × seltenheit × (1 + 0,05·(Level−1)) × stufe[1,00/1,12/1,25]`, nur Ganzzahl-Arithmetik, in SQL und TS identisch (Test prüft alle Arten).
- **Truhen:** Rift (350 Münzen), Arcane (90 Gems), Astral (260 Gems, 2 Pets), Nexus (nicht käuflich, 3 Pets). Gewichte stehen in `chest_types.weights` und werden im Spiel als % angezeigt. Quellen: Willkommen (Rift + Arcane), Login-Tag 3 (Rift) und 7 (Arcane), jedes Level-up (Rift; alle 5 Level Arcane, alle 10 Astral).
- **Freilassen** gibt Essenz (`seltenheit.essence_value × Stufe + Level/2`); Favoriten, Team-Mitglieder und das letzte Pet sind geschützt. Sammlungslimit 300.
- **Kampf (Phase 4, geplant):** 3 Pets pro Team, je ein aktives Pet, Wechseln kostet den Zug. Beide wählen gleichzeitig, der Server löst nach Priorität/Tempo auf (Cooldowns, Statuseffekte, Elementvorteil). Zugtimer; bei Zeitablauf greift eine Standardaktion. Effekt-Vokabular steht schon in `abilities.effects`.
- **Tagesgrenze:** Mitternacht Europe/Berlin.
- **Spieler-XP-Kurve:** `60 + 40·L + 4·L²` XP pro Level, Maximallevel 60.

## 4. Phasenplan

| Phase | Inhalt | Status |
|---|---|---|
| 1 | Fundament: UI-Design-System, Navigation, DB, Login/Registrierung, Profile, Wallet, Spieler-Level, tägliche Login-Belohnung | **fertig** (live) |
| 2 | 24 Kreaturen mit eigener SVG-Grafik, Sammlung, Starter-Wahl, Truhen mit angezeigten Wahrscheinlichkeiten, Shop, Team, Kodex | **fertig** (live) |
| 3 | Quests (täglich/wöchentlich), Training, Pet-Level, Evolution, Essenz | offen |
| 4 | Kampfsystem (Server-Engine), PvE-Kampagne, PvP live, Matchmaking, Arena-Rating, Freundeskämpfe | offen |
| 5 | Ranglisten, Erfolge, Titel, Kampfverlauf, öffentliche Profile, Freunde | offen |
| 6 | Feinschliff, Animationen, Performance (Code-Splitting), Sicherheits-Review, Deployment-Doku | offen |

## 5. Fertige Funktionen

**Phase 1 – Fundament**
- Registrierung (Tamer-Name mit Live-Verfügbarkeitsprüfung, E-Mail, Passwort), Login, Logout, Sitzung bleibt erhalten, Fortschritt auf jedem Gerät.
- Profil mit Namensänderung (1× pro 24 h), Passwortänderung, Statistiken.
- Wallet (Münzen, Gems, Essenz) mit Audit-Ledger, Spieler-Level 1–60 mit Level-up-Feier und Belohnungen.
- 7-Tage-Login-Belohnung mit Streak (Reset um Mitternacht Berlin).
- Responsives App-Layout: Sidebar (Desktop), Bottom-Navigation (Handy), Seitenübergänge, Toasts.

**Phase 2 – Sammlung**
- Starter-Wahl beim ersten Login inkl. Willkommens-Truhen.
- Truhen-Inventar, Shop (Kaufen & direkt öffnen), Drop-Raten-Tabelle je Truhe, Öffnungs-Animation (Wackeln → Lichtexplosion in Seltenheitsfarbe → Karten drehen sich um, „NEW“-Markierung).
- Sammlung mit Element-Filter und Sortierung, Pet-Detail (Werte, Elementvorteile, Fähigkeiten, Evolutionslinie als Silhouetten, Lore), Favorit, Spitzname, Avatar, Freilassen gegen Essenz.
- Team aus bis zu 3 Pets mit Teamstärke.
- Kodex aller 24 Kreaturen; unentdeckte als Silhouette mit Seltenheitsrahmen.
- Startseite als Hub: Spielerkarte, Team, wartende Truhen, Kodex-Fortschritt, Tagesbelohnung.

**Qualität:** 22 DB-Tests (RLS, Manipulationsschutz, Spiellogik, Drop-Raten-Statistik, SQL/TS-Parität), E2E-Smoke-Test mit 18 Prüfungen (Desktop + Handy-Viewport, zweites Gerät, direkte Schreibversuche werden abgelehnt, keine Konsolenfehler).

## 6. Offene Aufgaben
- **Phase 3:** Quests (täglich/wöchentlich), Training (Münzen → Pet-XP), Pet-Level-ups, Evolution (Level-Cap + Essenz + Münzen), Ultimates ab Stufe 2 nutzbar.
- **Phase 4:** Kampf-Engine in SQL, PvE-Kampagne, Live-PvP über Realtime, Matchmaking, Elo-Rating, Freundeskämpfe.
- **Phase 5:** Ranglisten, Erfolge + Titel, Kampfverlauf, öffentliche Profile, Freunde.
- **Phase 6:** Code-Splitting (Bundle aktuell ~255 kB gzip), `supabase db advisors` (Sicherheits-/Performance-Check), Feinschliff.

## 7. Bekannte Probleme / Einschränkungen
- **Passwort vergessen** gibt es nicht: Supabase verschickt im Gratis-Tarif Mails nur an die Adresse des Projektinhabers. Lösung später: kostenloser SMTP-Anbieter (z. B. Brevo, Resend) in Supabase eintragen. Eingeloggt lässt sich das Passwort im Profil ändern.
- E-Mail-Adressen werden nicht bestätigt (siehe oben).
- Zufall für Truhen kommt aus Postgres `random()` (für ein Freundesspiel ausreichend, nicht kryptografisch). Kein Pity-System (geplant).
- Das Supabase-Projekt heißt noch „Brotschneider's Project“ (Umbenennen im Dashboard optional).
- Neuladen einer Unterseite (z. B. `/nexus/profile`) liefert GitHub Pages über `404.html` aus: Die Seite funktioniert, der Browser loggt aber einen 404. Lässt sich nur mit Hash-URLs oder einem anderen Hoster vermeiden.

## 8. Befehle

```bash
npm install          # Abhängigkeiten
npm run dev          # Dev-Server (braucht .env.local, siehe .env.example)
npm test             # DB- und Spiellogik-Tests (PGlite, ohne Cloud)
npm run build        # Typecheck + Produktions-Build
npm run smoke        # E2E im echten Browser gegen das echte Backend (Dev-Server muss laufen)
npx supabase db push --remote --yes    # Migrationen live einspielen
npx supabase config push --yes         # Auth-Einstellungen aus supabase/config.toml übertragen
npx supabase db query --remote "..."   # SQL gegen die Live-DB
```

## 9. Konventionen
- Neue Spiellogik = neue Migration `supabase/migrations/<zeitstempel>_<name>.sql`, idempotent (`create or replace`, `if not exists`, `on conflict`), plus Tests in `tests/db/`.
- Öffentliche Funktionen: `security definer`, `set search_path = ''`, erste Zeile `nexus_private.require_user()`, explizites `grant execute ... to authenticated`.
- PL/pgSQL-Variablen nie wie Spalten benennen (`v_rarity` statt `rarity`), sonst „ambiguous column“.
- UI-Texte auf Englisch, Doku auf Deutsch.
- In der Navigation erscheinen nur Bereiche, die wirklich spielbar sind – keine Platzhalter-Buttons.
- Zustand-Selektoren dürfen keine neuen Arrays/Objekte erzeugen (`?? []` im Selektor → Endlosschleife). Stattdessen Konstante außerhalb oder `useMemo`.
- Testkonten des Smoke-Tests (`nexus.smoke.*@example.com`) danach löschen (SQL `delete from auth.users where email like 'nexus.smoke.%@example.com'`).
- Neue Kreaturen: Zeile in `species` (Migration) + Zeichnung in `src/game/art/<element>.tsx` + Eintrag in `all.ts`, in `dev/art.html` prüfen. Kreaturen bleiben eigenständig – keine Anlehnung an bekannte Franchise-Figuren.
