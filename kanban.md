# Kanban — Fonctionnement technique

## Vue d'ensemble

Le kanban est divisé entre deux couches :

1. **Server Component** (`app/(crm)/kanban/page.tsx`) — fetch les données au moment du rendu serveur et les passe en props.
2. **Client Component** (`components/kanban/KanbanBoard.tsx`) — gère l'état local du board et orchestre le drag & drop.

Ce découpage évite de charger dnd-kit côté serveur tout en conservant les avantages des Server Components pour la récupération de données.

```
KanbanPage (Server)
  └── KanbanBoard (Client — "use client")
        ├── KanbanColumn × 6 (droppable)
        │     └── KanbanCard × N (draggable/sortable)
        └── DragOverlay (aperçu flottant pendant le drag)
```

---

## État du board

`KanbanBoard` maintient un `Map<LeadStatus, Lead[]>` en état local React. Elle est initialisée à partir des données serveur (`initialData`) au premier rendu.

```ts
const [columns, setColumns] = useState<Map<LeadStatus, Lead[]>>(() => {
  const map = new Map<LeadStatus, Lead[]>();
  for (const col of initialData.columns) {
    map.set(col.status, [...col.leads]);
  }
  return map;
});
```

> **Pas de persistance** : les modifications (déplacements) sont perdues au rechargement de la page, ce qui est intentionnel pour une démo sans DB.

---

## Bibliothèque : @dnd-kit

Trois packages sont utilisés :

| Package | Rôle |
|---------|------|
| `@dnd-kit/core` | Contexte DnD, capteurs, événements, overlay |
| `@dnd-kit/sortable` | Réordonnancement dans une même liste |
| `@dnd-kit/utilities` | `CSS.Transform.toString()` pour les transformations CSS |

### Pourquoi @dnd-kit plutôt que react-beautiful-dnd ?

- Compatible React 19 et React StrictMode (rbd ne l'est pas)
- Pas de dépendance sur `ReactDOM.findDOMNode` (déprécié)
- Gestion native des colonnes vides (droppables sans éléments)
- Capteur pointer configurable (seuil de déclenchement)

---

## Flux d'un drag & drop

### 1. `onDragStart`

Déclenché dès qu'un drag commence. On enregistre l'`id` du lead en cours de déplacement dans `activeId` — ce qui active le `DragOverlay` (carte fantôme sous le curseur).

```ts
const onDragStart = ({ active }: DragStartEvent) => {
  setActiveId(String(active.id));
};
```

### 2. `onDragOver` ← le cœur du déplacement inter-colonnes

Déclenché en continu pendant le survol. C'est ici que le lead est **immédiatement déplacé** d'une colonne à une autre dans l'état React, ce qui donne un retour visuel instantané.

Logique :
1. Identifier la colonne source (`activeColumn`) à partir de l'`id` du lead draggé.
2. Identifier la colonne cible (`overColumn`) : soit c'est un `LeadStatus` (l'`over.id` est le droppable de la colonne), soit c'est l'`id` d'un lead (on cherche sa colonne).
3. Si les deux colonnes diffèrent → retirer le lead de la source, l'insérer dans la cible à la position du lead survolé.

```ts
// over.id peut être un statut de colonne ou l'id d'un lead
const overColumn = STATUS_ORDER.includes(overId as LeadStatus)
  ? (overId as LeadStatus)
  : findColumnOfLead(overId);
```

### 3. `onDragEnd` — réordonnancement dans la même colonne

`onDragOver` gère déjà les déplacements inter-colonnes. `onDragEnd` ne sert qu'à un cas : quand le drag se termine sur un lead **dans la même colonne** → on applique `arrayMove` pour réordonner.

```ts
if (activeColumn === overColumn) {
  // Réordonnancement intra-colonne avec arrayMove(@dnd-kit/sortable)
  next.set(activeColumn, arrayMove(leads, oldIndex, newIndex));
}
```

Si le drag se termine hors d'une zone valide (`over === null`), l'état reste tel quel grâce au work déjà fait dans `onDragOver`.

---

## Architecture droppable / sortable

### KanbanColumn — useDroppable

Chaque colonne enregistre son statut comme `id` droppable :

```ts
const { setNodeRef, isOver } = useDroppable({ id: status });
// id = "Nouveau" | "Contacté" | "Qualifié" | "Proposition" | "Gagné" | "Perdu"
```

`isOver` permet de changer visuellement la couleur de fond quand une carte survole la colonne.

### KanbanCard — useSortable

Chaque carte est à la fois **draggable** et **droppable** (grâce à `useSortable`) :

```ts
const { setNodeRef, attributes, listeners, transform, transition, isDragging } =
  useSortable({ id: lead.id });
```

- `attributes` + `listeners` → spread sur le `<div>` pour activer le drag
- `transform` + `transition` → animation CSS pendant le déplacement
- `isDragging` → opacité réduite de la carte source pendant le drag

**Problème du lien "→" dans la carte** : sans précaution, `pointerDown` sur le lien déclenche le drag au lieu de naviguer. Solution : `e.stopPropagation()` sur les deux handlers du `<Link>`.

---

## Capteur PointerSensor

```ts
useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
```

Le drag ne s'active qu'après un déplacement de **5 px**. Sans ce seuil, un simple clic sur la carte déclencherait un drag, ce qui rendrait impossible de cliquer sur les éléments interactifs (liens, boutons).

---

## Scroll horizontal synchronisé

Le board déborde horizontalement (6 colonnes × 220 px). Pour éviter que l'utilisateur soit obligé de scroller jusqu'en bas pour atteindre la scrollbar, une **barre miroir** est placée en haut.

Technique : deux `div` avec `overflow-x: scroll/auto`, synchronisées par des refs React :

```tsx
// Barre fantôme en haut — même largeur que le contenu
<div ref={topBarRef} style={{ height: 12, overflowX: 'scroll' }} onScroll={onTopScroll}>
  <div style={{ width: `${6 * 220 + 4 * 16}px`, height: 1 }} />
</div>

// Board réel en bas
<div ref={scrollRef} className="overflow-x-auto" onScroll={onBottomScroll}>
  {/* colonnes */}
</div>
```

```ts
const onTopScroll = () => {
  if (scrollRef.current && topBarRef.current)
    scrollRef.current.scrollLeft = topBarRef.current.scrollLeft;
};
const onBottomScroll = () => {
  if (scrollRef.current && topBarRef.current)
    topBarRef.current.scrollLeft = scrollRef.current.scrollLeft;
};
```

La largeur intérieure de la barre miroir (` 6 * 220 + 4 * 16 `) correspond exactement au contenu : 6 colonnes de 220 px + les gaps Tailwind `gap-4` (16 px × 4 gaps intérieurs).

---

## DragOverlay

Pendant le drag, `DragOverlay` affiche une copie de la carte **en dehors du flux DOM** (porté au niveau du `DndContext`). Cela évite les artefacts de layout et permet d'appliquer des effets visuels distincts (rotation, ombre renforcée) sans affecter la mise en page du board.

```tsx
<DragOverlay>
  {activeLead && (
    <div className="rotate-2 shadow-lg ...">
      {/* aperçu simplifié */}
    </div>
  )}
</DragOverlay>
```
