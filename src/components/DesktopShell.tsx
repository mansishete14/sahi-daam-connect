import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Brand } from "@/components/Brand";
import { LanguageSelector } from "@/components/LanguageSelector";

export function DesktopShell({
  role,
  children,
}: {
  role: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-card/90 backdrop-blur">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-4">
            <Brand size="md" />
            <span className="hidden shrink-0 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary sm:inline">
              {role}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <LanguageSelector className="hidden md:flex" />
            <Link
              to="/app"
              className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-primary-soft"
            >
              Farmer App
            </Link>
            <Link
              to="/admin"
              className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-primary-soft"
            >
              Centre Admin
            </Link>
            <Link
              to="/gov"
              className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-primary-soft"
            >
              District
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</main>
    </div>
  );
}

export function StatTile({
  label,
  value,
  hint,
  icon,
  tone = "default",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
  tone?: "default" | "success" | "warning" | "danger";
}) {
  const toneClass =
    tone === "success"
      ? "text-success"
      : tone === "warning"
        ? "text-warning-foreground"
        : tone === "danger"
          ? "text-destructive"
          : "text-foreground";
  return (
    <div className="surface-card p-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
        <p className="min-w-0 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        {icon && <span className="shrink-0 text-primary">{icon}</span>}
      </div>
      <p className={`mt-2 font-display text-3xl font-extrabold ${toneClass}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
