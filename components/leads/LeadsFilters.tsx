"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { STATUS_ORDER, type LeadStatus } from "@/lib/mock-data";
import { useCallback } from "react";

export default function LeadsFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentStatus = searchParams.get("status") ?? "";
  const currentSearch = searchParams.get("search") ?? "";

  const updateParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      router.push(`${pathname}?${params.toString()}`);
    },
    [searchParams, router, pathname]
  );

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Recherche */}
      <div className="relative">
        <span
          className="absolute left-3 top-1/2 -translate-y-1/2 text-sm pointer-events-none"
          style={{ color: "var(--color-muted)" }}
        >
          ⌕
        </span>
        <input
          type="text"
          placeholder="Rechercher..."
          defaultValue={currentSearch}
          onChange={(e) => updateParam("search", e.target.value)}
          className="pl-8 pr-4 py-2 text-sm rounded-lg border outline-none focus:ring-2 w-56"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
            color: "var(--color-text)",
            "--tw-ring-color": "var(--color-accent)",
          } as React.CSSProperties}
        />
      </div>

      {/* Filtre statut */}
      <select
        value={currentStatus}
        onChange={(e) => updateParam("status", e.target.value)}
        className="px-3 py-2 text-sm rounded-lg border outline-none focus:ring-2 cursor-pointer"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
          color: currentStatus ? "var(--color-text)" : "var(--color-muted)",
          "--tw-ring-color": "var(--color-accent)",
        } as React.CSSProperties}
      >
        <option value="">Tous les statuts</option>
        {STATUS_ORDER.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>

      {/* Réinitialiser */}
      {(currentStatus || currentSearch) && (
        <button
          onClick={() => router.push(pathname)}
          className="px-3 py-2 text-xs rounded-lg border transition-colors"
          style={{
            borderColor: "var(--color-border)",
            color: "var(--color-muted)",
            backgroundColor: "transparent",
          }}
        >
          Réinitialiser
        </button>
      )}
    </div>
  );
}
