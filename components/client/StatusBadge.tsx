import type { LeadStatus } from "@/lib/mock-data";

const STATUS_STYLES: Record<LeadStatus, { bg: string; color: string }> = {
  Nouveau: { bg: "rgba(90,126,170,0.15)", color: "var(--color-status-nouveau)" },
  Contacté: { bg: "rgba(138,106,170,0.15)", color: "var(--color-status-contacte)" },
  Qualifié: { bg: "rgba(196,129,58,0.15)", color: "var(--color-status-qualifie)" },
  Proposition: { bg: "rgba(160,120,64,0.15)", color: "var(--color-status-proposition)" },
  Gagné: { bg: "rgba(90,122,74,0.15)", color: "var(--color-status-gagne)" },
  Perdu: { bg: "rgba(160,64,64,0.15)", color: "var(--color-status-perdu)" },
};

export default function StatusBadge({ status }: { status: LeadStatus }) {
  const style = STATUS_STYLES[status];
  return (
    <span
      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
      style={{ backgroundColor: style.bg, color: style.color }}
    >
      {status}
    </span>
  );
}
