import type { Metric } from "@/lib/db/dashboard";

export default function MetricCard({ metric }: { metric: Metric }) {
  return (
    <div
      className="rounded-xl p-5 border flex flex-col gap-3"
      style={{
        backgroundColor: "var(--color-surface)",
        borderColor: "var(--color-border)",
      }}
    >
      <p className="text-sm" style={{ color: "var(--color-muted)" }}>
        {metric.label}
      </p>
      <p
        className="text-3xl font-bold tracking-tight"
        style={{ color: "var(--color-text)" }}
      >
        {metric.value}
      </p>
      <div className="flex items-center justify-between">
        <p className="text-xs" style={{ color: "var(--color-muted)" }}>
          {metric.subLabel}
        </p>
        <span
          className="text-xs font-medium px-2 py-0.5 rounded-full"
          style={{
            backgroundColor:
              metric.trend === "up"
                ? "rgba(90,122,74,0.15)"
                : metric.trend === "down"
                  ? "rgba(160,64,64,0.15)"
                  : "rgba(140,118,96,0.15)",
            color:
              metric.trend === "up"
                ? "var(--color-status-gagne)"
                : metric.trend === "down"
                  ? "var(--color-status-perdu)"
                  : "var(--color-muted)",
          }}
        >
          {metric.trendValue}
        </span>
      </div>
    </div>
  );
}
