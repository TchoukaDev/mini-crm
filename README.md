# Mini CRM — Application de démonstration

CRM léger sans base de données, conçu comme démo/prototype. Toutes les données sont mockées en mémoire avec une couche asynchrone qui simule des appels DB réels.

## Stack

- **Next.js 16** (App Router, Server Components)
- **TypeScript** strict
- **Tailwind CSS v4** (nouvelle syntaxe `@import` + `@theme`)
- **@dnd-kit** — drag & drop du kanban (v9, compatible React 19)

## Lancer le projet

```bash
npm install
npm run dev      # http://localhost:3000 → redirige vers /dashboard
npm run build    # vérification TypeScript + build de prod
```

## Structure

```
app/
  (crm)/                  # Route group — layout partagé avec barre de navigation
    layout.tsx            # Wraps toutes les pages CRM (TabNav + conteneur)
    dashboard/page.tsx    # KPIs, répartition par statut, activité récente
    kanban/page.tsx       # Board drag & drop (Server fetch → Client component)
    leads/page.tsx        # Table avec filtres par statut et recherche texte
    leads/[id]/page.tsx   # Fiche client détaillée

components/
  nav/TabNav.tsx          # Barre d'onglets horizontale (usePathname pour l'état actif)
  dashboard/              # MetricCard, ActivityFeed
  kanban/                 # KanbanBoard (DnD), KanbanColumn (droppable), KanbanCard (draggable)
  leads/                  # LeadsFilters (Client Component, URL params)
  client/                 # StatusBadge, ClientProfile

lib/
  mock-data.ts            # 25 leads fictifs + types Lead, LeadStatus, STATUS_ORDER
  db/leads.ts             # getLeads(), getLeadById(), getLeadsKanban() — async avec délai simulé
  db/dashboard.ts         # getMetrics(), getRecentActivity() — async avec délai simulé
```

## Écrans

| Route | Description |
|-------|-------------|
| `/dashboard` | 4 KPI cards, histogramme de répartition des statuts, fil d'activité |
| `/kanban` | 6 colonnes (Nouveau → Perdu), drag & drop entre colonnes, scroll horizontal haut et bas |
| `/leads` | Table responsive, filtre par statut + recherche texte (synchronisés dans l'URL) |
| `/leads/[id]` | Fiche client : coordonnées, valeur pipeline, tags, notes |

## Palette de couleurs

Définie dans `app/globals.css` via `@theme` (Tailwind v4) :

| Token CSS | Couleur | Usage |
|-----------|---------|-------|
| `--color-bg` | `#FAF6F1` | Fond général |
| `--color-surface` | `#F0E8DD` | Cartes, colonnes kanban |
| `--color-surface-2` | `#E8DDD1` | Fond des barres de progression, tags |
| `--color-border` | `#DDD0C0` | Bordures |
| `--color-text` | `#2E1F14` | Texte principal |
| `--color-muted` | `#8C7660` | Texte secondaire |
| `--color-accent` | `#B87333` | Cuivre — accent principal, valeurs |

## Données mockées

`lib/mock-data.ts` contient 25 leads B2B fictifs répartis sur les 6 statuts. Chaque lead a :
- Identité (prénom, nom, entreprise, email, téléphone)
- Statut + valeur estimée (pipeline)
- Source d'acquisition
- Dates de création et de dernier contact
- Notes + tags libres

La couche `lib/db/` expose des fonctions `async` qui ajoutent un délai de 50 ms avant de retourner les données filtrées. Cela simule la latence d'une vraie base de données et permet de valider le comportement des Server Components avec `await`.

## Ajouter une vraie base de données

Remplacer les fonctions de `lib/db/` par des requêtes Neon (Postgres) ou Upstash (Redis) :

```bash
# Postgres via Neon
npm install @neondatabase/serverless

# Redis via Upstash
npm install @upstash/redis
```

Les signatures des fonctions (`getLeads`, `getLeadById`, etc.) n'ont pas besoin de changer — seul leur corps est à adapter.
