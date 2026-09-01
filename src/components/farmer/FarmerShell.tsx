import { Link, useRouterState } from "@tanstack/react-router";
import { CalendarPlus, Home, IndianRupee, User, Users, WifiOff } from "lucide-react";
import type { ReactNode } from "react";

import { Brand } from "@/components/Brand";
import { LanguageSelector } from "@/components/LanguageSelector";
import { VoiceAssistantPanel, VoiceFab } from "@/components/VoiceAssistant";
import { useStore } from "@/lib/app-store";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/app", labelKey: "nav.home", icon: Home, exact: true },
  { to: "/app/booking", labelKey: "nav.booking", icon: CalendarPlus, exact: false },
  { to: "/app/queue", labelKey: "nav.queue", icon: Users, exact: false },
  { to: "/app/prices", labelKey: "nav.prices", icon: IndianRupee, exact: false },
  { to: "/app/profile", labelKey: "nav.profile", icon: User, exact: false },
] as const;

export function FarmerShell({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const { online, toggleOnline } = useStore();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 py-3">
          <Link to="/app" className="min-w-0">
            <Brand size="sm" />
          </Link>
          <button
            type="button"
            onClick={toggleOnline}
            className={cn(
              "shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-bold",
              online
                ? "border-success/30 bg-success/10 text-success"
                : "border-warning/40 bg-warning/20 text-warning-foreground",
            )}
          >
            {online ? "Online" : "Offline"}
          </button>
        </div>
        <div className="px-4 pb-3">
          <LanguageSelector className="w-full justify-between" />
        </div>
        {!online && (
          <div className="flex items-start gap-2 bg-warning/20 px-4 py-2 text-xs text-warning-foreground">
            <WifiOff className="mt-0.5 size-4 shrink-0" />
            <p>
              <span className="font-bold">{t("offline.title")}</span> — {t("offline.body")} Token,
              slot, centre &amp; journey are available from cache.
            </p>
          </div>
        )}
      </header>

      <main className="flex-1 px-4 pb-32 pt-4">{children}</main>

      <VoiceFab />
      <VoiceAssistantPanel />

      <nav className="fixed bottom-0 left-1/2 z-30 w-full max-w-md -translate-x-1/2 border-t border-border bg-card/95 backdrop-blur">
        <ul className="grid grid-cols-5">
          {NAV.map((item) => {
            const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className={cn(
                    "flex flex-col items-center gap-1 px-1 py-2.5 text-[11px] font-semibold",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-9 place-items-center rounded-2xl transition-colors",
                      active && "bg-primary-soft",
                    )}
                  >
                    <Icon className="size-5" />
                  </span>
                  <span className="max-w-full truncate">{t(item.labelKey)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

export function SectionTitle({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 pb-3">
      <div className="min-w-0">
        <h1 className="truncate font-display text-2xl font-extrabold text-foreground">{title}</h1>
        {subtitle && <p className="truncate text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}
