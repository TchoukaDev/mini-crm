import type { ActivityItem } from "@/lib/db/dashboard";

const ICONS: Record<ActivityItem["type"], { icon: string; bg: string; color: string }> = {
  nouveau: { icon: "＋", bg: "rgba(90,126,170,0.15)", color: "var(--color-status-nouveau)" },
  status: { icon: "↗", bg: "rgba(196,129,58,0.15)", color: "var(--color-status-qualifie)" },
  proposition: { icon: "◎", bg: "rgba(160,120,64,0.15)", color: "var(--color-status-proposition)" },
  gagne: { icon: "✓", bg: "rgba(90,122,74,0.15)", color: "var(--color-status-gagne)" },
  perdu: { icon: "✕", bg: "rgba(160,64,64,0.15)", color: "var(--color-status-perdu)" },
};

export default function ActivityFeed({ items }: { items: ActivityItem[] }) {
  return (
    <div
      className="rounded-xl border"
      style={{
        backgroundColor: "var(--color-surface)",
        borderColor: "var(--color-border)",
      }}
    >
      <div
        className="px-5 py-4 border-b"
        style={{ borderColor: "var(--color-border)" }}
      >
        <h2 className="font-semibold text-sm" style={{ color: "var(--color-text)" }}>
          Activité récente
        </h2>
      </div>
      <ul className="divide-y" style={{ borderColor: "var(--color-border)" }}>
        {items.map((item) => {
          const style = ICONS[item.type];
          return (
            <li key={item.id} className="flex items-start gap-3 px-5 py-3.5">
              <span
                className="mt-0.5 w-7 h-7 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                style={{ backgroundColor: style.bg, color: style.color }}
              >
                {style.icon}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium" style={{ color: "var(--color-text)" }}>
                  {item.leadName}
                  <span className="font-normal" style={{ color: "var(--color-muted)" }}>
                    {" "}— {item.company}
                  </span>
                </p>
                <p className="text-xs mt-0.5" style={{ color: "var(--color-muted)" }}>
                  {item.description}
                </p>
              </div>
              <span className="text-xs flex-shrink-0" style={{ color: "var(--color-muted)" }}>
                {item.date}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
