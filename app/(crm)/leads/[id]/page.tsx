import { notFound } from "next/navigation";
import Link from "next/link";
import { getLeadById } from "@/lib/db/leads";
import StatusBadge from "@/components/client/StatusBadge";

type Params = Promise<{ id: string }>;

function formatValue(value: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

const INFO_ROWS = [
  { label: "Email", key: "email" },
  { label: "Téléphone", key: "phone" },
  { label: "Source", key: "source" },
  { label: "Créé le", key: "createdAt" },
  { label: "Dernier contact", key: "lastContact" },
] as const;

export default async function ClientProfilePage({ params }: { params: Params }) {
  const { id } = await params;
  const lead = await getLeadById(id);

  if (!lead) notFound();

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      {/* Retour */}
      <Link
        href="/leads"
        className="inline-flex items-center gap-1.5 text-sm transition-opacity hover:opacity-70"
        style={{ color: "var(--color-muted)" }}
      >
        ← Retour aux leads
      </Link>

      {/* Header fiche */}
      <div
        className="rounded-xl border p-6"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        <div className="flex items-start justify-between gap-4">
          {/* Avatar + nom */}
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold flex-shrink-0"
              style={{
                backgroundColor: "var(--color-accent-light)",
                color: "var(--color-accent)",
              }}
            >
              {lead.firstName[0]}{lead.lastName[0]}
            </div>
            <div>
              <h1 className="text-xl font-bold" style={{ color: "var(--color-text)" }}>
                {lead.firstName} {lead.lastName}
              </h1>
              <p className="text-sm mt-0.5" style={{ color: "var(--color-muted)" }}>
                {lead.company}
              </p>
            </div>
          </div>
          <StatusBadge status={lead.status} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {/* Informations */}
        <div
          className="rounded-xl border p-5 flex flex-col gap-4"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
          }}
        >
          <h2 className="text-sm font-semibold" style={{ color: "var(--color-text)" }}>
            Informations
          </h2>
          <dl className="flex flex-col gap-3">
            {INFO_ROWS.map(({ label, key }) => (
              <div key={key} className="flex flex-col gap-0.5">
                <dt className="text-xs" style={{ color: "var(--color-muted)" }}>
                  {label}
                </dt>
                <dd className="text-sm" style={{ color: "var(--color-text)" }}>
                  {lead[key]}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Pipeline & tags */}
        <div className="flex flex-col gap-4">
          {/* Valeur */}
          <div
            className="rounded-xl border p-5"
            style={{
              backgroundColor: "var(--color-surface)",
              borderColor: "var(--color-border)",
            }}
          >
            <p className="text-xs" style={{ color: "var(--color-muted)" }}>
              Valeur estimée
            </p>
            <p
              className="text-2xl font-bold mt-1 font-mono"
              style={{ color: "var(--color-accent)" }}
            >
              {formatValue(lead.value)}
            </p>
          </div>

          {/* Tags */}
          <div
            className="rounded-xl border p-5"
            style={{
              backgroundColor: "var(--color-surface)",
              borderColor: "var(--color-border)",
            }}
          >
            <p className="text-xs mb-3" style={{ color: "var(--color-muted)" }}>
              Tags
            </p>
            <div className="flex flex-wrap gap-2">
              {lead.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-full text-xs border"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-surface-2)",
                    color: "var(--color-text)",
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Notes */}
      <div
        className="rounded-xl border p-5"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        <h2 className="text-sm font-semibold mb-3" style={{ color: "var(--color-text)" }}>
          Notes
        </h2>
        <p className="text-sm leading-relaxed" style={{ color: "var(--color-muted)" }}>
          {lead.notes}
        </p>
      </div>
    </div>
  );
}
