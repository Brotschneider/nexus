# NEXUS – Projektstand

Multiplayer-Fantasy-Pet-RPG im Browser (PC + Handy). Kreaturen sammeln, trainieren, entwickeln, Teams bauen und rundenbasiert gegen Freunde kämpfen.

> Diese Datei ist das Gedächtnis des Projekts. Nach jeder Phase aktualisieren.

---

## 1. Technik-Stack (alles kostenlos)

| Bereich | Wahl | Warum |
|---|---|---|
| Frontend | **React 19 + TypeScript + Vite 8** | Schnell, riesiges Ökosystem, statischer Build läuft auf jedem Gratis-Hoster |
| Styling/Animation | **Tailwind CSS 4**, **Motion** (`motion/react`) | Eigenes Design-System ohne Ballast, flüssige Übergänge |
| Zustand | **Zustand** | Winzig, ohne Boilerplate |
| Backend, DB, Login | **Supabase (Free Plan)**: Postgres, Auth, Realtime | Echte Datenbank mit Row Level Security; Spiellogik läuft als Postgres-Funktionen **auf dem Server**. Firebase scheidet aus, weil Cloud Functions dort den kostenpflichtigen Blaze-Tarif brauchen |
| Multiplayer | **Supabase Realtime** + Server-Funktionen | Live-Updates für Kämpfe/Matchmaking (Free: 200 gleichzeitige Verbindungen, 2 Mio. Nachrichten/Monat) |
| Hosting | **GitHub Pages** (oder Cloudflare Pages) | Gratis, Deployment automatisch per GitHub Actions bei jedem Push |
| Tests | **Node Test Runner + PGlite** | Die echten Migrationen laufen in einem Postgres im Speicher – Sicherheit und Spiellogik werden ohne Cloud getestet |

**Free-Tier-Grenzen (Supabase):** 500 MB DB, 50.000 aktive Nutzer/Monat, 5 GB Traffic, 2 aktive Projekte. Projekte pausieren nach 7 Tagen ohne Zugriff → der Workflow `keepalive.yml` pingt alle 3 Tage.

## 2. Architektur

```
src/
  lib/          Supabase-Client, API-Wrapper (rpc), Typen, Formatierung
  state/        Zustand-Stores: session (Login + Spielerzustand), toast, celebrate (Level-ups)
  components/   ui/ (Design-System), layout/ (AppShell, Navigation)
  features/     auth, home, profile, system (je Bereich ein Ordner)
supabase/
  migrations/   SQL-Migrationen = Schema + gesamte Spiellogik (Quelle der Wahrheit)
  config.toml   Auth-Einstellungen (npm run db:config)
tests/db/       PGlite-Tests für RLS und Spiellogik
.github/workflows/  deploy.yml (Test + Build + Pages), keepalive.yml
```

### Sicherheitsmodell (gilt für jede Phase)
- Der Browser darf **nur lesen** (RLS filtert auf erlaubte Zeilen). Keine INSERT/UPDATE/DELETE-Rechte auf Spieltabellen.
- **Jede Änderung** (Münzen, XP, Truhen, Kämpfe, Quests, Rangliste) läuft über `SECURITY DEFINER`-Funktionen in `public`, die `auth.uid()` prüfen und alle Eingaben validieren.
- Interne Helfer liegen im Schema `nexus_private` (über die API nicht erreichbar, kein EXECUTE für Clients).
- Jede Währungsänderung landet im `currency_ledger` (Audit-Trail). Kontostände können nicht negativ werden (CHECK + Prüfung).
- Fehlermeldungen der Server-Funktionen sind spielerfreundlich formuliert und werden direkt angezeigt.

### Spieldesign (Entscheidungen)
- **Elemente:** Ember → Grove → Storm → Tide → Ember (Kreis, je ×1,5 / ×0,7), Umbra ↔ Lumen (gegenseitig ×1,5).
- **Seltenheiten:** Common, Uncommon, Rare, Epic, Legendary, Mythic (Werte-Multiplikator je Stufe).
- **Pets:** Werte HP/ATK/DEF/SPD, 3 Fähigkeiten (Basis, Skill mit Cooldown, Ultimate ab Evolution 2), 3 Evolutionsstufen mit Levelgrenzen.
- **Kampf:** 3 Pets pro Team, je ein aktives Pet, Wechseln kostet den Zug. Beide wählen gleichzeitig, der Server löst nach Priorität/Tempo auf (Cooldowns, Statuseffekte, Elementvorteil). Zugtimer; bei Zeitablauf greift eine Standardaktion.
- **Tagesgrenze:** Mitternacht Europe/Berlin.
- **Spieler-XP-Kurve:** `60 + 40·L + 4·L²` XP pro Level, Maximallevel 60. Level-up gibt Münzen + Gems (später Truhen).

## 3. Phasenplan

| Phase | Inhalt | Status |
|---|---|---|
| 1 | Fundament: UI-Design-System, Navigation, DB, Login/Registrierung, Profile, Wallet, Spieler-Level, tägliche Login-Belohnung | **in Arbeit** |
| 2 | Pet-Katalog (≥ 20 Kreaturen mit eigener SVG-Grafik), Sammlung, Starter-Wahl, Truhen mit angezeigten Wahrscheinlichkeiten, Shop | offen |
| 3 | Quests (täglich/wöchentlich), Training, Pet-Level, Evolution, Essenz | offen |
| 4 | Kampfsystem (Server-Engine), PvE-Kampagne, PvP live, Matchmaking, Arena-Rating, Freundeskämpfe | offen |
| 5 | Ranglisten, Erfolge, Titel, Kampfverlauf, öffentliche Profile, Freunde | offen |
| 6 | Feinschliff, Animationen, Performance (Code-Splitting), Sicherheits-Review, Deployment-Doku | offen |

## 4. Fertige Funktionen
_(wird nach jeder Phase ergänzt)_

## 5. Offene Aufgaben
- Supabase-Projekt anlegen und verbinden, Migration einspielen, Live-Test von Registrierung/Login.
- Hosting einrichten (GitHub Pages).

## 6. Bekannte Probleme / Einschränkungen
- **Passwort vergessen** gibt es nicht: Supabase verschickt im Gratis-Tarif Mails nur an die Adresse des Projektinhabers. Lösung später: kostenloser SMTP-Anbieter (z. B. Brevo, Resend) in Supabase eintragen. Eingeloggt lässt sich das Passwort im Profil ändern.
- E-Mail-Adressen werden nicht bestätigt (siehe oben).

## 7. Befehle

```bash
npm install          # Abhängigkeiten
npm run dev          # Dev-Server (braucht .env.local, siehe .env.example)
npm test             # DB- und Spiellogik-Tests (PGlite, ohne Cloud)
npm run build        # Typecheck + Produktions-Build
npm run db:push      # Migrationen ins verknüpfte Supabase-Projekt
npm run db:config    # Auth-Einstellungen aus supabase/config.toml übertragen
```

## 8. Konventionen
- Neue Spiellogik = neue Migration `supabase/migrations/<zeitstempel>_<name>.sql`, idempotent (`create or replace`, `if not exists`), plus Tests in `tests/db/`.
- Öffentliche Funktionen: `security definer`, `set search_path = ''`, erste Zeile `nexus_private.require_user()`, explizites `grant execute ... to authenticated`.
- UI-Texte auf Englisch, Doku auf Deutsch.
- In der Navigation erscheinen nur Bereiche, die wirklich spielbar sind – keine Platzhalter-Buttons.
