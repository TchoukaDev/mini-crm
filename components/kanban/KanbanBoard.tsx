"use client";

// Ce composant est "use client" : dnd-kit a besoin des événements
// souris du navigateur, qui n'existent pas côté serveur.

import { useState, useCallback, useRef } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import type { KanbanData } from "@/lib/db/leads";
import type { Lead, LeadStatus } from "@/lib/mock-data";
import { STATUS_ORDER } from "@/lib/mock-data";
import KanbanColumn from "./KanbanColumn";
import StatusBadge from "@/components/client/StatusBadge";

export default function KanbanBoard({ initialData }: { initialData: KanbanData }) {

  // ─── ÉTAT DU BOARD ────────────────────────────────────────────────────────
  //
  // `columns` répond à la question : "quels leads sont dans quelle colonne ?"
  //
  // C'est un Map, c'est-à-dire un dictionnaire clé → valeur :
  //
  //   "Nouveau"     →  [leadA, leadB, leadC]
  //   "Contacté"    →  [leadD, leadE]
  //   "Qualifié"    →  [leadF]
  //   "Proposition" →  [leadG, leadH]
  //   "Gagné"       →  [leadI]
  //   "Perdu"       →  [leadJ, leadK]
  //
  // Pour lire :  columns.get("Nouveau")  →  [leadA, leadB, leadC]
  // Pour écrire : columns.set("Nouveau", [leadA, leadC])  (on a retiré leadB)
  //
  // Quand on glisse un lead de "Nouveau" vers "Contacté", on fait juste :
  //   1. Retirer le lead du tableau de "Nouveau"
  //   2. L'ajouter dans le tableau de "Contacté"
  //   3. Sauvegarder les deux tableaux modifiés avec .set()
  //
  const [columns, setColumns] = useState<Map<LeadStatus, Lead[]>>(() => {
    const map = new Map<LeadStatus, Lead[]>();
    for (const col of initialData.columns) {
      map.set(col.status, [...col.leads]); // [...] copie le tableau pour ne pas modifier les données serveur
    }
    return map;
  });

  // `activeId` = l'id du lead qu'on est en train de glisser.
  // null = personne ne glisse rien en ce moment.
  // Sert uniquement à afficher la carte fantôme sous le curseur (DragOverlay).
  const [activeId, setActiveId] = useState<string | null>(null);

  // Seuil de déclenchement du drag : 5 px de déplacement minimum.
  // Sans ça, un simple clic sur une carte déclencherait un drag
  // et on ne pourrait plus cliquer sur le lien "→".
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  // Cherche un lead par son id en parcourant toutes les colonnes.
  const findLeadById = useCallback(
    (id: string): Lead | undefined => {
      for (const leads of columns.values()) {
        const found = leads.find((l) => l.id === id);
        if (found) return found;
      }
    },
    [columns]
  );

  // Retourne le nom de la colonne ("Nouveau", "Gagné"...) qui contient ce lead.
  const findColumnOfLead = useCallback(
    (leadId: string): LeadStatus | undefined => {
      for (const [status, leads] of columns.entries()) {
        if (leads.some((l) => l.id === leadId)) return status;
      }
    },
    [columns]
  );


  // ─── LES 3 PHASES DU DRAG & DROP ─────────────────────────────────────────
  //
  //  onDragStart  →  onDragOver (appelé en continu)  →  onDragEnd
  //      ↓                    ↓                              ↓
  //  "je commence         "je survole                  "je lâche
  //   à glisser"           quelque chose"               la carte"
  //

  // PHASE 1 — L'utilisateur commence à glisser une carte.
  // On note l'id du lead bougé pour afficher la carte fantôme (DragOverlay).
  const onDragStart = ({ active }: DragStartEvent) => {
    setActiveId(String(active.id));
  };

  // PHASE 2 — La carte est en train de survoler une cible (appelé en continu).
  // C'est ici qu'on gère le déplacement D'UNE COLONNE À UNE AUTRE.
  //
  // Pourquoi mettre à jour ici et pas dans onDragEnd ?
  // Parce qu'on veut que la carte apparaisse IMMÉDIATEMENT dans la nouvelle
  // colonne pendant qu'on glisse, pas seulement après avoir lâché.
  // C'est ce qui donne l'effet visuel fluide.
  //
  const onDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) return; // le curseur est dans le vide, rien à faire

    const activeId = String(active.id); // id du lead qu'on glisse
    const overId   = String(over.id);   // id de ce que le curseur survole

    if (activeId === overId) return; // on survole sa propre carte, rien à faire

    const activeColumn = findColumnOfLead(activeId); // colonne d'où vient le lead

    // "over.id" peut être deux choses différentes selon où est le curseur :
    //   → si on survole une carte existante : over.id = l'id de ce lead (ex: "12")
    //   → si on survole la zone vide d'une colonne : over.id = le nom du statut (ex: "Contacté")
    //
    // On détecte le cas "zone vide" en vérifiant si overId est un nom de statut connu.
    const overColumn = STATUS_ORDER.includes(overId as LeadStatus)
      ? (overId as LeadStatus)       // c'est un nom de statut → c'est la colonne cible
      : findColumnOfLead(overId);    // c'est un id de lead → on cherche sa colonne

    // Si on reste dans la même colonne, onDragOver ne fait rien.
    // Le réordonnancement intra-colonne est géré dans onDragEnd.
    if (!activeColumn || !overColumn || activeColumn === overColumn) return;

    // On modifie le Map : retirer le lead de sa colonne d'origine, l'insérer dans la cible.
    setColumns((prev) => {
      const next = new Map(prev); // copie du Map (React exige un nouvel objet pour détecter le changement)

      const activeLeads = [...(next.get(activeColumn) ?? [])]; // copie du tableau source
      const overLeads   = [...(next.get(overColumn)   ?? [])]; // copie du tableau cible

      const lead = activeLeads.find((l) => l.id === activeId)!;

      // Étape 1 : retirer le lead du tableau source
      const newActiveLeads = activeLeads.filter((l) => l.id !== activeId);

      // Étape 2 : l'insérer dans le tableau cible
      //   - si on survole une carte → insérer juste avant elle (à son index)
      //   - si on survole la zone vide → insérer en fin de liste
      const overIndex = overLeads.findIndex((l) => l.id === overId);
      const insertAt  = overIndex >= 0 ? overIndex : overLeads.length;
      const newOverLeads = [
        ...overLeads.slice(0, insertAt),
        lead,
        ...overLeads.slice(insertAt),
      ];

      // Étape 3 : sauvegarder les deux tableaux modifiés
      next.set(activeColumn, newActiveLeads);
      next.set(overColumn,   newOverLeads);
      return next;
    });
  };

  // PHASE 3 — L'utilisateur lâche la carte.
  //
  // Les déplacements inter-colonnes ont DÉJÀ été faits dans onDragOver.
  // Il reste un seul cas à traiter ici : quand on réordonne deux cartes
  // DANS LA MÊME COLONNE (ex: faire remonter un lead en haut de "Qualifié").
  //
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveId(null); // on efface l'id → le DragOverlay disparaît

    if (!over) return; // lâché dans le vide
    const activeId = String(active.id);
    const overId   = String(over.id);
    if (activeId === overId) return;

    const activeColumn = findColumnOfLead(activeId);
    if (!activeColumn) return;

    const overColumn = STATUS_ORDER.includes(overId as LeadStatus)
      ? (overId as LeadStatus)
      : findColumnOfLead(overId);

    if (activeColumn === overColumn) {
      // arrayMove(tableau, indexDépart, indexArrivée) : déplace un élément dans un tableau.
      // Exemple : arrayMove(["A","B","C","D"], 3, 1) → ["A","D","B","C"]
      setColumns((prev) => {
        const next   = new Map(prev);
        const leads  = [...(next.get(activeColumn) ?? [])];
        const oldIndex = leads.findIndex((l) => l.id === activeId);
        const newIndex = leads.findIndex((l) => l.id === overId);
        if (oldIndex !== -1 && newIndex !== -1) {
          next.set(activeColumn, arrayMove(leads, oldIndex, newIndex));
        }
        return next;
      });
    }
  };


  // ─── SCROLL SYNCHRONISÉ HAUT / BAS ───────────────────────────────────────
  //
  // Un `ref` est un pointeur vers un élément du DOM.
  // C'est l'équivalent React de : document.getElementById("monDiv")
  //
  // On a deux divs scrollables :
  //   - topBarRef  → la barre fine en haut (hauteur 12px, invisible, juste pour la scrollbar)
  //   - scrollRef  → le board réel avec les colonnes
  //
  // `scrollLeft` est une propriété du navigateur = position de scroll horizontal en pixels.
  //
  // Quand on scroll sur la barre du haut :
  //   onTopScroll lit topBarRef.current.scrollLeft et le copie dans scrollRef.current.scrollLeft
  //   → les deux divs sont donc toujours au même endroit
  //
  const topBarRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const onTopScroll = () => {
    if (scrollRef.current && topBarRef.current)
      scrollRef.current.scrollLeft = topBarRef.current.scrollLeft;
  };

  const onBottomScroll = () => {
    if (scrollRef.current && topBarRef.current)
      topBarRef.current.scrollLeft = scrollRef.current.scrollLeft;
  };


  // ─── RENDU ────────────────────────────────────────────────────────────────

  // activeLead = l'objet lead complet du lead en cours de drag (pour l'overlay)
  const activeLead = activeId ? findLeadById(activeId) : null;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
    >
      {/* Barre fantôme en haut : même largeur que le board, hauteur = juste la scrollbar */}
      <div
        ref={topBarRef}
        className="overflow-x-scroll"
        style={{ height: 12 }}
        onScroll={onTopScroll}
      >
        {/* Ce div intérieur doit avoir exactement la même largeur que le board :
            6 colonnes × 220px + 5 espaces entre elles × 16px = 1400px */}
        <div style={{ width: `${6 * 220 + 5 * 16}px`, height: 1 }} />
      </div>

      {/* Le board réel */}
      <div ref={scrollRef} className="flex gap-4 overflow-x-auto pb-4" onScroll={onBottomScroll}>
        {STATUS_ORDER.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            leads={columns.get(status) ?? []}
          />
        ))}
      </div>

      {/* DragOverlay : carte fantôme affichée SOUS LE CURSEUR pendant le drag.
          Elle est rendue en dehors des colonnes (au niveau du DndContext) pour
          ne pas perturber la mise en page. La carte originale reste visible
          mais à moitié transparente (géré dans KanbanCard avec opacity: 0.4). */}
      <DragOverlay>
        {activeLead && (
          <div
            className="rounded-lg border p-3 shadow-lg flex flex-col gap-2 w-[220px] rotate-2"
            style={{
              backgroundColor: "var(--color-bg)",
              borderColor: "var(--color-accent)",
            }}
          >
            <p className="text-sm font-medium" style={{ color: "var(--color-text)" }}>
              {activeLead.firstName} {activeLead.lastName}
            </p>
            <p className="text-xs" style={{ color: "var(--color-muted)" }}>
              {activeLead.company}
            </p>
            <StatusBadge status={activeLead.status} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
