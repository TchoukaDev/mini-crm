@AGENTS.md

# Mini CRM — contexte projet

Application CRM de démonstration sans base de données. Les données sont mockées dans `lib/mock-data.ts` et exposées via des fonctions async dans `lib/db/`.

## Architecture

- **Route group `(crm)/`** — layout partagé (TabNav). Toutes les pages CRM vivent ici.
- **Données** — `lib/mock-data.ts` (source), `lib/db/leads.ts` et `lib/db/dashboard.ts` (couche async).
- **Kanban** — Server Component fetch → props vers Client Component `KanbanBoard`. État local uniquement, pas de persistance. Voir `kanban.md` pour le détail du DnD.
- **Filtres leads** — synchronisés dans l'URL via `searchParams` (Server Component) + `useRouter` (Client Component `LeadsFilters`).

## Conventions dans ce projet

- Toutes les couleurs passent par des variables CSS (`--color-*`) définies dans `globals.css` — ne pas utiliser de classes Tailwind de couleur directement.
- Tailwind v4 : pas de `tailwind.config.ts`, la configuration est dans `globals.css` via `@theme`.
- `searchParams` est un `Promise<...>` en Next.js 16 — toujours `await searchParams` dans les Server Components.
- Les fonctions DB retournent des copies des tableaux mock (`[...LEADS]`) pour éviter les mutations accidentelles.

## Fichiers clés

| Fichier | Rôle |
|---------|------|
| `lib/mock-data.ts` | Types + 25 leads fictifs + `STATUS_ORDER` |
| `lib/db/leads.ts` | `getLeads()`, `getLeadById()`, `getLeadsKanban()` |
| `lib/db/dashboard.ts` | `getMetrics()`, `getRecentActivity()` |
| `components/kanban/KanbanBoard.tsx` | Orchestrateur DnD — logique `onDragOver` / `onDragEnd` |
| `app/globals.css` | Palette complète + `@theme` Tailwind v4 |

## Évolutions prévues

Pour brancher une vraie DB, remplacer le corps des fonctions dans `lib/db/` sans changer leurs signatures. Neon (Postgres) ou Upstash (Redis) sont les choix naturels dans cet écosystème.
