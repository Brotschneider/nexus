# NEXUS

A browser-based multiplayer fantasy pet RPG: collect mystical creatures, train and evolve them, build a team of three and battle your friends in turn-based PvP.

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS 4, Motion
- **Backend:** Supabase (Postgres, Auth, Realtime). All game rules run server-side as Postgres functions behind Row Level Security.
- **Hosting:** GitHub Pages via GitHub Actions

## Development

```bash
npm install
cp .env.example .env.local   # add your Supabase URL + publishable key
npm run dev
npm test                     # runs migrations + game logic on an in-memory Postgres (PGlite)
```

See `PROJECT.md` (German) for architecture, design decisions and progress.
