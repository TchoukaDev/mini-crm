import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Link from "next/link";
import type { Lead } from "@/lib/mock-data";
import StatusBadge from "@/components/client/StatusBadge";

export default function KanbanCard({ lead }: { lead: Lead }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: lead.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        backgroundColor: "var(--color-bg)",
        borderColor: isDragging ? "var(--color-accent)" : "var(--color-border)",
      }}
      className="rounded-lg border p-3 flex flex-col gap-2 shadow-sm cursor-grab active:cursor-grabbing select-none"
      {...attributes}
      {...listeners}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-medium truncate" style={{ color: "var(--color-text)" }}>
            {lead.firstName} {lead.lastName}
          </p>
          <p className="text-xs mt-0.5 truncate" style={{ color: "var(--color-muted)" }}>
            {lead.company}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-mono" style={{ color: "var(--color-accent)" }}>
          {new Intl.NumberFormat("fr-FR", {
            style: "currency",
            currency: "EUR",
            maximumFractionDigits: 0,
          }).format(lead.value)}
        </span>
        <Link
          href={`/leads/${lead.id}`}
          className="text-xs px-2 py-0.5 rounded border transition-opacity hover:opacity-70"
          style={{
            borderColor: "var(--color-border)",
            color: "var(--color-muted)",
            backgroundColor: "var(--color-surface)",
          }}
          // stopPropagation sur click ET pointerDown : sans ça, pointerDown
          // déclenche le drag dnd-kit avant que le clic puisse naviguer.
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          →
        </Link>
      </div>

      {lead.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {lead.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="text-xs px-1.5 py-0.5 rounded"
              style={{
                backgroundColor: "var(--color-surface-2)",
                color: "var(--color-muted)",
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
