import { Suspense } from "react";
import Link from "next/link";
import { getLeads } from "@/lib/db/leads";
import type { LeadStatus } from "@/lib/mock-data";
import StatusBadge from "@/components/client/StatusBadge";
import LeadsFilters from "@/components/leads/LeadsFilters";

type SearchParams = Promise<{ status?: string; search?: string }>;

function formatValue(value: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default async function LeadsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const leads = await getLeads({
    status: params.status as LeadStatus | undefined,
    search: params.search,
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--color-text)" }}>
            Leads
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--color-muted)" }}>
            {leads.length} lead{leads.length !== 1 ? "s" : ""} trouvé{leads.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Filtres */}
      <Suspense>
        <LeadsFilters />
      </Suspense>

      {/* Table */}
      <div
        className="rounded-xl border overflow-hidden"
        style={{ borderColor: "var(--color-border)" }}
      >
        <table className="w-full text-sm">
          <thead>
            <tr
              className="border-b text-xs uppercase tracking-wide"
              style={{
                backgroundColor: "var(--color-surface)",
                borderColor: "var(--color-border)",
                color: "var(--color-muted)",
              }}
            >
              <th className="text-left px-5 py-3 font-medium">Nom</th>
              <th className="text-left px-5 py-3 font-medium">Entreprise</th>
              <th className="text-left px-5 py-3 font-medium hidden md:table-cell">Source</th>
              <th className="text-left px-5 py-3 font-medium">Statut</th>
              <th className="text-right px-5 py-3 font-medium hidden sm:table-cell">Valeur</th>
              <th className="text-left px-5 py-3 font-medium hidden lg:table-cell">Dernier contact</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-12 text-center text-sm"
                  style={{ color: "var(--color-muted)" }}
                >
                  Aucun lead ne correspond à votre recherche.
                </td>
              </tr>
            ) : (
              leads.map((lead, i) => (
                <tr
                  key={lead.id}
                  className="border-b last:border-0 transition-colors"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: i % 2 === 0 ? "var(--color-bg)" : "var(--color-surface)",
                  }}
                >
                  <td className="px-5 py-3.5">
                    <p className="font-medium" style={{ color: "var(--color-text)" }}>
                      {lead.firstName} {lead.lastName}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--color-muted)" }}>
                      {lead.email}
                    </p>
                  </td>
                  <td className="px-5 py-3.5" style={{ color: "var(--color-text)" }}>
                    {lead.company}
                  </td>
                  <td className="px-5 py-3.5 hidden md:table-cell" style={{ color: "var(--color-muted)" }}>
                    {lead.source}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={lead.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right hidden sm:table-cell font-mono text-xs" style={{ color: "var(--color-text)" }}>
                    {formatValue(lead.value)}
                  </td>
                  <td className="px-5 py-3.5 hidden lg:table-cell text-xs" style={{ color: "var(--color-muted)" }}>
                    {lead.lastContact}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Link
                      href={`/leads/${lead.id}`}
                      className="text-xs px-3 py-1.5 rounded-lg border transition-colors hover:opacity-80"
                      style={{
                        borderColor: "var(--color-border)",
                        color: "var(--color-accent)",
                        backgroundColor: "var(--color-accent-light)",
                      }}
                    >
                      Voir
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
