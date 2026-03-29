import { getMetrics, getRecentActivity } from "@/lib/db/dashboard";
import { getLeads } from "@/lib/db/leads";
import MetricCard from "@/components/dashboard/MetricCard";
import ActivityFeed from "@/components/dashboard/ActivityFeed";
import { STATUS_ORDER } from "@/lib/mock-data";

const STATUS_COLORS: Record<string, string> = {
  Nouveau: "var(--color-status-nouveau)",
  Contacté: "var(--color-status-contacte)",
  Qualifié: "var(--color-status-qualifie)",
  Proposition: "var(--color-status-proposition)",
  Gagné: "var(--color-status-gagne)",
  Perdu: "var(--color-status-perdu)",
};

export default async function DashboardPage() {
  const [metrics, activity, allLeads] = await Promise.all([
    getMetrics(),
    getRecentActivity(),
    getLeads(),
  ]);

  // Répartition par statut
  const statusCounts = STATUS_ORDER.map((status) => ({
    status,
    count: allLeads.filter((l) => l.status === status).length,
  }));
  const maxCount = Math.max(...statusCounts.map((s) => s.count), 1);

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold" style={{ color: "var(--color-text)" }}>
          Dashboard
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--color-muted)" }}>
          Vue d'ensemble de votre pipeline commercial
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {metrics.map((m) => (
          <MetricCard key={m.label} metric={m} />
        ))}
      </div>

      {/* Bas de page : répartition + activité */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Répartition statuts */}
        <div
          className="rounded-xl border p-5 flex flex-col gap-4"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
          }}
        >
          <h2 className="font-semibold text-sm" style={{ color: "var(--color-text)" }}>
            Répartition par statut
          </h2>
          <div className="flex flex-col gap-3">
            {statusCounts.map(({ status, count }) => (
              <div key={status} className="flex flex-col gap-1">
                <div className="flex justify-between text-xs">
                  <span style={{ color: "var(--color-text)" }}>{status}</span>
                  <span style={{ color: "var(--color-muted)" }}>{count}</span>
                </div>
                <div
                  className="h-2 rounded-full overflow-hidden"
                  style={{ backgroundColor: "var(--color-surface-2)" }}
                >
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${(count / maxCount) * 100}%`,
                      backgroundColor: STATUS_COLORS[status],
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activité récente */}
        <div className="lg:col-span-2">
          <ActivityFeed items={activity} />
        </div>
      </div>
    </div>
  );
}
