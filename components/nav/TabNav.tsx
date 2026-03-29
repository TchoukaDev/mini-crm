"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { label: "Dashboard", href: "/dashboard", icon: "◈" },
  { label: "Kanban", href: "/kanban", icon: "⊞" },
  { label: "Leads", href: "/leads", icon: "≡" },
];

export default function TabNav() {
  const pathname = usePathname();

  return (
    <header className="border-b" style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface)" }}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-14">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <span
            className="text-sm font-semibold tracking-wide"
            style={{ color: "var(--color-accent)" }}
          >
            MINI CRM
          </span>
        </div>

        {/* Tabs */}
        <nav className="flex items-center gap-1">
          {TABS.map((tab) => {
            const isActive =
              pathname === tab.href || pathname.startsWith(tab.href + "/");
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className="flex items-center gap-1.5 px-4 py-2 text-sm rounded-md transition-colors"
                style={{
                  color: isActive ? "var(--color-accent)" : "var(--color-muted)",
                  backgroundColor: isActive ? "var(--color-accent-light)" : "transparent",
                  fontWeight: isActive ? "600" : "400",
                }}
              >
                <span className="text-base leading-none">{tab.icon}</span>
                {tab.label}
              </Link>
            );
          })}
        </nav>

        {/* Placeholder droite */}
        <div className="w-24" />
      </div>
    </header>
  );
}
