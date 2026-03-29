import { getLeadsKanban } from "@/lib/db/leads";
import KanbanBoard from "@/components/kanban/KanbanBoard";

export default async function KanbanPage() {
  const data = await getLeadsKanban();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: "var(--color-text)" }}>
          Kanban
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--color-muted)" }}>
          Glissez-déposez les leads pour changer leur statut
        </p>
      </div>

      <KanbanBoard initialData={data} />
    </div>
  );
}
