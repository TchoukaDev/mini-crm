import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import type { Lead, LeadStatus } from "@/lib/mock-data";
import KanbanCard from "./KanbanCard";

const STATUS_COLORS: Record<LeadStatus, string> = {
  Nouveau: "var(--color-status-nouveau)",
  Contacté: "var(--color-status-contacte)",
  Qualifié: "var(--color-status-qualifie)",
  Proposition: "var(--color-status-proposition)",
  Gagné: "var(--color-status-gagne)",
  Perdu: "var(--color-status-perdu)",
};

type Props = {
  status: LeadStatus;
  leads: Lead[];
};

export default function KanbanColumn({ status, leads }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div className="flex flex-col gap-2 min-w-[220px] w-[220px] flex-shrink-0">
      {/* Header colonne */}
      <div className="flex items-center justify-between px-1 mb-1">
        <div className="flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: STATUS_COLORS[status] }}
          />
          <span className="text-xs font-semibold" style={{ color: "var(--color-text)" }}>
            {status}
          </span>
        </div>
        <span
          className="text-xs font-medium px-2 py-0.5 rounded-full"
          style={{
            backgroundColor: "var(--color-surface-2)",
            color: "var(--color-muted)",
          }}
        >
          {leads.length}
        </span>
      </div>

      {/* Zone droppable */}
      <div
        ref={setNodeRef}
        className="rounded-xl p-2 flex flex-col gap-2 min-h-[80px] transition-colors"
        style={{
          backgroundColor: isOver ? "var(--color-accent-light)" : "var(--color-surface)",
          borderColor: isOver ? "var(--color-accent)" : "var(--color-border)",
          border: "1px solid",
        }}
      >
        <SortableContext items={leads.map((l) => l.id)} strategy={verticalListSortingStrategy}>
          {leads.map((lead) => (
            <KanbanCard key={lead.id} lead={lead} />
          ))}
        </SortableContext>
        {leads.length === 0 && (
          <p
            className="text-xs text-center py-6"
            style={{ color: "var(--color-muted)" }}
          >
            Aucun lead
          </p>
        )}
      </div>
    </div>
  );
}
